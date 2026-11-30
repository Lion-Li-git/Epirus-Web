/* net-banner.mjs — 训练启动时的网络身份/最新版检查（2026-11-30）
 *
 * 为什么要有它：防止无意间拿 obs3b/obs5/v7 老面开新训，或把可选实验尾段误当默认必带结构。
 *
 * 本文件只负责打印，不改训练路径、不改产物。当前规范主线网络定义：
 *   LATEST_INPUT  = obs6
 *   LATEST_TAIL   = null（即 16,561 维 obs6 + modeBias；tacBias 16,741 为角色条件可选实验尾段，兼容读取保留）
 * 以后若真升级下一代通用结构，再同步更新此处常量。
 */
export const LATEST_INPUT = 'obs6';
export const LATEST_TAIL = null;
export const LATEST_PARAMS = 16561;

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
  const latest = input === LATEST_INPUT;
  const src = String(o.source || '').replace(/^.*[\\/]/, '');

  console.log('=== Epirus 训练网络检查 ===');
  console.log('  工具：' + (o.tool || '?') + ' ‖ 起点：' + (src || '?'));
  console.log('  输入：' + input + '（' + String(input === 'obs6' ? 287 : '?') + ' 维）' +
    ' ‖ modeBias：' + (o.modeBias ? '有' : '无') +
    ' ‖ tacBias（可选尾段）：' + (tac ? '有' : (willAdd ? '起点无（本次新增）' : '无')));
  console.log('  参数：' + fmt(params) + ' ‖ 规范训练网络：' + LATEST_INPUT + '（' + fmt(LATEST_PARAMS) + '）');
  console.log('  规范架构：' + (latest
    ? ('是（' + LATEST_INPUT + (effectiveTac ? ' + 可选 tacBias 尾段' : '') + '）')
    : ('否（输入 ' + input + '，规范主线为 ' + LATEST_INPUT + '）')));

  if (!latest) {
    console.log('  ⚠ 当前是旧输入 ' + input + '；规范训练网络是 ' + LATEST_INPUT + '（' + fmt(LATEST_PARAMS) + '）。');
  } else if (effectiveTac) {
    console.log('  ℹ 已启用可选实验尾段 tacBias（16,741 维；跨角色消融仅作局部辅助，未替代 obs6 成为必选升级）。');
  }
  console.log('=== 网络检查结束 ===');
}
