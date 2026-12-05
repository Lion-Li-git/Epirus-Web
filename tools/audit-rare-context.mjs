/* tools/audit-rare-context.mjs — 稀有技能“按局面使用”审计（只读，12-05）
 *
 * 输入是 tools/eval-5p.mjs --audit=1 产生的两份 JSONL（base / belief）。
 * 对每个稀有键，统计“可执行机会数 / 实际使用数”，并比较使用在同一套手写局面谓词内外的比例。
 * ⚠ 谓词是诊断用的启发式，不是规则真值；它们只回答“是否更集中在该条件下”，不单独当“正确性”判据。
 *
 * 用法：
 *   node tools/audit-rare-context.mjs --base=scratch/audit-base.jsonl --belief=scratch/audit-belief.jsonl [--out=summary.tsv]
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { rejectUnknownFlags } from './audit-lib.mjs';

const argv = process.argv.slice(2);
rejectUnknownFlags(argv, ['base', 'belief', 'out'], 'audit-rare-context');
const arg = (k, d) => { const a = argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const BASE = arg('base', 'scratch/audit-base.jsonl');
const BELIEF = arg('belief', 'scratch/audit-belief.jsonl');
const OUT = arg('out', '');

const RARE = ['proto','cannon','tank','armor','transfer','taunt','miniT','jinshield','laserEye','firestorm','ring','holo','bigT','mine','curse'];
const PRED = {
  proto: r => r.maxOppEp >= 2 || r.alive >= 4,
  tank: r => r.hp <= 2 || r.maxOppEp >= 2,
  armor: r => r.alive >= 3 || r.hp <= 2,
  transfer: r => r.hp <= 2 && r.maxOppHp > r.hp,
  cannon: r => r.ep >= 2 || (r.elec + r.boom) > 0,
  taunt: r => r.minOppHp <= 2,
  miniT: r => r.ring > 0 || r.ep >= 2,
  jinshield: r => r.hp <= 2,
  laserEye: r => r.maxOppBead > 0,
  firestorm: r => r.curse > 0,
  ring: r => r.ep >= 1,
  holo: r => r.alive >= 3,
  bigT: r => r.ep >= 5,
  mine: r => r.alive >= 4,
  curse: r => r.hp <= 2,
};
function load(f) {
  if (!existsSync(f)) throw new Error('读不到 ' + f + '（先用 eval-5p --audit=1 生成）');
  const ls = readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l));
  const stats = {};
  for (const k of RARE) stats[k] = { opp: 0, use: 0, condOpp: 0, condUse: 0 };
  for (const r of ls) {
    const legal = r.legalRare ? r.legalRare.split(',') : [];
    for (const k of legal) {
      const s = stats[k]; if (!s) continue;
      s.opp++;
      const c = PRED[k](r); if (c) s.condOpp++;
      if (r.key === k) { s.use++; if (c) s.condUse++; }
    }
  }
  return { n: ls.length, stats };
}
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '-';
const rows = [];
for (const [label, file] of [['base', BASE], ['belief', BELIEF]]) {
  const d = load(file);
  for (const k of RARE) {
    const s = d.stats[k];
    rows.push({ label, key: k, opp: s.opp, use: s.use, rate: pct(s.use, s.opp),
      condOpp: s.condOpp, condUse: s.condUse, condRate: pct(s.condUse, s.condOpp),
      outRate: pct(s.use - s.condUse, s.opp - s.condOpp), n: d.n });
  }
}
console.log('rows: base/belief 决策数 = ' + rows.find(r => r.label === 'base').n + ' / ' + rows.find(r => r.label === 'belief').n);
console.log(['label','key','opportunities','uses','useRate','condOpp','condUses','condRate','outRate'].join('\t'));
for (const r of rows) console.log([r.label, r.key, r.opp, r.use, r.rate, r.condOpp, r.condUse, r.condRate, r.outRate].join('\t'));
if (OUT) {
  writeFileSync(OUT, ['label\tkey\topportunities\tuses\tuseRate\tcondOpp\tcondUses\tcondRate\toutRate']
    .concat(rows.map(r => [r.label, r.key, r.opp, r.use, r.rate, r.condOpp, r.condUse, r.condRate, r.outRate].join('\t'))).join('\n') + '\n');
  console.log('wrote ' + OUT);
}
