#!/usr/bin/env node
/* §E821 · 2.0 原型的**自证**（研究分支，10-28 傍晚）
 * 规矩（在册）：一把新量具/一个新结构必须**能失败**，而且要有"已知答案的构造对照"。
 * 六条腿，任何一条不过 ⇒ exit 8（不允许"跑了没红"当成通过）。
 *   T1 形状自洽：paramCount === Σ 段长；pack/unpack 逐位往返。
 *   T2 **偏移不是猜的**：把两个对手的血互换 ⇒ 特征里那两段 10 维对手块必须跟着换（证明我切的 OPP 偏移真的是"槽位=血量升序"）。
 *   T3 **死席不进集合**：把某对手 hp 设成 0 但其余字段填**垃圾** ⇒ 打分必须与"该对手字段全 0"逐位相同
 *      （v7 是按槽补零，这条对它是绿的；对 2.0 它是"集合编码"的定义性判据 —— 一旦我把死席漏进池化就当场红）。
 *   T4 **段表里没有"没人读的段"**：逐段整块灌大随机数 ⇒ logits 必须变；反向对照往段表追加一段前向不读的参数 ⇒ 必须点名它
 *      （代 3 起 qHead 已随价值头删除，旧"两头分离"那条承诺连同它的豁免一起不在了）。
 *   T5 确定性：同一份 params 同一份局面跑两遍 ⇒ 逐位相同。
 *   T6 牙（非恒真）：动 `cand` 段一个权重 ⇒ logits 必须变；全零 params ⇒ logits 必须全等（退化基线）。
 */
import { sandbox, loadChamp } from '../../tools/audit-lib.mjs';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { requirePayoff, requireWidened, requireLiveWidth, requireLiveStart } from './net-banner.mjs';
import { install, layout, paramCount, make, verifyWired, V_FOR_GEN, packInstallCfg, genOf, readPack2 } from './arch2.mjs';
import { createRolloutEnv } from './ppo-worker.mjs';
import { tapeForward, tailOf } from './pg-lib.mjs';
import { encode as obs3Encode, setAblate, seqLayout } from './obs3.mjs';
import { createArena2 } from './arena2.mjs';
import { shapesFromArg } from './roster-lib.mjs';
import { applyMinePenalty } from './mine-shape-lib.mjs';
import { purifyStateOf, purifyPayoffOf } from './purify-shape-lib.mjs';

const W = sandbox();
const P = W.EpirusPolicy, S = W.EpirusState, Play = W.EpirusPlay, T = W.EpirusTrainer;
const R = W.EpirusRules;
/* ⚑ T14 要的参照包：**装任何档之前**读（装完之后 `unpack` 只认 v:90 ⇒ 会读成 null） */
const REF_V7 = (() => { const o = loadChamp(W, 'js/bundled-champion-3p.js', ''); return o ? Float64Array.from(o) : null; })();

const args = process.argv.slice(2);
const arg = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const cfg = { seatH: Number(arg('seatH', 16)), actH: Number(arg('actH', 8)), hid: Number(arg('hid', 32)), hid2: Number(arg('hid2', 24)) };

const fails = [];
let done = 0;
const ok = (cond, msg) => { done++; console.log((cond ? '  ✔ ' : '  ✖ ') + msg); if (!cond) fails.push(msg); };

let seed = 12345;
const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

const A2 = install(W, Object.assign({}, cfg, { mutMode: 'seg' }));
const L = A2.L;

/* ---- 造一个"有决策可做"的局面：跑一局到第 1 个焦点席决策点就停 ---- */
function mkState(n) {
  const st = S.createState('multi', { next: rng }, n);
  st.rng = { next: rng };
  return st;
}
function decision(n) {
  const st = mkState(n);
  const legal = Play.legalActions(st, 0);
  const base = legal.filter(l => l.affordable);
  const list = base.length ? base : [{ key: R.SK.JI, affordable: true }];
  const cands = P.candidatesFor(st, 0, T.econBase ? T.econBase(st, 0, list) : list, { lockTarget: false });
  return { st, cands };
}
const D = decision(5);
if (!D.cands || D.cands.length < 2) { console.error('⛔ 造不出候选集（拿到 ' + (D.cands ? D.cands.length : 0) + ' 个）—— 先修夹具，别改判据'); process.exit(2); }
console.log('# §E821 2.0 原型自证 ‖ 结构 S1 ' + JSON.stringify(cfg) + ' ‖ paramCount=' + paramCount(L) + ' ‖ 候选 ' + D.cands.length + ' 个');

const p1 = make(L, rng, 0.25);
const score = (st, cands, params) => P.forwardCands(st, 0, cands, params, { greedy: true, temp: 0.5 });

/* ---- T1 ---- */
const sum = L.seg.reduce((a, s) => a + s.len, 0);
ok(sum === L.n && L.n === P.paramCount(), 'T1 形状自洽：Σ 段长 ' + sum + ' === n ' + L.n + ' === P.paramCount()');
const rt = P.unpack(P.pack(p1));
let bitSame = !!rt && rt.length === p1.length;
if (bitSame) for (let i = 0; i < p1.length; i++) if (rt[i] !== p1[i]) { bitSame = false; break; }
ok(bitSame, 'T1 pack/unpack 逐位往返（容器显式带 arch+dims ⇒ 不再从长度反推形状）');

/* ---- T2：OPP 块偏移 ---- */
{
  const st = mkState(5);
  for (let i = 1; i < 5; i++) { st.p[i].hp = 30 + i; st.p[i].ep = i; }          // 让槽序有唯一解
  const fsA = P.features(st, 0, P.FEAT_S);
  const slotPids = P.oppSlots(st, 0);
  const off = 63 + 0 * 10;                                                       // 槽 1 的那 10 维
  const hpFirst = fsA[off + 1];                                                  // 该块第 2 维 = op.hp / hp
  const expect = st.p[slotPids[0]].hp / st.mode.hp;
  ok(Math.abs(hpFirst - expect) < 1e-12, 'T2 偏移对得上：槽 1 的 10 维块第 2 维 = ' + hpFirst.toFixed(4) + ' === state.p[' + slotPids[0] + '].hp/hp = ' + expect.toFixed(4));
  st.p[slotPids[0]].hp = 1;                                                       // 改这一个人 ⇒ 这块必须跟着变
  const fsB = P.features(st, 0, P.FEAT_S);
  ok(Math.abs(fsB[off + 1] - 1 / st.mode.hp) < 1e-12 && fsB[off + 1] !== hpFirst, 'T2 反向：改血之后那一位真的挪了（不是常量）');
}

/* ---- T3：死席不进池化 ---- */
{
  const st0 = mkState(5);
  const victim = st0.p.length - 1;
  const cands0 = P.candidatesFor(st0, 0, T.econBase(st0, 0, Play.legalActions(st0, 0)), { lockTarget: false });
  st0.p[victim].hp = 0;
  const fDead = P.forwardCands(st0, 0, cands0, p1, { temp: 0.5 });
  const logitsDead = Array.from(fDead.logits).join(',');
  for (let i = 0; i < 40; i++) st0.p[victim].guardNext = true, st0.p[victim].ep = 12, st0.p[victim].copiedGuard = i % 3 ? 'gun' : null, st0.p[victim].stickers = ['x'];
  const fGarbage = P.forwardCands(st0, 0, cands0, p1, { temp: 0.5 });
  ok(Array.from(fGarbage.logits).join(',') === logitsDead, 'T3 死席（hp=0）填垃圾字段 ⇒ 打分逐位不变 ⇒ **确实没进集合**');
  st0.p[victim].hp = 20;
  const fAlive = P.forwardCands(st0, 0, cands0, p1, { temp: 0.5 });
  ok(Array.from(fAlive.logits).join(',') !== logitsDead, 'T3 反向：把同一位复活 ⇒ 打分必须变（否则 T3 是恒真）');
}

/* ---- T4：段表里不许有"没人读的段"，而且这把尺要分得清"读"与"不读" ----
 *   代 3 起 qHead 已删（它那 33 个参数没有任何目标函数读 ⇒ 每个下游都得为它写一条豁免，那就是屎山的形状）。
 *   ① 每段整块灌 ±500 ⇒ logits 必须变（无豁免段；整块换而非抽一点，是因为单点扰动会被 ReLU 夹掉成假阴）；
 *   ② 这条腿的牙（取代旧「灌 qHead ⇒ logits 不许变」）：往段表**追加**一段 33 个参数（前向只按它认识的那几个偏移读，
 *      多出来的这段没人接）⇒ ① 必须把它点名为死段。这正是代 1 的病形状（声明 5650、2688 个参数任何前向都不读）。
 *      没有这条反向对照，① 那一排 ✔ 完全可能是恒真的装饰。 */
{
  const lgOf = (pp) => Array.from(P.forwardCands(D.st, 0, D.cands, pp, { temp: 0.5 }).logits).join(',');
  const before = lgOf(p1);
  const liveOf = (pp, segs) => {
    const r = {};
    for (const sg of segs) {
      const q = Float64Array.from(pp);
      for (let i = sg.off; i < sg.off + sg.len; i++) q[i] = (rng() - 0.5) * 1000;
      r[sg.name] = lgOf(q) !== before;
    }
    return r;
  };
  const live = liveOf(p1, L.seg);
  const inert = Object.keys(live).filter((k) => !live[k]);
  ok(inert.length === 0, 'T4① 每段整块灌 ±500 ⇒ logits 必须变（段表 ' + L.seg.map((x) => x.name).join('/') + '，无豁免段）：' +
    (inert.length ? '✘ 没人读的段 ' + inert.join(',') : '✔ 全部有牙'));
  const n0 = L.n;
  L.n = n0 + 33;
  L.seg.push({ name: '__fake_unread__', off: n0, len: 33 });
  const ext = new Float64Array(L.n);
  ext.set(p1, 0);
  const fakeLive = liveOf(ext, L.seg)['__fake_unread__'];
  L.seg.pop(); L.n = n0;
  ok(fakeLive === false, 'T4② 反向对照：段表里追加一段前向不读的参数 ⇒ 打分逐位不变 ⇒ 这把尺看得见"不读"（① 不是恒真）');
}

/* ---- T5：确定性 ---- */
{
  const a = P.forwardCands(D.st, 0, D.cands, p1, { temp: 0.5 });
  const b = P.forwardCands(D.st, 0, D.cands, p1, { temp: 0.5 });
  ok(Array.from(a.logits).join(',') === Array.from(b.logits).join(','), 'T5 同 params 同局面跑两遍 ⇒ 逐位相同');
}

/* ---- T7：2.0 能打完一整局（并且走的就是引擎的决策口径）+ 顺手取一个**中局夹具** ----
 * 为什么要中局夹具：T6c 第一次跑红在这条上 —— 开局那一步 213 维里只有 16 维非零、候选只有 4 个
 *   ⇒ "动一个权重"落在恒零输入上，输出必然不动。那测的是夹具的稀疏度，不是结构的接线的。
 *   取"回合 ≥4 的第一个决策"存快照（`cloneState` 后把 rng 换成独立流，免得抽走母局的随机数 —— 在册条款）。 */
let MID = null;
{
  const st = mkState(5);
  const ch = [];
  for (let i = 0; i < 5; i++) ch.push(function (s, pid, legal) {
    const aff = legal.filter(l => l.affordable);
    const list = aff.length ? aff : [{ key: R.SK.JI, affordable: true }];
    const cs = P.candidatesFor(s, pid, list, { lockTarget: false });
    if (!MID && s.round >= 4 && pid === 0 && cs.length >= 3) {
      const q = S.cloneState(s);
      q.rng = { next: rng };
      MID = { st: q, cands: P.candidatesFor(q, pid, list, { lockTarget: false }) };
    }
    return P.chooseCandidates(s, pid, cs, p1, { temp: 0.5 });
  });
  let over = false, err = '';
  try { Play.autoGameN(st, ch); over = !!st.over; } catch (e) { err = String(e && e.message || e); }
  ok(over, 'T7 五个座位全用 2.0 打分器打完一局 ⇒ over=true' + (err ? '（抛错：' + err + '）' : '') +
    ' ‖ 回合 ' + st.round + ' ‖ 存活 ' + st.p.filter(x => x.hp > 0).length);
  ok(!!MID, 'T7b 中局夹具取到了吗：' + (MID ? '回合 ' + MID.st.round + ' ‖ 候选 ' + MID.cands.length : '**没取到**'));
}

/* ---- T6：非退化 + 灵敏度 + 局部性（夹具优先用中局快照） ---- */
{
  const FX = MID || D;
  const c = P.forwardCands(FX.st, 0, FX.cands, p1, { temp: 0.5 });
  const nz = FX.st ? P.features(FX.st, 0, P.FEAT_S).filter(x => x !== 0).length : 0;
  console.log('  · 夹具：候选 ' + FX.cands.length + ' 个 ‖ 特征非零 ' + nz + '/213 ‖ logits 相异度 ' + new Set(Array.from(c.logits)).size);
  ok(new Set(Array.from(c.logits)).size > 1, 'T6a 非退化：随机 params 下 logits **不全等** ⇒ 动作特征真的走到了输出');
  const s2 = p1.slice(); for (let i = 0; i < s2.length; i++) s2[i] *= 2;
  const d2 = P.forwardCands(FX.st, 0, FX.cands, s2, { temp: 0.5 });
  ok(Array.from(c.logits).join(',') !== Array.from(d2.logits).join(','), 'T6b 灵敏度：整体 ×2 ⇒ logits 变');
  /* 局部性：单点扰动可能被死 ReLU/恒零输入吃掉 ⇒ 判据是"抽若干权重，**至少一个**能动输出"，
   *   并把这个比例当"隐元利用率"的一个读数印出来（§E815 那条在新结构上的对应物）。 */
  const seg3 = L.seg[3];
  let touched = 0, probed = 0;
  for (let i = seg3.off; i < seg3.off + seg3.len; i += 31) {
    const keep = p1[i]; p1[i] += 5; probed++;
    const d3 = P.forwardCands(FX.st, 0, FX.cands, p1, { temp: 0.5 });
    if (Array.from(d3.logits).join(',') !== Array.from(c.logits).join(',')) touched++;
    p1[i] = keep;
  }
  ok(touched > 0, 'T6c 局部性：cand 段抽 ' + probed + ' 个权重各 +5 ⇒ ' + touched + ' 个能动输出（一个都不能动 = 那段没接上）');
  const z = new Float64Array(L.n);
  const f0 = P.forwardCands(FX.st, 0, FX.cands, z, { temp: 0.5 });
  ok(Array.from(f0.logits).every(v => v === 0), 'T6d 退化基线：全零 params ⇒ logits 全为 0（与 T6a 合起来才说明 logits 是算出来的）');
}

/* ---- T8：**布局不变量自己有没有牙**（10-28 傍晚那次 1584 列死权重事故的守卫）----
 * 判据形状照"摘腿后变异"：把声明宽度故意改大 1 列 ⇒ `forwardCands` 必须抛；改回来 ⇒ 必须不抛。
 * 只验"现在没抛"是不够的 —— 那与"这条检查根本没接上"同形。 */
{
  const FX = MID || D;
  let threw = false, msg = '';
  const realIn = L.candIn;
  try { L.candIn = realIn + 1; P.forwardCands(FX.st, 0, FX.cands, p1, { temp: 0.5 }); } catch (e) { threw = true; msg = String(e && e.message || e); }
  L.candIn = realIn;
  ok(threw && /死权重/.test(msg), 'T8a 牙：把 candIn 改大 1 列 ⇒ 必须抛（实测 ' + (threw ? '抛了：' + msg.slice(0, 40) + '…' : '**没抛 ⇒ 这条守卫是摆设**') + '）');
  let clean = true;
  try { P.forwardCands(FX.st, 0, FX.cands, p1, { temp: 0.5 }); } catch (e) { clean = false; }
  ok(clean, 'T8b 正常形状下不抛（声明宽度 === 真拼进去的宽度）');
  console.log('  · 现在的形状：paramCount=' + L.n + ' ‖ 段 ' + L.seg.map(function (s) { return s.name + '(' + s.len + ')'; }).join(' ‖ '));
}

/* ---- T9：**接线自证**（10-28 晚三波读数作废换来的这一条必须常驻）----
 * 只验"装上了、跑着没崩"是不够的：作废的那几波全都"没崩"。真凭据是训练环里 **2.0 的 forwardCands 被叫到**。 */
{
  let out = null, err = null;
  const modeBefore = T.trainMode ? T.trainMode() : 'multi';
  try { out = verifyWired(W, A2, { mode: modeBefore === 'long' ? 'multi' : 'long', n: 5, games: 1 }); } catch (e) { err = String(e && e.message || e); }
  ok(!!out && out.forwards > 0 && out.chooseCandidatesCalls > 0,
    'T9 接线：打一局 ⇒ forwardCands ' + (out ? out.forwards : 'n/a') + ' 次 ‖ 2.0 版 chooseCandidates ' + (out ? out.chooseCandidatesCalls : 'n/a') + ' 次' +
    (err ? '（抛：' + err.slice(0, 70) + '）' : '') + ' ⇒ 训练环真走在 2.0 上（此前这里是 **0 次**，而 fit 照样出数）');
  const modeNow = T.trainMode ? T.trainMode() : null;
  ok(modeNow === modeBefore, 'T9b 接线自证**没把桌形改走**（用完还原 ⇒ 现在 ' + modeNow + '）');
}

/* ---- T10/T11/T12（10-29 夜加）：obs3 输入面、S1o 接线、以及**相对步长**的两侧对账 ----
 * 加这三条的动因：obs3 与 arch2 是两个文件，宽度各写一遍就会**静默错位**（1584 死权重那一族的跨文件版本）；
 *   而 mutRel 这条如果只测"新口径有界"，就看不出我是不是顺手把旧口径也改了 ⇒ 旧病理必须仍然在，才算没偷改。 */
const O3 = await import('./obs3.mjs');
{
  const FX = MID || D;
  const Lo = layout(Object.assign({ input: 'obs3', skills: R.skills.length }, cfg));
  const enc = O3.encode(W, FX.st, 0 /* 焦点席 */, FX.cands[0]);
  const sc = O3.scene(W, FX.st, 0 /* 焦点席 */), cp = O3.candOf(sc, FX.cands[0]);
  ok(enc.length === O3.blocks(R).length, 'T10a obs3：encode 长度 === MANIFEST（' + enc.length + ' ‖ dims()=' + O3.dims(R) + '）');
  ok(cp.base.length + cp.idOne.length === Lo.actIn, 'T10b 跨文件对账：obs3 的 base+身份(' + cp.base.length + '+' + cp.idOne.length + ') === S1o.actIn(' + Lo.actIn + ')');
  ok(sc.seats[0].public.length + 6 === Lo.seatIn, 'T10c 跨文件对账：obs3 逐席(22+5关系+isSelf) === S1o.seatIn(' + Lo.seatIn + ')');
  const sp = sc.g.length + sc.priv.length + sc.seq.length + sc.sums.length;
  ok(sp === Lo.selfDim, 'T10d 跨文件对账：obs3 局面侧(' + sc.g.length + '+' + sc.priv.length + '+' + sc.seq.length + '+' + sc.sums.length + '=' + sp + ') === S1o.selfDim(' + Lo.selfDim + ')');
}
{
  /* T11：S1o 装进真训练环打一局 ⇒ 前向被叫到；同 params 跑两遍 ⇒ 逐位相同 */
  const A2o = install(W, Object.assign({ input: 'obs3', mutMode: 'seg' }, cfg));
  A2o.rngRef.r = rng;
  const Lo = A2o.L || layout(Object.assign({ input: 'obs3', skills: R.skills.length }, cfg));
  let wired = null, err = '';
  try { wired = verifyWired(W, A2o, { mode: 'multi', n: 5, games: 1 }); } catch (e) { err = String(e && e.message || e); }
  ok(!!(wired && wired.forwards > 0 && wired.chooseCandidatesCalls > 0) && P.paramCount() === Lo.n,
    'T11a S1o 接线：paramCount=' + P.paramCount() + ' ‖ 打一局 forwardCands ' + (wired ? wired.forwards : 0) + ' 次 ‖ chooseCandidates ' + (wired ? wired.chooseCandidatesCalls : 0) + ' 次' + (err ? ' ‖ 抛了：' + err : ''));
  const FX = MID || D;
  const pp = P.makePolicy(0.25);
  const a1 = P.forwardCands(FX.st, 0 /* 焦点席 */, FX.cands, pp, { temp: 0.5 });
  const a2 = P.forwardCands(FX.st, 0 /* 焦点席 */, FX.cands, pp, { temp: 0.5 });
  ok(Array.from(a1.logits).join(',') === Array.from(a2.logits).join(','), 'T11b S1o 确定性：同 params 同局面跑两遍 ⇒ 逐位相同');
  /* T13：容器的 arch 标签必须由**实际布局**写 —— 硬写 'S1' 那版会把 5650 条的 S1o 包打成 S1，
   *   下游按 arch 选输入面的尺（profile2）就拿错脸读。判"消费者真读得到"：两侧各打一次包再回读。 */
  const pkO = P.pack(P.makePolicy(0.25));
  ok(pkO.arch === 'S1o', 'T13a S1o 打包标签 = ' + pkO.arch + '（' + pkO.a.length + ' 条 ‖ input=' + (pkO.dims && pkO.dims.input) + '）');
  /* T14：**装档不许把 v7 的包接走**（10-29 03:0x 确诊的大修）。`shapeOf(v7)` 是 `{v:7, legacy:false}` ⇒
   *   `evo.js:21` 的 LEGACY 判 false ⇒ 选择器走现代分支 = `P.chooseCandidates/forwardCands`；
   *   那两个入口一旦被 2.0 覆盖而**没有长度守卫**，v7 的 5689 条权重就会按 5258/5650 的偏移被切着打
   *   （实测 3 局 v7 自对局打了 423 次 2.0 forward ⇒ profile2 的参照行、整张对手表、probe-cem-arm 的 FIX_OPPS 全被污染）。
   *   ⇒ 这条腿判的就是"守卫还在不在"：拿 v7 打一局，2.0 的计数器必须**一次都不涨**。摘掉守卫它就红。 */
  {
    const A7 = install(W, Object.assign({ mutMode: 'seg' }, cfg));
    A7.rngRef.r = rng;
    const refParams = REF_V7;
    const f0 = A7.CNT.forwards, c0 = A7.CNT.cands;
    let routeErr = '';
    if (refParams && refParams.length !== A7.L.n) {
      try {
        const sel = T.policyChooserN(refParams, 0.001);
        const cs = []; for (let pid = 0; pid < 3; pid++) cs.push(sel);
        T.oneGameN(cs, 555, 3, { regen: 0, mode: 'multi' });
      } catch (e) { routeErr = String(e && e.message || e); }
      const df = A7.CNT.forwards - f0, dc = A7.CNT.cands - c0;
      ok(df === 0 && dc === 0 && !routeErr, 'T14 v7 不被接走：打一局 2.0 forwardCands 涨 ' + df + ' ‖ 候选打分涨 ' + dc + (routeErr ? ' ‖ 抛了：' + routeErr : ''));
    } else {
      ok(false, 'T14 v7 不被接走：没拿到参照包（长度 ' + (refParams && refParams.length) + ' ‖ 本档要 ' + A7.L.n + '）⇒ 这条腿没跑成，不许当过');
    }
    A7.restore();
  }
  const backO = P.unpack(pkO);
  ok(!!backO && backO.length === Lo.n, 'T13b S1o 同档回读成功（' + (backO ? backO.length : 0) + '）‖ checkPack=' + JSON.stringify(P.checkPack(pkO)));
  /* 真包的跨档读会被**长度**先挡住（S1o 6089 ≠ S1 5225）⇒ 那证不到 arch 这条腿。这里造一枚"长度刚好骗过长度检查、
   *   但 arch 标错"的构造样本（现在两档长度不同所以盘上不会出现，可这正是要防的潜在形状：以后调 seatH 就可能撞等长）。
   *   ⚑ 样本必须带**当前代的 v 与 dims.gen**，否则先撞 version/代闸 ⇒ arch 那条变成没跑的装饰（10-31 Stage B 就红过一次）。
   *   另补一枚"代对不上"（v:92 却标 dims.gen=2）⇒ 那一格单独判 `reason:'gen'`：代 2 退役之后，旧包唯一的归宿就是这里。 */
  const wrongTag = (() => {
    const A1 = install(W, Object.assign({ mutMode: 'seg' }, cfg)); A1.rngRef.r = rng;
    const dimsNow = { seatH: A1.L.seatH, actH: A1.L.actH, hid: A1.L.hid, hid2: A1.L.hid2, gen: 3 };
    const fake = { v: V_FOR_GEN[3], arch: 'S1o', dims: dimsNow, a: new Array(A1.L.n).fill(0), n: A1.L.n };
    const badGen = { v: V_FOR_GEN[3], arch: 'S1', dims: { seatH: A1.L.seatH, actH: A1.L.actH, hid: A1.L.hid, hid2: A1.L.hid2, gen: 2 }, a: new Array(A1.L.n).fill(0), n: A1.L.n };
    const r = P.checkPack(fake); const rr = P.unpack(fake);
    const rw = P.checkPack(badGen); const rwr = P.unpack(badGen);
    A1.restore(); return { r, rr, rw, rwr };
  })();
  ok(wrongTag.r.ok === false && wrongTag.r.reason === 'arch' && wrongTag.rr === null,
    'T13c 跨档拒读（构造样本：长度合、v=92 合、gen=3 合，只有 arch 标反）⇒ checkPack=' + JSON.stringify(wrongTag.r) + ' ‖ unpack=' + wrongTag.rr + '（宁可读不出，不许静默错切）');
  ok(wrongTag.rw.ok === false && wrongTag.rw.reason === 'gen' && wrongTag.rwr === null,
    'T13d 结构代拒读（v:92 却标 dims.gen=2 的自相矛盾样本 ⇒ 代 2 已随 qHead 退役）⇒ checkPack=' + JSON.stringify(wrongTag.rw) + ' ‖ unpack=' + wrongTag.rwr + ' ⇒ 两代是两张网络，不许互读');
  A2o.restore();
}
{
  /* T12：mutRel 的两侧对账 —— 新口径有界，旧口径的病理**必须仍然存在** */
  const Ld = layout(cfg), Lo = layout(Object.assign({ input: 'obs3', skills: R.skills.length }, cfg));
  const worstOf = (segL, rel) => {
    const A = install(W, Object.assign({ mutMode: 'seg', mutRel: rel ? 1 : 0, input: segL.input }, cfg));
    A.rngRef.r = rng;
    const p = P.makePolicy(0.25), q = P.mutatePolicy(p, 0.2);
    if (q.length !== p.length || p.length !== segL.n) { A.restore(); return NaN; }   // 几何必须与量的那块一致，否则是比错段
    let w = 0;
    for (const s of segL.seg) {
      const std = segL.initScale / Math.sqrt(Math.max(1, segL.fanIn[s.name]));
      for (let i = s.off; i < s.off + s.len; i++) w = Math.max(w, Math.abs(q[i] - p[i]) / std);
    }
    A.restore();
    return w;
  };
  const wRel = worstOf(Lo, 1), wOld = worstOf(Ld, 0);
  ok(wRel < 14, 'T12a mutRel：最坏坐标 |Δ| = ' + wRel.toFixed(1) + '× 自身 init 尺度（σ=0.2，高斯尾部 ⇒ 该有界）');
  ok(wOld > 14, 'T12b 旧口径的病理仍在：最坏 |Δ| = ' + wOld.toFixed(1) + '×（偏置段拿原 σ）⇒ 我没有偷偷改掉以前 12 臂的口径');
  console.log('  · 两边实测：mutRel 最坏 ' + wRel.toFixed(1) + '× ‖ 旧口径最坏 ' + wOld.toFixed(1) + '×（S1 旧口径平均 |Δ| 0.0216 / S1o 相对口径 0.0048 见台账）');
}

{
  /* T15（10-29 03:4x · #142 续 · §E824 那条形参错位欠下的腿）：**标签面候选集必须与比赛面同形**。
   *   那条病坏的时候**一片绿灯**：`P.value` 第 5 形参被塞进珠类型 ⇒ 蓄能两枚拿 `sh='elec'` ⇒ 宽度 undefined ⇒ 分数 NaN
   *   ⇒ 被紧随其后的 `Number.isFinite` **静默丢掉** ⇒ 每组少一整族动作，而比赛时那一族照旧在候选表上。
   *   没有任何一条既有读数会因此变红 ⇒ 只能靠一条"两面同形"的断言钉住。
   *   按"可以加，但尽量少加"的上限句，**一条腿判三件事**：
   *     ① 正确调用下每一枚候选的 v7 分都**有限**（没有候选被静默丢掉）；
   *     ② 名单里**真的有蓄能那两枚珠候选**（`ep≥2` ⇒ `charge/elec`、`charge/boom` 在场 ⇒ 分母不是自己缩出来的）；
   *     ③ **把 bead 塞进形状位这一变异必须当场变 NaN**（摘腿后变异：不验这条，① 就是恒真的装饰）。 */
  const st15 = mkState(5);
  st15.p[0].ep = 6;                                     /* 蓄能被菜单闸门留着（`evo.js:501` 的 ①"ep<2 不蓄能"）*/
  const c15 = P.candidatesFor(st15, 0, T.econBase(st15, 0, Play.legalActions(st15, 0)), { lockTarget: false });
  const beadC = c15.filter((c) => c.key === (R.SK && R.SK.CHARGE ? R.SK.CHARGE : 'charge'));
  let dropped = 0;
  for (const c of c15) if (!Number.isFinite(P.value(st15, 0, c.key, REF_V7, null, c))) dropped++;
  const mutated = beadC.filter((c) => !Number.isFinite(P.value(st15, 0, c.key, REF_V7, c.bead || null, c))).length;
  ok(!!REF_V7 && dropped === 0 && beadC.length === 2 && mutated === beadC.length,
    'T15 标签面==比赛面：候选 ' + c15.length + ' 枚 ‖ 正确调用下被静默丢掉 ' + dropped + ' 枚 ‖ 蓄能珠候选在场 ' + beadC.length + '/2 ‖ 变异（bead 塞形状位）变 NaN ' + mutated + '/' + beadC.length + ' ⇒ 两面同形且这条腿有牙');
}

{
  /* T16（10-29 05:4x · 第十七段那格"并列集合恒等于 3"欠下的腿）：**"死维度"有两种，旧闸只看得见一种**。
   *   段 B 的死维闸查的是"每一维在不在动"；这一条查的是"**两枚候选的特征是否逐维全等**"——
   *   后者是**构造性天花板**：v7 那 22 维 `actionFeatures` 把 `guard≡reflect≡bagua`、`shift≡jinshield≡proto`、
   *   `transfer≡taunt`、`mine≡purify` 压成同格 ⇒ 任何只吃这一面的头**根本分不开它们**，与训练配方无关
   *   （10-29 实测：S1 臂的并列集合 2.98 枚 ‖ 随机起点 3.00 枚 ⇒ 训练前后同一个数，就是这个天花板在说话）。
   *   判据形状 = **两条互相咬**：① obs3 必须做到 **30 键 → 30 格（0 撞车）**；
   *   ② 且**严格优于**同一局面上 v7 那面的格数 ⇒ 谁把 obs3 的身份段弄丢，格数立刻掉到 ≤24，这条当场红（不用另做变异样本）。
   *   ⚠ 这一条不判"谁更强"，只判"输入面读不读得到"——分辨率是结构承诺，不是经验结论。 */
  const st16 = mkState(5);
  const keys16 = R.skills.map((s) => s.key);
  const clsOf = (f) => {
    const g = {};
    for (const k of keys16) {
      const v = f(k).map((x) => Number(x).toFixed(4)).join(',');
      (g[v] || (g[v] = [])).push(k);
    }
    const groups = Object.values(g).filter((v) => v.length > 1);
    return { n: Object.keys(g).length, groups };
  };
  const a16 = clsOf((k) => Array.from(P.actionFeatures(st16, 0, k, { key: k, target: null, target2: null, bead: null })));
  const b16 = clsOf((k) => Array.from(obs3Encode(W, st16, 0, { key: k, target: null, target2: null, bead: null })));
  /* ③ **第二目标（`target2`）那一格的可见性**（10-29 06:0x 实测进来的，原件 `scratch/target-resolution.mjs`）：
   *    S1 的候选侧只拼 `c.target` 那一段席位嵌入（`arch2.mjs:211`），**从不拼 `target2`**
   *    ⇒ 同一手上、只差第二目标的两枚候选在 S1 里**逐位相等**（随机起点也是 ⇒ 是构造，不是训练）；
   *    S1o 的目标身份 = `h_t1 ⊕ h_t2` ⇒ 分得开。
   *    牙按 clause 分别验：**S1 必须"全等"、S1o 必须"有差"** 两条一起才说明差在 `target2` 那一段，
   *    而不是我这把尺本身量不出差别（只断言"S1o 分得开"的话，一条坏掉的尺也能给它绿灯）。 */
  let t2grp = 0, t2flatS1 = 0, t2diffS1o = 0;
  {
    const st17 = mkState(5);
    st17.p[0].ep = 8;                                     /* 第二目标只有带 source/output 的那几手才有（双枪/镜面…），要付得起 */
    /* ⚑ 这一条**必须拿非对称的桌子**测：`createState` 出来的四方 hp/ep 逐字相同 ⇒ 席位嵌入天生全等 ⇒ 两档都会"分不开目标"，
     *   那读数是桌子的对称性给的，不是结构的死维（第一版就在这儿红了，症状像"S1o 也看不见 target2"）。
     *   所以这里把四方的 hp/ep 各自拨开，让"目标身份"在状态里真的有信息。 */
    for (let i = 1; i < 5; i++) { st17.p[i].hp = 10 + i * 2; st17.p[i].ep = i; }
    const c17 = P.candidatesFor(st17, 0, T.econBase(st17, 0, Play.legalActions(st17, 0)), { lockTarget: false }) || [];
    const groups = {};
    for (let i = 0; i < c17.length; i++) {
      const c = c17[i];
      if (c.target == null || c.target2 == null) continue;
      const k = c.key + '/t=' + c.target;
      (groups[k] || (groups[k] = [])).push(i);
    }
    const multi = Object.values(groups).filter((v) => v.length > 1);
    if (multi.length) {
      const A16a = install(W, Object.assign({ mutMode: 'seg' }, cfg)); A16a.rngRef.r = rng;
      const lgS1 = Array.from(P.forwardCands(st17, 0, c17, Float64Array.from(P.makePolicy(0.25)), { temp: 0.001 }).logits);
      A16a.restore();
      const A16b = install(W, Object.assign({ input: 'obs3', mutMode: 'seg' }, cfg)); A16b.rngRef.r = rng;
      const lgS1o = Array.from(P.forwardCands(st17, 0, c17, Float64Array.from(P.makePolicy(0.25)), { temp: 0.001 }).logits);
      A16b.restore();
      for (const v of multi) {
        t2grp++;
        if (v.every((i) => Math.abs(lgS1[i] - lgS1[v[0]]) < 1e-12)) t2flatS1++;
        if (v.some((i) => Math.abs(lgS1o[i] - lgS1o[v[0]]) > 1e-12)) t2diffS1o++;
      }
    } else console.log('  ⚠ T16③ 这一格**没造出只差第二目标的候选对** ⇒ 那一条判据分母为 0，不许当成过了（要换成真实中局夹具再扫）');
  }
  ok(b16.n === keys16.length && b16.n > a16.n && t2grp > 0 && t2flatS1 === t2grp && t2diffS1o === t2grp,
    'T16 输入面分辨率 ‖ ① 无目标候选：v7 那 22 维 ' + keys16.length + ' 键 → **' + a16.n + ' 格**（撞车 ' + a16.groups.length + ' 组：'
    + a16.groups.map((v) => v.join('≡')).join(' ‖ ') + '）↔ obs3 ' + b16.n + ' 格（0 撞车 ⇒ S1o 的承诺成立且严格优于 S1 那面）'
    + ' ‖ ② 只差 `target2` 的候选对：' + t2grp + ' 组 ‖ **S1 逐位全等 ' + t2flatS1 + '/' + t2grp + '**（`arch2.mjs:211` 从不拼 `target2` ⇒ 构造性死维）'
    + ' ‖ **S1o 分得开 ' + t2diffS1o + '/' + t2grp + '**（`h_t1 ⊕ h_t2`）');
}

{
  /* T17（10-29 11:2x · 第二十二段"表示块消融开关"欠的三条牙）：**开关必须接在网络那条路上**。
   *   立这条的理由是现场事故：第一版只把开关接在 `obs3.encode()` 里 ⇒ 七种消融全给出同一批数
   *   （S1o 的前向自己拼 `xin/afbuf`，**不经过 `encode()`**）——与⑭/㊲同族（"覆盖式接入要自证真被调用"）。
   *   ① 默认关 ⇒ 网络 logits 逐位不变（两次取同一串）；② 开 `C.id` ⇒ logits **必须变**（不变就是接错层）；
   *   ③ 关一个不存在的块名 ⇒ 必须抛（不许"以为关了其实没关"）。一条腿判三件事，按"可以加但尽量少加"。 */
  const A17 = install(W, Object.assign({ input: 'obs3', mutMode: 'seg' }, cfg));
  A17.rngRef.r = rng;
  const st17 = mkState(5); st17.p[0].ep = 8;
  const c17 = P.candidatesFor(st17, 0, T.econBase(st17, 0, Play.legalActions(st17, 0)), { lockTarget: false });
  const p17 = Float64Array.from(P.makePolicy(0.25));
  const lgOf = () => Array.from(P.forwardCands(st17, 0, c17, p17, { temp: 0.5 }).logits).join(',');
  setAblate(null); const off1 = lgOf();
  setAblate(['C.id']); const onId = lgOf();
  setAblate(null); const off2 = lgOf();
  let threw17 = false;
  try { setAblate(['NO_SUCH_BLOCK']); obs3Encode(W, st17, 0, c17[0]); } catch (e) { threw17 = true; } finally { setAblate(null); }
  /* ④ 序列区的块归属必须**从 MANIFEST 取**，不许前向自己写死偏移（10-31 修）。
   *    病根（在册账）：obs3 的序列是按回合**交错**发射的（每回合 cat8 + out4），而 S1o 从前按
   *    `i<32→Q.seq ‖ [32,48)→Q.out` 切 ⇒ "关 Q.out"只打掉 16 位真 out 里的 8 位、还顺带清了 8 位类别/族
   *    （10-29 §第二十一段那两格"块承重"读数的块语义因此是**索引区间**，实测指纹：修复前 67b4f8bd / 修复后 dbf21b7c）。
   *    这条腿判四件事：a) 装档必须带出 `L.seqBlocks`；b) 它逐字等于 `seqLayout(R, face)`；
   *    c) obs3 是交错型（第一个 Q.out 在第 8 列，不在 32）；d) 带历史的中局快照上，不开/关 Q.out/关 Q.seq 三者互不相同
   *    （若哪天有人把消融接成空操作，(d) 立刻红）。 */
  const sb17 = A17.L && A17.L.seqBlocks;
  const want17 = seqLayout(R, 'obs3');
  const firstOut17 = want17.indexOf('Q.out');
  let mid17 = null;
  if (MID) {
    setAblate(null); const m0 = (() => Array.from(P.forwardCands(MID.st, 0, MID.cands, p17, { temp: 0.5 }).logits).join(','))();
    setAblate(['Q.out']); const mOut = (() => Array.from(P.forwardCands(MID.st, 0, MID.cands, p17, { temp: 0.5 }).logits).join(','))();
    setAblate(['Q.seq']); const mSeq = (() => Array.from(P.forwardCands(MID.st, 0, MID.cands, p17, { temp: 0.5 }).logits).join(','))();
    setAblate(null); mid17 = (m0 !== mOut && m0 !== mSeq && mOut !== mSeq);
  }
  /* obs3b 那一面是**连续**块（Q.seq 32 ‖ Q.out 16 ‖ Q.bag 30）⇒ 同一个真源在两面各给一个形状，两边都不许手写 */
  const A17b = install(W, Object.assign({ input: 'obs3b', mutMode: 'seg' }, cfg));
  const sb17b = A17b.L && A17b.L.seqBlocks;
  const shape17b = sb17b ? (function (a) { const o = []; let last = null; for (const x of a) { if (x !== last) o.push(x); last = x; } return o.join('|'); })(sb17b) : 'none';
  const outAt17b = sb17b ? sb17b.indexOf('Q.out') : -1;
  A17b.restore();
  ok(!!sb17 && sb17.join(',') === want17.join(',') && firstOut17 === 8 && mid17 === true
    && !!sb17b && sb17b.length === 78 && shape17b === 'Q.seq|Q.out|Q.bag' && outAt17b === 32,
    'T17 消融开关接在网络路上 ‖ 关着两次逐字同 ' + (off1 === off2 ? '✔' : '✖') + ' ‖ 开 `C.id` logits 变化 '
    + (onId !== off1 ? '✔' : '**✖ 接错层了（encode 不是网络那条路）**') + ' ‖ 未知块名当场抛 ' + (threw17 ? '✔' : '✖')
    + ' ‖⭐ 序列切段来自 MANIFEST：obs3 第一个 out 在第 ' + firstOut17 + ' 列（交错=8 ✔）‖ obs3b 在 ' + outAt17b + ' 列、段型 ' + shape17b
    + ' ‖ 中局快照上 不开/关Q.out/关Q.seq 三者互不相同 ' + (mid17 === true ? '✔' : '✖'));
  A17.restore();
}

{
  /* T18（代 2 · 10-30 下午）：**段权重可达性 + 池化分离** —— 前面 34 条腿查的都是**宽度**，这一条查**位置**。
   *   代 1 的账（原件 `scratch/qoder-1030-probe8.mjs` / `probe9.mjs` / `qoder-1030-arena40.json`）：
   *   `encode()` 的权重下标漏加段偏移 ⇒ S1o 声明 5650、**任何前向都不读 2688（47.6%）**，段表≠功能层；
   *   而旧 T6c 当时已经印出"cand 段抽 45 个权重 ⇒ 1 个能动输出"，判据写的却是 `>0` ⇒ 报警没咬住。
   *   一条腿判三件事（按用户"可以加，但尽量少加"的上限句，门数不变只加这一条）：
   *   ① **活区**：每个功能段（seatEnc/actEnc/ctx/cand）把自己的**权重区**整块换成独立随机数 ⇒ logits 必须变；
   *   ② 旧「qHead 死区对照」随价值头一起在代 3 删除；这条尺"看得见不读"的反向对照搬到 **T4②**（往段表追加一段
   *      前向不读的参数 ⇒ 必须点名为死段），构造性死维另有 T16（S1 面 target2 逐位全等）；
   *   ③ **池化分离**：obs3 档代 2 是"自己单列 h_self ‖ 池只算对手" ⇒ 用构造网络两侧各读一条路，
   *      要求 h_self 只对**自己**的血反应、mean 只对**对手**的血反应（代 1 把自己也平均进去了，
   *      于是这两侧互相污染，离线平面向量 `pool.mean.*`（不含自己）与网络（含自己）读的不是同一个量）。 */
  const FX = MID || D;
  const modeHp3 = (FX.st.mode && FX.st.mode.hp) || 3;
  const regionLeg = (tag, opts) => {
    const Ai = install(W, Object.assign({ mutMode: 'seg' }, opts, cfg));
    Ai.rngRef.r = rng;
    const Li = Ai.L, sgI = {}; for (const s of Li.seg) sgI[s.name] = s;
    const dimOf = { seatEnc: [Li.seatH, Li.seatIn], actEnc: [Li.actH, Li.actIn], ctx: [Li.hid, Li.ctxDim], cand: [Li.hid2, Li.candIn] };
    const lgOf = (pp) => Array.from(P.forwardCands(FX.st, 0, FX.cands, pp, { temp: 0.5 }).logits).join(',');
    const base = Float64Array.from(P.makePolicy(0.25));
    const b = lgOf(base);
    const liveReport = {};
    for (const nm of Object.keys(dimOf)) {
      const s = sgI[nm], wLen = dimOf[nm][0] * dimOf[nm][1];
      const p = Float64Array.from(base);
      for (let i = 0; i < wLen; i++) p[s.off + i] = rng() - 0.5;         /* 只换权重区，bias 区不动 */
      liveReport[nm] = lgOf(p) !== b;
    }
    Ai.restore();
    return { liveReport, n: Li.n };
  };
  const o3 = regionLeg('S1o', { input: 'obs3' });
  const o1 = regionLeg('S1', {});
  const dead3 = Object.keys(o3.liveReport).filter((k) => !o3.liveReport[k]);
  const dead1 = Object.keys(o1.liveReport).filter((k) => !o1.liveReport[k]);
  /* ③ 池化分离的构造网络 */
  const A3 = install(W, Object.assign({ input: 'obs3', mutMode: 'seg' }, cfg));
  A3.rngRef.r = rng;
  const Li = A3.L, sgI = {}; for (const s of Li.seg) sgI[s.name] = s;
  const seatW = (j, i) => sgI.seatEnc.off + j * Li.seatIn + i;
  const ctxW = (j, i) => sgI.ctx.off + j * Li.ctxDim + i;
  const candW = (j, i) => sgI.cand.off + j * Li.candIn + i;
  const headW = (j) => sgI.policyHead.off + j;
  const HSELF = Li.selfDim, HMEAN = Li.selfDim + Li.seatH;
  const buildNet = (ctxCol) => {
    const p = new Float64Array(Li.n);
    p[seatW(0, 0)] = 1;                       /* 每席 e0 = relu(hp/modeHp) */
    p[ctxW(0, ctxCol)] = 1;                   /* hctx0 = relu(读那一条池化路) */
    p[candW(0, 0)] = 1; p[headW(0)] = 1;      /* logit = hc0 */
    return p;
  };
  const lgOnce = (p) => Number(P.forwardCands(FX.st, 0, FX.cands, p, { temp: 0.5 }).logits[0]);
  const st18 = FX.st, mePid = 0;
  const oppPids = st18.p.map((q, i) => i).filter((i) => i !== mePid && st18.p[i].hp > 0);
  const oppPid = oppPids[0];
  const saveHp = st18.p.map((q) => q.hp);
  const setHp = (pid, v) => { if (pid >= 0) st18.p[pid].hp = v; };
  const setAllOpp = (v) => { for (const i of oppPids) st18.p[i].hp = v; };
  const pSelf = buildNet(HSELF), pMean = buildNet(HMEAN);
  setHp(mePid, 1); setAllOpp(modeHp3);
  const s1 = lgOnce(pSelf), s2 = lgOnce(pSelf);
  setHp(mePid, 2); const s3 = lgOnce(pSelf);
  setHp(mePid, 1); setHp(oppPid, 1); const s4 = lgOnce(pSelf);
  /* 期望：mean 路 = 所有对手 e0 的平均（每个对手 relu(hp/modeHp)），所以全员满血 ⇒ 1.0；
   *   把一个对手打到 1 血 ⇒ 平均变成 1 − (1 − 1/3)/对手数，必须与 1.0 不同 */
  setHp(oppPid, modeHp3); const m1 = lgOnce(pMean);
  setHp(mePid, 2); const m2 = lgOnce(pMean);
  setHp(mePid, 1); setHp(oppPid, 1); const m3 = lgOnce(pMean);
  const mExp = 1 - (1 - 1 / modeHp3) / Math.max(1, oppPids.length);
  for (let i = 0; i < st18.p.length; i++) st18.p[i].hp = saveHp[i];
  A3.restore();
  const near = (a, b2) => Math.abs(a - b2) < 1e-9;
  ok(dead3.length === 0 && dead1.length === 0 &&
    near(s1, 1 / modeHp3) && near(s3, 2 / modeHp3) && near(s2, s1) && near(s4, s1) &&
    near(m1, 1) && near(m2, m1) && !near(m3, m1) && near(m3, mExp),
    'T18 段权重可达性 ‖ ① S1o(' + o3.n + ') 四段换权重区全部改变 logits：' + (dead3.length === 0 ? '✔' : '✘ 死区 ' + dead3.join(',')) +
    ' ‖ S1(' + o1.n + ')：' + (dead1.length === 0 ? '✔' : '✘ 死区 ' + dead1.join(',')) +
    ' ‖ ②（旧 qHead 死区对照随价值头一起删除 ⇒ 这条腿的反向对照在 T4②）' +
    ' ‖ ③ 池化分离（对手 ' + oppPids.length + ' 席）：h_self 读到自己 hp ' + s1.toFixed(4) + '→' + s3.toFixed(4) +
    '（理论 ' + (1 / modeHp3).toFixed(4) + '→' + (2 / modeHp3).toFixed(4) + '）且改对手血不动 ' + near(s4, s1) +
    ' ‖ mean 路满血 ' + m1.toFixed(4) + '、改自己血不动 ' + near(m2, m1) + '、改一个对手血 → ' + m3.toFixed(4) +
    '（理论 ' + mExp.toFixed(4) + '）' + (near(m3, mExp) ? ' ✔' : ' ✘'));
}

{
  const weighted = shapesFromArg('2:multi@2,2:multi4@2,2:long@2,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,8:long', 'selftest2');
  const keys = weighted.map((s) => s.n + ':' + s.mode);
  const aDefault = createArena2(W, { refParams: REF_V7, stratified: false });
  const aWeighted = createArena2(W, { refParams: REF_V7, stratified: false, shapes: weighted });
  const defaultHas8Long = aDefault.shapes.some((s) => s.n === 8 && s.mode === 'long');
  const defaultNo10 = !aDefault.shapes.some((s) => s.n === 10);
  let badThrew = false;
  try { createArena2(W, { refParams: REF_V7, stratified: false, shapes: [{ n: 2, mode: 'multi', weight: 0 }] }); } catch (e) { badThrew = true; }
  ok(weighted.length === 11 && new Set(keys).size === 11 && weighted.slice(0, 3).every((s) => s.weight === 2)
    && aWeighted.shapes.length === 11 && aWeighted.loopShapes.length === 14 && aWeighted.fp.includes('shapeW=')
    && aDefault.loopShapes.length === 13 && aDefault.fp.includes('shapeW=') && aDefault.fp.includes('2:multi@3')
    && defaultHas8Long && defaultNo10 && badThrew,
    'T19 逐格权重只改训练环 ‖ 菜单 ' + aWeighted.shapes.length + ' 格且唯一 ' + new Set(keys).size + ' ‖ 训练槽 '
    + aWeighted.loopShapes.length + '（2P 三格各 ×2）‖ 缺省槽 ' + aDefault.loopShapes.length + ' 且指纹带 shapeW（2P multi@3）'
    + ' ‖ 缺省含 8:long=' + defaultHas8Long + '、无 10P=' + defaultNo10 + ' ‖ weight=0 当场抛 ' + badThrew);
}

{
  /* T20（12-04 夜 · G0-1/G0-3 的牙 ‖ 12-05 夜班加"在册池成员裸续训"那一条）：**训练入口的先制闸必须真挡得住，臂的落盘记录必须带归因字段。**
   * 为什么这条腿该存在（不是"为门而门"）：
   *   · E3/E4/E4b 三条臂的复盘需要 `arenaShapes / shapeKey / dmgW / clearW / defTax / ecoPreset`，
   *     而两处落盘记录是手抄的第二遍 ⇒ 一个都没记；`payoffW: PAYOFF_W || undefined` 又让"传了 0""没传""老版本不记"
   *     在 JSON 里长得一模一样（`JSON.stringify` 丢 `undefined` 值的键）⇒ 归因只能靠人回忆。
   *   · 反向对照是**量出来的**：同 seed 7 / 96 局 / batch24 / w2 / `--payoffW=0.4`，起点 `PGCNW64-FIRE-C1-PPO`，
   *     带 `--unlock=cannon --unlockProb=0` 与完全不带 `--unlock` 两次产物 **wid 逐位相同**（`0beb7e660b9796c8`，
   *     起点 `6d1546e4e9e9e7e0`）⇒ 这个旗标确实什么都没改，闸必须把它挡下来。
   *   · 另外 `--allowLegacyWidth`（12-04 的宽度闸 `c18912ce`）此前**在全仓没有任何门/selftest 覆盖**——
   *     入口加了牙却没人钉，牙掉了不会有人知道。这一条一起钉住两道闸。 */
  const HERE2 = dirname(fileURLToPath(import.meta.url));
  const ce = console.error, cl = console.log;
  console.error = () => {}; console.log = () => {};   // 两道闸的响亮输出会污染自证读数，探针期间静音
  let g = {};
  try {
    g = {
      wide24: requireWidened({ source: 'x.bak', hid2: 24 }, []),
      wide64: requireWidened({ source: 'x.bak', hid2: 64 }, []),
      wideAllow: requireWidened({ source: 'x.bak', hid2: 24 }, ['--allowLegacyWidth=1']),
      nodose: requirePayoff({ unlock: 'proto', unlockProb: 0, payoffW: 0.4 }, []),
      nopayoff: requirePayoff({ unlock: 'proto', unlockProb: 0.15, payoffW: 0 }, []),
      ok: requirePayoff({ unlock: 'proto', unlockProb: 0.15, payoffW: 0.4, shapeKey: '' }, []),
      shapeOnly: requirePayoff({ unlock: 'proto', unlockProb: 0.15, payoffW: 0, shapeKey: 'proto#threat:0.14' }, []),
      nocommit: requirePayoff({ unlock: '', unlockProb: 0, payoffW: 0 }, []),
      allow: requirePayoff({ unlock: 'proto', unlockProb: 0, payoffW: 0 }, ['--allowNoPayoff=1']),
      /* 第 ③ 条（12-05）：在册池成员当起点，裸续训必须挡（依据 = C1 同 seed 裸对照洗掉母本自己的 proto） */
      poolBare: requirePayoff({ upInPool: true, up: 'docs/artifacts/POOLMEMBER.bak', unlock: '', unlockProb: 0, payoffW: 0 }, []),
      poolPayoff: requirePayoff({ upInPool: true, up: 'docs/artifacts/POOLMEMBER.bak', payoffW: 0.42 }, []),
      poolAllow: requirePayoff({ upInPool: true, up: 'POOLMEMBER.bak', payoffW: 0 }, ['--allowNoPayoff=1']),
      poolOutsider: requirePayoff({ upInPool: false, up: 'docs/artifacts/MX8-R6C-KL.bak', payoffW: 0 }, []),
      /* 第 ④ 条（12-05 夜班）：`widen-pack --noise=0` 造死容量（新增行入边与出边两头全 0 ⇒ 梯度恒 0）⇒ 入口必须拦。
       * 依据见 net-banner 第 ④ 条注释与 FINDING-2026-12-05-game-breadth-and-coverage §七之九（实测 3132/3132 个新增位训后仍为 0）。 */
      deadNoise0: requireLiveWidth({ noise: 0 }, []),
      deadAllow: requireLiveWidth({ noise: 0 }, ['--allowDeadWidth=1']),
      liveNoise: requireLiveWidth({ noise: 0.05 }, []),
      liveMissing: requireLiveWidth({}, []),
      /* 12-05 训练入口的死容量闸：只认 widen-pack 的 META；原生 64 宽包（无 oldHid2）放行。 */
      liveStartDead: requireLiveStart({ meta: { oldHid2: 24, newHid2: 64, noise: 0, liveNewRows: 0, deadWidth: true } }, []),
      liveStartAllow: requireLiveStart({ meta: { oldHid2: 24, newHid2: 64, noise: 0, liveNewRows: 0, deadWidth: true } }, ['--allowDeadWidth=1']),
      liveStartLive: requireLiveStart({ meta: { oldHid2: 24, newHid2: 64, noise: 0.05, liveNewRows: 40, deadWidth: false } }, []),
      liveStartNative: requireLiveStart({}, []),
    };
  } finally { console.error = ce; console.log = cl; }
  const psrcRaw = readFileSync(join(HERE2, 'ppo-train.mjs'), 'utf8');
  /* 只扫代码行（与 REPRO 那条门同款：注释行不参与计数）——否则"注释里描述旧 bug 的那句"会把腿钉红，
   * 而把判据写成恒真的 prose 才是这条腿要防的东西（D205⑤ 把包名当门号是同族事故）。 */
  const psrc = psrcRaw.split('\n').filter((L) => {
    const s = L.trim();
    return s && !(s.startsWith('//') || s.startsWith('/*') || s.startsWith('*'));
  }).join('\n');
  /* `widen-pack` 侧的接线也要核：闸只是纯函数的话，工具照样能把死容量写盘（空转的牙 = 没有牙）。 */
  const wsrcRaw = readFileSync(join(HERE2, 'widen-pack.mjs'), 'utf8');
  const wsrc = wsrcRaw.split('\n').filter((L) => {
    const s = L.trim();
    return s && !(s.startsWith('//') || s.startsWith('/*') || s.startsWith('*') || s.startsWith('* '));
  }).join('\n');
  const snapOf = /const SNAP_KEYS = \[([\s\S]*?)\];/.exec(psrc);
  const snapKeys = snapOf ? (snapOf[1].match(/'[^']+'/g) || []).map((s) => s.replace(/'/g, '')) : [];
  const NEED = ['arenaShapes', 'arenaPool', 'shapeKey', 'shapeW', 'shapeModes', 'dmgW', 'clearW', 'beadSpendW', 'defTax',
    'ecoMix', 'ecoPreset', 'unlock', 'unlockProb', 'payoffW', 'klCand', 'ruleVariant', 'tacBias',
    'lamC', 'lamF', 'lamExp', 'penDeadElec', 'poolOppFrac', 'poolOppPaths', 'poolOppPreset'];
  const missing = NEED.filter((k) => snapKeys.indexOf(k) < 0);
  const swallow = (psrc.match(/\|\|\s*undefined/g) || []).length;
  ok(g.wide24 === 2 && g.wide64 === 0 && g.wideAllow === 0 &&
    g.nodose === 2 && g.nopayoff === 2 && g.ok === 0 && g.shapeOnly === 0 && g.nocommit === 0 && g.allow === 0 &&
    g.poolBare === 2 && g.poolPayoff === 0 && g.poolAllow === 0 && g.poolOutsider === 0 &&
    g.deadNoise0 === 2 && g.deadAllow === 0 && g.liveNoise === 0 && g.liveMissing === 2 &&
    g.liveStartDead === 2 && g.liveStartAllow === 0 && g.liveStartLive === 0 && g.liveStartNative === 0 &&
    psrc.indexOf('requireLiveStart') >= 0 &&
    /* 扩容闸必须真被 widen-pack 接上，并且工具自己也要印"活的新增行"（否则死容量照样落盘） */
    wsrc.indexOf('requireLiveWidth({ noise: NOISE }, argv)') >= 0 && wsrc.indexOf("'allowDeadWidth'") >= 0 &&
    wsrc.indexOf('liveNewRows') >= 0 &&
    /* 闸不能只是"存在"，必须真被入口接上（否则 = 空转的纯函数） */
    psrc.indexOf('readChampPool()') >= 0 && psrc.indexOf('upInPool: UP_IN_POOL') >= 0 &&
    psrc.indexOf('hotstartFrom') >= 0 &&
    missing.length === 0 && (psrc.match(/TRAIN_CONFIG/g) || []).length >= 4 &&
    psrc.indexOf('arenaShapesResolved') >= 0 && swallow === 0,
    'T20 入口闸与记录层 ‖ 宽度闸：hid2=24→exit ' + g.wide24 + ' / 64→' + g.wide64 + ' / allow→' + g.wideAllow +
    ' ‖ 解锁闸：无剂量→' + g.nodose + ' / 无归因→' + g.nopayoff + ' / 齐→' + g.ok + ' / 只给 shapeKey→' + g.shapeOnly +
    ' / 没解锁→' + g.nocommit + ' / allowNoPayoff→' + g.allow +
    ' ‖ 在册成员闸：裸→' + g.poolBare + ' / 带 payoff→' + g.poolPayoff + ' / allow→' + g.poolAllow + ' / 池外→' + g.poolOutsider +
    ' ‖ 死容量闸：noise=0→' + g.deadNoise0 + ' / allowDeadWidth→' + g.deadAllow + ' / noise=0.05→' + g.liveNoise + ' / 没传 noise→' + g.liveMissing +
    ' ‖ 训练入口死容量：dead→' + g.liveStartDead + ' / allow→' + g.liveStartAllow + ' / live→' + g.liveStartLive + ' / native→' + g.liveStartNative +
    ' ‖ SNAP_KEYS 覆盖归因字段 ' + snapKeys.length + ' 根（缺 ' + (missing.length ? missing.join(',') : '无') + '）' +
    ' ‖ 两处落盘共用 TRAIN_CONFIG ' + (psrc.match(/TRAIN_CONFIG/g) || []).length + ' 处 ‖ 解析后桌形入册 ' +
    (psrc.indexOf('arenaShapesResolved') >= 0 ? '✔' : '✘') + ' ‖ 记录层 `|| undefined` 吞值 ' + swallow + ' 处（必须 0）');
}

{
  /* T21（12-19 夜）：mine 过期扣罚必须看 3 回合窗口，而不是埋设瞬间快照。
   *   已知答案：①小桌无 incoming 不罚；②大桌窗口无 incoming 才罚；③大桌同回合有 incoming 不罚；
   *   ④真触发不罚；⑤重复埋设罚前一格。少一格都说明判据退回了旧口径。 */
  const mkDs21 = (alive) => [{ push: false, key: R.SK.MINE, alive: alive }, { push: false, key: R.SK.JI, alive: alive }];
  const aMine21 = { type: 'action', pid: 0, key: R.SK.MINE, outcome: 'ok', target: null };
  const aJi21 = { type: 'action', pid: 0, key: R.SK.JI, outcome: 'ok', target: null };
  const aGun21 = { type: 'action', pid: 1, key: R.SK.GUN, outcome: 'ok', target: 0 };
  const arm21 = { type: 'mineArm', pid: 0 };
  const trigger21 = { type: 'mine', pid: null, from: 0, kind: 'direct' };
  const expire21 = { type: 'mineExpire', pid: 0 };

  const s21a = [0, 0], r21a = applyMinePenalty({ R, ds: mkDs21(3), evs: [aMine21, arm21, expire21], seat: 0, minePen: 0.4, allowPosShape: true, shape: s21a });
  const s21b = [0, 0], r21b = applyMinePenalty({ R, ds: mkDs21(5), evs: [aMine21, arm21, expire21], seat: 0, minePen: 0.4, allowPosShape: true, shape: s21b });
  const s21c = [0, 0], r21c = applyMinePenalty({ R, ds: mkDs21(5), evs: [aGun21, aMine21, arm21, expire21], seat: 0, minePen: 0.4, allowPosShape: true, shape: s21c });
  const s21d = [0, 0], r21d = applyMinePenalty({ R, ds: mkDs21(5), evs: [aMine21, arm21, trigger21, expire21], seat: 0, minePen: 0.4, allowPosShape: true, shape: s21d });
  const s21e = [0, 0, 0], r21e = applyMinePenalty({ R, ds: mkDs21(5).concat({ push: false, key: R.SK.JI, alive: 5 }), evs: [aMine21, arm21, aJi21, aMine21, arm21, expire21], seat: 0, minePen: 0.4, allowPosShape: true, shape: s21e });

  ok(Math.abs(s21a[0]) < 1e-12 && r21a.expires === 0 &&
     Math.abs(s21b[0] + 0.3) < 1e-12 && r21b.expires === 1 &&
     Math.abs(s21c[0]) < 1e-12 && r21c.expires === 0 && r21c.armedWithArrival === 1 &&
     Math.abs(s21d[0]) < 1e-12 && r21d.expires === 0 &&
     Math.abs(s21e[0] + 0.4) < 1e-12 && r21e.overwrites === 1,
     'T21 mine 窗口账 ‖ 小桌无 incoming 不罚 ‖ 大桌无 incoming 罚 0.30 ‖ 同回合 incoming 不罚 ‖ 真触发不罚 ‖ 自覆盖罚前一格 ' +
     [s21a[0], s21b[0], s21c[0], s21d[0], s21e[0]].map((x) => x.toFixed(3)).join(' '));
}

{
  /* T22（12-22 傍晚）：purify 塑形与新规则对齐：ready 与 purgeSelf 可清清单同口径；奖励按总状态数 buffs，自增益不再扣分。
   *   已知答案：buffs=1→0.378、buffs=2→0.756、buffs>=2 封顶0.756；空净化−0.168；chains/vampHeal 可触发 ready；0值cooldown不算。 */
  const psA = purifyStateOf({ stickers: [1, 2], tauntPending: true, mineArmed: true, rodGuard: 2, baguaExtra: true, guardNext: true, vampire: true, vampHeal: 3, chains: [1, 2] });
  const psChain = purifyStateOf({ chains: [1] });
  const psVamp = purifyStateOf({ vampHeal: 2 });
  const psMine = purifyStateOf({ mineArmed: true });
  const psCd0 = purifyStateOf({ cooldown: { gun: 0 } });
  const pA = purifyPayoffOf({ buffs: 0 }, 0.42);
  const pB = purifyPayoffOf({ buffs: 1 }, 0.42);
  const pC = purifyPayoffOf({ buffs: 2 }, 0.42);
  const pD = purifyPayoffOf({ buffs: 3 }, 0.42);
  ok(psA.ready && psChain.ready && psVamp.ready && psMine.ready && !psCd0.ready &&
     Math.abs(pA.delta + 0.168) < 1e-12 && pA.hit === false &&
     Math.abs(pB.delta - 0.378) < 1e-12 && pB.hit === true &&
     Math.abs(pC.delta - 0.756) < 1e-12 && pC.hit === true &&
     Math.abs(pD.delta - 0.756) < 1e-12 && pD.hit === true,
     'T22 purify 账 ‖ buffs按总状态数(自增益不再扣) ‖ 封顶2单位 ‖ 空净化−0.4× ‖ chains/vampHeal/mine trigger ready ‖ cooldown0不算 ' +
     [pA.delta, pB.delta, pC.delta, pD.delta].map((x) => x.toFixed(3)).join(' '));
}

{
  /* T23（12-29 P0 修复）：锁住 ppo-worker 三处真实状态字段与 holo 奖励解耦：
   *   ① privCritic 不许读不存在的 q.mine（须读 q.mineArmed）；
   *   ② --unlock=firestorm 须读 q.fireWeakNow（不许读不存在的 q.armor 或错位的 q.lastSkill===ARMOR）；
   *   ③ --unlock=armor 不许读不存在的 me.guard/me.armor；
   *   ④ holo 正向 payoffW 与 holoPen 负罚解耦（holoPen=0 且 payoffW>0 时 holo 仍能吃到正奖且不扣罚）。 */
  const pwCode = readFileSync(join(import.meta.dirname, 'ppo-worker.mjs'), 'utf8').split('\n').filter((L) => {
    const s = L.trim();
    return s && !(s.startsWith('//') || s.startsWith('/*') || s.startsWith('*'));
  }).join('\n');
  const noBadMine = !/\bq\.mine\b/.test(pwCode) && pwCode.indexOf('q.mineArmed') >= 0;
  const noBadArmor = !/\bme\?\.(guard|armor)\b/.test(pwCode) && !/\bq\.armor\b/.test(pwCode);
  const fsUsesFireWeak = pwCode.indexOf('if (q.fireWeakNow) armorSticker = true;') >= 0;
  const holoDecoupled = pwCode.indexOf('if ((holoPen > 0 || effPayoffW > 0) && allowPosShape)') >= 0 &&
    pwCode.indexOf('} else if (holoPen > 0) {') >= 0;
  const ptCode = readFileSync(join(import.meta.dirname, 'ppo-train.mjs'), 'utf8');
  const dm = /CRITIC_PRIV_DIM\s*=\s*PRIV_CRITIC\s*\?\s*(\d+)\s*:\s*0/.exec(ptCode);
  const pm = /const priv12 = privCritic \? Float64Array\.from\(\[([\s\S]*?)\]\)/.exec(pwCode);
  const privTrainDim = dm ? Number(dm[1]) : -1;
  const privWorkerDim = pm ? pm[1].split('\n').map((s) => s.trim()).filter(Boolean).length : -1;
  const privSynced = privTrainDim === 18 && privWorkerDim === privTrainDim;
  ok(noBadMine && noBadArmor && fsUsesFireWeak && holoDecoupled && privSynced,
     'T23 ppo-worker P0/Critic 修复 ‖ priv 读 mineArmed=' + noBadMine +
     ' ‖ 无死字段 q.armor/me.guard=' + noBadArmor +
     ' ‖ unlock=firestorm 读 fireWeakNow=' + fsUsesFireWeak +
     ' ‖ holo 正奖与 holoPen 解耦=' + holoDecoupled +
     ' ‖ privCritic 维度同步=' + privTrainDim + '/' + privWorkerDim);
}

{
  /* T24（2027-01-02 修复回归）：
   *   ① ppo-worker reflect 分支覆盖 e.by === 'armor'（藤甲反伤兑现 + payHit 防 wastePen 误罚）；
   *   ② --pierceW 覆盖 card.pierce.reflect（剑破反弹）；
   *   ③ --isFix=1 行为测试：解耦 off-policy 截断 IS (π_old / μ) 与 PPO 信任域裁剪 (π_θ / π_old)，
   *      unlock 抬升的低概率动作在 Epoch 0 遇到负优势 A < 0 时不得被立即裁剪归零，且 ratio 越界仍须裁剪。 */
  const pwCode = readFileSync(join(import.meta.dirname, 'ppo-worker.mjs'), 'utf8');
  const hasArmorReflect = pwCode.indexOf("e.by === 'armor' && ds[ai].key === R.SK.ARMOR") >= 0;
  const hasPierceReflect = pwCode.indexOf('card.pierce.defense || card.pierce.reflect') >= 0;
  const pack24 = readPack2('docs/artifacts/MN-A6-U1S55.bak');
  const env24 = createRolloutEnv({ cfg: packInstallCfg(pack24).cfg, isFix: true });
  const pv24 = Float64Array.from(pack24.a);
  const rb24 = env24.runBatch({ pv: pv24, seed: 7, startSeq: 0, count: 4, temp: 0.5 });
  let st24 = null, pickIdx24 = -1, logPi24 = 0;
  for (const ep of rb24.episodes || []) {
    for (const s of ep.steps || []) {
      const a = tapeForward(s.tape, pv24, env24.ly);
      const t = tailOf(a.logits, s.tape.keys, 0.5);
      for (let i = 0; i < t.probs.length; i++) {
        if (t.probs[i] >= 1e-3 && t.probs[i] <= 0.15) {
          st24 = s; pickIdx24 = i; logPi24 = Math.log(t.probs[i]); break;
        }
      }
      if (st24) break;
    }
    if (st24) break;
  }
  /* 模拟 unlock 将稀有动作 (π_old ∈ [0.001, 0.15]) 抬升到 μ = min(0.5, 4*π_old)：Epoch 0 时 ratio = 1，但 π_old / μ = 0.25 << 1 - clipEps */
  const behLogPi24 = logPi24 + Math.log(4);
  const gNegUnclipped = env24.computeGradShard({
    pv: pv24, temp: 0.5, clipEps: 0.15, entW: 0, klCand: 0, anchorScale: 0, condW: 0, pairW: 0, logitL2: 0,
    items: [{ tape: st24.tape, idx: pickIdx24, oldLogPi: logPi24, behaviorLogPi: behLogPi24, explored: false, A: -1.0, condIdx: -1 }],
    anchors: [],
  });
  let gNorm1 = 0;
  for (let i = 0; i < gNegUnclipped.grad.length; i++) gNorm1 += gNegUnclipped.grad[i] * gNegUnclipped.grad[i];
  /* 对照：当 π_θ / π_old = exp(-0.5) ≈ 0.606 < 0.85 时，负优势必须被信任域裁剪 */
  const gNegClipped = env24.computeGradShard({
    pv: pv24, temp: 0.5, clipEps: 0.15, entW: 0, klCand: 0, anchorScale: 0, condW: 0, pairW: 0, logitL2: 0,
    items: [{ tape: st24.tape, idx: pickIdx24, oldLogPi: logPi24 + 0.5, behaviorLogPi: behLogPi24, explored: false, A: -1.0, condIdx: -1 }],
    anchors: [],
  });
  let gNorm2 = 0;
  for (let i = 0; i < gNegClipped.grad.length; i++) gNorm2 += gNegClipped.grad[i] * gNegClipped.grad[i];
  const isFixOk = gNegUnclipped.clipCnt === 0 && gNorm1 > 1e-12 && gNegClipped.clipCnt === 1 && gNorm2 === 0;
  ok(hasArmorReflect && hasPierceReflect && isFixOk,
     'T24 ppo-worker 2027-01-02 修复 ‖ armor反伤payoff=' + hasArmorReflect +
     ' ‖ pierceW含reflect=' + hasPierceReflect +
     ' ‖ isFix负优势Epoch0不误裁=' + isFixOk +
     ' (clip0=' + gNegUnclipped.clipCnt + ' norm0=' + Math.sqrt(gNorm1).toExponential(2) +
     ' clipDrift=' + gNegClipped.clipCnt + ' normDrift=' + Math.sqrt(gNorm2).toExponential(2) + ')');
}
console.log(fails.length ? '\n⛔ 自证未过 ' + fails.length + ' 条 ⇒ 结构不进下一环' : '\n⇒ ' + done + ' 条自证全过：2.0 原型可以进训练环');
process.exit(fails.length ? 8 : 0);
