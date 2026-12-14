#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { sandbox, ROOT, firestormProfile, rejectUnknownFlags } from './audit-lib.mjs';
rejectUnknownFlags(process.argv.slice(2), [], 'probe-firestorm-loop');
const W = sandbox(ROOT);
const P = W.EpirusPolicy;
const msb = { window: {}, console };
vm.runInNewContext(readFileSync(join(ROOT, 'js/pool-manifest.js'), 'utf8'), msb);
const MAN = msb.window.EPIRUS_CHAMPION_POOL;
const PARAMS = {};
const mono = { window: {}, console };
vm.runInNewContext(readFileSync(join(ROOT, 'js/bundled-champion-pool.js'), 'utf8'), mono);
for (const x of mono.window.EPIRUS_CHAMPION_POOL.members) PARAMS[x.id] = P.unpack(x.pack, true);
const out = [];
for (const m of MAN.members) {
  const p = firestormProfile(W, PARAMS[m.id], 'long', 40);
  out.push({ id: m.id, ...p });
}
console.log(JSON.stringify(out, null, 2));

