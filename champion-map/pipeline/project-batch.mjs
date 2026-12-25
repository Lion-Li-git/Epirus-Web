#!/usr/bin/env node
/* project-batch.mjs —— 把本批新增的多枚点合在一条表里只跑一次全库 t-SNE 投影。
 * 背景：measure-point 原本每 add 一枚就复制 unified 跑一次 proj-tsne（每枚约24s、旧点也全表重拟合）；
 * 一次 batch 加 n 枚就重复 n 次。最终结果只看最后一张全表，所以可在 batch 的逐枚 measure-point 里
 * 全部 --skip-proj（投影列先留空），全部 add-point 完再调用本工具一次：取当前 unified 的最终全表，
 * 运行 proj-tsne --in=<tmp> 一次，只把五个全局投影列(xt,yt,xt3,yt3,zt3，及新点的x2/y2)写回 unified/projections。
 * 版本独立列(xt18/xt20...)留给 rebuild-map 的 rebuild-version-projections 回填（已有机制）。
 * 用法：node champion-map/pipeline/project-batch.mjs [--data=champion-map/data] [--dry]
 * 只读 dry 会照常拟合临时副本但不写 unified/projections；正式模式才回写。
 */
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync } from 'node:fs';
const writeAtomic = (p, txt) => { const t = p + '.tmp-' + process.pid; writeFileSync(t, txt, 'utf8'); renameSync(t, p); };
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { readTable } from '../map-table.mjs';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const arg = (k, d = '') => { const h = process.argv.find(a => a.startsWith('--' + k + '=')); return h ? h.slice(k.length + 3) : d; };
const DATA = resolve(ROOT, arg('data', 'champion-map/data'));
const DRY = process.argv.includes('--dry');
const UNI = join(DATA, 'unified.tsv'), PROJ = join(DATA, 'projections.tsv');
for (const p of [UNI, PROJ]) if (!existsSync(p)) { console.error('⛔ 缺 ' + p); process.exit(2); }
const u = readTable(UNI), pr = readTable(PROJ);
for (const c of ['id', 'xt', 'yt', 'xt3', 'yt3', 'zt3']) if (u.ix[c] === undefined) { console.error('⛔ unified 缺列 ' + c); process.exit(2); }
for (const c of ['pack_id', 'xt', 'yt', 'xt3', 'yt3', 'zt3']) if (pr.ix[c] === undefined) { console.error('⛔ projections 缺列 ' + c); process.exit(2); }
const tmpDir = join(DATA, 'build'); mkdirSync(tmpDir, { recursive: true });
const tmp = join(tmpDir, 'proj-batch-input.tsv');
const textOut = [u.header.join('\t')].concat(u.rows.map(r => u.header.map((_, i) => r[i] ?? '').join('\t'))).join('\n') + '\n';
writeAtomic(tmp, textOut);
execFileSync(process.execPath, [join(ROOT, 'champion-map', 'proj-tsne.mjs'), '--in=' + tmp], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'ignore', 'inherit'] });
const fit = readTable(tmp); const byId = new Map(fit.rows.map(r => [r[fit.ix.id], r]));
const cols = ['xt', 'yt', 'xt3', 'yt3', 'zt3']; let changed = 0;
for (const r of u.rows) { const id = r[u.ix.id], f = byId.get(id); if (!f) { console.error('⛔ 投影结果缺 ' + id); process.exit(2); } for (const c of cols) { const v = f[fit.ix[c]]; if (v === undefined || v === '') { console.error('⛔ 投影结果空值 ' + id + ' ' + c); process.exit(2); } if (r[u.ix[c]] !== v) { r[u.ix[c]] = v; changed++; } } if (u.ix.x2 !== undefined && !r[u.ix.x2]) r[u.ix.x2] = f[fit.ix.xt]; if (u.ix.y2 !== undefined && !r[u.ix.y2]) r[u.ix.y2] = f[fit.ix.yt]; }
let changedP = 0; for (const r of pr.rows) { const id = r[pr.ix.pack_id], f = byId.get(id); if (!f) { console.error('⛔ projections 有投影结果没有的 id：' + id); process.exit(2); } for (const c of cols) { const v = f[fit.ix[c]]; if (!f) break; if (r[pr.ix[c]] !== v) { r[pr.ix[c]] = v; changedP++; } } }
if (DRY) { console.log('dry：全表拟合完成，未写回；将改 unified ' + changed + ' 格 / projections ' + changedP + ' 格，行数 ' + u.rows.length); process.exit(0); }
writeAtomic(UNI, [u.header.join('\t')].concat(u.rows.map(r => u.header.map((_, i) => r[i] ?? '').join('\t'))).join('\n') + '\n');
writeAtomic(PROJ, [pr.header.join('\t')].concat(pr.rows.map(r => pr.header.map((_, i) => r[i] ?? '').join('\t'))).join('\n') + '\n');
console.log('✔ project-batch：整表拟合一次，写回 unified ' + changed + ' 格 / projections ' + changedP + ' 格（' + u.rows.length + ' 枚）；版本列留给 rebuild-map');