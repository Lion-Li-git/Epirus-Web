/* 只读：从 canonical 人席两批表粗看某枚的带内落后格（留一法，未减现役参照 ⇒ 只看方向与量级）。
 *   正式判决仍以 `champion-map/seat-rule.mjs` 的 `*Band` 口径为准（两批同号且各 ≥20pt 计 1 格）。
 * 用法：node scratch/seat-gap-detail.cjs [id]
 */
const fs = require('fs');
const ID = process.argv[2] || 'Z0-P38-ZPEN';
const FILES = ['champion-map/pool-seat-90210.tsv', 'champion-map/pool-seat-90211.tsv'];
const CELL_OFFSET = 5;
const DERIVED = '六格均值';

const tiers = {};
{
  const lines = fs.readFileSync('champion-map/data/page/pool-members.tsv', 'utf8').replace(/\r/g, '').trim().split('\n');
  const h = lines[0].split('\t');
  for (const l of lines.slice(1)) {
    const c = l.split('\t');
    tiers[c[h.indexOf('id')]] = c[h.indexOf('tier')];
  }
}
if (!tiers[ID]) { console.error('⛔ 池表里没有 ' + ID); process.exit(2); }

for (const f of FILES) {
  const lines = fs.readFileSync(f, 'utf8').replace(/\r/g, '').trim().split('\n');
  const head = lines[0].split('\t');
  const nCells = head.indexOf(DERIVED) - CELL_OFFSET;
  const cells = head.slice(CELL_OFFSET, head.indexOf(DERIVED));
  const rows = lines.slice(1).map(l => l.split('\t'));
  const idIdx = head.indexOf('id'), modeIdx = head.indexOf('mode');
  console.log('== ' + f + ' ‖ ' + ID + ' tier=' + tiers[ID] + ' ‖ 量具列 ' + nCells + ' 格 ‖ poolSig=' +
    (rows[0][head.indexOf('poolSig')] || '—'));
  for (const mode of ['multi', 'long']) {
    const me = rows.filter(r => r[idIdx] === ID && r[modeIdx] === mode)[0];
    if (!me) { console.log('   ' + mode + '：本表没有该行'); continue; }
    const band = rows.filter(r => tiers[r[idIdx]] === tiers[ID] && r[modeIdx] === mode && r[idIdx] !== ID);
    for (let c = 0; c < nCells; c++) {
      const mine = Number(me[CELL_OFFSET + c]);
      const others = band.map(r => Number(r[CELL_OFFSET + c])).filter(Number.isFinite);
      const mean = others.reduce((a, b) => a + b, 0) / (others.length || 1);
      const gap = (mine - mean) * 1;
      console.log('   ' + mode + ' · ' + cells[c] + ' = ' + mine.toFixed(1) + '% ‖ 带内留一(n=' + others.length + ') ' +
        mean.toFixed(1) + '% ‖ 差 ' + gap.toFixed(1) + 'pt' + (gap >= 20 ? '  **超线**' : ''));
    }
  }
}
