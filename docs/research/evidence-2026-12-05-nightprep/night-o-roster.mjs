/* night-o-roster.mjs — 在册池的 (tier, hid2, 目标键明细, 闭环) 一览表，用来挑下一枚"原地升级顶谁"
 *
 * 只读、不落盘。口径全部复用在册实现，不开第二份：
 *   名单/tier  ← champion-map/data/page/pool-members.tsv（与 coverage-whatif.mjs 同一张表）
 *   键格数/闭环 ← champion-map/data/skill-report/<id>.json 的 stage1.coverage / stage1.closure（同上）
 *   hid2        ← training/proto2/arch2.mjs 的 readPack2().dims.hid2（与血统核验同一把尺）
 * 用法：node night-o-roster.mjs [--keys=cannon,proto,...]  默认 §155 十键
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPack2 } from '../../../training/proto2/arch2.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const flag = (n, d) => { const h = process.argv.find((a) => a.startsWith('--' + n + '=')); return h ? h.split('=').slice(1).join('=') : d; };
const KEYS = flag('keys', 'cannon,proto,miniT,mine,transfer,taunt,laserEye,firestorm,armor,tank').split(',');

const mf = readFileSync(join(ROOT, 'champion-map/data/page/pool-members.tsv'), 'utf8').replace(/\r/g, '').split('\n');
const col = Object.fromEntries(mf[0].split('\t').map((h, i) => [h, i]));
if (col.id === undefined || col.tier === undefined || col.path === undefined) { console.error('⛔ pool-members.tsv 少了 id/tier/path 列'); process.exit(2); }
const pool = mf.slice(1).filter((l) => l.trim()).map((l) => { const c = l.split('\t'); return { id: c[col.id], tier: c[col.tier], path: c[col.path] }; });
console.log('在册 ' + pool.length + ' 枚（' + pool.filter((p) => p.tier === 'hard').length + ' hard / ' + pool.filter((p) => p.tier === 'soft').length + ' soft）');

const rows = [];
const noReport = [];
for (const p of pool) {
  const rp = join(ROOT, 'champion-map/data/skill-report/' + p.id + '.json');
  if (!existsSync(rp)) { noReport.push(p.id); continue; }
  const j = JSON.parse(readFileSync(rp, 'utf8'));
  if (!j.stage1 || !j.stage1.coverage) { console.error('⛔ ' + p.id + ' 的报告里没有 stage1.coverage ⇒ 口径变了，不许当 0 用'); process.exit(2); }
  const cov = j.stage1.coverage;
  const hit = KEYS.filter((k) => (Number(cov[k]) || 0) > 0);
  let hid2 = '?';
  const bp = join(ROOT, p.path);
  if (existsSync(bp)) { try { hid2 = readPack2(bp).dims.hid2; } catch (e) { hid2 = 'ERR'; console.error('⛔ ' + p.id + ' 读不到 hid2：' + e.message); } } else { noReport.push(p.id + '(无 .bak)'); }
  rows.push({ id: p.id, tier: p.tier, hid2, n: hit.length, win: j.stage1.winRate ?? '?', keys: hit.map((k) => k + ':' + cov[k]).join(' '), cl: j.stage1.closure || {} });
}
if (noReport.length) console.log('⚠ 报告/产物对不上 ' + noReport.length + '：' + noReport.join(' '));

const tierOf = (t) => rows.filter((r) => r.tier === t).sort((a, b) => a.n - b.n || a.id.localeCompare(b.id));
for (const t of ['hard', 'soft']) {
  console.log('\n== ' + t + ' 带（按目标键数升序，前段=顶替性价比高的候选）==');
  for (const r of tierOf(t)) {
    /* ⚠ 12-07 修：`closure.<key>` 是**对象**（`{uses,paid,rate,readable}`），第一版写成 `Number(r.cl[k])` ⇒ 恒为 NaN ⇒
     *   这一列永远空，而"没印东西"看着像"这些包都没有闭环票"——尺子把漏判说成了事实。判线见 §155.2 与 `tools/audit-lib.mjs:630`。 */
    const okCl = (k, min) => { const v = r.cl[k]; return !!v && v.readable === true && Number(v.rate) >= min; };
    const cl = ['charge', 'firestorm'].filter((k) => okCl(k, k === 'charge' ? 0.5 : 0.75)).map((k) => k === 'charge' ? '珠' : '天火').join('');
    console.log('  h' + String(r.hid2).padEnd(3) + ' ' + String(r.n).padStart(2) + '键 ' + r.id.padEnd(24) + ' win ' + String(r.win).padEnd(6) + (cl ? ' 闭环:' + cl : '') + '  ' + r.keys);
  }
}
const cnt = {};
for (const r of rows) for (const k of KEYS) if (r.keys.includes(k + ':')) cnt[k] = (cnt[k] || 0) + 1;
console.log('\n覆盖计数：' + KEYS.map((k) => k + ' ' + (cnt[k] || 0)).join(' ‖ '));
/* 闭环票总数也在这里给出来：§155.2 那句「珠 N ‖ 天火 M」以前是另一处手算的，两处不同径就会各说各话。 */
const okCl2 = (r, k, min) => { const v = r.cl[k]; return !!v && v.readable === true && Number(v.rate) >= min; };
const bead = rows.filter((r) => okCl2(r, 'charge', 0.5)), fsd = rows.filter((r) => okCl2(r, 'firestorm', 0.75));
const unread = rows.filter((r) => !r.cl.charge || r.cl.charge.readable !== true).length;
console.log('闭环票：珠 ' + bead.length + ' 枚（' + bead.map((r) => r.id).join(' ') + '）‖ 天火 ' + fsd.length + ' 枚（' +
  fsd.map((r) => r.id).join(' ') + '）');
console.log('  ⚠ 另有 ' + unread + ' 枚的 `closure.charge` 不可读（分母太小）⇒ 记 0 票而不是"没测"；promote 探针的密度口径是另一把尺，见 §155.2');
console.log('h24 成员：' + rows.filter((r) => String(r.hid2) === '24').map((r) => r.id + '(' + r.tier + ' ' + r.n + '键)').join(' '));
