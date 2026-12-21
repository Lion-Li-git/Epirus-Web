#!/usr/bin/env node
/* rebuild-map.mjs — 唯一入口：源数据 → data/unified.tsv → trends.html + champion-map/index.html → 页内自检。
 * 旧 build-view/display/feasibility/coords-view 管线已归档；viewer 只吃 unified.tsv。
 * 用法：node champion-map/rebuild-map.mjs [--data=champion-map/data] [--skip-shot] [--dry]
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(('--' + k + '=').length) : d; };
const DATA = resolve(arg('data', 'champion-map/data'));
const DRY = process.argv.includes('--dry');
const SKIP_SHOT = process.argv.includes('--skip-shot');
const run = (args, tag) => {
  const t0 = Date.now();
  const out = execFileSync('node', args, { cwd: ROOT, maxBuffer: 1 << 26, encoding: 'utf8' });
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  console.log('—— ' + tag + '（' + secs + 's）——');
  console.log(out.trim().split('\n').filter(Boolean).slice(-3).join('\n'));
  return out;
};

console.log('rebuild-map: ' + (DRY ? 'dry' : 'run') + ' ‖ data=' + DATA);
if (DRY) { console.log('—— dry：不写盘 ——'); process.exit(0); }
run([join(HERE, 'pipeline/build-unified.mjs'), '--data=' + DATA], '① build-unified');
const unified = join(DATA, 'unified.tsv');
if (!existsSync(unified)) { console.error('⛔ 没有 ' + unified); process.exit(2); }
const flagFile = join(HERE, 'bake-flags.txt');
const flags = (existsSync(flagFile)
  ? readFileSync(flagFile, 'utf8').replace(/\r/g, '').trim().split(/\s+/).filter(Boolean)
  : ['--preset=all', '--projcols=1', '--verpages=0']).filter((x) => !x.startsWith('--fit='));
run([join(HERE, 'pipeline/build-trends.mjs')], '② build-trends');
run([join(HERE, 'viewer.mjs'), '--fit=' + unified, ...flags], '③ viewer 烘 index.html');
if (!SKIP_SHOT) {
  const out = run([join(HERE, 'shot.mjs'), '--hash=mode=tree&check=1', '--dump'], '④ shot 页内自检');
  if (!/0 FAIL/.test(out) || !/PASS/.test(out)) {
    console.error('⛔ 页内自检不是 0 FAIL：' + (out.match(/断言：[^\n]*/) || ['（没找到断言行）'])[0]);
    process.exit(1);
  }
  console.log('✅ rebuild-map 完成：unified.tsv → trends.html + index.html，页内自检 0 FAIL');
} else {
  console.log('✅ rebuild-map 完成（--skip-shot：未跑页内自检）');
}
