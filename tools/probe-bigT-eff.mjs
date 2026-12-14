#!/usr/bin/env node
// Big-T (真正的落雷) opportunity + actual damage / control / interruption in real pool.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { sandbox, mulberry32, ROOT, rejectUnknownFlags } from './audit-lib.mjs';
rejectUnknownFlags(process.argv.slice(2), ['subj', 'n', 'mode', 'games', 'seed'], 'probe-bigT-eff');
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
const BT = R.SK.BIG_T;
const out = {};
for (const n of NS) for (const mode of MODES) {
  const key = n + ':' + mode;
  const A = { games: 0, opp: 0, use: 0, dmg: 0, directDmg: 0, chainDmg: 0, voids: 0, bans: 0, blocked: 0, rodBlock: 0, interrupted: 0 };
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
        DEC.push({ rd: s2.round, ev0: s2.events.length, k: k, target: pk && pk.target, opp: legal.some(c => c.key === BT && c.affordable) });
        return pk;
      } : base);
    }
    Play.autoGameN(st, cs, undefined, undefined, undefined);
    const evs = st.events;
    const byRd = new Map();
    for (const d of DEC) if (!byRd.has(d.rd)) byRd.set(d.rd, d);
    const rds = [...byRd.keys()].sort((a, b) => a - b);
    for (let i = 0; i < rds.length; i++) {
      const d = byRd.get(rds[i]);
      if (d.opp) A.opp++;
      if (d.k !== BT) continue;
      A.use++;
      const nextEv0 = i + 1 < rds.length ? byRd.get(rds[i + 1]).ev0 : evs.length;
      const win = evs.slice(d.ev0, nextEv0);
      const dmgs = win.filter(e => e.type === 'damage' && e.via === BT && (e.source === me || (Array.isArray(e.sourceShares) && e.sourceShares.includes(me))));
      const dmg = dmgs.reduce((a, e) => a + (e.amt || 0), 0);
      const direct = dmgs.filter(e => e.to === d.target).reduce((a, e) => a + (e.amt || 0), 0);
      const voids = win.filter(e => e.type === 'voided' && e.by === BT && e.byPid === me).length;
      const bans = win.filter(e => e.type === 'ban' && e.by === BT).length;
      const blocked = win.filter(e => e.type === 'blocked' && e.via === BT).length;
      const rodBlock = win.filter(e => e.type === 'rodBlock' && e.by === BT).length;
      const interrupted = win.some(e => e.type === 'voided' && e.pid === me && e.by !== BT);
      A.dmg += dmg; A.directDmg += direct; A.chainDmg += dmg - direct;
      A.voids += voids; A.bans += bans; A.blocked += blocked; A.rodBlock += rodBlock; A.interrupted += interrupted ? 1 : 0;
    }
    A.games++;
  }
  out[key] = A;
}
console.log(JSON.stringify({ subject: SUBJ, seed: SEED0, gamesPerCell: GAMES, cells: out }, null, 2));

