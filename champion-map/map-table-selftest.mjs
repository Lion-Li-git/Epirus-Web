#!/usr/bin/env node
/* map-table 自检（阶段 1）：5 条腿 + 别名/默认表/守卫。
 * 用临时 2~3 行 fixture，不碰在册 coords.tsv / coords-gen3-1105.tsv。
 */
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, basename } from 'node:path';
import assert from 'node:assert';
import { resolveTable, readTable, writeTable, assertColumns, assertFullTable, tableStamp, DEFAULT_TABLE } from './map-table.mjs';

const HERE = process.cwd().endsWith('champion-map') ? process.cwd() : join(process.cwd(), 'champion-map');
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('PASS ' + msg); } else { fail++; console.log('FAIL ' + msg); } }
function throws(fn, re, msg) {
  let e = null; try { fn(); } catch (x) { e = x; }
  ok(!!e && (!re || re.test(String(e.message))), msg + (e ? '（' + e.message.slice(0, 80) + '…）' : '（没抛）'));
}

/* 1. 默认 gen3，且不是旧表 */
const def = resolveTable([], { baseDir: HERE });
ok(basename(def) === 'coords-gen3-1105.tsv', '默认表 = coords-gen3-1105.tsv（实际 ' + basename(def) + '）');
const gt = readTable(def);
ok(gt.rowsN === 926 && gt.header.length === 142, '默认表行/列 = 926 × 142（实际 ' + gt.rowsN + ' × ' + gt.header.length + '）');
ok(!existsSync(join(HERE, 'coords.tsv.tmp-' + process.pid)), '默认解析不产生临时文件');

/* 2. 旧表只显式 ‖ 3. `--fit` 别名
 * ⚠ 这两条原先钉的是**活表**的写死行/列数（825 行 / 146 列）—— 池每扩一次它就假红（12-04 实测已红：
 *   `data/page/coords.tsv` 1112 行、`data/display.tsv` 167 列），而"表变长"根本不是缺陷。
 *   换成与文件**自己对账**：行/列必须等于独立数一遍的结果 ⇒ 它现在证的是"每行数据都被解析进去了"
 *   （`readTable` 会把宽度不等于表头的行**静默丢进 bad**，写死数字反而看不见这件事）。
 *   默认表那条（第 1 节 926 × 142）**保持写死**：它指向 `archive/…-1105` 的冻结快照，钉住它才有牙。 */
const shapeOf = function (p) {
  let raw = readFileSync(p, 'utf8');
  if (raw.charCodeAt(0) === 0xFEFF) raw = raw.slice(1);
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  const cols = lines[0].split('\t').length;
  return { cols: cols, rowsN: lines.slice(1).filter((L) => L.split('\t').length === cols).length,
    ragged: lines.slice(1).filter((L) => L.split('\t').length !== cols).length };
};
const legacy = resolveTable(['--table=data/page/coords.tsv'], { baseDir: HERE });
const lt = readTable(legacy);
const ls = shapeOf(legacy);
ok(basename(legacy) === 'coords.tsv' && lt.rowsN === ls.rowsN && ls.ragged === 0,
  '显式 --table=coords.tsv 行数与文件自对账：解析 ' + lt.rowsN + ' vs 自数 ' + ls.rowsN + '（宽度不齐被丢的行 ' + ls.ragged + '）');

const fit = resolveTable(['--fit=data/display.tsv'], { baseDir: HERE });
const ft = readTable(fit);
const fs2 = shapeOf(fit);
ok(basename(fit) === 'display.tsv' && ft.header.length === fs2.cols && ft.rowsN === fs2.rowsN && fs2.ragged === 0,
  '--fit 别名读到 data/display：列 ' + ft.header.length + '（自数 ' + fs2.cols + '）‖ 行 ' + ft.rowsN + '（自数 ' + fs2.rowsN + '）‖ 不齐行 ' + fs2.ragged);

/* 4. 缺表：报错并列出试过的路径，不许退回旧表 */
throws(function () { resolveTable(['--table=__nope__.tsv'], { baseDir: HERE }); }, /找不到输入表/, '缺表必须抛错（不静默退回）');

/* 5. 读/写 roundtrip + 备份 + 原子写 */
const td = mkdtempSync(join(tmpdir(), 'epirus-maptable-'));
const p = join(td, 'tiny.tsv');
writeFileSync(p, 'id\tpath\nA\ta.js\nB\tb.js\n', 'utf8');
const t1 = readTable(p);
ok(t1.rowsN === 2 && t1.ix.id === 0 && t1.ix.path === 1, '小表读入 2 行 / 列索引正确');
t1.rows[0][1] = 'a2.js';
const w = writeTable(p, t1, { backupTool: 'selftest' });
ok(!!w.backup && existsSync(w.backup), '写表生成备份 ' + (w.backup ? basename(w.backup) : '（无）'));
const t2 = readTable(p);
ok(t2.rows[0][1] === 'a2.js' && t2.sha !== t1.sha, 'roundtrip 值已更新且 sha 变化');

/* 6. 列宽不符：拒写，原文件不变 */
const before = readFileSync(p, 'utf8');
const bad = { header: ['id', 'path'], rows: [['A', 'a.js'], ['B', 'b.js', 'EXTRA']] };
throws(function () { writeTable(p, bad, { backup: false }); }, /列/, '列宽不符必须拒写');
ok(readFileSync(p, 'utf8') === before, '拒写后原文件逐字不变');

/* 7. 完整性守卫 */
throws(function () { assertFullTable(t2, { minRows: 999 }); }, /只有 2 行/, 'assertFullTable 拦半成品');
ok(assertFullTable(t2, { minRows: 999, allowPartial: true }) === true, 'allowPartial 显式放行');
throws(function () { assertColumns(t2, ['id', 'missing']); }, /缺列/, 'assertColumns 拦缺列');
ok(tableStamp(t2).indexOf('rows=2') >= 0 && tableStamp(t2).indexOf('sha=') >= 0, 'tableStamp 含 rows/sha');

rmSync(td, { recursive: true, force: true });
console.log('\n' + (fail ? '❌ FAIL ' + fail + ' / PASS ' + pass : '✅ map-table selftest：' + pass + '/' + pass + ' PASS'));
process.exit(fail ? 1 : 0);
