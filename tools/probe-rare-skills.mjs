#!/usr/bin/env node
// Real-pool conditional opportunity + effect probe for rare skills.
// opportunity = an affordable legal candidate exists for that skill at subject's decision.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { sandbox, mulberry32, ROOT, rejectUnknownFlags } from './audit-lib.mjs';
rejectUnknownFlags(process.argv.slice(2), ['subj', 'n', 'mode', 'games', 'seed'], 'probe-rare-skills');
const arg = (k, d) => { const f = process.argv.find(a => a.startsWith('--' + k + '=')); return f ? f.slice(k.length + 3) : d; };
const SUBJ = arg('subj', 'Z0-P38-ZPEN');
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
const SKILLS = ['cannon', 'firestorm', 'drain', 'railgun', 'bigT', 'miniT', 'transfer'];
const VIA = { cannon: 'cannon', firestorm: 'firestorm', drain: 'drain', railgun: 'railgun', bigT: 'bigT' };
const out = {};
for (const seed0 of [SEED0]) {
  for (const n of NS) for (const mode of MODES) {
    const key = n + ':' + mode;
    const A = { games: 0, skills: {} };
    for (const sk of SKILLS) A.skills[sk] = { opp: 0, use: 0, eff: 0, dmg: 0, score: 0, blocked: 0, interrupted: 0, cursed: 0 };
    for (let g = 0; g < GAMES; g++) {
      const seed = ((seed0 * 1000003) ^ (g * 7919) ^ (n * 131)) >>> 0;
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
          const ownCurse = (s2.p || []).some(pp => pp && pp.hp > 0 && (pp.stickers || []).some(st => st.owner === me && st.age <= 3));
          const opp = {};
          for (const sk of SKILLS) opp[sk] = legal.some(c => c.key === sk && c.affordable) && (sk !== 'firestorm' || ownCurse);
          DEC.push({ rd: s2.round, ev0: s2.events.length, k: k, target: pk && pk.target, opp: opp });
          return pk;
        } : base);
      }
      Play.autoGameN(st, cs, undefined, undefined, undefined);
      const evs = st.events;
      const byRd = new Map();
      for (const d of DEC) if (!byRd.has(d.rd)) byRd.set(d.rd, d);
      const rds = [...byRd.keys()].sort((a, b) => a - b);
      const info = [];
      for (let i = 0; i < rds.length; i++) {
        const d = byRd.get(rds[i]);
        const nextEv0 = i + 1 < rds.length ? byRd.get(rds[i + 1]).ev0 : evs.length;
        const win = evs.slice(d.ev0, nextEv0);
        for (const sk of SKILLS) if (d.opp[sk]) A.skills[sk].opp++;
        const S2 = A.skills[d.k];
        if (S2) {
          S2.use++;
          const via = VIA[d.k];
          const dmg = via ? win.filter(e => e.type === 'damage' && e.via === via && (e.source === me || e.attributedTo === me || (Array.isArray(e.sourceShares) && e.sourceShares.includes(me)))).reduce((a, e) => a + (e.amt || 0), 0) : 0;
          const blocked = via ? win.filter(e => e.type === 'blocked' && e.via === via).reduce((a, e) => a + (e.amt || 0), 0) : 0;
          const voidedBy = win.filter(e => e.type === 'voided' && e.by === d.k && e.byPid === me).length;
          const transferAmt = d.k === 'transfer' ? win.filter(e => e.type === 'transfer' && e.to === me && e.amt > 0).reduce((a, e) => a + (e.amt || 0), 0) : 0;
          const interrupted = win.some(e => e.type === 'voided' && e.pid === me && e.by !== d.k);
          const fs = d.k === 'firestorm' ? win.find(e => e.type === 'firestorm' && e.pid === me) : null;
          const eff = d.k === 'miniT' ? voidedBy > 0 : d.k === 'transfer' ? transferAmt > 0 : dmg > 0;
          S2.eff += eff ? 1 : 0;
          S2.dmg += dmg;
          S2.score += d.k === 'miniT' ? voidedBy : d.k === 'transfer' ? transferAmt : dmg;
          S2.blocked += blocked;
          S2.interrupted += interrupted ? 1 : 0;
          if (fs) S2.cursed += fs.n || 0;
        }
        info.push({ d });
      }
      A.games++;
    }
    out[key] = A;
  }
}
console.log(JSON.stringify({ subject: SUBJ, seed: SEED0, gamesPerCell: GAMES, cells: out }, null, 2));

