#!/usr/bin/env node
/* train-server.mjs —— 2.0 (obs6) 页面训练场本地 HTTP/SSE 服务
 *
 * 用法：node training/server/train-server.mjs [port=8787]
 *       node training/server/train-server.mjs --port=8787
 * 仅使用 Node 内置模块；通过 training/train.mjs 调度 ppo / pg / supfit 2.0 训练。
 */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL, URL } from 'node:url';
import { readPack2 } from '../proto2/arch2.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');

const argv = process.argv.slice(2);
const portFlag = argv.find((a) => a.startsWith('--port='));
const tokenFlag = argv.find((a) => a.startsWith('--token='));
const posPort = argv.find((a) => /^\d+$/.test(a));
const PORT = Math.max(1024, Math.min(65535, Number(portFlag ? portFlag.slice(7) : (posPort || 8787)) || 8787));
const TOKEN = tokenFlag ? tokenFlag.slice(8) : randomBytes(24).toString('hex');
if (!TOKEN) throw new Error('--token 不能为空');

const DEFAULT_UP = 'docs/artifacts/CN-CS8-GS3.bak';
const LATEST_OUT_REL = 'scratch/arms/ui-train-latest.bak';

let activeChild = null;
let stopPromise = null;
let lastOut = '';

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (origin === 'null') return true;   // 本地双击 file:// 打开页面；仍必须带 token
  return /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin);
}

function tokenOk(got) {
  const a = Buffer.from(String(got || ''));
  const b = Buffer.from(TOKEN);
  return a.length === b.length && timingSafeEqual(a, b);
}

function requestError(req, u, needToken) {
  const host = String((req.headers && req.headers.host) || '').toLowerCase();
  if (host !== '127.0.0.1:' + PORT && host !== 'localhost:' + PORT) return { code: 403, msg: 'Host 不允许' };
  const origin = String((req.headers && req.headers.origin) || '');
  if (!isAllowedOrigin(origin)) return { code: 403, msg: 'Origin 不允许' };
  if (needToken) {
    const got = (req.headers && req.headers['x-epirus-token']) || (u && u.searchParams.get('token')) || '';
    if (!tokenOk(got)) return { code: 401, msg: '训练令牌无效' };
  }
  return null;
}

function setCors(req, res, allowNull) {
  const origin = req && req.headers ? String(req.headers.origin || '') : '';
  if (origin && isAllowedOrigin(origin) && (allowNull || origin !== 'null')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Epirus-Token');
}

function sendJson(req, res, code, obj) {
  setCors(req, res, true);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

function numParam(q, key, fallback) {
  const raw = q.get(key);
  if (raw == null || String(raw).trim() === '') return fallback;
  const v = Number(raw);
  return Number.isFinite(v) ? v : fallback;
}

function resolveInsideRoot(relOrPath) {
  const raw = String(relOrPath || '').trim() || DEFAULT_UP;
  const full = resolve(ROOT, raw);
  if (full !== ROOT && !full.startsWith(ROOT + sep)) return null;
  return full;
}

export function validateTeacher(raw) {
  const t = String(raw || '').trim();
  if (!t) return null;
  if (/^[A-Za-z0-9_-]+$/.test(t)) return t;
  const m = /^(pack|packNoCurse|packBeadSpend|packGrabFs):(.*)$/.exec(t);
  const path = m ? m[2] : t;
  if (!path) return null;
  const full = resolve(ROOT, path);
  if ((full !== ROOT && !full.startsWith(ROOT + sep)) || !existsSync(full)) return null;
  return t;
}

function extractAssignedJson(txt, varName) {
  let at = -1;
  for (let i = txt.indexOf(varName); i >= 0; i = txt.indexOf(varName, i + 1)) {
    if (/^\s*=/.test(txt.slice(i + varName.length, i + varName.length + 5))) { at = i; break; }
  }
  if (at < 0) return null;
  const ob = txt.indexOf('{', at);
  if (ob < 0) return null;
  let depth = 0, end = -1, inStr = false, esc = false;
  for (let i = ob; i < txt.length; i++) {
    const ch = txt[i];
    if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) { end = i; break; } }
  }
  return end >= 0 ? JSON.parse(txt.slice(ob, end + 1)) : null;
}

function extractPackFromBak(filePath) {
  if (!existsSync(filePath)) return null;
  const txt = readFileSync(filePath, 'utf8');
  const champion = readPack2(filePath);
  const meta = extractAssignedJson(txt, 'EPIRUS_CHAMPION_3P_META');
  return { champion, meta };
}

function killChildTree(child) {
  if (!child) return Promise.resolve(false);
  if (child.exitCode != null || child.signalCode != null) return Promise.resolve(true);
  return new Promise((resolveStop) => {
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      child.off('close', onClose);
      child.off('error', onError);
      resolveStop(ok);
    };
    const onClose = () => finish(true);
    const onError = () => finish(false);
    child.once('close', onClose);
    child.once('error', onError);
    const timer = setTimeout(() => {
      try { child.kill('SIGTERM'); } catch (e) { /* ignore */ }
      finish(false);
    }, 8000);
    try {
      if (process.platform === 'win32' && child.pid) {
        const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
        killer.once('error', () => { try { child.kill('SIGTERM'); } catch (e) { /* ignore */ } });
      } else if (child.pid) {
        try { process.kill(-child.pid, 'SIGTERM'); } catch (e) { child.kill('SIGTERM'); }
      } else {
        child.kill('SIGTERM');
      }
    } catch (e) {
      finish(false);
    }
  });
}

function killActive() {
  if (stopPromise) return stopPromise;
  if (!activeChild) return Promise.resolve(false);
  const c = activeChild;
  stopPromise = killChildTree(c).then((ok) => {
    if (activeChild === c) activeChild = null;
    stopPromise = null;
    return ok;
  });
  return stopPromise;
}

export function parseStepLine(mode, line, stepsPerRound, totalAll) {
  if (mode === 'pg' || mode === 'ppo') {
    const m = /局\s+(\d+)\s+‖\s+步\s+(\d+)\s+‖(?:\s+cond=\d+\/\d+\s+‖)?\s+平?均净分\s+([-\d.]+)/.exec(line);
    if (m) {
      return {
        step: Number(m[1]),
        upd: Number(m[2]),
        total: totalAll,
        best: Number(m[3]),
      };
    }
  } else {
    const m = /步\s+(\d+)(?:（轮\s+(\d+)）)?\s+‖\s+训练加权似然\s+([-\d.]+)(?:.*?top-1\s+([\d.]+)%)?/.exec(line);
    if (m) {
      const localStep = Number(m[1]);
      const round = m[2] != null ? Number(m[2]) : 0;
      const agree = m[4] != null ? Number(m[4]) / 100 : null;
      return {
        step: round * stepsPerRound + localStep,
        localStep,
        round,
        total: totalAll,
        best: agree != null ? agree : Number(m[3]),
        ll: Number(m[3]),
        agree,
      };
    }
  }
  return null;
}

async function handleTrain(req, res, q) {
  const sseError = (msg) => {
    setCors(req, res);
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write('data: ' + JSON.stringify({ type: 'error', msg }) + '\n\n');
    res.end();
  };

  const modeRaw = String(q.get('mode') || 'ppo').trim();
  const mode = modeRaw === 'ppo' ? 'ppo' : (modeRaw === 'supfit' || modeRaw === 'distill') ? 'supfit' : 'pg';
  const upRaw = String(q.get('up') || q.get('upstream') || DEFAULT_UP).trim();
  const upAbs = resolveInsideRoot(upRaw);
  if (!upAbs || !existsSync(upAbs) || !statSync(upAbs).isFile()) {
    sseError('起点包不存在或路径越界：' + upRaw);
    return;
  }

  const outAbs = resolve(ROOT, LATEST_OUT_REL);
  mkdirSync(dirname(outAbs), { recursive: true });

  const seed = numParam(q, 'seed', mode === 'supfit' ? 20261031 : 7);
  const cmdArgs = ['training/train.mjs', '--mode=' + mode, '--out=' + LATEST_OUT_REL, '--tag=ui-server', '--seed=' + seed];
  let stepsPerRound = 0;
  let total = 0;

  if (mode === 'pg') {
    const games = Math.max(1000, numParam(q, 'games', numParam(q, 'gens', 2000)));
    const batch = Math.max(8, numParam(q, 'batch', 48));
    const lr = numParam(q, 'lr', 0.0003);
    const shapeKey = String(q.get('shapeKey') || '').trim();
    const klW = numParam(q, 'klW', 0);
    const klTilt = String(q.get('klTilt') || '').trim();
    total = games;
    cmdArgs.push('--up=' + upRaw, '--games=' + games, '--batch=' + batch, '--lr=' + lr);
    if (shapeKey) cmdArgs.push('--shapeKey=' + shapeKey);
    if (Number.isFinite(klW) && klW > 0) cmdArgs.push('--klW=' + klW);
    if (klTilt) cmdArgs.push('--klTilt=' + klTilt);
  } else if (mode === 'ppo') {
    const games = Math.max(48, numParam(q, 'games', numParam(q, 'gens', 1000)));
    const batch = Math.max(8, numParam(q, 'batch', 96));
    const lr = numParam(q, 'lr', 0.00008);
    const workers = Math.max(1, Math.min(8, Math.floor(numParam(q, 'workers', 4))));
    const payoffW = numParam(q, 'payoffW', 0.14);
    const shapeKey = String(q.get('shapeKey') || '').trim();
    const ecoMix = numParam(q, 'ecoMix', 0);
    const unlock = String(q.get('unlock') || '').trim();
    const unlockProb = numParam(q, 'unlockProb', 0);
    const privCritic = numParam(q, 'privCritic', 1);
    const criticHid = Math.max(16, Math.floor(numParam(q, 'criticHid', 128)));
    const gamma = numParam(q, 'gamma', 0.985);
    const isFix = numParam(q, 'isFix', 1);
    const anchorKlW = numParam(q, 'anchorKlW', 0.065);
    total = games;
    cmdArgs.push('--up=' + upRaw, '--games=' + games, '--batch=' + batch, '--lr=' + lr, '--workers=' + workers, '--payoffW=' + payoffW);
    cmdArgs.push('--criticHid=' + criticHid, '--gamma=' + gamma);
    if (Number.isFinite(privCritic) && privCritic > 0) cmdArgs.push('--privCritic=1');
    if (Number.isFinite(isFix) && isFix > 0) cmdArgs.push('--isFix=1');
    if (Number.isFinite(anchorKlW) && anchorKlW > 0) cmdArgs.push('--anchorKlW=' + anchorKlW);
    if (shapeKey) cmdArgs.push('--shapeKey=' + shapeKey);
    if (Number.isFinite(ecoMix) && ecoMix > 0) cmdArgs.push('--ecoMix=' + ecoMix);
    if (unlock && Number.isFinite(unlockProb) && unlockProb > 0) cmdArgs.push('--unlock=' + unlock, '--unlockProb=' + unlockProb);
  } else {
    const steps = Math.max(10, numParam(q, 'steps', numParam(q, 'gens', 60)));
    const groups = Math.max(60, numParam(q, 'groups', numParam(q, 'batch', 600)));
    const lr = numParam(q, 'lr', 0.0004);
    const teacherRaw = String(q.get('teacher') || 'toolkit').trim() || 'toolkit';
    const teacher = validateTeacher(teacherRaw);
    if (!teacher) {
      sseError('teacher 不合法或文件不存在/路径越界：' + teacherRaw);
      return;
    }
    const teacher2Raw = String(q.get('teacher2') || '').trim();
    let teacher2 = '';
    if (teacher2Raw) {
      teacher2 = validateTeacher(teacher2Raw);
      if (!teacher2) {
        sseError('teacher2 不合法或文件不存在/路径越界：' + teacher2Raw);
        return;
      }
    }
    const teacher2frac = numParam(q, 'teacher2frac', 0.5);
    const winOnly = numParam(q, 'winOnly', 0);
    const obj = String(q.get('objective') || 'cand').trim() || 'cand';
    const dagger = Math.max(0, Math.min(6, numParam(q, 'dagger', 1)));
    stepsPerRound = steps;
    total = steps * (dagger + 1);
    cmdArgs.push(
      '--upstream=' + upRaw,
      '--steps=' + steps,
      '--groups=' + groups,
      '--lr=' + lr,
      '--teacher=' + teacher,
      '--objective=' + obj,
      '--dagger=' + dagger,
      '--shapeBal=1'
    );
    if (teacher2) cmdArgs.push('--teacher2=' + teacher2, '--teacher2frac=' + teacher2frac);
    if (winOnly === 1 || winOnly === 2) cmdArgs.push('--winOnly=' + winOnly);
  }

  await killActive();

  setCors(req, res, true);
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });

  const t0 = Date.now();
  const child = spawn(process.execPath, cmdArgs, {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
  });
  activeChild = child;

  const sendEv = (payload) => {
    if (!res.writableEnded) res.write('data: ' + JSON.stringify(payload) + '\n\n');
  };

  sendEv({ type: 'start', mode, up: upRaw, total, out: LATEST_OUT_REL, cmd: 'node ' + cmdArgs.join(' ') });

  let outBuf = '';
  let errLineBuf = '';
  let errBuf = '';
  const flushLines = (chunk, isErr) => {
    const s = String(chunk);
    if (isErr) {
      errBuf = (errBuf + s).slice(-2000);
      errLineBuf += s;
      const parts = errLineBuf.split(/\r?\n/);
      errLineBuf = parts.pop() || '';
      for (const rawLine of parts) {
        const line = rawLine.trim();
        if (line && /^#|终|产物|判：|⚠|⛔|⚑/.test(line)) sendEv({ type: 'log', mode, line });
      }
      return;
    }
    outBuf += s;
    const parts = outBuf.split(/\r?\n/);
    outBuf = parts.pop() || '';
    for (const rawLine of parts) {
      const line = rawLine.trim();
      if (!line) continue;
      const parsed = parseStepLine(mode, line, stepsPerRound, total);
      if (parsed) {
        sendEv(Object.assign({ type: 'step', mode, line }, parsed));
      } else if (/^#|终|产物|判：|⚠|⛔|⚑/.test(line)) {
        sendEv({ type: 'log', mode, line });
      }
    }
  };

  child.stdout.on('data', (c) => flushLines(c, false));
  child.stderr.on('data', (c) => flushLines(c, true));

  let closed = false;
  res.on('close', () => {
    if (res.writableEnded) return;
    closed = true;
    if (activeChild === child) {
      activeChild = null;
      killChildTree(child);
    }
  });

  child.on('error', (err) => {
    if (activeChild === child) activeChild = null;
    if (!closed) {
      sendEv({ type: 'error', msg: '训练进程启动失败：' + err.message });
      res.end();
    }
  });

  child.on('close', (code) => {
    if (outBuf.trim()) flushLines('\n', false);
    if (errLineBuf.trim()) flushLines('\n', true);
    if (activeChild === child) activeChild = null;
    if (closed) return;
    const secs = Number(((Date.now() - t0) / 1000).toFixed(1));
    if (code !== 0) {
      sendEv({ type: 'error', msg: '训练退出码 ' + code + (errBuf ? '：' + errBuf.trim().split(/\r?\n/).slice(-3).join(' | ') : '') });
      res.end();
      return;
    }
    try {
      const ext = extractPackFromBak(outAbs);
      if (!ext || !ext.champion) {
        sendEv({ type: 'error', msg: '训练已结束但未读取到 2.0 包外壳：' + LATEST_OUT_REL });
      } else {
        lastOut = LATEST_OUT_REL;
        sendEv({ type: 'done', mode, secs, champ: ext.champion, meta: ext.meta, out: LATEST_OUT_REL });
      }
    } catch (e) {
      sendEv({ type: 'error', msg: '解析输出包失败：' + e.message });
    }
    res.end();
  });
}

const STATIC_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.tsv': 'text/tab-separated-values; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function resolveAppAsset(pathname) {
  let rel = '';
  if (pathname === '/app/' || pathname === '/app/index.html') rel = 'index.html';
  else if (pathname === '/app/champion-map' || pathname === '/app/champion-map/') rel = 'champion-map/index.html';
  else if (pathname.startsWith('/app/')) rel = pathname.slice(5);
  else return null;
  if (!rel || rel.includes('\\') || rel.includes('\0')) return null;
  if (rel !== 'index.html' && !/^(css|js|champion-map)\//.test(rel)) return null;
  if (rel === 'champion-map/archive' || rel.startsWith('champion-map/archive/')) return null;
  const full = resolve(ROOT, rel);
  if (full !== ROOT && !full.startsWith(ROOT + sep)) return null;
  if (!existsSync(full) || !statSync(full).isFile()) return null;
  return full;
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url || '/', 'http://127.0.0.1:' + PORT);
  const boundaryError = requestError(req, u, false);
  if (boundaryError) {
    sendJson(req, res, boundaryError.code, { ok: false, msg: boundaryError.msg });
    return;
  }
  if (req.method === 'OPTIONS') {
    setCors(req, res, true);
    res.writeHead(204);
    res.end();
    return;
  }
  /* 静态 UI 子资源只放行白名单目录（排除 champion-map/archive），无需每个 <script>/<link> 带 token；
   * 入口 HTML（/app /app/ /app/index.html）及全部训练 API 仍强制校验 token。 */
  const isAppEntry = u.pathname === '/app' || u.pathname === '/app/' || u.pathname === '/app/index.html';
  if (!isAppEntry && u.pathname.startsWith('/app/')) {
    if (req.method !== 'GET') { sendJson(req, res, 405, { ok: false, msg: 'Method Not Allowed' }); return; }
    const assetPath = resolveAppAsset(u.pathname);
    if (!assetPath) { sendJson(req, res, 404, { ok: false, msg: 'unknown endpoint: ' + u.pathname }); return; }
    const mime = STATIC_MIME[extname(assetPath).toLowerCase()] || 'application/octet-stream';
    setCors(req, res);
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' });
    res.end(readFileSync(assetPath));
    return;
  }
  const authError = requestError(req, u, true);
  if (authError) {
    sendJson(req, res, authError.code, { ok: false, msg: authError.msg });
    return;
  }
  if (u.pathname === '/app') {
    if (req.method !== 'GET') { sendJson(req, res, 405, { ok: false, msg: 'Method Not Allowed' }); return; }
    const qs = u.searchParams.get('token') ? u.search : ('?token=' + encodeURIComponent(TOKEN));
    res.writeHead(302, { Location: '/app/' + qs, 'Cache-Control': 'no-store' });
    res.end();
    return;
  }
  if (u.pathname === '/app/' || u.pathname === '/app/index.html') {
    if (req.method !== 'GET') { sendJson(req, res, 405, { ok: false, msg: 'Method Not Allowed' }); return; }
    const htmlPath = resolveAppAsset(u.pathname);
    if (!htmlPath) { sendJson(req, res, 404, { ok: false, msg: 'index.html missing' }); return; }
    res.writeHead(200, { 'Content-Type': STATIC_MIME['.html'], 'Cache-Control': 'no-store' });
    res.end(readFileSync(htmlPath));
    return;
  }
  if (u.pathname === '/' || u.pathname === '/status') {
    if (req.method !== 'GET') { sendJson(req, res, 405, { ok: false, msg: 'Method Not Allowed' }); return; }
    if (u.pathname === '/' && !req.headers['x-epirus-token'] && /text\/html/i.test(String(req.headers.accept || ''))) {
      const tok = String(u.searchParams.get('token') || TOKEN);
      res.writeHead(302, { Location: '/app/?token=' + encodeURIComponent(tok), 'Cache-Control': 'no-store' });
      res.end();
      return;
    }
    sendJson(req, res, 200, { ok: true, engine: '2.0-obs6', active: !!activeChild, lastOut: lastOut || null });
    return;
  }
  if (u.pathname === '/reset') {
    if (req.method !== 'POST') {
      sendJson(req, res, 405, { ok: false, msg: 'Method Not Allowed: use POST /reset' });
      return;
    }
    const killed = await killActive();
    lastOut = '';
    sendJson(req, res, 200, { ok: true, stopped: killed });
    return;
  }
  if (u.pathname === '/champion') {
    if (req.method !== 'GET') { sendJson(req, res, 405, { ok: false, msg: 'Method Not Allowed' }); return; }
    const latestAbs = resolve(ROOT, LATEST_OUT_REL);
    const targetRel = existsSync(latestAbs) ? LATEST_OUT_REL : DEFAULT_UP;
    const targetAbs = resolve(ROOT, targetRel);
    try {
      const ext = extractPackFromBak(targetAbs);
      if (!ext) { sendJson(req, res, 404, { ok: false, msg: '未找到可用 2.0 冠军包' }); return; }
      sendJson(req, res, 200, { ok: true, champion: ext.champion, meta: ext.meta, path: targetRel });
    } catch (e) {
      sendJson(req, res, 500, { ok: false, msg: e.message });
    }
    return;
  }
  if (u.pathname === '/train') {
    if (req.method !== 'POST') {
      sendJson(req, res, 405, { ok: false, msg: 'Method Not Allowed: use POST /train' });
      return;
    }
    try {
      await handleTrain(req, res, u.searchParams);
    } catch (e) {
      if (!res.headersSent) sendJson(req, res, 500, { ok: false, msg: e.message });
      else res.end();
    }
    return;
  }
  sendJson(req, res, 404, { ok: false, msg: 'unknown endpoint: ' + u.pathname });
});

const IS_MAIN = (() => {
  if (!process.argv[1]) return false;
  const a = import.meta.url;
  const b = pathToFileURL(resolve(process.argv[1])).href;
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
})();
if (IS_MAIN) {
  server.listen(PORT, '127.0.0.1', () => {
    console.log('[train-server] 2.0 obs6 本地训练服务已监听 http://127.0.0.1:' + PORT);
    console.log('[train-server] 浏览器打开 http://127.0.0.1:' + PORT + '/app/?token=' + TOKEN + ' （API 探活: /?token=' + TOKEN + '）');
  });

  for (const sig of ['SIGINT', 'SIGTERM']) {
    process.on(sig, async () => {
      await killActive();
      server.close(() => process.exit(0));
    });
  }
}
