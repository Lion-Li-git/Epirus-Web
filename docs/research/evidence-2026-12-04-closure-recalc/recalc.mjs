/* 闭环两条线抬级后的全池重算（2026-12-04 用户裁定：珠 花/得 ≥50%、天火 席局闭环 ≥75%）
 *
 * 只读量具：数据真源 = champion-map/data/skill-report/<id>.json（在册 36 枚，fp 2c3a6ca8）。
 * 不改 bundle、不重跑对局。口径注意：
 *   · 这里的 花/得 来自 Stage 1 的 **120 格累计**（bead.elecSpent+boomSpent / gained），
 *     而 promote 第 6 道吃的是 chargeProfile 的 **40 局长程** —— 两台尺，别混引（AGENTS §8）。
 *   · loopRate / landRate 与 tools/firestorm-closure.mjs 同列同名，直接可比。
 *
 * 用法：node docs/research/evidence-2026-12-04-closure-recalc/recalc.mjs [--out=同目录]
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEAD_LOOP_MIN_SPENT, FS_LOOP_MIN_RATE } from '../../../tools/audit-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(k.length + 3) : d; };
const OUT = arg('out', dirname(fileURLToPath(import.meta.url)));
const RARE = ['proto', 'cannon', 'armor', 'tank', 'miniT', 'taunt', 'transfer', 'mine', 'rod', 'firestorm', 'curse', 'laserEye', 'railgun', 'holo', 'purify', 'ring', 'bigT', 'dualGun', 'shift'];

const tsv = (f) => readFileSync(join(ROOT, f), 'utf8').replace(/\r/g, '').trim().split('\n');
const P = tsv('champion-map/data/page/pool-members.tsv');
const ph = P[0].split('\t'); const px = Object.fromEntries(ph.map((c, i) => [c, i]));

const rows = [];
for (const line of P.slice(1)) {
  const f = line.split('\t');
  const id = f[px.id], tier = f[px.tier];
  const p = join(ROOT, 'champion-map/data/skill-report', id + '.json');
  if (!existsSync(p)) { rows.push({ id, tier, missing: true }); continue; }
  const j = JSON.parse(readFileSync(p, 'utf8'));
  const s1 = j.stage1 || {};
  const cs = s1.curseStats || {};
  const bd = s1.bead || {};
  const cov = s1.coverage || {};
  const gain = (bd.elecGained || 0) + (bd.boomGained || 0);
  const spent = (bd.elecSpent || 0) + (bd.boomSpent || 0);
  const exp = (bd.elecExpired || 0) + (bd.boomExpired || 0);
  const stick = cs.curseOk || 0, land = cs.curseLanded || 0;
  rows.push({
    id, tier, fp: j.rulesFingerprint,
    stick, land, blocked: stick - land,
    landRate: stick > 0 ? land / stick : null,
    stickGames: cs.stickGames || 0, loopGames: cs.loopGames || 0,
    loopRate: (cs.stickGames || 0) > 0 ? (cs.loopGames || 0) / cs.stickGames : null,
    boom: cs.firestormOk || 0, legal: cs.fsLegalDecisions == null ? null : cs.fsLegalDecisions,
    gained: gain, spent, expired: exp,
    spentRate: gain > 0 ? spent / gain : null, wasteRate: gain > 0 ? exp / gain : null,
    beadClosed: gain > 0 ? (spent / gain >= BEAD_LOOP_MIN_SPENT) : 'NA',
    fsClosed: stick > 0 ? ((cs.loopGames || 0) / Math.max(1, cs.stickGames) >= FS_LOOP_MIN_RATE && (cs.stickGames || 0) > 0) : 'NA',
    cov: RARE.filter((k) => (cov[k] || 0) > 0),
    covN: RARE.filter((k) => (cov[k] || 0) > 0).map((k) => k + ':' + cov[k])
  });
}

const pct = (v) => v == null ? '—' : (100 * v).toFixed(0) + '%';
const sorted = (a) => a.slice().sort((x, y) => x - y);
const quant = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(p * (a.length - 1)))] : null;
const say = (...a) => console.log(...a);

say('判定线：珠 花/得 ≥' + (100 * BEAD_LOOP_MIN_SPENT) + '% ‖ 天火 席局闭环 ≥' + (100 * FS_LOOP_MIN_RATE) + '%（分母=落地的贴所在席局）');
say('指纹集合：' + Object.keys(rows.reduce((m, r) => { if (r.fp) m[r.fp] = 1; return m; }, {})).join(' ') + ' ‖ 枚数 ' + rows.length);
say('');
say('=== 逐枚 ===');
say('ID'.padEnd(22) + '带'.padEnd(6) + '贴手'.padStart(6) + '挡下'.padStart(6) + '落地率'.padStart(8) + '席局'.padStart(7) + '闭环'.padStart(8) + ' 天火判定  ' +
  '得珠'.padStart(6) + '花'.padStart(6) + '花/得'.padStart(7) + ' 珠判定');
for (const r of rows) {
  if (r.missing) { say(r.id + '  ⛔ 缺报告'); continue; }
  say(r.id.padEnd(22) + r.tier.padEnd(6) + String(r.stick).padStart(6) + String(r.blocked).padStart(6) + pct(r.landRate).padStart(8) +
    String(r.stickGames).padStart(7) + pct(r.loopRate).padStart(8) + ('  ' + (r.fsClosed === 'NA' ? 'NA' : r.fsClosed ? '✓' : '✗')).padStart(10) +
    String(r.gained).padStart(6) + String(r.spent).padStart(6) + pct(r.spentRate).padStart(7) + '  ' + (r.beadClosed === 'NA' ? 'NA' : r.beadClosed ? '✓' : '✗'));
}

const has = rows.filter((r) => !r.missing);
const beadV = sorted(has.filter((r) => r.spentRate != null).map((r) => r.spentRate));
const wasteV = sorted(has.filter((r) => r.wasteRate != null).map((r) => r.wasteRate));
const beadPass = has.filter((r) => r.beadClosed === true);
const beadFail = has.filter((r) => r.beadClosed === false);
say('');
say('=== 珠（花/得 ≥' + (100 * BEAD_LOOP_MIN_SPENT).toFixed(0) + '%）===');
say('过 ' + beadPass.length + ' 枚 ‖ 不过 ' + beadFail.length + ' 枚 ‖ 无珠账(NA) ' + has.filter((r) => r.beadClosed === 'NA').length + ' 枚');
say('分布 n=' + beadV.length + '：P10 ' + pct(quant(beadV, 0.1)) + ' ‖ 中位 ' + pct(quant(beadV, 0.5)) + ' ‖ P90 ' + pct(quant(beadV, 0.9)) +
  ' ‖ min ' + pct(beadV[0]) + ' ‖ max ' + pct(beadV[beadV.length - 1]));
say('废/得：中位 ' + pct(quant(wasteV, 0.5)) + ' ‖ P10 ' + pct(quant(wasteV, 0.1)) + ' ‖ P90 ' + pct(quant(wasteV, 0.9)));
say('不过的按升序：' + beadFail.map((r) => r.id + '(' + r.tier + ',' + pct(r.spentRate) + ',废' + pct(r.wasteRate) + ')').join(' ‖ '));
say('带内：hard 过 ' + beadPass.filter((r) => r.tier === 'hard').length + '/16 ‖ soft 过 ' + beadPass.filter((r) => r.tier === 'soft').length + '/20');
/* 分母地板（AGENTS「分母不足只写读不出，不写无响应」）：得珠个位数的枚，花/得是噪声不是行为。 */
const thin = has.filter((r) => r.gained < 20);
say('⚠ 得珠 <20 的 ' + thin.length + ' 枚（花/得不可判，别计入"囤死"名单）：' +
  thin.map((r) => r.id + '(得' + r.gained + ',' + pct(r.spentRate) + ')').join(' ‖ '));
const beadFailReal = beadFail.filter((r) => r.gained >= 100);
say('未过线且分母够（得珠 ≥100）' + beadFailReal.length + ' 枚 = 真囤积户：' +
  beadFailReal.sort((a, b) => a.spentRate - b.spentRate).map((r) => r.id + '(' + r.tier + ',' + pct(r.spentRate) + ' = ' + r.spent + '/' + r.gained + ',废' + r.expired + ')').join(' ‖ '));

const fsPass = has.filter((r) => r.fsClosed === true);
/* 重贴门槛 20（不是 50）：`DR-R3E` 贴 48 手 / 0 引爆正是 A 类病灶，卡在 50 就被漏掉了 */
const sticky = has.filter((r) => r.stick >= 20);
say('');
say('=== 天火贴爆（席局闭环 ≥' + (100 * FS_LOOP_MIN_RATE).toFixed(0) + '%）===');
say('过 ' + fsPass.length + ' 枚：' + fsPass.map((r) => r.id + '(' + r.tier + ',' + pct(r.loopRate) + ',贴' + r.stick + ')').join(' ‖ '));
say('从不贴(NA) ' + has.filter((r) => r.fsClosed === 'NA').length + ' 枚 ‖ 贴手<50 的轻贴 ' + (has.filter((r) => r.stick > 0 && r.stick < 50).length) + ' 枚');
say('重贴（贴手 ≥20）' + sticky.length + ' 枚里闭环 ' + sticky.filter((r) => r.fsClosed === true).length + ' / 未闭环 ' + sticky.filter((r) => r.fsClosed === false).length);
say('未闭环的重贴：' + sticky.filter((r) => r.fsClosed === false).map((r) => r.id + '(' + r.tier + ',贴' + r.stick + ',落地' + pct(r.landRate) + ',闭环' + pct(r.loopRate) + ',爆手' + r.boom + ',天火覆盖' + ((r.cov.indexOf('firestorm') >= 0) ? '有' : '0') + ')').join(' ‖ '));
say('');
say('被挡贴量排序（贴手 − 落地，前 12 重贴枚）：');
const byBlock = sticky.slice().sort((a, b) => b.blocked - a.blocked);
for (let i = 0; i < 12; i++) {
  const x = byBlock[i];
  if (!x) break;
  say('  ' + x.id.padEnd(22) + x.tier.padEnd(6) + '被挡 ' + String(x.blocked).padStart(5) + ' / 贴 ' + String(x.stick).padStart(5) +
    ' ‖ 落地率 ' + pct(x.landRate) + ' ‖ 席局闭环 ' + pct(x.loopRate) + ' ‖ 天火覆盖' + (x.cov.indexOf('firestorm') >= 0 ? '有' : ' 0'));
}
/* 两类未闭环分开 —— 判据用「本包占不占天火覆盖（Stage 1 天火 >0 格）」，不是「爆手是否 >0」
 * （后者会让 158 贴只爆 1 手的 `PGW64-FIRE-C3-PPO` 混进 B 类）：
 *   A 类 = 贴手 ≥20 ∧ 席局闭环 <线 ∧ **Stage 1 天火 0 格** ⇒ 这批符咒没有稳定的引爆器，它永远过不了 75%；
 *          另一条路是教它天火，但 firestorm 10/36 已达标、用户明说"天火数量够" ⇒ 队列 A = 把贴贴训没。
 *   B 类 = 占天火覆盖、落地率却 <50% ⇒ 病是"贴谁/何时贴"（目标选择），不是"贴太多"；
 *          METHODOLOGY §153（LE-SURG A1–A4）已定案这条线停，本批不动。 */
const noFs = has.filter((r) => r.stick >= 20 && r.fsClosed === false && r.cov.indexOf('firestorm') < 0).sort((a, b) => b.stick - a.stick);
const blindButBoom = has.filter((r) => r.stick >= 50 && r.boom > 0 && (r.landRate || 0) < 0.50).sort((a, b) => b.blocked - a.blocked);
const otherFail = has.filter((r) => r.stick >= 20 && r.fsClosed === false && r.cov.indexOf('firestorm') >= 0 && (r.landRate || 0) >= 0.50);
say('');
say('=== A 类「贴手 ≥20 ∧ 未闭环 ∧ Stage1 天火 0 格」（没有稳定引爆器，这批符咒到不了 75%）' + noFs.length + ' 枚 ===');
for (const r of noFs) {
  say('  ' + r.id.padEnd(22) + r.tier.padEnd(6) + '贴 ' + String(r.stick).padStart(4) + '（落地 ' + pct(r.landRate) + '·爆手 ' + String(r.boom).padStart(2) +
    '·机会 ' + (r.legal == null ? '—' : r.legal) + '） ‖ 卖点 ' + r.covN.slice(0, 5).join(' '));
}
const curseCells = (r) => { const hit = r.covN.filter((s) => s.indexOf('curse:') === 0)[0]; return hit ? hit.slice(6) : '0'; };
say('  合计浪费的贴手：' + noFs.reduce((s, r) => s + r.stick, 0) + ' ‖ curse 覆盖格：' + noFs.map((r) => r.id + '=' + curseCells(r)).join(' '));
say('');
say('=== B 类「带天火、引爆得起来但大半被挡」（贴手 ≥50 ∧ 爆手>0 ∧ 落地率<50%）' + blindButBoom.length + ' 枚 —— §153 已定案，本批不动 ===');
for (const r of blindButBoom) {
  say('  ' + r.id.padEnd(22) + r.tier.padEnd(6) + '被挡 ' + String(r.blocked).padStart(4) + '/' + String(r.stick).padStart(4) +
    ' ‖ 闭环 ' + pct(r.loopRate) + ' ‖ 卖点 ' + r.covN.slice(0, 5).join(' '));
}
say('');
say('=== C 类「带天火、落地率不差、却仍未过线」' + otherFail.length + ' 枚 ===');
for (const r of otherFail) say('  ' + r.id.padEnd(22) + r.tier.padEnd(6) + '贴 ' + r.stick + ' 落地 ' + pct(r.landRate) + ' 闭环 ' + pct(r.loopRate) + ' 爆手 ' + r.boom);
say('');
say('=== 稀有技能覆盖（在册 36 枚，coverage>0）===');
const counts = RARE.map((k) => ({ k, n: has.filter((r) => r.cov.indexOf(k) >= 0).length, hard: has.filter((r) => r.cov.indexOf(k) >= 0 && r.tier === 'hard').length }))
  .filter((c) => c.n > 0).sort((a, b) => a.n - b.n);
for (const c of counts) say('  ' + c.k.padEnd(11) + String(c.n).padStart(3) + '/36  (hard ' + c.hard + ')');

const head = ['pack_id', 'tier', 'rulesFingerprint', 'curseOk', 'curseLanded', 'blocked', 'landRate', 'stickGames', 'loopGames', 'loopRate',
  'firestormOk', 'fsLegalDecisions', 'beadClosed_v1204', 'firestormClosed_v1204', 'beadGained', 'beadSpent', 'beadExpired', 'spentRate', 'wasteRate', 'rareCover'];
const out = [head.join('\t')];
for (const r of has) out.push([r.id, r.tier, r.fp, r.stick, r.land, r.blocked,
  r.landRate == null ? '' : r.landRate.toFixed(6), r.stickGames, r.loopGames,
  r.loopRate == null ? '' : r.loopRate.toFixed(6), r.boom, r.legal == null ? '' : r.legal,
  r.beadClosed === 'NA' ? 'NA' : r.beadClosed ? '1' : '0', r.fsClosed === 'NA' ? 'NA' : r.fsClosed ? '1' : '0',
  r.gained, r.spent, r.expired, r.spentRate == null ? '' : r.spentRate.toFixed(6), r.wasteRate == null ? '' : r.wasteRate.toFixed(6),
  r.covN.join(' ')].join('\t'));
writeFileSync(join(OUT, 'closure-recalc.tsv'), out.join('\n') + '\n');
console.log('已落盘：' + join(OUT, 'closure-recalc.tsv') + '（' + has.length + ' 行 + 表头）');
