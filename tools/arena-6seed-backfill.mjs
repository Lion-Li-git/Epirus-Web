#!/usr/bin/env node
/* arena-6seed-backfill.mjs —— 全库 Arena B 轴 6 种子补齐器（Plan B · 新列族 · 断点续跑 · 单进程落盘）
 *
 * 为什么另写而不改 exam4n-arena-page-1214.tsv / arena-noise-floor-1214.tsv：
 *   1) AGENTS §8：新尺 = 新列族。旧 `arR` 是 s82200 单种子口径，不许静默覆盖；
 *   2) `arena-noise-floor-1214.tsv` 的 `--packs=` 只认池成员表，且多进程调 `arena-eval --pack` 会并发 append 条件表；
 *   3) 本工具用持久 `worker_threads` 池直调 `arena-lib.mjs:evaluatePackArena`，零进程启动开销、零条件表竞态，
 *      同时把 `rAll / rShort / rLong` 三套 6 种子均值/中位/SD 一起落盘（零额外局数）。
 *
 * Plan B 默认策略（复用已有读数，最小算力）：
 *   - `arena-noise-floor-1214.tsv` 已有 6 种子（s82200..s87200）且 `fp` 匹配的包：直接复用（source=reused-nf6；
 *     由于旧表没存 short/long，只有 1 粒或不全 6 粒时 rShortMean/rLongMean 等统计列诚实留空、绝不拿单种子冒充均值，
 *     真实有效粒数见 nShort / nLong 两列）；
 *   - 其余 `active` 且在盘包：复用 `exam4n-arena-page-1214.tsv` 的 s82200（rAll/rShort/rLong），
 *     只补跑 s83200..s87200（5 粒新种子；source=s82200-reuse+5new）；
 *   - 如传 `--recompute-nf`，则补齐 noise-floor 包缺失的 short/long（已有 6 粒 rAll 的包只重跑缺 short 的种子并做 rAll 一致性自证）；
 *   - 若某包在 `exam4n-arena-page-1214.tsv` 里缺 s82200 或 `fp` 不符，则自动跑满 6 粒（source=fresh6）。
 *
 * 断点与输出安全（2026-12-31 修复）：
 *   - 完成判定要求 6 粒 rAll 全部有限；--recompute-nf 下还要求 6 粒 rShort 全部有限，否则只把缺的种子补进任务队列（无需 --fresh）；
 *   - 用 `--packs=` 跑子集时，输出表会**保留既有输出文件中其它已完成行**（只更新本次目标包行），不会把整表覆写成子集。
 *
 * 用法：
 *   node tools/arena-6seed-backfill.mjs --dry
 *   node tools/arena-6seed-backfill.mjs --selfcheck-only
 *   node tools/arena-6seed-backfill.mjs --packs=GMS-78,M4U-55 --out=scratch/test-6seed.tsv
 *   node tools/arena-6seed-backfill.mjs --jobs=12
 *   node tools/arena-6seed-backfill.mjs --jobs=12 --ver=2.0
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
const TOL_PT = 0.01;
const DOSE_OBJ = { tierId: 'lv:regular' };
const HEADER = [
  'pack_id', 'ver', 'source', 'seeds',
  'rAllMean', 'rAllMed', 'rAllSD', 'rAllSpread',
  'rShortMean', 'rShortMed', 'rShortSD',
  'rLongMean', 'rLongMed', 'rLongSD',
  ...SEEDS.map((s) => 's' + s),
  ...SEEDS.map((s) => 'sh' + s),
  ...SEEDS.map((s) => 'lg' + s),
  'fp', 'nShort', 'nLong',
];

/* ============ Worker 线程入口 ============ */
if (!isMainThread) {
  const W = sandbox(ROOT);
  const { league, blocks } = workerData;
  const anchorChoosers = loadAnchorChoosers(W, league, ROOT, DOSE_OBJ);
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
      const ev = evaluatePackArena(W, p, id, anchorChoosers, league, { seedBase: seed, dose: DOSE_OBJ, blocks });
      parentPort.postMessage({
        ok: true,
        taskId,
        id,
        seed,
        rAll: Number((ev.rAll * 100).toFixed(4)),
        rShort: Number((ev.short.r * 100).toFixed(4)),
        rLong: Number((ev.long.r * 100).toFixed(4)),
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

function stats(vals) {
  const xs = vals.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (!xs.length) return { mean: '', med: '', sd: '', spread: '' };
  const s = xs.slice().sort((a, b) => a - b);
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  const med = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  const sd = xs.length >= 2
    ? Math.sqrt(xs.reduce((a, v) => a + (v - mean) * (v - mean), 0) / (xs.length - 1))
    : NaN;
  const spread = s[s.length - 1] - s[0];
  return {
    mean: mean.toFixed(4),
    med: med.toFixed(4),
    sd: Number.isFinite(sd) ? sd.toFixed(4) : '',
    spread: spread.toFixed(4),
  };
}

function writeAtomic(p, text) {
  mkdirSync(dirname(p), { recursive: true });
  const tmp = p + '.tmp-' + process.pid;
  writeFileSync(tmp, text, 'utf8');
  renameSync(tmp, p);
}

function runTaskPool(league, blocks, jobsNum, tasks, onResult) {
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
      const w = new Worker(scriptPath, { workerData: { league, blocks } });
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
        try {
          onResult(m);
        } catch (e) {
          failed = true;
          cleanup();
          rejectAll(e);
          return;
        }
        dispatch();
      });
      w.on('error', (err) => {
        if (!failed) { failed = true; cleanup(); rejectAll(err); }
      });
      dispatch();
    }
  });
}

function buildRow(pack, seedData, source, fp) {
  const allVals = SEEDS.map((s) => seedData.get(s)?.rAll);
  const shVals = SEEDS.map((s) => seedData.get(s)?.rShort);
  const lgVals = SEEDS.map((s) => seedData.get(s)?.rLong);
  const stAll = stats(allVals);
  const finCount = (arr) => arr.filter((v) => typeof v === 'number' && Number.isFinite(v)).length;
  const nSeeds = finCount(allVals);
  const nShort = finCount(shVals);
  const nLong = finCount(lgVals);
  /* short/long 均值只在 6 粒全齐时给出；只有 1 粒（如 reused-nf6 仅 s82200 有值）时留空，不拿单种子冒充 6 种子均值 */
  const stSh = nShort === SEEDS.length ? stats(shVals) : { mean: '', med: '', sd: '' };
  const stLg = nLong === SEEDS.length ? stats(lgVals) : { mean: '', med: '', sd: '' };
  const f = (v) => (typeof v === 'number' && Number.isFinite(v) ? v.toFixed(4) : '');
  return [
    pack.id, pack.ver, source, String(nSeeds),
    stAll.mean, stAll.med, stAll.sd, stAll.spread,
    stSh.mean, stSh.med, stSh.sd,
    stLg.mean, stLg.med, stLg.sd,
    ...allVals.map(f),
    ...shVals.map(f),
    ...lgVals.map(f),
    fp, String(nShort), String(nLong),
  ].join('\t');
}

/* ============ 主流程 ============ */
if (isMainThread) {
  rejectUnknownFlags(
    process.argv.slice(2),
    ['jobs', 'out', 'ver', 'packs', 'limit', 'epoch', 'blocks', 'recompute-nf', 'fresh', 'dry', 'selfcheck-only', 'no-selfcheck', 'flush-every'],
    'arena-6seed-backfill'
  );

  const EPOCH = String(arg('epoch', detectArenaEpoch(ROOT)));
  const FP = rulesFingerprint();
  const BLOCKS = Number(arg('blocks', String(ARENA_BLOCKS)));
  if (!Number.isInteger(BLOCKS) || BLOCKS < 1) { console.error('⛔ --blocks 必须为正整数'); process.exit(2); }
  const JOBS = Math.max(1, Number(arg('jobs', Math.min(12, Math.max(2, cpus().length - 4)))) || 4);
  const VER = String(arg('ver', 'all'));
  if (!['all', '2.0', '1.8'].includes(VER)) { console.error('⛔ --ver 只认 all|2.0|1.8，收到 ' + VER); process.exit(2); }
  const RECOMPUTE_NF = hasFlag('recompute-nf');
  const FRESH = hasFlag('fresh');
  const DRY = hasFlag('dry');
  const FLUSH_EVERY = Math.max(1, Number(arg('flush-every', '20')) || 20);
  const LIMIT = Number(arg('limit', '0')) || 0;
  const PACK_FILTER = new Set(arg('packs', '').split(',').map((s) => s.trim()).filter(Boolean));

  const REG_FILE = join(ROOT, 'champion-map/data/registry.tsv');
  const LEAGUE_FILE = join(ROOT, 'champion-map/data/arena-league-' + EPOCH + '-page.tsv');
  const EXAM_FILE = join(ROOT, 'champion-map/data/exam4n-arena-page-' + EPOCH + '.tsv');
  const NF_FILE = join(ROOT, 'champion-map/data/arena-noise-floor-' + EPOCH + '.tsv');
  const OUT = resolve(ROOT, arg('out', 'champion-map/data/arena-6seed-' + EPOCH + '.tsv'));
  const CKPT = OUT + '.ckpt.jsonl';

  for (const p of [REG_FILE, LEAGUE_FILE, EXAM_FILE]) {
    if (!existsSync(p)) { console.error('⛔ 缺少必需文件：' + p); process.exit(2); }
  }

  const reg = readTsv(REG_FILE).rows;
  const examMap = new Map(readTsv(EXAM_FILE).rows.map((r) => [r.pack_id, r]));
  const nfMap = existsSync(NF_FILE) ? new Map(readTsv(NF_FILE).rows.map((r) => [r.pack_id, r])) : new Map();

  /* 筛选目标包 */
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

  /* 读已有结果 & 断点日志 */
  const seedStore = new Map(); /* id -> Map<seed, {rAll,rShort,rLong}> */
  const sourceMap = new Map();
  const knownPacks = new Map(); /* id -> {id, ver}：保留旧 OUT 中其它已完成行，防 --packs 子集覆写丢行 */
  const getMap = (id) => {
    if (!seedStore.has(id)) seedStore.set(id, new Map());
    return seedStore.get(id);
  };

  if (!FRESH && existsSync(OUT)) {
    const prev = readTsv(OUT);
    if (prev.h.join('\t') !== HEADER.join('\t')) {
      console.error('⛔ 既有输出表头不符，拒绝混灌：' + OUT + '（换 --out= 或加 --fresh）');
      process.exit(2);
    }
    for (const r of prev.rows) {
      if (r.fp && r.fp !== FP) continue; /* 旧规则指纹行自动作废重测 */
      const m = getMap(r.pack_id);
      for (const s of SEEDS) {
        const va = r['s' + s];
        if (va !== '') {
          m.set(s, {
            rAll: Number(va),
            rShort: r['sh' + s] !== '' ? Number(r['sh' + s]) : NaN,
            rLong: r['lg' + s] !== '' ? Number(r['lg' + s]) : NaN,
          });
        }
      }
      if (r.source) sourceMap.set(r.pack_id, r.source);
      knownPacks.set(r.pack_id, { id: r.pack_id, ver: r.ver || '' });
    }
  }
  if (!FRESH && existsSync(CKPT)) {
    const lines = readFileSync(CKPT, 'utf8').trim().split('\n').filter(Boolean);
    let loaded = 0;
    for (const line of lines) {
      const rec = JSON.parse(line);
      if (rec.fp !== FP) continue;
      getMap(rec.id).set(rec.seed, { rAll: rec.rAll, rShort: rec.rShort, rLong: rec.rLong });
      loaded++;
    }
    console.log('[断点续跑] 从 ' + CKPT + ' 恢复 ' + loaded + ' 条已完成种子记录');
  }

  /* 按 Plan B 复用 noise-floor 与 exam4n s82200，生成待跑任务队列 */
  for (const pk of packs) {
    const exist = knownPacks.get(pk.id);
    if (exist) exist.ver = pk.ver;
    else knownPacks.set(pk.id, { id: pk.id, ver: pk.ver });
  }
  const tasks = [];
  let nReusedNf = 0, nReusedS82 = 0, nFresh = 0, nAlreadyDone = 0, nFillShort = 0;
  const hasAllFinite = (m, field) => SEEDS.every((s) => { const v = m.get(s) && m.get(s)[field]; return typeof v === 'number' && Number.isFinite(v); });
  let taskId = 0;
  for (const pk of packs) {
    const m = getMap(pk.id);
    if (hasAllFinite(m, 'rAll')) {
      if (!RECOMPUTE_NF || hasAllFinite(m, 'rShort')) {
        nAlreadyDone++;
        continue;
      }
      /* 已有 6 粒 rAll 但 short/long 不全（典型 reused-nf6）：只补缺 rShort 的种子，并顺带复核 rAll 不变 */
      for (const s of SEEDS) {
        const rec = m.get(s);
        if (!rec || !Number.isFinite(rec.rShort)) tasks.push({ taskId: taskId++, id: pk.id, path: pk.path, seed: s });
      }
      sourceMap.set(pk.id, sourceMap.get(pk.id) ? sourceMap.get(pk.id) + '+short补' : 'short补');
      nFillShort++;
      continue;
    }
    /* 1) 优先复用 noise-floor（fp 匹配且 6 粒全齐） */
    const nf = nfMap.get(pk.id);
    const nfOk = !RECOMPUTE_NF && nf && (!nf.fp || nf.fp === FP) && SEEDS.every((s) => nf['s' + s] !== '' && Number.isFinite(Number(nf['s' + s])));
    if (nfOk && m.size === 0) {
      const ex = examMap.get(pk.id);
      const exOk = ex && (!ex.fp || ex.fp === FP);
      for (const s of SEEDS) {
        const rAll = Number(nf['s' + s]);
        const rShort = (s === 82200 && exOk && ex.rShort !== '') ? Number(ex.rShort) * 100 : NaN;
        const rLong = (s === 82200 && exOk && ex.rLong !== '') ? Number(ex.rLong) * 100 : NaN;
        m.set(s, { rAll, rShort, rLong });
      }
      sourceMap.set(pk.id, 'reused-nf6');
      nReusedNf++;
      continue;
    }
    /* 2) 复用 exam4n-arena-page 的 s82200（仅当该行无 fp 或 fp 匹配） */
    const ex = examMap.get(pk.id);
    const canReuse82 = !m.has(82200) && ex && (!ex.fp || ex.fp === FP) && ex.arR !== '' && Number.isFinite(Number(ex.arR));
    if (canReuse82) {
      m.set(82200, {
        rAll: Number(ex.arR) * 100,
        rShort: ex.rShort !== '' ? Number(ex.rShort) * 100 : NaN,
        rLong: ex.rLong !== '' ? Number(ex.rLong) * 100 : NaN,
      });
      if (!sourceMap.has(pk.id)) sourceMap.set(pk.id, 's82200-reuse+5new');
      nReusedS82++;
    } else if (!m.has(82200)) {
      if (!sourceMap.has(pk.id)) sourceMap.set(pk.id, 'fresh6');
      nFresh++;
    }
    /* 3) 补齐缺失种子（只认有限值，NaN 视为缺失） */
    for (const s of SEEDS) {
      const rec = m.get(s);
      if (!rec || !Number.isFinite(rec.rAll)) tasks.push({ taskId: taskId++, id: pk.id, path: pk.path, seed: s });
    }
  }

  console.log('=== 全库 Arena 6 种子补齐计划（Plan B）===');
  console.log('规则指纹 fp=' + FP + ' ‖ 纪元=' + EPOCH + ' ‖ jobs=' + JOBS + ' ‖ blocks=' + BLOCKS);
  console.log('目标包=' + packs.length + '（ver=' + VER + '）‖ 已完=' + nAlreadyDone + ' ‖ 复用nf6=' + nReusedNf + ' ‖ 复用s82200=' + nReusedS82 + ' ‖ 全新6粒=' + nFresh + ' ‖ 补short/long=' + nFillShort);
  console.log('待跑种子任务=' + tasks.length + '（预估 @7.2s/seed ÷ ' + Math.min(JOBS, 12) + ' ≈ ' + ((tasks.length * 7.2) / Math.min(JOBS, 12) / 60).toFixed(1) + ' min）');
  console.log('输出=' + OUT);

  if (DRY) {
    console.log('✅ --dry 模式，未启动 worker，未写任何文件');
    process.exit(0);
  }

  const league = loadLeagueTable(LEAGUE_FILE);
  const t0 = Date.now();

  /* 接线自证：优先从 noise-floor 取 fp 匹配的样本，其次 exam4n fp 匹配样本；误差 >0.01pt 立即 exit 2 */
  if (!hasFlag('no-selfcheck')) {
    const probes = [];
    for (const pk of packs) {
      const nf = nfMap.get(pk.id);
      if (nf && nf.fp === FP && nf.s82200 !== '' && Number.isFinite(Number(nf.s82200))) {
        probes.push({ pk, ref: Number(nf.s82200), src: 'noise-floor' });
      } else {
        const ex = examMap.get(pk.id);
        if (ex && ex.fp === FP && ex.arR !== '' && Number.isFinite(Number(ex.arR))) {
          probes.push({ pk, ref: Number(ex.arR) * 100, src: 'exam4n' });
        }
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
    await runTaskPool(league, BLOCKS, Math.min(JOBS, scTasks.length), scTasks, (m) => {
      const item = refMap.get(m.id);
      const diff = Math.abs(m.rAll - item.ref);
      worst = Math.max(worst, diff);
      if (diff > TOL_PT) scBad.push(m.id + ' (' + item.src + '): got=' + m.rAll.toFixed(4) + ' vs ref=' + item.ref.toFixed(4) + ' (Δ=' + diff.toFixed(4) + 'pt)');
    });
    console.log('[接线自证] ' + probes.length + '/' + probes.length + ' 枚 s82200 vs 在册现行指纹 ‖ 最大偏差 ' + worst.toFixed(4) + 'pt（容差 ' + TOL_PT + '）');
    if (scBad.length) {
      console.error('⛔ 接线自证失败：\n   · ' + scBad.join('\n   · '));
      process.exit(2);
    }
    if (hasFlag('selfcheck-only')) {
      console.log('✅ --selfcheck-only 通过，未跑全批');
      process.exit(0);
    }
  }

  /* 写入前初始化/刷盘函数：输出 knownPacks 全集（含旧 OUT 中未在本次 --packs 范围内的已完成行） */
  const hasAllRAll = (m) => m && SEEDS.every((s) => { const r = m.get(s); return r && Number.isFinite(r.rAll); });
  const flushTable = () => {
    const lines = [HEADER.join('\t')];
    for (const pk of knownPacks.values()) {
      const m = seedStore.get(pk.id);
      if (!hasAllRAll(m)) continue;
      lines.push(buildRow(pk, m, sourceMap.get(pk.id) || 'fresh6', FP));
    }
    writeAtomic(OUT, lines.join('\n') + '\n');
  };

  if (FRESH && existsSync(CKPT)) unlinkSync(CKPT);
  mkdirSync(dirname(OUT), { recursive: true });
  /* 先落盘已复用 nf6 的完整行（不丢既有其它行） */
  flushTable();

  let done = 0;
  let sinceFlush = 0;
  let ckptBuf = [];
  await runTaskPool(league, BLOCKS, JOBS, tasks, (m) => {
    const store = getMap(m.id);
    const prev = store.get(m.seed);
    /* 补 short/long 重跑已存在的 seed 时，rAll 必须与既有值一致（容差同接线自证 0.01pt）⇒ 防跨环境混灌 */
    if (prev && Number.isFinite(prev.rAll) && Math.abs(prev.rAll - m.rAll) > TOL_PT) {
      throw new Error('[' + m.id + ' s' + m.seed + '] 重跑 rAll=' + m.rAll.toFixed(4) + ' 与既有 rAll=' + prev.rAll.toFixed(4) + ' 偏差超 ' + TOL_PT + 'pt ⇒ 拒绝混灌');
    }
    store.set(m.seed, { rAll: m.rAll, rShort: m.rShort, rLong: m.rLong });
    ckptBuf.push(JSON.stringify({ id: m.id, seed: m.seed, rAll: m.rAll, rShort: m.rShort, rLong: m.rLong, fp: FP }));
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
  if (existsSync(CKPT)) unlinkSync(CKPT);
  const totalRows = readTsv(OUT).rows.length;
  const targetDone = packs.filter((pk) => hasAllRAll(seedStore.get(pk.id))).length;
  console.log('✅ 6 种子补齐完成：' + OUT + '（本次目标 ' + targetDone + '/' + packs.length + ' 枚完整 6 种子 ‖ 表内总行数 ' + totalRows + ' ‖ 总耗时 ' + ((Date.now() - t0) / 60000).toFixed(1) + ' min）');
}
