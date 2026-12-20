// 本班所有臂产物的同尺汇总（对照母本/教师），一条表看完"注入了什么、丢了什么"
// 用法：node docs/research/evidence-2026-12-21-night-p0/arms-summary.mjs
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { RULER, probe } from './gap-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const EV = import.meta.dirname;
const KEYS = ['mine', 'miniT', 'ring', 'bigT', 'railgun', 'tank', 'laserEye', 'taunt', 'cannon', 'holo', 'rod', 'purify', 'dualGun', 'mirror', 'transfer', 'drain', 'proto', 'snipe', 'sword'];

function row(label, path, extra) {
  if (!existsSync(path)) { console.log(label + '\t(无产物)'); return; }
  const j = JSON.parse(readFileSync(path, 'utf8'));
  const st = j.stage1 || j;
  let eff = 0, use = 0;
  const cells = KEYS.map(k => {
    const p = probe(st, k);
    if (!p.cov) return null;
    use++;
    if (p.pass === true) eff++;
    const R = RULER[k];
    return k + (R.kind === 'abs' ? (p.pass ? '✓' : '×') : '·') + '/' + p.uses;
  }).filter(Boolean);
  console.log([label, 'unionN=' + st.unionN, 'win=' + (st.winRate != null ? st.winRate.toFixed(4) : '—'),
    '有效票=' + eff, '会用键=' + use, (extra || ''), cells.join(' ')].join('\t'));
}

console.log('同尺（fx-pool1220v3e / a44c0862）｜✓=按次过门槛 ×=会用不过 ·=该键无绝对尺｜数字=totalUses');
console.log('');
const M = (id) => join(ROOT, 'champion-map/data/skill-report', id + '.json');
const V2 = (id) => join(EV, 'v2-under-v3', id + '.json');
const S = (name, dir) => join(EV, dir, name + '.json');

console.log('== 参照 ==');
row('母本 V3-PFSP-C1-CANM(soft)', M('V3-PFSP-C1-CANM'));
row('v2 原件 PFSP-C1-CANMINE', V2('PFSP-C1-CANMINE'), '[2P PASS 95.4]');
row('母本 V3-HP-ARM-SOUP(hard)', M('V3-HP-ARM-SOUP'));
row('母本 V3-V2-E3B-F60-W2(hard)', M('V3-V2-E3B-F60-W2'));
row('母本 V3-CMB-9101(soft)', M('V3-CMB-9101'));
row('教师 V3-DIV-LEW-P1(soft)', M('V3-DIV-LEW-P1'), '[不可训]');

console.log('\n== R 组（在册母本 + v2 教师注入 mine/miniT）==');
row('R1  无 rareOnly', S('Q1221-R1-mineMiniT', 'arm-R1-screen'));
row('R1b rareFrac .85', S('Q1221-R1b-mineRare', 'arm-R1b-screen'));
row('R1c R1b+回血', S('Q1221-R1c-rec', 'arm-R1c-screen'));

console.log('\n== B 组（桌形/奖励面修在册阻断）==');
row('B1  STYL 原配方', S('Q1221-B-V3-PFSP-C1-CANM-breadth', 'arm-B-screen'), '[promote 3 项阻断]');
row('B2b long 加剂量', S('Q1221-B2b-CANM-long', 'arm-B2b-screen'), '[promote 1 项: G 2.80<3]');
row('B3  压力桌形+ZPEN', S('Q1221-B3-E3B-press', 'arm-B3-screen'), '[场A 还手 11.0→2.3 反向]');
row('B4  bigT/railgun 注入', S('Q1221-B4-HPARM-bigT', 'arm-B4-screen'), '[键道命中 3]');
if (existsSync(join(EV, 'arm-B5-screen', 'Q1221-B5-CANM-mix.json'))) row('B5  B2b+短程剂量', S('Q1221-B5-CANM-mix', 'arm-B5-screen'));

console.log('\n== M 组（拿 v2 原件在新规则下重做迁移）==');
row('M1  PFSP→v3 规则', S('Q1221-M1-CANMINE-v3', 'arm-M1-screen'), '[2P BLOCK 三格结构零=我桌形没覆盖]');
if (existsSync(join(EV, 'arm-M2-screen', 'Q1221-M2-MINEARM-v3.json'))) row('M2  MINE-ARM→v3 规则', S('Q1221-M2-MINEARM-v3', 'arm-M2-screen'));
if (existsSync(join(EV, 'arm-M1b-screen', 'Q1221-M1b-CANMINE-cover.json'))) row('M1b 补 2P 桌形重做', S('Q1221-M1b-CANMINE-cover', 'arm-M1b-screen'));
/* 本班真正进池的两枚（同权重，只是落盘改名）——读在册 skill-report，别读臂目录，免得两条账分叉 */
console.log('\n== 进池的两枚（在册 Stage-1，fx-pool1220v3e）==');
row('入池 M1B (soft 顶 PFSP-C1-CANM)', M('V3-Q1221-M1B'), '[体检 0 阻断 ‖ 2P PASS 94.7]');
row('入池 M2C (hard 顶 V2-MINE-ARM)', M('V3-Q1221-M2C'), '[体检 0 阻断 ‖ 2P PASS 96.7]');
