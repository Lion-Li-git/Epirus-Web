/* 存量外岛普查：把「在盘 + 现形状（19,681）+ 不在册」的 76 枚全过一遍准入相关的四把尺。
 *   每枚按顺序跑：Stage-1 观察 → 牌面距离(JSD) → 2P 考卷（80 局）→ F 门便宜读数（n=60）。
 *   并发 4 条道（本机 18 逻辑核；每条道都是单线程 node）。行**边跑边追加**到 TSV，中断也留得住已量到的部分。
 *   用法：node scratch/island-sweep.mjs [并发=4] [只跑前 N 枚=999]
 *   注意：本脚本只读，绝不写池表/产物；skill-report 的 json 由工具自己落（它只认那个目录）。 */
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync, appendFileSync, existsSync } from 'node:fs';
import { promisify } from 'node:util';

const run = promisify(execFile);
const JOBS = Math.max(1, Math.min(8, Number(process.argv[2] || 4)));
const LIMIT = Math.max(1, Number(process.argv[3] || 999));
const OUT = 'scratch/logs/island-sweep.tsv';
const LOGDIR = 'scratch/logs/sweep';

/* 逐行取 "   Z0-P23-RICH                    到池最小距离=18.229" */
const rows = readFileSync('scratch/logs/inventory-scan.log', 'utf8').replace(/\r/g, '').split('\n')
  .map((l) => /^\s{3}(\S+)\s+到池最小距离=([0-9.]+)/.exec(l))
  .filter(Boolean).map((m) => ({ id: m[1], d87: Number(m[2]) }));
if (!rows.length) { console.error('⛔ scratch/logs/inventory-scan.log 里没抓到 id 行'); process.exit(2); }
const todo = rows.slice(0, LIMIT).filter((r) => existsSync('docs/artifacts/' + r.id + '.bak'));
console.log('# 普查 ' + todo.length + ' 枚 ‖ 并发 ' + JOBS + ' ‖ 输出 ' + OUT);

import { mkdirSync } from 'node:fs';
mkdirSync(LOGDIR, { recursive: true });
writeFileSync(OUT, 'id\td87\ts1union\tnnId\tnnJsd\texamAvg\texamMin\tpass80\tF60\n');

const num = (re, s) => { const m = re.exec(s); return m ? m[1] : ''; };
async function one(r) {
  const bak = 'docs/artifacts/' + r.id + '.bak';
  const step = async (args, tag) => {
    try {
      const p = await run(process.execPath, args, { cwd: '.', maxBuffer: 1 << 26, timeout: 20 * 60 * 1000 });
      return p.stdout + '\n' + p.stderr;
    } catch (e) {
      writeFileSync(LOGDIR + '/' + r.id + '-' + tag + '.err', String((e && (e.stdout || '')) + (e && (e.stderr || '')) + (e && e.message)).slice(0, 4000));
      return '';
    }
  };
  const s1 = await step(['tools/pool-skill-report.mjs', '--stage=1', '--candidate=' + bak], 's1');
  const jsd = await step(['tools/pool-behavior-distance.mjs', '--candidate=' + r.id], 'jsd');
  const ex = await step(['tools/promote-champion2p.mjs', '--pack=' + bak, '--games=80', '--json'], '2p');
  const fa = await step(['scratch/probe-fieldA.mjs', bak, '60'], 'fa');
  let avg = '', mn = '', pass = '';
  const jm = /@@JSON@@(\{.*\})/.exec(ex);
  if (jm) { try { const o = JSON.parse(jm[1]); avg = (100 * o.avg).toFixed(2); mn = (100 * o.min).toFixed(2); pass = o.gateOk ? 'PASS' : 'no'; } catch (e) { /* 读不出就留空，不猜 */ } }
  const line = [r.id, r.d87.toFixed(3), num(/并集 (\d+\/30)/, s1), num(/对现役最近的三枚：(\S+) JSD/, jsd),
    num(/对现役最近的三枚：\S+ JSD ([0-9.]+)/, jsd), avg, mn, pass, num(/含反弹=([0-9.]+)%/, fa)].join('\t');
  appendFileSync(OUT, line + '\n');
  console.log('  ' + line.replace(/\t/g, ' ‖ '));
}

let i = 0;
async function lane() { while (i < todo.length) { const r = todo[i++]; await one(r); } }
await Promise.all(Array.from({ length: JOBS }, lane));
console.log('# 完成 ⇒ ' + OUT);
