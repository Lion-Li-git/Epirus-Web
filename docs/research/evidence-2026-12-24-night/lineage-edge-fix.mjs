#!/usr/bin/env node
/* lineage 边修补（2026-12-25 夜 · 配合 pipeline-audit 站点④⑤）：
 *   ① 4 枚 pack-fuse 现役件补第二父边（与 add-point:256-266 同字段语义；配方取自包内嵌 EPIRUS_CHAMPION_3P_META）；
 *   ② V3-Z0-P38R5 的父边错指祖辈 V3-Z0-P38M，按 sidecar meta.up=V3-Z0-P38R3 纠正。
 * 只动这 5 行的这几列，逐行打印 before/after；第二父必须是图上节点，否则整脚本拒绝。
 * 用法：node docs/research/evidence-2026-12-24-night/lineage-edge-fix.mjs [--dry]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = join(import.meta.dirname, '..', '..', '..');
const DRY = process.argv.includes('--dry');
const F = join(ROOT, 'champion-map/data/page/lineage.tsv');
const raw = readFileSync(F, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
const L = raw.replace(/\r/g, '').split('\n').filter(x => x.trim());
const hd = L[0].split('\t');
const ix = Object.fromEntries(hd.map((c, i) => [c, i]));
const rows = L.slice(1).map(l => l.split('\t'));
const onMap = new Set(rows.map(r => r[ix.id]));

const FUSE = {
  'V3-AR13F': { p2: 'V3-AR13' },
  'V3-AR15F': { p2: 'V3-AR15' },
  'V3-D1H1F': { p2: 'V3-D1H1' },
  'V3-D1M1F': { p2: 'V3-D1M1' },
};
const RELAY = { 'V3-Z0-P38R5': { parent: 'V3-Z0-P38R3' } };
for (const p of [...Object.values(FUSE).map(x => x.p2), ...Object.values(RELAY).map(x => x.parent)]) {
  if (!onMap.has(p)) { console.error('⛔ 第二父/新父不在图上：' + p + ' ⇒ 先烘焙再补边'); process.exit(2); }
}
let n = 0;
for (const r of rows) {
  const id = r[ix.id];
  const snap = [r[ix.parentSrc], r[ix.parentOf2], r[ix.parentSrc2], r[ix.parent]].join('|');
  if (FUSE[id]) {
    r[ix.parentSrc] = 'soup';
    r[ix.parentOf2] = FUSE[id].p2; r[ix.parentName2] = FUSE[id].p2; r[ix.parentSrc2] = 'soup';
  } else if (RELAY[id]) {
    r[ix.parent] = RELAY[id].parent; r[ix.parentOf] = RELAY[id].parent; r[ix.parentName] = RELAY[id].parent;
  } else continue;
  console.log(id, 'before:', snap, '⇒ after:', [r[ix.parentSrc], r[ix.parentOf2], r[ix.parentSrc2], r[ix.parent]].join('|'));
  n++;
}
console.log((DRY ? '--dry ' : '') + '改动 ' + n + ' 行 / 期望 5');
if (n !== 5) { console.error('⛔ 落点行数不对，拒写'); process.exit(2); }
if (!DRY) writeFileSync(F, [hd.join('\t'), ...rows.map(r => r.join('\t')), ''].join(eol));
