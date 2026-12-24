#!/usr/bin/env node
/* fx-pool1225a 重扫后的 A 档验收：
 *   ① T4（rod/purify/dualGun/mirror）逐枚 uses/cov 旧(1224 备份)→新，点名"新咒桌是否让别的成员开始净化"；
 *   ② 分带覆盖表按新格重算（OK/short 与 1224 代的差——注意 §八：跨代次数字只并排、不混表）。
 * 前提：docs/research/evidence-2026-12-24-night/pool1224/ 里有重扫前 26 份 JSON 的备份。
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { probe, loadPool } from '../../../tools/gap-lib.mjs';
const ROOT = join(import.meta.dirname, '..', '..', '..');
const OLD = join(import.meta.dirname, 'pool1224');
const { members, docs } = loadPool(ROOT);
const T4 = ['rod', 'purify', 'dualGun', 'mirror'];
console.log('== T4 逐枚 uses 旧→新（fx1224→fx1225）==');
let changed = 0;
for (const m of members) {
  const op = join(OLD, m.id + '.json');
  if (!existsSync(op)) { console.log(m.id, '无旧备份'); continue; }
  const o = JSON.parse(readFileSync(op, 'utf8')).stage1;
  const rows = [];
  for (const k of T4) {
    const a = probe(o, k), b = probe(docs[m.id], k);
    if (a.uses !== b.uses || a.cov !== b.cov) { rows.push(`${k}: cov${a.cov}→${b.cov} uses${a.uses}→${b.uses}${b.pass === true ? ' ⇒过线' : ''}`); changed++; }
  }
  if (rows.length) console.log(m.tier, m.id, '‖', rows.join(' ‖ '));
}
console.log('T4 变化条目:', changed);
console.log('\n== 分带覆盖（新代 fx1225a）==');
const bands = { hard: members.filter(m => m.tier === 'hard'), soft: members.filter(m => m.tier === 'soft') };
const allKeys = new Set();
for (const id in docs) { Object.keys(docs[id].coverage || {}).forEach(k => allKeys.add(k)); }
const T1 = ['ji', 'gun', 'sword', 'snipe', 'guard', 'reflect', 'bagua'], T2 = ['ring', 'bigT', 'railgun', 'tank'];
const T3 = [...allKeys].filter(k => !T1.includes(k) && !T2.includes(k) && !T4.includes(k)).sort();
let okN = 0, shortN = 0;
for (const [bn, band] of Object.entries(bands)) {
  let ok = 0, short = 0; const shorts = [];
  for (const [ks, ratio] of [[T1, 2 / 3], [T2, 1 / 2], [T3, 1 / 4], [T4, 1 / 10]]) {
    const need = Math.max(1, Math.ceil(ratio * band.length));
    for (const k of ks) {
      if (!allKeys.has(k)) continue;
      const ps = band.map(m => probe(docs[m.id], k));
      const use = ps.filter(x => x.cov > 0).length, eff = ps.filter(x => x.pass === true).length;
      const kind = (k === 'ring' || ['ji', 'gun', 'sword', 'snipe', 'guard', 'reflect', 'bagua', 'firestorm', 'curse', 'charge', 'shift'].includes(k)) ? (['ji', 'gun', 'firestorm', 'curse', 'charge'].includes(k) ? 'none' : k === 'ring' ? 'abs' : 'rel') : 'abs';
      const isOk = kind === 'none' ? use >= need : eff >= need;
      if (isOk) ok++; else { short++; shorts.push(k); }
    }
  }
  okN += ok; shortN += short;
  console.log(bn, 'OK', ok, '‖ short', short, '‖', shorts.join(','));
}
console.log('全池', okN, '/', okN + shortN, '（1224 代在册读数 = 39/43，跨代只并排）');
