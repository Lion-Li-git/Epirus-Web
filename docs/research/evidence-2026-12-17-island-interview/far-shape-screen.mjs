/* 在盘件的"远 + 形状对"筛选：用 behavior-signatures.tsv（87 维）算每枚非在册件到现役 27 枚的最小欧氏距离，
 *   再对最远的前 N 枚现读权重长度（19,681 = 现役产线形状），免得把 12-14 之前的旧形状当候选。 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { packArr, parseMeta } from '../champion-map/pack-id.mjs';

const sig = readFileSync('champion-map/data/behavior-signatures.tsv', 'utf8').replace(/\r/g, '').trim().split('\n');
const h = sig[0].split('\t');
const DIMS = h.slice(1).filter((c, i) => h[i + 1] !== undefined);
const idx = {}; h.forEach((c, i) => { idx[c] = i; });
const numCols = h.map((c, i) => ({ c, i })).filter(x => x.c !== 'pack_id' && x.c !== 'acts');

const pm = readFileSync('champion-map/data/page/pool-members.tsv', 'utf8').replace(/\r/g, '').trim().split('\n');
const ph = pm[0].split('\t');
const poolIds = new Set(pm.slice(1).map(l => l.split('\t')[ph.indexOf('id')]));

const rows = new Map();
for (const l of sig.slice(1)) {
  const c = l.split('\t');
  if (!c[0]) continue;
  const v = numCols.map(x => Number(c[x.i])).map(Number);
  rows.set(c[0], v);
}
function dist(a, b) { let s = 0; for (let i = 0; i < a.length; i++) { const x = a[i], y = b[i]; if (!isFinite(x) || !isFinite(y)) continue; const d = x - y; s += d * d; } return Math.sqrt(s); }
const poolVecs = [...poolIds].map(id => rows.get(id)).filter(Boolean);
if (poolVecs.length < 20) { console.error('⛔ 在册件签名不足（' + poolVecs.length + '）⇒ 先补 behavior-signatures'); process.exit(2); }

const scored = [];
for (const [id, v] of rows) {
  if (poolIds.has(id)) continue;
  let mn = Infinity; for (const p of poolVecs) { const d = dist(v, p); if (d < mn) mn = d; }
  if (isFinite(mn)) scored.push({ id, mn });
}
scored.sort((a, b) => b.mn - a.mn);

console.log('在盘非在册件（有 87 维签名）' + scored.length + ' 枚 ‖ 现役 27 枚之间的最小签名距离参照：');
let poolMin = Infinity;
for (let i = 0; i < poolVecs.length; i++) for (let j = i + 1; j < poolVecs.length; j++) { const d = dist(poolVecs[i], poolVecs[j]); if (d < poolMin) poolMin = d; }
console.log('   池内最近的一对（87 维欧氏）= ' + poolMin.toFixed(3));
console.log('\n最远的前 24 枚 + 现读权重长度：');
for (const s of scored.slice(0, 24)) {
  const f = 'docs/artifacts/' + s.id + '.bak';
  let shape = '文件不在盘';
  if (existsSync(f)) {
    const txt = readFileSync(f, 'utf8');
    const n = packArr(txt).length;
    const m = parseMeta(txt) || {};
    shape = 'params=' + n + (n === 19681 ? ' ✅现形状' : ' ⚠旧形状') + ' v=' + (m.v || '?');
  }
  console.log('   ' + s.id.padEnd(30) + ' 到池最小距离=' + s.mn.toFixed(3) + ' ‖ ' + shape);
}
