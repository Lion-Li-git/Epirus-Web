#!/usr/bin/env node
/* check-canonical-seat.mjs — 用 canonical 两批人席表复算池成员的 seatKill，并与池表对账。
 * 起源：v2.1.49 的 TA-S3 曾把旧候选的 0 当最终证据；最终包在两批里的 long 反弹席 67%/75.5%，
 * 正确 seatKill=2。这个检查让“最终包必须按 canonical 两批复算”变成可执行命令，而不是口头约定。
 * 用法：node tools/check-canonical-seat.mjs [--seat=champion-map/pool-seat-90210.tsv,champion-map/pool-seat-90211.tsv]
 * 退出码：0=全部一致（或未量但池表也写 -1） ‖ 2=缺表/缺基准/缺成员/*不一致*
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { rdTable, seatKillIndexBand, poolSeatSignature, seatPairVintageErrors, CELLS, CELL_OFFSET, BASE_ID } from '../champion-map/seat-rule.mjs';
import { widOf } from '../champion-map/pack-id.mjs';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { rulesFingerprint } from './rules-fingerprint.mjs';

rejectUnknownFlags(process.argv.slice(2), ['seat'], 'check-canonical-seat');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const SEAT = String(arg('seat', 'champion-map/pool-seat-90210.tsv,champion-map/pool-seat-90211.tsv')).split(',').map((s) => s.trim()).filter(Boolean);
const POOL = 'champion-map/data/page/pool-members.tsv';
if (!existsSync(POOL)) { console.error('⛔ 池表不在：' + POOL); process.exit(2); }
const pool = rdTable(POOL, readFileSync(POOL, 'utf8'));
const batches = SEAT.map((p) => {
  const abs = resolve(p);
  if (!existsSync(abs)) { console.error('⛔ 人席表不在：' + p); process.exit(2); }
  return rdTable(p, readFileSync(abs, 'utf8'));
});
if (batches.length < 2 || batches.length % 2) { console.error('⛔ 需要成对的两批 seat 表'); process.exit(2); }
const vintageErrors = seatPairVintageErrors(batches, rulesFingerprint(), poolSeatSignature(pool));
if (vintageErrors.length) {
  console.error('⛔ canonical 人席表与当前代次不一致：' + vintageErrors.join(' ‖ ') +
    ' ⇒ 先跑 node tools/pool-seat-canonical.mjs --force（旧表见 docs/research/archive/2026-12-20-seat-vintage/）');
  process.exit(2);
}
for (const [i, table] of batches.entries()) {
  for (let j = 0; j < CELLS.length; j++) {
    if (table.h[CELLS[j]] !== CELL_OFFSET + j) {
      console.error('⛔ 第 ' + (i + 1) + ' 批人席表列偏移不符：' + CELLS[j] + ' 应在 ' + (CELL_OFFSET + j));
      process.exit(2);
    }
  }
  if (table.h['重火力+反弹'] !== table.h['攒钱+反弹(会玩)'] + 1) {
    console.error('⛔ 第 ' + (i + 1) + ' 批人席表末列不在「攒钱+反弹(会玩)」右边 ⇒ `CELLS` 是按**下标**读列的，列序一变整张表就错位');
    process.exit(2);
  }
}
/* 12-20 06:1x 立的账：`seat-rule` 只数六格，因为当年末格「重火力+反弹」与「攒钱+反弹」逐字相同（不计重复票）。
 *   v2.4.0 的新根（`bagFix=1`）把这两席分开了 ⇒ "不数末格"从"不重复计票"变成"一整维独立信息不进判据"。
 *   这条**不在这里替用户改判据**（改 `CELLS` = 改在册锚，AGENTS §10），只把事实量出来并塞进成功行，
 *   让 `✅ 对账通过` 不能被读成"六格口径已审定"。方案与影响见
 *   `docs/research/PROPOSAL-2026-12-20-seat-7th-cell.md`。 */
let divTot = 0, divDiff = 0, divMax = 0;
for (const table of batches) {
  const iA = table.h['攒钱+反弹(会玩)'], iB = table.h['重火力+反弹'];
  for (const r of table.rows) {
    if (!r[table.h.id] || r[table.h.id] === BASE_ID) continue;
    const a = Number(r[iA]), b = Number(r[iB]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    divTot++;
    if (a !== b) divDiff++;
    if (Math.abs(a - b) > divMax) divMax = Math.abs(a - b);
  }
}
const sameRate = divTot ? (divTot - divDiff) / divTot : 0;
const cell7 = '末格独立性：' + (divTot - divDiff) + '/' + divTot + ' 行与「攒钱+反弹」同值（最大差 ' + divMax.toFixed(1) + 'pt）';
const widBands = {};
for (const r of pool.rows) widBands[r[pool.h.wid]] = r[pool.h.tier];
const readWid = (rel) => {
  const abs = resolve(rel);
  if (!existsSync(abs)) return null;
  try { return widOf(readFileSync(abs, 'utf8')); } catch (e) { return null; }
};
let bad = 0;
const drifted = [];
for (let i = 0; i + 1 < batches.length; i += 2) {
  const idx = seatKillIndexBand([batches[i], batches[i + 1]], readWid, widBands);
  for (const r of pool.rows) {
    const id = r[pool.h.id], wid = r[pool.h.wid], expected = Number(r[pool.h.seatKill]);
    const hit = idx.get(wid);
    const got = hit ? hit.kills : -1;
    if (got !== expected) {
      /* 2026-12-26 用户裁定：带内平均值只在进池时决定；池持续优化后旧包因同伴均值下移而相对飘红，不阻断也不改写入池记录。 */
      if (expected === 0 && got > 0) {
        drifted.push(id + ' (入池=0, 现均值重算=' + got + (hit ? ', ids=' + hit.ids.join(',') : '') + ')');
      } else {
        bad++;
        console.log('⛔ ' + id + ' seatKill 表=' + expected + ' canonical=' + got + (hit ? ' ids=' + hit.ids.join(',') : ' 未量到'));
      }
    }
  }
}
if (bad) { console.error('⛔ ' + bad + ' 处 seatKill 与 canonical 两批复算不一致'); process.exit(2); }
if (drifted.length) console.log('ℹ 旧包带内参考漂移（12-26 裁定：平均值只在进池时判，不阻断）：' + drifted.join(' · '));
console.log('✅ canonical seatKill 对账通过：' + pool.rows.length + ' 枚 × ' + (batches.length / 2) + ' 对 ‖ ' + cell7 +
  (sameRate >= 0.9
    ? ' ‖ 同值率 ≥90% ⇒ 末格仍近似重复，`CELLS` 六格口径成立'
    : ' ‖ ⚠ 同值率 ' + (100 * sameRate).toFixed(0) + '% ⇒ **末格已是独立一维，但 `seat-rule` 的 `CELLS` 不数它**（计票=改在册判据，要点头；影响账见 PROPOSAL-2026-12-20-seat-7th-cell.md）'));
