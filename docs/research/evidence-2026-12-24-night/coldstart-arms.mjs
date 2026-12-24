#!/usr/bin/env node
/* 冷启动外岛线（用户 2026-12-25 01:0x 点名"接着做"）：从新随机根直接 PPO，不走 v7 教师蒸馏。
 * 目的 = 产一枚离池最近邻 jsDiv > P90(.0756) 且过入池门的血统，补 12-17/12-21 判死的"在盘异家族底座"外岛枯竭。
 * 与 12-18 B5 的差别：B5 = CANON-RAND-s2 + v7 教师 supfit（离池够但广度/清场塌在门）；本线 = 纯 PPO + --unlock=all 逼广度 + 宽对手桌。
 * 两臂顺序（一个后台任务，不抢核）；每臂落盘即验血统 + 量离池最近邻，达标才进 Stage-1/门。
 * 用法：node docs/research/evidence-2026-12-24-night/coldstart-arms.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = join(import.meta.dirname, '..', '..', '..');
const ARENA = 'names:reflectspam,antidef,cursestorm,bigtfocus,protomine,ringspam,beadburst,deepsaver,heavyfire,gunspam,snipespam,guardgun,mix,random,tankline,human:rule,human:rule';
const SHAPES = '2:multi@3,3:multi@3,5:multi@3,5:long@2';
const ARMS = [
  { id: 'CS1-AGGRO', up: 'CANON-RAND-s3001.bak', seed: 3101, eco: 'econBurst', mix: 0.4, pay: 0.42 },
  { id: 'CS2-PURE', up: 'CANON-RAND-s3002.bak', seed: 3102, eco: '', mix: 0.0, pay: 0.1 },
];
for (const a of ARMS) {
  const up = join('docs/artifacts', a.up);
  const out = join('docs/artifacts', a.id + '.bak');
  if (!existsSync(join(ROOT, up))) { console.error('⛔ 根不在盘：' + a.up); process.exit(2); }
  console.log('=== ' + a.id + ' from ' + a.up + ' ' + new Date().toISOString() + ' ===');
  const args = ['training/proto2/ppo-train.mjs', '--up=' + up, '--seed=' + a.seed, '--games=9000',
    '--arenaPool=' + ARENA, '--arenaShapes=' + SHAPES,
    '--unlock=all', '--unlockProb=0.04', '--payoffW=' + a.pay, '--isFix=1',
    '--pfsp=1', '--pfspTeamFrac=0.25', '--selfPlayFrac=0.25', '--poolOppFrac=0.25',
    '--crossFireW=0.20', '--zeroThreatDefPen=0.12', '--seqOutV2=1', '--bagFix=1',
    '--out=' + out];
  if (a.mix > 0) args.push('--ecoMix=' + a.mix, '--ecoPreset=' + a.eco);
  try {
    execFileSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit', maxBuffer: 1 << 27 });
    console.log('✔ ' + a.id + ' 落盘 ' + out);
  } catch (e) { console.error('⛔ ' + a.id + ' 训练失败：' + (e.status || e.message)); }
}
console.log('=== 冷启动两臂结束 ===');
