#!/usr/bin/env node
/* selftest3.mjs — pg/supfit 梯度训练启动预检（PREREG-2026-10-31-PG-TRAIN §三）
 *   A probs 复刻：pg-lib.tailOf 与 forwardObs3.probs 逐位同（随机 50 决策点）
 *   B 前向重放：tapeForward 的 logits 与 forwardObs3 的 logits 逐位同（同上分母）
 *   C 数值梯度：解析 dlogπ vs 中心差分，并要求足够多非噪声格
 *   D 部署尾一致：policyChooserN 走的真实栈与 tailOf 在同一 logits 上同 argmax/probs（抽样对账）
 *   E 浏览器镜像：policy2.js 与 arch2 同位同值
 *   F 键级导数：supfit-gd 的监督目标数值对账
 * 任何一条红 ⇒ 本次梯度训练不许开；冻结推理包的产品验收不消费本门。
 */
import { pathToFileURL } from 'node:url';
import { sandbox, loadChamp } from '../../tools/audit-lib.mjs';
import { install, readPack2, packInstallCfg } from './arch2.mjs';
import { layoutOf, tailOf, tapeForward, tapeBackward, dLogPi, dLogKeyP } from './pg-lib.mjs';

export function runSelftest3(W, P, params, label) {
const T = W.EpirusTrainer, S = W.EpirusState, Play = W.EpirusPlay, R = W.EpirusRules;
const ly = layoutOf(P);
const CHARGE_KEY = (R && R.SK && R.SK.CHARGE) || 'charge';
const dkOf = (c) => (c && ly.L.keySplit && c.key === CHARGE_KEY && c.bead) ? (c.key + '#' + c.bead) : (c ? c.key : null);
let seed = 20261031;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* —— 收集随机决策点（真实局中盘状态）—— */
function decisionPoints(k) {
  const pts = [];
  let g = 0;
  while (pts.length < k && g < 400) {
    g++;
    const st = S.createState('multi', { next: T.mulberry32(1000 + g) }, 3);
    st.slotSalt = (g * 7919) % 100000;
    const ch = T.policyChooserN(params, 0.15);
    for (let r = 0; r < 14 && !st.over; r++) {
      for (let pid = 0; pid < 3; pid++) {
        if (st.p[pid].hp <= 0) continue;
        const legal = Play.legalActions(st, pid);
        if (pts.length < k && rnd() < 0.12) {
          const cands = P.candidatesFor(st, pid, T.econBase(st, pid, legal), { lockTarget: false }) || [];
          if (cands.length >= 2) {
            const snap = S.cloneState(st);
            snap.rng = { next: mulberry(12345) };
            pts.push({ st: snap, pid, cands: P.candidatesFor(snap, pid, T.econBase(snap, pid, legal), { lockTarget: false }) || [] });
          }
        }
        const pk = ch(st, pid, legal);
        S.attemptAction(st, pid, pk.key, { target: pk.target, target2: pk.target2, bead: pk.bead });
      }
      W.EpirusResolve.resolveActions(st);
      W.EpirusResolve.endTurn(st);
    }
  }
  return pts;
}

const pts = decisionPoints(50);
if (pts.length < 20) { console.error('⛔ 决策点不够：' + pts.length); return 2; }
console.log('# selftest3 ‖ ' + String(label).replace(/^.*[\\/]/, '') + ' ‖ 参数 ' + params.length + ' ‖ 决策点 ' + pts.length);

/* —— 腿 A/B：probs 复刻 + 前向重放 —— */
let badA = 0, badB = 0;
for (const p of pts) {
  const fr = P.forwardCands(p.st, p.pid, p.cands, params, { temp: 0.15, wantTape: 1 });
  const act = tapeForward(fr.tape, params, ly);
  const t = tailOf(fr.logits, fr.tape.keys, 0.15);
  for (let i = 0; i < fr.probs.length; i++) {
    if (t.probs[i] !== fr.probs[i]) badA++;
    if (act.logits[i] !== fr.logits[i]) badB++;
  }
  if (t.probs.length !== fr.probs.length) badA++;
}
console.log('腿A probs 复刻: ' + (badA === 0 ? '✔ 逐位同' : '✘ ' + badA + ' 处不同'));
console.log('腿B 前向重放:   ' + (badB === 0 ? '✔ 逐位同' : '✘ ' + badB + ' 处不同'));

/* —— 腿 C：数值梯度 —— */
/* 目标函数：对数 π(chosen)（链上有意义的标量）。解析梯度 = dLogPi(u) 过 tapeBackward。 */
/* ⚑ log-space 算 log π(idx)：logits 跨度 >103（@temp=0.15）时 float64 exp 会下溢成 0，
 *   旧式 `Math.log(Math.max(1e-300, fr.probs[idx]))` 会把 lp/lm 双双钳在 -690.7755，
 *   导致中心差分假报 0.000e+0（12-03 扩容线实测）。两级 softmax 在对数域可无损求精确值。 */
function logPiOf(pv, pt, idx, temp = 0.15) {
  const fr = P.forwardCands(pt.st, pt.pid, pt.cands, pv, { temp });
  const logits = fr.logits;
  const n = logits.length;
  const bestOf = {}, keysU = [];
  for (let i = 0; i < n; i++) {
    const k = dkOf(pt.cands[i]);
    if (!(k in bestOf)) { bestOf[k] = -1e9; keysU.push(k); }
    if (logits[i] > bestOf[k]) bestOf[k] = logits[i];
  }
  let kmax = -1e9;
  for (const k of keysU) if (bestOf[k] > kmax) kmax = bestOf[k];
  let ktot = 0;
  for (const k of keysU) ktot += Math.exp((bestOf[k] - kmax) / temp);
  const myK = dkOf(pt.cands[idx]);
  let kSum = 0;
  for (let i = 0; i < n; i++) if (dkOf(pt.cands[i]) === myK) kSum += Math.exp((logits[i] - bestOf[myK]) / temp);
  return ((bestOf[myK] - kmax) / temp - Math.log(ktot)) + ((logits[idx] - bestOf[myK]) / temp - Math.log(kSum));
}
function analyticGrad(pt, idx, temp = 0.15) {
  const fr = P.forwardCands(pt.st, pt.pid, pt.cands, params, { temp, wantTape: 1 });
  const act = tapeForward(fr.tape, params, ly);
  const t = tailOf(fr.logits, fr.tape.keys, temp);
  const g = dLogPi(idx, fr.logits, fr.tape.keys, temp, t);
  const grad = new Float64Array(params.length);
  tapeBackward(fr.tape, params, ly, act, g, grad);
  return grad;
}
let cN = 0, cBad = 0, cSkip = 0, cFloor = 0, cRes = 0, cFull = 0, cFullRes = 0, worst = 0, cKink = 0;
const EPS = 1e-5; // 1e-6 会把 ulp(logπ)/ε 舍入噪声放大成假红；真漏项仍在 O(1e-2) 量级。
/* ⚑ 全扫点（逐坐标查）挑的不是"最好看"的格子，而是**这条腿自己分得出真假**的格子：
 *   ① 该候选 π∈[0.05,0.95]（政策在这一格没决定死 ⇒ 梯度不是 1e-51 那种纯噪声）；
 *   ② 解析梯度 |∂|>1e-6 的坐标数 ≥300（否则全扫 7993 格里大半贴地板，等于白扫）。
 *   若锐化包在部署温度 T=0.15 下全部饱和（π>0.95），顺次在评估温度 [0.5, 1.0, 2.0] 下寻可分辨格
 *   （仅改 softmax 温度，同一条 forward/backward 梯度链路照旧全扫描）。 */
let fullPt = null, fullIdx = -1, fullPi = NaN, cTemp = 0.15;
const cTemps = [0.15, 0.5, 1.0, 2.0];
for (const tc of cTemps) {
  let found300 = false;
  for (const pt of pts) {
    const fr = P.forwardCands(pt.st, pt.pid, pt.cands, params, { temp: tc });
    for (let i = 0; i < fr.probs.length; i++) {
      if (fr.probs[i] < 0.05 || fr.probs[i] > 0.95) continue;
      const ag = analyticGrad(pt, i, tc);
      let res = 0; for (let k = 0; k < ag.length; k++) if (Math.abs(ag[k]) > 1e-6) res++;
      if (res > cFullRes) { cFullRes = res; fullPt = pt; fullIdx = i; fullPi = fr.probs[i]; cTemp = tc; }
      if (cFullRes >= 300) { found300 = true; break; }
    }
    if (found300) break;
  }
  if (found300) break;
}
if (cFullRes < 300) { cBad++; console.log('   ✘ 全扫夹具不足：可分辨坐标最多的一格只有 ' + cFullRes + ' 个（要 ≥300）⇒ 这条腿在这枚包上分不出真假'); }
outer:
for (const [pi, cell] of [[0, fullPt ? { pt: fullPt, idx: fullIdx } : null],
                          [1, { pt: pts[3], idx: -1 }], [2, { pt: pts[11], idx: -1 }]]) {
  const pt = cell && cell.pt;
  if (!pt) continue;
  const fr = P.forwardCands(pt.st, pt.pid, pt.cands, params, { temp: cTemp });
  /* 抽样点里 chosen = 随机候选（覆盖多键）；全扫点用上面挑定的那一个 */
  const idx = cell.idx >= 0 ? cell.idx : Math.floor(rnd() * fr.probs.length);
  const ag = analyticGrad(pt, idx, cTemp);
  const FULL = (pi === 0);
  if (FULL) cFull = params.length;
  const probe = [];
  for (let k = 0; k < params.length; k++) if (FULL || rnd() < 300 / params.length) probe.push(k);
  for (const k of probe) {
    const p2 = Float64Array.from(params), m2 = Float64Array.from(params);
    p2[k] += EPS; m2[k] -= EPS;
    const lp = logPiOf(p2, pt, idx, cTemp), lm = logPiOf(m2, pt, idx, cTemp);
    const num = (lp - lm) / (2 * EPS);
    const ana = ag[k];
    if (!Number.isFinite(num) || !Number.isFinite(ana)) { cSkip++; continue; }
    const err = Math.abs(num - ana) / Math.max(1e-8, Math.abs(num), Math.abs(ana));
    const adiff = Math.abs(num - ana);
    /* 中心差分的**分辨率下限 = ulp(f)/ε**（不是拍脑袋的 1e-8）：|logπ| 到 160 量级时（饱和包的弃选候选 π≈1e-70），
     *   ulp(f)≈3e-14 ⇒ 地板 1.4e-8 —— 10-31 实测：这种格的 num 随 ε 缩小而**等比放大**（1e-3→1.4e-11、1e-8→1.4e-6），
     *   是纯舍入噪声不是漏项（原件 scratch/c-leg-probe.mjs 的分诊输出），旧地板把整批好格子判成红。
     * ⚑ 第二条豁免按**训练尺度**而不是按噪声：|num| 与 |ana| 都 < 1e-5 的格子直接不进判定（记进 cFloor 的分母）。
     *   理由：temp=0.15 把 logits 侧 1e-15 量级的舍入放大成 logπ 侧 ~1e-8，而 Adam 眼里 1e-8 的梯度与 0 是同一回事；
     *   真漏项（与训练梯度同量级，O(1e-2)）远在这条线之上 ⇒ 牙还在（注入测 M1/M2/M3 全红，见 §二十）。 */
    const floor = 4 * Number.EPSILON * Math.max(Math.abs(lp), Math.abs(lm), 1) / EPS;
    const tiny = Math.max(Math.abs(num), Math.abs(ana)) < 1e-5;
    const tol = floor + 1e-3 * Math.max(Math.abs(num), Math.abs(ana));
    if (!tiny && adiff > tol) {
      /* 12-31 双步长复核（治单点 kink 假红，不放松真漏项判据）：
       * 固定 EPS=1e-5 的中心差分跨过 ReLU 折点时，x 与 x-eps 分处两侧、而 x+eps 与 x 同侧
       * （实测 MR-HL-R1 参数 6963：解析 -1.51425e-2，EPS=1e-5 差分 -1.5120e-2 超 1e-3 容差，
       * 但前向单侧差分 -1.51425e-2 精确吻合，EPS=1e-6 中心差分亦七位小数全同 ⇒ 整网仅 1 格超差被误杀）。
       * 复核规则：换 EPS2=1e-6 重算中心差分，仍用同一 1e-3 相对容差 + 重算 ulp 地板；真漏项在任意步长仍稳定超差。
       * 豁免上限 cKink≤50：若整网大量坐标对步长敏感，说明夹缝不可导区太密，仍判红。 */
      const EPS2 = 1e-6;
      const q2 = Float64Array.from(params), n2 = Float64Array.from(params);
      q2[k] += EPS2; n2[k] -= EPS2;
      const lp2 = logPiOf(q2, pt, idx, cTemp), lm2 = logPiOf(n2, pt, idx, cTemp);
      const num2 = (lp2 - lm2) / (2 * EPS2);
      const floor2 = 4 * Number.EPSILON * Math.max(Math.abs(lp2), Math.abs(lm2), 1) / EPS2;
      const tol2 = floor2 + 1e-3 * Math.max(Math.abs(num2), Math.abs(ana));
      const okKink = Number.isFinite(num2) && (Math.abs(num2 - ana) <= tol2 || Math.max(Math.abs(num2), Math.abs(ana)) < 1e-5);
      if (okKink && cKink < 50) {
        cKink++;
        if (cKink <= 3) console.log('   ℹ 步长复核豁免（折点跨界）参数 ' + k + '：EPS=1e-5 数值 ' + num.toExponential(4) + ' → EPS=1e-6 数值 ' + num2.toExponential(6) + ' vs 解析 ' + ana.toExponential(6));
      } else {
        cBad++;
        if (cBad <= 5) console.log('   ✘ 参数 ' + k + ' 解析 ' + ana.toExponential(3) + ' vs 数值 ' + num.toExponential(3) + '（复核 EPS=1e-6 数值 ' + num2.toExponential(3) + '）' + (okKink ? ' [豁免超 50 上限]' : ' (rel ' + err.toExponential(2) + ' ‖ 地板 ' + floor.toExponential(2) + ')'));
      }
    }
    if (!tiny && adiff > tol && err > worst) worst = err;
    if (tiny || Math.max(Math.abs(num), Math.abs(ana)) <= floor) cFloor++; else cRes++;
    cN++;
    if (cBad > 8) { console.log('   …错太多，停'); break outer; }
  }
}
const cResolvable = cRes;
console.log('腿C 数值梯度:   ' + (cBad === 0 ? '✔ ' : '✘ ') + cN + ' 个参数对账 ‖ 全扫点 π=' + fullPi.toFixed(3) + (cTemp !== 0.15 ? '(@T=' + cTemp + ')' : '') + '（逐坐标 ' + cFull + ' 里可分辨 ' + cFullRes + '）‖ 判定 ' + cResolvable + ' ‖ 不进判定 ' + cFloor + '（训练尺度 <1e-5 或被 ulp(logπ)/ε 盖住）‖ 最坏相对误差 ' + worst.toExponential(2) + (cKink ? ' ‖ 步长复核豁免 ' + cKink + ' 格' : '') + (cSkip ? ' ‖ 跳过非有限 ' + cSkip : ''));
if (cResolvable < 60) { cBad++; console.log('   ✘ 可分辨格不足 60 ⇒ 这条腿在这枚包上分不出真假，不许当过（换未饱和的起点再跑）'); }

/* —— 腿 D：部署栈对账（chooser 的真实 probs 与 tailOf 同源）—— */
let dBad = 0;
{
  const p = pts[7];
  if (p) {
    const fr = P.forwardCands(p.st, p.pid, p.cands, params, { temp: 0.15, wantTape: 1 });
    const t = fr.tape ? tailOf(fr.logits, fr.tape.keys, 0.15) : null; if (!t) console.log('   ✘ 拿不到 tape.keys ⇒ 腿D 无从对账，不许当过（12-08 起不再用 `cands.map(c=>c.key)` 兜底：tape 把 charge 拆成 charge#elec/charge#boom 两键，兜底并成一键 ⇒ 7 格假红）');
    if (!t) dBad++; else for (let i = 0; i < fr.probs.length; i++) if (Math.abs(t.probs[i] - fr.probs[i]) > 1e-15) dBad++;
  }
}
console.log('腿D 尾同源:     ' + (dBad === 0 ? '✔' : '✘ ' + dBad));

/* —— 腿 E：浏览器镜像 parity（policy2.js 的 wantTape 与 arch2 同位同值）—— */
let eBad = 0, eN = 0;
{
  const P2 = W.EpirusPolicy2;
  if (!P2) { console.log('腿E 浏览器镜像: ✘ sandbox 里没有 EpirusPolicy2'); eBad++; }
  else {
    const container = P.pack(params, W);
    const p2 = P2.unpack(container, W);
    if (!p2) { console.log('腿E 浏览器镜像: ✘ P2.unpack 读不出'); eBad++; }
    else for (const p of pts.slice(0, 10)) {
      const fa = P.forwardCands(p.st, p.pid, p.cands, params, { temp: 0.15, wantTape: 1 });
      const fb = P2.forwardCands(W, p.st, p.pid, p.cands, p2, { temp: 0.15, wantTape: 1 });
      if (!fb.tape) { eBad++; break; }
      eN++;
      if (fa.tape.keys.length !== fb.tape.keys.length) eBad++;
      for (let i = 0; i < fa.tape.keys.length; i++) {
        if (fa.tape.keys[i] !== fb.tape.keys[i]) eBad++;
        if (fa.tape.t1[i] !== fb.tape.t1[i] || fa.tape.t2[i] !== fb.tape.t2[i]) eBad++;
        for (let j = 0; j < fa.tape.afs[i].length; j++) if (fa.tape.afs[i][j] !== fb.tape.afs[i][j]) eBad++;
        if (fa.tape.tfs || fb.tape.tfs) {
          const ta = fa.tape.tfs && fa.tape.tfs[i], tb = fb.tape.tfs && fb.tape.tfs[i];
          if (!ta || !tb || ta.length !== tb.length) eBad++;
          else for (let j = 0; j < ta.length; j++) if (ta[j] !== tb[j]) eBad++;
        }
      }
      for (let j = 0; j < fa.tape.xin.length; j++) if (fa.tape.xin[j] !== fb.tape.xin[j]) eBad++;
      for (let s = 0; s < fa.tape.svs.length; s++) {
        if (fa.tape.svs[s].id !== fb.tape.svs[s].id) eBad++;
        for (let j = 0; j < fa.tape.svs[s].sv.length; j++) if (fa.tape.svs[s].sv[j] !== fb.tape.svs[s].sv[j]) eBad++;
      }
    }
  }
}
console.log('腿E 浏览器镜像: ' + (eBad === 0 ? '✔ ' + eN + ' 决策点 tape 逐位同' : '✘ ' + eBad));

/* —— 腿 F：键级似然导数（supfit-gd 用）数值对账 —— */
let fBad = 0, fN = 0, fTies = 0;
{
  const p = pts[13];
  if (p) {
    const fr = P.forwardCands(p.st, p.pid, p.cands, params, { temp: 1 });
    const keys = p.cands.map((c) => dkOf(c));
    const uniq = [...new Set(keys)];
    const t0 = tailOf(fr.logits, keys, 1);
    const tiedMax = new Set();
    for (const k of uniq) {
      const ix = keys.map((kk, j) => kk === k ? j : -1).filter((j) => j >= 0);
      const best = t0.bestOf[k];
      if (ix.filter((j) => fr.logits[j] === best).length > 1) for (const j of ix) if (fr.logits[j] === best) tiedMax.add(j);
    }
    for (const k of uniq) {
      const ag = dLogKeyP(k, fr.logits, keys, 1, t0);
      for (const j of [0, Math.floor(keys.length / 2), keys.length - 1]) {
        if (tiedMax.has(j)) { fTies++; continue; }
        const p2 = Float64Array.from(fr.logits); p2[j] += 1e-6;
        const m2 = Float64Array.from(fr.logits); m2[j] -= 1e-6;
        const num = (Math.log(tailOf(p2, keys, 1).kProb[k]) - Math.log(tailOf(m2, keys, 1).kProb[k])) / 2e-6;
        const ana = ag[j];
        const adiff = Math.abs(num - ana);
        fN++;
        if (adiff > 1e-8 + 1e-3 * Math.max(Math.abs(num), Math.abs(ana))) { fBad++; console.log('   ✘ 键 ' + k + ' logit[' + j + '] 解析 ' + ana.toExponential(3) + ' vs 数值 ' + num.toExponential(3)); }
      }
    }
  }
}
console.log('腿F 键级导数:   ' + (fBad === 0 ? '✔ ' + fN + ' 对账' + (fTies ? '（跳过 ' + fTies + ' 个不可导并列最大值）' : '') : '✘ ' + fBad));

const ok = badA === 0 && badB === 0 && cBad === 0 && dBad === 0 && eBad === 0 && fBad === 0;
console.log(ok ? '# selftest3 全绿 ✔（本次梯度训练允许开）' : '# selftest3 红 ⇒ 本次梯度训练不许开');
return ok ? 0 : 8;
}

function main() {
  const PACK = process.argv[2];
  if (!PACK) {
    console.error('⛔ selftest3 需要包路径。例：node training/proto2/selftest3.mjs docs/artifacts/obs6-coldstart/EQ-S4-E9.bak');
    process.exit(2);
  }
  const W = sandbox();
  const P = W.EpirusPolicy;
  loadChamp(W, 'js/bundled-champion-3p.js');
  const raw = readPack2(PACK);
  install(W, packInstallCfg(raw, {}).cfg);
  const params = Float64Array.from(P.unpack(raw, true));
  const status = runSelftest3(W, P, params, PACK);
  if (status) process.exit(status);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
