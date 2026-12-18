/*#np-part-header
{"file":"tools/gates/probe-rulers.mjs","part":"probe-rulers","group":"probe","ranges":[[5303,5314],[6946,7059],[7531,7660],[9121,9175]],"gates":[5303,6946,7531,9121,9140],"patched":[]}
#np-part-header-end*/
import { makeCtx, NP_GATE_FILES, npSourceAll } from './_ctx.mjs';
import { humanPrototypes, laserEyePayoff, curseOrphanStats, preShrinkClearStats, fieldBPair } from '../audit-lib.mjs';
/* §改（2026-10-22 千问·第九批）：D178 原来用三条正则钉 `probe-human-seat.mjs` 的**源码形状**
 * （必须 import duelAssembly ‖ 不许出现 autoGameN( ‖ 不许写 `pickDefend ||` 兜底链）⇒ 换成**数值同一性**。
 * §再改（2026-10-23 千问·v1.8.18）：那"一遍重算"以前是在**门自己的进程**里做的 ⇒ 整轮里被前面某条门留在共享沙箱的
 *   模块级状态污染（`--only="D178 "` 绿、整轮红）。现在重算在**干净子进程**里做（与工具同条件），
 *   并加一条 ①″ 现取一份全新 boot 当出厂位、点名任何没复位的旋钮。两个 import 因此只出现在生成给子进程的那段源码里。 */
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
/* 2026-12-14：probe-instruments 下的量具只读 `js/core` / `js/train` / `js/pool-draw`，
 *   全部不读 `js/ui/**`（grep 过 `readFileSync|import|vm` 的实际路径；UI 只出现在注释里）。
 *   但 np-cache 原来把整个 `js/` 混进内容键 ⇒ 改一页规则页就让这 33 条门全部冷跑，
 *   CI 上又多抢 CPU，probe-instruments 实测被拖到 17 分钟。这里只对**本门的缓存**排除 UI；
 *   ui-contract / 其它 part 仍按完整源码树取键。 */
const PROBE_CACHE_IGNORE = ['js/ui/', 'js/pool-manifest.js', 'js/bundled-champion-pool', 'js/pool-packs/'];
function spawnProbeCached(argv, opts) {
  return spawnCached(argv, Object.assign({}, opts || {}, { cacheIgnore: PROBE_CACHE_IGNORE }));
}
/* 每个门单元的**原始行号**（与下面 register() 里 t() 的调用次序一一对应）⇒ runner 按它排序执行。 */
export const ords = [5303, 6946, 7531, 9121, 9140];
/* ⚠ 本文件**不执行**任何门：只把 [[原始行号, 门名, 门函数]] 交给 runner 的 t()。 */
export function register(t) {
t('D88 门地形量具：截断口径 / 分类完备 / 广度取数 / 参照行警告 —— 全部改成跑一遍再核它的 --json（v1.8.12）', function () {
  /* v1.5.100 起这条原本是**五条源码文本钉**（"那个文件里必须有 `split('（')[0]`"、"必须有'参照行'这三个字"…）。
   * v1.8.12（用户 10-23「门禁目标是功能实现而不是判文本」+「小东西也清掉」）换成跑工具：
   *   跑的时候正好抓到两处**文本钉永远抓不到的静默腐烂**（都写进 `gate-landscape.mjs` 的注释并修了）：
   *   ① `最大单卡占比 ([\d.]+)%` 跟不上标签变成 `最大单卡占比（**非ジ**）63.0%` ⇒ `mc` 恒 '—' ⇒ 最下面那组"广度 vs 清场"对照**一直是 0 个 / 0 个**，
   *      而 stdout 的标题与两个标签照样印 ⇒ 旧那条"必须给出两组对照"的钉**一直绿着**；
   *   ② `/G [\d.]+ < 3/` 跟不上挂科写法变成 `G(long) 2.38 < 3` ⇒ 那一行掉进 `(其它)`、`各门阻塞次数` 的 G<3 少计（实测 `v7w3c-93`）。
   *   ⇒ 这两条旧钉的共同点：它们判的是"这行代码存在"，坏的是"这个数取不到"——**字符串没动，所以不会红**。 */
  const dir = mkdtempSync(join(tmpdir(), 'd88-'));
  const outJson = join(dir, 'gl.json');
  /* 样本按"能不能咬住"来挑，不是随便挑两枚（**口径写在这，换样本要重核这几条不变式**）：
   *   `v7f5t-92` = 陷阱已装填的那一枚（✗ 且 head 里没有"场B 清场"、读数里有 ⇒ 截断一坏就露形）
   *   `v7w3c-93` = 旧版掉进 `(其它)` 的那一枚（G(long) 写法）
   *   `FIXTURE_PACK` = ✅ 全过的那一枚（给 pass/rows 一个非平凡值） */
  const SAMPLES = ['docs/artifacts/v7f5t-92.bak', 'docs/artifacts/v7w3c-93.bak', FIXTURE_PACK];
  const run = spawnSync(process.execPath,
    ['tools/gate-landscape.mjs'].concat(SAMPLES, ['--json=' + outJson]),
    { encoding: 'utf8', timeout: 600000 });
  eq(run.status, 0, 'gate-landscape 要跑得通（stderr=' + String(run.stderr || '').slice(0, 240) + '）');
  ok(existsSync(outJson), '必须能导出 --json（否则这些不变式又只能靠肉眼读表）');
  const J = JSON.parse(readFileSync(outJson, 'utf8'));
  /* 12-19：场B 降级为尺 ⇒ 分类表里换成真正在拦人的『场A 还手』（gate-landscape 的 tally 同步改了）。
   *   这张表的意义是"有哪几类挂科写法"，少一类就必须在这儿少一行，否则腿② 的"不许掉进 (其它)"会假绿。 */
  const GATES = ['座位偏座', 'G<3', '反弹墙', '场A 还手', '零攻击局'];
  /* 腿①：输入不许被静默丢掉（缺文件那一支会少算一行，而旧版只印一行字就继续）。 */
  eq(J.rows, SAMPLES.length, '逐行数下来的行数必须等于传入的包数（缺文件/被当路径的旗标都会让它少一行）：实测 rows=' + J.rows + ' ‖ 输入 ' + SAMPLES.length);
  /* 腿②：分类完备 —— 任何 ✗ 行都不许掉进 `(其它)`（掉进去 = 有一种挂科写法这张表不认识，而汇总里看不见它）。 */
  const other = J.rowsData.filter(function (d) { return d.blocked.indexOf('(其它)') >= 0; });
  eq(other.length, 0, '不许有行掉进 `(其它)`（实测 ' + other.map(function (d) { return d.nm + '←' + d.head; }).join(' ‖ ') + '）⇒ 有新的挂科写法没被认进五道门');
  /* 腿③：截断口径（这次是真的**非空**判据：陷阱那一行必须"读数里有场B、head 里没有" ⇒ 若把 split('（')[0] 摘掉，它就会多出 '场B'）。 */
  /* 陷阱的含义随换代**变得更要紧**：场B 现在是 notes（尺），它**只许**出现在读数里、绝不许出现在挂科清单里。
   *   所以这一条现在同时判两件事：① 截断口径还对（head 只到第一个括号之前）；② **尺没被当成闸**——
   *   若哪天有人把 notes 里的『场B 清场』也塞进 blocked，head 就会出现它 ⇒ 这一条当场红。 */
  const armed = J.rowsData.filter(function (d) { return !d.ok && !d.head.includes('场B') && /场B 清场 [\d.]+\/局/.test(d.full); });
  ok(armed.length > 0, '⚠ 陷阱没装填 ⇒ **本批对"截断口径"没有判语权**（要换一个"✗ 且读数里有场B 清场"的包，别把这条当已过）：实测装填 ' + armed.length + ' 行');
  /* 腿③'：**门自己按"第一个括号之前"再推一遍挂科标签，与工具给出的 `blocked` 逐行比对**。
   *   这是刻意留的**第二份实现**（同 `state.js:opponentsOf` 那次的教训：两份不一致当场炸，比一条注释可靠）。
   *   ⚑ 为什么不用"泄漏"那种单向检查：把 `.split('（')[0]` 摘掉之后，`head` 自己就含上了读数 ⇒
   *     "读数里有、head 里没有"这个前提同时消失 ⇒ 泄漏判据恒假、只有"陷阱没装填"那条会响（实测就是这样）。
   *     自己重推一遍才能在**同一具 mutation** 上给出准确的那一句。 */
  const expectLabels = function (full) {
    const h = String(full).split('：').slice(1).join('：').split('（')[0];
    const e = [];
    if (h.includes('座位偏座')) e.push('座位');
    if (/G(?:\((?:long|multi)\))?[\s]*[\d.]+ < 3/.test(h)) e.push('G<3');
    if (h.includes('反弹墙')) e.push('墙');
    if (h.includes('场A 还手')) e.push('还手');
    if (h.includes('场B 清场')) e.push('场B');   /* 只许出现在读数/notes，出现在挂科清单里就是 12-19 降级没落地 */
    if (h.includes('零攻击局')) e.push('退化');
    return e;
  };
  const mismatch = J.rowsData.filter(function (d) {
    if (d.ok) return d.blocked.length > 0;
    const e = expectLabels(d.full).slice().sort().join(',');
    return e !== d.blocked.slice().sort().join(',');
  });
  eq(mismatch.length, 0, '逐行的阻塞标签必须与"按第一个括号之前重推一遍"的结果**逐字相等**（不等 = 截断口径变了/漏了一个标签）：实测 ' +
    mismatch.map(function (d) { return d.nm + ' 工具=[' + d.blocked.join(',') + '] 重推=[' + expectLabels(d.full).join(',') + ']'; }).join(' ‖ '));
  /* 腿④：广度取数不许恒空（就是抓 ① 那种腐烂：标签还在、数取不到 ⇒ 两组都是 0 个）。 */
  ok(J.broadN + J.narrowN > 0, '广度分组的样本不许恒 0（`最大单卡占比` 那一列取不到数时两组都是 0 个，而 stdout 照样印标题）：实测 宽=' + J.broadN + ' ‖ 窄=' + J.narrowN);
  /* 腿⑤：汇总自洽 —— pass + ✗ = rows，且 tally 之和 = 全部阻塞标签数（防"逐行判了但没计进汇总"）。 */
  const failRows = J.rowsData.filter(function (d) { return !d.ok; });
  eq(J.pass + failRows.length, J.rows, '汇总里"全过 + 未过"必须等于行数：实测 pass=' + J.pass + ' ‖ ✗=' + failRows.length + ' ‖ rows=' + J.rows);
  const labelCount = J.rowsData.reduce(function (a, d) { return a + d.blocked.length; }, 0);
  const tallySum = GATES.reduce(function (a, g) { return a + (J.tally[g] || 0); }, 0);
  eq(tallySum, labelCount, '`各门阻塞次数` 之和必须等于逐行阻塞标签数（少一个就是有一道门的计数没接上）：实测 tally=' + tallySum + ' ‖ 标签=' + labelCount);
  /* 腿⑥：参照行那句警告必须**按实际输入**出现（v1.8.12 之前它是无条件印的，传什么都说"第一行是在位包" ⇒ 那句话本身是假的）。 */
  const so = String(run.stdout || '');
  const firstIsIncumbent = ['js/bundled-champion-3p.js', 'js/bundled-champion.js'].indexOf(SAMPLES[0]) >= 0;
  ok(firstIsIncumbent === (so.indexOf('**在位包（参照行）**') >= 0),
    '第一枚是在位槽 ⇒ 必须印参照行警告；不是 ⇒ 必须明说"没有参照行"（实测 first=' + SAMPLES[0] + ' ‖ 印了参照行=' + (so.indexOf('**在位包（参照行）**') >= 0) + '）');
  /* 腿⑦（唯一保留的静态钉，理由写在这）：`--exam-first=0` 是**传给子进程的旗标**，工具的输出里没有任何一列能区分"跳过了 A 卷"与"跑了 A 卷"
   *   ⇒ 判它只能判"这行装配还在"。它是"输入必须真的带上这个参数"那一类（同 `audit-lib` 的 `readTrainEnv` 形状），不是判文案。
   *   ⚠ 若哪天 promote 的输出里出现了"A 卷已跳过"这类可观测标记，这条应当立刻换成行为判据并删掉这里的注释。 */
  ok(readFileSync('tools/gate-landscape.mjs', 'utf8').indexOf("'--exam-first=0'") >= 0,
    '体检必须带 `--exam-first=0`（跳过 A 卷那 1400 局；五道门不依赖它）⇒ 没有可观测的输出能证明它带没带，所以这条只能静态判，已注明代价');
  rmSync(dir, { recursive: true, force: true });
});

t('D137 三把量具（v1.5.190）：判定必须过显著性 · 通吃必须"除 2P"排序 · "读不出"必须分得出是算力还是钱墙（Q-9/Q-10）', function () {
  /* ===== ① skill-report：判定标签只许贴在"分得出"的卡上 =====
   * 病（Q-9 原话：30 张里 21 张读不出，而表上没有 SE ⇒ 读表人把"读不出"当"没价值"）：
   * 旧门槛 `|Δ|>0.5pt` 比本工具自己的配对噪声（实测中位 ±3.4pt）**还小** ⇒ 一部分标签是贴给噪声的。
   * 判据不钉文本：**从 --json 产物里逐行复核不变式**（四象限标签 ⇒ |Δ|>1.96·SE；消融标签 ⇒ |Δ_lost|>1.96·banSE）。 */
  const dir = mkdtempSync(join(tmpdir(), 'd137-'));
  const outHtml = join(dir, 'r.html'), outJson = join(dir, 'r.json');
  const run = spawnSync(process.execPath,
    ['tools/skill-report.mjs', '3', '2', outHtml, '--champ=' + FIXTURE_PACK, '--json=' + outJson],
    { encoding: 'utf8', timeout: 600000 });
  eq(run.status, 0, 'skill-report 要跑得通（stderr=' + String(run.stderr || '').slice(0, 200) + '）');
  ok(existsSync(outJson), '必须能导出 --json（否则这条判据只能靠肉眼读 HTML）');
  const rep = JSON.parse(readFileSync(outJson, 'utf8'));
  ok(rep.targetPt > 0, 'JSON 里要带 `targetPt`（"要辨几 pt"这件事必须随产物一起落盘，不然价码就丢了）');
  const QUAD = ['坑（', '主力（', '没学会的强招', '死技能（'];
  const monoBad = [], banBad = [], noSe = [];
  for (const r of rep.rows) {
    if (typeof r.se !== 'number') noSe.push(r.name);
    if (r.banLost == null) {
      if (QUAD.some(function (q) { return String(r.verdict).indexOf(q) === 0; })) {
        if (!(r.se > 0) || !(Math.abs(r.delta) > 1.96 * r.se)) monoBad.push(r.name + '=' + r.verdict + ' Δ=' + (100 * r.delta).toFixed(1) + ' SE=' + (100 * r.se).toFixed(1));
      }
    } else {
      if (typeof r.banSe !== 'number') noSe.push(r.name + '(消融)');
      const isLoad = String(r.verdict).indexOf('承重') === 0 || String(r.verdict).indexOf('陷阱') === 0;
      if (isLoad && !(r.banSe > 0) || (isLoad && Math.abs(r.banLost) <= r.banMde)) {
        banBad.push(r.name + '=' + r.verdict + ' Δ_lost=' + (100 * r.banLost).toFixed(1) + ' SE=' + (r.banSe > 0 ? (100 * r.banSe).toFixed(1) : '?'));
      }
    }
  }
  eq(noSe.length, 0, '每行都必须带配对 SE（`se` / `banSe`）：' + JSON.stringify(noSe));
  eq(monoBad.length, 0, '不许给"分不出"的卡贴四象限标签（Q-9 的正面钉）：' + JSON.stringify(monoBad));
  eq(banBad.length, 0, '消融臂同一条规矩（承重/陷阱要过 1.96·SE）：' + JSON.stringify(banBad));
  /* ===== ①b（11-04 千问，并进同一条 D137，不另立新门）：**参数不合法不许出报告** =====
   * 病（在册 #66 实测）：把包路径当**第一个位置参数**传（正确写法是 `--champ=`）⇒ `parseInt('scratch/…')=NaN`
   *   ⇒ 旧代码 `const file = CHAMP_FILE || (N > 2 ? 3P : 2P)` 里 `NaN > 2` 是 **false** ⇒ 整份报告量的是
   *   **线上 2P 槽**，退出码 0、HTML 一万八千字、表全填 —— 我拿它当"那枚包的成绩"引用过。
   * 牙按 clause 分别验：① 必须非零退出；② 必须点名收到什么并提示 `--champ=`；③ **不许留下产物文件**
   *   （只拒码不删文件 = 读的人仍会打开上一份/半成品）；④ 合法档必须照旧跑通（上面 `run.status===0` 就是这条）。 */
  {
    const badOut = join(dir, 'guard-should-not-exist.html');
    const bad = spawnSync(process.execPath, ['tools/skill-report.mjs', FIXTURE_PACK, '6', badOut],
      { encoding: 'utf8', timeout: 120000 });
    ok(bad.status !== 0, '人数这一位被填成包路径 ⇒ 必须拒绝（旧行为：静默回退默认槽 + 退出码 0）');
    ok(/--champ=/.test(String(bad.stderr || '')), '拒绝时要给出**正确写法**（点名 `--champ=`），只说"参数错"会被当成打字问题');
    ok(!existsSync(badOut), '拒跑必须**不落产物**（落了就等于给人一份错对象的报告）：' + badOut);
    const badN = spawnSync(process.execPath, ['tools/skill-report.mjs', '99', '6', join(dir, 'guard-n.html')],
      { encoding: 'utf8', timeout: 120000 });
    ok(badN.status !== 0, '人数越界（99）同样要当场拒');
  }
  ok(/要辨[\d.]+pt需\d+局\/组/.test(String(run.stdout || '')),
    '控制台必须印"要辨 X pt 需几局/组"（算力价码；没有它就只剩一句"噪声内"，等于没回答 Q-10）');
  ok(/噪声内.*张/.test(String(run.stdout || '')) && /1\.96SE 中位/.test(String(run.stdout || '')),
    '必须有"可测量性"汇总（多少张分不出 + 本口径噪声中位）⇒ 这是把"读不出"和"没价值"分开的那句话');
  /* ===== ② probe-cross-mode：通吃排序必须"除 2P" =====
   * 病（今天 9 粒历史包实测）：3P 包塞进 2P 格是**结构性 0% 胜/100% 平**（含现役）⇒ 含 2P 的"最弱格"对这批包恒 0，
   * 排序键等于没有，把真正分辨得出的四格糊平。 */
  const cm = spawnProbeCached(['tools/probe-cross-mode.mjs',
    FIXTURE_PACK, 'docs/artifacts/v7aim3-93.bak', 'docs/artifacts/v7divK-31.bak', '--games=6', '--json'],
    { encoding: 'utf8', timeout: 600000 });
  eq(cm.status, 0, '通吃矩阵要跑得通');
  const mx = JSON.parse(String(cm.stdout)).rows;
  ok(mx.length > 0 && mx[0].weakestMulti !== undefined, '每行必须带 `weakestMulti`（除 2P 的最弱格）');
  const byField = {};
  for (const r of mx) { (byField[r.field] = byField[r.field] || []).push(r); }
  for (const f in byField) {
    const arr = byField[f];
    for (let i = 1; i < arr.length; i++) {
      ok(arr[i - 1].weakestMulti.first >= arr[i].weakestMulti.first - 1e-12,
        '环境 ' + f + ' 的排序必须按 `weakestMulti`（第 ' + i + ' 行 ' + arr[i].pack + ' 排在 ' + arr[i - 1].pack + ' 后面却更高）');
    }
  }
  ok(mx.some(function (r) { return r.weakest.id === '2P' && r.weakestMulti.id !== '2P'; }),
    '必须真的存在"含 2P 最弱格 ≠ 除 2P 最弱格"的行（否则这条改动是空操作，两列同形等于没加）');
  /* ===== ③ probe-skill-marginal：把"读不出"分成两种病 =====
   * `机会≈0` 的判据是 `chance`（每局几次机会）⇒ **与局数无关 ⇒ 加算力救不了**；`噪声内` 才是算力问题。
   * 混为一谈就会白烧算力（Q-10 的实际答复：×3.1 算力只把原生口径的可测从 3/30 抬到 4/30，换 `--rich=card` 才到 14/30）。 */
  const mg = spawnProbeCached(['tools/probe-skill-marginal.mjs', '--mode=multi', '--games=6', '--only=ji,gun'],
    { encoding: 'utf8', timeout: 600000 });
  eq(mg.status, 0, '边际价值探针要跑得通');
  const mgOut = String(mg.stdout || '');
  ok(/病因拆开/.test(mgOut), '汇总必须把"读不出"拆成**钱墙 / 算力**两种病（不拆就是让人拿算力去治钱墙）');
  ok(/合计 \d+ 张卡/.test(mgOut), '汇总行要在（可测/噪声内/机会≈0 三分类）');
  ok(!/要 SE→.*需 ~0 局/.test(mgOut), '不许出现"需 0 局"这种假价码（se=0 时该走"读不出"而不是"再跑 0 局就行"）');
});

t('D150 全层口径搬运量具 `probe-layer-caliber.mjs`：搬运必须**自证生效**，且判据数量不许冻结成常数', function () {
  /* 为什么要有这份量具：五道门的输入全部写在 ε=0 上（`audit-lib` 9 处 + `evo.js` 4 处 `policyChooserN(params, 0.15)`），
   * 而 5 人产品跑 ε=0.2 soft（`ui.js:464`）—— v1.5.152 只给"真桌出招份额"补了代理栏（D118），**门本身的输入没有第二口径**。
   * 搬运是两条"改内存不改仓库"的路：① 装载 `evo.js` 前做字符串替换；② 装载后把沙箱里的 `EpirusTrainer.policyChooserN` 包一层。
   * ⇒ 最大风险不是数不对，是**没搬成功而两栏一样**（会被读成"口径无关"）。所以本门判的是"搬运有没有留下证据"，不是某个读数。 */
  const p = readFileSync('tools/probe-layer-caliber.mjs', 'utf8');
  /* §改（2026-10-22 千问·第十批）：原来这条只 forbid 两个串（`writeFileSync` / `appendFile`）⇒ 换一种写盘方式就漏
   *   （`createWriteStream`、`openSync`、`copyFileSync`…都不在串里）。换成一张清单，并**点名是哪个命中的**。
   * 为什么这条不换成本事判据（"跑一遍再比 `git status` 增量必须为空"）：`--part` 在 CI 上是**并行**的，
   *   别的部分瞬时落盘会让本条**假红**（抖动比漏报更难查）⇒ 这条要防的事实很窄（量具只读），清单判足够，
   *   换判据的代价不划算。**这是一条有意留下的静态腿**，不是没看见。 */
  const WRITE_APIS = ['writeFile', 'appendFile', 'createWriteStream', 'openSync', 'copyFileSync', 'renameFile', 'mkdir', 'rmSync', 'unlink', 'truncate'];
  const hitWrite = WRITE_APIS.filter(function (t) { return p.indexOf(t) >= 0; });
  ok(hitWrite.length === 0, '量具必须只读（不许落任何产物）⇒ 实测命中写盘类 API：' + JSON.stringify(hitWrite));
  ok(/process\.exit\(9\)/.test(p) && /SELF\.patched !== EVO_HARDWIRED \|\| SELF\.wrapper <= 0/.test(p),
    '必须有"两条路都自证生效否则作废"的自检（非零退出）—— 缺它时两栏相同会被当成"口径无关"');
  ok(/EVO_HARDWIRED = \(EVO_SRC\.match\(HARDWIRED\)/.test(p) && !/patched !== 4/.test(p),
    '期望的写死处数量必须**从源码现算**（METHODOLOGY 52：冻结成常数的"期望值"会在别人补一处后静默少覆盖）');
  ok(/arguments\.length >= 3 \? orig\.apply/.test(p),
    '包装层必须**原样透传**已经传了 ≥3 个参数的调用（否则会把产品口径自己的四参数调用改坏，制造假差异）');
  /* ⚑ 10-17 夜班（R3）：这一条与 D137 的包参数由活槽换成在册 `FIXTURE_PACK`。本班先在一次性临时树里**量过**再落地（`s79-fixture-probe.mjs`，NP_NOCACHE=1）：D150 12.9s 绿 ‖ D137 10.8s 绿 ⇒
   * 它们那两条"看起来像数据断言"的腿（搬运生效要有差值 / 通吃矩阵里 2P 是最弱格）在这枚夹具上照样成立 ⇒ 不属于"换夹具会误红"那一族。反面例子是同批测的 D141：红（原话"必须有『破龟群 × 现役包』和『头对头 × 现役包』两格"）⇒ 那条留在等拍。 */
  const run = spawnProbeCached(['tools/probe-layer-caliber.mjs', '--packs=' + FIXTURE_PACK, '--games=30'],
    { encoding: 'utf8', timeout: 600000 });
  eq(run.status, 0, '量具要跑得通（' + String(run.stderr || '').slice(0, 200) + '）');
  const out = String(run.stdout || '');
  ok(/工具自检：`evo\.js` 写死处实测 \d+ 处 → 内存里替换了 \d+ 处/.test(out) && /经包装调用 \d+ 次/.test(out),
    '必须印出自检两半（现算数量 + 经包装次数）');
  ok(/攒钱场 设防率/.test(out) && /最长连设防/.test(out) && /五道门总结论/.test(out),
    '必须同时印"五道门的输入"与"门不看的栏（设防持续性）"—— 后者是用户 09-24 实机报的病，前者是门唯一在读的东西');
  const num = function (o, label) {
    const m = new RegExp(label + '[^\\n]*ε=0\\s+([\\d.]+)\\s+产品\\s+([\\d.]+)').exec(o);
    return m ? [Number(m[1]), Number(m[2])] : null;
  };
  const seat = num(out, '座位极差'), wall = num(out, '反弹墙伤害/局');
  ok(!!seat && !!wall, '座位与反弹墙两栏必须能被抓出来（格式变了就一起改本门）');
  ok(seat[0] !== seat[1] || wall[0] !== wall[1],
    '两栏至少一列必须**不同** ⇒ 证明搬运真的到了引擎（全同 = 测量没打开）。实测 座位 ' + seat.join(' vs ') + ' / 墙 ' + wall.join(' vs '));
  /* 对照：把产品口径也设成 ε=0，则两栏必须**逐字相同** —— 这条是上面那条的反证，也顺手钉住"差异来自口径而不是别的参数" */
  const ctl = spawnProbeCached(['tools/probe-layer-caliber.mjs', '--packs=' + FIXTURE_PACK, '--games=30', '--eps=0'],
    { encoding: 'utf8', timeout: 600000 });
  eq(ctl.status, 0, 'eps=0 对照要跑得通');
  const cout = String(ctl.stdout || '');
  const cSeat = num(cout, '座位极差'), cWall = num(cout, '反弹墙伤害/局');
  ok(!!cSeat && !!cWall && cSeat[0] === cSeat[1] && cWall[0] === cWall[1],
    'ε=0 对照下两栏必须相同（实测 座位 ' + (cSeat || []).join('/') + ' · 墙 ' + (cWall || []).join('/') + '）');
  /* 复用方必须**共用**上面那两条搬运路，不许出现第二份口径实现（本仓"同一规则只写一遍"的规矩）。
   * v1.5.223：复用方从 1 个扩到 2 个 —— 理想冠军 7 条量具也要读产品口径的【5】【6】。 */
  for (const rf of ['tools/probe-breadth-flip.mjs', 'tools/probe-ideal-champion.mjs']) {
    const rfSrc = readFileSync(rf, 'utf8');
    /* 语义判定（原来钉的是 `import { build }` 这个**精确形状** ⇒ 复用方一旦同时要第二个 helper，
     *   合法改动就把本门打红；D152/D159 同一族教训）。现在判的是"从那个模块导入的名单里含 build"。 */
    const imp = /import\s*\{([^}]*)\}\s*from\s*'\.\/probe-layer-caliber\.mjs'/.exec(rfSrc);
    ok(!!imp && (imp[1].split(',').map(function (s) { return s.trim(); }).indexOf('build') >= 0),
      '`' + rf + '` 必须从 `probe-layer-caliber.mjs` 导入 `build`（搬运手法单一来源）');
    ok(!/HARDWIRED/.test(rfSrc) && !/vm\.runInNewContext/.test(rfSrc),
      '复用方不许在自己文件里再写一份"替换/装载"逻辑（`HARDWIRED`/`runInNewContext` 都只能活在 `build` 里）：' + rf);
  }
  ok(/export function build/.test(p) && /IS_MAIN/.test(p),
    '被 import 的量具必须"装载不跑 main"（与 behavior-profile.mjs 同规），否则复用时会连带跑出两张表');
  ok(/HARDWIRED/.test(p) && /EVO_HARDWIRED = \(EVO_SRC\.match\(HARDWIRED\)/.test(p),
    '写死处的正则与期望数量必须**同一份常量**（现算），两处各写一遍必漂');
  /* 档案筛（复用同一套搬运）也必须**真跑得通**：09-25 03:30 我给它加"先认货再装载"时漏 import `readFileSync`，
   *   只有把它跑一次才暴露（`node --check` 只抓语法）⇒ 这类"import 漏了"的错误必须由跑通断言兜。 */
  const sw2 = spawnNC(['tools/probe-breadth-flip.mjs', '--every=700', '--limit=2', '--games=6'],
    { encoding: 'utf8', timeout: 600000 });
  eq(sw2.status, 0, '`probe-breadth-flip` 要跑得通（' + String(sw2.stderr || '').slice(0, 200) + '）');
  ok(/结论（n=/.test(String(sw2.stdout)), '筛完必须印结论块（含被跳过的非包 .bak 计数）');
  /* v1.5.223：这条原来靠上面那个 `const sw`（我把它收进复用方循环里了）⇒ 改成**自己读**，不再依赖外层绑定。 */
  const bfSrc = readFileSync('tools/probe-breadth-flip.mjs', 'utf8');
  ok(/SKIP/.test(bfSrc) && /跳过/.test(bfSrc), '扫池工具必须**点名跳过项**——静默跳过会把"没跑成"读成"没体质"（而漏 import 会被洗成数据问题）');
});

t('D177 champ-audit 缺包必须点名 + 保留其余行 + exit 7（v1.5.270 · §E81）', function () {
  /* ⚑ 10-17 夜班（R3）：夹具由活槽换成在册 `FIXTURE_PACK`（这条断言全在工具回执上：exit 0 / exit 7 / 点名哪个包读不出 /
   * 坏包不许带走整张表 ⇒ 主语是"缺包处理"，不是线上那枚）。⚠ 原先两条 `^bundled-champion-3p\.js\s+\d` 把**上一班的夹具名**钉死了，
   * 所以这里跟着夹具走：行名字从 FIXTURE_PACK 现取，`\\S*` 容许工具打成相对短路径（实测 champ-audit 印的是 basename）。 */
  const fxName = FIXTURE_PACK.split(/[\\/]/).pop();
  const fxRow = new RegExp('^\\S*' + fxName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+\\d', 'm');
  const rGood = spawnSync(process.execPath, ['tools/champ-audit.mjs', FIXTURE_PACK],
    { encoding: 'utf8', timeout: 420000 });
  eq(rGood.status, 0, '只给一个正常包时必须 exit 0（新加的"缺包即失败"不许误伤常规路径）：' + String(rGood.stderr || '').slice(0, 120));
  ok(fxRow.test(String(rGood.stdout)), '正常路径必须真的打出行（夹具 `' + fxName + '`，否则下面那条"保留其余行"是恒真）');
  const rBad = spawnSync(process.execPath, ['tools/champ-audit.mjs', FIXTURE_PACK, 'docs/artifacts/__d177_missing__.bak'],
    { encoding: 'utf8', timeout: 420000 });
  eq(rBad.status, 7, '有一个包读不出必须非零退出（缺行 ≠ 量了没测出来）');
  ok(/__d177_missing__/.test(String(rBad.stdout) + String(rBad.stderr)), '要点名**是哪个包**读不出（只报一句 ENOENT 等于没报）');
  ok(fxRow.test(String(rBad.stdout)), '坏包**不能带走整张表**：好包那一行（`' + fxName + '`）必须仍然打出来');
  ok(/整行没量到/.test(String(rBad.stdout) + String(rBad.stderr)), '末尾必须汇总"有几个包整行没量到"');
});

/* ===== D178（qoder 09-28 §E82）：新量具 `probe-human-seat`（1 席"人" vs 4 席被测冠军） =====
 * 动因：仓里两种装配（`eval-5p` 的 1 主体+4 脚本 / G4 的 1 脚本+4 被测）里，**用户实盘那一格从来没有常驻读数**
 * —— G4 虽然就是这个形状，但它的脚本席八格里没有一格是反弹型，而 §E63 量到线上冠军在"4 席纯反弹"场严胜 0%。
 * 钉四条：① 必须**复用** `v2v4-lib.duelAssembly`（不许另写一份装配，否则与 G4 不同尺）；
 * ② 同种子两次必须逐字相同（量具自己先要可复现）；③ 缺包必须点名 + 保留其余行 + 非零退出；
 * ④ 这一格必须有判别力（全行 0% = 尺子坏了，不许读成"冠军无敌"）。 */
t('D178 人类那一席量具（v1.5.271 · §E82）：单一来源装配 + 可复现 + 缺包点名 + 判别力', function () {
  /* §改（2026-10-22 千问·第九批）：这里原来三条是源码正则（必须 import `duelAssembly` ‖ 不许出现 `autoGameN(` ‖
   *   不许 `pickDefend ||` / `|| B.pick` 兜底链）。三条判的都是"代码长什么样"，而门真正要的那件事是
   *   **"它印出来的数，就是 G4 那份装配算出来的数"** ⇒ 换成下面的数值同一性（同一份 `duelAssembly` +
   *   同一组 `humanPrototypes`、同参数再算一遍，与 12 格逐格对）。
   *   强在哪：工具改成自己写循环 ⇒ 同一性立刻崩（旧第一条只要求那行 import 还在，哪怕它 import 了却不用）；
   *   而**等价改写**（换变量名/换写法，只要仍走那份装配）不再误红 —— 旧第二条 `!autoGameN(` 会在"内部换了个实现名"时误红。
   *   "不许写兜底链"那半件由本门既有的 ③ 覆盖：原型不是函数 ⇒ 工具 `exit 7` 点名（`typeof h[1] !== 'function'` 那段），
   *   旧文字钉只是在旁边再看一眼源码。 */
  /* ⚑ 10-17 夜班（R3）：这条以前拿**活槽**当输入，且第三处把包名写死进判据（`/== js\/bundled-champion-3p\.js/`）⇒ 换包那天它找的还是旧名字。
   * 先在一次性 worktree 里真换真跑量过（`s79`，NP_NOCACHE=1，7.4s **绿**：六个"人类原型"都在、12 格齐、两遍逐字相同、判别力那条也在）⇒ 才落地。 */
  const run = (extra) => spawnSync(process.execPath, ['tools/probe-human-seat.mjs',
    '--packs=' + FIXTURE_PACK, '--games=40'].concat(extra || []), { encoding: 'utf8', timeout: 420000 });
  const r1 = run(), r2 = run();
  eq(r1.status, 0, '正常包必须 exit 0：' + String(r1.stderr || '').slice(0, 160));
  const HP = humanPrototypes(sandbox().EpirusBots);
  const HN = HP.length;
  const nm = HP.map(function (x) { return x[0]; });
  const out1 = String(r1.stdout);
  /* ①′ **数值同一性**（v1.8.18 改：重算搬到**干净子进程**里做）。
   *   原来这七行在门自己的进程里直接 `duelAssembly(...)` ⇒ 它比的是"**这台机器此刻的配置**算出来的数"对"子进程里出厂配置算出来的数"。
   *   实测（10-23 整轮 279/280 的唯一红）：单跑 `--only="D178 "` 1/1 绿，全量轮里 `multi × 全程只防御` 门内算 5.0% 而工具印 0.0%
   *   ⇒ 红的不是产品，是**前面某条门在共享沙箱里留了模块级状态**；而那条判词把"我这边机器不一样"写成了"它没走那份装配"（R8 那一族：算不出与算过且干净同形）。
   *   ⇒ 判据问的还是同一件事（"工具印的数就是那份装配在同一参数下的数"），那就必须**同条件**比：两边都在干净进程里。
   *   单一来源没破：子进程 import 的仍是 `v2v4-lib.duelAssembly` + `audit-lib.humanPrototypes` 那**一份**（不是第二份对局循环）。 */
  {
    const seen = {};
    for (const line of out1.split('\n')) {
      const m = /^ {2}(multi|long)\s+(.*)$/.exec(line);
      if (!m) continue;
      seen[m[1]] = m[2].split(' · ').map(function (c) {
        const q = /^(.+?) ([\d.]+)%\(和(\d+)%\)$/.exec(c.trim());
        return q ? { name: q[1], win: q[2], draw: q[3] } : null;
      }).filter(Boolean);
    }
    eq(Object.keys(seen).sort().join(','), 'long,multi',
      '①′ 拿不到两行（multi/long 各一行）⇒ 同一性无从对起（实测把 stdout 的键读成 ' + JSON.stringify(Object.keys(seen)) +
      '）⇒ 工具的印表格式变了，本门要跟着重看，别让同一性静默空转');
    const refDir = mkdtempSync(join(tmpdir(), 'd178ref-'));
    let ref;
    try {
      const refTool = join(refDir, 'cells.mjs');
      const u = function (p) { return new URL(p, import.meta.url).href; };
      writeFileSync(refTool,
        "import { sandbox, loadChamp, humanPrototypes } from '" + u('../audit-lib.mjs') + "';\n" +
        "import { duelAssembly } from '" + u('../v2v4-lib.mjs') + "';\n" +
        "const W = sandbox();\n" +
        "const deps = { S: W.EpirusState, Play: W.EpirusPlay, T: W.EpirusTrainer, R: W.EpirusRules };\n" +
        "const p = loadChamp(W, process.argv[2]);\n" +
        "if (!p) { process.stderr.write('夹具读不出'); process.exit(9); }\n" +
        "const HP = humanPrototypes(W.EpirusBots);\n" +
        "for (const x of HP) { if (typeof x[1] !== 'function') { process.stderr.write('原型不是函数：' + x[0]); process.exit(9); } }\n" +
        "const G = Number(process.argv[3]);\n" +
        "const rows = [];\n" +
        "for (const mode of ['multi', 'long']) { for (const h of HP) {\n" +
        "  const r = duelAssembly(deps, p, { games: G, mode: mode, seed0: 90210, scripted: h[1] });\n" +
        "  rows.push(mode + '\\t' + h[0] + '\\t' + r.winPct.toFixed(1) + '\\t' + r.drawPct.toFixed(0));\n" +
        "} }\n" +
        "process.stdout.write(rows.join('\\n') + '\\n');\n");
      const rr = spawnSync(process.execPath, [refTool, FIXTURE_PACK, '40'], { encoding: 'utf8', timeout: 420000 });
      eq(rr.status, 0, '①′ 参考（干净子进程）必须跑得通（status=' + rr.status + '）：' + String(rr.stderr || '').slice(0, 200));
      ref = {};
      for (const line of String(rr.stdout).split('\n')) {
        const q = line.split('\t');
        if (q.length === 4) ref[q[0] + '|' + q[1]] = { win: q[2], draw: q[3] };
      }
      eq(Object.keys(ref).length, HN * 2, '①′ 参考必须给满 ' + (HN * 2) + ' 格（实测 ' + Object.keys(ref).length +
        '）⇒ 子进程少跑了一档或原型表变短；同一性不许在缺格上"对得上"');
    } finally { rmSync(refDir, { recursive: true, force: true }); }
    for (const mode of ['multi', 'long']) {
      const cells = seen[mode] || [];
      eq(cells.length, HN, '①′ ' + mode + ' 那行必须 ' + HN + ' 格（实测 ' + cells.length + '）');
      for (let i = 0; i < cells.length; i++) {
        const key = mode + '|' + cells[i].name;
        ok(!!ref[key], '①′ 工具印的"人类原型"「' + cells[i].name + '」不在参考那 ' + (HN * 2) + ' 格里 ⇒ 它在用另一组人（与 G4 不同尺，数不能并排读）');
        if (!ref[key]) continue;
        eq(cells[i].win, ref[key].win, '①′ 同一性：' + mode + ' × ' + cells[i].name + ' 工具印 ' + cells[i].win +
          '% 而同一份 `duelAssembly` 在**干净进程**里算出 ' + ref[key].win + '% ⇒ 它没走那份装配（或偷偷改了参数）');
        eq(cells[i].draw, ref[key].draw, '①′ 同一性：' + mode + ' × ' + cells[i].name + ' 的和棋率对不上（' +
          cells[i].draw + ' vs ' + ref[key].draw + '）');
      }
    }
  }
  /* ①″ **共享沙箱必须还在出厂位**（本晚那条"整轮红 / 单跑绿"的病根探测器，2026-10-23 千问）。
   *   它判的产品事实只有一句：**门体里任何"在进程内重算"的腿，吃的机器必须与子进程工具同一台**。
   *   默认值不写死在这里 —— 现取一份**全新 boot** 的沙箱当出厂位（`sandbox()` 每次都重跑 `CORE`，没有缓存）
   *   ⇒ 将来加旋钮不必改这条，而"设了没复位"一定当场被点名（点名 = 这条腿的全部价值；静默放行就是 v1.8.17 之前那具样子）。
   *   只比**原始值可读**的那几维：函数/对象身份在两份沙箱里天然不等，比了就是恒红装饰。 */
  {
    const W0 = sandbox();
    const rd = function (E, P, Bo, Ru) {
      const m = Ru.MODES.multi, fm = P.featMask();
      return {
        featMask: Object.keys(fm).sort().map(function (k) { return k + '=' + (fm[k] ? 1 : 0); }).join(','),
        beliefSearch: E.beliefSearchOn(), beliefPly: E.beliefPly(), chargeMinEp: E.chargeMinEpOn(),
        trainMode: E.trainMode(), subBead: E.subBeadOn(), beadSeed: E.beadSeedOn(), regenSlice: E.regenSlice(),
        seatGames: E.seatGames(), planOff: Bo.planOffOn().join(','),
        multiHp: [m.hp, m.drainHpMax, m.suddenDeath, m.maxRounds].join('/'),
        multiOnly: Ru.MULTI_ONLY.length, guardFam: Ru.GUARD_FAMILY.length,
        /* 再补四维：卡片表被改过、§E340 那档映射、两条全局默认档 —— 这些都会改"决策"，而不改上面任何一维 */
        multiSkills: m.skills.length, skills: Ru.skills.length,
        costTank: Ru.byKey[Ru.SK.TANK].cost, costBigT: Ru.byKey[Ru.SK.BIG_T].cost,
        holo2Proto: P.holo2Proto(), suddenDeath: Ru.SUDDEN_DEATH, maxRounds: Ru.MAX_ROUNDS
      };
    };
    const live = rd(T, Pol, Bots, R);
    const base = rd(W0.EpirusTrainer, W0.EpirusPolicy, W0.EpirusBots, W0.EpirusRules);
    const drift = Object.keys(base).filter(function (k) { return String(live[k]) !== String(base[k]); });
    eq(drift.join(','), '', '①″ 共享沙箱里有模块级旋钮**不在出厂位**（前面某条门设过没复位 ⇒ "进程内重算"这类腿吃的不是出厂机器）：' +
      drift.map(function (k) { return k + ' 进程内=' + live[k] + ' ‖ 出厂=' + base[k]; }).join(' ‖ '));
  }
  for (const k of nm) ok(out1.indexOf(k) >= 0, '② 六个"人类原型"必须都在（缺一个 = 那格静默消失）：' + k);
  ok(/multi/.test(out1) && /long/.test(out1), '② 两个模式都要印（与 G4 同规矩）');
  eq(String(r2.stdout), out1, '② 同 seed0 两次必须逐字相同（量具不可复现 = 读数无意义）');
  ok(!/所有"人"都 0%/.test(out1), '④ 这一格必须有判别力（全行 0% 时工具自己会警告）—— 注意它现在量的是夹具包，不是线上那枚');
  const cells = (out1.match(/(\d+\.\d)%\(和\d+%\)/g) || []);
  eq(cells.length, HN * 2, '④ 必须正好 ' + HN + ' 原型 × 2 模式 = ' + (HN * 2) + ' 格（少一格 = 有原型静默失败）');
  const rBad = spawnSync(process.execPath, ['tools/probe-human-seat.mjs',
    '--packs=' + FIXTURE_PACK + ',docs/artifacts/__d178_missing__.bak', '--games=20'], { encoding: 'utf8', timeout: 420000 });
  eq(rBad.status, 7, '③ 缺包必须非零退出（缺行 ≠ 量了没测出来）');
  ok(/__d178_missing__/.test(String(rBad.stdout) + String(rBad.stderr)), '③ 要点名是哪个包');
  ok(String(rBad.stdout).indexOf('== ' + FIXTURE_PACK) >= 0, '③ 坏包不许带走整张表（好包那一行 `== ' + FIXTURE_PACK + '` 必须还在）');
  const rFlag = spawnSync(process.execPath, ['tools/probe-human-seat.mjs', '--packs=' + FIXTURE_PACK, '--mode=multi'],
    { encoding: 'utf8', timeout: 120000 });
  eq(rFlag.status, 64, '③ 不认识的 `--mode=` 必须响亮失败（写错开关名不许当默认值跑）');
});

/* ===== D179（qoder 09-28 §E83）：行为剂量表——计数门的粒度从"各自的 W"换成"整族有没有被下达" =====
 * 动因：`bigUses` 那次假零结果（§E65）的同族形状在 `evo.js` 里还留着 8 处，而且这 8 个计数**连剂量字段都不返回**
 * ⇒ "这根杠杆没作用"永远无法否证。更要紧的是**其中 4 根是出厂就开着的**（pierceW .04 / beadW .05 / pressW .03 / ringW .10）
 * ⇒ 现役配方里这 4 项的剂量从未被打印过一次。
 * 钉五条：① 8 个累加点必须都写 `if (DOSE_ON)`，一处都不许留"跟着自己的 W"；
 * ② 8 个**收益项**必须仍各自按自己的 W ⇒ 这才是"逐位不变"的结构保证；
 * ③ 族里有任何一根 W 非零 ⇒ `doseOn===true` 且 8 个读数全是数字（未下达的兄弟也必须给出数，那是对照组）；
 * ④ 整族全 0 ⇒ `doseOn===false` 且读数必须是 **null（未量）**，不许是 0（把"未量"印成 0 就是重新制造这次的事）；
 * ⑤ `train-3p` 的逐代行只在 `r.doseOn` 时印剂量表。 */
}
