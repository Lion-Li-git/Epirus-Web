/* 面试外岛的机制探针：`ISL6-RICH-s7` 打不过 2P 考卷里的 `mix`（全能型 st:mix）那一格，到底是怎么输的。
 *   与 `tools/promote-champion2p.mjs` 同装配（同 seed 公式 20260207 + i*977、同 pickChampion temp 0.15、同换边公平化），
 *   只是把每局的 `st.events` 留下做归因：谁把它打死（伤害来源卡）、它自己在打什么、局有多长、珠有没有囤死。
 *   用法：node scratch/probe-mix-gap.mjs <pack.bak> [基准名=mix] [局数=200] */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { P2_FNAME, P2_NAMES } from '../tools/p2-baselines.mjs';
import { loadChamp } from '../tools/audit-lib.mjs';

const PACK = process.argv[2];
const OPP = process.argv[3] || 'mix';
const GAMES = Math.max(2, Number(process.argv[4] || 200));
if (!PACK) { console.error('⛔ 用法：node scratch/probe-mix-gap.mjs <pack.bak> [基准名] [局数]'); process.exit(2); }
if (!P2_NAMES.includes(OPP)) { console.error('⛔ 基准名不在 20 名单里：' + OPP + ' ⇒ ' + P2_NAMES.join(',')); process.exit(2); }

const sb = { console, Math, JSON, Object, Array, Number, String, Error, Infinity, isNaN, parseInt, parseFloat, Date, window: {} };
sb.globalThis = sb;
for (const f of ['js/core/rules.js', 'js/core/state.js', 'js/core/resolve.js', 'js/core/play.js',
  'js/train/bots.js', 'js/train/policy.js', 'js/train/policy2.js', 'js/train/evo.js', 'js/train/trainer.js']) {
  vm.runInNewContext(readFileSync(f, 'utf8'), sb, { filename: f });
}
const W = sb.window, T = W.EpirusTrainer, P = W.EpirusPolicy, B = W.EpirusBots, R = W.EpirusRules, S = W.EpirusState, Play = W.EpirusPlay;
const params = loadChamp(W, PACK);
if (!params || !params.length) { console.error('⛔ 包解不出参数：' + PACK); process.exit(3); }
const fn = B[P2_FNAME[OPP]];
if (typeof fn !== 'function') { console.error('⛔ EpirusBots.' + P2_FNAME[OPP] + ' 不存在'); process.exit(2); }
const SEED0 = 20260207 + P2_NAMES.indexOf(OPP) * 977;

const champSel = function (state, pid, legal) {
  const aff = legal.filter((l) => l.affordable);
  const base = aff.length ? aff : [{ key: R.SK.JI, affordable: true }];
  return T.pickChampion(state, pid, base, params, 0.15);
};

const KEYNAME = {};
for (const k in R.byKey) KEYNAME[R.byKey[k].key] = R.byKey[k].name || k;
const nm = (k) => KEYNAME[k] || k;

function game(seed, champFirst) {
  /* 装配逐字照 `js/train/evo.js:345-352` 的 `oneGame`（考卷就是它跑的）：默认人数 + 同一个 slotSalt 公式。
   * `slotSaltFor` 没导出，所以把 137-141 那三行抄过来——抄错就是"另一台桌子"，读数不可比，故写明出处。 */
  const st = S.createState('multi', { next: T.mulberry32(seed) });
  let h = (Math.imul((seed | 0) + 1, 0x9e3779b9) ^ 0x5bf03635) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 13;
  st.slotSalt = h >>> 0;
  const c = champFirst ? [champSel, fn] : [fn, champSel];
  Play.autoGameN(st, c);
  const me = champFirst ? 0 : 1, op = 1 - me;
  const rec = { win: st.winner === me, draw: st.winner === 'draw', rounds: st.round,
    myCast: {}, opCast: {}, myDmgOut: {}, myDmgIn: {}, ji: 0, opJi: 0, beadGot: 0, beadSpent: 0, beadRot: 0, reflectIn: 0 };
  for (const e of st.events) {
    if (e.type === 'action' && e.outcome === 'ok') {
      if (e.pid === me) { rec.myCast[e.key] = (rec.myCast[e.key] || 0) + 1; if (e.key === R.SK.JI) rec.ji++; }
      else { rec.opCast[e.key] = (rec.opCast[e.key] || 0) + 1; if (e.key === R.SK.JI) rec.opJi++; }
    } else if (e.type === 'damage') {
      if (e.to === me) { const src = e.source == null ? (e.reason === '终局收缩' ? '终局收缩' : '无来源') : nm(e.via || (st.players[e.source] && st.players[e.source].lastSkill) || '?'); rec.myDmgIn[src] = (rec.myDmgIn[src] || 0) + e.amt; }
      else if (e.source === me) { const via = nm(e.via || (st.players[me] && st.players[me].lastSkill) || '?'); rec.myDmgOut[via] = (rec.myDmgOut[via] || 0) + e.amt; }
    } else if (e.type === 'reflect' && e.to === me) rec.reflectIn++;
    else if (e.type === 'bead' && e.pid === me) { if (e.delta > 0) rec.beadGot++; else if (e.delta < 0) rec.beadSpent++; }
  }
  return rec;
}

const all = [];
for (let i = 0; i < GAMES; i++) all.push(game(SEED0 + i, i % 2 === 0));
const wr = (all.filter((g) => g.win).length + all.filter((g) => g.draw).length * 0.5) / GAMES;
const grp = (rows, tag) => {
  if (!rows.length) { console.log('  ' + tag + '：n=0'); return; }
  const sum = (f) => rows.reduce((a, r) => a + f(r), 0);
  const tally = (field) => { const m = {}; for (const r of rows) for (const k in r[field]) m[k] = (m[k] || 0) + r[field][k]; return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const sumIn = (r) => Object.values(r.myDmgIn).reduce((a, b) => a + b, 0);
  const sumOut = (r) => Object.values(r.myDmgOut).reduce((a, b) => a + b, 0);
  console.log('  ' + tag + '：n=' + rows.length + ' ‖ 局长 ' + (sum((r) => r.rounds) / rows.length).toFixed(1) +
    ' ‖ **我打出 ' + (sum(sumOut) / rows.length).toFixed(2) + '/局 · 我承受 ' + (sum(sumIn) / rows.length).toFixed(2) + '/局 · 交换比 ' +
    (sum(sumOut) / Math.max(1e-9, sum(sumIn))).toFixed(2) + '**' +
    ' ‖ 我方出手/局 ' + (sum((r) => Object.values(r.myCast).reduce((a, b) => a + b, 0)) / rows.length).toFixed(1) +
    '（ジ占 ' + (100 * sum((r) => r.ji) / Math.max(1, sum((r) => Object.values(r.myCast).reduce((a, b) => a + b, 0)))).toFixed(0) + '%）' +
    ' ‖ 对面出手/局 ' + (sum((r) => Object.values(r.opCast).reduce((a, b) => a + b, 0)) / rows.length).toFixed(1) + '（ジ占 ' +
    (100 * sum((r) => r.opJi) / Math.max(1, sum((r) => Object.values(r.opCast).reduce((a, b) => a + b, 0)))).toFixed(0) + '%）');
  console.log('     我方出手分布：' + tally('myCast').slice(0, 8).map(([k, v]) => nm(k) + ' ' + v).join(' ‖ '));
  console.log('     对面出手分布：' + tally('opCast').slice(0, 8).map(([k, v]) => nm(k) + ' ' + v).join(' ‖ '));
  console.log('     我打出的伤害：' + tally('myDmgOut').slice(0, 6).map(([k, v]) => k + ' ' + v.toFixed(0)).join(' ‖ '));
  console.log('     我承受的伤害：' + tally('myDmgIn').slice(0, 6).map(([k, v]) => k + ' ' + v.toFixed(0)).join(' ‖ '));
  console.log('     反弹触发/局 ' + (sum((r) => r.reflectIn) / rows.length).toFixed(2) + ' ‖ 得珠/局 ' + (sum((r) => r.beadGot) / rows.length).toFixed(2) +
    ' ‖ 花珠/局 ' + (sum((r) => r.beadSpent) / rows.length).toFixed(2) + ' ‖ 过期珠/局 ' + (sum((r) => r.beadRot) / rows.length).toFixed(2));
};
console.log('# ' + PACK + ' vs ' + OPP + '（' + P2_FNAME[OPP] + '）· ' + GAMES + ' 局 · seedBase=' + SEED0 + ' · 与 2P 考卷同装配');
console.log('  胜率（含换边，平局算半分）= ' + (wr * 100).toFixed(2) + '%');
grp(all.filter((g) => g.win || g.draw), '赢/平的那批');
grp(all.filter((g) => !g.win && !g.draw), '输的那批');
grp(all, '全部');
