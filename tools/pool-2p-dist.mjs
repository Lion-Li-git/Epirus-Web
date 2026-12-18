#!/usr/bin/env node
/* pool-2p-dist.mjs —— 现役池在 2P 考卷**逐格**上的分布（med / p10），给 `gate2P` 当相对基准。
 *
 * 为什么需要它（12-19 用户点名"2P 按 b 做"后的复核结论）：绝对口径（每格 >50% 才算合格）会把
 *   一张相克表当成"人人必须无敌"——实扫现役 27 枚就有 4 枚不合格，而这与 12-09 的在册裁定
 *   （"2P 只比**不多出明显缺陷**"）相反。所以判据改成相对：**这一格池子普遍能做到多少**，
 *   候选掉到池内 P10 一个噪声带以下才算缺陷。分布必须由现测生成，不许抄旧数（换包/换规则都会搬动它）。
 *
 * 用法：node tools/pool-2p-dist.mjs [--games=80] [--out=champion-map/data/page/pool-2p-dist.tsv]
 *                                   [--exclude=<被替换那枚的 id>]   # 换代场景：分布按"去掉被替者"算
 * 口径：`--games` 必须 ≥ `GATE2P.minGames`（默认 80），否则剂量条款会让下游判 unjudged —— 这里直接拒。
 * 自证：每枚都必须真出 20 格读数；少一枚 ⇒ 响亮 exit 2（不许"少测几枚"当成跑完，同 §R8）。
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { P2_NAMES, GATE2P } from './p2-baselines.mjs';
import { rulesFingerprint } from './rules-fingerprint.mjs';

rejectUnknownFlags(process.argv.slice(2), ['games', 'out', 'exclude', 'pool'], 'pool-2p-dist');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const GAMES = Number(arg('games', 80));
const OUT = arg('out', 'champion-map/data/page/pool-2p-dist.tsv');
const POOL = arg('pool', 'champion-map/data/page/pool-members.tsv');
const EXCLUDE = arg('exclude', '');
if (!Number.isFinite(GAMES) || GAMES < GATE2P.minGames) {
  console.error('⛔ --games= 必须 ≥ ' + GATE2P.minGames + '（40 局下 0% 与 2.5% 同形，METHODOLOGY §158）'); process.exit(2);
}
if (!existsSync(POOL)) { console.error('⛔ 缺池名册 ' + POOL); process.exit(2); }
const ids = readFileSync(POOL, 'utf8').replace(/\r/g, '').split('\n').slice(1)
  .filter((l) => l.trim()).map((l) => l.split('\t')[0]).filter((id) => id && id !== EXCLUDE);
if (!ids.length) { console.error('⛔ 分布没有分母（池名册里一枚都没有' + (EXCLUDE ? '，且 --exclude 把它们全排了' : '') + '）'); process.exit(2); }

const reg = readFileSync('champion-map/data/registry.tsv', 'utf8').replace(/\r/g, '').split('\n');
const RH = reg[0].split('\t');
const iPath = RH.indexOf('path');
const P = new Map();
for (const r of reg.slice(1)) { const c = r.split('\t'); if (c[0]) P.set(c[0], c[iPath]); }

const perOf = {}; const bad = [];
for (const id of ids) {
  const p = P.get(id);
  if (!p || !existsSync(p)) { bad.push(id + '(包不在盘)'); continue; }
  const r = spawnSync(process.execPath, ['tools/promote-champion2p.mjs', '--pack=' + p, '--games=' + GAMES, '--json'],
    { encoding: 'utf8', timeout: 600000, maxBuffer: 1 << 24 });
  const ln = String(r.stdout || '').split('\n').find((x) => x.startsWith('@@JSON@@'));
  if (!ln) { bad.push(id + '(rc=' + r.status + ')'); continue; }
  const j = JSON.parse(ln.slice(8));
  const miss = P2_NAMES.filter((k) => typeof j.per[k] !== 'number');
  if (miss.length) { bad.push(id + '(缺 ' + miss.length + ' 格)'); continue; }
  perOf[id] = j.per;
  console.log('   ' + id.padEnd(21) + ' 平均 ' + (j.avg * 100).toFixed(2) + '% 最差 ' + (j.min * 100).toFixed(2) + '%');
}
if (bad.length) { console.error('⛔ ' + bad.length + ' 枚没出全读数 ⇒ 分布不落盘（少测当跑完是最坏的一种假绿）：' + bad.join(' ‖ ')); process.exit(2); }

const q = (arr, f) => { const a = arr.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(f * (a.length - 1)))]; };
const lines = ['cell\tmed\tp10\tmin\tmax\tn\tgames\tbuiltAt\trulesFingerprint'];
for (const k of P2_NAMES) {
  const vals = ids.map((id) => perOf[id][k]);
  lines.push([k, q(vals, 0.5).toFixed(4), q(vals, 0.1).toFixed(4), Math.min(...vals).toFixed(4), Math.max(...vals).toFixed(4),
    vals.length, GAMES, new Date().toISOString().slice(0, 10), rulesFingerprint()].join('\t'));
}
writeFileSync(OUT, lines.join('\n') + '\n', 'utf8');
console.log('✔ 写了 ' + OUT + '：' + P2_NAMES.length + ' 格 × ' + ids.length + ' 枚现役池（' + GAMES + ' 局/格' + (EXCLUDE ? ' ‖ 已排除 ' + EXCLUDE : '') + '）');
