#!/usr/bin/env node
/* 四格考卷批量编排（v2.0.4 · 2026-11-07）—— 仿 eps-full 的 worker/增量表/防混批守卫
 *
 * 名单 = coords.tsv 面板（path 列在册路径）+ `--extra=` 清单（arm/productRel，2.0 非面板行）
 * 每枚派一个 `tools/exam-4n.mjs` 子进程，解析 `[冠军4N]` 行，增量写 `--out=` 表。
 *
 * 用法: node tools/exam-4n-full.mjs --out=exam4-all-1107.tsv [--extra=extra-all-1107.tsv]
 *       [--only=<清单>] [--jobs=8] [--rounds=12] [--seed=77000] [--mode=multi] [--dose=exam|page]
 *       `--dose=page` 透传给子进程（页面剂量，DIFF_TIERS 的 lv:regular）；dose 进表头 ⇒ 两批不可能混成一张表。
 * 产物: id / h2 / h3 / h5 / h8 / x2 / x3 / x5 / x8 / n2 / n3 / n5 / n8 / seed / rounds / mode / sec
 */
import { readFileSync, writeFileSync, existsSync, appendFileSync, mkdirSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { EXAM_POOL_VERSIONS } from '../training/server/opp-pool.mjs';   // 考卷池版本名单的单一来源（不在这儿抄第二份）

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
rejectUnknownFlags(process.argv.slice(2), ['out', 'extra', 'only', 'jobs', 'rounds', 'seed', 'mode', 'dose', 'eps-tier', 'exam', 'champ', 'champn', 'expool', 'plan', 'coop', 'behavior-dir', 'skip-archived', 'resume'], 'exam-4n-full');

const OUT = join(ROOT, 'champion-map', arg('out', ''));
if (!arg('out', '')) { console.error('⛔ 必须 --out=<表>（四格卷读数落盘处）'); process.exit(2); }
const ROUNDS = Number(arg('rounds', 6));
if (!(Number.isInteger(ROUNDS) && ROUNDS >= 1)) { console.error('⛔ --rounds 必须是正整数'); process.exit(2); }
const SEED = Number(arg('seed', 77000));
const JOBS = Math.max(1, Number(arg('jobs', 8)));
const MODE = arg('mode', '');
const DOSE = arg('dose', 'exam');
const EXAM = (arg('exam', '') || 'A').toUpperCase();   // A/B/both（读数行是哪条就记哪条）
if (DOSE !== 'exam' && DOSE !== 'page') { console.error('⛔ --dose 只认 exam/page，收到 ' + DOSE); process.exit(2); }
/* 考卷池版本（11-09 晚补）：默认 v2 ⇒ 既有批跑逐字不变；`v1` 复算 `469dfdb1` 换席前那张卷。
 *   戳由子进程印在 `[冠军4N]` 行里，父进程原样记进表 ⇒ 两版的读数混不进同一张表。 */
const EXPOOL = arg('expool', 'v2');
if (EXAM_POOL_VERSIONS.indexOf(EXPOOL) < 0) { console.error('⛔ --expool 只认 ' + EXAM_POOL_VERSIONS.join('/') + '，收到 ' + EXPOOL); process.exit(2); }
const EPS_TIER = arg('eps-tier', '');
const ONLY_FILE = arg('only', '');
const EXTRA = arg('extra', '');
const BEHAVIOR_DIR = arg('behavior-dir', '');
const SKIP_ARCHIVED = process.argv.includes('--skip-archived');
const RESUME = process.argv.includes('--resume');
if (BEHAVIOR_DIR) mkdirSync(join(ROOT, BEHAVIOR_DIR), { recursive: true });
const ARCHIVED_SET = new Set();
if (SKIP_ARCHIVED) {
  const regL = readFileSync(join(ROOT, 'champion-map/data/registry.tsv'), 'utf8').replace(/\r\n/g, '\n').trim().split('\n');
  const rh = regL[0].split('\t'), iId = rh.indexOf('pack_id'), iSt = rh.indexOf('status');
  for (const l of regL.slice(1)) { const c = l.split('\t'); if (c[iId] && c[iSt] === 'archived') ARCHIVED_SET.add(c[iId]); }
}

/* 名单：coords.tsv 面板 + extra（与 eps-full 同一条路径解析链：extra 映射 → 在册 path → .bak 兜底） */
const CO = readFileSync(join(ROOT, 'champion-map/data/page/coords.tsv'), 'utf8').trim().split('\n').map((l) => l.split('\t'));
const ch = Object.fromEntries(CO[0].map((c, i) => [c, i]));
const CO_PATH = {};
const ids = [];
for (const r of CO.slice(1)) { if (!r[ch.id]) continue; ids.push(r[ch.id]); if (r[ch.path]) CO_PATH[r[ch.id]] = r[ch.path]; }
const PATHOF = {};
if (EXTRA) {
  const ep = join(ROOT, 'champion-map', EXTRA);
  if (!existsSync(ep)) { console.error('⛔ --extra= 指向的文件不存在：' + ep); process.exit(2); }
  const EL = readFileSync(ep, 'utf8').trim().split(/\r?\n/);
  const eh = EL[0].split('\t');
  const iArm = eh.indexOf('arm'), iRel = eh.indexOf('productRel');
  if (iArm < 0 || iRel < 0) { console.error('⛔ --extra 表头必须有 arm/productRel 两列'); process.exit(2); }
  for (const l of EL.slice(1)) { const c = l.split('\t'); if (!c[iArm] || !c[iRel]) continue; PATHOF[c[iArm]] = c[iRel]; if (!CO_PATH[c[iArm]]) ids.push(c[iArm]); }
}
if (ONLY_FILE) {
  const ONLY = new Set(readFileSync(join(ROOT, 'champion-map', ONLY_FILE), 'utf8').replace(/\r\n/g, '\n').split('\n').map((s) => s.trim()).filter(Boolean));
  const before = ids.length;
  for (let i = ids.length - 1; i >= 0; i--) if (!ONLY.has(ids[i])) ids.splice(i, 1);
  console.error('--only ⇒ 名单 ' + before + ' → ' + ids.length + ' 枚');
  if (!ids.length) { console.error('⛔ --only 把名单砍空了'); process.exit(2); }
}
if (ARCHIVED_SET.size) {
  for (let i = ids.length - 1; i >= 0; i--) if (ARCHIVED_SET.has(ids[i])) ids.splice(i, 1);
}
const DONE_SET = new Set();
if (RESUME && existsSync(OUT)) {
  for (const l of readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n').trim().split('\n').slice(1)) {
    const k = l.split('\t')[0];
    if (k) DONE_SET.add(k);
  }
  console.error('--resume ⇒ 已有 ' + DONE_SET.size + ' 行，跳过已测');
} else {
  if (existsSync(OUT)) { console.error('⛔ ' + OUT + ' 已存在 ⇒ 先删再跑，别把两批混成一张表（或加 --resume）'); process.exit(2); }
}

/* 11-11：行里原先漏写 pool ⇒ 19 格对 20 列表头，sec 串进 pool 列（所有历史批表都带着这个错位）；顺手补 champ 列（B 夹具戳——不同夹具的 B 读数不许混一张表，FINDING-2026-11-11 §三）。 */
const HDR = ['id', 'h2', 'h3', 'h5', 'h8', 'x2', 'x3', 'x5', 'x8', 'n2', 'n3', 'n5', 'n8', 'seed', 'rounds', 'mode', 'dose', 'exam', 'pool', 'champ', 'sec', 'skU', 'skE'];   // 11-16：跨环境技能数骑进考卷（skU=出过的键数；skE=≥3手且≥3格的有效键数）
if (!RESUME || !existsSync(OUT)) writeFileSync(OUT, HDR.join('\t') + '\n', 'utf8');
for (let i = ids.length - 1; i >= 0; i--) if (DONE_SET.has(ids[i])) ids.splice(i, 1);

function one(id) {
  const cand = [PATHOF[id], CO_PATH[id], ('docs/artifacts/' + id + '.bak')].filter(Boolean);
  let rel = cand[cand.length - 1];
  for (const c of cand) { if (existsSync(join(ROOT, c))) { rel = c; break; } }
  if (!existsSync(join(ROOT, rel))) return Promise.resolve({ skip: true, id });
  const a = ['tools/exam-4n.mjs', String(ROUNDS), String(SEED), rel];
  if (MODE) a.push('--mode=' + MODE);
  if (DOSE !== 'exam') a.push('--dose=' + DOSE);
  if (EXPOOL !== 'v2') a.push('--expool=' + EXPOOL);
/* 11-09：考卷 v2 两轴的透传（A=脚本桌 / B=冠军桌 / both）；不传 ⇒ v1 逐位不变 */
const EXAM_AX = arg('exam', '');
if (EXAM_AX) a.push('--exam=' + EXAM_AX);
const CHAMP_L = arg('champ', '');
if (CHAMP_L) a.push('--champ=' + CHAMP_L);
const CHAMP_N_ARG = arg('champn', '');
if (CHAMP_N_ARG) a.push('--champn=' + CHAMP_N_ARG);
  if (EPS_TIER) a.push('--eps-tier=' + EPS_TIER);
const PLAN_V = arg('plan', '');   /* 11-10：v3 分层抽席（不传 = 旧 planN，逐位不变） */
if (PLAN_V) a.push('--plan=' + PLAN_V);
const COOP_V = arg('coop', '');   /* 2026-11-18：A 轴配合剧本局（与 measure-point 的 a-* 同协议） */
if (COOP_V) a.push('--coop=' + COOP_V);
if (BEHAVIOR_DIR) a.push('--behavior-out=' + join(BEHAVIOR_DIR, id + '.json'));
  return new Promise((res) => {
    const t0 = Date.now();
    execFile(process.execPath, a, { cwd: ROOT, maxBuffer: 1 << 26, timeout: 600000 },
      (e, so) => {
        if (e) return res({ err: String(e.message || e).slice(0, 120) });
        /* v2.0.6（11-10）：--exam=B 时子进程印的是 `[冠军4N-B] ` ⇒ 旧正则解析 0 行还 exit 0（全图 B 扫因此出过两张空表）。
     *   收宽到 -B；--exam=both 时第一条命中的是 A 行（默认行为不变）。
     *   ⚑ 11-16 凌晨修（ZCode）：exam=both 的官方 C = **复合（-v2 行）**——旧正则把 A 行（脚本桌、champ 无关）
     *   记进表 ⇒ --champ 换夹具整批空转（混合夹具表逐位等于旧表就是这么来的）。优先 -v2，回退 -B/-A，
     *   三种 exam 口径行为不变；axis 列如实记取的行。 */
        const L4 = String(so).split('\n');
        const pick4 = (pfx) => L4.find((l) => l.indexOf('[' + pfx + '] ') === 0);
        const line4 = pick4('冠军4N-v2') || pick4('冠军4N-B') || pick4('冠军4N');
        const m = line4 ? line4.match(/\[冠军4N[^\]]*\] (.*)/) : null;
        const axis4 = line4 && /\[冠军4N-v2\]/.test(line4) ? 'both(v2)' : (line4 && /-B\]/.test(line4) ? 'B' : 'A');
        if (!m) return res({ err: '输出没有 [冠军4N] 行: ' + String(so).slice(0, 80) });
        const kv = {};
        for (const tok of m[1].split(/\s+/)) { const p = tok.split('='); if (p.length === 2) kv[p[0]] = p[1]; }
        res({ kv, axis: axis4, sec: ((Date.now() - t0) / 1000).toFixed(1) });
      });
  });
}
let qi = 0, done = 0, fail = 0, skipped = 0;
async function worker() {
  while (qi < ids.length) {
    const id = ids[qi++];
    const r = await one(id);
    done++;
    if (r.skip) { skipped++; console.error('  ⏭ 缺文件 ' + id); continue; }
    if (r.err || !r.kv || r.kv.h2 === undefined) { fail++; console.error('  ⛔ ' + id + ' ' + (r.err || '缺 h2')); continue; }
    const row = [id, r.kv.h2, r.kv.h3, r.kv.h5, r.kv.h8, r.kv.x2, r.kv.x3, r.kv.x5, r.kv.x8,
      r.kv.n2, r.kv.n3, r.kv.n5, r.kv.n8, SEED, ROUNDS, MODE || 'multi(默认)', DOSE, r.axis || EXAM, r.kv.pool, r.kv.champ, r.sec, r.kv.skU, r.kv.skE];
    appendFileSync(OUT, row.join('\t') + '\n', 'utf8');
    if (done % 25 === 0) console.error('  … ' + done + '/' + ids.length + '（失败 ' + fail + '）');
  }
}
(async function () {
  const t0 = Date.now();
  console.error('四格考卷批量：名单 ' + ids.length + ' 枚 ‖ rounds=' + ROUNDS + ' seed=' + SEED + (MODE ? ' mode=' + MODE : ' mode=multi(默认)') + ' jobs=' + JOBS);
  await Promise.all(Array.from({ length: JOBS }, worker));
  console.error('完成 ' + done + ' / 失败 ' + fail + ' / 跳过 ' + skipped + ' ‖ 用时 ' + ((Date.now() - t0) / 60000).toFixed(1) + ' 分钟（jobs=' + JOBS + '）⇒ ' + OUT);
  /* 全败必红（11-10 补）：907 枚全败 = 解析器/旗标错，不是'没数据'——不许 exit 0 让 && 链把下一批也跑了 */
  if (done > 0 && fail === done) { console.error('⛔ 全败（' + fail + '/' + done + '）⇒ 解析器或旗标错，响亮失败'); process.exit(1); }
  /* 行序规范化：增量追加的行序 = worker 完成序（跑两遍会不同）⇒ 收尾按 id 排序重写，让产物表自身逐位可复现 */
  if (!fail || true) {
    const NL = String.fromCharCode(10);
    const L = readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n').trim().split('\n');
    const head = L[0], body = L.slice(1).sort((a, b) => a.split('\t')[0].localeCompare(b.split('\t')[0]));
    writeFileSync(OUT, [head].concat(body).join(NL) + NL);
    console.error('已按 id 排序规范化（' + body.length + ' 行）');
  }
})();
