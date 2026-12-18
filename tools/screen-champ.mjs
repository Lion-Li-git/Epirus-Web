/* 候选筛选器（v1.5.59）：把"上线体检"里最关键的**三件硬指标**一次量完，用于快速筛掉不合格候选。
 * 起因：换冠军时发现没有候选能三全（座位偏 / 反弹墙一枪未发 / F 不进攻），而逐个跑完整体检太慢。
 * 指标（全部来自 audit-lib 的既有探针，口径与上线体检一致）：
 *   ① 座位极差（seatSymmetry，百分点；判偏阈值 30pt，前置"判胜≥30%"）
 *   ② 反弹墙伤害/局（reflectWall：真信号 —— D 的 1st 会被并列污染）
 *   ③ 活跃场进攻率（fieldRate 'active'：F，门槛 25%）
 * 用法：node tools/screen-champ.mjs <file...>  [SEAT_GAMES] [WALL_GAMES]
 */
import { sandbox, loadChamp, seatSymmetry, reflectWall, fieldRate, aggressionProfile } from './audit-lib.mjs';
const W = sandbox();
const SG = Number(process.argv[process.argv.length - 2]) || 60;
const WG = Number(process.argv[process.argv.length - 1]) || 20;
const files = process.argv.slice(2).filter(function (a) { return !/^\d+$/.test(a); });
console.log('文件'.padEnd(38) + '座位极差  判胜  反弹墙伤害/局  穿透命中  被集火还手  G  结论');
for (const f of files) {
  try {
    const params = loadChamp(W, f);
    const ss = seatSymmetry(W, params, 'multi', SG);
    const rw = reflectWall(W, params, 'long', WG);
    const fa = fieldRate(W, params, 'active', 'multi', Math.min(SG, 40));   // 旧口径：仅打印，不再用于判据
    const agg = aggressionProfile(W, params, Math.min(SG, 40));               // v1.5.62：F 的判据改用场 A
    const sp = W.EpirusTrainer.mirrorHealth(params, 20, 5, 'multi');
    /* 12-19：与阻断**同一把尺**（retort = 主动 + 反弹[含藤甲/反伤原型] + 生效转移），不再用 atkWithReflect 自算。
     *   旧写法 `isFinite(x) ? x : atk` 的回退会把'探针没接对'读成'过线'（假绿），这里改成显式记一条 bad。 */
    const faRetort = agg.fieldA.retort;
    const bad = [];
    if (ss.verdict === 'biased') bad.push('偏座');
    if (!(rw.dmgPerGame > 0.5)) bad.push('反弹墙瘫');
    if (!isFinite(faRetort)) bad.push('场A 读不到 retort');
    else if (faRetort < 0.20) bad.push('被集火不还手');
    if (sp.effSkills < 3) bad.push('G<3');
    console.log(f.replace('docs/artifacts/', '').replace('js/', '').padEnd(38) +
      (ss.spread.toFixed(0) + 'pt').padStart(8) +
      (Math.round(ss.decisiveRate * 100) + '%').padStart(7) +
      rw.dmgPerGame.toFixed(2).padStart(14) +
      String(rw.pierceLand).padStart(10) +
      ((agg.fieldA.atk * 100).toFixed(0) + '%/' + (isFinite(faRetort) ? (faRetort * 100).toFixed(0) : '—') + '%').padStart(11) +
      sp.effSkills.toFixed(2).padStart(7) + '  ' + (bad.length ? '✗ ' + bad.join('+') : '✅ 通过'));
  } catch (e) {
    console.log(f.padEnd(38) + ' 读失败: ' + String(e && e.message || e).slice(0, 60));
  }
}
