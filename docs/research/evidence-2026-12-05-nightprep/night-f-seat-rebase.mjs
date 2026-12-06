/* night-f-seat-rebase.mjs — 把 E 组整池复测的 (dry) 行并回 canonical 人席表
 *
 * 背景：`champion-map/pool-seat-90210/90211.tsv` **没有规则指纹列**，而今天 14:03 的 v2.2.13
 *   改过规则侧文件（今天只此一次）⇒ 14:03 之前写的行与之后的行是**两把尺**，
 *   `check-canonical-seat.mjs` 只按 (id,mode,seed0) 取数，看不见这件事。
 *   本班用 `night-e-seat-rerun.sh`（内部走 `seat-append.mjs --dry`，调用形状与写表时一致）
 *   在当前指纹下整池复测一遍，本脚本负责"并回去"。
 *
 * 默认 **只印 diff 不动表**；`--write` 才落盘，且落盘前把原件拷到 scratch/seat-backup-<日>/
 *   （AGENTS §24：不做不可逆抹除；这里原件也在 git 里，多一层本地备份是为了看 diff 方便）。
 * 用法：node night-f-seat-rebase.mjs [--src=scratch/seat-rerun] [--write]
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const flag = (n, d) => { const h = process.argv.find((a) => a.startsWith('--' + n + '=')); return h ? h.split('=').slice(1).join('=') : d; };
const SRC = resolve(ROOT, flag('src', 'scratch/seat-rerun'));
const WRITE = process.argv.includes('--write');
const OUTDIR = flag('outdir', '') ? resolve(ROOT, flag('outdir', '')) : '';
if (!existsSync(SRC)) { console.error('⛔ 复测目录不在：' + SRC + '（先跑 night-e-seat-rerun.sh）'); process.exit(2); }

const FILES = ['champion-map/pool-seat-90210.tsv', 'champion-map/pool-seat-90211.tsv'];
const CELLN = 7;

/* 解析 (dry) 行 ⇒ Map<file, Map<key, rowArray>> */
const fresh = new Map(FILES.map((f) => [f, new Map()]));
let parsed = 0;
for (const fn of readdirSync(SRC).filter((x) => x.endsWith('.dry'))) {
  const txt = readFileSync(join(SRC, fn), 'utf8').replace(/\r/g, '');
  if (/^⛔/m.test(txt) || !/\(dry\)\s/.test(txt)) { console.error('⛔ ' + fn + ' 里没有 (dry) 行（复测没成功）⇒ 停，不许半池并表'); process.exit(2); }
  for (const line of txt.split('\n')) {
    const m = line.match(/^\s*\(dry\)\s+(.+)$/);
    if (!m) continue;
    const c = m[1].split('\t');
    if (c.length < 5 + CELLN) { console.error('⛔ (dry) 行列数不够：' + fn + ' ⇒ ' + c.slice(0, 5).join('/')); process.exit(2); }
    const seed = c[4], f = FILES.find((x) => x.endsWith('90210.tsv') ? seed === '90210' : seed === '90211');
    if (!f) { console.error('⛔ 出现了预期外的 seed：' + seed); process.exit(2); }
    fresh.get(f).set(c[0] + '\t' + c[2] + '\t' + c[4], c); parsed++;
  }
}
if (!parsed) { console.error('⛔ 一条 (dry) 行都没解析到'); process.exit(2); }
console.log('复测行 ' + parsed + ' 条（两批 × ' + (parsed / 4) + ' 枚 × multi/long）');

const day = '2026-12-07';
const bak = join(ROOT, 'scratch/seat-backup-' + day);
if (WRITE) { mkdirSync(bak, { recursive: true }); }

let moved = 0, same = 0, added = 0;
const bigDiff = [];
for (const f of FILES) {
  let fSame = 0, fMoved = 0, fAdded = 0;   // 每批单独计数（原来只印累加值，第二批看着像"104 行匹配"其实是 52）
  const abs = resolve(ROOT, f);
  const lines = readFileSync(abs, 'utf8').replace(/\r/g, '').split('\n');
  const head = lines[0].split('\t');
  const body = lines.slice(1).filter((l) => l.trim());
  const fm = fresh.get(f);
  const out = body.map((l) => {
    const c = l.split('\t');
    const key = c[0] + '\t' + c[2] + '\t' + c[4];
    const n = fm.get(key);
    if (!n) return l;
    let worst = 0, wc = '';
    for (let i = 5; i < 5 + CELLN; i++) { const d = Math.abs(Number(n[i]) - Number(c[i])); if (d > worst) { worst = d; wc = head[i]; } }
    if (worst <= 0.05) { same++; fSame++; return n.join('\t'); }
    moved++; fMoved++;
    bigDiff.push(f.replace(/^champion-map\/pool-seat-/, 'seed ') + ' ' + c[0] + '/' + c[2] + ' 最大差 ' + worst.toFixed(1) + 'pt（' + wc + '） 表里最大格 ' + c[13] + ' ⇒ 复测 ' + n[13]);
    return n.join('\t');
  });
  const have = new Set(body.map((l) => { const c = l.split('\t'); return c[0] + '\t' + c[2] + '\t' + c[4]; }));
  for (const [key, row] of fm) if (!have.has(key)) { out.push(row.join('\t')); added++; fAdded++; }
  console.log('\n' + f + '：原 ' + body.length + ' 行 ‖ 逐格相同 ' + fSame + ' ‖ 数值变了 ' + fMoved + ' ‖ 新增 ' + fAdded + '（累计 ' + same + '/' + moved + '/' + added + '）');
  if (WRITE) {
    copyFileSync(abs, join(bak, f.replace(/\//g, '_')));
    writeFileSync(abs, [head.join('\t'), ...out].join('\n') + '\n');
  } else if (OUTDIR) {
    /* 只出副本：拿 `check-canonical-seat.mjs --seat=<副本>` 用**同一份实现**预演"并表之后谁翻红" */
    mkdirSync(OUTDIR, { recursive: true });
    writeFileSync(join(OUTDIR, f.replace(/^champion-map\//, '')), [head.join('\t'), ...out].join('\n') + '\n');
  }
}
console.log('\n差 ≥0.05 的行（前 20 条）：');
for (const d of bigDiff.slice(0, 20)) console.log('  ' + d);
console.log('\n' + (WRITE ? '已写入 canonical（原件备份在 ' + bak.replace(ROOT + '/', '') + '）⇒ 下一步 node tools/check-canonical-seat.mjs 与 node tools/pool-add.mjs --audit' : '**只印 diff，未动表**（加 --write 落盘）'));
