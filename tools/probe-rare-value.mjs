#!/usr/bin/env node
// Decision-level value probe for transfer, railgun and drain.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { sandbox, mulberry32, ROOT, rejectUnknownFlags } from './audit-lib.mjs';
import { damageCreditShare } from './damage-attribution.mjs';
import { makePlacementTrack, placeScoreOf } from './placement-lib.mjs';
import { rulesFingerprint } from './rules-fingerprint.mjs';

rejectUnknownFlags(process.argv.slice(2), ['subj', 'n', 'mode', 'games', 'seed', 'eps', 'temp', 'band', 'keys', 'out', 'selftest'], 'probe-rare-value');
const arg = (k, d) => { const f = process.argv.find(a => a.startsWith('--' + k + '=')); return f ? f.slice(k.length + 3) : d; };
const SUBJ = arg('subj', 'CMB-9101,PFSP-C2-CHAIN-P4,V2-COMBO5K-P2').split(',').map(x => x.trim()).filter(Boolean);
const NS = arg('n', '5,8').split(',').map(Number);
const MODES = arg('mode', 'multi,long').split(',').filter(Boolean);
const GAMES = Number(arg('games', '80'));
const SEED0 = Number(arg('seed', '4242'));
const EPS = Number(arg('eps', '0.1'));
const TEMP = Number(arg('temp', '0.15'));
const KEYS = arg('keys', 'transfer,railgun,drain').split(',').map(x => x.trim()).filter(Boolean);
const BANDARG = arg('band', 'mixed');
if (!SUBJ.length || new Set(SUBJ).size !== SUBJ.length) throw new Error('probe-rare-value: --subj 必须是非空且不重复的池成员');
if (NS.some(n => !Number.isInteger(n) || n < 2 || n > 8)) throw new Error('probe-rare-value: --n 只支持 2..8');
if (!(GAMES > 0) || !MODES.length || !KEYS.length) throw new Error('probe-rare-value: --games/--mode/--keys 必须非空');
for (const k of KEYS) if (!['transfer', 'railgun', 'drain'].includes(k)) throw new Error('probe-rare-value: 暂不支持 --keys=' + k);
if (!['mixed', 'hard', 'soft'].includes(BANDARG)) throw new Error('probe-rare-value: --band 只认 mixed/hard/soft');

if (process.argv.includes('--selftest')) {
  const R = sandbox(ROOT).EpirusRules;
  const ok = (c, m) => { if (!c) throw new Error('probe-rare-value selftest: ' + m); };
  ok(isTransferableThreat({ type: 'damage', to: 0, via: R.SK.GUN }, R, 0), '枪伤是转移威胁');
  ok(!isTransferableThreat({ type: 'damage', to: 0, via: R.SK.TANK }, R, 0), '坦克穿转移，不算威胁');
  ok(!isTransferableThreat({ type: 'damage', to: 0, via: R.SK.BIG_T }, R, 0), '大雷穿转移，不算威胁');
  ok(!isTransferableThreat({ type: 'damage', to: 0, via: 'taunt' }, R, 0), '挑衅违约不是技能攻击');
  console.log('probe-rare-value selftest OK（4 条）');
  process.exit(0);
}

const W = sandbox(ROOT);
const S = W.EpirusState, Play = W.EpirusPlay, P = W.EpirusPolicy, T = W.EpirusTrainer, D = W.EpirusPoolDraw, R = W.EpirusRules;
for (const mode of MODES) if (!R.MODES[mode]) throw new Error('probe-rare-value: 未知 --mode=' + mode);
const msb = { window: {}, console, Math, JSON, Object, Array, Number, String, Error, isNaN, parseInt, parseFloat, Date };
msb.globalThis = msb;
vm.runInNewContext(readFileSyncCompat('js/pool-manifest.js'), msb);
const MAN = msb.window.EPIRUS_CHAMPION_POOL;
const PARAMS = {};
const mono = { window: {}, console };
mono.globalThis = mono;
vm.runInNewContext(readFileSyncCompat('js/bundled-champion-pool.js'), mono);
for (const x of mono.window.EPIRUS_CHAMPION_POOL.members) PARAMS[x.id] = P.unpack(x.pack, true);
for (const m of MAN.members) if (!PARAMS[m.id]) throw new Error('probe-rare-value: 池成员解包失败 ' + m.id);
for (const id of SUBJ) if (!PARAMS[id]) throw new Error('probe-rare-value: 被测包不在当前池: ' + id);

const EXCLUDE = new Set(SUBJ);
const OPPONENTS = MAN.members.filter(m => !EXCLUDE.has(m.id)).map(m => ({ id: m.id, wid: m.wid, tier: m.tier }));
const poolSig = createHash('sha1').update(JSON.stringify(OPPONENTS.map(m => [m.id, m.wid, m.tier]).sort())).digest('hex').slice(0, 12);
const BAND = { hard: { hard: 1 }, soft: { soft: 1 }, mixed: { hard: 0.5, soft: 0.5 } }[BANDARG];
const OUT_REL = arg('out', join('scratch', 'rare-value', SUBJ.join('__').replace(/[^A-Za-z0-9_.-]+/g, '_') + '-s' + SEED0 + '-g' + GAMES + '.jsonl'));
const OUT = resolve(ROOT, OUT_REL);
mkdirSync(dirname(OUT), { recursive: true });
const meta = {
  type: 'meta', tool: 'probe-rare-value', version: 1, createdAt: new Date().toISOString(),
  rulesFingerprint: rulesFingerprint(ROOT), subjects: SUBJ, opponents: OPPONENTS, poolSig,
  keys: KEYS, n: NS, modes: MODES, games: GAMES, seed: SEED0, eps: EPS, temp: TEMP, band: BANDARG,
  caliber: 'per subject decision, post-resolved window; transfer threat=non-pierce incoming damage/blocked + actual transfer; drain effect=direct drain damage + 摄魂 heal; railgun effect=attributed electric damage plus bead-chain accounting',
};
writeFileSync(OUT, JSON.stringify(meta) + '\n');
console.error('# jsonl = ' + OUT);

function readFileSyncCompat(rel) { return readFileSync(join(ROOT, rel), 'utf8'); }
function isNonTransferableIncoming(e, rules, victim) {
  if (!e || e.to !== victim || !['damage', 'blocked', 'reflect'].includes(e.type)) return false;
  const via = e.via;
  if (!via) return false;
  if (via === rules.SK.TANK || via === rules.SK.BIG_T) return true;
  const def = rules.byKey[via];
  return !!(def && def.pierce && def.pierce.transfer);
}
function isTransferableThreat(e, rules, victim) {
  if (!e || e.to !== victim || !['damage', 'blocked', 'reflect'].includes(e.type)) return false;
  const via = e.via;
  if (!via || via === 'mine' || via === 'taunt' || via === 'dream' || via === 'hop' || via === 'focusCannon' || via === 'end') return false;
  const def = rules.byKey[via];
  if (!def) return false;
  if (via === rules.SK.BIG_T) return false;
  return !(def.pierce && def.pierce.transfer);
}

function newAgg() {
  return {
    games: 0, aliveDecisions: 0, placeSum: 0, placeSq: 0, decided: 0,
    opp: { transfer: 0, railgun: 0, drain: 0 },
    transfer: { use: 0, effectiveUse: 0, voided: 0, failedExecution: 0, noTransferableIncoming: 0, noIncoming: 0,
      threatOpp: 0, threatUse: 0, threatMissOpp: 0, savedHp: 0, missedHp: 0,
      missedWhenUse: 0, missedWhenNotUse: 0, missedWhenOpp: 0, empty: 0, landed: 0,
      targetHpSum: 0, targetEpSum: 0, targetKnown: 0, destDamaged: 0 },
    railgun: { use: 0, effectiveUse: 0, landed: 0, voided: 0, rodBlocked: 0, blocked: 0, redirected: 0, damage: 0, blockedHp: 0, complete: 0, zero: 0, newElecGained: 0, beadSpent: 0, beadExpired: 0, chainNew: 0, chainDamage: 0 },
    drain: { use: 0, landed: 0, voided: 0, blocked: 0, redirect: 0, targetDamage: 0, heal: 0, chainDamage: 0, success: 0, vampire: 0 },
    beads: { elecGainEvents: 0, boomGainEvents: 0, elecSpendEvents: 0, boomSpendEvents: 0, elecExpired: 0, boomExpired: 0 },
    keys: {},
  };
}
function scoreCell(subj, n, mode) {
  const A = newAgg();
  for (let g = 0; g < GAMES; g++) {
    const seed = ((SEED0 * 1000003) ^ (g * 7919) ^ (n * 131)) >>> 0;
    const comp = D.compose(OPPONENTS, n - 1, D.rng(seed), null, BAND);
    const me = g % n;
    const st = S.createState(mode, { next: mulberry32(seed) }, n);
    st.slotSalt = seed || 1;
    const DEC = [];
    const cs = [];
    for (let pid = 0; pid < n; pid++) {
      const id = pid === me ? subj : comp.seats[pid < me ? pid : pid - 1].id;
      const base = T.policyChooserN(PARAMS[id], TEMP, EPS, 5, 'soft');
      cs.push(pid === me ? function (s2, p2, lg) {
        const pk = base(s2, p2, lg);
        const k = pk && (pk.key || pk);
        const legal = lg || [];
        const affordable = key => legal.some(c => c && c.key === key && c.affordable);
        const opp = {};
        for (const key of KEYS) opp[key] = !!affordable(key);
        const p = s2.p[me];
        DEC.push({
          rd: s2.round, ev0: s2.events.length, key: k, target: pk && pk.target, bead: pk && pk.bead, opp,
          ep0: p.ep || 0, hp0: p.hp || 0, elec0: p.elec || 0, boom0: p.boom || 0,
          hpAll: s2.p.map(q => q.hp || 0), epAll: s2.p.map(q => q.ep || 0),
        });
        return pk;
      } : base);
    }
    const track = makePlacementTrack();
    Play.autoGameN(st, cs, track.onTurn, undefined, undefined);
    A.games++;
    for (const key of KEYS) for (const d of DEC) if (d.opp[key]) A.opp[key]++;
    const ev = st.events;
    const rds = DEC.map(d => d.rd).filter((v, i, arr) => arr.indexOf(v) === i).sort((a, b) => a - b);
    let lastElecGainRound = null;
    for (let i = 0; i < rds.length; i++) {
      const rd = rds[i];
      const d = DEC.find(x => x.rd === rd);
      const nextEv0 = i + 1 < rds.length ? DEC.find(x => x.rd === rds[i + 1]).ev0 : ev.length;
      const w = ev.slice(d.ev0, nextEv0);
      const act = w.find(e => e.type === 'action' && e.pid === me && e.outcome === 'ok');
      const actualKey = act ? act.key : null;
      const actTarget = act && act.target != null ? act.target : d.target;
      const voided = w.some(e => e.type === 'voided' && e.pid === me && (!actualKey || e.by !== actualKey));
      A.aliveDecisions++;
      if (actualKey) A.keys[actualKey] = (A.keys[actualKey] || 0) + 1;
      if (actualKey === 'charge') {
        const gain = w.find(e => e.type === 'bead' && e.pid === me && e.kind === 'elec' && e.delta > 0);
        if (d.elec0 === 0 && gain) {
          A.railgun.newElecGained++;
          lastElecGainRound = rd;
        }
      }
      if (actualKey === 'transfer') {
        A.transfer.use++;
        if (!voided) A.transfer.landed++;
        if (voided) A.transfer.voided++;
        const transferEvents = !voided && actTarget != null ? w.filter(e => e.type === 'transfer' && e.to === me && e.dest === actTarget) : [];
        const saved = transferEvents.reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
        const missedEvents = w.filter(e => isTransferableThreat(e, R, me));
        const missed = missedEvents.reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
        const nonTrans = w.filter(e => isNonTransferableIncoming(e, R, me)).reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
        const threat = saved + missed;
        A.transfer.savedHp += saved;
        A.transfer.missedHp += missed;
        A.transfer.missedWhenUse += missed;
        if (voided) A.transfer.voided++;
        else if (saved > 0) A.transfer.effectiveUse++;
        else if (missed > 0) A.transfer.failedExecution++;
        else if (nonTrans > 0) A.transfer.noTransferableIncoming++;
        else A.transfer.noIncoming++;
        if (threat > 0) { A.transfer.threatOpp++; A.transfer.threatUse++; }
        else A.transfer.empty++;
        if (actTarget != null) {
          A.transfer.targetKnown++;
          A.transfer.targetHpSum += Math.max(0, d.hpAll[actTarget] || 0);
          A.transfer.targetEpSum += Math.max(0, d.epAll[actTarget] || 0);
        }
        for (const te of transferEvents) {
          const dd = w.find(e => e.type === 'damage' && e.to === te.dest && e.source === te.source && e.via === te.via);
          if (dd) A.transfer.destDamaged += Math.max(0, dd.amt || 0);
        }
      } else {
        const missed = w.filter(e => isTransferableThreat(e, R, me)).reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
        if (missed > 0) {
          A.transfer.missedWhenNotUse += missed;
          if (d.opp.transfer) { A.transfer.threatOpp++; A.transfer.threatMissOpp++; A.transfer.missedWhenOpp += missed; }
        }
        A.transfer.missedHp += missed;
      }
      if (actualKey === 'railgun') {
        A.railgun.use++;
        if (!voided) A.railgun.landed++;
        if (voided) A.railgun.voided++;
        if (d.elec0 > 0) A.railgun.beadSpent++;
        if (lastElecGainRound != null && rd - lastElecGainRound === 1) A.railgun.chainNew++;
        const dmgs = w.filter(e => e.type === 'damage' && e.via === R.SK.RAILGUN && damageCreditShare(e, me) > 0);
        const dmg = dmgs.reduce((s, e) => s + Math.max(0, (e.amt || 0) * damageCreditShare(e, me)), 0);
        const blocked = w.filter(e => e.type === 'blocked' && e.via === R.SK.RAILGUN && (actTarget == null || e.to === actTarget));
        const rod = w.some(e => e.type === 'rodBlock' && e.by === R.SK.RAILGUN && (actTarget == null || e.pid === actTarget));
        const redirected = w.filter(e => e.type === 'transfer' && e.source === me && e.via === R.SK.RAILGUN);
        A.railgun.damage += dmg;
        A.railgun.blockedHp += blocked.reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
        if (dmg >= 2) A.railgun.complete++;
        else if (dmg <= 0) A.railgun.zero++;
        if (rod) A.railgun.rodBlocked++;
        if (blocked.length) A.railgun.blocked++;
        if (redirected.length) A.railgun.redirected++;
        if (!voided && dmg >= 2) A.railgun.effectiveUse++;
        if (lastElecGainRound != null && rd - lastElecGainRound === 1) A.railgun.chainDamage += dmg;
      }
      if (actualKey === R.SK.DRAIN) {
        A.drain.use++;
        if (!voided) A.drain.landed++;
        if (voided) A.drain.voided++;
        const dmgEvents = w.filter(e => e.type === 'damage' && e.via === R.SK.DRAIN && damageCreditShare(e, me) > 0);
        const directDmg = dmgEvents.filter(e => actTarget == null || e.to === actTarget).reduce((s, e) => s + Math.max(0, (e.amt || 0) * damageCreditShare(e, me)), 0);
        const chainDmg = w.filter(e => e.type === 'damage' && e.via === 'chain' && damageCreditShare(e, me) > 0);
        const healEvents = w.filter(e => e.type === 'heal' && e.pid === me && e.reason === '摄魂');
        const heal = healEvents.reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
        const blocked = w.filter(e => e.type === 'blocked' && e.via === R.SK.DRAIN && (actTarget == null || e.to === actTarget));
        const redirected = w.some(e => e.type === 'transfer' && e.to === me && e.via === R.SK.DRAIN);
        A.drain.blocked += blocked.reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
        A.drain.targetDamage += directDmg;
        A.drain.heal += heal;
        A.drain.chainDamage += chainDmg.reduce((s, e) => s + Math.max(0, (e.amt || 0) * damageCreditShare(e, me)), 0);
        if (redirected) A.drain.redirect++;
        if (directDmg > 0 && heal > 0) A.drain.success++;
        if (heal >= 2) A.drain.vampire++;
      }
    }
    for (const e of ev) {
      if (e.type === 'bead' && e.pid === me) {
        if (e.kind === 'elec') { if (e.delta > 0) A.beads.elecGainEvents++; else A.beads.elecSpendEvents += Math.abs(e.delta); }
        if (e.kind === 'boom') { if (e.delta > 0) A.beads.boomGainEvents++; else A.beads.boomSpendEvents += Math.abs(e.delta); }
      }
      if (e.type === 'beadExpire' && e.pid === me) {
        const n0 = e.n > 0 ? e.n : 1;
        if (e.kind === 'elec') { A.beads.elecExpired += n0; A.railgun.beadExpired += n0; }
        if (e.kind === 'boom') A.beads.boomExpired += n0;
      }
    }
    const draw = st.winner === 'draw';
    const rank = draw ? null : track.ranks(st)[me];
    const sc = draw ? null : placeScoreOf(rank, n);
    if (!draw && sc != null) {
      A.decided++;
      A.placeSum += sc;
      A.placeSq += sc * sc;
    }
  }
  const g = Math.max(1, A.games), d = Math.max(1, A.decided);
  const r = (x, y) => y ? +(100 * x / y).toFixed(1) : null;
  return {
    type: 'cell', subj, n, mode, poolSig, games: A.games, aliveDecisions: A.aliveDecisions,
    place: +(100 * A.placeSum / d).toFixed(1), win: null,
    opp: A.opp,
    transfer: {
      use: A.transfer.use, effectRatePercent: +(100 * A.transfer.savedHp / Math.max(1, A.transfer.use)).toFixed(1),
      effectiveUse: A.transfer.effectiveUse, successRate: r(A.transfer.effectiveUse, A.transfer.use),
      voided: A.transfer.voided, failedExecution: A.transfer.failedExecution, noTransferableIncoming: A.transfer.noTransferableIncoming,
      noIncoming: A.transfer.noIncoming, oppRate: r(A.transfer.use, A.opp.transfer), threatWindows: A.transfer.threatOpp,
      threatCoverage: r(A.transfer.threatUse, A.transfer.threatOpp), threatMissedWhenAvailable: A.transfer.threatMissOpp,
      emptyUseRate: r(A.transfer.empty, A.transfer.use), savedHp: +A.transfer.savedHp.toFixed(2),
      missedHp: +A.transfer.missedHp.toFixed(2), missedWhenUse: +A.transfer.missedWhenUse.toFixed(2),
      missedWhenNotUse: +A.transfer.missedWhenNotUse.toFixed(2), missedWhenAvailable: +A.transfer.missedWhenOpp.toFixed(2),
      realizationWhenUsed: r(A.transfer.savedHp, A.transfer.savedHp + A.transfer.missedWhenUse),
      realizationWhenAvailable: r(A.transfer.savedHp, A.transfer.savedHp + A.transfer.missedWhenUse + A.transfer.missedWhenOpp),
      savedPerUse: +(A.transfer.savedHp / Math.max(1, A.transfer.use)).toFixed(2),
      targetHpAvg: +(A.transfer.targetHpSum / Math.max(1, A.transfer.targetKnown)).toFixed(2),
      targetEpAvg: +(A.transfer.targetEpSum / Math.max(1, A.transfer.targetKnown)).toFixed(2),
      destDamaged: +A.transfer.destDamaged.toFixed(2), voided: A.transfer.voided,
    },
    railgun: {
      use: A.railgun.use, effectiveUse: A.railgun.effectiveUse, successRate: r(A.railgun.effectiveUse, A.railgun.use), paidUse: A.railgun.beadSpent, freeUse: Math.max(0, A.railgun.use - A.railgun.beadSpent), completeUse: A.railgun.complete, zeroUse: A.railgun.zero, oppRate: r(A.railgun.use, A.opp.railgun), landed: A.railgun.landed, voided: A.railgun.voided,
      rodBlocked: A.railgun.rodBlocked, blocked: A.railgun.blocked, redirected: A.railgun.redirected, damage: +A.railgun.damage.toFixed(2), blockedHp: +A.railgun.blockedHp.toFixed(2),
      effectRate: r(A.railgun.damage, 2 * Math.max(1, A.railgun.use)), completeRate: r(A.railgun.complete, A.railgun.use),
      zeroRate: r(A.railgun.zero, A.railgun.use), newElecGained: A.railgun.newElecGained, beadSpent: A.railgun.beadSpent,
      beadExpired: A.railgun.beadExpired, chainNew: A.railgun.chainNew, chainDamage: +A.railgun.chainDamage.toFixed(2),
      chainUseRate: r(A.railgun.chainNew, A.railgun.use), beadWasteRate: r(A.railgun.beadExpired, A.railgun.newElecGained),
      damagePerNewBead: +(A.railgun.damage / Math.max(1, A.railgun.newElecGained)).toFixed(2),
      valuePerChainEP: +(A.railgun.damage / Math.max(1, A.railgun.newElecGained + 2 * A.railgun.use)).toFixed(3),
    },
    drain: {
      use: A.drain.use, successUse: A.drain.success, oppRate: r(A.drain.use, A.opp.drain), landed: A.drain.landed, voided: A.drain.voided,
      blocked: A.drain.blocked, redirect: A.drain.redirect, targetDamage: +A.drain.targetDamage.toFixed(2),
      heal: +A.drain.heal.toFixed(2), chainDamage: +A.drain.chainDamage.toFixed(2), successRate: r(A.drain.success, A.drain.use),
      effectPerUse: +((A.drain.targetDamage + A.drain.heal) / Math.max(1, A.drain.use)).toFixed(2),
      valuePerEP: +((A.drain.targetDamage + A.drain.heal) / Math.max(1, 3 * A.drain.use)).toFixed(3),
      vampire: A.drain.vampire,
    },
    beads: A.beads,
  };
}

for (const subj of SUBJ) for (const mode of MODES) for (const n of NS) {
  const row = scoreCell(subj, n, mode);
  writeFileSync(OUT, JSON.stringify(row) + '\n', { flag: 'a' });
  console.log(JSON.stringify(row));
}
