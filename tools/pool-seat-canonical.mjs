#!/usr/bin/env node
/* pool-seat-canonical.mjs —— 生成现役池的 canonical 两批人席表。
 *
 * 为什么需要它：`tools/probe-human-seat.mjs` 只打印，`champion-map/seat-parse.mjs` 只解析；此前 90210/90211
 * 两张表靠临时脚本拼接，规则换代后没有一条入口能证明它们与当前池同代。本工具把“现役池 + 基准包 → 两批表”
 * 收成一条命令，并把规则指纹、测量时刻、池名册签名直接写进表尾。
 *
 * 用法：node tools/pool-seat-canonical.mjs [--seeds=90210,90211] [--games=200] [--pool=<pool-members.tsv>]
 *       [--base=js/bundled-champion-3p.js] [--out-dir=champion-map] [--jobs=6] [--keep-raw] [--force]
 *
 * 成本账（12-20 实测）：2 枚 × 20 局 × 两口径 × 7 格约 15.7s ⇒ 28 枚 × 200 局单进程约 36 分钟。
 * 默认把每批表按包切成 6 组，两个 seed 同时跑；分片 stdout 最终仍按原包序合成，交给同一个 `seat-parse`。
 */
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { rulesFingerprint } from './rules-fingerprint.mjs';
import { poolSeatSignature, rdTable } from '../champion-map/seat-rule.mjs';

function runNode(args) {
  return new Promise((resolvePromise, rejectPromise) => {
    execFile(process.execPath, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }, (err, stdout, stderr) => {
      if (err) {
        err.stdout = stdout;
        err.stderr = stderr;
        rejectPromise(err);
        return;
      }
      resolvePromise(stdout);
    });
  });
}

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const argv = process.argv.slice(2);
rejectUnknownFlags(argv, ['seeds', 'games', 'pool', 'base', 'out-dir', 'jobs', 'reuse-stamp', 'reuse-chunks', 'keep-raw', 'force', 'dry'], 'pool-seat-canonical');
const flag = (name, def = '') => {
  const hit = argv.find(a => a.startsWith('--' + name + '='));
  return hit ? hit.slice(name.length + 3) : def;
};
const has = name => argv.includes('--' + name);

const SEEDS = String(flag('seeds', '90210,90211')).split(',').map(s => s.trim()).filter(Boolean);
const GAMES = Number(flag('games', '200'));
const JOBS = Number(flag('jobs', '6'));
if (!Number.isInteger(JOBS) || JOBS < 1 || JOBS > 12) {
  console.error('用法：--jobs 必须是 1–12 的整数');
  process.exit(64);
}
if (!SEEDS.length || SEEDS.length > 2 || !SEEDS.every(s => /^\d+$/.test(s))) {
  console.error('用法：--seeds 可给 1–2 个数字 seed（默认 canonical 的 90210,90211）');
  process.exit(64);
}
if (!Number.isInteger(GAMES) || GAMES < 200) {
  console.error('用法：--games 必须是整数且不低于 200 局/格');
  process.exit(64);
}

const POOL = flag('pool', join(ROOT, 'champion-map', 'data', 'page', 'pool-members.tsv'));
const BASE = flag('base', join(ROOT, 'js', 'bundled-champion-3p.js'));
const OUT_DIR = resolve(ROOT, flag('out-dir', join(ROOT, 'champion-map')));
if (!existsSync(POOL) || !existsSync(BASE)) {
  console.error('缺输入：pool=' + POOL + '（' + existsSync(POOL) + '） base=' + BASE + '（' + existsSync(BASE) + '）');
  process.exit(2);
}

const poolTable = rdTable(POOL, readFileSync(POOL, 'utf8'));
for (const key of ['id', 'wid', 'path', 'tier']) {
  if (poolTable.h[key] === undefined) {
    console.error('池表缺列 ' + key + '：' + POOL);
    process.exit(2);
  }
}
const relFromRoot = p => relative(ROOT, resolve(ROOT, p)).split(sep).join('/');
const poolPacks = poolTable.rows.map(r => relFromRoot(r[poolTable.h.path]));
const missingPool = poolPacks.filter(p => !existsSync(join(ROOT, p)));
if (missingPool.length) {
  console.error('池成员权重不在盘上（' + missingPool.length + ' 枚）：' + missingPool.slice(0, 5).join(' ‖ '));
  process.exit(2);
}
const packs = [relFromRoot(BASE)].concat(poolPacks);
const poolSig = poolSeatSignature(poolTable);
const stamp = flag('reuse-stamp') || new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
if (!/^\d{14}$/.test(stamp)) {
  console.error('用法：--reuse-stamp 必须是 14 位时间戳（例如 20261219165856）');
  process.exit(64);
}
const fp = rulesFingerprint();
const targets = SEEDS.map(s => join(OUT_DIR, 'pool-seat-' + s + '.tsv'));
const staleTargets = targets.filter(p => existsSync(p) && !has('force'));
if (staleTargets.length) {
  console.error('目标已存在，拒绝覆盖（先归档旧表，再显式加 --force）：' + staleTargets.join(' ‖ '));
  process.exit(3);
}
if (has('dry')) {
  console.log('pool-seat-canonical DRY: packs=' + packs.length + ' jobs=' + JOBS + ' poolSig=' + poolSig + ' fp=' + fp +
    ' seeds=' + SEEDS.join(',') + ' games=' + GAMES + ' outputs=' + targets.join(','));
  process.exit(0);
}

const rawDir = join(ROOT, 'scratch', 'logs');
mkdirSync(rawDir, { recursive: true });
mkdirSync(OUT_DIR, { recursive: true });

async function runSeed(seed, index) {
  const rawPath = join(rawDir, 'pool-seat-canonical-' + seed + '-' + stamp + '.txt');
  const chunkDir = join(rawDir, 'pool-seat-canonical-' + seed + '-' + stamp);
  mkdirSync(chunkDir, { recursive: true });
  const chunks = Array.from({ length: Math.min(JOBS, packs.length) }, (_, i) => {
    const start = Math.floor(packs.length * i / Math.min(JOBS, packs.length));
    const end = Math.floor(packs.length * (i + 1) / Math.min(JOBS, packs.length));
    return packs.slice(start, end);
  }).filter(Boolean);
  console.log('seed=' + seed + ' 启动：packs=' + packs.length + ' jobs=' + chunks.length + ' games=' + GAMES + '/格');
  let stdout;
  const chunkFiles = chunks.map((_, chunkIndex) => join(chunkDir, 'chunk-' + String(chunkIndex + 1).padStart(2, '0') + '.txt'));
  if (has('reuse-chunks') && chunkFiles.every(existsSync)) {
    stdout = chunkFiles.map(path => readFileSync(path, 'utf8')).join('');
    console.log('seed=' + seed + ' 复用已完成的 ' + chunkFiles.length + ' 个分片');
  } else {
    const stdoutParts = await Promise.all(chunks.map(async (chunk, chunkIndex) => {
      const out = await runNode([
        join(ROOT, 'tools', 'probe-human-seat.mjs'),
        '--packs=' + chunk.join(','),
        '--games=' + GAMES,
        '--modes=multi,long',
        '--seed=' + seed,
      ]);
      writeFileSync(chunkFiles[chunkIndex], out, 'utf8');
      console.log('seed=' + seed + ' 分片 ' + (chunkIndex + 1) + '/' + chunks.length + ' 完成：packs=' + chunk.length);
      return out;
    }));
    stdout = stdoutParts.join('');
  }
  writeFileSync(rawPath, stdout, 'utf8');
  const tmpOut = join(tmpdir(), 'pool-seat-' + seed + '-' + stamp + '.tsv');
  await runNode([
    join(ROOT, 'champion-map', 'seat-parse.mjs'),
    '--in=' + rawPath,
    '--out=' + tmpOut,
    '--extra=rulesFingerprint=' + fp,
    '--extra=measuredAt=' + stamp,
    '--extra=poolSig=' + poolSig,
  ]);

  const table = readFileSync(tmpOut, 'utf8').replace(/\r/g, '').trim().split('\n');
  const head = table[0].split('\t');
  const pathCol = head.indexOf('path');
  if (pathCol < 0) throw new Error('解析结果没有 path 列：' + table[0]);
  table[0] = head.join('\t');
  for (let i = 1; i < table.length; i++) {
    const cols = table[i].split('\t');
    cols[pathCol] = relFromRoot(cols[pathCol]);
    table[i] = cols.join('\t');
  }
  if (head.length < 15 || head.indexOf('rulesFingerprint') < 0 || head.indexOf('poolSig') < 0) {
    throw new Error('解析结果缺 fingerprint/poolSig 列：' + table[0]);
  }
  if (table.length - 1 !== packs.length * 2) {
    throw new Error('seed=' + seed + ' 行数不符：期望 ' + packs.length * 2 + '，实际 ' + (table.length - 1));
  }
  for (const path of packs) {
    const id = path.split(/[\\/]/).pop().replace(/\.(bak|js)$/, '');
    for (const mode of ['multi', 'long']) {
      const row = table.slice(1).find(r => {
        const c = r.split('\t');
        return c[0] === id && c[2] === mode && c[4] === seed;
      });
      if (!row) throw new Error('seed=' + seed + ' 缺行 ' + id + '/' + mode + ' ⇒ 不把缺行当零格通过');
    }
  }
  if (!has('keep-raw')) {
    const archiveRaw = join(ROOT, 'champion-map', 'seat-raw-' + seed + '-' + stamp + '.txt');
    renameSync(rawPath, archiveRaw);
    rmSync(chunkDir, { recursive: true, force: true });
  }
  const target = targets[index];
  writeFileSync(target, table.join('\n') + '\n', 'utf8');
  console.log('seed=' + seed + ' 完成：raw 与表已写（' + (table.length - 1) + ' 行）');
}

try {
  await Promise.all(SEEDS.map(runSeed));
} catch (e) {
  console.error('⛔ canonical 人席表生成失败：' + String(e.stderr || e.stdout || e.message || e).trim().slice(0, 500));
  process.exit(1);
}
console.log('canonical 人席表完成：fp=' + fp + ' poolSig=' + poolSig + ' seeds=' + SEEDS.join(','));
