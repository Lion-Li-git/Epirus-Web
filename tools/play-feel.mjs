/* play-feel.mjs —— 真 Chrome 打开页面，按不同档位各打一局，把**玩家视角**看得见的东西落账
 *
 * 为什么要有它（2026-12-07 夜班，用户点名「有空打开页面自己尝试一下对局」）：
 *   门禁量的是胜率与格数，而用户抱怨的是**手感**（"多人局全场只有一种脚本"）。
 *   手感只能从渲染后的页面读：开局那行"谁在打"说了什么、脚本席出现几席、是不是每次都同一只。
 *   ⚠ 不用应用内浏览器：隐藏标签页会节流 timer（实测点 45 次只走 2 拍），判"玩家看到什么"必须真 Chrome。
 *
 * 用法：node tools/play-feel.mjs [--cases=hard5,regular5,sparring5,toolkit5,regular8] [--max-ms=240000]
 *   落盘：scratch/play-feel/<case>.png + <case>.txt（开局席位标签、回合数、名次、出手种类）
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChromeReady } from './cdp-boot.mjs';
import { rejectUnknownFlags } from './audit-lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const flag = (n, d) => { const h = process.argv.find((a) => a.indexOf('--' + n + '=') === 0); return h ? h.slice(n.length + 3) : d; };
rejectUnknownFlags(process.argv.slice(2), ['cases', 'max-ms', 'out', 'cdp-wait', 'port', 'url'], 'play-feel');
const PORT = Number(flag('port', 9347));
const MAX_MS = Number(flag('max-ms', 240000));
const OUT = join(ROOT, flag('out', 'scratch/play-feel'));
mkdirSync(OUT, { recursive: true });
/* 默认打本地文件；`--url=https://…` 用来验**已部署的那一份**（池分片是懒加载的，清单戳/分片对不上只在站点上才暴露） */
const URL = flag('url', '') || 'file:///' + join(ROOT, 'index.html').replace(/\\/g, '/');

const CASES = {
  hard5: { diff: 'lv:hard', n: 5 }, regular5: { diff: 'lv:regular', n: 5 }, sparring5: { diff: 'lv:sparring', n: 5 },
  toolkit5: { diff: 'st:toolkit', n: 5 }, reflect5: { diff: 'st:reflectmix', n: 5 }, regular8: { diff: 'lv:regular', n: 8 },
  mix5: { diff: 'st:mixtable', n: 5 }, mix8: { diff: 'st:mixtable', n: 8 }, mix2: { diff: 'st:mixtable', n: 2 },
  mix5long: { diff: 'st:mixtable', n: 5, hp: 5 },
  mix8old: { diff: 'lv:sparring', n: 8 },
};
const want = flag('cases', 'hard5,regular5,sparring5,toolkit5').split(',').map((s) => s.trim()).filter(Boolean);
for (const c of want) if (!CASES[c]) { console.error('⛔ 不认识的用例 "' + c + '"（可选：' + Object.keys(CASES).join(' ') + '）'); process.exit(2); }

const BOOT = await launchChromeReady({ port: PORT, tries: Number(flag('cdp-wait', 60)), attempts: 2 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let killed = false;
const kill = () => { if (killed) return; killed = true; try { BOOT.proc.kill(); } catch (e) { } };
setTimeout(() => { console.error('[guard] 总超时'); kill(); process.exit(3); }, MAX_MS);
const tabs = await BOOT.tabs();
const page = tabs.find((t) => t.type === 'page');
const ws = new globalThis.WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let mid = 0; const pending = new Map();
const errs = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const f = pending.get(m.id); pending.delete(m.id); f(m.result || {}); }
  if (m.method === 'Runtime.exceptionThrown') errs.push(String(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
};
const send = (method, params = {}) => new Promise((res) => { const i = ++mid; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result && r.result.value; };
const shot = async (file) => { const r = await send('Page.captureScreenshot', { format: 'png' }); if (r.data) writeFileSync(file, Buffer.from(r.data, 'base64')); };
await send('Runtime.enable'); await send('Page.enable');

const rows = [];
for (const c of want) {
  const cfg = CASES[c];
  await send('Page.navigate', { url: URL });
  await sleep(1500);
  /* 摆桌：人数 → 血量(3) → 难度 → 开局，全部走页面的 change 事件（与玩家点下拉同一条路） */
  await ev(`(()=>{const s=document.getElementById('sel-players'); s.value='${cfg.n}'; s.dispatchEvent(new Event('change'));})()`);
  await sleep(300);
  await ev(`(()=>{const s=document.getElementById('sel-hp'); s.value='${cfg.hp || 3}'; s.dispatchEvent(new Event('change'));})()`);
  await sleep(300);
  const diffOk = await ev(`(()=>{const s=document.getElementById('sel-diff'); if(![...s.options].some(o=>o.value===${JSON.stringify(cfg.diff)})) return false; s.value='${cfg.diff}'; s.dispatchEvent(new Event('change')); return true;})()`);
  await sleep(300);
  await ev(`document.getElementById('btn-newgame').click()`);
  await sleep(900);
  /* 开局那一刻玩家看到的东西 */
  const start = await ev(`(()=>{const U=window.EpirusUI, D=window.EpirusPoolDraw, Bs=window.EpirusBots;
    const info=U.aiInfo(); const lab=U.seatOppLabel(info);
    const seats=(info.poolDraw&&info.poolDraw.seats)||[];
    /* 混桌档没有 poolDraw ⇒ 席位要从 aiInfo().mixSeats（"玩家N=脚本·X" 串）读，与 ui.js:seatOppLabel 同一份数据、同一个切法 */
    const MS=info.mixSeats||[];
    const msNames=MS.map(s=>{const i=String(s).indexOf('=脚本·');return i<0?s:s.slice(i+4);});
    const kinds=MS.length?msNames.map(n=>'脚本·'+n):seats.map(s=>s.kind==='script'?('脚本·'+(((Bs.STYLES.find(x=>x.id===s.id)||{}).name)||s.id)):s.id);
    const sm=info.poolDraw&&info.poolDraw.scriptMix;
    return {label:lab, kinds:kinds, scriptSeats:MS.length||((info.poolDraw&&info.poolDraw.scriptSeats)||0),
      distinctStyles:MS.length?new Set(msNames).size:new Set(seats.filter(s=>s.kind==='script').map(s=>s.id)).size,
      tier:(U.tierOf('${cfg.diff}')||{name:'（风格/玩法档，不在难度表）'}).name, sm:sm?JSON.stringify(sm):null,
      opts:[...document.getElementById('sel-diff').options].map(o=>o.value).join(','),
      status:(document.getElementById('battle-hint')||{}).textContent||''};})()`);
  /* 开局那一刻先落一张图：用户要的是"在对局开始时标明"，那就得看得见那行字长什么样 */
  await shot(join(OUT, c + '-start.png'));
  if (!diffOk) { rows.push([c, '⛔ 下拉里没有这个档']); continue; }
  /* 玩家代打：每回合随机点一个还能按的技能键（模拟"不太懂套路的新手"），直到终局或 40 拍 */
  let rounds = 0, over = false;
  while (rounds < 40) {
    const clicked = await ev(`(()=>{const bs=[...document.querySelectorAll('.skillbtn')].filter(b=>!b.disabled);
      if(!bs.length) return 0; const b=bs[Math.floor(Math.random()*bs.length)]; b.click(); return bs.length;})()`);
    await sleep(420);
    rounds++;
    over = await ev(`(()=>{const o=document.getElementById('overlay-root'); return o && !o.classList.contains('hidden');})()`);
    if (over) break;
    if (!clicked) break;
  }
  const end = await ev(`(()=>{const st=window.EpirusUI.B.state; if(!st) return null;
    const p=st.p.map((x,i)=>({seat:i,name:x.name,hp:x.hp,dead:!!x.dead,ring:!!x.ring}));
    const log=document.getElementById('logbox').textContent||'';
    const skills=new Set(); const mm=log.match(/【([^】]+)】/g)||[]; mm.forEach(t=>skills.add(t.slice(1,-1).split('→')[0]));
    return {round:st.round, over:!!st.over, winner:st.winner, p:p, logTail:log.slice(-420), skillKinds:skills.size};})()`);
  await shot(join(OUT, c + '.png'));
  const line = { case: c, tier: start.tier, label: start.label, seats: start.kinds, scriptSeats: start.scriptSeats,
    distinctStyles: start.distinctStyles, sm: start.sm, status: start.status, end: end };
  writeFileSync(join(OUT, c + '.txt'), JSON.stringify(line, null, 1));
  rows.push([c, '档=' + start.tier + ' ‖ 脚本席 ' + start.scriptSeats + '（不同套路 ' + start.distinctStyles + ' 种）‖ 打到第 ' + (end ? end.round : '?') + ' 回合 over=' + (end ? end.over : '?') + ' ‖ 冠军席=' + (end && end.winner != null ? '席' + (end.winner + 1) : '未分')]);
  console.log('[' + c + '] 下拉里的档位：' + start.opts);
  console.log('[' + c + '] 开局标注：' + start.label);
  console.log('[' + c + '] 席位：' + (start.kinds && start.kinds.length ? start.kinds.join('  ') : '（风格/玩法桌没有池抽席位，标签看上面）'));
  console.log('[' + c + '] ' + rows[rows.length - 1][1]);
}
console.log('\nJS 异常：' + (errs.length ? errs.join(' ‖ ') : '（无）'));
console.log('落盘目录：' + OUT);
kill();
process.exit(errs.length ? 5 : 0);
