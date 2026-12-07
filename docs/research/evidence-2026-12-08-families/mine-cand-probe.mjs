/* mine-cand-probe.mjs —— 训练采集面上「地雷」这一手到底可不可得（12-08 夜班 AB2 判负后的成因探针）
 * 三件事：① 5 人局中盘状态里 candidatesFor 是否给出 mine；② 给出时 ep/冷却门槛是什么；
 *         ③ 让 ration6b 教师在这些状态上真跑一遍 pickKey 链，看它回到哪一手（是否被 curse/经济门吃光）。 */
const { sandbox, loadChamp } = await import('../../../tools/audit-lib.mjs');
const { install, readPack2, packInstallCfg } = await import('../../../training/proto2/arch2.mjs');
const W = sandbox();
const P = W.EpirusPolicy, T = W.EpirusTrainer, S = W.EpirusState, Play = W.EpirusPlay, R = W.EpirusRules;
loadChamp(W, 'js/bundled-champion-3p.js');
const PACK = process.argv[2] || 'docs/artifacts/V2-E3B-F60-PPO.bak';
const raw = readPack2(PACK);
install(W, packInstallCfg(raw, {}).cfg);
const params = Float64Array.from(P.unpack(raw, true));
const ch = T.policyChooserN(params, 0.15);

let n5 = 0, withMine = 0, mineLegal = 0, examples = [];
for (let g = 0; g < 60; g++) {
  for (const n of [3, 5, 8]) {
    const st = S.createState('multi', { next: T.mulberry32(4000 + g * 31 + n) }, n);
    st.slotSalt = (g * 7919) % 100000;
    for (let r = 0; r < 10 && !st.over; r++) {
      for (let pid = 0; pid < n; pid++) {
        if (st.p[pid].hp <= 0) continue;
        const legal = Play.legalActions(st, pid);
        const alive = st.p.filter((q) => q && q.hp > 0).length;
        const cands = P.candidatesFor(st, pid, T.econBase(st, pid, legal), { lockTarget: false }) || [];
        if (n === 5 && alive >= 4) {
          n5++;
          const hasMineCand = cands.some((c) => c.key === R.SK.MINE);
          const legalMine = (legal || []).some((a) => (a.key || a.k) === R.SK.MINE);
          if (legalMine) mineLegal++;
          if (hasMineCand) withMine++;
          if (examples.length < 4 && legalMine) examples.push('g' + g + ' alive' + alive + ' ep' + st.p[pid].ep + ' candMine=' + hasMineCand + ' cands=' + cands.length);
        }
        const pk = ch(st, pid, legal);
        S.attemptAction(st, pid, pk.key, { target: pk.target, target2: pk.target2, bead: pk.bead });
      }
      W.EpirusResolve.resolveActions(st);
      W.EpirusResolve.endTurn(st);
    }
  }
}
console.log('PACK ' + PACK.replace(/^.*[\\/]/, '') + ' ‖ 5 人局且 alive≥4 的决策拍：' + n5);
console.log('其中 legalActions 含地雷：' + mineLegal + '（' + (100 * mineLegal / Math.max(1, n5)).toFixed(1) + '%） ‖ candidatesFor 含地雷：' + withMine + '（' + (100 * withMine / Math.max(1, n5)).toFixed(1) + '%）');
console.log('样本：' + examples.join('  |  '));
const SK = R.SK;
