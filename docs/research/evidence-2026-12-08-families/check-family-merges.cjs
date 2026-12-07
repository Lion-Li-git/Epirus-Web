/* check-family-merges.cjs —— 家族合并之前，把"方法学同类"这句话拿三样证据验一遍
 *   ① 成员权重住在哪个目录（同一次波次通常同目录）
 *   ② lineage.tsv 的父边指向谁、那个父在哪个族（根是否真扎在接收族里）
 *   ③ registry 的 ts 跨度（同一天/同一周的臂才是同一批）
 * 用法：node scratch/check-family-merges.cjs
 */
const fs = require('fs');
const reg = fs.readFileSync('champion-map/data/registry.tsv', 'utf8').replace(/\r/g, '').split('\n').filter(x => x.trim());
const rh = reg[0].split('\t'), ri = Object.fromEntries(rh.map((c, i) => [c, i]));
const lin = fs.readFileSync('champion-map/data/page/lineage.tsv', 'utf8').replace(/\r/g, '').split('\n').filter(x => x.trim());
const lh = lin[0].split('\t'), li = Object.fromEntries(lh.map((c, i) => [c, i]));
const R = new Map(reg.slice(1).map(l => { const c = l.split('\t'); return [c[ri.pack_id], c]; }));
const L = new Map(lin.slice(1).map(l => { const c = l.split('\t'); return [c[li.id], c]; }));
const famOf = (id) => (R.get(id) ? R.get(id)[ri.fam] : (L.get(id) ? L.get(id)[li.fam] : '?'));
const dirOf = (p) => String(p || '').split('/').slice(0, 3).join('/');

const CASES = [
  ['12 → 11', '12', '11'], ['15余部 → 14', '15', '14'], ['20 → 19', '20', '19'], ['22 → 21', '22', '21'],
  ['PFSP 28 → 29', '28', '29'],
];
for (const [label, from, to] of CASES) {
  const members = [...R].filter(([, c]) => c[ri.fam] === from).map(([id, c]) => ({ id, dir: dirOf(c[ri.path]), ts: String(c[ri.ts]).slice(0, 10) }));
  const pick = from === '28' ? members.filter(m => /^PFSP-/.test(m.id)) : (from === '15' ? members.filter(m => !/^V7/.test(m.id)) : members);
  const toMembers = [...R].filter(([, c]) => c[ri.fam] === to).map(([id]) => id);
  const dirs = {}; pick.forEach(m => { dirs[m.dir] = (dirs[m.dir] || 0) + 1; });
  const toDirs = {}; toMembers.forEach(id => { const d = dirOf(R.get(id)[ri.path]); toDirs[d] = (toDirs[d] || 0) + 1; });
  /* 父边：这一族里有多少枚的父在接收族内 / 在本族内 / 在外面 */
  let inTo = 0, inFrom = 0, outside = 0, noParent = 0; const outsideEx = [];
  pick.forEach(m => {
    const row = L.get(m.id); const par = row ? String(row[li.parent] || '').trim() : '';
    if (!par || par === '-' || par === 'null') { noParent++; return; }
    const pf = famOf(par);
    if (pf === to) inTo++; else if (pf === from) inFrom++; else { outside++; if (outsideEx.length < 4) outsideEx.push(m.id + '←' + par + '(fam' + pf + ')'); }
  });
  const ts = pick.map(m => m.ts).sort();
  console.log('\n== ' + label + ' ‖ 挪 ' + pick.length + ' 枚（原族 ' + members.length + ' 枚，接收族 ' + toMembers.length + ' 枚）');
  console.log('   时间跨度：' + (ts[0] || '—') + ' → ' + (ts[ts.length - 1] || '—'));
  console.log('   挪出方目录分布：' + Object.entries(dirs).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([d, n]) => d + '×' + n).join(' ‖ '));
  console.log('   接收方目录分布：' + Object.entries(toDirs).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([d, n]) => d + '×' + n).join(' ‖ '));
  console.log('   父边：在接收族内 ' + inTo + ' ‖ 在本族内 ' + inFrom + ' ‖ 在其他族 ' + outside + ' ‖ 无父 ' + noParent + (outsideEx.length ? '（例如 ' + outsideEx.join(' ') + '）' : ''));
}
