#!/usr/bin/env node
/* 2.0 谱系生成物的只读一致性检查：不读权重、不重算家族、不写文件。
 * registry 是 2.0 血统真源；缺历史权重时仍可验证 page/lineage.tsv 没有忘记同步。 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rejectUnknownFlags } from '../tools/audit-lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
rejectUnknownFlags(process.argv.slice(2), ['registry', 'lineage', 'pool'], 'check-lineage');
const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(k.length + 3) : d; };
const REG = resolve(ROOT, arg('registry', 'champion-map/data/registry.tsv'));
const LIN = resolve(ROOT, arg('lineage', 'champion-map/data/page/lineage.tsv'));
if (!existsSync(REG) || !existsSync(LIN)) { console.error('⛔ 缺 registry 或 lineage 表'); process.exit(2); }
const read = (p) => {
  const L = readFileSync(p, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
  const h = L[0].split('\t');
  return L.slice(1).map((l) => { const c = l.split('\t'); return Object.fromEntries(h.map((k, i) => [k, c[i] ?? ''])); });
};
const reg = read(REG), lin = read(LIN), byId = new Map();
for (const r of lin) {
  if (byId.has(r.id)) { console.error('⛔ lineage 重复 id=' + r.id); process.exit(2); }
  byId.set(r.id, r);
}
const rows = reg.filter((r) => String(r.ver).startsWith('2.0'));
const errors = [];
for (const r of rows) {
  const l = byId.get(r.pack_id);
  if (!l) { errors.push(r.pack_id + ': lineage 缺行'); continue; }
  for (const [a, b] of [['fam', 'fam'], ['fam_label', 'famLabel'], ['parentOf', 'parentOf'], ['parentOf2', 'parentOf2'], ['parentOf3', 'parentOf3']]) {
    if (String(r[a] || '') !== String(l[b] || '')) errors.push(r.pack_id + ': ' + a + ' registry=' + (r[a] || '') + ' lineage=' + (l[b] || ''));
  }
  const rw = String(r.wid || ''), lw = String(l.wid || '');
  if (rw && lw && !(lw.startsWith(rw) || rw.startsWith(lw))) errors.push(r.pack_id + ': wid registry=' + rw + ' lineage=' + lw);
}
/* ② ts 钟域对账（12-18）：现役池每枚的 `lineage.ts` 必须**带时区**，且与包内 `META.ts` 同一瞬时（±2s）。
 *   病：`T8-HLSOUP-s7` 的 lineage 行写成 `2026-12-18T07:47:50`（毫秒+Z 被截走），`Date.parse` 把无 Z 的串当 +08 本地钟
 *   ⇒ 这枚融合粒在图上比自己的两个父各早 7h53m / 8h22m，"父在子后"。而 `lineage.mjs` 的 ORPH 守卫只核**有没有 ts**、
 *   页内自检只数边能不能画 ⇒ 这种截断一路绿。分母取现役池（`.bak` 全在盘且被跟踪，CI 干净克隆同样成立）；
 *   不去追那 901 行历史无 Z 旧值——同一个截断形状，但它们的父子序早已定型，平移等于重排历史（要排得单独裁一次）。 */
const POOL = resolve(ROOT, arg('pool', 'champion-map/data/page/pool-members.tsv'));
const ZONE = /Z$|[+-]\d{2}:?\d{2}$/;
let tsChecked = 0, tsTotal = 0;
if (!existsSync(POOL)) { console.error('⛔ 缺 ' + POOL + ' ⇒ ts 钟域这条判据没有分母（不是"没病"，是"没量"）'); process.exit(2); }
{
  const ids = readFileSync(POOL, 'utf8').replace(/\r/g, '').split('\n').slice(1).filter((l) => l.trim()).map((l) => l.split('\t')[0]);
  tsTotal = ids.length;
  const pathOf = new Map(reg.map((r) => [r.pack_id, r.path]));
  for (const id of ids) {
    const l = byId.get(id);
    const p = pathOf.get(id);
    if (!l) { errors.push(id + ': 现役池枚在 lineage 里没有行 ⇒ ts 钟域无从核'); continue; }
    if (!p) { errors.push(id + ': 现役池枚在 registry 里没有 path ⇒ ts 钟域无从核'); continue; }
    const abs = resolve(ROOT, p);
    if (!existsSync(abs)) { errors.push(id + ': 池成员 .bak 不在盘（' + p + '）⇒ ts 无从对账'); continue; }
    const mm = /EPIRUS_CHAMPION_3P_META\s*=\s*(\{[\s\S]*?\})\s*;\s*\n/.exec(readFileSync(abs, 'utf8'));
    if (!mm) { errors.push(id + ': 包内没有 EPIRUS_CHAMPION_3P_META ⇒ 无从对账 ts'); continue; }
    let mt = '';
    try { mt = String(JSON.parse(mm[1]).ts || ''); } catch (e) { errors.push(id + ': 包内 META 不是合法 JSON ⇒ ts 无从对账'); continue; }
    if (!mt || !ZONE.test(mt)) { errors.push(id + ': 包内 META.ts 自己就不带时区（' + (mt || '(空)') + '）⇒ 这把尺没有参照'); continue; }
    if (!ZONE.test(String(l.ts || ''))) { errors.push(id + ': lineage.ts 缺时区标记（' + (l.ts || '(空)') + '）⇒ 会被当本地钟读，图上比父早 8 小时'); continue; }
    const dd = Math.abs(Date.parse(l.ts) - Date.parse(mt));
    if (!(dd <= 2000)) { errors.push(id + ': lineage.ts 与包内 META.ts 差 ' + Math.round(dd / 1000) + 's（lineage=' + l.ts + ' meta=' + mt + '）'); continue; }
    tsChecked++;
  }
}
if (errors.length) {
  console.error('⛔ 2.0 lineage 与 registry 不一致 ' + errors.length + ' 条（前 12）：\n  ' + errors.slice(0, 12).join('\n  '));
  process.exit(1);
}
console.log('LINEAGE_CHECK_OK 2.0 rows=' + rows.length + ' ‖ 现役池 ts 钟域对账 ' + tsChecked + '/' + tsTotal + ' 枚与包内 META 同瞬时（只读，未重算家族）');
