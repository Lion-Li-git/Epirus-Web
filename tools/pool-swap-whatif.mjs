#!/usr/bin/env node
/* pool-swap-whatif.mjs —— 换池**前置预演**（12-25 夜 · PLAN-2026-12-24 §五.3 接线）
 * 用与 ⑦b 同一把尺（tools/gap-lib.mjs 的 probe/RULER/分带门槛）在**写池表之前**预测：
 *   ① 哪些带×键会发生 OK↔short 翻转（ΔOK 只数翻转，票数挪动不算）；
 *   ② 每键带间有效票分布（|hard−soft| ≥4 的偏斜键给出本次动作的 Δ——用户 12-24 口径三，只报不拦）；
 *   ③ 独票依赖：被摘件若是某键唯一有效载体，点名。
 * ΔOK<0 ⇒ exit 3（--allow-drop 时降为警告）。候选读数 = pool-skill-report --candidate 的 stage1 JSON。
 * 用法：node tools/pool-swap-whatif.mjs --retire=ID[,ID] --add=ID:<jsonPath>:tier[,…] [--pool=<tsv>] [--allow-drop]
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { probe, RULER, T1, T2, T4, loadPool } from './gap-lib.mjs';
import { rejectUnknownFlags } from './audit-lib.mjs';
const ROOT = join(import.meta.dirname, '..');
const argv = process.argv.slice(2);
rejectUnknownFlags(argv, ['retire', 'add', 'pool', 'allow-drop'], 'pool-swap-whatif');
const arg = (k, d = '') => { const h = argv.find(a => a.startsWith('--' + k + '=')); return h ? h.slice(k.length + 3) : d; };

const { members, docs } = loadPool(ROOT, arg('pool', 'champion-map/data/page/pool-members.tsv'));
const RETIRE = arg('retire').split(',').map(s => s.trim()).filter(Boolean);
const ADDS = arg('add').split(',').map(s => s.trim()).filter(Boolean).map(spec => {
  const m2 = /^([^:]+):(.+):(hard|soft)$/.exec(spec); if (!m2) { console.error('⛔ --add 项格式 ID:<路径>:hard|soft（收到 ' + spec + '）'); process.exit(2); } const [, id, path, tier] = m2;
  const j = JSON.parse(readFileSync(/^[a-zA-Z]:[\\/]|^[\\/]/.test(path) ? path : join(ROOT, path), 'utf8'));
  return { id: j.id || id, tier: tier || 'soft', st: j.stage1 };
});
for (const r of RETIRE) if (!members.some(m => m.id === r)) { console.error('⛔ 要摘的 ' + r + ' 不在池表'); process.exit(2); }

const keys = new Set();
for (const id in docs) { Object.keys(docs[id].coverage || {}).forEach(k => keys.add(k)); Object.keys(docs[id].perCast || {}).forEach(k => keys.add(k)); }
for (const a of ADDS) { Object.keys(a.st.coverage || {}).forEach(k => keys.add(k)); Object.keys(a.st.perCast || {}).forEach(k => keys.add(k)); }
const allKeys = [...keys].sort();
const T3 = allKeys.filter(k => !T1.includes(k) && !T2.includes(k) && !T4.includes(k));
const GRADE = [[T1, 2 / 3, 'T1'], [T2, 1 / 2, 'T2'], [T3, 1 / 4, 'T3'], [T4, 0, 'T4']];
const gradeOf = k => GRADE.find(([ks]) => ks.includes(k));
const okOrCover = (t, kind) => kind === 'abs' ? t.eff >= t.need : t.use >= t.need;

function bandTally(band) {
  const out = {};
  for (const [ks, ratio, g] of GRADE) {
    /* §155 口径与 pool-skill-coverage.mjs 对齐：T4 固定需 1（不再 ceil(n/10)=2） */
    const need = g === 'T4' ? 1 : Math.max(1, Math.ceil(ratio * band.length));
    for (const k of ks) {
      if (!allKeys.includes(k)) continue;
      const ps = band.map(m => probe(m.st, k));
      const users = ps.filter(x => x.cov > 0);
      out[k] = { g, need, use: users.length, eff: users.filter(x => x.pass === true).length };
    }
  }
  return out;
}
function mkRoster(exclude, addList) {
  const rows = members.filter(m => !exclude.includes(m.id)).map(m => ({ id: m.id, tier: m.tier, st: docs[m.id] }));
  return rows.concat(addList);
}
const cur = mkRoster([], []), nxt = mkRoster(RETIRE, ADDS);
const bands = { hard: ['hard', 'soft'], soft: null };
let deltaOK = 0;
const lines = [];
for (const band of ['hard', 'soft']) {
  const A = bandTally(cur.filter(r => r.tier === band)), B = bandTally(nxt.filter(r => r.tier === band));
  for (const k of Object.keys(A)) {
    const kind = (RULER[k] || {}).kind || 'none';
    const was = okOrCover(A[k], kind), now = okOrCover(B[k], kind);
    if (was && !now) { deltaOK--; lines.push(`⛔ ${band}:${k} 由 OK 翻 short（${kind === 'abs' ? '有效' : '覆盖'} ${kind === 'abs' ? A[k].eff : A[k].use}→${kind === 'abs' ? B[k].eff : B[k].use}/需${B[k].need}）`); }
    if (!was && now) { deltaOK++; lines.push(`✅ ${band}:${k} 由 short 转 OK（${kind === 'abs' ? B[k].eff : B[k].use}/${B[k].need}）`); }
    else if (A[k].eff !== B[k].eff || A[k].use !== B[k].use) lines.push(`   ${band}:${k} 票动 ${A[k].use}→${B[k].use}用/${A[k].eff}→${B[k].eff}效（需${B[k].need}，${kind === 'none' ? '仅记录' : '主尺'}）`);
  }
}
/* 偏斜列：现名册里 |hard−soft| 有效票差 ≥4 的键点名 */
const curH = bandTally(cur.filter(r => r.tier === 'hard')), curS = bandTally(cur.filter(r => r.tier === 'soft'));
const skewHits = Object.keys(curH).filter(k => Math.abs(curH[k].eff - (curS[k] ? curS[k].eff : 0)) >= 4)
  .map(k => k + '(hard' + curH[k].eff + ':soft' + (curS[k] ? curS[k].eff : 0) + ')');

/* 独票依赖点名 */
for (const r of RETIRE) {
  const mb = members.find(m => m.id === r); if (!mb) continue;
  const bandMembers = cur.filter(x => x.tier === mb.tier);
  for (const k of allKeys) {
    const p = probe(docs[r], k); if (p.pass !== true) continue;
    const others = bandMembers.filter(x => x.id !== r).map(x => probe(x.st, k)).filter(x => x.pass === true).length;
    if (others === 0) lines.push(`⚠ 摘 ${r} 灭带内唯一有效票 ${mb.tier}:${k}`);
  }
}
console.log(`[whatif] 现名册 ${cur.length}（hard ${cur.filter(r => r.tier === 'hard').length}/soft ${cur.length - cur.filter(r => r.tier === 'hard').length}） ⇒ 新名册 ${nxt.length}（hard ${nxt.filter(r => r.tier === 'hard').length}/soft ${nxt.length - nxt.filter(r => r.tier === 'hard').length}）`);
for (const l of lines) console.log(l);
console.log(`ΔOK(翻转) = ${deltaOK >= 0 ? '+' : ''}${deltaOK}`);
if (skewHits.length) console.log('在册偏斜键(|hard−soft|效票≥4)：' + skewHits.join(' '));
if (deltaOK < 0 && !argv.includes('--allow-drop')) { console.error('⛔ 预测 ΔOK<0 ⇒ 本动作会破 ⑦b；拒进写表段。'); process.exit(3); }
process.exit(0);
