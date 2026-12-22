// Shared pure helpers for per-cast and game-window skill-value calibers (single source of truth).
// Imported by probe-rare-value.mjs, probe-shield-value.mjs, and pool-skill-report.mjs.
import { sandbox, rejectUnknownFlags } from './audit-lib.mjs';
import { classifyDefenseWindow, defenseQuality } from './defense-quality.mjs';

export function isNonTransferableIncoming(e, rules, victim) {
  if (!e || e.to !== victim || !['damage', 'blocked', 'reflect'].includes(e.type)) return false;
  const via = e.via;
  if (!via) return false;
  if (via === rules.SK.TANK || via === rules.SK.BIG_T) return true;
  const def = rules.byKey[via];
  return !!(def && def.pierce && def.pierce.transfer);
}

export function isTransferableThreat(e, rules, victim) {
  if (!e || e.to !== victim || !['damage', 'blocked', 'reflect'].includes(e.type)) return false;
  const via = e.via;
  if (!via || via === 'mine' || via === 'taunt' || via === 'dream' || via === 'hop' || via === 'focusCannon' || via === 'end') return false;
  const def = rules.byKey[via];
  if (!def) return false;
  if (via === rules.SK.BIG_T) return false;
  return !(def.pierce && def.pierce.transfer);
}

export function blockPoints(rules, via) {
  const HIGH_ONLY = new Set([rules.SK.SNIPE, rules.SK.RAILGUN, rules.SK.CANNON, rules.SK.FIRESTORM]);
  return HIGH_ONLY.has(via) ? 1 : 0.5;
}

// Match the landed damage event on te.dest corresponding to a `transfer` event (`from`, `dest`, `via`).
export function matchTransferDestDamage(events, te, usedIdx) {
  if (!te || te.dest == null) return null;
  const src = te.from != null ? te.from : null;
  for (let i = 0; i < events.length; i++) {
    if (usedIdx && usedIdx.has(i)) continue;
    const e = events[i];
    if (!e || e.type !== 'damage' || e.to !== te.dest || e.via !== te.via) continue;
    const sameSrc = src == null
      ? (e.source == null && e.attributedTo == null)
      : (e.source === src || e.attributedTo === src || (Array.isArray(e.sourceShares) && e.sourceShares.includes(src)));
    if (!sameSrc) continue;
    if (usedIdx) usedIdx.add(i);
    return e;
  }
  return null;
}

export function isHoloLethalSaved({ hp0, healedHp = 0, actualDmg = 0, blockedHp = 0, diedInRound = false }) {
  if (!(blockedHp > 0) || !(hp0 > 0) || diedInRound) return false;
  return hp0 + Math.max(0, healedHp) - Math.max(0, actualDmg) - blockedHp <= 0;
}

// Same value bucket definition as probe-minit-effectiveness.mjs
export function miniTScoreBucket(R, key) {
  const def = R && R.byKey && R.byKey[key];
  if (!def) return { tier: 'low', pts: 0 };
  if (key === R.SK.RING || key === R.SK.LASER_EYE) return { tier: 'high', pts: 2 };
  const ep = typeof def.cost === 'number' ? def.cost : 0;
  if (ep >= 3) return { tier: 'high', pts: 2 };
  if (ep === 2) return { tier: 'mid', pts: 1 };
  return { tier: 'low', pts: 0 };
}

function newDefBucket() {
  return { use: 0, eff: 0, part: 0, idle: 0 };
}

export function createPerCastAcc() {
  return {
    transfer: { use: 0, effectiveUse: 0, voided: 0, noIncoming: 0, noTransferableIncoming: 0, failedExecution: 0, savedHp: 0, destDamaged: 0 },
    railgun: { use: 0, effectiveUse: 0, voided: 0, rodBlocked: 0, blocked: 0, redirected: 0, damage: 0 },
    drain: { use: 0, success: 0, voided: 0, blocked: 0, redirect: 0, targetDamage: 0, heal: 0, chainDamage: 0 },
    proto: { use: 0, active: 0, effective: 0, voided: 0, blocked: 0, blockedNormal: 0, blockedHigh: 0, blockedHp: 0, reflects: 0, reflectHp: 0, points: 0 },
    holo: { use: 0, active: 0, effective: 0, voided: 0, blocked: 0, blockedNormal: 0, blockedHigh: 0, blockedHp: 0, reflects: 0, reflectHp: 0, points: 0,
      wastedOrdinary: 0, wastedNoAction: 0, wastedPrep: 0, wastedDefense: 0, redundantSelfProto: 0, ambiguousHolo: 0, lethalSaved: 0, targetDied: 0 },
    // Batch 1 skills: cannon, bigT, laserEye, miniT, mine + 6 conventional defense cards
    cannon: { use: 0, countered: 0, voided: 0, landed: 0, blocked: 0, redirected: 0, damage: 0, epDrained: 0, selfEpPaid: 0, selfHpPaid: 0, phase1: 0, phase2: 0, phase3: 0 },
    bigT: { use: 0, voided: 0, rodBlocked: 0, blocked: 0, damage: 0, directDmg: 0, chainDmg: 0, voids: 0, bans: 0 },
    laserEye: { use: 0, voided: 0, layers: 0, damage: 0, focusTargetDmg: 0, pureBreak: 0, pureDmg: 0, focusHits: 0, score: 0 },
    miniT: { use: 0, interrupted: 0, rodBlocked: 0, immune: 0, voided: 0, highVal: 0, midVal: 0, lowVal: 0, points: 0 },
    mine: { use: 0, arm: 0, overwritten: 0, triggeredDirect: 0, triggeredIndirect: 0, expired: 0, purified: 0, stillArmed: 0, interrupted: 0, damage: 0, directDmg: 0, indirectShareDmg: 0, fireWeakBonus: 0 },
    guard: newDefBucket(),
    bagua: { ...newDefBucket(), blocked: 0 },
    shift: { ...newDefBucket(), r2Active: 0, r2Blocked: 0, r2Idle: 0 },
    reflect: { ...newDefBucket(), reflects: 0, reflectHp: 0, reflectLandedDmg: 0 },
    jinshield: { ...newDefBucket(), procHits: 0, procDmg: 0, procBlocked: 0, procRedirected: 0 },
    armor: { ...newDefBucket(), reflects: 0, reflectHp: 0, fireBonusHits: 0, fireBonusDmg: 0 },
    // Batch 2 skills: mirror, ring, purify, taunt, snipe, dualGun, rod, tank, sword
    mirror: { use: 0, voided: 0, noEffect: 0, cycleInvalid: 0, effective: 0, cheapCopy: 0, richCopy: 0, copyResolved: 0, copiedCostSum: 0, hiddenOrOther: 0 },
    ring: { use: 0, chains: 0, voided: 0, epPaid: 0, epGained: 0, oneTurnAbort: 0, len2Chains: 0, len3PlusChains: 0, totalChainLen: 0 },
    purify: { use: 0, voided: 0, effective: 0, empty: 0, zeroCurse: 0, cursesCleared: 0, healHp: 0, clearedBan: 0, clearedFireWeak: 0, clearedTauntPending: 0, selfBuffLost: 0 },
    taunt: { use: 0, voided: 0, landed: 0, penalized: 0, forcedAttack: 0, casterDeadWasted: 0, purifiedOrDied: 0 },
    snipe: { use: 0, interruptedByAtk: 0, voidedOther: 0, landed: 0, blocked: 0, redirected: 0, damage: 0, headshots: 0 },
    dualGun: { use: 0, voided: 0, damage: 0, shotsLanded: 0, blocked: 0, reflects: 0, redirected: 0 },
    rod: { use: 0, voided: 0, modeA: 0, modeABlocked: 0, modeADmg: 0, modeB: 0, modeBTriggered: 0, modeBExpired: 0, modeBPurified: 0 },
    tank: { use: 0, voided: 0, damage: 0, blocked: 0, fireWeakHits: 0, neededPierced: 0, unneeded2Ep: 0 },
    sword: { use: 0, voided: 0, damage: 0, blocked: 0, redirected: 0, neededPierced: 0, unneeded2Ep: 0 },
  };
}

export function scoreRoundPerCast(A, R, w, me, snap, creditShareFn) {
  const act = w.find(e => e.type === 'action' && e.pid === me && e.outcome === 'ok');
  const actualKey = act ? act.key : null;
  if (!actualKey) return;
  const actTarget = act && act.target != null ? act.target : (snap && snap.target != null ? snap.target : null);
  const voided = w.some(e => e.type === 'voided' && e.pid === me && e.by !== actualKey);

  if (actualKey === R.SK.TRANSFER) {
    A.transfer.use++;
    const transferEvents = !voided && actTarget != null
      ? w.filter(e => e.type === 'transfer' && e.to === me && e.dest === actTarget)
      : [];
    const saved = transferEvents.reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
    const missed = w.filter(e => isTransferableThreat(e, R, me)).reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
    const nonTrans = w.filter(e => isNonTransferableIncoming(e, R, me)).reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
    A.transfer.savedHp += saved;
    if (voided) A.transfer.voided++;
    else if (saved > 0) A.transfer.effectiveUse++;
    else if (missed > 0) A.transfer.failedExecution++;
    else if (nonTrans > 0) A.transfer.noTransferableIncoming++;
    else A.transfer.noIncoming++;
    const usedDmgIdx = new Set();
    for (const te of transferEvents) {
      const dd = matchTransferDestDamage(w, te, usedDmgIdx);
      if (dd) A.transfer.destDamaged += Math.max(0, dd.amt || 0);
    }
  } else if (actualKey === R.SK.RAILGUN) {
    A.railgun.use++;
    if (voided) A.railgun.voided++;
    const dmg = w.filter(e => e.type === 'damage' && e.via === R.SK.RAILGUN && creditShareFn(e, me) > 0)
      .reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
    const blocked = w.filter(e => e.type === 'blocked' && e.via === R.SK.RAILGUN && (actTarget == null || e.to === actTarget));
    const rod = w.some(e => e.type === 'rodBlock' && e.by === R.SK.RAILGUN && (actTarget == null || e.pid === actTarget));
    const redirected = w.filter(e => e.type === 'transfer' && e.from === me && e.via === R.SK.RAILGUN);
    A.railgun.damage += dmg;
    if (rod) A.railgun.rodBlocked++;
    if (blocked.length) A.railgun.blocked++;
    if (redirected.length) A.railgun.redirected++;
    if (!voided && dmg >= 2) A.railgun.effectiveUse++;
  } else if (actualKey === R.SK.DRAIN) {
    A.drain.use++;
    if (voided) A.drain.voided++;
    const dmgs = w.filter(e => e.type === 'damage' && e.via === R.SK.DRAIN && creditShareFn(e, me) > 0);
    const directDmg = dmgs.filter(e => actTarget == null || e.to === actTarget)
      .reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
    const chainDmg = w.filter(e => e.type === 'damage' && e.via === 'chain' && creditShareFn(e, me) > 0)
      .reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
    const heal = w.filter(e => e.type === 'heal' && e.pid === me && e.reason === '摄魂')
      .reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
    const blocked = w.filter(e => e.type === 'blocked' && e.via === R.SK.DRAIN && (actTarget == null || e.to === actTarget));
    const redirected = w.some(e => e.type === 'transfer' && e.from === me && e.via === R.SK.DRAIN);
    A.drain.blocked += blocked.reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
    A.drain.targetDamage += directDmg;
    A.drain.heal += heal;
    A.drain.chainDamage += chainDmg;
    if (redirected) A.drain.redirect++;
    if (directDmg > 0 && heal > 0) A.drain.success++;
  } else if (actualKey === R.SK.PROTO) {
    A.proto.use++;
    const active = !voided && w.some(e => e.type === 'guardSet' && e.pid === me && e.key === R.SK.PROTO);
    if (active) A.proto.active++;
    if (voided) A.proto.voided++;
    let points = 0;
    for (const e of w) {
      if (e.type === 'blocked' && e.to === me && e.by === '原型制御') {
        const amt = Math.max(0, e.amt || 0);
        A.proto.blocked++;
        A.proto.blockedHp += amt;
        const pts = blockPoints(R, e.via);
        if (pts === 1) A.proto.blockedHigh++;
        else A.proto.blockedNormal++;
        points += pts;
      } else if (e.type === 'reflect' && e.to === me && e.by === 'proto') {
        const amt = Math.max(0, e.amt || 0);
        A.proto.reflects++;
        A.proto.reflectHp += amt;
        points += amt;
      }
    }
    A.proto.points += points;
    if (points > 0) A.proto.effective++;
  } else if (actualKey === R.SK.HOLO) {
    const t = actTarget;
    A.holo.use++;
    if (voided) A.holo.voided++;
    const holoEvents = w.filter(e => e.type === 'holoSet' && e.target === t);
    const active = !voided && holoEvents.some(e => e.pid === me);
    const selfProto = w.some(e => e.type === 'action' && e.pid === t && e.outcome === 'ok' && e.key === R.SK.PROTO);
    const mirrorProto = w.some(e => (e.type === 'mirrorCopySelf' && e.pid === t && e.key === R.SK.PROTO) ||
      (e.type === 'guardSet' && e.pid === t && e.key === R.SK.PROTO && e.copied));
    const ambiguous = holoEvents.some(e => e.pid !== me);
    if (active) A.holo.active++;
    if (selfProto || mirrorProto) A.holo.redundantSelfProto++;
    if (ambiguous) A.holo.ambiguousHolo++;
    const targetActions = w.filter(e => e.type === 'action' && e.pid === t && e.outcome === 'ok');
    const targetKey = targetActions.length ? targetActions[0].key : null;
    const PREP = new Set([R.SK.RING, R.SK.CHARGE, R.SK.CURSE, R.SK.FIRESTORM, R.SK.MINE, R.SK.ROD, R.SK.BIG_T, R.SK.CANNON]);
    const prep = PREP.has(targetKey);
    const defended = targetKey && R.byKey[targetKey] && R.byKey[targetKey].cat === R.CAT.DEFENSE;
    let points = 0, blockedHp = 0, actualDmg = 0, healedHp = 0;
    for (const e of w) {
      if (e.type === 'blocked' && e.to === t && e.by === '原型制御' && !selfProto && !mirrorProto && !ambiguous) {
        A.holo.blocked++;
        const amt = Math.max(0, e.amt || 0);
        blockedHp += amt;
        A.holo.blockedHp += amt;
        const pts = blockPoints(R, e.via);
        if (pts === 1) A.holo.blockedHigh++;
        else A.holo.blockedNormal++;
        points += pts;
      } else if (e.type === 'reflect' && e.to === t && e.by === 'proto' && !selfProto && !mirrorProto && !ambiguous) {
        const amt = Math.max(0, e.amt || 0);
        A.holo.reflects++;
        A.holo.reflectHp += amt;
        points += amt;
      } else if (e.type === 'damage' && e.to === t) {
        actualDmg += Math.max(0, e.amt || 0);
      } else if (e.type === 'heal' && e.pid === t) {
        healedHp += Math.max(0, e.amt || 0);
      }
    }
    const diedInRound = w.some(e => e.type === 'death' && e.pid === t);
    A.holo.points += points;
    if (points > 0) A.holo.effective++;
    else if (active && !selfProto && !mirrorProto && !ambiguous && !voided) {
      if (prep) A.holo.wastedPrep++;
      else if (defended) A.holo.wastedDefense++;
      else if (targetKey) A.holo.wastedOrdinary++;
      else A.holo.wastedNoAction++;
    }
    if (t != null && snap && snap.hpAll) {
      if (isHoloLethalSaved({ hp0: snap.hpAll[t] || 0, healedHp, actualDmg, blockedHp, diedInRound })) A.holo.lethalSaved++;
      if (diedInRound) A.holo.targetDied++;
    }
  } else if (actualKey === R.SK.CANNON) {
    A.cannon.use++;
    const phase = snap && snap.cannonCount0 != null ? (snap.cannonCount0 % 3) + 1 : 1;
    A.cannon['phase' + phase]++;
    const ep0 = snap && snap.ep0 != null ? snap.ep0 : 2;
    A.cannon.selfEpPaid += phase === 1 ? 2 : ep0;
    A.cannon.selfHpPaid += phase === 3 ? 1 : 0;
    const countered = w.some(e => e.type === 'cannonCountered' && e.pid === me);
    if (countered) A.cannon.countered++;
    else if (voided) A.cannon.voided++;
    else A.cannon.landed++;
    const dmg = w.filter(e => e.type === 'damage' && e.via === R.SK.CANNON && creditShareFn(e, me) > 0)
      .reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
    const epDrained = w.filter(e => e.type === 'ep' && e.byPid === me && e.reason === '过载炮' && e.delta < 0)
      .reduce((s, e) => s - (e.delta || 0), 0);
    const blocked = w.some(e => e.type === 'blocked' && e.via === R.SK.CANNON && (actTarget == null || e.to === actTarget));
    const redirected = w.some(e => e.type === 'transfer' && e.from === me && e.via === R.SK.CANNON);
    A.cannon.damage += dmg;
    A.cannon.epDrained += epDrained;
    if (blocked) A.cannon.blocked++;
    if (redirected) A.cannon.redirected++;
  } else if (actualKey === R.SK.BIG_T) {
    A.bigT.use++;
    const rod = w.some(e => e.type === 'rodBlock' && e.by === R.SK.BIG_T && (actTarget == null || e.pid === actTarget));
    if (rod) A.bigT.rodBlocked++;
    else if (voided) A.bigT.voided++;
    const dmgs = w.filter(e => e.type === 'damage' && e.via === R.SK.BIG_T && creditShareFn(e, me) > 0);
    const dmg = dmgs.reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
    const direct = dmgs.filter(e => actTarget == null || e.to === actTarget)
      .reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
    const voids = w.filter(e => e.type === 'voided' && e.by === R.SK.BIG_T && e.byPid === me).length;
    const bans = w.filter(e => e.type === 'ban' && e.by === R.SK.BIG_T).length;
    const blocked = w.some(e => e.type === 'blocked' && e.via === R.SK.BIG_T && (actTarget == null || e.to === actTarget));
    A.bigT.damage += dmg;
    A.bigT.directDmg += direct;
    A.bigT.chainDmg += Math.max(0, dmg - direct);
    A.bigT.voids += voids;
    A.bigT.bans += bans;
    if (blocked) A.bigT.blocked++;
  } else if (actualKey === R.SK.LASER_EYE) {
    A.laserEye.use++;
    if (voided) {
      A.laserEye.voided++;
      return;
    }
    const layers = w.filter(e => e.type === 'voided' && e.by === R.SK.LASER_EYE && e.byPid === me).length;
    const dmg = w.filter(e => e.type === 'damage' && e.via === R.SK.LASER_EYE && creditShareFn(e, me) > 0)
      .reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
    const targetDmg = actTarget != null
      ? w.filter(e => e.type === 'damage' && e.to === actTarget && e.via !== R.SK.LASER_EYE).reduce((s, e) => s + Math.max(0, e.amt || 0), 0)
      : 0;
    A.laserEye.layers += layers;
    A.laserEye.damage += dmg;
    if (layers > 0) {
      A.laserEye.focusTargetDmg += targetDmg;
      if (targetDmg > 0) A.laserEye.focusHits++;
      else A.laserEye.pureBreak++;
      A.laserEye.score += 0.5 + 0.5 * targetDmg;
    } else if (dmg > 0) {
      A.laserEye.pureDmg++;
      A.laserEye.score += 0.5;
    }
  } else if (actualKey === R.SK.MINI_T) {
    A.miniT.use++;
    let resolved = false;
    let pendingVoid = null;
    let pendingVoidMirror = false;
    let prev = null;
    for (const e of w) {
      const mirrored = !!(prev && prev.type === 'mirror' && prev.key === R.SK.MINI_T);
      if (e.type === 'voided') {
        pendingVoid = e;
        pendingVoidMirror = mirrored;
      } else if (e.type === 'voidedBy' && e.by === R.SK.MINI_T) {
        if (!pendingVoidMirror && pendingVoid && pendingVoid.byPid === me && !resolved && (actTarget == null || actTarget === e.pid)) {
          const bk = miniTScoreBucket(R, pendingVoid.voids);
          A.miniT.voided++;
          A.miniT.points += bk.pts;
          if (bk.tier === 'high') A.miniT.highVal++;
          else if (bk.tier === 'mid') A.miniT.midVal++;
          else A.miniT.lowVal++;
          resolved = true;
        }
        pendingVoid = null;
        pendingVoidMirror = false;
      } else if (e.type === 'voidImmune' && e.by === R.SK.MINI_T && !mirrored && !resolved && (actTarget == null || actTarget === e.pid)) {
        A.miniT.immune++;
        resolved = true;
      } else if (e.type === 'rodBlock' && e.by === R.SK.MINI_T && !mirrored && !resolved && (actTarget == null || actTarget === e.pid)) {
        A.miniT.rodBlocked++;
        resolved = true;
      }
      prev = e;
    }
    if (!resolved && voided) A.miniT.interrupted++;
  } else if ([R.SK.GUARD, R.SK.BAGUA, R.SK.SHIFT, R.SK.REFLECT, R.SK.JINSHIELD, R.SK.ARMOR].includes(actualKey)) {
    const bucket = A[actualKey];
    bucket.use++;
    const cls = classifyDefenseWindow(w, R, me);
    bucket[cls]++;
    if (actualKey === R.SK.BAGUA) {
      if (w.some(e => e.type === 'blocked' && e.to === me && e.by === '八卦阵')) bucket.blocked++;
    } else if (actualKey === R.SK.REFLECT || actualKey === R.SK.ARMOR) {
      const tag = actualKey === R.SK.ARMOR ? 'armor' : 'reflect';
      const refs = w.filter(e => e.type === 'reflect' && e.to === me && (e.by === tag || e.by === (actualKey === R.SK.ARMOR ? '藤甲' : '反弹')));
      for (const rf of refs) {
        bucket.reflects++;
        bucket.reflectHp += Math.max(0, rf.amt || 0);
        if (actualKey === R.SK.REFLECT) {
          const landed = w.filter(e => e.type === 'damage' && e.to === rf.from && e.source === me && e.via === rf.via)
            .reduce((s, e) => s + Math.max(0, e.amt || 0), 0);
          bucket.reflectLandedDmg += landed;
        }
      }
    } else if (actualKey === R.SK.JINSHIELD) {
      const dmg = w.filter(e => e.type === 'damage' && e.via === R.SK.JINSHIELD && creditShareFn(e, me) > 0)
        .reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
      const blk = w.some(e => e.type === 'blocked' && e.via === R.SK.JINSHIELD && (actTarget == null || e.to === actTarget));
      const red = w.some(e => e.type === 'transfer' && e.from === me && e.via === R.SK.JINSHIELD);
      if (dmg > 0) bucket.procHits++;
      bucket.procDmg += dmg;
      if (blk) bucket.procBlocked++;
      if (red) bucket.procRedirected++;
    }
  } else if (actualKey === R.SK.MIRROR) {
    A.mirror.use++;
    if (voided) {
      A.mirror.voided++;
      return;
    }
    const noEff = w.find(e => e.type === 'mirrorNoEffect' && e.pid === me);
    if (noEff) {
      A.mirror.noEffect++;
      if (noEff.cycle) A.mirror.cycleInvalid++;
      return;
    }
    const meEv = w.find(e => (e.type === 'mirror' || e.type === 'mirrorCopySelf') && e.pid === me);
    if (!meEv || !meEv.key) {
      // Hidden mirror combo (e.g. 聚光炮 / 反复横跳 / 合二为一)
      const hidden = w.some(e => e.type === 'hidden' && Array.isArray(e.pids) && e.pids.includes(me));
      A.mirror.hiddenOrOther++;
      if (hidden) A.mirror.effective++;
      return;
    }
    const ck = meEv.key;
    const cDef = R.byKey[ck] || {};
    const cCost = typeof cDef.cost === 'number'
      ? cDef.cost
      : (ck === R.SK.RING ? 3 : ck === R.SK.LASER_EYE ? 2 : ck === R.SK.CANNON ? 2 : 0);
    A.mirror.copyResolved++;
    A.mirror.copiedCostSum += cCost;
    if (cCost <= 1) A.mirror.cheapCopy++;
    else A.mirror.richCopy++;
    const landed =
      w.some(e => e.type === 'damage' && creditShareFn(e, me) > 0) ||
      w.some(e => (e.type === 'blocked' || e.type === 'reflect') && e.to === me) ||
      w.some(e => e.type === 'transfer' && e.to === me) ||
      w.some(e => e.type === 'voidedBy' && w.some(v => v.type === 'voided' && v.pid === e.pid && v.byPid === me)) ||
      w.some(e => e.type === 'curse' && e.owner === me) ||
      w.some(e => e.type === 'firestorm' && e.pid === me && (e.n || 0) > 0) ||
      w.some(e => e.type === 'holoSet' && e.pid === me) ||
      w.some(e => e.type === 'purify' && e.pid === me) ||
      w.some(e => e.type === 'rod' && Array.isArray(e.pids) && e.pids.includes(me)) ||
      w.some(e => e.type === 'ep' && e.pid === me && e.delta > 0) ||
      w.some(e => e.type === 'bead' && e.pid === me && e.delta > 0) ||
      w.some(e => e.type === 'mineArm' && e.pid === me) ||
      w.some(e => e.type === 'guardSet' && e.pid === me && e.copied) ||
      w.some(e => e.type === 'taunt' && e.pid === me);
    if (landed) A.mirror.effective++;
  } else if (actualKey === R.SK.SNIPE) {
    A.snipe.use++;
    const vEvt = w.find(e => e.type === 'voided' && e.pid === me && e.by !== R.SK.SNIPE);
    if (vEvt) {
      if (vEvt.by === '狙击被干扰') A.snipe.interruptedByAtk++;
      else A.snipe.voidedOther++;
      return;
    }
    A.snipe.landed++;
    const dmg = w.filter(e => e.type === 'damage' && (e.via === R.SK.SNIPE || e.via === 'headshot') && creditShareFn(e, me) > 0)
      .reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
    const hs = w.filter(e => e.type === 'headshot' && e.pid === me).length;
    const blk = w.some(e => e.type === 'blocked' && (e.via === R.SK.SNIPE || e.via === 'headshot') && (actTarget == null || e.to === actTarget));
    const red = w.some(e => e.type === 'transfer' && e.from === me && (e.via === R.SK.SNIPE || e.via === 'headshot'));
    A.snipe.damage += dmg;
    A.snipe.headshots += hs;
    if (blk) A.snipe.blocked++;
    if (red) A.snipe.redirected++;
  } else if (actualKey === R.SK.DUAL_GUN) {
    A.dualGun.use++;
    if (voided) { A.dualGun.voided++; return; }
    const t2 = act && act.target2 != null ? act.target2 : null;
    const dmgs = w.filter(e => e.type === 'damage' && e.via === R.SK.GUN && creditShareFn(e, me) > 0 &&
      (e.to === actTarget || (t2 != null && e.to === t2)));
    const dmg = dmgs.reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
    const blk = w.filter(e => e.type === 'blocked' && e.via === R.SK.GUN && (e.to === actTarget || (t2 != null && e.to === t2))).length;
    const refs = w.filter(e => e.type === 'reflect' && e.from === me && e.via === R.SK.GUN).length;
    const reds = w.filter(e => e.type === 'transfer' && e.from === me && e.via === R.SK.GUN).length;
    const hitTargets = new Set(dmgs.map(e => e.to)).size;
    A.dualGun.damage += dmg;
    A.dualGun.shotsLanded += hitTargets;
    A.dualGun.blocked += blk;
    A.dualGun.reflects += refs;
    A.dualGun.redirected += reds;
  } else if (actualKey === R.SK.TANK) {
    A.tank.use++;
    if (voided) { A.tank.voided++; return; }
    const dmgs = w.filter(e => e.type === 'damage' && e.via === R.SK.TANK && creditShareFn(e, me) > 0);
    const dmg = dmgs.reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
    const blk = w.some(e => e.type === 'blocked' && e.via === R.SK.TANK && (actTarget == null || e.to === actTarget));
    A.tank.damage += dmg;
    if (blk) A.tank.blocked++;
    if (dmgs.some(e => (e.to === actTarget || actTarget == null) && (e.amt || 0) > 1)) A.tank.fireWeakHits++;
    if (actTarget != null) {
      const tAct = w.find(e => e.type === 'action' && e.pid === actTarget && e.outcome === 'ok');
      const tk = tAct ? tAct.key : null;
      const needed = (tk && [R.SK.GUARD, R.SK.REFLECT, R.SK.BAGUA, R.SK.SHIFT, R.SK.JINSHIELD, R.SK.ARMOR, R.SK.TRANSFER].includes(tk)) ||
        w.some(e => e.type === 'guardSet' && e.pid === actTarget && e.key !== R.SK.PROTO);
      if (needed) A.tank.neededPierced++;
      else if (dmg > 0) A.tank.unneeded2Ep++;
    }
  } else if (actualKey === R.SK.SWORD) {
    A.sword.use++;
    if (voided) { A.sword.voided++; return; }
    const dmg = w.filter(e => e.type === 'damage' && e.via === R.SK.SWORD && creditShareFn(e, me) > 0)
      .reduce((s, e) => s + Math.max(0, (e.amt || 0) * creditShareFn(e, me)), 0);
    const blk = w.some(e => e.type === 'blocked' && e.via === R.SK.SWORD && (actTarget == null || e.to === actTarget));
    const red = w.some(e => e.type === 'transfer' && e.from === me && e.via === R.SK.SWORD);
    A.sword.damage += dmg;
    if (blk) A.sword.blocked++;
    if (red) A.sword.redirected++;
    if (actTarget != null) {
      const tAct = w.find(e => e.type === 'action' && e.pid === actTarget && e.outcome === 'ok');
      const tk = tAct ? tAct.key : null;
      const needed = tk === R.SK.REFLECT || tk === R.SK.ARMOR ||
        w.some(e => e.type === 'guardSet' && e.pid === actTarget && (e.key === R.SK.REFLECT || e.key === R.SK.ARMOR));
      if (needed) A.sword.neededPierced++;
      else if (dmg > 0 && !blk && !red) A.sword.unneeded2Ep++;
    }
  }
}

// Game-level per-cast evaluator: runs scoreRoundPerCast on each decision round
// AND tracks cross-round skills (mine lifecycle, shift round-2 baguaExtra, armor 2-round fireWeak).
export function scoreGamePerCast(A, R, evs, me, decSnaps, creditShareFn) {
  const events = evs || [];
  const byRd = new Map();
  for (const d of decSnaps || []) if (!byRd.has(d.rd)) byRd.set(d.rd, d);
  const rds = [...byRd.keys()].sort((a, b) => a - b);

  let mineArmed = false;
  let shiftPendingRd = null;
  const armorUntilByTarget = new Map();
  let ringChainLen = 0;
  let rodGuardUntil = -1;
  let banOnMeUntil = -1;
  let fireWeakOnMeUntil = -1;
  let pendingTaunts = [];

  const closeRingChain = () => {
    if (ringChainLen <= 0) return;
    A.ring.chains++;
    A.ring.totalChainLen += ringChainLen;
    if (ringChainLen === 1) A.ring.oneTurnAbort++;
    else if (ringChainLen === 2) A.ring.len2Chains++;
    else A.ring.len3PlusChains++;
    ringChainLen = 0;
  };

  for (let i = 0; i < rds.length; i++) {
    const rd = rds[i];
    const d = byRd.get(rd);
    const nextEv0 = i + 1 < rds.length ? byRd.get(rds[i + 1]).ev0 : events.length;
    const w = events.slice(d.ev0, nextEv0);
    scoreRoundPerCast(A, R, w, me, d, creditShareFn);

    const act = w.find(e => e.type === 'action' && e.pid === me && e.outcome === 'ok');
    const actualKey = act ? act.key : null;
    const actTarget = act && act.target != null ? act.target : (d && d.target != null ? d.target : null);
    const voided = actualKey ? w.some(e => e.type === 'voided' && e.pid === me && e.by !== actualKey) : false;

    // Ring (聚能环) streak lifecycle: ringStreak=0 costs 3 EP, continuing costs 0 EP
    if (actualKey === R.SK.RING) {
      A.ring.use++;
      const paid = ringChainLen === 0 ? 3 : 0;
      A.ring.epPaid += paid;
      if (voided) {
        A.ring.voided++;
        if (ringChainLen === 0) ringChainLen = 1; // started & aborted at 1 cast (net -3 EP)
        closeRingChain();
      } else {
        const gain = w.filter(e => e.type === 'ep' && e.pid === me && e.delta > 0)
          .reduce((s, e) => s + e.delta, 0);
        A.ring.epGained += gain;
        ringChainLen++;
      }
    } else {
      closeRingChain();
    }

    // Track incoming debuffs on me before pri-1 purify runs
    for (const e of w) {
      if (e.type === 'ban' && e.pid === me) banOnMeUntil = Math.max(banOnMeUntil, rd + (e.turns || 3));
      if (e.type === 'action' && e.key === R.SK.ARMOR && e.target === me && e.outcome === 'ok') {
        const casterVoided = w.some(v => v.type === 'voided' && v.pid === e.pid && v.by !== R.SK.ARMOR);
        if (!casterVoided) fireWeakOnMeUntil = Math.max(fireWeakOnMeUntil, rd + 1);
      }
    }
    const sameRdTauntPending = w.some(e => e.type === 'taunt' && e.target === me);

    // Rod (避雷针) window tracking across [rd+1, rd+3]
    if (rodGuardUntil >= rd) {
      if (w.some(e => e.type === 'rodBlock' && e.pid === me)) {
        A.rod.modeBTriggered++;
        rodGuardUntil = -1;
      } else if (w.some(e => e.type === 'purify' && e.pid === me)) {
        A.rod.modeBPurified++;
        // Do not close until purify section below records selfBuffLost
      } else if (rd === rodGuardUntil) {
        A.rod.modeBExpired++;
        rodGuardUntil = -1;
      }
    }
    if (actualKey === R.SK.ROD) {
      A.rod.use++;
      if (voided) {
        A.rod.voided++;
      } else {
        const re = w.find(e => e.type === 'rod' && Array.isArray(e.pids) && e.pids.includes(me));
        if (re && re.mode === 'A') {
          A.rod.modeA++;
          A.rod.modeABlocked += Array.isArray(re.voided) ? re.voided.length : 0;
          const cnt = Math.max(1, re.pids.length);
          const rdmg = w.filter(e => e.type === 'damage' && e.via === 'rod').reduce((s, e) => s + (e.amt || 0), 0);
          A.rod.modeADmg += rdmg / cnt;
        } else if (re && re.mode === 'B') {
          A.rod.modeB++;
          rodGuardUntil = rd + 3;
        }
      }
    }

    // Purify (净化) comprehensive debuff/self-buff accounting
    if (actualKey === R.SK.PURIFY) {
      A.purify.use++;
      if (voided) {
        A.purify.voided++;
      } else {
        const pe = w.find(e => e.type === 'purify' && e.pid === me);
        const curses = pe ? (pe.curses || 0) : 0;
        const cBan = banOnMeUntil >= rd;
        const cFw = fireWeakOnMeUntil >= rd;
        const cTp = sameRdTauntPending;
        // 2026-12-22：引擎事件带 buffs=总状态数；旧事件回退到 curses+旧的三类判据。
        const buffs = pe ? (pe.buffs != null ? pe.buffs : (curses + (cBan ? 1 : 0) + (cFw ? 1 : 0) + (cTp ? 1 : 0))) : 0;
        const heal = w.filter(e => e.type === 'heal' && e.pid === me && e.reason === '净化').reduce((s, e) => s + (e.amt || 0), 0);
        if (curses === 0) A.purify.zeroCurse++;
        A.purify.cursesCleared += curses;
        A.purify.healHp += heal;
        if (cBan) A.purify.clearedBan++;
        if (cFw) A.purify.clearedFireWeak++;
        if (cTp) A.purify.clearedTauntPending++;
        if (buffs > 0) A.purify.effective++;
        else A.purify.empty++;
        if (mineArmed || rodGuardUntil >= rd) A.purify.selfBuffLost++;
      }
    }

    // Resolve prior-round taunts on targets
    const meDiedHere = w.some(e => e.type === 'death' && e.pid === me);
    if (pendingTaunts.length) {
      const nextPending = [];
      for (const pt of pendingTaunts) {
        if (rd === pt.castRd + 1) {
          const tc = w.find(e => e.type === 'tauntCheck' && e.pid === pt.target);
          if (!tc) A.taunt.purifiedOrDied++;
          else if (!tc.ok) A.taunt.penalized++;
          else if (pt.casterDied) A.taunt.casterDeadWasted++;
          else A.taunt.forcedAttack++;
        } else {
          nextPending.push(pt);
        }
      }
      pendingTaunts = nextPending;
    }
    if (meDiedHere) {
      for (const pt of pendingTaunts) pt.casterDied = true;
    }
    // Drop same-round taunt if target purified or died before endTurn
    for (const pt of pendingTaunts) {
      if (w.some(e => (e.type === 'purify' || e.type === 'death') && e.pid === pt.target)) pt.dropped = true;
    }
    if (pendingTaunts.some(pt => pt.dropped)) {
      A.taunt.purifiedOrDied += pendingTaunts.filter(pt => pt.dropped).length;
      pendingTaunts = pendingTaunts.filter(pt => !pt.dropped);
    }
    if (actualKey === R.SK.TAUNT) {
      A.taunt.use++;
      if (voided) {
        A.taunt.voided++;
      } else {
        const te = w.find(e => e.type === 'taunt' && e.pid === me && e.target != null);
        if (te) {
          if (w.some(e => (e.type === 'purify' || e.type === 'death') && e.pid === te.target)) {
            A.taunt.purifiedOrDied++;
          } else {
            A.taunt.landed++;
            pendingTaunts.push({ target: te.target, castRd: rd, casterDied: meDiedHere });
          }
        }
      }
    }

    // Shift round-2 auto-bagua check
    if (shiftPendingRd === rd && actualKey && actualKey !== R.SK.BAGUA && actualKey !== R.SK.SHIFT) {
      A.shift.r2Active++;
      if (w.some(e => e.type === 'blocked' && e.to === me && e.by === '八卦阵')) A.shift.r2Blocked++;
      else if (classifyDefenseWindow(w, R, me) === 'idle') A.shift.r2Idle++;
    }
    if (actualKey === R.SK.SHIFT && !voided) shiftPendingRd = rd + 1;
    else if (shiftPendingRd === rd) shiftPendingRd = null;

    // Armor 2-round fire-weak tracking
    if (actualKey === R.SK.ARMOR && !voided && actTarget != null) {
      armorUntilByTarget.set(actTarget, rd + 1);
    }
    for (const [tgt, until] of [...armorUntilByTarget.entries()]) {
      if (rd > until) { armorUntilByTarget.delete(tgt); continue; }
      if (w.some(e => e.type === 'purify' && e.pid === tgt)) { armorUntilByTarget.delete(tgt); continue; }
      for (const e of w) {
        if (e.type === 'damage' && e.to === tgt && (e.via === R.SK.TANK || e.via === R.SK.FIRESTORM || e.via === 'mine' || e.via === 'focusCannon') && (e.amt || 0) > 1) {
          A.armor.fireBonusHits++;
          A.armor.fireBonusDmg += Math.max(0, (e.amt || 0) - 1);
        }
      }
    }

    // Purify clears shift pending, own mine, own rod, and incoming ban/fireWeak
    if (w.some(e => e.type === 'purify' && e.pid === me)) {
      shiftPendingRd = null;
      banOnMeUntil = -1;
      fireWeakOnMeUntil = -1;
      rodGuardUntil = -1;
      if (mineArmed) { A.mine.purified++; mineArmed = false; }
    }

    // Mine lifecycle across rounds
    if (actualKey === R.SK.MINE) {
      A.mine.use++;
      if (voided) A.mine.interrupted++;
    }
    for (const e of w) {
      if (e.type === 'mineArm' && e.pid === me) {
        A.mine.arm++;
        if (mineArmed) A.mine.overwritten++;
        mineArmed = true;
      } else if (e.type === 'mine') {
        const f = e.from;
        const owner = e.kind === 'direct' ? f === me : (Array.isArray(f) && f.includes(me));
        if (owner) {
          if (e.kind === 'direct') A.mine.triggeredDirect++;
          else A.mine.triggeredIndirect++;
          mineArmed = false;
        }
      } else if (e.type === 'mineExpire' && e.pid === me) {
        if (mineArmed) { A.mine.expired++; mineArmed = false; }
      } else if (e.type === 'purify' && e.pid === me) {
        if (mineArmed) { A.mine.purified++; mineArmed = false; }
      } else if (e.type === 'damage' && e.via === 'mine') {
        if (e.attributedTo === me && !Array.isArray(e.sourceShares)) {
          const amt = Math.max(0, e.amt || 0);
          A.mine.directDmg += amt;
          A.mine.damage += amt;
          if (amt > 1) A.mine.fireWeakBonus += amt - 1;
        } else if (Array.isArray(e.sourceShares) && e.sourceShares.includes(me)) {
          const share = (e.amt || 0) / e.sourceShares.length;
          A.mine.indirectShareDmg += share;
          A.mine.damage += share;
        }
      }
    }
  }
  closeRingChain();
  if (mineArmed) A.mine.stillArmed++;
  if (pendingTaunts.length) A.taunt.purifiedOrDied += pendingTaunts.length;
}

function summarizeDef(d) {
  const q = defenseQuality(d);
  return { ...d, qualityRate: Number.isFinite(q.q) ? +(100 * q.q).toFixed(1) : null };
}

export function summarizePerCast(A) {
  const r = (x, y) => (y ? +(100 * x / y).toFixed(1) : null);
  const cannonCost = A.cannon.selfHpPaid + A.cannon.selfEpPaid / 2;
  const cannonRaw = cannonCost > 0 ? (A.cannon.damage + A.cannon.epDrained / 2) / cannonCost : null;
  const miniResolved = A.miniT.voided + A.miniT.immune + A.miniT.rodBlocked;
  return {
    transfer: {
      ...A.transfer,
      savedHp: +A.transfer.savedHp.toFixed(2),
      destDamaged: +A.transfer.destDamaged.toFixed(2),
      effectRatePercent: r(A.transfer.savedHp, A.transfer.use),
      emptyRate: r(A.transfer.noIncoming + A.transfer.noTransferableIncoming, A.transfer.use),
    },
    railgun: {
      ...A.railgun,
      damage: +A.railgun.damage.toFixed(2),
      effectRate: r(A.railgun.damage, 2 * A.railgun.use),
      hitRate: r(A.railgun.effectiveUse, A.railgun.use),
    },
    drain: {
      ...A.drain,
      targetDamage: +A.drain.targetDamage.toFixed(2),
      heal: +A.drain.heal.toFixed(2),
      chainDamage: +A.drain.chainDamage.toFixed(2),
      successRate: r(A.drain.success, A.drain.use),
      effectPerUse: A.drain.use ? +((A.drain.targetDamage + A.drain.heal) / A.drain.use).toFixed(2) : null,
    },
    proto: {
      ...A.proto,
      blockedHp: +A.proto.blockedHp.toFixed(2),
      reflectHp: +A.proto.reflectHp.toFixed(2),
      points: +A.proto.points.toFixed(2),
      effectRate: r(A.proto.points, A.proto.use),
      hitRate: r(A.proto.effective, A.proto.use),
    },
    holo: {
      ...A.holo,
      blockedHp: +A.holo.blockedHp.toFixed(2),
      reflectHp: +A.holo.reflectHp.toFixed(2),
      points: +A.holo.points.toFixed(2),
      netPoints: +(A.holo.points - A.holo.wastedOrdinary - A.holo.wastedNoAction).toFixed(2),
      effectRate: r(A.holo.points, A.holo.use),
      netEffectRate: r(A.holo.points - A.holo.wastedOrdinary - A.holo.wastedNoAction, A.holo.use),
      hitRate: r(A.holo.effective, A.holo.use),
    },
    cannon: {
      ...A.cannon,
      damage: +A.cannon.damage.toFixed(2),
      rawEff: cannonRaw == null ? null : +cannonRaw.toFixed(3),
      scaledEff: cannonRaw == null ? null : +(100 * 0.625 * cannonRaw).toFixed(1),
      counterRate: r(A.cannon.countered, A.cannon.use),
    },
    bigT: {
      ...A.bigT,
      damage: +A.bigT.damage.toFixed(2),
      directDmg: +A.bigT.directDmg.toFixed(2),
      chainDmg: +A.bigT.chainDmg.toFixed(2),
      dmgPerUse: A.bigT.use ? +(A.bigT.damage / A.bigT.use).toFixed(2) : null,
      effectRate: r(A.bigT.damage, 2.5 * A.bigT.use),
    },
    laserEye: {
      ...A.laserEye,
      damage: +A.laserEye.damage.toFixed(2),
      focusTargetDmg: +A.laserEye.focusTargetDmg.toFixed(2),
      score: +A.laserEye.score.toFixed(2),
      avgScore: A.laserEye.use ? +(A.laserEye.score / A.laserEye.use).toFixed(3) : null,
      effectRate: r(A.laserEye.score, A.laserEye.use),
    },
    miniT: {
      ...A.miniT,
      highRate: r(A.miniT.highVal, A.miniT.use),
      avgPoints: A.miniT.use ? +(A.miniT.points / A.miniT.use).toFixed(3) : null,
      resolved: miniResolved,
    },
    mine: {
      ...A.mine,
      damage: +A.mine.damage.toFixed(2),
      directDmg: +A.mine.directDmg.toFixed(2),
      indirectShareDmg: +A.mine.indirectShareDmg.toFixed(2),
      triggerRate: r(A.mine.triggeredDirect + A.mine.triggeredIndirect, A.mine.arm),
      overwriteRate: r(A.mine.overwritten, A.mine.arm),
      dmgPerArm: A.mine.arm ? +(A.mine.damage / A.mine.arm).toFixed(2) : null,
      effectRate: r(A.mine.damage, 1.5 * A.mine.use),
    },
    guard: summarizeDef(A.guard),
    bagua: summarizeDef(A.bagua),
    shift: {
      ...summarizeDef(A.shift),
      r2BlockRate: r(A.shift.r2Blocked, A.shift.r2Active),
    },
    reflect: {
      ...summarizeDef(A.reflect),
      reflectRate: r(A.reflect.reflects, A.reflect.use),
    },
    jinshield: {
      ...summarizeDef(A.jinshield),
      procRate: r(A.jinshield.procHits, A.jinshield.use),
    },
    armor: {
      ...summarizeDef(A.armor),
      fireBonusRate: r(A.armor.fireBonusHits, A.armor.use),
    },
    mirror: {
      ...A.mirror,
      effectRate: r(A.mirror.effective, A.mirror.use),
      noEffectRate: r(A.mirror.noEffect, A.mirror.use),
      cheapCopyRate: r(A.mirror.cheapCopy, A.mirror.use),
      avgCopiedEp: A.mirror.copyResolved ? +(A.mirror.copiedCostSum / A.mirror.copyResolved).toFixed(2) : null,
    },
    ring: {
      ...A.ring,
      netEp: A.ring.epGained - A.ring.epPaid,
      effectRate: r(A.ring.epGained, A.ring.epPaid),
      abortRate: r(A.ring.oneTurnAbort, A.ring.chains),
      avgChainLen: A.ring.chains ? +(A.ring.totalChainLen / A.ring.chains).toFixed(2) : null,
    },
    purify: {
      ...A.purify,
      effectRate: r(A.purify.effective, A.purify.use),
      curseLoopEmptyRate: r(A.purify.zeroCurse, A.purify.use),
    },
    taunt: {
      ...A.taunt,
      effectRate: r(A.taunt.penalized + A.taunt.forcedAttack, A.taunt.use),
      penaltyRate: r(A.taunt.penalized, A.taunt.use),
    },
    snipe: {
      ...A.snipe,
      damage: +A.snipe.damage.toFixed(2),
      effectRate: r(A.snipe.damage, A.snipe.use),
      headshotRate: r(A.snipe.headshots, A.snipe.use),
      interruptRate: r(A.snipe.interruptedByAtk, A.snipe.use),
    },
    dualGun: {
      ...A.dualGun,
      damage: +A.dualGun.damage.toFixed(2),
      effectRate: r(A.dualGun.damage, 1.5 * A.dualGun.use),
      hitShotsRate: r(A.dualGun.shotsLanded, 2 * A.dualGun.use),
    },
    rod: {
      ...A.rod,
      modeADmg: +A.rod.modeADmg.toFixed(2),
      effectRate: r(A.rod.modeA + A.rod.modeBTriggered, A.rod.use),
    },
    tank: {
      ...A.tank,
      damage: +A.tank.damage.toFixed(2),
      effectRate: r(A.tank.damage, A.tank.use),
      unneededRate: r(A.tank.unneeded2Ep, A.tank.use),
    },
    sword: {
      ...A.sword,
      damage: +A.sword.damage.toFixed(2),
      effectRate: r(A.sword.damage, A.sword.use),
      unneededRate: r(A.sword.unneeded2Ep, A.sword.use),
    },
  };
}

function runSelftest() {
  rejectUnknownFlags(process.argv.slice(2), ['selftest'], 'skill-value-lib');
  const R = sandbox().EpirusRules;
  const ok = (c, m) => { if (!c) throw new Error('skill-value-lib selftest: ' + m); };
  const A = createPerCastAcc();
  const share = (e, p) => (e.source === p ? 1 : (e.attributedTo === p ? 1 : 0));

  // 1) Cannon countered pays phase-1 2 EP but deals 0 dmg; cannon hit drains EP
  scoreGamePerCast(A, R, [
    { type: 'action', pid: 0, key: R.SK.CANNON, outcome: 'ok', target: 1 },
    { type: 'cannonCountered', pid: 0, by: 1, key: R.SK.GUN },
    { type: 'voided', pid: 0, by: 1 },
  ], 0, [{ rd: 1, ev0: 0, target: 1, ep0: 4, cannonCount0: 0, hpAll: [3, 3] }], share);
  ok(A.cannon.use === 1 && A.cannon.countered === 1 && A.cannon.selfEpPaid === 2 && A.cannon.damage === 0, '过载炮被抵消须计入消耗且收益归零');

  // 2) Shift round-2 baguaExtra + Armor fireWeak across rounds
  scoreGamePerCast(A, R, [
    { type: 'action', pid: 0, key: R.SK.SHIFT, outcome: 'ok' },
    { type: 'guardSet', pid: 0, key: R.SK.SHIFT },
    { type: 'action', pid: 0, key: R.SK.GUN, outcome: 'ok', target: 1 },
    { type: 'blocked', to: 0, by: '八卦阵', amt: 1, via: R.SK.GUN },
  ], 0, [
    { rd: 1, ev0: 0, target: null, hpAll: [3, 3] },
    { rd: 2, ev0: 2, target: 1, hpAll: [3, 3] },
  ], share);
  ok(A.shift.use === 1 && A.shift.idle === 1 && A.shift.r2Active === 1 && A.shift.r2Blocked === 1, '无极变速第2回合八卦挡住须归入 r2Blocked');

  // 3) Mine arm -> overwrite -> indirect trigger -> fireWeak
  scoreGamePerCast(A, R, [
    { type: 'action', pid: 0, key: R.SK.MINE, outcome: 'ok' },
    { type: 'mineArm', pid: 0 },
    { type: 'action', pid: 0, key: R.SK.MINE, outcome: 'ok' },
    { type: 'mineArm', pid: 0 },
    { type: 'action', pid: 0, key: R.SK.JI, outcome: 'ok' },
    { type: 'mine', from: [0, 1], kind: 'indirect' },
    { type: 'damage', via: 'mine', source: null, sourceShares: [0, 1], to: 2, amt: 2 },
  ], 0, [
    { rd: 1, ev0: 0, hpAll: [3, 3, 3] },
    { rd: 2, ev0: 2, hpAll: [3, 3, 3] },
    { rd: 3, ev0: 4, hpAll: [3, 3, 3] },
  ], share);
  ok(A.mine.arm === 2 && A.mine.overwritten === 1 && A.mine.triggeredIndirect === 1 && A.mine.indirectShareDmg === 1, '地雷重埋覆盖与间接分摊归因正确');

  // 4) MiniT high-value interrupt vs mirror ignored
  scoreGamePerCast(A, R, [
    { type: 'action', pid: 0, key: R.SK.MINI_T, outcome: 'ok', target: 1 },
    { type: 'voided', pid: 1, byPid: 0, voids: R.SK.BIG_T },
    { type: 'voidedBy', pid: 1, by: R.SK.MINI_T },
  ], 0, [{ rd: 1, ev0: 0, target: 1, hpAll: [3, 3] }], share);
  ok(A.miniT.use === 1 && A.miniT.highVal === 1 && A.miniT.points === 2, '小雷打断大雷须计 2pt highVal');

  // 5) Ring 1-turn abort vs 3-turn chain net EP
  scoreGamePerCast(A, R, [
    { type: 'action', pid: 0, key: R.SK.RING, outcome: 'ok' },
    { type: 'ep', pid: 0, delta: 1 },
    { type: 'action', pid: 0, key: R.SK.JI, outcome: 'ok' },
  ], 0, [{ rd: 1, ev0: 0, hpAll: [3, 3] }, { rd: 2, ev0: 2, hpAll: [3, 3] }], share);
  ok(A.ring.chains === 1 && A.ring.oneTurnAbort === 1 && A.ring.epPaid === 3 && A.ring.epGained === 1, '聚能环单手断链须计 oneTurnAbort 且净亏2EP');

  // 6) Purify clearing bigT ban with 0 curses is effective, not empty; also catches selfBuffLost if mine armed
  scoreGamePerCast(A, R, [
    { type: 'action', pid: 0, key: R.SK.JI, outcome: 'ok' },
    { type: 'ban', pid: 0, by: R.SK.BIG_T, turns: 3, skill: R.SK.GUN },
    { type: 'action', pid: 0, key: R.SK.PURIFY, outcome: 'ok' },
    { type: 'purify', pid: 0, curses: 0 },
  ], 0, [{ rd: 1, ev0: 0, hpAll: [3, 3] }, { rd: 2, ev0: 2, hpAll: [3, 3] }], share);
  ok(A.purify.zeroCurse === 1 && A.purify.clearedBan === 1 && A.purify.effective === 1 && A.purify.empty === 0, '净化解除大雷禁用(curses=0)不得误判空净化');

  // 7) Mirror cheap copy (ji) vs noEffect; Snipe interrupted vs headshot; DualGun via='gun'
  scoreGamePerCast(A, R, [
    { type: 'action', pid: 0, key: R.SK.MIRROR, outcome: 'ok', target: 1, target2: 2 },
    { type: 'mirrorCopySelf', pid: 0, from: 1, to: 2, key: R.SK.JI },
    { type: 'ep', pid: 0, delta: 1 },
    { type: 'action', pid: 0, key: R.SK.DUAL_GUN, outcome: 'ok', target: 1, target2: 2 },
    { type: 'damage', via: R.SK.GUN, source: 0, to: 1, amt: 1 },
    { type: 'damage', via: R.SK.GUN, source: 0, to: 2, amt: 1 },
    { type: 'action', pid: 0, key: R.SK.SNIPE, outcome: 'ok', target: 1 },
    { type: 'voided', pid: 0, by: '狙击被干扰', voids: R.SK.SNIPE },
  ], 0, [
    { rd: 1, ev0: 0, hpAll: [3, 3, 3] },
    { rd: 2, ev0: 3, hpAll: [3, 3, 3] },
    { rd: 3, ev0: 6, hpAll: [3, 3, 3] },
  ], share);
  ok(A.mirror.cheapCopy === 1 && A.mirror.effective === 1 && A.dualGun.damage === 2 && A.dualGun.shotsLanded === 2 && A.snipe.interruptedByAtk === 1, '镜面低费复制/双枪gun事件/狙击干扰归因正确');

  console.log('skill-value-lib selftest OK（7 条）');
}

if (process.argv[1] && process.argv[1].endsWith('skill-value-lib.mjs') && process.argv.includes('--selftest')) {
  runSelftest();
}
