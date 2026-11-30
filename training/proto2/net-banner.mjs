/* net-banner.mjs — 训练启动时的网络身份/最新版检查（2026-11-30）
 *
 * 为什么要有它：obs6 基座与 obs6 + tacBias 尾段在参数、能力和“是不是最新训练网络”上
 * 不是一回事；历史上换强父本时很容易静默退回 16,561 参数的 obs6 基座（如 04:03 的
 * TK-TAC-C16），而训练日志只写“面=obs6”，看不出尾段已经丢了。
 *
 * 本文件只负责打印，不改训练路径、不改产物。最新训练网络定义在下方常量里：
 *   LATEST_INPUT = obs6
 *   LATEST_TAIL  = tacBias
 * 即 16,741 参数的 obs6.5。以后若再升级，只改这里和训练入口的调用参数。
 */
export const LATEST_INPUT = 'obs6';
export const LATEST_TAIL = 'tacBias';
export const LATEST_PARAMS = 16741;

function fmt(n) {
  if (n == null || !Number.isFinite(Number(n))) return '?';
  return String(Number(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * @param {object} o
 * @param {'pg-train'|'supfit-gd'|string} o.tool
 * @param {string} o.source 起点包路径
 * @param {string} o.input  obs3b/obs5/obs6/v7
 * @param {number} o.params 实际参数数（安装后）
 * @param {boolean} o.modeBias 是否带 modeBias
 * @param {boolean} o.tacBias 起点是否带 tacBias
 * @param {boolean} [o.willAddTacBias] 本次训练是否会零扩充 tacBias
 * @param {boolean} [o.canAddTacBias] 本工具是否支持新增 tacBias
 */
export function printNetworkBanner(o) {
  const input = o.input || '?';
  const params = o.params;
  const tac = !!o.tacBias;
  const willAdd = !!o.willAddTacBias;
  const effectiveTac = tac || willAdd;
  const latest = input === LATEST_INPUT && effectiveTac;
  const src = String(o.source || '').replace(/^.*[\\/]/, '');

  console.log('=== Epirus 训练网络检查 ===');
  console.log('  工具：' + (o.tool || '?') + ' ‖ 起点：' + (src || '?'));
  console.log('  输入：' + input + '（' + String(input === 'obs6' ? 287 : '?') + ' 维）' +
    ' ‖ modeBias：' + (o.modeBias ? '有' : '无') +
    ' ‖ tacBias：' + (tac ? '有' : (willAdd ? '起点无（本次新增）' : '无')));
  console.log('  参数：' + fmt(params) + ' ‖ 最新训练网络：' + LATEST_INPUT + ' + ' + LATEST_TAIL + '（' + fmt(LATEST_PARAMS) + '）');
  console.log('  最新版：' + (latest ? '是（' + LATEST_INPUT + ' + ' + LATEST_TAIL + '）'
    : (input === LATEST_INPUT
      ? '否（' + LATEST_INPUT + ' 基座，缺少 ' + LATEST_TAIL + ' 尾段）'
      : '否（输入 ' + input + '，最新为 ' + LATEST_INPUT + ' + ' + LATEST_TAIL + '）')));

  if (!latest) {
    if (willAdd) {
      console.log('  ⚠ 本次会从 ' + fmt(params) + ' 零扩充 ' + LATEST_TAIL + ' 尾段；产物才是最新版，起点本身不是。');
    } else if (input === LATEST_INPUT) {
      console.log('  ⚠ 这次训练的产物仍不会带 ' + LATEST_TAIL + '；若要最新网络，请从带 ' + LATEST_TAIL + ' 的包继续' +
        (o.canAddTacBias ? '，或在 pg-train 加 --tacBias=1。' : '。'));
    } else {
      console.log('  ⚠ 当前是旧输入 ' + input + '；最新训练网络是 ' + LATEST_INPUT + ' + ' + LATEST_TAIL + '。');
    }
    if (o.canAddTacBias === false && input === LATEST_INPUT && !tac) {
      console.log('  ⚠ ' + (o.tool || '该工具') + ' 不新增 ' + LATEST_TAIL + ' 尾段；用 supfit 续训不会修复这一点。');
    }
  }
  console.log('=== 网络检查结束 ===');
}
