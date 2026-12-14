import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = process.cwd();
const D = join(ROOT, 'champion-map', 'data', 'build', 'coords-view.tsv');
if (!existsSync(D)) { console.error('⛔ 缺 ' + D + '（先跑 build-view / rebuild-map）'); process.exit(2); }
const L = readFileSync(D, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
const H = L[0].split('\t');
const idx = (c) => H.indexOf(c);
const regL = readFileSync(join(ROOT, 'champion-map', 'data', 'registry.tsv'), 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
const rh = regL[0].split('\t'); const reg = new Map();
for (const l of regL.slice(1)) {
  const c = l.split('\t');
  if (c[0]) reg.set(c[0], { ts: c[rh.indexOf('ts')] || '', fam: c[rh.indexOf('fam')] || '', status: c[rh.indexOf('status')] || 'active', ver: c[rh.indexOf('ver')] || '' });
}
const rulersL = readFileSync(join(ROOT, 'champion-map', 'data', 'rulers.tsv'), 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
const rulH = rulersL[0].split('\t');
const curRuler = {};
for (const l of rulersL.slice(1)) {
  const c = l.split('\t');
  if (c[rulH.indexOf('status')] === 'current') curRuler[c[rulH.indexOf('axis')]] = c[rulH.indexOf('label')] || '';
}
const aLabel = curRuler.A || 'A 轴';
const bLabel = curRuler.B || 'B 轴';

const CELLS = [2, 3, 5, 8];
const W4_WEIGHTS = { 2: 0.15, 3: 0.25, 5: 0.45, 8: 0.15 };
const ALL_KEYS = [];
for (const n of CELLS) ALL_KEYS.push('P' + n, 'P' + n + 'L', 'P' + n + 'R', 'P' + n + 'RL', 'C' + n + 'R', 'C' + n + 'RL');

const rows = [];
for (const l of L.slice(1)) {
  const c = l.split('\t'); if (!c[idx('id')]) continue;
  const g = reg.get(c[idx('id')]) || {};
  if (g.status === 'archived') continue;
  const o = { id: c[idx('id')], ts: c[idx('ts')] || g.ts || '', fam: c[idx('fam')] || g.fam || '', ver: (idx('ver') >= 0 ? c[idx('ver')] : '') || g.ver || '' };
  for (const k of ALL_KEYS) o[k] = idx(k) >= 0 ? (c[idx(k)] || '') : '';
  o.t = Date.parse(o.ts);
  rows.push(o);
}
rows.sort((a, b) => (Number.isFinite(a.t) ? a.t : 0) - (Number.isFinite(b.t) ? b.t : 0));

/* C 轴不是独立测量：C<n>R=(P<n>+P<n>R)/2、C<n>RL=(P<n>L+P<n>RL)/2。
 *   两侧齐必须有 C 且逐位相等；单侧不许有 C；违者直接报错，不许 fallback 出图。 */
function assertC() {
  const bad = [];
  for (const r of rows) {
    const has = (k) => r[k] !== '' && r[k] !== undefined && Number.isFinite(Number(r[k]));
    for (const n of CELLS) {
      for (const [a, b, c, hz] of [
        ['P' + n, 'P' + n + 'R', 'C' + n + 'R', 'short'],
        ['P' + n + 'L', 'P' + n + 'RL', 'C' + n + 'RL', 'long'],
      ]) {
        const aok = has(a), bok = has(b), cok = has(c);
        if (aok && bok) {
          if (!cok) { bad.push(r.id + ' 缺 ' + c + '（' + a + '/' + b + ' 两侧齐）'); continue; }
          const want = (+r[a] + +r[b]) / 2;
          if (Math.abs(want - +r[c]) > 1e-9) bad.push(r.id + ' ' + c + '=' + r[c] + ' ≠ (' + a + '+' + b + ')/2=' + want + '（' + hz + '）');
        } else if (cok) {
          bad.push(r.id + ' 有 ' + c + ' 但 ' + a + '/' + b + ' 单侧缺');
        }
      }
    }
  }
  if (bad.length) {
    console.error('⛔ C 列关系校验失败（' + bad.length + ' 处；不允许 fallback）：');
    for (const x of bad.slice(0, 20)) console.error('   ' + x);
    process.exit(2);
  }
}
assertC();

/* 派生与主图出厂一致的四格加权系列（2P:15 / 3P:25 / 5P:45 / 8P:15，按有格重归一） */
for (const r of rows) {
  for (const [tag, prefix, suf] of [
    ['WA', 'P', ''], ['WAL', 'P', 'L'],
    ['WB', 'P', 'R'], ['WBL', 'P', 'RL'],
    ['WC', 'C', 'R'], ['WCL', 'C', 'RL'],
  ]) {
    let acc = 0, sw = 0;
    for (const n of CELLS) {
      const raw = r[prefix + n + suf];
      if (raw !== '' && raw !== undefined) {
        const v = Number(raw);
        if (Number.isFinite(v)) { acc += W4_WEIGHTS[n] * v; sw += W4_WEIGHTS[n]; }
      }
    }
    r[tag] = sw > 0 ? String(acc / sw) : '';
  }
}

const N = rows.length;
const first20Idx = rows.findIndex((r) => r.ver === '2.0');
const W = 1240, Hh = 330, Lp = 62, Rp = 20, Tp = 34, Bp = 46;
const xAt = (i) => Lp + (N <= 1 ? 0 : i / (N - 1)) * (W - Lp - Rp);
const SPAN = 0.08, ITERS = 2;

function values(key) {
  return rows.map((r) => { const v = Number(r[key]); return Number.isFinite(v) && r[key] !== '' ? v : null; });
}

function loess(pts) {
  if (pts.length < 3) return [];
  const n = pts.length;
  const r = Math.max(3, Math.floor(n * SPAN));
  let rw = new Array(n).fill(1);
  let fit = [];
  for (let it = 0; it <= ITERS; it++) {
    fit = [];
    for (let ti = 0; ti < n; ti++) {
      const xi = pts[ti][0];
      const ds = pts.map((p) => Math.abs(p[0] - xi)).sort((a, b) => a - b);
      const md = Math.max(1e-9, ds[Math.min(n - 1, r)]);
      let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (let j = 0; j < n; j++) {
        const u = Math.abs(pts[j][0] - xi) / md;
        const w = (u >= 1 ? 0 : Math.pow(1 - u * u * u, 3)) * rw[j];
        if (w <= 0) continue;
        const x = pts[j][0] - xi, y = pts[j][1];
        sw += w; sx += w * x; sy += w * y; sxx += w * x * x; sxy += w * x * y;
      }
      const den = sw * sxx - sx * sx;
      const b = Math.abs(den) < 1e-12 ? 0 : (sw * sxy - sx * sy) / den;
      const a = (sy - b * sx) / sw;
      fit.push([pts[ti][0], a]);
    }
    if (it === ITERS) break;
    const res = pts.map((p, i) => Math.abs(p[1] - fit[i][1]));
    const med = res.slice().sort((a, b) => a - b)[Math.floor(res.length / 2)] || 1e-9;
    rw = res.map((v) => { const u = v / (6 * med); return u >= 1 ? 0 : Math.pow(1 - u * u, 2); });
  }
  return fit;
}

const _seriesCache = new Map();
function series(key) {
  if (_seriesCache.has(key)) return _seriesCache.get(key);
  const v = values(key); const pts = [];
  for (let i = 0; i < v.length; i++) if (v[i] !== null) pts.push([i, v[i]]);
  const res = loess(pts);
  _seriesCache.set(key, res);
  return res;
}

function chart(specs) {
  const all = specs.map((sp) => series(sp.key)).flat();
  let lo = Infinity, hi = -Infinity;
  for (const p of all) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  if (!Number.isFinite(lo)) { lo = -1; hi = 1; }
  const pad = (hi - lo) * 0.10 || 0.1; lo -= pad; hi += pad;
  const yOf = (v) => Tp + (1 - (v - lo) / (hi - lo)) * (Hh - Tp - Bp);
  let g = '';
  for (let k = 0; k <= 4; k++) {
    const v = lo + (hi - lo) * k / 4, y = yOf(v);
    g += '<line x1="' + Lp + '" x2="' + (W - Rp) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#263043"/>' +
         '<text x="' + (Lp - 9) + '" y="' + (y + 4).toFixed(1) + '" fill="#9fb0cc" font-size="11" text-anchor="end">' + v.toFixed(3) + '</text>';
  }
  let s = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" width="100%" role="img"><rect width="' + W + '" height="' + Hh + '" fill="#111827"/>' + g;
  if (lo < 0 && hi > 0) { const zy = yOf(0); s += '<line x1="' + Lp + '" x2="' + (W - Rp) + '" y1="' + zy.toFixed(1) + '" y2="' + zy.toFixed(1) + '" stroke="#64748b" stroke-dasharray="2 4"/>'; }
  if (first20Idx > 0) {
    const vx = xAt(first20Idx).toFixed(1);
    s += '<line x1="' + vx + '" x2="' + vx + '" y1="' + Tp + '" y2="' + (Hh - Bp) + '" stroke="#eab308" stroke-opacity="0.55" stroke-dasharray="4 4"/>' +
         '<text x="' + (Number(vx) + 5).toFixed(1) + '" y="' + (Tp + 12) + '" fill="#eab308" font-size="10.5" opacity="0.85">2.0 起 (#' + first20Idx + ')</text>';
  }
  for (let k = 0; k <= 4; k++) {
    const i = Math.round(k * (N - 1) / 4), x = xAt(i), y = Hh - Bp + 15;
    s += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + (Hh - Bp) + '" y2="' + (Hh - Bp + 4) + '" stroke="#64748b"/>' +
         '<text x="' + x.toFixed(1) + '" y="' + y + '" fill="#9fb0cc" font-size="11" text-anchor="middle">#' + i + '</text>';
  }
  s += '<text x="' + (Lp + (W - Lp - Rp) / 2) + '" y="' + (Hh - 6) + '" fill="#9fb0cc" font-size="11" text-anchor="middle">点序（每点一枚，按 ts 排序；LOWESS span=0.08，x 用点号，不用时间轴）</text>';
  for (const sp of specs) {
    const pts = series(sp.key);
    const dash = sp.dash ? ' stroke-dasharray="' + sp.dash + '"' : '';
    s += '<polyline fill="none" stroke="' + sp.color + '" stroke-width="' + (sp.width || 3) + '" stroke-linejoin="round" stroke-linecap="round"' + dash + ' points="' + pts.map((p) => xAt(p[0]).toFixed(1) + ',' + yOf(p[1]).toFixed(1)).join(' ') + '"/>';
  }
  const legW = specs.length > 2 ? 150 : 210;
  const legStart = W - specs.length * legW - 20;
  specs.forEach((sp, ki) => {
    const x = legStart + ki * legW, y = 21;
    const dash = sp.dash ? ' stroke-dasharray="' + sp.dash + '"' : '';
    s += '<line x1="' + x + '" x2="' + (x + 24) + '" y1="' + y + '" y2="' + y + '" stroke="' + sp.color + '" stroke-width="3"' + dash + '/>';
    s += '<text x="' + (x + 30) + '" y="' + (y + 4) + '" fill="#dce6f5" font-size="11.5">' + sp.label + '</text>';
  });
  return s + '</svg>';
}

function statsFor(key) {
  const v = values(key); const pairs = [], v20 = [];
  for (let i = 0; i < v.length; i++) if (v[i] !== null) {
    pairs.push([i, v[i]]);
    if (rows[i].ver === '2.0') v20.push(v[i]);
  }
  if (pairs.length < 10) return null;
  const q = Math.max(3, Math.floor(pairs.length / 4));
  const early = pairs.slice(0, q).reduce((a, b) => a + b[1], 0) / q;
  const late = pairs.slice(-q).reduce((a, b) => a + b[1], 0) / q;
  const mean20 = v20.length ? v20.reduce((a, b) => a + b, 0) / v20.length : NaN;
  const mx = pairs.reduce((a, b) => a + b[0], 0) / pairs.length, my = pairs.reduce((a, b) => a + b[1], 0) / pairs.length;
  let num = 0, den = 0; for (const [x, y] of pairs) { num += (x - mx) * (y - my); den += (x - mx) * (x - mx); }
  const slope = den ? num / den * 100 : 0;
  return { early, late, delta: late - early, slope, mean20 };
}

function pearsonKeys(k1, k2, verFilter) {
  const xs = [], ys = [];
  for (let i = 0; i < rows.length; i++) {
    if (verFilter && rows[i].ver !== verFilter) continue;
    const a = Number(rows[i][k1]), b = Number(rows[i][k2]);
    if (rows[i][k1] !== '' && rows[i][k2] !== '' && Number.isFinite(a) && Number.isFinite(b)) { xs.push(a); ys.push(b); }
  }
  const n = xs.length; if (n < 3) return NaN;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) { const a = xs[i] - mx, b = ys[i] - my; num += a * b; dx += a * a; dy += b * b; }
  return (dx > 0 && dy > 0) ? num / Math.sqrt(dx * dy) : NaN;
}

function fmtSigned(v) { return (v >= 0 ? '+' : '') + v.toFixed(4); }

function summaryTable(items) {
  const out = [];
  for (const it of items) {
    const st = statsFor(it.key); if (!st) continue;
    out.push('<tr><td>' + it.name + '</td><td>' + st.early.toFixed(4) + '</td><td>' + st.late.toFixed(4) + '</td><td>' +
      fmtSigned(st.delta) + '</td><td>' + fmtSigned(st.slope) + '</td><td>' + (Number.isFinite(st.mean20) ? st.mean20.toFixed(4) : '—') + '</td></tr>');
  }
  return '<div class="card"><h2>首尾 25% 与斜率（每 100 点）</h2><table><thead><tr><th>列</th><th>early</th><th>late</th><th>Δ</th><th>slope/100</th><th>2.0 均值</th></tr></thead><tbody>' + out.join('') + '</tbody></table></div>';
}

const RULERS = [
  { id: 'w4', tab: '加权总尺 (15/25/45/15)', desc: '与主图出厂四格权重一致：2P:15 / 3P:25 / 5P:45 / 8P:15（短程 / 长程）', a: ['WA', 'WAL'], b: ['WB', 'WBL'], c: ['WC', 'WCL'], tags: ['加权 A（短·实线）', '加权 A（长·虚线）', '加权 B（短·Arena）', '加权 B（长·Arena）', '加权 C（短）', '加权 C（长）'] },
  { id: '2p', tab: '2P 专尺', desc: '单挑 2 人桌专尺（P2/P2L · P2R/P2RL · C2R/C2RL）', a: ['P2', 'P2L'], b: ['P2R', 'P2RL'], c: ['C2R', 'C2RL'], tags: ['P2（短·实线）', 'P2L（长·虚线）', 'P2R（短·Arena）', 'P2RL（长·Arena）', 'C2R（短·(A+B)/2）', 'C2RL（长·(A+B)/2）'] },
  { id: '3p', tab: '3P 专尺', desc: '三人桌专尺（P3/P3L · P3R/P3RL · C3R/C3RL）', a: ['P3', 'P3L'], b: ['P3R', 'P3RL'], c: ['C3R', 'C3RL'], tags: ['P3（短·实线）', 'P3L（长·虚线）', 'P3R（短·Arena）', 'P3RL（长·Arena）', 'C3R（短·(A+B)/2）', 'C3RL（长·(A+B)/2）'] },
  { id: '5p', tab: '5P 专尺', desc: '五人桌专尺（P5/P5L · P5R/P5RL · C5R/C5RL，原默认单尺）', a: ['P5', 'P5L'], b: ['P5R', 'P5RL'], c: ['C5R', 'C5RL'], tags: ['P5（短·实线）', 'P5L（长·虚线）', 'P5R（短·Arena）', 'P5RL（长·Arena）', 'C5R（短·(A+B)/2）', 'C5RL（长·(A+B)/2）'] },
  { id: '8p', tab: '8P 专尺', desc: '八人乱战大桌专尺（P8/P8L · P8R/P8RL · C8R/C8RL）', a: ['P8', 'P8L'], b: ['P8R', 'P8RL'], c: ['C8R', 'C8RL'], tags: ['P8（短·实线）', 'P8L（长·虚线）', 'P8R（短·Arena）', 'P8RL（长·Arena）', 'C8R（短·(A+B)/2）', 'C8RL（长·(A+B)/2）'] },
];

function renderRulerPanel(ru, active) {
  const [as, al] = ru.a, [bs, bl] = ru.b, [cs, cl] = ru.c;
  return '<section class="panel' + (active ? ' active' : '') + '" data-tab="' + ru.id + '">' +
    '<div class="note" style="margin-bottom:8px">当前尺：<b>' + ru.tab + '</b> — ' + ru.desc + '</div>' +
    '<div class="card"><h2>A 轴 · ' + aLabel + '（' + ru.tab + '）</h2>' +
    chart([{ key: as, color: '#38bdf8', label: ru.tags[0] }, { key: al, color: '#fb7185', dash: '9 6', label: ru.tags[1] }]) + '</div>' +
    '<div class="card"><h2>B 轴 · ' + bLabel + '（' + ru.tab + '）</h2>' +
    chart([{ key: bs, color: '#fb923c', label: ru.tags[2] }, { key: bl, color: '#22d3ee', dash: '9 6', label: ru.tags[3] }]) + '</div>' +
    '<div class="card"><h2>C 轴 · 综合 (A+B)/2（' + ru.tab + '）</h2>' +
    chart([{ key: cs, color: '#a78bfa', label: ru.tags[4] }, { key: cl, color: '#4ade80', dash: '9 6', label: ru.tags[5] }]) + '</div>' +
    summaryTable([
      { key: as, name: as + '（A 短）' }, { key: al, name: al + '（A 长）' },
      { key: bs, name: bs + '（B 短）' }, { key: bl, name: bl + '（B 长）' },
      { key: cs, name: cs + '（C 短）' }, { key: cl, name: cl + '（C 长）' },
    ]) + '</section>';
}

const SEAT_COLS = [
  { n: 2, color: '#f472b6', label: '2P' },
  { n: 3, color: '#facc15', label: '3P' },
  { n: 5, color: '#22d3ee', label: '5P' },
  { n: 8, color: '#a78bfa', label: '8P' },
];
function renderComparePanel() {
  const specsOf = (suf) => SEAT_COLS.map((c) => ({ key: 'P' + c.n + suf, color: c.color, label: c.label + ' (P' + c.n + suf + ')', width: c.n === 8 ? 3.2 : 2.6 }));
  const cSpecsOf = (suf) => SEAT_COLS.map((c) => ({ key: 'C' + c.n + suf, color: c.color, label: c.label + ' (C' + c.n + suf + ')', width: c.n === 8 ? 3.2 : 2.6 }));
  const block = (hzId, titleTag, suf, active) =>
    '<div class="cmp-hz' + (active ? ' active' : '') + '" data-hz="' + hzId + '">' +
    '<div class="card"><h2>A 轴' + titleTag + '四人数对比 · ' + aLabel + '（P2' + suf + ' / P3' + suf + ' / P5' + suf + ' / P8' + suf + '）</h2>' + chart(specsOf(suf)) + '</div>' +
    '<div class="card"><h2>B 轴' + titleTag + '四人数对比 · ' + bLabel + '（P2R' + suf + ' / P3R' + suf + ' / P5R' + suf + ' / P8R' + suf + '）</h2>' + chart(specsOf('R' + suf)) + '</div>' +
    '<div class="card"><h2>C 轴' + titleTag + '四人数对比 · (A+B)/2（C2R' + suf + ' / C3R' + suf + ' / C5R' + suf + ' / C8R' + suf + '）</h2>' + chart(cSpecsOf('R' + suf)) + '</div>' +
    '</div>';
  return '<section class="panel" data-tab="cmp">' +
    '<div class="note" style="margin-bottom:8px">将 2P / 3P / 5P / 8P 四把专尺叠加在同一张图（按 A → B → C 顺序），对照各人数在 1.8 与 2.0 时代的走势分化与 A/B 脱钩。</div>' +
    '<div class="tabs" style="margin:8px 0 4px">' +
      '<button class="tab cmp-tab active" data-hz="long">长程（5 血）</button>' +
      '<button class="tab cmp-tab" data-hz="short">短程（3 血）</button>' +
    '</div>' +
    block('long', '长程', 'L', true) +
    block('short', '短程', '', false) +
    '</section>';
}

function renderCrossSeatTable() {
  const rowsHtml = RULERS.map((ru) => {
    const al = statsFor(ru.a[1]), bl = statsFor(ru.b[1]), cl = statsFor(ru.c[1]);
    const rAll = pearsonKeys(ru.a[1], ru.b[1], null);
    const r20 = pearsonKeys(ru.a[1], ru.b[1], '2.0');
    const f = (x) => x ? x.early.toFixed(3) + ' → ' + x.late.toFixed(3) + ' (' + (x.slope >= 0 ? '+' : '') + x.slope.toFixed(3) + ')' : '—';
    return '<tr><td><a href="#tab=' + ru.id + '" onclick="setTab(\'' + ru.id + '\');return false">' + ru.tab + '</a></td>' +
      '<td>' + f(al) + '</td><td>' + f(bl) + '</td><td>' + f(cl) + '</td>' +
      '<td>' + (bl && Number.isFinite(bl.mean20) ? bl.mean20.toFixed(4) : '—') + '</td>' +
      '<td>' + (Number.isFinite(rAll) ? rAll.toFixed(3) : '—') + '</td>' +
      '<td>' + (Number.isFinite(r20) ? r20.toFixed(3) : '—') + '</td></tr>';
  }).join('');
  return '<div class="card"><h2>各人数长程专尺一览（early → late（slope/100）· A/B 相关性）</h2>' +
    '<table><thead><tr><th>专尺</th><th>A 长程</th><th>B 长程 (Arena)</th><th>C 长程</th><th>2.0 B 均值</th><th>全库 r(A,B)</th><th>2.0 r(A,B)</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';
}

const tabsHtml = RULERS.map((r, i) => '<button class="tab' + (i === 0 ? ' active' : '') + '" data-tab="' + r.id + '">' + r.tab + '</button>').join('') +
  '<button class="tab" data-tab="cmp">四人数同屏对照</button>';
const panelsHtml = RULERS.map((r, i) => renderRulerPanel(r, i === 0)).join('') + renderComparePanel();

const html = '<!doctype html><html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Epirus 考卷 A/B/C 趋势（含各人数专尺）</title>' +
'<style>body{margin:0;background:#0f1522;color:#dce6f5;font:13px system-ui,"Microsoft YaHei",sans-serif}main{max-width:1280px;margin:0 auto;padding:18px 20px 40px}@media(max-width:700px){main{padding:12px 10px 28px}}h1{font-size:20px;margin:0 0 6px}h2{font-size:15px;margin:0 0 8px;color:#e2e8f0}a{color:#9fc3ff;text-decoration:none}.sub{color:#9fb0cc;line-height:1.7;margin-bottom:10px}.tabs{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.tab{background:#182235;color:#cbd5e1;border:1px solid #33415c;border-radius:6px;padding:6px 12px;font-size:12.5px;cursor:pointer}.tab:hover{border-color:#60a5fa;color:#fff}.tab.active{background:#1e3a5f;border-color:#38bdf8;color:#fff;font-weight:600}.panel,.cmp-hz{display:none}.panel.active,.cmp-hz.active{display:block}.card{background:#131a29;border:1px solid #33415c;border-radius:8px;padding:10px 12px;margin:12px 0;overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:12px}th,td{border-bottom:1px solid #2a3446;padding:5px 8px;text-align:right}th:first-child,td:first-child{text-align:left}th{color:#9fb0cc;font-weight:500}.note{color:#9fb0cc;font-size:12px;line-height:1.6}</style></head><body><main>' +
'<h1>Epirus 考卷 A/B/C 趋势（含各人数专尺）</h1><div class="sub">LOWESS span=0.08（局部线性 + 2 次稳健迭代）· x = 点序（每点一枚，按 ts 排序）· 数据 data/build/coords-view.tsv（' + N + ' 枚）· <a href="index.html">← 返回冠军查看器</a></div>' +
'<div class="note">A = ' + aLabel + ' ‖ B = ' + bLabel + '（同源双程）‖ C = (A+B)/2。加权总尺沿用主图出厂权重（2P:15 / 3P:25 / 5P:45 / 8P:15）；可切 2P / 3P / 5P / 8P 专尺或同屏对照。H5 是冻结旧参考，不在此图。x 不按时间留空，训练空档不会被拉平。</div>' +
'<div class="tabs">' + tabsHtml + '</div>' +
panelsHtml +
renderCrossSeatTable() +
'<div class="note">单尺图中实线 = 短程（3 血），虚线 = 长程（5 血）；黄色竖虚线 = 2.0 时代起点（按 ts 排序首枚 2.0）；曲线 = LOWESS span 0.08，保留局部起伏但不画原始噪声。</div>' +
'<script>function setTab(id){var ok=false;document.querySelectorAll(".tab[data-tab]").forEach(function(b){var hit=b.getAttribute("data-tab")===id;b.classList.toggle("active",hit);if(hit)ok=true;});if(!ok)return;document.querySelectorAll(".panel").forEach(function(p){p.classList.toggle("active",p.getAttribute("data-tab")===id);});try{history.replaceState(null,"","#tab="+id);}catch(_){}}function setCmpHz(hz){document.querySelectorAll(".cmp-tab").forEach(function(b){b.classList.toggle("active",b.getAttribute("data-hz")===hz);});document.querySelectorAll(".cmp-hz").forEach(function(d){d.classList.toggle("active",d.getAttribute("data-hz")===hz);});}document.querySelectorAll(".tab[data-tab]").forEach(function(b){b.addEventListener("click",function(){setTab(b.getAttribute("data-tab"));});});document.querySelectorAll(".cmp-tab").forEach(function(b){b.addEventListener("click",function(){setCmpHz(b.getAttribute("data-hz"));});});var m=(location.hash||"").match(/tab=([a-z0-9]+)/);if(m)setTab(m[1]);</script>' +
'</main></body></html>';
const target = join(ROOT, 'champion-map', 'trends.html');
// Windows 下重建子进程覆盖旧页会撞文件句柄；同目录原子替换避开它。
const tmp = target + '.tmp-' + process.pid;
writeFileSync(tmp, html, 'utf8');
renameSync(tmp, target);
console.log('已写 champion-map/trends.html：' + (html.length / 1024).toFixed(1) + ' KB');
