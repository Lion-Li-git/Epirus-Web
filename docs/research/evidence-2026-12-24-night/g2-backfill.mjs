#!/usr/bin/env node
/* g2（长程广度）回填：5 枚池成员 unified.tsv.g2 空是"测了没写入"（见 FINDING-2026-12-24-night §六）。
 * 用与在册写路径同一把尺：feas.mjs --allLong=1 的 G 列（measure-point.mjs:411 同式），
 * 输入表 = coords-gen3-1105.tsv 模板 + 该枚 id/path 行（measure-point.mjs:280 同构）。
 * 回填目标：champion-map/data/unified.tsv 的 g2 列 + champion-map/data/feasibility.tsv 的 g2 列。
 * 用法：node docs/research/evidence-2026-12-24-night/g2-backfill.mjs [--dry] [--ids=a,b,...]
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { rejectUnknownFlags } from '../../../tools/audit-lib.mjs';
rejectUnknownFlags(process.argv.slice(2), ['dry', 'ids'], 'g2-backfill');
const DRY = process.argv.includes('--dry');
const ROOT = join(import.meta.dirname, '..', '..', '..');
const ST = join(import.meta.dirname, 'g2-backfill-st');
if (!existsSync(ST)) mkdirSync(ST, { recursive: true });

const DEFAULT_IDS = ['V3-DIV-LES-P2', 'V3-DIV-LEW-P1', 'V3-HL-P18HP-s7', 'V3-V2-COMBO5K-P2', 'V3-V2-ECO3-MIR-P3'];
const ids = (process.argv.find(a => a.startsWith('--ids=')) ? process.argv.find(a => a.startsWith('--ids=')).slice(6) : '').split(',').map(s => s.trim()).filter(Boolean);
const WANT = ids.length ? ids : DEFAULT_IDS;

/* 现役池 path */
const pool = readFileSync(join(ROOT, 'champion-map/data/page/pool-members.tsv'), 'utf8').replace(/\r/g, '').split('\n').filter(l => l.trim());
const pi = Object.fromEntries(pool[0].split('\t').map((c, i) => [c, i]));
const PATH = {}; for (const l of pool.slice(1)) PATH[l.split('\t')[pi.id]] = l.split('\t')[pi.path];
for (const id of WANT) if (!PATH[id]) { console.error('⛔ ' + id + ' 不在现役池表'); process.exit(2); }

/* feas 输入表：gen3 模板头 + 枚行 */
const tplRaw = readFileSync(join(ROOT, 'champion-map/archive/2026-11-11-legacy-data/coords-gen3-1105.tsv'), 'utf8').replace(/\r/g, '');
const tpl = tplRaw.trim().split('\n').map(l => l.split('\t'));
const th = tpl[0]; const tix = { id: th.indexOf('id'), path: th.indexOf('path') };

const rd = (p) => { const s = readFileSync(p, 'utf8').replace(/\r/g, '').trim().split('\n'); const h = s[0].split('\t'); return { h, rows: s.slice(1).map(l => l.split('\t')) }; };
const WR = [];
for (const id of WANT) {
  const fIn = join(ST, id + '-feas-input.tsv');
  const row = new Array(th.length).fill('');
  row[tix.id] = id; row[tix.path] = PATH[id];
  writeFileSync(fIn, [th, ...tpl.slice(1), row].map(r => r.join('\t')).join('\n') + '\n');
  const out = join(ST, id + '-feas-long.tsv');
  execFileSync('node', [join(ROOT, 'champion-map/feas.mjs'), '--table=' + fIn, '--ids=' + id, '--out=' + out, '--allLong=1'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
  const t = rd(out);
  const rr = t.rows.find(r => r[t.h.indexOf('id')] === id);
  if (!rr) { console.error('⛔ ' + id + '：feas 产物没有该行'); process.exit(2); }
  const G = rr[t.h.indexOf('G')];
  if (G === '' || G === undefined || !Number.isFinite(Number(G))) { console.error('⛔ ' + id + '：G 列非数值「' + G + '」'); process.exit(2); }
  console.log(id, 'G(long)=', G, '‖ ok=', rr[t.h.indexOf('ok')], 'legsMode=', rr[t.h.indexOf('legsMode')]);
  WR.push({ id, G, okLong: rr[t.h.indexOf('ok')], failsLong: rr[t.h.indexOf('fails')] });
}

/* unified.tsv 回填 */
const uniP = join(ROOT, 'champion-map/data/unified.tsv');
{
  const t = rd(uniP); const gi = t.h.indexOf('g2'), ii = t.h.indexOf('id');
  if (gi < 0) { console.error('⛔ unified.tsv 无 g2 列'); process.exit(2); }
  let n = 0;
  for (const r of t.rows) {
    const w = WR.find(x => x.id === r[ii]);
    if (w && (r[gi] === '' || r[gi] === undefined)) {
      if (r[gi] !== '') { console.error('⛔ ' + w.id + ' 已有 g2=' + r[gi] + '，拒绝覆盖'); process.exit(2); }
      r[gi] = w.G; n++;
    }
  }
  console.log((DRY ? '--dry ' : '') + 'unified.tsv g2 回填 ' + n + '/' + WR.length + ' 行');
  if (!DRY && n) writeFileSync(uniP, [t.h.join('\t'), ...t.rows.map(r => r.join('\t')), ''].join('\n'));
}
/* feasibility.tsv 回填（g2 + 顺带把 failsLong 对齐现值，只动这 5 行、只填空） */
const feaP = join(ROOT, 'champion-map/data/feasibility.tsv');
{
  const t = rd(feaP); const gi = t.h.indexOf('g2'), ii = t.h.indexOf('pack_id');
  let n = 0;
  for (const r of t.rows) {
    const w = WR.find(x => x.id === r[ii]);
    if (w && (r[gi] === '' || r[gi] === undefined)) { r[gi] = w.G; n++; }
  }
  console.log((DRY ? '--dry ' : '') + 'feasibility.tsv g2 回填 ' + n + ' 行');
  if (!DRY && n) writeFileSync(feaP, [t.h.join('\t'), ...t.rows.map(r => r.join('\t')), ''].join('\n'));
}
console.log(DRY ? '（--dry：未写表）' : '回填完成 ⇒ 下一步 node champion-map/rebuild-map.mjs 重烘页面数据');
