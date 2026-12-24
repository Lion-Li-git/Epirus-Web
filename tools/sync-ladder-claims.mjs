#!/usr/bin/env node
/* sync-ladder-claims.mjs —— 把 pool-ladder-batch 的 actual summary 写回 diff-ladder-claims.mjs 的 LADDER_CLAIM。
 * 目的：修原先 pool-batch-swap 跑到 ladder 后仍要人手改 sig/modes 才过 D234 的半自动断点。
 * 用法：node tools/sync-ladder-claims.mjs --summary=scratch/logs/ladder-...json [--dry]
 * 只改 sig/source/measuredAt 和 LADDER_CLAIM.modes 中与 summary 同名且在册的 pool* 模式；single:* 原样保留。
 * 值只来自 summary；sig 由当前 js/train/bots.js 的 DIFF_TIERS 现算，避免手抄。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sandbox, rejectUnknownFlags } from './audit-lib.mjs';
import { sigOf, LADDER_CLAIM } from './diff-ladder-claims.mjs';
import { rulesFingerprint } from './rules-fingerprint.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
rejectUnknownFlags(argv, ['summary', 'dry'], 'sync-ladder-claims');
const arg = (k, d = '') => { const h = argv.find(a => a.startsWith('--' + k + '=')); return h ? h.slice(k.length + 3) : d; };
const SUM = arg('summary', ''); if (!SUM) { console.error('⛔ 需要 --summary=<pool-ladder-batch 的输出 JSON>'); process.exit(64); }
const SP = resolve(ROOT, SUM); let S; try { S = JSON.parse(readFileSync(SP, 'utf8')); } catch (e) { console.error('⛔ 读不了 summary：' + SP + ' :: ' + e.message); process.exit(2); }
if (!S || !S.modes || !Number.isInteger(S.seeds) || S.seeds < 2 || !Number.isInteger(S.games)) { console.error('⛔ summary 缺 modes/seeds/games'); process.exit(2); }
const W = sandbox(ROOT); const curTiers = ((W.EpirusBots && W.EpirusBots.DIFF_TIERS) || []).filter(t => t.kind === 'champ');
if (!curTiers.length) { console.error('⛔ 从 js/train/bots.js 读不到 DIFF_TIERS 的 champ 档'); process.exit(2); }
const sig = sigOf(curTiers);
const targetFile = join(ROOT, 'tools/diff-ladder-claims.mjs'); let t = readFileSync(targetFile, 'utf8');
const MARK = 'export const LADDER_CLAIM = {'; const mk = t.indexOf(MARK); if (mk < 0) { console.error('⛔ diff-ladder-claims 找不到 LADDER_CLAIM'); process.exit(2); }
let tail = t.slice(mk);
if (!/sig: '[^']*'/.test(tail)) { console.error('⛔ LADDER_CLAIM.sig 格式变了，拒绝手改'); process.exit(2); }
tail = tail.replace(/sig: '[^']*'/, () => "sig: '" + sig + "'");
const pool = readFileSync(join(ROOT, 'champion-map/data/page/pool-members.tsv'), 'utf8').replace(/\r/g, '').trim().split('\n'); const ph = pool[0].split('\t'); const iid = ph.indexOf('id'), it = ph.indexOf('tier');
const prow = pool.slice(1).filter(Boolean).map(l => { const c = l.split('\t'); return { id: c[iid], tier: c[it] }; });
const hard = prow.filter(r => r.tier === 'hard').length, soft = prow.filter(r => r.tier === 'soft').length;
const today = new Date().toLocaleDateString('sv-SE');
const fx = (() => { try { const x = readFileSync(join(ROOT, 'champion-map/data/skill-report/fixtures.tsv'), 'utf8'); const m = /^fixtureKey\t(.+)$/m.exec(x); return m ? m[1].trim() : ''; } catch { return ''; } })();
const bits = ['pool:2p', 'pool:2p:long', 'pool3:multi', 'pool3:long', 'pool:multi', 'pool:long', 'pool8:multi', 'pool8:long'].filter(k => S.modes[k]);
const src = today + ' 池 ' + prow.length + ' 枚（hard ' + hard + ' / soft ' + soft + '；fx ' + fx + ' / ' + rulesFingerprint() + '）；同一把 makeRuleHuman；' + S.seeds + ' 粒 seed × ' + S.games + ' 局/档 · ' + bits.length + ' 桌型 · 逐局配对差±SE（跨 seed）；preset=' + (S.preset || '?') + '；底稿 ' + SUM.replace(/\\/g, '/') + '。' + bits.map(k => k + ' hard→regular ' + S.modes[k].hardToRegular.d + '±' + S.modes[k].hardToRegular.se + ' / regular→sparring ' + S.modes[k].regularToSparring.d + '±' + S.modes[k].regularToSparring.se).join('；') + '。';
const srcEsc = src.replace(/'/g, '’');
tail = tail.replace(/  source: '[^']*',/, () => "  source: '" + srcEsc + "',");
tail = tail.replace(/  measuredAt: '[^']*',/, () => "  measuredAt: '" + today + "',");
const labels = Object.keys(LADDER_CLAIM.modes).filter(k => k.startsWith('pool') && S.modes[k]);
if (!labels.length) { console.error('⛔ summary 里没有可在册的 pool* modes'); process.exit(2); }
for (const lab of labels) {
  const m = S.modes[lab];
  const arr = [{from:'lv:regular',to:'lv:sparring',d:m.regularToSparring.d,se:m.regularToSparring.se,sep:Math.abs(m.regularToSparring.d)>=2*m.regularToSparring.se},{from:'lv:hard',to:'lv:regular',d:m.hardToRegular.d,se:m.hardToRegular.se,sep:Math.abs(m.hardToRegular.d)>=2*m.hardToRegular.se}];
  const fmt = o => '{ from: "' + o.from + '", to: "' + o.to + '", d: ' + o.d + ', se: ' + o.se + ', sep: ' + o.sep + ' }';
  const start = tail.indexOf('    "' + lab + '": ['); const close = start < 0 ? -1 : tail.indexOf('    ],', start);
  if (start < 0 || close < 0) { console.error('⛔ modes 块结构变了，拒写：' + lab); process.exit(2); }
  const block = '    "' + lab + '": [\n      ' + fmt(arr[0]) + ',\n      ' + fmt(arr[1]) + '\n    ],';
  tail = tail.slice(0, start) + block + tail.slice(close + 6);
}
const out = t.slice(0, mk) + tail;
if (argv.includes('--dry')) { console.log('dry：将更新 ' + labels.join(',') + ' sig=' + sig.slice(-80)); process.exit(0); }
writeFileSync(targetFile, out, 'utf8');
console.log('✔ LADDER_CLAIM 已从 ' + SUM + ' 自动同步：modes=' + labels.join(',') + '；sig由DIFF_TIERS现算');