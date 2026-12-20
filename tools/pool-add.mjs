#!/usr/bin/env node
/* pool-add.mjs —— **「加入冠军池」**（§E590 · 取代 promote 的那条路）
 *
 * 为什么要有这一台（用户 2026-10-11 23:0x：「做成冠军池之后自然没有 promote 这个东西了，你可以新做一个"加入冠军池"的机制」）：
 *   `promote` 的语义是"**把这枚包写进那颗槽**"⇒ 它一次只能安置一枚，且它的判据（体检/当选/换包）全绑在"整桌四席同一枚"上。
 *   池的语义是"**这枚成为某档里可被抽到的成员之一**"⇒ 需要的新事实是：身份按权重、成员必须在册、两道闸（体检 + 人席）都要留痕。
 *   所以这台工具不写 `js/**`（那是 `tools/build-pool-bundle.mjs` 的活），它只维护**真源表** `champion-map/pool-members.tsv`。
 *
 * 硬规矩（①–⑥，每条都对得上一次真实的坑）：
 *   ① **身份只按权重**（`pack-id.mjs` 的 `widOf`）：同 wid 已有成员就拒绝 ⇒ 表里出现两枚同权重 = 抽签会连着抽到同一颗，
 *      而"池里有 N 枚"这句话又会虚高（§E589 的普查就是这么翻车的：1443 个文件其实 1130 粒）。
 *   ② **成员必须 tracked**：不在 git 里的包 ⇒ CI/干净克隆根本看不见它（今晚 `D191` 的④ 已经为这件事红过一次）。
 *      缺件不是"判不了就算了"，是**这台工具当场拒绝**，并给出该跑的 `git add -f` 命令。
 *   ③ **两道闸都留痕**：上槽体检（`promote.tsv`：送盾/G4/G5）与人席杀刀（`seat-rule.mjs`：两批同号 ≥20pt）。
 *      自动成员任一道闸不过 ⇒ 拒绝；点名成员（`--invite`）可越过**行为 block**，但列里必须写明它越过了什么。
 *      ⚠ "没量过"≠"过关"⇒ 没测的就如实写 `untested` / `seatKill=-1`，并让门 D234 把枚数印出来。
 *      ⚠ 2026-12-20 起：**缺信息一律硬闸**（体检 untested / seatKill=-1 / 缺在册读数表 / arena 缺行 / --seat= 空 / --arena=0），`--invite` 也不能越过（R1220 六枚被 invite 强塞入池的教训）。
 *   ④ 缺行**不许当零**：批表里没有这一枚 ⇒ `seatKill=-1`（未知），不是 0（干净）。
 *   ⑤ **第三道留痕（11-18 前线读数）**：这枚包对**在册 24 锚联盟**、page 剂量、6 粒 seedBase 的 `rAll`
 *      中位与极差（pt）。读数**只存一份**，在测量原件 `champion-map/data/arena-noise-floor-1118.tsv` 里
 *      （同 `exam4n-arena-page-1118.tsv` 一族）；本表**不加列**、只按 id 引用 ⇒ 避免"同一个数存两处、
 *      单向同步迟早选错方向"（11-17 家族号那次 CI 红的教训）。量具是 `tools/arena-noise-floor.mjs`，
 *      它每次跑先做**接线自证**（复算对不上在册 `arR` 就直接红）——⚠ `arena-eval` 的 `--dose` 默认是
 *      `exam`，拿默认值去比 page 表会读出 6~59pt 的假"噪声"，那其实是 Δε。
 *      这道**只记录、不阻断**（阻断权在②③两道闸），但它自带一条判语：`--audit` 会印
 *      `arenaUnknown`（地板表里没这枚、或有行但逐粒值算不出 σ ⇒ 没量过，不许被读成 0）与
 *      `arenaOverBand`（**批间 σ** > 当选判决窗口 `bandFor(k)` 的枚数）⇒ 后者不为零时，
 *      这枚的前线读数**只可看、不可当排序键**。
 *      ⚠ 与窗口比的是 σ 不是极差：`docs/POOL-CONTRACT.md` §5.2 明写极差随批数增大
 *      （3 批 E[极差]≈1.69σ ‖ 6 批≈2.33σ），拿 6 批的极差当 σ 会把尺子**看粗一倍**——
 *      本班第一版就是这么写的，改回来了；表里仍存极差只作留痕，判读由逐粒值现算。
 *      成本账：单枚单 seed ≈ 4s ⇒ 6 粒 ≈ 24s，只在 `--add` 现场跑；`--audit` 只 join 不重算（门不许十几分钟）。
 *   ⑥ **可训性留痕（12-21 夜班）**：入池当场跑 `training/proto2/selftest3.mjs`（引擎自己的六腿对账，6–12s）。
 *      红腿 ⇒ **软闸**（`--invite` 可越过并写进 note）；跑不成/量具不在 ⇒ **硬闸**。
 *      为什么现在才加：`promote --dry`、2P、人席、地板全都只跑**前向**，所以一枚解析梯度与数值梯度对不上的权重
 *      能一路通过在册一切门（`FINDING-2026-12-21` §十一：`V3-S2-T2E-MULTI` 体检 `exit=0 PASS`，腿C 却报 7081 个参数
 *      错位 rel 1.5e-1）；而 `ppo-train` 的上游预检会拒绝在它上面开臂（§十二 现役 5 枚就是这么抓出来的）
 *      ⇒ **进了池就永远修不动**。在册那 3 枚红腿成员不动（AGENTS §10 追认不在本笔里做），本闸**不追溯**。
 *      实测成本 11.9s（M9，六腿全绿）⇒ 只占入池链 ~2 分钟体检的十分之一，`--audit` 仍不跑它。
 *
 * 用法：
 *   node tools/pool-add.mjs --id=E3 --pack=docs/artifacts/e234-out/E3.js --tier=hard [--note="困难档自动成员"]
 *        [--invite] [--run-promote] [--seat=pool-seat-90210.tsv,pool-seat-90211.tsv] [--arena=6] [--dry]
 *   node tools/pool-add.mjs --id=NEW --pack=... --tier=soft --replace=OLD [--dry]   # 替换场景：参照排除 OLD，两步仍手动做
 *   node tools/pool-add.mjs --id=TA-R9 --tier=hard [--note="…"] [--dry]   # 跨档改级（不同步 --pack 时）
 *   node tools/pool-add.mjs --audit          # 给门 D234 用的机器可读一行（stdout 最后一个 {…}）
 *   node tools/pool-add.mjs --list [--tier=hard]
 * 退出码：0 = 跑完 ‖ 2 = 输入/前置不齐（宁可红也不许假绿）
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { execSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { basename, dirname, join, relative, sep } from 'node:path';
import { widOf } from '../champion-map/pack-id.mjs';
import { resolve as resolvePath, rdTable, seatKillIndex, seatKillIndexBand, pairHasBase, poolSeatSignature, seatPairVintageErrors, MODES } from '../champion-map/seat-rule.mjs';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { rulesFingerprint } from './rules-fingerprint.mjs';
/* 第三道留痕的量具：`arenaFloorOf` 与地板复算尺**同一份实现**（本仓为"量具抄两遍"栽过至少四次）。 */
import { arenaFloorOf, readFloor, appendFloor, FLOOR_PATH, ARENA_EPOCH } from './arena-noise-floor.mjs';
import { gate2P, loadPool2P } from './p2-baselines.mjs';
/* 同分带的宽度**只有单一来源**（`SEL_BAND_BY_K` + `bandFor`，表外的 k 会抛错）—— 抄一个 5.8 进门里就是第二份标定。 */
import { bandFor, parseSelSeeds } from './pick-best.mjs';
/* v1.7.69：仓规「不认识的 `--` 参数必须**响亮失败**」—— 本工具此前没有消毒层，拼错的旗标被**静默忽略**
 *   （正是「静默忽略 = 假读数」那条规矩要防的事；`gate-sentinel` 一族一直在报告这个缺口）。 */
/* v1.7.69：只在**本文件是入口**时校验 —— 量具既可能被当 CLI 跑，也可能被别的门 `import` 当模块用；
 *   后者时 `process.argv` 是**调用方**的 argv（例如 gate runner 的 `--part=`），无条件校验会把整轮门禁打红。 */
if (process.argv[1] && process.argv[1].endsWith("pool-add.mjs")) {
  rejectUnknownFlags(process.argv.slice(2), ['arena', 'audit', 'dry', 'id', 'invite', 'list', 'note', 'pack', 'packs', 'quiet', 'ref', 'replace', 'quarantine', 'refresh', 'retire', 'no-census', 'run-promote', 'seat', 'tier', 'pool'], "pool-add");
}

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const MAP = join(ROOT, 'champion-map', 'data/page/pool-members.tsv');
const HIST_MAP = join(ROOT, 'champion-map', 'data/page/pool-history.tsv');
const COLS = ['id', 'wid', 'path', 'tier', 'invited', 'promoteVerdict', 'seatKill', 'addedAt', 'note'];
const HIST_COLS = ['id', 'wid', 'firstTier', 'lastTier', 'firstAddedAt', 'retiredAt'];
/* 11-18 第三道留痕（头注⑤）**不在这里加列**：前线读数住在测量原件 `data/arena-noise-floor-1118.tsv` 一份，
 *   账本只按 id 引用它。理由是同一天刚为这件事红过一次——同一个数存两处 ⇒ 单向同步迟早选错方向
 *   （`champion-map/pipeline/migrate-drop-family-from-sidecar.mjs` 头注）。*/
/* 池的**带名**（`pool-members.tsv` 的 `tier` 列取值）—— §E596（10-12 下半场）把带定成**三带**：
 *   `hard`（最强，现役钉在这一带）/ `mid` / `soft`（最软）。§E594 那版"两带"已被三带取代。
 * ⚠ 这张名单同时管着三件事：`--tier=` 的校验、表内排序、以及"少了一档 = 图例与环色要一起加"的那个信号。
 *   页面侧的环色表是 `champion-map/viewer.mjs` 的 `POOL_COL`（两处都得改，改一处会被页内第三条牙抓红）。 */
const TIERS = ['hard', 'mid', 'soft'];
const arg = (k, d) => { const a = process.argv.find(x => x.indexOf('--' + k + '=') === 0); return a ? a.slice(('--' + k + '=').length) : d; };
const has = k => process.argv.includes('--' + k);
const rd = p => { const L = readFileSync(p, 'utf8').replace(/\r/g, '').replace(/\n+$/, '').split('\n');
  return { h: Object.fromEntries(L[0].split('\t').map((x, i) => [x, i])), rows: L.slice(1).map(l => l.split('\t')) }; };
function loadMap() {
  if (!existsSync(MAP)) return { h: Object.fromEntries(COLS.map((c, i) => [c, i])), rows: [] };
  const t = rd(MAP);
  for (const c of COLS) if (t.h[c] === undefined) { console.error('⛔ ' + 'champion-map/pool-members.tsv' + ' 缺列 ' + c + '（表头被人改了？）'); process.exit(2); }
  return t;
}
function saveMap(t) { writeFileSync(MAP, [COLS.join('\t')].concat(t.rows.map(r => r.join('\t'))).join('\n') + '\n'); }
/** Append or update historical pool membership ledger in champion-map/data/page/pool-history.tsv. */
function syncPoolHistory(id, wid, tier, ts, retiredAt) {
  let rows = [];
  if (existsSync(HIST_MAP)) {
    const t = rd(HIST_MAP);
    rows = t.rows.filter(r => r[0]);
  }
  const ix = rows.findIndex(r => r[0] === id);
  if (ix < 0) {
    rows.push([id, wid, tier || '', tier || '', ts || '', retiredAt || '']);
  } else {
    const r = rows[ix];
    r[1] = wid || r[1];
    if (!r[2] && tier) r[2] = tier;
    if (tier) r[3] = tier;
    if (!r[4] && ts) r[4] = ts;
    r[5] = retiredAt || '';
  }
  rows.sort((a, b) => a[0].localeCompare(b[0]));
  writeFileSync(HIST_MAP, [HIST_COLS.join('\t')].concat(rows.map(r => r.join('\t'))).join('\n') + '\n');
}
/* §E599（用户 10-12：「你搞一个自动同步到实际冠军池的东西吧」）：池表一改，**演化图的池层必须跟着走**。
 *   图是**烘焙期**从这张表抄的（`champion-map/viewer.mjs` 把每枚的 `tier` 写进内联 `var DATA` 的 `pt`），
 *   以前全靠人记得重烘 —— 本仓手工重烘过多次，还整整落后过一个名册（图里 20 枚 7/6/7 vs 真源 27 枚 9/7/11）。
 *   现在**真写盘之后自动调** `champion-map/pool-sync.mjs`（0.3 秒：重烘 + **回读复核**）⇒ 想落后也难。
 *   ⚠ 与 D234⑩ 分工：这里负责"改完就同步"，门负责"同步不了就红"（两条一起才叫不会烂）。
 *   ⚠ 同步失败**不阻断入池**（表已写成功），但必须**响亮**印出来；同步器自己会在"写完仍漂移"时 exit 2 并逐枚点名。 */
function syncChart() {
  const r = spawnSync(process.execPath, ['champion-map/pool-sync.mjs', '--quiet'], { cwd: ROOT, encoding: 'utf8' });
  const line = String(r.stdout || '').trim().split('\n').filter(Boolean).slice(-1)[0] || '';
  if (r.status === 0) console.log('   ↻ 演化图已自动同步：' + (line || '（一致）'));
  else console.log('   ⚠ 演化图**没同步成功**（exit ' + r.status + '）'
    + (line ? '：' + line : String(r.stderr || '').trim().slice(0, 160))
    + '\n      手跑：node champion-map/pool-sync.mjs（D234⑩ 会在 CI 上因此判红）');
}
/* 正式入池/退役后同步重烘 champion-map/skill-report.html，避免 pool-members.tsv 已增删成员而页面停留在旧数量。 */
function syncSkillPage() {
  const r = spawnSync(process.execPath, ['champion-map/build-skill-page.mjs', '--quiet'], { cwd: ROOT, encoding: 'utf8' });
  if (r.status === 0) console.log('   ↻ skill-report.html 已自动重烘');
  else {
    console.error('   ⛔ skill-report.html 没重烘成功（exit ' + r.status + '）：'
      + String(r.stderr || '').trim().slice(0, 160)
      + '\n      手跑：node champion-map/build-skill-page.mjs');
    process.exit(2);
  }
}
/* v1.8.38 后续（DS §四 · 用户 10-26 裁"小问题顺手做"）：这一度闸原来只 `git ls-files docs/artifacts`
 * ⇒ 住在 `champion-map/packs/` 的包**即使已跟踪也被报"不在 git 里"**，而它给的补救提示 `git add -f <PACK>`
 * 对那个路径又不生效（不在同一个 `ls-files` 输出域）⇒ 死路，逼人去造第二份 `.bak`。
 * `packs/README.md` 的原话是"只在图上的包不该再存一份入库拷贝"，入池成员本来就住 `packs/` ⇒ 该修的是这道闸。 */
const trackedSet = () => new Set(execSync('git ls-files docs/artifacts champion-map/packs scratch/ds-1109', { cwd: ROOT, maxBuffer: 1 << 26 }).toString().trim().split('\n').filter(Boolean));
/* ⚠ 上面那个集合**只扫三个目录**，不含 `champion-map/data/` ⇒ 拿它判数据表会不会恒假。
 *   判"某一张表进没进 git"用这条按路径的（前线原件表就要靠它，CI 读不到的原件不算在册）。 */
const isTracked = (rel) => { try { return execSync('git ls-files -- ' + rel, { cwd: ROOT, encoding: 'utf8' }).trim() !== ''; } catch (e) { return false; } };
const WARNED = new Set();   /* `--refresh` 会对每枚成员调一次 seatKillOf ⇒ 同一对坏表只吼一次，别刷 13 遍屏 */

/* 人席杀刀的**参照物**（§E598 · 2026-10-12 用户裁定 A）：
 *   `band`（默认，唯一活的）= 跟**本带同伴**比 —— 池上线后四席逐席从带里抽，玩家遇到的是"这一带"，
 *     不是某一枚包；老口径（跟现役比）会把**自家池成员** `D4a`/`E3` 判成踩格（困难带本来就在多数格上比现役软 +4~+7pt）。
 *   `incumbent` = 老口径，**只留作复算历史读数**：用户 10-12 指出「现在也没有所谓上槽了吧」——
 *     3P 的上槽冠军按 10-11 裁定③已退役 ⇒ 现役参照没有线上消费者，新判决一律用 band。
 * ⚠ 顺带纠正本文件里一处旧措辞（同一件事）：`promote` 那两道闸（送盾/G4/G5）在本文件里的角色是
 *   **入池体检**（"这枚会不会是池里的负担"），不是"要不要换掉上场的冠军"。 */
const REF = arg('ref', 'band');
/* `--replace=<id>`：替换场景的参照卫生 —— 被判的新成员按“**去掉被替换那枚**之后的带”算 seatKill。
 * 不然退役一个弱成员会先把带均值抬高，新成员同一份读数从 0 变 4（2026-12-11 P31/P6 实测）。
 * 本旗标只影响参照，不执行 retire/add；两步仍由调用者显式做。 */
const REPLACE_ID = String(arg('replace', '')).trim();
/* `--pool=<tsv>`：**人席表代次的参照名册**。多枚一起换代时 canonical 只能按最终名册跑一遍，
 *   而逐枚入池的中间态各不相同 ⇒ 只按"此刻池表"算签名会把一次换代做成 N 次 8 分钟重跑。
 *   给了本旗标就以那份名册当代次参照，并且**要求待入池这枚真的在里面**（不在 = 拿别人的表糊弄，直接拒）。
 *   最终状态仍由门 D234 ⑮d 拿"现役池 × 现役表"钉死，这里放宽的只是中间态。 */
const POOL_REF = String(arg('pool', '')).trim();
if (REF !== 'band' && REF !== 'incumbent') { console.error('⛔ --ref= 只能是 band|incumbent'); process.exit(2); }
/* wid → 带（参照物要用"池成员"算；被判的新成员按它要进的档挂上，不能自己给自己定参照） */
function widBandsMap(t, pendingWid, pendingTier) {
  const m = {};
  for (const r of t.rows) { const w = r[t.h.wid]; if (w) m[w] = r[t.h.tier]; }
  if (pendingWid && pendingTier) m[pendingWid] = pendingTier;
  return m;
}

/* ---------- 人席：按 **wid** 找批表里的行（名字会骗人，路径也会 —— §E589 的教训） ----------
 * 归一逻辑在 `champion-map/seat-rule.mjs` 的 `seatKillIndex`（`pool-screen.mjs` 用的是**同一个**，不另抄一份）。
 * ⚠ 批表必须**两两成对**再喂：`killOf` 只读 batches[0]/batches[1]（§E531 的"两批同号"天生是成对的判据），
 *   而 `seatKillIndex` 的公共 id 集合却是**全部**表的交集 ⇒ 一次传 4 张表 = 用第 1、2 张算格、
 *   却要求这枚同时出现在第 3、4 张里 ⇒ 老成员会被读成"没量过"（10-11 夜就是这么把 hard 档的 0 冲成 -1 的）。
 *   所以这里按对切片，**每对独立出结论，取最坏的那一对**（同一枚在 A 对干净、B 对踩线 ⇒ 判踩线）。 */
/* 人席表的代次要对应**改完之后**的名册，不是改之前的（12-21 夜班补，账见 docs/research/FINDING-2026-12-21-night-v3e-and-candidates.md §十六之二）：
 *   12-20 的 poolSig 硬闸（175629b7）把"表必须与现役池同代"写成了"与**此刻**的池表同代"，
 *   而 canonical 表要出一枚新件的行，只能把新件放进 `--pool=` 的名册里跑 ⇒ 出来的 poolSig 必然是"改完之后"的那份。
 *   两头一夹就是**死锁**：新件永远进不了池（`⛔ canonical 人席表 poolSig ≠ 当前池`），老件的 retire/refresh 却一切正常，
 *   所以 v2.3.32 之后这条腿从没被一枚新权重试过（那批只做了退役）。
 *   这里不放宽判据，只是把"当前池"换成它本来要表达的东西：**这次动作落地之后的名册**。
 *   `mode='add'` ⇒ 现役 − `--replace` 那枚 + 待入池这枚；其余（改档 / refresh）⇒ 现役原样。 */
function expectedSeatPoolRows(mapNow, opt) {
  const H = mapNow.h;
  if (POOL_REF && opt && opt.mode === 'add') {
    const abs = resolvePath(POOL_REF, ROOT);
    if (!existsSync(abs)) { console.error('⛔ --pool= 指向的文件不在盘上：' + POOL_REF); process.exit(2); }
    const ref = rd(abs);
    for (const c of ['id', 'wid', 'path', 'tier']) {
      if (ref.h[c] === undefined) { console.error('⛔ --pool= 那份表缺列 ' + c + '：' + POOL_REF); process.exit(2); }
    }
    if (opt && opt.mode === 'add' && !ref.rows.some(r => r[ref.h.wid] === opt.wid)) {
      console.error('⛔ --pool= 的名册里没有待入池这枚（wid=' + opt.wid + '）⇒ 人席表代次对不上，拒绝拿它当参照');
      process.exit(2);
    }
    return ref.rows;
  }
  if (!opt || opt.mode !== 'add') return mapNow.rows;   /* 只有"入一枚新件"才需要把代次参照挪到落地后的名册：
     *   改档（--tier=）读的仍是"此刻那份名册"跑出来的表 —— 杀刀的逐格读数与档位标签无关，
     *   带内参照另由 widBandsMap(现役 + 待改档这枚) 现算。把改档也挪进本函数会让门 ⑮ 的跨档探针必红。 */
  const kept = mapNow.rows.filter(r => !REPLACE_ID || r[H.id] !== REPLACE_ID);
  const prow = new Array(Math.max(H.id, H.wid, H.path, H.tier) + 1).fill('');
  prow[H.id] = ID; prow[H.wid] = opt.wid; prow[H.path] = PACK; prow[H.tier] = opt.tier;
  return kept.concat([prow]);
}

function seatKillOf(wid, seatFiles, pendingTier, pendingOpt) {
  seatFiles = seatFiles.filter((f) => f && String(f).trim());
  if (!seatFiles.length) {
    console.error('⛔ --seat= 是空的：缺人席表 = 缺信息，不许入池/改档（默认用 pool-seat-90210.tsv,pool-seat-90211.tsv）');
    process.exit(2);
  }
  const tr = trackedSet();
  const mapNow = loadMap();
  const widBands = widBandsMap(mapNow, wid, pendingTier);   /* 带内参照要用"池成员 + 待入池这枚"的带 */
  if (REPLACE_ID) {
    const old = mapNow.rows.find(r => r[mapNow.h.id] === REPLACE_ID);
    if (!old) { console.error('⛔ --replace：池表里没有 ' + REPLACE_ID); process.exit(2); }
    delete widBands[old[mapNow.h.wid]];
  }
  const readWid = rel => {
    const abs = resolvePath(rel, ROOT);
    if (!existsSync(abs) || !tr.has(rel)) return null;      /* 批表指向未在册/已消失的文件 ⇒ 这一行不参与身份对齐 */
    try { return widOf(readFileSync(abs, 'utf8')); } catch (e) { return null; }
  };
  if (seatFiles.length % 2) console.error('⚠ --seat 传了 ' + seatFiles.length + ' 张（奇数）⇒ 最后一张没有同伴，按对丢弃');
  let worst = -1, pairsUsable = 0, pairs = 0;
  for (let i = 0; i + 1 < seatFiles.length; i += 2) {
    pairs++;
    const pairFiles = [seatFiles[i], seatFiles[i + 1]];
    const pair = pairFiles.map(f => {
      const p = resolvePath(f, join(ROOT, 'champion-map'));
      if (!existsSync(p)) { console.error('⛔ 批表不在：' + f); process.exit(2); }
      return rdTable(f, readFileSync(p, 'utf8'));
    });
    const expSig = poolSeatSignature({ h: mapNow.h, rows: expectedSeatPoolRows(mapNow, pendingOpt) });
    const vintageErrors = seatPairVintageErrors(pair, rulesFingerprint(), expSig);
    if (vintageErrors.length) {
      console.error('⛔ canonical 人席表与本次动作落地后的名册不一致（期待 poolSig=' + expSig + '）：' + vintageErrors.join(' ‖ ') +
        ' ⇒ 先跑 node tools/pool-seat-canonical.mjs --force --pool=<改动后的名册>（旧表见 docs/research/archive/2026-12-20-seat-vintage/）');
      process.exit(2);
    }
    /* **没有基准行的那一对整对作废**（不许读成"零格否决"）—— 10-11 夜 `pool-seat-ml-*` 就是这种表：
     *   跑探针时 `--packs=` 顶掉了默认的 `js/bundled-champion-3p.js` ⇒ 判不出差，六枚成员全被刷成"干净"。 */
    if (!pairHasBase(pair)) {
      if (!WARNED.has(pairFiles.join('/'))) { WARNED.add(pairFiles.join('/'));
        console.error('⛔ 批表对 ' + pairFiles.join(' ‖ ') + ' 里没有基准行（两个口径都要）⇒ **这一对判不出杀刀，整对跳过**' +
          ' ⇒ 重跑：node tools/probe-human-seat.mjs --packs=js/bundled-champion-3p.js,<成员…> --seed=…'); }
      continue;
    }
    pairsUsable++;
    const idx = REF === 'band' ? seatKillIndexBand(pair, readWid, widBands) : seatKillIndex(pair, readWid);
    const hit = idx.get(wid);
    if (hit && (worst < 0 || hit.kills > worst)) worst = hit.kills;
  }
  if (pairs === 0) {
    console.error('⛔ --seat 给的 ' + seatFiles.length + ' 张表不成对（人席判据要两张一对）⇒ 缺人席读数，不许入池');
    process.exit(2);
  }
  if (pairs >= 1 && pairsUsable === 0) {
    console.error('⛔ --seat 给的 ' + seatFiles.length + ' 张表里**没有一对**带基准 ⇒ 人席闸这次什么都没判。' +
      '要么带基准重跑，要么别传 --seat=（传了却不判 = 假装判过）');
    process.exit(2);
  }
  return worst;                                             /* 每一对里都没有这一粒 ⇒ 未知，不是零 */
}

/* ---------- 上槽体检：查表；表里没有就（按点名）现跑一次 ---------- */
function promoteInfoOf(id, pack, runPromote) {
  const PT = join(ROOT, 'champion-map', 'data/page/promote.tsv');
  const look = () => {
    if (!existsSync(PT)) return null;
    const t = rd(PT);
    const r = t.rows.filter(x => x[t.h.id] === id)[0];          /* 全等匹配（`K2` 是 `E35-prod-807` 之类名字的子串 ⇒ 不许 indexOf） */
    return r ? { verdict: r[t.h.verdict], blocks: r[t.h.blocks] || '' } : null;
  };
  let v = look();
  if (v || !runPromote) return v;
  const out = 'docs/artifacts/promote-' + id + '.txt';           /* 用这个文件名 ⇒ 下次 promscan 直接收得到（它的 glob 已扩） */
  console.log('   跑上槽体检（≈2.5 分钟）：node tools/promote-champion.mjs ' + pack + ' --dry → ' + out);
  const s = spawnSync(process.execPath, ['tools/promote-champion.mjs', pack, '--dry', '--support=2'], { cwd: ROOT, encoding: 'utf8', timeout: 20 * 60 * 1000 });
  const txt = String((s.stdout || '') + '\n' + (s.stderr || ''));
  writeFileSync(join(ROOT, out), txt);
  const bl = [...txt.split('\n')].filter(l => /^\s+·\s/.test(l) && !/⇒/.test(l)).map(l => l.trim().replace(/^·\s*/, '')).join(' · ');
  const verdict = /自检通过/.test(txt) ? 'pass' : (/体检未过|硬门槛未过/.test(txt) ? 'block' : null);
  if (verdict === null) console.log('   ⚠ 跑了但没解析出裁决（原文在 ' + out + '）⇒ 记 untested，不猜');
  return verdict ? { verdict: verdict, blocks: bl } : null;
}
/* 用户 10-12 裁定：「**按上线档算**」—— G5 在池里的判据用**上线档**阈值（用户 10-03 已裁定"G5 稍微差一点问题不大"，
 *   `tools/gate-drafts.mjs:399` 的 `G5_MAX_DEPLOY = 40`），不是严格档 25%。
 * 为什么落在**池这一层**、不去改 `promote.tsv`：那张表记的是**上槽**语义（严格档），池是另一个产品对象，
 *   它的判据由本条裁定给出；把表改宽会让"上槽体检"这个词失去意义。
 * ⚠ 只对 **G5** 生效：**G4**（被一行脚本打穿）阈值不动，送盾那类硬闸照旧一律拒（`classifyBlock` 里硬闸优先）。 */
const G5_MAX_DEPLOY = 40;
/* 阈值的单一真源在 `gate-drafts.mjs` —— 它是**脚本**（文件体就会跑起来）⇒ 不能 import ⇒ 从它源码里抽出来**对账**，
 *   分叉就红（本仓"两处各写一个 6"栽过四次；同族做法见 `champion-map/pool-screen.mjs` 的 DIMS 对账）。 */
(function reconcileG5() {
  const gd = join(ROOT, 'tools', 'gate-drafts.mjs');
  if (!existsSync(gd)) return;
  const m = /G5_MAX\s*=\s*\d+\s*,\s*G5_MAX_DEPLOY\s*=\s*(\d+)/.exec(readFileSync(gd, 'utf8'));
  if (m && Number(m[1]) !== G5_MAX_DEPLOY) {
    console.error('⛔ G5 上线档阈值与 `tools/gate-drafts.mjs` 不一致：本文件 ' + G5_MAX_DEPLOY + ' ‖ 那边 ' + m[1] +
      '\n   ⇒ 两处必须同一份（改阈值要一起改，否则池的判据与门说的不是一回事）。');
    process.exit(2);
  }
})();
function poolVerdictOf(id, pack, runPromote) {
  const v = promoteInfoOf(id, pack, runPromote);
  if (!v || v.verdict !== 'block') return v;
  if (!/G5/.test(v.blocks) || /G4/.test(v.blocks)) return v;        /* G4 与送盾一律不豁免 */
  const m = v.blocks.match(/夺冠\s*([0-9]+)\s*%/);
  if (!m || Number(m[1]) > G5_MAX_DEPLOY) return v;
  return { verdict: 'pass', blocks: v.blocks + ' ‖ **用户 10-12 裁定：G5 按上线档 ≤' + G5_MAX_DEPLOY +
    '% 算 ⇒ 本条不构成阻断**（严格档 25% 仍越线，如实留在左边）' };
}
/* 阻断分两类（**这是产品裁定，不是我这台工具自定的口味**）：
 *   · **硬闸**（送盾 > `HOLO_GIFT_MAX`/局 —— **现值 7.5 = 1.5/席 × 5 席**，10-20 用户裁定换掉的旧值是 6，见 `117c9028` ‖
 *     口径注意：`holoOtherPerGame` 是**每局全场合计**，不是每席，`promote` 自己写着"不可 --force"）⇒ 点名也不放行；
 *   · **行为闸**（G4 被一行脚本打穿 / G5 清不了防席）⇒ 自动成员拒绝，**点名成员放行并把越过的原话记进 note**。
 *     依据：用户 10-11 明确要求 K2 进池，而 K2 的阻断恰是 `G5[long] 防席夺冠 30% > 25%`
 *     ⇒ 若这里也一刀切，等于我用一条门槛覆盖了用户的点名。
 * ⚠ 附带印一句：`G5_MAX_DEPLOY = 40`（上线档，用户 10-03 裁定"G5 稍微差一点问题不大"）——**不拿它偷偷放宽判据**，
 *   只把"严格档不过 / 上线档合格"这件事说清楚，要不要按上线档算由用户裁。 */
function classifyBlock(blocks) {
  if (/送盾/.test(blocks)) return { kind: 'hard', why: '送盾（不可 --force 那一类）：' + blocks };
  if (/G4|G5/.test(blocks)) {
    const m = blocks.match(/夺冠\s*([0-9]+)%/);
    const deploy = m && Number(m[1]) <= G5_MAX_DEPLOY ? ' ‖ 按上线档 ≤' + G5_MAX_DEPLOY + '% 算**合格**（严格档 25% 越线只作记录）—— 用户 10-12 裁定' : '';
    return { kind: 'behavior', why: '行为闸：' + blocks + deploy };
  }
  return { kind: 'other', why: '其它阻断：' + blocks };
}

/* ---------- --audit：给门 D234 的机器可读一行（判 JSON 里的数，不判退出码 —— 管道会吃掉退出码） ---------- */
if (has('audit')) {
  /* 对照的是**当选判决窗口**（evalN 用几粒 seedBase ⇒ 带就多宽，默认 4 粒 ⇒ 5.8pt），跟着配置走不写死。
   *   ⚠ 它不是 arena 这把尺自己的噪声标定（两者剂量不同：evalN 720 局/粒 ‖ arena 每粒 528 局，由 176 局升级），
   *     所以这里的比法是"输入的摆动 vs 它要起作用的窗口"——别读成"arena 的带该是 5.8pt"。 */
  const BAND = bandFor(parseSelSeeds(undefined).k);
  const t = loadMap(), tr = trackedSet();
  const FL = readFloor();
  const byWid = {}; let untracked = 0, blockedAuto = 0, untestedProm = 0, seatKilled = 0, seatUnknown = 0, dupWid = 0, arenaUnknown = 0, arenaOverBand = 0;
  const tiers = {}; const bad = [];
  for (const r of t.rows) {
    const id = r[t.h.id], w = r[t.h.wid], p = r[t.h.path], tier = r[t.h.tier], inv = r[t.h.invited] === '1';
    tiers[tier] = (tiers[tier] || 0) + 1;
    (byWid[w] = byWid[w] || []).push(id);
    if (byWid[w].length > 1) { dupWid++; bad.push({ why: '同 wid 两枚成员', id: id + '/' + byWid[w][0] }); }
    if (!tr.has(p)) { untracked++; bad.push({ why: '不在 git', id: id }); }
    const pv = r[t.h.promoteVerdict];
    if (!inv && pv === 'block') { blockedAuto++; bad.push({ why: '自动成员体检 block', id: id }); }
    if (!pv || pv === 'untested') untestedProm++;   /* 12-20 R1220：缺体检=缺信息，invite 也不掩盖 */
    const sk = Number(r[t.h.seatKill]);
    if (!inv && sk > 0) { seatKilled++; bad.push({ why: '自动成员人席否决 ' + sk + ' 格', id: id }); }
    if (sk < 0) seatUnknown++;
    /* 第三道留痕的"没量过"判据：地板表里**没有这一行**、或有行但逐粒值算不出 σ（= 没量过，不许读成 0）。
     *   与判决窗口比的是**批间 σ**（`POOL-CONTRACT` §5.2：极差随批数增大，拿它当 σ 会把尺子看粗）。
     *   这道只计数、不进 exitCode —— 它的产品事实是"账本诚实"，不是"候选合格"。 */
    const fr = FL.get(id);
    if (!fr || !isFinite(fr.sd)) { arenaUnknown++; }
    else if (fr.sd > BAND) arenaOverBand++;
  }
  console.log(JSON.stringify({ members: t.rows.length, tiers: tiers, untracked: untracked, dupWid: dupWid,
    blockedAuto: blockedAuto, untestedAuto: untestedProm, seatKilledAuto: seatKilled, seatUnknown: seatUnknown,
    /* 前线原件表的在册态：1=在且进 git ‖ 0=在但**没进 git**（CI 里根本读不到 ⇒ 这条留痕是空话）‖ -1=还没跑过 */
    arenaFloor: existsSync(FLOOR_PATH) ? (isTracked(relative(ROOT, FLOOR_PATH).replace(/\\/g, '/')) ? 1 : 0) : -1,
    arenaUnknown: arenaUnknown, arenaOverBand: arenaOverBand, decideBandPt: BAND,
    modes: MODES, bad: bad.slice(0, 6) }));
  process.exitCode = (untracked || dupWid || blockedAuto || seatKilled || seatUnknown || untestedProm || arenaUnknown) ? 1 : 0;
  process.exit(process.exitCode || 0);
}
if (has('list')) {
  const t = loadMap(); const only = arg('tier', ''); const FL = readFloor();
  console.log('池成员 ' + t.rows.length + ' 枚' + (only ? '（tier=' + only + '）' : ''));
  for (const r of t.rows) if (!only || r[t.h.tier] === only) {
    const fr = FL.get(r[t.h.id]);
    console.log('  ' + (r[t.h.id] + '                ').slice(0, 16) + ' ' + r[t.h.tier] + ' · wid=' + String(r[t.h.wid]).slice(0, 8) +
      ' · 体检 ' + r[t.h.promoteVerdict] + ' · 人席否决 ' + (r[t.h.seatKill] === '-1' ? '没量过' : r[t.h.seatKill] + ' 格') +
      ' · 前线 ' + (fr && isFinite(fr.sd) ? fr.med + ' ±σ' + fr.sd + 'pt（' + fr.seeds + ' 粒 seed ‖ 极差 ' + fr.spread + 'pt，判读用 σ 不用极差：POOL-CONTRACT §5.2）' : (fr ? '表里有行但逐粒值读不出 σ ⇒ 没量过' : '没量过')) +
      (r[t.h.invited] === '1' ? ' · 点名越过门槛' : '') + ' · ' + r[t.h.path]);
  }
  process.exit(0);
}

/* ---------- --refresh：把表里已有行的"两道闸"重算一遍（人席/体检的数据常晚于入池那一刻到） ----------
 * 为什么必须有：入池时某枚可能 `seatKill=-1`（批表还没跑它）。没有这条模式的话，表会**永远停在"没量过"**，
 *   而 `D234` 只把"没量过"印出来不判红 ⇒ 一个没人回填的字段就是假象上的完整。 */
if (has('refresh')) {
  const t = loadMap();
  const seatFiles = arg('seat', 'pool-seat-90210.tsv,pool-seat-90211.tsv').split(',');
  const changes = []; let unknown = 0;
  for (const r of t.rows) {
    const before = r[t.h.promoteVerdict] + '/' + r[t.h.seatKill];
    const got = poolVerdictOf(r[t.h.id], r[t.h.path], has('run-promote'));
    /* ⚠ 查不到行**不许把已记录的裁决冲掉**（第一版就是这么干的：`pass/-1 → untested/-1`，
     *   同一类错的第二个副本是 `0 → -1`：只喂了新到的 mid/low 批表，hard 档量过的 0 被当成"没量过"抹掉）。
     *   表里的旧值来自上一次真跑，这张表里没有这行只说明"这批表没覆盖它"，
     *   不等于"它没被量过/它没过体检" ⇒ 保持原样，只有明确跑出来/查出来才覆盖。**没查到 ≠ 作废。** */
    if (got) r[t.h.promoteVerdict] = got.verdict;
    const sk = seatKillOf(r[t.h.wid], seatFiles);
    if (sk >= 0) r[t.h.seatKill] = String(sk);
    if (Number(r[t.h.seatKill]) < 0) unknown++;
    if (before !== r[t.h.promoteVerdict] + '/' + r[t.h.seatKill]) changes.push(r[t.h.id] + ' ' + before + ' → ' + r[t.h.promoteVerdict] + '/' + r[t.h.seatKill]);
  }
  if (has('dry')) { console.log('（--dry）要改 ' + changes.length + ' 行：\n   ' + (changes.join('\n   ') || '无')); }
  else { saveMap(t); console.log('✔ 已刷 champion-map/pool-members.tsv：改了 ' + changes.length + ' 行 ‖ 人席仍没量过的 ' + unknown + ' 枚');
    for (const c of changes) console.log('   · ' + c);
    if (changes.length) { syncChart(); syncSkillPage(); } }
  process.exit(0);
}

/* ---------- 退役（--retire=<id>；PLAN-2026-11-18-late 批 1e · 用户裁定「退池删 raw 留纯数字进图」）----------
 * 一条龙：摘池表行 → 把该枚的 skill-report raw JSON **整体挪到仓外隔离目录**（聚合纯数字已进 coords/registry 图列）
 * → 提示重烘 bundle。防「池表退了 raw 还在」的半截账。
 * ⚠ 两条在册规矩在这块重叠，取值取"同时满足"那一头（12-06 夜班 D-44）：
 *   11-18 的裁定要的是**仓库里不留退役件的 raw**；AGENTS §24 要的是**任何删除都不得物理抹除，必须按原相对路径整体挪仓外**
 *   （11-19 白班 `rmSync` 未先对账 registry.tsv，NVMe TRIM 让 800 枚在册权重不可恢复）。
 *   ⇒ 挪走而不是 `unlinkSync`：仓内干净、仓外可恢复，两头都不破。原先的 `unlinkSync` 版本造成过 12-06 一次手工回捞。
 * `--quarantine=<目录>` 可改落点（默认 `<仓名>-artifacts-quarantine/cleanup-<yyyymmdd>-retire/`）。 */
if (arg('retire', '')) {
  const rid = arg('retire', '');
  const t2 = loadMap();
  const rix = t2.rows.findIndex(r => r[t2.h.id] === rid);
  if (rix < 0) { console.error('⛔ --retire：池表里没有 ' + rid + '（现 ' + t2.rows.length + ' 枚）'); process.exit(2); }
  const row = t2.rows.splice(rix, 1)[0];
  saveMap(t2);
  syncPoolHistory(rid, row[1], row[3], row[7], new Date().toString());
  const rawPath = join(ROOT, 'champion-map', 'data', 'skill-report', rid + '.json');
  let rawNote = '（本就没有 raw）';
  if (existsSync(rawPath)) {
    let union = '—', at = '—';
    try { const d = JSON.parse(readFileSync(rawPath, 'utf8')); union = d.stage1 ? String(d.stage1.unionN) : '—'; at = (d.measuredAt || '').slice(0, 10); } catch (e) { /* 读不出也照挪：仓内不留坏文件，但也不许就地抹掉（§24） */ }
    const rel = relative(ROOT, rawPath).split(sep).join('/');
    /* 本地日期 + 带横杠：与仓里既有隔离区命名一致（`cleanup-2026-12-01-tk-fs4-retire` 那一族）。
     *   ⚠ 别用 `toISOString()` —— 那是 UTC，本机 UTC+8，凌晨收工的退役会落到"昨天"的目录里（12-06 05:1x 实测踩过）。 */
    const nowD = new Date();
    const day = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
    const qroot = arg('quarantine', '') || join(dirname(ROOT), basename(ROOT) + '-artifacts-quarantine', 'cleanup-' + day + '-retire');
    let dst = join(qroot, rel), k = 1;
    while (existsSync(dst)) dst = join(qroot, rel.replace(/\.json$/, '')) + '.' + (k++) + '.json';
    try {
      mkdirSync(dirname(dst), { recursive: true });
      renameSync(rawPath, dst);
    } catch (e) {
      console.error('⛔ 退役 raw 挪仓外**失败**（池表行已经摘了，别当没发生）：' + e.message
        + '\n   源   ' + rawPath + '\n   落点 ' + dst
        + '\n   ⇒ 请手工把它挪到该落点再继续；AGENTS §24 不许物理抹除（11-19 那 800 枚就是这么没的）');
      process.exit(3);
    }
    rawNote = '（raw 已挪仓外 ' + dst + ' ‖ 曾测于 ' + at + ' · 并集 ' + union + '/30；纯数字留在图列）';
  }
  console.log('✔ 退役 ' + rid + '（tier=' + row[3] + '，wid=' + String(row[1] || '').slice(0, 16) + '）已摘出池表；skill-report raw ' + rawNote);
  syncChart();
  syncSkillPage();
  console.log('   下一步：node tools/build-pool-bundle.mjs --split ‖ node champion-map/rebuild-map.mjs');
  process.exit(0);
}

/* ---------- 改档（--id=<id> --tier=<tier>，不带 --pack=）---------- */
if (arg('id', '') && arg('tier', '') && !arg('pack', '')) {
  const ID = arg('id', ''), TIER = arg('tier', '');
  if (!TIERS.includes(TIER)) {
    console.error('⛔ --tier= 只能是 ' + TIERS.join('|') + '（收到 ' + TIER + '）');
    process.exit(2);
  }
  const t = loadMap();
  const rix = t.rows.findIndex(r => r[t.h.id] === ID);
  if (rix < 0) {
    console.error('⛔ 改档未找到池成员 ' + ID + '（新入池请补 --pack=<路径>）');
    process.exit(2);
  }
  const row = t.rows[rix];
  const prevTier = row[t.h.tier];
  if (prevTier === TIER) {
    console.log('ℹ ' + ID + ' 已在 ' + TIER + ' 档，无需改档');
    process.exit(0);
  }
  const wid = row[t.h.wid], pack = row[t.h.path];
  const INVITE = has('invite') || row[t.h.invited] === '1';
  const SK = seatKillOf(wid, arg('seat', 'pool-seat-90210.tsv,pool-seat-90211.tsv').split(','), TIER);
  const PV = row[t.h.promoteVerdict] || 'untested';
  const soft = [], hard = [];
  if (PV === 'block') {
    const pi = poolVerdictOf(ID, pack, false);
    if (pi && pi.verdict === 'block') {
      const c = classifyBlock(pi.blocks || '');
      (c.kind === 'hard' ? hard : soft).push(c.why);
    }
  }
  if (SK > 0) soft.push('目标带人席否决 ' + SK + ' 格（band 对照）');
  if (hard.length) {
    console.error('⛔ 拒绝改档（硬闸）：' + hard.join(' ‖ '));
    process.exit(2);
  }
  if (soft.length && !INVITE) {
    console.error('⛔ 拒绝改档（自动成员未过目标带门槛；要点名加 --invite）：' + soft.join(' ‖ '));
    process.exit(2);
  }
  row[t.h.tier] = TIER;
  if (has('invite')) row[t.h.invited] = '1';
  if (SK >= 0) row[t.h.seatKill] = String(SK);
  const extraNote = arg('note', '').trim();
  if (extraNote) row[t.h.note] = row[t.h.note] ? (row[t.h.note] + ' · ' + extraNote) : extraNote;
  else if (has('invite') && soft.length) {
    const why = '点名改档越过：' + soft.join(' ‖ ');
    row[t.h.note] = row[t.h.note] ? (row[t.h.note] + ' · ' + why) : why;
  }
  t.rows.sort((a, b) => (TIERS.indexOf(a[t.h.tier]) - TIERS.indexOf(b[t.h.tier])) || a[t.h.id].localeCompare(b[t.h.id]));
  if (has('dry')) {
    console.log('（--dry：没写表）' + ID + ' 改档 ' + prevTier + ' → ' + TIER + ' ‖ seatKill=' + row[t.h.seatKill] + ' ‖ wid=' + String(wid).slice(0, 16));
    process.exit(0);
  }
  saveMap(t);
  syncPoolHistory(ID, wid, TIER, row[t.h.addedAt], '');
  const repPath = join(ROOT, 'champion-map', 'data', 'skill-report', ID + '.json');
  if (existsSync(repPath)) {
    try {
      const doc = JSON.parse(readFileSync(repPath, 'utf8'));
      if (doc.tier !== TIER) { doc.tier = TIER; writeFileSync(repPath, JSON.stringify(doc, null, 2) + '\n', 'utf8'); }
    } catch (e) { console.error('   ⚠ 同步 ' + repPath + ' tier 失败：' + e.message); }
  }
  console.log('✔ 改档完成：' + ID + '（' + prevTier + ' → ' + TIER + '，wid=' + String(wid).slice(0, 16) + '）');
  syncChart();
  syncSkillPage();
  console.log('   下一步：node tools/build-pool-bundle.mjs --split');
  process.exit(0);
}

/* 可训性读数（第六道留痕用的判据）：跑引擎自己那份 `training/proto2/selftest3.mjs`，逐腿读红绿。
 *   同一份实现，不另写孪生账（AGENTS §4）。返回 `{ redLegs, params, ms }`，拿不到读数返回 `{ error }`。 */
function trainCheck(absPack) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [join(ROOT, 'training', 'proto2', 'selftest3.mjs'), absPack],
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20, timeout: 240000 });
  if (r.error) return { error: r.error.message };
  const out = String(r.stdout || '');
  if (!out.includes('# selftest3')) {
    const last = String(r.stderr || '').split('\n').filter(Boolean).slice(-1)[0] || '(无 stderr)';
    return { error: '输出里没有 selftest3 的判定行（exit ' + r.status + '）⇒ ' + last };
  }
  const redLegs = [];
  for (const leg of ['A', 'B', 'C', 'D', 'E', 'F']) {
    const line = out.split('\n').find(l => l.trim().startsWith('腿' + leg + ' '));
    if (!line) return { error: '读不出腿' + leg + ' 的判定行（不许把"读不出"当"过"）' };
    if (line.includes('✘')) redLegs.push('腿' + leg);
  }
  if (!redLegs.length && r.status !== 0) return { error: '六腿都绿但 selftest3 退出码 ' + r.status + ' ⇒ 判定与退出码不一致，不猜' };
  return { redLegs, params: (out.match(/参数 (\d+)/) || [0, '?'])[1], ms: Date.now() - t0 };
}

/* ---------- 加入 ---------- */
const ID = arg('id', ''), PACK = arg('pack', ''), TIER = arg('tier', '');
if (!ID || !PACK || !TIERS.includes(TIER)) {
  console.error('⛔ 要 --id= --pack= --tier=' + TIERS.join('|') + '（查名单用 --list，给门用 --audit）'); process.exit(2);
}
const ABS = resolvePath(PACK, ROOT);
if (!existsSync(ABS)) { console.error('⛔ 包文件不在盘上：' + PACK); process.exit(2); }
const WID = widOf(readFileSync(ABS, 'utf8'));
if (!WID) { console.error('⛔ 解不出权重（这台工具不许把"读不出"当成"没重复"）：' + PACK); process.exit(2); }
const TR = trackedSet();
const t = loadMap();
const dup = t.rows.filter(r => r[t.h.wid] === WID);
if (dup.length) { console.error('⛔ 这一粒权重已经在池里了：' + dup.map(r => r[t.h.id] + '(' + r[t.h.tier] + ')').join(' ‖ ') +
  ' ⇒ 再加一枚只会让"池里有 N 枚"虚高（§E589：1443 文件 = 1130 粒）。要给同一个包换名字请改那一条的 id/path。'); process.exit(2); }
if (t.rows.filter(r => r[t.h.id] === ID).length) { console.error('⛔ 池里已有同名成员 ' + ID + '（改名请直接从表里删那条再来，别留两行）'); process.exit(2); }

const INVITE = has('invite');
/* ⚠ 查不到行 ⇒ `promoteInfoOf` 返回 **null**，门槛判的是字符串 `'untested'` ⇒ 不归一就是"没测过被当放行"
 *   （10-11 夜自测抓到：一枚查不到裁决的包就这么静默进了表）。null 与 'untested' 在这里是同一件事，必须合并。 */
const PI = poolVerdictOf(ID, PACK, has('run-promote')) || { verdict: 'untested', blocks: '' };
const PV = PI.verdict;
/* 每条 blocker 自带"点名能不能越过"的标记 ⇒ 能不能越过是**判据的属性**，不是调用时的口味 */
const hard = [], soft = [];
/* 12-21 夜班新增第六道留痕（**可训性**）：`promote --dry` 与 2P/人席全都只跑前向，一枚**解析梯度与数值梯度
 *   对不上**的权重可以一路通过在册一切门（`FINDING-2026-12-21` §十一实测：`V3-S2-T2E-MULTI` 的体检是 `exit=0 PASS`，
 *   而 `selftest3` 腿C 报 7081 个参数错位、rel 1.5e-1）。它进池以后 `ppo-train` 会直接
 *   `⛔ 上游梯度预检未过 ⇒ 不启动`（§十二 实测拦下 5 枚现役件）⇒ **这枚永远修不动**，只能退役。
 *   判据用引擎自己那份 `training/proto2/selftest3.mjs`（不另写一份实现，AGENTS §4）：
 *   跑不成 = 缺信息 = **硬闸**（`--invite` 也不能越过，§3 反静默兜底）；跑通但有红腿 = **软闸**，
 *   点名可越过（"我知道它修不动、就是要它这一票"是合法取舍，但要留痕）。
 *   ⚠ 排在 `seatKillOf` 之前：人席表代次那道闸是 `process.exit(2)`，放在它后面就永远看不到这一行。 */
{
  const ST = join(ROOT, 'training', 'proto2', 'selftest3.mjs');
  if (!existsSync(ST)) {
    hard.push('可训性量具不在盘上（' + relative(ROOT, ST) + '）⇒ 判不了，缺信息不许入池，--invite 也不能越过');
  } else {
    const st = trainCheck(ABS);
    if (st.error) hard.push('可训性读数拿不到（selftest3 跑不成：' + st.error.slice(0, 120) + '）⇒ 缺信息不许入池，--invite 也不能越过');
    else if (st.redLegs.length) { console.log('可训性 selftest3 ✘ ' + st.redLegs.join('/') + ' 红（' + st.ms + 'ms ‖ 参数 ' + st.params + '）'); soft.push('不可训（selftest3 ' + st.redLegs.join('/') + ' 红 ⇒ `ppo-train` 会拒绝在这枚上继续训练，入池后任何修复臂都开不了）'); }
    else console.log('可训性 selftest3 ✔ 全绿（六腿 ' + st.ms + 'ms ‖ 参数 ' + st.params + '）');
  }
}
const SK = seatKillOf(WID, arg('seat', 'pool-seat-90210.tsv,pool-seat-90211.tsv').split(','), TIER, { mode: 'add', wid: WID, tier: TIER });
if (!TR.has(PACK)) hard.push('包文件不在 git 里 ⇒ CI 与干净克隆看不见这枚 ⇒ 先跑：git add -f ' + PACK);
if (PV === 'block') { const c = classifyBlock(PI.blocks); (c.kind === 'hard' ? hard : soft).push(c.why); }
if (PV === 'untested') hard.push('没过上槽体检（untested：缺体检读数 = 缺信息，缺信息不许入池，--invite 也不能越过；要现在跑加 --run-promote）');
if (SK > 0) soft.push('人席否决 ' + SK + ' 格（参照：' + (REF === 'band' ? '**本带同伴**（§E598 裁定 A）' : '现役（老口径）') + '；§E531 两批同号 ≥20pt；引用时须带 §E587 的检出力脚注）');
if (SK < 0) hard.push('缺人席读数（批表里没这枚 ⇒ seatKill=-1，不是 0）：缺信息不许入池，--invite 也不能越过');
/* 12-19 用户点名（「2p 你可以按照 b 做」→ 复核后收窄）：2P 考卷在**入池当刻**升为阻断，但只拦
 *   "别人做得到而它做不到"的两类（判据只有 `p2-baselines.mjs:gate2P` 一份）：
 *     ① 结构性零：该格 0 胜 ‖ 池内同格中位数 ≥50%（同池成员普遍打得过这个脚本，只有它被彻底打死）；
 *     ② 成片落后：≥3 格低于"池内同格 P10 − 自己那格的 1.96SE"。
 *   为什么不是绝对口径（每格 >50%）：那是**考卷型门**——20 个基准本是相克表，12-19 实扫现役 27 枚按绝对
 *   旧口径有 4 枚不合格，而 12-09 的在册裁定写的是"2P 只比**不多出明显缺陷**"。
 *   为什么装在 pool-add 而不是 promote --dry：普查一次要扫几十上百枚（12-17 夜班 76 枚），入池才是一枚一次；
 *   并且本条**不追溯**在册成员（拿今天的尺追判昨天入池的包 = 因量具换代而莫名掉人）。
 *   剂量 80 局/格（40 局下 0% 与 2.5% 同形，§158）；分布缺失/考卷跑不成一律算**硬闸**（没量过 ≠ 过关）。 */
{
  const DIST = join(ROOT, 'champion-map', 'data', 'page', 'pool-2p-dist.tsv');
  if (!existsSync(DIST)) {
    hard.push('2P 闸没有分母（缺 champion-map/data/page/pool-2p-dist.tsv ⇒ 先跑 node tools/pool-2p-dist.mjs；缺分布**不许**退化成绝对 50%，那等于换一把尺）');
  } else {
    const ex = spawnSync(process.execPath, ['tools/promote-champion2p.mjs', '--pack=' + PACK, '--games=80', '--json'],
      { cwd: ROOT, encoding: 'utf8', timeout: 20 * 60 * 1000, maxBuffer: 1 << 24 });
    const ln = String(ex.stdout || '').split('\n').find((x) => x.startsWith('@@JSON@@'));
    if (ex.status !== 0 || !ln) {
      hard.push('2P 考卷没跑成（rc=' + ex.status + '）⇒ 没量过 ≠ 过关：' + String(ex.stderr || '').replace(/\n/g, ' ').slice(0, 150));
    } else {
      const j = JSON.parse(ln.slice(8));
      const g = gate2P(j.per, j.games, loadPool2P(join('champion-map', 'data', 'page', 'pool-2p-dist.tsv')));
      console.log('   2P 入池闸：' + g.verdict.toUpperCase() + ' —— ' + g.why + '（' + g.games + ' 局/格 ‖ 相对现役池分布）');
      if (g.verdict === 'unjudged') hard.push('2P 闸判不出结论：' + g.why);
      else if (g.verdict === 'block') soft.push('2P 闸越过：' + g.why);
    }
  }
}

/* 2026-12-20 R1220 事故：缺在册读数（没跑 measure-point --bake 就 pool-add）必须硬失败。
 * 复用 audit-register-coverage（在册表清单的唯一实现）：用临时的一行 pool 表调它，缺任何表就 exit 7。 */
{
  const pf = join(ROOT, 'scratch', '.pool-add-preflight-' + process.pid + '.tsv');
  const prow = new Array(COLS.length).fill('');
  prow[t.h.id] = ID; prow[t.h.wid] = WID; prow[t.h.path] = PACK; prow[t.h.tier] = TIER;
  prow[t.h.invited] = INVITE ? '1' : '0'; prow[t.h.promoteVerdict] = PV; prow[t.h.seatKill] = String(SK);
  mkdirSync(dirname(pf), { recursive: true });
  writeFileSync(pf, COLS.join('\t') + '\n' + prow.join('\t') + '\n');
  let au;
  try { au = spawnSync(process.execPath, ['tools/audit-register-coverage.mjs', '--pool=' + pf], { cwd: ROOT, encoding: 'utf8', timeout: 120000, maxBuffer: 1 << 24 }); }
  finally { try { rmSync(pf, { force: true }); } catch (e) { /* ignore */ } }
  if (!au || au.status !== 0) {
    const det = String((au && (au.stdout || au.stderr)) || '').trim().split('\n').filter((x) => x.includes(ID) || x.includes('缺口') || x.includes('缺读数')).slice(0, 4).join(' ‖ ').slice(0, 400);
    hard.push('缺在册读数表（audit-register-coverage exit=' + (au ? au.status : 'spawn-fail') + '）：先跑 node champion-map/pipeline/measure-point.mjs --pack=' + PACK + ' --id=' + ID + ' --ver=2.0 --bake 补齐（readings/unified/projections/features/feasibility/registry/arenaB/exam4n/noise）' + (det ? '：' + det : ''));
  }
}
if (!(Number(arg('arena', 6)) > 0)) hard.push('缺前线读数：--arena=0 跳过 ⇒ arena-noise-floor-' + ARENA_EPOCH + '.tsv 里没有这枚（缺信息不许入池；去掉 --arena=0，默认 --arena=6 约 24s）');
console.log('== 加入冠军池 ==');
console.log('   id=' + ID + ' · wid=' + WID.slice(0, 16) + ' · tier=' + TIER + (INVITE ? ' · 点名' : ''));
console.log('   上槽体检：' + PV + (PI.blocks ? '（' + PI.blocks.slice(0, 90) + '）' : '') +
  ' ‖ 人席否决：' + (SK < 0 ? '没量过（批表里没这枚）' : SK + ' 格'));
if (hard.length) { console.error('\n⛔ 拒绝入池（硬闸，点名也不放行）：\n   · ' + hard.join('\n   · ')); process.exit(2); }
if (soft.length && !INVITE) { console.error('\n⛔ 拒绝入池（自动成员要过两道闸；要点名进就加 --invite，越过的原话会记进表）：\n   · ' + soft.join('\n   · ')); process.exit(2); }
if (soft.length) console.log('   ⚠ 点名越过：' + soft.join(' ‖ '));
const NOTE = arg('note', '') + (INVITE && soft.length ? ' · 点名越过：' + soft.join(' ‖ ') : '');
/* 第三道留痕（头注⑤）：现场算 k 粒 seedBase 的中位与极差（k=6 约 24s）。
 *   2026-12-20 R1220 事故后：缺读数=缺信息 ⇒ 硬失败。--arena=0 或跑不成直接 exit 2（不再只吼一声放过）。 */
const AK = Number(arg('arena', 6));
if (AK > 0) {
  const f = arenaFloorOf(PACK, ID, AK);
  if (f.err) { console.error('⛔ 前线读数没量成 ⇒ 这枚在地板表里没有行（缺信息不许入池，先跑 arena-noise-floor）：' + f.err); process.exit(2); }
  else {
    try { appendFloor(f); console.log('   前线读数（24 锚联盟 · page 剂量 · ' + AK + ' 粒 seed）已落 data/arena-noise-floor-' + ARENA_EPOCH + '.tsv：' +
      'B=' + f.med + 'pt ‖ 极差 ' + f.spread + 'pt ‖ 当选判决窗口 ' + bandFor(parseSelSeeds(undefined).k) + 'pt'); }
    catch (e) { console.error('⛔ 地板表接不下这条记录（剂量与表不符）：' + e.message); process.exit(2); }
  }
} else console.log('   前线读数：--arena=0 跳过 ⇒ 地板表里没有这枚（没量过）');
const row = [ID, WID, PACK, TIER, INVITE ? '1' : '0', PV, String(SK), new Date().toString(), NOTE];
if (has('dry')) { console.log('（--dry：没写表）将落这一行：\n   ' + COLS.join(' | ') + '\n   ' + row.join(' | ')); process.exit(0); }
t.rows.push(row);
t.rows.sort((a, b) => (TIERS.indexOf(a[3]) - TIERS.indexOf(b[3])) || a[0].localeCompare(b[0]));
saveMap(t);
syncPoolHistory(ID, WID, TIER, row[7], '');
console.log('✔ 已写 champion-map/pool-members.tsv（现 ' + t.rows.length + ' 枚）');
if (has('run-promote')) {
  const ps = spawnSync(process.execPath, [join(ROOT, 'champion-map', 'promscan.mjs')], { cwd: ROOT, encoding: 'utf8' });
  if (ps.status === 0) console.log('   ✔ 已同步 champion-map/data/page/promote.tsv');
  else console.error('   ⚠ promscan 同步失败：' + String(ps.stderr || '').slice(0, 160));
}
console.log('   下一步：node tools/build-pool-bundle.mjs --split（整表 + 页面懒加载清单/分片）‖ node tools/pool-2p-dist.mjs（成员集变了 ⇒ 2P 闸的分母要重算，见 p2-baselines 的"分布是条款"）');
/* 入池触发强度层（用户 11-18 裁定「要进池的时候再跑后面的强度层等东西」）：
 * 先 Stage 1 观察层（Stage 2 的技能选择门依赖它）再 Stage 2 强度层，产物 = data/skill-report/<id>.json。
 * --no-census 跳过（离线补测场景）；跑失败**不阻断入池**（入池判据在 promote/seat 闸，普查是证据不是闸）但必须吼。 */
if (!has('no-census')) {
  console.log('   [skill-report] 入池普查（Stage 1 观察 + Stage 2 强度）…');
  for (const stg of [1, 2]) {
    const cp = spawnSync(process.execPath, [join('tools', 'pool-skill-report.mjs'), '--stage=' + stg, '--pack=' + ID], { cwd: ROOT, encoding: 'utf8' });
    if (cp.status !== 0) console.error('   ⚠ [skill-report] stage' + stg + ' 没跑成（不阻断入池，事后可手动补：node tools/pool-skill-report.mjs --stage=' + stg + ' --pack=' + ID + '）：' + String(cp.stderr || '').slice(0, 160));
    else console.log(String(cp.stdout || '').trim().split('\n').map(l => '   ' + l).join('\n'));
  }
}

/* 12-17 夜班：入池当刻把「这枚把池子拉近了多少」印出来（用户 12-16 口径④：多样性是主目标，别让入池动作悄悄磨掉它）。
 * **只记录、不阻断**：README 里那句「JSD<0.02 为 0 对」是描述性数字，不是在册判据；要不要升成硬闸属改在册判据，等白班/用户裁。
 * 实现只许一份：这里直接调 tools/pool-behavior-distance.mjs --candidate=，本文件不复算 JSD。 */
{
  const dd = spawnSync(process.execPath, [join('tools', 'pool-behavior-distance.mjs'), '--candidate=' + ID], { cwd: ROOT, encoding: 'utf8', timeout: 10 * 60 * 1000 });
  if (dd.status !== 0) console.error('   ⚠ [牌面距离] 没跑成（不阻断入池，事后可手动补：node tools/pool-behavior-distance.mjs --candidate=' + ID + '）：' + String(dd.stderr || '').slice(0, 160));
  else {
    const keep = String(dd.stdout || '').split('\n').filter((l) => /^候选 |^对照基线|^  ⇒/.test(l)).slice(0, 3);
    for (const l of keep) console.log('   [牌面距离] ' + l.trim());
    if (!keep.length) console.error('   ⚠ [牌面距离] 跑成了但没抓到候选行 ⇒ 该工具读数格式变了，去看原文');
  }
}
syncChart();
syncSkillPage();
