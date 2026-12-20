// 留一法（LOO）：把某一枚从带里摘掉，哪些键的"会用/有效"计数下降、有没有键因此跌破该带门槛
// 用法：node docs/research/evidence-2026-12-21-night-p0/loo-votes.mjs [--pool=<tsv>]
import { join } from 'node:path';
import { T1, T2, T4, RULER, probe, loadPool } from './gap-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const { members, docs } = loadPool(ROOT, arg('pool', 'champion-map/data/page/pool-members.tsv'));
const allKeys = new Set();
for (const id in docs) { Object.keys(docs[id].coverage || {}).forEach(k => allKeys.add(k)); Object.keys(docs[id].perCast || {}).forEach(k => allKeys.add(k)); }
const T3 = [...allKeys].filter(k => !T1.includes(k) && !T2.includes(k) && !T4.includes(k)).sort();
const GRADE = [[T1, 2 / 3, 'T1'], [T2, 1 / 2, 'T2'], [T3, 1 / 4, 'T3'], [T4, 1 / 10, 'T4']];
const rows = members.map(m => ({ ...m, st: docs[m.id] }));
const bands = { hard: rows.filter(m => m.tier === 'hard'), soft: rows.filter(m => m.tier === 'soft') };

function tally(band, keys, ratio) {
  const need = Math.max(1, Math.ceil(ratio * band.length));
  const o = {};
  for (const k of keys) {
    const ps = band.map(r => probe(r.st, k));
    const users = ps.filter(x => x.cov > 0);
    o[k] = { use: users.length, eff: users.filter(x => x.pass === true).length, need };
  }
  return o;
}
/* 只有"绝对尺"的键才出有效票；kind=rel/none 的键按覆盖判（与 gap-effect-table 同口径） */
function okOrCover(t, kind) { return kind === 'abs' ? t.eff >= t.need : t.use >= t.need; }

for (const [bName, band] of Object.entries(bands)) {
  const base = {};
  for (const [keys, ratio, g] of GRADE) base[g] = { ratio, keys, kind: null, t: tally(band, keys, ratio) };
  console.log('\n== 带 ' + bName + '（' + band.length + ' 枚）');
  console.log('成员\t掉的有效票\t掉的覆盖票\t因此跌破门槛的键');
  for (const m of band) {
    const rest = band.filter(x => x.id !== m.id);
    const lostEff = [], lostUse = [], broke = [];
    for (const [keys, ratio, g] of GRADE) {
      const t0 = base[g].t, t1 = tally(rest, keys, ratio);
      /* 摘掉一枚后该带枚数 -1 ⇒ 门槛也可能下降；判"跌破"用新门槛 */
      for (const k of keys) {
        if (t1[k].eff < t0[k].eff) lostEff.push(k + ' ' + t0[k].eff + '→' + t1[k].eff);
        if (t1[k].use < t0[k].use) lostUse.push(k + ' ' + t0[k].use + '→' + t1[k].use);
        const K = (RULER[k] || {}).kind || 'none';
        const was = okOrCover(t0[k], K), now = okOrCover(t1[k], K);
        if (was && !now) broke.push(g + ':' + k + '(' + (K === 'abs' ? '有效' : '覆盖') + ')');
      }
    }
    console.log([m.id, lostEff.join(' ') || '—', lostUse.join(' ') || '—', broke.join(' ') || '—'].join('\t'));
  }
}
