/* shot.mjs —— 无头复验查看器的两条腿：截图 + 页内断言（§E337）。
 *
 * 为什么要有这份工具（本仓踩过的形状）：查看器的病**几乎全都只在交互里现形**
 *   （悬停串行、点选后全暗、进 3D 变小），而"看着截图说改好了"证明不了这些。
 *   browser-use 那类受控标签常常没有视口（实测 canvas 1×1 ⇒ 布局数学整个是假的），
 *   所以判据只能是：**自己起一个有窗口的无头 Chrome**，要么截图给人看，要么让页面自己把断言写进 DOM。
 *
 * 用法：
 *   node champion-map/shot.mjs --hash=mode=tree&3d=1 --out=docs/artifacts/e337-out/tree-3d.png
 *   node champion-map/shot.mjs --hash=mode=tree&check=1 --dump            # 打印页内自检结果（不截图）
 *   退出码：0 = 断言全过（或没要断言）‖ 1 = 有 FAIL ‖ 2 = 浏览器没跑出结果（宁可红也不许假绿）
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(p => existsSync(p));
if (!CHROME) { console.error('⛔ 没找到 Chrome/Edge ⇒ 无头复验跑不了（别改成"只看代码就算过"）'); process.exit(2); }

const arg = (k, d) => { const a = process.argv.find(x => x.indexOf('--' + k + '=') === 0); return a ? a.slice(('--' + k + '=').length) : d; };
const DUMP = process.argv.indexOf('--dump') >= 0;
const HASH = arg('hash', '');
const WIN = arg('win', '1600,900');
const BUDGET = arg('budget', '12000');
/* `--html=<路径>`：把同一套页内自检跑到**另一份 HTML** 上 —— 为的是变异证明不必动活跃产物。
 *   10-13 补这条的缘由：`cohBad` 那一支页内自检从写下来只跑到"绿"，没单独造过违反态
 *   （§E596 那笔在册欠账，`docs/GATE-AUDIT-2026-10-12.md` §十九 也点了名）⇒ 要造就得改一份页面；
 *   改在副本上跑，`champion-map/index.html` 一个字节都不动。 */
const HTML = resolve(arg('html', join(HERE, 'index.html')));
const PAGE = 'file:///' + HTML.replace(/\\/g, '/') + (HASH ? '#' + HASH : '');
const OUT = DUMP ? '' : resolve(arg('out', join(HERE, 'shot.png')));
if (!DUMP && !OUT) { console.error('⛔ 既没给 --out 也没给 --dump'); process.exit(2); }
if (!DUMP) { const d = dirname(OUT); if (!existsSync(d)) mkdirSync(d, { recursive: true }); }

/* 每次独立 profile：并发跑两个无头 Chrome 会共用默认 profile 而互相掐死（本仓并发改造那节的教训）。
 * 2026-12-13：加 --profile=<tag> —— map-selfcheck 的四个视图现在**并发**跑（原来串行 4 次 Chrome，95 秒）；
 *   没有独立 tag 时四个进程会抢同一个 chrome-profile-d，profile 锁互掐。默认 tag 仍是 d/s，单跑行为不变。 */
const prof = join(ROOT, 'docs', 'artifacts', 'e337-out', 'chrome-profile');
const tag = String(arg('profile', DUMP ? 'd' : 's')).replace(/[^A-Za-z0-9_-]/g, '_') || 'd';
const profile = prof + '-' + tag;
if (existsSync(profile)) { try { rmSync(profile, { recursive: true, force: true }); } catch (e) { /* 上一份还在退出 ⇒ 下面用带时间戳的新目录 */ } }
const userDataDir = existsSync(profile) ? (profile + '-' + Date.now()) : profile;

const flags = ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
  '--force-device-scale-factor=1', '--window-size=' + WIN, '--user-data-dir=' + userDataDir,
  '--virtual-time-budget=' + BUDGET, '--run-all-compositor-stages-before-draw'];
if (DUMP) flags.push('--dump-dom'); else flags.push('--screenshot=' + OUT);
flags.push(PAGE);

const r = spawnSync(CHROME, flags, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
if (r.error) { console.error('⛔ 起浏览器失败：' + r.error.message); process.exit(2); }

if (DUMP) {
  const html = r.stdout || '';
  const m = /<div id="selftest"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  if (!m) { console.error('⛔ 页面没落 #selftest ⇒ 断言根本没跑（这不是"通过"，是没跑）。hash=' + HASH); process.exit(2); }
  const txt = m[1].replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
  console.log(txt);
  /* 只数**逐条断言行**（行首 PASS/FAIL）。第一版顺手 grep 整段文本，把页眉那句"9 PASS / 2 FAIL"
   *   也算进来了 ⇒ 报出 10/3，一个谁都没跑过的数。计数也要有出处。 */
  const lines = txt.split('\n').map(s => s.trim());
  const fails = lines.filter(s => /^FAIL\b/.test(s));
  const skips = lines.filter(s => /^SKIP\b/.test(s)).length;
  console.log('\n断言：' + lines.filter(s => /^PASS\b/.test(s)).length + ' PASS ‖ ' + fails.length + ' FAIL' + (skips ? ' / ' + skips + ' SKIP（判不动，见各行理由）' : ''));
  if (fails.length) console.log(fails.map(s => '  ' + s).join('\n'));
  if (!lines.some(s => /^(PASS|FAIL)\b/.test(s))) { console.error('⛔ 一条断言都没跑（这不是全绿）'); process.exit(2); }
  process.exit(fails.length ? 1 : 0);
}
if (!existsSync(OUT)) { console.error('⛔ 截图没落盘（' + OUT + '）‖ stderr: ' + (r.stderr || '').slice(0, 300)); process.exit(2); }
console.log('已截 ' + OUT + '（' + WIN + ' ‖ hash=' + HASH + ' ‖ ' + statSync(OUT).size + ' 字节）');
