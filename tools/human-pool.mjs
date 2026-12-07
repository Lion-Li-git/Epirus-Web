/* 人类形状对手池（§E152e 的产物 → §E155/§E157/§E168 的共用单一来源）
 *
 * 为什么要单独成一个 `tools/` 模块（09-30 夜班 §E168）：这台"按经验分布抽样"的对手此前**只住在 `docs/artifacts/e155-humanpool.mjs` 里**。
 *   今晚要把"风格代价"（蓄能 / 电磁炮 / 防御占比 / 集中度）从脚本桌复量到人类形状桌，就必须让**度量**（`tools/behavior-profile.mjs` 的 `tallyPick`）
 *   与**对手**（这里）都只有一份实现；把采样器抄进新仪器 = 本仓"两份同构实现必漂移"的第六次诱惑，而且漂移正好落在我自己最关心的那几列上。
 *
 * 口径（照抄 §E155 那台仪器的原始算法，不改一个字节语义）：
 *   条件键 = `钱档(0..5)/是否富有(≥5ep)/上一手的显示名`；抽不到可负担的卡 ⇒ 最多重试 8 次后退回 `ジ`；
 *   指向 = `next`（打下一位，机械）‖ `rand`（活席里随机指）——两张形状桌的差别只在指向规则。
 * ⚠ 它是**粗模型**：来自 56 局 / ~997 个决策的人类日志，不会针对你调整 ⇒ 只当"人类这种打法"的代理，别当真人。
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const HB_FILE_DEFAULT = 'docs/artifacts/human-behavior.json';

/* ---- 经验分布 → 按条件索引的采样表（键里剥掉席位：要的是"人类这种打法"，不是"1 号位那个人"） ---- */
export function loadPool(W, src, file) {
  const R = W.EpirusRules;
  const HB = JSON.parse(readFileSync(join(ROOT, file || HB_FILE_DEFAULT), 'utf8'));
  if (!HB[src]) throw new Error('human-behavior.json 里没有这一份分布：' + src + '（键有：' + Object.keys(HB).join(',') + '）');
  const BY_NAME = {}, KEY2NAME = {};
  for (const c of (R.skills || [])) { if (c && c.name) BY_NAME[c.name] = c; if (c && c.key) KEY2NAME[c.key] = c.name; }
  const POOL = {}; let tot = 0;
  for (const k in HB[src]) {
    const cond = k.replace(/^S\d+@/, '');
    POOL[cond] = POOL[cond] || {};
    for (const card in HB[src][k]) { POOL[cond][card] = (POOL[cond][card] || 0) + HB[src][k][card]; tot += HB[src][k][card]; }
  }
  const MARG = {};
  for (const c in POOL) for (const card in POOL[c]) MARG[card] = (MARG[card] || 0) + POOL[c][card];
  return { POOL, MARG, BY_NAME, KEY2NAME, tot: tot, conds: Object.keys(POOL).length, games: HB.games, src: src };
}

export function condOf(pool, state, pid) {
  const p = state.p[pid];
  return [Math.min(5, (p.ep || 0) >> 1), (p.ep || 0) >= 5 ? 1 : 0, pool.KEY2NAME[p.lastSkill] || '-'].join('/');
}
export function sampleDist(dist, rnd) {
  let tot = 0; for (const k in dist) tot += dist[k];
  if (!tot) return 'ジ';
  let x = rnd() * tot;
  for (const k in dist) { x -= dist[k]; if (x <= 0) return k; }
  return 'ジ';
}
/* 造一个"人类形状"的 chooser：签名与引擎的 chooser 一致（state, pid, legal）⇒ pick，
   随机流**由调用方注入**（两臂要面对同一串抽样 ⇒ rng 必须按 seed 造，不能用 Math.random）。 */
export function makeMimic(W, pool, tgt, rnd) {
  const R = W.EpirusRules;
  const st = { hit: 0, miss: 0 };
  const fn = function (state, pid, legal) {
    const aff = legal.filter(l => l.affordable);
    const okKey = {}; for (const l of aff) okKey[l.key] = 1;
    const dist = pool.POOL[condOf(pool, state, pid)] || pool.MARG;
    for (let tries = 0; tries < 8; tries++) {
      const card = sampleDist(dist, rnd);
      const def = pool.BY_NAME[card];
      if (def && okKey[def.key]) {
        let tg = null;
        if (tgt === 'rand') {
          const alive = [];
          for (let i = 0; i < state.p.length; i++) if (i !== pid && state.p[i].hp > 0) alive.push(i);
          tg = alive.length ? alive[Math.floor(rnd() * alive.length)] : null;
        } else {
          tg = (pid + 1) % state.p.length;
          if (!state.p[tg] || state.p[tg].hp <= 0) tg = pid;
        }
        st.hit++;
        return { key: def.key, target: (def.key === R.SK.JI || def.target === 'self' || tg == null) ? null : tg };
      }
    }
    st.miss++;
    return { key: R.SK.JI, target: null };
  };
  fn.stats = st;          /* 命中条件分布 / 8 次都抽不到而退回 ジ —— 仪器要把"这个池子到底有多吃得上条件"印出来 */
  return fn;
}

/* 规则理解型人类替身（§2026-11-18 · 2026-12-07 规则强度补全）：
 * 结合规则真值（血量归一化 / 穿透矩阵 / 藤甲反+火弱 / 原型制御 / 转移伤害 / 无极变速 /
 * 挑衅破环与白打 / 贴贴→天火 / 镜面复制 / 蓄能珠兑现 / 净化 / 过载炮相位）与真人节奏；
 * 仅读取状态字段（修复旧版 rodTurns/mine 字段名错位），不修改 `makeMimic` 口径，D209 不受影响。 */
export function makeRuleHuman(W, opts, rnd) {
  const R = W.EpirusRules;
  const SK = R.SK;
  const GUARD_SET = new Set(R.GUARD_FAMILY || [SK.GUARD, SK.REFLECT, SK.BAGUA, SK.SHIFT, SK.JINSHIELD, SK.ARMOR, SK.PROTO, SK.HOLO]);
  const SOFT_GUARD = new Set([SK.GUARD, SK.BAGUA, SK.SHIFT, SK.JINSHIELD]);
  const REFLECT_SET = new Set([SK.REFLECT, SK.ARMOR]);
  const MINI_IMMUNE = new Set(R.MINI_T_IMMUNE || [SK.GUARD, SK.REFLECT, SK.PROTO]);
  const MIRROR_COPYABLE = new Set([SK.BIG_T, SK.RAILGUN, SK.DUAL_GUN, SK.SNIPE, SK.TANK, SK.SWORD, SK.CANNON, SK.FIRESTORM, SK.ARMOR, SK.RING, SK.CHARGE]);
  const cfg = Object.assign({ ringBias: 0.72, rodBias: 0.72, chargeBias: 0.45 }, opts || {});
  const rand = typeof rnd === 'function' ? rnd : Math.random;
  const st = { hits: {}, total: 0 };
  const ret = function (key, target, target2, bead) {
    st.total++;
    st.hits[key] = (st.hits[key] || 0) + 1;
    return { key, target: target == null ? null : target, target2: target2 == null ? null : target2, bead: bead || null };
  };

  /** Pick first alive target matching optional filter predicate (prefers unshielded foes). */
  function pickFoe(list, pred) {
    for (let i = 0; i < list.length; i++) if (!pred || pred(list[i])) return list[i];
    return null;
  }

  /** Pick the best lethal or offensive strike without feeding into last-turn immunity. */
  function pickPiercingStrike(aff, me, ranked, includeGun, cheapFirst) {
    if (cheapFirst) {
      const tGun = pickFoe(ranked, (q) => !GUARD_SET.has(q.lastSkill));
      if (aff(SK.GUN) && tGun) return { key: SK.GUN, target: tGun.id };
    }
    const tSword = pickFoe(ranked, (q) => !SOFT_GUARD.has(q.lastSkill) && q.lastSkill !== SK.PROTO && q.lastSkill !== SK.HOLO);
    const tTank = pickFoe(ranked, (q) => !REFLECT_SET.has(q.lastSkill) && q.lastSkill !== SK.PROTO && q.lastSkill !== SK.HOLO);
    const tSnipe = pickFoe(ranked, (q) => q.lastSkill !== SK.PROTO && q.lastSkill !== SK.HOLO);
    if (!cheapFirst && aff(SK.SNIPE) && tSnipe) return { key: SK.SNIPE, target: tSnipe.id };
    if ((me.elec || 0) > 0 && aff(SK.RAILGUN) && tSnipe) return { key: SK.RAILGUN, target: tSnipe.id };
    if ((me.boom || 0) > 0 && me.lastSkill !== SK.LASER_EYE && aff(SK.LASER_EYE)) {
      const tLas = pickFoe(ranked, (q) => GUARD_SET.has(q.lastSkill)) || ranked[0];
      if (tLas) return { key: SK.LASER_EYE, target: tLas.id };
    }
    if (aff(SK.SWORD) && tSword) return { key: SK.SWORD, target: tSword.id };
    if (aff(SK.TANK) && tTank) return { key: SK.TANK, target: tTank.id };
    if (aff(SK.SNIPE) && tSnipe) return { key: SK.SNIPE, target: tSnipe.id };
    if (includeGun) {
      const tGun = pickFoe(ranked, (q) => !GUARD_SET.has(q.lastSkill));
      if (aff(SK.GUN) && tGun) return { key: SK.GUN, target: tGun.id };
    }
    return null;
  }

  const fn = function (state, pid, legal) {
    const me = state && state.p && state.p[pid];
    if (!me) return ret(SK.JI);
    const ok = {};
    for (const l of (legal || [])) if (l && l.affordable) ok[l.key] = l;
    const aff = function (k) { return !!ok[k]; };
    const opps = [];
    for (let i = 0; i < state.p.length; i++) {
      const q = state.p[i];
      if (i !== pid && q && q.hp > 0) opps.push(q);
    }
    if (!opps.length) return ret(SK.JI);

    const initHp = (state.mode && state.mode.hp) || 3;
    const drainCap = (state.mode && state.mode.drainHpMax != null) ? state.mode.drainHpMax : 1;
    const threatOf = function (q) {
      let s = (q.ringStreak || 0) * 6 + (q.ep || 0) * 1.3 + ((q.elec || 0) ? 5 : 0) + ((q.boom || 0) ? 3 : 0);
      if ((q.hp || 0) <= 1.5) s += 3.5;
      else if (q.hp >= 4) s += 1.5;
      if (q.lastTarget === pid || q.lastTarget2 === pid) s += 2.5;
      if (q.fireWeakNow) s += 2;
      if ((q.stickers || []).length > 0) s += 0.75;
      return s;
    };
    const ranked = opps.slice().sort(function (a, b) {
      return (threatOf(b) + rand() * 0.35) - (threatOf(a) + rand() * 0.35);
    });
    const topThreat = ranked[0];
    const hp1 = ranked.filter(function (q) { return q.hp <= 1; });
    const hp2 = ranked.filter(function (q) { return q.hp <= 2; });
    let maxFoeEp = 0, richFoes = 0, bigTFoes = 0, elecFoes = 0, guardFoes = 0, aimedAtMe = 0, miniThreatFoes = 0;
    for (const q of opps) {
      const e = q.ep || 0;
      if (e > maxFoeEp) maxFoeEp = e;
      if (e >= 2 || (q.elec || 0) > 0 || (q.boom || 0) > 0) richFoes++;
      if (e >= 5) bigTFoes++;
      if ((q.elec || 0) > 0) elecFoes++;
      if (e >= 2 && !(q.rodGuard > 0)) miniThreatFoes++;
      if (GUARD_SET.has(q.lastSkill)) guardFoes++;
      if ((q.lastTarget === pid || q.lastTarget2 === pid) && (e >= 1 || (q.elec || 0) > 0)) aimedAtMe++;
    }
    const disabledAny = me.cooldown && Object.keys(me.cooldown).some(function (k) { return (me.cooldown[k] || 0) > 0; });
    const cannonPhase = ((me.cannonCount || 0) % 3) + 1;
    const myStickers = (function () {
      let n = 0;
      for (const q of opps) for (const s of (q.stickers || [])) if (s && s.owner === pid && (s.age || 0) <= 3) n++;
      return n;
    })();
    const hasExtraShield = !!(me.guardNext || me.baguaExtra);
    const inCriticalHp = me.hp <= 1 || (initHp >= 4 && me.hp <= 2);
    const highThreatField = bigTFoes >= 1 || elecFoes >= 1 || (opps.length >= 2 && richFoes >= 2) || aimedAtMe >= 1;

    /* ① 被挑衅时优先打不被反/不送命的合法进攻卡 */
    if (me.tauntActive) {
      const taunter = (me.tauntBy && me.tauntBy.find(function (id) { return state.p[id] && state.p[id].hp > 0; })) ?? topThreat.id;
      const tObj = state.p[taunter] || topThreat;
      const order = [SK.LASER_EYE, SK.RAILGUN, SK.SNIPE, SK.TANK, SK.SWORD, SK.CANNON, SK.DRAIN, SK.GUN];
      for (const k of order) {
        if (!aff(k)) continue;
        if (k === SK.GUN && GUARD_SET.has(tObj.lastSkill)) continue;
        if (k === SK.TANK && REFLECT_SET.has(tObj.lastSkill)) continue;
        if (k === SK.SWORD && SOFT_GUARD.has(tObj.lastSkill)) continue;
        return ret(k, tObj.id);
      }
      if (aff(SK.DUAL_GUN) && ranked.length >= 2) {
        const second = ranked.find(function (q) { return q.id !== tObj.id; }) || ranked[1];
        return ret(SK.DUAL_GUN, tObj.id, second.id);
      }
    }

    /* ② 净化清负态（符咒≥2 / 残血清负态与藤甲火弱 / 禁用解封） */
    if (aff(SK.PURIFY) && ((me.stickers || []).length >= 2 ||
        ((me.stickers || []).length >= 1 && (me.hp <= 2 || disabledAny)) ||
        (me.fireWeakNow && me.hp <= 2 && richFoes >= 1))) {
      return ret(SK.PURIFY);
    }

    /* ③ 残血斩杀 & 低血摄魂回血（按模式实际 drainCap 启用） */
    if (hp1.length) {
      const killHit = pickPiercingStrike(aff, me, hp1, true, true);
      if (killHit) return ret(killHit.key, killHit.target);
    }
    if (me.hp <= drainCap && aff(SK.DRAIN)) {
      const tDrain = pickFoe(ranked, (q) => !GUARD_SET.has(q.lastSkill));
      if (tDrain) return ret(SK.DRAIN, tDrain.id);
    }

    /* ④ 有能量珠优先兑现（珠仅留 1 回合，过期即浪费） */
    if ((me.elec || 0) > 0 && aff(SK.RAILGUN)) {
      const t = pickFoe(hp2, (q) => q.lastSkill !== SK.PROTO && q.lastSkill !== SK.HOLO)
        || pickFoe(ranked, (q) => q.lastSkill !== SK.PROTO && q.lastSkill !== SK.HOLO)
        || topThreat;
      return ret(SK.RAILGUN, t.id);
    }
    if ((me.boom || 0) > 0 && me.lastSkill !== SK.LASER_EYE && aff(SK.LASER_EYE)) {
      const guarded = pickFoe(ranked, (q) => GUARD_SET.has(q.lastSkill)) || topThreat;
      return ret(SK.LASER_EYE, guarded.id);
    }

    /* ⑤ 斩杀/收残与大雷/聚能环核心雪球（避免被低效杂卡打断攒环与大雷节奏） */
    const kill2 = pickFoe(hp2, (q) => q.lastSkill !== SK.PROTO && q.lastSkill !== SK.HOLO);
    if (aff(SK.BIG_T) && (kill2 || (me.ep || 0) >= 6 || (me.ringStreak || 0) === 0)) {
      const btTarget = kill2
        || pickFoe(ranked, (q) => (q.ringStreak || 0) >= 1 || (q.ep || 0) >= 3)
        || topThreat;
      if (btTarget) return ret(SK.BIG_T, btTarget.id);
    }
    if ((me.ringStreak || 0) >= 1 && (me.ringStreak || 0) < 5 && (me.ep || 0) < 12 && aff(SK.RING)) {
      return ret(SK.RING);
    }

    /* ⑥ 残血保命（大雷/电珠威胁交避雷针或原型制御/转移，普通威胁交零费反弹或防御） */
    if (aff(SK.ROD) && (bigTFoes >= 1 || elecFoes >= 1) && !(me.rodGuard > 0) && inCriticalHp && rand() < cfg.rodBias) {
      return ret(SK.ROD);
    }
    if (me.hp <= 1 && richFoes >= 1 && !hasExtraShield) {
      if ((bigTFoes >= 1 || elecFoes >= 1) && aff(SK.PROTO)) return ret(SK.PROTO);
      if (aff(SK.TRANSFER) && (aimedAtMe >= 1 || bigTFoes >= 1) && !GUARD_SET.has(topThreat.lastSkill) && rand() < 0.45) {
        return ret(SK.TRANSFER, topThreat.id);
      }
      if (me.lastSkill !== SK.REFLECT && aff(SK.REFLECT) && rand() < 0.7) return ret(SK.REFLECT);
      if (me.lastSkill !== SK.GUARD && aff(SK.GUARD)) return ret(SK.GUARD);
    }

    /* ⑦ 2人局(1v1)快节奏博弈 vs 多人局聚能环启动 + 断环 + 盈余集火 */
    if (opps.length === 1) {
      const opp = topThreat;
      const duelAttack = pickPiercingStrike(aff, me, ranked, (me.ep || 0) >= 2 || GUARD_SET.has(opp.lastSkill) || (opp.ep || 0) >= 2, false);
      if (me.hp <= 2 && (opp.ep || 0) >= 1 && !hasExtraShield) {
        if ((opp.ep || 0) >= 5 && aff(SK.PROTO)) return ret(SK.PROTO);
        if (opp.lastSkill !== SK.SWORD && opp.lastSkill !== SK.SNIPE && me.lastSkill !== SK.REFLECT && aff(SK.REFLECT) && rand() < 0.45) return ret(SK.REFLECT);
      }
      if (duelAttack && ((me.ep || 0) >= 2 || !GUARD_SET.has(opp.lastSkill) && rand() < 0.65)) {
        return ret(duelAttack.key, duelAttack.target);
      }
      if (aff(SK.RING) && (me.ep || 0) >= 3 && me.hp >= 2 && (me.ringStreak || 0) === 0 && rand() < 0.5) return ret(SK.RING);
      if (aff(SK.JI)) return ret(SK.JI);
    }
    if (aff(SK.RING) && (me.ep || 0) >= 3 && me.hp >= 2 && (me.ringStreak || 0) === 0 && rand() < 0.92) {
      return ret(SK.RING);
    }
    if (aff(SK.MINI_T) && (me.ringStreak || 0) === 0) {
      const ch = pickFoe(ranked, (q) => (q.ringStreak || 0) >= 1 && !MINI_IMMUNE.has(q.lastSkill) && !(q.rodGuard > 0));
      if (ch) return ret(SK.MINI_T, ch.id);
    }
    if (aff(SK.SNIPE) && (me.ep || 0) >= 4) {
      const tSn = pickFoe(ranked, (q) => q.lastSkill !== SK.PROTO && q.lastSkill !== SK.HOLO);
      if (tSn) return ret(SK.SNIPE, tSn.id);
    }
    if (aff(SK.DUAL_GUN) && opps.length >= 2 && (me.ep || 0) >= 4) {
      const clean = ranked.filter(function (q) { return !REFLECT_SET.has(q.lastSkill) && !GUARD_SET.has(q.lastSkill); });
      if (clean.length >= 2) return ret(SK.DUAL_GUN, clean[0].id, clean[1].id);
    }
    if (aff(SK.MIRROR) && opps.length >= 2 && (me.ep || 0) >= 5 && rand() < 0.5) {
      const hiMirror = new Set([SK.BIG_T, SK.RAILGUN, SK.DUAL_GUN, SK.SNIPE]);
      const src = pickFoe(opps, (q) => hiMirror.has(q.lastEffSkill || q.lastSkill));
      const dst = src && pickFoe(ranked, (q) => q.id !== src.id && q.lastSkill !== SK.PROTO && q.lastSkill !== SK.HOLO);
      if (src && dst) return ret(SK.MIRROR, src.id, dst.id);
    }
    if (aff(SK.FIRESTORM) && myStickers >= 2) return ret(SK.FIRESTORM);
    if (aff(SK.JI)) return ret(SK.JI);
    return ret((legal && legal[0] && legal[0].key) || SK.JI);
  };
  fn.stats = st;
  return fn;
}

/* ---- 自证夹具（门 D209 跑它；形状照 D202/D203 的规矩：合成输入 + 手算值，不跑真引擎 ⇒ <1 秒） ---- */
export function selfTest(mulberry32) {
  const errs = [];
  const R = { SK: { JI: 'ji' }, skills: [
    { name: '枪', key: 'gun', target: 'other' }, { name: '雷', key: 'miniT', target: 'other' }, { name: 'ジ', key: 'ji' }
  ] };
  const W = { EpirusRules: R };
  const pool = { POOL: { '3/0/枪': { '枪': 3, '雷': 1 } }, MARG: { '枪': 1 }, KEY2NAME: { gun: '枪' }, BY_NAME: {
    '枪': R.skills[0], '雷': R.skills[1], 'ジ': R.skills[2] } };
  const mkState = () => ({ p: [{ hp: 5, ep: 6, lastSkill: 'gun' }, { hp: 5 }, { hp: 0 }, { hp: 5 }, { hp: 5 }] });
  const legal = [{ key: 'gun', affordable: true }, { key: 'miniT', affordable: true }, { key: 'ji', affordable: true }];
  /* 手算 1：条件键 = 钱档 3（ep 6>>1=3，上限 5）/ 富有 1（≥5）/ 上一手"枪" ⇒ 命中 POOL['3/1/枪']？
     故意写成"键不对得上"的形状，检查**回退到边际分布**这条路径。 */
  const cond = condOf(pool, { p: [{ hp: 5, ep: 6, lastSkill: 'gun' }] }, 0);
  if (cond !== '3/1/枪') errs.push('条件键算成 ' + cond + '，手算应为 3/1/枪（ep6→档3、≥5⇒富有1、上一手 gun→枪）');
  /* 手算 2：分布 {枪:3, 雷:1} ⇒ rnd=0.5 应取到"枪"（累计 3/4=0.75 > 0.5）；rnd=0.9 应取"雷" */
  if (sampleDist(pool.POOL['3/0/枪'], () => 0.5) !== '枪') errs.push('rnd=0.5 在手算分布 {枪:3,雷:1} 上应取"枪"');
  if (sampleDist(pool.POOL['3/0/枪'], () => 0.9) !== '雷') errs.push('rnd=0.9 应取"雷"（累计到 4/4）');
  if (sampleDist({}, () => 0.1) !== 'ジ') errs.push('空分布必须退回 ジ，而不是返回 undefined');
  /* 手算 3：`next` 指向 ⇒ pid=0 打 1 号位（与 rnd 无关）
     注意 cond 键是 `3/1/枪` 而表里只有 `3/0/枪` ⇒ 这一条**同时**验到"键对不上就回退边际分布"那条路（MARG = {枪:1} ⇒ 必然抽到"枪"）。 */
  const a = makeMimic(W, pool, 'next', () => 0.1)(mkState(), 0, legal);
  if (a.key !== 'gun' || a.target !== 1) errs.push('next 指向：手算应为 gun→1，实测 ' + JSON.stringify(a));
  /* 手算 4：`rand` 指向要**消耗两次** rnd（先抽卡、再指人）⇒ 用序列流 [0.1, 0.5]：
     第二次 0.5 × 活席列表 [1,3,4]（2 号位已死、不许进列表）= 1.5 ⇒ floor=1 ⇒ 席位 **3**。 */
  const seq = (function (xs) { let i = 0; return function () { const v = xs[i % xs.length]; i++; return v; }; })([0.1, 0.5]);
  const b = makeMimic(W, pool, 'rand', seq)(mkState(), 0, legal);
  if (b.key !== 'gun' || b.target !== 3) errs.push('rand 指向：活席 [1,3,4] × rnd 序列 [0.1,0.5] ⇒ 手算应取 index1 = 席位 3，实测 ' + JSON.stringify(b));
  /* 手算 5：条件键**对得上**时必须走那张表，不许偷偷走边际（这一条专门抓"键格式改错了但结果看起来还行"） */
  const pool2 = { POOL: { '3/1/枪': { '雷': 4 } }, MARG: { '枪': 1 }, KEY2NAME: { gun: '枪' },
    BY_NAME: { '枪': R.skills[0], '雷': R.skills[1], 'ジ': R.skills[2] } };
  const c = makeMimic(W, pool2, 'next', () => 0.1)(mkState(), 0, legal);
  if (c.key !== 'miniT') errs.push('条件键命中时不该回退边际分布：实测 ' + JSON.stringify(c));
  /* 反空转：如果 rnd 一次都没被调用（采样根本没跑），上面几条会全对不上 ⇒ 这里显式数一次 */
  let calls = 0;
  const counting = () => { calls++; return 0.1; };
  makeMimic(W, pool, 'next', counting)(mkState(), 0, legal);
  if (calls === 0) errs.push('mimic 一次都没调用随机流 ⇒ 夹具在空转（负对照不许空转）');
  return errs;
}
