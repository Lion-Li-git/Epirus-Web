/* docs/research/evidence-2026-12-05-nightprep/seat-append.mjs — 把候选的人席读数并进 canonical 批表
 *
 * 为什么要有它：`probe-human-seat.mjs` 只印不写（11-27 那版追加器把标签硬抄了一遍，
 * 而标签真源在 `audit-lib.humanPrototypes`）。本脚本**从 canonical 表头取标签**，
 * 表头有而探针输出里没有 ⇒ 响亮失败；同 `(id,mode,seed0)` 键**覆盖而非追加**
 * （`ship-pool` 腿⑧ 的 ⑧b 要求一键一行、同键不许两个值）。
 *
 * 用法：node seat-append.mjs --id=EXP2-X --pack=docs/artifacts/EXP2-X.bak [--games=200] [--seeds=90210,90211]
 *      [--dry]            # 只印将要写入的行，不动表
 *      [--verify=<id>]    # 先在同一枚在册枚上复算并与表里逐格对账（验尺没漂），通过才写候选
 * 退出码：0 = 写完 ‖ 2 = 前置不齐/对账不过（宁可红，不许静默塞一行）
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const flag = (n, d) => { const h = process.argv.find((a) => a.startsWith('--' + n + '=')); return h ? h.split('=').slice(1).join('=') : d; };
const ID = flag('id', '');
const PACK = flag('pack', '');
const GAMES = Number(flag('games', 200));
const SEEDS = flag('seeds', '90210,90211').split(',').map(Number);
const DRY = process.argv.includes('--dry');
const VERIFY = flag('verify', '');
if (!ID || !PACK) { console.error('⛔ 需要 --id= 与 --pack='); process.exit(2); }

const num = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

function probe(packPath, seed) {
  const raw = execFileSync(process.execPath, [join(ROOT, 'tools/probe-human-seat.mjs'),
    '--packs=' + packPath, '--games=' + GAMES, '--modes=multi,long', '--seed=' + seed],
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const rows = [];
  let cur = null;
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^==\s+(.+)$/);
    if (m) { cur = m[1].trim(); continue; }
    const mm = line.match(/^\s*(multi|long)\s+(.+)$/);
    if (!mm || cur !== packPath) continue;
    const cells = {};
    /* 标签里带 `·`（规则理解·自适应）和括号（只攒不打(农民)）⇒ 只能按分隔符切，不能用字符类当标签边界 */
    for (const part of mm[2].split(' · ')) {
      const c = part.trim().match(/^(.+?)\s+([\d.]+)%\(和([\d.]+)%\)$/);
      if (!c) { console.error('⛔ 人席行有一格解析不出（格式漂了）：' + part); process.exit(2); }
      cells[c[1].trim()] = [Number(c[2]), Number(c[3])];
    }
    rows.push({ mode: mm[1], cells });
  }
  if (rows.length !== 2) { console.error('⛔ ' + packPath + ' seed=' + seed + ' 只解析到 ' + rows.length + ' 行（应为 multi+long）'); process.exit(2); }
  return rows;
}

function toRows(id, packPath, seed, parsed, head) {
  const labels = head.slice(5, 12);
  const out = [];
  for (const p of parsed) {
    for (const lb of labels) {
      if (!(lb in p.cells)) { console.error('⛔ 探针输出里没有格「' + lb + '」⇒ 标签真源与表头漂移，拒绝写半行'); process.exit(2); }
    }
    const wins = labels.map((lb) => p.cells[lb][0]);
    const draws = labels.map((lb) => p.cells[lb][1]);
    const mx = Math.max(...wins);
    out.push([id, packPath, p.mode, GAMES, seed, ...labels.map((lb) => num(p.cells[lb][0])),
      (wins.reduce((a, b) => a + b, 0) / wins.length).toFixed(2), mx.toFixed(1), labels[wins.indexOf(mx)],
      String(draws.reduce((a, b) => a + b, 0) / draws.length)]);
  }
  return out;
}

for (const seed of SEEDS) {
  const f = join(ROOT, 'champion-map/pool-seat-' + seed + '.tsv');
  const lines = readFileSync(f, 'utf8').replace(/\r/g, '').replace(/\n+$/, '').split('\n');
  const head = lines[0].split('\t');
  const body = lines.slice(1);
  const newRows = toRows(ID, PACK, seed, probe(PACK, seed), head);
  const kept = body.filter((l) => l.split('\t')[0] !== ID);
  const dropped = body.length - kept.length;
  if (VERIFY) {
    const vrow = body.filter((l) => l.split('\t')[0] === VERIFY).map((l) => l.split('\t'));
    if (!vrow.length) { console.error('⛔ --verify 的枚 ' + VERIFY + ' 不在 seed=' + seed + ' 表里'); process.exit(2); }
    const vnew = toRows(VERIFY, vrow[0][1], seed, probe(vrow[0][1], seed), head);
    for (const old of vrow) {
      const mine = vnew.find((r) => r[2] === old[2]);
      for (let i = 5; i <= 11; i++) {
        if (Math.abs(Number(mine[i]) - Number(old[i])) > 0.05) {
          console.error('⛔ 复尺对不上：' + VERIFY + '/' + old[2] + '/' + head[i] + ' 表里 ' + old[i] + ' vs 现在 ' + mine[i] + ' ⇒ 尺漂了，先查再写');
          process.exit(2);
        }
      }
    }
    console.log('✔ 复尺对账通过（' + VERIFY + ' 两模式 × 7 格与表里逐格 ≤0.05）');
  }
  console.log('seed=' + seed + '：删同键旧行 ' + dropped + ' 条，写入 ' + newRows.length + ' 条 ⇒ ' + newRows.map((r) => r.slice(0, 5).join('/')).join('  '));
  if (DRY) { for (const r of newRows) console.log('  (dry) ' + r.join('\t')); continue; }
  writeFileSync(f, [lines[0], ...kept, ...newRows.map((r) => r.join('\t'))].join('\n') + '\n');
}
console.log(DRY ? '（--dry：表未改动）' : '已写入 canonical 批表 ⇒ 下一步 node tools/check-canonical-seat.mjs');
