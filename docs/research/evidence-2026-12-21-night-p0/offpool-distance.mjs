// 发臂前的"起点分母"探针：一枚**盘外件**离现池有多近？（15 秒，比训一臂 + 动池后重测阶梯便宜三个数量级）
// 尺 = 4N 行为签名 `sk_*`（30 维）的 Jensen–Shannon，距离实现复用 `tools/switch-lib.mjs` 的 jsDiv（单一实现，AGENTS §4）
// 用法：node docs/research/evidence-2026-12-21-night-p0/offpool-distance.mjs <id1> [<id2> …]
//   id 既可以是 `behavior-signatures.tsv` 里的盘外件，也可以是现役（用来复核表自身）
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { jsDiv } from '../../../tools/switch-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const rd = p => readFileSync(join(ROOT, p), 'utf8').replace(/\r/g, '').split('\n').filter(l => l.trim());

const sig = rd('champion-map/data/behavior-signatures.tsv');
const H = sig[0].split('\t');
const SK = H.map((c, i) => [c, i]).filter(([c]) => c.startsWith('sk_'));
const byId = new Map();
for (const l of sig.slice(1)) {
  const c = l.split('\t'); const v = {};
  for (const [k, i] of SK) v[k.slice(3)] = Number(c[i]) || 0;
  byId.set(c[0], { v, acts: Number(c[1]) || 0 });
}
const pool = rd('champion-map/data/page/pool-members.tsv').slice(1).map(l => l.split('\t')[0]);
const pv = pool.map(id => ({ id, s: byId.get(id) })).filter(x => x.s);
if (pv.length !== pool.length) console.log('⚠ 现役缺 4N 签名：' + pool.filter(id => !byId.get(id)).join(' ‖ '));

// 参照必须是**同一格**：拿"成对距离的中位"去比"某枚到池子的最近邻"是层级错配（成对距离恒大于每枚最近邻）。
//   ⇒ 参照 = 现役**每枚到其余现役的最近邻**分布（nnDist），候选也是这个量纲才可比。
const nnOf = (id, exclude) => {
  const c = byId.get(id); if (!c) return null;
  let best = null;
  for (const m of pv) {
    if (m.id === id || m.id === exclude) continue;
    const d = jsDiv(c.v, m.s.v);
    if (!best || d < best.d) best = { d, id: m.id };
  }
  return best;
};
const nnDist = pv.map(m => nnOf(m.id).d).sort((a, b) => a - b);
const q = (arr, p) => arr[Math.min(arr.length - 1, Math.floor(p * arr.length))];
console.log('参照（现役 ' + pv.length + ' 枚各自的"到其余现役最近邻"分布）：P10 ' + q(nnDist, 0.1).toFixed(4) +
  ' ‖ 中位 ' + q(nnDist, 0.5).toFixed(4) + ' ‖ P90 ' + q(nnDist, 0.9).toFixed(4));
console.log('入池近重复闸下限 = 0.02（低于它视作同一颗的副本）\n');

for (const id of process.argv.slice(2)) {
  const c = byId.get(id);
  if (!c) { console.log(id.padEnd(24) + '无 4N 签名行 ⇒ 这条尺读不出（不是"不近"，是"没量过"）'); continue; }
  const best = nnOf(id);
  const second = nnOf(id, best.id);
  const verdict = best.d < 0.02 ? '⛔ 低于近重复闸 ⇒ 开臂等于造姊妹件'
    : best.d > q(nnDist, 0.9) ? '高于现役最近邻分布的 P90 ⇒ 按这把尺它是池内最孤的，值得开臂/入池'
      : best.d > q(nnDist, 0.5) ? '介于中位与 P90 之间 ⇒ 比半数现役更孤，但谈不上外岛'
        : '低于现役中位 ⇒ 池边上有现成的近邻，开臂大概率只造姊妹件';
  console.log(id.padEnd(24) + 'acts=' + String(c.acts).padStart(7) + ' ‖ 离现池最近邻 ' + best.d.toFixed(4) + ' → ' + best.id +
    ' ‖ 次近 ' + (second ? second.d.toFixed(4) + ' → ' + second.id : '—') + ' ‖ ' + verdict);
}
