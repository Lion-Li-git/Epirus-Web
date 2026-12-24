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
import { spawn } from 'node:child_process';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { P2_NAMES, GATE2P } from './p2-baselines.mjs';
import { rulesFingerprint } from './rules-fingerprint.mjs';
import { poolSeatSignature } from '../champion-map/seat-rule.mjs';
import { widOf } from '../champion-map/pack-id.mjs';

rejectUnknownFlags(process.argv.slice(2), ['games', 'out', 'exclude', 'pool', 'jobs', 'cache', 'incremental', 'full'], 'pool-2p-dist');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const has = (k) => process.argv.includes('--' + k);
const GAMES = Number(arg('games', 80));
const JOBS = Number(arg('jobs', 1));
const OUT = arg('out', 'champion-map/data/page/pool-2p-dist.tsv');
const CACHE = arg('cache', 'champion-map/data/page/pool-2p-perpack.tsv');
const POOL = arg('pool', 'champion-map/data/page/pool-members.tsv');
const EXCLUDE = arg('exclude', '');
const INCREMENTAL = has('incremental') && !has('full');
if (!Number.isFinite(GAMES) || GAMES < GATE2P.minGames) {
  console.error('⛔ --games= 必须 ≥ ' + GATE2P.minGames + '（40 局下 0% 与 2.5% 同形，METHODOLOGY §158）'); process.exit(2);
}
if (!Number.isInteger(JOBS) || JOBS < 1 || JOBS > 8) { console.error('⛔ --jobs= 必须是 1–8 的整数（收到 ' + arg('jobs', 1) + '）'); process.exit(2); }
if (!existsSync(POOL)) { console.error('⛔ 缺池名册 ' + POOL); process.exit(2); }
const ids = readFileSync(POOL, 'utf8').replace(/\r/g, '').split('\n').slice(1)
  .filter((l) => l.trim()).map((l) => l.split('\t')[0]).filter((id) => id && id !== EXCLUDE);
if (!ids.length) { console.error('⛔ 分布没有分母（池名册里一枚都没有' + (EXCLUDE ? '，且 --exclude 把它们全排了' : '') + '）'); process.exit(2); }

const reg = readFileSync('champion-map/data/registry.tsv', 'utf8').replace(/\r/g, '').split('\n');
const RH = reg[0].split('\t');
const iPath = RH.indexOf('path');
const P = new Map();
for (const r of reg.slice(1)) { const c = r.split('\t'); if (c[0]) P.set(c[0], c[iPath]); }

function runOne(id) {
  return new Promise((resolve) => {
    const pack = P.get(id);
    if (!pack || !existsSync(pack)) { resolve({ id, bad: id + '(包不在盘)' }); return; }
    const child = spawn(process.execPath, ['tools/promote-champion2p.mjs', '--pack=' + pack, '--games=' + GAMES, '--gate2p=0', '--json'], { cwd: process.cwd() });
    let stdout = '', stderr = '';
    const timer = setTimeout(() => { child.kill(); }, 1800000);
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', (e) => { clearTimeout(timer); resolve({ id, bad: id + '(spawn ' + String(e.message || e).slice(0, 80) + ')' }); });
    child.on('close', (code) => {
      clearTimeout(timer);
      const ln = String(stdout).split('\n').find((x) => x.startsWith('@@JSON@@'));
      if (!ln) { resolve({ id, bad: id + '(rc=' + code + ' ' + String(stderr || stdout).replace(/\n/g, ' ').slice(0, 120) + ')' }); return; }
      try {
        const j = JSON.parse(ln.slice(8));
        const miss = P2_NAMES.filter((k) => typeof j.per[k] !== 'number');
        if (miss.length) { resolve({ id, bad: id + '(缺 ' + miss.length + ' 格)' }); return; }
        resolve({ id, per: j.per, avg: j.avg, min: j.min });
      } catch (e) {
        resolve({ id, bad: id + '(JSON ' + String(e.message || e).slice(0, 80) + ')' });
      }
    });
  });
}

const fpNow = rulesFingerprint();
const cacheHdr = ['id', 'wid', 'games', 'rulesFingerprint', 'measuredAt'].concat(P2_NAMES);
const cacheMap = new Map();
if (INCREMENTAL && existsSync(CACHE)) {
  const cLines = readFileSync(CACHE, 'utf8').replace(/\r/g, '').trim().split('\n');
  if (cLines.length >= 2 && cLines[0] === cacheHdr.join('\t')) {
    const ch = Object.fromEntries(cacheHdr.map((k, i) => [k, i]));
    for (const l of cLines.slice(1)) {
      const c = l.split('\t');
      if (c[ch.rulesFingerprint] !== fpNow || Number(c[ch.games]) !== GAMES) continue;
      const per = {};
      let ok = true;
      for (const k of P2_NAMES) {
        const v = Number(c[ch[k]]);
        if (!Number.isFinite(v)) { ok = false; break; }
        per[k] = v;
      }
      if (ok) cacheMap.set(c[ch.id] + '|' + c[ch.wid], { per, measuredAt: c[ch.measuredAt] });
    }
  }
}

const perOf = {}; const bad = []; const toRun = []; const widById = {}; const measuredAtById = {};
for (const id of ids) {
  const pack = P.get(id);
  if (!pack || !existsSync(pack)) { bad.push(id + '(包不在盘)'); continue; }
  const wid = widOf(readFileSync(pack, 'utf8'));
  widById[id] = wid || '';
  const hit = INCREMENTAL && wid ? cacheMap.get(id + '|' + wid) : null;
  if (hit) {
    perOf[id] = hit.per;
    measuredAtById[id] = hit.measuredAt;
  } else {
    toRun.push(id);
  }
}
if (INCREMENTAL) {
  console.log('pool-2p-dist --incremental：复用 ' + (ids.length - toRun.length - bad.length) + ' 枚 / 待测 ' + toRun.length + ' 枚');
}
for (let i = 0; i < toRun.length; i += JOBS) {
  const chunk = toRun.slice(i, i + JOBS);
  const done = await Promise.all(chunk.map(runOne));
  for (const r of done) {
    if (r.bad) { bad.push(r.bad); continue; }
    perOf[r.id] = r.per;
    measuredAtById[r.id] = new Date().toISOString().slice(0, 10);
    console.log('   ' + r.id.padEnd(21) + ' 平均 ' + (r.avg * 100).toFixed(2) + '% 最差 ' + (r.min * 100).toFixed(2) + '%');
  }
}
if (bad.length) { console.error('⛔ ' + bad.length + ' 枚没出全读数 ⇒ 分布不落盘（少测当跑完是最坏的一种假绿）：' + bad.join(' ‖ ')); process.exit(2); }
/* 同步落盘单包缓存（供后续 --incremental 复用；排除视图不覆盖全局缓存） */
if (!EXCLUDE) {
  const cOut = [cacheHdr.join('\t')];
  for (const id of ids) {
    const row = [id, widById[id] || '', GAMES, fpNow, measuredAtById[id] || new Date().toISOString().slice(0, 10)];
    for (const k of P2_NAMES) row.push(perOf[id][k].toFixed(4));
    cOut.push(row.join('\t'));
  }
  writeFileSync(CACHE, cOut.join('\n') + '\n', 'utf8');
}

const q = (arr, f) => { const a = arr.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(f * (a.length - 1)))]; };
/* 分布是"**这份名单**的同格 med/p10" ⇒ 只带规则指纹不够：同规模换槽（一进一退）不改指纹也不改枚数，
 *   却会让候选与上一代名单比。带 `poolSig`（与 canonical 人席表同一个 `poolSeatSignature`）后，读者一比对就响。
 * ⚠ 用了 `--exclude` 时签名按**排除后的名单**算 ⇒ 读者（`p2-baselines`）会按现役池全表比对而响亮拒绝，这是有意的：
 *   排除视图不能当在册分母用。 */
const poolLines = readFileSync(POOL, 'utf8').replace(/\r/g, '').split('\n').filter((l) => l.trim());
const poolH = {}; poolLines[0].split('\t').forEach((k, i) => { poolH[k] = i; });
const poolSig = poolSeatSignature({ h: poolH, rows: poolLines.slice(1).map((l) => l.split('\t')).filter((r) => r[poolH.id] !== EXCLUDE) });
const lines = ['cell\tmed\tp10\tmin\tmax\tn\tgames\tbuiltAt\trulesFingerprint\tpoolSig'];
for (const k of P2_NAMES) {
  const vals = ids.map((id) => perOf[id][k]);
  lines.push([k, q(vals, 0.5).toFixed(4), q(vals, 0.1).toFixed(4), Math.min(...vals).toFixed(4), Math.max(...vals).toFixed(4),
    vals.length, GAMES, new Date().toISOString().slice(0, 10), rulesFingerprint(), poolSig].join('\t'));
}
writeFileSync(OUT, lines.join('\n') + '\n', 'utf8');
console.log('✔ 写了 ' + OUT + '：' + P2_NAMES.length + ' 格 × ' + ids.length + ' 枚现役池（' + GAMES + ' 局/格 ‖ poolSig=' + poolSig + (EXCLUDE ? ' ‖ 已排除 ' + EXCLUDE : '') + '）');
