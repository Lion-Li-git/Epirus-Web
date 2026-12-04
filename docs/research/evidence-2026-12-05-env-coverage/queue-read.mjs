#!/usr/bin/env node
/* queue-read.mjs —— 把「臂 vs 母本」的逐桌可得性差按预注册条款（PREREG-2026-12-05 ①②③④）打成一张对照表。
 * 用法：node docs/research/evidence-2026-12-05-env-coverage/queue-read.mjs \
 *         --key=ring --shapes=uqueue-shapes.tsv,mother60-shapes.tsv,mother60b-shapes.tsv \
 *         --packs=uqueue.tsv,mother60.tsv,mother60b.tsv \
 *         --pairs=U1-PROTOH2-RING-COND:PROTW64-H2-SOFT,U2-RINGPPO-RING-COND:R-RING-PPO-P2-w64
 * 目录默认本文件所在处；只读，不落盘。分母 = 该格局数（不是格数），与 FINDING §七之二 的量程一致。 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const m = new RegExp('--' + k + '=([^\\s]*)').exec(process.argv.slice(2).join(' ')); return m ? m[1] : d; };
const KEY = arg('key', '');
if (!KEY) { console.error('⛔ 要给 --key=<键名>'); process.exit(2); }
const SHAPES = arg('shapes', '').split(',').filter(Boolean);
const PACKS = arg('packs', '').split(',').filter(Boolean);
const PAIRS = arg('pairs', '').split(',').filter(Boolean).map((s) => s.split(':'));
/* --reward=<臂>=<桌形>,… 告诉本器「本次付奖的是哪一格」（桌形里带冒号，所以用 = 分而不是 :） */
const REWARD = {};
for (const it of arg('reward', '').split(',').filter(Boolean)) {
  const i = it.indexOf('=');
  if (i > 0) REWARD[it.slice(0, i)] = it.slice(i + 1);
}


function readTsv(name) {
  const f = name.includes('/') ? name : join(HERE, name);
  const lines = readFileSync(f, 'utf8').trim().split('\n');
  const head = lines[0].split('\t');
  return lines.slice(1).map((l) => { const c = l.split('\t'); const o = {}; head.forEach((k, i) => { o[k] = c[i]; }); return o; });
}
const shapeRows = [];
for (const s of SHAPES) shapeRows.push(...readTsv(s));
const packRows = [];
for (const p of PACKS) packRows.push(...readTsv(p));
const pack = (id) => packRows.find((r) => r.pack === id);
const av = (id, shape) => { const r = shapeRows.find((x) => x.pack === id && x.shape === shape && x.key === KEY); return r ? Number(r.availPct) : null; };
const allShapes = [...new Set(shapeRows.map((r) => r.shape))];
const SIG = 6.5; // 60 局/格 ⇒ 单格 1σ ≈ 6.5pt（§七之二 实测）

for (const [arm, mom] of PAIRS) {
  const a = pack(arm), m = pack(mom);
  if (!a || !m) { console.log('⛔ 缺行：arm=' + arm + '(' + (a ? 'ok' : '无') + ') mother=' + mom + '(' + (m ? 'ok' : '无') + ')'); continue; }
  const rows = allShapes.map((s) => { const x = av(mom, s), y = av(arm, s); return { s, x: x === null ? 0 : x, y: y === null ? 0 : y, d: (y === null ? 0 : y) - (x === null ? 0 : x) }; });
  const home = rows.reduce((p, r) => (r.y > p.y ? r : p), rows[0]);
  const dh = home.d;
  const off = rows.filter((r) => r.s !== home.s);
  const offMax = off.reduce((p, r) => (r.d > p.d ? r : p), off[0]);
  const gk = Number(a.gkMed) - Number(m.gkMed), t4 = 100 * (Number(a.top4Share) - Number(m.top4Share));
  const fw = 100 * (Number(a.firstWin) - Number(m.firstWin));
  console.log('\n### ' + arm + '  ←母本 ' + mom + '  （键 ' + KEY + '）');
  console.log('  格        ' + allShapes.map((s) => s.padStart(9)).join(''));
  console.log('  母本 av   ' + rows.map((r) => (r.x + '%').padStart(9)).join(''));
  console.log('  臂 av     ' + rows.map((r) => (r.y + '%').padStart(9)).join(''));
  console.log('  Δ         ' + rows.map((r) => ((r.d >= 0 ? '+' : '') + r.d + 'pt').padStart(9)).join(''));
  console.log('  ①家桌 ' + home.s + ' = ' + home.y + '%（线 ≥50%）' + (home.y >= 50 ? ' ✅' : ' ❌') +
    ' ‖ 比母本 ' + (dh >= 0 ? '+' : '') + dh + 'pt（线 ≥+' + (2 * SIG) + 'pt = 2σ）' + (dh >= 2 * SIG ? ' ✅' : ' ❌'));
  console.log('  ②非家桌最大涨幅 ' + offMax.s + ' ' + (offMax.d >= 0 ? '+' : '') + offMax.d + 'pt（线 ≤ 家涨幅一半 ' + (dh / 2).toFixed(1) + '）' + (offMax.d <= dh / 2 ? ' ✅' : ' ❌'));
  console.log('  ③每局宽度 ' + m.gkMed + '→' + a.gkMed + '（线 不降 >1）' + (gk >= -1 ? '✅' : '❌') +
    ' ‖ top4 占比 ' + (100 * m.top4Share).toFixed(0) + '%→' + (100 * a.top4Share).toFixed(0) + '%（线 升 ≤5pt）' + (t4 <= 5 ? '✅' : '❌'));
  console.log('  ④夺1 ' + (100 * m.firstWin).toFixed(1) + '%→' + (100 * a.firstWin).toFixed(1) + '%（线 退 ≤8pt）' + (fw >= -8 ? '✅' : '❌') +
    ' ‖ 全局 av ' + Number(m['av_' + KEY] || 0) + '%→' + Number(a['av_' + KEY] || 0) + '%' +
    ' ‖ 家 ' + (m['home_' + KEY] || '—') + '→' + (a['home_' + KEY] || '—') + ' ‖ nHome ' + m.nHome + '→' + a.nHome);
  const rw = REWARD[arm];
  if (rw) {
    const r = rows.find((x) => x.s === rw);
    const others = rows.filter((x) => x.s !== rw);
    const oMax = others.reduce((p, x) => (x.d > p.d ? x : p), others[0]);
    const oMean = others.reduce((s, x) => s + x.d, 0) / others.length;
    console.log('  ★受奖格（本次付奖的那一格）' + rw + ' ' + r.x + '%→' + r.y + '%（Δ' + (r.d >= 0 ? '+' : '') + r.d + 'pt）' +
      ' ‖ 非受奖格里涨幅最大 ' + oMax.s + ' ' + (oMax.d >= 0 ? '+' : '') + oMax.d + 'pt ‖ 非受奖格平均 ' + oMean.toFixed(1) + 'pt' +
      ' ⇒ 受奖格' + (r.d > oMax.d ? '是唯一最大涨幅（局部化）' : '不是最大涨幅（漏到别的桌）'));
  }
  const lost = rows.filter((r) => r.d <= -2 * SIG).map((r) => r.s + ' ' + r.x + '→' + r.y);
  if (lost.length) console.log('  ⚠ 反号格（≤−2σ）：' + lost.join(' ‖ '));
}
