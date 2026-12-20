// 把逐 seed 聚合结果同步进 tools/diff-ladder-claims.mjs（sig 现算贴上、modes 重算、source/measuredAt 换代）
// 用法：node docs/research/evidence-2026-12-21-night-p0/ladder-claims-sync.mjs [--write]
//   不带 --write = 只打印将要写的 sig/modes，不动文件
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const TARGET = join(ROOT, 'tools/diff-ladder-claims.mjs');
const SIG = readFileSync(join(import.meta.dirname, process.env.LADDER_SIG || 'ladder-sig.txt'), 'utf8').trim();
if (!SIG.startsWith('lv:sparring:') || SIG.length < 120) {
  console.error('⛔ ladder-sig.txt 不像是 sig（先跑 np-test --part=ship-pool 抓"现算="那行）：' + SIG.slice(0, 40));
  process.exit(2);
}
const agg = execFileSync(process.execPath, [join(import.meta.dirname, 'ladder-agg.mjs')], { cwd: ROOT, encoding: 'utf8' });
const modes = {};
for (const line of agg.split('\n').slice(1)) {
  const c = line.split('\t');
  if (c.length < 6 || !c[1] || !c[1].includes('→')) continue;
  const [from, to] = c[1].split('→');
  const m = c[2].match(/^([+-]?[\d.]+)\s*±\s*([\d.]+)$/);
  if (!m) { console.error('⛔ 读不出配对差：' + line.slice(0, 60)); process.exit(2); }
  const d = Number(m[1]), se = Number(m[2]);
  const n = Number((c[5].match(/n=(\d+)/) || [0, 0])[1]);
  if (n < 2) { console.error('⛔ ' + c[0] + ' 只有 ' + n + ' 粒 seed，不足以给 SE ⇒ 整批没跑完，不写'); process.exit(2); }
  (modes[c[0]] = modes[c[0]] || []).push({ from, to, d, se, sep: !(d === 0 && se === 0) && Math.abs(d) >= 2 * se });
}
const EXPECT = ['pool:2p', 'pool:multi', 'pool:long', 'pool6:multi', 'pool6:long', 'pool7:multi', 'pool7:long',
  'pool8:multi', 'pool8:long', 'single:multi', 'single:long'];
const miss = EXPECT.filter(k => !modes[k] || modes[k].length !== 2);
if (miss.length) { console.error('⛔ 这些组没齐（每组要 2 对相邻档）：' + miss.join(' ‖ ')); process.exit(2); }

const src = readFileSync(TARGET, 'utf8');
function replaceBlock(text, headRe, replacement, label) {
  const m = text.match(headRe);
  if (!m) { console.error('⛔ 找不到 ' + label); process.exit(2); }
  const start = m.index;
  let i = text.indexOf('{', start), depth = 0, end = -1;
  for (; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}') { depth--; if (!depth) { end = i + 1; break; } }
  }
  if (end < 0) { console.error('⛔ ' + label + ' 的花括号不闭合'); process.exit(2); }
  return text.slice(0, start) + replacement + text.slice(end);
}
const body = '  modes: {\n' + EXPECT.map(k =>
  '    ' + JSON.stringify(k) + ': [\n' + modes[k].map(r =>
  '      { from: ' + JSON.stringify(r.from) + ', to: ' + JSON.stringify(r.to) + ', d: ' + r.d + ', se: ' + r.se + ', sep: ' + r.sep + ' }').join(',\n')
  + '\n    ]').join(',\n') + '\n  }';
let next = replaceBlock(src, /\bmodes:\s*\{/, body.replace(/^ {2}/, ''), 'modes 对象');
next = next.replace(/(\n {2}sig:\s*)'[^']*'/, "$1'" + SIG + "'");
if (!next.includes(SIG)) { console.error('⛔ sig 替换失败'); process.exit(2); }
next = next.replace(/(\n {2}measuredAt:\s*)'[^']*'/, "$1'2026-12-21'");
const SOURCE = "  source: '12-21 夜班 v2.4.2 四次同带顶替后的整批重测（`rulesFingerprint=a44c0862`，池 **20 枚 hard 10 ‖ soft 10**，名册 `V3-PFSP-C1-CANM/V3-V2-MINE-ARM/V3-V2-E3B-F60-W2/V3-STYL-MX8CN → V3-Q1221-M1B/M2C/M4/W2`）。"
  + "命令：`node tools/probe-diff-ladder.mjs --pool=1 --pairs=1 --games=1000 --n=<5|6|7|8|2> --mode=<multi|long> --seed=<77000…77007 逐粒分次跑>`，"
  + "聚合脚本 `docs/research/evidence-2026-12-21-night-p0/ladder-agg.mjs`（`LADDER_DIR=ladder-w3`，`d = 人类席夺冠率(to) − 夺冠率(from)`，**表内 = 逐 seed 配对差的均值 ± SE**，SE = 标准差(ddof=1)/√8）。"
  + "⚠ 本批换代的真因之一：`--seed` 只吃**单个整数**，写成 `--seed=77000..77007` 会被 `Number()` 变成 NaN，`mulberry32(NaN)` 静默退化成恒定序列桌（同命令单 seed 是 9.0/13.5/18.6，写成范围成 0.0/0.0/60.0）；"
  + "`tools/probe-diff-ladder.mjs` 已补 fail-fast。**凡用范围语法跑出的读数属另一张桌，不与本批混表**（AGENTS §8）。"
  + "`humanAnchor` 同批复算仍逐位 26.5% ⇒ 尺没换。'";
next = next.replace(/\n {2}source:\s*'[^']*'/, '\n' + SOURCE);
if (!next.includes('12-21 夜班 v2.4.2')) { console.error('⛔ source 替换失败'); process.exit(2); }

console.log('将要写：sig 长度 ' + SIG.length + ' ‖ modes 组数 ' + Object.keys(modes).length + ' ‖ 行数 ' + Object.values(modes).reduce((a, b) => a + b.length, 0));
for (const k of EXPECT) console.log('  ' + k + ' :: ' + modes[k].map(r => r.from + '→' + r.to + ' d=' + r.d + ' ±' + r.se + (r.sep ? ' 分得开' : ' 判并列/翻序')).join('  ‖  '));
if (!process.argv.includes('--write')) { console.log('（dry：没写文件）'); process.exit(0); }
writeFileSync(TARGET, next);
/* AGENTS §22：手术类编辑后立刻 `node --check`，别等门跑在坏文件上（本班第一版就是因为替换掉的 `source`
 *   少了收尾单引号，文件语法直接坏掉，而 `node --check` 是唯一能当场抓住它的尺）。 */
try {
  execFileSync(process.execPath, ['--check', TARGET], { cwd: ROOT, stdio: 'pipe' });
} catch (e) {
  console.error('⛔ 写完的 ' + TARGET + ' 语法不过 ⇒ 已当场报错，别让门跑在坏文件上：\n'
    + String(e.stderr || e.message).split('\n').slice(0, 6).join('\n'));
  process.exit(2);
}
console.log('✔ 已写 ' + TARGET + '（node --check 过）');
