/* mine-carriers.cjs —— 谁带 mine，以及带 mine 的枚各自的其余剖面（12-08 夜班选起点） */
const fs = require('fs');
const path = require('path');
const DIRS = ['champion-map/data/skill-report', 'scratch/skill-report'];
const POOL = new Set(fs.readFileSync('champion-map/data/page/pool-members.tsv', 'utf8').replace(/\r/g, '').split('\n').slice(1).filter((x) => x.trim()).map((l) => l.split('\t')[0]));
const rows = [];
const seen = new Set();
for (const D of DIRS) {
  if (!fs.existsSync(D)) continue;
  for (const f of fs.readdirSync(D).filter((x) => x.endsWith('.json'))) {
    const id = f.replace(/\.json$/, '');
    if (seen.has(id)) continue; seen.add(id);
    let j; try { j = JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')); } catch (e) { continue; }
    const cl = ((j.stage1 || {}).closure) || {};
    const u = {}; let tot = 0;
    for (const k of Object.keys(cl)) { const n = Number(cl[k].uses) || 0; u[k] = n; tot += n; }
    if ((u.mine || 0) <= 0) continue;
    rows.push({ id, pool: POOL.has(id), mine: u.mine, tot, thin: ['miniT', 'laserEye', 'firestorm', 'transfer', 'cannon', 'proto', 'taunt', 'armor', 'tank'].filter((k) => u[k] > 0).map((k) => k + ':' + u[k]).join(' ') });
  }
}
rows.sort((a, b) => (b.pool - a.pool) || (b.mine - a.mine));
console.log('带 mine 的在册/候选枚数：' + rows.length + '（其中现役池 ' + rows.filter((r) => r.pool).length + ' 枚）');
for (const r of rows) console.log('  ' + (r.pool ? 'POOL' : '  - ') + ' mine ' + String(r.mine).padStart(4) + '  tot ' + String(r.tot).padStart(5) + '  ' + r.id.padEnd(24) + ' | ' + r.thin);
