/* thin-keys-scan.cjs —— 谁的 Stage-1 剖面里同时带 mine/miniT/laserEye（12-08 夜班，为"一pack补三条零余量线"选起点）
 * 只读 champion-map/data/skill-report/*.json，不落任何账。 */
const fs = require('fs');
const path = require('path');
const D = 'champion-map/data/skill-report';
const POOL = new Set(fs.readFileSync('champion-map/data/page/pool-members.tsv', 'utf8').replace(/\r/g, '').split('\n').slice(1).filter((x) => x.trim()).map((l) => l.split('\t')[0]));
const KEYS = ['mine', 'miniT', 'laserEye'];
const rows = [];
for (const f of fs.readdirSync(D).filter((x) => x.endsWith('.json'))) {
  const id = f.replace(/\.json$/, '');
  let j; try { j = JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')); } catch (e) { continue; }
  const cl = ((j.stage1 || {}).closure) || {};
  const u = {}; let tot = 0;
  for (const k of Object.keys(cl)) { const n = Number(cl[k].uses) || 0; u[k] = n; tot += n; }
  const have = KEYS.filter((k) => (u[k] || 0) > 0);
  if (have.length >= 2) rows.push({ id, pool: POOL.has(id) ? 'POOL' : '-', n: have.length, mine: u.mine || 0, miniT: u.miniT || 0, laserEye: u.laserEye || 0, tot, other: Object.keys(u).filter((k) => u[k] > 0 && !KEYS.includes(k)).sort((a, b) => u[b] - u[a]).slice(0, 4).map((k) => k + ':' + u[k]).join(' ') });
}
rows.sort((a, b) => (b.n - a.n) || (Math.min(b.mine, b.miniT, b.laserEye) - Math.min(a.mine, a.miniT, a.laserEye)) || (b.tot - a.tot));
console.log('带 ≥2 条稀有线的枚数：' + rows.length + '（mine/miniT/laserEye 三面）');
for (const r of rows.slice(0, 26)) console.log('  ' + r.pool.padEnd(4) + r.n + '/3  ' + r.id.padEnd(24) + ' mine ' + String(r.mine).padStart(4) + ' miniT ' + String(r.miniT).padStart(4) + ' laserEye ' + String(r.laserEye).padStart(4) + '  tot ' + String(r.tot).padStart(5) + '  | ' + r.other);
const trio = rows.filter((r) => r.n === 3);
console.log('三面全带的：' + (trio.map((r) => r.id + (r.pool === 'POOL' ? '(现役)' : '')).join('  ') || '无'));
