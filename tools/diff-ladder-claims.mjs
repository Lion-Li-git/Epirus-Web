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
 *   `tools/probe-diff-ladder.mjs --pool=1 --pairs=1 --games=1500`（逐局配对；池装配，逐席抽一枚。2026-12-11 起 `--pool` 默认就是 1，命令仍显式写出来留痕）。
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
  const smKey = function (sm) {
    if (!sm) return '-';
    if (sm.p !== undefined) return 'p' + Number(sm.p) + '/s' + (sm.seats | 0) + '/min' + (typeof sm.min === 'number' ? sm.min : 1) + '/' + (sm.ids || []).join('+');
    return 's' + (sm.seats | 0) + '/min' + (typeof sm.min === 'number' ? sm.min : 1) +
      '/' + (sm.ids || []).join('+');
  };
  const seatOf = function (t) {
    const sm = t.scriptMix;
    if (!sm) return '-';
    let out = smKey(sm);
    if (sm.byN) {
      const ks = Object.keys(sm.byN).sort(function (a, b) { return Number(a) - Number(b); });
      out += '|byN:' + ks.map(function (k) { return k + '=>' + smKey(Object.assign({}, sm, sm.byN[k])); }).join(',');
    }
    return out;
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
  sig: 'lv:sparring:champ:0.2:-:5:soft:0:soft:-:-:p0.35/s1/min1/st:mix+st:toolkit|byN:5=>p0.35/s2/min1/st:mix+st:toolkit,6=>p0.35/s2/min1/st:mix+st:toolkit,7=>p0.35/s2/min1/st:mix+st:toolkit,8=>p0.35/s2/min1/st:mix+st:toolkit:roster=13#851843dd1dae;lv:regular:champ:0.1:-:5:soft:1:mid:-:hard=0.5+soft=0.5|else=mid:p0.1/s1/min1/st:toolkit|byN:3=>p0/s1/min1/st:toolkit:roster=25#5627970db312;lv:hard:champ:0.1:0:5:soft:1:hard:-:-:-:roster=12#257b4cfe1ad3',
  source: '2026-12-20 v2.3.33 入 `V2-MINE-ARM-PPO` 后的当前账：池 **25 枚**（`hard 12 ‖ soft 13`；本夜先因代次合格的人席尺退役三枚反弹杀刀件 27→24，再用库件 `V2-MINE-ARM-PPO` 把 `mine` 补回 5/25 ⇒ 24→25），同一把 `makeRuleHuman`，**8 粒 seed 77000..77007 × 1000 局/档 · 三档逐局配对 · 表内 = 差 ±SE(跨 seed)**（生成器 `docs/research/evidence-2026-12-20-seat-vintage/ladder-batch-1220.mjs` ‖ 回填器 `sync-ladder-claims-1220.cjs` ‖ 底稿 `scratch/logs/ladder-batch-1220.jsonl` 与 `-summary.json`）。9 条在册列族 18 个相邻对全部正序且 ≥2σ：2P multi `10.81±0.85`（12.78σ）‖ `6.98±0.58`（12.06σ）；5P multi `10.3±0.61`（16.81σ）‖ `9.09±0.59`（15.31σ）；5P long `9.9±0.51`（19.56σ）‖ `11.41±0.3`（37.42σ）；6P multi `6±0.53`（11.24σ）‖ `8.08±0.58`（13.95σ）；6P long `5.72±0.53`（10.77σ）‖ `11.57±0.49`（23.48σ）；7P multi `6.39±0.33`（19.53σ）‖ `5.95±0.68`（8.72σ）；7P long `5.17±0.6`（8.64σ）‖ `8.54±0.65`（13.24σ）；8P multi `4.39±0.39`（11.32σ）‖ `5.29±0.6`（8.79σ）；8P long `4.05±0.42`（9.62σ）‖ `6.59±0.86`（7.68σ）。最窄的一档 = 上一批的 7.02σ 与本批的 **7.68σ（8P long 普通→简单）**，量级不变。未在册的旁证列族同批量到：2P long `8.2±0.61`（13.46σ）‖ `7.87±0.72`（10.91σ）；3P multi `3.81±0.68`（5.59σ）‖ `7.87±0.78`（10.16σ）；3P long `6.32±0.66`（9.54σ）‖ `9.65±0.36`（26.55σ）。`humanAnchor` 未复算（那一支不吃池成员）‖ `single:*` 未重测（`--pool=0`）。',
  rule: '判"分得开" = |差| ≥ 2σ(配对)（不是 ≥2pt）。行按**档位表声明序**的相邻对记：`from` = 声明里更难那一档，`d` = 人类席夺冠率( to ) − 人类席夺冠率( from ) ⇒ **d 为负 = 实测把这一对的次序翻了**（不是抄错，是记账）。',
  measuredAt: '2026-12-19',
  /* ===== 替身锚（12-08 夜班加，`ship-pool` ⑮ 的一条 clause 读它）=====
   * 为什么要有：12-07 白天强化了一次 `makeRuleHuman`（修 `rodGuard`/`mineArmed` 字段名、HP 与吸取随模式缩放、
   *   1v1 单挑与攒环破局节奏），阶梯的**绝对电平**跟着掉了 6.2 / 17.3 / 23.3pt，而这件事当时只在下面 `source`
   *   那句话里写着 —— 没有任何东西能自动发现"这把尺的替身换了"。这与 12-06 那次"Arena 账不带规则指纹、
   *   26 枚里 10 枚的 arR 静默漂了 11–39pt"是同一类病：**换了尺，读数还在原地被引用**。
   * 钉什么：`1 席替身 vs 4 席整桌 `st:mix``（研究臂，**不吃池成员** ⇒ 换池不会动它）在固定 seed 下的替身夺冠率。
   *   它是 (规则四件套 + policy 特征 + 替身 + `st:mix`) 这四个东西的**联合指纹**：任何一个被改，这个数就会动。
   * 实测：同一条命令连跑 3 次 = 30.0 / 30.0 / 30.0（2026-12-13 重测；旧 28.5 是换尺前）（单次 2.0 秒 ⇒ 放进门里不改变门禁时长量级），所以容差按
   *   "打印精度内相等"取 0.05pt（= 一位小数逐位相同）。
   * ⚠ 红了怎么处置：先分清是"有意的改动"还是"漂移"。有意的 ⇒ 重跑一次、把新值写进这里，并在 CHANGELOG 里
   *   明写"阶梯电平换尺"（历史读数就此变成旧 vintage，别拿来和新数比大小）；无意的 ⇒ 那就是它要抓的东西。 */
  /* 2026-12-19 v2.3.29 阶梯电平换尺：实战脚本去暗珠泄漏 + 去掉跨席位共享记忆，另人类替身不再区分暗珠种；
   * `st:mix` 替身锚由 30.0% 重算为 26.5%（200 局 seed 77000，同命令），旧读数属旧 vintage，不与新数混比。 */
  humanAnchor: {
    cmd: 'node tools/probe-diff-ladder.mjs --tiers=lv:regular --stylearm=st:mix --games=200 --n=5 --mode=multi --seed=77000',
    arm: 'st:mix', games: 200, n: 5, mode: 'multi', seed: 77000,
    win: 26.5, tol: 0.05,
    note: '26.5% = 替身对“整桌全能型”的夺冠率（n=5 · multi · 200 局 · seed 77000）；v2.3.29 脚本公平化换尺后现算仍逐位复现 26.5%。旧 30.0% 属换尺前 vintage，不与本值混比。'
  },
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
  /* ===== v2.3.22（12-17 夜班）：`STYL-MX8CN-P3` 顶掉 hard 带 `PGW64-ECO3` 之后的重测 =====
   * 电平（seed 77000 × 1500 局/档 · rule 替身 · 越低越硬）：2P `34.2/43.4/52.7` ‖ 5P multi `7.0/18.3/25.3` ‖ 5P long `9.6/19.9/32.1`。
   * 六步全部 ≥2σ，且 2P 两步都比 v2.3.21 更宽（`6.20→9.20` ‖ `8.47→9.33`）——原因就在换代本身：
   *   新件在 2P 困难档的人类胜率只有 **25.5%**，被替那枚是 **52.4%**（等于一枚软带件占着 hard 座）。
   * ⚠ 代价要写清：5P 的"普通↔简单"比上批窄了 2~2.5pt（multi `9.20→7.00` ‖ long `14.60→12.13`）。
   *   机制是 `lv:regular` 走 0.5/0.5 按带混抽，hard 带拿到更硬的件 ⇒ 普通档一起变硬，把这一段吃掉一点；
   *   7.00±1.50 = 4.7σ ‖ 12.13±1.59 = 7.6σ，离贴线还远，不构成回退理由。
   * ⚠ 3P（`--pool=1 --n=3`）**不进本账**：它是研究视图读数（multi `3.67±1.80 = 2.0σ` ‖ long `5.40±1.83 = 3.0σ`），
   *   要登记得按 AGENTS §8 开新列族并把 n 与模式写进 `source`。台阶二偏紧的真因见
   *   `docs/research/FINDING-2026-12-16-3p-ladder-attribution.md`——不是强弱带对调，是 `lv:regular` 那一席脚本。 */
  /* ===== v2.3.23（12-17 17:2x）：`T8-2P-G5B-s7` 顶掉 soft 带 `V2-ARMFS-CLEAN` 之后的重测 =====
   * 电平（seed 77000 × 1500 局/档 · rule 替身 · 越低越硬）：2P `34.2/43.5/51.8` ‖ 5P multi `7.0/18.5/23.6` ‖ 5P long `9.6/21.3/30.2`。
   * 六步全部 ≥2σ（`3.3σ–9.5σ`），研究视图 `3P multi` 亦升为 `31.3/41.3/45.5`（`+10.00pt 5.8σ` / `+4.20pt 2.3σ`）、`3P long` `30.1/42.7/46.7`（`7.4σ` / `2.2σ`）。
   * ===== v2.3.24（12-17 22:1x）：用户裁定 3P 关闭普通档脚本席（`lv:regular.scriptMix.byN={3:{p:0}}`）之后，3P 默认命令重测：
   * multi `31.3/38.3/45.5`（7.07±1.73 = 4.1σ / 7.13±1.77 = 4.0σ）；long `30.1/38.5/46.7`（8.40±1.72 = 4.9σ / 8.27±1.79 = 4.6σ）。
   * 5P 行为/读数不变（仍 `7.0/18.5/23.6` 与 `9.6/21.3/30.2`）；2P 不变。 */
  /* ===== 12-19 夜班（v2.3.27 换代：HL-P18HP-s7 顶 P18AW64-MINI-PPO 进 hard）=====
   * 换池动的是 hard 带一枚成员 ⇒ `sigOf` 的 `roster=27#…`（regular 全表）与 `roster=13#…`（hard）两截哈希都变，
   *   而 `roster=14#…`（sparring = soft 带）**逐字没变** —— 这正是这条签名该有的行为：只罚真正换了名单的那一截。
   * 批设计照 12-01 的口径：**8 粒 seed × 1000 局/档 · 逐局配对 · 跨 seed 求 ±SE**（生成器 `scratch/ladder-batch-1219.mjs`）。
   *   ⚠ 12-18 那批写的是 `seed 77000 × 1500 局/档`（单 seed）⇒ 同一条序列的 SE 从 1.2~1.7pt 收到 0.4~0.9pt，
   *     这是**批设计不同**，不是"台阶变陡了"。两批的 d 本身同向同量级（5P multi 困难→普通 10.40 → 10.94）。
   * 六步全过：2P 16.6σ/14.0σ ‖ 5P multi 26.4σ/11.6σ ‖ 5P long 17.6σ/12.8σ（3P 未在册列族：7.9σ/10.2σ ‖ 8.7σ/15.1σ）。
   * `humanAnchor` 复算仍是 30.0（`--stylearm=st:mix` 那一支不吃池成员 ⇒ 换池不动它）‖ `single:*` 未重测（`--pool=0`）。 */
  /* ===== 12-19 23:2x（v2.3.30：简单档 5–8P 最多两席）=====
   * 本批先补上 v2.3.29 脚本公平化后欠跑的 2P/3P/5P 全阶梯，再按本次 `scriptMix.byN` 的实际暴露面补跑 6/7/8P。
   * 批设计保持 **8 粒 seed × 1000 局/档 · 同 seed 跨档逐局配对 · 跨 seed 求 ±SE**；2/3/5P 串行批见
   *   `scratch/logs/ladder-batch-1219.json`，6/7/8P 并行批见 `scratch/logs/ladder-batch-1230-extra.json`。
   * 结果：12 个在册相邻对全部正序且分得开；`humanAnchor` 复算仍 26.5；`single:*` 未重测（`--pool=0`）。 */
  modes: {
    "pool:2p": [
      {
        "from": "lv:regular",
        "to": "lv:sparring",
        "d": 6.98,
        "se": 0.58,
        "sep": true
      },
      {
        "from": "lv:hard",
        "to": "lv:regular",
        "d": 10.81,
        "se": 0.85,
        "sep": true
      }
    ],
    "pool:multi": [
      {
        "from": "lv:regular",
        "to": "lv:sparring",
        "d": 9.09,
        "se": 0.59,
        "sep": true
      },
      {
        "from": "lv:hard",
        "to": "lv:regular",
        "d": 10.3,
        "se": 0.61,
        "sep": true
      }
    ],
    "pool:long": [
      {
        "from": "lv:regular",
        "to": "lv:sparring",
        "d": 11.41,
        "se": 0.3,
        "sep": true
      },
      {
        "from": "lv:hard",
        "to": "lv:regular",
        "d": 9.9,
        "se": 0.51,
        "sep": true
      }
    ],
    "pool6:multi": [
      {
        "from": "lv:regular",
        "to": "lv:sparring",
        "d": 8.08,
        "se": 0.58,
        "sep": true
      },
      {
        "from": "lv:hard",
        "to": "lv:regular",
        "d": 6,
        "se": 0.53,
        "sep": true
      }
    ],
    "pool6:long": [
      {
        "from": "lv:regular",
        "to": "lv:sparring",
        "d": 11.57,
        "se": 0.49,
        "sep": true
      },
      {
        "from": "lv:hard",
        "to": "lv:regular",
        "d": 5.72,
        "se": 0.53,
        "sep": true
      }
    ],
    "pool7:multi": [
      {
        "from": "lv:regular",
        "to": "lv:sparring",
        "d": 5.95,
        "se": 0.68,
        "sep": true
      },
      {
        "from": "lv:hard",
        "to": "lv:regular",
        "d": 6.39,
        "se": 0.33,
        "sep": true
      }
    ],
    "pool7:long": [
      {
        "from": "lv:regular",
        "to": "lv:sparring",
        "d": 8.54,
        "se": 0.65,
        "sep": true
      },
      {
        "from": "lv:hard",
        "to": "lv:regular",
        "d": 5.17,
        "se": 0.6,
        "sep": true
      }
    ],
    "pool8:multi": [
      {
        "from": "lv:regular",
        "to": "lv:sparring",
        "d": 5.29,
        "se": 0.6,
        "sep": true
      },
      {
        "from": "lv:hard",
        "to": "lv:regular",
        "d": 4.39,
        "se": 0.39,
        "sep": true
      }
    ],
    "pool8:long": [
      {
        "from": "lv:regular",
        "to": "lv:sparring",
        "d": 6.59,
        "se": 0.86,
        "sep": true
      },
      {
        "from": "lv:hard",
        "to": "lv:regular",
        "d": 4.05,
        "se": 0.42,
        "sep": true
      }
    ],
    "single:multi": [
      {
        "from": "lv:regular",
        "to": "lv:sparring",
        "d": 0.06,
        "se": 0.36,
        "sep": false
      },
      {
        "from": "lv:hard",
        "to": "lv:regular",
        "d": 0,
        "se": 0,
        "sep": false
      }
    ],
    "single:long": [
      {
        "from": "lv:regular",
        "to": "lv:sparring",
        "d": 0.51,
        "se": 0.44,
        "sep": false
      },
      {
        "from": "lv:hard",
        "to": "lv:regular",
        "d": 0,
        "se": 0,
        "sep": false
      }
    ]
  }
};