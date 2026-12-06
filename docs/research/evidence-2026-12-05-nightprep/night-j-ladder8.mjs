/* night-j-ladder8.mjs — 8-seed 难度阶梯复测 + 跨种子聚合（在册账现在只有 1 seed）
 *
 * 为什么重跑：`tools/diff-ladder-claims.mjs` 的 v2.2.15 那批读数自己标了「本笔只有 1 seed，幅度只作本批」，
 *   而 README 已经把"6 个相邻台阶全 ≥5.0σ"当现状写。v2.2.17 又动了池（进 1 退 1）⇒ 带均值变了，
 *   台阶是否还在必须重新量（AGENTS §7：判定要同看，读数要带出处）。
 * 口径：与白班/在册账同尺同参数 —— `probe-diff-ladder --pairs=1 --pool=1`，2P 用 n=2/1000 局，5P 用 n=5/1500 局 × multi/long。
 *   seed 77000..77007（8 粒）。跨种子聚合：d = 8 粒配对差的均值，se = 样本标准差/√8 ⇒ σ = |d|/se。
 *   ⚠ 这把尺报的是**人类替身夺冠率**（越低 = 该档越强），所以"正 = 后一档更容易被打赢"= 阶梯方向正确。
 * 用法：node night-j-ladder8.mjs [--out=scratch/ladder8.json]
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SEEDS = [77000, 77001, 77002, 77003, 77004, 77005, 77006, 77007];
const COMBOS = [
  { key: 'pool:2p', args: ['--n=2', '--mode=multi', '--games=1000'] },
  { key: 'pool:multi', args: ['--n=5', '--mode=multi', '--games=1500'] },
  { key: 'pool:long', args: ['--n=5', '--mode=long', '--games=1500'] },
];
const OUT = process.argv.find((a) => a.startsWith('--out=')) ? process.argv.find((a) => a.startsWith('--out=')).slice(6) : join(ROOT, 'scratch/ladder8.json');

function run(args, seed) {
  const raw = execFileSync(process.execPath, [join(ROOT, 'tools/probe-diff-ladder.mjs'), ...args, '--pairs=1', '--pool=1', '--seed=' + seed],
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
  const levels = [];
  for (const m of raw.matchAll(/([^·\n]+?)·?\s+冠军?[^\n]*?替身夺冠 ([0-9.]+)%/g)) levels.push([m[1].trim(), Number(m[2])]);
  const pairs = [];
  for (const m of raw.matchAll(/^\s{4}(\S[^\n]*?)\s+→\s+(\S[^\n]*?)\s+([+-][0-9.]+) ±([0-9.]+)pt（1σ/gm)) {
    pairs.push({ from: m[1].trim(), to: m[2].trim(), d: Number(m[3]), seWithin: Number(m[4]) });
  }
  if (!pairs.length) throw new Error('一次跑没解析出任何配对差（尺的输出格式漂了）：seed ' + seed);
  return { levels, pairs };
}

const agg = {};
for (const c of COMBOS) {
  const runs = [];
  for (const s of SEEDS) {
    const r = run(c.args, s);
    runs.push(r);
    console.log(c.key + ' seed ' + s + ' ‖ ' + r.pairs.map((p) => p.from + '→' + p.to + ' ' + (p.d >= 0 ? '+' : '') + p.d.toFixed(2)).join('  '));
  }
  const npair = runs[0].pairs.length;
  if (!runs.every((r) => r.pairs.length === npair)) throw new Error('不同 seed 的配对行数不一样（' + npair + ' vs ' + runs.map((r) => r.pairs.length).join(',') + '）');
  const rows = [];
  for (let i = 0; i < npair; i++) {
    const ds = runs.map((r) => r.pairs[i].d);
    const mean = ds.reduce((a, b) => a + b, 0) / ds.length;
    const sd = Math.sqrt(ds.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (ds.length - 1));
    const se = sd / Math.sqrt(ds.length);
    const neg = ds.filter((x) => x < 0).length;
    rows.push({ from: runs[0].pairs[i].from, to: runs[0].pairs[i].to, d: +mean.toFixed(2), se: +se.toFixed(2), sigma: +(Math.abs(mean) / se).toFixed(1), sep: Math.abs(mean) >= 2 * se, negSeeds: neg, minD: +Math.min(...ds).toFixed(2), maxD: +Math.max(...ds).toFixed(2) });
  }
  const lv = {};
  for (const r of runs) for (const [name, v] of r.levels) (lv[name] = lv[name] || []).push(v);
  const levels = Object.keys(lv).map((k) => [k, +(lv[k].reduce((a, b) => a + b, 0) / lv[k].length).toFixed(1)]);
  agg[c.key] = { levels, pairs: rows, seeds: SEEDS.length };
}
writeFileSync(OUT, JSON.stringify(agg, null, 1) + '\n', 'utf8');
console.log('\n=== 跨 8 粒 seed 聚合 ===');
for (const k of Object.keys(agg)) {
  console.log(k + ' ‖ 电平 ' + agg[k].levels.map((x) => x[0] + ' ' + x[1] + '%').join(' / '));
  for (const p of agg[k].pairs) console.log('   ' + p.from + ' → ' + p.to + ' ：' + (p.d >= 0 ? '+' : '') + p.d.toFixed(2) + ' ±' + p.se.toFixed(2) + 'pt（' + p.sigma.toFixed(1) + 'σ）' + (p.sep ? ' ⇒ 分得开' : ' ⇒ **分不开**') + ' ‖ 8 粒里负号 ' + p.negSeeds + ' 粒 ‖ 极差 [' + p.minD + ', ' + p.maxD + ']');
}
console.log('\n落盘 ⇒ ' + OUT);
