/*#np-part-header
{"file":"tools/gates/ship-pool.mjs","part":"ship-pool","group":"ship","ranges":[[12021,12291]],"gates":[12021],"patched":[]}
#np-part-header-end*/
import { makeCtx, NP_GATE_FILES, npSourceAll } from './_ctx.mjs';
import { poolSeatSignature, seatPairVintageErrors } from '../../champion-map/seat-rule.mjs';
/* 前导里的全部具名绑定原样接回（自由变量照原样解析 ⇒ 门体零改动）。 */
const {
  existsSync, readFileSync, readdirSync, statSync, mkdtempSync,
  mkdirSync, writeFileSync, rmSync, copyFileSync, tmpdir,
  join, createHash, _spawnSync, T3P_ENTRY, spawnSync,
  parsePairTable, makeGuardCost, resolveOutPath, loadSlotId, sigOf,
  LADDER_CLAIM, pushTarget, hardwiredLine, widOfArr, seatRd,
  seatKillIndex, pairHasBase, classifyDefenseWindow, defenseQuality, formatQuality,
  parseQuality, formatQualityRecord, AUDIT, PS, PF_FRONT,
  spawnCached, inputHash, cacheStats, cacheDir, spawnNC,
  spawnBatch, RGAIN, OPP_SPECS,
  conc, fieldProfile, tallyPick, WIN, loadPool,
  selfTest, vm, isChampOpp, loadChampParams, makeChampOppResolver,
  makeShapeScorer, rulesFingerprint, fingerprintOfBundle, pickBestByExam, regressionsOf,
  fixesOf, INCUMBENT_TAG, rejectDegenerateWinners, vetoBy3p, bandPickByLand,
  bandPickByUsage, rejectNarrowWinners, COLLAPSE_LINE, SEL_BASE0, SEL_STRIDE,
  SEL_SEEDS_DEFAULT, parseSelSeeds, selBase, selBases, scoreRuns,
  selNote, selGapNote,
  measureAll, KR_LIB, detectDarkKnobs, readKeysOf, wallCapExceeded,
  wallCapOf, sb, sandbox, stanceProfile, aggressionProfile,
  feasibilityOf, attackAttribution, feasPlan, FEAS_N_DEFAULTS, nullSpreadQuantile,
  g4ExceptionOk, G4FROZEN, unrunDisposition, UNRUN_KINDS, R,
  S, X, Play, T, Bots,
  Pol, mulberry32, Skip, needArtifacts, FIXTURE_PACK,
  ok, eq, SEL_PIN, randChooser, CLI_ARM_BASELINE,
  fnBody,
} = makeCtx();
/* 每个门单元的**原始行号**（与下面 register() 里 t() 的调用次序一一对应）⇒ runner 按它排序执行。 */
export const ords = [12021];
/* ⚠ 本文件**不执行**任何门：只把 [[原始行号, 门名, 门函数]] 交给 runner 的 t()。 */
export function register(t) {
t('D234 §E590 冠军池装配契约：成员必须在册 · bundle 与表同权重 · 自动成员不许带伤 · 抽签可复现 · 降级必须说话', function () {
  const TS = 'champion-map/data/page/pool-members.tsv', BD = 'js/bundled-champion-pool.js';
  const AU = spawnSync(process.execPath, ['tools/pool-add.mjs', '--audit'], { encoding: 'utf8', timeout: 600000 });
  const aLine = String(AU.stdout || '').trim().split('\n').filter(l => /^\{/.test(l)).pop();
  ok(!!aLine, '① `pool-add --audit` 必须吐出机器可读那一行（stdout 尾部：' + String(AU.stdout || AU.stderr || '').slice(-220) + '）');
  const A = JSON.parse(aLine);
  ok(existsSync(TS), '① 池真源表不在：' + TS + ' ⇒ 池机制被引用了但根本没接');
  /* ⑯ 可训练性边界（2026-12-21 用户裁定；同日四轮全量事故后的防混淆钉）：
   *   池供对局：可训练性不是资格、不是体检项、不是留痕列。`pool-add` 不得在入池或 audit 路径调用训练预检；
   *   它的唯一消费者是梯度训练入口自己的预检。误把 selftest3 红读成「池红」曾反复让 AI 建议顶替/冻结候选。 */
  ok(!/selftest3|trainCheck|training\/proto2/.test(readFileSync('tools/pool-add.mjs', 'utf8')),
    '⑯ 池入口不得含训练梯度预检：pool-add 不调用 selftest3/训练量具（训练资格只在 ppo/pg/supfit 开臂预检里判）');
  ok(!Object.keys(A).some(k => /train|selftest/i.test(k)),
    '⑯ `pool-add --audit` 不得输出可训练性字段：池审计的 pass/fail 只看行为/人席/题面；实测键 ' + Object.keys(A).join(','));
  eq(A.untracked, 0, '① 有 ' + A.untracked + ' 枚成员的文件不在 git 里 ⇒ CI 里这枚不存在（最坏几处：' + JSON.stringify(A.bad) +
    '）⇒ 跑 `git add -f <那几枚>` 再重烘 bundle');
  eq(A.dupWid, 0, '① 同一粒权重占了 ' + A.dupWid + ' 个成员 ⇒ "池里有 N 枚"会虚高，而抽签会连着抽到同一颗（§E589：1443 文件 = 1130 粒）');
  eq(A.blockedAuto, 0, '③ 自动成员里有 ' + A.blockedAuto + ' 枚被进池体检判 block（送盾/G4/G5）⇒ 自动挑出来的包必须过体检，要点名请走 --invite');
  eq(A.seatKilledAuto, 0, '③ 自动成员里有 ' + A.seatKilledAuto + ' 枚被人席杀刀判死（§E531 两批同号 ≥20pt）⇒ 它已经给人类送分了');
  ok(Number.isInteger(A.invited) && Number.isInteger(A.invitedBlocked) && Number.isInteger(A.invitedSeatKilled),
    '①a `pool-add --audit` 必须显式输出 invited 例外计数（invited/invitedBlocked/invitedSeatKilled）；否则 bad=[] / blockedAuto=0 会被误读成全池无伤');
  ok(A.invitedBlocked >= 0 && A.invitedBlocked <= A.invited && A.invitedSeatKilled >= 0 && A.invitedSeatKilled <= A.invited,
    '①a invited 例外计数必须自洽：invited=' + A.invited + ' invitedBlocked=' + A.invitedBlocked + ' invitedSeatKilled=' + A.invitedSeatKilled);
  eq(A.mxMissing, 0, '①b 池成员缺 MxC/MxCL/MxSkE/MxSkU 的 ' + A.mxMissing + ' 枚（' + (A.mxMissingIds || []).join(',') +
    '）⇒ 图上“当选键”“跨环境技能”会显示未测。先对这些枚补 mixedfix（measure-point --reuse --no-add --skip-proj 只跑缺的 mx 任务）并回写 unified；pool-batch-swap 已禁止 --skip-mx 新入池满带过去。');
  /* ⑭ 11-18 第三道留痕（前线读数 · 记录腿）。**读数本身不许在这里阻断**（它是"看得见"，不是"合不合格"），
   *   这条判的是两件事：原件表进没进 git（CI 读不到的原件 = 这条留痕在 CI 上是空话）‖ 接线断没断
   *   （字段被改名/删掉 ⇒ `undefined ≠ 1` 立刻红，这一格才不是恒绿装饰）。
   *   三态：1 在且进 git ‖ 0 在但没进 git ‖ -1 从没跑过。 */
  eq(A.arenaFloor, 1, '⑭ 前线读数原件的在册态=' + A.arenaFloor +
    '（1=在且进 git ‖ 0=在但**没进 git** ⇒ CI 里根本读不到 ‖ -1=从没跑过）⇒ 跑 node tools/arena-noise-floor.mjs，再 git add champion-map/data/arena-noise-floor-<epoch>.tsv');
  console.log('   ⚑ 池成员 ' + A.members + ' 枚 ' + JSON.stringify(A.tiers) +
    ' ‖ 体检没量过的自动成员 ' + A.untestedAuto + ' 枚 ‖ 人席没量过的 ' + A.seatUnknown + ' 枚（**没测 ≠ 过关**）' +
    ' ‖ 前线没量过的 ' + A.arenaUnknown + ' 枚 ‖ 批间 σ 超当选判决窗口 ' + A.decideBandPt + 'pt 的 ' + A.arenaOverBand + ' 枚（σ 口径见 POOL-CONTRACT §5.2，不用极差；超了就只能看，不能当排序键）' +
    ' ‖ invited 例外 ' + A.invited + ' 枚（体检 block ' + A.invitedBlocked + ' · 人席 kill ' + A.invitedSeatKilled + '）' +
    ' ‖ Mx四列未测 ' + A.mxMissing + ' 枚');

  /* ② bundle 与表同权重：读 bundle（committed）里的内嵌权重**重算** wid，再与表逐条对 —— 只比"两边都写着同一个字符串"是抓不到"表改了没重烘"的 */
  ok(existsSync(BD), '② 池 bundle 不在：' + BD + ' ⇒ 跑 node tools/build-pool-bundle.mjs');
  const bt = readFileSync(BD, 'utf8');
  const raw = AUDIT.extractJsonObject(bt, 'global.EPIRUS_CHAMPION_POOL');
  ok(!!raw, '② bundle 里找不到 `global.EPIRUS_CHAMPION_POOL = {…}`（生成格式被人改了 ⇒ 页面加载会静默拿不到池）');
  const BO = JSON.parse(raw);
  const TL = readFileSync(TS, 'utf8').replace(/\r/g, '').replace(/\n+$/, '').split('\n');
  const th = Object.fromEntries(TL[0].split('\t').map((x, i) => [x, i]));
  const trows = TL.slice(1).map(l => l.split('\t'));
  eq(BO.members.length, trows.length, '② bundle 有 ' + BO.members.length + ' 条而表有 ' + trows.length + ' 条 ⇒ 表改过没重烘 bundle');
  for (const m of BO.members) {
    const w = widOfArr(m.pack && m.pack.a);
    ok(w === m.wid, '② bundle 里 ' + m.id + ' 的**内嵌权重**算出 wid=' + w + '，但它自己写着 ' + m.wid + ' ⇒ 嵌的是另一枚');
    const row = trows.filter(r => r[th.id] === m.id)[0];
    ok(!!row, '② bundle 里的 ' + m.id + ' 在表里没有这一行（bundle 过期或手改）');
    if (row) { eq(row[th.wid], m.wid, '② ' + m.id + ' 的 wid 表与 bundle 不一致'); eq(row[th.tier], m.tier, '② ' + m.id + ' 的 tier 表与 bundle 不一致'); }
  }
  const loaderProbe = spawnSync(process.execPath, ['tools/probe-pool-loader.mjs'], { encoding: 'utf8', timeout: 30000 });
  eq(loaderProbe.status, 0, '② HTTP 懒加载必须顶住晚到分片与 wid 不符：' +
    String(loaderProbe.stdout || loaderProbe.stderr || '').trim().slice(-500));

  /* ④⑤ 抽签：产品与量具必须跑同一份实现 ⇒ 拿 sandbox 里的 `js/pool-draw.js`（不是在本文件里再抄一遍抽签） */
  const W = sandbox(process.cwd());
  const PD = W.EpirusPoolDraw;
  ok(PD && typeof PD.compose === 'function' && typeof PD.rng === 'function',
    '④ `js/pool-draw.js` 必须进 `audit-lib.mjs` 的 `CORE` 名单 ⇒ 否则门、量具、页面跑的是三份不同的抽签');
  const lite = trows.map(r => ({ id: r[th.id], wid: r[th.wid], tier: r[th.tier] }));
  ok(lite.length >= 2, '④ 这一份名单不足 2 枚 ⇒ 抽签在数学上必然全同（用户裁定不许）：先补齐成员再谈装配');
  const same = JSON.stringify(PD.compose(lite, 4, PD.rng(20261011))), again = JSON.stringify(PD.compose(lite, 4, PD.rng(20261011)));
  eq(again, same, '④ 同 seed 重放得到不同组成 ⇒ 抽签吃了别的东西（时间/上一个局的状态），所有池读数当场作废');
  let allSame = 0, distinctSum = 0;
  const seen = {};
  for (let s = 1; s <= 40; s++) {
    const c = PD.compose(lite, 4, PD.rng(s * 7919));
    eq(c.seats.length, 4, '④ 五席桌必须恰好分到 4 枚 AI 成员（实测 ' + c.seats.length + '）');
    if (c.allSame) allSame++;
    distinctSum += PD.distinct(c.seats);
    seen[c.seats.map(x => x.id).sort().join('+')] = 1;
  }
  eq(allSame, 0, '④ 40 个 seed 里有 ' + allSame + ' 场四席全同 ⇒ 违反裁定②"可以有重复，但别全同"');
  ok(distinctSum / 40 >= 3.5, '④ 平均不同枚数 ' + (distinctSum / 40).toFixed(2) + ' < 3.5 ⇒ 抽签退化成"基本同一枚"，多样性没进来');
  ok(Object.keys(seen).length >= 8, '④ 40 场只出现 ' + Object.keys(seen).length + ' 种组成 ⇒ "随机抽"名不副实（多样性检查，不是口味）');
  const e = PD.compose([], 4, PD.rng(1));
  eq(e.degraded, 'empty', '⑤ 空池必须报 degraded=empty（不报 ⇒ 页面会"看起来正常"地没有 AI）');
  eq(e.seats.length, 0, '⑤ 空池不许凑席位');
  const one = PD.compose([lite[0]], 4, PD.rng(1));
  ok(one.allSame && one.degraded === 'single-member-tier',
    '⑤ 档内只有 1 枚时全同是数学必然 ⇒ 必须**说出来**（degraded=single-member-tier），静默就是骗玩家');

  /* ⑥ 契约的三处读者必须存在且各就各位：产品取包点、量具、真源表 —— 少一个就是"文档写了但没人执行"。
   *   ⚠ 这里**原本还有一条** `POOL-CONTRACT.md` 里必须出现"逐席"的正向钉措辞腿，10-12 摘掉了：
   *     ① 它违反 METHODOLOGY 第 89 条（10-06 用户点名：文档面只许钉"指向不存在的东西"，不许钉"某句话必须出现"，后者同时造假绿与假红），
   *        而且是全库 278 条里**唯一**一条 C 类（`node tools/gate-audit-vacuous.mjs` 报 C=1 就报到我这条上）；
   *     ② 按第 127 条判"摘了丢不丢覆盖"是**全仓**判的：`docs/POOL-CONTRACT.md` 被 12 处活引用面指着
   *        （`js/ui/ui.js` / `js/train/bots.js` / 生成的 bundle 头 / `tools/audit-lib.mjs` / `build-pool-bundle` 的两条警告 …），
   *        而 `D230` 会把"活引用面里的 `docs/**.md` 指针落空"当场判红 ⇒ 删文档这件事**已经有人守**，我这条只是把措辞也钉死。
   *     ⇒ 保留下面三条**行为/接线**腿（量具存在、必须走 `chooserFor`+`js/pool-draw.js`、必须用共享人类原型表）。 */
  const PB = 'tools/probe-pool.mjs';
  ok(existsSync(PB), '⑥ 池形态的量具不在：' + PB + ' ⇒ 旧尺的缺省装配没被动过，池读数无处来');
  const pbs = readFileSync(PB, 'utf8');
  ok(pbs.indexOf('chooserFor') >= 0 && pbs.indexOf('EpirusPoolDraw') >= 0,
    '⑥ 量具必须走 `duelAssembly` 的 `chooserFor` + `js/pool-draw.js` ⇒ 自己写一份对局循环就是第二份实现（规矩：单一来源）');
  ok(pbs.indexOf('humanPrototypes') >= 0, '⑥ 量具必须用共享的人类原型表（`audit-lib.humanPrototypes`）⇒ 与 `probe-human-seat` 不同原型 = 两个数不能并排读');

  /* ⑥b §E631（v1.7.83）：**主体席那把尺真跑两遍**。上面三条钉的是"文件里有没有那几个词"——
   *   按 METHODOLOGY 第 89 条那只是接线证据，不是行为证据 ⇒ 补两条会算数的：
   *     · 同一枚包坐两臂 ⇒ 逐批配对差必须**恰好 0**（仪器自证①；两臂没共用盐/阵容就 exit 8）
   *     · `rand` 坐主体席 ⇒ 必须明显低于参照（公平份额锚；接反了就 exit 8）
   *   ⚠ 判"跑成"不许只看退出码（`D233` / v1.7.62 同一条纪律）⇒ 三条输出行都得点名，
   *     否则"跳过了自证还报绿"这件事又没人守。夹具一律用**在册**包（tracked，干净克隆读得到；
   *     不拿两颗活槽当夹具 —— 会换主人的指针不是夹具，R3 普查那条）。
   *   v1.8.45（11-06 夜）：`probe-pool` 的"库"= **池 bundle**（主体/参照都得是池成员）⇒ 2.0 池上桌后
   *   夹具换成**新池成员**（tracked：`docs/artifacts/2p0-pool/D1200-s13.bak`；`FIXTURE_PACK` 不动——
   *   它被 61 处属性级断言钉着，换它 = 另一件事）。
   *   11-06 晨：原候选 L5-1200-s13 实测主体席只有 10%，随机席 20%，锚会因夹具过弱而假红；
   *   D1200-s13 同条件实测 27.5% vs 12.5%，故统一用它。
   *   2026-11-13：优先级/镜面/避雷针/地雷规则结算重构后 KDG-B-Q-s13 与 rand 打平（15.83% vs 15.83%），
   *   改用同池在册 hard 成员 WSEL9-200（⑥b 25.00% vs rand 15.83% 差 -9.17pt；⑥c 22.50% vs 14.17% 极差 8.33pt）。
   *   2026-11-26（v2.1.33）：hard 全员换代为 2.0/obs6 且 FS-DR 替换 FC-G1 后，旧 v7 夹具 WSEL9-200 对现役 hard 跌至 6.67% < rand 7.50%；
   *   按 AGENTS §10 提案并经用户批准，改用在册现役 hard 成员 DR-R3E.bak（⑥b 22.50% vs rand 6.67% 差 -15.83pt；⑥c 15.83% vs 7.50% 极差 8.33pt）。
   *   2026-12-03（v2.2.5）：DR-R3E 在 v2.2.4 下调至 soft 且新 hard 成员入池后跌至 9.17% < rand 11.67%（低于 5 席公平份额 20.0%）；
   *   按 AGENTS §10 提案并经用户批准，改用在册现役 hard 成员 DGW64-PPO.bak（⑥b 21.67% vs rand 3.33% 差 -18.33pt；⑥c 21.67% vs 5.83% 极差 15.83pt）。
   *   2026-12-06（v2.2.10 · D-43）：`COMBO5K-MULTI-PPO` 进 hard 带后 DGW64-PPO 主体席只剩 **10.00%** 而 `rand` **14.17%** ⇒ 锚接反（⑥b 的绝对刻度失效）。
   *   夜班按 AGENTS §23 直接执行并留痕（§10 的在册夹具面）：改用同池在册 hard 成员 `A6W64-MINE-PPO.bak`
   *   （⑥b 35.83% vs rand 6.67% 差 -29.17pt；四枚候选余量：COMBO2P-TRANS -24.17 ‖ DG-PG2-ECO-A6 -7.50 ‖ COMBO5K-MULTI -6.67）。
   *   ⚠ 顺带记一条池账：`DGW64-PPO` 连"随机席"都打不过 ⇒ 它是下一次换池的**首选落点**（0 缺口键 ‖ 无独占）。 */
  const POOL_FIXTURE = 'docs/artifacts/A6W64-MINE-PPO.bak';
  const prPair = spawnSync(process.execPath, [PB, '--subject=' + POOL_FIXTURE, '--ref=' + POOL_FIXTURE,
    '--batches=6', '--games=20', '--modes=multi'], { encoding: 'utf8', timeout: 300000 });
  eq(prPair.status, 0, '⑥b 主体席尺（同枚两臂）必须跑成（实测 exit=' + prPair.status + ' ‖ ' + String(prPair.stderr || '').slice(-240) + '）');
  ok(/自证①（同枚两臂 ⇒ 差恰好 0）：\d+ 批全过/.test(String(prPair.stdout || '')),
    '⑥b 必须印出"同枚两臂配对差恰好 0"那条自证 ⇒ 没印 = 自证根本没跑却报绿（这台尺的配对性没人验过）');
  ok(/配对差 \+0\.00pt/.test(String(prPair.stdout || '')),
    '⑥b 同枚两臂的配对差均值必须是 +0.00pt ⇒ 不是 +0.00 就说明两臂没共用盐/阵容，那"配对"是假的');
  const prRand = spawnSync(process.execPath, [PB, '--subject=rand', '--ref=' + POOL_FIXTURE,
    '--batches=6', '--games=20', '--modes=multi'], { encoding: 'utf8', timeout: 300000 });
  eq(prRand.status, 0, '⑥b 主体席尺（`rand` 公平份额锚）必须跑成（实测 exit=' + prRand.status + '）');
  ok(/自证②（公平份额锚）：随机席 [\d.]+% < 参照 [\d.]+%/.test(String(prRand.stdout || '')),
    '⑥b 必须印出"随机席低于参照" ⇒ 锚接反（或主体席没真换成 rand）= 这台尺的绝对刻度不可信');
  ok(/漏席 0/.test(String(prRand.stdout || '')), '⑥b 主体席模式不许有漏席 ⇒ 漏一次就是有一格落回了缺省包');

  /* ⑥c §E638（v1.7.93）：**榜模式必须真跑且带牙** —— 这条腿存在是因为"当选者在榜内第几名"那张表
    *   今天是我拿三个 scratch 脚本手算的（能算出来 ≠ 下次还算得出来，同一族里栽过"两格串台"）。
    *   夹具全用**在册** `FIXTURE_PACK`（干净克隆读得到；不拿活槽当夹具）。三枚同一个包 ⇒ 极差必须是 0，
    *   这本身就是"行与行没串"的数值证据（不是只看退出码，`D233` 那条纪律）。 */
  /* 第二枚用 `rand`（公平份额锚）而不是另一枚真包：实测 2 批 × 20 局时**两枚真包的榜内极差会恰好打平成 0.00**
   *   ⇒ 那条"极差 > 0"的牙就变成看运气。`rand` 与参照的差是十几 pt 量级 ⇒ 小预算也稳。 */
  /* v2.0.7（11-13）：games 20 → 60 —— 池重排后 hard 带更强（WSEL9 进带 + GD6a 进池），1v4 同带装配下
   *   「KDG-B vs pickRandom」的差被压进 20 局的分辨率里（实测 0.00pt 打平 = 牙看运气），60 局下极差 5.83pt 稳定可辨。
   *   配套把 timeout 提到 600s（榜模式 3 行 × 2 批 × 60 局）。 */
  const hallRun = spawnSync(process.execPath, [PB, '--subject=' + POOL_FIXTURE + ',rand', '--ref=' + POOL_FIXTURE,
    '--batches=2', '--games=60', '--modes=multi', '--elected=1'], { encoding: 'utf8', timeout: 600000 });
  eq(hallRun.status, 0, '⑥c 榜模式（两枚不同包 + 影子行）必须跑成（实测 exit=' + hallRun.status + ' ‖ ' + String(hallRun.stderr || '').slice(-240) + '）');
  ok(/^   名次 \| 被考 /m.test(String(hallRun.stdout || '')), '⑥c 必须印出榜表（没印 = 榜模式从没被走过，全绿是假的）');
  ok(/自证④（影子行 ⇒ 位置不影响读数）：\d+ 批逐字相同/.test(String(hallRun.stdout || '')),
    '⑥c 必须印自证④ ⇒ 同一枚坐在第 1 位与坐在末位要逐批相同；不印就是"各枚共享了状态"没人守（名次/gap 会全是假的）');
  ok(/自证①\(榜版\)：第 1 行与参照同权重/.test(String(hallRun.stdout || '')),
    '⑥c 与参照同权重的那一行必须过"逐批差恰好 0"（老自证① 的榜版推广）');
  const hallRange = /极差 ([\d.]+)pt/.exec(String(hallRun.stdout || ''));
  ok(!!hallRange && Number(hallRange[1]) > 0,
    '⑥c 两行不同源（参照包 ‖ `rand`）⇒ 榜内极差必须 > 0（实测 ' + (hallRange ? hallRange[1] : '没读到') +
    'pt）⇒ 读出 0 就是各行其实来自同一个源（串台），那"名次"是抄出来的');
  ok(/★ 当选者 .* 在榜内名次 \*\*[12]\/2\*\*/.test(String(hallRun.stdout || '')),
    '⑥c `--elected=` 点了就得印出名次那行，且名次必须落在 1..2 之内 ⇒ 静默没点到会被读成"这臂的当选者查过了"');
/* ⑥c-2（2026-10-17 · 千问指出「--elected= 的 id 写错那一支只有代码路径保证」）：补实测。
 *   V4 测的是**路径写错**；这里测 **id 写错** —— 两者都能让「点了却没点到」，而后者会被读成
 *   「这臂的当选者查过了」，与 ⑥c 正文同一条纪律（静默跳过 = 假读数）。 */
const electBad = spawnSync(process.execPath, [PB, '--subject=' + POOL_FIXTURE + ',rand', '--ref=' + POOL_FIXTURE,
  '--batches=2', '--games=20', '--modes=multi', '--elected=no-such-id-zzz'], { encoding: 'utf8', timeout: 180000 });
eq(electBad.status, 2, '⑥c-2 `--elected=` 给了不存在的 id 必须 exit 2（响亮拒绝），实际 ' + electBad.status);
ok(/--elected 认不出来/.test(String(electBad.stderr || '')), '⑥c-2 拒绝时必须说清「认不出来」并列出可用的 id（不许静默跳过）');

  /* ⑦ **真跑解包**：页面的 `loadPool` 必须用能解开 bundle 的那个对象。
   *   这条腿存在是因为 10-11 夜我亲手写错了一次：把 `unpack` 当成 `EpirusChampionPack` 的方法（它只导出 `extract`/`version`），
   *   于是 7 枚成员全部"解不开" ⇒ 页面**静默退回单包**，而标签却照样显示池在生效 —— 浏览器实机才抓得到，CI 抓不到。
   *   ⇒ 这里不用注释提醒，直接把两个模块跑起来比 API，再把 bundle 第一条真解一遍。 */
  const boxPC = { window: {} };
  vm.runInNewContext(readFileSync('js/champion-pack.js', 'utf8'), boxPC, { filename: 'js/champion-pack.js' });
  const PC = boxPC.window.EpirusChampionPack || {};
  ok(typeof PC.unpack !== 'function', '⑦ 前提变了：`EpirusChampionPack` 现在有了 `unpack` ⇒ 本条腿与页面用哪个对象 need 一起重看（别只改门）');
  /* `policy.js` 依赖 rules/state（`R.SK`）⇒ 不能单独塞进空 vm（第一版就是这么炸的：`reading 'SK'`）。
   *   走 `audit-lib.sandbox()` 那条既有链路（`CORE` 里已含 policy.js）。 */
  const POL = sandbox(process.cwd()).EpirusPolicy;
  ok(POL && typeof POL.unpack === 'function', '⑦ 解包的唯一入口 `EpirusPolicy.unpack` 必须存在（页面靠它）');
  const uiSrc = readFileSync('js/ui/ui.js', 'utf8');
  const lpAll = uiSrc.slice(uiSrc.indexOf('function loadPool'), uiSrc.indexOf('function poolDrawFor'));
  /* ⚠ 判"有没有写错对象"只能看**代码**：我在那儿留了一句解释错误本身的注释（"第一版写成 `window.EpirusChampionPack.unpack`"），
   *   不剥注释这条腿会永远红 —— 与普查脚本同一课（`gate-audit` 技能的"常见自坑"）。 */
  const lp = lpAll.split('\n').filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
  ok(lp.length > 80 && /P\.unpack\(/.test(lp), '⑦ 页面的 `loadPool` 必须走 `P.unpack(`（= `EpirusPolicy.unpack` 的模块内别名）');
  ok(!/EpirusChampionPack\.unpack|PK\.unpack/.test(lp), '⑦ `loadPool` 里不许出现 `EpirusChampionPack.unpack`/`PK.unpack` ⇒ 那个对象没有 `unpack`，写错了不报错、只会静默退回单包');
  const bundleSrc = readFileSync('js/bundled-champion-pool.js', 'utf8');
  const rawB = AUDIT.extractJsonObject(bundleSrc, 'global.EPIRUS_CHAMPION_POOL');
  ok(!!rawB, '⑦ bundle 解析不出来（生成格式变了？）');
  if (rawB) {
    const first = JSON.parse(rawB).members[0];
    const un = POL.unpack(first.pack, true);
    ok(un && typeof un.length === 'number' && un.length > 50,
      '⑦ `EpirusPolicy.unpack` 必须真能解开成员 ' + first.id + ' 的内嵌包（拿到长度 ' + (un && un.length) + '）' +
      ' ⇒ 解不开就意味着页面里该枚会被整枚踢出池，而这是**静默**的');
  }

  /* ⑧ **人席那道闸的输入卫生**：批表里没有基准行 ⇒ "与现役比 ≥20pt"根本比不出来，不许读成"零格否决 = 合格"。
   *   立案依据（10-12 00:5x 实测）：`pool-seat-ml-*.tsv` 是跑探针时 `--packs=` 顶掉了默认基准
   *   `js/bundled-champion-3p.js` 造出来的 ⇒ 12 行全是成员、0 行基准，而第一版 `seatKillIndex` 的 `kills` 初值是 0
   *   ⇒ 六枚 mid/low 全被刷成"量过且干净"进了自动成员，其中两枚**真踩 4 格 / 2 格**（给只会开枪的人类送一半的局）。
   *   这条腿不钉文案：把同一批表**带基准 / 剥掉基准**各喂一次，比两次的结论数量。 */
  const SF = 'champion-map/pool-seat-ml2-90210.tsv', SF2 = 'champion-map/pool-seat-ml2-90211.tsv';
  ok(existsSync(SF) && existsSync(SF2), '⑧ 人席批表不在：' + SF + ' / ' + SF2 +
    ' ⇒ 这条腿没有输入可判（要判"没量过 ≠ 干净"，表必须在册 —— 与腿① 同一个纪律）');
  const idw = rel => rel;                     /* 只验证判据本身：按路径当身份就能对齐两张表，不需要读包 */
  const withBase = [SF, SF2].map(f => seatRd(f, readFileSync(f, 'utf8')));
  const strip = t => ({ h: t.h, rows: t.rows.filter(r => r[t.h.id] !== 'bundled-champion-3p') });
  const noBase = withBase.map(strip);
  eq(pairHasBase(withBase), true, '⑧ 带基准的那一对必须被认成"可判"（认不出 ⇒ 这条闸永远整对作废，等于没有）');
  eq(pairHasBase(noBase), false, '⑧ 剥掉基准行之后必须判"不可判" ⇒ 现在它被当成可判，说明基准的找法不对');
  const ixOk = seatKillIndex(withBase, idw), ixBad = seatKillIndex(noBase, idw);
  ok(ixOk.size > 0, '⑧ 带基准的表必须出得了结论（现在 0 条 ⇒ 批表格式或判据接线变了，本门在看空气）');
  eq(ixBad.size, 0, '⑧ 无基准的表必须一条结论都不给，实测给了 ' + ixBad.size + ' 条 ⇒ "算不出"正在被读成"零格否决"（假干净）');
  const killedPath = 'docs/artifacts/v7divK2b-82.bak';   /* 池里的 `v7w3c-82`，10-12 实测踩 4 格；它已被移出池 */
  const kHit = ixOk.get(killedPath);
  ok(kHit && kHit.kills > 0, '⑧ 已知送分包 ' + killedPath + ' 必须被判出踩线（实测 ' + (kHit ? kHit.kills : '索引里没有') +
    '）⇒ 判据读不到格就别说自己在守门');
  ok(readFileSync('champion-map/data/page/pool-members.tsv', 'utf8').indexOf(killedPath) < 0,
    '⑧ 已被人席判死的 ' + killedPath + ' 不许还在池里（腿③ 只查自动成员的 seatKill>0，这条钉的是"路径也别留在表里"）');

  /* ⑧b **现役人席表必须一键一行**（12-01 实测 `pool-seat-90210/90211.tsv` 各 1,259 行却只有 214 个
   *   `(id, mode, seed0)` 键 ⇒ 每键被历次补测各追加了 6 份）。读数本身没错（`seat-rule.mjs:36` 的 `rowOf` 取首行），
   *   但"这张表量过几枚"用行数回答会虚高 6 倍，账还会一直膨胀到没人敢读；同键**不同值**比膨胀更坏
   *   —— 那意味着"哪一批的读数"含糊，只能重量不能择一。牙：自造一份"一键两份 + 一键两值"喂回同一判据。 */
  function seatKeyDefects(t) {
    const seen = new Map();
    let dup = 0, conflict = 0;
    for (const r of t.rows) {
      const id = r[t.h.id], mode = r[t.h.mode], s0 = r[t.h.seed0];
      if (!id || mode === undefined || s0 === undefined) continue;
      const k = id + '|' + mode + '|' + s0;
      const line = r.join('\t');
      if (!seen.has(k)) { seen.set(k, line); continue; }
      dup++;
      if (seen.get(k) !== line) conflict++;
    }
    return { dup, conflict };
  }
  for (const f of ['champion-map/pool-seat-90210.tsv', 'champion-map/pool-seat-90211.tsv']) {
    ok(existsSync(f), '⑧b 现役人席表不在：' + f + ' ⇒ `pool-add --seat` 与 `check-canonical-seat` 都按这两个默认名取表');
    const d = seatKeyDefects(seatRd(f, readFileSync(f, 'utf8')));
    eq(d.dup, 0, '⑧b ' + f + ' 有 ' + d.dup + ' 条同键重复行 ⇒ 一键一行才是这张表的口径（12-01 已去过重，别再追加）');
    eq(d.conflict, 0, '⑧b ' + f + ' 有 ' + d.conflict + ' 个键同键不同值 ⇒ "哪一批的读数"含糊，必须重量不许择一');
  }
  const ctlSeat = seatRd('__ctl__', ['id\tpath\tmode\tgames\tseed0\t六格均值',
    'A\tp.bak\tmulti\t200\t90210\t1', 'A\tp.bak\tmulti\t200\t90210\t1',
    'B\tp.bak\tlong\t200\t90210\t2', 'B\tp.bak\tlong\t200\t90210\t3'].join('\n'));
  const ctlDef = seatKeyDefects(ctlSeat);
  ok(ctlDef.dup === 2 && ctlDef.conflict === 1,
    '⑧b 的牙：自造"一键两份同值 + 一键两份异值"必须报 dup=2 conflict=1（实测 dup=' + ctlDef.dup + ' conflict=' + ctlDef.conflict + '）');

  /* ⑨ **回显与决策必须走同一个判定**（10-12 03:0x~03:1x 浏览器实机抓到的一条真撒谎；时间更正见 `js/ui/ui.js` 的 `poolPlan` 头注）：
   *   `champForSeat`（真决策）先查了"本机导入优先"，而 `aiInfo`（席位标签）没查就报"池·mid 本局=…"
   *   ⇒ 只要用户在这台机器上训练/导入过 3P 冠军（训练完页面**自动**写 `localStorage['epirus.champion3p']`），
   *     五人桌实际四席用他那枚，而标签说池在跑。修法不是补一句注释，是把判定收成一个 `poolPlan()`，两边都问它。
   *   这条腿因此钉"结构"：`aiInfo` 里不许再出现直接调 `poolDrawFor` 的那条路（走了就绕开本机导入那一支）。 */
  const aiAll = uiSrc.slice(uiSrc.indexOf('function aiInfo'), uiSrc.indexOf('function pickTargetFor'));
  const ai = aiAll.split('\n').filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
  ok(ai.length > 200, '⑨ 前提变了：`aiInfo` 抽不出来了（改名或挪走 ⇒ 本条与它要防的那件事一起失效，别让它默默不跑）');
  ok(/poolPlan\(/.test(ai), '⑨ `aiInfo` 必须问 `poolPlan(`（回显与决策同一个判定）⇒ 现在它自己判池，就会漏掉"本机导入优先"那一支');
  ok(!/poolDrawFor\(/.test(ai), '⑨ `aiInfo` 里不许直接调 `poolDrawFor(` ⇒ 绕开 `poolPlan` 就是绕开"本机导入优先"，标签会与真决策分叉（实测过的病）');
  ok(uiSrc.indexOf('function poolPlan') > 0 && uiSrc.indexOf('function champForSeat') > 0,
    '⑨ `poolPlan` 与 `champForSeat` 必须都在（少一个就是"单一判定"这句只剩一半）');
  /* ⑩ §E599（用户 10-12：「现在演化图的分带问题，现在还挂着旧冠军池」）：**图必须与池真源一致**。
   *   图是**烘焙期**从 `pool-members.tsv` 抄的（`champion-map/viewer.mjs` 把每枚的 `tier` 写进内联
   *   `var DATA` 的 `pt`），池表一改（`tools/pool-add.mjs` 写）图就落后 —— 而以前**没有任何东西会提醒**
   *   （本仓为此手工重烘过多次；本次实测图整整落后一个名册：图里 20 枚 7/6/7、真源 27 枚 9/7/11
   *   ⇒ 新增 7 枚 + 换带 4 枚）。
   *   同步器 = `champion-map/pool-sync.mjs`（重烘 0.3 秒 + **回读复核**，不信"我写了"）；`--check` 只报不写。 */
  const syncArgs = a => spawnSync(process.execPath, ['champion-map/pool-sync.mjs'].concat(a), { cwd: process.cwd(), encoding: 'utf8' });
  const sA = syncArgs(['--check', '--quiet']);
  eq(sA.status, 0, '⑩a 演化图的池层必须与真源逐枚一致（同步：`node champion-map/pool-sync.mjs`）：'
    + String(sA.stdout || sA.stderr || '').trim().split('\n').slice(-1)[0].slice(0, 200));
  /* ⑩b 合成正对照：拿一份"被改过一枚带的图"当输入 ⇒ `--check` 必须 exit 1
   *   （否则这条腿只是"跑了个命令"，钉不住任何东西 —— 它咬的正是"图 ≠ 表"这件事）。 */
  const psFix = join(tmpdir(), 'np-d234-poolsync-fixture.html');
  writeFileSync(psFix, String(readFileSync('champion-map/index.html', 'utf8')).replace('"pt":"hard"', '"pt":"soft"'));
  const sB = syncArgs(['--check', '--quiet', '--chart=' + psFix]);
  eq(sB.status, 1, '⑩b 合成正对照：把图里一枚成员的带改掉（图 ≠ 表）⇒ `--check` 必须 exit 1（实测 ' + sB.status + '）');

  /* ⑩c §E608（千问 10-15）：**整张页面必须逐字等于生成器的输出** —— ⑩a 只比"池层那一小块"，
   *   而 10-15 本机撞的是另一件事：`viewer.mjs` 的注释里混进反引号（那段是模板字符串 ⇒ 整个烘焙 **SyntaxError 崩掉**），
   *   而四视图页检照样报 89/0 —— 因为它读的是**上一版产物**。崩了没人知道、判据全绿，这就是"跑在旧页面上"。
   *   判据不能靠 mtime（CI 检出顺序会让它假红）⇒ 重烘到临时路径逐字节比。
   *   ⑩d 是给这条比本身验牙：把在册产物改一个字符再比，必须**不等**（否则 ⑩c 只是"跑了个烘焙"）。 */
  const bakeFix = join(tmpdir(), 'np-d234-rebake-' + process.pid + '.html');
  /* §G3（11-05 上午 · 千问）：**规范命令不再是"裸默认"**。11-05 夜班把 2.0 点并进主图
   *   （`--fit=coords-gen3-1105.tsv --preset=all`），而这条门把参数写死成裸默认 ⇒ 门与产物各说各话
   *   （实测：ZCode 在册那版 1349KB ≠ 裸默认烘出 1323KB ⇒ 这条在 §G3 之后就是**结构性假红**，与产品无关）。
   *   判据一字不动（在册产物必须逐字等于生成器输出、⑩d 照样改一字节验牙），只把**命令收成单源**：
   *   `champion-map/bake-flags.txt` 一行旗标。文件不在 ⇒ 响亮判红，不许静默退回裸默认。 */
  const BF = 'champion-map/bake-flags.txt';
  const BF_FLAGS = existsSync(BF) ? readFileSync(BF, 'utf8').trim().split(/\s+/).filter(Boolean) : [];
  if (!existsSync(BF)) { console.error('⛔ ⑩c 的规范烘焙旗标不在册：' + BF + ' ⇒ 不许退回"裸默认"烘（那与 §G3 之后的产物必然不等，是假红）'); }
  /* 2026-11-11：页面源改为 data/build/coords-view.tsv（干净克隆里 build/ 是 gitignore）⇒ 先编译，再烘。 */
  const bv = spawnSync(process.execPath, ['champion-map/pipeline/build-unified.mjs'], { cwd: process.cwd(), encoding: 'utf8' });
  eq(bv.status, 0, '⑩c build-unified 编译必须成功：' + String(bv.stdout || bv.stderr || '').trim().split('\n').slice(-2).join(' ‖ ').slice(0, 220));
  const bk = spawnSync(process.execPath, ['champion-map/viewer.mjs'].concat(BF_FLAGS, ['--out=' + bakeFix]),
    { cwd: process.cwd(), encoding: 'utf8' });
  eq(bk.status, 0, '⑩c 烘焙必须成功（失败 ⇒ 页面产物是旧的，判据与截图都跑在上一版上）：' +
    String(bk.stdout || bk.stderr || '').trim().split('\n').slice(-2).join(' ‖ ').slice(0, 220));
  const shipped = readFileSync('champion-map/index.html');
  /* ⚠ 比对前必须**抹平行尾**：Windows 的 `core.autocrlf` 会在 checkout 时把产物刷成 CRLF，而生成器写的是 LF
   *   ⇒ 原始字节比会**假红**（10-16 实测：`git checkout main` 之后 D234 立刻 0/1，而 `git diff` 是空的）。
   *   这不是放宽判据：内容仍然逐字节比，只是不再拿"编辑器/平台怎么存行尾"当产品差异。
   *   ⑩d 的牙口也跟着改到**归一化之后**那一份上动字节 —— 否则它验的是"没在用的那次比较"。 */
  const NL = (b) => Buffer.from(String(b.toString('utf8')).replace(/\r\n/g, '\n'));
  const shippedN = NL(shipped);
  let pageSame = true;
  try { const baked = NL(readFileSync(bakeFix)); pageSame = baked.length === shippedN.length && baked.equals(shippedN); }
  catch (e) { pageSame = false; }
  ok(pageSame, '⑩c 在册的 champion-map/index.html 必须逐字等于 `node champion-map/viewer.mjs` 的输出' +
    '（改了生成器忘了重烘 ⇒ 页检/截图量的都不是这份代码）。重烘：node champion-map/viewer.mjs');
  const perturbed = Buffer.from(shippedN); perturbed[perturbed.length - 20] = perturbed[perturbed.length - 20] ^ 0x20;
  ok(!perturbed.equals(shippedN), '⑩d 牙口自证：在**归一化之后**的产物上改一个字节必须让逐字比对判成"不等"（这条不成立说明 ⑩c 比的是空气）');
  try { rmSync(bakeFix, { force: true }); } catch (e) { /* 临时件删不掉不影响判据（它在 tmpdir，不在 docs/artifacts 的 24h 账里） */ }

  /* ⑩e skill-report 页与原始 JSON 的带位必须与真源池表一致（12-01 · 用户抓到"图上仍写 16/18"）：
   *   `rebuild-map` 曾不调 `build-skill-page`，跨档手工改完池表后 `index.html` 变成 17/17 而
   *   `skill-report.html` 仍停在上一轮 `16/18`。 */
  {
    const SRP = 'champion-map/skill-report.html';
    ok(existsSync(SRP), '⑩e skill-report.html 不在：' + SRP + ' ⇒ 跑 node champion-map/build-skill-page.mjs');
    const srHtml = readFileSync(SRP, 'utf8');
    const parseSkillReportTiers = (src) => {
      const m = new Map();
      for (const hit of src.matchAll(/id="pack-([^"]+)"[^>]*data-tier="([^"]+)"/g)) m.set(hit[1], hit[2]);
      return m;
    };
    const srMap = parseSkillReportTiers(srHtml);
    eq(srMap.size, trows.length, '⑩e skill-report.html 有 ' + srMap.size + ' 枚卡片而池表有 ' + trows.length + ' 枚 ⇒ 跑 node champion-map/build-skill-page.mjs');
    for (const r of trows) {
      const id = r[th.id], tier = r[th.tier];
      eq(srMap.get(id), tier, '⑩e skill-report.html 中 ' + id + ' 的 data-tier=' + srMap.get(id) + ' ≠ 池表 ' + tier + ' ⇒ 跑 node champion-map/build-skill-page.mjs');
      const jp = 'champion-map/data/skill-report/' + id + '.json';
      if (existsSync(jp)) {
        const j = JSON.parse(readFileSync(jp, 'utf8'));
        eq(j.tier, tier, '⑩e ' + jp + ' 的 tier=' + j.tier + ' ≠ 池表 ' + tier);
      }
    }
    const mutatedSr = srHtml.replace(/id="pack-([^"]+)"([^>]*)data-tier="(hard|soft)"/, (_, id, mid, cur) =>
      'id="pack-' + id + '"' + mid + 'data-tier="' + (cur === 'hard' ? 'soft' : 'hard') + '"');
    const mutMap = parseSkillReportTiers(mutatedSr);
    const mutDiff = trows.filter(r => mutMap.get(r[th.id]) !== r[th.tier]).length;
    ok(mutDiff >= 1, '⑩e 合成正对照：把 skill-report.html 任一卡的 data-tier 翻带，必须被抓出差异（实测 diff=' + mutDiff + '）');
  }

  /* ⑩g trends.html 必须与 unified 同代（12-21 下午补：rebuild-map 曾漏调 build-trends；池到 27 枚后趋势仍停在 02:11 的 1099 枚，当前应 1112 枚）。 */
  {
    const U = readFileSync('champion-map/data/unified.tsv', 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
    const uh = U[0].split('\t'); const ui = uh.indexOf('id'), us = uh.indexOf('reg_status');
    const trendRows = U.slice(1).filter((l) => { const c = l.split('\t'); return c[ui] && c[us] !== 'archived'; }).length;
    const trHtml = readFileSync('champion-map/trends.html', 'utf8');
    const tm = trHtml.match(/数据 data\/unified\.tsv（(\d+) 枚）/);
    eq(tm ? Number(tm[1]) : -1, trendRows, '⑩g trends.html 枚数必须与当前 unified 非 archived 行数一致（页内 ' + (tm && tm[1]) + ' vs ' + trendRows + '）⇒ 跑 node champion-map/pipeline/build-trends.mjs');
    ok(/pipeline\/build-trends\.mjs/.test(readFileSync('champion-map/rebuild-map.mjs', 'utf8')), '⑩g rebuild-map 必须自带 build-trends 步骤，否则下次池更新趋势又会停在旧版');
  }

  /* ⑩f 池成员的 skill-report 读数必须与**当前规则指纹 + 在册夹具同代**（12-10 补）：
   *   病（同一族犯过两次）：v2.3.2 改 `resolve.js` ⇒ 指纹 4306d1be，skill-report 25/26 枚停在 91d52371，
   *   12-09 才发现并全量重扫；v2.3.9 改 `play.js` ⇒ 指纹 e28d9ad2，26 枚又全停在 4306d1be。
   *   `build-skill-page.mjs` 是按 `rulesFingerprint()` 比对的 ⇒ 下次烘焙会把 26 枚全标「指纹过期」；
   *   而 ⑩e 只查带位、查不到这一层（Arena 地板有 fp 列与 D237，skill-report 这条账没有门）。
   *   判据：池表每枚的 JSON 的 `rulesFingerprint` 必须等于现算值、`fixtureKey` 必须等于 fixtures.tsv 声明的那个；
   *   缺文件/缺字段/解析失败一律红（不许当「没量过」放行）。 */
  {
    const curFp = rulesFingerprint();
    let wantFx = '';
    try {
      const fxTxt = readFileSync('champion-map/data/skill-report/fixtures.tsv', 'utf8');
      const m = /^fixtureKey\t(\S+)$/m.exec(fxTxt.replace(/\r/g, ''));
      if (m) wantFx = m[1];
    } catch (e) { wantFx = ''; }
    ok(!!wantFx, '⑩f fixtures.tsv 里读不到 fixtureKey 声明（没有它就无法判"读数与夹具同代"）');
    const bad = [];
    for (const r of trows) {
      const id = r[th.id];
      const jp = 'champion-map/data/skill-report/' + id + '.json';
      if (!existsSync(jp)) { bad.push(id + '（缺 JSON）'); continue; }
      let j;
      try { j = JSON.parse(readFileSync(jp, 'utf8')); } catch (e) { bad.push(id + '（JSON 解析失败）'); continue; }
      if (j.rulesFingerprint !== curFp) bad.push(id + '（指纹 ' + (j.rulesFingerprint || '无字段') + ' ≠ ' + curFp + '）');
      else if (j.fixtureKey !== wantFx) bad.push(id + '（夹具 ' + (j.fixtureKey || '无字段') + ' ≠ ' + wantFx + '）');
    }
    ok(bad.length === 0, '⑩f 池成员 skill-report 必须与现算指纹 ' + curFp + ' / 夹具 ' + wantFx + ' 同代；不同代 ' + bad.length + ' 枚：' +
      bad.slice(0, 6).join(' ‖ ') + ' ⇒ 重扫：node tools/pool-skill-report.mjs --stage=1 --all-pool --jobs=8 && ' +
      'node tools/pool-skill-report.mjs --stage=2 --all-pool --jobs=8 && node tools/pool-skill-report.mjs --bake');
  }

  /* ⑫ §E600-B（用户 10-13 裁定「把启发式随机脚本塞到弱池子里面」）：**掺脚本席这件事必须两侧同源、可复现、不吞掉池**。
   *   钉四件行为 + 一条窄接线：
   *     ⑫a 声明了 `scriptMix` 的档，`scriptSeats` 推出的席数必须 ≥1 且 **小于 AI 席数**（至少留一席包 ⇒ 池不许被整个盖掉）
   *     ⑫b 同 salt 重放 ⇒ 组成逐字相同（掺席用的是同一个 rand，不许偷偷读时间/自造种子）
   *     ⑫c 掺席只**盖位置**、不重排抽签：不掺时的包阵容前缀必须与掺了之后的包阵容一致
   *     ⑫d `scriptMix.ids` 里每个 id 都必须真在 `Bots.STYLES` 里（D227①f 钉的是 style 档，这条钉 mix 档）
   *     ⑫e 页面的 `poolDrawFor` 必须把 mix 传进 `compose`（少传一个参数就是"档位表写了但产品没跑"——
   *          这类"配置在、接线断"是本仓第 45/92 条反复付过学费的形状，只能钉接线这一处） */
  {
    const BW = sandbox(process.cwd());
    const BPD = BW.EpirusPoolDraw, BB = BW.EpirusBots;
    ok(!!BPD && typeof BPD.scriptSeats === 'function' && typeof BPD.compose === 'function',
      '⑫ 前提：`js/pool-draw.js` 必须导出 `scriptSeats` 与 `compose`（推导只许这一份）');
    ok(!!BB && Array.isArray(BB.STYLES), '⑫ 前提：`Bots.STYLES` 取不到');
    const mixTiers = ((BB && BB.DIFF_TIERS) || []).filter(t => t.scriptMix);
    ok(mixTiers.length >= 1, '⑫ 前提：现在至少有一档声明 scriptMix（实测 ' + mixTiers.length + ' 档）⇒ 一条都没了就是被撤了，这条门要一起改');
    const fake = []; for (let i = 0; i < 11; i++) fake.push({ id: 'M' + i, wid: 'w' + i, tier: 'soft' });
    for (const t of mixTiers) {
      const ai = 4;
      const mix = BPD.scriptSeats(t, ai, BB.STYLES);
      ok(mix && mix.seats >= 1 && mix.seats < ai,
        '⑫a 档 ' + t.id + ' 的掺席数必须在 1..' + (ai - 1) + ' 之间（至少留一席包）实测 ' + (mix ? mix.seats : 'null'));
      const ids = (t.scriptMix.ids || []);
      ok(ids.every(id => BB.STYLES.some(s => s.id === id)),
        '⑫d 档 ' + t.id + ' 的 scriptMix.ids 必须全在 STYLES 里（认不出的会被静默跳过 = 档位表撒谎）：' + ids.join(','));
      const m2 = BPD.scriptSeats(t, ai, BB.STYLES);
      ok(JSON.stringify(mix) === JSON.stringify(m2), '⑫b 同一档推导两次必须逐字相同（不许读时间）');
      const r1 = BPD.compose(BPD.byTier(fake, 'soft'), ai, BPD.rng(90210), mix);
      const r2 = BPD.compose(BPD.byTier(fake, 'soft'), ai, BPD.rng(90210), mix);
      ok(JSON.stringify(r1) === JSON.stringify(r2), '⑫b 同 salt 两次组成逐字相同（' + t.id + '）');
      const noMix = BPD.compose(BPD.byTier(fake, 'soft'), ai, BPD.rng(90210));
      /* 正确的比法：**把脚本席那几号位置去掉**之后的包序列，必须与不掺时同位置的包一致。
       *   （第一版我比的是"不掺序列的前 k 个"—— 脚本席落在中间时那个前缀本来就不该相等，
       *    红的是我的断言，不是产品：这条腿当场把这句话抓出来了。） */
      const packsAfter = r1.seats.filter(s => s.kind !== 'script').map(s => s.id);
      const packsNoMixSamePos = noMix.seats.filter((s, ix) => !r1.seats.some(q => q.kind === 'script' && q.seat === ix)).map(s => s.id);
      ok(JSON.stringify(packsNoMixSamePos) === JSON.stringify(packsAfter),
        '⑫c 档 ' + t.id + '：掺席只许盖位置、不许重排抽签 ⇒ 去掉脚本席之后的包序列必须与不掺时一致（不掺=' +
        packsNoMixSamePos.join(',') + ' ‖ 掺后=' + packsAfter.join(',') + '）');
      const nScript = r1.seats.filter(s => s.kind === 'script').length;
      if (typeof mix.p === 'number') {
        /* 10-21 起 scriptMix 是**逐席概率**（最多 seats 席）⇒ 单次 compose 的席数是随机的：
         *   ⑫a 改判"不许超过封顶"，再扫 200 个 salt 看分布：封顶不破、非退化、p=1 必满。 */
        ok(nScript <= mix.seats, '⑫a 档 ' + t.id + ' 组成里的脚本席数不许超过声明席数（实测 ' + nScript + ' > ' + mix.seats + '）');
        let maxN = 0, seen = {};
        for (let s = 0; s < 200; s++) {
          const rr = BPD.compose(BPD.byTier(fake, 'soft'), ai, BPD.rng(1000 + s), mix);
          const nn = rr.seats.filter(x => x.kind === 'script').length;
          if (nn > maxN) maxN = nn;
          seen[nn] = 1;
        }
        ok(maxN <= mix.seats, '⑫a 档 ' + t.id + ' 在 200 个 salt 上都不许超过封顶（实测 max ' + maxN + ' vs ' + mix.seats + '）');
        ok(Object.keys(seen).length >= 2, '⑫a 档 ' + t.id + ' 概率掺不许退化成固定席数（200 salt 只出现 ' + Object.keys(seen).join(',') + '，p=' + mix.p + '）');
        if (mix.p === 1) ok(maxN === mix.seats, '⑫a 档 ' + t.id + ' p=1 时每个 salt 都必须满席（实测 max ' + maxN + ' vs ' + mix.seats + '）');
      } else {
        ok(nScript === mix.seats, '⑫a 档 ' + t.id + ' 组成里的脚本席数必须等于推导值（实测 ' + nScript + ' vs ' + mix.seats + '）');
      }
      const two = BPD.scriptSeats(t, 1, BB.STYLES);
      ok(!two || !two.seats, '⑫a 只有 1 席 AI（2P 桌）时不许掺（会把池整个盖掉），实测 seats=' + (two ? two.seats : 'null'));
    }
    /* 2026-12-17 用户裁定：3P 关闭普通档脚本席，5P 保持 p=0.1/s1（byN 按总人数覆写）。 */
    const regT = ((BB && BB.DIFF_TIERS) || []).find(t => t.id === 'lv:regular');
    ok(!!regT && !!regT.scriptMix, '⑫f 前提：普通档必须声明 scriptMix（3P byN 覆盖的宿主）');
    if (regT && regT.scriptMix) {
      const m3p = BPD.scriptSeats(regT, 2, BB.STYLES);
      const m5p = BPD.scriptSeats(regT, 4, BB.STYLES);
      ok(m3p && m3p.seats === 0, '⑫f 3P 普通档脚本席必须为 0（2026-12-17 用户裁定），实测 ' + JSON.stringify(m3p));
      ok(m5p && m5p.seats === 1 && m5p.p === 0.1, '⑫g 5P 普通档必须保持 p=0.1/s1（不动 5P），实测 ' + JSON.stringify(m5p));
    }
    const uiS = String(readFileSync('js/ui/ui.js', 'utf8')).split('\n').filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l));
    /* 只看那一行调用本身（第一版写 `/D\.compose\([^)]*mix/`，但参数里嵌套着 `D.rng((state && ...))` ⇒
     *   `[^)]*` 在第一个右括号就断了，**接线其实是通的、腿却红** —— 又一例"红的是尺子自己"）。 */
    const compLine = uiS.find(l => l.indexOf('D.compose(') >= 0) || '';
    ok(compLine.length > 0 && /,\s*mix\b/.test(compLine),
      '⑫e 页面 `poolDrawFor` 必须把推导出来的 mix 传给 `compose`（档位表写了 scriptMix 而产品不传 = 假档）‖ 实测那行：' +
      (compLine.trim().slice(0, 120) || '(整页找不到 D.compose 调用)'));
  }
  /* ⑬ §E609 按带加权混抽（用户 10-15 裁定：中等带拆开丢进两端 ⇒ "普通"逐席按 0.5/0.5 掷带、带内均匀取枚）。
   *   四条各卡一种坏法，其中 ⑬a 的牙是**量出来的**：
   *     ⑬a 真源 3P 表上声明了 `poolMix` 的档必须真的走到加权，且 **10000 场 × 4 席 = 40000 席**里 soft 份额落在 0.500±0.02。
   *          牙：把 `bandW` 传丢 ⇒ 退化成"整表均匀抽" ⇒ 份额就是 soft 占比 16/27 = **0.593**，当场出界（跑过，见 CHANGELOG v1.7.19）；
   *          40000 席下 p=0.5 的 SE = 0.0025 ⇒ ±0.02 是 8σ，不是"刚好绿"。
   *     ⑬b **抽法必须与表的形状一致并且说话**（§E677 起改成条件式）：2P 表里有 `mid` ⇒ 必须走退路（`bandW=null` + 非空 `note`）；
   *          表里没有 `mid`（已拆两带）⇒ 必须给按带加权且覆盖整表。抓的仍是那两种坏："拿 3P 的证据替 2P 决定归属"与"静默换抽法"，
   *          但不再把"哪一种是当前口径"写死在判据里 —— 改口径与把抽法弄坏，从此红在不同的话上。
   *     ⑬c `compose` 必须把生效的带比印出来（`out.bands`）⇒ 页面标签与判词有地方抄，不必自己再推一遍（第 134 条那一族）。
   *     ⑬d 页面与量具都必须调 `rosterFor(` ⇒ 同 ⑫e 那一族："配置在表里、接线断了"。 */
  {
    const BW3 = sandbox(process.cwd());
    const Q = BW3.EpirusPoolDraw, BT = BW3.EpirusBots;
    ok(!!Q && typeof Q.rosterFor === 'function', '⑬ 前提：`js/pool-draw.js` 必须导出 `rosterFor`（带抽法只许这一份推导）');
    const mixT = ((BT && BT.DIFF_TIERS) || []).filter(t => t.poolMix);
    ok(mixT.length >= 1, '⑬ 前提：至少一档声明 poolMix（实测 ' + mixT.length + ' 档）⇒ 一条都没了就是被撤了，这条门要一起改');
    const all3 = trows.map(r => ({ id: r[th.id], wid: r[th.wid], tier: r[th.tier] }));
    const tierOf = {}; for (const m of all3) tierOf[m.id] = m.tier;
    for (const t of mixT) {
      const R = Q.rosterFor(all3, t);
      const names = Object.keys(t.poolMix).filter(k => k !== 'else');
      ok(names.every(k => all3.some(m => m.tier === k)),
        '⑬a 档 ' + t.id + ' 声明的带在真源表里一枚都没有：' + names.join(',') + ' ⇒ 加权会静默退到剩下的那一头');
      ok(!!R.bandW, '⑬a 真源 3P 表上档 ' + t.id + ' 必须走到按带加权（mid 已拆空）‖ 实测 bandW=' + JSON.stringify(R.bandW) +
        ' ‖ note=' + (R.note || '无'));
      let softCnt = 0, seatCnt = 0, bandsTxt = '';
      for (let s = 1; s <= 10000; s++) {
        const c = Q.compose(R.members, 4, Q.rng(s * 7919 + 13), null, R.bandW);
        eq(c.seats.length, 4, '⑬a 五席桌必须恰好 4 席 AI（实测 ' + c.seats.length + '）');
        for (const m of c.seats) { seatCnt++; if (tierOf[m.id] === 'soft') softCnt++; }
        bandsTxt = c.bands || '';
      }
      const share = softCnt / seatCnt;
      ok(Math.abs(share - 0.5) <= 0.02, '⑬a 档 ' + t.id + ' 抽 ' + seatCnt + ' 席里 soft 份额 ' + (100 * share).toFixed(2) +
        '% 不在 50%±2% ⇒ 加权没落地（整表均匀抽会得到 ' + (100 * all3.filter(m => m.tier === 'soft').length / all3.length).toFixed(1) + '%）');
      ok(/hard 50% ‖ soft 50%/.test(bandsTxt), '⑬c `compose` 必须把生效带比印出来（页面标签要抄这一句）‖ 实测 bands=' + (bandsTxt || '(空)'));
    }
    /* ⑬b 2P 桌同源校验（2026-11-13 用户裁定「2p 直接切到统一池」）：2P 画桌现在读**同一份主表**，
     *   旧 `champion-map/pool-members-2p.tsv` 已退役成训练对手名册（不再喂页面）⇒ 这条改钉主表的
     *   rosterFor 形状（与 ⑬a 同源，双读为的是 2P 路径也在同一把抽法上被钉住）。 */
    const P2 = 'champion-map/data/page/pool-members.tsv';
    if (existsSync(P2) && mixT.length) {
      const L2 = readFileSync(P2, 'utf8').replace(/\r/g, '').replace(/\n+$/, '').split('\n');
      const h2 = L2[0].split('\t'), i2 = h2.indexOf('tier'), id2 = h2.indexOf('id');
      const m2 = L2.slice(1).map(l => l.split('\t')).filter(r => r[id2]).map(r => ({ id: r[id2], wid: r[id2], tier: r[i2] }));
      const R2 = Q.rosterFor(m2, mixT[0]);
      /* §E677（用户 2026-10-21 裁 C3 ⇒ 拆成两带）：判**一致性**——表里有 `mid`（没拆带）⇒ 必须走退路且**说出 note**；
       *   表里没有 `mid`（已拆带）⇒ 必须给加权（`bandW` 非空）且成员覆盖整表。两种形状下"静默降级"都仍然红。 */
      const hasMid2 = m2.some(r => r.tier === 'mid');
      if (hasMid2) {
        ok(!R2.bandW && !!R2.note && R2.members.length > 0,
          '⑬b 2P 表还有 mid 带（未拆带）⇒ `rosterFor` 必须走退路（bandW=null + 说出 note）‖ 实测 bandW=' + JSON.stringify(R2.bandW) +
          ' ‖ members ' + R2.members.length + ' 枚 ‖ note=' + (R2.note || '(空 = 静默降级)'));
      } else {
        ok(!!R2.bandW && R2.members.length === m2.length,
          '⑬b 2P 表已拆成两带（无 mid）⇒ `rosterFor` 必须给**按带加权**且覆盖整表（不许静默退回单带）‖ 实测 bandW=' +
          JSON.stringify(R2.bandW) + ' ‖ members ' + R2.members.length + '/' + m2.length + ' 枚');
      }
    }
    const uiLines = String(readFileSync('js/ui/ui.js', 'utf8')).split('\n').filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l));
    const ladLines = String(readFileSync('tools/probe-diff-ladder.mjs', 'utf8')).split('\n').filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l));
    /* ⚠ 第一版这条只判"有没有调 rosterFor" ⇒ 拿"算出来但没传给 compose"那个变异去验，**它是绿的**（红话见 CHANGELOG v1.7.19）。
     *   所以钉两处：① rosterFor 必须被调（推导不许在页面里重写一遍）② 它算出的 bandW 必须真的进 compose 那一行。
     *   形状与 ⑫e 同一族（"配置在表里、接线断了"）—— 这类只能钉接线，因为断点在源码里，不在数据里。 */
    ok(uiLines.some(l => l.indexOf('D.rosterFor(') >= 0), '⑬d1 页面 `poolDrawFor` 必须调 `rosterFor`（不许自己判 mid 空了要不要换 mix）');
    const uiComp = uiLines.find(l => l.indexOf('D.compose(') >= 0) || '';
    ok(/R\.bandW/.test(uiComp), '⑬d2 页面必须把 `rosterFor` 算出的 bandW 传进 `compose` ⇒ 传丢了就是"表里写了混抽、产品还在整表均匀抽"（实测份额会跑到 59.3%）‖ 实测那行：' +
      (uiComp.trim().slice(0, 150) || '(找不到 D.compose 调用)'));
    ok(ladLines.some(l => l.indexOf('rosterFor(') >= 0), '⑬d3 量具 `probe-diff-ladder` 必须调同一份 `rosterFor` ⇒ 否则量的是"我以为产品会怎么抽"');
    const ladComp = ladLines.find(l => l.indexOf('PD.compose(') >= 0) || '';
    ok(/bandW/.test(ladComp), '⑬d4 量具的 compose 也必须带 bandW（与页面同一条抽法）‖ 实测那行：' + (ladComp.trim().slice(0, 150) || '(找不到 PD.compose 调用)'));
  }
  /* ⑪ §E600-A（用户 10-13 裁定③④：「如今没有『当前现役』这个东西了」‖「调整成实时更新而不是定死」）
   *   钉两件**可控**的事，不钉措辞（METHODOLOGY 89）：
   *     ⑪a 名册与烘焙页都不许再带「当前线上」这个身份类别（扫**数据**的值）；
   *     ⑪b 活槽必须被解析认得到图上的一行，且**那一行在页面上带着上线时刻 `sh`** ——
   *        这就是 10-11 那次没响的警报：`T8-s114` 上槽之后，`ship-times.tsv` 停在上一任，
   *        真现役在图上被画成"没上过线"的小点，而 278 条门与 86 条页内自检**全绿**。
   *   ⑪c 合成正对照（牙口）：把时间轴里活槽那一段的身份字段挖掉 + 声明末行改指一个图上不存在的名字
   *        ⇒ 解析必须认不出（`live.ok` 为假），否则这条腿只是"跑了个命令"。 */
  {
    const SIDI = loadSlotId();
    const LV = String(readFileSync('champion-map/data/unified.tsv', 'utf8')).replace(/\r\n/g, '\n').split('\n');
    const lset = new Set(); const lIdx = LV[0].split('\t').indexOf('lineage');
    for (let k = 1; k < LV.length; k++) { const c = LV[k].split('\t'); if (c[lIdx]) lset.add(c[lIdx]); }
    ok(!lset.has('当前线上'), '⑪a 名册里不许再有「当前线上」这一类身份（现值：' + Array.from(lset).join(' ‖ ') + '）');
    const PG = String(readFileSync('champion-map/index.html', 'utf8'));
    ok(PG.indexOf('"lin":"当前线上"') < 0, '⑪a 烘焙页的 DATA 里也不许带它（图必须与名册同一份身份）');
    /* 取节点用**balanced-free 的正则**而不是整段 JSON.parse：第一版 `indexOf('];')` 截到数组内部就炸
     *   （实测 `Unexpected non-whitespace character after JSON at position 775`）—— 页内 DATA 的节点是扁平对象，
     *   用 `"id":"X"` 起、到第一个 `}` 止就够，取不到就如实报"这一行不在图上"。 */
    const nodeOf = id => { const m = new RegExp('"id":"' + id.replace(/[.]/g, '\\.') + '"[^}]*\\}').exec(PG);
      return m ? m[0] : null; };
    const nNodes = (PG.match(/\{"id":"/g) || []).length;
    const nStr = nodeOf(SIDI.live.coordsId || '__no_such__');
    ok(!!SIDI.live.coordsId, '⑪b 活槽 wid (' + String(SIDI.live.wid).slice(0, 8) + ') 必须解到图上的一行（现解 = ' + (SIDI.live.coordsId || '⛔ 认不出') + '）');
    ok(!!nStr, '⑪b 活槽现主「' + SIDI.live.coordsId + '」必须在页内 DATA 里有行（' + nNodes + ' 枚里找不到 = 图没重烘）');
    const mSh = nStr && /"sh":"([^"]*)"/.exec(nStr), mSv = nStr && /"sv":"([^"]*)"/.exec(nStr);
    ok(mSh && mSh[1], '⑪b 活槽现主那一行必须带着上线时刻（sh 空 = 换包那笔没同步进图 ‖ 实测 sh=' + JSON.stringify(mSh && mSh[1]) + ' ‖ sv=' + JSON.stringify(mSv && mSv[1]) + ' ‖ 期望 wid=' + String(SIDI.live.wid).slice(0, 8) + '）');
    { /* ⑪c 正对照：造一棵"换了包但什么都没同步"的临时树 */
      const fx = mkdtempSync(join(tmpdir(), 'np-d234-slot-'));
      mkdirSync(join(fx, 'champion-map/data/page'), { recursive: true }); mkdirSync(join(fx, 'js'), { recursive: true });
      copyFileSync('champion-map/data/unified.tsv', join(fx, 'champion-map/data/unified.tsv'));
      copyFileSync('champion-map/data/page/lineage.tsv', join(fx, 'champion-map/data/page/lineage.tsv'));
      mkdirSync(join(fx, 'champion-map/data/page'), { recursive: true });
      copyFileSync('champion-map/data/page/slot-history.tsv', join(fx, 'champion-map/data/page/slot-history.tsv'));
      copyFileSync('js/bundled-champion-3p.js', join(fx, 'js/bundled-champion-3p.js'));
      const tlF = String(readFileSync('champion-map/data/page/slot-timeline.tsv', 'utf8')).replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
      const th = tlF[0].split('\t'), iw = th.indexOf('wid'), ip = th.indexOf('panelId'), ia = th.indexOf('metaArm');
      let cut = 0;
      for (let k = tlF.length - 1; k >= 1; k--) { const c = tlF[k].split('\t');
        if (c[iw] === SIDI.live.wid) { c[ip] = ''; c[ia] = '不存在的名字-' + k; tlF[k] = c.join('\t'); cut++; } }
      writeFileSync(join(fx, 'champion-map/data/page/slot-timeline.tsv'), tlF.join('\n') + '\n', 'utf8');
      /* 第一版正对照只挖了 panelId/metaArm，结果**没咬下来**：解析还有第三跳 `ID_OF_WID[wid]`（按 `lineage.tsv` 的
       *   wid 列认行）照样把它认成了 T8-s114。这不是解析器的错，是我这只眼做得太浅 ——
       *   正对照要挖的是**整条兜底链**：面板名、合成行名（SLOT-<wid8> 在 coords 里没有对应行）、声明行、wid 跳。 */
      const lgF = String(readFileSync('champion-map/data/unified.tsv', 'utf8')).replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
      const lh = lgF[0].split('\t'), lw = lh.indexOf('wid');
      let lgcut = 0;
      if (lw >= 0) for (let k = 1; k < lgF.length; k++) { const c = lgF[k].split('\t');
        if (c[lw] === SIDI.live.wid) { c[lw] = ''; lgF[k] = c.join('\t'); lgcut++; } }
      writeFileSync(join(fx, 'champion-map/data/unified.tsv'), lgF.join('\n') + '\n', 'utf8');
      ok(lgcut > 0, '⑪c 前提：unified.tsv 里找不到活槽 wid 那一行（' + String(SIDI.live.wid).slice(0, 8) + '）⇒ 正对照没改到东西，这只眼是瞎的');
      const hist = String(readFileSync('champion-map/data/page/slot-history.tsv', 'utf8')).replace(/\r\n/g, '\n').split('\n');
      for (let k = hist.length - 1; k >= 0; k--) if (hist[k] && hist[k].charAt(0) !== '#' && hist[k].split('\t')[1]) {
        const c = hist[k].split('\t'); c[1] = '不存在的名字-declared'; hist[k] = c.join('\t'); }
      writeFileSync(join(fx, 'champion-map/data/page/slot-history.tsv'), hist.join('\n') + '\n', 'utf8');
      const FX = loadSlotId(fx);
      ok(cut > 0, '⑪c 前提：正对照没能改到活槽那一段（时间轴里找不到 wid=' + String(SIDI.live.wid).slice(0, 8) + '）⇒ 这只眼是瞎的');
      ok(!FX.live.coordsId, '⑪c 合成正对照：时间轴身份挖掉 + 声明改指不存在的名字 ⇒ 解析必须认不出（实测认成「' + (FX.live.coordsId || '(空)') + '」）');
      rmSync(fx, { recursive: true, force: true });
    }
  }

  /* ⑫ 用户 11-12：新点只进地图、不进谱系图 ⇒ 每个 display 点都必须在谱系表里有行。
   *   谱系表只有一份：data/page/lineage.tsv（2026-11-23 起 lineage-g3 退役）。
   *   这不是页面生成器能替调用方补的：add-point 只写 registry/display，家族/父边是人工判定；
   *   所以这里钉**覆盖**，漏一枚就红，并点名缺的是谁。 */
  {
    const rd = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
    const DH = rd('champion-map/data/unified.tsv'), did = DH[0].split('\t').indexOf('id');
    const disp = DH.slice(1).map((l) => l.split('\t')[did]).filter(Boolean);
    /* 11-17 家族号单源化：`registry.fam/fam_label` 是唯一真源；2026-11-23 起血统列也并入 registry，lineage-g3 退役。
     *   下面查家族号时：表自己带 fam 就用表的（lineage.tsv 是生成物，它空了=过期，要能被抓住），
     *   不带就回 registry 查 —— ⑫ 的语义一格没松。 */
    const RG = rd('champion-map/data/registry.tsv'), RH = RG[0].split('\t');
    const rId = RH.indexOf('pack_id'), rFam = RH.indexOf('fam'), rLab = RH.indexOf('fam_label');
    const REGF = new Map();
    if (rId >= 0 && rFam >= 0 && rLab >= 0) for (const l of RG.slice(1)) { const c = l.split('\t');
      if (c[rId]) REGF.set(c[rId], { fam: c[rFam] === undefined ? '' : c[rFam], lab: c[rLab] === undefined ? '' : c[rLab] }); }
    eq(rId >= 0 && rFam >= 0 && rLab >= 0, true, '⑫ registry.tsv 必须带 pack_id/fam/fam_label 三列——家族号的唯一真源');
    const familyProbe = spawnSync(process.execPath, ['tools/probe-family-classifier.mjs'], { encoding: 'utf8', timeout: 30000 });
    eq(familyProbe.status, 0, '⑫g 自动归族必须优先已有家族、差异大才新建，且拒绝架构/特征缺失：' +
      String(familyProbe.stdout || familyProbe.stderr || '').trim().slice(-500));
    const lin = new Set(), famTs = new Map(), newBad = [], stale = [];
    for (const f of ['champion-map/data/page/lineage.tsv']) {
      const R = rd(f), hd = R[0].split('\t');
      const id = hd.indexOf('id'), fam = hd.indexOf('fam'), lab = hd.indexOf('famLabel'), ts = hd.indexOf('ts');
      for (const l of R.slice(1)) { const c = l.split('\t'); if (!c[id]) continue;
        const rf = REGF.get(c[id]) || { fam: '', lab: '' };
        /* registry 优先：家族号只在它那里定一份；表自己带的那列（只有 lineage.tsv 带）拿来对账，见 ⑫f。 */
        const F = rf.fam !== '' ? rf.fam : (fam >= 0 && c[fam] !== undefined ? String(c[fam]) : '');
        const L = rf.lab ? rf.lab : (lab >= 0 ? c[lab] : '');
        if (F === '' || !L) continue;                       /* 家族号解不出来 = 这行不算覆盖（与旧判据同形） */
        if (f.endsWith('lineage.tsv') && rf.fam !== '' && fam >= 0 && c[fam] !== undefined && c[fam] !== '' && String(c[fam]) !== rf.fam) stale.push(c[id] + '(lineage=' + c[fam] + ' registry=' + rf.fam + ')');
        lin.add(c[id]); const FF = famTs.get(F) || { n: 0, t: 0 }; FF.n++; if (c[ts]) FF.t++; famTs.set(F, FF);
        if (Number(F) >= 18) { const wi = hd.indexOf('wid'), ms = hd.indexOf('metaSeed'), ps = hd.indexOf('parentSrc'); const bad = [];
          if (!c[ts]) bad.push('ts'); if (!c[wi]) bad.push('wid'); if (!c[ms]) bad.push('metaSeed'); if (!c[ps]) bad.push('parentSrc');
          if (bad.length) newBad.push(c[id] + '缺' + bad.join('/')); } }
    }
    const miss = disp.filter((id) => !lin.has(id));
    eq(miss.length, 0, '⑫ display 有 ' + disp.length + ' 枚，谱系表覆盖 ' + lin.size + ' 枚；缺 ' + miss.length + ' 枚：' + miss.slice(0, 8).join(',') +
      ' ⇒ 这些点只会出现在地图，不会出现在谱系图（家族号/父边补进 registry，再跑 node champion-map/lineage.mjs && node champion-map/rebuild-map.mjs）');
    /* ⑫e（11-17 新增，随家族号单源化）：每个上图的点都必须在 registry 里有行且带家族号。
     *   判的两种真事故：11-16 那枚池成员压根没进 registry（页面有环、账上没人）‖ 11-17 那 4 枚 MSB15
     *   在 registry 里 fam 是空的（点只出现在地图、不出现在谱系图）。两条都得红，缺一不可。 */
    const noRow = disp.filter((x) => !REGF.has(x));
    const noFam = disp.filter((x) => REGF.has(x) && REGF.get(x).fam === '');
    eq(noRow.length + noFam.length, 0, '⑫e display 有 ' + disp.length + ' 枚，registry 里' +
      (noRow.length ? ' 没有行的 ' + noRow.length + ' 枚：' + noRow.slice(0, 8).join(',') : '') +
      (noRow.length && noFam.length ? ' ‖' : '') +
      (noFam.length ? ' fam 为空的 ' + noFam.length + ' 枚：' + noFam.slice(0, 8).join(',') : '') +
      ' ⇒ 家族号只在 registry 存一份，缺哪一格补哪一格（别把 fam 塞回 sidecar，本门与 viewer/add-point 都会拒）');
    /* ⑫f `lineage.tsv` 是生成物 ⇒ 它自带的 fam 必须与 registry 一致。不一致就是**生成物过期**：
     *   页面吃这份，而 `rebuild-map` 不跑 `lineage.mjs`（接机走的是 sidecar + registry 那条路），
     *   所以手改过 lineage.tsv、或改完 registry 忘了重生成，都不会被别处抓到。11-17 实测当前 989/989 一致。 */
    eq(stale.length, 0, '⑫f lineage.tsv 自带的 fam 与 registry 不一致 ' + stale.length + ' 枚：' + stale.slice(0, 8).join(' ‖ ') +
      ' ⇒ 生成物过期了（跑 node champion-map/lineage.mjs 重生成，别手改 lineage.tsv 的这一列）');
    const emptyFams = [...famTs].filter(([, v]) => v.n > 0 && v.t === 0).map(([f, v]) => f + '(n=' + v.n + ')');
    eq(emptyFams.length, 0, '⑫b 有 ' + emptyFams.length + ' 个家族的所有行 ts 为空：' + emptyFams.join(',') +
      ' ⇒ 这一行画不出来（家族 20 第一次就是这么空的），必须给至少一枚非空训练时刻');
    eq(newBad.length, 0, '⑫c 新家族（fam>=18）的行必须带全 ts/wid/metaSeed/parentSrc：' + newBad.slice(0, 8).join(' ‖ ') +
      ' ⇒ 自动进图只写 id/fam/ts 会得到“有行但数据全空”');
    /* ⑫d 融合行的第二/第三父边。为什么钉这条（11-12 实测）：两张家谱表里 `parentSrc=soup` 一共 7 枚
     *   （lineage.tsv 6 + lineage-g3.tsv 1），它们的第二/第三父**全是手写进表的**；而 add-point 生成的谱系行
     *   只有 12 个字段、压根不写 parentOf2/parentSrc2/parentOf3/parentSrc3（那两个名字在 add-point 里出现 0 次），
     *   也没有任何入参能把额外的父传进去 ⇒ 新的融合点走自动进图就只剩一根边，而"有父边"在图上看着完全正常。
     *   ⚠ 两表列集不一样：lineage.tsv 有 parentOf2/parentName2/parentSrc2 而**没有第三父那一维**，
     *     lineage-g3.tsv 才有 parentOf3/parentSrc3 ⇒ 必须按这张表自己的表头判，
     *     拿一张表的列去套另一张会把 6 枚老汤全误报成缺列（"算不出"不许当"算过且干净"，也不许反过来）。 */
    {
      const soupBad = [], soupGap = [], judged = [];
      let soupSeen = 0;
      for (const f of ['champion-map/data/page/lineage.tsv']) {
        const R2 = rd(f), C2 = R2[0].split('\t');
        const iId = C2.indexOf('id'), iPS = C2.indexOf('parentSrc'), iP = C2.indexOf('parentOf'), iP2 = C2.indexOf('parentOf2');
        const iPS2 = C2.indexOf('parentSrc2'), iPS3 = C2.indexOf('parentSrc3'), iP3 = C2.indexOf('parentOf3');
        if (iId < 0 || iPS < 0 || iP < 0 || iP2 < 0) { judged.push(f.replace(/^.*\//, '') + '(没得判：缺 parentOf2 这一列)'); continue; }
        judged.push(f.replace(/^.*\//, '') + '✓');
        for (const line of R2.slice(1)) {
          const c = line.split('\t');
          const nonempty = (i) => i >= 0 && c[i] !== undefined && String(c[i]).trim() !== '';
          const soup = c[iPS] === 'soup' || (iPS2 >= 0 && c[iPS2] === 'soup');
          if (!soup) continue;
          soupSeen++;
          if (!nonempty(iP2)) soupBad.push(c[iId] + '(parentSrc=' + c[iPS] + (iPS2 >= 0 ? '/2=' + c[iPS2] : '') + ')');
          if (nonempty(iP3) && !nonempty(iP2)) soupGap.push(c[iId]);
        }
      }
      eq(soupBad.length, 0, '⑫d 标成 soup 的行必须带第二父（parentOf2 非空）：量过 ' + soupSeen + ' 枚 ‖ 缺 ' + soupBad.length +
        ' 枚（' + soupBad.slice(0, 8).join(' ‖ ') + '）⇒ 融合点只剩一根边时图上看着"有父"，但谱系把"混了谁的权重"读成了单亲热启动');
      eq(soupGap.length, 0, '⑫d 不许 parentOf3 有值而 parentOf2 空（边编号断档）：' + soupGap.slice(0, 8).join(' ‖ ') +
        ' ‖ 判过的表 ' + judged.join(' '));
    }
  }

  /* ⑮ 阶梯签名必须锁住池成员名册（12-01 AUDIT §六 7）+ 跨档命令干跑自证（AUDIT §六 8）：
   *   以前 `sigOf` 不含池名册，换池成员不会触发阶梯账过期；补上 `roster=` 后成员增删或跨档当场过期，
   *   `LADDER_CLAIM.modes` 的 sep/σ 也必须自洽（se===0 ⇒ 不许声称 sep；|d|/se < 2 ⇒ 不许标 sep=true）。 */
  {
    const champTiers = (Bots.DIFF_TIERS || []).filter(t => t.kind === 'champ');
    const nowSig = sigOf(champTiers);
    eq(nowSig, LADDER_CLAIM.sig, '⑮ 难度阶梯签名过期（改了 DIFF_TIERS 或池成员名册，须重跑 probe-diff-ladder 并更新 diff-ladder-claims.mjs）'
      + '\n     现算=' + nowSig + '\n     在册=' + LADDER_CLAIM.sig);
    /* ⑮b 替身锚（12-08 夜班）：换尺必须说话。12-07 白天强化过一次 makeRuleHuman，阶梯绝对电平掉了 6.2/17.3/23.3pt，
       而当时只有 `source` 里一句话记着 ⇒ 这条 clause 把"尺没换"变成机器读数（口径与理由见 diff-ladder-claims.mjs 的 humanAnchor）。
       钉的是"1 席替身 vs 4 席整桌 st:mix"，**不吃池成员** ⇒ 正常换池不会让它红。 */
    const HA = LADDER_CLAIM.humanAnchor;
    if (HA && typeof HA.win === 'number') {
      const argv = String(HA.cmd || '').replace(/^node\s+/, '').split(/\s+/).filter(Boolean);
      const hr = spawnSync(process.execPath, argv, { cwd: process.cwd(), encoding: 'utf8', timeout: 300000 });
      const out = String(hr.stdout || '');
      const row = out.split('\n').filter(l => l.indexOf('整桌脚本') >= 0).pop() || '';
      const m = /替身夺冠\s*([0-9.]+)%/.exec(row);
      ok(hr.status === 0 && !!m, '⑮b 替身锚跑不出来（exit=' + hr.status + '）⇒ "尺没换"这件事无法自证：' + String(hr.stderr || out).slice(-180));
      if (m) ok(Math.abs(Number(m[1]) - HA.win) <= (HA.tol || 0.05),
        '⑮b 替身锚动了：现算 ' + m[1] + '% vs 在册 ' + HA.win + '%（容差 ' + (HA.tol || 0.05) + 'pt，打印精度内逐位相等）'
        + '\n     ⇒ 规则四件套 / policy 特征 / makeRuleHuman / st:mix 至少一处变了。'
        + '有意的就重跑并更新 humanAnchor.win，并在 CHANGELOG 明写"阶梯电平换尺"（旧读数就此成 vintage，不许与新数比大小）；'
        + '无意的就是这条要抓的东西。');
    }
    const fakePool = trows.map(r => ({ id: r[th.id], wid: r[th.wid], tier: r[th.tier] }));
    if (fakePool.length) {
      fakePool[0] = { ...fakePool[0], tier: fakePool[0].tier === 'hard' ? 'soft' : 'hard' };
      ok(sigOf(champTiers, fakePool) !== nowSig, '⑮ 正对照：翻改池表任一成员带位必须改变 `sigOf`（否则名册签名是装饰）');
    }
    for (const [mk, rows] of Object.entries(LADDER_CLAIM.modes || {})) {
      for (const p of rows) {
        const sigZ = p.se > 0 ? Math.abs(p.d) / p.se : -1;
        eq(Boolean(p.sep), sigZ >= 2, '⑮ ' + mk + ' ' + p.from + '→' + p.to + ' 的 sep=' + p.sep + ' 与 |d|/se=' + sigZ.toFixed(2) + ' 自相矛盾');
      }
    }
    const reTier = trows.find(r => r[th.id] === 'TA-R9') || trows.find(r => (r[th.tier] === 'hard' || r[th.tier] === 'soft') && r[th.promoteVerdict] === 'pass' && r[th.seatKill] === '0');
    if (reTier) {
      const targetTier = reTier[th.tier] === 'hard' ? 'soft' : 'hard';
      const dr = spawnSync(process.execPath, ['tools/pool-add.mjs', '--id=' + reTier[th.id], '--tier=' + targetTier, '--dry'], { cwd: process.cwd(), encoding: 'utf8' });
      eq(dr.status, 0, '⑮ `pool-add --id=' + reTier[th.id] + ' --tier=' + targetTier + ' --dry` 跨档路径必须跑通（exit=' + dr.status + '）：' + String(dr.stdout || dr.stderr || '').slice(-200));
    }
    /* ⑮c 2P 相对分母必须与当前池、当前规则指纹同代。12-19 事故：产品规则换了三代，`pool-2p-dist.tsv` 仍停在旧指纹，
       候选侧却已拿新指纹重跑；只在 promote 加载时才报错不够，页面会继续展示陈旧分布。 */
    const D2P = 'champion-map/data/page/pool-2p-dist.tsv';
    ok(existsSync(D2P), '⑮c 2P 相对分母表不在：' + D2P + ' ⇒ 跑 node tools/pool-2p-dist.mjs');
    const d2 = spawnSync(process.execPath, ['tools/p2-baselines.mjs', D2P], { cwd: process.cwd(), encoding: 'utf8' });
    eq(d2.status, 0, '⑮c 现役池 2P 相对分母未与当前规则/剂量同代：' + String(d2.stderr || d2.stdout || '').trim().slice(-260));
    const d2Row = String(d2.stdout || '').match(/poolN=(\d+) games=(\d+)/);
    if (d2Row) {
      eq(Number(d2Row[1]), trows.length, '⑮c 2P 分母池规模 ' + d2Row[1] + ' ≠ 当前池成员 ' + trows.length + ' ⇒ 换池后须重跑 node tools/pool-2p-dist.mjs');
      ok(Number(d2Row[2]) >= 80, '⑮c 2P 分母剂量 ' + d2Row[2] + ' 局/格低于在册线 80 局/格');
    }
    const staleDir = mkdtempSync(join(tmpdir(), 'np-d234-p2fp-'));
    try {
      const staleFile = join(staleDir, 'pool-2p-dist.tsv');
      const staleSource = readFileSync(D2P, 'utf8').replace(/\r/g, '').split('\n').filter(l => l.trim());
      const iFp = staleSource[0].split('\t').indexOf('rulesFingerprint');
      ok(iFp >= 0, '⑮c 正对照前置：2P 分母表必须有 rulesFingerprint 列（实测表头 ' + staleSource[0] + '）');
      if (iFp >= 0) {
        const staleRows = staleSource.map((l, i) => {
          if (!i) return l;
          const c = l.split('\t');
          c[iFp] = '00000000';
          return c.join('\t');
        });
        writeFileSync(staleFile, staleRows.join('\n') + '\n');
        const stale = spawnSync(process.execPath, [join(process.cwd(), 'tools', 'p2-baselines.mjs'), staleFile], { cwd: process.cwd(), encoding: 'utf8' });
        eq(stale.status, 2, '⑮c 正对照：把 2P 分母的 rulesFingerprint 改成旧值必须被拒绝（实测 exit=' + stale.status + '）');
      }
      /* 池名册维度：12-20 的漏口。同规模换槽（一进一退）既不改规则指纹也不改枚数，只改名单 ⇒
         光比 `poolN` 会把上一代名单的 med/p10 当成现役基准。生成器已带 `poolSig`，这里验它真的有牙。 */
      const iSig = staleSource[0].split('\t').indexOf('poolSig');
      ok(iSig >= 0, '⑮c 2P 分母表必须有 poolSig 列（实测表头 ' + staleSource[0] + '）⇒ 重跑 node tools/pool-2p-dist.mjs');
      if (iSig >= 0) {
        const otherRows = staleSource.map((l, i) => {
          if (!i) return l;
          const c = l.split('\t');
          c[iSig] = '000000000000';
          return c.join('\t');
        });
        const otherFile = join(staleDir, 'pool-2p-dist-othersig.tsv');
        writeFileSync(otherFile, otherRows.join('\n') + '\n');
        const other = spawnSync(process.execPath, [join(process.cwd(), 'tools', 'p2-baselines.mjs'), otherFile], { cwd: process.cwd(), encoding: 'utf8' });
        eq(other.status, 2, '⑮c 正对照：把 2P 分母的 poolSig 改成别的名单必须被拒绝（实测 exit=' + other.status + ' ‖ ' + String(other.stdout || other.stderr || '').trim().slice(-160) + '）');
      }
    } finally {
      rmSync(staleDir, { recursive: true, force: true });
    }
    /* ⑮d canonical 人席表必须与当前规则、当前池名册同代，且逐枚覆盖。旧表没有 `rulesFingerprint` 列，
       规则换代后仍能给人席杀刀喂一套陈旧基准；本条把这条账从"入池时才发现"提到 ship 门。 */
    const SEAT_FILES = ['champion-map/pool-seat-90210.tsv', 'champion-map/pool-seat-90211.tsv'];
    const seatTables = SEAT_FILES.map(f => {
      ok(existsSync(f), '⑮d canonical 人席表不在：' + f + ' ⇒ 跑 node tools/pool-seat-canonical.mjs --force');
      return existsSync(f) ? seatRd(f, readFileSync(f, 'utf8')) : null;
    }).filter(Boolean);
    if (seatTables.length === SEAT_FILES.length) {
      const vintage = seatPairVintageErrors(seatTables, rulesFingerprint(), poolSeatSignature({ h: th, rows: trows }));
      eq(vintage.length, 0, '⑮d canonical 人席表与当前代次不一致：' + vintage.slice(0, 5).join(' ‖ '));
      const wantIds = new Set(['bundled-champion-3p'].concat(trows.map(r => r[th.id])));
      for (const f of SEAT_FILES) {
        if (!existsSync(f)) continue;
        const table = seatRd(f, readFileSync(f, 'utf8'));
        const have = new Set(table.rows.map(r => r[table.h.id]));
        const miss = Array.from(wantIds).filter(x => !have.has(x));
        eq(miss.length, 0, '⑮d ' + f + ' 缺基准/池成员 ' + miss.slice(0, 8).join(' ‖ ') + ' ⇒ 跑 node tools/pool-seat-canonical.mjs --force');
      }
    }
  }
  /* 原 D169 的唯一保留腿（2026-12-21 并入 D234）：旧 isClosed 对 Lctl 的实测反例。
   * 已否掉的 isClosedShaped 死实验已从 pool-frontier-lib 删除；别再让它复活。 */
  const lctl = { gained: 404, spentRate: 0.092, bigCardPerGame: 5.58, leftoverPerGame: 0.05 };
  eq(PF_FRONT.isClosed(lctl, 0.5, 100), false, 'Lctl 的珠子经济（花珠率 9.2% · 过期 9.1/局）必须被判 ✘ —— 旧判据在这件事上是对的（原 D169 断言并入）');
});
}

