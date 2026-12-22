/* purify-shape-lib.mjs — 2026-12-22 purify 行为臂的净收益塑形（只被显式 --unlock=purify 的 ppo-worker 消费）
 *
 * 背景：purgeSelf 会清掉全部自身持续状态，除了减益，也会清 mineArmed/rodGuard/
 * baguaExtra/guardNext 四个有益状态。只数减益会把「解控顺手拆掉自己的增益」也当成纯收益。
 * 本库把决策前的 debuff readiness 与会被净化清掉的自增益数分别快照；奖励按 units
 * 计算：有效净化 = min(2, max(1, stickers)) − selfBuffCount，空净化单独扣 0.4×。
 * 不改任何规则/默认路径：不启用 --unlock=purify 时 ppo-worker 不调用它。
 */

export function purifyStateOf(me) {
  if (!me) return { ready: false, stickers: 0, selfBuffCount: 0 };
  const stickers = (me.stickers || []).length;
  const ready = stickers > 0 || Boolean(me.tauntPending || me.fireWeakNow || me.fireWeakNext || me.nightmare || (me.cooldown && Object.keys(me.cooldown).length > 0));
  // Every field below is in resolve.js purgeSelf's clear list and is a *beneficial* persistent state.
  const selfBuffCount = (me.mineArmed ? 1 : 0) + ((me.rodGuard || 0) > 0 ? 1 : 0) +
    (me.baguaExtra ? 1 : 0) + (me.guardNext ? 1 : 0);
  return { ready, stickers, selfBuffCount };
}

/* e.curses 只数符咒层；taunt/fireWeak/cooldown 等非符咒减益在 ready=true 时按一层算。
 * 自增益损失与一层有效解控等价；净单位 <=0 不给正向命中，空净化仍维持原 −0.4×。 */
export function purifyPayoffOf({ curses = 0, ready = false, selfBuffCount = 0 }, effPayoffW = 0) {
  if (!(curses > 0 || ready)) return { delta: -0.4 * effPayoffW, hit: false, netUnits: 0 };
  const curseUnits = Math.min(2, Math.max(1, curses));
  const lossUnits = Math.max(0, selfBuffCount);
  const netUnits = curseUnits - lossUnits;
  return { delta: effPayoffW * 0.9 * netUnits, hit: netUnits > 0, netUnits };
}
