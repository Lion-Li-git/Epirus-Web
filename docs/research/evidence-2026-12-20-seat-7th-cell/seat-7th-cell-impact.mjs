/* seat-7th-cell-impact.mjs — 只读分析：把末格「重火力+反弹」计入 seatKill 会翻出谁
 *
 * 为什么能这么算：`champion-map/seat-rule.mjs` 是本仓人席杀刀的**唯一实现**（AGENTS §4），
 * 而它按 `CELLS` 数组下标读列 ⇒ 在**本进程内**给 CELLS 追加末格即可复用同一套带内算法，
 * 不改在册文件、不动 LINE、不产生第二份实现。跑完即弃。
 *
 * 用法：node docs/research/evidence-2026-12-20-seat-7th-cell/seat-7th-cell-impact.mjs
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { rdTable, seatKillIndexBand, CELLS, CELL_OFFSET, LINE, poolSeatSignature, seatPairVintageErrors } from '../../../champion-map/seat-rule.mjs';
import { widOf } from '../../../champion-map/pack-id.mjs';
import { rulesFingerprint } from '../../../tools/rules-fingerprint.mjs';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const POOL = 'champion-map/data/page/pool-members.tsv';
const SEATS = ['champion-map/pool-seat-90210.tsv', 'champion-map/pool-seat-90211.tsv'];
const SEVEN = '重火力+反弹';

const pool = rdTable(POOL, readFileSync(resolve(ROOT, POOL), 'utf8'));
const batches = SEATS.map((p) => rdTable(p, readFileSync(resolve(ROOT, p), 'utf8')));

/* 代次自证：表不是这一池的就拒绝出数（宁可红不许假绿） */
const verr = seatPairVintageErrors(batches, rulesFingerprint(), poolSeatSignature(pool));
if (verr.length) { console.error('⛔ canonical 人席表代次不符：' + verr.join(' ‖ ')); process.exit(2); }
for (const t of batches) {
  for (let i = 0; i < CELLS.length; i++) {
    if (t.h[CELLS[i]] !== CELL_OFFSET + i) { console.error('⛔ 列偏移不符：' + CELLS[i]); process.exit(2); }
  }
  if (t.h[SEVEN] !== CELL_OFFSET + CELLS.length) { console.error('⛔ 末格不在第 ' + (CELL_OFFSET + CELLS.length) + ' 列'); process.exit(2); }
}

/* 数值层面看三把反弹格到底还同不同源（今早的账在新根下要重读） */
for (const [pi, t] of batches.entries()) {
  let same11 = 0, same22 = 0, n = 0;
  for (const r of t.rows) {
    if (!r[t.h.id] || r[t.h.id] === 'bundled-champion-3p') continue;
    n++;
    if (r[t.h['全程刷反弹']] === r[t.h['攒钱+反弹(会玩)']]) same11++;
    if (r[t.h['攒钱+反弹(会玩)']] === r[t.h[SEVEN]]) same22++;
  }
  console.log('第 ' + (pi + 1) + ' 批：成员 ' + n + ' 行 ‖ 全程==攒钱+反弹 ' + same11 + '/' + n + ' ‖ 攒钱+反弹==' + SEVEN + ' ' + same22 + '/' + n);
}

const widBands = {};
for (const r of pool.rows) widBands[r[pool.h.wid]] = r[pool.h.tier];
const readWid = (rel) => {
  const abs = resolve(ROOT, rel);
  if (!existsSync(abs)) return null;
  try { return widOf(readFileSync(abs, 'utf8')); } catch (e) { return null; }
};

const six = seatKillIndexBand(batches, readWid, widBands);
CELLS.push(SEVEN);                       /* 只在本进程内生效 */
const seven = seatKillIndexBand(batches, readWid, widBands);
CELLS.pop();

console.log('\n口径对比（LINE=' + LINE + '，带内 leave-one-out，两口径 multi+long 合计）');
console.log('成员\t档\t表记\t六格复算\t七格复算\t差');
let flip = 0, agree = 0;
for (const r of pool.rows) {
  const id = r[pool.h.id], wid = r[pool.h.wid];
  const tab = Number(r[pool.h.seatKill]);
  const a = six.has(wid) ? six.get(wid).kills : -1;
  const b = seven.has(wid) ? seven.get(wid).kills : -1;
  if (a === tab) agree++;
  if (a < 1 && b >= 1) flip++;
  const flag = a === tab ? '' : '  ⇒ 与表记不符';
  console.log(id + '\t' + r[pool.h.tier] + '\t' + tab + '\t' + a + '\t' + b + '\t' + (b - a >= 0 ? '+' : '') + (b - a) + flag);
}
console.log('\n六格复算与池表逐枚一致的枚数：' + agree + '/' + pool.rows.length);
console.log('把末格计票后**新增**被判杀刀（六格 0 → 七格 ≥1）的枚数：' + flip);
const inv6 = [...six.values()].filter((v) => v.kills >= 1).length;
const inv7 = [...seven.values()].filter((v) => v.kills >= 1).length;
console.log('带伤枚数（kills≥1）：六格 ' + inv6 + ' ‖ 七格 ' + inv7 + '（池 ' + pool.rows.length + ' 枚）');
