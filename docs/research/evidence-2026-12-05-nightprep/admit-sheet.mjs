/* docs/research/evidence-2026-12-05-nightprep/admit-sheet.mjs —— 候选入池记分表（D-39 四条 + D-38 六环的同一张表）
 *
 * 为什么要有它：今晚手写了七八次"逐键对照 + 考卷 + Arena B + 闭环"的同一段分析，每次都要现拼，
 *   漏一列就会把"键长出来了"当成"可以入池"（P4/P6 三臂就是这么看着像成功的）。
 *   这张表把判据固定成列，任何候选都走同一份，缺读数就印 `未量` 而不是猜。
 *
 * 用法：node admit-sheet.mjs --pairs=<臂报告.json:对照枚id或报告.json>[,…] [--id=<臂名>]
 *      [--swap=退役id:臂报告.json]   # 附带跑一遍 coverage-whatif 的池账
 * 退出码：0 ‖ 2 = 输入不齐（报告缺失、对照认不出）
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..');
const flag = (n, d) => { const h = process.argv.find((a) => a.startsWith('--' + n + '=')); return h ? h.split('=').slice(1).join('=') : d; };
const PAIRS = flag('pairs', '').split(',').map((s) => s.trim()).filter(Boolean);
const SWAP = flag('swap', '');
if (!PAIRS.length) { console.error('⛔ 需要 --pairs=<臂报告.json:对照报告或池内枚id>[,…]'); process.exit(2); }
const SCARCE = ['armor', 'tank', 'cannon', 'proto', 'miniT', 'mine', 'transfer', 'taunt'];
const FLOOR = { armor: 10, tank: 10, cannon: 7, proto: 7, miniT: 7, mine: 7, transfer: 7, taunt: 7, firestorm: 7, laserEye: 7 };

function load(p) {
  const f = p.includes('/') ? resolve(ROOT, p) : join(ROOT, 'champion-map/data/skill-report', p + '.json');
  if (!existsSync(f)) { console.error('⛔ 报告不在盘上：' + f); process.exit(2); }
  return JSON.parse(readFileSync(f, 'utf8'));
}
const stage1 = (o) => { if (!o.stage1 || !o.stage1.coverage) { console.error('⛔ 这份报告没有 stage1.coverage：' + (o.id || '?')); process.exit(2); } return o.stage1; };
const closer = (s, which, min) => { const c = s.closure && s.closure[which]; return !!(c && c.rate != null && c.rate >= min); };
const one = (args) => { try { return execFileSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }); } catch (e) { return String(e.stdout || e.message); } };

for (const pr of PAIRS) {
  const [ap, bp] = pr.split(':');
  if (!ap || !bp) { console.error('⛔ --pairs 格式是 臂报告:对照（池内枚 id 或报告路径）：' + pr); process.exit(2); }
  const A = load(ap), B = load(bp), s1A = stage1(A), s1B = stage1(B);
  const keys = [...new Set(Object.keys(s1A.coverage).concat(Object.keys(s1B.coverage)))].sort();
  const gained = SCARCE.filter((k) => (s1B.coverage[k] || 0) === 0 && (s1A.coverage[k] || 0) > 0);
  const erased = keys.filter((k) => (s1B.coverage[k] || 0) > 0 && (s1A.coverage[k] || 0) === 0);
  const scarceD = SCARCE.map((k) => (s1A.coverage[k] || 0) - (s1B.coverage[k] || 0));
  console.log('\n==== ' + (A.id || ap) + '   vs   ' + (B.id || bp) + ' ====');
  console.log('① 目标键        : ' + SCARCE.map((k, i) => (scarceD[i] ? k + ' ' + (s1B.coverage[k] || 0) + '→' + (s1A.coverage[k] || 0) : null)).filter(Boolean).join('  '));
  console.log('   新增缺口键    : ' + (gained.join(',') || '无') + '   ⇒ 池计数 ' + (gained.length ? '+' + gained.length : '±0'));
  console.log('② 被清零的键    : ' + (erased.filter((k) => FLOOR[k]).join(',') ? '⛔' + erased.filter((k) => FLOOR[k]).join(',') : '无')
    + (erased.filter((k) => !FLOOR[k]).length ? '（边角键：' + erased.filter((k) => !FLOOR[k]).join(',') + '）' : ''));
  console.log('③ Stage-1 win   : ' + ((s1A.winRate || 0) * 100).toFixed(2) + '% vs ' + ((s1B.winRate || 0) * 100).toFixed(2) + '%  Δ' + (((s1A.winRate || 0) - (s1B.winRate || 0)) * 100).toFixed(2)
    + ' ‖ 并集 ' + s1A.unionN + ' vs ' + s1B.unionN);
  console.log('   闭环          : 臂 珠' + (closer(s1A, 'charge', 0.5) ? '✔' : '✗') + ' 火' + (closer(s1A, 'firestorm', 0.75) ? '✔' : '✗')
    + ' ‖ 母本 珠' + (closer(s1B, 'charge', 0.5) ? '✔' : '✗') + ' 火' + (closer(s1B, 'firestorm', 0.75) ? '✔' : '✗')
    + (closer(s1B, 'charge', 0.5) && !closer(s1A, 'charge', 0.5) ? '  ⇒ ⚠ 赔一枚珠闭环包' : ''));
  /* 12-19 修：原来写 resolve(ROOT, flag("pack",""))，没传 --pack 时它等于仓库根目录 ⇒ existsSync 为真
   *   ⇒ 拿空 --pack 去叫 promote-champion2p，而那个工具的**空 pack 就是写盘模式**（给线上 2P 兜底包改过戳）。
   *   现在空值一律判"没给包"。 */
  const PACKARG = flag('pack', '');
  const packPath = PACKARG ? resolve(ROOT, PACKARG) : '';
  const hasPack = packPath !== '';
  console.log('④ 2P 考卷       : ' + (hasPack ? (() => {
    const s = one(['tools/promote-champion2p.mjs', '--pack=' + PACKARG, '--games=40', '--json']);
    const line = String(s).split('\n').find((l) => l.startsWith('@@JSON@@'));
    if (!line) return '读不出';
    const j = JSON.parse(line.slice(8));
    return (j.avg * 100).toFixed(2) + '% 最差 ' + (j.min * 100).toFixed(1) + '% ' + (j.gateOk ? '过门' : '✗不过门')
      + ' 挂=' + Object.entries(j.per).filter(([, v]) => v <= 0.5).map(([k, v]) => k + ':' + (v * 100).toFixed(0)).join(',');
  })() : '未量（给 --pack= 才跑）'));
  console.log('⑤ Arena B 6 粒  : ' + (hasPack ? (() => {
    const s = one(['tools/arena-noise-floor.mjs', '--json', '--id=' + A.id, '--pack=' + PACKARG]);
    const j = JSON.parse(String(s).split('\n').filter((l) => l.startsWith('{'))[0]);
    return (j.med >= 0 ? '+' : '') + j.med.toFixed(2) + 'pt（极差 ' + j.spread.toFixed(2) + '）';
  })() : '未量'));
}

if (SWAP) {
  console.log('\n==== 池账（coverage-whatif） ====');
  console.log(one(['docs/research/evidence-2026-12-05-nightprep/coverage-whatif.mjs', '--swap=' + SWAP]).replace(/^/gm, '  '));
}
