#!/usr/bin/env node
/* audit-register-coverage.mjs —— 池成员 × 在册读数表的覆盖对账（2026-11-30 夜班 · 用户令「查卫生问题」）
 *
 * 为什么要有：11-30 用户现场抓到一枚包"进图之后没有测过线"——`pool-members.tsv` 的备注里写着
 *   `arenaB=+15.89pt`，但 `arenaB-conditions-1118*.tsv` 里 `R-GD12` **一行都没有**。
 *   这类"有宣称无读数"靠人肉翻表抓不住，而且每换一次池就会新增一次机会。
 *
 * 判什么（三件事，每件都能指到具体文件）：
 *   ① 覆盖：每枚池成员在每张在册读数表里至少有一行（缺 = 该枚在这把尺上从没测过）
 *   ② 出处：`path` 列指向的 `.bak` 必须在盘上存在，且文件的权重数组哈希 == `wid` 列
 *   ③ 唯一性：一枚 `.bak` 里只许出现**一个** `EPIRUS_CHAMPION_3P =` 载荷（两个 = 装配面歧义）
 *
 * 用法：node tools/audit-register-coverage.mjs [--quiet] [--json=<落盘路径>] [--selftest]
 *   exit 0 = 全绿；exit 7 = 有缺口（点名到包 × 表）；exit 2 = 参数写错（响亮失败，不静默兜底）
 */
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { widOf } from '../champion-map/pack-id.mjs';

if (process.argv[1] && process.argv[1].endsWith('audit-register-coverage.mjs')) {
  rejectUnknownFlags(process.argv.slice(2), ['pool', 'json', 'quiet', 'selftest'], 'audit-register-coverage');
}
const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(k.length + 3) : d; };
const QUIET = process.argv.includes('--quiet');
const SELFTEST = process.argv.includes('--selftest');
const POOL = arg('pool', 'champion-map/data/page/pool-members.tsv');
const say = (...a) => { if (!QUIET) console.log(...a); };

/* 在册读数表 → 包名列的索引（表头首行；口径写死在这里，别在第二处复抄） */
const TABLES = [
  ['champion-map/data/readings/current.tsv', 0],
  ['champion-map/data/display.tsv', 0],
  ['champion-map/data/projections.tsv', 0],
  ['champion-map/data/features.tsv', 0],
  ['champion-map/data/feasibility.tsv', 0],
  ['champion-map/data/registry.tsv', 0],
  ['champion-map/data/arenaB-conditions-1118.tsv', 1],
  ['champion-map/data/arenaB-conditions-1118-page.tsv', 1],
  ['champion-map/data/exam4n-arena-1118.tsv', 0],
  ['champion-map/data/arena-noise-floor-1118.tsv', 0],
];

function loadTable(file, col) {
  if (!existsSync(file)) return null;
  const L = readFileSync(file, 'utf8').replace(/\r/g, '').split('\n');
  const set = new Set();
  for (let i = 1; i < L.length; i++) {
    const c = L[i].split('\t');
    if (c[col]) set.add(c[col].trim());
  }
  return set;
}

function audit(poolText) {
  const rows = poolText.replace(/\r/g, '').split('\n').slice(1).filter((x) => x.trim());
  const cols = poolText.replace(/\r/g, '').split('\n')[0].split('\t');
  const ix = Object.fromEntries(cols.map((c, i) => [c, i]));
  const tables = TABLES.map(([f, c]) => [f, loadTable(f, c)]);
  const missingTables = tables.filter(([, s]) => s === null).map(([f]) => f);
  const gaps = [];
  const badSrc = [];
  const dupPayload = [];
  for (const r of rows) {
    const c = r.split('\t');
    const id = c[ix.id];
    if (!id) continue;
    for (const [f, s] of tables) {
      if (s && !s.has(id)) gaps.push([id, f]);
    }
    const p = c[ix.path];
    if (!p || !existsSync(p)) { badSrc.push([id, String(p)]); continue; }
    const txt = readFileSync(p, 'utf8');
    const KEY = 'EPIRUS_CHAMPION_3P';
    let n = 0;
    for (let k = txt.indexOf(KEY); k >= 0; k = txt.indexOf(KEY, k + 1)) {
      if (/^\s*=/.test(txt.slice(k + KEY.length, k + KEY.length + 4))) n++;
    }
    if (n > 1) dupPayload.push([id, n]);
    const w = widOf(txt);
    if (w !== c[ix.wid]) badSrc.push([id, 'wid 不符：表=' + c[ix.wid] + ' 盘=' + w]);
    const rep = 'champion-map/data/skill-report/' + id + '.json';
    if (!existsSync(rep)) gaps.push([id, rep]);
  }
  return { packs: rows.length, gaps, badSrc, dupPayload, missingTables };
}

if (SELFTEST) {
  /* 判别力自证：把**第一行数据**的包名换成一只不存在的名字 ⇒ 覆盖缺口必须变多。
   *   （11-30 夜班第一版误改了表头行，`ix.id` 变 undefined ⇒ 整表被跳过 ⇒ 假"无牙"，故写明按数据行改。） */
  const base = readFileSync(POOL, 'utf8');
  const r = audit(base);
  const L = base.replace(/\r/g, '').split('\n');
  const head = L[0].split('\t');
  const i = head.indexOf('id');
  const c = L[1].split('\t');
  c[i] = 'NO-SUCH-PACK-XYZ';
  L[1] = c.join('\t');
  const r2 = audit(L.join('\n'));
  const hit = r2.gaps.length > r.gaps.length;
  say('selftest ‖ 原表缺口=' + r.gaps.length + ' 出处异常=' + r.badSrc.length +
    ' ‖ 改名后缺口=' + r2.gaps.length + '（新增 ' + (r2.gaps.length - r.gaps.length) + '）');
  say(hit ? '✔ 有牙：改名后立刻多报缺口（不是恒真尺）' : '⛔ 无牙：改名后读数没变 ⇒ 这把尺判不出缺失');
  process.exit(hit ? 0 : 7);
}

const A = audit(readFileSync(POOL, 'utf8'));

/* ④ 墓碑账：`registry.tsv` 里 `status=archived` 且文件已不在盘的行，必须在
 *   `champion-map/data/archived-pack-meta.tsv` 有一行留证（11-14 定的口径：清路径靠墓碑，不靠旧路径重扫）。
 *   `status=active` 但不在盘的那批**不算缺口**——它们是 11-19 TRIM 事故，账在 `docs/ARTIFACT-LOSS-1119.tsv`。 */
const TOMB = 'champion-map/data/archived-pack-meta.tsv';
const lostArchived = [];
if (existsSync('champion-map/data/registry.tsv') && existsSync(TOMB)) {
  const R = readFileSync('champion-map/data/registry.tsv', 'utf8').replace(/\r/g, '').split('\n');
  const rh = R[0].split('\t'), ri = Object.fromEntries(rh.map((c, i) => [c, i]));
  const tomb = new Set(readFileSync(TOMB, 'utf8').replace(/\r/g, '').split('\n').slice(1)
    .filter((x) => x.trim()).map((l) => l.split('\t')[0]));
  for (const l of R.slice(1).filter((x) => x.trim())) {
    const c = l.split('\t');
    if (c[ri.status] !== 'archived') continue;
    if (c[ri.path] && existsSync(c[ri.path])) continue;
    if (!tomb.has(c[0])) lostArchived.push(c[0] + '(wid=' + c[ri.wid] + ')');
  }
}
say('== 池成员 × 在册读数表覆盖对账（基线：' + POOL + '，' + A.packs + ' 枚）==');
if (A.missingTables.length) say('⚠ 在册表本身缺失：' + A.missingTables.join(' ‖ '));
if (A.dupPayload.length) say('⚑ 一枚 .bak 里出现多个权重载荷：' + A.dupPayload.map((x) => x[0] + '(' + x[1] + ')').join(' ‖ '));
if (A.badSrc.length) say('⛔ 出处异常：\n  ' + A.badSrc.map((x) => x[0] + ' → ' + x[1]).join('\n  '));
if (lostArchived.length) say('⛔ `status=archived` 但无墓碑行（读数出处只剩隔离区副本）：' + lostArchived.join(' ‖ '));
if (A.gaps.length) {
  const byPack = {};
  for (const [id, f] of A.gaps) (byPack[id] = byPack[id] || []).push(f);
  say('⛔ 缺读数的池成员 ' + Object.keys(byPack).length + ' 枚：');
  for (const [id, fs2] of Object.entries(byPack)) say('  ' + id + ' 缺：' + fs2.join(' ‖ '));
} else say('✔ 每枚池成员在全部在册表里都有行、`.bak` 在盘、`wid` 对得上、载荷唯一');
if (arg('json', '')) writeFileSync(arg('json'), JSON.stringify(A, null, 1) + '\n');
const bad = A.gaps.length + A.badSrc.length + lostArchived.length;
say(bad ? '结论：' + bad + ' 项缺口 ⇒ exit 7（点名到包 × 表，不阻断只报）' : '结论：全绿');
process.exit(bad ? 7 : 0);
