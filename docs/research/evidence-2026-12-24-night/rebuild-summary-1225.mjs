/* 从 ladder-cs7.log 的 8 行汇总重建 summary.json（writeFileSync 因目录缺失 ENOENT 时 claims 未同步的补救）。
 * 值逐字来自日志 "‖ hard→reg d±se (σ) ‖ reg→spar d±se (σ)" 行；格式与 tools/pool-ladder-batch.mjs 输出一致。 */
import { readFileSync, writeFileSync } from 'node:fs';
const LOG = new URL('./ladder-cs7.log', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const out = { preset: 'fast', seeds: 4, games: 500, modes: {} };
for (const line of readFileSync(LOG, 'utf8').split('\n')) {
  const m = line.match(/^(pool\S*)\s+‖ hard→reg (-?[\d.]+)±([\d.]+) \((\S+?)σ\) ‖ reg→spar (-?[\d.]+)±([\d.]+) \((\S+?)σ\)/);
  if (!m) continue;
  out.modes[m[1]] = {
    hardToRegular: { d: +m[2], se: +m[3], sigma: +m[4] },
    regularToSparring: { d: +m[5], se: +m[6], sigma: +m[7] },
  };
}
const n = Object.keys(out.modes).length;
if (n !== 8) { console.error('⛔ 只解析到 ' + n + ' 组，期望 8'); process.exit(2); }
const MIN = Math.min(...Object.values(out.modes).flatMap(v => [v.hardToRegular.sigma, v.regularToSparring.sigma]));
writeFileSync(new URL('../../../scratch/ladder-cs7/summary.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), JSON.stringify(out, null, 2) + '\n');
console.log('已重建 8 组 summary ‖ 最小 σ =', MIN);
