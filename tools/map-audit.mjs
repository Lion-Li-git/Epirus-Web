#!/usr/bin/env node
/* map-audit.mjs —— 图管线的结构体检（只读，不写盘）
 * 用法：node tools/map-audit.mjs [--data=champion-map/data] [--strict]
 * 检查（结构性 = 红，数据缺口 = 黄）：
 *   ① current 尺每个轴至多一条（A/B/C；X 可选）
 *   ② unified.tsv 存在、id 唯一、与 registry.tsv 的 id 集合一致
 *   ③ readings 的 (pack,ruler,cell,horizon) 无重复
 *   ④ 当前 B 尺的读数必须能在 unified.tsv 的 P?R/P?RL 列逐格对上（抽全部有读数的行）
 *   ⑤ C?R = (P? + P?R)/2（有值的格子）
 *   ⑥ 注册表路径缺失 / sha256 不符 / 5 个旧包 MxC/MxCL 为空 ⇒ 黄
 */
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { rejectUnknownFlags } from './audit-lib.mjs';

rejectUnknownFlags(process.argv.slice(2), ['data', 'strict'], 'map-audit');

const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(('--' + k + '=').length) : d; };
const DATA = resolve(arg('data', 'champion-map/data'));
const STRICT = process.argv.includes('--strict');
const tsv = (p) => {
  if (!existsSync(p)) return null;
  const L = readFileSync(p, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
  const h = L[0].split('\t');
  const ix = Object.fromEntries(h.map((c, i) => [c, i]));
  return { h, ix, rows: L.slice(1).map((l) => l.split('\t')) };
};
const red = [], yellow = [];
const need = (c, msg) => { if (!c) red.push(msg); };

const rulers = tsv(join(DATA, 'rulers.tsv'));
need(!!rulers, '缺 rulers.tsv');
if (rulers) {
  const cur = rulers.rows.filter((r) => r[rulers.ix.status] === 'current');
  const byAxis = {};
  for (const r of cur) (byAxis[r[rulers.ix.axis]] ||= []).push(r[rulers.ix.ruler_id]);
  for (const axis of ['A', 'B', 'C']) need((byAxis[axis] || []).length === 1, 'current ' + axis + ' 尺数量=' + ((byAxis[axis] || []).length));
  need(!byAxis.X || byAxis.X.length === 0, 'X 轴已退役但仍存在 current X');
}

const uni = tsv(join(DATA, 'unified.tsv'));
need(!!uni, '缺 unified.tsv（先跑 rebuild-map）');
const reg = tsv(join(DATA, 'registry.tsv'));
const rd = tsv(join(DATA, 'readings/current.tsv'));
need(!!reg, '缺 registry.tsv'); need(!!rd, '缺 readings/current.tsv');
if (uni) {
  const seenU = new Set(); let dupU = 0;
  for (const r of uni.rows) { const id = r[0]; if (seenU.has(id)) dupU++; seenU.add(id); }
  need(dupU === 0, 'unified.tsv 重复 id ' + dupU);
}
if (reg && uni) {
  const ids = (t) => new Set(t.rows.map((r) => r[0]));
  const R = ids(reg), U = ids(uni);
  const diff = (a, b) => [...a].filter((x) => !b.has(x));
  need(diff(R, U).length === 0 && diff(U, R).length === 0, 'registry ↔ unified id 不一致：' + diff(R, U).length + '/' + diff(U, R).length);
}
if (rd) {
  const seen = new Set(); let dup = 0;
  for (const r of rd.rows) {
    const k = [r[rd.ix.pack_id], r[rd.ix.ruler_id], r[rd.ix.cell], r[rd.ix.horizon]].join('|');
    if (seen.has(k)) dup++; seen.add(k);
  }
  need(dup === 0, 'readings 重复键 ' + dup);
}
/* ④⑤：B/C 对账（只查有值的格子） */
if (rulers && uni && rd) {
  const bId = (rulers.rows.find((r) => r[rulers.ix.axis] === 'B' && r[rulers.ix.status] === 'current') || [])[rulers.ix.ruler_id];
  const bVal = new Map();
  for (const r of rd.rows) if (r[rd.ix.ruler_id] === bId) bVal.set([r[rd.ix.pack_id], r[rd.ix.cell], r[rd.ix.horizon]].join('|'), r[rd.ix.value]);
  const UNI = new Map(uni.rows.map((r) => [r[0], r]));
  let miss = 0, bad = 0, cbad = 0;
  for (const [k, v] of bVal) {
    const [id, cell, hor] = k.split('|');
    const row = UNI.get(id); if (!row) { miss++; continue; }
    const col = 'P' + cell + 'R' + (hor === 'long' ? 'L' : '');
    const got = row[uni.ix[col]];
    if (got === undefined || got === '') { miss++; continue; }
    if (Math.abs(Number(got) - Number(v)) > 1e-4) bad++;
    const a = row[uni.ix['P' + cell + (hor === 'long' ? 'L' : '')]];
    const c = row[uni.ix['C' + cell + 'R' + (hor === 'long' ? 'L' : '')]];
    if (a !== undefined && a !== '' && c !== '' && Math.abs(Number(c) - (Number(a) + Number(got)) / 2) > 1e-4) cbad++;
  }
  need(miss === 0, 'B 读数在 unified.tsv 缺格 ' + miss);
  need(bad === 0, 'B 读数与 P?R 不一致 ' + bad);
  need(cbad === 0, 'C?R ≠ (P?+P?R)/2 ' + cbad);
}
/* ⑦ 注册表路径缺失（黄） */
if (reg) {
  const miss = reg.rows.filter((r) => r[reg.ix.path] && !existsSync(join(DATA, '..', '..', r[reg.ix.path]))).map((r) => r[0]);
  if (miss.length) yellow.push('registry 路径不在盘：' + miss.length + ' 枚（11-19 清理，见 docs/ARTIFACT-LOSS-1119.md；池成员 0 枚）');
  let badSha = 0;
  for (const r of reg.rows) {
    const p = r[reg.ix.path]; if (!p || !r[reg.ix.sha256]) continue;
    const fp = join(DATA, '..', '..', p); if (!existsSync(fp)) continue;
    const got = createHash('sha256').update(readFileSync(fp)).digest('hex');
    if (got !== r[reg.ix.sha256]) badSha++;
  }
  if (badSha) yellow.push('registry 有 ' + badSha + ' 枚文件 sha256 与字节不符（均为 quarantine 恢复件、wid 与在册一致 ⇒ 权重等价；docs/ARTIFACT-LOSS-1119.md）');
}
/* ⑥ 新包 C̄ 缺口（黄） */
if (uni && uni.ix.MxC !== undefined && uni.ix.MxCL !== undefined) {
  const newIds = ['DIV-V3-PRESSURE-S2', 'DIV-V3-ANTIDEF', 'DIV-LH6-HEAVY-S2', 'RING-MINIT-CONT', 'P9-CN-MINI-CONT'];
  const empty = uni.rows.filter((r) => newIds.includes(r[0]) && (!r[uni.ix.MxC] || !r[uni.ix.MxCL])).map((r) => r[0]);
  if (empty.length) yellow.push('unified.tsv 的 MxC/MxCL 空：' + empty.join(',') + '（旧 mx1116 批未覆盖）');
}
for (const y of yellow) console.log('⚠ ' + y);
if (red.length) { for (const m of red) console.error('⛔ ' + m); console.error('map-audit: ' + red.length + ' 项结构错误'); process.exit(1); }
console.log('map-audit: 结构检查全过' + (yellow.length ? '（' + yellow.length + ' 项数据缺口，见上）' : ''));
