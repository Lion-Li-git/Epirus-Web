#!/usr/bin/env node
/* tools/gate-drafts-parallel.mjs — G4/G5 按「包×模式」四进程并发，其余门一个进程；合并后交给 promote。
 * 用法：node tools/gate-drafts-parallel.mjs <候选.bak>
 * 判定逻辑一行未改：每个 G4/G5 进程仍走 gate-drafts 的同一段代码，只是 PACKS/mode 被限定。
 * 默认 300 局不变；单进程回退由 `promote-champion.mjs --seq-gate` 调度，本包装器不接受该旗标。
 */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rejectUnknownFlags } from './audit-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
rejectUnknownFlags(process.argv.slice(2), [], 'gate-drafts-parallel');
const SRC = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!SRC) { console.error('用法：node tools/gate-drafts-parallel.mjs <候选.bak>'); process.exit(2); }

function run(args) {
  return new Promise((resolve) => {
    const ch = spawn(process.execPath, args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = ''; ch.stdout.on('data', (b) => { out += b; }); ch.stderr.on('data', (b) => { out += b; });
    ch.on('close', (code) => resolve({ code, out }));
  });
}

const g45 = (out) => out.split('\n').filter((l) => /G4|G5/.test(l) && !/^汇总/.test(l)).join('\n');
const [rest, rl, rm, cl, cm] = await Promise.all([
  run(['tools/gate-drafts.mjs', '--skip-g45']),
  run(['tools/gate-drafts.mjs', '--g45-only', '--pack=champ', '--mode=long']),
  run(['tools/gate-drafts.mjs', '--g45-only', '--pack=champ', '--mode=multi']),
  run(['tools/gate-drafts.mjs', SRC, '--g45-only', '--no-online', '--pack=cand', '--mode=long']),
  run(['tools/gate-drafts.mjs', SRC, '--g45-only', '--no-online', '--pack=cand', '--mode=multi']),
]);
process.stdout.write(rest.out.endsWith('\n') ? rest.out : rest.out + '\n');
for (const r of [rl, rm, cl, cm]) { const k = g45(r.out); if (k) process.stdout.write(k + '\n'); }
const failed = [rest, rl, rm, cl, cm].filter((r) => r.code !== 0);
const bad = failed.find((r) => r.code === 64) || failed[0];
if (bad) {
  for (const r of failed) if (r.code === 64 && r.out) process.stderr.write(r.out);
  process.exit(bad.code || 1);
}
process.exit(0);