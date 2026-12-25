/* ===== 冠军包 2.0 架构原型（研究分支专用，10-28 傍晚 · 千问）=====
 *
 * 为什么存在：§E815/§E817/§E819/§E819b 把 v7 那一层"单标量头 + 4 槽补零"量到头了 ——
 *   容量没压满（等效维数低于随机包）、组内排序买不到、种群开大之后当选面变成抽签。
 *   用户 10-28 的话：**"要选对新模型结构最好的优化器，不要跑回去优化 v7"** ⇒ 必须先把 2.0 的结构
 *   真的搭出来，优化器只在这些新结构上比。
 *
 * ⚑ **这一版是研究原型，不是产品装配**：`js/**` 一字未动（规则指纹因此不变）。
 *   接入方式是在**训练进程内**覆盖 `window.EpirusPolicy` 的几个入口（paramCount/makePolicy/
 *   forwardCands/chooseCandidates/pack/unpack/checkPack/mutatePolicy/crossover），
 *   于是 `EpirusTrainer.scoreMemberN` 那套"发局 / 座位轮转 / playoff / 名人堂"**全部原样单源复用**
 *   —— 本仓的老病是"两份同构算术必漂移"，所以宁可覆盖入口，也不另写一台评估器。
 *
 * 三条结构决定（对应主文档 §三 的 A/B/C）：
 *   (A) **席位 = 集合，不是槽位**：每个存活玩家过**同一个** seat encoder，再按 mean+max 池化
 *       ⇒ 人数从 2 到 10 都是同一段权重（v7 是 4 个固定槽 + 补零，换桌形靠的是槽序而不是语义）。
 *   (B) **动作 = 独立编码器**（v7 把动作段与状态段拼在同一个隐层行里 ⇒ 动作与状态没有各自的深度）。
 *   (C) **输出两头**：逐候选打分头（只管组内排序）+ 一个**不参与组内排序**的 `Q(s)` 头
 *       （§E819b 的教训：整局结果与组内判别力在六枚包上互相分不开，得让两头各自有去处）。
 *
 * ⚠ 与 v7 的**可比性条款**（引用这批产物必带）：
 *   ① 候选集仍由引擎的 `P.candidatesFor` 给（口径同源，改结构不改"有哪些手可选"）；
 *   ② 采样仍是 v7 那套**两级 softmax**（先技能层、再该技能内部），`temp` 语义不变；
 *   ③ 适应度/playoff 仍走 `T.scoreMemberN`/`T.evalN` ⇒ `1st%`/`top2%` 与 §E818 五臂同尺可比；
 *   ④ **评估次数**是预算，不是墙钟 —— 2.0 的前向比 v7 贵，同 evals 下更慢，横比只比 evals。
 */
import { readFileSync } from 'node:fs';
import { scene as obs3Scene, candOf as obs3CandOf, isAblated, dims as obs3Dims, seqLayout as obs3SeqLayout } from './obs3.mjs';

/* ---- 特征切片（一律从 `P.features` 切，不自己重算）----
 * FEAT_S 213 = base(63) ‖ 对手槽 4×10 ‖ 历史(我 4 + 对手 4×4) ‖ T 5×4 ‖ B 5×14
 * 这些偏移由 **selfTest** 核对（引擎加块时长度会变 ⇒ 自检必须当场红，而不是静默切错）。 */
const BASE = 63, OPP_BLK = 10, OPP_SLOTS = 4, HIST_ME = 4, T_BLK = 4, B_BLK = 14, PLAYER_SLOTS = 5;
const OFF_OPP = BASE;                                   // 对手 10 维块起点
const OFF_T = BASE + OPP_SLOTS * OPP_BLK + HIST_ME + OPP_SLOTS * 4;   // = 123
const OFF_B = OFF_T + PLAYER_SLOTS * T_BLK;             // = 143
const SEAT_DIM = OPP_BLK + T_BLK + B_BLK + 1;           // +1 = isSelf 标记 ⇒ 29

/* obs3/obs3b 输入面的宽度（与 `tools/proto2/obs3.mjs` 同源；双面并存——容器 dims.input 是版本字段）
 *   obs3  = 22 公开 + 5 关系 + 1 isSelf ‖ 全局 5 + 私有 2 + 序列 48 + 全场合计 1（在册 208 维，旧包逐字走它）
 *   obs3b = 81 公开（14 状态 + 30 lastSkill 身份 + 1 none + 3 目标 + 30 键 bag + 3 目标 bag）+ 5 + 1
 *           ‖ 全局 5 + 私有 2 + 序列 168（32 Q.seq + 120 Q.id + 16 Q.out）+ 全场合计 1（505 维）*/
const SEAT3 = 22 + 5 + 1, SELF3_EXTRA = 5 + 2 + 48 + 1;
const SEAT3B = 81 + 5 + 1, SELF3B_EXTRA = 5 + 2 + 78 + 1;   /* obs3b 序列 78 = 32 Q.seq + 30 Q.bag + 16 Q.out */
const SEAT3C = 89 + 5 + 1;   /* obs3c：obs3b 81 + 风格摘要 11（3 聚合 + 8 防御有效位；DS · 11-02 晚） */
const CAND3_BASE = 30;                      /* obs3 候选侧基础段（代 2 删掉恒零的 `tgt.none`）*/
const isO3Input = (s) => s === 'obs3' || s === 'obs3b' || s === 'obs3c' || s === 'obs4' || s === 'obs5' || s === 'obs6';   /* obs6 = 3回合精确对手记忆+自注意/交叉注意（11-14） */
/* 初始化尺度**只允许一处定义**：`make` 与"相对变异"都要读它，两边各写一个数就会静默错位（10-29 加）。 */
const INIT_SCALE = 0.25;
/* ===== 结构代 `gen`（10-30 下午换代）=====
 * **代 1**（10-28~10-30 的全部臂）：`encode()` 的权重下标是 `j*inDim + i`，**没加段偏移**
 *   ⇒ 除第一段（seatEnc，段偏移本来是 0）之外，每一层都从参数向量**开头**取权重；声明在各自段里的
 *   权重大半从不被读。实测（原件 `scratch/qoder-1030-probe8.mjs` / `probe9.mjs`）：S1o 声明 5650，
 *   任何前向都不读 **2688（47.6%）**；把 2688 格全灌 999 ⇒ 输出逐位不变，动 `p[100]` ⇒ 变。
 *   后果不是"AI 坏了"（它照样能打赢），而是**段表 ≠ 功能层**：段感知变异、`mutOnly`、段级交叉、
 *   `fanIn` 定标、`paramCount`、容量臂（hid2 24→48 加的是 1120 个不读的下标）解释的都是段表，不是那张网络。
 * **代 2**（本文件现在的实现）：每层权重从 `seg.off + j*inDim + i` 读 ⇒ 段表就是功能层；
 *   同时观测面换代（obs3 代 2：208 维、`shrink` 维、池化只算对手 + 自己单列 `h_self`）。
 * ⚑ **代 1 不提供运行时开关**：它的输入面维度、池化口径、段偏移都和代 2 不同形，"只切偏移"会造出
 *   一个既不是代 1 也不是代 2 的第三种对象——那正是这仓反复栽的"半旧口径"陷阱。
 *   要复算代 1 的读数：`git checkout f996c2a3`（代 1 冻结点，10-30 13:30 交班那一笔）用当时那份尺跑。
 *   本代只做一件事：**拒读**代 1 的包，绝不静默按新网络解释旧权重。 */
/* ⚑ **代 2（v:91）已在 Stage B 退役**：代 3 删掉了 qHead 那 33 个参数 ⇒ 段表与旧容器不同形，
 *   再留一个"gen=2 也能写"的口子，写出来的 v:91 就同时指两种网络（正是版本门要挡的那件事）。
 *   读侧同理：只认 gen 3。旧包（8026 条）在这里**响亮拒读**，跨代搬运由调用方显式做（见 supfit-gd 的 ⚑ 跨代搬运）。 */
const GEN_LATEST = 3;        /* 代 3 = v:92：键层按决策键分组（keySplit）+ 无价值头 */
const GEN_FROZEN_COMMIT = 'f996c2a3';
const V_FOR_GEN = { 1: 90, 2: 91, 3: 92 };   /* 1/2 只留着把"旧代"翻译成 v 写给报错看，没有任何路径再写它们 */
export { V_FOR_GEN };
/** 包里的结构代；代 1 的产物没有 `dims.gen` ⇒ 缺省认成 1 */
export function genOf(o) {
  const g = o && o.dims && o.dims.gen;
  if (g == null || g === '') return 1;
  return Number(g);
}
/** CLI 装载入口：从解开的包算出该装哪一代，并把时代交回给调用方去打印。
 * 旧代直接抛——不是"读不出就算了"，而是**有人正拿旧包在新尺上求平均**，那种读数会一路绿着骗人。 */
export function packInstallCfg(raw, extra) {
  if (!raw || typeof raw !== 'object') throw new Error('packInstallCfg: 包是空的');
  const gen = genOf(raw);
  if (!raw.dims && (typeof raw.v !== 'number' || raw.v < 90)) {
    throw new Error('这不是 2.0 容器（v=' + raw.v + ' ⇒ ' + (raw.v === 7 ? 'v7 那套"单标量头 + 4 槽补零"的包，浏览器与尺都另有通路' : '认不出的容器') +
      '）。2.0 的容器形状：v:92 + dims{input, gen:3, dof}。');
  }
  if (gen !== GEN_LATEST) {
    throw new Error('packInstallCfg: 这是**代 ' + gen + '** 的产物（v=' + raw.v + '，dims.gen=' + (raw.dims && raw.dims.gen) + '），' +
      '当前尺只实现代 ' + GEN_LATEST + '（段表里没有 qHead ⇒ 与代 2 的 8026 条不同形）⇒ 不许装载。' +
      '要复算代 1/代 2 的读数：`git checkout ' + GEN_FROZEN_COMMIT + '` 或删 qHead 前那一笔，用当时那份尺跑（原件在 scratch/arms/，未入库）。');
  }
  if (raw.v !== V_FOR_GEN[gen]) throw new Error('packInstallCfg: v=' + raw.v + ' 与 dims.gen=' + gen + ' 不自洽（该是 v=' + V_FOR_GEN[gen] + '）');
  const cfg = Object.assign({ mutMode: 'seg' }, raw.dims || {}, { gen }, extra || {});
  if (raw.dims && raw.dims.input && !isO3Input(raw.dims.input)) {
    throw new Error('packInstallCfg: dims.input=' + raw.dims.input + ' 认不出（认 obs3 | obs3b | obs3c | obs4 | obs5 | obs6）');
  }
  return { cfg, gen, era: '代 ' + gen + '（段偏移修正 + ' + ((raw.dims && raw.dims.input) || 'obs3') + ' 观测面）' };
}
/** CLI 侧的装载：解析 `.bak`、按代闸拦下旧产物、失败就响亮退出。
 *  `.bak` 是 JS 壳（`window.X_META = {...}; window.X = {...};`），所以"从第一个 `{` 起正则截尾"那种写法
 *    会把 META 那段当成容器 ⇒ 报出 "JSON at position 681" 这种指错方向的话（10-30 实测起点包就是 v7 壳）。
 *  ⚠ **12-01 改：叠多块载荷的文件一律响亮拒绝。** 原来这里"只认最后一个赋值"，而 `champion-map/pack-id.mjs`
 *    的 `packArr` 与 `tools/audit-lib.mjs` 的 `loadChamp` 取的是**第一个** ⇒ 同一个 id 在两条链上读成两枚不同的网。
 *    实锤：`docs/artifacts/TK-FIELD-H2.bak` 叠了两块（第一块 `ccfde311b6c183ae` = `TK-PROTO-F80-A0` 本体，
 *    第二块 `29931722587380ab` = 手工拼进去的 HYBRID2），于是 `pool-skill-report`/`arena-eval`/bundle 全读第一块，
 *    而 `pool-synergy-meter`/`champion-gate`/`selftest3` 读第二块 —— 11-26 起六天没人发现（病案见
 *    `docs/METHODOLOGY.md` §154）。不猜哪一块是"真身"，改判"有歧义就不许跑"。 */
export function readPack2(src) {
  if (typeof src !== 'string') return src;
  const txt = readFileSync(src, 'utf8');
  const key = 'EPIRUS_CHAMPION_3P';
  const hits = [];
  for (let i = txt.indexOf(key); i >= 0; i = txt.indexOf(key, i + 1)) {
    if (txt.slice(i + key.length, i + key.length + 5).indexOf('_META') === 0) continue;    /* 跳过 META 赋值 */
    if (!/^\s*=/.test(txt.slice(i + key.length, i + key.length + 5))) continue;            /* 只认赋值，不认引用 */
    hits.push(i);
  }
  if (hits.length === 0) throw new Error(src + ' 里没有 `' + key + ' = {…}` 赋值 ⇒ **不是 2.0 容器**（v7 的包也是 .bak，但它是 `window.EPIRUS_CHAMPION_3P=[…]` 那种形状）');
  if (hits.length > 1) {
    throw new Error(src + ' 里有 **' + hits.length + '** 个 `' + key + ' =` 赋值（字符偏移 ' + hits.join(' / ') + '）' +
      ' ⇒ 一枚包不许两个身份：`packArr`/`loadChamp` 取第一块、本函数从前取最后一块，同一 id 会被读成两枚不同的网。' +
      ' 修法：先定哪一块是这枚包，另存成单载荷文件（旧块按 AGENTS §24 挪去仓外留证），再来跑。');
  }
  const at = hits[0];
  const ob = txt.indexOf('{', at);
  if (ob < 0) throw new Error(src + ' 的容器赋值后面没有对象');
  let depth = 0, end = -1, inStr = false, esc = false;
  for (let i = ob; i < txt.length; i++) {
    const ch = txt[i];
    if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) { end = i; break; } }
  }
  if (end < 0) throw new Error(src + ' 的容器对象花括号没配平');
  return JSON.parse(txt.slice(ob, end + 1));
}
export function packCfgExit(raw, tag) {
  let r;
  try { r = packInstallCfg(raw); } catch (e) {
    console.error('⛔ ' + (tag || '包') + '：' + (e && e.message || e));
    process.exit(2);
  }
  return r;
}

function normMeta(d, ctxDim) {
  if (!d.norm) return { norm: null, error: null };
  const n = d.norm;
  if (!Array.isArray(n.mean) || !Array.isArray(n.std) || n.mean.length !== ctxDim || n.std.length !== ctxDim) {
    return { norm: null, error: 'norm 长度不符：mean/std 都必须是 ' + ctxDim + ' 维' };
  }
  for (let i = 0; i < ctxDim; i++) {
    if (typeof n.mean[i] !== 'number' || !Number.isFinite(n.mean[i])) {
      return { norm: null, error: 'norm.mean[' + i + '] 不是有限数值' };
    }
    if (typeof n.std[i] !== 'number' || !Number.isFinite(n.std[i]) || n.std[i] <= 0) {
      return { norm: null, error: 'norm.std[' + i + '] 不是正有限数值' };
    }
  }
  return { norm: { mean: n.mean.slice(), std: n.std.slice() }, error: null };
}

export function layout(opts) {
  const o = opts || {};
  const gen = o.gen == null ? GEN_LATEST : Number(o.gen);
  /* ⚑ Stage A（10-31 夜）· 键内自由度上提到键层：`keySplit` ⇒ 两级 softmax 的**键层按决策键分组**。
   *   「蓄能」在候选表里本来就是两枚同键不同珠（policy.js:680 的 bead='elec'/'boom'）。旧口径下键层取
   *   bestOf ⇒ **任何键级目标/门/审计都看不见珠种**，包只能继承起点的抽签（今晚实测：OB3S 起点键级蒸馏
   *   576 次蓄成爆珠 ⇒ 开火窗 0.2%、净分 −21.6%）。拆成 charge#elec / charge#boom 之后珠种进入"选哪个动作"这一层。
   *   三条硬规矩（Stage A 时写的，其中①已被 Stage B 改掉）：① 代 2 默认 0 ⇒ 现役包逐位不变〔代 2 已退役，见上〕；
   *   ② **不加观测维、不动参数量**（C.cand 里本来就有 beadIsElec/beadIsBoom）；③ 段表不变 ⇒ 变异/蒸馏/冻结的账全部照旧。
   *   ⚑ 代 3 唯一 ⇒ `keySplit` 缺省开（与在册的代 3 产物一致），并且**无条件写进 dims**：
   *     旧写法"只在非零时写"是为了让代 2 容器逐位不变；现在代 2 没了，留着就等于"读回来的默认可能与写出去的不同"。 */
  const keySplit = (o.keySplit == null) ? 1 : (Number(o.keySplit) > 0 ? 1 : 0);
  if (gen !== GEN_LATEST) throw new Error('layout: 只实现代 ' + GEN_LATEST + '（收到 gen=' + gen + '）；代 1 请 checkout ' + GEN_FROZEN_COMMIT + ' 跑旧尺、代 2 请 checkout 删 qHead 前那一笔，不要在这里装半旧档');
  const input = o.input === 'obs3' || o.input === 'obs3b' || o.input === 'obs3c' || o.input === 'obs4' || o.input === 'obs5' || o.input === 'obs6' ? o.input : 'v7';
  const isO3 = isO3Input(input);
  const skills = Math.max(1, Number(o.skills) || 27);
  const is4 = input === 'obs4';   /* obs4：固定 8 槽 + 正交席位块 + 无池化（11-10 深夜 ZCode） */
  const is5 = input === 'obs5';   /* obs5：注意力聚合（seatIn/selfDim 与 obs4 同族；seg 多 attn/pma 两段） */
  const is6 = input === 'obs6';   /* obs6：3回合精确对手记忆 + self/cross attention + skillHead + tBilin（11-14） */
  const seatH = Math.max(1, Number(o.seatH) || 16);
  const actH = Math.max(1, Number(o.actH) || (is6 ? 12 : 8));
  const hid = Math.max(1, Number(o.hid) || 32);
  const hid2 = Math.max(1, Number(o.hid2) || 24);
  const seatIn = is6 ? (51 + 2 * skills) : (is4 || is5) ? 35 : input === 'obs3' ? SEAT3 : input === 'obs3c' ? SEAT3C : input === 'obs3b' ? SEAT3B : SEAT_DIM;
  const actIn = isO3 ? (CAND3_BASE + skills) : 22;
  const selfDim = is6 ? (56 + 2 * skills) : (is4 || is5) ? 60 : input === 'obs3' ? SELF3_EXTRA : (input === 'obs3b' || input === 'obs3c') ? SELF3B_EXTRA : BASE + 3;   // obs6：56+2S ‖ obs4/obs5：60 ‖ obs3/3b/3c
  /* 池化段的拼接项：obs3 档是 **h_self ‖ mean(对手) ‖ max(对手)**（三块），v7 档是 mean ‖ max（两块，
   *   因为 base(63) 本来就把自己的资源/冷却/架势写全了，再拼一份 h_self 就是同一事实写两遍）。
   * ⚑ 两档都**不把你自己算进池化**——旧代码把 `sc.seats`（含 isSelf 那一席）一起平均，于是
   *   ① 与设计文档 L1.5 的 `mean_{i≠self}` 不符，② 与离线平面向量 `obs3.encode` 的 `pool.mean.*`（只算对手）
   *   不是同一个量 ⇒ 离线路尺（dimgate/fit2/rankfit）关于"哪一列值多少"的账，跟训练时真吃的那一列对不上。
   *   obs3 档的 xin 里原本没有任何"自己"的席位列（只有 g/priv/seq/sums），所以直接排除会把你弄丢 ⇒ 补 h_self。 */
  const poolN = is6 ? 3 : is4 ? 8 : is5 ? 4 : isO3 ? 3 : 2;   /* obs6：cross(2*seatH)+oppMax(seatH)=3 ‖ obs4：8槽 ‖ obs5：4 PMA seed */
  const ctxDim = is6 ? (hid + 3 * seatH) : (selfDim + poolN * seatH);
  /* ⚠ 10-28 18:4x 自己抓到的布局 bug（字节对账逼出来的，不是看代码看出的）：
   *   原先写的是 `ctxDim + actH + seatH`，而真正喂进逐候选层的只有 **[hctx(hid) ‖ ae(actH) ‖ te(seatH)]**
   *   ⇒ 每单位多出 `selfDim + 2*seatH - hid` 列**恒零输入的死权重**（S1 默认档 = 66×24 ≈ 1584 个参数白占白算）。
   *   旧版每候选新建数组 ⇒ 尾部天然为 0，看不出来；改成复用缓冲后残留值让两次结果不一致，才把它照出来。
   *   ⇒ 宽度一律**由实际拼接项算**，并在 selftest 里加一条"尾列必须有牙"的构造对照（T8）。 */
  const candIn = hid + actH + ((isO3 || is4) ? 2 * seatH : seatH);   // obs4/obs5/obs6：两目标槽同 obs3 族
  if (is6 && (Number(o.inter) > 0 || Number(o.tinter) > 0 || Number(o.keyHead) > 0)) {
    throw new Error('layout: obs6 已内置 skillHead 与 tBilin，不许叠加 inter/tinter/keyHead');
  }
  const interK = (!is6 && isO3) ? Math.max(0, Math.floor(Number(o.inter) || 0)) : 0;
  if (Number(o.inter) > 0 && !isO3) throw new Error('layout: inter 只接 obs3/obs3b 输入面（input=' + input + '）；v7 面是老路，不许加分支');
  const interStride = actH + hid + 2;                    // 每通道：u(actH) ‖ v(hid) ‖ g ‖ b
  const keyHeadOn = (!is6 && isO3) ? (Number(o.keyHead) > 0 ? 1 : 0) : 0;
  if (Number(o.keyHead) > 0 && !isO3) throw new Error('layout: keyHead 只接 obs3/obs3b 输入面');
  const tinterK = (!is6 && isO3) ? Math.max(0, Math.floor(Number(o.tinter) || 0)) : 0;
  if (Number(o.tinter) > 0 && !isO3) throw new Error('layout: tinter 只接 obs3/obs3b 输入面（input=' + input + '）');
  const tinterStride = actH + seatH + 2;                 // 每通道：u(actH) ‖ w(seatH) ‖ g ‖ b
  const FFH = 2 * seatH;
  /* 11-16 凌晨（ZCode，obs6.5 第一刀）：modeBias = 每模式技能加性偏置（skills × 模式数）——
   *   实验动机：SHPL 长桌专项蒸馏的链行为**跨模式泛化**（multi ring 也 19.6%）⇒ 网络没有模式门，
   *   强度梯度与链行为共用同一个 argmax。modeBias 给每个模式自己的偏好向量（零初始化 = 老包逐位不变）。
   *   dims.modeBias=1 + dims.modeKeys=[…]（冻结序，评分时 state.modeKey 查下标）。 */
  const modeBiasOn = is6 && Number(o.modeBias || 0) > 0 && Array.isArray(o.modeKeys) && o.modeKeys.length > 0;
  if (Number(o.modeBias || 0) > 0 && !is6) throw new Error('layout: modeBias 只接 obs6 输入面（input=' + input + '）');
  if (Number(o.modeBias || 0) > 0 && (!Array.isArray(o.modeKeys) || !o.modeKeys.length)) throw new Error('layout: modeBias 需要 dims.modeKeys=[…]（模式冻结序）');
  /* 11-29（obs6.5 第二刀）：tacBias = skills × 6 通用规则上下文交互偏置（零初始化 = 老包偏移逐位不变）。 */
  const tacBiasOn = is6 && Number(o.tacBias || 0) > 0;
  if (Number(o.tacBias || 0) > 0 && !is6) throw new Error('layout: tacBias 只接 obs6 输入面（input=' + input + '）');
  const seqOutV2 = Number(o.seqOutV2 || 0) > 0 ? 1 : 0;
  const bagFix = Number(o.bagFix || 0) > 0 ? 1 : 0;
  const seg = is6 ? [
    { name: 'selfEnc', off: 0, len: hid * selfDim + hid },
    { name: 'seatEnc', off: 0, len: seatH * seatIn + seatH },
    { name: 'attnQ', off: 0, len: seatH * seatH + seatH },
    { name: 'attnK', off: 0, len: seatH * seatH + seatH },
    { name: 'attnV', off: 0, len: seatH * seatH + seatH },
    { name: 'attnO', off: 0, len: seatH * seatH + seatH },
    { name: 'rff1', off: 0, len: FFH * seatH + FFH },
    { name: 'rff2', off: 0, len: seatH * FFH + seatH },
    { name: 'xattnQ', off: 0, len: FFH * hid + FFH },
    { name: 'xattnK', off: 0, len: FFH * seatH + FFH },
    { name: 'xattnV', off: 0, len: FFH * seatH + FFH },
    { name: 'actEnc', off: 0, len: actH * actIn + actH },
    { name: 'ctx', off: 0, len: hid * ctxDim + hid },
    { name: 'skillHead', off: 0, len: skills * hid + skills },
    { name: 'tBilin', off: 0, len: 2 * seatH * actH },
    { name: 'cand', off: 0, len: hid2 * candIn + hid2 },
    { name: 'policyHead', off: 0, len: hid2 + 1 },
  ] : [
    { name: 'seatEnc', off: 0, len: seatH * seatIn + seatH },
    /* obs5（11-10 ZCode）：attn = Wq|bq|Wk|bk|Wv|bv（各 H*H+H）；pma = Wq2|bq2|seeds(4*H）。注意这两个块的
     *   内部序与偏移算术必须与 policy2.layoutOfPack / pg-lib.layoutOf 逐字同源，不一致由 parity 当场红。 */
    ...(is5 ? [
      { name: 'attn', off: 0, len: 3 * (seatH * seatH + seatH) },
      { name: 'pma', off: 0, len: (seatH * seatH + seatH) + 4 * seatH },
    ] : []),
    { name: 'actEnc', off: 0, len: actH * actIn + actH },
    { name: 'ctx', off: 0, len: hid * ctxDim + hid },
    { name: 'cand', off: 0, len: hid2 * candIn + hid2 },
    { name: 'policyHead', off: 0, len: hid2 + 1 },
  ];
  if (interK > 0) seg.push({ name: 'inter', off: 0, len: interK * interStride });
  if (tinterK > 0) seg.push({ name: 'tinter', off: 0, len: tinterK * tinterStride });
  if (keyHeadOn) seg.push({ name: 'keyHead', off: 0, len: skills * (hid + 1) });
  if (modeBiasOn) seg.push({ name: 'modeBias', off: 0, len: skills * o.modeKeys.length });
  if (tacBiasOn) seg.push({ name: 'tacBias', off: 0, len: skills * 6 });
  let off = 0;
  for (const s of seg) { s.off = off; off += s.len; }
  /* E1（DS · 11-02 晚，用户裁「输入标准化」）：ctx 输入的逐维标准化统计量（由固定语料离线算，随包存取）
   *   ⇒ 训练/推理用同一份 mean/std，旧包没有 norm 字段 ⇒ 逐位不变。 */
  const nm = normMeta(o, ctxDim);
  if (nm.error) throw new Error(nm.error);
  const norm = nm.norm;
  return {
    arch: isO3 ? 'S1o' : 'S1', input, gen, skills, seatIn, actIn, initScale: INIT_SCALE, norm,
    poolN,
    seatH, actH, hid, hid2, selfDim, ctxDim, candIn, interK, interStride, tinterK, tinterStride, keyHeadOn, seg, n: off, keySplit,
    /* 11-16：modeBias 元数据（训练/评分按 modeKeys 查下标；pg-lib layoutOf 从这里透传） */
    modeBiasOn, modeKeys: modeBiasOn ? o.modeKeys.slice() : null,
    modeIdx: modeBiasOn ? Object.fromEntries(o.modeKeys.map((k, i) => [k, i])) : null,
    tacBiasOn: tacBiasOn ? 1 : 0, tacK: tacBiasOn ? 6 : 0, seqOutV2, bagFix,
    /* 每段的"扇入"—— 段感知变异要用它给 σ 定标（扇入越大、同样 σ 造成的输出扰动越大） */
    fanIn: {
      selfEnc: selfDim, seatEnc: seatIn,
      attnQ: seatH, attnK: seatH, attnV: seatH, attnO: seatH,
      rff1: seatH, rff2: FFH, xattnQ: hid, xattnK: seatH, xattnV: seatH,
      actEnc: actIn, ctx: ctxDim, skillHead: hid, tBilin: actH,
      cand: candIn, policyHead: hid2, inter: hid, tinter: seatH, keyHead: hid, attn: seatH, pma: seatH,
      modeBias: 1, tacBias: 1,
    },
  };
}

export function paramCount(L) { return L.n; }

export function make(L, rng, scale) {
  const p = new Float64Array(L.n);
  const r = rng || Math.random;
  const gauss = () => { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const sc = scale || L.initScale || INIT_SCALE;
  /* DS 11-04（结构假设）：给**候选项编码段**单独放大初始化 ⇒ 在 0.25 下让"候选差异"先于"上下文偏置"出现。
   * 默认 1 = 历史臂逐字不动。仅影响 actEnc 段（其余段仍 1/√fanIn）。 */
  const ACT_K = Math.max(0.01, Number(L.initActK || 1) || 1);
  for (const s of L.seg) {
    /* modeBias / tacBias 按设计必须零初始化（Float64Array 默认全 0），否则 fanIn=1 ⇒ σ=0.25 会比主体输出大 15× */
    if (s.name === 'modeBias' || s.name === 'tacBias') continue;
    const fan = L.fanIn[s.name];
    /* He-ish 定标：按 1/sqrt(fanIn) 而非全局同 σ ⇒ 各段初始输出尺度可比
     * （这也是"段感知"优化的前提：flat 变异在 5,000 维混结构上会让大扇入段 dominating）。 */
    const k = (sc / Math.sqrt(Math.max(1, fan))) * ((s.name === 'actEnc' || s.name === 'cand' || s.name === 'inter' || s.name === 'tinter') ? ACT_K : 1);
    for (let i = s.off; i < s.off + s.len; i++) p[i] = gauss() * k;
  }
  return p;
}

/* ---- 装配：把 2.0 装进一个已经建好沙箱的进程 ---- */
export function install(W, opts) {
  const P = W.EpirusPolicy, S = W.EpirusState, R = W.EpirusRules;
  if (!P || !P.features) throw new Error('install: 沙箱里没有 EpirusPolicy.features');
  /* 技能身份 one-hot 的宽度**由引擎给**（不让调用方手填 ⇒ 卡表变了自动跟着变，也不许两边写两个数） */
  const o2 = Object.assign({}, opts || {});
  if (!o2.skills) o2.skills = (R.skills && R.skills.length) || 27;
  const L = layout(o2);
  /* 决策键的**唯一实现**（两条前向尾 + wantTape 的 keys 全走这里 ⇒ 工具读 tape.keys 就不会长出第二份口径） */
  const CHARGE_KEY = (W.EpirusRules && W.EpirusRules.SK && W.EpirusRules.SK.CHARGE) || 'charge';
  const DK = (c) => (c && L.keySplit && c.key === CHARGE_KEY && c.bead) ? (c.key + '#' + c.bead) : (c ? c.key : null);
  /* 序列区的块归属从 MANIFEST 拿（10-31：从前这里按硬编码偏移切 `i<32/[32,48)`，obs3 交错发射 ⇒ 切错段）。
   *   布局不自洽就当场抛，不许静默切错 —— 切错的消融读数比没有读数更坏。 */
  if (isO3Input(L.input)) L.seqBlocks = obs3SeqLayout(R, L.input);
  const OPT = { mutMode: String((opts && opts.mutMode) || 'seg'), temp: 0.6, mutRel: Number(opts && opts.mutRel) > 0 ? 1 : 0,
    seatL2: Math.max(0, Number(opts && opts.seatL2) || 0),
    /* `mutOnly=<段名,段名>`（10-29 P2）：只在这几段上变异/交叉，其余**逐字保持不变**。 */
    mutOnly: (function (v) {
      if (v == null || v === '') return null;
      const a = Array.isArray(v) ? v.map(String) : String(v).split(/[,+]/).map((x) => x.trim()).filter(Boolean);
      return a.length ? a : null;
    })(opts && opts.mutOnly) };
  const CNT = { forwards: 0, cands: 0 };   // 吞吐记账（见 forwardCands 那条注释）
  const rngRef = { r: Math.random };
  const gauss = () => { let u = 0, v = 0; while (u === 0) u = rngRef.r(); while (v === 0) v = rngRef.r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  const relu = (x) => x > 0 ? x : 0;

  /* 席位向量：slot 0 = 自己（10 维对手块位置填 0 + isSelf=1），1..4 = 对手 */
  function seatVecs(state, pid, fs) {
    const out = [];
    const slotPids = P.oppSlots(state, pid);
    for (let i = 0; i < PLAYER_SLOTS; i++) {
      const qid = i === 0 ? pid : slotPids[i - 1];
      if (qid == null || state.p[qid].hp <= 0) continue;      // ⭐ 死席**不进集合**（v7 是补零进向量）
      const v = new Float64Array(SEAT_DIM);
      let k = 0;
      if (i !== 0) for (let j = 0; j < OPP_BLK; j++) v[k++] = fs[OFF_OPP + (i - 1) * OPP_BLK + j];
      else k += OPP_BLK;                                       // 自己的"对手块"留空 ⇒ 靠 isSelf 区分
      for (let j = 0; j < T_BLK; j++) v[k++] = fs[OFF_T + i * T_BLK + j];
      for (let j = 0; j < B_BLK; j++) v[k++] = fs[OFF_B + i * B_BLK + j];
      v[k] = i === 0 ? 1 : 0;
      out.push({ slot: i, pid: qid, v: v });
    }
    return out;
  }

  /* 写进调用方给的缓冲（**逐条与旧版同序同加法** ⇒ 输出必须逐位相同；这条由 `--targetGames` 前后对账验）
   * 为什么要省掉分配：一次决策要打分 40–80 个候选，旧版每个候选新建 3 个 Float64Array ⇒
   *   一局几百次决策 × 每臂两千局 = 纯垃圾回收。吞吐那一格的第一个便宜项就在这里。
   * ⚑ `wOff` = 本层权重块的起点 = **该段的段偏移**。代 1 的原始版本这里是 `j*inDim`（漏加段偏移）⇒
   *   除第一段外每层都从向量开头读权重，段表里的权重区大半没人读（实测 47.6% 永不参与前向）。
   *   偏移按"每次决策取一次"读 `L.seg` ⇒ 自检腿可以当场改段偏移来验这条尺有没有牙。 */
  function encode(p, x, inDim, outDim, wOff, biasOff, out) {
    for (let j = 0; j < outDim; j++) {
      let s = p[biasOff + j];
      const base = wOff + j * inDim;
      for (let i = 0; i < inDim; i++) s += p[base + i] * x[i];
      out[j] = s > 0 ? s : 0;   // ReLU
    }
    return out;
  }
  /* 每层的权重起点（=段起点）与 bias 起点（代 1 只有 bias 加了偏移，所以 bias 一直是对的） */
  function segOff(nm) { const s = L.seg.find((x) => x.name === nm); if (!s) throw new Error('segOff: 段名 `' + nm + '` 不在段表里 ⇒ 不许静默按 0 读'); return s.off; }

  /* 每次决策复用的缓冲（省分配；不改任何算术顺序） */
  const BUF = {
    seat: new Float64Array(L.seatH),
    mean: new Float64Array(L.seatH),
    mx: new Float64Array(L.seatH),
    self: new Float64Array(L.selfDim),
    xin: new Float64Array(L.ctxDim),
    hctx: new Float64Array(L.hid),
    af: new Float64Array(22),
    ae: new Float64Array(L.actH),
    ci: new Float64Array(L.candIn),
    hc: new Float64Array(L.hid2),
    zeroSeat: new Float64Array(L.seatH),
  };

  /* 逐候选打分；返回 {probs, argmax, cand, logits}（Q(s) 头已于代 3 删除 ⇒ 段表里不存在没人读的参数） */
  function forwardV7(state, pid, cands, params, opts2) {
    /* §E822 吞吐记账：横比的货币应该是**决策数与候选打分次数**，不是"局数"——
     *   赢面越高的包局越长（实测同 2000 局，GA 臂墙钟是 CEM 的 30 倍），只报局数会把"变强"读成"变慢"。 */
    CNT.forwards++; CNT.cands += cands.length;
    const fs = P.features(state, pid, P.FEAT_S);
    const seats = seatVecs(state, pid, fs);
    const seatBias = L.seg[0].off + L.seatH * SEAT_DIM;
    const actBias = L.seg[1].off + L.actH * 22;
    const ctxBias = L.seg[2].off + L.hid * L.ctxDim;
    const candBias = L.seg[3].off + L.hid2 * L.candIn;
    const headOff = L.seg[4].off;
    /* 权重起点每次决策取一次（不在逐候选循环里查段表） */
    const WS = segOff('seatEnc'), WA = segOff('actEnc'), WC = segOff('ctx'), WK = segOff('cand');

    /* (A) 席位各自过**同一个** encoder ⇒ 池化（mean + max）—— 与顺序无关。
     *     ⚑ 代 2：池子**只算对手**（`slot===0` 是自己）。旧版把自己也平均进去，于是
     *     "最脆的对手"这类量被自己的血量污染，且与设计文档 L1.5 的 `mean_{i≠self}` 不符。
     *     v7 档不需要补 h_self：`base(63)` 里自己的资源/冷却/架势本来就在。 */
    const enc = new Map();
    const mean = BUF.mean.fill(0), mx = BUF.mx.fill(0);
    let poolN = 0;
    for (let s = 0; s < seats.length; s++) {
      const e = new Float64Array(L.seatH);
      encode(params, seats[s].v, SEAT_DIM, L.seatH, WS, seatBias, e);
      enc.set(seats[s].pid, e);
      if (seats[s].slot === 0) continue;
      poolN++;
      for (let j = 0; j < L.seatH; j++) { mean[j] += e[j]; if (e[j] > mx[j]) mx[j] = e[j]; }
    }
    const kk = Math.max(1, poolN);
    for (let j = 0; j < L.seatH; j++) mean[j] /= kk;

    /* 上下文（不含动作）⇒ Q(s) 与两头的公共前缀 */
    const self = BUF.self;
    for (let i = 0; i < BASE; i++) self[i] = fs[i];
    let nAlive = 0; for (let i = 0; i < state.p.length; i++) if (state.p[i].hp > 0) nAlive++;
    self[BASE] = nAlive / 10; self[BASE + 1] = (seats.length - 1) / 4; self[BASE + 2] = Math.min(1, (state.round || 0) / 12);
    const xin = BUF.xin;
    for (let i = 0; i < L.selfDim; i++) xin[i] = self[i];
    for (let j = 0; j < L.seatH; j++) { xin[L.selfDim + j] = mean[j]; xin[L.selfDim + L.seatH + j] = mx[j]; }
    const hctx = encode(params, xin, L.ctxDim, L.hid, WC, ctxBias, BUF.hctx);
    /* ⚑ **布局自洽不变量**（10-28 傍晚那次死权重事故之后，这条是硬要求，不是注释）：
     *   声明宽度必须等于真正拼进去的长度 —— 差一列就是"白占 + 白算 + 静默错位"。 */
    if (xin.length !== L.ctxDim) throw new Error('布局不自洽：ctx 层拼进 ' + xin.length + ' 而声明 ' + L.ctxDim);

    const n = cands.length, logits = new Float64Array(n);
    const phis = (opts2 && opts2.wantPhi) ? new Array(n) : null;   /* 蒸馏旁路：默认不建，零开销 */
    const afbuf = BUF.af, ci = BUF.ci, ae = BUF.ae, zeroSeat = BUF.zeroSeat;
    for (let i = 0; i < n; i++) {
      const c = cands[i];
      const af = P.actionFeatures(state, pid, c.key, c);
      for (let j = 0; j < 22; j++) afbuf[j] = j < af.length ? af[j] : 0;
      encode(params, afbuf, 22, L.actH, WA, actBias, ae);
      /* (A 的兑现) 目标身份是**一段席位编码**，不是 v7 那几个"目标 hp/ep"标量 */
      const tpid = c.target == null ? null : c.target;
      const te = tpid != null && enc.has(tpid) ? enc.get(tpid) : zeroSeat;
      ci.set(hctx, 0); ci.set(ae, L.hid); ci.set(te, L.hid + L.actH);
      /* ⚑ 就是这一条抓到了 1584 个死权重（声明 122 列、真正拼进去 56 列）⇒ 缺它就得重犯。 */
      if (hctx.length + ae.length + te.length !== L.candIn) {
        throw new Error('布局不自洽：逐候选层拼进 ' + (hctx.length + ae.length + te.length) +
          ' 列而声明 candIn=' + L.candIn + ' ⇒ 差 ' + Math.abs(L.candIn - hctx.length - ae.length - te.length) + ' 列**死权重**（白占参数还白算）');
      }
      const hc = encode(params, ci, L.candIn, L.hid2, WK, candBias, BUF.hc);
      if (phis) phis[i] = Float64Array.from(hc);
      let v = params[headOff + L.hid2];
      for (let j = 0; j < L.hid2; j++) v += params[headOff + j] * hc[j];
      logits[i] = v;
    }
    /* 两级采样：与 v7 `forwardCands` 同式（技能层取条目最大值归一，再在该技能内部 softmax） */
    const temp = (opts2 && opts2.temp) || OPT.temp;
    const bestOf = {}, kSum = {}, kProb = {}, keys = [];
    for (let i = 0; i < n; i++) {
      const k = DK(cands[i]);
      if (!(k in bestOf)) { bestOf[k] = -1e9; kSum[k] = 0; keys.push(k); }
      if (logits[i] > bestOf[k]) bestOf[k] = logits[i];
    }
    let kmax = -1e9;
    for (const k of keys) if (bestOf[k] > kmax) kmax = bestOf[k];
    let ktot = 0;
    for (const k of keys) { kProb[k] = Math.exp((bestOf[k] - kmax) / temp); ktot += kProb[k]; }
    for (const k of keys) kProb[k] = ktot > 0 ? kProb[k] / ktot : 0;
    for (let i = 0; i < n; i++) { const k = DK(cands[i]); kSum[k] += Math.exp((logits[i] - bestOf[k]) / temp); }
    const probs = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const k = DK(cands[i]);
      const within = kSum[k] > 0 ? Math.exp((logits[i] - bestOf[k]) / temp) / kSum[k] : 1 / n;
      probs[i] = kProb[k] * within;
    }
    let arg = 0, best = -1e9;
    for (let i = 0; i < n; i++) if (logits[i] > best) { best = logits[i]; arg = i; }
    let phiRet = null;
    if (phis) { phiRet = new Float64Array(n * L.hid2); for (let i = 0; i < n; i++) phiRet.set(phis[i], i * L.hid2); }
    return { probs, argmax: arg, cand: cands[arg] || null, logits, phi: phiRet };
  }

  /* ===== obs3 输入面（`--input=obs3` ⇒ arch 标成 `S1o`）=====
   * 为什么单独一条函数而不是在 v7 那条里加分支：**v7 那条已经被 12 臂读数验证过**，
   *   往里塞 if 会让"同一份权重在两条路上是否逐位相同"变成要重新证明的事。复制一段尾巴换来的是一次不用解释的对照。
   * 与 v7 档的三处结构差别：
   *   ① 逐席向量来自 obs3 的 `scene()`（22 公开 + 5 相对我 + 1 isSelf），**不含任何决策时刻读不到的字段**；
   *   ② 目标身份 = 那一席的隐向量 h_t1 ⊕ h_t2（v7 档只有一个 h_t；两目标/镜面 source-output 都需要两槽）；
   *   ③ 候选侧 = obs3 的 base(31) ⊕ 技能身份 one-hot，不再吃 v7 那 22 维动作特征（里面有 15 枚结构性死维）。
   */
  function forwardObs3(state, pid, cands, params, opts2) {
    CNT.forwards++; CNT.cands += cands.length;
    const sc = obs3Scene(W, state, pid, L.input, L.seqOutV2, L.bagFix);     /* ⚑ obs3b：面版本随布局走（席位 81/序列 168） */
    /* 11-10：bias/headOff 一律按段名（obs5 在 seatEnc 后插了 attn/pma，seg[1..4] 下标假设不成立；obs3 族名字=下标，逐位不变） */
    const seatBias = segOff('seatEnc') + L.seatH * L.seatIn;
    const actBias = segOff('actEnc') + L.actH * L.actIn;
    const ctxBias = segOff('ctx') + L.hid * L.ctxDim;
    const candBias = segOff('cand') + L.hid2 * L.candIn;
    const headOff = segOff('policyHead');
    /* 权重起点每次决策取一次（不在逐候选循环里查段表） */
    const WS = segOff('seatEnc'), WA = segOff('actEnc'), WC = segOff('ctx'), WK = segOff('cand');

    const svBuf = new Float64Array(L.seatIn);
    const enc = new Map();
    const mean = BUF.mean.fill(0), mx = BUF.mx.fill(0);
    let hSelf = BUF.zeroSeat, poolN = 0;
    const PUBN = sc.seatN;                            /* obs3=22 ‖ obs3b=81（席位公开段宽，随面走） */
    /* 梯度旁路（ZCode · 10-31，PREREG-2026-10-31-PG-TRAIN §三1）：wantTape=1 时把**反传需要的全部输入**捎出去
     *   （逐席 sv / xin / 逐候选 af / te1·te2 席号 / keys）。特征构造仍单源——pg-lib 从 tape 重放前向，
     *   逐位对不上就红（selftest3 腿）。默认关 ⇒ 现有调用逐字不变。 */
    const TP = (opts2 && opts2.wantTape) ? { svs: [], afs: [], t1: [], t2: [], keys: [], xin: null } : null;
    const v4 = L.input === 'obs4';   /* obs4：槽位分支（无 mean/max、无 hSelf 单列——自己在槽里） */
    const v5 = L.input === 'obs5';   /* obs5：注意力聚合（与 policy2.forwardCands 逐字同源，改一处必改三处） */
    for (const s of sc.seats) {
      /* obs5：死亡席不进集合（不编码、不占 softmax、不进 tape）——淘汰信息由 sit 的淘汰数维承载 */
      if (v5 && !(s.isSelf === 1 || s.public[14] === 1)) continue;
      let k = 0;
      const seatOff = s.isSelf ? isAblated('S.self') : isAblated('P.opp');
      for (let j = 0; j < PUBN; j++) svBuf[k++] = seatOff ? 0 : s.public[j];
      for (let j = 0; j < 5; j++) svBuf[k++] = (seatOff || isAblated('R2')) ? 0 : s.rel[j];
      svBuf[k++] = seatOff ? 0 : s.isSelf;
      if (k !== L.seatIn) throw new Error('布局不自洽：逐席拼进 ' + k + ' 列而声明 seatIn=' + L.seatIn);
      const e = new Float64Array(L.seatH);
      encode(params, svBuf, L.seatIn, L.seatH, WS, seatBias, e);
      enc.set(s.id, e);
      if (TP) TP.svs.push({ id: s.id, sv: Float64Array.from(svBuf) });
      /* ⚑ 代 2：**自己单列 h_self，池子只算对手**（与设计文档 L1.5 的 `mean/max_{i≠self}` 以及
       *   离线平面向量 `obs3.encode` 的 `pool.mean.*` 对齐）。旧版把 isSelf 那一席也平均进去 ⇒
       *   两把尺读的不是同一个量，而 obs3 档的 xin 里当时**没有**任何一列是"你自己"，去掉就把自己弄丢。 */
      if (!v4 && !v5 && s.isSelf) { hSelf = e; continue; }
      if (!v4 && !v5) {
        poolN++;
        for (let j = 0; j < L.seatH; j++) { mean[j] += e[j]; if (e[j] > mx[j]) mx[j] = e[j]; }
      }
    }
    if (!v4 && !v5) { const kk = Math.max(1, poolN); for (let j = 0; j < L.seatH; j++) mean[j] /= kk; }

    /* ---- obs5 注意力聚合（11-10 ZCode）——与 policy2.forwardCands / pg-lib tapeForward 逐字同源，改一处必改三处 ----
     *   活席集合上的自注意力（QKV 线性投影 /√H 掩码 softmax，残差直连）→ PMA（4 seed 查询，keys/values
     *   重读注意力后语境向量 ē）。置换不变与跨人数泛用由结构成立：softmax 作用在在场集合上，K 不进权重。 */
    const pooled5 = new Float64Array(L.poolN * L.seatH);
    if (v5) {
      const H5 = L.seatH, SQ5 = Math.sqrt(H5);
      const atS = L.seg.find((s) => s.name === 'attn'), pmS = L.seg.find((s) => s.name === 'pma');
      const WQ = atS.off, BQ = WQ + H5 * H5;
      const WKg = BQ + H5, BKg = WKg + H5 * H5;
      const WVg = BKg + H5, BVg = WVg + H5 * H5;
      const WQ2 = pmS.off, BQ2 = WQ2 + H5 * H5, SD0 = BQ2 + H5;
      const lin5 = (src, wOff, bOff) => { const out = new Float64Array(H5); for (let j = 0; j < H5; j++) { let s5 = params[bOff + j]; const base = wOff + j * H5; for (let i = 0; i < H5; i++) s5 += params[base + i] * src[i]; out[j] = s5; } return out; };
      const sm5 = (row) => { let m5 = -Infinity; for (let j = 0; j < row.length; j++) if (row[j] > m5) m5 = row[j]; let s5 = 0; const w = new Float64Array(row.length); for (let j = 0; j < row.length; j++) { w[j] = Math.exp(row[j] - m5); s5 += w[j]; } for (let j = 0; j < row.length; j++) w[j] /= s5; return w; };
      const es5 = [];
      for (const s of sc.seats) if (enc.has(s.id)) es5.push(enc.get(s.id));   // sc.seats = pid 序 ⇒ 求和序确定
      const K5 = es5.length;
      const qs5 = [], ks5 = [], vs5 = [];
      for (let i = 0; i < K5; i++) { qs5.push(lin5(es5[i], WQ, BQ)); ks5.push(lin5(es5[i], WKg, BKg)); vs5.push(lin5(es5[i], WVg, BVg)); }
      const ebs5 = [];
      for (let i = 0; i < K5; i++) {
        const row = new Float64Array(K5);
        for (let j = 0; j < K5; j++) { let lg = 0; for (let t = 0; t < H5; t++) lg += qs5[i][t] * ks5[j][t]; row[j] = lg / SQ5; }
        const w = sm5(row);
        const eb = new Float64Array(H5);
        for (let j = 0; j < K5; j++) { const wj = w[j]; if (!wj) continue; for (let t = 0; t < H5; t++) eb[t] += wj * vs5[j][t]; }
        for (let t = 0; t < H5; t++) eb[t] += es5[i][t];   // 残差：席位原始嵌入直通，信息全覆盖不过瓶颈
        ebs5.push(eb);
      }
      const kbs5 = [], vbs5 = [];
      for (let j = 0; j < K5; j++) { kbs5.push(lin5(ebs5[j], WKg, BKg)); vbs5.push(lin5(ebs5[j], WVg, BVg)); }
      for (let d = 0; d < L.poolN; d++) {
        const seed = new Float64Array(H5);
        for (let t = 0; t < H5; t++) seed[t] = params[SD0 + d * H5 + t];
        const q2d = lin5(seed, WQ2, BQ2);
        const row = new Float64Array(K5);
        for (let j = 0; j < K5; j++) { let lg = 0; for (let t = 0; t < H5; t++) lg += q2d[t] * kbs5[j][t]; row[j] = lg / SQ5; }
        const w = sm5(row);
        for (let j = 0; j < K5; j++) { const wj = w[j]; if (!wj) continue; for (let t = 0; t < H5; t++) pooled5[d * H5 + t] += wj * vbs5[j][t]; }
      }
    }

    const xin = new Float64Array(L.ctxDim);
    let p = 0;
    /* ⭐ 消融开关必须接在**网络这条路**上（10-29 11:3x 实测抓到的：只接在 `obs3.encode()` 里 ⇒ 七种消融全给出同一批数，
     *   因为 S1o 的前向自己拼 `xin/afbuf`，**不经过 encode()**）。块名与 obs3 的 MANIFEST 同一套 ⇒ 离线尺与网络同一语义。 */
    const ABL = { g: isAblated('G'), priv: isAblated('S.private'), sums: isAblated('P.add'), pool: isAblated('P.opp') };
    /* Q.* 这些块逐个问 `isAblated`（块名从 MANIFEST 来 ⇒ 面加了新 Q 块也不必回来改这里）*/
    const SB = L.seqBlocks;
    for (let z = 0; z < SB.length; z++) { const bn = SB[z]; if (!(bn in ABL)) ABL[bn] = isAblated(bn); }
    for (let i = 0; i < sc.g.length; i++) xin[p++] = ABL.g ? 0 : sc.g[i];
    for (let i = 0; i < sc.priv.length; i++) xin[p++] = ABL.priv ? 0 : sc.priv[i];
    /* 序列块切分**按 MANIFEST 逐列判**（10-31 修）：从前写死 `i<32→Q.seq ‖ [32,48)→Q.out`，
     *   而 obs3 发射是按回合交错（每回合 cat8+out4）⇒ "关 Q.out"只打掉 16 位里的 8 位、还多清 8 位类别/族。
     *   列数对不上就抛（发射改了、manifest 没改 = 静默切错，比没读数更坏）。 */
    const SEQ_LEN = sc.seq.length;
    if (SB.length !== SEQ_LEN) throw new Error('序列区块表 ' + SB.length + ' 列与发射 ' + SEQ_LEN + ' 列不符（input=' + L.input + '）⇒ 消融会切错段');
    for (let i = 0; i < SEQ_LEN; i++) xin[p++] = ABL[SB[i]] ? 0 : sc.seq[i];
    for (let i = 0; i < sc.sums.length; i++) xin[p++] = ABL.sums ? 0 : sc.sums[i];
    /* h_self ‖ mean(对手) ‖ max(对手) —— 三块，与 layout 的 poolN=3 一致 */
    if (v4) {
      /* obs4：局面比较 4 维 + 8 个槽位嵌入（slot = pid 0..7；空槽/已淘汰 = 零向量）——没有 mean/max */
      for (let i = 0; i < (sc.sit || []).length; i++) xin[p++] = sc.sit[i];
      for (let s = 0; s < 8; s++) { const e = enc.has(s) ? enc.get(s) : BUF.zeroSeat; for (let j = 0; j < L.seatH; j++) xin[p++] = e[j]; }
    } else if (v5) {
      /* obs5：局面比较 4 维（直接可读）+ PMA 池 4×seatH（内容寻址，K 自由）——没有 mean/max、没有槽位身份 */
      for (let i = 0; i < (sc.sit || []).length; i++) xin[p++] = sc.sit[i];
      for (let i = 0; i < pooled5.length; i++) xin[p++] = pooled5[i];
    } else {
    for (let j = 0; j < L.seatH; j++) xin[p++] = isAblated('S.self') ? 0 : hSelf[j];
    for (let j = 0; j < L.seatH; j++) xin[p++] = ABL.pool ? 0 : mean[j];
    for (let j = 0; j < L.seatH; j++) xin[p++] = ABL.pool ? 0 : mx[j];
    }   /* v4/else 收口 */
    if (p !== L.ctxDim) throw new Error('布局不自洽：ctx 拼进 ' + p + ' 而声明 ' + L.ctxDim + '（seatH 改动后 selfDim 账要重算）');
    if (TP) TP.xin = Float64Array.from(xin);
    if (L.norm) { const mu = L.norm.mean, sd = L.norm.std; for (let i = 0; i < L.ctxDim; i++) xin[i] = (xin[i] - mu[i]) / sd[i]; }
    const hctx = encode(params, xin, L.ctxDim, L.hid, WC, ctxBias, BUF.hctx);

    const n = cands.length, logits = new Float64Array(n);
    const phis = (opts2 && opts2.wantPhi) ? new Array(n) : null;   /* 蒸馏旁路：默认不建，零开销 */
    const afbuf = new Float64Array(L.actIn), ci = new Float64Array(L.candIn), zeroSeat = BUF.zeroSeat;
    /* keyHead：候选键 → 段内下标的映射（键表由引擎给）与段起点。 */
    const KH = L.keyHeadOn ? (function () { const m = new Map(); const arr = (R.skills || []); arr.forEach(function (s, i) { m.set(typeof s === 'string' ? s : (s.key || s.id), i); }); return m; })() : null;
    const khSeg = L.keyHeadOn ? L.seg.find(function (s) { return s.name === 'keyHead'; }) : null;
    const kh0 = khSeg ? khSeg.off : 0;
    /* 交互头的决策级因子（inter=K）：v_k·hctx 每决策一次、g/b 偏移提前算好 ⇒ 逐候选只剩 u_k·ae 与 tanh */
    const ctxFac = L.interK > 0 ? new Float64Array(L.interK) : null;
    /* DS 11-04：原来写死 `L.seg[6]`，而它只在"inter 与 tinter 同时存在"时才是 inter 的段号；
     *   单开 inter 时 seg 长度只有 6 ⇒ 读 undefined.off 直接崩（inter 默认 0，所以这个 bug 一直没被跑到过）。 */
    const iS0 = L.interK > 0 ? (L.seg.find(function (s) { return s.name === 'inter'; }) || { off: 0 }).off : 0;
    if (ctxFac) for (let k = 0; k < L.interK; k++) {
      const v0 = iS0 + k * L.interStride + L.actH;
      let vh = 0;
      for (let j = 0; j < L.hid; j++) vh += params[v0 + j] * hctx[j];
      ctxFac[k] = vh;
    }
    for (let i = 0; i < n; i++) {
      const cp = obs3CandOf(sc, cands[i]);
      let m2 = 0;
      for (let j = 0; j < cp.base.length; j++) afbuf[m2++] = isAblated('C.cand') ? 0 : cp.base[j];
      for (let j = 0; j < cp.idOne.length; j++) afbuf[m2++] = isAblated('C.id') ? 0 : cp.idOne[j];
      if (m2 !== L.actIn) throw new Error('布局不自洽：actEnc 拼进 ' + m2 + ' 而声明 actIn=' + L.actIn + ' ⇒ 差 ' + Math.abs(L.actIn - m2) + ' 列**死权重**（skills=' + L.skills + '）');
      const ae = encode(params, afbuf, L.actIn, L.actH, WA, actBias, BUF.ae);
      const t1 = cands[i].target == null ? null : cands[i].target;
      const t2 = cands[i].target2 == null ? null : cands[i].target2;
      const te1 = t1 != null && enc.has(t1) ? enc.get(t1) : zeroSeat;
      const te2 = t2 != null && enc.has(t2) ? enc.get(t2) : zeroSeat;
      ci.set(hctx, 0); ci.set(ae, L.hid); ci.set(te1, L.hid + L.actH); ci.set(te2, L.hid + L.actH + L.seatH);
      if (hctx.length + ae.length + te1.length + te2.length !== L.candIn) {
        throw new Error('布局不自洽：逐候选层拼进 ' + (hctx.length + ae.length + te1.length + te2.length) +
          ' 列而声明 candIn=' + L.candIn + ' ⇒ 差 ' + Math.abs(L.candIn - hctx.length - ae.length - te1.length - te2.length) + ' 列**死权重**');
      }
      const hc = encode(params, ci, L.candIn, L.hid2, WK, candBias, BUF.hc);
      if (phis) phis[i] = Float64Array.from(hc);
      if (TP) { TP.afs.push(Float64Array.from(afbuf)); TP.t1.push(t1); TP.t2.push(t2); TP.keys.push(DK(cands[i])); }
      let v = params[headOff + L.hid2];
      for (let j = 0; j < L.hid2; j++) v += params[headOff + j] * hc[j];
      /* DS 11-04：逐键状态权重（v7 的 value(state,key) 形状）——按局面给每个键打分。 */
      if (L.keyHeadOn) {
        const ki = KH.get(cands[i].key);
        if (ki != null && ki >= 0 && ki < L.skills) {
          const b0 = kh0 + ki * (L.hid + 1);
          let sk = params[b0 + L.hid];
          for (let j = 0; j < L.hid; j++) sk += params[b0 + j] * hctx[j];
          v += sk;
        }
      }
      /* 交互头（inter=K）：logit += Σ_k g_k·tanh((u_k·ae)·(v_k·hctx) + b_k)。段全零 ⇒ u·ae=0 且 g=0 ⇒ 贡献恒 0
       *   （g 也在段里，"只清 u 不清 g"不构成等价对照——有牙自检必须清**整段**）。 */
      if (ctxFac) for (let k = 0; k < L.interK; k++) {
        const u0 = iS0 + k * L.interStride;
        let ua = 0;
        for (let j = 0; j < L.actH; j++) ua += params[u0 + j] * ae[j];
        v += params[u0 + L.actH + L.hid] * Math.tanh(ua * ctxFac[k] + params[u0 + L.actH + L.hid + 1]);
      }
      /* 目标交互头（tinter=K，勘误十二）：logit += Σ_k g_k·tanh((u_k·ae)·(w_k·te1) + b_k)。
       *   无目标 ⇒ te1=zeroSeat ⇒ (u·ae)·0=0 ⇒ 项=g·tanh(b)（常数，可学习压零）。 */
      if (L.tinterK > 0) {
        const tS0 = segOff('tinter');
        for (let k = 0; k < L.tinterK; k++) {
          const u0 = tS0 + k * L.tinterStride;
          let ua = 0, wt = 0;
          for (let j = 0; j < L.actH; j++) ua += params[u0 + j] * ae[j];
          for (let j = 0; j < L.seatH; j++) wt += params[u0 + L.actH + j] * te1[j];
          v += params[u0 + L.actH + L.seatH] * Math.tanh(ua * wt + params[u0 + L.actH + L.seatH + 1]);
        }
      }
      logits[i] = v;
    }
    /* 两级 softmax：**逐字抄 v7 那条尾**（技能层用 bestOf 归一，再在技能内部 softmax）。
     *   ⚑ 10-29 我自己差点在这里出事：第一版凭记忆写了一遍尾，把 logits 就地改写又拿去算 probs ⇒ 与 v7 不同式，
     *   那条"可比性"就没了。现在是复制粘贴，不是回忆。 */
    const temp = (opts2 && opts2.temp) || OPT.temp;
    const bestOf = {}, kSum = {}, kProb = {}, keys = [];
    for (let i = 0; i < n; i++) {
      const k = DK(cands[i]);
      if (!(k in bestOf)) { bestOf[k] = -1e9; kSum[k] = 0; keys.push(k); }
      if (logits[i] > bestOf[k]) bestOf[k] = logits[i];
    }
    let kmax = -1e9;
    for (const k of keys) if (bestOf[k] > kmax) kmax = bestOf[k];
    let ktot = 0;
    for (const k of keys) { kProb[k] = Math.exp((bestOf[k] - kmax) / temp); ktot += kProb[k]; }
    for (const k of keys) kProb[k] = ktot > 0 ? kProb[k] / ktot : 0;
    for (let i = 0; i < n; i++) { const k = DK(cands[i]); kSum[k] += Math.exp((logits[i] - bestOf[k]) / temp); }
    const probs = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const k = DK(cands[i]);
      const within = kSum[k] > 0 ? Math.exp((logits[i] - bestOf[k]) / temp) / kSum[k] : 1 / n;
      probs[i] = kProb[k] * within;
    }
    let arg = 0, best = -1e9;
    for (let i = 0; i < n; i++) if (logits[i] > best) { best = logits[i]; arg = i; }
    let phiRet = null;
    if (phis) { phiRet = new Float64Array(n * L.hid2); for (let i = 0; i < n; i++) phiRet.set(phis[i], i * L.hid2); }
    return { probs, argmax: arg, cand: cands[arg] || null, logits, phi: phiRet, ...(opts2 && (opts2.wantTape || opts2.wantHctx) ? { hctx: Float64Array.from(hctx) } : {}), ...(TP ? { tape: TP } : {}) };
  }
  /* ===== obs6 输入面（3 回合精确对手记忆 + 自注意/交叉注意 + skillHead + tBilin，11-14）=====
   * 与 policy2.forwardCands(obs6) / pg-lib.tapeForward6 逐字同源，改一处必改三处。 */
  function lin6(params, src, inDim, outDim, segOff0, applyRelu) {
    const out = new Float64Array(outDim);
    const bOff = segOff0 + outDim * inDim;
    for (let j = 0; j < outDim; j++) {
      let s = params[bOff + j];
      const base = segOff0 + j * inDim;
      for (let i = 0; i < inDim; i++) s += params[base + i] * src[i];
      out[j] = applyRelu ? (s > 0 ? s : 0) : s;
    }
    return out;
  }
  function rms6(x, D) {
    let sq = 0;
    for (let j = 0; j < D; j++) sq += x[j] * x[j];
    const inv = 1 / Math.sqrt(sq / D + 1e-6);
    const y = new Float64Array(D);
    for (let j = 0; j < D; j++) y[j] = x[j] * inv;
    return y;
  }
  function sm6(row) {
    let mx = -Infinity;
    for (let j = 0; j < row.length; j++) if (row[j] > mx) mx = row[j];
    let s = 0;
    const w = new Float64Array(row.length);
    for (let j = 0; j < row.length; j++) { w[j] = Math.exp(row[j] - mx); s += w[j]; }
    for (let j = 0; j < row.length; j++) w[j] /= s;
    return w;
  }
  function tacContext6(state, pid, sc) {
    let incoming = 0, attackers = 0;
    const ps = state.p || [];
    for (let i = 0; i < ps.length; i++) {
      const q = ps[i];
      if (!q || q.id === pid || q.hp <= 0) continue;
      const def = q.lastSkill && R.byKey[q.lastSkill];
      let dmg = def && def.dmg ? (def.dmg.amt || 0) : 0;
      if (q.lastTarget === pid && (q.ep || 0) >= 1) dmg = Math.max(dmg, 1);
      if ((q.elec || 0) > 0 || (q.boom || 0) > 0) dmg = Math.max(dmg, 2);
      if ((q.ep || 0) >= 5) dmg = Math.max(dmg, 2);
      if (dmg > 0) { incoming += dmg; attackers++; }
    }
    const me = ps[pid];
    const hp = me ? (me.hp || 0) : 0;
    return {
      threatHigh: (incoming >= 2 || (incoming >= 1 && hp <= 2) || attackers >= 2) ? 1 : 0,
      threatQuiet: incoming === 0 ? 1 : 0,
      ownStickers: (sc && sc.selfPhase && sc.selfPhase[5] > 0) ? 1 : 0,
    };
  }
  function tacFeats6(state, tc, cand) {
    const t1 = cand.target != null && state.p ? state.p[cand.target] : null;
    const lk = t1 && t1.lastSkill ? t1.lastSkill : '';
    const tgtShield = t1 && (lk === R.SK.GUARD || lk === R.SK.JINSHIELD || lk === R.SK.BAGUA || lk === R.SK.SHIFT || lk === R.SK.TRANSFER || !!t1.baguaExtra) ? 1 : 0;
    const tgtReflect = t1 && (lk === R.SK.REFLECT || lk === R.SK.ARMOR) ? 1 : 0;
    const tgtFireWeak = (t1 && t1.fireWeakNow) ? 1 : 0;
    return [tc.threatHigh, tc.threatQuiet, tgtShield, tgtReflect, tgtFireWeak, tc.ownStickers];
  }
  /* 11-16：modeBias 行选择。新包可有 '2:long' 独立行；老包只有 'long' 时逐字回落。
 *   2P 三血局 modeKey='multi'（2026-12-03 起；旧 standard 已删），2P 长局 modeKey='long' 且 state.p.length=2 ⇒ 优先 '2:long'。 */
function mbRowOf(L, state) {
  if (!L || !L.modeBiasOn) return 0;
  const mk = state && state.modeKey;
  const n = state && state.p ? state.p.length : 0;
  if (n === 2 && mk === 'long' && L.modeIdx && L.modeIdx['2:long'] != null) return L.modeIdx['2:long'];
  return L.modeIdx && L.modeIdx[mk] != null ? L.modeIdx[mk] : 0;
}
function forwardObs6(state, pid, cands, params, opts2) {
    CNT.forwards++; CNT.cands += cands.length;
    const sc = obs3Scene(W, state, pid, 'obs6', L.seqOutV2, L.bagFix);
    const H6 = L.seatH, FFH = 2 * H6;
    const oSelf = segOff('selfEnc'), oSeat = segOff('seatEnc');
    const oAQ = segOff('attnQ'), oAK = segOff('attnK'), oAV = segOff('attnV'), oAO = segOff('attnO');
    const oRF1 = segOff('rff1'), oRF2 = segOff('rff2');
    const oXQ = segOff('xattnQ'), oXK = segOff('xattnK'), oXV = segOff('xattnV');
    const oAct = segOff('actEnc'), oCtx = segOff('ctx');
    const oSK = segOff('skillHead'), oTB = segOff('tBilin');
    const oCand = segOff('cand'), oHead = segOff('policyHead');

    const selfVec = new Float64Array(L.selfDim);
    let sp = 0;
    for (let i = 0; i < sc.g.length; i++) selfVec[sp++] = sc.g[i];
    for (let i = 0; i < sc.sit.length; i++) selfVec[sp++] = sc.sit[i];
    for (let i = 0; i < sc.priv.length; i++) selfVec[sp++] = sc.priv[i];
    for (let i = 0; i < sc.selfPhase.length; i++) selfVec[sp++] = sc.selfPhase[i];
    for (let i = 0; i < sc.seq.length; i++) selfVec[sp++] = sc.seq[i];
    if (sp !== L.selfDim) throw new Error('obs6 布局不自洽：selfVec=' + sp + ' ‖ selfDim=' + L.selfDim);
    const hSelf = lin6(params, selfVec, L.selfDim, L.hid, oSelf, true);

    const TP = (opts2 && opts2.wantTape) ? { is6: 1, self: Float64Array.from(selfVec), svs: [], afs: [], t1: [], t2: [], skillIdx: [], keys: [], xin: null,
      /* 11-16（obs6.5）：模式偏置的档位下标随 tape 走（tapeBackward6/tapeForward6 按它取 modeBias 行）；
       *   老包/无偏置布局该字段缺省 ⇒ 反传侧按 0。 */
      modeIdx: L.modeBiasOn ? mbRowOf(L, state) : 0 } : null;
    const svs6 = [], isSelfArr = [], ids6 = [], e0s = [];
    const PUBN = sc.seatN;
    for (const s of sc.seats) {
      const sv = new Float64Array(L.seatIn);
      let k = 0;
      for (let j = 0; j < PUBN; j++) sv[k++] = s.public[j];
      for (let j = 0; j < 6; j++) sv[k++] = s.rel[j];
      sv[k++] = s.isSelf;
      if (k !== L.seatIn) throw new Error('obs6 布局不自洽：sv=' + k + ' ‖ seatIn=' + L.seatIn);
      svs6.push(sv); isSelfArr.push(s.isSelf); ids6.push(s.id);
      if (TP) TP.svs.push({ id: s.id, sv: Float64Array.from(sv) });
      e0s.push(lin6(params, sv, L.seatIn, H6, oSeat, true));
    }
    const K = e0s.length;
    const nH = (H6 % 2 === 0) ? 2 : 1, hd = H6 / nH, SQ1 = Math.sqrt(hd);
    const q1s = [], k1s = [], v1s = [];
    for (let i = 0; i < K; i++) {
      const r0 = rms6(e0s[i], H6);
      q1s.push(lin6(params, r0, H6, H6, oAQ, false));
      k1s.push(lin6(params, r0, H6, H6, oAK, false));
      v1s.push(lin6(params, r0, H6, H6, oAV, false));
    }
    const e1s = [];
    for (let i = 0; i < K; i++) {
      const u1 = new Float64Array(H6);
      for (let h = 0; h < nH; h++) {
        const h0 = h * hd, row = new Float64Array(K);
        for (let j = 0; j < K; j++) {
          let lg = 0; for (let t = 0; t < hd; t++) lg += q1s[i][h0 + t] * k1s[j][h0 + t];
          row[j] = lg / SQ1;
        }
        const w = sm6(row);
        for (let j = 0; j < K; j++) { const wj = w[j]; if (!wj) continue; for (let t = 0; t < hd; t++) u1[h0 + t] += wj * v1s[j][h0 + t]; }
      }
      const ao = lin6(params, u1, H6, H6, oAO, false);
      const e1 = new Float64Array(H6);
      for (let t = 0; t < H6; t++) e1[t] = e0s[i][t] + ao[t];
      e1s.push(e1);
    }
    const enc = new Map(), ectx = [];
    for (let i = 0; i < K; i++) {
      const r1 = rms6(e1s[i], H6);
      const ffh = lin6(params, r1, H6, FFH, oRF1, true);
      const ffo = lin6(params, ffh, FFH, H6, oRF2, false);
      const ec = new Float64Array(H6);
      for (let t = 0; t < H6; t++) ec[t] = e1s[i][t] + ffo[t];
      ectx.push(ec);
      enc.set(ids6[i], ec);
    }
    const q2 = lin6(params, hSelf, L.hid, FFH, oXQ, false);
    const k2s = [], v2s = [];
    for (let j = 0; j < K; j++) {
      const r2 = rms6(ectx[j], H6);
      k2s.push(lin6(params, r2, H6, FFH, oXK, false));
      v2s.push(lin6(params, r2, H6, FFH, oXV, false));
    }
    const cross = new Float64Array(FFH), SQ2 = Math.sqrt(H6);
    for (let m = 0; m < 2; m++) {
      const m0 = m * H6, row = new Float64Array(K);
      for (let j = 0; j < K; j++) {
        let lg = 0; for (let t = 0; t < H6; t++) lg += q2[m0 + t] * k2s[j][m0 + t];
        row[j] = lg / SQ2;
      }
      const w = sm6(row);
      for (let j = 0; j < K; j++) { const wj = w[j]; if (!wj) continue; for (let t = 0; t < H6; t++) cross[m0 + t] += wj * v2s[j][m0 + t]; }
    }
    const oppMax = new Float64Array(H6);
    let hasOpp = false;
    for (let j = 0; j < K; j++) {
      if (isSelfArr[j]) continue;
      if (!hasOpp) { oppMax.set(ectx[j]); hasOpp = true; }
      else for (let t = 0; t < H6; t++) if (ectx[j][t] > oppMax[t]) oppMax[t] = ectx[j][t];
    }
    const xin = new Float64Array(L.ctxDim);
    xin.set(hSelf, 0); xin.set(cross, L.hid); xin.set(oppMax, L.hid + FFH);
    if (TP) TP.xin = Float64Array.from(xin);
    if (L.norm) { const mu = L.norm.mean, sd = L.norm.std; for (let i = 0; i < L.ctxDim; i++) xin[i] = (xin[i] - mu[i]) / sd[i]; }
    const hctx = lin6(params, xin, L.ctxDim, L.hid, oCtx, true);

    const KH = new Map();
    (R.skills || []).forEach((s, idx) => KH.set(typeof s === 'string' ? s : (s.key || s.id), idx));
    const n = cands.length, logits = new Float64Array(n);
    const phis = (opts2 && opts2.wantPhi) ? new Array(n) : null;
    const afbuf = new Float64Array(L.actIn), ci = new Float64Array(L.candIn), zeroSeat = BUF.zeroSeat;
    const tb1 = oTB, tb2 = oTB + H6 * L.actH, skB = oSK + L.skills * L.hid;
    /* 11-16（obs6.5）：modeBias 偏移与当前模式档（提到循环外，段查找每次决策一次） */
    const oMB6 = L.modeBiasOn ? segOff('modeBias') : 0;
    const mbMi6 = L.modeBiasOn ? mbRowOf(L, state) : 0;
    const oTAC6 = L.tacBiasOn ? segOff('tacBias') : 0;
    const tc6 = L.tacBiasOn ? tacContext6(state, pid, sc) : null;
    for (let i = 0; i < n; i++) {
      const cp = obs3CandOf(sc, cands[i]);
      let m2 = 0;
      for (let j = 0; j < cp.base.length; j++) afbuf[m2++] = cp.base[j];
      for (let j = 0; j < cp.idOne.length; j++) afbuf[m2++] = cp.idOne[j];
      if (m2 !== L.actIn) throw new Error('obs6 布局不自洽：actIn=' + m2 + ' ‖ ' + L.actIn);
      const ae = lin6(params, afbuf, L.actIn, L.actH, oAct, true);
      const t1 = cands[i].target == null ? null : cands[i].target;
      const t2 = cands[i].target2 == null ? null : cands[i].target2;
      const te1 = t1 != null && enc.has(t1) ? enc.get(t1) : zeroSeat;
      const te2 = t2 != null && enc.has(t2) ? enc.get(t2) : zeroSeat;
      ci.set(hctx, 0); ci.set(ae, L.hid); ci.set(te1, L.hid + L.actH); ci.set(te2, L.hid + L.actH + H6);
      const hc = lin6(params, ci, L.candIn, L.hid2, oCand, true);
      if (phis) phis[i] = Float64Array.from(hc);
      const ki = KH.has(cands[i].key) ? KH.get(cands[i].key) : -1;
      const tf = L.tacBiasOn ? tacFeats6(state, tc6, cands[i]) : null;
      if (TP) {
        TP.afs.push(Float64Array.from(afbuf)); TP.t1.push(t1); TP.t2.push(t2); TP.skillIdx.push(ki); TP.keys.push(DK(cands[i]));
        if (tf) { if (!TP.tfs) TP.tfs = []; TP.tfs.push(Uint8Array.from(tf)); }
      }
      let v = params[oHead + L.hid2];
      for (let j = 0; j < L.hid2; j++) v += params[oHead + j] * hc[j];
      if (ki >= 0 && ki < L.skills) {
        let sk = params[skB + ki];
        const wRow = oSK + ki * L.hid;
        for (let j = 0; j < L.hid; j++) sk += params[wRow + j] * hctx[j];
        /* 11-16（obs6.5）：modeBias 推理侧加性项——与 policy2 forwardObs6 / pg-lib tapeForward6 同式（三处打分同源） */
        if (L.modeBiasOn) sk += params[oMB6 + mbMi6 * L.skills + ki];
        if (L.tacBiasOn) { const tbOff = oTAC6 + ki * 6; for (let m = 0; m < 6; m++) if (tf[m]) sk += params[tbOff + m]; }
        v += sk;
      }
      let b1 = 0, b2 = 0;
      for (let r = 0; r < H6; r++) {
        let u1 = 0, u2 = 0;
        const r1 = tb1 + r * L.actH, r2 = tb2 + r * L.actH;
        for (let c = 0; c < L.actH; c++) { const ac = ae[c]; u1 += params[r1 + c] * ac; u2 += params[r2 + c] * ac; }
        b1 += u1 * te1[r]; b2 += u2 * te2[r];
      }
      v += b1 + b2;
      logits[i] = v;
    }
    const temp = (opts2 && opts2.temp) || OPT.temp;
    const bestOf = {}, kSum = {}, kProb = {}, keys = [];
    for (let i = 0; i < n; i++) {
      const k = DK(cands[i]);
      if (!(k in bestOf)) { bestOf[k] = -1e9; kSum[k] = 0; keys.push(k); }
      if (logits[i] > bestOf[k]) bestOf[k] = logits[i];
    }
    let kmax = -1e9;
    for (const k of keys) if (bestOf[k] > kmax) kmax = bestOf[k];
    let ktot = 0;
    for (const k of keys) { kProb[k] = Math.exp((bestOf[k] - kmax) / temp); ktot += kProb[k]; }
    for (const k of keys) kProb[k] = ktot > 0 ? kProb[k] / ktot : 0;
    for (let i = 0; i < n; i++) { const k = DK(cands[i]); kSum[k] += Math.exp((logits[i] - bestOf[k]) / temp); }
    const probs = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const k = DK(cands[i]);
      const within = kSum[k] > 0 ? Math.exp((logits[i] - bestOf[k]) / temp) / kSum[k] : 1 / n;
      probs[i] = kProb[k] * within;
    }
    let arg = 0, best = -1e9;
    for (let i = 0; i < n; i++) if (logits[i] > best) { best = logits[i]; arg = i; }
    let phiRet = null;
    if (phis) { phiRet = new Float64Array(n * L.hid2); for (let i = 0; i < n; i++) phiRet.set(phis[i], i * L.hid2); }
    return { probs, argmax: arg, cand: cands[arg] || null, logits, phi: phiRet, ...(opts2 && (opts2.wantTape || opts2.wantHctx) ? { hctx: Float64Array.from(hctx) } : {}), ...(TP ? { tape: TP } : {}) };
  }
  function forwardCands(state, pid, cands, params, opts2) {
    if (L.input === 'obs6') return forwardObs6(state, pid, cands, params, opts2);
    return L.input === 'v7' ? forwardV7(state, pid, cands, params, opts2) : forwardObs3(state, pid, cands, params, opts2);
  }

  /* ===== 蒸馏旁路：把 v7 的策略**装进 2.0 的最后一层**（fit2.mjs 用；10-29 夜）=====
   * 只拟合 policyHead（含偏置），上游四段全冻 ⇒ 闭式岭回归，不写反传、不动任何已验证的算术。
   * 它回答的是**容量**而不是"训练效果"：装不下 ⇒ 结构要改；装得下 ⇒ 优化器臂终于有一个非随机起点。
   * ⚑ 目标 logits 取 `P.forward`（v7 那条，2.0 从没覆盖它）⇒ 参照就是现役冠军自己那台打分器，不是我重写的一份。 */
  function distillHead(states, params, o) {
    const opts3 = o || {};
    const TR = W.EpirusTrainer;
    const l2 = Math.max(1e-6, Number(opts3.l2) || 1e-2);
    /* 目标 = v7 的**逐候选**分数。⚑ 不能用 `P.forward`：那条回的是"动作键层"的 probs（~22 个槽，
     *   `ACT_KEYS` 口径），拿它按下标跟候选列表比 = 苹果对橘子（10-29 01:1x 我就差一点把 94% 的假一致率当真）。
     *   ⚑⚑ 形参顺序（10-29 03:2x 由 §E824 夹具复现门当场纠正）：`P.value(state,pid,key,params,sh,cand)` 的**第 5 形参是形状对象**，
     *   不是 bead（`policy.js:485` 读 `sh.featS/featN/featA`；我上一版在这里写 `c.bead || null` ⇒ 蓄能两枚拿到
     *   `sh='elec'` → 宽度全 undefined → 分数 NaN → 被下面那句静默丢掉 ⇒ 蒸馏目标里**从来没有蓄能**）。
     *   bead 走第 6 形参的 `cand` —— 逐字照 `probe-myopia-regret.mjs:354`。 */
    const v7Centered = (state, pid, cands) => {
      const raw = [], keep = [];
      for (let i = 0; i < cands.length; i++) {
        const c = cands[i];
        const v = P.value(state, pid, c.key, opts3.v7, null, c);
        if (!Number.isFinite(v)) continue;                 /* ⚑ 丢**这一枚候选**，不丢整组（第一版 return null 把整组扔掉 ⇒ 分母从万级掉到 1227） */
        raw.push(v); keep.push(i);
      }
      if (keep.length < 2) return null;
      let mu = 0; for (let i = 0; i < raw.length; i++) mu += raw[i] / raw.length;
      return { tgt: raw.map((x) => x - mu), keep };
    };
    const rows = [], ys = [];
    /* `opts3.labelOf(state,pid,cands) -> {tgt:[…],keep:[…]}`：**可换目标**（10-30 夜加，给"链克隆"用）。
     * 缺省 = 原路（v7 逐候选分数）⇒ 旧读数逐字不变；换目标的人必须自己给 `tgt` 的**组内中心化**结果
     *   （distillHead 只做岭回归，不做中心化）。 */
    const targetOf = (typeof opts3.labelOf === 'function') ? opts3.labelOf : v7Centered;
    for (const fx of states) {
      const cands = P.candidatesFor(fx.state, fx.pid, TR.econBase(fx.state, fx.pid, fx.legal), { lockTarget: false });
      if (!cands || cands.length < 2) continue;
      const f2 = forwardCands(fx.state, fx.pid, cands, params, { temp: 0.5, wantPhi: true });
      const t = targetOf(fx.state, fx.pid, cands);
      if (!f2.phi || !t) continue;
      for (let i = 0; i < t.keep.length; i++) {
        const ci = t.keep[i];
        rows.push(f2.phi.subarray(ci * L.hid2, (ci + 1) * L.hid2));
        ys.push(t.tgt[i]);
      }
    }
    if (!rows.length) return { ok: false, why: '没有可用行（候选 <2 或 phi/target 取不到）' };
    const D = L.hid2 + 1, n = rows.length;
    /* `opts3.standardize`（10-30 夜加，**默认关 = 旧读数逐字不变**）：岭回归对列尺度敏感 ——
     *   φ 的量级随上游初始化漂（随机起点包的 ReLU 大量压在 0 附近 ⇒ φ ~1e-3），此时 `l2·n` 把解压成 ≈0
     *   ⇒ 一致率塌到 0%，那不是"装不下"，是**拟合器被尺度骗了**。开了就按列标准化后再解，并把解**精确变回**原坐标
     *   （y = Σ w_j z_j + b，z_j=(φ_j−μ_j)/σ_j ⇒ 权重 w_j/σ_j、偏置 b−Σ w_j μ_j/σ_j ⇒ 预测逐字不变）。 */
    const STD = !!opts3.standardize;
    let mu = null, sd = null;
    if (STD) {
      mu = new Float64Array(L.hid2); sd = new Float64Array(L.hid2);
      for (let i = 0; i < n; i++) for (let j = 0; j < L.hid2; j++) mu[j] += rows[i][j] / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < L.hid2; j++) sd[j] += (rows[i][j] - mu[j]) * (rows[i][j] - mu[j]) / n;
      for (let j = 0; j < L.hid2; j++) sd[j] = Math.sqrt(sd[j]);
    }
    const A = Array.from({ length: D }, () => new Float64Array(D + 1));
    for (let i = 0; i < n; i++) {
      const z = new Float64Array(D); for (let j = 0; j < L.hid2; j++) z[j] = STD ? (sd[j] > 1e-9 ? (rows[i][j] - mu[j]) / sd[j] : 0) : rows[i][j];
      z[L.hid2] = 1;
      for (let p = 0; p < D; p++) { A[p][D] += z[p] * ys[i]; for (let q = 0; q < D; q++) A[p][q] += z[p] * z[q]; }
    }
    for (let p = 0; p < D; p++) A[p][p] += l2 * n;
    for (let c = 0; c < D; c++) {
      let piv = c; for (let r = c + 1; r < D; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
      if (Math.abs(A[piv][c]) < 1e-12) continue;
      const t = A[c]; A[c] = A[piv]; A[piv] = t;
      const d = A[c][c]; for (let k = c; k <= D; k++) A[c][k] /= d;
      for (let r = 0; r < D; r++) { if (r === c) continue; const f = A[r][c]; if (!f) continue; for (let k = c; k <= D; k++) A[r][k] -= f * A[c][k]; }
    }
    const out = Float64Array.from(params);
    const headOff = L.seg.find((sg) => sg.name === 'policyHead').off;   /* 11-10：按段名（obs5 插段后下标错位） */
    if (!STD) {
      for (let j = 0; j < L.hid2; j++) out[headOff + j] = A[j][D];
      out[headOff + L.hid2] = A[L.hid2][D];
    } else {
      let b = A[L.hid2][D];
      for (let j = 0; j < L.hid2; j++) {
        const w = sd[j] > 1e-9 ? A[j][D] / sd[j] : 0;
        out[headOff + j] = w;
        if (sd[j] > 1e-9) b -= A[j][D] * mu[j] / sd[j];
      }
      out[headOff + L.hid2] = b;
    }
    /* ⚑ 这里**不自评**：拟合的人顺手打分就是"在训练集上报一致率"。判定一律交给调用方的留出半批（fit2）。 */
    return { ok: true, params: out, rows: n };
  }

  function chooseCandidates(state, pid, cands, params, opts2) {
    const SK = R.SK;
    if (!cands || !cands.length) return { key: SK.JI, target: null, target2: null, bead: null };
    const f = forwardCands(state, pid, cands, params, { temp: opts2 && opts2.temp != null ? opts2.temp : 0.5 });
    if (opts2 && opts2.greedy) return cands[f.argmax] || cands[0];
    let r = state.rng.next();
    if (r >= 1) r = 0.999999;
    let acc = 0;
    for (let i = 0; i < f.probs.length; i++) { acc += f.probs[i]; if (r < acc) return cands[i]; }
    return cands[f.argmax] || cands[0];
  }

  /* ---- 段感知变异 / 交叉（优化器×结构这一格的主角）---- */
  function biasLen(s) {
    /* 每段末尾是 bias 向量（head 段是 1 个标量；tBilin 无偏置=0） ⇒ 长度 = 该段输出维 */
    const FFH = 2 * L.seatH;
    const outDim = {
      selfEnc: L.hid, seatEnc: L.seatH,
      attnQ: L.seatH, attnK: L.seatH, attnV: L.seatH, attnO: L.seatH,
      rff1: FFH, rff2: L.seatH,
      xattnQ: FFH, xattnK: FFH, xattnV: FFH,
      actEnc: L.actH, ctx: L.hid,
      skillHead: L.skills, tBilin: 0,
      cand: L.hid2, policyHead: 1,
    };
    return (s.name in outDim) ? outDim[s.name] : 1;
  }
  /* 段名白名单：只在**第一次真要变异时**校验（那时 L 一定已就绪），认错就抛 */
  let MUT_ONLY = null, MUT_CHECKED = false;
  function mutMask() {
    if (MUT_CHECKED) return MUT_ONLY;
    MUT_CHECKED = true;
    if (!OPT.mutOnly) return null;
    const names = L.seg.map((s) => s.name);
    const bad = OPT.mutOnly.filter((n) => names.indexOf(n) < 0);
    if (bad.length) throw new Error('mutOnly 里有不存在的段名：' + bad.join(',') + '（可选：' + names.join(',') + '）');
    MUT_ONLY = new Set(OPT.mutOnly);
    return MUT_ONLY;
  }
  function mutatePolicy(p, sigma) {
    const q = p.slice();
    if (OPT.mutMode === 'flat') {
      if (OPT.mutOnly) throw new Error('mutOnly 与 mutMode=flat 互斥（flat 没有段的概念）⇒ 用 mutMode=seg');
      for (let i = 0; i < q.length; i++) q[i] += gauss() * sigma; return q;
    }
    /* ⭐ `mutRel=1`（10-29 加）：**σ 变成"相对初始化尺度的步长"**，对每个坐标都用它自己那一段的 init std 定标。
     * 动因（B1 的实测，不是推测）：60000 局、`fxGames=30` 的那条臂里，1/5 律把 σ 从 0.2 一路缩到 **0.0001**
     *   才停下 ⇒ 因为旧口径下**偏置**段拿的是原 σ（0.2）而它的初始化尺度只有 0.25/√fanIn ≈ 0.02
     *   算出来的比值：`make` 给**每个**坐标（含偏置）的 init std = 0.25/√fanIn，而旧变异给偏置的是**原 σ**
     *   ⇒ σ=0.2 时偏置一步 = 自身 init 尺度的 0.8·√fan 倍（ctx 段 fan=113 ⇒ 8.5× ‖ policyHead 3.9×），
     *   权重段却只有 0.8× ⇒ 有一段被反复打散。**注意这一步是"为什么 σ 会崩"的解释**（B1 只给了 σ 崩 + 6/30 接受这两个事实，
     *   没给"打散偏置导致适应度不涨"的证据 ⇒ 这条要由 mutRel 那条臂来判，别提前当结论引用）。
     *   权重段虽然有 1/√fanIn 定标，但 σ 与"当前权重量级"无关，训练后期权重长大了同 σ 的相对扰动就越来越小。 */
    const only = mutMask();
    if (OPT.mutRel) {
      for (const s of L.seg) {
        if (only && !only.has(s.name)) continue;
        const k = (L.initScale / Math.sqrt(Math.max(1, L.fanIn[s.name]))) * sigma;
        for (let i = s.off; i < s.off + s.len; i++) q[i] += gauss() * k;
      }
      return q;
    }
    /* 权重按 1/sqrt(fanIn) 定标、偏置用原 σ ⇒ "同样一个 σ"在各段造成的输出扰动才同量级
     * （flat 变异在混结构上会被大扇入段 dominate —— 这正是本波要测的差）。 */
    for (const s of L.seg) {
      if (only && !only.has(s.name)) continue;
      const k = sigma / Math.sqrt(Math.max(1, L.fanIn[s.name]));
      const biasStart = s.off + s.len - biasLen(s);
      for (let i = s.off; i < s.off + s.len; i++) q[i] += gauss() * (i >= biasStart ? sigma : k);
    }
    return q;
  }
  function crossover(a, b) {
    const c = new Float64Array(a.length);
    if (OPT.mutMode === 'flat') { for (let i = 0; i < c.length; i++) c[i] = rngRef.r() < 0.5 ? a[i] : b[i]; return c; }
    /* 段级交叉：整段继承某一方 ⇒ 保留"每段各自已校准的尺度"，不打散结构 */
    const onlyC = mutMask();
    c.set(a);
    for (const s of L.seg) {
      const from = rngRef.r() < 0.5 ? a : b;
      for (let i = s.off; i < s.off + s.len; i++) c[i] = from[i];
    }
    return c;
  }

  /* ---- 容器：显式带 arch + dims + **结构代 gen** + **观测面维数 dof**（不再从长度反推形状 —— 那是 v7 的 shapeOf 病） ----
   * ⚑ 代 2 补 `gen` 的理由：同一份权重在两种接线下是**两张不同的网络**（代 1 每层从向量开头读权重）。
   *   长度对得上、arch 对得上，也不代表读出来是同一张网 ⇒ 必须单独一栏、对不上就拒读。
   * ⚑ `dof` 补的是另一半：obs3 换代（210→208 维、`shrink`、池化只算对手）时 `n` 不一定变，
   *   但**喂进去的向量含义变了** ⇒ 包必须自证它吃哪张脸，尺读的时候当场对账，别让旧包在新观测面上出数。
   * ⚑ 10-29 01:5x 抓到：这里原先硬写 `arch: 'S1'`，S1o（吃 obs3，5650 条）产出的包也被打成 S1
   *   ⇒ 下游按 `arch` 选输入面的尺（profile2）会拿错的那张脸去读。长度不同（5258≠5650）只挡住了"unpack 成功"，
   *   挡不住"有人照 arch 装错档再按长度报错"这种绕路。⇒ 标签一律**由实际布局写**，读的时候当场对账。 */
  function packDims() {
    const d = { seatH: L.seatH, actH: L.actH, hid: L.hid, hid2: L.hid2, input: L.input, inter: L.interK || 0, tinter: L.tinterK || 0, keyHead: L.keyHeadOn || 0, gen: L.gen, keySplit: L.keySplit };
    if (L.modeBiasOn) { d.modeBias = 1; d.modeKeys = L.modeKeys.slice(); }   /* 11-16（obs6.5）：模式偏置段随包走（漏了 ⇒ checkPack 按 16411 拒 16531） */
    if (L.tacBiasOn) d.tacBias = 1;                                          /* 11-29（obs6.5）：通用战术偏置段随包走 */
    if (L.seqOutV2) d.seqOutV2 = 1;
    if (L.bagFix) d.bagFix = 1;
    if (L.input === 'obs4' || L.input === 'obs5') d.dof = 292;   /* obs4/obs5：同一张特征 manifest（8×29 公开 + 60 自块，见 obs3.mjs dims） */
    else if (isO3Input(L.input)) d.dof = obs3Dims(R, L.input);
    if (L.norm) d.norm = L.norm;     /* 观测面维数由引擎卡表算，不让调用方手填（obs3b=505）*/
    return d;
  }
  function pack(p) {
    for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i])) throw new Error('pack: 参数 ' + i + ' 非有限（NaN/Inf）⇒ JSON.stringify 会静默写成 null、读回来变 0（11-10 种子包全零事故的根因），拒绝写盘');
    return { v: V_FOR_GEN[L.gen], arch: L.arch, dims: packDims(), a: Array.from(p), n: L.n,
      /* 参数块的**标注**：段表 + 每段"权重区/bias 区"的确切下标 ⇒ 任何下游（变异、冻结、蒸馏、审计）
        照这张表算，不必再各自复制一遍偏移算术（10-30 那条事故的根因就是"两处各写一遍下标"） */
      layout: { seg: L.seg.map((s) => ({ name: s.name, off: s.off, len: s.len })), fanIn: L.fanIn, n: L.n } };
  }
  function unpack(o) {
    if (!o || !Array.isArray(o.a) || o.a.length !== L.n) return null;
    if (o.v !== V_FOR_GEN[L.gen]) return null;
    if (genOf(o) !== L.gen) return null;                  /* 代对不上 ⇒ 宁可读不出 */
    if (o.arch && o.arch !== L.arch) return null;         /* 标签对不上 ⇒ 宁可读不出，不要静默错切 */
    if (isO3Input(L.input) && o.dims && o.dims.dof != null && o.dims.dof !== obs3Dims(R, L.input)) return null;
    const q = new Float64Array(L.n);
    for (let i = 0; i < L.n; i++) q[i] = o.a[i];
    return q;
  }
  function checkPack(o) {
    if (!o || !Array.isArray(o.a)) return { ok: false, reason: 'missing' };
    if (o.v !== V_FOR_GEN[L.gen]) return { ok: false, reason: 'version', got: o.v, want: V_FOR_GEN[L.gen] };
    if (o.a.length !== L.n) return { ok: false, reason: 'length', got: o.a.length, want: L.n };
    if (genOf(o) !== L.gen) return { ok: false, reason: 'gen', got: genOf(o), want: L.gen };
    if (o.arch && o.arch !== L.arch) return { ok: false, reason: 'arch', got: o.arch, want: L.arch };
    if (isO3Input(L.input) && o.dims && o.dims.dof != null && o.dims.dof !== obs3Dims(R, L.input)) {
      return { ok: false, reason: 'dof', got: o.dims.dof, want: obs3Dims(R, L.input) };
    }
    return { ok: true };
  }

  const prev = {};
  const OVERRIDES = ['paramCount', 'makePolicy', 'mutatePolicy', 'crossover', 'pack', 'unpack', 'checkPack',
    'forwardCands', 'chooseCandidates', 'shapeOf', 'value'];
  for (const k of OVERRIDES) prev[k] = P[k];
  P.paramCount = () => L.n;
  P.makePolicy = (scale) => make(L, rngRef.r, scale);
  P.mutatePolicy = mutatePolicy;
  P.crossover = crossover;
  P.pack = pack;
  P.unpack = unpack;
  P.checkPack = checkPack;
  /* ⚑⚑ **长度守卫**（10-29 03:0x 确诊的一条大修）：`shapeOf(v7)` 回的是 `{v:7, legacy:false}` ⇒
   *   `evo.js:21` 的 `LEGACY()` 判 false ⇒ 选择器走**现代分支** = `P.chooseCandidates` + `P.forwardCands`。
   *   我把这两个入口换成 2.0 实现之后，**v7 的包也被路由进来按 5258/5650 的偏移切它那 5689 条权重**
   *   （`scratch/route-check.mjs`：3 局 v7 自对局就打了 423 次 2.0 forward）。
   *   后果面：`profile2` 的参照行与**整张对手表**、`probe-cem-arm` 的 FIX_OPPS 与 holdout 对手、
   *   以及 rankfit 里"`policyChooserN(v7)` 走出来的轨迹"——**全都是被切坏的文在打的**，不是真冠军。
   *   ⇒ 规矩补成对称的一条：**长度不是本档的 params，一律交回原实现**（与 `value` 那条"2.0 向量当场抛"配成对）。 */
  P.forwardCands = function (state, pid, cands, params, opts2) {
    if (!params || params.length !== L.n) return prev.forwardCands.apply(null, arguments);
    return forwardCands(state, pid, cands, params, opts2);
  };
  P.chooseCandidates = function (state, pid, cands, params, opts2) {
    if (!params || params.length !== L.n) return prev.chooseCandidates.apply(null, arguments);   /* 引擎自己那份在 policy.js:732（exported 878）⇒ 交回它 */
    return chooseCandidates(state, pid, cands, params, opts2);
  };
  /* ⭐ **接线这一格是今天栽回去的地方**（10-28 晚，三波读数作废换来的）：
   *   `evo.js:21` 的 `LEGACY(params)` 写的是 `const sh = P.shapeOf(params); return !sh || sh.legacy === true;`
   *   ⇒ 2.0 的向量长度在 v7 的 `shapeOf` 表里查不到 ⇒ 返回 null ⇒ **判成"旧包"走旧口径**
   *     （`P.choose` + 脚本 `pickTargetN` 选目标），我覆盖的 `chooseCandidates/forwardCands` 一次都没被叫到，
   *     而 `fit` 照样出数、臂照样跑完 ⇒ "没崩"与"接上了"同形。
   *   修法：给 2.0 形状一个**显式**的 shapeOf（`legacy:false` ⇒ 走现代分支 = 候选体系），
   *   并把 `P.value` 这种"按 v7 偏移切片"的入口对 2.0 向量**当场抛**（宁可崩，不要静默错切）。 */
  P.shapeOf = function (params) {
    if (params && params.length === L.n) return { featS: L.selfDim, featA: L.actH, featN: L.ctxDim, legacy: false, arch2: true };
    return prev.shapeOf ? prev.shapeOf(params) : null;
  };
  P.value = function () {
    const params = arguments[3];
    if (params && params.length === L.n) {
      throw new Error('2.0 结构没有 v7 那种 (s,a) 单点 value()：请用 EpirusPolicy.forwardCands（逐候选集合打分）。' +
        '走到这里说明有代码在按 v7 偏移切 2.0 权重 ⇒ 宁可当场抛，不许静默错切。');
    }
    return prev.value.apply(null, arguments);
  };
  P.__arch2 = { L, OPT, rngRef, CNT, forwardCands, chooseCandidates, distillHead, restore() { for (const k of OVERRIDES) P[k] = prev[k]; delete P.__arch2; } };
  return P.__arch2;
}

/* ===== 接线自证（今天最贵的一格，写成一条可复跑的闸）=====
 * 只验"装上了、没崩"是不够的：三波作废的读数全都"没崩"。这条要的是**证据**：
 *   真打一局 ⇒ 2.0 的 forwardCands 必须被叫到（CNT 增加），且 `P.chooseCandidates` 走的是我这版。
 * 任何一处不成立 ⇒ 抛（训练工具里调用它 ⇒ 直接开不了臂，比跑完 40 分钟再发现强）。 */
export function verifyWired(W, A, opts) {
  const o = opts || {};
  const T = W.EpirusTrainer, P = W.EpirusPolicy, Play = W.EpirusPlay, R = W.EpirusRules, S = W.EpirusState;
  const before = A.CNT.forwards;
  let seed = 991;
  const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const p = P.makePolicy(0.25);
  let ccCalls = 0;
  const realCC = P.chooseCandidates;
  P.chooseCandidates = function () { ccCalls++; return realCC.apply(this, arguments); };
  /* 校准局**不许改变桌形**：先读回、用完还原（否则"验一下接线"这件事本身会把臂的口径挪走） */
  const modeWas = T.trainMode ? T.trainMode() : null;
  if (o.mode && T.setTrainMode) T.setTrainMode(o.mode);
  const r = T.scoreMemberN(p, T.buildOpps(p, 0.05), Number(o.games || 1), Number(o.n || 5), 0, 0, 0);
  if (modeWas && T.setTrainMode) T.setTrainMode(modeWas);
  P.chooseCandidates = realCC;
  const dForwards = A.CNT.forwards - before;
  const out = { forwards: dForwards, chooseCandidatesCalls: ccCalls, fit: r && r.fit };
  if (!(dForwards > 0 && ccCalls > 0)) {
    throw new Error('2.0 接线没生效：跑了一局但 forwardCands 被叫 ' + dForwards + ' 次、chooseCandidates ' + ccCalls +
      ' 次 ⇒ 训练环在走 v7/旧口径分支 ⇒ **本批不许开跑**（今天三波作废读数的同一个根因，见 arch2 里 shapeOf 那条注释）。');
  }
  void S; void Play; void R;
  return out;
}
