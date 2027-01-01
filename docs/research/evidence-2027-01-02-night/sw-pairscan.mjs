/* 换招率洼地 × 库外高sw现货 系统配对扫描（01-02夜 · 用户令"换招率相关探索"）
 * 复刻 pool-skill-coverage 的持票口径（abs→pass===true，其余→cov>0），
 * 对每个低sw池成员 R 找库外候选 A：A 覆盖 R 的全部"紧票"（带内 holders==need 且 R 在列），且 sw 明显更高。 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { probe, RULER, T1, T2, T4, loadPool } from '../tools/gap-lib.mjs';

const ROOT = process.cwd();
const { members } = loadPool(ROOT);
const inPool = new Set(members.map(m => m.id));
const dir = join(ROOT, 'champion-map/data/skill-report');

function loadStage1(idOrPath) {
  try {
    const p = idOrPath.endsWith('.json') ? idOrPath : join(dir, idOrPath + '.json');
    const j = JSON.parse(readFileSync(p, 'utf8'));
    return j.stage1 && typeof j.stage1.switchJs === 'number' ? j.stage1 : null;
  } catch { return null; }
}

// 池内读数
const docs = {};
for (const m of members) { const o = loadStage1(m.id); if (o) docs[m.id] = o; else console.log('⚠ 池内缺读数', m.id); }

// 全键集与 T3 推导（同产线口径）
const allKeys = new Set();
for (const o of Object.values(docs)) for (const k of Object.keys(o.coverage || {})) allKeys.add(k);
const T3 = [...allKeys].filter(k => !T1.includes(k) && !T2.includes(k) && !T4.includes(k));
const TIERS = { T1, T2, T3, T4 };
const RATIO = { T1: 2 / 3, T2: 0.5, T3: 0.25 };
const need = (t, n) => t === 'T4' ? 1 : Math.max(1, Math.ceil(RATIO[t] * n));
const holds = (o, k) => { if (!o) return false; const R = RULER[k] || { kind: 'none' }; const p = probe(o, k); return R.kind === 'abs' ? p.pass === true : (p.cov || 0) > 0; };

// 分带格账
const bands = {};
for (const band of ['hard', 'soft']) {
  const ids = members.filter(m => m.tier === band).map(m => m.id);
  const n = ids.length;
  const cells = {}; // k -> {tier, need, holders:[ids]}
  for (const t of ['T1', 'T2', 'T3', 'T4']) for (const k of TIERS[t]) {
    if (!allKeys.has(k) && !TIERS[t].includes(k)) continue;
    const holders = ids.filter(id => holds(docs[id], k));
    cells[k] = { tier: t, need: need(t, n), holders };
  }
  bands[band] = { ids, n, cells };
}

// 库外候选（含 scratch 现货）
const candPaths = [];
for (const f of readdirSync(dir)) if (f.endsWith('.json') && !inPool.has(f.replace('.json', ''))) candPaths.push(join(dir, f));
for (const sd of ['scratch/overnight-s1', 'scratch/overnight-s2', 'scratch/kimi-w7/fuse-report']) {
  const d2 = join(ROOT, sd);
  if (existsSync(d2)) for (const f of readdirSync(d2)) if (f.endsWith('.json')) {
    const id = f.replace('.json', '');
    if (!inPool.has(id) && !candPaths.some(p => p.replace(/\\/g, '/').endsWith('/' + id + '.json'))) candPaths.push(join(d2, f));
  }
}
const ALLCELLS = [...new Set(Object.keys(bands.hard.cells).concat(Object.keys(bands.soft.cells)))];
const cands = candPaths.map(p => { const o = loadStage1(p); return o ? { id: p.replace(/\\/g, '/').split('/').pop().replace('.json', ''), src: p.includes('champion-map') ? 'map' : 'scratch', sw: o.switchJs, voteSet: ALLCELLS.filter(k => holds(o, k)) } : null; }).filter(Boolean);

const LOWS = { hard: ['ECO-F15-P4'], soft: ['PU-LEW-CR17', 'EL24-50', 'V3-CMB15', 'M4U-55', 'ARM-BEAM-V4', 'MR-HL-R1'] };
function bandAvgSw(band, exclude, addSw) { const ids = bands[band].ids.filter(i => i !== exclude); let s = 0; for (const id of ids) s += docs[id].switchJs; return (s + addSw) / ids.length; }
const baseAvg = { hard: bandAvgSw('hard', null, 0), soft: bandAvgSw('soft', null, 0) };
const bandKeys = { hard: Object.keys(bands.hard.cells), soft: Object.keys(bands.soft.cells) };

for (const band of ['hard', 'soft']) {
  console.log('\n===== ' + band + ' 带（基线均值 sw=' + baseAvg[band].toFixed(4) + '，n=' + bands[band].n + '）=====');
  const curAvg = () => baseAvg[band];
  for (const R of LOWS[band]) {
    if (!docs[R]) { console.log(R, '无池内读数，跳过'); continue; }
    const tight = Object.entries(bands[band].cells).filter(([k, c]) => c.holders.includes(R) && c.holders.length <= c.need).map(([k, c]) => k + '(' + c.holders.length + '/' + c.need + ')');
    console.log('\n— ' + R + ' sw=' + docs[R].switchJs.toFixed(4) + ' 紧票/欠票负担: ' + (tight.length ? tight.join(' ') : '无（可自由摘）'));
    const need0 = Object.entries(bands[band].cells).filter(([k, c]) => c.holders.includes(R) && c.holders.length <= c.need).map(([k]) => k);
    const hits = cands.filter(A => A.sw >= docs[R].switchJs + 0.01 && need0.every(k => A.voteSet.includes(k)))
      .map(A => ({ ...A, newAvg: bandAvgSw(band, R, A.sw), dAvg: bandAvgSw(band, R, A.sw) - baseAvg[band] }))
      .sort((a, b) => b.sw - a.sw).slice(0, 8);
    if (!hits.length) { console.log('  库外无覆盖全部紧票且 sw+0.01 的现货'); continue; }
    for (const h of hits) console.log('  ' + h.id.padEnd(26), 'sw=' + h.sw.toFixed(4), '(' + h.src + ')', '带均值→' + h.newAvg.toFixed(4), '(' + (h.dAvg >= 0 ? '+' : '') + h.dAvg.toFixed(4) + ')', '票:', h.voteSet.join(','));
  }
}
