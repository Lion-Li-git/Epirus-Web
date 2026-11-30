#!/usr/bin/env node
/* quarantine-prune.mjs —— 仓外隔离区分批清理（AGENTS §24 的"删除一律挪出、不物理抹除"落到执行层）
 *
 * 为什么不用账本判可删（12-01 实测推翻 11-30 那版清单）：`champion-map/dupes-manifest.tsv` 指向隔离区的 412 行里
 *   **393 行的 quarantineTo 早已不存在**，而 `--check` 因为账本被排除在 REF_FILES 之外（dedupe-artifacts.mjs:89-91）
 *   压根不报 ⇒ "按账本判可删"会把**唯一副本**当废品。所以判据换成字节级：这枚权重在仓内（含 scratch）还有没有另一份。
 *
 * 三分类（逐文件，判据只有一条 `widOf`，口径来自 champion-map/pack-id.mjs）：
 *   KEEP-DIR   命中保留名单（文档指定的恢复源 + 当天新笔）⇒ 整棵不动
 *   KEEP-UNIQ  包件且仓内无同 wid 副本 ⇒ 唯一副本，不许当废品
 *   PRUNE      其余（非包件 bulk / 仓内已有同权重的冗余副本 / 侧车随主件）⇒ 挪进 _pruned-<日期>\
 * 缺省是**干跑**（只出清单与体积），`--apply` 才挪。挪 = 同卷改名，保留原相对路径，随时可挪回。
 *
 * 用法：node tools/quarantine-prune.mjs [--to=<隔离区根>] [--stage=<挪入目录名>] [--apply] [--quiet]
 *   exit 0 = 干跑/执行完成；exit 7 = 仓内 wid 集合为空（判据失效，不许在这种前提下挪任何东西）；exit 2 = 参数写错
 */
import { readFileSync, readdirSync, statSync, mkdirSync, renameSync, existsSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { widOf } from '../champion-map/pack-id.mjs';
import { rejectUnknownFlags } from './audit-lib.mjs';

const ROOT = 'D:/code/Epirus-Web';
rejectUnknownFlags(process.argv.slice(2), ['to', 'stage', 'apply', 'quiet'], 'quarantine-prune');
const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(k.length + 3) : d; };
const QUIET = process.argv.includes('--quiet');
const APPLY = process.argv.includes('--apply');
const Q = arg('to', 'D:/code/Epirus-Web-artifacts-quarantine');
const STAGE = join(Q, arg('stage', '_pruned-' + new Date().toISOString().slice(0, 10).replace(/-/g, '')));

/* 文档点名要留的恢复源（training/README §75/§81 + 在册唯一件）+ 当天新落的手术记录 */
const KEEP_DIRS = new Set([
  'cleanup-2026-11-28',                 /* README 指定的 v7 整体退役归档 */
  'cleanup-2026-11-29-tk-proto-h2',     /* TK-PG.bak 的保留份（墓碑行 copiesKept 指着它） */
  'cleanup-2026-11-30-mn-h2-fix2',
  'cleanup-2026-11-30-overnight-qwen',
  'cleanup-2026-11-30-tf-rgmn',
  'cleanup-2026-12-01',
  'cleanup-2026-12-01-tk-fs4-retire',   /* TK-FS4 退役留证（raw + bundle 分片，§24 要求保相对路径） */
]);
const KEEP_SUBSTR = ['cleanup-2026-11-24/training'];  /* README §81 指定的 zero-ref-probes */

function repoWidSet() {
  const skip = [];
  const s = new Set();
  const skippedNonPack = [];
  (function walk(dir) {
    let ents; try { ents = readdirSync(dir, { withFileTypes: true }); }
    catch (e) { console.error('⛔ 仓内目录读不了（' + e.code + '）：' + dir); process.exit(2); }
    for (const ent of ents) {
      const p = join(dir, ent.name);
      const rel = relative(ROOT, p).replace(/\\/g, '/');
      if (rel.startsWith('.git/') || rel.startsWith('node_modules/')) continue;
      if (ent.isDirectory()) { walk(p); continue; }
      if (!/\.(bak|js)$/.test(ent.name)) continue;
      let w;
      let readErr = '';
      try { w = widOf(readFileSync(p, 'utf8')); }
      catch (e) { readErr = e.code; }
      if (readErr) { skip.push(rel + '(' + readErr + ')'); continue; }
      if (w) s.add(w); else skippedNonPack.push(rel);
    }
  })(ROOT);
  if (skip.length > 400) {
    console.error('⛔ 仓内有 ' + skip.length + ' 个 .bak/.js 读不出内容 ⇒ 判据不可信，先看名单再清');
    console.error('   前 5：' + skip.slice(0, 5).join(' ‖ '));
    process.exit(2);
  }
  if (skippedNonPack.length > 900) {
    console.error('⛔ 仓内有 ' + skippedNonPack.length + ' 个 .bak/.js 解析不出权重（>900 ⇒ 读法或产物面变了，判据不可信）');
    console.error('   样本：' + skippedNonPack.slice(0, 5).join(' ‖ '));
    process.exit(2);
  }
  return { s, skip, skippedNonPack };
}
const RW = repoWidSet();
const REPO_WID = RW.s;
if (REPO_WID.size < 1000) {
  console.error('⛔ 仓内只收集到 ' + REPO_WID.size + ' 个 wid ⇒ 判据不可信，拒绝挪动任何文件（先查仓库是否被裁）');
  process.exit(7);
}
const say = (...a) => { if (!QUIET) console.log(...a); };
say('判据就绪：仓内唯一 wid = ' + REPO_WID.size + ' ‖ 读不出内容 ' + RW.skip.length + ' ‖ 非包件（解析不出权重） ' + RW.skippedNonPack.length);

const kept = [], pruned = [], uniq = [];
let prunedBytes = 0, uniqBytes = 0, keptBytes = 0;
function classify(abs) {
  const rel = relative(Q, abs).replace(/\\/g, '/');
  const top = rel.split('/')[0];
  if (KEEP_DIRS.has(top) || KEEP_SUBSTR.some((k) => rel.startsWith(k))) return { act: 'keep-dir', rel };
  let st; try { st = statSync(abs); } catch (e) { console.error('⛔ stat 失败 ' + rel + '（' + e.code + '）'); process.exit(2); }
  /* 侧车跟着主件走：主件是唯一副本就一起留，主件被清或压根不在才算可清
   *   （11-30 那张"只有 63/1815 枚带侧车"的缺口账，不能再被这次清理扩大） */
  if (/\.bak\.meta\.json$/.test(abs)) {
    const sibling = abs.slice(0, -'.meta.json'.length);
    if (!existsSync(sibling)) return { act: 'prune', rel, bytes: st.size, why: '孤儿侧车（同名 .bak 已不在）' };
    const r = classify(sibling);
    return { act: r.act === 'uniq' ? 'uniq' : 'prune', rel, bytes: st.size, wid: r.wid, why: r.act === 'uniq' ? '随唯一主件' : '随主件：' + r.why };
  }
  if (!/\.(bak|js|js\.bak)$/.test(abs)) return { act: 'prune', rel, bytes: st.size, why: '非包件' };
  let w = null;
  let err = '';
  try { w = widOf(readFileSync(abs, 'utf8')); }
  catch (e) { err = e.code; }
  if (err) return { act: 'prune', rel, bytes: st.size, why: '读不了(' + err + ')' };
  if (!w) return { act: 'prune', rel, bytes: st.size, why: '解析不出权重' };
  if (!REPO_WID.has(w)) return { act: 'uniq', rel, bytes: st.size, wid: w };
  return { act: 'prune', rel, bytes: st.size, why: '仓内另有同 wid ' + w };
}
(function walk(dir) {
  let ents; try { ents = readdirSync(dir, { withFileTypes: true }); }
  catch (e) { console.error('⛔ 隔离区读不了 ' + dir + '（' + e.code + '）'); process.exit(2); }
  for (const ent of ents) {
    const p = join(dir, ent.name);
    if (ent.isDirectory()) { if (p !== STAGE) walk(p); continue; }
    const r = classify(p);
    if (r.act === 'keep-dir') { kept.push(r.rel); keptBytes += (r.bytes || 0); continue; }
    if (r.act === 'uniq') { uniq.push(r); uniqBytes += r.bytes; continue; }
    pruned.push(r); prunedBytes += r.bytes;
  }
})(Q);

const byTop = (arr, key) => {
  const m = new Map();
  for (const x of arr) { const t = (typeof x === 'string' ? x : x.rel).split('/')[0]; const e = m.get(t) || [0, 0]; e[0]++; e[1] += (x.bytes || 0); m.set(t, e); }
  return [...m.entries()].sort((a, b) => b[1][1] - a[1][1]).map(([k, v]) => k + '=' + v[0] + '/' + (v[1] / 1048576).toFixed(1) + 'M');
};
say('\n分类结果（文件数/体积）');
say('  保留目录内未动 : ' + kept.length);
say('  唯一副本（留） : ' + uniq.length + ' ‖ ' + (uniqBytes / 1048576).toFixed(1) + ' MB');
say('  判为可清（挪） : ' + pruned.length + ' ‖ ' + (prunedBytes / 1048576).toFixed(1) + ' MB');
say('  唯一副本分布   : ' + byTop(uniq).join(' ‖ '));
say('  可清分布       : ' + byTop(pruned).join(' ‖ '));

if (!APPLY) { say('\n（干跑 —— 加 `--apply` 才挪动文件；' + STAGE + ' 未创建）'); process.exit(0); }

mkdirSync(STAGE, { recursive: true });
let moved = 0;
const fail = [];
for (const r of pruned) {
  const src = join(Q, r.rel);
  const dst = join(STAGE, r.rel);
  try {
    mkdirSync(dirname(dst), { recursive: true });
    if (existsSync(dst)) { fail.push(r.rel + '（挪入位已有同名文件，不覆盖）'); continue; }
    renameSync(src, dst);
    moved++;
  } catch (e) { fail.push(r.rel + '（' + e.code + '）'); }
}
writeFileSync(join(STAGE, 'PRUNE-MANIFEST.tsv'),
  ['rel', 'bytes', 'reason'].join('\t') + '\n' +
  pruned.map((r) => [r.rel, String(r.bytes), r.why + ' wid=' + (r.wid || '-')].join('\t')).join('\n') + '\n', 'utf8');
say('\n' + (fail.length ? '⚠ 挪动 ' + moved + ' 个，失败 ' + fail.length + ' 个（前 5：' + fail.slice(0, 5).join(' ‖ ') + '）'
  : '✅ 挪动 ' + moved + ' 个 / ' + (prunedBytes / 1048576).toFixed(1) + ' MB → ' + STAGE));
say('   唯一副本 ' + uniq.length + ' 枚留在原位（仓内已无同权重副本，不许当废品）');
if (fail.length) process.exit(3);
