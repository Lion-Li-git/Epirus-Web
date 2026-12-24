#!/usr/bin/env node
/* fuse/soup 产物的 sidecar meta 提取：配方本就嵌在包头 EPIRUS_CHAMPION_3P_META，
 * 这里只做"机械搬移"（12-20 两半断言格式补齐），不新增任何编造字段。
 * 用法：node docs/research/evidence-2026-12-24-night/meta-sidecar-from-header.mjs <id> [<id> ...] [--dry]
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = join(import.meta.dirname, '..', '..', '..');
const DRY = process.argv.includes('--dry');
for (const id of process.argv.slice(2).filter(a => !a.startsWith('--'))) {
  const bak = join(ROOT, 'docs/artifacts', id + '.bak');
  const side = bak + '.meta.json';
  if (!existsSync(bak)) { console.error('⛔ 不在盘上：' + bak); process.exit(2); }
  if (existsSync(side)) { console.log('跳过 ' + id + '：sidecar 已在'); continue; }
  const head = readFileSync(bak, 'utf8').slice(0, 4000);
  const m = head.match(/window\.EPIRUS_CHAMPION_3P_META\s*=\s*(\{[\s\S]*?\})\s*;/);
  if (!m) { console.error('⛔ ' + id + '：包头里没有 EPIRUS_CHAMPION_3P_META ⇒ 不是 fuse/soup 产物，拒绝编造'); process.exit(2); }
  const meta = JSON.parse(m[1]);
  meta.sidecarFrom = 'embedded EPIRUS_CHAMPION_3P_META（tools/pack-fuse.mjs 头注配方同步在包内）';
  meta.sidecarAddedAt = new Date().toISOString();
  meta.sidecarAddedBy = 'Qoder 12-24 夜班（图的读数小账修补）';
  console.log(id, '⇒ sidecar', JSON.stringify({ source: meta.source, fusedFrom: meta.fusedFrom, ratio: meta.ratio, hotstart: meta.hotstartFrom }).slice(0, 160));
  if (!DRY) writeFileSync(side, JSON.stringify(meta, null, 1) + '\n');
}
console.log(DRY ? '（--dry：未写）' : '完成');
