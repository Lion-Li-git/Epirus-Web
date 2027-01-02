/* ppo-worker.mjs — PPO 并行 rollout 采集内核（worker_threads 与单线程共用同一份实现）
 *
 * 契约：
 *   - 每局游戏仅依赖确定性 `(seed, gameSeq)`，保证 `--workers=1` 与 `--workers=N` 产生逐位相同轨迹；
 *   - 可选加载 `--ruleVariant` 只读内存规则变体（缺省空 = 原版 js/core）；
 *   - 可选混入历史自对局快照（`selfPlayFrac`）与真实强包池（`poolOppFrac`）。
 */
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadChamp, mulberry32, preShrinkClearStats } from '../../tools/audit-lib.mjs';
import { install as installArch2, readPack2, packCfgExit } from './arch2.mjs';
import { createArena2 } from './arena2.mjs';
import { rosterFromArg, shapesFromArg } from './roster-lib.mjs';
import { makePlacementTrack, placeScoreOf } from '../../tools/placement-lib.mjs';
import { layoutOf, tailOf, tapeForward, tapeBackward, dLogPi, dEntropy } from './pg-lib.mjs';
import { variantSandbox } from './rule-variants.mjs';
import { OPP_SPECS } from '../server/opp-pool.mjs';
import { P2_FNAME, P2_NAMES } from '../../tools/p2-baselines.mjs';
import { makeAsChooser } from '../../tools/bot-chooser-lib.mjs';
import { minePayoffOf, damageCreditShare } from '../../tools/damage-attribution.mjs';
import { applyMinePenalty } from './mine-shape-lib.mjs';
import { purifyStateOf, purifyPayoffOf } from './purify-shape-lib.mjs';

function loadCurrentPoolOpps() {
  const tsv = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'champion-map', 'data', 'page', 'pool-members.tsv');
  if (!existsSync(tsv)) return [];
  const lines = readFileSync(tsv, 'utf8').replace(/\r/g, '').trim().split('\n');
  if (lines.length < 2) return [];
  const head = lines[0].split('\t');
  const iPath = head.indexOf('path'), iTier = head.indexOf('tier');
  if (iPath < 0) return [];
  const rows = lines.slice(1).map((l) => l.split('\t')).filter((c) => c[iPath]);
  const hard = iTier >= 0 ? rows.filter((c) => c[iTier] === 'hard').map((c) => c[iPath]) : [];
  return hard.length ? hard : rows.map((c) => c[iPath]);
}

/* 池对手预设：`--poolOppPreset=legacy` 保留历史 h24 复现；`current` 动态读取现役 `pool-members.tsv` 的 hard 带，
 * 避免硬编码名单随退役漂移（2026-12-20 修复：旧硬编码 7 枚中有 4 枚已退役）。`--poolOppPaths` 仍优先于 preset。 */
export const POOL_OPP_PRESETS = {
  legacy: [
    'docs/artifacts/PG-DR.bak',
    'docs/artifacts/FS-DR.bak',
    'docs/artifacts/FS2-LE26.bak',
    'docs/artifacts/PG-CN.bak',
    'docs/artifacts/PROTO-H2.bak',
    'docs/artifacts/RD-PG.bak',
    'docs/artifacts/DR-R3E.bak',
  ],
  current: loadCurrentPoolOpps(),
};
/** 历史臂（12-06 之前）的默认池——保留可复现，别再当现役默认。 */
export const LEGACY_POOL_OPPS = POOL_OPP_PRESETS.legacy;
/** 现役默认：h64 代表。 */
export const DEFAULT_POOL_OPPS = POOL_OPP_PRESETS.current;

function randChooser(P, T, seed, jiKey) {
  const r = mulberry32(seed);
  return function (state, pid, legal) {
    const cs = P.candidatesFor(state, pid, T.econBase(state, pid, legal), { lockTarget: false }) || [];
    if (!cs.length) return { key: jiKey };
    const c = cs[Math.floor(r() * cs.length)];
    return { key: c.key, target: c.target == null ? null : c.target, target2: c.target2 == null ? null : c.target2, bead: c.bead || null };
  };
}

function buildMixedOppBuilder(ruleVariant, poolOppPaths, poolOppPreset) {
  const preset = POOL_OPP_PRESETS[String(poolOppPreset || 'current')];
  const want = (poolOppPaths && poolOppPaths.length ? poolOppPaths : (preset || DEFAULT_POOL_OPPS));
  /* 池对手是 --poolOppFrac>0 时的显式装配：空表或缺哪个都必须响亮失败，不许静默拿空/半张表继续练。 */
  if (!want.length) throw new Error('ppo-worker: 池对手清单为空（preset=' + String(poolOppPreset || 'current') + '）');
  const missing = want.filter((p) => !existsSync(p));
  if (missing.length) throw new Error('ppo-worker: 池对手包不存在（preset=' + String(poolOppPreset || 'current') + '）：' + missing.join(','));
  const out = [];
  for (const p of want) {
    const raw = readPack2(p);
    const got = packCfgExit(raw, p);
    const Wopp = variantSandbox(ruleVariant);
    installArch2(Wopp, Object.assign({ mutMode: 'seg' }, got.cfg));
    const prm = Wopp.EpirusPolicy.unpack(raw, true);
    if (!prm) throw new Error('ppo-worker: failed to unpack pool opponent ' + p);
    out.push({ name: 'pool:' + p.replace(/^.*[\\/]/, ''), sel: Wopp.EpirusTrainer.policyChooserN(prm, 0.15) });
  }
  return out;
}

export function createRolloutEnv(opts) {
  const o = opts || {};
  const ruleVariant = String(o.ruleVariant || 'V0').trim() || 'V0';
  const W0 = variantSandbox(ruleVariant);
  const refParams = Float64Array.from(loadChamp(W0, 'js/bundled-champion-3p.js', ''));
  const W = variantSandbox(ruleVariant);
  installArch2(W, Object.assign({ mutMode: 'seg' }, o.cfg, o.tacBias ? { tacBias: 1 } : {}));
  const P = W.EpirusPolicy, T = W.EpirusTrainer, R = W.EpirusRules, Bots = W.EpirusBots;
  const ly = layoutOf(P);

  const VALID_SK = new Set(Object.values(R.SK));
  const SK_TYPO_HINT = { big_t: R.SK.BIG_T, mini_t: R.SK.MINI_T, laser_eye: R.SK.LASER_EYE, dual_gun: R.SK.DUAL_GUN };
  const resolveSk = (rawKey, flagName) => {
    if (!rawKey) return null;
    if (VALID_SK.has(rawKey)) return rawKey;
    const byEnum = R.SK[String(rawKey).toUpperCase()];
    if (byEnum && VALID_SK.has(byEnum) && !SK_TYPO_HINT[rawKey]) return byEnum;
    throw new Error('--' + flagName + ' 含未知技能键 "' + rawKey + '"');
  };

  const CROSS_FIRE_W = Math.max(0, Number(o.crossFireW || 0)) || 0;
  const TANK_SHIELD = new Set([R.SK.GUARD, R.SK.JINSHIELD, R.SK.BAGUA, R.SK.SHIFT, R.SK.TRANSFER]);
  const TANK_BAD = new Set([R.SK.REFLECT, R.SK.ARMOR, R.SK.PROTO]);
  const MIRROR_GOOD = new Set([R.SK.BIG_T, R.SK.RAILGUN, R.SK.CANNON, R.SK.TANK, R.SK.SNIPE, R.SK.GUN, R.SK.SWORD, R.SK.DUAL_GUN, R.SK.FIRESTORM, R.SK.LASER_EYE, R.SK.TAUNT, R.SK.TRANSFER, R.SK.MINI_T, R.SK.HOLO]);
  const MIRROR_SELF = new Set([R.SK.RING, R.SK.ARMOR, R.SK.PROTO, R.SK.MINE, R.SK.ROD]);

  function protoThreat(state, pid) {
    let incoming = 0, attackers = 0, transferableIncoming = 0;
    for (const q of state.p || []) {
      if (!q || q.id === pid || q.hp <= 0) continue;
      const def = q.lastSkill && R.byKey[q.lastSkill];
      let dmg = def && def.dmg ? (def.dmg.amt || 0) : 0;
      let trDmg = (def && def.dmg && !(def.pierce && def.pierce.transfer)) ? (def.dmg.amt || 0) : 0;
      if (q.lastTarget === pid && (q.ep || 0) >= 1) { dmg = Math.max(dmg, 1); trDmg = Math.max(trDmg, 1); }
      if ((q.elec || 0) > 0) { dmg = Math.max(dmg, 2); trDmg = Math.max(trDmg, 2); }
      if ((q.ep || 0) >= 5) dmg = Math.max(dmg, 2);   // 大雷穿透转移伤害，不计入 transferableIncoming
      if (dmg > 0) { incoming += dmg; attackers++; }
      if (trDmg > 0) transferableIncoming += trDmg;
    }
    return { incoming, attackers, transferableIncoming };
  }

  const SHAPE_ITEMS = o.shapeKey
    ? String(o.shapeKey).split(',').map((s) => s.trim()).filter(Boolean).map((ent) => {
        const parts = ent.split(':');
        const rawKey = parts[0].trim();
        let key = rawKey, bead = null, cannon3 = false, protoMode = null, tankMode = null, curseMode = null, label = rawKey;
        if (rawKey === 'cannon3') { key = R.SK.CANNON; cannon3 = true; }
        else if (rawKey === 'proto#threat' || rawKey === 'proto#quiet') { key = R.SK.PROTO; protoMode = rawKey.split('#')[1]; }
        else if (rawKey === 'tank#shield' || rawKey === 'tank#bad') { key = R.SK.TANK; tankMode = rawKey.split('#')[1]; }
        else if (rawKey === 'curse#blocked' || rawKey === 'curse#landed') { key = R.SK.CURSE; curseMode = rawKey.split('#')[1]; }
        else if (rawKey.indexOf('#') >= 0) {
          const bits = rawKey.split('#');
          key = R.SK.CHARGE; bead = bits[1];
        } else key = resolveSk(rawKey, 'shapeKey');
        const w = parts.length > 1 ? Number(parts[1]) : Number(o.shapeW || 0);
        return { key, bead, cannon3, protoMode, tankMode, curseMode, label, w };
      })
    : [];

  function shapeHit(d, it) {
    if (d.key !== it.key || (it.bead && d.bead !== it.bead)) return false;
    if (it.cannon3) return ((d.cannonCount || 0) % 3) === 2 && (d.targetEp || 0) >= 3 && d.targetEp === d.oppMaxEp;
    if (it.protoMode === 'threat') return d.protoIncoming >= 2 || (d.protoIncoming >= 1 && d.hp <= 2) || d.protoAttackers >= 2;
    if (it.protoMode === 'quiet') return d.protoIncoming < 2 && !(d.protoIncoming >= 1 && d.hp <= 2) && d.protoAttackers < 2;
    if (it.tankMode === 'shield') return TANK_SHIELD.has(d.targetLastSkill);
    if (it.tankMode === 'bad') return TANK_BAD.has(d.targetLastSkill);
    if (it.curseMode === 'blocked') return d.curseBlocked === true;
    if (it.curseMode === 'landed') return d.curseLanded === true;
    return true;
  }

  const SHAPE_MODES = new Set(o.shapeModes ? String(o.shapeModes).split(',').map((s) => s.trim()).filter(Boolean) : []);
  const NEG_SHAPE_KEYS = new Set(SHAPE_ITEMS.filter((x) => x.w < 0 && !x.curseMode).map((x) => x.key));

  const PG_ROSTER = rosterFromArg(W, T, String(o.arenaPool || ''), 'ppo-worker');
  const PG_SHAPES = shapesFromArg(String(o.arenaShapes || ''), 'ppo-worker');
  const A2 = createArena2(W, Object.assign(
    { refParams, temp: 0.15, highN: 1, wantEvents: 1 },
    PG_ROSTER ? { roster: PG_ROSTER } : { stratified: true, stratCap: 2, stratMix: 0.5 },
    PG_SHAPES ? { shapes: PG_SHAPES } : {},
  ));
  const poolOpps = (Number(o.poolOppFrac || 0) > 0) ? buildMixedOppBuilder(ruleVariant, o.poolOppPaths, o.poolOppPreset) : [];
  const ecoMix = Math.max(0, Math.min(1, Number(o.ecoMix || 0)));
  const ecoPresetName = String(o.ecoPreset || '').trim();
  const ECO_PRESETS = [
    { name: 'turtleWall', bots: ['wall', 'guardspam', 'baguaspam', 'protowall', 'guardgun', 'cautious'] },
    { name: 'heavyFire', bots: ['heavyfire', 'gunspam', 'snipespam', 'targeter', 'gunfocus', 'killsecure'] },
    { name: 'econBurst', bots: ['ringspam', 'beadburst', 'deepsaver', 'deadlineburst', 'farmer', 'prototransfer'] },
    { name: 'meleeTempo', bots: ['aggro', 'earlypressure', 'swordspam', 'tankline', 'piercemix', 'combocounter'] },
    { name: 'curseChaos', bots: ['cursestorm', 'antidef', 'breakdef', 'mix', 'balanced', 'bigtfocus'] },
  ];
  let ecoChoosers = null;
  if (ecoMix > 0) {
    const asCh = makeAsChooser({ T, R });
    const specMap = new Map(OPP_SPECS.map((s) => [s.name, s.fn]));
    ecoChoosers = {};
    for (const preset of ECO_PRESETS) {
      for (const bn of preset.bots) {
        if (ecoChoosers[bn]) continue;
        const fnName = specMap.get(bn);
        if (!fnName || typeof Bots[fnName] !== 'function') throw new Error('ppo-worker: unknown eco bot "' + bn + '"');
        ecoChoosers[bn] = asCh(Bots[fnName]);
      }
    }
  }
  const UNLOCK_ALL = [R.SK.TANK, R.SK.ARMOR, R.SK.PROTO, R.SK.CANNON, R.SK.MINE, R.SK.TAUNT, R.SK.TRANSFER, R.SK.MINI_T, R.SK.LASER_EYE];
  const UNLOCK_OPT = new Set([...UNLOCK_ALL, R.SK.MIRROR, R.SK.ROD, R.SK.PURIFY, R.SK.FIRESTORM]);
  const UNLOCK_KEYS = new Set();
  if (o.unlock) {
    for (const rawTok of String(o.unlock).split(',').map((s) => s.trim()).filter(Boolean)) {
      if (rawTok === 'all') { for (const k of UNLOCK_ALL) UNLOCK_KEYS.add(k); continue; }
      const rk = resolveSk(rawTok, 'unlock');
      if (!UNLOCK_OPT.has(rk)) throw new Error('--unlock 暂仅支持 tank,armor,proto,cannon,mine,taunt,transfer,miniT,laserEye,mirror,rod,purify,firestorm,all，收到 "' + rawTok + '"');
      UNLOCK_KEYS.add(rk);
    }
  }
  const unlockProb = Math.max(0, Math.min(0.4, Number(o.unlockProb || 0)));
  const payoffW = Math.max(0, Number(o.payoffW || 0));
  const pv0Buf = o.pv0 ? Float64Array.from(o.pv0) : null;
  const needProbs0 = Boolean(pv0Buf && Number(o.klCand || 0) > 0);
  const pfspOn = Boolean(o.pfsp);
  /* `--pfspTeamFrac`：`n>2` 时按该概率把**全部脚本对手席**填成同一个 PFSP 抽中的脚本。
   *   为什么要它：`arena2.stratified` 的齐刷桌只在 `pfspOn=false` 分支接（`predN` 只在那条 `else` 里被用），
   *   而 G4 / 人席考卷量的正是 4 席同脚本（4×`reflectspam` / 4×`beadburst` / 4×`gunfocus`）
   *   ⇒ 开了 PFSP 就永远练不到考卷那一格（12-06 实测：`V2-PGCN-P2`/`E3b`/`V2-COMBO5K-COND`/`V2-ARMOR-P3` 全部 2P 96–98% 却被人席否）。
   *   默认 0 时**一次 RNG 都不消耗** ⇒ 默认路径逐位不变（`scratch/arms/FTBASE.bak` 同 seed 双跑钉住）。 */
  const pfspTeamFrac = pfspOn ? Math.max(0, Math.min(1, Number(o.pfspTeamFrac || 0))) : 0;
  const isFixOn = Boolean(o.isFix);
  const placeW = Math.max(0, Math.min(1, Number(o.placeW || 0)));
  const tauntOppProb = Math.max(0, Math.min(0.5, Number(o.tauntOppProb || 0)));
  const TAUNT_SAT_SET = new Set(R.TAUNT_SATISFY || []);

  const pfspBank = [];
  const pfspNames2p = [];
  const pfspNamesN = [];
  if (pfspOn) {
    const asCh = makeAsChooser({ T, R });
    const seen = new Set();
    for (const nm of P2_NAMES) {
      const fnName = P2_FNAME[nm];
      if (!fnName || typeof Bots[fnName] !== 'function') throw new Error('ppo-worker: unknown p2 baseline "' + nm + '"');
      pfspBank.push({ name: nm, in2p: true, sel: asCh(Bots[fnName]) });
      pfspNames2p.push(nm);
      pfspNamesN.push(nm);
      seen.add(nm);
    }
    const EXTRA_PFSP = ['gunspam', 'gunfocus', 'swordspam', 'earlypressure', 'antidef', 'deepsaver',
      'ringspam', 'bigtfocus', 'deadlineburst', 'killsecure', 'piercemix', 'targeter',
      'snipespam', 'mirrorspam', 'dualspam', 'cursestorm', 'cautious', 'prototransfer'];
    const specMap = new Map(OPP_SPECS.map((s) => [s.name, s.fn]));
    for (const nm of EXTRA_PFSP) {
      if (seen.has(nm)) continue;
      const fnName = specMap.get(nm);
      if (!fnName || typeof Bots[fnName] !== 'function') throw new Error('ppo-worker: unknown pfsp script "' + nm + '"');
      pfspBank.push({ name: nm, in2p: false, sel: asCh(Bots[fnName]) });
      pfspNamesN.push(nm);
      seen.add(nm);
    }
  }
  const pfsp2pBank = pfspBank.filter((x) => x.in2p);
  function sampleWeighted(rng, arr, weights) {
    let tot = 0;
    for (let i = 0; i < arr.length; i++) tot += (weights && weights[i] > 0 ? weights[i] : 1);
    let u = rng() * tot;
    for (let i = 0; i < arr.length; i++) {
      u -= (weights && weights[i] > 0 ? weights[i] : 1);
      if (u <= 0) return i;
    }
    return arr.length - 1;
  }

  function playMixedGame(sel, slotIdx, gameSeq, spChoosers, spFrac, poolFrac, seed, pfspW2p, pfspWN) {
    if (!pfspOn && spFrac <= 0 && poolFrac <= 0 && ecoMix <= 0 && placeW <= 0 && tauntOppProb <= 0) return A2.playOne(sel, slotIdx, gameSeq, 101);
    Bots.resetBotMem();
    const shape = A2.shapes[slotIdx];
    const n = shape.n;
    const gameSeed = ((101 + gameSeq * 104729 + slotIdx * 7919 + n * 97) >>> 0) || 1;
    const seat = gameSeq % n;
    const oppRng = mulberry32((seed * 1315423911 ^ gameSeq * 40503 ^ 0x9e3779b9) >>> 0);
    const choosers = new Array(n);
    choosers[seat] = sel;
    const oppPids = [];
    for (let pid = 0; pid < n; pid++) if (pid !== seat) oppPids.push(pid);
    const oppNames = [];

    let useEco = false;
    let ecoPreset = null;
    let ecoRng = null;
    if (ecoMix > 0) {
      ecoRng = mulberry32((seed * 2246822519 ^ gameSeq * 3266489917 ^ 0x85ebca6b) >>> 0);
      if (ecoRng() < ecoMix) {
        useEco = true;
        const ecoPool = ecoPresetName ? ECO_PRESETS.filter((p) => p.name === ecoPresetName) : ECO_PRESETS;
        if (ecoPresetName && ecoPool.length === 0) throw new Error('ppo-worker: unknown --ecoPreset "' + ecoPresetName + '"');
        ecoPreset = ecoPool[(gameSeq + Math.floor(ecoRng() * ecoPool.length)) % ecoPool.length];
      }
    }

    const stratHere = A2.stratified && ((gameSeq * 2654435761 ^ slotIdx * 40503 ^ 101) >>> 0) % 1000 < Math.round(A2.stratMix * 1000);
    const predN = stratHere ? Math.min(oppPids.length, A2.stratCap) : 0;
    const predStart = gameSeq % Math.max(1, A2.predators.length);
    let teamSel = null;   // 提到分支外：游戏记录要带它，好让批次统计能证明"齐刷桌真开过"

    if (pfspOn) {
      if (n === 2) {
        const u = oppRng();
        if (spChoosers.length > 0 && u < spFrac * 0.5) {
          choosers[oppPids[0]] = spChoosers[Math.floor(oppRng() * spChoosers.length)];
        } else if (poolOpps.length > 0 && u < spFrac * 0.5 + poolFrac * 0.5) {
          choosers[oppPids[0]] = poolOpps[Math.floor(oppRng() * poolOpps.length)].sel;
        } else {
          const wi = sampleWeighted(oppRng, pfsp2pBank, pfspW2p);
          choosers[oppPids[0]] = pfsp2pBank[wi].sel;
          oppNames.push(pfsp2pBank[wi].name);
        }
      } else {
        if (pfspTeamFrac > 0 && oppRng() < pfspTeamFrac) {
          const wi = sampleWeighted(oppRng, pfspBank, pfspWN);
          teamSel = pfspBank[wi];
          oppNames.push(teamSel.name);   // 一局只记一次：oppNames 是 PFSP 胜率的 EMA 记账单位（ppo-train:568），按席记会把这一局的权重乘 n−1
        }
        for (let pi = 0; pi < oppPids.length; pi++) {
          const pid = oppPids[pi];
          if (teamSel) { choosers[pid] = teamSel.sel; continue; }
          if (useEco && ecoPreset && pi < oppPids.length - 1) {
            if (spChoosers.length > 0 && ecoRng() < spFrac * 0.4) {
              choosers[pid] = spChoosers[Math.floor(ecoRng() * spChoosers.length)];
            } else {
              const bn = ecoPreset.bots[(Math.floor(ecoRng() * ecoPreset.bots.length) + pi) % ecoPreset.bots.length];
              choosers[pid] = ecoChoosers[bn];
            }
            continue;
          }
          const u = oppRng();
          if (spChoosers.length > 0 && u < spFrac) {
            choosers[pid] = spChoosers[Math.floor(oppRng() * spChoosers.length)];
          } else if (poolOpps.length > 0 && u < spFrac + poolFrac) {
            choosers[pid] = poolOpps[Math.floor(oppRng() * poolOpps.length)].sel;
          } else {
            const wi = sampleWeighted(oppRng, pfspBank, pfspWN);
            choosers[pid] = pfspBank[wi].sel;
            oppNames.push(pfspBank[wi].name);
          }
        }
      }
    } else {
      for (let pi = 0; pi < oppPids.length; pi++) {
        const pid = oppPids[pi];
        if (useEco && ecoPreset) {
          if (spChoosers.length > 0 && ecoRng() < spFrac * 0.4) {
            choosers[pid] = spChoosers[Math.floor(ecoRng() * spChoosers.length)];
          } else {
            const bn = ecoPreset.bots[(Math.floor(ecoRng() * ecoPreset.bots.length) + pi) % ecoPreset.bots.length];
            choosers[pid] = ecoChoosers[bn];
          }
          continue;
        }
        const u = oppRng();
        if (spChoosers.length > 0 && u < spFrac) {
          const sidx = Math.floor(oppRng() * spChoosers.length);
          choosers[pid] = spChoosers[sidx];
        } else if (poolOpps.length > 0 && u < spFrac + poolFrac) {
          const pidx = Math.floor(oppRng() * poolOpps.length);
          choosers[pid] = poolOpps[pidx].sel;
        } else if (pi < predN) {
          const k = A2.predators[(predStart + pi) % A2.predators.length];
          choosers[pid] = A2.fixed(k);
        } else {
          const ri = (gameSeq * 7 + pid * 11 + slotIdx * 13 + 101) % A2.roster.length;
          const e = A2.roster[ri];
          choosers[pid] = e.kind === 'random' ? randChooser(P, T, (gameSeed ^ (pid * 2654435761)) >>> 0, R.SK.JI) : e.sel;
        }
      }
    }

    let tauntOppCasts = 0;
    if (tauntOppProb > 0 && n >= 3) {
      const tauntRng = mulberry32((seed * 2654435761 ^ gameSeq * 1597334677 ^ 0x517cc1b7) >>> 0);
      for (let pi = 0; pi < oppPids.length; pi++) {
        const oppPid = oppPids[pi];
        const baseSel = choosers[oppPid];
        choosers[oppPid] = function (st, pid, legal) {
          const trg = st && st.p && st.p[seat];
          if (st && st.round >= 2 && trg && trg.hp > 0 && !trg.tauntPending && !trg.tauntActive &&
              Array.isArray(legal) && legal.some((l) => l && l.key === R.SK.TAUNT && l.affordable) &&
              tauntRng() < tauntOppProb) {
            tauntOppCasts++;
            return { key: R.SK.TAUNT, target: seat, target2: null, bead: null };
          }
          return baseSel(st, pid, legal);
        };
      }
    }

    const playOpts = { regen: shape.regen != null ? shape.regen : 0, mode: shape.mode };
    const trk = placeW > 0 ? makePlacementTrack() : null;
    if (trk) playOpts.onTurn = trk.onTurn;
    const rm = T.oneGameN(choosers, gameSeed, n, playOpts);
    const st = rm.state;
    const win = rm.winner === seat;
    const draw = rm.winner === 'draw';
    const wv = win ? 1 : (draw ? 0.5 : 0);
    const scoreFirst = (wv - 1 / n) / (1 - 1 / n);
    let scoreNet = scoreFirst;
    if (trk) {
      const rk = trk.ranks(st)[seat];
      const ps = (draw && n === 2) ? 0.5 : placeScoreOf(rk, n);
      const placeNorm = 2 * ps - 1;
      scoreNet = (1 - placeW) * scoreFirst + placeW * placeNorm;
    }
    return { shape: shape.n + ':' + shape.mode, n, mode: shape.mode, win, draw, scoreFirst, scoreNet, rounds: rm.rounds || 0, oppNames, team: teamSel ? teamSel.name : null, tauntOppCasts, evs: st.events || [] };
  }

  function runBatch(req) {
    const pv = Float64Array.from(req.pv);
    const spFrac = Number(req.spFrac || 0);
    const poolFrac = Number(req.poolFrac || 0);
    const pfspW2p = req.pfspW2p || null;
    const pfspWN = req.pfspWN || null;
    const effPayoffW = payoffW * (req.payoffMult == null ? 1 : Number(req.payoffMult));
    const temp = Number(req.temp || 0.5);
    const seed = req.seed | 0;
    const startSeq = req.startSeq | 0;
    const count = req.count | 0;
    const lamC = Number(o.lamC || 0);
    const lamF = Number(o.lamF || 0);
    const lamExp = Number(o.lamExp || 0);
    const penDeadElec = Number(o.penDeadElec || 0);
    const dmgW = Number(o.dmgW || 0);
    const clearW = Number(o.clearW || 0);
    const beadSpendW = Number(o.beadSpendW || 0);
    const defTax = Number(o.defTax || 0);
    const pierceW = Number(o.pierceW || 0);
    const condW = Number(o.condW || 0);
    const pairW = Number(o.pairW || 0);
    const wastePen = Math.max(0, Number(o.wastePen || 0));
    const defCreditW = Math.max(0, Number(o.defCreditW || 0));
    const zeroThreatDefPen = Math.max(0, Number(o.zeroThreatDefPen || 0));
    const quietDefPen = Math.max(0, Number(o.quietDefPen || 0));
    const tauntRespondW = Math.max(0, Number(o.tauntRespondW || 0));
    const holoPen = Math.max(0, Number(o.holoPen || 0));
    const minePen = Math.max(0, Number(o.minePen || 0));
    const privCritic = Boolean(o.privCritic);
    const PURE_DEF_KEYS = new Set([R.SK.GUARD, R.SK.BAGUA, R.SK.JINSHIELD, R.SK.REFLECT, R.SK.ARMOR, R.SK.PROTO, R.SK.SHIFT]);
    const ALL_DEF_KEYS = new Set([R.SK.GUARD, R.SK.BAGUA, R.SK.JINSHIELD, R.SK.REFLECT, R.SK.ARMOR, R.SK.PROTO, R.SK.SHIFT, R.SK.TRANSFER]);

    const spChoosers = (req.spPacks || []).map((buf) => T.policyChooserN(Float64Array.from(buf), 0.15));

    let curGame = null;
    function collector(state, pid, legal) {
      if (!curGame) return { key: R.SK.JI };
      let cands = P.candidatesFor(state, pid, T.econBase(state, pid, legal), { lockTarget: false }) || [];
      /* 2026-12-08 用户裁定：激光眼不在 2P 用（无第三方集火，破防后无人补刀）。训练采集直接屏蔽；
       * 由 2P 局数>2 才允许出现，避免 2P 考卷/回血把这条负价值动作当成奖励。 */
      const aliveN = (state.p || []).filter((q) => q && q.hp > 0).length;
      if (aliveN <= 2) cands = cands.filter((c) => c.key !== R.SK.LASER_EYE);
      const rec = (push, c) => ({ push, key: c.key, bead: c.bead || null, target: c.target == null ? null : c.target, target2: c.target2 == null ? null : c.target2 });
      const asAct = (c) => ({ key: c.key, target: c.target == null ? null : c.target, target2: c.target2 == null ? null : c.target2, bead: c.bead || null });
      if (!cands.length) { curGame.decs.push(rec(true, { key: R.SK.JI })); return { key: R.SK.JI }; }
      const pushed = T.bigTPushPick ? T.bigTPushPick(state, pid, cands) : null;
      if (pushed) { curGame.decs.push(rec(true, pushed)); return asAct(pushed); }
      if (cands.length < 2) { curGame.decs.push(rec(true, cands[0])); return asAct(cands[0]); }
      const fr = P.forwardCands(state, pid, cands, pv, { temp, wantTape: 1 });
      const hctxVec = fr.hctx || tapeForward(fr.tape, pv, ly).hctx;
      const r = curGame.rng();
      const me = state.p[pid];
      const modeHp = (state.mode && state.mode.hp) || 3;
      let aliveLen = 0, leadHp = 0, sumOppHp = 0, oppN = 0, oppMaxEp = 0, oppStickers = 0, chipOppCnt = 0;
      let oppElecTot = 0, oppBoomTot = 0, oppWithBeadCnt = 0, oppMinHp = 99, oppHpSqSum = 0, oppMineSum = 0, oppCanHitCnt = 0, oppHighEpCnt = 0, higherHpCnt = 0, oppRingMax = 0, oppFireWeakCnt = 0;
      const myHpVal = me ? (me.hp || 0) : 0;
      for (let i = 0; i < state.p.length; i++) {
        const q = state.p[i];
        if (!q || q.hp <= 0) continue;
        aliveLen++;
        if (i === pid) continue;
        if (q.hp > leadHp) leadHp = q.hp;
        const qep = q.ep || 0;
        if (qep > oppMaxEp) oppMaxEp = qep;
        if (qep >= 1 && qep <= 3) chipOppCnt++;
        oppStickers += (q.stickers ? q.stickers.length : 0);
        sumOppHp += q.hp; oppN++;
        if (privCritic) {
          const qe = q.elec || 0, qb = q.boom || 0;
          oppElecTot += qe; oppBoomTot += qb;
          if (qe > 0 || qb > 0) oppWithBeadCnt++;
          if (q.hp < oppMinHp) oppMinHp = q.hp;
          oppHpSqSum += q.hp * q.hp;
          oppMineSum += (q.mineArmed ? 1 : 0);
          if (qep >= 1 || qe > 0 || qb > 0) oppCanHitCnt++;
          if (qep >= 3) oppHighEpCnt++;
          if (q.hp > myHpVal) higherHpCnt++;
          if ((q.ringStreak || 0) > oppRingMax) oppRingMax = q.ringStreak || 0;
          if (q.fireWeakNow) oppFireWeakCnt++;
        }
      }
      const sdStart = (state.mode && state.mode.suddenDeath) || 45;
      const priv12 = privCritic ? Float64Array.from([
        oppElecTot / 4,
        oppBoomTot / 4,
        oppWithBeadCnt / Math.max(1, oppN),
        leadHp / modeHp,
        (oppN > 0 ? oppMinHp : 0) / modeHp,
        oppN > 1 ? Math.sqrt(Math.max(0, oppHpSqSum / oppN - (sumOppHp / oppN) * (sumOppHp / oppN))) / modeHp : 0,
        oppMineSum / 4,
        oppCanHitCnt / Math.max(1, oppN),
        oppHighEpCnt / Math.max(1, oppN),
        (me ? ((me.elec || 0) + (me.boom || 0)) : 0) / 4,
        oppN > 0 ? (1 - higherHpCnt / oppN) : 1,
        Math.min(1, oppMaxEp / 12),
        state.round >= sdStart ? 1 : 0,
        Math.max(0, Math.min(1, (sdStart - state.round) / Math.max(1, sdStart))),
        (me && me.mineArmed) ? 1 : 0,
        (me && me.fireWeakNow) ? 1 : 0,
        Math.min(1, oppRingMax / 3),
        oppFireWeakCnt / Math.max(1, oppN),
      ]) : null;
      const threat = protoThreat(state, pid);
      let sampleProbs = fr.probs;
      let isExplored = false;
      const unlockMark = (unlockProb > 0 && UNLOCK_KEYS.size > 0) ? new Uint8Array(fr.probs.length) : null;
      let unlockLifted = false;
      if (unlockMark) {
        const unlockIdxs = [];
        const ccMod = me ? ((me.cannonCount || 0) % 3) : 0;
        for (let i = 0; i < cands.length; i++) {
          const c = cands[i];
          if (!UNLOCK_KEYS.has(c.key)) continue;
          if (c.key === R.SK.TANK && c.target != null && TANK_SHIELD.has(state.p[c.target]?.lastSkill)) unlockIdxs.push(i);
          else if (c.key === R.SK.PROTO) {
            const cannonSoon = (state.p || []).some((q, qi) => qi !== pid && q && q.hp > 0 && ((q.cannonCount || 0) % 3) === 2);
            if (threat.incoming >= 2 || threat.attackers >= 2 || cannonSoon || (threat.incoming >= 1 && (me?.hp || 0) <= 2)) unlockIdxs.push(i);
          }
          else if (c.key === R.SK.ARMOR && aliveLen >= 3 && chipOppCnt >= 2 && (me?.hp || 0) >= 2 && c.target != null && !(state.p[c.target]?.fireWeakNow)) unlockIdxs.push(i);
          else if (c.key === R.SK.CANNON && c.target != null && ((ccMod === 2 && (state.p[c.target]?.ep || 0) >= 3 && (state.p[c.target]?.ep || 0) >= oppMaxEp) || (ccMod < 2 && (me?.ep || 0) >= 2 && aliveLen <= 4 && (oppMaxEp >= 3 || state.p[c.target]?.lastSkill === R.SK.REFLECT || R.GUARD_FAMILY.includes(state.p[c.target]?.lastSkill))))) unlockIdxs.push(i);
          else if (c.key === R.SK.MINE && aliveLen >= 4 && threat.attackers >= 1 && (me?.hp || 0) >= 2 && !(me?.mineArmed)) unlockIdxs.push(i);
          else if (c.key === R.SK.TAUNT && c.target != null) {
            const o = state.p[c.target];
            if (o && o.hp > 0 && !o.tauntPending && !o.tauntActive &&
                ((o.ringStreak || 0) > 0 || (o.ep || 0) <= 1 || (me?.ep || 0) >= 4)) unlockIdxs.push(i);
          } else if (c.key === R.SK.TRANSFER) {
            const tauntedRichOpp = state.p.some((q, qi) => qi !== pid && q && q.hp > 0 && (q.tauntBy || []).includes(pid) && (q.ep || 0) >= 2);
            if (tauntedRichOpp || threat.transferableIncoming >= 2 || (threat.transferableIncoming >= 1 && (me?.hp || 0) <= 2)) unlockIdxs.push(i);
          } else if (c.key === R.SK.MINI_T && c.target != null) {
            const o = state.p[c.target];
            if (o && o.hp > 0 && (o.ep || 0) >= 2 && !(o.rodGuard > 0)) unlockIdxs.push(i);
          } else if (c.key === R.SK.LASER_EYE && c.target != null && aliveLen >= 3) {
            const o = state.p[c.target];
            const oDef = o && (R.GUARD_FAMILY.includes(o.lastSkill) || o.lastSkill === R.SK.TRANSFER);
            if (o && o.hp > 0 && (oDef || ((o.ep || 0) >= 2 && me?.lastSkill === R.SK.LASER_EYE))) unlockIdxs.push(i);
          } else if (c.key === R.SK.MIRROR && aliveLen >= 3 && c.target != null && c.target2 != null && c.target !== c.target2) {
            const o = state.p[c.target];
            if (o && o.hp > 0 && (o.lastSkill === R.SK.CHARGE || MIRROR_GOOD.has(o.lastSkill) || (o.ep || 0) >= 2)) unlockIdxs.push(i);
          } else if (c.key === R.SK.ROD && oppMaxEp >= 3 && !(me?.rodGuard > 0)) {
            unlockIdxs.push(i);
          } else if (c.key === R.SK.PURIFY && me) {
            if (purifyStateOf(me).ready) unlockIdxs.push(i);
          } else if (c.key === R.SK.FIRESTORM) {
            let liveStickers = 0, armorSticker = false;
            for (let qi = 0; qi < state.p.length; qi++) {
              const q = state.p[qi];
              if (qi === pid || !q || q.hp <= 0 || !Array.isArray(q.stickers)) continue;
              for (const st of q.stickers) if (st.owner === pid && st.age <= 3) { liveStickers++; if (q.fireWeakNow) armorSticker = true; }
            }
            if (liveStickers >= 2 || armorSticker) unlockIdxs.push(i);
          }
        }
        if (unlockIdxs.length > 0) {
          let curMass = 0;
          for (const ui of unlockIdxs) { curMass += fr.probs[ui]; unlockMark[ui] = 1; }
          if (curMass < unlockProb && (1 - curMass) > 1e-12) {
            const restScale = (1 - unlockProb) / (1 - curMass);
            const addEach = (unlockProb - curMass) / unlockIdxs.length;
            const mod = new Float64Array(fr.probs.length);
            let sumM = 0;
            for (let i = 0; i < fr.probs.length; i++) {
              mod[i] = unlockMark[i] ? (fr.probs[i] + addEach) : (fr.probs[i] * restScale);
              sumM += mod[i];
            }
            if (sumM > 0) { for (let i = 0; i < mod.length; i++) mod[i] /= sumM; }
            sampleProbs = mod;
            unlockLifted = true;
          }
        }
      }
      let acc = 0, idx = sampleProbs.length - 1;
      for (let i = 0; i < sampleProbs.length; i++) { acc += sampleProbs[i]; if (r < acc) { idx = i; break; } }
      if (unlockLifted && unlockMark[idx]) isExplored = true;
      let H = 0;
      for (let i = 0; i < fr.probs.length; i++) if (fr.probs[i] > 1e-12) H -= fr.probs[i] * Math.log(fr.probs[i]);
      const target = cands[idx].target == null ? null : state.p[cands[idx].target];
      const targetEp = target ? (target.ep || 0) : 0;
      let tauntedOppEp = -1;
      for (let i = 0; i < state.p.length; i++) {
        if (i === pid) continue;
        const q = state.p[i];
        if (q && q.hp > 0 && (q.tauntBy || []).includes(pid)) {
          const qep = q.ep || 0;
          if (qep > tauntedOppEp) tauntedOppEp = qep;
        }
      }
      const meanOppHp = oppN > 0 ? sumOppHp / oppN : (me ? me.hp : 0);
      const myStickers = me && me.stickers ? me.stickers.length : 0;
      const maxRounds = Math.max(1, (state.mode && state.mode.maxRounds) || 60);
      const feat16 = Float64Array.from([
        Math.min(1, state.round / maxRounds),
        (me ? (me.hp || 0) / modeHp : 0),
        (me ? Math.min(me.ep, 12) / 12 : 0),
        (me && me.elec ? 1 : 0),
        (me && me.boom ? 1 : 0),
        (me ? (me.ringStreak || 0) / 3 : 0),
        (me ? (me.cannonCount || 0) / 3 : 0),
        state.p.length / 10,
        aliveLen / 10,
        modeHp / 6,
        (me ? (me.hp - leadHp) / 5 : 0),
        (me ? (me.hp - meanOppHp) / 5 : 0),
        aliveLen <= 2 ? 1 : 0,
        Math.min(oppMaxEp, 6) / 6,
        Math.min(myStickers, 3) / 3,
        Math.min(oppStickers, 3) / 3,
      ]);
      const oldLogPi = Math.log(Math.max(1e-300, fr.probs[idx]));
      const behaviorLogPi = (isFixOn && unlockLifted) ? Math.log(Math.max(1e-300, sampleProbs[idx])) : null;
      let probs0 = null;
      if (needProbs0) {
        const act0 = tapeForward(fr.tape, pv0Buf, ly);
        probs0 = Float64Array.from(tailOf(act0.logits, fr.tape.keys, temp).probs);
      }
      let condIdx = -1;
      if (condW > 0) {
        const isPierceKey = (c) => c.key === R.SK.CANNON || c.key === R.SK.SWORD || c.key === R.SK.RAILGUN || c.key === R.SK.LASER_EYE;
        const isDefSkill = (c) => c.target == null || (state.p[c.target] && (R.GUARD_FAMILY.includes(state.p[c.target].lastSkill) || state.p[c.target].lastSkill === R.SK.REFLECT || state.p[c.target].lastSkill === R.SK.TRANSFER));
        const def = cands.findIndex((c) => isPierceKey(c) && isDefSkill(c));
        if (def >= 0) condIdx = def;
        else {
          const atkOn = state.p.some((q, qi) => qi !== pid && q && q.hp > 0 && [R.SK.GUN, R.SK.TANK, R.SK.SWORD, R.SK.SNIPE, R.SK.RAILGUN].includes(q.lastSkill));
          if (atkOn) { const r = cands.findIndex((c) => c.key === R.SK.REFLECT); if (r >= 0) condIdx = r; else { const g = cands.findIndex((c) => c.key === R.SK.GUARD); if (g >= 0) condIdx = g; } }
        }
        batchStat.condDecs++; if (condIdx >= 0) batchStat.condHits++;
      }
      let pairTape = null, pairIdx = -1;
      if (pairW > 0) {
        let oi = -1, want = null;
        for (let i = 0; i < state.p.length; i++) {
          const q = state.p[i]; if (!q || q.hp <= 0 || i === pid) continue;
          if (R.GUARD_FAMILY.includes(q.lastSkill) || q.lastSkill === R.SK.REFLECT || q.lastSkill === R.SK.TRANSFER) { oi = i; want = R.SK.REFLECT; break; }
          if ([R.SK.GUN, R.SK.TANK, R.SK.SWORD, R.SK.SNIPE, R.SK.RAILGUN].includes(q.lastSkill) && oi < 0) { oi = i; want = R.SK.CANNON; }
        }
        if (oi >= 0) {
          const cf = JSON.parse(JSON.stringify(state));
          cf.p[oi].lastSkill = want === R.SK.REFLECT ? R.SK.GUN : R.SK.GUARD;
          const cfCands = P.candidatesFor(cf, pid, T.econBase(cf, pid, legal), { lockTarget: false }) || [];
          let ci = cfCands.findIndex((c) => c.key === want);
          if (ci < 0) ci = cfCands.findIndex((c) => c.key === (want === R.SK.REFLECT ? R.SK.GUARD : R.SK.RAILGUN));
          if (ci >= 0) { pairIdx = ci; pairTape = P.forwardCands(cf, pid, cfCands, pv, { temp, wantTape: 1 }).tape; }
        }
      }
      let tauntCanSat = false, tauntGuideIdx = -1, tauntLowEp = false;
      if (tauntRespondW > 0 && me && me.tauntActive && Array.isArray(me.tauntBy) && me.tauntBy.length > 0) {
        tauntLowEp = (me.ep || 0) <= 1;
        let bestP = -1;
        for (let ci = 0; ci < cands.length; ci++) {
          const cc = cands[ci];
          if (!TAUNT_SAT_SET.has(cc.key)) continue;
          const cdef = R.byKey[cc.key];
          const hitsTaunter = me.tauntBy.includes(cc.target) || me.tauntBy.includes(cc.target2) ||
            (cdef && cdef.target === 'all') || cc.key === R.SK.FIRESTORM;
          if (!hitsTaunter) continue;
          tauntCanSat = true;
          const cp = fr.probs[ci] || 0;
          if (cp > bestP) { bestP = cp; tauntGuideIdx = ci; }
        }
      }
      const oppAnyBead = quietDefPen > 0 && (state.p || []).some((q, qi) => qi !== pid && q && q.hp > 0 && ((q.elec || 0) > 0 || (q.boom || 0) > 0));
      const quietDefTurn = quietDefPen > 0 && aliveLen >= 3 && (threat.incoming || 0) === 0 && oppMaxEp <= 1 && !oppAnyBead;
      let quietAltCandIdx = -1;
      if (quietDefTurn) {
        let bestAltP = -1;
        for (let ci = 0; ci < cands.length; ci++) {
          const ck = cands[ci].key;
          if (PURE_DEF_KEYS.has(ck) || (holoPen > 0 && ck === R.SK.HOLO)) continue;
          const cp = fr.probs[ci] || 0;
          if (cp > bestAltP) { bestAltP = cp; quietAltCandIdx = ci; }
        }
      }
      const ev0Base = (holoPen > 0 || payoffW > 0) && state.events ? state.events.length : null;
      curGame.decs.push({
        push: false,
        condIdx, tauntCanSat, tauntGuideIdx, tauntLowEp, quietDefTurn, quietAltCandIdx, quietAltIdx: -1, pairTape, pairIdx,
        tape: fr.tape,
        idx,
        oldLogPi,
        behaviorLogPi,
        explored: isExplored,
        probs0,
        key: cands[idx].key,
        bead: cands[idx].bead || null,
        target: cands[idx].target == null ? null : cands[idx].target,
        targetEp,
        tauntedOppEp,
        alive: aliveLen,
        oppMaxEp,
        targetLastSkill: target ? (target.lastSkill || null) : null,
        protoIncoming: threat.incoming,
        protoAttackers: threat.attackers,
        cannonCount: me ? (me.cannonCount || 0) : 0,
        hp: me ? (me.hp || 0) : 0,
        ep: me ? (me.ep || 0) : 0,
        elec: me ? (me.elec || 0) : 0,
        H,
        hctx: Float64Array.from(hctxVec),
        feat16,
        ...(priv12 ? { priv12 } : {}),
        ...((holoPen > 0 || payoffW > 0) ? { targetHp: target ? (target.hp || 0) : 0, ev0: ev0Base } : {}),
      });
      return asAct(cands[idx]);
    }

    const episodes = [];
    const batchStat = {
      score: 0, fire: 0, charge: 0, deadElec: 0, beadExp: 0, beadSpent: 0, dmgAmt: 0,
      clearKills: 0, ent: 0, decs: 0, condHits: 0, condDecs: 0, zipGames: 0, zipBad: 0, shapeHits: {}, keyCounts: {},
      teamGames: 0,
      beadSpendBonus: 0, beadSpendEvents: 0, beadExpireEvents: 0,
      payoffHits: { tank: 0, armor: 0, proto: 0, cannon: 0, mine: 0, taunt: 0, transfer: 0, miniT: 0, laserEye: 0, mirror: 0, combo: 0, rod: 0, purify: 0 },
    };

    for (let g = 0; g < count; g++) {
      const gameSeq = startSeq + g;
      const slot = A2.loopShapes[gameSeq % A2.loopShapes.length];
      const seat = gameSeq % slot.n;
      curGame = { decs: [], gid: gameSeq, rng: mulberry32((seed * 2654435761 ^ gameSeq * 40503) >>> 0) };
      const row = playMixedGame(collector, slot.idx, gameSeq, spChoosers, spFrac, poolFrac, seed, pfspW2p, pfspWN);
      const ds = curGame.decs;
      curGame = null;
      batchStat.score += (row.scoreFirst != null ? row.scoreFirst : row.scoreNet);
      if (row.team) batchStat.teamGames++;
      if (row.tauntOppCasts) batchStat.tauntOppCasts = (batchStat.tauntOppCasts || 0) + row.tauntOppCasts;

      const evs = (row.evs || []).filter((e) => e.type === 'action' && e.pid === seat);
      batchStat.zipGames++;
      if (evs.length !== ds.length) { batchStat.zipBad++; continue; }

      if (SHAPE_ITEMS.some((it) => it.curseMode)) {
        for (let i = 0; i < ds.length; i++) {
          const d = ds[i];
          if (d.push || d.key !== R.SK.CURSE || d.target == null || evs[i].outcome !== 'ok') continue;
          const start = row.evs.indexOf(evs[i]);
          if (start < 0) continue;
          const next = (i + 1 < evs.length) ? row.evs.indexOf(evs[i + 1]) : -1;
          const end = next > start ? next : row.evs.length;
          let landed = false;
          for (let k = start + 1; k < end; k++) {
            const e = row.evs[k];
            if (e && e.type === 'curse' && e.owner === seat && e.pid === d.target) { landed = true; break; }
          }
          d.curseLanded = landed;
          d.curseBlocked = !landed;
        }
      }

      const shape = new Float64Array(ds.length);
      const allowPosShape = !SHAPE_MODES.size || SHAPE_MODES.has(slot.mode);
      let lastFireIdx = -1;
      if (NEG_SHAPE_KEYS.has(R.SK.CURSE)) {
        for (let i = ds.length - 1; i >= 0; i--) {
          if (!ds[i].push && ds[i].key === R.SK.FIRESTORM && evs[i].outcome === 'ok') { lastFireIdx = i; break; }
        }
      }
      for (let i = 0; i < ds.length; i++) {
        const d = ds[i], e = evs[i];
        if (e.outcome === 'ok') batchStat.keyCounts[d.key] = (batchStat.keyCounts[d.key] || 0) + 1;
        if (!d.push && e.outcome === 'ok') {
          if (allowPosShape && d.key === R.SK.RAILGUN) { shape[i] += lamF; batchStat.fire++; }
          else if (allowPosShape && d.key === R.SK.CHARGE && d.ep >= 3 && d.elec === 0 && (!penDeadElec || (d.bead || 'elec') === 'elec')) { shape[i] += lamC; batchStat.charge++; }
          else if (penDeadElec > 0 && d.key === R.SK.CHARGE && (d.bead || 'elec') === 'elec' && d.ep < 3) { shape[i] -= penDeadElec; batchStat.deadElec++; }
          for (const it of SHAPE_ITEMS) if (shapeHit(d, it) && (it.w < 0 || allowPosShape)) {
            if (it.key === R.SK.CURSE && it.w < 0 && !it.curseMode && i < lastFireIdx) continue;
            shape[i] += it.w; batchStat.shapeHits[it.label] = (batchStat.shapeHits[it.label] || 0) + 1;
          }
          if (defTax > 0 && allowPosShape && (d.key === R.SK.GUARD || d.key === R.SK.REFLECT || d.key === R.SK.BAGUA)) shape[i] -= defTax;
        }
        if (!d.push) { batchStat.ent += d.H; batchStat.decs++; }
      }
      /* —— 集火实现的价值（`--crossFireW`，2026-12-08 下午）——
       * 口径：我这一手激光眼**确实 void 掉了防御**（事件 `voided` 且 byPid=seat/by=LASER_EYE）之后，
       *       同回合其他玩家打进该目标的伤害之和（封顶 3）。缺省 0 ⇒ 整块跳过，默认路径逐字不变（§17 同 seed 已证）。
       * 为什么要有：实测把训练桌换成真桌阵容（集火密度 4%→32%）**对学出来的东西没有影响**（E1 与对照 E1c 读数重合），
       *   因为现行奖励只给"我 void 了"和"我自己打出伤害"付账，集火实现的价值一分不给 ⇒ 环境改了频率、改不了梯度。
       * 窗口取法与上面 curse 落点那段同一形状：本决策的 action 事件 → 下一决策的 action 事件之间。 */
      if (CROSS_FIRE_W > 0 && allowPosShape) {
        for (let i = 0; i < ds.length; i++) {
          const d = ds[i];
          if (d.push || d.key !== R.SK.LASER_EYE || d.target == null || evs[i].outcome !== 'ok') continue;
          const start = row.evs.indexOf(evs[i]);
          if (start < 0) continue;
          const next = (i + 1 < evs.length) ? row.evs.indexOf(evs[i + 1]) : -1;
          const end = next > start ? next : row.evs.length;
          let voided = false, ally = 0;
          for (let k = start + 1; k < end; k++) {
            const e2 = row.evs[k];
            if (!e2) continue;
            if (e2.type === 'voided' && e2.by === R.SK.LASER_EYE && (e2.byPid === seat || (Array.isArray(e2.byPids) && e2.byPids.indexOf(seat) >= 0))) voided = true;
            else if (e2.type === 'damage' && e2.to === d.target) {
              if (Array.isArray(e2.sourceShares) && e2.sourceShares.length) {
                if (e2.sourceShares.indexOf(seat) < 0) ally += (e2.amt || 0);
                else if (e2.sourceShares.length > 1) ally += (e2.amt || 0) * (1 - 1 / e2.sourceShares.length);
              } else if (e2.source !== seat) ally += (e2.amt || 0);
            }
          }
          if (voided && ally > 0) {
            shape[i] += CROSS_FIRE_W * Math.min(3, ally);
            batchStat.crossFireHits = (batchStat.crossFireHits || 0) + 1;
            batchStat.crossFireDmg = (batchStat.crossFireDmg || 0) + ally;
          }
        }
      }
      if ((holoPen > 0 || effPayoffW > 0) && allowPosShape) {
        const HOLO_PREP = new Set([R.SK.RING, R.SK.CHARGE, R.SK.CURSE, R.SK.FIRESTORM, R.SK.MINE, R.SK.ROD, R.SK.BIG_T, R.SK.CANNON]);
        const HOLO_HIGH = new Set([R.SK.SNIPE, R.SK.RAILGUN, R.SK.CANNON, R.SK.FIRESTORM]);
        for (let i = 0; i < ds.length; i++) {
          const d = ds[i];
          if (d.push || d.key !== R.SK.HOLO || d.target == null || evs[i].outcome !== 'ok') continue;
          const startAct = row.evs.indexOf(evs[i]);
          if (startAct < 0) continue;
          const rStart = d.ev0 != null ? d.ev0 : startAct;
          const t = d.target;
          let selfProto = false, ambiguous = false, tKey = null, seenRes = false;
          let pts = 0, blockedHp = 0, actualDmg = 0, healedHp = 0, diedInRound = false;
          for (let k = rStart; k < row.evs.length; k++) {
            const e2 = row.evs[k];
            if (!e2) continue;
            if (seenRes && e2.type === 'action') break;
            if (k > startAct && e2.type !== 'action' && e2.type !== 'bead' && e2.type !== 'mineArm' && !(e2.type === 'damage' && (e2.via === 'cost' || e2.via === 'ban'))) seenRes = true;
            if (e2.type === 'holoSet' && e2.target === t && e2.pid !== seat) ambiguous = true;
            else if (e2.type === 'action' && e2.pid === t && e2.outcome === 'ok') {
              if (!tKey) tKey = e2.key;
              if (e2.key === R.SK.PROTO) selfProto = true;
            } else if ((e2.type === 'mirrorCopySelf' && e2.pid === t && e2.key === R.SK.PROTO) ||
                       (e2.type === 'guardSet' && e2.pid === t && e2.key === R.SK.PROTO && e2.copied)) {
              selfProto = true;
            } else if (e2.type === 'damage' && e2.to === t) actualDmg += Math.max(0, e2.amt || 0);
            else if (e2.type === 'heal' && e2.pid === t) healedHp += Math.max(0, e2.amt || 0);
            else if (e2.type === 'death' && e2.pid === t) diedInRound = true;
          }
          if (!selfProto && !ambiguous) {
            seenRes = false;
            for (let k = rStart; k < row.evs.length; k++) {
              const e2 = row.evs[k];
              if (!e2) continue;
              if (seenRes && e2.type === 'action') break;
              if (k > startAct && e2.type !== 'action' && e2.type !== 'bead' && e2.type !== 'mineArm' && !(e2.type === 'damage' && (e2.via === 'cost' || e2.via === 'ban'))) seenRes = true;
              if (e2.type === 'blocked' && e2.to === t && e2.by === '原型制御') {
                blockedHp += Math.max(0, e2.amt || 0);
                pts += HOLO_HIGH.has(e2.via) ? 1 : 0.5;
              } else if (e2.type === 'reflect' && e2.to === t && e2.by === 'proto') {
                pts += Math.max(0, e2.amt || 0);
              }
            }
          }
          if (pts > 0) {
            if (effPayoffW > 0) {
              const lethal = blockedHp > 0 && !diedInRound && (d.targetHp || 0) > 0 && ((d.targetHp + healedHp - actualDmg - blockedHp) <= 0);
              shape[i] += effPayoffW * (Math.min(2, pts) + (lethal ? 0.5 : 0));
            }
            batchStat.holoHits = (batchStat.holoHits || 0) + 1;
          } else if (holoPen > 0) {
            const isPrep = HOLO_PREP.has(tKey);
            const isDef = tKey && R.byKey[tKey] && R.byKey[tKey].cat === R.CAT.DEFENSE;
            if (selfProto || ambiguous || (!isPrep && !isDef)) {
              shape[i] -= holoPen;
              batchStat.holoWaste = (batchStat.holoWaste || 0) + 1;
            } else if (isDef) {
              shape[i] -= holoPen;
              batchStat.holoDefWaste = (batchStat.holoDefWaste || 0) + 1;
            }
          }
        }
      }
      if (minePen > 0 && allowPosShape) {
        applyMinePenalty({ R, ds, evs: row.evs || [], seat, minePen, allowPosShape, shape, batchStat });
      }
      if (lamExp > 0 || (allowPosShape && (effPayoffW > 0 || wastePen > 0 || dmgW > 0 || clearW > 0 || beadSpendW > 0 || pierceW > 0 || defCreditW > 0 || zeroThreatDefPen > 0 || quietDefPen > 0 || tauntRespondW > 0))) {
        let ai = -1;
        let activeMineAi = -1, minePaid = 0, protoPaid = 0, armorPaid = 0, transferPaid = 0;
        let activeRodAi = -1, rodPaid = 0;
        const rodShapeOn = UNLOCK_KEYS.has(R.SK.ROD);
        const purShapeOn = UNLOCK_KEYS.has(R.SK.PURIFY);
        const payHit = wastePen > 0 ? new Uint8Array(ds.length) : null;
        const defBlocked = (defCreditW > 0 || zeroThreatDefPen > 0 || quietDefPen > 0) ? new Float64Array(ds.length) : null;
        const lastChg = { elec: -1, boom: -1 };
        for (const e of (row.evs || [])) {
          if (wastePen > 0 && allowPosShape && e.type === 'firestorm' && e.pid === seat && ai >= 0 && ai < ds.length && !ds[ai].push && ds[ai].key === R.SK.FIRESTORM) {
            if ((e.n || 0) > 0) {
              payHit[ai] = 1;
              if (effPayoffW > 0) shape[ai] += effPayoffW * 0.4 * Math.min(3, e.n);
            }
          }
          if (allowPosShape && (payHit || effPayoffW > 0) && ai >= 0 && ai < ds.length && !ds[ai].push && ds[ai].key === R.SK.MIRROR && e.pid === seat) {
            if (e.type === 'mirror' && MIRROR_GOOD.has(e.key)) {
              if (payHit) payHit[ai] = 1;
              if (effPayoffW > 0) { shape[ai] += effPayoffW * 0.85; batchStat.payoffHits.mirror++; }
            } else if (e.type === 'mirrorCopySelf' && MIRROR_SELF.has(e.key)) {
              if (payHit) payHit[ai] = 1;
              if (effPayoffW > 0) { shape[ai] += effPayoffW * 0.45; batchStat.payoffHits.mirror++; }
            }
          }
          if (allowPosShape && (effPayoffW > 0 || payHit || defBlocked) && ai >= 0 && ai < ds.length && !ds[ai].push) {
            if (e.type === 'taunt' && e.pid === seat && ds[ai].key === R.SK.TAUNT) {
              if ((ds[ai].targetEp || 0) <= 1 || (ds[ai].ep || 0) >= 4) {
                if (effPayoffW > 0) { shape[ai] += effPayoffW * 0.35; batchStat.payoffHits.taunt++; }
                if (payHit) payHit[ai] = 1;
              }
            } else if (e.type === 'transfer' && e.to === seat && (e.amt || 0) > 0 && ds[ai].key === R.SK.TRANSFER) {
              if (effPayoffW > 0) {
                const inc = Math.min(2.0 * effPayoffW - transferPaid, effPayoffW * 0.9 * Math.min(2, e.amt));
                if (inc > 0) { shape[ai] += inc; transferPaid += inc; batchStat.payoffHits.transfer++; }
              }
              if (payHit) payHit[ai] = 1;
              if (defBlocked) defBlocked[ai] += Math.min(2, e.amt || 1);
            } else if (e.type === 'voided' && e.byPid === seat && e.by === R.SK.MINI_T && ds[ai].key === R.SK.MINI_T && e.voids !== R.SK.JI) {
              if (effPayoffW > 0) { shape[ai] += effPayoffW * 0.7; batchStat.payoffHits.miniT++; }
              if (payHit) payHit[ai] = 1;
            } else if (e.type === 'voided' && e.by === R.SK.LASER_EYE && ds[ai].key === R.SK.LASER_EYE) {
              const lShare = Array.isArray(e.byPids) ? (e.byPids.indexOf(seat) >= 0 ? 1 / e.byPids.length : 0) : (e.byPid === seat ? 1 : 0);
              if (lShare > 0) {
                if (effPayoffW > 0) { shape[ai] += effPayoffW * 0.8 * lShare; batchStat.payoffHits.laserEye += lShare; }
                if (payHit) payHit[ai] = 1;
              }
            }
          }
          if (e.type === 'damage') {
            const dShare = e.via === 'mine' ? 0 : ((Array.isArray(e.sourceShares) && e.sourceShares.length)
              ? (e.sourceShares.indexOf(seat) >= 0 ? 1 / e.sourceShares.length : 0)
              : (e.source === seat ? 1 : 0));
            if (allowPosShape && dShare > 0 && e.to !== seat && (e.amt || 0) > 0 && ai >= 0 && ai < ds.length && !ds[ai].push) {
              const sdAmt = (e.amt || 0) * dShare;
              if (dmgW > 0) { shape[ai] += dmgW * Math.min(2, sdAmt); batchStat.dmgAmt += sdAmt; }
              if (pierceW > 0 && e.to === ds[ai].target) {
                const tl = ds[ai].targetLastSkill;
                const defTarget = R.GUARD_FAMILY.includes(tl) || tl === R.SK.REFLECT || tl === R.SK.TRANSFER;
                const card = R.byKey[e.via];
                const isPierce = !!(card && card.pierce && (card.pierce.defense || card.pierce.reflect)) || e.via === R.SK.CANNON || e.via === R.SK.LASER_EYE;
                if (defTarget && isPierce) { shape[ai] += pierceW * Math.min(2, sdAmt); batchStat.pierceDmg = (batchStat.pierceDmg || 0) + sdAmt; }
              }
              if ((effPayoffW > 0 || payHit) && e.via === R.SK.TANK && ds[ai].key === R.SK.TANK) {
                if (effPayoffW > 0) {
                  const mult = TANK_SHIELD.has(ds[ai].targetLastSkill) ? 1.2 : 0.4;
                  shape[ai] += effPayoffW * mult;
                  batchStat.payoffHits.tank++;
                }
                if (payHit && TANK_SHIELD.has(ds[ai].targetLastSkill)) payHit[ai] = 1;
              } else if ((effPayoffW > 0 || payHit) && e.via === R.SK.CANNON && ds[ai].key === R.SK.CANNON) {
                if ((ds[ai].cannonCount % 3) !== 2) {
                  const worthCannon = (ds[ai].oppMaxEp || 0) >= 3 || ds[ai].targetLastSkill === R.SK.REFLECT || R.GUARD_FAMILY.includes(ds[ai].targetLastSkill);
                  if (worthCannon) {
                    if (effPayoffW > 0) shape[ai] += effPayoffW * 0.4;
                    if (payHit && ((ds[ai].targetEp || 0) >= 2 || (ds[ai].ep || 0) >= 2)) payHit[ai] = 1;
                  }
                }
              } else if ((effPayoffW > 0 || payHit) && e.via === R.SK.LASER_EYE && ds[ai].key === R.SK.LASER_EYE) {
                if (Array.isArray(e.sourceShares) && e.sourceShares.length) {
                  if (effPayoffW > 0) {
                    shape[ai] += effPayoffW * 0.8 * Math.min(2, sdAmt);
                    batchStat.payoffHits.laserEye += dShare;
                  }
                  if (payHit) payHit[ai] = 1;
                }
              }
            } else if (allowPosShape && (effPayoffW > 0 || payHit) && e.via === 'mine' && e.to !== seat && (e.amt || 0) > 0 && activeMineAi >= 0 && activeMineAi < ds.length) {
              const mp = minePayoffOf(e, seat, { payoffW: effPayoffW || 1, alive: ds[activeMineAi].alive || 0, paid: minePaid });
              if (effPayoffW > 0 && mp.inc > 0) {
                shape[activeMineAi] += mp.inc;
                minePaid += mp.inc;
                batchStat.payoffHits.mine += mp.share;
              }
              /* 即使 alive<=3 不发额外正向 payoffW，只要地雷真炸到人也不该再吃 wastePen 惩罚 */
              if (payHit && (mp.amt > 0 || damageCreditShare(e, seat) > 0)) payHit[activeMineAi] = 1;
            }
          } else if (allowPosShape && (effPayoffW > 0 || payHit || defBlocked) && e.type === 'blocked' && e.to === seat && (e.amt || 0) > 0 && ai >= 0 && ai < ds.length && !ds[ai].push) {
            if (defBlocked && ALL_DEF_KEYS.has(ds[ai].key)) defBlocked[ai] += Math.min(2, e.amt || 1);
            if (e.by === '藤甲' && ds[ai].key === R.SK.ARMOR) {
              if (effPayoffW > 0) {
                const inc = Math.min(2.0 * effPayoffW - armorPaid, effPayoffW * 0.9 * Math.min(2, e.amt));
                if (inc > 0) { shape[ai] += inc; armorPaid += inc; batchStat.payoffHits.armor++; }
              }
              if (payHit) payHit[ai] = 1;
            } else if (e.by === '原型制御' && ds[ai].key === R.SK.PROTO) {
              if (effPayoffW > 0) {
                const inc = Math.min(2.0 * effPayoffW - protoPaid, effPayoffW * 0.9 * Math.min(2, e.amt));
                if (inc > 0) { shape[ai] += inc; protoPaid += inc; batchStat.payoffHits.proto++; }
              }
              if (payHit) payHit[ai] = 1;
            }
          } else if (allowPosShape && (effPayoffW > 0 || payHit || defBlocked) && e.type === 'reflect' && e.to === seat && (e.amt || 0) > 0 && ai >= 0 && ai < ds.length && !ds[ai].push) {
            if (defBlocked && (ds[ai].key === R.SK.REFLECT || ds[ai].key === R.SK.PROTO || ds[ai].key === R.SK.ARMOR)) defBlocked[ai] += Math.min(2, e.amt || 1);
            if (e.by === 'proto' && ds[ai].key === R.SK.PROTO) {
              if (effPayoffW > 0) {
                const inc = Math.min(2.0 * effPayoffW - protoPaid, effPayoffW * Math.min(2, e.amt || 1));
                if (inc > 0) { shape[ai] += inc; protoPaid += inc; batchStat.payoffHits.proto++; }
              }
              if (payHit) payHit[ai] = 1;
            } else if (e.by === 'armor' && ds[ai].key === R.SK.ARMOR) {
              if (effPayoffW > 0) {
                const inc = Math.min(2.0 * effPayoffW - armorPaid, effPayoffW * Math.min(2, e.amt || 1));
                if (inc > 0) { shape[ai] += inc; armorPaid += inc; batchStat.payoffHits.armor++; }
              }
              if (payHit) payHit[ai] = 1;
            }
          } else if (allowPosShape && (effPayoffW > 0 || payHit) && e.type === 'ep' && e.reason === '过载炮' && (e.delta || 0) < 0 && ai >= 0 && ai < ds.length && !ds[ai].push && ds[ai].key === R.SK.CANNON && ds[ai].target === e.pid) {
            const drained = Math.abs(e.delta);
            const tEp = ds[ai].targetEp || 0;
            const mxEp = ds[ai].oppMaxEp || 0;
            if (drained >= 2 && tEp >= mxEp) {
              if (effPayoffW > 0) {
                shape[ai] += effPayoffW * (0.8 + 0.25 * Math.min(4, drained));
                batchStat.payoffHits.cannon++;
              }
              if (payHit) payHit[ai] = 1;
            }
          } else if (allowPosShape && (effPayoffW > 0 || payHit || defBlocked) && e.type === 'curseBlock' && e.pid === seat && ai >= 0 && ai < ds.length && !ds[ai].push) {
            if (defBlocked && ALL_DEF_KEYS.has(ds[ai].key)) defBlocked[ai] += 0.5;
            if (e.by === 'armor' && ds[ai].key === R.SK.ARMOR) {
              if (effPayoffW > 0) {
                const inc = Math.min(2.0 * effPayoffW - armorPaid, effPayoffW * 0.5);
                if (inc > 0) { shape[ai] += inc; armorPaid += inc; batchStat.payoffHits.armor++; }
              }
              if (payHit) payHit[ai] = 1;
            } else if (e.by === 'proto' && ds[ai].key === R.SK.PROTO) {
              if (effPayoffW > 0) {
                const inc = Math.min(2.0 * effPayoffW - protoPaid, effPayoffW * 0.5);
                if (inc > 0) { shape[ai] += inc; protoPaid += inc; batchStat.payoffHits.proto++; }
              }
              if (payHit) payHit[ai] = 1;
            }
          }
          if (rodShapeOn && allowPosShape && effPayoffW > 0 && e.type === 'rod' && Array.isArray(e.pids) && e.pids.includes(seat) && ai >= 0 && ai < ds.length && !ds[ai].push && ds[ai].key === R.SK.ROD) {
            if (e.mode === 'A') { shape[ai] += effPayoffW * 1.4; batchStat.payoffHits.rod++; }
            else if (e.mode === 'B') { activeRodAi = ai; rodPaid = 0; shape[ai] -= effPayoffW * 0.15; }
          }
          if (e.pid !== seat) continue;
          if (tauntRespondW > 0 && allowPosShape && e.type === 'tauntCheck' && ai >= 0 && ai < ds.length && !ds[ai].push && ds[ai].tauntCanSat) {
            if (e.ok) { shape[ai] += tauntRespondW; batchStat.tauntOk = (batchStat.tauntOk || 0) + 1; }
            else { shape[ai] -= tauntRespondW; batchStat.tauntFail = (batchStat.tauntFail || 0) + 1; }
          }
          if (rodShapeOn && allowPosShape && effPayoffW > 0) {
            if (e.type === 'rodBlock' && activeRodAi >= 0 && !rodPaid && activeRodAi < ds.length) {
              shape[activeRodAi] += effPayoffW * 1.15; rodPaid = 1; batchStat.payoffHits.rod++;
            } else if (e.type === 'purify') {
              activeRodAi = -1;
            }
          }
          if (purShapeOn && allowPosShape && effPayoffW > 0 && e.type === 'purify' && ai >= 0 && ai < ds.length && !ds[ai].push && ds[ai].key === R.SK.PURIFY) {
            const pp = purifyPayoffOf({ buffs: e.buffs != null ? e.buffs : (e.curses || 0) }, effPayoffW);
            shape[ai] += pp.delta;
            if (pp.hit) batchStat.payoffHits.purify++;
          }
          if (e.type === 'action') {
            ai++;
            if (rodShapeOn && activeRodAi >= 0 && (ai - activeRodAi) > 3) activeRodAi = -1;
            protoPaid = 0; armorPaid = 0; transferPaid = 0;
            if (ai < ds.length && !ds[ai].push) {
              if (ds[ai].key === R.SK.MINE && e.outcome === 'ok') {
                activeMineAi = ai; minePaid = 0;
                if (effPayoffW > 0 && (ds[ai].alive || 0) <= 3) shape[ai] -= effPayoffW * 0.8;
              }
              if (allowPosShape && effPayoffW > 0 && (ds[ai].tauntedOppEp ?? -1) >= 1 && e.outcome === 'ok') {
                const tep = ds[ai].tauntedOppEp, k = ds[ai].key, sep = ds[ai].ep || 0;
                if (tep === 1 && k === R.SK.REFLECT) {
                  shape[ai] += effPayoffW * 0.35; batchStat.payoffHits.combo++;
                } else if (tep >= 2 && (k === R.SK.TRANSFER || k === R.SK.MINI_T) && sep >= 2) {
                  shape[ai] += effPayoffW * 0.7; batchStat.payoffHits.combo++;
                } else if (tep >= 2 && k === R.SK.PROTO && sep < 2) {
                  shape[ai] += effPayoffW * 0.25; batchStat.payoffHits.combo++;
                }
              }
            }
            continue;
          }
          if (e.type === 'bead') {
            if (beadSpendW > 0 && allowPosShape && e.delta < 0 && ai >= 0 && ai < ds.length && !ds[ai].push) {
              shape[ai] += beadSpendW; batchStat.beadSpendBonus++;
            }
            /* 花珠/废珠的**事件计数与奖励开关解绑**（12-05 现查）：原先 `beadSpent/beadExp` 只在
             * `lamExp > 0` 的分支里累加 ⇒ 默认（`lamExp=0`）跑完，meta 的"花/废"恒 0，
             * 读起来像"这包一颗都没花"，其实是仪器没数（`pg-train.mjs:894` 至少还写 null，ppo-train 直接落 0）。
             * 老键语义不动（它是"归因到某次蓄能的花珠"），**新尺 = 新列族**：下面两列才是事件总数。 */
            if (e.delta < 0) batchStat.beadSpendEvents++;
            if (lamExp > 0) {
              if (e.delta > 0 && ai >= 0 && ai < ds.length && !ds[ai].push && ds[ai].key === R.SK.CHARGE) lastChg[e.kind] = ai;
              else if (e.delta < 0 && lastChg[e.kind] >= 0) { lastChg[e.kind] = -1; batchStat.beadSpent++; }
            }
          } else if (e.type === 'beadExpire') {
            batchStat.beadExpireEvents += (e.n || 1);
            if (lamExp > 0 && lastChg[e.kind] >= 0) {
              shape[lastChg[e.kind]] -= lamExp;
              batchStat.beadExp++;
              lastChg[e.kind] = -1;
            }
          }
        }
        if (wastePen > 0 && allowPosShape && payHit) {
          for (let k = 0; k < ds.length; k++) {
            const dk = ds[k];
            if (dk.push || !evs[k] || evs[k].outcome !== 'ok' || payHit[k]) continue;
            if (dk.key === R.SK.ARMOR || dk.key === R.SK.PROTO || dk.key === R.SK.TRANSFER ||
                dk.key === R.SK.LASER_EYE || dk.key === R.SK.MINI_T || dk.key === R.SK.MINE ||
                dk.key === R.SK.FIRESTORM || dk.key === R.SK.MIRROR) {
              shape[k] -= wastePen;
            } else if (dk.key === R.SK.CANNON) {
              shape[k] -= wastePen * ((dk.cannonCount % 3) === 2 ? 1.2 : 0.4);
            } else if (dk.key === R.SK.TAUNT || dk.key === R.SK.TANK) {
              shape[k] -= wastePen * 0.65;
            }
          }
        }
        if (defBlocked && allowPosShape) {
          for (let k = 0; k < ds.length; k++) {
            const dk = ds[k];
            if (dk.push || !evs[k] || evs[k].outcome !== 'ok') continue;
            if (defCreditW > 0 && defBlocked[k] > 0) shape[k] += defCreditW * Math.min(2, defBlocked[k]);
            else if (zeroThreatDefPen > 0 && defBlocked[k] === 0 && PURE_DEF_KEYS.has(dk.key) && (dk.oppMaxEp || 0) === 0) shape[k] -= zeroThreatDefPen;
            else if (quietDefPen > 0 && dk.quietDefTurn && defBlocked[k] === 0 && PURE_DEF_KEYS.has(dk.key)) {
              shape[k] -= quietDefPen;
              dk.quietAltIdx = dk.quietAltCandIdx >= 0 ? dk.quietAltCandIdx : -1;
              batchStat.quietDefWaste = (batchStat.quietDefWaste || 0) + 1;
            }
          }
        }
        if (clearW > 0 && allowPosShape) {
          const cs = preShrinkClearStats(row.evs || [], seat, ds.length);
          for (const r of cs.rewards) shape[r.decision] += clearW * (r.share != null ? r.share : 1);
          batchStat.clearKills += cs.rewarded;
        }
      }

      /* 折叠 pushed 决策步的 shape 到前一个真实决策步，保证非 push 步回报完整闭合 */
      const epSteps = [];
      let pendingTailShape = 0;
      for (let i = 0; i < ds.length; i++) {
        if (ds[i].push) {
          if (epSteps.length > 0) epSteps[epSteps.length - 1].reward += shape[i];
          else pendingTailShape += shape[i];
        } else {
          epSteps.push({
            tape: ds[i].tape,
            idx: ds[i].idx,
            oldLogPi: ds[i].oldLogPi,
            behaviorLogPi: ds[i].behaviorLogPi,
            explored: ds[i].explored,
            probs0: ds[i].probs0,
            condIdx: ds[i].condIdx,
            tauntGuideIdx: ds[i].tauntGuideIdx,
            tauntLowEp: ds[i].tauntLowEp,
            quietDefTurn: ds[i].quietDefTurn,
            quietAltIdx: ds[i].quietAltIdx,
            pairTape: ds[i].pairTape,
            pairIdx: ds[i].pairIdx,
            hctx: ds[i].hctx,
            feat16: ds[i].feat16,
            ...(ds[i].priv12 ? { priv12: ds[i].priv12 } : {}),
            reward: shape[i] + pendingTailShape,
          });
          pendingTailShape = 0;
        }
      }
      if (epSteps.length > 0) {
        epSteps[epSteps.length - 1].reward += row.scoreNet;
        episodes.push({ gameSeq, n: slot.n, win: row.win, draw: row.draw, scoreNet: row.scoreNet, mode: slot.mode, oppNames: row.oppNames || [], steps: epSteps });
      }
    }
    return { episodes, batchStat };
  }

  function computeGradShard(req) {
    const pvBuf = Float64Array.from(req.pv);
    const dim = pvBuf.length;
    const grad = new Float64Array(dim);
    const items = req.items || [];
    const anchors = req.anchors || [];
    const temp = Number(req.temp || 0.5);
    const clipEps = Number(req.clipEps || 0.15);
    const entW = Number(req.entW || 0);
    const klCand = Number(req.klCand || 0);
    const anchorScale = Number(req.anchorScale || 0);
    const condW = Number(req.condW || 0);
    const pairW = Number(req.pairW || 0);
    const tauntRespondW = Math.max(0, Number(req.tauntRespondW || 0));
    const quietDefPen = Math.max(0, Number(req.quietDefPen || 0));
    const logitL2 = Math.max(0, Number(req.logitL2 || 0));

    let klSum = 0, klCnt = 0, clipCnt = 0;
    for (let k = 0; k < items.length; k++) {
      const it = items[k];
      const act = tapeForward(it.tape, pvBuf, ly);
      const t = tailOf(act.logits, it.tape.keys, temp);
      const logPi = Math.log(Math.max(1e-300, t.probs[it.idx]));
      const logRatio = Math.max(-20, Math.min(20, logPi - it.oldLogPi));
      const ratio = Math.exp(logRatio);
      const klApprox = (ratio - 1) - logRatio;
      if (!it.explored) { klSum += klApprox; klCnt++; }
      const A = it.A;
      let clipped = false;
      let effRatio = ratio;
      if (isFixOn && it.behaviorLogPi != null) {
        /* 2027-01-02 修复：解耦 off-policy 截断重要性权重 (π_old / μ, 封顶 1) 与 PPO 信任域裁剪 (π_θ / π_old)。
         * 旧写法拿 isRatio = π_θ / μ 直接与 1 - clipEps 比，导致 unlock 抬升的低概率动作在 Epoch 0 就把所有 A < 0 裁剪归零。 */
        const isLogWeight = Math.max(-20, Math.min(20, it.oldLogPi - it.behaviorLogPi));
        const isWeight = Math.min(1, Math.exp(isLogWeight));
        effRatio = isWeight * ratio;
        clipped = (A >= 0 && ratio > 1 + clipEps) || (A < 0 && ratio < 1 - clipEps);
        if (clipped) clipCnt++;
      } else {
        clipped = (A >= 0 && ratio > 1 + clipEps) || (A < 0 && ratio < 1 - clipEps);
        if (clipped) clipCnt++;
      }

      const up = new Float64Array(act.logits.length);
      if (!clipped) {
        const gPi = dLogPi(it.idx, act.logits, it.tape.keys, temp, t);
        const w = -effRatio * A;
        for (let j = 0; j < up.length; j++) up[j] += w * gPi[j];
      }
      if (entW > 0) {
        const gEnt = dEntropy(act.logits, it.tape.keys, temp, t);
        for (let j = 0; j < up.length; j++) up[j] -= entW * gEnt[j];
      }
      if (logitL2 > 0 && up.length > 0) {
        const l2Scale = logitL2 / up.length;
        for (let j = 0; j < up.length; j++) up[j] += l2Scale * act.logits[j];
      }
      if (condW > 0 && it.condIdx >= 0) {
        const gC = dLogPi(it.condIdx, act.logits, it.tape.keys, temp, t);
        for (let j = 0; j < up.length; j++) up[j] -= condW * gC[j];
      }
      if (tauntRespondW > 0 && it.tauntGuideIdx >= 0 && (t.probs[it.tauntGuideIdx] || 0) < 0.85) {
        const gT = dLogPi(it.tauntGuideIdx, act.logits, it.tape.keys, temp, t);
        const tw = tauntRespondW * (it.tauntLowEp ? 0.55 : 0.45);
        for (let j = 0; j < up.length; j++) up[j] -= tw * gT[j];
      }
      if (quietDefPen > 0 && it.quietAltIdx >= 0) {
        const pPure = t.probs[it.idx] || 0;
        if (pPure > 0.20) {
          const gQ = dLogPi(it.quietAltIdx, act.logits, it.tape.keys, temp, t);
          const qw = quietDefPen * 0.90 * (pPure - 0.20);
          for (let j = 0; j < up.length; j++) up[j] -= qw * gQ[j];
        }
      }
      const skipKl = (tauntRespondW > 0 && it.tauntGuideIdx >= 0) || (quietDefPen > 0 && it.quietDefTurn);
      if (klCand > 0 && it.probs0 && !skipKl) {
        for (let i = 0; i < act.logits.length; i++) {
          const p0 = it.probs0[i] || 0;
          if (!(p0 > 0)) continue;
          const u0 = dLogPi(i, act.logits, it.tape.keys, temp, t);
          const kw = klCand * p0;
          for (let j = 0; j < up.length; j++) up[j] -= kw * u0[j];
        }
      }
      tapeBackward(it.tape, pvBuf, ly, act, up, grad);
    }

    if (pairW > 0) {
      for (let k = 0; k < items.length; k++) {
        const it = items[k];
        if (!it.pairTape || !(it.pairIdx >= 0)) continue;
        const actP = tapeForward(it.pairTape, pvBuf, ly);
        const tP = tailOf(actP.logits, it.pairTape.keys, temp);
        const gP = dLogPi(it.pairIdx, actP.logits, it.pairTape.keys, temp, tP);
        const upP = new Float64Array(actP.logits.length);
        for (let j = 0; j < upP.length; j++) upP[j] -= pairW * gP[j];
        tapeBackward(it.pairTape, pvBuf, ly, actP, upP, grad);
      }
    }

    if (anchorScale > 0 && anchors.length > 0) {
      for (let ai = 0; ai < anchors.length; ai++) {
        const a = anchors[ai];
        const actA = tapeForward(a.tape, pvBuf, ly);
        const tA = tailOf(actA.logits, a.tape.keys, temp);
        const upA = new Float64Array(actA.logits.length);
        for (let i = 0; i < actA.logits.length; i++) {
          const p0 = a.probs0[i] || 0;
          if (!(p0 > 0)) continue;
          const u0 = dLogPi(i, actA.logits, a.tape.keys, temp, tA);
          const w = anchorScale * p0;
          for (let j = 0; j < upA.length; j++) upA[j] -= w * u0[j];
        }
        tapeBackward(a.tape, pvBuf, ly, actA, upA, grad);
      }
    }

    return { grad, klSum, klCnt, clipCnt };
  }

  return { W, P, T, R, ly, A2, pfspNames2p, pfspNamesN, runBatch, computeGradShard };
}

if (!isMainThread && parentPort) {
  const env = createRolloutEnv(workerData);
  parentPort.on('message', (msg) => {
    if (msg && msg.cmd === 'rollout') {
      const res = env.runBatch(msg);
      parentPort.postMessage({ id: msg.id, res });
    } else if (msg && msg.cmd === 'grad') {
      const res = env.computeGradShard(msg);
      parentPort.postMessage({ id: msg.id, res });
    } else if (msg && msg.cmd === 'close') {
      process.exit(0);
    }
  });
}
