/* Epirus 2P 基准对手表（20 个）—— Node 工具的**单一来源**（v1.5.18；v1.5.129 追加第 20 个）。
 *
 * 为什么抽出来（第三方复核 §5-1）：2P 冠军的"考卷"就是"对这张表的实测胜率"（见 `tools/train-best.mjs`
 * 的 `evalChamp`），而这张表此前在 Node 侧被抄了不止一遍 —— 与"对手池两处各写一遍"是同一类事故
 * （已栽过三次：v1.3.59 只补 worker、v1.4.8 只补 server、v1.4.14 漏 opp-pool 本身）。
 * 现在 `tools/train-best.mjs` 与 `tools/promote-champion2p.mjs` 共用这一份。
 *
 * ⚠️ **顺序是行为输入**：`evalChamp` 的种子是 `20260207 + i * 977`（i = 本表的下标），
 * 所以**插/删/重排一个名字都会改变每个对手的种子**，从而改变"构建时考卷分"这个历史数字。
 * 要动顺序就必须重跑 `tools/promote-champion2p.mjs` 重记成绩（`np-test D16` 会跟着红）。
 *
 * ⚠️ 边界（免得下一个人以为全库只剩一份）：浏览器侧跑在 vm 沙箱里、不能 `import`，
 * 它们各有自己的名单 —— `js/train/evo.js` 的 `BOT_PICKS`（带权重的训练池）、
 * `js/train/trainer.js:67-68`（页面训练场的基准）、`server/train-server.mjs:101-102`（多人训练池，
 * 是另一套概念：18 个名字、无 `protomine/prototransfer/tankline`）。本文件只管辖 Node 侧的**2P 考卷**。
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { rulesFingerprint } from './rules-fingerprint.mjs';
import { poolSeatSignature } from '../champion-map/seat-rule.mjs';

/* 池名册签名与 canonical 人席表用同一个函数（`poolSeatSignature`），两处读者不许各写一份哈希口径。 */
const POOL_TABLE = 'champion-map/data/page/pool-members.tsv';
function currentPoolSig() {
  let raw;
  try { raw = readFileSync(POOL_TABLE, 'utf8'); } catch (e) {
    console.error('⛔ 读不到 ' + POOL_TABLE + ' ⇒ 没法核对 2P 相对分布属于哪一份池名册'); process.exit(2);
  }
  const lines = raw.replace(/\r/g, '').split('\n').filter((l) => l.trim());
  const h = {}; lines[0].split('\t').forEach((k, i) => { h[k] = i; });
  return poolSeatSignature({ h: h, rows: lines.slice(1).map((l) => l.split('\t')) });
}

export const P2_FNAME = {
  random: 'pickRandom', aggro: 'pickAggro', defend: 'pickDefend', balanced: 'pickBalanced',
  breakdef: 'pickBreakDef', wall: 'pickWall', reflectspam: 'pickReflectSpam', guardspam: 'pickGuardSpam',
  baguaspam: 'pickBaguaSpam', combocounter: 'pickComboCounter', mix: 'pickMix', tankline: 'pickTankLine',
  heavyfire: 'pickHeavyFire', guardgun: 'pickGuardGun', protowall: 'pickProtoWall', whiff: 'pickWhiff',
  reflectmix: 'pickReflectMix', reflecttank: 'pickReflectTank', defreflectgun: 'pickDefReflectGun',
  /* v1.5.129（第三方复核 §3 的实锤线，**只追加在表尾**）：
   * 复核用这条线（ジ→蓄电珠→电磁炮，残血摄魂收尾）把线上 2P 冠军打到 **100% 胜**（standard · n=200 · 均 9 回合），
   * 而这张考卷里**没有它** ⇒ "从不备电系防御、从不花珠"这件事从来没被考过。
   * ⚠️ 追加位置是**行为输入**（见本文件开头第 8-10 行）：插在中间会改掉**后面每个对手**的种子 ⇒
   *    历史考卷分全部漂移。放表尾 ⇒ 现有 19 个基准的 `20260207 + i*977` 逐位不变，
   *    只有"平均分 / 最差基准"这两个聚合量随新成员变化（`examGateOk` 会因此翻成 false，属如实记录）。 */
  beadburst: 'pickBeadBurst'
};
/* 键序 = 基准顺序（`Object.keys` 按插入序）—— 见上面"顺序是行为输入"。 */
export const P2_NAMES = Object.keys(P2_FNAME);

/* ===== 12-19 用户点名（「2p 你可以按照 b 做」）→ 复核后收窄成**相对口径 + 只判结构性零** =====
 * 为什么不用绝对口径（任一格 ≤50% 即拒）：那是一道**考卷型门**。20 个基准本就是一张相克表，要求每格
 * 都 >50% 等于要求"没有天敌"——12-19 实扫现役 27 枚（80 局/格）按绝对旧口径有 4 枚不合格，旧库更成片红；
 * 而 12-09 的在册裁定写的是"2P 只比**不多出明显缺陷**"。所以本条只判"别人做得到而它做不到"的两类：
 *   ① **结构性零**：候选该格 0 胜，而**池内同格中位数 ≥50%** ⇒ 同池成员普遍打得过这个脚本，只有它被彻底打死；
 *   ② **成片落后**：候选低于"池内同格 P10 减去自己那格的 1.96SE"的格数 ≥3 ⇒ 缺陷不是一处相克，是普遍软。
 * ⚠ **剂量是条款的一部分**：只有 `games ≥ 80`（局/格）构成判据。40 局下 0% 与 2.5% 同形，而贴着 50% 的那一格
 *   按 METHODOLOGY §158 属"恰好一半"、要加倍才许定性 ⇒ 剂量不足一律返回 unjudged（**没量过 ≠ 过关**）。
 * ⚠ **分布是条款的一部分**：没有现役池同格分布也返回 unjudged，**不许退化成绝对 50%**——退化就是换了一把尺。
 * ⚠ **生效面**：只在入池/换代时判候选，**不追溯在册成员**（拿今天的尺追判昨天入池的包，会因为量具换代而莫名掉人）。
 */
export const GATE2P = { minGames: 80, structuralMed: 0.5, behindCells: 3, se95: 1.96 };

/** 现役池同格分布的读法只在这里有一份（表由 `tools/pool-2p-dist.mjs` 生成）。
 *  12-19 复核：分母与候选必须同规则指纹；旧指纹表不能继续给新考卷当相对基准。 */
export function loadPool2P(path, opts = {}) {
  const rows = readFileSync(path, 'utf8').replace(/\r/g, '').split('\n').filter((l) => l.trim());
  if (!rows.length) return null;
  const h = rows[0].split('\t');
  const iK = h.indexOf('cell'), iMed = h.indexOf('med'), iP10 = h.indexOf('p10'), iFp = h.indexOf('rulesFingerprint');
  if (iK < 0 || iMed < 0 || iP10 < 0) { console.error('⛔ ' + path + ' 缺 cell/med/p10 列 ⇒ 2P 相对判据没有分母'); process.exit(2); }
  if (iFp < 0) { console.error('⛔ ' + path + ' 缺 rulesFingerprint 列 ⇒ 无法证明分母与当前规则同尺，先重跑 pool-2p-dist'); process.exit(2); }
  const iN = h.indexOf('n');
  const iSig = h.indexOf('poolSig');
  const out = {};
  const fps = new Set();
  const sigs = new Set();
  for (const r of rows.slice(1)) {
    const c = r.split('\t');
    fps.add(c[iFp]);
    if (iSig >= 0) sigs.add(c[iSig]);
    const med = Number(c[iMed]), p10 = Number(c[iP10]);
    if (isFinite(med) && isFinite(p10)) out[c[iK]] = { med: med, p10: p10, n: iN >= 0 ? (Number(c[iN]) || 0) : 0 };
  }
  if (fps.size !== 1) { console.error('⛔ ' + path + ' 的 rulesFingerprint 不唯一（' + Array.from(fps).join(' ') + '）⇒ 这张相对分布混了尺，拒绝使用'); process.exit(2); }
  const curFp = rulesFingerprint();
  if (Array.from(fps)[0] !== curFp) { console.error('⛔ ' + path + ' 属于规则指纹 ' + Array.from(fps)[0] + '，当前为 ' + curFp + ' ⇒ 先重跑 pool-2p-dist，不许拿旧分布判新包'); process.exit(2); }
  /* 池成员变了也要重算：分布是**现役池**的 med/p10，同规模换槽不会改指纹也不会改枚数，只改名单。
   *   12-19 的口径缺口就漏在这里——只盯指纹，于是"一进一退"之后的候选仍在与上一代名单比。 */
  if (iSig < 0) { console.error('⛔ ' + path + ' 缺 poolSig 列 ⇒ 证明不了分母属于当前池名册（同规模换槽读不出来），先重跑 pool-2p-dist'); process.exit(2); }
  if (sigs.size !== 1) { console.error('⛔ ' + path + ' 的 poolSig 不唯一（' + Array.from(sigs).join(' ') + '）⇒ 这张分母混了两份名单，拒绝使用'); process.exit(2); }
  const curSig = opts.expectedPoolSig || currentPoolSig();
  if (Array.from(sigs)[0] !== curSig) { console.error('⛔ ' + path + ' 的池名册签名是 ' + Array.from(sigs)[0] + '，现役池为 ' + curSig + ' ⇒ 换槽/换档后必须重跑 pool-2p-dist，不许拿上一代名单的分布判这枚'); process.exit(2); }
  const miss = P2_NAMES.filter((k) => !out[k]);
  if (miss.length) { console.error('⛔ 分布表缺 ' + miss.length + ' 格（' + miss.slice(0, 5).join(' ') + '）⇒ 整条 2P 判据作废，先重跑分布'); process.exit(2); }
  return out;
}

/** `per` = 基准名→胜率(0–1) ‖ `games` = 每格局数 ‖ `pool` = loadPool2P() 的结果。判决只有这一个函数。 */
export function gate2P(per, games, pool) {
  const names = P2_NAMES.filter((k) => per && typeof per[k] === 'number');
  const missing = P2_NAMES.filter((k) => !per || typeof per[k] !== 'number');
  const low = Number(games);
  const no = (why) => ({ verdict: 'unjudged', structural: [], behind: [], missing: missing, games: low, why: why });
  if (!Number.isFinite(low) || low < GATE2P.minGames) return no('剂量 ' + games + ' 局/格 < ' + GATE2P.minGames + ' 局/格 ⇒ 分不出结构性零与噪声');
  if (missing.length) return no('缺 ' + missing.length + ' 格读数（' + missing.slice(0, 4).join(' ') + '）');
  if (!pool) return no('没有现役池同格分布 ⇒ 本条判据不成立（不许退化成绝对 50% 口径，那等于换了一把尺）');
  const se = function (p) { return GATE2P.se95 * Math.sqrt(Math.max(p * (1 - p), 1e-9) / low); };
  const structural = [], behind = [];
  for (const k of names) {
    const d = pool[k];
    if (!d) continue;
    if (per[k] === 0 && d.med >= GATE2P.structuralMed) structural.push(k);
    else if (per[k] + se(per[k]) < d.p10) behind.push(k);
  }
  const why = [];
  if (structural.length) why.push('结构性零 ' + structural.length + ' 格（' + structural.map(function (k) { return k + ' 0 胜 ‖ 池同格中位 ' + (pool[k].med * 100).toFixed(0) + '%'; }).join(' ‖ ') + '）');
  if (behind.length >= GATE2P.behindCells) why.push('成片落后 ' + behind.length + ' 格（' + behind.map(function (k) { return k + ' ' + (per[k] * 100).toFixed(0) + '% < 池 P10 ' + (pool[k].p10 * 100).toFixed(0) + '%'; }).join(' ‖ ') + '）');
  return {
    verdict: why.length ? 'block' : 'pass', structural: structural, behind: behind, missing: missing, games: low,
    why: why.join(' ‖ ') || ('无结构性零 ‖ 成片落后 ' + behind.length + ' 格（线 ' + GATE2P.behindCells + '）')
  };
}

const directPath = process.argv[1] ? pathToFileURL(process.argv[1]).href : '';
if (directPath === import.meta.url) {
  const distPath = process.argv[2];
  if (!distPath || process.argv.length > 3) {
    console.error('用法：node tools/p2-baselines.mjs <champion-map/data/page/pool-2p-dist.tsv>');
    process.exit(64);
  }
  const dist = loadPool2P(distPath);
  const lines = readFileSync(distPath, 'utf8').replace(/\r/g, '').split('\n').filter((l) => l.trim());
  const header = lines[0].split('\t');
  const iGames = header.indexOf('games'), iN = header.indexOf('n');
  if (iGames < 0 || iN < 0) {
    console.error('⛔ ' + distPath + ' 缺 games/n 列 ⇒ 无法核对相对分母的剂量与池规模');
    process.exit(2);
  }
  const rows = lines.slice(1).map((row) => row.split('\t'));
  const games = Array.from(new Set(rows.map((row) => Number(row[iGames]))));
  const sizes = Array.from(new Set(rows.map((row) => Number(row[iN]))));
  if (games.length !== 1 || games[0] < GATE2P.minGames) {
    console.error('⛔ ' + distPath + ' 的每格剂量不是同一无关值且不低于 ' + GATE2P.minGames + '（读到 ' + games.join(' ') + '）');
    process.exit(2);
  }
  if (sizes.length !== 1 || sizes[0] <= 0) {
    console.error('⛔ ' + distPath + ' 的池规模 n 不唯一或不为正（读到 ' + sizes.join(' ') + '）');
    process.exit(2);
  }
  console.log('2P 相对分母 OK: path=' + distPath + ' cells=' + Object.keys(dist).length + ' poolN=' + sizes[0] + ' games=' + games[0] + ' poolSig=' + currentPoolSig());
}
