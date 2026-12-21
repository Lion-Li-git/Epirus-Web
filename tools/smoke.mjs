/* Epirus 页面冒烟测试：用 Chrome DevTools Protocol 驱动真实 UI。
 * 用法：node tools/smoke.mjs [chrome路径] [端口] [--http]
 *   --http：由本脚本起本地静态服务器从 http:// 打开页面，走线上同款池分片懒加载路径
 *           （需要 js/pool-packs/ 已按当前清单烘出；CI 在 browser 作业里先生成分片）。
 * 产出：/tmp 下的 screenshot-battle.png / screenshot-train.png，收集 console/异常，
 *       并断言若干关键 UI 状态。
 */
import { writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs';
import http from 'node:http';
import { resolve as resolvePath, sep, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
/* 起 Chrome / 等 CDP 的**唯一**实现（v1.7.5 S0） */
import { launchChromeReady } from './cdp-boot.mjs';

/* 位置参数：剔除 --flag（如 --max-ms=N），否则会被当成端口/chrome 路径 */
const ARGV = process.argv.slice(2).filter(function (a) { return !/^--/.test(a); });

/* v1.7.5：这里原来写死 `C:\Program Files\Google\...` 当默认值 ⇒ 换平台/换镜像就变成"CDP 连不上"的假象。
 *   现在不传就是"让 cdp-boot 按平台找"，找不到会报出它找过哪些路径。 */
const PORT = Number(ARGV[1] || 9337);
const CDP_TRIES = Number((process.argv.find(function (a) { return /^--cdp-wait=/.test(a); }) || '').split('=')[1]) || 60;
/* v1.5.310（DS 2026-10-01 复核）：URL 从**本文件位置**现算，与 battle-test/ui-probe 同款。
 * 原来硬编码 `file:///D:/code/Epirus-Web/index.html` ⇒ 换目录、换机器、上 CI 必红。
 * 同源硬编码还有两处：tools/np-probe.mjs、tools/remote-probe.mjs（同一轮一并修）。 */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const USE_HTTP = process.argv.includes('--http');
let HTTP_SRV = null;
let PAGE_URL;
if (USE_HTTP) {
  /* 线上是 HTTPS + 子路径，但页面读文件用的是相对 URL（js/...、css/...），所以本地静态服务器
   * 用 http://127.0.0.1:<port>/ 就足以走同一条“按需拉分片”的代码路径。 */
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
  HTTP_SRV = http.createServer(function (req, res) {
    try {
      const rel = decodeURIComponent(new globalThis.URL(req.url, 'http://127.0.0.1').pathname);
      const file = resolvePath(ROOT, '.' + (rel === '/' ? '/index.html' : rel));
      if (file !== ROOT && !file.startsWith(ROOT + sep)) { res.writeHead(403); res.end(); return; }
      if (!existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(readFileSync(file));
    } catch (e) { res.writeHead(500); res.end(String(e && e.message || e)); }
  });
  await new Promise(function (resolve) { HTTP_SRV.listen(0, '127.0.0.1', resolve); });
  PAGE_URL = 'http://127.0.0.1:' + HTTP_SRV.address().port + '/index.html';
} else {
  PAGE_URL = 'file:///' + join(ROOT, 'index.html').replace(/\\/g, '/');
}

/* v1.7.5（10-13 夜班 S0）：起 Chrome 与等 CDP 搬到 `tools/cdp-boot.mjs` 那**一份**实现。
 * 病（用户 10-13 贴的 CI 判词）：windows runner 上这条红只说 "CDP endpoint not reachable"，
 *   而原来 `{ stdio: 'ignore' }` 把 Chrome 自己的报错整条丢了 ⇒ "没装 Chrome / 起了但死了 / 绑端口慢过预算"
 *   三种可能在日志里长得一模一样（同一把尺本机 10.7s 绿）。现在：路径、进程死活、stderr 尾巴都要打出来。 */
let BOOT;
try {
  BOOT = await launchChromeReady({ chrome: ARGV[0], port: PORT, tries: CDP_TRIES, attempts: 2 });
} catch (e) {
  console.error('SMOKE 起不来 Chrome：' + e.message);
  process.exit(e.code === 'NO_CHROME' ? 4 : 2);
}
const proc = BOOT.proc, udd = BOOT.udd;
/* --- 自限时 + 收尸由脚本负责：退出时统一关闭探针启动的 headless Chrome。
 * 现在由脚本自己计时，到点先杀 Chrome 进程树再退出。用 --max-ms=N 调。 --- */
const MAX_MS = Number((process.argv.find(function (a) { return /^--max-ms=/.test(a); }) || '').split('=')[1]) || 240000;
let __closed = false;
function __killTree() {
  if (__closed) return; __closed = true;
  BOOT.killTree();   // 进程树 + 临时 profile 都在 cdp-boot 里收（原来这两件事在本文件与各探针里各抄一份）
}
const __watchdog = setTimeout(function () {
  console.error('[guard] 超时 ' + MAX_MS + 'ms，自杀并收尸 Chrome');
  __killTree(); process.exit(3);
}, MAX_MS);


const sleep = ms => new Promise(r => setTimeout(r, ms));
/* v1.7.5：这里的 `waitJson`（以及它那句不带现场的重试循环）已搬到 `tools/cdp-boot.mjs` 一份实现。 */

let errors = [];
let cdp;
async function main() {
  const ver = await BOOT.version();
  const tabs = await BOOT.tabs();
  const page = tabs.find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  const events = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    else if (m.method === 'Runtime.exceptionThrown') errors.push('EXC: ' + (m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text));
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push('CONSOLE: ' + m.params.args.map(a => a.value || a.description || '').join(' '));
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      const t = m.params.entry.text || '';
      // 训练服务未启动的连接拒绝单独分类
      if (t.indexOf('ERR_CONNECTION_REFUSED') < 0) errors.push('LOG: ' + t);
    }
  };
  const send = (method, params = {}) => new Promise(res => {
    const i = ++id; pending.set(i, res);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const evalJS = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error('eval failed: ' + JSON.stringify(r.result.exceptionDetails.exception?.description));
    return r.result?.result?.value;
  };
  const shot = async (file) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(file, Buffer.from(r.result.data, 'base64'));
  };
  cdp = { send, evalJS, shot, ws };   // ws 要暴露出来：否则它挂住事件循环，脚本在 SUMMARY 之后不退出

  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  await send('Page.navigate', { url: PAGE_URL });
  /* ===== v1.6.52：把"写死等待"改成"轮询到就绪"（修 CI 上那条观察档 flaky）=====
   * 病（2026-10-10 实测）：这里原来是 `await sleep(1600)`，紧接着就断言 DOM。
   *   本机跑是 `SUMMARY: SMOKE OK`，而 CI 上**同一批页面代码两笔绿两笔红**（6864093 红 / 我两笔绿 / 7023bff 又红）
   *   ⇒ 纯等待竞态：页面初始化（解包冠军包 + 渲染 30 个技能钮 + 开新局）一旦超过 1.6 秒，第一段就整片红 ——
   *   实测症状正是「对局页可见 & 技能按钮=30」/「多人专用技能置灰(≥2 disabled)」/
   *   「双方 HP 显示 3」/「点击出招:ジ」一起 FAIL，而「点击出招:防御」有时 PASS（= 初始化到一半）。
   * 改法：**先轮询到"30 个技能钮都渲染出来"再往下走**，上限 15 秒（就绪即刻返回 ⇒ 正常路径不拖慢）。
   *   超时后下面的 `check` 照样判 FAIL；等待只给页面初始化留出时间。
   * 点招前先等按钮可点，日志出现第 4 回合后再读状态；
   *   ② 第四回合的日志（原来靠 4×650ms 攒出来，慢机器上不够）。 */
  const waitFor = async (expr, desc, timeoutMs) => {
    const t0 = Date.now(), cap = timeoutMs || 15000;
    for (;;) {
      let v = false;
      try { v = await evalJS(expr); } catch (e) { v = false; }
      if (v) return true;
      if (Date.now() - t0 > cap) { console.log('⚠ 等待超时（' + desc + '，' + cap + 'ms）—— 下面照常判'); return false; }
      await sleep(120);
    }
  };
  await waitFor(`document.querySelectorAll('.skillbtn').length === 30`, '技能钮渲染完成（30 个）', 15000);
  await sleep(150);   // 给 disabled / HP 那一帧落定

  const checks = [];
  const check = (name, cond) => { checks.push([name, !!cond]); console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); };

  if (USE_HTTP) {
    await waitFor(`!!(window.EpirusUI && window.EpirusUI.B.packsReady === true)`, 'HTTP 池分片加载完成', 15000);
    const lazy = await evalJS(`(()=>{const U=window.EpirusUI;const res=performance.getEntriesByType('resource').map(e=>e.name);return {ready:!!U&&U.B.packsReady===true,fellBack:!!(window.EpirusPoolLoader&&window.EpirusPoolLoader.fellBack()),shards:res.filter(x=>x.includes('/js/pool-packs/')).length,monolith:res.some(x=>x.includes('bundled-champion-pool.js'))};})()`);
    check('HTTP 池分片懒加载：本局走分片且未回退整表', lazy.ready && lazy.fellBack === false && lazy.shards >= 1 && lazy.monolith === false);
  }

  // --- 对局页 ---
  check('对局页可见 & 技能按钮=30', await evalJS(`document.querySelectorAll('.skillbtn').length === 30`));
  check('多人专用技能置灰(≥2 disabled)', await evalJS(`document.querySelectorAll('.skillbtn:disabled').length >= 2`));
  check('双方 HP 显示 3', await evalJS(`[...document.querySelectorAll('.side .statbar .stat')].some(s=>s.textContent.includes('HP')&&s.textContent.includes('3'))`));
  check('中间重复的战斗日志已移除', await evalJS(`!document.getElementById('clash-stage')`));
  check('技能说明固定在左栏玩家信息下方', await evalJS(`!!document.querySelector('#side-0 #skill-inspector')`));
  check('技能卡悬停更新左栏说明', await evalJS(`(()=>{const b=document.querySelector('.skillbtn'); if(!b)return false; b.dispatchEvent(new MouseEvent('mouseover',{bubbles:true})); const t=document.querySelector('#side-0 #skill-inspector'); return !!t && t.textContent.indexOf('【ジ') >= 0;})()`));
  check('技能卡已无快捷键角标', await evalJS(`document.querySelectorAll('.skillbtn .hk').length === 0`));
  check('技能说明不再显示快捷键', await evalJS(`!document.querySelector('#side-0 #skill-inspector') || document.querySelector('#side-0 #skill-inspector').textContent.indexOf('快捷键') < 0`));

  // 四回合交互夹具：先确认默认 3 血，再抬高双方生命，让随机 AI 稳定陪跑四回合
  check('四回合夹具生命已设为 99', await evalJS(`(()=>{const st=EpirusUI.B.state;if(!st||st.over)return false;for(const p of st.p)p.hp=99;EpirusUI.refresh();return st.p.every(p=>p.hp===99)&&!st.over;})()`));
  const moves = ['ジ', '防御', 'ジ', '防御'];
  for (const mv of moves) {
    /* v1.6.52：点之前先等这个按钮可点（同族的等待竞态，见上面 waitFor 的说明）。 */
    await waitFor(`(()=>{const b=[...document.querySelectorAll('.skillbtn')].find(x=>x.querySelector('.nm')?.textContent===${JSON.stringify(mv)} && !x.disabled); return !!b;})()`, '按钮可点:' + mv, 8000);
    const okClick = await evalJS(`(()=>{const b=[...document.querySelectorAll('.skillbtn')].find(x=>x.querySelector('.nm')?.textContent===${JSON.stringify(mv)} && !x.disabled); if(!b) return false; b.click(); return true;})()`);
    check('点击出招:' + mv, okClick === true);
    await sleep(650);
  }
  await waitFor(`document.getElementById('logbox').textContent.includes('第 4 回合')`, '日志出现第 4 回合', 8000);
  check('日志有第 4 回合', await evalJS(`document.getElementById('logbox').textContent.includes('第 4 回合')`));
  check('四回合后仍处于对局中', await evalJS(`!EpirusUI.B.state.over && document.getElementById('overlay-root').classList.contains('hidden')`));
  await shot(join(tmpdir(), 'screenshot-battle.png'));
  console.log('screenshot-battle saved');

  // --- 镜面反射复制蓄能：人类可预选珠种（2026-12-21 修） ---
  await evalJS(`(()=>{const U=window.EpirusUI,p=document.getElementById('sel-players'),h=document.getElementById('sel-hp');p.value='3';p.dispatchEvent(new Event('change'));h.value='3';h.dispatchEvent(new Event('change'));document.getElementById('btn-newgame').click();return U.B.state.p.length===3;})()`);
  await waitFor(`window.EpirusUI.B.state.p.length===3 && window.EpirusUI.B.packsReady!==false`, '3 人镜面测试建局', 10000);
  const mirrorPrompt = await evalJS(`(()=>{const U=window.EpirusUI,st=U.B.state;st.p[0].ep=20;U.refresh();const b=[...document.querySelectorAll('.skillbtn')].find(x=>x.querySelector('.nm')?.textContent==='镜面反射');if(!b||b.disabled)return '';b.click();return document.getElementById('modal-card').textContent;})()`);
  check('镜面反射：先问复制到蓄能时选电珠还是爆珠', mirrorPrompt.includes('若复制到「蓄能」') && mirrorPrompt.includes('爆破能'));
  const mirrorPick = await evalJS(`(()=>{const btn=[...document.querySelectorAll('#modal-card .mbtn')].find(b=>b.textContent.includes('爆破能（若复制到蓄能）'));if(!btn)return null;btn.click();return {title:document.getElementById('modal-card').textContent,bead:window.EpirusUI.B.picking&&window.EpirusUI.B.picking.bead};})()`);
  check('镜面反射：预选爆珠后进入复制对象选择且选择被保留', !!mirrorPick && mirrorPick.title.includes('选择复制对象') && mirrorPick.bead==='boom');
  const mirrorTargets = await evalJS(`(()=>{const c=()=>document.querySelectorAll('#modal-card .mbtn');if(!c().length)return null;c()[0].click();const second={title:document.getElementById('modal-card').textContent,bead:window.EpirusUI.B.picking&&window.EpirusUI.B.picking.bead};c()[0].click();return second;})()`);
  check('镜面反射：第二目标阶段仍带着爆珠选择', mirrorTargets && mirrorTargets.title.includes('选择输出对象') && mirrorTargets.bead==='boom');
  await waitFor(`window.EpirusUI.B.state.round===1 && window.EpirusUI.B.locked===false`, '镜面测试回合结算', 8000);
  check('镜面反射：人类动作实际把预选爆珠送进引擎选项', await evalJS(`(()=>{const a=window.EpirusUI.B.state.actions[0];return !!(a&&a.key==='mirror'&&a.opt&&a.opt.bead==='boom');})()`));

  // --- 对局区导入绑定 + 2.0 训练场：远程 Node 服务流程 ---
  check('导入冠军包控件在位且已绑定点击事件', await evalJS(`!!document.getElementById('btn-import') && !!document.getElementById('file-import') && typeof document.getElementById('btn-import').onclick === 'function'`));
  await evalJS(`document.getElementById('tab-train').click()`);
  await sleep(300);
  check('2.0 训练场 UI 在位', await evalJS(`!!document.getElementById('tr-port') && !!document.getElementById('tr-token') && !!document.getElementById('tr-mode') && !!document.getElementById('tr-up') && !!document.getElementById('btn-train') && !!document.getElementById('btn-remote') && !!document.getElementById('tr-remote-gens')`));
  await evalJS(`document.getElementById('tr-port').value=8799; document.getElementById('tr-token').value='smoke-token'; document.getElementById('tr-remote-gens').value=1000; document.getElementById('btn-train').click()`);
  await sleep(2500);
  const remoteHint = await evalJS(`document.getElementById('tr-remote').textContent`);
  console.log('remoteHint =', JSON.stringify(remoteHint));
  check('服务未启动提示', /服务未启动|自动|启动/.test(remoteHint));
  check('按钮未锁死', await evalJS(`!document.getElementById('btn-train').disabled`));
  await shot(join(tmpdir(), 'screenshot-train.png'));
  console.log('screenshot-train saved');

  /* --- v1.6.5\uff08\u7528\u6237\u88c1\u5b9a\u300c\u628a 2 \u4eba\u5408\u5e76\u8fdb\u591a\u4eba\uff0c\u53d8\u6210\u9009\u4eba\u6570 \u00d7 3\u8840/5\u8840\u6b63\u4ea4\uff1b4 \u8840\u4e5f\u53ef\u4ee5\u4e0a\u300d\uff09\uff1a
   * \u628a **12 \u79cd\u7ec4\u5408**\u5728\u771f\u9875\u9762\u91cc\u5168\u8fc7\u4e00\u904d\uff0c\u5224\u7684\u662f\u884c\u4e3a\u800c\u4e0d\u662f\u6587\u672c
   * \uff08\u9759\u6001\u90a3\u534a\u5728 `np-test` D28/D226\uff0c\u4f1a\u88ab\u91cd\u6784\u67b6\u7a7a\uff1b\u8fd9\u4e00\u534a\u8981\u771f\u8d77\u6d4f\u89c8\u5668\u624d\u80fd\u8bc1\u660e"\u9009 4 \u8840\u5efa\u51fa\u6765\u7684\u5c40\u771f\u7684\u662f 4 \u8840"\uff09\u3002
   * \u26a0 \u7528\u6237\u70b9\u540d\u8981\u590d\u6d4b\u7684\u90a3\u6761 = **\u4eba\u6570\u5230 2 \u65f6\u4e09\u5f20\u591a\u4eba\u4e13\u7528\u6280\u80fd\u81ea\u52a8\u5c4f\u853d**\uff1a\u65e7\u7248\u5b83\u7531 `standard` \u7684\u5361\u8868\u6321\u7740\uff0c
   *   \u73b0\u5728 2 \u4eba\u4e5f\u80fd\u5f00 4/5 \u8840\uff08\u90a3\u91cc\u7684\u5361\u8868\u662f AVAILABLE_MULTI\uff09\uff0c\u552f\u4e00\u8fd8\u6321\u7740\u5b83\u7684\u662f `canUseSkillInMode` \u91cc"\u5b58\u6d3b\u4eba\u6570 \u22642"\u90a3\u4e00\u652f
   *   \u21d2 \u5fc5\u987b\u9010\u8840\u91cf\u5224\uff0c\u5e76\u4e14**3~8 \u4eba\u90a3 9 \u683c\u8981\u5f53\u6b63\u5bf9\u7167**\uff08\u5426\u5219\u8fd9\u6761\u5224\u636e\u5728"\u6c38\u8fdc\u8bf4\u591a\u4eba\u6a21\u5f0f"\u7684\u574f\u5b9e\u73b0\u4e0a\u4e5f\u7eff\uff09\u3002 */
  await evalJS(`document.getElementById('tab-rules').click()`);
  await sleep(150);
  check('规则说明页渲染 4 张表 / 30 条技能（v2.1.62 补，此前零门禁）',
    await evalJS(`document.querySelectorAll('#rules-body table').length === 4 && document.querySelectorAll('#rules-skills tr').length === 31 && document.querySelectorAll('#rules-tiers tr').length === 4`));
  await evalJS(`document.getElementById('tab-battle').click()`);
  await sleep(250);
  const sweep = await evalJS(`(function(){
    const R = window.EpirusRules, U = window.EpirusUI;
    const pl = document.getElementById('sel-players'), hpSel = document.getElementById('sel-hp');
    if (!pl || !hpSel || !U || !U.B) return { fatal: 'missing #sel-players / #sel-hp / EpirusUI' };
    const names = R.MULTI_ONLY.map(function (k) { return R.byKey[k].name; });
    const rows = [];
    for (const p of [2, 3, 4, 5, 6, 7, 8]) for (const h of [3, 4, 5]) {
      pl.value = String(p); pl.dispatchEvent(new Event('change'));
      hpSel.value = String(h); hpSel.dispatchEvent(new Event('change'));
      const st = U.B.state;
      const ct = {};
      document.querySelectorAll('#skillgrid button').forEach(function (b) {
        const nm = b.querySelector('.nm');
        if (nm && names.indexOf(nm.textContent) >= 0) ct[nm.textContent] = { c: (b.querySelector('.ct') || {}).textContent, d: !!b.disabled };
      });
      rows.push({
        p: p, h: h, modeKey: st.modeKey, modeHp: st.mode.hp, n: st.p.length,
        initHp: st.p.map(function (x) { return x.hp; }).join('/'),
        cardCt: names.map(function (x) { return ct[x] ? ct[x].c : '(\u7f3a\u5361)'; }).join('|'),
        cardDis: names.map(function (x) { return ct[x] ? (ct[x].d ? 1 : 0) : 'x'; }).join('')
      });
    }
    return { rows: rows, modeKeys: Object.keys(R.MODES), blockedText: '\u591a\u4eba\u6a21\u5f0f|\u591a\u4eba\u6a21\u5f0f|\u591a\u4eba\u6a21\u5f0f' };
  })()`);
  if (sweep.fatal) {
    check('12 \u683c\u7ec4\u5408\u626b\u63cf\u53ef\u8dd1', false);
    console.log('  sweep fatal =', sweep.fatal);
  } else {
    const rows = sweep.rows;
    check('21 \u79cd\uff08\u4eba\u6570 \u00d7 \u8840\u91cf\uff09\u7ec4\u5408\u5168\u90e8\u5efa\u5f97\u51fa\u5c40', rows.length === 21);
    check('\u6bcf\u683c\u7684\u4eba\u6570\u771f\u843d\u5230\u5ea7\u4f4d\u6570', rows.every(r => r.n === r.p));
    check('\u6bcf\u683c\u7684\u8840\u91cf\u771f\u843d\u5230 mode.hp \u4e0e\u6bcf\u4e2a\u5ea7\u4f4d\u7684\u521d\u59cb\u8840', rows.every(r => r.modeHp === r.h && r.initHp === new Array(r.p).fill(r.h).join('/')));
    const seen = {};
    rows.forEach(r => { seen[r.modeKey] = 1; });
    check('\uff08\u4eba\u6570 \u00d7 \u8840\u91cf\uff09\u6620\u5c04\u7684\u50cf\u6070\u597d\u76d6\u4f4f MODES \u5168\u90e8 key',
      sweep.modeKeys.every(k => seen[k]) && Object.keys(seen).length === sweep.modeKeys.length);
    check('2 \u4eba\u5c40\uff1a\u4e09\u5f20\u591a\u4eba\u4e13\u7528\u5361\u5168\u90e8\u6807\u6ce8\u4e3a\u300c\u591a\u4eba\u6a21\u5f0f\u300d\uff08\u7528\u6237\u70b9\u540d\u7684\u56de\u5f52\uff0c\u9010\u8840\u91cf\u5224\uff09',
      rows.filter(r => r.p === 2).every(r => r.cardCt === sweep.blockedText));
    check('\u6b63\u5bf9\u7167\uff1a3~8 \u4eba\u5c40\u90a3\u4e09\u5f20\u4fdd\u6301\u53ef\u7528',
      rows.filter(r => r.p > 2).every(r => r.cardCt !== sweep.blockedText));
    console.log('  sweep 4 \u8840\u683c =', JSON.stringify(rows.filter(r => r.h === 4).map(r => r.p + '\u4eba\u2192' + r.modeKey + '(hp' + r.modeHp + ')')));
    console.log('  sweep 2 \u4eba\u683c =', JSON.stringify(rows.filter(r => r.p === 2).map(r => r.h + '\u8840\u2192' + r.modeKey + ' \u5361=' + r.cardCt)));
    await shot(join(tmpdir(), 'screenshot-multi4.png'));
  }
  await shot(join(tmpdir(), 'screenshot-long.png'));
  console.log('screenshot-long saved');

  await evalJS(`(()=>{const p=document.getElementById('sel-players'),h=document.getElementById('sel-hp'),d=document.getElementById('sel-diff');p.value='8';p.dispatchEvent(new Event('change'));h.value='5';h.dispatchEvent(new Event('change'));d.value='lv:hard';d.dispatchEvent(new Event('change'));document.getElementById('btn-newgame').click();const U=window.EpirusUI;for(const q of U.B.state.p)q.hp=99;U.refresh();window.__smoke8Before=U.B.state.round;})()`);
  await waitFor(`[...document.querySelectorAll('.skillbtn')].some(b=>b.querySelector('.nm')?.textContent==='ジ'&&!b.disabled)`, '8人局技能就绪', 15000);
  for (let i = 0; i < 3; i++) {
    await evalJS(`(()=>{const b=[...document.querySelectorAll('.skillbtn')].find(x=>x.querySelector('.nm')?.textContent==='ジ'&&!x.disabled);if(!b)return false;b.click();return true;})()`);
    await sleep(500);
  }
  await waitFor(`window.EpirusUI.B.state.round > window.__smoke8Before`, '8人局回合推进', 8000);
  check('8人5血局能真实推进回合', await evalJS(`window.EpirusUI.B.state.round > window.__smoke8Before && !window.EpirusUI.B.state.over`));

  /* 6 / 7 人桌（2026-12-04 补）：此前**没有任何浏览器回归**（smoke 覆盖 2/3/5/8、battle-test 覆盖 2/3/5），
   * 而 README 写的是"6–8 人已有建局与实战回归"。这里至少钉三件：建局席位数、池供 N−1 席、回合真能推进。 */
  for (const n of [6, 7]) {
    await evalJS(`(()=>{const p=document.getElementById('sel-players'),h=document.getElementById('sel-hp'),d=document.getElementById('sel-diff');p.value='${n}';p.dispatchEvent(new Event('change'));h.value='3';h.dispatchEvent(new Event('change'));d.value='lv:hard';d.dispatchEvent(new Event('change'));document.getElementById('btn-newgame').click();const U=window.EpirusUI;for(const q of U.B.state.p)q.hp=99;U.refresh();window.__smokeNBefore=U.B.state.round;})()`);
    await waitFor(`[...document.querySelectorAll('.skillbtn')].some(b=>b.querySelector('.nm')?.textContent==='ジ'&&!b.disabled)`, n + '人局技能就绪', 15000);
    const seatInfo = await evalJS(`(()=>{const U=window.EpirusUI,i=U.aiInfo();return {seats:U.B.state.p.length,poolSeats:(i&&i.poolDraw&&i.poolDraw.seats)?i.poolDraw.seats.length:null,src:i&&i.source};})()`);
    check(n + ' 人桌建局席位 = ' + n, seatInfo.seats === n, JSON.stringify(seatInfo));
    check(n + ' 人桌池供 ' + (n - 1) + ' 席', seatInfo.poolSeats === n - 1, JSON.stringify(seatInfo));
    for (let i = 0; i < 2; i++) {
      await evalJS(`(()=>{const b=[...document.querySelectorAll('.skillbtn')].find(x=>x.querySelector('.nm')?.textContent==='ジ'&&!x.disabled);if(!b)return false;b.click();return true;})()`);
      await sleep(500);
    }
    await waitFor(`window.EpirusUI.B.state.round > window.__smokeNBefore`, n + '人局回合推进', 8000);
    check(n + ' 人局能真实推进回合', await evalJS(`window.EpirusUI.B.state.round > window.__smokeNBefore && !window.EpirusUI.B.state.over`));
  }

  const undoMem = await evalJS(`(()=>{const U=window.EpirusUI,B=U.B,Bots=window.EpirusBots,S=window.EpirusState,R=window.EpirusRules,Play=window.EpirusPlay;Bots.resetBotMem();B.locked=false;B.state.over=false;B.undoUsed=false;B.roundStartSnapshot=S.cloneState(B.state);B.roundStartRngState=B.state.rng.next.getState();B.roundStartBotMem=Bots.snapshotBotMem();B.transcript=[{round:B.state.round,line:'fixture',human:'',ai:'',lines:[],parts:[],events:[]}];const rng0=B.state.rng.next.getState();const a=Bots.pickBalanced(B.state,1,Play.legalActions(B.state,1));B.state.rng.next.setState(rng0);B.state.p[0].lastSkill=R.SK.GUARD;if(B.state.events)B.state.events.push({type:'action',pid:0,key:R.SK.GUARD,outcome:'ok'});const changed=Bots.pickBalanced(B.state,1,Play.legalActions(B.state,1));document.getElementById('btn-undo').click();const b=Bots.pickBalanced(B.state,1,Play.legalActions(B.state,1));return {a:a.key,changed:changed.key,b:b.key,same:a.key===b.key&&a.target===b.target,noGlobal:JSON.stringify(Bots.snapshotBotMem())==='{}'};})()`);
  check('悔棋恢复脚本AI跨回合记忆（公开行动史随快照还原）', undoMem && undoMem.same === true && undoMem.noGlobal === true, JSON.stringify(undoMem));

  const undoHistory = await evalJS(`(()=>{const U=window.EpirusUI,B=U.B,Bots=window.EpirusBots,S=window.EpirusState;B.locked=false;B.state.over=false;B.undoUsed=false;B.roundStartSnapshot=S.cloneState(B.state);B.roundStartSnapshot.round=1;B.roundStartRngState=B.state.rng.next.getState();B.roundStartBotMem=Bots.snapshotBotMem();B.roundStartOppMid=[];B.oppMid=['第 3 回合起改 简单 · 陪练'];B.transcript=[{round:1,line:'fixture',human:'',ai:'',lines:[],parts:[],events:[]}];document.getElementById('btn-undo').click();return {round:B.state.round,mid:B.oppMid,record:U.battleText()};})()`);
  check('悔棋保留其后配置变更并把记录重定位到重玩回合',
    undoHistory && JSON.stringify(undoHistory.mid) === JSON.stringify(['第 2 回合起改 简单 · 陪练']) &&
      undoHistory.record.indexOf('第 2 回合起改 简单 · 陪练') >= 0,
    JSON.stringify(undoHistory));

  const queuedDiff = await evalJS(`(()=>{const U=window.EpirusUI,b=[...document.querySelectorAll('.skillbtn')].find(x=>x.querySelector('.nm')?.textContent==='ジ'&&!x.disabled);if(!b)return null;b.click();const s=document.getElementById('sel-diff');s.value='lv:sparring';s.dispatchEvent(new Event('change'));return {before:U.B.diff,pending:U.B.pendingDiff,select:s.value,resolving:U.B.resolvePending};})()`);
  check('结算中切档排队且不污染当前回合', queuedDiff && queuedDiff.before === 'lv:hard' && queuedDiff.pending === 'lv:sparring' && queuedDiff.select === 'lv:hard' && queuedDiff.resolving === true);
  await waitFor(`window.EpirusUI.B.pendingDiff === null && !window.EpirusUI.B.resolvePending`, '排队难度切换落地', 15000);
  check('结算后自动应用排队难度', await evalJS(`window.EpirusUI.B.diff === 'lv:sparring'`));

  /* --- v1.6.6 难度阶梯（用户指令 2「重新研究脚本难度…冠军作为底层但探索概率很高」）：
   * 验证下拉选项与页面状态联动（静态契约由 D227 负责）。
   * 三件事只有真浏览器能证：① 每个档 id 都能选中且 `B.diff` 跟着变；② 换档时 `aiInfo()` 报的
   *   champ/style/兜底 身份与表一致（"档是假的"= 选了它却走了别的路）；
   *   ③ **人数=2 与人数=5 的档位列表一模一样**，2 人与多人共用同一难度阶梯。
   *   而 `aiInfo()` 报的**包**必须一个 2P 一个 3P（§E286 的换包裁定要能在页面上看见）。 */
  const lad = await evalJS(`(function(){
    const U = window.EpirusUI, Bots = window.EpirusBots;
    if (!U || !Bots || !Bots.DIFF_TIERS) return { fatal: 'missing EpirusUI / EpirusBots.DIFF_TIERS' };
    const sel = document.getElementById('sel-diff'), pl = document.getElementById('sel-players');
    const ng = document.getElementById('btn-newgame');
    if (!sel || !pl || !ng) return { fatal: 'missing #sel-diff / #sel-players / #btn-newgame' };
    const tiers = Bots.DIFF_TIERS.map(function (t) { return { id: t.id, kind: t.kind }; });
    const rows = [];
    for (const t of tiers) {
      sel.value = t.id; sel.dispatchEvent(new Event('change'));
      ng.click();
      const info = U.aiInfo();
      rows.push({ id: t.id, kind: t.kind, picked: U.B.diff, tierId: (U.tierOf(U.B.diff) || {}).id || null,
        src2: String(info.source).slice(0, 2), champ: !!info.champ, fallback: !!info.fallback, tier: info.tier || null });
    }
    const optsAt = function (n) {
      sel.value = Bots.DIFF_DEFAULT; sel.dispatchEvent(new Event('change'));   // 必须先回到冠军档：风格档的 aiInfo 不报包（它不吃包）
      pl.value = String(n); pl.dispatchEvent(new Event('change')); ng.click();
      return { list: Array.prototype.map.call(sel.options, function (o) { return o.value; }),
        pack2: String(U.aiInfo().source).slice(0, 2), tier: U.B.diff };
    };
    const at2 = optsAt(2), at5 = optsAt(5);
    const claimed = (Bots.STYLES || []).filter(function (s) {
      return (Bots.DIFF_TIERS || []).some(function (t) { return t.kind === 'style' && t.style === s.id; });
    }).length;
    return { fatal: null, rows: rows, at2: at2, at5: at5, tierIds: tiers.map(function (t) { return t.id; }),
      def: Bots.DIFF_DEFAULT, styleN: (Bots.STYLES || []).length, claimed: claimed };
  })()`);
  if (lad.fatal) {
    check('难度阶梯扫描可跑', false);
    console.log('  ladder fatal =', lad.fatal);
  } else {
    check('每个难度档都点得动，且 B.diff / tierOf 跟着变成那一档',
      lad.rows.every(r => r.picked === r.id && r.tierId === r.id));
    check('冠军档与风格档各自报出正确身份，并保持池装配',
      lad.rows.every(r => r.fallback === false && r.champ === (r.kind === 'champ') && r.tier === r.id));
    check('档位列表不随人数被裁短（2 人 = 5 人，这就是"2 人并进同一条阶梯"的行为定义）',
      JSON.stringify(lad.at2.list) === JSON.stringify(lad.at5.list));
    check('表里每一档都在下拉里（少一档 = 页面把表裁了）',
      lad.tierIds.every(id => lad.at5.list.indexOf(id) >= 0));
    check('默认档在册且是 lv:regular（改默认档 = 改所有老用户的手感，属产品裁定）',
      lad.def === 'lv:regular' && lad.at5.list.indexOf(lad.def) >= 0);
    /* 2P 与多人桌共用统一池；验证两格都由池供给，并保持本机包与单包回退关闭。 */
    check('统一池：2 人与多人两格同走池供给，本机包与单包回退关闭',
      lad.at2.pack2.indexOf('池') === 0 && lad.at5.pack2.indexOf('池') === 0);
    /* 形状契约从「每只风格在下拉里占一席」改成「三条难度档 + 恰好一条玩法档」（用户 12-07 夜令：
       「6 个风格脚本，数量偏多……缩减成一个脚本混桌」）。牙留在原位，四格各自独立会红：
       ① 值重复 ② 少一档难度 ③ 单列的风格条目数 ≠ 1 ④ 那一条不是混桌。
       （旧写法 `list.length === tierIds + styleN − claimed` 的等价物现在由 ③④ 承担；
        `styleN` 仍进载荷，用来证明"引擎里那八只没被删"，只是不再逐条摆给玩家选。） */
    check('下拉 = 三条难度档 + 恰好一条「玩法 · 脚本混桌」，且没有别的风格被单列成选项',
      new Set(lad.at5.list).size === lad.at5.list.length &&
      lad.tierIds.every(id => lad.at5.list.indexOf(id) >= 0) &&
      lad.at5.list.filter(v => String(v).indexOf('st:') === 0).length === 1 &&
      lad.at5.list.filter(v => String(v).indexOf('st:') === 0)[0] === 'st:mixtable' &&
      lad.styleN >= 6);
    console.log('  ladder rows =', JSON.stringify(lad.rows.map(r => r.id + ':' + (r.champ ? 'champ' : 'style') + ':' + r.src2)));
    console.log('  ladder 2人 =', JSON.stringify(lad.at2), ' 5人 =', JSON.stringify(lad.at5));
    await shot(join(tmpdir(), 'screenshot-ladder.png'));
  }

  const saveFailure = await evalJS(`(()=>{const C=window.EpirusChampion,P=window.EpirusPolicy,orig=Storage.prototype.setItem;let result;try{Storage.prototype.setItem=function(){throw new Error('quota');};result=C.store.save(P.unpack(window.EPIRUS_CHAMPION));}finally{Storage.prototype.setItem=orig;}return result===false;})()`);
  check('本地冠军保存失败会返回失败而不是假成功', saveFailure === true);

  const staleConnections = await evalJS(`(async()=>{const origFetch=window.fetch,resolvers=[];let postCount=0;document.getElementById('tr-token').value='smoke-token';window.fetch=function(url,opts){if(opts&&opts.method==='POST')postCount++;return new Promise(function(resolve){resolvers.push(resolve);});};try{const btn=document.getElementById('btn-train');btn.click();btn.click();resolvers[1]({ok:true});await new Promise(r=>setTimeout(r,0));await new Promise(r=>setTimeout(r,0));resolvers[0]({ok:true});await new Promise(r=>setTimeout(r,0));await new Promise(r=>setTimeout(r,0));document.getElementById('btn-stop').click();return postCount;}finally{window.fetch=origFetch;}})()`);
  check('旧训练探测晚到不会重连并覆盖新会话', staleConnections === 1);

  const guardBadge = await evalJS(`(()=>{const U=window.EpirusUI,p=U.B.state.p[0],oldNext=p.guardNext,oldRound=U.B.roundStarted;try{p.guardNext=true;U.B.roundStarted=false;U.refresh();return document.getElementById('side-0').textContent.includes('无极变速');}finally{p.guardNext=oldNext;U.B.roundStarted=oldRound;U.refresh();}})()`);
  check('下一回合无极变速徽章读取 guardNext', guardBadge === true);

  const sessionPriority = await evalJS(`(async()=>{const U=window.EpirusUI,P=window.EpirusPolicy,origFetch=window.fetch,origSet=Storage.prototype.setItem;const members=window.EPIRUS_CHAMPION_POOL.members,oldPack=members[0].pack,fresh=window.EPIRUS_CHAMPION_3P;let calls=0;try{localStorage.setItem('epirus.champion3p',JSON.stringify(oldPack));document.getElementById('tr-token').value='smoke-token';window.fetch=function(url,opts){calls++;if(calls===1)return Promise.resolve({ok:true});const payload='data: '+JSON.stringify({type:'done',secs:0,champ:fresh,out:'scratch/arms/ui-train-latest.bak'})+'\\n\\n';return Promise.resolve(new Response(payload,{status:200}));};Storage.prototype.setItem=function(k,v){if(k==='epirus.champion3p')throw new Error('quota');return origSet.call(this,k,v);};document.getElementById('btn-train').click();for(let i=0;i<30;i++)await new Promise(r=>setTimeout(r,10));const expected=P.loadGame(fresh),actual=U.champForCount(5).params;return JSON.stringify(actual)===JSON.stringify(expected);}finally{window.fetch=origFetch;Storage.prototype.setItem=origSet;try{localStorage.removeItem('epirus.champion3p');}catch(e){}}})()`);
  check('session 新多人包在本地持久化失败时仍优先于旧包', sessionPriority === true);

  /* 2026-12-13 审计回归：梦魇+0.5 血曾把 30 张卡全置灰、round 永不开始（ui.js buildSkillGrid 预演死亡）。
   * 这里直接复现该状态：至少一张卡可点，且点下去回合能推进（随后进入自动观战/终局）。 */
  const nightmareDeadlock = await evalJS(`(async()=>{
    const U=window.EpirusUI;
    document.getElementById('sel-diff').value='lv:regular';
    document.getElementById('sel-players').value='2';
    document.getElementById('sel-hp').value='3';
    document.getElementById('btn-newgame').click();
    for(let i=0;i<100 && (U.B.packsReady===false || !U.B.state);i++) await new Promise(r=>setTimeout(r,50));
    const st=U.B.state; st.p[0].hp=0.5; st.p[0].nightmare=true; U.B.roundStarted=false; U.refresh();
    const enabled=[].slice.call(document.querySelectorAll('.skillbtn')).filter(b=>!b.disabled).length;
    const before=st.round;
    const btn=document.querySelector('.skillbtn[data-key="ji"]');
    if(btn && !btn.disabled) btn.click();
    for(let i=0;i<150 && (U.B.locked || st.round===before);i++) await new Promise(r=>setTimeout(r,50));
    return {enabled, advanced: st.round>before || !!st.over};
  })()`);
  check('梦魇+0.5 血不再卡死（技能可点、回合能推进）', nightmareDeadlock.enabled > 0 && nightmareDeadlock.advanced);

  /* 2026-12-13 审计回归：悔一步曾抹掉开局首行、并在 transcript 空时删掉 lastBattle。
   * 用哨兵值证明「开新局前的存档」被还原，而不是被 removeItem。 */
  const undoKeeps = await evalJS(`(async()=>{
    const U=window.EpirusUI, KEY='epirus.lastBattle', old=localStorage.getItem(KEY);
    try{
      localStorage.setItem(KEY,'SENTINEL-UNDO');
      document.getElementById('sel-diff').value='lv:regular';
      document.getElementById('sel-players').value='2';
      document.getElementById('sel-hp').value='3';
      document.getElementById('btn-newgame').click();
      for(let i=0;i<100 && (U.B.packsReady===false || !U.B.state);i++) await new Promise(r=>setTimeout(r,50));
      U.B.state.p[0].hp=9; U.refresh();
      const jb=document.querySelector('.skillbtn[data-key="ji"]');
      if(jb) jb.click();
      for(let i=0;i<150 && (U.B.locked || U.B.transcript.length===0);i++) await new Promise(r=>setTimeout(r,50));
      document.getElementById('btn-undo').click();
      await new Promise(r=>setTimeout(r,80));
      const first=document.getElementById('logbox').firstElementChild;
      return {header: !!first && first.textContent.indexOf('新对局')===0, last: localStorage.getItem(KEY)};
    } finally {
      try { if(old===null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, old); } catch(e) {}
    }
  })()`);
  check('悔一步保留开局首行，并还原开新局前的对局存档', undoKeeps.header && undoKeeps.last === 'SENTINEL-UNDO');
  /* 2026-12-13：种子输入是新产品能力（导出/复盘一直印种子，此前没有入口交回 newGame）。 */
  const seedRepro = await evalJS(`(async()=>{
    const U=window.EpirusUI, el=document.getElementById('inp-seed');
    const start=async function(seed){
      el.value=seed;
      document.getElementById('btn-newgame').click();
      for(let i=0;i<120 && (U.B.packsReady===false || !U.B.state);i++) await new Promise(r=>setTimeout(r,50));
      return { seed: U.B.matchSeed, salt: U.B.state.slotSalt };
    };
    try { return {a:await start('12345'), b:await start('12345'), c:await start(''), zero:await start('0')}; }
    finally { el.value=''; }
  })()`);
  check('种子输入：同种子同 matchSeed，留空回随机', seedRepro.a.seed===12345 && seedRepro.b.seed===12345 && seedRepro.c.seed!==12345);
  check('种子 0 仍登记 matchSeed=0，但页面 slotSalt 不得落进 0（旧口径固定打 0 号座）', seedRepro.zero.seed===0 && seedRepro.zero.salt!==0 && (seedRepro.zero.salt>>>0)!==0);
  /* 2026-12-13：2P 每手两次 store.load —— 同原文必须命中缓存，save/clear 必须让缓存失效。 */
  const champCache = await evalJS(`(()=>{
    const C=window.EpirusChampion;
    const a=C.store.load();
    if(!a) return {skip:true};
    const b=C.store.load();
    const same=a===b;
    C.store.save(a);
    const c=C.store.load();
    C.store.clear();
    const d=C.store.load();
    return {skip:false, same, afterSave:!!c, afterClear:!!d};
  })()`);
  check('冠军 store.load 命中缓存，且 save/clear 后失效', champCache.skip || (champCache.same && champCache.afterSave && champCache.afterClear));
  console.log('\nJS errors:', errors.length ? errors : '(none)');
  console.log('SUMMARY:', checks.every(c => c[1]) && errors.length === 0 ? 'SMOKE OK' : 'SMOKE FAILED');
  process.exitCode = checks.every(c => c[1]) && errors.length === 0 ? 0 : 1;
}

main().catch(e => { console.error('SMOKE ERROR:', e); process.exitCode = 2; })
  .finally(async () => {
    /* 成功路径也必须清掉看门狗并关掉 CDP 连接 —— 否则事件循环不空、脚本不退出，
     * 看门狗到点强制 process.exit(3)，于是"SMOKE OK"却返回失败码（会让交付门禁误判）。 */
    clearTimeout(__watchdog);
    try { if (cdp && cdp.ws) cdp.ws.close(); } catch (e) { /* ignore */ }
    if (HTTP_SRV) {
      try { HTTP_SRV.closeAllConnections && HTTP_SRV.closeAllConnections(); } catch (e) { /* ignore */ }
      await Promise.race([new Promise(function (resolve) { HTTP_SRV.close(function () { resolve(); }); }), sleep(500)]);
    }
    try { proc.kill(); } catch (e) { /* ignore */ }
    await Promise.race([
      new Promise(res => proc.once('exit', res)),
      sleep(3000)
    ]);
    for (let i = 0; i < 5; i++) {
      try { rmSync(udd, { recursive: true, force: true }); break; }
      catch (e) { await sleep(400); }
    }
  });
