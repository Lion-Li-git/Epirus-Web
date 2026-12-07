/* teeth-legD.mjs —— 证 selftest3 腿D 修完之后仍有牙（12-08 夜班）
 * 做法：把一份临时副本里 tailOf 的重算温度从 0.15 改成 0.3（= 部署栈与对账尺不同源的最小变异），
 *       在 AB1 产物上跑：真本必须 ✔，副本必须 ✘。临时副本写 scratch，不碰 training/。 */
const fs = require('fs');
const SRC = 'training/proto2/selftest3.mjs';
const TMP = 'training/proto2/.selftest3-teeth.mjs';
const s = fs.readFileSync(SRC, 'utf8');
const line = s.split(/\r?\n/).find((l) => l.includes('腿D 拿不到') || l.includes('const t = fr.tape ? tailOf(fr.logits, fr.tape.keys'));
if (!line) { console.error('⛔ 找不到腿D 的重算行 ⇒ 尺的形状变了，先读文件'); process.exit(2); }
const mutated = s.replace(line, line.replace('tailOf(fr.logits, fr.tape.keys, 0.15)', 'tailOf(fr.logits, fr.tape.keys, 0.3)'));
if (mutated === s) { console.error('⛔ 变异没落上（那行的写法与预期不符）'); process.exit(2); }
fs.writeFileSync(TMP, mutated);
console.log('临时副本已写（同目录才能解析它的相对 import）： ' + TMP + '（只把重算温度 0.15→0.3）');
