/* ⚠ 一次性修复脚本（12-08 01:1x 把被 --all 截掉的 200 行并回）：现在表里已经有那 200 行，重跑会重复 ⇒ 只当证据，不当工具。*/
/* merge-arena-page.cjs —— 把被 `--all` 截掉的 200 行历史读数并回 exam4n-arena-page-1118.tsv
 * 为什么会有这一步：`--all`（不带 --resume）先 `writeFileSync(OUT_ALL, HEADER)` 再灌 `allItems`，
 *   而 `allItems` 只含「status≠archived **且权重在盘上**」的包 ⇒ 权重早已丢失的 198 枚 active 包 + 1 枚 archived
 *   被静默跳过，表从 1136 行掉到 936 行。这些行是**历史读数**，不可重算（没权重），删掉就是毁账。
 * 做法：按旧表行序重建 —— 旧行若在"本次重测到的 id"里就用新行，否则原样保留 ⇒ 顺序稳定、diff 只落在真的那 936 行。
 */
const fs = require('fs');
const { execFileSync } = require('child_process');
const F = 'champion-map/data/exam4n-arena-page-1118.tsv';
const raw = fs.readFileSync(F, 'utf8');
const nl = raw.indexOf('\r\n') >= 0 ? '\r\n' : '\n';
const now = raw.replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
const head = now[0].split('\t');
const fresh = new Map(now.slice(1).filter(x => x.trim()).map(l => { const c = l.split('\t'); return [c[0], c]; }));
const old = execFileSync('git', ['show', 'HEAD:' + F], { encoding: 'utf8', maxBuffer: 2e8 }).replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
const oldHead = old[0].split('\t');
if (oldHead.length !== head.length) { console.error('⛔ 表头列数不同（旧 ' + oldHead.length + ' vs 新 ' + head.length + '）⇒ 不敢并，先看是谁改了列'); process.exit(2); }
const seen = new Set();
const rows = [];
for (const l of old.slice(1).filter(x => x.trim())) {
  const id = l.split('\t')[0]; seen.add(id);
  rows.push((fresh.get(id) || l.split('\t')).join('\t'));
}
let added = 0;
for (const [id, c] of fresh) if (!seen.has(id)) { rows.push(c.join('\t')); added++; }
fs.writeFileSync(F, [head.join('\t')].concat(rows).join('\n') + '\n', 'utf8');
console.log('并表完成：旧行序 ' + (rows.length - added) + ' 行（其中重测到 ' + rows.filter(r => fresh.has(r.split('\t')[0])).length + ' 行换成新读数）‖ 新增 ' + added + ' 行 ‖ 合计 ' + rows.length + ' 行');
const withFp = rows.filter(r => (r.split('\t')[head.indexOf('fp')] || '').trim()).length;
console.log('带 fp 的行 ' + withFp + ' ‖ 无 fp（权重不在盘上，历史读数）' + (rows.length - withFp));
