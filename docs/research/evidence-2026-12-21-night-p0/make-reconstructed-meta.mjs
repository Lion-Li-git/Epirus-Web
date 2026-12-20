// 为"白班迁移产物"重建一份**诚实的**参数记录：原件缺失时不编造训练参数，只登记仓内可查证的身份与测量代次。
// 用法：node docs/research/evidence-2026-12-21-night-p0/make-reconstructed-meta.mjs <id> [<id> ...]
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { widOf } from '../../../champion-map/pack-id.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const ids = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!ids.length) { console.error('⛔ 用法：make-reconstructed-meta.mjs <packId> ...'); process.exit(2); }

function tsvRow(file, id, key = 'id') {
  const p = join(ROOT, file);
  if (!existsSync(p)) return null;
  const L = readFileSync(p, 'utf8').replace(/\r/g, '').split('\n').filter(x => x.trim() && !x.startsWith('#'));
  const h = L[0].split('\t');
  const ix = Object.fromEntries(h.map((c, i) => [c, i]));
  for (const l of L.slice(1)) { const c = l.split('\t'); if (c[ix[key]] === id) return Object.fromEntries(h.map((k, i) => [k, c[i]])); }
  return null;
}

for (const id of ids) {
  const bak = join(ROOT, 'docs/artifacts', id + '.bak');
  if (!existsSync(bak)) { console.error('⛔ 权重不在盘上：' + bak); process.exit(2); }
  const metaPath = bak + '.meta.json';
  if (existsSync(metaPath)) { console.log('跳过 ' + id + '：原件已在（' + metaPath + '），不覆盖'); continue; }
  const buf = readFileSync(bak);
  const wid = widOf(buf.toString('utf8'));
  const m = tsvRow('champion-map/data/unified.tsv', id, 'id') || {};
  const ab = tsvRow('champion-map/data/arenaB-conditions-1214.tsv', id, 'id');
  const ex = tsvRow('champion-map/data/exam4n-arena-1214.tsv', id, 'pack_id');
  const nf = tsvRow('champion-map/data/arena-noise-floor-1214.tsv', id, 'pack_id');
  const poolRep = join(ROOT, 'champion-map', 'data', 'skill-report', id + '.json');
  const candRep = join(import.meta.dirname, 'cand-screen', id + '.json');
  const repPath = existsSync(poolRep) ? poolRep : (existsSync(candRep) ? candRep : null);
  const repLabel = repPath === poolRep ? 'champion-map/data/skill-report/' + id + '.json'
    : (repPath ? 'evidence-2026-12-21-night-p0/cand-screen/' + id + '.json' : null);
  const stage1 = repPath ? JSON.parse(readFileSync(repPath, 'utf8')) : null;
  const meta = {
    tool: 'distill-v3（12-20 白班 v3 迁移线）',
    metaReconstructed: 1,
    reconstructedAt: new Date().toISOString(),
    reconstructedBy: 'Qoder 12-20 夜班',
    reason: '白班迁移产物没有落 .bak.meta.json，且 distill-v3 的实现不在仓内（全库只有 champion-map/viewer.mjs 与文档提到该词）⇒ 训练参数原件不可恢复。本文件只登记仓内**可查证**的身份与测量，params 明确留 null，不编造。',
    params: null,
    identity: {
      id, wid, packSha256_16: createHash('sha256').update(buf).digest('hex').slice(0, 16),
      bytes: statSync(bak).size, ver: m.ver || null, metaSeed: m.metaSeed || null,
      parent: m.parent || null, parentSrc: m.parentSrc || null, parentName: m.parentName || null,
    },
    measuredUnder: stage1 ? { rulesFingerprint: stage1.rulesFingerprint, fixtureKey: stage1.fixtureKey, measuredAt: stage1.measuredAt } : null,
    knownFrom: [
      m.parent ? 'champion-map/data/unified.tsv' : null,
      ab ? 'champion-map/data/arenaB-conditions-1214.tsv（at ' + ab.at + ' fp ' + ab.fp + ' shortR ' + ab.shortR + '）' : null,
      ex ? 'champion-map/data/exam4n-arena-1214.tsv（arR ' + ex.arR + ' arS ' + ex.arS + ' arL ' + ex.arL + '）' : null,
      nf ? 'champion-map/data/arena-noise-floor-1214.tsv（arenaB ' + nf.arenaB + ' 极差 ' + nf.arenaSpread + '）' : null,
      stage1 ? repLabel : null,
    ].filter(Boolean),
  };
  if (!meta.identity.wid) { console.error('⛔ ' + id + ' 解不出 wid ⇒ 不是可读权重件，拒绝落 meta'); process.exit(2); }
  // 自证：在册枚的 wid 必须与池表一致，否则我登记的是另一份权重
  const poolRow = readFileSync(join(ROOT, 'champion-map/data/page/pool-members.tsv'), 'utf8').replace(/\r/g, '')
    .split('\n').filter(x => x.trim() && !x.startsWith('#')).slice(1).find(l => l.split('\t')[0] === id);
  if (poolRow && poolRow.split('\t')[1] !== meta.identity.wid) {
    console.error('⛔ ' + id + ' 盘上权重 wid ' + meta.identity.wid + ' ≠ 池表 ' + poolRow.split('\t')[1] + ' ⇒ 停，不落 meta');
    process.exit(2);
  }
  writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n');
  const abSha = ab ? ab.packSha256_16 : null;
  console.log('✅ ' + id + ' → ' + metaPath + '（wid ' + meta.identity.wid + ' ‖ sha ' + meta.identity.packSha256_16 +
    (abSha && abSha !== meta.identity.packSha256_16 ? ' ⚠ 与 arenaB 登记的 sha ' + abSha + ' 不同 ⇒ 白班量的是另一份文件状态' : (abSha ? ' ‖ 与 arenaB sha 一致' : '')) +
    ' ‖ parent ' + (meta.identity.parent || '∅') + '/' + (meta.identity.parentSrc || '∅') +
    ' ‖ arR ' + (ex ? ex.arR : '无量') + ' ‖ 已知来源 ' + meta.knownFrom.length + ' 处）');
}
