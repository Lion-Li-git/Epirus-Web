#!/usr/bin/env node
/* gate-all.mjs —— 五道门禁一次跑完，只给一行总结论。
 *
 * 为什么要它：本仓的"当前状态"= np + spec + smoke + battle + 演化页自检 **五道在同一棵树上全绿**，
 * 而五条命令要分别手敲、而且 np 一条就 9.5 分钟 —— 于是实际发生的是"只跑了其中一两道，
 * 然后引用全绿的口径"。这里把顺序与判词固定下来，并且明写耗时预算。
 *
 *   node tools/gate-all.mjs          # spec + smoke + battle + map（≈45 秒），不跑 np
 *   node tools/gate-all.mjs --np     # 加跑 np-test（**串行** ≈16 分钟；本机想快就用 tools/gate-par.mjs，全部部分并发 ⇒ 本机秒数只作排序参考，冷/热差 3 倍）= **认证那一遍**（五道全绿才算）
 *   ⚠ 耗时**只在 docs/GATE-SHIFTS.md 那张真源表里维护**（v1.7.67 收拢：此前五个口径在各处打架）
 *   node tools/gate-all.mjs --np --group=meta    # §E335 只跑那一组（np 侧 16 条 ≈ 10 秒）
 *   node tools/gate-all.mjs --np --no-browser    # 本地近似"无浏览器"那一档：np 整轮 + spec
 *   ⚠ **CI 的阻断档不是这个形状**（v1.7.67 更正）：CI 走 `.github/workflows/gates.yml` 的 **16 路 `--part=` 矩阵**
 *     （每部分一台机），`--no-browser` 只是本机想复现"摘掉浏览器那三道"时的近似。
 * ⛔ **默认不跑整轮**（用户 2026-11-06 裁定：「禁止随意跑整轮」）—— 整轮 = `--np` 那一遍（条数现读 `--list-parts --json`；2026-11-13 实数 172）。
 *   只在三种场合跑：① CI（`.github/workflows/gates.yml` 的 `--part` 矩阵，自动）；② 用户点名；
 *   ③ 你改了**注册面本身**（`np-test.mjs` 的 GRP/PARTS、`gate-parts-check`、`gates/_ctx.mjs`）且确实要复核。
 *   其余一律 `--auto` / `--group=` / `--part=` / `--only=`；怎么挑门看 `tools/gates/README.md`（该文件的 §3 是判定表）。
 * 退出码：0 全绿；7 有任意一道红（点名是哪道）。
 * ⚠ 带 `--group=` 的那一遍**不是认证**：np 只跑了分组里的门，总结论行会显式标出来（同 `--only` 的规矩）。
 * ⚠ 带 `--no-browser` 的那遍**也不是"全绿"**：总结论会点名"本轮缺哪几道"。
 *   它存在的理由 = 那三道要在 **CI 里跑**；浏览器三档现在并入 required `gates` 聚合，失败会阻断。
 */
import { spawn } from 'node:child_process';
import { writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'path';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { RANK, classifySurface as cls, auditSurfaceRouting } from './gate-surface.mjs';
import { requireFullGateReason } from './full-gate-guard.mjs';
/* v1.7.69：仓规「不认识的 `--` 参数必须**响亮失败**」—— 本工具此前没有消毒层，拼错的旗标被**静默忽略**
 *   （正是「静默忽略 = 假读数」那条规矩要防的事；`gate-sentinel` 一族一直在报告这个缺口）。 */
/* v1.7.69：只在**本文件是入口**时校验 —— 量具既可能被当 CLI 跑，也可能被别的门 `import` 当模块用；
 *   后者时 `process.argv` 是**调用方**的 argv（例如 gate runner 的 `--part=`），无条件校验会把整轮门禁打红。 */
if (process.argv[1] && process.argv[1].endsWith("gate-all.mjs")) {
  rejectUnknownFlags(process.argv.slice(2), ['auto', 'group', 'hash', 'no-browser', 'np', 'only', 'part', 'plan', 'full-reason'], "gate-all");
}

const ROOT = path.resolve(import.meta.dirname, '..');
const rel = (x) => path.relative(ROOT, x).split(path.sep).join('/');
const ALL_JOBS = [
  { name: 'spec', argv: ['node', 'tools/spec-run.mjs'], want: /通过 (\d+) \/ (\d+)/ },
  { name: 'smoke', argv: ['node', 'tools/smoke.mjs'], want: /SMOKE OK/ },
  { name: 'battle', argv: ['node', 'tools/battle-test.mjs'], want: /BATTLE OK/ },
  /* 演化页四个视图共用同一自检入口；CI 与本机都消费同一结论。 */
  { name: 'map', argv: ['node', 'tools/map-selfcheck.mjs'], want: /MAP SELFCHECK OK/ },
];
/* §E355：`--no-browser` ⇒ 只留能在 ubuntu runner 上稳定判的那两道（spec + np）。
 * §E365：浏览器那一族从两道变三道（加 champion-map 的页内自检）⇒ 判据改成**一张名单**，
 *   不再把名字硬写在两个地方（原来 --no-browser 与分波各写一遍 smoke/battle，加一道就会漏一处）。 */
const BROWSER_GATES = ['smoke', 'battle', 'map'];
const NO_BROWSER = process.argv.includes('--no-browser');
/* `--plan`：只打印 `--auto` 的判据与将跑的那一组，**一条门都不起**（12-16 加）。
 *   理由：`--dump` 是 `champion-map/shot.mjs` 的旗标，11-25（`4dac3adb`）把 map 那道从 shot.mjs 换成
 *   `tools/map-selfcheck.mjs` 时把它的 argv 删了，却把 `'dump'` 留在本文件的白名单里 ⇒
 *   「一个被登记但无人实现的旗标」正是消毒层要防的那类（写了它 ⇒ 以为有别的东西发生）。 */
const PLAN = process.argv.includes('--plan');
if (PLAN && !process.argv.includes('--auto')) { console.error('⛔ --plan 只在配合 --auto 时有意义（没有改动面推断可打印）'); process.exit(2); }
const jobs = NO_BROWSER ? ALL_JOBS.filter(function (j) { return BROWSER_GATES.indexOf(j.name) < 0; }) : ALL_JOBS.slice();
const GRPA0 = (process.argv.find(a => a.startsWith('--group=')) || '').slice(8);
let GRPA = GRPA0;
/* ===== §E341 `--auto`：按"这棵树改了什么"推断该跑哪一组（用户 ⑥「门禁重新规划一下」）=====
 * 三条设计：
 *   ① **保守**：认不出来的路径一律算 engine（= 整轮）⇒ 它只会多跑，不会少跑；
 *   ② 推断出来的是**分组** ⇒ 总结论照样标"不是整轮认证"，`--auto` 不能拿来冒充认证；
 *   ③ 打印每张票的来路（哪个文件被判成哪一组），不然"为什么只跑 15 道"会变成下一次考古。 */
let EXTRA_FUZZ = false;   // 训练面 ⇒ 额外跑 --part=engine-fuzz（见下面的赋值处）
/* 12-16：路由表（`RANK` / `classifySurface`）抽到 `tools/gate-surface.mjs`。理由不是整洁——本文件末尾
 *   是无条件的 spawn + `process.exit`，谁都 import 不动它 ⇒ 那张表过去没有任何东西能复核，
 *   于是 12-15/16 几笔换代把 `champion-map/data/**` 判成 meta（少跑整个 ship 组）一直没人发现。
 *   现在 `auditSurfaceRouting` 现读门源码里的路径字面量，与这张表逐条对账。 */


if (process.argv.includes('--auto')) {
  const changed = new Set();
  /* ⚠ 12-16 实测：`rel()` 走 `path.relative`，它会把目录末尾的 `/` **吃掉**（`docs/x/` → `docs/x`），
   *   于是下面那条"未跟踪目录 ⇒ engine 保守"的判据在 Windows 上**从来没响过**：
   *   新建一个未跟踪目录（每班都会出现的 `docs/research/evidence-*`、以及最要命的 `tools/gates/`）
   *   直接掉进兜底 `meta` = 少跑整组 —— 恰好是 §E341 ① 当初要防的那件事，被一次路径归一化悄悄退回去了。
   *   ⇒ 目录身份必须从**原始 git 行**上判，再自己补回斜杠。 */
  const dirs = new Set();
  /* v2.0.2：`git status --porcelain` 的行有 3 字符状态前缀（` M ` / `?? ` / `R  旧 -> 新`），而
   * `git diff --name-only` **没有**。旧实现把两支喂进同一个 `slice(3)` ⇒ diff 那支每条路径都被砍掉前 3 个字符
   * （实测 `tools/gate-all.mjs` 变成 `ls/gate-all.mjs` ⇒ 分类表里多一条假的 meta 条目）。
   * 之前没炸是因为 status 那支同时给了正确路径、并集里正确的那份赢 —— 但 `changed` 计数与判据打印一直是脏的。
   * 现在按支分别取偏移。 */
  for (const a of [{ cmd: 'status --porcelain', off: 3 }, { cmd: 'diff --name-only HEAD', off: 0 }]) {
    let o = '';
    try {
      const { execSync } = await import('node:child_process');
      o = execSync('git ' + a.cmd, { cwd: ROOT, encoding: 'utf8', maxBuffer: 32 << 20 });
    } catch (e) { console.error('⛔ --auto 认不出改动面（git ' + a.cmd + ' 跑不动：' + e.message.split('\n')[0] + '）⇒ 不猜，请手给 --group= 或整轮'); process.exit(2); }
    for (const line of o.split('\n')) {
      if (!line.trim()) continue;
      let p = line.length > a.off ? line.slice(a.off) : line;
      const ar = p.indexOf(' -> '); if (ar >= 0) p = p.slice(ar + 4);          // R  旧 -> 新
      p = p.trim().replace(/^"|"$/g, '');
      if (!p) continue;
      if (/\/$/.test(p)) dirs.add(rel(p.replace(/\/+$/, '')) + '/');
      else changed.add(rel(p));
    }
  }
  if (!changed.size) { console.log('--auto：工作区干净 ⇒ 无改动可判，按 meta 跑一遍仓库纪律'); GRPA = GRPA || 'meta'; if (PLAN) { console.log('--plan：判据已打印，**一条门都没起**'); process.exit(0); } }
  else {
    /* 12-16（用户点名「auto 本来就该自动跑改动面，判得不一样就把判定修掉」）：
     *   未跟踪的**新目录**（`?? docs/research/evidence-2026-12-16-x/`）此前直接判 engine ⇒ 一个纯证据目录
     *   逼出 11~22 分钟整轮，而每班收工都会出现这种目录。改成就地展开成真实文件名再判组；
     *   展开不出来（空目录 / git 跑不动 / 数量异常）才退回保守的 engine。 */
    /* 未跟踪的新目录：**先就地展开成真实文件名再判组**（用户 12-16：「auto 本来就该按改动面跑，不是整轮」）。
     *   展开不出来（空目录 / git 跑不动 / 数量异常）才按 engine 保守 —— 保守方向仍然是"多跑"。 */
    if (dirs.size) {
      const { execSync } = await import('node:child_process');
      for (const d of dirs) {
        let o = '';
        try { o = execSync('git status --porcelain --untracked-files=all -- "' + d + '"', { cwd: ROOT, encoding: 'utf8', maxBuffer: 32 << 20 }); }
        catch (e) { console.log('  ⚠ 展开 ' + d + ' 失败（' + e.message.split('\n')[0] + '）⇒ 整目录按 engine 保守跑'); continue; }
        const files = [];
        for (const line of o.split('\n')) {
          if (!line.trim()) continue;
          let p = line.length > 3 ? line.slice(3) : line;
          const ar = p.indexOf(' -> '); if (ar >= 0) p = p.slice(ar + 4);
          p = p.trim().replace(/^"|"$/g, '');
          if (p && !/\/$/.test(p)) files.push(rel(p));
        }
        if (!files.length || files.length > 2000) { console.log('  ⚠ ' + d + ' 只展开到 ' + files.length + ' 个文件 ⇒ 不信任，整目录按 engine 保守跑'); continue; }
        changed.delete(d);
        for (const f of files) changed.add(f);
        console.log('  展开未跟踪目录 ' + d + ' → ' + files.length + ' 个文件（按文件名判组）');
      }
    }
    /* 路由表要与门的读取面对账：新门读了一张没登记的表 ⇒ 会"少跑"，当场拒绝而不是悄悄少跑。 */
    const misroute = auditSurfaceRouting({ readFileSync, readdirSync, existsSync, join: path.join, root: ROOT });
    if (misroute.length) {
      console.error('⛔ §E341 路由表落后于门的读取面（下面这些路径被更深的门读，却判成更浅的组 ⇒ --auto 会少跑）：');
      for (const m of misroute.slice(0, 20)) console.error('   ' + m.part + ' [' + m.gate + '] 读 ' + m.path + ' ⇒ 现判 ' + m.got);
      if (misroute.length > 20) console.error('   …另 ' + (misroute.length - 20) + ' 条');
      console.error('   ⇒ 去 tools/gate-surface.mjs 的 classifySurface 补登记（或写进 ROUTING_EXEMPT 并给理由）');
      process.exit(2);
    }
    const by = {};
    for (const p of changed) { const g = cls(p); (by[g] = by[g] || []).push(p); }
    let top = 'meta';
    for (const g of Object.keys(by)) if (RANK[g] > RANK[top]) top = g;
    console.log('--auto 判据（改动 ' + changed.size + ' 个路径）：');
    for (const g of Object.keys(by).sort((x, y) => RANK[y] - RANK[x]))
      console.log('  ' + g.padEnd(7) + by[g].length + ' 个 ‖ ' + by[g].slice(0, 4).join(' ') + (by[g].length > 4 ? ' …' : ''));
    /* 产品 AI 面还牵动 engine-fuzz（D54 的夹具直接 import Bots）⇒ 除 probe 外另跑那 13 条。
     * v2.0.7（11-13 用户裁定）：只认**产品面**路径；训练侧（training/）不进主门禁 ⇒ 不在这里出现。 */
    const TRAIN_SURFACE = /^js\/train\/|^js\/bundled|^tools\/(eval-5p|style-exam|promote-champion|ring2-run|human-pool|pool-frontier-lib)/;
    EXTRA_FUZZ = Array.from(changed).some(function (p) { return TRAIN_SURFACE.test(p); });
    GRPA = top === 'engine' ? '' : top;
    console.log('--auto ⇒ np 跑 ' + (GRPA ? '--group=' + GRPA : '**整轮**（engine 面 ⇒ 不分组）') +
      '；⚠ 分组那一遍**不是认证**');
    if (PLAN) { console.log('--plan：判据已打印，**一条门都没起**（要真跑去掉 --plan）'); process.exit(0); }
  }
}
const WANTS_FULL_NP = (process.argv.includes('--np') || process.argv.includes('--auto')) && !GRPA;
/* 2026-12-21：全量必须过同一个必要性检查（gate-all / np-test / gate-par 共用 full-gate-guard）。--auto 落到 engine 兜底不是免检理由。 */
const FULL_NP_REASON = WANTS_FULL_NP && !PLAN ? requireFullGateReason({
  tool: 'gate-all.mjs',
  trigger: 'np 整轮（' + (process.argv.includes('--auto') ? '--auto 改动面落到 engine 兜底' : '显式 --np 且没有 --group 定向') + '）',
  alternatives: '先 node tools/gate-all.mjs --auto --plan 看路由；只验核心语义用 node tools/np-test.mjs --part=engine-rules；组用 --group=ship|ui|probe|meta'
}) : '';
if (process.argv.includes('--np') || process.argv.includes('--auto')) {
  /* ⚑ 总结行要把 np 自己印的**跳过数**接住（§E576）：此前这里的 `want` 只抓两个数字
   *   ⇒ 「· 跳过 N（不算通过也不算失败）」那半段被整段丢掉，274/275 与"275 条全跑过"在总结论里长得一模一样。
   *   CI 的绿看不出少跑了什么，就是这一行造成的。正则**可选**：没有跳过段时照样匹配（旧格式不能变红）。 */
  /* 训练面：先排 engine-fuzz，再排组 —— 两条并发起跑，结论行各自报数（少跑就是少跑，不合并成一句）。 */
  if (EXTRA_FUZZ && GRPA) {
    jobs.unshift({ name: 'np/engine-fuzz', argv: ['node', 'tools/np-test.mjs', '--part=engine-fuzz'],
      want: /通过 (\d+) \/ (\d+)(?: · 跳过 (\d+))?/ });
  }
  jobs.unshift({ name: GRPA ? 'np/' + GRPA : 'np', argv: ['node', 'tools/np-test.mjs'].concat(GRPA ? ['--group=' + GRPA] : (FULL_NP_REASON ? ['--full-reason=' + FULL_NP_REASON] : [])),
    want: /通过 (\d+) \/ (\d+)(?: · 跳过 (\d+))?/ });
}

/* ===== 10-01 19:3x（千问 §E214）：四道**并发起跑**，判词与顺序一字不改 =====
 * ⚠ 这笔改动**没占版本号**（本仓惯例：`probe/perf(tool)` 类提交不 bump，版本与门由 DS 合并时定）⇒ 别去找"v1.5.310"。
 * 为什么要改：`NP_TIME=1` 当时实测 np 热跑 ≈315 秒（**那是 v1.5.2xx 的读数；现数见 `docs/GATE-SHIFTS.md` 的真源表**）‖ spec 0.3 + smoke 12.3 + battle 31.3
 *   ≈ **44 秒**，而这 44 秒以前是**排在 np 后面串行等的** —— 18 核机器上四道彼此独立（各起自己的沙箱，不共享进程），
 *   串行纯粹是 `spawnSync` 写法的顺出，不是判据要求（同族判例：D176 在 v1.5.281 已经把内部那批 60 代臂并发了）。
 * ⇒ 现在一起起跑、**按原顺序判定与打印**（判词逻辑、退出码、失败落盘全部保持）。
 * ⚠ 三条必须写清的行为差异：
 *   ① 四道同跑 ⇒ 单道秒数会比串行时**略大**（抢核），所以总结论里那道 `（xxx s）` 不再与串行历史数字直接可比；
 *   ② 输出上限从 `maxBuffer: 64MB`（超了 ENOBUFS 直接判红）换成"超过就**停止记录**"⇒ 判词可能因尾部缺失而报"无判词"，
 *      这是**保守方向**（宁可假红不要假绿），且真实输出约 200KB，离上限三个数量级；
 *   ③ `setEncoding('utf8')` 必须有：不设置则跨 chunk 的中文字节会被拼坏 ⇒ `want: /通过 (\d+)\/(\d+)/` 可能读不到（**假红**）。 */
function launch(j) {
  return new Promise(function (resolve) {
    const t0 = Date.now();
    console.log('▶ 起跑 ' + j.name + ' …');            // 进度立刻可见（以前全缓存到结束才印，像挂死了）
    const p = spawn(j.argv[0], j.argv.slice(1), { cwd: ROOT });
    let so = '', se = '', over = false;
    const CAP = 64 << 20;
    p.stdout.setEncoding('utf8'); p.stderr.setEncoding('utf8');
    p.stdout.on('data', function (d) { if (over) return; so += d; if (so.length > CAP) { so = so.slice(0, CAP); over = true; } });
    p.stderr.on('data', function (d) { if (over) return; se += d; if (se.length > CAP) { se = se.slice(0, CAP); over = true; } });
    p.on('error', function (e) { se += '\n spawn 失败：' + e.message; resolve({ j, status: -1, stdout: so, stderr: se, sec: ((Date.now() - t0) / 1000).toFixed(1), over }); });
    p.on('close', function (code) { resolve({ j, status: code, stdout: so, stderr: se, sec: ((Date.now() - t0) / 1000).toFixed(1), over }); });
  });
}
/* §E355b（10-06 实测）：**页面那两道排到重活之后**，判据/顺序/退出码一字不动。
 * 起因：本版第一次整轮跑出 `np 274/274 ‖ spec 52/52 ‖ smoke OK ‖ battle 无判词(174.9s)`，
 *   而单独跑 `node tools/battle-test.mjs` 是 `BATTLE OK`、约 35 秒 ⇒ **红的是并发，不是代码**：
 *   np 冷跑会把 18 核吃满，而 smoke/battle 是**基于固定 sleep 与"等结果覆盖层"的时间判据**（导航后 1600ms、点击后 650ms…），
 *   被抢核之后那些等待成倍不够 ⇒ 超时假红。这与 CI 上 windows `browser` 档"转阻断后 3 跑 2 红、两次都只跑 43 秒"是同一族形状。
 * ⇒ 分两波：`spec + np`（都不依赖真实时间，随便抢核）并发起，跑完再起 `smoke/battle`；
 *   代价 = 整轮多约 45 秒（np 本来就 8~16 分钟），换来的是"四道全绿"这句话**可复现**。
 * ⚠ 这不修 CI 的 windows 观察档（那里只跑这两道、本来就没有抢核），也不改变任何一道门的判词。 */
const isBrowserGate = function (j) { return BROWSER_GATES.indexOf(j.name) >= 0; };
const heavy = jobs.filter(function (j) { return !isBrowserGate(j); });
const light = jobs.filter(isBrowserGate);
const byName = new Map();
for (const r of await Promise.all(heavy.map(launch))) byName.set(r.j.name, r);
if (light.length) {
  console.log('‖ 浏览器那几道（' + light.map(function (j) { return j.name; }).join('/') +
    '）等重活跑完再起 —— §E355b：它们的时间判据扛不住 np 抢核');
  for (const r of await Promise.all(light.map(launch))) byName.set(r.j.name, r);
}
const running = jobs.map(function (j) { return byName.get(j.name); });
const out = [];
for (let ji = 0; ji < jobs.length; ji++) {
  const j = jobs[ji];
  const r = running[ji];
  const sec = r.sec;
  const full = String(r.stdout || '') + '\n' + String(r.stderr || '') + (r.over ? '\n⚠ 输出超 64MB，后面的没记录（保守：可能因此读不到判词）' : '');
  const tail = full.split('\n').slice(-40).join('\n');
  const m = j.want.exec(tail);
  /* 带捕获组的判词（`通过 n / n`）比两个数字；不带捕获组的（smoke/battle）只判"匹配到没有"。
   * 早先版本对后者取 `m[1]===m[2]` ⇒ 两边都是 undefined ⇒ NaN!==NaN ⇒ **全绿也报红**。 */
  const counted = m && m[1] !== undefined;
  const pass = r.status === 0 && !!m && (!counted || Number(m[1]) === Number(m[2]));
  const reading = counted ? (m[1] + '/' + m[2] + (m[3] ? ' · 跳过' + m[3] : '')) : (m ? 'OK' : '无判词');
  out.push({ name: j.name, pass, reading, sec });
  if (!pass) {
    /* v1.5.286 修自己的缺陷：以前只留尾部 40 行 ⇒ **np 234/236 时第二道红被藏住**，
     * 只能靠再跑一遍全量才知道是哪条。现在**完整输出落文件**并点名路径。
     * ⚠ 这段刚落笔时**漏了 `writeFileSync` 的 import**：外面的 `try/catch` 把 ReferenceError 吞了 ⇒
     *   屏幕上照样打印"完整输出：<路径>"，而那个文件根本没写出来 ⇒ 又是一条"假凭证"（同 §E121 那族）。
     *   ⇒ import 补上，且**写失败要在判词里明说**，不许继续指一个不存在的文件。 */
    const dump = path.join(ROOT, 'docs', 'artifacts', 'gate-fail-' + j.name + '.txt');
    let dumpNote = '';
    try { writeFileSync(dump, full); } catch (e) { dumpNote = '（⚠ 落盘失败：' + e.message + ' ⇒ 只有下面的尾部）'; }
    console.error('⛔ ' + j.name + ' 红（exit=' + r.status + '）· 完整输出：' + (dumpNote ? dumpNote : rel(dump)));
    try {
      const lines = full.split('\n').filter(l => /^\s*✘/.test(l));
      if (lines.length) console.error('   失败的门（共 ' + lines.length + ' 条）：\n' + lines.map(l => '   ' + l.trim().slice(0, 150)).join('\n'));
    } catch (e) { /* 解析失败就只给文件路径 */ }
    console.error(tail.split('\n').slice(-8).join('\n'));
  }
}
const bad = out.filter(o => !o.pass);
/* §E355：**本轮缺哪几道**由跑没跑决定，不再靠 `out.length < 4` 反推成"np 未跑"那种可能说假话的固定说法
 *   （加了 `--no-browser` 之后"少的那道"完全可能不是 np —— 一个数字撑不起一句判词）。
 *   np 那道在分组时名字是 `np/<组>`，取斜杠前那一段再比。 */
const ranNames = out.map(function (o) { return o.name.split('/')[0]; });
/* §E365 名单从 ALL_JOBS 现算，不再抄第二份"np+spec+smoke+battle"（加一道就漏一处 = 总结论会说谎）*/
const ALL_NAMES = ['np'].concat(ALL_JOBS.map(function (j) { return j.name; }));
const MISSING = ALL_NAMES.filter(function (n) { return ranNames.indexOf(n) < 0; });
const missNote = MISSING.length ? '（本轮缺：' + MISSING.join(' ') + ' ⇒ **不是整轮全绿**'
  + (MISSING.indexOf('np') >= 0 ? '，加 --np' : '') + (NO_BROWSER && MISSING.indexOf('smoke') >= 0 ? '，--no-browser 摘掉的浏览器那几档见 CI 观察档' : '') + '）' : '';
/* 时刻一律取本机时钟并明写时区偏移 —— 本仓已四次把 UTC/推测时刻当成本地实测时刻。 */
function localStamp() {
  const d = new Date(), p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
console.log('门禁：' + out.map(o => o.name + ' ' + o.reading + '（' + o.sec + 's）').join(' · ') +
  (bad.length ? '' : '（同一棵树 ' + localStamp() + ' 本机时刻' + (GRPA ? '‖ §E335 分组 ' + GRPA + '：**不是整轮认证**）' : '）')));
console.log(bad.length ? '⛔ 结论：**不是全绿** —— ' + bad.map(b => b.name).join('/') + ' 红' + missNote
  : '✔ 结论：**' + out.length + ' 道全绿**' + missNote
    + (GRPA ? ' ‖ 但 np 只跑了 `--group=' + GRPA + '` 那一组 ⇒ 这一遍**不许当认证引用**（认证 = 不带 --group 的整轮）。' : ''));
process.exit(bad.length ? 7 : 0);
