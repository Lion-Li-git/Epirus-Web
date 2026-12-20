// 16 枚非池 V3 血统件的候选体检：它们各自能顶哪几票缺口 + 离现池多远
// 距离 = jsDiv（tools/switch-lib.mjs 单一实现）作用在 stage1.closure[k].uses（与 tools/pool-behavior-distance.mjs 同口径）
// 用法：node docs/research/evidence-2026-12-21-night-p0/cand-screen-report.mjs
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { jsDiv } from '../../../tools/switch-lib.mjs';
import { RULER, probe, loadPool } from './gap-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const DIR = join(import.meta.dirname, 'cand-screen');
const { docs, bands, members } = loadPool(ROOT);

// 池内"短票"名单（来自 gap-effect-table.txt 23:36 现读，按带各算）
const SHORT = {
  T2: ['ring', 'bigT', 'railgun', 'tank'],
  T3: ['mine', 'miniT', 'laserEye', 'taunt', 'cannon', 'holo', 'transfer', 'drain', 'firestorm'],
  T4: ['rod', 'purify', 'mirror'],
};
const shortKeys = [...SHORT.T2, ...SHORT.T3, ...SHORT.T4];

const poolVec = members.map(m => {
  const v = {};
  for (const [k, c] of Object.entries(docs[m.id].closure || {})) v[k] = (c && c.uses) || 0;
  return { id: m.id, tier: m.tier, v };
});

const rows = [];
for (const f of readdirSync(DIR).filter(x => x.endsWith('.json'))) {
  const j = JSON.parse(readFileSync(join(DIR, f), 'utf8'));
  const st = j.stage1;
  if (j.fixtureKey !== 'fx-pool1220v3e') { console.log('⚠ ' + j.id + ' 夹具 ' + j.fixtureKey + ' 非 v3e，跳过'); continue; }
  const got = [];
  for (const k of shortKeys) {
    const p = probe(st, k);
    if (!p.cov) continue;
    const R = RULER[k] || { kind: 'none' };
    got.push(k + (R.kind === 'abs' ? (p.pass ? '✓' : '×') : '·') + '(' + p.uses + '手)');
  }
  const v = {};
  for (const [k, c] of Object.entries(st.closure || {})) v[k] = (c && c.uses) || 0;
  let best = null;
  for (const pv of poolVec) {
    const d = jsDiv(v, pv.v);
    if (!best || d < best.d) best = { d, id: pv.id, tier: pv.tier };
  }
  rows.push({ id: j.id, tier: j.tier, unionN: st.unionN, win: st.winRate, got, nn: best });
}
rows.sort((a, b) => b.nn.d - a.nn.d);
console.log('候选 ' + rows.length + ' 枚（fx-pool1220v3e 同代次 · 与在册 20 枚同尺）');
console.log('列：✓=该键按次过门槛 ×=会用但不过 ·=该键无绝对尺 ‖ 最近邻 = 离现池的 JSD（越大越不重复）');
console.log(['id', '起点档', '并集', '胜率', '最近邻JSD', '最近邻是谁', '能顶的缺口票', '顶到的票数'].join('\t'));
for (const r of rows) {
  const n = r.got.filter(x => /[✓]/.test(x)).length;
  console.log([r.id, r.tier, r.unionN, r.win, r.nn.d.toFixed(4), r.nn.id + '(' + r.nn.tier + ')', r.got.join(' ') || '—', n + '/' + r.got.length].join('\t'));
}
