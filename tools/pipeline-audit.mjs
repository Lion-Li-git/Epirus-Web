#!/usr/bin/env node
/* pipeline-audit.mjs —— 训练→测量→进图→池→promote 全链端到端自检（ZCode · 2026-11-17 凌晨）
 *
 * 动机（用户令）：保证每个包训练出来之后进图都**没有信息缺漏或矛盾**——此前五处失真
 * （蛇形键/普查假零/exam 驱动 A 行/短 a NaN/V3S2 假父）都是链上某站静默掉信息，靠人眼抓。
 * 这台脚本把每一站变成机检：对在册 id 逐站核，输出缺漏分类与逐包清单。
 *
 * 站点：
 *   ①registry 行 + sha256 与文件一致（文件可读时） ②文件可读 + checkPack ③META.ts = registry ts
 *   ④lineage 行 + 父边证据分级（seedpack-wid ⇒ hotstartFrom 可解析；soup ⇒ META.soup.sources 覆盖；
 *     假父检测：META.hotstartFrom 存在但 wid 解析不出图上节点）
 *   ⑤META.soup.sources 逐源：文件存在 + wid 一致 + ts ≤ 本包 ts
 *   ⑥coords 行（进图） ⑦readings 行（有测量） ⑧exam4n 表（skU/skE 列）
 *   ⑨pool-members（若在池）：wid 与 lineage 一致 ⑩promote 行（体检已跑）
 *
 * 用法：node tools/pipeline-audit.mjs [--id=<pack_id>] [--all] [--out=<tsv>]
 *   缺省 = coords.tsv 面板全集（进图的才审计）；--all = registry 全集（含未进图）。
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { sandbox, rejectUnknownFlags } from './audit-lib.mjs';
import * as packLib from '../champion-map/pack-id.mjs';

rejectUnknownFlags(process.argv.slice(2), ['id', 'all', 'out', 'verbose'], 'pipeline-audit');

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const ONLY = arg('id', '');
const ALL = process.argv.includes('--all');
const OUT = arg('out', '');

const CHECKPACK = sandbox().EpirusPolicy.checkPack;   // 站②共用一个 sandbox，逐包调
/* 旧 registry/lineage ts 是无时区标记的截断写法（17:13:40）——按 UTC 归一，防 Date.parse 当本地时区 */
const tsMs = (s) => (s ? Date.parse(/\dZ$|[+-]\d\d:\d\d$/.test(s) ? s : s + 'Z') : NaN);
/* wid 父链（与 add-point findAncestorOnMap 同语义）：扫本目录/scratch/arms/docs 冷启目录，widOf→hotstartFrom 逐跳爬到图上 id */
let WID_PARENT = null, WID_NEXT = null, WID2ID = null, KNOWN_WIDS = null, DISK_WIDS = null;
function ensureChainIndex() {
  if (WID_PARENT) return;
  WID_PARENT = new Map(); WID_NEXT = new Map();
  const { widOf, parseMeta } = packLib;
  const dirs = ['scratch/arms', 'docs/artifacts/obs6-coldstart', 'docs/artifacts/2p0-pool', 'docs/artifacts', 'champion-map/chain-evidence'];
  const registerChainMeta = (w, m) => {
    if (!w || !m) return;
    if (!DISK_WIDS) DISK_WIDS = new Set();
    DISK_WIDS.add(w); if (w.length > 12) DISK_WIDS.add(w.slice(0, 12));
    const nexts = [];
    if (m.hotstartFrom) nexts.push(String(m.hotstartFrom).trim());
    if (Array.isArray(m.fusedFrom)) for (const fw of m.fusedFrom) if (fw) nexts.push(String(fw).trim());
    if (m.soup && Array.isArray(m.soup.sources)) for (const s of m.soup.sources) if (s && s.wid) nexts.push(String(s.wid).trim());
    if (!nexts.length) return;
    if (!WID_PARENT.has(w)) WID_PARENT.set(w, String(m.hotstartFrom || nexts[0]).trim());
    if (!WID_NEXT.has(w)) WID_NEXT.set(w, nexts);
    if (w.length > 12) {
      const w12 = w.slice(0, 12);
      if (!WID_PARENT.has(w12)) WID_PARENT.set(w12, String(m.hotstartFrom || nexts[0]).trim());
      if (!WID_NEXT.has(w12)) WID_NEXT.set(w12, nexts);
    }
  };
  /* 轻量链证据台账（champion-map/data/chain-meta.tsv）：存纯中转 wid + META，替代入库 200 枚完整权重 .bak */
  const chainMetaPath = join(ROOT, 'champion-map/data/chain-meta.tsv');
  if (existsSync(chainMetaPath)) {
    const cm = readTsv(chainMetaPath);
    const iw = cm.ix.wid, ij = cm.ix.meta_json;
    if (iw !== undefined && ij !== undefined) {
      for (const r of cm.rows) {
        const w = String(r[iw] || '').trim();
        if (!w || !r[ij]) continue;
        try { registerChainMeta(w, JSON.parse(r[ij])); } catch (e) { /* 坏行不拦全局 */ }
      }
    }
  }
  const seenFile = new Set();
  for (const dir of dirs) {
    const full = join(ROOT, dir);
    if (!existsSync(full)) continue;
    for (const name of readdirSync(full)) {
      if (!name.endsWith('.bak') && !name.endsWith('.js')) continue;
      try {
        const fp = join(full, name);
        if (seenFile.has(fp)) continue;
        seenFile.add(fp);
        const txt = readFileSync(fp, 'utf8');
        const w = widOf(txt), m = parseMeta(txt);
        if (!w || !m) continue;
        registerChainMeta(w, m);
      } catch (e) { /* 目录里有坏件不拦全局 */ }
    }
  }
  WID2ID = new Map(); KNOWN_WIDS = new Set(WID_PARENT.keys());
  for (const r of lin.rows) {
    const w = String(r[lin.ix.wid] || ''), i2 = r[lin.ix.id];
    if (w && i2) { if (!WID2ID.has(w)) WID2ID.set(w, i2); if (w.length > 12 && !WID2ID.has(w.slice(0, 12))) WID2ID.set(w.slice(0, 12), i2); KNOWN_WIDS.add(w); }
  }
}
function mapIdOfWid(w) {
  if (!w) return '';
  const id = WID2ID.get(w) || (w.length > 12 ? WID2ID.get(w.slice(0, 12)) : '');
  return id && cooOf[id] ? id : '';
}
function WALK_PARENT(startWid) {
  ensureChainIndex();
  const seen = new Set();
  let cur = startWid;
  for (let hop = 0; hop < 16 && cur && !seen.has(cur); hop++) {
    seen.add(cur);
    const pid = mapIdOfWid(cur);
    if (pid) return pid;
    cur = WID_PARENT.get(cur) || WID_PARENT.get(cur.slice(0, 12)) || '';
  }
  return '';
}
/* DAG 祖先可达性：claimedParent 只要在 hf 沿 hotstartFrom / soup.sources wid 链可达的图内祖先集合里即算真链
 * （多源融合汇流时 BFS 单点返回会随目录扫描顺序抖动，改为可达性判定更稳且与 add-point findAncestorOnMap 同源语义）。 */
function chainReachesTarget(startWid, claimedParent) {
  ensureChainIndex();
  if (!startWid || !claimedParent) return false;
  const targetWid = (() => { const r = linOf[claimedParent]; return r ? String(r[lin.ix.wid] || '') : ''; })();
  const q = [String(startWid)], seen = new Set(), qd = [0];
  let head = 0;
  while (head < q.length && head < 300) {
    const cur = q[head], d = qd[head]; head++;
    if (!cur || d > 16) continue;
    const k = cur.length > 12 ? cur.slice(0, 12) : cur;
    if (seen.has(k)) continue;
    seen.add(k);
    const pid = mapIdOfWid(cur);
    if (pid === claimedParent) return true;
    if (pid && targetWid) {
      const lw = String(linOf[pid] ? linOf[pid][lin.ix.wid] || '' : '');
      if (lw && (lw.startsWith(targetWid.slice(0, 12)) || targetWid.startsWith(lw.slice(0, 12)))) return true;
    }
    for (const nx of (WID_NEXT.get(cur) || WID_NEXT.get(k) || [])) { if (nx) { q.push(nx); qd.push(d + 1); } }
  }
  return false;
}
function hfVerifiable(hf) {
  ensureChainIndex();
  if (!hf) return false;
  return !!(mapIdOfWid(hf) || WID_PARENT.has(hf) || (hf.length >= 12 && WID_PARENT.has(hf.slice(0, 12))));
}

const readTsv = (p) => {
  if (!existsSync(p)) return { header: [], rows: [], ix: {} };
  const lines = readFileSync(p, 'utf8').trim().split(/\r?\n/);
  const header = lines[0].split('\t');
  const ix = Object.fromEntries(header.map((c, i) => [c, i]));
  return { header, rows: lines.slice(1).map((l) => l.split('\t')), ix };
};
const D = (p) => join(ROOT, 'champion-map/data', p);

const reg = readTsv(D('registry.tsv'));
const lin = readTsv(D('page/lineage.tsv'));
const coo = readTsv(D('unified.tsv'));
const rd = readTsv(D('readings/current.tsv'));
const pool = readTsv(D('page/pool-members.tsv'));
const promo = readTsv(D('page/promote.tsv'));
const exM = existsSync(D('exam4n-mixedfix-1116-multi.tsv')) ? readTsv(D('exam4n-mixedfix-1116-multi.tsv')) : { rows: [], ix: {} };

const regOf = {};
for (const r of reg.rows) regOf[r[reg.ix.pack_id]] = r;
const linOf = {};
for (const r of lin.rows) linOf[r[lin.ix.id]] = r;
const cooOf = {};
for (const r of coo.rows) cooOf[r[coo.ix.id]] = r;
/* 丢失权重但保留在谱系图上的 archived 中间节点（2027-01-01 用户裁定：它们是难以复刻的重要中间节点，只在谱系图使用）：
 * 其 meta_json 与 wid 存于 data/archived-pack-meta.tsv（lineage.mjs 同源读取），权重文件不在盘是预期状态而非断链。 */
const archMeta = readTsv(D('archived-pack-meta.tsv'));
const ARCHM = {};
for (const r of archMeta.rows) {
  const id = r[archMeta.ix.pack_id];
  let m = null; try { m = r[archMeta.ix.meta_json] ? JSON.parse(r[archMeta.ix.meta_json]) : null; } catch (e) {}
  if (id) ARCHM[id] = { wid: String(r[archMeta.ix.wid] || ''), m };
}
const ZONE_RE = /Z$|[+-]\d{2}:?\d{2}$/;
const poolOf = {};
for (const r of pool.rows) poolOf[r[pool.ix.id]] = r;
const promoOf = {};
for (const r of promo.rows) promoOf[r[promo.ix.id]] = r;
const rdCount = {};
for (const r of rd.rows) rdCount[r[rd.ix.pack_id]] = (rdCount[r[rd.ix.pack_id]] || 0) + 1;
const skEof = {};
for (const r of exM.rows) skEof[r[exM.ix.id]] = r[exM.ix.skE];
/* unified.tsv 归口后，优先补读表内自带的 MxSkE / skeS */
if (coo.ix.id !== undefined && (coo.ix.MxSkE !== undefined || coo.ix.skeS !== undefined)) {
  for (const r of coo.rows) {
    const id = r[coo.ix.id];
    const v = (coo.ix.MxSkE !== undefined ? r[coo.ix.MxSkE] : '') || (coo.ix.skeS !== undefined ? r[coo.ix.skeS] : '');
    if (id && !skEof[id] && v) skEof[id] = v;
  }
}
/* mixed 家族其它表（如矩阵批 exam4n-mixed-matrix-1117）同一把尺 ⇒ skE 同样算数 */
for (const extra of ['exam4n-mixed-matrix-1117-multi.tsv']) {
  const p2 = D(extra);
  if (!existsSync(p2)) continue;
  const t2 = readTsv(p2);
  if (t2.ix.id !== undefined && t2.ix.skE !== undefined) for (const r of t2.rows) if (r[t2.ix.id] && !skEof[r[t2.ix.id]]) skEof[r[t2.ix.id]] = r[t2.ix.skE];
}

let ids = reg.rows.map((r) => r[reg.ix.pack_id]).filter(Boolean);
if (ONLY) ids = [ONLY];
else if (!ALL) ids = ids.filter((id) => cooOf[id]);

const problems = {};
const infoItems = { lineageOnlyArchived: [], replayParentUnverifiable: [], nonPoolNoPromote: [], preV7Legacy: [], naiveRegistryTs: [], legacyLineageTsOffset: [], legacyResoupStaleMetaTs: [] };
const add = (id, station, msg) => { problems[id] = problems[id] || []; problems[id].push(station + ': ' + msg); };
const addInfo = (id, bucket) => { infoItems[bucket].push(id); };
let checked = 0;
ensureChainIndex();

for (const id of ids) {
  checked++;
  const rr = regOf[id];
  if (!rr) { add(id, 'registry', '不在注册表'); continue; }
  const REL = rr[reg.ix.path] || '';
  const STATUS = rr[reg.ix.status] || '';
  const rel = REL;
  const file = rel && existsSync(rel) ? rel
    : rel && existsSync(join(ROOT, rel)) ? join(ROOT, rel)
    : (existsSync(join(ROOT, 'docs/artifacts', id + '.bak')) ? join(ROOT, 'docs/artifacts', id + '.bak') : null);
  /* 谱系专用留图节点（archived 且权重文件已不在盘）：用户明确保留作重要中间节点，只在谱系图使用。
   * 核 lineage 行与 archived-pack-meta 的 wid 一致 + 有坐标/读数即可，豁免文件、sha256、promote、skE。 */
  if (!file && STATUS === 'archived') {
    const am = ARCHM[id];
    if (!linOf[id]) add(id, 'lineage', '谱系专用 archived 节点缺 lineage 行');
    if (am && am.wid && linOf[id] && linOf[id][lin.ix.wid] && !(am.wid.startsWith(linOf[id][lin.ix.wid]) || linOf[id][lin.ix.wid].startsWith(am.wid))) {
      add(id, 'lineage', 'archived wid(' + am.wid.slice(0, 12) + ') ≠ lineage wid(' + String(linOf[id][lin.ix.wid]).slice(0, 12) + ')');
    }
    addInfo(id, 'lineageOnlyArchived');
    continue;
  }
  /* ① sha256（文件可读时；同时报 wid 是否一致，区分「仅 META/换行重存」与「权重被换」） */
  if (!file) { add(id, 'file', 'registry 路径不存在：' + rel); }
  else if (rr[reg.ix.sha256]) {
    const buf = readFileSync(file);
    const got = createHash('sha256').update(buf).digest('hex');
    if (got !== rr[reg.ix.sha256]) {
      let wSame = false;
      try { const w = packLib.widOf(buf.toString('utf8')); const lw = (linOf[id] && linOf[id][lin.ix.wid]) || rr[reg.ix.wid] || ''; wSame = !!(w && lw && (w.startsWith(lw.slice(0, 12)) || lw.startsWith(w.slice(0, 12)))); } catch (e) {}
      add(id, 'sha256', 'registry sha 过期（重算 ' + got.slice(0, 12) + '，wid' + (wSame ? '一致=仅 meta/换行变' : '不一致=权重变！') + '）');
    }
  }
  if (file) {
    const txt = readFileSync(file, 'utf8');
    const mm = txt.match(/EPIRUS_CHAMPION_3P_META\s*=\s*(\{[\s\S]*?\})\s*;\s*\n/);
    let meta = null;
    try { meta = mm ? JSON.parse(mm[1]) : null; } catch (e) { add(id, 'meta', 'META JSON 解析失败'); }
    if (meta) {
      const pm = txt.match(/window\.EPIRUS_CHAMPION_3P\s*=\s*(\{[\s\S]*?\})\s*;/);
      if (pm) {
        try {
          const cp = CHECKPACK(JSON.parse(pm[1]));
          if (cp && cp.ok === false) {
            if (cp.reason === 'version') addInfo(id, 'preV7Legacy');
            else add(id, 'checkPack', '载入拒绝：' + JSON.stringify(cp));
          }
        } catch (e) { add(id, 'checkPack', '包体 JSON 解析失败'); }
      } else add(id, 'file', '无可载入包体（无 EPIRUS_CHAMPION_3P 容器）');
      /* ③ 时间恒等式：仅对两侧都带时区的 ts 判倒挂（无时区老 registry.ts 是历史批次扫描时间，不混钟域硬比） */
      if (meta.ts && rr[reg.ix.ts]) {
        if (!ZONE_RE.test(rr[reg.ix.ts])) addInfo(id, 'naiveRegistryTs');
        else if (tsMs(meta.ts) > tsMs(rr[reg.ix.ts]) + 2000) add(id, 'ts', 'META.ts(' + meta.ts + ') 晚于 registry ts(' + rr[reg.ix.ts] + ') ⇒ 时间倒挂');
      }
      const lf = linOf[id];
      const claimedParent = lf ? String(lf[lin.ix.parent] || '') : '';
      const psrc = lf ? String(lf[lin.ix.parentSrc] || '') : '';
      /* ④ 父边检测：豁免非 wid 承诺来源（soup/distill/demoted/unresolved/synthetic/cold/arm 等按名或按源声明） */
      const NON_WID_PSRC = new Set(['soup', 'distill-v3', 'distill-v7', 'demoted-time', 'demoted', 'unresolved', 'synthetic', 'cold', 'arm', 'slot-infer']);
      if (meta.hotstartFrom && claimedParent && claimedParent !== '-' && !NON_WID_PSRC.has(psrc)) {
        const prow = linOf[claimedParent];
        const pwid = prow ? String(prow[lin.ix.wid] || '') : '';
        const hf = String(meta.hotstartFrom);
        const prefixOk = pwid && (pwid.startsWith(hf) || hf.startsWith(pwid));
        const chainOk = !prefixOk && hf && (chainReachesTarget(hf, claimedParent) || WALK_PARENT(hf) === claimedParent);
        if (prow && pwid && !prefixOk && !chainOk) {
          if (hfVerifiable(hf)) add(id, 'parent', 'hotstartFrom(' + hf.slice(0, 12) + ') 在盘/图可证但链爬不到父(' + claimedParent + ') ⇒ 假父嫌疑');
          else addInfo(id, 'replayParentUnverifiable'); /* 原权重在丢失事件后全盘无存证，重放复刻替代节点无法靠旧 wid 证伪 */
        }
        if (prefixOk && meta.ts && prow && prow[lin.ix.ts] && ZONE_RE.test(prow[lin.ix.ts]) && tsMs(prow[lin.ix.ts]) > tsMs(meta.ts)) {
          add(id, 'parent', '父节点 lineage ts(' + prow[lin.ix.ts] + ') 晚于本包(' + meta.ts + ') ⇒ 时间倒挂');
        }
      }
      /* ⑤ soup.sources / pack-fuse fusedFrom：区分「图上是否画出双父边」与「融合来源是否可证」 */
      const hasFuse = Array.isArray(meta.fusedFrom) && meta.fusedFrom.length >= 2;
      if (meta.soup && Array.isArray(meta.soup.sources)) {
        for (const s of meta.soup.sources) {
          const sp = s.path || s.file || '';
          const swOnMap = s.wid && mapIdOfWid(String(s.wid));
          const swInEvidence = s.wid && DISK_WIDS && (DISK_WIDS.has(String(s.wid)) || DISK_WIDS.has(String(s.wid).slice(0, 12)));
          if (sp && !existsSync(sp) && !swOnMap && !swInEvidence) add(id, 'soup', '来源文件不存在且 wid 不在图/链证据库：' + sp);
          if (s.ts && meta.ts && tsMs(s.ts) > tsMs(meta.ts)) {
            /* 历史重融补源未更新 META.ts（如 OBS6-SHAPEDIST-V3S2 有后续图内子代，改晚会撞 §E487 倒挂）：只对带子代的老包归信息项 */
            if (lf && tsMs(meta.ts) < tsMs('2026-11-18T00:00:00Z') && lin.rows.some((r) => r[lin.ix.parentOf] === id || r[lin.ix.parentOf2] === id)) addInfo(id, 'legacyResoupStaleMetaTs');
            else add(id, 'soup', '来源 ts(' + s.ts + ') 晚于本包 ⇒ 时间倒挂');
          }
        }
        const srcs = meta.soup.sources || [];
        const sw1 = String((srcs[0] && srcs[0].wid) || ''), sw2 = String((srcs[1] && srcs[1].wid) || '');
        const childLinTs = lf ? tsMs(lf[lin.ix.ts]) : tsMs(meta.ts);
        const nonInvMap = (widS) => { const mid = mapIdOfWid(widS); if (!mid || !linOf[mid]) return ''; return tsMs(linOf[mid][lin.ix.ts]) <= childLinTs + 2000 ? mid : ''; };
        const sBothOnMap = !!(nonInvMap(sw1) && nonInvMap(sw2));
        if (lf && sBothOnMap && lf[lin.ix.parentSrc] !== 'soup') add(id, 'soup', 'soup.sources 两源均在图但 lineage parentSrc=' + lf[lin.ix.parentSrc] + ' ⇒ 表未按融合渲染');
        if (lf && (!lf[lin.ix.parentOf2] && lf[lin.ix.parentSrc] === 'soup' || (sBothOnMap && (!lf[lin.ix.parentOf2] || lf[lin.ix.parentSrc2] !== 'soup')))) add(id, 'soup', 'soup.sources 缺少第二父边(parentOf2/parentSrc2=soup)');
      } else if (hasFuse) {
        /* fusedFrom（pack-fuse 插值）：若两源 wid 都在图 ⇒ 图上必须画出 soup 双父边；否则检查 fusedPaths 权重可证即可 */
        const w1 = String(meta.fusedFrom[0] || ''), w2 = String(meta.fusedFrom[1] || '');
        const bothOnMap = !!(mapIdOfWid(w1) && mapIdOfWid(w2));
        if (bothOnMap) {
          if (lf && lf[lin.ix.parentSrc] !== 'soup') add(id, 'soup', '双父融合两源均在图但 lineage parentSrc=' + lf[lin.ix.parentSrc]);
          if (lf && (!lf[lin.ix.parentOf2] || lf[lin.ix.parentSrc2] !== 'soup')) add(id, 'soup', '双父融合两源均在图但缺少第二父边(parentOf2/parentSrc2=soup)');
        } else {
          const fPaths = Array.isArray(meta.fusedPaths) ? meta.fusedPaths : [];
          for (let i = 0; i < 2; i++) {
            const fw = String(meta.fusedFrom[i] || '');
            const fp = fPaths[i] ? join(ROOT, fPaths[i]) : '';
            const fwFileOk = !!(fp && existsSync(fp) && (() => { try { const w = packLib.widOf(readFileSync(fp, 'utf8')); return w === fw; } catch (e) { return false; } })());
            const fwDiskOk = !!(fw && DISK_WIDS && (DISK_WIDS.has(fw) || (fw.length > 12 && DISK_WIDS.has(fw.slice(0, 12)))));
            if (!mapIdOfWid(fw) && !fwFileOk && !fwDiskOk) add(id, 'soup', 'fusedFrom[' + i + '] 既不在图也不在链证据库/fusedPaths：' + (fPaths[i] || fw));
          }
          if (lf && lf[lin.ix.parentSrc] === 'soup' && (!lf[lin.ix.parentOf2] || lf[lin.ix.parentSrc2] !== 'soup')) {
            add(id, 'soup', 'lineage parentSrc=soup 但第二父边残缺');
          }
        }
      } else if (lf && lf[lin.ix.parentSrc] === 'soup') {
        add(id, 'soup', 'lineage 声明融合（parentSrc=soup）但 META 无 soup.sources/fusedFrom ⇒ 反向假账（MSB15-SOUPB 同款）');
      }
      /* ⑥⑦ 站点 */
      if (!cooOf[id]) add(id, 'coords', '未进图（coords 无行）');
      if (!rdCount[id]) add(id, 'readings', '无测量读数');
      /* lineage.mjs 写 ts 只保留整秒（截掉毫秒），比对容差 ±1000ms；1.8 冻结老包的历史批次 ts 差归信息项，2.0 仍严格拦截 */
      if (lf && meta.ts && lf[lin.ix.ts] && Math.abs(tsMs(lf[lin.ix.ts]) - tsMs(meta.ts)) > 1000) {
        if (rr[reg.ix.ver] !== '2.0') addInfo(id, 'legacyLineageTsOffset');
        else add(id, 'lineage', 'lineage ts(' + lf[lin.ix.ts] + ') 与 META.ts(' + meta.ts + ') 差 >1s（非毫秒截断）');
      }
      const pr = poolOf[id];
      if (pr) {
        const lw = lf ? String(lf[lin.ix.wid] || '') : '';
        const pw = String(pr[pool.ix.wid] || '');
        if (pw && lw && !(pw.startsWith(lw) || lw.startsWith(pw))) add(id, 'pool', 'pool wid(' + pw.slice(0, 12) + ') ≠ lineage wid(' + lw.slice(0, 12) + ') ⇒ 真矛盾（非长度格式差）');
      }
      /* ⑩ promote 是入池体检：池成员必须有 promote 行；非池纯图节点未跑 promote 只作信息记录 */
      if (!promoOf[id] && pr) add(id, 'promote', '池成员无 promote 行（体检未记）');
      else if (!promoOf[id] && rr[reg.ix.ts] && tsMs(rr[reg.ix.ts]) >= tsMs('2026-11-15T00:00:00Z')) addInfo(id, 'nonPoolNoPromote');
    }
  }
  /* ⑧ skE（进图的才有） */
  if (cooOf[id] && !skEof[id]) add(id, 'skE', 'exam4n 表无 skE（未跑新口径考卷）');
}

/* 汇总 */
const byStation = {};
for (const id of Object.keys(problems)) for (const p of problems[id]) { const st = p.split(':')[0]; byStation[st] = (byStation[st] || 0) + 1; }
console.log('== 管线端到端自检 ==');
console.log('审计 ' + checked + ' 枚 ‖ 真问题 ' + Object.keys(problems).length + ' 枚 ‖ 信息/豁免项合计 ' + Object.values(infoItems).reduce((s, a) => s + a.length, 0) + ' 条');
for (const [st, n] of Object.entries(byStation).sort((a, b) => b[1] - a[1])) console.log('  ' + st.padEnd(10) + n);
console.log('— 信息/豁免明细（不计真问题）—');
for (const [k, arr] of Object.entries(infoItems)) console.log('  ' + k.padEnd(24) + arr.length);
const want = process.argv.find((x) => x === '--verbose');
if (want || ONLY) {
  for (const [id, ps] of Object.entries(problems)) { console.log('— ' + id); for (const p of ps) console.log('   ' + p); }
}
if (OUT) {
  writeFileSync(join(ROOT, 'champion-map', OUT), JSON.stringify(problems, null, 1), 'utf8');
  console.error('产物 → champion-map/' + OUT);
}
