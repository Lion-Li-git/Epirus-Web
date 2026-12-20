// 顶替/新增后的分带缺口预测（用同一把尺 gap-lib，把候选当成带内成员重算一遍）
// 用法：node docs/research/evidence-2026-12-21-night-p0/roster-whatif.mjs [--swap=OLD=NEWpath,...] [--add=path:tier,...]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RULER, T1, T2, T4, probe, loadPool } from './gap-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const argList = (name) => process.argv.filter(a => a.startsWith('--' + name + '=')).map(a => a.slice(name.length + 3).split(','));
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };

const { members, bands, docs } = loadPool(ROOT, 'champion-map/data/page/pool-members.tsv');
const allKeys = new Set();
for (const id in docs) { Object.keys(docs[id].coverage || {}).forEach(k => allKeys.add(k)); Object.keys(docs[id].perCast || {}).forEach(k => allKeys.add(k)); }
const T3 = [...allKeys].filter(k => !T1.includes(k) && !T2.includes(k) && !T4.includes(k)).sort();

// 构造"假设名册"
const roster0 = members.map(m => ({ ...m, st: docs[m.id] }));
let roster = roster0.slice();
for (const pair of (argList('swap')[0] || [])) {
  const [oldId, newSpec] = pair.split('=');
  const [path, tier] = newSpec.split(':');
  const j = JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
  const hit = roster.findIndex(r => r.id === oldId);
  if (hit < 0) { console.error('⛔ 要顶替的 ' + oldId + ' 不在池表'); process.exit(2); }
  roster[hit] = { id: j.id, tier: tier || 'soft', st: j.stage1 };
  console.log('顶替：' + oldId + ' → ' + j.id + ' (' + (tier || 'soft') + ')');
}
for (const spec of (argList('add')[0] || [])) {
  const [path, tier] = spec.split(':');
  const j = JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
  roster.push({ id: j.id, tier: tier || 'soft', st: j.stage1 });
  console.log('新增：' + j.id + ' (' + (tier || 'soft') + ')');
}

const rb = { hard: roster.filter(r => r.tier === 'hard'), soft: roster.filter(r => r.tier === 'soft') };
console.log('\n假设名册 ' + roster.length + ' 枚（hard ' + rb.hard.length + ' / soft ' + rb.soft.length + '）');

function tally(band, keys, target) {
  const o = {};
  for (const k of keys) {
    const ps = band.map(r => probe(r.st, k));
    const users = ps.filter(x => x.cov > 0);
    o[k] = { use: users.length, eff: users.filter(x => x.pass === true).length, need: Math.max(1, Math.ceil(target * band.length / (band === rb.hard || band === rb.soft ? 10 : 10))) };
  }
  return o;
}
const cur = { hard: roster0.filter(r => r.tier === 'hard'), soft: roster0.filter(r => r.tier === 'soft') };
function show(tag, keys, ratio) {
  const base = tally(cur.hard, keys, ratio), baseS = tally(cur.soft, keys, ratio);
  const newH = tally(rb.hard, keys, ratio), newS = tally(rb.soft, keys, ratio);
  const needH = Math.ceil(ratio * 10), need = Math.ceil(ratio * Math.min(10, rb.hard.length));
  console.log('\n' + tag + '（每带需 ' + need + ' 票 @ hard n=' + rb.hard.length + ' / soft n=' + rb.soft.length + '）');
  console.log(['键', '现 hard 用→效', '现 soft 用→效', '新 hard 用→效', '新 soft 用→效', '达标?'].join('\t'));
  for (const k of keys) {
    const okH = newH[k].eff >= Math.ceil(ratio * rb.hard.length), okS = newS[k].eff >= Math.ceil(ratio * rb.soft.length);
    const abs = (RULER[k] || {}).kind === 'abs';
    console.log([k, base[k].use + '→' + (abs ? base[k].eff : 'rec'), baseS[k].use + '→' + (abs ? baseS[k].eff : 'rec'),
      newH[k].use + '→' + (abs ? newH[k].eff : 'rec'), newS[k].use + '→' + (abs ? newS[k].eff : 'rec'),
      abs ? (okH && okS ? '✔' : '✘') : '（仅覆盖）' + (newH[k].use >= Math.ceil(ratio * rb.hard.length) && newS[k].use >= Math.ceil(ratio * rb.soft.length) ? '✔' : '✘')].join('\t'));
  }
}
show('T2 半池', T2, 0.5);
show('T3 其余', ['mine', 'miniT', 'laserEye', 'taunt', 'cannon', 'holo', 'transfer', 'drain', 'firestorm'], 0.25);
show('T4 强弱各一枚', T4, 0.1);
