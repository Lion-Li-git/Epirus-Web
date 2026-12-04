/* tools/p2-exam-matrix.mjs — 把 2P 考卷（20 脚本基准）扩到任意池包，产出矩阵
 * 用法: node tools/p2-exam-matrix.mjs [--games=40] [--limit=N] [--out=docs/research/evidence-2026-12-04-2p-exam]
 * 口径与 tools/promote-champion2p.mjs 完全同一条（correctedWinRate / 20 基准 / seed 20260207+i*977）。
 * 只读：不改 bundle、不改 index.html 缓存戳。
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { P2_NAMES } from './p2-baselines.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
rejectUnknownFlags(process.argv.slice(2), ['games', 'limit', 'out', 'quiet'], 'p2-exam-matrix');
const flag = (n, d) => { const h = process.argv.find((a) => a.indexOf('--' + n + '=') === 0); return h ? h.split('=')[1] : d; };
const GAMES = Math.max(1, Number(flag('games', 40)) || 40);
const LIMIT = Math.max(0, Number(flag('limit', 0)) || 0);
const OUT = resolve(ROOT, flag('out', 'docs/research/evidence-2026-12-04-2p-exam'));
const QUIET = process.argv.includes('--quiet');

const rowsRaw = readFileSync(join(ROOT, 'champion-map/data/page/pool-members.tsv'), 'utf8').replace(/\r/g, '').replace(/\n+$/, '').split('\n');
const head = rowsRaw[0].split('\t');
const col = Object.fromEntries(head.map((h, i) => [h, i]));
let rows = rowsRaw.slice(1).filter(Boolean).map((l) => { const c = l.split('\t'); return { id: c[col.id], tier: c[col.tier], path: c[col.path] }; });
if (LIMIT) rows = rows.slice(0, LIMIT);

function runOne(r) {
  const args = [join(ROOT, 'tools/promote-champion2p.mjs'), '--pack=' + r.path, '--games=' + GAMES, '--json'];
  const p = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (p.status !== 0) return { error: (p.stderr || p.stdout || '').trim().slice(-500), status: p.status };
  const line = String(p.stdout || '').split('\n').find((x) => x.indexOf('@@JSON@@') === 0);
  if (!line) return { error: 'no @@JSON@@ line' };
  try { return JSON.parse(line.slice('@@JSON@@'.length)); } catch (e) { return { error: 'json parse: ' + e.message }; }
}

mkdirSync(OUT, { recursive: true });
const out = [];
for (let i = 0; i < rows.length; i++) {
  const r = rows[i];
  const j = runOne(r);
  if (j.error) { console.error('✗ ' + r.id + ' ' + j.error); out.push({ ...r, error: j.error }); continue; }
  out.push({ ...r, ...j });
  if (!QUIET) console.log('[' + (i + 1) + '/' + rows.length + '] ' + r.id + ' ' + r.tier + ' avg=' + (j.avg * 100).toFixed(2) + ' min=' + (j.min * 100).toFixed(2) + ' gate=' + (j.gateOk ? 'OK' : 'FAIL'));
}

const ok = out.filter((x) => !x.error);
const tierStats = {};
for (const x of ok) {
  const t = (tierStats[x.tier] = tierStats[x.tier] || { n: 0, gate: 0, avgSum: 0, per: {} });
  t.n++; if (x.gateOk) t.gate++; t.avgSum += x.avg;
  for (const k of P2_NAMES) t.per[k] = (t.per[k] || 0) + (x.per[k] > 0.5 ? 1 : 0);
}
const tsvHead = ['id', 'tier', 'avg', 'min', 'gate_ok', 'pass_count'].concat(P2_NAMES).join('\t');
const tsv = [tsvHead];
for (const x of out) {
  if (x.error) { tsv.push([x.id, x.tier, 'ERR', 'ERR', 'ERR', 'ERR'].concat(P2_NAMES.map(() => 'ERR')).join('\t')); continue; }
  const pass = P2_NAMES.filter((k) => x.per[k] > 0.5).length;
  tsv.push([x.id, x.tier, x.avg.toFixed(4), x.min.toFixed(4), x.gateOk ? '1' : '0', String(pass)].concat(P2_NAMES.map((k) => x.per[k].toFixed(4))).join('\t'));
}
writeFileSync(join(OUT, 'matrix.tsv'), tsv.join('\n') + '\n');
writeFileSync(join(OUT, 'summary.json'), JSON.stringify({ generatedAt: new Date().toISOString(), games: GAMES, tierStats, packs: out }, null, 1));

const failCount = {};
for (const x of ok.filter((y) => y.tier === 'hard')) for (const k of P2_NAMES) if (x.per[k] <= 0.5) failCount[k] = (failCount[k] || 0) + 1;
const failRows = Object.entries(failCount).sort((a, b) => b[1] - a[1]);
console.log('\n== 汇总 ==');
for (const t of Object.keys(tierStats).sort()) { const s = tierStats[t]; console.log(t + ': n=' + s.n + ' gate=' + s.gate + '/' + s.n + ' avg=' + (s.avgSum / s.n * 100).toFixed(2) + '%'); }
if (failRows.length) console.log('hard 失败基准: ' + failRows.map((x) => x[0] + '=' + x[1]).join(' '));
console.log('落盘: ' + join(OUT, 'matrix.tsv') + ' / summary.json');
