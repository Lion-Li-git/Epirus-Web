#!/usr/bin/env node
/* merge-behavior-sigs.mjs —— 合并 exam-4n 吐出的 multi/long 行为累积 JSON，生成 champion-map/data/behavior-signatures.tsv
 *
 * 用法：
 *   node tools/merge-behavior-sigs.mjs --multi-dir=<dir> --long-dir=<dir> [--out=champion-map/data/behavior-signatures.tsv]
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { createSigAcc, mergeSigAcc, sigHeader, summarizeSig } from './behavior-signature-lib.mjs';

rejectUnknownFlags(process.argv.slice(2), ['multi-dir', 'long-dir', 'out', 'registry'], 'merge-behavior-sigs');

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(k.length + 3) : d; };

const MULTI_DIR = arg('multi-dir', '');
const LONG_DIR = arg('long-dir', '');
const OUT = resolve(ROOT, arg('out', 'champion-map/data/behavior-signatures.tsv'));
const REG = resolve(ROOT, arg('registry', 'champion-map/data/registry.tsv'));
if (!MULTI_DIR && !LONG_DIR) { console.error('⛔ 至少传 --multi-dir= 或 --long-dir='); process.exit(2); }

const sb = { console, Math, JSON, Object, Array, Number, String, Error, Infinity, isNaN, parseInt, parseFloat, Date, window: {} };
sb.globalThis = sb;
vm.runInNewContext(readFileSync(join(ROOT, 'js/core/rules.js'), 'utf8'), sb);
const SKILL_KEYS = sb.window.EpirusRules.skills.map((s) => s.key).sort();

const accById = new Map();
function ingestDir(dirRel) {
  if (!dirRel) return 0;
  const full = resolve(ROOT, dirRel);
  if (!existsSync(full)) { console.error('⛔ 目录不存在：' + full); process.exit(2); }
  let cnt = 0;
  for (const fn of readdirSync(full)) {
    if (!fn.endsWith('.json')) continue;
    const id = fn.slice(0, -5);
    const data = JSON.parse(readFileSync(join(full, fn), 'utf8'));
    const cur = accById.get(id) || createSigAcc();
    mergeSigAcc(cur, data.acc || data);
    accById.set(id, cur);
    cnt++;
  }
  return cnt;
}
const nm = ingestDir(MULTI_DIR), nl = ingestDir(LONG_DIR);

const order = [];
if (existsSync(REG)) {
  const L = readFileSync(REG, 'utf8').replace(/\r\n/g, '\n').trim().split('\n');
  const ix = L[0].split('\t').indexOf('pack_id');
  for (const l of L.slice(1)) { const c = l.split('\t')[ix]; if (c && accById.has(c)) order.push(c); }
}
for (const id of [...accById.keys()].sort()) if (!order.includes(id)) order.push(id);

const hdr = sigHeader(SKILL_KEYS);
const lines = [hdr.all.join('\t')];
for (const id of order) {
  const s = summarizeSig(accById.get(id), SKILL_KEYS);
  lines.push([id, s.acts, ...hdr.all.slice(2).map((c) => s[c])].join('\t'));
}
writeFileSync(OUT, lines.join('\n') + '\n', 'utf8');
console.log('✅ behavior-signatures.tsv 已写：' + order.length + ' 枚 × ' + hdr.all.length + ' 列（multi=' + nm + ' long=' + nl + '）⇒ ' + OUT);
