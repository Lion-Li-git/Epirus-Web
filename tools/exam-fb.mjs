#!/usr/bin/env node
/* exam-fb.mjs —— 第 5 个考卷格：**对「只攒钱」桌面的清场能力**（11-08 立 · 用户令）
 *
 * 为什么要有它（实测，不是推测）：
 *   2.0 线的高分是**反射墙**打出来的 —— CTRL2-Q-s7 对 4 个农民：reflect 91%、伤害 0.30/局；
 *   PASS2C-Q-s13：reflect 75%、伤害 **0.00/局**、47 回合五个人一起被终局收缩磨到 0。考卷池 28 个脚本
 *   全是会打人的 ⇒ 墙把伤害弹回去就赢；而 12 线门的场B（对面只攒钱不动时能不能收人）它们是 0.00。
 *   ⇒ 「强」和「会打」在这条线上被两种桌面分开了，考卷侧必须补一格被动桌，否则龟壳会一直拿高分。
 *
 * 判据与门**同源**：直接调 audit-lib 的 aggressionProfile（feasibilityOf 的场A/场B 就是它的输出），
 *   不再另写一份"怎么数清场"。规矩：两处各写一遍 = 训出和量出来不是一套规则（本仓栽过六次）。
 *
 * 用法：node tools/exam-fb.mjs --packs=a.js,b.bak [--base=base.bak] [--tol=0] [--games=100] [--mode=multi|long] [--out=x.tsv]
 *   （--base 给出同 seed 配对的场B 清场差；softRegress 只记录，不改变退出码）
 *   （--games 缺省 100 = 门那一档的样本量；别拿 20 局的数当结论，G/清场在小样本下系统性偏低）
 * 退出码：0 = 跑完 ‖ 2 = 读不出包/参数
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { sandbox, loadChamp, aggressionProfile, rejectUnknownFlags, fieldBPair } from './audit-lib.mjs';

rejectUnknownFlags(process.argv.slice(2), ['packs', 'base', 'tol', 'games', 'out', 'mode'], 'exam-fb');

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const PACKS = String(arg('packs', '')).split(',').map(s => s.trim()).filter(Boolean);
const BASE = String(arg('base', '')).trim();
const TOL = Math.max(0, Number(arg('tol', 0)) || 0);
const GAMES = Number(arg('games', 100));
const OUT = arg('out', '');
const MODE = arg('mode', 'multi');   /* 与门同口径：场A/场B 在哪张桌上量 */
if (!PACKS.length) { console.error('用法：node tools/exam-fb.mjs --packs=a.js,b.bak [--base=base.bak] [--tol=0] [--games=100] [--out=x.tsv]'); process.exit(2); }

const W = sandbox();
const measure = (f) => {
  const params = loadChamp(W, f);
  if (!params) throw new Error('读不出包：' + f);
  const r = aggressionProfile(W, params, GAMES, { mode: MODE });
  const id = f.replace(/^.*[\\/]/, '').replace(/\.(bak|js)$/, '');
  return { id, path: f, fieldA: r.fieldA ? r.fieldA.atk : null, fieldB: r.fieldB ? r.fieldB.clearedPerGame : null,
    dealt: r.fieldA ? r.fieldA.dealtPerGame : null, winB: r.fieldB ? r.fieldB.winRate : null };
};
let baseRow = null;
if (BASE) {
  try { baseRow = measure(BASE); }
  catch (e) { console.error('⛔ ' + e.message); process.exit(2); }
  console.log('BASE ' + baseRow.id + ' 场B 清场 ' + (baseRow.fieldB === null ? '-' : baseRow.fieldB.toFixed(2)) + '/局');
}
const rows = [];
for (const f of PACKS) {
  let x;
  try { x = measure(f); }
  catch (e) { console.error('⛔ ' + e.message); process.exit(2); }
  if (baseRow) {
    const pair = fieldBPair(baseRow.fieldB, x.fieldB, TOL);
    x.baseFieldB = pair.base; x.deltaFieldB = pair.delta; x.softRegress = pair.regress;
  }
  rows.push(x);
  console.log(x.id.padEnd(18) + ' 场A 还手 ' + (x.fieldA * 100).toFixed(1) + '%  场B 清场 ' + (x.fieldB === null ? '-' : x.fieldB.toFixed(2)) + '/局' +
    (baseRow ? '  Δ清场 ' + (x.deltaFieldB === null ? '-' : (x.deltaFieldB >= 0 ? '+' : '') + x.deltaFieldB.toFixed(2)) +
      (x.softRegress ? '  SOFT_REGRESS' : '  OK') : '') +
    '  被围殴时伤害/局 ' + (x.dealt === null ? '-' : x.dealt.toFixed(2)) + '  对农民桌胜率 ' + (x.winB === null ? '-' : (x.winB * 100).toFixed(0) + '%'));
}
if (OUT) {
  const head = ['id', 'path', 'fieldA', 'fieldB', 'dealtPerGame', 'winB', 'baseFieldB', 'deltaFieldB', 'softRegress'];
  writeFileSync(OUT, head.join('\t') + '\n' + rows.map(r => head.map(k => r[k] == null ? '' : r[k]).join('\t')).join('\n') + '\n');
  console.log('写 ' + OUT);
}