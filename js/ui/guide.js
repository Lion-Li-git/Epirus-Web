/* guide.js —— 新手互动教学（沙盒真引擎）+ 攻防克制速查矩阵 */
(function (global) {
  'use strict';

  var ONBOARD_KEY = 'epirus.onboarded';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function isOnboarded() {
    try { return global.localStorage && global.localStorage.getItem(ONBOARD_KEY) === '1'; }
    catch (e) { return false; }
  }

  function markOnboarded() {
    try { if (global.localStorage) global.localStorage.setItem(ONBOARD_KEY, '1'); }
    catch (e) { /* ignore */ }
  }

  /* ==================== 一、攻防克制速查矩阵（与 RULES-2P §5 / R15 / R66 一致） ==================== */
  var MTX_COLS = [
    /* 2026-12-13 审计：旧文案写「挡住枪、激光剑、过载炮外的…」，与本表枪/激光剑两格（都=挡住）
     * 及引擎矩阵相反。改成按引擎口径列清楚：挡谁、被谁穿、谁无视。 */
    { key: 'guard', label: '防御', tip: '免费(0ジ)：挡枪/激光剑/摄魂与落雷的 2 点电伤；会被坦克/狙击/电磁炮/过载炮打穿；天火与激光眼无视它。' },
    { key: 'reflect', label: '反弹', tip: '免费(0ジ)：只把【枪】【坦克】【双枪】弹回攻击者；挡住大雷电伤不反击；被激光剑/狙击/电磁炮/过载炮打穿。' },
    { key: 'armor', label: '藤甲', tip: '1ジ：同反弹（弹枪/坦克/双枪），并给目标挂 2 回合火焰易伤(+1)。' },
    { key: 'jinshield', label: '金刚盾', tip: '1ジ：同防御挡伤，同时独立 50% 判定对声明目标打 1 普伤（无论自己是否被打，被坦克/狙/电磁炮/过载炮穿防时仍照常判定）。' },
    { key: 'bagua', label: '八卦/变速', tip: '八卦 0ジ / 变速 1ジ(2回合)：每次来伤 50% 判定挡下；注意天火无视八卦，且会被【雷击之枪】废掉。' },
    { key: 'proto', label: '原型/全息', tip: '1ジ：挡除地雷与转移伤害外一切技能伤，单回合被挡有来源总伤 ≥3 时各自反还施法者；挡大雷 2 伤但仍被禁用 3 回合。' },
    { key: 'transfer', label: '转移伤害', tip: '2ジ(pri1)：把本回合所受可转移伤害（含天火/爆头/非当回合地雷）单跳转给目标；坦克穿转移、大雷 pri4 先无效化转移。' }
  ];

  var MTX_ROWS = [
    {
      name: '枪 (普1·p2)',
      summary: '1ジ，优先级 2。最便宜的消耗技，会被防御挡住、被反弹/藤甲弹回，也会被优先级 3 的攻击压制。',
      cells: [['挡住', 'b'], ['反弹', 'ref'], ['反弹', 'ref'], ['挡+判', 'b'], ['50%判', 'j'], ['挡/≥3反', 'b'], ['可转移', 't']]
    },
    {
      name: '激光剑 (光1·p3)',
      summary: '2ジ，光伤，优先级 3。专破【反弹】与【藤甲】，但会被普通【防御】和【金刚盾】挡住。',
      cells: [['挡住', 'b'], ['打穿', 'p'], ['打穿', 'p'], ['挡+判', 'b'], ['50%判', 'j'], ['挡/≥3反', 'b'], ['可转移', 't']]
    },
    {
      name: '坦克 (火1·p3)',
      summary: '2ジ，火伤，优先级 3。专破【防御】【金刚盾】与【转移伤害】，但会被【反弹】与【藤甲】反伤（对藤甲弱火目标打 2）。',
      cells: [['打穿', 'p'], ['反弹', 'ref'], ['反弹', 'ref'], ['打穿+判', 'p'], ['50%判', 'j'], ['挡/≥3反', 'b'], ['打穿', 'p']]
    },
    {
      name: '狙击枪 (普1·p1)',
      summary: '2ジ，优先级 1（最慢）。同时打穿【防御】【反弹】【藤甲】，不触发地雷；但被目标或任意他人以攻击技打中就会被打断作废。',
      cells: [['打穿', 'p'], ['打穿', 'p'], ['打穿', 'p'], ['打穿+判', 'p'], ['50%判', 'j'], ['挡/≥3反', 'b'], ['可转移', 't']]
    },
    {
      name: '电磁炮 (电2·p3)',
      summary: '2ジ+1电珠，优先级 3。2 点爆发电伤并同时打穿【防御】【反弹】【藤甲】，需防【原型制御】与【避雷针】。',
      cells: [['打穿', 'p'], ['打穿', 'p'], ['打穿', 'p'], ['打穿+判', 'p'], ['50%判', 'j'], ['挡/≥3反', 'b'], ['可转移', 't']]
    },
    {
      name: '过载炮 (普1·p3)',
      summary: '首2ジ→全ジ→全ジ+1血循环。打穿【防御】【反弹】【藤甲】与金刚盾格挡（第3发命中清空目标全部ジ），但会被目标任意反击直接反制。',
      cells: [['打穿', 'p'], ['打穿', 'p'], ['打穿', 'p'], ['打穿+判', 'p'], ['50%判', 'j'], ['挡/≥3反', 'b'], ['可转移', 't']]
    },
    {
      name: '真正的落雷 (电2·p4)',
      summary: '5ジ，优先级 4。高伤+作废非防御技+禁用 3 回合（仅防御/反弹/金刚盾/ジ/小雷豁免禁用）；连带交互双方；原型制御能挡伤但仍被禁用。',
      cells: [['挡电', 'b'], ['仅挡电', 'b'], ['仅挡电', 'b'], ['挡电+判', 'b'], ['50%判', 'j'], ['挡电·仍禁', 'v'], ['先失效被劈', 'p']]
    },
    {
      name: '激光眼 (光1·p3)',
      summary: '首1ジ+1爆珠（连用2ジ）。一发只破一层：先全息屏障、再自身架势/转移、最后次轮八卦；未破的层仍有效，无防时才造成 1 点光伤。',
      cells: [['无效化', 'v'], ['无效化', 'v'], ['无效化', 'v'], ['无效化', 'v'], ['无效化', 'v'], ['无效化', 'v'], ['无效化', 'v']]
    },
    {
      name: '摄魂指法 (普1·p3)',
      summary: '3ジ，仅残血(HP≤1，长程≤2)可用。命中回 1 血，双方互勾触发【铁索连环】；同为 pri3 会与对方攻击相抵。',
      cells: [['挡住', 'b'], ['挡住', 'b'], ['挡住', 'b'], ['挡+判', 'b'], ['50%判', 'j'], ['挡/≥3反', 'b'], ['可转移', 't']]
    },
    {
      name: '天火 (火1/符·p3)',
      summary: '首1ジ/连用2ジ（需场上有己方活符咒）。无视常规防御，仅【原型制御/全息屏障】可挡，且伤害可被目标【转移伤害】转走并穿透落点盾。',
      cells: [['无视打穿', 'p'], ['无视打穿', 'p'], ['无视打穿', 'p'], ['无视打穿', 'p'], ['无视打穿', 'p'], ['挡/计入3', 'b'], ['可转移', 't']]
    }
  ];

  function renderMatrixInto(container) {
    if (!container) return;
    var activeRow = -1, activeCol = -1;
    function draw() {
      var h = '<div class="mtx-wrap"><table class="mtx-table"><thead><tr><th>攻击 \\ 架势</th>';
      for (var c = 0; c < MTX_COLS.length; c++) {
        h += '<th data-col="' + c + '" class="' + (activeCol === c ? 'mtx-hi' : '') + '">' + esc(MTX_COLS[c].label) + '</th>';
      }
      h += '</tr></thead><tbody>';
      for (var r = 0; r < MTX_ROWS.length; r++) {
        var row = MTX_ROWS[r];
        h += '<tr class="' + (activeRow === r ? 'mtx-hi-row' : '') + '"><th data-row="' + r + '" class="' + (activeRow === r ? 'mtx-hi' : '') + '">' + esc(row.name) + '</th>';
        for (var c2 = 0; c2 < row.cells.length; c2++) {
          var cell = row.cells[c2];
          var cls = 'mtx-cell mtx-' + cell[1] + ((activeRow === r || activeCol === c2) ? ' mtx-hi' : '');
          h += '<td class="' + cls + '">' + esc(cell[0]) + '</td>';
        }
        h += '</tr>';
      }
      h += '</tbody></table></div>';
      var note = '点击任意行名或列名高亮并查看说明：';
      if (activeRow >= 0) note = '【' + MTX_ROWS[activeRow].name + '】' + MTX_ROWS[activeRow].summary;
      else if (activeCol >= 0) note = '【' + MTX_COLS[activeCol].label + '】' + MTX_COLS[activeCol].tip;
      h += '<div class="mtx-note">' + esc(note) + '</div>';
      container.innerHTML = h;
      var ths = container.querySelectorAll('th[data-row], th[data-col]');
      for (var i = 0; i < ths.length; i++) {
        ths[i].onclick = function () {
          var dr = this.getAttribute('data-row');
          var dc = this.getAttribute('data-col');
          if (dr != null) { var rn = Number(dr); activeRow = (activeRow === rn ? -1 : rn); activeCol = -1; }
          if (dc != null) { var cn = Number(dc); activeCol = (activeCol === cn ? -1 : cn); activeRow = -1; }
          draw();
        };
      }
    }
    draw();
  }

  /* ==================== 二、5 课沙盒互动教学（调用真实核心引擎） ==================== */
  function buildLessons() {
    var R = global.EpirusRules, S = global.EpirusState, SK = R.SK;
    return [
      {
        title: '第 1 课 · 能量与反制',
        goal: '看穿对手攒够 1 ジ 开枪的时机，用【反弹】将其弹回！',
        coachIntent: '教练本回合出：【枪 → 你】（消耗 1 ジ，造成 1 点普通伤害）',
        choices: [SK.JI, SK.GUN, SK.GUARD, SK.REFLECT],
        setup: function () {
          var st = S.createState('multi', { next: function () { return 0.9; } }, 2);
          st.p[0].name = '你'; st.p[1].name = '教练';
          st.p[0].ep = 0; st.p[1].ep = 1;
          return st;
        },
        aiPick: function () { return [{ pid: 1, key: SK.GUN, opt: { target: 0 } }]; },
        playerOpt: function () { return {}; },
        evaluate: function (picked, st) {
          if (picked === SK.REFLECT && st.p[1].hp === 2 && st.p[0].hp === 3) {
            return { ok: true, msg: '漂亮！【反弹】免费（0 ジ）就把枪的 1 点伤害原样弹回了教练！记住：反弹能弹回【枪】【坦克】【双枪】。' };
          }
          if (picked === SK.GUARD) {
            return { ok: false, msg: '【防御】稳稳挡下了枪（双方 3 血），但本回合可以更赚！点「重试本课」试试用【反弹】反伤教练。' };
          }
          return { ok: false, msg: '攒【ジ】时没有防护，吃了一枪（HP 3→2）！点「重试本课」，改用【反弹】反制对手的枪。' };
        }
      },
      {
        title: '第 2 课 · 破防三角与优先级',
        goal: '教练摆出【防御】，选出唯一能轰穿普通防御的攻击技能！',
        coachIntent: '教练本回合出：【防御】（格挡枪与激光剑，但怕火焰穿透）',
        choices: [SK.GUN, SK.SWORD, SK.TANK, SK.GUARD],
        setup: function () {
          var st = S.createState('multi', { next: function () { return 0.9; } }, 2);
          st.p[0].name = '你'; st.p[1].name = '教练';
          st.p[0].ep = 2; st.p[1].ep = 0;
          return st;
        },
        aiPick: function () { return [{ pid: 1, key: SK.GUARD, opt: {} }]; },
        playerOpt: function () { return { target: 1 }; },
        evaluate: function (picked, st) {
          if (picked === SK.TANK && st.p[1].hp === 2) {
            return { ok: true, msg: '命中！【坦克】攻破防御造成 1 点火焰伤害。口诀：坦克破防御与转移，激光剑破反弹，狙击枪双破防但优先级最低(pri 1)容易被打断。' };
          }
          return { ok: false, msg: '这招没打穿【防御】！试试【坦克】（2 ジ）—— 火焰伤害专门压制纯防御与转移伤害。' };
        }
      },
      {
        title: '第 3 课 · 蓄能珠与原型制御',
        goal: '你手头有 1 枚电珠（仅本回合有效！），用【电磁炮】打出 2 点穿透爆发！',
        coachIntent: '教练本回合出：【防御】（普通防御挡不住电磁炮）',
        choices: [SK.JI, SK.CHARGE, SK.RAILGUN, SK.PROTO],
        setup: function () {
          var st = S.createState('multi', { next: function () { return 0.9; } }, 2);
          st.p[0].name = '你'; st.p[1].name = '教练';
          st.p[0].ep = 2; st.p[0].elec = 1;
          return st;
        },
        aiPick: function () { return [{ pid: 1, key: SK.GUARD, opt: {} }]; },
        playerOpt: function () { return { target: 1, bead: 'elec' }; },
        evaluate: function (picked, st) {
          if (picked === SK.RAILGUN && st.p[1].hp === 1) {
            return { ok: true, msg: '轰穿！蓄能获得的电珠/爆珠只保留到下一回合，到期不用会清空。电珠配【电磁炮】打 2 点穿防电伤，爆珠可发动【激光眼】；激光眼一发只无效化最外层 1 层防御（全息→自身架势/转移→次轮八卦），无防时才打 1 点光伤。【原型制御】则能挡除地雷/转移外所有技能伤。' };
          }
          return { ok: false, msg: '电珠只活这一个回合，不用就过期浪费啦！点「重试本课」，立刻用【电磁炮】打出 2 点穿透电伤。' };
        }
      },
      {
        title: '第 4 课 · 贴贴、天火与净化',
        goal: '教练身上贴了 2 枚你的符咒，花 1 ジ 发动【天火】一次引爆全部活符咒！',
        coachIntent: '教练本回合出：【蓄能】（没有原型制御，无法挡下天火）',
        choices: [SK.CURSE, SK.FIRESTORM, SK.PURIFY, SK.GUN],
        setup: function () {
          var st = S.createState('multi', { next: function () { return 0.9; } }, 2);
          st.p[0].name = '你'; st.p[1].name = '教练';
          st.p[0].ep = 1;
          st.p[1].stickers = [{ owner: 0, age: 1 }, { owner: 0, age: 2 }];
          return st;
        },
        aiPick: function () { return [{ pid: 1, key: SK.CHARGE, opt: { bead: 'elec' } }]; },
        playerOpt: function () { return {}; },
        evaluate: function (picked, st) {
          if (picked === SK.FIRESTORM && st.p[1].hp === 1) {
            return { ok: true, msg: '全中 2 点火伤！贴出的符咒可停留 3 回合且【天火】引爆后符咒仍在（首下 1 ジ、连用 2 ジ）。反过来如果自己身上被贴了多枚符咒，可用【净化】清除；被清除的状态总数为 n 时回 n−1 血（每枚符咒单独算 1）！' };
          }
          return { ok: false, msg: '场上已经有 2 枚你的活符咒啦！点「重试本课」选【天火】直接全引爆打 2 点伤害。' };
        }
      },
      {
        title: '第 5 课 · 多人双枪与隐藏技能',
        goal: '3 人残局两家都只剩 1 血且在攒 ジ，用【双枪射手】一回合双杀收割！',
        coachIntent: '电脑1 与 电脑2 都在攒【ジ】，均无防备',
        choices: [SK.GUN, SK.DUAL_GUN, SK.MINE, SK.MIRROR],
        extraHint: '隐藏技速览：互用摄魂→铁索连环 ‖ 摄魂回满3血→吸血鬼公爵 ‖ 挑衅当回合死→回魂 / 目标死→梦魇 ‖ 多小雷打同一人→合二为一 ‖ 双镜互指同目标→聚光炮 / 成环→反复横跳。',
        setup: function () {
          var st = S.createState('multi', { next: function () { return 0.9; } }, 3);
          st.p[0].name = '你'; st.p[1].name = '电脑1'; st.p[2].name = '电脑2';
          st.p[0].ep = 3; st.p[1].hp = 1; st.p[2].hp = 1;
          return st;
        },
        aiPick: function () { return [{ pid: 1, key: SK.JI, opt: {} }, { pid: 2, key: SK.JI, opt: {} }]; },
        playerOpt: function () { return { target: 1, target2: 2 }; },
        evaluate: function (picked, st) {
          if (picked === SK.DUAL_GUN && st.over && st.winner === 0) {
            return { ok: true, msg: '双杀获胜！你已经掌握核心博弈逻辑，祝你牌运昌隆！随时可在工具栏点「克制表」速查细节。' };
          }
          return { ok: false, msg: '单枪一次只能打一人，用【双枪射手】（3 ジ）同时锁定 电脑1 与 电脑2 即可直接双杀！' };
        }
      }
    ];
  }

  function rootEls() {
    return { root: document.getElementById('guide-root'), card: document.getElementById('guide-card') };
  }

  function closeGuide() {
    var els = rootEls();
    if (!els.root) return;
    if (els.card) els.card.innerHTML = '';
    els.root.classList.add('hidden');
  }

  function isOpen() {
    var els = rootEls();
    return !!(els.root && !els.root.classList.contains('hidden'));
  }

  function ensureModalBind() {
    var els = rootEls();
    if (!els.root || els.root.dataset.bound) return;
    els.root.dataset.bound = '1';
    els.root.addEventListener('click', function (ev) {
      if (ev.target === els.root) closeGuide();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && isOpen()) closeGuide();
    });
  }

  function openMatrix() {
    ensureModalBind();
    var els = rootEls();
    if (!els.root || !els.card) return;
    els.card.innerHTML =
      '<div class="guide-hd"><h3>⚔ 攻防克制速查矩阵</h3><button type="button" class="ctl" id="guide-close">✕ 关闭</button></div>' +
      '<p class="dim" style="margin:4px 0 10px;font-size:12px">点击行名或列名可高亮查看详细解释；内容与引擎结算规则完全一致。</p>' +
      '<div id="guide-mtx-slot"></div>';
    renderMatrixInto(document.getElementById('guide-mtx-slot'));
    document.getElementById('guide-close').onclick = closeGuide;
    els.root.classList.remove('hidden');
  }

  function openTutorial(onFinish) {
    ensureModalBind();
    var els = rootEls();
    if (!els.root || !els.card || !global.EpirusRules || !global.EpirusState || !global.EpirusResolve) return;
    var R = global.EpirusRules, S = global.EpirusState, X = global.EpirusResolve;
    var Play = global.EpirusPlay;
    var lessons = buildLessons();
    var idx = 0;
    var st = null;
    var resolved = false;
    var verdict = null;
    var roundLogs = [];

    function resetLesson(i) {
      idx = Math.max(0, Math.min(lessons.length - 1, i));
      st = lessons[idx].setup();
      resolved = false;
      verdict = null;
      roundLogs = [];
      draw();
    }

    function runChoice(key) {
      if (resolved) return;
      var L = lessons[idx];
      var ev0 = st.events.length;
      X.startTurn(st);
      S.attemptAction(st, 0, key, L.playerOpt());
      var ais = L.aiPick();
      for (var i = 0; i < ais.length; i++) {
        S.attemptAction(st, ais[i].pid, ais[i].key, ais[i].opt);
      }
      X.resolveActions(st);
      X.endTurn(st);
      resolved = true;
      var evs = st.events.slice(ev0);
      roundLogs = [];
      for (var j = 0; j < evs.length; j++) {
        var e = evs[j];
        if (e.type === 'damage') roundLogs.push('💥 ' + st.p[e.to].name + ' 受 ' + e.amt + ' 点伤害（' + (e.reason || e.via || '') + '）');
        else if (e.type === 'blocked') roundLogs.push('🛡 ' + st.p[e.to].name + ' 的【' + e.by + '】挡下伤害');
        else if (e.type === 'reflect') roundLogs.push('↩ ' + st.p[e.from].name + ' 的攻击被【' + (e.by === 'proto' ? '原型制御' : '反弹') + '】弹回');
        else if (e.type === 'firestorm') roundLogs.push('🔥 引爆 ' + e.n + ' 枚符咒！');
        else if (e.type === 'ep') roundLogs.push('🔋 ' + st.p[e.pid].name + ' ジ ' + (e.delta > 0 ? '+' : '') + e.delta);
        else if (e.type === 'death') roundLogs.push('☠ ' + st.p[e.pid].name + ' 被淘汰');
      }
      verdict = L.evaluate(key, st);
      if (verdict.ok && idx === lessons.length - 1) {
        markOnboarded();
        if (typeof onFinish === 'function') onFinish();
      }
      if (global.EpirusSfx) global.EpirusSfx.playRoundEvents(evs);
      draw();
    }

    function draw() {
      var L = lessons[idx];
      var legalMap = {};
      if (!resolved && Play && Play.legalActions) {
        var leg = Play.legalActions(st, 0);
        for (var i = 0; i < leg.length; i++) legalMap[leg[i].key] = leg[i];
      }
      var tabs = lessons.map(function (ls, i) {
        return '<button type="button" class="ctl' + (i === idx ? ' primary' : '') + '" data-step="' + i + '">' + (i + 1) + '. ' + esc(ls.title.split('·')[1] || ls.title) + '</button>';
      }).join('');

      var board = st.p.map(function (p) {
        var tags = [];
        if (p.elec > 0) tags.push('电珠×' + p.elec);
        if (p.boom > 0) tags.push('爆珠×' + p.boom);
        if (p.stickers && p.stickers.length) tags.push('符咒×' + p.stickers.length);
        return '<div class="tut-seat' + (p.hp <= 0 ? ' dead' : '') + '">' +
          '<b>' + esc(p.name) + '</b>' +
          '<span>HP <b>' + Math.max(0, p.hp) + '</b> · ジ <b>' + p.ep + '</b></span>' +
          (tags.length ? '<span class="tut-tags">' + esc(tags.join(' / ')) + '</span>' : '') +
          '</div>';
      }).join('');

      var btns = L.choices.map(function (k) {
        var def = R.byKey[k];
        var la = legalMap[k];
        var disabled = resolved || !la || !la.affordable;
        return '<button type="button" class="skillbtn c-' + def.cat + '" data-sk="' + k + '"' + (disabled ? ' disabled' : '') + '>' +
          '<span class="nm">' + esc(def.name) + '</span>' +
          '<span class="ct">' + esc(def.cost == null ? '见说明' : (def.cost === 0 ? '免费' : def.cost + 'ジ')) + '</span>' +
          '</button>';
      }).join('');

      var outcomeHtml = '';
      if (verdict) {
        outcomeHtml = '<div class="tut-verdict ' + (verdict.ok ? 'ok' : 'warn') + '">' +
          '<div>' + esc(verdict.msg) + '</div>' +
          (roundLogs.length ? '<div class="tut-log">' + roundLogs.map(esc).join('<br>') + '</div>' : '') +
          '</div>';
      }

      els.card.innerHTML =
        '<div class="guide-hd"><h3>🎓 新手实战带练（' + (idx + 1) + ' / ' + lessons.length + '）</h3>' +
        '<button type="button" class="ctl" id="guide-close">✕ 关闭</button></div>' +
        '<div class="tut-steps">' + tabs + '</div>' +
        '<div class="tut-goal"><b>' + esc(L.title) + '：</b>' + esc(L.goal) + '</div>' +
        '<div class="tut-intent">💡 提示：' + esc(L.coachIntent) + '</div>' +
        '<div class="tut-board">' + board + '</div>' +
        '<div class="tut-choices">' + btns + '</div>' +
        outcomeHtml +
        (L.extraHint ? '<div class="tut-extra">' + esc(L.extraHint) + '</div>' : '') +
        '<div class="tut-foot">' +
        '<button type="button" class="ctl" id="tut-prev"' + (idx === 0 ? ' disabled' : '') + '>◀ 上一课</button>' +
        '<button type="button" class="ctl" id="tut-retry">↻ 重试本课</button>' +
        (idx < lessons.length - 1
          ? '<button type="button" class="ctl primary" id="tut-next">下一课 ▶</button>'
          : '<button type="button" class="ctl primary" id="tut-done">⚔ 开始实战</button>') +
        '</div>';

      document.getElementById('guide-close').onclick = closeGuide;
      var stepBtns = els.card.querySelectorAll('.tut-steps button[data-step]');
      for (var sb = 0; sb < stepBtns.length; sb++) {
        stepBtns[sb].onclick = function () { resetLesson(Number(this.getAttribute('data-step'))); };
      }
      var skBtns = els.card.querySelectorAll('.tut-choices button[data-sk]');
      for (var kb = 0; kb < skBtns.length; kb++) {
        skBtns[kb].onclick = function () { runChoice(this.getAttribute('data-sk')); };
      }
      var prev = document.getElementById('tut-prev');
      if (prev) prev.onclick = function () { resetLesson(idx - 1); };
      var retry = document.getElementById('tut-retry');
      if (retry) retry.onclick = function () { resetLesson(idx); };
      var next = document.getElementById('tut-next');
      if (next) next.onclick = function () { resetLesson(idx + 1); };
      var done = document.getElementById('tut-done');
      if (done) done.onclick = function () {
        markOnboarded();
        if (typeof onFinish === 'function') onFinish();
        closeGuide();
      };
    }

    resetLesson(0);
    els.root.classList.remove('hidden');
  }

  global.EpirusGuide = {
    openTutorial: openTutorial,
    openMatrix: openMatrix,
    renderMatrixInto: renderMatrixInto,
    isOnboarded: isOnboarded,
    markOnboarded: markOnboarded,
    close: closeGuide
  };
})(typeof window !== 'undefined' ? window : globalThis);
