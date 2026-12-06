/* night-r-arena-exposure.mjs — 现役池成员在 Arena-B 条件表里的暴露量（缺记录 / 陈旧记录）
 * 只读。判据：`arenaB-conditions-1118*.tsv` 的 at 列与 14:03 规则对齐时刻比（v2.2.13 是当天唯一一次规则侧改动）。
 * 用法：node night-r-arena-exposure.mjs [--parity=2026-12-06T14:03:00+08:00]
 */
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const flag = (n, d) => { const h = process.argv.find((a) => a.startsWith('--' + n + '=')); return h ? h.split('=').slice(1).join('=') : d; };
const PARITY = Date.parse(flag('parity', '2026-12-06T14:03:00+08:00'));
if (Number.isNaN(PARITY)) { console.error('⛔ --parity 解析不了'); process.exit(2); }

const mf = readFileSync(join(ROOT, 'champion-map/data/page/pool-members.tsv'), 'utf8').replace(/\r/g, '').split('\n').filter((l) => l.trim());
const col = Object.fromEntries(mf[0].split('\t').map((h, i) => [h, i]));
const members = mf.slice(1).map((l) => l.split('\t')[col.id]);
console.log('现役成员 ' + members.length + ' 枚 ‖ 对齐时刻 ' + new Date(PARITY).toISOString());

for (const f of ['arenaB-conditions-1118.tsv', 'arenaB-conditions-1118-page.tsv', 'exam4n-arena-1118.tsv']) {
  let L;
  try { L = readFileSync(join(ROOT, 'champion-map/data', f), 'utf8').replace(/\r/g, '').split('\n').filter((x) => x.trim()); }
  catch (e) { console.log('\n' + f + '：读不到（' + e.code + '）'); continue; }
  const h = L[0].split('\t');
  const iAt = h.indexOf('at'), iId = h.indexOf('id'), iPack = h.indexOf('pack'), i0 = 0;
  const idc = iPack >= 0 ? iPack : (iId >= 0 ? iId : i0);
  console.log('\n' + f + '：列 ' + h.length + ' ‖ 身份列=' + h[idc] + ' ‖ at 列=' + (iAt >= 0 ? h[iAt] : '（无）'));
  if (iAt < 0) console.log('  ⇒ 这张表没有 at 列，逐枚新旧无从判定，只能整表重跑');
  const per = new Map();
  /* 身份列存的是路径（`docs/artifacts/<id>.bak`），不是池 id ⇒ 取基名去掉 .bak/.js 再连，否则 26 枚一枚都对不上 */
  const key = (v) => String(v || '').replace(/^.*[\\/]/, '').replace(/\.(bak|js|json)$/i, '');
  for (const l of L.slice(1)) {
    const c = l.split('\t');
    const id = key(c[idc]); if (!id) continue;
    const ms = iAt >= 0 ? Date.parse(c[iAt]) : NaN;
    const prev = per.get(id);
    if (!prev || (!Number.isNaN(ms) && (Number.isNaN(prev.ms) || ms > prev.ms))) per.set(id, { ms, raw: c[iAt] });
  }
  let hit = 0, miss = [], pre = [], post = [], unparsed = [];
  for (const id of members) {
    const r = per.get(id);
    if (!r) { miss.push(id); continue; }
    hit++;
    if (Number.isNaN(r.ms)) unparsed.push(id);
    else if (r.ms < PARITY) pre.push(id + '（' + r.raw + '）');
    else post.push(id + '（' + r.raw + '）');
  }
  console.log('  在册有记录 ' + hit + ' ‖ 无记录 ' + miss.length + ' ‖ 记录在对齐前 ' + pre.length + ' ‖ 之后 ' + post.length + ' ‖ 时间解析不了 ' + unparsed.length);
  if (miss.length) console.log('  缺记录的成员：' + miss.join(' '));
  if (post.length) console.log('  对齐后的记录：' + post.join(' '));
}
