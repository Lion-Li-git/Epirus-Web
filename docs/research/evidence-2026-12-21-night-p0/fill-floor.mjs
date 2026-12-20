// 用官方量具的导出给"还没进池表"的候选补 arena-noise-floor 行（与 pool-add 第三道留痕同一条代码路径）。
// pool-add 的 preflight 审计要求地板表已有这枚，而 tools/arena-noise-floor.mjs 的 --packs= 只认池成员表 ⇒
// 入池前补行只能走 arenaFloorOf + appendFloor 这两个 pool-add 自己用的函数（就地替换、带 rulesFingerprint）。
// 用法：node docs/research/evidence-2026-12-21-night-p0/fill-floor.mjs <id=path> [<id=path> …]
import { arenaFloorOf, appendFloor } from '../../../tools/arena-noise-floor.mjs';

const specs = process.argv.slice(2).map((s) => {
  const [id, path] = s.split('=');
  if (!id || !path) { console.error('⛔ 参数形如 <id>=<path>：' + s); process.exit(2); }
  return { id, path };
});
for (const { id, path } of specs) {
  const f = arenaFloorOf(path, id, 6);
  if (f.err) { console.error('⛔ ' + id + ' 前线读数没量成：' + f.err); process.exit(2); }
  const rows = appendFloor(f);
  console.log(id + '  med=' + f.med + 'pt ‖ 极差=' + f.spread + 'pt ‖ 逐粒=' + f.values.join(',') + ' ‖ 表内 ' + rows + ' 行');
}
