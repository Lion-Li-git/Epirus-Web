import { readFileSync, readdirSync } from 'node:fs';
import { probe, loadPool } from '../tools/gap-lib.mjs';
const { members } = loadPool(process.cwd());
const inPool = new Set(members.map(m => m.id));
const dir = 'champion-map/data/skill-report/';
const lows = ['ECO-F15-P4','PU-LEW-CR17','EL24-50','V3-CMB15','M4U-55','ARM-BEAM-V4','MR-HL-R1','CSDG-H1','FS-TR-BT3','ARM-D1F50'];
const lowKeys = {};
for (const id of lows) { try { const o = JSON.parse(readFileSync(dir + id + '.json','utf8')).stage1; lowKeys[id] = { sw: o.switchJs, tier: members.find(m=>m.id===id)?.tier || '库外', votes: Object.keys(o.coverage||{}).filter(k=>probe(o,k).pass===true) }; } catch {} }
console.log('== 目标洼地 ==');
for (const [id,v] of Object.entries(lowKeys)) if (v.votes) console.log(id, v.tier, 'sw=' + (v.sw ?? '?').toFixed?.(4) ?? v.sw, '票:', v.votes.join(','));
const rows = [];
for (const f of readdirSync(dir).filter(x => x.endsWith('.json'))) {
  const id = f.replace('.json','');
  if (inPool.has(id)) continue;
  let o; try { o = JSON.parse(readFileSync(dir + f,'utf8')).stage1; } catch { continue; }
  if (!o || typeof o.switchJs !== 'number') continue;
  const votes = Object.keys(o.coverage||{}).filter(k => probe(o,k).pass===true);
  rows.push({ id, sw: o.switchJs, votes, n: votes.length });
}
rows.sort((a,b) => b.sw - a.sw);
console.log('\n== 库外 sw≥0.09 且 ≥3 票（前 20）==');
for (const r of rows.filter(r => r.sw >= 0.09 && r.n >= 3).slice(0, 20)) console.log(r.id.padEnd(26), r.sw.toFixed(4), r.n + '票:', r.votes.slice(0,10).join(','));
