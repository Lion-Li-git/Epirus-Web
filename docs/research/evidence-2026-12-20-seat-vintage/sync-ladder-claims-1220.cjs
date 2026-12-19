/* 12-20 换池后把 scratch/logs/ladder-batch-1220-summary.json 的读数与现算签名同步进
 *   tools/diff-ladder-claims.mjs。数字一律从汇总搬运，不许手打；任一在册列族不满足 |d| ≥ 2·se 就响亮退出。
 * 用法：node scratch/sync-ladder-claims-1220.mjs [--sig=<现算签名串>] [--write]
 */
const fs = require('fs');
const CLAIMS = 'tools/diff-ladder-claims.mjs';
const SUM = 'scratch/logs/ladder-batch-1220-summary.json';
const sum = JSON.parse(fs.readFileSync(SUM, 'utf8'));
const sigArg = process.argv.find(a => a.startsWith('--sig='));
const newSig = sigArg ? sigArg.slice(6).trim() : null;
const WRITE = process.argv.includes('--write');

let src = fs.readFileSync(CLAIMS, 'utf8');
const problems = [];
let changed = 0;

for (const key of Object.keys(sum)) {
  const open = '"' + key + '": [';
  const i0 = src.indexOf(open);
  if (i0 < 0) { console.log('○ ' + key + ' 不在册（只当旁证，不写）'); continue; }
  const i1 = src.indexOf('\n    ],', i0);
  if (i1 < 0) { problems.push(key + ' 的块尾找不到'); continue; }
  let block = src.slice(i0, i1);
  const pairs = [sum[key].regularToSparring, sum[key].hardToRegular];
  for (const p of pairs) {
    if (!Number.isFinite(p.d) || !Number.isFinite(p.se)) { problems.push(key + ' 读数缺 d/se'); continue; }
    if (!(p.se > 0) || Math.abs(p.d) < 2 * p.se) problems.push(key + ' 不满足 |d| ≥ 2·se（d=' + p.d + ' se=' + p.se + '）');
    if (!(p.d > 0)) problems.push(key + ' 翻了序（d=' + p.d + '）');
  }
  let k = 0;
  block = block.replace(/"d": -?[0-9.]+/g, m => { const v = pairs[k] ? pairs[k].d : NaN; k++; return '"d": ' + v; });
  k = 0;
  block = block.replace(/"se": -?[0-9.]+/g, m => { const v = pairs[k] ? pairs[k].se : NaN; k++; return '"se": ' + v; });
  if (block.indexOf('"d": NaN') >= 0 || block.indexOf('"se": NaN') >= 0) { problems.push(key + ' 块内 d/se 条数与两条不符'); continue; }
  src = src.slice(0, i0) + block + src.slice(i1);
  changed++;
  console.log('· ' + key + ' ‖ 普通→简单 ' + pairs[0].d + ' ±' + pairs[0].se + ' ‖ 困难→普通 ' + pairs[1].d + ' ±' + pairs[1].se);
}

if (newSig) {
  const m = src.match(/\n  sig: '[^']*'/);
  if (!m) problems.push('找不到 sig 行');
  else { src = src.replace(m[0], "\n  sig: '" + newSig + "'"); console.log('· sig 已换成现算串（长度 ' + newSig.length + '）'); }
} else {
  console.log('⚑ 没传 --sig ⇒ 只搬读数，签名留给人工同步');
}

if (problems.length) {
  console.error('⛔ 拒绝写入：\n   ' + problems.join('\n   '));
  process.exit(2);
}
if (!WRITE) { console.log('（--dry：没写文件 ‖ 改了 ' + changed + ' 个列族）'); process.exit(0); }
fs.writeFileSync(CLAIMS, src, 'utf8');
console.log('✔ 已写 ' + CLAIMS + '（' + changed + ' 个列族' + (newSig ? ' ‖ 含签名' : '') + '）');
