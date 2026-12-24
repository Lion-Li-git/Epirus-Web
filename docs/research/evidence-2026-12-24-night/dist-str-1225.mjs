import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { probe, loadPool, T1, T2, T4, RULER } from '../../../tools/gap-lib.mjs';
const ROOT = join(import.meta.dirname, '..', '..', '..');
const { members, docs } = loadPool(ROOT);
const keys = new Set(); for (const id in docs) Object.keys(docs[id].coverage || {}).forEach(k => keys.add(k));
const T3 = [...keys].filter(k => !T1.includes(k) && !T2.includes(k) && !T4.includes(k));
const band = b => members.filter(m => m.tier === b);
const cell = (b, k) => { const ps = band(b).map(m => probe(docs[m.id], k)); return { use: ps.filter(x => x.cov > 0).length, eff: ps.filter(x => x.pass === true).length }; };
const out = [];
for (const k of [...T1, ...T2, ...T3, ...T4]) {
  if (!keys.has(k)) continue;
  const h = cell('hard', k), s = cell('soft', k);
  const kind = (RULER[k] || {}).kind || 'none';
  if (kind === 'none' || kind === 'rel') continue; /* README 旧串只列有绝对尺的键 */
  if (!h.eff && !s.eff) continue;
  out.push('`' + k + ' ' + h.eff + '/' + band('hard').length + ', ' + s.eff + '/' + band('soft').length + '`');
}
const line = out.join('、');
let t = readFileSync(join(ROOT, 'README.md'), 'utf8');
const m = t.match(/有效票分布（hard,soft）：[^）]+）/);
if (!m) { console.error('anchor miss'); process.exit(2); }
t = t.replace(m[0], '有效票分布（hard,soft）：' + line + '）');
writeFileSync(join(ROOT, 'README.md'), t);
console.log(line.slice(0, 400));
