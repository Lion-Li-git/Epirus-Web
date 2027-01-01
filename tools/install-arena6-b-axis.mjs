#!/usr/bin/env node
/* install-arena6-b-axis.mjs —— 将冠军演化图主 B 轴正式切换为 6 种子（含 8 格明细 x2..x8 × short/long）
 *
 * 读取：champion-map/data/arena-6seed-cells-page-1214.tsv（由 tools/arena-6seed-backfill.mjs 生成）
 * 动作（幂等，保留旧 b-arena-page-1214 全量历史行，仅将其 status 由 current 改为 reference）：
 *   1) 校验 1,280 枚在盘 active 包全齐（nCells=6、fp=现行指纹、8 格均为有限小数），否则 exit 2；
 *   2) rulers.tsv：b-arena-page-1214 → reference，新增/设为 current: b-arena6-page-1214；
 *   3) batches.tsv：登记 b-arena6-page-1214 批次行；
 *   4) readings/current.tsv：写入 8 格 × 全部完成包（n = 288/432/576/288），先剔除旧的同名 b-arena6-page-1214 行防重复；
 *   5) unified.tsv：直接刷新新 B 轴的 arS/arL/arR（旧单种子留存在 readings b-arena-page-1214 与 exam4n-arena-page-1214.tsv，零丢失）；
 *   6) 提示后续：跑 node champion-map/rebuild-map.mjs 即可重新烘焙 P*R/C*R/F 势场与 index.html！
 *
 * 用法：
 *   node tools/install-arena6-b-axis.mjs --dry
 *   node tools/install-arena6-b-axis.mjs [--in=champion-map/data/arena-6seed-cells-page-1214.tsv] [--ruler=b-arena6-page-1214]
 */
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT, rejectUnknownFlags } from './audit-lib.mjs';
import { rulesFingerprint } from './rules-fingerprint.mjs';

rejectUnknownFlags(process.argv.slice(2), ['in', 'ruler', 'dry', 'allow-partial', 'secondary'], 'install-arena6-b-axis');
const arg = (k, d) => {
  const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0);
  return a ? a.slice(('--' + k + '=').length) : d;
};
const DRY = process.argv.includes('--dry');
const ALLOW_PARTIAL = process.argv.includes('--allow-partial');
/* --secondary（01-02 夜 · 用户令"b 轴贪心也 6 种子化"）：只登记账（rulers/batches/readings），
 * 不降级现行主 B 轴、不动 unified 的 arS/arL/arR —— 供 Δε 配对尺消费（build-unified 的 GB6 列）。 */
const SECONDARY = process.argv.includes('--secondary');

const IN = resolve(ROOT, arg('in', 'champion-map/data/arena-6seed-cells-page-1214.tsv'));
const RULER_ID = String(arg('ruler', 'b-arena6-page-1214')).trim();
const FP = rulesFingerprint();
const DATA = join(ROOT, 'champion-map', 'data');
const REG_FILE = join(DATA, 'registry.tsv');
const RULERS_FILE = join(DATA, 'rulers.tsv');
const BATCHES_FILE = join(DATA, 'batches.tsv');
const READINGS_FILE = join(DATA, 'readings', 'current.tsv');
const UNI_FILE = join(DATA, 'unified.tsv');

const CELLS = [2, 3, 5, 8];
const CELL_KEYS = ['x2s', 'x3s', 'x5s', 'x8s', 'x2l', 'x3l', 'x5l', 'x8l'];
const N_PER_CELL = { 2: '288', 3: '432', 5: '576', 8: '288' };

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
function writeAtomic(p, h, rows) {
  const txt = [h.join('\t')].concat(rows.map((r) => h.map((k) => r[k] ?? '').join('\t'))).join('\n') + '\n';
  const tmp = p + '.tmp-' + process.pid;
  writeFileSync(tmp, txt, 'utf8');
  renameSync(tmp, p);
}

if (!existsSync(IN)) { console.error('⛔ 缺少输入文件：' + IN); process.exit(2); }
const src = readTsv(IN);
for (const c of ['pack_id', 'seeds', 'nCells', 'fp', 'arS', 'arL', 'arR', ...CELL_KEYS]) {
  if (!src.h.includes(c)) { console.error('⛔ 输入文件缺列 ' + c + '（是不是用了旧版无 8 格表？）'); process.exit(2); }
}

const reg = readTsv(REG_FILE).rows;
const expectedActive = reg.filter((r) => r.status !== 'archived' && r.path && existsSync(join(ROOT, r.path))).map((r) => r.pack_id);
const srcMap = new Map();
const bad = [];
for (const r of src.rows) {
  if (r.nCells !== '6' || r.fp !== FP || CELL_KEYS.some((k) => r[k] === '' || !Number.isFinite(Number(r[k])))) {
    bad.push(r.pack_id + ' (nCells=' + r.nCells + ', fp=' + r.fp + ')');
    continue;
  }
  srcMap.set(r.pack_id, r);
}
const missing = expectedActive.filter((id) => !srcMap.has(id));
if (bad.length) { console.error('⛔ 输入含不完整或旧指纹行 ' + bad.length + ' 枚，示例：' + bad.slice(0, 5).join(', ')); process.exit(2); }
if (missing.length && !ALLOW_PARTIAL) {
  console.error('⛔ 尚缺 ' + missing.length + '/' + expectedActive.length + ' 枚在盘 active 包未完成，拒绝切换主 B 轴（示例：' + missing.slice(0, 5).join(', ') + '）');
  process.exit(2);
}

console.log('=== 切换主 B 轴 → ' + RULER_ID + ' ===');
console.log('输入=' + IN + '（' + srcMap.size + ' 枚完整 6 种子 × 8 格，fp=' + FP + '，在盘缺 ' + missing.length + '）');
if (DRY) { console.log('✅ --dry 模式，未写任何文件'); process.exit(0); }

/* 1) rulers.tsv */
const ru = readTsv(RULERS_FILE);
let hasNew = false;
if (!SECONDARY) ru.rows = ru.rows.filter((r) => !(r.ruler_id === 'b-arena6-page-0101' && RULER_ID !== 'b-arena6-page-0101'));
for (const r of ru.rows) {
  if (!SECONDARY && r.axis === 'B' && r.status === 'current' && r.ruler_id !== RULER_ID) r.status = 'reference';
  if (r.ruler_id === RULER_ID) { r.status = SECONDARY ? 'reference' : 'current'; hasNew = true; }
}
if (!hasNew) {
  ru.rows.push({
    ruler_id: RULER_ID,
    axis: 'B',
    label: SECONDARY ? 'Arena 多人 Plackett-Luce · ε=0 贪心剂量（6种子均值）' : 'Arena 多人 Plackett-Luce · 页面剂量（lv:regular · 6种子均值）',
    status: SECONDARY ? 'reference' : 'current',
    unit: 'excess',
    fixture: SECONDARY ? 'ARENA24-PL-1214-EXAM-6S' : 'ARENA24-PL-1214-PAGE-6S',
    batch_id: RULER_ID,
    formula: '',
    note: SECONDARY
      ? '01-02 夜（用户令"b 轴贪心也跑 6 种子"）：6 粒 seedBase (82200..87200) × 528 局/粒，ε=0 贪心 chooser，fp=' + FP + '；8 格均值写入 readings，作为 Δε 贪心侧新列族（De6/DeL6）的 B 边；旧单种子 b-arena-pl-1214 留档不降级主轴。'
      : '2027-01-01：6 粒 seedBase (82200..87200) × 528 局 = 3,168 局/包，fp=' + FP + '；8 格均值写入 readings/current.tsv，旧单种子 b-arena-page-1214 转 reference 留档。',
  });
}
writeAtomic(RULERS_FILE, ru.h, ru.rows);

/* 2) batches.tsv */
const ba = readTsv(BATCHES_FILE);
ba.rows = ba.rows.filter((r) => r.batch_id !== RULER_ID && (SECONDARY || !(r.batch_id === 'b-arena6-page-0101' && RULER_ID !== 'b-arena6-page-0101')));
ba.rows.push({
  batch_id: RULER_ID,
  ruler_id: RULER_ID,
  axis: 'B',
  fixture: SECONDARY ? 'ARENA24-PL-1214-EXAM-6S' : 'ARENA24-PL-1214-PAGE-6S',
  champ: SECONDARY ? '24锚多元联盟(multi+long统一·ε=0贪心剂量·6种子)' : '24锚多元联盟(multi+long统一·页面剂量·6种子)',
  run: RULER_ID.slice(-4),
  source: IN.replace(ROOT + '\\', '').replace(/\\/g, '/'),
  rows: String(srcMap.size),
  created: new Date().toISOString().slice(0, 10),
  note: SECONDARY
    ? 'Arena ε=0 贪心剂量全库 6 种子均值（' + srcMap.size + ' 枚 × 3,168 局，s82200–s87200，fp=' + FP + '）'
    : 'Arena 页面剂量全库 6 种子均值（' + srcMap.size + ' 枚 × 3,168 局，s82200–s87200，fp=' + FP + '）',
});
writeAtomic(BATCHES_FILE, ba.h, ba.rows);

/* 3) readings/current.tsv（幂等替换该 ruler_id 行，保留所有旧尺历史行） */
const rd = readTsv(READINGS_FILE);
rd.rows = rd.rows.filter((r) => r.ruler_id !== RULER_ID && (SECONDARY || !(r.ruler_id === 'b-arena6-page-0101' && RULER_ID !== 'b-arena6-page-0101')));
for (const [id, s] of srcMap) {
  for (const n of CELLS) {
    rd.rows.push({
      pack_id: id, ruler_id: RULER_ID, cell: String(n), horizon: 'short',
      value: s['x' + n + 's'], n: N_PER_CELL[n], batch_id: RULER_ID, note: '',
    });
    rd.rows.push({
      pack_id: id, ruler_id: RULER_ID, cell: String(n), horizon: 'long',
      value: s['x' + n + 'l'], n: N_PER_CELL[n], batch_id: RULER_ID, note: '',
    });
  }
}
writeAtomic(READINGS_FILE, rd.h, rd.rows);

/* 4) unified.tsv：更新 arS/arL/arR 为 6 种子口径（旧单种子仍在 readings b-arena-page-1214 与 exam4n-arena-page-1214.tsv）
 *    ⚠ 副轴模式（--secondary）**不碰这三列**——主 B 轴仍是页面剂量 6 种子，贪心账只走 readings + build-unified 的 De6/DeL6。 */
if (!SECONDARY) {
  const un = readTsv(UNI_FILE);
  let updU = 0;
  for (const r of un.rows) {
    const s = srcMap.get(r.id);
    if (!s) continue;
    r.arS = s.arS; r.arL = s.arL; r.arR = s.arR;
    updU++;
  }
  writeAtomic(UNI_FILE, un.h, un.rows);
  console.log('✅ 已切换主 B 轴为 ' + RULER_ID + '（写入 readings ' + (srcMap.size * 8) + ' 行，更新 unified ' + updU + ' 行）');
} else {
  console.log('✅ 副轴登记完成：' + RULER_ID + '（写入 readings ' + (srcMap.size * 8) + ' 行；主 B 轴与 unified ar* 三列未动）');
}
console.log('   下一步：node champion-map/rebuild-map.mjs' + (SECONDARY ? '（Δε 新列族 De6/DeL6 生效）' : '（将用新 B 轴重算 P*R / C*R / F 势场并烘焙 index.html）'));
