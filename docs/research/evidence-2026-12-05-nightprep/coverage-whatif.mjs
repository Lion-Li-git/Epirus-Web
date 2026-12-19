/* docs/research/evidence-2026-12-05-nightprep/coverage-whatif.mjs — 换包前后的池覆盖 what-if
 *
 * 为什么要有它：§155 的判据是"**有多少枚包会用**"这个**池级**计数，而 `pool-skill-report` 只逐枚出数，
 * `champion-gate --pool` 只量当前池不判红绿且要跑 7 分钟。换一枚包之前必须当场回答
 * "覆盖有没有倒退"，否则就是把用户那句"不倒退"当口头保证。
 *
 * 目标值**不在本文件里维护**（AGENTS §4 一份实现）：从 `docs/METHODOLOGY.md` §155.2 的表解析，
 * 解析不到就响亮失败（§3），不许退成"没有目标"。
 *
 * 用法：node coverage-whatif.mjs [--dir=champion-map/data/skill-report]
 *        [--swap=退役id:候选报告.json[,退役id:候选报告.json]] [--keys=a,b] [--quiet]
 *        [--evictable]   # 池固定枚数下"顶掉谁不丢目标键"的账（每枚列出它独占的 §155 键）
 * 退出码：0 = 跑完 ‖ 2 = 输入不齐/目标表解析失败（宁可红不许假绿）
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const flag = (n, d) => { const h = process.argv.find((a) => a.startsWith('--' + n + '=')); return h ? h.split('=').slice(1).join('=') : d; };
const DIR = resolve(ROOT, flag('dir', 'champion-map/data/skill-report'));
const SWAP = flag('swap', '');
const ADD = flag('add', '');
const ADD_TIER = flag('addTier', '');
const ONLY = flag('keys', '').split(',').map((s) => s.trim()).filter(Boolean);

function readReport(p) {
  const f = resolve(ROOT, p);
  if (!existsSync(f)) { console.error('⛔ 报告不在盘上：' + f); process.exit(2); }
  const j = JSON.parse(readFileSync(f, 'utf8'));
  if (!j.stage1 || !j.stage1.coverage) { console.error('⛔ 报告没有 stage1.coverage：' + f); process.exit(2); }
  if (j.rulesFingerprint && j.rulesFingerprint !== base_rules()) console.error('⚠ ' + p + ' 的规则指纹 ' + j.rulesFingerprint + ' 与池表批次不一致（夹具换代就别混表）');
  return j;
}
function base_rules() {
  try { return JSON.parse(readFileSync(join(DIR, readPool()[0].id + '.json'), 'utf8')).rulesFingerprint || ''; } catch (e) { return ''; }
}

/* ── 目标表：单一来源 = METHODOLOGY §155.2 ───────────────────────────── */
/* 比例口径（用户 12-06 更正：达标是按比例，不是固定枚数）：
 *   §155.2 的表第二列写的是比值（`10/36 ≈ 27.8%` 或 `1/5`），线 = round(N × ratio)；
 *   解析不到比值就退化成绝对数（老格式），并在输出里明写用的是哪一种 —— 不许静默换口径。 */
const RATIO_NOTES = [];
function readTargets() {
  const md = readFileSync(join(ROOT, 'docs/METHODOLOGY.md'), 'utf8').replace(/\r/g, '');
  const sec = md.split('\n');
  const start = sec.findIndex((l) => /^###\s+155\.2/.test(l));
  if (start < 0) { console.error('⛔ METHODOLOGY.md 里找不到 §155.2 目标表 ⇒ 判据源漂移，拒绝假装没目标'); process.exit(2); }
  let end = sec.findIndex((l, i) => i > start && /^#{2,3}\s/.test(l));
  if (end < 0) end = sec.length;
  const out = {};
  for (const l of sec.slice(start, end)) {
    if (!l.startsWith('|')) continue;
    const cells = l.split('|').map((x) => x.trim());
    if (cells.length < 3) continue;
    const keys = [...cells[1].matchAll(/`([A-Za-z_]+)`/g)].map((m) => m[1]);
    if (!keys.length) continue;
    const frac = cells[2].match(/(\d+)\s*\/\s*(\d+)/);
    const pct = cells[2].match(/([\d.]+)\s*%/);
    const abs = cells[2].match(/^(?:\*\*)?(\d+)(?:\*\*)?$/);
    for (const k of keys) {
      if (pct) out[k] = { ratio: Number(pct[1]) / 100 };
      else if (frac) out[k] = { ratio: Number(frac[1]) / Number(frac[2]) };
      else if (abs) out[k] = { fixed: Number(abs[1]) };
      else out[k] = null;
    }
  }
  if (!Object.keys(out).length) { console.error('⛔ §155.2 表格里一个键都没解析出来 ⇒ 表结构变了，本量具该修而不是静默返回空'); process.exit(2); }
  return out;
}

/* ── 池成员 + 逐枚 stage1 覆盖 ─────────────────────────────────────── */
function readPool() {
  const t = readFileSync(join(ROOT, 'champion-map/data/page/pool-members.tsv'), 'utf8').replace(/\r/g, '').trim().split('\n');
  const head = t[0].split('\t');
  const col = Object.fromEntries(head.map((h, i) => [h, i]));
  return t.slice(1).map((l) => { const c = l.split('\t'); return { id: c[col.id], tier: c[col.tier], path: c[col.path] }; })
    .filter((r) => r.id && r.id !== 'id');
}
function covOf(id) {
  const f = join(DIR, id + '.json');
  if (!existsSync(f)) return null;
  const j = JSON.parse(readFileSync(f, 'utf8'));
  if (!j.stage1 || !j.stage1.coverage) return null;
  return { tier: j.tier || '?', cov: j.stage1.coverage, cl: j.stage1.closure || {} };
}
function counts(rows) {
  const c = {};
  for (const r of rows) for (const [k, v] of Object.entries(r.cov)) if (v > 0) c[k] = (c[k] || 0) + 1;
  return c;
}

const TARGET = readTargets();
/* 线 = 按比例取整（口径来自 §155.2）；老格式（绝对枚数）退化成固定线并明写 */
function lineOf(k, N) {
  const t = TARGET[k];
  if (!t) return null;
  if (t.ratio !== undefined) return Math.round(N * t.ratio);
  return t.fixed;
}

const pool = readPool();
const base = [];
const missing = [];
for (const p of pool) { const c = covOf(p.id); if (c) base.push({ id: p.id, tier: p.tier, cov: c.cov, cl: c.cl }); else missing.push(p.id); }
if (missing.length) { console.error('⛔ 这些在册枚没有可读的 stage1 报告：' + missing.join(',')); process.exit(2); }

const swaps = [];
const adds = [];
for (const s of SWAP.split(',').map((x) => x.trim()).filter(Boolean)) {
  const [retireId, candReport] = s.split(':');
  if (!retireId || !candReport) { console.error('⛔ --swap 格式是 退役id:候选报告.json：' + s); process.exit(2); }
  const j = readReport(candReport);
  const hit = base.filter((r) => r.id === retireId);
  if (hit.length !== 1) { console.error('⛔ 退役对象 ' + retireId + ' 在池表里匹配到 ' + hit.length + ' 枚'); process.exit(2); }
  swaps.push({ retireId, retire: hit[0], cand: { id: j.id, tier: hit[0].tier, cov: j.stage1.coverage, cl: j.stage1.closure || {} }, replaced: false });
}
/* `--add=<报告.json[,…]>`：**纯加入**（用户 12-05 23:2x 放宽——入池不必一对一替换）。
 * 池枚数 +1 ⇒ 覆盖只增不减，但难度阶梯要另测（probe-diff-ladder），所以这里照样把每枚的增量印出来。 */
for (const a of ADD.split(',').map((x) => x.trim()).filter(Boolean)) {
  const j = readReport(a);
  const tier = j.tier === 'candidate' ? (ADD_TIER || '?') : (j.tier || '?');
  if (base.some((r) => r.id === j.id)) { console.error('⛔ --add 的 ' + j.id + ' 与在册枚同名（那就该用 --swap）'); process.exit(2); }
  adds.push({ id: j.id, tier, cov: j.stage1.coverage, cl: j.stage1.closure || {} });
}
const after = base.slice();
for (const s of swaps) { if (s.replaced) continue; const i = after.findIndex((r) => r.id === s.retireId); after.splice(i, 1, s.cand); }
for (const a of adds) after.push(a);

const cBefore = counts(base), cAfter = counts(after);
const keys = [...new Set(Object.keys(cBefore).concat(Object.keys(cAfter)))]
  .filter((k) => (ONLY.length ? ONLY.includes(k) : lineOf(k, base.length) !== null))
  .sort((a, b) => ((cAfter[b] || 0) - (cBefore[b] || 0)) || ((lineOf(b, base.length) ?? 0) - (lineOf(a, base.length) ?? 0)) || a.localeCompare(b));

console.log('池 ' + base.length + ' 枚 ‖ 报告目录 ' + DIR.replace(ROOT + '/', '') + ' ‖ 目标来源 METHODOLOGY §155.2');
if (swaps.length) for (const s of swaps) console.log('换包：-' + s.retireId + '（' + s.retire.tier + '） → +' + s.cand.id);
for (const a of adds) console.log('纯加入：+' + a.id + '（' + a.tier + '，池 ' + base.length + '→' + after.length + '）');
console.log('\n键          现  换后  Δ   目标  缺口   判读');
let regress = 0, trimmed = 0;
for (const k of keys) {
  const b = cBefore[k] || 0, a = cAfter[k] || 0, t = lineOf(k, after.length);
  const d = a - b;
  /* 判读按"是否跌破线"而不是"枚数有没有少"（D-42）：
     跌破线 = 真倒退；线上减少 = 只是削掉冗余票（§155.2 明写超出目标的部分不是资产）。 */
  const broke = (b >= t && a < t);
  if (broke) regress++; else if (d < 0) trimmed++;
  const verdict = broke ? '⛔跌破线' : (d < 0 ? (a >= t ? '↘削冗余' : '⛔倒退') : (d > 0 ? '↑净增' : '='));
  const met = a >= t;
  console.log(k.padEnd(11) + String(b).padStart(3) + String(a).padStart(5) + String(d >= 0 ? '+' + d : d).padStart(5)
    + String(t).padStart(5) + String(t - a > 0 ? t - a : 0).padStart(6) + '   ' + verdict + (met ? '  ✔达标' : '  ✗差 ' + (t - a)));
}
console.log('\n倒退键数 = ' + regress + (regress ? '  ⇒ 按用户 12-05 23:0x 裁量①，这一换**不成立**' : '  ⇒ 覆盖不倒退（裁量①过）'));
const base0 = Object.entries(cBefore).filter(([k]) => lineOf(k, base.length) !== null).sort().map(([k, v]) => k + '=' + v).join(' ');
console.log('现账快照：' + base0);

/* 闭环枚数（同一份 skill-report 里存的 `closure.charge` / `closure.firestorm`，阈值取自 audit-lib 的线）
 * ⇒ 用户 12-05 白班把"推进珠闭环/天火闭环"列为目标，换包时这两枚数也不许掉。 */
if (swaps.length || adds.length) {
  const loopCount = (rows, which, min) => rows.reduce((n, r) => {
    const c = r.cl && r.cl[which]; return n + (c && c.rate != null && c.rate >= min ? 1 : 0);
  }, 0);
  const nb0 = loopCount(base, 'charge', 0.50), nf0 = loopCount(base, 'firestorm', 0.75);
  const nb1 = loopCount(after, 'charge', 0.50), nf1 = loopCount(after, 'firestorm', 0.75);
  console.log('闭环枚数：珠≥50% ' + nb0 + ' → ' + nb1 + '（Δ' + (nb1 - nb0) + '） ‖ 天火≥75% ' + nf0 + ' → ' + nf1 + '（Δ' + (nf1 - nf0) + '）'
    + ((nb1 < nb0 || nf1 < nf0) ? '  ⇒ ⚠ 有闭环包被换掉，需在交接里明写代价' : '  ⇒ 闭环不倒退'));
}

/* ── 可顶替账：池固定枚数 ⇒ 净增只能靠顶掉"不独占目标键"的成员 ─────────── */
if (process.argv.includes('--evictable')) {
  const cover = {};
  for (const k of keys) cover[k] = base.filter((r) => (r.cov[k] || 0) > 0).map((r) => r.id);
  const rows = base.map((r) => {
    const any = keys.filter((k) => (r.cov[k] || 0) > 0);
    return { id: r.id, tier: r.tier, any, uniq: any.filter((k) => cover[k].length === 1) };
  }).sort((a, b) => a.uniq.length - b.uniq.length || a.any.length - b.any.length || a.id.localeCompare(b.id));
  console.log('\n== 逐枚：覆盖的目标键数 / 顶掉它就掉数的独占键 ==');
  for (const r of rows) console.log(r.id.padEnd(22) + r.tier.padEnd(6) + ' 目标键 ' + String(r.any.length).padStart(2) + ' ‖ 独占 ' + (r.uniq.length ? r.uniq.join(',') : '—'));
  const safe = rows.filter((r) => !r.uniq.length);
  console.log('\n无独占键（顶掉不掉目标数）= ' + safe.length + ' 枚 ⇒ ' + safe.map((r) => r.id + '/' + r.tier).join('  '));
  console.log('⚠ 本账只算覆盖，强度梯度（裁量④）与考卷（②）要另看 probe-diff-ladder / promote-champion2p。');
}

/* ── 落点成本账：一枚候选要进池，顶掉谁赔得最少 ───────────────────────
 * 每枚现役成员的"退池代价"= 掉线的目标键（退完 < §155 目标）+ 独占键 + 珠/天火闭环包名 + 考卷与强度读数。
 * 强度/考卷来自在册原件（arena-noise-floor-1118.tsv ‖ evidence-2026-12-04-2p-exam/matrix.tsv），本脚本只 join 不重算。 */
if (process.argv.includes('--slot')) {
  const floor = {}, exam = {};
  /* 地板表随换代滚动改名（1118 → 1214，9cb1b3cc 归档旧展示表）⇒ 现取盘上最新那一枚，取不到就响亮退，
   *   不许静默把 Arena 列当 0 算进落点账。 */
  const floorDir = join(ROOT, 'champion-map', 'data');
  const floorPath = readdirSync(floorDir).filter(f => /^arena-noise-floor-.*\.tsv$/.test(f)).sort().pop();
  if (!floorPath) { console.error('⛔ 落点账要读 Arena 地板表，但 champion-map/data 里没有 arena-noise-floor-*.tsv'); process.exit(2); }
  const ft = readFileSync(join(floorDir, floorPath), 'utf8').replace(/\r/g, '').trim().split('\n');
  const fh = ft[0].split('\t');
  for (const l of ft.slice(1)) { const c = l.split('\t'); floor[c[fh.indexOf('pack_id')]] = Number(c[fh.indexOf('arenaB')]); }
  const mp = join(ROOT, 'docs/research/evidence-2026-12-04-2p-exam/matrix.tsv');
  if (existsSync(mp)) {
    const mt = readFileSync(mp, 'utf8').replace(/\r/g, '').trim().split('\n');
    const mh = mt[0].split('\t');
    for (const l of mt.slice(1)) { const c = l.split('\t'); exam[c[mh.indexOf('id')]] = { avg: Number(c[mh.indexOf('avg')]), min: Number(c[mh.indexOf('min')]), pass: Number(c[mh.indexOf('pass_count')]) }; }
  } else console.log('（2P 矩阵不在，落点账的考卷列留空：' + mp.replace(ROOT + '\\', '') + '）');
  const coverCount = {};
  for (const k of keys) coverCount[k] = base.filter((r) => (r.cov[k] || 0) > 0).length;
  const uniqOf = (r) => Object.keys(r.cov).filter((k) => r.cov[k] > 0 && base.filter((x) => (x.cov[k] || 0) > 0).length === 1);
  const closer = (r, which, min) => {
    const j = JSON.parse(readFileSync(join(DIR, r.id + '.json'), 'utf8')).stage1;
    const c = j.closure && j.closure[which];
    return !!(c && c.rate != null && c.rate >= min);
  };
  const rows = base.map((r) => {
    const tk = keys.filter((k) => (r.cov[k] || 0) > 0);
    const j = JSON.parse(readFileSync(join(DIR, r.id + '.json'), 'utf8')).stage1;
    return {
      id: r.id, tier: r.tier, tk,
      below: tk.filter((k) => coverCount[k] - 1 < lineOf(k, base.length)),
      uniq: uniqOf(r),
      bead: closer(r, 'charge', 0.50), fs: closer(r, 'firestorm', 0.75),
      win: (j.winRate || 0) * 100, ar: floor[r.id], ex: exam[r.id]
    };
  }).sort((a, b) => (a.below.length + (a.uniq.length ? 1 : 0)) - (b.below.length + (b.uniq.length ? 1 : 0))
    || (a.bead + a.fs) - (b.bead + b.fs) || a.id.localeCompare(b.id));
  console.log('\n== 落点成本（退掉它的代价，按"便宜"排序）==');
  console.log('枚'.padEnd(22) + '档    win   ArenaB  2P均/最差  掉线目标键            独占  珠/火');
  for (const r of rows) {
    const cost = (r.below.length ? '⛔' + r.below.map((k) => k + '→' + (coverCount[k] - 1) + '<' + lineOf(k, base.length)).join(',') : '无');
    console.log(r.id.padEnd(22) + r.tier.padEnd(6) + r.win.toFixed(1).padStart(5) + ' '
      + (r.ar === undefined ? '  —  ' : ((r.ar >= 0 ? '+' : '') + r.ar.toFixed(1)).padStart(6)) + ' '
      + (r.ex ? (r.ex.avg * 100).toFixed(1) + '/' + (r.ex.min * 100).toFixed(0) : '  —  ').padStart(10) + '  '
      + cost.padEnd(22) + (r.uniq.length ? '★' + r.uniq.join(',') : '— ').padEnd(6) + (r.bead ? '珠' : '·') + (r.fs ? '火' : '·'));
  }
  console.log('\n判读：`掉线`非空或 `★`非空的枚，退它就直接违背裁量①/独占能力 ⇒ 优先动"掉线=无 ‖ 独占=— ‖ 珠火=··"那一头。');
}
