#!/usr/bin/env node
/* pool-behavior-distance.mjs —— 现役池两两之间的"出手分布距离"（12-08 夜班，回答用户「哪些包的行为方式很接近」）
 *
 * 口径（必须点名，否则又是一把没条款的尺）：
 *   · 向量 = `champion-map/data/skill-report/<id>.json` 的 `stage1.closure[键].uses`（**30 格并集里各键的出手次数**），
 *     归一化成分布 ⇒ 量的是"这枚包在场上打什么"，不是"打赢没有"。
 *   · 距离 = Jensen–Shannon 散度（0 = 分布同形；log2 基 ⇒ 上限 1）。为什么不是余弦：余弦对"总量差很多但形状一样"不敏感，
 *     而这里要的正是形状相似度；为什么不是逐键差值：键数不等时不可比。
 *   · ⚠ 它是**行为面**的相似，不等于胜率相似，也不等于"该退哪一枚"——退人还是按 D-39/D-49 的三本账算。
 *   · ⚠ 分母：`uses` 总数太小（<100）的枚，分布本身就是噪声 ⇒ 单独列出来，不参与"最像"的排序。
 *
 * 用法：node tools/pool-behavior-distance.mjs [--pool=champion-map/data/page/pool-members.tsv]
 *                                       [--min-uses=100] [--top=12] [--json=<落盘>] [--csv]
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rejectUnknownFlags } from './audit-lib.mjs';

rejectUnknownFlags(process.argv.slice(2), ['pool', 'min-uses', 'top', 'json', 'csv'], 'pool-behavior-distance');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const POOL = arg('pool', 'champion-map/data/page/pool-members.tsv');
const MIN_USES = Number(arg('min-uses', 100));
const TOP = Number(arg('top', 12));
const REPORTS = join(ROOT, 'champion-map', 'data', 'skill-report');

const lines = readFileSync(join(ROOT, POOL), 'utf8').replace(/\r/g, '').split('\n').filter((x) => x.trim());
const ix = Object.fromEntries(lines[0].split('\t').map((c, i) => [c, i]));
if (ix.id === undefined || ix.tier === undefined) { console.error('⛔ 池表缺 id/tier 列'); process.exit(2); }
const members = lines.slice(1).map((l) => { const c = l.split('\t'); return { id: c[ix.id], tier: c[ix.tier] }; });

const vec = new Map();
const thin = [];
for (const m of members) {
  const f = join(REPORTS, m.id + '.json');
  if (!existsSync(f)) { console.error('⛔ 缺 Stage-1 报告：' + m.id + ' ⇒ 不许当"零出手"，先跑 pool-skill-report'); process.exit(2); }
  const cl = (JSON.parse(readFileSync(f, 'utf8')).stage1 || {}).closure || {};
  const v = {}; let tot = 0;
  for (const k of Object.keys(cl)) { const u = Number(cl[k].uses) || 0; if (u > 0) { v[k] = u; tot += u; } }
  if (tot === 0) { console.error('⛔ ' + m.id + ' 的 closure 里一次出手都没有 ⇒ 口径不对，拒绝排序'); process.exit(2); }
  for (const k of Object.keys(v)) v[k] /= tot;
  v.__tier = m.tier; v.__uses = tot;
  vec.set(m.id, v);
  if (tot < MIN_USES) thin.push(m.id + '(' + tot + ')');
}

function jsd(a, b) {
  const ks = new Set([...Object.keys(a), ...Object.keys(b)]);
  let h = 0;
  for (const k of ks) {
    if (k === '__tier' || k === '__uses') continue;
    const pa = a[k] || 0, pb = b[k] || 0, mm = (pa + pb) / 2;
    if (pa > 0 && mm > 0) h += pa * Math.log2(pa / mm);
    if (pb > 0 && mm > 0) h += pb * Math.log2(pb / mm);
  }
  return h / 2;
}
const ids = [...vec.keys()].filter((id) => vec.get(id).__uses >= MIN_USES);
const pairs = [];
for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
  pairs.push({ a: ids[i], b: ids[j], d: jsd(vec.get(ids[i]), vec.get(ids[j])), band: vec.get(ids[i]).__tier + '+' + vec.get(ids[j]).__tier });
}
pairs.sort((x, y) => x.d - y.d);
const top = pairs.slice(0, TOP);
console.log('参与排序 ' + ids.length + ' 枚（出手总数 ≥' + MIN_USES + '）‖ 分母不足单列 ' + thin.length + ' 枚：' + (thin.join(' ') || '无'));
console.log('最像的 ' + top.length + ' 对（JSD，log2 基；0=同形）：');
for (const p of top) console.log('  ' + p.d.toFixed(4) + '  ' + p.a + ' ↔ ' + p.b + '   [' + p.band + ']');
const n2 = pairs.filter((p) => p.d < 0.02).length, n5 = pairs.filter((p) => p.d < 0.05).length;
console.log('阈值账：JSD<0.02 共 ' + n2 + ' 对 ‖ <0.05 共 ' + n5 + ' 对 ‖ 全对数 ' + pairs.length);
if (arg('json', '')) writeFileSync(resolve(arg('json')), JSON.stringify({ caliber: 'stage1.closure[*].uses 归一化 · JSD(log2)', minUses: MIN_USES, thin, pairs: top, count: { lt02: n2, lt05: n5, all: pairs.length } }, null, 1));
if (process.argv.includes('--csv')) {
  writeFileSync(resolve(arg('csv', 'scratch/behavior-distance.csv')), 'a,b,band,jsd\n' + pairs.map((p) => p.a + ',' + p.b + ',' + p.band + ',' + p.d.toFixed(6)).join('\n') + '\n');
  console.log('全矩阵已落 ' + arg('csv', 'scratch/behavior-distance.csv'));
}
