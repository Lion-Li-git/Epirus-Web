#!/usr/bin/env node
/* home-delta.mjs —— 在**同一量程**（默认 60 局/格）下算「臂换掉母本之后，池级『有家的桌』怎么变」。
 * 用法：node docs/research/evidence-2026-12-05-env-coverage/home-delta.mjs \
 *         --pairs=P7:TAR9W64-FIX,U2:R-RING-PPO-P2-w64 --pool=pool60.tsv \
 *         --more=uqueue.tsv,vqueue.tsv,tqueue.tsv,final60.tsv,mother60.tsv,mother60b.tsv
 * 家的定义（与 FINDING §一 一致）：非核心键在某桌 availPct ≥ 50；核心键 = ji/gun/snipe/reflect/bagua/guard/sword。
 * 只读，不落盘。 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const m = new RegExp('--' + k + '=([^\\s]*)').exec(process.argv.slice(2).join(' ')); return m ? m[1] : d; };
const CORE = new Set(['ji', 'gun', 'snipe', 'reflect', 'bagua', 'guard', 'sword']);
const LINE = Number(arg('line', 50));

function readTsv(name) {
  const f = name.includes('/') ? name : join(HERE, name);
  const L = readFileSync(f, 'utf8').trim().split('\n');
  const h = L[0].split('\t');
  return L.slice(1).map((l) => { const c = l.split('\t'); const o = {}; h.forEach((k, i) => { o[k] = c[i]; }); return o; });
}
const idx = new Map();
for (const f of [arg('pool', 'pool60.tsv'), ...arg('more', '').split(',').filter(Boolean)]) {
  for (const r of readTsv(f)) if (!idx.has(r.pack)) idx.set(r.pack, r);
}
const homes = (r) => {
  const out = new Map();
  for (const k of Object.keys(r)) {
    if (!k.startsWith('home_') || !r[k]) continue;
    const key = k.slice(5);
    if (CORE.has(key)) continue;
    const p = String(r[k]).split(':');
    const pct = Number(p[p.length - 1]);
    const shape = p.slice(0, p.length - 1).join(':');
    if (pct >= LINE) out.set(key + '@' + shape, pct);
  }
  return out;
};
let add = 0, del = 0;
const rowsOut = [];
for (const pr of arg('pairs', '').split(',').filter(Boolean)) {
  const [aName, mName] = pr.split(':');
  const A = idx.get(aName), M = idx.get(mName);
  if (!A || !M) { rowsOut.push('⛔ 缺读数：' + aName + '=' + (A ? '有' : '无') + ' ' + mName + '=' + (M ? '有' : '无')); continue; }
  const ha = homes(A), hm = homes(M);
  const gained = [...ha.keys()].filter((k) => !hm.has(k));
  const lost = [...hm.keys()].filter((k) => !ha.has(k));
  /* "同一键换了桌"记一次转移，不算净增 */
  const moved = gained.filter((g) => lost.some((l) => l.split('@')[0] === g.split('@')[0]));
  add += gained.length; del += lost.length;
  rowsOut.push(A.tier === M.tier || A.tier === '?' ? '  ' + aName : '  ' + aName,
    '    新增 ' + gained.length + (gained.length ? '：' + gained.map((k) => k + ' ' + ha.get(k) + '%').join(' ‖ ') : '') +
    ' ‖ 丢掉 ' + lost.length + (lost.length ? '：' + lost.map((k) => k + ' ' + hm.get(k) + '%').join(' ‖ ') : '') +
    (moved.length ? ' ‖ 其中换桌同键 ' + moved.length + '（' + moved.join(',') + '）' : ''));
}
console.log(rowsOut.join('\n'));
console.log('合计（' + arg('pairs', '').split(',').filter(Boolean).length + ' 对）：新增家 ' + add + ' ‖ 丢掉家 ' + del + ' ‖ 净 ' + (add - del));
const poolHomes = [...idx.values()].filter((r) => r.tier === 'hard' || r.tier === 'soft').reduce((s, r) => s + homes(r).size, 0);
console.log('池基线（pool60 的 ' + [...idx.values()].filter((r) => r.tier === 'hard' || r.tier === 'soft').length + ' 枚在册）：' + poolHomes + ' 个家');
