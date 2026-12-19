/* 12-20 V2C2P-RSH-s1 换槽后重测 diff-ladder-claims 的在册账。
 * 用法：node scratch/ladder-batch-1220.mjs [seeds] [jobs] [players] [games]
 *   批设计照在册口径：8 粒 seed（77000..）× 1000 局/档 · 同 seed 跨档逐局配对 · 跨 seed 求 ±SE。
 * 每格跑完立即追加 scratch/logs/ladder-batch-1220.jsonl ⇒ 中断后重跑自动跳过已有格子。
 */
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const NSEED = Number(process.argv[2] || 8);
const JOBS = Math.max(1, Math.min(8, Number(process.argv[3] || 5)));
const PLAYERS = String(process.argv[4] || '2,3,5,6,7,8').split(',').map(Number).filter(Boolean);
const GAMES = String(process.argv[5] || '1000');
const MODES = ['multi', 'long'];
const LOG = 'scratch/logs/ladder-batch-1220.jsonl';
const SEEDS = [];
for (let i = 0; i < NSEED; i++) SEEDS.push(77000 + i);

mkdirSync('scratch/logs', { recursive: true });

const done = new Set();
if (existsSync(LOG)) {
  for (const line of readFileSync(LOG, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try {
      const j = JSON.parse(line);
      done.add(j.n + '|' + j.mode + '|' + j.seed);
    } catch (e) { /* 末行可能被截断，忽略后重跑这一格 */ }
  }
}

const queue = [];
for (const n of PLAYERS) for (const mode of MODES) for (const seed of SEEDS) {
  if (done.has(n + '|' + mode + '|' + seed)) continue;
  queue.push({ n, mode, seed });
}
console.log('待跑 ' + queue.length + ' 格（已在册 ' + done.size + '）‖ ' + JOBS + ' 路并发');

function runOne(job) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [
      'tools/probe-diff-ladder.mjs', '--pool=1', '--quiet',
      '--n=' + job.n, '--mode=' + job.mode, '--tiers=lv:sparring,lv:regular,lv:hard',
      '--games=' + GAMES, '--seed=' + job.seed,
    ], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { err += d; });
    child.on('error', reject);
    child.on('close', code => {
      if (code !== 0) return reject(new Error('n=' + job.n + ' ' + job.mode + ' seed=' + job.seed + ' exit=' + code + ' :: ' + err.slice(0, 200)));
      const line = out.split('\n').filter(l => l.startsWith('{')).pop();
      if (!line) return reject(new Error('n=' + job.n + ' ' + job.mode + ' seed=' + job.seed + ' 没有机器行'));
      const j = JSON.parse(line);
      const pct = {};
      for (const r of j.rows) pct[r.id] = r.pct;
      for (const k of ['lv:hard', 'lv:regular', 'lv:sparring']) {
        if (pct[k] === undefined) return reject(new Error('n=' + job.n + ' ' + job.mode + ' seed=' + job.seed + ' 缺档 ' + k));
      }
      appendFileSync(LOG, JSON.stringify({ n: job.n, mode: job.mode, seed: job.seed, pct }) + '\n', 'utf8');
      console.log('ok n=' + job.n + ' ' + job.mode + ' s=' + job.seed + ' hard/regular/sparring=' + pct['lv:hard'] + '/' + pct['lv:regular'] + '/' + pct['lv:sparring']);
      resolve();
    });
  });
}

let cursor = 0;
const failures = [];
async function worker() {
  while (cursor < queue.length) {
    const job = queue[cursor++];
    try { await runOne(job); } catch (e) { failures.push(e.message); console.error('FAIL ' + e.message); }
  }
}
await Promise.all(Array.from({ length: Math.min(JOBS, queue.length) }, () => worker()));

const rows = readFileSync(LOG, 'utf8').split('\n').filter(l => l.trim()).map(l => JSON.parse(l));
const stat = (xs) => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  const v = xs.reduce((a, b) => a + (b - m) * (b - m), 0) / (xs.length - 1);
  const se = Math.sqrt(v / xs.length);
  return { d: +m.toFixed(2), se: +se.toFixed(2), sigma: se > 0 ? +(Math.abs(m) / se).toFixed(2) : null };
};
const groups = {};
for (const r of rows) {
  const key = r.n + '|' + r.mode;
  (groups[key] = groups[key] || []).push(r);
}
const result = {};
for (const key of Object.keys(groups).sort()) {
  const [n, mode] = key.split('|');
  const gs = groups[key];
  if (gs.length < NSEED) { console.log('· ' + n + 'P ' + mode + ' 只有 ' + gs.length + '/' + NSEED + ' 粒 seed ⇒ 不汇总'); continue; }
  const a = gs.map(r => r.pct['lv:regular'] - r.pct['lv:hard']);
  const b = gs.map(r => r.pct['lv:sparring'] - r.pct['lv:regular']);
  const label = n === '2' ? (mode === 'multi' ? 'pool:2p' : 'pool:2p:long') : n === '5' ? 'pool:' + mode : 'pool' + n + ':' + mode;
  const hardToRegular = stat(a);
  const regularToSparring = stat(b);
  result[label] = { hardToRegular, regularToSparring, seeds: gs.map(r => r.seed) };
  console.log(label + ' ‖ 困难→普通 ' + hardToRegular.d + ' ±' + hardToRegular.se + ' = ' + hardToRegular.sigma + 'σ' +
    (hardToRegular.sigma !== null && Math.abs(hardToRegular.d) >= 2 * hardToRegular.se ? ' 分得开' : ' **分不开**') +
    ' ‖ 普通→简单 ' + regularToSparring.d + ' ±' + regularToSparring.se + ' = ' + regularToSparring.sigma + 'σ' +
    (regularToSparring.sigma !== null && Math.abs(regularToSparring.d) >= 2 * regularToSparring.se ? ' 分得开' : ' **分不开**'));
}
writeFileSync('scratch/logs/ladder-batch-1220-summary.json', JSON.stringify(result, null, 1) + '\n', 'utf8');
console.log('⇒ scratch/logs/ladder-batch-1220.jsonl (' + rows.length + ' 格) ‖ 汇总追加到 -summary.json');
if (failures.length) {
  console.error('⛔ ' + failures.length + ' 格失败：' + failures.slice(0, 3).join(' | '));
  process.exit(1);
}
