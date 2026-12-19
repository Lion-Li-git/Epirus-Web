/* 只读普查：找"带 mine 载体、血统现役、体检 pass、且不在池里"的替代候选，按强度粗排。
 * 用法：node scratch/mine-replacement-screen.cjs
 */
const fs = require('fs');
const path = require('path');

const DIR = 'champion-map/data/skill-report';
const poolRows = fs.readFileSync('champion-map/data/page/pool-members.tsv', 'utf8').replace(/\r/g, '').trim().split('\n');
const ph = poolRows[0].split('\t');
const inPool = new Set(poolRows.slice(1).map(l => l.split('\t')[ph.indexOf('id')]));

const promoteRows = fs.readFileSync('champion-map/data/page/promote.tsv', 'utf8').replace(/\r/g, '').trim().split('\n');
const oh = promoteRows[0].split('\t');
const verdict = {}, arenaB = {};
const vi = oh.indexOf('verdict');
for (const l of promoteRows.slice(1)) {
  const c = l.split('\t');
  verdict[c[oh.indexOf('id')]] = c[vi];
}
const ft = fs.readFileSync('champion-map/data/arena-noise-floor-1214.tsv', 'utf8').replace(/\r/g, '').trim().split('\n');
const fh = ft[0].split('\t'), fi = fh.indexOf('pack_id'), ai = fh.indexOf('arenaB');
for (const l of ft.slice(1)) { const c = l.split('\t'); if (ai >= 0) arenaB[c[fi]] = c[ai]; }

const out = [];
for (const f of fs.readdirSync(DIR)) {
  if (!f.endsWith('.json')) continue;
  const id = f.replace(/\.json$/, '');
  if (inPool.has(id)) continue;
  let j;
  try { j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch (e) { continue; }
  const s1 = j.stage1;
  if (!s1 || !s1.coverage) continue;
  const mine = Number(s1.coverage.mine || 0);
  if (!(mine > 0)) continue;
  if (j.rulesFingerprint && j.rulesFingerprint !== 'fd390b23') continue;
  const bak = 'docs/artifacts/' + id + '.bak';
  if (!fs.existsSync(bak)) continue;
  const logged = verdict[id] ? (verdict[id] === 'pass' ? 'pass' : '⛔' + verdict[id]) : '未登记';
  if (logged.startsWith('⛔')) continue;
  out.push({
    id, mine, win: s1.winRate == null ? null : s1.winRate, logged,
    unionN: s1.unionN, switchJs: s1.switchJs, arenaB: arenaB[id] || '', fp: j.rulesFingerprint || ''
  });
}
out.sort((a, b) => (Number(b.win) || 0) - (Number(a.win) || 0));
console.log('mine 载体 ‖ 体检非⛔ ‖ Stage-1 现指纹 ‖ 不在池 ‖ .bak 在盘：' + out.length + ' 枚（按 winRate 排序，取前 20）');
for (const r of out.slice(0, 20)) {
  console.log('  ' + r.id + ' ‖ win=' + (r.win == null ? '—' : (r.win * 100).toFixed(1) + '%') +
    ' ‖ mine=' + r.mine + ' ‖ 并集=' + r.unionN + '/30 ‖ 体检=' + r.logged + ' ‖ ArenaB=' + r.arenaB);
}
