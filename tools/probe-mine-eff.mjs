#!/usr/bin/env node
// Mine (地雷) real-pool opportunity / trigger / attributable damage / efficiency probe.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { sandbox, mulberry32, ROOT, rejectUnknownFlags } from './audit-lib.mjs';
rejectUnknownFlags(process.argv.slice(2), ['subj', 'n', 'mode', 'games', 'seed'], 'probe-mine-eff');
const arg = (k, d) => { const f = process.argv.find(a => a.startsWith('--' + k + '=')); return f ? f.slice(k.length + 3) : d; };
const SUBJ = arg('subj', 'A6W64-MINE-PPO');
const NS = arg('n', '5,8').split(',').map(Number);
const MODES = arg('mode', 'multi,long').split(',').filter(Boolean);
const GAMES = Number(arg('games', '80'));
const SEED0 = Number(arg('seed', '4242'));
const W = sandbox(ROOT);
const S = W.EpirusState, Play = W.EpirusPlay, P = W.EpirusPolicy, T = W.EpirusTrainer, D = W.EpirusPoolDraw, R = W.EpirusRules;
const msb = { window: {}, console };
vm.runInNewContext(readFileSync(join(ROOT, 'js/pool-manifest.js'), 'utf8'), msb);
const MAN = msb.window.EPIRUS_CHAMPION_POOL;
const PARAMS = {};
const mono = { window: {}, console };
vm.runInNewContext(readFileSync(join(ROOT, 'js/bundled-champion-pool.js'), 'utf8'), mono);
for (const x of mono.window.EPIRUS_CHAMPION_POOL.members) PARAMS[x.id] = P.unpack(x.pack, true);
if (!PARAMS[SUBJ]) throw new Error('subject not in pool: ' + SUBJ);
const OPPONENTS = MAN.members.filter(m => m.id !== SUBJ).map(m => ({ id: m.id, wid: m.wid, tier: m.tier }));
const BAND = { hard: 0.5, soft: 0.5 };
const MINE = R.SK.MINE;
const out = {};
for (const n of NS) for (const mode of MODES) {
  const key = n + ':' + mode;
  const A = { games: 0, opp: 0, use: 0, placements: 0, interrupted: 0, triggeredDirect: 0, triggeredIndirect: 0,
    expired: 0, overwritten: 0, stillArmed: 0, dmgDirect: 0, dmgIndirectShare: 0, dmgTotalShare: 0,
    hitEvents: 0, indirectWaveHits: 0, fireWeakBonus: 0, mineTransferEvents: 0, by: {} };
  for (let g = 0; g < GAMES; g++) {
    const seed = ((SEED0 * 1000003) ^ (g * 7919) ^ (n * 131)) >>> 0;
    const comp = D.compose(OPPONENTS, n - 1, D.rng(seed), null, BAND);
    const me = g % n;
    const st = S.createState(mode, { next: mulberry32(seed) }, n);
    st.slotSalt = seed || 1;
    const DEC = [];
    const cs = [];
    for (let pid = 0; pid < n; pid++) {
      const id = pid === me ? SUBJ : comp.seats[pid < me ? pid : pid - 1].id;
      const base = T.policyChooserN(PARAMS[id], 0.15, 0.1, 5, 'soft');
      cs.push(pid === me ? function (s2, p2, lg) {
        const legal = lg || [];
        const pk = base(s2, p2, lg);
        const k = pk && (pk.key || pk);
        DEC.push({ k: k, opp: legal.some(c => c.key === MINE && c.affordable) });
        return pk;
      } : base);
    }
    Play.autoGameN(st, cs, undefined, undefined, undefined);
    const evs = st.events;
    let armed = false;
    for (const e of evs) {
      if (e.type === 'mineArm' && e.pid === me) {
        A.placements++;
        if (armed) A.overwritten++;
        armed = true;
      } else if (e.type === 'mine') {
        const f = e.from;
        const mineOwner = e.kind === 'direct' ? f === me : (Array.isArray(f) && f.includes(me));
        if (mineOwner) {
          if (e.kind === 'direct') A.triggeredDirect++; else A.triggeredIndirect++;
          armed = false;
        }
      } else if (e.type === 'mineExpire' && e.pid === me) {
        if (armed) { A.expired++; armed = false; }
      } else if (e.type === 'damage' && e.via === 'mine') {
        if (e.attributedTo === me && !Array.isArray(e.sourceShares)) {
          A.hitEvents++;
          A.dmgDirect += e.amt || 0;
          A.dmgTotalShare += e.amt || 0;
          if ((e.amt || 0) > 1) A.fireWeakBonus += (e.amt || 0) - 1;
        } else if (Array.isArray(e.sourceShares) && e.sourceShares.includes(me)) {
          A.indirectWaveHits++;
          A.hitEvents++;
          const share = (e.amt || 0) / e.sourceShares.length;
          A.dmgIndirectShare += share;
          A.dmgTotalShare += share;
        }
      } else if (e.type === 'transfer' && e.via === 'mine' && e.from === me) {
        A.mineTransferEvents++;
      } else if (e.type === 'voided' && e.pid === me && e.voids === MINE && e.by !== MINE) {
        A.interrupted++;
      }
      if (false) A.by[''] = 0;
    }
    if (armed) A.stillArmed++;
    for (const d of DEC) { if (d.opp) A.opp++; if (d.k === MINE) A.use++; }
    A.games++;
  }
  out[key] = A;
}
console.log(JSON.stringify({ subject: SUBJ, seed: SEED0, gamesPerCell: GAMES, cells: out }, null, 2));

