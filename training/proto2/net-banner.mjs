import { readFileSync } from 'node:fs';

/* net-banner.mjs — 训练启动时的网络身份/最新版检查（2026-11-30）
 *
 * 为什么要有它：防止无意间拿 obs3b/obs5/v7 老面开新训，或把可选实验尾段误当默认必带结构。
 *
 * 本文件只负责打印，不改训练路径、不改产物。当前规范主线网络定义：
 *   LATEST_INPUT  = obs6
 *   LATEST_TAIL   = null（即 16,561 维 obs6 + modeBias；tacBias 16,741 为角色条件可选实验尾段，兼容读取保留）
 * 以后若真升级下一代通用结构，再同步更新此处常量。
 */
export const LATEST_INPUT = 'obs6';
export const LATEST_TAIL = null;
export const LATEST_PARAMS = 16561;
export const LATEST_HID2 = 64;
export const LATEST_WIDENED_PARAMS = 19681;

/* 12-05：训练入口的**死容量**闸。`widen-pack --noise=0` 的新增 cand 行入边全 0、policyHead 出边也恒 0 ⇒
 * 梯度恒 0；旧入口只看 hid2=64 就会把这种件当“已扩容”。这里读 META 里的 oldHid2/liveNewRows，
 * 只对**确实来自 widen-pack 的扩容件**判死/部分死；原生 64 宽包没有这些字段，直接放行。
 * 纯测量对照要显式 --allowDeadWidth=1。 */
export function requireLiveStart(o, argv) {
  let meta = (o && o.meta) || null;
  if (!meta && o && o.source) {
    try {
      const src = readFileSync(o.source, 'utf8');
      const m = /EPIRUS_CHAMPION_3P_META\s*=\s*(\{[^\n]*\});/.exec(src);
      if (m) meta = JSON.parse(m[1]);
    } catch (e) { meta = null; }
  }
  if (!meta) return 0;
  const oldH = Number(meta.oldHid2);
  const newH = Number(meta.newHid2);
  const rows = (Number.isFinite(oldH) && Number.isFinite(newH) && newH > oldH) ? (newH - oldH) : null;
  const live = Number(meta.liveNewRows);
  const dead = rows != null && (meta.deadWidth === true || meta.noise === 0
    || (Number.isFinite(live) && live < rows));
  if (!dead) return 0;
  const allow = Array.isArray(argv) && argv.indexOf('--allowDeadWidth=1') >= 0;
  if (allow) {
    console.log('  ⚠ 显式 --allowDeadWidth=1：起点是死/部分死扩容件（oldHid2=' + oldH + ', liveNewRows=' + live + '/' + rows + '），只作对照测量，产物禁止入池。');
    return 0;
  }
  console.error('⛔ 起点是死容量扩容件：oldHid2=' + oldH + ' → newHid2=' + newH + '，活的新增行 ' + live + '/' + rows + '。');
  console.error('   这些新增参数入边全 0 ⇒ 训练梯度恒 0，功能宽度仍是 ' + oldH + '；不要当 64 宽起点。');
  console.error('   重新用 widen-pack 默认 --noise=0.05 扩；确要死容量对照才加 --allowDeadWidth=1。');
  return 2;
}

function fmt(n) {
  if (n == null || !Number.isFinite(Number(n))) return '?';
  return String(Number(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * @param {object} o
 * @param {'pg-train'|'supfit-gd'|string} o.tool
 * @param {string} o.source 起点包路径
 * @param {string} o.input  obs3b/obs5/obs6/v7
 * @param {number} o.params 实际参数数（安装后）
 * @param {boolean} o.modeBias 是否带 modeBias
 * @param {boolean} o.tacBias 起点是否带 tacBias
 * @param {boolean} [o.willAddTacBias] 本次训练是否会零扩充 tacBias
 * @param {boolean} [o.canAddTacBias] 本工具是否支持新增 tacBias
 */
/* 训练入口的统一宽度闸：hid2 < 64 时**默认拒绝**，必须显式 --allowLegacyWidth=1。
 * 动机：2026-12-04 两次从 hid2=24 的 JN-DR/EQ-S4-E9 直接开训，banner 只打印“建议扩容”而未阻断；
 * 产物 16,561 维，不能当现役池 19,681 候选。警告不够，入口要有牙。 */
export function requireWidened(o, argv) {
  const hid2 = Number(o && o.hid2);
  if (!Number.isFinite(hid2) || hid2 >= LATEST_HID2) return 0;
  const allow = Array.isArray(argv) && argv.indexOf('--allowLegacyWidth=1') >= 0;
  if (allow) {
    console.log('  ⚠ 显式 --allowLegacyWidth=1：本次允许 hid2=' + hid2 + ' 旧宽度训练；产物只作研究，禁止入池。');
    return 0;
  }
  console.error('⛔ 起点 hid2=' + hid2 + ' < ' + LATEST_HID2 + '（当前规范扩容线 ' + fmt(LATEST_WIDENED_PARAMS) + ' 参数）⇒ 训练不启动。');
  console.error('   先跑：node training/proto2/widen-pack.mjs --in=' + String((o && o.source) || '<起点>') + ' --out=scratch/arms/<name>-w64.bak --hid2=' + LATEST_HID2);
  console.error('   确要旧宽度训练：显式加 --allowLegacyWidth=1（只作研究，不许入池）。');
  return 2;
}

/* 解锁与回报的配套闸（2026-12-04 · G0-3）：`--unlock=<键>` 必须同时给**剂量**与**归因**，否则是结构性空转。
 * 三条各有一处实测依据（与 `requireWidened` 同型：警告不够，入口要有牙）：
 *   ① **剂量**：`ppo-worker.mjs:287` 的 `unlockMark` 与整段解锁重归一（`:294-323`）都在
 *      `unlockProb > 0 && UNLOCK_KEYS.size > 0` 的守卫里，而 `--unlockProb` **默认 0**（`ppo-train.mjs:90`）
 *      ⇒ 光给 `--unlock=cannon` 是一个**逐位无效的旗标**。12-04 实证（同 seed 7 / 96 局 / batch24 / w2 / `--payoffW=0.4`，
 *      起点 `PGCNW64-FIRE-C1-PPO`）：带 `--unlock=cannon --unlockProb=0` 与完全不带 `--unlock` 两次跑出的产物
 *      **wid 逐位相同**（均 `0beb7e660b9796c8`，而起点是 `6d1546e4e9e9e7e0`）⇒ 这个旗标什么都没改。
 *   ② **归因**：E3/E4/E4b 三臂 `payoffHits` 十项全 0，同时开着 `--unlockProb=0.3` ——
 *      rollout 里 `proto` 打出 **2,751** 次、`cannon` **915** 次，到 `temp=0.15` 评估全部压回 0，静默烧完 6000 局。
 *   ③ **在册池成员当起点必须带 payoffW**（12-05 夜班加，用户令「既然前面找到了问题就接着想办法」）：
 *      `FINDING-2026-12-05-arm-breadth-c1` §一.2/一.3 —— 同一母本同一 seed，**不带 unlock 的裸续训**把母本自己的
 *      `proto` 从 12 格 / 81 次洗到 **0 格 / 11 次**，带 payoff 那枚反而 12 → **14 格 / 125 次**。
 *      ⇒ 裸续训不是"少练一点"，是**练掉已有风格**，属于现役池的自伤路径，所以归入口闸管、不归文案管。
 *      起点是否在册由调用方读 `audit-lib.readChampPool()` 判好传进来（本文件保持无 import，闸是纯函数）。 */
export function requirePayoff(o, argv) {
  const payoff = Number(o && o.payoffW) || 0;
  /* 第 ③ 条（在册成员当起点）：先于 unlock 规则判 —— 它连"不带 unlock 的裸训"也管。 */
  if (o && o.upInPool && !(payoff > 0)) {
    const nm = String((o && o.up) || '').replace(/^.*[\\/]/, '').replace(/\.bak$/, '') || '?';
    if (Array.isArray(argv) && argv.indexOf('--allowNoPayoff=1') >= 0) {
      console.log('  ⚠ 显式 --allowNoPayoff=1：起点 ' + nm + ' 是在册池成员但不带 payoffW ⇒ 已知会洗掉母本自己的稀有键，产物只作研究，禁止入池。');
      return 0;
    }
    console.error('⛔ 起点 ' + nm + ' 在 `champion-map/data/page/pool-members.tsv` 里是在册池成员，但本次 payoffW=' + (o.payoffW != null ? o.payoffW : '未传（默认 0）') + '。');
    console.error('   12-05 实证（C1 同 seed 裸对照）：裸续训把母本自己的 proto 从 12 格 / 81 次洗到 0 格 / 11 次 ⇒ 这是在洗池子。');
    console.error('   补上：--payoffW=0.4..0.5（同 seed 带 0.42 那枚 proto 12→14 格 ‖ tank 11→18 格）。');
    console.error('   确要裸续训（只作研究、禁止入池）：显式加 --allowNoPayoff=1。');
    return 2;
  }
  const unlock = String((o && o.unlock) || '').trim();
  if (!unlock) return 0;
  const prob = Number(o && o.unlockProb) || 0;
  const shape = String((o && o.shapeKey) || '').trim();
  if (prob > 0 && (payoff > 0 || shape)) return 0;
  if (Array.isArray(argv) && argv.indexOf('--allowNoPayoff=1') >= 0) {
    console.log('  ⚠ 显式 --allowNoPayoff=1：本次 --unlock=' + unlock + ' 缺' + (prob <= 0 ? '剂量（unlockProb=0 ⇒ 旗标逐位无效）' : '归因（无 payoffW / shapeKey）') + ' ⇒ 产物只作研究，禁止入池。');
    return 0;
  }
  if (prob <= 0) {
    console.error('⛔ --unlock=' + unlock + ' 但 --unlockProb=' + (o && o.unlockProb != null ? o.unlockProb : '未传（默认 0）') +
      ' ⇒ 解锁整段被 `ppo-worker.mjs:287` 的守卫跳过，这个旗标**逐位无效**（训练等于没写它）。');
    console.error('   补上：--unlockProb=0.12..0.18（PILOT 实证 0.3 会把预算分散到留不住的键上）。');
  } else {
    console.error('⛔ --unlock=' + unlock + ' 但既没有 --payoffW>0 也没有 --shapeKey ⇒ 这些键被探索出来却吃不到回合内归因，训练等于空转。');
    console.error('   （E3/E4/E4b 实证：rollout 打出 proto 2,751 / cannon 915 次，payoffHits 全 0，Stage 1 归零。）');
  }
  console.error('   另一头：@p 后缀只属于 --arenaShapes（逐格权重），--unlock 不支持行内概率，剂量一律走 --unlockProb。');
  console.error('   确要裸探索：显式加 --allowNoPayoff=1（只作研究，不许入池）。');
  return 2;
}

/* 扩容工具的破对称闸（12-05 夜班加，与 `requireWidened` 同型）：`--noise=0` 扩出来的容量是**死的**，必须拦。
 *   依据（实测，见 `docs/research/FINDING-2026-12-05-game-breadth-and-coverage.md` §七之九）：
 *   `widen-pack` 把新增行的 cand 入边写成 `gauss()*noise/√candIn`、policyHead 出边**恒写 0**（原设计是为了"初始 logits 逐位不变"）。
 *   noise=0 ⇒ 两头都是 0 ⇒ ∂L/∂head = hc = f(0) = 0 且 ∂L/∂cand ∝ head = 0 ⇒ 梯度恒 0。
 *   实锤：`RING-PPO-P2` 的 `--noise=0` 副本训满 6000 局，3132/3132 个新增参数仍精确为 0，
 *   且与同 seed 的 hid2=24 臂在 660 局 × 11 桌的**每一列读数逐字相同**。
 *   而 `--noise=0.05`（工具默认）同样过"函数保持"自检（`max|Δlogit|=0.00e+0` 实测）⇒ 破对称**零代价**。 */
export function requireLiveWidth(o, argv) {
  const noise = Number(o && o.noise);
  if (Number.isFinite(noise) && noise > 0) return 0;
  if (Array.isArray(argv) && argv.indexOf('--allowDeadWidth=1') >= 0) {
    console.log('  ⚠ 显式 --allowDeadWidth=1：本次副本的新增行为死容量（入边 0 ⇒ 梯度恒 0），只可当测量副本，不许当扩容产物。');
    return 0;
  }
  console.error('⛔ --noise=' + (o && o.noise != null ? o.noise : '未传') + ' ⇒ 新增 cand 行入边为 0，而 policyHead 出边本来就写 0' +
    ' ⇒ 两头全零，梯度恒 0：这些参数**训练永远碰不到**（"扩容"只是把段表变大）。');
  console.error('   去掉 --noise=0 用默认 0.05 即可：实测 `max|Δlogit|` 照样是 0.00e+0（行为照样不破），但新行收得到梯度。');
  console.error('   确要行为等价的死容量副本（只做对照测量）：显式加 --allowDeadWidth=1。');
  return 2;
}

export function printNetworkBanner(o) {
  const input = o.input || '?';
  const params = o.params;
  const tac = !!o.tacBias;
  const willAdd = !!o.willAddTacBias;
  const effectiveTac = tac || willAdd;
  const latest = input === LATEST_INPUT;
  const hid2 = o.hid2 != null ? Number(o.hid2) : null;
  const src = String(o.source || '').replace(/^.*[\\/]/, '');

  console.log('=== Epirus 训练网络检查 ===');
  console.log('  工具：' + (o.tool || '?') + ' ‖ 起点：' + (src || '?'));
  console.log('  输入：' + input + '（' + String(input === 'obs6' ? 287 : '?') + ' 维）' +
    ' ‖ hid2：' + (hid2 != null ? hid2 : '?') +
    ' ‖ modeBias：有 ‖ tacBias（可选尾段）：无'.replace('modeBias：有', 'modeBias：' + (o.modeBias ? '有' : '无')).replace('tacBias（可选尾段）：无', 'tacBias（可选尾段）：' + (tac ? '有' : (willAdd ? '起点无（本次新增）' : '无'))));
  const widthOK = hid2 == null || hid2 >= LATEST_HID2;
  console.log('  参数：' + fmt(params) + ' ‖ 规范训练网络：' + LATEST_INPUT + '（' + fmt(LATEST_PARAMS) + ' @ hid2=24 ‖ 扩容线 ' + fmt(LATEST_WIDENED_PARAMS) + ' @ hid2=64）');
  console.log('  规范架构：' + (!latest
    ? ('否（输入 ' + input + '，规范主线为 ' + LATEST_INPUT + '）')
    : (!widthOK
      ? ('否（输入 ' + LATEST_INPUT + '，但 hid2=' + hid2 + ' 未扩容；先 widen-pack）')
      : ('是（' + LATEST_INPUT + (hid2 != null ? '/hid2=' + hid2 : '') + (effectiveTac ? ' + 可选 tacBias 尾段' : '') + '）'))));

  if (!latest) {
    console.log('  ⚠ 当前是旧输入 ' + input + '；规范训练网络是 ' + LATEST_INPUT + '（' + fmt(LATEST_WIDENED_PARAMS) + ' @ hid2=64）。');
  } else {
    if (hid2 != null && hid2 < LATEST_HID2) {
      console.log('  ⚠ 提醒：起点 cand 宽度 hid2=' + hid2 + ' < ' + LATEST_HID2 + '（旧容量 ' + fmt(params) + ' 维），直接叠训新技能易挤占旧策略！建议先无损扩容：');
      console.log('    node training/proto2/widen-pack.mjs --in=' + o.source + ' --out=scratch/arms/' + src.replace(/\.bak$/, '') + '-w64.bak --hid2=' + LATEST_HID2);
    }
    if (effectiveTac) {
      console.log('  ℹ 已启用可选实验尾段 tacBias（16,741 维；跨角色消融仅作局部辅助，未替代 obs6 成为必选升级）。');
    }
  }
  console.log('=== 网络检查结束 ===');
}
