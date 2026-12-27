#!/usr/bin/env node
/* build-skill-page.mjs —— 烘 champion-map/skill-report.html（池级 skill-report 可视化页）
 *（2026-11-19 凌夜 · PLAN-2026-11-18-late 批 1d · 用户令「champion-map 另开一页 + 观感重构」）
 *
 * 纪律：
 *   · champion-map/index.html 由 viewer.mjs 烘焙、不许手改 —— 本页同理：**产物不许手改**，由本器烘出。
 *   · 自包含单文件（数据内联），双击 file:// 可看，无外部请求。
 *   · 数据真源 = data/skill-report/<id>.json（pool-skill-report.mjs 产物）；本页只做视图，
 *     不内联原始 cells/buckets（那 120 格原始计数留在 JSON 里可离线重算，页面只放派生列）。
 *   · 观感按 champion-map 现役页设计语言重做：暗色、紧凑卡片、色盲友好热力（明度梯度，不用红绿对撞）、
 *     分层强度判语沿用 skill-report 的语义色（坑红/主力绿/没学会橙/死技能紫/噪声灰）。
 *
 * 用法：node champion-map/build-skill-page.mjs [--out=champion-map/skill-report.html] [--quiet]
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sandbox, BEAD_LOOP_MIN_SPENT, FS_LOOP_MIN_RATE } from '../tools/audit-lib.mjs';
import { rulesFingerprint } from '../tools/rules-fingerprint.mjs';
import { probe, RULER, T1, T2, T4, DOSE } from '../tools/gap-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'champion-map/data/skill-report');
const POOL_TSV = join(ROOT, 'champion-map/data/page/pool-members.tsv');
const DEFAULT_OUT = join(ROOT, 'champion-map/skill-report.html');

const DEAD_CARDS = ['tank', 'jinshield', 'armor', 'miniT', 'rod', 'firestorm', 'taunt', 'purify'];
/* 4 级覆盖标尺唯一来源 = tools/gap-lib.mjs（与 tools/pool-skill-coverage.mjs 同源，AGENTS §4）：
 *   T1=⌈2n/3⌉ / T2=⌈n/2⌉ / T3=⌈n/4⌉ / T4=1；abs 尺数 p.pass===true（会用+达效+剂量≥20），其余数 p.cov>0。 */
const TIER_RATIO = { T1: 2 / 3, T2: 0.5, T3: 0.25 };
const tierNeed = (t, n) => t === 'T4' ? 1 : Math.max(1, Math.ceil(TIER_RATIO[t] * n));

function loadPool() {
  const lines = readFileSync(POOL_TSV, 'utf8').split('\n').map(s => s.replace(/\r/g, '')).filter(Boolean);
  const head = lines[0].split('\t');
  const ix = n => head.indexOf(n);
  return lines.slice(1).map(l => {
    const c = l.split('\t');
    return { id: c[ix('id')], wid: c[ix('wid')], path: c[ix('path')], tier: c[ix('tier')] };
  });
}

export function bake(opts = {}) {
  const quiet = !!opts.quiet;
  const pool = loadPool();
  const W = sandbox(ROOT);
  const R = W.EpirusRules;
  const SK30 = (R.skills || []).map(d => ({ key: d.key, name: d.name, cat: d.cat, cost: d.cost }));
  const keyName = {}; for (const s of SK30) keyName[s.key] = s.name;

  const docs = [];
  const missing = [];
  const missingStage2 = [];
  for (const m of pool) {
    const f = join(DATA_DIR, m.id + '.json');
    if (!existsSync(f)) { missing.push(m.id); continue; }
    const d = JSON.parse(readFileSync(f, 'utf8'));
    d.tier = m.tier;   /* 单一真源：以 pool-members.tsv 最新带位为准，避免下放/调带后沿用旧 JSON 里的 tier */
    if (!d.stage2) missingStage2.push(m.id);
    docs.push(d);
  }
  if (missing.length) console.error('⚠ 无 skill-report JSON（页里显示"未测"）：' + missing.join(', '));
  if (missingStage2.length) {
    console.error('⚠ 缺强度层 Stage 2（页里显示"强度层未测"）：' + missingStage2.length + '/' + docs.length + ' 枚 → ' +
      missingStage2.join(', ') + ' ⇒ 补跑：node tools/pool-skill-report.mjs --stage=2 --packs=' + missingStage2.join(',') + ' --jobs=8 && node tools/pool-skill-report.mjs --bake');
  }
  const fps = [...new Set(docs.map(d => d.rulesFingerprint).filter(Boolean))];
  const fxKeys = [...new Set(docs.map(d => d.fixtureKey).filter(Boolean))];
  if (fxKeys.length > 1) console.error('⚠ skill-report 存在多代 fixtureKey 混表：' + fxKeys.join(', ') + ' ⇒ 应执行 pool-skill-report --stage=1 --all-pool 统一');
  /* 指纹新鲜度：raw 里的指纹 vs **现算**规则指纹（tools/rules-fingerprint.mjs 唯一登记处） */
  let bundleFp = null;
  try { bundleFp = rulesFingerprint(); } catch (e) { bundleFp = null; }

  const bandOf = t => (t === 'hard' ? 'hard' : 'soft');
  const bands = { hard: [], soft: [] };
  for (const d of docs) (bands[bandOf(d.tier)] || bands.soft).push(d);
  for (const b of Object.keys(bands)) bands[b].sort((a, b2) => (b2.stage1 ? b2.stage1.unionN : -1) - (a.stage1 ? a.stage1.unionN : -1));

  /* 池级/带级聚合 */
  function bandAgg(list) {
    const union = new Set();
    for (const d of list) if (d.stage1) for (const k of Object.keys(d.stage1.coverage)) union.add(k);
    const covCount = {};
    for (const k of union) covCount[k] = list.filter(d => d.stage1 && (d.stage1.coverage[k] || 0) > 0).length;
    return { union: [...union].sort(), covCount, n: list.length };
  }
  const agg = { hard: bandAgg(bands.hard), soft: bandAgg(bands.soft) };

  /* ===== HTML ===== */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmtPct = v => (v == null) ? '—' : (100 * v).toFixed(1) + '%';
  const covColor = cells => {
    if (!cells) return 'background:#1a1f2b;color:#3d4557';
    const t = Math.min(1, cells / 30);
    const light = 42 + t * 38;
    return 'background:hsl(172 62% ' + light.toFixed(0) + '%);color:' + (t > 0.45 ? '#06251f' : '#e7fff9');
  };
  const deltaFmt = (d, se) => {
    if (d == null) return '—';
    const s = (d * 100 >= 0 ? '+' : '') + (d * 100).toFixed(1);
    return s + (se > 0 ? '<i>±' + (se * 196).toFixed(1) + '</i>' : '');
  };

  function closureMeta(d) {
    const s1 = d.stage1 || {};
    const cs = s1.curseStats || {};
    const bds = s1.bead || null;
    const curseOk = cs.curseOk != null ? cs.curseOk : ((s1.totalUses && s1.totalUses.curse) || 0);
    const fireOk = cs.firestormOk != null ? cs.firestormOk : ((s1.totalUses && s1.totalUses.firestorm) || 0);
    const fireHits = cs.firestormHits || 0;
    const curseLanded = cs.curseLanded != null ? cs.curseLanded : curseOk;
    const blocked = Math.max(0, curseOk - curseLanded);
    const blockedPct = curseOk > 0 ? Math.round(100 * blocked / curseOk) : 0;
    const loopRate = cs.stickGames > 0 ? cs.loopGames / cs.stickGames : null;
    const takeRate = cs.fsLegalDecisions > 0 ? cs.fsTakenWhenLegal / cs.fsLegalDecisions : null;
    const elecRate = bds && bds.elecGained > 0 ? bds.elecSpent / bds.elecGained : null;
    const boomRate = bds && bds.boomGained > 0 ? bds.boomSpent / bds.boomGained : null;
    return {
      cs, bds, curseOk, fireOk, fireHits, curseLanded, blocked, blockedPct,
      loopRate, takeRate, elecRate, boomRate,
      loopPct: loopRate == null ? '—' : Math.round(100 * loopRate) + '%',
      takePct: takeRate == null ? '—' : Math.round(100 * takeRate) + '%',
      elecPct: elecRate == null ? '—' : Math.round(100 * elecRate) + '%',
      boomPct: boomRate == null ? '—' : Math.round(100 * boomRate) + '%',
    };
  }
  const rateCls = (r, hi = 0.5, lo = 0.25) => (r == null ? '' : (r >= hi ? 'pos' : (r < lo ? 'neg' : '')));

  function strengthRows(d, cm) {
    if (!d.stage2) return '<div class="none">强度层未测（入池时跑 Stage 2）</div>';
    const { cs, bds, curseOk, fireOk, fireHits, curseLanded, blocked, blockedPct, loopRate, elecRate, boomRate, loopPct, takePct, elecPct, boomPct } = cm;
    const rows = [...d.stage2.results].sort((a, b) => a.key.localeCompare(b.key));
    let h = '<table class="stab"><tr><th>技能</th><th>层</th><th>口径</th><th>Δ_rich</th><th>Δ_nat/Δ_lost</th><th>判语</th></tr>';
    for (const r of rows) {
      const rich = r.arms.find(a => a.econ === 'rich');
      const nat = r.arms.find(a => a.econ === 'native' && a.kind === 'forced');
      const ban = r.arms.find(a => a.kind === 'ban');
      const na = (rich && rich.forceHit != null && rich.forceHit < 0.05);
      let verdict = '—', vcls = 'v0';
      if (na) { verdict = '实验未生效'; vcls = 'vna'; }
      else if (ban) {
        const sig = ban.se > 0 && Math.abs(ban.deltaLost) > 1.96 * ban.se;
        verdict = !sig ? '消融噪声内' : (ban.deltaLost > 0 ? '承重（拿掉掉分）' : '陷阱（拿掉变好）');
        vcls = !sig ? 'vnoise' : (ban.deltaLost > 0 ? 'vmain' : 'vpit');
      } else if (rich && rich.se > 0) {
        const natA = nat || rich;
        const sig = Math.abs(rich.delta) > 1.96 * rich.se || (nat && nat.se > 0 && Math.abs(nat.delta) > 1.96 * nat.se);
        const best = Math.max(rich.delta || 0, natA ? (natA.delta || 0) : 0);
        const bd = R.byKey[r.key] || {};
        const isUtil = !(bd.dmg && bd.dmg.amt > 0);   /* 承 skill-report：无伤害类 mono-spam 结构性为负，不是坑 */
        if (!sig) { verdict = '噪声内'; vcls = 'vnoise'; }
        else if (best > 0.005) { verdict = '没学会的强招'; vcls = 'vlearn'; }
        else if (best < -0.005) { verdict = isUtil ? '辅助类（结构性为负）' : '用了反而亏'; vcls = isUtil ? 'v0' : 'vpit'; }
        else { verdict = '中性'; vcls = 'v0'; }
      }
      let extra = '';
      if (r.key === 'curse' && curseOk >= 3) {
        const notes = [];
        if (loopRate != null && loopRate < 0.25) notes.push('贴爆闭环 ' + loopPct);
        if (blockedPct >= 25) notes.push('被盾挡 ' + blockedPct + '%');
        if (notes.length) extra = ' <span class="tag ' + (loopRate != null && loopRate < 0.25 ? 'vpit' : 'v0') + '" title="贴=' + curseOk + ' / 落=' + curseLanded + ' / 贴爆闭环局=' + (cs.loopGames || 0) + '/' + (cs.stickGames || 0) + '">' + notes.join(' · ') + '</span>';
      } else if (r.key === 'firestorm' && (curseOk > 0 || fireOk > 0)) {
        extra = '<div class="subinfo">贴爆闭环 <b class="' + rateCls(loopRate, FS_LOOP_MIN_RATE, 0.25) + '">' + loopPct + '</b>（' + (cs.loopGames || 0) + '/' + (cs.stickGames || 0) + '局）'
          + ' · 抓手 <b>' + takePct + '</b>（' + (cs.fsTakenWhenLegal || 0) + '/' + (cs.fsLegalDecisions || 0) + '次）'
          + ' · 被盾挡 <b>' + blockedPct + '%</b>（' + blocked + '/' + curseOk + '贴）'
          + (fireHits ? ' · ' + fireHits + ' 伤' : '') + '</div>';
      } else if (r.key === 'charge' && bds) {
        extra = '<div class="subinfo">电珠闭环 <b class="' + rateCls(elecRate, BEAD_LOOP_MIN_SPENT, 0.25) + '">' + elecPct + '</b>（' + bds.elecSpent + '/' + bds.elecGained + (bds.elecExpired ? ' · 过期' + bds.elecExpired : '') + '）'
          + ' · 爆珠闭环 <b class="' + rateCls(boomRate, BEAD_LOOP_MIN_SPENT, 0.25) + '">' + boomPct + '</b>（' + bds.boomSpent + '/' + bds.boomGained + '）</div>';
      }
      const modeCell = r.inUse ? '<b class="ban">消融</b>'
        : '<span title="普查决策占比 < 1% 未走消融，此处为强制连按对照（真闭环率见右侧 subinfo 与卡片顶部闭环条）">强制<i class="lowu">&lt;1%</i></span>';
      h += '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.stratum) + '</td><td>' + modeCell + '</td>'
        + '<td class="' + (rich && rich.delta > 0 ? 'pos' : 'neg') + '">' + deltaFmt(rich && rich.delta, rich && rich.se) + '</td>'
        + '<td class="' + ((nat ? nat.delta : (ban ? ban.deltaLost : 0)) > 0 ? 'pos' : 'neg') + '">' + deltaFmt(nat ? nat.delta : (ban ? ban.deltaLost : null), nat ? nat.se : (ban ? ban.se : 0)) + '</td>'
        + '<td><span class="tag ' + vcls + '">' + verdict + '</span>' + extra + '</td></tr>';
    }
    return h + '</table>';
  }

  function packCard(d) {
    const s1 = d.stage1;
    const cm = closureMeta(d);
    const fresh = !bundleFp || !d.rulesFingerprint || d.rulesFingerprint === bundleFp;
    let h = '<div class="pcard" id="pack-' + esc(d.id) + '" data-union="' + (s1 ? s1.unionN : -1) + '" data-tier="' + esc(d.tier) + '">';
    h += '<div class="phead"><b class="pid">' + esc(d.id) + '</b><span class="chip ' + (d.tier === 'hard' ? 'ch' : 'cs') + '">' + (d.tier === 'hard' ? '困难' : '简单') + '</span>'
      + '<span class="fresh ' + (fresh ? 'fok' : 'fexp') + '" title="rulesFingerprint ' + esc(d.rulesFingerprint || '—') + ' vs bundle ' + esc(bundleFp || '—') + '">' + (fresh ? '新鲜' : '指纹过期') + '</span>'
      + '<span class="when">' + esc((d.measuredAt || '').slice(0, 16).replace('T', ' ')) + '</span></div>';
    if (!s1) { h += '<div class="none">观察层未测</div></div>'; return h; }
    h += '<div class="mrow">'
      + '<span class="m"><b>' + s1.unionN + '</b>并集</span>'
      + '<span class="m"><b>' + s1.selfUnionN + '</b>自对局</span>'
      + '<span class="m"><b>' + s1.envOnlySkills.length + '</b>环境独有</span>'
      + '<span class="m"><b>' + (s1.switchJs == null ? '—' : s1.switchJs) + '</b>换招JS</span>'
      + '<span class="m"><b>' + fmtPct(s1.winRate) + '</b>胜率</span>'
      + '</div>';
    const clParts = [];
    if (cm.bds && cm.bds.elecGained > 0) clParts.push('<span>电珠闭环 <b class="' + rateCls(cm.elecRate, BEAD_LOOP_MIN_SPENT, 0.25) + '">' + cm.elecPct + '</b>（' + cm.bds.elecSpent + '/' + cm.bds.elecGained + '）</span>');
    else clParts.push('<span class="mute">电珠闭环 —（未蓄电珠）</span>');
    if (cm.bds && cm.bds.boomGained > 0) clParts.push('<span>爆珠闭环 <b class="' + rateCls(cm.boomRate, BEAD_LOOP_MIN_SPENT, 0.25) + '">' + cm.boomPct + '</b>（' + cm.bds.boomSpent + '/' + cm.bds.boomGained + '）</span>');
    if (cm.cs.stickGames > 0 || (cm.cs.fsLegalDecisions || 0) > 0) clParts.push('<span>贴爆闭环 <b class="' + rateCls(cm.loopRate, FS_LOOP_MIN_RATE, 0.25) + '">' + cm.loopPct + '</b>（' + (cm.cs.loopGames || 0) + '/' + (cm.cs.stickGames || 0) + '局）</span>');
    else clParts.push('<span class="mute">贴爆闭环 —（未贴咒）</span>');
    h += '<div class="clbar">' + clParts.join(' · ') + '</div>';
    if (s1.perCast) {
      const pc = s1.perCast, pv = [];
      if (pc.transfer && pc.transfer.use > 0) pv.push('<span title="转移伤害：Σ转走HP/真实出手（空放 ' + pc.transfer.noIncoming + ' / 落点伤 ' + pc.transfer.destDamaged + '）">转移 <b>' + pc.transfer.effectRatePercent + '%</b>（' + pc.transfer.savedHp + '/' + pc.transfer.use + '手）</span>');
      if (pc.railgun && pc.railgun.use > 0) pv.push('<span title="电磁炮：Σ电伤/(2×真实出手)（2伤完杀 ' + pc.railgun.effectiveUse + '）">电炮 <b>' + pc.railgun.effectRate + '%</b>（' + pc.railgun.damage + '伤/' + pc.railgun.use + '手）</span>');
      if (pc.drain && pc.drain.use > 0) pv.push('<span title="摄魂指法：双效同时成立/真实出手（伤 ' + pc.drain.targetDamage + ' + 回 ' + pc.drain.heal + '）">摄魂 <b>' + pc.drain.successRate + '%</b>（' + pc.drain.success + '/' + pc.drain.use + '手）</span>');
      if (pc.proto && pc.proto.use > 0) pv.push('<span title="原型制御：普通挡0.5 / 高优先1 / 反伤1（命中 ' + pc.proto.effective + '）">原型 <b>' + pc.proto.effectRate + '%</b>（' + pc.proto.points + 'pt/' + pc.proto.use + '手）</span>');
      if (pc.holo && pc.holo.use > 0) pv.push('<span title="全息屏障：毛点数率 / 净点数率（白送普通/无动作 −1；救即死 ' + pc.holo.lethalSaved + '）">全息 <b>' + pc.holo.effectRate + '%</b> / 净 <b>' + pc.holo.netEffectRate + '%</b>（' + pc.holo.use + '手）</span>');
      if (pc.cannon && pc.cannon.use > 0) pv.push('<span title="过载炮：0.625×(伤+清EP/2)/(自损血+耗EP/2)（抵消 ' + pc.cannon.countered + '）">过载 <b>' + pc.cannon.scaledEff + '%</b>（' + pc.cannon.use + '手）</span>');
      if (pc.bigT && pc.bigT.use > 0) pv.push('<span title="大雷：Σ电伤/(2.5×真实出手)（直' + pc.bigT.directDmg + '+链' + pc.bigT.chainDmg + ' · 禁' + pc.bigT.bans + '）">大雷 <b>' + pc.bigT.effectRate + '%</b>（' + pc.bigT.use + '手）</span>');
      if (pc.laserEye && pc.laserEye.use > 0) pv.push('<span title="激光眼：纯破/光伤0.5 + 破后集火×0.5（均分 ' + pc.laserEye.avgScore + '）">激光 <b>' + pc.laserEye.effectRate + '%</b>（' + pc.laserEye.use + '手）</span>');
      if (pc.miniT && pc.miniT.use > 0) pv.push('<span title="小雷：高价值拦截率(≥3EP或环/激光)（高' + pc.miniT.highVal + '/中' + pc.miniT.midVal + '/低' + pc.miniT.lowVal + '）">小雷高价 <b>' + pc.miniT.highRate + '%</b>（' + pc.miniT.use + '手）</span>');
      if (pc.mine && pc.mine.use > 0) pv.push('<span title="地雷：Σ归因伤/(1.5×出手)（触发率 ' + pc.mine.triggerRate + '% / 自覆盖 ' + pc.mine.overwritten + ' / 过期 ' + pc.mine.expired + '）">地雷 <b>' + pc.mine.effectRate + '%</b>（' + pc.mine.use + '手）</span>');
      if (pc.mirror && pc.mirror.use > 0) pv.push('<span title="镜面反射：有效率 / 无效 ' + pc.mirror.noEffect + ' / 低费白赚亏(<=1EP) ' + pc.mirror.cheapCopyRate + '% / 均价 ' + pc.mirror.avgCopiedEp + 'EP">镜面 <b>' + pc.mirror.effectRate + '%</b>（廉价 ' + pc.mirror.cheapCopyRate + '%/' + pc.mirror.use + '手）</span>');
      if (pc.ring && pc.ring.use > 0) pv.push('<span title="聚能环：EP回收率（' + pc.ring.chains + '链 · 1手断链 ' + pc.ring.oneTurnAbort + ' · 净EP ' + pc.ring.netEp + ' · 均长 ' + pc.ring.avgChainLen + '）">环 <b>' + pc.ring.effectRate + '%</b>（断' + pc.ring.abortRate + '%/' + pc.ring.chains + '链）</span>');
      if (pc.purify && pc.purify.use > 0) pv.push('<span title="净化：真实解控率(含解禁用/火弱/待挑)（0咒 ' + pc.purify.zeroCurse + ' · 误清自雷/针 ' + pc.purify.selfBuffLost + '）">净化 <b>' + pc.purify.effectRate + '%</b>（' + pc.purify.use + '手）</span>');
      if (pc.taunt && pc.taunt.use > 0) pv.push('<span title="挑衅：逼出合规+违约罚血率（违约 ' + pc.taunt.penalized + ' · 逼攻 ' + pc.taunt.forcedAttack + ' · 先死/被净化 ' + pc.taunt.purifiedOrDied + '）">挑衅 <b>' + pc.taunt.effectRate + '%</b>（罚' + pc.taunt.penaltyRate + '%/' + pc.taunt.use + '手）</span>');
      if (pc.snipe && pc.snipe.use > 0) pv.push('<span title="狙击枪：伤/手（爆头 ' + pc.snipe.headshots + ' · 被攻打断 ' + pc.snipe.interruptedByAtk + '）">狙击 <b>' + pc.snipe.effectRate + '%</b>（断' + pc.snipe.interruptRate + '%/' + pc.snipe.use + '手）</span>');
      if (pc.dualGun && pc.dualGun.use > 0) pv.push('<span title="双枪：Σ伤/(1.5×手)（双发命中率 ' + pc.dualGun.hitShotsRate + '% · 被弹 ' + pc.dualGun.reflects + '）">双枪 <b>' + pc.dualGun.effectRate + '%</b>（' + pc.dualGun.use + '手）</span>');
      if (pc.rod && pc.rod.use > 0) pv.push('<span title="避雷针：当回合反制+3回合盾触发率（A ' + pc.rod.modeA + ' / B中 ' + pc.rod.modeBTriggered + ' / 过期 ' + pc.rod.modeBExpired + '）">避雷 <b>' + pc.rod.effectRate + '%</b>（' + pc.rod.use + '手）</span>');
      const over2 = [];
      if (pc.tank && pc.tank.use > 0) over2.push('坦' + pc.tank.effectRate + '%(溢' + pc.tank.unneededRate + '%/' + pc.tank.use + ')');
      if (pc.sword && pc.sword.use > 0) over2.push('剑' + pc.sword.effectRate + '%(溢' + pc.sword.unneededRate + '%/' + pc.sword.use + ')');
      if (over2.length) pv.push('<span title="2EP穿防/穿反卡对无防目标溢价比例">' + over2.join(' · ') + '</span>');
      const defs = [];
      for (const [dk, dn] of [['guard', '防'], ['reflect', '反'], ['bagua', '卦'], ['shift', '无极'], ['jinshield', '金'], ['armor', '藤']]) {
        const dv = pc[dk];
        if (dv && dv.use > 0) defs.push(dn + ' ' + dv.qualityRate + '%(' + dv.use + ')');
      }
      if (defs.length) pv.push('<span title="常规防御质量 (有效+0.5×被穿透)/手数">' + defs.join(' · ') + '</span>');
      if (pv.length) h += '<div class="clbar">' + pv.join(' · ') + '</div>';
    }
    if (s1.envOnlySkills.length) h += '<div class="envonly">镜像看不见但环境会：' + s1.envOnlySkills.map(k => '<i title="' + esc(keyName[k] || k) + '">' + esc(keyName[k] || k) + '</i>').join('') + '</div>';
    h += '<div class="heat">';
    const totC = s1.totalCells || 120;
    for (const s of SK30) {
      const cov = s1.coverage[s.key] || 0;
      const uses = s1.totalUses[s.key] || 0;
      const dead = DEAD_CARDS.includes(s.key) && !cov ? ' dead' : '';
      h += '<span class="cell' + dead + '" style="' + covColor(cov) + '" title="' + esc(s.name) + '（' + s.key + '）· 覆盖 ' + cov + '/' + totC + ' 格 · ' + uses + ' 手' + (dead ? ' · 死卡短名单' : '') + '">' + esc(s.key.slice(0, 5)) + '</span>';
    }
    h += '</div>';
    h += strengthRows(d, cm);
    h += '</div>';
    return h;
  }

  function bandSection(name, label, list, a) {
    const n = list.length;
    const allKeys = [...new Set(list.flatMap(d => (d.stage1 && d.stage1.coverage) ? Object.keys(d.stage1.coverage) : []))];
    const T3 = allKeys.filter(k => !T1.includes(k) && !T2.includes(k) && !T4.includes(k));
    const TIER_DEF = [['T1', T1], ['T2', T2], ['T3', T3], ['T4', T4]];
    let okN = 0, shortSum = 0;
    const pillGroups = [];
    for (const [t, keys] of TIER_DEF) {
      const nn = tierNeed(t, n);
      const pills = [];
      for (const k of keys) {
        const R = RULER[k] || { kind: 'none' };
        let have = 0, covN = 0;
        for (const d of list) {
          if (!d.stage1) continue;
          const p = probe(d.stage1, k);
          if (p.cov > 0) covN++;
          if (R.kind === 'abs' ? p.pass === true : p.cov > 0) have++;
        }
        const ok = have >= nn;
        if (ok) okN++; else shortSum += (nn - have);
        const minD = R.minDose != null ? R.minDose : DOSE;
        const ruleTxt = R.kind === 'abs' ? ('有效票：' + (R.why || R.f) + (R.bar != null && R.f !== '__ring' ? ' ≥' + R.bar : '') + ' 且 ≥' + minD + '手') : (R.kind === 'rel' ? '相对尺（数会用 cov>0）' : '仅记录（数会用 cov>0）');
        const cls = ok ? (R.kind === 'none' ? 'q qrec' : 'q qok') : 'q qbad';
        const nm = keyName[k] || k;
        const valTxt = R.kind === 'abs' ? (have + '/' + covN + '/' + n) : ('—/' + covN + '/' + n);
        const gapTxt = ok ? '达标' : ('差 ' + (nn - have));
        pills.push('<span class="' + cls + '" title="' + esc(t + ' · ' + nm + '（' + k + '）· ' + ruleTxt + ' · 有用 ' + (R.kind === 'abs' ? have : '—') + ' / 会用 ' + covN + ' / 全部 ' + n + '（需≥' + nn + ' · ' + gapTxt + '）') + '">' + esc(nm) + ' ' + valTxt + '</span>');
      }
      if (pills.length) pillGroups.push('<div class="qgrp"><span class="qtl">' + t + '≥' + nn + '</span>' + pills.join('') + '</div>');
    }
    const sumTag = '<span class="qsum ' + (shortSum === 0 ? 'qok' : 'qbad') + '">4级覆盖 OK ' + okN + ' · 缺口 ' + shortSum + '</span>';
    let h = '<section data-band="' + esc(name) + '"><div class="bhead bhead-cov"><div class="btop"><h2>' + esc(label) + '<span class="bn">' + n + ' 枚 · 池级并集 ' + a.union.length + '/30</span></h2>' + sumTag + '</div><div class="qgrid">' + pillGroups.join('') + '</div><div class="qnote">口径：<code>tools/gap-lib.mjs</code>（与 <code>pool-skill-coverage.mjs</code> 同源）；胶囊格式：<strong>有用/会用/全部</strong>（无绝对效尺的 <code>rel/none</code> 技显示 <code>—/会用/全部</code>）；绿/红按行首目标 <code>≥N</code> 判定。</div></div>';
    h += '<div class="pgrid">' + list.map(packCard).join('') + '</div></section>';
    return h;
  }

  function overviewSection(allDocs) {
    const bandOfDoc = d => (d.tier === 'hard' ? 'hard' : 'soft');
    const ordered = [...bands.hard, ...bands.soft];
    const fmtUse = r => {
      if (!r || r <= 0) return '—';
      const p = r * 100;
      if (p < 0.01) return '<0.01%';
      if (p < 0.1) return p.toFixed(2) + '%';
      if (p < 10) return p.toFixed(1) + '%';
      return p.toFixed(1) + '%';
    };
    const fmtCov = (c, tot) => !c ? '—' : Math.round(100 * c / Math.max(1, tot)) + '%';
    const heatBg = (frac, isCov) => {
      if (!frac || frac <= 0) return '';
      const t = isCov ? Math.min(1, frac) : Math.min(1, Math.pow(frac / 0.35, 0.45));
      const a = (0.10 + t * 0.48).toFixed(2);
      return 'background:rgba(45,212,191,' + a + ');color:' + (t > 0.62 ? '#ecfffb' : '#dfe3ec');
    };
    const maxCells = Math.max(...ordered.map(d => (d.stage1 && d.stage1.totalCells) || 0), 120);
    let h = '<section class="ovsec"><div class="bhead"><h2>技能 × 冠军包使用率总览<span class="bn">' + ordered.length + ' 枚 × ' + SK30.length + ' 技（列按困难/简单分带，点击列名跳至单包卡片）</span></h2>'
      + '<div class="mtoggle"><button type="button" class="on" data-metric="use">出手占比 (手数/总决策)</button><button type="button" data-metric="cov">环境覆盖率 (≥3手格/' + maxCells + ')</button></div></div>';
    h += '<div class="ovwrap"><table class="ovtab" id="ovtab"><thead><tr><th class="sticky">技能</th><th class="sumcol">在用包</th><th class="sumcol">全池均值</th>';
    for (const d of ordered) {
      const b = bandOfDoc(d);
      h += '<th data-tier="' + b + '" class="pcol ' + (b === 'hard' ? 'ph' : 'ps') + '"><a href="#pack-' + esc(d.id) + '" title="' + esc(d.id) + '（' + (b === 'hard' ? '困难' : '简单') + ' · 并集 ' + (d.stage1 ? d.stage1.unionN : '?') + '/30）">' + esc(d.id) + '</a></th>';
    }
    h += '</tr></thead><tbody>';
    for (const s of SK30) {
      let activePacks = 0, useSum = 0, covSum = 0, measuredPacks = 0;
      for (const d of ordered) {
        if (!d.stage1) continue;
        measuredPacks++;
        const uses = (d.stage1.totalUses && d.stage1.totalUses[s.key]) || 0;
        const dec = Math.max(1, d.stage1.decN || 0);
        const cov = (d.stage1.coverage && d.stage1.coverage[s.key]) || 0;
        const tot = Math.max(1, d.stage1.totalCells || 120);
        if (uses > 0) activePacks++;
        useSum += uses / dec;
        covSum += cov / tot;
      }
      const meanUse = measuredPacks ? useSum / measuredPacks : 0;
      const meanCov = measuredPacks ? covSum / measuredPacks : 0;
      const deadCls = DEAD_CARDS.includes(s.key) && activePacks === 0 ? ' ovdead' : '';
      h += '<tr class="' + deadCls.trim() + '"><td class="sticky skname" title="' + esc(s.name) + ' (' + esc(s.key) + ')"><b>' + esc(s.name) + '</b> <code>' + esc(s.key) + '</code></td>'
        + '<td class="sumcol">' + activePacks + '/' + measuredPacks + '</td>'
        + '<td class="sumcol mcell" data-utext="' + fmtUse(meanUse) + '" data-ctext="' + fmtCov(meanCov * maxCells, maxCells) + '">' + fmtUse(meanUse) + '</td>';
      for (const d of ordered) {
        const b = bandOfDoc(d);
        if (!d.stage1) { h += '<td data-tier="' + b + '" class="zero">—</td>'; continue; }
        const uses = (d.stage1.totalUses && d.stage1.totalUses[s.key]) || 0;
        const dec = Math.max(1, d.stage1.decN || 0);
        const cov = (d.stage1.coverage && d.stage1.coverage[s.key]) || 0;
        const tot = Math.max(1, d.stage1.totalCells || 120);
        const uFrac = uses / dec;
        const cFrac = cov / tot;
        const uTxt = fmtUse(uFrac);
        const cTxt = fmtCov(cov, tot);
        const uStyle = heatBg(uFrac, false);
        const cStyle = heatBg(cFrac, true);
        h += '<td data-tier="' + b + '" class="mcell' + (uses === 0 ? ' zero' : '') + '"'
          + ' style="' + uStyle + '" data-ustyle="' + uStyle + '" data-cstyle="' + cStyle + '"'
          + ' data-utext="' + uTxt + '" data-ctext="' + cTxt + '"'
          + ' title="' + esc(d.id) + ' · ' + esc(s.name) + '（' + esc(s.key) + '）：出手 ' + uses + '/' + dec + '（' + uTxt + '）‖ 覆盖 ' + cov + '/' + tot + ' 格（' + cTxt + '）">'
          + uTxt + '</td>';
      }
      h += '</tr>';
    }
    h += '</tbody></table></div></section>';
    return h;
  }

  const builtAt = new Date().toISOString();
  let html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">';
  html += '<title>Epirus 池级 Skill-Report</title><style>';
  html += 'body{background:#0b0e14;color:#dfe3ec;font:13px/1.55 system-ui,"Microsoft YaHei",sans-serif;margin:0;padding:22px 26px}a{color:#9fc3ff;text-decoration:none}a:hover{text-decoration:underline}';
  html += 'h1{font-size:19px;margin:0 0 2px}h2{font-size:15px;margin:0;color:#e8ecf5}.sub{color:#7f879b;font-size:12px;margin:2px 0 14px}';
  html += '.stamp{display:inline-block;background:#141926;border:1px solid #232b3d;border-radius:6px;padding:3px 9px;margin:0 6px 6px 0;font-size:11px;color:#9aa3ba}.stamp b{color:#cfd6e6}';
  html += '.bhead{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin:26px 0 10px;border-bottom:1px solid #1d2433;padding-bottom:8px}.bhead-cov{flex-direction:column;align-items:stretch;gap:7px}.btop{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}.bn{font-weight:400;color:#7f879b;font-size:12px;margin-left:10px}';
  html += '.qgrid{display:flex;flex-direction:column;gap:5px}.qgrp{display:flex;flex-wrap:wrap;align-items:center;gap:5px}.qtl{font-size:10px;font-weight:700;color:#7f879b;min-width:44px;font-family:ui-monospace,Consolas,monospace}.q{font-size:11px;padding:2px 8px;border-radius:10px;background:#141926;border:1px solid #232b3d;color:#8b93a7}.q i{font-style:normal;opacity:.65;margin-left:2px}.qok{border-color:#1f5c4a;color:#5ee0b8}.qbad{border-color:#6b2b2b;color:#f08c8c;background:#1f1215}.qrec{border-color:#2a3347;color:#9aa3ba}.qsum{font-size:11px;font-weight:700;padding:2px 10px;border-radius:10px;background:#141926;border:1px solid #232b3d}.qnote{font-size:10.5px;color:#6f788c}';
  html += '.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,430px),1fr));gap:12px}';
  html += '.pcard{background:#10141d;border:1px solid #1e2534;border-radius:10px;padding:12px 14px}';
  html += '.phead{display:flex;align-items:center;gap:8px;margin-bottom:8px}.pid{font-size:14px;color:#f2f5fb}.chip{font-size:10px;padding:1px 7px;border-radius:9px;font-weight:700}.ch{background:#3b2f14;color:#f5b95e}.cs{background:#123a33;color:#5ee0b8}';
  html += '.fresh{font-size:10px;padding:1px 7px;border-radius:9px}.fok{background:#122b24;color:#4fd6a2}.fexp{background:#3a1515;color:#f08c8c}.when{margin-left:auto;font-size:10px;color:#69718a}';
  html += '.mrow{display:flex;gap:14px;margin:6px 0 8px}.m{font-size:11px;color:#7f879b}.m b{font-size:15px;color:#e8ecf5;margin-right:3px;font-weight:700}';
  html += '.envonly{font-size:11px;color:#8fb7ff;margin:2px 0 6px}.envonly i{font-style:normal;background:#152036;border-radius:4px;padding:1px 5px;margin-right:4px}';
  html += '.clbar{font-size:11px;color:#9aa3ba;background:#131824;border:1px solid #1d2536;border-radius:6px;padding:3px 8px;margin:2px 0 7px}.clbar .mute{color:#5e677d}.lowu{font-style:normal;font-size:9px;opacity:.65;margin-left:2px}';
  html += '.subinfo{font-size:10px;color:#8b93a7;margin-top:2px;line-height:1.35}';
  html += '.heat{display:flex;flex-wrap:wrap;gap:3px;margin:6px 0 10px}.cell{font-size:9px;padding:2px 4px;border-radius:4px;letter-spacing:.2px}.cell.dead{outline:1px dashed #7d3b3b}';
  html += '.none{color:#69718a;font-size:12px;padding:6px 0}';
  html += '.stab{width:100%;border-collapse:collapse;margin-top:6px}.stab th,.stab td{font-size:11px;padding:3px 6px;text-align:left;border-bottom:1px solid #182030;color:#aeb6c8}.stab th{color:#69718a;font-weight:600}';
  html += '.pos{color:#5ee0b8}.neg{color:#f08c8c}.pos i,.neg i{font-style:normal;opacity:.7;font-size:10px}';
  html += '.tag{font-size:10px;padding:1px 7px;border-radius:9px;font-weight:700}.vmain{background:#123a2b;color:#4fd6a2}.vlearn{background:#3a2c10;color:#f5b95e}.vpit{background:#3a1a1a;color:#f08c8c}.vnoise{background:#232b3d;color:#9aa3ba}.vna{background:#20242e;color:#69718a}.v0{background:#232b3d;color:#8b93a7}.ban{color:#f5b95e;font-size:10px}';
  html += '.filters{display:flex;gap:8px;margin:0 0 6px}button{background:#141926;border:1px solid #232b3d;color:#9aa3ba;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer}button.on{border-color:#2dd4bf;color:#2dd4bf}';
  html += '.mtoggle{display:flex;gap:6px}.ovwrap{overflow-x:auto;border:1px solid #1e2534;border-radius:10px;background:#10141d}';
  html += '.ovtab{border-collapse:collapse;font-size:11px;white-space:nowrap;width:100%}';
  html += '.ovtab th,.ovtab td{padding:4px 7px;border-bottom:1px solid #182030;border-right:1px solid #141b28;text-align:right;font-variant-numeric:tabular-nums}';
  html += '.ovtab th{background:#121723;color:#9aa3ba;font-weight:600;position:sticky;top:0;z-index:2}';
  html += '.ovtab .sticky{position:sticky;left:0;background:#10141d;z-index:3;text-align:left;min-width:138px;border-right:1px solid #263147}';
  html += '.ovtab thead .sticky{background:#121723;z-index:4}';
  html += '.ovtab .sumcol{background:#111622;color:#cfd6e6;text-align:right}';
  html += '.ovtab .skname b{color:#e8ecf5;font-weight:600}.ovtab .skname code{color:#6f7891;font-size:10px}';
  html += '.ovtab th.pcol a{color:inherit}.ovtab th.ph{color:#f5b95e}.ovtab th.ps{color:#5ee0b8}';
  html += '.ovtab td.zero{color:#3c4559}.ovtab tr.ovdead td.sticky b{color:#f08c8c}';
  html += 'footer{margin-top:26px;color:#5b6377;font-size:11px}';
  html += '</style></head><body>';
  html += '<h1>Epirus 池级 Skill-Report</h1>';
  html += '<div class="sub">困难 / 简单两带逐包的跨环境覆盖（观察层）与分层强度（强度层）。数据真源 <code>data/skill-report/&lt;id&gt;.json</code>；本页为烘焙产物，不许手改。· <a href="index.html">← 返回冠军演化图</a> · <a href="trends.html">A/B 趋势 ↗</a></div>';
  html += '<div>'
    + '<span class="stamp">fixture <b>' + esc(fxKeys.join(' / ') || '—') + '</b></span>'
    + '<span class="stamp">规则指纹 <b>' + esc(bundleFp || '—') + '</b></span>'
    + '<span class="stamp">在池 <b>' + docs.length + '/' + pool.length + '</b> 枚已测</span>'
    + '<span class="stamp">烘焙 <b>' + esc(builtAt.slice(0, 16).replace('T', ' ')) + '</b></span>'
    + '</div>';
  const cellCount = Math.max(...docs.map(d => (d.stage1 && d.stage1.totalCells) || 0), 120);
  html += '<div class="filters"><button class="on" data-f="all">全部</button><button data-f="hard">困难带</button><button data-f="soft">简单带</button><span class="sub" style="margin:0 0 0 10px;align-self:center">先看上方 30 技 × ' + docs.length + ' 包总览矩阵（默认出手占比），再看下方逐包热力（≥3 手覆盖 /' + cellCount + ' 格，虚线框=死卡 0 覆盖）与分层强度</span></div>';
  html += overviewSection(docs);
  html += bandSection('hard', '困难 · 冠军带', bands.hard, agg.hard);
  html += bandSection('soft', '简单 · 陪练带', bands.soft, agg.soft);
  html += '<footer>口径注记：总览默认出手占比 = Stage 1 观察层各包总出手数/总决策数，也可切换覆盖率（≥3手格/' + cellCount + '）；逐包覆盖/并集/换招JS = Stage 1 观察层（fixtures.tsv 声明的对手矩阵 × 2/3/5/8 人 × multi/long × 10 局/格，ε=0.15 冠军自由发挥）；Δ_rich=富裕经济强制/消融配对差（潜力），Δ_nat=原生经济（实际含机会成本）；判语先过 |Δ|&gt;1.96·SE（承 skill-report v1.5.190 Q-9 纪律）。配额行 = 观察层口径的方向读数，验收以 tools/champion-gate.mjs 为准。</footer>';
  html += '<script>(function(){var bs=document.querySelectorAll(".filters button");bs.forEach(function(b){b.onclick=function(){bs.forEach(function(x){x.classList.remove("on")});b.classList.add("on");var f=b.dataset.f;document.querySelectorAll("section[data-band]").forEach(function(s){s.style.display=(f==="all"||s.dataset.band===f)?"":"none"});document.querySelectorAll("#ovtab [data-tier]").forEach(function(c){c.style.display=(f==="all"||c.dataset.tier===f)?"":"none"});};});var ms=document.querySelectorAll(".mtoggle button");ms.forEach(function(b){b.onclick=function(){ms.forEach(function(x){x.classList.remove("on")});b.classList.add("on");var m=b.dataset.metric;document.querySelectorAll("#ovtab .mcell").forEach(function(td){td.textContent=(m==="cov"?td.dataset.ctext:td.dataset.utext);if(td.dataset.cstyle!=null){td.setAttribute("style",m==="cov"?td.dataset.cstyle:td.dataset.ustyle);var z=(td.textContent==="—");td.classList.toggle("zero",z);}var s=document.querySelector(".filters button.on");if(s&&s.dataset.f!=="all"&&td.dataset.tier&&td.dataset.tier!==s.dataset.f)td.style.display="none";});};});})();</script>';
  html += '</body></html>';
  const out = join(ROOT, 'champion-map/skill-report.html');
  writeFileSync(out, html, 'utf8');
  if (!quiet) console.log('skill-report 页已烘焙 → ' + out + '（' + html.length + ' 字节，' + docs.length + ' 枚，missing=' + missing.length + '，stage2Missing=' + missingStage2.length + '）');
  return { out, docs: docs.length, missing: missing.length, stage2Missing: missingStage2.length };
}

if (process.argv[1] && process.argv[1].endsWith('build-skill-page.mjs')) {
  bake({ quiet: process.argv.includes('--quiet') });
}
