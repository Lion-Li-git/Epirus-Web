#!/usr/bin/env node
/* audit-register-coverage.mjs —— 池成员 × 在册读数表的覆盖对账（2026-11-30 夜班 · 用户令「查卫生问题」）
 *
 * 为什么要有：11-30 用户现场抓到一枚包"进图之后没有测过线"——`pool-members.tsv` 的备注里写着
 *   `arenaB=+15.89pt`，但 `arenaB-conditions-1118*.tsv` 里 `R-GD12` **一行都没有**。
 *   这类"有宣称无读数"靠人肉翻表抓不住，而且每换一次池就会新增一次机会。
 *
 * 判什么（三件事，每件都能指到具体文件）：
 *   ① 覆盖：每枚池成员在每张在册读数表里至少有一行（缺 = 该枚在这把尺上从没测过）
 *   ② 出处：`path` 列指向的 `.bak` 必须在盘上存在，且文件的权重数组哈希 == `wid` 列
 *   ③ 唯一性：一枚 `.bak` 里只许出现**一个** `EPIRUS_CHAMPION_3P =` 载荷（两个 = 装配面歧义）
 *
 * 用法：node tools/audit-register-coverage.mjs [--quiet] [--json=<落盘路径>] [--selftest]
 *   exit 0 = 全绿；exit 7 = 有缺口（点名到包 × 表）；exit 2 = 参数写错（响亮失败，不静默兜底）
 */
import { readFileSync, existsSync, writeFileSync, unlinkSync } from 'node:fs';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { widOf } from '../champion-map/pack-id.mjs';

if (process.argv[1] && process.argv[1].endsWith('audit-register-coverage.mjs')) {
  rejectUnknownFlags(process.argv.slice(2), ['pool', 'json', 'quiet', 'selftest'], 'audit-register-coverage');
}
const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(k.length + 3) : d; };
const QUIET = process.argv.includes('--quiet');
const SELFTEST = process.argv.includes('--selftest');
const POOL = arg('pool', 'champion-map/data/page/pool-members.tsv');
const say = (...a) => { if (!QUIET) console.log(...a); };

/* 在册读数表 → 包名列的索引（表头首行；口径写死在这里，别在第二处复抄） */
const TABLES = [
  ['champion-map/data/readings/current.tsv', 0],
  ['champion-map/data/display.tsv', 0],
  ['champion-map/data/projections.tsv', 0],
  ['champion-map/data/features.tsv', 0],
  ['champion-map/data/feasibility.tsv', 0],
  ['champion-map/data/registry.tsv', 0],
  ['champion-map/data/arenaB-conditions-1118.tsv', 1],
  ['champion-map/data/arenaB-conditions-1118-page.tsv', 1],
  ['champion-map/data/exam4n-arena-1118.tsv', 0],
  ['champion-map/data/arena-noise-floor-1118.tsv', 0],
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
  return { packs: rows.length, gaps, badSrc, dupPayload, lostArchived, missingTables };
}

/* 缺口计数只在一处定义（①②③④ 都算缺陷，缺一枚就不许报"全绿"）
 *   12-01 事故：③ `dupPayload` 只 print 不进 `bad` ⇒ `TK-FIELD-H2.bak` 叠两块载荷时仍报 exit 0，
 *   而且下面那句成功文案还写着"载荷唯一"——**尺子自己把漏判说成通过**。⇒ 计数与文案必须同源。 */
function defectCount(A) { return A.gaps.length + A.badSrc.length + A.dupPayload.length + A.lostArchived.length; }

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

  say('selftest ‖ 原表总分=' + defectCount(r) + ' ‖ 改名后=' + defectCount(r2) +
    '（缺口 ' + r.gaps.length + '→' + r2.gaps.length + '） ‖ 叠块样本 dupPayload=' + r3.dupPayload.length +
    ' 总分=' + defectCount(r3) + ' ‖ ' + dupClean);
  const ok = teeth1 && teeth3;
  say(ok ? '✔ 有牙：改名与叠块两条变异都进了总分（不是恒真尺）'
    : '⛔ 无牙：' + (teeth1 ? '叠两块载荷不计分 ⇒ ③ 是装饰不是门' : '改名后总分没变 ⇒ ① 判不出缺失'));
  process.exit(ok ? 0 : 7);
}

const A = audit(readFileSync(POOL, 'utf8'));

say('== 池成员 × 在册读数表覆盖对账（基线：' + POOL + '，' + A.packs + ' 枚）==');
if (A.missingTables.length) say('⚠ 在册表本身缺失：' + A.missingTables.join(' ‖ '));
if (A.dupPayload.length) say('⛔ 一枚 .bak 里出现多个权重载荷（JS 语义下后块覆盖前块，而台账取前块）：' + A.dupPayload.map((x) => x[0] + '(' + x[1] + ')').join(' ‖ '));
if (A.badSrc.length) say('⛔ 出处异常：\n  ' + A.badSrc.map((x) => x[0] + ' → ' + x[1]).join('\n  '));
if (A.lostArchived.length) say('⛔ `status=archived` 但无墓碑行（读数出处只剩隔离区副本）：' + A.lostArchived.join(' ‖ '));
if (A.gaps.length) {
  const byPack = {};
  for (const [id, f] of A.gaps) (byPack[id] = byPack[id] || []).push(f);
  say('⛔ 缺读数的池成员 ' + Object.keys(byPack).length + ' 枚：');
  for (const [id, fs2] of Object.entries(byPack)) say('  ' + id + ' 缺：' + fs2.join(' ‖ '));
}
if (defectCount(A) === 0) say('✔ 每枚池成员在全部在册表里都有行、`.bak` 在盘、`wid` 对得上、载荷唯一、archived 有墓碑');
if (arg('json', '')) writeFileSync(arg('json'), JSON.stringify(A, null, 1) + '\n');
const bad = defectCount(A);
say(bad ? '结论：' + bad + ' 项缺口 ⇒ exit 7（点名到包 × 表，不阻断只报）' : '结论：全绿');
process.exit(bad ? 7 : 0);
