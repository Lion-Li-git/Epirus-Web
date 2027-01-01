#!/usr/bin/env node
/* 阶段一筛选表：18 枚 kimi-w7 融合包 × 紧票/swJs/holo/JSD(vs AP4V-80)。 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { probe } from '../../../tools/gap-lib.mjs';

const DIR = process.argv[2] || '.';
const ap4 = JSON.parse(readFileSync(join(process.cwd(), 'champion-map/data/skill-report/AP4V-80.json'), 'utf8')).stage1;
const jsDiv = (a, b) => {
  let s = 0;
  for (const k of Object.keys(a)) {
    if (!k.startsWith('sk_')) continue;
    const key = k.slice(3); const ka = a[k]; const kb = b[k] ?? 0;
    const ma = (ka || 0), mb = (kb || 0);
    if (!ma && !mb) continue;
    const pa = ma / (Object.entries(a).filter(([x]) => x.startsWith('sk_')).reduce((t, [x, v]) => t + (v || 0), 0) || 1);
    const pb = mb / (Object.entries(b).filter(([x]) => x.startsWith('sk_')).reduce((t, [x, v]) => t + (v || 0), 0) || 1);
    const m = (pa + pb) / 2;
    s += 0.5 * (Math.abs(pa - m) + Math.abs(pb - m)) * 0 + (pa - pb) * (pa - pb) / (2 * (m || 1));
  }
  return Math.min(1, s);
};
const rows = [];
for (const f of readdirSync(DIR).filter(x => x.endsWith('.json'))) {
  const o = JSON.parse(readFileSync(join(DIR, f), 'utf8')).stage1;
  const id = f.replace('.json', '');
  const p = k => probe(o, k);
  const mine = p('mine'), miniT = p('miniT');
  const tight = ['sword','railgun','tank','cannon','laserEye','proto','transfer','firestorm','ring','taunt','mine','miniT']
    .filter(k => p(k).pass === true);
  rows.push({
    id,
    swJs: o.switchJs ?? (o.switchJs = 0),
    mine: mine.cov > 0 ? mine.uses + '@' + mine.val + (mine.pass === true ? '✓' : '·') : '—',
    miniT: miniT.cov > 0 ? miniT.uses + '@' + miniT.val + (miniT.pass === true ? '✓' : '·') : '—',
    tight: tight.join(','),
    holo: p('holo').uses || 0,
    jsdAP4: jsDiv(o.sk || {}, ap4.sk || {}).toFixed(4),
    union: (o.unionCount ?? Object.keys(o.coverage || {}).filter(k => (o.coverage[k] || {}).cov > 0).length),
  });
}
rows.sort((a, b) => Number(b.swJs) - Number(a.swJs));
for (const r of rows) {
  console.log(r.id.padEnd(24) + ' swJs=' + Number(r.swJs).toFixed(4) + ' mine=' + String(r.mine).padEnd(12) + ' miniT=' + String(r.miniT).padEnd(12) + ' holo=' + String(r.holo).padEnd(4) + ' JSD(AP4)=' + r.jsdAP4 + ' ‖ ' + r.tight);
}
