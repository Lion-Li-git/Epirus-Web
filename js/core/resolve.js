/* Epirus — 回合结算引擎（修正版）
 * 语义裁定见 docs/RULES-2P.md（R1..R65 + 子证 R23'/R34'/R19'），与本文件逐条对应。
 * 回合驱动（UI/AI）：
 *   startTurn(state) → 双方 attemptAction() → resolveActions(state) → endTurn(state)
 * resolveActions 内部顺序（文档 §1.3 管线）：
 *   避雷针 → 小雷(pri5) → 大雷(pri4) → 攻击相抵/默认(pri3) → 枪(pri2) → 狙击/净化(pri1) → 地雷联动已内联
 */
(function (global) {
  'use strict';
  const R = global.EpirusRules;
  const SK = R.SK;

  const ev = function (state, e) { state.events.push(e); };
  const round2 = function (x) { return Math.round(x * 100) / 100; };
  function skillPri(key) {
    const d = key && R.byKey[key];
    return (d && d.pri != null) ? d.pri : 3;
  }
  function isAliveInRound(state, pid) {
    if (!state.p[pid]) return false;
    if (state._roundAlive) return !!state._roundAlive[pid];
    return state.p[pid].hp > 0;
  }

  function actionOf(state, pid) {
    const a = state.actions[pid];
    return a && !a.voided ? a : null;
  }
  /* v1.5.37（第三方复核 §5-1）：`by` 是**原因字符串**（'miniT'/'避雷针'/…）**不是施法者 pid**，
   * 于是"我打断了开环者"与"别人打断、我恰好也放过小雷"在事件层**无法区分** ⇒ 奖励结构上无法归因。
   * 加第 4 参 `byPid`（施法者 pid；不传时保持旧形状，兼容历史事件流）。 */
  function setVoid(state, pid, by, byPid) {
    const acted = state.actions[pid];
    if (acted && !acted.voided) {
      acted.voided = true;
      acted.voidReason = by;
      /* 用户裁定 2026-10-16：**被作废的技能不许留下副作用**。
       * 生产侧写出状态（藤甲火弱 / 镜面复制盾 / 镜面转移）在被作废时一并回滚/清理。 */
      if (acted.fireWeakPrev) {
        const fp = acted.fireWeakPrev, victim = state.p[fp.pid];
        let otherArmor = false;
        for (let j = 0; j < playerCount(state); j++) {
          if (j === pid) continue;
          const ja = effectiveAction(state, j);
          if (ja && ja.key === SK.ARMOR && effTarget(state, ja) === fp.pid) { otherArmor = true; break; }
        }
        if (victim && !otherArmor) { victim.fireWeakNow = fp.now; victim.fireWeakNext = fp.next; }
      }
      if (state.p[pid]) {
        state.p[pid].copiedGuard = null;
        state.p[pid]._copiedTransfer = null;
      }
      /* v2.0.9（2026-11-15）：无极变速的"下一回合八卦"也是**出招副作用** ⇒ 被作废时必须回滚。
       * 快照在 ④b 写入（`ea.act.guardNextPrev`），与 `fireWeakPrev` 同族；漏了它 = 被激光眼废掉的
       * 变速下一回合仍白送一次八卦阵（实测：作废后 hp 3，应为 2）。 */
      if (acted.guardNextPrev !== undefined && state.p[pid]) {
        state.p[pid].guardNext = acted.guardNextPrev;
        delete acted.guardNextPrev;
      }
      if (state._mirrorResolved && state._mirrorResolved[pid]) {
        const mr = state._mirrorResolved[pid];
        acted._mirrorEff = { key: mr.key, target: mr.target };
        delete state._mirrorResolved[pid];
      }
      /* v1.8.29（用户裁定 10-23「失效技能应该都要给奖励」）：事件里补**被作废的是哪张卡**（`voids`）。
       * 为什么必须落在 `setVoid` 这一处而不是各调用点：这里是全仓**唯一**发 `voided` 的地方
       *   （miniT / 激光眼 / 成环 / 避雷针 / 狙击被干扰 都走它），分开写必然漏。
       * 训练侧要它才能把"破了对面一张防御"与"废了对面的 ジ"分成两档价钱（后者用户明确不奖）。 */
      const e = { type: 'voided', pid, by, voids: acted.key };
      if (Array.isArray(byPid)) {
        if (byPid.length === 1) e.byPid = byPid[0];
        else if (byPid.length > 1) e.byPids = byPid.slice();
      } else if (byPid != null) {
        e.byPid = byPid;
      }
      ev(state, e);
    }
  }

  /* ===== v1.5.109（**用户裁定 2026-09-18** = R59）：地雷改成"**当前回合 + 其后两个回合**"的自身 buff =====
   * 旧文 R38「持续**直到被触发**」= 永久（实测：一局内不触发就挂到死，平均挂 33.4 回合(多)/74.2 回合(长)；
   * 且"身上还有雷还再敲"占 68%(多)/81%(长)，纯浪费 ≈21 ジ/局(多)、50 ジ/局(长)）。
   * 千问实测**严格单回合**又把这张牌打成废牌（引爆 1.90→0.08 次/局）⇒ 用户裁定取 **3 回合**。
   * · 触发即失效（N20 原文"地雷随后失效" ✓ 不动）；
   * · **已武装时再埋 = 刷新计时**（保留 R40"重新埋雷 = 刷新为新雷，同源不叠加"）；
   * ⚠️ **写入只有这一处**（下面两个 `case SK.MINE` 都调它）—— 环的"两处写入"就是 R10 bug 的温床。 */
  function armMine(state, me, pid) {
    me.mineArmed = true;
    me.mineTurns = 3;                     // 本回合 + 后两个回合（回合末递减，减到 0 卸下）
    me.mineRound = state.round;           // v1.5.136（N6 裁定）：判"埋雷当回合就炸"用（那波不可转移）
    ev(state, { type: 'mineArm', pid: pid });
  }

  /* ===== v1.5.110（**用户裁定 2026-09-18** = R60）：净化的清除清单 = **自身全部持续状态** =====
   * 用户口径："藤甲与地雷既然做成了 buff，就一并会被净化掉（同样会被净化掉的还有
   * **避雷针、符咒、大雷禁用效果**以及几乎不会出现的**梦魇**）"。
   * ⇒ 清单**从状态字段推导**（不写卡名清单）：`stickers`（符咒）/`nightmare`（梦魇 R50）/
   *    `tauntPending`（挑衅）/`fireWeakNow + fireWeakNext`（藤甲 R58）/`mineArmed + mineTurns`（地雷 R59）/
   *    `rodGuard`（避雷针 R31）/`cooldown`（大雷禁用 R29）/`baguaExtra + guardNext`（无极变速次轮八卦 R21）。
   * ⚠️ **写入只有这一处**（下面两个 `case SK.PURIFY` —— 正式路径与镜面复制路径 —— 都只调它）。
   *    环（R10）与地雷（R59）都是"两处各自写一遍"埋出来的雷，这条不再犯。
   * ⚠️ 副作用（用户口径的自然结果，记录在案）：**增益也一起被清** ⇒ 净化会对"自己挂着地雷/避雷针"
   *    的局面造成自损 ⇒ 它不再是"纯赚"的牌。这是裁定的一部分，不是 bug。 */
  function purgeSelf(state, me, pid) {
    /* v2.4.9（2026-12-22 用户裁定）：回血不再只数符咒，按本次实际清除的「状态」总项数 n 回 n−1。
     * 每枚符咒各计 1；其余技能成组的字段合算 1（藤甲 Now/Next、地雷 Armed/Turns、无极变速 Extra/Next、
     * 吸血鬼 vampire/vampHeal）；大雷禁用按仍生效的禁用条目逐项计；铁索连环按连边逐条计。
     * n 与事件 buffs 同源，curses 仍=符咒数。断链双向：清自己 chains 并移除所有对手 chains 中的本人 pid。 */
    const stickers = me.stickers.length;
    let n = stickers;
    if (me.nightmare) n++;
    if (me.tauntPending || (me.tauntByPending || []).length > 0) n++;
    if (me.fireWeakNow || me.fireWeakNext) n++;
    if (me.mineArmed || (me.mineTurns || 0) > 0) n++;
    if ((me.rodGuard || 0) > 0) n++;
    if (me.cooldown) for (const k of Object.keys(me.cooldown)) if (me.cooldown[k] > 0) n++;
    if (me.baguaExtra || me.guardNext) n++;
    if (me.vampire || (me.vampHeal || 0) > 0) n++;
    if (me.chains && me.chains.length) n += me.chains.length;     // 2026-12-22：每条铁索连边算1项
    me.stickers = [];
    me.nightmare = false;
    me.tauntPending = false;
    me.tauntByPending = [];                                // v1.5.138：pending 清了，待用名单也要清（否则下回合 pending→active 会把已被净化掉的挑主带进去）
    me.fireWeakNow = false; me.fireWeakNext = false;       // 藤甲（R58）
    me.mineArmed = false; me.mineTurns = 0;                // 地雷（R59）
    me.rodGuard = 0;                                       // 避雷针（R31）
    me.cooldown = {};                                      // 大雷禁用（R29）
    me.baguaExtra = false;                                 // 无极变速次轮八卦（R21；用户裁定 2026-12-01：净化可以清）
    me.guardNext = false;                                  // 次轮八卦的调度位一并清（否则下回合还会再立一次）
    me.vampire = false; me.vampHeal = 0;                   // 吸血鬼公爵（R47；2026-12-22 用户裁定：净化可以清，进度清零）
    me.chains = [];                                        // 铁索连环（R45；2026-12-22 用户裁定：净化可断链，双向）
    for (const q of state.p) if (q && q.chains && q.chains.length) q.chains = q.chains.filter(function (x) { return x !== pid; });
    if (n > 1) { me.hp += n - 1; ev(state, { type: 'heal', pid: pid, amt: n - 1, reason: '净化' }); }
    ev(state, { type: 'purify', pid: pid, curses: stickers, buffs: n });
  }

  /* ---------- N 人通用：人数/目标 ---------- */
  function playerCount(state) { return state.p.length; }
  function aliveOpps(state, pid) {
    const out = [];
    for (let i = 0; i < state.p.length; i++) if (i !== pid && isAliveInRound(state, i)) out.push(i);
    return out;
  }
  /* v1.5.54（L7 第四次）：**无显式目标时的默认作用者不许是固定索引**。
   * 病：`oppOf` 与 `mirrorRefs` 的兜底一律取 `aliveOpps(...)[0]` = 索引最小的存活对手
   *     ⇒ 0 号座是"所有人的默认靶子"（实测 0 号座每局必死 60/60 的一部分来源）。
   * 修：按**每局的盐**轮换（纯函数、可复现、**不消耗任何随机流** —— 借流的三个坑 v1.5.51 已踩过）。
   * **盐 0 保持旧口径**（页面与既有对比基线不变；训练侧每局都有盐）。 */
  function saltPick(state, arr, seq) {
    if (!arr || !arr.length) return null;
    const salt = (state && state.slotSalt != null) ? (state.slotSalt >>> 0) : 0;
    if (!salt) return arr[0];
    const base = (salt ^ Math.imul(((state.round || 1) + 1) | 0, 0x9e3779b9)) >>> 0;
    return arr[(base + (seq | 0)) % arr.length];
  }
  /* N2 修正（座位偏置）：同优先级内若一律按座位号升序结算，先结算者会把后者作废，
   * 低 pid 在“同归于尽”局面里系统性占便宜（实测 3x 同一策略可达 73.5/14.5/0.0）。
   * 故按回合轮换结算起点，把系统性优势摊平到各座位。
   * 2026-12-21：**2 人也走同一相位**。旧的“2 人恒 [0,1]”让同回合双挑衅违约 + 铁索固定先手胜
   * （同层过载炮/天火 + 铁索也固定让 0 号座多掉一血）；成对攻击相抵仍然对称，但不能覆盖连环。
   * 无盐（`slotSalt==0`）是独立脚本/旧夹具的兼容口径，仍保持旧行为；页面与训练每局都给非零盐。 */
  function turnOrder(state) {
    const n = playerCount(state);
    const out = [];
    if (n <= 2 && state.slotSalt == null) { for (let i = 0; i < n; i++) out.push(i); return out; }
    /* v1.5.53：**每局随机相位**。原实现 `start = (round-1) % n` 是一个**确定性映射**
     * ⇒ 第 1 回合**永远**从 0 号座开始；而强策略下对局往往前几回合就定局 ⇒ 0 号座白拿"首发优势"。
     * 实测（5 个同一冠军坐满 5 座，60 局/候选）：修掉槽位焦点后变成 **0 号座夺冠 37~54%、死亡最少（31~40/60）**
     * （其余座位 7~20%、死亡 43~52）—— 与修前的"0 号座被杀最多 45~48/50、夺冠 3~9%"**方向相反**，
     * 说明这是**同族**的第二条确定性身份映射（L7：结算顺序也不许有确定性身份映射）。
     * 修法：相位来自**每局的盐**（`state.slotSalt`，训练侧每局不同、页面缺省 0）——
     * 纯函数、可复现、**不消耗任何随机流**（借流会扰动采样：v1.5.51 已踩过 D22/D26/D13）。
     * 2 人局仍恒等顺序（成对相抵本质对称，v1.0 冻结）。 */
    const start = ((((state.slotSalt || 0) >>> 0) % n) + ((state.round || 1) - 1)) % n;
    for (let k = 0; k < n; k++) out.push((start + k) % n);
    return out;
  }

  /* 该玩家本回合行动的目标（self 类技能=null） */
  function targetOf(state, pid) {
    const a = state.actions[pid];
    if (!a) return null;
    const t = a.target;
    if (t != null && t !== pid && state.p[t]) return t;
    return null;
  }
  /* 对手目标：优先行动目标，否则第一个存活对手（self 类技能用于"贴在对手身上"的效果） */
  function oppOf(state, pid) {
    const t = targetOf(state, pid);
    if (t != null) return t;
    const o = aliveOpps(state, pid);
    return saltPick(state, o, 0);        // v1.5.54: 不再恒定取最小索引
  }

  /* ---------- 判定 ---------- */
  function judge(state) { return state.rng.next() < 0.5; }
  function judge3(state) { return judge(state) && judge(state) && judge(state); } // p=1/8 爆头

  /* ---------- 回合启动副作用 ---------- */
  function startTurn(state) {
    /* 每回合自动回 ep（多人可选规则，默认 0 不生效）。
     * 动机：原来 `case SK.JI: me.ep += 1` 是**唯一** ep 收入，导致ジ 占比恒为
     * c/(c+1)（每出手一次花 c 个ジ，就得先出 c 次ジ）。给一部分对局加上自动回能
     * 后，ジ 占比下降，腾出的回合才可能分给其他技能；同时让聚能环的 3 点启动
     * 成本变得可负担。 */
    if (state.epRegen) {
      for (let r = 0; r < playerCount(state); r++) {
        const pl = state.p[r];
        if (pl.hp > 0) { pl.ep += state.epRegen; ev(state, { type: 'ep', pid: r, delta: state.epRegen, reason: '每回合回能' }); }
      }
    }
    state.round += 1;
    for (let i = 0; i < state.p.length; i++) state.actions[i] = null;   // N12：每回合重置行动槽
    if (checkOver(state)) return;
    for (let i = 0; i < playerCount(state); i++) {
      const p = state.p[i];
      if (p.nightmare && p.hp > 0) {          // R50
        p.hp -= 0.5;
        ev(state, { type: 'damage', to: i, amt: 0.5, reason: '梦魇', via: 'dream' });
      }
      if (p.reviveNext) {                      // R48 回魂复活
        p.reviveNext = false;
        p.hp = 1;
        p.infiniteEnergy = true;
        ev(state, { type: 'revive', pid: i });
      }
      p.baguaExtra = !!p.guardNext; p.guardNext = false; // R21
      p.copiedGuard = null;                              // N14 v1.5.17：复制来的架势只活本回合
      p._copiedTransfer = null; p._mineLocked = null;
      /* 火弱只活一个回合（R22/N18）：Next 在 startTurn 被消费成 Now，两处都在回合末清空。
       * 原训练侧实验开关 `EPIRUS_FIREWEAK_PERSIST`（"Next 不清除、每回合重新武装"）已于
       * v1.5.157 **删除**：它在浏览器与所有 vm 沙箱里都没有 `process` ⇒ 恒 false ⇒ 是**死键**
       * （用户 09-22 裁定"删掉"）。删除**行为零变化**，但构成一次**指纹换代**（证明见 CHANGELOG v1.5.157）。 */
      p.fireWeakNow = !!p.fireWeakNext; p.fireWeakNext = false; // R22
    }
    state._mirrorResolved = {};
    checkOver(state);
  }

  /* 当前生效防御架势 */
  /* 技能 key → 架势种类（**唯一真源**）：`guardOf` 的分支与 N14「复制来的架势」共用一份，
   * 免得两处各写一个 switch（"改一处漏一处"在本项目已栽过四次）。 */
  function guardKindOfKey(key) {
    switch (key) {
      case SK.GUARD: return 'guard';
      case SK.REFLECT: return 'reflect';
      case SK.ARMOR: return 'armor';
      case SK.JINSHIELD: return 'jinshield';
      case SK.BAGUA: case SK.SHIFT: return 'bagua';
      case SK.PROTO: return 'proto';
      /* v1.5.4：`SK.HOLO` **不是施放者自己的架势** —— 它是给别人套的盾（见 holoShieldFrom）。
       * 它只作为"被复制的内容"出现在这里：见 copiedGuardKind。 */
      default: return null;
    }
  }
  /* N14：复制来的自保架势（全息屏障是给输出目标 t2 套盾，不走此表） */
  function copiedGuardKind(key) {
    return guardKindOfKey(key);
  }

  /* N14 镜面反射的两个被作用者（t1=复制对象 / t2=输出对象），带兜底钳制。
   * **单点真源**：结算（mirrorPass）的 ④b 与 N15/N16 判定都走这里 ——
   * 否则"t1 阵亡/目标非法后改指向"这类兜底很容易只改一处。 */
  function mirrorRefs(state, m, allowVoided) {
    const a = allowVoided
      ? (state.actions[m] && state.actions[m].outcome === 'ok' ? state.actions[m] : null)
      : actionOf(state, m);
    if (!a || a.key !== SK.MIRROR) return null;
    const opps = aliveOpps(state, m);
    let t1 = a.target, t2 = a.target2;
    if (t1 == null || t1 === m || !isAliveInRound(state, t1)) t1 = saltPick(state, opps, 1);   // v1.5.54: 同 oppOf
    if (t2 == null || t2 === m || t2 === t1 || !isAliveInRound(state, t2)) {
      t2 = null;
      const rest = [];
      for (const o of opps) if (o !== t1) rest.push(o);
      t2 = saltPick(state, rest, 2);     // v1.5.54: 不再恒定取最小索引
    }
    return { t1, t2 };
  }

  /* 顺着 t1 镜面链走到最终被复制的非镜面技能（支持镜面复制镜面；来源已出招即可复制，成环/未出招/隐藏消耗则 null）。 */
  function resolveMirrorChain(state, m, usedByHidden) {
    const a = actionOf(state, m);
    if (!a || a.key !== SK.MIRROR) return null;
    if (usedByHidden && usedByHidden[m]) return { hidden: true };
    const rf = mirrorRefs(state, m);
    if (!rf || rf.t1 == null || rf.t2 == null) return null;
    const seen = {};
    seen[m] = true;
    let cur = rf.t1;
    const maxSteps = playerCount(state) + 1;
    for (let step = 0; step < maxSteps; step++) {
      if (usedByHidden && usedByHidden[cur]) return null;
      const ca = state.actions[cur];
      if (!ca || ca.outcome !== 'ok') return null;
      if (ca.key !== SK.MIRROR) return { basePid: cur, action: ca, t1: rf.t1, t2: rf.t2 };
      if (seen[cur]) return { cycleInvalid: true, t1: rf.t1, t2: rf.t2 };
      seen[cur] = true;
      const crf = mirrorRefs(state, cur, true);
      if (!crf || crf.t1 == null || crf.t2 == null) return null;
      cur = crf.t1;
    }
    return { cycleInvalid: true, t1: rf.t1, t2: rf.t2 };
  }

  /* 镜面反射"复制到使用者自己身上"的那个技能 key = 沿镜面链解析得到的最终技能 key。 */
  function mirrorSelfKey(state, m) {
    const ch = resolveMirrorChain(state, m, state._mirrorHidden || null);
    return (ch && ch.action) ? ch.action.key : null;
  }

  function transferDestOf(state, pid) {
    const ta = actionOf(state, pid);
    if (!ta) return null;
    let dest = null;
    if (ta.key === SK.TRANSFER) dest = targetOf(state, pid);
    else if (ta.key === SK.MIRROR && state.p[pid] && state.p[pid]._copiedTransfer != null) dest = state.p[pid]._copiedTransfer;
    if (dest != null && dest !== pid && isAliveInRound(state, dest)) return dest;
    return null;
  }

  function guardOf(state, pid) {
    const a = actionOf(state, pid);
    if (a) {
      const gk = guardKindOfKey(a.key);
      if (gk) return { kind: gk };
    }
    /* N14 复制来的架势：只从镜面反射真正进入防御落位起生效；若随后被作废则立即失效。 */
    const cg = state.p[pid].copiedGuard;
    if (cg && (!state.actions[pid] || !state.actions[pid].voided)) {
      const gk2 = copiedGuardKind(cg);
      if (gk2) return { kind: gk2, copied: true };
    }
    /* v1.5.4（原始规则修正）：全息屏障是**对别人**用的盾 —— 谁本回合把盾套在我身上，我就有"原型制御"式架势。
     * 这样"格挡 / ≥3 伤害转移给作用者 / 小雷豁免 / 大雷禁用（R23'）"等**所有既有 `kind==='proto'` 的判定
     * 都自动复用**，不必去改别处（改判定是这类修正最容易漏一半的地方）。
     * ⚠️ v2.1.63：全息屏障优先于无极变速的被动次轮八卦（`baguaExtra`），避免被弱被动架势静默遮蔽。 */
    const holoFrom = holoShieldFrom(state, pid);
    if (holoFrom != null) return { kind: 'proto', viaHolo: true, from: holoFrom };
    // 无极变速第二回合的八卦是独立的一层防御：不会因本回合又使用新的防御技能而失效
    if (state.p[pid].baguaExtra) {
      /* 2026-12-15（用户裁定）：没有"新防御技能让旧技能失效"这条规则。
       *   新防御与次轮八卦是彼此独立的防御技能；guardOf 只返回当前主层，
       *   deliverDamage 在主层被穿透/判定失败后仍会让 baguaExtra 作为后续层判定。 */
      return { kind: 'bagua', extra: true };
    }
    return null;
  }
  function hasProtoGuard(state, pid) {
    const g = guardOf(state, pid);
    return (g && g.kind === 'proto') || holoShieldFrom(state, pid) != null;
  }

  /* ===== v1.5.117：原型制御的"待反清单"与决算 =====
   * 用户口径："伤害总数" = **可以生效、且会被原型制御挡住的伤害之和**，按持有者、在同一次结算内累加；
   * 总 ≥3 ⇒ **有来源的那几份各自反给它的施法者**（三个人各用枪打 ⇒ 三人各被反 1 滴），
   * **无来源的那几份（天火等）计入总数但不反**。
   * ⇒ 因为要"看到全部才算"，`deliverDamage` 只负责**照旧挡住 + 记账**，裁决放到伤害阶段末尾。 */
  function protoNote(state, to, source, amt, type, via) {
    state._proto = state._proto || {};
    (state._proto[to] = state._proto[to] || []).push({
      source: (source != null ? source : null), amt: amt, type: type || R.DMG.NORMAL, via: via || null
    });
  }
  function protoReflectAll(state) {
    /* 2026-12-21：决算式只结算“进入本次决算前已经记账”的份额。先把本回合累计表摘下来，
     * 反伤新记的账（若另一面原型/全息盾没有跳过）不得回灌这个循环 ⇒ 结果不再随对象键/pid 顺序变。 */
    const bag = state._proto || {};
    state._proto = {};
    for (const k of Object.keys(bag)) {
      const to = Number(k), list = bag[to] || [];
      let total = 0;
      for (const it of list) total += (it.amt || 0);
      if (total >= 3) {
        for (const it of list) {
          if (it.source == null || it.source === to) continue;        // 无来源（天火…）⇒ 只计入总数、不反
          const src = it.source;
          if (!state.p[src] || !isAliveInRound(state, src)) continue;
          ev(state, { type: 'reflect', to: to, from: src, amt: it.amt, via: it.via, by: 'proto' });
          deliverDamage(state, { amt: it.amt, type: it.type, source: to, reflected: true, protoReflect: true, noMine: true },
            src, { reason: '原型制御·转移' });
        }
      }
      delete bag[to];
    }
    state._proto = {};
  }

  /* 本回合所有用「全息屏障」（含镜面复制全息屏障）把盾套在 `pid` 身上的施放者列表 */
  function holoShieldsFrom(state, pid) {
    const out = [];
    for (const i of turnOrder(state)) {
      if (i === pid) continue;                      // 自己给自己套不算（规则：目标是"被作用者"= 别人）
      /* ⚠ 必须走 `actionOf`（它会跳过 `voided`），**不能直读 `state.actions[i]`**：
       * 小雷（pri5）在屏障（pri3）之前结算，打中**施放者**就把这次施法无效化 ⇒ 屏障不该出现
       * （原始规则：「雷击之枪需要对使用者作用才能使其无效」）。
       * 用 actionOf 还让这条判定**与结算顺序无关** —— 以后万一调 pri 也不会漏掉"被无效化"。 */
      const a = actionOf(state, i);
      if (!a) continue;
      if (a.key === SK.HOLO && targetOf(state, i) === pid) out.push(i);
      else if (a.key === SK.MIRROR) {
        if (state._mirrorHidden && state._mirrorHidden[i]) continue;
        const mr = state._mirrorResolved && state._mirrorResolved[i];
        if (mr) {
          if (mr.key === SK.HOLO && mr.target === pid) out.push(i);
        } else {
          const ch = resolveMirrorChain(state, i, state._mirrorHidden || null);
          if (ch && !ch.cycleInvalid && ch.action && ch.action.key === SK.HOLO && ch.t2 === pid) out.push(i);
        }
      }
    }
    return out;
  }
  function holoShieldFrom(state, pid) {
    const list = holoShieldsFrom(state, pid);
    return list.length ? list[0] : null;
  }

  /* 直扣血（绕过架势：贷款/禁用/过载血债/净化/天火等）；铁索共享 R45 */

  function rawDamage(state, to, amt, reason, via, opts) {
    opts = opts || {};
    const p = state.p[to];
    if (!opts.allowDead && !isAliveInRound(state, to)) return false;
    let hit = amt;
    // 藤甲火弱：一切火焰伤害+1（坦克/天火/地雷等，R22）
    if ((opts.type === R.DMG.FIRE || opts.type === R.DMG.FIRELIGHT) && p.fireWeakNow) {
      hit += 1;  // N18 藤甲
    }
    if ((opts.type === R.DMG.LIGHT || opts.type === R.DMG.FIRELIGHT) && p.vampire) hit += 1;      // R47/N18 吸血鬼
    p.hp -= hit;
    const shares = (Array.isArray(opts.sourceShares) && opts.sourceShares.length) ? opts.sourceShares.slice() : null;
    const attributedTo = shares ? null : (opts.attributedTo != null ? opts.attributedTo : null);
    const damageEvent = { type: 'damage', to, amt: hit, reason, via: via || reason, source: (opts.source != null ? opts.source : null), attributedTo: attributedTo };
    if (shares) damageEvent.sourceShares = shares;
    ev(state, damageEvent);
    if (opts.chain !== false && p.chains && p.chains.length && !opts.fromChain) {
      /* v1.5.18（用户裁定；第三方复核 §3-1 指出实现与原文不符）：
       * 原文是「**下一次**当其中一个角色受到伤害时，另一个也受到相同伤害」⇒ **一次性**：
       * 共享过一次之后连边**立刻解除**（此前实现成"持续状态、只有死亡才解除"，
       * 那等于把一次性触发做成了持久光环）。要再连，双方得重新互勾一次【摄魂指法】。
       * 先断边再结算：这样本次共享不会因为连边还在而被下一跳重复触发（N8 不递归的另一层保障）。 */
      const once = p.chains.slice();
      p.chains = [];
      for (const other of once) {
        const op = state.p[other];
        if (op && op.chains) op.chains = op.chains.filter(function (x) { return x !== to; });
        if (op && isAliveInRound(state, other)) {
          op.hp -= hit;
          const chainEvent = { type: 'damage', to: other, amt: hit, reason: '铁索连环', via: 'chain', fromChain: true, source: (opts.source != null ? opts.source : null), attributedTo: attributedTo };
          if (shares) chainEvent.sourceShares = shares;
          ev(state, chainEvent);
        }
      }
    }
    return true;
  }

  /* 大雷禁用（直击与连带共用）：只禁“当前使用的那个技能”（R29） */
  /* BIG_T ban exemptions. MINI_T (lesser lightning, pri5) MUST be here: it resolves
   * BEFORE bigT (pri4), so banning it afterwards would be a retroactive error (user ruling). */
  /* 禁用豁免表。**注意与 R23' 的关系**：用户裁定"防御族可以**防住**大雷"指的是
   * **格挡那 2 点伤害**，并**不**表示豁免 3 回合禁用——R23' 明确"2 电被挡但禁用目标用的
   * 原型制御仍生效"。故此处**不扩到整个防御族**（我一度扩了，直接把 R23' 打破 → spec 36/37）。
   * 只保留：防御/反弹/金刚盾（原表）+ ジ（本回合失效不给 ep，但不进禁用）
   * + 小雷 MINI_T（pri5 已先结算，追溯禁用是错的）。 */
  const BIG_T_EXEMPT = [SK.GUARD, SK.REFLECT, SK.JINSHIELD, SK.JI, SK.MINI_T];
  function bigTBan(state, pid, usedKey) {
    /* v2.0.9（2026-11-15）：多人专用三张（双枪/镜面/全息）**不在** R29 的豁免名单内 ⇒ 照常禁用。
     * 旧实现用 `R.MULTI_ONLY.indexOf(usedKey) < 0` 把它们整类跳过（无裁定记录；2P 用不到，
     * 但 N≥3 被大雷命中后 3 回合不禁 = 与 R29 不符）。 */
    if (usedKey && BIG_T_EXEMPT.indexOf(usedKey) < 0) {
      state.p[pid].cooldown[usedKey] = Math.max(state.p[pid].cooldown[usedKey] || 0, 4);
      ev(state, { type: 'ban', pid: pid, by: SK.BIG_T, turns: 3, skill: usedKey });
    }
  }

  /* 可触发地雷的伤害来源；狙击豁免 R38 */
  const MINE_TRIGGER = [SK.GUN, SK.SWORD, SK.TANK, SK.DRAIN, SK.RAILGUN, SK.BIG_T, SK.LASER_EYE, SK.CANNON, SK.JINSHIELD];

  /* ===== R63（2026-11-06 用户裁定）：无来源/额外伤害的**单跳转移** =====
   * 「转移伤害又不在乎伤害是否有来源」⇒ 爆头与天火这些走 `rawDamage`（绕过 deliverDamage 转移拦截）的
   * 伤害同样可被受害者当场声明的【转移伤害】转走。单一真源 helper：天火与爆头两个落点都走它，
   * spec 直测也走它（导出见文件尾）。
   * 口径（与 mineHit/N6、N20⑥ 同族）：
   *   · **单跳**：落点不能再转（`noReRedirect` 由结构保证 —— 落点直接走 `land`，不再查转移）；
   *   · **落点的架势照常判**：天火落点摆原型制御照挡（且无来源 ⇒ 计入待反总数但不反，R36/R57 直击同款）；
   *     爆头本就绕开架势（额外伤害），落点同样绕开；
   *   · **铁索**：直击路径维持 rawDamage 默认（R45 爆头共享 / 天火现状）；转走 = 被击方没实际吃到 ⇒ 不从它共享。 */
  function extraHitLand(state, to, amt, reason, via, opts) {
    opts = opts || {};
    if (!isAliveInRound(state, to)) return;
    if (opts.respectProto) {
      if (hasProtoGuard(state, to)) {
        protoNote(state, to, null, amt, opts.type || R.DMG.FIRE, via);
        ev(state, { type: 'blocked', to, by: '原型制御', amt, via });
        return;
      }
    }
    rawDamage(state, to, amt, reason, via, { type: opts.type, source: null, attributedTo: (opts.from != null ? opts.from : null) });
  }
  /* 转移查检查 + 落地：受害者声明了转移伤害且有有效目标 ⇒ 转给目标（穿透落点原型制御）；否则原地落地。 */
  function extraHitWithTransfer(state, victim, amt, reason, via, opts) {
    opts = opts || {};
    if (!isAliveInRound(state, victim)) return;
    const dest = transferDestOf(state, victim);
    if (dest != null) {
      ev(state, { type: 'transfer', to: victim, from: (opts.from != null ? opts.from : null), dest, amt, via });
      extraHitLand(state, dest, amt, reason, via, Object.assign({}, opts, { respectProto: false, redirected: true }));
      return;
    }
    extraHitLand(state, victim, amt, reason, via, opts);
  }

  /* 地雷连锁（至多2次）R38/R39 —— 反击绕过一切架势 */
  /* ===== N20 地雷 AoE（用户裁定 2026-09-11）=====
   * 旧实现是 2 人时代口径（只让"攻击者"受 1 火伤），而 2 人局里「全场其他角色」
   * 与「攻击者」**恰好同一人** ⇒ 两种读法在 2 人下无法区分，multi 加入时未回头核对。
   * 正确口径：
   *   直接触发（X 被非狙击攻击）→ 除 X 外**所有存活角色**各受 1 火伤，**无次数上限**；
   *   间接触发（挨了地雷伤害且自己装着雷）→ 所有间接触发者**合并成一波**，
   *     打**除这些间接触发者之外**的所有存活角色；间接触发只发生一次。
   *   火弱逐目标计算（藤甲挂在被攻击者身上）；地雷伤害**无来源**（source=null）
   *     ⇒ 不被铁索共享 / 不被大雷传导，但事件里带 mineFrom 以便归因。
   *     （v1.5.136 N6 更正旧表述："不被转移"只对**埋雷当回合就炸**的波成立；
   *      后续 buff 雷的波可被【转移伤害】一跳转走 —— 见 `mineHit`。）
   * 用例核对（a,b,c 装雷，4 人）：
   *   d 打 a → a 直接: b,c,d 各 1；b,c 间接合并: a,d 各 1
   *   d 双枪打 a,b → a 直接: b,c,d；b 直接: a,c,d；c 间接合并: a,b,d
   */
  /* v1.5.136（用户裁定 N6）："后续 buff 地雷触发时**跟随触发来源**" ⇒ 早于本回合埋下的雷，其波伤害
   * 可被挨到的人用【转移伤害】转给自己指定的目标；**当回合埋下当回合就炸**的仍不可转移
   * （= 原口径"地雷优先级 0"只保护这一种）。转移只走**一跳**：落点按普通雷伤吃下，不再二次转移；
   * 落点若持有旧雷，仍按 N20「实际吃到地雷伤害」成为间接雷主。合并间接波不得借转移落到豁免的间接雷主，
   * 此时转移不生效、伤害留在原非雷主身上；把伤害转走的挨打者**没有实际吃到**这波，因而不作为间接触发者入列。 */
  function mineHit(state, to, mineFrom, transferable, sourceShares, exempt) {
    const p = state.p[to];
    if (!isAliveInRound(state, to)) return null;
    let hitTo = to;
    if (transferable) {
      let dest = transferDestOf(state, to);
      if (dest != null && exempt && exempt.indexOf(dest) >= 0) dest = null;
      if (dest != null) {
        ev(state, { type: 'transfer', to, from: mineFrom, dest, amt: 1, via: 'mine' });
        hitTo = dest;
      }
    }
    const q = state.p[hitTo];
    /* 用户裁定 2026-10-16（N20⑥）：地雷**不吃铁索连环**。
     * 火弱统一交由 rawDamage 按 type: R.DMG.FIRE 计算（单一实现，不再手加 +1）。 */
    rawDamage(state, hitTo, 1, '地雷', 'mine', { type: R.DMG.FIRE, source: null, attributedTo: mineFrom, sourceShares: sourceShares, mineFrom: mineFrom, chain: false });
    return hitTo;
  }
  /* N20 mine resolution (called after the damage phase in resolveActions).
   * DIRECT-FIRST: a mine triggered by being attacked counts as direct, even if it also
   * took another mine wave in the same round. Otherwise, when d dual-guns a and b,
   * a's wave would consume b's mine as "indirect" and b's direct trigger would never fire
   * (measured: b lost 2 HP instead of 3).
   * Phase 1: every direct trigger fires its own wave (all alive except owner), no cap.
   * Phase 2: mines that took a wave and are NOT in the direct set merge into ONE wave
   *          hitting everyone except those indirect triggerers. */
  function mineResolveAll(state) {
    const N = playerCount(state);
    const direct = [];
    const directPids = {};
    for (let i = 0; i < N; i++) {
      const pi = state.p[i];
      if (!pi._minePending) continue;
      const locked = pi._mineLocked;
      pi._minePending = false;
      pi._mineLocked = null;
      /* 若在 pri 3/2 已被非狙击打中并锁存触发（_mineLocked），即便后续 pri 1 净化也无法撤回已踩响的地雷。 */
      if (pi.mineArmed || locked) {
        direct.push({ pid: i, transferable: locked ? locked.transferable : (pi.mineRound !== state.round) });
        directPids[i] = true;
      }
    }
    if (!direct.length) return;
    const indirect = [];
    for (const entry of direct) {
      const v = entry.pid;
      const transferable = entry.transferable;   // N6：埋雷当回合即炸 ⇒ 不可转移
      state.p[v].mineArmed = false; state.p[v].mineTurns = 0;   // v1.5.109 R59：触发即失效（含计时清零）
      ev(state, { type: 'mine', from: v, kind: 'direct' });
      for (let i = 0; i < N; i++) {
        if (i === v || !isAliveInRound(state, i)) continue;
        const struck = mineHit(state, i, v, transferable);
        const s = struck == null ? i : struck;           // 转走了 ⇒ 判定对象是真正吃到这跳的人
        /* v2.0.6（同一裁定）：被雷波**炸死**的雷主同样链爆 —— N20② 间接触发的文义里也没有存活条件。 */
        if (state.p[s].mineArmed && !directPids[s] && indirect.indexOf(s) < 0)
          indirect.push(s);
      }
    }
    if (!indirect.length) return;
    const indirectTransferable = indirect.every(function (i) { return state.p[i].mineRound !== state.round; });
    for (const i of indirect) { state.p[i].mineArmed = false; state.p[i].mineTurns = 0; }   // v1.5.109 R59
    ev(state, { type: 'mine', from: indirect.slice(), kind: 'indirect' });
    for (let i = 0; i < N; i++) {
      if (indirect.indexOf(i) >= 0 || !isAliveInRound(state, i)) continue;
      mineHit(state, i, indirect[0], indirectTransferable, indirect, indirect);
    }
  }

  function mineTrigger(state, victim) {   // kept for direct unit-test calls
    state.p[victim]._minePending = true;
    mineResolveAll(state);
  }

  /* 完整伤害结算：转移 → 架势矩阵 → 落点（火弱点/吸血鬼光伤/地雷）R15 */
  function deliverDamage(state, dmg, to, ctx) {
    ctx = ctx || {};
    const target = state.p[to];
    if (!isAliveInRound(state, to)) return { result: 'miss' };
    const pierce = dmg.pierce || {};
    const via = dmg.via;

    // ---- 转移伤害拦截（坦克不可转移）----
    if (!dmg.bypassGuards && !pierce.transfer && !dmg.redirected) {
      const dest = transferDestOf(state, to);
      if (dest != null) {
        ev(state, { type: 'transfer', to, from: dmg.source, dest, amt: dmg.amt, via });
        const redir = Object.assign({}, dmg, { redirected: true, noMine: true });
        deliverDamage(state, redir, dest, { reason: ctx.reason });
        return { result: 'redirected', to: dest };
      }
    }

    // ---- 防御架势矩阵 ----
    const guard = dmg.bypassGuards ? null : guardOf(state, to);
    if (guard) {
      const g = guard.kind;
      if (g === 'proto') {
        /* 原型制御：阻挡除 地雷/转移 外一切技能伤害（含坦克/狙击/大雷）R23/R24
         * ===== v1.5.116（**用户实盘报的 bug**）：原版规则还有后半句，而实现里只有"阻挡" =====
         * 原版 `D:\code\Epirus\README.md:257` 原文：
         *   「阻止除地雷、转移伤害以外的技能伤害，**若伤害总数大于等于3则将伤害各自转移给作用者**」
         * 本仓 `docs/RULES-2P.md:169`（R24）也写着这条，并注明"2 人对局不触发（单技能伤害≤2）"。
         * ⇒ 触发条件是**这次攻击的伤害总数 ≥3**（`dmg.totalAmt`，缺省 = 本次交付量）：
         *    · 多人局的"总数 ≥3"主要来自**多目标**技能（大雷连带 2×N、铁索共享、双目标技能…）；
         *    · 2 人局单技能 ≤2 ⇒ 永不触发 —— 与 R24 的注记一致 ✓。
         * ⇒ 不是"挡下"，而是把**这一份**伤害**弹回给施法者**（"各自转移给作用者"＝每个受害者各自
         *    把自己那份转给造成它的人）。⚠️ 边界：地雷（`via==='mine'`）与转移伤害（`dmg.redirected`）
         *    本来就不阻挡 ⇒ 也不转移；天火自己另有一处判定（见 `case SK.FIRESTORM` 的注释）。
         * ⚠️ 反弹出去的那一份**不再触发本分支**（`totalAmt: null` ⇒ 按自身 amt 判，通常 <3）。 */
        if (via === 'mine' || dmg.redirected || dmg.protoReflect) { /* 不挡（原型反伤本身也在此列，2026-12-21） */ }
        else {
          /* ===== v1.5.117（**用户口径**）：判定要看**本回合全部可挡伤害之后**才做 =====
           * 原版 `README.md:257`：「…若伤害总数大于等于3则将伤害各自转移给作用者」。
           * 用户给出的精确解释：**"伤害总数" = 可以生效、且会被原型制御挡住的伤害之和**，
           * 按**持有者**在**同一次结算内**累加 —— 例：
           *   · **三个人各用枪打**同一个持有者 ⇒ 总 3 ⇒ **三人各被反 1 滴**（持有者不掉血）；
           *   · **大雷(2，有来源) + 天火(1，无来源)** ⇒ 总 3 ⇒ **大雷被反 2**，
           *     而天火**计入总数但不反**（它伤害无来源，没得可反）；
           *   · 只挨一发枪（总 1）⇒ 照旧只挡。
           * ⇒ 所以这里**先照旧挡住**（持有者不掉血；返回值仍是 `'blocked'` ⇒ 大雷禁用(R23')、
           *   镜面复制等既有判定**一字不变**），同时把这一份**记进待反清单**；
           *   伤害阶段末尾由 `protoReflectAll` 统一裁决"反给谁、反多少"。
           * ⚠️ 豁免（既不挡也不计入）：地雷（`via==='mine'`）· 转移伤害（`dmg.redirected`）·
           *   **铁索连环的传导**（它在 `rawDamage` 里直接改血、根本不经过本函数 ⇒ 天然不被挡，
           *   见 `rawDamage` 的 `p.chains` 段，用户第 4 条）。 */
          protoNote(state, to, dmg.source, dmg.amt, dmg.type, via);
          ev(state, { type: 'blocked', to, by: '原型制御', amt: dmg.amt, via });
          return { result: 'blocked', by: 'proto' };
        }
      } else if (g === 'guard') {
        if (!pierce.defense) { ev(state, { type: 'blocked', to, by: '防御', amt: dmg.amt, via }); return { result: 'blocked' }; }
      } else if (g === 'reflect' || g === 'armor') {
        if (!pierce.reflect) {
          if (R.REFLECTABLE.indexOf(via) >= 0 && dmg.source != null && dmg.source !== to && !dmg.reflected) {
            ev(state, { type: 'reflect', to, from: dmg.source, amt: dmg.amt, via, by: g });
            deliverDamage(state, Object.assign({}, dmg, { source: to, reflected: true, noMine: true }), dmg.source, { reason: ctx.reason });
            return { result: 'reflected' };
          }
          ev(state, { type: 'blocked', to, by: g === 'armor' ? '藤甲' : '反弹', amt: dmg.amt, via });
          return { result: 'blocked' };
        }
      } else if (g === 'bagua') {
        if (judge(state)) { ev(state, { type: 'blocked', to, by: '八卦阵', amt: dmg.amt, via, judge: true }); return { result: 'blocked' }; }
      } else if (g === 'jinshield') {
        if (!pierce.defense) {
          ev(state, { type: 'blocked', to, by: '金刚盾', amt: dmg.amt, via });
          return { result: 'blocked' };
        }
      }
    }
    // 自身架势被穿透或八卦判定失败时，外挂的全息屏障（原型制御）仍兜底生效
    if (!dmg.bypassGuards && via !== 'mine' && !dmg.redirected && !dmg.protoReflect && (!guard || guard.kind !== 'proto') && holoShieldFrom(state, to) != null) {
      protoNote(state, to, dmg.source, dmg.amt, dmg.type, via);
      ev(state, { type: 'blocked', to, by: '原型制御', amt: dmg.amt, via });
      return { result: 'blocked', by: 'proto' };
    }
    // 无极变速次轮八卦是独立层：本回合的新防御技能不使旧技能失效。
    // 主层被穿透/判定失败、且全息未兜底时，仍给 baguaExtra 一次判定。
    if (!dmg.bypassGuards && via !== 'mine' && !dmg.redirected
        && state.p[to].baguaExtra && !(guard && guard.extra) && judge(state)) {
      ev(state, { type: 'blocked', to, by: '八卦阵', amt: dmg.amt, via, judge: true });
      return { result: 'blocked' };
    }

    // ---- 落点 ----
    // R47/N18：吸血鬼光伤 +1 与藤甲火伤 +1 统一在 rawDamage 处理
    const prevDamaged = state.events.length;
    const amt = dmg.amt;
    rawDamage(state, to, dmg.amt, ctx.reason || via || '', via, { fromChain: dmg.fromChain, type: dmg.type, source: (dmg.source != null ? dmg.source : null) });
    const hasShares = !!(dmg.sourceShares && dmg.sourceShares.length);
    if (hasShares) {
      for (let ei = prevDamaged; ei < state.events.length; ei++) {
        if (state.events[ei] && state.events[ei].type === 'damage') state.events[ei].sourceShares = dmg.sourceShares.slice();
      }
    }
    // 地雷联动（直接攻击动作伤害落地才触发；反弹/转移/天火等不触发）
    const hasSrc = (dmg.source != null && dmg.source !== to) || (hasShares && dmg.sourceShares.some(function (s) { return s !== to; }));
    if (!dmg.noMine && !dmg.fromChain && !dmg.reflected && hasSrc) {
      if (via !== SK.SNIPE && MINE_TRIGGER.indexOf(via) >= 0 && target.mineArmed) {
        state.p[to]._minePending = true;   // N20: defer; resolved after all damage, direct-first
        state.p[to]._mineLocked = { transferable: target.mineRound !== state.round };
      }
    }
    return { result: 'land', amt };
  }

  function effectiveAction(state, pid) {
    const a = actionOf(state, pid);
    if (!a) return null;
    if (a.key !== SK.MIRROR) {
      return { pid, key: a.key, target: targetOf(state, pid), target2: a.target2, opt: a.opt, phase: a.phase, isMirror: false, act: a };
    }
    const mr = state._mirrorResolved && state._mirrorResolved[pid];
    if (!mr || !mr.key) return null;
    return { pid, key: mr.key, target: mr.target, target2: null, opt: a.opt, phase: mr.phase, isMirror: true, from: mr.t1, act: a, baseAct: mr.baseAct };
  }

  /* 攻击相抵/阻止（优先级原则 R3）：同优先级攻击抵消，高优先级攻击阻止低优先级攻击 */
  function clashPass(state) {
    /* N2 修正：快照结算，避免“先判定的对子把后判定的行动作废”带来的顺序依赖；支持双枪双目标按枪管独立交锋 */
    const snapK = [], snapT = [], snapT2 = [];
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      snapK[i] = ea ? ea.key : null;
      snapT[i] = ea ? ea.target : null;
      snapT2[i] = (ea && !ea.isMirror && ea.key === SK.DUAL_GUN && ea.target2 != null && ea.target2 !== ea.target && ea.target2 !== i && isAliveInRound(state, ea.target2))
        ? ea.target2 : null;
    }
    const atkIdx = [];
    for (const i of turnOrder(state)) {
      if (snapK[i] && R.ATK_EFFECT.indexOf(snapK[i]) >= 0) atkIdx.push(i);
    }
    if (atkIdx.length < 2) return;
    const pending = [];
    const dgVoid = {};
    const markClashLoss = function (pid, barrel, reason) {
      if (snapT2[pid] != null) {
        dgVoid[pid] = dgVoid[pid] || {};
        if (!dgVoid[pid][barrel]) dgVoid[pid][barrel] = reason;
      } else {
        pending.push([pid, reason]);
      }
    };
    // N 人：两两结算（同优先级相抵、高优先级阻止低优先级）
    for (let x = 0; x < atkIdx.length; x++) {
      for (let y = x + 1; y < atkIdx.length; y++) {
        const ia = atkIdx[x], ib = atkIdx[y];
        const a = snapK[ia], b = snapK[ib];
        if (!a || !b) continue;
        if (a === SK.DRAIN && b === SK.DRAIN) continue; // 互勾触发铁索，不抵消
        // N4：**只有互为目标**的攻击才会交锋（2 人时天然成立）。
        const bA = snapT[ia] === ib ? 1 : (snapT2[ia] === ib ? 2 : 0);
        const bB = snapT[ib] === ia ? 1 : (snapT2[ib] === ia ? 2 : 0);
        if (!bA || !bB) continue;
        const pa = skillPri(a), pb = skillPri(b);
        if (pa === pb) {
          ev(state, { type: 'cancel', pids: [ia, ib], round: state.round });
          markClashLoss(ia, bA, '相抵');
          markClashLoss(ib, bB, '相抵');
        } else if (pa > pb) {
          ev(state, { type: 'clash', winner: ia, loser: ib });
          markClashLoss(ib, bB, '被高优先级攻击阻止');
        } else {
          ev(state, { type: 'clash', winner: ib, loser: ia });
          markClashLoss(ia, bA, '被高优先级攻击阻止');
        }
      }
    }
    for (const pd of pending) if (actionOf(state, pd[0])) setVoid(state, pd[0], pd[1]);
    for (const k of Object.keys(dgVoid)) {
      const pid = Number(k), act = actionOf(state, pid), v = dgVoid[pid];
      if (!act) continue;
      if (v[1] && v[2]) setVoid(state, pid, v[1]);
      else {
        if (v[1]) act._dgVoid1 = true;
        if (v[2]) act._dgVoid2 = true;
      }
    }
  }

  /* ---------- N14 镜面反射 / N15 反复横跳 / N16 聚光炮 ---------- */
  /* 返回处于至少一个有向环上的边索引集合（边 u->v 在环上 ⇔ 从 v 可沿 edges 回到 u） */
  function cycleEdgeMask(edges) {
    const adj = {};
    for (const e of edges) (adj[e[0]] = adj[e[0]] || []).push(e[1]);
    const inCycle = {};
    for (let idx = 0; idx < edges.length; idx++) {
      const start = edges[idx][1], goal = edges[idx][0];
      const seen = {};
      const stack = [start];
      let hit = false;
      while (stack.length) {
        const u = stack.pop();
        if (u === goal) { hit = true; break; }
        if (seen[u]) continue;
        seen[u] = true;
        const nxt = adj[u] || [];
        for (const v of nxt) if (!seen[v]) stack.push(v);
      }
      if (hit) inCycle[idx] = true;
    }
    return inCycle;
  }

  /* 判断玩家是否还持有尚未过期且由自己贴出的符咒（镜面复制天火用） */
  function hasOwnLiveSticker(state, owner) {
    for (let v = 0; v < playerCount(state); v++) {
      if (v === owner) continue;
      const holder = state.p[v];
      if (!holder || !isAliveInRound(state, v)) continue;
      for (const st of holder.stickers) {
        if (st.owner === owner && st.age <= 3) return true;
      }
    }
    return false;
  }

  /* 行动最终落点目标（镜面走 t2，其余非自指技能走 oppOf） */
  function effTarget(state, ea) {
    if (!ea) return null;
    if (ea.isMirror) return ea.target;
    return oppOf(state, ea.pid);
  }

  /* 小雷统一结算（真实 pri5 与镜面复制小雷共用核心路径） */
  function runMiniTRing(state, entries) {
    const mapByCaster = {};
    for (const ent of entries) mapByCaster[ent.caster] = ent;
    const ringSeen = {};
    for (const ent of entries) {
      const start = ent.caster;
      if (ringSeen[start]) continue;
      const pos = {}, path = [];
      let cur = start, ring = null;
      while (cur != null && !ringSeen[cur] && mapByCaster[cur]) {
        if (cur in pos) { ring = path.slice(pos[cur]); break; }
        pos[cur] = path.length; path.push(cur);
        cur = mapByCaster[cur].target;
      }
      if (ring) {
        ev(state, { type: 'thunderRing', pids: ring.slice() });
        for (const r of ring) { ringSeen[r] = true; setVoid(state, r, '互雷成环'); }
      }
    }
  }
  /* N5（2026-11-23 用户裁定 B）：开链从**链头**结算，不再按当回合 turnOrder 的起点。
   *   例 A→B→C：先结 A；A 把 B 废掉 ⇒ B 的出边不再生效，C 存活。
   *   环仍由 runMiniTRing 整环作废；这里的拓扑序只安排开链，环尾按 turnOrder 兜底。 */
  function miniTChainOrder(state, entries) {
    const byCaster = new Map(entries.map((e) => [e.caster, e]));
    const indeg = new Map(entries.map((e) => [e.caster, 0]));
    const rank = new Map(turnOrder(state).map((p, i) => [p, i]));
    for (const e of entries) if (byCaster.has(e.target)) indeg.set(e.target, (indeg.get(e.target) || 0) + 1);
    const out = [];
    const used = new Set();
    const byRank = (a, b) => (rank.get(a.caster) ?? 999) - (rank.get(b.caster) ?? 999);
    while (out.length < entries.length) {
      const ready = entries.filter((e) => !used.has(e.caster) && (indeg.get(e.caster) || 0) === 0).sort(byRank);
      if (!ready.length) break;
      const e = ready[0];
      used.add(e.caster); out.push(e);
      if (byCaster.has(e.target)) indeg.set(e.target, indeg.get(e.target) - 1);
    }
    /* 剩下的全是环（runMiniTRing 已整环作废，顺序不影响结果），按 turnOrder 兜底。 */
    if (out.length < entries.length) out.push(...entries.filter((e) => !used.has(e.caster)).sort(byRank));
    return out;
  }
  function runMiniTHit(state, ent) {
    const c = ent.caster, t = ent.target;
    if (!actionOf(state, c) || t == null) return false;
    if (ent.isMirror) ev(state, { type: 'mirror', pid: c, from: ent.t1, to: t, key: SK.MINI_T });
    const ta = effectiveAction(state, t) || actionOf(state, t);
    if (state.p[t].rodGuard > 0) {
      state.p[t].rodGuard = 0; // 一次免雷后守卫结束 R31
      setVoid(state, c, '避雷针');
      ev(state, { type: 'rodBlock', pid: t, by: SK.MINI_T });
      return false;
    }
    if (ta && R.MINI_T_IMMUNE.indexOf(ta.key) >= 0) {
      ev(state, { type: 'voidImmune', pid: t, by: SK.MINI_T, key: ta.key });
      return true;
    }
    setVoid(state, t, SK.MINI_T, c);   // v1.5.37：带施法者 pid（奖励可归因）
    ev(state, { type: 'voidedBy', pid: t, by: SK.MINI_T });
    return true;
  }

  /* 大雷统一结算（真实 pri4 与镜面复制大雷共用，按入口快照消除先后顺序偏置） */
  function runBigTBatch(state, entries) {
    if (!entries.length) return;
    const snapK = [], snapRawK = [], snapT = [], snapT2 = [];
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      const a = actionOf(state, i);
      const raw = state.actions[i];
      snapK[i] = ea ? ea.key : (a ? a.key : null);
      snapRawK[i] = a ? a.key : null;
      if (raw && raw.key === SK.MIRROR && raw.outcome === 'ok') {
        /* N14：镜面有 t1（复制对象）与 t2（输出对象）两个被作用者；大雷连带必须同时看这两个，
         *   不能因镜面尚未解析就只拿 raw.t1，也不能在已解析后只拿复制后的 target（t2）。
         *   t2 只有在镜面施法尚未被作废时才算指向：施法已废 ⇒ 没有产生输出（D23 ②）。 */
        const rf = mirrorRefs(state, i, true);
        snapT[i] = rf ? rf.t1 : targetOf(state, i);
        snapT2[i] = rf ? rf.t2 : null;
        if (snapT[i] == null) snapT[i] = (ea ? ea.target : null);
      } else {
        snapT[i] = ea ? ea.target : (a ? targetOf(state, i) : null);
        snapT2[i] = ((!ea || !ea.isMirror) && snapK[i] === SK.DUAL_GUN && a && a.target2 != null && a.target2 !== snapT[i] && a.target2 !== i && isAliveInRound(state, a.target2))
          ? a.target2 : null;
      }
    }
    for (const ent of entries) {
      const c = ent.caster, t = ent.target;
      if (!snapK[c] || t == null) continue;
      if (ent.isMirror) ev(state, { type: 'mirror', pid: c, from: ent.t1, to: t, key: SK.BIG_T });
      const tIsBig = snapK[t] === SK.BIG_T;
      if (state.p[t].rodGuard > 0) {
        state.p[t].rodGuard = 0;
        setVoid(state, c, '避雷针');
        ev(state, { type: 'rodBlock', pid: t, by: SK.BIG_T });
        continue;
      }
      const ta = snapK[t] ? { key: snapK[t] } : null;
      if (!tIsBig && ta && R.GUARD_FAMILY.indexOf(ta.key) < 0 && ta.key !== SK.MINI_T) {
        setVoid(state, t, SK.BIG_T, c);
      }
      const guardKind = (guardOf(state, t) || {}).kind;
      const res = deliverDamage(state, {
        amt: 2, type: R.DMG.ELECTRIC, source: c, via: SK.BIG_T, pierce: { transfer: true }
      }, t, { reason: ent.isMirror ? '镜面反射·真正的落雷' : '真正的落雷' });
      const tTgt = snapT[t];
      const tT2Ok = !(state.actions[t] && state.actions[t].key === SK.MIRROR && state.actions[t].voided);
      for (const q of turnOrder(state)) {
        if (q === c || q === t || !isAliveInRound(state, q)) continue;
        const qa = snapK[q] ? { key: snapK[q] } : null;
        const qT2Ok = !(state.actions[q] && state.actions[q].key === SK.MIRROR && state.actions[q].voided);
        const qTargetsT = snapK[q] != null && (snapT[q] === t || (qT2Ok && snapT2[q] === t));
        const tTargetsQ = !!ta && (tTgt === q || (tT2Ok && snapT2[t] === q));
        if (!qTargetsT && !tTargetsQ) continue;
        const qUsed = snapRawK[q] || snapK[q];
        const qIsDef = !!(qa && R.GUARD_FAMILY.indexOf(qa.key) >= 0);
        if (state.p[q].rodGuard > 0) {
          state.p[q].rodGuard = 0;
          ev(state, { type: 'rodBlock', pid: q, by: SK.BIG_T });
          continue;
        }
        if (!qIsDef && qa && qa.key !== SK.MINI_T && qa.key !== SK.BIG_T) setVoid(state, q, '真正的落雷连带');
        ev(state, { type: 'bigTChain', from: c, to: q, kind: qTargetsT ? 'attack' : 'targeted' });
        const qres = deliverDamage(state, {
          amt: 2, type: R.DMG.ELECTRIC, source: c, via: SK.BIG_T, pierce: { transfer: true }
        }, q, { reason: '真正的落雷·连带' });
        if (qres.result === 'land' || qres.result === 'blocked') {
          const qGuard = (guardOf(state, q) || {}).kind;
          if (qres.result === 'land' || qGuard === 'proto' || qres.by === 'proto') bigTBan(state, q, qUsed);
        }
      }
      const banApplies = res.result === 'land' || guardKind === 'proto' || res.by === 'proto';
      if (banApplies) bigTBan(state, t, snapRawK[t] || (ta ? ta.key : null));
    }
  }

  /* 预判当前仍有效的镜面使用者中，哪些会构成 N16 聚光炮 / N15 反复横跳隐藏边（纯函数、不扣血）。
   * 供避雷针(①)/镜面小雷(②b)/镜面大雷(③b)提前跳过，避免隐藏环镜面同时执行复制与隐藏技，或被小/大雷复制吞掉 N15。 */
  function hiddenMirrorSetOf(state) {
    const out = {};
    const mirrors = [];
    for (const i of turnOrder(state)) {
      if (state._mirrorResolved && state._mirrorResolved[i]) continue;
      const a = actionOf(state, i);
      if (a && a.key === SK.MIRROR) mirrors.push(i);
    }
    if (mirrors.length < 2) return out;
    const info = {};
    for (const m of mirrors) info[m] = mirrorRefs(state, m) || { t1: null, t2: null };
    const usedEdge = {};
    for (let x = 0; x < mirrors.length; x++) {
      for (let y = x + 1; y < mirrors.length; y++) {
        const A = mirrors[x], B = mirrors[y];
        const iA = info[A], iB = info[B];
        if (!iA || !iB || iA.t1 == null || iB.t1 == null || iA.t2 == null) continue;
        if (iA.t1 === B && iB.t1 === A && iA.t2 === iB.t2) {
          usedEdge[A] = true; usedEdge[B] = true;
          out[A] = true; out[B] = true;
        }
      }
    }
    const edges = [], freeUsers = [];
    for (const m of mirrors) {
      if (usedEdge[m]) continue;
      const it = info[m];
      if (it && it.t1 != null && it.t2 != null) { edges.push([it.t1, it.t2]); freeUsers.push(m); }
    }
    if (edges.length >= 2) {
      const mask = cycleEdgeMask(edges);
      for (let idx = 0; idx < freeUsers.length; idx++) if (mask[idx]) out[freeUsers[idx]] = true;
    }
    return out;
  }

  /* 隐藏镜面交互（N16 聚光炮 / N15 反复横跳），返回消耗于隐藏技的镜面集合 */
  function collectHiddenMirrors(state) {
    const usedByHidden = {};
    const mirrors = [];
    for (const i of turnOrder(state)) {
      if (state._mirrorResolved && state._mirrorResolved[i]) continue;
      const a = actionOf(state, i);
      if (a && a.key === SK.MIRROR) mirrors.push(i);
    }
    if (!mirrors.length) return usedByHidden;
    const info = {};
    for (const m of mirrors) {
      const rf = mirrorRefs(state, m);
      info[m] = rf || { t1: null, t2: null };
      if (!rf || rf.t1 == null || rf.t2 == null) setVoid(state, m, '镜面反射无目标');
    }
    // ---- N16 聚光炮 ----
    const usedEdge = {};
    for (let x = 0; x < mirrors.length; x++) {
      for (let y = x + 1; y < mirrors.length; y++) {
        const A = mirrors[x], B = mirrors[y];
        if ((state._mirrorResolved && (state._mirrorResolved[A] || state._mirrorResolved[B]))) continue;
        const iA = info[A], iB = info[B];
        if (!iA || !iB || iA.t1 == null || iB.t1 == null || iA.t2 == null) continue;
        if (iA.t1 === B && iB.t1 === A && iA.t2 === iB.t2) {
          ev(state, { type: 'hidden', name: '聚光炮', pid: A, to: iA.t2 });
          rawDamage(state, iA.t2, 1, '聚光炮', 'focusCannon', { type: R.DMG.FIRELIGHT, sourceShares: [A, B] });
          usedEdge[A] = true; usedEdge[B] = true;
          usedByHidden[A] = true; usedByHidden[B] = true;
        }
      }
    }
    // ---- N15 反复横跳 ----
    const edges = [];
    const freeUsers = [];
    for (const m of mirrors) {
      if (usedEdge[m]) continue;
      const it = info[m];
      if (it && it.t1 != null && it.t2 != null) { edges.push([it.t1, it.t2]); freeUsers.push(m); }
    }
    if (edges.length >= 2) {
      const mask = cycleEdgeMask(edges);
      const cycleUsers = [];
      for (let idx = 0; idx < freeUsers.length; idx++) if (mask[idx]) cycleUsers.push(freeUsers[idx]);
      if (cycleUsers.length) {
        ev(state, { type: 'hidden', name: '反复横跳', pids: cycleUsers.slice() });
        for (const u of cycleUsers) {
          rawDamage(state, u, 1, '反复横跳', 'hop', { type: R.DMG.FIRELIGHT });
          usedByHidden[u] = true;
        }
      }
    }
    return usedByHidden;
  }

  /* 给防御架势施加镜面/真实藤甲的火弱（同时记录回滚快照，被激光眼作废可撤回） */
  function applyArmorFireWeak(state, act, t) {
    const you = state.p[t];
    if (!you) return;
    const bases = state._fireWeakBase || (state._fireWeakBase = {});
    const base = bases[t] || (bases[t] = { pid: t, now: !!you.fireWeakNow, next: !!you.fireWeakNext });
    act.fireWeakPrev = base;
    you.fireWeakNext = true; you.fireWeakNow = true;
  }

  /* ---------- 回合中结算 ---------- */
  function resolveActions(state) {
    state._roundTaunts = [];
    state._roundAlive = [];
    for (let i = 0; i < playerCount(state); i++) {
      const p = state.p[i], a = state.actions[i];
      state._roundAlive[i] = !!(p && (p.hp > 0 || (a && (a.outcome === 'ok' || a._aliveAtPick))));
    }
    state._mirrorResolved = {};
    state._mirrorHidden = {};
    state._fireWeakBase = {};

    // ====== ① 避雷针 R31（当回合多避雷针均分能量回馈，防浮点取两位小数） ======
    const rodHidden = hiddenMirrorSetOf(state);
    const rodUsers = [];
    state._rodModeA = [];
    state._rodModeB = [];
    for (const i of turnOrder(state)) {
      const a = actionOf(state, i);
      if (a && a.key === SK.ROD) rodUsers.push(i);
      else if (a && a.key === SK.MIRROR && !rodHidden[i]) {
        const ch = resolveMirrorChain(state, i, rodHidden);
        if (ch && ch.action && ch.action.key === SK.ROD) {
          state._mirrorResolved[i] = { key: SK.ROD, target: ch.t2, t1: ch.t1, baseAct: ch.action, phase: ch.action.phase };
          rodUsers.push(i);
        }
      }
    }
    if (rodUsers.length) {
      const lightning = [];
      for (const i of turnOrder(state)) {
        const a = actionOf(state, i);
        if (!a) continue;
        if (R.LIGHTNING.indexOf(a.key) >= 0) lightning.push({ pid: i, key: a.key });
        else if (a.key === SK.MIRROR && !rodHidden[i]) {
          const ch = resolveMirrorChain(state, i, rodHidden);
          if (ch && !ch.cycleInvalid && ch.action && R.LIGHTNING.indexOf(ch.action.key) >= 0) {
            lightning.push({ pid: i, key: SK.MIRROR });
          }
        }
      }
      if (lightning.length) {
        state._rodModeA = rodUsers.slice();
        ev(state, { type: 'rod', pids: rodUsers, mode: 'A', voided: lightning.map(function (x) { return x.pid; }) });
        let totalCost = 0;
        for (const l of lightning) {
          setVoid(state, l.pid, '避雷针');
          rawDamage(state, l.pid, 1, '避雷针反噬', 'rod', rodUsers.length === 1
            ? { type: R.DMG.ELECTRIC, noMine: true, attributedTo: rodUsers[0] }
            : { type: R.DMG.ELECTRIC, noMine: true, sourceShares: rodUsers.slice() });
          totalCost += (R.byKey[l.key].cost || 0);
        }
        const share = round2(totalCost / rodUsers.length);
        if (share > 0) for (const r of rodUsers) state.p[r].ep = round2(state.p[r].ep + share);
      } else {
        state._rodModeB = rodUsers.slice();
        ev(state, { type: 'rod', pids: rodUsers, mode: 'B' });
        for (const r of rodUsers) state.p[r].rodGuard = 4; // 命中回合 endTurn 会递减，基4=窗口3回合
      }
    }

    // ====== ②a 真实小雷 pri5 R27 ======
    const miniEntries = [];
    for (const i of turnOrder(state)) {
      const a = actionOf(state, i);
      if (a && a.key === SK.MINI_T) miniEntries.push({ caster: i, target: targetOf(state, i), isMirror: false });
    }
    runMiniTRing(state, miniEntries);
    for (const ent of miniTChainOrder(state, miniEntries)) runMiniTHit(state, ent);

    // ====== ②b 镜面复制小雷 pri5（若自身未被真实小雷作废且不属 N15/N16 隐藏边，来源被作废不影响复制） ======
    const miniHidden = hiddenMirrorSetOf(state);
    const mirMiniEntries = [];
    for (const m of turnOrder(state)) {
      const a = actionOf(state, m);
      if (!a || a.key !== SK.MIRROR || miniHidden[m]) continue;
      const ch = resolveMirrorChain(state, m, miniHidden);
      if (!ch || !ch.action || ch.action.key !== SK.MINI_T) continue;
      state._mirrorResolved[m] = { key: SK.MINI_T, target: ch.t2, t1: ch.t1, baseAct: ch.action, phase: ch.action.phase };
      mirMiniEntries.push({ caster: m, target: ch.t2, t1: ch.t1, isMirror: true });
    }
    if (mirMiniEntries.length) {
      runMiniTRing(state, mirMiniEntries);
      for (const ent of miniTChainOrder(state, mirMiniEntries)) runMiniTHit(state, ent);
    }

    // ====== ②c N17 合二为一（统计真实与镜面小雷的全部有效命中目标） ======
    const miniByTarget = {};
    for (const ent of miniEntries.concat(mirMiniEntries)) {
      if (!actionOf(state, ent.caster) || ent.target == null) continue;
      (miniByTarget[ent.target] = miniByTarget[ent.target] || []).push(ent.caster);
    }
    for (const tk in miniByTarget) {
      if (miniByTarget[tk].length >= 2) {
        ev(state, { type: 'hidden', name: '合二为一', pids: miniByTarget[tk].slice(), to: +tk });
        rawDamage(state, +tk, 1, '合二为一', 'unite', { type: R.DMG.ELECTRIC, sourceShares: miniByTarget[tk].slice() });
      }
    }

    // ====== ③a 真实大雷 pri4 R28/R29 ======
    const bigEntries = [];
    for (const i of turnOrder(state)) {
      const a = actionOf(state, i);
      if (a && a.key === SK.BIG_T) bigEntries.push({ caster: i, target: targetOf(state, i), isMirror: false });
    }
    runBigTBatch(state, bigEntries);

    // ====== ③b 镜面复制大雷 pri4（若自身未被前面小雷/大雷作废且不属 N15/N16 隐藏边，来源被作废不影响复制） ======
    const bigHidden = hiddenMirrorSetOf(state);
    const mirBigEntries = [];
    for (const m of turnOrder(state)) {
      const a = actionOf(state, m);
      if (!a || a.key !== SK.MIRROR || state._mirrorResolved[m] || bigHidden[m]) continue;
      const ch = resolveMirrorChain(state, m, bigHidden);
      if (!ch || !ch.action || ch.action.key !== SK.BIG_T) continue;
      state._mirrorResolved[m] = { key: SK.BIG_T, target: ch.t2, t1: ch.t1, baseAct: ch.action, phase: ch.action.phase };
      mirBigEntries.push({ caster: m, target: ch.t2, t1: ch.t1, isMirror: true });
    }
    runBigTBatch(state, mirBigEntries);

    // ====== ④a 镜面链与隐藏镜面（N14/N15/N16）+ 过载炮反制（N20）+ 攻击相抵（clashPass） ======
    const usedByHidden = collectHiddenMirrors(state);
    state._mirrorHidden = usedByHidden;
    for (const m of turnOrder(state)) {
      const a = actionOf(state, m);
      if (!a || a.key !== SK.MIRROR) continue;
      if (state._mirrorResolved[m] || usedByHidden[m]) continue;
      const rf = mirrorRefs(state, m);
      const ch = resolveMirrorChain(state, m, usedByHidden);
      if (!ch || ch.cycleInvalid || !ch.action) {
        ev(state, { type: 'mirrorNoEffect', pid: m, from: rf ? rf.t1 : null, cycle: !!(ch && ch.cycleInvalid) });
        continue;
      }
      if (ch.action.key === SK.FIRESTORM && !hasOwnLiveSticker(state, m)) {
        ev(state, { type: 'mirrorNoEffect', pid: m, from: ch.t1, key: SK.FIRESTORM });
        continue;
      }
      state._mirrorResolved[m] = {
        key: ch.action.key, target: ch.t2, t1: ch.t1, baseAct: ch.action, phase: ch.action.phase
      };
    }

    // N20 过载炮反制（必须在 clashPass 之前；按入口快照消除座位顺序偏置；含镜面复制出的过载炮与攻击反制）
    const cannonSnap = [];
    for (const i of turnOrder(state)) cannonSnap[i] = effectiveAction(state, i);
    const cannonCountered = [];
    for (const i of turnOrder(state)) {
      const ea = cannonSnap[i];
      if (!ea || ea.key !== SK.CANNON) continue;
      const t = ea.target;
      if (t == null) continue;
      const eb = cannonSnap[t];
      if (eb && R.ATK_EFFECT.indexOf(eb.key) >= 0 && (eb.target === i || (!eb.isMirror && eb.key === SK.DUAL_GUN && eb.target2 === i))) {
        cannonCountered.push({ pid: i, by: t, key: eb.key });
      }
    }
    for (const cc of cannonCountered) {
      setVoid(state, cc.pid, '过载炮被攻击抵消', cc.by);
      ev(state, { type: 'cannonCountered', pid: cc.pid, by: cc.by, key: cc.key });
    }

    clashPass(state);

    // ====== ④b pri3 声明前哨：防御架势 / 避雷针窗口 / 埋雷武装 / 转移声明 ======
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      if (!ea) continue;
      const me = state.p[i];
      if (!ea.isMirror) {
        switch (ea.key) {
          case SK.SHIFT:
            ea.act.guardNextPrev = me.guardNext;
            me.guardNext = true;
            /* fallthrough */
          case SK.GUARD: case SK.REFLECT: case SK.BAGUA:
          case SK.JINSHIELD: case SK.ARMOR: case SK.PROTO: {
            if (ea.key === SK.ARMOR) {
              const t = oppOf(state, i);
              if (t != null) applyArmorFireWeak(state, ea.act, t);
            }
            ev(state, { type: 'guardSet', pid: i, key: ea.key });
            break;
          }
          case SK.HOLO: {
            const t = oppOf(state, i);
            if (t != null) ev(state, { type: 'holoSet', pid: i, target: t });
            break;
          }
          case SK.MINE: armMine(state, me, i); break;
          default: break;
        }
      } else {
        if (copiedGuardKind(ea.key)) {
          me.copiedGuard = ea.key;
          if (ea.key === SK.SHIFT) { ea.act.guardNextPrev = me.guardNext; me.guardNext = true; }
          if (ea.key === SK.ARMOR && ea.target != null) applyArmorFireWeak(state, ea.act, ea.target);
          ev(state, { type: 'mirrorCopySelf', pid: i, from: ea.from, to: ea.target, key: ea.key });
          ev(state, { type: 'guardSet', pid: i, key: ea.key, copied: true, early: true });
        } else if (ea.key === SK.MINE) {
          ev(state, { type: 'mirrorCopySelf', pid: i, from: ea.from, to: ea.target, key: SK.MINE });
          armMine(state, me, i);
        } else if (ea.key === SK.ROD) {
          ev(state, { type: 'mirrorCopySelf', pid: i, from: ea.from, to: ea.target, key: SK.ROD });
          const handledRod = (state._rodModeA && state._rodModeA.indexOf(i) >= 0) || (state._rodModeB && state._rodModeB.indexOf(i) >= 0);
          if (!handledRod) {
            me.rodGuard = 4;
            ev(state, { type: 'rod', pids: [i], mode: 'B' });
          }
        } else if (ea.key === SK.TRANSFER) {
          me._copiedTransfer = ea.target;
          ev(state, { type: 'mirror', pid: i, from: ea.from, to: ea.target, key: SK.TRANSFER });
        } else if (ea.key === SK.HOLO) {
          ev(state, { type: 'mirror', pid: i, from: ea.from, to: ea.target, key: SK.HOLO });
          if (ea.target != null) ev(state, { type: 'holoSet', pid: i, target: ea.target, copied: true });
        }
      }
    }

    // ====== ④c pri3 回能与激光眼破防/破全息/破转移（全部在 pri3 伤害之前完成，消除座位顺序依赖） ======
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      if (!ea || !R.byKey[ea.key] || R.byKey[ea.key].cat !== R.CAT.ENERGY) continue;
      const me = state.p[i];
      if (ea.isMirror) ev(state, { type: 'mirrorCopySelf', pid: i, from: ea.from, to: ea.target, key: ea.key });
      if (ea.key === SK.JI) {
        me.ep = round2(me.ep + 1);
        ev(state, { type: 'ep', pid: i, delta: 1 });
      } else if (ea.key === SK.CHARGE) {
        const rawKind = ea.opt && ea.opt.bead;
        const kind = (rawKind === 'boom') ? 'boom' : 'elec';
        me[kind] = 1; me.beadNew = kind;
        ev(state, { type: 'bead', pid: i, kind, delta: 1 });
      } else if (ea.key === SK.RING) {
        if (ea.isMirror) me.ringStreak += 1;
        const g = me.ringStreak >= 3 ? 3 : me.ringStreak;
        me.ep = round2(me.ep + g);
        ev(state, { type: 'ep', pid: i, delta: g });
      }
    }

    // 激光眼破防快照：同目标多发同时结算；合计破 min(发数,层数) 层，余下每发打 1 点光伤；破层协助与余伤均分给全体施放者
    const laserConsumed = {};
    const laserMultiHits = [];
    const laserByTgt = {};
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      if (!ea || ea.key !== SK.LASER_EYE) continue;
      const t = effTarget(state, ea);
      if (t == null) continue;
      if (!laserByTgt[t]) laserByTgt[t] = [];
      laserByTgt[t].push({ pid: i, srcMirror: ea.isMirror, from: ea.from, to: t });
    }
    for (let t = 0; t < playerCount(state); t++) {
      const cs0 = laserByTgt[t];
      if (!cs0 || !cs0.length) continue;
      const tb = effectiveAction(state, t);
      const hfs = holoShieldsFrom(state, t);
      /* 2026-12-13（用户裁定）：**一发激光眼只破一层**，不再“一发破全部”。
       *   层级顺序按“最外层先破”：全息屏障（按施放者顺序）→ 目标自身架势/转移 → 次轮八卦。
       *   例：目标有自盾 + 队友全息 ⇒ 1 发只破全息、自盾仍在；2 发才两层全破且都无光伤；
       *   3 发才有 1 点光伤。旧实现 `hits = pids.length - 1` 与层数无关（2 发就会多打 1 伤）。
       *   HOLO 施放者自己不再被算成“自身架势”（激光打施放者不会拆掉他套给别人的盾）。 */
      const hasGuardDef = !!(tb && (tb.key === SK.TRANSFER || guardKindOfKey(tb.key) != null || (tb.isMirror && copiedGuardKind(tb.key))));
      const hasBaguaExtra = !!(state.p[t] && state.p[t].baguaExtra);
      const layers = [];
      for (const hf of hfs) layers.push({ kind: 'holo', pid: hf });
      if (hasGuardDef) layers.push({ kind: 'guard' });
      if (hasBaguaExtra) layers.push({ kind: 'bagua' });
      /* 同回合的多发激光眼同时结算：每发都参与全部破层/余伤，事件归因等分给全体施放者。
       * pid 排序只用于生成稳定的名单，不决定谁先破层或谁拿归因。 */
      const allPids = cs0.map(function (c) { return c.pid; }).sort(function (a, b) { return a - b; });
      const byField = allPids.length === 1 ? { byPid: allPids[0] } : { byPids: allPids.slice() };
      for (const c of cs0) {
        laserConsumed[c.pid] = true;
        if (c.srcMirror) ev(state, { type: 'mirror', pid: c.pid, from: c.from, to: c.to, key: SK.LASER_EYE });
      }
      const broken = Math.min(allPids.length, layers.length);
      for (let k = 0; k < broken; k++) {
        const layer = layers[k];
        if (layer.kind === 'holo') setVoid(state, layer.pid, SK.LASER_EYE, allPids);
        else if (layer.kind === 'guard') setVoid(state, t, SK.LASER_EYE, allPids);
        else {
          state.p[t].baguaExtra = false;
          ev(state, Object.assign({ type: 'voided', pid: t, by: SK.LASER_EYE, voids: SK.SHIFT }, byField));
        }
      }
      if (allPids.length > broken) {
        laserMultiHits.push({ to: t, hits: allPids.length - broken, pids: allPids.slice() });
      }
    }

    // ====== ④d pri3 攻击 / 特殊动作（真实与镜面统一执行） ======
    for (const hm of laserMultiHits) {
      for (let hi = 0; hi < hm.hits; hi++) {
        deliverDamage(state, { amt: 1, type: R.DMG.LIGHT, source: null, sourceShares: hm.pids.slice(), via: SK.LASER_EYE }, hm.to, { reason: '激光眼' });
      }
    }
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      if (!ea || skillPri(ea.key) !== 3) continue;
      if (ea.key === SK.LASER_EYE && laserConsumed[i]) continue;
      if (R.byKey[ea.key] && (R.byKey[ea.key].cat === R.CAT.ENERGY || (R.byKey[ea.key].cat === R.CAT.DEFENSE && ea.key !== SK.JINSHIELD))) continue;
      if (ea.key === SK.HOLO || ea.key === SK.MINE || ea.key === SK.ROD) continue;
      const t = effTarget(state, ea);
      if (t == null && ea.key !== SK.FIRESTORM) continue;
      const me = state.p[i], you = t != null ? state.p[t] : null;
      if (ea.isMirror && ea.key !== SK.JINSHIELD) ev(state, { type: 'mirror', pid: i, from: ea.from, to: t, key: ea.key });
      const rsnPfx = ea.isMirror ? '镜面反射·' : '';

      switch (ea.key) {
        case SK.JINSHIELD: {
          if (t != null && t !== i && isAliveInRound(state, t) && judge(state)) {
            deliverDamage(state, { amt: 1, type: R.DMG.NORMAL, source: i, via: SK.JINSHIELD }, t, { reason: rsnPfx + '金刚盾判定' });
          }
          break;
        }
        case SK.DRAIN: {
          const res = deliverDamage(state, { amt: 1, type: R.DMG.NORMAL, source: i, via: SK.DRAIN }, t, { reason: rsnPfx + '摄魂指法' });
          if (res.result === 'land') {
            const heal = me.vampire ? 2 : 1;
            me.hp += heal; me.vampHeal += heal;
            if (!me.vampire && me.vampHeal >= 3) { me.vampire = true; ev(state, { type: 'vampire', pid: i }); }
            ev(state, { type: 'heal', pid: i, amt: heal, reason: '摄魂' });
          }
          break;
        }
        case SK.DUAL_GUN: {
          const dgDef = R.byKey[SK.DUAL_GUN];
          const dgDmg = { amt: (dgDef.dmg && dgDef.dmg.amt) || 1, type: (dgDef.dmg && dgDef.dmg.type) || R.DMG.NORMAL, source: i, via: SK.GUN, pierce: dgDef.pierce || {} };
          if (!(ea.act && ea.act._dgVoid1)) {
            deliverDamage(state, Object.assign({}, dgDmg), t, { reason: rsnPfx + '双枪射手' });
          }
          if (!ea.isMirror && !(ea.act && ea.act._dgVoid2)) {
            const t2 = (ea.target2 != null && isAliveInRound(state, ea.target2)) ? ea.target2 : null;
            if (t2 != null && t2 !== t) deliverDamage(state, Object.assign({}, dgDmg), t2, { reason: '双枪射手' });
          }
          break;
        }
        case SK.SWORD:
        case SK.TANK: {
          const def = R.byKey[ea.key];
          deliverDamage(state, { amt: def.dmg.amt, type: def.dmg.type, source: i, via: ea.key, pierce: def.pierce }, t, { reason: rsnPfx + def.name });
          break;
        }
        case SK.RAILGUN: {
          if (state.p[t] && state.p[t].rodGuard > 0) {
            state.p[t].rodGuard = 0;
            setVoid(state, i, '避雷针');
            ev(state, { type: 'rodBlock', pid: t, by: SK.RAILGUN });
            break;
          }
          deliverDamage(state, { amt: 2, type: R.DMG.ELECTRIC, source: i, via: SK.RAILGUN, pierce: R.byKey[SK.RAILGUN].pierce }, t, { reason: rsnPfx + '电磁炮' });
          break;
        }
        case SK.CANNON: {
          const phase = ea.phase || 1;
          const res = deliverDamage(state, { amt: 1, type: R.DMG.NORMAL, source: i, via: SK.CANNON, pierce: { defense: true, reflect: true } }, t, { reason: rsnPfx + '过载炮(第' + phase + '次)' });
          if (phase >= 3 && res.result === 'land') {
            const lost = you.ep;
            you.ep = 0;
            ev(state, { type: 'ep', pid: t, delta: -lost, reason: '过载炮', byPid: i });
          }
          break;
        }
        case SK.CURSE: {
          const g = guardOf(state, t);
          const blockKinds = ['guard', 'reflect', 'proto', 'jinshield', 'armor', 'bagua'];
          if (g && blockKinds.indexOf(g.kind) >= 0) {
            ev(state, { type: 'curseBlock', pid: t, by: g.kind });
          } else {
            you.stickers.push({ owner: i, age: 0 });
            ev(state, { type: 'curse', pid: t, owner: i });
          }
          break;
        }
        case SK.FIRESTORM: {
          let n = 0;
          for (const v of turnOrder(state)) {
            if (v === i) continue;
            const holder = state.p[v];
            if (!holder || !isAliveInRound(state, v)) continue;
            for (const st of holder.stickers.slice()) {
              if (st.owner === i && st.age <= 3) {
                n++;
                extraHitWithTransfer(state, v, 1, '天火', 'firestorm', { type: R.DMG.FIRE, respectProto: true, from: i });
              }
            }
          }
          ev(state, { type: 'firestorm', pid: i, n });
          break;
        }
        case SK.TAUNT: {
          you.tauntPending = true;
          if (you.tauntByPending.indexOf(i) < 0) you.tauntByPending.push(i);
          (state._roundTaunts = state._roundTaunts || []).push({ caster: i, target: t });
          ev(state, { type: 'taunt', pid: i, target: t });
          break;
        }
        default: break;
      }
    }

    // 互勾 → 铁索连环（含镜面复制出的摄魂互勾）
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      if (!ea || ea.key !== SK.DRAIN) continue;
      const t = effTarget(state, ea);
      if (t == null) continue;
      const eb = effectiveAction(state, t);
      if (eb && eb.key === SK.DRAIN && effTarget(state, eb) === i) {
        state.p[i].chains = state.p[i].chains || [];
        state.p[t].chains = state.p[t].chains || [];
        if (state.p[i].chains.indexOf(t) < 0) state.p[i].chains.push(t);
        if (state.p[t].chains.indexOf(i) < 0) state.p[t].chains.push(i);
        if (i < t) ev(state, { type: 'hidden', name: '铁索连环' });
      }
    }

    // ====== ⑤ 枪 pri2（真实与镜面复制出的枪一起打出） ======
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      if (!ea || ea.key !== SK.GUN) continue;
      const tg = ea.isMirror ? ea.target : targetOf(state, i);
      if (tg != null) {
        if (ea.isMirror) ev(state, { type: 'mirror', pid: i, from: ea.from, to: tg, key: SK.GUN });
        deliverDamage(state, { amt: 1, type: R.DMG.NORMAL, source: i, via: SK.GUN }, tg, { reason: ea.isMirror ? '镜面反射·枪' : '枪' });
      }
    }

    // ====== ⑥a 狙击 pri1（真实与镜面复制皆按狙击时机干扰/爆头） ======
    const eaTargetsWho = function (st, ea, who) {
      if (!ea) return false;
      if (ea.key === SK.JINSHIELD) {
        if (ea.act && ea.act.voided) return false;
        return (ea.isMirror ? ea.target : targetOf(st, ea.pid)) === who;
      }
      if (R.ATK_EFFECT.indexOf(ea.key) < 0) return false;
      if (ea.isMirror) return ea.target === who;
      if (!(ea.act && ea.act._dgVoid1) && targetOf(st, ea.pid) === who) return true;
      if (ea.key === SK.DUAL_GUN && !(ea.act && ea.act._dgVoid2) && ea.target2 === who && who !== ea.pid && isAliveInRound(st, who)) return true;
      return false;
    };
    const aimedAt = function (st, who) {
      for (const j of turnOrder(st)) {
        if (j === who) continue;
        const ja = effectiveAction(st, j);
        if (eaTargetsWho(st, ja, who)) return j;
      }
      return null;
    };
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      if (!ea || ea.key !== SK.SNIPE) continue;
      const t = ea.isMirror ? ea.target : targetOf(state, i);
      if (t == null) continue;
      if (aimedAt(state, i) != null) { setVoid(state, i, '狙击被干扰'); continue; }
      if (ea.isMirror) ev(state, { type: 'mirror', pid: i, from: ea.from, to: t, key: SK.SNIPE });
      const res = deliverDamage(state, {
        amt: 1, type: R.DMG.NORMAL, source: i, via: SK.SNIPE, pierce: R.byKey[SK.SNIPE].pierce
      }, t, { reason: ea.isMirror ? '镜面反射·狙击枪' : '狙击枪' });
      if (res.result === 'land') {
        const ta = effectiveAction(state, t);
        const affect = !!ta && ((ta.key === SK.TRANSFER && (ta.isMirror ? ta.target : targetOf(state, t)) === i) || eaTargetsWho(state, ta, i));
        if (!affect && judge3(state)) {
          extraHitWithTransfer(state, t, 1, '爆头', 'headshot', { from: i });
          ev(state, { type: 'headshot', pid: i, to: t });
        }
      }
    }

    // ====== ⑥b 净化 pri1（天火先于净化出伤；被 pri3/pri2 直接触发的地雷不受净化撤回，其余未引爆地雷与持续状态一并清除，符咒回血可救命） ======
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      if (!ea || ea.key !== SK.PURIFY) continue;
      if (ea.isMirror) ev(state, { type: 'mirrorCopySelf', pid: i, from: ea.from, to: ea.target, key: SK.PURIFY });
      purgeSelf(state, state.p[i], i);
    }

    // ====== ⑦ 地雷引爆与原型制御结算 pri0 ======
    mineResolveAll(state);
    protoReflectAll(state);
    state._tauntAlive = state._roundAlive ? state._roundAlive.slice() : null;
    state._roundAlive = null;
    state._mirrorHidden = null;
  }

  /* ---------- 回合结束 ---------- */
  function endTurn(state) {
    const acts = state.actions;
    // 连击计数
    for (let i = 0; i < playerCount(state); i++) {
      const p = state.p[i];
      const a = acts[i];
      /* v1.5.105（用户实盘 bug，`results/epirus-battle-26回合.txt:52-64`）：**被无效化的聚能环不算"续"**。
       * 病：`state.js:191` 是"**出招即计次**"（`p.ringStreak++`），而这里原先只看 `outcome === 'ok'`；
       * `setVoid`（本文件 :22-29）**只置 `voided`、不动 `outcome`** ⇒ 被小雷废掉的那次环
       * 既没复位、又已经进过位 ⇒ **打断方每回合花 2 ジ，反把受害方的连击推到 +3 档**
       * （而且第 2 次起环费为 0）⇒ 现行规则下"打断环"对打断者是严格亏损动作。
       * 修：与 `actionOf`（:15-18）**同口径**加 `!a.voided`。
       * ⚠️ 注意区别：**过载炮**有明文 R43"被无效化仍计入次数"（`state.js:190` 的 `p.cannonCount++`，用户裁定）⇒ 那条**不动**；
       * 聚能环**没有**对应明文，按原版"连续使用"的语义，被废的那次不该算"用成了"。 */
      const ringEa = effectiveAction(state, i);
      const ringEffK = ringEa ? ringEa.key : (a ? a.key : null);
      if (!(a && a.outcome === 'ok' && !a.voided && ringEffK === SK.RING)) p.ringStreak = 0;
      /* v1.5.129（**R61**，用户裁定：与 R10 同族）：**被无效化的一手不算"最后用过的招"**。
       * 病（第三方复核 `docs/REVIEW-QODER-2026-09-19.md` §2-1）：`setVoid`（本文件 :22-29）只置
       * `voided`、**不动** `outcome` ⇒ 这一行原来看不出差别，于是"被雷击之枪废掉的那一手"照样写进
       * `lastSkill`，喂给两个真实下游：
       *   ① **R32 激光眼连续使用**（`state.js:118-123` 读 `p.lastSkill === SK.LASER_EYE` ⇒ 只收 2 ジ、
       *      且不再需要爆破珠）—— 等于"**被打断反而白送一次连用**"；
       *   ② 特征块（`policy.js:209-212` / `:259-260` 的 `idxOf/catOf/priOf(me.lastSkill)` 与
       *      "本回合出过招"那一位）—— 会读到一手**根本没发生**的动作。
       * 这与 R10 那条（被无效化的**聚能环不续计**，D91 只钉了环那一半）是同一个病的另一半。
       * 修：与 `actionOf`（本文件 :15-18）**同口径**加 `!a.voided`。
       * ⚠️ 边界：**过载炮**有明文 R43"被无效化**仍**计入次数"（`state.js:190`，用户裁定）⇒ 那条**不动**；
       *    失败/买不起的一手本来就带 `outcome!=='ok'`（`state.js:156` 的 `fail()`）⇒ 行为不变。 */
      p.lastSkill = (a && a.outcome === 'ok' && !a.voided) ? a.key : null;
      p.lastEffSkill = (a && a.outcome === 'ok' && !a.voided && ringEa) ? ringEa.key : null;
      /* v1.5.109（R59，用户裁定）：地雷计时 —— 回合末递减，减到 0 就卸下。
       * 语义：埋下的那一回合记 3，回合末 → 2（仍在，本回合有效）；后两回合末 → 1 → 0（卸下）
       * ⇒ **武装覆盖"当前回合 + 其后两个回合"共 3 个回合**，第三回合结束后失效。 */
      if (p.mineTurns > 0) {
        p.mineTurns -= 1;
        if (p.mineTurns <= 0) { p.mineTurns = 0; p.mineArmed = false; ev(state, { type: 'mineExpire', pid: i }); }
      }
    }
    // 蓄能珠时效 R9'：只供下一回合——回合结束时，非"本回合新蓄"的珠一律清空
    for (let i = 0; i < playerCount(state); i++) {
      const p = state.p[i];
      const keep = p.beadNew || null;
      const beforeE = p.elec, beforeB = p.boom;
      p.elec = keep === 'elec' ? 1 : 0;
      p.boom = keep === 'boom' ? 1 : 0;
      p.beadNew = null;
      if (beforeE !== p.elec) ev(state, { type: 'beadExpire', pid: i, kind: 'elec', n: beforeE - p.elec });
      if (beforeB !== p.boom) ev(state, { type: 'beadExpire', pid: i, kind: 'boom', n: beforeB - p.boom });
    }
    /* N25 终局收缩（突然死亡）：到 `suddenDeath` 回合后，每回合末**全员** −1 血。
     * · bypassGuards ⇒ 不被 防御/反弹/原型/金刚盾/全息 挡（这是"场地收缩"，不是攻击）；
     * · noMine ⇒ 不触发地雷；source=null ⇒ 不计入任何人的"造成伤害"（但计入各自承伤）。
     * 这样终局由"谁活到最后"决定，而不是"哨声时谁血多"（第十轮复核 §5.1）。 */
    /* v1.5.10（用户裁定）：阈值走**全局规则** `R.SUDDEN_DEATH`，模式可用自己的 `suddenDeath` 覆盖
     * （写 0 = 该模式关掉）。此前只有 long 模式带这个字段 ⇒ 3/4 血桌完全没有终局收缩。 */
    const sdOn = (state.mode && state.mode.suddenDeath != null) ? state.mode.suddenDeath : (R.SUDDEN_DEATH || 0);
    /* v1.5.11：每回合扣多少血也可调（模式 `suddenDeathDmg` → 全局 `SUDDEN_DEATH_DMG`） */
    const sdDmg = (state.mode && state.mode.suddenDeathDmg != null) ? state.mode.suddenDeathDmg : (R.SUDDEN_DEATH_DMG || 1);
    if (sdOn > 0 && state.round >= sdOn) {
      /* R65（2026-11-06 用户裁定「修一下铁索的问题」）：场地收缩**不是攻击** ⇒ 不共享铁索连边，也不消耗它。
       * 实现：收缩这一波之前把**全部连边临时摘下来**、结算完原样挂回。
       * 为什么不给 `deliverDamage` 加 `chain` 形参：它下面那行 `rawDamage(...)` 是 `tools/kill-reward-lib.mjs` /
       * `guard-cost-lib.mjs` / `seq-reward-lib.mjs` 的**补丁锚**（按整行文本往内部调用点打补丁，锚找不到就抛错）
       * ⇒ 改那一行 = 三把量具同时失效（D158 当场红），而收益只是换个写法。
       * 挂回放在 `铁索解除`（本函数后段）之前 —— 那里会按死亡把 pid 从各人的 chains 里剔掉。
       * 反证：删掉下面那两行摘/挂 ⇒ spec 的 R65 用例与 D6 的链断言当场红（修前实测 3,3,3 → 2,1,2）。 */
      const _chainsHold = [];
      for (let i = 0; i < playerCount(state); i++) { _chainsHold.push(state.p[i].chains); state.p[i].chains = []; }
      let sdEmitted = false;
      for (let i = 0; i < playerCount(state); i++) {
        const p = state.p[i];
        if (p.hp <= 0) continue;
        if (state.round === sdOn && !sdEmitted) { sdEmitted = true; ev(state, { type: 'hidden', name: '终局收缩' }); }
        deliverDamage(state, { amt: sdDmg, type: R.DMG.NORMAL, source: null, bypassGuards: true, noMine: true }, i, { reason: '终局收缩' });
      }
      for (let i = 0; i < playerCount(state); i++) state.p[i].chains = _chainsHold[i];
    }
    // 挑衅合规检查（本回合义务；净化不能免除已生效义务 R54）
    const aliveAtPick = function (c) {
      if (state._tauntAlive) return !!state._tauntAlive[c];
      return state.p[c] && state.p[c].hp > 0;
    };
    /* 回合末多项违约也走同一相位，不能再按 pid 升序（2026-12-21）：否则 2 人同违约+铁索固定先手先消耗连边。 */
    for (const i of turnOrder(state)) {
      const p = state.p[i];
      if (p.tauntActive) {
        const a = acts[i];
        /* v1.5.138：合规必须"**对挑衅者本人**用攻击卡"——旧实现只看 `TAUNT_SATISFY`（用了什么卡），
         * 不看这刀砍向谁 ⇒ N 人局被挑者打第三人也能免罚（2 人局对手唯一，恒等 ⇒ 一直没露馅，
         * 与 v1.5.13 狙击、v1.5.136 转移同族）。`a.target` 是解析后的真实落点。多个挑衅者时，
         * 攻击其中任一个即算履约（原文"对使用者"，多使用者取"任一"的自然读法）。 */
        /* 挑主全员回合初已阵亡 ⇒ 义务物理不可履行 ⇒ 免罚（挑主若在义务回合中倒下，仍按当回合义务履约）。 */
        const impossible = p.tauntBy.every(function (c) { return !aliveAtPick(c); });
        const mr = (a && a.key === SK.MIRROR && state._mirrorResolved) ? state._mirrorResolved[i] : null;
        const mirrorEff = (a && a.key === SK.MIRROR && a._mirrorEff) ? a._mirrorEff : null;
        const effKey = (mr || mirrorEff) ? (mr || mirrorEff).key : (a && a.key);
        const effTgt = (mr || mirrorEff) ? (mr || mirrorEff).target : (a && a.target);
        const effTgt2 = (!mr && a && a.key === SK.DUAL_GUN) ? a.target2 : null;
        const mutualCancel = !!(a && a.voided && a.voidReason === '相抵');
        const ok = impossible || !!(a && a.outcome === 'ok' && (!a.voided || mutualCancel) && R.TAUNT_SATISFY.indexOf(effKey) >= 0
          && (p.tauntBy.indexOf(effTgt) >= 0 || (effTgt2 != null && p.tauntBy.indexOf(effTgt2) >= 0)));
        if (!ok) rawDamage(state, i, 1, '挑衅违约', 'taunt', { type: R.DMG.NORMAL, allowDead: true, chain: p.hp > 0 });
        p.tauntActive = false; p.tauntBy = [];
        ev(state, { type: 'tauntCheck', pid: i, ok });
      }
    }
    state._tauntAlive = null;
    // 新挑衅 → 下回合义务
    for (let i = 0; i < playerCount(state); i++) {
      if (state.p[i].tauntPending) {
        state.p[i].tauntActive = true; state.p[i].tauntPending = false;
        state.p[i].tauntBy = state.p[i].tauntByPending; state.p[i].tauntByPending = [];
      }
    }
    // 符咒 age++；停留 >3 回合后自动消失（R37 引爆窗口到期，buff 不再显示在状态栏）
    for (let i = 0; i < playerCount(state); i++) {
      const p = state.p[i];
      const before = p.stickers.length;
      for (const st of p.stickers) st.age += 1;
      p.stickers = p.stickers.filter(function (st) { return st.age <= 3; });
      const expired = before - p.stickers.length;
      if (expired > 0) ev(state, { type: 'curseExpire', pid: i, n: expired });
    }
    // 隐藏技能触发（回魂/梦魇独立判定，互挑同死或链式挑衅时各自按条件触发）R48/R50
    const curseDead = [];
    for (const tc of (state._roundTaunts || [])) {
      const c = state.p[tc.caster], t = state.p[tc.target];
      if (c.hp <= 0 && !c.reviveNext && !c.infiniteEnergy) { c.reviveNext = true; ev(state, { type: 'hidden', name: '回魂', pid: tc.caster }); }
      if (t.hp <= 0 && !t.infiniteEnergy && !c.infiniteEnergy) curseDead.push(tc);
    }
    for (const tc of curseDead) {
      const c = state.p[tc.caster];
      if (!c.nightmare) { c.nightmare = true; ev(state, { type: 'hidden', name: '梦魇', pid: tc.caster }); }
    }
    // 铁索解除（一方确认死亡且无回魂）R46
    for (let i = 0; i < playerCount(state); i++) {
      const p = state.p[i];
      if (p.hp <= 0 && !p.reviveNext && !p.infiniteEnergy) {
        for (const q of state.p) q.chains = (q.chains || []).filter(function (x) { return x !== i; });
      }
    }
    // 禁用/避雷针守卫递减
    for (let i = 0; i < playerCount(state); i++) {
      const p = state.p[i];
      for (const k of Object.keys(p.cooldown)) if (p.cooldown[k] > 0) p.cooldown[k] -= 1;
      if (p.rodGuard > 0) p.rodGuard -= 1;
      p.fireWeakNow = false; p.baguaExtra = false;
    }
    // 回魂复活回合：回合结束立即死亡 R48
    for (let i = 0; i < playerCount(state); i++) {
      if (state.p[i].infiniteEnergy) {
        state.p[i].infiniteEnergy = false; state.p[i].hp = 0;
        /* N12：死亡事件只报一次 —— 先记 deadLogged，否则下面的统一登记会再报一条「HP 归零」 */
        state.p[i].deadLogged = true;
        ev(state, { type: 'death', pid: i, reason: '回魂回合结束' });
      }
    }
    // N12：死亡事件（只报一次；复活后重置）
    for (let i = 0; i < playerCount(state); i++) {
      const p = state.p[i];
      const dead = p.hp <= 0 && !p.reviveNext && !p.infiniteEnergy;
      if (dead) {
        /* N12：确认死亡者的架势 / 连环 / 蓄能珠立即失效；正在等待回魂的玩家不算确认死亡。 */
        p.elec = 0; p.boom = 0; p.beadNew = null;
        p.guardNext = false; p.baguaExtra = false;
        p.mineArmed = false; p.mineTurns = 0; p.mineRound = -1;
        p._minePending = false; p._mineLocked = null;
        p.rodGuard = 0;
        p.copiedGuard = null; p._copiedTransfer = null;
        p.tauntPending = false; p.tauntActive = false;
        p.tauntBy = []; p.tauntByPending = [];
        p.chains = [];
      }
      if (dead && !p.deadLogged) { p.deadLogged = true; ev(state, { type: 'death', pid: i, reason: 'HP 归零' }); }
      else if (!dead) p.deadLogged = false;
    }
    checkOver(state);
    for (const a of state.actions) if (a) delete a._aliveAtPick;
    state._roundAlive = null;
    state._fireWeakBase = null;
  }

  /* 胜负判定 R1 */
  function checkOver(state) {
    if (state.over) return true;
    const N = playerCount(state);
    const alive = [];
    for (let i = 0; i < N; i++) {
      const p = state.p[i];
      if (!(p.hp <= 0 && !p.reviveNext && !p.infiniteEnergy)) alive.push(i);
    }
    if (alive.length === 0) {
      /* v1.5.65：**全灭改按"累计造成伤害"判胜**（并列才平局）。
       * 病：multi 的终局收缩（本版起 `suddenDeath = 45`）在"没人互相打"的场里会**同时**清场
       * ⇒ 旧口径一律平局 ⇒ 实测"4 席只ジ vs 1 席冠军" 40 局 **0 胜 / 40 平**、回合恒 47
       * ⇒ "不打"零代价、场 B（惩罚纯攒钱）的严格胜率上限恒为 0。
       * 修：全灭时取**累计造成伤害最多者**（`damage` 事件的 `attributedTo`，无则回落 `source`；与 `evo.rankOf` 的第 4 键同源），
       * 并列仍平局。于是"打了人"才可能被判胜 ⇒ 攻击有回报、拖时间不再免费。 */
      state.over = true;
      const dealtSum = new Array(N).fill(0);
      for (const e of (state.events || [])) {
        if (e.type !== 'damage') continue;
        if (e.sourceShares && e.sourceShares.length) {
          const share = (e.amt || 0) / e.sourceShares.length;
          for (const s of e.sourceShares) if (s != null && e.to !== s && dealtSum[s] != null) dealtSum[s] += share;
          continue;
        }
        const by = e.attributedTo != null ? e.attributedTo : e.source;
        if (by != null && e.to !== by && dealtSum[by] != null) dealtSum[by] += e.amt;
      }
      let bv = 0, bp = null, tie = false;
      for (let i = 0; i < N; i++) {
        if (dealtSum[i] > bv) { bv = dealtSum[i]; bp = i; tie = false; }
        else if (dealtSum[i] === bv) tie = true;
      }
      state.winner = (bp != null && !tie) ? bp : 'draw';
      return true;
    }
    if (alive.length === 1) { state.over = true; state.winner = alive[0]; return true; } // N10 最后存活
    /* `maxRounds` 缺省才取 `R.MAX_ROUNDS`；**写 0 就是 0**（旧实现 `|| R.MAX_ROUNDS` 把 0 静默吞成 60 ——
     * 与 `state.js` 的 `drainHpMax` 同一族病，那里已用 `!= null` 修过并留了注释）。
     * 2026-12-04（用户裁定）：`>=` 改 `>` —— `startTurn` 先把 `round` 加 1 再判，`>=` 会让"第 60 回合"根本打不到
     * （实测 `multi` 只打 59 回合、`long` 139），与文档"上限 60 / 140"差一。改成 `>` 后能真打满。 */
    const capRounds = (state.mode && state.mode.maxRounds != null) ? state.mode.maxRounds : R.MAX_ROUNDS;
    if (state.round > capRounds) {
      state.over = true;
      let best = -Infinity, bestPid = null, tie = false;                                 // N10 回合上限：血最多者胜
      for (const i of alive) {
        const h = state.p[i].hp;
        if (h > best) { best = h; bestPid = i; tie = false; }
        else if (h === best) tie = true;
      }
      state.winner = tie ? 'draw' : bestPid;
      return true;
    }
    return false;
  }

  global.EpirusResolve = {
    startTurn, resolveActions, endTurn, checkOver, turnOrder,   // v1.5.53: 导出供守门直接测（纯函数）
    oppOf, saltPick,                                            // v1.5.54: 同上（默认作用者的可测入口）
    rawDamage, deliverDamage, guardOf, judge, judge3, actionOf, setVoid,
    protoNote, protoReflectAll,   // v1.5.117：原型制御"≥3 各自转移"的记账与决算（供 spec 直测）
    extraHitLand, extraHitWithTransfer,   // R63（2026-11-06）：无来源/额外伤害的单跳转移（天火/爆头共用真源；供 spec 直测）
    /* v1.5.19：把"技能→架势种类"的两个真源也导出 —— 特征侧（js/train/policy.js）要看
     * "自己身上是什么架势 / 对手镜面反射复制到了什么"。**不许在 policy.js 里重写一遍 switch**：
     * 本项目"两处各写一遍"已栽过四次（见 docs/METHODOLOGY.md 第 13 条）。 */
    guardKindOfKey, copiedGuardKind, mirrorRefs, mirrorSelfKey
  };
})(typeof window !== 'undefined' ? window : globalThis);
