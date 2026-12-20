// 埋雷轴的同尺对账：现役被顶替那枚 vs v2 原件 vs 本班进池的两枚（都读在册 Stage-1 产物）
// 用法：node docs/research/evidence-2026-12-21-night-p0/mine-axis.mjs
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { RULER, probe } from './gap-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const EV = import.meta.dirname;
const KEYS = ['mine', 'ring', 'tank', 'bigT', 'miniT', 'holo', 'proto', 'rod', 'taunt', 'laserEye'];
const SRCS = [
  ['现役（被顶替）V3-V2-MINE-ARM hard', join(ROOT, 'champion-map/data/skill-report/V3-V2-MINE-ARM.json')],
  ['现役（被顶替）V3-PFSP-C1-CANM soft', join(ROOT, 'champion-map/data/skill-report/V3-PFSP-C1-CANM.json')],
  ['v2 原件 V2-MINE-ARM-PPO', join(EV, 'v2-under-v3/V2-MINE-ARM-PPO.json')],
  ['v2 原件 PFSP-C1-CANMINE', join(EV, 'v2-under-v3/PFSP-C1-CANMINE.json')],
  ['本班 M2C（hard）', join(ROOT, 'champion-map/data/skill-report/V3-Q1221-M2C.json')],
  ['本班 M1B（soft）', join(ROOT, 'champion-map/data/skill-report/V3-Q1221-M1B.json')],
];
console.log('同尺 fx-pool1220v3e ‖ ✓=主尺过线 ✘=会用不过线 ·=该键只按覆盖记 ‖ 数字=totalUses');
for (const [tag, p] of SRCS) {
  if (!existsSync(p)) { console.log(tag + '\t(无在册 Stage-1 产物)'); continue; }
  const st = JSON.parse(readFileSync(p, 'utf8')).stage1;
  const cells = [];
  for (const k of KEYS) {
    const x = probe(st, k);
    if (!x.cov) { cells.push(k + ' —/0'); continue; }
    const R = RULER[k];
    cells.push(k + ' ' + (R.kind === 'abs' ? (x.pass ? '✓' : '✘') : '·') + '/' + x.uses + ' ' + x.txt);
  }
  console.log(tag + '\tunion=' + st.unionN + '\t' + cells.join(' ‖ '));
}
