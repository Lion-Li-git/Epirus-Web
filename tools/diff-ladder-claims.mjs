/* diff-ladder-claims.mjs —— 难度阶梯"哪两步分得开"的**在册实测账**（§E591 · 2026-10-12 用户裁定甲）
 *
 * 为什么要有这个文件：`D227` 的 ④ 原来每次跑 1500 局 × 两装配去现场证明"五档两两分得开"，
 *   那句话既贵又已经被 10-11 的实测证否（换包把中段压平 ⇒ 门被裁定暂停）。
 *   甲 = **只声明分得开的档** ⇒ 于是"分得开"变成一条**有出处的读数**，而不是一次现场判断：
 *     · 每条声称都绑定"当时的档位参数签名" ⇒ 剂量/池一改，签名就变，声称当场过期（要重测才许再声称）；
 *     · σ 与"分得开/分不开"的标法必须自洽（|σ|≥2 才许写"分得开"）；
 *     · 表里每一对相邻档都必须有记录（新增一档却没测 = 红，不许悄悄多一个没人管的位置）。
 *   为什么不再现场跑到能判中段的分辨率：200 局下"普通↔入门"经常正好并列（实测三遍里两遍翻序），
 *   把那种 n 的序钉进门里只会造出**随机假红** ⇒ 现场只验"量具还活着 + 极端档分得开"（那一步是 25.8σ，稳）。
 *
 * 数据出处（不是估的）：`docs/GATE-SHIFTS.md` §十九「相邻档两两配对差」表 ——
 *   `tools/probe-diff-ladder.mjs --pairs=1 --games=1500`（逐局配对；`--pool=1` = 池装配，逐席抽一枚）。
 *   判"分得开"用 |差| ≥ 2σ(配对)；表里 se 就是那条 2σ 判据的分母，引用时不许换成"≥2pt"（2pt 在这把尺上只有 ≈1.5σ）。
 *
 * ⚠ 改这张表的唯一合法方式：重跑上面那条命令、把新读数贴进来、并同步 `sigOf(现表)` 的结果。
 *   手动改 σ 或改 `sep` 会被 `D227`④ 的自洽腿抓住（它比的是这两个字段彼此，不是某个具体数字）。
 */

import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const POOL_MEMBERS_TSV = join(ROOT, 'champion-map', 'data', 'page', 'pool-members.tsv');

function loadPoolRows(poolFile = POOL_MEMBERS_TSV) {
  if (!existsSync(poolFile)) return [];
  const lines = readFileSync(poolFile, 'utf8').replace(/\r/g, '').trim().split('\n');
  if (lines.length < 2) return [];
  const head = lines[0].split('\t');
  const iId = head.indexOf('id'), iWid = head.indexOf('wid'), iTier = head.indexOf('tier');
  return lines.slice(1).map(l => l.split('\t')).filter(c => c[iId]).map(c => ({
    id: c[iId], wid: c[iWid] || '', tier: c[iTier] || '',
  }));
}

/* 参数签名：把"这套阶梯到底由什么构成"写成一根字符串。
 * 12-01 补强（AUDIT §六 7）：pool 档位追加 `roster=<枚数>#<id:wid8 排序列表 sha1[:12]>`，
 *   从 `champion-map/data/page/pool-members.tsv` 现读 ⇒ 池成员增删或跨档后签名立刻过期，不再静默沿用旧账。
 * ⚠ §E609 把 **`poolMix` 加进了签名**；§E610 再把 **`scriptMix`（掺进来的脚本席）** 加进签名。 */
export function sigOf(tiers, poolRows = null) {
  const rows = poolRows || loadPoolRows();
  const mixOf = function (t) {
    if (!t.poolMix) return '-';
    const ks = Object.keys(t.poolMix).filter(function (k) { return k !== 'else'; }).sort();
    return ks.map(function (k) { return k + '=' + t.poolMix[k]; }).join('+') + (t.poolMix['else'] ? ('|else=' + t.poolMix['else']) : '');
  };
  const seatOf = function (t) {
    const sm = t.scriptMix;
    if (!sm) return '-';
    if (sm.p !== undefined) return 'p' + Number(sm.p) + '/s' + (sm.seats | 0) + '/min' + (typeof sm.min === 'number' ? sm.min : 1) + '/' + (sm.ids || []).join('+');
    return 's' + (sm.seats | 0) + '/min' + (typeof sm.min === 'number' ? sm.min : 1) +
      '/' + (sm.ids || []).join('+');
  };
  const rosterOf = function (t) {
    if (!t || t.kind !== 'champ' || (!t.pool && !t.poolMix)) return '-';
    let bands = [];
    if (t.poolMix) {
      const ks = Object.keys(t.poolMix).filter(function (k) { return k !== 'else'; }).sort();
      const elseBand = t.poolMix['else'] || t.pool;
      const hasElse = elseBand && rows.some(function (r) { return r.tier === elseBand; });
      bands = (!hasElse && ks.some(function (k) { return rows.some(function (r) { return r.tier === k; }); }))
        ? ks : [elseBand].filter(Boolean);
    } else if (t.pool) {
      bands = [t.pool];
    }
    const members = rows.filter(function (r) { return bands.indexOf(r.tier) >= 0; })
      .map(function (r) { return r.tier + ':' + r.id + ':' + String(r.wid || '').slice(0, 8); })
      .sort();
    const h = createHash('sha1').update(members.join(',')).digest('hex').slice(0, 12);
    return 'roster=' + members.length + '#' + h;
  };
  return (tiers || []).map(function (t) {
    /* 2026-12-04：把 **`eps2`（2 人桌剂量）** 加进签名 —— 此前它被排除（理由是"这张账量的是 5 人桌"），
     *   于是 2026-12-03 给 `lv:hard` 加 `eps2: 0`（2P 困难全贪心）时**在册账一个都没过期**，
     *   而 README 引用的 2P 阶梯读数（38.71/45.31/52.80）正是那一笔量的。2P 读数自此与 5P 同受签名保护。 */
    return [t.id, t.kind, t.eps, (t.eps2 == null ? '-' : t.eps2), t.epsK, t.epsMode, t.ramp ? 1 : 0, t.pool || '-', t.style || '-', mixOf(t), seatOf(t), rosterOf(t)].join(':');
  }).join(';');
}

/* 实测账（本批 = **8 个 seed × 1000 局/档 · 三档逐局配对 · 表内 = 差 ±SE(跨 seed)**，见下面 source） */
export const LADDER_CLAIM = {
  /* 与生成这份读数的档位参数逐字对应（`D227`④ 拿 `sigOf(Bots.DIFF_TIERS)` 现算来比这里）。
   * ⚠ 这串是**现算出来贴上的**（跑 `node tools/np-test.mjs --part=train-chooser` 让 ④a 把"现算="那行吐出来），
   *   不是我手打的 —— 第一版手打时把 style 档的 `ramp` 写成了 `-`，而 `sigOf` 对未定义一律给 `0`
   *   ⇒ 差一个字符就是永久过期。手打派生值是这个仓最常犯的错之一。
   * §E609：签名尾巴多了一节（`poolMix`）—— 10-15 落地两带混抽时旧签名**逐字没变**，那张账明明换了抽法却还"有效"，
   *   ④a 就是抓不到。补上之后先复现了一次旧红（在册=旧串 vs 现算=新串），再按新串重测。 */
  sig: 'lv:sparring:champ:0.2:-:5:soft:0:soft:-:-:p0.35/s1/min1/st:mix+st:toolkit:roster=18#3bf42cc23b68;lv:regular:champ:0.1:-:5:soft:1:mid:-:hard=0.5+soft=0.5|else=mid:p0.1/s1/min1/st:toolkit:roster=41#83ece9dd5cf7;lv:hard:champ:0.1:0:5:soft:1:hard:-:-:-:roster=23#8368fcb1558f',
  source: '2026-12-06 v2.2.12 池（41 枚：hard 23 ‖ soft 18；`P18AW64-MINI-PPO` 纯加入，另回补 v2.2.11 被 git checkout 抹掉的 `P18AW64-ARM-TANK-PPO` 行，D-48）1500g 实测：node tools/probe-diff-ladder.mjs --pool=1 --surrogate=rule --pairs=1 --games=1500 --seed=77000 --mode=multi|long（multi 困难 2.5% / 普通 5.7% / 简单 12.6%，相邻差 +3.13±0.73pt 4.3σ / +6.93±1.03pt 6.7σ；long 困难 4.7% / 普通 7.9% / 简单 20.6%，相邻差 +3.20±0.87pt 3.7σ / +12.73±1.25pt 10.2σ）' +
    ' ‖ `pool:2p` 列族（8 seed × 1000 局/档 · 逐局配对 · rule 替身 · 当前 40 枚池）：' +
    'node tools/probe-diff-ladder.mjs --tiers=lv:hard,lv:regular,lv:sparring --n=2 --mode=multi --pool=1 --surrogate=rule --pairs=1 --games=1000 --seed=77000..77007（逐个 seed 跑，SE 取跨 seed 的 SD/√8）' +
    ' ⇒ 困难 37.66% / 普通 42.16% / 简单 47.38%；相邻差 困难→普通 +4.50±0.98pt（4.6σ）‖ 普通→简单 +5.21±0.77pt（6.7σ），**两步都分得开**（本夜 8 粒全部计入，无翻序粒）。⚠ seed 77000 那一粒把「困难↔普通」实测**翻了序**（−0.70pt），按 `rule` 口径仍计入配对均值（翻序不是抄错，是记账）。' +
    ' ⚠ 与 FINDING-2026-12-03 那组（38.71/45.31/52.80）**不可直接比**：那组在换池（4 枚新包入池）之前量的。' +
    ' 困难↔普通台阶沿革：6.60pt（换池前）→ 3.94 → 5.40（v2.2.8）→ 5.35（v2.2.9）→ **5.61**（v2.2.10，COMBO5K 入 hard 带）。' +
    ' ⚠ 签名同时补上 `eps2`（此前排除，理由是"这张账量的是 5 人桌"）—— 2026-12-03 给 lv:hard 加 eps2:0 时在册账一个都没过期，而 README 引用的 2P 读数正是那一笔量的。' +
    ' ‖ 已知人数边界（见 docs/research/archive/2026-12-02-doc-sweep/STATUS-2026-11-23-evening.md，500g/档 配对）：3P–5P 双模式全部严格正序；6–8P 困难/简单正序但普通↔简单压缩到 ±1–3pt 噪声带（7P -1.2pt=0.5–0.6σ）；2P 现行见 pool:2p 列族（37.66/42.16/47.38，两步均 ≥2σ）；旧 44.6/43.4/52.1 是换池前口径，已退役；legacy 已于 11-30 退役，不再进入当前阶梯账',
  rule: '判"分得开" = |差| ≥ 2σ(配对)（不是 ≥2pt）。行按**档位表声明序**的相邻对记：`from` = 声明里更难那一档，`d` = 人类席夺冠率( to ) − 人类席夺冠率( from ) ⇒ **d 为负 = 实测把这一对的次序翻了**（不是抄错，是记账）。',
  measuredAt: '2026-12-06',
  /* ===== 10-21 概率掺批次（用户更正：脚本与冠军包一起抽，不是固定 k 席）=====
   * 形状（逐席独立、按声明 seats 封顶）：简单 p=0.7/s2（ids mix+toolkit，一席时给 mix）‖ 普通 p=0.1/s1（toolkit）。
   * 读数（n=5 · 8 seed × 1000 局/档 · 逐局配对）：multi 17.85/15.95/13.89；long 17.57/14.65/13.05。
   *   pool:multi 简单−普通 +1.90 ±0.69 = 2.75σ ‖ 普通−困难 +2.06 ±0.61 = 3.4σ
   *   pool:long  +2.92 ±0.67 = 4.4σ ‖ +1.60 ±0.37 = 4.3σ
   *   single:*   与旧账同形（0.06/0.36 ‖ 0.51/0.44；hard−regular 0/0 恒等）
   * ⚠ 早先逐席版被否证的真因：cap 错写成 AI席−min（n=5 ⇒ 3 席），简单档能抽到 3~4 席脚本；按声明 seats 封顶后恢复。
   * ⚠ 杂货铺抬难度的机制是**施压/隐性辅助**（逼对手应对、抬清场与反弹墙压力），不是本体强度 ⇒ 「只 1 席」也可能变硬，故一席给 mix。 */
  /* ⚠ §E623（10-15 早，S23 顺手量出来的**批条件边界**）：这张账的每一行都是"**那一批 8 个 seed 之内**的配对差"，
   *   它不承诺换一组种子还一样。而换一整组新种子（78000..78007 ‖ 同尺同装配同games口径）实测到的漂移是：
   *     multi 电平 简单 16.51→16.43 ‖ 普通 15.89→16.36 ‖ **困难 13.43→14.39**（困难档不掺席 ⇒ 这 0.96pt 纯粹是批）
   *     multi 台阶一 +0.63 ±0.21 = 2.93σ → **+0.07 ±0.66 = 0.11σ** ‖ long 台阶一 −1.20 ±0.37 = −3.23σ → −1.80 ±0.56 = −3.22σ
   *   ⇒ **用法**：幅度 **<1pt** 的那一行（就是 `pool:multi` 的台阶一）当"批条件的读数"引用，不许当稳态声称；
   *   方向性的那一条（long 台阶一**翻序**）在两批都现且 σ 数几乎相同 ⇒ 可以当用户的主判据。底稿 `docs/artifacts/e608-out/e623-both-shapes.txt`。
   *   ⚠ 我差点把这次 SE 变大解释成"`--pairs=1` 加与不加 ⇒ 配对 vs 未配对"——**被自己的对照否了**：两种形状各跑一遍，16 个数字逐字全等，
   *     那条旗标只改报表不改抽样（本文件 `tools/probe-diff-ladder.mjs:353-370`）。⇒ 引用这条边界时别说"门那条腿是未配对的"。
   *   本笔**没动** `sig`/`d`/`se`/`sep` 任何一格（④a/④b 判的是签名一致与算术自洽，不是跨批稳定）⇒ 要重跑整张账是另一笔。 */
  /* ===== §E609（10-15 这批）新形状与两条后果 =====
   * 带形状：`mid` 清空（7 枚按 Hp 归两端）⇒ **hard 11 ‖ soft 16**，而 `lv:regular` = 逐席 0.5/0.5 按带加权
   *   （`js/pool-draw.js` 的 `rosterFor` + `compose(..., bandW)`，页面与量具同一份）。
   * 后果①：**普通档变硬了**，而且与 10-14 那次 split50 预告对得上（预告 multi 15.81 ‖ long 16.13，
   *   落地实测 multi **15.89** ‖ long **16.21** —— 各差 0.08pt，而这批 8 个 seed 自己的电平 SE 是 ±0.13 ‖ ±0.21 ⇒ 在 SE 内）
   *   ⇒ "按带加权"与"往名单里重复铺行"确实同分布，这条是那次量具妥协的正名。
   *   ⚠ 这里的 long 我第一版写成了 **16.13**（把**预告值**抄进了"实测"那一格，v1.7.22 查出来）。真值从逐 seed 原始日志取：
   *     `docs/artifacts/e608-out/recheck/long-7700*.log` 的普通档电平 15.5 15.7 16.5 16.1 16.9 15.6 16.3 17.1 ⇒ 均值 **16.2125**；
   *     免费自检：这个值要让两条减法同时成立（20.27 − 4.06 = 16.21 ‖ 13.51 + 2.70 = 16.21），抄成 16.13 时两处各差 0.08 ⇒ 数字不要手打。
   * 后果②（**⛔ 已被 §E610 替换**，留着是因为它记的是"那次为什么错"）：简单档 17.66 ‖ 20.27、台阶一 multi 1.77pt ‖ long 4.06pt
   *   —— 那批的装配里**没有 2 席脚本**（量具把 `compose` 的第 4 参硬写成 `null`），所以它量的是"四席全池包"而不是产品那张桌。
   *   同一批里 台阶二（普通↔困难）两模式 2.46 ‖ 2.70 **逐字没变** —— 因为这两档都不掺席 ⇒ 这个"只有一侧动了"本身就是漏了哪一层的指纹。
   * 后果③：单包对照那两组**逐字复现了"三档其实是同一台机器"**（困难≡普通 d=0 se=0，简单↔普通 0.17σ ‖ 1.16σ）
   *   ⇒ 台阶是**带**给的，不是剂量给的。要"真简单"仍只剩两条老杠杆（单留大 ε，或往软带补真弱的成员）。
   *   ⚠ §E610 给这句话补了**第三条杠杆**（原来那句"只剩两条"是在没算掺席的装配上说的）：见下面 §E610 那块。
   * ===== §E610（10-15 这批，签名尾巴多了 `scriptMix` 一节）：把掺席装回量具之后，台阶一塌了一半 =====
   * 形状：简单档 = **2 席软带冠军 + 2 席脚本**（`st:toolkit` ‖ `st:mix`，§E600-B 为"广度/可玩性"加的），
   *   推导走 `js/pool-draw.js:scriptSeats` 这一份，页面 `ui.js:422-423` 与量具 `probe-diff-ladder` 现在是同一个函数（此前量具根本没读它）。
   * 读数（8 seed × 1000 局 × 三档逐局配对，`recheck-mix/`）：
   *   池 multi 简单 **17.18** ‖ 普通 15.89 ‖ 困难 13.43 ⇒ 台阶一 **+1.29 ±0.61 = 2.11σ**（刚好过线）‖ 台阶二 **+2.46 ±0.29 = 8.36σ**（未变）
   *   池 long   简单 **16.39** ‖ 普通 16.21 ‖ 困难 13.51 ⇒ 台阶一 **+0.17 ±0.41 = 0.43σ ⇒ 分不开**（逐 seed 1.9 −0.1 0.0 1.2 −1.3 1.2 −1.2 −0.3）‖ 台阶二 **+2.70 ±0.54 = 5.02σ**（未变）
   * ★ 一句话结论：**那两席脚本在 long 模式下比软带冠军还强**（把简单档从"人类夺 20.27%"抬到"16.39%"，即整张桌变硬 ~3.9pt），
   *   于是 long 侧"简单 vs 普通"实测**没有台阶**；multi 侧脚本大致中性（17.66 → 17.18，在 SE 内），台阶还剩 2.1σ。
   *   ⚠ 这也**撤回 v1.7.22 那句"long 台阶一 = 10.40σ"**：那个 10.4σ 与旧的 0.6σ 都不算错在样本量，而是两台机器各量各的桌 ——
   *   旧批与 10-12 批都**没有掺席**，所以旧批那个"0.6σ ⇒ 分不开"的**结论**在忠实装配上重新成立了（理由完全不同）。引用时务必带上"哪台装配"。
   * 第三条杠杆（补 后果③ 那句"只剩两条"）：**换掺进来的脚本，或直接少掺一席**。
   *   `st:toolkit`/`st:mix` 是按"出手种类多"选的（§E600-B 当时 30 局/格 记的是 16 ‖ 23 种；**§E612 重测：同一个 n=30 今天 toolkit 已是 21 种**，
   *   而 `distinct` 本身随 n 增长（toolkit 20→18 ‖ 30→21 ‖ 40→23 ‖ 60→24），`mix` 在 23 处饱和 ⇒ 引用广度必须连 n 一起引），
   *   **从没按 long 模式的强度筛过** ⇒ "广度"与"在 long 上比软带冠军还强"是同一枚币的两面。要 long 侧真有台阶，就得在广度之外再设一道强度上限（这是裁定，不是今天能自己定的）。
   *   ⚠ §E612 的补测把"选项①换脚本"从推测变成了有数：单席 long 里 `st:toolkit` −3.23σ（**翻序**）‖ `st:breakdef` +17.77σ ‖ `st:mix` +8.30σ；
   *   配对里 `mix+mix` 是 multi 3.69σ ‖ long 8.30σ 且**两席都保 23 种**（`breakdef` 在任何 n 下只出 1 种）⇒ 数据见日志 DONE-12/DONE-13，本账**没有**为这些研究臂登记（`sigOf` 不覆盖 `--mixids`/`--mixseats`/`--epsover`）。
   * 已知边界（不假装没有）：签名仍**不含池成员名册**（一进签名，每次调池都要重跑 16000 局）；
   *   已含 `eps2`（2 人桌剂量；2026-12-04 补入签名），2P 那批（`recheck-2p/`）是**掺席关掉**的形状（1 席 AI ⇒ `scriptSeats` 返回 seats=0）；
   *   ⚠ **§E613 查明、v1.7.29 修好：页面侧 2 人桌的池自 §E599 起到 v1.7.28 都没真的生效过**（`loadPoolOf` 把首屏那一次"还没拿到全局"
   *   粘成永久 `no-bundle`；真页面标签写的是"bundle 未加载 ⇒ 退回单包"，而那份 bundle 其实 `Array.isArray(members)=true` ‖ 7 枚。日志 DONE-14/15/22）。
   *   ⇒ **分界**：v1.7.29 之前这批 2P 数的主语是"若 2P 池按 §E599 生效会长什么样"；v1.7.29 起它才等于现状。数值本身没有重测（那是下一笔的事，见 #30 那类链子活）。
   */
  /* ===== §E596（裁定）+ §E597（10-12 晚重测，这批数就是那次来的）=====
   * 剂量现状：简单 = 常数 ε=0.2 ‖ 普通与困难 = 回合斜坡 0→0.05→0.1（k5 ‖ soft）。
   *   ⚠ **三带 7/6/7 是"测这批数时"的形状** —— v1.7.1 现测真源 `champion-map/pool-members.tsv` 已长到 **soft 11 ‖ mid 7 ‖ hard 9**
   *     （10-12 夜名册 20→27，见本文件下半段）；名册按设计不进签名，所以这里只标清"哪组数是哪天的"，不改任何判据；三档 = 三带这件事不变，
   *   所以"困难↔普通"在五人桌上**只剩带这一根轴**（用户 10-12 两条裁定：「不需要 5 个难度了，合并成 3 个」+
   *   「现在又有强度差别了就不用非得搞 ε 差异了」，顶点随后按手感从 0.2 降到 0.1）。
   * ★ 为什么重测：`tools/probe-diff-ladder.mjs` 原来**自己抄了一份斜坡**（0/0.1/0.1），而下午把页面那份降到 0/0.05/0.1 时没改到它
   *   ⇒ b5ceab1 记进这张账的 d/se 量的是**产品里不存在的剂量**。形状现在只有一份（`js/train/bots.js:tierEps`），
   *   D153 钉那一份、并同时判"量具代码里不许再出现第二个回合三元组"（这次就是它抓不到的那类错）。
   * 重测（18:1x~18:2x 本机 · 1500 局/格 · 逐局配对 · 人类席夺冠率 = 这一档对人类多软，越低越硬）：
   *     池 multi  困难 13.7 ‖ 普通 16.1 ‖ 简单 19.4        池 long  困难 10.1 ‖ 普通 19.4 ‖ 简单 20.2
   *   ⇒ 站得住的两步：简单↔普通 multi **3.27±1.40 = 2.3σ** ‖ 困难↔普通 long **9.33±1.28 = 7.3σ**；
   *      站不住的三步：困难↔普通 multi **2.47±1.28 = 1.9σ**（旧账里那个 2.2σ 是漂移斜坡抬上去的 ⇒ **按裁定甲改标"分不开"**）、
   *      简单↔普通 long 0.80±1.44 = 0.6σ、以及 `single:*` 里全部。
   *   ⚠ 一句话结论：**台阶是带给的，剂量单独买不到台阶**（`single:*` 那两行 `0.00±0.00` 就是这句话的证据：四席同一枚包 + 同剂量 = 同一台机器）。
   *     ④b 因此把 `se = 0` 判成"永远不许声称分得开"—— 原来那里给 Infinity，会因为 `Infinity >= 2` 把恒等行反着读成"无穷显著"。
   *   ⚠ "真简单"这条还没解决（并掉剂量后简单档只有 19.4 ‖ 20.2，旧 ε=1/uniform 是 61.9 ‖ 71.5）：
   *     杠杆只剩两个 —— 给这一档单留大 ε，或往 soft 带补更弱的成员。弱端是一笔**体检欠账**
   *     （170 枚去重过线包里 42~56 枚从没跑过 `promote --dry`，≈3 分钟/枚），10-12 晚开始补，读数记在 §E597 的日志里。
   * ⚠ 已知边界（写清楚，不假装没有）：`sigOf` 已含 `eps2`（2 人桌的剂量；2026-12-04 补入），因为 2P 阶梯也进了在册账；
   *   也不含池成员名册（名册一进签名 = 每次调池都要重跑 6000 局）。这两处的兜底是 ④d 那条现场腿与 `D234` 的池契约。
   * ===== 10-12 夜（DS 执行用户裁定：名册 20→27 枚 + 重分带）=====
   * 用户：「新成员入池，然后重新划分池子，把 K2 和 Ldemo 进困难场，中档多了也可以切一些到低档去，这样低档不就变软了」。
   * 做了什么：7 枚 §E597 补开体检 pass 的新成员入池（6 枚以前不在 git 里 ⇒ `git add -f`）⇒ 27 枚；
   *   `K2`/`SHIPPED-Ldemo` 中带⇒困难带（9 枚）；中带最弱的 4 枚（`v7n1-93`/`SP-s30`/`v7new5_005-81`/`R311`）⇒软带（11 枚），中带 7 枚。
   * 重测（本机 · 1500 局/档 · 逐局配对 · 池装配）：池 multi 困难 12.8 ‖ 普通 17.3 ‖ 简单 18.8 ‖ 池 long 12.4 ‖ 17.7 ‖ 20.8
   *   ⇒ **困难↔普通 变成立得住的两步**（multi 4.53±1.29 = 3.5σ · long 5.33±1.25 = 4.3σ；改前 multi 只有 1.9σ）；
   *      而 **"简单档变软"没买到**：简单档 multi 19.4→18.8（略硬）、long 20.2→20.8（噪声内），
   *      并且换一组切法（把中带 Hp 最高的 4 枚切进软带）**更差**（简单 17.5 反而比普通 19.7 硬 ⇒ 次序倒）⇒ 保留第一组。
   *   ⚠ 一句话：**换成员换不出"更软的软带"**（与 §E286 同向：带强度是桌形的函数）。要"真简单"仍只剩两条老杠杆 ——
   *      给简单档单留大 ε，或往软带补**真弱**的成员（库里 Hp<47 的过线包恰恰是龟缩型、被 G4/G5 挡，是改判据级裁定）。
   */
  modes: {
    /* 2026-12-04 新增列族 `pool:2p`（AGENTS §8「新尺 = 新列族」）：2 人桌 · multi · 池形态 ·
     * 8 seed × 1000 局/档 · 逐局配对 · rule 替身。**这不是 5P 那把尺的另一个模式**（人数不同 ⇒ 分母不同），
     * 所以另起一族，不并进 `pool:multi`。读数：困难 37.66% ‖ 普通 42.16% ‖ 简单 47.38。
     * ⚠ 与 `docs/research/FINDING-2026-12-03-2p-ladder-post-standard.md` 那组（38.71 / 45.31 / 52.80）**不可直接比**：
     *   那组是在**换池之前**（4 枚新包入池前）量的，本组随池滚动（当前 40 枚）。台阶沿革：6.60pt（换池前）→ 3.94 → 5.40（v2.2.8）→ 5.35（v2.2.9）→ 5.61（v2.2.10）→ 3.26（v2.2.11）→ **4.50**（v2.2.12：`P18AW64-MINI-PPO` 进 hard 带把台阶重新拉开）
     *   （各档仍 ≥2σ，分得开）；普通↔简单 7.49 → 6.51 → 7.33 → 7.50 → 4.99 → **5.21**。 */
    'pool:2p': [
      { from: "lv:regular", to: "lv:sparring", d: 5.21, se: 0.77, sep: true },
      { from: "lv:hard", to: "lv:regular", d: 4.50, se: 0.98, sep: true }
    ],
    'pool:multi': [
      { from: "lv:regular", to: "lv:sparring", d: 6.93, se: 1.03, sep: true },
      { from: "lv:hard", to: "lv:regular", d: 3.13, se: 0.73, sep: true }
    ],
    'pool:long': [
      { from: "lv:regular", to: "lv:sparring", d: 12.73, se: 1.25, sep: true },
      { from: "lv:hard", to: "lv:regular", d: 3.20, se: 0.87, sep: true }
    ],
    'single:multi': [
      { from: "lv:regular", to: "lv:sparring", d: 0.06, se: 0.36, sep: false },
      { from: "lv:hard", to: "lv:regular", d: 0, se: 0, sep: false }
    ],
    'single:long': [
      { from: "lv:regular", to: "lv:sparring", d: 0.51, se: 0.44, sep: false },
      { from: "lv:hard", to: "lv:regular", d: 0, se: 0, sep: false }
    ]
  }
};
