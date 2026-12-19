#!/usr/bin/env node
/* build-unified.mjs — 生成唯一页面表 data/unified.tsv。
 * 只读 data/source 下的原始/权威表和现有 unified.tsv（保留历史展示列），不读旧 display/feasibility/page 展示表。
 * 自动刷新：分数字段、Δε、features、投影、feasibility 短/长程结果、冠军池、promote 裁决、lineage 身份与元数据。
 * 用法：node champion-map/pipeline/build-unified.mjs [--data=champion-map/data] [--seed-display=...]
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(k.length + 3) : d; };
const DATA = resolve(arg('data', join(ROOT, 'champion-map/data')));
const SRC = DATA;
const UNI = join(DATA, 'unified.tsv');
const SEED = arg('seed-display', '');

function readTsv(p) {
  if (!existsSync(p)) return null;
  const L = readFileSync(p, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
  const head = L[0].split('\t');
  const rows = L.slice(1).filter(Boolean).map((l) => { const c = l.split('\t'); const o = {}; head.forEach((k, i) => { o[k] = c[i] === undefined ? '' : c[i]; }); return o; });
  return { head, rows, ix: Object.fromEntries(head.map((k, i) => [k, i])) };
}
function writeTsv(p, head, rows) {
  const out = [head.join('\t')].concat(rows.map((r) => head.map((k) => r[k] === undefined || r[k] === null ? '' : String(r[k])).join('\t'))).join('\n') + '\n';
  writeFileSync(p, out, 'utf8');
}
const EXTRA = ['fam','famLabel','metaSeed','wid','parent','parentOf','parentName','parentSrc','parentOf2','parentName2','parentSrc2','parentOf3','parentName3','parentSrc3','lin_ts','reg_ts','reg_status','promoteVerdict','promoteBlocks','poolTier','seatKill','poolInvited','poolPromoteVerdict','poolHistory','poolHistoryWid','g2','feasTag','feasFails','skeS','skeL','_fit','_metaRulerA','_metaRulerB','_metaALabel','_metaBLabel','_metaBatchId','_metaChampCsv','_metaChampDirty'];

const base = readTsv(UNI) || (SEED ? readTsv(resolve(ROOT, SEED)) : null);
if (!base) { console.error('⛔ 没有 ' + UNI + '；否则先给一次 --seed-display=champion-map/data/display.tsv'); process.exit(2); }
const head = base.head.slice();
for (const c of EXTRA) if (head.indexOf(c) < 0) head.push(c);
const baseById = new Map(base.rows.map((r) => [r.id, r]));
const reg = readTsv(join(SRC, 'registry.tsv'));
if (!reg) { console.error('⛔ 缺 ' + join(SRC, 'registry.tsv')); process.exit(2); }
const regById = new Map(reg.rows.map((r) => [r.pack_id, r]));
const lin = readTsv(join(SRC, 'lineage.tsv')) || readTsv(join(SRC, 'page/lineage.tsv'));
const linById = new Map((lin ? lin.rows : []).map((r) => [r.id, r]));
const feats = readTsv(join(SRC, 'features.tsv'));
const featById = new Map((feats ? feats.rows : []).map((r) => [r.pack_id, r]));
const projs = readTsv(join(SRC, 'projections.tsv'));
const projById = new Map((projs ? projs.rows : []).map((r) => [r.pack_id, r]));
const h5 = readTsv(join(SRC, 'readings/h5-frozen.tsv'));
const h5ById = new Map((h5 ? h5.rows : []).map((r) => [r.pack_id, r]));
const feas = readTsv(join(SRC, 'feasibility.tsv'));
const feasById = new Map((feas ? feas.rows : []).map((r) => [r.pack_id, r]));
const pool = readTsv(join(SRC, 'page/pool-members.tsv'));
const poolById = new Map((pool ? pool.rows : []).map((r) => [r.id, r]));
const hist = readTsv(join(SRC, 'page/pool-history.tsv'));
const histById = new Map((hist ? hist.rows : []).map((r) => [r.id, r]));
const histWids = new Set((hist ? hist.rows : []).map((r) => r.wid).filter(Boolean));
const prom = readTsv(join(SRC, 'page/promote.tsv'));
const promById = new Map((prom ? prom.rows : []).map((r) => [r.id, r]));
const rd = readTsv(join(SRC, 'readings/current.tsv'));
const ru = readTsv(join(SRC, 'rulers.tsv'));
const ba = readTsv(join(SRC, 'batches.tsv'));
const fit = readTsv(join(SRC, 'fit.tsv'));
if (!rd || !ru || !ba) { console.error('⛔ 缺 readings/current.tsv 或 rulers/batches.tsv'); process.exit(2); }
const cur = (ax) => ru.rows.find((r) => r.axis === ax && r.status === 'current');
const Arow = cur('A'), Brow = cur('B'), Crow = cur('C');
if (!Arow || !Brow || !Crow) { console.error('⛔ rulers 缺 current A/B/C'); process.exit(2); }
const A = Arow.ruler_id, B = Brow.ruler_id;
const browRow = ba.rows.find((r) => r.batch_id === Brow.batch_id);
const rawChamp = browRow ? String(browRow.champ || '').split('+').filter(Boolean) : [];
const champ = rawChamp.map((s) => s.replace(/x\d+$/, ''));
const champDirty = rawChamp.filter((s, i) => s !== champ[i]).join(',');
const fitLines = fit ? fit.head.join('\t') + '\n' + fit.rows.map((r) => fit.head.map((k) => r[k]).join('\t')).join('\n') : '';
const rmeta = {
  _fit: fitLines.replace(/\t/g, ' | ').replace(/\n/g, '~'),
  _metaRulerA: Arow.ruler_id, _metaRulerB: Brow.ruler_id, _metaALabel: Arow.label, _metaBLabel: Brow.label,
  _metaBatchId: Brow.batch_id, _metaChampCsv: champ.join(','), _metaChampDirty: champDirty
};
const val = new Map(), nval = new Map();
for (const r of rd.rows) if (r.pack_id && r.ruler_id) { const k = r.pack_id + '|' + r.ruler_id + '|' + r.cell + '|' + r.horizon; val.set(k, r.value); nval.set(k, r.n); }
const getv = (id, rid, cell, hor) => { const v = val.get(id + '|' + rid + '|' + cell + '|' + hor); return v === undefined || v === '' ? null : v; };
const getn = (id, rid, cell, hor) => { const v = nval.get(id + '|' + rid + '|' + cell + '|' + hor); return v === undefined ? '' : v; };
const CELLS = [2, 3, 5, 8], W4 = { 2: 0.15, 3: 0.25, 5: 0.45, 8: 0.15 };
const byNumDesc = (a, b) => Number((b.match(/(\d+)$/) || [0, 0])[1]) - Number((a.match(/(\d+)$/) || [0, 0])[1]);
const GA = ru.rows.map((r) => r.ruler_id).filter((id) => /^a-v2coop-exam-\d+$/.test(id)).sort(byNumDesc);
const GB = ru.rows.map((r) => r.ruler_id).filter((id) => /^b-arena-pl-\d+$/.test(id)).sort(byNumDesc);
function complete(id, rid, hor) { return CELLS.every((c) => getv(id, rid, c, hor) !== null); }
function deOf(id, hor) {
  const ar = GA.find((rid) => complete(id, rid, hor));
  const br = GB.find((rid) => complete(id, rid, hor));
  if (!ar || !br) return '';
  let acc = 0, sw = 0;
  for (const c of CELLS) {
    const ap = getv(id, A, c, hor), bp = getv(id, B, c, hor), ag = getv(id, ar, c, hor), bg = getv(id, br, c, hor);
    if (ap === null || bp === null || ag === null || bg === null) continue;
    acc += W4[c] * (((+ap + +bp) / 2) - ((+ag + +bg) / 2)); sw += W4[c];
  }
  return sw > 0 ? (acc / sw).toFixed(4) : '';
}
const FEAT_COLS = ['rounds','dmg','heavy','holo','drawRate','zeroRate','seatSpread','distinctKeys','charges','waste','noThreatStance','fieldAAtk','rwDmg','S','Geff'];
const PROJ_COLS = ['xt','yt','xt3','yt3','zt3','xt18','yt18','xt20','yt20','xt318','yt318','zt318','xt320','yt320','zt320'];
const H5_COLS = ['H5','Hp5','Hlong5','Hplong5','Flong5'];
const ids = reg.rows.map((r) => r.pack_id).filter(Boolean);
for (const r of base.rows) if (r.id && ids.indexOf(r.id) < 0) ids.push(r.id);
const rows = [];
for (const id of ids) {
  const r = Object.assign({}, baseById.get(id) || { id });
  for (const c of EXTRA) if (r[c] === undefined) r[c] = '';
  const rg = regById.get(id), lg = linById.get(id);
  if (rg) {
    r.id = id; r.path = rg.path || r.path || ''; r.ver = rg.ver || r.ver || '';
    if (!r.lineage) r.lineage = rg.lineage || '';
    r.reg_ts = rg.ts || ''; r.reg_status = rg.status || '';
    if (rg.nameSeed && !r.seed) r.seed = rg.nameSeed;
  }
  const lid = lg || {};
  r.fam = lid.fam || (rg && rg.fam) || r.fam || '';
  r.famLabel = lid.famLabel || (rg && rg.fam_label) || r.famLabel || '';
  r.metaSeed = lid.metaSeed || (rg && rg.metaSeed) || r.metaSeed || '';
  r.wid = lid.wid || (rg && rg.wid) || r.wid || '';
  r.parent = lid.parent || (rg && rg.parent) || r.parent || '';
  r.parentOf = lid.parentOf || (rg && rg.parentOf) || r.parentOf || '';
  r.parentName = lid.parentName || (rg && rg.parentName) || r.parentName || '';
  r.parentSrc = lid.parentSrc || (rg && rg.parentSrc) || r.parentSrc || '';
  r.parentOf2 = lid.parentOf2 || (rg && rg.parentOf2) || r.parentOf2 || '';
  r.parentName2 = lid.parentName2 || (rg && rg.parentName2) || r.parentName2 || '';
  r.parentSrc2 = lid.parentSrc2 || (rg && rg.parentSrc2) || r.parentSrc2 || '';
  r.parentOf3 = lid.parentOf3 || (rg && rg.parentOf3) || r.parentOf3 || '';
  r.parentName3 = lid.parentName3 || (rg && rg.parentName3) || r.parentName3 || '';
  r.parentSrc3 = lid.parentSrc3 || (rg && rg.parentSrc3) || r.parentSrc3 || '';
  r.lin_ts = lid.ts || '';
  const ft = featById.get(id); if (ft) for (const c of FEAT_COLS) if (ft[c] !== undefined) r[c] = ft[c];
  const pj = projById.get(id); if (pj) for (const c of PROJ_COLS) if (pj[c] !== undefined) r[c] = pj[c];
  const h5r = h5ById.get(id); if (h5r) for (const c of H5_COLS) if (h5r[c] !== undefined) r[c] = h5r[c];
  for (const hz of [{ suf: '', hor: 'short' }, { suf: 'L', hor: 'long' }]) {
    for (const c of CELLS) {
      const av = getv(id, A, c, hz.hor), bv = getv(id, B, c, hz.hor);
      if (av !== null) { r['P' + c + hz.suf] = av; r['n' + c + hz.suf] = getn(id, A, c, hz.hor); }
      if (bv !== null) { r['P' + c + 'R' + hz.suf] = bv; r['m' + c + 'R' + hz.suf] = getn(id, B, c, hz.hor); }
      if (av !== null && bv !== null) r['C' + c + 'R' + hz.suf] = String(((+av) + (+bv)) / 2);
    }
  }
  const _ds = deOf(id, 'short'), _dl = deOf(id, 'long');
  if (_ds !== '') r.De = _ds;
  if (_dl !== '') r.DeL = _dl;
  const fr = feasById.get(id);
  if (fr) { r.okLong = fr.okLong || ''; r.failsLong = fr.failsLong || ''; r.okShort = fr.okShort || ''; r.failsShort = fr.failsShort || ''; r.g2 = fr.g2 || ''; r.feasTag = fr.tag || ''; r.feasFails = fr.fails || ''; }
  const pr = poolById.get(id);
  r.poolTier = pr ? pr.tier || '' : ''; r.seatKill = pr ? pr.seatKill || '' : ''; r.poolInvited = pr ? pr.invited || '' : ''; r.poolPromoteVerdict = pr ? pr.promoteVerdict || '' : '';
  const hm = histById.get(id);
  r.poolHistory = (pr || hm || histWids.has(r.wid)) ? '1' : '';
  r.poolHistoryWid = histWids.has(r.wid) ? '1' : '';
  const pm = promById.get(id);
  r.promoteVerdict = pm ? pm.verdict || '' : ''; r.promoteBlocks = pm ? pm.blocks || '' : '';
  if (!r.skeS) r.skeS = r.MxSkE || ''; if (!r.skeL) r.skeL = r.MxSkE || '';
  Object.assign(r, rmeta);
  rows.push(r);
}
writeTsv(UNI, head, rows);
console.log('unified.tsv: ' + rows.length + ' 行 × ' + head.length + ' 列 ⇒ ' + UNI);
console.log('Δε 覆盖: short=' + rows.filter(r => r.De !== '').length + ' / ' + rows.length + ' ‖ long=' + rows.filter(r => r.DeL !== '').length);
console.log('当前尺: A=' + A + ' B=' + B + ' ‖ greedyA=' + GA.join(',') + ' ‖ greedyB=' + GB.join(','));
console.log('池成员: ' + rows.filter(r => r.poolTier).length + ' ‖ promote verdict: ' + rows.filter(r => r.promoteVerdict).length);
