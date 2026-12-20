/* seat-gap-detail-1220eve.mjs — 用在册同一份带内实现，把越线格的 gap 摊开（只读）
 * 用法：node docs/research/evidence-2026-12-20-seat-7th-cell/gap-detail-1220eve.mjs [id ...]
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { rdTable, bandMeans, killOfBand, CELLS, LINE, MODES, BASE_ID } from '../../../champion-map/seat-rule.mjs';
import { widOf } from '../../../champion-map/pack-id.mjs';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const rd = (p) => rdTable(p, readFileSync(resolve(ROOT, p), 'utf8'));
const pool = rd('champion-map/data/page/pool-members.tsv');
const batches = [rd('champion-map/pool-seat-90210.tsv'), rd('champion-map/pool-seat-90211.tsv')];
const ALL = [...CELLS, '重火力+反弹'];
const widBands = {};
for (const r of pool.rows) widBands[r[pool.h.wid]] = r[pool.h.tier];
const readWid = (rel) => { try { return widOf(readFileSync(resolve(ROOT, rel), 'utf8')); } catch (e) { return null; } };
const want = process.argv.slice(2).filter(a => !a.startsWith('--'));
/* killOfBand 只遍历 CELLS ⇒ 要看末格的 gap 必须把末格推进这份唯一实现（本进程内，跑完 pop 回去）。
 *   不改在册文件：CELLS 的取值是判据本身，改它 = 换口径，那要用户点头（见 PROPOSAL）。 */
const pushed = !CELLS.includes('重火力+反弹');
if (pushed) CELLS.push('重火力+反弹');
const ids = want.length ? want : pool.rows.map(r => r[pool.h.id]);

const refs = {};                                   /* 每枚都要减掉自己（leave-one-out） */
for (const r of pool.rows) refs[r[pool.h.wid]] = bandMeans(batches, widBands, readWid, r[pool.h.wid]);

for (const r of pool.rows) {
  const id = r[pool.h.id];
  if (!ids.includes(id)) continue;
  const band = r[pool.h.tier];
  const lines = [];
  for (const mode of MODES) {
    const k = killOfBand(id, mode, batches, refs[r[pool.h.wid]] && refs[r[pool.h.wid]][band] ? refs[r[pool.h.wid]][band][mode] : null);
    if (!k) continue;
    for (const p of k.per) {
      const worst = Math.min(p.ga, p.gb);
      if (worst >= 0 && p.ga + p.gb >= 0 && worst >= LINE - 12) {   /* 贴线与越线都摊出来，别只报过线的 */
        lines.push(mode + '·' + p.c + ' 裸 ' + p.a + '/' + p.b + ' ‖ 减基准+带内 gap ' + p.ga.toFixed(1) + '/' + p.gb.toFixed(1) + (p.ga >= LINE && p.gb >= LINE ? '  ⇒ **杀刀**' : (worst >= LINE - 5 ? '  ⇒ 贴线(距线 ≤5pt)' : '')));
      }
    }
  }
  console.log(id + ' [' + band + ' ‖ 表记 seatKill=' + r[pool.h.seatKill] + ' ‖ invited=' + r[pool.h.invited] + ']');
  if (!lines.length) console.log('   （没有 gap ≥ ' + (LINE - 12) + ' 的格 ⇒ 离线还远）');
  for (const l of lines) console.log('   ' + l);
}
if (pushed) CELLS.pop();
