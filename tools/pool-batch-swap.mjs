#!/usr/bin/env node
/* pool-batch-swap.mjs —— 冠军池批量换代一条龙（AGENTS §20 / §24 / §25 / §27 / §28 / §29）
 *
 * 把此前需要手输十几条命令、重复重跑 24 枚未变包（~50 分钟）的流程收成一条增量管线（~8–10 分钟）：
 *   ① 预检 & 回退点（git stash create，校验权重存在/wid 唯一/无重复 id/无静默 invite）
 *   ② 顺序跑 measure-point --audit --skip-proj；全部 add 完 project-batch 只做一次全表投影；不再接受 --skip-mx（缺Mx会在图上显示未测）
 *   ③ pool-seat-canonical --incremental（只测新增 wid，0 新增 seatKill 回归才继续）
 *   ④ pool-2p-dist --incremental（只测新增 wid，验证所有新件过 gate2P）
 *   ⑤ 按 AGENTS §24 隔离退役 raw → 更新 pool-members.tsv & pool-history.tsv
 *   ⑥ arena-noise-floor --packs=<新增> --seeds=6 --jobs=3（自动复用 selfCheck s82200）
 *   ⑦ pool-skill-report --stage=1/2（fixtures.tsv 钉定锚包未变时只测新增件）+ --bake
 *   ⑧ audit-register-coverage + check-canonical-seat + pool-add --audit
 *   ⑨ build-pool-bundle --split + rebuild-map
 *   ⑩ 可选 tools/pool-ladder-batch.mjs --preset=fast|full，并自动 sync-ladder-claims（不再人工改 sig/modes）
 *
 * 用法：
 *   node tools/pool-batch-swap.mjs --spec=swap.json [--dry] [--stage-packs] [--ladder=fast|full|skip] [--ver=epirus294] [--allow-coverage-drop]
 *   node tools/pool-batch-swap.mjs --retire=OLD1,OLD2 --add=ID:docs/artifacts/ID.bak:hard:24:PARENT:说明 [--dry]
 *
 * swap.json 示例：
 *   {
 *     "retire": ["V3-OLD"],
 *     "add": [{ "id": "V3-NEW", "pack": "docs/artifacts/V3-NEW.bak", "tier": "hard", "fam": "24", "parent": "V3-PAR", "note": "说明" }]
 *   }
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, copyFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rejectUnknownFlags } from './audit-lib.mjs';
import { widOf } from '../champion-map/pack-id.mjs';
import { poolSeatSignature, rdTable, seatKillIndexBand } from '../champion-map/seat-rule.mjs';
import { gate2P, loadPool2P } from './p2-baselines.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
rejectUnknownFlags(argv, ['spec', 'retire', 'add', 'ladder', 'ver', 'skip-mx', 'stage-packs', 'dry', 'no-gates', 'jobs', 'allow-coverage-drop'], 'pool-batch-swap');
const arg = (k, d = '') => { const h = argv.find(a => a.startsWith('--' + k + '=')); return h ? h.slice(k.length + 3) : d; };
const has = (k) => argv.includes('--' + k);

const POOL_FILE = join(ROOT, 'champion-map', 'data', 'page', 'pool-members.tsv');
const HIST_FILE = join(ROOT, 'champion-map', 'data', 'page', 'pool-history.tsv');
const FIX_FILE = join(ROOT, 'champion-map', 'data', 'skill-report', 'fixtures.tsv');
const DIST_FILE = join(ROOT, 'champion-map', 'data', 'page', 'pool-2p-dist.tsv');
const CACHE_2P = join(ROOT, 'champion-map', 'data', 'page', 'pool-2p-perpack.tsv');
const DRY = has('dry');
const SKIP_MX = has('skip-mx');
if (SKIP_MX) {
  console.error('⛔ pool-batch-swap 不再接受 --skip-mx：它会让新入池的 MxC/MxCL/MxSkE/MxSkU 全空 ⇒ 图上“当选键”“跨环境技能”显示未测（2026-12-24 实际踩过：v2.4.14 新入 10 枚）。只用 measure-point 做探索可保留 --skip-mx，但不要走 pool-batch 入池。');
  process.exit(2);
}
const STAGE_PACKS = has('stage-packs');
const LADDER = arg('ladder', 'fast');
const JOBS = Math.max(1, Math.min(8, Number(arg('jobs', 5))));
if (!['fast', 'full', 'skip'].includes(LADDER)) {
  console.error('⛔ --ladder= 仅支持 fast|full|skip（收到 ' + LADDER + '）');
  process.exit(64);
}

/* 解析 spec 或 CLI */
let retireIds = [];
let adds = [];
const specPath = arg('spec', '');
if (specPath) {
  const sp = JSON.parse(readFileSync(resolve(ROOT, specPath), 'utf8'));
  retireIds = (sp.retire || []).map(String).filter(Boolean);
  adds = (sp.add || []).map(a => ({
    id: String(a.id || '').trim(),
    pack: String(a.pack || '').trim(),
    tier: String(a.tier || '').trim(),
    fam: String(a.fam || '').trim(),
    parent: String(a.parent || '').trim(),
    note: String(a.note || '').trim(),
  }));
} else {
  retireIds = arg('retire', '').split(',').map(s => s.trim()).filter(Boolean);
  for (const a of argv.filter(x => x.startsWith('--add=')).map(x => x.slice(6))) {
    const [id, pack, tier, fam = '', parent = '', ...noteParts] = a.split(':');
    adds.push({ id: (id || '').trim(), pack: (pack || '').trim(), tier: (tier || '').trim(), fam: fam.trim(), parent: parent.trim(), note: noteParts.join(':').trim() });
  }
}
if (!retireIds.length && !adds.length) {
  console.error('⛔ 需要至少一个 --retire= 或 --add=（或 --spec=swap.json）');
  process.exit(64);
}

const run = (cmd, args, label) => {
  console.log('\n[batch] ' + label + '：' + cmd + ' ' + args.join(' '));
  if (DRY) return;
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit' });
  if (r.status !== 0) {
    console.error('⛔ 步骤失败（exit ' + r.status + '）：' + label);
    process.exit(r.status || 2);
  }
};

/* ① 预检 */
const rawPool = readFileSync(POOL_FILE, 'utf8').replace(/\r/g, '').trim().split('\n');
const hdr = rawPool[0];
const curRows = rawPool.slice(1).map(l => l.split('\t'));
const curById = new Map(curRows.map(r => [r[0], r]));
for (const rid of retireIds) {
  if (!curById.has(rid)) { console.error('⛔ 待退役成员不在现役池：' + rid); process.exit(2); }
}
const dropSet = new Set(retireIds);
const keptRows = curRows.filter(r => !dropSet.has(r[0]));
const keptWids = new Set(keptRows.map(r => r[1]));
const keptIds = new Set(keptRows.map(r => r[0]));
const nowIso = new Date().toISOString();
const TIERS = ['hard', 'mid', 'soft'];
const MEASURE_CACHE = join(ROOT, 'scratch', 'batch-measure');

for (const a of adds) {
  if (!a.id || !a.pack || !TIERS.includes(a.tier)) {
    console.error('⛔ add 条目缺 id/pack 或 tier 非法：' + JSON.stringify(a));
    process.exit(2);
  }
  const abs = resolve(ROOT, a.pack);
  if (!existsSync(abs)) { console.error('⛔ 权重文件不在盘上：' + a.pack); process.exit(2); }
  const w = widOf(readFileSync(abs, 'utf8'));
  if (!w) { console.error('⛔ 解不出 wid：' + a.pack); process.exit(2); }
  if (keptIds.has(a.id)) { console.error('⛔ 目标名册已有同名 id：' + a.id); process.exit(2); }
  if (keptWids.has(w)) { console.error('⛔ 目标名册已有同权重 wid=' + w + '（' + a.id + '）'); process.exit(2); }
  a.wid = w;
  a.stampPath = join(MEASURE_CACHE, a.id + '.wid');
  a.reuse = false;
  if (existsSync(a.stampPath)) {
    const oldWid = readFileSync(a.stampPath, 'utf8').trim();
    if (oldWid !== w) {
      console.error('⛔ 同名 ' + a.id + ' 留有另一粒权重的测量缓存 wid=' + oldWid + ' ≠ ' + w + '：换唯一 ID，不可复用旧 staging');
      process.exit(2);
    }
    a.reuse = true;
    console.log('  ↷ 测点缓存：' + a.id + ' 同 wid，已完成 staging 将用 measure-point --reuse 续跑');
  }
  keptIds.add(a.id);
  keptWids.add(w);
  keptRows.push([a.id, w, a.pack.replace(/\\/g, '/'), a.tier, '0', 'pass', '0', nowIso, a.note]);
}

const rank = { hard: 0, mid: 1, soft: 2 };
keptRows.sort((a, b) => (rank[a[3]] - rank[b[3]]) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
const targetPoolText = [hdr, ...keptRows.map(r => r.join('\t'))].join('\n') + '\n';
const oldSig = poolSeatSignature(rdTable('old', rawPool.join('\n') + '\n'));
const newSig = poolSeatSignature(rdTable('new', targetPoolText));

/* 检查 fixtures.tsv 钉定锚是否受影响 */
const fixText = readFileSync(FIX_FILE, 'utf8');
const realMatch = /^real-opponents\t(.+)$/m.exec(fixText);
const realOpps = realMatch ? realMatch[1].trim().split(',').map(s => s.trim()).filter(Boolean) : [];
const realRuleMatch = /^real-rule\t(.+)$/m.exec(fixText);
const isPinned = realRuleMatch && realRuleMatch[1].trim() === 'pinned';
const brokenAnchors = realOpps.filter(id => dropSet.has(id));
const fxMatch = /^fixtureKey\t(.+)$/m.exec(fixText);
const curFxKey = fxMatch ? fxMatch[1].trim() : '';
const fxStale = curFxKey ? keptRows.some(r => {
  if (adds.some(a => a.id === r[0])) return false;
  const p = join(ROOT, 'champion-map', 'data', 'skill-report', r[0] + '.json');
  if (!existsSync(p)) return true;
  try { return JSON.parse(readFileSync(p, 'utf8')).fixtureKey !== curFxKey; } catch { return true; }
}) : false;
const needAllStage1 = !isPinned || brokenAnchors.length > 0 || fxStale;
if (brokenAnchors.length) {
  console.error('⛔ 退役名单撞上了 fixtures.tsv 钉定的真包锚：' + brokenAnchors.join(',') + ' ⇒ 请先更新 fixtures.tsv 的 fixtureKey 与 real-opponents 再重跑');
  process.exit(2);
}

const stamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
const stageDir = join(ROOT, 'scratch', 'batch-' + stamp);
const stagePool = join(stageDir, 'pool-members.tsv');
const stageSeatDir = join(stageDir, 'seat');
const stageDist = join(stageDir, 'pool-2p-dist.tsv');
const verStamp = arg('ver', (() => {
  const idx = readFileSync(join(ROOT, 'index.html'), 'utf8');
  return (/pool-manifest\.js\?v=([0-9A-Za-z]+)/.exec(idx) || ['', ''])[1];
})());

console.log('== pool-batch-swap ' + (DRY ? '[DRY]' : '') + ' ==');
console.log('  退役 (' + retireIds.length + ')：' + (retireIds.join(', ') || '无'));
console.log('  新增 (' + adds.length + ')：' + (adds.map(a => a.id + '[' + a.tier + ']').join(', ') || '无'));
console.log('  池规模：' + curRows.length + ' → ' + keptRows.length + ' ‖ poolSig：' + oldSig + ' → ' + newSig);
console.log('  Stage1 模式：' + (needAllStage1 ? '全池重扫' : '增量（仅新件 ' + adds.length + ' 枚，fx 锚未动）'));
console.log('  bundle 缓存戳：' + verStamp + ' ‖ diff-ladder：' + LADDER + (SKIP_MX ? ' ‖ --skip-mx' : ''));

if (DRY) {
  console.log('\n✅ DRY 预检通过（未写任何文件）。');
  process.exit(0);
}

/* 回退点 */
const stashHash = execFileSync('git', ['stash', 'create'], { cwd: ROOT, encoding: 'utf8' }).trim();
console.log('  回退点：' + (stashHash || '(工作区干净 = HEAD ' + execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim() + ')'));

mkdirSync(stageDir, { recursive: true });
writeFileSync(stagePool, targetPoolText, 'utf8');

/* 12-25 夜修：权重暂存不再挂在可选旗标上——⑧ 的 audit-register-coverage 判"registry active 而 git 未跟踪"必红，
 *   不带 --stage-packs 的链永远停在半截（实测 CS7 那跑）。 */
if (adds.length) {
  run('git', ['add', '-f', ...adds.map(a => a.pack)], '暂存新包权重');
}

/* ② measure-point：各枚仍顺序提交；内部 runPool(JOBS) 已是唯一并行层，不再在外层并发以免线程超卖。
 * 只加两处省时：
 *   - 测点缓存戳 scratch/batch-measure/<id>.wid 绑定权重 wid。上次在本阶段失败/中断后重跑同一spec，
 *     自动 --reuse 复用已完成的 exam/ruler/feas/audit 文件，只补缺项；不同权重同名拒绝复用。
 *   - 不在 add-point 做 --bake：逐枚 map/shot 已由第⑨步 rebuild-map 统一做一次（原来末枚 --bake 后第⑨步又做一遍）。
 *   - measure-point 逐枚都 --skip-proj，全部 add-point 完再调用 project-batch.mjs 做一次全表 t-SNE（原来每枚重复拟合约24s）；版本独立列仍由 rebuild-map 回填。
 */
mkdirSync(MEASURE_CACHE, { recursive: true });
for (const a of adds) if (!a.reuse) writeFileSync(a.stampPath, a.wid + '\n', 'utf8');
for (const a of adds) {
  const mpArgs = ['champion-map/pipeline/measure-point.mjs', '--pack=' + a.pack, '--id=' + a.id, '--ver=2.0', '--audit', '--skip-proj'];
  if (a.fam) mpArgs.push('--fam=' + a.fam);
  if (a.parent) mpArgs.push('--parent=' + a.parent);
  if (a.reuse) mpArgs.push('--reuse');
  run(process.execPath, mpArgs, 'measure-point ' + a.id + (a.reuse ? ' --reuse' : ''));
}
if (adds.length) run(process.execPath, ['champion-map/pipeline/project-batch.mjs'], 'project-batch（一批新增只跑一次全表 t-SNE）');

/* ④c 换池前置预演（12-25 夜 · PLAN-2026-12-24 §五.3）：⑦b 是写表后的对账，这里在写任何东西之前
 *   用同一把尺（tools/gap-lib.mjs）预测"摘一补一后哪些带×键会翻 OK→short"。
 *   ΔOK<0 ⇒ whatif exit 3 ⇒ 链停在 ⑤ 之前（pool-members/history/seat/bundle 全部未动）。
 *   仅在**增量模式**跑：全池重扫模式下旧 JSON 代次不齐，gap-lib 读取闸会先拦（那种换代以 ⑦b 为准）。
 *   `--allow-coverage-drop` 依旧连这一道一起绕（§25 点名通道语义不变）。 */
if (adds.length && !needAllStage1 && !has('allow-coverage-drop')) {
  const presimDir = 'scratch/batch-' + stamp + '/cand-presim';
  run(process.execPath, ['tools/pool-skill-report.mjs', '--stage=1',
    '--candidate=' + adds.map(a => a.pack).join(','), '--out=' + presimDir,
    '--jobs=' + Math.min(4, adds.length)], '④c 候选 stage1 只读预扫描（为预演产 JSON，不落池表）');
  run(process.execPath, ['tools/pool-swap-whatif.mjs',
    '--retire=' + retireIds.join(','),
    '--add=' + adds.map(a => a.id + ':' + join(ROOT, presimDir, a.id + '.json') + ':' + a.tier).join(',')],
    '④c 换池预演（预测翻转格；ΔOK<0 拒进写表段）');
}

/* ③ 增量 canonical 人席表 + 0 新增回归闸 */
run(process.execPath, [
  'tools/pool-seat-canonical.mjs', '--force', '--incremental',
  '--reuse-from=champion-map', '--pool=' + stagePool, '--out-dir=' + stageSeatDir, '--jobs=' + JOBS,
], 'pool-seat-canonical --incremental');
{
  const newTable = rdTable(stagePool, targetPoolText);
  const oldSk = new Map(curRows.map(r => [r[0], Number(r[6])]));
  const widBands = Object.fromEntries(newTable.rows.map(r => [r[1], r[3]]));
  const readWid = rel => { try { return widOf(readFileSync(join(ROOT, rel), 'utf8')); } catch { return null; } };
  const pair = [
    rdTable('90210', readFileSync(join(stageSeatDir, 'pool-seat-90210.tsv'), 'utf8')),
    rdTable('90211', readFileSync(join(stageSeatDir, 'pool-seat-90211.tsv'), 'utf8')),
  ];
  const idx = seatKillIndexBand(pair, readWid, widBands);
  const bad = [], drifted = [];
  for (const r of newTable.rows) {
    const [id, wid] = r;
    const hit = idx.get(wid);
    const sk = hit ? hit.kills : -1;
    const prev = oldSk.has(id) ? oldSk.get(id) : null;
    if (sk < 0) bad.push(id + ': seatKill=-1 (缺失)');
    else if (sk > 0 && prev === null) bad.push(id + ': seatKill=' + sk + ' (新件入池未过)');
    else if (sk > 0 && prev === 0) drifted.push(id + ': canonical=' + sk + ' (入池时=0，仅参考均值漂移)');
  }
  if (bad.length) {
    console.error('⛔ 人席闸拦下（未改动 pool-members.tsv）：\n   · ' + bad.join('\n   · '));
    process.exit(2);
  }
  if (drifted.length) {
    console.log('ℹ 旧包带内参考漂移（12-26 用户裁定：平均值只在进池时判，不阻断优化、不改写旧包入池记录）：\n   · ' + drifted.join('\n   · '));
  }
  console.log('✅ 人席闸通过：' + newTable.rows.length + ' 枚，0 新件未过（旧包漂移 ' + drifted.length + ' 枚）');
}

/* ④ 增量 pool-2p-dist + 校验新件过 gate2P */
run(process.execPath, [
  'tools/pool-2p-dist.mjs', '--games=80', '--incremental',
  '--pool=' + stagePool, '--out=' + stageDist, '--jobs=' + Math.min(8, JOBS),
], 'pool-2p-dist --incremental');
if (adds.length && existsSync(CACHE_2P)) {
  const dist = loadPool2P(stageDist, { expectedPoolSig: newSig });
  const cLines = readFileSync(CACHE_2P, 'utf8').replace(/\r/g, '').trim().split('\n');
  const ch = Object.fromEntries(cLines[0].split('\t').map((k, i) => [k, i]));
  const cMap = new Map(cLines.slice(1).map(l => { const c = l.split('\t'); return [c[ch.id], c]; }));
  const bad2p = [];
  for (const a of adds) {
    const row = cMap.get(a.id);
    if (!row) { bad2p.push(a.id + ': 缺 2P 缓存行'); continue; }
    const per = {};
    for (const k of Object.keys(ch)) if (!['id', 'wid', 'games', 'rulesFingerprint', 'measuredAt'].includes(k)) per[k] = Number(row[ch[k]]);
    const g = gate2P(per, Number(row[ch.games]), dist);
    if (g.verdict !== 'pass') bad2p.push(a.id + ': ' + g.verdict.toUpperCase() + ' - ' + g.why);
  }
  if (bad2p.length) {
    console.error('⛔ 2P 闸拦下（未改动 pool-members.tsv）：\n   · ' + bad2p.join('\n   · '));
    process.exit(2);
  }
  console.log('✅ 新件 2P 闸全部 PASS');
}

/* ⑤ 落表（先留隔离备份） */
copyFileSync(join(stageSeatDir, 'pool-seat-90210.tsv'), join(ROOT, 'champion-map', 'pool-seat-90210.tsv'));
copyFileSync(join(stageSeatDir, 'pool-seat-90211.tsv'), join(ROOT, 'champion-map', 'pool-seat-90211.tsv'));
copyFileSync(stageDist, DIST_FILE);
if (retireIds.length) {
  const nowD = new Date();
  const day = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
  const qdir = join(dirname(ROOT), 'Epirus-Web-artifacts-quarantine', 'cleanup-' + day + '-retire', 'champion-map', 'data', 'skill-report');
  mkdirSync(qdir, { recursive: true });
  for (const rid of retireIds) {
    const src = join(ROOT, 'champion-map', 'data', 'skill-report', rid + '.json');
    if (existsSync(src)) {
      let dst = join(qdir, rid + '.json'), k = 1;
      while (existsSync(dst)) dst = join(qdir, rid + '.' + (k++) + '.json');
      renameSync(src, dst);
      console.log('  隔离退役 raw：' + dst);
    }
  }
}
const histRaw = readFileSync(HIST_FILE, 'utf8').replace(/\r/g, '').trim().split('\n');
const hHdr = histRaw[0];
const hRows = histRaw.slice(1).map(l => l.split('\t')).filter(r => r[0]);
const nowStr = new Date().toString();
for (const rid of retireIds) { const r = hRows.find(x => x[0] === rid); if (r) r[5] = nowStr; }
for (const a of adds) { if (!hRows.some(x => x[0] === a.id)) hRows.push([a.id, a.wid, a.tier, a.tier, nowIso, '']); }
hRows.sort((a, b) => a[0].toLowerCase().localeCompare(b[0].toLowerCase()) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
writeFileSync(HIST_FILE, [hHdr, ...hRows.map(r => r.join('\t'))].join('\n') + '\n', 'utf8');
writeFileSync(POOL_FILE, targetPoolText, 'utf8');

/* ⑥⑦ floor + skill-report */
if (adds.length) {
  const newCsv = adds.map(a => a.id).join(',');
  run(process.execPath, ['tools/arena-noise-floor.mjs', '--packs=' + newCsv, '--seeds=6', '--jobs=' + Math.min(3, adds.length)], 'arena-noise-floor (新件)');
  run(process.execPath, ['tools/pool-skill-report.mjs', '--stage=1', ...(needAllStage1 ? ['--all-pool'] : ['--packs=' + newCsv]), '--jobs=' + Math.min(8, needAllStage1 ? 8 : adds.length)], 'pool-skill-report --stage=1');
  run(process.execPath, ['tools/pool-skill-report.mjs', '--stage=2', '--packs=' + newCsv, '--jobs=' + Math.min(3, adds.length)], 'pool-skill-report --stage=2');
}
run(process.execPath, ['tools/pool-skill-report.mjs', '--bake'], 'pool-skill-report --bake');

/* ⑦b 全池覆盖不退化（base=HEAD=换池前）：只报新件自身有效票不够，必须看分带×技能总 OK/short。
 * 用户明确接受覆盖变化时才可加 --allow-coverage-drop（explicit opt-out，日志留痕）。 */
const covArgs = ['tools/pool-skill-coverage.mjs', '--base=HEAD'];
if (!has('allow-coverage-drop')) covArgs.push('--fail-on-drop');
run(process.execPath, covArgs, '全池技能覆盖（base=HEAD）');

/* ⑧ 对账 */
run(process.execPath, ['tools/audit-register-coverage.mjs'], 'audit-register-coverage');
run(process.execPath, ['tools/check-canonical-seat.mjs'], 'check-canonical-seat');
run(process.execPath, ['tools/pool-add.mjs', '--audit'], 'pool-add --audit');

/* ⑨ bundle + map */
run(process.execPath, ['tools/build-pool-bundle.mjs', '--split', '--ver=' + verStamp], 'build-pool-bundle --split');
run(process.execPath, ['champion-map/rebuild-map.mjs'], 'rebuild-map');

/* ⑩ 阶梯 + 定向门 */
if (LADDER !== 'skip') {
  run(process.execPath, ['tools/pool-ladder-batch.mjs', '--preset=' + LADDER, '--out=' + join(stageDir, 'ladder-summary.json'), '--write-claims'], 'pool-ladder-batch --preset=' + LADDER);
}
if (!has('no-gates')) {
  run(process.execPath, ['tools/np-test.mjs', '--part=meta-repo'], 'np-test --part=meta-repo');
  run(process.execPath, ['tools/np-test.mjs', '--part=ship-pool'], 'np-test --part=ship-pool');
}
console.log('\n✅ pool-batch-swap 完成（poolSig=' + newSig + '；LADDER_CLAIM已由本批阶梯自动写回，记得同步 README / CHANGELOG 后提交推送）。');
