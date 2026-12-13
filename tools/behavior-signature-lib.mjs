#!/usr/bin/env node
/* behavior-signature-lib.mjs —— 统一多维行为签名采集与分块距离（牌型 + 出手顺序/转移 + 局面条件 + 目标选择 + 节奏）
 *
 * 为什么另立单一真源：旧 features.tsv 仅含 12 个粗局结果统计（且 drawRate/zeroRate 全表恒 0、5 列半数零并列），
 *   与真实 30 牌打法 Spearman 仅 0.098；同时仅看 30 牌边际计数又丢失出手顺序、条件适应与多人集火。
 *
 * 复用纪律（AGENTS §4）：
 *   · 桶编号与散度一律调 `tools/switch-lib.mjs`（hpEpBucket / jsDiv），不抄第二份实现；
 *   · 技能与类别一律从引擎 `R.SK / R.CAT / R.byKey / R.skills` 读取，不硬编码第二份名单；
 *   · 纯观测零副作用：不改写 state，不消耗 rng，保证带采集与不带采集的胜负轨迹逐位一致。
 */
import { hpEpBucket, jsDiv } from './switch-lib.mjs';

export const MECH_BUCKETS = ['ji', 'econ', 'def', 'atk', 'ctrl'];

export function mechBucketOf(R, key) {
  if (key === R.SK.JI) return 0;
  if (key === R.SK.CHARGE || key === R.SK.RING) return 1;
  const def = R.byKey && R.byKey[key];
  if (!def) return 4;
  if (def.cat === R.CAT.DEFENSE) return 2;
  if (def.cat === R.CAT.ATTACK) return 3;
  return 4;
}

export function createSigAcc() {
  return {
    acts: 0,
    games: { multi: 0, long: 0 },
    roundsSum: { multi: 0, long: 0 },
    card: { multi: {}, long: {} },
    chargeBead: { elec: 0, boom: 0 },
    r1: { n: 0, ji: 0, econ: 0, def: 0, atk: 0, ctrl: 0 },
    trans5: new Array(25).fill(0),
    transN: 0,
    jiRun: { runs: 0, sum: 0 },
    jiGun: { alt: 0, pairs: 0 },
    nonJi: { trans: 0, chg: 0 },
    timing: { firstAtkSum: 0, firstAtkGames: 0, firstHeavySum: 0, firstHeavyGames: 0 },
    chain: { rAvail: 0, rTaken: 0, lAvail: 0, lTaken: 0, fAvail: 0, fTaken: 0 },
    threatBuckets: Array.from({ length: 8 }, () => new Array(5).fill(0)),
    threatCtrl: { noThreatN: 0, noThreatDef: 0, threatN: 0, threatDef: 0 },
    hpCond: [new Array(5).fill(0), new Array(5).fill(0)],
    tgt: { acts: 0, focus: 0, games: 0, topSum: 0, kindSum: 0, lowHp: 0, highEp: 0 },
    ev: { dmgDealt: 0, voided: 0, beadGain: 0, beadSpend: 0, beadExpire: 0 },
  };
}

export function createGameTracker() {
  return {
    prevKey: null,
    prevBucket: -1,
    prevNonJi: null,
    curJiRun: 0,
    firstAtkRound: 0,
    firstHeavyRound: 0,
    lastTgt: null,
    tgtCnt: {},
  };
}

export function observeDecision(acc, gt, R, modeKey, state, pid, legal, pick) {
  if (!acc || !pick) return;
  const k = typeof pick === 'string' ? pick : pick.key;
  if (!k) return;
  const mMode = modeKey === 'long' ? 'long' : 'multi';
  const bk5 = mechBucketOf(R, k);
  const me = (state && state.p && state.p[pid]) || {};

  acc.acts++;
  acc.card[mMode][k] = (acc.card[mMode][k] || 0) + 1;
  if (k === R.SK.CHARGE && pick.bead) {
    if (pick.bead === 'boom') acc.chargeBead.boom++;
    else if (pick.bead === 'elec') acc.chargeBead.elec++;
  }

  /* 开局第 1 回合倾向 */
  if (state && state.round === 1) {
    acc.r1.n++;
    acc.r1[MECH_BUCKETS[bk5]]++;
  }

  /* 5 类机制一阶转移与连段/换招指标 */
  if (gt.prevBucket >= 0) {
    acc.trans5[gt.prevBucket * 5 + bk5]++;
    acc.transN++;
  }
  if (gt.prevKey != null) {
    acc.jiGun.pairs++;
    if ((gt.prevKey === R.SK.JI && k === R.SK.GUN) || (gt.prevKey === R.SK.GUN && k === R.SK.JI)) {
      acc.jiGun.alt++;
    }
  }
  if (k === R.SK.JI) {
    gt.curJiRun++;
  } else {
    if (gt.curJiRun > 0) {
      acc.jiRun.runs++;
      acc.jiRun.sum += gt.curJiRun;
      gt.curJiRun = 0;
    }
    if (gt.prevNonJi != null) {
      acc.nonJi.trans++;
      if (gt.prevNonJi !== k) acc.nonJi.chg++;
    }
    gt.prevNonJi = k;
  }

  const def = R.byKey && R.byKey[k];
  const round = (state && state.round) || 1;
  if (!gt.firstAtkRound && def && (def.cat === R.CAT.ATTACK || (R.ATK_EFFECT && R.ATK_EFFECT.includes(k)))) {
    gt.firstAtkRound = round;
  }
  if (!gt.firstHeavyRound && bk5 === 4) {
    gt.firstHeavyRound = round;
  }

  /* 前置 -> 兑现链条件选择率 */
  if (Array.isArray(legal)) {
    let canRail = false, canLaser = false, canFs = false;
    for (let i = 0; i < legal.length; i++) {
      const l = legal[i];
      if (!l || !l.affordable) continue;
      if (l.key === R.SK.RAILGUN) canRail = true;
      else if (l.key === R.SK.LASER_EYE) canLaser = true;
      else if (l.key === R.SK.FIRESTORM) canFs = true;
    }
    if ((me.elec || 0) > 0 && canRail) {
      acc.chain.rAvail++;
      if (k === R.SK.RAILGUN) acc.chain.rTaken++;
    }
    if ((me.boom || 0) > 0 && canLaser) {
      acc.chain.lAvail++;
      if (k === R.SK.LASER_EYE) acc.chain.lTaken++;
    }
    if (canFs) {
      acc.chain.fAvail++;
      if (k === R.SK.FIRESTORM) acc.chain.fTaken++;
    }
  }

  /* 局面条件敏感度（复用 switch-lib hpEpBucket 的 ep 档 0..3，剥离 ep 混淆后比威胁态） */
  let oppMaxEp = 0;
  let minAliveHp = Infinity, maxAliveEp = -1;
  const players = (state && state.p) || [];
  for (let i = 0; i < players.length; i++) {
    if (i === pid || !players[i] || players[i].hp <= 0) continue;
    const oe = players[i].ep || 0;
    const oh = players[i].hp || 0;
    if (oe > oppMaxEp) oppMaxEp = oe;
    if (oh < minAliveHp) minAliveHp = oh;
    if (oe > maxAliveEp) maxAliveEp = oe;
  }
  const epBand = hpEpBucket(state, pid) % 4;
  const hasThreat = oppMaxEp >= 2 ? 1 : 0;
  acc.threatBuckets[epBand * 2 + hasThreat][bk5]++;
  if (hasThreat) {
    acc.threatCtrl.threatN++;
    if (bk5 === 2) acc.threatCtrl.threatDef++;
  } else {
    acc.threatCtrl.noThreatN++;
    if (bk5 === 2) acc.threatCtrl.noThreatDef++;
  }
  const myHp = me.hp != null ? me.hp : 0;
  if (myHp >= 3) acc.hpCond[0][bk5]++;
  else if (myHp <= 1) acc.hpCond[1][bk5]++;

  /* 多人目标选择 */
  if (players.length >= 3 && pick.target != null && players[pick.target] && def && def.target === 'enemy') {
    acc.tgt.acts++;
    if (gt.lastTgt !== null && gt.lastTgt === pick.target) acc.tgt.focus++;
    gt.lastTgt = pick.target;
    gt.tgtCnt[pick.target] = (gt.tgtCnt[pick.target] || 0) + 1;
    const tgtP = players[pick.target];
    if ((tgtP.hp || 0) <= minAliveHp) acc.tgt.lowHp++;
    if ((tgtP.ep || 0) >= maxAliveEp) acc.tgt.highEp++;
  }

  gt.prevKey = k;
  gt.prevBucket = bk5;
}

export function finishGameObs(acc, gt, state, seat, modeKey) {
  if (!acc || !state) return;
  const mMode = modeKey === 'long' ? 'long' : 'multi';
  acc.games[mMode]++;
  acc.roundsSum[mMode] += state.round || 0;

  if (gt.curJiRun > 0) {
    acc.jiRun.runs++;
    acc.jiRun.sum += gt.curJiRun;
    gt.curJiRun = 0;
  }
  if (gt.firstAtkRound > 0) { acc.timing.firstAtkGames++; acc.timing.firstAtkSum += gt.firstAtkRound; }
  if (gt.firstHeavyRound > 0) { acc.timing.firstHeavyGames++; acc.timing.firstHeavySum += gt.firstHeavyRound; }

  let sum = 0, kinds = 0, top = 0;
  for (const tk in gt.tgtCnt) {
    const v = gt.tgtCnt[tk];
    sum += v; kinds++;
    if (v > top) top = v;
  }
  if (sum > 0) {
    acc.tgt.games++;
    acc.tgt.topSum += top / sum;
    acc.tgt.kindSum += kinds;
  }

  const events = state.events || [];
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (!e) continue;
    if (e.type === 'damage' && e.source === seat) acc.ev.dmgDealt += (e.amt || 0);
    else if (e.type === 'voided' && e.pid === seat) acc.ev.voided++;
    else if (e.type === 'bead' && e.pid === seat) {
      if (e.delta > 0) acc.ev.beadGain++;
      else if (e.delta < 0) acc.ev.beadSpend++;
    } else if (e.type === 'beadExpire' && e.pid === seat) {
      acc.ev.beadExpire += (e.n > 0 ? e.n : 1);
    }
  }
}

export function mergeSigAcc(dst, src) {
  if (!src) return dst;
  dst.acts += src.acts || 0;
  for (const m of ['multi', 'long']) {
    dst.games[m] += (src.games && src.games[m]) || 0;
    dst.roundsSum[m] += (src.roundsSum && src.roundsSum[m]) || 0;
    const cm = (src.card && src.card[m]) || {};
    for (const k of Object.keys(cm)) dst.card[m][k] = (dst.card[m][k] || 0) + cm[k];
  }
  dst.chargeBead.elec += (src.chargeBead && src.chargeBead.elec) || 0;
  dst.chargeBead.boom += (src.chargeBead && src.chargeBead.boom) || 0;
  for (const k of ['n', 'ji', 'econ', 'def', 'atk', 'ctrl']) dst.r1[k] += (src.r1 && src.r1[k]) || 0;
  for (let i = 0; i < 25; i++) dst.trans5[i] += (src.trans5 && src.trans5[i]) || 0;
  dst.transN += src.transN || 0;
  dst.jiRun.runs += (src.jiRun && src.jiRun.runs) || 0;
  dst.jiRun.sum += (src.jiRun && src.jiRun.sum) || 0;
  dst.jiGun.alt += (src.jiGun && src.jiGun.alt) || 0;
  dst.jiGun.pairs += (src.jiGun && src.jiGun.pairs) || 0;
  dst.nonJi.trans += (src.nonJi && src.nonJi.trans) || 0;
  dst.nonJi.chg += (src.nonJi && src.nonJi.chg) || 0;
  for (const k of ['firstAtkSum', 'firstAtkGames', 'firstHeavySum', 'firstHeavyGames']) dst.timing[k] += (src.timing && src.timing[k]) || 0;
  for (const k of ['rAvail', 'rTaken', 'lAvail', 'lTaken', 'fAvail', 'fTaken']) dst.chain[k] += (src.chain && src.chain[k]) || 0;
  for (let b = 0; b < 8; b++) for (let j = 0; j < 5; j++) dst.threatBuckets[b][j] += (src.threatBuckets && src.threatBuckets[b] && src.threatBuckets[b][j]) || 0;
  for (const k of ['noThreatN', 'noThreatDef', 'threatN', 'threatDef']) dst.threatCtrl[k] += (src.threatCtrl && src.threatCtrl[k]) || 0;
  for (let s = 0; s < 2; s++) for (let j = 0; j < 5; j++) dst.hpCond[s][j] += (src.hpCond && src.hpCond[s] && src.hpCond[s][j]) || 0;
  for (const k of ['acts', 'focus', 'games', 'topSum', 'kindSum', 'lowHp', 'highEp']) dst.tgt[k] += (src.tgt && src.tgt[k]) || 0;
  for (const k of ['dmgDealt', 'voided', 'beadGain', 'beadSpend', 'beadExpire']) dst.ev[k] += (src.ev && src.ev[k]) || 0;
  return dst;
}

function arrToMap(a) {
  const o = {};
  for (let i = 0; i < a.length; i++) if (a[i] > 0) o[i] = a[i];
  return o;
}

export function sigHeader(skillKeys) {
  const cards = skillKeys.map((k) => 'sk_' + k);
  const trans = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) trans.push('tr_' + i + '_' + j);
  const seq = ['r1_ji', 'r1_econ', 'r1_def', 'r1_atk', 'r1_ctrl',
    'meanJiRun', 'jiGunAlt', 'nonJiSwitch', 'firstAtkRnd', 'firstHeavyRnd',
    'railAvailRate', 'laserAvailRate', 'fsAvailRate'];
  const ctx = ['threatShiftJs', 'noThreatDef', 'threatDef', 'hpUrgencyJs', 'modeAdaptJs',
    'focusRate', 'tgtTopShare', 'tgtKinds', 'tgtLowHpRate', 'tgtHighEpRate'];
  const pace = ['avgRoundsM', 'avgRoundsL', 'dmgPerRound', 'beadRate', 'beadExpireRate', 'voidRate', 'chargeBoomFrac'];
  return { cards, trans, seq, ctx, pace, all: ['pack_id', 'acts', ...cards, ...trans, ...seq, ...ctx, ...pace] };
}

export function summarizeSig(acc, skillKeys) {
  const row = { acts: acc.acts };
  const acts = Math.max(1, acc.acts);
  for (const k of skillKeys) {
    const c = ((acc.card.multi && acc.card.multi[k]) || 0) + ((acc.card.long && acc.card.long[k]) || 0);
    row['sk_' + k] = +(c / acts).toFixed(6);
  }
  const tDen = Math.max(1, acc.transN);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    row['tr_' + i + '_' + j] = +(acc.trans5[i * 5 + j] / tDen).toFixed(6);
  }
  const r1n = Math.max(1, acc.r1.n);
  for (const b of MECH_BUCKETS) row['r1_' + b] = +(acc.r1[b] / r1n).toFixed(6);
  row.meanJiRun = +(acc.jiRun.runs ? acc.jiRun.sum / acc.jiRun.runs : 0).toFixed(4);
  row.jiGunAlt = +(acc.jiGun.pairs ? acc.jiGun.alt / acc.jiGun.pairs : 0).toFixed(6);
  row.nonJiSwitch = +(acc.nonJi.trans ? acc.nonJi.chg / acc.nonJi.trans : 0).toFixed(6);
  row.firstAtkRnd = +(acc.timing.firstAtkGames ? acc.timing.firstAtkSum / acc.timing.firstAtkGames : 40).toFixed(4);
  row.firstHeavyRnd = +(acc.timing.firstHeavyGames ? acc.timing.firstHeavySum / acc.timing.firstHeavyGames : 40).toFixed(4);
  row.railAvailRate = +(acc.chain.rAvail ? acc.chain.rTaken / acc.chain.rAvail : 0).toFixed(6);
  row.laserAvailRate = +(acc.chain.lAvail ? acc.chain.lTaken / acc.chain.lAvail : 0).toFixed(6);
  row.fsAvailRate = +(acc.chain.fAvail ? acc.chain.fTaken / acc.chain.fAvail : 0).toFixed(6);

  /* epBand 控制后的威胁条件 JSD */
  let tJsSum = 0, tJsW = 0;
  for (let ep = 0; ep < 4; ep++) {
    const a = acc.threatBuckets[ep * 2], b = acc.threatBuckets[ep * 2 + 1];
    const sa = a.reduce((x, y) => x + y, 0), sb = b.reduce((x, y) => x + y, 0);
    if (sa >= 20 && sb >= 20) {
      const w = Math.min(sa, sb);
      tJsSum += w * jsDiv(arrToMap(a), arrToMap(b));
      tJsW += w;
    }
  }
  row.threatShiftJs = +(tJsW ? tJsSum / tJsW : 0).toFixed(6);
  row.noThreatDef = +(acc.threatCtrl.noThreatN ? acc.threatCtrl.noThreatDef / acc.threatCtrl.noThreatN : 0).toFixed(6);
  row.threatDef = +(acc.threatCtrl.threatN ? acc.threatCtrl.threatDef / acc.threatCtrl.threatN : 0).toFixed(6);
  const hp0Sum = acc.hpCond[0].reduce((x, y) => x + y, 0), hp1Sum = acc.hpCond[1].reduce((x, y) => x + y, 0);
  row.hpUrgencyJs = +((hp0Sum >= 20 && hp1Sum >= 20) ? jsDiv(arrToMap(acc.hpCond[0]), arrToMap(acc.hpCond[1])) : 0).toFixed(6);
  const mSum = Object.values(acc.card.multi || {}).reduce((x, y) => x + y, 0);
  const lSum = Object.values(acc.card.long || {}).reduce((x, y) => x + y, 0);
  row.modeAdaptJs = +((mSum >= 50 && lSum >= 50) ? jsDiv(acc.card.multi, acc.card.long) : 0).toFixed(6);

  row.focusRate = +(acc.tgt.acts ? acc.tgt.focus / acc.tgt.acts : 0).toFixed(6);
  row.tgtTopShare = +(acc.tgt.games ? acc.tgt.topSum / acc.tgt.games : 0).toFixed(6);
  row.tgtKinds = +(acc.tgt.games ? acc.tgt.kindSum / acc.tgt.games : 0).toFixed(4);
  row.tgtLowHpRate = +(acc.tgt.acts ? acc.tgt.lowHp / acc.tgt.acts : 0).toFixed(6);
  row.tgtHighEpRate = +(acc.tgt.acts ? acc.tgt.highEp / acc.tgt.acts : 0).toFixed(6);

  const gm = acc.games.multi, gl = acc.games.long;
  const gTot = Math.max(1, gm + gl);
  const rTot = Math.max(1, acc.roundsSum.multi + acc.roundsSum.long);
  row.avgRoundsM = +(gm ? acc.roundsSum.multi / gm : (gl ? acc.roundsSum.long / gl : 0)).toFixed(4);
  row.avgRoundsL = +(gl ? acc.roundsSum.long / gl : (gm ? acc.roundsSum.multi / gm : 0)).toFixed(4);
  row.dmgPerRound = +(acc.ev.dmgDealt / rTot).toFixed(6);
  row.beadRate = +(acc.ev.beadGain / gTot).toFixed(6);
  row.beadExpireRate = +(acc.ev.beadGain ? acc.ev.beadExpire / acc.ev.beadGain : 0).toFixed(6);
  row.voidRate = +(acc.ev.voided / acts).toFixed(6);
  const cbTot = acc.chargeBead.elec + acc.chargeBead.boom;
  row.chargeBoomFrac = +(cbTot ? acc.chargeBead.boom / cbTot : 0).toFixed(6);
  return row;
}

/**
 * 分块复合距离矩阵 D2（供 t-SNE 与代表包检验共用单一公式）：
 *   · cards (30 牌) / trans (5x5) / r1 (5 桶) 走 Hellinger 平方距离 ½Σ(√p−√q)² ∈ [0,1]，彻底消除 0 值并列膨胀；
 *   · seq / ctx / pace 连续标量先剔除零方差死列、做标准化后再按「块均值归一」加权融合，防止某块维度数多就吞并其余块。
 */
export function buildBlockFeatureVectors(rows, header, opts) {
  opts = opts || {};
  const weights = opts.weights || { cards: 0.50, seq: 0.25, ctx: 0.13, pace: 0.12 };
  const N = rows.length;
  const ix = Object.fromEntries(header.map((c, i) => [c, i]));
  const num = (r, col) => {
    const j = ix[col];
    if (j === undefined) return 0;
    const v = Number(r[j]);
    return Number.isFinite(v) ? v : 0;
  };
  const cardCols = header.filter((c) => c.startsWith('sk_'));
  const trCols = header.filter((c) => c.startsWith('tr_'));
  const r1Cols = header.filter((c) => c.startsWith('r1_'));
  const seqScalarCols = ['meanJiRun', 'jiGunAlt', 'nonJiSwitch', 'firstAtkRnd', 'firstHeavyRnd', 'railAvailRate', 'laserAvailRate', 'fsAvailRate']
    .filter((c) => ix[c] !== undefined);
  const ctxCols = ['threatShiftJs', 'noThreatDef', 'threatDef', 'hpUrgencyJs', 'modeAdaptJs',
    'focusRate', 'tgtTopShare', 'tgtKinds', 'tgtLowHpRate', 'tgtHighEpRate']
    .filter((c) => ix[c] !== undefined);
  const paceCols = ['avgRoundsM', 'avgRoundsL', 'dmgPerRound', 'beadRate', 'beadExpireRate', 'voidRate', 'chargeBoomFrac']
    .filter((c) => ix[c] !== undefined);

  const hellingerCols = (cols, wBlock) => {
    if (!cols.length || !(wBlock > 0)) return [];
    const S = cols.map((c) => rows.map((r) => Math.sqrt(Math.max(0, num(r, c)))));
    let sum = 0, cnt = 0;
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        let s = 0;
        for (let k = 0; k < S.length; k++) { const d = S[k][i] - S[k][j]; s += d * d; }
        sum += 0.5 * s; cnt++;
      }
    }
    const mean = cnt && sum > 1e-12 ? sum / cnt : 1;
    const scale = Math.sqrt((0.5 * wBlock) / mean);
    return S.map((col) => {
      const m = col.reduce((a, b) => a + b, 0) / Math.max(1, N);
      return col.map((v) => (v - m) * scale);
    });
  };

  // 近似标准正态分位函数 (Beasley-Springer-Moro)，供秩分位变换使用
  const invNorm = (p) => {
    if (p <= 0) return -3;
    if (p >= 1) return 3;
    const q = p - 0.5;
    if (Math.abs(q) <= 0.42) {
      const r = q * q;
      return q * (((-25.44106049637 * r + 41.39119773534) * r - 18.61500062529) * r + 2.50662823884)
        / ((((3.13082909833 * r - 21.06224101826) * r + 23.08336743743) * r - 8.47351093090) * r + 1);
    }
    const r = Math.sqrt(-Math.log(q < 0 ? p : 1 - p));
    const v = (((2.32121276858 * r + 4.85014127135) * r - 2.29796479134) * r - 2.78718931138)
      / ((1.63706781897 * r + 3.54388924762) * r + 1);
    return q < 0 ? -v : v;
  };

  const scalarCols = (cols, wBlock) => {
    if (!cols.length || !(wBlock > 0)) return [];
    const active = [];
    for (const c of cols) {
      const vals = rows.map((r) => num(r, c));
      const s = vals.slice().sort((a, b) => a - b);
      if (s[N - 1] - s[0] <= 1e-9) continue;
      // 50% Winsorized (P2..P98) Z-score + 50% 均值秩正态分位：压平极端长尾（如 14SD 离群刺）同时保留量级差异
      const lo = s[Math.floor(N * 0.02)], hi = s[Math.min(N - 1, Math.floor(N * 0.98))];
      const clipped = vals.map((x) => Math.max(lo, Math.min(hi, x)));
      const m0 = clipped.reduce((a, b) => a + b, 0) / Math.max(1, N);
      let v2 = 0;
      for (const x of clipped) v2 += (x - m0) * (x - m0);
      const sd0 = Math.sqrt(v2 / Math.max(1, N));
      if (sd0 <= 1e-9) continue;
      const idx = vals.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
      const rz = new Array(N);
      for (let i = 0; i < N;) {
        let j = i;
        while (j + 1 < N && idx[j + 1][0] === idx[i][0]) j++;
        const qz = Math.max(-2.5, Math.min(2.5, invNorm(((i + j) / 2 + 0.5) / N)));
        for (let k = i; k <= j; k++) rz[idx[k][1]] = qz;
        i = j + 1;
      }
      active.push(vals.map((x, i) => 0.5 * Math.max(-2.8, Math.min(2.8, (x - m0) / sd0)) + 0.5 * rz[i]));
    }
    if (!active.length) return [];
    let sum = 0, cnt = 0;
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        let s = 0;
        for (let k = 0; k < active.length; k++) { const d = active[k][i] - active[k][j]; s += d * d; }
        sum += s / active.length; cnt++;
      }
    }
    const mean = cnt && sum > 1e-12 ? sum / cnt : 1;
    const scale = Math.sqrt(wBlock / (active.length * mean));
    return active.map((col) => {
      const m = col.reduce((a, b) => a + b, 0) / Math.max(1, N);
      return col.map((v) => (v - m) * scale);
    });
  };

  const vecs = [
    ...hellingerCols(cardCols, weights.cards),
    ...hellingerCols(trCols, weights.seq * 0.50),
    ...hellingerCols(r1Cols, weights.seq * 0.15),
    ...scalarCols(seqScalarCols, weights.seq * 0.35),
    ...scalarCols(ctxCols, weights.ctx),
    ...scalarCols(paceCols, weights.pace),
  ];
  const D2 = new Float64Array(N * N);
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      let s = 0;
      for (let k = 0; k < vecs.length; k++) { const q = vecs[k][i] - vecs[k][j]; s += q * q; }
      D2[i * N + j] = D2[j * N + i] = s;
    }
  }
  return {
    Zc: vecs,
    D2,
    stats: {
      cards: cardCols.length, trans: trCols.length, r1: r1Cols.length,
      seqScalars: seqScalarCols.length, ctx: ctxCols.length, pace: paceCols.length,
    },
  };
}

export function buildBlockDistanceMatrix(rows, header, opts) {
  const r = buildBlockFeatureVectors(rows, header, opts);
  return { D2: r.D2, stats: r.stats };
}

