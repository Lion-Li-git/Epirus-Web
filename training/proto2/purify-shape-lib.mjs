/* purify-shape-lib.mjs — 2026-12-22 purify 行为臂的净收益塑形（只被显式 --unlock=purify 的 ppo-worker 消费）
 *
 * 背景：purgeSelf 会清掉全部自身持续状态，除了减益，也会清 mineArmed/rodGuard/baguaExtra/guardNext。
 * 按技能合并只有 3 类有益技能（无极变速的 2 个字段算 1 类；vampire 不在 purgeSelf 清除表）。
 * 只数减益会把「解控顺手拆掉自己的增益」也当成纯收益；但按用户 12-22 18:39，这些技能稀有，
 * 不应把自损检查扩成主要工作量。'
 * 本库把决策前的 debuff readiness 与会被净化清掉的自增益数分别快照；奖励按 units
 * 计算：有效净化 = min(2, max(1, stickers)) − selfBuffCount，空净化单独扣 0.4×。
 * 不改任何规则/默认路径：不启用 --unlock=purify 时 ppo-worker 不调用它。
 */

export function purifyStateOf(me) {
  if (!me) return { ready: false, stickers: 0, selfBuffCount: 0 };
  const stickers = (me.stickers || []).length;
  const ready = stickers > 0 || Boolean(me.tauntPending || me.fireWeakNow || me.fireWeakNext || me.nightmare || (me.cooldown && Object.keys(me.cooldown).length > 0));
  // 2026-12-22 用户校正：被净化清掉的自增益只有 3 类技能 —— 地雷、无极变速、避雷针。
  // 无极变速的 baguaExtra/guardNext 是同一技能的调度两字段，只能算 1 份，不能重复计。
  // vampire/vampHeal 不在 resolve.js purgeSelf 的清除清单里（隐藏技能，效果混合且不会被净化清），
  // 因此不进入这里的自损失计数。
  const wujiBuff = Boolean(me.baguaExtra || me.guardNext);
  const selfBuffCount = (me.mineArmed ? 1 : 0) + ((me.rodGuard || 0) > 0 ? 1 : 0) + (wujiBuff ? 1 : 0);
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
