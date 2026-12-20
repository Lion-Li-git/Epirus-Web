// 门槛标定：每个 abs 键在**盘上全部 Stage-1 读数**（在册 20 + 候选 16 + v2 母本 7 + R1220 档案 6）里，
// 剂量可信(totalUses>=20)的读数最大值是多少 —— 用来判"这条门槛是不是根本没人够到过"。
// 用法：node docs/research/evidence-2026-12-21-night-p0/bar-calibration.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { RULER, probe, DOSE } from './gap-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const poolTxt = readFileSync(join(ROOT, 'champion-map/data/page/pool-members.tsv'), 'utf8').replace(/\r/g, '').split('\n').filter(x => x.trim() && !x.startsWith('#'));
const poolIds = new Set(poolTxt.slice(1).map(l => l.split('\t')[0]));
const SRC = [
  ['在册池', join(ROOT, 'champion-map/data/skill-report')],
  ['候选体检', join(import.meta.dirname, 'cand-screen')],
  ['v2母本@v3e', join(import.meta.dirname, 'v2-under-v3')],
  ['R1220档案', join(ROOT, 'docs/research/evidence-2026-12-20-r1220')],
];

const stats = {};
for (const k of Object.keys(RULER)) if (RULER[k].kind === 'abs') stats[k] = { cur: [], off: [], v2: [], cand: [] };

for (const [src, dir] of SRC) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter(x => x.endsWith('.json'))) {
    let j; try { j = JSON.parse(readFileSync(join(dir, f), 'utf8')); } catch (e) { continue; }
    const st = j.stage1; if (!st || !st.perCast) continue;
    const id = j.id || f.slice(0, -5);
    for (const k of Object.keys(stats)) {
      const p = probe(st, k);
      if (!p.cov || p.uses < DOSE || typeof p.val !== 'number' || !Number.isFinite(p.val)) continue;
      const rec = { id, val: p.val, uses: p.uses, pass: p.pass, src };
      if (src === 'v2母本@v3e') stats[k].v2.push(rec);
      else if (src === 'R1220档案') stats[k].cand.push(rec);
      else if (src === '候选体检') stats[k].cand.push(rec);
      else if (poolIds.has(id)) stats[k].cur.push(rec);
      else stats[k].off.push(rec);
    }
  }
}

console.log('门槛标定（ring 的 val 是断链率，越低越好；只统计 totalUses>=' + DOSE + ' 的剂量可信读数）');
console.log(['键', '门槛', '现役20枚最优', '盘外档案件最优', 'v2母本/候选件最优', '谁够到过门槛'].join('\t'));
for (const k of Object.keys(stats)) {
  const S = stats[k];
  const lower = k === 'ring';
  const best = arr => arr.length ? arr.slice().sort((a, b) => lower ? a.val - b.val : b.val - a.val)[0] : null;
  const pick = a => (a ? a.id + ' ' + a.val : '—');
  const who = [];
  for (const [tag, arr] of [['现役', S.cur], ['盘外', S.off], ['v2/候选', S.v2.concat(S.cand)]]) {
    // 一律用 probe() 的 pass（ring 的门槛是三条 clause：断链率、均链长、链样本），别在这里另写判据
    const ok = arr.filter(x => x.pass === true);
    if (ok.length) who.push(tag + ' ' + ok.length + ' 枚（最好 ' + best(ok).id + '=' + best(ok).val + '）');
  }
  console.log([k, lower ? '断≤50且长≥1.5且链≥5' : '≥' + RULER[k].bar,
    pick(best(S.cur)), pick(best(S.off)), pick(best(S.v2.concat(S.cand))),
    who.join(' ‖ ') || '🔴 盘上从没人够到'].join('\t'));
}
console.log('\n🔴 行 = 该门槛在盘上任何一枚的剂量可信读数里都没被达到过 ⇒ 只能当记录尺，不当入池闸，也不为它开训练臂。');
console.log('注意"现役 0 枚够到 但 v2/盘外件够到"的键 ⇒ 缺口是换代/换代后名册造成的，可恢复（见 migration-loss.txt）。');
