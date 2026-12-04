#!/usr/bin/env node
/* widen-pack.mjs — 函数保持型 Net2WiderNet 扩容工具（obs6 cand: hid2 24 → 64 等）
 *
 * 在不丢失原包全部已学策略的前提下，无损拓宽 cand 隐藏层与 policyHead：
 *   - 原 0..oldHid2-1 神经元与对应 policyHead 权重原样保留；
 *   - 新增 oldHid2..newHid2-1 cand 行以小高斯 N(0, noise/√candIn) 破对称初始化，
 *     其对应 policyHead 出边严格置 0 ⇒ 初始前向 logits 与原包**逐位相等**（|Δ|<1e-12）。
 *   - js/train/policy2.js 与 training/proto2/arch2.mjs 原生按 dims.hid2 解析，无需改动推理端。
 */
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { sandbox, rejectUnknownFlags, mulberry32 } from '../../tools/audit-lib.mjs';
import { widOf } from '../../champion-map/pack-id.mjs';
import { install as installArch2, readPack2, packCfgExit } from './arch2.mjs';
import { layoutOf, assertObsArch } from './pg-lib.mjs';
import { requireLiveWidth } from './net-banner.mjs';
import { collectFixtures } from './head-health.mjs';

const argv = process.argv.slice(2);
rejectUnknownFlags(argv, ['in', 'out', 'hid2', 'noise', 'seed', 'obs', 'allowDeadWidth'], 'widen-pack');
const arg = (k, d) => { const a = argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };

const IN = String(arg('in', '')).trim();
const OUT = String(arg('out', '')).trim();
const NEW_HID2 = Math.floor(Number(arg('hid2', 64)));
const NOISE = Number(arg('noise', 0.05));
const SEED = Math.floor(Number(arg('seed', 20261201)));
const OBS_SPEC = String(arg('obs', '')).trim();

if (!IN || !OUT) {
  console.error('用法: node training/proto2/widen-pack.mjs --in=<obs6.bak> --out=<wide.bak> [--hid2=64] [--noise=0.05] [--seed=20261201]');
  process.exit(2);
}
if (!Number.isInteger(NEW_HID2) || NEW_HID2 < 1) {
  console.error('⛔ --hid2 需为正整数（收到 ' + arg('hid2', '') + '）');
  process.exit(2);
}
if (!Number.isFinite(NOISE) || NOISE < 0) {
  console.error('⛔ --noise 需 ≥ 0');
  process.exit(2);
}
/* `--noise=0` 造出来的是**死容量**，不是"保守扩容"——闸的机制与实测依据都写在
 *   `net-banner.mjs:requireLiveWidth`（AGENTS §4：同一规则只许一份实现，这里只调用）。 */
{ const rvw = requireLiveWidth({ noise: NOISE }, argv); if (rvw) process.exit(rvw); }

const raw = readPack2(IN);
const got = packCfgExit(raw, IN);
assertObsArch(got.cfg, OBS_SPEC, 'widen-pack', IN);

const W1 = sandbox();
installArch2(W1, Object.assign({ mutMode: 'seg' }, got.cfg));
const P1 = W1.EpirusPolicy;
const pv1 = Float64Array.from(P1.unpack(raw, true));
const ly1 = layoutOf(P1);
const oldHid2 = ly1.hid2;
if (NEW_HID2 < oldHid2) {
  console.error('⛔ --hid2 (' + NEW_HID2 + ') 不能小于原包 hid2 (' + oldHid2 + ')');
  process.exit(2);
}

const cfg2 = Object.assign({}, got.cfg, { mutMode: 'seg', hid2: NEW_HID2 });
const W2 = sandbox();
installArch2(W2, cfg2);
const P2 = W2.EpirusPolicy;
const pv2 = new Float64Array(P2.paramCount());
const ly2 = layoutOf(P2);

const rnd = mulberry32(SEED >>> 0);
const gauss = () => {
  let u = 0, v = 0;
  while (u === 0) u = rnd();
  while (v === 0) v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const segMap1 = new Map(ly1.L.seg.map((s) => [s.name, s]));
for (const s2 of ly2.L.seg) {
  const s1 = segMap1.get(s2.name);
  if (!s1) throw new Error('widen-pack: 新布局段 ' + s2.name + ' 在旧布局中不存在');
  if (s2.name === 'cand') {
    const candIn = ly1.candIn;
    if (candIn !== ly2.candIn) throw new Error('widen-pack: candIn 不一致');
    const oldW = s1.off, oldB = s1.off + oldHid2 * candIn;
    const newW = s2.off, newB = s2.off + NEW_HID2 * candIn;
    for (let j = 0; j < oldHid2; j++) {
      pv2[newB + j] = pv1[oldB + j];
      for (let c = 0; c < candIn; c++) pv2[newW + j * candIn + c] = pv1[oldW + j * candIn + c];
    }
    const sd = NOISE / Math.sqrt(candIn);
    for (let j = oldHid2; j < NEW_HID2; j++) {
      pv2[newB + j] = 0;
      for (let c = 0; c < candIn; c++) pv2[newW + j * candIn + c] = gauss() * sd;
    }
  } else if (s2.name === 'policyHead') {
    for (let j = 0; j < oldHid2; j++) pv2[s2.off + j] = pv1[s1.off + j];
    for (let j = oldHid2; j < NEW_HID2; j++) pv2[s2.off + j] = 0;
    pv2[s2.off + NEW_HID2] = pv1[s1.off + oldHid2];
  } else {
    if (s1.len !== s2.len) throw new Error('widen-pack: 段 ' + s2.name + ' 长度变化 ' + s1.len + ' -> ' + s2.len);
    for (let k = 0; k < s1.len; k++) pv2[s2.off + k] = pv1[s1.off + k];
  }
}

/* 强制自检：真实局面决策点上，扩容后 logits 必须与原包一致 (< 1e-12) */
const fx = collectFixtures(W1, { perShape: 6, seed: 20261030 }).fixtures.slice(0, 30);
let maxDiff = 0, badArgmax = 0;
for (const f of fx) {
  const a = P1.forwardCands(f.st, f.pid, f.cands, pv1, { temp: 0.15 });
  const b = P2.forwardCands(f.st, f.pid, f.cands, pv2, { temp: 0.15 });
  if (a.argmax !== b.argmax) badArgmax++;
  for (let i = 0; i < a.logits.length; i++) {
    const d = Math.abs(a.logits[i] - b.logits[i]);
    if (d > maxDiff) maxDiff = d;
  }
}
if (!(maxDiff < 1e-12) || badArgmax > 0) {
  console.error('⛔ widen-pack 函数保持自检失败：max|Δlogit|=' + maxDiff + ' badArgmax=' + badArgmax);
  process.exit(8);
}

mkdirSync(dirname(OUT), { recursive: true });
/* 活容量自检（12-05 加）：数"新增行里有多少行至少有一个非零入边"——只有这种行才收得到梯度。
 * `--noise>0` 时应当等于新增行数；不等就是初始化没破对称（静默死容量），响亮失败。 */
const candSeg2 = ly2.L.seg.find((s) => s.name === 'cand');
const ci2 = ly2.candIn;
let liveRows = 0;
for (let j = oldHid2; j < NEW_HID2; j++) {
  for (let c = 0; c < ci2; c++) { if (pv2[candSeg2.off + j * ci2 + c] !== 0) { liveRows++; break; } }
}
const newRows = NEW_HID2 - oldHid2;
if (NOISE > 0 && liveRows !== newRows) {
  console.error('⛔ 破对称初始化没做成：noise=' + NOISE + ' 但新增 ' + newRows + ' 行里只有 ' + liveRows + ' 行非零 ⇒ 这是死容量，不落盘。');
  process.exit(8);
}

let HF = '';
try { HF = widOf(readFileSync(IN, 'utf8')) || ''; } catch (e) { HF = ''; }
const meta = {
  ts: new Date().toISOString(),
  tool: 'widen-pack',
  up: IN,
  hotstartFrom: HF || IN,
  oldHid2,
  newHid2: NEW_HID2,
  noise: NOISE,
  seed: SEED,
  oldParams: pv1.length,
  newParams: pv2.length,
  maxLogitDiff: maxDiff,
  liveNewRows: liveRows,
  deadWidth: NOISE === 0,
};
writeFileSync(OUT, 'window.EPIRUS_CHAMPION_3P_META = ' + JSON.stringify(meta) + ';\n' +
  'window.EPIRUS_CHAMPION_3P = ' + JSON.stringify(P2.pack(pv2)) + ';\n', 'utf8');
console.log('✔ widen-pack OK: ' + IN + ' (hid2=' + oldHid2 + ', ' + pv1.length + 'p) -> ' + OUT +
  ' (hid2=' + NEW_HID2 + ', ' + pv2.length + 'p) | fx=' + fx.length + ' max|Δlogit|=' + maxDiff.toExponential(2) +
  ' | 活的新增行 ' + liveRows + '/' + newRows + (NOISE === 0 ? ' ‖ ⚠ --noise=0 ⇒ 死容量（只可测量，训不动）' : ''));
