/* legd-probe.cjs —— selftest3 腿D「尾同源」在 AB1 产物上红的成因探针（12-08 夜班）
 * 复刻 selftest3 的决策点收集（同 seed / 同 rnd），打印 pts[7] 的候选键序列：
 *   若同一键出现多次 ⇒ 腿D 的 fallback `p.cands.map(c=>c.key)` 与 forwardCands 实际用的 tape.keys 不同形 ⇒ 红是尺的形状，不是包的病。 */
import { pathToFileURL } from 'node:url';
const { sandbox, loadChamp } = await import('../../../tools/audit-lib.mjs');
const W = sandbox();
const P = W.EpirusPolicy, T = W.EpirusTrainer, S = W.EpirusState, Play = W.EpirusPlay;
const { install, readPack2, packInstallCfg } = await import('../../../training/proto2/arch2.mjs');
loadChamp(W, 'js/bundled-champion-3p.js');
const PACK = process.argv[2];
const raw = readPack2(PACK);
install(W, packInstallCfg(raw, {}).cfg);
const params = Float64Array.from(P.unpack(raw, true));
const { layoutOf, tailOf } = await import('../../../training/proto2/pg-lib.mjs');
const ly = layoutOf(P);
let seed = 20261031;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pts = [];
let g = 0;
while (pts.length < 50 && g < 400) {
  g++;
  const st = S.createState('multi', { next: T.mulberry32(1000 + g) }, 3);
  st.slotSalt = (g * 7919) % 100000;
  const ch = T.policyChooserN(params, 0.15);
  for (let r = 0; r < 14 && !st.over; r++) {
    for (let pid = 0; pid < 3; pid++) {
      if (st.p[pid].hp <= 0) continue;
      const legal = Play.legalActions(st, pid);
      if (pts.length < 50 && rnd() < 0.12) {
        const cands = P.candidatesFor(st, pid, T.econBase(st, pid, legal), { lockTarget: false }) || [];
        if (cands.length >= 2) {
          const snap = S.cloneState(st);
          snap.rng = { next: mulberry(12345) };
          pts.push({ st: snap, pid, cands: P.candidatesFor(snap, pid, T.econBase(snap, pid, legal), { lockTarget: false }) || [] });
        }
      }
      const pk = ch(st, pid, legal);
      S.attemptAction(st, pid, pk.key, { target: pk.target, target2: pk.target2, bead: pk.bead });
    }
    W.EpirusResolve.resolveActions(st);
    W.EpirusResolve.endTurn(st);
  }
}
const p = pts[7];
const rawKeys = p.cands.map((c) => c.key);
const uniq = [...new Set(rawKeys)];
const fr = P.forwardCands(p.st, p.pid, p.cands, params, { temp: 0.15 });
const frT = P.forwardCands(p.st, p.pid, p.cands, params, { temp: 0.15, wantTape: 1 });
const tapeKeys = frT.tape ? frT.tape.keys : null;
const tFallback = tailOf(fr.logits, rawKeys, 0.15);
let dBad = 0;
for (let i = 0; i < fr.probs.length; i++) if (Math.abs(tFallback.probs[i] - fr.probs[i]) > 1e-15) dBad++;
console.log('PACK ' + PACK.replace(/^.*[\\/]/, '') + ' ‖ 决策点 ' + pts.length);
console.log('pts[7] 候选数 ' + rawKeys.length + ' ‖ 去重后 ' + uniq.length + ' ‖ 重复键 ' + rawKeys.length + uniq.length + ' 个 ⇒ ' + rawKeys.join(','));
console.log('forwardCands probs 长度 ' + fr.probs.length + ' ‖ tape 是否存在（本次未开 wantTape）：' + Boolean(fr.tape));
console.log('用 fallback 键重算 ⇒ 不符格数 ' + dBad + '（腿D 报的就是这个数）');
if (tapeKeys) {
  console.log('真实 tape.keys ' + tapeKeys.length + ' ‖ ' + tapeKeys.join(','));
  let diff = 0;
  for (let i = 0; i < rawKeys.length; i++) if (rawKeys[i] !== tapeKeys[i]) { if (diff < 8) console.log('   位置 ' + i + '：cands=' + rawKeys[i] + ' 但 tape=' + tapeKeys[i] + '（该候选 target=' + p.cands[i].target + '）'); diff++; }
  console.log('fallback 键与真实 tape.keys 不同的位置数：' + diff);
  const t2 = tailOf(frT.logits, tapeKeys, 0.15);
  let d2 = 0;
  for (let i = 0; i < fr.probs.length; i++) if (Math.abs(t2.probs[i] - fr.probs[i]) > 1e-15) d2++;
  console.log('改用真实 tape.keys 重算 ⇒ 不符格数 ' + d2);
}
