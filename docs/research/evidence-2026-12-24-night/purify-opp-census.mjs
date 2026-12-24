#!/usr/bin/env node
/* 净化机会分母普查（用户 2026-12-24 23:25 口径一）：
 *   "身上没有东西本来就不能净化"——purify 在 v1.5.199 菜单闸门下只有 hasPurgeable 才出现在 legal，
 *   所以"会用低"必须先分清是 **机会分母小**（桌上没人贴符/挂状态）还是 **有窗口不选**。
 * 三个桌型 × 同一枚被测（默认 V3-DIV-LEW-P1）：
 *   react1/react2 = Stage-1 反应族原组合（含 cursestorm）
 *   pureCurse     = 4×cursestorm（上界：稳定被诅咒状态源，opp-pool 头注 11-18 原用途）
 *   noCurse       = 默认攻击族（对照：贴符机会≈0）
 * 只读观察者，不改状态（memory「观察者一律不改状态」）。
 * 用法：node docs/research/evidence-2026-12-24-night/purify-opp-census.mjs [--subj=V3-DIV-LEW-P1] [--games=40] [--seed0=4242]
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { sandbox, mulberry32, ROOT, rejectUnknownFlags } from '../../../tools/audit-lib.mjs';
import { OPP_SPECS } from '../../../training/server/opp-pool.mjs';
import { makeAsChooser } from '../../../tools/bot-chooser-lib.mjs';
rejectUnknownFlags(process.argv.slice(2), ['subj', 'games', 'seed0'], 'purify-opp-census');
const arg = (k, d) => { const f = process.argv.find(a => a.startsWith('--' + k + '=')); return f ? f.slice(k.length + 3) : d; };
const SUBJ = arg('subj', 'V3-DIV-LEW-P1');
const GAMES = Number(arg('games', '40'));
const SEED0 = Number(arg('seed0', '4242'));
const W = sandbox(ROOT);
const S = W.EpirusState, Play = W.EpirusPlay, P = W.EpirusPolicy, T = W.EpirusTrainer, R = W.EpirusRules;
const PUR = R.SK.PURIFY;
const msb = { window: {}, console };
vm.runInNewContext(readFileSync(join(ROOT, 'js/bundled-champion-pool.js'), 'utf8'), msb);
const PARAMS = {};
for (const x of msb.window.EPIRUS_CHAMPION_POOL.members) PARAMS[x.id] = P.unpack(x.pack, true);
if (!PARAMS[SUBJ]) throw new Error('subject not in bundled pool: ' + SUBJ);
const asCh = makeAsChooser({ T, R });
const byName = {};
for (const o of OPP_SPECS) byName[o.name] = W.EpirusBots[o.fn];
const ARENAS = {
  react1: ['cursestorm', 'heavyfire', 'prototransfer', 'gunspam'],
  react2: ['tankline', 'beadburst', 'targeter', 'cursestorm'],
  pureCurse: ['cursestorm', 'cursestorm', 'cursestorm', 'cursestorm'],
  noCurse: ['gunspam', 'wall', 'heavyfire', 'balanced'],
};
for (const [k, list] of Object.entries(ARENAS)) for (const nm of list) if (typeof byName[nm] !== 'function') throw new Error('bot not found: ' + nm + ' in ' + k);
console.log('subj=' + SUBJ + ' games/桌型=' + GAMES + ' n=5 mode=long seed0=' + SEED0);
for (const [tag, bots] of Object.entries(ARENAS)) {
  const A = { dec: 0, win: 0, picked: 0, actOk: 0, buffsSum: 0, stickersSeen: 0 };
  for (let g = 0; g < GAMES; g++) {
    const seed = ((SEED0 * 1000003) ^ (g * 7919)) >>> 0;
    const st = S.createState('long', { next: mulberry32(seed) }, 5);
    st.slotSalt = seed || 1;
    const me = g % 5;
    const base = T.policyChooserN(PARAMS[SUBJ], 0.15, 0.1, 5, 'soft');
    const cs = [];
    let bi = 0;
    for (let pid = 0; pid < 5; pid++) {
      if (pid === me) {
        cs.push((s2, p2, lg) => {
          const legal = lg || [];
          const pk = base(s2, p2, lg);
          A.dec++;
          if (legal.some((c) => c.key === PUR && c.affordable) && T.hasPurgeable(s2.p[p2])) A.win++;
          if (pk && (pk.key || pk) === PUR) A.picked++;
          if ((s2.p[p2].stickers || []).length > 0) A.stickersSeen++;
          return pk;
        });
      } else { cs.push(asCh(byName[bots[bi++]])); }
    }
    Play.autoGameN(st, cs, undefined, undefined, undefined);
    for (const e of st.events) if (e.type === 'purify' && e.pid === me) {
      A.actOk++;
      A.buffsSum += e.buffs || 0;
    }
  }
  console.log([tag.padEnd(10), '决策' + A.dec, 'purify窗口' + A.win, '窗口/局' + (A.win / GAMES).toFixed(2),
    '选净化' + A.picked, '出手ok' + A.actOk, '身上有符的决策' + A.stickersSeen,
    '平均清场n' + (A.actOk ? (A.buffsSum / A.actOk).toFixed(2) : '—')].join('\t'));
}
