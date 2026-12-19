/* 把一枚候选的 probe-human-seat stdout 解析成 canonical 行并追加进两批在册表（列名对齐、poolSig/measuredAt 沿用目标表）。
 * 用法：node docs/research/evidence-2026-12-20-seat-vintage/append-seat-row.cjs <id> <path> <probe-90210.txt> <probe-90211.txt>
 */
const fs = require('fs');
const { join, resolve } = require('node:path');
const { execFileSync } = require('child_process');
const ROOT = resolve(__dirname, '..', '..', '..');

const [ID, PACK, F90210, F90211] = process.argv.slice(2);
if (!ID || !PACK || !F90210 || !F90211) {
  console.error('用法：append-seat-row.cjs <id> <path> <probe-90210.txt> <probe-90211.txt>');
  process.exit(64);
}
const jobs = [[ID, PACK, F90210, 'champion-map/pool-seat-90210.tsv'], [ID, PACK, F90211, 'champion-map/pool-seat-90211.tsv']];

for (const [id, pack, probe, target] of jobs) {
  /* seat-parse 的 ROOT 是 champion-map/，相对路径会被拼到那里去 ⇒ 这里一律给绝对路径 */
  const tmp = join(ROOT, 'scratch', 'logs', 'seatrow-' + id + '-' + (target.indexOf('90210') >= 0 ? '90210' : '90211') + '.tsv');
  execFileSync(process.execPath, ['champion-map/seat-parse.mjs', '--in=' + join(ROOT, probe), '--out=' + tmp], { cwd: ROOT, stdio: 'inherit' });
  const t = fs.readFileSync(target, 'utf8').replace(/\r/g, '').trim().split('\n');
  const head = t[0].split('\t');
  const iSig = head.indexOf('poolSig'), iAt = head.indexOf('measuredAt'), iFp = head.indexOf('rulesFingerprint');
  if (iSig < 0 || iAt < 0 || iFp < 0) { console.error('⛔ 目标表缺 poolSig/measuredAt/rulesFingerprint 列：' + target); process.exit(2); }
  const anchor = t[1].split('\t');
  const c = fs.readFileSync(tmp, 'utf8').replace(/\r/g, '').trim().split('\n');
  if (c.length < 2) { console.error('⛔ 解析结果没有数据行：' + tmp); process.exit(2); }
  const ch = c[0].split('\t');
  const rows = c.slice(1).map(line => {
    const m = Object.fromEntries(ch.map((k, i) => [k, line.split('\t')[i]]));
    if (m.id) m.id = id;
    if (m.path) m.path = pack;
    return head.map(k => {
      if (k === 'poolSig') return anchor[iSig];
      if (k === 'measuredAt') return anchor[iAt];
      if (k === 'rulesFingerprint') return anchor[iFp];
      return m[k] === undefined ? '' : m[k];
    }).join('\t');
  });
  const before = t.length - 1;
  const dup = t.slice(1).filter(l => l.split('\t')[0] === id).length;
  if (dup) { console.error('⛔ ' + target + ' 已有 ' + dup + ' 行 ' + id + '，拒绝重复追加'); process.exit(2); }
  fs.writeFileSync(target, t.concat(rows).join('\n') + '\n', 'utf8');
  console.log('✔ ' + target + ' ' + before + ' → ' + (before + rows.length) + ' 行（追加 ' + id + '）');
}
