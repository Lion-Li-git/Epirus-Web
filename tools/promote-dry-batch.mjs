#!/usr/bin/env node
/* tools/promote-dry-batch.mjs — 多枚候选并发跑 promote --dry，按包落日志并汇总。
 * 用法：node tools/promote-dry-batch.mjs --jobs=2 [--skip-gate-drafts] <pack1> <pack2> ...
 * 只做进程级并发；不改 promote/gate-drafts 的任何判定与默认样本量。
 * 适用：一次评估多枚臂（每枚完整 dry 仍按各自默认样本量跑），省的是墙钟，不是单枚的局数。
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rejectUnknownFlags } from './audit-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
rejectUnknownFlags(argv, ['jobs', 'skip-gate-drafts'], 'promote-dry-batch');
const flag = (n, d) => { const h = argv.find((a) => a.indexOf('--' + n + '=') === 0); return h ? h.split('=').slice(1).join('=') : d; };
const jobsRaw = flag('jobs', null);
let JOBS = 2;
if (jobsRaw != null) {
  JOBS = Number(jobsRaw);
  if (!Number.isInteger(JOBS) || JOBS < 1 || JOBS > 8) { console.error('⛔ --jobs 必须是 1..8 的整数（收到 ' + jobsRaw + '）'); process.exit(64); }
}
const EXTRA = argv.filter((a) => a === '--skip-gate-drafts');
const packs = argv.filter((a) => !a.startsWith('--'));
if (!packs.length) { console.error('用法：node tools/promote-dry-batch.mjs --jobs=2 [--skip-gate-drafts] <pack1> <pack2> ...'); process.exit(2); }

mkdirSync(join(ROOT, 'scratch', 'dry-batch'), { recursive: true });

function runOne(pack) {
  return new Promise((resolve) => {
    const log = join(ROOT, 'scratch', 'dry-batch', basename(pack).replace(/\.(bak|js)$/, '') + '.log');
    const args = ['tools/promote-champion.mjs', pack, '--dry', ...EXTRA];
    const ch = spawn(process.execPath, args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = ''; ch.stdout.on('data', (b) => { out += b; }); ch.stderr.on('data', (b) => { out += b; });
    ch.on('close', (code) => { writeFileSync(log, out); resolve({ pack, code, log, out }); });
  });
}

const queue = packs.slice();
const results = [];
async function worker() {
  for (;;) {
    const pack = queue.shift();
    if (!pack) return;
    console.log('[dry-batch] start ' + pack);
    const r = await runOne(pack);
    const block = (r.out.split('\n').filter((l) => /⛔|阻断|未过/.test(l)).slice(-2)).join(' ').trim();
    console.log('[dry-batch] done  ' + pack + '  exit=' + r.code + '  log=' + r.log + (block ? '  ' + block.slice(0, 220) : ''));
    results.push(r);
  }
}
await Promise.all(Array.from({ length: Math.min(JOBS, packs.length) }, worker));
const bad = results.filter((r) => r.code !== 0);
console.log('[dry-batch] ' + results.length + ' 枚 ‖ exit!=0 ' + bad.length + ' 枚' + (bad.length ? '：' + bad.map((r) => basename(r.pack)).join(', ') : ''));
process.exit(bad.length ? 1 : 0);