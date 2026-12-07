/* night-m-arena-vintage.cjs —— Arena 两条在册账的「规则 vintage」对账（12-07 夜班）
 *
 * 量两件只靠读文档读不出来的事：
 *   ① `exam4n-arena-page-1118.tsv` 的 `arR` 在 12-06 14:03 改规则后漂了多少（HEAD 版 vs 工作树版，逐枚）
 *      —— `arena-noise-floor.mjs` 的接线自证就是拿这个当参照的，漂了它整把尺就不能再引用。
 *   ② `arena-noise-floor-1118.tsv` 的中位/批间 σ 重测前后差多少，以及 `fp` 列落没落上。
 *
 * 用法：node night-m-arena-vintage.cjs [--keys=26|all]
 *   只读，不落盘；参照点 = `git show HEAD:<表>`（跑之前先 commit 才能拿到"改前"基线）。
 */
const { execFileSync } = require('child_process');
const arg = (n, d) => { const h = process.argv.find((a) => a.startsWith('--' + n + '=')); return h ? h.split('=').slice(1).join('=') : d; };
const git = (p) => { try { return execFileSync('git', ['show', p], { encoding: 'utf8', maxBuffer: 2e8 }); } catch (e) { return null; } };
const rows = (txt) => { const L = txt.replace(/\r/g, '').replace(/\n+$/, '').split('\n'); const h = L[0].split('\t'); return { h, m: new Map(L.slice(1).filter(x => x.trim()).map(l => { const c = l.split('\t'); return [c[0], c]; })) }; };

const POOL = execFileSync('node', ['-e', "const fs=require('fs');const L=fs.readFileSync('champion-map/data/page/pool-members.tsv','utf8').replace(/\\r/g,'').split('\\n');const c=Object.fromEntries(L[0].split('\\t').map((h,i)=>[h,i]));console.log(L.slice(1).filter(x=>x.trim()).map(x=>x.split('\\t')[c.id]).join('\\n'))"], { encoding: 'utf8' }).trim().split('\n');

const F = 'champion-map/data/exam4n-arena-page-1118.tsv';
const L = 'champion-map/data/arena-noise-floor-1118.tsv';
/* ⚠ 两张表的单位不一样：`exam4n-arena-*.arR` 存的是 **r**（0–1，`--all` 直接写 `rAll.toFixed(4)`），
 *   而 `arena-noise-floor-1118.arenaB` 存的已经是 **pt**（`arenaFloorOf` 里 `rAll*100`）。
 *   第一版给两边统一乘 100 ⇒ 把地板的 16.7pt 报成 1666pt——同名列不同口径的自家版本，已按表带单位。 */
for (const [label, file, col, unit] of [['arR（page 全库表，单位 r→pt）', F, 'arR', 100], ['arenaB 中位（地板表，本就是 pt）', L, 'arenaB', 1]]) {
  const a = git('HEAD:' + file), b = require('fs').readFileSync(file, 'utf8');
  if (!a) { console.log('⛔ 拿不到 HEAD:' + file + '（改动未提交 ⇒ 没有"改前"基线）'); process.exit(2); }
  const A = rows(a), B = rows(b);
  const ia = A.h.indexOf(col), ib = B.h.indexOf(col), ifp = B.h.indexOf('fp');
  let n = 0, moved = 0, worst = 0, worstId = '', filled = 0, missing = [], list = [];
  for (const id of POOL) {
    const ra = A.m.get(id), rb = B.m.get(id);
    if (!ra || !rb) { missing.push(id + (ra ? '' : '(HEAD 无行)') + (rb ? '' : '(现表无行)')); continue; }
    n++;
    if (ifp >= 0 && rb[ifp]) filled++;
    /* ⚠ 表里存的是 r（0–1），判决用 pt（×100）：第一版这里写成了「差 > 0.01 记为动了」并标成 pt，
     *   等于把 39pt 报成 0.39pt——比 `arena-noise-floor.mjs` 的容差（0.01pt = 原始 0.0001）宽了一百倍。 */
    const d = Math.abs(Number(ra[ia]) - Number(rb[ib])) * unit;
    if (d > 0.01) {
      moved++;
      if (d > worst) { worst = d; worstId = id; }
      list.push(id + ' ' + ((Number(rb[ib]) - Number(ra[ia])) * unit >= 0 ? '+' : '') + ((Number(rb[ib]) - Number(ra[ia])) * unit).toFixed(1));
    }
  }
  console.log('\n== ' + label + ' ‖ 池 ' + POOL.length + ' 枚，两边都有行 ' + n + ' 枚 ==');
  console.log('  与改前相比动了 >0.01pt 的：' + moved + ' 枚' + (worstId ? '（最大 ' + worst.toFixed(2) + 'pt @ ' + worstId + '）' : ''));
  console.log('  逐枚（正=重测后更高）：' + list.join(' ‖ '));
  console.log('  新 `fp` 列已回填：' + filled + ' 枚' + (missing.length ? ' ‖ ⚠ 对不上账：' + missing.join(' ') : ''));
}
