// 现役池每枚的**页剂量 shortR 对账**：分带是按 shortR 定的（§十七之四 + memory「12-21 分级口径」），
//   而 arenaB-conditions-1214-page.tsv 是**追加式**表、同一枚有多批 seedBase ⇒ 必须点名 canonical seedBase=82200 再取最新一行。
// 本班踩过的坑：取"每枚最后一行"会把 87200 那批的读数当现行（M4 的 0.853 其实是 87200 行，82200 行是 1.141）。
// 用法：node docs/research/evidence-2026-12-21-night-p0/band-audit.mjs [seedBase]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SEED = process.argv[2] || '82200';
const rd = p => readFileSync(join(ROOT, p), 'utf8').replace(/\r/g, '').split('\n').filter(l => l.trim());

const pl = rd('champion-map/data/page/pool-members.tsv');
const ph = Object.fromEntries(pl[0].split('\t').map((c, i) => [c, i]));
const pool = pl.slice(1).map(l => { const c = l.split('\t'); return { id: c[ph.id], tier: c[ph.tier] }; });

const al = rd('champion-map/data/arenaB-conditions-1214-page.tsv');
const ah = Object.fromEntries(al[0].split('\t').map((c, i) => [c, i]));
const rows = al.slice(1).map(l => { const c = l.split('\t'); return { id: c[ah.id], at: c[ah.at], seed: c[ah.seedBase], r: Number(c[ah.shortR]) }; });

const byId = new Map();
let seedMiss = 0;
for (const r of rows) {
  if (r.seed !== SEED) continue;
  const cur = byId.get(r.id);
  if (!cur || cur.at < r.at) byId.set(r.id, r);
}
console.log('canonical seedBase=' + SEED + ' ‖ 表里该 seed 有读数的枚数 ' + byId.size + ' ‖ 总行数 ' + rows.length);

const out = pool.map(m => ({ ...m, r: byId.has(m.id) ? byId.get(m.id).r : null, at: byId.get(m.id)?.at || '' }));
const miss = out.filter(o => o.r === null).map(o => o.id);
if (miss.length) console.log('⚠ 现役里在 ' + SEED + ' 没有行的：' + miss.join(' ‖ '));
out.sort((a, b) => (b.r ?? -99) - (a.r ?? -99));
console.log('id'.padEnd(22) + 'tier'.padEnd(6) + 'shortR');
for (const o of out) console.log(o.id.padEnd(22) + o.tier.padEnd(6) + (o.r === null ? '—' : o.r.toFixed(6)));

const hard = out.filter(o => o.tier === 'hard' && o.r !== null).map(o => o.r);
const soft = out.filter(o => o.tier === 'soft' && o.r !== null).map(o => o.r);
console.log('hard 段实测 min/max = ' + Math.min(...hard).toFixed(6) + ' / ' + Math.max(...hard).toFixed(6) + '（n=' + hard.length + '）');
console.log('soft 段实测 min/max = ' + Math.min(...soft).toFixed(6) + ' / ' + Math.max(...soft).toFixed(6) + '（n=' + soft.length + '）');
// 交叠检查：有没有 soft 枚比某些 hard 枚更"难"
const hardMin = Math.min(...hard), softMax = Math.max(...soft);
console.log('交叠：softMax ' + softMax.toFixed(6) + ' ' + (softMax > hardMin ? '>' : '≤') + ' hardMin ' + hardMin.toFixed(6) +
  (softMax > hardMin ? ' ⇒ **两带有交叠**，逐枚倒挂 ' + out.filter(o => o.tier === 'soft' && o.r > hardMin).map(x => x.id + '=' + x.r.toFixed(3)).join(' ‖ ') : ' ⇒ 两带在实测上分得开'));
for (const o of out) if (o.tier === 'soft' && o.r !== null && o.r > hardMin) console.log('   倒挂：' + o.id + ' soft 但 shortR ' + o.r.toFixed(6) + ' > hard 下界 ' + hardMin.toFixed(6));
for (const o of out) if (o.tier === 'hard' && o.r !== null && o.r < softMax) console.log('   倒挂：' + o.id + ' hard 但 shortR ' + o.r.toFixed(6) + ' < soft 上界 ' + softMax.toFixed(6));
