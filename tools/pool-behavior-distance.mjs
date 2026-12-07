#!/usr/bin/env node
/* pool-behavior-distance.mjs —— 现役池两两之间的"出手分布距离"（12-08 夜班，回答用户「哪些包的行为方式很接近」）
 *
 * 口径（必须点名，否则又是一把没条款的尺）：
 *   · 向量 = `champion-map/data/skill-report/<id>.json` 的 `stage1.closure[键].uses`（**30 格并集里各键的出手次数**），
 *     原始计数直接交给 `tools/switch-lib.mjs` 的 `jsDiv` 归一化 ⇒ 量的是"这枚包在场上打什么"，不是"打赢没有"。
 *   · 距离 = **Jensen–Shannon 散度**（log2 基，0 = 分布同形，上限 1）。⚠ 实现只有一份：`jsDiv`（本工具不抄第二份，AGENTS §4）。
 *     为什么不是余弦：余弦对"总量差很多但形状一样"不敏感，而这里要的正是形状相似度。
 *   · ⚠ 它是**行为面**的相似，不等于胜率相似，也**不等于"该退哪一枚"**——退人仍按 D-39/D-49 的三本账 + 手工闭环账 + 血统账算。
 *   · ⚠ 分母：出手总数 <100 的枚，分布本身就是噪声 ⇒ 单独列出来，不参与"最像"的排序。
 *
 * 用法：node tools/pool-behavior-distance.mjs [--pool=champion-map/data/page/pool-members.tsv]
 *                                       [--min-uses=100] [--top=12] [--json=<落盘>] [--csv[=<路径>]]
 *                                       [--candidate=<Stage-1 报告路径|在册 id>]   # 候选对现役的距离 + 池自身最近邻基线
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { jsDiv } from './switch-lib.mjs';

rejectUnknownFlags(process.argv.slice(2), ['pool', 'min-uses', 'top', 'json', 'csv', 'candidate'], 'pool-behavior-distance');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
/** 裸 `--csv` 也要能用：取默认路径；`--csv=<路径>` 取给定路径；两者都没有返回 null。 */
const csvTarget = () => {
  const withVal = process.argv.find((x) => x.startsWith('--csv='));
  if (withVal) return withVal.slice(6);
  return process.argv.includes('--csv') ? 'scratch/behavior-distance.csv' : null;
};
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
  if (!existsSync(f)) { console.error('⛔ 缺 Stage-1 报告：' + m.id + ' ⇒ 不许当"零出手"，先跑 pool-skill-report --stage=1'); process.exit(2); }
  const cl = (JSON.parse(readFileSync(f, 'utf8')).stage1 || {}).closure || {};
  const v = {}; let tot = 0;
  for (const k of Object.keys(cl)) { const u = Number(cl[k].uses) || 0; if (u > 0) { v[k] = u; tot += u; } }
  if (tot === 0) { console.error('⛔ ' + m.id + ' 的 closure 里一次出手都没有 ⇒ 口径不对，拒绝排序'); process.exit(2); }
  vec.set(m.id, { v, tier: m.tier, uses: tot });
  if (tot < MIN_USES) thin.push(m.id + '(' + tot + ')');
}

const ids = [...vec.keys()].filter((id) => vec.get(id).uses >= MIN_USES);
const pairs = [];
for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
  pairs.push({ a: ids[i], b: ids[j], d: jsDiv(vec.get(ids[i]).v, vec.get(ids[j]).v),
    band: vec.get(ids[i]).tier + '+' + vec.get(ids[j]).tier });
}
pairs.sort((x, y) => x.d - y.d);
const top = pairs.slice(0, TOP);
console.log('参与排序 ' + ids.length + ' 枚（出手总数 ≥' + MIN_USES + '）‖ 分母不足单列 ' + thin.length + ' 枚：' + (thin.join(' ') || '无'));
console.log('最像的 ' + top.length + ' 对（JSD，log2 基；0=同形）：');
for (const p of top) console.log('  ' + p.d.toFixed(4) + '  ' + p.a + ' ↔ ' + p.b + '   [' + p.band + ']');
const n2 = pairs.filter((p) => p.d < 0.02).length, n5 = pairs.filter((p) => p.d < 0.05).length;
console.log('阈值账：JSD<0.02 共 ' + n2 + ' 对 ‖ <0.05 共 ' + n5 + ' 对 ‖ 全对数 ' + pairs.length);
/* `--candidate=<Stage-1 报告路径|在册 id>`：入池前问一句"这枚进来是不是又买了一份同形"。
 *   ⚠ 阈值不拍脑袋：判据是**现役池自己的最近邻分布**（P10/中位/P90）与"池内最像的一对"，
 *      而不是我此刻定的一个数；本工具只出距离与对照，**不判退人**（退人按 D-39/D-49 三本账 + 手工闭环账）。 */
const CAND = arg('candidate', '');
if (CAND) {
  const cpath = CAND.endsWith('.json') ? resolve(CAND) : join(REPORTS, CAND + '.json');
  if (!existsSync(cpath)) { console.error('⛔ 读不到候选的 Stage-1 报告：' + cpath + ' ⇒ 先跑 pool-skill-report --candidate=<包> --stage=1'); process.exit(2); }
  const cj = JSON.parse(readFileSync(cpath, 'utf8'));
  const cid = cj.id || cpath.replace(/\.json$/, '').replace(/^.*[\\/]/, '');
  const ccl = ((cj.stage1 || {}).closure) || {};
  const cv = {}; let ctot = 0;
  for (const k of Object.keys(ccl)) { const u = Number(ccl[k].uses) || 0; if (u > 0) { cv[k] = u; ctot += u; } }
  if (ctot === 0) { console.error('⛔ 候选 ' + cid + ' 的 closure 一次出手都没有 ⇒ 口径不对，拒绝排序'); process.exit(2); }
  if (ctot < MIN_USES) console.log('  ⚑ 候选 ' + cid + ' 出手总数只有 ' + ctot + '（<' + MIN_USES + '）⇒ 分布本身就是噪声，下面的距离只能当参考');
  const ds = ids.filter((x) => x !== cid).map((x) => ({ id: x, d: jsDiv(cv, vec.get(x).v) })).sort((a, b) => a.d - b.d);
  const nn = ids.filter((x) => x !== cid).map((x) => Math.min(...ids.filter((o) => o !== x).map((o) => jsDiv(vec.get(x).v, vec.get(o).v))));
  const q = (p) => { const s = [...nn].sort((a, b) => a - b); return s[Math.floor(p * (s.length - 1))]; };
  console.log('候选 ' + cid + '（出手 ' + ctot + '）对现役最近的三枚：' + ds.slice(0, 3).map((x) => x.id + ' JSD ' + x.d.toFixed(4)).join(' ‖ '));
  console.log('对照基线（现役各自的"最近邻"分布，分母 ' + ids.length + ' 枚）：P10 ' + q(0.1).toFixed(4) + ' ‖ 中位 ' + q(0.5).toFixed(4) + ' ‖ P90 ' + q(0.9).toFixed(4) + ' ‖ 池内最像的一对 ' + pairs[0].d.toFixed(4));
  console.log(ds[0].d < 0.02
    ? '  ⇒ 落在近重复档（<0.02，比池内最像的一对 ' + pairs[0].d.toFixed(4) + ' 同量级）⇒ 要入就得点名顶掉 ' + ds[0].id
    : '  ⇒ 不落进近重复档（≥0.02）；但"比现役中位最近邻还近"仍算收窄多样性：中位 ' + q(0.5).toFixed(4));
}
if (arg('json', '')) writeFileSync(resolve(arg('json')), JSON.stringify({ caliber: 'stage1.closure[*].uses ‖ jsDiv(log2) ‖ 分母≥' + MIN_USES, thin, pairs: top, count: { lt02: n2, lt05: n5, all: pairs.length } }, null, 1) + '\n');
const csv = csvTarget();
if (csv) {
  writeFileSync(resolve(csv), 'a,b,band,jsd\n' + pairs.map((p) => p.a + ',' + p.b + ',' + p.band + ',' + p.d.toFixed(6)).join('\n') + '\n');
  console.log('全矩阵已落 ' + csv);
}
