/* final60 的判定表（12-05 夜班 · 只读）：每格 60 局重量赢家臂 vs 母本，把"跨线"与"超噪声"分开判。
 * 为什么必须这张表：20 局/格时单格 av 的 1σ ≈ 11pt ⇒ "40%→50%" 不足一个标准差（§七之二）。
 * 用法：node docs/research/evidence-2026-12-05-env-coverage/final.mjs
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const T = (f) => {
  const p = join(HERE, f);
  if (!existsSync(p)) return null;
  const L = readFileSync(p, 'utf8').trim().split('\n');
  const h = L[0].split('\t');
  return L.slice(1).map((s) => { const c = s.split('\t'); const o = {}; h.forEach((k, i) => (o[k] = c[i])); return o; });
};
const rows = T('final60.tsv');
const shp = T('final60-shapes.tsv');
if (!rows) { console.error('⛔ 缺 final60.tsv（先跑 game-availability --games=60）'); process.exit(2); }
const byId = {}; for (const r of rows) byId[r.pack] = r;
const SH = {}; const SET = {};
for (const r of shp || []) { SH[r.pack + '|' + r.shape + '|' + r.key] = Number(r.availPct); (SET[r.pack] = SET[r.pack] || new Set()).add(r.shape); }
const G = {}; for (const r of shp || []) { G[r.pack] = Number(r.gamesInShape) || G[r.pack]; }
const GAMES = Number(G[rows[0].pack] || 0) || Math.max(1, Math.round(Number(rows[0].games) / 11));
const homeOf = (id, k) => { const s = byId[id] && byId[id]['home_' + k]; if (!s) return { sh: '—', v: 0 }; const p = String(s).split(':'); return { sh: p.slice(0, p.length - 1).join(':'), v: Number(p[p.length - 1]) }; };
const seShape = (p) => Math.sqrt(Math.max(0, p * (1 - p)) / GAMES) * 100;
const seGlob = (p) => Math.sqrt(Math.max(0, p * (1 - p)) / Number(GAMES * 11)) * 100;

const PAIRS = [
  ['M2-TKTAC-TANK', 'TK-TAC-C16', 'tank'],
  ['P7-TAR9-TANK', 'TAR9W64-FIX', 'tank'],
  ['P8-TAH1-TANK', 'TA-H1-S600', 'tank'],
  ['D6-PGCN-CANHOME', 'PG-CN', 'cannon'],
  ['P6-PGCNCANNON', 'PGCNW64-FIRE-C1-PPO', 'cannon'],
  ['N1-PROTOECO3-NICHE', 'PROTW64-ECO3-PPO', 'proto'],
  ['N4-TF2RD-NICHE', 'TF2-RD', 'transfer'],
  ['P1-TFW64-RING', 'TFW64-COMBO-PPO', 'ring'],
];
console.log('# 每格 ' + GAMES + ' 局的重量（单格 1σ 在 p=0.5 处 ≈ ' + seShape(0.5).toFixed(1) + 'pt ‖ 全局 av 的 1σ ≈ ' + seGlob(0.1).toFixed(1) + 'pt）');
console.log('臂 ‖ 键 ‖ 全局 av（母本 → 臂，Δ vs 2σ） ‖ 家（母本 → 臂） ‖ 判定');
let sure = 0, noisy = 0, none = 0;
for (const [a, m, k] of PAIRS) {
  if (!byId[a] || !byId[m]) { console.log('   ' + a + ' ⇒ 缺行'); continue; }
  const gm = Number(byId[m]['av_' + k]), ga = Number(byId[a]['av_' + k]);
  const sig = 2 * Math.sqrt((gm * (100 - gm) + ga * (100 - ga)) / (GAMES * 11));
  const hm = homeOf(m, k), ha = homeOf(a, k);
  const crossed = ha.v >= 50;
  const verdict = crossed && (ga - gm) > sig ? '✔ 成家且超 2σ' : crossed ? '◐ 跨线但在全局 av 上不显著' : (ga - gm) > sig ? '◐ 全局显著涨、家未过 50%' : '✖ 未成家';
  if (verdict.startsWith('✔')) sure++; else if (verdict.startsWith('◐')) noisy++; else none++;
  console.log('   ' + a.padEnd(22) + k.padEnd(9) + '‖ ' + gm + '% → ' + ga + '%（2σ=' + sig.toFixed(1) + '） ‖ ' +
    hm.sh + ':' + hm.v + '% → ' + ha.sh + ':' + ha.v + '%（1σ≈' + seShape(ha.v / 100).toFixed(1) + '） ‖ ' + verdict);
}
console.log('\n   判定分布：✔ 成家且显著 ' + sure + ' ‖ ◐ 跨线/显著但不齐 ' + noisy + ' ‖ ✖ 未成 ' + none);
console.log('   （口径：家高用单格 ' + GAMES + ' 局，全局 av 用 ' + GAMES * 11 + ' 局；"成家"要两样都点才算）');
