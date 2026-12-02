/* rule-variants.mjs — 只读平衡研究用的内存规则变体补丁器（不改动 js/core/ 磁盘源码）
 *
 * 所有变体通过 exact anchor 替换注入到独立 vm sandbox 中，任何锚点失配立刻抛错。
 * 供 scratch/probe-laser-proto-balance.mjs 与 ppo-train.mjs --ruleVariant= 使用。
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ROOT, CORE } from '../../tools/audit-lib.mjs';

export const RULE_VARIANTS = {
  V0: {
    id: 'V0',
    label: '现行基线 (1激光破原型0伤 / 破防0伤 / 首1+爆连2 / 原型>=3反)',
    twoLaserProto: false,
    breakNonProtoDmg: false,
    cheaperLaser: false,
    protoReflectMin: 3,
  },
  V1: {
    id: 'V1',
    label: '原版2激光破原型 (2激光才破原型 / 破防0伤 / 首1+爆连2 / 原型>=3反)',
    twoLaserProto: true,
    breakNonProtoDmg: false,
    cheaperLaser: false,
    protoReflectMin: 3,
  },
  V2a: {
    id: 'V2a',
    label: '1激光破原型 + 破普通防兼打1光伤',
    twoLaserProto: false,
    breakNonProtoDmg: true,
    cheaperLaser: false,
    protoReflectMin: 3,
  },
  V2b: {
    id: 'V2b',
    label: '原版2激光破原型 + 破普通防兼打1光伤',
    twoLaserProto: true,
    breakNonProtoDmg: true,
    cheaperLaser: false,
    protoReflectMin: 3,
  },
  V3a: {
    id: 'V3a',
    label: 'V2a + 激光眼降费(首0+爆/连1)',
    twoLaserProto: false,
    breakNonProtoDmg: true,
    cheaperLaser: true,
    protoReflectMin: 3,
  },
  V4a: {
    id: 'V4a',
    label: 'V2a + 原型制御>=2即反弹',
    twoLaserProto: false,
    breakNonProtoDmg: true,
    cheaperLaser: false,
    protoReflectMin: 2,
  },
  V4b: {
    id: 'V4b',
    label: '原版2激光破原型 + 破普通防打1伤 + 原型>=2反弹',
    twoLaserProto: true,
    breakNonProtoDmg: true,
    cheaperLaser: false,
    protoReflectMin: 2,
  },
  V5a: {
    id: 'V5a',
    label: '降费激光眼(首0+爆/连1) + 破防打1伤 + 1激光破原型 + 原型>=2反弹',
    twoLaserProto: false,
    breakNonProtoDmg: true,
    cheaperLaser: true,
    protoReflectMin: 2,
  },
  V5b: {
    id: 'V5b',
    label: '降费激光眼(首0+爆/连1) + 破防打1伤 + 原版2激光破原型 + 原型>=2反弹',
    twoLaserProto: true,
    breakNonProtoDmg: true,
    cheaperLaser: true,
    protoReflectMin: 2,
  },
};

function mustReplace(src, target, replacement, tag) {
  const idx = src.indexOf(target);
  if (idx < 0) throw new Error('rule-variants[' + tag + ']: anchor not found -> ' + target.slice(0, 80));
  if (src.indexOf(target, idx + target.length) >= 0) {
    throw new Error('rule-variants[' + tag + ']: anchor ambiguous -> ' + target.slice(0, 80));
  }
  return src.slice(0, idx) + replacement + src.slice(idx + target.length);
}

export function patchCoreSource(relPath, rawSrc, variantId) {
  const vid = (variantId || 'V0').trim();
  const cfg = RULE_VARIANTS[vid];
  if (!cfg) throw new Error('rule-variants: unknown variant "' + vid + '"');
  if (vid === 'V0') return rawSrc;
  const src = String(rawSrc).replace(/\r\n/g, '\n');

  if (relPath === 'js/core/state.js' && cfg.cheaperLaser) {
    const target = `    if (key === R.SK.LASER_EYE) {
      const cont = (p.lastEffSkill || p.lastSkill) === R.SK.LASER_EYE; // R32
      if (cont) return { ok: true, ep: 2, hp: 0, beads: null };
      if (!free && p.boom < 1) return { ok: false, reason: '首次激光眼需 1 枚爆破珠' };
      return { ok: true, ep: 1, hp: 0, beads: free ? null : { boom: 1 } };
    }`;
    const replacement = `    if (key === R.SK.LASER_EYE) {
      const cont = (p.lastEffSkill || p.lastSkill) === R.SK.LASER_EYE; // R32 (variant cheaperLaser)
      if (cont) return { ok: true, ep: 1, hp: 0, beads: null };
      if (!free && p.boom < 1) return { ok: false, reason: '首次激光眼需 1 枚爆破珠' };
      return { ok: true, ep: 0, hp: 0, beads: free ? null : { boom: 1 } };
    }`;
    return mustReplace(src, target, replacement, vid + ':state:laserCost');
  }

  if (relPath === 'js/core/resolve.js') {
    let out = src;
    if (cfg.protoReflectMin !== 3) {
      const targetProto = `      for (const it of list) total += (it.amt || 0);
      if (total >= 3) {`;
      const repProto = `      for (const it of list) total += (it.amt || 0);
      if (total >= ${cfg.protoReflectMin}) {`;
      out = mustReplace(out, targetProto, repProto, vid + ':resolve:protoReflectMin');
    }
    if (cfg.twoLaserProto || cfg.breakNonProtoDmg) {
      const targetLaser = `    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      if (!ea || ea.key !== SK.LASER_EYE) continue;
      const t = effTarget(state, ea);
      if (t == null) continue;
      const tb = effectiveAction(state, t);
      const hfs = holoShieldsFrom(state, t);
      let hitAny = false;
      if (tb && (tb.key === SK.TRANSFER || R.GUARD_FAMILY.indexOf(tb.key) >= 0 || (tb.isMirror && copiedGuardKind(tb.key)))) {
        laserVoids.push({ pid: t, byPid: i, srcMirror: ea.isMirror, from: ea.from, to: t });
        hitAny = true;
      }
      if (hfs.length) {
        for (const hf of hfs) laserVoids.push({ pid: hf, byPid: i, srcMirror: ea.isMirror, from: ea.from, to: t });
        hitAny = true;
      }
      if (state.p[t] && state.p[t].baguaExtra) {
        laserClearBagua.push({ pid: t, byPid: i, srcMirror: ea.isMirror, from: ea.from, to: t });
        hitAny = true;
      }
      if (hitAny) laserConsumed[i] = true;
    }`;
      const repLaser = `    const laserCntByTgt = {};
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      if (!ea || ea.key !== SK.LASER_EYE) continue;
      const t = effTarget(state, ea);
      if (t != null) laserCntByTgt[t] = (laserCntByTgt[t] || 0) + 1;
    }
    for (const i of turnOrder(state)) {
      const ea = effectiveAction(state, i);
      if (!ea || ea.key !== SK.LASER_EYE) continue;
      const t = effTarget(state, ea);
      if (t == null) continue;
      const tb = effectiveAction(state, t);
      const hfs = holoShieldsFrom(state, t);
      const twoLaserProto = ${cfg.twoLaserProto ? 'true' : 'false'};
      const breakNonProtoDmg = ${cfg.breakNonProtoDmg ? 'true' : 'false'};
      const tbProto = !!(tb && (tb.key === SK.PROTO || (tb.isMirror && copiedGuardKind(tb.key) === 'proto')));
      const tbOther = !!(tb && !tbProto && (tb.key === SK.TRANSFER || R.GUARD_FAMILY.indexOf(tb.key) >= 0 || (tb.isMirror && copiedGuardKind(tb.key))));
      const canBreakProto = !twoLaserProto || (laserCntByTgt[t] || 0) >= 2;
      let hitProto = false;
      if (tbProto && canBreakProto) {
        laserVoids.push({ pid: t, byPid: i, srcMirror: ea.isMirror, from: ea.from, to: t });
        hitProto = true;
      }
      if (hfs.length && canBreakProto) {
        for (const hf of hfs) laserVoids.push({ pid: hf, byPid: i, srcMirror: ea.isMirror, from: ea.from, to: t });
        hitProto = true;
      }
      if (tbOther) {
        laserVoids.push({ pid: t, byPid: i, srcMirror: ea.isMirror, from: ea.from, to: t });
      }
      if (state.p[t] && state.p[t].baguaExtra) {
        laserClearBagua.push({ pid: t, byPid: i, srcMirror: ea.isMirror, from: ea.from, to: t });
      }
      if (hitProto || (!breakNonProtoDmg && (tbOther || (state.p[t] && state.p[t].baguaExtra)))) {
        laserConsumed[i] = true;
      }
    }`;
      out = mustReplace(out, targetLaser, repLaser, vid + ':resolve:laserPass');
    }
    return out;
  }

  return src;
}

export function variantSandbox(variantId, root) {
  const Rdir = root || ROOT;
  const vid = (variantId || 'V0').trim();
  const sb = {
    console, Math, JSON, Object, Array, Number, String, Error, Infinity,
    isNaN, parseInt, parseFloat, Date, window: {},
  };
  sb.globalThis = sb;
  for (const f of CORE) {
    const raw = readFileSync(join(Rdir, f), 'utf8');
    const src = patchCoreSource(f, raw, vid);
    vm.runInNewContext(src, sb, { filename: f + '@' + vid });
  }
  return sb.window;
}
