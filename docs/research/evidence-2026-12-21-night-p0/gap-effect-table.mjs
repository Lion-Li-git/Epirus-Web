// 分带「会用 + 有效」缺口表（PLAN-2026-12-20-night-qoder §二之三 的口径落地）
// 尺：champion-map/data/skill-report/<id>.json 的 stage1.coverage / totalUses / perCast
// 三条纪律（都在代码里，不只在注释里）：
//   A. 只有 kind='abs' 的键才出"有效票"；kind='rel' 的尺子自己声明"不配当绝对合格线"（tools/defense-quality.mjs:72-74）⇒ 只记录分布。
//   B. 门槛要有分辨力：过线率 0% 或 100% ⇒ 打 ⚠ 并降级为记录尺（不许拿一条全员红/全员绿的线当闸）。
//   C. 一票要剂量可信：totalUses >= 20（沿用 pool-skill-report.mjs:118 closureRow 的在册可信线）。
// 用法：node docs/research/evidence-2026-12-21-night-p0/gap-effect-table.mjs [--pool=<tsv>] [--detail] [--keys=a,b]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const POOL = arg('pool', 'champion-map/data/page/pool-members.tsv');
const DIR = join(ROOT, 'champion-map', 'data', 'skill-report');

const T1 = ['ji', 'gun', 'sword', 'snipe', 'guard', 'reflect', 'bagua'];
const T2 = ['ring', 'bigT', 'railgun', 'tank'];
const T4 = ['rod', 'purify', 'dualGun', 'mirror'];

// kind: abs = 分母含卡面上限或语义是"每手兑现率"，可判绝对票；rel = 只配相对排序；none = 无尺
const RULER = {
  railgun: { kind: 'abs', f: 'effectRate', bar: 50, why: 'Σ电伤/(2×手)' },
  bigT: { kind: 'abs', f: 'effectRate', bar: 50, why: 'Σ伤/(2.5×手)' },
  mine: { kind: 'abs', f: 'effectRate', bar: 50, why: 'Σ归因伤/(1.5×手)' },
  dualGun: { kind: 'abs', f: 'effectRate', bar: 50, why: 'Σ伤/(1.5×手)' },
  purify: { kind: 'abs', f: 'effectRate', bar: 50, why: '真实解控/手' },
  taunt: { kind: 'abs', f: 'effectRate', bar: 50, why: '(违约罚+逼攻)/手' },
  mirror: { kind: 'abs', f: 'effectRate', bar: 50, why: '有效复制/手' },
  rod: { kind: 'abs', f: 'effectRate', bar: 50, why: '(当回合反制+盾触发)/手' },
  proto: { kind: 'abs', f: 'effectRate', bar: 30, why: '点数/手（0.5|1|1 计分）' },
  holo: { kind: 'abs', f: 'netEffectRate', bar: 0, why: '净点数/手（白送扣分）' },
  tank: { kind: 'abs', f: 'effectRate', bar: 50, why: '伤/手' },
  sword: { kind: 'abs', f: 'effectRate', bar: 50, why: '伤/手' },
  snipe: { kind: 'abs', f: 'effectRate', bar: 50, why: '伤/手' },
  laserEye: { kind: 'abs', f: 'effectRate', bar: 50, why: 'score/手（上限≈1.5）' },
  cannon: { kind: 'abs', f: 'scaledEff', bar: 62.5, why: '62.5=收益打平自付' },
  drain: { kind: 'abs', f: 'successRate', bar: 50, why: '至少一半出手有兑现' },
  transfer: { kind: 'abs', f: 'effectRatePercent', bar: 40, why: 'Σ转走HP/手（可>100）' },
  miniT: { kind: 'abs', f: 'avgPoints', bar: 0.3, why: '点数/手' },
  ring: { kind: 'abs', f: '__ring', bar: 0, why: '断链率<=50 且 均链长>=1.5' },
  guard: { kind: 'rel', f: 'qualityRate' }, bagua: { kind: 'rel', f: 'qualityRate' },
  shift: { kind: 'rel', f: 'qualityRate' }, reflect: { kind: 'rel', f: 'qualityRate' },
  jinshield: { kind: 'rel', f: 'qualityRate' }, armor: { kind: 'rel', f: 'qualityRate' },
  ji: { kind: 'none' }, gun: { kind: 'none' }, firestorm: { kind: 'none' },
  curse: { kind: 'none' }, charge: { kind: 'none' },
};

const lines = readFileSync(join(ROOT, POOL), 'utf8').replace(/\r/g, '').split('\n').filter(x => x.trim() && !x.startsWith('#'));
const hd = Object.fromEntries(lines[0].split('\t').map((c, i) => [c, i]));
const members = lines.slice(1).map(l => { const c = l.split('\t'); return { id: c[hd.id], tier: c[hd.tier] }; });
const bands = { hard: members.filter(m => m.tier === 'hard'), soft: members.filter(m => m.tier === 'soft') };

const docs = {};
const stale = [];
for (const m of members) {
  const j = JSON.parse(readFileSync(join(DIR, m.id + '.json'), 'utf8'));
  if (j.fixtureKey !== 'fx-pool1220v3e' || j.rulesFingerprint !== 'a44c0862') stale.push(m.id + ' ' + j.fixtureKey);
  docs[m.id] = j.stage1;
}
if (stale.length) { console.error('⛔ 非 v3e 代次：' + stale.join(', ')); process.exit(2); }

const allKeys = new Set();
for (const id in docs) Object.keys(docs[id].coverage || {}).forEach(k => allKeys.add(k));
for (const id in docs) Object.keys(docs[id].perCast || {}).forEach(k => allKeys.add(k));
const known = Object.keys(RULER);
const unruled = [...allKeys].filter(k => !known.includes(k)).sort();
if (unruled.length) console.log('⚠ 这些键 perCast/coverage 里出现但本表没定义尺（按无尺处理）：' + unruled.join(' '));
const T3 = [...allKeys].filter(k => !T1.includes(k) && !T2.includes(k) && !T4.includes(k)).sort();

function probe(st, k) {
  const R = RULER[k] || { kind: 'none' };
  const cov = (st.coverage || {})[k] || 0;
  const uses = (st.totalUses || {})[k] || 0;
  const pc = (st.perCast || {})[k];
  if (R.kind === 'none' || !pc) return { cov, uses, kind: R.kind, val: null, txt: '—', pass: null };
  if (k === 'ring') {
    // 剂量再加一条：链样本 <5 时 abortRate 没有分辨力（12-20 现读 V3-TAR9-FIX 是 83 手全在 1 条链里）
    const ok = pc.abortRate != null && pc.avgChainLen != null && (pc.chains || 0) >= 5 && pc.abortRate <= 50 && pc.avgChainLen >= 1.5;
    return { cov, uses, kind: R.kind, val: pc.abortRate, txt: '断' + pc.abortRate + '%/长' + pc.avgChainLen + '/链' + pc.chains, pass: ok };
  }
  const val = pc[R.f];
  return { cov, uses, kind: R.kind, val, txt: String(val), pass: val != null && val >= R.bar };
}

function qt(v, p) { return v.length ? v[Math.min(v.length - 1, Math.floor(p * v.length))] : null; }

console.log('池 ' + members.length + ' 枚（hard ' + bands.hard.length + ' / soft ' + bands.soft.length + '） ‖ fixture=fx-pool1220v3e fp=a44c0862');
console.log('有效票 = 会用(coverage>0) 且 totalUses>=20 且 主尺>=门槛；kind=rel 的键不出票（尺子自证只配相对排序）');
console.log('');
console.log(['级', '键', '尺度', '门槛', 'hard会用', 'hard有效', 'soft会用', 'soft有效', 'hard读数P10/中位/P90', 'soft读数P10/中位/P90', '判定'].join('\t'));

const outRows = [];
for (const [tier, keys] of [['T1', T1], ['T2', T2], ['T3', T3], ['T4', T4]]) {
  const target = tier === 'T4' ? 1 : tier === 'T1' ? 7 : tier === 'T2' ? 5 : 3;
  for (const k of keys) {
    const R = RULER[k] || { kind: 'none' };
    const cell = {};
    for (const b of ['hard', 'soft']) {
      const ps = bands[b].map(m => probe(docs[m.id], k));
      const users = ps.filter(x => x.cov > 0);
      const eff = users.filter(x => x.pass === true);
      const vals = users.map(x => x.val).filter(v => typeof v === 'number' && Number.isFinite(v)).sort((a, c) => a - c);
      cell[b] = { use: users.length, eff: eff.length, dist: vals.length ? qt(vals, 0.1) + '/' + qt(vals, 0.5) + '/' + qt(vals, 0.9) : '—' };
    }
    let verdict;
    if (R.kind === 'none') verdict = (cell.hard.use >= target && cell.soft.use >= target) ? 'OK（无按次尺，只判覆盖）' : 'SHORT（无按次尺）';
    else if (R.kind === 'rel') verdict = (cell.hard.use >= target && cell.soft.use >= target) ? '覆盖OK·效率仅记录' : 'SHORT（效率仅记录）';
    else {
      const okUse = cell.hard.use >= target && cell.soft.use >= target;
      const okEff = cell.hard.eff >= target && cell.soft.eff >= target;
      const allOrNone = (cell.hard.eff === 0 && cell.soft.eff === 0) || (cell.hard.eff === cell.hard.use && cell.soft.eff === cell.soft.use && cell.hard.use >= 3 && cell.soft.use >= 3);
      verdict = okEff ? 'OK' : (okUse ? (allOrNone ? '⚠门槛无分辨力：覆盖OK效率全' + (cell.hard.eff + cell.soft.eff ? '绿' : '红') : '只覆盖不有效') : 'SHORT');
    }
    outRows.push({ tier, key: k, kind: R.kind, bar: R.kind === 'abs' ? (k === 'ring' ? '断≤50且长≥1.5' : R.f + '≥' + R.bar) : (R.kind === 'rel' ? 'rel' : '无') , cell, verdict });
  }
}
for (const r of outRows) {
  console.log([r.tier, r.key, r.kind, r.bar,
    r.cell.hard.use + '/10', r.cell.hard.eff + '/10', r.cell.soft.use + '/10', r.cell.soft.eff + '/10',
    r.cell.hard.dist, r.cell.soft.dist, r.verdict].join('\t'));
}

if (process.argv.includes('--detail')) {
  const focus = (arg('keys', '') || 'ring,mine,miniT,laserEye,taunt,cannon,holo,rod,purify,dualGun,mirror,bigT,railgun,tank,transfer,drain,proto,snipe,sword').split(',');
  console.log('\n=== 逐枚明细 ===');
  for (const b of ['hard', 'soft']) {
    console.log('\n-- ' + b + ' --');
    for (const m of bands[b]) {
      const parts = focus.map(k => {
        const p = probe(docs[m.id], k);
        if (!p.cov) return k + '=—';
        return k + '=' + p.txt + (p.pass === true ? '✓' : p.pass === false ? '×' : '?') + '/' + p.uses + '手';
      });
      console.log(m.id + '\t' + parts.join(' '));
    }
  }
}
