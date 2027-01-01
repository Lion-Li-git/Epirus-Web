/* switchJs 桶级解剖（01-02 夜）：复刻 pool-skill-report 的 S/R 桶聚合与 jsDiv，
 * 逐成员打印每个血量桶的 JS 与双方 Top 键，定位"不适应性"住在哪个桶。 */
import { readFileSync } from 'node:fs';
import { jsDiv } from '../tools/switch-lib.mjs';

const IDS = process.argv.slice(2);
for (const id of IDS) {
  const path = id.includes('/') ? id : 'champion-map/data/skill-report/' + id + '.json';
  const o = JSON.parse(readFileSync(path, 'utf8')).stage1;
  const mk = real => {
    const m = {};
    for (const c of o.cells.filter(c => c.real === real)) {
      for (const bk of Object.keys(c.buckets)) {
        m[bk] = m[bk] || {};
        for (const k of Object.keys(c.buckets[bk])) m[bk][k] = (m[bk][k] || 0) + c.buckets[bk][k];
      }
    }
    return m;
  };
  const S = mk(false), R = mk(true);
  const top = dist => Object.entries(dist).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => k + ':' + (100 * v / Object.values(dist).reduce((a, b) => a + b, 0)).toFixed(0) + '%').join(' ');
  const line = [];
  for (const bk of Object.keys(S).sort()) {
    if (!R[bk]) { line.push(bk + '无自对局桶'); continue; }
    const ts = Object.values(S[bk]).reduce((a, b) => a + b, 0), tr = Object.values(R[bk]).reduce((a, b) => a + b, 0);
    if (ts < 30 || tr < 30) { line.push(bk + '剂量不足(' + ts + '/' + tr + ')'); continue; }
    line.push(bk + ' JS=' + jsDiv(S[bk], R[bk]).toFixed(3) + ' 脚本[' + top(S[bk]) + '] 自我[' + top(R[bk]) + ']');
  }
  console.log('== ' + id + ' switchJs=' + o.switchJs + ' (pairN=' + o.switchJsCells + '/' + Object.keys(S).length + '桶)');
  for (const l of line) console.log('   ' + l);
}
