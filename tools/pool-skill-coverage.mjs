#!/usr/bin/env node
/* pool-skill-coverage.mjs —— 全池(分带×技能)有效票总覆盖的只读汇总。
 * 口径唯一来源：tools/gap-lib.mjs（12-25 夜从证据目录提升进产线；证据目录留转发垫片） 的 probe/RULER/T1 T2 T4。
 * 目的：换池日志不能只报新件自身有效票；同时报整池 OK 项数与缺口，防止把已达标技能换没。
 * 用法：node tools/pool-skill-coverage.mjs [--rev=HEAD] [--base=HEAD] [--fail-on-drop] [--json]
 *   默认读工作树；给了 --base 先读旧版(需在 git)，再与当前(或 --rev)比较。
 *   --fail-on-drop：当前达标项少于 base 或缺口多于 base ⇒ exit2。
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { probe, RULER, T1, T2, T4 } from './gap-lib.mjs';
import { rejectUnknownFlags } from './audit-lib.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
rejectUnknownFlags(argv, ['rev', 'base', 'fail-on-drop', 'json'], 'pool-skill-coverage');
const arg = (k, d = '') => { const h = argv.find(a => a.startsWith('--' + k + '=')); return h ? h.slice(k.length + 3) : d; };
const has = k => argv.includes('--' + k);
const gs = (rev, rel) => execFileSync('git', ['show', rev + ':' + rel], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
function loadState(rev) {
  const rd = rel => rev ? gs(rev, rel) : readFileSync(join(ROOT, rel), 'utf8');
  const lines = rd('champion-map/data/page/pool-members.tsv').replace(/\r/g, '').trim().split('\n');
  const h = lines[0].split('\t'); const iid = h.indexOf('id'), it = h.indexOf('tier');
  if (iid < 0 || it < 0) { console.error('⛔ pool-members.tsv 缺 id/tier 列'); process.exit(2); }
  const rows = lines.slice(1).filter(Boolean).map(l => { const c = l.split('\t'); return { id: c[iid], tier: c[it] }; });
  const docs = {}; const missing = [];
  for (const r of rows) {
    const rel = 'champion-map/data/skill-report/' + r.id + '.json';
    try { const j = JSON.parse(rd(rel)); if (!j.stage1) throw Error('无stage1'); docs[r.id] = j.stage1; }
    catch (e) { missing.push(r.id + '(' + String(e.message || e).slice(0, 80) + ')'); }
  }
  if (missing.length) { console.error('⛔ 覆盖汇总缺 skill-report：' + missing.join(', ')); process.exit(2); }
  return { rows, docs };
}
const allKeys = new Set(); for (const r of [loadState(arg('rev', '') || null), loadState(arg('base', '') || null)].filter(Boolean)) for (const d of Object.values(r.docs)) for (const k of Object.keys(d.coverage || {})) allKeys.add(k);
const T3 = [...allKeys].filter(k => !T1.includes(k) && !T2.includes(k) && !T4.includes(k));
const TIERS = { T1, T2, T3, T4 }; const RATIO = { T1: 2 / 3, T2: 0.5, T3: 0.25 };
const need = (t, n) => t === 'T4' ? 1 : Math.max(1, Math.ceil(RATIO[t] * n));
function evalState(rev) {
  const label = rev || 'worktree'; const { rows, docs } = loadState(rev || null);
  /* 单位说明（2026-12-31 对齐显示，不改判据）：ok = 达标格数；miss = 未达标格数；short = 未达标格共欠的票数（旧字段，供 Δshort / --fail-on-drop 判据兼容保留） */
  const out = { rev: label, members: rows.length, tiers: {}, ok: 0, miss: 0, short: 0, shortfalls: [] };
  for (const band of ['hard', 'soft']) {
    const ids = rows.filter(r => r.tier === band).map(r => r.id); const n = ids.length; let ok = 0, miss = 0, short = 0; const shortItems = [];
    for (const t of ['T1', 'T2', 'T3', 'T4']) for (const k of TIERS[t]) {
      const R = RULER[k] || { kind: 'none' }, nn = need(t, n);
      let have = 0; for (const id of ids) { const p = probe(docs[id], k); if (R.kind === 'abs' ? p.pass === true : p.cov > 0) have++; }
      if (have >= nn) ok++; else { miss++; short += nn - have; shortItems.push(k + ' ' + have + '/' + nn); }
    }
    out.tiers[band] = { n, ok, miss, cells: ok + miss, short, shortfalls: shortItems }; out.ok += ok; out.miss += miss; out.short += short;
    for (const x of shortItems) out.shortfalls.push(band + ':' + x);
  }
  return out;
}
const cur = evalState(arg('rev', '') || null);
const base = arg('base', '') ? evalState(arg('base', '')) : null;
const d = (cur, base) => ({ ok: cur.ok - base.ok, miss: cur.miss - base.miss, short: cur.short - base.short });
const out = { current: cur, base }; if (base) out.delta = d(cur, base);
if (has('json')) console.log(JSON.stringify(out));
else {
  const fmtBand = (b) => b.ok + '/' + b.cells + ' 格达标、' + b.miss + ' 格未达标（欠 ' + b.short + ' 票）';
  console.log('覆盖汇总 [' + cur.rev + '] ' + cur.members + ' 枚：OK ' + cur.ok + ' 格 / 未达标 ' + cur.miss + ' 格（共欠 ' + cur.short + ' 票；hard ' + fmtBand(cur.tiers.hard) + '；soft ' + fmtBand(cur.tiers.soft) + '）');
  if (base) console.log('对比 base=' + base.rev + '：ΔOK ' + out.delta.ok + '，Δ未达标格 ' + out.delta.miss + '，Δshort(欠票) ' + out.delta.short);
  console.log('SHORT: ' + (cur.shortfalls.join(' | ') || '（无）'));
}
if (base && has('fail-on-drop') && (out.delta.ok < 0 || out.delta.short > 0)) {
  console.error('⛔ 池换件后全池覆盖退步：ΔOK=' + out.delta.ok + ' Δshort=' + out.delta.short + ' ⇒ 未达标技能补回后才许继续；若用户明确接受覆盖退步，须显式 --allow-coverage-drop 并留账。');
  process.exit(2);
}
process.exit(0);