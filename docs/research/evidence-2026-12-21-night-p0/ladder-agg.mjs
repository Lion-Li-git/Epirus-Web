// 把 ladder-batch.sh 的逐 seed 读数聚合成 diff-ladder-claims 的 modes 表（mean ± SE，跨 seed）
// 口径：d = 人类替身夺冠率(to) − 夺冠率(from)；判"分得开" = |d| ≥ 2·SE，SE = 逐 seed 配对差的标准差(ddof=1)/√n
// 用法：node docs/research/evidence-2026-12-21-night-p0/ladder-agg.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const EV = join(import.meta.dirname, process.env.LADDER_DIR || 'ladder-batch');
const NAME = { 'lv:sparring': '简单', 'lv:regular': '普通', 'lv:hard': '困难' };
const GROUPS = ['pool-2p', 'pool-5-multi', 'pool-5-long', 'pool-6-multi', 'pool-6-long',
  'pool-7-multi', 'pool-7-long', 'pool-8-multi', 'pool-8-long', 'single-multi', 'single-long'];
const KEYMODE = { 'pool-2p': 'pool:2p', 'pool-5-multi': 'pool:multi', 'pool-5-long': 'pool:long',
  'pool-6-multi': 'pool6:multi', 'pool-6-long': 'pool6:long', 'pool-7-multi': 'pool7:multi',
  'pool-7-long': 'pool7:long', 'pool-8-multi': 'pool8:multi', 'pool-8-long': 'pool8:long',
  'single-multi': 'single:multi', 'single-long': 'single:long' };

function wins(txt) {
  const out = {};
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^ {2}(.+?)\s+替身夺冠\s+([\d.]+)%/);
    if (!m) continue;
    const label = m[1];
    for (const id in NAME) if (label.startsWith(NAME[id])) out[id] = Number(m[2]);
  }
  return out;
}
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const sd = a => { if (a.length < 2) return NaN; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };

console.log('组\t档对\t逐 seed 配对差 d 的均值 ± SE\tσ=|d|/SE\t判\t逐 seed 值');
for (const g of GROUPS) {
  const dir = join(EV, g);
  if (!existsSync(dir)) { console.log(g + '\t(没跑)'); continue; }
  const files = readdirSync(dir).filter(f => /^s\d+\.txt$/.test(f)).sort();
  const rows = [];
  for (const f of files) {
    const w = wins(readFileSync(join(dir, f), 'utf8'));
    if (w['lv:regular'] == null || w['lv:sparring'] == null || w['lv:hard'] == null) continue;
    rows.push([w['lv:sparring'] - w['lv:regular'], w['lv:regular'] - w['lv:hard']]);
  }
  if (!rows.length) { console.log(g + '\t(没有可解析的逐 seed 文件)'); continue; }
  const n = rows.length;
  for (const [i, pair] of [['lv:regular', 'lv:sparring'], ['lv:hard', 'lv:regular']].entries()) {
    const d = rows.map(r => r[i]);
    const m = mean(d), s = sd(d), se = n > 1 ? s / Math.sqrt(n) : 0;
    const sep = Math.abs(m) >= 2 * se && !(m === 0 && se === 0);
    console.log([KEYMODE[g], pair[0] + '→' + pair[1],
      (m >= 0 ? '+' : '') + m.toFixed(2) + ' ±' + se.toFixed(2),
      se > 0 ? (Math.abs(m) / se).toFixed(1) : '—',
      sep ? '分得开' : '判并列/翻序',
      'n=' + n + ' [' + d.map(x => x.toFixed(1)).join(' ') + ']'].join('\t'));
  }
}
