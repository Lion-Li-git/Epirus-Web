#!/usr/bin/env node
/* audit-register-coverage.mjs —— 池成员 × 在册读数表的覆盖对账（2026-11-30 夜班 · 用户令「查卫生问题」）
 *
 * 为什么要有：11-30 用户现场抓到一枚包"进图之后没有测过线"——`pool-members.tsv` 的备注里写着
 *   `arenaB=+15.89pt`，但 `arenaB-conditions-1118*.tsv` 里 `R-GD12` **一行都没有**。
 *   这类"有宣称无读数"靠人肉翻表抓不住，而且每换一次池就会新增一次机会。
 *
 * 判什么（五件事，每件都能指到具体文件）：
 *   ① 覆盖：每枚池成员在每张在册读数表里至少有一行（缺 = 该枚在这把尺上从没测过）
 *   ② 出处：`path` 列指向的 `.bak` 必须在盘上存在，且文件的权重数组哈希 == `wid` 列
 *   ③ 唯一性：一枚 `.bak` 里只许出现**一个** `EPIRUS_CHAMPION_3P =` 载荷（两个 = 装配面歧义）
 *   ④ 墓碑：`status=archived` 且不在盘的行必须在 `archived-pack-meta.tsv` 留一行
 *   ⑤ Arena 读数的规则指纹（12-07 夜班加，只认 `fp` 列）：**分两档，只有第一档计分**——
 *        行里带 `fp` 且 != 当前指纹 ⇒ 缺口（有牙，`--selftest` 变异三验过）
 *        旧行没有 `fp` ⇒ 退到 `at` 与「当前指纹诞生的那次提交」比，**只报数不计分**
 *      为什么这么切：12-06 14:03（v2.2.13）改规则之后，在册 26 枚里 13 枚的 Arena 中位早已对不上现行规则，
 *      而当时没有任何一张表记"这是在哪套规则下测的"——本班是人肉 `git log` 才发现的。用时间推断出来的陈旧
 *      不能当缺陷判红（AGENTS §3：兜底不许冒充证据），它的作用是把"该重测几枚"变成一行机器读数。
 *      ⚠ 推断档的**量程实测过**（12-07 夜，26 枚逐枚重测对账）：按 `at` 判 9 枚陈旧，实际漂移 10 枚，
 *      交集只有 7 —— 漏了 `COMBO5K-MULTI`/`COMBO2P-TRANS`/`A6W64-MINE`（漂 17–39pt），误报了
 *      `PFSP-C1-CANMINE`/`PFSP-C2-CHAIN-P4`（其实没漂）。⇒ `at` 只配当提示，判据只能是 `fp` 本身。
 *   ⑥ 全 active 路径可复现：`registry.tsv` 里每一行 `status=active` 的 `path` 必须在盘且被 git 跟踪；
 *      `docs/artifacts/*` 被 `.gitignore` 忽略，进图/退役/清理后最容易出现"本机有、CI 无"的假绿。
 *      只查 active；archived 缺盘走 ④ 墓碑账。
 *
 * 用法：node tools/audit-register-coverage.mjs [--quiet] [--json=<落盘路径>] [--floor=<读数表>] [--selftest]
 *   exit 0 = 全绿；exit 7 = 有缺口（点名到包 × 表）；exit 2 = 参数写错（响亮失败，不静默兜底）
 */
import { readFileSync, existsSync, writeFileSync, unlinkSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { widOf } from '../champion-map/pack-id.mjs';
import { rulesFingerprint, FINGERPRINT_FILES } from './rules-fingerprint.mjs';
import { FLOOR_PATH, ARENA_EPOCH } from './arena-noise-floor.mjs';
import { relative } from 'node:path';
const FLOOR_REL = relative(process.cwd(), FLOOR_PATH).replace(/\\/g, '/');

if (process.argv[1] && process.argv[1].endsWith('audit-register-coverage.mjs')) {
  rejectUnknownFlags(process.argv.slice(2), ['pool', 'json', 'quiet', 'selftest', 'floor'], 'audit-register-coverage');
}
const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(k.length + 3) : d; };
const QUIET = process.argv.includes('--quiet');
const SELFTEST = process.argv.includes('--selftest');
const POOL = arg('pool', 'champion-map/data/page/pool-members.tsv');
const say = (...a) => { if (!QUIET) console.log(...a); };

/* 在册读数表 → 包名列的索引（表头首行；口径写死在这里，别在第二处复抄） */
const TABLES = [
  ['champion-map/data/readings/current.tsv', 0],
  ['champion-map/data/unified.tsv', 0],
  ['champion-map/data/projections.tsv', 0],
  ['champion-map/data/features.tsv', 0],
  ['champion-map/data/feasibility.tsv', 0],
  ['champion-map/data/registry.tsv', 0],
  ['champion-map/data/arenaB-conditions-' + ARENA_EPOCH + '.tsv', 1],
  ['champion-map/data/arenaB-conditions-' + ARENA_EPOCH + '-page.tsv', 1],
  ['champion-map/data/exam4n-arena-' + ARENA_EPOCH + '.tsv', 0],
  [FLOOR_REL, 0],
];

function loadTable(file, col) {
  if (!existsSync(file)) return null;
  const L = readFileSync(file, 'utf8').replace(/\r/g, '').split('\n');
  const set = new Set();
  for (let i = 1; i < L.length; i++) {
    const c = L[i].split('\t');
    if (c[col]) set.add(c[col].trim());
  }
  return set;
}

/* ---------- ⑤ 的实现 ---------- */
const CONDS = [
  'champion-map/data/arenaB-conditions-' + ARENA_EPOCH + '.tsv',
  'champion-map/data/arenaB-conditions-' + ARENA_EPOCH + '-page.tsv',
];
/** 按表头取列（这几张表都是"追加在尾部"演进的，按位置取迟早错一列）。 */
function loadNamed(file) {
  if (!existsSync(file)) return null;
  const L = readFileSync(file, 'utf8').replace(/\r/g, '').split('\n').filter((x) => x.trim());
  const head = L[0].split('\t');
  const h = Object.fromEntries(head.map((c, i) => [c, i]));
  return { h, rows: L.slice(1).map((l) => l.split('\t')) };
}
/** 当前这套规则指纹是哪一笔提交带来的（拿不到就返回 null ⇒ ⑤ 的推断档不跑，只跑 `fp` 档）。 */
function fpBirth() {
  try { return String(execFileSync('git', ['log', '-1', '--format=%cI', '--'].concat(FINGERPRINT_FILES), { encoding: 'utf8' })).trim() || null; }
  catch (e) { return null; }
}
function arenaFingerprint(ids, floorFile) {
  const cur = rulesFingerprint();
  const fl = loadNamed(floorFile);
  const fp = new Map();
  if (fl && fl.h.fp !== undefined) for (const r of fl.rows) if (r[fl.h.pack_id] && r[fl.h.fp]) fp.set(r[fl.h.pack_id], r[fl.h.fp]);
  const lastAt = new Map();
  for (const f of CONDS) {
    const t = loadNamed(f);
    if (!t || t.h.at === undefined || t.h.id === undefined) continue;
    for (const r of t.rows) { const id = r[t.h.id]; if (!id) continue; if (!lastAt.has(id) || String(r[t.h.at]) > lastAt.get(id)) lastAt.set(id, String(r[t.h.at])); }
  }
  const birthRaw = fpBirth();
  const birthTs = birthRaw ? Date.parse(birthRaw) : NaN;
  const birth = Number.isFinite(birthTs) ? birthRaw : null;
  const mismatch = [], inferred = [], noBasis = [];
  for (const id of ids) {
    if (fp.has(id)) { if (fp.get(id) !== cur) mismatch.push(id + '(表里 ' + fp.get(id) + ' vs 现行 ' + cur + ')'); continue; }
    /* ⚠ 比的是**时刻**不是字符串：`at` 存的是 `...Z`（UTC），`git log %cI` 给的是 `+08:00`，
     *   逐字符比会把「12-06 14:46 CST 测的」判成早于「12-06 14:03 +08:00」——第一版就是这么少数了 2 枚。 */
    const at = lastAt.get(id);
    const atTs = at ? Date.parse(at) : NaN;
    if (!Number.isFinite(atTs) || !birth) { noBasis.push(id); continue; }
    if (atTs < birthTs) inferred.push(id + '(' + at.slice(0, 10) + ')');
  }
  return { cur, birth, mismatch, inferred, noBasis, fpRows: fp.size };
}

function trackedFiles() {
  return new Set(execFileSync('git', ['ls-files'], { encoding: 'utf8', maxBuffer: 64 << 20 }).split(/\r?\n/).filter(Boolean));
}
function activeRegistryIssues(regText, tracked) {
  const L = String(regText || '').replace(/\r/g, '').split('\n');
  const h = L[0].split('\t');
  const ix = Object.fromEntries(h.map((c, i) => [c, i]));
  const notTracked = [], missing = [];
  for (const l of L.slice(1).filter((x) => x.trim())) {
    const c = l.split('\t');
    if (c[ix.status] !== 'active') continue;
    const p = c[ix.path] || '';
    if (!p) continue;
    if (!existsSync(p)) missing.push([c[ix.pack_id], p]);
    else if (!tracked.has(p)) notTracked.push([c[ix.pack_id], p]);
  }
  return { notTracked, missing };
}
function audit(poolText) {
  const rows = poolText.replace(/\r/g, '').split('\n').slice(1).filter((x) => x.trim());
  const cols = poolText.replace(/\r/g, '').split('\n')[0].split('\t');
  const ix = Object.fromEntries(cols.map((c, i) => [c, i]));
  const tables = TABLES.map(([f, c]) => [f, loadTable(f, c)]);
  const missingTables = tables.filter(([, s]) => s === null).map(([f]) => f);
  const gaps = [];
  const badSrc = [];
  const dupPayload = [];
  for (const r of rows) {
    const c = r.split('\t');
    const id = c[ix.id];
    if (!id) continue;
    for (const [f, s] of tables) {
      if (s && !s.has(id)) gaps.push([id, f]);
    }
    const p = c[ix.path];
    if (!p || !existsSync(p)) { badSrc.push([id, String(p)]); continue; }
    const txt = readFileSync(p, 'utf8');
    const KEY = 'EPIRUS_CHAMPION_3P';
    let n = 0;
    for (let k = txt.indexOf(KEY); k >= 0; k = txt.indexOf(KEY, k + 1)) {
      if (/^\s*=/.test(txt.slice(k + KEY.length, k + KEY.length + 4))) n++;
    }
    if (n > 1) dupPayload.push([id, n]);
    const w = widOf(txt);
    if (w !== c[ix.wid]) badSrc.push([id, 'wid 不符：表=' + c[ix.wid] + ' 盘=' + w]);
    const rep = 'champion-map/data/skill-report/' + id + '.json';
    if (!existsSync(rep)) gaps.push([id, rep]);
  }
  /* ④ 墓碑账：`registry.tsv` 里 `status=archived` 且文件已不在盘的行，必须在
   *   `champion-map/data/archived-pack-meta.tsv` 有一行留证（11-14 定的口径：清路径靠墓碑，不靠旧路径重扫）。
   *   `status=active` 但不在盘的那批**不算缺口**——它们是 11-19 TRIM 事故，账在 `docs/ARTIFACT-LOSS-1119.tsv`。 */
  const TOMB = 'champion-map/data/archived-pack-meta.tsv';
  const lostArchived = [];
  if (existsSync('champion-map/data/registry.tsv') && existsSync(TOMB)) {
    const R = readFileSync('champion-map/data/registry.tsv', 'utf8').replace(/\r/g, '').split('\n');
    const rh = R[0].split('\t'), ri = Object.fromEntries(rh.map((c, i) => [c, i]));
    const tomb = new Set(readFileSync(TOMB, 'utf8').replace(/\r/g, '').split('\n').slice(1)
      .filter((x) => x.trim()).map((l) => l.split('\t')[0]));
    for (const l of R.slice(1).filter((x) => x.trim())) {
      const c = l.split('\t');
      if (c[ri.status] !== 'archived') continue;
      if (c[ri.path] && existsSync(c[ri.path])) continue;
      if (!tomb.has(c[0])) lostArchived.push(c[0] + '(wid=' + c[ri.wid] + ')');
    }
  }
  let activeNotTracked = [], activeMissing = [];
  if (existsSync('champion-map/data/registry.tsv')) {
    const ai = activeRegistryIssues(readFileSync('champion-map/data/registry.tsv', 'utf8'), trackedFiles());
    activeNotTracked = ai.notTracked; activeMissing = ai.missing;
  }
  return { packs: rows.length, gaps, badSrc, dupPayload, lostArchived, missingTables, activeNotTracked, activeMissing,
    arena: arenaFingerprint(rows.map((r) => r.split('\t')[ix.id]).filter(Boolean), arg('floor', FLOOR_REL)) };
}

/* 缺口计数只在一处定义（①②③④⑤ 都算缺陷，缺一枚就不许报"全绿"）
 *   12-01 事故：③ `dupPayload` 只 print 不进 `bad` ⇒ `TK-FIELD-H2.bak` 叠两块载荷时仍报 exit 0，
 *   而且下面那句成功文案还写着"载荷唯一"——**尺子自己把漏判说成通过**。⇒ 计数与文案必须同源。
 *   ⑤ 只把**能证明**的那一档（`fp` 列不符）计分；按 `at` 推断出来的陈旧只报不计分（见头注⑤）。 */
function defectCount(A) { return A.gaps.length + A.badSrc.length + A.dupPayload.length + A.lostArchived.length + (A.arena ? A.arena.mismatch.length : 0) + (A.activeNotTracked ? A.activeNotTracked.length : 0) + (A.activeMissing ? A.activeMissing.length : 0); }

if (SELFTEST) {
  /* 判别力自证：两条独立变异，各自必须让"总分"上升（只打印不计分 = 装饰，12-01 就是这么漏掉 TK-FIELD-H2 的）。
   *   （11-30 夜班第一版误改了表头行，`ix.id` 变 undefined ⇒ 整表被跳过 ⇒ 假"无牙"，故写明按数据行改。） */
  const base = readFileSync(POOL, 'utf8').replace(/\r/g, '');
  const r = audit(base);
  const L = base.split('\n');
  const head = L[0].split('\t');
  const iId = head.indexOf('id'), iPath = head.indexOf('path'), iWid = head.indexOf('wid');
  const row = L[1].split('\t');

  /* 变异一（①）：把第一行数据的包名换成一只不存在的名字 ⇒ 覆盖缺口必须变多 */
  const c1 = row.slice();
  c1[iId] = 'NO-SUCH-PACK-XYZ';
  L[1] = c1.join('\t');
  const r2 = audit(L.join('\n'));
  const teeth1 = defectCount(r2) > defectCount(r);

  /* 变异二（③）：拿一枚真包复制成"叠两块载荷"的样本文件 ⇒ 必须被点名并计入总分。
   *   样本从真 .bak 现场拼（把载荷段重复一次），不依赖任何在册文件本身有缺陷。 */
  mkdirSync('scratch', { recursive: true });
  const real = readFileSync(row[iPath], 'utf8');
  const pStart = real.search(/window\.EPIRUS_CHAMPION_3P\s*=/);
  const DUP = 'scratch/audit-selftest-duppayload.bak';
  writeFileSync(DUP, real.slice(0, pStart) + real.slice(pStart) + real.slice(pStart), 'utf8');
  const c2 = row.slice();
  c2[iPath] = DUP;
  const dupTxt = readFileSync(DUP, 'utf8');
  if (iWid >= 0) c2[iWid] = widOf(dupTxt);
  const r3 = audit(head.join('\t') + '\n' + c2.join('\t') + '\n');
  const teeth3 = r3.dupPayload.length >= 1 && defectCount(r3) > 0;
  let dupClean = '样本没生成';
  try { unlinkSync(DUP); dupClean = '样本已清'; }
  catch (e) { dupClean = '⛔ 样本清理失败(' + e.code + ')：' + DUP + ' 仍在，需手工挪去仓外'; }

  /* 变异三（⑤）：把一枚在册件的 `fp` 写成假指纹 ⇒ 必须进"不符"清单（有牙）；原表必须仍是 0（不误报）。
   *   只验"有 fp 却错"这一档——旧行没有 fp 那一档靠 `at` 推断，本来就设计成不计分，拿它验牙等于自证。 */
  const FLR = arg('floor', FLOOR_REL);
  let teeth5 = false, fpNote = '⛔ 读不到 ' + FLR;
  if (existsSync(FLR)) {
    const FL = readFileSync(FLR, 'utf8').replace(/\r/g, '').split('\n');
    const fh = FL[0].split('\t'), iFp = fh.indexOf('fp'), iPid = fh.indexOf('pack_id');
    const id0 = row[iId];
    if (iFp < 0 || iPid < 0) fpNote = '⛔ 表头缺 fp/pack_id 列 ⇒ ⑤ 那档判不了';
    else {
      const out = FL.map((l, i) => {
        if (i === 0 || !l.trim()) return l;
        const c = l.split('\t');
        if (c[iPid] !== id0) return l;
        while (c.length <= iFp) c.push('');
        c[iFp] = 'dead0000';
        return c.join('\t');
      });
      const TMP = 'scratch/audit-selftest-fp.tsv';
      writeFileSync(TMP, out.join('\n'));
      const a5 = arenaFingerprint([id0], TMP), a0 = arenaFingerprint([id0], FLR);
      teeth5 = a5.mismatch.length === 1 && String(a5.mismatch[0]).indexOf(id0) === 0 && a0.mismatch.length === 0;
      fpNote = '样本枚 ' + id0 + ' ‖ 变异后 mismatch=' + a5.mismatch.length + ' ‖ 原表 mismatch=' + a0.mismatch.length +
        ' ‖ 原表带 fp 的行 ' + a0.fpRows + ' 条';
      try { unlinkSync(TMP); } catch (e) { fpNote += ' ‖ ⛔ 样本没清掉：' + TMP; }
    }
  }

  /* 变异四（⑥）：把一个 active 的 path 指到 scratch 里未跟踪的文件 ⇒ activeNotTracked 必须抓到。 */
  const REG = 'champion-map/data/registry.tsv';
  let teeth6 = false, trackNote = '⛔ 读不到 ' + REG;
  if (existsSync(REG)) {
    const RT = readFileSync(REG, 'utf8').replace(/\r/g, '');
    const RL = RT.split('\n');
    const rh = RL[0].split('\t'), ri = Object.fromEntries(rh.map((c, i) => [c, i]));
    const idx = RL.findIndex((l, i) => i > 0 && l.split('\t')[ri.status] === 'active');
    if (idx > 0) {
      const TMP6 = 'scratch/audit-selftest-untracked.bak';
      mkdirSync('scratch', { recursive: true });
      writeFileSync(TMP6, 'selftest', 'utf8');
      const c6 = RL[idx].split('\t'); c6[ri.path] = TMP6; RL[idx] = c6.join('\t');
      const tr6 = trackedFiles();
      const base6 = activeRegistryIssues(RT, tr6);
      const mut6 = activeRegistryIssues(RL.join('\n'), tr6);
      teeth6 = mut6.notTracked.some((x) => x[1] === TMP6) && mut6.notTracked.length > base6.notTracked.length;
      trackNote = 'active 基线未跟踪=' + base6.notTracked.length + ' ‖ 变异后=' + mut6.notTracked.length;
      try { unlinkSync(TMP6); } catch (e) { trackNote += ' ‖ ⛔ 样本没清掉：' + TMP6; }
    }
  }
  say('selftest ‖ 原表总分=' + defectCount(r) + ' ‖ 改名后=' + defectCount(r2) +
    '（缺口 ' + r.gaps.length + '→' + r2.gaps.length + '） ‖ 叠块样本 dupPayload=' + r3.dupPayload.length +
    ' 总分=' + defectCount(r3) + ' ‖ ' + dupClean);
  say('selftest ⑤ ‖ ' + fpNote);
  say('selftest ⑥ ‖ ' + trackNote);
  const ok = teeth1 && teeth3 && teeth5 && teeth6;
  say(ok ? '✔ 有牙：改名、叠块、假指纹、active 未跟踪四条变异都进了总分（不是恒真尺）'
    : '⛔ 无牙：' + (!teeth1 ? '改名后总分没变 ⇒ ① 判不出缺失 ' : '') +
      (!teeth3 ? '叠两块载荷不计分 ⇒ ③ 是装饰不是门 ' : '') +
      (!teeth5 ? '假指纹不计分或不误报失败 ⇒ ⑤ 判不出规则错配（' + fpNote + '）' : '') +
      (!teeth6 ? 'active 未跟踪不计分 ⇒ ⑥ 判不出可复现性（' + trackNote + '）' : ''));
  process.exit(ok ? 0 : 7);
}

const A = audit(readFileSync(POOL, 'utf8'));

say('== 池成员 × 在册读数表覆盖对账（基线：' + POOL + '，' + A.packs + ' 枚）==');
if (A.missingTables.length) say('⚠ 在册表本身缺失：' + A.missingTables.join(' ‖ '));
if (A.dupPayload.length) say('⛔ 一枚 .bak 里出现多个权重载荷（JS 语义下后块覆盖前块，而台账取前块）：' + A.dupPayload.map((x) => x[0] + '(' + x[1] + ')').join(' ‖ '));
if (A.badSrc.length) say('⛔ 出处异常：\n  ' + A.badSrc.map((x) => x[0] + ' → ' + x[1]).join('\n  '));
if (A.lostArchived.length) say('⛔ `status=archived` 但无墓碑行（读数出处只剩隔离区副本）：' + A.lostArchived.join(' ‖ '));
if (A.activeNotTracked.length) say('⛔ registry active 但未被 git 跟踪（clean clone 会缺权重）：' + A.activeNotTracked.map((x) => x[0] + ' → ' + x[1]).join(' ‖ '));
if (A.activeMissing.length) say('⛔ registry active 但文件不在盘：' + A.activeMissing.map((x) => x[0] + ' → ' + x[1]).join(' ‖ '));
if (A.gaps.length) {
  const byPack = {};
  for (const [id, f] of A.gaps) (byPack[id] = byPack[id] || []).push(f);
  say('⛔ 缺读数的池成员 ' + Object.keys(byPack).length + ' 枚：');
  for (const [id, fs2] of Object.entries(byPack)) say('  ' + id + ' 缺：' + fs2.join(' ‖ '));
}
if (defectCount(A) === 0) say('✔ 每枚池成员在全部在册表里都有行、`.bak` 在盘、`wid` 对得上、载荷唯一、archived 有墓碑、Arena 读数没有带旧指纹的、registry active 全在盘且已被 git 跟踪');
/* ⑤ 的两档都在这里说话：计分的那档进上面的总分，只报的那档单独一行（别混进"全绿"里冒充已验）。 */
if (A.arena.mismatch.length) say('⛔ Arena 读数的 `fp` 与现行规则指纹不符（这些行不能引用）：' + A.arena.mismatch.join(' ‖ '));
say('⑤ Arena 指纹账（现行 ' + A.arena.cur + ' ‖ 由 ' + (A.arena.birth || '未知') + ' 这笔提交带来）：表里带 `fp` 的 ' +
  A.arena.fpRows + ' 枚 ‖ 无 `fp` 且最后一次测量早于该提交（**只报不计分**）' + A.arena.inferred.length + ' 枚' +
  (A.arena.inferred.length ? '：' + A.arena.inferred.join(' ') : '') +
  (A.arena.noBasis.length ? ' ‖ 连 `at` 都对不上、陈旧度无从判定的 ' + A.arena.noBasis.length + ' 枚：' + A.arena.noBasis.join(' ') : ''));
if (arg('json', '')) writeFileSync(arg('json'), JSON.stringify(A, null, 1) + '\n');
const bad = defectCount(A);
say(bad ? '结论：' + bad + ' 项缺口 ⇒ exit 7（点名到包 × 表，不阻断只报）' : '结论：全绿');
process.exit(bad ? 7 : 0);
