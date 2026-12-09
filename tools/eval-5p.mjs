/* Epirus 5 人局评测（P3.5「改考卷」）
 * 用法: node tools/eval-5p.mjs [每组合局数=12] [人数=5] [seed=77000] [冠军文件] [--pool=core|all] [--place=1]
 *   `--place=1`：额外印一行「名次·存活」（`tools/placement-lib.mjs` 的 placeScore/topHalf），**不改** 1st/top2/top3 的历史口径。
 *
 * 为什么不复用 tools/eval-3p.mjs（它有两个结构性缺陷，正是 REVIEW-3P §2-P3.5 说的"考卷"问题）：
 *   1) eval-3p 只取 **2 个脚本** 并循环填充所有对手座位 ⇒ 5 人局会把同一对脚本
 *      重复填满 4 个座位，"4 个对手"实际只有 2 种压力；
 *   2) 它的对手池里**没有深经济对手** —— `pickDeepSaver`（"会攒 + 会还手"）在 v1.3.30
 *      被静默删除、v1.3.55 才恢复。而池里剩下的 `pickFarmer` 只攒不还手、
 *      `pickHeavyFire` 会还手但不攒（ep<=2 使贵技能分支永不触发）
 *      ⇒ "不攒钱"在这张考卷上**没有任何惩罚来源**。
 *
 * 本工具：4 个**互不相同**的脚本组成对手场；池子显式包含 deepsaver；
 * 并把「含 / 不含深经济对手」的组合**拆开报**，让考卷本身的判别力可被检查。
 * 另附 **pickRandom 对照行**（同一张考卷下的基线），否则百分比无法解释。
 */
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
/* v1.5.71：对手名字→函数的单一来源（见下面 ALL 的构造） */
import { OPP_SPECS } from '../training/server/opp-pool.mjs';
/* §E142：脚本 chooser 的包装规则搬进单一来源（见下面 `asChooser`） */
import { makeAsChooser, pushTarget } from './bot-chooser-lib.mjs';
/* 2026-12-09（用户裁定）：入池测试统一用「名次分」。eval-5p 的 rank 仍走训练侧 `T.rankOf`（包强度口径，历史读数不动）；
 * `--place` 另按**存活名次**（tools/placement-lib.mjs）算一份，只加一行、不改任何既有列。 */
import { makePlacementTrack, placeScoreOf } from './placement-lib.mjs';

/* 位置参数：剔除 --flag（否则会被当成局数/人数） */
const ARGV = process.argv.slice(2).filter(function (a) { return !/^--/.test(a); });
const FLAG = {};
for (const a of process.argv.slice(2)) {
  const m = /^--([a-z0-9-]+)=?(.*)$/i.exec(a);
  if (m) FLAG[m[1]] = m[2] === '' ? '1' : m[2];
}
/* §E278（我复核 DS 的 v1.6.0 时补）：**臂身份旗标的大小写也是量具的一部分**。
 * 上面那条抽取式带 `/i` ⇒ `--pushFloor=0.6` 会被"收下"，但键名留着大写 F，而读侧写的是 `FLAG.pushfloor`
 * ⇒ 整条臂静默变成"这一档没开"的那一份复制品（实测 exit 0、一声不响；与 §E266 的 `--drainHp` 同一族，
 *   那一族当时只在 `--drainhp` 上钉了，正名出新名字 `--pushfloor` 时没人把纪律搬过去）。
 * ⇒ 凡是"去掉大小写就撞上名单里某个旗标"的写法一律 exit 2；不在名单里的名字不在这儿管（那是另一条路）。 */
/* ⚠ 名单里写的必须是**读侧的实际拼写**，不是"我以为的小写"：`--drainHp` 的正写带大写 H（读的是 `FLAG.drainHp`），
 *   `--eps-mode` 用连字符 ⇒ 若这里写成 `drainhp`/`epsmode`，这道守卫就会在**正确用法**上 exit 2（我第一版就这么错了，实测抓回）。
 *   `file` 不在名单里：落盘的 `#file=` 来自位置参数，不是旗标。 */
const IDENTITY_FLAGS = ['shipbigt', 'shipdrain', 'support', 'supportpick', 'supportskip', 'supportminep', 'eps', 'eps-tier', 'epsk', 'eps-mode', 'bigtpush', 'bigttgt',
  'pushrank', 'pushfloor', 'pushkey', 'pushminep', 'bigtcost', 'ban', 'drainHp', 'mode', 'place', 'swap', 'pool', 'every',
  'locknarrow', 'cursepush', 'topcards'];
const IDENTITY_BY_LOWER = {};
for (const k of IDENTITY_FLAGS) IDENTITY_BY_LOWER[k.toLowerCase()] = k;
/* 连字符也算量具的一部分（`--epsMode` / `--epsmode` 都读不到 `FLAG['eps-mode']`）⇒ 比对前先抹掉大小写与 `-`。
 * 名单里抹掉 `-` 之后没有两个键同名（由 D225⑧b 钉住这条"归一化不歧义"的前提）。 */
const IDENTITY_BY_NORM = {};
for (const k of IDENTITY_FLAGS) IDENTITY_BY_NORM[k.toLowerCase().replace(/-/g, '')] = k;
for (const a of process.argv.slice(2)) {
  const mm = /^--([A-Za-z0-9-]+)/.exec(a);
  if (!mm) continue;
  const want = IDENTITY_BY_LOWER[mm[1].toLowerCase()] || IDENTITY_BY_NORM[mm[1].toLowerCase().replace(/-/g, '')];
  if (want && mm[1] !== want) {
    console.error('⛔ 旗标 `--' + mm[1] + '` 写法不对（大小写或连字符）⇒ 正确写法是 `--' + want + '`（含糊拼写会落进一个**没人读**的键 ⇒ 整条臂静默等于上一档的复制品，拒跑）。');
    process.exit(2);
  }
}
const GAMES = Number(ARGV[0] || 12);
const N = Number(ARGV[1] || 5);
const SEED = Number(ARGV[2] || 77000);
const FILE = ARGV[3] || 'js/bundled-champion-3p.js';
const POOL_MODE = FLAG.pool || 'core';
/* `--topcards=<n>`（默认 12 ⇒ 打印与历史逐字同）：贴贴线要看的 `贴贴/天火/电磁炮` 都排在 12 名之后，
 *   截在前 12 就**看不见本次干预买到的东西**（2026-10-24 夜班 §E730：两开那臂出手种类 20→23，多的三种全在尾巴上）。 */
const TOPCARDS = FLAG.topcards == null ? 12 : Number(FLAG.topcards);
if (FLAG.topcards != null && !(Number.isInteger(TOPCARDS) && TOPCARDS >= 1 && TOPCARDS <= 60)) {
  console.error('⛔ --topcards 必须是 1..60 的整数（收到 `' + FLAG.topcards + '`）'); process.exit(2);
}

const sb = { console, Math, JSON, Object, Array, Number, String, Error, Infinity, isNaN, parseInt, parseFloat, Date, window: {} };
sb.globalThis = sb;
for (const f of ['js/core/rules.js', 'js/core/state.js', 'js/core/resolve.js', 'js/core/play.js',
  'js/train/bots.js', 'js/train/policy.js', 'js/train/policy2.js', 'js/train/evo.js']) {
  vm.runInNewContext(readFileSync(f, 'utf8'), sb, { filename: f });
}
const W = sb.window, P = W.EpirusPolicy, S = W.EpirusState, R = W.EpirusRules, T = W.EpirusTrainer, Bots = W.EpirusBots;
/* 只作推理层对照：开启现有 `beliefSearch`（不是新增层）。默认关 ⇒ 既有读数逐字不变。 */
if (FLAG.belief === '1') T.setBeliefSearch(1);
/* 只测量：把主体席的每次决策连同局面特征写成 JSONL；默认关。 */
const AUDIT = FLAG.audit === '1';
const PLACE = FLAG.place === '1';
const AUDIT_ROWS = [];
const AUDIT_OUT = FLAG.auditOut || 'scratch/audit-rare.jsonl';
if (AUDIT) process.on('exit', function () {
  try { writeFileSync(AUDIT_OUT, AUDIT_ROWS.map(function (r) { return JSON.stringify(r); }).join('\n') + '\n'); } catch (e) { console.error('audit write failed: ' + e.message); }
});

/* ===== §E255 费用表反事实：`--bigtcost=<n>`（不设 ⇒ 引擎读到的仍是出厂价，一行都不多跑）=====
 * 为什么在工具里改而不是在规则里改：`js/core/rules.js` 是指纹五件套，动它 = 规则换代、全部历史基线作废（仓里硬规矩）。
 * 这里只在**本进程内存里**改 `R.byKey[BIG_T].cost`，仓库文件一字不动 ⇒ 指纹不变；同形先例 `tools/probe-ep-reach.mjs:88`。
 * ⚠ 语义是"**整个世界**都变便宜了"（脚本对手也读同一张费用表）⇒ **跨世界的绝对电平不可比**，只许引世界内的配对差。 */
const BIGTCOST = FLAG.bigtcost == null ? null : Number(FLAG.bigtcost);
let FACTORY_BIGTCOST = null;
if (FLAG.bigtcost != null) {
  if (!Number.isInteger(BIGTCOST) || BIGTCOST < 0) {
    console.error('⛔ --bigtcost 必须是 ≥0 的整数（收到 `' + FLAG.bigtcost + '`）'); process.exit(2);
  }
  const def = R && R.byKey && R.SK ? R.byKey[R.SK.BIG_T] : null;
  if (!def || typeof def.cost !== 'number') {
    console.error('⛔ 改价反事实接不上：引擎里 `R.byKey[BIG_T].cost` 不是数字（读法大概已变 ⇒ 不许静默按出厂价出读数）'); process.exit(2);
  }
  FACTORY_BIGTCOST = def.cost;
  def.cost = BIGTCOST;
  /* 接线证据（判作用点，不判配置）：改完必须让**引擎自己**报出新价，否则就是"设了等于没设"（METHODOLOGY 第一条那一族）。 */
  const probe = S.computeCost(S.createState('multi', { next: T.mulberry32(7) }, N), 0, R.SK.BIG_T);
  const epSeen = probe && probe.ok !== false ? probe.ep : null;
  if (epSeen !== BIGTCOST) {
    console.error('⛔ 改价没生效：`computeCost` 仍报 大雷 ep=' + epSeen + '（要的是 ' + BIGTCOST + '）⇒ 有别的缓存在定价，本实验会量到假世界'); process.exit(2);
  }
  console.log('[bigtcost] 费用表反事实生效：大雷单价 **出厂 ' + FACTORY_BIGTCOST + ' → 本世界 ' + BIGTCOST + '**'
    + '（`computeCost` 回读 ep=' + epSeen + '；只在内存里，`js/core/*` 一字未动）'
    + ' ⚠ 所有席都在这个改价世界里 ⇒ 只引世界内配对差，不许引跨世界电平');
}

const src = readFileSync(FILE, 'utf8');
const mm = src.match(/window\.EPIRUS_CHAMPION_3P\s*=\s*(\{[\s\S]*?\})\s*;/);
if (!mm) { console.error('未找到 EPIRUS_CHAMPION_3P: ' + FILE); process.exit(1); }
const metaM = src.match(/window\.EPIRUS_CHAMPION_3P_META\s*=\s*(\{[\s\S]*?\})\s*;/);
const params = P.unpack(JSON.parse(mm[1]), true);
if (!params) { console.error('冠军包不兼容: ' + JSON.stringify(P.checkPack(JSON.parse(mm[1])))); process.exit(1); }
/* ===== §E136：`--swap=<第二粒包>@<回合R>` —— **不识别任何环境，只按"第几回合"换权重** =====
 * 为什么要这条：§E135 已经量到"桌面早期信息分不开这 33 个原型"（可分原型数最好 14/33，线在 25），
 * 于是"环境自适应"里剩下的可量版本就是**阶段条件化**。这条把决定权交给回合数，不需要任何识别能力。
 * ⚠ 默认关：不带 `--swap` 时走的必须还是原来那条 `T.policyChooserN(params, 0.15)`（门 D197 用"换包点写在终局之后
 *    ⇒ 与不换包**逐位相同**"钉住这件事），产品口径的量具不许被加一条悄悄生效的分支。 */
const SWAP = FLAG.swap || '';
let SWAP_FILE = '', SWAP_ROUND = 0, swapParams = null;
if (SWAP) {
  const at = SWAP.lastIndexOf('@');
  SWAP_FILE = at < 0 ? '' : SWAP.slice(0, at);
  SWAP_ROUND = at < 0 ? NaN : Number(SWAP.slice(at + 1));
  if (!SWAP_FILE || !existsSync(SWAP_FILE)) {
    console.error('--swap 要写成 `<第二粒包路径>@<回合R>`，且第二粒包必须存在（实测 `' + SWAP + '`）'); process.exit(2);
  }
  if (!isFinite(SWAP_ROUND) || SWAP_ROUND < 1 || Math.floor(SWAP_ROUND) !== SWAP_ROUND) {
    console.error('--swap 的回合必须是 ≥1 的整数（实测 `' + SWAP + '`）⇒ 拒绝拿"第 0 回合换包"当基线'); process.exit(2);
  }
  const src2 = readFileSync(SWAP_FILE, 'utf8');
  const m2 = /window\.EPIRUS_CHAMPION(?:_3P)?\s*=\s*(\{[\s\S]*?\})\s*;/.exec(src2);
  if (!m2) { console.error('--swap 的第二粒包里没有冠军外壳：' + SWAP_FILE); process.exit(2); }
  let p2 = null;
  try { p2 = P.unpack(JSON.parse(m2[1]), true); } catch (e) { p2 = null; }
  if (!p2) { console.error('--swap 的第二粒包不兼容（维度/版本）：' + SWAP_FILE); process.exit(2); }
  if (SWAP_FILE === FILE) { console.error('--swap 的第二粒包与主包是同一个文件 ⇒ 这一臂没有可测之差'); process.exit(2); }
  swapParams = p2;
}
/* ===== §E275（v1.5.334）：`--eps=<0..1>` + `--epsk=` + `--eps-mode=` = 给主体席**加探索剂量** =====
 * ⚠ 措辞纠偏（§E597 之后）：这一族旧话把 `--eps=0.2` 叫作"页面口径"，那个等号**已经不成立** ——
 *   页面默认档（`lv:regular`）现在吃 0.1 的回合斜坡，0.2 是**简单档**的剂量。要"玩家默认那个数"走 `--eps-tier=`。
 * 为什么这根旗标是**必须**的而不是可选：用户裁定摄魂那一档「是**仅调整探索时**软提升的窗口」⇒ 它只活在
 *   `policyChooserN` 的 ε 分支里；而本考卷默认 ε=0（贪心）⇒ 对它是**结构性失明**的，
 *   跑出来必然是"与关档逐字相同"，如果不印清 ε，就会被记成"这一档没效果"（= 记忆第十八条"门钉了行为 ≠ 考卷真有那个压力"的镜像）。
 * 缺省 `eps=0` ⇒ 走的还是原来那行 `policyChooserN(params, 0.15)`，既有臂一字不变。 */
const SHIP_EPS = FLAG.eps == null ? 0 : Number(FLAG.eps);
if (FLAG.eps != null && !(isFinite(SHIP_EPS) && SHIP_EPS >= 0 && SHIP_EPS <= 1)) {
  console.error('⛔ --eps 只能是 [0,1] 的数（0 = 考卷原口径·贪心；>0 = 带探索。注意别把 0.2 当"页面口径"：'
    + '页面默认档 lv:regular 是 0.1 的回合斜坡，0.2 是**简单档**的剂量 ⇒ 要页面默认值请给 `--eps-tier=`）；收到 `' + FLAG.eps + '`'); process.exit(2);
}
const SHIP_EPSK = FLAG.epsk == null ? 5 : Number(FLAG.epsk);
const SHIP_EPMODE = FLAG['eps-mode'] || (SHIP_EPS > 0 ? 'soft' : 'uniform');
/* ===== §E597（10-12 晚）：`--eps-tier=<DIFF_TIERS 的档 id>` = 把剂量**交给产品那张表** =====
 * 为什么现在必须有这根旗标：`--eps=0.2` 这个"页面口径"是 v1.5.141 时代的**常数**剂量，
 *   而默认档从 v1.5.298 起是回合斜坡、10-12 又把顶点降到 0.1 ⇒ 常数 0.2 今天是**简单档**的剂量，
 *   用它量的 Hp 已经不是"玩家默认拿到的那个数"（用户 10-12 17:4x：「调整了随机之后演化图的 Hp 也要调整了」）。
 * ⚠ 斜坡形状**不在这里再写一遍**：走 `Bots.tierEps(tier, round)`（`js/train/bots.js` 里那份，D153 钉它并判"全仓只许有一份"）。
 * ⚠ 与 `--eps` 互斥：两个来源同时给就拒绝出读数（宁可 exit 2，也不要"我以为控制住了剂量"）。 */
const EPS_TIER = FLAG['eps-tier'] || '';
/* ε 是否真在场（`--eps-tier=` 也算）：摄魂那一档的钩子埋在 ε 分支里，判"我看不见它"必须按这个，不能只按 SHIP_EPS */
const EPS_ACTIVE = SHIP_EPS > 0 || !!EPS_TIER;
if (EPS_TIER && FLAG.eps != null) {
  console.error('⛔ `--eps-tier=` 与 `--eps=` 不能同时给（剂量有两个来源 ⇒ 读数不知道自己是被什么量出来的）。收到 `--eps=' + FLAG.eps + '`');
  process.exit(2);
}
if (EPS_TIER && (FLAG.epsk != null || FLAG['eps-mode'] != null)) {
  console.error('⛔ `--eps-tier=` 已经把整组剂量（eps/epsK/epsMode/斜坡）交给 `DIFF_TIERS` 了，再单给 `--epsk`/`--eps-mode` '
    + '就是"表说了算还是我说了算"两可 ⇒ 拒绝出读数。要自己定剂量请用 `--eps=`。');
  process.exit(2);
}
/** 按档取剂量的主体席策略：每回合的 ε/epsK/epsMode 全部来自 `DIFF_TIERS`，第 1 回合走贪心分支当 ramp 档的 ε=0 */
function tierPolicy(prms, tierId) {
  const tier = (Bots.DIFF_TIERS || []).find(function (x) { return x.id === tierId; });
  if (!tier) {
    console.error('⛔ --eps-tier=' + tierId + ' 不在 `DIFF_TIERS` 里（在册：'
      + (Bots.DIFF_TIERS || []).map(function (x) { return x.id; }).join(' ‖ ') + '）');
    process.exit(2);
  }
  const mk = function (e) {
    return e > 0 ? T.policyChooserN(prms, 0.15, e, tier.epsK, tier.epsMode) : T.policyChooserN(prms, 0.15);
  };
  const byRound = { 1: mk(Bots.tierEps(tier, 1)), 2: mk(Bots.tierEps(tier, 2)), 3: mk(Bots.tierEps(tier, 3)) };
  return function (state, id, legal) { return byRound[Math.min(3, state.round)](state, id, legal); };
}
/** 主体席的 chooser：`makeSel()` 每局调一次 ⇒ 这里给的是"这一局用的策略对象" */
function subjectPolicy() {
  const a = EPS_TIER ? tierPolicy(params, EPS_TIER)
    : (SHIP_EPS > 0 ? T.policyChooserN(params, 0.15, SHIP_EPS, SHIP_EPSK, SHIP_EPMODE) : T.policyChooserN(params, 0.15));
  if (!swapParams) return a;
  const b = T.policyChooserN(swapParams, 0.15);
  return function (state, id, legal) { return (state.round >= SWAP_ROUND ? b : a)(state, id, legal); };
}
/* ⚠ `--swap` 只与"纯冠军主体"组合。其余主体改写（`--subject/--payload/--inject/--smart/--combo/--pure/--ban/--plan`）
 * 会各自接管主体席 ⇒ 若允许同时给，`--swap` 会被**静默忽略**（那比报错危险得多），所以在这里直接拒。
 * 这些 FLAG 在上面是后定义的 ⇒ 检查只能放在这里，不能挪到解析 `--swap` 的那一段。
 * ⚠ `--field` **不在**这个名单里：它只改对手场（`combos` 换成一组固定脚本），不碰主体席 ⇒
 *   与 `--swap` 兼容，而且它是唯一能把一臂压到"1 组 × 几局"的便宜口径（门 D197 靠它）。 */
if (swapParams && (FLAG.subject || FLAG.payload || FLAG.inject || FLAG.smart || FLAG.combo || FLAG.pure || FLAG.ban || FLAG.plan)) {
  console.error('--swap 只能单独用（它会与 --subject/--payload/--inject/--smart/--combo/--pure/--ban/--plan 抢主体席，'
    + '同时给就会被静默忽略）⇒ 拒绝出读数'); process.exit(2);
}

/* ---------- 对手池 ---------- */
/* v1.5.71：名字→函数**从训练池的单一来源派生**（`server/opp-pool.mjs` 的 `OPP_SPECS`），
 * 再补上只属于评测的器材（focusfire / minespam / cursestorm —— 它们故意不进训练池）。
 * 起因（又一个"加名字漏一处"）：`--field=targeter` 直接崩栈 —— 这个文件自己持有一份名字表，
 * 而 `opp-pool.mjs` 的文件头已记录过同类事故三次（v1.3.59 漏 worker、v1.4.8 漏 server、
 * v1.4.14 漏 eval-5p）。派生之后，往 OPP_SPECS 加对手就自动在评测里可见。 */
const EVAL_ONLY = [
  /* v1.3.60：集火脚本。转移伤害的价值 ∝ 本回合承伤 N，而 pickFocusFire 的注释写明
   * "当前 meta 里 N>=2 的唯一常见来源就是被集火" ⇒ 它是转移伤害的**前置条件提供者**。 */
  ['focusfire', Bots.pickFocusFire],
  /* v1.4.1：前置条件提供者（铺雷者 / 贴符咒+天火者），池里原先没有 ⇒ 藤甲的火弱、
   * 贴贴×天火这两条线在任何考卷上都测不到。 */
  ['minespam', Bots.pickMineSpam], ['cursestorm', Bots.pickCurseStorm]
];
const ALL = OPP_SPECS
  .map(function (o) { return [o.name, Bots[o.fn]]; })
  .concat(EVAL_ONLY);
/* 登记了名字但取不到函数 ⇒ **响亮报错**（不许静默剔除：那正是"漏一处"变成静默半开的老路） */
for (const kv of ALL) {
  if (typeof kv[1] !== 'function') {
    console.error('对手登记了但函数不存在: ' + kv[0] + '（核对 server/opp-pool.mjs 的 fn 与 js/train/bots.js 的导出）');
    process.exit(1);
  }
}
/* "深经济对手"的定义：会攒钱**并且**会把攒的钱换成重击。farmer 只攒不还手，不算。 */
const DEEP = { deepsaver: 1, heavyfire: 1 };
/* ===== E62（qoder 09-27 晚）：**反弹席**分箱 —— 只记录，不判 =====
 * 动因：`Ldemo` 上槽前已知"反弹墙里主动伤害 2.00/局 vs 在位 21.00"，而我昨夜那把
 * 环境尺复量到它对**反弹系**的胜率掉得最狠（`defreflectgun` 60%→21%、`reflectspam` 60%→41%）。
 * ⇒ 本分箱量的是**混合桌**（14,950 组合 × 4 局）里"至少一席反弹"的那一格，与"整桌都是反弹"是两场不同的仗。
 * ⚠ **09-28 更正（我原来把这条动因写成了"判据盲区"，那是错的）**：单型反弹场**早就有覆盖** ——
 *   `--field=reflectwall`（4 席 reflectspam · v1.4.7）+ `promote` 的反弹墙闸（v1.5.28）+ `champ-audit` 的 D 列（就是这一场的 1st 率）。
 *   真缺口不是"没有场"，是**这一场阻断的量选的是伤害/穿透落地（`pierceLand>0`、`dmgPerGame>0.5`），胜率只印不判**
 *   （v1.5.59 因"1st 被并列污染"把它降权）⇒ 实测线上包在 D 列 **0%**、被换下的旧包 **99%**（§E63）。
 *   另：G4 是 **8 格**（v1.5.129 加了「珠爆发」），其中仍没有反弹型反手格 —— 那句本来是对的，但它不等于"反弹场没尺"。
 * 严格口径：只算 `reflectspam`（脚本行为就是刷反弹）；`protowall`/`wall` 是墙不是反弹，不算。 */
const REFL = { reflectspam: 1 };
const CORE = ['random', 'defend', 'antidef', 'wall', 'farmer', 'heavyfire', 'deepsaver'];
const poolNames = (POOL_MODE === 'all') ? ALL.map(function (x) { return x[0]; }) : CORE;
const FN = {};
for (const kv of ALL) FN[kv[0]] = kv[1];
for (const nm of poolNames) if (!FN[nm]) { console.error('对手池里有未知脚本: ' + nm); process.exit(1); }

/* 所有 4 子集（每个对手场 4 个互不相同的脚本） */
const combos = [];
(function rec(start, cur) {
  if (cur.length === 4) { combos.push(cur.slice()); return; }
  for (let i = start; i < poolNames.length; i++) { cur.push(poolNames[i]); rec(i + 1, cur); cur.pop(); }
})(0, []);
/* `--every=N`（§E136）：**只取每第 N 个组合**，用来把"要跑 8 个臂"的实验压进可接受的时间。
 * 默认 1 ⇒ 数组逐位不变（不重新洗牌、不抽样偏移），所以老读数的口径不动。
 * 采样后**组合数会印在表头上**（下面那行 `全部 N 组合`），所以"我少跑了多少"不可能被藏起来。 */
const EVERY = Number(FLAG.every || 1);
if (!(EVERY >= 1) || !isFinite(EVERY) || Math.floor(EVERY) !== EVERY) {
  console.error('--every 必须是 ≥1 的整数（实测 `' + (FLAG.every || '') + '`）⇒ 拒绝拿一个含糊的采样率出结论'); process.exit(2);
}
/* 采样是**确定性的**（`i % EVERY === 0` ⇒ 同 seed 同池子内不同臂面对同一批桌子，配对才成立），
 * 但它**不是无偏的**：桌子按池子名字的字典序枚举，每第 7 张会采出一种**格点**，
 * 于是子集上的绝对水平可能与全池差 1pt 级别（§E136 实测：同一粒包全池 42.5% ‖ 每第 7 张 41.7%）。
 * ⇒ 落盘里必须带 `#every`，任何跨口径比较都要先问"是不是同一批桌子"（头部也会响亮印出来）。 */
if (EVERY > 1) {
  const kept = [];
  for (let i = 0; i < combos.length; i++) if (i % EVERY === 0) kept.push(combos[i]);
  combos.length = 0;
  for (const c of kept) combos.push(c);
}

/* ===== --field=<preset>：把对手场换成**能提供前置条件**的场（用户 2026-09-12 提出的问题）=====
 * 动机：转移伤害 / 藤甲 这类卡的价值是**条件性**的 ——
 *   转移伤害 的价值 ∝ 本回合承伤 N ⇒ 需要"被集火"或"被高伤单体打"；
 *   藤甲 的价值 = 目标下回合受**火焰**伤害 +1 ⇒ 需要同局有铺雷/天火来源。
 * 在中性考卷上它们的 Δ 会把"前置条件不存在"误读成"这张卡没用"。
 * 预设场用**允许重复**的 4 槽（默认考卷是 4 个互不相同的脚本，重复不了）。 */
/* 定向集火**主体座位**的攻击者（实验器材，不是可训练策略，故不进 bots.js）。
 * 为什么不能用现成的 pickFocusFire：它打"血量最低"的对手，4 个集火脚本会互相打成那个最低的
 * ⇒ 集火根本没集到主体身上。实测（v1.3.60）：focusfire 场主体场均承伤 1.50，
 * 反而**低于**中性场的 2.53，转移事件 0、火焰事件 0 —— 前置条件没造出来。 */
function makeFocusMe(seat) {
  return function (state, pid, legal) {
    if (seat === pid || !state.p[seat] || state.p[seat].hp <= 0) return Bots.pickRandom(state, pid, legal);
    const by = {};
    for (const l of legal) by[l.key] = l;
    /* 优先高伤单体（把单回合 N 抬到 2），否则枪（1 伤）。
     * 用户要测的正是"集火**或高伤害**"——两种来源都覆盖。 */
    for (const k of [R.SK.BIG_T, R.SK.RAILGUN, R.SK.TANK, R.SK.SNIPE, R.SK.DUAL_GUN, R.SK.GUN]) {
      if (by[k] && by[k].affordable) return { key: k, target: seat };
    }
    return { key: R.SK.JI, target: null };
  };
}
/* ===== --smart=<卡>:<条件> —— **正确用法**口径（用户 2026-09-12 问题的核心）=====
 * 为什么必须有它：`--inject` 是贪心的（能买就放）。对 转移伤害 这类**反应型**卡，
 * 贪心 = 每回合都放 = 全程不攻击 ⇒ 无论前置条件多充分都必然输。
 * 实测 regen=1 时贪心注入产出 370 次转移事件，1st 仍只有 3.9%（基线 19.4%）——
 * 那个数只证明"贪心误用很糟"，**不能**回答"这卡对不对"。
 * 条件写法：`2` = 上一回合我实际承伤 >= 2；`hp1` = 我 hp <= 1（濒死才转）。 */
const SMART = FLAG.smart || '';
const SM = SMART ? SMART.split(':') : null;
const SM_ST = { cand: 0, hit: 0, lastTakenSum: 0, fired: 0 };
function buildSmartSel() {   // 工厂函数（hoisted）：PAY_KEY 在**调用时**才解析，
  const k = PAY_KEY[SM[0]];  // 否则就是 TDZ —— 本会话第三次踩（ARGV / injectSel / 这里）
  if (!k) { console.error('--smart 未知卡: ' + SM[0] + '（可选: ' + Object.keys(PAY_KEY).join(' ') + '）'); process.exit(1); }
  const cond = SM[1] || '2';
  const hpMode = /^hp(\d+)$/.exec(cond);
  const thr = hpMode ? Number(hpMode[1]) : Number(cond);
  return function () {
    const inner = T.policyChooserN(params, 0.15);
    let seenRound = -1, evIdx = 0, curTaken = 0, lastTaken = 0;
    return function (state, pid, legal) {
      while (evIdx < state.events.length) {
        const e = state.events[evIdx++];
        if (e.type === 'damage' && e.to === pid) curTaken += e.amt;
      }
      if (state.round !== seenRound) { lastTaken = curTaken; curTaken = 0; seenRound = state.round; }
      SM_ST.cand++;
      const by = {};
      for (const l of legal) by[l.key] = l;
      const want = hpMode ? (state.p[pid].hp <= thr) : (lastTaken >= thr);
      if (want && by[k] && by[k].affordable) {
        SM_ST.hit++; SM_ST.lastTakenSum += lastTaken;
        return { key: k, target: T.pickTargetN(state, pid, k), target2: null };
      }
      return inner(state, pid, legal);
    };
  };
}
/* ===== --ban=<技能>：**消融（拿掉）** —— report 一直缺的镜像口径 =====
 * `--inject` 测的是"强制用它"，只有**冠军根本不用**的技能才需要它；
 * 而"冠军已经在用的技能"（hA9 的聚能环 5.5%、hB12 的大雷 1.8%、armB12f 的坦克 27%）
 * 唯一能测的办法是**把它从冠军手里拿掉**，看损失多少。对连招尤其重要：
 * 拿掉 聚能环 测的是它在自己策略里的作用，这跟"强制 spam 聚能环"完全不是一回事。
 * 实现：只过滤 chooser 拿到的 legal —— 冠军的 softmax 在剩余可负担动作上重算。 */
const BAN = FLAG.ban || '';
const BAN_ST = { dec: 0, legal: 0 };
function buildBanSel() {
  const k = PAY_KEY[BAN] || BAN;
  return function () {
    const inner = T.policyChooserN(params, 0.15);
    return function (state, pid, legal) {
      BAN_ST.dec++;
      if (legal.some(function (l) { return l.key === k && l.affordable; })) BAN_ST.legal++;
      const f = legal.filter(function (l) { return l.key !== k; });
      return inner(state, pid, f.length ? f : legal);
    };
  };
}

/* ===== --grant=<epN|elec|boom 用 + 连>：在 legalActions **之前**给主体开资源 =====
 * 专治"珠类技能测不了"：珠子按 R9' 回合末清空，补珠必须发生在 legal 之前。
 * ⚠️ 这是补贴，必须与**同样的 --grant 基线**对比（同一补贴下比"用它 vs 不用它"）。 */
const GRANT = FLAG.grant || '';
const GRANT_ST = { rounds: 0 };
function makeGrantHook(seat) {
  if (!GRANT) return undefined;
  const parts = GRANT.split('+');
  let epN = 0;
  for (const p of parts) { const m = /^ep(\d+)$/.exec(p); if (m) epN = Number(m[1]); }
  const elec = parts.indexOf('elec') >= 0, boom = parts.indexOf('boom') >= 0;
  return function (state) {
    const p = state.p[seat];
    if (!p || p.hp <= 0) return;
    GRANT_ST.rounds++;
    if (epN) p.ep = Math.max(p.ep, epN);
    if (elec) p.elec = Math.max(p.elec, 1);
    if (boom) p.boom = Math.max(p.boom, 1);
  };
}

/* ===== --pure=<技能>：**纯招主体**（"只出这一招 + ジ"）=====
 * 为什么 `--inject` 不够：它是"优先用它，买不起就回落到冠军策略"，而冠军策略里有枪
 * ⇒ 在反弹墙上照样被弹死。实测（v1.4.7，1400 局）`--inject=sword/snipe/railgun` 全是
 * **场均承伤 3.00 = 3 血上限、被弹回 3.00 次/局、终局血量 0.00**，与冠军本体逐位相同 ——
 * 也就是说那三个臂测的根本不是"激光剑能不能破墙"，而是"冠军策略里那 3 次枪"。
 * `--pure` 把 legal 限制到 {该技能, ジ}，才真正回答"单一卡片策略能不能破这堵墙"。 */
const PURE = FLAG.pure || '';
const PURE_ST = { dec: 0, hit: 0 };
function buildPureSel() {
  const k = PAY_KEY[PURE] || PURE;
  return function () {
    const inner = T.policyChooserN(params, 0.15);
    return function (state, pid, legal) {
      PURE_ST.dec++;
      const keep = legal.filter(function (l) { return l.key === k || l.key === R.SK.JI; });
      if (keep.some(function (l) { return l.key === k && l.affordable; })) PURE_ST.hit++;
      return inner(state, pid, keep.length ? keep : legal);
    };
  };
}

const REGEN = Number(FLAG.regen || 0);   // 每回合回 ep（0 = 与线上规则一致）
/* v1.4.0：--mode=<key>（multi=3血 / long=5血 / …）；--drainHp=N 覆盖摄魂指法的启用血量门槛。 */
const MODE = FLAG.mode || '';
const DRAINHP = Number(FLAG.drainHp || 0);
/* ⚠ 这面旗标的正写是 `--drainHp`（**大写 H**）：解析器按原样保留键名 ⇒ `--drainhp=3` 落进 `FLAG.drainhp`，
 *   没人读它 ⇒ 那一臂的"放宽窗口"根本不存在，读数却会归因给它（§E265 自我报告 #11：我今天就是这么写的，门 D223 ⑤i 当场判红）。
 *   含糊拼写一律 exit 2，不许降级成"当没写"。 */
if (FLAG.drainhp != null) {
  console.error('⛔ 拼写是 `--drainHp=`（大写 H），收到 `--drainhp=' + FLAG.drainhp + '` ⇒ 这面键不在解析表里、会被静默忽略，拒跑'); process.exit(2);
}
/* ===== §E271（v1.5.332 上线复核）：`--shipbigt=<0|1..12>` = 量**页面真正走的那段代码** =====
 * 与 `--bigtpush` 的区别不是措辞：`--bigtpush` 是**本工具在外面包的**一层（目标规则可选、自带窗口计数），
 *   而 `--shipbigt` 直接把 `js/train/evo.js` 里的 `BIGT_PUSH` 改成用户上线的那一档 ⇒ **冠军的出牌路径本身就带着这条规则**。
 * ⇒ 上线前的最后一道证据必须是这个口径：用量由**引擎的事件流**数出来（`champ.use`），不是工具的计数器；
 *   价格与 §E270 那张表若不一致，差的就是"工具外挂 vs 现网路径"这道缝（两份实现必漂移的那一族）。
 * ⚠ **v1.5.333 起这一档默认就是开的**（`evo.js` 的 `BIGT_PUSH` 非 0 ⇒ 引擎自己就开，数值以那里为准、这里不复制）⇒ "不设旗标"**不再等于出厂形状**：
 *   要拿"关掉档"当对照必须显式 `--shipbigt=0`。所以这里读的是**引擎回读到的有效档**，不是旗标原值。 */
const SHIPBIGT_RAW = FLAG.shipbigt;
const SHIPBIGT = SHIPBIGT_RAW == null ? null : Number(SHIPBIGT_RAW);
if (SHIPBIGT_RAW != null && !(SHIPBIGT === 0 || (Number.isInteger(SHIPBIGT) && SHIPBIGT >= 1 && SHIPBIGT <= 12))) {
  console.error('⛔ --shipbigt 只能是 0 或 1..12（0 = **显式关掉**；不设旗标 = 引擎默认档，数值只在 `evo.js` 里写一次 ⇒ 这里不复制；收到 `' + SHIPBIGT_RAW + '`）'); process.exit(2);
}
if (SHIPBIGT_RAW != null && FLAG.bigtpush != null) {
  console.error('⛔ --shipbigt 不能与 --bigtpush 同时给（一个是现网路径、一个是工具外挂，同时给就是把两个自由量捆在一起测）'); process.exit(2);
}
/* §E278：**引擎自己的默认档必须在 setter 之前回读**。原来那行告警写的是"不设旗标 = 默认 <旗标值>"，
 *   于是在 `--shipbigt=3` 的跑法里它宣称默认是 3（真默认 12）⇒ 印得像结论的错话比沉默更坏（记忆第二十六条②）。 */
const SHIP_DEFAULT = (typeof T.bigTPushOn === 'function') ? T.bigTPushOn() : null;
if (SHIPBIGT_RAW != null) {
  if (typeof T.setBigTPush !== 'function') { console.error('⛔ `EpirusTrainer.setBigTPush` 不存在 ⇒ 旗标没有生效对象，拒跑'); process.exit(2); }
  T.setBigTPush(SHIPBIGT);
}
/* **有效档由引擎回读**（记忆第二十条：旗标"生效了没"不许由工具自己印的 banner 判）。
   ⚠ `let` 而不是 `const`：下面还有一条"研究注入旗标 ⇒ 顶回 0"的规矩会改它（§E273）。 */
let SHIP_EFFECTIVE = (typeof T.bigTPushOn === 'function') ? T.bigTPushOn() : 0;
if (SHIPBIGT_RAW != null) {
  if (SHIP_EFFECTIVE !== SHIPBIGT) {
    console.error('⛔ `--shipbigt=' + SHIPBIGT + '` 没生效：引擎回读到 `BIGT_PUSH = ' + SHIP_EFFECTIVE + '`'); process.exit(2);
  }
  console.log('[shipbigt] 已按旗标改引擎档：`js/train/evo.js` 的 `BIGT_PUSH = ' + SHIP_EFFECTIVE + '`（0 = 关 · 引擎自己的默认档回读为 ' + SHIP_DEFAULT + '，不设旗标就是它）'
    + ' · 目标 = ep 最高的对手（平手取血少、再取座位号小）· 不消耗 `state.rng`'
    + ' · 用量由引擎事件数（`champ.use`），不是工具自己的计数器');
} else {
  console.log('[shipbigt] 未设旗标 ⇒ 走**引擎默认档** `BIGT_PUSH = ' + SHIP_EFFECTIVE + '`'
    + (SHIP_EFFECTIVE >= 1 ? '（v1.5.333 起默认开着 ⇒ 这一臂**不是**出厂形状，出厂形状要显式 `--shipbigt=0`）' : '（关着）'));
}
/* ===== §E646/§E648（路线 B）：`--support=<0|1|2>` = 送盾的**部署层先验**（引擎默认 0=关 ‖ **页面默认开档 2**，见 `js/ui/ui.js`）=====
 * 档 1 = 只改"给谁"：谓词 = 正在搓长招 `ringStreak≥1 ∨ ep≥minEp(默认 3)` **且 `hp>1`**；挑人形状由 `--supportpick` 定
 *   （`weighted`=按 ep 加权抽，v1.7.105 起的产品默认 ‖ `max`=永远取 ep 最大，§E643/§E647 在册那些数的形状，与量具 `tools/guard-the-charger.mjs` 的 `churnnoweak` 一字相同）；
 * 档 2 = 再加"挑不到时按 `skipP`（默认 0.6）的概率改攒"（`skipP=1` 就是 §E643 二 被量过的那一形；§E644 四 说强度收益大半来自少送本身）。
 * ⚠ 反过来那两种写法都被量过、都错：**挑血最少**兑现 0/235 ‖ 0/233，**随机给**3/210 ⇒ 濒死那一格救不回来，不许拿 `hp` 最低当判据。
 * 接线纪律照 `--shipbigt`：**先回读引擎默认档、再 setter、再校验真生效**，banner 印引擎回读值而不是旗标原值（§E278）——
 *   knobs 同一条纪律：给了就回读比对，**印出来的必须是引擎回读的那三个值**（否则"档 2"这个词在两种形状之间没有区分）。
 * ⚑ 这是**先验不是学到的**（用户 10-17 主语规矩）；对照臂必须显式 `--support=0`。 */
const SUPPORT_RAW = FLAG.support;
const SUPPORT = SUPPORT_RAW == null ? null : Number(SUPPORT_RAW);
if (SUPPORT_RAW != null && !(SUPPORT === 0 || SUPPORT === 1 || SUPPORT === 2)) {
  console.error('⛔ --support 只能是 0（关）/ 1（改送盾目标）/ 2（改目标 + 挑不到时按概率改攒）；收到 `' + SUPPORT_RAW + '`'); process.exit(2);
}
const SUPPORT_DEFAULT = (typeof T.supportPriorOn === 'function') ? T.supportPriorOn() : null;
/* §E648：knobs 也是量具的一维。`setSupportPriorKnobs` 在 v1.7.105 就有了但**全仓零调用**，
 *   于是"档 2"有两种形状（按 ep 加权抽 + 60% 改攒 ‖ 永远取 ep 最大 + 必然改攒），
 *   而 §E643/§E647 在册那些数量的是后者 ⇒ 没有这三根旗标，旧口径就再也复现不了（同一条命令指向另一个对象）。
 *   默认值一个都不给 ⇒ 走引擎默认（weighted/0.6/3）⇒ 在册的产品档读数逐字不变。 */
const KNOB_RAW = { pick: FLAG.supportpick, skipP: FLAG.supportskip, minEp: FLAG.supportminep };
const KNOB = {};
for (const k in KNOB_RAW) if (KNOB_RAW[k] != null && KNOB_RAW[k] !== '') KNOB[k] = KNOB_RAW[k];
if (Object.keys(KNOB).length && typeof T.setSupportPriorKnobs !== 'function') {
  console.error('⛔ 引擎没导出 `setSupportPriorKnobs` ⇒ knobs 旗标没有生效对象，拒跑'); process.exit(2);
}
if (Object.keys(KNOB).length) {
  try { T.setSupportPriorKnobs(KNOB); } catch (e) { console.error('⛔ knobs 被引擎拒：' + e.message); process.exit(2); }
  const kb = T.supportPriorKnobs();
  const want = { minEp: KNOB.minEp == null ? kb.minEp : Number(KNOB.minEp),
    skipP: KNOB.skipP == null ? kb.skipP : Number(KNOB.skipP), pick: KNOB.pick == null ? kb.pick : KNOB.pick };
  if (kb.minEp !== want.minEp || kb.skipP !== want.skipP || kb.pick !== want.pick) {
    console.error('⛔ knobs 没生效：要 `' + JSON.stringify(want) + '`，引擎回读 `' + JSON.stringify(kb) + '`'); process.exit(2);
  }
}
if (SUPPORT_RAW != null) {
  if (typeof T.setSupportPrior !== 'function') { console.error('⛔ `EpirusTrainer.setSupportPrior` 不存在 ⇒ 旗标没有生效对象，拒跑'); process.exit(2); }
  T.setSupportPrior(SUPPORT);
  const SUPPORT_EFFECTIVE = T.supportPriorOn();
  if (SUPPORT_EFFECTIVE !== SUPPORT) {
    console.error('⛔ `--support=' + SUPPORT + '` 没生效：引擎回读 `SUPPORT_PRIOR = ' + SUPPORT_EFFECTIVE + '`'); process.exit(2);
  }
  const kb = T.supportPriorKnobs();
  console.log('[support] 已按旗标改引擎档：`SUPPORT_PRIOR = ' + SUPPORT_EFFECTIVE + '`（引擎自己的默认档回读为 ' + SUPPORT_DEFAULT + '）'
    + '‖ 档 1 = 只改 holo 目标 ‖ 档 2 = 再加"挑不到时按 `skipP` 的概率改攒" ‖ 不消耗 `state.rng`'
    + '‖ **knobs（引擎回读）= pick=' + kb.pick + ' skipP=' + kb.skipP + ' minEp=' + kb.minEp + '**'
    + (SUPPORT === 2 && kb.pick === 'max' && kb.skipP === 1 ? ' ⇒ 这一臂是 §E643/§E647 那个**严档**形状' : ''));
} else {
  const kb0 = (typeof T.supportPriorKnobs === 'function') ? T.supportPriorKnobs() : null;
  console.log('[support] 未设旗标 ⇒ 走**引擎默认档** `SUPPORT_PRIOR = ' + SUPPORT_DEFAULT + '`（0 = 引擎默认关；**页面另有默认，见 `js/ui/ui.js`**）'
    + (kb0 ? ' ‖ knobs 默认 = pick=' + kb0.pick + ' skipP=' + kb0.skipP + ' minEp=' + kb0.minEp : '')
    + ' ⇒ 这一臂不带动作先验');
}
/* ===== §E275（v1.5.334）：`--shipdrain=<0|1..12>` = 量**摄魂的"残血软提升"档**（现网路径，不是工具外挂）=====
 * 与大雷那档的区别写死在引擎里（`evo.js` 的 `drainPushWants` + `epsMode==='soft'` 那一支）：
 *   **不强推落子**，只在探索集里多给它一格；窗口 = **自己 hp≤1 且这张牌此刻可付**（`mode.drainHpMax` 一个字都不改）。
 * ⚠ 所以它**只在 ε>0（探索口径）时看得见**：ε=0 的考卷臂上这一档结构性不触发 ⇒ 那格读数必须被拒，不许被记成"没效果"。 */
const SHIPDRAIN_RAW = FLAG.shipdrain;
const SHIPDRAIN = SHIPDRAIN_RAW == null ? null : Number(SHIPDRAIN_RAW);
if (SHIPDRAIN_RAW != null && !(SHIPDRAIN === 0 || (Number.isInteger(SHIPDRAIN) && SHIPDRAIN >= 1 && SHIPDRAIN <= 12))) {
  console.error('⛔ --shipdrain 只能是 0 或 1..12（0 = 关；N = 每 N 个残血窗口软提升一次；收到 `' + SHIPDRAIN_RAW + '`）'); process.exit(2);
}
if (SHIPDRAIN_RAW != null) {
  if (typeof T.setDrainPush !== 'function') { console.error('⛔ 引擎没有 `setDrainPush` ⇒ 旗标没有生效对象，拒跑'); process.exit(2); }
  T.setDrainPush(SHIPDRAIN);
  if (T.drainPushOn() !== SHIPDRAIN) {
    console.error('⛔ `--shipdrain=' + SHIPDRAIN + '` 没生效：引擎回读 `DRAIN_PUSH = ' + T.drainPushOn() + '`'); process.exit(2);
  }
}
const DRAIN_EFFECTIVE0 = (typeof T.drainPushOn === 'function') ? T.drainPushOn() : 0;
let DRAIN_EFFECTIVE = DRAIN_EFFECTIVE0;
if (SHIPDRAIN_RAW != null) {
  console.log('[shipdrain] 引擎档 = ' + DRAIN_EFFECTIVE + '（0 = 关）· 窗口 = 自己 hp≤1 **且这张牌可付**（不改 `drainHpMax` ⇒ 不是改规则）'
    + '· 机制 = 只在 ε 分支里把这张牌**并入探索集**（软提升，不强推）· 本臂 ε=' + (EPS_TIER ? '档位 ' + EPS_TIER + ' 给的剂量' : SHIP_EPS + (SHIP_EPMODE ? '/' + SHIP_EPMODE : '')));
  if (DRAIN_EFFECTIVE >= 1 && !EPS_ACTIVE) {
    console.error('⛔ `--shipdrain>=1` 但 ε=0 ⇒ 这一档在贪心里**永不触发**，跑出来必然与关档逐字相同（= 一根静默失效的旗标）。'
      + '要量它就给**带探索的剂量**：首选产品那张表 `--eps-tier=lv:regular`（页面默认档，0.1·斜坡）；'
      + '硬写 `--eps=0.2 --eps-mode=soft` 量的是**简单档**，不是页面默认档（对照臂同样要给）。');
    process.exit(2);
  }
}
/* ===== 2026-10-24 夜班（千问 #56）：`--locknarrow=<0|1>` ‖ `--cursepush=<0|1..12>` = 贴贴/天火那两档进**强度尺** =====
 * 病：这两档（v1.8.32/33 落的 `LOCK_NARROW`/`CURSE_PUSH`，钩子在 `evo.js` 的 `epsMode==='soft' && eps>0` 那一支）
 *   此前**只有机制尺** `tools/probe-sticker-injection.mjs` 打得开 ⇒ 强度尺吃不到 ⇒ "开档有没有代价"这一问**根本没有入口**
 *   （§E729 预注册的第 0 步：没有这一步，任何"没代价"的说法都是拿机制尺的数冒充强度尺的数）。
 * 形状逐字照上面的 `--shipdrain`：setter 不存在 ⇒ 拒跑 ‖ 设了必须回读一致 ‖ **开了而 ε 不在场 ⇒ exit 2**
 *   （ε=0 跑出来必然与关档逐字相同 = 一根静默失效的旗标 ⇒ 那一格只能记"读不出"，不许记成"没代价"）。
 * 两个旗标都不设 ⇒ 一行都不多跑，出厂逐位不变（`LOCK_NARROW=0`/`CURSE_PUSH=0` 是出厂档）。 */
const LOCKNARROW_RAW = FLAG.locknarrow, CURSEPUSH_RAW = FLAG.cursepush;
const LOCKNARROW = LOCKNARROW_RAW == null ? null : Number(LOCKNARROW_RAW);
const CURSEPUSH = CURSEPUSH_RAW == null ? null : Number(CURSEPUSH_RAW);
if (LOCKNARROW_RAW != null && !(LOCKNARROW === 0 || LOCKNARROW === 1)) {
  console.error('⛔ --locknarrow 只能是 0（出厂：锁上即作废本回合探索）或 1（锁上只许在链内键里探索）；收到 `' + LOCKNARROW_RAW + '`'); process.exit(2);
}
if (CURSEPUSH_RAW != null && !(CURSEPUSH === 0 || (Number.isInteger(CURSEPUSH) && CURSEPUSH >= 1 && CURSEPUSH <= 12))) {
  console.error('⛔ --cursepush 只能是 0 或 1..12（0 = 关；N = 每 N 个 ep≥3 窗口把贴贴**并入探索集**一次，不强推落子）；收到 `' + CURSEPUSH_RAW + '`'); process.exit(2);
}
if ((LOCKNARROW_RAW != null || CURSEPUSH_RAW != null) && (typeof T.setLockNarrow !== 'function' || typeof T.setCursePush !== 'function')) {
  console.error('⛔ 引擎没导出 `setLockNarrow`/`setCursePush` ⇒ 这两根旗标没有生效对象，拒跑'); process.exit(2);
}
const STICKER_DEFAULT = {
  narrow: (typeof T.lockNarrowOn === 'function') ? T.lockNarrowOn() : null,
  push: (typeof T.cursePushOn === 'function') ? T.cursePushOn() : null
};
if (LOCKNARROW_RAW != null) {
  try { T.setLockNarrow(LOCKNARROW); } catch (e) { console.error('⛔ 窄锁档被引擎拒：' + e.message); process.exit(2); }
  if (T.lockNarrowOn() !== LOCKNARROW) {
    console.error('⛔ `--locknarrow=' + LOCKNARROW + '` 没生效：引擎回读 `LOCK_NARROW = ' + T.lockNarrowOn() + '`'); process.exit(2);
  }
}
if (CURSEPUSH_RAW != null) {
  try { T.setCursePush(CURSEPUSH); } catch (e) { console.error('⛔ 软注入档被引擎拒：' + e.message); process.exit(2); }
  if (T.cursePushOn() !== CURSEPUSH) {
    console.error('⛔ `--cursepush=' + CURSEPUSH + '` 没生效：引擎回读 `CURSE_PUSH = ' + T.cursePushOn() + '`'); process.exit(2);
  }
}
const STICKER_EFF = { narrow: (typeof T.lockNarrowOn === 'function') ? T.lockNarrowOn() : 0, push: (typeof T.cursePushOn === 'function') ? T.cursePushOn() : 0 };
if (LOCKNARROW_RAW != null || CURSEPUSH_RAW != null) {
  console.log('[sticker] 已按旗标改引擎档（现网路径，不是工具外挂）：`LOCK_NARROW = ' + STICKER_EFF.narrow + '`（出厂 ' + STICKER_DEFAULT.narrow + '）'
    + ' ‖ `CURSE_PUSH = ' + STICKER_EFF.push + '`（出厂 ' + STICKER_DEFAULT.push + '）'
    + '· 机制 = 窄锁只改"锁上之后允许在链内键里探索"；软注入只在 ε 分支里把贴贴**并入探索集**（不强推）'
    + '· 本臂 ε=' + (EPS_TIER ? '档位 ' + EPS_TIER + ' 给的剂量' : SHIP_EPS + (SHIP_EPMODE ? '/' + SHIP_EPMODE : '')));
  if ((STICKER_EFF.narrow >= 1 || STICKER_EFF.push >= 1) && !EPS_ACTIVE) {
    console.error('⛔ 贴贴两档开了（narrow=' + STICKER_EFF.narrow + ' push=' + STICKER_EFF.push + '）而 ε 不在场 ⇒ 钩子在 `epsMode===soft && eps>0` 那一支，'
      + '这一臂必然与关档**逐字相同**（= 一根静默失效的旗标）。**要量代价就得给带探索的剂量**：首选产品那张表 `--eps-tier=lv:regular`（页面默认档）。');
    process.exit(2);
  }
  /* 统计计数器复位 ⇒ 本臂的 `windows/applied/narrowed` 不被上一臂污染（机制尺那边同一纪律） */
  if (typeof T.resetLockNarrowStat === 'function') T.resetLockNarrowStat();
  if (typeof T.resetCursePushStat === 'function') T.resetCursePushStat();
} else {
  console.log('[sticker] 未设旗标 ⇒ 走**出厂档** `LOCK_NARROW = ' + STICKER_DEFAULT.narrow + '` ‖ `CURSE_PUSH = ' + STICKER_DEFAULT.push + '`'
    + (STICKER_DEFAULT.narrow === 1 || STICKER_DEFAULT.push >= 1
      ? '（2026-10-24 夜班起两档已开出厂 ⇒ 这一臂**就是**开档的形状；要量"关档"给 `--locknarrow=0 --cursepush=0`）'
      : '（两档默认 0 ⇒ 逐位不变）'));
}
if (MODE && !R.MODES[MODE]) { console.error('--mode 未知: ' + MODE + '（可选: ' + Object.keys(R.MODES).join(' ') + '）'); process.exit(1); }
if (DRAINHP > 0) { R.MODES[MODE || 'multi'].drainHpMax = DRAINHP; }
const FIELD = FLAG.field || '';
const FIELDS = {
  focusfire: ['focusfire', 'focusfire', 'focusfire', 'focusfire'],
  focusme:   ['focusme', 'focusme', 'focusme', 'focusme'],   // 4 个定向打主体的攻击者（太狠：实测冠军 5th 95%，秒杀）
  /* N=4 会把主体第 1~2 回合就打死，什么也测不到；转移伤害的盈亏平衡点是 **N≥2**
   * （承伤 N 时省 N + 转出 N = 摆幅 2N，每ジ收益 N；枪是每ジ 1 ⇒ N≥1 就该赚，
   *  实测 avg 每次只转 1 点，真实条件是"同回合有 ≥2 点可转"）⇒ 用 2 个攻击者 + 2 个中性。 */
  focusme2:  ['focusme', 'focusme', 'random', 'defend'],
  tank:      ['tankline', 'tankline', 'tankline', 'tankline'],
  mine:      ['aggro', 'defend', 'antidef', 'wall'],    // 这四个脚本都有铺雷分支（bots.js:114/125/146/214）
  minespam:  ['minespam', 'minespam', 'minespam', 'minespam'],   // v1.4.1：饱和火焰源（专精铺雷者 ×4）
  cursestorm:['cursestorm', 'cursestorm', 'cursestorm', 'cursestorm'],
  /* v1.4.7：四种"单一防御墙"（4 个座位同一种，允许重复）——复验第十轮复核的头号发现 */
  reflectwall:['reflectspam', 'reflectspam', 'reflectspam', 'reflectspam'],
  guardwall:  ['guardspam', 'guardspam', 'guardspam', 'guardspam'],
  baguawall:  ['baguaspam', 'baguaspam', 'baguaspam', 'baguaspam'],
  protowall:  ['protowall', 'protowall', 'protowall', 'protowall'],
  /* v1.4.11：4 个开环经济流 —— 用来测"小雷反制聚能环"这条线的价值（用户指出：小雷不是陷阱卡，
   * 最典型的用法就是打掉别人的环）。 */
  ringwall:   ['ringspam', 'ringspam', 'ringspam', 'ringspam'],
  /* 半墙：2 个开环 + 2 个普通进攻，避免纯经济场退化 */
  ringmix:    ['ringspam', 'ringspam', 'aggro', 'random'],
  /* v1.5.71（第五轮复核 §4-1/§4-2）：**会瞄人的对手**场 —— 复核反向验证的现成器材。
   * 复核实测：给 4 席对手加一条"谁用狙击就瞄谁"的规则 ⇒ 候选 v17-146 的夺冠率 30% → 0%
   * ⇒ 这条场就是"狙击专精是不是假优势"的判决实验（`--field=targeter` vs 默认 A 考卷）。
   * `sniperwall` = 4 席狙击专精（量生存/胜率；**没有靶向判别力**，见 tools/probe-sniper.mjs）；
   * `snipermix` = 1 席狙击 + 3 席只攒不还手 = 探针里的"混合场"（低压力场里出不出手）。 */
  targeter:   ['targeter', 'targeter', 'targeter', 'targeter'],
  sniperwall: ['snipespam', 'snipespam', 'snipespam', 'snipespam'],
  snipermix:  ['snipespam', 'farmer', 'farmer', 'farmer'],
  /* v1.5.36（第三方复核 §4-1/§4-2）：
   * mix4 = **4 个不同风格同时在场**（最接近"人来打"的构造；A 考卷一局只面对 1~2 个脚本 ⇒ 对这类退化完全无感）；
   * farmerwall = **4 席只按ジ**（"面对不还手的对手它自己也不动手"这个从 v1.5.17 就存在的空洞，此前没有任何指标覆盖）。 */
  mix4:       ['aggro', 'defend', 'wall', 'farmer'],
  farmerwall: ['farmer', 'farmer', 'farmer', 'farmer'],
  /* 千问 · 11-01（用户命题"纯靠环+大雷的冠军会被短包快速杀掉，等不到用大雷的时候"）：
   *   gunwall = 4 席主攻枪（`gunspam`：1 ジ 的枪、压血量最高者，v1.5.90 实测能把线上冠军打死 65%）；
   *   snipegun = 2 席狙击专精 + 2 席主攻枪（两条**短程**线混合，都不需要攒东西）。
   * 两枚都用已登记脚本（`OPP_SPECS` ⇒ `ALL`），零新代码；这一档量的不是"胜率好不好"，
   *   而是**死之前那一手有没有轮到**（看输出里的 平均回合 与 出手分布里大雷/环的次数）。 */
  gunwall:    ['gunspam', 'gunspam', 'gunspam', 'gunspam'],
  snipegun:   ['snipespam', 'snipespam', 'gunspam', 'gunspam']
};
if (FIELD) {
  if (!FIELDS[FIELD]) { console.error('--field 未知: ' + FIELD + '（可选: ' + Object.keys(FIELDS).join(' ') + '）'); process.exit(1); }
  combos.length = 0;
  combos.push(FIELDS[FIELD]);
}

/* 脚本 chooser 包一层：与 evo.wrapBotN 同规则，但**保留脚本自己选的目标**
 * （v1.3.55 修好了 wrapBotN；评测原先为了避免反过来依赖被测代码而独立实现了一份，
 *  §E142 起这份搬进 `tools/bot-chooser-lib.mjs` 当唯一来源 —— 两份同构实现漂移的话，
 *  "评测里的对手"和"探针里的对手"就不是同一种对手，而 §E142 的 `oracle − best_single` 要求 33 个原型用同一套对手规则。
 *  行为逐字不变由门 D200 钉（改动前后 stdout 逐字相同）。 */
const asChooser = makeAsChooser({ T: T, R: R });

function runSubject(makeSel, label) {
  const ranks = new Array(N).fill(0);
  const seatFirst = new Array(N).fill(0), seatGames = new Array(N).fill(0);
  const use = {}, cost3Picks = { n: 0 };
  const epBands = [0, 0, 0, 0];          // 决策时的 ep 分带：0-1 / 2-4 / 5-9 / 10+
  let maxEp = 0, epGe3 = 0, decisions = 0;
  let deepGames = 0, deepFirst = 0, shallowGames = 0, shallowFirst = 0;
  /* 反弹席分箱与深经济分箱**可以同真**（一桌里既能有大雷/重火力也能有反弹）⇒ 不用 else。 */
  let reflGames = 0, reflFirst = 0, noreflGames = 0, noreflFirst = 0;
  let total = 0;
  /* v1.3.60 前置条件自检：没有这三个数，"条件性卡的 Δ" 无法解释 ——
   * 中性场上 转移伤害 的 Δ=−30.8pt 完全可能只是"前置条件不存在"。 */
  let takenSum = 0, transferEv = 0, fireEv = 0, takenGames = 0, roundSum = 0;
  /* v1.4.7 机制读数（第十轮复核 §3.2/3.3 用的量）：自己的攻击被弹回几次、平局率、终局血量。
   * `reflect` 事件的语义是 {to: 格挡持有者(墙), from: 攻击者(主体)} ⇒ 数 from===seat 就是"我被打回"。 */
  let reflectSelf = 0, drawGames = 0, hpEndSum = 0;
  /* v1.5.58（第五轮复核 §4-1）：`1st` 走 rankOf ⇒ **并列算第一**（'熬满'场里多打 1 点伤害就第一）。
   * 并报严格口径：严胜 = 引擎判我们赢；并列 = 名次第一但引擎没判我们赢。 */
  let strictFirst = 0, tieOnlyFirst = 0;
  let placeSum = 0, placeN = 0, placeTop2 = 0, placeTopHalf = 0;
  /* §E136 配对区间要用**逐桌子**的命中数（汇总百分比算不出配对差，§E137 那种"未配对 SE"只能偏保守地板）。
   * 每桌三个计数器是**无条件**累计的（不改任何判据、不改 stdout），只有给了 `--dump-per=<file>` 才落盘
   *   ⇒ 不带旗标时逐字输出与老版本完全相同（门 D197 ②/⑤、D198 ⑪′ 钉的就是"逐字"而不是"大致"）。 */
  const perCombo = [];
  for (const combo of combos) {
    let cGames = 0, cFirst = 0, cStrict = 0;
    const hasDeep = combo.some(function (nm) { return !!DEEP[nm]; });
    const hasRefl = combo.some(function (nm) { return !!REFL[nm]; });
    for (let g = 0; g < GAMES; g++) {
      const seat = g % N;
      /* ⚠️ 必须把"对手槽位"相对座位旋转：否则 combo 的第 k 个脚本总是坐在固定几个座位上，
       * 座位率与脚本强度**混淆**在一起，测出来的"座位偏置"分不清是引擎偏置还是脚本排布。
       * combo 长 4、座位 5，gcd(4,5)=1 ⇒ 取 GAMES 为 20 的倍数时 (槽位,座位) 恰好全覆盖。 */
      const rot = g % combo.length;
      const field = combo.slice(rot).concat(combo.slice(0, rot));
      const choosers = [];
      let oi = 0;
      const sel = makeSel();
      for (let pid = 0; pid < N; pid++) {
        if (pid === seat) {
          choosers.push(function (state, id, legal) {
            const ep = state.p[id].ep;
            decisions++;
            if (ep > maxEp) maxEp = ep;
            if (ep >= 3) epGe3++;
            epBands[ep <= 1 ? 0 : (ep <= 4 ? 1 : (ep <= 9 ? 2 : 3))]++;
            const a = sel(state, id, legal);
            const c = S.computeCost(state, id, a.key);
            use[a.key] = (use[a.key] || 0) + 1;
            if (c && c.ok && c.ep >= 3) cost3Picks.n++;
            return a;
          });
        } else {
          const nm = field[oi % field.length];
          /* v1.5.71：场里出现未登记的名字必须**报错点名**，不许崩栈
           * （`--field=targeter` 曾因漏登记而 `asChooser(undefined)` 抛栈，真因被埋掉）。 */
          if (nm !== 'focusme' && !FN[nm]) {
            console.error('--field 里的对手未登记: ' + nm + '（可选: ' + ALL.map(function (x) { return x[0]; }).join(' ') + '）');
            process.exit(1);
          }
          choosers.push(asChooser(nm === 'focusme' ? makeFocusMe(seat) : FN[nm]));
          oi++;
        }
      }
      /* --regen=N：每回合给所有人 +N ep（对应 evo.regenForGame 的补贴切片）。
       * 用途：检验"某张卡难用"到底是**卡本身**的问题，还是**攒不起钱**（经济锁）的问题。 */
      const GOPT = {};
      if (REGEN) GOPT.regen = REGEN;
      if (MODE) GOPT.mode = MODE;
      const grantHook = makeGrantHook(seat);      // 钩子要捕获本局座位，故在循环内构造
      if (grantHook) GOPT.onRoundStart = grantHook;
      const trk = PLACE ? makePlacementTrack() : null;
      if (trk) GOPT.onTurn = trk.onTurn;
      const r = T.oneGameN(choosers, SEED + g * 977 + total, N, Object.keys(GOPT).length ? GOPT : undefined);
      const rank = T.rankOf(r.state, seat, SEED + g * 977 + total);   // v1.3.57: 名次平局用本局种子洗牌（pid 中性）
      ranks[rank - 1]++;
      if (trk) { const rk2 = trk.ranks(r.state)[seat]; placeN++; placeSum += placeScoreOf(rk2, N); if (rk2 <= 2) placeTop2++; if (rk2 <= Math.ceil(N / 2)) placeTopHalf++; }
      if (r.winner === seat) strictFirst++;
      else if (rank === 1) tieOnlyFirst++;
      seatGames[seat]++; if (rank === 1) seatFirst[seat]++;
      if (hasDeep) { deepGames++; if (rank === 1) deepFirst++; }
      else { shallowGames++; if (rank === 1) shallowFirst++; }
      if (hasRefl) { reflGames++; if (rank === 1) reflFirst++; }
      else { noreflGames++; if (rank === 1) noreflFirst++; }
      for (const e of r.state.events) {
        if (e.type === 'damage' && e.to === seat) takenSum += e.amt;
        if (e.type === 'damage' && (e.via === R.SK.MINE || e.via === R.SK.FIRESTORM)) fireEv++;
        if (e.type === 'transfer') transferEv++;
        if (e.type === 'reflect' && e.from === seat) reflectSelf++;
      }
      if (r.winner === 'draw') drawGames++;
      hpEndSum += Math.max(0, r.state.p[seat].hp);
      takenGames++; roundSum += r.rounds;
      cGames++; if (rank === 1) cFirst++; if (r.winner === seat) cStrict++;
      total++;
    }
    perCombo.push({ names: combo.join(','), games: cGames, first: cFirst, strict: cStrict });
  }
  const pct = function (x, y) { return y ? (x / y * 100).toFixed(1) + '%' : '-'; };
  return {
    label: label, total: total, ranks: ranks, use: use, decisions: decisions,
    maxEp: maxEp, epGe3: epGe3, cost3: cost3Picks.n, epBands: epBands,
    seatFirst: seatFirst, seatGames: seatGames,
    deepGames: deepGames, deepFirst: deepFirst, shallowGames: shallowGames, shallowFirst: shallowFirst,
    reflGames: reflGames, reflFirst: reflFirst, noreflGames: noreflGames, noreflFirst: noreflFirst,
    takenPerGame: takenGames ? takenSum / takenGames : 0, transferEv: transferEv, fireEv: fireEv,
    reflectSelfPerGame: takenGames ? reflectSelf / takenGames : 0,
    drawRate: takenGames ? drawGames / takenGames : 0,
    hpEnd: takenGames ? hpEndSum / takenGames : 0,
    avgRounds: takenGames ? roundSum / takenGames : 0,
    firstRate: total ? ranks[0] / total : 0,
    strictFirstRate: total ? strictFirst / total : 0,
    tieFirstRate: total ? tieOnlyFirst / total : 0,
    strictFirst: strictFirst, tieOnlyFirst: tieOnlyFirst,
    top2Rate: total ? (ranks[0] + ranks[1]) / total : 0,
    top3Rate: total ? (ranks[0] + ranks[1] + ranks[2]) / total : 0,
    placeRate: placeN ? placeSum / placeN : 0,
    placeTop2Rate: placeN ? placeTop2 / placeN : 0,
    placeTopHalfRate: placeN ? placeTopHalf / placeN : 0,
    perCombo: perCombo,
    pct: pct
  };
}

const hasDeepInExam = combos.filter(function (c) { return c.some(function (nm) { return !!DEEP[nm]; }); }).length;
console.log('=== ' + N + ' 人局评测 ===');
console.log('主体: ' + FILE);
console.log('meta: ' + (metaM ? metaM[1] : '{}'));
console.log('对手池(' + poolNames.length + '): ' + poolNames.join(' '));
if (EVERY > 1) console.log('!! **只取每第 ' + EVERY + ' 个组合**（确定性格点采样 ⇒ 同 seed 各臂同桌子，但**绝对水平不代表全池**' +
  ' ⇒ 跨口径引用前先问是不是同一批桌子）');
if (FIELD) console.log('!! 前置条件场 --field=' + FIELD + ' : ' + FIELDS[FIELD].join(' ') + '（允许重复）');
if (REGEN) console.log('!! 经济补贴 regen=' + REGEN + ' ep/回合（全体，非线上规则）');
if (MODE) console.log('!! 模式 --mode=' + MODE + ' : ' + R.MODES[MODE].name + '  hp=' + R.MODES[MODE].hp + '  摄魂门槛 HP<=' + ((R.MODES[MODE].drainHpMax) || 1));
console.log('对手场 = 4 个互不相同的脚本，全部 ' + combos.length + ' 组合 × ' + GAMES + ' 局 = ' +
  (combos.length * GAMES) + ' 局；含深经济对手的组合 ' + hasDeepInExam + '/' + combos.length);
/* 10-23 夜班（千问）：这一行原来**写死 5 人局**（`随机基线（5 人局）: 1st 20.0% / top2 40.0% / top3 60.0%`），
 *   于是 n=2/3/4 的格子也跟着印 20% ⇒ 读表人会拿"冠军 87.3%"去比 20%（差 4.4 倍），而 2 人桌的公平份额是 **50%**。
 *   桌形矩阵那一批（`docs/research/logs/2026-10-23-table-matrix.log`，12 格）当场显形：12 格全印同一行。
 *   随机策略的公平份额按席数推：1st = 100/N，topK = 100·K/N（封顶 100）。 */
const chance = function (k) { return Math.min(100, 100 * k / N).toFixed(1); };
console.log('随机基线（' + N + ' 人局 · 公平份额 1/N）: 1st ' + chance(1) + '% / top2 ' + chance(2) + '% / top3 ' + chance(3) + '%');
console.log('');

/* ===== 干净消融：同架构、只换"弹头" =====
 * 为什么需要：`pickHeavyFire` 是"取可负担的最重一击"，ep<=2 时只够坦克
 * ⇒ **它从不攒钱去放大雷**（§1-D 记录的 `tankline ≡ heavyfire` 就是这个原因），
 * 所以拿它和 tankline 比**测不到大雷**。要回答"5 人局有没有货架"，
 * 必须让两边的**攒钱-花钱结构完全相同**，只把 payload 换掉：
 *   一直出ジ，直到 payload 买得起 → 打出 payload → 回到出ジ（循环）。
 * payload 的费用差异（大雷 5 vs 坦克 2 vs 狙击 2 …）正是被测量的东西。 */
const PAY_CASTS = { n: 0 };   // 消融自检：payload 到底被打出去了几次
function makeSaver(payloadKey) {
  return function (state, pid, legal) {
    const by = {};
    for (const l of legal) by[l.key] = l;
    if (by[payloadKey] && by[payloadKey].affordable) {
      /* v1.3.59：必须先证明实验真的跑到了。`转移伤害`/`藤甲`/`地雷` 有**条件门**，
       * 条件不满足时 play.js 不会把它放进 legal ⇒ saver 会一直出ジ，
       * Δ 静默变成"恒出ジ vs 自由发挥"的差值 —— 读起来像结论，其实什么都没测。 */
      PAY_CASTS.n++;
      return { key: payloadKey, target: T.pickTargetN(state, pid, payloadKey) };
    }
    return { key: R.SK.JI, target: null };
  };
}

const t0 = Date.now();
/* --subject=<脚本名>：把主体换成池子里的某个脚本。用途之一是不依赖别人的数字，
 * 自己复核"5 人局才是深经济的正确考卷"这条判断（例如 --subject=tankline vs heavyfire）。 */
const SUBJECT = FLAG.subject || '';
const PAYLOAD = FLAG.payload || '';
if (SUBJECT && !FN[SUBJECT]) { console.error('--subject 未知脚本: ' + SUBJECT + '（可选: ' + ALL.map(function (x) { return x[0]; }).join(' ') + '）'); process.exit(1); }
/* v1.4.11：**从技能表自动生成**，不再手写映射 —— 手写版漏了 miniT/charge/cannon/…
 * 于是 report 的 INSTR 推荐 `--inject=miniT` 时脚本直接 exit(1)，而我在 grep 里只看到"没有输出"，
 * 差点当成"这一臂没信号"。这是"白名单与技能表两份维护"的又一例，故改成从 R.skills 派生。 */
const PAY_KEY = {};
for (const sk of R.skills) PAY_KEY[sk.key] = sk.key;                   // v1.3.60：**贴贴(符咒) × 天火(引爆)** 组合对
/* ===== 边际注入（v1.3.59，用户要的"边际价值"口径）=====
 * 为什么需要：`--payload` 的 saver 架构是"一直出ジ，攒够就打 payload"。
 * 对**纯辅助/防御**卡（藤甲/转移/地雷）这等于**全程不攻击** ⇒ 测出来的是
 * "只防守不还手会输"这个平凡事实，而不是这张卡的边际价值（实测 transfer 1st=2.6% 远低于随机 12.3%）。
 * 注入口径：主体仍打冠军策略，只在**这张卡可负担且合法**时优先用它 ⇒ Δ 就是这张卡
 * "能用就用"相对于冠军自身策略的净收益。同样带自检计数。 */
const INJECT = FLAG.inject || '';
const INJ = { n: 0, dec: 0 };
const injectSel = !INJECT ? null : (function () {   // 惰性：无 --inject 时绝不能求值（否则 PAY_KEY[''] 未定义 -> exit(1)，把基线臂一起干掉）
  const k = PAY_KEY[INJECT];
  if (!k) { console.error('--inject 未知: ' + INJECT + '（可选: ' + Object.keys(PAY_KEY).join(' ') + '）'); process.exit(1); }
  return function () {
    const inner = T.policyChooserN(params, 0.15);
    return function (state, pid, legal) {
      INJ.dec++;
      const by = {};
      for (const l of legal) by[l.key] = l;
      if (by[k] && by[k].affordable) {
        INJ.n++;
        return { key: k, target: T.pickTargetN(state, pid, k), target2: null };
      }
      return inner(state, pid, legal);
    };
  };
})();
/* ===== --combo=<name>：**组合技主体**（用户 2026-09-12：这类卡需要专门的脚本）=====
 * 为什么 mono-spam 原理上测不到它：贴贴×天火的价值来自一条**轨迹** ——
 *   「先贴 N 枚符咒，再每回合引爆 N 点火伤」（天火"符咒仍存"，可重复引爆到 age>3）。
 * 单动作口径只能表达"一直贴"或"一直引爆"，两者都接近什么都不做
 * ⇒ 旧报告把两张卡都判成"辅助/防御（Δ 结构性为负）"，那不是结论，是口径的表达能力上限。
 * 本主体：已有我的符咒 → 天火引爆；否则 → 贴贴给血最少的对手；其余回合照打冠军策略。 */
const COMBO = FLAG.combo || '';
const COMBO_ST = { curse: 0, detonate: 0, save: 0, dec: 0 };
const STACK = Number((COMBO.split(':')[1]) || 3);   // 先叠几张符咒再进引爆循环
function buildComboSel() {
  return function () {
    const inner = T.policyChooserN(params, 0.15);
    return function (state, pid, legal) {
      COMBO_ST.dec++;
      const by = {};
      for (const l of legal) by[l.key] = l;
      const mine = [];
      for (const o of S.opponentsOf(state, pid)) {
        let n = 0;
        const st = state.p[o].stickers || [];
        for (const x of st) if (x.owner === pid && x.age <= 3) n++;
        if (n > 0) mine.push({ o: o, n: n });
      }
      mine.sort(function (a, b) { return (state.p[a.o].hp - state.p[b.o].hp) || (b.n - a.n); });
      const FS = by[R.SK.FIRESTORM], CU = by[R.SK.CURSE];
      const JI = by[R.SK.JI];
      /* ⚠️ 第一版在这里错了：见 CU 能买就贴 ⇒ 永远停在 1 ジ，攒不到天火的 2 ジ。
       * 实测 23031 次决策里贴符咒 10907 次、天火只引爆 **8** 次（1st 0.1%）。
       * 组合技**必须先承诺攒钱**（ep 的唯一来源是 ジ 的 +1，`resolve.js:501`），
       * 与 evo.js 的 makeCommitChooser"承诺级 ε"是同一件事。 */
      /* 叠层数：1 张符咒 = 天火每 3 回合 1 点火伤（0.33 伤/回合，实测 1st 5.5%）；
       * 必须先叠到 N 张再进引爆循环，N 张 = 每次引爆 N 点火伤。
       * 这是"轨迹"，单动作口径永远表达不了 —— 也正是用户说需要专门脚本的原因。 */
      const stk = mine.length ? mine[0].n : 0;
      if (stk >= STACK) {
        if (FS && FS.affordable) { COMBO_ST.detonate++; return { key: R.SK.FIRESTORM, target: mine[0].o, target2: null }; }
        COMBO_ST.save++;
        if (JI && JI.affordable) return { key: R.SK.JI, target: null, target2: null };
        return inner(state, pid, legal);
      }
      if (CU && CU.affordable) {
        const opp = S.opponentsOf(state, pid).slice().sort(function (a, b) { return state.p[a].hp - state.p[b].hp; });
        COMBO_ST.curse++;
        return { key: R.SK.CURSE, target: opp[0], target2: null };
      }
      COMBO_ST.save++;
      if (JI && JI.affordable) return { key: R.SK.JI, target: null, target2: null };
      return inner(state, pid, legal);
    };
  };
}
/* ===== --plan=<name>：**连招主体**（序列口径，mono-spam 原理上表达不了）=====
 * 用户 2026-09-12 指出：蓄能/聚能环/贴贴这类连招"总不能测单技能结果"。
 * 实测动机：给冠军每回合白送 1 枚电珠，它就从 38.4% 涨到 **51.2%**（+12.8pt）——
 * 而珠子按 R9' 回合末清空，所以 蓄能(1 ジ) → 下回合 电磁炮(2 ジ) 是一条**必须连着的两回合轨迹**。
 * 本主体：有电珠且买得起 → 电磁炮；没电珠且买得起蓄能 → 蓄能；否则照打冠军策略。
 * 注意：蓄能的珠型由 play.js 的 beadOf() 决定（elec==boom 时取电珠）⇒ 不需要额外指定。 */
const PLAN = FLAG.plan || '';
const PLAN_ST = { charge: 0, rail: 0, save: 0, dec: 0 };
function buildChargeRailgunSel() {
  return function () {
    const inner = T.policyChooserN(params, 0.15);
    return function (state, pid, legal) {
      PLAN_ST.dec++;
      const by = {};
      for (const l of legal) by[l.key] = l;
      const me = state.p[pid];
      const opp = S.opponentsOf(state, pid).slice().sort(function (a, b) {
        return state.p[a].hp - state.p[b].hp || a - b;
      });
      const t = opp.length ? opp[0] : null;
      if (by[R.SK.RAILGUN] && by[R.SK.RAILGUN].affordable && me.elec >= 1 && t != null) {
        PLAN_ST.rail++;
        return { key: R.SK.RAILGUN, target: t, target2: null };
      }
      /* 蓄能只在 **ep>=3** 时用 —— 这是 R9'+resolve.js:501 逼出来的硬条件：
       *   · 蓄能不给 ep 收入（唯一来源是 ジ 的 +1）；
       *   · 珠子时效 R9'（resolve.js:790-796）只有"本回合新蓄"才保留 ⇒ 持珠那回合若打 ジ 攒钱，
       *     珠子会在回合末被清空。
       * 所以要一次到位：ep>=3 蓄能（ep→2，珠=电）→ 下回合 ep=2（无收入）+珠 → 电磁炮。
       * 第一版我在 ep=1 就蓄能 ⇒ 永远差 1 点，28401 次决策只打出 1 次电磁炮（1st 0.8%）。 */
      if (me.elec < 1 && me.ep >= 3 && by[R.SK.CHARGE] && by[R.SK.CHARGE].affordable) {
        PLAN_ST.charge++;
        return { key: R.SK.CHARGE, target: null, target2: null };
      }
      if (me.elec < 1 && me.ep < 3 && by[R.SK.JI] && by[R.SK.JI].affordable) {
        PLAN_ST.save++;                      // 先攒到 3 再蓄能（这段是连招的**轨迹成本**）
        return { key: R.SK.JI, target: null, target2: null };
      }
      return inner(state, pid, legal);
    };
  };
}
const planOk = PLAN === '' || PLAN === 'chargeRailgun';
if (PLAN && !planOk) { console.error('--plan 未知: ' + PLAN + '（可选: chargeRailgun）'); process.exit(1); }
const planSubjectSel = (PLAN === 'chargeRailgun') ? buildChargeRailgunSel() : null;

const comboLabel = '组合技·贴贴×天火';
const comboOk = COMBO === '' || COMBO === 'curseStorm' || /^curseStorm:\d+$/.test(COMBO);
if (COMBO && !comboOk) { console.error('--combo 未知: ' + COMBO + '（可选: curseStorm）'); process.exit(1); }
const comboSubjectSel = (!COMBO || !comboOk) ? null : buildComboSel();
const pureSel = !PURE ? null : buildPureSel();     // 必须在 PAY_KEY 声明之后
const banSel = !BAN ? null : buildBanSel();        // 必须在 PAY_KEY 声明之后
const smartSel = !SM ? null : buildSmartSel();     // 必须在 PAY_KEY 声明之后
/* ===== §E262（用户 10-03 指令）：`--bigtpush=<0|1..12>` = **在"打得出来"的窗口里按 1/N 抽样兑现** + `--bigttgt=<规则>` 挑该打的人 =====
 * 用户的话：「既然冠军会打环、偶尔能攒到高 ep，那就在 ep 达到 5 之后调高大雷在随机探索中的排名，并指向最有可能发动进攻或被集火的人」。
 * 与仓里已有的两族**都不相同**，所以值得单独测：
 *   · `--inject=bigT` = "**能用就用**、不挑时机不挑人"（测的是这张卡的天花板）；
 *   · `--theta=`（§E233）= 在**打分层**按 ep×费用做线性倾斜（双侧都赔，已关）；
 *   · 本旗标 = **只在 `ep≥门槛` 那扇窗口里**、按**确定性 1/N 抽样**出手（不新增随机流、不碰 `state.rng`），且**目标由规则给**。
 * ⚠ 剂量形状被门 D223 的 ④e~④h 钉住（本班自我报告 #9：先按"局内窗口序号"数 ⇒ 1/3 退化成像 1/1；再按 `round % N` ⇒ 非单调）。
 *   现在 = `hash(每局盐, 回合, 座位) % N === 0` ⇒ 兑现率在统计上就是 1/N，且不依赖桌子顺序。
 * ⚠ 默认关（不设旗标 ⇒ `PUSH=0`，主体席走的还是原来那条 `subjectPolicy()`，一行都不多跑）。 */
const PUSH_RAW = FLAG.bigtpush;
const PUSH = PUSH_RAW == null ? 0 : Number(PUSH_RAW);
const PUSH_MINEP = FLAG.pushminep == null ? 5 : Number(FLAG.pushminep);
const PUSHTGT = FLAG.bigttgt || 'net';
/* §E264②：`--pushkey=` 把这同一套"窗口 + 确定性 1/N 兑现"搬到别的卡上（默认 `bigT` = 逐字不变的老行为）。
 * 摄魂的窗口与大雷不同形：它的前提是**自己** HP≤`drainHpMax`（在 `state.js:159` 的合法性里，不在这里抄），
 * 所以配套用 `--pushminep=0` ⇒ 窗口就是"这张牌在菜单里且现在打得出来"的那些决策。 */
const PUSHKEY = FLAG.pushkey || 'bigT';
const PUSH_ST = { opp: 0, fired: 0, tgt: {}, tie: 0 };
/* 旗标**给了就必须合法**（`abc`/`0.5`/`4` 都不许降级成"当没写"——那正是本仓最怕的静默臂）；`0` 是合法的"明确关档"，
 * 留着它才能做门 D223 的零剂量证明：`--bigtpush=0` 与不设旗标必须逐字相同。 */
/* 剂量上界从 6 抬到 **12**（用户 10-03 下午的口径：「大雷只要每四五局有一次就行，亏损无所谓」⇒ 要问的是"那一档几赔"）。
 * 为什么必须抬：两模式的**窗口密度差一倍**（multi 的 ep≥5 且可付 ≈0.53 个/局 ‖ long ≈1.07 个/局），
 *   同一个 p=6 在 multi 是每 4.1 局一张、在 long 只到每 2.6 局 ⇒ 想把"每 4~5 局"在 long 也夹住要 p=8~12。
 * ⚠ 上界也是量具的一部分：门 D223 的 ⑤ 那一圈原来拿 `--bigtpush=7` 当"必须 exit 2 的坏值"，扩界后要换成 13（否则门会红在正对照上）。 */
if (PUSH_RAW != null && !(PUSH === 0 || (Number.isInteger(PUSH) && PUSH >= 1 && PUSH <= 12))) {
  console.error('⛔ --bigtpush 只能是 0 或 1..12（0 = 明确关档；N = 每 N 个回合兑现一次；收到 `' + PUSH_RAW + '`）'); process.exit(2);
}
/* ⚠ 这两个旗标的合法性**不挂在 `if (PUSH)` 下面**：拼错目标规则/门槛而忘了开 push，
 * 会被静默当成"没写" ⇒ 那臂的读数就归因到了不存在的规则上（§E233 那条"回退链取不到要印未测"的同一族）。 */
if (FLAG.bigttgt != null && ['net', 'threat', 'bead', 'lowhp', 'focus'].indexOf(PUSHTGT) < 0) {
  console.error('⛔ --bigttgt 不认识的规则：`' + FLAG.bigttgt + '`（可选 net|threat|bead|lowhp|focus）'); process.exit(2);
}
if (FLAG.pushminep != null && (!Number.isInteger(PUSH_MINEP) || PUSH_MINEP < 0)) {
  console.error('⛔ --pushminep 要 ≥0 的整数（收到 `' + FLAG.pushminep + '`）'); process.exit(2);
}
/* `--pushkey` 同一条纪律：拼错的卡名不许降级成"当没写"（那臂的读数会归因到一张不存在的卡上）。 */
const PUSH_SK = PUSHKEY === 'bigT' ? R.SK.BIG_T : PUSHKEY === 'drain' ? R.SK.DRAIN : null;
if (FLAG.pushkey != null && !PUSH_SK) {
  console.error('⛔ --pushkey 只认识 bigT | drain（收到 `' + FLAG.pushkey + '`）'); process.exit(2);
}
const PUSH_NAME = PUSHKEY === 'drain' ? '摄魂指法' : '大雷';
if (PUSH) {
  /* 与其他"改写主体席"的旗标同时给就会被静默忽略（比报错危险得多）⇒ 直接拒。 */
  const clash = ['payload', 'inject', 'smart', 'combo', 'ban', 'pure', 'subject'].filter(function (k) { return FLAG[k]; });
  if (clash.length || planSubjectSel || swapParams) {
    console.error('⛔ --bigtpush 不能与 ' + (clash.join('/') || 'plan/swap') + ' 同时给（都抢主体席 ⇒ 会被静默忽略）'); process.exit(2);
  }
  console.log('[bigtpush] 探索提前已生效：卡=`' + PUSHKEY + '`（' + PUSH_NAME + '）**ep≥' + PUSH_MINEP + ' 且合法可付、且 `round % ' + PUSH + ' === 0` 时打**'
    + ' · 目标规则 `' + PUSHTGT + '`'
    + '（平手按座位号小者优先，不新增随机流；规则本身是 `bot-chooser-lib.pushTarget` 的纯函数，由门钉）');
}
const pushSel = !PUSH ? null : function () {
  const inner = subjectPolicy();
  /* ⚠ 剂量**不能按"第几个窗口"数**（我第一版就是这么写的：`ctr` 每局归零 ⇒ 局内窗口数常常只有 1~2 个，
   *    "1/3" 实际退化成像"1/1"：实测 fired/窗口 = 36314/36314 ‖ 33774/52905 ‖ 30124/60784 ⇒ 三档的用量差不到 1.2 倍，
   *    于是"剂量响应几乎是平的"是仪器假象，不是结论 —— §E265 自我报告 #9）。
   * ⇒ 改成**按回合取模**（`state.round % PUSH === 0`）：与"这局有几个窗口"无关，剂量是真的 1/PUSH，且仍是确定性的（不引入随机流）。 */
  return function (state, pid, legal) {
    const ep = (state.p[pid] && state.p[pid].ep) || 0;
    if (ep >= PUSH_MINEP) {
      const l = legal.find(function (x) { return x && x.key === PUSH_SK; });
      /* 可付一律问菜单自带的 `affordable`（与线上同一道闸），不在这里抄一份价钱（§E190 那一族）。 */
      if (l && l.affordable !== false) {
        /* ⚠ 分母必须是"**所有打得出来的决策**"，回合取模只能筛**是否兑现** ——
         *    我第一版把取模写进了窗口条件里 ⇒ `opp` 与 `fired` 同增同减、兑现率恒等于 100%，
         *    门 D223 的 ④f 腿（"p=3 的兑现率必须明显低于 p=1"）当场把它判红（§E265）。 */
        PUSH_ST.opp++;
        /* ⚠ 剂量换过三版，前两版都是**假剂量**（门 D223 的 ④e~④h 量出来的，见 §E265 自我报告 #9）：
         *    ① 按"局内第几个窗口"取模 ⇒ 每局窗口常常只有 1~2 个 ⇒ 1/3 退化成像 1/1（三档出手只差 1.2 倍）；
         *    ② `round % N` ⇒ **非单调**（p=2 兑现率 100%、p=3 30.4%、p=4 47.8%），因为窗口本身集中在特定回合；
         *    ③ 加法散列 `slotSalt + round*7919 + pid*104729` 在 `guardwall` 夹具上是干净的（50.0/32.2/15.9%），
         *      但**真考卷上不干净**（p=2 的出手只比 p=1 少 7%）⇒ 同一局内回合奇偶高度相关，加法没打散。
         *    ⇒ 现在：异或 + 奇数乘子 + 移位混淆的 avalanche 散列（不碰 `state.rng`、不依赖桌子顺序），
         *      而且**门的夹具换成真池子**（小样本 `--pool=all --every=64`）—— 第三条的教训就是"夹具形状不像使用场景"。 */
        let h = ((state.slotSalt | 0) ^ Math.imul(state.round | 0, 0x9E3779B1) ^ Math.imul(pid | 0, 0x85EBCA6B)) >>> 0;
        h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D) >>> 0;
        h = (h ^ (h >>> 12)) >>> 0;
        if ((h % PUSH) === 0) {
          const pool = S.opponentsOf(state, pid);
          const got = pushTarget(pool, state, PUSHTGT);
          const tgt = (PUSHTGT === 'net' || !got) ? T.pickTargetN(state, pid, PUSH_SK) : got.target;
          if (tgt != null) {
            PUSH_ST.fired++; PUSH_ST.tgt[tgt] = (PUSH_ST.tgt[tgt] || 0) + 1;
            if (got && got.tie > 1) PUSH_ST.tie++;
            const t2 = T.pickTarget2N ? T.pickTarget2N(state, pid, PUSH_SK, tgt) : null;
            return { key: PUSH_SK, target: tgt, target2: t2 };
          }
        }
      }
    }
    return inner(state, pid, legal);
  };
};
/* ===== §E266（用户 10-03 更正机制）：**提顺位**，不是强制替换 =====
 * 用户原话：「提高在随机探索时的**顺位**，而不是强制注入。冠军也可以选原本要做的事情，
 *   只是在本来**一选和二选差距不大、有随机性**的地方加上。」（大雷与摄魂都是这个意思）
 * ⚠ 与 `--bigtpush` 的差别是根本性的：`--bigtpush` 命中时**直接 return 那张卡、从不问冠军**（强制替换）；
 *   本档**不动冠军的采样器**，只在"这一手本来就不确定"时把目标卡的**概率抬高**，冠军仍可能选回原来那一手。
 * ⚠ 纯工具侧：用冠军**已导出**的候选 API（`EpirusPolicy.candidatesFor` / `forwardCands`）
 *   ⇒ `js/train/policy.js` 与 `js/core/*` 都不动（指纹不变、不需要换代）。 */
const RANK_RAW = FLAG.pushrank;
/* `--pushfloor=` 可以**单独**用（不带 margin/bias）⇒ 那时按'无闸'（margin=1）走 —— 与上面那条曲线同口径。 */
const RANK_ONLY_FLOOR = (FLAG.pushfloor != null && FLAG.pushfloor !== '' && FLAG.pushrank == null);
const RANK = (RANK_RAW != null) || RANK_ONLY_FLOOR;
const RANK_SPEC = String(RANK_RAW == null ? '1,1,top2' : RANK_RAW).split(',');
const RANK_MARGIN = RANK ? Number(RANK_SPEC[0]) : 0;
const RANK_BIAS = RANK ? Number(RANK_SPEC[1] == null || RANK_SPEC[1] === '' ? 1 : RANK_SPEC[1]) : 0;
/** 闸的读法（§E267，用户 10-03 追问"差距不大"指哪一对）：
 *   · `top2`（默认）= **一选与二选**的概率差（"这一手本来就不确定"）
 *   · `near`       = **目标卡自己最好的条目**与一选的概率差（"这张卡离一选不远"） */
const RANK_GATE = RANK ? (RANK_SPEC[2] == null || RANK_SPEC[2] === '' ? 'top2' : String(RANK_SPEC[2])) : 'top2';
/* 第四段 = **算子**（§E268）：给 share 就换成「概率下界」——把目标卡的概率抬到至少 share × 一选概率。
 * 为什么不继续用 ×倍数：实测**惰性**（抬了 6 万次、对局逐位相同 ⇒ ×2 个 ≈0 仍是 ≈0）。
 * 缺省不写 ⇒ 仍是旧的 ×(1+bias)（旧臂可复现）；写了 ⇒ 走下界算子。 */
/* v1.6.0（千问 §5.1 的分名建议）：下界**正名成独立旗标 ` --pushfloor=<share>`**。
 * 三个名字各管一件事：`--pushkey` 选卡 · `--bigtpush` 强制注入的剂量 · `--pushfloor` 软抬的强度（= 概率下界）。
 * 第四段仍然兼容（旧臂可复现），两者都给时以 `--pushfloor` 为准。 */
const RANK_FLOOR = (FLAG.pushfloor != null && FLAG.pushfloor !== '') ? Number(FLAG.pushfloor)
  : (RANK && RANK_SPEC[3] != null && RANK_SPEC[3] !== '' ? Number(RANK_SPEC[3]) : null);
/* §E278：这条告警原来只报"--pushrank 第四段"并回显 `RANK_SPEC[3]` ⇒ 用新旗标 `--pushfloor=2` 时它印
 *   「--pushrank 第四段…收到 `undefined`」——名字报错、值也丢掉（读的人只会去找一个他根本没写的旗标）。
 *   ⇒ 告警必须说**实际写的那个旗标**、并回显**实际收到的值**（记忆 §22 同一族：告警印得像结论就会误导）。 */
if (RANK_FLOOR != null && !(isFinite(RANK_FLOOR) && RANK_FLOOR > 0 && RANK_FLOOR <= 1)) {
  const floorSrc = (FLAG.pushfloor != null && FLAG.pushfloor !== '') ? '--pushfloor' : '--pushrank 第四段';
  const floorGot = (FLAG.pushfloor != null && FLAG.pushfloor !== '') ? FLAG.pushfloor : RANK_SPEC[3];
  console.error('⛔ ' + floorSrc + '（概率下界的 share）要 ∈(0,1]（收到 `' + floorGot + '`）'); process.exit(2);
}
if (RANK && ['top2', 'near'].indexOf(RANK_GATE) < 0) { console.error('⛔ --pushrank 第三段（闸的读法）只认识 top2 | near（收到 `' + RANK_GATE + '`）'); process.exit(2); }
if (RANK && !(isFinite(RANK_MARGIN) && RANK_MARGIN >= 0 && RANK_MARGIN <= 1 && isFinite(RANK_BIAS) && RANK_BIAS >= 0)) {
  console.error('⛔ --pushrank=<margin>[,<bias>] 要 margin∈[0,1]、bias≥0（收到 `' + RANK_RAW + '`）；margin = "一选与二选的概率差"的上限，bias = 目标卡概率的放大倍数'); process.exit(2);
}
const RANK_TEMP = 0.15;   /* 与线上同一档（`policyChooserN(params, 0.15)`）⇒ 闸判的是冠军**自己的**决策分布 */
/* ===== §E273（v1.5.333）：引擎档默认开着 ⇒ **别的注入旗标必须把它顶回 0**，否则一条臂上挂着两个自由量 =====
 * `--bigtpush` / `--pushrank` / `--pushfloor` / `--pushkey` / `--bigtcost` / `--ban` 任意一个出现、而 `--shipbigt` **没有**显式给 ⇒ 强制 `BIGT_PUSH = 0` 并响亮说明。
 * 理由：§E262~§E268 那批读数的世界是"引擎档关着 + 只有这一面旗标动"，现在默认开着会把它们悄悄变成"两种注入同时生效"（一次对照只能一个自由度）。
 * 想连着现网默认档一起量，就显式给 `--shipbigt=<N>`（那时不顶）。 */
/* §E278：DS 的 v1.6.0 把"第四段"正名成独立旗标 `--pushfloor`，但**这条纪律没跟着搬过去**
 *   ⇒ 只给 `--pushfloor=0.6`（不带 `--pushkey`）时引擎档仍是出厂的 12 ⇒ 同一条臂上叠了两个大雷自由量，
 *     而 §E262~§E268 那批读数的世界是"引擎档关着"（实测两句话：新旗标那趟印"走引擎默认档 12"、旧写法那趟印"顶成 0（关）"）。
 * ⇒ 新名字必须进名单，否则"两个名字各管一件事"这句话是假的。 */
const INJECT_FLAGS = ['bigtpush', 'pushrank', 'pushfloor', 'pushkey', 'pushminep', 'bigtcost', 'ban'];
const INJECT_SEEN = INJECT_FLAGS.filter(function (k) { return FLAG[k] != null && FLAG[k] !== ''; });
if (SHIPBIGT_RAW == null && INJECT_SEEN.length) {
  if (typeof T.setBigTPush !== 'function') { console.error('⛔ 需要顶掉引擎默认档但没有 `setBigTPush` ⇒ 拒跑（否则会两个注入叠在一起测）'); process.exit(2); }
  T.setBigTPush(0);
  SHIP_EFFECTIVE = T.bigTPushOn();
  console.log('[shipbigt] ⚠ 检测到研究注入旗标 ' + INJECT_SEEN.map(function (k) { return '--' + k; }).join(' / ')
    + ' ⇒ 已把引擎默认档**顶成 0（关）**，保证这条臂只有一个自由量（§E262~§E268 的读数都是在这个世界上量的）。'
    + '要连着现网档一起量请显式给 `--shipbigt=N`');
}
const RANK_ST = { dec: 0, close: 0, fired: 0, gapSum: 0, moved: 0 };
/* ===== §E284（v1.6.4）：`DRAIN_PUSH` 默认开了 ⇒ **摄魂侧要同一条纪律**（与上面 `--shipbigt` 那条同源：一条臂只留一个自由量）
 * 哪些名字算"摄魂侧的注入"：`--pushkey`（提前的是哪张卡）、`--pushminep`（它的门槛）、`--drainHp`（**直接把窗口改宽 = 新世界**）、
 *   `--pushrank` / `--pushfloor`（软抬，作用在 `--pushkey` 那张卡上）。给了这些而**没有**显式 `--shipdrain` ⇒ 把引擎默认档顶成 0 并响亮印一行。
 * ⚠ 与大雷那条的区别要写清：这一档在 `eps=0` 下**结构上不触发**（钩子埋在 `epsMode === 'soft'` 的探索支里）⇒ 顶不顶对贪心考卷逐字无差；
 *   真正会被它污染的是**带探索的臂（ε>0）** —— 那时"软提升"和"提顺位/强制"会同时动同一张卡，读出来分不清是哪一样。 */
const DRAIN_INJECT_FLAGS = ['pushkey', 'pushminep', 'drainHp', 'pushrank', 'pushfloor'];
const DRAIN_INJECT_SEEN = DRAIN_INJECT_FLAGS.filter(function (k) { return FLAG[k] != null && FLAG[k] !== ''; });
if (SHIPDRAIN_RAW == null && DRAIN_INJECT_SEEN.length) {
  if (typeof T.setDrainPush !== 'function') { console.error('⛔ 需要顶掉摄魂的引擎默认档但没有 `setDrainPush` ⇒ 拒跑（否则同一张卡上叠了两个自由量）'); process.exit(2); }
  T.setDrainPush(0);
  DRAIN_EFFECTIVE = T.drainPushOn();
  console.log('[shipdrain] ⚠ 检测到摄魂侧研究注入旗标 ' + DRAIN_INJECT_SEEN.map(function (k) { return '--' + k; }).join(' / ')
    + ' ⇒ 已把引擎默认档**顶成 0（关）**（v1.6.4 起 `DRAIN_PUSH` 默认开着 ⇒ 不顶就是"软提升 + 这一面旗标"同时在动那张卡）。'
    + '要连着现网默认档一起量请显式给 `--shipdrain=N`');
}
/* ⚠ 这一档**只在 ε>0 时存在** ⇒ 默认开着之后，贪心臂必须**自己说出来**"我看不见它"，否则下一个人会把"逐字相同"读成"测过没效果"
 *   （显式给 `--shipdrain>=1` 且 ε=0 仍然是 `exit 2`，见上面那段；这里只管"默认档捎带开着"的情况）。 */
if (DRAIN_EFFECTIVE >= 1 && !EPS_ACTIVE) {
  console.log('[shipdrain] ⚠ 引擎默认档 = ' + DRAIN_EFFECTIVE + '，但本臂 ε=0 ⇒ 这一档**永不触发**（钩子在 soft 探索支里）⇒ 与关档逐字相同。'
    + '要量它必须带**探索剂量**：首选产品那张表 `--eps-tier=lv:regular`（页面默认档 0.1·斜坡），'
    + '硬写 `--eps=0.2 --eps-mode=soft` 量的是**简单档**（§E283：3 血桌上每 4.3 局一张 ‖ 关档 0 张/200 局）。');
}
/* §E267：自检挂**进程出口** —— 前面两版分别落在 `if (PUSH)` 与 `if (FLAG['dump-per'])` 里，
 * 于是"纯提顺位臂"与"不落盘的跑法"都**一声不响**（同一族病：静默的量具）。出口钩子与作用域无关。 */
if (RANK) process.on('exit', function () {
  console.log('[pushrank 自检] 闸读法=' + RANK_GATE + ' · margin=' + RANK_MARGIN + ' bias=' + RANK_BIAS
    + ' · 决策 ' + RANK_ST.dec + ' 个（平均 gap=' + (RANK_ST.gapSum / Math.max(1, RANK_ST.dec)).toFixed(4) + '）'
    + ' · 落在闸内的 ' + RANK_ST.close + ' 个（' + (100 * RANK_ST.close / Math.max(1, RANK_ST.dec)).toFixed(1) + '%）'
    + ' · 真抬高 ' + RANK_ST.fired + ' 次（兑现率 ' + (100 * RANK_ST.fired / Math.max(1, RANK_ST.close)).toFixed(1) + '%）'
    + ' · 真搬动的概率质量 ' + RANK_ST.moved.toFixed(4) + '（0 ⇒ 算子惰性）'
    + (RANK_FLOOR == null ? '' : (' · 算子=概率下界 ' + RANK_FLOOR + '×一选')));
});
if (RANK) {
  console.log('[pushrank] 提顺位已生效：卡=`' + PUSHKEY + '`（' + PUSH_NAME + '）**ep≥' + PUSH_MINEP + ' 且合法可付、且"一选与二选概率差 ≤ '
    + RANK_MARGIN + '"（闸读法 `' + RANK_GATE + '`）**时把它的概率'
    + (RANK_FLOOR == null ? ('×(1+' + RANK_BIAS + ')') : ('**抬到不低于一选的 ' + (RANK_FLOOR * 100).toFixed(0) + '%**'))
    + '，随后**仍用冠军那套按概率抽**（冠军可以选回原来那一手）'
    + ' · 工具侧实现，不动 policy.js');
  /* ⚠ 千问 10-03 复核补的响亮警告：`margin` 比的是两个**概率**之差，定义域就是 [0,1] ⇒ `margin=1` 不是"闸开得宽"，而是**根本没有闸**。
   *   DS 那批剂量曲线用的正是 `--pushrank=1,1,top2,<share>`（他的自检自己印了"落在闸内的 3,102,882 个（100.0%）"）⇒
   *   读的人若把那条曲线当成用户更正原话里的"只在一二选差距不大、有随机性的地方加"，就会把一个**无闸**的数引成**有闸**的数。 */
  if (RANK_MARGIN >= 1) console.log('[pushrank] ⚠⚠ **margin=' + RANK_MARGIN + ' ⇒ 闸永远开**（概率差的上界就是 1）⇒ 这一档实际是"凡是这张牌可付就抬"，'
    + '**不是**"只在一二选接近时才抬"。要测后者取 margin<1（本轮实测：margin=0.1 ⇒ 闸内只剩 11% 决策、真搬动的概率质量只剩 1/18）。');
}
const rankSel = !RANK ? null : function () {
  const inner = subjectPolicy();
  return function (state, pid, legal) {
    const ep = (state.p[pid] && state.p[pid].ep) || 0;
    if (ep >= PUSH_MINEP) {
      const cands = P.candidatesFor(state, pid, legal);        /* 纯枚举、不抽 rng */
      const f = P.forwardCands(state, pid, cands, params, { temp: RANK_TEMP });   /* 纯打分、不抽 rng */
      RANK_ST.dec++;
      let p1 = -1, p2 = -1;
      for (let i = 0; i < f.probs.length; i++) { const v = f.probs[i]; if (v > p1) { p2 = p1; p1 = v; } else if (v > p2) p2 = v; }
      /* ← 用户要的那条闸："本来一选和二选差距不大、有随机性的地方"才动 */
      let gap = 2;
      if (RANK_GATE === 'near') {
        let pt = -1;
        for (let i = 0; i < cands.length; i++) if (cands[i].key === PUSH_SK && f.probs[i] > pt) pt = f.probs[i];
        if (pt >= 0) gap = p1 - pt;                      /* 目标卡不在菜单里 ⇒ gap=2 ⇒ 不动手 */
      } else gap = p1 - p2;
      RANK_ST.gapSum += gap;
      if (f.probs.length > 1 && gap <= RANK_MARGIN) {
        RANK_ST.close++;
        let hit = -1;
        for (let i = 0; i < cands.length; i++) if (cands[i].key === PUSH_SK) { hit = i; break; }
        const l = legal.find(function (x) { return x && x.key === PUSH_SK; });
        if (hit >= 0 && l && l.affordable !== false) {
          RANK_ST.fired++;
          let tot = 0; const w = new Float64Array(cands.length);
          const pFloor = (RANK_FLOOR == null) ? -1 : RANK_FLOOR * p1;
          for (let i = 0; i < cands.length; i++) {
            w[i] = f.probs[i];
            if (i === hit) w[i] = (RANK_FLOOR == null) ? (f.probs[i] * (1 + RANK_BIAS)) : Math.max(f.probs[i], pFloor);
            tot += w[i];
          }
          RANK_ST.moved += Math.max(0, w[hit] - f.probs[hit]);
          if (tot > 0) {
            /* 一次 `state.rng.next()`（与"原样交给冠军"那条路消耗**同样多**的随机流 ⇒ 两支可比） */
            const r = state.rng.next(); let acc = 0;
            for (let i = 0; i < cands.length; i++) { acc += w[i] / tot; if (r < acc) return cands[i]; }
            return cands[cands.length - 1];
          }
        }
      }
    }
    return inner(state, pid, legal);
  };
};

const subjectSelBase = (RANK && !PAYLOAD && !INJECT && !SMART && !COMBO && !BAN && !PURE && !SUBJECT && !planSubjectSel && !swapParams)
  ? rankSel
  : (PUSH && !PAYLOAD && !INJECT && !SMART && !COMBO && !BAN && !PURE && !SUBJECT && !planSubjectSel && !swapParams)
  ? pushSel
  : (PURE && !PAYLOAD && !INJECT && !SMART && !COMBO && !BAN && !planSubjectSel)
  ? pureSel
  : (planSubjectSel && !PAYLOAD && !INJECT && !SMART && !COMBO)
  ? planSubjectSel
  : (BAN && !PAYLOAD && !INJECT && !SMART && !COMBO)
  ? banSel
  : (COMBO && !PAYLOAD && !INJECT && !SMART)
  ? comboSubjectSel
  : (SMART && !PAYLOAD && !INJECT)
  ? smartSel
  : (INJECT && !PAYLOAD)
  ? injectSel
  : PAYLOAD
  ? (function () {
    const k = PAY_KEY[PAYLOAD];
    if (!k) { console.error('--payload 未知: ' + PAYLOAD + '（可选: ' + Object.keys(PAY_KEY).join(' ') + '）'); process.exit(1); }
    return function () { return asChooser(makeSaver(k)); };
  })()
  : (SUBJECT
    ? function () { return asChooser(FN[SUBJECT]); }
    : function () { return subjectPolicy(); });
/* 只测量：主体席每次决策写一行；rareLegal = 本决策可执行且可负担的稀有键。 */
const AUDIT_RARE = new Set(['proto','cannon','tank','armor','transfer','taunt','miniT','jinshield','laserEye','firestorm','ring','holo','bigT','mine','curse']);
const subjectSel = !AUDIT ? subjectSelBase : function () {
  const inner = subjectSelBase();
  return function (state, pid, legal) {
    const pick = inner(state, pid, legal);
    if (pick) {
      const key = (typeof pick === 'string') ? pick : pick.key;
      if (key) {
        const me = state.p[pid] || {};
        const opps = [];
        for (let i = 0; i < state.p.length; i++) if (i !== pid && state.p[i].hp > 0) opps.push(state.p[i]);
        const maxOppEp = opps.length ? Math.max.apply(null, opps.map(function (o) { return o.ep | 0; })) : 0;
        const minOppHp = opps.length ? Math.min.apply(null, opps.map(function (o) { return o.hp; })) : 0;
        const maxOppHp = opps.length ? Math.max.apply(null, opps.map(function (o) { return o.hp; })) : 0;
        const maxOppBead = opps.length ? Math.max.apply(null, opps.map(function (o) { return (o.elec ? 1 : 0) + (o.boom ? 1 : 0); })) : 0;
        const rareLegal = [];
        for (let li = 0; li < legal.length; li++) if (legal[li].affordable && AUDIT_RARE.has(legal[li].key)) rareLegal.push(legal[li].key);
        AUDIT_ROWS.push({ belief: FLAG.belief === '1' ? 1 : 0, round: state.round | 0, key: key,
          hp: me.hp, ep: me.ep | 0, elec: me.elec ? 1 : 0, boom: me.boom ? 1 : 0, ring: me.ringStreak | 0,
          curse: me.curse | 0, stickers: (me.stickers || []).length, alive: opps.length,
          maxOppEp: maxOppEp, minOppHp: minOppHp, maxOppHp: maxOppHp, maxOppBead: maxOppBead,
          target: pick.target == null ? -1 : pick.target, legalRare: rareLegal.join(',') });
      }
    }
    return pick;
  };
};
const subjectLabel = (RANK && !PAYLOAD && !INJECT && !SMART && !COMBO && !BAN && !PURE && !SUBJECT)
  /* ⚠ 千问 10-03 复核补：`--pushrank` 这一臂原先**没有自己的标签**，stdout 上顶着"冠军"两字 ⇒
   *   读日志的人会把"提顺位后的 38.9%"当成出厂读数（门腿 ⑥e 对 push 臂钉过这一点，DS 那批漏了）。 */
  ? ('提顺位·' + PUSH_NAME + ' ep≥' + PUSH_MINEP + ' 闸(' + RANK_GATE + ' margin≤' + RANK_MARGIN + ') '
    + (RANK_FLOOR == null ? ('×(1+' + RANK_BIAS + ')') : ('下界=' + RANK_FLOOR + '×一选')))
  : (PUSH && !PAYLOAD && !INJECT && !SMART && !COMBO && !BAN && !PURE && !SUBJECT)
  ? ('探索提前·' + PUSH_NAME + ' ep≥' + PUSH_MINEP + ' 且 round%' + PUSH + ' ·目标=' + PUSHTGT)
  : PAYLOAD ? ('消融·只换弹头 ' + PAYLOAD)
  : (PURE && !INJECT && !SMART && !COMBO && !BAN && !planSubjectSel) ? ('纯招·只出 ' + PURE + ' + ジ')
  : (planSubjectSel && !INJECT && !SMART && !COMBO) ? ('连招·蓄能→电磁炮')
  : (BAN && !INJECT && !SMART && !COMBO) ? ('消融·拿掉 ' + BAN)
  : (COMBO && !INJECT && !SMART) ? (comboLabel + ' 叠' + STACK)
  : (SMART && !INJECT) ? ('正确用法 ' + SMART)
  : INJECT ? ('边际注入·能用就用 ' + INJECT)
    : (SUBJECT ? ('脚本 ' + SUBJECT)
      : (SWAP_FILE ? ('冠军→第 ' + SWAP_ROUND + ' 回合换 ' + SWAP_FILE.replace(/^.*[\\/]/, '').replace(/\.bak$/, '')) : '冠军'));
const champ = runSubject(subjectSel, subjectLabel);
const ctrl = runSubject(function () { return asChooser(Bots.pickRandom); }, '对照 pickRandom');

/* 名次格按**这张桌实际有几人**印（同 `style-exam.mjs` 里 `N >= 4 ?` 那条口径）。
 *   旧写法固定印 4th/5th ⇒ 3P 档上 `s.ranks[3]` 是 undefined ⇒ 打成 `4th=NaN%`；
 *   而 `top3` 在 3P 恒等于 100% —— 一格没有信息量的读数印在表里，比不印更容易被误读。 */
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
for (const s of [champ, ctrl]) {
  const rk = [];
  for (let i = 1; i < Math.min(N, ORD.length); i++) rk.push('  ' + ORD[i] + '=' + s.pct(s.ranks[i], s.total));
  console.log('[' + s.label + '] 1st=' + s.pct(s.ranks[0], s.total) +
    ' 严胜=' + s.pct(s.strictFirst, s.total) + ' 并列=' + s.pct(s.tieOnlyFirst, s.total) +
    rk.join('') +
    '   | top2=' + (N >= 3 ? s.pct(s.ranks[0] + s.ranks[1], s.total) : '（2 人桌恒 100%，不印）') +
    (N >= 4 ? ' top3=' + s.pct(s.ranks[0] + s.ranks[1] + s.ranks[2], s.total) : ''));
  if (PLACE) console.log('  [名次·存活] place=' + (100 * s.placeRate).toFixed(1) + '%  top2=' + (100 * s.placeTop2Rate).toFixed(1) + '%  topHalf=' + (100 * s.placeTopHalfRate).toFixed(1) + '%  （2P 恒等于 1st；3P = 1st + 0.5×2nd；50% = 公平中点）');
  console.log('    各座位 1st 率: ' + s.seatGames.map(function (g, i) { return 'P' + i + '=' + s.pct(s.seatFirst[i], g); }).join(' '));
  console.log('    前置条件: 主体场均承伤=' + s.takenPerGame.toFixed(2) + '  平均回合=' + s.avgRounds.toFixed(1) + '  转移事件=' + s.transferEv + '  火焰伤害事件=' + s.fireEv);
  console.log('    机制: 自己的攻击被弹回=' + s.reflectSelfPerGame.toFixed(2) + ' 次/局  平局率=' + (s.drawRate * 100).toFixed(0) + '%  终局血量=' + s.hpEnd.toFixed(2));
  console.log('    拆分: 含深经济对手 ' + s.pct(s.deepFirst, s.deepGames) + '（' + s.deepGames + ' 局）  vs  不含 ' +
    s.pct(s.shallowFirst, s.shallowGames) + '（' + s.shallowGames + ' 局）  Δ=' +
    ((s.deepGames && s.shallowGames) ? ((s.deepFirst / s.deepGames - s.shallowFirst / s.shallowGames) * 100).toFixed(1) + 'pt' : '-'));
  /* E62（qoder 09-27）：**反弹席**分箱（只记录）—— 看的是"混合桌里有一席反弹"这一格；
   * 整桌反弹那一格由 `--field=reflectwall` 量（v1.4.7 起就在，见本文件 `REFL` 处的 09-28 更正）。 */
  console.log('    拆分: 含反弹席(reflectspam) ' + s.pct(s.reflFirst, s.reflGames) + '（' + s.reflGames + ' 局）  vs  不含 ' +
    s.pct(s.noreflFirst, s.noreflGames) + '（' + s.noreflGames + ' 局）  Δ=' +
    ((s.reflGames && s.noreflGames) ? ((s.reflFirst / s.reflGames - s.noreflFirst / s.noreflGames) * 100).toFixed(1) + 'pt' : '-'));
}

if (PURE && !PAYLOAD && !INJECT && !SMART && !COMBO && !BAN && !planSubjectSel) {
  console.log('[纯招自检] 决策 ' + PURE_ST.dec + ' 次，其中 ' + PURE + ' 可负担 ' + PURE_ST.hit + ' 次 = ' +
    (PURE_ST.dec ? (PURE_ST.hit / PURE_ST.dec * 100).toFixed(1) : '0') + '%' +
    (PURE_ST.hit === 0 ? '   !!! 从未可负担 ⇒ 纯招没跑起来，Δ 不可读' : '   OK 纯招有效'));
}
if (planSubjectSel && !PAYLOAD && !INJECT && !SMART && !COMBO) {
  console.log('[连招自检] 决策 ' + PLAN_ST.dec + ' 次：攒钱(ジ) ' + PLAN_ST.save + ' 次、蓄能 ' + PLAN_ST.charge + ' 次、电磁炮 ' + PLAN_ST.rail + ' 次' +
    (PLAN_ST.rail === 0 ? '   !!! 从未打出电磁炮 ⇒ 连招没走通，Δ 不可读' : '   OK 连招跑通了'));
}
if (BAN && !PAYLOAD && !INJECT && !SMART && !COMBO) {
  console.log('[消融自检] 决策 ' + BAN_ST.dec + ' 次，其中被拿掉的技能在可负担集里 ' + BAN_ST.legal + ' 次 = ' +
    (BAN_ST.dec ? (BAN_ST.legal / BAN_ST.dec * 100).toFixed(1) : '0') + '%' +
    (BAN_ST.legal === 0 ? '   !!! 该技能从不进 legal ⇒ 消融是空操作，Δ 不可读' : '   OK 消融有效'));
}
if (PUSH) {
  /* 生效判据落在**行为计数**上（窗口开了多少次 / 真打出去多少次 / 打在谁身上），不落在"旗标读到了"上。
   * 并且**并报兑现率** `fired/opp` —— 门 D223 的"剂量真的分档"腿读的就是这个数（第一版按局内窗口序号数，三档几乎没差，被它抓到）。 */
  const rate = PUSH_ST.opp ? PUSH_ST.fired / PUSH_ST.opp : 0;
  const seatN = Object.keys(PUSH_ST.tgt).length;
  console.log('[提前自检] 窗口（主体 `ep≥' + PUSH_MINEP + '` 且' + PUSH_NAME + '可付的决策）' + PUSH_ST.opp + ' 个 = ' +
    (champ.total ? (PUSH_ST.opp / champ.total).toFixed(3) : '0') + ' 个/局（' + champ.total + ' 局），'
    + '打出去 ' + PUSH_ST.fired + ' 次（兑现率 ' + (rate * 100).toFixed(1) + '% · 口径 = 只在 `round % ' + PUSH + ' === 0` 的回合兑现）' +
    ' · 目标分布 ' + JSON.stringify(PUSH_ST.tgt) + '（' + seatN + ' 个不同席位）· 平手 ' + PUSH_ST.tie + ' 次' +
    (PUSH_ST.opp === 0 ? '   !!! 窗口从不打开 ⇒ 这一臂没测到任何东西（门槛 ep≥' + PUSH_MINEP + ' · 卡=`' + PUSHKEY + '`），Δ 不可读'
      : (PUSH_ST.fired === 0 ? '   !!! 窗口开了却一次没打 ⇒ 计数/可付判定失效' : '   OK 实验有效')));
}
if (GRANT) {
  console.log('[补贴自检] --grant=' + GRANT + ' 已生效 ' + GRANT_ST.rounds + ' 个主体回合（主体回合数应≈局数×回合数）');}
if (COMBO && !PAYLOAD && !INJECT && !SMART) {
  console.log('[组合技自检] 叠层=' + STACK + ' 决策 ' + COMBO_ST.dec + ' 次：贴符咒 ' + COMBO_ST.curse + ' 次、攒钱(ジ) ' + COMBO_ST.save + ' 次、天火引爆 ' + COMBO_ST.detonate + ' 次' +
    (COMBO_ST.detonate === 0 ? '   !!! 从未引爆 => 组合从未走通，Δ 不可读' : '   OK 组合跑通了'));
}
if (SMART && !PAYLOAD && !INJECT) {
  console.log('[正确用法自检] 决策 ' + SM_ST.cand + ' 次，条件成立且可负担 ' + SM_ST.hit + ' 次 = ' +
    (SM_ST.cand ? (SM_ST.hit / SM_ST.cand * 100).toFixed(1) : '0') + '%' +
    (SM_ST.hit === 0 ? '   !!! 0 次 => 条件从未成立，Δ 不可读' : '   OK 实验有效'));
}
if (INJECT && !PAYLOAD) {
  const r = INJ.dec ? INJ.n / INJ.dec : 0;
  console.log('[注入自检] 决策 ' + INJ.dec + ' 次，其中可用并注入 ' + INJ.n + ' 次 = ' + (r * 100).toFixed(1) + '%' +
    (INJ.n === 0 ? '   !!! 0 次 => 该卡进不了 legal（条件门），Δ 不可读' : '   OK 实验有效'));
}
if (PAYLOAD) {
  const perGame = PAY_CASTS.n / Math.max(1, champ.total);
  console.log('[消融自检] payload 实际打出 ' + PAY_CASTS.n + ' 次 = 每局 ' + perGame.toFixed(2) + ' 次' +
    (PAY_CASTS.n === 0 ? '   !!! 0 次 => 该 payload 进不了 legal（条件门），Δ 不可读'
      : (perGame < 0.05 ? '   !!! 打出过少，Δ 主要由"恒出ジ"决定' : '   OK 实验有效')));
}

console.log('');
console.log('=== ' + subjectLabel + ' 的经济行为（这套指标才是"货架"的直接读数）===');
console.log('决策次数=' + champ.decisions + '  到达过的最高 ep=' + champ.maxEp +
  '  ep>=3 的决策占比=' + champ.pct(champ.epGe3, champ.decisions) +
  '  cost>=3 出手占比=' + champ.pct(champ.cost3, champ.decisions));
console.log('  决策时 ep 分带: 0-1=' + champ.pct(champ.epBands[0], champ.decisions) +
  '  2-4=' + champ.pct(champ.epBands[1], champ.decisions) +
  '  5-9=' + champ.pct(champ.epBands[2], champ.decisions) +
  '  10+=' + champ.pct(champ.epBands[3], champ.decisions) +
  '   ← 若 5+/10+ 占比高，则"钱不够"不是约束，问题是**买了什么**');
const tot = Object.keys(champ.use).reduce(function (a, k) { return a + champ.use[k]; }, 0);
const sorted = Object.keys(champ.use).sort(function (x, y) { return champ.use[y] - champ.use[x]; });
console.log('出手种类=' + sorted.length + '  分布（前 ' + TOPCARDS + '）:');
for (const k of sorted.slice(0, TOPCARDS)) {
  const nm = R.byKey[k] ? R.byKey[k].name : k;
  const c = S.computeCost(S.createState('multi', { next: T.mulberry32(7) }, N), 0, k);
  console.log('  ' + nm.padEnd(10) + (champ.use[k] / tot * 100).toFixed(1).padStart(5) + '%' +
    /* ⚑ 10-25 夜班：这一列印的是**一位小数**的占比 ⇒ 0.04% 会读成 `0.0%`，而本班正是这样把
     *   "天火 0.0%" 当成了"天火没出现过"（§E740：真剂量是 0.03~0.06 次引爆/局）。
     *   ⇒ 占比后面必须跟着**绝对次数**：`0.0%  次数=171` 与 `0.0%  次数=0` 长得一样，但判的是两件事。
     *   （同族在册：`分母为 0 的 0%` 与真 0 同形 ‖ §E271 早已定过"用量要报成用户手里的单位"。） */
    '  次数=' + champ.use[k] +
    '   费用=' + ((c && c.ok) ? c.ep : '?'));
}
console.log('耗时 ' + ((Date.now() - t0) / 1000).toFixed(1) + 's');

/* §E271：大雷的**用量**要报成用户手里的单位（"每几局一张"），而且数是从引擎事件里来的。
 * ⚠ 两条路径共用这一行（现网 `--shipbigt` / 工具外挂 `--bigtpush`）⇒ 门 D224⑤ 才能拿它比"两份实现漂了没有"；
 *    只有外挂路径才有"窗口/兑现率"可报（那是工具自己数的），所以那两栏按路径分岔，不许假装两边都有。 */
if (SHIP_EFFECTIVE >= 1 || PUSH) {
  const casts = (champ.use && champ.use[R.SK.BIG_T]) || 0;
  const perGame = champ.total ? casts / champ.total : 0;
  console.log('[大雷用量] 路径=' + (PUSH ? '工具外挂(--bigtpush=' + PUSH + ')' : '现网(evo BIGT_PUSH=' + SHIP_EFFECTIVE + ')')
    + ' · 真打出 **' + casts + ' 张 / ' + champ.total + ' 局 = 每 ' + (perGame > 0 ? (1 / perGame).toFixed(1) : '∞') + ' 局一张**'
    + '（占主体出手 ' + (tot ? (casts / tot * 100).toFixed(1) : '0') + '%）'
    + (casts === 0 ? '   ← 一次都没打 ⇒ 这一臂没测到东西（档太稀或窗口从没打开），不许记"无效"' : ''));
}

/* §E275：摄魂的用量单独印一行 —— **口径必须与"软提升"匹配**（只有 ε>0 才谈得上触发）。 */
if (DRAIN_EFFECTIVE >= 1 && EPS_ACTIVE) {
  const dcasts = (champ.use && champ.use[R.SK.DRAIN]) || 0;
  const dper = champ.total ? dcasts / champ.total : 0;
  console.log('[摄魂用量] 路径=现网(evo DRAIN_PUSH=' + DRAIN_EFFECTIVE + ' · ε=' + (EPS_TIER ? '档位 ' + EPS_TIER : SHIP_EPS + '/' + SHIP_EPMODE) + ')'
    + ' · 真打出 **' + dcasts + ' 张 / ' + champ.total + ' 局 = 每 ' + (dper > 0 ? (1 / dper).toFixed(1) : '∞') + ' 局一张**'
    + '（占主体出手 ' + (tot ? (dcasts / tot * 100).toFixed(2) : '0') + '%）· 窗口=自己 hp≤1'
    + (dcasts === 0 ? '   ← 一次都没打 ⇒ 这一臂没测到东西（档太稀、窗口从没开、或这张牌不可付），不许记"无效"' : ''));
}

/* ===== §E136：逐桌子命中数落盘（`--dump-per=<file>`，默认关）=====
 * 为什么要它：配对 95% 区间的分母是**同一批桌子上的差值**，汇总百分比算不出来（§E137 那种"未配对 SE"只会偏保守）。
 * 只在旗标给出时写文件，stdout 一字不加 ⇒ 与老口径逐字相同。 */
if (FLAG['dump-per']) {
  const lines = ['#eval5p-percombo', '#seed=' + SEED, '#games=' + GAMES, '#n=' + N, '#pool=' + POOL_MODE,
    /* v1.5.325 §E246（千问 10-02 夜班撞上来的）：表头**必须能唯一确定装配**。
     * 原来少了 `#mode` 这一维 ⇒ 把 multi 的落盘和 long 的落装配对，这把尺自己看不见（两边的 seed/桌数一模一样），
     * 而跨模式的 1st 差好几 pt —— 正是本仓"结果对、理由错"那一族。加一行，旧落盘不受影响（读侧按 key 取）。 */
    '#mode=' + (MODE || 'multi(默认)'), '#every=' + EVERY, '#field=' + (FIELD || '-'), '#file=' + FILE,
    /* §E255：改价世界必须写进配对身份 —— 否则"世界 4 珠"的落盘与"出厂 5 珠"的落盘会被这把尺当成同世界配对着配对，
     * 而跨世界的绝对电平本来就不可以比（那正是本节判据 Q3 要防的）。 */
    '#bigtcost=' + (FLAG.bigtcost == null ? 'factory' : String(BIGTCOST)), '#ban=' + (BAN || '-'),
    /* §E262：探索提前这一臂的两个自由量也必须进配对身份（`--bigtpush` 与 `--bigttgt` 任一不同就不是同一臂）。 */
    '#bigtpush=' + (PUSH || 0) + '/' + PUSH_MINEP, '#bigttgt=' + (PUSH ? PUSHTGT : '-'),
    /* §E264：`--pushkey` 决定"提前的是哪张卡"、`--drainhp` 决定摄魂那扇窗有多宽 ⇒ 两维都进配对身份。
     * ⚠ 摄魂臂与大雷臂的 seed/桌数/剂量可以完全一样，只有这两维不同 ⇒ 少写一行就会把两张卡的臂配成同世界（§E246 那一族）。 */
    /* §E267：**提顺位臂的卡名也必须落盘** —— 否则这一臂的落盘里 `#pushkey=-`，
     * 与"出厂"那一份逐字相同 ⇒ 下一个人从表头读不出这臂动的是哪张卡（"回显生效值"那条）。 */
    '#pushkey=' + ((PUSH || RANK) ? PUSHKEY : '-'),
    /* §E266：提顺位这一臂的自由量（margin/bias）也必须进配对身份 —— 少写一行就会把两档配成同世界。 */
    '#pushfloor=' + (RANK ? (RANK_MARGIN + '/' + RANK_BIAS + '/' + RANK_GATE + '/' + (RANK_FLOOR == null ? '-' : RANK_FLOOR)) : '-'),
    '#drainhp=' + ((R.MODES[MODE || 'multi'] || {}).drainHpMax),
    /* §E271/§E273：现网路径的**有效档**（`--shipbigt` 或引擎默认）也是**臂维** —— 它与"工具外挂"的落盘其余各维可以完全一样，
       缺这一维就会把两条路配成同臂。⚠ v1.5.333 起写的是**引擎回读到的值**（不设旗标也写默认档），不是"旗标有没有出现"。
       ⇒ 所以这一维**不许在这里硬写默认值是几**：调 `evo.js` 的常数时这里自己会跟着变（§E278 记的教训：写过"默认 8"，p 改 12 后这行就成了假口径）。 */
    '#shipbigt=' + String(SHIP_EFFECTIVE),
    /* §E275：摄魂档与 **ε 口径**都是臂维 —— 少了 `#eps`，"贪心考卷"与"带探索的臂"两批落盘会被配成同一世界，
       而前者对摄魂档结构性失明（读数必然相同）⇒ 那是一副**静默的错配**（记忆：补表头 ≠ 补守卫）。 */
    '#shipdrain=' + String(DRAIN_EFFECTIVE),
    '#eps=' + (EPS_TIER ? ('tier:' + EPS_TIER) : (SHIP_EPS > 0 ? (SHIP_EPS + '-' + SHIP_EPMODE + '-k' + SHIP_EPSK) : '0')),
    '#swap=' + (SWAP || '-'), '#arm\tidx\tnames\tgames\tfirst\tstrict'];
  for (const s of [{ arm: 'subject', r: champ }, { arm: 'ctrl', r: ctrl }]) {
    s.r.perCombo.forEach(function (c, i) {
      lines.push(s.arm + '\t' + i + '\t' + c.names + '\t' + c.games + '\t' + c.first + '\t' + c.strict);
    });
  }
  writeFileSync(FLAG['dump-per'], lines.join('\n') + '\n');
  /* §E267：**自检必须在顶层无条件印** —— 我第一版把它挂在 `[提前自检]` 后面，
 * 而那一行在 `if (PUSH)` 里 ⇒ 纯提顺位臂（不设 `--bigtpush`）**一声不响**（本条正是这一族病：静默的量具）。 */
console.log('逐桌子命中数 → ' + FLAG['dump-per'] + '（' + champ.perCombo.length + ' 组 × ' + GAMES + ' 局）');
}
