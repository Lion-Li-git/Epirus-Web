/* 地雷过期惩罚的窗口对账（训练侧唯一实现）。
 *
 * 旧口径拿 `mineArm` 发生时的 `alive<=3 || protoIncoming===0` 快照判浪费；但地雷窗口是
 * 埋设当回合加后两回合，`protoIncoming` 又只读上一回合 `lastSkill`。结果小桌最赚钱的一格被反罚，
 * 大桌“威胁以后才到”的正常埋雷也被罚。本函数改为：
 * - 只统计埋设后 3 个回合窗口内，其他席对焦点席发出的可引爆攻击行动；
 * - 真触发（含直接/间接触发）永不罚；
 * - 小桌（埋设时 alive<=3）只记账、不罚，避免与 `alive>=4` 的回报地板叠成三重负。
 */
export function makeMineTriggerSet(R) {
  return new Set([
    R.SK.GUN,
    R.SK.SWORD,
    R.SK.TANK,
    R.SK.DRAIN,
    R.SK.RAILGUN,
    R.SK.BIG_T,
    R.SK.LASER_EYE,
    R.SK.CANNON,
    R.SK.JINSHIELD,
  ]);
}

export function applyMinePenalty(opts) {
  const { R, ds, evs = [], seat, minePen, allowPosShape, shape, batchStat } = opts;
  const out = { overwrites: 0, expires: 0, armedNoArrival: 0, armedWithArrival: 0, purified: 0 };
  if (!(minePen > 0) || !allowPosShape || !Array.isArray(ds)) return out;

  const TRIG = makeMineTriggerSet(R);
  let ai = -1;
  let round = 1;
  let seenPids = new Set();
  let currentRoundArrivals = 0;
  let armed = false;
  let armedAi = -1;
  let armedRound = -1;
  let armedArrivals = 0;
  let armedTriggered = false;

  function countOverwrite(targetAi) {
    if (armed && armedAi >= 0 && armedAi < ds.length && !ds[armedAi].push) {
      shape[armedAi] -= minePen;
      out.overwrites++;
    }
    if (targetAi >= 0 && targetAi < ds.length && !ds[targetAi].push) {
      armed = true;
      armedAi = targetAi;
      armedRound = round;
      armedArrivals = currentRoundArrivals;
      armedTriggered = false;
    }
  }

  for (const e of evs) {
    if (!e) continue;
    if (e.type === 'action') {
      if (seenPids.has(e.pid)) {
        round++;
        seenPids = new Set();
        currentRoundArrivals = 0;
      }
      seenPids.add(e.pid);
      const arrival = e.pid !== seat && e.outcome === 'ok' && e.target === seat && TRIG.has(e.key);
      if (arrival) {
        currentRoundArrivals++;
        if (armed && round >= armedRound && round <= armedRound + 2) armedArrivals++;
      }
      if (e.pid === seat) ai++;
      continue;
    }
    if (e.type === 'mineArm' && e.pid === seat) {
      countOverwrite(ai);
    } else if (e.type === 'mine' && ((e.kind === 'direct' && e.from === seat) || (Array.isArray(e.from) && e.from.includes(seat)))) {
      if (armed) {
        armedTriggered = true;
        armed = false;
      }
    } else if (e.type === 'purify' && e.pid === seat) {
      if (armed) {
        out.purified++;
        armed = false;
      }
    } else if (e.type === 'mineExpire' && e.pid === seat) {
      if (armed) {
        armed = false;
        const valid = armedAi >= 0 && armedAi < ds.length && !ds[armedAi].push && !armedTriggered;
        if (valid) {
          if (armedArrivals > 0) out.armedWithArrival++;
          else {
            out.armedNoArrival++;
            if ((ds[armedAi].alive || 0) >= 4) {
              shape[armedAi] -= minePen * 0.75;
              out.expires++;
            }
          }
        }
      }
    }
  }
  if (batchStat) {
    batchStat.mineOverwrites = (batchStat.mineOverwrites || 0) + out.overwrites;
    batchStat.mineExpires = (batchStat.mineExpires || 0) + out.expires;
    batchStat.mineExpireNoArrival = (batchStat.mineExpireNoArrival || 0) + out.armedNoArrival;
    batchStat.mineExpireWithArrival = (batchStat.mineExpireWithArrival || 0) + out.armedWithArrival;
    batchStat.minePurified = (batchStat.minePurified || 0) + out.purified;
  }
  return out;
}
