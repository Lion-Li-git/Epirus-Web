/* purify-shape-lib.mjs — 2026-12-22 傍晚 purify 行为臂的塑形（只被显式 --unlock=purify 的 ppo-worker 消费）
 *
 * 2026-12-22 18:48 起引擎新规则：净化清除的持续状态总项数 n 回复 n−1 血；每枚符咒单独计，
 * 其它按技能合组，吸血鬼可清、铁索连环每条边计1并双向断链。自增益现在参与 n/回血，不再是自损。
 * 因此本库按引擎 purify 事件的 buffs（=n）给塑形：有效净化单位 = min(2, max(1, buffs))；
 * 空净化（buffs<=0）仍 −0.4×effPayoffW。ready 必须与引擎 purgeSelf 的可清除清单一致。
 * 不改任何规则/默认路径：不启用 --unlock=purify 时 ppo-worker 不消费其奖励。
 */

export function purifyStateOf(me) {
  if (!me) return { ready: false };
  const ready = (me.stickers || []).length > 0 || Boolean(me.nightmare || me.tauntPending ||
    (me.tauntByPending || []).length > 0 || me.fireWeakNow || me.fireWeakNext || me.mineArmed ||
    (me.mineTurns || 0) > 0 || (me.rodGuard || 0) > 0 || me.baguaExtra || me.guardNext ||
    me.vampire || (me.vampHeal || 0) > 0 || (me.chains || []).length > 0 ||
    (me.cooldown && Object.keys(me.cooldown).some(function (k) { return (me.cooldown[k] || 0) > 0; })));
  return { ready };
}

/* 以引擎事件 buffs（清掉的状态总项数）为唯一口径；旧调用若只有 curses 会由 ppo-worker 回退成 curses。 */
export function purifyPayoffOf({ buffs = 0 }, effPayoffW = 0) {
  if (!(buffs > 0)) return { delta: -0.4 * effPayoffW, hit: false, units: 0 };
  const units = Math.min(2, Math.max(1, buffs));
  return { delta: effPayoffW * 0.9 * units, hit: true, units };
}
