/* Epirus 引擎场景自测 —— 与 docs/RULES-2P.md 裁定逐条对应 */
(function () {
  'use strict';
  const R = window.EpirusRules, SK = R.SK;
  const S = window.EpirusState, X = window.EpirusResolve;

  /* ---------- 工具 ---------- */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // 判定序列 rng：按序返回给定值，耗尽后返回 0.9（判定必败）
  function seqRng(vals) {
    let i = 0;
    return { next: function () { return i < vals.length ? vals[i++] : 0.9; } };
  }

  /* v1.5.147n（夜班）：场景用例的默认 rng 从裸 Math.random 换成**判定恒败**常量 ——
   * R23c 被抓出自带 1/8 抖动（爆头判定把 hp=2 打成 1），且 D95 去 spawn 化后这种抖动会直接红门禁。
   * 需要判定胜的用例本来就显式喂 seqRng([...])；Fuzz 自带 mulberry32(42) 不受影响 ⇒ 全套确定可复现。 */
  function noJudge() { return { next: function () { return 0.9; } }; }
  function game(mode, rng, hp0, hp1) {
    const st = S.createState(mode || 'multi', rng || noJudge());
    if (hp0 !== undefined) st.p[0].hp = hp0;
    if (hp1 !== undefined) st.p[1].hp = hp1;
    return st;
  }
  function gv(st, pid, f) { return st.p[pid][f]; }
  function setEp(st, a, b) { st.p[0].ep = a; st.p[1].ep = b; }
  function play(st, k0, k1, o0, o1) {
    st.events = [];
    X.startTurn(st);
    if (st.over) return st.events;
    S.attemptAction(st, 0, k0, o0);
    S.attemptAction(st, 1, k1, o1);
    X.resolveActions(st);
    X.endTurn(st);
    return st.events;
  }
  // 直接设好动作（跳过花费，便于构造状态）
  function playRaw(st, k0, k1) {
    st.events = [];
    X.startTurn(st);
    if (st.over) return st.events;
    st.actions = [
      { key: k0, voided: false, outcome: 'ok', opt: null },
      { key: k1, voided: false, outcome: 'ok', opt: null }
    ];
    X.resolveActions(st);
    X.endTurn(st);
    return st.events;
  }

  const results = [];
  function t(name, fn) {
    try { fn(); results.push({ name, ok: true }); }
    catch (e) { results.push({ name, ok: false, err: e && e.stack || String(e) }); }
  }
  function eq(actual, expected, msg) {
    if (actual !== expected) throw new Error((msg || '') + ' 期望=' + expected + ' 实际=' + actual);
  }
  function ok(cond, msg) { if (!cond) throw new Error(msg || 'assert failed'); }

  /* ============ 用例 ============ */
  t('N1b 非有限人数按非法值回退为 2 人', function () {
    const inf = S.createState('multi', noJudge(), Infinity);
    eq(inf.p.length, 2, 'Infinity 不得进入建玩家循环');
    eq(inf.actions.length, 2, '行动槽同步为 2');
    const nan = S.createState('multi', noJudge(), NaN);
    eq(nan.p.length, 2, 'NaN 回退为 2 人');
  });

  t('R5 资源不足：大雷缺5ジ → 无法发动、不扣血', function () {
    const st = game(); setEp(st, 0, 0); st.p[0].hp = 3;
    const evs = play(st, SK.BIG_T, SK.JI);
    eq(st.p[0].hp, 3, '不扣血（无贷款）');
    eq(st.actions[0].outcome, 'insufficient');
    ok(st.actions[0].voided, '技能未发动');
    eq(st.p[1].hp, 3, '大雷未生效');
  });

  t('R5b 资源不足：1ジ技能(枪)缺ジ → 无法发动、不扣血', function () {
    const st = game(); setEp(st, 0, 0); st.p[0].hp = 3;
    const evs = play(st, SK.GUN, SK.JI);   // 枪 = 1ジ
    eq(st.p[0].hp, 3, '不扣血');
    eq(st.actions[0].outcome, 'insufficient');
    ok(st.actions[0].voided, '技能未发动');
  });

  t('R5c 资源不足：电磁炮无电珠 → 无法发动', function () {
    const st = game(); setEp(st, 9, 9); st.p[0].hp = 3; st.p[0].elec = 0;
    play(st, SK.RAILGUN, SK.JI);
    ok(st.actions[0].voided, '电磁炮未发动（缺电珠）');
  });

  t('R3 同优先级攻击相抵：双枪', function () {
    const st = game(); setEp(st, 5, 5); st.p[0].hp = st.p[1].hp = 3;
    play(st, SK.GUN, SK.GUN);
    eq(st.p[0].hp, 3); eq(st.p[1].hp, 3);
    ok(st.actions[0].voided && st.actions[1].voided, '互为目标的两枪均作废（原 N4b 断言并入）');
  });

  t('R3 高优先级阻止低：电磁炮(3) vs 枪(2)', function () {
    const st = game(); setEp(st, 5, 5); st.p[0].elec = 1;
    play(st, SK.RAILGUN, SK.GUN);
    eq(st.p[1].hp, 1, '电磁炮2伤命中');   // 3-2
    eq(st.p[0].hp, 3, '枪被阻止');
  });

  t('R15 防御挡枪', function () {
    const st = game(); setEp(st, 5, 5);
    play(st, SK.GUN, SK.GUARD);
    eq(st.p[1].hp, 3);
  });

  t('R15 坦克破防御', function () {
    const st = game(); setEp(st, 5, 5);
    play(st, SK.TANK, SK.GUARD);
    eq(st.p[1].hp, 2);
  });

  t('R15 反弹反射枪', function () {
    const st = game(); setEp(st, 5, 5); st.p[0].hp = st.p[1].hp = 3;
    play(st, SK.GUN, SK.REFLECT);
    eq(st.p[1].hp, 3, '反弹者无事');
    eq(st.p[0].hp, 2, '枪手自食其果');
  });

  t('R15 激光剑攻破反弹', function () {
    const st = game(); setEp(st, 5, 5);
    play(st, SK.SWORD, SK.REFLECT);
    eq(st.p[1].hp, 2, '反弹被破');
    eq(st.p[0].hp, 3, '激光剑不受反弹');
  });

  t('R15 八卦阵判定胜挡伤/败受伤', function () {
    const win = game('multi', seqRng([0.1])); setEp(win, 5, 0);
    play(win, SK.GUN, SK.BAGUA);
    eq(win.p[1].hp, 3, '判定胜挡');
    const lose = game('multi', seqRng([0.9])); setEp(lose, 5, 0);
    play(lose, SK.GUN, SK.BAGUA);
    eq(lose.p[1].hp, 2, '判定败受伤');
  });

  t('R27 小雷无效化枪；对防御免疫', function () {
    const st = game(); setEp(st, 5, 5);
    play(st, SK.MINI_T, SK.GUN);
    eq(st.p[1].hp, 3, '枪被小雷废掉');
    ok(!st.actions[0].voided && st.actions[1].voided, '小雷成立、被指到的枪作废（原 N3 断言并入）');
    const st2 = game(); setEp(st2, 5, 5);
    play(st2, SK.MINI_T, SK.GUARD);
    eq(st2.p[1].hp, 3);
  });

  t('R27 互雷成环：双方无效', function () {
    const st = game(); setEp(st, 5, 5);
    play(st, SK.MINI_T, SK.MINI_T);
    eq(st.p[0].hp, 3); eq(st.p[1].hp, 3);
    ok(st.actions[0].voided && st.actions[1].voided, '互雷成环双方动作均作废（原 N3b 断言并入）');
    ok(st.events.some(e => e.type === 'thunderRing'));
  });

  t('R28/29 大雷：2伤+只禁目标当回合用的技能；防御可全挡', function () {
    const st = game(); setEp(st, 5, 1);
    play(st, SK.BIG_T, SK.GUN);          // P1 用枪 → 枪被禁用
    eq(st.p[1].hp, 1, '2电');
    ok((st.p[1].cooldown[SK.GUN] || 0) === 3, '枪禁用（目标当回合用的技能）');
    eq(st.p[1].cooldown[SK.TANK], undefined, '其它技能不受影响');
    eq(st.p[1].cooldown[SK.JI], undefined, 'ジ豁免');
    const st2 = game(); setEp(st2, 5, 1);
    play(st2, SK.BIG_T, SK.GUARD);
    eq(st2.p[1].hp, 3, '防御全挡');
    eq(st2.p[1].cooldown[SK.GUN], undefined, '被挡无禁用');
  });

  t("R23' 大雷 vs 原型制御：2电被挡但禁用目标用的原型制御仍生效", function () {
    const st = game(); setEp(st, 5, 1);
    play(st, SK.BIG_T, SK.PROTO);
    eq(st.p[1].hp, 3, '原型制御挡住2电');
    ok((st.p[1].cooldown[SK.PROTO] || 0) > 0, '原型制御被禁用（目标当回合用的技能）');
    eq(st.p[1].cooldown[SK.GUN], undefined, '枪不受影响');
  });

  t('R38 地雷：受枪击反击1火；双雷链上限2', function () {
    const st = game(); setEp(st, 5, 0);
    st.p[1].mineArmed = true;
    play(st, SK.GUN, SK.JI);
    eq(st.p[1].hp, 2, '枪命中');
    eq(st.p[0].hp, 2, '地雷反击1');
    ok(!st.p[1].mineArmed, '雷已失效');
    const st2 = game(); setEp(st2, 5, 0);
    st.p[1].mineArmed = true; st.p[0].mineArmed = true;
    st2.p[1].mineArmed = true; st2.p[0].mineArmed = true;
    play(st2, SK.GUN, SK.JI);
    eq(st2.p[0].hp, 2, '枪手: 3-1(你的雷反击)');           // 第1次触发
    eq(st2.p[1].hp, 1, '埋雷者: 3-1(枪)-1(枪手的雷链)');   // 第2次触发上限
  });

  t('R13/57 狙击：被攻击干扰而废；对ジ爆头判定', function () {
    const st = game(); setEp(st, 5, 5);
    play(st, SK.SNIPE, SK.GUN);
    eq(st.p[0].hp, 2, '枪反打狙手');
    eq(st.p[1].hp, 3, '狙击被干扰无效');
    const st2 = game('multi', seqRng([0.9, 0.9, 0.9])); setEp(st2, 5, 0);
    play(st2, SK.SNIPE, SK.JI);
    eq(st2.p[1].hp, 2, '狙中无爆头');
    const st3 = game('multi', seqRng([0.1, 0.1, 0.1])); setEp(st3, 5, 0);
    play(st3, SK.SNIPE, SK.JI);
    eq(st3.p[1].hp, 1, '三判定全胜=爆头');
    /* v1.5.18（第三方复核 §2-3 实测）：**上面那一条其实什么都没守住**。
     * 它的构造是三次都拿 0.1 去比 0.5 ⇒ 把 `judge3` 改成 `judge`（只判一次）**照样绿**：
     * 测试锁住了一个输出，没锁住规则里的那个"3"。下面这组才是真正的判据 ——
     * "胜、胜、负"：judge3 ⇒ 不爆头；judge（只判一次）⇒ 会爆头 ⇒ 改坏了必红。 */
    const st4 = game('multi', seqRng([0.1, 0.1, 0.6])); setEp(st4, 5, 0);
    play(st4, SK.SNIPE, SK.JI);
    eq(st4.p[1].hp, 2, '三轮必须**全胜**才爆头（2 胜 1 负 ⇒ 只有普通 1 点伤害）');
  });

  t('R25/26 摄魂：限1血、命中自愈1', function () {
    const st = game(); setEp(st, 5, 0); st.p[0].hp = 1;
    play(st, SK.DRAIN, SK.JI);
    eq(st.p[0].hp, 2, '自愈');
    eq(st.p[1].hp, 2, '1伤');
    const st2 = game(); setEp(st2, 5, 0); st2.p[0].hp = 2;
    const r = S.attemptAction(st2, 0, SK.DRAIN);
    eq(r.outcome, 'invalid', 'HP>1 不可用');
    eq(R.MODES.multi.drainHpMax, 1, 'multi 摄魂上限仍为 1（原 D1 断言并入）');
    const st3 = S.createState('multi', noJudge(), 5);
    st3.p[0].hp = 1; ok(S.computeCost(st3, 0, SK.DRAIN).ok, '5P 的 multi HP=1 可用（原 D1 断言并入）');
    st3.p[0].hp = 2; ok(!S.computeCost(st3, 0, SK.DRAIN).ok, '5P 的 multi HP=2 禁用（原 D1 断言并入）');
  });

  t('R45 互勾=铁索连环：双1血互勾后均存活且连环', function () {
    const st = game(); setEp(st, 5, 5); st.p[0].hp = st.p[1].hp = 1;
    play(st, SK.DRAIN, SK.DRAIN);
    ok(st.p[0].chains.indexOf(1) >= 0 && st.p[1].chains.indexOf(0) >= 0, '连环成立');
    ok(st.p[0].hp > 0 && st.p[1].hp > 0, '均存活');
    ok(st.events.some(e => e.type === 'hidden' && e.name === '铁索连环'));
  });

  t('N20⑥ 地雷伤害**不吃铁索连环**（N≥3；2 人用例天然测不出差异 —— 那正是它长期漏掉的原因）', function () {
    /* 用户裁定 2026-10-16：地雷是**全场伤害**，而铁索连环是**一次性**触发 ⇒ 链一旦被这一跳带出来，
     *   就会有**随机的那一个**人多吃一份伤害。修法：`mineHit` 里那一跳显式 `chain: false`。
     * 构造要点：链挂在 **P0↔P2**（挨雷波的两个）上，**不**挂在挨枪的 P1 上 —— 挂在 P1 上会被枪那一跳
     *   先把链耗掉，雷波来的时候已经没链了，那样这条用例就测不出这件事。 */
    const st = S.createState('multi', noJudge(), 3);
    for (let i = 0; i < 3; i++) st.p[i].ep = 9;
    st.events = []; X.startTurn(st);
    st.p[1].mineArmed = true; st.p[1].mineTurns = 3; st.p[1].mineRound = st.round;
    st.p[0].chains = [2]; st.p[2].chains = [0];
    S.attemptAction(st, 0, SK.GUN, { target: 1 });
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 2, '埋雷者挨枪 1 点');
    eq(st.p[0].hp, 2, 'P0 挨雷波 1 点 —— 不许因为链再多挨一份');
    eq(st.p[2].hp, 2, 'P2 挨雷波 1 点 —— 同上（旧实现会给链上那一位多扣 1）');
    eq(st.p[0].hp + st.p[1].hp + st.p[2].hp, 6, '总扣血 = 1(枪) + 2(雷波)，一点都不能多');
  });

  t('N20①a 雷主被踩雷那一下打死 ⇒ 雷照炸（用户裁定 2026-11-08 = v2.0.6；实机 27回合局 r17 实报）', function () {
    /* 旧实现：引爆统一在全部伤害之后（N20 延后引爆），雷主已死 ⇒ `hp > 0` 守卫把 pending
     *   **静默丢弃**。文义：触发条件只有"非狙击枪攻击**且伤害落到他身上**"；"存活"限定的是
     *   被波及那一侧。复现：scratch/mine-bug/（hp=1 + armed + 一发枪 ⇒ 旧实现无 mine 事件、枪手满血）。 */
    const st = game(); setEp(st, 5, 0);
    st.p[1].hp = 1;
    st.p[1].mineArmed = true; st.p[1].mineTurns = 3; st.p[1].mineRound = st.round;
    play(st, SK.GUN, SK.JI);
    eq(st.p[1].hp, 0, '雷主死于枪（伤害落身 = 触发条件成立）');
    eq(st.p[0].hp, 2, '雷主死了雷照炸：枪手挨 1 火焰（旧实现这里是 3 = 雷被静默丢）');
    ok(!st.p[1].mineArmed, '触发即失效');
    ok(st.events.some(e => e.type === 'mine'), '必须有 mine 事件（不许静默丢）');
  });

  t('N20②a 被雷波**炸死**的雷主同样链爆（同一裁定，间接触发侧对称修）', function () {
    /* 旧实现：间接触发收集处的 `hp > 0` 让连环雷在第二跳哑火。修后：P2 被 P1 的雷波打穿，
     *   P2 的雷照样走 indirect 波。 */
    const st = S.createState('multi', noJudge(), 3);
    for (let i = 0; i < 3; i++) st.p[i].ep = 9;
    st.events = []; X.startTurn(st);
    st.p[1].mineArmed = true; st.p[1].mineTurns = 3; st.p[1].mineRound = st.round;
    st.p[2].mineArmed = true; st.p[2].mineTurns = 3; st.p[2].mineRound = st.round;
    st.p[2].hp = 1;                    /* P2 会被 P1 的雷波打穿 ⇒ 旧实现他的雷就此哑火 */
    S.attemptAction(st, 0, SK.GUN, { target: 1 });
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[2].hp, 0, 'P2 被 P1 的雷波打死');
    eq(st.p[0].hp, 1, 'P0 挨两波：P1 的雷 + P2 的链爆雷（旧实现 hp=2）');
    eq(st.p[1].hp, 1, 'P1 = 枪 1 + P2 链爆雷 1（P1 自己的雷不波及自己）');
    eq(st.events.filter(e => e.type === 'mine').length, 2, 'direct + indirect 两笔引爆都要有事件');
  });

  t('R58×N23 被激光眼作废的藤甲**不许挂上火弱**（用户裁定 2026-10-16；两个座序都要判）', function () {
    /* 病：火弱是藤甲在**生产侧**写下的（`resolve.js:1129`），而作废可能落在它之后（激光眼与藤甲同层、
     *   按 `turnOrder` 轮换）⇒ 只判 `a.voided` 不够。修法：贴之前快照 + `setVoid` 回滚。
     * **两个座序都判**，因为旧实现只在一个座序上错（另一个恰好因为结算循环跳过 `voided` 而没贴上）——
     *   只测一个座序的话，修好与没修好长得一模一样。 */
    const run = function (armorSeat) {
      const st = game(); setEp(st, 9, 9);
      st.p[1 - armorSeat].boom = 1;      /* 激光眼**首次**使用要 1 颗爆珠（R32）⇒ 不给就是非法行动、什么都没发生 */
      st.events = []; X.startTurn(st);
      if (armorSeat === 0) { S.attemptAction(st, 0, SK.ARMOR, null); S.attemptAction(st, 1, SK.LASER_EYE, { target: 0 }); }
      else { S.attemptAction(st, 0, SK.LASER_EYE, { target: 1 }); S.attemptAction(st, 1, SK.ARMOR, null); }
      X.resolveActions(st);   /* 停在**结算后**：`Now` 要到回合末才被清（`play()` 会顺手清掉）⇒ 两格都判得动 */
      return st;
    };
    /* ⚠ 藤甲是 `target: 'enemy'`（rules.js:59「贴在对手身上」）⇒ 火弱落在**被贴的人**身上，
     *   判据也必须判那个人（判施放者会永远绿：施放者本来就不会被贴）。 */
    const a0 = run(0);
    ok(a0.actions[0].voided, '藤甲（座 0 用）必须被作废 —— 否则这条用例是空枪');
    ok(!a0.p[1].fireWeakNow && !a0.p[1].fireWeakNext, '被作废 ⇒ 对手身上一格都不许挂上（旧实现两格都亮）');
    const a1 = run(1);
    ok(a1.actions[1].voided, '藤甲（座 1 用）必须被作废');
    ok(!a1.p[0].fireWeakNow && !a1.p[0].fireWeakNext, '另一个座序同样一格都不许挂上');
    /* 正对照：**没有**激光眼时火弱必须照常亮 —— 否则上面两条可以靠"火弱功能整体坏掉"蒙过去 */
    const ctl = game(); setEp(ctl, 9, 9);
    ctl.events = []; X.startTurn(ctl);
    S.attemptAction(ctl, 0, SK.ARMOR, null); S.attemptAction(ctl, 1, SK.JI, null);
    X.resolveActions(ctl);
    ok(ctl.p[1].fireWeakNow && ctl.p[1].fireWeakNext, '正对照：没被作废的藤甲必须把火弱挂在**对手**身上（Now 与 Next 都亮）');
  });

  t('R58xN23b 多张藤甲贴同一目标：全部作废后恢复第一张贴上前的火弱基线', function () {
    const run = function (breakSecond) {
      const st = S.createState('multi', noJudge(), 4);
      for (const p of st.p) p.ep = 9;
      st.p[2].boom = 1; st.p[3].boom = 1;
      st.events = []; X.startTurn(st);
      S.attemptAction(st, 0, SK.ARMOR, { target: 3 });
      S.attemptAction(st, 1, SK.ARMOR, { target: 3 });
      S.attemptAction(st, 2, SK.LASER_EYE, { target: 0 });
      S.attemptAction(st, 3, breakSecond ? SK.LASER_EYE : SK.JI, breakSecond ? { target: 1 } : null);
      X.resolveActions(st);
      return st;
    };
    const partial = run(false);
    ok(partial.actions[0].voided && !partial.actions[1].voided, '只破第一张，另一张仍有效');
    ok(partial.p[3].fireWeakNow && partial.p[3].fireWeakNext, '仍有有效藤甲时火弱必须保持');
    const all = run(true);
    ok(all.actions[0].voided && all.actions[1].voided, '两张藤甲都被作废');
    ok(!all.p[3].fireWeakNow && !all.p[3].fireWeakNext, '全部作废后不得因逐张回滚重新挂上火弱');
  });

  t('N23 被激光眼作废的金刚盾**不挡也不触发判定伤害**（同族对照：它的副作用判在**消费侧** ⇒ 本来就对，钉住别再坏）', function () {
    /* 与藤甲同族的问题：金刚盾的格挡/判定伤害都走 `guardOf`→`actionOf`（消费侧），作废后自然不生效。
     * 这条用例把它钉住；判定序列故意给"必胜"，这样"判定伤害"那一格才是**有牙的**（否则恒败的 rng
     * 会让它无论判不判都不伤害 ⇒ 空枪）。 */
    const st = S.createState('multi', seqRng([0.1, 0.1, 0.1, 0.1]), 3);
    for (let i = 0; i < 3; i++) st.p[i].ep = 9;
    st.p[2].boom = 1;                    /* 激光眼首次使用要 1 颗爆珠（R32） */
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.GUN, { target: 1 });
    S.attemptAction(st, 1, SK.JINSHIELD, { target: 0 });
    S.attemptAction(st, 2, SK.LASER_EYE, { target: 1 });
    X.resolveActions(st); X.endTurn(st);
    ok(st.actions[1].voided, '金刚盾必须被作废');
    eq(st.p[1].hp, 2, '被作废 ⇒ 枪打进来（不许挡）');
    eq(st.p[0].hp, 3, '被作废 ⇒ 不许对目标造成判定伤害');
    /* 正对照：同一构造去掉激光眼 ⇒ 挡住 + 对声明目标造成 1 点判定伤害 */
    const st2 = S.createState('multi', seqRng([0.1, 0.1, 0.1, 0.1]), 3);
    for (let i = 0; i < 3; i++) st2.p[i].ep = 9;
    st2.events = []; X.startTurn(st2);
    S.attemptAction(st2, 0, SK.GUN, { target: 1 });
    S.attemptAction(st2, 1, SK.JINSHIELD, { target: 0 });
    S.attemptAction(st2, 2, SK.JI, null);
    X.resolveActions(st2); X.endTurn(st2);
    eq(st2.p[1].hp, 3, '正对照：金刚盾挡住枪');
    eq(st2.p[0].hp, 2, '正对照：判定胜 ⇒ 对声明目标造成 1 点伤害');
  });

  t('R15b 金刚盾判定伤害打向声明目标，不是反打攻击者', function () {
    const st = S.createState('multi', seqRng([0.1]), 3);
    for (const p of st.p) p.ep = 5;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.GUN, { target: 1 });
    S.attemptAction(st, 1, SK.JINSHIELD, { target: 2 });
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, 3, '攻击者不应被反打');
    eq(st.p[1].hp, 3, '金刚盾挡住来伤');
    eq(st.p[2].hp, 2, '声明目标受到 1 点判定伤害');
  });

  t('R44 净化：移除符咒并回血、清梦魇', function () {
    const st = game(); setEp(st, 5, 5);
    st.p[1].stickers = [{ owner: 0, age: 0 }, { owner: 0, age: 2 }];
    st.p[1].nightmare = true; st.p[1].hp = 3;
    play(st, SK.JI, SK.PURIFY);
    eq(st.p[1].stickers.length, 0);
    eq(st.p[1].hp, 4.5, '回合初梦魇-0.5 + n=3(2符咒+梦魇)净化回2');
    ok(!st.p[1].nightmare);
  });

  t('R34 贴贴可被防御挡；无架势则贴上', function () {
    const st = game(); setEp(st, 5, 0);
    play(st, SK.CURSE, SK.GUARD);
    eq(st.p[1].stickers.length, 0, '被挡');
    const st2 = game(); setEp(st2, 5, 0);
    play(st2, SK.CURSE, SK.JI);
    eq(st2.p[1].stickers.length, 1, '贴上');
  });

  t('R36/37 天火引爆符咒（符咒仍存、原型制御可挡）', function () {
    const st = game(); setEp(st, 5, 0);
    st.p[1].stickers = [{ owner: 0, age: 0 }, { owner: 1, age: 0 }]; // 一枚属对手不算
    st.p[1].hp = 5;
    play(st, SK.FIRESTORM, SK.JI);
    eq(st.p[1].hp, 4, '只引爆自己的1枚');
    eq(st.p[1].stickers.length, 2, '符咒仍在');
    const st2 = game(); setEp(st2, 5, 5);
    st2.p[1].stickers = [{ owner: 0, age: 0 }];
    play(st2, SK.FIRESTORM, SK.PROTO);
    eq(st2.p[1].hp, 3, '原型制御挡天火');
  });

  t('R63 天火可被转移（2026-11-06 用户裁定）：持有者声明转移伤害 ⇒ 自己那份转给指定目标', function () {
    /* R33 一直写"含爆头等额外伤害"，但旧引擎只在 deliverDamage 主伤害路径接转移拦截，
     * 天火/爆头走 rawDamage 实际转不走。这里走**完整 resolveActions 路径**直测天火那份。 */
    const st = game(); setEp(st, 5, 5);
    st.p[0].hp = 5; st.p[1].hp = 5;
    st.p[1].stickers = [{ owner: 0, age: 0 }];
    play(st, SK.FIRESTORM, SK.TRANSFER);
    eq(st.p[1].hp, 5, '被击方转走了自己那份（单跳）');
    eq(st.p[0].hp, 4, '落点吃 1 点火伤');
    eq(st.p[1].stickers.length, 1, '符咒仍存（R37 不变）');
  });

  t('R63 天火转移落点摆原型制御 ⇒ 按转移伤害口径穿透（2026-11-27 修正）；天火直击仍被原型制御挡下', function () {
    const st = S.createState('multi', noJudge(), 3);
    st.p[0].ep = 5; st.p[1].ep = 5; st.p[2].ep = 5;
    st.p[0].hp = 5; st.p[1].hp = 5; st.p[2].hp = 5;
    st.p[1].stickers = [{ owner: 0, age: 0 }];
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.FIRESTORM, null);
    S.attemptAction(st, 1, SK.TRANSFER, { target: 2 });   // P1 把自己那份转给 P2（不是天火主人 P0）
    S.attemptAction(st, 2, SK.PROTO, null);               // 落点 P2 摆原型制御
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 5, 'P1 转走了');
    eq(st.p[2].hp, 4, '天火被转移后按转移伤害穿透落点的原型制御（P2 掉 1 血）');
    eq(st.p[0].hp, 5, '施法者 P0 无事');
    ok(st.events.some(function (e) { return e.type === 'transfer' && e.via === 'firestorm' && e.to === 1 && e.dest === 2; }), '必须有 firestorm 转移事件');
  });

  t('R63 爆头/无来源伤害的单跳转移 helper（spec 直测；完整狙击路径里该分支是极窄边角，见 R63 可达性注）', function () {
    // ① 声明了转移 ⇒ 转给指定目标
    const st = game(); setEp(st, 5, 5);
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 1, SK.TRANSFER, null);
    X.extraHitWithTransfer(st, 1, 1, '爆头', 'headshot', { from: 0 });
    eq(st.p[1].hp, 3, '爆头那份被转走');
    eq(st.p[0].hp, 2, '落点（狙击手本人）吃 1 点');
    // ② 没声明转移 ⇒ 原地落地（与旧 rawDamage 行为逐字同）
    const st2 = game();
    st2.events = []; X.startTurn(st2);
    S.attemptAction(st2, 1, SK.JI, null);
    X.extraHitWithTransfer(st2, 1, 1, '爆头', 'headshot', { from: 0 });
    eq(st2.p[1].hp, 2, '无转移 ⇒ 原地落地');
    eq(st2.p[0].hp, 3, '攻击者无事');
    // ③ 天火变体：转出后穿透落点原型制御；未转出直击时原型制御仍挡下
    const st3 = game(); setEp(st3, 5, 5);
    st3.events = []; X.startTurn(st3);
    S.attemptAction(st3, 0, SK.PROTO, null);
    S.attemptAction(st3, 1, SK.TRANSFER, null);
    X.extraHitWithTransfer(st3, 1, 1, '天火', 'firestorm', { type: R.DMG.FIRE, respectProto: true, from: 0 });
    eq(st3.p[1].hp, 3, '转走了');
    eq(st3.p[0].hp, 2, '转出后穿透落点原型制御');
    const st4 = game(); setEp(st4, 5, 5);
    st4.events = []; X.startTurn(st4);
    S.attemptAction(st4, 1, SK.PROTO, null);
    X.extraHitWithTransfer(st4, 1, 1, '天火', 'firestorm', { type: R.DMG.FIRE, respectProto: true, from: 0 });
    eq(st4.p[1].hp, 3, '直击未转移时，原型制御仍照挡');
  });

  t('R62 天火阶梯计价：首下 1ジ ‖ 连续使用 2ジ ‖ 隔开重置 1ジ', function () {
    const st = game(); setEp(st, 9, 9);
    st.p[1].hp = 9; st.p[0].hp = 9;                      // 抬血防提前死亡干扰
    st.p[1].stickers = [{ owner: 0, age: 0 }];           // 有符咒可引（R64 起：无符时天火条件不满足，见 R64 用例）
    play(st, SK.FIRESTORM, SK.JI);
    eq(st.p[0].ep, 8, '首下扣 1（9→8）');
    play(st, SK.FIRESTORM, SK.JI);                       // 上一手也是天火 ⇒ 连用价
    eq(st.p[0].ep, 6, '连续使用扣 2（8→6）');
    play(st, SK.JI, SK.JI);                              // 隔一手 ジ ⇒ 重置
    eq(st.p[0].ep, 7, '中间出 ジ 攒回 1');
    play(st, SK.FIRESTORM, SK.JI);
    eq(st.p[0].ep, 6, '隔开后回到首下价 1（7→6）');
    /* 负对照：2ジ 买不起连用价时必须 invalid，而不是按 1ジ 放行 */
    const st2 = game(); setEp(st2, 1, 9);
    st2.p[1].stickers = [{ owner: 0, age: 0 }];
    st2.p[0].lastSkill = SK.FIRESTORM;                   // 直接构造"上一手是天火"
    st2.events = [];
    X.startTurn(st2);
    const r = S.attemptAction(st2, 0, SK.FIRESTORM, {});
    eq(r.outcome, 'insufficient', '只有 1ジ 时连用价 2ジ 必须买不起（不静默按首下价放行）');
  });

  t('R64 天火无符咒不可发动（2026-11-06 用户裁定）：条件不满足 ⇒ 不扣费不结算；贴在已死持有者身上的不算数', function () {
    const Play = window.EpirusPlay;
    // ① 场上没有自己贴的符咒 ⇒ ok=false、合法表里没有、attemptAction 拒绝且 1 ジ 不扣
    const st = game(); setEp(st, 5, 9);
    st.p[0].hp = 9; st.p[1].hp = 9;
    eq(S.computeCost(st, 0, SK.FIRESTORM).ok, false, '无符咒 ⇒ computeCost ok=false（R64）');
    ok(Play.legalActions(st, 0).every(function (l) { return l.key !== SK.FIRESTORM; }), '合法动作表里没有天火');
    st.events = []; X.startTurn(st);
    const r = S.attemptAction(st, 0, SK.FIRESTORM, {});
    eq(r.outcome, 'invalid', '无符咒的天火必须被拒（不静默放行）');
    eq(st.p[0].ep, 5, '1 ジ 未扣（条件不满足 ≠ 无效出招惩罚）');
    // ② 对手的符咒 / 贴在已死持有者身上的 ⇒ 都不算数（与 resolve 引爆清单同口径）
    const st2 = game(); setEp(st2, 5, 9);
    st2.p[1].stickers = [{ owner: 1, age: 0 }];          // 自己贴给自己的（owner=1）不算 0 号的
    eq(S.computeCost(st2, 0, SK.FIRESTORM).ok, false, '只有别人贴的符咒 ⇒ 仍不可发动');
    const st3 = S.createState('multi', noJudge(), 3);
    st3.p[0].ep = 5; st3.p[1].hp = 0; st3.p[2].ep = 5;   // P1 已死
    st3.p[1].stickers = [{ owner: 0, age: 0 }];          // 死人身上的符咒不可引爆
    eq(S.computeCost(st3, 0, SK.FIRESTORM).ok, false, '符咒贴在已死持有者身上 ⇒ 不算数');
    st3.p[1].hp = 3;
    eq(S.computeCost(st3, 0, SK.FIRESTORM).ok, true, '同一枚符咒、持有者活着 ⇒ 可发动（反证 ② 的判定点是 hp）');
  });

  t('R54 挑衅：不攻击则回合末-1；攻击则无事', function () {
    const st = game(); setEp(st, 0, 5);
    st.p[1].tauntActive = true; st.p[1].tauntBy = [0];   // v1.5.138：义务要带"必须打谁"（2P=对面）
    play(st, SK.JI, SK.GUN);
    eq(st.p[1].hp, 3, '用了枪不违约(受自己攻击?)'); // gun at 你——无防御 你-1
    eq(st.p[0].hp, 2, '枪命中你');
    const st2 = game(); setEp(st2, 0, 0); st2.p[1].tauntActive = true; st2.p[1].tauntBy = [0];
    play(st2, SK.JI, SK.JI);
    eq(st2.p[1].hp, 2, '未攻击违约-1');
  });

  t('R54b 挑衅合规必须**打对目标**（v1.5.138 指向盲审计；2P 恒等 ⇒ 3P 反证组）', function () {
    /* 组1：P2 挑衅 P1，P1 攻击第三人 P0（错误目标）⇒ 违约（旧实现：只看 TAUNT_SATISFY 会误判合规）。 */
    const run = function (attackTarget) {
      const st = S.createState('multi', noJudge(), 3);
      for (let i = 0; i < 3; i++) st.p[i].ep = 9;
      st.events = []; X.startTurn(st);
      S.attemptAction(st, 0, SK.JI, null);
      S.attemptAction(st, 2, SK.TAUNT, { target: 1 });      // 这回合挑 ⇒ 下回合义务
      S.attemptAction(st, 1, SK.JI, null);
      X.resolveActions(st); X.endTurn(st);                   // pending → active
      X.startTurn(st);
      S.attemptAction(st, 0, SK.JI, null);
      S.attemptAction(st, 1, SK.GUN, { target: attackTarget }); // P1 的枪指谁由组别给
      S.attemptAction(st, 2, SK.JI, null);
      X.resolveActions(st); X.endTurn(st);
      return st;
    };
    const wrong = run(0);   // 打第三人 P0
    ok(wrong.events.some(function (e) { return e.reason === '挑衅违约'; }), '攻击错误目标 ⇒ 必须违约（旧实现红）');
    eq(wrong.p[1].hp, 2, 'P1 违约 -1');
    const right = run(2);   // 打挑衅者 P2
    ok(!right.events.some(function (e) { return e.reason === '挑衅违约'; }), '打对挑衅者 ⇒ 免罚');
    /* 组3：挑主 P2 在义务期内被 P0 打死 ⇒ 义务不可履行 ⇒ 免罚（死亡兜底豁免） */
    const st3 = S.createState('multi', noJudge(), 3);
    for (let i = 0; i < 3; i++) st3.p[i].ep = 9;
    st3.events = []; X.startTurn(st3);
    S.attemptAction(st3, 0, SK.JI, null);
    S.attemptAction(st3, 2, SK.TAUNT, { target: 1 });
    S.attemptAction(st3, 1, SK.JI, null);
    X.resolveActions(st3); X.endTurn(st3);
    X.startTurn(st3);
    st3.p[2].hp = 0;                                        // 挑主阵亡
    S.attemptAction(st3, 0, SK.JI, null);
    S.attemptAction(st3, 1, SK.JI, null);                   // 被挑者只能ジ
    X.resolveActions(st3); X.endTurn(st3);
    ok(!st3.events.some(function (e) { return e.reason === '挑衅违约'; }), '挑主全死 ⇒ 义务免罚');
    eq(st3.p[1].hp, 3, '免罚不掉血');
  });

  t('R54c 挑衅：同等级抵消免罚，非抵消无效化仍违约', function () {
    const run = function (kind) {
      const st = S.createState('multi', noJudge(), 3);
      for (let i = 0; i < 3; i++) st.p[i].ep = 9;
      st.events = []; X.startTurn(st);
      S.attemptAction(st, 0, SK.TAUNT, { target: 1 });
      S.attemptAction(st, 2, SK.JI, null);
      S.attemptAction(st, 1, SK.JI, null);
      X.resolveActions(st); X.endTurn(st);
      X.startTurn(st);
      S.attemptAction(st, 0, kind === 'mini' ? SK.MINI_T : (kind === 'high' ? SK.BIG_T : SK.GUN), { target: 1 });
      S.attemptAction(st, 1, SK.GUN, { target: 0 });
      S.attemptAction(st, 2, SK.JI, null);
      X.resolveActions(st); X.endTurn(st);
      return st;
    };
    const cancel = run('cancel');
    eq(cancel.p[1].hp, 3, '同等级枪枪抵消 ⇒ 不算挑衅违约');
    ok(cancel.events.some(function (e) { return e.type === 'tauntCheck' && e.pid === 1 && e.ok === true; }), '同等级抵消必须如实报 ok=true');
    const mini = run('mini');
    eq(mini.p[1].hp, 2, '被小雷无效化 ⇒ 挑衅违约 -1');
    ok(mini.events.some(function (e) { return e.type === 'tauntCheck' && e.pid === 1 && e.ok === false; }), '小雷无效化必须报 ok=false');
    const high = run('high');
    eq(high.p[1].hp, 0, '被高优先级大雷无效化 ⇒ 大雷 2 伤 + 挑衅违约 1');
    ok(high.events.some(function (e) { return e.type === 'tauntCheck' && e.pid === 1 && e.ok === false; }), '高优先级阻止必须报 ok=false');
  });

  t('R54d 挑衅：镜面复制的攻击相抵后仍按实际技能履约', function () {
    const st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) { p.ep = 9; p.hp = 5; }
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.TAUNT, { target: 1 });
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    X.startTurn(st);
    S.attemptAction(st, 0, SK.GUN, { target: 1 });
    S.attemptAction(st, 1, SK.MIRROR, { target: 2, target2: 0 });
    S.attemptAction(st, 2, SK.GUN, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    ok(st.actions[0].voided && st.actions[1].voided, 'P0 的枪与 P1 镜面复制的枪应相抵');
    eq(st.actions[1].voidReason, '相抵', '镜面行动必须保留相抵原因');
    ok(st.events.some(function (e) { return e.type === 'tauntCheck' && e.pid === 1 && e.ok === true; }), '镜面复制枪相抵必须算履约');
    eq(st.p[1].hp, 5, 'P1 不得因挑衅违约额外掉血');
    eq(st.p[0].hp, 4, 'P2 的独立一枪仍应命中 P0');
  });

    t('R23d 过载炮反制必须"攻击指回炮手"（v1.5.138 指向盲：2P 恒等 ⇒ 3P 反证）', function () {
    /* A炮B、B枪**C**（B 没理 A）：旧实现只看 B 出了攻击卡就白废 A 的炮。修后 B 的枪不指向 A ⇒ 炮应照常打 B。 */
    const st = S.createState('multi', noJudge(), 3);
    for (let i = 0; i < 3; i++) st.p[i].ep = 9;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.CANNON, { target: 1 });
    S.attemptAction(st, 1, SK.GUN, { target: 2 });     // B 打第三人
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    ok(!st.events.some(function (e) { return e.type === 'cannonCountered'; }), 'B 的枪没指炮手 ⇒ 不得判"过载炮被抵消"');
    eq(st.p[1].hp, 2, '炮照常落到 B');
    eq(st.p[2].hp, 2, 'B 的枪打到 C');
    const st2 = S.createState('multi', noJudge(), 3);
    for (let i = 0; i < 3; i++) st2.p[i].ep = 9;
    st2.events = []; X.startTurn(st2);
    S.attemptAction(st2, 0, SK.CANNON, { target: 1 });
    S.attemptAction(st2, 1, SK.GUN, { target: 0 });    // B 反指炮手 ⇒ 该抵消
    S.attemptAction(st2, 2, SK.JI, null);
    X.resolveActions(st2); X.endTurn(st2);
    ok(st2.events.some(function (e) { return e.type === 'cannonCountered'; }), 'B 的枪指回炮手 ⇒ 必须抵消');
  });

  t('R38b 小雷三人成环 A→B→C→A：**全部无效果**（v1.5.138；旧实现只认两两互指 ⇒ 先手独赢）', function () {
    const st = S.createState('multi', noJudge(), 3);
    for (let i = 0; i < 3; i++) st.p[i].ep = 9;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MINI_T, { target: 1 });
    S.attemptAction(st, 1, SK.MINI_T, { target: 2 });
    S.attemptAction(st, 2, SK.MINI_T, { target: 0 });
    X.resolveActions(st);
    ok(st.events.some(function (e) { return e.type === 'thunderRing'; }), '三人环必须发 thunderRing');
    ok([0, 1, 2].every(function (i) { return st.actions[i] && st.actions[i].voided; }), '环上三人全部作废');
    eq(st.p.map(function (p) { return p.hp; }).join(','), '3,3,3', '无人受击/被爆头（"不会有任何效果"）');
  });

  t('R39b 贴贴可被**八卦阵**阻挡（v1.5.138：blockKinds 漏了 bagua）', function () {
    const st = S.createState('multi', noJudge(), 3);
    for (let i = 0; i < 3; i++) st.p[i].ep = 9;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.CURSE, { target: 1 });
    S.attemptAction(st, 1, SK.BAGUA, null);            // P1 摆八卦阵（判定必胜的稳态用 rng 偏向：见下）
    S.attemptAction(st, 2, SK.JI, null);
    st.p[1].baguaExtra = true;                         // 若判定失败仍可挡（八卦阵挡贴贴不依赖判定赢）
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].stickers.length, 0, '八卦阵应挡下贴贴（旧实现漏 block ⇒ 会被贴上）');
  });
  t('R23 转移伤害：转给**指定目标**（不是弹回攻击者）；坦克穿透', function () {
    /* v1.5.136（用户实机报的 bug ①）：旧实现把转移写成"弹回攻击者"，而 2 人局里"指定目标"
     * 与"攻击者"恒同一人 ⇒ 老用例永远分不出来。这里补 3 人反证组：指定目标≠攻击者。 */
    const st = game(); setEp(st, 5, 5);
    play(st, SK.GUN, SK.TRANSFER, { target: 1 }, { target: 0 });
    eq(st.p[1].hp, 3, '转移者无事');
    eq(st.p[0].hp, 2, '（2P 巧合组）指定=攻击者 ⇒ 落攻击者');
    const s3 = S.createState('multi', noJudge(), 3);
    s3.p[0].ep = 5; s3.p[1].ep = 5; s3.p[2].ep = 5;
    s3.events = []; X.startTurn(s3);
    S.attemptAction(s3, 0, SK.GUN, { target: 1 });
    S.attemptAction(s3, 1, SK.TRANSFER, { target: 2 });   // P1 把伤害转给 P2（不是打他的 P0）
    S.attemptAction(s3, 2, SK.JI, null);
    X.resolveActions(s3); X.endTurn(s3);
    eq(s3.p[0].hp, 3, 'P0（攻击者）不该吃自己的转移伤害 —— 旧实现在这里必红');
    eq(s3.p[1].hp, 3, '转移者无事');
    eq(s3.p[2].hp, 2, '指定目标 P2 吃到转移伤害');
    const tf = s3.events.filter(function (e) { return e.type === 'transfer'; });
    ok(tf.length === 1 && tf[0].dest === 2 && tf[0].to === 1, 'transfer 事件必须带 dest=指定目标（UI 文案要吃这个字段）');
    const st2 = game(); setEp(st2, 5, 5);
    play(st2, SK.TANK, SK.TRANSFER, { target: 1 }, { target: 0 });
    eq(st2.p[1].hp, 2, '坦克破转移');
    eq(st2.p[0].hp, 3);
  });

  t('R23b 地雷波的转移性（N6 裁定）：后续 buff 雷可被转移一跳；埋雷当回合即炸不可转移', function () {
    /* 4 人局：P0 埋雷（旧雷/新雷两组），P2 枪打 P0 直接引爆；P1 的转移指定 P3。
     * 波（除雷主外的所有人）：旧雷组 ⇒ P1 把这一跳转给 P3（P3 挨两跳：自己那跳+转来的一跳）；
     * 新雷组 ⇒ P1 转移无效，一人一跳。转移仍只走一跳；最终落点若持有旧雷，按 N20 照常成为间接雷主。 */
    function build(mineAsCurrentRound) {
      const st = S.createState('multi', noJudge(), 4);
      for (let i = 0; i < 4; i++) st.p[i].ep = 5;
      st.events = []; X.startTurn(st);
      /* ⚠️ `startTurn` 会推进 `st.round` ⇒ mineRound 必须按**结算回合**写（先手写在 build 时会差 1） */
      st.p[0].mineArmed = true;
      st.p[0].mineTurns = 3;
      st.p[0].mineRound = mineAsCurrentRound ? st.round : (st.round - 1);
      S.attemptAction(st, 0, SK.JI, null);
      S.attemptAction(st, 1, SK.TRANSFER, { target: 3 });
      S.attemptAction(st, 2, SK.GUN, { target: 0 });
      S.attemptAction(st, 3, SK.JI, null);
      X.resolveActions(st); X.endTurn(st);
      return st;
    }
    const old = build(false);
    eq(old.p[0].hp, 2, '雷主被枪 -1（雷不烧主）');
    eq(old.p[1].hp, 3, 'P1 把 buff 雷的一跳转走了 ⇒ 无事');
    eq(old.p[2].hp, 2, 'P2 吃到直接波');
    eq(old.p[3].hp, 1, 'P3 = 自己那跳 + P1 转来的一跳');
    ok(old.events.some(function (e) { return e.type === 'transfer' && e.via === 'mine' && e.dest === 3 && e.to === 1; }),
      '转移雷波必须发 transfer 事件（via=mine，UI 要能显示）');
    const fresh = build(true);
    eq(fresh.p[1].hp, 2, '当回合埋当回合炸 ⇒ 不可转移，P1 自己挨');
    eq(fresh.p[3].hp, 2, 'P3 只吃自己那跳');
  });
  t('N20f 合并间接波：转移不得绕过间接雷主豁免，战功由全体雷主均分', function () {
    const st = S.createState('multi', noJudge(), 4);
    for (const p of st.p) { p.hp = 5; p.ep = 9; }
    st.events = []; X.startTurn(st);
    for (const pid of [0, 1, 2]) { st.p[pid].mineArmed = true; st.p[pid].mineTurns = 3; st.p[pid].mineRound = st.round - 1; }
    S.attemptAction(st, 0, SK.JI, null);
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.GUN, { target: 0 });
    S.attemptAction(st, 3, SK.TRANSFER, { target: 1 });
    X.resolveActions(st);
    eq(JSON.stringify(st.p.map(function (p) { return p.hp; })), '[3,3,4,4]', 'P3 的转移不得把合并波送回豁免的 P1');
    const merged = st.events.filter(function (e) { return e.type === 'damage' && e.via === 'mine' && e.sourceShares; });
    eq(merged.length, 2, '合并波应命中 P0/P3 两名非雷主');
    ok(merged.every(function (e) { return JSON.stringify(e.sourceShares) === '[1,2]' && e.attributedTo == null; }), '合并波归因必须列出全体雷主且不独占首位');
    const tie = S.createState('multi', noJudge(), 3);
    for (const p of tie.p) p.hp = 0;
    tie.events = [{ type: 'damage', to: 0, amt: 1, source: null, sourceShares: [1, 2] }];
    X.checkOver(tie);
    eq(tie.winner, 'draw', '全灭时两名雷主各得 0.5 战功，不得偏向首位');
  });
  t('N20g 旧雷波转移后的最终落点若持有旧雷，照常成为间接雷主', function () {
    const st = S.createState('multi', noJudge(), 4);
    for (const p of st.p) { p.hp = 5; p.ep = 9; }
    st.events = []; X.startTurn(st);
    for (const pid of [0, 3]) { st.p[pid].mineArmed = true; st.p[pid].mineTurns = 3; st.p[pid].mineRound = st.round - 1; }
    S.attemptAction(st, 0, SK.JI, null);
    S.attemptAction(st, 1, SK.TRANSFER, { target: 3 });
    S.attemptAction(st, 2, SK.GUN, { target: 0 });
    S.attemptAction(st, 3, SK.JI, null);
    X.resolveActions(st);
    const mines = st.events.filter(function (e) { return e.type === 'mine'; });
    eq(mines.length, 2, '应有一次直接触发与一次间接触发');
    eq(JSON.stringify(mines[1].from), '[3]', '实际吃到转移雷波的 P3 应成为间接雷主');
    eq(JSON.stringify(st.p.map(function (p) { return p.hp; })), '[3,4,3,3]', 'P1 的合并波转移指向豁免雷主 P3 时不生效');
  });
  t('R62 多人局存活降到 2 人 ⇒ MULTI_ONLY（双枪/镜面/全息）动态禁用；回到 3 人恢复（用户 09-21 裁定）', function () {
    const Play = window.EpirusPlay;
    const has = function (st, key) { return Play.legalActions(st, 0).some(function (l) { return l.key === key; }); }
    const st = S.createState('multi', noJudge(), 4);
    for (let i = 0; i < 4; i++) st.p[i].ep = 9;
    ok(has(st, SK.HOLO), '4 人存活：全息屏障必须在菜单里');
    ok(has(st, SK.DUAL_GUN) && has(st, SK.MIRROR), '4 人存活：双枪/镜面必须在菜单里');
    ok(S.canUseSkillInMode(st, SK.DUAL_GUN) && S.canUseSkillInMode(st, SK.MIRROR), '3+ 人：canUseSkillInMode 直接判为可用（原 N2 断言并入）');
    st.p[2].hp = 0;
    ok(has(st, SK.HOLO), '3 人存活：全息仍须可用（阈值是 ≤2，不是 <3 人开局）');
    st.p[3].hp = 0;                                     // 只剩 0/1 两人
    ok(!has(st, SK.HOLO), '残局 2 人 ⇒ 全息屏障不得再出现在菜单（旧实现：一直可用 ⇒ 93 残局浪费 1ジ）');
    ok(!has(st, SK.DUAL_GUN) && !has(st, SK.MIRROR), '残局 2 人 ⇒ 双枪/镜面同样禁用');
    ok(!S.canUseSkillInMode(st, SK.DUAL_GUN) && !S.canUseSkillInMode(st, SK.MIRROR), '残局 2 人：canUseSkillInMode 直接判为禁用（原 N2 断言并入）');
    const r = S.attemptAction(st, 0, SK.HOLO, { target: 1 });
    ok(r && r.outcome !== 'ok', '硬闯也要被拒（attemptAction 不返回 ok）');
    st.p[2].hp = 1;                                     // 回到 3 人存活
    ok(has(st, SK.HOLO), '人数回到 3+ ⇒ 动态恢复可用');
  });
  t('R62b 回合结束后提交窗口标记失效：死者立即退出目标与多人卡判定', function () {
    const Play = window.EpirusPlay;
    const st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) p.ep = 5;
    st.p[2].hp = 1;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.GUN, { target: 2 });
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[2].hp, 0, 'P2 已被击杀');
    eq(JSON.stringify(S.opponentsOf(st, 0)), '[1]', '回合末不得再把死者列为目标');
    eq(S.resolveTarget(st, 0, SK.GUN, { target: 2 }), 1, '显式指向死者应立即回退到存活对手');
    const legal = Play.legalActions(st, 0).map(function (l) { return l.key; });
    ok(R.MULTI_ONLY.every(function (k) { return legal.indexOf(k) < 0; }), '实际只剩两人时多人专用卡必须立即禁用');
    ok(st.actions[2] && st.actions[2].key === SK.JI, '行动槽仍供日志与复盘展示');
    X.startTurn(st);
    ok(st.actions[2] === null, '下回合开始行动槽已清空，死者不沿用上回合行动（原 N12b 断言并入）');
  });
  t('R23c 转移伤害**不得**干扰狙击（用户裁定 09-20 深夜：可干扰的是激光眼等带攻击效果技能）', function () {
    /* v1.5.13 把旧口径里的 `|| ta.key===SK.TRANSFER` 收窄成"指向狙击手的转移才干扰"——但**转移本就不该
     * 在干扰集合里**：它不"带攻击效果"，只是把已落下的伤害转走。反证组：第三人 P2 把转移指向狙击手 P0
     * （旧代码：狙击被废、P1 不掉血；新代码：狙击照常命中 P1）。干扰对照组走 D20（枪指狙击手⇒必废）。 */
    const st = S.createState('multi', noJudge(), 3);
    for (let i = 0; i < 3; i++) st.p[i].ep = 9;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.SNIPE, { target: 1 });
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.TRANSFER, { target: 0 });   // P2 的转移**指着狙击手**
    X.resolveActions(st); X.endTurn(st);
    ok(!st.events.some(function (e) { return e.type === 'voided' && e.by === '狙击被干扰'; }),
      '转移指向狙击手 ⇒ 不得判"狙击被干扰"');
    eq(st.p[1].hp, 2, '狙击必须照常落在目标身上');
    eq(st.p[2].hp, 3, 'P2 没挨打 ⇒ 他的转移本来就不该有事');
  });
  t('R60 双大雷互轰：均2伤、各禁用自己当回合用的大雷', function () {
    const st = game(); setEp(st, 5, 5);
    play(st, SK.BIG_T, SK.BIG_T);
    eq(st.p[0].hp, 1); eq(st.p[1].hp, 1);
    ok((st.p[0].cooldown[SK.BIG_T] || 0) > 0, 'P0 大雷被禁用');
    ok((st.p[1].cooldown[SK.BIG_T] || 0) > 0, 'P1 大雷被禁用');
  });

  t('R31 避雷针：情形A废雷反噬+回馈能量；情形B设守卫', function () {
    const st = game(); setEp(st, 4, 2);
    play(st, SK.ROD, SK.MINI_T);
    eq(st.p[1].hp, 2, '小雷使用者被反噬1');
    eq(st.p[0].ep, 2, '回馈小雷花费2'); // 4-4(rod cost)+2
    ok(st.actions[1].voided);
    const st2 = game(); setEp(st2, 4, 0);
    play(st2, SK.ROD, SK.JI);
    eq(st2.p[0].rodGuard, 3, '情形B守卫3回合');
    /* 原 D31 场景二并入：免雷窗口必须挡电磁炮（不能只挡小雷）。 */
    const guard = S.createState('multi', noJudge(), 3);
    for (const p of guard.p) { p.ep = 9; p.hp = 5; }
    guard.p[2].elec = 1;
    X.startTurn(guard);
    guard.p[0].rodGuard = 4;
    S.attemptAction(guard, 2, SK.RAILGUN, { target: 0 });
    S.attemptAction(guard, 0, SK.JI, {}); S.attemptAction(guard, 1, SK.JI, {});
    X.resolveActions(guard);
    eq(guard.p[0].hp, 5, '避雷针免雷窗口必须挡下电磁炮（原 D31 断言并入）');
    ok(guard.actions[2].voided, '被挡的电磁炮行动作废（原 D31 断言并入）');
    ok(guard.events.some(e => e.type === 'rodBlock' && e.by === R.SK.RAILGUN), '必须出现 rodBlock(电磁炮)（原 D31 断言并入）');
  });

  t('R42/43 过载炮三阶段', function () {
    const st = game(); setEp(st, 5, 5);
    play(st, SK.CANNON, SK.JI);           // 阶段1: 目标-1
    eq(st.p[1].hp, 2);
    setEp(st, 5, 5); st.p[1].hp = 3;
    play(st, SK.CANNON, SK.JI);           // 阶段2: 目标-1
    eq(st.p[1].hp, 2); eq(st.p[0].ep, 0, '耗光ジ');
    setEp(st, 5, 5); st.p[1].hp = 3; st.p[1].ep = 5;
    play(st, SK.CANNON, SK.CHARGE);   // 阶段3: 目标-1+失ジ, 自损1（电脑蓄能避免同回合补ジ干扰断言）
    eq(st.p[1].hp, 2); eq(st.p[1].ep, 0);
    eq(st.p[0].hp, 2, '自损1');
    eq(st.p[0].ep, 0);
  });

  t('R37 天火：**不需要目标**，引爆全场自己贴的符咒（每个目标各受其枚数伤害）', function () {
    /* 用户报的 UI bug 的根因（v1.5.107）：卡面错声明成 `target:'enemy'` ⇒ UI 弹目标选择、AI 按对手造候选，
     * 而引擎也只在 `you = state.p[t]` 上引爆。权威口径：README「你贴出的符咒引爆」·
     * `RULES-2P:240`「**每个目标**每枚符咒受 1 火伤害」· `RULES-NP:322` 列为「仅空指」。
     * 本用例**能反证**：旧实现只会打中"选中的那一个" ⇒ 两个受害者里必有一个满血。 */
    const st = S.createState('multi', { next: function () { return 0.9; } }, 3);
    st.p[1].stickers = [{ owner: 0, age: 0 }];              // 0 号贴的 1 枚
    st.p[2].stickers = [{ owner: 0, age: 1 }, { owner: 2, age: 0 }];   // 1 枚是我的 + 1 枚不是我的
    st.p[0].ep = 2;
    X.startTurn(st);
    ok(window.EpirusPlay.legalActions(st, 0).some(l => l.key === R.SK.FIRESTORM), '天火不带 target 也在合法动作表里（原 D93 断言并入）');
    S.attemptAction(st, 0, R.SK.FIRESTORM, {});
    S.attemptAction(st, 1, R.SK.JI, {});
    S.attemptAction(st, 2, R.SK.JI, {});
    X.resolveActions(st);
    const fEvs = st.events.filter(e => e.type === 'damage' && e.via === 'firestorm');
    ok(fEvs.length > 0 && fEvs.every(e => e.source == null), '天火伤害事件不带 source（原 D93 断言并入）');
    ok(st.p[1].stickers.length > 0 || st.p[2].stickers.length > 0, '引爆后符咒仍在（原 D93 前置自证并入）');
    X.endTurn(st);
    eq(st.p[1].hp, 2, '受害者 1：我贴的 1 枚 ⇒ 1 点火伤');
    eq(st.p[2].hp, 2, '受害者 2：我贴的 1 枚 ⇒ 1 点火伤（**别人贴的那枚不算**）');
    eq(R.byKey[R.SK.FIRESTORM].target, 'self', '卡面声明必须是"不需要目标"⇒ UI 不再弹目标选择');
  });

  t('结算顺序裁定（v1.5.106 用户裁定）：同层内**资源型先结算** ⇒ 过载炮第 3 发吃到目标本回合刚生的ジ', function () {
    /* 复核 §10-4 实测：同层原先按座位轮换 ⇒ 炮手 0 号先手只吃到 6、炮手 3 号后手 9 ジ全没 ⇒
     * **同一发炮差 3 ジ，纯粹由座位决定**。用户裁定：资源型（ENERGY 类 = ジ/蓄能/聚能环）先结算。
     * 本用例**能反证**：2 人局的旧顺序是恒等（炮手先）⇒ 会读到目标 ep=3（先清空、后 +3）；
     * 修好后是 0（环先 +3、炮随后清空）。 */
    const st = game(); setEp(st, 5, 0);
    st.p[0].cannonCount = 2;        // 本次出手即第 3 发（出招即计次 ⇒ 结算时读到 3）
    st.p[1].ringStreak = 2;         // 连续第 3 次 ⇒ 结算 +3
    play(st, SK.CANNON, SK.RING);
    eq(st.p[1].ep, 0, '资源型先算：环 +3 之后被炮清空 ⇒ 目标终局 0（旧顺序会留下 3）');
  });

  t('R10 聚能环连击收益', function () {
    const st = game(); setEp(st, 5, 0);
    play(st, SK.RING, SK.JI);
    eq(st.p[0].ep, 3, '首用 5-3+1');
    setEp(st, 0, 0);
    play(st, SK.RING, SK.JI);   // 连续第2次：花费0，+2
    eq(st.p[0].ep, 2, '2用(连续) +2');
    setEp(st, 0, 0);
    play(st, SK.RING, SK.JI);   // 第3次：+3
    eq(st.p[0].ep, 3, '3用 +3');
  });

  t('R10 被小雷无效化的聚能环**不续计**（v1.5.105 修：出招即计次 + 复位漏 voided ⇒ 打断反而送 +3）', function () {
    /* 用户实盘（`results/epirus-battle-26回合.txt:52-64`）：
     *   第 9 回合 玩家1 聚能环 被 玩家2 雷击之枪 无效化 ⇒ 本回合无ジ进账（这部分原本就是对的）；
     *   第 10 回合 玩家1 再聚能环 ⇒ **直接 +3**（最高档）。
     * 根因：`state.js:190` 出招即 `ringStreak++`，而 `endTurn` 的复位只看 `outcome === 'ok'`，
     *       `setVoid` 只置 `voided` ⇒ 被废的那次照样算"续"。
     * 本用例是**能反证**的：旧实现第二回合会读到 ep=5（免费续 + 吃满档）/ streak=2，
     * 修好后是 ep=1（按"首次"花 3 得 1）/ streak=0。 */
    const st = game(); setEp(st, 5, 5);
    play(st, SK.RING, SK.MINI_T);            // 小雷 无效化 聚能环
    ok(st.actions[0].voided, '聚能环必须被无效化');
    eq(st.p[0].ep, 2, '被废 ⇒ 本回合没有环的收入（5-3）');
    eq(st.p[0].ringStreak, 0, '被废 ⇒ 连击计数必须归零（不得算作"续"）');
    setEp(st, 3, 5);
    play(st, SK.RING, SK.JI);                // 再来一次：必须按"首次"算（花 3 得 1）
    eq(st.p[0].ep, 1, '重新按首次算：3-3+1（旧实现会免费续 +2 ⇒ 5）');
  });

  t('R61 被小雷无效化的**激光眼**不写 lastSkill（v1.5.129：打断方不再白送一次"连用价"）', function () {
    /* 与 R10（被无效化的聚能环不续计）**同族的另一半**：`setVoid` 只置 `voided`、**不动** `outcome`，
     * 而 `endTurn` 原先只看 `outcome === 'ok'` ⇒ 被废掉的那一手照样成为 `lastSkill`。
     * 反应到规则上就是 **R32 被白送**：下一次激光眼只收 2 ジ、**且免爆破珠**。
     * 本用例能反证：旧实现会读到 `lastSkill = LASER_EYE`，且第二次激光眼在**没有爆珠**时照样成功。 */
    const st = game(); setEp(st, 5, 5); st.p[0].boom = 1;
    play(st, SK.LASER_EYE, SK.MINI_T);      // 小雷(pri5) 无效化 激光眼(pri3)
    ok(st.actions[0].voided, '激光眼必须被无效化');
    eq(st.p[0].lastSkill, null, '被无效化 ⇒ 不得写 lastSkill（旧实现写的是 LASER_EYE）');
    setEp(st, 5, 5); st.p[0].boom = 0;      // 故意不给爆珠：白送的"连用"恰好会绕过这个要求
    play(st, SK.LASER_EYE, SK.JI);
    eq(st.actions[0].outcome, 'invalid', '没有爆珠 ⇒ 必须按"首次"判为不合法（白送的连用会让它成功）');
    eq(st.p[1].hp, 3, '两次都没造成伤害（第一次被无效化、第二次没发动）');
  });

  t('R32 激光眼连续使用免爆破珠', function () {
    const st = game(); setEp(st, 3, 0); st.p[0].boom = 1;
    play(st, SK.LASER_EYE, SK.JI);   // 首次 1ジ+1爆珠
    eq(st.p[1].hp, 2);
    eq(st.p[0].ep, 2);
    eq(st.p[0].boom, 0);
    eq(st.p[0].lastSkill, SK.LASER_EYE);
    setEp(st, 5, 0); st.p[0].boom = 0;
    play(st, SK.LASER_EYE, SK.JI);   // 连续 2ジ
    eq(st.p[1].hp, 1);
    eq(st.p[0].boom, 0, '无需爆珠');
  });

  t('蓄能珠种白名单：非法 bead 拒绝且不覆写其他玩家字段', function () {
    const st = S.createState('multi', noJudge(), 3);
    st.p[0].ep = 2;
    X.startTurn(st);
    const r = S.attemptAction(st, 0, SK.CHARGE, { bead: 'hp' });
    eq(r.outcome, 'invalid', '非法珠种必须作废');
    eq(st.p[0].hp, 3, '不得覆写 HP');
    eq(st.p[0].ep, 2, '作废不扣费');
    const okR = S.attemptAction(st, 0, SK.CHARGE, { bead: 'boom' });
    eq(okR.outcome, 'ok', '合法爆珠仍可出招');
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].boom, 1, '合法珠种正常发放');
    eq(st.p[0].hp, 3, 'HP 保持');
  });

  t('多发激光眼同时结算：破层协助与余伤归因都均分', function () {
    const st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) { p.hp = 5; p.ep = 9; p.boom = 2; }
    X.startTurn(st);
    S.attemptAction(st, 0, SK.LASER_EYE, { target: 2 });
    S.attemptAction(st, 1, SK.LASER_EYE, { target: 2 });
    S.attemptAction(st, 2, SK.GUARD, {});
    X.resolveActions(st);
    const v = st.events.filter(e => e.type === 'voided' && e.by === SK.LASER_EYE);
    const d = st.events.filter(e => e.type === 'damage' && e.via === SK.LASER_EYE);
    eq(v.length, 1, '2 发合计破 1 层');
    eq(JSON.stringify(v[0].byPids), '[0,1]', '破层协助均分名单');
    eq(d.length, 1, '余 1 发造成 1 点光伤');
    eq(JSON.stringify(d[0].sourceShares), '[0,1]', '光伤归因均分名单');
    eq(st.p[2].hp, 4, '目标只受 1 点余伤');
  });

  t('R22 藤甲：自身反弹架势，对手被挂火弱(下回合火伤+1)', function () {
    const st = game(); setEp(st, 5, 5); st.p[0].hp = st.p[1].hp = 3;
    // 回合1：你穿藤甲(自身反弹架势)，对手枪击；反弹 + 给对手挂火弱
    play(st, SK.ARMOR, SK.GUN);
    eq(st.p[0].hp, 3, '藤甲反弹，你无事');
    eq(st.p[1].hp, 2, '枪被反弹');
    ok(st.p[1].fireWeakNext, '对手被挂火弱(下回合火伤+1)');
    // 回合2：对手火弱生效；你坦克(火)破防命中 → 伤害+1
    st.p[1].hp = 3; setEp(st, 5, 0);
    play(st, SK.TANK, SK.JI);
    eq(st.p[1].hp, 1, '火弱+1：坦克1+1=2伤');   // 3-2
    eq(st.p[0].hp, 3, '你无伤');
  });

  t('R58 藤甲覆盖面 +1 回合（用户裁定）：贴上**当回合**就吃火伤 +1，持续到下回合结束', function () {
    /* 旧文 R22「仅在下回合内有效」= 把藤甲当**纯预置 debuff**；用户 2026-09-18 要求它
     * **多覆盖一回合**（贴上就被利用）。实现：贴上时同时点亮 `fireWeakNow`（本回合）与
     * `fireWeakNext`（下回合）；到期沿用既有机制（回合末清 Now、Next 在回合开始被消费）。
     * 本用例**能反证**：旧实现只挂 Next ⇒ **当回合**那发坦克只吃 1 点（下面第一断言会红）。
     * ⚠️ 之所以要三人局：两人局里"贴上者"当回合已经没有第二个动作能去打那个目标。 */
    const st = S.createState('multi', { next: function () { return 0.9; } }, 3);
    st.p[0].ep = 9; st.p[1].ep = 9; st.p[2].hp = 6;
    function turn(k0, k1, o0, o1) {
      st.events = []; X.startTurn(st);
      S.attemptAction(st, 0, k0, o0); S.attemptAction(st, 1, k1, o1); S.attemptAction(st, 2, R.SK.JI);
      X.resolveActions(st); X.endTurn(st);
    }
    // 回合1：0 号把藤甲贴到 2 号（pri3），1 号**当回合**就用坦克（火）打 2 号 ⇒ 应吃 +1
    turn(R.SK.ARMOR, R.SK.TANK, { target: 2 }, { target: 2 });
    eq(st.p[2].hp, 4, '当回合：坦克 1 + 藤甲 1 = 2 点（旧实现只挂下回合 ⇒ 这里会是 5）');
    eq(st.p[2].fireWeakNow, false, '回合末清 Now（原 D94 断言并入）');
    eq(st.p[2].fireWeakNext, true, 'Next 留到下回合开始（原 D94 断言并入）');
    st.p[0].ep = 9; st.p[1].ep = 9;
    turn(R.SK.JI, R.SK.TANK, null, { target: 2 });
    eq(st.p[2].hp, 2, '下回合：仍然 2 点（Next 被提升为 Now）');
    st.p[0].ep = 9; st.p[1].ep = 9;
    turn(R.SK.JI, R.SK.TANK, null, { target: 2 });
    eq(st.p[2].hp, 1, '第三回合：只剩基础 1 点（buff 已到期）');
  });

  t('R59 地雷时效：**当前回合 + 其后两个回合**（用户裁定），第三回合结束后卸下；触发即失效；再埋=刷新', function () {
    /* 旧文 R38「持续**直到被触发**」= 永久。用户裁定取 **3 回合**（千问实测：严格单回合会把这张牌
     * 打成废牌 —— 引爆 1.90→0.08 次/局）。
     * 本用例**能反证**：旧实现（永久）第 4 回合仍然 `mineArmed` ⇒ 最后一个断言会红。 */
    const st = game(); setEp(st, 9, 9);
    play(st, SK.MINE, SK.JI);                 // 回合1 埋雷 ⇒ 计数 3 → 回合末 2
    ok(st.p[0].mineArmed && st.p[0].mineTurns === 2, '回合1 结束后仍在（覆盖本回合 + 后两回合）');
    play(st, SK.JI, SK.JI);                   // 回合2
    ok(st.p[0].mineArmed && st.p[0].mineTurns === 1, '回合2 结束后仍在（后两回合的第 1 个）');
    play(st, SK.JI, SK.JI);                   // 回合3：武装着走完这回合，回合末减到 0
    ok(!st.p[0].mineArmed && st.p[0].mineTurns === 0, '回合3 结束后卸下（旧实现是永久 ⇒ 本断言抓得住）');
    play(st, SK.JI, SK.JI);                   // 回合4：确认卸下后不会自己回来
    ok(!st.p[0].mineArmed, '回合4 仍卸下');

    // 已武装时再埋 ⇒ **刷新**计时（保留 R40"重新埋雷 = 刷新为新雷，同源不叠加"）
    const st2 = game(); setEp(st2, 9, 9);
    play(st2, SK.MINE, SK.JI);
    play(st2, SK.MINE, SK.JI);
    ok(st2.p[0].mineArmed && st2.p[0].mineTurns === 2, '再埋刷新为 3（回合末 2），不是叠加');
    // 触发即失效（N20 原文"地雷随后失效"）
    const st3 = game(); setEp(st3, 9, 9);
    st3.p[0].mineArmed = true; st3.p[0].mineTurns = 3;
    play(st3, SK.JI, SK.GUN);                 // 被枪打 ⇒ 触发
    ok(!st3.p[0].mineArmed && st3.p[0].mineTurns === 0, '触发即失效（含计时清零）');
  });

  t('R24 原型制御：**伤害总数 ≥3 各自转移给作用者**（用户口径：可挡伤害之和 · 按持有者 · 结算末尾决算）', function () {
    /* 原版 `README.md:257` / `RULES-2P.md:169`（R24）。用户口径（2026-09-19）：
     *   ① "伤害总数" = **可以生效、且会被原型制御挡住的伤害之和**，按持有者、在同一次结算内累加；
     *   ② **三个人各用枪打**同一个持有者 ⇒ 总 3 ⇒ **三人各被反 1 滴**，持有者不掉血；
     *   ③ **大雷(2，有来源) + 天火(1，无来源)** ⇒ 总 3 ⇒ **大雷被反 2**；天火**计入总数但不反**；
     *   ④ 只挨一发（总 1）⇒ 照旧只挡。
     * 本用例**能反证**：旧实现（只有"阻挡"）下三个攻击者一滴都不掉 ⇒ ② 那三条断言会红。 */
    const mk = function (key) { return { key: key, voided: false, outcome: 'ok', opt: null, target: null }; };
    // ② 三个人各用枪打同一个持有者（各 1 点）⇒ 总 3 ⇒ 三人各被反 1
    const st = S.createState('multi', { next: function () { return 0.9; } }, 4);
    st.actions = [mk(R.SK.PROTO), mk(R.SK.JI), mk(R.SK.JI), mk(R.SK.JI)];
    for (const src of [1, 2, 3]) X.deliverDamage(st, { amt: 1, type: R.DMG.NORMAL, source: src, via: R.SK.GUN }, 0, { reason: '测试' });
    X.protoReflectAll(st);
    eq(st.p[0].hp, 3, '持有者不掉血（三发全被挡：3/3/3/3 里 0 号仍是 3）');
    eq(st.p[1].hp, 2, '攻击者 1 被反 1（旧实现会停在 3）');
    eq(st.p[2].hp, 2, '攻击者 2 被反 1');
    eq(st.p[3].hp, 2, '攻击者 3 被反 1');
    // ③ 大雷(2，有来源) + 天火(1，无来源) ⇒ 总 3 ⇒ 只反有来源的那一份
    const st2 = S.createState('multi', { next: function () { return 0.9; } }, 3);
    st2.actions = [mk(R.SK.PROTO), mk(R.SK.JI), mk(R.SK.JI)];
    X.deliverDamage(st2, { amt: 2, type: R.DMG.ELECTRIC, source: 1, via: R.SK.BIG_T }, 0, { reason: '测试' });
    X.protoNote(st2, 0, null, 1, R.DMG.FIRE, 'firestorm');     // 天火那一份（与引擎同一条 protoNote 路径）
    X.protoReflectAll(st2);
    eq(st2.p[0].hp, 3, '持有者不掉血');
    eq(st2.p[1].hp, 1, '大雷被反 2（3−2）');
    // ④ 对照：只挨一发 ⇒ 只挡不反
    const st3 = S.createState('multi', { next: function () { return 0.9; } }, 3);
    st3.actions = [mk(R.SK.PROTO), mk(R.SK.JI), mk(R.SK.JI)];
    X.deliverDamage(st3, { amt: 1, type: R.DMG.NORMAL, source: 1, via: R.SK.GUN }, 0, { reason: '测试' });
    X.protoReflectAll(st3);
    eq(st3.p[0].hp, 3, '持有者不掉血');
    eq(st3.p[1].hp, 3, '攻击者不掉血（总数 1 < 3）');
  });

  t('铁索连环的传导**不被原型制御挡住**（用户口径；回归钉）', function () {
    /* 传导发生在 `rawDamage` 内部（直接 `op.hp -= hit`，不经过 `deliverDamage`）⇒ 天然不被任何架势挡。
     * 这条是**回归钉**（旧实现也过）：钉住它别被"顺手把传导也接进架势判定"改坏。 */
    const mk = function (key) { return { key: key, voided: false, outcome: 'ok', opt: null, target: null }; };
    const st = S.createState('multi', { next: function () { return 0.9; } }, 3);
    st.actions = [mk(R.SK.PROTO), mk(R.SK.JI), mk(R.SK.JI)];
    st.p[2].chains = [0]; st.p[0].chains = [2];              // 0 号与 2 号互索（铁索连环）
    X.rawDamage(st, 2, 1, '枪', R.SK.GUN, { type: R.DMG.NORMAL, source: 1 });
    eq(st.p[2].hp, 2, '被直接打中的 2 号掉 1 点');
    eq(st.p[0].hp, 2, '持有原型制御的 0 号**照样吃传导**（不能被挡）');
  });

  t('R60 净化清除**自身全部持续状态**（用户裁定）：藤甲/地雷/避雷针/符咒/大雷禁用/梦魇', function () {
    /* 用户口径："藤甲与地雷既然成了 buff，就一并会被净化掉（同样会被净化掉的还有避雷针、符咒、
     * 大雷禁用效果、以及几乎不会出现的梦魇）"。
     * 本用例**能反证**：旧实现只清 `stickers / nightmare / tauntPending` 三项 ⇒ 下面
     * `fireWeakNext / mineArmed / mineTurns / rodGuard / cooldown` 五条断言在旧代码上会红。 */
    const st = game(); setEp(st, 9, 9);
    st.p[0].nightmare = true;
    st.p[0].tauntPending = true;
    st.p[0].fireWeakNow = true; st.p[0].fireWeakNext = true;
    st.p[0].mineArmed = true; st.p[0].mineTurns = 3;
    st.p[0].rodGuard = 4;
    st.p[0].cooldown = { bigT: 2 };
    st.p[0].hp = 5;                              // 给足血：梦魇回合开始 -0.5HP（R50）不参与断言
    play(st, SK.PURIFY, SK.JI);
    eq(st.p[0].fireWeakNow, false, '藤甲火弱（本回合）被清');
    eq(st.p[0].fireWeakNext, false, '藤甲火弱（下回合那份）被清（旧实现漏这条）');
    eq(st.p[0].mineArmed, false, '地雷被清（旧实现漏）');
    eq(st.p[0].mineTurns, 0, '地雷计时清零');
    eq(st.p[0].rodGuard, 0, '避雷针被清（旧实现漏）');
    eq(Object.keys(st.p[0].cooldown).length, 0, '大雷禁用被清（旧实现漏）');
    eq(st.p[0].nightmare, false, '梦魇被清');
    eq(st.p[0].tauntPending, false, '挑衅被清');
    // B) 符咒与回血（n-1 规则）—— 单独一局，别让其它状态的价格混进血量断言
    const st2 = game(); setEp(st2, 9, 9);
    st2.p[0].stickers = [{ owner: 1, age: 0 }, { owner: 1, age: 1 }];
    st2.p[0].hp = 2;
    play(st2, SK.PURIFY, SK.JI);
    eq(st2.p[0].stickers.length, 0, '符咒被清');
    eq(st2.p[0].hp, 3, '两枚符咒 ⇒ 回 1 血（n-1 规则）');
    // C) 镜面复制净化：复制者与被复制者的持续状态都必须清干净（原 D96 的镜面臂并入）
    const m = S.createState('multi', noJudge(), 3);
    for (const p of m.p) { p.ep = 99; p.hp = 8; }
    X.startTurn(m);
    for (const pid of [0, 1]) {
      const p = m.p[pid];
      p.fireWeakNow = true; p.fireWeakNext = true; p.mineArmed = true; p.mineTurns = 3;
      p.rodGuard = 2; p.nightmare = true; p.tauntPending = true; p.cooldown = { anyKey: 1 };
      p.stickers.push({ owner: 2, age: 0 });
    }
    S.attemptAction(m, 0, SK.PURIFY, {});
    S.attemptAction(m, 1, SK.MIRROR, { target: 0 });
    S.attemptAction(m, 2, SK.JI, {});
    X.resolveActions(m);
    ok(m.events.some(e => e.type === 'mirrorCopySelf'), '镜面复制净化必须真的触发 mirrorCopySelf（原 D96 断言并入）');
    for (const pid of [0, 1]) {
      const p = m.p[pid];
      ok(!p.fireWeakNow && !p.fireWeakNext && !p.mineArmed && p.mineTurns === 0 && p.rodGuard === 0 && !p.nightmare && !p.tauntPending && Object.keys(p.cooldown || {}).length === 0 && p.stickers.length === 0,
        '镜面净化路径：P' + pid + ' 的藤甲/地雷/避雷针/梦魇/挑衅/大雷禁用/符咒必须全清（原 D96 断言并入）');
    }
  });

  t('R60c 净化按清除的全部状态总数 n 回 n−1（2026-12-22 用户裁定）：每枚符咒单独算、同技能合算1、吸血鬼可清', function () {
    const st = game(); setEp(st, 9, 9); st.p[0].hp = 2;
    st.p[0].stickers = [{ owner: 1, age: 0 }, { owner: 1, age: 1 }];      // 2（逐枚）
    st.p[0].nightmare = true;                                            // +1
    st.p[0].tauntPending = true;                                         // +1
    st.p[0].fireWeakNow = true; st.p[0].fireWeakNext = true;             // +1（合算）
    st.p[0].mineArmed = true; st.p[0].mineTurns = 3;                      // +1
    st.p[0].rodGuard = 2;                                                // +1
    st.p[0].baguaExtra = true; st.p[0].guardNext = true;                 // +1（同一无极变速）
    st.p[0].cooldown = { bigT: 2, gun: 1, stale: 0 };                     // +2（0 值的过期键不算）
    st.p[0].vampire = true; st.p[0].vampHeal = 3;                         // +1
    play(st, SK.PURIFY, SK.JI);
    const pe = st.events.filter(function (e) { return e.type === 'purify'; })[0];
    eq(pe && pe.curses, 2, '事件 curses 仍只报符咒枚数（兼容旧读数）');
    eq(pe && pe.buffs, 11, '总状态数 n = 2符咒 + 7个合算状态 + 2条有效禁用 = 11');
    eq(st.p[0].hp, 11.5, '回合初梦魇-0.5 后 1.5，n=11 回 10 ⇒ 11.5');
    ok(st.events.some(function (e) { return e.type === 'heal' && e.pid === 0 && e.amt === 10; }), 'heal 事件金额 n−1=10');
    ok(!st.p[0].vampire && st.p[0].vampHeal === 0, '吸血鬼公爵连同累计进度一起清');
    // 单独 1 符咒 + 1 地雷：旧规则只按符咒 n=1 回 0；新规则 n=2 回 1。
    const st2 = game(); setEp(st2, 9, 9); st2.p[0].hp = 2;
    st2.p[0].stickers = [{ owner: 1, age: 0 }]; st2.p[0].mineArmed = true; st2.p[0].mineTurns = 2;
    play(st2, SK.PURIFY, SK.JI);
    eq(st2.p[0].hp, 3, '1符咒+1地雷 n=2 回1');
    // 未触发的吸血鬼进度（vampHeal>0）也算一个可清状态，清后 hp 不增（n=1 回0）。
    const st3 = game(); setEp(st3, 9, 9); st3.p[0].hp = 3; st3.p[0].vampHeal = 2;
    play(st3, SK.PURIFY, SK.JI);
    eq(st3.p[0].vampHeal, 0, '净化清除尚未触发的吸血鬼累计');
    eq(st3.p[0].hp, 3, '单状态 n=1 回0');
    ok(!st3.events.some(function (e) { return e.type === 'heal' && e.pid === 0; }), '单状态 n=1 不得发出 amt=0 的幽灵 heal 事件');
  });

  t('R60d 铁索连环可被净化：双向清 chains，每条连边计1项（2026-12-22 用户裁定）', function () {
    const st = game(); setEp(st, 9, 9); st.p[0].hp = 3;
    st.p[0].chains = [1]; st.p[1].chains = [0];
    play(st, SK.PURIFY, SK.JI);
    eq(st.p[0].chains.length, 0, '净化者自己的 chains 清空');
    eq(st.p[1].chains.length, 0, '对手 chains 里的净化者 pid 也移除（双向断链）');
    const pe = st.events.filter(function (e) { return e.type === 'purify'; })[0];
    eq(pe && pe.buffs, 1, '一条铁索连边算1项');
    eq(st.p[0].hp, 3, '单条连边 n=1 回0');
    // 多人：1号、2号各与0号有一条连边；净化应双边清掉，共2条计 n=2 回1
    const m = S.createState('multi', noJudge(), 3);
    for (const p of m.p) { p.ep = 99; p.hp = 5; }
    X.startTurn(m);
    m.p[0].chains = [1, 2]; m.p[1].chains = [0]; m.p[2].chains = [0];
    S.attemptAction(m, 0, SK.PURIFY, {}); S.attemptAction(m, 1, SK.JI, {}); S.attemptAction(m, 2, SK.JI, {});
    X.resolveActions(m);
    eq(m.p[0].chains.length, 0); eq(m.p[1].chains.length, 0); eq(m.p[2].chains.length, 0);
    const pe2 = m.events.filter(function (e) { return e.type === 'purify' && e.pid === 0; })[0];
    eq(pe2 && pe2.buffs, 2, '两条铁索连边各计1');
    eq(m.p[0].hp, 6, '两条连边 n=2 回1');
  });

  t('R60e 特殊/隐藏伤害归因（避雷针反噬/合二为一/聚光炮带 attributedTo 或 sourceShares）', function () {
    // ① 单避雷针反噬 ⇒ attributedTo = 避雷针施法者
    const sRod = S.createState('multi', noJudge(), 3);
    for (const p of sRod.p) p.ep = 10;
    X.startTurn(sRod);
    S.attemptAction(sRod, 0, SK.ROD, {});
    S.attemptAction(sRod, 1, SK.BIG_T, { target: 2 });
    S.attemptAction(sRod, 2, SK.JI, {});
    X.resolveActions(sRod);
    const dRod = sRod.events.find(function (e) { return e.type === 'damage' && e.via === 'rod'; });
    ok(!!dRod && dRod.attributedTo === 0, '单避雷针反噬必须归因 attributedTo=0');
    // ② N17 合二为一 ⇒ sourceShares 包含两位施法者
    const sUni = S.createState('multi', noJudge(), 3);
    for (const p of sUni.p) p.ep = 10;
    X.startTurn(sUni);
    S.attemptAction(sUni, 0, SK.MINI_T, { target: 2 });
    S.attemptAction(sUni, 1, SK.MINI_T, { target: 2 });
    S.attemptAction(sUni, 2, SK.JI, {});
    X.resolveActions(sUni);
    const dUni = sUni.events.find(function (e) { return e.type === 'damage' && e.via === 'unite'; });
    ok(!!dUni && Array.isArray(dUni.sourceShares) && dUni.sourceShares.indexOf(0) >= 0 && dUni.sourceShares.indexOf(1) >= 0,
      '合二为一必须以 sourceShares 均摊给两位小雷施法者');
    // ③ N16 聚光炮 ⇒ sourceShares 包含两位镜面施法者
    const sFoc = S.createState('multi', noJudge(), 3);
    for (const p of sFoc.p) p.ep = 10;
    X.startTurn(sFoc);
    S.attemptAction(sFoc, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(sFoc, 1, SK.MIRROR, { target: 0, target2: 2 });
    S.attemptAction(sFoc, 2, SK.JI, {});
    X.resolveActions(sFoc);
    const dFoc = sFoc.events.find(function (e) { return e.type === 'damage' && e.via === 'focusCannon'; });
    ok(!!dFoc && Array.isArray(dFoc.sourceShares) && dFoc.sourceShares.indexOf(0) >= 0 && dFoc.sourceShares.indexOf(1) >= 0,
      '聚光炮必须以 sourceShares 均摊给两位镜面施法者');
  });

  t('R60b 净化清除无极变速次轮八卦（用户裁定 2026-12-01）', function () {
    /* 用户口径：净化可以清无极变速；它是 pri1，清完之后只有同为 pri1 的狙击可能受影响（实际 ⑥a 狙击先于
     * ⑥b 净化，所以本回合的伤害不变，只要求状态被清掉）。旧实现把 baguaExtra/guardNext 留在身上。 */
    const st = game(); setEp(st, 9, 9);
    st.p[0].baguaExtra = true;
    st.p[0].guardNext = true;
    play(st, SK.PURIFY, SK.JI);
    eq(st.p[0].baguaExtra, false, '次轮八卦被清');
    eq(st.p[0].guardNext, false, '调度位一并被清');
    /* 全路径：R1 无极变速 → R2 净化 ⇒ 次轮八卦不得再立 */
    const st2 = game(); setEp(st2, 9, 9);
    play(st2, SK.SHIFT, SK.JI);
    eq(st2.p[0].guardNext, true, '无极变速留下次轮调度位');
    play(st2, SK.PURIFY, SK.JI);
    eq(st2.p[0].baguaExtra, false, '净化后次轮八卦不立');
    eq(st2.p[0].guardNext, false, '净化后调度位清空');
  });

  t('R1b 全灭判胜把无来源伤害（天火/地雷/爆头）计入累计伤害', function () {
    /* 用户口径：全灭时按累计造成伤害最多且唯一者胜、并列平局。天火/地雷/爆头按 R57 的 source=null，
     * 不能拿 source 当"谁造成的伤害"；旧实现漏算 ⇒ 对称 1:1 会判给持枪的一方。 */
    // ① 对称 1:1：A 天火（1）vs B 枪（1）⇒ 并列平局
    const st = game(); setEp(st, 9, 9); st.p[0].hp = 1; st.p[1].hp = 1;
    st.p[1].stickers = [{ owner: 0, age: 0 }];
    const evs = play(st, SK.FIRESTORM, SK.GUN);
    eq(st.p[0].hp, 0); eq(st.p[1].hp, 0);
    ok(st.over, '全灭');
    eq(st.winner, 'draw', '天火 1 vs 枪 1 并列 ⇒ 平局');
    const dmg = evs.filter(function (e) { return e.type === 'damage' && e.via === 'firestorm'; })[0];
    ok(dmg, '天火伤害事件必须存在');
    eq(dmg.source, null, '天火 source 仍为 null（R57：不参与铁索/大雷传导）');
    eq(dmg.attributedTo, 0, '天火归因给引爆者');
    // ② 非对称：A 两张符咒（2 伤）vs B 枪（1 伤）⇒ A 胜
    const st2 = game(); setEp(st2, 9, 9); st2.p[0].hp = 1; st2.p[1].hp = 1;
    st2.p[1].stickers = [{ owner: 0, age: 0 }, { owner: 0, age: 1 }];
    play(st2, SK.FIRESTORM, SK.GUN);
    eq(st2.p[0].hp, 0); eq(st2.p[1].hp, -1, 'B 吃 2 伤（1 血 ⇒ -1）');
    eq(st2.winner, 0, 'A 造成 2 伤 > B 1 伤 ⇒ A 胜');
  });

  t('R22 藤甲火弱：天火(直扣血 rawDamage)也吃+1 & 地雷反击火弱+1', function () {
    // 天火路径：贴符咒 → 藤甲→对手火弱 → 天火引爆，直扣血应+1
    const st = game(); setEp(st, 9, 9); st.p[0].hp = st.p[1].hp = 3;
    play(st, SK.CURSE, SK.JI);            // 回合1：P0贴符咒
    play(st, SK.ARMOR, SK.JI);            // 回合2：P0穿藤甲→P1火弱；符咒age→2
    ok(st.p[1].fireWeakNext, '火弱就位');
    st.p[1].hp = 3; setEp(st, 9, 0);
    play(st, SK.FIRESTORM, SK.JI);        // 回合3：天火引爆，火弱+1
    eq(st.p[1].hp, 1, '天火1+1=2伤(直扣血也吃火弱)');

    // 地雷路径：攻击者持火弱引雷，地雷火伤+1
    const st2 = game(); setEp(st2, 9, 9); st2.p[0].hp = st2.p[1].hp = 3;
    st2.p[0].fireWeakNext = true;         // 下回合 P0 火弱
    st2.p[1].mineArmed = true;            // 直接预埋地雷
    st2.p[0].hp = 3; setEp(st2, 9, 0);
    play(st2, SK.GUN, SK.JI);             // P0 攻击引雷
    eq(st2.p[0].hp, 1, '地雷1+1=2伤(攻击者火弱)');
  });

  t('R48 回魂：挑衅当回合死亡→下回合复活1血无限能量→回合末即死', function () {
    const st = game(); setEp(st, 2, 1); st.p[0].hp = 1; st.p[1].hp = 1;
    // 回合1：你(1血)挑衅电脑；电脑枪击你
    X.startTurn(st);
    S.attemptAction(st, 0, SK.TAUNT);   // 花2ジ，不贷款
    S.attemptAction(st, 1, SK.GUN);
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, 0, '你被击倒');
    ok(st.p[0].reviveNext, '回魂触发(待复活)');
    eq(st.p[1].hp, 1, '电脑未死');
    // 回合2：电脑需满足挑衅（攻击），你复活
    X.startTurn(st);
    eq(st.p[0].hp, 1, '复活');
    ok(st.p[0].infiniteEnergy, '无限能量');
    st.p[1].ep = 1;   // 保证电脑能出枪
    S.attemptAction(st, 0, SK.JI);      // 免费
    eq(st.p[0].ep, 0, '免费出招');
    S.attemptAction(st, 1, SK.GUN);     // 满足挑衅，打你
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, 0, '复活回合结束即死');
    eq(st.p[1].hp, 1, '电脑存活');
    eq(st.winner, 1, '电脑胜');
    /* N12：回魂死亡与普通死亡同一登记口径，只报一次（修前同一回合会再报一条「HP 归零」） */
    eq(st.events.filter(function (e) { return e.type === 'death' && e.pid === 0; }).length, 1, '回魂死亡只报一次');
  });

  t('R49 回魂唯一性（2026-11-12 用户裁定）：复活回合内再次挑衅并死亡 ⇒ 不再复活', function () {
    const st = game(); setEp(st, 2, 1); st.p[0].hp = 1; st.p[1].hp = 1;
    // 回合1：你(1血)挑衅电脑；电脑枪击你 ⇒ 触发第一次回魂
    X.startTurn(st);
    S.attemptAction(st, 0, SK.TAUNT);
    S.attemptAction(st, 1, SK.GUN);
    X.resolveActions(st); X.endTurn(st);
    ok(st.p[0].reviveNext, '第一次回魂触发(待复活)');
    // 回合2：你复活(1血无限能量)，再次挑衅电脑并再次被打死
    X.startTurn(st);
    eq(st.p[0].hp, 1, '复活');
    ok(st.p[0].infiniteEnergy, '无限能量');
    S.attemptAction(st, 0, SK.TAUNT);   // 免费再挑衅
    S.attemptAction(st, 1, SK.GUN);     // 电脑再枪击：履约 + 把你打回 0
    X.resolveActions(st); X.endTurn(st);
    /* 回魂触发检查要求 !infiniteEnergy ⇒ 复活窗口内永不再触发（R49 每局至多一次） */
    eq(st.p[0].reviveNext, false, '复活回合内不再触发回魂（R49）');
    eq(st.p[0].hp, 0, '回合末强制死亡');
    // 回合3：不再复活，对局结束
    X.startTurn(st);
    ok(st.over, '对局结束');
    eq(st.winner, 1, '电脑胜');
  });

  t('R1 回合上限死局判定', function () {
    const st = game('multi', { next: function () { return 0.9; } });
    setEp(st, 99, 99);
    for (let i = 0; i < 200 && !st.over; i++) {
      X.startTurn(st);
      if (st.over) break;
      S.attemptAction(st, 0, SK.JI); S.attemptAction(st, 1, SK.JI);
      X.resolveActions(st); X.endTurn(st);
    }
    ok(st.over, '上限触发');
    eq(st.winner, 'draw', '平局');
  });

  /* 2026-12-04（用户裁定）：上限判据 `round >= maxRounds` → `round > maxRounds`。
   * 病：`startTurn` 先把 round 加 1 再判 ⇒ `>=` 让"第 60 回合"根本打不到，文档写"上限 60"而实际只打 59 回合。
   * 这条钉住新语义（关掉终局收缩 + 血量拉高，让上限真的生效）。 */
  t('R1 回合上限 60 ⇒ 实际能打满 60 回合（不是 59）', function () {
    const st = S.createState('multi', { next: function () { return 0.9; } }, 2, { suddenDeath: 0 });
    for (const p of st.p) p.hp = 99999;
    let played = 0;
    while (!st.over && played < 400) {
      X.startTurn(st);
      if (st.over) break;
      S.attemptAction(st, 0, SK.JI); S.attemptAction(st, 1, SK.JI);
      X.resolveActions(st); X.endTurn(st);
      played++;
    }
    eq(played, R.MAX_ROUNDS, '必须真打满 60 回合（修前 `>=` 只打 59）');
    eq(st.round, R.MAX_ROUNDS + 1, '终局时 state.round = 上限 + 1（第 61 回合开始时判终局）');
    eq(st.winner, 'draw', '打满上限且血量相同 ⇒ 平局');
  });

  /* 模糊：随机对局 500 场不得崩溃/死循环。
   * ⚠ 2026-12-04 订正标题：这条**只有 2 人**——`game('multi')` 不传人数 ⇒ `createState` 默认 `N=2`，
   * 且下面只 `pick(0); pick(1)`。它量的是"多人牌表在 2 人桌不崩"，**不是**多人局覆盖（那一条见下面新增的 N 人 fuzz）。 */
  t('Fuzz 500 随机对局无异常（2 人桌 · 多人牌表）', function () {
    const rnd = mulberry32(42);
    for (let g = 0; g < 500; g++) {
      const st = game('multi', { next: rnd });
      setEp(st, 0, 0);
      let guard = 0;
      for (let i = 0; i < 60 && !st.over; i++) {
        X.startTurn(st);
        if (st.over) break;
        const pick = function (pid) {
          const p = st.p[pid];
          const avail = R.AVAILABLE_MULTI.filter(function (s) {
            if (!S.canUseSkillInMode(st, s.key)) return false;
            if (s.key === SK.DRAIN && p.hp > 1) return false;
            if (s.key === SK.RAILGUN && p.elec < 1) return false;
            if (s.key === SK.LASER_EYE && p.lastSkill !== SK.LASER_EYE && p.boom < 1) return false;
            return true;
          });
          const k = avail[Math.floor(rnd() * avail.length)].key;
          S.attemptAction(st, pid, k, { bead: rnd() < 0.5 ? 'elec' : 'boom' });
        };
        pick(0); pick(1);
        X.resolveActions(st); X.endTurn(st);
        if (++guard > 5000) throw new Error('疑似死循环');
      }
      ok(st.over, '对局应结束 #' + g);
    }
  });

  /* 模糊（N 人）：2–8 人各 40 局，**显式随机目标**（含双枪/镜面的 target2），
   * 覆盖上面那条 2 人 fuzz 摸不到的多人机制：多人专用三张、狙击干扰/爆头、聚光炮/反复横跳、
   * 合二为一、多席地雷链、避雷针均分、转移伤害跳转。 */
  t('Fuzz 2–8 人随机对局无异常（显式目标 + target2）', function () {
    const rnd = mulberry32(4242);
    for (let n = 2; n <= 8; n++) {
      for (let g = 0; g < 40; g++) {
        const st = S.createState('multi', { next: rnd }, n);
        let guard = 0;
        for (let i = 0; i < 200 && !st.over; i++) {
          X.startTurn(st);
          if (st.over) break;
          for (let pid = 0; pid < n; pid++) {
            const p = st.p[pid];
            if (p.hp <= 0) continue;                                   // N12：死者不行动
            const avail = R.AVAILABLE_MULTI.filter(function (s) {
              if (!S.canUseSkillInMode(st, s.key)) return false;
              if (s.key === SK.DRAIN && p.hp > 1) return false;
              if (s.key === SK.RAILGUN && p.elec < 1) return false;
              if (s.key === SK.LASER_EYE && p.lastSkill !== SK.LASER_EYE && p.boom < 1) return false;
              return true;
            });
            if (!avail.length) { S.attemptAction(st, pid, SK.JI, {}); continue; }
            const k = avail[Math.floor(rnd() * avail.length)].key;
            const opps = [];
            for (let q = 0; q < n; q++) if (q !== pid && st.p[q].hp > 0) opps.push(q);
            const opt = { bead: rnd() < 0.5 ? 'elec' : 'boom' };
            if (opps.length) opt.target = opps[Math.floor(rnd() * opps.length)];
            if (opps.length > 1) opt.target2 = opps[Math.floor(rnd() * opps.length)];
            S.attemptAction(st, pid, k, opt);
          }
          X.resolveActions(st); X.endTurn(st);
          if (++guard > 5000) throw new Error('疑似死循环 n=' + n + ' g=' + g);
        }
        ok(st.over, '对局应结束 n=' + n + ' #' + g);
      }
    }
  });

  /* 隐藏技能「吸血鬼公爵」的**触发路径**（`resolve.js` 的 `vampHeal >= 3`）：
   * 此前全仓零行为级守门 —— `engine-rules` 的 N18 是**手工把 `vampire = true` 挂上**再验光弱 +1。 */
  t('吸血鬼公爵：摄魂累计回 3 血即触发，此后每次摄魂回 2 血', function () {
    const st = S.createState('multi', { next: mulberry32(9) }, 2);
    st.p[1].hp = 99;                                                  // 对手扛得住三次摄魂
    const drainOnce = function () {
      st.p[0].hp = 1; st.p[0].ep = 9;
      X.startTurn(st);
      S.attemptAction(st, 0, SK.DRAIN, { target: 1 });
      S.attemptAction(st, 1, SK.JI, {});
      X.resolveActions(st); X.endTurn(st);
      return st.p[0].vampHeal;
    };
    eq(drainOnce(), 1, '第 1 次摄魂：累计回血 1');
    eq(st.p[0].vampire, false, '第 1 次后尚未触发');
    eq(drainOnce(), 2, '第 2 次摄魂：累计回血 2');
    eq(st.p[0].vampire, false, '第 2 次后尚未触发');
    eq(drainOnce(), 3, '第 3 次摄魂：累计回血 3');
    eq(st.p[0].vampire, true, '累计回 3 血 ⇒ 触发吸血鬼公爵');
    /* 触发后每次摄魂回 2 血（原文：「此后每次使用摄魂指法可以获得 2 点血」） */
    st.p[0].hp = 1; st.p[0].ep = 9;
    X.startTurn(st);
    const before = st.p[0].hp;
    S.attemptAction(st, 0, SK.DRAIN, { target: 1 });
    S.attemptAction(st, 1, SK.JI, {});
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp - before, 2, '触发后每次摄魂回 2 血');
  });

  t("R9' 蓄能珠只供下一回合：回合末未使用即清空", function () {
    const st = game(); setEp(st, 5, 5);
    // R1 蓄能电珠 → 持有 1 枚
    play(st, SK.CHARGE, SK.JI, { bead: 'elec' }, null);
    eq(st.p[0].elec, 1, 'R1 蓄能后持有 1 电珠');
    // R2 不使用 → 回合末清空
    setEp(st, 5, 5);
    play(st, SK.JI, SK.JI);
    eq(st.p[0].elec, 0, 'R2 末未使用 → 电珠清空');
    // R3 再蓄能 → R4 电磁炮可用（证明「下一回合」确实可用）
    setEp(st, 5, 5);
    play(st, SK.CHARGE, SK.JI, { bead: 'elec' }, null);
    eq(st.p[0].elec, 1, 'R3 再蓄能');
    setEp(st, 5, 5);
    play(st, SK.RAILGUN, SK.JI);
    eq(st.actions[0].outcome, 'ok', 'R4 电磁炮成功发动');
    eq(st.p[0].elec, 0, 'R4 电磁炮消耗电珠');
  });

  t('R45 铁索连环：天火与爆头也共享伤害（文档口径；v1.5.18 起连边**一次性**）', function () {
    /* v1.5.18（用户裁定，按原文修正）：原文「**下一次**当其中一个角色受到伤害时，另一个也受到相同伤害」
     * ⇒ 共享过一次连边即解除。本用例原先连续打两次、指望连边还在 —— 那正是"持久光环"的错误语义。 */
    const st = game(); setEp(st, 5, 5);
    st.p[0].chains = [1]; st.p[1].chains = [0];
    st.p[0].hp = 3; st.p[1].hp = 3;
    X.rawDamage(st, 1, 1, '天火', 'firestorm', { type: R.DMG.FIRE });
    eq(st.p[1].hp, 2, '天火命中目标');
    eq(st.p[0].hp, 2, '铁索把天火共享给另一方');
    eq(st.p[1].chains.length, 0, '共享一次后连边解除（一次性）');
    st.p[0].chains = [1]; st.p[1].chains = [0];      // 重新互勾才有连边（真实路径见 np-test N8/D30）
    st.p[0].hp = 3; st.p[1].hp = 3;
    X.rawDamage(st, 1, 1, '爆头', 'headshot', {});
    eq(st.p[1].hp, 2, '爆头命中目标');
    eq(st.p[0].hp, 2, '铁索把爆头共享给另一方');
  });

  t('R65 终局收缩（场地效果）不共享铁索连环、也不消耗那条一次性连边（2026-11-06 用户裁定）', function () {
    /* 修前实测：3 人桌 P0↔P1 连边、第 45 回合收缩 ⇒ HP 3,3,3 → 2,1,2（被连的人多吃 1 点），
     * 而且收缩后 chains 变成 [[],[],[]]（玩家互相建立的一次性资源被场地效果白吃）。
     * 反证：把 resolve.js 收缩那一跳的 chain:false 去掉 ⇒ 下面两条断言当场红。 */
    const st = game('multi');
    st.round = 44;                                  // startTurn 推到 45 = multi 的收缩起点
    st.p[0].hp = 3; st.p[1].hp = 3;
    st.p[0].chains = [1]; st.p[1].chains = [0];
    X.startTurn(st);
    eq(st.round, 45, '已到 multi 的收缩起点');
    X.endTurn(st);
    eq(st.p[0].hp, 2, '收缩扣 1');
    eq(st.p[1].hp, 2, '收缩扣 1（不许被铁索共享成 2 点）');
    eq(st.p[0].chains.join(','), '1', '连边不许被场地效果消耗');
    eq(st.p[1].chains.join(','), '0', '连边不许被场地效果消耗（另一侧同样）');
    /* 回归：真正的攻击照旧共享并消耗（否则"关链"会把整条机制关掉） */
    const st2 = game('multi');
    st2.p[0].hp = 3; st2.p[1].hp = 3;
    st2.p[0].chains = [1]; st2.p[1].chains = [0];
    X.deliverDamage(st2, { amt: 1, type: R.DMG.NORMAL, source: 1, via: SK.GUN }, 0, { reason: '枪' });
    eq(st2.p[0].hp, 2, '枪命中');
    eq(st2.p[1].hp, 2, '普通伤害照旧被铁索共享（回归）');
    eq(st2.p[0].chains.length + st2.p[1].chains.length, 0, '普通伤害照旧消耗连边（回归）');
  });

  t('R66 过载炮（2026-11-13 用户裁定「保留」）：打穿防御/反弹/藤甲，原型照挡、八卦照判、金刚盾不触发判定，被任何攻击类技能抵消', function () {
    // ① 打穿防御
    let st = game(); setEp(st, 5, 5); st.p[0].hp = 3; st.p[1].hp = 3;
    play(st, R.SK.CANNON, R.SK.GUARD);
    eq(st.p[1].hp, 2, '过载炮应穿过防御造成 1 伤');
    // ② 打穿反弹（且不被反弹回打）
    st = game(); setEp(st, 5, 5); st.p[0].hp = 3; st.p[1].hp = 3;
    play(st, R.SK.CANNON, R.SK.REFLECT);
    eq(st.p[1].hp, 2, '过载炮应穿过反弹造成 1 伤');
    eq(st.p[0].hp, 3, '反弹不应回打施法者');
    // ②b 打穿藤甲（藤甲与反弹在引擎同支，pierce.reflect 一并覆盖）R66
    st = game(); setEp(st, 5, 5); st.p[0].hp = 3; st.p[1].hp = 3;
    play(st, R.SK.CANNON, R.SK.ARMOR);
    eq(st.p[1].hp, 2, '过载炮应穿过藤甲造成 1 伤');
    // ③ 被任意攻击类技能抵消：对手回击 → 炮哑火
    st = game(); setEp(st, 5, 5); st.p[0].hp = 3; st.p[1].hp = 3;
    play(st, R.SK.CANNON, R.SK.GUN);
    eq(st.p[1].hp, 3, '对手回击时过载炮应被抵消，目标不掉血');
    ok(st.p[0].hp <= 2, '回击的枪应命中施法者');
    // ④ 大雷（附加效果）不属于 ATK_EFFECT，不能抵消过载炮的“回击”条件
    st = game(); setEp(st, 5, 5); st.p[0].hp = 3; st.p[1].hp = 3;
    ok(R.ATK_EFFECT.indexOf(R.SK.BIG_T) < 0, '大雷不在 ATK_EFFECT 里');
    ok(R.ATK_EFFECT.indexOf(R.SK.CANNON) >= 0, '过载炮自身属于 ATK_EFFECT');
    // ⑤ 原型制御照挡（pierce 不覆盖原型，平衡账 FINDING-2026-11-13）R66
    st = game(); setEp(st, 5, 5); st.p[0].hp = 3; st.p[1].hp = 3;
    play(st, R.SK.CANNON, R.SK.PROTO);
    eq(st.p[1].hp, 3, '原型制御应照挡过载炮（pierce 不覆盖原型）');
    // ⑥ 金刚盾：pierce.defense 穿透格挡；独立主动判定仍可触发
    st = game(); setEp(st, 5, 5); st.p[0].hp = 3; st.p[1].hp = 3;
    play(st, R.SK.CANNON, R.SK.JINSHIELD);
    eq(st.p[1].hp, 2, '过载炮应穿过金刚盾格挡造成 1 伤');
    eq(st.p[0].hp, 3, '判定负时金刚盾无伤害');
    st = game('multi', seqRng([0.1])); setEp(st, 5, 5); st.p[0].hp = 3; st.p[1].hp = 3;
    play(st, R.SK.CANNON, R.SK.JINSHIELD);
    eq(st.p[1].hp, 2, '过载炮仍穿过金刚盾格挡造成 1 伤');
    eq(st.p[0].hp, 2, '金刚盾独立判定胜对炮手造成 1 伤');
    // ⑦ 八卦阵照判 50%（pierce 不绕判定，双向钉死）
    const bagWin = game('multi', seqRng([0.1])); setEp(bagWin, 5, 0);
    play(bagWin, R.SK.CANNON, R.SK.BAGUA);
    eq(bagWin.p[1].hp, 3, '八卦阵判定胜应挡下过载炮（pierce 不绕判定）');
    const bagLose = game('multi', seqRng([0.9])); setEp(bagLose, 5, 0);
    play(bagLose, R.SK.CANNON, R.SK.BAGUA);
    eq(bagLose.p[1].hp, 2, '八卦阵判定败过载炮照常落伤');
  });

  t('R67 地雷声明 pri3 / 结算 pri0：当回合被攻击触发不可逆，净化只能清未触发的地雷', function () {
    // ① 无论谁先结算，同回合埋雷且被激光剑命中 → 必触发地雷并反伤剑手（pri0 结算）
    let st = game('multi'); setEp(st, 5, 5);
    st.p[0].hp = 3; st.p[1].hp = 3;
    X.startTurn(st);
    S.attemptAction(st, 0, R.SK.MINE, {});
    S.attemptAction(st, 1, R.SK.SWORD, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, 2, '剑扣1血，当回合地雷不应炸自己');
    eq(st.p[1].hp, 2, '同回合地雷在 pri3 武装，被激光剑触发后于 pri0 引爆');
    eq(st.p[0].mineArmed, false, '触发后地雷卸载');

    // ② 枪 pri2 击中上一回合武装的持雷者，即便后者本回合用了净化 pri1，地雷已被踩中仍于 pri0 引爆
    st = game('multi'); setEp(st, 9, 9);
    st.p[0].hp = 3; st.p[1].hp = 3;
    play(st, SK.MINE, SK.JI);
    ok(st.p[0].mineArmed, '上回合地雷武装中');
    X.startTurn(st);
    S.attemptAction(st, 0, R.SK.PURIFY, {});
    S.attemptAction(st, 1, R.SK.GUN, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.actions[0].outcome, 'ok', '净化成功出招');
    eq(st.p[0].hp, 2, '净化前枪已命中地雷者');
    eq(st.p[1].hp, 2, '已踩中锁存的地雷不被后续 pri1 净化撤回，pri0 仍引爆');

    // ③ 狙击枪豁免地雷，因此同回合净化 pri1 可正常清掉未被触发的地雷
    st = game('multi'); setEp(st, 9, 9);
    st.p[0].hp = 3; st.p[1].hp = 3;
    play(st, SK.MINE, SK.JI);
    X.startTurn(st);
    S.attemptAction(st, 0, R.SK.PURIFY, {});
    S.attemptAction(st, 1, R.SK.SNIPE, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.actions[0].outcome, 'ok', '净化成功出招');
    eq(st.p[1].hp, 3, '狙击不触发地雷 ⇒ 净化正常清掉未触发地雷');
    eq(st.p[0].mineArmed, false, '未触发地雷被净化清除');
  });

  t('R68 回合结束死亡判定 + 天火 pri3 先于净化 pri1 但净化仍可回血救命', function () {
    // ① 枪手被同回合更高优先级的激光剑打到 <=0 HP，只要未被作废，他的枪仍在 pri2 打出
    let st = S.createState('multi', seqRng([0.9]), 3);
    for (const p of st.p) { p.hp = 3; p.ep = 5; }
    st.p[1].hp = 1; // 1 HP 枪手
    X.startTurn(st);
    S.attemptAction(st, 0, R.SK.SWORD, { target: 1 }); // pri3 对 P1
    S.attemptAction(st, 1, R.SK.GUN, { target: 2 });   // pri2 对 P2（与 P0 不互指，不交锋）
    S.attemptAction(st, 2, R.SK.MINE, {});             // P2 埋雷验证枪确实打出并触发地雷
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, -1, 'P1 先挨剑 1→0，再因自己打出的枪引爆 P2 地雷被波及 0→-1，回合末阵亡');
    eq(st.p[2].hp, 2, 'P1 虽然在 pri3 被打成 0HP，未作废的枪仍在 pri2 命中 P2 并于 pri0 触发地雷');

    // ② 天火 pri3 先伤，净化 pri1 清除 2+ 枚符咒仍能回血救回 1HP 受害者
    st = game('multi'); setEp(st, 5, 5);
    st.p[0].hp = 3;
    st.p[1].hp = 1;
    st.p[1].stickers = [{ owner: 0, age: 1 }, { owner: 2, age: 1 }]; // P0 只引爆 1 枚(-1→0HP)，P1 共有2枚净化+1→1HP！
    play(st, SK.FIRESTORM, SK.PURIFY);
    eq(st.p[1].hp, 1, '天火(-1→0HP)先伤，净化(+1→1HP)回血把人救活，不判定死亡');
    eq(st.p[1].stickers.length, 0, '天火不删符咒，随后净化正常清除全部符咒');
    ok(!st.over, '救活后对局继续');
  });

  t('R69 过载炮第3发只有真正命中才清空目标能量（被转移时不清）', function () {
    const st = S.createState('multi', seqRng([0.9]), 3);
    for (const p of st.p) { p.hp = 5; p.ep = 6; }
    st.p[0].cannonCount = 2; // 本发是第 3 发
    X.startTurn(st);
    S.attemptAction(st, 0, R.SK.CANNON, { target: 1 });
    S.attemptAction(st, 1, R.SK.TRANSFER, { target: 2 }); // P1 将过载炮转移给 P2（转移费 2）
    S.attemptAction(st, 2, R.SK.JI, {});
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[2].hp, 4, '伤害转移给 P2');
    eq(st.p[1].ep, 4, 'P1 的过载炮被转移未命中本人，剩余能量不被清空（6 - 转移费 2 = 4）');
  });

  t('R70 多避雷针均分能量回馈（防浮点误差）', function () {
    // ① 2 避雷针 + 大雷(5) => 每人 5 - 4(避雷针费) + 2.5 = 3.5
    let st = S.createState('multi', seqRng([0.9]), 3);
    for (const p of st.p) { p.hp = 5; p.ep = 5; }
    X.startTurn(st);
    S.attemptAction(st, 0, R.SK.ROD, {});
    S.attemptAction(st, 1, R.SK.ROD, {});
    S.attemptAction(st, 2, R.SK.BIG_T, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].ep, 3.5, '5 - 4 + 2.5 = 3.5');
    eq(st.p[1].ep, 3.5, '5 - 4 + 2.5 = 3.5');

    // ② 3 避雷针 + 小雷(2) => round2(2/3) = 0.67，每人 5 - 4 + 0.67 = 1.67，无浮点尾数
    st = S.createState('multi', seqRng([0.9]), 4);
    for (const p of st.p) { p.hp = 5; p.ep = 5; }
    X.startTurn(st);
    S.attemptAction(st, 0, R.SK.ROD, {});
    S.attemptAction(st, 1, R.SK.ROD, {});
    S.attemptAction(st, 2, R.SK.ROD, {});
    S.attemptAction(st, 3, R.SK.MINI_T, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].ep, 1.67, '5 - 4 + 0.67 = 1.67（无长浮点误差）');
  });

  t('R71 2 人标准桌的终局收缩与多人桌同起点 45（v2.1.1 用户裁定 2026-11-18）', function () {
    /* 修前：2P 吃全局 SUDDEN_DEATH=100，而回合上限 60 ⇒ 一局里永不触发，
     * 2 人桌可以拖到上限比血、同血平局（随机对局实测 25.5% 平局）。现在 2P 走 multi，自带 45。 */
    eq(R.MODES.multi.suddenDeath, 45, 'multi 必须声明自己的收缩起点（2P 也走它）');
    const st = game('multi', noJudge());
    st.round = 44; st.p[0].hp = 3; st.p[1].hp = 3;
    X.startTurn(st);
    eq(st.round, 45, '已到 multi 的收缩起点');
    X.endTurn(st);
    eq(st.p[0].hp, 2, '第 45 回合末收缩扣 1');
    eq(st.p[1].hp, 2, '双方同扣（场地效果不看防御）');
    /* 反证：第 44 回合末不扣 —— 否则就是"起点前移"，会把 2P 的节奏改坏 */
    const st2 = game('multi', noJudge());
    st2.round = 43; st2.p[0].hp = 3; st2.p[1].hp = 3;
    X.startTurn(st2);
    eq(st2.round, 44, '第 44 回合还没到起点');
    X.endTurn(st2);
    eq(st2.p[0].hp, 3, '第 44 回合末不扣血');
  });

  /* ===== v2.0.9（2026-11-15）：三处边界修复的回归用例 ===== */
  t('R29b 大雷禁用覆盖多人专用卡（双枪/镜面/全息）；防御仍豁免', function () {
    const st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) { p.hp = 9; p.ep = 9; }
    X.startTurn(st);
    S.attemptAction(st, 0, R.SK.BIG_T, { target: 2 });
    S.attemptAction(st, 1, R.SK.JI, {});
    S.attemptAction(st, 2, R.SK.DUAL_GUN, { target: 0, target2: 1 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[2].cooldown[R.SK.DUAL_GUN], 3, '双枪被大雷命中后应禁用 3 回合（R29 豁免名单不含多人专用）');

    const st2 = S.createState('multi', noJudge(), 3);
    for (const p of st2.p) { p.hp = 9; p.ep = 9; }
    X.startTurn(st2);
    S.attemptAction(st2, 0, R.SK.BIG_T, { target: 2 });
    S.attemptAction(st2, 1, R.SK.JI, {});
    S.attemptAction(st2, 2, R.SK.GUARD, {});
    X.resolveActions(st2); X.endTurn(st2);
    eq(st2.p[2].cooldown[R.SK.GUARD], undefined, '防御在大雷豁免名单内，不进禁用');
  });

  t("N6b 大雷连带：被目标攻击的第三方用自指防御也要按直击口径判定/禁用（N6/R28/R23'）", function () {
    const st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) { p.hp = 9; p.ep = 9; }
    X.startTurn(st);
    S.attemptAction(st, 0, R.SK.BIG_T, { target: 1 });
    S.attemptAction(st, 1, R.SK.GUN, { target: 2 });
    S.attemptAction(st, 2, R.SK.PROTO, {});
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[2].hp, 9, '原型制御挡下连带 2 电');
    eq(st.p[2].cooldown[R.SK.PROTO], 3, '原型制御被连带命中后仍禁用 3 回合');

    const st2 = S.createState('multi', noJudge(), 3);
    for (const p of st2.p) { p.hp = 9; p.ep = 9; }
    X.startTurn(st2);
    S.attemptAction(st2, 0, R.SK.BIG_T, { target: 1 });
    S.attemptAction(st2, 1, R.SK.GUN, { target: 2 });
    S.attemptAction(st2, 2, R.SK.GUARD, {});
    X.resolveActions(st2); X.endTurn(st2);
    eq(st2.p[2].hp, 9, '防御挡下连带 2 电');
    eq(st2.p[2].cooldown[R.SK.GUARD], undefined, '防御在大雷豁免名单内');
  });

  t('R21b 被激光眼作废的无极变速不得在下一回合留下八卦阵（作废无副作用）', function () {
    const st = game('multi', noJudge());
    st.p[0].ep = 9; st.p[0].boom = 1; st.p[1].ep = 5;
    play(st, R.SK.LASER_EYE, R.SK.SHIFT, { target: 1 }, null);
    eq(st.actions[1].voided, true, '无极变速被激光眼作废');
    eq(st.p[1].guardNext, false, '作废的无极变速不得留下下一回合的八卦');
    st.p[0].ep = 9; st.p[1].ep = 9;
    st.rng = seqRng([0.1]);
    play(st, R.SK.GUN, R.SK.JI, { target: 1 }, null);
    eq(st.p[1].hp, 2, '没有八卦阵，枪应命中（若残留八卦则判定胜、HP 仍 3）');
  });

  t('N14b 镜面复制防御类：只在防御阶段发射1次 mirror 事件', function () {
    const st = S.createState('multi', noJudge(), 3);
    st.p[0].ep = 5; st.p[1].ep = 5; st.p[2].ep = 5;
    st.events = [];
    X.startTurn(st);
    S.attemptAction(st, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.GUARD, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st);
    X.endTurn(st);
    const mirSelf = st.events.filter(function (e) { return e.type === 'mirrorCopySelf' && e.pid === 0; });
    const mirAtk = st.events.filter(function (e) { return e.type === 'mirror' && e.pid === 0; });
    eq(mirSelf.length, 1, '镜面复制防御类应在防御阶段发射 1 次 mirrorCopySelf 事件');
    eq(mirAtk.length, 0, '镜面复制防御类不应在攻击层二次发射 mirror 事件');
  });

  t('N9b 多人铁索连环：追加连边不覆盖既有连环', function () {
    const st = S.createState('multi', noJudge(), 4);
    st.p.forEach(function (p) { p.hp = 1; p.ep = 5; });
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.DRAIN, { target: 1 });
    S.attemptAction(st, 1, SK.DRAIN, { target: 0 });
    S.attemptAction(st, 2, SK.JI, null);
    S.attemptAction(st, 3, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    ok(st.p[0].chains.indexOf(1) >= 0 && st.p[1].chains.indexOf(0) >= 0, '首轮应建立 0-1 连环');
    st.p.forEach(function (p) { p.hp = 1; p.ep = 5; });
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.HOLO, { target: 1 });
    S.attemptAction(st, 1, SK.DRAIN, { target: 2 });
    S.attemptAction(st, 2, SK.DRAIN, { target: 1 });
    S.attemptAction(st, 3, SK.HOLO, { target: 2 });
    X.resolveActions(st); X.endTurn(st);
    ok(st.p[1].chains.indexOf(0) >= 0 && st.p[1].chains.indexOf(2) >= 0, 'P1 应同时连向 P0 与 P2');
    ok(st.p[0].chains.indexOf(1) >= 0 && st.p[2].chains.indexOf(1) >= 0, 'P0 与 P2 各自的连边均应保留');
    st.p.forEach(function (p) { p.hp = 3; p.ep = 5; });
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.JI, null);
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.JI, null);
    S.attemptAction(st, 3, SK.GUN, { target: 1 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 2, 'P1 受直击扣 1 血');
    eq(st.p[0].hp, 2, 'P0 通过 0-1 连环分摊扣 1 血');
    eq(st.p[2].hp, 2, 'P2 通过 1-2 连环分摊扣 1 血');
    eq(st.p[1].chains.length, 0, '一次性连边触发后应解除');
  });

  t('R65b 金刚盾判定伤害与挑衅违约参与铁索连环', function () {
    const st1 = S.createState('multi', seqRng([0.1]), 3);
    st1.p.forEach(function (p) { p.hp = 3; p.ep = 5; });
    st1.p[0].chains = [2]; st1.p[2].chains = [0];
    st1.events = []; X.startTurn(st1);
    S.attemptAction(st1, 0, SK.GUN, { target: 1 });
    S.attemptAction(st1, 1, SK.JINSHIELD, { target: 0 });
    S.attemptAction(st1, 2, SK.JI, null);
    X.resolveActions(st1); X.endTurn(st1);
    eq(st1.p[0].hp, 2, '金刚盾判定胜：声明目标 P0 受 1 点伤害');
    eq(st1.p[2].hp, 2, '金刚盾判定伤害应通过铁索连环传导给 P2');
    eq(st1.p[0].chains.length, 0, '金刚盾判定伤害传导后连环应解除');

    const st2 = S.createState('multi', noJudge(), 3);
    st2.p.forEach(function (p) { p.hp = 3; p.ep = 5; });
    st2.events = []; X.startTurn(st2);
    S.attemptAction(st2, 0, SK.TAUNT, { target: 1 });
    S.attemptAction(st2, 1, SK.JI, null);
    S.attemptAction(st2, 2, SK.JI, null);
    X.resolveActions(st2); X.endTurn(st2);
    st2.p[1].chains = [2]; st2.p[2].chains = [1];
    st2.events = []; X.startTurn(st2);
    S.attemptAction(st2, 0, SK.JI, null);
    S.attemptAction(st2, 1, SK.JI, null);
    S.attemptAction(st2, 2, SK.JI, null);
    X.resolveActions(st2); X.endTurn(st2);
    eq(st2.p[1].hp, 2, 'P1 挑衅违约扣 1 血');
    eq(st2.p[2].hp, 2, '挑衅违约应通过铁索连环传导给 P2');
    eq(st2.p[1].chains.length, 0, '挑衅违约传导后连环应解除');
  });

  t('N6c 大雷连带命中挂避雷针的第三方：消耗避雷针并免疫连带伤害与禁用', function () {
    const st = S.createState('multi', noJudge(), 3);
    st.p[0].ep = 5; st.p[1].ep = 5; st.p[2].ep = 5;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.JI, null);
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.ROD, null);
    X.resolveActions(st); X.endTurn(st);
    ok(st.p[2].rodGuard > 0, 'P2 应获得避雷针保护');
    st.p[0].ep = 6; st.p[1].ep = 3; st.p[2].ep = 3;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.BIG_T, { target: 1 });
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.GUN, { target: 1 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[2].hp, 3, '避雷针应挡下大雷连带 2 点电伤');
    eq(st.p[2].rodGuard, 0, '挡下后应消耗避雷针');
    eq(st.p[2].cooldown[SK.GUN] || 0, 0, '避雷针挡下后不应禁用 P2 的技能');
    ok(st.events.some(function (e) { return e.type === 'rodBlock' && e.pid === 2 && e.by === SK.BIG_T; }), '应发出 rodBlock 事件');
  });

  t('N14c 大雷命中镜面反射使用者：禁用记录原技能镜面反射', function () {
    const st = S.createState('multi', noJudge(), 3);
    st.p[0].ep = 6; st.p[1].ep = 5; st.p[2].ep = 5;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.BIG_T, { target: 1 });
    S.attemptAction(st, 1, SK.MIRROR, { target: 2, target2: 0 });
    S.attemptAction(st, 2, SK.GUN, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    ok((st.p[1].cooldown[SK.MIRROR] || 0) >= 3, '大雷应禁用实际打出的镜面反射');
    eq(st.p[1].cooldown[SK.GUN] || 0, 0, '不应误禁镜面复制出来的枪');
  });

  t('N14d 镜面复制聚能环：回合末保留 ringStreak 连击计数', function () {
    const st = S.createState('multi', noJudge(), 3);
    st.p[0].ep = 5; st.p[1].ep = 5; st.p[2].ep = 5;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.RING, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].ringStreak, 1, '首轮镜面复制聚能环后不应被回合末清零');
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.RING, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].ringStreak, 2, '连续两回合镜面复制聚能环应累计为 2');
  });

  t('N14e 镜面复制全息屏障：护住 t2 而非施法者自己，且可挡伤与被激光眼破除', function () {
    const st = S.createState('multi', noJudge(), 4);
    for (const q of st.p) { q.ep = 8; q.hp = 5; q.boom = 1; }
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.HOLO, { target: 3 });
    S.attemptAction(st, 2, SK.JI, null);
    S.attemptAction(st, 3, SK.TANK, { target: 2 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[2].hp, 5, 'P2 获得镜面全息盾，应挡下坦克 2 伤');
    ok(st.events.some(function (e) { return e.type === 'holoSet' && e.pid === 0 && e.target === 2; }), '应发出 holoSet 到 t2=2');
    ok(!st.events.some(function (e) { return e.type === 'mirrorCopySelf' && e.key === SK.HOLO; }), '不得走 mirrorCopySelf');

    const st2 = S.createState('multi', noJudge(), 4);
    for (const q of st2.p) { q.ep = 8; q.hp = 5; q.boom = 1; }
    st2.events = []; X.startTurn(st2);
    S.attemptAction(st2, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st2, 1, SK.HOLO, { target: 3 });
    S.attemptAction(st2, 2, SK.LASER_EYE, { target: 0 });
    S.attemptAction(st2, 3, SK.GUN, { target: 0 });
    X.resolveActions(st2); X.endTurn(st2);
    ok(st2.p[0].hp < 5, 'P0 自身无全息盾，不得挡下针对 P0 的伤害');

    const st3 = S.createState('multi', noJudge(), 4);
    for (const q of st3.p) { q.ep = 8; q.hp = 5; q.boom = 1; }
    st3.events = []; X.startTurn(st3);
    S.attemptAction(st3, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st3, 1, SK.HOLO, { target: 3 });
    S.attemptAction(st3, 2, SK.JI, null);
    S.attemptAction(st3, 3, SK.LASER_EYE, { target: 2 });
    X.resolveActions(st3); X.endTurn(st3);
    ok(st3.actions[0].voided, '对 t2(P2) 使用激光眼应破除 P0 镜面复制的全息盾');
  });

  t('N14f 镜面复制连续技能（激光眼/天火）与过载炮轮次：保留 lastSkill=mirror 且按 lastEffSkill 判连续，过载炮继承 t1 相位且不加自计数', function () {
    // 1) 镜面复制激光眼：lastSkill=mirror，下回合自己出激光眼按连用价(2ジ、免爆珠)
    let st = S.createState('multi', noJudge(), 3);
    for (const q of st.p) { q.ep = 6; q.hp = 5; }
    st.p[1].boom = 1;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.LASER_EYE, { target: 2 });
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].lastSkill, SK.MIRROR, '公开 lastSkill 必须保留为 mirror（供特征 rel[3]/历史包）');
    eq(st.p[0].lastEffSkill, SK.LASER_EYE, 'lastEffSkill 记录实际生效的激光眼');
    eq(st.p[0].boom, 0, 'P0 没有爆珠');
    const cLaser = S.computeCost(st, 0, SK.LASER_EYE);
    ok(cLaser.ok && cLaser.ep === 2 && !cLaser.beads, '次轮 P0 直接出激光眼应按连续使用价（2ジ 免爆珠）');

    // 2) 镜面复制天火：有符咒引爆成功 ⇒ 下回合天火按连续使用价 2ジ；无符咒 mirrorNoEffect ⇒ 仍为首下 1ジ
    st = S.createState('multi', noJudge(), 3);
    for (const q of st.p) { q.ep = 6; q.hp = 5; }
    st.p[2].stickers = [{ owner: 0, age: 0 }, { owner: 1, age: 0 }];
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.FIRESTORM, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    st.p[2].stickers.push({ owner: 0, age: 0 });
    eq(S.computeCost(st, 0, SK.FIRESTORM).ep, 2, '镜面天火成功引爆后，下回合天火应为连用价 2ジ');

    st = S.createState('multi', noJudge(), 3);
    for (const q of st.p) { q.ep = 6; q.hp = 5; }
    st.p[2].stickers = [{ owner: 1, age: 0 }]; // P0 自己无符咒 ⇒ mirrorNoEffect
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.FIRESTORM, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    st.p[2].stickers = [{ owner: 0, age: 0 }];
    eq(S.computeCost(st, 0, SK.FIRESTORM).ep, 1, '镜面天火无己方符咒无效(mirrorNoEffect)，下回合天火应按首次 1ジ 计');

    // 3) 镜面复制过载炮：继承 t1 本发的 phase（如第 3 发清零 t2 能量），且不增加镜面施法者自身的 cannonCount
    st = S.createState('multi', noJudge(), 4);
    for (const q of st.p) { q.ep = 6; q.hp = 5; }
    st.p[1].cannonCount = 2; // P1 本发为第 3 发过载炮（打向 P3，不打 P2）
    st.p[2].ep = 7;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.CANNON, { target: 3 });
    S.attemptAction(st, 2, SK.JI, null);
    S.attemptAction(st, 3, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[2].hp, 4, 'P0 镜面过载炮应命中 P2 造成 1 伤');
    eq(st.p[2].ep, 0, 'P0 复制 P1 第 3 发过载炮应在命中后将 P2 能量清零（P1 打的是 P3，故确由镜面清零）');
    eq(st.p[0].cannonCount, 0, '镜面复制过载炮不得增加 P0 自身的 cannonCount');
    eq(st.p[1].cannonCount, 3, 'P1 自身 cannonCount 正常 +1');
  });

  t('N9d 双枪射手第二目标(target2)：按枪管独立相抵、过载炮反制、大雷连带、狙击干扰与挑衅履约', function () {
    // 1) 单管相抵（target1 与 P1 激光剑相抵，target2 照常命中 P2）
    let st = S.createState('multi', noJudge(), 3);
    for (const q of st.p) { q.ep = 6; q.hp = 5; }
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.DUAL_GUN, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.SWORD, { target: 0 });
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    ok(!st.actions[0].voided, '仅第一管相抵时，双枪第二管仍有效，不得整招判废');
    ok(st.actions[1].voided, 'P1 激光剑应被相抵作废');
    eq(st.p[0].hp, 5, 'P0 未受 P1 激光剑伤害');
    eq(st.p[1].hp, 5, 'P1 未受 P0 第一管伤害');
    eq(st.p[2].hp, 4, 'P0 第二管仍正常命中 P2 造成 1 伤');

    // 两管皆被相抵时整招作废（不写 lastSkill）
    st = S.createState('multi', noJudge(), 3);
    for (const q of st.p) { q.ep = 6; q.hp = 5; }
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.DUAL_GUN, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.SWORD, { target: 0 });
    S.attemptAction(st, 2, SK.SWORD, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    ok(st.actions[0].voided, '两管皆相抵时双枪整招应作废');
    eq(st.p[0].lastSkill, null, '两管皆废不得写入 lastSkill');

    // 2) target2 反制过载炮（N20）
    st = S.createState('multi', noJudge(), 3);
    for (const q of st.p) { q.ep = 6; q.hp = 5; }
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.CANNON, { target: 1 });
    S.attemptAction(st, 1, SK.DUAL_GUN, { target: 2, target2: 0 });
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    ok(st.actions[0].voided, 'P1 双枪用 target2 指回过载炮手 P0 必须触发过载炮反制');
    ok(st.events.some(function (e) { return e.type === 'cannonCountered' && e.pid === 0 && e.by === 1; }), '应发出 cannonCountered');

    // 3) target2 参与大雷连带（N6）
    st = S.createState('multi', noJudge(), 3);
    for (const q of st.p) { q.ep = 8; q.hp = 5; }
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.BIG_T, { target: 1 });
    S.attemptAction(st, 1, SK.DUAL_GUN, { target: 2, target2: 0 });
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[2].hp, 3, '大雷主目标 P1 的双枪 target2 打向 P2，P2 应受大雷连带 2 电伤');

    // 4) target2 干扰狙击（R35）
    st = S.createState('multi', noJudge(), 3);
    for (const q of st.p) { q.ep = 6; q.hp = 5; }
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.SNIPE, { target: 2 });
    S.attemptAction(st, 1, SK.DUAL_GUN, { target: 2, target2: 0 });
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    ok(st.actions[0].voided, 'P1 双枪 target2 瞄准狙击手 P0 必须打断 P0 狙击');

    // 5) target2 满足挑衅履约（R41）
    st = S.createState('multi', noJudge(), 3);
    for (const q of st.p) { q.ep = 6; q.hp = 5; }
    st.p[0].tauntActive = true; st.p[0].tauntBy = [2];
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.DUAL_GUN, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    ok(st.events.some(function (e) { return e.type === 'tauntCheck' && e.pid === 0 && e.ok === true; }), '双枪 target2 打挑衅者 P2 应判定挑衅履约成功');
  });

  t('N9e 双枪第二目标重复或非法时兜底为另一名存活对手', function () {
    const st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) p.ep = 9;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.DUAL_GUN, { target: 1, target2: 1 });
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    eq(st.actions[0].target2, 2, '重复目标必须兜底为另一名存活对手');
    eq(st.p[1].hp, 2, '第一目标受 1 伤');
    eq(st.p[2].hp, 2, '第二目标也必须受 1 伤');
    eq(st.p[0].ep, 6, '仍只支付一次双枪费用');
  });

  t('N14g 镜面复制不要求来源行动仍有效（反制/小雷作废均可复制；未出招才 mirrorNoEffect）', function () {
    let st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) p.ep = 9;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.CANNON, { target: 2 });
    S.attemptAction(st, 2, SK.GUN, { target: 1 });
    X.resolveActions(st); X.endTurn(st);
    ok(st.actions[1].voided, '来源过载炮被反制作废');
    ok(!st.events.some(function (e) { return e.type === 'mirrorNoEffect'; }), '来源作废不应让镜面变成 mirrorNoEffect');
    ok(st.events.some(function (e) { return e.type === 'damage' && e.source === 0 && e.to === 2 && e.via === SK.CANNON; }), '镜面仍按来源技能结算');
    eq(st.p[2].hp, 2, '输出目标承受镜面复制伤害');

    // 小雷 pri5 在先作废来源坦克后，镜面仍成功复制坦克
    st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) p.ep = 9;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MINI_T, { target: 1 });
    S.attemptAction(st, 1, SK.TANK, { target: 0 });
    S.attemptAction(st, 2, SK.MIRROR, { target: 1, target2: 0 });
    X.resolveActions(st); X.endTurn(st);
    ok(st.actions[1].voided, 'P1 坦克被 P0 小雷作废');
    ok(!st.events.some(function (e) { return e.type === 'mirrorNoEffect'; }), '小雷作废来源不影响镜面复制');
    eq(st.p[0].hp, 2, '镜面复制被小雷作废的坦克仍命中 P0');

    // 来源根本没出招成功（insufficient）才 mirrorNoEffect
    st = S.createState('multi', noJudge(), 3);
    st.p[0].ep = 5; st.p[1].ep = 0; st.p[2].ep = 5;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MIRROR, { target: 1, target2: 2 });
    S.attemptAction(st, 1, SK.GUN, { target: 0 }); // insufficient
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    ok(st.events.some(function (e) { return e.type === 'mirrorNoEffect' && e.pid === 0; }), '来源未成功出招时才报 mirrorNoEffect');
    eq(st.p[2].hp, 3, '目标不受伤');
  });

  t('R70b 镜面复制避雷针参与情形 A 能量均分；情形 B 不发重复 rod 事件', function () {
    const st = S.createState('multi', noJudge(), 3);
    st.p[0].ep = 4; st.p[1].ep = 3; st.p[2].ep = 2;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.ROD, null);
    S.attemptAction(st, 1, SK.MIRROR, { target: 0, target2: 2 });
    S.attemptAction(st, 2, SK.MINI_T, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].ep, 1, '真实避雷针获得均分回馈');
    eq(st.p[1].ep, 1, '镜面避雷针获得同等均分回馈');
    eq(st.p[0].rodGuard, 0, '情形 A 不再额外设置免雷窗口');
    eq(st.p[1].rodGuard, 0, '镜面情形 A 不再额外设置免雷窗口');
    ok(st.events.some(function (e) { return e.type === 'rod' && e.mode === 'A' && e.pids.length === 2; }), '回馈事件必须同时列出真实与镜面避雷针');

    const stB = S.createState('multi', noJudge(), 3);
    for (const p of stB.p) p.ep = 5;
    stB.events = []; X.startTurn(stB);
    S.attemptAction(stB, 0, SK.ROD, null);
    S.attemptAction(stB, 1, SK.MIRROR, { target: 0, target2: 2 });
    S.attemptAction(stB, 2, SK.JI, null);
    X.resolveActions(stB); X.endTurn(stB);
    eq(stB.events.filter(function (e) { return e.type === 'rod' && e.mode === 'B'; }).length, 1, '镜面避雷针情形 B 不应发重复 rod 事件');
  });

  t('R48b 回魂无限能量豁免电珠/爆珠前置要求，非能量条件仍保留', function () {
    const st = S.createState('long', noJudge(), 3);
    st.p[0].infiniteEnergy = true; st.p[0].ep = 0; st.p[0].elec = 0; st.p[0].boom = 0; st.p[0].hp = 1;
    ok(S.computeCost(st, 0, SK.RAILGUN).ok && S.computeCost(st, 0, SK.RAILGUN).ep === 0, '回魂回合电磁炮免电珠');
    ok(S.computeCost(st, 0, SK.LASER_EYE).ok && S.computeCost(st, 0, SK.LASER_EYE).ep === 0, '回魂回合首次激光眼免爆珠');
    st.p[0].hp = 5;
    eq(S.computeCost(st, 0, SK.DRAIN).ok, false, '非能量条件（摄魂血量门槛）仍拦截');
    eq(S.computeCost(st, 0, SK.FIRESTORM).ok, false, '非能量条件（天火需己方符咒）仍拦截');
  });

  t('R43b 过载炮互轰按快照双双抵消（无先手座位偏置）', function () {
    const st = game(); setEp(st, 5, 5);
    play(st, SK.CANNON, SK.CANNON);
    ok(st.actions[0].voided && st.actions[1].voided, '互轰过载炮双方均被反制');
    eq(st.p[0].hp, 3, 'P0 不应因先手先被废而让 P1 白打');
    eq(st.p[1].hp, 3, 'P1 同样满血');
    eq(st.events.filter(function (e) { return e.type === 'cannonCountered'; }).length, 2, '双方都应记 cannonCountered');
  });

  t('R15c 金刚盾独立主动判定：空场可触发、受目标防御阻挡、多人打只判一次', function () {
    // ① 对ジ主动判定胜 → 目标 -1
    let st = game('multi', seqRng([0.1])); setEp(st, 5, 0);
    play(st, SK.JINSHIELD, SK.JI);
    eq(st.p[1].hp, 2, '无人攻击时金刚盾主动判定胜仍造成 1 伤');
    // ② 目标开原型制御时可挡下金刚盾判定伤
    st = game('multi', seqRng([0.1])); setEp(st, 5, 5);
    play(st, SK.JINSHIELD, SK.PROTO);
    eq(st.p[1].hp, 3, '目标开原型制御应挡下金刚盾判定伤害');
    // ③ 多人同时打金刚盾：仅判定一次（第一个 0.1 胜，后续若有第2次也仍是 0.9 败，这里构造第1次 0.9 败后全给 0.1）
    st = S.createState('multi', seqRng([0.9, 0.1, 0.1]), 4);
    for (const p of st.p) p.ep = 5;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.JINSHIELD, { target: 1 });
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.GUN, { target: 0 });
    S.attemptAction(st, 3, SK.GUN, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, 3, '金刚盾挡住两把枪');
    eq(st.p[1].hp, 3, '只进行一次判定（首个 rng=0.9 败），不因挨两枪而触发多次判定');
  });

  t('R13d 金刚盾主动判定干扰指向狙击手的狙击', function () {
    const st = game('multi', seqRng([0.1])); setEp(st, 5, 5);
    play(st, SK.SNIPE, SK.JINSHIELD, { target: 1 }, { target: 0 });
    ok(st.actions[0].voided, '狙击手被金刚盾指向时应失效');
    eq(st.p[0].hp, 2, '狙击手仍吃金刚盾判定伤');
    eq(st.p[1].hp, 3, '被干扰的狙击不造成伤害');
  });

  t('R59b 金刚盾判定伤实际落地时触发地雷', function () {
    const st = game('multi', seqRng([0.1])); setEp(st, 5, 0);
    st.p[1].mineArmed = true; st.p[1].mineRound = st.round - 1;
    play(st, SK.JINSHIELD, SK.JI, { target: 1 }, null);
    eq(st.p[1].hp, 2, '金刚盾判定伤命中带雷者');
    eq(st.p[0].hp, 2, '地雷反击炸到金刚盾使用者');
    ok(st.events.some(function (e) { return e.type === 'mine'; }), '必须产生 mine 事件');
    eq(st.p[1].mineArmed, false, '触发后地雷卸下');
  });

  t('R32b 激光眼破除无极变速次轮八卦与双层叠盾（自盾+全息）', function () {
    // ① 破无极变速次轮八卦
    let st = game('multi', seqRng([0.1])); setEp(st, 5, 5);
    st.p[0].boom = 1; st.p[1].guardNext = true;
    play(st, SK.LASER_EYE, SK.JI);
    eq(st.p[1].baguaExtra, false, '次轮八卦应被激光眼破除');
    eq(st.p[1].hp, 3, '破防消消耗激光眼，不造成光伤');
    ok(st.events.some(function (e) { return e.type === 'voided' && e.pid === 1 && e.voids === SK.SHIFT; }), '应发出破除无极变速的 voided 事件');

    // ② 一发只破最外层全息，目标自身防御不被顶掉（2026-12-13 用户裁定：一发破一层）
    st = S.createState('multi', noJudge(), 4);
    for (const p of st.p) p.ep = 5;
    st.p[0].boom = 1;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.LASER_EYE, { target: 1 });
    S.attemptAction(st, 1, SK.GUARD, null);
    S.attemptAction(st, 2, SK.HOLO, { target: 1 });
    S.attemptAction(st, 3, SK.GUN, { target: 1 });
    X.resolveActions(st); X.endTurn(st);
    ok(!st.actions[1].voided, '一发激光只破最外层全息，自身防御仍在');
    ok(st.actions[2].voided, '全息屏障被破');
    eq(st.p[1].hp, 3, '自身防御仍在 ⇒ P3 的枪被挡住');

    // ③ 两发：一发破全息、一发破自身防御；两层全破但激光本身不造成光伤
    st = S.createState('multi', noJudge(), 5);
    for (const p of st.p) p.ep = 5;
    st.p[0].boom = 1; st.p[3].boom = 1;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.LASER_EYE, { target: 1 });
    S.attemptAction(st, 1, SK.GUARD, null);
    S.attemptAction(st, 2, SK.HOLO, { target: 1 });
    S.attemptAction(st, 3, SK.LASER_EYE, { target: 1 });
    S.attemptAction(st, 4, SK.GUN, { target: 1 });
    X.resolveActions(st); X.endTurn(st);
    ok(st.actions[1].voided && st.actions[2].voided, '两发各破一层后，自盾与全息都应被破');
    eq(st.p[1].hp, 2, '两层破后 P5 的枪命中；两发激光本身无光伤');
  });

  t('N6d 大雷打目标 + 队友套全息屏障：B 挡下、C 受连带 2 电并禁全息、A 不被反伤；藤甲/金刚盾不转嫁连带', function () {
    const st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) { p.ep = 6; p.hp = 5; }
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.BIG_T, { target: 1 });
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.HOLO, { target: 1 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, 5, '施法者 A 不应被反伤');
    eq(st.p[1].hp, 5, 'B 由全息屏障挡下直击 2 电');
    eq(st.p[2].hp, 3, '套全息盾的 C 承受连带 2 电');
    ok((st.p[2].cooldown[SK.HOLO] || 0) >= 3, 'C 的全息屏障被大雷连带禁用 3 回合');

    for (const defKey of [SK.ARMOR, SK.JINSHIELD]) {
      const st2 = S.createState('multi', noJudge(), 3);
      for (const p of st2.p) { p.ep = 6; p.hp = 5; }
      st2.events = []; X.startTurn(st2);
      S.attemptAction(st2, 0, SK.BIG_T, { target: 1 });
      S.attemptAction(st2, 1, SK.JI, null);
      S.attemptAction(st2, 2, defKey, { target: 1 });
      X.resolveActions(st2); X.endTurn(st2);
      eq(st2.p[1].hp, 3, defKey + ': B 只受直击 2 电，不叠加连带');
      eq(st2.p[2].hp, 5, defKey + ': C 自己挡下连带 2 电');
      eq(st2.p[2].cooldown[defKey] || 0, 0, defKey + ': 挡下连带不进禁用');
    }
  });

  t('R31b 避雷针情形 A 电伤可走铁索连环并拦截镜面复制雷系', function () {
    const st = S.createState('multi', noJudge(), 4);
    for (const p of st.p) p.ep = 6;
    st.p[1].chains = [3]; st.p[3].chains = [1];
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.ROD, null);
    S.attemptAction(st, 1, SK.MINI_T, { target: 0 });
    S.attemptAction(st, 2, SK.MIRROR, { target: 1, target2: 0 });
    S.attemptAction(st, 3, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    ok(st.actions[1].voided && st.actions[2].voided, '真实小雷与镜面小雷均应被避雷针废掉');
    eq(st.p[1].hp, 2, 'P1 受避雷针反噬 1 电');
    eq(st.p[2].hp, 2, 'P2 镜面小雷受避雷针反噬 1 电');
    eq(st.p[3].hp, 2, '避雷针反噬参与铁索连环传导给 P3');
    ok(st.events.some(function (e) { return e.type === 'damage' && e.via === 'rod' && e.to === 1; }), '应发出 rod 反噬事件');
  });

  t('N15b 反复横跳只伤在环上的镜面使用者，无关镜面者满血并正常复制', function () {
    const st = S.createState('multi', noJudge(), 6);
    for (const p of st.p) p.ep = 5;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.MIRROR, { target: 3, target2: 4 });
    S.attemptAction(st, 1, SK.MIRROR, { target: 4, target2: 3 });
    S.attemptAction(st, 2, SK.MIRROR, { target: 5, target2: 3 }); // 无关 P3<->P4 环
    S.attemptAction(st, 3, SK.JI, null);
    S.attemptAction(st, 4, SK.JI, null);
    S.attemptAction(st, 5, SK.GUN, { target: 4 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, 2, '成环镜面 P0 受反复横跳 1 伤');
    eq(st.p[1].hp, 2, '成环镜面 P1 受反复横跳 1 伤');
    eq(st.p[2].hp, 3, '未入环的 P2 不受反复横跳伤害');
    eq(st.p[3].hp, 2, '未入环的 P2 正常复制 P5 的枪打中 P3');
    ok(st.events.some(e => e.type === 'hidden' && e.name === '反复横跳'), '成环必须发「反复横跳」hidden 事件（原 N15 断言并入）');
  });

  t('R29c 大雷命中豁免技能不发 ban 事件；0 号死后仍发终局收缩事件；互挑同死各自保留回魂', function () {
    // ① 豁免技能不发 ban
    let st = game(); setEp(st, 5, 0);
    play(st, SK.BIG_T, SK.JI);
    eq(st.events.filter(function (e) { return e.type === 'ban'; }).length, 0, '大雷命中豁免技能ジ不应发射 ban 事件');

    // ② 0 号死后第 45 回合仍发终局收缩事件
    st = S.createState('multi', noJudge(), 3);
    st.round = 44; st.p[0].hp = 0; st.p[0].deadLogged = true;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    ok(st.events.some(function (e) { return e.type === 'hidden' && e.name === '终局收缩'; }), '0 号位阵亡后仍应发出终局收缩事件');

    // ③ 挑主在义务回合中途被第三方打死，被挑者出 ジ 仍违约；互挑同死双方都保留回魂
    st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) p.ep = 5;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.TAUNT, { target: 1 });
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.JI, null);
    X.resolveActions(st); X.endTurn(st);
    st.p[0].hp = 1;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.JI, null);
    S.attemptAction(st, 1, SK.JI, null);
    S.attemptAction(st, 2, SK.GUN, { target: 0 }); // P2 本回合把挑主 P0 打死
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 2, '挑主回合初尚存，被挑者摆烂出 ジ 仍判违约 -1');

    st = S.createState('multi', noJudge(), 3);
    st.p[0].hp = 1; st.p[1].hp = 1; st.p[0].ep = 2; st.p[1].ep = 2; st.p[2].ep = 5;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.TAUNT, { target: 1 });
    S.attemptAction(st, 1, SK.TAUNT, { target: 0 });
    S.attemptAction(st, 2, SK.DUAL_GUN, { target: 0, target2: 1 });
    X.resolveActions(st); X.endTurn(st);
    ok(st.p[0].reviveNext && st.p[1].reviveNext, '互挑同死双方均触发回魂，不再互相抹除');
    eq(st.over, false, '双方待回魂，对局继续');
  });

  t('N7b 全息屏障不被自身较弱架势或次轮八卦遮蔽', function () {
    // ① 防御 + 全息屏障 vs 坦克：防御被坦克打穿，全息屏障兜底挡下
    let st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) p.ep = 5;
    X.startTurn(st);
    S.attemptAction(st, 0, SK.GUARD, {});
    S.attemptAction(st, 1, SK.HOLO, { target: 0 });
    S.attemptAction(st, 2, SK.TANK, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, 3, '防御 + 全息屏障应挡住坦克');

    // ② 无极变速次轮八卦（baguaExtra）+ 全息屏障 vs 天火：优先按原型制御挡住天火
    st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) p.ep = 5;
    st.p[0].guardNext = true;
    st.p[0].stickers.push({ owner: 2, age: 1 });
    X.startTurn(st);
    S.attemptAction(st, 0, SK.JI, {});
    S.attemptAction(st, 1, SK.HOLO, { target: 0 });
    S.attemptAction(st, 2, SK.FIRESTORM, {});
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, 3, '次轮八卦不得遮蔽全息屏障挡天火');

    // ③ 八卦阵判定失败 + 全息屏障 vs 枪：全息屏障兜底挡下
    st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) p.ep = 5;
    X.startTurn(st);
    S.attemptAction(st, 0, SK.BAGUA, {});
    S.attemptAction(st, 1, SK.HOLO, { target: 0 });
    S.attemptAction(st, 2, SK.GUN, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, 3, '八卦阵判定失败后全息屏障应兜底挡住枪');

    // ④ 反弹 + 全息屏障：枪/坦克仍优先由反弹弹回，狙击枪穿反弹后由全息屏障兜底挡下
    st = S.createState('multi', noJudge(), 4);
    for (const p of st.p) p.ep = 5;
    X.startTurn(st);
    S.attemptAction(st, 0, SK.REFLECT, {});
    S.attemptAction(st, 1, SK.HOLO, { target: 0 });
    S.attemptAction(st, 2, SK.GUN, { target: 0 });
    S.attemptAction(st, 3, SK.SNIPE, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, 3, '反弹弹枪 + 全息屏障兜底挡狙击');
    eq(st.p[2].hp, 2, '反弹对枪的反射优先保留，P2 被弹回 1 血');
  });

  t('N6b 三人及以上大雷成环完整结算且不误标 voided / 不清 lastSkill', function () {
    const st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) { p.hp = 5; p.ep = 5; }
    X.startTurn(st);
    S.attemptAction(st, 0, SK.BIG_T, { target: 1 });
    S.attemptAction(st, 1, SK.BIG_T, { target: 2 });
    S.attemptAction(st, 2, SK.BIG_T, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p.map(function (p) { return p.hp; }).join(','), '1,1,1', '三人环各自受直击2+连带2=4伤，均剩1血');
    ok(st.actions.every(function (a) { return a && !a.voided; }), '三人互劈大雷均已打出，不得误标 voided');
    eq(st.p.map(function (p) { return p.lastSkill; }).join(','), [SK.BIG_T, SK.BIG_T, SK.BIG_T].join(','), '三人 lastSkill 均保留 BIG_T');
  });

  t('N12b 全灭战绩归因排除自伤（e.to === by）', function () {
    const st = S.createState('multi', noJudge(), 3);
    st.round = 1;
    st.p[0].hp = 0; st.p[1].hp = 0; st.p[2].hp = 0;
    st.events = [
      { type: 'damage', to: 0, amt: 5, attributedTo: 0, source: 0 },
      { type: 'damage', to: 1, amt: 2, attributedTo: 1, source: 1 },
      { type: 'damage', to: 2, amt: 1, attributedTo: 1, source: 1 }
    ];
    X.checkOver(st);
    eq(st.winner, 1, '自伤不计入累计造成伤害，真实伤敌 1 点的 P1 获胜');
  });

  t('R42/N3 2P 1血过载炮第3发扣血后，同回合后手枪仍正常指向并反制过载炮', function () {
    const st = S.createState('multi', noJudge(), 2);
    X.startTurn(st);
    st.p[0].hp = 1; st.p[0].ep = 2; st.p[0].cannonCount = 2;
    st.p[1].hp = 3; st.p[1].ep = 2;
    S.attemptAction(st, 0, SK.CANNON, { target: 1 });
    const a1 = S.attemptAction(st, 1, SK.GUN, { target: 0 });
    eq(a1.outcome, 'ok', '后手出枪应合法');
    eq(st.actions[1].target, 0, 'P1 的枪目标必须是 P0（不能因 P0 先扣血变 null）');
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 3, 'P1 用枪成功反制过载炮，P1 保持 3 血');
    eq(st.p[1].ep, 1, '过载炮被反制，不得清空 P1 的剩余 1 ジ');
    eq(st.p[0].hp, -1, 'P0 血债扣到 0 后再中 P1 的反制枪到 -1');
  });

  t('N3 3P 1血过载炮第3发扣血后，同回合 P1 指名枪 P0 不得被篡改指到 P2', function () {
    const st = S.createState('multi', noJudge(), 3);
    X.startTurn(st);
    st.p[0].hp = 1; st.p[0].ep = 2; st.p[0].cannonCount = 2;
    st.p[1].hp = 3; st.p[1].ep = 2;
    st.p[2].hp = 3; st.p[2].ep = 0;
    S.attemptAction(st, 0, SK.CANNON, { target: 1 });
    S.attemptAction(st, 1, SK.GUN, { target: 0 });
    S.attemptAction(st, 2, SK.JI, {});
    eq(st.actions[1].target, 0, 'P1 明确指向 P0 不得因血债扣血而改指 P2');
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 3, 'P1 枪指 P0 反制过载炮，P1 满血');
    eq(st.p[2].hp, 3, '无辜的 P2 不应被误伤');
  });

  t('R64/N3 2P 1血过载炮第3发同回合，对手出天火仍应合法且可引爆符咒', function () {
    const st = S.createState('multi', noJudge(), 2);
    X.startTurn(st);
    st.p[0].hp = 1; st.p[0].ep = 2; st.p[0].cannonCount = 2;
    st.p[0].stickers.push({ owner: 1, age: 1 });
    st.p[1].hp = 3; st.p[1].ep = 2;
    S.attemptAction(st, 0, SK.CANNON, { target: 1 });
    const a1 = S.attemptAction(st, 1, SK.FIRESTORM, {});
    eq(a1.outcome, 'ok', '同时提交窗口内 P0 仍视为存活，P1 合法引爆符咒');
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, -1, 'P0 承受天火 1 点火焰伤害');
  });

  t('N3/MULTI_ONLY 3P 1血过载炮第3发同回合，另两席双枪射手与全息屏障仍可用', function () {
    const st = S.createState('multi', noJudge(), 3);
    X.startTurn(st);
    st.p[0].hp = 1; st.p[0].ep = 2; st.p[0].cannonCount = 2;
    st.p[1].hp = 3; st.p[1].ep = 5;
    st.p[2].hp = 3; st.p[2].ep = 5;
    S.attemptAction(st, 0, SK.CANNON, { target: 1 });
    const a1 = S.attemptAction(st, 1, SK.DUAL_GUN, { target: 0, target2: 2 });
    const a2 = S.attemptAction(st, 2, SK.HOLO, { target: 1 });
    eq(a1.outcome, 'ok', '同时出招窗口存活人数仍为 3，双枪射手不可被误禁');
    eq(a2.outcome, 'ok', '同时出招窗口存活人数仍为 3，全息屏障不可被误禁');
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 3, 'P2 套给 P1 的全息原型制御应挡下 P0 过载炮与 P1 双枪');
  });

  t('R65/N9 终局收缩击杀被挑衅且连着铁索的角色后，挑衅违约不再触发残留铁索连环', function () {
    const st = S.createState('multi', noJudge(), 3);
    st.round = 44;
    X.startTurn(st); // round 45 = sudden death
    st.p[0].hp = 1; st.p[0].tauntActive = true; st.p[0].tauntBy = [1];
    st.p[0].chains = [2]; st.p[2].chains = [0];
    st.p[1].hp = 3; st.p[2].hp = 3;
    S.attemptAction(st, 0, SK.JI, {});
    S.attemptAction(st, 1, SK.JI, {});
    S.attemptAction(st, 2, SK.JI, {});
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[0].hp, -1, 'P0 吃收缩 1 伤 + 挑衅违约 1 伤至 -1');
    eq(st.p[2].hp, 2, 'P2 只吃终局收缩 1 伤，不得被死尸挑衅违约的铁索连带扣到 1');
  });

  t('N6c 大雷连带必须把镜面反射的复制对象与输出对象都算交互', function () {
    const st = S.createState('multi', noJudge(), 4);
    for (const p of st.p) { p.hp = 5; p.ep = 10; }
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.BIG_T, { target: 1 });
    S.attemptAction(st, 1, SK.JI, {});
    S.attemptAction(st, 2, SK.MIRROR, { target: 3, target2: 1 });
    S.attemptAction(st, 3, SK.GUN, { target: 0 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 3, 'B 只吃大雷直击 2 电，不得再额外吃镜面复制出的枪');
    eq(st.p[2].hp, 3, 'C 的镜面输出指向 B，应进入大雷连带吃 2 电');
    ok(st.actions[2] && st.actions[2].voided, 'C 的镜面应被连带作废');
    ok((st.p[2].cooldown[SK.MIRROR] || 0) >= 3, 'C 的镜面应进入 3 回合禁用');
    ok(st.events.some(function (e) { return e.type === 'bigTChain' && e.to === 2; }), '必须发出指向 C 的 bigTChain');
  });

  t('N12b 确认死亡者不再保留挑衅义务、蓄能珠或次轮八卦', function () {
    let st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) p.ep = 10;
    st.p[1].hp = 1;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.TAUNT, { target: 1 });
    S.attemptAction(st, 1, SK.SHIFT, {});
    S.attemptAction(st, 2, SK.GUN, { target: 1 });
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 0, 'B 被击杀');
    eq(st.p[1].tauntActive, false, '死者的挑衅义务应清理');
    eq(st.p[1].tauntPending, false, '死者的待生效挑衅应清理');
    eq(st.p[1].tauntBy.length, 0, '死者的挑主名单应清理');
    eq(st.p[1].guardNext, false, '死者的次轮八卦调度应清理');
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.JI, {});
    S.attemptAction(st, 2, SK.JI, {});
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 0, '下一回合不得再对死者扣挑衅违约');
    ok(!st.events.some(function (e) { return e.type === 'tauntCheck' && e.pid === 1; }), '不得再给死者发 tauntCheck');

    st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) p.ep = 10;
    st.p[1].hp = 1;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.GUN, { target: 1 });
    S.attemptAction(st, 1, SK.CHARGE, { bead: 'elec' });
    S.attemptAction(st, 2, SK.JI, {});
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 0, 'B 被击杀');
    eq(st.p[1].elec, 0, '死者的蓄能珠应清空');
    eq(st.p[1].beadNew, null, '死者的 beadNew 应清空');

    st = S.createState('multi', noJudge(), 3);
    X.startTurn(st);
    st.p[1].hp = 0; st.p[1].chains = [0]; st.p[0].chains = [1];
    X.endTurn(st);
    eq(st.p[1].chains.length, 0, '死者的铁索应清空');
    eq(st.p[0].chains.indexOf(1), -1, '其他人的铁索应解除死者');
  });

  t('R21c 新防御技能不使无极变速次轮八卦失效；激光眼把两者当独立层', function () {
    let st = S.createState('multi', seqRng([0.1]), 3);
    for (const p of st.p) { p.hp = 5; p.ep = 5; }
    st.p[1].guardNext = true;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.TANK, { target: 1 });
    S.attemptAction(st, 1, SK.GUARD, {});
    S.attemptAction(st, 2, SK.JI, {});
    X.resolveActions(st); X.endTurn(st);
    eq(st.p[1].hp, 5, '坦克穿透防御后仍应被次轮八卦判定挡住');
    ok(st.events.some(function (e) { return e.type === 'blocked' && e.to === 1 && e.by === '八卦阵' && e.judge; }), '次轮八卦应作为独立层挡下坦克');

    st = S.createState('multi', noJudge(), 3);
    for (const p of st.p) { p.hp = 5; p.ep = 5; }
    st.p[0].boom = 1; st.p[2].boom = 1; st.p[1].guardNext = true;
    st.events = []; X.startTurn(st);
    S.attemptAction(st, 0, SK.LASER_EYE, { target: 1 });
    S.attemptAction(st, 1, SK.GUARD, {});
    S.attemptAction(st, 2, SK.LASER_EYE, { target: 1 });
    X.resolveActions(st); X.endTurn(st);
    ok(st.actions[1].voided, '两发激光依次破防御与次轮八卦');
    eq(st.p[1].hp, 5, '两层各耗一发，激光本身不造成光伤');
  });

  /* ===== 2026-12-21 规则边界修复：座位相位 / 原型反伤不回灌 ===== */
  t('R65c 2P 双方挑衅违约 + 铁索按本局相位结算，不再固定先手胜', function () {
    function run(salt) {
      const st = S.createState('multi', noJudge(), 2);
      st.slotSalt = salt;
      for (const p of st.p) { p.hp = 2; p.ep = 0; }
      st.p[0].tauntActive = true; st.p[0].tauntBy = [1]; st.p[0].chains = [1];
      st.p[1].tauntActive = true; st.p[1].tauntBy = [0]; st.p[1].chains = [0];
      st.events = []; X.startTurn(st);
      S.attemptAction(st, 0, SK.JI, {}); S.attemptAction(st, 1, SK.JI, {});
      X.resolveActions(st); X.endTurn(st);
      return st;
    }
    const a = run(1), b = run(2);
    eq(a.p.map(p => p.hp).join('/'), '0/1', 'salt=1：1 号先违约，1 号吃铁索反噬后 0 号的违约金由 0 号自付');
    eq(a.winner, 1, 'salt=1：1 号胜');
    eq(b.p.map(p => p.hp).join('/'), '1/0', 'salt=2：0 号先违约，双方对调结果');
    eq(b.winner, 0, 'salt=2：0 号胜');
    ok(a.winner !== b.winner, '同一对称局面换相位后胜者必须对调，不得固定由 pid 0 获胜');
  });

  t('R56b 同层过载炮/天火 + 铁索：先手由本局相位决定，不固定 pid0 多掉血', function () {
    function run(salt) {
      const st = S.createState('multi', noJudge(), 2);
      st.slotSalt = salt;
      for (const p of st.p) { p.hp = 4; p.ep = 5; }
      st.p[0].chains = [1]; st.p[1].chains = [0];
      st.p[0].stickers.push({ owner: 1, age: 1 });
      st.events = []; X.startTurn(st);
      S.attemptAction(st, 0, SK.CANNON, { target: 1 });
      S.attemptAction(st, 1, SK.FIRESTORM, {});
      X.resolveActions(st); X.endTurn(st);
      return st;
    }
    eq(run(1).p.map(p => p.hp).join('/'), '3/2', 'salt=1（1 号先结算）：1 号承担铁索反噬，0 号只掉 1');
    eq(run(2).p.map(p => p.hp).join('/'), '2/3', 'salt=2（0 号先结算）：0 号承担铁索反噬；不得恒为 0 号吃亏');
  });

  t('R24b 原型反伤只决算快照：反伤撞到另一面原型盾不回灌、结果不随记账顺序变', function () {
    const mk = function (key) { return { key: key, voided: false, outcome: 'ok', opt: null, target: null }; };
    function run(first) {
      const st = S.createState('multi', noJudge(), 3);
      st.actions = [mk(SK.PROTO), mk(SK.PROTO), mk(SK.JI)];
      const a = first === 0 ? [0, 1] : [1, 0];
      for (const to of a) {
        if (to === 0) X.protoNote(st, 0, 1, 3, R.DMG.NORMAL, SK.GUN);
        else X.protoNote(st, 1, 0, 2, R.DMG.NORMAL, SK.GUN);
      }
      X.protoReflectAll(st);
      return st.p.map(p => p.hp).join('/');
    }
    eq(run(0), '3/0/3', '先记 0 号的 3 点：0 号把 3 点反给 1 号；1 号不再被自己的原型再次反伤');
    eq(run(1), '3/0/3', '反序记账必须同结果；旧实现这里会是 3/3/3（丢弃后记的反伤账）');
  });

  /* ============ 输出 ============ */
  const pass = results.filter(r => r.ok).length;
  const html = '<div class="sum">通过 ' + pass + ' / ' + results.length + '</div><ol>' +
    results.map(function (r) {
      return r.ok
        ? '<li class="pass">✔ ' + r.name + '</li>'
        : '<li class="fail">✘ ' + r.name + '<details><div><pre>' + (r.err || '') + '</pre></div></details></li>';
    }).join('') + '</ol>';

  document.getElementById('out').innerHTML = html;
})();
