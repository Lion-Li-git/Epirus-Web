import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const modes = ['tree', '1d', '3db', 'map'];
const TIMEOUT_MS = 180000;

/* 2026-12-13：四个视图**并发**跑（原来 for + spawnSync 串行，CI/本机实测 92–98 秒，占 browser 档三分之一）。
 * 判据一字未动：每个视图仍是独立 Chrome + 页内自检，只按原顺序汇总断言行。
 * 并发的前提是 champion-map/shot.mjs 的 --profile=<tag>：四个 Chrome 各有独立 user-data-dir，
 * 否则 profile 锁会互掐（这正是旧实现不并发的原因）。 */
function runOne(mode) {
  return new Promise(function (resolveOne) {
    const t0 = Date.now();
    const p = spawn(process.execPath, ['champion-map/shot.mjs', '--hash=mode=' + mode + '&check=1', '--dump', '--profile=d-' + mode], {
      cwd: ROOT, windowsHide: true,
    });
    let so = '', se = '', done = false;
    const finish = function (status, timedOut) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolveOne({ mode: mode, status: status, timedOut: !!timedOut, so: so, se: se, ms: Date.now() - t0 });
    };
    const timer = setTimeout(function () {
      try { p.kill(); } catch (e) { /* ignore */ }
      finish(null, true);
    }, TIMEOUT_MS);
    p.stdout.setEncoding('utf8');
    p.stderr.setEncoding('utf8');
    p.stdout.on('data', function (d) { so += d; });
    p.stderr.on('data', function (d) { se += d; });
    p.on('error', function (e) { se += String((e && e.message) || e); finish(-1, false); });
    p.on('close', function (code) { finish(code, false); });
  });
}

const results = await Promise.all(modes.map(runOne));
const lines = [];
let bad = 0;
for (const r of results) {
  const text = String(r.so || '') + String(r.se || '');
  const assertLine = text.replace(/\r/g, '').split('\n').filter((line) => line.startsWith('断言：')).pop() || '（没有断言总结）';
  const ok = !r.timedOut && r.status === 0 && /^断言：\d+ PASS ‖ 0 FAIL/.test(assertLine);
  lines.push('视图 mode=' + r.mode + ' ‖ ' + assertLine + ' ‖ exit=' + r.status + (r.timedOut ? '（超时 ' + TIMEOUT_MS + 'ms）' : '') + (ok ? ' ✔' : ' ✘'));
  if (!ok) {
    bad++;
    lines.push('--- mode=' + r.mode + ' 日志尾 25 行 ---');
    lines.push(...text.replace(/\r/g, '').split('\n').slice(-25));
  }
}
console.log(lines.join('\n'));
console.log(bad ? 'MAP SELFCHECK FAIL · ' + bad + '/' + modes.length : 'MAP SELFCHECK OK · 四视图 0 FAIL');
process.exit(bad ? 1 : 0);
