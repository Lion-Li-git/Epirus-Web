// 第二波候选的决策表：可训性 + 体检阻断 + 2P 相对入池闸 + Stage-1 有效票（一把尺看完）
// 用法：node docs/research/evidence-2026-12-21-night-p0/screen-report2.mjs <id> [...]
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { gate2P, loadPool2P } from '../../../tools/p2-baselines.mjs';
import { RULER, probe } from './gap-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const EV = import.meta.dirname;
const KEYS = ['mine', 'miniT', 'ring', 'bigT', 'railgun', 'tank', 'laserEye', 'taunt', 'cannon', 'holo', 'rod', 'purify', 'dualGun', 'mirror', 'transfer', 'drain', 'proto', 'snipe', 'sword'];
const pt = readFileSync(join(ROOT, 'champion-map/data/page/promote.tsv'), 'utf8').replace(/\r/g, '').split('\n').filter(l => l.trim());
const ph = Object.fromEntries(pt[0].split('\t').map((c, i) => [c, i]));
const PROM = new Map(pt.slice(1).map(l => { const c = l.split('\t'); return [c[ph.id], { verdict: c[ph.verdict], blocks: c[ph.blocks] || '' }]; }));

console.log('候选\t可训\t体检阻断\t2P 闸\tunion\t有效票\t会用\t关键键（✓/×/· + 手数）');
for (const id of process.argv.slice(2)) {
  const rp = join(ROOT, 'champion-map/data/skill-report', id + '.json');
  const jp = join(EV, '2p140-' + id + '.json');
  const dry = join(ROOT, 'docs/artifacts/e1221-out/dry-' + id + '.txt');
  const st = existsSync(rp) ? JSON.parse(readFileSync(rp, 'utf8')).stage1 : null;
  /* 可训性读 train-<id>.txt（selftest3 原件）；没跑过就标"没量过"，不猜 */
  const tf = join(EV, 'train-' + id + '.txt');
  const scr = existsSync(tf) ? readFileSync(tf, 'utf8') : '';
  const train = scr.includes('selftest3 全绿') ? '✔' : (scr.includes('selftest3') ? '✘ 不可训' : '没量过');
  const dryTxt = existsSync(dry) ? readFileSync(dry, 'utf8') : '';
  /* 体检判决读 promscan 落进 promote.tsv 的那一行（单一真源），不在日志里数"阻断"字样——
     * 日志里满是"只记录不阻断"，数出来的是噪声不是判据。 */
  const blocked = PROM.has(id) ? (PROM.get(id).verdict + (PROM.get(id).blocks && PROM.get(id).blocks !== '—' ? '：' + PROM.get(id).blocks.slice(0, 40) : '')) : '没进册';
  let g = '没量过';
  if (existsSync(jp)) {
    const txt = readFileSync(jp, 'utf8');
    const m = txt.match(/@@JSON@@(\{.*\})/s);
    if (m) {
      const j = JSON.parse(m[1]);
      const pool = loadPool2P(join(ROOT, 'champion-map/data/page/pool-2p-dist.tsv'));
      const r = gate2P(j.per, j.games, pool);
      g = r.verdict + (r.why ? '（' + r.why.slice(0, 70) + '）' : '');
    }
  }
  let eff = 0, use = 0, cells = [];
  if (st) {
    for (const k of KEYS) {
      const p = probe(st, k);
      if (!p.cov) continue;
      use++;
      if (p.pass === true) eff++;
      const R = RULER[k];
      cells.push(k + (R.kind === 'abs' ? (p.pass ? '✓' : '×') : '·') + '/' + p.uses);
    }
  }
  console.log([id, train, dryTxt ? String(blocked) : '没跑', g, st ? st.unionN : '—', eff, use, cells.join(' ')].join('\t'));
}
