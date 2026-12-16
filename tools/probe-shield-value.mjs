#!/usr/bin/env node
// Decision-level effectiveness probe for proto control and holo barrier.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { sandbox, mulberry32, ROOT, rejectUnknownFlags, loadChamp } from './audit-lib.mjs';
import { widOf } from '../champion-map/pack-id.mjs';
import { makePlacementTrack, placeScoreOf } from './placement-lib.mjs';
import { rulesFingerprint } from './rules-fingerprint.mjs';
import { blockPoints, isHoloLethalSaved } from './skill-value-lib.mjs';

rejectUnknownFlags(process.argv.slice(2), ['subj', 'n', 'mode', 'games', 'seed', 'eps', 'temp', 'band', 'keys', 'out', 'selftest', 'support', 'pack'], 'probe-shield-value');
const arg = (k, d) => { const f = process.argv.find(a => a.startsWith('--' + k + '=')); return f ? f.slice(k.length + 3) : d; };
/* 默认被测包随名册走：12-17 把退役的 `HOLO-MINI8-P4` 换成现役的 `STYL-HOLO-P2`（它是"治白送治到停用"的那个极端样本，
 *   与另两枚现役 holo 载体并排才读得出中间点在哪）。 */
const SUBJ = arg('subj', 'V2-E3B-F60-PPO,COMBO5K-MULTI-PPO,STYL-HOLO-P2').split(',').map(x => x.trim()).filter(Boolean);
const NS = arg('n', '5,8').split(',').map(Number);
const MODES = arg('mode', 'multi,long').split(',').filter(Boolean);
const GAMES = Number(arg('games', '80'));
const SEED0 = Number(arg('seed', '4242'));
const EPS = Number(arg('eps', '0.1'));
const TEMP = Number(arg('temp', '0.15'));
const KEYS = arg('keys', 'proto,holo').split(',').map(x => x.trim()).filter(Boolean);
const BANDARG = arg('band', 'mixed');
const SUPPORT = Number(arg('support', '0'));
if (![0, 1, 2].includes(SUPPORT)) throw new Error('probe-shield-value: --support 只认 0/1/2（收到 ' + arg('support', '0') + '）');
for (const k of KEYS) if (!['proto', 'holo'].includes(k)) throw new Error('probe-shield-value: 暂不支持 --keys=' + k);
if (!SUBJ.length || new Set(SUBJ).size !== SUBJ.length) throw new Error('probe-shield-value: --subj 必须非空且不重复');
if (NS.some(n => !Number.isInteger(n) || n < 2 || n > 8)) throw new Error('probe-shield-value: --n 只支持 2..8');
if (!['mixed', 'hard', 'soft'].includes(BANDARG)) throw new Error('probe-shield-value: --band 只认 mixed/hard/soft');

const W = sandbox(ROOT);
const R = W.EpirusRules, S = W.EpirusState, Play = W.EpirusPlay, P = W.EpirusPolicy, T = W.EpirusTrainer, D = W.EpirusPoolDraw;
T.setSupportPrior(SUPPORT);
if (T.supportPriorOn() !== SUPPORT) throw new Error('probe-shield-value: 全息送盾先验未能设成 ' + SUPPORT + '（读到 ' + T.supportPriorOn() + '）');
if (process.argv.includes('--selftest')) {
  const ok = (c, m) => { if (!c) throw new Error('probe-shield-value selftest: ' + m); };
  ok(blockPoints(R, R.SK.RAILGUN) === 1, '电磁炮按只能用盾挡的技能计 1');
  ok(blockPoints(R, R.SK.GUN) === 0.5, '枪按普通技能计 0.5');
  ok(blockPoints(R, R.SK.FIRESTORM) === 1, '天火绕过普通防，只认原型控制时计 1');
  ok(!isHoloLethalSaved({ hp0: 1, actualDmg: 2, blockedHp: 0, diedInRound: true }), '未格挡任何伤害且被打死不得计为救即死');
  ok(!isHoloLethalSaved({ hp0: 2, actualDmg: 2, blockedHp: 1, diedInRound: true }), '挡了1血但当回合仍阵亡不得计为救即死');
  ok(isHoloLethalSaved({ hp0: 2, actualDmg: 1, blockedHp: 1, diedInRound: false }), '格挡>=1且无盾本回合致命、并当回合存活才计为救即死');
  console.log('probe-shield-value selftest OK（6 条）');
  process.exit(0);
}
const msb = { window: {}, console, Math, JSON, Object, Array, Number, String, Error, isNaN, parseInt, parseFloat, Date };
msb.globalThis = msb;
vm.runInNewContext(readFileSync(join(ROOT, 'js/pool-manifest.js'), 'utf8'), msb);
const MAN = msb.window.EPIRUS_CHAMPION_POOL;
const PARAMS = {};
const mono = { window: {}, console };
mono.globalThis = mono;
vm.runInNewContext(readFileSync(join(ROOT, 'js/bundled-champion-pool.js'), 'utf8'), mono);
for (const x of mono.window.EPIRUS_CHAMPION_POOL.members) PARAMS[x.id] = P.unpack(x.pack, true);
for (const id of SUBJ) if (!PARAMS[id]) throw new Error('probe-shield-value: 被测包不在当前池，也没用 --pack 指到盘上件: ' + id);
/* 12-17 加 `--pack=<权重文件[,...]>`：量**不在池里的候选件**（训练臂产物）。
 *   为什么需要：旋钮当初是在这把尺上调出来的，判"提效有没有达成"就得回到同一把尺复测——
 *   Stage-1 `perCast` 用的是 `fixtures.tsv` 那张对手表，同一只包两把尺会给反号的读数。
 *   候选件不进对手名单（它本来不在池里），但**不许与在册枚同名**（否则现役件的账会被顶掉）。 */
const PACKS = (arg('pack', '') || '').split(',').map(x => x.trim()).filter(Boolean);
const candWid = {};
for (const pf of PACKS) {
  const f = resolve(ROOT, pf);
  if (!existsSync(f)) throw new Error('probe-shield-value: --pack 指定的件不在盘上: ' + pf);
  const cid = basename(f).replace(/\.(bak|js)$/, '');
  if (PARAMS[cid]) throw new Error('probe-shield-value: --pack 解析出的 id 与在册枚同名: ' + cid + ' ⇒ 那种件请用 --subj 直接量');
  const wid = widOf(readFileSync(f, 'utf8'));
  if (!wid) throw new Error('probe-shield-value: --pack ' + pf + ' 解不出 wid ⇒ 不是可读的权重件，拒绝');
  const pm = loadChamp(W, f);
  if (!pm) throw new Error('probe-shield-value: --pack ' + pf + ' 读不出参数（外壳不认）');
  PARAMS[cid] = pm; candWid[cid] = wid;
  if (!SUBJ.includes(cid)) SUBJ.push(cid);
}

const EXCLUDE = new Set(SUBJ);
const OPPONENTS = MAN.members.filter(m => !EXCLUDE.has(m.id)).map(m => ({ id: m.id, wid: m.wid, tier: m.tier }));
const poolSig = createHash('sha1').update(JSON.stringify(OPPONENTS.map(m => [m.id, m.wid, m.tier]).sort())).digest('hex').slice(0, 12);
const BAND = { hard: { hard: 1 }, soft: { soft: 1 }, mixed: { hard: 0.5, soft: 0.5 } }[BANDARG];
const OUT = resolve(ROOT, arg('out', join('scratch', 'shield-value', SUBJ.join('__').replace(/[^A-Za-z0-9_.-]+/g, '_') + (SUPPORT ? '-sup' + SUPPORT : '') + '-s' + SEED0 + '-g' + GAMES + '.jsonl')));
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({
  type: 'meta', tool: 'probe-shield-value', version: 1, createdAt: new Date().toISOString(),
  rulesFingerprint: rulesFingerprint(ROOT), subjects: SUBJ, opponents: OPPONENTS, poolSig, keys: KEYS,
  packs: PACKS, candWid,
  n: NS, modes: MODES, games: GAMES, seed: SEED0, eps: EPS, temp: TEMP, band: BANDARG, supportRequested: SUPPORT, supportPrior: T.supportPriorOn(), supportPriorKnobs: T.supportPriorKnobs(),
  caliber: 'points/use; blocked normal=0.5, snipe/railgun/cannon/firestorm=1, reflected HP=1; holo additionally penalizes no-threat gifts to non-prep targets and records own-proto redundancy, multi-holo ambiguity, prep target and lethal-save',
}) + '\n');

function newAgg() {
  return {
    games: 0, decisions: 0, place: 0, decided: 0, opp: { proto: 0, holo: 0 },
    proto: { use: 0, active: 0, effective: 0, voided: 0, blocked: 0, blockedNormal: 0, blockedHigh: 0, blockedHp: 0, reflects: 0, reflectHp: 0, points: 0 },
    holo: { use: 0, active: 0, effective: 0, voided: 0, blocked: 0, blockedNormal: 0, blockedHigh: 0, blockedHp: 0, reflects: 0, reflectHp: 0, points: 0,
      redundantSelfProto: 0, ambiguousHolo: 0, targetPrep: 0, lethalSaved: 0, targetThreatened: 0,
      wastedOrdinary: 0, wastedPrep: 0, wastedDefense: 0, wastedNoAction: 0, targetHpSum: 0, targetEpSum: 0, targetKnown: 0, targetDied: 0 },
  };
}
function runCell(subj, n, mode) {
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
      cs.push(pid === me ? function (state, p2, legal) {
        const pk = base(state, p2, legal);
        const k = pk && (pk.key || pk);
        const affordable = key => (legal || []).some(l => l && l.key === key && l.affordable);
        for (const q of KEYS) if (affordable(q)) A.opp[q]++;
        DEC.push({ rd: state.round, ev0: state.events.length, key: k, target: pk && pk.target,
          hpAll: state.p.map(q => q.hp || 0), epAll: state.p.map(q => q.ep || 0) });
        return pk;
      } : base);
    }
    const track = makePlacementTrack();
    Play.autoGameN(st, cs, track.onTurn, undefined, undefined);
    A.games++;
    const ev = st.events;
    const rds = DEC.map(x => x.rd).filter((v, i, arr) => arr.indexOf(v) === i).sort((a, b) => a - b);
    for (let i = 0; i < rds.length; i++) {
      const d = DEC.find(x => x.rd === rds[i]);
      const end = i + 1 < rds.length ? DEC.find(x => x.rd === rds[i + 1]).ev0 : ev.length;
      const w = ev.slice(d.ev0, end);
      const act = w.find(e => e.type === 'action' && e.pid === me && e.outcome === 'ok');
      const actual = act ? act.key : null;
      const voided = w.some(e => e.type === 'voided' && e.pid === me && (!actual || e.by !== actual));
      A.decisions++;
      if (actual === 'proto') {
        A.proto.use++;
        const active = !voided && w.some(e => e.type === 'guardSet' && e.pid === me && e.key === R.SK.PROTO);
        if (active) A.proto.active++;
        if (voided) A.proto.voided++;
        let points = 0;
        for (const e of w) {
          if (e.to !== me && e.type === 'blocked') continue;
          if (e.type === 'blocked' && e.to === me && e.by === '原型制御') {
            const via = e.via;
            A.proto.blocked++;
            A.proto.blockedHp += Math.max(0, e.amt || 0);
            if (blockPoints(R, via) === 1) A.proto.blockedHigh++;
            else A.proto.blockedNormal++;
            points += blockPoints(R, via);
          } else if (e.type === 'reflect' && e.to === me && e.by === 'proto') {
            const amt = Math.max(0, e.amt || 0);
            A.proto.reflects++; A.proto.reflectHp += amt; points += amt;
          }
        }
        A.proto.points += points;
        if (points > 0) A.proto.effective++;
      }
      if (actual === 'holo') {
        const t = act && act.target != null ? act.target : d.target;
        A.holo.use++;
        if (voided) A.holo.voided++;
        const holoEvents = w.filter(e => e.type === 'holoSet' && e.target === t);
        const active = !voided && holoEvents.some(e => e.pid === me);
        const selfProto = w.some(e => e.type === 'action' && e.pid === t && e.outcome === 'ok' && e.key === R.SK.PROTO);
        const mirrorProto = w.some(e => (e.type === 'mirrorCopySelf' && e.pid === t && e.key === R.SK.PROTO) ||
          (e.type === 'guardSet' && e.pid === t && e.key === R.SK.PROTO && e.copied));
        const ambiguous = holoEvents.some(e => e.pid !== me);
        if (active) A.holo.active++;
        if (selfProto || mirrorProto) A.holo.redundantSelfProto++;
        if (ambiguous) A.holo.ambiguousHolo++;
        const targetActions = w.filter(e => e.type === 'action' && e.pid === t && e.outcome === 'ok');
        const targetKey = targetActions.length ? targetActions[0].key : null;
        const PREP = new Set([R.SK.RING, R.SK.CHARGE, R.SK.CURSE, R.SK.FIRESTORM, R.SK.MINE, R.SK.ROD, R.SK.BIG_T, R.SK.CANNON]);
        const prep = PREP.has(targetKey);
        const defended = targetKey && R.byKey[targetKey] && R.byKey[targetKey].cat === R.CAT.DEFENSE;
        const threatened = w.some(e => ['damage', 'blocked', 'reflect', 'transfer'].includes(e.type) && e.to === t) ||
          w.some(e => e.type === 'action' && e.pid !== t && e.outcome === 'ok' && R.byKey[e.key] && R.byKey[e.key].dmg && (e.target === t || e.target2 === t));
        if (threatened) A.holo.targetThreatened++;
        if (prep) A.holo.targetPrep++;
        let points = 0, blockedHp = 0, actualDmg = 0, healedHp = 0;
        for (const e of w) {
          if (e.type === 'blocked' && e.to === t && e.by === '原型制御' && !selfProto && !mirrorProto && !ambiguous) {
            A.holo.blocked++;
            const amt = Math.max(0, e.amt || 0);
            blockedHp += amt; A.holo.blockedHp += amt;
            if (blockPoints(R, e.via) === 1) A.holo.blockedHigh++;
            else A.holo.blockedNormal++;
            points += blockPoints(R, e.via);
          } else if (e.type === 'reflect' && e.to === t && e.by === 'proto' && !selfProto && !mirrorProto && !ambiguous) {
            const amt = Math.max(0, e.amt || 0);
            A.holo.reflects++; A.holo.reflectHp += amt; points += amt;
          } else if (e.type === 'damage' && e.to === t) {
            actualDmg += Math.max(0, e.amt || 0);
          } else if (e.type === 'heal' && e.pid === t) {
            healedHp += Math.max(0, e.amt || 0);
          }
        }
        const diedInRound = w.some(e => e.type === 'death' && e.pid === t);
        A.holo.points += points;
        if (points > 0) A.holo.effective++;
        else if (active && !selfProto && !mirrorProto && !ambiguous && !voided) {
          if (prep) A.holo.wastedPrep++;
          else if (defended) A.holo.wastedDefense++;
          else if (targetKey) A.holo.wastedOrdinary++;
          else A.holo.wastedNoAction++;
        }
        if (t != null) {
          A.holo.targetKnown++;
          A.holo.targetHpSum += Math.max(0, d.hpAll[t] || 0);
          A.holo.targetEpSum += Math.max(0, d.epAll[t] || 0);
          if (isHoloLethalSaved({ hp0: d.hpAll[t] || 0, healedHp, actualDmg, blockedHp, diedInRound })) A.holo.lethalSaved++;
          if (diedInRound) A.holo.targetDied++;
        }
      }
    }
    const draw = st.winner === 'draw';
    const rank = draw ? null : track.ranks(st)[me];
    const sc = draw ? null : placeScoreOf(rank, n);
    if (sc != null) { A.decided++; A.place += sc; }
  }
  const p = (x, y) => y ? +(100 * x / y).toFixed(1) : null;
  return {
    type: 'cell', subj, n, mode, poolSig, games: A.games, decisions: A.decisions, place: +(100 * A.place / Math.max(1, A.decided)).toFixed(1), opp: A.opp,
    proto: { use: A.proto.use, active: A.proto.active, effective: A.proto.effective, voided: A.proto.voided,
      blocked: A.proto.blocked, blockedNormal: A.proto.blockedNormal, blockedHigh: A.proto.blockedHigh, blockedHp: +A.proto.blockedHp.toFixed(2),
      reflects: A.proto.reflects, reflectHp: +A.proto.reflectHp.toFixed(2), points: +A.proto.points.toFixed(2),
      useRate: p(A.proto.use, A.opp.proto), effectRate: p(A.proto.points, A.proto.use), hitUseRate: p(A.proto.effective, A.proto.use) },
    holo: { use: A.holo.use, active: A.holo.active, effective: A.holo.effective, voided: A.holo.voided,
      netPoints: +(A.holo.points - A.holo.wastedOrdinary - A.holo.wastedNoAction).toFixed(2),
      blocked: A.holo.blocked, blockedNormal: A.holo.blockedNormal, blockedHigh: A.holo.blockedHigh, blockedHp: +A.holo.blockedHp.toFixed(2),
      reflects: A.holo.reflects, reflectHp: +A.holo.reflectHp.toFixed(2), points: +A.holo.points.toFixed(2),
      redundantSelfProto: A.holo.redundantSelfProto, ambiguousHolo: A.holo.ambiguousHolo, targetPrep: A.holo.targetPrep,
      wastedOrdinary: A.holo.wastedOrdinary, wastedPrep: A.holo.wastedPrep, wastedDefense: A.holo.wastedDefense, wastedNoAction: A.holo.wastedNoAction,
      lethalSaved: A.holo.lethalSaved, targetDied: A.holo.targetDied, targetThreatened: A.holo.targetThreatened, targetHpAvg: +(A.holo.targetHpSum / Math.max(1, A.holo.targetKnown)).toFixed(2),
      targetEpAvg: +(A.holo.targetEpSum / Math.max(1, A.holo.targetKnown)).toFixed(2),
      useRate: p(A.holo.use, A.opp.holo), effectRate: p(A.holo.points, A.holo.use), netEffectRate: p(A.holo.points - A.holo.wastedOrdinary - A.holo.wastedNoAction, A.holo.use), hitUseRate: p(A.holo.effective, A.holo.use) },
  };
}
for (const subj of SUBJ) for (const mode of MODES) for (const n of NS) {
  const row = runCell(subj, n, mode);
  writeFileSync(OUT, JSON.stringify(row) + '\n', { flag: 'a' });
  console.log(JSON.stringify(row));
}
