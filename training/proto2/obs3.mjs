#!/usr/bin/env node
/* obs3.mjs — 2.0 观测集第三版（千问 · 10-29 夜）
 *
 * 目标（用户 10-28 23:4x 原话落成判据）：**用尽量正交的多维覆盖游戏里可知的信息，并且不要有读不到信息的死维度。**
 * 三条纪律（每条都有对应的机器尺，见 tools/proto2/dimgate.mjs）：
 *   ① 只编码**决策时刻读得到**的字段 —— 逐字段生命周期在 `js/core/state.js` 的 `freshPlayer` 与
 *      `js/core/resolve.js` 的 `startTurn`(:145-181)/`endTurn` 两侧核对过；只在结算中途存在、回合开始就被兑掉或清空的
 *      字段（`beadNew` `guardNext` `copiedGuard` `fireWeakNext` `tauntPending` `tauntByPending` `reviveNext`）**一律不进**；
 *      `tauntFrom`/`tauntTo` **全仓没有写入点** ⇒ 更不进。
 *   ② 公开性：对手**蓄珠种类不可知**（`resolve.js:746-749`）⇒ 对手席只给"持不持珠"；自己那份才给电/爆枚数（放在 self-only 块，
 *      不污染共享席位编码器）。
 *   ③ 正交：同一事实只写一处。比例/分箱/聚合不并存；`mean` 与 `sum` 只对"按人头累加"的量同时保留（线性尺造不出 mean×count）。
 *
 * 与 obs2（DS 第一版）的差别都在注释里逐条标了 ⚑ —— obs2 的 L0 有 3 维读的是不存在的字段（`state.mode.name==='long'`
 * 实际是 `state.modeKey`；`mode.shrinkStart`/`mode.soulHpMin` 在 `state.mode` 上根本没有 ⇒ 恒走默认值 ⇒ 常量维），
 * 第 8 维直接写成 `1/3`，L2 的 `mirrored` 自己注释成"占位"恒 0；另外它给对手席编码了 `elec`/`boom` ⇒ **泄漏私有信息**。
 *
 * 布局（`MANIFEST` 与 `encode` 的 push 顺序逐位对应；`dims()` 给总长）：
 *   G 5（n ‖ alive ‖ modeHp ‖ round ‖ shrink，人数族统一 /10、/5）
 *   ‖ 席位(共享编码器) 22 ‖ self-only 珠 2 ‖ 池化 mean 22 + max 22（**只算对手**）+ 全场符咒合计 1
 *   ‖ 关系 5 ‖ 自己事件序列 K=4 × 12（=Q.seq 32 + Q.out 16）
 *   ‖ 候选 51（基础 30 + 目标一 10 + 目标二 11）+ 技能身份 one-hot 30 ⇒ **合计 208**
 *
 * ⚑ **代 2（10-30 下午，接线换代同批）**改的四处，都是"文档口径 ≠ 真写出来的东西"：
 *   ① `round` 分母从写死 60 改成 `state.mode.maxRounds`（long=140）——旧值在 long 局读到 1.72（量程出界）；
 *   ② `endgame` 旧写法是 `round>=60-4`，实测 long 局 46.5% 的决策被判终局、multi 局真收缩时反而 0%（原件
 *      `scratch/qoder-1030-endgame.mjs`）；现按"只剩两人 / 逼近本模式上限 / 已进入收缩"三条判，并新增 `G.shrink`；
 *   ③ 删 `epRegen`（产品与 arena2 都没有任何路径写 regen ⇒ 构造性恒零；`createState(...,{regen})` 才置位，
 *      全仓 grep 无调用点）与 `tgt.none`（30 张牌 `target` 全非空：self 13 / enemy 16 / other 1 ⇒ 恒零）；
 *   ④ 头数族以前有四种写法三种分母（`n/6`、`alive/6`、`pool.count=seats/6` 含自己、`aoeCount=opp/5` 不含自己），
 *      现统一到 `/10`（2.0 的目标人数上限）并删掉与 `alive` 重复的 `pool.count`；
 *      `pierceVsVisible`/`t1stance` 里混进的 `tauntActive`（义务，不是盾）与 `fireWeakNow`（各维已单列）删掉，
 *      `t1stance`→`t1guard`（只读 `baguaExtra`：决策时刻唯一真存在的架势力，见 `resolve.js:172`）。
 */

const SKILL_CLASS = ['energy', 'attack', 'defense', 'special'];

/* 观测面版本（ZCode · 10-31 凌晨，用户裁定"信息都给到 + 重构期直接做到位"）：
 *   'obs3'  = 在册 208 维（**逐字不变**，所有旧包/旧读数走它）；
 *   'obs3b' = 415 维（07:2x 用户拍板瘦身：Q.id 120 → 自身键 bag 30）——补"过去几回合的实际使用技能与目标"：
 *     ① 席位 lastSkill：类别 5 位 → **键身份 one-hot 30 + lsNone**（v7 的 policy.js:233 给过
 *        `idxOf(op.lastSkill)`，obs3 把它降成了类别 ⇒ 这里恢复并按正交纪律替换类别位）；
 *     ② 席位加 **最近 K=4 回合键 bag 30**（2^-age 衰减、/1.875 归一）——池化 mean/max 后直接回答
 *        "对手群里最近谁用过 bigT/railgun"＝miniT/laserEye/railgun 桶语义判据的共同信号源；
 *     ③ 席位加 **最近 K=4 回合目标方向 bag 3**（同衰减）；
 *     ④ 自己序列加 **Q.selfBag 30**（与席位 bag 同公式、直进 ctx 的专线；原 Q.id 120 全量身份
 *        被它替换——用户指出膨胀，参数账 80% 在它身上，且连段/循环已有 ringStreak/cannonCount 计数器）。
 *   双面并存：容器 `dims.input` 是版本字段，arch2/policy2 按它分派 ⇒ 旧包照读，新臂选 obs3b。 */
export const OBS_VERSIONS = ['obs3', 'obs3b', 'obs3c', 'obs6'];   /* obs3c = obs3b + 每席 7 维"风格摘要"（11-02 晚 DS）；obs6 = 自研自注意力/交叉注意力 + 3回合精确对手记忆（11-14） */
const BAG_K = 4, BAG_NORM = 1.875;   /* 1 + 1/2 + 1/4 + 1/8 */

/* 结果类（对齐引擎实际出口；`by`/`reason`/`via` 是自由中文串 ⇒ **不可**当枚举用，只按 `type` 判） */
export const OUTCOME = ['landed', 'blocked', 'reflected', 'redirected', 'nullified', 'immune', 'prevented', 'whiffed'];
/* ⚑ `whiffed`（空放 / 打已死者）引擎**什么都不记**（`resolve.js:842 :882 :953 :997 :1195 :1229`、`:456`），
 *   只能由"递交回执 ok 且该卡家族里没有任何结果事件"反推 ⇒ 派生维，`dimgate` 会给它单列一条自证。 */

let _MAN = null, _SK = null;

function manifest(R, ver) {
  if (ver == null) ver = 'obs3';
  const key = ver + ':' + R.skills.length;
  if (_MAN && _SK === key) return _MAN;
  _SK = key;
  const b = ver === 'obs3b' || ver === 'obs3c';

  const c = ver === 'obs3c';
  const m = [];
  const add = (name, block, note) => m.push({ i: m.length, name, block, note: note || '' });
  /* obs5（11-10 ZCode）：与 obs4 **共用同一张特征 manifest**（292 项逐项同账）——两面的差别只在网络聚合段
   *  （obs4=8 槽位拼接 / obs5=attention+PMA），特征层完全同源 ⇒ 审计、dimgate、消融账全部照旧复用。 */
  if (ver === 'obs4' || ver === 'obs5') {
    const S4 = ['hp','ep','ringStreak','cannonCount','rodGuard','mineTurns','baguaExtra','fireWeakNow','tauntActive','nightmare','vampire','infiniteEnergy','stickers','stickerMaxAge'];
    for (let s = 0; s < 8; s++) {
      S4.forEach((n) => add('slot' + s + '.' + n, 'S4.slot'));
      add('slot' + s + '.alive', 'S4.slot');
      ['style.energy','style.attack','style.defense','style.special','style.none'].forEach((n) => add('slot' + s + '.' + n, 'S4.style'));
      ['pierceDef','pierceReflect'].forEach((n) => add('slot' + s + '.' + n, 'S4.style'));
      ['tgtSelf','tgtMe','tgtOther'].forEach((n) => add('slot' + s + '.' + n, 'S4.tgt'));
      ['hitsOnMe','actsLast4','streakDef','hasBead'].forEach((n) => add('slot' + s + '.' + n, 'S4.count'));
    }
    ['n','alive','modeHp','round','shrink'].forEach((n) => add(n, 'G4'));
    ['ownElec','ownBoom'].forEach((n) => add(n, 'S4.private'));
    for (let k = 0; k < 4; k++) {
      ['energy','attack','defense','special'].forEach((n) => add('seq' + k + '.cat.' + n, 'Q4.seq'));
      ['atk','guard','thunder','reflectable'].forEach((n) => add('seq' + k + '.fam.' + n, 'Q4.seq'));
    }
    for (let k = 0; k < 4; k++) ['landed','blocked','nullified','none'].forEach((n) => add('seq' + k + '.out.' + n, 'Q4.out'));
    add('sumStickers', 'S4.add');
    ['myRank','leaderGap','totalHpRatio','deadCount'].forEach((n) => add(n, 'S4.sit'));
    /* ⚑ 11-10 修（教师换血实验踩出的潜伏 bug）：早退必须先落缓存——原实现只设 `_SK` 不设 `_MAN`，
     *   同进程先构建过 obs3b（_MAN=415 数组）再调 obs5 ⇒ 缓存命中返回陈旧 415 ⇒ checkPack 假拒
     *   （双面工具全中：supfit 教师=obs3b+学生=obs5、任何跨面 dimgate。单面冒烟/selftest 不触发。） */
    _MAN = m;
    return m;   // 8×29 + (5+2+48+1+4) = 292
  }
  if (ver === 'obs6') {
    const S6_G = ['n', 'alive', 'modeHp', 'round', 'shrink'];
    S6_G.forEach((n) => add(n, 'G6'));
    ['myRank', 'leaderGap', 'totalHpRatio', 'deadCount', 'headsUp'].forEach((n) => add(n, 'S6.sit'));
    ['ownElec', 'ownBoom'].forEach((n) => add(n, 'S6.private'));
    ['cannonP0', 'cannonP1', 'cannonP2', 'ownCdMax', 'sumStickers', 'ownActiveStickers', 'ownExpiringStickers'].forEach((n) => add(n, 'S6.phase'));
    for (let k = 0; k < 3; k++) {
      ['energy', 'attack', 'defense', 'special'].forEach((n) => add('seq' + k + '.cat.' + n, 'Q6.seq'));
      ['atk', 'guard', 'thunder', 'reflectable'].forEach((n) => add('seq' + k + '.fam.' + n, 'Q6.seq'));
      ['landed', 'blocked', 'nullified', 'none'].forEach((n) => add('seq' + k + '.out.' + n, 'Q6.out'));
    }
    R.skills.forEach((s) => add('self.lsKey.' + s.key, 'Q6.ls'));
    add('self.lsNone', 'Q6.ls');
    R.skills.forEach((s) => add('self.bag23.' + s.key, 'Q6.bag23'));
    /* 席位（活席编码：public 44+2S ‖ rel 6 ‖ isSelf 1 = 51+2S） */
    ['hp', 'ep', 'ringStreak', 'cp0', 'cp1', 'cp2', 'rodGuard', 'mineTurns',
      'baguaExtra', 'fireWeakNow', 'tauntActive', 'nightmare', 'vampire', 'infiniteEnergy',
      'stickers', 'stickerMaxAge', 'hasBead', 'cdMax',
      'hpDiffMe', 'isLeader', 'isLowest'].forEach((n) => add('seat.' + n, 'S6.seat'));
    R.skills.forEach((s) => add('seat.lsKey.' + s.key, 'S6.ls'));
    add('seat.lsNone', 'S6.ls');
    ['cat.energy', 'cat.attack', 'cat.defense', 'cat.special',
      'guardEquiv', 'reflectEquiv', 'judgeEquiv', 'pierceAny'].forEach((n) => add('seat.rule.' + n, 'S6.rule'));
    ['lastTgtSelf', 'lastTgtMe', 'lastTgtOther',
      'lastTgt2Self', 'lastTgt2Me', 'lastTgt2Other'].forEach((n) => add('seat.' + n, 'S6.tgt'));
    R.skills.forEach((s) => add('seat.bag23.' + s.key, 'S6.bag23'));
    ['tgtBag3Self', 'tgtBag3Me', 'tgtBag3Other', 'actsLast3',
      'atk3', 'guardFam3', 'reflect3', 'streakDef3'].forEach((n) => add('seat.' + n, 'S6.stat'));
    ['tauntsMe', 'tauntedByMe', 'chainedWithMe', 'mirroredMe', 'targetedMeLastTurn', 'iTargetedHimLastTurn'].forEach((n) => add('rel.' + n, 'S6.rel'));
    add('seat.isSelf', 'S6.selfFlag');
    /* 候选（base 30 ‖ skill one-hot S） */
    ['cost', 'pri', 'cat.energy', 'cat.attack', 'cat.defense', 'cat.special', 'tgt.self', 'tgt.one', 'tgt.two', 'tgt.all',
      'dmg', 'pierceDef', 'pierceRef', 'pierceTrans', 'continuous', 'needBead', 'beadIsElec', 'beadIsBoom',
      'affordOk', 'epMargin', 'beadAfford', 'killsTarget', 'reducesTarget', 'pierceVsVisible', 'aoeCount', 'aoeSumStickers',
      'endgame', 'hiddenReady', 'role1Source', 'role2Source'].forEach((n) => add(n, 'C6.cand'));
    R.skills.forEach((s) => add('skill.' + s.key, 'C6.id'));
    _MAN = m;
    return m;   // self(56+2S) + seat(51+2S) + cand(30+S) = 137 + 5S (= 287 @ S=30)
  }


  ['n', 'alive', 'modeHp', 'round', 'shrink'].forEach((n) => add(n, 'G'));
  const SEAT = ['hp', 'ep', 'ringStreak', 'cannonCount', 'rodGuard', 'mineTurns', 'baguaExtra', 'fireWeakNow',
    'tauntActive', 'nightmare', 'vampire', 'infiniteEnergy', 'stickers', 'stickerMaxAge'];
  const SEAT_OLD_LS = ['lsEnergy', 'lsAttack', 'lsDefense', 'lsSpecial', 'lsNone'];
  const SEAT_TGT = ['lastTgtSelf', 'lastTgtMe', 'lastTgtOther'];
  SEAT.forEach((n) => add('self.' + n, 'S.self'));
  if (b) {
    R.skills.forEach((s) => add('self.lsKey.' + s.key, 'S.self'));   /* ⚑ obs3b：lastSkill 键身份（替代类别位） */
    add('self.lsNone', 'S.self');
  } else {
    SEAT_OLD_LS.forEach((n) => add('self.' + n, 'S.self'));
  }
  SEAT_TGT.forEach((n) => add('self.' + n, 'S.self'));
  if (b) {
    R.skills.forEach((s) => add('self.bag.' + s.key, 'S.self'));     /* ⚑ obs3b：最近 K=4 回合键 bag（2^-age 衰减） */
    ['tbag.tgtSelf', 'tbag.tgtMe', 'tbag.tgtOther'].forEach((n) => add('self.' + n, 'S.self'));
  }
  ['ownElec', 'ownBoom'].forEach((n) => add(n, 'S.private'));     /* ⚑ 只有自己可见的两枚 ⇒ 独立块，不进共享席位编码器 */
  const SEAT_ALL = b
    ? SEAT.concat(R.skills.map((s) => 'lsKey.' + s.key), ['lsNone'], SEAT_TGT, R.skills.map((s) => 'bag.' + s.key), ['tbag.tgtSelf', 'tbag.tgtMe', 'tbag.tgtOther'])
      .concat(c ? STYLE_NAMES : [])
    : SEAT.concat(SEAT_OLD_LS, SEAT_TGT);
  SEAT_ALL.forEach((n) => add('pool.mean.' + n, 'P.opp'));
  SEAT_ALL.forEach((n) => add('pool.max.' + n, 'P.opp'));
  ['pool.sumStickers'].forEach((n) => add(n, 'P.add'));
  ['rel.mustHit', 'rel.tauntsMe', 'rel.chained', 'rel.mirroredMe', 'rel.targetedMe'].forEach((n) => add(n, 'R2'));
  if (b) {
    /* ⚑ obs3b：三段全连续（消融按索引段表达）——[Q.seq 32 ‖ Q.out 16 ‖ Q.bag 30] */
    for (let k = 0; k < 4; k++) {
      add('seq' + k + '.cat.energy', 'Q.seq'); add('seq' + k + '.cat.attack', 'Q.seq'); add('seq' + k + '.cat.defense', 'Q.seq'); add('seq' + k + '.cat.special', 'Q.seq');
      add('seq' + k + '.fam.atk', 'Q.seq'); add('seq' + k + '.fam.guard', 'Q.seq'); add('seq' + k + '.fam.thunder', 'Q.seq'); add('seq' + k + '.fam.reflectable', 'Q.seq');
    }
    for (let k = 0; k < 4; k++) {
      add('seq' + k + '.out.landed', 'Q.out'); add('seq' + k + '.out.blocked', 'Q.out'); add('seq' + k + '.out.nullified', 'Q.out'); add('seq' + k + '.out.none', 'Q.out');
    }
    R.skills.forEach((s) => add('selfSeqBag.' + s.key, 'Q.bag'));   /* ⚑ 自己键 bag 30（直进 ctx，替代 Q.id 120） */
  } else {
    for (let k = 0; k < 4; k++) {
      add('seq' + k + '.cat.energy', 'Q.seq'); add('seq' + k + '.cat.attack', 'Q.seq'); add('seq' + k + '.cat.defense', 'Q.seq'); add('seq' + k + '.cat.special', 'Q.seq');
      add('seq' + k + '.fam.atk', 'Q.seq'); add('seq' + k + '.fam.guard', 'Q.seq'); add('seq' + k + '.fam.thunder', 'Q.seq'); add('seq' + k + '.fam.reflectable', 'Q.seq');
      add('seq' + k + '.out.landed', 'Q.out'); add('seq' + k + '.out.blocked', 'Q.out'); add('seq' + k + '.out.nullified', 'Q.out'); add('seq' + k + '.out.none', 'Q.out');
    }
  }
  ['cost', 'pri', 'cat.energy', 'cat.attack', 'cat.defense', 'cat.special', 'tgt.self', 'tgt.one', 'tgt.two', 'tgt.all',
    'dmg', 'pierceDef', 'pierceRef', 'pierceTrans', 'continuous', 'needBead', 'beadIsElec', 'beadIsBoom',
    'affordOk', 'epMargin', 'beadAfford', 'killsTarget', 'reducesTarget', 'pierceVsVisible', 'aoeCount', 'aoeSumStickers',
    'endgame', 'hiddenReady', 'role1Source', 'role2Source',
    't1present', 't1hp', 't1ep', 't1bead', 't1stickers', 't1guard', 't1fireWeak', 't1obligation', 't1lowest', 't1targetedMe',
    't2present', 't2hp', 't2ep', 't2bead', 't2stickers', 't2guard', 't2fireWeak', 't2obligation', 't2lowest', 't2targetedMe', 't2hpDiff'].forEach((n) => add(n, 'C.cand'));
  R.skills.forEach((s) => add('skill.' + s.key, 'C.id'));       /* 动作身份：one-hot 在**本模式卡表全集**上 ⇒ 恒有一枚为 1，不与其他维重复 */
  _MAN = m;
  return m;
}
export function dims(R, ver) { return manifest(R || { skills: [] }, ver).length; }
export function blocks(R, ver) { return manifest(R || { skills: [] }, ver); }
/** 序列区（`sc.seq`）每一列属于哪个块 —— 只由 MANIFEST 这一份真源推出来（10-31 修）。
 *  为什么要它：`arch2` 的 ctx 拼接从前**按偏移**切块（`i<32→Q.seq ‖ [32,48)→Q.out`），
 *  而 obs3 的序列是**按回合交错**发射的（每回合 cat8+out4）⇒ 那把"消融 Q.out"的开关实际打掉了
 *  16 位真 out 里的 8 位，还顺带清了 8 位类别/族（10-29 §第二十一段那两格读数的"块"是索引区间，不是语义块）。
 *  obs3b 改成块连续后两种口径巧合一致，但巧合不是保证：面一改，硬编码偏移就静默切错。 */
export function seqLayout(R, ver) {
  return manifest(R || { skills: [] }, ver).filter(function (e) { return e.block && e.block.charAt(0) === 'Q'; })
    .map(function (e) { return e.block; });
}

/* ---- 席位向量（obs3=22 维 / obs3b=81 维；**公开可读**；mePid<0 ⇒ lastTgtMe 自然全 0）---- */
const NMAX = 10;              /* 2.0 的目标上限（用户 2.0 目标里写死 2–10 人）⇒ 人数族一律 /10，值域 ⊆ [0,1] */
function seatVec(p, mePid, modeHp, R, ver, recent, ctx6) {
  if (ver === 'obs6') {
    const st = p.stickers || [];
    let maxAge = 0; for (let i = 0; i < st.length; i++) if (st[i] && st[i].age > maxAge) maxAge = st[i].age;
    let cdMax = 0; if (p.cooldown) for (const k in p.cooldown) if (p.cooldown[k] > cdMax) cdMax = p.cooldown[k];
    const cp = (p.cannonCount || 0) % 3;
    const head = [
      Math.max(0, p.hp) / modeHp, Math.min(p.ep, 12) / 12,
      Math.min(p.ringStreak || 0, 3) / 3,
      cp === 0 ? 1 : 0, cp === 1 ? 1 : 0, cp === 2 ? 1 : 0,
      Math.min(p.rodGuard || 0, 3) / 3, Math.min(p.mineTurns || 0, 3) / 3,
      p.baguaExtra ? 1 : 0, p.fireWeakNow ? 1 : 0,
      p.tauntActive ? 1 : 0, p.nightmare ? 1 : 0, p.vampire ? 1 : 0, p.infiniteEnergy ? 1 : 0,
      Math.min(st.length, 4) / 4, Math.min(maxAge, 4) / 4,
      ((p.elec || 0) > 0 || (p.boom || 0) > 0) ? 1 : 0,
      Math.min(cdMax, 3) / 3,
    ];
    const c6 = ctx6 || { meHp: p.hp, leadHp: p.hp, minHp: p.hp, aliveLen: 1 };
    const pos = [
      Math.max(-1, Math.min(1, (p.hp - c6.meHp) / modeHp)),
      (c6.leadHp > 0 && p.hp === c6.leadHp) ? 1 : 0,
      (c6.aliveLen > 1 && p.hp === c6.minHp) ? 1 : 0,
    ];
    const S = R.skills.length;
    const lsKey = new Array(S).fill(0);
    const lsAt = p.lastSkill ? R.skills.findIndex((s) => s.key === p.lastSkill) : -1;
    if (lsAt >= 0) lsKey[lsAt] = 1;
    const def = p.lastSkill && R.byKey[p.lastSkill] ? R.byKey[p.lastSkill] : null;
    const ci = SKILL_CLASS.indexOf(def ? def.cat : null);
    const lk = p.lastSkill || '';
    const ruleEq = [
      ci === 0 ? 1 : 0, ci === 1 ? 1 : 0, ci === 2 ? 1 : 0, ci === 3 ? 1 : 0,
      (lk === 'guard' || lk === 'jinshield') ? 1 : 0,
      (lk === 'reflect' || lk === 'armor') ? 1 : 0,
      (lk === 'bagua' || lk === 'shift' || lk === 'proto' || lk === 'holo') ? 1 : 0,
      (def && def.pierce && (def.pierce.defense || def.pierce.reflect || def.pierce.transfer)) ? 1 : 0,
    ];
    const t1Vec = [
      p.lastTarget === p.id ? 1 : 0,
      (mePid >= 0 && p.lastTarget === mePid) ? 1 : 0,
      (p.lastTarget != null && p.lastTarget !== p.id && p.lastTarget !== mePid) ? 1 : 0,
    ];
    const t2Vec = [
      p.lastTarget2 === p.id ? 1 : 0,
      (mePid >= 0 && p.lastTarget2 === mePid) ? 1 : 0,
      (p.lastTarget2 != null && p.lastTarget2 !== p.id && p.lastTarget2 !== mePid) ? 1 : 0,
    ];
    const bag23 = new Array(S).fill(0);
    const tb = [0, 0, 0];
    const rec = recent && recent.get(p.id);
    const ks = rec && rec.keys ? rec.keys : [];
    const n3 = Math.min(ks.length, 3);
    if (n3 > 1) { const i1 = R.skills.findIndex((s) => s.key === ks[1]); if (i1 >= 0) bag23[i1] += 0.5; }
    if (n3 > 2) { const i2 = R.skills.findIndex((s) => s.key === ks[2]); if (i2 >= 0) bag23[i2] += 0.25; }
    const W3 = [4 / 7, 2 / 7, 1 / 7];
    let atk3 = 0, guard3 = 0, ref3 = 0, streakDef = 0, streakOpen = true;
    for (let a = 0; a < n3; a++) {
      const k = ks[a];
      const dd = k ? R.byKey[k] : null;
      if (dd && dd.cat === 'attack') atk3++;
      if (k === 'guard' || k === 'jinshield' || k === 'bagua' || k === 'shift' || k === 'proto' || k === 'holo') guard3++;
      if (k === 'reflect' || k === 'armor') ref3++;
      if (streakOpen) { if (dd && dd.cat === 'defense') streakDef++; else streakOpen = false; }
      const tp = rec && rec.tgts && rec.tgts[a];
      if (tp) {
        const tg1 = tp[0], tg2 = tp[1];
        if (tg1 === p.id || tg2 === p.id) tb[0] += W3[a];
        else if (mePid >= 0 && (tg1 === mePid || tg2 === mePid)) tb[1] += W3[a];
        else if (tg1 != null || tg2 != null) tb[2] += W3[a];
      }
    }
    return head.concat(pos, lsKey, [p.lastSkill ? 0 : 1], ruleEq, t1Vec, t2Vec, bag23,
      [tb[0], tb[1], tb[2], n3 / 3, atk3 / 3, guard3 / 3, ref3 / 3, Math.min(streakDef, 3) / 3]);
  }
  if (ver === 'obs4' || ver === 'obs5') {   /* obs5：席位特征与 obs4 同一函数（聚合层才分家） */
    const N4 = 29;
    if (!(p.hp > 0)) return new Array(N4).fill(0);   // 已淘汰席位全零（alive 位 0）
    const st4 = (p.stickers || []);
    const head4 = [
      Math.max(0, p.hp) / modeHp, Math.min(p.ep, 12) / 12,
      Math.min(p.ringStreak || 0, 3) / 3, Math.min(p.cannonCount || 0, 9) / 9,
      Math.min(p.rodGuard || 0, 3) / 3, Math.min(p.mineTurns || 0, 3) / 3,
      p.baguaExtra ? 1 : 0, p.fireWeakNow ? 1 : 0,
      p.tauntActive ? 1 : 0, p.nightmare ? 1 : 0, p.vampire ? 1 : 0, p.infiniteEnergy ? 1 : 0,
      Math.min(st4.length, 4) / 4, Math.min(st4.reduce((a, s2) => Math.max(a, (s2 && s2.age) || 0), 0), 4) / 4,
    ];
    const def4 = p.lastSkill && R.byKey[p.lastSkill] ? R.byKey[p.lastSkill] : null;
    const ci4 = SKILL_CLASS.indexOf(def4 ? def4.cat : null);
    const rec4 = recent && recent.get(p.id);
    let sd4 = 0;
    if (rec4 && rec4.keys) for (const k of rec4.keys) { const dd = R.byKey[k]; if (dd && dd.cat === 'defense') sd4++; else break; }
    return head4.concat([1],
      [ci4 === 0 ? 1 : 0, ci4 === 1 ? 1 : 0, ci4 === 2 ? 1 : 0, ci4 === 3 ? 1 : 0, p.lastSkill ? 0 : 1],
      [def4 && def4.pierce && def4.pierce.defense ? 1 : 0, def4 && def4.pierce && def4.pierce.reflect ? 1 : 0],
      [p.lastTarget === p.id ? 1 : 0, (mePid >= 0 && p.lastTarget === mePid) ? 1 : 0,
        (p.lastTarget != null && p.lastTarget !== p.id && p.lastTarget !== mePid) ? 1 : 0],
      [rec4 ? rec4.tgt[1] : 0, rec4 ? Math.min(rec4.cnt || 0, 4) / 4 : 0, Math.min(sd4, 4) / 4,
        ((p.elec || 0) > 0 || (p.boom || 0) > 0) ? 1 : 0]);
  }

  const b = ver === 'obs3b' || ver === 'obs3c';
  const c = ver === 'obs3c';
  const st = (p.stickers || []);
  const head = [
    Math.max(0, p.hp) / modeHp, Math.min(p.ep, 12) / 12,
    Math.min(p.ringStreak || 0, 3) / 3, Math.min(p.cannonCount || 0, 9) / 9,
    Math.min(p.rodGuard || 0, 3) / 3, Math.min(p.mineTurns || 0, 3) / 3,
    p.baguaExtra ? 1 : 0, p.fireWeakNow ? 1 : 0,
    p.tauntActive ? 1 : 0, p.nightmare ? 1 : 0, p.vampire ? 1 : 0, p.infiniteEnergy ? 1 : 0,
    Math.min(st.length, 4) / 4, Math.min(st.reduce((a, s) => Math.max(a, (s && s.age) || 0), 0), 4) / 4,
  ];
  const tail = [
    p.lastTarget === p.id ? 1 : 0, (mePid >= 0 && p.lastTarget === mePid) ? 1 : 0,
    (p.lastTarget != null && p.lastTarget !== p.id && p.lastTarget !== mePid) ? 1 : 0,
  ];
  if (!b) {
    const cat = p.lastSkill && R.byKey[p.lastSkill] ? R.byKey[p.lastSkill].cat : null;
    const ci = SKILL_CLASS.indexOf(cat);
    return head.concat([
      ci === 0 ? 1 : 0, ci === 1 ? 1 : 0, ci === 2 ? 1 : 0, ci === 3 ? 1 : 0, p.lastSkill ? 0 : 1,
    ], tail);
  }
  /* ⚑ obs3b：lastSkill 键身份 one-hot（替代 5 个类别位——身份蕴含类别）+ lsNone；
   *  最近 K=4 回合键 bag（2^-age 衰减）与目标方向 bag，来自 recentAll 的一次反扫。 */
  const lsKey = new Array(R.skills.length).fill(0);
  const at = p.lastSkill ? R.skills.findIndex((s) => s.key === p.lastSkill) : -1;
  if (at >= 0) lsKey[at] = 1;
  const bag = new Array(R.skills.length).fill(0);
  const tbag = [0, 0, 0];
  const rec = recent && recent.get(p.id);
  if (rec) {
    for (const k in rec.bag) { const i = R.skills.findIndex((s) => s.key === k); if (i >= 0) bag[i] = rec.bag[k]; }
    tbag[0] = rec.tgt[0]; tbag[1] = rec.tgt[1]; tbag[2] = rec.tgt[2];
  }
  const base = head.concat(lsKey, [p.lastSkill ? 0 : 1], tail, bag, tbag);
  if (!c) return base;
  /* ⚑ obs3c（11-02 晚 DS，用户「最少重叠下达成最大效果」）：7 维**风格摘要**——只写"主键是谁/有多纯/反击该用哪类"，
   *   不再重复 bag 的逐键计数。主键 = bag 的 argmax；reply* = 主键对应的反击族（枪/坦克/双枪→反弹、激光剑→防御、
   *   狙击→反打枪、电磁炮→转移）。这样路由只需一次线性判断，不必先在网里学会 argmax+比阈值。 */
  let maxBag = 0, domKey = null;
  for (let i = 0; i < bag.length; i++) if (bag[i] > maxBag) { maxBag = bag[i]; domKey = R.skills[i].key; }
  let atkSum = 0, defSum = 0;
  for (let i = 0; i < bag.length; i++) {
    const cat = R.byKey[R.skills[i].key] ? R.byKey[R.skills[i].key].cat : '';
    if (cat === 'attack') atkSum += bag[i]; else if (cat === 'defense') defSum += bag[i];
  }
  /* 主键对应的**防御矩阵**（与 resolve.js deliverDamage 的 guard 分支逐条对齐）：
   *   guard/jinshield 挡 !pierce.defense；reflect/armor 挡 !pierce.reflect；
   *   bagua 判骰、proto 全挡（除地雷/转移）⇒ 恒 1；transfer 挡 !pierce.transfer；
   *   attackCounter：狙击枪「带攻击效果技能可使其无效」⇒ 只有主键=snipe 时 1。 */
  const domDef = (domKey && R.byKey[domKey]) ? R.byKey[domKey] : null;
  const dp = (domDef && domDef.pierce) || {};
  const validGuardClass = dp.defense ? 0 : 1;        /* 防御 ≡ 金刚盾 */
  const validReflectClass = dp.reflect ? 0 : 1;      /* 反弹 ≡ 藤甲 */
  const validJudgeClass = domKey === 'mine' ? 0 : 1; /* 八卦 ≡ 无极变速 ≡ 原型制御 ≡ 全息（地雷绕过全部架势） */
  const validTransfer = dp.transfer ? 0 : 1;
  const validAttackCounter = domKey === 'snipe' ? 1 : 0;
  return base.concat([maxBag, Math.min(1, atkSum), Math.min(1, defSum),
    validGuardClass, validReflectClass, validJudgeClass, validTransfer, validAttackCounter]);
}
const SEAT_N = 22;           /* obs3 的席位宽（旧读数指着它；obs3b 用 SEAT_NB，scene/encode 按版本取） */
const SEAT_NB = 81;
const SEAT_NC = 89;          /* obs3c：obs3b 81 + 风格摘要 8（3 聚合 + 5 个等价类有效位） */
/* 防御等价类（用户裁）：防御≡金刚盾（挡 !pierce.defense）‖ 反弹≡藤甲（挡 !pierce.reflect）
 * ‖ 八卦阵≡无极变速≡原型制御≡全息屏障（判骰/恒挡，地雷除外；无极变速只是两回合八卦）⇒ 合并。 */
const STYLE_NAMES = ['style.maxBag', 'style.atkFrac', 'style.defFrac',
  'style.valid.guardClass', 'style.valid.reflectClass', 'style.valid.judgeClass',
  'style.valid.transfer', 'style.valid.attackCounter'];          /* obs3b：14 状态 + 31 lastSkill(30 身份+1 none) + 3 目标 + 30 键 bag + 3 目标 bag */
/** 最近 K 回合的**全体**出手键 bag 与目标方向（一次反扫共用给所有活席；2^-age 衰减、/BAG_NORM 归一到 [0,1]）。
 *  ⚑ 依赖 state.js action 事件带 `target`（10-31 凌晨补的字段；旧对局记录没有 ⇒ 目标 bag 全 0，不炸）。 */
function recentAll(state, R, ids, mePid, K) {
  const ev = state.events || [];
  const need = new Map(); for (const id of ids) need.set(id, K);
  const bag = new Map(), tgt = new Map(), age = new Map(), keysSeq = new Map(), tgtsSeq = new Map();
  for (const id of ids) { bag.set(id, {}); tgt.set(id, [0, 0, 0]); age.set(id, 0); keysSeq.set(id, []); tgtsSeq.set(id, []); }   // keys：与 policy2.recentAll 同账（11-10 腿 E 抓出训练侧缺 keys/cnt ⇒ obs4 的 actsLast4/streakDef 训练时恒 0）
  for (let i = ev.length - 1; i >= 0; i--) {
    let left = 0; for (const id of ids) left += need.get(id) || 0;
    if (!left) break;
    const e = ev[i];
    if (e.type !== 'action' || e.pid == null || !need.has(e.pid) || !(need.get(e.pid) > 0)) continue;
    const a = age.get(e.pid), w = Math.pow(2, -a) / BAG_NORM;
    const bb = bag.get(e.pid); if (e.key) bb[e.key] = (bb[e.key] || 0) + w;
    const tg = tgt.get(e.pid);
    if (e.target === e.pid) tg[0] += w;                          /* 指向自己 */
    else if (e.target === mePid) tg[1] += w;                     /* 指向决策者 */
    else if (e.target != null && e.target !== e.pid) tg[2] += w; /* 指向第三者 */
    need.set(e.pid, need.get(e.pid) - 1);
    age.set(e.pid, a + 1);
    const ks = keysSeq.get(e.pid); ks.push(e.key); if (ks.length > K) ks.length = K;   // 反向扫描 ⇒ keys[0] = 最近一手
    const ts = tgtsSeq.get(e.pid); ts.push([e.target, e.target2]); if (ts.length > K) ts.length = K;
  }
  const out = new Map();
  for (const id of ids) out.set(id, { bag: bag.get(id), tgt: tgt.get(id), keys: keysSeq.get(id) || [], tgts: tgtsSeq.get(id) || [], cnt: K - (need.get(id) || 0) });
  return out;
}

/* ---- 结果类：按**事件 type** 判（自由中文 `by`/`reason` 不参与判定）---- */
const BLOCK_TYPES = ['blocked', 'curseBlock', 'cancel', 'clash'];
const NULL_TYPES = ['voided', 'voidedBy', 'rodBlock', 'cannonCountered', 'thunderRing', 'bigTChain'];
const EFFECT_TYPES = ['damage', 'heal', 'ep', 'bead', 'curse', 'mineArm', 'guardSet', 'holoSet', 'taunt', 'revive', 'vampire', 'headshot', 'hidden', 'purify', 'transfer', 'reflect'];
function outcomeBits(state, pid, keyOrIdx, v2) {
  const ev = state.events || [];
  let actAt = -1;
  if (v2) {
    actAt = typeof keyOrIdx === 'number' ? keyOrIdx : -1;
  } else {
    for (let i = ev.length - 1; i >= 0; i--) { const e = ev[i]; if (e.type === 'action' && e.pid === pid && e.key === keyOrIdx) { actAt = i; break; } }
  }
  const b = [0, 0, 0, 0, 0, 0];        /* landed blocked reflected redirected nullified prevented */
  if (actAt < 0 || actAt >= ev.length) return null;
  const a = ev[actAt];
  if (a.outcome && a.outcome !== 'ok') { b[5] = 1; return b; }
  if (!v2) {
    for (let i = actAt + 1; i < ev.length; i++) {
      const e = ev[i];
      const mine = (e.pid === pid || e.to === pid || e.from === pid || e.source === pid || e.byPid === pid || e.dest === pid ||
        (Array.isArray(e.sourceShares) && e.sourceShares.indexOf(pid) >= 0) ||
        (Array.isArray(e.byPids) && e.byPids.indexOf(pid) >= 0));
      if (!mine && e.type !== 'action') continue;
      if (e.type === 'reflect') { b[2] = 1; b[0] = 1; }
      else if (e.type === 'transfer') b[3] = 1;
      else if (BLOCK_TYPES.indexOf(e.type) >= 0) b[1] = 1;
      else if (NULL_TYPES.indexOf(e.type) >= 0) b[4] = 1;
      else if (EFFECT_TYPES.indexOf(e.type) >= 0) b[0] = 1;
    }
    return b;
  }
  /* seqOutV2：仅统计 actAt 所属这一回合的结算事件，不跨越到后续回合 */
  const subPids = new Set();
  if (a.pid != null) subPids.add(a.pid);
  for (let j = actAt - 1; j >= 0; j--) {
    const pe = ev[j];
    const isSub = pe.type === 'action' || (pe.type === 'damage' && (pe.via === 'ban' || pe.via === 'cost')) || (pe.type === 'bead' && pe.delta < 0);
    if (!isSub) break;
    if (pe.type === 'action' && pe.pid != null) {
      if (subPids.has(pe.pid)) break;
      subPids.add(pe.pid);
    }
  }
  let inSubmit = true;
  for (let i = actAt + 1; i < ev.length; i++) {
    const e = ev[i];
    const isSub = e.type === 'action' || (e.type === 'damage' && (e.via === 'ban' || e.via === 'cost')) || (e.type === 'bead' && e.delta < 0);
    if (inSubmit) {
      if (isSub) {
        const ep = e.type === 'damage' ? e.to : e.pid;
        if (ep != null && subPids.has(ep)) break;
        if (e.type === 'action' && e.pid != null) subPids.add(e.pid);
        continue;
      }
      inSubmit = false;
    }
    if (isSub || e.type === 'revive' || (e.type === 'damage' && e.via === 'dream') || (e.type === 'ep' && e.reason === '每回合回能')) break;
    if (e.type === 'reflect') { if (e.from === pid || e.to === pid) { b[2] = 1; b[0] = 1; } }
    else if (e.type === 'transfer') { if (e.from === pid || e.dest === pid || e.to === pid) b[3] = 1; }
    else if (e.type === 'blocked') {
      if (e.to === pid || e.source === pid || e.from === pid || (a.target != null && e.to === a.target) || (a.target2 != null && e.to === a.target2)) b[1] = 1;
    }
    else if (e.type === 'cancel') { if (Array.isArray(e.pids) && e.pids.indexOf(pid) >= 0) b[1] = 1; }
    else if (e.type === 'clash') { if (e.loser === pid) b[1] = 1; }
    else if (e.type === 'curseBlock') { if (e.pid === pid || e.to === pid || e.from === pid || e.source === pid) b[1] = 1; }
    else if (e.type === 'thunderRing') { if ((Array.isArray(e.pids) && e.pids.indexOf(pid) >= 0) || e.pid === pid) b[4] = 1; }
    else if (e.type === 'bigTChain') { if (e.from === pid || e.to === pid) b[4] = 1; }
    else if (NULL_TYPES.indexOf(e.type) >= 0) { if (e.pid === pid || e.to === pid) b[4] = 1; }
    else if (e.type === 'damage') { if (e.source === pid || e.attributedTo === pid || (Array.isArray(e.sourceShares) && e.sourceShares.indexOf(pid) >= 0)) b[0] = 1; }
    else if (e.type === 'curse') { if (e.owner === pid || e.pid === pid) b[0] = 1; }
    else if (EFFECT_TYPES.indexOf(e.type) >= 0) {
      if (e.pid === pid || e.source === pid || e.attributedTo === pid || e.byPid === pid || e.owner === pid || (Array.isArray(e.byPids) && e.byPids.indexOf(pid) >= 0)) b[0] = 1;
    }
  }
  return b;
}

/** 自己最近 K=4 次出手。obs3：按回合交错发射 [cat4 fam4 out4]×4（**旧路逐字不动**——尽管它与 manifest 的
 *   Q.seq|Q.out 连续块声明不对齐，那是在册消融读数的语义，动它 = 破坏可比性，账记在 10-31 回执）。
 *  obs3b：**块连续**发射 [cat4 fam4]×4 ‖ 自身键 bag 30（2^-age 衰减，与席位 bag 同公式）‖ [out4]×4
 *   ⇒ 与 manifest 的 Q.seq|Q.bag|Q.out 严格对齐（Q.id 120 全量身份被 bag 替换——用户 07:2x 拍板瘦身）。 */
function selfSeq(state, pid, R, ver, seqOutV2, bagFix) {
  const is6 = ver === 'obs6';
  const b = ver === 'obs3b' || ver === 'obs3c';
  const ev = state.events || [];
  const K = is6 ? 3 : 4;
  const acts = [];
  for (let i = ev.length - 1; i >= 0 && acts.length < K; i--) { const e = ev[i]; if (e.type === 'action' && e.pid === pid && e.key) acts.push({ e, idx: i }); }
  const per = [];   /* 每回合的三段 */
  for (let k = 0; k < K; k++) {
    const item = acts[k];
    const a = item ? item.e : null;
    if (!a) { per.push([[0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 1]]); continue; }
    const def = R.byKey[a.key] || {};
    const ci = SKILL_CLASS.indexOf(def.cat);
    const ob = outcomeBits(state, pid, seqOutV2 ? item.idx : a.key, seqOutV2);
    const landed = ob ? ob[0] : 0, blocked = ob ? (ob[1] || ob[2] || ob[3] || ob[4]) : 0;
    per.push([
      [ci === 0 ? 1 : 0, ci === 1 ? 1 : 0, ci === 2 ? 1 : 0, ci === 3 ? 1 : 0,
        R.ATK_EFFECT.indexOf(a.key) >= 0 ? 1 : 0, R.GUARD_FAMILY.indexOf(a.key) >= 0 ? 1 : 0,
        R.LIGHTNING.indexOf(a.key) >= 0 ? 1 : 0, R.REFLECTABLE.indexOf(a.key) >= 0 ? 1 : 0],
      [landed, blocked, ob && ob[4] ? 1 : 0, (!landed && !blocked) ? 1 : 0],
    ]);
  }
  if (is6) {
    const out = [];
    for (const [cf, o] of per) out.push(...cf, ...o);
    const me = state.p[pid] || {};
    const S = R.skills.length;
    const lsKey = new Array(S).fill(0);
    const lsAt = me.lastSkill ? R.skills.findIndex((s) => s.key === me.lastSkill) : -1;
    if (lsAt >= 0) lsKey[lsAt] = 1;
    const bag23 = new Array(S).fill(0);
    if (acts.length > 1) { const k1 = bagFix ? acts[1].e.key : acts[1].key; const i1 = R.skills.findIndex((s) => s.key === k1); if (i1 >= 0) bag23[i1] += 0.5; }
    if (acts.length > 2) { const k2 = bagFix ? acts[2].e.key : acts[2].key; const i2 = R.skills.findIndex((s) => s.key === k2); if (i2 >= 0) bag23[i2] += 0.25; }
    return out.concat(lsKey, [me.lastSkill ? 0 : 1], bag23);
  }
  if (!b) {
    const out = [];
    for (const [cf, o] of per) out.push(...cf, ...o);
    return out;
  }
  const s1 = [], s3 = [];
  for (const [cf, o] of per) { s1.push(...cf); s3.push(...o); }
  const ordered = new Array(R.skills.length).fill(0);
  for (let k = 0; k < acts.length; k++) {
    const at = R.skills.findIndex((s) => s.key === acts[k].e.key);
    if (at >= 0) ordered[at] += Math.pow(2, -k) / BAG_NORM;
  }
  /* ⚑ obs3b 块序 = [Q.seq 32 ‖ Q.out 16 ‖ Q.bag 30]（与 manifest 严格同序） */
  return [...s1, ...s3, ...ordered];
}

/** 局面侧部件（与候选无关 ⇒ 一次决策只算一遍；arch2 的逐席集合编码与池化都从这里取）
 *  ver：'obs3'（缺省，逐字旧路）| 'obs3b'（席位 81 + 序列 168 + 键/目标 bag）| 'obs6' */
export function scene(W, state, pid, ver, seqOutV2, bagFix) {
  const R = W.EpirusRules;
  const me = state.p[pid];
  const modeHp = (state.mode && state.mode.hp) || 3;
  /* ⚑ 分母必须走**本模式**的回合上限（引擎在 `resolve.js:1421` 读的就是 `state.mode.maxRounds`）：
   *   写死 `R.MAX_ROUNDS`=60 时，long 局里 `round` 这一维能读到 1.72（量程出界），
   *   而 `shrink` 这一维根本没有——10-30 实测 long 局 46.5% 的决策被旧 `endgame` 判成终局、真收缩只占 3.7%。 */
  const maxR = (state.mode && state.mode.maxRounds) || R.MAX_ROUNDS || 60;
  const sd = (state.mode && state.mode.suddenDeath != null) ? state.mode.suddenDeath : (R.SUDDEN_DEATH || 0);
  const alive = state.p.filter((q) => q.hp > 0);
  const g = [state.n / NMAX, alive.length / NMAX, modeHp / 5, Math.min(1, state.round / maxR),
    sd > 0 ? Math.min(1, state.round / sd) : 0];
  const priv = [Math.min(me.elec || 0, 2) / 2, Math.min(me.boom || 0, 2) / 2];
  const b = ver === 'obs3b' || ver === 'obs3c';
  const is6 = ver === 'obs6';
  /* ⚑ obs3b/obs3c：最近 K=4 回合的键/目标 bag——一次反扫共用给所有活席（含自己：自己的 bag 也是"我最近打谁"） */
  const v4 = ver === 'obs4' || ver === 'obs5';   /* obs4/obs5：全席位进 recent（含已淘汰）；sit = 局面比较 4 维 */
  let sit = null, ctx6 = null;
  if (v4 || is6) {
    const al = alive.map((q) => q.hp);
    const lead = al.length ? Math.max.apply(null, al) : 0;
    const minHp = al.length ? Math.min.apply(null, al) : 0;
    sit = [(al.filter((h2) => h2 > me.hp).length + 1) / 8, Math.max(-1, Math.min(1, (me.hp - lead) / modeHp)),
      al.reduce((a, c) => a + c, 0) / Math.max(1, al.length * modeHp), (state.n - alive.length) / 8];
    if (is6) {
      sit.push(alive.length <= 2 ? 1 : 0);
      ctx6 = { meHp: me.hp, leadHp: lead, minHp, aliveLen: alive.length };
    }
  }
  const recentMap = (b || v4 || is6) ? recentAll(state, R, (v4 ? state.p.map((q) => q.id) : alive.map((q) => q.id)), pid, is6 ? 3 : BAG_K) : null;
  const seats = [];
  let sumSt = 0, ownActSt = 0, ownExpSt = 0;
  const seatList = v4 ? state.p : alive;
  for (const q of seatList) {
    if (is6 && q.hp > 0 && q.stickers) {
      for (const st of q.stickers) if (st && st.owner === pid && st.age <= 3) { ownActSt++; if (st.age === 3) ownExpSt++; }
    }
    const rel = is6 ? [0, 0, 0, 0, 0, 0] : [0, 0, 0, 0, 0];
    if (q.id !== pid && q.hp > 0) {
      if ((me.tauntBy || []).indexOf(q.id) >= 0) rel[0] = 1;
      if ((q.tauntBy || []).indexOf(pid) >= 0) rel[1] = 1;
      if ((me.chains || []).indexOf(q.id) >= 0) rel[2] = 1;
      if (q.lastSkill === R.SK.MIRROR && q.lastTarget === pid) rel[3] = 1;
      if (q.lastTarget === pid || (is6 && q.lastTarget2 === pid)) rel[4] = 1;
      if (is6 && (me.lastTarget === q.id || me.lastTarget2 === q.id)) rel[5] = 1;
      sumSt += (q.stickers || []).length;
    }
    seats.push({ id: q.id, public: seatVec(q, pid, modeHp, R, ver, recentMap, ctx6), rel, isSelf: q.id === pid ? 1 : 0, p: q });
  }
  const sums = [Math.min(sumSt, 12) / 12];
  let selfPhase = null;
  if (is6) {
    const cp = (me.cannonCount || 0) % 3;
    let cdMax = 0; if (me.cooldown) for (const k in me.cooldown) if (me.cooldown[k] > cdMax) cdMax = me.cooldown[k];
    selfPhase = [cp === 0 ? 1 : 0, cp === 1 ? 1 : 0, cp === 2 ? 1 : 0, Math.min(cdMax, 3) / 3, sums[0], Math.min(ownActSt, 4) / 4, Math.min(ownExpSt, 4) / 4];
  }
  const seatN = is6 ? (44 + 2 * R.skills.length) : (ver === 'obs3c' ? SEAT_NC : (b ? SEAT_NB : (ver === 'obs4' || ver === 'obs5') ? 29 : SEAT_N));
  return { W, R, state, pid, me, modeHp, maxR, sd, alive, g, priv, seats, sums, sit, selfPhase, seq: selfSeq(state, pid, R, ver, seqOutV2, bagFix), SEAT_W: seatN + (is6 ? 7 : 6), seatN, ver, bagFix: bagFix ? 1 : 0 };
}
/** 由 scene 派生一个候选的部件（目标走 h_t ⇒ 这里**不再**给目标标量，除非装配平面向量） */
export function candOf(sc, cand) {
  const S = sc.W.EpirusState, R = sc.R, me = sc.me;
  const def = R.byKey[cand.key] || {};
  const cost = S.computeCost(sc.state, sc.pid, cand.key);
  const c = typeof cost.ep === 'number' ? cost.ep : (def.cost || 0);
  const ci = SKILL_CLASS.indexOf(def.cat);
  const isAoe = def.target === 'all' || cand.key === R.SK.FIRESTORM || cand.key === R.SK.MINE || cand.key === R.SK.BIG_T;
  const twoTgt = !!(cand.target2 != null || def.target2 === 'enemy');
  const dmg = (def.dmg && def.dmg.amt) || 0;
  const t1 = cand.target != null ? sc.state.p[cand.target] : null;
  const t2 = cand.target2 != null ? sc.state.p[cand.target2] : null;
  const needElec = (cost.beads && cost.beads.elec) || (!cost.ok && !me.infiniteEnergy && def.energyNeeds && def.energyNeeds.elec) || 0;
  const needBoom = (cost.beads && cost.beads.boom) || (!cost.ok && !me.infiniteEnergy && def.energyNeeds && def.energyNeeds.boom) || 0;
  const beadAfford = sc.bagFix
    ? (cand.bead === 'elec' ? Math.min(me.elec || 0, 1)
      : cand.bead === 'boom' ? Math.min(me.boom || 0, 1)
      : (((me.elec || 0) >= needElec && (me.boom || 0) >= needBoom) ? 1 : 0))
    : (cand.bead === 'elec' ? Math.min(me.elec || 0, 1) : cand.bead === 'boom' ? Math.min(me.boom || 0, 1) : (def.energyNeeds ? 0 : 1));
  const hiddenReady = ((me.chains || []).length > 0 && cand.key === R.SK.DRAIN) || (me.hp <= 1 && (me.vampire || me.nightmare));
  const oppN = sc.seats.length - 1;
  const base = [Math.min(c, 6) / 6, (def.pri || 0) / 5,
    ci === 0 ? 1 : 0, ci === 1 ? 1 : 0, ci === 2 ? 1 : 0, ci === 3 ? 1 : 0,
    def.target === 'self' ? 1 : 0, (!isAoe && !twoTgt && def.target) ? 1 : 0, (twoTgt && !isAoe) ? 1 : 0, isAoe ? 1 : 0,
    Math.min(dmg, 3) / 3, def.pierce && def.pierce.defense ? 1 : 0, def.pierce && def.pierce.reflect ? 1 : 0, def.pierce && def.pierce.transfer ? 1 : 0,
    def.continuous ? 1 : 0, def.energyNeeds ? 1 : 0, cand.bead === 'elec' ? 1 : 0, cand.bead === 'boom' ? 1 : 0,
    cost.ok ? 1 : 0, Math.max(-1, Math.min(1, (me.ep - c) / 4)), beadAfford,
    !!(t1 && dmg > 0 && dmg >= t1.hp) ? 1 : 0, dmg > 0 ? 1 : 0,
    /* ⚑ `pierceVsVisible` 只该看**决策时刻真存在且本招真能破的盾**：`baguaExtra` 是上回合架势过到本回合的唯一一位
     *   （`resolve.js:227` 的 `p.baguaExtra = !!p.guardNext`，而 `guardNext` 只由无极变速写）；
     *   `pierce.defense` 不破八卦阵，唯一能破可见 `baguaExtra` 的单体招是 `LASER_EYE`（2027-01-02 修正）。 */
    !!(t1 && t1.baguaExtra && cand.key === R.SK.LASER_EYE) ? 1 : 0,
    isAoe ? Math.max(0, oppN) / NMAX : 0, isAoe ? Math.min(sc.sums[0] * 12, 12) / 12 : 0,
    /* `endgame` = 本局真的进终局了：只剩两人 / 逼近**本模式**回合上限 / 已进入收缩掉血段 */
    (sc.alive.length <= 2 || sc.state.round >= sc.maxR - 4 || (sc.sd > 0 && sc.state.round >= sc.sd)) ? 1 : 0, hiddenReady ? 1 : 0,
    (twoTgt && cand.key === R.SK.MIRROR) ? 1 : 0, (twoTgt && cand.key !== R.SK.MIRROR) ? 1 : 0];
  const idOne = new Array(R.skills.length).fill(0);
  const at = R.skills.findIndex((s) => s.key === cand.key);
  if (at >= 0) idOne[at] = 1; else idOne[idOne.length - 1] = 1;
  return { def, c, dmg, t1, t2, base, idOne, isAoe, twoTgt, BASE_W: base.length, ID_W: idOne.length };
}
/** 目标槽标量（只给**平面向量**用；arch2 走 h_t，不吃这些） */
function targetScalars(sc, q) {
  return q ? [
    Math.max(0, q.hp) / sc.modeHp, Math.min(q.ep, 12) / 12, (q.elec || q.boom) ? 1 : 0,
    Math.min((q.stickers || []).length, 4) / 4, q.baguaExtra ? 1 : 0,
    q.fireWeakNow ? 1 : 0, q.tauntActive ? 1 : 0,
    (sc.alive.length > 1 && q.hp === Math.min(...sc.alive.map((x) => x.hp))) ? 1 : 0, (q.lastTarget === sc.pid) ? 1 : 0,
  ] : new Array(9).fill(0);
}

/** 结构化部件（= scene + candOf 的合并视图；离线尺与回归测试用它比对 flatten 一致性） */
export function parts(W, state, pid, cand) {
  const sc = scene(W, state, pid), cp = candOf(sc, cand);
  return { g: sc.g, priv: sc.priv, seats: sc.seats, sums: sc.sums, seq: sc.seq, base: cp.base, idOne: cp.idOne, t1: cp.t1, t2: cp.t2, oneOf: (q) => targetScalars(sc, q), SEAT_W: sc.SEAT_W, BASE_W: cp.BASE_W, ID_W: cp.ID_W };
}

/** 编码一个候选：返回长度 = dims(R) 的数组（离线尺用；arch2 走 scene/candOf） */
/* ===== 消融开关（第二十一段"哪几块承重"的账用的；**默认关** ⇒ 在册读数逐字不变）=====
 * 语义：把 MANIFEST 里属于这些**块**的维全写成 0（宽度不变 ⇒ 布局/死维闸/接线自证全不用改）。
 * 三条形状纪律：① 只许在装档之前设，且必须能关回去（`setAblate(null)` ⇒ 与从头到尾没开过逐字相同，selftest2 的 T17 钉这条）；
 *   ② 认不出来的块名**当场抛**（不许静默吞 ⇒ "我以为在消融、其实什么也没关"是⑩–⑯那一族病）；
 *   ③ 打印义务：任何开了它的读数都要把块名一起落盘（fit2 的 meta 里有 `ablock`）。 */
let ABLATE = null;
export function setAblate(names) {
  if (!names || !names.length) { ABLATE = null; return null; }
  ABLATE = new Set(names);
  return [...ABLATE];
}
export function ablateOn() { return ABLATE ? [...ABLATE] : null; }
export function isAblated(b) { return !!ABLATE && ABLATE.has(b); }
export function ablatableBlocks(R) { return [...new Set(manifest(R).map((r) => r.block))]; }

export function encode(W, state, pid, cand, ver) {
  if (ver == null) ver = 'obs3';
  const R = W.EpirusRules;
  const M = manifest(R, ver);
  const sc = scene(W, state, pid, ver), cp = candOf(sc, cand);
  const SN = sc.seatN;
  const out = [];
  const push = (...v) => { for (const x of v) out.push(Number.isFinite(x) ? x : 0); };
  push(...sc.g);
  const selfSeat = sc.seats.find((s) => s.isSelf) || sc.seats[0];
  push(...selfSeat.public, ...sc.priv);
  const opps = sc.seats.filter((s) => !s.isSelf);
  const mean = new Array(SN).fill(0), max = new Array(SN).fill(0);
  for (const s of opps) { for (let j = 0; j < SN; j++) { mean[j] += s.public[j] / Math.max(1, opps.length); if (s.public[j] > max[j]) max[j] = s.public[j]; } }
  push(...mean, ...max, ...sc.sums);
  const relAny = [0, 0, 0, 0, 0];
  for (const s of opps) for (let j = 0; j < 5; j++) if (s.rel[j]) relAny[j] = 1;
  push(...relAny);
  push(...sc.seq);
  push(...cp.base);
  push(cp.t1 ? 1 : 0, ...targetScalars(sc, cp.t1));
  push(cp.t2 ? 1 : 0, ...targetScalars(sc, cp.t2), (cp.t1 && cp.t2) ? Math.abs(cp.t1.hp - cp.t2.hp) / sc.modeHp : 0);
  push(...cp.idOne);
  if (out.length !== M.length) throw new Error('obs3 布局不自洽（' + ver + '）：拼出 ' + out.length + ' 列 ‖ MANIFEST 声明 ' + M.length + ' 列 ⇒ 差 ' + (out.length - M.length) + ' 列（这条就是 1584 死权重那次的守卫）');
  if (ABLATE) {
    const seen = {};
    for (let i = 0; i < out.length; i++) { const b = M[i].block; if (ABLATE.has(b)) { out[i] = 0; seen[b] = (seen[b] || 0) + 1; } }
    for (const b of ABLATE) if (!seen[b]) throw new Error('消融的块名 `' + b + '` 在 MANIFEST 里不存在 ⇒ 这一路根本没关任何东西（别拿"关掉后没变化"当结论）');
  }
  return out;
}
export { SEAT_N };
