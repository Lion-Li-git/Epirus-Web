/* night-j2-agg.mjs — 解析 night-j2-ladder.sh 的 24 份日志并按 seed 聚合
 * 在册账（tools/diff-ladder-claims.mjs）要的是每对相邻档的 (d, se, sep)，键名 pool:2p / pool:multi / pool:long。
 * 聚合口径：d = 8 粒 seed 的配对差均值；se = 样本标准差 / √8 ⇒ σ = |d| / se；sep = |d| ≥ 2σ。
 *   ⚠ 这与单粒内部报的 ±se 不是同一个东西（那是 1500 局内的配对噪声，这是 seed 间方差）——
 *     在册账要的是"换一粒 seed 还会不会这样"，所以必须用 seed 间方差（memory: 重复测量不是复现）。
 * 另外报：8 粒里出现负号的粒数（方向稳定性）与极差。
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const flag = (n, d) => { const h = process.argv.find((x) => x.startsWith('--' + n + '=')); return h ? h.split('=').slice(1).join('=') : d; };
/* 12-07 加 --dir/--out：同一把尺要跑第二批 seed 复测时不能靠'复制一份脚本改路径'（那正是本仓栽过的第二份实现病） */
const DIR = join(ROOT, flag('dir', 'scratch/ladder8'));
const MAP = { p2: 'pool:2p', pmulti: 'pool:multi', plong: 'pool:long' };
const files = readdirSync(DIR).filter((f) => f.endsWith('.log'));
if (files.length !== 24) console.log('⚠ 日志 ' + files.length + ' 份（预期 24）⇒ 有粒没跑完，聚合只按现有数');

const per = {};
for (const fn of files) {
  const m = fn.match(/^(p2|pmulti|plong)-(\d+)\.log$/);
  if (!m) continue;
  const key = MAP[m[1]], txt = readFileSync(join(DIR, fn), 'utf8').replace(/\r/g, '');
  const pairs = [];
  for (const pm of txt.matchAll(/^ {4}(\S[^\n]*?)\s+→\s+(\S[^\n]*?)\s+([+-][0-9.]+) ±([0-9.]+)pt/gm)) {
    pairs.push({ from: pm[1].trim(), to: pm[2].trim(), d: Number(pm[3]), seWithin: Number(pm[4]) });
  }
  const lv = [];
  for (const lm of txt.matchAll(/^ {2}(\S[^\n]*?)\s+替身夺冠 ([0-9.]+)%/gm)) lv.push([lm[1].trim(), Number(lm[2])]);
  if (!pairs.length) { console.log('⛔ ' + fn + ' 里一个配对差都没解析出来 ⇒ 尺的输出格式漂了，聚合拒绝猜'); process.exit(2); }
  ((per[key] = per[key] || {})[m[2]] = { pairs, lv });
}

const out = {};
for (const key of Object.keys(per)) {
  const seeds = Object.keys(per[key]).sort();
  const np = per[key][seeds[0]].pairs.length;
  for (const s of seeds) if (per[key][s].pairs.length !== np) { console.log('⛔ ' + key + ' seed ' + s + ' 的配对行数 ' + per[key][s].pairs.length + ' ≠ ' + np); process.exit(2); }
  const rows = [];
  for (let i = 0; i < np; i++) {
    const ds = seeds.map((s) => per[key][s].pairs[i].d);
    const mean = ds.reduce((a, b) => a + b, 0) / ds.length;
    const sd = Math.sqrt(ds.reduce((a, b) => a + (b - mean) ** 2, 0) / (ds.length - 1));
    const se = sd / Math.sqrt(ds.length);
    const ws = seeds.map((s) => per[key][s].pairs[i].seWithin);
    const wMean = ws.reduce((a, b) => a + b, 0) / ws.length;
    rows.push({ from: per[key][seeds[0]].pairs[i].from, to: per[key][seeds[0]].pairs[i].to,
      d: +mean.toFixed(2), se: +se.toFixed(2), sigma: +(Math.abs(mean) / se).toFixed(1), sep: Math.abs(mean) >= 2 * se,
      // ↓ 在册账 `se` 列的**原含义**：单粒内部配对差的 1σ（跨 8 粒取均值）。换列名 = 换尺（AGENTS §8），
      //   所以登记到账里的是这一列，seed 间方差只作复现证据写在出处里。
      seWithinMean: +wMean.toFixed(2), sigmaWithin: +(Math.abs(mean) / wMean).toFixed(1),
      negSeeds: ds.filter((x) => x < 0).length, minD: +Math.min(...ds).toFixed(2), maxD: +Math.max(...ds).toFixed(2), n: ds.length });
  }
  const lvAcc = {};
  for (const s of seeds) for (const [n, v] of per[key][s].lv) (lvAcc[n] = lvAcc[n] || []).push(v);
  out[key] = { seeds: seeds.length, levels: Object.keys(lvAcc).map((n) => [n, +(lvAcc[n].reduce((a, b) => a + b, 0) / lvAcc[n].length).toFixed(1)]), pairs: rows };
}
writeFileSync(join(ROOT, flag('out', 'scratch/ladder8-agg.json')), JSON.stringify(out, null, 1) + '\n', 'utf8');
console.log('\n=== 8-seed 阶梯复测（跨 seed 聚合；se = seed 间标准差/√n） ===');
for (const key of Object.keys(out)) {
  console.log('\n' + key + ' ‖ 替身夺冠电平 ' + out[key].levels.map((x) => x[0] + ' ' + x[1] + '%').join(' / ') + ' ‖ n=' + out[key].seeds + ' 粒 seed');
  for (const p of out[key].pairs) {
    console.log('   ' + p.from + ' → ' + p.to + ' ：d=' + (p.d >= 0 ? '+' : '') + p.d.toFixed(2)
      + 'pt ‖ 册内口径 se(单粒 1σ 的均值)=' + p.seWithinMean.toFixed(2) + ' ⇒ ' + p.sigmaWithin.toFixed(1) + 'σ'
      + (p.sep ? ' ⇒ 分得开' : ' ⇒ **分不开**')
      + ' ‖ 8 粒：负号 ' + p.negSeeds + '/' + p.n + ' ‖ 极差 [' + p.minD + ', ' + p.maxD + '] ‖ seed 间 SEM=' + p.se.toFixed(2));
  }
}
console.log('\n落盘 ⇒ ' + flag('out', 'scratch/ladder8-agg.json'));
