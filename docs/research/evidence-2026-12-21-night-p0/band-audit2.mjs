// 分带尺的**跨 seedBase 聚合**对账：arenaB-conditions-1214-page.tsv 的 shortR 在单粒 seed 上噪声有多大？
//   为什么要有这份：§十七之四 用"每枚取最后一行"定档，那既混了 seedBase、又把单粒读数当尺。
//   本班实测同一枚在 6 粒 seedBase 上 shortR 能摆 ±0.18 ⇒ 单粒不足以定档，更不足以说"两带分段"。
// 用法：node docs/research/evidence-2026-12-21-night-p0/band-audit2.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const rd = p => readFileSync(join(ROOT, p), 'utf8').replace(/\r/g, '').split('\n').filter(l => l.trim());

const pl = rd('champion-map/data/page/pool-members.tsv');
const ph = Object.fromEntries(pl[0].split('\t').map((c, i) => [c, i]));
const tier = new Map(pl.slice(1).map(l => { const c = l.split('\t'); return [c[ph.id], c[ph.tier]]; }));

const al = rd('champion-map/data/arenaB-conditions-1214-page.tsv');
const ah = Object.fromEntries(al[0].split('\t').map((c, i) => [c, i]));
const acc = new Map();
for (const l of al.slice(1)) {
  const c = l.split('\t');
  const id = c[ah.id], seed = c[ah.seedBase], r = Number(c[ah.shortR]);
  if (!isFinite(r)) continue;
  const m = acc.get(id) || new Map();
  m.set(seed, { r, at: c[ah.at] });
  acc.set(id, m);
}

function agg(id) {
  const m = acc.get(id);
  if (!m) return null;
  const v = [...m.values()].map(x => x.r);
  const n = v.length;
  const mean = v.reduce((a, b) => a + b, 0) / n;
  const sd = n > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : 0;
  return { n, mean, sd, se: n > 1 ? sd / Math.sqrt(n) : 0, seeds: [...m.keys()].sort() };
}
const stats = agg('V3-Q1221-W2');
console.log('单枚跨 seed 的散布实测（W2 为例）：n=' + stats.n + ' mean=' + stats.mean.toFixed(4) + ' sd=' + stats.sd.toFixed(4) + ' SE=' + stats.se.toFixed(4));

const rows = [...tier.keys()].map(id => ({ id, tier: tier.get(id), a: agg(id) })).filter(r => r.a);
const noRow = [...tier.keys()].filter(id => !agg(id)).map(id => id + '(' + tier.get(id) + ')');
console.log('现役 ' + tier.size + ' 枚里有 page 读数的 ' + rows.length + ' 枚' + (noRow.length ? ' ‖ 缺行：' + noRow.join(' ‖ ') : ''));
rows.sort((x, y) => y.a.mean - x.a.mean);
console.log('id'.padEnd(22) + 'tier'.padEnd(6) + 'mean'.padStart(8) + '  SE'.padStart(7) + '  n  逐粒 min/max');
for (const r of rows) {
  const v = [...acc.get(r.id).values()].map(x => x.r);
  console.log(r.id.padEnd(22) + r.tier.padEnd(6) + r.a.mean.toFixed(4).padStart(8) + ' ±' + r.a.se.toFixed(4).padStart(6) +
    String(r.a.n).padStart(4) + '   ' + Math.min(...v).toFixed(3) + '/' + Math.max(...v).toFixed(3));
}
const hard = rows.filter(r => r.tier === 'hard'), soft = rows.filter(r => r.tier === 'soft');
const hMean = hard.map(r => r.a.mean), sMean = soft.map(r => r.a.mean);
console.log('按**聚合均值**：hard 段 ' + Math.min(...hMean).toFixed(4) + ' – ' + Math.max(...hMean).toFixed(4) +
  ' ‖ soft 段 ' + Math.min(...sMean).toFixed(4) + ' – ' + Math.max(...sMean).toFixed(4));
const hMin = Math.min(...hMean), sMax = Math.max(...sMean);
const inv = [];
for (const r of soft) if (r.a.mean > hMin) inv.push(r.id + '(soft ' + r.a.mean.toFixed(3) + ')');
for (const r of hard) if (r.a.mean < sMax) inv.push(r.id + '(hard ' + r.a.mean.toFixed(3) + ')');
console.log('跨带倒挂（按聚合均值）' + inv.length + ' 枚：' + (inv.join(' ‖ ') || '无'));
