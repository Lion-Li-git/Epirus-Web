/* Epirus — 界面：对局交互 / 回合演示 / 训练场调度（全部本地，无依赖） */
(function () {
  'use strict';
  const R = window.EpirusRules, S = window.EpirusState, X = window.EpirusResolve;
  const Tip = window.EpirusSkillTip;   // v1.5.173：卡面提示的组装单一来源（`js/ui/skill-tip.js`，门 D131 钉"必须被用、必须被加载"）
  const BeadChoice = window.EpirusBeadChoice;   // v1.5.199：「这一手蓄能攒哪种珠」的单一来源（`js/ui/bead-choice.js`，门 D142 钉加载顺序与三处调用）
  const Play = window.EpirusPlay, Bots = window.EpirusBots;
  const P = window.EpirusPolicy, Trainer = window.EpirusTrainer, Champ = window.EpirusChampion;

  /* 2026-12-31（全池 24 枚 multi+long + promote --support=0 + 真池 probe-pool 实测零退化）：
   *   现役 24 枚 2.0 池包已压降废全息至 197（较 807 降 -75.6%），关先验后 5P long max|Δdraw|=0pt、
   *   max|Δ1st|=1.1pt、max|Δholo%|=0.6pt，真池各原型指标误差 ≤0.001，promote 10/10 头部全息包
   *   holo/局 ≤1.3（9/10 为 0.0–0.1）⇒ 正式关闭部署层全息注入（setSupportPrior(0)），让页面与引擎完全干净统一。
   *   仍显式调用并回读自证（不吞错误），保留 setter 供历史 v7 导入包/实验对照显式开启。 */
  try {
    if (!Trainer || typeof Trainer.setSupportPrior !== 'function') {
      console.warn('[support-prior] ⛔ `EpirusTrainer.setSupportPrior` 不存在 ⇒ 无法显式校验关档');
    } else {
      Trainer.setSupportPrior(0);
      const PRIOR_BACK = typeof Trainer.supportPriorOn === 'function' ? Trainer.supportPriorOn() : null;
      if (PRIOR_BACK !== 0) console.warn('[support-prior] ⛔ 声明关档 0，引擎回读 `' + PRIOR_BACK + '` ⇒ setter 没生效，产品与引擎已分叉');
      else console.info('[support-prior] 页面档 = ' + PRIOR_BACK + '（已关闭部署层全息注入，产品 = 引擎裸包）');
    }
  } catch (e) { console.warn('[support-prior] ⛔ 关档抛错：' + ((e && e.message) || e)); }

  const $ = function (id) { return document.getElementById(id); };
  const NAME = ['你', '电脑'];
  const CAT_NM = { energy: '能量', attack: '攻击', defense: '防御', special: '特殊' };
  /* v1.5.18：删掉 `fast` / `lucky` 两个标签 —— 它们对应的模式已从 `MODES` 里删除（用户裁定）。 */
  const MODE_NM = { multi: '多人(3血)', multi4: '4 血', long: '长程(5血)' };
  /* 人数与血量是两根独立轴，模式键由 #sel-players / #sel-hp 查表得到。
   * 2~8 人 · 3 血命中 multi；4 血 multi4、5 血 long。2P 不再有独立的 standard 模式。
   * D28 验证这张表与 2 人 3 血的像恰好覆盖 R.MODES 的全部键。 */
  const HP_MODE = { 3: 'multi', 4: 'multi4', 5: 'long' };
  function modeFor(hp) {
    const h = parseInt(hp, 10) || 3;
    return HP_MODE[h] || HP_MODE[3];
  }

  /* ---------- 小工具 ---------- */
  function skillName(key) { return R.byKey[key] ? R.byKey[key].name : key; }
  function byName(key) { return R.byKey[key] ? R.byKey[key].name : key; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 对局状态 ---------- */
  const B = {
    state: null, modeKey: 'multi', diff: 'lv:regular', players: 2, hp: 3, multi: false,
    roundStarted: false, locked: false, snap: null, aiKey: null,
    evCursor: 0, transcript: [], replayFrames: [], aiHistory: [],
    roundStartSnapshot: null, roundStartRngState: null, roundStartOppMid: null, roundEvStart: null,
    catFilter: 'all', inspectMode: false, showThoughts: false, warnedChampNoTrain: false, undoUsed: false,
    /* §E667（2026-10-20，用户："给导出对局记录里面加上本次的对手"）：开局/换档**当场**记下的历史，
     *   导出的头部只读这几格，不在那里重推（理由见 `seatOppLabel` 头上那段）。`diffLabel` 跟着一起快照，
     *   否则 `难度=`（活读）会与 `对手=`（快照）不同档 ⇒ 一张头部自相矛盾。 */
    oppSeats: '', oppInfo: '', oppMid: null, diffLabel: ''
  };

  /* ===== 终局收缩参数（起扣回合 / 每回合扣血）=====
   * v2.0.1（2026-11-06 用户裁定）：**默认留空 = 跟随模式**（= 考卷与训练用的那一个口径）。
   * 病：输入框写死缺省 100，而 `createState` 一收到 opts 就覆盖模式自带的 45
   *   ⇒ 多人 / 4 血桌的收缩落在 60 回合上限之后 = **页面上永不触发**；
   *   而考卷与训练走模式自己的 45 ⇒ "玩家打的桌"与"全部实测数字量的桌"是两个环境。
   *   D57 只量引擎（`createState` 不带 opts），量不到这一层 —— 实测同一批拖延局：
   *   模式 45 ⇒ 47 回合清场，页面 100 ⇒ 60 回合撞上限、收缩触发 0/120。
   * 现在：**留空 = 跟随模式**（multi/multi4 = 45 ‖ long = 全局 100），
   *   填数字 = 覆盖（含 0 = 关闭），玩家仍然能调。
   * ⚠ 不能"把缺省值改成 45"了事：那会把 long 也钉在 45（它的口径是全局 100）。
   * ⚠ 存量用户：`saveSd` 只在 change 时写盘 ⇒ 没动过这一格的人本来没有键，天然落到新模式；
   *   动过的人保留他自己的值（那是显式选择，不代他改）。 */
  const SD_KEY = 'epirus.sudden';
  /* 这一格**现在真正生效**的起扣回合（显式覆盖 → 模式自带 → 全局），只用于 placeholder 与提示文案。 */
  function sdEffectiveOf(modeKey) {
    const m = (R.MODES && R.MODES[modeKey]) || (R.MODES && R.MODES[R.MODE_DEFAULT]);
    if (!m) return 0;
    return (m.suddenDeath != null) ? m.suddenDeath : (R.SUDDEN_DEATH || 0);
  }
  function sdRaw() {
    const on = $('inp-sd');
    return on ? String(on.value == null ? '' : on.value).trim() : '';
  }
  function sdOpts() {
    const on = $('inp-sd'), dm = $('inp-sd-dmg');
    if (!on || !dm) return null;
    const raw = sdRaw();
    const b = parseInt(dm.value, 10);
    const dmg = (isFinite(b) && b > 0) ? b : 1;
    if (raw === '') return { suddenDeathDmg: dmg };
    const a = parseInt(raw, 10);
    if (!isFinite(a) || a < 0) return null;      // 非法 = 同样不覆盖（但不写盘，见 saveSd）
    return { suddenDeath: a, suddenDeathDmg: dmg };
  }
  /* 空框时用 placeholder（灰字）显示"现在实际生效的是几" —— 否则玩家看见空框无从判断这一局会不会收缩。
   * 它必须随「人数 × 血量」换模式而变 ⇒ `applyAxes()` 末尾调它。 */
  function refreshSdHints() {
    const on = $('inp-sd');
    if (!on) return;
    const v = sdEffectiveOf(B.modeKey);
    on.placeholder = v > 0 ? String(v) : '关';
    on.title = '起扣回合：留空 = 跟随模式（当前 ' + (v > 0 ? ('第 ' + v + ' 回合') : '关闭') +
      '）；填数字 = 覆盖本局的模式值；0 = 关闭。';
  }
  function loadSd() {
    const on = $('inp-sd'), dm = $('inp-sd-dmg');
    if (!on || !dm) return;
    let j = null;
    try { j = JSON.parse(localStorage.getItem(SD_KEY) || 'null'); } catch (e) { j = null; }
    on.value = (j && typeof j.suddenDeath === 'number') ? String(j.suddenDeath) : '';
    dm.value = (j && j.suddenDeathDmg) ? String(j.suddenDeathDmg) : '1';
    refreshSdHints();
  }
  /* 输入框改的是“本局”的参数，不能只写 localStorage 等下一局。 */
  function applySdToMode() {
    if (!B.state || !B.state.mode) return;
    const base = (R.MODES && R.MODES[B.state.modeKey]) || (R.MODES && R.MODES[R.MODE_DEFAULT]) || null;
    if (!base) return;
    if (B.state.mode === base) B.state.mode = Object.assign({}, base);
    const o = sdOpts();
    if (!o) return;
    B.state.mode.suddenDeath = (o.suddenDeath != null) ? o.suddenDeath : (base.suddenDeath != null ? base.suddenDeath : (R.SUDDEN_DEATH || 0));
    B.state.mode.suddenDeathDmg = o.suddenDeathDmg;
  }
  function saveSd() {
    /* 非法输入不许覆盖已存的好值；起扣回合留空只表示跟随模式，伤害仍是独立设置。 */
    const on = $('inp-sd'), dm = $('inp-sd-dmg');
    if (!on || !dm) return;
    const raw = sdRaw();
    if (raw === '') {
      const b = parseInt(dm.value, 10);
      const validDmg = (isFinite(b) && b > 0) ? b : 1;
      const o = { suddenDeathDmg: validDmg };
      try { localStorage.setItem(SD_KEY, JSON.stringify(o)); } catch (e) { /* ignore */ }
      on.value = '';
      if (!(isFinite(b) && b > 0)) dm.value = String(validDmg);
      applySdToMode();
      refreshSdHints();
      return;
    }
    const o = sdOpts();
    if (!o) { loadSd(); return; }           // 非法：拉回当前生效值，不写盘
    try { localStorage.setItem(SD_KEY, JSON.stringify(o)); } catch (e) { /* ignore */ }
    applySdToMode();
    refreshSdHints();
  }
  /* v2.3.14（2026-12-13 用户裁定）：大雷/摄魂的部署层注入已从产品撤除。
   *   `js/train/evo.js` 的 `BIGT_PUSH` / `DRAIN_PUSH` 均为 0，页面不再调用 setBigTPush/setDrainPush；
   *   历史理由与旧读数归档在 CHANGELOG/研究日志，不在产品代码里复抄。 */

  /* 梦魇将在下一次 startTurn 击倒人类席（当前还活着、且那一下 -0.5 会归零）。
   * 为什么需要它：buildSkillGrid 用 previewRoundState 预演回合开始，若预演后 HP<=0 就一张合法卡都
   * 不生成、30 张全置灰；而真正的 startTurn 只有玩家点招才执行 ⇒ 玩家点不了、回合永不开始（对局卡死）。
   * 2026-12-13 审计真机复现：2P 普通档 hp=0.5 + nightmare ⇒ 30/30 disabled、round 停在 0。
   * 现在这一格改由本函数识别：技能格按"还活着的当前状态"给合法表，点任意一招只用于推进回合，
   * 随后 startTurn 结算梦魇、endTurn 进入自动观战。 */
  function diesAtNextStart(st) {
    const me = st && st.p && st.p[0];
    if (!me || st.over || !(me.hp > 0) || me.reviveNext || !me.nightmare) return false;
    return me.hp - 0.5 <= 0;
  }
  const NIGHTMARE_HINT = '梦魇将在本回合开始时击倒你 —— 点任意技能推进本回合（本回合无法行动），随后自动观战。';

  function newGame() {
    applyAxes();   // 人数 × 血量 → 模式键
    /* 上一局若分片加载失败，本会话原先会永久回退；换局时带 30s 冷却重试一次原始分片路径。 */
    try {
      if (typeof window !== 'undefined' && window.EpirusPoolLoader && window.EpirusPoolLoader.resetForRetry) {
        window.EpirusPoolLoader.resetForRetry(30000);
      }
    } catch (e) { /* ignore */ }
    const n = B.players || 2;
    /* 悔一步回到第 0 回合时要还原"开新局之前"的那份存档：persistBattle 每回合都会覆盖
     * epirus.lastBattle，所以必须在换局这一刻先把旧值留一份，否则单靠 undo 拿不回来。 */
    try { B.prevBattle = localStorage.getItem('epirus.lastBattle') || ''; } catch (e) { B.prevBattle = ''; }
    /* 这根旗标只管版式：2 人用左右两块面板，3~8 人用右栏堆叠；AI 决策共用同一条路径。 */
    B.multi = n > 2;
    if (typeof syncDiffOptions === 'function') syncDiffOptions();
    /* 一局一枚种子：判定（八卦阵/金刚盾/爆头）、池的逐席抽签盐、AI 的 ε 探索全部从它派生。
     * 此前这里传 `null` ⇒ 落到 `state.js` 的 `Math.random` 兜底，而页面没有对局种子输入
     * ⇒ 用户实机看到的那一局**没法回放**，只能靠口述（本仓所有读数都要求逐位可复现，唯独产品侧不满足）。
     * 种子本身仍是随机抽的（所以局局不同），只是从此可登记、可复现。 */
    /* 2026-12-13：加"可输入种子"入口 —— 导出/复盘一直在印种子并声称同种子可复现，但此前没有
     * 任何 UI 能把种子交回 newGame（注释写了"登记了种子就复现了盐"，产品路径不可达）。
     * 规则：输入框留空/非法 ⇒ 仍每局随机；填 0..4294967295 的整数 ⇒ 本局用它（池抽签盐也由它派生）。 */
    const seedEl = $('inp-seed');
    /* 注意 Number('') === 0：留空必须当"没有种子"，不能当 seed=0（否则默认每局都是同一个种子）。 */
    const seedRaw = seedEl ? String(seedEl.value == null ? '' : seedEl.value).trim() : '';
    const typedSeed = seedRaw === '' ? NaN : Number(seedRaw);
    const seedOk = Number.isFinite(typedSeed) && typedSeed >= 0 && typedSeed <= 0xFFFFFFFF && Math.floor(typedSeed) === typedSeed;
    B.matchSeed = seedOk ? (typedSeed >>> 0) : ((Math.random() * 4294967296) >>> 0);
    B.seedWarning = (seedRaw !== '' && !seedOk) ? ('种子无效：请输入 0–4294967295 的整数；本局已改用随机种子 ' + B.matchSeed + '。') : null;
    B._poolDraw = null; B._poolDrawKey = null;   // 新局重新抽签；局内由 poolPlan 冻结（见那里的注释）
    B.state = S.createState(B.modeKey, { next: Trainer.mulberry32(B.matchSeed) }, n, sdOpts());
    /* v1.5.66：**每局一个槽位/顺序盐** —— 让目标枚举顺序与结算相位在页面上也不再有身份
     * （训练与评测早就带盐；此前只有页面缺省 0 ⇒ 页面走确定性顺序）。
     * 现在它由本局种子派生（乘一个固定混数取低 32 位），不再单独抽一次 ⇒ 登记了种子就复现了盐。 */
    B.state.slotSalt = ((Math.imul(B.matchSeed, 2654435761)) >>> 0) || 1;   // 种子 0 的乘积为 0：页面不让它落进 salt=0 的旧口径（0 号座默认靶子）
    B.roundStarted = false; B.locked = false; B.aiKey = null; B.picking = null; B.resolvePending = false; B.pendingDiff = null;
    B.evCursor = 0; B.transcript = []; B.aiHistory = [];
    B.replayFrames = (typeof window !== 'undefined' && window.EpirusReplay && B.state)
      ? [window.EpirusReplay.captureFrame(B.state, [], [], [])] : [];
    B.roundStartSnapshot = null; B.roundStartRngState = null; B.roundStartBotMem = null; B.roundStartOppMid = null; B.roundEvStart = null; B.warnedChampNoTrain = false; B.undoUsed = false;
    B.packsReady = true; B.packLoadError = null;
    closeOverlay();
    closeModal();
    buildSkillGrid();
    decorateSkillGrid();
    renderSide(0); renderSide(1);
    syncUndoBtn();
    /* 人数与血量是两根独立轴，模式名由查表得到。 */
    /* §E667：开局这一格算**一次**，页面首行与导出的头部读同一份（抄两遍 = 两份实现会分叉） */
    const drawInfo = aiInfo();
    if (drawInfo && drawInfo.poolDraw) startPoolPackLoad(drawInfo.poolDraw);
    const oppInfo = aiInfo();
    B.oppInfo = oppInfo.source;
    B.oppSeats = seatOppLabel(oppInfo);
    B.oppMid = null;
    B.diffLabel = diffName(B.diff);            /* 与 `对手=` 同一时刻的快照：中途换档时这两格必须说的是同一档 */
    /* v2.3.5（12-09 审查）：池分片还在加载时，首行会写死「池·加载中…」与逐席「(加载中)」且永不刷新
     *   （实测 8P 分片 543ms 就绪后技能已可点，修前日志首行仍是加载中；导出文件走的是 B.oppSeats 后置值，不受影响）。
     *   这里留下首行元素，等本局加载 resolve 后再按那时的 B.oppInfo 重写一次；已换局则元素已脱离文档 ⇒ 不动。 */
    const headDiff = diffName(B.diff);
    const newGameHead = function () {
      return '新对局：' + n + ' 人 · ' + (MODE_NM[B.modeKey] || B.modeKey) + ' · 难度=' + headDiff +
        ' · 对手AI=' + B.oppInfo + ' · 每人初始 ' + B.state.mode.hp + ' 血';
    };
    B.headLine = newGameHead();                    /* 悔一步重建日志时要把它补回去（rebuildLog） */
    logClear(B.headLine);
    const headEl = $('logbox') ? $('logbox').firstElementChild : null;
    if (B.packsReady === false && B.packsLoad && headEl) {
      const loadState = B.state, loadTranscript = B.transcript;
      B.packsLoad.then(function () {
        if (!headEl.parentNode) return;             /* 换局/清日志 ⇒ 这一行已不属于当前局 */
        B.headLine = newGameHead();
        headEl.textContent = B.headLine;
        /* 2027-01-02：修本地/首局顶栏摘要条卡在「池·加载中…」—— 此前只刷了 #logbox 首行，
         * 漏掉了同步刷新 #logsum-events（logClear 写入的两处之一）。 */
        if (B.state === loadState && B.transcript === loadTranscript && B.state.round === 0 && !B.transcript.length) {
          renderLogSummary(0, null, B.headLine, null);
        }
      });
    }
    /* v1.8.45（11-06 晨，用户报"刚进入时 3P 未加载静默回退"）：defer 池 bundle 与首局点击的竞态窗口
     * 已从结构上关死（index.html 里 ui.js 也 defer 且排在两份池 bundle 之后 ⇒ 绑定事件时池必然已执行），
     * 但"降级不许静默"是契约 §4 —— 真落进回退（这一档要池而池状态非 ok）就在开局日志响亮记一笔，
     * 不再只留在席位小字里（旧路径：用户首局打到一半才发现对手是弱回退，且下一局才恢复）。 */
    (function () {
      const t0 = tierOf(B.diff);
      if (!t0 || !t0.pool) return;
      const pst = POOLS.p3.st.status;
      if (pst === 'ok' || !pst || pst === 'init') return;
      addLog('div', 'ev dim', '⚠ 冠军池还没就绪（' + (pst === 'not-yet' ? 'bundle 还没执行到，脚本顺序问题' : pst === 'no-bundle' ? 'bundle 未加载/形状不对' : pst) +
        '）⇒ 本局对手是回退装配（' + esc(B.oppInfo) + '）。池就绪后新开一局即恢复池装配。');
    })();
    hint(B.seedWarning || (B.packsReady === false ? '本局冠军包加载中…（技能格暂时置灰）'
      : (diesAtNextStart(B.state) ? NIGHTMARE_HINT : promptHint(oppInfo, n))));
  }

  function diffName(d) {
    /* v1.6.6：档名一律取自 `DIFF_TIERS`（查不到才退回风格名）—— 原来这里自己写了一遍"简单/中等/困难"，
     *   那是 2 人旧三档的残留，按用户裁定已作废。 */
    const t = tierOf(d);
    if (t) return t.name;
    const st = styleOf(d);
    return st ? st.name : String(d);
  }

  /* ---------- 侧栏渲染 ---------- */
  function panelHtml(pid) {
    const st = B.state, p = st.p[pid];
    const full = Math.min(Math.floor(p.hp), 8);
    let hearts = '';
    for (let i = 0; i < full; i++) hearts += '♥';
    if (p.hp - Math.floor(p.hp) >= 0.45 && full < 8) hearts += '♡';
    if (p.hp > 8) hearts += ' ×' + p.hp;
    /* v1.5.15 修**信息泄漏**（用户报）：`蓄能` 选电珠还是爆珠**只有本人知道**，别人只知道"有人蓄能了"
     * ⇒ 对手面板不再显示珠的**类型**，只显示"持珠（类型未知）"。本人（pid 0）照旧显示 电/爆。 */
    const chipMine = (pid === 0);
    const chips = ['ジ', '电', '爆'].map(function (k) {
      if (!chipMine && k !== 'ジ') return '';
      const v = k === 'ジ' ? p.ep : (k === '电' ? p.elec : p.boom);
      return '<span class="stat">' + k + ' <b>' + v + '</b></span>';
    }).join('') + ((!chipMine && (p.elec || p.boom)) ? '<span class="stat">珠 <b>?</b></span>' : '');

    const badges = [];
    if (p.hp <= 0) badges.push(['已淘汰', 'red']);
    if (p.mineArmed) badges.push(['地雷(' + (p.mineTurns || 1) + '回)', 'warn']);
    if (p.rodGuard > 0) badges.push(['避雷针(' + p.rodGuard + '回)', 'blue']);
    if (p.chains && p.chains.length) badges.push(['铁索连环×' + p.chains.length, 'pur']);
    if (p.nightmare) badges.push(['梦魇-0.5/回合', 'warn']);
    if (p.vampire) badges.push(['吸血鬼公爵', 'pur']);
    const roundPending = !B.roundStarted && !st.over;
    if (p.baguaExtra || (roundPending && p.guardNext)) badges.push(['无极变速·本回合', 'blue']);
    if (p.fireWeakNow || (roundPending && p.fireWeakNext)) badges.push(['藤甲·火伤+1', 'warn']);
    if (p.tauntActive || (roundPending && p.tauntBy && p.tauntBy.length)) badges.push(['被挑衅·必须攻击', 'warn']);
    if (p.infiniteEnergy || (roundPending && p.reviveNext)) badges.push(['回魂·无限能量', 'gold']);
    if (p.stickers.length) {
      const byOwner = {};
      for (const s0 of p.stickers) {
        const onm = (st.p[s0.owner] ? st.p[s0.owner].name : ('P' + s0.owner));
        const rem = Math.max(1, 4 - (s0.age || 0));
        byOwner[onm] = byOwner[onm] ? { n: byOwner[onm].n + 1, rem: Math.max(byOwner[onm].rem, rem) } : { n: 1, rem: rem };
      }
      const detail = Object.keys(byOwner).map(function (k) {
        return esc(k) + (byOwner[k].n > 1 ? '×' + byOwner[k].n : '') + '(' + byOwner[k].rem + '回)';
      }).join('、');
      badges.push(['符咒×' + p.stickers.length + ' ' + detail, 'pur']);
    }
    const cd = Object.keys(p.cooldown).filter(function (k) { return p.cooldown[k] > 0; });
    if (cd.length) badges.push(['禁用:' + cd.map(function (k) { return skillName(k) + '(' + p.cooldown[k] + '回)'; }).join('/'), 'warn']);

    return '<h3>' + (pid === 0 ? '🧑 ' : '🤖 ') + esc(p.name) + '</h3>' +
      '<div class="statbar"><span class="stat">HP <b>' + p.hp + '</b></span>' + chips + '</div>' +
      '<div class="hearts">' + (hearts || '') + '</div>' +
      '<div class="badges">' + (badges.map(function (bd) { return '<span class="badge ' + bd[1] + '">' + bd[0] + '</span>'; }).join('') || '<span class="dim" style="font-size:11px">无状态</span>') + '</div>';
  }

  /* 手机端速览条：只读公共信息（名字/HP/淘汰），不碰隐藏的珠类型；先放玩家自身，方便滚动到下方时随时看血量与ジ。 */
  function renderQuickOpps() {
    const el = $('quickopps');
    if (!el) return;
    const st = B.state;
    if (!st || !st.p) { el.innerHTML = ''; return; }
    el.classList.toggle('scrollable', st.p.length >= 5);
    let h = '';
    const me = st.p[0];
    if (me) {
      h += '<span class="qo self' + (me.hp <= 0 ? ' dead' : '') + (me.hp > 0 && me.hp <= 1 ? ' low' : '') + '">' +
        '<b>' + esc(me.name) + '</b> ' + (me.hp <= 0 ? '已淘汰' : ('♥' + me.hp + ' · ' + me.ep + 'ジ')) + '</span>';
    }
    for (let i = 1; i < st.p.length; i++) {
      const p = st.p[i];
      const dead = p.hp <= 0;
      const low = !dead && p.hp <= 1;
      h += '<span class="qo' + (dead ? ' dead' : '') + (low ? ' low' : '') + '">' +
        '<b>' + esc(p.name) + '</b> ' + (dead ? '已淘汰' : '♥' + p.hp) + '</span>';
    }
    el.innerHTML = h;
    /* 2026-12-09：读屏状态（每回合/每次 HP 变化只播一次，避免每次渲染都刷屏）。 */
    const live = $('a11y-status');
    if (live) {
      const sig = st.round + '|' + st.p.map(function (p) { return p.hp; }).join(',');
      if (sig !== B._a11ySig) {
        B._a11ySig = sig;
        const me = st.p[0];
        live.textContent = '第' + st.round + '回合 · 你' + (me && me.hp > 0 ? ' HP ' + me.hp : '已淘汰') + ' · 对手 ' +
          st.p.slice(1).map(function (p) { return p.name + (p.hp > 0 ? ' ♥' + p.hp : ' 已淘汰'); }).join('，');
      }
    }
  }

  function inspectorHtml() {
    return '<div class="skill-inspector" id="skill-inspector">悬停技能卡（或手机开启「点卡看说明」）查看优先级、手势与克制细节</div>';
  }
  function renderSide(pid) {
    renderQuickOpps();
    const keepInsp = (pid === 0 && $('skill-inspector')) ? $('skill-inspector').innerHTML : '';
    if (B.multi) {
      if (pid === 0) {
        $('side-0').innerHTML = panelHtml(0) + inspectorHtml();
        if (keepInsp && $('skill-inspector')) $('skill-inspector').innerHTML = keepInsp;
        return;
      }
      /* v1.8.45（11-06 晨，用户报"8 人局把窗口挤到下面了"）：≥6 人时对手栏改**双列网格** + 战场加宽
       * （css 的 `.opp2col` / `.battle.wide` / `#app.wide`）——旧版 N 个对手在 250px 侧栏里竖着堆，
       * 7 个对手 ≈ 630px+ 高，把整页顶出视口。2~5 人维持原竖排（那些人数本来放得下）。 */
      const wide = B.state.p.length >= 6;
      const s1 = $('side-1');
      s1.classList.toggle('opp2col', wide);
      const app = document.getElementById('app');
      if (app) app.classList.toggle('app-wide', wide);
      let h = '';
      for (let i = 1; i < B.state.p.length; i++) {
        h += '<div class="mpanel' + (B.state.p[i].hp <= 0 ? ' dead' : '') + '" data-pid="' + i + '">' + panelHtml(i) + '</div>';
      }
      s1.innerHTML = h;
      return;
    }
    if (pid === 1) {
      /* v1.8.45：2 人局要摘掉 ≥6 人局的宽版类（上一局 8 人留下的不摘会一直占着） */
      $('side-1').classList.remove('opp2col');
      const app = document.getElementById('app');
      if (app) app.classList.remove('app-wide');
    }
    $('side-' + pid).innerHTML = panelHtml(pid) + (pid === 0 ? inspectorHtml() : '');
    if (keepInsp && $('skill-inspector')) $('skill-inspector').innerHTML = keepInsp;
  }

  /* ---------- 技能面板 ---------- */
  function costLabel(s) {
    switch (s.key) {
      case R.SK.JI: return '免费 · 得1ジ';
      case R.SK.CHARGE: return '1ジ · 得能量珠';
      case R.SK.RING: return '首3ジ · 连发免费';
      case R.SK.CANNON: return '相位:2ジ→全ジ→全ジ+1血';
      case R.SK.LASER_EYE: return '首1ジ+爆珠 · 连用2ジ';
      case R.SK.RAILGUN: return '2ジ+电珠';
      case R.SK.FIRESTORM: return '首1ジ · 连用2ジ';   /* R62 */
      default: return (s.cost === 0 ? '免费' : s.cost + 'ジ');
    }
  }
  function previewRoundState(st) {
    if (B.roundStarted || !st || st.over || !st.p) return st;
    let hasPending = false;
    for (let i = 0; i < st.p.length; i++) {
      const p = st.p[i];
      if (p && (p.reviveNext || (p.nightmare && p.hp > 0))) { hasPending = true; break; }
    }
    if (!hasPending) return st;
    const next = S.cloneState(st);
    for (let i = 0; i < next.p.length; i++) {
      const lp = next.p[i];
      if (!lp) continue;
      if (lp.nightmare && lp.hp > 0) lp.hp = Math.max(0, +(lp.hp - 0.5).toFixed(2));
      if (lp.reviveNext) { lp.reviveNext = false; lp.hp = 1; lp.infiniteEnergy = true; }
    }
    return next;
  }
  function buildSkillGrid() {
    const grid = $('skillgrid');
    const st = B.state;
    // 不可用（ジ/珠子不足或条件不满足）的技能直接置灰
    const legalMap = {};
    let legalSt = st;
    let diesAtStart = false;
    if (!st.over) {
      if (!B.roundStarted && st.p && st.p.some(function (p) { return p && (p.reviveNext || (p.nightmare && p.hp > 0)); })) {
        legalSt = S.cloneState(st);
        for (let pi = 0; pi < legalSt.p.length; pi++) {
          const lp = legalSt.p[pi];
          if (!lp) continue;
          if (lp.nightmare && lp.hp > 0) lp.hp = Math.max(0, +(lp.hp - 0.5).toFixed(2));
          if (lp.reviveNext) { lp.reviveNext = false; lp.hp = 1; lp.infiniteEnergy = true; }
        }
        /* 预演会死 ⇒ 不能用预演后的状态算合法表（那样 30 张全灰、startTurn 永远不发生 = 卡死）。
         * 退回当前还活着的真实状态：本回合的唯一用途是把回合推进到 startTurn，让梦魇正常结算。 */
        if (st.p[0] && st.p[0].hp > 0 && legalSt.p[0] && legalSt.p[0].hp <= 0) {
          diesAtStart = true;
          legalSt = st;
        }
      }
      if (!legalSt.over && legalSt.p[0] && legalSt.p[0].hp > 0) {
        for (const l of Play.legalActions(legalSt, 0)) legalMap[l.key] = l;
      }
    }
    grid.innerHTML = '';
    /* v1.5.22（用户第三次澄清）：**技能格按钮**用 `R.skills` 的规则声明顺序
     * （能量(ジ/蓄能/聚能环) → 攻击 → 防御 → 特殊）—— 用户的原话是"能量类跑到防御类下面了，不符合直觉"。
     * ⚠️ 此前两轮我都把"防御优先"错用在这里：**"防御优先"说的是回合日志里的显示顺序**（见 roundLineParts
     * 与 evText 的显示排序），与这个格子无关。顺带：`R.skills` 的顺序始终是 AI 合法集与训练口径的真源，绝不能动。 */
    const sdOrder = R.skills.map(function (s, i) { return { s: s, i: i }; });
    for (const sdItem of sdOrder) {
      const s = sdItem.s;
      const modeOk = S.canUseSkillInMode(legalSt, s.key);
      const cd = (legalSt.p[0].cooldown[s.key] || 0);
      const multiOnly = R.MULTI_ONLY.indexOf(s.key) >= 0 && !S.canUseSkillInMode(legalSt, s.key);
      /* v1.8.45（11-06 夜）：multiOnly 的两种成因要分开说——2 人局是"多人模式不开放"，
       * 多人残局（存活 ≤2，state.js canUseSkillInMode）显示"残局≤2人"，与开局多人模式区分。 */
      let aliveCount = 0;
      for (let ai = 0; ai < legalSt.p.length; ai++) if (legalSt.p[ai].hp > 0) aliveCount++;
      const multiOnlyResidual = multiOnly && legalSt.p.length > 2 && aliveCount <= 2;
      const la = legalMap[s.key];
      const unaffordable = !multiOnly && modeOk && cd <= 0 && !st.over && (!la || !la.affordable);
      const btn = document.createElement('button');
      btn.className = 'skillbtn c-' + s.cat;
      const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = s.name;
      const ct = document.createElement('span'); ct.className = 'ct';
      ct.textContent = multiOnly ? (multiOnlyResidual ? '残局≤2人' : '多人模式') : (cd > 0 ? ('禁用剩' + cd + '回合') : costLabel(s));
      btn.appendChild(nm); btn.appendChild(ct);
      /* 卡面数字从 state.mode 取真值；rules.js 保留静态描述，显示组装集中在 skill-tip.js。 */
      const loadingPacks = (B.packsReady === false);
      btn.title = '【' + CAT_NM[s.cat] + ' · 优先级' + (s.pri || 3) + '】手势：' + (s.gesture || '—') + '\n' + Tip.of(R, st, s);
      btn.disabled = multiOnly || !modeOk || cd > 0 || st.over || unaffordable || loadingPacks;
      if (loadingPacks) btn.title += '\n（本局冠军包加载中…）';
      if (multiOnly) btn.title += multiOnlyResidual
        ? '\n（多人专用卡在残局（存活 ≤2）不可用，见 docs/RULES-NP.md N14）'
        : '\n（多人专用（2 人局不开放），见 docs/RULES-NP.md N14）';
      else if (!modeOk) btn.title += '\n（本模式不可用）';
      else if (unaffordable) btn.title += s.key === R.SK.FIRESTORM && !la
        ? '\n（场上没有你贴出的可引爆符咒，天火不可发动 —— R64，2026-11-06）'
        : '\n（ジ/珠子不足或条件不满足，本回合无法发动）';
      if (diesAtStart) btn.title += '\n（梦魇将在回合开始时击倒你：点任意技能推进本回合，随后自动观战）';
      btn.onclick = function () { pickSkill(s.key); };
      grid.appendChild(btn);
    }
  }

  function showSkillInspect(key) {
    const box = $('skill-inspector');
    const s = R.byKey[key];
    if (!box || !s) return;
    const st = B.state;
    const tip = (Tip && Tip.of) ? Tip.of(R, st, s) : (s.desc || '');
    const g = s.gesture ? (' · 手势：' + s.gesture) : '';
    let extra = '';
    if (st && st.p && st.p[0]) {
      const pv = previewRoundState(st);
      const cd = pv.p[0].cooldown[key] || 0;
      const modeOk = S.canUseSkillInMode(pv, key);
      if (!modeOk) extra = ' 【当前人数不可用】';
      else if (cd > 0) extra = ' 【大雷禁用剩 ' + cd + ' 回合】';
      else {
        const c = S.computeCost(pv, 0, key);
        if (!c.ok) extra = ' 【' + c.reason + '】';
        else if (!c.free && c.ep > pv.p[0].ep) extra = ' 【ジ不足：需 ' + c.ep + '，当前 ' + pv.p[0].ep + '】';
      }
    }
    box.textContent = '【' + s.name + ' · ' + (CAT_NM[s.cat] || '') + ' · 优先级 ' + (s.pri || 3) + '】' + tip + g + extra;
  }
  function decorateSkillGrid() {
    const grid = $('skillgrid');
    if (!grid) return;
    const btns = grid.querySelectorAll('.skillbtn');
    for (let i = 0; i < btns.length && i < R.skills.length; i++) {
      const s = R.skills[i], btn = btns[i];
      btn.setAttribute('data-key', s.key);
      btn.setAttribute('data-cat', s.cat);
      btn.classList.toggle('cat-dim', B.catFilter !== 'all' && s.cat !== B.catFilter);
      if (B.inspectMode && btn.disabled) {
        btn.disabled = false;
        btn.classList.add('is-disabled');
      } else {
        btn.classList.remove('is-disabled');
      }
    }
  }
  function pulseEl(el, cls) {
    if (!el) return;
    el.classList.remove('fx-hit', 'fx-heal', 'fx-guard');
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function seatElOf(pid) {
    if (pid === 0) return $('side-0');
    if (!B.multi) return $('side-1');
    const s1 = $('side-1');
    return s1 ? s1.querySelector('.mpanel[data-pid="' + pid + '"]') : null;
  }
  function triggerRoundFx(events) {
    const kindByPid = {};
    for (const e of (events || [])) {
      if (!e) continue;
      if (e.type === 'damage' && e.to != null) kindByPid[e.to] = 'fx-hit';
      else if ((e.type === 'heal' || e.type === 'revive') && e.pid != null && !kindByPid[e.pid]) kindByPid[e.pid] = 'fx-heal';
      else if ((e.type === 'blocked' || e.type === 'reflect' || e.type === 'rodBlock') && e.to != null && !kindByPid[e.to]) kindByPid[e.to] = 'fx-guard';
    }
    for (const pid of Object.keys(kindByPid)) pulseEl(seatElOf(Number(pid)), kindByPid[pid]);
  }

  /* ---------- 对局流程 ---------- */
  function hint(txt) { $('battle-hint').textContent = txt; }
/* 2026-12-09：导入/导出/异常改用页内 toast（role=status），不再用会抢焦点的原生 alert。 */
let _toastTimer = null;
function toast(msg, ms) {
  const el = $('toast');
  if (!el) { try { alert(msg); } catch (e) {} return; }
  el.textContent = String(msg);
  el.classList.remove('hidden');
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(function () { el.classList.add('hidden'); _toastTimer = null; }, ms || 4200);
}
  const LOG_SUMMARY_SKIP = {
    action: 1, insufficient: 1, ep: 1, bead: 1, beadExpire: 1,
    guardSet: 1, holoSet: 1, curseExpire: 1, mineArm: 1, mineExpire: 1,
  };
  function specialEventSummary(events) {
    if (typeof events === 'string') return events ? [events] : [];
    const ordered = [], byText = {};
    for (const e of (events || [])) {
      if (!e || LOG_SUMMARY_SKIP[e.type]) continue;
      const t = evText(e, events);
      if (!t) continue;
      const text = t.html.replace(/<[^>]+>/g, '');
      if (!text) continue;
      if (byText[text] == null) { byText[text] = ordered.length; ordered.push({ text: text, n: 1 }); }
      else ordered[byText[text]].n++;
    }
    return ordered.map(function (x) { return x.text + (x.n > 1 ? ' ×' + x.n : ''); });
  }
  function renderThoughtsBlockHtml(thoughts, revealHidden) {
    if (!thoughts || !thoughts.length || !window.EpirusReplay || !window.EpirusReplay.renderThoughtsHtml) return '';
    const seatNames = (B.state && B.state.p) ? B.state.p.map(function (p) { return p.name; }) : [];
    const inner = window.EpirusReplay.renderThoughtsHtml(thoughts, {
      revealHidden: !!revealHidden,
      seatNames: seatNames,
      skillName: skillName
    });
    if (!inner) return '';
    const hd = '🧠 AI 思维简报' + (revealHidden ? '（含完整珠种）' : '（Top-3 候选概率 · 珠种隐藏）');
    return '<div class="ai-th-hd">' + hd + '</div>' + inner;
  }
  function appendLogThoughts(thoughts, revealHidden, trIdx) {
    const html = renderThoughtsBlockHtml(thoughts, revealHidden);
    if (!html) return;
    const lb = $('logbox');
    if (!lb) return;
    const el = document.createElement('div');
    el.className = 'ai-thoughts';
    if (trIdx != null) el.setAttribute('data-tr-idx', String(trIdx));
    el.innerHTML = html;
    lb.appendChild(el);
    lb.scrollTop = lb.scrollHeight;
  }
  function refreshDisplayedThoughts(revealHidden) {
    const lb = $('logbox');
    if (lb) {
      const nodes = lb.querySelectorAll('.ai-thoughts[data-tr-idx]');
      for (let i = 0; i < nodes.length; i++) {
        const idx = Number(nodes[i].getAttribute('data-tr-idx'));
        const tr = (Number.isInteger(idx) && B.transcript[idx]) ? B.transcript[idx] : null;
        if (tr && tr.thoughts && tr.thoughts.length) {
          nodes[i].innerHTML = renderThoughtsBlockHtml(tr.thoughts, revealHidden);
        }
      }
    }
    const thSum = $('logsum-thoughts');
    if (thSum) {
      const last = B.transcript[B.transcript.length - 1];
      thSum.innerHTML = (last && last.thoughts && last.thoughts.length)
        ? renderThoughtsBlockHtml(last.thoughts, revealHidden) : '';
    }
  }
  function renderLogSummary(round, parts, events, thoughts) {
    const actions = $('logsum-actions'), special = $('logsum-events');
    if (!actions || !special) return;
    actions.innerHTML = ''; special.innerHTML = '';
    const rnd = document.createElement('span');
    rnd.className = 'logsum-round'; rnd.textContent = round > 0 ? ('R' + round) : '新局';
    actions.appendChild(rnd);
    if (parts && parts.length) {
      parts.forEach(function (text, i) {
        const chip = document.createElement('span');
        chip.className = 'logsum-act' + (i === 0 ? ' you' : '');
        chip.textContent = text; chip.title = text;
        actions.appendChild(chip);
      });
    } else {
      const wait = document.createElement('span');
      wait.className = 'logsum-act dim'; wait.textContent = '等待出招';
      actions.appendChild(wait);
    }
    const label = document.createElement('span');
    label.className = 'logsum-event-label'; label.textContent = '事件';
    special.appendChild(label);
    const list = specialEventSummary(events);
    (list.length ? list : ['—']).forEach(function (text) {
      const chip = document.createElement('span');
      chip.className = 'logsum-event'; chip.textContent = text; chip.title = text;
      special.appendChild(chip);
    });
    const thSum = $('logsum-thoughts');
    if (thSum) {
      thSum.innerHTML = (thoughts && thoughts.length)
        ? renderThoughtsBlockHtml(thoughts, !!(B.state && B.state.over)) : '';
    }
  }
  function logClear(first) {
    const lb = $('logbox'); lb.innerHTML = '';
    renderLogSummary(0, null, first || '等待首次出招', null);
    if (first) addLog('div', 'rnd', esc(first));
  }
  function addLog(tag, cls, html) {
    const lb = $('logbox');
    const el = document.createElement(tag);
    el.className = cls || 'ev';
    el.innerHTML = html;
    lb.appendChild(el);
    lb.scrollTop = lb.scrollHeight;
  }
  /* ===== v1.5.22（用户裁定）：结算事件行的**显示顺序**（纯显示层，引擎结算顺序一行不动）=====
   * 三条规则：① **防御类先于攻击类**；② **被无效的先于使其无效的**；③ **原技能先于镜面反射复制出来的**。
   * 实现：给每条事件算一个显示档 (tier, sub)，然后**稳定排序**（同档保持引擎顺序，绝不打乱无关事件）：
   *   tier 0 防御类 · 1 中立 · 2 攻击类 · 3 **镜像复制**（复制出来的一律最后 ⇒ 原技能必然在它前面）
   *   sub  0 普通/**被无效** · 1 **使其无效**（cancel/clash/thunderRing）⇒ "被无效先、使其无效后"
   * ⚠️ 只排**渲染用的副本**（`.map` 出新数组），`state.events` 本身绝不排序 —— 引擎怎么结算就怎么结算。
   * 反证（np-test D38）：把 logEvents 改回直接遍历 list、或去掉 tier/sub ⇒ D38 立刻红。 */
  const EV_TIER_DEF = { guardSet: 1, holoSet: 1, blocked: 1, reflect: 1, voidImmune: 1, curseBlock: 1, rodBlock: 1, rod: 1 };
  /* v1.5.140（用户实机报的显示顺序 bug）：同是防御档，**"摆出架势"必须排在"它的挡下/免疫/反弹"之前**。
   * 引擎按发射顺序记事件（攻击方的结算常早于防守方的 guardSet ⇒ `blocked` 先发射），
   * 渲染层不重排就会出现"先看到挡下、后看到摆出"的先果后因（results/93-2 三局抓到 R9/R10/R23）。 */
  const EV_SUB_RESULT = { blocked: 1, reflect: 1, voidImmune: 1, curseBlock: 1, rodBlock: 1 };
  const EV_TIER_ATK = { damage: 1, headshot: 1, bigTChain: 1, ban: 1, hidden: 1 };
  const EV_TIER_MIRROR = { mirror: 1, mirrorCopySelf: 1, mirrorNoEffect: 1 };
  const EV_SUB_VOIDER = { cancel: 1, clash: 1, thunderRing: 1 };
  function evDisplayRank(e) {
    if (!e) return [1, 0];
    /* v1.5.23（用户实测 22 回合）：**死亡结算必须排在造成它的伤害之后**。
     * 第一版把 `death` 当"中立"⇒ 它跑到了伤害前面（"先死再掉血"，很搞笑）。 */
    if (e.type === 'death') return [2, 1];
    if (EV_TIER_MIRROR[e.type] || (e.type === 'guardSet' && e.copied)) return [3, 0];
    if (EV_SUB_VOIDER[e.type]) return [1, 1];
    if (EV_TIER_DEF[e.type]) return [0, EV_SUB_RESULT[e.type] ? 1 : 0];
    if (EV_TIER_ATK[e.type]) return [2, 0];
    return [1, 0];
  }
  function orderEventsForDisplay(list) {
    return list.map(function (e, i) { return { e: e, i: i, k: evDisplayRank(e) }; })
      .sort(function (a, b) { return (a.k[0] - b.k[0]) || (a.k[1] - b.k[1]) || (a.i - b.i); })
      .map(function (o) { return o.e; });
  }
  function logEvents(list, rootCls) {
    for (const e of orderEventsForDisplay(list)) {
      const t = evText(e, list);   // v1.5.253：把**整回合事件表**传进去（连带是否真打中要它才判得出）
      if (t) addLog('div', t.cls || 'ev', t.html);
    }
  }

  function ensureRound() {
    if (B.roundStarted) return;
    X.startTurn(B.state);
    // startTurn 副作用（梦魇/回魂等）立即入日志
    const evs = B.state.events;
    if (B.evCursor < evs.length) logEvents(evs.slice(B.evCursor));
    B.evCursor = evs.length;
    B.roundStarted = true;
    // startTurn 的副作用可能改变资源（如回魂=无限能量），同步刷新技能可用性
    buildSkillGrid(); decorateSkillGrid(); renderSide(0); renderSide(1);
    if (B.state.over) { finish(); return; }
  }

  function pickSkill(key) {
    if (B.inspectMode) { showSkillInspect(key); return; }
    if (B.state.over) return;
    if (B.packsReady === false) { hint('冠军包加载中，请稍候…'); return; }
    /* v1.5.80（第八轮复核 §5-②，tools/ui-probe.mjs 复现）：结算期间（B.locked）点击被**静默丢弃**。
     * 现在明确告知。**不做排队**：排队会引入"迟到的动作"这类新状态，风险大于收益。 */
    if (B.locked) { hint('本回合正在结算，请等对手出手完再出招 —— 你刚才的点击没有生效。'); return; }
    /* v1.5.80（§5-①，探针复现）：目标弹窗开着时再点别的技能，原本会**静默替换**弹窗
     *（更糟的是点自指向技能会**立即落子** ⇒ 误触白扔一回合）。现在显式取消并留痕。 */
    if (B.picking) {
      const was = B.picking.key;
      B.picking = null; closeModal();
      addLog('div', 'ev dim', '（已放弃【' + skillName(was) + '】的目标选择）');
    }
    if (diesAtNextStart(B.state)) {
      doPickMulti(key, null);
      return;
    }
    if (key === R.SK.CHARGE) {
      B.picking = { key: key, bead: null };
      openModal('<h3>蓄能：存哪种能量珠？</h3>', [
        { label: '⚡ 电能（电磁炮用）', fn: function () { B.picking = null; closeModal(); doPickMulti(key, 'elec'); } },
        { label: '💥 爆破能（激光眼用）', fn: function () { B.picking = null; closeModal(); doPickMulti(key, 'boom'); } },
        { label: '↩ 取消', fn: function () { cancelPick(); } }
      ]);
      hint('请选择要存的能量珠种类（Esc 或「取消」可放弃）。');
      return;
    }
    /* 2026-12-21：镜面复制到蓄能时，珠种由**使用者**选；此前人类这条路永远传 null（引擎回落电珠），
     * 明明手里已有电珠也复制成电珠 = 空过；AI 则经 BeadChoice 会选缺的那类，人机结果不同。
     * 出招时还不知道复制对象本回合出什么（同时暗选），所以先预选：若没复制到蓄能则这个值不用。 */
    if (key === R.SK.MIRROR) {
      B.picking = { key: key, bead: null };
      openModal('<h3>镜面反射：若复制到「蓄能」，存哪种珠？</h3>', [
        { label: '⚡ 电能（若复制到蓄能）', fn: function () { B.picking = null; closeModal(); doPickMulti(key, 'elec'); } },
        { label: '💥 爆破能（若复制到蓄能）', fn: function () { B.picking = null; closeModal(); doPickMulti(key, 'boom'); } },
        { label: '↩ 取消', fn: function () { cancelPick(); } }
      ]);
      hint('请先预选：若本手镜面复制到「蓄能」要存哪种珠（没复制到则不使用这个选择；Esc 或「取消」可放弃）。');
      return;
    }
    doPickMulti(key, null);
  }

  /* ===== v1.6.6：2 人那一套独立的出招/结算分支已删除 =====
   * 原来这里是 `doPick`（2 人版：只问一个 AI、日志自己拼一行、transcript 自己写一份），
   * 与下面的 `doPickMulti`（N 人版）是**同一件事的两份实现** —— 而 v1.5.21 已经把"拼回合行 + 写 transcript"
   * 抽成单一来源（`roundLineParts` / `pushTranscript`）给多人那条路用，2 人这条路一直在自己抄一份。
   * 现在难度阶梯要跨人数统一（`DIFF_TIERS`），两路并存就意味着"阶梯的行为要测两遍、门要钉两遍"，
   * 而 2 人版的日志格式还漏掉多人版后来修的每一项（死亡席不占位、目标显示、观战回合也进 transcript）。
   * ⇒ 2 人走 N 人那条路：`doPickMulti` 在"只有一个对手"时不弹目标框（`opps.length > 1` 才弹），
   *   座位名仍是 `你/电脑`（`state.js:defaultNames(2)`），回合行由 `roundLineParts` 打出 `你=【…】 电脑=【…】`。
   * 反证：这条合并的可玩性不是靠"我看代码觉得等价"，是 smoke 的 12 格扫描 + battle 真打（2 人 × 三档血量各起一局）。 */
  /* ---------- 多人（3~8）对局 ---------- */
  /* 3P 冠军包（多人自对战训练产物）：不兼容/缺失返回 null */
  const BUILTIN_MULTI_CHAMP = (typeof window !== 'undefined' && typeof window.EPIRUS_CHAMPION_3P !== 'undefined')
    ? window.EPIRUS_CHAMPION_3P : null;
  let multiChampCache, multiChampFrom;   // v1.5.10：multiChampFrom ∈ 'local'（本机自训/导入）| 'builtin'（内置包）
  let sessionMultiChampSet = false;
  let sessionMultiChampPack = null;
  function resetMultiChampCache() { multiChampCache = undefined; multiChampFrom = undefined; }
  function loadMultiChamp() {
    if (multiChampCache !== undefined) return multiChampCache;
    let pack = null;
    if (sessionMultiChampSet && sessionMultiChampPack) {
      pack = sessionMultiChampPack;
    } else {
      try {
        const raw = localStorage.getItem('epirus.champion3p');
        if (raw) pack = JSON.parse(raw);
      } catch (e) { /* ignore */ }
    }
    /* v2.0.9：解包放在 try 里 —— 缺 js/train/policy.js（或它抛异常）时，旧实现会把 TypeError 抛到
     * newGame/首手，页面静默半死；这里降级为"本机包不可用"并如实回 null。 */
    try { multiChampCache = P.loadGame(pack); } catch (e) { multiChampCache = null; }  // 严格 → 状态段只增的旧包逐位等价嵌入（v8 兼容）
    multiChampFrom = multiChampCache ? 'local' : null;
    const builtinPack = BUILTIN_MULTI_CHAMP || (typeof window !== 'undefined' && typeof window.EPIRUS_CHAMPION_3P !== 'undefined' ? window.EPIRUS_CHAMPION_3P : null);
    if (!multiChampCache && builtinPack) {
      try { multiChampCache = P.loadGame(builtinPack); } catch (e) { multiChampCache = null; }   // 回退内置包
      multiChampFrom = multiChampCache ? 'builtin' : null;
    }
    return multiChampCache;
  }
  /* ===== 2 人桌的单包槽 = 2P 那颗（v1.0 为 1v1 训的），≥3 人 = 3P 那颗 =====
   * v2.0.9（用户 11-15）：**只有"手工载入"的单包才压池**；内置 2P/3P 只作池失效时的回退。
   * 背景（§E286，历史）：3P 包在 1v1 上分布外、剂量梯反号 ⇒ 2P 槽曾专用 2P 原生包；
   * 11-13 统一池之后页面 2P 也走池，本函数只决定"池失效时回退哪颗单包"。
   * ⚠ 2P 本机键 `epirus.champion.v3`，来源由 `Champ.store.lastSource` 回传（不要在 UI 重判）。 */
  function champForCount(n) {
    if ((n || 2) > 2) {
      const p = loadMultiChamp();
      return { params: p || null, from: p ? multiChampFrom : null };
    }
    /* v2.0.9（用户 2026-11-15：「所有'现役'都作废，永远只用池，只有手工载入包的时候用」）：
     * 旧顺序是「2P 槽（含**内置**）先赢」⇒ 手工载入的 3P 包在 2P 桌永远轮不到，而且内置 2P 包会
     * 把池整桌盖掉（与"现役作废"相反）。现在：**只有 local（手工载入）才压池**；
     * 内置 2P 只在池失效时当回退单包。 */
    const c = Champ.store.load();
    if (c && Champ.store.lastSource === 'local') return { params: c, from: 'local' };
    const p3 = loadMultiChamp();
    if (p3 && multiChampFrom === 'local') return { params: p3, from: 'local·回退(2P 槽空)' };
    if (c) return { params: c, from: Champ.store.lastSource };   // 内置 2P：仅作池失效时的回退
    return { params: p3 || null, from: p3 ? multiChampFrom + '·回退(2P 槽空)' : null };
  }
  /* ===== v1.6.63（§E590）冠军池：≥3 人桌逐席各抽一枚 =====
   * 契约 `docs/POOL-CONTRACT.md` §3/§4。真源 `champion-map/pool-members.tsv`，页面只读它的派生物
   *   `js/bundled-champion-pool.js`（**内嵌不 fetch**：产品入口是双击 index.html，`file://` 取不到本地文件）。
   * ⚠ 组成是**纯派生**（`compose(该档成员, n-1, rng(state.slotSalt))`）⇒ 同一局不论问第几席、第几回合答案都同。
   *   2026-12-13 改：**按局冻结**这份纯派生的结果（键 = 档位|人数|slotSalt），不再每手重算 ——
   *   原因不是"纯派生会变"，而是它的输入 POOL.members 会因加载失败被不可逆缩小（审计 P1）；
   *   换局/换档键就变，仍然每局重抽。`cloneState` 走 JSON 往返会带上 slotSalt。
   * ⚠ 抽签实现不在本文件重写 —— 走 `js/pool-draw.js` 那一份（门 `D234` 与量具 `tools/probe-pool.mjs` 用的是同一份）。 */
  /** 池不可用时区分初始化、加载与名单状态，并使用内置单包。 */
  function poolOffReasonOf(k, tier, two) {
    const slot = POOLS[k], S = slot.st;
    loadPoolOf(k);
    const back = two ? '退回单包（那一枚 2P 冠军）' : aiSeatWord() + '同一枚（内置槽）';
    if (S.status === 'no-bundle') return slot.name + ' bundle 未加载 ⇒ ' + back;
    if (S.status === 'not-yet') return slot.name + ' bundle 初始化中 ⇒ ' + back;
    if (!S.members || !S.members.length) return slot.name + ' bundle 里没有可解出的成员 ⇒ ' + back;
    const n = S.members.filter(function (m) { return m.tier === (tier && tier.pool); }).length;
    if (!n) return '该难度档（' + (tier && tier.pool) + '）暂无' + slot.name + '成员 ⇒ ' + back;
    return null;
  }
  function poolOffReason(tier, two) { return poolOffReasonOf('p3', tier, two); }
  /* 2P 与多人桌共用 EPIRUS_CHAMPION_POOL；pool-members-2p.tsv 作为 2P 训练对手名册。 */
  const POOLS = {
    p3: { g: 'EPIRUS_CHAMPION_POOL', st: { members: null, params: {}, bad: [], status: 'init' }, name: '池' },
  };
  const POOL = POOLS.p3.st;                      /* 旧引用（`POOL.bad` 等）继续指向 3P 那一份 */
  /* 2026-11-22：清单成员可能只有元数据（懒加载），权重由 EpirusPoolLoader 按本局席位注入。
     兼容三种形状：① 旧整表 bundle 的 m.pack；② 已加载进分片注册表的 m.id；③ 尚未加载 ⇒ 只登记元数据。 */
  function packOfMember(m) {
    if (m && m.pack) return m.pack;
    const L = (typeof window !== 'undefined') ? window.EpirusPoolLoader : null;
    return (L && typeof L.get === 'function' && m && m.id) ? L.get(m.id) : null;
  }
  function loadPoolOf(k, force) {
    const slot = POOLS[k], S = slot.st;
    if (S.members !== null && !force) return S.members;
    const raw = (typeof window !== 'undefined' && window[slot.g]) || null;
    if (!raw || !Array.isArray(raw.members)) {
      /* §E621 修法 B（用户 10-15 裁定：「按 b 修好 2p 冠军池的问题」）：**"这一次还没拿到全局"不是"bundle 坏了"**。
       *   原来这里把 `S.members` 落成 `[]` 再记 `status='no-bundle'`，而上面那句 `members !== null` 就 return
       *   ⇒ 首屏那一次"还没有"被**永久缓存**：`ui.js` 是同步脚本、两份 pool bundle 是 `defer`（defer 永远在解析完之后执行），
       *   而默认人数 = 2 ⇒ 任何回显路径都会在这里先摸一次池（§E599 时代是 p2 槽，11-13 统一池后是 p3 同一份）⇒ **2 人桌的池自 §E599 起从未生效过**（日志 DONE-14 / 待裁 #28）。
       *   现在：保持 `members = null`（下一次调用再试），状态单独记 `'not-yet'`，原因句与真·无 bundle 分开说（契约 §4：不许静默，也不许把"还没"说成"坏了"——
       *   这句正是上面那条注释早就警告过的同一件事，这次是它自己的另一半被踩中）。 */
      /* 两种"拿不到"要分开说，否则这句又变成第二个假原因：文档还在解析 ⇒ 真是脚本顺序问题（还会再来一次）；
       *   解析已经完了还拿不到 ⇒ bundle 真的没加载/形状不对（这句才允许说"未加载"）。 */
      const parsing = (typeof document === 'undefined') || document.readyState === 'loading';
      S.members = null; S.params = {}; S.bad = []; S.status = parsing ? 'not-yet' : 'no-bundle'; return S.members;
    }
    S.members = []; S.params = {}; S.bad = []; S.status = 'ok';
    /* ⚠ 解包用本文件顶上的别名 `P = window.EpirusPolicy`（`unpack` 挂在那里）——
     *   第一版这里写成 `window.EpirusChampionPack.unpack` 是**错的**：那个对象只导出 `extract`/`version`，
     *   于是全部"解不开"、静默退回单包（浏览器实机跑出来的：`PK.unpack is not a function`）。
     *   `allowLegacy=true`：池成员跨代（3P 侧 `K2`/`SHIPPED-Ldemo` 是 v6 形状、`T8-s114` 是 v7；
     *   2P 侧是 2P 原生形状）⇒ 与 `tools/*` 侧同一口径；权重身份已由 `tools/build-pool-bundle.mjs` 逐条重算 wid 与表对账过。 */
    for (const m of raw.members) {
      const pack = packOfMember(m);
      if (!pack) {
        /* 懒加载清单：先只登记 id/wid/tier；开局后 startPoolPackLoad 按抽到的席位注入权重。 */
        S.members.push({ id: m.id, wid: m.wid, tier: m.tier });
        continue;
      }
      let p = null;
      try { p = P.unpack(pack, true); } catch (e) { p = null; }
      if (!p) { S.bad.push(m.id); continue; }                    /* 契约 §4：解不出的整枚出局并点名，不许拿 null 顶上 */
      S.members.push({ id: m.id, wid: m.wid, tier: m.tier });
      S.params[m.id] = p;
    }
    return S.members;
  }
  function loadPool(force) { return loadPoolOf('p3', force); }
  /** 契约 §4 第 3 行：某枚成员解不出/加载失败 ⇒ **整枚出局**（不参与本局抽签）并打印 id。
   *  旧实现只把 id 记进 `POOL.bad` 却仍留在 `POOL.members` 里 ⇒ 它照样会被抽中、那一席随后回落单包
   *  （静默降级）。本局已抽到它的席位仍走 `champForSeat` 的"解不开"分支（那里会说出来）。 */
  function markPoolMemberBad(id) {
    if (POOL.bad.indexOf(id) < 0) POOL.bad.push(id);
    if (POOL.members) {
      for (let i = POOL.members.length - 1; i >= 0; i--) if (POOL.members[i].id === id) POOL.members.splice(i, 1);
    }
  }
  /* §E600-B（用户 10-13 裁定：「把启发式随机脚本塞到弱池子里面」）：掺几席、掺谁由 `bots.js` 的
   *   `DIFF_TIERS[].scriptMix` 说话，而**推导只有一处** —— `js/pool-draw.js` 的 `scriptSeats`。
   *   页面与量具（`tools/probe-pool.mjs`）都调它，否则量的是"我以为产品会怎么掺"（规矩 134 那一族）。
   *   规则（写在 `pool-draw.js` 里）：① 至少留 `min` 席**包**（2P 只有 1 席 AI ⇒ 掺不动，池不许被整个盖掉）
   *   ② 认不出的风格 id 跳过并说出来（契约 §4：降级不许静默）③ 位置由 `compose` 用同一个 rand 决定。 */
  function scriptMixFor(tier, aiSeats) {
    const D = window.EpirusPoolDraw;
    if (!D || typeof D.scriptSeats !== 'function') return null;
    const styles = (window.EpirusBots && window.EpirusBots.STYLES) || [];
    return D.scriptSeats(tier, aiSeats, styles);
  }
  function poolDrawFor(state, tier, n) {
    const D = window.EpirusPoolDraw;
    if (!D || !tier || !tier.pool) return null;
    /* 2026-11-13 用户裁定「2p 直接切到统一池」：两桌读同一份池（旧 §E599 分桌池已退，见 POOLS 注）。 */
    /* §E609：这一档该拿哪份名单、要不要按带加权 —— **推导只有一份**（`pool-draw.js` 的 `rosterFor`），
     *   页面不许自己判"mid 空了就换 mix"（那就是量具与产品两份实现，规矩 134 那一族）。 */
    const R = D.rosterFor(loadPoolOf('p3'), tier);
    const members = R.members;
    if (!members.length) return null;
    const aiSeats = Math.max(1, n - 1);                   /* 2P ⇒ 1 席 */
    const mix = scriptMixFor(tier, aiSeats);
    const draw = D.compose(members, aiSeats, D.rng((state && state.slotSalt >>> 0) || 1), mix && (mix.seats || typeof mix.p === 'number') ? mix : null, R.bandW);
    if (draw && mix && mix.note) draw.mixNote = mix.note;
    if (draw && R.note) draw.bandNote = R.note;           /* 这张池表还没拆带 ⇒ 必须说出来，不许静默退回 mid */
    return draw;
  }
  /** 懒加载：本局抽到的包分片按 id 注入，解包进 POOL.params；加载完成前技能格置灰。
   *   token 防止"旧局加载在换局后回来"把新局状态改掉（与 doPickMulti 的 myState 同一族纪律）。 */
  function startPoolPackLoad(draw) {
    B.packToken = (B.packToken | 0) + 1;
    const token = B.packToken;
    const L = (typeof window !== 'undefined') ? window.EpirusPoolLoader : null;
    B.packsReady = true; B.packLoadError = null;
    if (!L || !draw || !draw.seats || !draw.seats.length) {
      B.packsLoad = Promise.resolve();
      buildSkillGrid(); decorateSkillGrid(); renderSide(0); renderSide(1);
      return B.packsLoad;
    }
    const ids = [];
    for (const s of draw.seats) {
      if (s && s.kind !== 'script' && s.id && ids.indexOf(s.id) < 0) ids.push(s.id);
    }
    if (!ids.length) return Promise.resolve();
    /* 把「加载结束后仍拿得到的包」尽量收进 params，再只把真的拿不到的判出局。
     * 2026-12-13（审计 P1）：旧 catch 分支对 ids 一律 markPoolMemberBad —— 但 ensure 是 Promise.all，
     *   一个分片失败时其余分片/整表可能已经加载成功（L.get 拿得到）⇒ 旧写法会把它们一并永久踢出池。
     *   现在两条分支共用这一处「先吸收、再出局」。 */
    /* markMissing=true 只用于「加载成功但这一枚没拿到/解不开」⇒ 真损坏，判出局。
     * 2026-12-13（审计 P1 收尾）：加载失败（脚本 404/超时/整表也挂）走 false —— 网络/服务端故障不是
     *   「成员坏了」，旧实现把本局抽到的 7 枚全部永久踢出池，一次断网就让池从 27 缩到 9。现在只把
     *   **确实加载到却解不开**的包判出局，其余留着下一局重试。 */
    const absorb = function (markMissing) {
      for (const id of ids) {
        if (POOL.params[id]) continue;
        const pack = L.get(id);
        if (pack) {
          try { POOL.params[id] = P.unpack(pack, true); continue; } catch (e) { markPoolMemberBad(id); continue; }
        }
        if (markMissing) markPoolMemberBad(id);
      }
    };
    /* 2027-01-02：本局所需成员已全部解包在 POOL.params 或已由 L.get 验证就绪 ⇒ 同步直通，
     * 不再把 B.packsReady 置 false、不闪「冠军包加载中…」。 */
    absorb(false);
    const need = ids.filter(function (id) { return !POOL.params[id] && POOL.bad.indexOf(id) < 0; });
    if (!need.length) {
      B.packsReady = true;
      B.packsLoad = Promise.resolve();
      buildSkillGrid(); decorateSkillGrid(); renderSide(0); renderSide(1);
      return B.packsLoad;
    }
    B.packsReady = false;
    hint('本局冠军包加载中…（技能格暂时置灰）');
    buildSkillGrid(); decorateSkillGrid();
    const done = L.ensure(ids).then(function () {
      if (B.packToken !== token) return;
      absorb(true);
      B.packsReady = true;
      const oi = aiInfo();
      if (B.state) { B.oppInfo = oi.source; B.oppSeats = seatOppLabel(oi); }
      if (L.fellBack && L.fellBack()) addLog('div', 'ev dim', '⚠ 冠军包分片加载失败，本局已回退整表；详情见浏览器 console');
      buildSkillGrid(); decorateSkillGrid(); renderSide(0); renderSide(1);
      if (POOL.bad.length) addLog('div', 'ev dim', '⚠ 冠军包分片解不开：' + POOL.bad.join('、') + ' ⇒ 对应席位回退单包');
      if (B.state && !B.state.over && !B.locked) hint(B.seedWarning || promptHint(oi, B.state.p.length));
    }).catch(function (e) {
      if (B.packToken !== token) return;
      B.packsReady = true;
      B.packLoadError = (e && e.message) ? e.message : String(e);
      absorb(false);
      const oi = aiInfo();
      if (B.state) { B.oppInfo = oi.source; B.oppSeats = seatOppLabel(oi); }
      const fallbackText = (B.players || 2) > V7_MAX_PLAYERS ? '6–8 人桌改用多人强档脚本，不使用 v7 单包' : '对应席位按契约回退内置单包';
      addLog('div', 'ev dim', '⚠ 冠军包分片加载失败（' + esc(B.packLoadError) + '）⇒ ' + fallbackText +
        '；本局成员未从池中除名（网络故障不等于成员损坏，冷却 30s 后的新局会重试分片路径）。');
      buildSkillGrid(); decorateSkillGrid(); renderSide(0); renderSide(1);
      if (B.state && !B.state.over && !B.locked) hint(B.seedWarning || '冠军包加载失败，已按当前人数回退；可以先出招。');
    });
    B.packsLoad = done;
    return done;
  }

  /** 这一席该用哪一枚。`n<=2` 完全走老路：§E286 实测 3P 包在 1v1 上是**分布外**的 ⇒ 把池搬到 2 人桌等于造一个假档。 */
  /* §E599（10-12）：`n<=2` **不再**短路 —— 2P 也走池。
   *   老注释那句"3P 包在 1v1 上是分布外（§E286）"曾是"2P 得单独一份池"的理由，现由 2.0 包的 2P 实测取代，
   *   正因为如此，2P 与多人桌读**同一份**统一池（`EPIRUS_CHAMPION_POOL`，11-13 用户裁定「2p 直接切到统一池」）；
   *   `champion-map/pool-members-2p.tsv` 那批 v7 包现在是**训练对手名册**（`EPIRUS_POOL_OPPS_TABLE`），不再上页面桌。 */
  /** 池不生效且没有本机包时，`champForCount` 回退的是**内置 v7 单包**（`OPP_SLOTS=4`），
   *  6–8 人桌用它会被截断成"只认 4 个对手" ⇒ 必须改用多人强档脚本。
   *  本机 2.0 包（`plan.local`）支持 2–8 人，不受此限；本机 v7 包由 `applyPackTypeLock` 在下拉里锁掉 6/7/8。
   *  判定只有这一处，`champForSeat`（决策）与 `aiInfo`（回显）共用 —— 回显与决策分叉过一次（见 poolPlan 的注释）。 */
  function v7BlockedOnPoolOff(plan, n) {
    return !plan.on && !plan.local && (n || 2) > V7_MAX_PLAYERS;
  }
  function champForSeat(pid, state, tier) {
    const n = (state && state.p && state.p.length) || (B.players || 2);
    const single = champForCount(n);
    const plan = poolPlan(state, tier, n);
    if (!plan.on) {
      if (v7BlockedOnPoolOff(plan, n)) {
        return { params: null, scriptPick: fallbackPickFor(n), scriptName: fallbackNameFor(n), from: 'script-fallback:pool-off',
          poolDraw: null, seatId: null, poolNote: (plan.why || '池未生效') + '；6–8 人桌禁用 v7 单包，改用多人强档脚本' };
      }
      if (plan.why) single.poolNote = plan.why;
      return single;
    }
    const draw = plan.draw;
    /* 2P 只抽 1 席 ⇒ 不论人类坐哪个 pid，AI 那一席永远取 `seats[0]`（3P/4P/5P 才按 pid 对位） */
    const m = draw.seats.length === 1 ? draw.seats[0] : draw.seats[(pid || 1) - 1];
    /* §E600-B：这一席是**脚本席**（简单档掺进来的启发式脚本）⇒ 不查包，直接给脚本的 pick。
     *   认不出这个风格 = 本席退回单包并说出来（契约 §4 同一条纪律，不许静默换人）。 */
    if (m && m.kind === 'script') {
      const sst = styleOf(m.id);
      if (!sst) { single.poolNote = '脚本席 ' + m.id + ' 认不出 ⇒ 本席退回单包'; single.poolDraw = draw; return single; }
      return { params: null, scriptPick: sst.pick, scriptName: sst.name, from: 'script:' + m.id,
        poolDraw: draw, seatId: m.id, poolNote: draw.mixNote || null };
    }
    const p = m && POOL.params[m.id];
    if (!p) {
      const why = '席位 ' + pid + ' 抽到的成员解不开 ⇒ 本席回退';
      if (n > V7_MAX_PLAYERS) {
        return { params: null, scriptPick: fallbackPickFor(n), scriptName: fallbackNameFor(n), from: 'script-fallback:' + m.id,
          poolDraw: draw, seatId: m.id, poolNote: why + '；6–8 人桌禁用 v7 单包，改用多人强档脚本' };
      }
      single.poolNote = why + '单包'; single.poolDraw = draw; return single;
    }
    return { params: p, from: 'pool:' + m.id, poolDraw: draw, seatId: m.id,
      poolNote: (draw.allSame && !plan.two) ? '该档池只够 ' + draw.seats.length + ' 席 ⇒ ' + aiSeatWord() + '全同（降级，已明说）' : null };
  }
  /** 池到底生不生效，**只这一处判**（v1.6.63 内的一次修正，未另起版本号）。
   *   为什么要有这个函数：`champForSeat`（真决策）先查了"本机导入优先"，而 `aiInfo`（席位标签的回显）**没查**就报"池·mid 本局=…"
   *   ⇒ 10-12 03:0x~03:1x 浏览器实机抓到（时间更正：这里原写 04:1x，按 `ui.js` mtime 03:12:39 与提交 `e318f15` 03:14 改）：
   *   只要用户在这台机器上训练/导入过 3P 冠军（页面训练完**自动**写
   *   `localStorage['epirus.champion3p']`），五人桌实际四席都用他那枚，而标签说池在跑。
   *   这与契约 §4"降级不许静默"是同一条纪律的另一面：**回显与决策必须走同一个判定**，否则修好一边另一边还是撒谎。 */
  function poolPlan(state, tier, n) {
    if (!tier || !tier.pool) return { on: false, local: false, two: false, why: null, draw: null };
    const two = !(n > 2);
    const single = champForCount(n);
    /* v2.0.9：2P 槽空时 champForCount 回传的是 `local·回退(2P 槽空)` —— 旧实现用等值比较
     * `=== 'local'` 判不中 ⇒ 手工载入的 3P 包在 2P 桌被池盖掉（README 的"本机包优先"在 2P 不成立）。 */
    if (single.from && String(single.from).indexOf('local') === 0) return { on: false, local: true, two: two, why: '本机导入优先 ⇒ 池不生效（' + (two ? '对手用你这枚' : aiSeatWord() + '都用你这枚') + '）', draw: null };
    /* ===== 2026-12-13（审计 P1）：一局内冻结抽签结果 =====
     * 病：这里原先每次调用都 poolDrawFor（注释还写着「故意不设缓存」）⇒ 抽签是纯的，但它的输入
     *   POOL.members 会被 markPoolMemberBad 不可逆缩小（加载失败时）⇒ 同一局第 N 回合重算会
     *   抽到另一张桌，而只有开局那批 id 走过 ensure；未预载的新席位直接回退脚本/旧包。
     * 现在：同一个 (档位, 人数, 本局 slotSalt) 复用同一份 draw；换局/换档才重抽。
     *   slotSalt 由本局种子派生（newGame），所以冻结不会影响「新局不同桌」。 */
    const key = (tier.id || '') + '|' + (n || 2) + '|' + ((state && state.slotSalt != null ? state.slotSalt : 0) >>> 0);
    let draw = (B._poolDrawKey === key) ? B._poolDraw : null;
    if (!draw) {
      draw = poolDrawFor(state, tier, n);
      if (draw && draw.seats && draw.seats.length) { B._poolDraw = draw; B._poolDrawKey = key; }
    }
    if (!draw || !draw.seats.length) {
      return { on: false, local: false, two: two, draw: null,
        why: poolOffReason(tier, two) || '池未生效（原因未归类）⇒ 退回单包' };
    }
    return { on: true, local: false, two: two, why: null, draw: draw };
  }
  /* ===== v1.6.6 兜底脚本（冠军包拿不到时）=====
   * 这里必须是个**定义得住**的函数：`chooseAIMulti` 那行历史上引用过 `DN.hard.pick`，而 `DN` 的声明在 v1.3.22
   * 就删了 ⇒ 那条"显式回退"其实是 ReferenceError（门 D227③e 钉这一处不许再出现未定义的名字）。
   * 桌形决定用哪只：≥3 人 = 多人强档脚本，2 人 = 自适应（历史上 2 人困难档就是 `pickAdaptive`）。 */
  function fallbackPickFor(n) {
    return (n || 2) > 2 ? Bots.pickMultiStrong : Bots.pickAdaptive;
  }
  function fallbackNameFor(n) {
    return ((n || 2) > 2 ? '脚本·多人强档' : '脚本·自适应（2 人）') + '（冠军包缺失/不兼容，已回退）';
  }
  /* v1.5.10（用户要求）：把本机自训/导入的冠军清掉、改回**内置冠军**。
   * 为什么需要：页面优先读 `localStorage['epirus.champion3p']` ⇒ 换 bundle 对老用户无效
   * （REVIEW §11.1 实测踩过：换包后浏览器对战测试其实还在打旧冠军）。
   * ===== v1.5.131（handoff §4-10；复核 §4-4 第 3 条也点到过）：**2P 槽位原先漏了** =====
   * 2P 的本机冠军存在 **`epirus.champion.v3`**（`js/train/trainer.js:6`），而本函数原先只清 3P 那个键
   * ⇒ 本地训过冠军的用户**永远打自己那个旧包**：v1.5.130 刚把线上 2P 冠军从"被珠爆发线 100% 打穿"
   * 修到 `examGateOk:true`，**这一整类用户拿不到**；而按钮 tooltip 写着"清除本机自训/导入的冠军、
   * 改回内置冠军"= **假承诺**。两个槽位的语义本来就一样（都是"改回内置"）⇒ 一起清。
   * 反证：`tools/battle-test.mjs` 同时种两个键再点这个按钮 —— 修前只有 3P 键会消失。 */
  function useBuiltinChampion() {
    const hadSession = sessionMultiChampSet || !!sessionMultiChampPack;
    let had3 = false, had2 = false;
    try {
      had3 = !!localStorage.getItem('epirus.champion3p');
      localStorage.removeItem('epirus.champion3p');
      had2 = !!localStorage.getItem('epirus.champion.v3');
      localStorage.removeItem('epirus.champion.v3');
    } catch (e) { /* ignore */ }
    sessionMultiChampSet = false;
    sessionMultiChampPack = null;
    if (typeof window !== 'undefined' && BUILTIN_MULTI_CHAMP) window.EPIRUS_CHAMPION_3P = BUILTIN_MULTI_CHAMP;
    resetMultiChampCache();
    const loaded = loadMultiChamp();
    if (tierIsChamp(B.diff)) newGame();   // v1.6.6：2 人/多人同一条路 ⇒ 不再分"只有 hard 槽才重开"
    renderChampState();
    hint((had3 || hadSession || had2)
      ? ('已清除本机冠军（' + [((had3 || hadSession) ? '多人' : ''), (had2 ? '2 人' : '')].filter(Boolean).join(' + ') +
         '），改回内置冠军（' + (loaded ? '多人包已加载' : '⚠ 多人内置包缺失/不兼容') + '）')
      : '本机没有自训/导入的冠军，本来就在用内置冠军');
    return { had: had3 || hadSession, had2: had2, loaded: !!loaded, from: multiChampFrom || null };
  }
  /* 当前对局实际用的是哪个 AI（供 UI 显示与探针断言） */
  function styleOf(id) {
    const list = (Bots.STYLES || []);
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  /* 难度档的**唯一**查询口（表在 `js/train/bots.js` 的 `DIFF_TIERS` ⇒ 工具与门读同一张表，不抄第二份）。 */
  function tierOf(id) {
    const list = (Bots.DIFF_TIERS || []);
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function tierIsChamp(id) { const t = tierOf(id); return !!t && t.kind === 'champ'; }
  /* v1.8.45（11-06 夜）：剂量档文案**单一真源**。此前两处直接印 `tier.eps`，而 2 人桌实际吃的是
   * `eps2`（`bots.js` 的 `tierEpsAt`；困难档 eps2=0 = 全贪心）⇒ 状态行说 ε=0.1/soft·斜坡、
   * 实际 ε=0 恒定（11-05 夜实测 2P 困难复现）。文案跟着 `tierEpsAt` 的分支走。 */
  function tierEpsLabel(tier) {
    if ((B.players || 2) <= 2 && tier && typeof tier.eps2 === 'number') {
      return ' ε=' + tier.eps2 + '（2人桌常数' + (tier.eps2 === 0 ? '·全贪心' : '') + '）';
    }
    return ' ε=' + tier.eps + '/k' + tier.epsK + '/' + tier.epsMode + (tier.ramp ? '·斜坡' : '');
  }
  /* v1.8.45（11-06 夜）：AI 席位词单一真源——此前降级/池注里写死「四席」（5 人桌口径），
   * 3 人局首屏（池 bundle 未执行到的降级态）会显示"四席同一枚"，人数对不上。 */
  function aiSeatWord() {
    const k = Math.max(1, (B.players || 2) - 1);
    return ['一席', '两席', '三席', '四席', '五席', '六席', '七席'][k - 1] || (k + '席');
  }
  /* 难度下拉：**全人数同一张阶梯**（v1.6.6 起不再按人数换列表；旧"简单/中等/困难"三档按用户裁定作废）。
   * ⚑ 2026-12-07 夜班（用户令「6 个风格脚本数量偏多，缩减成一个脚本混桌」）：**不再逐条列风格**，
   *   只留一条「玩法 · 脚本混桌」——六只套路全在 `Bots.MIX_POOL` 里按席位分配（每席不同只），
   *   而不是整桌同一只。哪一席是哪只，开局那行日志与导出头部都会逐席标出来（`aiInfo` 的 mixtable 分支）。 */
  function syncDiffOptions() {
    const sel = $('sel-diff'); if (!sel) return;
    const raw = Bots.DIFF_TIERS || [];
    const want = raw.map(function (x) { return { v: x.id, t: x.name }; });
    (Bots.STYLES || []).forEach(function (s) {
      if (s.id === 'st:mixtable') want.push({ v: s.id, t: '玩法 · ' + s.name });
    });
    const valid = want.some(function (o) { return o.v === B.diff; });
    if (!valid) B.diff = Bots.DIFF_DEFAULT || (want[0] && want[0].v) || 'lv:regular';
    sel.innerHTML = want.map(function (o) { return '<option value="' + o.v + '">' + o.t + '</option>'; }).join('');
    sel.value = B.diff;
    if (!sel.value && want.length) { sel.value = want[0].v; B.diff = want[0].v; }
  }
  /* ===== §E667（用户要求）：导出的对局记录要写得出"本次的对手是谁" =====
   * 逐席标签取自 `aiInfo().poolDraw.seats` —— 与 `champForSeat` 同一个纯派生（同 slotSalt 同答案），
   *   所以"回显"与"实际决策"不会分叉（`ship-pool` 那条 ⑨ 腿盯的就是这件事，故这里也**不许**自己调 `poolDrawFor`）。
   * ⚠ 必须在**开局当场**算一次存进 `B`，不许导出时再问：① 难度下拉是"对局中即时生效"、不换局（`bind()` 里 `#sel-diff` 那条 onchange），
   *   事后读到的是最后那一档；② 池生不生效第一条判的是"本机有没有导入冠军"，而那个键在局中可被训练/导入改写
   *   ⇒ 事后重推会把"这局到底是谁在打"说成"此刻会是谁在打"。 */
  function seatOppLabel(info) {
    const d = info && info.poolDraw;
    if (!d || !d.seats || !d.seats.length) return info ? info.source : '';   /* 非池档（风格/单包/兜底）：source 本身就是"谁在打" */
    const seats = B.state.p.slice(1);                      /* AI 席 = pid 1..N-1，与 draw.seats 同序 */
    const one = d.seats.length === 1;                      /* 2P 只抽一席 ⇒ 每一席同取 seats[0]（与 champForSeat 一致） */
    const who = info.seatLabels ? info.seatLabels.join('  ') : seats.map(function (p, i) {
      const m = d.seats[one ? 0 : i];
      if (!m) return p.name + '=未抽到';
      /* §E600-B 同一条纪律：脚本席要一眼看得出是脚本，别读起来像一枚包的名字 */
      if (m.kind === 'script') return p.name + '=脚本·' + ((styleOf(m.id) || {}).name || m.id);
      if (!POOL.params[m.id]) return p.name + '=回退·' + ((B.players || 2) > V7_MAX_PLAYERS ? '多人强档脚本' : '内置单包');
      return p.name + '=' + m.id;
    }).join('  ');
    return who + (d.scriptSeats ? '（掺脚本 ' + d.scriptSeats + ' 席）' : '') +
      (d.mixNote ? ' ⚠' + d.mixNote : '') + (d.bandNote ? ' ⚠' + d.bandNote : '') +
      (d.capNote ? ' ⚠' + d.capNote : '') +
      /* v2.0.9：2P 只有 1 个 AI 席 ⇒ compose 的 allSame 必然为 true（数学必然，不是降级）。
       * 这里与 champForSeat/aiInfo 一样加 `!one`，否则最常见的 2 人桌每局都误报"该档成员不足"。 */
      (d.allSame && !one ? ' ⚠各席全同：该档成员不足' : '');
  }

  /* 开局首屏那行状态位补一句「本桌对手是谁」（用户 12-07：「在对局开始时标明」）。
   *   日志区那行逐席写法太长、要往下滚才看见，所以这里给**压缩版**：同名合并成 ×N。
   *   ⚠ 数据取自与决策同源的 `aiInfo()` 结果（`poolDraw.seats` / `mixSeats`），不在这里重推一遍 ——
   *     重推就会有两个答案（`ship-pool` ⑨ 那条腿钉的就是这件事）。 */
  function oppRosterShort(info) {
    if (!info) return '';
    let names = null;
    if (info.mixSeats && info.mixSeats.length) {
      names = info.mixSeats.map(function (s) { const i = String(s).indexOf('=脚本·'); return i < 0 ? s : s.slice(i + 4); });
    } else {
      const d = info.poolDraw;
      if (d && d.seats && d.seats.length) {
        names = d.seats.map(function (s) {
          if (s.kind === 'script') { const q = styleOf(s.id); return '脚本·' + ((q && q.name) || s.id); }
          return s.id;
        });
      }
    }
    if (!names || !names.length) return '';
    const order = [], cnt = {};
    names.forEach(function (x) { if (cnt[x] === undefined) { cnt[x] = 0; order.push(x); } cnt[x]++; });
    return ' 本桌对手：' + order.map(function (x) { return cnt[x] > 1 ? x + ' ×' + cnt[x] : x; }).join(' ‖ ');
  }

  /* 首屏提示的唯一拼法（12-07）：出招提示 + 「本桌对手是谁」。
   *   原来 194 与 800 两处各拼一遍文案，而**池档那条异步加载完成的路径会把开局刚写的对手名单覆盖掉**
   *   ⇒ 玩家在下拉里选池档时永远看不到"本桌对手"，只有选玩法档才看得到（12-07 实机截图抓到）。
   *   拼一次、两处调，就不存在"哪条路带名单"的分叉。 */
  function promptHint(info, nSeats) {
    const n = nSeats || (B.state && B.state.p && B.state.p.length) || (B.players || 2);
    return '请选择技能出招 —— ' + (n > 2 ? '全员' : '双方') + '同时出手，按优先级结算。' + oppRosterShort(info);
  }

  function noteOppChange(label) {
    const at = B.roundStarted ? (B.resolvePending ? B.state.round + 1 : B.state.round) : B.state.round + 1;
    B.oppMid = (B.oppMid || []).concat(['第 ' + at + ' 回合起改 ' + label]);
  }
  function rebaseOppChanges(entries, round) {
    return entries.map(function (entry) { return entry.replace(/^第 \d+ 回合起改 /, '第 ' + round + ' 回合起改 '); });
  }

  function aiInfo() {
    /* v1.6.6：一条阶梯、一种写法。原来这里是两分支（2 人看 `Champ.store`、多人看 `multiChampFrom`），
     * 因为页面有两条 AI 路；现在路只有一条，"用的是哪颗包"当场问 `champForCount()`（它才是判定处，这里只回显）。 */
    const tier = tierOf(B.diff);
    if (!tier) {
      const st = styleOf(B.diff);
      /* 混桌必须**逐席**说得出谁在打什么（用户 12-07：「在对局开始时标明」）——
         推导走 `Bots.mixTableStyleFor`（与决策同一份），这里只回显，不自己再算一次。 */
      if (st && st.id === 'st:mixtable' && B.state && Bots.mixTableStyleFor) {
        const MF = (B.state.p || []).slice(1).map(function (p, i) {
          const sid = Bots.mixTableStyleFor(B.state, i + 1);
          const q = styleOf(sid);
          return p.name + '=脚本·' + ((q && q.name) || sid || '未定');
        });
        return { source: '风格·脚本混桌（每席不同套路） 本桌=' + MF.join(' '), champ: false, mix: true, mixSeats: MF };
      }
      return { source: '风格·' + (st ? st.name : B.diff), champ: false };
    }
    if (tier.kind === 'style') {
      const st = styleOf(tier.style);
      return { source: '风格·' + (st ? st.name : tier.style) + '（' + tier.name + '）', champ: false, tier: tier.id };
    }
    const cf = champForCount(B.players || 2);
    /* 回显的 ε 必须是**这一桌实际注入的那一个**（`tierEpsAt`：2P 读 `eps2`、多人读 `tierEps` 斜坡），
     * 不是档位表里的字面 `eps` —— 2P 困难档字面 0.1 而实际 0。标签文案（`tierEpsLabel`）早就跟对了，这一格跟上。 */
    const effEps = Bots.tierEpsAt(tier, B.players || 2, (B.state && B.state.round) || 0);
    /* v2.0.9：2P 槽空、回退到手工载入的 3P 包时，标签跟着实际来源写成 3P（别让"2P 冠军(local·回退…)"自相矛盾）。 */
    const packLabel = ((B.players || 2) > 2 || (cf.from && String(cf.from).indexOf('回退') >= 0)) ? '3P' : '2P';
    /* v1.6.63（§E590）池生效时这里**必须说得出逐席是谁**（契约 §4：降级不许静默）。
     *   组成与 `champForSeat` 用的是同一个纯派生（同 slotSalt 同答案）⇒ 回显与实际决策不会分叉。 */
    if (tier.pool) {
      const plan = poolPlan(B.state, tier, B.players || 2);
      /* 与 `champForSeat` 同一判定（`v7BlockedOnPoolOff`）：6–8 人桌池不生效时对手是脚本，不是 v7 单包。 */
      if (v7BlockedOnPoolOff(plan, B.players || 2)) {
        return { source: fallbackNameFor(B.players || 2), champ: false, fallback: true, tier: tier.id,
          poolNote: plan.why || '池未生效' };
      }
      const d = plan.draw;
      if (plan.on && d && d.seats.length) {
        const S = POOL;
        const nm = '池';
        /* §E609 这一行必须说得出"本档实际从哪些带抽"：mix 生效时还写 `mid(0 枚)` 就是骗人，
         *   而走退路（这张表没拆带）时不写出来就是静默降级（契约 §4）。推导仍只有一份：`rosterFor`。 */
        const RD = (window.EpirusPoolDraw && window.EpirusPoolDraw.rosterFor) ? window.EpirusPoolDraw.rosterFor(S.members, tier) : null;
        const n = RD ? RD.members.length : S.members.filter(function (m) { return m.tier === tier.pool; }).length;
        const srcName = (RD && RD.bandW) ? (nm + '·两带混抽（' + n + ' 枚）') : (nm + '·' + tier.pool + '(' + n + ' 枚)');
        const loading = B.packsReady === false && !B.packLoadError;
        const shortLabels = d.seats.map(function (s) {
          if (s.kind === 'script') { const q = styleOf(s.id); return '脚本·' + (q ? q.name : s.id); }
          if (loading) return s.id + '(加载中)';
          if (!POOL.params[s.id]) return (B.players || 2) > V7_MAX_PLAYERS ? '脚本回退·多人强档' : '回退·内置单包';
          return s.id;
        });
        const missing = !loading && d.seats.some(function (s) { return s.kind !== 'script' && !POOL.params[s.id]; });
        const seatLabels = B.state.p.slice(1).map(function (p, i) {
          return p.name + '=' + (shortLabels[d.seats.length === 1 ? 0 : i] || '未抽到');
        });
        return {
          source: (loading ? '池·加载中…' : (missing ? '池降级·' : '') + srcName) + ' 本局=' + shortLabels.join('+') +
            (d.scriptSeats ? (' 掺脚本 ' + d.scriptSeats + ' 席') : '') +
            (d.bands ? ' 带比 ' + d.bands : '') +
            (d.mixNote ? ' ⚠' + d.mixNote : '') +
            (d.bandNote ? ' ⚠' + d.bandNote : '') +
            (d.capNote ? ' ⚠' + d.capNote : '') +
            (d.allSame && !plan.two ? ' ⚠' + aiSeatWord() + '全同:该档成员不足' : '') +
            (S.bad.length ? ' ⚠出局:' + S.bad.join(',') : '') +
            ' · ' + tier.name + tierEpsLabel(tier),
          champ: !missing, fallback: missing, from: missing ? 'pool-degraded' : 'pool', tier: tier.id, eps: effEps, epsK: tier.epsK, epsMode: tier.epsMode,
          ramp: !!tier.ramp, poolDraw: d, allSame: !!d.allSame, seatLabels: seatLabels, loading: loading
        };
      }
    }
    if (!cf.params) return { source: fallbackNameFor(B.players || 2), champ: false, fallback: true, tier: tier.id };
    const from = cf.from === 'local' ? '本机自训/导入'
      : cf.from === 'builtin' ? '内置'
      : (cf.from && String(cf.from).indexOf('local') === 0) ? '本机导入（3P 槽回退）'
      : String(cf.from);
    const poolOff = tier.pool
      ? (cf.from && String(cf.from).indexOf('local') === 0
        ? '（池未生效：本机导入优先 ⇒ ' + ((B.players || 2) > 2 ? aiSeatWord() + '用你这枚' : '对手用你这枚') + '）'
        : '（' + poolOffReason(tier, !((B.players || 2) > 2)) + '）') : '';
    /* 兜底单包是 **v7**（`v:7 / f:213 / 5689` 参数），现役池全是 `v:92 / S1o / obs6`（19681 参数）——
     * 落后一代，且它们的生成器 `tools/train-best.mjs` / `train-3p.mjs` 已退役、无法重烘。降级不许静默，这里说出来。 */
    const v7Note = (cf.from && String(cf.from).indexOf('builtin') === 0)
      ? '（内置 v7 兜底包：落后现役池一代，仅池失效时使用）' : '';
    return {
      source: packLabel + ' 冠军（' + from + '）· ' + tier.name + tierEpsLabel(tier) + poolOff + v7Note,
      champ: true, from: cf.from, tier: tier.id, eps: effEps, epsK: tier.epsK, epsMode: tier.epsMode, ramp: !!tier.ramp
    };
  }

  /* 目标启发：用训练器的 v2 口径（反锁 + 必杀优先 + 打领先者），避免互相抵消死循环 */
  function pickTargetFor(state, pid, key) {
    const T = window.EpirusTrainer;
    if (T && T.pickTargetN) return T.pickTargetN(state, pid, key);
    const def = R.byKey[key];
    if (!def || def.target === 'self') return null;
    const opps = S.opponentsOf(state, pid);
    if (!opps.length) return null;
    return opps[0];
  }

  /* 多人 AI：困难 = 3P 冠军（缺失则回退脚本自适应） */
  function chooseAIMulti(state, pid, legal) {
    /* ===== v1.5.30x · 页面侧调试旋钮：**在线对手模型 + 1-ply 重放搜索**（默认关）=====
     * 开法：控制台 `localStorage.setItem('epirus.beliefSearch','1')` ⇒ **下一手就生效**（不必重开一局）。
     * 为什么每次决策都重读一次 localStorage：这一档是给"实机对比手感"用的，不是发布特性 ⇒
     *   宁可多花微秒级的一次读，也不要"改了要刷新页面"那种会被误判成"没生效"的形状。
     * 关掉时 `evo.js` 里那条短路根本不进 ⇒ 现网行为逐字不变（凭据在门 D2xx 的三段式里，不是这句话里）。 */
    let bsOn = 0;
    try { bsOn = localStorage.getItem('epirus.beliefSearch') === '1' ? 1 : 0; } catch (e) { bsOn = 0; }
    if (Trainer.setBeliefSearch) Trainer.setBeliefSearch(bsOn);
    function finish(res) {
      const key = (typeof res === 'string') ? res : (res && res.key);
      const t1 = (res && typeof res === 'object' && res.target != null) ? res.target : pickTargetFor(state, pid, key);
      /* 第二目标听网络的（与 `js/train/evo.js` 那处同一裁定，用户 11-05）：
       * 此前这里无条件用"索引最小的存活对手"覆盖 `res.target2` ⇒ 冠军选不了第二枪打谁。
       * 只有网络没给、或给的已经不可用时才回退到旧兜底。 */
      let t2 = (res && typeof res === 'object') ? res.target2 : null;
      if (t2 != null && (t2 === t1 || t2 === pid || S.opponentsOf(state, pid).indexOf(t2) < 0)) t2 = null;
      if (t2 == null && (key === R.SK.DUAL_GUN || key === R.SK.MIRROR)) {
        const rest = S.opponentsOf(state, pid).filter(function (o) { return o !== t1; });
        t2 = rest.length ? rest[0] : null;
      }
      return { key: key, target: t1, target2: t2, bead: (res && typeof res === 'object' && (res.bead === 'elec' || res.bead === 'boom')) ? res.bead : null };
    }
    /* ===== v1.6.6：难度档由 `bots.js` 的 `DIFF_TIERS` 说话（用户指令 2「冠军作为底层但脚本探索概率很高」）=====
     * `kind:'style'` 的档（含最高一档"极限·猎队"）走脚本；`kind:'champ'` 的档 = **同一颗冠军包 + 一组探索剂量**。
     * 剂量 = (eps, epsK, epsMode, ramp) 四个值 ⇒ 它们**只在这一处**被消费，`tools/probe-diff-ladder.mjs` 量的也是这四个值。 */
    const tier = tierOf(B.diff);
    let scriptChooser = null;   /* §E600-B：这一档掺进来的脚本席登记在这里，交给函数尾**那一处**包装层调用 */
    if (tier && tier.kind === 'champ') {
      /* v1.6.63（§E590）：这里原来写 `champForCount(state.p.length)` ⇒ 四席拿到的是**同一枚**包。
       *   换成 `champForSeat(pid, state, tier)`（契约 §3.1：逐席各抽一枚、可重复、禁四席全同），
       *   下面那行剂量**一字没动** —— 难度与池是两根正交的轴（池决定桌上是谁，ε 决定他多昏手）。 */
      const cf = champForSeat(pid, state, tier);
      /* §E600-B：脚本席**不在这里出手**，只把脚本登记进 `scriptChooser` ⇒ 大雷那层包装在整个 `chooseAIMulti` 里
       *   只许有**一处**调用（门 D224⑫l 数的就是它），掺席既不会把"每几局看得见大雷"这条用途绕过去，
       *   也不会给页面留下第二份"包一层"的形状。落不下去就顺着原路走到函数尾那一处返回。 */
      if (cf.scriptPick) scriptChooser = cf.scriptPick;
      const c = cf.params;
      if (c) {
        B.aiFallback = false;
        const base = legal.filter(function (l) { return l.affordable; });
        const legalForAI = base.length ? base : [{ key: R.SK.JI, affordable: true }];
        /* ===== v1.5.139 → v1.5.141（两次用户实机裁定叠出来的这一行）=====
         * 浏览器冠军 = softmax(0.15) + **键级探索**（探索时只在网络打分前 K 的**不同技能键**里均匀选，
         * 键内取最优候选——目标仍由网络说了算）。机制在 evo.js `policyChooserN`；温度/eval 路径不动：
         * 训练与门禁调用 eps=0 ⇒ 读数逐字不变（全仓 eps>0 的只有这一行）。
         * v1.5.139：ε=0.25 全候选"昏手太多"（贴贴不引爆/天火空爆）⇒ 改 top5 键。对照（93 权重 · headless）：
         *   2 席长程镜像 ε=0 ⇒ 104 回合 0% 决胜；ε.25 全候选 ⇒ 56 回合/97% 但空爆 1.07/局；ε.4~.5 top5 ⇒ ~30 回合/100%。
         * v1.5.141（用户："这一版随机还可以，但**防御偏多**、**丢了集火和滚环**"）⇒ 降 ε 并加 `epsMode='soft'`
         *   （探索**不许**覆盖贪心选定的防御/聚能环，且探索集里不放防御键）。同包同装配 40 局/点（`tools/behavior-profile.mjs`）：
         *     ε.4 uniform：防御 26.4% · 攻击 23.2% · 环 0.0% · 集火 22.0% · 胜率 30% · 镜像破局 100%
         *     ε.4 soft   ：防御 22.8% · 攻击 23.9% · 环 0.2% · 集火 26.5% · 胜率 25% · 镜像破局 100%
         *   **ε.2 soft（现役）：防御 9.1% · 攻击 28.6% · 环 1.5% · 集火 34.1% · 胜率 33% · 镜像破局 100%**
         *     ε.2 uniform：防御 16.7% · 攻击 26.4% · 环 1.4% · 集火 26.7% · 胜率 35%（用户报的病它没治）
         *   代价如实记：昏手（被无效化的出手）3.0% ⇒ 6.2%，仍远低于 ε.25 全候选那代的 1.07 次/局空爆。
         * ===== v1.5.298（用户 09-29 上午裁定：随机性注入太早，第 1~3 回合逐步提升）=====
         * 病（用户实机 `results/G08-71/epirus-battle-15回合 (1).txt` 第 1 回合）：AI 摆【防御】，而那一回合
         *   **结构性地一无所挡** —— 所有攻击卡 ≥1 ジ，而第 1 回合人人 ep=0；架势又只活本回合
         *   （`resolve.js:guardOf` 读 `state.actions[pid]`，每回合 startTurn 清空）⇒ 不是"没挡到"，是**不可能挡到**，
         *   还净亏 1 ジ（防御与 ジ 同为 0 ジ 卡；实测第 2 回合开局 ep 0.00 ‖ 1.00）。
         * 归因（`tools/probe-round1-open.mjs`，两粒包 × 10000 局 × 逐座位，§E145）：
         *   ① **不是包**：ε=0 与近贪心两档的首手防御 **0.00%（0/40000 席）**；
         *   ② **不是温度**：只把第 1 回合温度压到 .001、ε 不动 ⇒ 与现役**逐字同局**（配对差 0.0000，n=3000）
         *      —— 首手 softmax 在 0.15 下已被 ジ 打满 ⇒ "斜坡温度"是白做的事，只坡 ε 就够；
         *   ③ **就是 ε**：现役档首手防御 14.91% ±0.18，且**剂量-反应吻合** —— 按 ε×(池内防御/池宽) 预测，
         *      epsK=5/3/2 三档预测 15.00/13.33/10.00%，实测 15.40/13.74/10.39%；仪器档直读第 1 回合
         *      "探索池 100% 含防御键、其中 79.9% 抽到了防御"。
         *   ⚠ 根因与边界记在 §E145：`evo.js` 里 `if (nonDef.length >= 2) pool = nonDef;` 是 v1.5.141 **有意留下**的
         *      退化分支（原注释"只有防御键可选时不过滤——否则退化成一个确定性的ジ"）。第 1 回合非防御可付卡只剩 ジ 一张
         *      ⇒ "探索不许凭空摆架势"整条失效。**它漏的不只第 1 回合**（现役包 · 3000 局 · 仪器直读）：
         *      ε 注入的防御占第 1 回合全部防御出手的 **100%**、第 3 回合的 **59%**、第 4+ 回合的 **75%**。
         *      改成 `>= 1` 能把**各回合**的凭空防御一次清干净（实测首手 0.00%、全局防御剖面回落到贪心基线；
         *      夺冠 92.47% ‖ 91.87% —— 两档是不同进程，这条**没做配对**，只当方向读），
         *      但那是 09-21 裁定的**逆改**，且长程镜像平均 24.6→31.3 回合、僵死局 0/300→2/300
         *      ⇒ 属"要不要推翻自己上一条裁定"的问题，留给用户裁；本次只兑现"第 1 回合不注入"。
         * 实测代价（同种子配对 n=10000 × 两粒包）：首手防御 −14.92pt [−15.27,−14.56]；对局长度 −0.24/−0.27 回合
         *   （**变短**）；"四席里有人夺冠" −1.00pt [−1.77,−0.23] ‖ −0.43pt [−1.23,+0.37] —— 两粒包符号不一致，
         *   这条尺量的是**四张同名包互相蚕食**（人人多 1 ジ ⇒ 内耗更快 ⇒ 异席的脚本替身更容易捡漏），不是包的强度，别当胜负读；
         *   长程镜像 300 局僵死 0/300（24.6→26.1 回合）⇒ 没有把 v1.5.139 请 ε 进来的那条用途堵回去。 */
        /* 剂量取值：`tier.ramp` 为真 ⇒ 走回合斜坡，**字面形状在 `js/train/bots.js` 的 `tierEps(tier, round)`**（这一行只调用它）；
         *   其余档 = 常数 ε。
         * ★ 为什么形状搬走了（10-12 晚）：原来斜坡的字面值 ui.js 与 `tools/probe-diff-ladder.mjs` **各抄一份**，
         *   下午那次"顶点 0.2→0.1"只改到了页面那份 ⇒ 量具在一种产品里不存在的剂量（第 2 回合 0.1 而不是 0.05）上出了 b5ceab1 的在册账。
         *   ⇒ 一份实现三处消费（页面 ‖ 阶梯尺 ‖ `eval-5p --eps-tier=` 出的头号尺 Hp）。D153 现在钉 `bots.js` 里那一份。
         *   `eps2`（2 人桌的常数剂量）仍在这里挑 —— "几个人才用它"是页面才知道的事。
         * ⚠ §E596（10-12 用户裁定「普通和困难调成 0.1，简单 0.2」）把这条斜坡的**顶点从 0.2 降到 0.1**：
         *   保住的是那条机制的形状 —— **第 1 回合仍然 ε=0**（§E145 的 14.91% 首手防御全部来自这个 0，改动就会把它放回来），
         *   改掉的只是"放开多少"：第 2 回合 0.05、第 3 回合起 0.1 ⇒ 默认档比 v1.5.298 以来**略强**（老手感的探索少了半档）。
         *   这是一次产品裁定，不是顺手改：D153 的钉法与 `D227`②c 的默认档元组都跟着重钉了。 */
        const epsForTier = Bots.tierEpsAt(tier, state.p.length, state.round);
        return finish(Trainer.pickChampion(state, pid, legalForAI, c, 0.15, epsForTier, tier.epsK, tier.epsMode));
      }
      if (!scriptChooser) B.aiFallback = true;                // 冠军缺失 → 显式回退，不静默（§E600-B：脚本席不算回退）
      /* v1.6.6 修的一处**自 v1.3.22 起就存在的死引用**：这一行历史上写的是 `DN.hard.pick(...)`，
       * 而 `const DN = Bots.DIFFICULTY_N` 在同一个提交（3462abf「对手风格即难度档」）里被删掉了 ⇒
       * 走进这条分支不是"回退"，是当场 `ReferenceError: DN is not defined`。
       * 触发条件不罕见：本机训练包损坏/版本不兼容 **且**内置包也解不开（我 10-04 把 2P bundle 的 meta 写成
       *   ASCII 引号那次正是这个形状 —— 页面 `EPIRUS_CHAMPION` 变 undefined，但因为没人点过这条分支所以没炸）。
       * 现在的回退按桌形选脚本（≥3 人用多人强档、2 人用自适应），与 `aiInfo()` 里那句标签同源（`fallbackNameFor`）。 */
      if (!scriptChooser) return finish(fallbackPickFor(state.p.length)(state, pid, legal));
      /* §E600-B：走到这里 = 这一席被抽成脚本席 ⇒ **不算回退**，也不在这里返回，顺着走到函数尾那一处包装层调用。 */
    }
    B.aiFallback = false;
    const st = styleOf(tier ? tier.style : B.diff) || styleOf(B.diff);
    /* v1.6.3（用户 10-03 夜裁定：「接到风格 bot 席，默认难度也看得见」）：这一行以前直接把脚本席交给 `st.pick`
     *   ⇒ 大雷那一档只路过冠军的 chooser（`pickChampion` 内部），而多人**默认难度是「读招反制」**（`syncDiffOptions`），
     *   实测五个具名难度各 40 局 = **0 张 / 200 局**（§E281）：用户要的"每四五局看得见"在默认玩法里一次都没发生。
     * ⇒ 现在用 `EpirusTrainer.wrapBigTPush` 包一层：**散列、目标、"打不出来就原样返回"全在那一份实现里**（这里不抄第二份），
     *   所以页面这一档和考卷/门禁量的是同一段代码；`BIGT_PUSH = 0` 时这层是纯透传（门 D224⑫c 钉）。
     * ⚠ v1.6.6 的形状变化：2 人桌现在**也**走这一行（页面只剩这一条 AI 路，见上面"doPick 已删除"那段）
     *   ⇒ 旧说法"2 人那条路不许包"（D224⑫h）已随之改写：钩子在同一处，但**2 人桌上这扇窗基本开不了**
     *   （要攒满 5 珠，而 1v1 里双方互相打，实测密度由 `probe-diff-ladder` 一并印出，不是"接了就一定看得见"）。 */
    return finish(Trainer.wrapBigTPush(scriptChooser || (st ? st.pick : Bots.pickBalanced))(state, pid, legal));
  }

  /* 局内 AI 思维简报观测包装：不改 chooseAIMulti 决策/随机流，仅在浏览器决策时捕获网络 Top-K 概率与探索标记。 */
  function seatThoughtPack(state, pid) {
    const tier = tierOf(B.diff);
    if (tier && tier.kind === 'champ') {
      const cf = champForSeat(pid, state, tier);
      if (cf.seatId) return cf.seatId;
      if (cf.scriptName) return cf.scriptName;
      if (cf.from && String(cf.from).indexOf('local') === 0) return '本机冠军';
      if (cf.from && String(cf.from).indexOf('builtin') === 0) return '内置v7';
      return fallbackNameFor(state.p.length);
    }
    const st = styleOf(tier ? tier.style : B.diff) || styleOf(B.diff);
    if (st && st.id === 'mixtable' && Bots.mixSeatFor) {
      const ms = Bots.mixSeatFor(state, pid);
      if (ms) return '脚本·' + ms.name;
    }
    return st ? ('脚本·' + st.name) : '脚本';
  }
  function chooseAIWithTrace(preState, pid, legal, outList) {
    let captured = null;
    if (Trainer && typeof Trainer.setTraceHook === 'function') {
      Trainer.setTraceHook(function (tr) { captured = tr; });
    }
    let pick;
    try {
      pick = chooseAIMulti(preState, pid, legal);
    } finally {
      if (Trainer && typeof Trainer.setTraceHook === 'function') Trainer.setTraceHook(null);
    }
    if (Array.isArray(outList) && preState && preState.p && preState.p[pid]) {
      const p = preState.p[pid];
      outList.push({
        pid: pid,
        name: p.name,
        pack: seatThoughtPack(preState, pid),
        kind: captured ? 'nn' : 'script',
        mode: captured ? captured.mode : 'script',
        picked: pick ? { key: pick.key, target: pick.target == null ? null : pick.target, target2: pick.target2 == null ? null : pick.target2, bead: pick.bead || null } : null,
        greedy: captured ? captured.greedy : null,
        top: captured ? captured.top : [],
        ctx: {
          ep: p.ep || 0,
          hp: p.hp || 0,
          hasBead: !!(p.elec || p.boom),
          tauntedBy: (p.tauntActive && Array.isArray(p.tauntBy)) ? p.tauntBy.slice() : []
        }
      });
    }
    return pick;
  }

  /* ===== v1.5.21：回合行与 transcript 的**单一真源** =====
   * 用户实测报的三个 bug 都在这两个函数上：
   *  ① 死掉的玩家仍在回合列表里出【ジ】（本回合没出手 + 已死 ⇒ 应显示【已淘汰】）；
   *  ② 人类死后自动观战那段（autoRunRest）**从不追加 transcript** ⇒ "导出对局记录"只到玩家死前；
   *  ③ 同处只写了"第 N 回合（观战）"，不显示任何人用了什么技能。
   * 解法：把"拼回合行"和"追加 transcript"抽到这里，正常回合与观战回合共用 ⇒ 不可能只改一处。 */
  function roundLineParts() {
    const N = B.state.p.length;
    const parts = [];
    for (let pid = 0; pid < N; pid++) {
      const p = B.state.p[pid];
      const a = B.state.actions[pid];
      /* 本回合没出手 + 已死 ⇒ 已淘汰。⚠️ 本回合刚死但出过手的人仍要显示他用了什么。 */
      if (!(a && a.key) && p.hp <= 0) { parts.push(p.name + '=【已淘汰】'); continue; }
      const tg = (a && a.target != null && a.target !== pid) ? '→' + B.state.p[a.target].name : '';
      /* v2.0.9：双枪/镜面的第二目标也要进回合行与导出（此前只显示 target 1，复盘与实际出招不符）。 */
      const tg2 = (a && a.target2 != null && a.target2 !== pid && a.target2 !== a.target) ? '、' + B.state.p[a.target2].name : '';
      const mk = (!a || a.outcome === 'ok')
        ? ((a && a.voided) ? (a.voidReason === '相抵' ? '（相抵）' : '（无效）') : '')
        : (a.outcome === 'insufficient' ? '（ジ不足·未发动）' : a.outcome === 'banned' ? '（禁用无效）' : '（无效）');
      if (a && a.reason === '已淘汰（无法行动）') {
        parts.push(p.name + '=【已淘汰】');
      } else {
        parts.push(p.name + '=【' + skillName(a ? a.key : R.SK.JI) + tg + tg2 + '】' + mk);
      }
    }
    return parts;
  }
  function pushTranscript(parts, events, thoughts) {
    const ordered = (typeof orderEventsForDisplay === 'function') ? orderEventsForDisplay(events) : events;
    const styledLines = ordered.map(function (e) {
      const t = evText(e, ordered);
      return t && t.html != null ? { cls: t.cls || 'ev', html: String(t.html) } : null;
    }).filter(Boolean);
    const lines = styledLines.map(function (t) {
      return t.html.replace(/<[^>]+>/g, '');
    }).filter(Boolean);
    B.transcript.push({
      round: B.state.round, line: parts.join('  '),
      human: parts[0], ai: parts.slice(1).join(' '), lines: lines, styledLines: styledLines,
      parts: parts.slice(), events: events.slice(),
      thoughts: Array.isArray(thoughts) ? thoughts.slice() : null
    });
  }

  /* 人类玩家被淘汰后：AI 自行打完剩余回合（观战，异步分帧避免阻塞主线程） */
  function autoRunRest() {
    if (B.watchTimer != null) { clearTimeout(B.watchTimer); B.watchTimer = null; }
    const watchState = B.state, watchTranscript = B.transcript;
    let guard = 0;
    function stepWatch() {
      B.watchTimer = null;
      if (B.state !== watchState || B.transcript !== watchTranscript) return;
      if (B.state.over || B.state.p[0].hp > 0 || guard++ >= 200) {
        B.evCursor = B.state.events.length;
        B.locked = false;
        B.roundStarted = false;
        B.roundEvStart = null;
        renderSide(0); renderSide(1);
        syncUndoBtn();
        if (B.state.over) finish();
        return;
      }
      const idx0 = B.state.events.length;
      X.startTurn(B.state);
      if (B.state.over) {
        B.evCursor = B.state.events.length;
        B.locked = false;
        B.roundStarted = false;
        B.roundEvStart = null;
        renderSide(0); renderSide(1);
        syncUndoBtn();
        finish();
        return;
      }
      /* v1.8.45（11-06 夜 · 用户点名）：回魂复活（R48）在 startTurn 里把玩家拉回来（hp=1、无限能量）。
       * 复活回合把出招权交还玩家。 */
      if (B.state.p[0].hp > 0) {
        const evs = B.state.events;
        if (B.evCursor < evs.length) logEvents(evs.slice(B.evCursor));
        B.evCursor = evs.length;
        B.roundStarted = true;
        B.roundEvStart = idx0;
        B.roundStartSnapshot = null;
        B.roundStartRngState = null;
        B.roundStartBotMem = null;
        B.roundStartOppMid = null;
        B.locked = false;
        buildSkillGrid(); decorateSkillGrid(); renderSide(0); renderSide(1);
        syncUndoBtn();
        hint('回魂复活（R48）—— 本回合由你出招（无限能量，回合结束即消散）。');
        return;
      }
      const preState = S.cloneState(B.state);
      const N = B.state.p.length;
      const picks = [];
      const roundThoughts = [];
      for (let pid = 1; pid < N; pid++) {
        picks.push(preState.p[pid].hp > 0 ? chooseAIWithTrace(preState, pid, Play.legalActions(preState, pid), roundThoughts) : null);
      }
      for (let pid = 1; pid < N; pid++) {
        if (!picks[pid - 1]) continue;
        const b = B.state.p[pid];
        S.attemptAction(B.state, pid, picks[pid - 1].key, { bead: BeadChoice.of(b, picks[pid - 1].bead), target: picks[pid - 1].target, target2: picks[pid - 1].target2 });
      }
      X.resolveActions(B.state);
      X.endTurn(B.state);
      const parts = roundLineParts();
      const roundEvents = B.state.events.slice(idx0);
      addLog('div', 'rnd', '第 ' + B.state.round + ' 回合（观战）：' + parts.join('  '));
      logEvents(roundEvents);
      pushTranscript(parts, roundEvents, roundThoughts);
      appendLogThoughts(roundThoughts, B.state.over, B.transcript.length - 1);
      if (window.EpirusReplay && B.replayFrames) {
        const lastTr = B.transcript[B.transcript.length - 1];
        const rf = window.EpirusReplay.captureFrame(B.state, parts, lastTr ? lastTr.styledLines : [], roundEvents, roundThoughts);
        if (rf) B.replayFrames.push(rf);
      }
      renderLogSummary(B.state.round, parts, roundEvents, roundThoughts);
      renderSide(0); renderSide(1);
      persistBattle();
      B.watchTimer = setTimeout(stepWatch, 16);
    }
    stepWatch();
  }

  /* 双枪射手：第二个目标 */
  function pickSecondTarget(key, bead, t1) {
    const viewSt = previewRoundState(B.state);
    const opps = S.opponentsOf(viewSt, 0).filter(function (o) { return o !== t1; });
    const title = key === R.SK.MIRROR ? '选择输出对象（目标 2/2）' : '选择目标 2/2';
    if (!opps.length) return doPickMulti(key, bead, t1, null);
    /* v1.8.45（11-06 夜 · 用户点名）：第二段弹窗此前**没有取消项、也没设 `B.picking`**
     * ⇒ Esc 与点遮罩全部失效（它们的取消都以 `B.picking` 非空为前提），玩家被迫在剩余对手里硬选一个
     * —— 与第一步弹窗"可取消"的既有契约矛盾（实测 3 人局双枪复现）。补齐：设 picking + 取消项。
     * 取消语义与第一步一致：整手放弃（两段一起作废），回到出招前。 */
    B.picking = { key: key, bead: bead };
    const opts2 = opps.map(function (o) {
      return {
        label: '👉 ' + viewSt.p[o].name + '（HP ' + viewSt.p[o].hp + '）',
        fn: function () { B.picking = null; closeModal(); doPickMulti(key, bead, t1, o); }
      };
    });
    opts2.push({ label: '↩ 取消', fn: function () { cancelPick(); } });
    openModal('<h3>' + title + '：' + R.byKey[key].name + '</h3>', opts2);
    hint('请为【' + R.byKey[key].name + '】选择' + (key === R.SK.MIRROR ? '输出对象' : '目标 2') + '（Esc 或「取消」可放弃整手）。');
  }

  /* v2.0.9：结算路径的兜底 —— 旧实现里任一异常（解包/选择/结算）都会把 B.locked 留在 true，
   * 之后每次点击只回"本回合正在结算…"，只能刷新页面。现在统一解锁并给一个可操作出口。 */
  function battleFatal(err) {
    B.resolvePending = false;
    B.locked = false;
    const msg = (err && err.message) ? err.message : String(err);
    try { addLog('div', 'ev dim', '⚠ 结算异常：' + esc(msg)); } catch (e) { /* ignore */ }
    try {
      openOverlay('<h2 style="color:var(--red)">结算异常</h2><p>' + esc(msg) +
        '</p><p style="color:var(--dim);font-size:13px">本局状态可能已不完整，建议开新对局。</p>',
        [{ label: '开新对局', fn: newGame }]);
    } catch (e) { toast('结算异常：' + msg); }
  }

  function doPickMulti(key, bead, target, target2) {
    if (B.locked || B.state.over) return;
    if (B.packsReady === false) { hint('冠军包加载中，请稍候…'); return; }
    const def = R.byKey[key];
    if (target === undefined) {
      const viewSt = previewRoundState(B.state);
      const opps = S.opponentsOf(viewSt, 0);
      if (def && def.target !== 'self' && opps.length > 1) {
        const need2 = key === R.SK.DUAL_GUN || key === R.SK.MIRROR;
        const title = key === R.SK.MIRROR ? '选择复制对象（目标 1/2）' : '选择目标' + (need2 ? ' 1/2' : '');
        B.picking = { key: key, bead: bead };
        const opts = opps.map(function (o) {
          return {
            label: '👉 ' + viewSt.p[o].name + '（HP ' + viewSt.p[o].hp + '）',
            fn: function () {
              B.picking = null;
              closeModal();
              if (need2) return pickSecondTarget(key, bead, o);
              doPickMulti(key, bead, o, null);
            }
          };
        });
        opts.push({ label: '↩ 取消', fn: function () { cancelPick(); } });
        openModal('<h3>' + title + '：' + def.name + '</h3>', opts);
        hint('请为【' + def.name + '】选择目标（Esc 或「取消」可放弃）。');
        return;
      }
      target = opps.length ? opps[0] : null;
    }
    B.locked = true;
    syncUndoBtn();
    const roundEvIdx0 = (B.roundStarted && B.roundEvStart != null) ? B.roundEvStart : B.state.events.length;
    if (!B.roundStarted) {
      B.roundStartSnapshot = S.cloneState(B.state);
      B.roundStartRngState = (B.state && B.state.rng && B.state.rng.next && typeof B.state.rng.next.getState === 'function')
        ? B.state.rng.next.getState() : null;
      B.roundStartBotMem = (Bots.snapshotBotMem && typeof Bots.snapshotBotMem === 'function') ? Bots.snapshotBotMem() : null;
      B.roundStartOppMid = B.oppMid ? B.oppMid.slice() : null;
    }
    ensureRound();
    if (B.state.over) { B.locked = false; syncUndoBtn(); return; }
    const postStartIdx = B.state.events.length;
    const preState = S.cloneState(B.state);
    const N = B.state.p.length;
    const picks = [];
    const roundThoughts = [];
    try {
      for (let pid = 1; pid < N; pid++) {
        picks.push(preState.p[pid].hp > 0 ? chooseAIWithTrace(preState, pid, Play.legalActions(preState, pid), roundThoughts) : null);
      }
      if (B.state.p[0] && B.state.p[0].hp > 0) {
        S.attemptAction(B.state, 0, key, { bead: bead, target: target, target2: target2 });
      }
    } catch (err) { battleFatal(err); return; }
    if (B.state.p[0] && B.state.p[0].hp > 0) {
      hint('你选择了【' + skillName(key) + (target != null ? ' → ' + B.state.p[target].name + (target2 != null ? '、' + B.state.p[target2].name : '') : '') + '】，对手思考中…');
    } else {
      hint('你在回合开始时被淘汰，正在推进本回合…');
    }
    /* v1.8.45（11-06 夜 · 用户实测复现）：结算在 160~280ms 的 setTimeout 里补交 AI 出招并 resolve。
     * 这个窗口内点「新对局」/换人数/换血量 ⇒ newGame 换掉 `B.state` 与 `B.transcript`，
     * 旧闭包会把**旧局算好的 AI 出招打到新局上**（实测：新局日志出现"第 0 回合"伪记录、AI 白得收入，
     * 此后悔棋栈错位；新局人数更少时还会对越界 pid 抛 TypeError）。
     * 修：闭包捕获**本局的身份**（state 与 transcript 的对象引用），结算时对不上 ⇒ 整体作废（新局自会渲染自己）。 */
    const myState = B.state, myTranscript = B.transcript;
    /* v1.8.45（11-06 夜）：结算窗口旗标——AI 本回合的出招已在上面按**旧档**算死 ⇒ 换档若发生在这个
     * 窗口内，新档实际从下一回合才生效，导出记录的"第 N 回合起改"要按 N+1 记（旧实现差一）。
     * 回魂交回（A2）那种 roundStarted=true 但**还没算** AI 的场合则按当回合记。 */
    B.resolvePending = true;
    setTimeout(function () {
      if (B.state !== myState || B.transcript !== myTranscript) return;   // 已换局 ⇒ 本份结算作废
      try {
        B.resolvePending = false;
        for (let pid = 1; pid < N; pid++) {
          if (!picks[pid - 1]) continue;
          const b = B.state.p[pid];
          S.attemptAction(B.state, pid, picks[pid - 1].key, { bead: BeadChoice.of(b, picks[pid - 1].bead), target: picks[pid - 1].target, target2: picks[pid - 1].target2 });
        }
        X.resolveActions(B.state);
        X.endTurn(B.state);
        const postEvents = B.state.events.slice(postStartIdx);
        const allEvents = B.state.events.slice(roundEvIdx0);
        const parts = roundLineParts();
        addLog('div', 'rnd', '第 ' + B.state.round + ' 回合：' + parts.join('  '));
        logEvents(postEvents);
        pushTranscript(parts, allEvents, roundThoughts);
        appendLogThoughts(roundThoughts, B.state.over, B.transcript.length - 1);
        if (window.EpirusReplay && B.replayFrames) {
          const lastTr = B.transcript[B.transcript.length - 1];
          const rf = window.EpirusReplay.captureFrame(B.state, parts, lastTr ? lastTr.styledLines : [], allEvents, roundThoughts);
          if (rf) B.replayFrames.push(rf);
        }
        renderLogSummary(B.state.round, parts, allEvents, roundThoughts);
        persistBattle();
        B.evCursor = B.state.events.length;
        buildSkillGrid(); decorateSkillGrid(); renderSide(0); renderSide(1);
        triggerRoundFx(allEvents);
        if (window.EpirusSfx) window.EpirusSfx.playRoundEvents(allEvents);
        B.locked = false;
        B.roundStarted = false;
        B.roundEvStart = null;
        syncUndoBtn();
        flushPendingDiff();
        if (B.state !== myState || B.transcript !== myTranscript) return;
        if (B.state.over) { finish(); return; }
        if (B.state.p[0].hp <= 0) {
          hint('你已被淘汰，自动观战至结束…');
          if (B.packsReady === false) {
            const watchState = B.state, watchTranscript = B.transcript;
            B.packsLoad.then(function () {
              if (B.state === watchState && B.transcript === watchTranscript && !B.state.over && B.state.p[0].hp <= 0) autoRunRest();
            });
          } else autoRunRest();
          return;
        }
        hint(diesAtNextStart(B.state) ? NIGHTMARE_HINT
          : ('第 ' + (B.state.round + 1) + ' 回合准备 —— 请出招（出招前可“悔一步”）。'));
      } catch (err) {
        battleFatal(err);
      }
    }, 160 + Math.random() * 120);
  }

  /* 测试钩子（tools/np-probe.mjs 用）：只暴露对象引用，不改变游戏逻辑
   * v1.6.5：加 `modeFor` ⇒ smoke 可以**在真页面里**把 12 种（人数 × 血量）组合全过一遍，
   * 断言"映射的像恰好 = R.MODES 的全部 key"（这是行为断言，不是扫文本 —— 静态钉会被重构架空，本仓记过账）。 */
  if (typeof window !== 'undefined') window.EpirusUI = { B: B, newGame: newGame, aiInfo: aiInfo, seatOppLabel: seatOppLabel, battleText: buildBattleText, showRecap: showRecap, modeFor: modeFor, tierOf: tierOf, champForCount: champForCount, refresh: function () { buildSkillGrid(); decorateSkillGrid(); renderSide(0); renderSide(1); } };

  /* v1.6.6：`chooseAI`（2 人专用那条 AI 路）已删除 —— 难度阶梯现在全人数共用一条路（`chooseAIMulti` + `DIFF_TIERS`）。
   * 它原来的三档（简单 = 60% 随机 + 中等、中等 = `pickBalanced`、困难 = 2P 冠军 ε=0）由阶梯接住：
   *   2 人桌上"困难"≈ 新的"困难·冠军"档（同一颗 2P 包、同样 ε=0），"中等"≈"普通/入门"之间，"简单"≈"简单·陪练"。
   * 按用户裁定「原本的简单普通就不能用了」，旧档名不再保留。 */

  /* 悔一步：回到本回合出招前快照 */
  function syncUndoBtn() {
    const btn = $('btn-undo');
    if (!btn) return;
    const canUndo = !B.locked && B.state && !B.state.over && !B.undoUsed && !!B.roundStartSnapshot && B.transcript.length > 0;
    btn.classList.toggle('is-dim', !canUndo);
  }
  function rebuildLog() {
    const lb = $('logbox'); lb.innerHTML = '';
    /* 开局首行（对手/难度/种子）不在 transcript 里 —— 旧实现悔一步后只重建回合，
     * 这行被永久抹掉（真机实测 194B → 14B，只剩悔棋提示）。现在先补回首行。 */
    if (B.headLine) addLog('div', 'rnd', esc(B.headLine));
    addLog('div', 'rnd', '（悔一步）回到上一回合开始前');
    for (let ri = 0; ri < B.transcript.length; ri++) {
      const r = B.transcript[ri];
      addLog('div', 'rnd', '第 ' + r.round + ' 回合：' + (r.line ? r.line : '你=【' + r.human + '】 电脑=【' + r.ai + '】'));
      if (r.styledLines && r.styledLines.length) {
        for (const sl of r.styledLines) addLog('div', sl.cls || 'ev', sl.html);
      } else {
        for (const l of r.lines) addLog('div', 'ev', esc(l));
      }
      if (r.thoughts && r.thoughts.length) appendLogThoughts(r.thoughts, !!(B.state && B.state.over), ri);
    }
    const last = B.transcript[B.transcript.length - 1];
    renderLogSummary(last ? last.round : 0, last ? last.parts : null,
      last ? last.events : '已悔一步：回到上一回合开始前', last ? last.thoughts : null);
  }

  function undo() {
    if (B.locked) { hint('结算中不能悔一步'); return; }
    if (B.state.over) { hint('对局已结束，请点“再来一局”'); return; }
    if (B.undoUsed) { hint('本局已用过“悔一步”，为避免“看答案重答”不再允许'); return; }
    if (!B.roundStartSnapshot || !B.transcript.length) {
      hint('暂无可悔的一步（至少完成一回合后才能“悔一步”）'); return;
    }
    B.undoUsed = true;
    B.state = S.cloneState(B.roundStartSnapshot);
    if (B.roundStartRngState != null && B.state && B.state.rng && B.state.rng.next && typeof B.state.rng.next.setState === 'function') {
      B.state.rng.next.setState(B.roundStartRngState);
    }
    if (B.roundStartBotMem && Bots.restoreBotMem && typeof Bots.restoreBotMem === 'function') Bots.restoreBotMem(B.roundStartBotMem);
    const baseOppMid = B.roundStartOppMid || [];
    const keptOppMid = (B.oppMid || []).slice(baseOppMid.length);
    B.oppMid = (baseOppMid.length || keptOppMid.length)
      ? baseOppMid.concat(rebaseOppChanges(keptOppMid, B.state.round + 1)) : null;
    B.roundStarted = false;
    B.roundEvStart = null;
    B.transcript.pop();
    if (B.replayFrames && B.replayFrames.length > 1) B.replayFrames.pop();
    B.evCursor = B.state.events.length;
    B.aiHistory = [];
    if (B.transcript.length) persistBattle();
    else {
      /* 悔到第 0 回合：本局没有内容可存 ⇒ 还原「开新局之前」的那一份（newGame 在换局时留在 B.prevBattle），
       * 而不是删掉存档。旧实现是 removeItem：把上一局记录一起清了。 */
      try {
        if (B.prevBattle) localStorage.setItem('epirus.lastBattle', B.prevBattle);
        else localStorage.removeItem('epirus.lastBattle');
      } catch (e) { /* ignore */ }
    }
    rebuildLog();
    buildSkillGrid(); decorateSkillGrid(); renderSide(0); renderSide(1);
    syncUndoBtn();
    hint(diesAtNextStart(B.state) ? NIGHTMARE_HINT : '已悔一步：回到上一回合开始前，请重新出招。');
  }

  function finish() {
    refreshDisplayedThoughts(true);
    persistBattle();
    buildSkillGrid(); decorateSkillGrid(); renderSide(0); renderSide(1);
    syncUndoBtn();
    const w = B.state.winner;
    if (window.EpirusSfx) window.EpirusSfx.play(w === 0 ? 'win' : 'lose');
    let careerLine = '';
    if (window.EpirusReplay && window.EpirusReplay.recordCareer) {
      window.EpirusReplay.recordCareer(B.diff, w);
      careerLine = window.EpirusReplay.careerSummary();
    }
    /* v1.8.45（11-06 夜）：`cls` 原来算了从没用（死代码），内联判的是 `w === 'red'`
     *（w 取值只有 0/'draw'/席位号 ⇒ 恒 false）⇒ AI 获胜/平局全显示金色。改为按同一 cls 渲染。 */
    let title, cls = 'gold';
    if (w === 0) { title = '🎉 你赢了！'; cls = 'green'; }
    else if (w === 'draw') { title = '🤝 平局'; cls = 'gold'; }
    else { title = '💀 ' + (B.state.p[w] ? B.state.p[w].name : '电脑') + ' 获胜'; cls = 'red'; }
    const lines = ['共进行 ' + B.state.round + ' 回合'];
    /* 负 HP 如实导出（击杀溢出不是 0 血；心形血条受图标限制仍按 0 显示） */
    for (const pp of B.state.p) lines.push(pp.name + ' HP ' + pp.hp);
    openOverlay('<h2 style="color:var(--' + cls + ')">' + title + '</h2>' +
      '<p>' + lines.join(' · ') + '</p>' +
      (careerLine ? '<p style="color:var(--dim);font-size:12px">' + esc(careerLine) + '</p>' : ''),
      [{ label: '📜 查看本局复盘', fn: showRecap }, { label: '再来一局', fn: newGame }]);
  }

  /* 本局复盘：优先打开逐回合棋盘复盘器，否则回退文本复盘 */
  function showRecap() {
    if (window.EpirusReplay && B.replayFrames && B.replayFrames.length) {
      window.EpirusReplay.open({
        frames: B.replayFrames,
        state: B.state,
        modeName: MODE_NM[B.modeKey] || B.modeKey,
        diffLabel: B.diffLabel || diffName(B.diff),
        matchSeed: B.matchSeed,
        showThoughts: !!B.showThoughts,
        onExport: exportLog,
        onNewGame: newGame,
        onClose: closeOverlay
      });
      return;
    }
    const rows = [];
    for (const r of B.transcript) {
      rows.push('<div class="rnd">第 ' + r.round + ' 回合：' + esc(r.line || ('你=【' + r.human + '】 电脑=【' + r.ai + '】')) + '</div>');
      for (const l of r.lines) rows.push('<div class="ev">' + esc(l) + '</div>');
    }
    openOverlay('<h2>📜 本局复盘（共 ' + B.state.round + ' 回合）</h2>' +
      '<div style="max-height:54vh;overflow:auto;text-align:left;font-size:12px;line-height:1.5;background:#141a2e;border-radius:8px;padding:8px 10px">' +
      (rows.join('') || '<div>暂无记录</div>') + '</div>',
      [{ label: '导出记录', fn: exportLog }, { label: '关闭', fn: closeOverlay }, { label: '再来一局', fn: newGame }]);
  }
  /* 上局记录：从 localStorage 读（即使已点过“再来一局”也还在） */
  function showLastBattle() {
    let txt = '';
    try { txt = localStorage.getItem('epirus.lastBattle') || ''; } catch (e) { txt = ''; }
    if (!txt) { hint('暂无上局记录'); return; }
    openOverlay('<h2>📄 上局记录</h2>' +
      '<div style="max-height:54vh;overflow:auto;text-align:left;font-size:12px;line-height:1.5;white-space:pre-wrap;background:#141a2e;border-radius:8px;padding:8px 10px">' +
      esc(txt) + '</div>',
      [{ label: '关闭', fn: closeOverlay }]);
  }

  /* 导出当前对局记录（纯文本，用于复查；同时存 localStorage） */
  /* 组装对局记录纯文本（导出 / 自动保存共用） */
  function buildBattleText() {
    /* §E667（用户要求加"本次的对手"）：这四格是**开局/换档当场**存下的历史，不是此刻重推的读数
     *   —— 换难度不换局，重推会把已经打完的回合说成"此刻这一档"。`难度=` 一并改成开局快照，
     *   否则它会与 `对手=` 不同档（前者活读、后者快照 ⇒ 同一张头部自相矛盾）。
     *   旧记录（改代码前存在 localStorage 里的那些局）没有这几格 ⇒ 明写"未登记"，不许留成空格看起来像"对手不明"。 */
    let txt = 'Epirus 拍手游戏 对局记录\n模式=' + MODE_NM[B.modeKey] + '  难度=' + (B.diffLabel || diffName(B.diff)) + '\n';
    txt += '对手=' + (B.oppSeats || B.oppInfo || '（本局未登记，看不到是谁在打）') + '\n';
    /* 种子（用户 11-05 要求）：登记"这一局的随机性从哪来"。它驱动判定（八卦阵/金刚盾/爆头）、
     * 冠军池的逐席抽签盐与本局 AI 的 ε 探索 ⇒ 同引擎 + 同池 + 同难度档 + 同种子 ⇒ 电脑那几手可逐手复现；
     * 人类那一手按下面正文里的记录走，不参与种子。没有这格的旧记录（localStorage 里那些）读不到种子。 */
    txt += '种子=' + (B.matchSeed != null ? B.matchSeed : '（本局未登记种子）') + '\n';
    if (B.oppInfo && B.oppSeats && B.oppInfo !== B.oppSeats) txt += '对手AI=' + B.oppInfo + '\n';
    if (B.oppMid && B.oppMid.length) txt += '中途换档=' + B.oppMid.join(' ‖ ') + '\n';
    txt += '\n';
    for (const r of B.transcript) {
      txt += '第 ' + r.round + ' 回合：' + (r.line ? r.line : '你=【' + r.human + '】 电脑=【' + r.ai + '】') + '\n';
      for (const l of r.lines) txt += '   - ' + l + '\n';
    }
    /* `winner` 在局没打完时是 null，而这段文本是**每回合自动保存**的（`persistBattle`）
     * ⇒ 旧写法把 null 一路落到最后那个分支，于是每一局的中间快照都写着"结果：平局"
     *   （用户读真机栏 / 导出件时看到的就是它）。现在只有真打完才报结果。 */
    const w = B.state.winner;
    txt += B.state.over
      ? '\n结果：' + (w === 0 ? '你赢了' : w === 'draw' ? '平局' : (B.state.p[w] ? B.state.p[w].name + ' 获胜' : '平局')) + '（共 ' + B.state.round + ' 回合）\n'
      : '\n结果：进行中（打到第 ' + B.state.round + ' 回合，还没分胜负）\n';
    return txt;
  }
  // 每回合自动保存到 localStorage（对局结束也不清空，便于复查/调试）
  function persistBattle() {
    if (!B.transcript.length) return;
    try { localStorage.setItem('epirus.lastBattle', buildBattleText()); } catch (e) { /* ignore */ }
  }
  function exportLog() {
    if (!B.transcript.length) { hint('还没有对局记录可导出'); return; }
    persistBattle();
    const blob = new Blob([buildBattleText()], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'epirus-battle-' + B.state.round + '回合.txt';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  /* ---------- 事件文案 ---------- */
  function nm(pid) { return (B.state && B.state.p[pid]) ? B.state.p[pid].name : (NAME[pid] || pid); }
  /* ===== v1.5.253（用户报：**大雷连带被挡下之后 UI 仍显示造成伤害**） / v2.1.42 取消连带转向 =====
   * 根因：`bigTChain` 事件在 `js/core/resolve.js` 里是**无条件发出**的（发完才可能 `continue` 被避雷针挡住、
   *   或在 `deliverDamage` 内被自守防御挡住）⇒ **它自己不含"有没有真打中"的信息**，而 UI 原来把这条**硬编码**成
   *   "受 2 点电伤" ⇒ 于是"被挡下"被渲染成了"造成了伤害"。**结算本身是对的，错的只有文案。**
   * 真相在同回合的 `damage` 事件里（`reason === '真正的落雷·连带'`、`to === e.to`）⇒ 从本段内反推：
   *   · 有 `to === e.to` 的连带伤害 ⇒ 真打中（并按事件里的 `amt` 印数，不再写死 2）
   *   · 本段没有 `to === e.to` 的连带伤害 ⇒ **完全挡住**，不许说"造成了伤害"
   * （只看从当前 `bigTChain` 到下一条 `bigTChain` 之间的事件段，防止同回合其他连带候选的事件串台。） */
  const BIGT_CHAIN_REASON = '真正的落雷·连带';
  function bigTChainText(e, roundEvents) {
    const tag = (e.kind === 'attack' ? '（其攻击被无效）' : '（被目标攻击）');
    const list = roundEvents || [];
    const here = list.indexOf(e);
    let seg = here < 0 ? list : list.slice(here + 1);
    for (let k = 0; k < seg.length; k++) if (seg[k] && seg[k].type === 'bigTChain') { seg = seg.slice(0, k); break; }
    const mine = seg.filter(function (x) {
      return x && x.type === 'damage' && x.reason === BIGT_CHAIN_REASON && x.to === e.to;
    })[0];
    if (mine) return { cls: 'ev dmg', html: '⚡ ' + nm(e.from) + ' 的大雷连带：' + nm(e.to) + ' 受 ' + mine.amt + ' 点电伤' + tag };
    return { cls: 'ev dim', html: '⚡ ' + nm(e.from) + ' 的大雷连带：' + nm(e.to) + ' 挡下（未造成电伤）' + tag };
  }

  function evText(e, roundEvents) {
    const dim = { cls: 'ev dim' }, g = { cls: 'ev gold' }, p = { cls: 'ev pur' }, d = { cls: 'ev dmg' }, h = { cls: 'ev heal' };
    switch (e.type) {
      case 'insufficient': return { cls: 'ev dim', html: '💸 ' + nm(e.pid) + ' ジ不足，' + (R.byKey[e.skill] ? R.byKey[e.skill].name : e.skill) + ' 未发动' };
      case 'damage': {
        const why = e.reason && e.reason !== e.via ? '（' + esc(e.reason) + '）' : '';
        return { cls: 'ev dmg', html: '💥 ' + nm(e.to) + ' 受 ' + e.amt + ' 点伤害' + why };
      }
      case 'heal': return { cls: 'ev heal', html: '💚 ' + nm(e.pid) + ' 回复 ' + e.amt + ' 血' + (e.reason ? '（' + esc(e.reason) + '）' : '') };
      case 'ep': return { cls: 'ev', html: '🔋 ' + nm(e.pid) + ' ジ ' + (e.delta > 0 ? '+' : '') + e.delta };
      /* v1.5.15 修**信息泄漏**（用户报）：**获得**珠时不能暴露类型（蓄能选哪种只有本人知道）；
       * **消耗**时保留 —— 那时技能本身就暴露了（放电⇒电珠、激光眼⇒爆珠），属公开信息。 */
      case 'bead': return { cls: 'ev', html: (e.delta > 0
        ? '✨ ' + nm(e.pid) + ' 完成蓄能' + (e.pid === 0 ? '（' + (e.kind === 'elec' ? '电珠' : '爆珠') + '）' : '（珠的类型只有他知道）')
        : '✖ ' + nm(e.pid) + ' 消耗 1 ' + (e.kind === 'elec' ? '电珠' : '爆珠')) };
      case 'beadExpire': return { cls: 'ev dim', html: '⏳ ' + nm(e.pid) + ' 的' + (e.pid === 0 ? (e.kind === 'elec' ? '电珠' : '爆珠') : '蓄能珠') + '过期（蓄能珠只供下一回合）' };
      case 'mineArm': return { cls: 'ev', html: '💣 ' + nm(e.pid) + ' 埋下地雷' };
      case 'cannonCountered': return { cls: 'ev dim', html: '🚫 ' + nm(e.pid) + ' 的过载炮被 ' + nm(e.by) + ' 反制' };
      case 'guardSet': return { cls: 'ev dim', html: '🛡 ' + nm(e.pid) + ' 摆出【' + skillName(e.key) + '】架势' };
      case 'holoSet': return { cls: 'ev dim', html: '🛡 ' + nm(e.pid) + ' 用【全息屏障】护住 ' + nm(e.target) + '（本回合视为原型制御架势）' };
      case 'blocked': return { cls: 'ev dim', html: '🛡 ' + nm(e.to) + ' 的【' + (e.by || '架势') + '】挡下伤害' + (e.judge ? '（判定成功）' : '') };
      case 'reflect': {
        /* v1.5.136（用户实机报的 bug ③）：原型制御的弹回原先也印成【反弹】⇒ 日志里分不清是反弹架势还是
         * 原型制御（两者语义不同：反弹只格挡枪/剑线，原型制御挡除地雷/转移外一切）。事件早带了 `by:'proto'`，
         * 只是渲染器没读。 */
        const guardName = e.by === 'armor' ? '藤甲' : (e.by === 'proto' ? '原型制御' : '反弹');
        return { cls: 'ev gold', html: '↩ ' + nm(e.from) + ' 的攻击被 ' + nm(e.to) + ' 的【' + guardName + '】弹回 → 伤害落到 ' + nm(e.from) };
      }
      /* v1.5.136（bug ①的 UI 面）：转移是"转给转移者指定的那个人"（e.dest），不是"弹回攻击者"（e.from）。
       * 旧文案跟着错误实现写；`e.dest` 缺省（旧记录回放）时退回 from，不至于显示 undefined。 */
      case 'transfer': return { cls: 'ev gold', html: '↩ ' + nm(e.to) + ' 使用【转移伤害】，伤害转移给 ' + nm(e.dest != null ? e.dest : e.from) };
      case 'curse': return { cls: 'ev pur', html: '🧧 ' + nm(e.owner) + ' 给 ' + nm(e.pid) + ' 贴上符咒' };
      case 'curseBlock': return { cls: 'ev dim', html: '🧧 符咒被 ' + nm(e.pid) + ' 的架势挡下' };
      case 'firestorm': return e.n > 0 ? { cls: 'ev dmg', html: '🔥 ' + nm(e.pid) + ' 引燃 ' + e.n + ' 枚符咒！' } : { cls: 'ev dim', html: nm(e.pid) + ' 放天火，但没有可引爆的符咒' };
      case 'taunt': return { cls: 'ev pur', html: '📣 ' + nm(e.pid) + ' 对 ' + nm(e.target) + ' 挑衅（下回合必须攻击）' };
      case 'tauntCheck': return { cls: 'ev dim', html: '⚖ 挑衅检查 ' + nm(e.pid) + '：' + (e.ok ? '已攻击 ✓' : '未攻击 → 回合末 -1') };
      case 'voided': return { cls: 'ev dim', html: '🚫 ' + nm(e.pid) + ' 的技能被无效化' + (e.by ? '（' + byName(e.by) + '）' : '') };
      case 'voidedBy': return { cls: 'ev dim', html: '🚫 ' + nm(e.pid) + ' 的技能被【' + skillName(e.by) + '】无效化' };
      case 'voidImmune': return { cls: 'ev gold', html: '🛡 ' + nm(e.pid) + ' 的【' + skillName(e.key) + '】豁免了无效化' };
      case 'cancel': return { cls: 'ev gold', html: '⚔ ' + (e.pids && e.pids.length ? e.pids.map(nm).join(' 与 ') : '双方') + ' 攻击相抵，均无效' };
      case 'clash': return { cls: 'ev gold', html: '⚔ ' + (e.winner != null && e.loser != null ? (nm(e.winner) + ' 的高优先级攻击阻止了 ' + nm(e.loser)) : '高优先级攻击阻止了对方攻击') };
      case 'thunderRing': return { cls: 'ev gold', html: '🌩 ' + (e.pids && e.pids.length ? (e.pids.map(nm).join('→') + ' 互放小雷成环 —— 全部无效') : '双方互放小雷成环 —— 两雷皆无效果') };
      case 'rod': {
        const who = (e.pids || []).map(nm).join('、');
        return e.mode === 'A'
          ? { cls: 'ev gold', html: '☂ ' + who + ' 的避雷针：所有雷系技能无效，施术者反噬 1 电' + ((e.pids && e.pids.length > 1) ? '并均分其能量' : '并获得其能量') }
          : { cls: 'ev blue', html: '☂ ' + who + ' 架起避雷针（3 回合内免雷一次）' };
      }
      case 'rodBlock': return { cls: 'ev gold', html: '☂ ' + nm(e.pid) + ' 的避雷针挡下雷击' };
      case 'ban': return { cls: 'ev dmg', html: '🌩 ' + nm(e.pid) + ' 的【' + skillName(e.skill) + '】被大雷禁用 ' + (e.turns || 3) + ' 回合' };
      case 'hidden':
        /* 终局收缩是**场地效果**，不是隐藏技能；此前所有 hidden 事件共用一句"触发隐藏技能【…】"，
           玩家会以为第 45 回合开场触发了某个隐藏技。其余 hidden（回魂/梦魇/聚光炮…）保持原样。 */
        if (e.name === '终局收缩') {
          const sdD = (B.state && B.state.mode && B.state.mode.suddenDeathDmg) || R.SUDDEN_DEATH_DMG || 1;
          return { cls: 'ev pur', html: '🌑 场地效果【终局收缩】启动：此后每回合末所有存活者 -' + sdD + ' 血' };
        }
        return { cls: 'ev pur', html: '🌑 触发隐藏技能【' + e.name + '】' + (e.pid != null ? '（' + nm(e.pid) + '）' : '') + (e.to != null ? ' → ' + nm(e.to) : '') };
      /* v1.5.253：不再硬编码"受 2 点电伤" —— 是否真打中要按同回合的连带伤害事件反推（见 `bigTChainText`）。 */
      case 'bigTChain': return bigTChainText(e, roundEvents);
      case 'mirror': return { cls: 'ev pur', html: '🪞 ' + nm(e.pid) + ' 镜面反射：复制 ' + nm(e.from) + ' 的【' + skillName(e.key) + '】' + (e.to != null ? '→ ' + nm(e.to) : '') };
      case 'mirrorNoEffect': return { cls: 'ev dim', html: '🪞 ' + nm(e.pid) + ' 镜面反射：' + (e.cycle ? '互相镜面成环，本次反射无效' : (e.key === 'firestorm' ? '自己没有有效符咒，镜面天火无效' : (nm(e.from) + ' 本回合未成功出招，无可复制'))) };
      /* N14 v1.5.16：非伤害类技能 = 效果落在自己身上 + 对 t2 空指（指向保留、本身无效果） */
      case 'mirrorCopySelf': return { cls: 'ev', html: '🪞 ' + nm(e.pid) + ' 镜面反射：复制 ' + nm(e.from) + ' 的【' + skillName(e.key) + '】' + (e.key === 'armor' && e.to != null ? ('用在自己身上并使 ' + nm(e.to) + ' 附带火弱点') : ('用在自己身上（空指 → ' + nm(e.to) + '）')) };
      case 'revive': return { cls: 'ev gold', html: '👻 ' + nm(e.pid) + ' 回魂复活！本回合无限能量' };
      case 'vampire': return { cls: 'ev pur', html: '🧛 ' + nm(e.pid) + ' 觉醒【吸血鬼公爵】：摄魂自愈 2、受光伤 +1' };
      case 'purify': return { cls: 'ev heal', html: '🧼 ' + nm(e.pid) + ' 净化：清除 ' + (e.buffs != null ? e.buffs : e.curses) + ' 项持续状态' };
      case 'curseExpire': return { cls: 'ev dim', html: '🧧 ' + nm(e.pid) + ' 的符咒到期（' + e.n + ' 枚消失）' };
      case 'headshot': return { cls: 'ev dmg', html: '🎯 爆头！' + nm(e.to) + ' 额外 -1' };
      case 'death': return { cls: 'ev dmg', html: '☠ ' + nm(e.pid) + ' 死亡（' + esc(e.reason || '') + '）' };
      case 'mine': return null; // 与 damage 事件重复，跳过
      default: return null;
    }
  }

  /* ---------- 弹层 ---------- */
  function openModal(html, buttons) {
    $('modal-card').innerHTML = html +
      '<div class="btns">' + buttons.map(function (b) {
        return '<button class="mbtn">' + b.label + '</button>';
      }).join('') + '</div>';
    const btns = $('modal-card').querySelectorAll('.mbtn');
    buttons.forEach(function (b, i) { btns[i].onclick = b.fn; });
    B._lastFocus = document.activeElement;   /* 2026-12-09：关闭弹层时把焦点还给触发者 */
    $('modal-root').classList.remove('hidden');
    if (btns[0]) btns[0].focus();
  }
  function closeModal() {
    const card = $('modal-card');
    const active = document.activeElement;
    if (active && card.contains(active)) active.blur();
    card.innerHTML = '';
    $('modal-root').classList.add('hidden');
    /* 触发按钮可能已在弹层打开期间被重建（技能格每回合重绘）⇒ 只在仍连着文档时归还焦点；
     * 否则落到技能格容器（tabindex=-1）上，避免焦点掉回 body。 */
    if (B._lastFocus && B._lastFocus.focus && document.contains(B._lastFocus)) { try { B._lastFocus.focus(); } catch (e) {} }
    else { const g = $('skillgrid'); if (g) { g.setAttribute('tabindex', '-1'); try { g.focus(); } catch (e2) {} } }
    B._lastFocus = null;
  }
  /* v1.5.80（§5-①）：目标/蓄能的弹窗**必须能取消** —— 否则玩家只能"随便选一个"，
   * 或者以为可以改主意（探针实测：改主意会静默替换/误触落子）。 */
  function cancelPick() {
    const was = B.picking ? B.picking.key : null;
    B.picking = null; closeModal();
    if (was) hint('已取消【' + skillName(was) + '】，请重新出招。');
  }
  /* 点弹窗外（遮罩）或按 Esc 都算取消；只在真的有待选状态时才拦截，避免影响结算/终局弹层。 */
  if ($('modal-root')) $('modal-root').onclick = function (ev) {
    if (ev.target === this) {
      if (B.picking) cancelPick();
      else closeModal();
    }
  };
  function visibleDialogRoot() {
    for (const id of ['modal-root', 'overlay-root', 'guide-root']) {
      const el = $(id);
      if (el && !el.classList.contains('hidden')) return el;
    }
    return null;
  }
  function dialogFocusables(root) {
    return Array.prototype.slice.call(root.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) { return el.getClientRects().length > 0; });
  }
  document.addEventListener('keydown', function (ev) {
    const scope = visibleDialogRoot();
    if (ev.key === 'Tab' && scope) {
      const fs = dialogFocusables(scope);
      if (!fs.length) { ev.preventDefault(); return; }
      const first = fs[0], last = fs[fs.length - 1], active = document.activeElement;
      if (!scope.contains(active)) { ev.preventDefault(); (ev.shiftKey ? last : first).focus(); }
      else if (ev.shiftKey && active === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && active === last) { ev.preventDefault(); first.focus(); }
      return;
    }
    if (ev.key !== 'Escape') return;
    if (B.picking) cancelPick();
    else if ($('modal-root') && !$('modal-root').classList.contains('hidden')) closeModal();
    else if ($('overlay-root') && !$('overlay-root').classList.contains('hidden')) closeOverlay();
  });
  function openOverlay(html, buttons) {
    if (window.EpirusReplay && typeof window.EpirusReplay.stopAuto === 'function') window.EpirusReplay.stopAuto();
    const root = $('overlay-root'), card = $('overlay-card');
    const wasHidden = root.classList.contains('hidden');
    if (wasHidden) root._returnFocus = document.activeElement;
    if (card) card.classList.remove('replay-card');
    card.innerHTML = html +
      '<div class="btns" style="display:flex;justify-content:center;gap:10px">' +
      buttons.map(function (b) { return '<button class="obtn">' + b.label + '</button>'; }).join('') + '</div>';
    const btns = card.querySelectorAll('.obtn');
    buttons.forEach(function (b, i) { btns[i].onclick = b.fn; });
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', '对局结果');
    root.classList.remove('hidden');
    if (btns[0]) btns[0].focus();
  }
  function closeOverlay() {
    const root = $('overlay-root');
    const wasOpen = root && !root.classList.contains('hidden');
    if (window.EpirusReplay && typeof window.EpirusReplay.stopAuto === 'function') window.EpirusReplay.stopAuto();
    if ($('overlay-card')) $('overlay-card').classList.remove('replay-card');
    if (root) {
      root.classList.add('hidden');
      const prev = root._returnFocus;
      root._returnFocus = null;
      if (wasOpen) {
        if (prev && typeof prev.focus === 'function' && document.contains(prev)) { try { prev.focus(); } catch (e) {} }
        else { const g = $('skillgrid'); if (g) { try { g.focus(); } catch (e2) {} } }
      }
    }
  }

  /* ---------- Tab ---------- */
  function ensureOnlineTrainNote() {
    const pg = $('page-train');
    if (!pg || typeof window === 'undefined' || !window.location) return;
    const proto = window.location.protocol, host = window.location.hostname || '';
    const isRemoteHttp = (proto === 'http:' || proto === 'https:') && !/^(localhost|127\.0\.0\.1|\[::1\])$/i.test(host);
    if (!isRemoteHttp) return;
    let note = $('tr-online-note');
    if (!note) {
      note = document.createElement('div');
      note.id = 'tr-online-note';
      note.className = 'online-note';
      note.textContent = '⚠ 当前为线上静态站点（' + proto + '//' + host + '）：受浏览器安全策略（Mixed Content / Origin 校验）限制，在线版无法连接本机 127.0.0.1:8787 训练服务；如需训练请克隆仓库到本地用 file:// 或本机服务打开。';
      pg.insertBefore(note, pg.firstChild);
    }
  }
  function syncTrainModeUI() {
    const modeEl = $('tr-mode');
    if (!modeEl) return;
    const isSup = modeEl.value === 'supfit';
    const isPpo = modeEl.value === 'ppo';
    const setWrapHidden = function (id, hide) {
      const el = $(id);
      const wrap = el && el.closest ? el.closest('label') : (el && el.parentElement);
      if (wrap) wrap.classList.toggle('hidden', !!hide);
    };
    setWrapHidden('tr-teacher', !isSup);
    setWrapHidden('tr-winonly', !isSup);
    setWrapHidden('tr-shape', isSup);
    setWrapHidden('tr-preset', !isPpo);
    setWrapHidden('tr-workers', !isPpo);
    setWrapHidden('tr-payoff', !isPpo);
    setWrapHidden('tr-anchorkl', !isPpo);
    if ($('tr-remote-gens')) $('tr-remote-gens').min = isSup ? '10' : isPpo ? '48' : '1000';
    if ($('tr-batch')) $('tr-batch').min = isSup ? '60' : '8';
  }
  function showTab(which) {
    $('tab-battle').classList.toggle('on', which === 'battle');
    if ($('tab-train')) $('tab-train').classList.toggle('on', which === 'train');
    $('tab-rules').classList.toggle('on', which === 'rules');
    $('tab-battle').setAttribute('aria-selected', which === 'battle' ? 'true' : 'false');
    if ($('tab-train')) $('tab-train').setAttribute('aria-selected', which === 'train' ? 'true' : 'false');
    $('tab-rules').setAttribute('aria-selected', which === 'rules' ? 'true' : 'false');
    for (const id of ['tab-battle', 'tab-train', 'tab-rules']) {
      const el = $(id);
      if (el) el.tabIndex = el.getAttribute('aria-selected') === 'true' ? 0 : -1;
    }
    $('page-battle').classList.toggle('hidden', which !== 'battle');
    if ($('page-train')) $('page-train').classList.toggle('hidden', which !== 'train');
    $('page-rules').classList.toggle('hidden', which !== 'rules');
    if (which === 'train') { ensureOnlineTrainNote(); syncTrainModeUI(); drawChart(); renderChampState(); }
    if (which === 'rules' && window.EpirusRulesPanel) window.EpirusRulesPanel.render();
  }

  /* ---------- 导出/导入 ---------- */
  /* ===== v1.8.45（11-06 晨，用户裁定）：导入包按容器版本识别代际，v7/1.8 包锁死 6~8 人桌 =====
   * 背景：6~8 人桌只对 **2.0 池装配**验证过（11-06 夜的 PASS 考卷全是池 compose）；v7 包的逐槽
   * 特征 OPP_SLOTS=4 在 6 人以上桌会截断对手信息（在册已知现状），而且"本机导入优先 ⇒ 池不生效"
   * （`champForSeat`）⇒ 一枚 v7 本机包会把**全场**的对手信息都截断。
   * 用户原话「识别到 v7 包要在选人数页面禁止 5 人以上对局」。落点阈值取 **6**（禁 6/7/8、保留 2~5）：
   * 5 人桌是 v7 的原生考卷桌——全库 825 枚 1.8 包的读数全部是 5P 量的、导入提示原文也是"3~5 人场"，
   * 连 5 一起禁会把现有功能砍掉。**要连 5 也禁：改 `V7_MAX_PLAYERS` 这一个常数即可**（用户一句话的事）。
   * 判据单一真源 = 容器版本号：2.0 代容器从 `"v":92` 起（`policy2.js` / train-3p 的 P2ONLY），v7 及更早 ≤ 91。 */
  const V7_MAX_PLAYERS = 5;
  function packGenOf(pack) {
    const v = pack && typeof pack.v === 'number' ? pack.v : null;
    if (v == null) return null;
    return v >= 92 ? '2.0' : 'v7';
  }
  function localPackGen() {
    /* "本机导入/会话自训"的真源 = sessionMultiChampPack 或 localStorage（与 `loadMultiChamp` 同一口径）；
     * window 全局是内置/远训默认包——那条路池照常在管 ⇒ 不锁。解析失败按"没有"处理（锁错人比不锁更糟）。 */
    if (sessionMultiChampSet && sessionMultiChampPack) return packGenOf(sessionMultiChampPack);
    try {
      const raw = localStorage.getItem('epirus.champion3p');
      if (!raw) return null;
      return packGenOf(JSON.parse(raw));
    } catch (e) { return null; }
  }
  function applyPackTypeLock() {
    const pl = $('sel-players');
    if (!pl) return;
    const gen = localPackGen();
    const tier = tierOf(B.diff);
    const scriptDiff = !tier || tier.kind === 'style';
    for (const opt of pl.options) {
      const v = parseInt(opt.value, 10);
      const lock = !scriptDiff && gen === 'v7' && v > V7_MAX_PLAYERS;
      if (lock && !opt.dataset.label0) opt.dataset.label0 = opt.textContent;   // 幂等：先存原标签
      opt.textContent = lock ? (opt.dataset.label0 + '（v7 包锁）') : (opt.dataset.label0 || opt.textContent);
      opt.disabled = lock;
    }
    /* 本机换成 v7 包或切回吃包档时若当前人数已越界：回落到阈值并把模式同步掉（与用户手动换人数同一条路）。 */
    if (!scriptDiff && gen === 'v7' && (B.players || 2) > V7_MAX_PLAYERS) {
      pl.value = String(V7_MAX_PLAYERS);
      applyAxes();
      if (B.state) newGame();                                  // 局中导入/切档 ⇒ 按换人数同款重开
    }
  }

  /* ---------- 训练场（2.0 obs6 统一训练） ---------- */
  let lastTrainer = null;
  let remoteAbort = null;
  let remoteHistory = [];
  let remoteTotal = 1000;
  let remoteRetry = null;
  let remoteGeneration = 0;

  function renderChampState() {
    applyPackTypeLock();
    Champ.store.load();
    const from = Champ.store.lastSource;
    let has3pLocal = sessionMultiChampSet;
    if (!has3pLocal) { try { has3pLocal = !!localStorage.getItem('epirus.champion3p'); } catch (e) { has3pLocal = false; } }
    const el = $('tr-has');
    if (!el) return;
    if (from === 'local' || has3pLocal) {
      const slots = [from === 'local' ? '2 人' : '', has3pLocal ? '多人' : ''].filter(Boolean).join(' + ');
      el.textContent = '已保存本地冠军（本机自训/导入 · ' + slots + '）';
      return;
    }
    const rawPool = typeof window !== 'undefined' ? window.EPIRUS_CHAMPION_POOL : null;
    const poolMembers = rawPool ? (Array.isArray(rawPool) ? rawPool : (Array.isArray(rawPool.members) ? rawPool.members : null)) : null;
    const poolOn = !!(poolMembers && poolMembers.length > 0);
    if (poolOn || from === 'builtin') {
      const m = (typeof window !== 'undefined' && window.EPIRUS_CHAMPION_META) || null;
      const tail = poolOn ? ('2.0 冠军池(' + poolMembers.length + ' 枚)')
        : (m ? ((m.source || '?') + (m.ts ? ' · ' + m.ts : '')) : '默认');
      el.textContent = '内置冠军（' + tail + '）';
      return;
    }
    el.textContent = '无（困难难度将回退脚本逻辑）';
  }
  function exportTrainCsv() {
    const trainer = (remoteHistory && remoteHistory.length)
      ? { history: remoteHistory, gen: remoteHistory[remoteHistory.length - 1].gen }
      : lastTrainer;
    if (!trainer || !trainer.history || !trainer.history.length) { toast('还没有训练历史可导出（先训练）。'); return; }
    Champ.saveTrainLogCSV(trainer);
  }
  function stopRemote() {
    remoteGeneration++;
    if (remoteRetry) { clearInterval(remoteRetry); remoteRetry = null; }
    if (remoteAbort) { remoteAbort.abort(); remoteAbort = null; }
    if ($('btn-stop')) $('btn-stop').disabled = true;
    if ($('tr-state')) $('tr-state').textContent = '已断开显示并请求停止训练';
  }
  function remoteBase() {
    const port = ($('tr-port') && $('tr-port').value) || '8787';
    return 'http://127.0.0.1:' + port;
  }
  function remoteToken() {
    const el = $('tr-token');
    let token = (el && el.value) || '';
    if (!token) { try { token = sessionStorage.getItem('epirus.trainToken') || ''; } catch (e) { /* ignore */ } }
    if (!token) {
      try {
        const u = new URL(location.href);
        const qTok = u.searchParams.get('token') || '';
        if (qTok) {
          token = qTok;
          u.searchParams.delete('token');
          if (typeof history !== 'undefined' && typeof history.replaceState === 'function') {
            history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
          }
        }
      } catch (e) { /* ignore */ }
    }
    token = String(token || '').trim();
    if (token && el) el.value = token;
    if (token) { try { sessionStorage.setItem('epirus.trainToken', token); } catch (e) { /* ignore */ } }
    return token;
  }
  function resetServerTrain() {
    stopRemote();
    const token = remoteToken();
    if (!token) { if ($('tr-remote')) $('tr-remote').textContent = '请先填写启动服务时显示的令牌'; return; }
    fetch(remoteBase() + '/reset', { method: 'POST', headers: { 'X-Epirus-Token': token } }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function () {
      remoteHistory = [];
      if ($('tr-state')) $('tr-state').textContent = '服务端已重置（2.0 服务就绪）';
      if ($('tr-progress')) $('tr-progress').style.width = '0%';
      if ($('tr-seeds-status')) $('tr-seeds-status').textContent = '';
      drawChart();
    }).catch(function () { if ($('tr-remote')) $('tr-remote').textContent = '重置失败：服务未启动？'; });
  }
  const EVAL_GAMES = 30;
  if ($('btn-eval')) $('btn-eval').textContent = '评测冠军(' + EVAL_GAMES + '局/基线)';
  function pickPoolEvalMember() {
    const ms = loadPool();
    if (!ms || !ms.length) return null;
    for (const m of ms) if (m.tier === 'hard' && POOL.params[m.id]) return m;
    for (const m of ms) if (POOL.params[m.id]) return m;
    for (const m of ms) if (m.tier === 'hard') return m;
    return ms[0];
  }
  function evalTargetChamp() {
    resetMultiChampCache();
    const multi = loadMultiChamp();
    if (multi && (multiChampFrom === 'local' || sessionMultiChampSet)) {
      return { params: multi, label: '本机 2.0/多人冠军' };
    }
    const c2 = Champ.store.load();
    if (c2 && Champ.store.lastSource === 'local') {
      return { params: c2, label: '本机 2P 冠军' };
    }
    const pm = pickPoolEvalMember();
    if (pm && POOL.params[pm.id]) {
      return { params: POOL.params[pm.id], label: '2.0 冠军池代表（' + pm.id + '）' };
    }
    if (pm) {
      return { poolId: pm.id, label: '2.0 冠军池代表（' + pm.id + '）' };
    }
    const cf = champForCount(B.players || 2);
    if (cf && cf.params) {
      const tag = (cf.from && String(cf.from).indexOf('local') === 0) ? '本机自训/导入冠军' : '内置回退单包';
      return { params: cf.params, label: tag };
    }
    if (c2) return { params: c2, label: '内置 2P 回退单包' };
    return null;
  }
  let evalJob = null;
  function renderEvalTable(target, rows, progressText) {
    const box = $('tr-evalbox');
    if (!box) return;
    let h = '<h4 style="margin:12px 0 2px">评测（' + target.label + '）：冠军 vs ' + rows.length + ' 脚本基准（各 ' + EVAL_GAMES + ' 局' + (progressText ? ' · ' + progressText : '') + '）</h4><table class="eval"><tr><th>对手</th><th>胜</th><th>平</th><th>负</th><th>胜率</th></tr>';
    for (const r of rows) {
      h += '<tr><td>' + r.name + '</td><td>' + r.w + '</td><td>' + r.d + '</td><td>' + r.l + '</td><td>' + (r.wr * 100).toFixed(0) + '%</td></tr>';
    }
    h += '</table>';
    box.innerHTML = h;
  }
  function startEvalWithTarget(target) {
    const btn = $('btn-eval');
    if (!target || !target.params) {
      if (btn) btn.disabled = false;
      if ($('tr-evalbox')) $('tr-evalbox').innerHTML = '<p style="color:var(--red)">还没有冠军可评测。</p>';
      return;
    }
    if ($('tr-evalbox')) $('tr-evalbox').innerHTML = '<p style="color:var(--dim)">评测中（' + target.label + '）… 0%</p>';
    evalJob = Champ.quickEvalAsync(EVAL_GAMES, Date.now() % 100000, target.params,
      function (done, total, nm, rows) {
        renderEvalTable(target, rows, done + '/' + total + ' · ' + nm);
      },
      function (rows) {
        evalJob = null;
        if (btn) btn.disabled = false;
        if (!rows) { if ($('tr-evalbox')) $('tr-evalbox').innerHTML = '<p style="color:var(--red)">还没有冠军可评测。</p>'; return; }
        renderEvalTable(target, rows, '完成');
      });
  }
  function doEval() {
    if (evalJob) { evalJob.cancel(); evalJob = null; }
    const target = evalTargetChamp();
    if (!target) { if ($('tr-evalbox')) $('tr-evalbox').innerHTML = '<p style="color:var(--red)">还没有冠军可评测。</p>'; return; }
    const btn = $('btn-eval');
    if (btn) btn.disabled = true;
    if (target.poolId && !target.params) {
      const L = (typeof window !== 'undefined') ? window.EpirusPoolLoader : null;
      if (L && typeof L.ensure === 'function') {
        if ($('tr-evalbox')) $('tr-evalbox').innerHTML = '<p style="color:var(--dim)">正在按需加载 ' + target.label + '…</p>';
        L.ensure([target.poolId]).then(function () {
          const pk = L.get(target.poolId);
          let p = null;
          try { p = pk ? P.unpack(pk, true) : null; } catch (e) { p = null; }
          if (p) { POOL.params[target.poolId] = p; startEvalWithTarget({ params: p, label: target.label }); return; }
          const cf = champForCount(B.players || 2);
          startEvalWithTarget(cf && cf.params ? { params: cf.params, label: '内置回退单包' } : null);
        }).catch(function () {
          const cf = champForCount(B.players || 2);
          startEvalWithTarget(cf && cf.params ? { params: cf.params, label: '内置回退单包' } : null);
        });
        return;
      }
      const cf = champForCount(B.players || 2);
      startEvalWithTarget(cf && cf.params ? { params: cf.params, label: '内置回退单包' } : null);
      return;
    }
    startEvalWithTarget(target);
  }
  function fetchProbe(base) {
    const token = remoteToken();
    if (!token) return Promise.resolve({ ok: false, needToken: true });
    const ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    const tid = setTimeout(function () { if (ctl) ctl.abort(); }, 1500);
    return fetch(base + '/', { headers: { 'X-Epirus-Token': token }, signal: ctl ? ctl.signal : undefined }).then(function (r) {
      clearTimeout(tid); return { ok: r.ok, status: r.status };
    }).catch(function () { clearTimeout(tid); return { ok: false }; });
  }
  function trainParams() {
    const mode = ($('tr-mode') && $('tr-mode').value) || 'ppo';
    const up = ($('tr-up') && $('tr-up').value) || 'docs/artifacts/MN-MP3B.bak';
    const defGens = mode === 'supfit' ? 60 : 1000;
    const defBatch = mode === 'ppo' ? 96 : mode === 'pg' ? 48 : 600;
    const defLr = mode === 'ppo' ? 0.00008 : mode === 'pg' ? 0.0003 : 0.0004;
    const gens = Math.max(10, Number(($('tr-remote-gens') && $('tr-remote-gens').value) || defGens));
    const batch = Math.max(8, Number(($('tr-batch') && $('tr-batch').value) || defBatch));
    const lr = Number(($('tr-lr') && $('tr-lr').value) || defLr) || defLr;
    const workers = Math.max(1, Math.min(8, Math.floor(Number(($('tr-workers') && $('tr-workers').value) || 4) || 4)));
    const rawPayoff = ($('tr-payoff') && $('tr-payoff').value);
    const payoffW = (rawPayoff != null && rawPayoff !== '' && Number.isFinite(Number(rawPayoff))) ? Math.max(0, Number(rawPayoff)) : 0.14;
    const rawKl = ($('tr-anchorkl') && $('tr-anchorkl').value);
    const anchorKlW = (rawKl != null && rawKl !== '' && Number.isFinite(Number(rawKl))) ? Math.max(0, Number(rawKl)) : 0.065;
    const rawSeed = ($('tr-seed') && $('tr-seed').value) || '';
    const parsedSeed = rawSeed === '' ? 7 : Number(rawSeed);
    const seed = Number.isFinite(parsedSeed) ? parsedSeed : 7;
    const teacher = ($('tr-teacher') && $('tr-teacher').value) || 'toolkit';
    const shapeKey = ($('tr-shape') && $('tr-shape').value || '').trim();
    const winOnly = ($('tr-winonly') && $('tr-winonly').value) || '0';
    return { mode, up, gens, batch, lr, workers, payoffW, anchorKlW, seed, teacher, shapeKey, winOnly };
  }
  function connectRemoteTrain() {
    const generation = ++remoteGeneration;
    const base = remoteBase();
    const cfg = trainParams();
    if (remoteRetry) { clearInterval(remoteRetry); remoteRetry = null; }
    if (remoteAbort) { remoteAbort.abort(); remoteAbort = null; }
    if (!remoteToken()) {
      if ($('tr-remote')) $('tr-remote').textContent = '请先填写启动服务时显示的令牌';
      return;
    }
    if (cfg.mode === 'ppo' && !(cfg.payoffW > 0)) {
      const upId = String(cfg.up || '').replace(/^.*[\\/]/, '').replace(/\.bak$/i, '');
      const ms = loadPool() || [];
      if (ms.some(function (m) { return m && m.id === upId; })) {
        if ($('tr-remote')) $('tr-remote').textContent = '⛔ 起点包 ' + upId + ' 属于现役冠军池，PPO 入口闸要求收益权重 payoffW > 0（防止洗掉母本稀有技能）；请将「收益权重」调回 > 0（推荐 0.14）后再启动';
        return;
      }
    }
    remoteHistory = [];
    if ($('tr-seeds-status')) $('tr-seeds-status').textContent = '';
    if ($('tr-progress')) $('tr-progress').style.width = '0%';
    if ($('tr-remote')) $('tr-remote').textContent = '正在探测 2.0 训练服务…';
    fetchProbe(base).then(function (res) {
      if (generation !== remoteGeneration) return;
      if (res.ok) openRemote(base, cfg, generation);
      else if (res.status === 401) {
        if ($('tr-remote')) $('tr-remote').textContent = '训练服务拒绝了令牌（HTTP 401）：请核对启动服务时显示的令牌';
        if ($('btn-stop')) $('btn-stop').disabled = true;
      } else if (res.status === 403) {
        if ($('tr-remote')) $('tr-remote').textContent = '训练服务拒绝了当前页面来源（HTTP 403）：请确认服务允许的 Origin 与本页一致';
        if ($('btn-stop')) $('btn-stop').disabled = true;
      }
      else waitForServer(base, cfg, generation);
    });
  }
  function waitForServer(base, cfg, generation) {
    if ($('tr-remote')) {
      $('tr-remote').textContent = '服务未启动。请双击 training/start-train-server.cmd 启动（或 node training/server/train-server.mjs）——检测到后自动连接…';
    }
    if ($('btn-stop')) $('btn-stop').disabled = false;
    if (remoteRetry) clearInterval(remoteRetry);
    remoteRetry = setInterval(function () {
      if (generation !== remoteGeneration) { clearInterval(remoteRetry); remoteRetry = null; return; }
      fetchProbe(base).then(function (res) {
        if (generation !== remoteGeneration) return;
        if (res.ok) { clearInterval(remoteRetry); remoteRetry = null; openRemote(base, cfg, generation); }
        else if (res.status === 401) {
          clearInterval(remoteRetry); remoteRetry = null;
          if ($('tr-remote')) $('tr-remote').textContent = '训练服务已启动但拒绝了令牌（HTTP 401）：请核对令牌';
          if ($('btn-stop')) $('btn-stop').disabled = true;
        } else if (res.status === 403) {
          clearInterval(remoteRetry); remoteRetry = null;
          if ($('tr-remote')) $('tr-remote').textContent = '训练服务已启动但拒绝了页面来源（HTTP 403）';
          if ($('btn-stop')) $('btn-stop').disabled = true;
        }
      });
    }, 2000);
  }
  function openRemote(base, cfg, generation) {
    if (generation !== remoteGeneration) return;
    if (remoteAbort) { remoteAbort.abort(); remoteAbort = null; }
    const token = remoteToken();
    if (!token) { if ($('tr-remote')) $('tr-remote').textContent = '请先填写启动服务时显示的令牌'; return; }
    const qs = new URLSearchParams({
      mode: cfg.mode,
      up: cfg.up,
      lr: String(cfg.lr),
      seed: String(cfg.seed),
    });
    if (cfg.mode === 'pg' || cfg.mode === 'ppo') {
      qs.set('games', String(cfg.gens));
      qs.set('batch', String(cfg.batch));
      if (cfg.mode === 'ppo') {
        qs.set('workers', String(cfg.workers));
        qs.set('payoffW', String(cfg.payoffW));
        qs.set('anchorKlW', String(cfg.anchorKlW));
      }
      if (cfg.shapeKey) qs.set('shapeKey', cfg.shapeKey);
    } else {
      qs.set('steps', String(cfg.gens));
      qs.set('groups', String(cfg.batch));
      qs.set('teacher', cfg.teacher);
      if (cfg.winOnly !== '0') qs.set('winOnly', cfg.winOnly);
    }
    remoteTotal = cfg.gens;
    if ($('tr-remote')) $('tr-remote').textContent = '连接中…';
    if ($('btn-stop')) $('btn-stop').disabled = false;
    const ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    remoteAbort = ctl;
    const finish = function () { if (remoteAbort === ctl) remoteAbort = null; };
    const apply = function (d) {
      if (generation !== remoteGeneration || remoteAbort !== ctl) return;
      if (d.type === 'start') {
        remoteTotal = d.total || cfg.gens;
        if ($('tr-state')) $('tr-state').textContent = '已启动 ' + d.mode + ' 2.0 训练（总计 ' + remoteTotal + (d.mode === 'pg' || d.mode === 'ppo' ? ' 局' : ' 步') + '）';
        if ($('tr-seeds-status')) $('tr-seeds-status').textContent = d.cmd || '';
      } else if (d.type === 'step') {
        const gen = Number(d.step || 0);
        const rnd = Number(d.round || 0);
        const tot = Math.max(1, Number(d.total || remoteTotal));
        const val = Number(d.best);
        remoteHistory.push({ round: rnd, seed: cfg.seed, gen: gen, best: Number.isFinite(val) ? val : 0 });
        if ($('tr-progress')) $('tr-progress').style.width = Math.min(100, (gen / tot) * 100).toFixed(1) + '%';
        if ($('tr-state')) $('tr-state').textContent = '训练中 · ' + gen + ' / ' + tot + (rnd > 0 ? (' (DAgger 轮 ' + rnd + ')') : '') + ' · 指标 ' + (Number.isFinite(val) ? val.toFixed(3) : '--');
        if ($('tr-seeds-status')) $('tr-seeds-status').textContent = d.line || '';
        drawChart();
      } else if (d.type === 'log') {
        if ($('tr-seeds-status') && d.line) $('tr-seeds-status').textContent = d.line;
      } else if (d.type === 'done') {
        if ($('tr-progress')) $('tr-progress').style.width = '100%';
        if ($('btn-stop')) $('btn-stop').disabled = true;
        finish();
        if (d.champ) {
          sessionMultiChampPack = d.champ;
          sessionMultiChampSet = true;
          try { localStorage.setItem('epirus.champion3p', JSON.stringify(d.champ)); } catch (e) { /* ignore */ }
          resetMultiChampCache();
          renderChampState();
        }
        if ($('tr-state')) $('tr-state').textContent = '2.0 训练完成（耗时 ' + d.secs + 's）';
        if ($('tr-remote')) $('tr-remote').textContent = '已写入 ' + (d.out || 'scratch/arms/ui-train-latest.bak') + ' 并存入本机（对局全冠军档即时生效；可用「用内置冠军」还原）';
      } else if (d.type === 'error') {
        if ($('btn-stop')) $('btn-stop').disabled = true;
        if ($('tr-remote')) $('tr-remote').textContent = '服务错误：' + (d.msg || 'unknown');
        finish();
      }
    };
    const consume = function (block) {
      const data = block.split('\n').filter(function (line) { return line.indexOf('data:') === 0; })
        .map(function (line) { return line.slice(5).trim(); }).join('\n');
      if (!data) return;
      try { apply(JSON.parse(data)); } catch (e) { /* ignore */ }
    };
    fetch(base + '/train?' + qs.toString(), {
      method: 'POST',
      headers: { 'X-Epirus-Token': token },
      signal: ctl ? ctl.signal : undefined,
    }).then(async function (r) {
      if (generation !== remoteGeneration || remoteAbort !== ctl) return;
      if (!r.ok) {
        let msg = 'HTTP ' + r.status;
        try { const j = await r.json(); msg = j.msg || msg; } catch (e) { /* ignore */ }
        throw new Error(msg);
      }
      if ($('tr-remote')) $('tr-remote').textContent = '已连接 2.0 服务，训练中（可切回对局页）';
      if (!r.body || !r.body.getReader) {
        const text = await r.text();
        for (const block of text.split(/\r?\n\r?\n/)) consume(block);
        finish();
        return;
      }
      const reader = r.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      while (generation === remoteGeneration && remoteAbort === ctl) {
        const part = await reader.read();
        if (part.done) break;
        buf += decoder.decode(part.value, { stream: true });
        const blocks = buf.split(/\r?\n\r?\n/);
        buf = blocks.pop() || '';
        for (const block of blocks) consume(block);
      }
      if (buf.trim()) consume(buf);
      finish();
    }).catch(function (err) {
      if (generation !== remoteGeneration || remoteAbort !== ctl) return;
      if ($('btn-stop')) $('btn-stop').disabled = true;
      if ($('tr-remote')) $('tr-remote').textContent = err && err.name === 'AbortError'
        ? '连接已断开并请求停止训练' : '连接中断：' + (err && err.message ? err.message : '未知错误');
      finish();
    });
  }
  function drawChart() {
    const cv = $('chart');
    if (!cv || ($('page-train') && $('page-train').classList.contains('hidden'))) return;
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth || 600, h = 220;
    cv.width = w * dpr; cv.height = h * dpr;
    const g = cv.getContext('2d');
    if (!g) return;
    g.save();
    g.scale(dpr, dpr);
    g.fillStyle = '#0e1424';
    g.fillRect(0, 0, w, h);
    const pad = 42;
    g.strokeStyle = '#2c3560';
    g.strokeRect(pad, 14, w - pad * 2, h - 34);
    if (!remoteHistory.length) {
      g.fillStyle = '#6f7aa8';
      g.font = '12px sans-serif';
      g.fillText('暂无训练曲线 —— 启动本地 2.0 服务并点击「开始训练」后实时绘制', pad + 12, h / 2);
      g.restore();
      return;
    }
    let minY = remoteHistory[0].best, maxY = remoteHistory[0].best;
    for (const r of remoteHistory) {
      if (r.best < minY) minY = r.best;
      if (r.best > maxY) maxY = r.best;
    }
    if (Math.abs(maxY - minY) < 1e-6) { minY -= 0.5; maxY += 0.5; }
    const x0 = remoteHistory[0].gen;
    const xSpan = Math.max(1, remoteHistory[remoteHistory.length - 1].gen - x0);
    const X = function (gen) { return pad + ((gen - x0) / xSpan) * (w - pad * 2); };
    const Y = function (v) { return (h - 20) - ((v - minY) / (maxY - minY)) * (h - 34); };
    g.strokeStyle = '#5ad0ff';
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i < remoteHistory.length; i++) {
      const x = X(remoteHistory[i].gen), y = Y(remoteHistory[i].best);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = '#8b93c4';
    g.font = '11px sans-serif';
    g.fillText(maxY.toFixed(3), 4, 22);
    g.fillText(minY.toFixed(3), 4, h - 22);
    g.restore();
  }
  function exportChamp() {
    /* v2.0.9：导出按**当前桌面**的 AI 槽走。旧实现永远读 2P 槽（Champ.store.load）⇒
     * 3P/多人桌上点「导出冠军 JSON」拿到的是 2P 包（或内置 2P），与 README「冠军策略可导出分享」不符。 */
    const n = B.players || 2;
    const tier = tierOf(B.diff);
    const plan = (tier && tier.pool) ? poolPlan(B.state, tier, n) : null;
    if (plan && plan.on && plan.draw && plan.draw.seats) {
      const L = (typeof window !== 'undefined') ? window.EpirusPoolLoader : null;
      const firstSeat = plan.draw.seats.find(function (s) { return s && s.kind !== 'script' && s.id; });
      if (firstSeat) {
        const rawPack = (L && typeof L.get === 'function' && L.get(firstSeat.id)) ||
          (POOL.params[firstSeat.id] ? P.pack(POOL.params[firstSeat.id]) : null);
        if (rawPack) {
          const blob = new Blob([JSON.stringify(rawPack, null, 1)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'epirus-champion-' + firstSeat.id + '.json';
          a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
          return;
        }
      }
    }
    const cf = champForCount(n);
    /* 槽位与实际 AI 来源一致：2P 槽空但用了手工载入的 3P 包时，导出的是那枚 3P 包。 */
    const sel = { params: cf.params, tag: null };
    if (cf.from && String(cf.from).indexOf('local') === 0) {
      sel.tag = String(cf.from).indexOf('回退') >= 0 ? '3p' : (n > 2 ? '3p' : '2p');
    } else {
      sel.tag = n > 2 ? '3p' : '2p';
    }
    if (!sel.params) {
      const alt = (n > 2) ? { params: Champ.store.load(), tag: '2p' } : { params: loadMultiChamp(), tag: '3p' };
      sel.params = alt.params; sel.tag = alt.tag;
    }
    if (!sel.params) { toast('还没有冠军可导出'); return; }
    let text;
    if (sel.tag === '3p') {
      const packed = P.pack(sel.params);
      if (packed && !(window.EpirusPolicy2 && window.EpirusPolicy2.checkPack && window.EpirusPolicy2.checkPack(packed).ok)) {
        packed._slot = '3p';
      }
      text = JSON.stringify(packed, null, 1);
    } else {
      text = Champ.store.exportJSON(sel.params);
    }
    const blob = new Blob([text], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'epirus-champion-' + sel.tag + '.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function importChamp(file) {
    if (!file) return;
    const rd = new FileReader();
    /* v1.8.45（11-06 夜）：读文件失败（权限/被占用/编码）此前静默无任何提示——onerror 补上。 */
    rd.onerror = function () { toast('导入失败：文件读取出错（' + (rd.error && rd.error.message ? rd.error.message : 'FileReader error') + '）'); };
    rd.onload = function () {
      /* v1.5.141（用户要求"给界面加一个选冠军包的功能"）：先剥外壳 —— 训练产物 `docs/artifacts/*.bak`
       * 是 `window.EPIRUS_CHAMPION[_3P] = {…};`（不是纯 JSON），原来会被 `JSON.parse` 打回。
       * 剥壳逻辑单一来源在 `js/champion-pack.js`（纯函数，可单测）。槽位由外壳名判定。 */
      const PACK = window.EpirusChampionPack;
      const stateBefore = B.state, sourceBefore = aiInfo().source;
      const ex = (PACK && PACK.extract) ? PACK.extract(String(rd.result)) : { ok: false, reason: 'parse-error' };
      if (!ex.ok) {
        toast('导入失败：' + champReasonText(ex.reason, ex));
        return;
      }
      const c = P.checkPack(ex.pack);
      if (!c.ok && !P.canUpgradeStateOnly(ex.pack)) {
        toast('导入失败：' + champReasonText(c.reason, c));
        return;
      }
      /* 多人槽（3P/NP）：写 window 全局 + localStorage（页面优先读后者）+ 清缓存 ⇒ 对局"困难"档即时生效。
       * 还原入口就是页面上那个「用内置冠军」按钮（v1.5.10 起已有，会清 `epirus.champion3p`）。 */
      const is3pUnwrapped = ex.slot === null && ex.pack && (ex.pack._slot === '3p' || ex.pack.v >= 92);
      if (ex.slot === '3p' || is3pUnwrapped) {
        sessionMultiChampPack = ex.pack;
        sessionMultiChampSet = true;
        let persisted = true;
        try { localStorage.setItem('epirus.champion3p', JSON.stringify(ex.pack)); } catch (e) { persisted = false; }
        resetMultiChampCache();
        renderChampState();                                    /* 里面会调 applyPackTypeLock ⇒ 人数下拉即时锁/解锁 */
        if (B.state === stateBefore) {
          const oi = aiInfo();
          if (oi.source !== sourceBefore) noteOppChange('本机冠军包 ' + (file.name || '(未命名)') + '：' + seatOppLabel(oi));
        }
        const gen = packGenOf(ex.pack);
        toast('多人冠军包已载入：' + (file.name || '(未命名)') + '\n包代：' + (gen === '2.0'
          ? '2.0 代（v:' + ex.pack.v + '）——2~8 人桌全可用'
          : 'v7 / 1.8 代（v:' + ex.pack.v + '）——适用于 2–5 人桌') +
          '\n对局全冠军档（简单/普通/困难）即时生效。\n想还原内置冠军：点「用内置冠军」。' + (persisted ? '' : '\n⚠️ 本地保存失败（存储被禁用或配额已满）；本次会话可用，刷新后不会保留。'));
        return;
      }
      /* 2P 槽：维持原路径（`importJSON` 做版本/维度校验），只是喂**剥壳后**的 JSON。 */
      const r = Champ.store.importJSON(JSON.stringify(ex.pack));
      if (!r.ok) {
        toast('导入失败：' + champReasonText(r.reason, r));
        return;
      }
      if (!Champ.store.save(r.policy)) {
        toast('冠军策略载入失败：localStorage 写入被拒绝或配额已满；请检查浏览器存储设置后重试。');
        return;
      }
      renderChampState();
      if (B.state === stateBefore) {
        const oi = aiInfo();
        if (oi.source !== sourceBefore) noteOppChange('本机冠军包 ' + (file.name || '(未命名)') + '：' + seatOppLabel(oi));
      }
      toast('冠军策略导入成功，可用于 2 人桌全冠军档（简单/普通/困难）。' +
        (ex.slot === null ? '\n⚠️ 这个文件没有 `window.EPIRUS_CHAMPION_3P` 外壳 ⇒ 按 2P 包处理；多人包请用训练产出的 .bak。' : ''));
    };
    rd.readAsText(file);
  }
  // 冠军包不兼容原因 → 中文提示
  function champReasonText(reason, info) {
    info = info || {};
    const want = info.want != null ? ('应为 ' + info.want) : '';
    const got = info.got != null ? ('实际 ' + info.got + '，') : '';
    switch (reason) {
      case 'version': return '版本不符（' + got + want + '），请使用当前页面支持的冠军包';
      case 'length': return '权重长度不符（' + got + want + '），请重新导出冠军包';
      case 'feature': return '状态特征维度不符（' + got + want + '）';
      case 'hidden': return '隐藏层维度不符（' + got + want + '）';
      case 'no-version': return '缺少版本号，请补全后重试';
      case 'parse-error': return 'JSON 解析失败';
      /* v1.8.45（11-06 夜）：补齐 policy2（2.0 代 3 容器）与训练侧的失败原因——原来统一落到
       * "不是有效的冠军 JSON"，与上面四条的详细中文提示不对齐。 */
      case 'action-feature': return '动作特征段不符（' + got + want + '），可能是旧口径的包';
      case 'dof': return '自由度不符（' + got + want + '）';
      case 'gen': return '训练代际容器不符（' + got + want + '），代 1 容器不能进代 3 页面槽';
      case 'input': return '输入规格（spec）不符（' + got + want + '）';
      case 'layout': return '网络布局不符（' + got + want + '）';
      case 'arch': return '架构档不符（' + got + want + '）';
      case 'empty': return '文件为空或没有可解出的权重';
      case 'shell': return '文件格式不支持，请使用纯 JSON 或 window.EPIRUS_CHAMPION* 赋值包装';
      case 'weights': return '权重数组含非数值/NaN（第 ' + (info.got != null ? info.got : '?') + ' 个），请重新导出';
      case 'multi-payload': return '文件包含多份冠军权重载荷（' + got + want + '），请先清理为单载荷文件再导入';
      default: return '无法识别为冠军 JSON（' + (reason || 'unknown') + '）';
    }
  }
  function resetChamp() {
    openModal('<h3>确定清空本地冠军策略？</h3><p style="color:var(--dim);font-size:13px">将清除本机自训/导入的 2 人与多人冠军，之后对局改回内置冠军/池，直到重新训练或导入。</p>', [
      { label: '取消', fn: closeModal },
      { label: '清空', fn: function () {
        closeModal();
        Champ.store.clear();
        sessionMultiChampSet = false;
        sessionMultiChampPack = null;
        if (typeof window !== 'undefined' && BUILTIN_MULTI_CHAMP) window.EPIRUS_CHAMPION_3P = BUILTIN_MULTI_CHAMP;
        try { localStorage.removeItem('epirus.champion3p'); } catch (e) { /* ignore */ }
        resetMultiChampCache();
        renderChampState();
        if (tierIsChamp(B.diff)) newGame();
      } }
    ]);
  }

  /* 人数 × 血量 → 模式键；modeFor 是唯一映射来源。 */
  function applyAxes() {
    const pl = $('sel-players'), hp = $('sel-hp');
    if (pl) B.players = parseInt(pl.value, 10) || 2;
    B.hp = hp ? (parseInt(hp.value, 10) || 3) : 3;
    B.modeKey = modeFor(B.hp);
    if (hp && hp.value !== String(B.hp)) hp.value = String(B.hp);   // 非法值回落后写回，界面与实际建的模式不许分叉
    refreshSdHints();   // v2.0.1：终局收缩框的灰字提示要跟着模式变（45 / 100 / 关）
  }

  /* ---------- 事件绑定 ---------- */
  function flushPendingDiff() {
    if (!B.pendingDiff) return;
    const next = B.pendingDiff;
    B.pendingDiff = null;
    const sel = $('sel-diff');
    if (sel) sel.value = next;
    if (sel && typeof sel.onchange === 'function') sel.onchange();
  }
  function bind() {
    $('tab-battle').onclick = function () { showTab('battle'); };
    if ($('tab-train')) $('tab-train').onclick = function () { showTab('train'); };
    $('tab-rules').onclick = function () { showTab('rules'); };
    const tabEls = Array.prototype.slice.call(document.querySelectorAll('nav.tabs [role="tab"]'));
    tabEls.forEach(function (el, i) {
      el.onkeydown = function (ev) {
        let next = -1;
        if (ev.key === 'ArrowRight') next = (i + 1) % tabEls.length;
        else if (ev.key === 'ArrowLeft') next = (i - 1 + tabEls.length) % tabEls.length;
        else if (ev.key === 'Home') next = 0;
        else if (ev.key === 'End') next = tabEls.length - 1;
        if (next < 0) return;
        ev.preventDefault();
        tabEls[next].focus();
        tabEls[next].click();
      };
    });
    applyAxes();   // 首屏同步一次（人数/血量 → 模式键）
    $('btn-lastlog').onclick = showLastBattle;
    /* 日志框：留在原 grid 全宽行，收起显示摘要（动作条 + 自动换行事件），展开切换完整日志面板。 */
    const dock = $('logdock'), logBtn = $('btn-logdock'), logBox = $('logbox');
    if (logBtn && dock && logBox) {
      try {
        if (localStorage.getItem('epirus.logOpen') === '1') {
          dock.classList.add('open');
          logBtn.textContent = '收起';
          logBtn.setAttribute('aria-expanded', 'true');
        }
      } catch (e) { /* ignore */ }
      logBtn.onclick = function () {
        const open = dock.classList.toggle('open');
        logBtn.textContent = open ? '收起' : '展开';
        logBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        try { localStorage.setItem('epirus.logOpen', open ? '1' : '0'); } catch (e) { /* ignore */ }
        logBox.scrollTop = logBox.scrollHeight;
      };
    }
    const thBtn = $('btn-ai-thoughts');
    if (thBtn && dock) {
      const syncThoughtsBtn = function (on) {
        B.showThoughts = !!on;
        dock.classList.toggle('show-thoughts', B.showThoughts);
        thBtn.classList.toggle('on', B.showThoughts);
        thBtn.textContent = B.showThoughts ? '🧠 AI 思维：开' : '🧠 AI 思维：关';
        thBtn.setAttribute('aria-pressed', B.showThoughts ? 'true' : 'false');
      };
      try { syncThoughtsBtn(localStorage.getItem('epirus.aiThoughts') === '1'); } catch (e) { syncThoughtsBtn(false); }
      thBtn.onclick = function () {
        syncThoughtsBtn(!B.showThoughts);
        try { localStorage.setItem('epirus.aiThoughts', B.showThoughts ? '1' : '0'); } catch (e) { /* ignore */ }
        if (logBox && dock.classList.contains('open')) logBox.scrollTop = logBox.scrollHeight;
      };
    }
    const syncSfxBtn = function () {
      const b = $('btn-sfx');
      if (!b || !window.EpirusSfx) return;
      const on = window.EpirusSfx.enabled();
      b.textContent = on ? '🔊 音效' : '🔇 静音';
    };
    syncSfxBtn();
    if ($('btn-sfx')) $('btn-sfx').onclick = function () { if (window.EpirusSfx) { window.EpirusSfx.toggle(); syncSfxBtn(); } };
    const startTut = function () {
      if (window.EpirusGuide) window.EpirusGuide.openTutorial(function () {
        if ($('onboard-bar')) $('onboard-bar').classList.add('hidden');
      });
    };
    if (window.EpirusGuide && !window.EpirusGuide.isOnboarded() && $('onboard-bar')) {
      $('onboard-bar').classList.remove('hidden');
    }
    if ($('btn-guide')) $('btn-guide').onclick = startTut;
    if ($('btn-onboard-start')) $('btn-onboard-start').onclick = startTut;
    if ($('btn-matrix')) $('btn-matrix').onclick = function () { if (window.EpirusGuide) window.EpirusGuide.openMatrix(); };
    if ($('btn-onboard-matrix')) $('btn-onboard-matrix').onclick = function () { if (window.EpirusGuide) window.EpirusGuide.openMatrix(); };
    if ($('btn-onboard-dismiss')) $('btn-onboard-dismiss').onclick = function () {
      if (window.EpirusGuide) window.EpirusGuide.markOnboarded();
      if ($('onboard-bar')) $('onboard-bar').classList.add('hidden');
    };
    const sf = $('skill-filter');
    if (sf) {
      sf.addEventListener('click', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
        if (!btn) return;
        if (btn.id === 'btn-inspect-mode') {
          B.inspectMode = !B.inspectMode;
          btn.classList.toggle('on', B.inspectMode);
          buildSkillGrid(); decorateSkillGrid();
          hint(B.inspectMode ? '已开启【点卡看说明】：点击任意技能卡查看详细说明（再点一次开关恢复出招）。' : '已恢复正常出招模式。');
          return;
        }
        const cat = btn.getAttribute('data-cat');
        if (!cat) return;
        B.catFilter = cat;
        const allBtns = sf.querySelectorAll('button[data-cat]');
        for (let i = 0; i < allBtns.length; i++) allBtns[i].classList.toggle('on', allBtns[i].getAttribute('data-cat') === cat);
        decorateSkillGrid();
      });
    }
    const sg = $('skillgrid');
    if (sg) {
      sg.addEventListener('mouseover', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('.skillbtn') : null;
        const k = btn && btn.getAttribute('data-key');
        if (k) showSkillInspect(k);
      });
      sg.addEventListener('focusin', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('.skillbtn') : null;
        const k = btn && btn.getAttribute('data-key');
        if (k) showSkillInspect(k);
      });
    }
    /* v1.6.5：两根轴各自的重开逻辑一样（换局），差别只在 `newGame` 里查出来的 modeKey 不同。 */
    $('sel-players').onchange = function () { newGame(); };
    $('sel-hp').onchange = function () { newGame(); };
    $('sel-diff').onchange = function () {
      if (B.resolvePending) {
        B.pendingDiff = $('sel-diff').value;
        $('sel-diff').value = B.diff;
        hint('当前回合正在结算，难度切换将在结算后生效…');
        return;
      }
      const prev = B.diff;
      const prevPlayers = B.players;
      B.diff = $('sel-diff').value;
      applyPackTypeLock();
      if (B.players !== prevPlayers) {
        hint('已切换为 ' + diffName(B.diff) + '（v7 包上限 ' + V7_MAX_PLAYERS + ' 人，已同步降回 ' + B.players + ' 人重开）');
        return;
      }
      /* 懒加载：换档不换局，但新档的池组成可能不同 ⇒ 先把这个档本局的席位分片加载完，再让玩家出招。 */
      if (B.state && B.state.p) {
        const nt = tierOf(B.diff);
        let draw = null;
        if (nt && nt.pool) {
          const np = poolPlan(B.state, nt, B.players || 2);
          if (np.on && np.draw) draw = np.draw;
        }
        startPoolPackLoad(draw);
      }
      /* §E667：换档**不换局**（这条本来就写着"对局中即时生效"）⇒ 一局可能是两档拼的。
       *   导出的头部若只写开局对手就把"前面 K 回合由 A 打、之后由 B 打"说成"全程由 A 打"，
       *   所以这里当场把换档后的逐席也记一行（开局那一格不动，它记的是开局）。 */
      if (B.state && B.state.p && prev !== B.diff) {
        const oi = aiInfo();
        const nt2 = tierOf(B.diff);
        /* 池档的逐席标签不含剂量，复用 tierEpsLabel（同步 2 人桌 eps2）；非池档时 `seatOppLabel` 已带 ε */
        const dose = (oi.poolDraw && nt2) ? tierEpsLabel(nt2) : '';
        const midIdx = (B.oppMid || []).length;
        noteOppChange(diffName(B.diff) + '：' + seatOppLabel(oi) + dose);
        if (B.packsReady === false && B.packsLoad) {
          const swState = B.state, swDiff = B.diff;
          B.packsLoad.then(function () {
            if (B.state !== swState || B.diff !== swDiff || !B.oppMid || !B.oppMid[midIdx]) return;
            const oi2 = aiInfo();
            const nt3 = tierOf(B.diff);
            const dose2 = (oi2.poolDraw && nt3) ? tierEpsLabel(nt3) : '';
            B.oppMid[midIdx] = B.oppMid[midIdx].replace(/起改 .*$/, '起改 ' + diffName(B.diff) + '：' + seatOppLabel(oi2) + dose2);
          });
        }
      }
      hint(B.packsReady === false
        ? ('难度已切换：' + diffName(B.diff) + '；本档冠军包加载中…')
        : ('难度已切换：' + diffName(B.diff) + '（对局中即时生效）'));
    };
    $('btn-newgame').onclick = newGame;
    /* v1.5.10（用户要求）：清掉本机冠军、改回内置冠军 */
    if ($('btn-champ-reset')) $('btn-champ-reset').onclick = useBuiltinChampion;
    /* v1.5.11：终局收缩参数入口（读回本机上次的值 + 改动即存） */
    loadSd();
    if ($('inp-sd')) $('inp-sd').addEventListener('change', saveSd);
    if ($('inp-sd-dmg')) $('inp-sd-dmg').addEventListener('change', saveSd);
    $('btn-undo').onclick = undo;
    $('btn-exportlog').onclick = exportLog;
    if ($('btn-import')) $('btn-import').onclick = function () { $('file-import').click(); };
    if ($('btn-import-train')) $('btn-import-train').onclick = function () { $('file-import').click(); };
    if ($('btn-train')) $('btn-train').onclick = connectRemoteTrain;
    if ($('btn-stop')) $('btn-stop').onclick = stopRemote;
    if ($('btn-eval')) $('btn-eval').onclick = doEval;
    if ($('btn-export')) $('btn-export').onclick = exportChamp;
    if ($('btn-reset')) $('btn-reset').onclick = resetChamp;
    if ($('btn-train-csv')) $('btn-train-csv').onclick = exportTrainCsv;
    if ($('btn-remote')) $('btn-remote').onclick = resetServerTrain;
    if ($('tr-mode')) {
      syncTrainModeUI();
      const applyPpoPreset = function (preset) {
        if (preset === 'safe') {
          if ($('tr-lr')) $('tr-lr').value = '0.00008';
          if ($('tr-payoff')) $('tr-payoff').value = '0.14';
          if ($('tr-anchorkl')) $('tr-anchorkl').value = '0.065';
        } else if (preset === 'explore') {
          if ($('tr-lr')) $('tr-lr').value = '0.00015';
          if ($('tr-payoff')) $('tr-payoff').value = '0.22';
          if ($('tr-anchorkl')) $('tr-anchorkl').value = '0.04';
        }
      };
      if ($('tr-preset')) {
        $('tr-preset').onchange = function () { applyPpoPreset($('tr-preset').value); };
      }
      for (const pid of ['tr-lr', 'tr-payoff', 'tr-anchorkl']) {
        if ($(pid)) $(pid).addEventListener('input', function () {
          if ($('tr-mode') && $('tr-mode').value === 'ppo' && $('tr-preset')) $('tr-preset').value = 'custom';
        });
      }
      $('tr-mode').onchange = function () {
        const m = $('tr-mode').value;
        if (m === 'supfit') {
          if ($('tr-remote-gens')) $('tr-remote-gens').value = '60';
          if ($('tr-batch')) $('tr-batch').value = '600';
          if ($('tr-lr')) $('tr-lr').value = '0.0004';
        } else if (m === 'ppo') {
          if ($('tr-remote-gens')) $('tr-remote-gens').value = '1000';
          if ($('tr-batch')) $('tr-batch').value = '96';
          if ($('tr-preset')) $('tr-preset').value = 'safe';
          applyPpoPreset('safe');
        } else {
          if ($('tr-remote-gens')) $('tr-remote-gens').value = '1000';
          if ($('tr-batch')) $('tr-batch').value = '48';
          if ($('tr-lr')) $('tr-lr').value = '0.0003';
        }
        syncTrainModeUI();
      };
    }
    $('file-import').onchange = function (ev) { importChamp(ev.target.files && ev.target.files[0]); ev.target.value = ''; };
    window.addEventListener('resize', function () { drawChart(); });
  }

  bind();
  newGame();
  renderChampState();
  // 本地冠军未通过兼容检查时提示一次；内置冠军由页面直接管理。
  const why0 = Champ.store.lastInvalidReason;
  if (why0 && why0.indexOf('builtin-') !== 0) {
    const why = champReasonText(why0);
    if (why) setTimeout(function () { toast('本地冠军包未通过兼容检查，已清除：' + why); }, 300);
  }
})();
