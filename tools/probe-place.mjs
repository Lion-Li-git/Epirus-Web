#!/usr/bin/env node
/* probe-place.mjs —— **池强度名次探针**（入池测试统一口径，2026-12-09 用户裁定）
 *
 * 量什么：一张桌（池组成）把人类形状的那一席压到"活到第几"。指标：
 *   top2    = P(rank <= 2)                （5P 的重点列；8P 也印）
 *   topHalf = P(rank <= ceil(N/2))        （8P=前4、5P=前3）
 *   place   = 100 × E[(N − rank)/(N − 1)] （50 = 公平中点；2P 恒等于夺冠率）
 * 名次规则见 `tools/placement-lib.mjs` 头注（冠军强制第 1；存活按 HP；死亡按死亡回合；并列按伤害）。
 *
 * 为什么叫 place 不叫 rank：训练侧 `js/train/evo.js` 的 `rankOf` 量的是"这局谁打得好"（奖励口径，看最终 HP/承伤/输出）；
 *   本探针量的是**池/桌强度**（入池判据）。两个轴，不冲突，但名字必须分开。
 *
 * 用法：node tools/probe-place.mjs [--n=2,3,5,8] [--tier=hard,soft,mixed,mixtable,script] [--games=200]
 *        [--mode=multi|multi4|long] [--eps=0.1] [--script-p=0] [--script-seats=1]
 *        [--human=rule|random|adaptive] [--rotate=0|1] [--seed=20261209] [--json] [--selftest]
 * 说明：`--tier=mixed` = hard/soft 各 50% 逐席抽（产品的"普通"带比）；`--tier=mixtable` = 产品「脚本混桌」（每席不同套路，st:mixtable）；
 *       `--tier=script` = 全同 st:toolkit（**只作对照**；产品脚本桌是 mixed，不是全同）。`--script-p` 走产品 scriptMix（p,seats,min:1,ids:st:toolkit）。
 *       `--rotate=1` 让人类席逐局轮换（测量用）；默认 0 = 与页面一致（玩家恒坐 0 号席）。
 * ⚠ **2026-12-15 口径审计**：本探针不调用 `Trainer.setSupportPrior`（引擎默认 0），而页面仍开档 2；
 *   本尺量的是**裸包**名次，不是页面实际遇到的全息注入对手（详见 `docs/research/LIVE-LINES.md` 12-15 19:xx）。
 * ⚠ **每局必须设 `slotSalt`**（本探针按产品 `js/ui/ui.js:158` 从 seed 派生）。盐=0 时 `resolve.js:128-131`
 *   的 `saltPick` 固定取 `arr[0]` ⇒ **0 号座成为所有人的默认靶子**（`resolve.js:123-127` 的原注释就是这条病）；
 *   实测同一套 8P 普通在盐=0 与产品盐下的名次分可差 ~9 分 ⇒ 不设盐的探针读数不可引用。
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { sandbox, mulberry32, ROOT, rejectUnknownFlags } from './audit-lib.mjs';
import { makeRuleHuman } from './human-pool.mjs';
import { makePlacementTrack, topHalfRank, placeScoreOf, selftest } from './placement-lib.mjs';

if (process.argv[1] && process.argv[1].endsWith('probe-place.mjs')) {
  rejectUnknownFlags(process.argv.slice(2), ['n', 'tier', 'games', 'mode', 'eps', 'script-p', 'script-seats', 'human', 'rotate', 'seed', 'json', 'selftest', 'quiet'], 'probe-place');
}
if (process.argv.includes('--selftest')) {
  const T = selftest();
  console.log('probe-place ← placement-lib selftest OK（' + T.length + ' 条）');
  process.exit(0);
}

const flag = (n, d) => { const h = process.argv.find(a => a.indexOf('--' + n + '=') === 0); return h ? h.split('=').slice(1).join('=') : d; };
const N_LIST = String(flag('n', '2,3,5,8')).split(',').map(Number);
const TIERS = String(flag('tier', 'hard,soft,mixed')).split(',');
const GAMES = Number(flag('games', 200));
const MODE = String(flag('mode', 'multi'));
const EPS = Number(flag('eps', 0.1));
const SCRIPT_P = Number(flag('script-p', 0));
const SCRIPT_SEATS = Number(flag('script-seats', 1));
const HUMAN = String(flag('human', 'rule'));
const ROTATE = String(flag('rotate', '0')) === '1';
const SEED0 = Number(flag('seed', 20261209));
const JSONOUT = process.argv.includes('--json');
const QUIET = process.argv.includes('--quiet');
for (const n of N_LIST) if (!(n >= 2 && n <= 8)) { console.error('⛔ --n 只支持 2..8（收到 ' + n + '）'); process.exit(2); }
for (const t of TIERS) if (!['hard', 'soft', 'mixed', 'script', 'mixtable'].includes(t)) { console.error('⛔ --tier 只认 hard/soft/mixed/script/mixtable（收到 ' + t + '）'); process.exit(2); }
if (!(GAMES > 0)) { console.error('⛔ --games 必须 > 0'); process.exit(2); }

const W = sandbox(ROOT);
const S = W.EpirusState, Play = W.EpirusPlay, P = W.EpirusPolicy, T = W.EpirusTrainer, D = W.EpirusPoolDraw, Bots = W.EpirusBots;
const msb = { window: {}, console, Math, JSON, Object, Array, Number, String, Error, isNaN, parseInt, parseFloat, Date };
msb.globalThis = msb;
vm.runInNewContext(readFileSync(join(ROOT, 'js/pool-manifest.js'), 'utf8'), msb, { filename: 'pool-manifest' });
const MAN = msb.window.EPIRUS_CHAMPION_POOL;
const PARAMS = {};
let packMiss = 0;
for (const m of MAN.members) {
  const f = join(ROOT, 'js/pool-packs', m.file);
  if (!existsSync(f)) { packMiss++; continue; }
  const s2 = { window: {}, console }; s2.globalThis = s2;
  vm.runInNewContext(readFileSync(f, 'utf8'), s2, { filename: m.file });
  PARAMS[m.id] = P.unpack(s2.window.EpirusPoolPacks[m.id], true);
}
if (packMiss) {
  const mono = { window: {}, console }; mono.globalThis = mono;
  vm.runInNewContext(readFileSync(join(ROOT, 'js/bundled-champion-pool.js'), 'utf8'), mono, { filename: 'bundled-champion-pool' });
  const C = mono.window.EPIRUS_CHAMPION_POOL;
  const byId = {};
  for (const x of (C && C.members) || []) byId[x.id] = x;
  for (const m of MAN.members) if (!PARAMS[m.id] && byId[m.id]) PARAMS[m.id] = P.unpack(byId[m.id].pack, true);
  if (!QUIET) console.error('# 分片缺 ' + packMiss + ' 枚 ⇒ 已从整表 js/bundled-champion-pool.js 回退解包');
}
for (const m of MAN.members) if (!PARAMS[m.id]) { console.error('⛔ 池成员 ' + m.id + ' 既无分片也无整表权重 ⇒ 不能量'); process.exit(2); }
const MEMBERS = MAN.members.map(m => ({ id: m.id, wid: m.wid, tier: m.tier }));
const HUMAN_FN = HUMAN === 'random' ? (() => Bots.pickRandom) : HUMAN === 'adaptive' ? (() => Bots.pickAdaptive)
  : HUMAN === 'rule' ? ((seed) => makeRuleHuman(W, null, mulberry32(seed)))
  : null;
if (!HUMAN_FN) { console.error('⛔ --human 只认 rule/random/adaptive（收到 ' + HUMAN + '）'); process.exit(2); }
const BAND = { hard: { hard: 1 }, soft: { soft: 1 }, mixed: { hard: 0.5, soft: 0.5 }, script: null, mixtable: null };

function runCell(n, tier) {
  const mix = (SCRIPT_P > 0 && n >= 3) ? { p: SCRIPT_P, seats: SCRIPT_SEATS, min: 1, ids: ['st:toolkit'] } : null;
  const half = topHalfRank(n);
  let win = 0, top2 = 0, topHalf = 0, sumRank = 0, draws = 0, decided = 0, sumScore = 0, sumScore2 = 0;
  for (let g = 0; g < GAMES; g++) {
    const seed = ((SEED0 * 1000003) ^ (g * 7919) ^ (n * 131) ^ (tier === 'hard' ? 1 : tier === 'soft' ? 2 : 3)) >>> 0;
    /* --tier=mixtable：产品「脚本混桌」（每席不同套路，st:mixtable）——脚本桌的产品口径用这个。
     * --tier=script：**全同** st:toolkit（只作对照；用户 12-09 明确「产品测的脚本桌是混合脚本桌，不是全同脚本」）。 */
    const comp = tier === 'script'
      ? { seats: new Array(n - 1).fill(null).map(() => ({ kind: 'script', id: 'st:toolkit', wid: null, tier: 'script' })) }
      : tier === 'mixtable' ? null : D.compose(MEMBERS, n - 1, D.rng(seed), mix, BAND[tier]);
    const refSeat = ROTATE ? (g % n) : 0;
    const st = S.createState(MODE, { next: mulberry32(seed) }, n);
    st.slotSalt = seed;   /* 与页面同源：脚本混桌的席位推导读本桌盐（mixTableStyleFor） */
    if (!st.slotSalt) throw new Error('probe-place: slotSalt=0 会把 0 号座变成默认靶子（resolve.js:128-131）⇒ 本局读数作废');
    const cs = [];
    for (let pid = 0; pid < n; pid++) {
      if (pid === refSeat) { cs.push(HUMAN_FN(seed + 444)); continue; }
      if (tier === 'mixtable') { cs.push(Bots.pickMixTable); continue; }
      const s = comp.seats[pid < refSeat ? pid : pid - 1];
      cs.push(s.kind === 'script' ? Bots.pickToolKit : T.policyChooserN(PARAMS[s.id], 0.15, EPS, 5, 'soft'));
    }
    const track = makePlacementTrack();
    Play.autoGameN(st, cs, track.onTurn);
    /* 平局不参与名次（没有名次可分）：单列 draw%，所有率的分母都是 decided。 */
    if (st.winner === 'draw') { draws++; continue; }
    decided++;
    const rank = track.ranks(st)[refSeat];
    if (st.winner === refSeat) win++;
    if (rank <= 2) top2++;
    if (rank <= half) topHalf++;
    sumRank += rank;
    const sc = placeScoreOf(rank, n);
    sumScore += sc; sumScore2 += sc * sc;
  }
  const DEN = decided || 1;
  const mean = sumScore / DEN;
  const sd = Math.sqrt(Math.max(0, sumScore2 / DEN - mean * mean));
  const se = sd / Math.sqrt(DEN);
  return {
    n: n, tier: tier, scriptP: SCRIPT_P, games: GAMES, decided: decided,
    win: 100 * win / DEN, top2: 100 * top2 / DEN, topHalf: 100 * topHalf / DEN,
    avgRank: sumRank / DEN, place: 100 * mean, placeCI: 100 * 1.96 * se, draw: 100 * draws / GAMES,
  };
}

const rows = [];
for (const n of N_LIST) for (const tier of TIERS) rows.push(runCell(n, tier));

if (JSONOUT) {
  console.log(JSON.stringify({ mode: MODE, eps: EPS, human: HUMAN, rotate: ROTATE, scriptP: SCRIPT_P, scriptSeats: SCRIPT_SEATS, seed0: SEED0, rows: rows }, null, 2));
} else {
  console.log('# 池名次探针 ‖ mode=' + MODE + ' eps=' + EPS + ' human=' + HUMAN + ' rotate=' + (ROTATE ? 1 : 0) + ' scriptP=' + SCRIPT_P + '/' + SCRIPT_SEATS + ' seed0=' + SEED0);
  console.log('# place = 名次分（50 = 公平中点；2P 恒等于夺冠率）；top2/topHalf 是概率；**平局不计入分母**（单列 draw%）；CI = 逐局 95%');
  console.log('  n | tier  |  win%  |  top2% | topHalf% | avgRank | place ±CI');
  for (const r of rows) {
    console.log('  ' + String(r.n).padStart(1) + ' | ' + r.tier.padEnd(5) + ' | ' + r.win.toFixed(1).padStart(5) + ' | ' + r.top2.toFixed(1).padStart(6) + ' | ' + r.topHalf.toFixed(1).padStart(7) + ' | ' + r.avgRank.toFixed(2).padStart(7) + ' | ' + r.place.toFixed(1).padStart(5) + ' ±' + r.placeCI.toFixed(1) + '  (draw ' + r.draw.toFixed(1) + '%)');
  }
  console.log('# 口径：' + 'tools/placement-lib.mjs（名次规则见头注）‖ 池表 js/pool-manifest.js（' + MAN.members.length + ' 枚）');
}
