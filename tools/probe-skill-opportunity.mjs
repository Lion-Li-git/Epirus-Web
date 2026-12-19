#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { sandbox, mulberry32, ROOT, rejectUnknownFlags } from './audit-lib.mjs';
rejectUnknownFlags(process.argv.slice(2), ['subj', 'n', 'mode', 'games', 'seed'], 'probe-skill-opportunity');
const arg = (k, d) => { const f = process.argv.find(a => a.startsWith('--' + k + '=')); return f ? f.slice(k.length + 3) : d; };
// 默认被测量改指现役成员（`Z0-P38-ZPEN` 12-20 退池，复算历史账用 `--subj=` 点名）。
const SUBJ = arg('subj', 'STYL-HOLO-P2');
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
const LE = R.SK.LASER_EYE;
const CH = R.SK.CHARGE;
const out = {};
for (const n of NS) for (const mode of MODES) {
  const key = n + ':' + mode;
  const A = { games: 0, decisions: 0, opp: 0, laser: 0, laserEff: 0, interrupted: 0, pureDmg: 0, pureBreak: 0, focusDmg: {}, layers: 0, laserDmg: 0, effScore: 0, nonEff: [], chargeBoom: 0, chargeThenLaser: 0, chargeThenLaserEff: 0 };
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
        const opp = legal.some(c => c.key === LE && c.affordable);
        const bead = pk && (pk.bead || (pk.opt && pk.opt.bead));
        DEC.push({ rd: s2.round, ev0: s2.events.length, k: k, bead: bead || null, target: pk && pk.target, opp: opp, myBoom: s2.p[p2] && s2.p[p2].boom, last: s2.p[p2] && s2.p[p2].lastSkill });
        return pk;
      } : base);
    }
    Play.autoGameN(st, cs, undefined, undefined, undefined);
    const evs = st.events;
    const byRd = new Map();
    for (const d of DEC) { if (!byRd.has(d.rd)) byRd.set(d.rd, d); }
    const rds = [...byRd.keys()].sort((a, b) => a - b);
    const info = [];
    for (let i = 0; i < rds.length; i++) {
      const d = byRd.get(rds[i]);
      const nextEv0 = i + 1 < rds.length ? byRd.get(rds[i + 1]).ev0 : evs.length;
      const win = evs.slice(d.ev0, nextEv0);
      const actionOk = win.some(e => e.type === 'action' && e.pid === me && e.key === LE && e.outcome === 'ok');
      const layers = win.filter(e => e.type === 'voided' && e.by === LE && e.byPid === me).length;
      const dmg = win.filter(e => e.type === 'damage' && e.via === LE && (e.source === me || (Array.isArray(e.sourceShares) && e.sourceShares.includes(me)))).reduce((a, e) => a + (e.amt || 0), 0);
      const eff = d.k === LE && (layers > 0 || dmg > 0);
      const act = win.find(e => e.type === 'action' && e.pid === me && e.key === LE);
      const target = d.target != null ? d.target : (act && act.target);
      const targetDmg = win.filter(e => e.type === 'damage' && e.to === target).reduce((a, e) => a + (e.amt || 0), 0);
      const score = d.k !== LE ? 0 : (layers > 0 ? 0.5 + 0.5 * Math.max(0, targetDmg) : (dmg > 0 ? 0.5 : 0));
      A.decisions++;
      if (d.opp) A.opp++;
      if (d.k === LE) {
        A.laser++; if (eff) A.laserEff++; A.layers += layers; A.laserDmg += dmg; A.effScore += score;
        const interrupted = win.some(e => e.type === 'voided' && e.pid === me && e.by !== LE);
        if (interrupted) A.interrupted++;
        else if (layers > 0) { if (targetDmg > 0) A.focusDmg[targetDmg] = (A.focusDmg[targetDmg] || 0) + 1; else A.pureBreak++; }
        else if (dmg > 0) A.pureDmg++;
        if (!eff) A.nonEff.push({ game: g, rd: d.rd, target: target, actionOk: actionOk, events: win.filter(e => ['action','voided','damage','mirror'].includes(e.type)).map(e => ({ type: e.type, pid: e.pid, key: e.key, by: e.by, byPid: e.byPid, to: e.to, via: e.via, amt: e.amt, outcome: e.outcome })) });
      }
      if (d.k === CH && d.bead === 'boom') A.chargeBoom++;
      info.push({ d, layers, dmg, targetDmg, actionOk, score });
    }
    for (let i = 0; i + 1 < info.length; i++) {
      if (info[i].d.k === CH && info[i].d.bead === 'boom' && info[i + 1].d.k === LE) {
        A.chargeThenLaser++;
        if (info[i + 1].layers > 0 || info[i + 1].dmg > 0) A.chargeThenLaserEff++;
      }
    }
    A.games++;
  }
  out[key] = A;
}
console.log(JSON.stringify({ subject: SUBJ, seed: SEED0, gamesPerCell: GAMES, cells: out }, null, 2));

