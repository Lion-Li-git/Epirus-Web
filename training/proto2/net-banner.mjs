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
export const LATEST_HID2 = 64;
export const LATEST_WIDENED_PARAMS = 19681;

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
/* 训练入口的统一宽度闸：hid2 < 64 时**默认拒绝**，必须显式 --allowLegacyWidth=1。
 * 动机：2026-12-04 两次从 hid2=24 的 JN-DR/EQ-S4-E9 直接开训，banner 只打印“建议扩容”而未阻断；
 * 产物 16,561 维，不能当现役池 19,681 候选。警告不够，入口要有牙。 */
export function requireWidened(o, argv) {
  const hid2 = Number(o && o.hid2);
  if (!Number.isFinite(hid2) || hid2 >= LATEST_HID2) return 0;
  const allow = Array.isArray(argv) && argv.indexOf('--allowLegacyWidth=1') >= 0;
  if (allow) {
    console.log('  ⚠ 显式 --allowLegacyWidth=1：本次允许 hid2=' + hid2 + ' 旧宽度训练；产物只作研究，禁止入池。');
    return 0;
  }
  console.error('⛔ 起点 hid2=' + hid2 + ' < ' + LATEST_HID2 + '（当前规范扩容线 ' + fmt(LATEST_WIDENED_PARAMS) + ' 参数）⇒ 训练不启动。');
  console.error('   先跑：node training/proto2/widen-pack.mjs --in=' + String((o && o.source) || '<起点>') + ' --out=scratch/arms/<name>-w64.bak --hid2=' + LATEST_HID2);
  console.error('   确要旧宽度训练：显式加 --allowLegacyWidth=1（只作研究，不许入池）。');
  return 2;
}

export function printNetworkBanner(o) {
  const input = o.input || '?';
  const params = o.params;
  const tac = !!o.tacBias;
  const willAdd = !!o.willAddTacBias;
  const effectiveTac = tac || willAdd;
  const latest = input === LATEST_INPUT;
  const hid2 = o.hid2 != null ? Number(o.hid2) : null;
  const src = String(o.source || '').replace(/^.*[\\/]/, '');

  console.log('=== Epirus 训练网络检查 ===');
  console.log('  工具：' + (o.tool || '?') + ' ‖ 起点：' + (src || '?'));
  console.log('  输入：' + input + '（' + String(input === 'obs6' ? 287 : '?') + ' 维）' +
    ' ‖ hid2：' + (hid2 != null ? hid2 : '?') +
    ' ‖ modeBias：有 ‖ tacBias（可选尾段）：无'.replace('modeBias：有', 'modeBias：' + (o.modeBias ? '有' : '无')).replace('tacBias（可选尾段）：无', 'tacBias（可选尾段）：' + (tac ? '有' : (willAdd ? '起点无（本次新增）' : '无'))));
  const widthOK = hid2 == null || hid2 >= LATEST_HID2;
  console.log('  参数：' + fmt(params) + ' ‖ 规范训练网络：' + LATEST_INPUT + '（' + fmt(LATEST_PARAMS) + ' @ hid2=24 ‖ 扩容线 ' + fmt(LATEST_WIDENED_PARAMS) + ' @ hid2=64）');
  console.log('  规范架构：' + (!latest
    ? ('否（输入 ' + input + '，规范主线为 ' + LATEST_INPUT + '）')
    : (!widthOK
      ? ('否（输入 ' + LATEST_INPUT + '，但 hid2=' + hid2 + ' 未扩容；先 widen-pack）')
      : ('是（' + LATEST_INPUT + (hid2 != null ? '/hid2=' + hid2 : '') + (effectiveTac ? ' + 可选 tacBias 尾段' : '') + '）'))));

  if (!latest) {
    console.log('  ⚠ 当前是旧输入 ' + input + '；规范训练网络是 ' + LATEST_INPUT + '（' + fmt(LATEST_WIDENED_PARAMS) + ' @ hid2=64）。');
  } else {
    if (hid2 != null && hid2 < LATEST_HID2) {
      console.log('  ⚠ 提醒：起点 cand 宽度 hid2=' + hid2 + ' < ' + LATEST_HID2 + '（旧容量 ' + fmt(params) + ' 维），直接叠训新技能易挤占旧策略！建议先无损扩容：');
      console.log('    node training/proto2/widen-pack.mjs --in=' + o.source + ' --out=scratch/arms/' + src.replace(/\.bak$/, '') + '-w64.bak --hid2=' + LATEST_HID2);
    }
    if (effectiveTac) {
      console.log('  ℹ 已启用可选实验尾段 tacBias（16,741 维；跨角色消融仅作局部辅助，未替代 obs6 成为必选升级）。');
    }
  }
  console.log('=== 网络检查结束 ===');
}
