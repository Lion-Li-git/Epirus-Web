#!/usr/bin/env node
// Product-style mixed-pool seat review: placement, paired deltas, damage attribution and defense timing.
import { readFileSync, existsSync, writeFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { sandbox, mulberry32, ROOT, rejectUnknownFlags, pairedStats } from './audit-lib.mjs';
import { makePlacementTrack, placeScoreOf } from './placement-lib.mjs';
import { classifyDefenseWindow } from './defense-quality.mjs';
import { rulesFingerprint } from './rules-fingerprint.mjs';
import { damageCreditShare } from './damage-attribution.mjs';

rejectUnknownFlags(process.argv.slice(2), ['subj', 'n', 'games', 'mode', 'eps', 'band', 'seed', 'cf', 'out'], 'probe-seat-np-review');
const arg = (k, d) => { const h = process.argv.find(a => a.startsWith('--' + k + '=')); return h ? h.split('=').slice(1).join('=') : d; };
const SPECS = arg('subj', 'V2-CMINE-CLEAN4').split(',').filter(Boolean).map((x) => ({
  id: basename(x).replace(/\.(bak|js)$/i, ''),
  path: /\.(bak|js)$/i.test(x) ? resolve(ROOT, x) : join(ROOT, 'docs/artifacts', x + '.bak'),
}));
const SUBJ = SPECS.map(x => x.id);
if (new Set(SUBJ).size !== SUBJ.length) throw new Error('probe-seat-np-review: --subj 有重复 id');
const NS = arg('n', '2,5,8').split(',').map(Number);
const MODES = arg('mode', 'multi').split(',').filter(Boolean);
const GAMES = Number(arg('games', 120));
const EPS = Number(arg('eps', 0.1));
const BANDARG = arg('band', 'mixed');
const SEED0 = Number(arg('seed', 4242));
const CF = arg('cf', '');
if (!SUBJ.length || NS.some(n => !Number.isInteger(n) || n < 2 || n > 8)) throw new Error('probe-seat-np-review: --n 只支持 2..8 的整数');
if (!(GAMES > 0) || !MODES.length) throw new Error('probe-seat-np-review: --games 必须 >0 且 --mode 非空');
if (!['mixed', 'hard', 'soft'].includes(BANDARG)) throw new Error('probe-seat-np-review: --band 只认 mixed/hard/soft');
if (!['', 'nodefsafe', 'nodef', 'reflecthot', 'oracle', 'oracleAdd'].includes(CF)) throw new Error('probe-seat-np-review: 未知 --cf=' + CF);

const W = sandbox(ROOT);
const S = W.EpirusState, Play = W.EpirusPlay, P = W.EpirusPolicy, T = W.EpirusTrainer, D = W.EpirusPoolDraw, R = W.EpirusRules;
for (const mode of MODES) if (!R.MODES[mode]) throw new Error('probe-seat-np-review: 未知 --mode=' + mode);
const msb = { window: {}, console, Math, JSON, Object, Array, Number, String, Error, isNaN, parseInt, parseFloat, Date };
msb.globalThis = msb;
vm.runInNewContext(readFileSync(join(ROOT, 'js/pool-manifest.js'), 'utf8'), msb);
const MAN = msb.window.EPIRUS_CHAMPION_POOL;
const PARAMS = {};
const mono = { window: {}, console };
mono.globalThis = mono;
vm.runInNewContext(readFileSync(join(ROOT, 'js/bundled-champion-pool.js'), 'utf8'), mono);
for (const x of mono.window.EPIRUS_CHAMPION_POOL.members) PARAMS[x.id] = P.unpack(x.pack, true);
for (const m of MAN.members) if (!PARAMS[m.id]) throw new Error('missing pool member ' + m.id);
for (const spec of SPECS) {
  if (PARAMS[spec.id]) continue;
  if (!existsSync(spec.path)) throw new Error('subject pack not found: ' + spec.path);
  const sb = { window: {}, console };
  sb.globalThis = sb;
  vm.runInNewContext(readFileSync(spec.path, 'utf8'), sb, { filename: spec.path });
  PARAMS[spec.id] = P.unpack(sb.window.EPIRUS_CHAMPION_3P, true);
  if (!PARAMS[spec.id]) throw new Error('unpack ' + spec.id);
}
const EXCLUDE = new Set(SUBJ);
const OPPONENTS = MAN.members.filter(m => !EXCLUDE.has(m.id)).map(m => ({ id: m.id, wid: m.wid, tier: m.tier }));
if (OPPONENTS.length < 2) throw new Error('probe-seat-np-review: 公共对手名单不足 2 枚');
const poolSig = createHash('sha1').update(JSON.stringify(OPPONENTS.map(m => [m.id, m.wid, m.tier]).sort())).digest('hex').slice(0, 12);
const BAND = { hard: { hard: 1 }, soft: { soft: 1 }, mixed: { hard: 0.5, soft: 0.5 } }[BANDARG];
const isSelfGuard = k => { const d = R.byKey[k]; return !!(d && d.cat === R.CAT.DEFENSE && d.target === 'self'); };
const isAtk = k => { const d = R.byKey[k]; return !!(d && d.cat === R.CAT.ATTACK); };
const slug = SUBJ.join('__').replace(/[^A-Za-z0-9_.-]+/g, '_');
const OUT = arg('out', join('scratch', 'p0-seat-np', slug + '-' + MODES.join('_') + '-g' + GAMES + '-s' + SEED0 + (CF ? '-' + CF : '') + '.jsonl'));
const OUT_ABS = resolve(ROOT, OUT);
mkdirSync(dirname(OUT_ABS), { recursive: true });
const meta = {
  type: 'meta', tool: 'probe-seat-np-review', version: 2, createdAt: new Date().toISOString(),
  rulesFingerprint: rulesFingerprint(ROOT), subjects: SPECS, opponents: OPPONENTS, poolSig,
  n: NS, modes: MODES, games: GAMES, eps: EPS, temp: 0.15, epsK: 5, epsMode: 'soft', band: BANDARG, seed: SEED0, cf: CF || null,
  caliber: 'subject in mixed champion-pool seats; declared attack actions with outcome=ok; placement-lib placeScore; paired by n/mode/game',
};
writeFileSync(OUT_ABS, JSON.stringify(meta) + '\n');
console.error('# jsonl = ' + OUT_ABS);
const gameRows = [];

function cell(subj, n, mode) {
  const A = {
    games: 0, decided: 0, place: 0, place2: 0, win: 0, died: 0, rounds: 0, aliveRds: 0,
    takenCard: 0, takenMine: 0, takenOther: 0, dealtCard: 0, dealtMine: 0,
    targetedMe: 0, targetedAvg: 0, keys: {}, def: 0, defEff: 0, defPart: 0, defIdle: 0,
    atkOnMeWhenDef: 0, atkOnMeWhenNot: 0, nonDefRds: 0, minePlaced: 0, mineDirect: 0, mineExpire: 0,
    mineOthersWaves: 0, firstTargetRd: 0, cond: {}, cannonUse: 0, cannonCtr: 0, epAtDeath: 0,
  };
  const C = (k, def, atk) => { const c = A.cond[k] || (A.cond[k] = [0, 0, 0, 0]); c[0]++; if (def) c[1]++; if (atk) c[2]++; if (def && atk) c[3]++; };
  for (let g = 0; g < GAMES; g++) {
    const seed = ((SEED0 * 1000003) ^ (g * 7919) ^ (n * 131)) >>> 0;
    const comp = D.compose(OPPONENTS, n - 1, D.rng(seed), null, BAND);
    const me = g % n;
    const st = S.createState(mode, { next: mulberry32(seed) }, n);
    st.slotSalt = seed || 1;
    const DEC = [];
    const wrap = ch => function (s2, p2, lg, ev) {
      const pk = ch(s2, p2, lg, ev);
      const rec = { rd: s2.round, pid: p2, key: pk && (pk.key || pk), ev0: s2.events.length };
      if (p2 === me) {
        const alive = s2.p.map((q, i) => ({ i, ep: q.ep || 0, hp: q.hp })).filter(q => q.hp > 0);
        const myEp = s2.p[me].ep || 0;
        rec.epRank = 1 + alive.filter(q => q.i !== me && q.ep > myEp).length;
        rec.epTop = alive.every(q => q.i === me || q.ep < myEp);
        rec.myEp = myEp;
        rec.nAlive = alive.length;
        rec.maxOppEp = Math.max(0, ...alive.filter(q => q.i !== me).map(q => q.ep));
      }
      DEC.push(rec);
      return pk;
    };
    const cs = [];
    for (let pid = 0; pid < n; pid++) {
      const id = pid === me ? subj : comp.seats[pid < me ? pid : pid - 1].id;
      let ch = T.policyChooserN(PARAMS[id], 0.15, EPS, 5, 'soft');
      if (pid === me && CF) {
        const base = ch;
        ch = function (s2, p2, lg, ev) {
          let pk = base(s2, p2, lg, ev);
          const k = pk && (pk.key || pk);
          const opp = s2.p.filter((q, i) => i !== p2 && q.hp > 0);
          const maxEp = Math.max(0, ...opp.map(q => q.ep || 0));
          if (CF === 'nodefsafe' && isSelfGuard(k) && maxEp === 0) pk = { key: 'ji' };
          if (CF === 'nodef' && isSelfGuard(k)) pk = { key: 'ji' };
          if (CF === 'reflecthot' && !isSelfGuard(k) && (s2.p[p2].ep || 0) >= Math.max(1, maxEp) && maxEp >= 1 && lg.some(x => x.key === 'reflect' && x.affordable)) pk = { key: 'reflect' };
          return pk;
        };
      }
      cs.push(wrap(ch));
    }
    const track = makePlacementTrack();
    let onPicks;
    if (CF === 'oracle' || CF === 'oracleAdd') onPicks = function (s2, picks, legals) {
      const mp = picks[me];
      if (!mp) return;
      const threatened = picks.some((p, i) => p && i !== me && isAtk(p.key) && (p.target === me || p.target2 === me));
      const lg = legals[me] || [];
      const can = k => lg.some(x => x.key === k && x.affordable);
      if (threatened && !isSelfGuard(mp.key) && can('guard')) { picks[me] = { key: 'guard' }; A.orAdd = (A.orAdd || 0) + 1; }
      else if (CF === 'oracle' && !threatened && isSelfGuard(mp.key)) { picks[me] = { key: 'ji' }; A.orDrop = (A.orDrop || 0) + 1; }
      return picks;
    };
    Play.autoGameN(st, cs, track.onTurn, undefined, onPicks);
    A.games++;
    const ev = st.events;
    const byRd = new Map();
    for (const d of DEC) { if (!byRd.has(d.rd)) byRd.set(d.rd, []); byRd.get(d.rd).push(d); }
    const rds = [...byRd.keys()].sort((a, b) => a - b);
    A._prevHit = 0;
    for (let i = 0; i < rds.length; i++) {
      const ds = byRd.get(rds[i]);
      const s0 = Math.max(...ds.map(d => d.ev0));
      const e1 = i + 1 < rds.length ? Math.min(...byRd.get(rds[i + 1]).map(d => d.ev0)) : ev.length;
      const w = ev.slice(s0, e1);
      const mine = ds.find(d => d.pid === me);
      if (!mine) continue;
      A.aliveRds++;
      const acts = w.filter(e => e.type === 'action' && e.outcome === 'ok' && e.pid !== me && isAtk(e.key) && (e.target === me || e.target2 === me));
      const actsAll = w.filter(e => e.type === 'action' && e.outcome === 'ok' && isAtk(e.key));
      const alive = ds.length;
      A.targetedMe += acts.length;
      A.targetedAvg += actsAll.reduce((sum, e) => sum + (e.target2 != null ? 2 : 1), 0) / alive;
      const isDef = isSelfGuard(mine.key), hit = acts.length > 0;
      const prevHit = A._prevHit || 0;
      C('all', isDef, hit);
      C(mine.epTop ? 'epTop' : 'notTop', isDef, hit);
      C(prevHit ? 'hitLast' : 'calmLast', isDef, hit);
      C('maxOppEp' + Math.min(3, mine.maxOppEp), isDef, hit);
      A._prevHit = hit ? 1 : 0;
      if (mine.key === 'cannon') A.cannonUse++;
      if (isSelfGuard(mine.key)) {
        A.def++;
        const k = classifyDefenseWindow(w, R, me);
        if (k === 'eff') A.defEff++; else if (k === 'part') A.defPart++; else A.defIdle++;
        if (acts.length) A.atkOnMeWhenDef++;
      } else {
        A.nonDefRds++;
        if (acts.length) A.atkOnMeWhenNot++;
      }
    }
    for (const d of DEC) if (d.pid === me) A.keys[d.key] = (A.keys[d.key] || 0) + 1;
    for (const e of ev) {
      if (e.type === 'damage') {
        if (e.to === me) {
          if (e.via === 'mine') A.takenMine += e.amt || 0;
          else {
            const sharedOther = Array.isArray(e.sourceShares) && e.sourceShares.some(s => s !== me);
            if (((e.source != null && e.source !== me) || sharedOther) && R.byKey[e.via]) A.takenCard += e.amt || 0;
            else A.takenOther += e.amt || 0;
          }
        } else {
          const credit = damageCreditShare(e, me);
          if (credit > 0 && R.byKey[e.via]) {
            const amt = (e.amt || 0) * credit;
            if (e.via === 'mine') A.dealtMine += amt; else A.dealtCard += amt;
          }
        }
      }
      if (e.type === 'mineArm' && e.pid === me) A.minePlaced++;
      if (e.type === 'cannonCountered' && e.pid === me) A.cannonCtr++;
      if (e.type === 'mineExpire' && e.pid === me) A.mineExpire++;
      if (e.type === 'mine' && e.kind === 'direct' && e.from === me) A.mineDirect++;
      if (e.type === 'mine' && !(e.kind === 'direct' && e.from === me) && !(Array.isArray(e.from) && e.from.includes(me))) A.mineOthersWaves++;
    }
    const draw = st.winner === 'draw';
    const rank = draw ? null : track.ranks(st)[me];
    const score = draw ? null : placeScoreOf(rank, n);
    gameRows.push({ type: 'game', subj, n, mode, game: g, seed, seat: me, draw, rank, place: score });
    if (draw) continue;
    A.decided++;
    A.place += score;
    A.place2 += score * score;
    if (st.winner === me) A.win++;
    if (st.p[me].hp <= 0) A.died++;
    A.rounds += st.round;
  }
  const d = A.decided || 1, gs = A.games, ar = A.aliveRds || 1;
  const m = A.place / d, sd = Math.sqrt(Math.max(0, A.place2 / d - m * m));
  const tot = Object.values(A.keys).reduce((a, b) => a + b, 0) || 1;
  const topKeys = Object.entries(A.keys).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => k + ':' + (100 * v / tot).toFixed(0) + '%').join(' ');
  const all = A.cond.all || [0, 0, 0, 0];
  const pAtkDef = A.def ? A.atkOnMeWhenDef / A.def : NaN;
  const pAtkNot = A.nonDefRds ? A.atkOnMeWhenNot / A.nonDefRds : NaN;
  return {
    type: 'cell', subj, n, mode, poolSig, games: gs, decided: A.decided,
    place: +(100 * m).toFixed(1), ci: d > 1 ? +(196 * sd / Math.sqrt(d)).toFixed(1) : null, win: +(100 * A.win / d).toFixed(1),
    died: +(100 * A.died / d).toFixed(0), rounds: +(A.rounds / d).toFixed(1), aliveRds: +(A.aliveRds / gs).toFixed(1),
    takenCard: +(A.takenCard / gs).toFixed(2), takenMine: +(A.takenMine / gs).toFixed(2), takenOther: +(A.takenOther / gs).toFixed(2),
    dealtCard: +(A.dealtCard / gs).toFixed(2), dealtMine: +(A.dealtMine / gs).toFixed(2),
    focusRatio: +(A.targetedMe / (A.targetedAvg || 1)).toFixed(2), atkOnMePerRd: +(A.targetedMe / ar).toFixed(3),
    defRate: +(100 * A.def / ar).toFixed(1), defIdle: +(100 * A.defIdle / (A.def || 1)).toFixed(1),
    pDefIfAtk: all[2] ? +(100 * all[3] / all[2]).toFixed(1) : null,
    pAtkIfDef: +(100 * pAtkDef).toFixed(1), pAtkIfNot: +(100 * pAtkNot).toFixed(1),
    timingRatio: isFinite(pAtkDef) && isFinite(pAtkNot) && pAtkNot > 0 ? +(pAtkDef / pAtkNot).toFixed(2) : null,
    minePlaced: +(A.minePlaced / gs).toFixed(2), mineDirect: +(A.mineDirect / gs).toFixed(2), mineExpire: +(A.mineExpire / gs).toFixed(2),
    otherWaves: +(A.mineOthersWaves / gs).toFixed(2), topKeys,
    cannonUse: +(A.cannonUse / gs).toFixed(2), orAdd: +((A.orAdd || 0) / gs).toFixed(2), orDrop: +((A.orDrop || 0) / gs).toFixed(2),
    cannonCtrRate: +(100 * A.cannonCtr / (A.cannonUse || 1)).toFixed(1), mineKey: +((A.keys.mine || 0) / gs).toFixed(2),
    cond: Object.fromEntries(Object.entries(A.cond).map(([k, c]) => [k, {
      share: +(100 * c[0] / ar).toFixed(1), pDef: c[0] ? +(100 * c[1] / c[0]).toFixed(1) : null,
      pAtk: c[0] ? +(100 * c[2] / c[0]).toFixed(1) : null,
      pAtkGivenDef: c[1] ? +(100 * c[3] / c[1]).toFixed(1) : null,
    }])),
  };
}

for (const subj of SUBJ) for (const mode of MODES) for (const n of NS) {
  const t0 = Date.now();
  const r = cell(subj, n, mode);
  r.sec = Math.round((Date.now() - t0) / 1000);
  appendFileSync(OUT_ABS, JSON.stringify(r) + '\n' + gameRows.filter(x => x.subj === subj && x.n === n && x.mode === mode).map(x => JSON.stringify(x)).join('\n') + '\n');
  console.log(JSON.stringify(r));
}
for (let ai = 0; ai < SUBJ.length; ai++) for (let bi = ai + 1; bi < SUBJ.length; bi++) {
  for (const mode of MODES) for (const n of NS) {
    const a = SUBJ[ai], b = SUBJ[bi];
    const am = new Map(gameRows.filter(x => x.subj === a && x.n === n && x.mode === mode && !x.draw).map(x => [x.game, x.place]));
    const bm = new Map(gameRows.filter(x => x.subj === b && x.n === n && x.mode === mode && !x.draw).map(x => [x.game, x.place]));
    const diffs = [], av = [], bv = [];
    for (const [g, x] of am) if (bm.has(g)) { diffs.push(bm.get(g) - x); av.push(x); bv.push(bm.get(g)); }
    if (!diffs.length) continue;
    const ps = pairedStats(diffs);
    const mean = arr => arr.reduce((s, x) => s + x, 0) / arr.length;
    const row = {
      type: 'pair', a, b, n, mode, poolSig, pairs: diffs.length,
      placeA: +(100 * mean(av)).toFixed(2), placeB: +(100 * mean(bv)).toFixed(2),
      delta: +(100 * ps.mean).toFixed(2), ci: ps.se == null ? null : +(196 * ps.se).toFixed(2),
    };
    appendFileSync(OUT_ABS, JSON.stringify(row) + '\n');
    console.log(JSON.stringify(row));
  }
}
