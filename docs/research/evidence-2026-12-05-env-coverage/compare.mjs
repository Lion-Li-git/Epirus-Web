/* 队列 D/N 的判定表（12-05 夜班 · 只读）：把臂的**逐局可得性**与母本/同 seed 对照并排，按 PREREG §三 的判线打勾。
 * 判线是跑前写死的（见 PREREG-2026-12-05-env-coverage-dqueue.md），本脚本只报"过没过"，不事后挪线。
 * 新增列（不算改判线，算补读数）：`avBest` = 这一手在**它自己的家那张桌**上的可得性 —— D 队列实测证明
 *   "家"是 (包,键) 的性质而不是键的性质，只看全局 av 会把"有家的变招"读成"没有"。
 * 用法：node docs/research/evidence-2026-12-05-env-coverage/compare.mjs
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const EV = join(HERE, '..', 'evidence-2026-12-05-game-breadth');
const T = (f) => {
  if (!existsSync(f)) return null;
  const L = readFileSync(f, 'utf8').trim().split('\n');
  const h = L[0].split('\t');
  return { head: h, rows: L.slice(1).map((s) => { const c = s.split('\t'); const o = {}; h.forEach((k, i) => (o[k] = c[i])); return o; }) };
};
const pack = {
  base: T(join(EV, 'game-availability.tsv')),
  baseProd: T(join(EV, 'prod-availability.tsv')),
  d: T(join(HERE, 'dqueue.tsv')),
  dProd: T(join(HERE, 'dqueue-prod.tsv')),
  n: T(join(HERE, 'nqueue.tsv')),
  nProd: T(join(HERE, 'nqueue-prod.tsv')),
  m: T(join(HERE, 'mqueue.tsv')),
  mProd: T(join(HERE, 'mqueue-prod.tsv')),
  p: T(join(HERE, 'pqueue.tsv')),
  pProd: T(join(HERE, 'pqueue-prod.tsv')),
  q: T(join(HERE, 'qqueue.tsv')),
  qProd: T(join(HERE, 'qqueue-prod.tsv')),
  r: T(join(HERE, 'rqueue.tsv')),
  rProd: T(join(HERE, 'rqueue-prod.tsv')),
};
const shapes = {
  base: T(join(EV, 'game-availability-shapes.tsv')),
  baseProd: T(join(EV, 'prod-availability-shapes.tsv')),
  d: T(join(HERE, 'dqueue-shapes.tsv')),
  dProd: T(join(HERE, 'dqueue-prod-shapes.tsv')),
  n: T(join(HERE, 'nqueue-shapes.tsv')),
  nProd: T(join(HERE, 'nqueue-prod-shapes.tsv')),
  m: T(join(HERE, 'mqueue-shapes.tsv')),
  mProd: T(join(HERE, 'mqueue-prod-shapes.tsv')),
  p: T(join(HERE, 'pqueue-shapes.tsv')),
  pProd: T(join(HERE, 'pqueue-prod-shapes.tsv')),
  q: T(join(HERE, 'qqueue-shapes.tsv')),
  qProd: T(join(HERE, 'qqueue-prod-shapes.tsv')),
  r: T(join(HERE, 'rqueue-shapes.tsv')),
  rProd: T(join(HERE, 'rqueue-prod-shapes.tsv')),
};

const IDX = {};
for (const k of Object.keys(pack)) {
  IDX[k] = {};
  if (pack[k]) for (const r of pack[k].rows) IDX[k][r.pack] = r;
}
const SHI = {};
for (const k of Object.keys(shapes)) {
  if (!shapes[k] || !shapes[k].rows) continue;
  for (const r of shapes[k].rows) {
    const cal = k.indexOf('Prod') >= 0 ? 'prod' : 'exam';
    SHI[cal + '|' + r.pack + '|' + r.shape + '|' + r.key] = Number(r.availPct);
  }
}
/* 一张表一张表地找：臂在 d/n 表里，母本在 base 表里；prod 侧同理 */
function rowOf(cal, id) {
  const tables = cal === 'prod' ? ['dProd', 'nProd', 'mProd', 'pProd', 'qProd', 'rProd', 'baseProd'] : ['d', 'n', 'm', 'p', 'q', 'r', 'base'];
  for (const t of tables) { const r = IDX[t] && IDX[t][id]; if (r) return r; }
  return null;
}
const g = (cal, id, col) => { const r = rowOf(cal, id); return r ? r[col] : undefined; };
const sav = (cal, id, key, shape) => SHI[cal + '|' + id + '|' + shape + '|' + key];
const homeOf = (cal, id, key) => g(cal, id, 'home_' + key);
const pct = (x) => (x === undefined || x === null || x === '' ? '—' : (Number(x) >= 0 ? Number(x).toFixed(0) + '%' : '—'));

/* ===== D 队列 ===== */
const D = [
  { arm: 'D1-LES2PPO-LEHOME', ctrl: 'D1-CTRL-LES2PPO', mother: 'LES2-PPO-6K', key: 'laserEye', wsh: '5:long', niche: '3:long' },
  { arm: 'D2-LES2W64C4-LEHOME', ctrl: 'D2-CTRL-LES2W64C4', mother: 'LES2W64-BEAM-C4-PPO', key: 'laserEye', wsh: '5:long', niche: '5:long' },
  { arm: 'D3-PROTOECO3-PRHOME', ctrl: 'D3-CTRL-PROTOECO3', mother: 'PROTW64-ECO3-PPO', key: 'proto', wsh: '5:multi4', niche: '2:long' },
  { arm: 'D4-PROTOH2-PRHOME', ctrl: 'D4-CTRL-PROTOH2', mother: 'PROTW64-H2-SOFT', key: 'proto', wsh: '5:multi4', niche: '5:multi4' },
  { arm: 'D5-TKFIELDH2-ARHOME', ctrl: 'D5-CTRL-TKFIELDH2', mother: 'TK-FIELD-H2', key: 'armor', wsh: '8:multi', niche: '10:multi' },
  { arm: 'D6-PGCN-CANHOME', ctrl: 'D6-CTRL-PGCN', mother: 'PG-CN', key: 'cannon', wsh: '5:long', niche: '8:multi' },
];
const N = [
  { arm: 'N1-PROTOECO3-NICHE', darm: 'D3-PROTOECO3-PRHOME', ctrl: 'D3-CTRL-PROTOECO3', mother: 'PROTW64-ECO3-PPO', key: 'proto', wsh: '2:long' },
  { arm: 'N2-LES2PPO-NICHE', darm: 'D1-LES2PPO-LEHOME', ctrl: 'D1-CTRL-LES2PPO', mother: 'LES2-PPO-6K', key: 'laserEye', wsh: '3:long' },
  { arm: 'N3-MTTACB2K-NICHE', darm: null, ctrl: null, mother: 'MT-TAC-B2K', key: 'miniT', wsh: '3:long' },
  { arm: 'N4-TF2RD-NICHE', darm: null, ctrl: null, mother: 'TF2-RD', key: 'transfer', wsh: '2:long' },
  /* N5 与 N1 只差 `--entW`（同一母本同一桌形同一 seed）⇒ 这才是"策略太尖"假设的配对检验；
     N6 与 D2 差两处（母本 + 加权格 + entW）⇒ 只当趋势读数，不参与判定。 */
  { arm: 'N5-PROTOECO3-ENTW02', darm: 'N1-PROTOECO3-NICHE', ctrl: 'D3-CTRL-PROTOECO3', mother: 'PROTW64-ECO3-PPO', key: 'proto', wsh: '2:long', entwPaired: 'N1-PROTOECO3-NICHE' },
  { arm: 'N6-LES2W64C4-ENTW02', darm: 'D2-LES2W64C4-LEHOME', ctrl: 'D2-CTRL-LES2W64C4', mother: 'LES2W64-BEAM-C4-PPO', key: 'laserEye', wsh: '3:long' },
];

function line(id, key, wsh) {
  const out = [];
  for (const cal of ['exam', 'prod']) {
    const gm = g(cal, id, 'gkMed'), un = g(cal, id, 'unionArena'), t4 = g(cal, id, 'top4Share'), fw = g(cal, id, 'firstWin'), nh = g(cal, id, 'nHome');
    if (gm === undefined) { out.push('      ' + cal.padEnd(5) + '⇒ 无读数'); continue; }
    out.push('      ' + cal.padEnd(5) + '‖ gkMed ' + String(gm).padStart(2) + ' ‖ 并集 ' + String(un).padStart(2) + ' ‖ top4 ' + pct(Number(t4) * 100) +
      ' ‖ 夺1 ' + pct(Number(fw) * 100) + ' ‖ nHome ' + String(nh).padStart(2) +
      ' ‖ av(全局) ' + pct(g(cal, id, 'av_' + key)) + ' ‖ av(' + wsh + ') ' + pct(sav(cal, id, key, wsh)) + ' ‖ 家 ' + (homeOf(cal, id, key) || '—'));
  }
  return out.join('\n');
}

console.log('# 队列 D（桌形剂量 = 池内已证的家的桌）——判线见 PREREG §三，跑前写死');
for (const t of D) {
  console.log('\n## ' + t.key + ' ‖ 母本 ' + t.mother + ' ‖ 加权格 ' + t.wsh);
  for (const [lab, id] of [['母本', t.mother], ['对照(BAL)', t.ctrl], ['臂(home@4)', t.arm]]) {
    console.log('  ' + lab.padEnd(12) + ' [' + id + ']');
    console.log(line(id, t.key, t.wsh).replace(/^      /gm, '      '));
  }
  if (g('exam', t.arm, 'gkMed') === undefined || g('exam', t.ctrl, 'gkMed') === undefined) { console.log('  ⇒ 判定跳过（缺读数）'); continue; }
  const dh = (Number(sav('exam', t.arm, t.key, t.wsh)) || 0) - (Number(sav('exam', t.ctrl, t.key, t.wsh)) || 0);
  const dhBest = (Number((homeOf('exam', t.arm, t.key) || ':0').split(':').pop()) || 0) - (Number((homeOf('exam', t.ctrl, t.key) || ':0').split(':').pop()) || 0);
  const dw = (Number(g('exam', t.arm, 'firstWin')) - Number(g('exam', t.mother, 'firstWin'))) * 100;
  const dgk = Number(g('exam', t.arm, 'gkMed')) - Number(g('exam', t.mother, 'gkMed'));
  const dt4 = (Number(g('exam', t.arm, 'top4Share')) - Number(g('exam', t.mother, 'top4Share'))) * 100;
  console.log('  判定 ‖ ① 加权格 ≥50% 且比对照 +' + dh.toFixed(0) + 'pt：' + (((Number(sav('exam', t.arm, t.key, t.wsh)) || 0) >= 50) && dh >= 20 ? '✔' : '✖') +
    ' ‖ 补：家的桌升幅 ' + (dhBest >= 0 ? '+' : '') + dhBest.toFixed(0) + 'pt ‖ ③ gkMed ' + (dgk >= 0 ? '+' : '') + dgk + ' ‖ top4 ' + (dt4 >= 0 ? '+' : '') + dt4.toFixed(1) + 'pt ‖ ④ 夺1 ' + (dw >= 0 ? '+' : '') + dw.toFixed(1) + 'pt');
}

console.log('\n# 队列 N（桌形剂量 = 母本自己的新兴 niche ‖ entW 0.02 那一枚是"策略太尖"假设的反向对照）');
for (const t of N) {
  console.log('\n## ' + t.key + ' ‖ 母本 ' + t.mother + ' ‖ 加权格 ' + t.wsh);
  const rows = [['母本', t.mother], ...(t.darm ? [['D 臂(池家格)', t.darm]] : []), ...(t.ctrl ? [['对照(BAL)', t.ctrl]] : []), ['本臂', t.arm]];
  for (const [lab, id] of rows) {
    console.log('  ' + lab.padEnd(14) + ' [' + id + ']');
    console.log(line(id, t.key, t.wsh));
  }
  if (t.entwPaired) {
    const a = rowOf('exam', t.arm), b = rowOf('exam', t.entwPaired);
    if (a && b) {
      const dH = (Number(((a['home_' + t.key] || ':0').split(':').pop())) || 0) - (Number(((b['home_' + t.key] || ':0').split(':').pop())) || 0);
      console.log('  entW 单变量对照 ‖ 本臂 nHome ' + a.nHome + ' vs ' + t.entwPaired + ' 的 ' + b.nHome +
        ' ‖ 该键家的桌高度差 ' + (dH >= 0 ? '+' : '') + dH.toFixed(0) + 'pt ‖ gkMed ' + a.gkMed + ' vs ' + b.gkMed);
    }
  }
}

/* M 队列：拿上面归纳出的规则做**可反驳预测**（不是事后解释）。
 *   规则：av_母本 ≥15% ⇒ payoffW 均衡续训就能养成 ≥50% 的家 ‖ av 2~5% ⇒ 必须按母本自己的 niche 加权 ‖ av≈0 ⇒ 教不进。 */
const M = [
  { arm: 'M1-RGMNSOFT-MINE', mother: 'RGMN-SOFT-A1', key: 'mine', wsh: '8:multi', pred: '成家（母本 av 20%）' },
  { arm: 'M2-TKTAC-TANK', mother: 'TK-TAC-C16', key: 'tank', wsh: '10:multi', pred: '成家（母本 av 20%）' },
  { arm: 'M3-TMW64-TRANSFER', mother: 'TMW64-CHAIN-B2-PPO', key: 'transfer', wsh: '2:long', pred: '家更高（母本 2:long 已有 60%）' },
  { arm: 'M4-LESPROTO-PROTO', mother: 'LES2-PROTO-SOFT', key: 'proto', wsh: '2:multi4', pred: '**不成家**（母本 av 2%，规则的反向对照）' },
];

const ALL = D.concat(N).concat(M);
/* P 队列（规则的 9 投压力测试）在文件末尾单独判，这里先把它的臂挂进 ⑤ 的达标统计 */
const P = [
  { arm: 'P1-TFW64-RING', mother: 'TFW64-COMBO-PPO', key: 'ring', shp: '5:multi4' },
  { arm: 'P2-PROTOH2-RING', mother: 'PROTW64-H2-SOFT', key: 'ring', shp: '2:long' },
  { arm: 'P3-DRR3E-RING', mother: 'DR-R3E', key: 'ring', shp: '5:long' },
  { arm: 'P4-PROTOH2-BIGT', mother: 'PROTW64-H2-SOFT', key: 'bigT', shp: '2:multi4' },
  { arm: 'P5-TF2RD-BIGT', mother: 'TF2-RD', key: 'bigT', shp: '2:multi' },
  { arm: 'P6-PGCNCANNON', mother: 'PGCNW64-FIRE-C1-PPO', key: 'cannon', shp: '5:long' },
  { arm: 'P7-TAR9-TANK', mother: 'TAR9W64-FIX', key: 'tank', shp: '5:multi4' },
  { arm: 'P8-TAH1-TANK', mother: 'TA-H1-S600', key: 'tank', shp: '8:multi' },
  { arm: 'P9-TFW64-TRANSFER', mother: 'TFW64-COMBO-PPO', key: 'transfer', shp: '2:multi4' },
];
ALL.push.apply(ALL, P);
function homeVal(cal, id, key) { const s = homeOf(cal, id, key); return s ? Number(String(s).split(':').pop()) : NaN; }
console.log('\n# M 队列（**预测先写死，再来对账**）');
for (const t of M) {
  console.log('\n## ' + t.key + ' ‖ 母本 ' + t.mother + ' ‖ 预测：' + t.pred);
  for (const [lab, id] of [['母本', t.mother], ['本臂', t.arm]]) {
    console.log('  ' + lab.padEnd(8) + ' [' + id + ']');
    console.log(line(id, t.key, t.wsh));
  }
  const hm = homeVal('exam', t.mother, t.key), ha = homeVal('exam', t.arm, t.key);
  if (Number.isFinite(ha)) {
    const hit = ha >= 50;
    const wantHome = t.pred.indexOf('不成家') < 0;
    console.log('  预测落点 ‖ 家 ' + (Number.isFinite(hm) ? hm : '—') + '% → ' + ha + '% ⇒ ' + (hit === wantHome ? '✔ 规则被兑现' : '✖ 规则被推翻（这一枚必须写进反例）'));
  }
}

console.log('\n# ⑤ 覆盖枚数（**只有这一列算成功**）：av 全局 ≥20% ‖ 有家的桌 ≥50%');
const keyOf = {};
for (const t of ALL) (keyOf[t.key] || (keyOf[t.key] = [])).push(t);
for (const k of Object.keys(keyOf)) {
  const baseRows = pack.base ? pack.base.rows : [];
  const surf = baseRows.filter((r) => Number(r['av_' + k]) >= 20).length;
  const homed = baseRows.filter((r) => { const v = Number(((r['home_' + k] || ':0').split(':').pop()) || 0); return v >= 50; }).length;
  const armHomed = [];
  for (const t of keyOf[k]) {
    for (const cal of ['exam', 'prod']) {
      const hv = (homeOf(cal, t.arm, k) || ':0').split(':'); const shp = hv.slice(0, hv.length - 1).join(':'), v = Number(hv[hv.length - 1]);
      if (v >= 50) armHomed.push(t.arm + '@' + shp + '=' + v + '%(' + cal + ')');
    }
  }
  console.log('   ' + k.padEnd(10) + '基线：全局≥20% ' + String(surf).padStart(2) + ' 枚 ‖ 有家的桌≥50% ' + String(homed).padStart(2) + ' 枚 ‖ 本批臂达标：' + (armHomed.length ? armHomed.join(' ') : '无'));
}

/* ===== P 队列：规则的 9 投压力测试（预测写在 arms4.sh 头部，不许读到账再挪） ===== */
console.log('\n# P 队列（母本家高全 ≥40% ⇒ 预测 9/9 成家）');
let pHomes = 0, pDone = 0;
for (const t of P) {
  const hm = homeVal('exam', t.mother, t.key), ha = homeVal('exam', t.arm, t.key);
  if (!Number.isFinite(ha)) { console.log('   ' + t.arm.padEnd(18) + '⇒ 无读数'); continue; }
  pDone++;
  const shp = homeValShape('exam', t.arm, t.key);
  const ok = ha >= 50; if (ok) pHomes++;
  console.log('   ' + t.arm.padEnd(18) + t.key.padEnd(9) + '家 ' + (Number.isFinite(hm) ? hm : '—') + '% → ' + ha + '% @' + shp +
    ' ‖ av 全局 ' + g('exam', t.mother, 'av_' + t.key) + '% → ' + g('exam', t.arm, 'av_' + t.key) + '%' +
    ' ‖ 夺1 ' + (Number(g('exam', t.arm, 'firstWin')) * 100).toFixed(0) + '%（母本 ' + (Number(g('exam', t.mother, 'firstWin')) * 100).toFixed(0) + '%） ‖ ' + (ok ? '✔' : '✖'));
}
console.log('\n   P 队列成家 ' + pHomes + '/' + pDone + '（预测 9/9；少一枚就要把规则的门槛往下写清，不许只引成功的那几枚）');

/* ===== Q 队列：换通路（蒸馏 + 靶向采集）——专治 §七 那类"先攒后用"键 ===== */
const Q = [
  { arm: 'Q1-TF2RD-BIGT', mother: 'TF2-RD', key: 'bigT', teacher: 'toolkit' },
  { arm: 'Q2-PROTOH2-RING', mother: 'PROTW64-H2-SOFT', key: 'ring', teacher: 'toolkit' },
  { arm: 'Q3-LES2PPO-LE', mother: 'LES2-PPO-6K', key: 'laserEye', teacher: 'pack:LEW64-BEAM-C2-PPO' },
];
console.log('\n# Q 队列（蒸馏通路 vs PPO 通路：同一对 (包,键) 两种配方并排）');
for (const t of Q) {
  console.log('\n## ' + t.key + ' ‖ 母本 ' + t.mother + ' ‖ 教师 ' + t.teacher);
  const ppoRow = { 'Q1-TF2RD-BIGT': 'P5-TF2RD-BIGT', 'Q2-PROTOH2-RING': 'P2-PROTOH2-RING', 'Q3-LES2PPO-LE': 'N2-LES2PPO-NICHE' }[t.arm];
  for (const [lab, id] of [['母本', t.mother], ['PPO 那臂', ppoRow], ['蒸馏本臂', t.arm]]) {
    console.log('  ' + lab.padEnd(12) + ' [' + id + ']');
    console.log(line(id, t.key, t.shp || '2:long'));
  }
  const hp = homeVal('exam', ppoRow, t.key), hq = homeVal('exam', t.arm, t.key);
  if (Number.isFinite(hq)) {
    const verdict = hq >= 50 ? '✔ 蒸馏把这类键接住了' : (hq > hp ? '◐ 比 PPO 高但没到 50%' : '✖ 蒸馏也没接住（这一格的账要另找）');
    console.log('  通路对比 ‖ PPO 臂家 ' + hp + '% ‖ 蒸馏臂家 ' + hq + '% ⇒ ' + verdict);
  }
}

/* ===== R 队列：赢家配方的样本外检验（预测写在 arms6.sh 头部） ===== */
const RQ = [
  { arm: 'R1-PROTOX1-PROTO', mother: 'PROTW64-X1-SOFT2', key: 'proto', pred: true },
  { arm: 'R2-DGW64-HOLO', mother: 'DGW64-PPO', key: 'holo', pred: true },
  { arm: 'R3-RINGPPO-CURSE', mother: 'RING-PPO-P2', key: 'curse', pred: true },
  { arm: 'R4-LEW64C2-FIRE', mother: 'LEW64-BEAM-C2-PPO', key: 'firestorm', pred: false },
  { arm: 'R5-TFDEW-HOLO', mother: 'TF-DEWASTE-A1', key: 'holo', pred: true },
  { arm: 'R6-TAH1-JINSH', mother: 'TA-H1-S600', key: 'jinshield', pred: true },
];
console.log('\n# R 队列（**样本外**：赢家配方 + 没开过臂的新鲜对；预测 5 成 1 不成）');
let rHit = 0, rDone = 0;
for (const t of RQ) {
  const hm = homeVal('exam', t.mother, t.key), ha = homeVal('exam', t.arm, t.key);
  if (!Number.isFinite(ha)) { console.log('   ' + t.arm.padEnd(20) + '⇒ 无读数'); continue; }
  rDone++;
  const became = ha >= 50;
  const agree = became === t.pred; if (agree) rHit++;
  console.log('   ' + t.arm.padEnd(20) + t.key.padEnd(10) + '家 ' + hm + '% → ' + ha + '% ‖ av 全局 ' +
    g('exam', t.mother, 'av_' + t.key) + '% → ' + g('exam', t.arm, 'av_' + t.key) + '% ‖ nHome ' +
    (rowOf('exam', t.mother) || {}).nHome + ' → ' + (rowOf('exam', t.arm) || {}).nHome + ' ‖ 预测' + (t.pred ? '成家' : '不成家') + ' ⇒ ' + (agree ? '✔' : '✖'));
}
console.log('\n   R 队列预测命中 ' + rHit + '/' + rDone + '（6 枚里 R4 是唯一预测"不成家"的：天火要先场上有符）');
function homeValShape(cal, id, key) { const s = homeOf(cal, id, key); return s ? String(s).split(':').slice(0, -1).join(':') : '—'; }
