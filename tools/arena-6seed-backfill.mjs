#!/usr/bin/env node
/* arena-6seed-backfill.mjs —— 全库 Arena B 轴 6 种子补齐器（含 8 格明细 x2..x8 × short/long，可直接切换图主 B 轴）
 *
 * 2027-01-01 修正：旧版只落盘聚合 rAll/rShort/rLong，丢掉了 ev.short.cells[2/3/5/8].x 与
 *   ev.long.cells[2/3/5/8].x，导致无法直接把地图主 B 轴（rulers.tsv / readings/current.tsv / F 势场）
 *   切换到 6 种子口径。本版**零额外局数**同步保存全部 8 格逐粒值、均值与 SD，并支持 --dose=page|exam。
 *
 * 用法：
 *   node tools/arena-6seed-backfill.mjs --dry
 *   node tools/arena-6seed-backfill.mjs --selfcheck-only
 *   node tools/arena-6seed-backfill.mjs --packs=GMS-78,M4U-55 --out=scratch/test-6seed-cells.tsv --jobs=4
 *   node tools/arena-6seed-backfill.mjs --jobs=12 --dose=page
 *   node tools/arena-6seed-backfill.mjs --jobs=12 --dose=exam
 *
 * 输出（新列族，不静默覆写旧 exam4n-arena-page-1214.tsv / arena-6seed-1214.tsv）：
 *   默认 page → champion-map/data/arena-6seed-cells-page-1214.tsv
 *   默认 exam → champion-map/data/arena-6seed-cells-exam-1214.tsv
 *   量纲约定：
 *     - x2s..x8l, x2sSD..x8lSD, arS, arL, arR, rShort, rLong：小数（与 exam4n-arena-page-1214.tsv / readings 同量纲）
 *     - rAllMean..rLongSD, s82200..s87200, sh82200..sh87200, lg82200..lg87200：百分点（×100，与 arena-noise-floor 同量纲）
 *
 * 退出码：0=完成 ‖ 2=参数/输入/自证失败（fail-fast，不静默降级）。
 */
import { readFileSync, writeFileSync, appendFileSync, renameSync, existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { ROOT, sandbox, loadChamp, rejectUnknownFlags } from './audit-lib.mjs';
import { rulesFingerprint } from './rules-fingerprint.mjs';
import {
  ARENA_BLOCKS,
  detectArenaEpoch,
  loadLeagueTable,
  loadAnchorChoosers,
  evaluatePackArena,
} from './arena-lib.mjs';

const SEEDS = [82200, 83200, 84200, 85200, 86200, 87200];
const NS4 = [2, 3, 5, 8];
const W4 = { 2: 0.15, 3: 0.25, 5: 0.45, 8: 0.15 };
const CELL_KEYS = ['x2s', 'x3s', 'x5s', 'x8s', 'x2l', 'x3l', 'x5l', 'x8l'];
const TOL_PT = 0.01;

const HEADER = [
  'pack_id', 'ver', 'dose', 'seeds', 'gamesPerCell',
  /* 与 exam4n-arena-page-1214.tsv 完全对齐的 8 格 + 汇总小数列（可直接导入 readings/current.tsv） */
  'x2s', 'x3s', 'x5s', 'x8s', 'arS',
  'x2l', 'x3l', 'x5l', 'x8l', 'arL',
  'arR', 'rShort', 'rLong',
  /* 8 格跨种子标准差（小数） */
  'x2sSD', 'x3sSD', 'x5sSD', 'x8sSD',
  'x2lSD', 'x3lSD', 'x5lSD', 'x8lSD',
  /* 百分点聚合列（×100，兼容 arena-noise-floor 口径） */
  'rAllMean', 'rAllMed', 'rAllSD', 'rAllSpread',
  'rShortMean', 'rShortMed', 'rShortSD',
  'rLongMean', 'rLongMed', 'rLongSD',
  ...SEEDS.map((s) => 's' + s),
  ...SEEDS.map((s) => 'sh' + s),
  ...SEEDS.map((s) => 'lg' + s),
  'fp', 'nCells',
];

function extractCells(ev) {
  return {
    x2s: ev.short.cells[2].x,
    x3s: ev.short.cells[3].x,
    x5s: ev.short.cells[5].x,
    x8s: ev.short.cells[8].x,
    x2l: ev.long.cells[2].x,
    x3l: ev.long.cells[3].x,
    x5l: ev.long.cells[5].x,
    x8l: ev.long.cells[8].x,
  };
}

/* ============ Worker 线程入口 ============ */
if (!isMainThread) {
  const W = sandbox(ROOT);
  const { league, blocks, doseObj } = workerData;
  const anchorChoosers = loadAnchorChoosers(W, league, ROOT, doseObj);
  const champCache = new Map();
  const getChamp = (relPath) => {
    if (champCache.has(relPath)) return champCache.get(relPath);
    const p = loadChamp(W, relPath, ROOT);
    if (p) champCache.set(relPath, p);
    return p;
  };
  parentPort.on('message', (msg) => {
    if (msg.stop) process.exit(0);
    try {
      const { taskId, id, path, seed } = msg;
      const p = getChamp(path);
      if (!p) {
        parentPort.postMessage({ ok: false, taskId, id, seed, err: 'loadChamp 失败: ' + path });
        return;
      }
      const ev = evaluatePackArena(W, p, id, anchorChoosers, league, { seedBase: seed, dose: doseObj, blocks });
      const cells = extractCells(ev);
      const cellsRounded = {};
      for (const k of CELL_KEYS) cellsRounded[k] = Number(cells[k].toFixed(6));
      parentPort.postMessage({
        ok: true,
        taskId,
        id,
        seed,
        rAll: Number((ev.rAll * 100).toFixed(4)),
        rShort: Number((ev.short.r * 100).toFixed(4)),
        rLong: Number((ev.long.r * 100).toFixed(4)),
        cells: cellsRounded,
        nGames: {
          2: ev.short.cells[2].n,
          3: ev.short.cells[3].n,
          5: ev.short.cells[5].n,
          8: ev.short.cells[8].n,
        },
      });
    } catch (e) {
      parentPort.postMessage({ ok: false, taskId: msg.taskId, id: msg.id, seed: msg.seed, err: String(e && e.message || e) });
    }
  });
}

/* ============ 主线程工具 ============ */
const arg = (k, d) => {
  const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0);
  return a ? a.slice(('--' + k + '=').length) : d;
};
const hasFlag = (k) => process.argv.includes('--' + k);

function readTsv(p) {
  const ls = readFileSync(p, 'utf8').replace(/\r/g, '').trim().split('\n');
  const h = ls[0].split('\t');
  const rows = ls.slice(1).filter(Boolean).map((l) => {
    const c = l.split('\t');
    const o = {};
    h.forEach((k, i) => { o[k] = c[i] ?? ''; });
    return o;
  });
  return { h, rows };
}

function stats(vals, digits = 4) {
  const xs = vals.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (!xs.length) return { mean: NaN, med: NaN, sd: NaN, spread: NaN, meanS: '', medS: '', sdS: '', spreadS: '' };
  const s = xs.slice().sort((a, b) => a - b);
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  const med = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  const sd = xs.length >= 2
    ? Math.sqrt(xs.reduce((a, v) => a + (v - mean) * (v - mean), 0) / (xs.length - 1))
    : NaN;
  const spread = s[s.length - 1] - s[0];
  return {
    mean, med, sd, spread,
    meanS: mean.toFixed(digits),
    medS: med.toFixed(digits),
    sdS: Number.isFinite(sd) ? sd.toFixed(digits) : '',
    spreadS: spread.toFixed(digits),
  };
}

function writeAtomic(p, text) {
  mkdirSync(dirname(p), { recursive: true });
  const tmp = p + '.tmp-' + process.pid;
  writeFileSync(tmp, text, 'utf8');
  renameSync(tmp, p);
}

function runTaskPool(league, blocks, doseObj, jobsNum, tasks, onResult) {
  if (!tasks.length) return Promise.resolve();
  const scriptPath = fileURLToPath(import.meta.url);
  const nWorkers = Math.max(1, Math.min(jobsNum, tasks.length));
  return new Promise((resolveAll, rejectAll) => {
    const workers = [];
    let cursor = 0, inflight = 0, failed = false;
    const cleanup = () => {
      for (const w of workers) {
        try { w.postMessage({ stop: true }); w.terminate(); } catch {}
      }
    };
    for (let i = 0; i < nWorkers; i++) {
      const w = new Worker(scriptPath, { workerData: { league, blocks, doseObj } });
      workers.push(w);
      const dispatch = () => {
        if (failed) return;
        if (cursor >= tasks.length) {
          if (inflight === 0) { cleanup(); resolveAll(); }
          return;
        }
        const t = tasks[cursor++];
        inflight++;
        w.postMessage(t);
      };
      w.on('message', (m) => {
        if (failed) return;
        inflight--;
        if (!m.ok) {
          failed = true;
          cleanup();
          rejectAll(new Error('[' + m.id + ' s' + m.seed + '] ' + m.err));
          return;
        }
        onResult(m);
        dispatch();
      });
      w.on('error', (err) => {
        if (!failed) { failed = true; cleanup(); rejectAll(err); }
      });
      dispatch();
    }
  });
}

function hasAllCells(rec) {
  return rec && rec.cells && CELL_KEYS.every((k) => typeof rec.cells[k] === 'number' && Number.isFinite(rec.cells[k]));
}

function buildRow(pack, seedData, dose, blocks, fp) {
  const allVals = SEEDS.map((s) => seedData.get(s)?.rAll);
  const shVals = SEEDS.map((s) => seedData.get(s)?.rShort);
  const lgVals = SEEDS.map((s) => seedData.get(s)?.rLong);
  const stAll = stats(allVals, 4);
  const stSh = stats(shVals, 4);
  const stLg = stats(lgVals, 4);

  const cellStats = {};
  for (const k of CELL_KEYS) {
    cellStats[k] = stats(SEEDS.map((s) => seedData.get(s)?.cells?.[k]), 4);
  }
  const arS = (W4[2] * cellStats.x2s.mean + W4[3] * cellStats.x3s.mean + W4[5] * cellStats.x5s.mean + W4[8] * cellStats.x8s.mean);
  const arL = (W4[2] * cellStats.x2l.mean + W4[3] * cellStats.x3l.mean + W4[5] * cellStats.x5l.mean + W4[8] * cellStats.x8l.mean);
  const nSeeds = SEEDS.filter((s) => hasAllCells(seedData.get(s))).length;
  const gpc = [2, 3, 5, 8].map((n) => n + ':' + (nSeeds * (blocks * (n === 3 ? 24 : n === 5 ? 32 : 16)))).join(',');
  const f = (v) => (typeof v === 'number' && Number.isFinite(v) ? v.toFixed(4) : '');
  const fx = (v) => (Number.isFinite(v) ? v.toFixed(4) : '');

  return [
    pack.id, pack.ver, dose, String(nSeeds), gpc,
    cellStats.x2s.meanS, cellStats.x3s.meanS, cellStats.x5s.meanS, cellStats.x8s.meanS, fx(arS),
    cellStats.x2l.meanS, cellStats.x3l.meanS, cellStats.x5l.meanS, cellStats.x8l.meanS, fx(arL),
    fx(stAll.mean / 100), fx(stSh.mean / 100), fx(stLg.mean / 100),
    cellStats.x2s.sdS, cellStats.x3s.sdS, cellStats.x5s.sdS, cellStats.x8s.sdS,
    cellStats.x2l.sdS, cellStats.x3l.sdS, cellStats.x5l.sdS, cellStats.x8l.sdS,
    stAll.meanS, stAll.medS, stAll.sdS, stAll.spreadS,
    stSh.meanS, stSh.medS, stSh.sdS,
    stLg.meanS, stLg.medS, stLg.sdS,
    ...allVals.map(f),
    ...shVals.map(f),
    ...lgVals.map(f),
    fp, String(nSeeds),
  ].join('\t');
}

/* ============ 主流程 ============ */
if (isMainThread) {
  rejectUnknownFlags(
    process.argv.slice(2),
    ['jobs', 'out', 'dose', 'ver', 'packs', 'limit', 'epoch', 'blocks', 'fresh', 'dry', 'selfcheck-only', 'no-selfcheck', 'flush-every'],
    'arena-6seed-backfill'
  );

  const EPOCH = String(arg('epoch', detectArenaEpoch(ROOT)));
  const DOSE = String(arg('dose', 'page'));
  if (DOSE !== 'page' && DOSE !== 'exam') { console.error('⛔ --dose 只认 page|exam，收到 ' + DOSE); process.exit(2); }
  const DOSE_OBJ = DOSE === 'page' ? { tierId: 'lv:regular' } : null;
  const DOSE_SUF = DOSE === 'page' ? '-page' : '';
  const FP = rulesFingerprint();
  const BLOCKS = Number(arg('blocks', String(ARENA_BLOCKS)));
  if (!Number.isInteger(BLOCKS) || BLOCKS < 1) { console.error('⛔ --blocks 必须为正整数'); process.exit(2); }
  const JOBS = Math.max(1, Number(arg('jobs', Math.min(12, Math.max(2, cpus().length - 4)))) || 4);
  const VER = String(arg('ver', 'all'));
  if (!['all', '2.0', '1.8'].includes(VER)) { console.error('⛔ --ver 只认 all|2.0|1.8，收到 ' + VER); process.exit(2); }
  const FRESH = hasFlag('fresh');
  const DRY = hasFlag('dry');
  const FLUSH_EVERY = Math.max(1, Number(arg('flush-every', '20')) || 20);
  const LIMIT = Number(arg('limit', '0')) || 0;
  const PACK_FILTER = new Set(arg('packs', '').split(',').map((s) => s.trim()).filter(Boolean));

  const REG_FILE = join(ROOT, 'champion-map/data/registry.tsv');
  const LEAGUE_FILE = join(ROOT, 'champion-map/data/arena-league-' + EPOCH + DOSE_SUF + '.tsv');
  const EXAM_FILE = join(ROOT, 'champion-map/data/exam4n-arena' + DOSE_SUF + '-' + EPOCH + '.tsv');
  const NF_FILE = join(ROOT, 'champion-map/data/arena-noise-floor-' + EPOCH + '.tsv');
  const DEFAULT_OUT = 'champion-map/data/arena-6seed-cells-' + DOSE + '-' + EPOCH + '.tsv';
  const OUT = resolve(ROOT, arg('out', DEFAULT_OUT));
  const CKPT = OUT + '.ckpt.jsonl';

  for (const p of [REG_FILE, LEAGUE_FILE]) {
    if (!existsSync(p)) { console.error('⛔ 缺少必需文件：' + p); process.exit(2); }
  }

  const reg = readTsv(REG_FILE).rows;
  const examMap = existsSync(EXAM_FILE) ? new Map(readTsv(EXAM_FILE).rows.map((r) => [r.pack_id, r])) : new Map();
  const nfMap = existsSync(NF_FILE) ? new Map(readTsv(NF_FILE).rows.map((r) => [r.pack_id, r])) : new Map();

  let packs = [];
  for (const r of reg) {
    if (r.status === 'archived') continue;
    if (!r.path || !existsSync(join(ROOT, r.path))) continue;
    if (VER !== 'all' && r.ver !== VER) continue;
    if (PACK_FILTER.size && !PACK_FILTER.has(r.pack_id)) continue;
    packs.push({ id: r.pack_id, ver: r.ver, path: r.path });
  }
  if (PACK_FILTER.size) {
    const found = new Set(packs.map((p) => p.id));
    const miss = [...PACK_FILTER].filter((id) => !found.has(id));
    if (miss.length) { console.error('⛔ --packs 中有未找到/已 archived/不在盘的包：' + miss.join(', ')); process.exit(2); }
  }
  if (LIMIT > 0) packs = packs.slice(0, LIMIT);
  if (!packs.length) { console.error('⛔ 目标包列表为空'); process.exit(2); }

  /* 读断点日志与既有输出表（既有表必须同 header，且只接受满 6 粒完整 8 格的行） */
  const seedStore = new Map();
  const doneRows = new Map(); /* id -> raw TSV line for preserving finished packs across --packs subsets */
  const knownPacks = new Map();
  const getMap = (id) => {
    if (!seedStore.has(id)) seedStore.set(id, new Map());
    return seedStore.get(id);
  };

  if (!FRESH && existsSync(OUT)) {
    const rawLines = readFileSync(OUT, 'utf8').replace(/\r/g, '').trim().split('\n');
    if (rawLines[0] !== HEADER.join('\t')) {
      console.error('⛔ 既有输出表头不符（旧版缺 8 格明细），拒绝混灌：' + OUT + '（换 --out= 或加 --fresh）');
      process.exit(2);
    }
    const h = rawLines[0].split('\t');
    const iId = h.indexOf('pack_id'), iFp = h.indexOf('fp'), iNC = h.indexOf('nCells'), iVer = h.indexOf('ver');
    for (const line of rawLines.slice(1)) {
      if (!line.trim()) continue;
      const c = line.split('\t');
      if (c[iFp] !== FP || c[iNC] !== '6') continue;
      doneRows.set(c[iId], line);
      knownPacks.set(c[iId], { id: c[iId], ver: c[iVer] || '' });
    }
  }
  if (!FRESH && existsSync(CKPT)) {
    const lines = readFileSync(CKPT, 'utf8').trim().split('\n').filter(Boolean);
    let loaded = 0;
    for (const line of lines) {
      const rec = JSON.parse(line);
      if (rec.fp !== FP || rec.dose !== DOSE || !hasAllCells(rec)) continue;
      getMap(rec.id).set(rec.seed, { rAll: rec.rAll, rShort: rec.rShort, rLong: rec.rLong, cells: rec.cells });
      loaded++;
    }
    console.log('[断点续跑] 从 ' + CKPT + ' 恢复 ' + loaded + ' 条含 8 格明细的种子记录');
  }

  for (const pk of packs) knownPacks.set(pk.id, pk);

  const tasks = [];
  let nAlreadyDone = 0;
  let taskId = 0;
  for (const pk of packs) {
    if (doneRows.has(pk.id)) { nAlreadyDone++; continue; }
    const m = getMap(pk.id);
    if (SEEDS.every((s) => hasAllCells(m.get(s)))) { nAlreadyDone++; continue; }
    for (const s of SEEDS) {
      if (!hasAllCells(m.get(s))) tasks.push({ taskId: taskId++, id: pk.id, path: pk.path, seed: s });
    }
  }

  console.log('=== 全库 Arena 6 种子（含 8 格明细）=== ');
  console.log('dose=' + DOSE + ' ‖ fp=' + FP + ' ‖ 纪元=' + EPOCH + ' ‖ jobs=' + JOBS + ' ‖ blocks=' + BLOCKS);
  console.log('目标包=' + packs.length + '（ver=' + VER + '）‖ 已完=' + nAlreadyDone + ' ‖ 待跑种子任务=' + tasks.length + '（按实测 ~0.80 seed/s 约 ' + (tasks.length / 0.80 / 60).toFixed(1) + ' min）');
  console.log('输出=' + OUT);
  console.log('断点=' + CKPT);

  if (DRY) {
    console.log('✅ --dry 模式，未启动 worker，未写任何文件');
    process.exit(0);
  }

  const league = loadLeagueTable(LEAGUE_FILE);
  const t0 = Date.now();

  /* 接线自证（仅 page 模式对 noise-floor fp=FP 校验 8 格以外的 rAll ≤ 0.01pt） */
  if (!hasFlag('no-selfcheck') && DOSE === 'page') {
    const probes = [];
    for (const pk of packs) {
      const nf = nfMap.get(pk.id);
      if (nf && nf.fp === FP && nf.s82200 !== '' && Number.isFinite(Number(nf.s82200))) {
        probes.push({ pk, ref: Number(nf.s82200) });
      }
      if (probes.length >= 3) break;
    }
    if (!probes.length) {
      console.error('⛔ 接线自证找不到任何带现行指纹 fp=' + FP + ' 的对照样本（可显式传 --no-selfcheck 跳过）');
      process.exit(2);
    }
    const refMap = new Map(probes.map((x) => [x.pk.id, x]));
    const scTasks = probes.map((x, idx) => ({ taskId: idx, id: x.pk.id, path: x.pk.path, seed: 82200 }));
    let worst = 0;
    const scBad = [];
    await runTaskPool(league, BLOCKS, DOSE_OBJ, Math.min(JOBS, scTasks.length), scTasks, (m) => {
      const item = refMap.get(m.id);
      const diff = Math.abs(m.rAll - item.ref);
      worst = Math.max(worst, diff);
      if (diff > TOL_PT) scBad.push(m.id + ': got=' + m.rAll.toFixed(4) + ' vs ref=' + item.ref.toFixed(4) + ' (Δ=' + diff.toFixed(4) + 'pt)');
    });
    console.log('[接线自证] ' + probes.length + '/' + probes.length + ' 枚 s82200 vs noise-floor ‖ 最大偏差 ' + worst.toFixed(4) + 'pt（容差 ' + TOL_PT + '）');
    if (scBad.length) {
      console.error('⛔ 接线自证失败：\n   · ' + scBad.join('\n   · '));
      process.exit(2);
    }
    if (hasFlag('selfcheck-only')) {
      console.log('✅ --selfcheck-only 通过，未跑全批');
      process.exit(0);
    }
  } else if (hasFlag('selfcheck-only')) {
    console.log('ℹ exam 模式暂无现行指纹 noise-floor，直接跳过自证');
    process.exit(0);
  }

  const flushTable = () => {
    const lines = [HEADER.join('\t')];
    for (const pk of knownPacks.values()) {
      const m = seedStore.get(pk.id);
      if (m && SEEDS.every((s) => hasAllCells(m.get(s)))) {
        lines.push(buildRow(pk, m, DOSE, BLOCKS, FP));
      } else if (doneRows.has(pk.id)) {
        lines.push(doneRows.get(pk.id));
      }
    }
    writeAtomic(OUT, lines.join('\n') + '\n');
  };

  if (FRESH && existsSync(CKPT)) unlinkSync(CKPT);
  mkdirSync(dirname(OUT), { recursive: true });
  flushTable();

  let done = 0;
  let sinceFlush = 0;
  let ckptBuf = [];
  await runTaskPool(league, BLOCKS, DOSE_OBJ, JOBS, tasks, (m) => {
    getMap(m.id).set(m.seed, { rAll: m.rAll, rShort: m.rShort, rLong: m.rLong, cells: m.cells });
    ckptBuf.push(JSON.stringify({ id: m.id, dose: DOSE, seed: m.seed, rAll: m.rAll, rShort: m.rShort, rLong: m.rLong, cells: m.cells, fp: FP }));
    done++;
    sinceFlush++;
    if (sinceFlush >= FLUSH_EVERY || done === tasks.length) {
      appendFileSync(CKPT, ckptBuf.join('\n') + '\n', 'utf8');
      ckptBuf = [];
      flushTable();
      sinceFlush = 0;
      const elapsed = (Date.now() - t0) / 1000;
      const rate = done / Math.max(0.1, elapsed);
      const etaMin = (tasks.length - done) / Math.max(0.01, rate) / 60;
      console.log('… ' + done + '/' + tasks.length + ' (' + (100 * done / tasks.length).toFixed(1) + '%) ‖ ' + rate.toFixed(2) + ' seed/s ‖ 已用 ' + (elapsed / 60).toFixed(1) + 'm ‖ ETA ' + etaMin.toFixed(1) + 'm');
    }
  });

  flushTable();
  /* 若本次跑完后该表所有目标包已全齐，清理断点文件 */
  if (packs.every((pk) => doneRows.has(pk.id) || SEEDS.every((s) => hasAllCells(getMap(pk.id).get(s))))) {
    if (existsSync(CKPT)) unlinkSync(CKPT);
  }
  const totalRows = readTsv(OUT).rows.length;
  console.log('✅ 6 种子（含 8 格明细）完成：' + OUT + '（总行数 ' + totalRows + ' ‖ 总耗时 ' + ((Date.now() - t0) / 60000).toFixed(1) + ' min）');
}
