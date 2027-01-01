/* E 口径剂量曲线取证（01-02 夜 · 白班复审材料）：
 * fieldRate 的种子写死（5100+g/6100+g）⇒ 唯一方差旋钮是剂量 G。
 * 装载路径逐字同 promote-champion（sandbox + extractJsonObject + EpirusPolicy.unpack）。
 * 每枚跑 G=10/20/40/60，打印 旧口径 stance% / 新口径 noThreatStanceRate%（n=无威胁回合数）。 */
import { readFileSync } from 'node:fs';
import { sandbox, extractJsonObject, fieldRate } from '../tools/audit-lib.mjs';

const W = sandbox();
for (const p of process.argv.slice(2)) {
  const src = readFileSync(p, 'utf8');
  const packJson = extractJsonObject(src, 'window.EPIRUS_CHAMPION_3P', '_META');
  const params = W.EpirusPolicy.unpack(JSON.parse(packJson), true);
  const out = [];
  for (const G of [10, 20, 40, 60]) {
    const f = fieldRate(W, params, 'passive', 'multi', G);
    out.push('G' + G + ' 旧' + Math.round(f.stance * 100) + '%/新' + Math.round(f.noThreatStanceRate * 100) + '%(n' + f.noThreatRounds + ')');
  }
  console.log(p.split(/[\\/]/).pop().padEnd(30), out.join(' ‖ '));
}
