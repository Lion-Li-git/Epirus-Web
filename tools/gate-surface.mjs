/* gate-surface.mjs —— `--auto`「改了哪个文件 ⇒ 该跑到哪一组」的路由表（12-16 从 gate-all.mjs 抽出）
 *
 * 为什么要单独一份：这张表原来埋在 `gate-all.mjs` 的 `--auto` 分支里，而 `gate-all.mjs` 一被 import 就会
 *   真的起门禁（末尾是无条件的 spawn + process.exit）⇒ 没有任何门能复核路由表本身。12-15/16 的三笔换代
 *   （`champion-map/data/page/pool-members.tsv` + `data/display.tsv` 同批改）本地 `--auto` 判成 meta，
 *   而 `ship-pool` 的⑮ 阶梯签名腿与 D234 bundle 腿恰恰读这两张表 ⇒ 路由表与门的读取面各说各话。
 *   抽出来之后 `auditSurfaceRouting()` 可以拿门源码里的真实路径逐条对账（少跑当场点名）。
 *
 * 三条设计沿用 §E341：① **保守**（认不出来 ⇒ engine，只会多跑不会少跑）；② 推断出来的是**分组**，
 *   `--auto` 那一遍不许冒充认证；③ 每张票的来路要能打印出来（gate-all 负责打印）。 */

export const RANK = { meta: 1, ship: 2, ui: 4, probe: 4, engine: 5 };   // 'train' 已于 v2.0.2 退役
export const PART2GRP = { engine: 'engine', ship: 'ship', probe: 'probe', meta: 'meta', ui: 'ui' };

export function classifySurface(p) {
  /* 未跟踪的**新目录**：`git status --porcelain` 只给 `?? tools/gates/`（不给里面的文件名）⇒ 认不出里面是什么，
   *   保守方向必须整轮。gate-all 的 `--auto` 现在会先就地展开目录（`expandUntrackedDirs`），
   *   只有展开不出来（空目录 / git 跑不动）才会走到这一行。 */
  if (/\/$/.test(p)) return 'engine';
  if (/^(tools\/(np-test|gate-all|gate-par|np-cache|spec-run|gate-surface|full-gate-guard)\.mjs$|tools\/gates\/_ctx\.mjs$|tests\/|js\/core\/|server\/|index\.html$)/.test(p)) return 'engine';
  const pm = /^tools\/gates\/([a-z]+)-[^/]*\.mjs$/.exec(p);
  if (pm) return PART2GRP[pm[1]] || 'engine';       // 认不出的部分 ⇒ 保守：整轮（宁可多跑）
  if (/^(js\/ui\/|tools\/(smoke|battle-test)\.mjs$)/.test(p)) return 'ui';
  /* 出厂装配面（12-16 对账新增）：`ship-pool:195` 把 `js/champion-pack.js` 塞进 vm 解包，
   *   池名册与分片同属这一面 ⇒ 改它们必须跑到 ship（老表判成 meta，只跑 16 条纪律门）。 */
  if (/^js\/(pool-draw|pool-manifest|champion-pack|pool-packs\/)/.test(p)) return 'ship';
  /* v2.0.2（11-07）：**训练面不再有 `train` 组** —— 训练那 8 个部分文件已按用户裁定整组删除，
   *   runner 的 CUM 只剩 meta/ship/ui/probe/engine。训练侧（`training/**`）不进主门禁（v2.0.7 裁定），
   *   落到底部 meta 是**有意的少跑**，不是缺口。
   * v2.0.7 注：`js/train/` ‖ `js/bundled*` 仍是**产品面**（浏览器 bundle + 玩家 AI，probe 组的门在读）。 */
  if (/^js\/train\/|^js\/bundled|^tools\/(eval-5p|style-exam|promote-champion|ring2-run|human-pool|pool-frontier-lib|probe-|analyze-|keep-artifact)/.test(p)) return 'probe';
  if (/^docs\/(METHODOLOGY|RULES-2P|RULES-NP)\.md$/.test(p)) return 'ship';
  if (/^docs\/research\/evidence-2026-12-05-nightprep\/admit-sheet\.mjs$/.test(p)) return 'ship';
  /* 池装配契约的输入面（`D234` 那族读它们）⇒ ship，别让它们掉进 meta */
  if (/^champion-map\/(pool-[^/]*|pack-[^/]*|seat-rule|slot-identity|index\.html|trends\.html)/.test(p)) return 'ship';
  /* 12-18 夜班补：`probe-instruments` 的 D233 腿⑧ 现读 `data/page/lineage.tsv`（ts 钟域对账）与
   *   `data/page/pool-members.tsv`（分母）⇒ 这两张表按 probe 判，不许掉在 ship 那一层（浅判 = 改了血缘表却只跑到 ship，
   *   新那条腿永远不会被 --auto 挑中）。下面的 `data/` 通则仍把同目录其余表判 ship。 */
  if (/^champion-map\/data\/page\/(lineage|pool-members)\.tsv$/.test(p)) return 'probe';
  /* 12-16 补：`ship-pool` 的名册/地图腿实际读这些表（⑮ 阶梯签名、D234 bundle 一致、图节点对账都吃它们）
   *   ⇒ 改它们必须跑到 ship，而不是只跑 16 条仓库纪律。清单由 auditSurfaceRouting 现读门源码维持，
   *   门新读一张表而这里没登记 ⇒ 对账当场点名（不再靠人记得两边一起改）。 */
  if (/^champion-map\/data\/(page\/|unified\.tsv|display\.tsv|skill-report\/|arena-noise-floor-|arena-league-|exam4n-|arenaB-|projections\.tsv|behavior-signatures\.tsv|features\.tsv|readings\/)/.test(p)) return 'ship';
  /* 权重产物与在册账（`probe-instruments` 直接 readdir/读它们下判词）⇒ probe */
  if (/^docs\/artifacts(\/|$)/.test(p) || /^champion-map\/data\/registry\.tsv$/.test(p)) return 'probe';
  /* 量具面：`tools/*.mjs` 与 `champion-map/*.mjs`、`docs/debug/**` ⇒ probe（probe 组的门读它们） */
  if (/^(tools\/[^/]+\.mjs|champion-map\/[^/]+\.mjs|docs\/debug\/)/.test(p)) return 'probe';
  return 'meta';   // docs/ 其余、champion-map/ 的页面与归档、results/ 等：门的读取面上没有 ⇒ 只跑仓库纪律那一组
}

/* 路由表里**有意浅判**的几片（每条都给得出理由；对账器跳过它们，但不许"无理由跳过"）。
 *   留空 = 缺口；写理由 = 裁定。加一条前先问：门读它是下**行为判词**还是只**对账文案**？ */
const ROUTING_EXEMPT = [
  { re: /^docs\/research\/logs\//, why: '班次日志是产物，不是判据输入' },
  { re: /^docs\/research\/archive\//, why: '归档面冻结' },
  { re: /^results\//, why: '不在册（不进 bundle，也不喂出厂名册）' },
  { re: /^scratch\//, why: '不在册' },
  { re: /^training\//, why: 'v2.0.7 用户裁定：训练侧门禁不进主门禁（gates.yml）' },
  { re: /^js\/train\//, why: 'engine-rules:647/680/2056 读的是**源码文本契约**；产品 AI 的行为回归另有 engine-fuzz 那 13 条（--auto 命中 probe 时已额外跑），不把每次训练面微调推成整轮' },
  { re: /^js\/ui\//, why: 'engine-rules:1091/2070 是"事件有没有渲染/出手点有没有接单一来源"的文本对账；页面真断链由 ui-contract + smoke/battle + CI 的 part 矩阵抓 ⇒ 浅判 ui 是有意的' },
  { re: /^tools\/[^/]+\.mjs$/, why: '量具面统一 = probe（§E341 ③）；engine 夹具 import 的只是 audit-lib 的辅助函数' },
  { re: /^docs\/[^/]+\.md$/, why: '口径/散文文档：门引它做文案对账，改文档由 meta/ship 的记账腿判' },
];

/* 对账：只抠**真读取调用**里的路径字面量（`readFileSync('…')` ‖ `existsSync('…')` ‖ `rd('…')` ‖
 *   `readFileSync(join(ROOT, '…'), …)`），再要求"盘上真有其文件"。
 *   第一版按"引号里像路径的字符串"抠，46 条里绝大多数是注释引用与故意不存在的夹具
 *   （`__d177_missing__.bak` ‖ `__gate-probe-ruler.tsv`）——那类噪声会把对账器变成第二天没人敢开的报警，
 *   所以宁可少抓，也别抓一堆要人肉排除的东西。
 *   判定用"不早于"而不是"相等"：engine 面的东西被 ship 门读也应当整轮。
 *   返回违规清单（空数组 = 路由表覆盖了门的真实读取面）。 */
const READ_FN_CALL = /(?:readFileSync|existsSync|statSync|readdirSync|\brd)\(\s*['"`]((?:champion-map|js|tools|tests|docs|results|training|server)\/[A-Za-z0-9_.\/-]*[A-Za-z0-9_.\-])['"`]/g;
const READ_JOIN = /(?:readFileSync|existsSync|statSync|\brd)\(\s*(?:path\.)?join\([^,)]+,\s*['"`]((?:champion-map|js|tools|tests|docs|results|training|server)\/[A-Za-z0-9_.\/-]*[A-Za-z0-9_.\-])['"`]/g;

export function auditSurfaceRouting({ readFileSync, readdirSync, existsSync, join, root }) {
  const GATES_DIR = 'tools/gates';
  const R = root || process.cwd();
  const out = [];
  let files = [];
  try { files = readdirSync(join(R, GATES_DIR)).filter(f => f.endsWith('.mjs')); }
  catch (e) { return [{ part: '(scan)', path: GATES_DIR, reason: '读不到门目录：' + e.message }]; }
  for (const f of files) {
    const grp = PART2GRP[(/^(engine|ship|probe|meta|ui)-/.exec(f) || [])[1]];
    if (!grp) continue;
    let src = '';
    try { src = readFileSync(join(R, GATES_DIR, f), 'utf8'); } catch (e) { continue; }
    const seen = new Set();
    for (const re of [READ_FN_CALL, READ_JOIN]) {
      for (const m of src.matchAll(re)) {
        const p = m[1];
        if (seen.has(p)) continue; seen.add(p);
        if (ROUTING_EXEMPT.some(e => e.re.test(p))) continue;
        if (!existsSync(join(R, p))) continue;                     // 故意缺失的夹具：不存在 ⇒ 不会被"改动"
        const got = classifySurface(p);
        if (RANK[got] < RANK[grp]) out.push({ part: f.replace(/\.mjs$/, ''), path: p, gate: grp, got });
      }
    }
  }
  return out;
}
