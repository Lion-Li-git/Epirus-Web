#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { sandbox, mulberry32, ROOT, rejectUnknownFlags } from './audit-lib.mjs';
rejectUnknownFlags(process.argv.slice(2), ['subj', 'n', 'mode', 'games', 'seed'], 'probe-miniT-eff');
const arg = (k, d) => { const f = process.argv.find(a => a.startsWith('--' + k + '=')); return f ? f.slice(k.length + 3) : d; };
const SUBJ = arg('subj', 'PFSP-C1-CANMINE');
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
const MT = R.SK.MINI_T;
const HIGH = new Set(['ring', 'bigT', 'drain', 'mine', 'purify', 'rod', 'mirror', 'dualGun']);
const out = {};
for (const n of NS) for (const mode of MODES) {
  const key = n + ':' + mode;
  const A = { games: 0, opp: 0, use: 0, anyVoid: 0, highCore: 0, highOther: 0, highCannon3: 0, railgun: 0, firestormAny: 0, firestormHigh: 0, firestormArmor: 0, tankArmor: 0, lowVoid: 0, immune: 0, rodBlock: 0, selfVoid: 0, by: {} };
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
        DEC.push({ rd: s2.round, ev0: s2.events.length, k: k, opp: legal.some(c => c.key === MT && c.affordable) });
        return pk;
      } : base);
    }
    Play.autoGameN(st, cs, undefined, undefined, undefined);
    const evs = st.events;
    const roundAt = new Uint16Array(evs.length);
    const decs = DEC.slice().sort((a, b) => a.ev0 - b.ev0);
    for (let i = 0; i < decs.length; i++) {
      const lo = decs[i].ev0, hi = i + 1 < decs.length ? decs[i + 1].ev0 : evs.length;
      for (let j = lo; j < hi; j++) roundAt[j] = decs[i].rd;
    }
    const cannonCount = {}, currentCannonPhase = {}, lastKey = {}, prevKey = {}, curseCount = {}, lastTarget = {}, armorUntil = {}, curseByOwner = {};
    for (let ei = 0; ei < evs.length; ei++) {
      const e = evs[ei];
      const rd = roundAt[ei] || 0;
      if (e.type === 'action' && e.pid != null) {
        if (e.key === 'curse') curseCount[e.pid] = (curseCount[e.pid] || 0) + 1;
        if (e.key === 'armor' && e.target != null && e.outcome === 'ok') armorUntil[e.target] = Math.max(armorUntil[e.target] || 0, rd + 1);
        if (e.key === 'cannon') {
          cannonCount[e.pid] = (cannonCount[e.pid] || 0) + 1;
          currentCannonPhase[e.pid] = ((cannonCount[e.pid] - 1) % 3) + 1;
        } else currentCannonPhase[e.pid] = 0;
        prevKey[e.pid] = lastKey[e.pid] || '';
        lastKey[e.pid] = e.key;
        lastTarget[e.pid] = e.target;
      } else if (e.type === 'curse' && e.owner != null) {
        curseByOwner[e.owner] = (curseByOwner[e.owner] || 0) + 1;
      } else if (e.type === 'voided' && e.by === MT && e.byPid === me) {
        A.anyVoid++;
        const k = e.voids || '?';
        const phase = currentCannonPhase[e.pid];
        let cat = k, high = false;
        if (k === 'ring' || k === 'bigT') { high = true; A.highCore++; }
        else if (k === 'cannon' && phase >= 3) { high = true; A.highCore++; cat = 'cannon3'; A.highCannon3++; }
        else if (k === 'railgun') { high = true; A.highOther++; A.railgun++; }
        else if (k === 'firestorm') {
          const fireCost = prevKey[e.pid] === 'firestorm' ? 2 : 1;
          let armorN = 0;
          for (const t of Object.keys(curseByOwner)) {
            if (Number(t) !== e.pid && (curseByOwner[t] || 0) > 0 && (armorUntil[t] || 0) >= rd) armorN++;
          }
          const price = Math.max(1, curseCount[e.pid] || 0) + fireCost + armorN;
          A.firestormAny++;
          if (armorN > 0) A.firestormArmor++;
          if (price >= 3) { high = true; A.highOther++; A.firestormHigh++; cat = 'firestormHigh'; }
        } else if (k === 'tank') {
          const tg = lastTarget[e.pid];
          if (tg != null && (armorUntil[tg] || 0) >= rd) { high = true; A.highOther++; A.tankArmor++; cat = 'tankArmor'; }
        }
        else if (HIGH.has(k)) { high = true; A.highOther++; }
        if (!high) A.lowVoid++;
        A.by[cat] = (A.by[cat] || 0) + 1;
      } else if (e.type === 'voidImmune' && e.by === MT) A.immune++;
      else if (e.type === 'rodBlock' && e.by === MT) A.rodBlock++;
      else if (e.type === 'voided' && e.pid === me && e.by !== MT) A.selfVoid++;
    }
    for (const d of DEC) { if (d.opp) A.opp++; if (d.k === MT) A.use++; }
    A.games++;
  }
  out[key] = A;
}
console.log(JSON.stringify({ subject: SUBJ, seed: SEED0, gamesPerCell: GAMES, cells: out }, null, 2));

