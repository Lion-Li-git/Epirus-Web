/* Epirus — 策略网络 v7：**状态-动作值网络**（零依赖）。
 * 旧版是“每个动作一个 logit、共享同一状态向量”，学不到“按局面选招”。
 * 现在：s = 状态特征，a = **候选**特征；对每个**候选**拼 [s,a] → 小 MLP → 标量，softmax 选候选。
 *
 * v7（v1.5.19，"一次性加全"）三件事，互相配套（见 docs/PARAMS-PLAN.md 与 HANDOFF §3）：
 *  ① **候选 = (技能, 目标, 珠类型)**，不再只是技能 key —— 于是"打谁"和"蓄哪种珠"进了网络
 *     （此前目标是 evo.js 的固定启发式、珠类型是 play.js 写死的 `elec>boom?'boom':'elec'`）。
 *  ② **动作特征 +8**：珠类型 2 + 目标相对 6 ⇒ 同一技能的不同候选才可区分（否则输入逐位相同 ⇒ 永远同分）。
 *  ③ **状态特征 +75**：
 *     · T 关系块（15）：每个玩家的"上一手指向自己/我/别人" —— 让 (actor, skill, target) 三元组可见；
 *     · B 效果快照块（60）：每个玩家 × **12 个"能产生持续效果的技能"各一维**，值=强度/剩余、
 *       符号表示**自己施加(+)/他人施加(−)**（镜面反射复制来的架势、全息套的盾自动落在这里）。
 *     ⇒ "谁身上挂着什么 buff、谁给的"由**一张通用表**生成，不是每加一个 buff 手写一维；
 *       **含义**（反弹架势意味着枪会被弹回）仍然交给网络学。见 docs/METHODOLOGY.md 第 23 条。
 *  · 所有新维度**一律追加在末尾** ⇒ 旧包（v5/v6）用 `shapeOf` 反推形状后按前缀裁剪仍可评测；
 *    游戏侧 `checkPack` 依旧严格（线上包必须重训重发）。
 *  · **实验掩码** `setFeatMask('bead,target,effects,rel')`：形状不变（同一 PACK_VERSION/paramCount），
 *    所以"去掉某几块再加训一版"不必再动版本与包格式。
 */
(function (global) {
  'use strict';
  const R = global.EpirusRules;
  const S = global.EpirusState;
  const X = global.EpirusResolve;      // v7：架势/"技能→效果"的唯一真源在 resolve 侧
  const SK = R.SK;

  // 动作集 = 全部技能（含多人专用 双枪/镜面）；2 人局它们不在 legal 里，不会被选中。
  // 参数维度由 FEAT_N 决定（与 A 无关），故不影响旧冠军包。
  const ACT_KEYS = R.skills.map(function (s) { return s.key; });
  const A = ACT_KEYS.length;
  const HID = 24;
  const OPP_SLOTS = 4;   // v5：最多 5 人局的对手槽位数
  const HIST_K = 3;      // v5：最近 K 步技能历史
  const CAT3 = { energy: 0, attack: 1, defense: 2, special: 3 };
  const PLAYER_SLOTS = OPP_SLOTS + 1;   // v7：自己 + 4 个对手位（T/B 两块按这个数铺开）
  const FEAT_S_V6 = 123;                // v6 的状态维数（历史常量）：v5/v6 包裁剪时的**前缀长度**

  /* ===== v7 · B 块「持续效果快照」的**唯一真源**（14 条）=====
   * 每条 = 一个"能产生持续效果"的东西 + 「怎么从玩家对象读出强度」+「是否他人施加」。
   * **加一个新 buff = 这里加一行**（引擎侧字段本来就存在于 `js/core/state.js` 的 freshPlayer）。
   * 值域约定：0 = 没有；**正 = 自己施加 / 负 = 他人施加** —— 符号本身是信息
   * （"我自己摆的反弹" 与 "镜面反射复制来的反弹" 在真人局里是两回事）。
   * ⚠️ 这里**只报事实**（挂了什么、还剩多少、谁给的），**不判断好坏** —— 含义是网络要学的东西。
   * ⚠️ 与 `js/ui/ui.js` 的状态徽章清单是同一批事实；UI 侧将来应改为消费此表（避免"两处各写一遍"）。 */
  const EFFECTS = [
    ['guardCarry',  false, function (p) { return p.baguaExtra ? 1 : 0; }],                              // 无极变速/架势延续 R21
    ['guardPrev',   false, function (p) { return p.guardNext ? 1 : 0; }],                               // 上回合摆过防御架势
    ['copiedGuard', true,  function (p) { return p.copiedGuard ? 1 : 0; }],                             // N14 复制来的架势（他人技能）
    ['rodGuard',    false, function (p) { return Math.min(p.rodGuard || 0, 3) / 3; }],                  // R31 避雷针免雷窗口（剩余）
    ['fireWeak',    false, function (p) { return (p.fireWeakNow || p.fireWeakNext) ? 1 : 0; }],         // R22 藤甲火弱
    ['mine',        false, function (p) { return p.mineArmed ? 1 : 0; }],                               // R38 地雷已布
    ['tauntActive', false, function (p) { return p.tauntActive ? 1 : 0; }],                             // R41/R54 被挑衅
    ['tauntPend',   false, function (p) { return p.tauntPending ? 1 : 0; }],                            // 已宣告、待结算
    ['nightmare',   false, function (p) { return p.nightmare ? 1 : 0; }],                               // R50 梦魇
    ['vampire',     false, function (p) { return p.vampire ? 1 : 0; }],                                 // R47 吸血鬼公爵
    ['revive',      false, function (p) { return p.reviveNext ? 1 : 0; }],                              // R48 回魂
    ['infinite',    false, function (p) { return p.infiniteEnergy ? 1 : 0; }],                          // 回魂·无限能量
    ['stickers',    true,  function (p) { return Math.min(p.stickers ? p.stickers.length : 0, 4) / 4; }], // R34/R44 符咒（他人贴的）
    ['chains',      true,  function (p) { return Math.min(p.chains ? p.chains.length : 0, 3) / 3; }]     // R45 铁索（他人连的）
  ];

  /* ===== v7 · 实验掩码（**只改特征取值，不改形状**）=====
   * `setFeatMask('bead,target')` = 只开这两块、其余恒 0（等价于"没有这些特征"），
   * 但 `PACK_VERSION` / `paramCount` / 包格式**一字不变** ⇒ 对照臂不必再升版本、不必重发包格式。
   * 传 null/undefined/'all' = 全开（默认）。 */
  let MASK = { bead: true, target: true, effects: true, rel: true };
  const MASK_KEYS = ['bead', 'target', 'effects', 'rel'];
  function setFeatMask(spec) {
    if (spec == null || String(spec).trim() === '' || String(spec).trim() === 'all') {
      MASK = { bead: true, target: true, effects: true, rel: true };
      return Object.assign({}, MASK);
    }
    const want = {};
    String(spec).split(',').map(function (s) { return s.trim(); }).filter(Boolean)
      .forEach(function (s) { if (MASK_KEYS.indexOf(s) >= 0) want[s] = true; });
    const next = {};
    MASK_KEYS.forEach(function (k) { next[k] = !!want[k]; });
    MASK = next;
    return Object.assign({}, MASK);
  }
  function featMask() { return Object.assign({}, MASK); }

  /* ===== §E340（用户 ⑦）全息屏障 → 原型制御 的映射档（**默认关 ⇒ 出厂形状逐字不变**）=====
   * 卡面事实（`js/core/rules.js` 里 `mk(SK.HOLO, '全息屏障', …, 'other', {desc:'给目标施加一回合"原型制御"'})`）：
   *   `holo` 的作用**就是**"给别人上一回合原型制御"，而且它 `target:'other'`、**不能给自己**
   *   （v1.5.37 那条已把"给自己"这个幻影选项删掉：自保用的是 `proto` 那张卡）。
   *   ⇒ 选 holo 在结构上等于"把原型制御白送对手"。promote 侧那条硬门槛（`HOLO_GIFT_MAX = 6`）判的正是它，
   *     而统一尺上恒为第 1 的 `v7beadseed-82` 实测 17.3 次/局被这条挡死、从没上过槽（§E305）。
   * 三档：
   *   'off'   默认，一字不改；
   *   'proto' 这一次要送盾 ⇒ 换成**给自己上原型制御**（`proto` 在本次候选里就有）；换不到就按 'drop' 走；
   *   'drop'  只禁不换（对照档）：分不清增益来自"不送盾"还是"来自自盾"时看它。
   * ⚠ 这是**决策期**的改写：不动包、不动卡面、不动网络形状 ⇒ 同一份权重在两档下是同一枚包的两个玩法，
   *   所以两档读数必须成对给，不许拿 'proto' 的读数去冒充出厂读数。 */
  let H2P = 'off';
  const H2P_KEYS = ['off', 'proto', 'drop'];
  function setHolo2Proto(v) {
    const s = (v == null || String(v).trim() === '') ? 'off' : String(v).trim();
    if (H2P_KEYS.indexOf(s) < 0) {
      throw new Error('EPIRUS_HOLO2PROTO 只认 off|proto|drop，收到 "' + v + '" ⇒ 含糊值不许当"没写"');
    }
    H2P = s; return H2P;
  }
  function holo2Proto() { return H2P; }

  function catOf(key) { return key ? (CAT3[R.byKey[key].cat] + 1) / 4 : 0; }
  function priOf(key) { return key ? (R.byKey[key].pri != null ? R.byKey[key].pri : 3) / 5 : 0; }
  function idxOf(key) { return key ? R.skills.findIndex(function (s) { return s.key === key; }) / R.skills.length : 0; }
  function cdCount(p) { return Object.keys(p.cooldown).filter(function (k) { return p.cooldown[k] > 0; }).length; }

  /* ---- N 人：对手聚合（N=2 时退化为唯一对手，保证 2 人冠军特征不变） ----
   * minHp = 最脆对手血量；maxEp = 最大能量；threat = 能量最高的对手（用它的 lastSkill 类特征）；
   * any(f) = 任一对手满足（威胁信号）；sum(f) = 对手求和。 */
  function oppAgg(state, pid) {
    const opps = [];
    for (let i = 0; i < state.p.length; i++) {
      if (i !== pid && state.p[i].hp > 0) opps.push(state.p[i]);
    }
    if (!opps.length) {
      for (let i = 0; i < state.p.length; i++) { if (i !== pid) { opps.push(state.p[i]); break; } }
    }
    let minHp = Infinity, maxEp = -1, threat = opps[0];
    for (const o of opps) {
      if (o.hp < minHp) minHp = o.hp;
      if (o.ep > maxEp) { maxEp = o.ep; threat = o; }
    }
    if (minHp === Infinity) minHp = 0;
    if (maxEp < 0) maxEp = 0;
    return {
      n: opps.length,
      minHp: minHp,
      maxEp: maxEp,
      threat: threat,
      any: function (f) { let m = 0; for (const o of opps) { const v = f(o); if (v > m) m = v; } return m; },
      sum: function (f) { let t = 0; for (const o of opps) t += f(o); return t; }
    };
  }

  /* ---- v5：对手槽位（存活 → 血量升序 → pid，稳定排序：槽 0 = 最可能被杀的）---- */
  /* v1.5.51：**每次决策内一次**的随机键（用于并列排序），按 state+round 缓存。
   * 同一决策内所有调用（featuresV7/actionFeatures/多候选打分）拿到同一组键 ⇒ 特征一致；
   * 跨决策重新洗牌 ⇒ 与 pid、回合都不可预测 ⇒ 学不出"打槽位 0"的习惯。 */
  function __slotHash(salt, round, i) {
    let h = (salt ^ Math.imul(round | 0, 0x9e3779b9) ^ Math.imul(i | 0, 0x85ebca6b)) >>> 0;
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0;
    h ^= h >>> 13; h = Math.imul(h, 0x297a2d39) >>> 0; h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  /* v1.5.52：槽位顺序 = **纯函数哈希**（salt, round, i），**不再借策略的采样随机流**。
   * v1.5.51 的 slotRand 借 __rng() ⇒ ① 消耗采样流；② 任何"特征调用时机/次数"变化都会扰动它
   * ⇒ 特征对隐藏状态敏感，实测把 D22（蓄能珠类型不得泄漏给对手）踩红。
   * 现在：纯函数 ⇒ 决策内一致、不消耗任何随机流、D22 安全；
   * salt 每局不同（首次使用时从该局 rng 抽一次；无 rng 则 0）⇒ 跨局不可预测 ⇒ 学不出"槽位 0 = 某座"（L7）。 */
  /* 盐 = **调用方输入**（`state.slotSalt`，缺省 0）。三条约束同时满足：
   *  ① 不消耗任何随机流（借流会扰动采样/对局：v1.5.51 借 __rng 踩红 D22，借 state.rng 踩红 D26）；
   *  ② 纯函数 ⇒ 同一决策内一致、可复现（"同种子同结果"；计数器盐会让同种子两局不同 ⇒ 踩红 D13）；
   *  ③ 跨局不可预测由调用方负责（每局传不同盐）⇒ 学不出"槽位 0 = 某座"（L7）。 */
  function slotRand(i, state) {
    const salt = (state && state.slotSalt != null) ? (state.slotSalt >>> 0) : 0;
    return __slotHash(salt, state ? (state.round | 0) : 0, i | 0);
  }

  function oppSlots(state, pid) {
    const a = [];
    for (let i = 0; i < state.p.length; i++) if (i !== pid && state.p[i].hp > 0) a.push(i);
    /* v1.5.51（复核 §3 + 本会话实测）：并列**不得有任何确定性的身份映射**。
     * 历史与实测：
     *   · 旧版 `x - y`（pid 升序）⇒ 开局同血时"槽位 0"永远是 0 号座 ⇒ 上线冠军 **0 号座夺冠 81%**；
     *   · v1.5.46 改成"按回合起点轮转" ⇒ **仍不对**：每回合"回合起点玩家"占所有人的槽位 0，
     *     策略学出"打槽位 0"⇒ **回合起点被集火**；而第 1 回合的起点就是 0 号座 ⇒
     *     实测 0 号座**死亡次数 45~48/50（其他座 34~42）、夺冠率 3~9%**（提高温度也不消失 ⇒ 非协调假象）。
     * 正解（L7 教训的完整含义）：**槽位顺序必须不可预测** —— 并列用**每次决策内一次的随机洗牌**
     * （同一次决策内一致：按 state+round+pid 缓存；跨座位/回合不可预测：与 pid、回合都无关）。
     * 这样"打槽位 0"不再是可利用的习惯，各座对称。 */
    a.sort(function (x, y) { const d = state.p[x].hp - state.p[y].hp; return d !== 0 ? d : slotRand(x, state) - slotRand(y, state); });
    return a;
  }

  /* ---- v5：行动历史（从 events 反查，带决策级缓存）---- */
  const HIST_SCAN = 240;
  let histCache = { state: null, round: -1, evLen: -1, map: null };
  function skillHistory(state, pid, k) {
    const out = [];
    const from = Math.max(0, state.events.length - HIST_SCAN);
    for (let i = state.events.length - 1; i >= from && out.length < k; i--) {
      const e = state.events[i];
      if (e.type === 'action' && e.pid === pid && e.outcome === 'ok') out.push(e.key);
    }
    while (out.length < k) out.push(null);
    return out;   // out[0] = 最近一步
  }
  /* 连续同招：开头连续相同的比例 0..1 */
  function streakOf(h) {
    if (!h || !h.length || !h[0]) return 0;
    let n = 1;
    for (let i = 1; i < h.length; i++) { if (h[i] === h[0]) n++; else break; }
    return n / h.length;
  }
  function historiesFor(state, pid) {
    if (histCache.state !== state || histCache.round !== state.round || histCache.evLen !== state.events.length) {
      histCache = { state: state, round: state.round, evLen: state.events.length, map: {} };
    }
    if (!histCache.map[pid]) {
      const slots = oppSlots(state, pid);
      const opp = [];
      for (let i = 0; i < OPP_SLOTS; i++) opp.push(slots[i] != null ? skillHistory(state, slots[i], HIST_K) : []);
      histCache.map[pid] = { me: skillHistory(state, pid, HIST_K), opp: opp };
    }
    return histCache.map[pid];
  }

  /* ---- 状态特征（pid 视角，全部公开信息） ---- */
  function featuresV7(state, pid) {
    const me = state.p[pid];
    const agg = oppAgg(state, pid);
    const op = agg.threat;                 // 威胁最大的对手（N=2 时 = 唯一对手）
    const anyOp = agg.any;
    const hp = state.mode.hp;
    const curseOnMe = me.stickers.length;
    const curseByMe = agg.sum(function (o) {
      return o.stickers.filter(function (st) { return st.owner === pid; }).length;
    });
    const base = [
      me.hp / hp, agg.minHp / hp,
      Math.min(me.ep, 12) / 12, Math.min(agg.maxEp, 12) / 12,
      Math.min(me.elec, 1), Math.min(me.boom, 1),
      /* v1.5.15 修**信息泄漏**（用户报的 bug）：`蓄能` 选电珠还是爆珠**只有本人知道**，
       * 别人只知道"有人蓄能了" ⇒ 对手的珠**类型**绝不能进特征（原来这里是
       * `anyOp(o.elec) / anyOp(o.boom)`，等于把类型直接告诉 AI）。两个槽位保留、语义换成**公开信息**：
       * ①"有对手持珠（类型未知）" ②"有对手刚蓄能"。槽位数不变 ⇒ 老权重仍可加载（但行为会变，必须重测）。 */
      anyOp(function (o) { return (o.elec || o.boom) ? 1 : 0; }), anyOp(function (o) { return o.lastSkill === SK.CHARGE ? 1 : 0; }),
      idxOf(me.lastSkill), catOf(me.lastSkill), priOf(me.lastSkill),
      idxOf(op.lastSkill), catOf(op.lastSkill), priOf(op.lastSkill),
      // 「上一招无效」显式编码
      me.lastSkill ? 0 : 1, op.lastSkill ? 0 : 1,
      me.ringStreak / 3, anyOp(function (o) { return o.ringStreak; }) / 3,
      /* (a) 千问方案：**自己**是否正好跨得过聚能环启动线（费用 3）。
       * 价值不是"告诉它能攒"，而是让"跨过 3"成为可被 value 区分的**离散事件**——
       * 否则 ep 是连续输入，网络只能学出单调的"钱越多越好"，学不到"3 是质变点"。 */
      (me.ep >= 3 && me.ringStreak === 0) ? 1 : 0,
      (me.cannonCount % 3) / 3, anyOp(function (o) { return o.cannonCount % 3; }) / 3,
      Math.min(cdCount(me), 6) / 6, Math.min(anyOp(cdCount), 6) / 6,
      me.mineArmed ? 1 : 0, anyOp(function (o) { return o.mineArmed ? 1 : 0; }),
      me.tauntActive ? 1 : 0, anyOp(function (o) { return o.tauntActive ? 1 : 0; }),
      me.tauntPending ? 1 : 0, anyOp(function (o) { return o.tauntPending ? 1 : 0; }),
      Math.min(curseOnMe, 4) / 4, Math.min(curseByMe, 4) / 4,
      me.guardNext ? 1 : 0, anyOp(function (o) { return o.guardNext ? 1 : 0; }),
      me.baguaExtra ? 1 : 0, anyOp(function (o) { return o.baguaExtra ? 1 : 0; }),
      me.fireWeakNext ? 1 : 0, me.fireWeakNow ? 1 : 0,
      anyOp(function (o) { return o.fireWeakNext ? 1 : 0; }), anyOp(function (o) { return o.fireWeakNow ? 1 : 0; }),
      (me.chains && me.chains.length) ? 1 : 0, anyOp(function (o) { return (o.chains && o.chains.length) ? 1 : 0; }),
      me.nightmare ? 1 : 0, anyOp(function (o) { return o.nightmare ? 1 : 0; }),
      me.vampire ? 1 : 0, anyOp(function (o) { return o.vampire ? 1 : 0; }),
      me.vampHeal > 0 ? 1 : 0, anyOp(function (o) { return o.vampHeal > 0 ? 1 : 0; }),
      me.reviveNext ? 1 : 0, anyOp(function (o) { return o.reviveNext ? 1 : 0; }),
      me.infiniteEnergy ? 1 : 0, anyOp(function (o) { return o.infiniteEnergy ? 1 : 0; }),
      Math.min(me.rodGuard, 3) / 3, Math.min(anyOp(function (o) { return o.rodGuard; }), 3) / 3,
      /* v1.4.0：分母跟本局实际上限走 —— 5 血模式下 round/60 会超出 [0,1] 的训练分布。
       * multi 模式没有 maxRounds ⇒ 仍是 /60，已有冠军包的读数逐位不变。 */
      state.round / ((state.mode && state.mode.maxRounds) || R.MAX_ROUNDS),
      Math.max(-1, Math.min(1, (me.ep - agg.maxEp) / 12)),
      // ---- 前摇威胁（任一对手）----
      anyOp(function (o) { return (o.elec > 0 && o.ep >= 2) ? 1 : 0; }),   // 电磁炮前摇
      agg.maxEp >= 5 ? 1 : 0,                                              // 大雷前摇
      anyOp(function (o) { return ((o.boom > 0 && o.ep >= 1) || (o.lastSkill === SK.LASER_EYE && o.ep >= 2)) ? 1 : 0; }),
      anyOp(function (o) { return (o.ep >= 3 && o.ringStreak === 0) ? 1 : 0; }),
      agg.maxEp >= 2 ? 1 : 0,                                              // 穿透攻击前摇
      anyOp(function (o) { return o.lastSkill === SK.CHARGE ? 1 : 0; }),
      me.hp <= 1 ? 1 : 0,
      agg.minHp <= 1 ? 1 : 0
    ];
    // ---- v5 ①：每个对手一个槽位（10 维/槽 × 4）----
    const slotPids = oppSlots(state, pid);
    for (let si = 0; si < OPP_SLOTS; si++) {
      const opid = slotPids[si];
      const op = (opid != null) ? state.p[opid] : null;
      if (!op) { for (let z = 0; z < 10; z++) base.push(0); continue; }
      base.push(
        1,                                  // 存活
        op.hp / hp,                         // 各自血量（不再只有 min）
        Math.min(op.ep, 12) / 12,           // 各自ジ
        (op.elec || op.boom) ? 1 : 0, (op.lastSkill === SK.CHARGE) ? 1 : 0,   // v1.5.15：持珠（类型未知）/ 刚蓄能 —— 不再泄漏类型
        idxOf(op.lastSkill), catOf(op.lastSkill), op.lastSkill ? 0 : 1,
        op.ep >= 2 ? 1 : 0, op.ep >= 5 ? 1 : 0         // 穿透 / 大雷 前摇
      );
    }
    // ---- v5 ②：最近 K 步技能历史（自己 + 各槽位）+ 连续同招 ----
    const hist = historiesFor(state, pid);
    for (let t = 0; t < HIST_K; t++) base.push(idxOf(hist.me[t]));
    base.push(streakOf(hist.me));
    for (let si = 0; si < OPP_SLOTS; si++) {
      const h = hist.opp[si] || [];
      for (let t = 0; t < HIST_K; t++) base.push(idxOf(h[t] || null));
      base.push(streakOf(h));
    }
    /* ===== v7 新增：**一律追加在末尾**（旧包按前缀裁剪；插在中间会让 v6 前缀错位）=====
     * slotOf(i)：i=0 是自己，1..OPP_SLOTS 是 v5 那套"血量升序"的对手槽。空位填 0 ⇒ 长度恒定。 */
    const slotOf = function (i) { return i === 0 ? pid : slotPids[i - 1]; };
    // ---- T 关系块：上一手"谁对谁"——(actor, skill, target) 三元组里缺的 target 侧 ----
    for (let i = 0; i < PLAYER_SLOTS; i++) {
      const q = (slotOf(i) != null) ? state.p[slotOf(i)] : null;
      if (!q || !MASK.rel) { base.push(0, 0, 0, 0); continue; }
      const lt = (q.lastTarget != null) ? q.lastTarget : null;
      base.push(
        (lt === q.id) ? 1 : 0,                                // 指向自己 ⇒"自己给自己上架势/buff"
        (lt === pid) ? 1 : 0,                                 // 指向我
        (lt != null && lt !== q.id && lt !== pid) ? 1 : 0,    // 指向别人（多人局"他们互相在打"）
        idxOf(q.copiedGuard)                                  // ② 他这一手镜面反射复制到了哪张卡（0=没有）
      );
    }
    // ---- B 块：持续效果快照（值 = 强度/剩余；**符号 = 自施(+) / 他施(−)**）----
    for (let i = 0; i < PLAYER_SLOTS; i++) {
      const q = (slotOf(i) != null) ? state.p[slotOf(i)] : null;
      for (let e = 0; e < EFFECTS.length; e++) {
        if (!q || !MASK.effects) { base.push(0); continue; }
        const mag = EFFECTS[e][2](q);
        base.push(mag === 0 ? 0 : (EFFECTS[e][1] ? -mag : mag));
      }
    }
    return base;
  }
  /* ===== P0：旧版存档兼容 =====
   * 问题：FEAT_S/PACK_VERSION 是模块全局，一个进程只能有一种网络形状 →
   * 升 v6 后 7 个 v5 实验存档全变砖，A/B 工具链（econ-eval ③）直接失效，
   * 五次失败结论无法复现对照。
   * 解法（千问方案）：形状从 **params.length 反推**——
   *   paramCount = HID*FEAT_N + HID + HID + 1  ⇒  FEAT_N = (len - 2*HID - 1)/HID
   * v7 起**必须按表查**：v7 连 FEAT_A 也变了，只反推出 featN **无法决定"状态段/动作段"的切分点**
   * （切错 = 静默错位 —— 正是这套机制存在的理由）。表里列出每个历史版本的 (featS, featA)。
   * 于是同一进程可同时评测多代形状；**游戏侧 checkPack 仍严格拒绝**（只放宽工具侧 unpack）。 */
  const VER_SHAPES = [
    { v: 6, featS: FEAT_S_V6, featA: 14 },
    { v: 5, featS: FEAT_S_V6 - 1, featA: 14 }
  ];
  function paramsOf(featS, featA) { return HID * (featS + featA) + HID + HID + 1; }
  function shapeOf(params) {
    /* ===== 冠军包 2.0（v:91）的**版本门控分派**（10-30 晚，千问）=====
     * 只有 `o.v === 92` 的容器 / 带 `params.p2` 的张量才走 `EpirusPolicy2`，其余路径**一行算术都不改**（v7 逐字不变）。
     * ⚑ v:91（代 2）曾在名单里：Stage B 删 qHead 后段表与它不同形 ⇒ 同一个 v 会指两种网络，所以整体退役，不是留个"兼容开关"。
     * ⚑ 为什么连 `shapeOf` 都要认：`evo.js` 的 `LEGACY(params)` 写的是 `!sh || sh.legacy === true` ⇒
     *   6122 长的 2.0 张量在这里返回 null 就会被判成"旧包"，于是走 v7 那台**键 + 启发式目标**的打分器：
     *   症状不是崩，而是"AI 照打、打的不是这枚包"（本仓最贵的那一族：坏了不红）。验收见 `tools/proto2/browser-parity.mjs`。 */
    if (params && params.p2) {
      const P2 = global.EpirusPolicy2;
      if (!P2) throw new Error('params 是 2.0 张量（带 p2 布局）但 `js/train/policy2.js` 没加载 ⇒ 不许退回 v7 打分器');
      /* 代 3 唯一 ⇒ v 就是那一个数（写死 91 会把代 3 的包标成代 2，跨代对账时就是假对照） */
      return { v: P2.V_GEN3, featS: 0, featA: 0, featN: 0, legacy: false, p2: true };
    }
    const n = params.length;
    if (n === paramCount()) return { v: PACK_VERSION, featS: FEAT_S, featA: FEAT_A, featN: FEAT_N, legacy: false };
    for (let i = 0; i < VER_SHAPES.length; i++) {
      const s = VER_SHAPES[i];
      if (n === paramsOf(s.featS, s.featA))
        return { v: s.v, featS: s.featS, featA: s.featA, featN: s.featS + s.featA, legacy: true };
    }
    const featN = (n - HID - HID - 1) / HID;
    if (featN > 0 && Number.isInteger(featN) && featN > FEAT_A)
      return { v: 0, featS: featN - FEAT_A, featA: FEAT_A, featN: featN, legacy: true };
    return null;
  }

  /* v5 特征向量 = v6 去掉"自己跨得过环启动线"那一维。
   * 下标用**运行时探测**而非硬编码：把 me.ringStreak 从 0 改到 3，
   * 唯一"由 1 变 0"的那一维就是它。 */
  let RING_SELF_IDX = -2;
  function ringSelfIdx() {
    if (RING_SELF_IDX !== -2) return RING_SELF_IDX;
    RING_SELF_IDX = -1;
    const mk = function (rs) {
      const st = S.createState('multi', { next: function () { return 0.5; } }, 2);
      st.p[0].ep = 3; st.p[0].ringStreak = rs;
      return featuresV7(st, 0);
    };
    const a = mk(0), b = mk(3);
    for (let i = 0; i < a.length; i++) if (a[i] - b[i] > 0.5) { RING_SELF_IDX = i; break; }
    return RING_SELF_IDX;
  }
  /* v7 的新维度全部追加在 123 之后 ⇒ 前缀 123 就是当年的 v6 向量（逐位相同）。 */
  function features(state, pid, featS) {
    const x = featuresV7(state, pid);
    if (featS == null || featS >= x.length) return x;
    if (featS === FEAT_S_V6) return x.slice(0, FEAT_S_V6);          // v6 包：砍掉全部 v7 新维度
    if (featS === FEAT_S_V6 - 1) {                                   // v5 包：再砍掉"跨得过环启动线"那一维
      const i = ringSelfIdx();
      const y = x.slice(0, FEAT_S_V6);
      if (i >= 0 && i < y.length) y.splice(i, 1);
      return y;
    }
    return x.slice(0, featS);
  }
  /* 一次决策里 `features()` 会被每个候选各调一次（旧代码就是这样）⇒ 加**决策级缓存**：
   * 候选数从 v6 的 ~10 涨到 v7 的 ~40-80，不缓存的话状态向量会被重算几十遍（v7 的 B 块还不便宜）。 */
  let MASK_STAMP = 0;
  let FV_CACHE = { state: null, round: -1, evLen: -1, key: '', stamp: -1, vec: null };
  function stateVec(state, pid, featS) {
    const k = pid + ':' + featS;
    if (FV_CACHE.state === state && FV_CACHE.round === state.round && FV_CACHE.evLen === state.events.length
      && FV_CACHE.key === k && FV_CACHE.stamp === MASK_STAMP) return FV_CACHE.vec;
    const v = features(state, pid, featS);
    FV_CACHE = { state: state, round: state.round, evLen: state.events.length, key: k, stamp: MASK_STAMP, vec: v };
    return v;
  }

  const FEAT_S = featuresV7(S.createState('multi', { next: Math.random }), 0).length;

  /* ---- 动作特征（**候选**视角）：该候选在"当前局面"下的属性/代价/克制/目标关系 ----
   * `cand` = {key, target, target2, bead}（v7）。只传 key 时两个新块恒 0 ⇒ 旧口径（2P/工具）逐位不变。 */
  function actionFeatures(state, pid, key, cand) {
    const p = state.p[pid];
    const def = R.byKey[key];
    const cost = S.computeCost(state, pid, key);
    const c = cost.ok && typeof cost.ep === 'number' ? cost.ep : (def.cost || 0);
    const base = [
      p.infiniteEnergy ? 0 : Math.max(-1, Math.min(1, (p.ep - c) / 12)),  // 可负担余量
      cost.ok ? 1 : 0,                 // 当前是否可正常施展
      Math.min(c, 6) / 6,              // 相对费用
      R.ATK_EFFECT.indexOf(key) >= 0 ? 1 : 0,   // 攻击向
      R.GUARD_FAMILY.indexOf(key) >= 0 ? 1 : 0, // 防御向
      R.LIGHTNING.indexOf(key) >= 0 ? 1 : 0,    // 雷系
      (def.dmg ? def.dmg.amt : 0) / 3,          // 期望伤害
      def.pierce.defense ? 1 : 0, def.pierce.reflect ? 1 : 0, def.pierce.transfer ? 1 : 0,
      catOf(key),
      def.target === 'enemy' ? 1 : 0,
      def.target === 'self' ? 1 : 0,
      def.continuous ? 1 : 0
    ];
    /* ===== v7：**候选特有**维度（同样追加在末尾）===== */
    const bead = (cand && cand.bead) ? cand.bead : null;
    if (MASK.bead) base.push(bead === 'elec' ? 1 : 0, bead === 'boom' ? 1 : 0);
    else base.push(0, 0);
    const tid = (cand && cand.target != null && state.p[cand.target]) ? cand.target : null;
    /* ⚠️ qoder-research 0920（RESEARCH-LOG §9 · D108 守门）：这里**必须**用 `== null` 判"无目标"。
     * 旧写法 `!tid` 把**合法目标 0 号座**（falsy）也判成无目标 ⇒ "打 0 号"的候选拿到一整个
     * 全零特征块（= "hp0/ep0 的软目标"），而其他目标拿到真值 —— 座位身份经由候选特征泄漏进网络。
     * 实测（镜像自对局 120 局 × 3 种盐配置）：**每一局第一个死的都是 0 号座（120/120）**，
     * 且只在"会瞄准"的包里发作到极端（Q1/课程系偏座 33~44pt 的真凶；线上包轻度 10~15pt）。
     * 守门：`np-test D108`（镜像等性价对测试：座1→0 与 座0→1 的 actionFeatures 必须逐位相等）。
     * ⚠️ 语义修正会让**在旧语义下训出的包**行为偏移（policy.js 在指纹清单里 ⇒ D16 要求两包 meta 重记），
     *   处理口径与 R61/v1.5.129 完全同款：先重记、重训臂一律在新语义下跑。 */
    if (tid == null || !MASK.target) { for (let z = 0; z < 6; z++) base.push(0); return base; }
    const t = state.p[tid], hpm = state.mode.hp;
    let minHp = Infinity;
    for (let i = 0; i < state.p.length; i++) {
      if (i !== pid && state.p[i].hp > 0 && state.p[i].hp < minHp) minHp = state.p[i].hp;
    }
    /* ===== v1.5.116（**用户实盘"无根据的突然集火"的根因**）=====
     * 这一维原本是 `(X && X.guardOf(state, tid)) ? 1 : 0` —— 看起来是"目标身上有架势 ⇒ 打他会被挡/被弹"，
     * 但**决策时刻它恒为 0**（实测：`X.guardOf(state, 0)` 在每一步都返回 null）：
     *   · `guardOf` 读的是 `state.actions`（**本回合**的出手）；
     *   · 而每回合开始 `startTurn` 会把 actions 清成 `[null,null,…]`，`Play.autoGameN` 又是
     *     **先收集全部 picks、再统一施加** ⇒ 任何座位在**选择的那一刻**，actions 里谁都还没有东西。
     * ⇒ **死特征**：AI 根本看不见"谁会摆架势挡我"，于是会出现多个座位一起把狙击/大雷砸进一个
     *   挂着原型制御/反弹的对手（用户日志 `results/epirus-battle-22回合.txt:28-33` 三席同狙一人、三发全被挡）。
     * 改用**决策时刻真的存在**的信号（与状态特征 `anyOp(o => o.guardNext)` 同源，只是**按目标拆开**）：
     *   `guardNext` = 该目标上一回合摆过防御架势（可预测"他大概还会守"）；
     *   `baguaExtra`（无极变速第二回合的八卦阵延续）/ `copiedGuard`（镜面复制来的架势）= **延续性**架势
     *   ⇒ 这两项在本回合真的会生效，属于"打他会被挡"的硬信号。
     * ⚠️ 语义变了（旧权重下它恒为 0 ⇒ 这一维的权重从未受过训练）⇒ **必须重训后才用于线上**。 */
    const tgtGuard = (t.guardNext || t.baguaExtra || t.copiedGuard) ? 1 : 0;
    base.push(
      t.hp / hpm,                                   // 目标血量
      Math.min(t.ep, 12) / 12,                      // 目标ジ
      (t.hp <= 1) ? 1 : 0,                          // 收割窗口（0.5 血也算）
      (t.ep >= 2) ? 1 : 0,                          // 目标有前摇 ⇒ 该压他
      tgtGuard,                                     // 目标带架势（v1.5.116：改用决策时刻可得的信号）
      (t.hp <= minHp + 1e-9) ? 1 : 0                // 目标是最脆的那个（集中火力）
    );
    return base;
  }
  const FEAT_A = actionFeatures(S.createState('multi', { next: Math.random }), 0, SK.GUN, null).length;
  const FEAT_N = FEAT_S + FEAT_A;

  /* ---- 参数（Flat64）与遗传算子 ---- */
  /* 可播种 RNG（**工具链修复**）：原先 randn 直接用 Math.random()，
   * 而训练里 `it.seed` 只影响**评估**种子 ⇒ 初始化/变异完全不可复现，A/B 两轮无法配对。
   * 默认仍是 Math.random（浏览器与游戏路径一字不变）；训练侧可 setRng(mulberry32(...))。 */
  let __rng = Math.random;
  function setRng(f) { __rng = (typeof f === 'function') ? f : Math.random; }
  function randn() {
    let u = 0, v = 0;
    while (u === 0) u = __rng();
    while (v === 0) v = __rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function paramCount() { return HID * FEAT_N + HID + HID + 1; } // W1(H*N)+b1(H)+W2(H)+b2(1)
  function makePolicy(scale) {
    const p = new Float64Array(paramCount());
    for (let i = 0; i < p.length; i++) p[i] = randn() * (scale || 0.25);
    return p;
  }
  /* v1.8.45（11-06 夜，C4-1）：**复制权重必须连 `legacyFrom` 一起带**。
   * `Float64Array.slice()` 只拷数值 ⇒ 旧包的形状标记在训练管线第一代就丢
   * （`isLegacyChooser` 读不到 ⇒ 旧包被按 v7 候选口径评分/选拔——v1.5.64 建 `lv` 防线要防的就是这个）。
   * 复制点（本函数 / embedLegacy / evo 的 seedChampion）都走这里；新增复制点也必须走它。 */
  function copyParams(p) {
    const q = p.slice();
    if (p && p.legacyFrom != null) q.legacyFrom = p.legacyFrom;
    return q;
  }
  function mutatePolicy(p, sigma) { const q = copyParams(p); for (let i = 0; i < q.length; i++) q[i] += randn() * sigma; return q; }
  function crossover(a, b) { const c = new Float64Array(a.length); for (let i = 0; i < c.length; i++) c[i] = __rng() < 0.5 ? a[i] : b[i]; return c; }

  /* ---- (s,a) 值网络：value(state,pid,key,params[,sh][,cand]) ----
   * v7：`sh.featA` 决定动作段宽度（v5/v6 = 14、v7 = 22）；`cand` 提供目标/珠类型。
   * 不传 `cand` 时新维度恒 0 ⇒ 旧口径（2P 路径 / 老工具）读数逐位不变。 */
  function value(state, pid, key, params, sh, cand) {
    if (params && params.p2) throw new Error('2.0 结构没有 v7 这种 (s,a) 单点 value()：请走 forwardCands/chooseCandidates（逐候选集合打分）。' +
      '走到这里说明有代码在按 v7 偏移切 2.0 权重（信念搜索的 beam/`BELIEF_TIE=1` 两条路都会到这里）⇒ 宁可当场抛，不许静默错切。' +
      '训练侧同一句话由 tools/proto2/arch2.mjs 说；产品侧这份由本文件说，两处同文由 browser-parity 的 P6 对账。');
    const S_ = sh ? sh.featS : FEAT_S;
    const N = sh ? sh.featN : FEAT_N;
    const A_ = sh ? sh.featA : FEAT_A;
    const x = stateVec(state, pid, S_);
    const af = actionFeatures(state, pid, key, cand);
    const W1 = 0, B1 = HID * N, W2 = B1 + HID, B2 = W2 + HID;
    let v = params[B2];
    const h = new Float64Array(HID);
    for (let j = 0; j < HID; j++) {
      let s = 0;
      const base = W1 + j * N;
      for (let i = 0; i < S_; i++) s += params[base + i] * x[i];
      for (let i = 0; i < A_; i++) s += params[base + S_ + i] * (i < af.length ? af[i] : 0);
      s += params[B1 + j];
      h[j] = s > 0 ? s : 0; // ReLU
      v += params[W2 + j] * h[j];
    }
    return v;
  }

  /* ===== v7 性能：候选打分要"状态段预计算" =====
   * 候选数从 v6 的 ~10（技能）涨到 v7 的 ~56（技能×目标 + 蓄能×2）⇒ 每个候选都重算
   * `W1·[x | a]` 会让训练慢近 10×。状态段 `W1·x` 与候选无关 ⇒ 每个决策只算一次，
   * 每个候选只补动作段那 `A_` 项。**加法顺序保持"先状态、后动作、最后 b1"**，
   * 与 `value()` 逐位一致（否则同一策略在训练/评测两条路径上会有 1e-16 级差异，A/B 不可复现）。 */
  let PRE_CACHE = { state: null, round: -1, evLen: -1, pid: -1, stamp: -1, sh: null, params: null, h0: null };
  function statePre(state, pid, params, sh) {
    const N = sh ? sh.featN : FEAT_N, S_ = sh ? sh.featS : FEAT_S;
    const c = PRE_CACHE;
    if (c.state === state && c.round === state.round && c.evLen === state.events.length
      && c.pid === pid && c.stamp === MASK_STAMP && c.sh === sh && c.params === params) return c.h0;
    const x = stateVec(state, pid, S_);
    const h0 = new Float64Array(HID);
    for (let j = 0; j < HID; j++) {
      let s = 0;
      const base = j * N;
      for (let i = 0; i < S_; i++) s += params[base + i] * x[i];
      h0[j] = s;
    }
    PRE_CACHE = { state: state, round: state.round, evLen: state.events.length, pid: pid, stamp: MASK_STAMP, sh: sh, params: params, h0: h0 };
    return h0;
  }
  function valueFromPre(state, pid, key, params, sh, cand, h0) {
    const N = sh ? sh.featN : FEAT_N, S_ = sh ? sh.featS : FEAT_S, A_ = sh ? sh.featA : FEAT_A;
    const af = actionFeatures(state, pid, key, cand);
    const B1 = HID * N, W2 = B1 + HID;
    let v = params[params.length - 1];
    for (let j = 0; j < HID; j++) {
      let s = h0[j];
      const base = j * N + S_;
      for (let i = 0; i < A_; i++) s += params[base + i] * (i < af.length ? af[i] : 0);
      s += params[B1 + j];
      if (s > 0) v += params[W2 + j] * s;
    }
    return v;
  }

  /* 对合法动作集合打分 → softmax → 返回 {probs(按 ACT_KEYS 索引), argmaxKey} */
  function forward(state, pid, legal, params, opts) {
    if (params && params.p2) throw new Error('`forward` 是 v7 的"动作键层"打分器，2.0 张量请走 forwardCands（逐候选集合）⇒ 当场拒，不许按 v7 偏移切。');
    opts = opts || {};
    const sh = shapeOf(params);   // P0：形状自适应（v5/v6 存档共存）
    const mask = new Array(A).fill(false);
    for (const l of legal) { const i = ACT_KEYS.indexOf(l.key); if (i >= 0) mask[i] = true; }
    const logits = new Float64Array(A);
    let maxL = -1e9;
    for (const l of legal) {
      const i = ACT_KEYS.indexOf(l.key);
      if (i < 0) continue;
      const v = value(state, pid, l.key, params, sh);
      logits[i] = v;
      if (v > maxL) maxL = v;
    }
    const probs = new Float64Array(A);
    let sum = 0;
    for (let a = 0; a < A; a++) {
      if (!mask[a] || logits[a] <= -1e8) { probs[a] = 0; continue; }
      probs[a] = Math.exp((logits[a] - maxL) / (opts.temp || 0.6));
      sum += probs[a];
    }
    for (let a = 0; a < A; a++) probs[a] = sum > 0 ? probs[a] / sum : 0;
    let argmax = 0, best = -1;
    for (let a = 0; a < A; a++) if (probs[a] > best) { best = probs[a]; argmax = a; }
    return { probs, argmaxKey: ACT_KEYS[argmax] };
  }

  function choose(state, pid, legal, params, opts) {
    opts = opts || {};
    if (!legal.length) return SK.JI;
    const fwd = forward(state, pid, legal, params, { temp: opts.temp == null ? 0.5 : opts.temp });
    if (opts.greedy) return fwd.argmaxKey;
    const r = state.rng.next();
    let acc = 0;
    for (let a = 0; a < A; a++) { acc += fwd.probs[a]; if (r < acc) return ACT_KEYS[a]; }
    return fwd.argmaxKey;
  }

  /* ===== v7：候选（技能, 目标, 珠类型）=====
   * 为什么需要：`forward()/choose()` 只返回**技能 key** ⇒ "同一技能打谁"和"蓄能选哪种珠"
   * 在网络眼里完全一样（旧代码：目标由 evo.js 的固定启发式定、珠类型由 play.js 的 `elec>boom` 猜）。
   * 枚举规则：
   *   · `def.target === 'enemy'` ⇒ **每个存活对手一个候选**（可选 lockTarget 排除被锁目标）；
   *   · 「蓄能」⇒ 电珠/爆珠**两个候选**（珠类型是本人选择、不是公开信息 ⇒ 只有自己的候选带 bead）；
   *   · 其余（self / 无目标）⇒ 单候选；
   *   · 第二目标（双枪/镜面 t2）仍走 evo.js 的启发式 —— 枚举 t2 会让候选数再 ×(N-1)，先不做。 */
  /* v1.5.66：**目标枚举顺序必须无身份**（L7 第七处，也是本轮新发现的通道）。
   * 病：`candidatesFor` 按 `S.opponentsOf` 升序枚举目标，而 `forwardCands` 的 argmax **并列时取第一个下标**
   * ⇒ 网络一旦对目标"无所谓"，实际规则就退化成"打最小 pid 的那个" ⇒ 那是一条**偏置规则**
   * （实测镜像实验：脚本"打最小索引"⇒ P4 通吃 100%；"打最大索引"⇒ P0 通吃 100%；引擎本身是镜像对称的）。
   * 而 v7 候选口径（v1.5.19 引入）让**每个新训出来的冠军**都暴露在这条通道上 —— 老种子是 v6 旧口径
   * （键 + pickTargetN），不经过枚举，所以它均衡。修：按**每局盐**哈希排序目标池。
   * 纯函数、决策内一致、不消耗任何随机流；**盐 0 保持旧序**（历史基线与页面默认不变）。 */
  function poolOrder(state, pid, pool) {
    const salt = (state && state.slotSalt != null) ? (state.slotSalt >>> 0) : 0;
    if (!salt || !pool || pool.length < 2) return pool.slice();
    const key = function (o) {
      let h = (salt ^ Math.imul(((state.round | 0) + 1) | 0, 0x9e3779b9) ^ Math.imul((pid + 1) | 0, 0x85ebca6b) ^ Math.imul((o + 1) | 0, 0xc2b2ae35)) >>> 0;
      h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 13; return h >>> 0;
    };
    return pool.slice().sort(function (a, b) { const ka = key(a), kb = key(b); return ka !== kb ? ka - kb : a - b; });
  }

  function candidatesFor(state, pid, legal, opts) {
    opts = opts || {};
    const out = [];
    const beadOn = opts.bead !== false;
    for (let i = 0; i < legal.length; i++) {
      const l = legal[i];
      const def = R.byKey[l.key];
      if (!def) continue;
      /* ===== v1.5.74（F1，用户实测"没 ジ 却用蓄能"逼出来的）=====
       * **买不起的招不进候选表**。病：`legal` 每项都带 `affordable`（play.js:17/21），
       * 而这里只判 `l.key` ⇒ 实测 `ep = 0` 时蓄能仍在候选里
       * （`tools/probe-candslot.mjs`：蓄能出现的 ep 分布 {0:12, 1:14, 2:2}），
       * 而引擎拿到买不起的选择会**静默降级成「ジ」**（play.js:60/93：
       * `(l && l.affordable) ? raw.key : R.SK.JI`）⇒ 网络以为放了招、实际只是攒 1 ジ
       * = **幻影动作**，还把错误归因喂回训练。
       * 逃生口：`opts.allowUnaffordable`（评测脚本"故意空挥"用；引擎的 whiffOk 语义在
       * play.js 侧另有判定，这里默认严格）。 */
      /* ⚠️ 只在**显式 `affordable === false`** 时跳过：`legal` 来自游戏引擎时每项都带该字段
       * （play.js:17/21），但**页面/工具/测试夹具**可能自己造 `legal` 而不带它 ⇒
       * 若按 `!l.affordable` 过滤会把它们的候选表清空（冠军只出ジ）—— 这是
       * D51 在我第一版实现上抓到的真实回归。 */
      if (l.affordable === false && !opts.allowUnaffordable) continue;
      if (def.target2 === 'enemy') {
        /* v1.5.52（用户指出）：**双目标技能**（镜面反射 t1=复制对象/t2=输出对象、双枪射手两个角色）
         * 此前 `target2` 恒为 null ⇒ 引擎用自己的兜底（"索引最小的对手"）填第二个目标
         * ⇒ 角色不可表达、且制造系统性的 0 号座焦点（实测 0 号座每局必死 60/60 的一部分来源）。
         * 这里**成对有序枚举**：`target`=角色 1、`target2`=角色 2，**顺序不可交换**（两个目标不可调换）。 */
        const pool2 = poolOrder(state, pid, S.opponentsOf(state, pid));   // v1.5.66: 顺序无身份
        if (pool2.length < 2) {
          out.push({ key: l.key, target: null, target2: null, bead: null });
        } else {
          for (let a1 = 0; a1 < pool2.length; a1++) {
            for (let a2 = 0; a2 < pool2.length; a2++) {
              if (a2 === a1) continue;
              out.push({ key: l.key, target: pool2[a1], target2: pool2[a2], bead: null });
            }
          }
        }
      } else if (def.target === 'enemy') {
        let pool = poolOrder(state, pid, S.opponentsOf(state, pid));   // v1.5.66: 顺序无身份
        if (opts.lockTarget != null) {
          const alt = pool.filter(function (o) { return o !== opts.lockTarget; });
          if (alt.length) pool = alt;
        }
        if (!pool.length) out.push({ key: l.key, target: null, target2: null, bead: null });
        for (let j = 0; j < pool.length; j++) out.push({ key: l.key, target: pool[j], target2: null, bead: null });
      } else if (def.target === 'other') {
        /* v1.5.34（用户质疑根因修复）：`holo` 是 `target:'other'`，此前落进 else 分支 ⇒ **只有 1 个候选且 target=null**，
         * 而引擎把 null 解释成"第一个存活对手"（`oppOf`）⇒ **系统性把盾送给别人**（记录里 100% 送人）。
         * 现在把目标还给决策：**自己（null）+ 每个存活对手**，让网络自己学该给谁。 */
        /* v1.5.37（第三方复核 §2-1，用户裁定）：`全息屏障` **本来就不能给自己**（自保用原型制御）——
         * `resolve.js` 的 `holoShieldFrom` 明写"自己给自己套不算"，且 `targetOf()` 会把 null/自己
         * 在**声明阶段**回退成"第一个存活对手" ⇒ 此前我加的 `target:null`（自己）是**幻影选项**：
         * 实测被选中 35/330 次，每一次都是"策略以为在做 A、引擎执行的是送盾给 1 号"，
         * 并把**错误归因**喂回训练。⇒ 这里只给真实对手。 */
        const poolOther = poolOrder(state, pid, S.opponentsOf(state, pid));   // v1.5.66: 顺序无身份
        for (let j = 0; j < poolOther.length; j++) {
          out.push({ key: l.key, target: poolOther[j], target2: null, bead: null });
        }
      } else if (beadOn && l.key === SK.CHARGE) {
        out.push({ key: l.key, target: null, target2: null, bead: 'elec' });
        out.push({ key: l.key, target: null, target2: null, bead: 'boom' });
      } else {
        out.push({ key: l.key, target: null, target2: null, bead: null });
      }
    }
    /* 2026-12-08 用户裁定：激光眼不在 2P 使用（无第三方集火，破防后无人补刀）。
     * 这里在候选层直接移除，产品 AI 与训练采集共用同一份口径。 */
    if (state.p && state.p.length <= 2) return out.filter(function (c) { return c.key !== SK.LASER_EYE; });
    return out;
  }

  /* 候选打分 → softmax → 返回 {probs, argmax, cand} */
  function forwardCands(state, pid, cands, params, opts) {
    if (params && params.p2) {                                  // 2.0 张量 ⇒ 整条前向交给 EpirusPolicy2（v7 那台的算术一行不走）
      const P2 = global.EpirusPolicy2;
      if (!P2) throw new Error('params 是 2.0 张量（带 p2 布局）但 `js/train/policy2.js` 没加载 ⇒ 不许退回 v7 打分器');
      return P2.forwardCands(global, state, pid, cands, params, opts || {});
    }
    opts = opts || {};
    const sh = shapeOf(params);
    const h0 = statePre(state, pid, params, sh);      // 状态段只算一次（v7 候选多了 5 倍）
    const n = cands.length;
    const logits = new Float64Array(n);
    let maxL = -1e9;
    for (let i = 0; i < n; i++) {
      const v = valueFromPre(state, pid, cands[i].key, params, sh, cands[i], h0);
      logits[i] = v;
      if (v > maxL) maxL = v;
    }
    const probs = new Float64Array(n);
    /* ===== v1.5.74（F2，用户实测"爱用全息屏障却从不用原型制御"逼出来的）=====
     * **两级采样**：先在**技能**上归一，再在该技能的条目里选目标/珠类型。
     * 旧行为是在**条目**上直接 softmax ⇒ 条目多的技能概率被系统性放大
     * （实测每决策平均槽位：狙击/枪/剑/坦克 3.36 · 全息屏障 3.36 · 双枪 8.29 ·
     *  蓄能 2.00 · **原型制御/聚能环/防御/八卦阵 1.00**）⇒ 同费用同效果的一对（全息 vs 原型）
     * 槽位是 3.36:1，网络**不需要学到任何偏好**就会被抽样结构推向全息（而它在混战里是劣势动作）。
     * ① 技能层：每个技能取其**条目里的最大值**（"该技能最好的一种打法"）⇒ 每个技能恰好一个槽位；
     * ② 条目层：在该技能内部按其自身 softmax 选目标（**目标学习性保留** —— 该打谁仍然由网络说了算）。
     * `probs[i]` 仍是**条目 i 的最终概率**（两级相乘，全表仍严格和为 1）⇒
     * `chooseCandidates` 的累积采样、诊断工具、单测都不需要改。
     * `argmax` 与 `greedy` 语义不变（两级取最大的最大值 = 全表最大值）。 */
    const temp = opts.temp || 0.6;
    const bestOf = {}, kSum = {}, kProb = {}, keys = [];
    for (let i = 0; i < n; i++) {
      const k = cands[i].key;
      if (!(k in bestOf)) { bestOf[k] = -1e9; kSum[k] = 0; keys.push(k); }
      if (logits[i] > bestOf[k]) bestOf[k] = logits[i];
    }
    let kmax = -1e9;
    for (let t = 0; t < keys.length; t++) if (bestOf[keys[t]] > kmax) kmax = bestOf[keys[t]];
    let ktot = 0;
    for (let t = 0; t < keys.length; t++) {
      kProb[keys[t]] = Math.exp((bestOf[keys[t]] - kmax) / temp);
      ktot += kProb[keys[t]];
    }
    for (let t = 0; t < keys.length; t++) kProb[keys[t]] = ktot > 0 ? kProb[keys[t]] / ktot : 0;
    for (let i = 0; i < n; i++) {
      const k = cands[i].key;
      kSum[k] += Math.exp((logits[i] - bestOf[k]) / temp);
    }
    for (let i = 0; i < n; i++) {
      const k = cands[i].key;
      const within = kSum[k] > 0 ? Math.exp((logits[i] - bestOf[k]) / temp) / kSum[k] : 1 / n;
      probs[i] = kProb[k] * within;
    }
    /* argmax 必须看**对数几率**而不是两级概率：两级归一后"条目少"的技能其条目概率反而更高，
     * 用 probs 取最大会让 greedy 选错（与"两级取最大的最大值 = 全表最大值"的承诺不符）。 */
    let arg = 0, best = -1e9;
    for (let i = 0; i < n; i++) if (logits[i] > best) { best = logits[i]; arg = i; }
    return { probs: probs, argmax: arg, cand: cands[arg] || null };
  }
  /* 选**候选**（训练/评测/UI 都用这条）：返回 {key,target,target2,bead} */
  function chooseCandidates(state, pid, cands, params, opts) {
    opts = opts || {};
    if (!cands || !cands.length) return { key: SK.JI, target: null, target2: null, bead: null };
    const f = forwardCands(state, pid, cands, params, { temp: opts.temp == null ? 0.5 : opts.temp });
    /* §E340 三条出口**都要过映射**（greedy / ε 命中 / ε 兜底），漏一条就是"有时候映射没生效"那种最难查的形状 */
    if (opts.greedy) return remapHolo(state, pid, cands, params, f.cand);
    const r = state.rng.next();
    let acc = 0;
    for (let i = 0; i < cands.length; i++) { acc += f.probs[i]; if (r < acc) return remapHolo(state, pid, cands, params, cands[i]); }
    return remapHolo(state, pid, cands, params, f.cand);
  }
  /* §E340 把"这一次要送盾"改写成"给自己上盾"（或按对照档禁掉）。
   *   'drop' 与"手上没有 proto"走同一条：在**非 holo** 的池子里重取 argmax（不再走 ε ⇒
   *   否则"禁一张卡"会把探索预算撒到别处，读数就不是同一枚包的另一玩法，而是另一枚包了）。
   *   池子里只有 holo 时原样返回：结构性无解，不假装禁掉了（这条要能在读数里看见）。 */
  function remapHolo(state, pid, cands, params, pick) {
    if (H2P === 'off' || !pick || pick.key !== SK.HOLO) return pick;
    if (H2P === 'proto') {
      for (let i = 0; i < cands.length; i++) if (cands[i].key === SK.PROTO) return cands[i];
    }
    const rest = [];
    for (let i = 0; i < cands.length; i++) if (cands[i].key !== SK.HOLO) rest.push(cands[i]);
    if (!rest.length) return pick;
    const g = forwardCands(state, pid, rest, params, { temp: 0.5 });
    return g.cand || rest[0];
  }

  const PACK_VERSION = 7;   // v7：候选(技能,目标,珠类型) + 关系块 T(15) + 效果快照块 B(70) + 动作侧 +8
                            //     ⇒ FEAT_S 123→213 / FEAT_A 14→22 / paramCount 3337→5689，旧包一律不兼容

  /* 冠军包版本/维度校验：防止旧架构(33维特征→1177参数)被静默错位加载到新网络(52维→1633参数)。
   * 返回 {ok:true} 或 {ok:false, reason, got, want}。reason 取值：
   *   missing / no-version / version / length / feature / hidden */
  function checkPack(o) {
    if (o && o.v === 92) {                                        // 代 3 容器（v:91=代 2 已随 qHead 退役）⇒ 交给它那一个出口判（代闸/段表/dof 都在那边）
      const P2 = global.EpirusPolicy2;
      const c = P2 ? P2.checkPack(o, global) : { ok: false, reason: 'no-policy2-module' };
      return { ok: !!c.ok, reason: c.reason, got: c.got, want: c.want, detail: c.detail };
    }
    if (!o || !Array.isArray(o.a)) return { ok: false, reason: 'missing' };
    if (typeof o.v !== 'number') return { ok: false, reason: 'no-version', got: o.v, want: PACK_VERSION };
    if (o.v !== PACK_VERSION) return { ok: false, reason: 'version', got: o.v, want: PACK_VERSION };
    const n = paramCount();
    if (o.a.length !== n) return { ok: false, reason: 'length', got: o.a.length, want: n };
    /* v2.0.9：与 policy2 同一条 —— 权重必须是有限数值（防"形状对、内容 NaN"的包被当成功导入）。 */
    for (let i = 0; i < o.a.length; i++) {
      if (typeof o.a[i] !== 'number' || !Number.isFinite(o.a[i])) return { ok: false, reason: 'weights', got: i, want: 'finite number' };
    }
    if (typeof o.f === 'number' && o.f !== FEAT_S) return { ok: false, reason: 'feature', got: o.f, want: FEAT_S };
    /* v7：动作段宽度也进包（旧包没有这个键 ⇒ 视为 14，见 VER_SHAPES） */
    if (typeof o.fa === 'number' && o.fa !== FEAT_A) return { ok: false, reason: 'action-feature', got: o.fa, want: FEAT_A };
    if (typeof o.h === 'number' && o.h !== HID) return { ok: false, reason: 'hidden', got: o.h, want: HID };
    return { ok: true };
  }
  /* v1.5.64（第五轮复核的"换回来的不是 eco-34"）：**容器必须显式带旧口径标记**。
   * 病：`LEGACY(params)` 靠 `shapeOf(params).legacy` 反推，而它按 `params.length` 判断 ⇒
   * `embedLegacy`（3337→5689）之后 `legacy=false` ⇒ 旧冠军被切到**它从没训练过的** v7 候选口径
   * （动作侧目标/珠的权重是 0 ⇒ 网络分不出目标 ⇒ 目标退化成枚举顺序）⇒ 实测 eco-34 的破墙
   * 伤害 12.25→7.70、穿透 242→152。修法：容器写 `lv`（来源版本），读取时挂到 params 上，
   * chooser 用 `isLegacyChooser` 认标记而不是认长度。 */
  function pack(p) {
    if (p && p.p2) {
      const P2 = global.EpirusPolicy2;
      if (!P2) throw new Error('params 是 2.0 张量（带 p2 布局）但 `js/train/policy2.js` 没加载');
      return P2.pack(p, global);
    }
    const o = { v: PACK_VERSION, a: Array.from(p), f: FEAT_S, fa: FEAT_A, h: HID };
    if (p && p.legacyFrom != null) o.lv = p.legacyFrom;
    return o;
  }
  /* 显式标记：这份权重来自旧形状（即使已经嵌入 v7 容器）⇒ 必须走旧口径（键 + pickTargetN）。 */
  function isLegacyChooser(params) {
    return !!(params && params.legacyFrom != null && params.legacyFrom !== PACK_VERSION);
  }
  /* allowLegacy=true 仅工具/评测用：按包内长度反推形状重建，**游戏侧绝不使用**。
   * 这样五次失败实验的存档重新可读，A/B 证据链不再是一次性的。 */
  function unpack(o, allowLegacy) {
    if (o && o.v === 92) {   // 代 3 唯一 ⇒ v:91（代 2，段表里还有 qHead）从这条路读不出来，是故意的
      const P2 = global.EpirusPolicy2;
      return P2 ? P2.unpack(o, global) : null;      // 模块没加载 ⇒ 读不出（宁可不玩，也不许按 v7 的偏移去切 2.0 的权重）
    }
    if (allowLegacy) {
      if (!o || !Array.isArray(o.a)) return null;
      const featN = (o.a.length - HID - HID - 1) / HID;
      if (!(featN > 0 && Number.isInteger(featN))) return null;
      const q = new Float64Array(o.a.length);
      for (let i = 0; i < q.length; i++) q[i] = o.a[i];
      if (o.lv != null) q.legacyFrom = o.lv;      // v1.5.64：容器显式标记（见下）
      return q;
    }
    if (!checkPack(o).ok) return null;   // 游戏侧一律拒绝不兼容包（旧冠军/错维度/缺版本）
    const p = new Float64Array(paramCount());
    for (let i = 0; i < p.length; i++) p[i] = o.a[i];
    if (o.lv != null) p.legacyFrom = o.lv;        // v1.5.64：容器显式标记（见下）
    return p;
  }

  /* ===== v7：把旧形状的权重**逐位等价**地嵌进新形状 =====
   * 为什么需要：训练是**热启动**的（从 `champion-5p-v1.3.58.bak` 这类旧包长出来），
   * 而 `train-server` 用的是**严格** `unpack`（v7 会拒收 v6 包）⇒ 不嵌入就只能从随机重开，
   * 热启动谱系（产物 meta 的 `hotstartFrom`）与"A/B 同起点"的实验口径一起报废。
   * 原理：新维度**全部追加在末尾** ⇒ 旧包的第 j 行
   *   [旧状态段 featS | 旧动作段 featA]  可以原样放进  [新状态段 FEAT_S | 新动作段 FEAT_A] 的**前段**，
   *   新增列置 0。于是新网络的输出与旧网络**逐位相同**（新维度乘 0），只是形状变大了。
   * 反证（np-test D34）：把动作段的偏移写成 sh.featS 而不是 FEAT_S，D34 立刻红。 */
  function embedLegacy(params) {
    const sh = shapeOf(params);
    if (!sh) return null;
    if (!sh.legacy) return copyParams(params);   // v1.8.45：连 legacyFrom 一起带（见 copyParams 注）
    const q = new Float64Array(paramCount());
    for (let j = 0; j < HID; j++) {
      const o = j * sh.featN, n = j * FEAT_N;
      for (let i = 0; i < sh.featS; i++) q[n + i] = params[o + i];
      for (let i = 0; i < sh.featA; i++) q[n + FEAT_S + i] = params[o + sh.featS + i];
    }
    const oB1 = HID * sh.featN, nB1 = HID * FEAT_N;
    for (let i = 0; i < HID; i++) q[nB1 + i] = params[oB1 + i];                 // b1
    for (let i = 0; i < HID; i++) q[nB1 + HID + i] = params[oB1 + HID + i];     // W2
    q[q.length - 1] = params[params.length - 1];                                // b2
    if (params && params.legacyFrom != null) q.legacyFrom = params.legacyFrom;  // v1.8.45：嵌入后的旧包仍是旧口径
    return q;
  }

  /* ===== v8 准备（用户 10-15 晚「先做一下自动兼容性，让 v7 包可以直接加载进后续的版本」）=====
   * **状态段只增不改**的旧包，可以在**游戏侧**直接逐位等价嵌入 ⇒ 不必重训、不必重发池。
   * 与 v6→v7 那次的关键区别：那次 `featA` 也从 14 变 22 ⇒ 嵌入过的旧包动作段有 8 列恒零、会被切到
   *   "它从没训练过的候选口径"（:777-791 记的那次事故：破墙伤害 12.25→7.70）⇒ 必须靠容器里的 `lv` 标记走旧口径。
   * 若**只**加状态维（`featA` 不动、新维一律**追加在状态段末尾**）：
   *   · `shapeOf` 的通用兜底（:344-346）已能从长度反推出 `{featS: 旧, featA: FEAT_A}`；
   *   · `embedLegacy`（:819-834）把旧的两段逐列搬进新布局、新列补 0 ⇒ **前向输出与旧包逐位相同**；
   *   · 候选口径同源（`featA` 没变）⇒ **不需要 `lv` 标记、不需要重训、不需要重发池**（池成员继续当对手，行为不变）。
   * 于是游戏侧唯一的门槛只是"严格闸"本身 —— 这里给它一个**显式、可被门钉住**的入口。 */
  function canUpgradeStateOnly(o) {
    if (!o || !Array.isArray(o.a)) return false;
    if (!Number.isInteger(o.v) || o.v < 1 || o.v >= PACK_VERSION) return false;
    for (let i = 0; i < o.a.length; i++) {
      if (typeof o.a[i] !== 'number' || !Number.isFinite(o.a[i])) return false;
    }
    const sh = shapeOf(o.a);
    return !!(sh && sh.legacy && sh.featA === FEAT_A && sh.featS < FEAT_S);
  }
  /* 游戏侧读包入口：严格优先；只在明确的早期版本、有限数值权重、且"状态段只增"的旧形状上做逐位等价嵌入；其余一律 null。 */
  function loadGame(o) {
    const strict = unpack(o, false);
    if (strict) return strict;
    if (!canUpgradeStateOnly(o)) return null;
    return embedLegacy(unpack(o, true));
  }

  /* 工具/训练入口统一用这个读包：先严格（当前版本），失败再按长度嵌入（历史版本）。
   * 返回 { params, legacy, from } 或 null。 */
  function loadAny(o) {
    const strict = unpack(o, false);
    if (strict) return { params: strict, legacy: false, from: o && o.v };
    const raw = unpack(o, true);
    if (!raw) return null;
    const emb = embedLegacy(raw);
    if (!emb) return null;
    return { params: emb, legacy: true, from: o && o.v };
  }


  global.EpirusPolicy = {
    ACT_KEYS, FEAT_N, FEAT_S, FEAT_A, HID, PACK_VERSION, FEAT_S_V6,
    features, featuresV7, actionFeatures, value, forward, choose, shapeOf, setRng, oppAgg, oppSlots, skillHistory, OPP_SLOTS, HIST_K,
    isLegacyChooser, embedLegacy, pack, unpack, loadAny, checkPack, paramCount,
    /* v8 准备：游戏侧"状态段只增"的自动兼容（见 canUpgradeStateOnly 的注释块） */
    canUpgradeStateOnly, loadGame,
    /* v7 新增对外面：候选体系 + 实验掩码 + 形状表 + 旧包等价嵌入（守门/训练/工具用） */
    candidatesFor, forwardCands, chooseCandidates, setFeatMask, featMask,
    /* §E340 全息屏障→原型制御 的映射档（默认 off）：量具/评测用它成对读同一枚包的两个玩法 */
    setHolo2Proto, holo2Proto, remapHolo,
    EFFECTS, PLAYER_SLOTS, VER_SHAPES, paramsOf, embedLegacy, loadAny,
    paramCount, makePolicy, mutatePolicy, crossover, pack, unpack, checkPack, copyParams
  };
})(typeof window !== 'undefined' ? window : globalThis);
