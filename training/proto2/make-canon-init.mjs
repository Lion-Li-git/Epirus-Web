#!/usr/bin/env node
/* make-canon-init.mjs —— 规范形状（`v:92 / obs6 / modeBias / hid2=64`，19,681 参数）的**随机起点**产出器。
 *
 * 为什么要有这台（12-16 夜班 §三十四 交接②，12-17 白班在 scratch 里做出来，12-18 夜班提进 `training/`）：
 *   现役池全部落在"奖励高地"签名上，同血统再练只能造出近重复（METHODOLOGY §159）。要新血统就得从
 *   **随机起点**开新根 —— 而 `EpirusPolicy.makePolicy` 是退役 v7 线的 5,689 参数，`arch2.make(L, rng, scale)`
 *   只是库函数；没有入口就意味着"造新根"只在写过它的那台机器上成立。
 *   在册第一个用它的根 = `CANON-RAND-s2`（`champion-map/data/page/lineage.tsv` 里 `root`），`T8` 线由它蒸馏而来。
 *
 * 用法（两个都是必填，缺一个响亮 exit 2 —— 种子就是这枚的身份，不许有"顺手默认"）：
 *   node training/proto2/make-canon-init.mjs --out=scratch/arms/CANON-RAND-s9.bak --seed=1001 [--force]
 *
 * ⚠ 形状面（`cfg`）与 `training/README.md` 的规范主线口径绑定：**改这里 = 换考卷**（METHODOLOGY §8 新尺新列族），
 *   要改先登记进 README 的产线表，不要悄悄换个形状出来当"新血统"。
 */
import { writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, basename, resolve } from 'node:path';
import { sandbox, rejectUnknownFlags } from '../../tools/audit-lib.mjs';
import { install, layout, make, paramCount } from './arch2.mjs';
import { widOfArr } from '../../champion-map/pack-id.mjs';

rejectUnknownFlags(process.argv.slice(2), ['out', 'seed', 'force'], 'make-canon-init');
const arg = (k) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : ''; };
const OUT = arg('out');
const SEEDRAW = arg('seed');
if (!OUT) { console.error('⛔ 必须给 --out=<产物.bak>（无默认落点 = 不许把根悄悄写进别人的目录）'); process.exit(2); }
if (!/^\d+$/.test(SEEDRAW)) { console.error('⛔ --seed= 必须是整数（种子是这枚的身份，不给就不做）'); process.exit(2); }
const SEED = Number(SEEDRAW);
if (existsSync(OUT) && !process.argv.includes('--force')) {
  console.error('⛔ ' + OUT + ' 已存在（' + statSync(OUT).size + ' 字节）⇒ 覆盖请显式加 --force（AGENTS §24：在册/在盘产物不当可覆写文件）');
  process.exit(2);
}
const ARM = basename(OUT).replace(/\.bak$/, '');

let s = SEED >>> 0 || 1;
const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

const W = sandbox();
const cfg = {
  mutMode: 'seg',
  seatH: 16,
  actH: 12,
  hid: 32,
  hid2: 64,
  input: 'obs6',
  inter: 0,
  tinter: 0,
  keyHead: 0,
  gen: 3,
  keySplit: 1,
  modeBias: 1,
  modeKeys: ['standard', 'multi', 'multi4', 'long', '2:long'],
  seqOutV2: 1,
  bagFix: 1,
};
const L = layout(Object.assign({}, cfg, { skills: W.EpirusRules.skills.length }));
install(W, cfg);
const P = W.EpirusPolicy;
const vec = make(L, rnd);
if (vec.length !== paramCount(L) || vec.length !== 19681) {
  console.error('⛔ 形状不是规范主线：params=' + vec.length + '（paramCount=' + paramCount(L) + '，期望 19681）⇒ 别拿这枚当冷启动根');
  process.exit(2);
}
const packed = P.pack(vec);
mkdirSync(dirname(resolve(OUT)), { recursive: true });
writeFileSync(OUT,
  'window.EPIRUS_CHAMPION_3P_META = ' + JSON.stringify({
    ts: new Date().toISOString(),
    arm: ARM,
    seed: SEED,
    note: 'canonical obs6+modeBias+hid2=64+seqOutV2+bagFix random coldstart init',
  }) + ';\n' +
  'window.EPIRUS_CHAMPION_3P = ' + JSON.stringify(packed) + ';\n',
  'utf8');
console.log('✔ 冷启动根 ' + OUT + '  v=' + packed.v + '  arch=' + packed.arch + '  params=' + packed.a.length
  + '  dims=' + JSON.stringify(packed.dims) + '  seed=' + SEED + '  wid=' + widOfArr(packed.a));
