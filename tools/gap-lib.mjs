// 「会用 + 有效」双门槛的唯一实现（PLAN-2026-12-20-night-qoder §二之三）
// 被 gap-effect-table.mjs（在册 20 枚分带表）与 cand-screen-report.mjs（候选体检）共用，防第二份口径（AGENTS §3）
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { rulesFingerprint } from './rules-fingerprint.mjs';

export const T1 = ['ji', 'gun', 'sword', 'snipe', 'guard', 'reflect', 'bagua'];
export const T2 = ['ring', 'bigT', 'railgun', 'tank'];
export const T4 = ['rod', 'purify', 'dualGun', 'mirror', 'holo'];

// kind: abs = 分母含卡面上限或语义是"每手兑现率"，可判绝对票；rel = 尺子自证只配相对排序；none = 无按次尺
export const RULER = {
  railgun: { kind: 'abs', f: 'effectRate', bar: 50, why: 'Σ电伤/(2×手)' },
  bigT: { kind: 'abs', f: 'effectRate', bar: 50, why: 'Σ伤/(2.5×手)' },
  // mine 的主尺在 23:49 依标定表改过一次：effectRate（伤/1.5×手）在现夹具下全库最高只有 40.9%
  //   （v2 `CMB-9101` 同尺重测），拿 ≥50 当闸 = 一条盘上没人够到过的线 ⇒ 换成"埋下去的雷真炸到人的比例"，
  //   这既是对齐用户抱怨的那把尺，也是 v2 母本实测 23.9–29.2% 已证明可达的量。
  mine: { kind: 'abs', f: 'triggerRate', bar: 25, why: '被踩到的雷 ÷ 埋下的雷（v2 母本同尺 23.9–29.2%）' },
  dualGun: { kind: 'abs', f: 'effectRate', bar: 50, why: 'Σ伤/(1.5×手)' },
  purify: { kind: 'abs', f: 'effectRate', bar: 50, why: '真实解控/手' },
  taunt: { kind: 'abs', f: 'effectRate', bar: 50, why: '(违约罚+逼攻)/手' },
  mirror: { kind: 'abs', f: 'effectRate', bar: 50, why: '有效复制/手' },
  rod: { kind: 'abs', f: 'effectRate', bar: 50, why: '(当回合反制+盾触发)/手' },
  proto: { kind: 'abs', f: 'effectRate', bar: 30, why: '点数/手（0.5|1|1 计分）' },
  holo: { kind: 'abs', f: 'netEffectRate', bar: 30, minDose: 10, why: '净点数/手（少而精：剂量≥10 且净效≥30%，白送扣分，对齐 proto）' },
  tank: { kind: 'abs', f: 'effectRate', bar: 50, why: '伤/手' },
  sword: { kind: 'abs', f: 'effectRate', bar: 50, why: '伤/手' },
  snipe: { kind: 'abs', f: 'effectRate', bar: 50, why: '伤/手' },
  laserEye: { kind: 'abs', f: 'effectRate', bar: 50, why: 'score/手（上限≈1.5）' },
  cannon: { kind: 'abs', f: 'scaledEff', bar: 62.5, why: '62.5=收益打平自付' },
  drain: { kind: 'abs', f: 'successRate', bar: 50, why: '至少一半出手有兑现' },
  transfer: { kind: 'abs', f: 'effectRatePercent', bar: 40, why: 'Σ转走HP/手（可>100）' },
  miniT: { kind: 'abs', f: 'avgPoints', bar: 0.3, why: '点数/手' },
  ring: { kind: 'abs', f: '__ring', bar: 0, why: '断链率<=50 且 均链长>=1.5 且 链样本>=5' },
  guard: { kind: 'rel', f: 'qualityRate' }, bagua: { kind: 'rel', f: 'qualityRate' },
  shift: { kind: 'rel', f: 'qualityRate' }, reflect: { kind: 'rel', f: 'qualityRate' },
  jinshield: { kind: 'rel', f: 'qualityRate' }, armor: { kind: 'rel', f: 'qualityRate' },
  ji: { kind: 'none' }, gun: { kind: 'none' }, firestorm: { kind: 'none' },
  curse: { kind: 'none' }, charge: { kind: 'none' },
};

export const DOSE = 20;   // tools/pool-skill-report.mjs:118 closureRow 的在册可信线
export const RING_MIN_CHAINS = 5;

/** 一枚的某键三态读数：会用(coverage>0) / 剂量(totalUses) / 是否过有效门槛 */
export function probe(st, k) {
  const R = RULER[k] || { kind: 'none' };
  const cov = (st.coverage || {})[k] || 0;
  const uses = (st.totalUses || {})[k] || 0;
  const pc = (st.perCast || {})[k];
  if (R.kind === 'none' || !pc) return { cov, uses, kind: R.kind, val: null, txt: '—', pass: null };
  if (k === 'ring') {
    const ok = pc.abortRate != null && pc.avgChainLen != null && (pc.chains || 0) >= RING_MIN_CHAINS &&
      pc.abortRate <= 50 && pc.avgChainLen >= 1.5 && uses >= DOSE;
    return { cov, uses, kind: R.kind, val: pc.abortRate, txt: '断' + pc.abortRate + '%/长' + pc.avgChainLen + '/链' + pc.chains, pass: ok };
  }
  const val = pc[R.f];
  const minDose = R.minDose != null ? R.minDose : DOSE;
  const dose = uses >= minDose;
  return { cov, uses, kind: R.kind, val, txt: String(val), pass: val != null && val >= R.bar && dose };
}

export function currentFixtureKey(ROOT) {
  const fxPath = join(ROOT, 'champion-map', 'data', 'skill-report', 'fixtures.tsv');
  if (!existsSync(fxPath)) return '';
  const txt = readFileSync(fxPath, 'utf8');
  const m = txt.match(/fixtureKey[^\t\n]*\t([^\t\r\n]+)/) || txt.match(/\b(fx-[a-z0-9-]+)\b/i);
  return m ? m[1].trim() : '';
}

export function loadPool(ROOT, poolRel, needFixtures) {
  const lines = readFileSync(join(ROOT, poolRel || 'champion-map/data/page/pool-members.tsv'), 'utf8').replace(/\r/g, '').split('\n').filter(x => x.trim() && !x.startsWith('#'));
  const hd = Object.fromEntries(lines[0].split('\t').map((c, i) => [c, i]));
  const members = lines.slice(1).map(l => { const c = l.split('\t'); return { id: c[hd.id], tier: c[hd.tier] }; });
  const bands = { hard: members.filter(m => m.tier === 'hard'), soft: members.filter(m => m.tier === 'soft') };
  const DIR = join(ROOT, 'champion-map', 'data', 'skill-report');
  const wantFx = needFixtures || currentFixtureKey(ROOT);
  const wantFp = rulesFingerprint();
  const docs = {};
  const stale = [];
  for (const m of members) {
    const p = join(DIR, m.id + '.json');
    if (!existsSync(p)) { stale.push(m.id + '（无报告）'); continue; }
    const j = JSON.parse(readFileSync(p, 'utf8'));
    if ((wantFx && j.fixtureKey !== wantFx) || j.rulesFingerprint !== wantFp) stale.push(m.id + ' ' + j.fixtureKey + '/' + j.rulesFingerprint);
    docs[m.id] = j.stage1;
  }
  if (stale.length) { console.error('⛔ 代次不齐（want ' + wantFx + '/' + wantFp + '）：' + stale.join(', ')); process.exit(2); }
  return { members, bands, docs, DIR, fixtureKey: wantFx, rulesFingerprint: wantFp };
}
