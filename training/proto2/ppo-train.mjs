#!/usr/bin/env node
/* ppo-train.mjs — 2.0 (obs6) 并行 PPO + MLP 价值基线 + 稀缺态锚缓冲强化学习训练器
 *
 * 核心升级（对比 pg-train.mjs 单批纯 REINFORCE）：
 *   1. Clipped PPO 代理目标（多 epoch minibatch 复用 + approx-KL 早停 + 全局梯度裁剪）；
 *   2. 折扣 GAE（γ, λ）+ 仅训练期存在的 MLP 价值评论家 V(hctx‖feat16)（落盘包保持标准 v:92/S1o）；
 *   3. 稀缺状态经验锚缓冲（Anchor Buffer）：保存起点策略在稀有技能窗口的概率分布，防止高频 ji/防
 *      更新冲刷 cand 层导致稀有键崩塌（破除 METHODOLOGY §153 遗忘墙）；
 *   4. 可选 --freezeBaseCand：配合 widen-pack 扩容后冻结原底座 cand 神经元，零损注入新战术容量；
 *   5. 混合自对局历史快照（Self-Play）+ 强池包对手（Pool Opps）+ worker_threads 确定性多核并行。
 */
import { Worker } from 'node:worker_threads';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { rejectUnknownFlags, mulberry32, readChampPool } from '../../tools/audit-lib.mjs';
import { widOf, widOfArr } from '../../champion-map/pack-id.mjs';
import { install as installArch2, readPack2, packCfgExit } from './arch2.mjs';
import { layoutOf, tailOf, tapeForward, tapeBackward, dLogPi, dEntropy, assertObsArch } from './pg-lib.mjs';
import { runSelftest3 } from './selftest3.mjs';
import { printNetworkBanner, requireWidened, requireLiveStart, requirePayoff } from './net-banner.mjs';
import { RULE_VARIANTS, variantSandbox } from './rule-variants.mjs';
import { createRolloutEnv, POOL_OPP_PRESETS } from './ppo-worker.mjs';
import { shapesFromArg } from './roster-lib.mjs';
import { SHAPES as DEFAULT_SHAPES } from './arena2.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
rejectUnknownFlags(argv, [
  'up', 'upstream', 'obs', 'games', 'batch', 'lr', 'seed', 'temp', 'out', 'tag',
  'epochs', 'minibatch', 'clipEps', 'targetKl', 'entW', 'gradClip',
  'gamma', 'gaeLambda', 'criticLr', 'criticHid', 'criticEpochs', 'criticWarmup',
  'anchorBuf', 'anchorKlW', 'klCand', 'freezeBaseCand', 'onlySeg',
  'lamC', 'lamF', 'lamExp', 'penDeadElec', 'dmgW', 'clearW', 'beadSpendW', 'defTax', 'pierceW', 'condW', 'pairW',
  'shapeKey', 'shapeW', 'shapeModes', 'arenaPool', 'arenaShapes', 'wastePen',
  'ecoMix', 'ecoPreset', 'unlock', 'unlockProb', 'payoffW',
  'selfPlayFrac', 'selfPlayEvery', 'poolOppFrac', 'poolOppPaths', 'poolOppPreset', 'workers', 'segEvery', 'snapEvery',
  'tacBias', 'pfsp', 'pfspTeamFrac', 'mother', 'isFix', 'payoffDecay', 'shapeNorm', 'seqOutV2', 'bagFix', 'placeW', 'privCritic', 'defCreditW', 'zeroThreatDefPen', 'quietDefPen', 'tauntRespondW', 'tauntOppProb', 'holoPen', 'minePen', 'ruleVariant', 'allowLegacyWidth', 'allowDeadWidth', 'allowNoPayoff', 'crossFireW',
  'lrDecay', 'wd', 'logitL2', 'minibatchKlStop',
], 'ppo-train');

const arg = (k, d) => { const a = argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };

const UP = String(arg('up', arg('upstream', 'docs/artifacts/PG-DR.bak')));
/* 起点包名（去路径去 .bak）——payoffW 入口闸用它与在册名册对，也打进 banner */
const UP_BASE = UP.replace(/^.*[\\/]/, '').replace(/\.bak$/, '');
const OBS_SPEC = String(arg('obs', '')).trim();
const GAMES = Math.max(48, Number(arg('games', 6000)) || 6000);
const BATCH = Math.max(8, Number(arg('batch', 96)) || 96);
const LR = Number(arg('lr', 3e-4)) || 3e-4;
const SEED = Number(arg('seed', 7)) || 7;
const TEMP = Number(arg('temp', 0.5)) || 0.5;
const OUT = String(arg('out', 'scratch/arms/PPO-s' + SEED + '.bak'));
const TAG = String(arg('tag', ''));

const EPOCHS = Math.max(1, Math.floor(Number(arg('epochs', 3)) || 3));
const MINIBATCH = Math.max(16, Math.floor(Number(arg('minibatch', 256)) || 256));
const CLIP_EPS = Math.max(0.01, Number(arg('clipEps', 0.15)) || 0.15);
const TARGET_KL = Math.max(0, Number(arg('targetKl', 0.03)));
const ENT_W = Math.max(0, Number(arg('entW', 0.005)));
const GRAD_CLIP = Math.max(0.05, Number(arg('gradClip', 1.0)) || 1.0);
const LR_DECAY = String(arg('lrDecay', '0')).trim();   // 0=恒定 LR（默认不变）；cosine=余弦退火至 0.1×LR
if (LR_DECAY !== '0' && LR_DECAY !== 'cosine' && LR_DECAY !== 'linear') { console.error('⛔ --lrDecay 只认 0|cosine|linear'); process.exit(2); }
const WD = Math.max(0, Number(arg('wd', 0)));          // AdamW 解耦权重衰减（缺省 0 = 关）
const LOGIT_L2 = Math.max(0, Number(arg('logitL2', 0)));   // Logit L2 正则 0.5*w*mean(z^2)（缺省 0 = 关，防冷启饱和）
const MINIBATCH_KL_STOP = arg('minibatchKlStop', '0') === '1';   // 1=minibatch 内触发 targetKl 立即早停本批更新

const GAMMA = Math.max(0.5, Math.min(1.0, Number(arg('gamma', 0.96)) || 0.96));
const GAE_LAMBDA = Math.max(0, Math.min(1.0, Number(arg('gaeLambda', 0.95)) || 0.95));
const CRITIC_LR = Number(arg('criticLr', 1e-3)) || 1e-3;
const CRITIC_HID = Math.max(16, Math.floor(Number(arg('criticHid', 64)) || 64));
const CRITIC_EPOCHS = Math.max(1, Math.floor(Number(arg('criticEpochs', 4)) || 4));
const CRITIC_WARMUP = Math.max(0, Math.floor(Number(arg('criticWarmup', 2))));

const ANCHOR_BUF_N = Math.max(0, Math.floor(Number(arg('anchorBuf', 400))));
const ANCHOR_KL_W = Math.max(0, Number(arg('anchorKlW', 0.04)));
const KL_CAND = Math.max(0, Number(arg('klCand', 0.02)));
const FREEZE_BASE_CAND = Math.max(0, Math.floor(Number(arg('freezeBaseCand', 0)) || 0));

const LAMC = Number(arg('lamC', 0)) || 0;
const LAMF = Number(arg('lamF', 0)) || 0;
const LAM_EXP = Math.max(0, Number(arg('lamExp', 0)));
const PEN_DEAD_ELEC = Math.max(0, Number(arg('penDeadElec', 0)));
const DMG_W = Math.max(0, Number(arg('dmgW', 0)));
const CLEAR_W = Math.max(0, Number(arg('clearW', 0)));
const BEAD_SPEND_W = Math.max(0, Number(arg('beadSpendW', 0)));
const DEF_TAX = Math.max(0, Number(arg('defTax', 0)));
/* 12-10 夜新增三根（AGENTS §1 补注解；实现与口径见 docs/research/ANALYSIS-2026-12-10-coldstart-pareto.md）：
 *   pierceW —— 只给"打在防席/反弹席上的穿透伤害"发奖（每点 min(2, 伤害)），用来替代通用 dmgW 调 G5（实测 dmgW 量错了对象）。
 *   condW   —— 条件化奖励：对手上轮是防席 ⇒ 穿透卡那手加分；对手上轮是攻击 ⇒ 反弹/防御加分。默认 0。
 *   pairW   —— 成对反事实 CE：克隆状态只改一个对手的 lastSkill，对反事实态该出的那一手加交叉熵。默认 0。 */
const PIERCE_W = Math.max(0, Number(arg('pierceW', 0)));   // 缺省 0 = 关；>0 才进 allowPosShape 分支
const COND_W = Math.max(0, Number(arg('condW', 0)));       // 缺省 0 = 关；命中数走 batchStat.condHits/condDecs
const PAIR_W = Math.max(0, Number(arg('pairW', 0)));       // 缺省 0 = 关；每决策点多一次反事实前向，成本约 +1 forwardCands
const WASTE_PEN = Math.max(0, Number(arg('wastePen', 0)));

const SHAPE_KEY = String(arg('shapeKey', '') || '').trim();
const SHAPE_W = Number(arg('shapeW', 0)) || 0;
/* `--crossFireW=<w>`（2026-12-08 下午，用户思路"给激光眼一个有利的环境"实测后的配套）：
 *   奖励"我这一手激光眼 void 掉防御之后，同回合队友打进该目标的伤害"。缺省 0 = 关（默认路径逐字不变，§17 同 seed 已证）。
 *   为什么需要：实测把训练桌换成真桌阵容（集火密度 4%→32%）对学出来的东西**没有影响**（E1 与对照 E1c 读数重合），
 *   因为现行奖励只给"我 void 了"与"我自己打出伤害"付账，**集火实现的价值一分不给** ⇒ 环境改了频率、改不了梯度。 */
const CROSS_FIRE_W = Math.max(0, Number(arg('crossFireW', 0)) || 0);
const SHAPE_MODES = String(arg('shapeModes', '') || '').trim();
const ARENA_POOL = String(arg('arenaPool', '') || '').trim();
const ARENA_SHAPES = String(arg('arenaShapes', '') || '').trim();
const ECO_MIX = Math.max(0, Math.min(1, Number(arg('ecoMix', 0)) || 0));
const ECO_PRESET = String(arg('ecoPreset', '')).trim();
const UNLOCK = String(arg('unlock', '') || '').trim();
const UNLOCK_PROB = Math.max(0, Math.min(0.4, Number(arg('unlockProb', 0)) || 0));
const PAYOFF_W = Math.max(0, Number(arg('payoffW', 0)) || 0);

const SELF_PLAY_FRAC = Math.max(0, Math.min(1, Number(arg('selfPlayFrac', 0.25))));
const SELF_PLAY_EVERY = Math.max(96, Math.floor(Number(arg('selfPlayEvery', 600)) || 600));
const POOL_OPP_FRAC = Math.max(0, Math.min(1, Number(arg('poolOppFrac', 0.25))));
const POOL_OPP_PATHS = String(arg('poolOppPaths', '')).split(',').map((s) => s.trim()).filter(Boolean);
/* 2026-12-07：默认池对手从 h24 迁到现役 h64 代表；历史臂用 --poolOppPreset=legacy 逐字复现。
 * `--poolOppPaths` 仍优先于 preset（单包/临时名单）。 */
const POOL_OPP_PRESET = String(arg('poolOppPreset', 'current')).trim() || 'current';
if (!POOL_OPP_PRESETS[POOL_OPP_PRESET]) {
  console.error('⛔ 未知 --poolOppPreset=' + POOL_OPP_PRESET + '（可选：' + Object.keys(POOL_OPP_PRESETS).join(', ') + '）');
  process.exit(2);
}
if (SELF_PLAY_FRAC + POOL_OPP_FRAC > 1.0001) {
  console.error('⛔ --selfPlayFrac + --poolOppFrac 之和不能超过 1');
  process.exit(2);
}

const MAX_WORKERS = Math.max(1, Math.min(12, (os.cpus() || []).length - 2 || 4));
const WORKERS = Math.max(1, Math.min(MAX_WORKERS, Math.floor(Number(arg('workers', 1)) || 1)));
const SEG_EVERY = Math.max(0, Number(arg('segEvery', arg('snapEvery', 0))) || 0);
const TAC_BIAS = arg('tacBias', '0') === '1';
const RULE_VARIANT = String(arg('ruleVariant', 'V0')).trim() || 'V0';
const PFSP = arg('pfsp', '0') === '1';
const PFSP_TEAM_FRAC = Math.max(0, Math.min(1, Number(arg('pfspTeamFrac', 0)) || 0));
const MOTHER = String(arg('mother', '') || '').trim();
const IS_FIX = arg('isFix', '0') === '1';
const PAYOFF_DECAY = arg('payoffDecay', '0') === '1';
const SHAPE_NORM_RAW = String(arg('shapeNorm', '0')).trim();
if (SHAPE_NORM_RAW !== '0' && SHAPE_NORM_RAW !== '1' && SHAPE_NORM_RAW !== 'bucket') {
  console.error('⛔ --shapeNorm 只认 0|1|bucket（收到 ' + SHAPE_NORM_RAW + '）');
  process.exit(2);
}
const SHAPE_NORM = SHAPE_NORM_RAW === '1' || SHAPE_NORM_RAW === 'bucket';
const SHAPE_NORM_BUCKET = SHAPE_NORM_RAW === 'bucket';
const SEQ_OUT_V2 = arg('seqOutV2', '0') === '1';
const BAG_FIX = arg('bagFix', '0') === '1';
const PLACE_W = Number(arg('placeW', 0));
if (!Number.isFinite(PLACE_W) || PLACE_W < 0 || PLACE_W > 1) { console.error('⛔ --placeW 需在 0..1'); process.exit(2); }
const PRIV_CRITIC = arg('privCritic', '0') === '1';
const DEF_CREDIT_W = Math.max(0, Number(arg('defCreditW', 0)));
if (!Number.isFinite(DEF_CREDIT_W)) { console.error('⛔ --defCreditW 非有限'); process.exit(2); }
const ZERO_THREAT_DEF_PEN = Math.max(0, Number(arg('zeroThreatDefPen', 0)));
if (!Number.isFinite(ZERO_THREAT_DEF_PEN)) { console.error('⛔ --zeroThreatDefPen 非有限'); process.exit(2); }
/* 2027-01-02 Route A：静局空防压制（治 R2 扎堆空反弹并拉升条件换招）+ 挑衅应答塑形与对手挑衅造幕面；缺省 0 逐位不变 */
const QUIET_DEF_PEN = Math.max(0, Number(arg('quietDefPen', 0)));       // 可观威胁 incoming=0 且未挡下任何攻击的纯防/反弹罚分；0=关
if (!Number.isFinite(QUIET_DEF_PEN)) { console.error('⛔ --quietDefPen 非有限'); process.exit(2); }
const TAUNT_RESPOND_W = Math.max(0, Number(arg('tauntRespondW', 0)));   // 被挑衅且有合法攻击挑衅者候选时，合规奖/违约罚 + 轻量目标引导；0=关
if (!Number.isFinite(TAUNT_RESPOND_W)) { console.error('⛔ --tauntRespondW 非有限'); process.exit(2); }
const TAUNT_OPP_PROB = Math.max(0, Math.min(0.5, Number(arg('tauntOppProb', 0))));   // 训练对手在合法窗口向受训席出【挑衅】的概率（造幕面）；0=关
if (!Number.isFinite(TAUNT_OPP_PROB)) { console.error('⛔ --tauntOppProb 非有限'); process.exit(2); }
/* 2026-12-15 技能提效（PLAN-2026-12-15-percast-followup）：全息屏障条件惩罚 + 地雷自覆盖/过期惩罚，缺省 0 关 */
const HOLO_PEN = Math.max(0, Number(arg('holoPen', 0)));   // 全息屏障"白送普通目标"那一下扣多少；0=关，在用剂量 0.28–0.40
if (!Number.isFinite(HOLO_PEN)) { console.error('⛔ --holoPen 非有限'); process.exit(2); }
const MINE_PEN = Math.max(0, Number(arg('minePen', 0)));   // 己方已武装地雷自覆盖全罚；过期只在埋设后 3 回合窗口内无可引爆 incoming、且 alive>=4 时按 0.75 扣（小桌只记账，避免与 alive>=4 回报地板双重压制）；0=关
if (!Number.isFinite(MINE_PEN)) { console.error('⛔ --minePen 非有限'); process.exit(2); }
if (UNLOCK_PROB > 0 && !IS_FIX) {
  console.warn('  ⚠ unlockProb=' + UNLOCK_PROB + ' 但未传 --isFix=1（unlock 下仍按原策略重要性采样缺省；建议加 --isFix=1 纠偏 off-policy 偏差）');
}
if (!RULE_VARIANTS[RULE_VARIANT]) {
  console.error('⛔ 未知 --ruleVariant=' + RULE_VARIANT + '（可选：' + Object.keys(RULE_VARIANTS).join(',') + '）');
  process.exit(2);
}

/* ---- 1. 装载起点并运行梯度预检 ---- */
const raw = readPack2(UP);
const got = packCfgExit(raw, UP);
assertObsArch(got.cfg, OBS_SPEC, 'ppo-train', UP);
const W = variantSandbox(RULE_VARIANT);
const seqOutV2Cfg = (SEQ_OUT_V2 || Number(got.cfg.seqOutV2 || 0) > 0) ? { seqOutV2: 1 } : {};
const bagFixCfg = (BAG_FIX || Number(got.cfg.bagFix || 0) > 0) ? { bagFix: 1 } : {};
installArch2(W, Object.assign({ mutMode: 'seg' }, got.cfg, TAC_BIAS ? { tacBias: 1 } : {}, seqOutV2Cfg, bagFixCfg));
const P = W.EpirusPolicy, R = W.EpirusRules;
const needTacUpgrade = TAC_BIAS && !got.cfg.tacBias;
const unpackSrc = needTacUpgrade
  ? Object.assign({}, raw, {
      dims: Object.assign({}, raw.dims || {}, { tacBias: 1 }),
      a: Array.isArray(raw.a) ? raw.a.concat(new Array(R.skills.length * 6).fill(0)) : raw.a,
    })
  : raw;
if (needTacUpgrade) delete unpackSrc.layout;
const unpacked = P.unpack(unpackSrc, true);
if (!unpacked) { console.error('⛔ 起点读不出：' + UP); process.exit(2); }
printNetworkBanner({ tool: 'ppo-train', source: UP, input: got.cfg.input || '?', hid2: got.cfg.hid2 || 24, params: P.paramCount(), modeBias: !!got.cfg.modeBias, tacBias: !!got.cfg.tacBias, willAddTacBias: needTacUpgrade, canAddTacBias: true });
{ const we = requireWidened({ source: UP, hid2: got.cfg.hid2 }, argv); if (we) process.exit(we); }
{ const wd = requireLiveStart({ source: UP }, argv); if (wd) process.exit(wd); }
/* 12-05 第 ③ 条闸的输入：起点是否**就是在册池成员**。按 wid 认（改名、换路径也认得），按 id 兜底；
 * 另外追一跳 `hotstartFrom`——`widen-pack` 会把源包 wid 写进产物 META，所以"在册成员的扩容副本"也算在册（同一策略，只是加宽）。
 * 名册读不到就响亮退出——静默当成"不在册"等于把闸拆了。 */
let UP_IN_POOL = false;
{
  const pool = readChampPool();
  const upWid = widOfArr(raw.a);
  let srcId = '';
  try {
    const mm = /EPIRUS_CHAMPION_3P_META = (\{[^\n]*\});/.exec(readFileSync(UP, 'utf8'));
    if (mm) srcId = String(JSON.parse(mm[1]).hotstartFrom || '');
  } catch (e) { srcId = ''; }
  const srcBase = srcId.replace(/^.*[\\/]/, '').replace(/\.bak$/, '');
  const hit = pool.find((m) => (m.wid && (m.wid === upWid || m.wid === srcId)) || m.id === UP_BASE || (srcBase && m.id === srcBase));
  UP_IN_POOL = !!hit;
  if (hit) console.log('  · 起点 ' + UP_BASE + '（wid ' + upWid + (srcId && hit.wid === srcId ? ' ‖ 扩容自 ' + hit.id : '') + '）= 在册池成员（' + hit.tier + '）⇒ payoffW 入口闸生效，依据见 net-banner 第 ③ 条。');
}
/* G0-3（12-04）：解锁了键却不给回合内归因 = 结构性空转，入口响亮拒绝（依据见 net-banner 的注释） */
{ const pe = requirePayoff({ up: UP, upInPool: UP_IN_POOL, unlock: UNLOCK, unlockProb: UNLOCK_PROB, payoffW: PAYOFF_W, shapeKey: SHAPE_KEY }, argv); if (pe) process.exit(pe); }

const pv = Float64Array.from(unpacked);
const pv0 = Float64Array.from(pv);
let pvMother = null;
if (MOTHER) {
  const mRaw = readPack2(MOTHER);
  pvMother = P.unpack(mRaw, true);
  if (!pvMother || pvMother.length !== pv.length) {
    console.error('⛔ --mother 解不出或维度不符：' + MOTHER);
    process.exit(2);
  }
}
const pvAnchor = pvMother ? Float64Array.from(pvMother) : pv0;
const ly = layoutOf(P);
if (ly.L.tinterK > 0 || ly.L.interK > 0) { console.error('⛔ interK/tinterK>0 ⇒ pg-lib 拒跑'); process.exit(2); }
const preflight = runSelftest3(W, P, pv, UP);
if (preflight) { console.error('⛔ 上游梯度预检未过 ⇒ ppo-train 不启动'); process.exit(preflight); }

if (FREEZE_BASE_CAND > ly.hid2) {
  console.error('⛔ --freezeBaseCand (' + FREEZE_BASE_CAND + ') 大于模型 hid2 (' + ly.hid2 + ')');
  process.exit(2);
}
const ONLY_SEG_RAW = String(arg('onlySeg', '') || '').trim();
const ONLY_SEG = ONLY_SEG_RAW ? ONLY_SEG_RAW.split(',').map((s) => s.trim()).filter(Boolean) : [];
let segMask = null;
if (ONLY_SEG.length || FREEZE_BASE_CAND > 0) {
  segMask = new Uint8Array(pv.length);
  if (ONLY_SEG.length) {
    const knownSegs = new Set(ly.L.seg.map((s) => s.name));
    for (const name of ONLY_SEG) {
      if (!knownSegs.has(name)) { console.error('⛔ --onlySeg 含未知段 "' + name + '"'); process.exit(2); }
    }
    for (const s of ly.L.seg) if (ONLY_SEG.indexOf(s.name) >= 0) for (let i = s.off; i < s.off + s.len; i++) segMask[i] = 1;
  } else {
    segMask.fill(1);
  }
  if (FREEZE_BASE_CAND > 0) {
    const candSeg = ly.L.seg.find((s) => s.name === 'cand');
    const headSeg = ly.L.seg.find((s) => s.name === 'policyHead');
    for (let j = 0; j < FREEZE_BASE_CAND; j++) {
      const wBase = candSeg.off + j * ly.candIn;
      for (let c = 0; c < ly.candIn; c++) segMask[wBase + c] = 0;
      segMask[candSeg.off + ly.hid2 * ly.candIn + j] = 0;
      segMask[headSeg.off + j] = 0;
    }
  }
}

/* ---- 2. MLP 价值评论家（48 → criticHid → criticHid/2 → 1；不进产物） ---- */
class MlpCritic {
  constructor(inDim, h1, h2, seed) {
    this.inDim = inDim; this.h1 = h1; this.h2 = h2;
    this.n = h1 * inDim + h1 + h2 * h1 + h2 + h2 + 1;
    this.w = new Float64Array(this.n);
    this.m = new Float64Array(this.n);
    this.v = new Float64Array(this.n);
    this.t = 0;
    const rng = mulberry32(seed >>> 0);
    const gauss = () => { let u = 0, v2 = 0; while (u === 0) u = rng(); while (v2 === 0) v2 = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v2); };
    this.oW1 = 0; this.ob1 = h1 * inDim;
    this.oW2 = this.ob1 + h1; this.ob2 = this.oW2 + h2 * h1;
    this.oW3 = this.ob2 + h2; this.ob3 = this.oW3 + h2;
    const s1 = Math.sqrt(2 / inDim), s2 = Math.sqrt(2 / h1);
    for (let i = 0; i < h1 * inDim; i++) this.w[this.oW1 + i] = gauss() * s1;
    for (let i = 0; i < h2 * h1; i++) this.w[this.oW2 + i] = gauss() * s2;
  }
  predict(x) {
    const { inDim, h1, h2, w, oW1, ob1, oW2, ob2, oW3, ob3 } = this;
    const a1 = new Float64Array(h1);
    for (let j = 0; j < h1; j++) {
      let s = w[ob1 + j];
      const base = oW1 + j * inDim;
      for (let i = 0; i < inDim; i++) s += w[base + i] * x[i];
      a1[j] = s > 0 ? s : 0;
    }
    const a2 = new Float64Array(h2);
    for (let j = 0; j < h2; j++) {
      let s = w[ob2 + j];
      const base = oW2 + j * h1;
      for (let i = 0; i < h1; i++) s += w[base + i] * a1[i];
      a2[j] = s > 0 ? s : 0;
    }
    let out = w[ob3];
    for (let j = 0; j < h2; j++) out += w[oW3 + j] * a2[j];
    return { v: out, a1, a2 };
  }
  trainEpoch(xs, targets, mbSize, lr, rng) {
    const N = xs.length;
    if (!N) return 0;
    const order = Array.from({ length: N }, (_, i) => i);
    for (let i = N - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = order[i]; order[i] = order[j]; order[j] = tmp;
    }
    let lossSum = 0;
    const { inDim, h1, h2, w, oW1, ob1, oW2, ob2, oW3, ob3 } = this;
    for (let s0 = 0; s0 < N; s0 += mbSize) {
      const s1 = Math.min(N, s0 + mbSize);
      const grad = new Float64Array(this.n);
      for (let k = s0; k < s1; k++) {
        const idx = order[k];
        const x = xs[idx], y = targets[idx];
        const fw = this.predict(x);
        const err = fw.v - y;
        const ae = Math.abs(err);
        lossSum += ae <= 1 ? 0.5 * err * err : (ae - 0.5);
        const dOut = ae <= 1 ? err : (err > 0 ? 1 : -1);
        grad[ob3] += dOut;
        const da2 = new Float64Array(h2);
        for (let j = 0; j < h2; j++) {
          grad[oW3 + j] += dOut * fw.a2[j];
          if (fw.a2[j] > 0) da2[j] = dOut * w[oW3 + j];
        }
        const da1 = new Float64Array(h1);
        for (let j = 0; j < h2; j++) {
          const d = da2[j]; if (!d) continue;
          grad[ob2 + j] += d;
          const base = oW2 + j * h1;
          for (let i = 0; i < h1; i++) {
            grad[base + i] += d * fw.a1[i];
            if (fw.a1[i] > 0) da1[i] += d * w[base + i];
          }
        }
        for (let j = 0; j < h1; j++) {
          const d = da1[j]; if (!d) continue;
          grad[ob1 + j] += d;
          const base = oW1 + j * inDim;
          for (let i = 0; i < inDim; i++) grad[base + i] += d * x[i];
        }
      }
      const invN = 1 / (s1 - s0);
      this.t++;
      const b1c = 1 - Math.pow(0.9, this.t), b2c = 1 - Math.pow(0.999, this.t);
      for (let d = 0; d < this.n; d++) {
        const gg = grad[d] * invN;
        this.m[d] = 0.9 * this.m[d] + 0.1 * gg;
        this.v[d] = 0.999 * this.v[d] + 0.001 * gg * gg;
        w[d] -= lr * ((this.m[d] / b1c) / (Math.sqrt(this.v[d] / b2c) + 1e-8));
      }
    }
    return lossSum / N;
  }
}

/* ---- 3. 环境 / 并行 Worker 初始化 ---- */
const envOpts = {
  cfg: Object.assign({}, got.cfg, TAC_BIAS ? { tacBias: 1 } : {}, seqOutV2Cfg, bagFixCfg),
  tacBias: TAC_BIAS,
  pfsp: PFSP,
  pfspTeamFrac: PFSP_TEAM_FRAC,
  mother: MOTHER,
  isFix: IS_FIX,
  payoffDecay: PAYOFF_DECAY,
  shapeNorm: SHAPE_NORM_BUCKET ? 'bucket' : SHAPE_NORM,
  seqOutV2: SEQ_OUT_V2 ? 1 : (Number(got.cfg.seqOutV2 || 0) > 0 ? 1 : 0),
  bagFix: BAG_FIX ? 1 : (Number(got.cfg.bagFix || 0) > 0 ? 1 : 0),
  placeW: PLACE_W,
  privCritic: PRIV_CRITIC,
  defCreditW: DEF_CREDIT_W,
  zeroThreatDefPen: ZERO_THREAT_DEF_PEN,
  quietDefPen: QUIET_DEF_PEN,
  tauntRespondW: TAUNT_RESPOND_W,
  tauntOppProb: TAUNT_OPP_PROB,
  holoPen: HOLO_PEN,
  minePen: MINE_PEN,
  lrDecay: LR_DECAY,
  wd: WD,
  logitL2: LOGIT_L2,
  minibatchKlStop: MINIBATCH_KL_STOP,
  ruleVariant: RULE_VARIANT,
  arenaPool: ARENA_POOL,
  arenaShapes: ARENA_SHAPES,
  lamC: LAMC, lamF: LAMF, lamExp: LAM_EXP, penDeadElec: PEN_DEAD_ELEC,
  dmgW: DMG_W, clearW: CLEAR_W, beadSpendW: BEAD_SPEND_W, defTax: DEF_TAX, pierceW: PIERCE_W, condW: COND_W, pairW: PAIR_W, wastePen: WASTE_PEN,
  shapeKey: SHAPE_KEY, shapeW: SHAPE_W, shapeModes: SHAPE_MODES, crossFireW: CROSS_FIRE_W,
  ecoMix: ECO_MIX, ecoPreset: ECO_PRESET, unlock: UNLOCK, unlockProb: UNLOCK_PROB, payoffW: PAYOFF_W,
  poolOppFrac: POOL_OPP_FRAC, poolOppPaths: POOL_OPP_PATHS, poolOppPreset: POOL_OPP_PRESET,
  pv0: Array.from(pvAnchor),
  klCand: KL_CAND,
};
const mainEnv = createRolloutEnv(envOpts);

/* ---- 3b. 落盘配置快照的**唯一来源**（G0-1 / G0-2 / G0-4，2026-12-04）----
 * 病（HANDOFF-2026-12-04 复盘核出来的，比经验总结说的更严重）：`.bak` 的 META 与 `.bak.meta.json`
 * 是**手抄的第二遍**，恰好漏掉归因需要的 `arenaShapes` / `shapeKey` / `dmgW` / `clearW` / `defTax` / `ecoPreset`，
 * 而 `payoffW: PAYOFF_W || undefined` 让"传了 0""没传""老版本压根不记"三种情况在 JSON 里长得一模一样
 * （`JSON.stringify` 直接丢掉值为 `undefined` 的键）⇒ "默认桌形把 5P 洗掉了"这类归因**无法从产物本身复核**，
 * 只能靠人回忆 —— 与 `state.js` 的 `drainHpMax`、`resolve.js` 的 `maxRounds` 同一族 `||` 病，长在记录层。
 * ⇒ 两处落盘都从 `envOpts` 派生；`undefined` 显式写成 `null`（键必须在，0 必须还是 0）。
 * ⚠ 不含 `pv0`（那是权重不是配置）与 `cfg`（网络布局，`.meta.json` 的 `container` 已单列）。 */
const SNAP_KEYS = ['tacBias', 'pfsp', 'pfspTeamFrac', 'mother', 'isFix', 'payoffDecay', 'shapeNorm', 'seqOutV2', 'bagFix', 'placeW', 'privCritic', 'defCreditW', 'zeroThreatDefPen', 'quietDefPen', 'tauntRespondW', 'tauntOppProb', 'holoPen', 'minePen', 'ruleVariant', 'arenaPool', 'arenaShapes',
  'lamC', 'lamF', 'lamExp', 'penDeadElec',
  'dmgW', 'clearW', 'beadSpendW', 'defTax', 'pierceW', 'condW', 'pairW', 'wastePen',
  'shapeKey', 'shapeW', 'shapeModes', 'crossFireW',
  'ecoMix', 'ecoPreset', 'unlock', 'unlockProb', 'payoffW',
  'poolOppFrac', 'poolOppPaths', 'poolOppPreset', 'klCand',
  'lrDecay', 'wd', 'logitL2', 'minibatchKlStop'];
function trainConfig() {
  const o = {};
  for (const k of SNAP_KEYS) o[k] = envOpts[k] === undefined ? null : envOpts[k];
  /* G0-4：把**解析后的实际桌形与占比**一起落盘。空串 = 吃 arena2 默认 11 格（12-04 起 2P@3 ⇒ 2P 占 38.5% 槽），
   * 光记"没传 --arenaShapes"读不出它到底在哪个分布上训的。 */
  const resolved = ARENA_SHAPES
    ? shapesFromArg(ARENA_SHAPES, 'ppo-train')
    : DEFAULT_SHAPES.map((s) => ({ n: s.n, mode: s.mode, regen: null, weight: s.weight || 1 }));
  const slots = resolved.reduce((a, s) => a + (s.weight || 1), 0);
  const byN = {};
  for (const s of resolved) byN[s.n] = (byN[s.n] || 0) + (s.weight || 1);
  o.arenaShapesResolved = resolved.map((s) => s.n + ':' + s.mode + (s.regen == null ? '' : ':r' + s.regen) + '@' + (s.weight || 1));
  o.arenaSlots = slots;
  o.arenaShare = Object.keys(byN).map(Number).sort((a, b) => a - b)
    .reduce((m, k) => { m['n' + k] = +(100 * byN[k] / slots).toFixed(1); return m; }, {});
  return o;
}
const TRAIN_CONFIG = trainConfig();
const workerPool = [];
if (WORKERS > 1) {
  const workerPath = resolve(HERE, 'ppo-worker.mjs');
  for (let i = 0; i < WORKERS; i++) {
    workerPool.push(new Worker(workerPath, { workerData: envOpts }));
  }
}

let rpcSeq = 1;
function workerCall(w, payload) {
  const id = rpcSeq++;
  return new Promise((res, rej) => {
    const onMsg = (m) => { if (m && m.id === id) { w.off('message', onMsg); w.off('error', onErr); res(m.res); } };
    const onErr = (err) => { w.off('message', onMsg); w.off('error', onErr); rej(err); };
    w.on('message', onMsg);
    w.on('error', onErr);
    w.postMessage(Object.assign({ id }, payload));
  });
}

function dispatchRollout(pvBuf, spPacks, startSeq, count, extra) {
  const pfspW2p = extra ? extra.pfspW2p : null;
  const pfspWN = extra ? extra.pfspWN : null;
  const payoffMult = extra ? extra.payoffMult : null;
  if (WORKERS <= 1) {
    return Promise.resolve([mainEnv.runBatch({ pv: pvBuf, spPacks, spFrac: SELF_PLAY_FRAC, poolFrac: POOL_OPP_FRAC, pfspW2p, pfspWN, payoffMult, startSeq, count, temp: TEMP, condW: COND_W, pairW: PAIR_W, seed: SEED })]);
  }
  const per = Math.floor(count / WORKERS);
  const rem = count % WORKERS;
  const jobs = [];
  let off = 0;
  for (let wi = 0; wi < WORKERS; wi++) {
    const cnt = per + (wi < rem ? 1 : 0);
    if (cnt <= 0) continue;
    const seq0 = startSeq + off;
    off += cnt;
    jobs.push(workerCall(workerPool[wi], { cmd: 'rollout', pv: pvBuf, spPacks, spFrac: SELF_PLAY_FRAC, poolFrac: POOL_OPP_FRAC, pfspW2p, pfspWN, payoffMult, startSeq: seq0, count: cnt, temp: TEMP, seed: SEED }));
  }
  return Promise.all(jobs);
}

function dispatchGrad(pvBuf, mbItems, mbAnchors, anchorScale) {
  if (WORKERS <= 1 || mbItems.length < WORKERS * 8) {
    return Promise.resolve([mainEnv.computeGradShard({ pv: pvBuf, items: mbItems, anchors: mbAnchors, temp: TEMP, clipEps: CLIP_EPS, entW: ENT_W, klCand: KL_CAND, condW: COND_W, pairW: PAIR_W, tauntRespondW: TAUNT_RESPOND_W, quietDefPen: QUIET_DEF_PEN, logitL2: LOGIT_L2, anchorScale })]);
  }
  const perI = Math.floor(mbItems.length / WORKERS), remI = mbItems.length % WORKERS;
  const perA = Math.floor(mbAnchors.length / WORKERS), remA = mbAnchors.length % WORKERS;
  const jobs = [];
  let offI = 0, offA = 0;
  for (let wi = 0; wi < WORKERS; wi++) {
    const cI = perI + (wi < remI ? 1 : 0);
    const cA = perA + (wi < remA ? 1 : 0);
    if (cI <= 0 && cA <= 0) continue;
    const subI = mbItems.slice(offI, offI + cI); offI += cI;
    const subA = mbAnchors.slice(offA, offA + cA); offA += cA;
    jobs.push(workerCall(workerPool[wi], { cmd: 'grad', pv: pvBuf, items: subI, anchors: subA, temp: TEMP, clipEps: CLIP_EPS, entW: ENT_W, klCand: KL_CAND, condW: COND_W, pairW: PAIR_W, tauntRespondW: TAUNT_RESPOND_W, quietDefPen: QUIET_DEF_PEN, logitL2: LOGIT_L2, anchorScale }));
  }
  return Promise.all(jobs);
}

/* ---- 4. 稀缺状态经验锚缓冲（Anchor Buffer）采集 ---- */
function buildAnchorBuffer() {
  if (ANCHOR_BUF_N <= 0 || ANCHOR_KL_W <= 0) return [];
  const RARE_KEYS = [
    R.SK.LASER_EYE, R.SK.PROTO, R.SK.CANNON, R.SK.FIRESTORM, 'charge#boom',
    R.SK.RAILGUN, R.SK.TANK, R.SK.MINE, R.SK.ROD, R.SK.TAUNT, R.SK.PURIFY,
    ...(HOLO_PEN > 0 ? [] : [R.SK.HOLO]), R.SK.TRANSFER, R.SK.MIRROR, R.SK.DUAL_GUN, R.SK.DRAIN,
    R.SK.JINSHIELD, R.SK.ARMOR, R.SK.SHIFT, R.SK.SNIPE,
  ];
  const perKeyCap = Math.max(8, Math.floor(ANCHOR_BUF_N / 12));
  const genCap = Math.floor(ANCHOR_BUF_N * 0.25);
  const keyHits = {};
  let genCount = 0;
  const buf = [];
  const A2 = mainEnv.A2;
  const maxProbeGames = Math.max(400, ANCHOR_BUF_N * 4);
  const ancRng = mulberry32((SEED * 31337 + 19) >>> 0);

  for (let g = 0; g < maxProbeGames && buf.length < ANCHOR_BUF_N; g++) {
    const slot = A2.loopShapes[g % A2.loopShapes.length];
    const seat = g % slot.n;
    const captured = [];
    const probeSel = (state, pid, legal) => {
      const cands = mainEnv.W.EpirusPolicy.candidatesFor(state, pid, mainEnv.W.EpirusTrainer.econBase(state, pid, legal), { lockTarget: false }) || [];
      if (!cands.length) return { key: R.SK.JI };
      const pushed = mainEnv.W.EpirusTrainer.bigTPushPick ? mainEnv.W.EpirusTrainer.bigTPushPick(state, pid, cands) : null;
      if (pushed) return { key: pushed.key, target: pushed.target ?? null, target2: pushed.target2 ?? null, bead: pushed.bead || null };
      if (cands.length >= 2 && pid === seat) {
        const fr = mainEnv.W.EpirusPolicy.forwardCands(state, pid, cands, pvAnchor, { temp: 0.35, wantTape: 1 });
        const t0 = tailOf(fr.logits, fr.tape.keys, TEMP);
        let bestRare = null, bestProb = 0;
        for (const rk of RARE_KEYS) {
          const pk = t0.kProb[rk] || 0;
          if (pk >= 0.04 && pk > bestProb && (keyHits[rk] || 0) < perKeyCap) {
            bestProb = pk; bestRare = rk;
          }
        }
        if (bestRare) {
          keyHits[bestRare] = (keyHits[bestRare] || 0) + 1;
          captured.push({ tape: fr.tape, probs0: Float64Array.from(t0.probs), tag: bestRare });
        } else if (genCount < genCap && ancRng() < 0.08 &&
                   !(QUIET_DEF_PEN > 0 && state.round === 2) &&
                   !(TAUNT_RESPOND_W > 0 && state.p && state.p[pid] && state.p[pid].tauntActive)) {
          genCount++;
          captured.push({ tape: fr.tape, probs0: Float64Array.from(t0.probs), tag: 'gen' });
        }
        const r = ancRng();
        let acc = 0, idx = fr.probs.length - 1;
        for (let i = 0; i < fr.probs.length; i++) { acc += fr.probs[i]; if (r < acc) { idx = i; break; } }
        const c = cands[idx];
        return { key: c.key, target: c.target == null ? null : c.target, target2: c.target2 == null ? null : c.target2, bead: c.bead || null };
      }
      return mainEnv.W.EpirusTrainer.policyChooserN(pvAnchor, 0.35)(state, pid, legal);
    };
    A2.playOne(probeSel, slot.idx, 500000 + g, 101);
    for (const item of captured) if (buf.length < ANCHOR_BUF_N) buf.push(item);
  }
  const topTags = Object.entries(keyHits).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => k + ':' + v).join(',');
  console.log('  ⚑ AnchorBuf: ' + buf.length + ' 态（一般 ' + genCount + ' ‖ 稀缺分布 ' + (topTags || '无') + '）');
  return buf;
}

const anchorBuf = buildAnchorBuffer();

/* ---- 5. 主训练循环 ---- */
const t0 = Date.now();
const DIM = pv.length;
const adam = { m: new Float64Array(DIM), v: new Float64Array(DIM), t: 0 };
const CRITIC_PRIV_DIM = PRIV_CRITIC ? 18 : 0;
const critic = new MlpCritic(ly.hid + 16 + CRITIC_PRIV_DIM, CRITIC_HID, Math.max(16, Math.floor(CRITIC_HID / 2)), (SEED * 9973 + 17) >>> 0);
const mbRng = mulberry32((SEED * 65537 + 11) >>> 0);

const spRing = pvMother ? [Float64Array.from(pvMother), Float64Array.from(pv0)] : [Float64Array.from(pv0)];
let lastSpAt = 0;
const pfspWr2p = Object.fromEntries((mainEnv.pfspNames2p || []).map((nm) => [nm, 0.5]));
const pfspWrN = Object.fromEntries((mainEnv.pfspNamesN || []).map((nm) => [nm, 0.5]));
const weightsFromWr = (names, wrMap) => names.map((nm) => 0.05 + Math.pow(Math.max(0, 1 - (wrMap[nm] ?? 0.5)), 2));

let HF = '';
try { HF = widOf(readFileSync(UP, 'utf8')) || ''; } catch (e) { HF = ''; }
function savePack(to, curGames) {
  mkdirSync(dirname(to), { recursive: true });
  const meta = Object.assign({
    ts: new Date().toISOString(), arm: to.split(/[\\/]/).pop().replace(/\.(bak|js)$/, ''),
    up: UP, hotstartFrom: HF || UP, solver: 'PPO+GAE+MLP-Critic+AnchorBuf',
    seed: SEED, games: curGames, batch: BATCH, lr: LR, temp: TEMP,
    epochs: EPOCHS, minibatch: MINIBATCH, clipEps: CLIP_EPS, targetKl: TARGET_KL,
    entW: ENT_W, gamma: GAMMA, gaeLambda: GAE_LAMBDA, anchorBuf: anchorBuf.length, anchorKlW: ANCHOR_KL_W,
    freezeBaseCand: FREEZE_BASE_CAND, selfPlayFrac: SELF_PLAY_FRAC,
    configSource: 'trainConfig()/envOpts (v2.2.7 G0-1)',
  }, TRAIN_CONFIG);
  writeFileSync(to, 'window.EPIRUS_CHAMPION_3P_META = ' + JSON.stringify(meta) + ';\n' +
    'window.EPIRUS_CHAMPION_3P = ' + JSON.stringify(P.pack(pv)) + ';\n', 'utf8');
}

console.log('# ppo-train ‖ 起点 ' + UP.replace(/^.*[\\/]/, '') + ' ‖ params=' + DIM + ' (hid2=' + ly.hid2 + ')' +
  ' ‖ workers=' + WORKERS + ' ‖ 局=' + GAMES + ' ‖ 批=' + BATCH + ' ‖ epochs=' + EPOCHS + ' ‖ clip=' + CLIP_EPS +
  ' ‖ γ=' + GAMMA + ' λ=' + GAE_LAMBDA + ' ‖ anchor=' + anchorBuf.length + '@' + ANCHOR_KL_W +
  ' ‖ sp=' + SELF_PLAY_FRAC + ' pool=' + POOL_OPP_FRAC +
  (ECO_MIX > 0 ? ' eco=' + ECO_MIX : '') +
  (UNLOCK ? ' unlock=' + UNLOCK + '@' + UNLOCK_PROB + '（语义 = 只在探索期强制留这一手的概率，**不改变收敛后的策略**：C1 实证 armor 归因 49 次 → 评估 0 格）' : '') +
  (PAYOFF_W > 0 ? ' payoff=' + PAYOFF_W : ' payoff=0') +
  (SHAPE_KEY ? ' shapeKey=' + SHAPE_KEY : '') +
  ' ‖ 桌形=' + (ARENA_SHAPES || '默认(arena2.SHAPES)') + ' ⇒ ' +
  TRAIN_CONFIG.arenaShapesResolved.join(',') + ' [' + Object.keys(TRAIN_CONFIG.arenaShare).map((k) => k + ' ' + TRAIN_CONFIG.arenaShare[k] + '%').join(' ') + ']#' +
  TRAIN_CONFIG.arenaSlots +
  ' ‖ dmg=' + DMG_W + ' clear=' + CLEAR_W + ' defTax=' + DEF_TAX +
  (WASTE_PEN > 0 ? ' wastePen=' + WASTE_PEN : '') +
  ' ‖ freezeCand=' + FREEZE_BASE_CAND +
  (RULE_VARIANT !== 'V0' ? ' ‖ rule=' + RULE_VARIANT : '') +
  (PFSP ? ' ‖ pfsp=1' + (PFSP_TEAM_FRAC > 0 ? '(齐刷 ' + PFSP_TEAM_FRAC + ')' : '') : '') + (MOTHER ? ' ‖ mother=' + MOTHER.replace(/^.*[\\/]/, '') : '') +
  (IS_FIX ? ' ‖ isFix=1' : '') + (PAYOFF_DECAY ? ' ‖ payoffDecay=1' : '') + (SHAPE_NORM ? ' ‖ shapeNorm=' + SHAPE_NORM_RAW : '') +
  (PLACE_W > 0 ? ' ‖ placeW=' + PLACE_W : '') + (PRIV_CRITIC ? ' ‖ privCritic=1' : '') +
  (DEF_CREDIT_W > 0 ? ' ‖ defCredit=' + DEF_CREDIT_W : '') + (ZERO_THREAT_DEF_PEN > 0 ? ' ‖ zeroThreatPen=' + ZERO_THREAT_DEF_PEN : '') +
  (QUIET_DEF_PEN > 0 ? ' ‖ quietDefPen=' + QUIET_DEF_PEN : '') +
  (TAUNT_RESPOND_W > 0 || TAUNT_OPP_PROB > 0 ? ' ‖ tauntResp=' + TAUNT_RESPOND_W + '/opp=' + TAUNT_OPP_PROB : '') +
  (HOLO_PEN > 0 ? ' ‖ holoPen=' + HOLO_PEN : '') + (MINE_PEN > 0 ? ' ‖ minePen=' + MINE_PEN : '') +
  (TRAIN_CONFIG.seqOutV2 ? ' ‖ seqOutV2=1' : ' ‖ ⚠ seqOutV2=0') +
  (TRAIN_CONFIG.bagFix ? ' ‖ bagFix=1' : ' ‖ ⚠ bagFix=0(self.bag23恒0)') + ' ‖ seed=' + SEED);

let games = 0, upd = 0, segK = 0;
const totStat = { score: 0, fire: 0, charge: 0, deadElec: 0, beadSpent: 0, beadExp: 0, beadSpendBonus: 0, beadSpendEvents: 0, beadExpireEvents: 0, ent: 0, decs: 0, zipGames: 0, zipBad: 0, keyCounts: {}, shapeHits: {}, payoffHits: { tank: 0, armor: 0, proto: 0, cannon: 0, mine: 0, taunt: 0, transfer: 0, miniT: 0, laserEye: 0, mirror: 0, rod: 0, purify: 0 } };
let lastR2 = 0, lastCriticLoss = 0, lastKl = 0, lastClipFrac = 0;

while (games < GAMES) {
  const count = Math.min(BATCH, GAMES - games);
  const startSeq = games;
  const prog = games / GAMES;
  const payoffMult = !PAYOFF_DECAY ? null : (prog <= 0.4 ? 1.0 : Math.max(0.15, 1.0 - 0.85 * ((prog - 0.4) / 0.6)));
  const extraReq = (PFSP || PAYOFF_DECAY) ? {
    pfspW2p: PFSP ? weightsFromWr(mainEnv.pfspNames2p, pfspWr2p) : null,
    pfspWN: PFSP ? weightsFromWr(mainEnv.pfspNamesN, pfspWrN) : null,
    payoffMult,
  } : null;
  const parts = await dispatchRollout(pv, spRing, startSeq, count, extraReq);
  games += count;

  const episodes = [];
  for (const part of parts) {
    for (const ep of part.episodes) episodes.push(ep);
    const bs = part.batchStat;
    totStat.score += bs.score; totStat.fire += bs.fire; totStat.charge += bs.charge;
    totStat.deadElec += bs.deadElec; totStat.beadSpent += bs.beadSpent; totStat.beadExp += bs.beadExp;
    totStat.ent += bs.ent; totStat.decs += bs.decs; totStat.condHits = (totStat.condHits || 0) + (bs.condHits || 0); totStat.condDecs = (totStat.condDecs || 0) + (bs.condDecs || 0); totStat.zipGames += bs.zipGames; totStat.zipBad += bs.zipBad;
    for (const k in bs.keyCounts) totStat.keyCounts[k] = (totStat.keyCounts[k] || 0) + bs.keyCounts[k];
    if (bs.payoffHits) for (const k in bs.payoffHits) totStat.payoffHits[k] = (totStat.payoffHits[k] || 0) + bs.payoffHits[k];
    /* 负向/正向 shapeKey 的**实际命中数**必须落盘：瘦身臂的整条判据都挂在"这个负压到底咬没咬到"上，
     * 而 `batchStat.shapeHits` 此前只在 worker 里累加、从不外露（与 G0-1 同一族：记的正好是复盘要的） */
    if (bs.shapeHits) for (const k in bs.shapeHits) totStat.shapeHits[k] = (totStat.shapeHits[k] || 0) + bs.shapeHits[k];
    totStat.beadSpendBonus += bs.beadSpendBonus || 0; totStat.beadSpendEvents += bs.beadSpendEvents || 0; totStat.beadExpireEvents += bs.beadExpireEvents || 0;
    if (PFSP_TEAM_FRAC > 0 && bs.teamGames === undefined) { console.error('⛔ 开了 --pfspTeamFrac 但 worker 没回传 teamGames ⇒ 计数接线断了（宁可红，不许把"齐刷桌 0"读成"没触发"）'); process.exit(2); }
    totStat.teamGames = (totStat.teamGames || 0) + (bs.teamGames || 0);
    totStat.crossFireHits = (totStat.crossFireHits || 0) + (bs.crossFireHits || 0);
    totStat.crossFireDmg = (totStat.crossFireDmg || 0) + (bs.crossFireDmg || 0);
    totStat.holoHits = (totStat.holoHits || 0) + (bs.holoHits || 0);
    totStat.holoWaste = (totStat.holoWaste || 0) + (bs.holoWaste || 0);
    totStat.holoDefWaste = (totStat.holoDefWaste || 0) + (bs.holoDefWaste || 0);
    totStat.mineOverwrites = (totStat.mineOverwrites || 0) + (bs.mineOverwrites || 0);
    totStat.mineExpires = (totStat.mineExpires || 0) + (bs.mineExpires || 0);
    totStat.mineExpireNoArrival = (totStat.mineExpireNoArrival || 0) + (bs.mineExpireNoArrival || 0);
    totStat.mineExpireWithArrival = (totStat.mineExpireWithArrival || 0) + (bs.mineExpireWithArrival || 0);
    totStat.minePurified = (totStat.minePurified || 0) + (bs.minePurified || 0);
    totStat.clearKills = (totStat.clearKills || 0) + (bs.clearKills || 0);
    totStat.pierceDmg = (totStat.pierceDmg || 0) + (bs.pierceDmg || 0);
    totStat.quietDefWaste = (totStat.quietDefWaste || 0) + (bs.quietDefWaste || 0);
    totStat.tauntOk = (totStat.tauntOk || 0) + (bs.tauntOk || 0);
    totStat.tauntFail = (totStat.tauntFail || 0) + (bs.tauntFail || 0);
    totStat.tauntOppCasts = (totStat.tauntOppCasts || 0) + (bs.tauntOppCasts || 0);
  }
  episodes.sort((a, b) => a.gameSeq - b.gameSeq);
  if (PFSP) {
    for (const ep of episodes) {
      if (!ep.oppNames || !ep.oppNames.length) continue;
      const wv = ep.win ? 1 : ep.draw ? 0.5 : 0;
      const wrMap = ep.n === 2 ? pfspWr2p : pfspWrN;
      for (const nm of ep.oppNames) {
        if (nm in wrMap) wrMap[nm] = 0.92 * wrMap[nm] + 0.08 * wv;
      }
    }
  }

  /* ---- 预计算 GAE 优势与 TD(λ) 回报，同时统计无偏（更新前）Critic R² ---- */
  const flat = [];
  const criticXs = [], criticYs = [];
  let ssRes = 0, ssTot = 0;
  const useCritic = upd >= CRITIC_WARMUP;

  const tmpSteps = [];
  for (const ep of episodes) {
    const Tlen = ep.steps.length;
    const xs = new Array(Tlen), vs = new Float64Array(Tlen);
    for (let t = 0; t < Tlen; t++) {
      const stp = ep.steps[t];
      const x = new Float64Array(ly.hid + 16 + CRITIC_PRIV_DIM);
      x.set(stp.hctx, 0);
      x.set(stp.feat16, ly.hid);
      if (CRITIC_PRIV_DIM > 0 && stp.priv12) x.set(stp.priv12, ly.hid + 16);
      xs[t] = x;
      vs[t] = useCritic ? critic.predict(x).v : 0;
    }
    const advs = new Float64Array(Tlen), rets = new Float64Array(Tlen);
    if (!useCritic) {
      let G = 0;
      for (let t = Tlen - 1; t >= 0; t--) {
        G = ep.steps[t].reward + GAMMA * G;
        advs[t] = G;
        rets[t] = G;
      }
    } else {
      let lastGae = 0;
      for (let t = Tlen - 1; t >= 0; t--) {
        const nextV = (t === Tlen - 1) ? 0 : vs[t + 1];
        const delta = ep.steps[t].reward + GAMMA * nextV - vs[t];
        lastGae = delta + GAMMA * GAE_LAMBDA * lastGae;
        advs[t] = lastGae;
        rets[t] = lastGae + vs[t];
      }
    }
    for (let t = 0; t < Tlen; t++) {
      const stp = ep.steps[t];
      tmpSteps.push({ stp, n: ep.n, mode: ep.mode, x: xs[t], vOld: vs[t], adv: advs[t], ret: rets[t] });
      criticXs.push(xs[t]);
      criticYs.push(rets[t]);
    }
  }

  if (tmpSteps.length > 0) {
    let meanRet = 0;
    for (const r of criticYs) meanRet += r;
    meanRet /= criticYs.length;
    for (let i = 0; i < tmpSteps.length; i++) {
      const e = tmpSteps[i].ret - tmpSteps[i].vOld;
      const dt = tmpSteps[i].ret - meanRet;
      ssRes += e * e;
      ssTot += dt * dt;
    }
    lastR2 = ssTot > 1e-12 ? (1 - ssRes / ssTot) : 0;

    if (SHAPE_NORM) {
      const normGroup = (arr) => {
        if (arr.length < 2) return false;
        let m = 0, v = 0;
        for (const s of arr) m += s.adv;
        m /= arr.length;
        for (const s of arr) v += (s.adv - m) * (s.adv - m);
        const sd = Math.sqrt(v / arr.length) || 1;
        for (const s of arr) {
          const A = (s.adv - m) / sd;
          if (!Number.isFinite(A)) { console.error('⛔ 优势非有限 A=' + A); process.exit(9); }
          flat.push({ stp: s.stp, A });
        }
        return true;
      };
      if (SHAPE_NORM_BUCKET) {
        const buckets = new Map();
        for (const s of tmpSteps) {
          const bk = s.n + ':' + (s.mode || '');
          let a = buckets.get(bk);
          if (!a) { a = []; buckets.set(bk, a); }
          a.push(s);
        }
        const fb = [];
        for (const arr of buckets.values()) {
          if (arr.length >= 8) normGroup(arr);
          else fb.push(...arr);
        }
        if (fb.length >= 2) {
          const fg2 = fb.filter((s) => s.n === 2), fgN = fb.filter((s) => s.n !== 2);
          if (fg2.length >= 2 && fgN.length >= 2) { normGroup(fg2); normGroup(fgN); }
          else normGroup(fb);
        } else if (fb.length === 1) {
          flat.push({ stp: fb[0].stp, A: 0 });
        }
      } else {
        const g2 = tmpSteps.filter((s) => s.n === 2), gN = tmpSteps.filter((s) => s.n !== 2);
        if (g2.length >= 2 && gN.length >= 2) {
          normGroup(g2);
          normGroup(gN);
        } else {
          normGroup(tmpSteps);
        }
        if (!flat.length && tmpSteps.length === 1) flat.push({ stp: tmpSteps[0].stp, A: 0 });
      }
    } else {
      let meanAdv = 0;
      for (const s of tmpSteps) meanAdv += s.adv;
      meanAdv /= tmpSteps.length;
      let varAdv = 0;
      for (const s of tmpSteps) varAdv += (s.adv - meanAdv) * (s.adv - meanAdv);
      const sdAdv = Math.sqrt(varAdv / tmpSteps.length) || 1;
      for (const s of tmpSteps) {
        const A = (s.adv - meanAdv) / sdAdv;
        if (!Number.isFinite(A)) { console.error('⛔ 优势非有限 A=' + A); process.exit(9); }
        flat.push({ stp: s.stp, A });
      }
    }
  }

  /* ---- PPO 多 Epoch Minibatch 更新 ---- */
  const curLr = LR_DECAY === 'cosine'
    ? LR * (0.1 + 0.45 * (1 + Math.cos(Math.PI * Math.min(1, prog))))
    : LR_DECAY === 'linear'
      ? LR * Math.max(0.1, 1 - 0.9 * prog)
      : LR;
  let klSum = 0, klCnt = 0, clipCnt = 0, totMbItems = 0, klStop = false;
  for (let ep = 0; ep < EPOCHS && flat.length > 0 && !klStop; ep++) {
    const order = Array.from({ length: flat.length }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(mbRng() * (i + 1));
      const tmp = order[i]; order[i] = order[j]; order[j] = tmp;
    }
    let epKl = 0, epCnt = 0;
    for (let s0 = 0; s0 < order.length; s0 += MINIBATCH) {
      const s1 = Math.min(order.length, s0 + MINIBATCH);
      const mbN = s1 - s0;
      const mbItems = [];
      for (let k = s0; k < s1; k++) {
        const item = flat[order[k]];
        mbItems.push({ tape: item.stp.tape, idx: item.stp.idx, oldLogPi: item.stp.oldLogPi, behaviorLogPi: item.stp.behaviorLogPi, explored: item.stp.explored, probs0: item.stp.probs0, condIdx: item.stp.condIdx, tauntGuideIdx: item.stp.tauntGuideIdx, tauntLowEp: item.stp.tauntLowEp, quietDefTurn: item.stp.quietDefTurn, quietAltIdx: item.stp.quietAltIdx, pairTape: item.stp.pairTape, pairIdx: item.stp.pairIdx, A: item.A });
      }
      const mbAnchors = [];
      let anchorScale = 0;
      if (ANCHOR_KL_W > 0 && anchorBuf.length > 0) {
        const aN = Math.min(anchorBuf.length, Math.max(16, Math.round(mbN * 0.25)));
        anchorScale = ANCHOR_KL_W * (mbN / aN);
        for (let ai = 0; ai < aN; ai++) mbAnchors.push(anchorBuf[Math.floor(mbRng() * anchorBuf.length)]);
      }

      const shards = await dispatchGrad(pv, mbItems, mbAnchors, anchorScale);
      const grad = new Float64Array(DIM);
      let mbKl = 0, mbCnt = 0;
      for (const sh of shards) {
        for (let d = 0; d < DIM; d++) grad[d] += sh.grad[d];
        mbKl += sh.klSum; mbCnt += sh.klCnt;
        clipCnt += sh.clipCnt;
      }
      epKl += mbKl; epCnt += mbCnt; klSum += mbKl; klCnt += mbCnt; totMbItems += mbCnt;

      if (MINIBATCH_KL_STOP && TARGET_KL > 0 && mbCnt > 0 && (mbKl / mbCnt) > 2.0 * TARGET_KL) { klStop = true; break; }

      /* 梯度平均 + 段掩码 + 全局 L2 范数裁剪 + Adam/AdamW */
      let gNormSq = 0;
      const invMb = 1 / Math.max(1, mbN);
      for (let d = 0; d < DIM; d++) {
        if (segMask && !segMask[d]) { grad[d] = 0; continue; }
        grad[d] *= invMb;
        gNormSq += grad[d] * grad[d];
      }
      const gNorm = Math.sqrt(gNormSq);
      const clipScale = gNorm > GRAD_CLIP ? (GRAD_CLIP / gNorm) : 1;
      adam.t++;
      const b1c = 1 - Math.pow(0.9, adam.t), b2c = 1 - Math.pow(0.999, adam.t);
      for (let d = 0; d < DIM; d++) {
        if (segMask && !segMask[d]) continue;
        const gg = grad[d] * clipScale;
        adam.m[d] = 0.9 * adam.m[d] + 0.1 * gg;
        adam.v[d] = 0.999 * adam.v[d] + 0.001 * gg * gg;
        if (WD > 0) pv[d] -= curLr * WD * pv[d];
        pv[d] -= curLr * ((adam.m[d] / b1c) / (Math.sqrt(adam.v[d] / b2c) + 1e-8));
      }
    }
    const meanEpKl = epCnt > 0 ? epKl / epCnt : 0;
    if (TARGET_KL > 0 && meanEpKl > 1.5 * TARGET_KL) break;
  }
  lastKl = klCnt > 0 ? klSum / klCnt : 0;
  lastClipFrac = totMbItems > 0 ? clipCnt / totMbItems : 0;

  /* ---- 训练 MLP 价值评论家 ---- */
  if (criticXs.length >= 16) {
    let cl = 0;
    for (let ce = 0; ce < CRITIC_EPOCHS; ce++) {
      cl = critic.trainEpoch(criticXs, criticYs, Math.min(256, criticXs.length), CRITIC_LR, mbRng);
    }
    lastCriticLoss = cl;
  }

  /* ---- 刷新历史自对局快照环 ---- */
  if (SELF_PLAY_FRAC > 0 && games - lastSpAt >= SELF_PLAY_EVERY) {
    lastSpAt = games;
    if (spRing.length >= 8) spRing.splice(1, 1); /* 永远保留 spRing[0]=pv0 防历史遗忘 */
    spRing.push(Float64Array.from(pv));
  }

  upd++;
  if (upd % 10 === 0 || games >= GAMES) {
    const cProto = totStat.keyCounts[R.SK.PROTO] || 0;
    const cLas = totStat.keyCounts[R.SK.LASER_EYE] || 0;
    const cMini = totStat.keyCounts[R.SK.MINI_T] || 0;
    const cTank = totStat.keyCounts[R.SK.TANK] || 0;
    const cArm = totStat.keyCounts[R.SK.ARMOR] || 0;
    const cCan = totStat.keyCounts[R.SK.CANNON] || 0;
    const cMin = totStat.keyCounts[R.SK.MINE] || 0;
    const cTnt = totStat.keyCounts[R.SK.TAUNT] || 0;
    const cTrn = totStat.keyCounts[R.SK.TRANSFER] || 0;
    const gps = (games / Math.max(0.05, (Date.now() - t0) / 1000)).toFixed(1);
    console.log(
      '  局 ' + games + ' ‖ 步 ' + upd + ' ‖ cond=' + (totStat.condHits || 0) + '/' + (totStat.condDecs || 0) + ' ‖ 均净分 ' + (totStat.score / Math.max(1, games)).toFixed(3) +
      ' ‖ critic R²=' + lastR2.toFixed(3) + ' loss=' + lastCriticLoss.toFixed(3) +
      ' ‖ kl=' + lastKl.toFixed(4) + ' clip=' + (lastClipFrac * 100).toFixed(1) + '%' +
      ' ‖ 熵 ' + (totStat.ent / Math.max(1, totStat.decs)).toFixed(3) +
      ' ‖ 炮/局 ' + (totStat.fire / Math.max(1, games)).toFixed(2) +
      ' ‖ proto=' + cProto + ' laser=' + cLas + ' miniT=' + cMini +
      (UNLOCK || PAYOFF_W > 0 ? ' tk/am/cn/mn/tn/tr=' + cTank + '/' + cArm + '/' + cCan + '/' + cMin + '/' + cTnt + '/' + cTrn +
        ' pay(' + totStat.payoffHits.tank + '/' + totStat.payoffHits.armor + '/' + totStat.payoffHits.proto + '/' + totStat.payoffHits.cannon + '/' + totStat.payoffHits.mine + '/' + totStat.payoffHits.taunt + '/' + totStat.payoffHits.transfer + '/m' + totStat.payoffHits.miniT + '/l' + totStat.payoffHits.laserEye + '/r' + totStat.payoffHits.mirror +
        ((totStat.payoffHits.rod || totStat.payoffHits.purify) ? '/rd' + (totStat.payoffHits.rod || 0) + '/pu' + (totStat.payoffHits.purify || 0) : '') + ')' : '') +
      ' ‖ 牌面出手 ' + Object.keys(totStat.keyCounts).sort((a, b) => totStat.keyCounts[b] - totStat.keyCounts[a]).slice(0, 8)
        .map((k) => k + '=' + totStat.keyCounts[k]).join(' ') +
      (Object.keys(totStat.shapeHits).length ? ' ‖ shapeHits(' + Object.keys(totStat.shapeHits)
        .map((k) => k + '=' + totStat.shapeHits[k]).join(' ') + ')' : '') +
      (BEAD_SPEND_W > 0 ? ' ‖ 花珠事件 ' + totStat.beadSpendEvents + '（废 ' + totStat.beadExpireEvents +
        '）⇒ beadSpendW 实际发奖 ' + totStat.beadSpendBonus + ' 次' : '') +
      (LAM_EXP > 0 ? ' ‖ 花/废 ' + totStat.beadSpent + '/' + totStat.beadExp : '') +
      (CROSS_FIRE_W > 0 ? ' ‖ 集火实现 ' + (totStat.crossFireHits || 0) + ' 次（友伤合计 ' + (totStat.crossFireDmg || 0) + '）' : '') +
      ((HOLO_PEN > 0 || (totStat.holoHits || 0) > 0) ? ' ‖ holo效/普废/防废=' + (totStat.holoHits || 0) + '/' + (totStat.holoWaste || 0) + '/' + (totStat.holoDefWaste || 0) : '') +
      (MINE_PEN > 0 ? ' ‖ mine覆/罚/无incoming/有incoming但没炸=' + (totStat.mineOverwrites || 0) + '/' + (totStat.mineExpires || 0) + '/' + (totStat.mineExpireNoArrival || 0) + '/' + (totStat.mineExpireWithArrival || 0) : '') +
      ((PIERCE_W > 0 || CLEAR_W > 0) ? ' ‖ 防穿伤害/清防=' + (totStat.pierceDmg || 0) + '/' + (totStat.clearKills || 0) : '') +
      (QUIET_DEF_PEN > 0 ? ' ‖ 静局空防罚=' + (totStat.quietDefWaste || 0) : '') +
      ((TAUNT_RESPOND_W > 0 || TAUNT_OPP_PROB > 0) ? ' ‖ 挑衅应答(对/违/注)=' + (totStat.tauntOk || 0) + '/' + (totStat.tauntFail || 0) + '/' + (totStat.tauntOppCasts || 0) : '') +
      /* 12-17：`--penDeadElec` 此前只在 worker 里累加、**从不外露**（与 `batchStat.shapeHits` 老账同族）
       *   ⇒ "开了旋钮却没命中"和"开了也命中了"在日志上长得一样。命中数一条话说清，缺省关时不印。 */
      (PEN_DEAD_ELEC > 0 ? ' ‖ 死电珠罚命中 ' + totStat.deadElec + ' 次' : '') +
      (PFSP ? ' ‖ pfsp2pLow=' + Object.entries(pfspWr2p).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([k, v]) => k + ':' + (v * 100).toFixed(0) + '%').join(',') : '') +
      (PFSP_TEAM_FRAC > 0 ? ' ‖ 齐刷桌 ' + (totStat.teamGames || 0) + '/' + games : '') +
      ' ‖ ' + gps + ' g/s ‖ zip坏 ' + totStat.zipBad + '/' + totStat.zipGames
    );
  }
  if (SEG_EVERY > 0) {
    while (games >= (segK + 1) * SEG_EVERY) {
      segK++;
      const to = OUT.replace(/\.(bak|js)$/, '') + '.seg' + (segK * SEG_EVERY) + '.bak';
      savePack(to, games);
      console.log('  ⚑ seg 快照（' + (segK * SEG_EVERY) + ' 局）→ ' + to);
    }
  }
}

for (const w of workerPool) { w.postMessage({ cmd: 'close' }); w.terminate(); }

const secs = (Date.now() - t0) / 1000;
savePack(OUT, games);
const packed = P.pack(pv);
writeFileSync(OUT + '.meta.json', JSON.stringify(Object.assign({
  tool: 'ppo-train', tag: TAG || null, parent: UP, seed: SEED, games, batch: BATCH, lr: LR, temp: TEMP,
  epochs: EPOCHS, minibatch: MINIBATCH, clipEps: CLIP_EPS, targetKl: TARGET_KL, entW: ENT_W,
  gamma: GAMMA, gaeLambda: GAE_LAMBDA, criticHid: CRITIC_HID, lastCriticR2: +lastR2.toFixed(4),
  anchorBuf: anchorBuf.length, anchorKlW: ANCHOR_KL_W, freezeBaseCand: FREEZE_BASE_CAND,
  selfPlayFrac: SELF_PLAY_FRAC, workers: WORKERS,
  configSource: 'trainConfig()/envOpts (v2.2.7 G0-1)',
}, TRAIN_CONFIG, {
  updates: upd, wallSecs: +secs.toFixed(1), gamesPerSec: +(games / Math.max(0.05, secs)).toFixed(1),
  container: { v: packed.v, input: got.cfg.input, dof: packed.dims.dof, gen: packed.dims.gen, hid2: ly.hid2, n: packed.n },
  loop: { meanScore: totStat.score / Math.max(1, games), protoUses: totStat.keyCounts[R.SK.PROTO] || 0, laserUses: totStat.keyCounts[R.SK.LASER_EYE] || 0, keyCounts: totStat.keyCounts, shapeHits: totStat.shapeHits, payoffHits: totStat.payoffHits, beadSpent: totStat.beadSpent, beadExp: totStat.beadExp, deadElecHits: totStat.deadElec, beadSpendBonus: totStat.beadSpendBonus, beadSpendEvents: totStat.beadSpendEvents, beadExpireEvents: totStat.beadExpireEvents, quietDefWaste: totStat.quietDefWaste || 0, tauntOk: totStat.tauntOk || 0, tauntFail: totStat.tauntFail || 0, tauntOppCasts: totStat.tauntOppCasts || 0, zipBad: totStat.zipBad },
}), null, 1), 'utf8');
console.log('  ✔ 完成 耗时 ' + secs.toFixed(1) + 's (' + (games / Math.max(0.05, secs)).toFixed(1) + ' g/s) → ' + OUT);
