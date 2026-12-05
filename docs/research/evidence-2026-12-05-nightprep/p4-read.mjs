/* docs/research/evidence-2026-12-05-nightprep/p4-read.mjs —— P4 教师迁移臂的判线读数（①新键长出 ②旧键不清零）
 * 用法：node p4-read.mjs <母本id> <臂.json>[,<臂.json>…]
 * 母本读 champion-map/data/skill-report（新夹具 fx-pool1205a 重扫后），臂读 scratch/skill-report。
 */
import { readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const mom = process.argv[2], arms = (process.argv[3] || '').split(',').filter(Boolean);
const st = (p) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')).stage1;
const b = st(join('champion-map/data/skill-report', mom + '.json'));
console.log('母本 ' + mom + '：win ' + (b.winRate * 100).toFixed(2) + '% 并集 ' + b.unionN + '/30 ‖ '
  + Object.entries(b.coverage).filter(([, v]) => v > 0).map(([k, v]) => k + ':' + v).join(','));
for (const a of arms) {
  const x = st(join('scratch/skill-report', a + '.json'));
  const K = [...new Set(Object.keys(x.coverage).concat(Object.keys(b.coverage)))].sort();
  const lost = K.filter((k) => (b.coverage[k] || 0) > 0 && (x.coverage[k] || 0) === 0);
  const gained = K.filter((k) => (b.coverage[k] || 0) === 0 && (x.coverage[k] || 0) > 0);
  console.log('\n== ' + a);
  console.log('   变化 ' + K.filter((k) => (x.coverage[k] || 0) !== (b.coverage[k] || 0)).map((k) => k + ' ' + (b.coverage[k] || 0) + '→' + (x.coverage[k] || 0)).join('  '));
  console.log('   新长键 ' + (gained.join(',') || '无') + ' ‖ 被清零的母本键 ' + (lost.length ? '⛔' + lost.join(',') : '无  ✔'));
  console.log('   win ' + (x.winRate * 100).toFixed(2) + '%（Δ' + ((x.winRate - b.winRate) * 100).toFixed(2) + '） ‖ 并集 ' + x.unionN + '/30（Δ' + (x.unionN - b.unionN) + '）');
}
