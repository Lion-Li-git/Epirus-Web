/* 收紧版：只看**现形状**（params=19,681）且在盘的件，列它们到现役 27 枚的 87 维最小距离。
 *   用法：node scratch/far-shape-inventory.mjs [扫描前 N 名=400] [输出前 M 名=25] */
import { readFileSync, existsSync } from 'node:fs';
import { packArr } from '../champion-map/pack-id.mjs';

const SCAN = Number(process.argv[2] || 400), SHOW = Number(process.argv[3] || 25);
const sig = readFileSync('champion-map/data/behavior-signatures.tsv', 'utf8').replace(/\r/g, '').trim().split('\n');
const h = sig[0].split('\t');
const numCols = h.map((c, i) => ({ c, i })).filter(x => x.c !== 'pack_id' && x.c !== 'acts');
const pm = readFileSync('champion-map/data/page/pool-members.tsv', 'utf8').replace(/\r/g, '').trim().split('\n');
const ph = pm[0].split('\t');
const poolIds = new Set(pm.slice(1).map(l => l.split('\t')[ph.indexOf('id')]));
const rows = new Map();
for (const l of sig.slice(1)) {
  const c = l.split('\t'); if (!c[0]) continue;
  rows.set(c[0], numCols.map(x => Number(c[x.i])));
}
const dist = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { if (!isFinite(a[i]) || !isFinite(b[i])) continue; const d = a[i] - b[i]; s += d * d; } return Math.sqrt(s); };
const poolVecs = [...poolIds].map(id => rows.get(id)).filter(Boolean);

const scored = [];
for (const [id, v] of rows) {
  if (poolIds.has(id)) continue;
  let mn = Infinity; for (const p of poolVecs) { const d = dist(v, p); if (d < mn) mn = d; }
  if (isFinite(mn)) scored.push({ id, mn });
}
scored.sort((a, b) => b.mn - a.mn);

let poolMin = Infinity;
for (let i = 0; i < poolVecs.length; i++) for (let j = i + 1; j < poolVecs.length; j++) { const d = dist(poolVecs[i], poolVecs[j]); if (d < poolMin) poolMin = d; }

const hits = [];
let onDisk = 0, oldShape = 0, missing = 0;
for (const s of scored.slice(0, SCAN)) {
  const f = 'docs/artifacts/' + s.id + '.bak';
  if (!existsSync(f)) { missing++; continue; }
  onDisk++;
  let n = 0; try { n = packArr(readFileSync(f, 'utf8')).length; } catch (e) { n = -1; }
  if (n === 19681) hits.push({ id: s.id, mn: s.mn }); else oldShape++;
  if (hits.length >= SHOW * 3) break;
}
console.log('扫描前 ' + Math.min(SCAN, scored.length) + ' 名（共 ' + scored.length + ' 枚非在册有签名件）');
console.log('不在盘 ' + missing + ' ‖ 在盘但旧形状 ' + oldShape + ' ‖ **在盘且现形状（19,681）' + hits.length + ' 枚**');
console.log('参照：现役 27 枚之间最小 87 维距离 = ' + poolMin.toFixed(3));
console.log('\n现形状件里离池最远的前 ' + SHOW + ' 枚：');
for (const x of hits.slice(0, SHOW)) console.log('   ' + x.id.padEnd(30) + ' 到池最小距离=' + x.mn.toFixed(3));
