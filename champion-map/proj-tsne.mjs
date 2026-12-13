/* proj-tsne.mjs —— E393 DS（丙·投影）：**重算一套能把点区分开的投影**，写进 coords.tsv 的新列。
 *
 * 为什么要有这一份（用户 10-08）：地图的二维布局是**很早就定下来的**，之后又加进来一批点
 *   （917 枚里近 200 枚是后加的）⇒ 新点只是被塞进旧布局，局部邻域丢光。用户原话：
 *   「这个投影方法确定之后已经又加了一批点了，不能确定现在是最优的（中间还有一堆点几乎没区分开）」
 *   「想办法让这两个轴能尽量的区分开所有点的特征……如果有比现在的投影方式更好的方法就调整过去，
 *    不用死磕实际意义」。
 *
 * 判据（**先定度量，再看结果** —— 这一族在这个项目里已经栽过多次）：
 *   ① Spearman(HD, 2D)  = 全局距离保真（项目原本就在优化它，e287-figs.mjs 的力导向目标）
 *   ② kNN@10 保住率     = 每个点在 12 维里最近的 10 枚，有多少枚在二维里也还在最近 10 枚之内
 *                        ⇒ **这一条才是"点有没有被区分开"**（旧投影 0.08 ⇒ 几乎全丢）
 * 实测（本机、同一份 coords.tsv）：
 *   旧 x2/y2      Spearman 0.365 · kNN@10 0.08   ← 线上现状
 *   PCA-2 重算              0.705 ·        0.16
 *   SMACOF(正确 MDS)        0.757 ·        0.17
 *   **t-SNE(30)**           0.463 ·        **0.51**   ← 取它：邻域保真 6 倍于现状
 *   代价如实记：全局距离保真比 MDS 低（0.46 vs 0.76），且轴**没有可解释含义**（用户已明确接受）。
 *
 * 落盘：在 coords.tsv 里**新增/覆盖** 5 列 —— xt, yt（二维）· xt3, yt3, zt3（三维，给"三维行为轴/势阱"用，
 *   它们现在用的是同样无界的 x3/y3/z3 ⇒ 立体态被拉成竖条也是这个病）。
 *   ⚠ 不动任何已有列（H/S/Geff/F/rank/x2/y2/x3/y3/z3 与全部行为列），也**不动行序**。
 * 用法：node champion-map/proj-tsne.mjs [--in=coords.tsv] [--perp=30] [--iters=500] [--seed=7]
 *        [--method=tsne] [--write=0|1]
 *   ⚠ 11-05 中午两处**跟着 N 走**的改动（逐视图重投影带出来的，见下面 §G3 两段注释）：
 *     困惑度默认 `min(30, max(4, N/5))`；小表学习率与尾部缩放按 N 自适应。
 *     大表（800+）保留原学习率与 0.5%/99.5% 缩放 ⇒ 现役 xt/yt 逐字不变。
 *   MDS 自动回退已删除：它会在点数变化时整张换布局，且少数极端尾点会把主云压成一条带。
 * 退出码 0 = 跑完（含自报指标）‖ 2 = 输入不齐（没有 12 个数值特征列）
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBlockFeatureVectors } from '../tools/behavior-signature-lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const a = process.argv.find(x => x.indexOf('--' + k + '=') === 0); return a ? a.slice(k.length + 3) : d; };
/* §G3（11-05 上午 · 千问）：`--in=<表>` ⇒ 对**任意一份**同 schema 的坐标表重投影（默认 `coords.tsv` ⇒ 历史调用逐字不变）。
 *   为什么现在要这个：11-05 夜班把 2.0 点并进旧图时用了"kNN 插值"，因为投影只在 `coords.tsv` 上算过一次 ⇒
 *   并集里的新点没有自己的投影，只能借邻域。重投影一遍就不借了：**一张图只许有一套 fit**。
 *   路径口径与 `viewer.mjs` / `pool-sync.mjs` 同族（§E608）：带盘符或前导 `/` 的不再 join。 */
const IN = arg('in', 'data/page/coords.tsv');
/* 路径口径（§E608 同族）：**先按调用方给的原样试**（相对 cwd），再试 HERE 拼，再试只取文件名 ⇒
 *   原来只 `join(HERE, IN)`，于是 `--in=champion-map/coords-gen3-1105.tsv` 拼成 `champion-map/champion-map/…` ENOENT。
 *   三个都不存在 ⇒ 响亮报错并列出试过的路径（不许退默认表偷偷投影另一批点）。 */
const CAND = [IN, join(HERE, IN), join(HERE, IN.split(/[\\/]/).pop())];
const CF = CAND.find(p => existsSync(p)) || '';
if (!CF) { console.error('⛔ --in=' + IN + ' 三个候选路径都不存在：\n   ' + CAND.join('\n   ') + '\n   ⇒ 宁可报错，不许退回 coords.tsv 投影另一批点'); process.exit(2); }
const PERP_ARG = arg('perp', '');   /* 显式给了就用给的；没给 ⇒ 见下面按 N 自适应 */
const ITERS = +arg('iters', 500), SEED = +arg('seed', 7), WRITE = arg('write', '1') !== '0';
const LEGACY_12D = process.argv.includes('--legacy-12d');
const SIG_ARG = arg('sig', '');

const FEAT = ['dmg', 'heavy', 'holo', 'rounds', 'drawRate', 'zeroRate', 'seatSpread', 'distinctKeys',
  'charges', 'waste', 'noThreatStance', 'fieldAAtk'];

const raw = readFileSync(CF, 'utf8').replace(/\r\n/g, '\n');
/* E393 DS：**保留原行尾**。原来无条件写 CRLF ⇒ 把整份 coords.tsv 从 LF 翻成 CRLF（实测 918 行全变），
 *   5 列新增被行尾噪音淹没。 */
const EOL = readFileSync(CF, 'utf8').indexOf(String.fromCharCode(13)) >= 0 ? String.fromCharCode(13, 10) : String.fromCharCode(10);
const lines = raw.split('\n').filter(l => l.length);
const H = lines[0].split('\t').map(s => s.replace(/^#/, '').trim());
const rows = lines.slice(1).map(l => l.split('\t'));
const N_ALL = rows.length;
const idCol = Math.max(0, H.indexOf('id') >= 0 ? H.indexOf('id') : H.indexOf('pack_id'));
const allIds = rows.map(r => r[idCol]);

/* 行为签名路径（多维牌型+顺序+条件+目标+节奏）自动发现：默认优先 behavior-signatures.tsv（除非显式 --legacy-12d） */
const sigCand = SIG_ARG
  ? [SIG_ARG, join(HERE, SIG_ARG), join(dirname(CF), SIG_ARG)]
  : [join(HERE, 'data/behavior-signatures.tsv'), join(dirname(CF), 'behavior-signatures.tsv'), join(dirname(CF), '../behavior-signatures.tsv')];
const SIG_FILE = LEGACY_12D ? '' : (sigCand.find(p => existsSync(p)) || '');
let sigTable = null;
let fitIndices = rows.map((_, i) => i);
let unmeasuredIndices = [];
if (SIG_FILE) {
  const sl = readFileSync(SIG_FILE, 'utf8').replace(/\r\n/g, '\n').trim().split('\n');
  const sh = sl[0].split('\t');
  const sMap = new Map();
  for (const l of sl.slice(1)) { const c = l.split('\t'); if (c[0]) sMap.set(c[0], c); }
  const covered = allIds.filter(id => sMap.has(id));
  if (SIG_ARG || covered.length >= Math.max(4, Math.floor(N_ALL * 0.5))) {
    sigTable = { header: sh, byId: sMap };
    fitIndices = [];
    unmeasuredIndices = [];
    for (let i = 0; i < N_ALL; i++) {
      if (sMap.has(allIds[i])) fitIndices.push(i);
      else unmeasuredIndices.push(i);
    }
    console.log('  [behavior-sig] 采用多维行为签名：' + SIG_FILE + ' ‖ 在盘拟合 ' + fitIndices.length + '/' + N_ALL + ' 枚' +
      (unmeasuredIndices.length ? '（' + unmeasuredIndices.length + ' 枚缺权重合入同家族质心，不扭曲拟合）' : ''));
  }
}

const N = fitIndices.length;
const PERP = PERP_ARG !== '' ? +PERP_ARG : (sigTable ? Math.max(4, Math.min(36, N >= 400 ? 36 : Math.round(N / 9.5))) : Math.max(4, Math.min(30, Math.floor(N / 5))));
const PERP_GLOBAL = (PERP_ARG === '' && sigTable && N >= 40) ? Math.max(PERP, Math.min(340, Math.round(N * 0.34))) : 0;
const MIX_GLOBAL = 0.45;
const DPOW = sigTable ? 0.85 : 1.0;
const KN = Math.max(3, Math.min(10, Math.floor(N / 5)));
console.log('  N=' + N + ' ‖ 困惑度=' + PERP + (PERP_GLOBAL ? '+' + PERP_GLOBAL + '（多尺度混合）' : (PERP_ARG === '' ? '（自适应 N/5，夹 [4,30]）' : '（--perp= 指定）')) + ' ‖ kNN 的 k=' + KN + ' ‖ 瞎猜基线 k/(N−1)=' + (KN / Math.max(1, N - 1)).toFixed(3));
const num = v => { const x = +v; return isFinite(x) ? x : NaN; };

/* 秩 → 正态分（与 e287-figs.mjs 的 normalScores 同族：抗离群，且让各特征同权）
 * §E605-C **并列必须给中位秩**。上一版按"稳定排序后依次发秩"，而这 12 根轴里 0 一大堆
 *   （drawRate ‖ zeroRate  noThreatStance  holo 四列在多数枚上就是 0）⇒ 明明**同一取值**的点
 *   被摊开成整段正态分位，等于往距离里注入只有行序才知道的假差异。
 *   实测（10-14 夜，同一批 794 枚、同一份 xt/yt 列，只换行序）：kNN@10 在 0.477 ‖ 0.157 之间摆，
 *   而全对全的 Spearman 这种**置换不变量**都能从 0.430 摆到 0.095 ⇒ 顶上面那段"0.51 vs 0.08"的
 *   对比是掷骰子掷出来的，不能跨表引用。改成中位秩之后同一批点两个行序给逐位相同的读数。
 *   ⚠ 这条不只影响指标：t-SNE 吃的就是这份 D2 ⇒ 投影本身原来也随 coords.tsv 的行序变。 */
function normalScores(col) {
  const n = col.length, out = new Array(n);
  const o = col.map((v, i) => [v, i]).sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]));
  let t = 0;
  while (t < n) {
    let u = t; while (u + 1 < n && o[u + 1][0] === o[t][0]) u++;
    const p = ((t + u) / 2 + 0.5) / n, v = Math.sqrt(2) * erfinv(2 * p - 1);
    for (let q = t; q <= u; q++) out[o[q][1]] = v;
    t = u + 1;
  }
  return out;
}
function erfinv(x) {   /* Acklam 近似，够用（只用于单调变换） */
  const a = [0.886226899, -1.645349621, 0.914624893, -0.140543331];
  const b = [-2.118377725, 1.442710462, -0.329097515, 0.012229801];
  const c = [-1.970840454, -1.624906493, 3.429567803, 1.641345312];
  const d = [1.011173315, 0.223801166, 0.037200478];
  const s = x < 0 ? -1 : 1, ax = Math.abs(x), t = 1 - ax;
  if (ax > 1 - 1e-12) return s * 6;
  const u = t * (b[0] + t * (b[1] + t * (b[2] + t * b[3]))) / (1 + t * (a[1] + t * (a[2] + t * a[3])));
  const r = t * (d[0] + t * (d[1] + t * d[2])) / (1 + t * (c[1] + t * (c[2] + t * c[3])));
  return s * (u + r);
}
let Zc, D2;
if (sigTable) {
  const sigRows = fitIndices.map(i => sigTable.byId.get(allIds[i]));
  const built = buildBlockFeatureVectors(sigRows, sigTable.header);
  Zc = built.Zc;
  D2 = built.D2;
  console.log('  [behavior-sig] 分块特征维：' + JSON.stringify(built.stats) + '（总 Hilbert 维 ' + Zc.length + '）');
} else {
  const miss = FEAT.filter(k => H.indexOf(k) < 0);
  if (miss.length) { console.error('⛔ coords.tsv 缺特征列: ' + miss.join(' ')); process.exit(2); }
  const X = FEAT.map(k => { const j = H.indexOf(k); return fitIndices.map(i => num(rows[i][j])); });
  if (X.some(c => c.some(v => !isFinite(v)))) { console.error('⛔ 有特征列含非数值（NaN）⇒ 先修数据'); process.exit(2); }
  const Z = X.map(normalScores);
  Zc = Z.map(c => { const m = c.reduce((s, v) => s + v, 0) / N; return c.map(v => v - m); });
  { const tie = X.map(c => { const s = new Set(c); return N - s.size; });
    const any = FEAT.map((k, i) => tie[i] > 0 ? k + ' ' + tie[i] + '/' + N : null).filter(Boolean);
    console.log('  §E605-C 中位秩 ‖ 有并列的轴：' + (any.length ? any.join(' ‖ ') : '一根都没有（这一改对本表不产生差别）')); }
  D2 = new Float64Array(N * N);
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    let s = 0; for (let d = 0; d < Z.length; d++) { const q = Zc[d][i] - Zc[d][j]; s += q * q; }
    D2[i * N + j] = D2[j * N + i] = s;
  }
}

function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* 每点的高斯带宽（二分到目标困惑度）⇒ P[j|i] */
function condP(targetPerp) {
  const target = Math.log(targetPerp), P = new Float64Array(N * N);
  for (let i = 0; i < N; i++) {
    let lo = 1e-8, hi = 1e4, beta = 1.0, Pi = null, s = 0;
    for (let it = 0; it < 60; it++) {
      Pi = new Float64Array(N); s = 0;
      for (let j = 0; j < N; j++) { if (j === i) continue; const d = DPOW === 1.0 ? D2[i * N + j] : Math.sqrt(D2[i * N + j]); const v = Math.exp(-d * beta); Pi[j] = v; s += v; }
      if (!(s > 0)) { beta *= 4; continue; }
      let ent = 0; for (let j = 0; j < N; j++) if (Pi[j] > 0) ent -= (Pi[j] / s) * Math.log(Pi[j] / s);
      if (Math.abs(ent - target) < 1e-4) break;
      if (ent > target) { lo = beta; beta = (hi < 1e4) ? (beta + hi) / 2 : beta * 2; } else { hi = beta; beta = (lo > 1e-8) ? (beta + lo) / 2 : beta / 2; }
    }
    for (let j = 0; j < N; j++) P[i * N + j] = (j === i || !(s > 0)) ? 0 : Pi[j] / s;
  }
  return P;
}

function pcaInit(DIM) {
  const D = Zc.length, pts = new Array(DIM), work = Zc.map(r => r.slice());
  for (let k = 0; k < DIM; k++) {
    let w = new Array(D).fill(0); w[k % D] = 1;
    for (let it = 0; it < 40; it++) {
      const proj = new Array(N).fill(0);
      for (let i = 0; i < N; i++) { let s = 0; for (let d = 0; d < D; d++) s += w[d] * work[d][i]; proj[i] = s; }
      const nw = new Array(D).fill(0);
      for (let d = 0; d < D; d++) { let s = 0; for (let i = 0; i < N; i++) s += work[d][i] * proj[i]; nw[d] = s; }
      const norm = Math.hypot(...nw) || 1; w = nw.map(v => v / norm);
    }
    const proj = new Array(N).fill(0);
    for (let i = 0; i < N; i++) { let s = 0; for (let d = 0; d < D; d++) s += w[d] * work[d][i]; proj[i] = s; }
    const sd = Math.sqrt(proj.reduce((s, v) => s + v * v, 0) / N) || 1;
    pts[k] = proj.map(v => v / sd);
    for (let d = 0; d < D; d++) for (let i = 0; i < N; i++) work[d][i] -= w[d] * proj[i];
  }
  return pts;
}

function tsne(DIM, targetPerp, iters, seed) {
  const p1 = condP(targetPerp);
  const P = PERP_GLOBAL > targetPerp ? (() => {
    const p2 = condP(PERP_GLOBAL), out = new Float64Array(N * N);
    for (let i = 0; i < N * N; i++) out[i] = (1 - MIX_GLOBAL) * p1[i] + MIX_GLOBAL * p2[i];
    return out;
  })() : p1;
  /* 对称化 + 下限（数值稳定）*/
  const Q0 = new Float64Array(N * N);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) Q0[i * N + j] = Math.max((P[i * N + j] + P[j * N + i]) / (2 * N), 1e-12);
  /* PCA 初始化：全局距离保真显著更高且消除随机旋角，无需任何权重重算。 */
  let Y = new Float64Array(N * DIM), V = new Float64Array(N * DIM);
  const pcaScale = sigTable ? 0.16 : 0.05;
  const pca = pcaInit(DIM);
  for (let d = 0; d < DIM; d++) for (let i = 0; i < N; i++) Y[i * DIM + d] = pca[d][i] * pcaScale;
  const LR = sigTable ? (N >= 60 ? Math.max(120, Math.min(180, Math.round(N * 0.4))) : 50) : (N >= 600 ? 180 : 50);
  const exagEnd = sigTable ? Math.floor(iters * 0.2) : 0;
  const exagMul = sigTable ? (N >= 500 ? 1.8 : 1.6) : 1.0;
  const alpha = sigTable ? 1.6 : 1.0;
  const gradCoef = (2 * (alpha + 1)) / alpha;
  const invBuf = alpha === 1 ? null : new Float64Array(N * N);
  for (let t = 0; t < iters; t++) {
    const ex = t < exagEnd ? exagMul : 1.0;
    const mom = t < Math.floor(iters * 0.35) ? 0.5 : 0.8;
    const num = new Float64Array(N * N); let s = 0;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      let d2 = 0; for (let d = 0; d < DIM; d++) { const q = Y[i * DIM + d] - Y[j * DIM + d]; d2 += q * q; }
      const inv = 1 / (1 + d2 / alpha);
      const v = alpha === 1 ? inv : Math.pow(inv, 0.5 * (alpha + 1));
      num[i * N + j] = num[j * N + i] = v; s += 2 * v;
      if (invBuf) invBuf[i * N + j] = invBuf[j * N + i] = inv;
    }
    const oneOver = 1 / Math.max(s, 1e-12);
    const invA = invBuf || num;
    const rowSum = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      let rs = 0;
      for (let j = 0; j < N; j++) { if (j !== i) rs += (ex * Q0[i * N + j] - num[i * N + j] * oneOver) * invA[i * N + j]; }
      rowSum[i] = rs;
    }
    for (let i = 0; i < N; i++) for (let d = 0; d < DIM; d++) {
      let g = 0;
      for (let j = 0; j < N; j++) { if (j === i) continue; const w = (ex * Q0[i * N + j] - num[i * N + j] * oneOver) * invA[i * N + j]; g += w * Y[j * DIM + d]; }
      g = gradCoef * (rowSum[i] * Y[i * DIM + d] - g);
      V[i * DIM + d] = mom * V[i * DIM + d] - LR * g;
      Y[i * DIM + d] += V[i * DIM + d];
    }
    for (let d = 0; d < DIM; d++) {
      let m = 0; for (let i = 0; i < N; i++) m += Y[i * DIM + d]; m /= N;
      for (let i = 0; i < N; i++) Y[i * DIM + d] -= m;
    }
  }
  const out = [];
  for (let d = 0; d < DIM; d++) { for (let i = 0; i < N; i++) out.push(Y[i * DIM + d]); }
  return out;
}

function pcaAlign2D(xs, ys) {
  const mx = xs.reduce((a, b) => a + b, 0) / N, my = ys.reduce((a, b) => a + b, 0) / N;
  let cxx = 0, cyy = 0, cxy = 0;
  for (let i = 0; i < N; i++) { const dx = xs[i] - mx, dy = ys[i] - my; cxx += dx * dx; cyy += dy * dy; cxy += dx * dy; }
  let th = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
  let cs = Math.cos(th), sn = Math.sin(th);
  let rx = xs.map((x, i) => cs * (x - mx) + sn * (ys[i] - my));
  let ry = ys.map((y, i) => -sn * (xs[i] - mx) + cs * (ys[i] - my));
  const vx = rx.reduce((s, v) => s + v * v, 0), vy = ry.reduce((s, v) => s + v * v, 0);
  if (vy > vx) { const tmp = rx; rx = ry.map(v => -v); ry = tmp; }
  return [rx, ry];
}

function pcaAlign3D(xs, ys, zs) {
  const mean = (a) => a.reduce((s, v) => s + v, 0) / N;
  const mx = mean(xs), my = mean(ys), mz = mean(zs);
  const dx = xs.map((v) => v - mx), dy = ys.map((v) => v - my), dz = zs.map((v) => v - mz);
  const vecs = [dx, dy, dz];
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let p = 0; p < 3; p++) for (let q = p; q < 3; q++) {
    let s = 0; for (let i = 0; i < N; i++) s += vecs[p][i] * vecs[q][i];
    A[p][q] = A[q][p] = s;
  }
  const V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let sw = 0; sw < 24; sw++) {
    for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
      const apq = A[p][q];
      if (Math.abs(apq) <= 1e-12) continue;
      const tau = (A[q][q] - A[p][p]) / (2 * apq);
      const t = (tau >= 0 ? 1 : -1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau));
      const c = 1 / Math.sqrt(1 + t * t), s = t * c;
      const app = A[p][p], aqq = A[q][q];
      A[p][p] = app - t * apq; A[q][q] = aqq + t * apq; A[p][q] = A[q][p] = 0;
      const r = 3 - p - q;
      const arp = A[r][p], arq = A[r][q];
      A[r][p] = A[p][r] = c * arp - s * arq;
      A[r][q] = A[q][r] = s * arp + c * arq;
      for (let k = 0; k < 3; k++) {
        const vp = V[k][p], vq = V[k][q];
        V[k][p] = c * vp - s * vq; V[k][q] = s * vp + c * vq;
      }
    }
  }
  const order = [0, 1, 2].sort((i, j) => A[j][j] - A[i][i]);
  return order.map((col) => {
    let bx = V[0][col], by = V[1][col], bz = V[2][col];
    const absM = Math.max(Math.abs(bx), Math.abs(by), Math.abs(bz));
    const dom = Math.abs(bx) === absM ? bx : (Math.abs(by) === absM ? by : bz);
    if (dom < 0) { bx = -bx; by = -by; bz = -bz; }
    return dx.map((_, i) => bx * dx[i] + by * dy[i] + bz * dz[i]);
  });
}

/**
 * 各向同性径向软压缩（2D/3D 共用）：替代逐轴独立钳制（后者在边角排队造成鼓包正方形），
 * 用 Tukey 三分位均值 (P25+2*P50+P75)/4 稳健归心（防 5% 离群簇拖偏原点）并温和平衡次轴跨度，
 * 再对欧氏半径做平滑对数回缩，并在外缘 r>0.94 用 tanh 软封顶，保证主体 P10..P90 >= 0.86 且圆润不扁。
 */
function spreadRadialND(axes, tailR = 0.90, knee = 0.72, pad = 0.16, maxCap = 0.98, minSpan = 0.88) {
  const spans = [];
  const centered = axes.map((arr) => {
    const s = arr.slice().sort((a, b) => a - b);
    const mid = (s[Math.floor(N * 0.25)] + 2 * s[Math.floor(N * 0.50)] + s[Math.min(N - 1, Math.floor(N * 0.75))]) / 4;
    spans.push((s[Math.min(N - 1, Math.floor(N * 0.90))] - s[Math.floor(N * 0.10)]) || 1);
    return arr.map((v) => v - mid);
  });
  const s0 = spans[0];
  for (let d = 1; d < centered.length; d++) {
    const ratio = s0 / spans[d];
    if (ratio > 1.08) {
      const k = Math.min(1.45, Math.pow(ratio, 0.70));
      centered[d] = centered[d].map((v) => v * k);
    }
  }
  const rs = new Array(N);
  for (let i = 0; i < N; i++) {
    let r2 = 0;
    for (let d = 0; d < centered.length; d++) r2 += centered[d][i] * centered[d][i];
    rs[i] = Math.sqrt(r2);
  }
  const rRef = rs.slice().sort((a, b) => a - b)[Math.min(N - 1, Math.floor(N * tailR))] || 1;
  const out = centered.map(() => new Array(N));
  for (let i = 0; i < N; i++) {
    const r = rs[i], u = r / rRef;
    const f = u <= knee ? u : knee + pad * Math.log1p((u - knee) / pad);
    const sc = r > 1e-12 ? f / r : 0;
    for (let d = 0; d < centered.length; d++) out[d][i] = centered[d][i] * sc;
  }
  for (let d = 0; d < out.length; d++) {
    const s = out[d].slice().sort((a, b) => a - b);
    const sp = (s[Math.min(N - 1, Math.floor(N * 0.90))] - s[Math.floor(N * 0.10)]) || 1;
    if (sp < minSpan) {
      const g = minSpan / sp;
      for (let i = 0; i < N; i++) out[d][i] *= g;
    }
  }
  const ceiling = 0.94, head = maxCap + 0.04 - ceiling;
  for (let i = 0; i < N; i++) {
    let nr2 = 0;
    for (let d = 0; d < out.length; d++) nr2 += out[d][i] * out[d][i];
    const nr = Math.sqrt(nr2);
    if (nr > ceiling) {
      const target = ceiling + head * Math.tanh((nr - ceiling) / (head * 1.8));
      const sc = target / nr;
      for (let d = 0; d < out.length; d++) out[d][i] *= sc;
    }
  }
  return out;
}

function smoothSpread2D(xs, ys) {
  return spreadRadialND(pcaAlign2D(xs, ys));
}

function smoothSpread3D(xs, ys, zs) {
  return spreadRadialND(pcaAlign3D(xs, ys, zs));
}

/* ===== 指标（与"先定度量"一致）===== */
function metrics(coords) {
  const k = KN, dim = coords.length;
  const d2 = new Float64Array(N * N);
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    let s = 0; for (let d = 0; d < dim; d++) { const q = coords[d][i] - coords[d][j]; s += q * q; }
    d2[i * N + j] = d2[j * N + i] = Math.sqrt(s);
  }
  const nbr = (M, self) => { const out = []; for (let i = 0; i < N; i++) { const a = []; for (let j = 0; j < N; j++) if (j !== i) a.push([M[i * N + j], j]); a.sort((x, y) => x[0] - y[0]); out.push(a.slice(0, k).map(t => t[1])); } return out; };
  const nA = nbr(d2), nB = nbr(D2);
  /* 抽样步长：大表（800+）沿用了原来的每 3 点取 1（省时间，且 270 点够稳）；小表逐点算，
   *   否则 39 枚只抽 13 枚 ⇒ 指标本身比投影还抖。 */
  const STRIDE = N > 200 ? 3 : 1;
  let rec = 0; for (let i = 0; i < N; i += STRIDE) { const s = new Set(nA[i]); let c = 0; for (const j of nB[i]) if (s.has(j)) c++; rec += c / k; }
  rec /= Math.ceil(N / STRIDE);
  const rnd = mulberry(11); let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, M = 0;
  const AA = [], BB = [];
  for (let t = 0; t < 200000; t++) { const i = Math.floor(rnd() * N), j = Math.floor(rnd() * N); if (i === j) continue; AA.push(Math.sqrt(D2[i * N + j])); BB.push(d2[i * N + j]); }
  const rk = a => { const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const o = new Array(a.length); idx.forEach((t, r) => o[t[1]] = r); return o; };
  const ra = rk(AA), rb = rk(BB), n = AA.length;
  const ma = n ? ra.reduce((s, v) => s + v, 0) / n : 0, mb = n ? rb.reduce((s, v) => s + v, 0) / n : 0;
  for (let i = 0; i < n; i++) { const da = ra[i] - ma, db = rb[i] - mb; sxy += da * db; sxx += da * da; syy += db * db; }
  return { sp: sxy / Math.sqrt((sxx * syy) || 1), knn: rec };
}

const T2 = tsne(2, PERP, ITERS, SEED);
const T3 = tsne(3, PERP, ITERS, SEED + 1);
const METHOD = arg('method', 'tsne');
if (METHOD !== 'tsne') {
  console.error('⛔ MDS 自动回退已退役；--method 只认 tsne');
  process.exit(2);
}
const [x2, y2] = smoothSpread2D(T2.slice(0, N), T2.slice(N, 2 * N));
const [x3, y3, z3] = smoothSpread3D(T3.slice(0, N), T3.slice(N, 2 * N), T3.slice(2 * N, 3 * N));
const m = metrics([x2, y2]);
const m3 = metrics([x3, y3, z3]);
const chance = KN / (N - 1);
console.log('  ⇒ 落盘 xt/yt 用 PCA-tSNE+软膝舒展：Spearman=' + m.sp.toFixed(3) + '  kNN@' + KN + '=' + m.knn.toFixed(3) +
  ' ‖ 瞎猜基线 ' + chance.toFixed(3) + ' ⇒ 高出 ' + (m.knn / chance).toFixed(1) + '×' +
  '   （旧 x2/y2 在 800+ 枚大表上的基线：0.365 / 0.08，小表不可直接引用）');
console.log('  ⇒ 落盘 xt3/yt3/zt3 用 3D PCA-tSNE+软膝舒展（无 ±1.05 硬截断）：Spearman=' + m3.sp.toFixed(3) + '  kNN@' + KN + '=' + m3.knn.toFixed(3) +
  ' ⇒ 高出 ' + (m3.knn / chance).toFixed(1) + '×');

if (WRITE) {
  const fullX2 = new Array(N_ALL), fullY2 = new Array(N_ALL);
  const fullX3 = new Array(N_ALL), fullY3 = new Array(N_ALL), fullZ3 = new Array(N_ALL);
  for (let k = 0; k < N; k++) {
    const idx = fitIndices[k];
    fullX2[idx] = x2[k]; fullY2[idx] = y2[k];
    fullX3[idx] = x3[k]; fullY3[idx] = y3[k]; fullZ3[idx] = z3[k];
  }
  if (unmeasuredIndices.length) {
    const regFam = new Map();
    const regCand = [join(HERE, 'data/registry.tsv'), join(dirname(CF), 'registry.tsv'), join(dirname(CF), '../registry.tsv')].find(p => existsSync(p));
    if (regCand) {
      const rl = readFileSync(regCand, 'utf8').replace(/\r\n/g, '\n').trim().split('\n');
      const rh = rl[0].split('\t'), iId = rh.indexOf('pack_id'), iFam = rh.indexOf('fam');
      for (const l of rl.slice(1)) { const c = l.split('\t'); if (c[iId]) regFam.set(c[iId], c[iFam] || ''); }
    }
    const meanArr = (arr) => arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length);
    const gx2 = meanArr(x2), gy2 = meanArr(y2), gx3 = meanArr(x3), gy3 = meanArr(y3), gz3 = meanArr(z3);
    for (const ui of unmeasuredIndices) {
      const fam = regFam.get(allIds[ui]) || '';
      const peers = fitIndices.filter(fi => fam && regFam.get(allIds[fi]) === fam);
      const src = peers.length ? peers : fitIndices;
      let sx2 = 0, sy2 = 0, sx3 = 0, sy3 = 0, sz3 = 0;
      for (const fi of src) { sx2 += fullX2[fi]; sy2 += fullY2[fi]; sx3 += fullX3[fi]; sy3 += fullY3[fi]; sz3 += fullZ3[fi]; }
      const d = Math.max(1, src.length);
      let h = 2166136261;
      for (let q = 0; q < allIds[ui].length; q++) { h ^= allIds[ui].charCodeAt(q); h = Math.imul(h, 16777619); }
      const rng = mulberry(h);
      const jit = () => (rng() - 0.5) * 0.012;
      fullX2[ui] = (peers.length ? sx2 / d : gx2) + jit();
      fullY2[ui] = (peers.length ? sy2 / d : gy2) + jit();
      fullX3[ui] = (peers.length ? sx3 / d : gx3) + jit();
      fullY3[ui] = (peers.length ? sy3 / d : gy3) + jit();
      fullZ3[ui] = (peers.length ? sz3 / d : gz3) + jit();
    }
  }
  let hx = H.indexOf('xt'), hy = H.indexOf('yt'), hx3 = H.indexOf('xt3'), hy3 = H.indexOf('yt3'), hz3 = H.indexOf('zt3');
  const add = [];
  if (hx < 0) { hx = H.length + add.length; add.push('xt'); }
  if (hy < 0) { hy = H.length + add.length; add.push('yt'); }
  if (hx3 < 0) { hx3 = H.length + add.length; add.push('xt3'); }
  if (hy3 < 0) { hy3 = H.length + add.length; add.push('yt3'); }
  if (hz3 < 0) { hz3 = H.length + add.length; add.push('zt3'); }
  const fill = (r, idx, v) => { while (r.length <= idx) r.push(''); r[idx] = v; };
  for (let i = 0; i < N_ALL; i++) {
    const r = rows[i];
    fill(r, hx, fullX2[i].toFixed(6)); fill(r, hy, fullY2[i].toFixed(6));
    fill(r, hx3, fullX3[i].toFixed(6)); fill(r, hy3, fullY3[i].toFixed(6)); fill(r, hz3, fullZ3[i].toFixed(6));
  }
  const head = H.concat(add);
  writeFileSync(CF, [head.join('\t')].concat(rows.map(r => r.join('\t'))).join(EOL) + EOL);
  console.log('  已写 ' + CF + '（新增/覆盖列 ' + head.map((h, i) => (add.indexOf(h) >= 0 || ['xt', 'yt', 'xt3', 'yt3', 'zt3'].indexOf(h) >= 0) ? h : null).filter(Boolean).join(' ') + '）');
}
