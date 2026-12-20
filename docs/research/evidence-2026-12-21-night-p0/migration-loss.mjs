// 换代损失定界：同一枚权重的 v2 母本 vs v3 子代，在**同夹具同规则**（fx-pool1220v3e / a44c0862）下的逐键对比
// 用法：node docs/research/evidence-2026-12-21-night-p0/migration-loss.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { RULER, probe } from './gap-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const V3DIR = join(ROOT, 'champion-map', 'data', 'skill-report');
const V2DIR = join(import.meta.dirname, 'v2-under-v3');
const POOL = join(ROOT, 'champion-map', 'data', 'page', 'pool-members.tsv');

// 从 unified.tsv 读 parentSrc=distill-v3 的配对（唯一在册的血统来源）
const uni = readFileSync(join(ROOT, 'champion-map', 'data', 'unified.tsv'), 'utf8').replace(/\r/g, '').split('\n').filter(x => x.trim());
const uh = Object.fromEntries(uni[0].split('\t').map((c, i) => [c, i]));
const pairs = [];
for (const l of uni.slice(1)) {
  const c = l.split('\t');
  const id = c[uh.id];
  if (!/^V3-/.test(id) || c[uh.parentSrc] !== 'distill-v3') continue;
  const parent = c[uh.parent];
  if (!existsSync(join(V2DIR, parent + '.json'))) continue;
  pairs.push({ child: id, parent, childTier: null });
}

const poolTxt = readFileSync(POOL, 'utf8').replace(/\r/g, '').split('\n').filter(x => x.trim() && !x.startsWith('#'));
const ph = Object.fromEntries(poolTxt[0].split('\t').map((c, i) => [c, i]));
const inPool = new Map(poolTxt.slice(1).map(l => { const c = l.split('\t'); return [c[ph.id], c[ph.tier]]; }));

const KEYS = Object.keys(RULER);
const lost = [], gained = [];
console.log('配对（parentSrc=distill-v3 且白班已把母本放进现夹具重测）：' + pairs.length + ' 对');
for (const p of pairs) {
  const a = JSON.parse(readFileSync(join(V2DIR, p.parent + '.json'), 'utf8')).stage1;
  const cp = join(V3DIR, p.child + '.json');
  if (!existsSync(cp)) { console.log('⚠ 子代无在册报告：' + p.child); continue; }
  const b = JSON.parse(readFileSync(cp, 'utf8')).stage1;
  const lines = [];
  for (const k of KEYS) {
    const pa = probe(a, k), pb = probe(b, k);
    const R = RULER[k];
    if (!pa.cov && !pb.cov) continue;
    if (pa.cov && !pb.cov) lines.push('清零 ' + k + '(' + pa.uses + '手→0)');
    else if (!pa.cov && pb.cov) lines.push('新增 ' + k + '(0→' + pb.uses + '手)');
    else if (R.kind === 'abs' && pa.uses >= 20 && pb.uses < 20) lines.push('剂量掉到不可信 ' + k + '(' + pa.uses + '→' + pb.uses + '手)');
    else if (R.kind === 'abs' && pa.pass && !pb.pass) lines.push('率掉 ' + k + '(' + pa.txt + '→' + pb.txt + ')');
    else if (R.kind === 'abs' && !pa.pass && pb.pass) lines.push('转好 ' + k + '(' + pa.txt + '→' + pb.txt + ')');
    else if (pa.uses >= 20 && pb.uses < pa.uses * 0.34) lines.push('剂量掉 ' + k + '(' + pa.uses + '→' + pb.uses + '手)');
  }
  const tag = inPool.has(p.child) ? '[' + inPool.get(p.child) + '在册]' : '[盘外]';
  console.log('\n' + p.parent + ' → ' + p.child + ' ' + tag);
  console.log('   ' + (lines.join(' ‖ ') || '无逐键结构变化（只有效率读数级差异）'));
  lines.forEach(s => { if (/^清零|^率掉|^剂量掉/.test(s)) lost.push(p.child + ' ' + s); if (/^转好|^新增/.test(s)) gained.push(p.child + ' ' + s); });
}
console.log('\n=== 汇总 ===');
console.log('换代后受损的（清零/率掉/剂量掉）' + lost.length + ' 条：');
lost.forEach(x => console.log('  ' + x));
console.log('换代后变好的（新增/转好）' + gained.length + ' 条：');
gained.forEach(x => console.log('  ' + x));
