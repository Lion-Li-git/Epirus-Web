/* night-g-seat-impact.mjs — 量化"canonical 人席行是规则对齐前写的"这件事有多疼
 * 只读：读 scratch/seat-rerun/*.dry（E 组复测行）+ 两张 canonical 表 + 池表，不改任何在册文件。
 * 用法：node docs/research/evidence-2026-12-05-nightprep/night-g-seat-impact.mjs
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SRC = join(ROOT, 'scratch/seat-rerun');
const CELLIX = [5, 6, 7, 8, 9, 10, 11];
const maxOf = (r) => Math.max(...CELLIX.map((i) => Number(r[i])));

const fresh = {};
for (const fn of readdirSync(SRC).filter((x) => x.endsWith('.dry'))) {
  for (const line of readFileSync(join(SRC, fn), 'utf8').replace(/\r/g, '').split('\n')) {
    const m = line.match(/^\s*\(dry\)\s+(.+)$/);
    if (!m) continue;
    const c = m[1].split('\t');
    (fresh[c[0]] = fresh[c[0]] || {})[c[2] + '/' + c[4]] = c;
  }
}
const old = {};
for (const s of ['90210', '90211']) {
  for (const l of readFileSync(join(ROOT, 'champion-map/pool-seat-' + s + '.tsv'), 'utf8').replace(/\r/g, '').split('\n').filter((x) => x.trim()).slice(1)) {
    const c = l.split('\t');
    (old[c[0]] = old[c[0]] || {})[c[2] + '/' + c[4]] = c;
  }
}
const pool = readFileSync(join(ROOT, 'champion-map/data/page/pool-members.tsv'), 'utf8').split(/\r?\n/).filter((l) => l.trim()).slice(1).map((r) => r.split('\t'));
const tierOf = {}, killOf = {};
for (const p of pool) { tierOf[p[0]] = p[3]; killOf[p[0]] = p[6]; }

const ids = Object.keys(fresh).filter((i) => tierOf[i]);
const perPack = ids.map((i) => ({ id: i, tier: tierOf[i], rec: Number(killOf[i]), omax: Math.max(...Object.values(old[i] || {}).map(maxOf)), fmax: Math.max(...Object.values(fresh[i]).map(maxOf)) }));

const worse = perPack.filter((p) => p.fmax - p.omax >= 5);
const better = perPack.filter((p) => p.omax - p.fmax >= 5);
console.log('复测在册枚 ' + ids.length + ' ‖ 最大格上升 ≥5pt 的 ' + worse.length + ' 枚 ‖ 下降 ≥5pt 的 ' + better.length + ' 枚');
console.log('\n上升最多的（前 12）：');
for (const p of worse.sort((a, b) => (b.fmax - b.omax) - (a.fmax - a.omax)).slice(0, 12)) {
  console.log('  ' + p.id.padEnd(22) + p.tier.padEnd(5) + ' 表里 ' + p.omax.toFixed(1) + ' ⇒ 复测 ' + p.fmax.toFixed(1) + '（+' + (p.fmax - p.omax).toFixed(1) + 'pt） ‖ 池表记 seatKill=' + p.rec);
}

/* 带内对照：新读数下"参照系"长什么样，以及 A1b 放进来会不会被带内 20pt 判死 */
const byBand = {};
for (const p of perPack) (byBand[p.tier] = byBand[p.tier] || []).push(p);
const a1b = fresh['V2-CAN-COMBO-PPO'] ? Math.max(...Object.values(fresh['V2-CAN-COMBO-PPO']).map(maxOf)) : null;
console.log('\n带内最大格分布（**复测口径**）：');
for (const t of Object.keys(byBand)) {
  const v = byBand[t].map((p) => p.fmax).sort((a, b) => a - b);
  console.log('  ' + t.padEnd(5) + v.length + ' 枚 ‖ 最小 ' + v[0].toFixed(1) + ' ‖ 中位 ' + v[Math.floor(v.length / 2)].toFixed(1) + ' ‖ P90 ' + v[Math.floor(v.length * 0.9)].toFixed(1) + ' ‖ 最坏 ' + v[v.length - 1].toFixed(1) + (a1b != null && t === 'soft' ? ' ‖ ⇒ A1b=' + a1b.toFixed(1) : ''));
}
if (a1b != null) {
  const soft = (byBand.soft || []).map((p) => p.fmax).sort((a, b) => a - b);
  const killed = soft.filter((m) => a1b - m >= 20);
  console.log('\nA1b 放进 soft 带（复测参照系）：带内比它低 ≥20pt 的枚数 = ' + killed.length + '（=seatKill 格数口径的粗算，正式判定走 check-canonical-seat）');
  const softOld = (byBand.soft || []).map((p) => p.omax).sort((a, b) => a - b);
  console.log('同一格用**旧表参照系**算：带内中位 ' + softOld[Math.floor(softOld.length / 2)].toFixed(1) + ' vs 复测中位 ' + soft[Math.floor(soft.length / 2)].toFixed(1) + ' ⇒ 参照系本身也被 14:03 那次规则改动挪了');
}
