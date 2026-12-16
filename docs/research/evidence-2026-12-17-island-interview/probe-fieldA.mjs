/* 便宜版 F 门读数：只算 promote 阻断用的那把尺（`aggressionProfile(...).fieldA.atkWithReflect`），
 *   不跑整条 promote --dry（实测一次约 10 分钟）。带上 §E481 那条分辨率（1.96SE），因为阈值就压在 20% 上。
 *   用法：node scratch/probe-fieldA.mjs <a.bak[,b.bak,…]> [局数=200] */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadChamp, aggressionProfile } from '../tools/audit-lib.mjs';

const FILES = String(process.argv[2] || '').split(',').filter(Boolean);
const N = Math.max(20, Number(process.argv[3] || 200));
if (!FILES.length) { console.error('⛔ 用法：node scratch/probe-fieldA.mjs <a.bak[,b.bak]> [局数=200]'); process.exit(2); }

const sb = { console, Math, JSON, Object, Array, Number, String, Error, Infinity, isNaN, parseInt, parseFloat, Date, window: {} };
sb.globalThis = sb;
for (const f of ['js/core/rules.js', 'js/core/state.js', 'js/core/resolve.js', 'js/core/play.js',
  'js/train/bots.js', 'js/train/policy.js', 'js/train/policy2.js', 'js/train/evo.js', 'js/train/trainer.js']) {
  vm.runInNewContext(readFileSync(f, 'utf8'), sb, { filename: f });
}
const W = sb.window;
const se = (p, n) => 1.96 * Math.sqrt(Math.max(0, p * (1 - p)) / n) * 100;
for (const file of FILES) {
  const params = loadChamp(W, file);
  if (!params || !params.length) { console.error('⛔ 解不出参数：' + file); process.exit(3); }
  const agg = aggressionProfile(W, params, N);
  const fa = agg.fieldA || {};
  const atk = Number(fa.atk), atkR = isFinite(Number(fa.atkWithReflect)) ? Number(fa.atkWithReflect) : atk;
  console.log((file.replace(/^.*[\\/]/, '').replace(/\.bak$/, '')).padEnd(22) +
    'n=' + N + ' ‖ 旧尺 atk=' + (100 * atk).toFixed(1) + '% ‖ **门用尺 含反弹=' + (100 * atkR).toFixed(1) + '%**' +
    ' ±' + se(atkR, N).toFixed(1) + ' ‖ 线 20% ⇒ ' + (atkR >= 0.20 ? '达线' : '未达') +
    ' ‖ 反弹记手 ' + (fa.reflActs ?? '-') + '（触发 ' + (fa.reflHits ?? '-') + '）‖ 出手/局 ' + (fa.actsPerGame ?? '-').toFixed?.(1) +
    ' ‖ 局末存活 ' + (100 * ((fa.winRate || 0) + (fa.drawRate || 0))).toFixed(0) + '%（胜 ' + (100 * (fa.winRate || 0)).toFixed(0) + '%）' +
    ' ‖ 我打出 ' + (fa.dealtPerGame ?? 0).toFixed(2) + '/局 · 我承受 ' + (fa.takenPerGame ?? 0).toFixed(2) + '/局' +
    ' ‖ 局长 ' + (fa.roundsPerGame ?? '-').toFixed?.(1) + ' ‖ 对面攻击/局 ' + (fa.oppAtkPerGame ?? '-').toFixed?.(1));
}
