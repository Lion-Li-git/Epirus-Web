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
import { widOf } from '../champion-map/pack-id.mjs';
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
rejectUnknownFlags(argv, ['seeds', 'games', 'pool', 'base', 'out-dir', 'jobs', 'reuse-stamp', 'reuse-chunks', 'keep-raw', 'force', 'dry', 'incremental', 'reuse-from'], 'pool-seat-canonical');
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
const CUR_POOL = join(ROOT, 'champion-map', 'data', 'page', 'pool-members.tsv');
const BASE = flag('base', join(ROOT, 'js', 'bundled-champion-3p.js'));
const OUT_DIR = resolve(ROOT, flag('out-dir', join(ROOT, 'champion-map')));
const INCREMENTAL = has('incremental') || !!flag('reuse-from');
const REUSE_DIR = resolve(ROOT, flag('reuse-from', flag('out-dir', join(ROOT, 'champion-map'))));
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
  /* 并发跑多组 canonical（不同 --pool/--out-dir）同秒启动时会撞同一 stamp 的 chunk 目录/临时 tsv ⇒ 本地工作名带 pid 隔离 */
  const uniq = stamp + '-p' + process.pid;
  const rawPath = join(rawDir, 'pool-seat-canonical-' + seed + '-' + uniq + '.txt');
  const chunkDir = join(rawDir, 'pool-seat-canonical-' + seed + '-' + uniq);
  mkdirSync(chunkDir, { recursive: true });
  const packIdOf = p => p.split(/[\\/]/).pop().replace(/\.(bak|js)$/, '');
  const baseRel = relFromRoot(BASE);
  const curWidById = new Map();
  if (INCREMENTAL && existsSync(CUR_POOL)) {
    const curT = rdTable(CUR_POOL, readFileSync(CUR_POOL, 'utf8'));
    for (const r of curT.rows) {
      if (r[curT.h.id] && r[curT.h.wid]) curWidById.set(r[curT.h.id], r[curT.h.wid]);
    }
  }
  const reuseRowsByKey = new Map();
  let reuseHead = null;
  const reuseSrc = join(REUSE_DIR, 'pool-seat-' + seed + '.tsv');
  if (INCREMENTAL && existsSync(reuseSrc)) {
    const lines = readFileSync(reuseSrc, 'utf8').replace(/\r/g, '').trim().split('\n');
    if (lines.length >= 2) {
      reuseHead = lines[0].split('\t');
      const rh = Object.fromEntries(reuseHead.map((c, i) => [c, i]));
      if (rh.rulesFingerprint !== undefined && rh.poolSig !== undefined && rh.games !== undefined && rh.seed0 !== undefined && rh.mode !== undefined) {
        for (const l of lines.slice(1)) {
          const c = l.split('\t');
          if (c[rh.rulesFingerprint] !== fp || c[rh.games] !== String(GAMES) || c[rh.seed0] !== seed) continue;
          const rid = c[rh.id];
          const rpath = relFromRoot(c[rh.path] || '');
          /* BASE 每次都重测（约 15s），避免无 wid 对账；池成员必须 disk wid == 现役 pool-members.tsv wid */
          if (rpath === baseRel) continue;
          const curWid = curWidById.get(rid);
          if (!curWid || !existsSync(join(ROOT, rpath))) continue;
          let diskWid = '';
          try { diskWid = widOf(readFileSync(join(ROOT, rpath), 'utf8')); } catch { continue; }
          if (diskWid !== curWid) continue;
          reuseRowsByKey.set(rid + '|' + c[rh.mode], c);
        }
      }
    }
  }
  const toMeasure = [];
  const reusedPackIds = new Set();
  for (const p of packs) {
    const pid = packIdOf(p);
    if (INCREMENTAL && p !== baseRel && reuseRowsByKey.has(pid + '|multi') && reuseRowsByKey.has(pid + '|long')) {
      reusedPackIds.add(pid);
    } else {
      toMeasure.push(p);
    }
  }
  let head = null;
  let newRows = [];
  if (toMeasure.length) {
    const chunks = Array.from({ length: Math.min(JOBS, toMeasure.length) }, (_, i) => {
      const start = Math.floor(toMeasure.length * i / Math.min(JOBS, toMeasure.length));
      const end = Math.floor(toMeasure.length * (i + 1) / Math.min(JOBS, toMeasure.length));
      return toMeasure.slice(start, end);
    }).filter(Boolean);
    console.log('seed=' + seed + ' 启动：packs=' + toMeasure.length + '/' + packs.length + (reusedPackIds.size ? '（增量复用 ' + reusedPackIds.size + ' 枚）' : '') + ' jobs=' + chunks.length + ' games=' + GAMES + '/格');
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
    const tmpOut = join(tmpdir(), 'pool-seat-' + seed + '-' + uniq + '.tsv');
    await runNode([
      join(ROOT, 'champion-map', 'seat-parse.mjs'),
      '--in=' + rawPath,
      '--out=' + tmpOut,
      '--extra=rulesFingerprint=' + fp,
      '--extra=measuredAt=' + stamp,
      '--extra=poolSig=' + poolSig,
    ]);
    const parsed = readFileSync(tmpOut, 'utf8').replace(/\r/g, '').trim().split('\n');
    head = parsed[0].split('\t');
    const pathCol = head.indexOf('path');
    if (pathCol < 0) throw new Error('解析结果没有 path 列：' + parsed[0]);
    for (let i = 1; i < parsed.length; i++) {
      const cols = parsed[i].split('\t');
      cols[pathCol] = relFromRoot(cols[pathCol]);
      newRows.push(cols);
    }
    if (!has('keep-raw')) {
      const archiveDir = join(ROOT, 'scratch', 'seat-raw');
      mkdirSync(archiveDir, { recursive: true });
      const archiveRaw = join(archiveDir, 'seat-raw-' + seed + '-' + uniq + '.txt');
      renameSync(rawPath, archiveRaw);
      rmSync(chunkDir, { recursive: true, force: true });
    }
  } else {
    head = reuseHead;
    rmSync(chunkDir, { recursive: true, force: true });
    console.log('seed=' + seed + ' 全量增量复用 ' + reusedPackIds.size + ' 枚，仅重盖 poolSig=' + poolSig);
  }
  if (!head || head.length < 15 || head.indexOf('rulesFingerprint') < 0 || head.indexOf('poolSig') < 0) {
    throw new Error('解析结果缺 fingerprint/poolSig 列：' + (head ? head.join('\t') : '(empty)'));
  }
  const sigCol = head.indexOf('poolSig');
  const newRowMap = new Map();
  for (const c of newRows) newRowMap.set(c[0] + '|' + c[2], c);
  const table = [head.join('\t')];
  for (const p of packs) {
    const pid = packIdOf(p);
    for (const mode of ['multi', 'long']) {
      const k = pid + '|' + mode;
      let cols = newRowMap.get(k);
      if (!cols && reusedPackIds.has(pid)) {
        const rr = reuseRowsByKey.get(k);
        if (rr && rr.length === head.length) {
          cols = rr.slice();
          cols[sigCol] = poolSig;
        }
      }
      if (!cols) throw new Error('seed=' + seed + ' 缺行 ' + pid + '/' + mode + ' ⇒ 不把缺行当零格通过');
      table.push(cols.join('\t'));
    }
  }
  if (table.length - 1 !== packs.length * 2) {
    throw new Error('seed=' + seed + ' 行数不符：期望 ' + packs.length * 2 + '，实际 ' + (table.length - 1));
  }
  const target = targets[index];
  writeFileSync(target, table.join('\n') + '\n', 'utf8');
  console.log('seed=' + seed + ' 完成：表已写（' + (table.length - 1) + ' 行，新测 ' + toMeasure.length + ' / 复用 ' + reusedPackIds.size + '）');
}

try {
  await Promise.all(SEEDS.map(runSeed));
} catch (e) {
  console.error('⛔ canonical 人席表生成失败：' + String(e.stderr || e.stdout || e.message || e).trim().slice(0, 500));
  process.exit(1);
}
console.log('canonical 人席表完成：fp=' + fp + ' poolSig=' + poolSig + ' seeds=' + SEEDS.join(','));
