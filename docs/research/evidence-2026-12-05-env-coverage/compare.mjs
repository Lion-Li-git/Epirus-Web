/* 队列 D 的判定表（12-05 夜班 · 只读）：把 12 枚臂的**逐局可得性**与母本/同 seed 对照并排，按 PREREG §三 的判线打勾。
 * 输入 = game-availability.mjs 的三份 TSV（母本那份来自池基线，臂那份来自本批重跑）。
 * 用法：node docs/research/evidence-2026-12-05-env-coverage/compare.mjs [--base=<池基线 tsv>] [--arms=<臂 tsv>] [--ash=<臂 shapes tsv>]
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const EV = join(HERE, '..', 'evidence-2026-12-05-game-breadth');
const argv = process.argv.slice(2);
const arg = (k, d) => { const a = argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };

const TARGETS = [
  { arm: 'D1-LES2PPO-LEHOME', ctrl: 'D1-CTRL-LES2PPO', mother: 'LES2-PPO-6K', key: 'laserEye', home: '5:long' },
  { arm: 'D2-LES2W64C4-LEHOME', ctrl: 'D2-CTRL-LES2W64C4', mother: 'LES2W64-BEAM-C4-PPO', key: 'laserEye', home: '5:long' },
  { arm: 'D3-PROTOECO3-PRHOME', ctrl: 'D3-CTRL-PROTOECO3', mother: 'PROTW64-ECO3-PPO', key: 'proto', home: '5:multi4' },
  { arm: 'D4-PROTOH2-PRHOME', ctrl: 'D4-CTRL-PROTOH2', mother: 'PROTW64-H2-SOFT', key: 'proto', home: '5:multi4' },
  { arm: 'D5-TKFIELDH2-ARHOME', ctrl: 'D5-CTRL-TKFIELDH2', mother: 'TK-FIELD-H2', key: 'armor', home: '8:multi' },
  { arm: 'D6-PGCN-CANHOME', ctrl: 'D6-CTRL-PGCN', mother: 'PG-CN', key: 'cannon', home: '5:long' },
];

function readTsv(f) {
  const L = readFileSync(f, 'utf8').trim().split('\n');
  const h = L[0].split('\t');
  return { head: h, rows: L.slice(1).map((s) => { const c = s.split('\t'); const o = {}; h.forEach((k, i) => (o[k] = c[i])); return o; }) };
}
const base = readTsv(arg('base', join(EV, 'game-availability.tsv')));
const armT = readTsv(arg('arms', join(HERE, 'dqueue.tsv')));
const aShapes = readTsv(arg('ash', join(HERE, 'dqueue-shapes.tsv')));
const bShapes = readTsv(arg('bsh', join(EV, 'game-availability-shapes.tsv')));
const byId = (t) => { const m = {}; for (const r of t.rows) m[r.pack] = r; return m; };
const A = Object.assign(byId(base), byId(armT));
const SH = {};
const SHAPE_SET = {};
for (const t of [bShapes, aShapes]) for (const r of t.rows) {
  const k = r.pack + '|' + r.shape + '|' + r.key;
  SH[k] = Number(r.availPct);
  (SHAPE_SET[r.pack] || (SHAPE_SET[r.pack] = new Set())).add(r.shape);
}

const num = (id, col) => (A[id] ? Number(A[id][col]) : NaN);
const av = (id, key, shape) => (shape ? SH[id + '|' + shape + '|' + key] : num(id, 'av_' + key));
const shapesOf = (id) => Array.from(SHAPE_SET[id] || []);
const offHome = (id, key, home) => { const ss = shapesOf(id).filter((s) => s !== home); const v = ss.map((s) => av(id, key, s) || 0); return { mean: v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, n: v.length }; };
const pct = (x) => (Number.isFinite(x) ? x.toFixed(0) + '%' : '—');

console.log('# 队列 D 判定（判线见 PREREG-2026-12-05-env-coverage-dqueue.md §三，跑前写死）');
let anyPass = 0;
for (const t of TARGETS) {
  const rows = [['母本', t.mother], ['对照(BAL)', t.ctrl], ['臂(home@4)', t.arm]];
  console.log('\n## ' + t.key + ' ‖ 母本 ' + t.mother + ' ‖ home = ' + t.home);
  console.log('列 ‖ gkMed ‖ 并集 ‖ top4 ‖ 夺1 ‖ av(全局) ‖ av(home) ‖ av(off-home 均)');
  for (const [lab, id] of rows) {
    if (!A[id]) { console.log((lab + ' ‖ ' + id).padEnd(30) + ' ⇒ 缺读数（' + id + ' 没进 TSV）'); continue; }
    console.log(lab.padEnd(14) + '‖ ' + String(num(id, 'gkMed')).padStart(5) + ' ‖ ' + String(num(id, 'unionArena')).padStart(4) + ' ‖ ' +
      pct(num(id, 'top4Share') * 100).padStart(5) + ' ‖ ' + pct(num(id, 'firstWin') * 100).padStart(5) + ' ‖ ' +
      pct(av(id, t.key)).padStart(7) + ' ‖ ' + pct(av(id, t.key, t.home)).padStart(7) + ' ‖ ' + pct(offHome(id, t.key, t.home).mean) + ' (n=' + offHome(id, t.key, t.home).n + ')');
  }
  const has = (id) => !!A[id];
  if (!has(t.arm) || !has(t.ctrl) || !has(t.mother)) { console.log('  ⇒ 判定跳过（缺行）'); continue; }
  const dHome = (av(t.arm, t.key, t.home) || 0) - (av(t.ctrl, t.key, t.home) || 0);
  const dOff = offHome(t.arm, t.key, t.home).mean - offHome(t.ctrl, t.key, t.home).mean;
  const dWin = (num(t.arm, 'firstWin') - num(t.mother, 'firstWin')) * 100;
  const j = [
    ['① home ≥50% 且比对照 ≥+20pt', (av(t.arm, t.key, t.home) || 0) >= 50 && dHome >= 20],
    ['② 变招不平推（off-home 升幅 ≤ home 的一半）', dOff <= dHome / 2 + 0.5],
    ['③ 风格不塌（gkMed 降 ≤1 ‖ top4 升 ≤5pt）', (num(t.arm, 'gkMed') - num(t.mother, 'gkMed')) >= -1 && (num(t.arm, 'top4Share') - num(t.mother, 'top4Share')) * 100 <= 5],
    ['④ 强度倒退 ≤8pt', dWin >= -8],
    ['⑤ 该键 av≥20% 的枚数净增（下面单算）', null],
  ];
  for (const [s, v] of j) console.log('   ' + (v === null ? '·' : v ? '✔' : '✖') + ' ' + s + (v === null ? '' : '（差 ' + (s.startsWith('①') ? dHome.toFixed(0) + 'pt' : s.startsWith('②') ? dOff.toFixed(1) + 'pt' : s.startsWith('③') ? (num(t.arm, 'gkMed') - num(t.mother, 'gkMed')).toFixed(0) + '/' + ((num(t.arm, 'top4Share') - num(t.mother, 'top4Share')) * 100).toFixed(1) + 'pt' : dWin.toFixed(1) + 'pt') + '）'));
  if (j.slice(0, 4).every((x) => x[1])) anyPass++;
}
/* ⑤ 池级：重数每个目标键 av≥20% 的枚数（母本表 = 池基线，臂表 = 12 枚新产物） */
console.log('\n## ⑤ 池级覆盖枚数（`av≥20%` 口径，臂替换掉它的母本那一格）');
for (const key of ['laserEye', 'proto', 'armor', 'cannon']) {
  const inPool = base.rows.filter((r) => Number(r['av_' + key]) >= 20).map((r) => r.pack);
  console.log('   ' + key.padEnd(9) + '池基线 ' + String(inPool.length).padStart(2) + ' 枚 [' + inPool.join(',') + ']');
  for (const t of TARGETS.filter((x) => x.key === key)) for (const id of [t.arm, t.ctrl]) {
    if (!A[id]) continue;
    const v = num(id, 'av_' + key);
    console.log('      ' + id.padEnd(24) + 'av ' + pct(v) + (v >= 20 ? ' ⇒ 过线' : '') + '（home ' + pct(av(id, key, t.home)) + '）');
  }
}
console.log('\n过 ①–④ 的臂：' + anyPass + '/' + TARGETS.length + '（⑤ 要按键一起数，见上表）');
