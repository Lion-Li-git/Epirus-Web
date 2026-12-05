#!/usr/bin/env node
/* game-availability.mjs — 「表面会说」与「桌上真见得到」差多少（12-05 夜班 · 用户口径修正后新建）
 *
 * 动因（用户 12-05 03:5x）：「之前 ds 测出来对局里有效广度实际上比表面的覆盖率低得多，中位对局常常只剩
 *   ジ/枪/反弹/狙击」。在册那把尺确实量不到这一维：
 *   · `pool-skill-report` 的 `coverage[k]` = **120 格里有几格**把这一手打到 ≥3 次（`COVERTH=3`）——格是"对手×席位"的切片，
 *     不是"一桌对局"；`DGW64-PPO` 的 `railgun` 只有 3 格 / 16 次，读起来像"会"，一桌里可能一辈子见不到。
 *   · 在册 `G_eff`（`evo.js:4132 mirrorHealth`）是**跨局汇总分布的熵**——`keyCount` 在所有局之间累加
 *     （`evo.js:4147/4171`），所以"20 局里出现 1 次"与"每局都出现"在并集里都算"会"。
 *   · 前人的每局尺：`docs/debug/tier-census.mjs` 的 `perGameKinds`（**池装配**口径、含人类席另算）、
 *     `FINDING-2026-11-12-night2` 的 `env-matrix.mjs`（**生成器已删**，量的是格内并集 2~7 种）
 *     ⇒ **没有一把是"整池 × 单包 × 逐局"**。这把补的就是那一格。
 *
 * 尺的定义（引用时必须带上，这是一条**新列族** `gk*` / `av_*`，与 `G_eff`/`coverage` 不同名也不同分母）：
 *   桌 = 在册 `arena2` 冻结桌（11 格 n×hp 档 × 每格 N 局，局号 `200000 + s*1000 + g`、盐 5077，与臂的终局桌同批）；
 *   每局只数**被测席自己**的 `action` 事件、**非ジ**（`arena2.playOne` 的 `cat`，与被考卷判据同源）；
 *   `gkMed` = 每局非ジ种类数的**中位数**（0 也算一局）；`av_<key>` = **这一手至少在桌面上出现一次的局占比**。
 *   温度默认 0.15 = 出厂评估口径。
 *
 * 三条自证（少一条读数不能引）：
 *   ① **同批对账**：本工具逐局聚合的夺1 必须与 `A2.evalParams(phase:'frozen')` 同一行差 <1e-12，否则 exit 8
 *     （抄错局号/盐 = 量的不是那张考卷，见 `chain-price.mjs:159-171` 同型条款）；
 *   ② **接线自证**：逐枚走 `A2.verifyWired`，2.0 前向没真被叫到就 exit 7；
 *   ③ **逐位可复现**：同一批跑两遍所有统计量逐字相同，不一致 exit 9。
 *
 * 用法：node training/proto2/game-availability.mjs [--packs=all|a.bak,b.bak] [--games=20] [--temp=0.15]
 *        [--line=0.20] [--out=scratch/game-availability.tsv] [--shapes-out=scratch/game-availability-shapes.tsv]
 *        [--twice=1] [--quiet=1]
 * 只读，不改引擎、不加门、不动冠军槽。
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sandbox, loadChamp, rejectUnknownFlags, readChampPool } from '../../tools/audit-lib.mjs';
import { install, readPack2, packCfgExit } from './arch2.mjs';
import { createArena2 } from './arena2.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const FROZEN_BASE = 200000, FROZEN_SALT = 5077;

const loadPool = () => readChampPool(ROOT);

/* 逐局量一枚包：返回 { games, first, gk*:每局非ジ种类, av:每键可得性, byShape:每格, cat:并集出手数 } */
function measure(A2, W2, sel, gps) {
  const JI = W2.EpirusRules.SK.JI;
  const shapes = A2.shapes, nS = shapes.length;
  const perGame = [];
  const cat = {};
  let firstSum = 0, clean = 0, acts = 0, rounds = 0;
  for (let s = 0; s < nS; s++) {
    for (let g = 0; g < gps; g++) {
      const r = A2.playOne(sel, s, FROZEN_BASE + s * 1000 + g, FROZEN_SALT);
      const ks = [];
      let na = 0;
      for (const k in r.cat) { if (k !== JI) { ks.push(k); na += r.cat[k]; cat[k] = (cat[k] || 0) + r.cat[k]; } }
      perGame.push({ shape: r.shape, ks, nonjiActs: na, win: r.win, clean: r.clean });
      firstSum += r.scoreFirst; clean += r.clean ? 1 : 0; acts += r.acts; rounds += r.rounds;
    }
  }
  const G = Math.max(1, perGame.length);
  const counts = perGame.map((p) => p.ks.length).sort((a, b) => a - b);
  const q = (x) => counts[Math.min(counts.length - 1, Math.floor(x * counts.length))];
  const gamesWith = {};
  const shapeGames = {};
  const shapeWith = {};
  for (const p of perGame) {
    for (const k of p.ks) gamesWith[k] = (gamesWith[k] || 0) + 1;
    const sg = shapeGames[p.shape] || (shapeGames[p.shape] = { g: 0, w: 0, ks: [] });
    sg.g++; sg.w += p.win ? 1 : 0; sg.ks.push(p.ks.length);
    const sw = shapeWith[p.shape] || (shapeWith[p.shape] = {});
    for (const k of p.ks) sw[k] = (sw[k] || 0) + 1;
  }
  const tot = Object.keys(cat).reduce((a, k) => a + cat[k], 0);
  const rank = Object.keys(cat).sort((a, b) => cat[b] - cat[a]);
  const share = (n) => rank.slice(0, n).reduce((a, k) => a + cat[k], 0) / Math.max(1, tot);
  /* `home_<key>` = 这一手**在哪张桌上最常见、常见到什么程度**（新列族：`avBest` 与它的桌名）。
   * 为什么要它：D 队列实测（12-05 04:0x）——我按"池内已证的家的桌"给 `proto` 加权 `5:multi4@4`，
   * 结果这一手在该格**一次没出**，却在没加权的 `2:long` 从 15% 涨到 **50%**；同 seed 的均衡对照 `proto` 全 0
   * ⇒ "家"是 **(包, 键)** 的性质，不是键的性质。只看全局 `av` 会把这种"有家的变招"读成"没有"。 */
  const home = {};
  for (const k of rank) {
    let bv = -1, bs = '—';
    for (const sh of Object.keys(shapeGames)) {
      const v = ((shapeWith[sh] || {})[k] || 0) / Math.max(1, shapeGames[sh].g);
      if (v > bv) { bv = v; bs = sh; }
    }
    home[k] = { shape: bs, v: bv };
  }
  /* 风格读数：有几门**非核心**键在自己的桌上 ≥50%（核心七张几乎人人都有家，不算风格） */
  const CORE = ['ji', 'gun', 'snipe', 'reflect', 'bagua', 'guard', 'sword'];
  const nHome = rank.filter((k) => CORE.indexOf(k) < 0 && home[k].v >= 0.5).length;
  return {
    games: G, firstScore: firstSum / G, firstWin: perGame.filter((p) => p.win).length / G, clean: clean / G,
    actsPerGame: acts / G, roundsPerGame: rounds / G,
    gkMed: q(0.5), gkP10: q(0.1), gkP90: q(0.9), gkMean: counts.reduce((a, b) => a + b, 0) / counts.length,
    gkZeroRate: counts.filter((x) => x === 0).length / counts.length,
    unionArena: rank.length, top1Share: share(1), top4Share: share(4),
    top1Key: rank[0] || '—', top4Keys: rank.slice(0, 4).join('/'),
    av: Object.keys(gamesWith).reduce((o, k) => (o[k] = gamesWith[k] / G, o), {}),
    home, nHome,
    cat, byShape: shapeGames, shapeWith,
  };
}

/* 选 chooser：默认考卷档（ε=0，与 arena2/臂 meta 同批）；`--prod=1` = 困难档顶点 ε（字面值一律从 `bots.js DIFF_TIERS` 读） */
function selOf(A2, W2, pp, opts) {
  if (!opts.prod) return A2.chooserOf(pp, opts.temp);
  const B = W2.EpirusBots, tiers = (B && B.DIFF_TIERS) || [];
  const t = tiers.find((x) => x && x.id === 'lv:hard');
  if (!t || !(Number(t.eps) > 0)) {
    const msg = '⛔ --prod=1 但 `bots.js DIFF_TIERS` 里读不到 lv:hard 的 ε>0 ⇒ 不许静默退回考卷档';
    if (opts.cli) { console.error(msg); process.exit(2); }
    throw new Error(msg);
  }
  return W2.EpirusTrainer.policyChooserN(pp, opts.temp, Number(t.eps), Number(t.epsK) || 5, t.epsMode || 'soft');
}

export function availabilityOf(entries, opt = {}) {
  const gps = Math.max(2, Number(opt.games || 20) || 20);
  const temp = Number(opt.temp || 0.15) || 0.15;
  const line = opt.line != null ? Number(opt.line) : 0.20;
  const strat = opt.strat != null ? String(opt.strat) : 'mild';
  const prod = !!opt.prod;
  const stratOn = strat !== '0';
  const stratCap = strat === 'mild' ? 2 : undefined;
  const stratMix = strat === 'mild' ? 0.5 : undefined;
  const W = sandbox(ROOT);
  const refParams = Float64Array.from(loadChamp(W, 'js/bundled-champion-3p.js', ''));
  const W2 = sandbox(ROOT);
  let installed = null;
  const rows = [];
  const keyOrder = new Set();
  const fail = (code, msg) => {
    if (installed) { installed.restore(); installed = null; }
    if (opt.cli) { console.error(msg); process.exit(code); }
    throw new Error(msg);
  };
  for (const m of entries) {
    const path = m.path.startsWith('/') || /^[A-Za-z]:/.test(m.path) ? m.path : join(ROOT, m.path);
    let raw;
    try { raw = readPack2(path); } catch (e) {
      if (opt.allowLegacy) continue;
      fail(7, '⛔ 读不出 ' + path + '：' + String(e && e.message).slice(0, 90) + ' ⇒ 少一行就是假对照，整表不交');
    }
    const got = packCfgExit(raw, path);
    if (installed) installed.restore();
    installed = install(W2, Object.assign({ mutMode: 'seg' }, got.cfg));
    const pp = W2.EpirusPolicy.unpack(raw, true);
    if (!pp) fail(7, '⛔ ' + path + '：unpack 不出（v=' + raw.v + '）⇒ 这一行不能印');
    const A2 = createArena2(W2, { refParams, temp, highN: 1, stratified: stratOn, stratCap, stratMix });
    const w = A2.verifyWired(pp, { temp });
    if (!w.ok) fail(7, '⛔ ' + m.id + ' 接线没生效（forwardCands +' + w.forwards + ' ‖ chooseCandidates ' + w.chooseCandidatesCalls + '）⇒ 这一行不能印');
    const sel = selOf(A2, W2, pp, { prod, temp, cli: !!opt.cli });
    const r = measure(A2, W2, sel, gps);
    /* ① 同批对账（走 `evalChooser(sel)` 而不是 `evalParams`，否则 `--prod=1` 时两端 chooser 不同形，对账会假红） */
    const chk = A2.evalChooser(sel, { phase: 'frozen', gamesPerShape: gps, temp, cur: 'first' });
    r.chkDiff = Math.abs(chk.firstScore - r.firstScore);
    r.chkGames = chk.games;
    if (!(r.chkDiff < 1e-12) || chk.games !== r.games) {
      fail(8, '⛔ ' + m.id + '：逐局聚合与 `evalParams(frozen)` 不同批（差 ' + r.chkDiff.toExponential(2) + ' ‖ 局数 ' + r.games + '/' + chk.games + '）⇒ 本表作废');
    }
    for (const k of Object.keys(r.av)) keyOrder.add(k);
    rows.push(Object.assign({ id: m.id, tier: m.tier || '?', wired: '+' + w.forwards + '/' + w.chooseCandidatesCalls }, r));
    if (opt.onRow) opt.onRow(rows[rows.length - 1]);
  }
  if (installed) installed.restore();
  if (!rows.length) fail(6, '⛔ 一粒都没量到');
  const keys = Array.from(keyOrder).sort();
  const poolAv = {};
  for (const k of keys) { const a = rows.map((r) => r.av[k] || 0); poolAv[k] = a.reduce((x, y) => x + y, 0) / a.length; }
  const shapeNames = Object.keys(rows[0].byShape).sort();
  return { rows, keys, poolAv, shapeNames, gps, temp, line, strat, prod };
}

const DIRECT = process.argv[1] && /game-availability\.mjs$/.test(process.argv[1]);
if (DIRECT) {
  const argv = process.argv.slice(2);
  rejectUnknownFlags(argv, ['packs', 'games', 'temp', 'line', 'out', 'shapes-out', 'win-out', 'keys', 'twice', 'quiet', 'strat', 'prod'], 'game-availability');
  const arg = (k, d) => { const a = argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
  const GPS = Math.max(2, Number(arg('games', 20)) || 20);
  const TEMP = Number(arg('temp', 0.15)) || 0.15;
  const LINE = Number(arg('line', 0.20));          /* 可得性线：一手里至少 20% 的桌面上见得到，才算"这一桌风格里有它" */
  const OUT = arg('out', 'scratch/game-availability.tsv');
  const SHAPES_OUT = arg('shapes-out', 'scratch/game-availability-shapes.tsv');
  const WIN_OUT = arg('win-out', 'scratch/game-availability-shapewin.tsv');
  const TWICE = String(arg('twice', '')) === '1';
  const QUIET = String(arg('quiet', '')) === '1';
  const STRAT = String(arg('strat', 'mild'));
  if (['0', 'full', 'mild'].indexOf(STRAT) < 0) { console.error('⛔ --strat 只认 0|full|mild（收到 ' + STRAT + '）'); process.exit(2); }
  const PROD = String(arg('prod', '')) === '1';

  const CALIBER_NOTE = PROD ? '产品困难档（ε 从 bots.js DIFF_TIERS 读，不含前 3 回合斜坡）' : '考卷档 ε=0';
  console.log('# game-availability ‖ 桌 = arena2 冻结桌 ' + STRAT + ' ‖ temp=' + TEMP + ' ‖ 口径 = ' + CALIBER_NOTE + ' ‖ 每格 ' + GPS + ' 局');

  const pool = String(arg('packs', 'all')) === 'all' ? loadPool()
    : String(arg('packs')).split(',').filter(Boolean).map((p) => ({ id: p.replace(/^.*[\\/]/, '').replace(/\.bak$/, ''), path: p, tier: '?' }));
  const res = availabilityOf(pool, {
    games: GPS, temp: TEMP, line: LINE, strat: STRAT, prod: PROD, cli: true,
    onRow: QUIET ? null : (r) => console.log('  …' + r.id.padEnd(24) + ' 每局非ジ种类 中位 ' + r.gkMed + '（P10 ' + r.gkP10 + ' ‖ P90 ' + r.gkP90 + '） ‖ 并集 ' + r.unionArena + ' ‖ top4 ' + (100 * r.top4Share).toFixed(0) + '% [' + r.top4Keys + '] ‖ 夺1 ' + (100 * r.firstWin).toFixed(0) + '%'),
  });
  const { rows, keys, poolAv, shapeNames } = res;

/* ===== 落盘 ===== */
function writeTsv(file, head, lines) {
  const dir = dirname(file);
  if (dir && !existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(file, [head.join('\t')].concat(lines).join('\n') + '\n', 'utf8');
}
writeTsv(join(ROOT, OUT), ['pack', 'tier', 'games', 'gkMed', 'gkP10', 'gkP90', 'gkMean', 'gkZeroRate', 'unionArena', 'top1Key', 'top1Share', 'top4Share', 'top4Keys', 'firstWin', 'clean', 'actsPerGame', 'roundsPerGame', 'nHome'].concat(keys.map((k) => 'av_' + k)).concat(keys.map((k) => 'home_' + k)),
  rows.map((r) => [r.id, r.tier, r.games, r.gkMed, r.gkP10, r.gkP90, r.gkMean.toFixed(2), r.gkZeroRate.toFixed(3), r.unionArena, r.top1Key, r.top1Share.toFixed(3), r.top4Share.toFixed(3), r.top4Keys, r.firstWin.toFixed(3), r.clean.toFixed(3), r.actsPerGame.toFixed(2), r.roundsPerGame.toFixed(1), r.nHome]
    .concat(keys.map((k) => ((r.av[k] || 0) * 100).toFixed(0)))
    .concat(keys.map((k) => (r.home[k] ? r.home[k].shape + ':' + (100 * r.home[k].v).toFixed(0) : ''))).join('\t')));
const sl = [];
const wl = [];
for (const r of rows) for (const sh of shapeNames) {
  const sw = r.shapeWith[sh] || {}; const g = r.byShape[sh].g;
  wl.push([r.id, r.tier, sh, g, (100 * r.byShape[sh].w / g).toFixed(1), (r.byShape[sh].g ? r.byShape[sh].ks.reduce((a, b) => a + b, 0) / g : 0).toFixed(2)].join('\t'));
  for (const k of keys) if ((sw[k] || 0) > 0) sl.push([r.id, sh, k, g, sw[k], (100 * sw[k] / g).toFixed(0)].join('\t'));
}
writeTsv(join(ROOT, SHAPES_OUT), ['pack', 'shape', 'key', 'gamesInShape', 'gamesWith', 'availPct'], sl);
writeTsv(join(ROOT, WIN_OUT), ['pack', 'tier', 'shape', 'games', 'firstWinPct', 'kindsPerGameMean'], wl);
console.log('\n[out] ' + OUT + '（' + rows.length + ' 行） ‖ ' + SHAPES_OUT + '（' + sl.length + ' 行） ‖ ' + WIN_OUT + '（' + wl.length + ' 行）');

/* ===== 在册那把尺并排读：stage1 coverage（120 格里 ≥3 次的格数） ===== */
const SRRoot = join(ROOT, 'champion-map/data/skill-report');
const regCov = {};
for (const r of rows) {
  const f = join(SRRoot, r.id + '.json');
  if (!existsSync(f)) { regCov[r.id] = null; continue; }
  try { regCov[r.id] = JSON.parse(readFileSync(f, 'utf8')).stage1 || null; } catch (e) { regCov[r.id] = null; }
}
function covCount(k) { let n = 0; for (const r of rows) { const s1 = regCov[r.id]; if (s1 && s1.coverage && (s1.coverage[k] || 0) > 0) n++; } return n; }
function usesSum(k) { let n = 0; for (const r of rows) { const s1 = regCov[r.id]; if (s1 && s1.totalUses) n += (s1.totalUses[k] || 0); } return n; }

const srt = (a, b) => a - b;
const med = (arr) => { const a = arr.slice().sort(srt); return a[a.length >> 1]; };
const gkAll = rows.map((r) => r.gkMed), unAll = rows.map((r) => r.unionArena);
console.log('\n## 头条：每桌一局的宽度 vs 跨局并集的宽度（n=' + rows.length + ' 枚 · 每枚 ' + GPS + ' 局/格 × ' + shapeNames.length + ' 格 = ' + rows[0].games + ' 局）');
console.log('   每局非ジ种类（中位）：池内中位 ' + med(gkAll) + '（P10 ' + srt1(rows, 'gkP10') + ' ‖ P90 ' + srt1(rows, 'gkP90') + ' ‖ 最大 ' + Math.max.apply(null, gkAll) + '）');
console.log('   跨局并集（同定义 kindN）：池内中位 ' + med(unAll) + '（最大 ' + Math.max.apply(null, unAll) + '）');
console.log('   ⇒ 比值 ' + (med(unAll) / Math.max(1, med(gkAll))).toFixed(2) + '×：并集把"偶尔露一手"和"每桌都靠它"记成同一个"会"');
console.log('   每局 0 种非ジ的局占比：池内中位 ' + (100 * med(rows.map((r) => r.gkZeroRate))).toFixed(1) + '% ‖ top4 键占比中位 ' + (100 * med(rows.map((r) => r.top4Share))).toFixed(1) + '%');
console.log('   「有家的变招」数（非核心键在某格 ≥50%）：池内中位 ' + med(rows.map((r) => r.nHome)) + '（最大 ' + Math.max.apply(null, rows.map((r) => r.nHome)) + ' ‖ 为 0 的有 ' + rows.filter((r) => r.nHome === 0).length + ' 枚）');
console.log('   中位对局里真正常见的键（池均可得性 ≥50%）：' + keys.filter((k) => poolAv[k] >= 0.5).map((k) => k + ' ' + (100 * poolAv[k]).toFixed(0) + '%').join(' ‖ '));

console.log('\n## 键级三列同看（在册 stage1 格覆盖 ‖ 我的逐局并集 ‖ 对局内可得性）');
console.log('键 ‖ stage1 有格的包数 ‖ stage1 总次数 ‖ 并集≥1 的包数 ‖ 可得性≥' + (100 * LINE).toFixed(0) + '% 的包数 ‖ 池均可得性 ‖ 最高单格可得性（哪张桌）');
const sortedKeys = keys.slice().sort((a, b) => (covCount(b) - covCount(a)) || (poolAv[b] - poolAv[a]));
for (const k of sortedKeys) {
  const nU = rows.filter((r) => (r.cat[k] || 0) > 0).length;
  const nA = rows.filter((r) => (r.av[k] || 0) >= LINE).length;
  let best = { sh: '—', v: -1 };
  for (const r of rows) for (const sh of shapeNames) { const sw = (r.shapeWith[sh] || {})[k] || 0; const g = r.byShape[sh].g; if (sw / g > best.v) best = { sh: r.id + '@' + sh, v: sw / g }; }
  console.log(String(k).padEnd(11) + '‖ ' + String(covCount(k)).padStart(3) + ' ‖ ' + String(usesSum(k)).padStart(6) + ' ‖ ' + String(nU).padStart(3) + ' ‖ ' + String(nA).padStart(3) + ' ‖ ' +
    (100 * poolAv[k]).toFixed(1).padStart(5) + '% ‖ ' + (100 * best.v).toFixed(0) + '% (' + best.sh + ')');
}

if (TWICE) {
  /* ③ 逐位可复现：只重跑第一枚，统计量逐字相同 */
  const res2 = availabilityOf([pool[0]], { games: GPS, temp: TEMP, line: LINE, strat: STRAT, prod: PROD, cli: true });
  const r2 = res2.rows[0];
  const s1 = JSON.stringify([rows[0].gkMed, rows[0].unionArena, rows[0].top4Share, rows[0].av]);
  const s2 = JSON.stringify([r2.gkMed, r2.unionArena, r2.top4Share, r2.av]);
  console.log('\n[复现自证] ' + rows[0].id + ' 重跑逐字相同：' + (s1 === s2 ? 'PASS' : 'FAIL'));
  if (s1 !== s2) process.exit(9);
}

function srt1(arr, f) { const a = arr.map((r) => r[f]).sort(srt); return a[a.length >> 1]; }
console.log('\n（口径：每局 = 被测席自己的 action 事件、非ジ；分母 = 局数不是格数；温度 ' + TEMP + ' ‖ 桌 = arena2 冻结桌 ' + STRAT + ' ‖ `av_*`/`gk*` 是新列族，别与 `G_eff`/`coverage` 混引）');
}
