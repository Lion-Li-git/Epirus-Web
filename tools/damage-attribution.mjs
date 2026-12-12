export function damageCreditShare(e, pid) {
  if (!e || e.type !== 'damage') return 0;
  if (Array.isArray(e.sourceShares) && e.sourceShares.length) {
    return e.sourceShares.includes(pid) ? 1 / e.sourceShares.length : 0;
  }
  if (e.attributedTo != null) return e.attributedTo === pid ? 1 : 0;
  return e.source === pid ? 1 : 0;
}

export function minePayoffOf(e, pid, opts) {
  const o = opts || {};
  const payoffW = Math.max(0, Number(o.payoffW || 0));
  const alive = Number(o.alive || 0);
  const paid = Math.max(0, Number(o.paid || 0));
  const share = damageCreditShare(e, pid);
  if (!e || e.via !== 'mine' || e.to === pid || !(share > 0) || !(alive >= 4) || !(payoffW > 0)) {
    return { share, amt: 0, inc: 0 };
  }
  const amt = Math.max(0, Number(e.amt || 0)) * share;
  const mult = alive >= 5 ? 0.9 : 0.6;
  const inc = Math.max(0, Math.min(2 * payoffW - paid, payoffW * mult * Math.min(2, amt)));
  return { share, amt, inc };
}

function selftest() {
  const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
  const direct = minePayoffOf({ type: 'damage', via: 'mine', attributedTo: 0, to: 1, amt: 2 }, 0, { payoffW: 0.5, alive: 5, paid: 0 });
  assert(direct.share === 1 && direct.inc === 0.9, '直击雷旧奖励必须不变');
  const shared = minePayoffOf({ type: 'damage', via: 'mine', sourceShares: [0, 1], attributedTo: null, to: 2, amt: 2 }, 0, { payoffW: 0.5, alive: 5, paid: 0 });
  assert(shared.share === 0.5 && shared.amt === 1 && shared.inc === 0.45, '合波雷必须按份额付奖励');
  assert(minePayoffOf({ type: 'damage', via: 'mine', sourceShares: [0, 1], to: 2, amt: 2 }, 2, { payoffW: 0.5, alive: 5, paid: 0 }).inc === 0, '非雷主不得领奖励');
  assert(minePayoffOf({ type: 'damage', via: 'mine', attributedTo: 0, to: 1, amt: 2 }, 0, { payoffW: 0.5, alive: 3, paid: 0 }).inc === 0, '人数地板必须保留');
  const capped = minePayoffOf({ type: 'damage', via: 'mine', attributedTo: 0, to: 1, amt: 2 }, 0, { payoffW: 0.5, alive: 5, paid: 0.95 });
  assert(Math.abs(capped.inc - 0.05) < 1e-12, '既有奖励上限必须保留');
  assert(damageCreditShare({ type: 'damage', source: 2, to: 1, amt: 1 }, 2) === 1, '普通来源归因必须保留');
  console.log('damage-attribution selftest OK（6 条）');
}

if (process.argv[1] && process.argv[1].endsWith('damage-attribution.mjs') && process.argv.includes('--selftest')) selftest();
