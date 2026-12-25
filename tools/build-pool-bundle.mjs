#!/usr/bin/env node
/* build-pool-bundle.mjs —— 把池真源表派生成**浏览器读得动的那一份**（§E590 · 契约见 `docs/POOL-CONTRACT.md`）
 *
 * 为什么是内嵌 bundle 而不是运行时取包：游戏是**双击 index.html** 跑的（`server/train-server.mjs:3` 的注释原话），
 *   页面在 `file://` 上 ⇒ Chrome 不让 fetch 本地文件，而训练服务器不 serve 静态目录。
 *   ⇒ "运行时按 path 取包"在真实入口下不成立（我一开始选的就是这条错路，写在契约 §1）。
 *
 * 三条不可省的规矩：
 *   ① **每条成员重新算一遍 wid** 并与表里的 `wid` 相等 ⇒ 不等就 exit 2。
 *      这是防"名字对、包不对"：表与 bundle 是两次读盘，中间包被人换过（§E589 那 301 份拷贝）就会被这里逮住。
 *   ② **空表不许静默出货**：成员 0 枚 ⇒ exit 2（要显式 `--allow-empty` 才写空池 ⇒ 页面会走"池未生效"的降级）。
 *   ③ 输出文件头写明"由谁生成，不要手改"，与 `server/train-server.mjs` 的 `writeBundle` 同一句话风格。
 *
 * 用法：node tools/build-pool-bundle.mjs [--out=js/bundled-champion-pool.js] [--allow-empty] [--dry]
 */
import { readFileSync, writeFileSync, existsSync, statSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { braceObj, widOfArr } from '../champion-map/pack-id.mjs';
import { rejectUnknownFlags } from './audit-lib.mjs';
/* v1.7.69：仓规「不认识的 `--` 参数必须**响亮失败**」—— 本工具此前没有消毒层，拼错的旗标被**静默忽略**
 *   （正是「静默忽略 = 假读数」那条规矩要防的事；`gate-sentinel` 一族一直在报告这个缺口）。 */
/* v1.7.69：只在**本文件是入口**时校验 —— 量具既可能被当 CLI 跑，也可能被别的门 `import` 当模块用；
 *   后者时 `process.argv` 是**调用方**的 argv（例如 gate runner 的 `--part=`），无条件校验会把整轮门禁打红。 */
if (process.argv[1] && process.argv[1].endsWith("build-pool-bundle.mjs")) {
  rejectUnknownFlags(process.argv.slice(2), ['allow-empty', 'dry', 'global', 'key', 'out', 'srcKey', 'table', 'split', 'manifest', 'packdir', 'ver', 'prune'], "build-pool-bundle");
}

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const arg = (k, d) => { const a = process.argv.find(x => x.indexOf('--' + k + '=') === 0); return a ? a.slice(('--' + k + '=').length) : d; };
/* §E599（2P 池 · 用户 10-12「2p 每次只要一个对手就行了，池子不需要很大」）：
 *   加 `--table=` 与 `--key=` ⇒ 同一个构建器能出**第二份池**（2P），产物 `js/bundled-champion-pool-2p.js`。
 *   ⚠ **2026-11-13 用户裁定「2p 直接切到统一池」：2P 那份 bundle 退役删除**（页面两桌读同一份主池），
 *   这条参数化能力保留给将来的多池需求，别再拿它重建 2P bundle（旧 v7 名册 = champion-map/pool-members-2p.tsv，
 *   现在只任 2P 训练对手名册，由 `EPIRUS_POOL_OPPS_TABLE` 消费，不进页面）。
 *   为什么必须参数化而不是抄一份：本仓为"同一条口径抄两遍"栽过多次（本文件头 ①②③ 三条都是那次教训）。
 *   ⚠ 2P 包的外壳是 `EPIRUS_CHAMPION`（3P 池成员是 `EPIRUS_CHAMPION_3P`）⇒ `--key=` 不是装饰，
 *     传错会**响亮**红在"解不出权重数组"上，不会静默出空池。 */
const absPath = p => (p.indexOf(':') >= 0 || p[0] === '/' || /^[A-Za-z]:[\/\\]/.test(p)) ? p : join(ROOT, p);
const MAP = absPath(arg('table', 'champion-map/data/page/pool-members.tsv'));
const KEY = arg('key', 'EPIRUS_CHAMPION_3P');
/* 2026-10-21（用户裁定 A · 2P 软档掺多人包）：成员文件的**外壳键**可以与被嵌入的全局名不同 ——
 *   2P 池里掺进来的成员是 3P 训练出来的包（外壳 `EPIRUS_CHAMPION_3P`），而页面只读 bundle 里的 `pack`（与外壳无关）。
 *   `--srcKey=` 只决定"从成员文件里抽哪一段权重"，**不复制文件** ⇒ 同一粒权重只有一处真身
 *   （D191 的血证：多存一份就多一个别名，"N 枚候选"会虚高）。默认 = `--key` ⇒ 旧调用逐字不变。 */
const SRCKEY = arg('srcKey', KEY);
/* ⚠ 全局名也必须参数化 —— §E599 的血证：第一版这里硬编码 `EPIRUS_CHAMPION_POOL`，
 *   于是 2P 池 bundle 写的是 **3P 那个全局**，按 `index.html` 的加载顺序它把 3P 池（27 枚）**顶成了 7 枚 2P 包**，
 *   而页面侧 `EPIRUS_CHAMPION_POOL_2P` 根本不存在 ⇒ 5 人桌静默用错池、2P 池不生效。
 *   抓到它的是**真页面**（`tools/battle-test.mjs` 的 `[对手AI=…]` 标签），不是 code review。 */
const GLOBAL = arg('global', 'EPIRUS_CHAMPION_POOL');
const OUT = arg('out', 'js/bundled-champion-pool.js');
/* 2026-11-22：懒加载分片（页面只抽 N−1 枚，却要下 9.6MB 全表）。
 *   --split = 同时产出 `js/pool-manifest.js`（只含 id/wid/tier/file）与 `js/pool-packs/<id>.js`
 *   （每枚一份权重）；单文件 bundle 仍照写，供 tools/gates/file:// 的整表路径与回退使用。
 *   Pages 构建时跑 --split 生成分片；本地 file:// 若没有分片，pool-loader 会回退到单文件 bundle。 */
const SPLIT = process.argv.includes('--split');
const MANIFEST = arg('manifest', 'js/pool-manifest.js');
const PACKDIR = arg('packdir', 'js/pool-packs');
const VER = arg('ver', 'p1122c');

/* `--ver` 必须等于 `index.html` 里 `pool-manifest.js?v=` 的缓存戳（2026-12-04 审计补）。
 * 这三处（工具缺省 / index.html / pages.yml 的 --ver=）曾各写一个值：p1122c / p1128a / p1127a。
 * `?v=` 是清单的缓存戳：清单内容变了而它不变 ⇒ 浏览器拿旧清单（id/wid 与新分片对不上 ⇒ loader 响亮回退整表）。
 * 显式传了 `--ver` 才判（本地随手重烘用缺省值，不该被 index.html 绑住）。 */
if (SPLIT && process.argv.some((x) => x.indexOf('--ver=') === 0) && existsSync('index.html')) {
  const mVer = /pool-manifest\.js\?v=([0-9A-Za-z]+)/.exec(readFileSync('index.html', 'utf8'));
  if (!mVer) { console.error('⛔ index.html 里找不到 `pool-manifest.js?v=<戳>`（清单的缓存戳被删了？）'); process.exit(2); }
  if (mVer[1] !== VER) {
    console.error('⛔ 清单缓存戳必须一致：--ver=' + VER + ' ≠ index.html 的 ?v=' + mVer[1] +
      '\n   清单内容变了而 ?v= 不变 ⇒ 浏览器会拿旧清单（wid 与新分片对不上 ⇒ loader 回退整表）。' +
      '\n   把 index.html 的 ?v= 与 .github/workflows/pages.yml 的 --ver= 改成同一个值。');
    process.exit(2);
  }
}

if (!existsSync(MAP)) { console.error('⛔ 真源表不在：' + MAP + '（先用 tools/pool-add.mjs 加成员）'); process.exit(2); }
const L = readFileSync(MAP, 'utf8').replace(/\r/g, '').replace(/\n+$/, '').split('\n');
const h = Object.fromEntries(L[0].split('\t').map((x, i) => [x, i]));
for (const c of ['id', 'wid', 'path', 'tier', 'invited', 'promoteVerdict', 'seatKill']) {
  if (h[c] === undefined) { console.error('⛔ 真源表缺列 ' + c); process.exit(2); }
}
const rows = L.slice(1).map(l => l.split('\t')).filter(r => r.length > h.tier);
if (!rows.length && !process.argv.includes('--allow-empty')) {
  console.error('⛔ 池里 0 枚成员 ⇒ 不出货（空 bundle 会让页面静默退回单包，那是"看起来正常"的坏）。要真空池加 --allow-empty');
  process.exit(2);
}

const members = [];
let bytes = 0;
for (const r of rows) {
  const rel = r[h.path], abs = join(ROOT, rel);
  if (!existsSync(abs)) { console.error('⛔ 成员 ' + r[h.id] + ' 的包文件不在盘上：' + rel); process.exit(2); }
  const txt = readFileSync(abs, 'utf8');
  /* 取权重数组：`.bak`/`.js` 外壳里那一个赋值（`packArr` 的坑注释解释了为什么不能裸 indexOf 名字） */
  /* 混装表（2P 原生 + 跨人数邀请）里成员的外壳键不统一 ⇒ 按 [srcKey, key] 依次试；
   *   `EPIRUS_CHAMPION` 是 `EPIRUS_CHAMPION_3P` 的前缀，但后面那个 `^\s*=` 检查会把 `_3P`/`_META` 挡掉。 */
  const KEYX = [SRCKEY, KEY].filter(function (x, i, a) { return a.indexOf(x) === i; });
  let o = null;
  for (let ki = 0; ki < KEYX.length && !o; ki++) {
    const kx = KEYX[ki];
    for (let k = txt.indexOf(kx); k >= 0; k = txt.indexOf(kx, k + 1)) {
      if (!/^\s*=/.test(txt.slice(k + kx.length, k + kx.length + 4))) continue;
      const c = braceObj(txt, k); if (c && Array.isArray(c.a)) { o = c; break; }
    }
  }
  if (!o) { console.error('⛔ ' + rel + ' 解不出权重数组（试过 ' + KEYX.join(' / ') + '）⇒ 这一枚不许进池（缺行 ≠ 相等）'); process.exit(2); }
  const w = widOfArr(o.a);
  if (w !== r[h.wid]) { console.error('⛔ 名字对、包不对：' + r[h.id] + ' 表里 wid=' + r[h.wid] + ' 而文件算出 ' + w + '（' + rel + '）'); process.exit(2); }
  members.push({
    id: r[h.id], wid: w, tier: r[h.tier], invited: r[h.invited] === '1',
    promoteVerdict: r[h.promoteVerdict], seatKill: Number(r[h.seatKill]),
    pack: o,
  });
  bytes += statSync(abs).size;
}
const byTier = {};
for (const m of members) byTier[m.tier] = (byTier[m.tier] || 0) + 1;

/* ===== 懒加载分片（--split）===== */
let splitInfo = null;
if (SPLIT) {
  const safeFile = (id) => String(id).replace(/[^A-Za-z0-9._-]/g, '_') + '.js';
  const manMembers = members.map((m) => ({
    id: m.id, wid: m.wid, tier: m.tier, invited: m.invited,
    promoteVerdict: m.promoteVerdict, seatKill: m.seatKill, file: safeFile(m.id),
  }));
  const man = { built: new Date().toString(), lazy: true, ver: VER, members: manMembers };
  const manHead = '/* Epirus 冠军池清单（懒加载）：由 tools/build-pool-bundle.mjs --split 生成（真源 ' +
    arg('table', 'champion-map/data/page/pool-members.tsv') + '）。不要手改。\n' +
    ' * 这里只有 id/wid/tier/file，没有权重；权重在各 js/pool-packs/<id>.js 里，由 js/pool-loader.js 按本局抽到的席位加载。\n' +
    ' * 本地 file:// 若没有分片文件，loader 会回退到 js/bundled-champion-pool.js 整表。\n' +
    ' * 成员 ' + manMembers.length + ' 枚 ' + JSON.stringify(byTier) + ' ‖ 生成于 ' + new Date().toString() + ' */\n';
  const manBody = manHead + '(function (global) {\n  \'use strict\';\n  global.' + GLOBAL + ' = ' +
    JSON.stringify(man) + ';\n})(typeof window !== \'undefined\' ? window : globalThis);\n';
  /* 注册表名不要改成 EPIRUS_ 前缀：training/knobs.mjs 会把任何 EPIRUS_* 字面量扫进 TRAINING-KNOBS.md（2026-11-22 CI 红）。 */
  const packBodies = members.map((m) => {
    const file = safeFile(m.id);
    return { file, body: '/* Epirus 冠军池分片：' + m.id + '（wid ' + m.wid + '）由 tools/build-pool-bundle.mjs --split 生成。不要手改。 */\n' +
      '(function (global) {\n  \'use strict\';\n  var R = global.EpirusPoolPacks = global.EpirusPoolPacks || {};\n  R[' +
      JSON.stringify(m.id) + '] = ' + JSON.stringify(m.pack) + ';\n})(typeof window !== \'undefined\' ? window : globalThis);\n' };
  });
  let packBytes = 0;
  for (const p of packBodies) packBytes += p.body.length;
  splitInfo = { manBody, packBodies, packBytes };
  if (!process.argv.includes('--dry')) {
    const pd = join(ROOT, PACKDIR);
    mkdirSync(pd, { recursive: true });
    const keepFiles = new Set(packBodies.map((p) => p.file));
    const staleFiles = readdirSync(pd).filter((f) => f.endsWith('.js') && !keepFiles.has(f));
    if (staleFiles.length) {
      if (process.argv.includes('--prune')) {
        for (const sf of staleFiles) unlinkSync(join(pd, sf));
        console.log('   🧹 --prune 已清理过期构建分片 ' + staleFiles.length + ' 个');
      } else {
        console.log('   ⚠ ' + PACKDIR + '/ 中存在 ' + staleFiles.length + ' 个过期分片（加 --prune 可自动清理）');
      }
    }
    writeFileSync(join(ROOT, MANIFEST), manBody);
    for (const p of packBodies) writeFileSync(join(pd, p.file), p.body);
  }
}

const body = '/* Epirus 冠军池：由 tools/build-pool-bundle.mjs 生成（真源 ' + arg('table', 'champion-map/data/page/pool-members.tsv') + '）。不要手改。\n' +
  ' * 成员 ' + members.length + ' 枚 ' + JSON.stringify(byTier) + ' ‖ 源文件合计 ' + (bytes / 1024).toFixed(0) + ' KB ‖ 生成于 ' + new Date().toString() + '\n' +
  ' * 契约（装配语义 / 抽签 / 降级）见 docs/POOL-CONTRACT.md —— 本页与量具、门禁 D234 必须逐字对齐那份契约。 */\n' +
  '(function (global) {\n  \'use strict\';\n' +
  '  global.' + GLOBAL + ' = ' + JSON.stringify({ built: new Date().toString(), members: members }) + ';\n' +
  '})(typeof window !== \'undefined\' ? window : globalThis);\n';

console.log('== 生成池 bundle ==');
if (SRCKEY !== KEY) console.log('   外壳键 = ' + SRCKEY + '（嵌入全局 = ' + GLOBAL + '，输出键 = ' + KEY + '）');
console.log('   成员 ' + members.length + ' 枚：' + JSON.stringify(byTier) + ' ‖ 每枚 wid 已逐条重算并核对 ✅');
for (const m of members) {
  console.log('   · ' + (m.id + '              ').slice(0, 15) + m.tier + ' · 体检 ' + m.promoteVerdict +
    ' · 人席否决 ' + (m.seatKill < 0 ? '没量过' : m.seatKill + ' 格') + (m.invited ? ' · 点名' : '') + ' · wid=' + m.wid.slice(0, 8));
}
const 不足 = Object.keys(byTier).filter(t => byTier[t] < 4);
if (不足.length) console.log('   ⚠ 这些档成员数 < 4 席 ⇒ 抽签必然出现重复（用户裁定②允许部分重复），组成里会出现同枚：' + 不足.join(' ‖ '));
/* 契约 §3.7：`== 4` 时"洗牌取前 4"= 全员上场 ⇒ **抽签不产生阵容变化**，只有席位排列在变。
 *   这一档看着"池在工作"（没有降级、没有全同），实际玩家每场遇到的是同一批包 —— 所以必须说出来。 */
const 刚好 = Object.keys(byTier).filter(t => byTier[t] === 4);
if (刚好.length) console.log('   ⚠ 这些档成员数 **正好等于 4 席** ⇒ 每枚每场都上场、阵容不会变（只有席位在换）：' + 刚好.join(' ‖ ') +
  ' ⇒ 要阵容多样性得补到 ≥5 枚（见 docs/POOL-CONTRACT.md §3.7）');
if (splitInfo) {
  console.log('   --split 清单：' + MANIFEST + '（' + (splitInfo.manBody.length / 1024).toFixed(1) + ' KB）');
  console.log('   --split 分片：' + PACKDIR + '/（' + splitInfo.packBodies.length + ' 个，合计 ' +
    (splitInfo.packBytes / 1024).toFixed(0) + ' KB）');
}
if (process.argv.includes('--dry')) {
  console.log('（--dry：没写文件）将写 ' + OUT + '，' + (body.length / 1024).toFixed(0) + ' KB' +
    (splitInfo ? '；分片清单 + ' + splitInfo.packBodies.length + ' 个分片' : ''));
  process.exit(0);
}
writeFileSync(join(ROOT, OUT), body);
console.log('✔ 已写 ' + OUT + '（' + (body.length / 1024).toFixed(0) + ' KB）');
if (splitInfo) console.log('✔ 已写 ' + MANIFEST + ' 与 ' + PACKDIR + '/');
console.log('   下一步：分片模式把清单与 loader 挂进 index.html；单文件 bundle 留给 tools/gates/file:// 回退。跑 `node tools/probe-pool.mjs` 对账。');