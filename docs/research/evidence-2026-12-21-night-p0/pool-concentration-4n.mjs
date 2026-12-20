// 现役池在 4N 行为签名（sk_* 30 维，每枚 ~8.6 万次出手）上的聚集度
// 距离 = Jensen–Shannon（tools/switch-lib.mjs 的 jsDiv，单一实现）
// 对照 = 全册 behavior-signatures.tsv 里 acts>=50000 的行的"最近邻距离"分布
// 用法：node docs/research/evidence-2026-12-21-night-p0/pool-concentration-4n.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { jsDiv } from '../../../tools/switch-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const sigLines = readFileSync(join(ROOT, 'champion-map', 'data', 'behavior-signatures.tsv'), 'utf8').replace(/\r/g, '').split('\n').filter(x => x.trim());
const H = sigLines[0].split('\t');
const SK = H.map((c, i) => [c, i]).filter(([c]) => c.startsWith('sk_'));
const rows = sigLines.slice(1).map(l => {
  const c = l.split('\t');
  const v = {};
  for (const [k, i] of SK) v[k.slice(3)] = Number(c[i]) || 0;
  return { id: c[0], acts: Number(c[1]) || 0, v };
});
const byId = new Map(rows.map(r => [r.id, r]));

const poolLines = readFileSync(join(ROOT, 'champion-map', 'data', 'page', 'pool-members.tsv'), 'utf8').replace(/\r/g, '').split('\n').filter(x => x.trim() && !x.startsWith('#'));
const ph = Object.fromEntries(poolLines[0].split('\t').map((c, i) => [c, i]));
const pool = poolLines.slice(1).map(l => { const c = l.split('\t'); return { id: c[ph.id], tier: c[ph.tier] }; });

const have = pool.map(m => ({ ...m, s: byId.get(m.id) })).filter(m => m.s);
const missing = pool.filter(m => !byId.get(m.id)).map(m => m.id);
console.log('池 4N 签名在册 ' + have.length + '/' + pool.length + (missing.length ? ' ‖ 缺行：' + missing.join(',') : ''));

const P = have.map(m => m.s);
const pairs = [];
for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) pairs.push({ a: have[i].id, b: have[j].id, bands: have[i].tier + '+' + have[j].tier, d: jsDiv(P[i].v, P[j].v) });
pairs.sort((x, y) => x.d - y.d);
const ds = pairs.map(p => p.d).sort((a, b) => a - b);
const q = p => ds[Math.min(ds.length - 1, Math.floor(p * ds.length))];
console.log('池内两两 ' + pairs.length + ' 对：P10 ' + q(0.1).toFixed(4) + ' / 中位 ' + q(0.5).toFixed(4) + ' / P90 ' + q(0.9).toFixed(4));
console.log('最远对 ' + pairs[pairs.length - 1].d.toFixed(4) + '（' + pairs[pairs.length - 1].a + ' ↔ ' + pairs[pairs.length - 1].b + '）');

// 每枚的最近邻
for (let i = 0; i < P.length; i++) {
  let best = null;
  for (let j = 0; j < P.length; j++) {
    if (i === j) continue;
    const d = jsDiv(P[i].v, P[j].v);
    if (!best || d < best.d) best = { d, id: have[j].id, tier: have[j].tier };
  }
  console.log('  最近邻 ' + have[i].id + '(' + have[i].tier + ') → ' + best.id + '(' + best.tier + ') JSD=' + best.d.toFixed(4));
}

console.log('\n最像的 12 对：');
pairs.slice(0, 12).forEach(p => console.log('  ' + p.d.toFixed(4) + '  ' + p.a + ' ↔ ' + p.b + '  [' + p.bands + ']'));

// 全册对照：acts>=50000 的行的最近邻分布
const rich = rows.filter(r => r.acts >= 50000);
console.log('\n对照集（全册 acts>=50000）' + rich.length + ' 枚的最近邻距离分布：');
const poolSet = new Set(pool.map(m => m.id));
const nn = [];
for (let i = 0; i < rich.length; i++) {
  let best = Infinity;
  for (let j = 0; j < rich.length; j++) {
    if (i === j) continue;
    const d = jsDiv(rich[i].v, rich[j].v);
    if (d < best) best = d;
  }
  nn.push({ id: rich[i].id, d: best, inPool: poolSet.has(rich[i].id) });
}
nn.sort((a, b) => a.d - b.d);
const nd = nn.map(x => x.d);
const nq = p => nd[Math.min(nd.length - 1, Math.floor(p * nd.length))];
console.log('  P10 ' + nq(0.1).toFixed(4) + ' / 中位 ' + nq(0.5).toFixed(4) + ' / P90 ' + nq(0.9).toFixed(4));
const inN = nn.filter(x => x.inPool).sort((a, b) => a.d - b.d);
console.log('  现役 20 枚在该对照集里的最近邻：' + inN.map(x => x.d.toFixed(3)).join(' '));
console.log('  全册最不孤独的 8 枚（外岛候选）：' + nn.slice(-8).reverse().map(x => x.id + '=' + x.d.toFixed(3)).join(' '));
