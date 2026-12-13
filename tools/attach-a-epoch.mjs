#!/usr/bin/env node
/* attach-a-epoch.mjs —— 把 A 轴 exam-4n-full 产物（multi+long）接进 readings / rulers / batches
 *
 * 用法：
 *   node tools/attach-a-epoch.mjs --epoch=1213 --dose=page [--dry]
 *   node tools/attach-a-epoch.mjs --epoch=1213 --dose=exam [--status=reference] [--dry]
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rejectUnknownFlags } from './audit-lib.mjs';

rejectUnknownFlags(process.argv.slice(2), ['epoch', 'dose', 'status', 'multi', 'long', 'note', 'dry'], 'attach-a-epoch');

const ROOT = resolve(fileURLToPath(import.meta.url), '..', '..');
const DATA = join(ROOT, 'champion-map/data');
const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(('--' + k + '=').length) : d; };
const DRY = process.argv.includes('--dry');
const EPOCH = String(arg('epoch', '1213'));
const DOSE = String(arg('dose', 'page'));
if (DOSE !== 'page' && DOSE !== 'exam') { console.error('⛔ --dose 只认 page/exam'); process.exit(2); }
const RU_STATUS = String(arg('status', DOSE === 'page' ? 'current' : 'reference'));
const RID = (DOSE === 'page' ? 'a-v2coop-page-' : 'a-v2coop-exam-') + EPOCH;
const BATCH = RID;
const F_MULTI = arg('multi', 'champion-map/exam4-a-' + DOSE + '-multi-' + EPOCH + '.tsv');
const F_LONG = arg('long', 'champion-map/exam4-a-' + DOSE + '-long-' + EPOCH + '.tsv');
const FILES = [['multi', F_MULTI], ['long', F_LONG]];

const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
const table = (p) => { const L = read(p); const h = L[0].split('\t'); const ix = {}; h.forEach((c, i) => ix[c] = i); return { h, ix, rows: L.slice(1).map((l) => l.split('\t')) }; };
const write = (p, h, rows) => { if (!DRY) writeFileSync(p, [h.join('\t')].concat(rows.map((r) => r.join('\t'))).join('\n') + '\n', 'utf8'); };

for (const [, fn] of FILES) {
  if (!existsSync(join(ROOT, fn))) { console.error('⛔ 缺输入表：' + join(ROOT, fn)); process.exit(2); }
}

const rdP = join(DATA, 'readings/current.tsv');
const rd = table(rdP);
const kept = rd.rows.filter((r) => r[rd.ix.ruler_id] !== RID);
const add = [];
for (const [horRaw, fn] of FILES) {
  const hor = horRaw === 'multi' ? 'short' : 'long';
  const t = table(join(ROOT, fn));
  for (const r of t.rows) {
    const id = r[t.ix.id];
    if (!id) continue;
    for (const c of [2, 3, 5, 8]) {
      const v = r[t.ix['x' + c]];
      if (v === '' || v === undefined) continue;
      add.push([id, RID, String(c), hor, v, r[t.ix['n' + c]], BATCH, '']);
    }
  }
}
write(rdP, rd.h, kept.concat(add));
console.log('readings +' + add.length + ' 行（旧 ' + rd.rows.length + ' → 新 ' + (kept.length + add.length) + '）');

const ruP = join(DATA, 'rulers.tsv');
const ru = table(ruP);
const rr = ru.rows.filter((r) => r[ru.ix.ruler_id] !== RID);
if (RU_STATUS === 'current') {
  for (const r of rr) if (r[ru.ix.axis] === 'A' && r[ru.ix.status] === 'current') r[ru.ix.status] = 'reference';
}
const NOTE = arg('note', EPOCH + ' 无外挂(bigt=0,drain=0) A轴重测（rounds=100，seed=77000，coop=v3，dose=' + DOSE + '）');
const label = DOSE === 'page' ? 'v2 脚本桌 + 配合剧本局（page dose · ' + EPOCH + ' 无外挂）' : 'v2 脚本桌 + 配合剧本局（exam dose ε=0 · ' + EPOCH + ' 无外挂）';
rr.push([RID, 'A', label, RU_STATUS, 'excess', 'v2-scripts(28席)+coop(5本剧本×40局/格,n≥3)', BATCH, '', NOTE]);
write(ruP, ru.h, rr);
console.log('rulers：' + RID + ' → ' + RU_STATUS);

const baP = join(DATA, 'batches.tsv');
const ba = table(baP);
const br = ba.rows.filter((r) => r[ba.ix.batch_id] !== BATCH);
br.push([BATCH, RID, 'A', 'v2-scripts', 'v2 脚本桌 28 席 + coop v3（' + DOSE + '）', EPOCH,
  F_MULTI + ' + ' + F_LONG, String(add.length / 8), new Date().toISOString().slice(0, 10), NOTE]);
write(baP, ba.h, br);
console.log('batches：' + BATCH + (DRY ? '（dry-run 未写盘）' : ' 就位'));
