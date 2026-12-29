#!/usr/bin/env node
/* full-gate-guard.mjs —— 全量门禁开跑前的必要性检查（2026-12-21 · 用户裁定）。
 *
 * 为什么不是只写一句注释：同一晚，AI 在已有 `gate-all --auto` 的情况下连续跑了四轮完整 np-test，
 * 合计约 26 分钟；每次都是「怕漏 / 已经红了 / 全绿才放心」。口头规矩拦不住，所以在三个会真的起整轮
 * 门禁的入口（gate-all / np-test / gate-par）里装同一个检查：**任何门都还没启动时**先停下来，
 * 逐条问自己是否属于允许整轮的情形；只有用户点名、改门禁注册/路由/runner 面本身、或确需整套认证，
 * 才在同一命令写 `--full-reason="<哪条成立 + 依据>"`。`--auto` 判到 engine 兜底也一样要过这道检查。
 *
 * 没有理由 / 理由太短 ⇒ exit 2，零个子进程；失败提示给定向替代命令。 `--plan` / `--dry-run` / `--list-*`
 * 本来就不起门，不受影响。CI 走 `--part=...` 子集，不经过这里。
 *
 * 用法： `node tools/full-gate-guard.mjs --selftest`
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { rejectUnknownFlags } from './audit-lib.mjs';

export const FULL_REASON_ARG = '--full-reason=';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function fullGateReason(argv) {
  const hit = (argv || []).find(function (a) { return String(a).startsWith(FULL_REASON_ARG); });
  return hit == null ? '' : String(hit).slice(FULL_REASON_ARG.length).trim();
}

/* np-test 的完整参数判定：只做纯判断，方便 selftest；真正拦截发生在它打印清单之后、第一道门之前。 */
export function isFullNpInvocation(argv) {
  const a = argv || [];
  if (a.some(function (x) { return /^--(list-|explain=)/.test(x); })) return false;
  const has = function (name) { return a.some(function (x) { return x.startsWith('--' + name + '='); }); };
  if (a.includes('--only') || has('only')) {
    /* np-test 的 ONLY 是 `... || null`：`--only=` 空串等于没筛选 ⇒ 整轮，不能算定向。 */
    const v = a.find(function (x) { return x.startsWith('--only='); });
    if (v && v.slice('--only='.length)) return false;
  }
  if (has('part') && a.find(function (x) { return x.startsWith('--part='); }).slice('--part='.length)) return false;
  const g = a.find(function (x) { return x.startsWith('--group='); });
  const group = g ? g.slice('--group='.length) : '';
  return !group || group === 'engine';
}

const CHECKLIST = [
  '  [ ] 1. 用户在本次请求里明确点名“跑全量 / 整轮 / 认证”（理由里带原话或位置）；',
  '  [ ] 2. 这次改的是门禁注册 / 路由 / runner 本身，且确实需要复核全部（如 np-test PARTS/GRP、gates/_ctx、gate-surface、gate-all、gate-par）；',
  '  [ ] 3. 发布/合并认证，确需整套五道全绿（不是“想确认一下”）。'
].join('\n');

/**
 * 只有真的准备起全量门的入口才调用。返回已接受的理由（调用者必须把它传给子 np-test）。
 * 不满足 ⇒ 在起任何子进程之前 exit 2。
 */
export function requireFullGateReason(opts) {
  const o = opts || {};
  const tool = o.tool || '(unknown)';
  const trigger = o.trigger || '整轮';
  const alternatives = o.alternatives || 'node tools/gate-all.mjs --auto --plan';
  const argv = o.argv || process.argv.slice(2);
  const raw = fullGateReason(argv);
  if (raw.length >= 4) {
    console.log('⚠ 全量门禁必要性确认 [' + tool + ']：' + raw + '（本次选择：' + trigger + '）');
    return raw;
  }
  console.error([
    '⚠ 全量门禁开跑前检查 —— 还没有启动任何门。',
    '本次请求：' + tool + ' ⇒ ' + trigger,
    '先逐条确认；只有任一条成立才继续：',
    CHECKLIST,
    '不属于以上任意一条 ⇒ 不要跑全量。直接改用定向门：',
    '  ' + alternatives,
    '提醒：改了 js/core 只是 engine 面，不等于必须全量；--auto 的整轮兜底恰恰是停下来问自己的触发条件。',
    '不要用「来都来了」「已经红了」「保险起见」当理由。',
    '确认继续（同一命令追加，把成立的那一条及依据写进去）：',
    '  --full-reason="用户点名：<原话/任务；或 注册面：<依据；或 认证：<发布目标>"',
    raw ? '⛔ --full-reason 太短，必须写清依据（至少 4 字）。' : ''
  ].filter(Boolean).join('\n'));
  process.exit(2);
}

function run(args) {
  return spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
}

if (process.argv[1] && process.argv[1].endsWith('full-gate-guard.mjs')) {
  const SELFTEST_FLAGS = ['selftest'];
  rejectUnknownFlags(process.argv.slice(2), SELFTEST_FLAGS, 'full-gate-guard');
  if (process.argv.includes('--selftest')) {
  const fails = [];
  const ok = function (cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails.push(msg); };
  ok(isFullNpInvocation([]), 'np-test 无参数 = 整轮');
  ok(isFullNpInvocation(['--group=engine']), '--group=engine = 整轮');
  ok(isFullNpInvocation(['--only=']), '--only= 空串 = 整轮（防旧坑）');
  ok(!isFullNpInvocation(['--group=meta']), '--group=meta = 定向');
  ok(!isFullNpInvocation(['--part=engine-rules']), '--part=engine-rules = 定向');
  ok(!isFullNpInvocation(['--only=D205']), '--only=D205 = 定向');
  ok(!isFullNpInvocation(['--list-parts', '--json']), '列表命令不是门禁');
  ok(fullGateReason(['--full-reason="用户点名：认证"']) !== '', '读取 --full-reason');
  const negativeCases = [
    ['tools/np-test.mjs', ['--group=engine']],
    ['tools/gate-all.mjs', ['--np']],
    ['tools/gate-par.mjs', []]
  ];
  for (const [file, args] of negativeCases) {
    const r = run([file].concat(args));
    const out = String(r.stdout || '') + String(r.stderr || '');
    const named = file === 'tools/gate-all.mjs' ? (args.includes('--np') ? 'np' : 'auto') : file;
    ok(r.status === 2 && out.includes('全量门禁开跑前检查') && !out.includes('== N 人引擎测试 ==') && !out.includes('▶ 起跑'), '无理由拦截：' + named + (r.status !== 2 ? '（exit=' + r.status + ' 可能被其他错误先拦）' : ''));
  }
  const dry = run(['tools/gate-all.mjs', '--auto', '--plan']);
  ok(dry.status === 0 && !String(dry.stdout || dry.stderr || '').includes('全量门禁开跑前检查'), '--plan 只打印计划，不触发守卫也不起门');
  ok(fullGateReason(['--full-reason=用户点名：认证']).length >= 4, '确认理由可读且非空');
  if (fails.length) { console.error('⛔ 全量守卫自检 ' + fails.length + ' 项失败'); process.exit(1); }
  console.log('✔ 全量守卫自检通过：入口拦截 / 定向不误伤 / 确认放行');
  }
}
