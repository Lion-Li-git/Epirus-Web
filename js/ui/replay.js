/* replay.js —— 逐回合交互式棋盘复盘器 + 本局战报统计 + 生涯战绩 */
(function (global) {
  'use strict';

  var STATS_KEY = 'epirus.stats';
  var autoTimer = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function round2(x) {
    return Math.round(x * 100) / 100;
  }

  function addShare(out, pid, field, val) {
    if (pid != null && out[pid]) out[pid][field] += val;
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function cloneThoughtCand(c) {
    if (!c) return null;
    return {
      key: c.key,
      target: c.target == null ? null : c.target,
      target2: c.target2 == null ? null : c.target2,
      bead: c.bead || null,
      prob: typeof c.prob === 'number' ? c.prob : 0
    };
  }

  function cloneThoughts(list) {
    if (!Array.isArray(list) || !list.length) return [];
    return list.map(function (th) {
      return {
        pid: th.pid,
        name: th.name || ('玩家' + ((th.pid || 0) + 1)),
        pack: th.pack || '',
        kind: th.kind || 'nn',
        mode: th.mode || 'greedy',
        picked: cloneThoughtCand(th.picked),
        greedy: cloneThoughtCand(th.greedy),
        top: Array.isArray(th.top) ? th.top.map(cloneThoughtCand).filter(Boolean) : [],
        ctx: th.ctx ? {
          ep: th.ctx.ep || 0,
          hp: th.ctx.hp || 0,
          hasBead: !!th.ctx.hasBead,
          tauntedBy: Array.isArray(th.ctx.tauntedBy) ? th.ctx.tauntedBy.slice() : []
        } : null
      };
    });
  }

  function thoughtSkillName(key, opts) {
    if (opts && typeof opts.skillName === 'function') return opts.skillName(key);
    var R = global.EpirusRules;
    return (R && R.byKey && R.byKey[key]) ? R.byKey[key].name : String(key || '');
  }

  function formatThoughtCand(c, pid, seatNames, revealHidden, opts) {
    if (!c || !c.key) return { id: '', label: '' };
    var isCharge = c.key === 'charge';
    var beadTag = (isCharge && revealHidden && c.bead) ? (c.bead === 'elec' ? '电' : (c.bead === 'boom' ? '爆' : '')) : '';
    var t1 = (c.target != null && c.target !== pid) ? c.target : null;
    var t2 = (c.target2 != null && c.target2 !== pid && c.target2 !== t1) ? c.target2 : null;
    var t1Nm = t1 != null ? ((seatNames && seatNames[t1]) || ('玩家' + (t1 + 1))) : '';
    var t2Nm = t2 != null ? ((seatNames && seatNames[t2]) || ('玩家' + (t2 + 1))) : '';
    var label = thoughtSkillName(c.key, opts) +
      (beadTag ? ('(' + beadTag + ')') : '') +
      (t1Nm ? ('→' + t1Nm) : '') +
      (t2Nm ? ('、' + t2Nm) : '');
    var id = c.key + '|' + (beadTag || '') + '|' + (t1 == null ? '' : t1) + '|' + (t2 == null ? '' : t2);
    return { id: id, label: label };
  }

  /* 规范化单席候选列表：未揭示隐藏信息时把蓄能(电/爆)合并为同一项并求和概率，杜绝珠种泄漏。 */
  function normalizeThoughtTop(th, opts) {
    opts = opts || {};
    var revealHidden = !!opts.revealHidden;
    var seatNames = opts.seatNames || [];
    var limit = opts.limit || 3;
    var pid = th ? th.pid : -1;
    var raw = (th && Array.isArray(th.top)) ? th.top : [];
    var byId = {};
    var merged = [];
    for (var i = 0; i < raw.length; i++) {
      var c = raw[i];
      if (!c || !c.key) continue;
      var fmt = formatThoughtCand(c, pid, seatNames, revealHidden, opts);
      if (!fmt.id) continue;
      if (byId[fmt.id]) {
        byId[fmt.id].prob += (c.prob || 0);
      } else {
        var entry = { id: fmt.id, label: fmt.label, prob: c.prob || 0 };
        byId[fmt.id] = entry;
        merged.push(entry);
      }
    }
    merged.sort(function (a, b) { return b.prob - a.prob; });
    var pickedFmt = formatThoughtCand(th && th.picked, pid, seatNames, revealHidden, opts);
    return {
      top: merged.slice(0, limit),
      pickedId: pickedFmt.id,
      pickedLabel: pickedFmt.label
    };
  }

  function pctText(p) {
    var x = Number(p) || 0;
    if (x <= 0) return '0%';
    var r = Math.round(x * 100);
    return r === 0 ? '<1%' : (r + '%');
  }

  function renderThoughtsHtml(thoughts, opts) {
    if (!Array.isArray(thoughts) || !thoughts.length) return '';
    opts = opts || {};
    var seatNames = opts.seatNames || [];
    var modeMap = {
      explore: ['exp', '🎲 探索', '难度随机探索覆盖了网络贪心首选'],
      sample: ['smp', '🎯 次选', 'softmax 温度抽样命中非首选候选'],
      bigt: ['bigt', '⚡ 大雷窗', '触发大雷演出窗口'],
      belief: ['exp', '🔎 搜索', '在线对手模型重放搜索'],
      prior: ['exp', '⚙ 先验', '部署先验改判'],
      script: ['scr', '📜 脚本', '固定套路脚本决策']
    };
    return thoughts.map(function (th) {
      var norm = normalizeThoughtTop(th, opts);
      var meta = [];
      if (th.pack) meta.push(th.pack);
      if (th.ctx && typeof th.ctx.ep === 'number') meta.push('ジ' + th.ctx.ep);
      var seatHead = '<span class="ai-th-seat">' + esc(th.name || ('玩家' + ((th.pid || 0) + 1))) +
        (meta.length ? (' <span class="ai-th-pack">(' + esc(meta.join(' · ')) + ')</span>') : '') + '</span>';
      var tags = '';
      if (th.ctx && Array.isArray(th.ctx.tauntedBy) && th.ctx.tauntedBy.length) {
        var tNms = th.ctx.tauntedBy.map(function (id) { return seatNames[id] || ('玩家' + (id + 1)); }).join('/');
        tags += '<span class="ai-tag taunt" title="本回合处于被挑衅状态，须攻击挑衅者否则扣1血">⚠ 被挑衅(' + esc(tNms) + ')</span>';
      }
      var mb = modeMap[th.mode];
      if (mb) tags += '<span class="ai-tag ' + mb[0] + '" title="' + esc(mb[2]) + '">' + mb[1] + '</span>';

      var body = '';
      if (th.kind === 'script' || !norm.top.length) {
        body = norm.pickedLabel ? ('<span class="ai-cand chosen">【' + esc(norm.pickedLabel) + '】</span>') : '<span class="ai-cand dim">—</span>';
      } else {
        var matched = false;
        body = norm.top.map(function (item) {
          var hit = !!(norm.pickedId && item.id === norm.pickedId);
          if (hit) matched = true;
          return '<span class="ai-cand' + (hit ? ' chosen' : '') + '">' + esc(item.label) + ' <b>' + pctText(item.prob) + '</b></span>';
        }).join('<span class="ai-sep">·</span>');
        if (!matched && norm.pickedLabel) {
          body += '<span class="ai-sep">→</span><span class="ai-cand chosen">实出 ' + esc(norm.pickedLabel) + '</span>';
        }
      }
      return '<div class="ai-th-row">' + seatHead + tags + '<span class="ai-th-cands">' + body + '</span></div>';
    }).join('');
  }

  function captureFrame(state, parts, styledLines, events, thoughts) {
    if (!state || !state.p) return null;
    var players = state.p.map(function (p, i) {
      return {
        id: i,
        name: p.name,
        hp: p.hp,
        ep: p.ep,
        elec: i === 0 ? (p.elec || 0) : 0,
        boom: i === 0 ? (p.boom || 0) : 0,
        hasBead: !!(p.elec || p.boom),
        mine: p.mineArmed ? (p.mineTurns || 1) : 0,
        rod: p.rodGuard || 0,
        stickers: p.stickers ? p.stickers.length : 0,
        taunt: !!p.tauntActive,
        nightmare: !!p.nightmare,
        vampire: !!p.vampire,
        dead: p.hp <= 0
      };
    });
    var liteEvs = [];
    for (var j = 0; j < (events || []).length; j++) {
      var e = events[j];
      if (!e) continue;
      if (e.type === 'damage' || e.type === 'blocked' || e.type === 'reflect' || e.type === 'death' ||
          e.type === 'voided' || e.type === 'holoSet' || e.type === 'taunt' || e.type === 'curse' ||
          e.type === 'transfer' || (e.type === 'ep' && e.reason === '过载炮' && (e.delta || 0) < 0 && e.byPid != null) ||
          (e.type === 'rod' && e.mode === 'A')) {
        var lite = {
          type: e.type,
          to: e.to,
          from: e.from,
          source: e.source,
          attributedTo: e.attributedTo,
          amt: e.amt || 0,
          pid: e.pid
        };
        if (Array.isArray(e.sourceShares)) lite.sourceShares = e.sourceShares.slice();
        if (e.by != null) lite.by = e.by;
        if (e.byPid != null) lite.byPid = e.byPid;
        if (Array.isArray(e.byPids)) lite.byPids = e.byPids.slice();
        if (e.voids != null) lite.voids = e.voids;
        if (e.target != null) lite.target = e.target;
        if (e.owner != null) lite.owner = e.owner;
        if (e.delta != null) lite.delta = e.delta;
        if (e.reason != null) lite.reason = e.reason;
        if (e.mode != null) lite.mode = e.mode;
        if (Array.isArray(e.pids)) lite.pids = e.pids.slice();
        liteEvs.push(lite);
      }
    }
    return {
      round: state.round || 0,
      players: players,
      parts: (parts || []).slice(),
      styledLines: (styledLines || []).map(function (sl) {
        return { cls: sl.cls || 'ev', html: sl.html || '' };
      }),
      events: liteEvs,
      thoughts: cloneThoughts(thoughts)
    };
  }

  function computeStats(frames, state) {
    var N = (state && state.p && state.p.length) || ((frames && frames[0] && frames[0].players.length) || 0);
    var out = [];
    for (var i = 0; i < N; i++) {
      var nm = (state && state.p && state.p[i]) ? state.p[i].name : ('玩家' + (i + 1));
      out.push({ pid: i, name: nm, dealt: 0, taken: 0, blocked: 0, reflected: 0, assist: 0, score: 0 });
    }
    for (var f = 0; f < (frames || []).length; f++) {
      var evs = frames[f].events || [];
      for (var k = 0; k < evs.length; k++) {
        var e = evs[k];
        if (!e) continue;
        if (e.type === 'damage') {
          addShare(out, e.to, 'taken', e.amt || 0);
          if (Array.isArray(e.sourceShares) && e.sourceShares.length) {
            var dShare = (e.amt || 0) / e.sourceShares.length;
            for (var si = 0; si < e.sourceShares.length; si++) {
              if (e.sourceShares[si] !== e.to) addShare(out, e.sourceShares[si], 'dealt', dShare);
            }
          } else {
            var by = (e.attributedTo != null) ? e.attributedTo : e.source;
            if (by != null && e.to !== by) addShare(out, by, 'dealt', e.amt || 0);
          }
        } else if (e.type === 'blocked') {
          addShare(out, e.to, 'blocked', e.amt || 1);
        } else if (e.type === 'reflect') {
          addShare(out, e.to, 'reflected', e.amt || 1);
        } else if (e.type === 'voided') {
          if (e.by === 'laserEye') {
            if (Array.isArray(e.byPids) && e.byPids.length) {
              var lShare = 1 / e.byPids.length;
              for (var li = 0; li < e.byPids.length; li++) addShare(out, e.byPids[li], 'assist', lShare);
            } else {
              addShare(out, e.byPid, 'assist', 1);
            }
          } else if (e.by === 'miniT' && e.voids !== 'ji') {
            addShare(out, e.byPid, 'assist', 1);
          }
        } else if (e.type === 'ep') {
          if (e.reason === '过载炮' && (e.delta || 0) < 0) addShare(out, e.byPid, 'assist', 1);
        } else if (e.type === 'holoSet') {
          if (e.target == null || e.target !== e.pid) addShare(out, e.pid, 'assist', 1);
        } else if (e.type === 'taunt') {
          addShare(out, e.pid, 'assist', 1);
        } else if (e.type === 'curse') {
          addShare(out, e.owner, 'assist', 1);
        } else if (e.type === 'transfer') {
          if ((e.amt || 0) > 0) addShare(out, e.to, 'assist', 1);
        } else if (e.type === 'rod' && e.mode === 'A' && Array.isArray(e.pids) && e.pids.length) {
          var rShare = 1 / e.pids.length;
          for (var ri = 0; ri < e.pids.length; ri++) addShare(out, e.pids[ri], 'assist', rShare);
        }
      }
    }
    for (var p = 0; p < out.length; p++) {
      var r = out[p];
      r.dealt = round2(r.dealt);
      r.taken = round2(r.taken);
      r.blocked = round2(r.blocked);
      r.reflected = round2(r.reflected);
      r.assist = round2(r.assist);
      r.score = round2(r.dealt + r.assist + 0.5 * (r.blocked + r.reflected));
    }
    return out;
  }

  function readCareer() {
    try {
      var raw = global.localStorage && global.localStorage.getItem(STATS_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object') return parsed;
    } catch (e) { /* ignore */ }
    return { games: 0, wins: 0, draws: 0, losses: 0, streak: 0, bestStreak: 0 };
  }

  function recordCareer(diffId, winner) {
    var st = readCareer();
    st.games = (st.games || 0) + 1;
    if (winner === 0) {
      st.wins = (st.wins || 0) + 1;
      st.streak = (st.streak || 0) + 1;
      st.bestStreak = Math.max(st.bestStreak || 0, st.streak);
    } else if (winner === 'draw') {
      st.draws = (st.draws || 0) + 1;
      st.streak = 0;
    } else {
      st.losses = (st.losses || 0) + 1;
      st.streak = 0;
    }
    st.lastDiff = diffId || st.lastDiff || '';
    try {
      if (global.localStorage) global.localStorage.setItem(STATS_KEY, JSON.stringify(st));
    } catch (e) { /* ignore */ }
    return st;
  }

  function careerSummary() {
    var st = readCareer();
    if (!st.games) return '';
    var wr = Math.round((st.wins / Math.max(1, st.games)) * 100);
    return '生涯战绩：' + st.wins + ' 胜 ' + st.draws + ' 平 ' + st.losses + ' 负（胜率 ' + wr + '% · 最高连胜 ' + (st.bestStreak || 0) + '）';
  }

  function renderBoardCards(frame) {
    return (frame.players || []).map(function (p) {
      var tags = [];
      if (p.mine) tags.push('雷(' + p.mine + ')');
      if (p.rod) tags.push('避雷(' + p.rod + ')');
      if (p.stickers) tags.push('符×' + p.stickers);
      if (p.taunt) tags.push('挑衅');
      if (p.nightmare) tags.push('梦魇');
      if (p.vampire) tags.push('吸血鬼');
      var beadText = p.id === 0
        ? ('电' + p.elec + ' 爆' + p.boom)
        : (p.hasBead ? '持珠?' : '');
      return '<div class="rpl-seat' + (p.dead ? ' dead' : '') + (p.id === 0 ? ' self' : '') + '">' +
        '<div class="rpl-sn">' + (p.id === 0 ? '🧑 ' : '🤖 ') + esc(p.name) + '</div>' +
        '<div class="rpl-sm">HP <b>' + Math.max(0, p.hp) + '</b> · ジ <b>' + p.ep + '</b>' + (beadText ? (' · ' + esc(beadText)) : '') + '</div>' +
        (tags.length ? '<div class="rpl-st">' + esc(tags.join(' ')) + '</div>' : '') +
        '</div>';
    }).join('');
  }

  function open(opts) {
    stopAuto();
    var root = document.getElementById('overlay-root');
    var card = document.getElementById('overlay-card');
    if (!root || !card) return;
    var frames = (opts && opts.frames) || [];
    if (!frames.length) return;
    var idx = frames.length - 1;
    var total = Math.max(0, frames.length - 1);
    var stats = computeStats(frames, opts.state);
    var maxScore = 0;
    for (var s0 = 0; s0 < stats.length; s0++) if (stats[s0].score > maxScore) maxScore = stats[s0].score;
    var statsRows = stats.map(function (r) {
      var mvp = (maxScore > 0 && r.score === maxScore) ? ' <span class="rpl-mvp">MVP</span>' : '';
      return '<tr><td>' + esc(r.name) + mvp + '</td><td><b>' + r.score + '</b></td><td>' + r.dealt + '</td><td>' + r.assist + '</td><td>' + r.taken + '</td><td>' + r.blocked + '</td><td>' + r.reflected + '</td></tr>';
    }).join('');

    card.classList.add('replay-card');
    card.innerHTML =
      '<div class="rpl-hd">' +
        '<h2>📜 本局复盘（共 ' + total + ' 回合）</h2>' +
        '<div class="rpl-meta">' +
          esc((opts.modeName || '') + ' · ' + (opts.diffLabel || '')) +
          (opts.matchSeed != null ? (' · 种子 <code>' + esc(opts.matchSeed) + '</code> <button type="button" class="ctl rpl-copy" id="rpl-copy-seed">复制种子</button>') : '') +
        '</div>' +
      '</div>' +
      '<div class="rpl-controls">' +
        '<button type="button" class="ctl" id="rpl-first" title="跳到开局">⏮</button>' +
        '<button type="button" class="ctl" id="rpl-prev" title="上一回合">◀</button>' +
        '<button type="button" class="ctl primary" id="rpl-auto">▶ 自动播放</button>' +
        '<button type="button" class="ctl" id="rpl-next" title="下一回合">▶</button>' +
        '<button type="button" class="ctl" id="rpl-last" title="跳到终局">⏭</button>' +
        '<input type="range" id="rpl-range" aria-label="复盘回合" min="0" max="' + total + '" value="' + idx + '">' +
        '<span class="rpl-rnd" aria-live="polite"></span>' +
      '</div>' +
      '<div class="rpl-board" id="rpl-board"></div>' +
      '<div class="rpl-acts" id="rpl-acts"></div>' +
      '<div class="rpl-log" id="rpl-log"></div>' +
      '<div class="rpl-thoughts-wrap" id="rpl-thoughts"></div>' +
      '<details class="rpl-stats-wrap"><summary>📊 本局战报统计（分数 / 伤害 / 辅助 / 承伤 / 格挡 / 反弹）</summary>' +
        '<table class="eval rpl-stats"><tr><th>玩家</th><th>个人分数</th><th>造成伤害</th><th>辅助次数</th><th>承受伤害</th><th>格挡</th><th>反弹</th></tr>' + statsRows + '</table>' +
      '</details>' +
      '<div class="btns" style="display:flex;justify-content:center;gap:10px;margin-top:12px">' +
        '<button class="obtn" id="rpl-export">导出记录</button>' +
        '<button class="obtn" id="rpl-close">关闭</button>' +
        '<button class="obtn" id="rpl-new">再来一局</button>' +
      '</div>';

    var range = document.getElementById('rpl-range');
    var roundLabel = document.querySelector('#overlay-card .rpl-rnd');
    var autoBtn = document.getElementById('rpl-auto');
    var boardEl = document.getElementById('rpl-board');
    var actsEl = document.getElementById('rpl-acts');
    var logEl = document.getElementById('rpl-log');
    var thoughtsEl = document.getElementById('rpl-thoughts');

    function render() {
      var f = frames[idx];
      var seatNames = (f.players || []).map(function (p) { return p.name; });
      var actionsHtml = (f.parts && f.parts.length)
        ? f.parts.map(function (pt, pi) {
            return '<span class="logsum-act' + (pi === 0 ? ' you' : '') + '">' + esc(pt) + '</span>';
          }).join('')
        : '<span class="dim" style="font-size:12px">开局初始局面</span>';
      var logsHtml = (f.styledLines && f.styledLines.length)
        ? f.styledLines.map(function (sl) {
            return '<div class="' + esc(sl.cls || 'ev') + '">' + sl.html + '</div>';
          }).join('')
        : '<div class="ev dim">（本帧无结算事件）</div>';
      var label = (f.round === 0 ? '开局' : ('第 ' + f.round + ' 回合')) + ' / ' + total;
      range.value = String(idx);
      range.setAttribute('aria-valuetext', label);
      roundLabel.textContent = label;
      autoBtn.textContent = autoTimer ? '⏸ 暂停' : '▶ 自动播放';
      boardEl.innerHTML = renderBoardCards(f);
      actsEl.innerHTML = actionsHtml;
      logEl.innerHTML = logsHtml;
      if (thoughtsEl) {
        if (f.thoughts && f.thoughts.length) {
          var thHtml = renderThoughtsHtml(f.thoughts, { revealHidden: true, seatNames: seatNames });
          thoughtsEl.innerHTML = '<details class="rpl-thoughts"' + (opts.showThoughts ? ' open' : '') + '>' +
            '<summary>🧠 本回合 AI 思维简报（' + f.thoughts.length + ' 席 · 含完整概率与珠种）</summary>' +
            '<div class="ai-thoughts-inner">' + thHtml + '</div></details>';
        } else {
          thoughtsEl.innerHTML = '';
        }
      }
    }

    document.getElementById('rpl-first').onclick = function () { stopAuto(); idx = 0; render(); };
    document.getElementById('rpl-prev').onclick = function () { stopAuto(); if (idx > 0) idx--; render(); };
    document.getElementById('rpl-next').onclick = function () { stopAuto(); if (idx < frames.length - 1) idx++; render(); };
    document.getElementById('rpl-last').onclick = function () { stopAuto(); idx = frames.length - 1; render(); };
    range.oninput = function () { stopAuto(); idx = Number(this.value) || 0; render(); };
    autoBtn.onclick = function () {
      if (autoTimer) { stopAuto(); render(); return; }
      if (idx >= frames.length - 1) idx = 0;
      autoTimer = setInterval(function () {
        if (idx >= frames.length - 1) { stopAuto(); render(); return; }
        idx++;
        render();
      }, 850);
      render();
    };
    var cp = document.getElementById('rpl-copy-seed');
    if (cp) {
      cp.onclick = function () {
        var s = String(opts.matchSeed);
        if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
          global.navigator.clipboard.writeText(s).then(function () { cp.textContent = '已复制 ✓'; }).catch(function () { cp.textContent = s; });
        } else {
          cp.textContent = s;
        }
      };
    }
    document.getElementById('rpl-export').onclick = function () { if (opts.onExport) opts.onExport(); };
    document.getElementById('rpl-close').onclick = function () { stopAuto(); if (opts.onClose) opts.onClose(); };
    document.getElementById('rpl-new').onclick = function () { stopAuto(); if (opts.onNewGame) opts.onNewGame(); };

    render();
    var wasHidden = root.classList.contains('hidden');
    if (wasHidden) root._returnFocus = document.activeElement;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', '本局复盘');
    root.classList.remove('hidden');
    range.focus();
  }

  global.EpirusReplay = {
    captureFrame: captureFrame,
    computeStats: computeStats,
    readCareer: readCareer,
    recordCareer: recordCareer,
    careerSummary: careerSummary,
    normalizeThoughtTop: normalizeThoughtTop,
    renderThoughtsHtml: renderThoughtsHtml,
    open: open,
    stopAuto: stopAuto
  };
})(typeof window !== 'undefined' ? window : globalThis);
