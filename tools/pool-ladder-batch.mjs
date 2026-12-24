#!/usr/bin/env node
/* pool-ladder-batch.mjs —— 难度阶梯批量配对跑手（2P/3P/5P/8P × multi/long，跳过 6P/7P）
 *
 * 用法：
 *   node tools/pool-ladder-batch.mjs --preset=fast [--jobs=10] [--out=scratch/logs/ladder-fast.json]
 *   node tools/pool-ladder-batch.mjs --preset=full [--jobs=10] [--out=scratch/logs/ladder-full.json]
 *   node tools/pool-ladder-batch.mjs --seeds=4 --games=500 [--write-claims]
 *
 * preset:
 *   fast = 4 粒 seed × 500 局/档（常规换池 ≈ 2.5 min，当前阶梯 5.3–22σ 下仍清晰分辨）
 *   full = 8 粒 seed × 1000 局/档（正式里程碑/贴线复核 ≈ 10 min）
 */
import { spawn, execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rejectUnknownFlags } from './audit-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
rejectUnknownFlags(argv, ['preset', 'seeds', 'games', 'jobs', 'log', 'out', 'seed0', 'dry', 'write-claims'], 'pool-ladder-batch');
const arg = (k, d = '') => { const h = argv.find(a => a.startsWith('--' + k + '=')); return h ? h.slice(k.length + 3) : d; };
const has = (k) => argv.includes('--' + k);

const PRESET = arg('preset', 'fast');
if (!['fast', 'full'].includes(PRESET)) {
  console.error('⛔ --preset= 仅支持 fast|full（收到 ' + PRESET + '）');
  process.exit(64);
}
const NSEED = Math.max(2, Number(arg('seeds', PRESET === 'full' ? 8 : 4)));
const GAMES = String(Math.max(100, Number(arg('games', PRESET === 'full' ? 1000 : 500))));
const JOBS = Math.max(1, Math.min(12, Number(arg('jobs', 10))));
const SEED0 = Number(arg('seed0', 78000));
const STAMP = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
const LOG = arg('log', 'scratch/logs/ladder-batch-' + PRESET + '-' + STAMP + '.jsonl');
const SUM = arg('out', 'scratch/logs/ladder-batch-' + PRESET + '-' + STAMP + '-summary.json');

const SPECS = [
  [2, 'multi', 'pool:2p'],
  [2, 'long',  'pool:2p:long'],
  [3, 'multi', 'pool3:multi'],
  [3, 'long',  'pool3:long'],
  [5, 'multi', 'pool:multi'],
  [5, 'long',  'pool:long'],
  [8, 'multi', 'pool8:multi'],
  [8, 'long',  'pool8:long'],
];
const SEEDS = Array.from({ length: NSEED }, (_, i) => SEED0 + i);

if (has('dry')) {
  console.log('pool-ladder-batch DRY: preset=' + PRESET + ' seeds=' + NSEED + ' games=' + GAMES + ' cells=' + (SPECS.length * NSEED) + ' jobs=' + JOBS + ' out=' + SUM);
  process.exit(0);
}

mkdirSync(join(ROOT, 'scratch', 'logs'), { recursive: true });
const done = new Set();
if (existsSync(LOG)) {
  for (const line of readFileSync(LOG, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try { const j = JSON.parse(line); done.add(j.label + '|' + j.seed); } catch { /* ignore broken tail */ }
  }
}
const queue = [];
for (const [n, mode, label] of SPECS) for (const seed of SEEDS) {
  if (!done.has(label + '|' + seed)) queue.push({ n, mode, label, seed });
}
console.log('pool-ladder-batch [' + PRESET + ']：待跑 ' + queue.length + ' 格（' + NSEED + ' seeds × ' + GAMES + 'g，已在册 ' + done.size + '）‖ ' + JOBS + ' 路并发（跳过 6P/7P）');

function runOne(job) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [
      'tools/probe-diff-ladder.mjs', '--pool=1', '--quiet',
      '--n=' + job.n, '--mode=' + job.mode, '--tiers=lv:sparring,lv:regular,lv:hard',
      '--games=' + GAMES, '--seed=' + job.seed,
    ], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { err += d; });
    child.on('error', reject);
    child.on('close', code => {
      if (code !== 0) return reject(new Error(job.label + ' seed=' + job.seed + ' exit=' + code + ' :: ' + err.slice(0, 200)));
      const line = out.split('\n').filter(l => l.startsWith('{')).pop();
      if (!line) return reject(new Error(job.label + ' seed=' + job.seed + ' 无机器行'));
      const j = JSON.parse(line);
      const pct = Object.fromEntries(j.rows.map(r => [r.id, r.pct]));
      appendFileSync(LOG, JSON.stringify({ n: job.n, mode: job.mode, label: job.label, seed: job.seed, pct }) + '\n', 'utf8');
      console.log('ok ' + job.label.padEnd(12) + ' s=' + job.seed + ' ' + pct['lv:hard'] + '/' + pct['lv:regular'] + '/' + pct['lv:sparring']);
      resolve();
    });
  });
}

let cur = 0;
const fails = [];
await Promise.all(Array.from({ length: Math.min(JOBS, queue.length) }, async () => {
  while (cur < queue.length) {
    const job = queue[cur++];
    try { await runOne(job); } catch (e) { fails.push(e.message); console.error('FAIL', e.message); }
  }
}));

const rows = readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
const stat = xs => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  const v = xs.reduce((a, b) => a + (b - m) * (b - m), 0) / (xs.length - 1);
  const se = Math.sqrt(v / xs.length);
  return { d: +m.toFixed(2), se: +se.toFixed(2), sigma: se > 0 ? +(Math.abs(m) / se).toFixed(2) : null };
};
const out = { preset: PRESET, seeds: NSEED, games: Number(GAMES), modes: {} };
let tight = [];
for (const [, , label] of SPECS) {
  const gs = rows.filter(r => r.label === label);
  if (gs.length < NSEED) continue;
  const h2r = stat(gs.map(r => r.pct['lv:regular'] - r.pct['lv:hard']));
  const r2s = stat(gs.map(r => r.pct['lv:sparring'] - r.pct['lv:regular']));
  out.modes[label] = { hardToRegular: h2r, regularToSparring: r2s, seeds: gs.map(r => r.seed) };
  console.log(label.padEnd(12) + ' ‖ hard→reg ' + h2r.d + '±' + h2r.se + ' (' + h2r.sigma + 'σ) ‖ reg→spar ' + r2s.d + '±' + r2s.se + ' (' + r2s.sigma + 'σ)');
  if ((h2r.sigma ?? 0) < 3) tight.push(label + ':hard→reg(' + h2r.sigma + 'σ)');
  if ((r2s.sigma ?? 0) < 3) tight.push(label + ':reg→spar(' + r2s.sigma + 'σ)');
}
writeFileSync(SUM, JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log('已写 ' + SUM + (tight.length ? ' ‖ ⚠ 贴线(<3σ)建议补跑 --preset=full：' + tight.join(', ') : ' ‖ 全部 ≥3σ'));
if (has('write-claims')) {
  if (fails.length) { console.error('⛔ 本批有失败格，不自动写 LADDER_CLAIM'); process.exit(1); }
  execFileSync(process.execPath, [join(ROOT, 'tools', 'sync-ladder-claims.mjs'), '--summary=' + SUM], { cwd: ROOT, stdio: 'inherit' });
}
try {
  const sig = execFileSync(process.execPath, [join(ROOT, 'tools', 'diff-ladder-claims.mjs')], { cwd: ROOT, encoding: 'utf8' });
  if (sig.trim()) console.log(sig.trim());
} catch { /* diff-ladder-claims is primarily a module */ }
if (fails.length) process.exit(1);
