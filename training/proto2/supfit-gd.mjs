#!/usr/bin/env node
/* supfit-gd.mjs — A 臂：教师蒸馏的**精确梯度**版（ZCode · 10-31，PREREG-2026-10-31-PG-TRAIN §二A）
 *
 * 与 chain-supfit（CEM 版蒸馏）唯一变量 = 求解器：
 *   数据管线逐字镜像（同随机流/同教师/同 800 组/同 75-25 切/同 lockTarget:false/同 temp=1/同 1-类频加权），
 *   CEM@sig0.08×80代×pop32 → Adam + 反传（tapeBackward，selftest3 六腿先行）。
 * 目标 = 加权键级对数似然（教师给键；键内候选是同一手的珠/目标变体）：
 *   loss = −Σ_gr w(wantKey)·log kProb[wantKey]，u_j = −w·dLogKeyP。
 * 对表基准（scratch/arms/supfit-w1.bak.meta.json）：留出同键 top-1 75.5% ‖ 加权似然 −1.429 ‖ railgun 39/39。
 * ⚑ 读数纪律：lr 只按**训练**似然挑（不偷看留出），挑完的档才报留出。
 */
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { sandbox, loadChamp, rejectUnknownFlags, chargeProfile } from '../../tools/audit-lib.mjs';   // chargeProfile = 珠账的单一来源（与门 `bead`、mastery 同一量具）
import { widOf } from '../../champion-map/pack-id.mjs';   // 起点身份入档用（与 supfit-full 同一契约）
import { install as installArch2, readPack2, packCfgExit } from './arch2.mjs';
import { createArena2 } from './arena2.mjs';
import { layoutOf, tailOf, tapeForward, tapeBackward, dLogKeyP, dLogPi, dropObs6Tape, assertObsArch } from './pg-lib.mjs';
import { runSelftest3 } from './selftest3.mjs';
import { printNetworkBanner, requireWidened, requireLiveStart } from './net-banner.mjs';
import { pickChain, pickKey } from './chain-lib.mjs';
import { scanChargeRounds, GUARD_FAMILY } from './skill-mastery.mjs';   // 预示式代理 + 防席名单的单一来源（千问 §二十三/11-01）
import { rosterFromArg, shapesFromArg } from './roster-lib.mjs';   // 对手表/桌形的单一来源（见该文件头注）
import { purifyStateOf } from './purify-shape-lib.mjs';   // 窗口掩码的净化可清状态口径（与引擎 purgeSelf 同清单）

const argv = process.argv.slice(2);
rejectUnknownFlags(argv, ['upstream', 'up', 'obs', 'groups', 'lr', 'steps', 'seed', 'out', 'tag', 'objective', 'dagger', 'defWeight', 'oracleSubset', 'dagtemp', 'pool', 'shapeBal', 'classPow', 'classCap', 'keySplit', 'teacher', 'teacher2', 'teacher2frac', 'teacher2keys', 'teacher2Shapes', 'teacher2shapes', 'teacher3', 'teacher3frac', 'teacher3keys', 'teacher3Shapes', 'teacher4', 'teacher4frac', 'teacher4keys', 'teacher4Shapes', 'shapeTeachers', 'rolloutMode', 'arenaPool', 'arenaShapes', 'rareOnly', 'rareFrac', 'condWeight', 'labelKindsMin', 'labelSupportMin', 'smoke', 'regen', 'detDose', 'seatDrop', 'seatL2', 'snapEvery', 'segEvery', 'onlySeg', 'winOnly', 'teacherGate', 'teacherGateT', 'teacherGateHp', 'selfTeacher', 'allowLegacyWidth', 'allowDeadWidth', 'seqOutV2', 'bagFix', 'winKeys', 'winAnchorW'], 'supfit-gd');
const arg = (k, d) => { const a = argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const UP = String(arg('upstream', arg('up', 'docs/artifacts/obs6-coldstart/MX8-R6C-KL.bak')));
const OBS_SPEC = String(arg('obs', '')).trim();
const SEQ_OUT_V2 = arg('seqOutV2', '0') === '1';
const BAG_FIX = arg('bagFix', '0') === '1';
const NGRP = Math.max(60, Number(arg('groups', 800)) || 800);
const LR = Number(arg('lr', 0.02)) || 0.02;
const STEPS = Math.max(10, Number(arg('steps', 400)) || 400);
const SEED_ARG = arg('seed', null);
const SEED = Number(SEED_ARG == null ? 20261031 : SEED_ARG) || 20261031;
const OUT = String(arg('out', 'scratch/arms/supfit-gd1.bak'));
const TAG = String(arg('tag', ''));
/* `--snapEvery=N`（11-15 夜 · ZCode · Tier1 课表 T1-2 的快照对冲）：DAgger 每轮存一粒
 *   `<out>.snap<r>.bak`（META 全字段同终局产物 + snap=r）——链式蒸馏的洗损随轮数走，
 *   "转化出现且强度未塌"的那一粒要按轮选，不能只看终局。0=关（缺省，主路径逐字不变）。 */
const SNAP_EVERY = Math.max(0, Number(arg('snapEvery', arg('segEvery', 0))) || 0);
let HF = '';
try { HF = widOf(readFileSync(UP, 'utf8')) || ''; } catch (e) { HF = ''; }
/* ⚑ 目标层级（千问 · 10-31 午后补，A 臂读数的另一半）：
 *   `key`（默认 = ZCode 的 A 臂，逐字不变）= 键级似然 `log P(key)`。两级 softmax 的键层取 `bestOf`
 *     （键内最大 logit）⇒ 梯度只碰"当前键内赢的那一枚"，**从不表态该赢哪一枚**。而 `policy.js:680`
 *     给「蓄能」两枚同键候选（bead=elec/boom），电珠才是电磁炮的门票（`state.js` RAILGUN 需 p.elec≥1，
 *     珠只活一回合 resolve.js:1296）⇒ 键级蒸馏可以 100% 学会"该等"，却把珠蓄成爆珠（实测 gd1：电 51 / 爆 576）。
 *   `cand` = 候选级似然 `log π(教师那一枚)`（dLogPi，selftest3 腿 C 已数值对账）⇒ 珠种/目标都在标签里。 */
const OBJ = String(arg('objective', 'key'));
if (OBJ !== 'key' && OBJ !== 'cand') { console.error('⛔ --objective 只认 key|cand（收到 ' + OBJ + '）'); process.exit(2); }
/* DAgger（§十三 边界②的正解）：轮数默认 0 ⇒ 只有教师自访，路径与 A 臂逐字同 */
const DAG = Math.max(0, Math.min(6, Number(arg('dagger', 0)) || 0));
const DAG_TEMP = Number(arg('dagtemp', 0.15));
const POOL = Math.max(NGRP, Number(arg('pool', 1200)) || 1200);
/* `--shapeBal=1`：把采集配额**摊到全部桌形**（默认 0 = 现役顺序档：够 NGRP 就停 ⇒ 800 组只落在前 2 个桌形里，
 *   这是 10-31 夜里查出来的采集覆盖洞：考场 11 个桌形、采集只见 2 个）。 */
const SHAPEBAL = Number(arg('shapeBal', 0)) ? 1 : 0;
/* `--classPow=<p> --classCap=<m>`：类频幂次（默认 1 ⇒ 1/n 逐字同）与相对最频类的单样本权重倍率上限（默认 0=不封顶）。
 *   p=0.35~0.5 + cap=6~8 可抑制 5 样本极稀有键将强攻防底座冲垮。 */
const CLASS_POW = Number(arg('classPow', 1));
const CLASS_CAP = Number(arg('classCap', 0));
if (!Number.isFinite(CLASS_POW) || CLASS_POW < 0 || CLASS_POW > 2) { console.error('⛔ --classPow 需落在 [0, 2]（收到 ' + arg('classPow', '') + '）'); process.exit(2); }
if (!Number.isFinite(CLASS_CAP) || CLASS_CAP < 0) { console.error('⛔ --classCap 需 >= 0（收到 ' + arg('classCap', '') + '）'); process.exit(2); }
/* `--keySplit=1`：把上游按**代 3**（v:92，键层按决策键分组）装载并出货 ⇒ 用来直接检验 Stage A：
 *   同一个**键级**目标，旧口径下珠种靠起点抽签、新口径下珠种进入键层。参数量不变（DK 只改分组）。 */
const KS = Number(arg('keySplit', 0)) ? 1 : 0;   /* 训练池上限（教师 600 永远保留，学生态按新旧裁） */

const W0 = sandbox();
const refParams = Float64Array.from(loadChamp(W0, 'js/bundled-champion-3p.js', ''));
const raw = readPack2(UP);
/* ⚑ 跨代搬运（Stage B 之后唯一的一条搬运路）：代 2 的容器段表里带 `qHead`（33 个没有任何目标函数读的参数），
 *   而代 3 的尺只认代 3 ⇒ `packCfgExit` 的代闸会把旧包**响亮拒读**（那正是它的作用，不是障碍）。
 *   所以要吃旧包就必须把"我在重解释"写在明面上：cfg 从 dims 手拼 + 参数数组砍掉 qHead 那一段。
 *   砍掉它不改变策略算出的任何一手 —— 这条不是嘴上说的，验收见 §二十（前后 7993 个参数逐位同）。 */
const srcSegQ = ((raw.layout && raw.layout.seg) || []).find((x) => x.name === 'qHead');
const srcDims = raw.dims || {};
const got = srcSegQ
  ? { cfg: { mutMode: 'seg', seatH: srcDims.seatH, actH: srcDims.actH, hid: srcDims.hid, hid2: srcDims.hid2,
             input: srcDims.input, inter: srcDims.inter || 0, tinter: srcDims.tinter || 0, gen: 3, keySplit: KS },
      gen: 3, era: '代 ' + (srcDims.gen || '?') + ' → 代 3（显式砍 qHead ' + srcSegQ.len + ' 个参数）', carried: srcSegQ }
  : packCfgExit(raw, UP);
assertObsArch(got.cfg, OBS_SPEC, 'supfit-gd', UP);
const W = sandbox();
installArch2(W, Object.assign({ mutMode: 'seg' }, got.cfg, (KS ? { gen: 3, keySplit: 1 } : {}), (SEQ_OUT_V2 || Number(got.cfg.seqOutV2 || 0) > 0) ? { seqOutV2: 1 } : {}, (BAG_FIX || Number(got.cfg.bagFix || 0) > 0) ? { bagFix: 1 } : {}));
const P = W.EpirusPolicy, T = W.EpirusTrainer, S = W.EpirusState, R = W.EpirusRules;
const up = (() => {
  if (got.carried) {
    console.log('  ⚑ 跨代搬运：从源容器去掉 qHead 段 [' + got.carried.off + ',' + (got.carried.off + got.carried.len) + ') 共 ' + got.carried.len + ' 个参数（代 3 无价值头）');
    const a = Float64Array.from(raw.a || []);
    const t = new Float64Array(a.length - got.carried.len);
    t.set(a.subarray(0, got.carried.off), 0);
    t.set(a.subarray(got.carried.off + got.carried.len), got.carried.off);
    return t;
  }
  return P.unpack(raw, true);
})();
if (!up || up.length !== P.paramCount()) { console.error('⛔ 上游读不出/参数数不符：' + UP + '（' + (up ? up.length : 'null') + ' vs ' + P.paramCount() + '）'); process.exit(2); }
printNetworkBanner({ tool: 'supfit-gd', source: UP, input: got.cfg.input || '?', hid2: got.cfg.hid2 || 24, params: up.length, modeBias: !!got.cfg.modeBias, tacBias: !!got.cfg.tacBias, willAddTacBias: false, canAddTacBias: false });
{ const we = requireWidened({ source: UP, hid2: got.cfg.hid2 }, argv); if (we) process.exit(we); }
{ const wd = requireLiveStart({ source: UP }, argv); if (wd) process.exit(wd); }
const ly = layoutOf(P);
if (ly.L.tinterK > 0 || ly.L.interK > 0) { console.error('⛔ interK/tinterK>0 ⇒ pg-lib 拒跑'); process.exit(2); }
const preflight = runSelftest3(W, P, up, UP);
if (preflight) { console.error('⛔ 上游梯度预检未过 ⇒ supfit-gd 不启动（exit ' + preflight + '）'); process.exit(preflight); }
/* `--arenaPool`（千问 · 11-01 收敛到 `roster-lib` 单源）：`product` = 产品 7 脚本；`names:a,b,…` = 摆已登记的
 *   任意对手（含两个训练池都没在用的 specialist）；空 = 研究卷 mild 分层原路。搬了池就**不分层**（产品卷同形）。 */
const A2_POOL_ARG = String(arg('arenaPool', ''));
const A2_ROSTER = rosterFromArg(W, T, A2_POOL_ARG, 'supfit-gd');
const A2_SHAPES = shapesFromArg(arg('arenaShapes', A2_POOL_ARG ? '3:multi,5:multi' : ''), 'supfit-gd');
const A2 = createArena2(W, { refParams, temp: 0.15, highN: 1, stratified: !A2_ROSTER, stratCap: A2_ROSTER ? undefined : 2, stratMix: A2_ROSTER ? undefined : 0.5, roster: A2_ROSTER || undefined, shapes: A2_SHAPES || undefined, regen: Number(arg('regen', 0)) || 0 });
const HAS_SHAPE_WEIGHTS = A2.shapes.some((s) => s.weight > 1);
if (HAS_SHAPE_WEIGHTS && !SHAPEBAL) { console.error('⛔ --arenaShapes 的 @W 逐格权重需要同时给 --shapeBal=1；否则权重不会进采集配额'); process.exit(2); }

/* ---- 收集：与 chain-supfit 逐字同流（默认 seed 20261030 LCG、同 salt/局号、同教师、同克隆）----
 * ⚑ `--dagger=R`（默认 0）：round 0 = 教师自访（= A 臂原样，局号 300000+/盐 4242）；
 *   之后每轮换**学生自己走出来的状态**再标一次教师（`--dagTemp` 部署温度）⇒ 正面治 §十三 边界②"协变量漂移"。
 *   默认路径（R=0）不碰任何一局学生自访、不改变 RNG 消耗次序 ⇒ 产物必须与 `supfit-gd1.bak` 逐位同（这条是回归腿）。
 *   显式 `--seed` 同时改克隆候选 LCG 与局 salt；缺省仍走 20261030/4242，历史产物逐位不变。 */
const COLLECTION_SEED = SEED_ARG == null ? 20261030 : ((SEED ^ 0x9e3779b9) >>> 0) || 1;
const COLLECTION_SALT = SEED_ARG == null ? 4242 : ((SEED ^ 0x85ebca6b) >>> 0) || 1;
let seed = COLLECTION_SEED;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
/* `--teacher=v7mix`（ZCode · 10-31 晚，产品卷反差的一号修法）：链覆写（pickChain 优先）+ **其余全交 v7 价值 argmax**。
 *   为什么：产品考卷（eval-5p 420 局）实测纯链教师的学生"出手种类=3"（ジ/蓄/炮）、含深经济对手 Δ=−19.2pt ——
 *   忠实的攒够链模仿物是**桶专家**不是全能冠军；教师里只会弃权（ji）的那一格，学生原样学成"除了链什么都不做"。
 *   v7 读数走 fit2 的同款入口 `P.value(state,pid,key,params,sh,cand)`（形参次序有在册勘误，别动）。
 *   默认 `chain` 逐字不变（回归腿：`--teacher=chain` 产物与已登记 md5 对表）。 */
const TEACHER = String(arg('teacher', 'chain'));
/* `--teacher=toolkit`（ZCode · 10-31 深夜，用户点名的主线）：教师 = **杂货铺脚本本体**（`EpirusBots.pickToolKit`，
 *   全能地板 + 计划层 P0~P7：聚能环 3 珠链 / 避雷针 / 大雷三层选靶 / 贴贴渐进 / 过载炮 phase / 断环）。
 *   用户原话：v7 当年"克隆杂货铺之后训练"出了很会聚能环+大雷的包——问的是新网络能不能学得**更充分**、别的技能也会用。
 *   与 chain/v7mix 的本质区别：这是**每手都有标签的多技能教师**（不是只会弃权的单链），广度来自地板（pickMix 系）。
 *   key→候选映射：蓄能两枚珠种里**优先电珠**（链线教训：电珠是炮与避雷针的门票；键层 keySplit 已把珠种抬进键层）。
 *   ⚑ pickToolKit 读 `state.events`（"这局用过什么"）——cloneState 是 JSON 往返、events 在 ⇒ 克隆态重标不漂。 */
const keyToCand = (cs, key) => {
  if (!key) return null;
  const hit = cs.filter((c) => c.key === key);
  if (!hit.length) return null;
  if (key === R.SK.CHARGE) { const e = hit.find((c) => (c.bead || '') === 'elec'); if (e) return e; }
  return hit[0];
};

/* miniT 预示式教师（换道后的小雷路线，ZCode · 11-01 深夜）：对 [ep≥2 ∧ 最近 4 回合内 ok 蓄过珠] 的席出小雷
 *   （判据=千问 §二十三 的新代理，precision→railgun 87.99%×7.62）；无这样的席 ⇒ 回落链（保强底盘）。
 *   回合计数与打分尺同源（scanChargeRounds，newturn 进格）。 */
const miniTPick = (state, pid, cs) => {
  const chargeRound = {};
  for (const z of scanChargeRounds(state.events || [], R)) chargeRound[z.pid] = z.round;
  const now = state.round || 1;
  let best = null, bestEp = -1;
  for (let i = 0; i < (state.p || []).length; i++) {
    const o = state.p[i];
    if (!o || i === pid || (o.hp || 0) <= 0) continue;
    if ((o.ep || 0) < 2) continue;
    const cr = chargeRound[i];
    if (cr == null) continue;
    const gap = now - cr;
    if (!(gap >= 0 && gap <= 4)) continue;
    if ((o.ep || 0) > bestEp) { bestEp = o.ep; best = i; }
  }
  if (best == null) return null;
  const hit = cs.filter((c) => c.key === R.SK.MINI_T && c.target === best);
  return hit.length ? hit[0] : null;
};
/* 全能教师（千问 · 11-01，波次 4 之后）：把 §一/§七 量出来的三道门一次打开——
 *   环 = 经济底座（把收入抬过 ep≥5 ⇒ 大雷才进菜单）‖ 电珠链 = 兑现电磁炮 ‖ 爆珠 = 激光眼的门票。
 * 优先级：破防 > 兑现电珠 > 落雷 > 开环 > 补珠（缺哪颗补哪颗，两颗都有就补电珠当链底盘）> 弃权。
 * ⚠ 这不是"把四个技能都写进规则"：每条都只是**该技能的门 + 桶线的定义**，行为仍要靠网络自己学出来。 */
const condPick = (state, pid, cs) => {
  /* 条件化教师：只做一件事——让“对手 lastSkill”进入出招选择。
   * 防席(GUARD_FAMILY/REFLECT/TRANSFER) ⇒ 穿透卡；攻击席(GUN/TANK/SWORD/SNIPE/RAILGUN) ⇒ 反弹/防御；
   * 没有显式条件 ⇒ 回落链。用来给学生“同状态改对手技能 ⇒ 动作必须变”的示范。 */
  const foes = [];
  for (let i = 0; i < (state.p || []).length; i++) if (i !== pid && state.p[i] && state.p[i].hp > 0) foes.push([i, state.p[i]]);
  const def = foes.find(([, o]) => GUARD_FAMILY.indexOf(o.lastSkill) >= 0 || o.lastSkill === R.SK.REFLECT || o.lastSkill === R.SK.TRANSFER);
  if (def) {
    for (const key of [R.SK.CANNON, R.SK.SWORD, R.SK.RAILGUN, R.SK.LASER_EYE]) {
      const hit = cs.find((c) => c.key === key && c.target === def[0]) || cs.find((c) => c.key === key);
      if (hit) return hit;
    }
    const gun = cs.find((c) => c.key === R.SK.GUN && c.target === def[0]) || keyToCand(cs, R.SK.GUN); if (gun) return gun;
    return keyToCand(cs, R.SK.JI) || null;
  }
  const atk = foes.find(([, o]) => [R.SK.GUN, R.SK.TANK, R.SK.SWORD, R.SK.SNIPE, R.SK.RAILGUN].indexOf(o.lastSkill) >= 0);
  if (atk) {
    for (const key of [R.SK.REFLECT, R.SK.GUARD]) { const hit = keyToCand(cs, key); if (hit) return hit; }
  }
  return pickChain(state, pid, cs, R) || keyToCand(cs, R.SK.JI) || null;
};
const allRoundPick = (state, pid, cs) => {
  const me = state.p[pid] || {};
  const laser = cs.filter((c) => c.key === R.SK.LASER_EYE)
    .find((x) => { const o = state.p[x.target]; return o && GUARD_FAMILY.indexOf(o.lastSkill) >= 0; });
  if (laser) return laser;
  const rg = pickKey(cs, R.SK.RAILGUN, 'elec'); if (rg) return rg;
  const bt = pickKey(cs, R.SK.BIG_T); if (bt) return bt;
  const ring = pickKey(cs, R.SK.RING); if (ring) return ring;
  if (!(me.boom > 0)) { const cb = pickKey(cs, R.SK.CHARGE, 'boom'); if (cb) return cb; }
  if (!(me.elec > 0)) { const ce = pickKey(cs, R.SK.CHARGE, 'elec'); if (ce) return ce; }
  return pickKey(cs, R.SK.CHARGE, 'elec');
};

/* 环+链双兑现教师（千问 · 11-01，接 §九 的机制读数）：落雷 > 开环 > 链底盘（`pickChain`，它自带『无珠且 ep≥3 才蓄』的经济规则）。
 * 动机：`ring` 教师（环优先）拿到环 ✔ + 大雷 ✔ 但 5P 只有 15.7（收入全喂环、不兑现）；
 * `chain` 教师（兑现优先）拿到 5P 43.6~64 但大雷 0（每拍先花电珠 ⇒ ep 攒不到 5）。这一档是把两者串在一条
 * 去向上：**能兑现就兑现，兑现不了才开环** ⇒ 问的是『收入去向』能不能同时给出桶线与强度。 */
const ringChainPick = (state, pid, cs) => pickKey(cs, R.SK.BIG_T) || pickKey(cs, R.SK.RING) || pickChain(state, pid, cs, R);
/* 11-17 charge-first 教师：有蓄能就先蓄（电/爆都行），没有蓄能才回链；专治 offer-trace 里
 *   charge 提供 61% 但只选 0.5% 的即时消费反射。只作教师标签，不进产品。 */
const chargePick = (state, pid, cs) => {
  const ce = pickKey(cs, R.SK.CHARGE, 'elec'); if (ce) return ce;
  const cb = pickKey(cs, R.SK.CHARGE, 'boom'); if (cb) return cb;
  return pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0];
};
const chargeBoomPick = (state, pid, cs) => {
  const me = state.p[pid] || {};
  if ((me.boom || 0) > 0) return null;
  return pickKey(cs, R.SK.CHARGE, 'boom');
};
const chargeElecPick = (state, pid, cs) => {
  const me = state.p[pid] || {};
  if ((me.elec || 0) > 0) return null;
  return pickKey(cs, R.SK.CHARGE, 'elec');
};
/* 11-18 净化教师（夜3班 · 用户令"净化排最后"的最后覆盖窟窿）：清自身全部持续态（符咒/梦魇/挑衅/
 *   藤甲火弱/地雷/避雷针/大雷禁用）并按符数回 n−1 血。触发条件保守（ration 系纪律：3ジ贵动作不许绑架行为）：
 *   ① 被贴符 ≥2（净回血且洗掉火弱）② 被大雷禁用（cooldown 非空 = 手脚被缚，不解就得干挨）。
 *   平时返回 null ⇒ lane 语义下该拍不出标签；主教师形态下回落 ji（收进拍）。
 *   可达性前提：自对局里没有咒源（RINGEC6 全量 6600 标签 curse=1）⇒ 必须配 roster-lib pack 席
 *   把 MX7-T4-R 这类活咒源摆上对手桌，教师才有演示机会（cf09f00a）。 */
const purifyPick = (state, pid, cs) => {
  const me = state.p[pid] || {};
  const nStickers = (me.stickers || []).length;
  const disabled = me.cooldown && Object.keys(me.cooldown).length > 0;
  if (nStickers < 1 && !disabled) return null;   /* 夜3班 TZPUR-B 起：≥2 符触发在咒源场实测 0 演示（11 符/20 局摊 4 席攒不到 2），降到 ≥1——清火弱/禁用仍有价值 */
  return pickKey(cs, R.SK.PURIFY) || null;
};
/* 11-21 挑衅 / 避雷针 / 镜面 专项教师（仅在键道触发，平时返回 null 交由主教师保底强度） */
const tauntPick = (state, pid, cs) => {
  if (castCount(state, pid, R.SK.TAUNT) >= 2) return null;
  /* 用户 12-03 策略：挑衅最优先选正在用聚能环的包；其余目标按 HP 次序。 */
  const ringT = (state.p || []).find((q) => q && q.id !== pid && q.hp > 0 && (q.ringStreak || 0) > 0);
  let best = null, bestScore = -Infinity;
  for (const c of cs) {
    if (!c || c.key !== R.SK.TAUNT || c.affordable === false || c.target == null) continue;
    const o = state.p[c.target];
    if (!o || o.hp <= 0 || o.tauntPending || o.tauntActive) continue;
    const needEp = (o.ep || 0) >= 2 ? 4 : 2;   /* 挑衅后还要留 2 费接转伤/小雷；EP0/1 只需 2 */
    if ((state.p[pid].ep || 0) < needEp) continue;
    if (ringT && c.target === ringT.id) return c;
    const sc = (o.hp || 0) * 10 - (o.ep || 0);
    if (sc > bestScore) { bestScore = sc; best = c; }
  }
  return best;
};
const rodPick = (state, pid, cs) => {
  const me = state.p[pid] || {};
  if ((me.rodGuard || 0) > 0 || castCount(state, pid, R.SK.ROD) >= 2) return null;
  const threat = (state.p || []).some((q) => q && q.id !== pid && q.hp > 0 && ((q.ep || 0) >= 5 || (q.elec || 0) >= 1));
  if (!threat) return null;
  return pickKey(cs, R.SK.ROD) || null;
};
/* 11-21 通宵班 armorPick（gemini A1 交接配方）：藤甲=双面（resolve.js:1152 目标吃 fireWeakNow+Next、
 * 施放者自进 guardSet 反弹族）——仅键道触发：对最高 HP 活敌贴藤甲（已 fireWeak 的不重贴），
 * 其余局面返回 null 交主教师保底；上限 2 次（与 ration6 DOSE.armor 同量级）。 */
const armorPick = (state, pid, cs) => {
  if (castCount(state, pid, R.SK.ARMOR) >= 2) return null;
  let best = null;
  for (const c of cs) {
    if (!c || c.key !== R.SK.ARMOR || c.affordable === false) continue;
    const o = state.p[c.target];
    if (!o || o.hp <= 0 || o.fireWeakNow || o.fireWeakNext) continue;
    if (!best || o.hp > state.p[best.target].hp) best = c;
  }
  return best || null;
};
/* 条件藤甲×坦克配合教师（11-22）：仅在目标已挂火弱（fireWeakNow）且上一手非反弹/藤甲/制御时出坦克追打（2 火伤穿防/转移），
 * 其余局面返回 null 让主教师保底；避免无脑坦克撞反弹/藤甲自伤。 */
const tkWeakPick = (state, pid, cs) => {
  if (castCount(state, pid, R.SK.TANK) >= 2) return null;
  let best = null;
  for (const c of cs) {
    if (!c || c.key !== R.SK.TANK || c.affordable === false) continue;
    const o = state.p[c.target];
    if (!o || o.hp <= 0 || !o.fireWeakNow) continue;
    if (o.lastSkill === R.SK.REFLECT || o.lastSkill === R.SK.ARMOR || o.lastSkill === R.SK.PROTO) continue;
    if (!best || o.hp < state.p[best.target].hp) best = c;
  }
  return best || null;
};
const protoPick = (state, pid, cs) => {
  if (castCount(state, pid, R.SK.PROTO) >= 2) return null;
  const me = state.p[pid] || {};
  let incoming = 0, attackers = 0;
  for (const q of state.p || []) {
    if (!q || q.id === pid || q.hp <= 0) continue;
    const d = q.lastSkill && R.byKey[q.lastSkill];
    let dmg = d && d.dmg ? (d.dmg.amt || 0) : 0;
    if (q.lastTarget === pid && (q.ep || 0) >= 1) dmg = Math.max(dmg, 1);
    if ((q.elec || 0) > 0) dmg = Math.max(dmg, 2);
    if ((q.ep || 0) >= 5) dmg = Math.max(dmg, 2);
    if (dmg > 0) { incoming += dmg; attackers++; }
  }
  if (incoming < 2 && !(incoming >= 1 && (me.hp || 0) <= 2) && attackers < 2) return null;
  return pickKey(cs, R.SK.PROTO);
};
const tankPick = (state, pid, cs) => {
  if (castCount(state, pid, R.SK.TANK) >= 2) return null;
  let best = null;
  for (const c of cs) {
    if (!c || c.key !== R.SK.TANK || c.affordable === false || c.target == null) continue;
    const o = state.p[c.target];
    if (!o || o.hp <= 0) continue;
    if (o.lastSkill === R.SK.REFLECT || o.lastSkill === R.SK.ARMOR || o.lastSkill === R.SK.PROTO) continue;
    const defensive = [R.SK.GUARD, R.SK.JINSHIELD, R.SK.BAGUA, R.SK.SHIFT, R.SK.TRANSFER].includes(o.lastSkill);
    if (!defensive && o.hp > 1) continue;
    if (!best || o.hp < state.p[best.target].hp) best = c;
  }
  return best;
};
const mirrorPick = (state, pid, cs, legal) => {
  if (castCount(state, pid, R.SK.MIRROR) >= 2) return null;
  const lg = (legal && legal.length >= 2) ? legal : cs.map((c) => ({ key: c.key, affordable: c.affordable !== false }));
  const got = W.EpirusBots && W.EpirusBots.pickMirrorSpam ? W.EpirusBots.pickMirrorSpam(state, pid, lg) : null;
  if (!got || got.key !== R.SK.MIRROR || got.target == null || got.target2 == null) return null;
  return cs.find((c) => c.key === R.SK.MIRROR && c.target === got.target && c.target2 === got.target2 && c.affordable !== false) || null;
};
/* 11-18 摄魂处决教师（夜3班 · T2 真覆盖补课，用户令）：摄魂=处决器（3ジ · 仅 HP≤1 目标 · 命中自愈 1）。
 *   引擎只对 HP≤1 活敌提供 drain 候选 ⇒ 机会=候选出现，教师语义 = "有候选就处决"（收人头+白赚 1 血）；
 *   无候选返回 null（lane 语义下该拍不出标签）。
 *   ⚑ 剂量帽（TZ-T3 教训：无帽过度演示 ⇒ G4 被珠爆发克制 73%>60% + G5 龟 81%——处决挤占蓄能/反制）：
 *   每局 ≤1 次处决（castCount 计，TZT3B 起），lane 权重同步下调。 */
const drainPick = (state, pid, cs) => {
  if (castCount(state, pid, R.SK.DRAIN) >= 1) return null;
  return pickKey(cs, R.SK.DRAIN) || null;
};
/* 11-18 转移·时机版（夜3班 · TZ-T2 双败教训：无时机味的 transfer 教师 @0.35 洗没 / @0.5 滥发 295 次 1 点）。
 *   转移率 = 0.5×转走点数/使用次数 ⇒ 时机的可观测代理 = **上一回合被 ≥1 席瞄准**（lastTarget=predicts 将挨打）
 *   ∧ 剂量 <2/局（滥发惩罚在 mastery 线里）；目标挑 ep≥2 的攒钱手（转移重定向的资格线）。不碰原 transferPick
 *   ——保 MX4-GD-T2 谱系（MX7-T2-R 在册池成员）的确定性蒸馏不变式。 */
const TRANSFER2_DOSE = 2;
const transfer2Pick = (state, pid, cs) => {
  let aimed = 0;
  for (const q of (state.p || [])) {
    if (!q || q.id === pid || (q.hp || 0) <= 0) continue;
    if (q.lastTarget === pid) aimed++;
  }
  if (aimed < 1) return null;
  if (castCount(state, pid, R.SK.TRANSFER) >= TRANSFER2_DOSE) return null;
  let best = null, bestEp = 1;
  for (const c of cs) {
    if (c.key !== R.SK.TRANSFER || c.affordable === false || c.target == null) continue;
    const o = state.p[c.target];
    if (o && (o.ep || 0) > bestEp) { bestEp = o.ep; best = c; }
  }
  return best || null;
};
/* 定量配给的混合教师（千问 · 11-01，用户 11-01：『用一堆大雷本来就没有什么用处，我给大雷要求才 0.2，
 *   你剩下的资源不就可以拿去分配给电磁炮等等了吗』+『不能纯靠单一教师』）。
 * 形状：每条贵线**只用到桶线下限的若干倍**，超了就把它的地盘还给兑现链——剂量上限住在教师里，
 *   这样标签本身就在教『分配』，而不是教『某条线打到满』。
 * ⚑ 与 §十 的三档单线教师（ring / ringchain / bigt）的区别：那三档各自收敛到一条线且 5P 全在 15~16，
 *   说明问题不是顺序而是**剂量**。计数器读 state.events（与 scanChargeRounds 同一口径：ok 才算一次）。 */
const RATION = { bigT: 1, laserEye: 1, ring: 1 };
const castCount = (state, pid, key) => {
  let n = 0;
  for (const e of (state.events || [])) if (e.type === 'action' && e.outcome === 'ok' && e.pid === pid && e.key === key) n++;
  return n;
};
const rationPick = (state, pid, cs) => {
  const laser = cs.filter((c) => c.key === R.SK.LASER_EYE)
    .find((x) => { const o = state.p[x.target]; return o && GUARD_FAMILY.indexOf(o.lastSkill) >= 0; });
  if (laser && castCount(state, pid, R.SK.LASER_EYE) < RATION.laserEye) return laser;
  const bt = pickKey(cs, R.SK.BIG_T);
  if (bt && castCount(state, pid, R.SK.BIG_T) < RATION.bigT) return bt;
  const rg = pickKey(cs, R.SK.RAILGUN, 'elec') || pickKey(cs, R.SK.RAILGUN);
  if (rg) return rg;
  const me = state.p[pid] || {};
  const ring = pickKey(cs, R.SK.RING);
  if (ring && (me.ringStreak > 0 || castCount(state, pid, R.SK.RING) < RATION.ring)) return ring;
  return pickChain(state, pid, cs, R);
};
/* DS 11-02 晚（用户「克隆旧包做起点」）：`--teacher=pack:<path>` —— 把任意 **v7 包**当教师。
 *   机制与 `toolkit` 同：v7 chooser 出键 → `keyToCand` 映射回候选（珠种按 keyToCand 的规则）。
 *   arch2 的 choose/forward 有长度守卫（5689 ≠ 2.0 的 L.n ⇒ 交回 v7 实现）⇒ 在 2.0 进程里安全。 */
/* v2.0.7（11-13）：pack: 分支与教师链一起搬进 buildTeacherPick(name)（双教师轮替要构第二份 picker；
 *   一份实现两处用——原来这里只服务主教师，链里的 PACK_TEACHER/packPick 全部内化）。 */
const v7Pick = (state, pid, cs) => {
  let bi = -1, bv = -Infinity;
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    const v = P.value(state, pid, c.key, refParams, null, c);
    if (Number.isFinite(v) && v > bv) { bv = v; bi = i; }
  }
  return bi >= 0 ? cs[bi] : null;
};
/* 桶线重训教师（千问 · 11-01，用户裁"大雷/激光眼在新网络上重训，不死守旧包"）：
 *   `bigt` = chain-lib `saveBigT` 的口径（够 5 就落雷；⚑ 只在**环已连着⇒续环免费**时白捡环，绝不开新环——
 *            上一版让它在 ep≥3 开环，每局把ジ喂给环 9.9 次、一次都攒不到 5，那是脚本的经济错误不是引擎没窗口）。
 *   `lasereye` = 有激光眼就打"上一手是防御族"的席（桶线语义=破防），否则回落链。 */
const bigTPick = (state, pid, cs) => keyToCand(cs, R.SK.BIG_T)
  || (state.p[pid] && state.p[pid].ringStreak > 0 ? keyToCand(cs, R.SK.RING) : null);
/* 2026-12-08 用户令：场A 的 DAgger 教师。只在“被至少 3 名对手上一回合指向”的学生状态出标签，
 * 优先激光眼（有爆珠时）/枪/剑等还手动作，目标锁向集火者；非集火状态回落主链。 */
const FIELD_A_ATTACKS = [R.SK.GUN, R.SK.SWORD, R.SK.SNIPE, R.SK.LASER_EYE, R.SK.TANK, R.SK.DRAIN, R.SK.RAILGUN, R.SK.CANNON, R.SK.BIG_T, R.SK.DUAL_GUN];
const FIELD_A_DEF = new Set([R.SK.GUARD, R.SK.JINSHIELD, R.SK.BAGUA, R.SK.PROTO, R.SK.ARMOR, R.SK.REFLECT, R.SK.SHIFT]);
const fieldAPick = (state, pid, cs) => {
  const foes = (state.p || []).filter((q) => q && q.id !== pid && q.hp > 0);
  const focusers = foes.filter((q) => q.lastTarget === pid);
  if (focusers.length < 3) return null;
  const fids = new Set(focusers.map((q) => q.id));
  const guarded = new Set(focusers.filter((q) => FIELD_A_DEF.has(q.lastSkill)).map((q) => q.id));
  /* 有防御席时先让激光眼破防；否则按伤害/费用顺序挑一个打集火者。 */
  if (guarded.size) {
    const le = cs.find((c) => c.key === R.SK.LASER_EYE && c.target != null && guarded.has(c.target));
    if (le) return le;
  }
  for (const key of FIELD_A_ATTACKS) {
    const hit = cs.find((c) => c.key === key && c.target != null && fids.has(c.target));
    if (hit) return hit;
  }
  return null;
};

const laserPick = (state, pid, cs) => {
  /* 激光眼的门是**手里有爆珠**（play.js:50：电磁炮需电珠 / 激光眼需爆珠）⇒ 没爆珠的这一拍就攒爆珠。
   * ⭐ 这正是 Stage A（keySplit）要的那一格：`charge#boom` 在代 3 是独立决策键，旧口径下它是"键内自由度"，
   *    任何键级目标都看不见它 ⇒ 现役包的蓄珠 100% 电珠、爆珠 0 ⇒ 激光眼**从来没进过菜单**。
   * ⚑ v2（11-01，读完 v1 的起点分母之后）：**没人防御就不放**（v1 是 hits[0] 兜底 ⇒ 10.8 次/局但只有 28% 打防席，
   *    桶线要 ≥1/2 ⇒ 教师的行为必须等于桶线的定义，而不是只等于"有牌就打"）。
   * ⚑ 2026-12-08 用户裁定：**激光眼只在 3 人以上用**。2P 没有第三方集火，破防后无人补刀，
   *    首次还要 1 ジ + 爆珠；2P 里出激光眼是负价值。教师/采集在 2P 直接弃权，不教也不给标签。 */
  const alive = (state.p || []).filter((q) => q && q.hp > 0);
  if (alive.length <= 2) return null;
  const hits = cs.filter((c) => c.key === R.SK.LASER_EYE);
  const guards = hits.filter((x) => { const o = state.p[x.target]; return o && GUARD_FAMILY.indexOf(o.lastSkill) >= 0; });
  if (guards.length) {
    /* 同回合动作不可见，用上一回合的 target 锁做“可能集火”的代理；同分保持候选序。 */
    const score = (x) => alive.filter((q) => q.id !== pid && q.id !== x.target &&
      (q.lastTarget === x.target || q.lastTarget2 === x.target)).length;
    guards.sort((a, b) => score(b) - score(a));
    return guards[0];
  }
  return pickKey(cs, R.SK.CHARGE, 'boom');
};
/* ===== 夜6班 · 11-14：三个新脚本教师（用户点名的技能线；A 轴配合剧本的蒸馏侧移植）=====
 * 盘点（GD8/GD4-LASER 标签账）：激光眼有现成教师（脚本 lasereye + GD4-LASER 包 115 标签）；
 *   **贴贴天火序列/过载炮/转移没有教师**（toolkit 只贴不引——R62 时代「贴而不引」病灶的同源）。
 *   A 轴配合剧本（firedetonator/tauntank/coop-probe）是唯一在演示这些序列的行为 ⇒ 移植成教师。 */
/* **贴贴天火序列**：设计目标 = 引爆率最大化（mastery 天火线门槛 = 引爆率≥75%，可>100%——符咒引爆后仍存）。
 *   有活符就反复引爆（R64 门保证可发动；连发 2ジ 段把同一批符吃满），没活符才贴新的。
 *   ⚑ 贴符选靶（GD16 全量实测抓修）：引擎默认 kill-priority 把符贴到**濒死者**身上 ⇒ 人死符废 ⇒
 *   全量 800 组 firestorm 标签塌到 8/181（4.4%）。改贴**血最厚的活敌**（宿主活得久 ⇒ 符活得久 ⇒ 引爆循环成立）。
 *   ⚑ 贴符剂量（GD16b mastery 抓修）：无剂量时引爆分支**绑架整个行为**（1522 贴/365 引，引爆率 24%，
 *   火线全洗——GD5「叠高层挤掉经济线」的单教师版）。贴符对齐 ration 的短程配额（剑 2/枪 3 同族）：
 *   每局贴 ≤3 符（2~3 个宿主），贴完转入引爆循环（firestorm 不设限 = 收益段）⇒ 引爆率上去、火线拿回梯度。 */
/* `--detDose=N`（夜6班 · 11-14 中点扫尾）：教师每局贴符上限 = 支配度↔洗线的旋钮。缺省 3 = GD16c 逐字不变；
 *   0/负 = 不设限（GD16b 形态——引爆分支自由绑架）。GD16 钟摆两极都量过（∞=行为 425/局 火线全洗；
 *   3=线全保行为零），中点在 dose 轴上还没扫过。 */
const DET_CURSE_DOSE_RAW = Number(arg('detDose', 3));
const DET_CURSE_DOSE = DET_CURSE_DOSE_RAW > 0 ? DET_CURSE_DOSE_RAW : Infinity;
const detonatePick = (state, pid, cs) => {
  const me = state.p[pid] || {};
  const fs = cs.find((c) => c.key === R.SK.FIRESTORM && c.affordable !== false);
  if (fs) return fs;
  let stuck = 0;
  for (const e of (state.events || [])) {
    if (e.type === 'action' && e.pid === pid && e.key === R.SK.CURSE) stuck++;
  }
  if (stuck >= DET_CURSE_DOSE) return null;
  let best = null, bestHp = -1;
  /* v5（11-14 白班）：**贴符时机 = ep≥2**——贴完立刻付得起天火（窗口变 stick→fs→ji→fs = 2 引/贴），
   *   ep=1 贴符会把相位窗口浪费在进账拍上（GD16i 实测：窗口 4 拍只装得下 1 引 ⇒ demo 引爆率 36.5% 卡住）。
   *   ep<2 时本拍返回 null ⇒ 链上 ji 进账，下一拍 ep≥2 再贴。 */
  if ((me.ep || 0) < 2) return null;
  for (const c of cs) {
    if (c.key !== R.SK.CURSE || c.affordable === false) continue;
    const o = state.p[c.target];
    const hp = o && o.hp > 0 ? o.hp : -1;
    if (hp > bestHp) { bestHp = hp; best = c; }
  }
  return best;
};
/* **引爆相位**（v6 · 11-14 白班）：GD16 三臂教师标签账的病灶实锤——GD16b 教师 贴 176/引 13（demo 引爆率
 *   7.4%），学生三臂部署引爆率全部钉在 15~24%（学不到教师没演示过的形态）。病根：符 age≤3 回合老化，
 *   而 detonate 时机只是 ration 的空闲拍、被火线段挤散 ⇒ 符在两次引爆时机之间过期。
 *   修法：贴符后**锁道 1 拍**（相位 ⟺ 自己 lastSkill==CURSE）。
 *   ⚑ 拟合崩溃的真因（两勘，用户两次抓错后定案）：本臂亲代 GD6a-TILT 是 **obs5** 面——逐席历史是
 *   **类目级**（lastSkill 只进 4 类 one-hot，且 CURSE/FIRESTORM/CANNON/ROD/MINE/BIG_T/RAILGUN 全是
 *   CAT.SPECIAL ⇒ 塌成同一位；自己动作史只剩 rec.cnt/streakDef 派生标量，policy2.js:79「无精确键
 *   （断脚本指纹）」是 11-10 设计决定）。obs3b 才有 K=4 精确键 bag——别再拿 obs3b manifest 说 obs5 的事。
 *   ⇒ 相位判别子在 obs5 不可观测：fs 标签落 (SPECIAL, ep≥1) 态，而 ration 的 ring 标签也落同格
 *   （post-电磁炮/避雷针/落雷接环）⇒ 同观测双标签，加权 ll 可行最优低于起点（GD16k/l 起点=最优）。
 *   dose 响应：dose=1/2（fs 21/43 个标签，采样未撞格或撞得少）拟合健康、dose=3（52）崩——悬崖敏感。
 *   ⚑ GD4-LASER 先例不冲突：它独立的是**输出侧**键位（keySplit 抬 charge#boom），不靠输入侧历史。 */
const DET_PHASE_TURNS = 1;
const detPhaseActive = (state, pid) => {
  let seen = 0;
  const evs = state.events || [];
  for (let i = evs.length - 1; i >= 0 && seen < DET_PHASE_TURNS; i--) {
    const e = evs[i];
    if (e.type !== 'action' || e.pid !== pid) continue;
    const k = e.key;
    if (k === R.SK.RING || k === R.SK.BIG_T || k === R.SK.CANNON || k === R.SK.CHARGE || k === R.SK.RAILGUN) return false;
    if (k === R.SK.CURSE) return true;
    seen++;   /* ji / firestorm / 其他非破相动作计入窗口 */
  }
  return false;
};
/* **过载炮**（R66：穿防御与反弹；φ3 清空目标全部ジ）。计价真源（state.js rawCost）：φ1=2ジ、φ2=付光
 *   （min 1，R55）、φ3=付光+自损 1 血——**"3" 是 pri 不是 cost**（夜6班初版误读，用户勘正）。
 *   用户口径「最佳 2,1,0」：φ1 攒到 2 就开（付 2）；φ2 付光 ⇒ 捏到只剩 1 再打（付 1）；
 *   φ3 付光+自损 ⇒ 0 ジ时打 = 只花 1 血。⚑ φ3 选靶（用户二勘）：**清的是目标的全部ジ ⇒ 必须打 3ジ以上
 *   的攒钱手**（打穷人 = 白付 1 血）——cannon 候选里挑目标 ep 最高且 ≥3 的那发，没有就捏着（相位不推进不亏）。 */
const cannonPick = (state, pid, cs) => {
  const me = state.p[pid];
  const phase = ((me.cannonCount || 0) % 3) + 1;
  if (phase === 1) {
    const c = cs.find((x) => x.key === R.SK.CANNON && x.affordable !== false);
    return (me.ep || 0) >= 2 && c ? c : null;
  }
  if (phase === 2) {
    const c = cs.find((x) => x.key === R.SK.CANNON && x.affordable !== false);
    return (me.ep || 0) === 1 && c ? c : null;
  }
  /* phase 3：目标 ep≥3 才值得（取 ep 顶那发）；没有攒钱手可打就捏着 */
  let best = null, bestEp = 2;
  for (const c of cs) {
    if (c.key !== R.SK.CANNON || c.affordable === false || c.target == null) continue;
    const o = state.p[c.target];
    if (o && (o.ep || 0) > bestEp) { bestEp = o.ep; best = c; }
  }
  return best;
};
const cannon12Pick = (state, pid, cs) => {
  const me = state.p[pid] || {};
  const phase = ((me.cannonCount || 0) % 3) + 1;
  if (phase === 1) {
    const c = cs.find((x) => x.key === R.SK.CANNON && x.affordable !== false);
    return (me.ep || 0) >= 2 && c ? c : null;
  }
  if (phase === 2) {
    const c = cs.find((x) => x.key === R.SK.CANNON && x.affordable !== false);
    return (me.ep || 0) === 1 && c ? c : null;
  }
  return null;
};
const cannon3Pick = (state, pid, cs) => {
  const me = state.p[pid] || {};
  if (((me.cannonCount || 0) % 3) + 1 !== 3) return null;
  let best = null, bestEp = 2;
  for (const c of cs) {
    if (c.key !== R.SK.CANNON || c.affordable === false || c.target == null) continue;
    const o = state.p[c.target];
    if (o && (o.ep || 0) > bestEp) { bestEp = o.ep; best = c; }
  }
  return best;
};
/* **转移伤害**（花 2ジ 把将挨的打转给 ep≥2 的对手 = 原路奉还；与 A 轴挑衅坦克的分级防御同口径）。
 *   教师只演示转移那一手，其余局面回落链。 */
const transferPick = (state, pid, cs) => {
  const tr = cs.find((c) => c.key === R.SK.TRANSFER && c.affordable !== false);
  if (!tr) return null;
  const me = state.p[pid];
  for (let i = 0; i < (state.p || []).length; i++) {
    const o = state.p[i];
    if (!o || i === pid || (o.hp || 0) <= 0) continue;
    if ((o.ep || 0) >= 2 && me && (me.ep || 0) >= 2) return tr;
  }
  return null;
};
/* 长程×短程权衡教师（ZCode · 11-01，PREREG-2026-11-01-LONGSHORT）：ration 的长程配给骨架原样保留，
 *   在链兜底之前插两格**短程剂量**（剑 2/局、枪 3/局，目标=血最低活敌）。贵线有上限、短程有配额、
 *   链把剩余地盘拿去攒珠——\"分配\"住在标签里（与 ration 同一哲学，多两格便宜输出）。 */
const SHORT_DOSE = { sword: 2, gun: 3 };
const lowestHpEnemy = (state, pid, cs, key) => {
  let best = null;
  for (const c of cs) {
    if (!c || c.key !== key) continue;
    const o = state.p[c.target];
    if (!o || o.hp <= 0) continue;
    if (!best || o.hp < state.p[best.target].hp) best = c;
  }
  return best;
};
const ration2Pick = (state, pid, cs) => {
  const laser = cs.filter((c) => c.key === R.SK.LASER_EYE)
    .find((x) => { const o = state.p[x.target]; return o && GUARD_FAMILY.indexOf(o.lastSkill) >= 0; });
  if (laser && castCount(state, pid, R.SK.LASER_EYE) < RATION.laserEye) return laser;
  const bt = pickKey(cs, R.SK.BIG_T);
  if (bt && castCount(state, pid, R.SK.BIG_T) < RATION.bigT) return bt;
  const rg = pickKey(cs, R.SK.RAILGUN, 'elec') || pickKey(cs, R.SK.RAILGUN);
  if (rg) return rg;
  const me = state.p[pid] || {};
  const ring = pickKey(cs, R.SK.RING);
  if (ring && (me.ringStreak > 0 || castCount(state, pid, R.SK.RING) < RATION.ring)) return ring;
  const sw = lowestHpEnemy(state, pid, cs, R.SK.SWORD);
  if (sw && castCount(state, pid, R.SK.SWORD) < SHORT_DOSE.sword) return sw;
  const gn = lowestHpEnemy(state, pid, cs, R.SK.GUN);
  if (gn && castCount(state, pid, R.SK.GUN) < SHORT_DOSE.gun) return gn;
  return pickChain(state, pid, cs, R);
};
/* 经济前提门（千问 · 11-01，PREREG-2026-11-01-ECON-LOCK §一）：ration2 的骨架逐字保留，只给短程两格加一条前提——
 *   剑/枪 **仅当 (ep≥3) ∨ (手里已有珠)** 才允许，否则先走链兜底（蓄能/环）。
 *   病因是 §十九 量到的那一格标签："ep=1 且有活敌"这个最常见状态上 ration2 教的是枪而不是蓄能 ⇒ 包养不起自己
 *   （镜像桌蓄能被选 0/1494 ⇒ 电珠恒 0 ⇒ 电磁炮连菜单都进不了）。唯一变量=这条前提。 */
const canAffordLater = (state, pid) => {
  const me = state.p[pid] || {};
  return me.ep >= 3 || (me.elec || 0) > 0 || (me.boom || 0) > 0;
};
const ration3Pick = (state, pid, cs) => {
  const laser = cs.filter((c) => c.key === R.SK.LASER_EYE)
    .find((x) => { const o = state.p[x.target]; return o && GUARD_FAMILY.indexOf(o.lastSkill) >= 0; });
  if (laser && castCount(state, pid, R.SK.LASER_EYE) < RATION.laserEye) return laser;
  const bt = pickKey(cs, R.SK.BIG_T);
  if (bt && castCount(state, pid, R.SK.BIG_T) < RATION.bigT) return bt;
  const rg = pickKey(cs, R.SK.RAILGUN, 'elec') || pickKey(cs, R.SK.RAILGUN);
  if (rg) return rg;
  const me = state.p[pid] || {};
  const ring = pickKey(cs, R.SK.RING);
  if (ring && (me.ringStreak > 0 || castCount(state, pid, R.SK.RING) < RATION.ring)) return ring;
  if (canAffordLater(state, pid)) {
    const sw = lowestHpEnemy(state, pid, cs, R.SK.SWORD);
    if (sw && castCount(state, pid, R.SK.SWORD) < SHORT_DOSE.sword) return sw;
    const gn = lowestHpEnemy(state, pid, cs, R.SK.GUN);
    if (gn && castCount(state, pid, R.SK.GUN) < SHORT_DOSE.gun) return gn;
  }
  return pickChain(state, pid, cs, R);
};
/* ration4（千问 · 11-01，PREREG-2026-11-01-ECON-LOCK §五）：ration3 治好 ep 自锁（环 82.3% 给了就选、ep 铺到 13）
 *   但珠自锁原样在（蓄能进菜单 1345 次、被选 0 ⇒ 电珠恒 0 ⇒ 电磁炮进菜单 0）。
 *   病因在**教师自己的次序**：`chain-lib.mjs:20-24` 的 `pickChain` 只在 `!hasElec ∧ ep≥3` 才出蓄能，
 *   而 ration3 把环排在链兜底之前 ⇒ 只要环还够钱/还挂着 streak，那一格永远轮不到 ⇒ 蓄能标签饿死（留出只有 12 个样本）。
 *   唯一变量 = 把蓄能提到环**之前**并放宽它自己的前提（`!有珠 ∧ ep≥2`）。 */
const ration4Pick = (state, pid, cs) => {
  const laser = cs.filter((c) => c.key === R.SK.LASER_EYE)
    .find((x) => { const o = state.p[x.target]; return o && GUARD_FAMILY.indexOf(o.lastSkill) >= 0; });
  if (laser && castCount(state, pid, R.SK.LASER_EYE) < RATION.laserEye) return laser;
  const bt = pickKey(cs, R.SK.BIG_T);
  if (bt && castCount(state, pid, R.SK.BIG_T) < RATION.bigT) return bt;
  const rg = pickKey(cs, R.SK.RAILGUN, 'elec') || pickKey(cs, R.SK.RAILGUN);
  if (rg) return rg;
  const me = state.p[pid] || {};
  const hasBead = ((me.elec || 0) > 0) || ((me.boom || 0) > 0);
  if (!hasBead && me.ep >= 2) { const ch = pickKey(cs, R.SK.CHARGE, 'elec') || pickKey(cs, R.SK.CHARGE); if (ch) return ch; }
  const ring = pickKey(cs, R.SK.RING);
  if (ring && (me.ringStreak > 0 || castCount(state, pid, R.SK.RING) < RATION.ring)) return ring;
  if (canAffordLater(state, pid)) {
    const sw = lowestHpEnemy(state, pid, cs, R.SK.SWORD);
    if (sw && castCount(state, pid, R.SK.SWORD) < SHORT_DOSE.sword) return sw;
    const gn = lowestHpEnemy(state, pid, cs, R.SK.GUN);
    if (gn && castCount(state, pid, R.SK.GUN) < SHORT_DOSE.gun) return gn;
  }
  return pickChain(state, pid, cs, R);
};
/* ration5（千问 · 11-01，PREREG-2026-11-01-ECON-LOCK §七）：ration4 治好了珠锁，锁跳到第三格
 *   （"有珠"与"ep≥3"从没同时成立 ⇒ 电磁炮仍进不了菜单，虽然反事实给钱后它 1157/1157 全开）。
 *   唯一差别 = 显式教一格**攥着等**：`有珠 ∧ ep<3 ⇒ 只 ジ`。
 *   这一档是 §三 分叉② 的最便宜判别——标签能治 = 病在次序；标签治不了 = 病在表征（每决策贪心 softmax 表达不了跨拍收益）。 */
const ration5Pick = (state, pid, cs) => {
  const laser = cs.filter((c) => c.key === R.SK.LASER_EYE)
    .find((x) => { const o = state.p[x.target]; return o && GUARD_FAMILY.indexOf(o.lastSkill) >= 0; });
  if (laser && castCount(state, pid, R.SK.LASER_EYE) < RATION.laserEye) return laser;
  const bt = pickKey(cs, R.SK.BIG_T);
  if (bt && castCount(state, pid, R.SK.BIG_T) < RATION.bigT) return bt;
  const rg = pickKey(cs, R.SK.RAILGUN, 'elec') || pickKey(cs, R.SK.RAILGUN);
  if (rg) return rg;
  const me = state.p[pid] || {};
  const hasBead = ((me.elec || 0) > 0) || ((me.boom || 0) > 0);
  if (hasBead && me.ep < 3) return cs.find((c) => c.key === R.SK.JI) || null;
  if (!hasBead && me.ep >= 2) { const ch = pickKey(cs, R.SK.CHARGE, 'elec') || pickKey(cs, R.SK.CHARGE); if (ch) return ch; }
  const ring = pickKey(cs, R.SK.RING);
  if (ring && (me.ringStreak > 0 || castCount(state, pid, R.SK.RING) < RATION.ring)) return ring;
  if (canAffordLater(state, pid)) {
    const sw = lowestHpEnemy(state, pid, cs, R.SK.SWORD);
    if (sw && castCount(state, pid, R.SK.SWORD) < SHORT_DOSE.sword) return sw;
    const gn = lowestHpEnemy(state, pid, cs, R.SK.GUN);
    if (gn && castCount(state, pid, R.SK.GUN) < SHORT_DOSE.gun) return gn;
  }
  return pickChain(state, pid, cs, R);
};
/* ===== ration6（ZCode · 11-02 夜，NIGHT3 Phase 3）：ration5 完全体 = 长程骨架 + 珠锁两格 + 批2 连招块 + 批3 防御块 =====
 * 语义全部按 11-01 深夜用户纠正后的口径核过（每格的引擎出处）：
 *   藤甲 = **双面**（resolve.js:1152：目标吃 fireWeakNow+Next，同时施放者自己进 guardSet 反弹族）；
 *   摄魂 = **自保回血**（用户裁：不是终结技。引擎门 = 目标 HP≤drainHpMax，教师门再加"自身缺血"）；
 *   全息 = 给**被作用者**套一回合原型制御（README 理想形态）。FFA 桌上的用法 = "均势盾"：
 *   保住将被强敌终结的最弱席（队伍模式里同一动作 = 给队友送盾——语义同源，注释留档）；
 *   挑衅→转移/制御 = 挑衅者知道"谁欠我一刀"（resolve.js:1135 `you.tauntByPending.push(i)` ⇒ 目标.tauntBy += 施放者）。
 * 干预全关协议：本教师供 GD3-ALL 训练 ⇒ 训练侧四键必须 0；教师标签不依赖任何引擎注入。
 * 剂量：DOSE6 每格每局上限（连招/功能卡全部窄剂量，让配给骨架管经济、门管语义）。 */
const DOSE6 = { firestorm: 2, curse: 4, armor: 3, taunt: 2, transfer: 2, miniT: 2, proto: 1, mine: 1, rod: 1, holo: 1, cannon: 2, railgun: 8, charge: 1, drain: 3 };
/* 11-17：ration6b = ration6 的减剂量变体——taunt/armor 归零（实测它们喂 G5[long] 防席夺冠门：R6 31%/25%、SOUP4 26%/25% 同一道门），mine 加倍（池真空目标）。其余同 DOSE6。 */
const DOSE6B = { ...DOSE6, taunt: 0, armor: 0, mine: 2 };
/* 11-17：ration6t = ration6 的挑衅专项变体——清掉前置占拍的 curse/armor/mine/rod/cannon，保住 taunt 发射窗口。 */
const DOSE6T = { ...DOSE6, curse: 0, armor: 0, mine: 0, rod: 0, cannon: 0, taunt: 3 };
/* ⚑ 珠经济流（04:5x 第三修）：炮配额 3→6（珠的主花口）、持珠只在 ep<2 才攥（ep≥2 有珠就该打炮）、
 *   蓄能 4/局配额——"蓄→花"要成环，否则持珠态的 JI 标签就是囤积签名（四发产物花珠全 0 的病根）。 */
/* ⚑ railgun 也要配额：富桌（:r2）上无配额的炮会单线吃满标签（11-02 shake3 实测 103/240），
 *   后面的收割/投资块全部饿死。配额超了就让位——"分配"住在教师里，与 ration 的哲学同一族。 */
const highestHpEnemy = (state, pid, cs, key) => {
  let best = null;
  for (const c of cs) {
    if (!c || c.key !== key) continue;
    const o = state.p[c.target];
    if (!o || o.hp <= 0) continue;
    if (!best || o.hp > state.p[best.target].hp) best = c;
  }
  return best;
};
const myStickersOn = (state, pid) => {   /* 我贴出去、还挂着的符咒数（resolve.js:1088 sticker={owner,age}） */
  let n = 0;
  for (const q of state.p) {
    if (!q || q.hp <= 0) continue;
    for (const s of (q.stickers || [])) if (s.owner === pid) n++;
  }
  return n;
};
/* 挑衅连招（用户 12-03 口径）：目标回合末 EP 0 ⇒ 不接；EP1 ⇒ 免费反弹；EP≥2 ⇒
 *   转移/小雷/原型制御；自己 EP<2 时只能原型制御保证防住。 */
const tauntComboPick = (state, pid, cs, DOSE = DOSE6) => {
  const owes = (state.p || []).find((q) => q && q.hp > 0 && (q.tauntBy || []).indexOf(pid) >= 0);
  if (!owes) return null;
  const ep = owes.ep || 0;
  if (ep <= 0) return null;                                   /* 无费攻击 ⇒ 必扣血，不接 */
  if (ep === 1) return cs.find((c) => c.key === R.SK.REFLECT) || null;  /* 只能枪 ⇒ 免费反弹 */
  const me = state.p[pid] || {};
  if ((me.ep || 0) < 2) return pickKey(cs, R.SK.PROTO) || null;          /* 自己不够 2 费 ⇒ 原型制御 */
  const tr = highestHpEnemy(state, pid, cs, R.SK.TRANSFER);
  if (tr && castCount(state, pid, R.SK.TRANSFER) < DOSE.transfer) return tr;
  const mt = cs.find((c) => c.key === R.SK.MINI_T && c.target === owes.id);
  if (mt && castCount(state, pid, R.SK.MINI_T) < (DOSE.miniT || 0)) return mt;
  return pickKey(cs, R.SK.PROTO) || null;
};
/* ===== 12-03 脚本教师：电磁炮/过载炮前摇 + 高 HP/EP 集火下先手原型制御 =====
 * 观测只用公开可见量：对方是否有任意珠（电/爆不区分）、cannonCount 循环、自己 HP/EP 是否最高。
 * 不依赖任何私有珠类型；对方有珠时按“大多数是电磁炮”处理。 */
const protoThreatPick = (state, pid, cs) => {
  const me = state.p[pid] || {};
  if ((me.ep || 0) < 1) return null;
  const proto = pickKey(cs, R.SK.PROTO);
  if (!proto) return null;
  const opps = (state.p || []).filter((q) => q && q.id !== pid && q.hp > 0);
  if (!opps.length) return null;
  const beadThreat = opps.some((q) => ((q.elec || 0) > 0 || (q.boom || 0) > 0));
  const cannonThreat = opps.some((q) => ((q.cannonCount || 0) % 3) === 2);
  const maxHp = Math.max(...opps.map((q) => q.hp || 0), me.hp || 0);
  const maxEp = Math.max(...opps.map((q) => q.ep || 0), me.ep || 0);
  const focusThreat = opps.length >= 2 && ((me.hp || 0) >= maxHp || (me.ep || 0) >= maxEp);
  if (!(beadThreat || cannonThreat || focusThreat)) return null;
  return proto;
};
const tauntprotoPick = (state, pid, cs) => {
  const proto = protoThreatPick(state, pid, cs);
  if (proto) return proto;
  const taunt = tauntPick(state, pid, cs);
  if (taunt) return taunt;
  const combo = tauntComboPick(state, pid, cs);
  if (combo) return combo;
  return pickKey(cs, R.SK.JI) || cs[0] || null;
};
const ration6Pick = (state, pid, cs, DOSE = DOSE6) => {
  const me = state.p[pid] || {};
  /* —— 长程骨架（ration5 原样：激光眼防席门 → 大雷配给 → 电磁炮 → 攥着等 → 蓄能）—— */
  const laser = cs.filter((c) => c.key === R.SK.LASER_EYE)
    .find((x) => { const o = state.p[x.target]; return o && GUARD_FAMILY.indexOf(o.lastSkill) >= 0; });
  if (laser && castCount(state, pid, R.SK.LASER_EYE) < RATION.laserEye) return laser;
  const bt = pickKey(cs, R.SK.BIG_T);
  if (bt && castCount(state, pid, R.SK.BIG_T) < RATION.bigT) return bt;
  const rg = pickKey(cs, R.SK.RAILGUN, 'elec') || pickKey(cs, R.SK.RAILGUN);
  if (rg && castCount(state, pid, R.SK.RAILGUN) < DOSE.railgun) return rg;
  const hasBead = ((me.elec || 0) > 0) || ((me.boom || 0) > 0);
  if (hasBead && me.ep < 2) return cs.find((c) => c.key === R.SK.JI) || null;   /* ep<2 攥到能打炮；ep≥2 有珠 = 炮的 */
  /* —— 批2 ⑦ 激光眼供弹（11-03 深夜）：**激光眼标签从始至终 0 的根 = 只蓄电珠**（教师 charge 门偏好 elec、
   *      采集桌没人蓄爆珠 ⇒ 激光眼从未进过标签集）。修法：场上存在防席目标（guard/反弹族 lastSkill）
   *      ∧ 自己没爆珠 ⇒ 教 **charge#boom**（keySplit 下独立决策键）⇒ 激光眼供弹线打通。 —— */
  if (!hasBead && !(me.boom || 0) && castCount(state, pid, R.SK.CHARGE) < DOSE.charge) {
    const leTargetNear = state.p.some((q) => q && q.hp > 0 && q.id !== pid && GUARD_FAMILY.indexOf(q.lastSkill) >= 0);
    if (leTargetNear) { const cb = pickKey(cs, R.SK.CHARGE, 'boom'); if (cb) return cb; }
  }
  /* 蓄能天花板+配额（03:4x/04:5x）：ep≤4 且 ≤4 次/局才教蓄——无限蓄能标签把产物教成"只攒不花" */
  if (!hasBead && me.ep >= 2 && me.ep <= 4 && castCount(state, pid, R.SK.CHARGE) < DOSE.charge) { const ch = pickKey(cs, R.SK.CHARGE, 'elec') || pickKey(cs, R.SK.CHARGE); if (ch) return ch; }
  /* —— 收割块（时敏：转化**已有**投资，过期作废 ⇒ 保持在前；都是窄门，不破蓄钱阶梯）——
   * ① 天火：引爆自己贴的符咒（符咒停留 ≤3 回合，过期白贴）；
   * ② 坦克集火：目标已被藤甲贴（fireWeakNow）⇒ 火伤+1 穿防转移不走；
   * ③ 挑衅回收：有人欠我一刀（我挑衅过还没打回）⇒ 转移给血最高第三者，转移没货就原型制御全挡；
   * ④ 全息（均势盾/队友盾）：将死之席（hp≤1）且**别的敌人**上一手正打它 ⇒ 送盾否认终结
   *    （队伍模式 = 给队友送盾；README 理想形态同一张卡，目标选择差在桌制）。 */
  const fsm = pickKey(cs, R.SK.FIRESTORM);
  if (fsm && myStickersOn(state, pid) >= 1 && castCount(state, pid, R.SK.FIRESTORM) < DOSE.firestorm) return fsm;
  const tkWeak = cs.find((c) => c.key === R.SK.TANK && state.p[c.target] && state.p[c.target].fireWeakNow);
  if (tkWeak) return tkWeak;
  const owes = state.p.some((q) => q && q.hp > 0 && (q.tauntBy || []).indexOf(pid) >= 0);
  if (owes) {
    const tc = tauntComboPick(state, pid, cs, DOSE);
    if (tc) return tc;
    const tr = highestHpEnemy(state, pid, cs, R.SK.TRANSFER);
    if (tr && castCount(state, pid, R.SK.TRANSFER) < DOSE.transfer) return tr;
    const pr = pickKey(cs, R.SK.PROTO);
    if (pr && castCount(state, pid, R.SK.PROTO) < DOSE.proto) return pr;
  }
  /* —— 批2 ⑥ 摄魂（11-02 深夜补回——早前重写时丢失，标签因此一直为 0）：**自保回血**（用户裁：不是终结技）。
   *      门 = 自身缺血（hp<modeHp）∧ 引擎窗口候选存在（cs 里有 drain = 目标 HP≤drainHpMax 且 3ジ 付得起）；
   *      放收割位（时敏：残血时机稍纵即逝）。剂量 3/局。 —— */
  const dr = pickKey(cs, R.SK.DRAIN);
  if (dr && me.hp < ((state.mode && state.mode.hp) || 3) && castCount(state, pid, R.SK.DRAIN) < DOSE.drain) return dr;
  const finishingOn = (t) => state.p.some((q) => q && q.hp > 0 && q.id !== t.id &&
    q.lastTarget === t.id && q.lastSkill && R.byKey[q.lastSkill] && R.byKey[q.lastSkill].cat === 'attack');
  const holo = (castCount(state, pid, R.SK.HOLO) < DOSE.holo)
    ? cs.find((c) => c && c.key === R.SK.HOLO && state.p[c.target] &&
        state.p[c.target].hp <= 1 && finishingOn(state.p[c.target]))
    : null;
  if (holo) return holo;
  /* —— 环 + 短程（ration 骨架尾）—— */
  const ring = pickKey(cs, R.SK.RING);
  if (ring && (me.ringStreak > 0 || castCount(state, pid, R.SK.RING) < RATION.ring)) return ring;
  /* ⚑ 穷桌攻击地板（03:3x，M-3 翻案修法）：枪 2/局**不挂经济门**——节俭不能节成僵局
   *   （03:1x 全镜像实验证明：canAffordLater 全门控 ⇒ 教师穷镜像零攻击输出 ⇒ 产物镜像决胜 0%；
   *    gun 是 1ジ 的最便宜输出，配 2 发地板既保攻击样本又不破"ep≥3 才谈剑/投资"的蓄钱阶梯）。 */
  const gnFloor = lowestHpEnemy(state, pid, cs, R.SK.GUN);
  if (gnFloor && castCount(state, pid, R.SK.GUN) < 2) return gnFloor;
  if (canAffordLater(state, pid)) {
    const sw = lowestHpEnemy(state, pid, cs, R.SK.SWORD);
    if (sw && castCount(state, pid, R.SK.SWORD) < SHORT_DOSE.sword) return sw;
    const gn = lowestHpEnemy(state, pid, cs, R.SK.GUN);
    if (gn && castCount(state, pid, R.SK.GUN) < SHORT_DOSE.gun) return gn;
  }
  /* —— 投资块（批2/批3 新开投资：全部挂 canAffordLater 经济门——穷拍一律攒钱，
   *    这是 11-02 00:5x 全量冒烟红的修法：v1 把这些插在环之前，1ジ 收入每一拍被花光 ⇒
   *    大雷/电磁炮的蓄钱窗口永不出现（2400 组开火线标签=0、珠浪费 100%）。 —— */
  if (canAffordLater(state, pid)) {
    const cu = pickKey(cs, R.SK.CURSE);                                        /* 给天火备弹 */
    if (cu && castCount(state, pid, R.SK.CURSE) < DOSE.curse) return cu;
    const ar = highestHpEnemy(state, pid, cs, R.SK.ARMOR);                     /* 贴最大威胁：自得反弹 + 目标火弱 */
    if (ar && castCount(state, pid, R.SK.ARMOR) < DOSE.armor) return ar;
    const ringT = (state.p || []).find((q) => q && q.id !== pid && q.hp > 0 && (q.ringStreak || 0) > 0);
    const tn = ringT ? cs.find((c) => c.key === R.SK.TAUNT && c.target === ringT.id) : highestHpEnemy(state, pid, cs, R.SK.TAUNT);  /* 连招前半：优先聚能环目标 */
    const tnEp = tn ? (state.p[tn.target].ep || 0) : 0;
    if (tn && (me.ep || 0) >= (tnEp >= 2 ? 4 : 2) && castCount(state, pid, R.SK.TAUNT) < DOSE.taunt) return tn;
    const aliveN = (state.p || []).filter((q) => q && q.hp > 0).length;
    const mn = aliveN >= 4 ? pickKey(cs, R.SK.MINE) : null;
    if (mn && castCount(state, pid, R.SK.MINE) < DOSE.mine) return mn;
    const rodThreat = state.p.some((q) => q && q.hp > 0 && (q.ep || 0) >= 5);  /* 桌上有买得起大雷的敌人 */
    const rd = pickKey(cs, R.SK.ROD);
    if (rd && rodThreat && castCount(state, pid, R.SK.ROD) < DOSE.rod) return rd;
    const cn = (((me.cannonCount || 0) % 3) === 2)
      ? cannon3Pick(state, pid, cs)
      : cs.find((c) => c.key === R.SK.CANNON && state.p[c.target] && state.p[c.target].lastSkill === R.SK.REFLECT);
    if (cn && castCount(state, pid, R.SK.CANNON) < DOSE.cannon) return cn;    /* φ3 仅打高ジ目标；φ1/2 穿防穿反弹 */
  }
  /* —— 防御系保底（横切，用户裁"防御类不能完全没有"）：缺血就挡一手；
   *      穷拍豁口 = hp≤1 的绝望挡（保命优先于攒钱），其余照经济门。 —— */
  if (me.hp < ((state.mode && state.mode.hp) || 3) && castCount(state, pid, R.SK.PROTO) < DOSE.proto &&
      (me.hp <= 1 || canAffordLater(state, pid))) {
    const pr2 = pickKey(cs, R.SK.PROTO);
    if (pr2) return pr2;
  }
  return pickChain(state, pid, cs, R);
};
/* 11-17 长程开环经济教师：修"R2 必开枪(ep1→0)+R3 必挥剑(ep2→0)⇒ 聚能环 0%⇒ 全程低费短打"病灶。
 *   只在长程多人安全开局窗口（非围殴/非反弹墙/ringStreak=0 ∧ round≤6 ∧ ep<3）忍住攒 ji 到 ep=3 开聚能环，
 *   开环后连开 2~3 拍（后两拍 0 费 +2/+3 ep），随后转高费/多元兑现；遇围殴(≥2 敌指己=G4)与反弹墙(≥2 墙=G5)照常反击破墙。 */
const ringEconPick = (state, pid, cs) => {
  const me = state.p[pid] || {};
  const foes = (state.p || []).filter((q) => q && q.id !== pid && q.hp > 0);
  const reflFoes = foes.filter((q) => q.lastSkill === R.SK.REFLECT);
  const guardFoes = foes.filter((q) => GUARD_FAMILY.indexOf(q.lastSkill) >= 0);
  const attackersOnMe = foes.filter((q) => q.lastTarget === pid && q.lastSkill && R.ATK_EFFECT.indexOf(q.lastSkill) >= 0);
  const maxHp = (state.mode && state.mode.hp) || 5;
  const ep = me.ep || 0;
  /* G5 多面反弹墙 / 防守僵局：优先穿透/非反弹打击，不靠全盘攒钱白吃判定 */
  if (reflFoes.length >= 2) {
    for (const k of [R.SK.LASER_EYE, R.SK.SNIPE, R.SK.CANNON, R.SK.RAILGUN, R.SK.BIG_T]) {
      const hit = cs.find((c) => c.key === k && reflFoes.some((f) => f.id === c.target)) || pickKey(cs, k);
      if (hit) return hit;
    }
  }
  /* 残血防御 / G4 围殴保底 + 被针对时的轻防御：保住过线门且避免 8P 混桌脆死 */
  if (me.hp <= 1 && foes.some((q) => (q.ep || 0) >= 2)) {
    const pr = pickKey(cs, R.SK.PROTO) || pickKey(cs, R.SK.REFLECT) || pickKey(cs, R.SK.BAGUA);
    if (pr) return pr;
  }
  if (attackersOnMe.length >= 2 && ep >= 1 && (me.ringStreak || 0) === 0) {
    const atkTargetIds = new Set(attackersOnMe.map((q) => q.id));
    for (const k of [R.SK.LASER_EYE, R.SK.RAILGUN, R.SK.SNIPE, R.SK.SWORD, R.SK.GUN]) {
      const hit = cs.find((c) => c.key === k && atkTargetIds.has(c.target));
      if (hit) return hit;
    }
  }
  /* 时敏珠兑现优先于开环/大雷（珠仅保留 1 回合，先花再续环/落雷，修 78~82% 珠浪费） */
  if ((me.elec || 0) > 0) {
    const railPref = cs.find((c) => c.key === R.SK.RAILGUN && (reflFoes.some((f) => f.id === c.target) || guardFoes.some((f) => f.id === c.target)))
      || lowestHpEnemy(state, pid, cs, R.SK.RAILGUN) || pickKey(cs, R.SK.RAILGUN);
    if (railPref) return railPref;
  }
  if ((me.boom || 0) > 0) {
    const lsPref = cs.find((c) => c.key === R.SK.LASER_EYE && (guardFoes.some((f) => f.id === c.target) || reflFoes.some((f) => f.id === c.target)))
      || highestHpEnemy(state, pid, cs, R.SK.LASER_EYE) || pickKey(cs, R.SK.LASER_EYE);
    if (lsPref) return lsPref;
  }
  /* 长程多人开环三连阶梯：先保证 R1→R6 开出聚能环攒出高费，绝不在 ep<3 时用蓄能抢断开环 */
  if (state.modeKey === 'long' && foes.length >= 2) {
    if ((me.ringStreak || 0) > 0 && me.ringStreak < 3 && ep < 6) {
      const rgCont = pickKey(cs, R.SK.RING);
      if (rgCont) return rgCont;
    }
    if ((me.ringStreak || 0) === 0 && (state.round || 1) <= 8 && ep < 3) {
      const ji = pickKey(cs, R.SK.JI);
      if (ji) return ji;
    }
    if ((me.ringStreak || 0) === 0 && ep >= 3 && ep < 5 && castCount(state, pid, R.SK.RING) < 2) {
      const rgStart = pickKey(cs, R.SK.RING);
      if (rgStart) return rgStart;
    }
  }
  /* 开环后/高 ep 富余态：多元高费收割 + 防破/蓄炮双供弹（严守可消费 ep 底线且不抢开环前序：ep≥3 才蓄） */
  const bt = pickKey(cs, R.SK.BIG_T);
  if (bt && castCount(state, pid, R.SK.BIG_T) < 2) return bt;
  const dr = pickKey(cs, R.SK.DRAIN);
  if (dr && me.hp < maxHp && castCount(state, pid, R.SK.DRAIN) < 2) return dr;
  if (guardFoes.length > 0) {
    const ls = cs.find((c) => c.key === R.SK.LASER_EYE && guardFoes.some((f) => f.id === c.target)) || pickKey(cs, R.SK.LASER_EYE);
    if (ls) return ls;
  }
  const dg = pickKey(cs, R.SK.DUAL_GUN);
  if (dg && ep >= 4) return dg;
  const ringReady = state.modeKey !== 'long' || foes.length < 2 || (me.ringStreak || 0) >= 2 || castCount(state, pid, R.SK.RING) >= 2 || ep >= 4;
  if (!me.elec && !me.boom && ringReady && castCount(state, pid, R.SK.CHARGE) < 3) {
    if ((reflFoes.length >= 1 || guardFoes.length >= 2) && ep >= 3) {
      const cb = pickKey(cs, R.SK.CHARGE, 'boom');
      if (cb) return cb;
    }
    if (ep >= 3) {
      const ce = pickKey(cs, R.SK.CHARGE, 'elec');
      if (ce) return ce;
    }
  }
  const sn = lowestHpEnemy(state, pid, cs, R.SK.SNIPE);
  if (sn && ep >= 3) return sn;
  return pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0];
};
const PACK_CONDITIONAL_STATS = {
  packNoCurse: { calls: 0, overrides: 0 },
  packBeadSpend: { calls: 0, overrides: 0 },
  packGrabFs: { calls: 0, overrides: 0 },
};
let _lastCondOverride = 0;
function buildTeacherPick(name) {
  /* v2.0.7（11-13 · 双教师轮替）：教师链提成为函数——一份实现，主教师与 `--teacher2` 各构一份 picker。
   *   不传 teacher2 时第二份为 null ⇒ 主路径逐字节不变（回归腿：teacher=chain 冒烟 md5 对表）。 */
  const packMatch = /^(pack|packNoCurse|packBeadSpend|packGrabFs):(.+)$/.exec(name);
  const isPack = !!packMatch;
  const packMode = packMatch ? packMatch[1] : '';
  let packPick = null, packPickFiltered = null;
  if (isPack) {
    const ptParams = loadChamp(W0, packMatch[2], '.');
    if (!ptParams) { console.error('⛔ 教师包读不出：' + packMatch[2]); process.exit(2); }
    /* DS 21:42：教师温度 0.15 → 0.05（与 `breadth.mjs` 同口径）。0.15 下 V7L 的防御族概率被压到 ~0，
     *   800 组标签里 0 条防御 ⇒ 蒸馏把宽度蒸没；同一枚包在 temp 0.05 的量具里 defender 占 9%。 */
    /* DS 21:46：与 `scratch/breadth.mjs` 完全同形（temp 0.05, eps 0, epsK 5, epsMode 'soft'）。
     *   只传 (params,temp) 时 v7 走的是另一条默认 eps 路径 ⇒ 防御族概率被压到 0（800 组 0 条）。 */
    /* ⚑ 11-15 修跨代教师失真：loadChamp 返回的 2.0 张量带 .p2 布局标签；原先 Float64Array.from(...)
     *   剥掉了 .p2，再交给 W（只认学生 obs6 长度）⇒ obs3b/obs5 教师全落回 v7 policy.js 乱切权重
     *   （实测 GD16m-D1 变成 ji/gun，T12 t2Hits 1/40292；CB3-s13 变成 66% 龟壳）。
     *   用 W0 原生双代分发器 + 保留 .p2 ⇒ 任意代/观测面教师逐字保真。 */
    const ptChooser = W0.EpirusTrainer.policyChooserN(ptParams, 0.05, 0, 5, 'soft');
    const mapPackGot = (got, cs) => {
      const gk = got && (got.key || got);
      /* 保留教师选中的目标与蓄能珠种（如 charge#boom）：此前忽略 got.bead ⇒ keyToCand 硬编码回退 elec，
       * 所有 pack: 教师（EL24-50 / ARM-LES2-S60）都无法教会蓄爆珠与激光眼链。 */
      if (got && (got.target != null || (got.bead != null && got.bead !== ''))) {
        const exact = cs.find((c) => c.key === gk
          && (got.target == null || c.target === got.target)
          && (got.target2 == null || c.target2 === got.target2)
          && (got.bead == null || got.bead === '' || c.bead === got.bead));
        if (exact) return exact;
      }
      return keyToCand(cs, gk) || null;
    };
    const packLegal = (cs, legalIn) => (legalIn && legalIn.length >= 2)
      ? legalIn : cs.map((c) => ({ key: c.key, affordable: c.affordable !== false }));
    packPick = (state, pid, cs, legalIn) => {
      /* ⚠ 传 `cs` 给 chooser 会全落 ji：v7 chooser 要的是**合法键表**（entry.affordable），而 cs 是候选（带 target/bead）。
       * ⚑ DS 21:40：优先用调用方递进来的**引擎原始 legal**（含 v7 chooser 需要的全部字段）；
       *   之前一律从 cs 重建 ⇒ 防御族被系统性丢掉（11-03 实测：V7L-s13 教师 800 组标签里 0 条防御）。 */
      const got = ptChooser(state, pid, packLegal(cs, legalIn));
      const mp = mapPackGot(got, cs);
      if (!mp && process.env.SUPFIT_DBG && (globalThis.__dbgN = (globalThis.__dbgN || 0) + 1) <= 8) console.error('[dbg] teacher=' + (got && got.key) + ' cs=' + cs.map((c) => c.key).join(','));
      return mp;
    };
    packPickFiltered = (state, pid, cs, legalIn, predicate) => {
      /* legalIn 可含 affordable:false；只按键过滤会逼教师选唯一不可执行的牌，伪造覆写标签。 */
      const legal = packLegal(cs, legalIn).filter((c) => c.affordable !== false).filter(predicate);
      if (!legal.length) return null;
      /* 包选择器至少要有两张牌；过滤后仅剩一张合法替代牌时必须直选，不能靠不可执行牌凑数。 */
      if (legal.length === 1) return mapPackGot({ key: legal[0].key, target: legal[0].target, target2: legal[0].target2, bead: legal[0].bead }, cs);
      return mapPackGot(ptChooser(state, pid, legal), cs);
    };
  }
  /* 11-16 P1：反反弹教师——只在**看到反射架势**时优先穿透/非反弹伤害卡；平时返回 null 交给主教师。
   *   G5 的 4 面反弹墙需要 laserEye/snipe/cannon/railgun/bigT 的部署，普通链教师不会主动选。 */
  const antiReflectPick = (state, pid, cs) => {
    const foes = (state.p || []).filter((q) => q && q.id !== pid && q.hp > 0);
    const nowReflect = foes.some((q) => q.lastSkill === R.SK.REFLECT
      || (state.actions && state.actions[q.id] && state.actions[q.id].key === R.SK.REFLECT));
    if (!nowReflect) return null;
    for (const k of [R.SK.LASER_EYE, R.SK.SNIPE, R.SK.CANNON, R.SK.RAILGUN, R.SK.BIG_T]) {
      const c = pickKey(cs, k);
      if (c) return c;
    }
    return null;
  };
  /* 11-16：全防型反制教师——同时反制反弹系(reflect/bagua/shift)与护盾系(guard/jinshield/proto/armor)，并优先锁防席；平时落回 v7/链 */
  const GUARD_BREAK = new Set([R.SK.GUARD, R.SK.JINSHIELD, R.SK.PROTO, R.SK.ARMOR]);
  const REFL_BREAK = new Set([R.SK.REFLECT, R.SK.BAGUA, R.SK.SHIFT]);
  const breakAllPick = (state, pid, cs) => {
    const foes = (state.p || []).filter((q) => q && q.id !== pid && q.hp > 0);
    const guardFoes = new Set();
    const reflFoes = new Set();
    for (const q of foes) {
      const cur = state.actions && state.actions[q.id] && state.actions[q.id].key;
      if (GUARD_BREAK.has(q.lastSkill) || GUARD_BREAK.has(cur)) guardFoes.add(q.id);
      if (REFL_BREAK.has(q.lastSkill) || REFL_BREAK.has(cur)) reflFoes.add(q.id);
    }
    const pickOn = (keys, targetSet) => {
      for (const k of keys) {
        const hit = cs.find((c) => c.key === k && targetSet.has(c.target));
        if (hit) return hit;
        const any = pickKey(cs, k);
        if (any) return any;
      }
      return null;
    };
    if (reflFoes.size > 0) {
      return pickOn([R.SK.LASER_EYE, R.SK.RAILGUN, R.SK.SNIPE, R.SK.CANNON, R.SK.BIG_T, R.SK.SWORD], reflFoes);
    }
    if (guardFoes.size > 0) {
      return pickOn([R.SK.LASER_EYE, R.SK.RAILGUN, R.SK.SNIPE, R.SK.TANK, R.SK.CANNON, R.SK.BIG_T], guardFoes);
    }
    return null;
  };
  const CURSE_KEEP_MAJOR = new Set([R.SK.BIG_T, R.SK.RAILGUN, R.SK.LASER_EYE, R.SK.FIRESTORM]);
  const closeCurseStorm = (state, pid, cs, picked) => {
    /* 贴爆闭环纠偏：有自己贴出的存活符咒时趁早天火引爆；禁止 ep<2 时贴孤儿符 */
    const me = state.p[pid] || {};
    if (picked && !CURSE_KEEP_MAJOR.has(picked.key) && myStickersOn(state, pid) >= 1 && castCount(state, pid, R.SK.FIRESTORM) < 2) {
      const fs = pickKey(cs, R.SK.FIRESTORM);
      if (fs) return fs;
    }
    if (picked && picked.key === R.SK.CURSE) {
      if ((me.ep || 0) < 2 || castCount(state, pid, R.SK.CURSE) >= 2) {
        return pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0];
      }
      return highestHpEnemy(state, pid, cs, R.SK.CURSE) || picked;
    }
    return picked;
  };
  return isPack && packMode === 'packNoCurse'
  ? (state, pid, cs, legal) => {
    const stat = PACK_CONDITIONAL_STATS.packNoCurse;
    stat.calls++;
    const picked = packPick(state, pid, cs, legal) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0];
    if (picked.key !== R.SK.CURSE) return picked;
    const alt = packPickFiltered(state, pid, cs, legal, (c) => c.key !== R.SK.CURSE);
    if (alt) { stat.overrides++; _lastCondOverride = 1; return alt; }
    return picked;
  }
  : isPack && packMode === 'packGrabFs'
  ? (state, pid, cs, legal) => {
    /* 〔11-30 夜班加〕抓手纠偏：重烘 `firestorm-closure` 后看到 A 类空贴的真病灶不是"贴太多"，
     *   而是**天火在 legal 里出现了却不出手**（TM-S5-a40 机会 243 / 出手 0，TN-S5 431 / 0）。
     *   本教师保留原包轨迹，只在「自己贴出的符咒还活着 ∧ 天火可执行 ∧ 原包没选它」时改选天火。 */
    const stat = PACK_CONDITIONAL_STATS.packGrabFs;
    stat.calls++;
    const base = packPick(state, pid, cs, legal) || pickChain(state, pid, cs, R);
    const picked = base || cs.find((c) => c.key === R.SK.JI) || cs[0];
    if (picked && picked.key === R.SK.FIRESTORM) return picked;
    if (myStickersOn(state, pid) >= 1 && castCount(state, pid, R.SK.FIRESTORM) < 2) {
      const alt = packPickFiltered(state, pid, cs, legal, (c) => c.key === R.SK.FIRESTORM);
      if (alt) { stat.overrides++; _lastCondOverride = 1; return alt; }
    }
    return picked;
  }
  : isPack && packMode === 'packBeadSpend'
  ? (state, pid, cs, legal) => {
    const stat = PACK_CONDITIONAL_STATS.packBeadSpend;
    stat.calls++;
    /* R.SK.CANNON 不消耗电珠（state.js computeCost beads:null）；持电珠时只允许改选实际耗电珠的 RAILGUN。 */
    if (((state.p[pid] || {}).elec || 0) > 0) {
      const alt = packPickFiltered(state, pid, cs, legal, (c) => c.key === R.SK.RAILGUN);
      if (alt) { stat.overrides++; _lastCondOverride = 1; return alt; }
    }
    return packPick(state, pid, cs, legal) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0];
  }
  : isPack
  ? (state, pid, cs, legal) => closeCurseStorm(state, pid, cs, packPick(state, pid, cs, legal) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0])
  : name === 'v7mix'
  ? (state, pid, cs) => pickChain(state, pid, cs, R) || v7Pick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'toolkit'
    ? (state, pid, cs, legal) => closeCurseStorm(state, pid, cs, keyToCand(cs, W.EpirusBots.pickToolKit(state, pid, legal)) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0])
    : name === 'minit'
    ? (state, pid, cs) => miniTPick(state, pid, cs) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'chainmix'
    ? (state, pid, cs, legal) => closeCurseStorm(state, pid, cs, pickChain(state, pid, cs, R) || keyToCand(cs, W.EpirusBots.pickToolKit(state, pid, legal)) || cs.find((c) => c.key === R.SK.JI) || cs[0])
  : name === 'cond'
    ? (state, pid, cs) => condPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'allround'
    ? (state, pid, cs) => allRoundPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'ration'
    ? (state, pid, cs) => rationPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'ration2'
    ? (state, pid, cs) => ration2Pick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'ration3'
    ? (state, pid, cs) => ration3Pick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'ration4'
    ? (state, pid, cs) => ration4Pick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'ration5'
    ? (state, pid, cs) => ration5Pick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'ration6'
    ? (state, pid, cs) => ration6Pick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'charge'
    ? (state, pid, cs) => chargePick(state, pid, cs)
  : name === 'chargeBoom'
    ? (state, pid, cs) => chargeBoomPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'chargeElec'
    ? (state, pid, cs) => chargeElecPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'purify'
    ? (state, pid, cs) => purifyPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'tauntproto'
    ? (state, pid, cs) => tauntprotoPick(state, pid, cs)
  : name === 'taunt'
    ? (state, pid, cs) => tauntPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'rod'
    ? (state, pid, cs) => rodPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'armor'
    ? (state, pid, cs) => armorPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'proto'
    ? (state, pid, cs) => protoPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'beadSpend'
    ? (state, pid, cs) => (((state.p[pid] || {}).elec || 0) > 0 ? pickKey(cs, R.SK.RAILGUN) : null)
      || protoPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'noCurse'
    ? (state, pid, cs, legal) => {
      const picked = keyToCand(cs, W.EpirusBots.pickToolKit(state, pid, legal)) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0];
      return picked.key === R.SK.CURSE ? (pickChain(state, pid, cs, R) || cs.find((c) => c.key !== R.SK.CURSE) || picked) : picked;
    }
  : name === 'tank'
    ? (state, pid, cs) => tankPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'tkWeak'
    ? (state, pid, cs) => tkWeakPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'mirror'
    ? (state, pid, cs, legal) => mirrorPick(state, pid, cs, legal) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'drain'
    ? (state, pid, cs) => drainPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'transfer2'
    ? (state, pid, cs) => transfer2Pick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'ringchain'
    ? (state, pid, cs) => ringChainPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'ring'
    ? (state, pid, cs) => pickKey(cs, R.SK.RING) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]   /* 环优先：代 3 上环的提供率只有 2.8% ⇒ 先让教师自己肯开环 */
  : name === 'ringEcon'
    ? (state, pid, cs) => ringEconPick(state, pid, cs)
  : name === 'bigt'
    ? (state, pid, cs) => bigTPick(state, pid, cs) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'fieldA'
    ? (state, pid, cs) => fieldAPick(state, pid, cs) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'lasereye'
    ? (state, pid, cs) => laserPick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]   /* 不回落链：链会把它拖回电珠/电磁炮那一维 */
  : name === 'detonate'
    ? (state, pid, cs) => detonatePick(state, pid, cs) || cs.find((c) => c.key === R.SK.JI) || cs[0]   /* 不回落链：链会把引爆段拖回攒钱 */
  : name === 'ration6b'
    ? (state, pid, cs) => ration6Pick(state, pid, cs, DOSE6B)
  : name === 'ration6t'
    ? (state, pid, cs) => ration6Pick(state, pid, cs, DOSE6T)
  : name === 'rationdet'
    ? (state, pid, cs) => rationPick(state, pid, cs) || detonatePick(state, pid, cs) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'rationdet2'
    ? (state, pid, cs) => (detPhaseActive(state, pid) ? (detonatePick(state, pid, cs) || rationPick(state, pid, cs)) : (rationPick(state, pid, cs) || detonatePick(state, pid, cs)))
      || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
    /* 夜6班 · 11-14：**复合教师**（火线剂量 + 空闲时贴/引爆）——修「键道教师蹭不到主教师轨迹」的状态分布病：
     *   纯 detonate 键道在 ration 轨迹里 firestorm=0（ration 不贴符 ⇒ 集合态无活符）；把贴/引爆接进 ration
     *   自己的轨迹（空闲拍贴符 → 后续态有活符 → firestorm 可发动 → 引爆循环长在同一条轨迹里），
     *   火线标签照旧（ration 骨架优先）。GD5「叠加蒸馏洗键层」不适用：这是单教师单轨迹，不是两次蒸馏。 */
  : name === 'cannon'
    ? (state, pid, cs) => cannonPick(state, pid, cs) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'cannon12'
    ? (state, pid, cs) => cannon12Pick(state, pid, cs) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'cannon3'
    ? (state, pid, cs) => cannon3Pick(state, pid, cs) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'transfer'
    ? (state, pid, cs) => transferPick(state, pid, cs) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'antiReflect'
    ? (state, pid, cs) => antiReflectPick(state, pid, cs) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'breakAll'
    ? (state, pid, cs) => breakAllPick(state, pid, cs) || v7Pick(state, pid, cs) || pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : name === 'oracleDef'
    ? (state, pid, cs) => pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0]
  : (state, pid, cs) => pickChain(state, pid, cs, R) || cs.find((c) => c.key === R.SK.JI) || cs[0];
}
const _pickRaw = buildTeacherPick(TEACHER);
/* ⚑ DS · 11-03：`--teacherGate=<model.json>` —— 在教师输出上加"残血×高威胁才防"的门控
 *   （模型 = scratch/fit-gate.mjs 的 logistic；13 维公开特征；hp<=--teacherGateHp 且 p>=--teacherGateT）。
 *   默认关 ⇒ 教师逐字不变。 */
const _GATE_PATH = String(arg('teacherGate', '')).trim();
const _GATE_MODEL = _GATE_PATH ? JSON.parse(readFileSync(_GATE_PATH, 'utf8')) : null;
const _GATE_T = Number(arg('teacherGateT', 0.2)) || 0.2;
const _GATE_HP = Number(arg('teacherGateHp', 2)) || 2;
const _DEFK = new Set(['guard', 'reflect', 'bagua', 'shift', 'jinshield', 'armor', 'proto', 'holo']);
function _gateFeat(state, pid) {
  const me = state.p[pid], ops = state.p.filter((q) => q.id !== pid && q.hp > 0);
  const epMax = ops.reduce((a2, q) => Math.max(a2, q.ep || 0), 0);
  return [Math.min(me.hp, 5) / 5, ops.length / 5, Math.min(state.round, 140) / 140, Math.min(me.ep, 12) / 12,
    me.bead ? 1 : 0, epMax / 5, ops.filter((q) => (q.ep || 0) >= 2).length / 5, ops.filter((q) => q.bead).length / 5,
    ops.filter((q) => q.lastSkill === R.SK.CHARGE).length / 5, ops.filter((q) => q.lastSkill && R.ATK_EFFECT.indexOf(q.lastSkill) >= 0).length / 5,
    ops.filter((q) => q.lastTarget === pid).length / 5, me.baguaExtra ? 1 : 0, (me.stickers || []).length / 4];
}
function _gateP(state, pid) {
  const f = _gateFeat(state, pid); let t = _GATE_MODEL.b;
  for (let j = 0; j < f.length; j++) t += _GATE_MODEL.w[j] * (f[j] - _GATE_MODEL.mu[j]) / _GATE_MODEL.sd[j];
  return 1 / (1 + Math.exp(-t));
}
/* ⚑ DS · 11-03：`--selfTeacher=<v:92 包>` —— 教师 = **这个包自己的策略**（+ 可选门控），
 *   这样蒸馏只改"门控触发的那几手"，不会把 D4a 整套策略混进来。默认关。 */
const _SELF_PACK = String(arg('selfTeacher', '')).trim() || null;
let _selfPick = null;
if (_SELF_PACK) {
  const _rawS = readPack2(_SELF_PACK);
  const _gotS = packCfgExit(_rawS, _SELF_PACK);
  installArch2(W0, Object.assign({ mutMode: 'seg' }, _gotS.cfg));
  const _pvS = Float64Array.from(P.unpack(_rawS, true));
  const _chS = T.policyChooserN(_pvS, 0.15);
  _selfPick = (state, pid, cs) => {
    /* 用候选级 chooser（保留 target/bead），不要映射回"只有键"——那会把目标与珠种弄丢（11-03 实测：混合 0.542→0.125）。 */
    try { return P.chooseCandidates(state, pid, cs, _pvS, { temp: 0.15 }); } catch (e) { return null; }
  };
}
const teacherPick = (state, pid, cs, legal) => {
  let raw = _activeShapeSlot ? _activeShapeSlot.pick : _pickRaw;
  /* N 教师键道派发（夜6班）：优先级 t4 > t3 > t2（份额小时同时越界者让位；组级归属在 collectInto 里定），
   *   各教师只在自己的键道内出标签，越道回落主教师（道必设——teacher3/4 的响亮闸）。 */
  if (!_activeShapeSlot) {
    if (_useT4 && _pickRaw4) {
      if (!shapeGateHit(T4SHAPES, state)) { LABEL.t4ShapeSkip = (LABEL.t4ShapeSkip || 0) + 1; }
      else {
        const t = _pickRaw4(state, pid, cs, legal);
        if (t && (T4KEYS.size === 0 || T4KEYS.has(t.key))) { LABEL.t4Hits = (LABEL.t4Hits || 0) + 1; raw = () => t; }
        else { LABEL.t4Fallback = (LABEL.t4Fallback || 0) + 1; if (_gameDriver === 4) return null; }
      }
    } else if (_useT3 && _pickRaw3) {
      if (!shapeGateHit(T3SHAPES, state)) { LABEL.t3ShapeSkip = (LABEL.t3ShapeSkip || 0) + 1; }
      else {
        const t = _pickRaw3(state, pid, cs, legal);
        if (t && (T3KEYS.size === 0 || T3KEYS.has(t.key))) { LABEL.t3Hits = (LABEL.t3Hits || 0) + 1; raw = () => t; }
        else { LABEL.t3Fallback = (LABEL.t3Fallback || 0) + 1; if (_gameDriver === 3) return null; }
      }
    } else if (_useT2 && _pickRaw2) {
      /* 形门（11-15）：teacher2 只在指定人数的桌形出标签；不在名单 ⇒ 本手回落主教师（不记 fallback、
       *   也不在 game 模式返回 null —— 那会把非目标桌形的整局丢掉）。缺省空集 = 形门关闭，逐字不变。 */
      if (!shapeGateHit(T2SHAPES, state)) {
        LABEL.t2ShapeSkip = (LABEL.t2ShapeSkip || 0) + 1;
      } else {
        const t2 = _pickRaw2(state, pid, cs, legal);
        /* 键级不相交：teacher2 只在 T2KEYS 道内出标签；step 模式越道回落主教师，game 模式越道跳过以免污染前置轨 */
        if (t2 && (T2KEYS.size === 0 || T2KEYS.has(t2.key))) { LABEL.t2Hits = (LABEL.t2Hits || 0) + 1; raw = () => t2; }
        else { LABEL.t2Fallback = (LABEL.t2Fallback || 0) + 1; if (_gameDriver === 2) return null; }
      }
    }
  }
  const a = (_selfPick ? (_selfPick(state, pid, cs) || raw(state, pid, cs, legal)) : raw(state, pid, cs, legal));
  if (!_GATE_MODEL) return a;
  const me = state.p[pid];
  if (!me || me.hp > _GATE_HP) return a;
  if (a && _DEFK.has(a.key)) return a;
  if (!(_gateP(state, pid) >= _GATE_T)) return a;
  return cs.find((c) => _DEFK.has(c.key) && c.affordable !== false) || a;
};
/* ⛔ 教师名单响亮闸（11-01 千问）：写错名字原先会**静默落回默认 chain** ⇒ "我换了教师"是假读数。 */
/* 包派教师（保留原包轨迹的条件覆写）：名单只在此处一份，四条 `--teacher*` 校验共用它 */
const PACK_TEACHER_RE = /^(pack|packNoCurse|packBeadSpend|packGrabFs):/;
const PACK_TEACHER_HINT = 'pack:/packNoCurse:/packBeadSpend:/packGrabFs:<路径>';
const isPackTeacher = (name) => PACK_TEACHER_RE.test(name);
const TEACHER_KNOWN = ['oracleDef', 'chain', 'v7mix', 'toolkit', 'chainmix', 'minit', 'bigt', 'lasereye', 'detonate', 'rationdet', 'rationdet2', 'ration6b', 'ration6t', 'cannon', 'cannon12', 'cannon3', 'transfer', 'ring', 'ringEcon', 'charge', 'chargeBoom', 'chargeElec', 'purify', 'tauntproto', 'taunt', 'rod', 'armor', 'proto', 'beadSpend', 'noCurse', 'tank', 'tkWeak', 'mirror', 'drain', 'transfer2', 'ringchain', 'ration', 'ration2', 'ration3', 'ration4', 'ration5', 'ration6', 'allround', 'antiReflect', 'breakAll', 'fieldA', 'cond'];
if (TEACHER_KNOWN.indexOf(TEACHER) < 0 && !isPackTeacher(TEACHER)) { console.error('⛔ --teacher 只认 ' + TEACHER_KNOWN.join('|') + ' 或 ' + PACK_TEACHER_HINT + '（收到 ' + TEACHER + '）'); process.exit(2); }
/* `--teacher2=<名> --teacher2frac=<0..1>`（ZCode · 11-13 凌晨）：**双教师轮替采集**——组级交错（精确 frac 份额），
 *   动机 = GD7/GD8 实测（STATUS-2026-11-13-night4 §三）：ration 靶向三线但"被围殴不还手"，toolkit 行为广（14 键）
 *   但不打 bigT/环 ⇒ 单教师各有天花板，轮替各取所长。teacher2 缺省 ⇒ 路径逐字节不变。 */
const TEACHER2 = String(arg('teacher2', ''));
const TEACHER2_FRAC = Math.min(0.95, Math.max(0.01, Number(arg('teacher2frac', 0.5)) || 0.5));
const VALID_SK = new Set(Object.values(R.SK));
const SK_TYPO_HINT = { big_t: R.SK.BIG_T, mini_t: R.SK.MINI_T, laser_eye: R.SK.LASER_EYE, dual_gun: R.SK.DUAL_GUN };
function parseSkList(flagName) {
  const arr = String(arg(flagName, '')).split(',').map((s) => s.trim()).filter(Boolean);
  for (const k of arr) {
    if (!VALID_SK.has(k)) {
      const hint = SK_TYPO_HINT[k] ? '（规则真值是 ' + SK_TYPO_HINT[k] + '）' : '';
      console.error('⛔ --' + flagName + ' 含未知技能键 "' + k + '"' + hint + '（合法集合见 R.SK：' + [...VALID_SK].join(',') + '）');
      process.exit(2);
    }
  }
  return arr;
}
/* `--teacher2Keys=k1,k2,…`（11-13 深夜）：**键级不相交**——teacher2 只在它的键道内出标签，
 *   越道（选中键不在名单）回落主教师。GD9/GD9b 的教训：两教师标签在同一键层竞争 ⇒ 部署 argmax 塌回保守
 *   （考卷 99%、行为全零）。缺省（不给旗标）= 不设道（teacher2 的每个标签都算，GD9 语义）。 */
const T2KEYS = new Set(parseSkList('teacher2keys'));
/* `--teacher2Shapes=2[,3,…]`（11-15 · 用户令"按桌形分教师"）：teacher2 只在指定**人数**的桌形出标签，
 *   缺省空 = 不设形门（组级轮替逐字不变）。用于"n=2 用 v7 2P 教师、n≥3 用多人教师"的同包多环境蒸馏：
 *   `--arenaShapes=2:multi,3:multi,5:multi,8:multi --shapeBal=1 --teacher2Shapes=2`。 */
/* 形门值 = `n` 或 `n:mode`（mode 取 R.MODES 的 key，如 2:multi / 5:long）：
 *   `2` 匹配所有 2 人桌；`2:multi` 只匹配产品默认 2P；`5:long` 只匹配 5 人长桌。
 *   这样同一扇门可同时区分人数与桌形——长程教师（5:long）和 2P 短程教师（2:multi）能各就各位。 */
function parseShapeGate(flagName, camelName) {
  const raw = String(arg(camelName || flagName, arg(flagName, '')));
  const set = new Set(raw.split(',').map((s) => s.trim()).filter(Boolean));
  for (const tok of set) {
    const m = /^(\d+)(?::([a-z0-9]+))?$/i.exec(tok);
    if (!m) { console.error('⛔ --' + (camelName || flagName) + ' 只认 n 或 n:mode（收到 "' + tok + '"）'); process.exit(2); }
    const n = Number(m[1]);
    if (n < 2 || n > 10) { console.error('⛔ --' + (camelName || flagName) + ' 的人数只认 2..10（收到 ' + n + '）'); process.exit(2); }
    if (m[2] && !R.MODES[m[2]]) { console.error('⛔ --' + (camelName || flagName) + ' 的 mode 不在 R.MODES：' + m[2]); process.exit(2); }
  }
  return set;
}
function shapeGateHit(set, state) {
  if (!set || !set.size) return true;
  const n = String(state.p.length);
  return set.has(n) || set.has(n + ':' + state.modeKey);
}
/* 桌形对象版（game 模式选驾驶教师时用；step 模式仍按决策步走旧 Bresenham，逐字不变）。 */
function shapeGateHitShape(set, sh) {
  if (!set || !set.size) return true;
  return set.has(String(sh.n)) || set.has(sh.n + ':' + sh.mode);
}
const T2SHAPES = parseShapeGate('teacher2shapes', 'teacher2Shapes');
if (T2SHAPES.size && !TEACHER2) { console.error('⛔ --teacher2Shapes 需要同时给 --teacher2'); process.exit(2); }
/* 夜6班 · 11-14：teacher3/4（N 不相交键道的终局形态——GD5「叠加蒸馏洗键层」否证了串行叠加，
 *   13 班交接的原案：并行不相交键道才是多技能单包的正路）。份额互相独立，键道必须互异。 */
const TEACHER3 = String(arg('teacher3', ''));
const TEACHER3_FRAC = Math.min(0.95, Math.max(0.01, Number(arg('teacher3frac', 0.15)) || 0.15));
const T3KEYS = new Set(parseSkList('teacher3keys'));
const T3SHAPES = parseShapeGate('teacher3Shapes', 'teacher3Shapes');
if (T3SHAPES.size && !TEACHER3) { console.error('⛔ --teacher3Shapes 需要同时给 --teacher3'); process.exit(2); }
const TEACHER4 = String(arg('teacher4', ''));
const TEACHER4_FRAC = Math.min(0.95, Math.max(0.01, Number(arg('teacher4frac', 0.1)) || 0.1));
const T4KEYS = new Set(parseSkList('teacher4keys'));
const T4SHAPES = parseShapeGate('teacher4Shapes', 'teacher4Shapes');
if (T4SHAPES.size && !TEACHER4) { console.error('⛔ --teacher4Shapes 需要同时给 --teacher4'); process.exit(2); }
const ROLLOUT_MODE = String(arg('rolloutMode', 'step'));
if (ROLLOUT_MODE !== 'step' && ROLLOUT_MODE !== 'game') { console.error('⛔ --rolloutMode 只认 step|game（收到 ' + ROLLOUT_MODE + '）'); process.exit(2); }
/* ⚑ --winOnly=1（X1 胜局语境蒸馏 · 2026-11-19）：采集标签一律先入局内缓冲 `pend`，局终只把 **@me 席获胜**那几局的
 *   标签落盘（平局/败局整局丢弃）。机制假设：DAgger 的标签分布被"教师怎么打"决定，**在什么语境下学**仍由对手
 *   环境决定——只保留胜局语境 ⇒ 学生向"获胜状态下的教师动作"靠拢，败着语境（追不平、龟死局）不再进梯度。
 *   这是对"蒸馏成立"之外的机制探路：它不改标签内容（教师照旧解决零覆盖键），只改**语境的分布**。
 *   winOnly=2 = 同一手术的镜像对照（只留败局语境）：读"反向锐化"长什么形状，把 §149 的轴钉完整。
 *   代价：采集局数 ×(1/胜率) 才能凑满同量组 ⇒ GCAP 自动 ×4 兜底；LABEL.winKept/winDrop 如实记账。 */
const WINONLY = Number(arg('winOnly', 0));
if (!(WINONLY === 0 || WINONLY === 1 || WINONLY === 2)) { console.error('⛔ --winOnly 只认 0|1|2（1=只留 @me 胜局，2=只留败局；平局都丢）'); process.exit(2); }
if (TEACHER2) {
  if (TEACHER_KNOWN.indexOf(TEACHER2) < 0 && !isPackTeacher(TEACHER2)) { console.error('⛔ --teacher2 只认 ' + TEACHER_KNOWN.join('|') + ' 或 ' + PACK_TEACHER_HINT + '（收到 ' + TEACHER2 + '）'); process.exit(2); }
  if (TEACHER2 === TEACHER) { console.error('⛔ --teacher2 与 --teacher 相同 ⇒ 轮替无意义'); process.exit(2); }
}
if (TEACHER3) {
  if (TEACHER_KNOWN.indexOf(TEACHER3) < 0 && !isPackTeacher(TEACHER3)) { console.error('⛔ --teacher3 只认 ' + TEACHER_KNOWN.join('|') + ' 或 ' + PACK_TEACHER_HINT + '（收到 ' + TEACHER3 + '）'); process.exit(2); }
  const clash = [TEACHER, TEACHER2].filter((x) => x === TEACHER3);
  if (clash.length) { console.error('⛔ --teacher3=' + TEACHER3 + ' 与既有教师重名 ⇒ 轮替无意义'); process.exit(2); }
  if (!T3KEYS.size && !T3SHAPES.size) { console.error('⛔ --teacher3 必须配 --teacher3keys 或 --teacher3Shapes（不相交轴二选一：键道或桌形）'); process.exit(2); }
}
if (TEACHER4) {
  if (TEACHER_KNOWN.indexOf(TEACHER4) < 0 && !isPackTeacher(TEACHER4)) { console.error('⛔ --teacher4 只认 ' + TEACHER_KNOWN.join('|') + ' 或 ' + PACK_TEACHER_HINT + '（收到 ' + TEACHER4 + '）'); process.exit(2); }
  const clash = [TEACHER, TEACHER2, TEACHER3].filter((x) => x === TEACHER4);
  if (clash.length) { console.error('⛔ --teacher4=' + TEACHER4 + ' 与既有教师重名 ⇒ 轮替无意义'); process.exit(2); }
  if (!T4KEYS.size && !T4SHAPES.size) { console.error('⛔ --teacher4 必须配 --teacher4keys 或 --teacher4Shapes'); process.exit(2); }
}
const _pickRaw2 = TEACHER2 ? buildTeacherPick(TEACHER2) : null;
const _pickRaw3 = TEACHER3 ? buildTeacherPick(TEACHER3) : null;
const _pickRaw4 = TEACHER4 ? buildTeacherPick(TEACHER4) : null;
/* `--shapeTeachers=2:multi=pack:A@0.75+pack:B@0.25;5:long=...`（11-16：按 (n,mode) 直派专科教师名单，
 *   支持每位教师 @权重、game/step 双游标、未列入桌形平滑回落全局 --teacher）。 */
const _teacherCache = new Map([[TEACHER, _pickRaw]]);
if (TEACHER2 && _pickRaw2) _teacherCache.set(TEACHER2, _pickRaw2);
if (TEACHER3 && _pickRaw3) _teacherCache.set(TEACHER3, _pickRaw3);
if (TEACHER4 && _pickRaw4) _teacherCache.set(TEACHER4, _pickRaw4);
const cachedTeacherPick = (name) => {
  if (!_teacherCache.has(name)) _teacherCache.set(name, buildTeacherPick(name));
  return _teacherCache.get(name);
};
const SHAPE_TEACHERS_RAW = String(arg('shapeTeachers', '')).trim();
const SHAPE_TEACHERS = new Map();
if (SHAPE_TEACHERS_RAW) {
  const entries = SHAPE_TEACHERS_RAW.split(/[;|]|,(?=\s*\d+(?::[a-z0-9]+)?=)/i).map((s) => s.trim()).filter(Boolean);
  for (const ent of entries) {
    const eq = ent.indexOf('=');
    if (eq <= 0) { console.error('⛔ --shapeTeachers 格式错（需 <shape>=<teacher>[@w][+...]）：' + ent); process.exit(2); }
    const sk = ent.slice(0, eq).trim();
    const m = /^(\d+)(?::([a-z0-9]+))?$/i.exec(sk);
    if (!m) { console.error('⛔ --shapeTeachers 桌形键只认 n 或 n:mode（收到 "' + sk + '"）'); process.exit(2); }
    const n = Number(m[1]);
    if (n < 2 || n > 10) { console.error('⛔ --shapeTeachers 人数只认 2..10（收到 ' + n + '）'); process.exit(2); }
    if (m[2] && !R.MODES[m[2]]) { console.error('⛔ --shapeTeachers 的 mode 不在 R.MODES：' + m[2]); process.exit(2); }
    const rhs = ent.slice(eq + 1).trim();
    const specs = rhs.split('+').map((s) => s.trim()).filter(Boolean);
    if (!specs.length) { console.error('⛔ --shapeTeachers 桌形 "' + sk + '" 教师列表为空'); process.exit(2); }
    const slots = [];
    let wSum = 0;
    for (const sp of specs) {
      const at = sp.lastIndexOf('@');
      const tName = (at > 0 ? sp.slice(0, at) : sp).trim();
      const w = at > 0 ? Number(sp.slice(at + 1)) : 1;
      if (TEACHER_KNOWN.indexOf(tName) < 0 && !isPackTeacher(tName)) {
        console.error('⛔ --shapeTeachers[' + sk + '] 含未知教师 "' + tName + '"'); process.exit(2);
      }
      if (!Number.isFinite(w) || w <= 0) {
        console.error('⛔ --shapeTeachers[' + sk + '] 权重需 > 0（收到 "' + sp + '"）'); process.exit(2);
      }
      slots.push({ name: tName, w, pick: cachedTeacherPick(tName) });
      wSum += w;
    }
    for (const sl of slots) sl.w /= wSum;
    SHAPE_TEACHERS.set(sk, {
      key: sk,
      slots,
      gameSched: { counts: new Int32Array(slots.length), total: 0 },
      stepSched: { counts: new Int32Array(slots.length), total: 0 },
    });
  }
}
const getShapeTeacherEntry = (stOrSh) => {
  if (!SHAPE_TEACHERS.size || !stOrSh) return null;
  const n = stOrSh.p ? stOrSh.p.length : stOrSh.n;
  const mode = stOrSh.modeKey || stOrSh.mode;
  return SHAPE_TEACHERS.get(n + ':' + mode) || SHAPE_TEACHERS.get(String(n)) || null;
};
const nextShapeSlot = (entry, mode) => {
  if (!entry) return null;
  const sched = mode === 'game' ? entry.gameSched : entry.stepSched;
  let best = 0, bestDef = -Infinity;
  for (let i = 0; i < entry.slots.length; i++) {
    const def = entry.slots[i].w * (sched.total + 1) - sched.counts[i];
    if (def > bestDef) { bestDef = def; best = i; }
  }
  sched.counts[best]++;
  sched.total++;
  const sl = entry.slots[best];
  return { shpKey: entry.key, name: sl.name, pick: sl.pick };
};
let _useT2 = false, _useT3 = false, _useT4 = false;
let _gameDriver = 0;   /* rolloutMode=game 时每局锁定 1|2|3|4，0=未锁(step 模式逐手切) */
let _activeShapeSlot = null;   /* --shapeTeachers 当前活跃槽 { shpKey, name, pick } */
const pickBresenham = (idx, sh) => {
  const prev2 = Math.floor(idx * TEACHER2_FRAC), cur2 = Math.floor((idx + 1) * TEACHER2_FRAC);
  const prev3 = Math.floor(idx * TEACHER3_FRAC), cur3 = Math.floor((idx + 1) * TEACHER3_FRAC);
  const prev4 = Math.floor(idx * TEACHER4_FRAC), cur4 = Math.floor((idx + 1) * TEACHER4_FRAC);
  /* sh 缺省 = 旧路径（不看桌形）；game 模式递当前桌形 ⇒ 形门不匹配的教师不占本局配额，
   *   否则 t3 的 Bresenham 会在 2P 桌把 t2 的配额抢走（2P 教师被饿死）。 */
  const hit = (set) => !sh || shapeGateHitShape(set, sh);
  if (_pickRaw4 && hit(T4SHAPES) && cur4 > prev4) return 4;
  if (_pickRaw3 && hit(T3SHAPES) && cur3 > prev3) return 3;
  if (_pickRaw2 && hit(T2SHAPES) && cur2 > prev2) return 2;
  return 1;
};
/* `--rareOnly=miniT,ring --rareFrac=0.7`（靶向采集，ZCode · 11-01 凌晨）：普通配额（NGRP×(1−Frac)）收满后
 *   **只收教师选中稀有键的组**——稀有事件语义的 10× 富集器（miniT 选靶 / ring 三连都在这格）。 */
const RARE = parseSkList('rareOnly');
const RARE_FRAC = Math.min(0.95, Math.max(0, Number(arg('rareFrac', 0)) || 0));
if (RARE.length && !(RARE_FRAC > 0)) { console.error('⛔ --rareOnly 要配 --rareFrac>0'); process.exit(2); }
const COND_WEIGHT = Number(arg('condWeight', 1));
if (!Number.isFinite(COND_WEIGHT) || COND_WEIGHT < 1) { console.error('⛔ --condWeight 需 ≥ 1（收到 ' + arg('condWeight', '') + '）'); process.exit(2); }
/* ⚑ 2027-01-01 通宵班 · 窗口掩码蒸馏（路线 B）：
 *   动机（TR-I / TR-II）：全场状态都教新教师 ⇒ 母本低频键与场 B 被一起洗掉。
 *   机制：只有「教师标签键 ∈ --winKeys 且该键的引擎口径有利窗口成立」的组走教师交叉熵；
 *        其余组不对新教师反传；--winAnchorW>0 时改为对冻结母本 up 的 KL 锚（保住母本动作分布）。
 *   缺省（不给 --winKeys）= 原路径逐字不变（AGENTS §17 同 seed 参数段逐位回归）。
 *   ⚠ 窗口条件逐条对照 `js/core/state.js rawCost`；不自己发明规则口径。 */
const WIN_KEYS = new Set(parseSkList('winKeys'));
const WIN_ANCHOR_W = Number(arg('winAnchorW', 0));
if (!Number.isFinite(WIN_ANCHOR_W) || WIN_ANCHOR_W < 0 || WIN_ANCHOR_W > 1) { console.error('⛔ --winAnchorW 需落在 [0,1]（收到 ' + arg('winAnchorW', '') + '）'); process.exit(2); }
if (WIN_ANCHOR_W > 0 && !WIN_KEYS.size) { console.error('⛔ --winAnchorW 需要同时给 --winKeys（不许单独改默认路径）'); process.exit(2); }
/* 窗口谓词单一真源：键 → (state, pid) => bool */
const WIN_PREDS = {
  /* R32：首次要 1 枚爆破珠；连发看上一手是否激光眼（rawCost LASER_EYE） */
  laserEye: (st, pid) => { const m = st.p[pid] || {}; return !!m.infiniteEnergy || (m.boom || 0) >= 1 || (m.lastEffSkill || m.lastSkill) === R.SK.LASER_EYE; },
  /* 过载炮相位（rawCost CANNON）：1 相需 2 ジ；2 相需 ≥1 ジ；3 相自损 1 血（合法即可） */
  cannon: (st, pid) => { const m = st.p[pid] || {}; if (m.infiniteEnergy) return true; const ph = ((m.cannonCount || 0) % 3) + 1; return ph === 1 ? (m.ep || 0) >= 2 : ph === 2 ? (m.ep || 0) >= 1 : true; },
  /* R64：需有自己贴出、age≤3、持有者存活且非自己的符咒（rawCost FIRESTORM 逐字同款） */
  firestorm: (st, pid) => { for (let v = 0; v < st.p.length; v++) { if (v === pid) continue; const h = st.p[v]; if (!h || h.hp <= 0) continue; for (const s2 of (h.stickers || [])) if (s2.owner === pid && s2.age <= 3) return true; } return false; },
  /* 净化：可清持续状态 ≥1 项（purifyStateOf 与引擎 purgeSelf 同清单） */
  purify: (st, pid) => purifyStateOf(st.p[pid] || {}).ready,
  /* 电磁炮：需 1 枚电珠（rawCost RAILGUN） */
  railgun: (st, pid) => { const m = st.p[pid] || {}; return !!m.infiniteEnergy || (m.elec || 0) >= 1; },
  mine: () => true,
  /* 蓄能（含爆破珠 charge#boom 等前提链，如配合 laserEye 时必须同步解冻 charge）：合法即可 */
  charge: () => true,
  /* 小雷（配合 pack: 教师精准挑靶时机）：合法即可 */
  miniT: () => true,
};
for (const k of WIN_KEYS) {
  if (!WIN_PREDS[k]) { console.error('⛔ --winKeys 含无窗口谓词的键 "' + k + '"（已登记：' + Object.keys(WIN_PREDS).join(',') + '）'); process.exit(2); }
}
/* oracleDef（DS · 11-02 晚）：事后先知的「打过来什么→该出哪张防」标签表（与用户口径一致）。 */
const ORC_ATTACKS = new Set([R.SK.GUN, R.SK.TANK, R.SK.SWORD, R.SK.SNIPE, R.SK.RAILGUN, R.SK.DUAL_GUN]);
const DEFW = Number(arg('defWeight', 1)) || 1;   /* oracleDef：防御类标签的权重（校准用；1=均匀） */
const ORC_SUBSET = arg('oracleSubset', '0') === '1';   /* 只在「可预测子集」打标签 */
const ORC_REPLIES = new Map([[R.SK.GUN, R.SK.REFLECT], [R.SK.TANK, R.SK.REFLECT], [R.SK.DUAL_GUN, R.SK.REFLECT], [R.SK.SWORD, R.SK.GUARD], [R.SK.SNIPE, R.SK.GUN], [R.SK.RAILGUN, R.SK.TRANSFER]]);
const LABEL = { ok: 0, moved: 0, gone: 0, keys: 0, rare: 0, byKey: {}, byShape: {} };
/* 打出去的那一手 vs 教师（只在学生自访轮里量）——与 `LABEL`（克隆态 argmax 口径）是**两个不同的数** */
const PLAY = { n: 0, hit: 0, stuckCharge: 0, missCharge: 0, missFire: 0 };

function collectInto(dst, srcParams, idBase) {
  let curShp = -1;   /* 当前桌形（覆盖自证用） */
  let shapeStart = 0, shapeQuota = NGRP, forceNormalForShape = false;   /* 按桌形摊配额 + rareOnly 缺货兜底 */
  let lastG = null;  /* 最近推入的组：oracleDef 的 onPicks 钩子回头改它的 wantKey */
  let gN = 0;   /* 组级计数：N 教师轮替的 Bresnham 游标 */
  /* X1：标签先入局内缓冲；nOut()=已落盘+在途 ⇒ 配额判断语义与直推完全一致（winOnly=0 每局终无条件 flush ⇒ 逐位不变） */
  const pend = [];
  const nOut = () => dst.length + pend.length;
  /* 局终裁决：keep=false 且 winOnly=1 ⇒ 整局标签丢弃（败/平语境不进梯度）；winOnly=0 恒 keep。
   *  keys/byKey/ok/moved 的记账在这里做（采到 ≠ 留下：被 winOnly 丢掉的组不许进采集计数）。 */
  const flushPend = (keep) => {
    if (keep) for (const x of pend) {
      dst.push(x);
      LABEL.keys++;
      LABEL.byKey[x._acctKey] = (LABEL.byKey[x._acctKey] || 0) + 1;
      const sh = LABEL.byShape[x.shp] || (LABEL.byShape[x.shp] = { n: 0, ok: 0, moved: 0, keys: {} });
      sh.n++; sh.keys[x._acctKey] = (sh.keys[x._acctKey] || 0) + 1;
      if (x._acctOk) { LABEL.ok++; sh.ok++; } else { LABEL.moved++; sh.moved++; }
    }
    if (WINONLY) {
      /* 字段名模式中性（1=胜局留 ‖ 2=败局留——别让 mode 2 的"win Games"字段名说谎）；kept/drop 语义只看 WINONLY */
      if (keep) { LABEL.gamesKept = (LABEL.gamesKept || 0) + 1; LABEL.keptGroups = (LABEL.keptGroups || 0) + pend.length; }
      else { LABEL.gamesDrop = (LABEL.gamesDrop || 0) + 1; LABEL.dropGroups = (LABEL.dropGroups || 0) + pend.length; }
    }
    pend.length = 0;
  };
  let gameN = 0;   /* 局级游标（--rolloutMode=game 时每局锁定同一位驾驶教师） */
  const setTeacherMask = (d) => {
    _useT4 = d === 4; _useT3 = d === 3; _useT2 = d === 2;
    if (_activeShapeSlot) return;
    if (_pickRaw4 && _useT4) LABEL.t4Groups = (LABEL.t4Groups || 0) + 1;
    if (_pickRaw3 && _useT3) LABEL.t3Groups = (LABEL.t3Groups || 0) + 1;
    if (_pickRaw2) { if (_useT2) LABEL.t2Groups = (LABEL.t2Groups || 0) + 1; else if (d === 1) LABEL.t1Groups = (LABEL.t1Groups || 0) + 1; }
  };
  const record = (state, pid, legal) => {
    lastG = null;
    /* N 教师轮替：step 模式按决策步轮替（缺省）；game 模式按局锁定驾驶教师 */
    if (!_activeShapeSlot) setTeacherMask(_gameDriver > 0 ? _gameDriver : pickBresenham(gN++));
    else setTeacherMask(0);
    if (!(legal && legal.length >= 2)) return;
    const cs = P.candidatesFor(state, pid, T.econBase(state, pid, legal), { lockTarget: false }) || [];
    if (cs.length < 2) return;
    const t0 = teacherPick(state, pid, cs, legal);
    if (!t0) return;
    const cl = S.cloneState(state); cl.rng = { next: rnd };
    const cs2 = P.candidatesFor(cl, pid, T.econBase(cl, pid, legal), { lockTarget: false }) || [];
    _lastCondOverride = 0;
    const again = teacherPick(cl, pid, cs2, legal);
    const condOv = _lastCondOverride;
    if (!again || !cs2.length) { LABEL.gone++; return; }
    /* tape 的输入与参数无关 ⇒ 收集时算一次，之后任意参数重放（单源：arch2 wantTape） */
    const fr = P.forwardCands(cl, pid, cs2, up, { temp: 1, wantTape: 1 });
    /* ⚑ 键层分组从 **tape 里拿**（arch2 的 DK 是决策键的唯一实现）⇒ 训练目标与部署 softmax 同一套键。
     *   原来这里自造 `cs2.map(c => c.key)`，代 3 开了 keySplit 就会变成苹果对橘子（键数都不一样）。 */
    const keys = fr.tape.keys;
    /* 教师那一枚在候选表里的下标（pickChain 返回的是 cs2 里的对象本身 ⇒ 按身份找，不按 key 找） */
    const wIdx = cs2.indexOf(again);
    if (wIdx < 0 || !keys[wIdx]) { LABEL.gone++; return; }
    /* 稀有期：只收教师选中稀有键的决策点。⚑ 11-01 千问：**学生自访轮也要过同一道筛**
     *   （原先带 `srcParams == null` 条件 ⇒ DAgger 轮不受筛，稀有类被自访态淹掉——昨夜 mt-dag 的
     *    "DAgger 稀释稀有类"就是这个条件造成的，不是 DAgger 本身的错）。
     *   11-16：--shapeBal=1 时按单形配额切稀有期，且若该桌形稀有键绝迹/极稀则平滑退回正常采集。 */
    const inRare = SHAPEBAL
      ? (!forceNormalForShape && (nOut() - shapeStart) >= Math.floor(shapeQuota * (1 - RARE_FRAC)))
      : (nOut() >= Math.floor(NGRP * (1 - RARE_FRAC)));
    if (RARE.length && inRare && RARE.indexOf(again.key) < 0) { LABEL.rare++; return; }   /* 稀有期：只收稀有键组 */
    /* 窗口掩码（缺省 WIN_KEYS 空 ⇒ 不进此分支，默认路径逐位不变）：窗口内 = 标签键∈winKeys 且引擎口径窗口成立 */
    let winAttach = {};
    if (WIN_KEYS.size) {
      const winHit = WIN_KEYS.has(again.key) && WIN_PREDS[again.key](cl, pid);
      let mK = null, mP = null;
      if (!winHit && WIN_ANCHOR_W > 0) {
        const mt0 = tailOf(fr.logits, keys, 1);   /* fr 是 up 参数前向（冻结母本）⇒ 直接取母本分布，无需重算 */
        mK = mt0.kProb; mP = mt0.probs;
      }
      winAttach = { _win: winHit ? 1 : 0, _mK: mK, _mP: mP };
    }
    pend.push({ tape: fr.tape, keys, beads: cs2.map((c) => c.bead || null), wantKey: keys[wIdx], want0: t0.key, shp: curShp,
      wantIdx: wIdx, wantBead: again.bead || null, _acctKey: again.key, _acctOk: again.key === t0.key, _rare: inRare ? 1 : 0, _condOv: condOv, _round: state.round, ...winAttach });
    lastG = pend[pend.length - 1];
    /* keys/byKey/ok/moved 记账挪到 flushPend（X1）：采到 ≠ 留下 */
    if (_activeShapeSlot) {
      LABEL.shapeTeacherHits = LABEL.shapeTeacherHits || {};
      const mp = LABEL.shapeTeacherHits[_activeShapeSlot.shpKey] || (LABEL.shapeTeacherHits[_activeShapeSlot.shpKey] = {});
      mp[_activeShapeSlot.name] = (mp[_activeShapeSlot.name] || 0) + 1;
    }
  };
  /* oracleDef：选完/结算前看别人这一手打谁，回头把**上一组**的标签改成对应的防御（用户口径）。 */
  const oracleHook = TEACHER === 'oracleDef' ? function (state, picks, legals, seat) {
    const g = lastG; if (!g || g._round !== state.round) return null;
    const me = state.p[seat]; if (!me || me.hp <= 0) return null;
    let atk = null, atkPid = -1;
    for (let pid = 0; pid < state.p.length; pid++) {
      if (pid === seat) continue;
      const pk = picks[pid]; if (!pk) continue;
      if ((pk.target === seat || pk.target2 === seat) && ORC_ATTACKS.has(pk.key)) { atk = pk; atkPid = pid; break; }
    }
    if (!atk) return null;
    if (ORC_SUBSET) { const op = state.p[atkPid]; if (!op || !(ORC_ATTACKS.has(op.lastSkill) || op.lastTarget === seat)) return null; }
    const rep = ORC_REPLIES.get(atk.key); if (!rep) return null;
    const lg = (legals[seat] || []).find(function (c) { return c.key === rep && c.affordable; });
    if (!lg) return null;
    let idx = -1;
    if (g.tape && Array.isArray(g.tape.t1)) {
      for (let i = 0; i < g.keys.length; i++) if (g.keys[i] === rep && g.tape.t1[i] === atkPid) { idx = i; break; }
    }
    if (idx < 0) idx = g.keys.indexOf(rep);
    if (idx < 0) return null;
    g.wantKey = rep; g.wantIdx = idx; g.wantBead = null; g._acctKey = rep;
    return null;
  } : undefined;
  const wrapPlay = (fn) => (state, pid, legal) => {
    if (ROLLOUT_MODE === 'step' && SHAPE_TEACHERS.size) {
      const prev = _activeShapeSlot;
      _activeShapeSlot = nextShapeSlot(getShapeTeacherEntry(state), 'step');
      try { return fn(state, pid, legal); } finally { _activeShapeSlot = prev; }
    }
    return fn(state, pid, legal);
  };
  let play;
  if (srcParams == null) {
    play = wrapPlay((state, pid, legal) => {
      if (nOut() < NGRP && (!SHAPEBAL || (nOut() - shapeStart) < shapeQuota)) record(state, pid, legal);
      const cs3 = P.candidatesFor(state, pid, T.econBase(state, pid, legal), { lockTarget: false }) || [];
      /* game 模式下驾驶教师走全轨（不过滤 TkKEYS），否则前置攒气手被主教师截断⇒永远到不了高 ep 态 */
      const drvPick = _activeShapeSlot ? _activeShapeSlot.pick
        : (_gameDriver === 4 ? _pickRaw4 : _gameDriver === 3 ? _pickRaw3 : _gameDriver === 2 ? _pickRaw2 : (_gameDriver === 1 ? _pickRaw : null));
      const a = drvPick ? drvPick(state, pid, cs3, legal) : teacherPick(state, pid, cs3, legal);
      return a ? { key: a.key, target: a.target == null ? null : a.target, target2: a.target2 == null ? null : a.target2, bead: a.bead || null } : { key: R.SK.JI };
    });
  } else {
    const ch = A2.chooserOf(srcParams, DAG_TEMP);
    play = wrapPlay((state, pid, legal) => {
      if (nOut() < NGRP && (!SHAPEBAL || (nOut() - shapeStart) < shapeQuota)) record(state, pid, legal);
      const act = ch(state, pid, legal);
      /* ⚑ Played-action 一致率（10-31 夜里加，因为"自访留出 100%"与考场读数打脸才补的这条）：
       *   留出一致率量的是**克隆态上的 argmax**；这一条量的是**真正打出去的那一手**。
       *   两者分开才能分清"包不认教师"与"包认教师但走漏"——OB3CH 起点那粒 92% 的蓄能打在 ep=2 上
       *   （教师从不），若这条也 100% 就是我自己的读数接错线。 */
      {
        const csP = P.candidatesFor(state, pid, T.econBase(state, pid, legal), { lockTarget: false }) || [];
        const t = teacherPick(state, pid, csP, legal);
        if (t && csP.length >= 2) {
          PLAY.n++;
          const same = act && act.key === t.key && (t.bead || null) === (act.bead || null);
          if (same) PLAY.hit++;
          else {
            if (act && act.key === R.SK.CHARGE && t.key === R.SK.JI) PLAY.stuckCharge++;   // 教师弃权、包去蓄
            if (act && act.key === R.SK.JI && t.key === R.SK.CHARGE) PLAY.missCharge++;    // 教师让蓄、包弃权
            if (act && act.key === R.SK.JI && t.key === R.SK.RAILGUN) PLAY.missFire++;     // 窗口开着、包不放
          }
        }
      }
      return act;
    });
  }
  /* 稀有期的每形局数上限放宽（60 ⇒ 2500）；game 模式下略放宽到 240 以补齐跳过非键道手的配额；
   *  winOnly=1 再 ×4：约 (1−胜率) 的局整局丢弃 ⇒ 凑满同量组需要更多局（经验胜率带 25–50%，4× 兜底） */
  const GCAP = (RARE.length ? 2500 : ((ROLLOUT_MODE === 'game' && (TEACHER2 || TEACHER3 || TEACHER4)) || SHAPE_TEACHERS.size > 0 ? 240 : 60)) * (WINONLY ? 4 : 1);
  const runOneGame = (s, g) => {
    const shpEnt = ROLLOUT_MODE === 'game' ? getShapeTeacherEntry(A2.shapes[s]) : null;
    _activeShapeSlot = shpEnt ? nextShapeSlot(shpEnt, 'game') : null;
    _gameDriver = (!_activeShapeSlot && ROLLOUT_MODE === 'game') ? pickBresenham(gameN++, A2.shapes[s]) : 0;
    let row = null;
    try { row = A2.playOne(play, s, idBase + s * 1000 + g, COLLECTION_SALT, oracleHook); }
    finally { _gameDriver = 0; _activeShapeSlot = null; }
    /* X1 局终裁决：1=胜局才落盘 ‖ 2=败局才落盘（镜像对照）；winOnly=0 恒落盘（默认路径逐位不变） */
    flushPend(!WINONLY || (WINONLY === 1 ? !!(row && row.win) : !!(row && !row.win && !row.draw)));
  };
  if (SHAPEBAL) {
    /* 配额摊在**组**上（第一版摊在局上 ⇒ 800 组的上限在前 2 形就撞掉，等于没改——这条已用 `覆盖 x/11 形` 自证堵死）。
     *   `@W` 只改这里的训练配额；A2.shapes 仍是唯一的评测菜单。未给权重时沿用旧的 ceil 配额，缺省路径逐位不变。 */
    const quotas = HAS_SHAPE_WEIGHTS ? (() => {
      const ws = A2.shapes.map((s) => s.weight), sum = ws.reduce((a, b) => a + b, 0);
      const raw = ws.map((w) => NGRP * w / sum), q = raw.map(Math.floor);
      let left = NGRP - q.reduce((a, b) => a + b, 0);
      const order = raw.map((v, i) => ({ i, frac: v - q[i] })).sort((a, b) => b.frac - a.frac || a.i - b.i);
      for (let k = 0; k < left; k++) q[order[k % order.length].i]++;
      return q;
    })() : A2.shapes.map(() => Math.max(2, Math.ceil(NGRP / A2.shapes.length)));
    for (let s = 0; s < A2.shapes.length; s++) {
      const q = quotas[s];
      curShp = s;
      shapeStart = dst.length;
      shapeQuota = q;
      forceNormalForShape = !!(RARE.length && A2.shapes[s].n === 2);
      let rareStall = 0;
      for (let g = 0; g < GCAP && dst.length - shapeStart < q; g++) {
        if (dst.length >= NGRP) break;
        const nBefore = dst.length;
        runOneGame(s, g);
        if (RARE.length && !forceNormalForShape && (dst.length - shapeStart) >= Math.floor(q * (1 - RARE_FRAC))) {
          if (dst.length === nBefore) {
            if (++rareStall >= 40) {
              forceNormalForShape = true;
              LABEL.rareFallbackShapes = LABEL.rareFallbackShapes || {};
              const sk = A2.shapes[s].n + ':' + A2.shapes[s].mode;
              LABEL.rareFallbackShapes[sk] = (LABEL.rareFallbackShapes[sk] || 0) + (dst.length - shapeStart);
            }
          } else {
            rareStall = 0;
          }
        }
      }
    }
  } else {
    for (let s = 0; s < A2.shapes.length && dst.length < NGRP; s++) {
      curShp = s;
      for (let g = 0; g < GCAP && dst.length < NGRP; g++) runOneGame(s, g);
    }
  }
}

const groups = [];
collectInto(groups, null, 300000);
function shapeCov(list) { const m = {}; for (const g of list) m[g.shp] = (m[g.shp] || 0) + 1; const ks = Object.keys(m); return ks.length + '/' + A2.shapes.length + ' 形（逐形 ' + ks.map((k) => m[k]).join(',') + '）'; }
if (groups.length < 60) { console.error('⛔ 只抓到 ' + groups.length + ' 组 ⇒ 不做'); process.exit(2); }
const starvedTeachers = [];
if (TEACHER2 && !(LABEL.t2Groups > 0)) starvedTeachers.push('teacher2=' + TEACHER2);
if (TEACHER3 && !(LABEL.t3Groups > 0)) starvedTeachers.push('teacher3=' + TEACHER3);
if (TEACHER4 && !(LABEL.t4Groups > 0)) starvedTeachers.push('teacher4=' + TEACHER4);
if (starvedTeachers.length) {
  console.error('⛔ 教师调度饥饿：' + starvedTeachers.join(' ‖ ') + ' ⇒ 配置了教师却分到 0 组，拒绝训练（先查形门/份额/优先级）');
  process.exit(15);
}
let _splitCall = 0;
function splitBucket75(arr, train, test) {
  if (!RARE.length) {
    const c = Math.floor(arr.length * 0.75);
    for (let i = 0; i < c; i++) train.push(arr[i]);
    for (let i = c; i < arr.length; i++) test.push(arr[i]);
    return;
  }
  /* --rareFrac 采集时将稀有样本放在每形配额末段；不拆分层直接前 75%/后 25% 会在 rareFrac<=0.25 时
   * 把全部稀有样本送进 test（train=0）。独立 PRNG 打乱 + 按 _rare 分层切 75/25 保证两集比例严格匹配，
   * 且不动主采集流 rnd（!RARE.length 默认路径逐位不变）。 */
  const prng = T.mulberry32(((SEED ^ 0x517cc1b7) + (++_splitCall) * 7919) >>> 0);
  const shufAndSplit = (sub) => {
    const a = sub.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(prng() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    const c = Math.floor(a.length * 0.75);
    for (let i = 0; i < c; i++) train.push(a[i]);
    for (let i = c; i < a.length; i++) test.push(a[i]);
  };
  const norm = [], rare = [];
  for (const g of arr) (g._rare ? rare : norm).push(g);
  shufAndSplit(norm);
  shufAndSplit(rare);
}
function splitByShape(list) {
  const train = [], test = [];
  if (!SHAPEBAL) {
    splitBucket75(list, train, test);
    return { train, test };
  }
  const byS = new Map();
  for (const g of list) {
    let arr = byS.get(g.shp);
    if (!arr) { arr = []; byS.set(g.shp, arr); }
    arr.push(g);
  }
  for (const arr of byS.values()) splitBucket75(arr, train, test);
  return { train, test };
}
const { train: train0, test } = splitByShape(groups);
const cut = train0.length;
/* 1/类频 权重：`key` 路径按 wantKey（与 chain-supfit 同式，逐字不变）；
 *   `cand` 路径按"键#珠"伪类 ⇒ 让 `charge#elec` 不被 `charge#boom` 的数量吃掉（ji 本来占 6 成）。 */
const cls = (gr) => (OBJ === 'cand' ? gr.wantKey + (gr.wantBead ? '#' + gr.wantBead : '') : gr.wantKey);
function weightOf(list) {
  const c = {};
  for (const gr of list) { const k = cls(gr); c[k] = (c[k] || 0) + 1; }
  const DEFKEYS = new Set([R.SK.REFLECT, R.SK.GUARD, R.SK.TRANSFER, R.SK.HOLO, R.SK.ARMOR, R.SK.PROTO, R.SK.BAGUA, R.SK.SHIFT, R.SK.JINSHIELD]);
  const w = {};
  if (TEACHER === 'oracleDef') {
    for (const k in c) w[k] = DEFKEYS.has(k) ? DEFW : 1;   /* oracleDef：均匀权重（1/类频会把少数防御类放得过大 ⇒ 刷防御） */
  } else {
    let minW = Infinity;
    for (const k in c) {
      w[k] = CLASS_POW === 1 ? 1 / c[k] : Math.pow(c[k], -CLASS_POW);
      if (w[k] < minW) minW = w[k];
    }
    if (CLASS_CAP > 0 && Number.isFinite(minW)) {
      const cap = minW * CLASS_CAP;
      for (const k in w) if (w[k] > cap) w[k] = cap;
    }
  }
  return w;
}
let WKEY = weightOf(train0);

/* ---- 评测（`key` = 与 chain-supfit 同口径：temp=1、键级、1/类频加权；`cand` = 教师那一枚候选的似然）---- */
/* ⚑ 留出集里出现**训练集没有的类**时（10-31 晚 v7mix 的 holo 键触发），`1/类频` 权重根本不存在：
 *   旧写法照旧 `nW += WKEY[c]` ⇒ nW 被毒成 NaN，而 JS 里 **NaN 是 falsy** ⇒ `ll` 静默落回哨兵 −99，
 *   打印看着像"这枚包差到读不出"，其实是分母被吃掉了（与 pg-train 那笔 NaN 事故同族）。
 *   现在：这类组不进加权均值、单独计数并响亮印出（带计入分母）。 */
function like(pv, list) {
  let llW = 0, nW = 0, hit = 0, n = 0, noW = 0;
  const noWKeys = {};
  const byKey = {};
  for (const gr of list) {
    const act = tapeForward(gr.tape, pv, ly);
    const t = tailOf(act.logits, gr.keys, 1);
    const p = OBJ === 'cand' ? t.probs[gr.wantIdx] : t.kProb[gr.wantKey];
    if (!(p > 0)) continue;
    const c = cls(gr);
    const w0 = WKEY[c];
    if (!(w0 > 0)) { noW++; noWKeys[c] = (noWKeys[c] || 0) + 1; continue; }
    const w = w0 * (gr._condOv && COND_WEIGHT > 1 ? COND_WEIGHT : 1);
    n++; llW += w * Math.log(Math.max(1e-12, p)); nW += w;
    let bi = 0; for (let i = 1; i < t.probs.length; i++) if (t.probs[i] > t.probs[bi]) bi = i;
    const ok = OBJ === 'cand' ? (bi === gr.wantIdx) : (gr.keys[bi] === gr.wantKey);
    if (ok) hit++;
    /* byKey 用**未加权计数**（chain-supfit 同口径；wAgree 另算） */
    const bk = byKey[c] || (byKey[c] = { n: 0, hit: 0 });
    bk.n++; if (ok) bk.hit++;
  }
  /* wAgree = 1/类频加权一致率（每键的组内一致率按 1/类频加权平均） */
  let wHit = 0, wTot = 0;
  for (const k in byKey) { const w = WKEY[k] != null ? WKEY[k] : 1; wTot += byKey[k].n * w; wHit += byKey[k].hit * w; }
  return { ll: nW ? llW / nW : -99, agree: n ? hit / n : 0, wAgree: wTot ? wHit / wTot : 0, n, noW, noWKeys, byKey };
}
/* 印出被吃掉的类（带分母），−99 从此只可能真的是"整批读不出" */
const noWLine = (tag, r) => (r.noW ? ('  \u2691 ' + tag + '有 ' + r.noW + ' 组落在训练集没有的类 ⇒ 未计入加权似然（计入分母 n=' +
  r.n + '）：' + Object.entries(r.noWKeys).map(([k, v]) => k + '×' + v).join(' ‖ ') + '\n') : '');

const t0 = Date.now();
const base = like(up, test);
console.log('# supfit-gd（Adam+反传） ‖ 目标=' + OBJ + ' ‖ 轮=' + DAG + ' ‖ 上游 ' + UP.replace(/^.*[\\/]/, '') + ' ‖ 面=' + (got.cfg.input || '?') +
  ' ‖ 组 ' + groups.length + '（训 ' + train0.length + ' ‖ 测 ' + test.length + '）');
console.log('  ⚑ 采集覆盖（教师自访，shapeBal=' + SHAPEBAL + '）：' + shapeCov(groups));
console.log('  ⚑ 标签对账（克隆态重算后）：未变 ' + LABEL.ok + ' ‖ 变了 ' + LABEL.moved + ' ‖ 作废 ' + LABEL.gone + '（分母 ' + LABEL.keys + '）');
console.log('  起点：加权似然 ' + base.ll.toFixed(4) + ' ‖ ' + (OBJ === 'cand' ? '同枚 top-1' : '同键 top-1') + ' ' + (100 * base.agree).toFixed(1) + '% ‖ 加权一致率 ' + (100 * base.wAgree).toFixed(1) + '%');

/* ---- Adam + 反传（全批）：`--dagger>0` 时同一函数按轮续跑（池子换、动量重开）---- */
const B1 = 0.9, B2 = 0.999, EPSA = 1e-8;
const SEAT_DROP = Math.max(0, Math.min(1, Number(arg('seatDrop', 0)) || 0));
const SEAT_L2 = Math.max(0, Number(arg('seatL2', 0)) || 0);
const seatEncSeg = ly.L.seg.find((s) => s.name === 'seatEnc');
const se0 = seatEncSeg ? seatEncSeg.off : -1, se1 = seatEncSeg ? (seatEncSeg.off + seatEncSeg.len) : -1;
const ONLY_SEG = String(arg('onlySeg', ''));
const ONLY_SEGS = ONLY_SEG.split(',').map((s) => s.trim()).filter(Boolean);
let ONLY_MASK = null;   /* 掩码在 adamFit 首轮回填（DIM 要到那时才知道） */
let DIM0 = 0;
function adamFit(pvStart, trainList, sentinelLl, roundTag) {
  WKEY = weightOf(trainList);
  const DIM = pvStart.length;
  DIM0 = DIM;   /* onlySeg 掩码按首轮回填（掩码 IIFE 在 DIM0 赋值前执行过一次 ⇒ 这里重建为真尺寸） */
  if (ONLY_SEGS.length && (!ONLY_MASK || ONLY_MASK.length !== DIM)) {
    const segs = ONLY_SEGS.map((name) => ly.L.seg.find((x) => x.name === name));
    if (segs.some((s) => !s)) {
      console.error('⛔ --onlySeg 找不到段 "' + ONLY_SEGS[segs.findIndex((s) => !s)] + '"（可选：' + ly.L.seg.map((x) => x.name).join(',') + '）');
      process.exit(2);
    }
    ONLY_MASK = new Float64Array(DIM);
    for (const sgm of segs) for (let d = sgm.off; d < sgm.off + sgm.len; d++) ONLY_MASK[d] = 1;
    console.log('⚑ onlySeg=' + ONLY_SEGS.join(',') + ' ⇒ 只训 ' + segs.reduce((n, s) => n + s.len, 0) + ' 个坐标，其余冻结（掩码重建 ' + DIM + ' 维）');
  }
  const pvR = Float64Array.from(pvStart);
  const m = new Float64Array(DIM), v = new Float64Array(DIM);
  /* 掩码模式下，全集 tr.ll 把窗口外锚组也按新教师算似然，会导致正确守锚的步被丢弃、退回未训起点 up；
   * 改为在窗口内子集（_win）上选最优 checkpoint。缺省 !WIN_KEYS.size 路径逐位不变。 */
  const winEvalList = WIN_KEYS.size ? trainList.filter((gr) => gr._win) : null;
  let best = { ll: (winEvalList && winEvalList.length) ? like(pvStart, winEvalList).ll : sentinelLl, pv: Float64Array.from(pvStart) };
  for (let it = 1; it <= STEPS; it++) {
    const grad = new Float64Array(DIM);
    /* 掩码路径：窗口 CE 与窗口外 KL 锚**分账**归一（早期版混在同 denom 里 ⇒ 锚项按组数×0.3 压死 1/类频 的 CE，
     *   实测 600 组/60 步窗口内教师一致仍 0%；现在 CE 按窗口组均值、锚按锚组均值×winAnchorW，默认路径不进此块） */
    let winN = 0, winWSum = 0, anchorN = 0;
    if (WIN_KEYS.size) {
      for (const gr of trainList) {
        if (gr._win) { winN++; winWSum += WKEY[cls(gr)]; }
        else if (WIN_ANCHOR_W > 0 && gr._mK) anchorN++;
      }
    }
    const winWScale = (winN > 0 && winWSum > 0) ? winN / winWSum : 1;   /* 让窗口组权重均值=1（保留类频平衡的相对比例） */
    const gradKL = (WIN_KEYS.size && WIN_ANCHOR_W > 0) ? new Float64Array(DIM) : null;
    for (const gr of trainList) {
      const tp = SEAT_DROP > 0 ? dropObs6Tape(gr.tape, SEAT_DROP, rnd) : gr.tape;
      const act = tapeForward(tp, pvR, ly);
      const t = tailOf(act.logits, gr.keys, 1);
      if (WIN_KEYS.size) {
        if (gr._win) {
          /* 窗口内：目标键教师交叉熵（权重按窗口组均值=1 归一） */
          const p = OBJ === 'cand' ? t.probs[gr.wantIdx] : t.kProb[gr.wantKey];
          if (!(p > 0)) continue;
          const w = WKEY[cls(gr)] * winWScale * (gr._condOv && COND_WEIGHT > 1 ? COND_WEIGHT : 1);
          const u = (OBJ === 'cand' ? dLogPi(gr.wantIdx, act.logits, gr.keys, 1, t) : dLogKeyP(gr.wantKey, act.logits, gr.keys, 1, t));
          for (let j = 0; j < u.length; j++) u[j] *= -w;
          tapeBackward(tp, pvR, ly, act, u, grad);
        } else if (gradKL && gr._mK) {
          /* 窗口外：不对新教师反传，只对冻结母本 up 的分布做 KL 锚：loss=α·KL(p_up‖p_student) ⇒ ∇=−α·Σ pm·∇log p */
          const u = new Float64Array(act.logits.length);
          if (OBJ === 'cand') {
            const mP = gr._mP || [];
            for (let i = 0; i < gr.keys.length; i++) {
              const pm = mP[i]; if (!(pm > 0)) continue;
              const gi = dLogPi(i, act.logits, gr.keys, 1, t);
              for (let j = 0; j < u.length; j++) u[j] -= pm * gi[j];
            }
          } else {
            for (const k in gr._mK) {
              const pm = gr._mK[k]; if (!(pm > 0)) continue;
              const gk = dLogKeyP(k, act.logits, gr.keys, 1, t);
              for (let j = 0; j < u.length; j++) u[j] -= pm * gk[j];
            }
          }
          tapeBackward(tp, pvR, ly, act, u, gradKL);
        }
        continue;
      }
      const p = OBJ === 'cand' ? t.probs[gr.wantIdx] : t.kProb[gr.wantKey];
      if (!(p > 0)) continue;
      const w = WKEY[cls(gr)] * (gr._condOv && COND_WEIGHT > 1 ? COND_WEIGHT : 1);
      const u = (OBJ === 'cand' ? dLogPi(gr.wantIdx, act.logits, gr.keys, 1, t) : dLogKeyP(gr.wantKey, act.logits, gr.keys, 1, t));
      for (let j = 0; j < u.length; j++) u[j] *= -w;
      tapeBackward(tp, pvR, ly, act, u, grad);
    }
    let denom = Math.max(1, trainList.length);   /* 缺省路径逐位不变 */
    if (WIN_KEYS.size) {
      const dCE = Math.max(1, winN), dKL = Math.max(1, anchorN);
      for (let d = 0; d < DIM; d++) grad[d] = grad[d] / dCE + (gradKL ? WIN_ANCHOR_W * gradKL[d] / dKL : 0);
      denom = 1;
    }
    for (let d = 0; d < DIM; d++) {
      if (ONLY_MASK && !ONLY_MASK[d]) continue;   // onlySeg：冻结段坐标（动量/参数都不动）
      const g = grad[d] / denom;
      m[d] = B1 * m[d] + (1 - B1) * g;
      v[d] = B2 * v[d] + (1 - B2) * g * g;
      const mh = m[d] / (1 - Math.pow(B1, it)), vh = v[d] / (1 - Math.pow(B2, it));
      const wd = (SEAT_L2 > 0 && d >= se0 && d < se1) ? SEAT_L2 * pvR[d] : 0;
      pvR[d] -= LR * (mh / (Math.sqrt(vh) + EPSA) + wd);
    }
    if (it % 50 === 0 || it === STEPS) {
      const tr = like(pvR, trainList);
      const selLl = (winEvalList && winEvalList.length) ? like(pvR, winEvalList).ll : tr.ll;
      if (selLl > best.ll) { best = { ll: selLl, pv: Float64Array.from(pvR) }; }
      console.log('  步 ' + it + (roundTag ? '（轮 ' + roundTag + '）' : '') + ' ‖ 训练加权似然 ' + tr.ll.toFixed(4) + (winEvalList && winEvalList.length ? ' (win ' + selLl.toFixed(4) + ')' : '') + ' ‖ 训练' + (OBJ === 'cand' ? '同枚' : '同键') + ' top-1 ' + (100 * tr.agree).toFixed(1) + '%');
    }
  }
  return Float64Array.from(best.pv);
}

let pvCur = Float64Array.from(up);
let trainList = train0.slice();
let stuTrain = [], stuTest = [];
const ROUNDS = [];
const ROUNDS_MOVED = [];   /* 每轮『粒子真的动了』的坐标级自证 */
function writeSnap(r, pvSnap) {
  const sp = OUT.replace(/\.(bak|js)$/, '') + '.snap' + r + '.bak';
  mkdirSync(dirname(sp), { recursive: true });
  writeFileSync(sp, 'window.EPIRUS_CHAMPION_3P_META = ' + JSON.stringify({
    ts: new Date().toISOString(), arm: sp.split(/[\\/]/).pop().replace(/\.(bak|js)$/, ''),
    up: UP, hotstartFrom: HF || UP, snap: r, seed: SEED, steps: STEPS, lr: LR,
    teacher: TEACHER, teacher2: TEACHER2 || null, teacher2frac: TEACHER2 ? TEACHER2_FRAC : null, teacher2keys: T2KEYS.size ? [...T2KEYS].join(',') : null,
    teacher2shapes: T2SHAPES.size ? [...T2SHAPES].join(',') : null,
    teacher3: TEACHER3 || null, teacher3frac: TEACHER3 ? TEACHER3_FRAC : null, teacher3keys: T3KEYS.size ? [...T3KEYS].join(',') : null,
    teacher3shapes: T3SHAPES.size ? [...T3SHAPES].join(',') : null,
    teacher4: TEACHER4 || null, teacher4frac: TEACHER4 ? TEACHER4_FRAC : null, teacher4keys: T4KEYS.size ? [...T4KEYS].join(',') : null,
    teacher4shapes: T4SHAPES.size ? [...T4SHAPES].join(',') : null,
    shapeTeachers: SHAPE_TEACHERS_RAW || null,
    objective: OBJ, keySplit: KS, detDose: DET_CURSE_DOSE_RAW,
    ...(WIN_KEYS.size ? { winKeys: [...WIN_KEYS].join(','), winAnchorW: WIN_ANCHOR_W } : {}),
  }) + ';\n' + 'window.EPIRUS_CHAMPION_3P = ' + JSON.stringify(P.pack(pvSnap)) + ';\n', 'utf8');
  console.log('  ⚑ 轮 ' + r + ' 快照 → ' + sp);
}
pvCur = adamFit(pvCur, trainList, base.ll, 0);
{
  const r0 = like(pvCur, test);
  ROUNDS.push({ round: 0, trainG: trainList.length, teacherAgree: r0.agree, teacherLl: r0.ll, studentAgree: null, studentN: 0 });
  if (SNAP_EVERY > 0 && DAG > 0) writeSnap(0, pvCur);
}
for (let r = 1; r <= DAG; r++) {
  const before = { keys: LABEL.keys, gone: LABEL.gone, moved: LABEL.moved };
  const gS = [];
  collectInto(gS, pvCur, 500000 + r * 1000);
  if (gS.length < 60) { console.log('  ⚑ 轮 ' + r + ' 学生自访只抓到 ' + gS.length + ' 组 ⇒ 停在第 ' + (r - 1) + ' 轮'); break; }
  const spS = splitByShape(gS);
  stuTrain = stuTrain.concat(spS.train);
  stuTest = stuTest.concat(spS.test);
  const cap = Math.max(0, POOL - train0.length);
  if (stuTrain.length > cap) stuTrain = stuTrain.slice(stuTrain.length - cap);
  trainList = train0.concat(stuTrain);
  WKEY = weightOf(trainList);
  const pvBefore = Float64Array.from(pvCur);
  /* 哨兵必须与 adamFit 内部比较的量**同源**（都是 trainList 上的 train ll）。原先传的是 like(pvCur, test).ll：
   * r>=1 的起点粒子在 test 上已经接近 0，训练侧 checkpoint 想超过它全凭巧合 =
   * `--dagger` 有时静默返回起点粒（11-01 实测 GD3-BIGT 与 GD3-BIGT2 的 md5 逐位相同 = 整轮空转），
   * 有时又真的换粒（昨夜 mt-dag 与 mt-OB3S-rich 的 md5 不同）⇒ 生效与否取决于口径错配，这是仪器缺陷。 */
  pvCur = adamFit(pvCur, trainList, like(pvCur, trainList).ll, r);
  { let nMoved = 0, first = -1;
    for (let i = 0; i < pvBefore.length; i++) if (pvBefore[i] !== pvCur[i]) { nMoved++; if (first < 0) first = i; }
    console.log('  轮 ' + r + ' ‖ ⭐ 粒子自证：改变 ' + nMoved + '/' + pvBefore.length + ' 个坐标'
      + (nMoved === 0 ? '（无差异 ⇒ 这一轮没进产物）' : '（首个差异在第 ' + first + ' 个）'));
    if (nMoved === 0) { console.error('⛔ DAgger 轮 ' + r + ' 没改变粒子 ⇒ 这一档是空转，不许当成 DAgger 无效的读数'); process.exit(7); }
    ROUNDS_MOVED.push({ round: r, moved: nMoved, firstDiff: first, dim: pvBefore.length });
  }
  const tr = like(pvCur, test), ts = like(pvCur, stuTest);
  console.log('  轮 ' + r + ' ‖ 学生态采集覆盖（shapeBal=' + SHAPEBAL + '）：' + shapeCov(gS));
  console.log('  轮 ' + r + ' ‖ 打出去的手 vs 教师：一致 ' + (100 * PLAY.hit / Math.max(1, PLAY.n)).toFixed(1) + '%（' + PLAY.n + ' 手）' +
    ' ‖ 教师弃权包去蓄 ' + PLAY.stuckCharge + ' ‖ 教师让蓄包弃权 ' + PLAY.missCharge + ' ‖ 有窗不放 ' + PLAY.missFire);
  console.log('  轮 ' + r + ' ‖ 学生态 +' + gS.length + ' 组（池 ' + trainList.length + ' ‖ 标签对账 ' + (LABEL.keys - before.keys) + '，作废 ' + (LABEL.gone - before.gone) + '）' +
    ' ‖ 教师留出 ' + (100 * tr.agree).toFixed(1) + '% ‖ **学生自访留出 ' + (100 * ts.agree).toFixed(1) + '%（' + ts.n + ' 组）**');
  ROUNDS.push({ round: r, studentG: gS.length, trainG: trainList.length, teacherAgree: tr.agree, teacherLl: tr.ll, studentAgree: ts.agree, studentLl: ts.ll, studentN: ts.n });
  if (SNAP_EVERY > 0 && r % SNAP_EVERY === 0) writeSnap(r, pvCur);
}
/* 终评：按**训练似然最好**的那份粒报留出（lr 挑档不许偷看 test 的纪律同一源头） */
const finalPv = pvCur;
const fin = like(finalPv, test);
const finTrain = like(finalPv, trainList);
const finStudent = stuTest.length ? like(finalPv, stuTest) : null;
/* 窗口掩码报告（仅 --winKeys 非空时打印；默认路径零新输出） */
if (WIN_KEYS.size) {
  const winAll = groups.filter((g) => g._win).length;
  const wTr = trainList.filter((g) => g._win), wTe = test.filter((g) => g._win);
  console.log('  ⚑ 窗口掩码：窗口内组 ' + winAll + '/' + groups.length + ' ‖ 键 ' + [...WIN_KEYS].join(',') + ' ‖ 锚权 ' + WIN_ANCHOR_W +
    ' ‖ 窗口内训/测 ' + wTr.length + '/' + wTe.length);
  if (wTr.length) { const a = like(finalPv, wTr), b = like(up, wTr); console.log('  ⚑ 窗口内教师一致（训 ' + a.n + ' 组）：' + (100 * a.agree).toFixed(1) + '%（起点 ' + (100 * b.agree).toFixed(1) + '%）'); }
  if (wTe.length) { const a = like(finalPv, wTe), b = like(up, wTe); console.log('  ⚑ 窗口内教师一致（测 ' + a.n + ' 组）：' + (100 * a.agree).toFixed(1) + '%（起点 ' + (100 * b.agree).toFixed(1) + '%）'); }
}
const byKeyLine = Object.keys(fin.byKey).filter((k) => fin.byKey[k].n >= 3).sort((x, y) => fin.byKey[y].n - fin.byKey[x].n).slice(0, 8)
  .map((k) => k + ' ' + (100 * fin.byKey[k].hit / fin.byKey[k].n).toFixed(0) + '%(' + fin.byKey[k].n + ')').join(' ‖ ');
const secs = (Date.now() - t0) / 1000;
console.log('  终（训 ' + trainList.length + ' 组上 ll 最高的粒）：留出加权似然 ' + fin.ll.toFixed(4) + '（起点 ' + base.ll.toFixed(4) + '）' +
  ' ‖ ' + (OBJ === 'cand' ? '同枚' : '同键') + ' top-1 ' + (100 * fin.agree).toFixed(1) + '%（起点 ' + (100 * base.agree).toFixed(1) + '%）' +
  ' ‖ 加权一致率 ' + (100 * fin.wAgree).toFixed(1) + '%（起点 ' + (100 * base.wAgree).toFixed(1) + '%）');
process.stdout.write(noWLine('起点（留出卷）', base) + noWLine('终评（留出卷）', fin));
console.log('  逐' + (OBJ === 'cand' ? '类(键#珠)' : '键') + '（留出）：' + byKeyLine);
if (finStudent) console.log('  ⚑ 学生自访留出（自己走出来的态）：' + (OBJ === 'cand' ? '同枚' : '同键') + ' top-1 ' + (100 * finStudent.agree).toFixed(1) + '%（' + finStudent.n + ' 组）' +
  ' ‖ 逐类 ' + Object.keys(finStudent.byKey).filter((k) => finStudent.byKey[k].n >= 3).sort((x, y) => finStudent.byKey[y].n - finStudent.byKey[x].n).slice(0, 8)
    .map((k) => k + ' ' + (100 * finStudent.byKey[k].hit / finStudent.byKey[k].n).toFixed(0) + '%(' + finStudent.byKey[k].n + ')').join(' ‖ ') +
    '（**这一行才是"实战走得动"的前导读数**，教师留出 100% 已经两次被证明不等于走得动）');
console.log('  耗时 ' + secs.toFixed(1) + 's ‖ 步数 ' + STEPS + ' ‖ lr ' + LR + ' ‖ 对表基准 supfit-w1：留出 75.5% ‖ railgun 39/39');
const verdict = OBJ === 'cand'
  ? '⇒ P-A1 只对 key 路径预登记；cand 路径的验收在实战尺（chain-price 的窗/珠/净分）'
  : (fin.agree >= 0.755 ? '⇒ P-A1 达标候选（留出 ≥75.5%）' : '⇒ P-A1 未达（<75.5%）');
console.log('  判：' + verdict);

mkdirSync(dirname(OUT), { recursive: true });
/* 教师标签**塌缩**闸（用户 11-01 提"连续 n 代一样就该报错终止"后接的第一格，成本最低的一格）：
 *   ration5 那臂蒸完标签只剩 `ji + charge#elec` 两类（meta 里逐键可见），产物是"47 回合谁都不死、5P 0.7%"的
 *   永远在攒包 ⇒ 而我直到跑完 4 条考卷腿才发现。这里**在建臂之前就拒**，不写产物。
 *   ⚠ 只在 `--objective=key` 的标签上判（`cand` 目标下 byKey 同口径，不动）。 */
const LABEL_KINDS_MIN = Math.max(0, Number(arg('labelKindsMin', 0)) || 0);
/* 支持数闸（11-01 傍晚，我自己上一条"只剩两类标签"的误读逼出来的：那是**留出**样本薄，整份采集有 3 类）：
 *   真正会静默废掉一条线的是"这一格在采集里只有 1 个样本"——ration5 的电磁炮标签 1/800（0.1%），
 *   于是蒸出"只蓄能不开炮、47 回合谁都不死、5P 0.7%"的包，而我跑到第 4 条考卷腿才发现。 */
const SUPPORT_MIN = Math.max(0, Number(arg('labelSupportMin', 0)) || 0);
const FIRE_KEYS = [R.SK.RAILGUN, R.SK.BIG_T, R.SK.LASER_EYE];
{
  const ks = Object.keys(LABEL.byKey);
  const nonJi = ks.filter((k) => k !== R.SK.JI);
  const hist = ks.map((k) => (R.byKey[k] && R.byKey[k].name || k) + '=' + LABEL.byKey[k]).sort((a, b) => b.split('=')[1] - a.split('=')[1]).join(' ‖ ');
  if (TEACHER2) console.log('  ⚑ 组级教师轮替：t1=' + (LABEL.t1Groups || 0) + '（' + TEACHER + '）‖ t2=' + (LABEL.t2Groups || 0) + '（' + TEACHER2 + '，frac ' + TEACHER2_FRAC +
    ' ‖ t2 命中键道 ' + (LABEL.t2Hits || 0) + ' ‖ 越道回落 t1 ' + (LABEL.t2Fallback || 0) +
    (T2KEYS.size ? ' ‖ t2 键道 = ' + [...T2KEYS].join('/') : '') + (T2SHAPES.size ? ' ‖ t2 形门 = ' + [...T2SHAPES].join('/') : '') + '）');
if (TEACHER3) console.log('  ⚑ teacher3 = ' + TEACHER3 + '，frac ' + TEACHER3_FRAC + (T3SHAPES.size ? '，形门 = ' + [...T3SHAPES].join('/') : '') + (T3KEYS.size ? '，键道 = ' + [...T3KEYS].join('/') : ''));
if (TEACHER4) console.log('  ⚑ teacher4 = ' + TEACHER4 + '，frac ' + TEACHER4_FRAC + (T4SHAPES.size ? '，形门 = ' + [...T4SHAPES].join('/') : '') + (T4KEYS.size ? '，键道 = ' + [...T4KEYS].join('/') : ''));
  if (LABEL.shapeTeacherHits) {
    console.log('  ⚑ 分形专科教师采样：' + Object.entries(LABEL.shapeTeacherHits).map(([sk, mp]) =>
      sk + '=[' + Object.entries(mp).map(([tn, c]) => tn.replace(/^.*[\\/]/, '') + ':' + c).join('+') + ']').join(' ‖ '));
  }
  if (LABEL.rareFallbackShapes) console.log('  ⚑ rareOnly 缺货平滑回退正常：' + JSON.stringify(LABEL.rareFallbackShapes));
  console.log('  ⚑ 教师标签的种类：共 ' + ks.length + ' 键（非ジ ' + nonJi.length + ' 类）‖ ' + hist);
  for (const [mode, st] of Object.entries(PACK_CONDITIONAL_STATS)) {
    if (st.calls) console.log('  ⚑ 原包条件教师 ' + mode + '：调用 ' + st.calls + '，条件覆写 ' + st.overrides + '（' + (100 * st.overrides / st.calls).toFixed(2) + '%）');
  }
  const rare = nonJi.length ? nonJi.reduce((a, k) => (LABEL.byKey[k] < LABEL.byKey[a] ? k : a), nonJi[0]) : null;
  console.log('  ⚑ 最稀有的非ジ标签 = ' + (rare ? (R.byKey[rare] && R.byKey[rare].name || rare) + ' ' + LABEL.byKey[rare] + '/' + LABEL.keys +
    '（' + (100 * LABEL.byKey[rare] / LABEL.keys).toFixed(2) + '%）' : '读不出（非ジ类为 0）') +
    ' ‖ 开火线支持数：' + FIRE_KEYS.map((k) => (R.byKey[k] && R.byKey[k].name || k) + '=' + (LABEL.byKey[k] || 0)).join(' '));
  if (LABEL_KINDS_MIN > 0 && nonJi.length < LABEL_KINDS_MIN) {
    console.error('⛔ 教师标签非ジ种类 ' + nonJi.length + ' < --labelKindsMin=' + LABEL_KINDS_MIN + ' ⇒ 当场拒、不写产物。');
    process.exit(9);
  }
  if (SUPPORT_MIN > 0 && rare && LABEL.byKey[rare] < SUPPORT_MIN) {
    console.error('⛔ 最稀有非ジ标签只有 ' + LABEL.byKey[rare] + ' 个样本 < --labelSupportMin=' + SUPPORT_MIN +
      ' ⇒ 这条线在采集里几乎不存在，网络学不到它（别拿"留出里没出现"当"教过了"）。**不写产物**。');
    process.exit(11);
  }
  if (nonJi.length <= 2) console.log('  ⚠ 非ジ标签只剩 ' + nonJi.length + ' 类 ⇒ 产物大概率一维/空转；要拒请给 --labelKindsMin=3');
}

/* 行为冒烟（`--smoke=<局数>`，默认 0=关）：蒸完先在镜像桌上打几局，只问两件事——
 *   ① 非ジ出手种类还剩几种 ② 有没有一局能**分出胜负**。ration5 那臂两条都会红（1 种 / 决胜率 0%），
 *   而它当时骗过了我，因为我先跑的是考卷桌（420 局）而不是这张 30 秒的镜。 */
const SMOKE = Math.max(0, Number(arg('smoke', 0)) || 0);
if (SMOKE > 0) {
  const ch = T.policyChooserN(Float64Array.from(finalPv), 0.15);
  let kinds = {}, draws = 0, rounds = 0, beadGot = 0, beadSpent = 0, beadExp = 0;
  for (let g = 0; g < SMOKE; g++) {
    const st = W.EpirusState.createState('multi', { next: T.mulberry32(9000 + g) }, 5);
    st.slotSalt = ((Math.imul(g + 3, 0x85ebca6b) ^ 0x27d4eb2f) >>> 0);
    W.EpirusPlay.autoGameN(st, [ch, ch, ch, ch, ch]);
    rounds += st.round;
    if (st.winner === 'draw' || st.winner == null) draws++;
    for (const e of st.events) {
      if (e.type === 'action' && e.outcome === 'ok' && e.key && e.key !== R.SK.JI) kinds[e.key] = (kinds[e.key] || 0) + 1;
      /* 珠账按**被测席**算（镜像桌上五席同包 ⇒ 与 mastery 的 chargeProfile 同口径但那是 long 桌，这里量 multi 镜） */
      else if (e.type === 'bead') { if (e.delta > 0) beadGot += e.delta; else beadSpent += -e.delta; }
      else if (e.type === 'beadExpire') beadExp += (e.delta != null ? Math.abs(e.delta) : 1);
    }
  }
  const nk = Object.keys(kinds).length;
  const waste = beadGot ? beadExp / beadGot : null;
  console.log('  ⚑ 行为冒烟（镜像 ' + SMOKE + ' 局 ‖ n=5 ‖ ε=0）：非ジ出手 ' + nk + ' 种（' +
    Object.keys(kinds).sort((a, b) => kinds[b] - kinds[a]).slice(0, 6).map((k) => (R.byKey[k] && R.byKey[k].name || k) + '=' + kinds[k]).join(' ') + '）' +
    ' ‖ 局均回合 ' + (rounds / SMOKE).toFixed(1) + ' ‖ 决胜率 ' + (100 * (1 - draws / SMOKE)).toFixed(1) + '%' +
    ' ‖ 珠账 得 ' + beadGot + ' 花 ' + beadSpent + ' 过期 ' + beadExp + (waste == null ? '（**没得到过珠 ⇒ 浪费率读不出，不是 0%**）' : ' ⇒ 浪费率 ' + (100 * waste).toFixed(1) + '%'));
  if (nk <= 1 || draws === SMOKE) {
    console.error('⛔ 冒烟红：非ジ出手 ' + nk + ' 种、决胜率 ' + (100 * (1 - draws / SMOKE)).toFixed(1) + '% ⇒ 这一档教师蒸出来的是空转包，**不写产物**（省下后面的考卷腿）。');
    process.exit(12);
  }
  /* 珠账判据**不自己发明**：调产品门 `bead` 的同一条（`champion-gate.mjs` L1「攒下来的珠没有被囤成一堆过期废物」
   *   = 过期 **≤5 颗/局（绝对量，不看比率）** ‖ **得珠 = 0 ⇒ 不适用**（不走珠经济是风格，不是缺陷）），
   *   量具也共用 `audit-lib.chargeProfile`（长程 n=40）。
   *   我上一版写的是"浪费率 ≥90%"的**比率**判据 ⇒ 那会把"攒得极少"与"囤死"判成同一件事
   *   （`pool-frontier-lib` 的 `isClosedShaped` 注释记录的正是这个病：两种形态被同一根率混掉）。 */
  const beadProf = (typeof chargeProfile === 'function') ? chargeProfile(W, Float64Array.from(finalPv), 'long', 40) : null;
  const expPerGame = beadProf && beadProf.games ? beadProf.expired / beadProf.games : null;
  if (beadProf) console.log('  ⚑ 珠账（与门 bead 同尺：chargeProfile long n=40）：得 ' + beadProf.gained + ' 花 ' + beadProf.spent +
    ' 过期 ' + beadProf.expired + ' ⇒ ' + (expPerGame == null ? '—' : expPerGame.toFixed(1)) + ' 颗/局（线 ≤5）' +
    (beadProf.gained === 0 ? ' ‖ 判：不适用（得珠 0 ⇒ 不走珠经济）' : (expPerGame > 5 ? ' ‖ 判：⛔ 超线' : ' ‖ 判：✔')) +
    ' ‖ 花珠率 ' + (100 * (beadProf.spentRate || 0)).toFixed(1) + '%' +
    ' ‖（镜里自查，只记录：得 ' + beadGot + ' 花 ' + beadSpent + ' 过期 ' + beadExp + (waste == null ? '' : ' ⇒ 浪费率 ' + (100 * waste).toFixed(1) + '%') + '）');
  if (beadProf && beadProf.gained > 0 && expPerGame != null && expPerGame > 5) {
    console.error('⛔ 冒烟红（门 bead 同尺）：过期 ' + expPerGame.toFixed(1) + ' 颗/局 > 5 且得珠 ' + beadProf.gained +
      ' ⇒ 只教会"攒"没教会"用"，**不写产物**（省下后面的考卷腿）。');
    process.exit(14);
  }
}

const packed = P.pack(finalPv);
/* 起点身份入档（11-14 白班 · ZCode）：与 supfit-full.mjs 同一式（11-05 用户令「训练侧也修一下」的契约）——
 *   本路以前整条 META 都不写 ⇒ 谱系图只能按名字猜/画虚线（GD16m 进图时手工补边才修好）。
 *   `hotstartFrom` 记**权重 id（wid）**不记路径（路径会因去重/改名失效）；算不出才退回路径并点名。 */
if (!HF) console.log('⚠ 起点 wid 算不出 ⇒ hotstartFrom 退回路径 ' + UP + '，谱系这一级仍按名字推');
writeFileSync(OUT, 'window.EPIRUS_CHAMPION_3P_META = ' + JSON.stringify({
  ts: new Date().toISOString(), arm: OUT.split(/[\\/]/).pop().replace(/\.(bak|js)$/, ''),
  up: UP, hotstartFrom: HF || UP, seed: SEED, steps: STEPS, lr: LR,
  teacher: TEACHER, objective: OBJ, keySplit: KS, detDose: DET_CURSE_DOSE_RAW,
  teacherConditionalStats: PACK_CONDITIONAL_STATS,
  ...(WIN_KEYS.size ? { winKeys: [...WIN_KEYS].join(','), winAnchorW: WIN_ANCHOR_W } : {}),
}) + ';\n' + 'window.EPIRUS_CHAMPION_3P = ' + JSON.stringify(packed) + ';\n', 'utf8');
writeFileSync(OUT + '.meta.json', JSON.stringify({
  tool: 'supfit-gd', tag: TAG || null, parent: UP, seed: SEED, collectionSeed: COLLECTION_SEED, collectionSalt: COLLECTION_SALT, lr: LR, steps: STEPS, groups: groups.length, trainG: cut, testG: test.length,
  objective: OBJ, dagger: DAG, dagTemp: DAG_TEMP, pool: POOL, shapeBal: SHAPEBAL, rolloutMode: ROLLOUT_MODE, classPow: CLASS_POW, classCap: CLASS_CAP, teacher: TEACHER, keySplit: KS, rareOnly: RARE.length ? RARE.join(",") : null, rareFrac: RARE_FRAC || null,
  teacherConditionalStats: PACK_CONDITIONAL_STATS,
  /* 11-15 白班：训练环境（对手表/桌形）入 meta——环境轮换配方的复现与"1/8 形覆盖"类事故的查账依据 */
  arenaPool: A2_POOL_ARG || null, arenaShapes: A2_SHAPES && A2_SHAPES.length ? arg('arenaShapes', '') || null : null,
  arenaShapeWeights: HAS_SHAPE_WEIGHTS ? A2.shapes.map((s) => ({ shape: s.n + ':' + s.mode, weight: s.weight })) : null,
  /* 11-15 深夜：多教师配方入 meta（此前只记单教师 ⇒ E5c 的分轨配方落不了盘，复现只能考古 FINDING 正文） */
  teacher2: TEACHER2 || null, teacher2frac: TEACHER2 ? TEACHER2_FRAC : null, teacher2keys: T2KEYS.size ? [...T2KEYS].join(',') : null,
  teacher2shapes: T2SHAPES.size ? [...T2SHAPES].join(',') : null,
  teacher3: TEACHER3 || null, teacher3frac: TEACHER3 ? TEACHER3_FRAC : null, teacher3keys: T3KEYS.size ? [...T3KEYS].join(',') : null,
      teacher3shapes: T3SHAPES.size ? [...T3SHAPES].join(',') : null,
  teacher4: TEACHER4 || null, teacher4frac: TEACHER4 ? TEACHER4_FRAC : null, teacher4keys: T4KEYS.size ? [...T4KEYS].join(',') : null,
      teacher4shapes: T4SHAPES.size ? [...T4SHAPES].join(',') : null,
  shapeTeachers: SHAPE_TEACHERS_RAW || null,
  ...(WIN_KEYS.size ? { winKeys: [...WIN_KEYS].join(','), winAnchorW: WIN_ANCHOR_W } : {}),
  playedAgree: { n: PLAY.n, hit: PLAY.hit, stuckCharge: PLAY.stuckCharge, missCharge: PLAY.missCharge, missFire: PLAY.missFire },
  label: LABEL, supfitGd: { objective: OBJ, dagger: DAG, rounds: ROUNDS, roundsMoved: ROUNDS_MOVED, startAgree: base.agree, startLl: base.ll, agree: fin.agree, ll: fin.ll, wAgree: fin.wAgree, nTest: fin.n, nTrain: finTrain.n, testClassNotInTrain: fin.noW || 0, startClassNotInTrain: base.noW || 0,
    studentAgree: finStudent ? finStudent.agree : null, studentN: finStudent ? finStudent.n : 0,
    byKey: Object.keys(fin.byKey).map((k) => ({ key: k, n: fin.byKey[k].n, hit: fin.byKey[k].hit })), verdict },
  container: { v: packed.v != null ? packed.v : null, input: (got.cfg.input || 'v7'), dof: got.cfg.dof, gen: (KS ? 3 : (got.cfg.gen || 2)), keySplit: KS },
  lineage: { parent: UP, gen: packed.dims.gen, recipe: { teacher: TEACHER, objective: (OBJ === 'cand' ? 'weighted candidate log-likelihood log pi(teacher action), class=key#bead (temp=1)' : 'weighted key log-likelihood (temp=1)'), solver: 'Adam+analytic backprop (pg-lib)' + (DAG ? ' + DAgger x' + DAG : '') } },
}, null, 1), 'utf8');
console.log('  产物 → ' + OUT);
