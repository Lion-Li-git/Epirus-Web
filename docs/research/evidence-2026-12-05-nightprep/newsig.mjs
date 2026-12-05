/* newsig.mjs — 现算难度阶梯签名（与 ship-pool.mjs D234⑮ 同一入口：sigOf(DIFF_TIERS.filter(kind==='champ'))）
 * 为什么单独一个文件：`sigOf` 要的是**产品里那份** tier 表（浏览器世界），`node -e` 里手搭 sandbox 容易搭出第二台机器
 *   （memory「跨进程比读数必须同条件」），所以直接用审计量具共用的 `sandbox(ROOT)`。
 * 用法：node docs/research/evidence-2026-12-05-nightprep/newsig.mjs
 */
import { sandbox, ROOT } from '../../../tools/audit-lib.mjs';
import { sigOf } from '../../../tools/diff-ladder-claims.mjs';

const W = sandbox(ROOT);
const tiers = (W.EpirusBots.DIFF_TIERS || []).filter((t) => t.kind === 'champ');
if (!tiers.length) { console.error('⛔ DIFF_TIERS 里没有 champ 档 ⇒ 签名算不出来，别拿空串去改在册账'); process.exit(2); }
console.log('NOW_SIG ' + sigOf(tiers));
