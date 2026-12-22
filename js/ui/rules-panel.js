/* rules-panel.js —— 对局页内的「规则说明」栏（v1.8.1 · 玩家向）
 * 读引擎常量渲染桌子/技能/难度表；其余是给人看的规则正文（不写裁定号、不写改动史）。
 * 由 ui.js 的 showTab('rules') 调 EpirusRulesPanel.render()。 */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
  var fmtDesc = function (s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); };
  var CAT = { energy: '能量', attack: '攻击', defense: '防御', special: '特殊' };
  var TGT = { self: '自己', enemy: '其他玩家', other: '其他玩家（受益者）' };
  function qa(q, a) { return '<div class="qa"><b>Q：' + q + '</b><br>' + a + '</div>'; }
  function renderModes(R) {
    var el = document.getElementById('rules-modes'); if (!el) return;
    var t = '<table><tr><th>桌型</th><th>初始血量</th><th>回合上限</th><th>终局收缩</th></tr>';
    /* 三列全部从 `R.MODES` 现读（此前这行把 3/4 血的收缩读成全局 `SUDDEN_DEATH`，
     * 而引擎那侧 `multi`/`multi4` 各自带 `suddenDeath: 45` ⇒ 页面写"不触发"、第 45 回合照收缩。
     * 回合上限同理：`maxRounds` 是模式自带的，不许在这里抄字面量。 */
    var ORDER = ['multi', 'multi4', 'long'];
    ORDER.forEach(function (k) {
      var m = R.MODES && R.MODES[k]; if (!m) return;
      var maxR = m.maxRounds || R.MAX_ROUNDS;
      var sd = (m.suddenDeath != null) ? m.suddenDeath : R.SUDDEN_DEATH;
      var sdShow = sd >= maxR ? '不触发（回合上限先结束）' : ('第 ' + sd + ' 回合起，每回合末全员 -1');
      t += '<tr><td><b>' + esc(m.name) + '</b></td><td>' + m.hp + '</td><td>' + maxR + '</td><td>' + sdShow + '</td></tr>';
    });
    el.innerHTML = t + '</table><p class="src">终局收缩的起点可以在对局设置里改；上表按各模式自己的配置现读（3 血与 4 血桌也收缩）。</p>';
  }
  function renderSkills(R) {
    var el = document.getElementById('rules-skills'); if (!el) return;
    var t = '<table><tr><th>技能</th><th>类别</th><th>费用</th><th>优先级</th><th>目标</th><th>作用</th><th>多人</th></tr>';
    R.skills.forEach(function (s) {
      var cost = (s.cost == null || s.cost === '') ? '—（非固定）' : esc(s.cost);
      var needs = s.energyNeeds || {};
      var bead = Object.keys(needs).map(function (k) { return '＋' + needs[k] + ' ' + (k === 'elec' ? '电珠' : k === 'boom' ? '爆珠' : k); }).join(' ');
      /* 卡面里的模式可变数字一律从 `R.MODES` 现读，与 `js/ui/skill-tip.js` 同一口径
       * （`rules.js` 的 `desc` 是指纹五件套之一，不能为了显示文案而改）。 */
      var desc = String(s.desc || '');
      if (R.SK && s.key === R.SK.DRAIN && R.MODES) {
        var caps = [];
        [['multi', '3 血'], ['multi4', '4 血'], ['long', '长程']].forEach(function (p) {
          var m = R.MODES[p[0]]; if (!m) return;
          var c = (m.drainHpMax != null) ? m.drainHpMax : 1;
          var cell = p[1] + ' ≤' + c; if (caps.indexOf(cell) < 0) caps.push(cell);
        });
        desc = desc.replace(/仅限 HP≤\d+/, '仅限 HP≤（' + caps.join(' ‖ ') + '）');
      }
      t += '<tr><td><b>' + esc(s.name) + '</b></td><td>' + esc(CAT[s.cat] || '') + '</td><td>' + cost + (bead ? '<br><span class="src">' + bead + '</span>' : '') + '</td><td>' + esc(s.pri) + '</td><td>' + esc(TGT[s.target] || '') + '</td><td>' + fmtDesc(desc) + '</td><td>' + ((R.MULTI_ONLY || []).indexOf(s.key) >= 0 ? '多人' : '') + '</td></tr>';
    });
    el.innerHTML = t + '</table>';
  }
  function renderTiers(B) {
    var el = document.getElementById('rules-tiers'); if (!el || !B) return;
    var play = { 'lv:sparring': '探索率较高，适合熟悉规则', 'lv:regular': '正常探索发挥（默认）', 'lv:hard': '与普通档同探索剂量，全强席出战' };
    /* 2026-12-13 审计：旧文案把 scriptMix.p 写成「整桌 35% / 10% 概率」，实际是**逐席**独立掷 p，
     * 还受「全桌最多 seats 席、且至少留 1 席冠军」封顶（3P 最多 1 席、2P 根本掺不动）。
     * 这里直接从档位的 scriptMix 现读数字，不再手抄一份概率。 */
    var who = function (x) {
      var sm = '';
      if (x.scriptMix && typeof x.scriptMix.p === 'number') {
        var base = '逐席 ' + Math.round(x.scriptMix.p * 100) + '% 概率掺脚本，全桌最多 ' + (x.scriptMix.seats || 0) + ' 席';
        if (x.scriptMix.byN) {
          var groups = {};
          Object.keys(x.scriptMix.byN).sort(function (a, b) { return Number(a) - Number(b); }).forEach(function (k) {
            var o = x.scriptMix.byN[k] || {};
            var pp = (typeof o.p === 'number') ? o.p : x.scriptMix.p;
            var seats = (typeof o.seats === 'number') ? o.seats : (x.scriptMix.seats || 0);
            var key = pp + '|' + seats;
            if (!groups[key]) groups[key] = { ns: [], p: pp, seats: seats };
            groups[key].ns.push(k);
          });
          var ov = Object.keys(groups).sort(function (a, b) {
            return Number(groups[a].ns[0]) - Number(groups[b].ns[0]);
          }).map(function (key) {
            var g = groups[key];
            return g.ns.join('/') + ' 人桌' + (g.p === 0 ? '不掺脚本' : ('逐席 ' + Math.round(g.p * 100) + '% 概率掺脚本，最多 ' + g.seats + ' 席'));
          });
          sm = '（' + (ov.length ? ov.join('；') + '；其余桌' : '') + base + '）';
        } else sm = '（' + base + '）';
      }
      if (x.poolMix) return '强/弱带混抽' + sm;
      if (x.pool === 'soft') return '弱带冠军' + sm;
      if (x.pool === 'hard') return '强带冠军' + (x.scriptMix ? sm : '（不掺脚本）');
      return '';
    };
    var t = '<table><tr><th>难度</th><th>对手从哪来</th><th>说明</th></tr>';
    (B.DIFF_TIERS || []).forEach(function (x) { t += '<tr><td><b>' + esc(x.name) + '</b></td><td>' + esc(who(x)) + '</td><td>' + esc(play[x.id] || '') + '</td></tr>'; });
    el.innerHTML = t + '</table>';
  }
  function renderStyles(B) {
    var el = document.getElementById('rules-styles'); if (!el || !B) return;
    /* 12-07 夜班：下拉里六条「风格 · X」收成一条「玩法 · 脚本混桌」⇒ 这张表改成**先说桌型、再说配料**。
       配料表仍从 `B.STYLES` 现生成（不在这里抄第二份名单），缺描述就是空行，所以每条都得有话说。 */
    var t = '<table><tr><th>形状</th><th>打法</th></tr>';
    var hand = {
      'st:mixtable': '★ 难度下拉里选得到的就是这一桌：AI 席按下面的套路池轮换，开局那行状态位会逐席标出谁在打什么（7–8 人时席位数超过 5 种套路，必然重复）',
      'st:rulehuman': '按局势读牌：血紧先补防、有环先滚环、对面贴符就引爆、1v1 换快节奏（量具那台人类替身，是人类形状的代理，不是真人）',
      'st:aggro': '一有机会就压血，节奏快', 'st:breakdef': '先攒能量，等大牌', 'st:reflectmix': '爱用反弹与连招，出招有节奏', 'st:combocounter': '读你最近几次出招再反制', 'st:toolkit': '爱用低性价比卡与冷门卡', 'st:mix': '什么都用一点，不押单一套路'
    };
    var order = ['st:mixtable'].concat((B.STYLES || []).filter(function (x) { return x.id !== 'st:mixtable'; }).map(function (x) { return x.id; }));
    order.forEach(function (id) {
      var x = (B.STYLES || []).filter(function (s) { return s.id === id; })[0]; if (!x) return;
      t += '<tr><td><b>' + esc(x.name) + '</b></td><td>' + esc(hand[x.id] || '（这条没有描述，请补进 rules-panel 的 hand 表）') + '</td></tr>';
    });
    el.innerHTML = t + '</table>';
  }
  function render() {
    var box = document.getElementById('rules-body'); if (!box) return;
    var R = window.EpirusRules, B = window.EpirusBots;
    if (!R || !R.skills) { box.innerHTML = '<p>规则数据没加载成功，请刷新页面。</p>'; return; }
    var h = '';
    h += '<h2>怎么玩</h2><p>2~8 人对战：每人每回合同时选一个技能和一个目标，一起结算；活到最后的人赢。人数和血量是两根独立的轴——2~8 人都能配 3/4/5 血；3/4 血桌第 45 回合起进入终局收缩，5 血（长程）回合上限更长、第 100 回合起进入终局收缩。</p>';
    h += '<h2>一回合怎么走</h2><ol>';
    h += '<li><b>同时选招</b>：所有人各选一个技能和目标（架势、自增益类不用选目标）。</li>';
    h += '<li><b>按优先级结算</b>：5 → 4 → 3 → 2 → 1 → 0；同优先级按层入口快照或回合轮换序结算（镜面反射在 3 层声明，实际按所复制技能的优先级与完整规则结算；地雷在 3 层埋设武装、伤害在 0 层最末触发引爆）。</li>';
    h += '<li><b>相抵只在互为目标时发生</b>：两家同时打同一个第三人，两击都落地。</li>';
    h += '<li><b>目标与死亡</b>：攻击/负面技能必须指名活人；死亡判定在回合结束时统一进行，本回合未被无效化的出招仍照常结算；双枪射手要选两个不同的人，镜面反射要选复制对象与输出对象两个不同的人。</li>';
    h += '<li><b>回合末</b>：结算终局收缩、挑衅义务、符咒老化与禁用倒计时，并统一判定死亡与隐藏技能（回魂/梦魇/铁索解除）。</li>';
    h += '</ol>';
    h += '<h2>怎么算赢</h2><p>最后一名存活者获胜；若同一回合全员同时倒下（且无回魂待复活者），累计造成伤害最多且唯一者胜，并列才算平局。打满回合上限则比剩余血量，并列才平局。过了终局收缩起点后，每回合末所有存活者各扣 1 血——拖时间不是免费的。</p>';
    h += '<h2>桌子参数</h2><p class="src">按本程序实际配置现读。</p><div id="rules-modes"></div>';
    h += '<h2>技能表</h2><p>费用单位是 ジ（能量）；“—”表示费用不固定（按第几次使用变价，见“作用”）。有些牌还要蓄能珠（电珠/爆珠）。标“多人”的牌在 3 人及以上开放，<b>多人残局存活 ≤2 人时自动置灰不可用</b>。</p><div id="rules-skills"></div>';
    h += '<h2>常见问题</h2>';
    h += qa('小雷（雷击之枪）挡什么？', '无效化目标本回合的技能——<b>仅防御、反弹、原型制御（含全息屏障给的架势）豁免</b>；其余全部技能（含蓄能、聚能环、ジ、摄魂，以及八卦阵/无极变速/金刚盾/藤甲与全息屏障施放本身）都会被作废，花费照扣。小雷对打同回合双双作废；三家及以上循环互相小雷时整环作废。');
    h += qa('大雷（真正的落雷）为什么最重？', '5 ジ，2 点电伤 + 除防御类外技能无效化 + 目标本回合正在用的技能<b>接下来 3 回合</b>不能再使用（豁免禁用名单仅：<b>防御、反弹、金刚盾、ジ、雷击之枪</b>）；与本回合目标交互过的第三方也吃 2 点电伤与同口径禁用（第三方若用非原型制御防御挡下则不进禁用）。防御类可挡 2 点电伤。');
    h += qa('全息屏障是给自己套盾吗？', '不是，是给<b>其他玩家</b>套盾，被套者获得原型制御式架势（不顶掉施放者自身的次轮八卦）。激光眼打<b>被套盾者</b>可按层序拆盾（打被套者时破盾效果回溯到施放者），打<b>施放者本人</b>不拆他套给别人的盾；相反，小雷（雷击之枪）打<b>施放者本人</b>可直接作废该全息屏障；打<b>被套盾者</b>不会拆掉这层盾，但被套盾者本回合自己的其他非豁免技能仍可被小雷作废。');
    h += qa('反弹能把大雷弹回去吗？', '不能，雷电不被反弹；但防御、反弹、藤甲、金刚盾、原型制御可直接挡下 2 点电伤，八卦阵/无极变速按判定，只是都弹不回去。反弹和藤甲仅反弹枪、坦克、双枪三个技能。');
    h += qa('挑衅有什么强制力？', '被挑衅者下回合必须使用<b>任意攻击类技能</b>且命中（含被挡）其中任一挑衅源，否则回合末扣 1 血；同等级攻击互相抵消不算违约，但被小雷、大雷或反制等无效化仍算违约。多人桌可以同时压多个目标。');
    h += qa('金刚盾打谁？', '金刚盾是<b>有攻击目标的防御</b>：自身按防御挡下非穿透来伤，同时独立判定一次，胜则对声明目标造成 1 点普通伤害（走目标的正常防御矩阵），不依赖自己是否被攻击；被小雷或激光眼作废时格挡与判定均失效。');
    h += qa('铁索连环会一直连着吗？', '不会。同一回合互用摄魂指法才连上，连上后受伤会传给直接相连者（同量同类型、不再递归），共享过一次立刻解除，要再连得重新互勾。');
    h += qa('地雷是范围伤害吗？', '是。地雷在优先级 3 埋设武装，<b>持续当前回合与后两个回合（共 3 回合）</b>到期自动卸下（触发即消耗，重埋刷新计时）；引爆在优先级 0（回合伤害最末）统一结算。被非狙击攻击直接引爆没有次数上限；因吃到地雷伤害而间接触发的会合并成一次伤害。地雷伤害没有来源，不被铁索共享，被架势挡住时不会引爆。');
    h += qa('避雷针与净化有哪些细节？', '多人同回合使用避雷针且成功拦截雷电时，回馈的 ジ 由当回合所有避雷针使用者均分（保留两位小数）。净化在优先级 1 结算，晚于天火（pri 3）出伤，但净化移除带来的回血可以救回同回合先前吃到的致命伤（死亡判定在回合末）。净化清除的总状态数为 n（每枚符咒单独算 1，其余每个技能状态合算 1）时回复 n−1 血，吸血鬼公爵与铁索连环也能被净化清掉（铁索双向断链）。');
    h += qa('镜面反射怎么结算？', '镜面反射在优先级 3 声明（若自身提前被小雷/大雷无效化则复制不生效），生效后按被复制技能原本的优先级与全部规则对输出目标完整结算；来源行动是否已被作废不影响复制。可链式复制他人镜面。两人互相复制时，除聚光炮/反复横跳外不产生额外效果。');
    h += qa('激光眼能一发破掉整套防御吗？', '不能。<b>一发只破一层</b>：先破全息屏障（有多层按施放者顺序），再破目标自身架势/转移伤害，最后破无极变速次轮八卦；未轮到的层仍有效，且激光本身不造成光伤。同回合 k 发打同一目标时同时结算：合计破除 min(k, 层数) 层，余下每发造成 1 点光伤；破层辅助与光伤伤害都由这 k 名施放者均分。');
    h += qa('回魂复活那回合能随便放技能吗？', '免除一切能量花费（ジ / 血债 / 电珠 / 爆珠均无限），仅保留非能量前置条件（如摄魂血量门槛、天火需有己方符咒、模式白名单）；回魂与梦魇独立判定。');
    h += '<h2>难度与风格</h2><p>难度由两件事一起决定：<b>桌上坐的是哪一批冠军</b>（2~8 人共用同一套分级冠军池：简单档只抽弱带、普通档强弱混抽、困难档只抽强带；前两档按<b>每个席位</b>的概率掺脚本，并受人数、声明席数与「至少留 1 席冠军」封顶），以及探索剂量（简单档探索率更高，普通档与困难档一致）。风格只是口味，不排强弱。</p><div id="rules-tiers"></div><div id="rules-styles"></div>';
    box.innerHTML = h;
    renderModes(R); renderSkills(R); renderTiers(B); renderStyles(B);
    var extra = document.getElementById('rules-extra');
    if (extra) {
      extra.innerHTML =
        '<h2>互动工具</h2>' +
        '<div class="rules-tools">' +
          '<button type="button" class="ctl primary" id="rules-open-tut">🎓 启动 3 分钟沙盒互动教学</button>' +
          '<button type="button" class="ctl" id="rules-open-mtx">⚔ 弹窗放大克制表</button>' +
        '</div>' +
        '<h2>攻防克制速查矩阵</h2>' +
        '<div id="rules-matrix-slot"></div>';
      var tutBtn = document.getElementById('rules-open-tut');
      var mtxBtn = document.getElementById('rules-open-mtx');
      if (tutBtn) tutBtn.onclick = function () { if (window.EpirusGuide) window.EpirusGuide.openTutorial(); };
      if (mtxBtn) mtxBtn.onclick = function () { if (window.EpirusGuide) window.EpirusGuide.openMatrix(); };
      if (window.EpirusGuide && window.EpirusGuide.renderMatrixInto) {
        window.EpirusGuide.renderMatrixInto(document.getElementById('rules-matrix-slot'));
      }
    }
  }
  window.EpirusRulesPanel = { render: render };
})();
