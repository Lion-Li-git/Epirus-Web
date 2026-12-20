// 分带「会用 + 有效」缺口表（口径的唯一消费者；门槛定义在 gap-lib.mjs）
// 用法：node docs/research/evidence-2026-12-21-night-p0/gap-effect-table.mjs [--pool=<tsv>] [--detail] [--keys=a,b]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RULER, T1, T2, T4, probe, loadPool } from './gap-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const { members, bands, docs } = loadPool(ROOT, arg('pool', 'champion-map/data/page/pool-members.tsv'));

const allKeys = new Set();
for (const id in docs) {
  Object.keys(docs[id].coverage || {}).forEach(k => allKeys.add(k));
  Object.keys(docs[id].perCast || {}).forEach(k => allKeys.add(k));
}
const T3 = [...allKeys].filter(k => !T1.includes(k) && !T2.includes(k) && !T4.includes(k)).sort();
const qt = (v, p) => (v.length ? v[Math.min(v.length - 1, Math.floor(p * v.length))] : null);

console.log('池 ' + members.length + ' 枚（hard ' + bands.hard.length + ' / soft ' + bands.soft.length + '） ‖ fixture=fx-pool1220v3e fp=a44c0862');
console.log('有效票 = coverage>0 且 totalUses>=20 且该键主尺>=门槛（gap-lib.mjs）；kind=rel 不出票，kind=none 无尺');
console.log('');
console.log(['级', '键', '尺度', '门槛', 'hard会用', 'hard有效', 'soft会用', 'soft有效', 'hard读数P10/中位/P90', 'soft读数P10/中位/P90', '每带需', '判定'].join('\t'));

const rows = [];
for (const [tier, keys] of [['T1', T1], ['T2', T2], ['T3', T3], ['T4', T4]]) {
  const target = tier === 'T4' ? 1 : tier === 'T1' ? 7 : tier === 'T2' ? 5 : 3;
  for (const k of keys) {
    const R = RULER[k] || { kind: 'none' };
    const cell = {};
    for (const b of ['hard', 'soft']) {
      const ps = bands[b].map(m => probe(docs[m.id], k));
      const users = ps.filter(x => x.cov > 0);
      const vals = users.map(x => x.val).filter(v => typeof v === 'number' && Number.isFinite(v)).sort((a, c) => a - c);
      cell[b] = { use: users.length, eff: users.filter(x => x.pass === true).length, dist: vals.length ? qt(vals, 0.1) + '/' + qt(vals, 0.5) + '/' + qt(vals, 0.9) : '—' };
    }
    const okUse = cell.hard.use >= target && cell.soft.use >= target;
    const okEff = cell.hard.eff >= target && cell.soft.eff >= target;
    let verdict;
    if (R.kind === 'none') verdict = okUse ? 'OK（无按次尺，只判覆盖）' : 'SHORT（无按次尺）';
    else if (R.kind === 'rel') verdict = okUse ? '覆盖OK·效率仅记录' : 'SHORT（效率仅记录）';
    else verdict = okEff ? 'OK' : (okUse ? '只覆盖不有效' : 'SHORT');
    rows.push([tier, k, R.kind, R.kind === 'abs' ? (k === 'ring' ? '断≤50且长≥1.5且链≥5' : R.f + '≥' + R.bar) : (R.kind === 'rel' ? 'rel' : '无'),
      cell.hard.use + '/10', cell.hard.eff + '/10', cell.soft.use + '/10', cell.soft.eff + '/10',
      cell.hard.dist, cell.soft.dist, String(target), verdict].join('\t'));
  }
}
rows.forEach(r => console.log(r));

if (process.argv.includes('--detail')) {
  const focus = (arg('keys', '') || 'ring,mine,miniT,laserEye,taunt,cannon,holo,rod,purify,dualGun,mirror,bigT,railgun,tank,transfer,drain,proto,snipe,sword').split(',');
  console.log('\n=== 逐枚明细（— = 该夹具里一次都没开出足够剂量）===');
  for (const b of ['hard', 'soft']) {
    console.log('\n-- ' + b + ' --');
    for (const m of bands[b]) {
      console.log(m.id + '\t' + focus.map(k => {
        const p = probe(docs[m.id], k);
        if (!p.cov) return k + '=—';
        return k + '=' + p.txt + (p.pass === true ? '✓' : p.pass === false ? '×' : '?') + '/' + p.uses + '手';
      }).join(' '));
    }
  }
}
