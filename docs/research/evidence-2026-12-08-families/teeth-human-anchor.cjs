/* teeth-human-anchor.cjs —— 验 ⑮b 的牙：把在册锚改错 ⇒ 门必须红；改回 ⇒ 必须绿
 * 为什么用脚本而不是手改两次：手改中途若被打断，仓里就留下一个假锚值（这个仓最怕的就是"账面看着正常"）。
 */
const fs = require('fs');
const { spawnSync } = require('child_process');
const F = 'tools/diff-ladder-claims.mjs';
const orig = fs.readFileSync(F, 'utf8');
const good = "win: 28.5, tol: 0.05";
const bad = "win: 27.0, tol: 0.05";
if (orig.indexOf(good) < 0) { console.error('⛔ 找不到 win: 28.5 那行（也许锚值已变），不做变异'); process.exit(2); }
const run = () => {
  const r = spawnSync(process.execPath, ['tools/np-test.mjs', '--part=ship-pool'], { encoding: 'utf8', timeout: 900000 });
  const out = String(r.stdout || '') + String(r.stderr || '');
  const line = (out.split('\n').filter(l => l.indexOf('⑮b') >= 0)[0] || '').trim();
  return { rc: r.status, line: line.slice(0, 190) };
};
let res;
try {
  fs.writeFileSync(F, orig.replace(good, bad));
  res = { mutated: run() };
} finally {
  fs.writeFileSync(F, orig);
  console.log('已复原锚值文件（' + (fs.readFileSync(F, 'utf8').indexOf(good) >= 0 ? '内含 win: 28.5 ✔' : '⛔ 没找到 win: 28.5！') + '）');
}
res.restored = run();
console.log('变异（假锚 27.0）：exit=' + res.mutated.rc + (res.mutated.line ? '\n   ' + res.mutated.line : '') + (res.mutated.rc !== 0 ? '  ⇒ 有牙 ✔' : '  ⇒ ⛔ 无牙，这条是装饰'));
console.log('复原（28.5）：exit=' + res.restored.rc + ' ⇒ ' + (res.restored.rc === 0 ? '绿 ✔' : '⛔ 还红着，说明复原没生效'));
process.exit(res.mutated.rc !== 0 && res.restored.rc === 0 ? 0 : 7);
