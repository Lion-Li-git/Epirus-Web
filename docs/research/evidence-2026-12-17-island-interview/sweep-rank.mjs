/* 读 island-sweep.tsv，按「能不能入池」排序：先看 2P 考卷是否全格 >50%，再看 F 门与牌面距离。
 *   用法：node scratch/sweep-rank.mjs [最少 JSD=0.08]
 *   ⚠ 排序口径写死在打印里：A 档 = 考卷 PASS；B 档 = 只差一两格（最差 ≥40%）；C 档 = 其余。 */
import { readFileSync } from 'node:fs';

const MINJSD = Number(process.argv[2] || 0.08);
const L = readFileSync('scratch/logs/island-sweep.tsv', 'utf8').replace(/\r/g, '').trim().split('\n');
const h = L[0].split('\t');
const rows = L.slice(1).map((l) => l.split('\t')).filter((r) => r.length === h.length).map((r) => {
  const o = {}; h.forEach((k, i) => { o[k] = r[i]; });
  ['d87', 'nnJsd', 'examAvg', 'examMin', 'F60'].forEach((k) => { o[k] = o[k] === '' ? NaN : Number(o[k]); });
  return o;
});
const band = (r) => (r.pass80 === 'PASS' ? 'A' : (Number.isFinite(r.examMin) && r.examMin >= 40 ? 'B' : 'C'));
console.log('已量 ' + rows.length + ' 枚 ‖ 门槛：JSD ≥ ' + MINJSD + '（对现役最近邻）');
for (const want of ['A', 'B', 'C']) {
  const sel = rows.filter((r) => band(r) === want && Number.isFinite(r.nnJsd) && r.nnJsd >= MINJSD)
    .sort((a, b) => b.nnJsd - a.nnJsd);
  if (!sel.length) continue;
  console.log('\n' + want + ' 档（' + (want === 'A' ? '考卷全格 >50%' : want === 'B' ? '最差格 ≥40%' : '考卷差得远') + '，共 ' + sel.length + ' 枚，按 JSD 倒序前 12）：');
  console.log('   ' + ['id', '87维d', 'JSD', '最近邻', '2P均', '2P最差', 'F(n=60)', 'S1并集'].join('\t'));
  for (const r of sel.slice(0, 12)) {
    console.log('   ' + [r.id.padEnd(24), r.d87.toFixed(2), r.nnJsd.toFixed(4), (r.nnId || '-').padEnd(18),
      Number.isFinite(r.examAvg) ? r.examAvg.toFixed(1) : '-', Number.isFinite(r.examMin) ? r.examMin.toFixed(1) : '-',
      Number.isFinite(r.F60) ? r.F60.toFixed(1) + '%' : '-', r.s1union || '-'].join('\t'));
  }
}
const pass = rows.filter((r) => r.pass80 === 'PASS');
console.log('\n总览：考卷 PASS ' + pass.length + ' 枚 ‖ 其中 JSD ≥ ' + MINJSD + ' 的 ' + pass.filter((r) => r.nnJsd >= MINJSD).length + ' 枚'
  + ' ‖ F ≥20% 且 JSD ≥ ' + MINJSD + ' 的 ' + rows.filter((r) => r.F60 >= 20 && r.nnJsd >= MINJSD).length + ' 枚');
if (pass.length) console.log('PASS 名单：' + pass.map((r) => r.id + '(JSD ' + r.nnJsd.toFixed(4) + ' ‖ F ' + (Number.isFinite(r.F60) ? r.F60.toFixed(0) + '%' : '-') + ')').join(' ‖ '));
