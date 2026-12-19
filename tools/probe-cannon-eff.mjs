#!/usr/bin/env node
// Cannon-specific conditional usage + value/cost efficiency in real champion pool.
// raw = (enemy damage + enemy EP drained/2) / (self HP lost + self EP paid/2)
// scaled = 0.625 * raw (reference: phase-1 2EP -> 1 damage = 0.625 * 1.0 = 62.5%; aligns with FINDING 2026-12-14).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { sandbox, mulberry32, ROOT, rejectUnknownFlags } from './audit-lib.mjs';
rejectUnknownFlags(process.argv.slice(2), ['subj', 'n', 'mode', 'games', 'seed'], 'probe-cannon-eff');
const arg = (k, d) => { const f = process.argv.find(a => a.startsWith('--' + k + '=')); return f ? f.slice(k.length + 3) : d; };
// 默认被测量改指现役成员：`Z0-P38-ZPEN` 于 12-20 因 `long` 人席反弹杀刀退池（`.bak` 仍在仓，要复算历史账就 `--subj=` 点名）。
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
const CANNON = R.SK.CANNON;
const out = {};
for (const n of NS) for (const mode of MODES) {
  const key = n + ':' + mode;
  const A = { games: 0, opp: 0, use: 0, phases: { 1: { use: 0, dmg: 0, epDrain: 0, selfEp: 0, selfHp: 0, blocked: 0, interrupted: 0, top: 0 }, 2: { use: 0, dmg: 0, epDrain: 0, selfEp: 0, selfHp: 0, blocked: 0, interrupted: 0, top: 0 }, 3: { use: 0, dmg: 0, epDrain: 0, selfEp: 0, selfHp: 0, blocked: 0, interrupted: 0, top: 0 } } };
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
        const opp = legal.some(c => c.key === CANNON && c.affordable);
        const my = s2.p[p2];
        const target = pk && pk.target;
        const alive = s2.p.map((q, i) => ({ i, ep: q.ep || 0, hp: q.hp })).filter(q => q.hp > 0 && q.i !== p2);
        const maxOppEp = Math.max(0, ...alive.map(q => q.ep));
        DEC.push({ rd: s2.round, ev0: s2.events.length, k: k, target: target, phase: (my.cannonCount % 3) + 1, myEp: my.ep || 0, targetEp: target != null ? (s2.p[target].ep || 0) : 0, maxOppEp: maxOppEp, opp: opp });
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
      if (d.k !== CANNON) continue;
      const nextEv0 = i + 1 < rds.length ? byRd.get(rds[i + 1]).ev0 : evs.length;
      const win = evs.slice(d.ev0, nextEv0);
      const ph = A.phases[d.phase];
      ph.use++; A.use++;
      const dmg = win.filter(e => e.type === 'damage' && e.via === CANNON && (e.source === me || (Array.isArray(e.sourceShares) && e.sourceShares.includes(me)))).reduce((a, e) => a + (e.amt || 0), 0);
      const epDrain = win.filter(e => e.type === 'ep' && e.byPid === me && e.reason === '过载炮' && e.delta < 0).reduce((a, e) => a - (e.delta || 0), 0);
      const blocked = win.filter(e => e.type === 'blocked' && e.via === CANNON).length;
      const interrupted = win.some(e => e.type === 'voided' && e.pid === me && e.by !== CANNON);
      const selfEp = d.phase === 1 ? 2 : d.myEp;
      const selfHp = d.phase === 3 ? 1 : 0;
      ph.dmg += dmg; ph.epDrain += epDrain; ph.selfEp += selfEp; ph.selfHp += selfHp;
      ph.blocked += blocked ? 1 : 0; ph.interrupted += interrupted ? 1 : 0;
      if (d.phase === 3 && d.maxOppEp > 0 && d.targetEp === d.maxOppEp) ph.top++;
    }
    A.games++;
  }
  for (const p of [1, 2, 3]) {
    const x = A.phases[p];
    const val = x.dmg + x.epDrain / 2, cost = x.selfHp + x.selfEp / 2;
    x.raw = cost > 0 ? val / cost : 0;
    x.scaled = 0.625 * x.raw;
  }
  out[key] = A;
}
console.log(JSON.stringify({ subject: SUBJ, seed: SEED0, gamesPerCell: GAMES, cells: out }, null, 2));

