// 只读交叉表：池成员的"打不穿反弹墙"（feasibility 的墙线）与"被人席刷反弹拿分"（canonical 人席表）是否同一批人
// 用法：node docs/research/evidence-2026-12-20-seat-vintage/wall-vs-seat-1220.cjs
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r/g, '').trim().split('\n').map((l) => l.split('\t'));

const pool = rd('champion-map/data/page/pool-members.tsv');
const pH = Object.fromEntries(pool[0].map((k, i) => [k, i]));
const members = pool.slice(1).filter((r) => r[pH.id]).map((r) => ({ id: r[pH.id], tier: r[pH.tier] }));

const feas = rd('champion-map/data/feasibility.tsv');
const fH = Object.fromEntries(feas[0].map((k, i) => [k, i]));
const wallFails = new Set();
for (const r of feas.slice(1)) {
  const fl = r[fH.fails] || '';
  if (/反弹墙伤害/.test(fl)) wallFails.add(r[fH.pack_id]);
}

// 两批 canonical 人席表：取 mode=long 的反弹类三格，逐成员求两批均值
const CELLS = ['全程刷反弹', '攒钱+反弹(会玩)', '重火力+反弹'];
const tables = ['champion-map/pool-seat-90210.tsv', 'champion-map/pool-seat-90211.tsv'].map(rd);
const acc = new Map();
for (const t of tables) {
  const h = Object.fromEntries(t[0].map((k, i) => [k, i]));
  for (const r of t.slice(1)) {
    if (r[h.mode] !== 'long') continue;
    const a = acc.get(r[h.id]) || {};
    for (const c of CELLS) {
      const v = r[h[c]];
      if (v === undefined || v === '' || v === '-') continue;
      (a[c] = a[c] || []).push(+v);
    }
    acc.set(r[h.id], a);
  }
}

const rows = [];
// 自证：反弹族三格在 canonical 表里其实同值（12-20 现读 52×2 全等）⇒ 这里只当一把尺读，别数成三票
{
  let same = 0, tot = 0;
  for (const t of tables) {
    const h = Object.fromEntries(t[0].map((k, i) => [k, i]));
    for (const r of t.slice(1)) { tot++; if (r[h['全程刷反弹']] === r[h['攒钱+反弹(会玩)']] && r[h['攒钱+反弹(会玩)']] === r[h['重火力+反弹']]) same++; }
  }
  console.log('反弹族三格逐字相同的行：' + same + '/' + tot + (same === tot ? '  ⇒ 这三列是同一把尺（原型兜底从不触发，见 tools/audit-lib.mjs:55-66）' : ''));
}
for (const m of members) {
  const a = acc.get(m.id);
  if (!a) { rows.push({ id: m.id, tier: m.tier, wall: wallFails.has(m.id), cells: null }); continue; }
  const cells = {};
  for (const c of CELLS) cells[c] = a[c] && a[c].length ? a[c].reduce((x, y) => x + y, 0) / a[c].length : null;
  rows.push({ id: m.id, tier: m.tier, wall: wallFails.has(m.id), cells });
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
// 分母自证：读不到行的枚数必须为 0，否则这张表什么都没量（空列与"没有弱点"同形）
const nMissing = rows.filter((r) => !r.cells || r.cells['全程刷反弹'] === null).length;
if (nMissing > 0) {
  console.error('⛔ ' + nMissing + ' 枚在 canonical 人席表里读不到 long·全程刷反弹 ⇒ 这张交叉表的分母不成立，不许多算一枚');
  process.exit(2);
}
if (rows.length !== members.length) { console.error('⛔ 行数 ' + rows.length + ' ≠ 池 ' + members.length); process.exit(2); }
const f2 = (x) => (x === null || Number.isNaN(x) ? '—' : x.toFixed(1));
console.log('成员（long·两批均值，单位 %）');
console.log('id\t档\t墙\t' + CELLS.join('\t'));
for (const r of rows.sort((x, y) => (y.cells && y.cells['全程刷反弹'] || 0) - (x.cells && x.cells['全程刷反弹'] || 0))) {
  console.log(r.id + '\t' + r.tier + '\t' + (r.wall ? '不合格' : '合格') + '\t' +
    (r.cells ? CELLS.map((c) => f2(r.cells[c])).join('\t') : CELLS.map(() => '无行').join('\t')));
}
console.log('\n分组均值（全程刷反弹）');
for (const c of CELLS) {
  const gW = rows.filter((r) => r.wall && r.cells && r.cells[c] !== null).map((r) => r.cells[c]);
  const gP = rows.filter((r) => !r.wall && r.cells && r.cells[c] !== null).map((r) => r.cells[c]);
  console.log(c + ' ‖ 墙不合格 ' + gW.length + ' 枚 均 ' + f2(mean(gW)) + ' ‖ 墙合格 ' + gP.length + ' 枚 均 ' + f2(mean(gP)) +
    ' ‖ 差 ' + f2(mean(gW) - mean(gP)));
}
console.log('\nLINE=20（在册人席线）之上的枚数：墙不合格 ' +
  rows.filter((r) => r.wall && r.cells && r.cells['全程刷反弹'] >= 20).length +
  ' ‖ 墙合格 ' + rows.filter((r) => !r.wall && r.cells && r.cells['全程刷反弹'] >= 20).length);
