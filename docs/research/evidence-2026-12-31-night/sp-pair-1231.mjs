#!/usr/bin/env node
/* W3-2 · 全池 SUPPORT_PRIOR=0（裸包）vs 2（页面档）配对审计。
 * 量具 = tools/eval-5p.mjs（其 --support= 旗标自带引擎回读自证，line 486）。
 * 每枚两档各跑一组，解析 stdout 的 1st/平局率/holo 计数；promote 侧 C 全息/局 由 --support 旗同步跑一份。
 * 用法：node docs/research/evidence-2026-12-31-night/sp-pair-1231.mjs [--only=id1,id2] [--jobs=3] [--games=24]
 * 产物：sp-pair-1231.json + 控制台表。 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const arg = (k, d) => process.argv.find(a => a.startsWith('--' + k + '='))?.slice(k.length + 3) ?? d;
const GAMES = Number(arg('games', 24));
const JOBS = Number(arg('jobs', 3));
const ONLY = arg('only', '') ? arg('only', '').split(',') : null;

const pool = readFileSync(join(ROOT, 'champion-map/data/page/pool-members.tsv'), 'utf8').replace(/\r/g, '').trim().split('\n').slice(1).map(l => l.split('\t'));
let ids = pool.map(r => ({ id: r[0], tier: r[3], path: r[2] }));
if (ONLY) ids = ids.filter(x => ONLY.includes(x.id));

const runOne = (p, support) => {
  const out = execFileSync('node', ['tools/eval-5p.mjs', String(GAMES), '5', '77000', p.path, '--support=' + support, '--quiet'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
  const grab = (re) => { const m = out.match(re); return m ? m[1] : null; };
  return {
    first: grab(/1st\s*=?\s*([\d.]+)%/) ?? grab(/first[^%]*?([\d.]+)%/),
    draw: grab(/平局率[^0-9]*([\d.]+)%/) ?? grab(/draw[^0-9]*([\d.]+)%/),
    holo: grab(/holo[^0-9]*([\d.]+)/),
    lines: out.trim().split('\n').slice(-3),
  };
};

const results = [];
let i = 0;
const workers = Array.from({ length: Math.min(JOBS, ids.length) }, () => tick());
function tick() {
  if (i >= ids.length) return;
  const p = ids[i++];
  try {
    const r = { id: p.id, tier: p.tier, p0: runOne(p, 0), p2: runOne(p, 2) };
    r.dDraw = Number(r.p2.draw ?? 0) - Number(r.p0.draw ?? 0);
    console.log(`${p.tier} ${p.id}: 1st ${r.p0.first}%→${r.p2.first}% ‖ 平局 ${r.p0.draw}%→${r.p2.draw}% ‖ holo ${r.p0.holo}→${r.p2.holo}`);
    results.push(r);
  } catch (e) {
    console.log(`${p.id}: 失败 ${(e.stderr || e.message).toString().slice(0, 120)}`);
    results.push({ id: p.id, tier: p.tier, error: String(e.message).slice(0, 200) });
  }
  return tick();
}
Promise.all(workers).then(() => {});
setTimeout(() => {
  while (results.length < ids.length) { /* 同步 workers 已在跑；等待 */ }
}, 50);
const iv = setInterval(() => {
  if (results.length >= ids.length) {
    clearInterval(iv);
    writeFileSync(join(import.meta.dirname, 'sp-pair-1231.json'), JSON.stringify(results, null, 1));
    const bad = results.filter(r => !r.error && Number(r.p2.holo ?? 0) > 2);
    console.log('\n== 汇总 ==  枚数', results.length, '‖ 页面档 holo/局>2 的枚数', bad.length, bad.map(b => b.id).join(','));
    process.exit(0);
  }
}, 2000);
