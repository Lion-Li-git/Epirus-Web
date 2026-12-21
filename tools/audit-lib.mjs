/* Epirus 冠军体检**指标库**（v1.5.18）—— `champ-audit.mjs`（打印表格）与
 * `promote-champion.mjs`（换冠军时的**阻断条件**）共用同一份实现。
 *
 * 为什么抽出来（第三方复核 §7-4(1)）：那套"打架活跃度"指标（B 伤害/局、C 盾/局与平局率、
 * E 被动场架势率、F 活跃场进攻率）此前只在 `champ-audit.mjs` 里**算完就打印**，
 * 而 `promote-champion.mjs` 要拿它当门槛就必须再写一遍 —— 那正是这个项目栽过四次的
 * "两处各写一遍"（v1.3.59/v1.4.8/v1.4.14/v1.5.2）。这里只有一份。
 *
 * 指标口径（都别改，改了历史读数就不可比）：
 *   · A 考卷：canonical 多人 3 血考卷 1st%（外部脚本对手；**可被"熬"骗**）
 *   · B 自对局（5 座同一冠军）：伤害/局、cost≥3 落地伤害/局、零伤害率、平局率、平均回合
 *   · C 病理：全息屏障施放/局（>2 ⇒ 互套盾风险）
 *   · D 反弹墙：长程 5 血 4 座纯反弹（`--mode=long --field=reflectwall`）
 *   · E 被动场架势率 / F 活跃场进攻率：0 号座固定为"只ジ"或"每回合进攻"，其余 4 座被测冠军
 *   · G 有效技能数：**非ジ** 成功出手分布的 `exp(熵)`（第三方复核 §7-4(1) 建议加的列）。
 *     ⚠️ **样本敏感**（v1.5.18 实测，同一个冠军 eco-34）：n5=3.08 / n10=2.99 / n20=4.24 / n40=4.54 /
 *     n80=4.21 / n160=4.21 —— 罕见技能没出现时熵被低估 ⇒ **要拿它当门槛就必须 n≥20**。
 *     `champ-audit` 默认 20 局、`promote-champion` 默认 20 局都是为这个（后者原先 10，已改）。
 */
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import { dirname, join, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const CORE = ['js/core/rules.js', 'js/core/state.js', 'js/core/resolve.js', 'js/core/play.js',
  'js/train/policy.js',
  /* 10-30 晚：冠军包 2.0 的浏览器侧打分器（v:91 容器 ⇒ EpirusPolicy2；v7 路径一行未动）。
     量具与产品跑同一份，`tools/proto2/browser-parity.mjs` 逐位对账的就是这两个实现。 */
  'js/train/policy2.js',
  'js/train/bots.js', 'js/train/evo.js',
  /* §E590 池抽签：产品与量具跑**同一份**（契约 `docs/POOL-CONTRACT.md` §3 ⇒ 这里的顺序就是 `index.html` 里的加载顺序）*/
  'js/pool-draw.js'];

export function sandbox(root) {
  const R = root || ROOT;
  const sb = { console, Math, JSON, Object, Array, Number, String, Error, Infinity, isNaN, parseInt, parseFloat, Date, window: {} };
  sb.globalThis = sb;
  for (const f of CORE) vm.runInNewContext(readFileSync(join(R, f), 'utf8'), sb, { filename: f });
  return sb.window;
}

/** 「人类形状」原型表（§E590 从 `tools/probe-human-seat.mjs` 抽出来 —— 池的新尺要用**同一组**原型，
 *   否则"池形态下人类那一席"与"单包形态下人类那一席"读的不是同一件事，两个数不能并排看）。
 *   ⚠ 全部走 `bots.js` 的现成实现，不抄第二份、**也不写兜底链**（兜底链会把"名字写错"伪装成"这个原型就是不赢"
 *   —— 本仓比较器假通过的老账）。调用方必须像 `probe-human-seat` 那样先逐个 `typeof === 'function'` 校验。 */
export function humanPrototypes(B) {
  return [
    ['全程刷反弹', B.pickReflectSpam, 'reflectspam'],
    ['全程只防御', B.pickDefend, 'defend'],
    ['只攒不打(农民)', B.pickFarmer, 'farmer'],
    ['只枪压制', B.pickGunSpam, 'gunspam'],
    ['规则理解·自适应', B.pickAdaptive, 'adaptive'],
    ['攒钱+反弹(会玩)', function (st, pid, legal) {
      const me = st.p[pid] || {};
      let oppMaxEp = 0;
      for (let i = 0; i < st.p.length; i++) if (i !== pid && st.p[i] && st.p[i].hp > 0) oppMaxEp = Math.max(oppMaxEp, st.p[i].ep || 0);
      /* 2026-12-20 拆开原死兜底：零威胁/已够放大雷(ep≥5)/血厚攒钱期走 pickDeepSaver，其余威胁回合走 pickReflectSpam。 */
      if (oppMaxEp === 0 || (me.ep || 0) >= 5 || ((me.hp || 0) >= 2 && (me.ep || 0) >= 3)) {
        return B.pickDeepSaver(st, pid, legal);
      }
      return B.pickReflectSpam(st, pid, legal);
    }, 'deepsaver+reflect'],
    ['重火力+反弹', function (st, pid, legal) {
      const me = st.p[pid] || {};
      let oppMaxEp = 0;
      for (let i = 0; i < st.p.length; i++) if (i !== pid && st.p[i] && st.p[i].hp > 0) oppMaxEp = Math.max(oppMaxEp, st.p[i].ep || 0);
      /* 2026-12-20 拆开原死兜底并修复 ep=0 死锁：有重火力预算(ep≥2)走 pickHeavyFire；零威胁或血厚奇数回合攒气至 ep=2，否则刷反弹过渡。 */
      if ((me.ep || 0) >= 2) return B.pickHeavyFire(st, pid, legal);
      if (oppMaxEp === 0 || ((me.hp || 0) >= 2 && (st.round % 2 === 1))) {
        const byKey = {}; legal.forEach(function (l) { byKey[l.key] = l; });
        if (byKey.ji && byKey.ji.affordable) return 'ji';
      }
      return B.pickReflectSpam(st, pid, legal);
    }, 'heavyfire+reflect']
  ];
}

export function mulberry32(a) {
  return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** v1.5.255（DS）：从源码里抽一个**可能嵌套**的 JSON 对象字面量（花括号配平 + 字符串/转义状态机）。
 *
 * 为什么必须替换懒惰正则 `(\{[\s\S]*?\})`：它在**第一个** `}` 就停 ⇒ 对象里一旦有嵌套
 * （v1.5.226 给 META 加了 `recipe.env` 这种嵌套）就被**截断**，`JSON.parse` 抛
 * `Expected double-quoted property name`。
 * 实测形状（本班撞上）：`tools/promote-champion.mjs` 读**线上槽**必崩，而读训练产物 `.bak`
 * （平铺 meta）正常 ⇒ 这个 bug **只在线上包上出现**，恰好是最该能读的那一个
 * （Qoder 09-26 交接把它记成"隐患账"，本班正面撞上）。
 * ⚠️ 本函数是**唯一**一份这种抽取；新增读 META/嵌套 JSON 的地方一律调它，不要再写正则。 */
export function extractJsonObject(src, marker, avoid) {
  const s = String(src);
  let from = 0;
  for (;;) {
    const i = s.indexOf(marker, from);
    if (i < 0) return null;
    /* `avoid`：命中的 marker 后面**紧跟**这个串就跳过。
     * 为什么需要它（实测形状）：`EPIRUS_CHAMPION_3P_META` **写在 `_3P` 前面**（两个槽都在文件第 2/3 行），
     * 而 `_META` 里含 `_3P` ⇒ 不跳过就会把**元数据当成权重包**抽出来（本仓栽过的同一形状）。 */
    if (avoid && s.startsWith(avoid, i + String(marker).length)) { from = i + 1; continue; }
    const start = s.indexOf('{', i + String(marker).length);
    if (start < 0) return null;
    let depth = 0, inStr = false, esc = false;
    for (let k = start; k < s.length; k++) {
      const c = s[k];
      if (inStr) {
        if (esc) esc = false;
        else if (c === '\\') esc = true;
        else if (c === '"') inStr = false;
        continue;
      }
      if (c === '"') { inStr = true; continue; }
      if (c === '{') depth++;
      else if (c === '}') { depth--; if (depth === 0) return s.slice(start, k + 1); }
    }
    return null;   // 没配平 ⇒ null（调用方自己决定响亮失败，不要静默给半截）
  }
}

/** v1.5.255（DS）：解析包 META。**严格优先**；只在严格失败时，对**已知的手改缺陷**做一次"只补引号"的修复，
 * 并且**响亮报告**（绝不静默 —— 静默容错比崩溃更危险）。
 *
 * 实测缺陷（两个线上槽都有，红线文件我无权改）：
 *   `js/bundled-champion-3p.js` 的 META 在 `...","rulesFingerprint":"ebdbff36",fingerprintRefresh:"..."` 处
 *   **少了 `fingerprintRefresh` 的起始引号**（position 311）；
 *   `js/bundled-champion.js` 的 META 在 `..."examGateOk":true,"examA…` 处同类（position 453）。
 *   ⇒ 任何 `JSON.parse(meta)` 的工具在**线上槽**上必崩（Qoder 09-26 交接把它记成"隐患账"，本班正面撞上）。
 * 修复规则：只把 `,key:` 形状里的**裸键名**补上引号，**不猜内容、不改值**；修完仍解析不了就**抛原来的错**。 */
export function parseMetaTolerant(json, label) {
  try { return { meta: JSON.parse(json), repaired: [] }; }
  catch (e) {
    const bad = [];
    /* ⚠️ 替换必须**把吃掉的那条引号还回去**：匹配到的是 `,key:"`（含**值**的开引号），
     * 第一版我写成 `sep + '"' + key + '":'` ⇒ 值就变成裸的 `v1.5.174：…`（实测报
     * `Unexpected token 'v'`）——"修引号"的代码自己吃引号，正是本班这条线的主题。 */
    const fixed = String(json).replace(/([,{])\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*:\s*"/g,
      function (m, sep, key) { bad.push(key); return sep + '"' + key + '":"'; });
    if (!bad.length) throw e;                          // 不是这个已知缺陷 ⇒ 原样抛（不许瞎修）
    let out;
    try { out = JSON.parse(fixed); } catch (e2) { throw e; }   // 修不好 ⇒ 抛**原来的**错（别用第二个错盖住第一个）
    /* ⚠ v1.5.288 之后这里加过一条教训，10-03 夜班又被同一句话绊到（§E261）：**警告文本不许硬说"源文件是红线包"** ——
     * 门 D168 拿 `{"a":1,broken:"v"}` 这种**合成夹具**调用本函数时也会走到这一行，
     * 于是整轮认证的输出里出现"红线包损坏 ⇒ 请用户裁定"这种**不存在**的生产缺陷。
     * ⇒ 现在按 label 分岔：只有真的 `js/bundled-champion*` 才念那句；其余一律说清"这是测试/中间产物，不是线上槽"。 */
    const isShipped = /^js[\/\\]bundled-champion/.test(String(label || ''));
    console.warn('⚠ ' + (label || 'META') + ' 的 JSON **损坏**：' + bad.join(', ') + ' 缺起始引号 ⇒ 本工具已按'
      + '「只补引号」修复后继续。'
      + (isShipped
        ? '⚠️ **线上槽文件**损坏（`js/bundled-champion*.js`）⇒ 是否修文件由用户裁定（v1.5.256 已修过一次 ⇒ 若再现说明有人手改过包）。'
        : '（调用者不是线上槽文件 ⇒ 这是测试夹具或中间产物，不是生产缺陷；两个真线上槽由门 D168 的 ③ 腿直接读并核过。）'));
    return { meta: out, repaired: bad };
  }
}


export function loadChamp(W, file, root) {
  /* ⚠ 绝对路径必须**原样用**：`root || ROOT` 这种写法下，调用方传 `root=''` 也会被判成"没传"⇒ 绝对路径被拼到仓库根后面
   *   （实测 `D:\...\same.js` 变成 `D:\code\Epirus-Web\C:\Users\...` 的 ENOENT）。
   *   后果比报错更坏：拿临时目录里的包做"读不出必须点名 + 非零退出"的用例时，它会**因为拼接错误而红**，
   *   也就是"结果对、理由错"的用例（本仓最怕的形状之一）。 */
  const R = isAbsolute(file) ? '' : (root || ROOT);
  const src = readFileSync(join(R, file), 'utf8');
  const m = /EPIRUS_CHAMPION_3P\s*=\s*(\{[\s\S]*?\})\s*;/.exec(src);
  /* v1.5.171（§N31 实测到的读不出）：`train-best` 的 band-save 与 2P 槽产物用的是 **2P 外壳**
   * （`window.EPIRUS_CHAMPION = {...}`），本函数原本只认 `_3P` ⇒ `champ-audit` 对这些文件整行打"(读不出冠军包)"，
   * 而同一批文件 `js/champion-pack.js` 的 `extract` 能吃下（D110）——**两个读取口不同源**就是本仓的老病。
   * 这里只在 3P 外壳缺席时退回，且**必须避开 `EPIRUS_CHAMPION_META`**（它先出现，贪婪匹配会把账当包）。 */
  if (!m) {
    const m2 = /(?:^|\n)[\w.]*EPIRUS_CHAMPION(?!_3P|_META)\s*=\s*(\{[\s\S]*?\})\s*;/.exec(src);
    if (!m2) return null;
    return W.EpirusPolicy.unpack(JSON.parse(m2[1]), true);
  }
  /* v7：测量工具必须能读历史形状（v5/v6）——**保持原生形状**读取，不要嵌入：
   * 嵌入会把形状变成 v7，chooser 就切到候选口径，历史基线分复现不了。 */
  return W.EpirusPolicy.unpack(JSON.parse(m[1]), true);
}

/* ===== 对手表定标 + 指纹（2.0 那两把尺共用 · 千问 · 10-29 11:2x） =====
 * 为什么必须**同源**而不各抄一份：`profile2` 要把臂的夺1放进 `ladder` 那条"30 枚单技能固定打法"的阶梯里排名次，
 *   而两把尺只有在**同一张对手表**上跑才可比。第一版两边各写一遍 `buildPoolSeeded` ⇒ 任何一边改了种子或混合函数
 *   都不会报错，只会安静地把名次算歪（本仓最怕的"看着有数、其实量的是空气"那一族）。
 *   ⇒ 指纹（`poolFingerprint`）因此是**可比的**：不一致就是"锚过期"，而不是"两份哈希实现不同"。
 * ⚠ 这里的 mulberry 与上面 `mulberry32` **不是同一个流**（`>>> 0` vs `| 0`、最后一步 `+` vs `^`），
 *   所以不许换用：换了种子同一、池子就不同，`profile2`/`ladder` 在册的读数全部作废。 */
export function poolMulberry(seedVal) {
  let a = seedVal >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** 只在造表期间临时顶掉 `Math.random`，出来立刻还原（`T.buildOpps` 内部直接用它，没有种子形参）。 */
export function buildPoolSeeded(T, refParams, seedVal, aggr = 0.05) {
  const real = Math.random;
  try { Math.random = poolMulberry(seedVal); return T.buildOpps(refParams, aggr); } finally { Math.random = real; }
}
/** 冠军池名册（**单一来源**）：`champion-map/data/page/pool-members.tsv` 的 id/wid/path/tier 四列。
 *  训练侧入口闸（"拿在册成员当 `--up` 必须带 payoffW"）与逐局可得性量具都吃它 ⇒ 别再复抄列序。
 *  读不到就抛（不许静默当成"池是空的"：那会让入口闸形同虚设）。 */
export function readChampPool(root) {
  const f = join(root || ROOT, 'champion-map/data/page/pool-members.tsv');
  let txt;
  try { txt = readFileSync(f, 'utf8'); } catch (e) { throw new Error('读不到冠军池名册：' + f + '（' + String(e && e.message).slice(0, 60) + '）'); }
  const lines = txt.split('\n').map((s) => s.replace(/\r/g, '')).filter(Boolean);
  const head = lines[0] ? lines[0].split('\t') : [];
  const at = (c) => head.indexOf(c);
  for (const c of ['id', 'path', 'tier']) if (at(c) < 0) throw new Error('pool-members.tsv 缺列 ' + c + '：' + head.join(','));
  const wIx = at('wid');
  return lines.slice(1).map((l) => {
    const c = l.split('\t');
    return { id: c[at('id')], path: c[at('path')], tier: c[at('tier')], wid: wIx >= 0 ? (c[wIx] || '') : '' };
  });
}
/** 覆盖每个对手的**全部数值字段 + 键名**（只数前 6 条会在"脚本型对手没有 params"时退化成名字列表）。 */
export function poolFingerprint(PL) {
  let h = 2166136261, nums = 0;
  const mix = (s) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } };
  for (const o of PL) {
    mix('name=' + (o.name || '') + '|');
    const walk = (v, depth) => {
      if (depth > 3 || v == null) return;
      if (typeof v === 'number') { nums++; mix('n' + Math.round(v * 1e6)); return; }
      if (typeof v !== 'object') { mix('s' + String(v)); return; }
      if (Array.isArray(v)) { mix('[' + v.length); for (const q of v) walk(q, depth + 1); mix(']'); return; }
      for (const k of Object.keys(v).sort()) { mix('{' + k); walk(v[k], depth + 1); mix('}'); }
    };
    walk(o, 0);
  }
  return (h >>> 0).toString(16) + '/' + nums;
}

/* A. 外部考卷（沿用 canonical eval-5p，默认 20 局） */
export function exam(file, extra, EXG, root) {
  const R = root || ROOT;
  const r = spawnSync(process.execPath, ['tools/eval-5p.mjs', String(EXG), '5', '77000', file].concat(extra || []), { cwd: R, encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  const m = /\[(?:冠军|消融[^\]]*)\]\s*1st=([\d.]+)%/.exec(out);
  const c3 = /cost>=3 出手占比=([\d.]+)%/.exec(out);
  const st = /严胜=([0-9.]+)%/.exec(out);
  const ti = /并列=([0-9.]+)%/.exec(out);
  return { first: m ? Number(m[1]) : null, cost3: c3 ? Number(c3[1]) : null,
    strict: st ? Number(st[1]) : null, tie: ti ? Number(ti[1]) : null };
}

/* B/C/G. 自对局：5 座同一冠军 */
export function selfPlay(W, params, mode, GAMES) {
  /* v7（v1.5.19）：改为**调用训练侧的单一真源**（`js/train/evo.js` 的 `mirrorHealth`）。
   * 为什么必须共用：训练侧现在用同一套指标做**换冠军的健康门槛**（G/平局/回合），
   * 两边各写一遍就会出现"门槛过了、体检不过"的常态（docs/METHODOLOGY.md 第 13 条）。
   * 返回字段与旧实现逐字一致（dmgPerGame/heavyPerGame/holoPerGame/zeroRate/drawRate/rounds/effSkills/distinctKeys）。 */
  return W.EpirusTrainer.mirrorHealth(params, GAMES || 20, 5, mode === 'long' ? 'long' : 'multi');
}

/* E/F：**对手活跃度**对冠军行为的影响（v1.5.14 加，起因是用户实测"集体防御"）。
 * 0 号座用"被动（只ジ）"或"活跃（每回合进攻）"的固定策略，其余 4 座都是被测冠军 ⇒ 量 AI 座的架势/进攻占比。 */
/* ===== E 新口径（v1.5.26，用户裁定）=====
 * 用户原话："有人攒 ji 而自己也攒并没有什么问题；当初是有人攒 ji，结果冠军就一直出防御类技能，感觉非常奇怪。
 * 并不是说不能出防御，特定情况下反而要出（比如看到对手攒到 5 ji 时防一下大雷），但总不能每回合都这样。"
 * ⇒ 旧口径（摆架势回合占比 > 85% 即判病）会**误伤合理防御**。新口径两条：
 *   ① `noThreatStanceRate`：**对手还没有威胁**（ep < 5，大雷门槛）的那些回合里，摆架势的占比；
 *   ② `maxRun`：**最长连续摆架势**回合数（"总不能每回合都这样"）。
 * 纯函数（入参是每回合每座位的出招记录 + 每回合的威胁标志），便于守门做行为断言。 */
export function stanceProfile(rows, threatByRound) {
  const bySeat = {};
  let noThreatTot = 0, noThreatStance = 0, maxRun = 0, stanceTot = 0;
  for (const r of rows) {
    const th = !!(threatByRound && threatByRound[r.round]);
    if (!th) { noThreatTot++; if (r.stance) noThreatStance++; }
    if (r.stance) stanceTot++;
    const st = bySeat[r.seat] || { run: 0, last: -2, max: 0 };
    if (r.stance) {
      st.run = (st.last === r.round - 1) ? st.run + 1 : 1;
      if (st.run > st.max) st.max = st.run;
    } else st.run = 0;
    st.last = r.round;
    bySeat[r.seat] = st;
    if (st.max > maxRun) maxRun = st.max;
  }
  /* `maxNoThreatRun`：**只在"无威胁"回合里**数连续摆架势 —— 实测 `maxRun`（不区分威胁）没有区分度：
   * 所有会打环的冠军后期都是 56~59 连摆，因为那时对手早就攒过 5 ジ（防大雷是**合理**的）。 */
  const bySeatN = {};
  let maxNoThreatRun = 0;
  for (const r of rows) {
    const th = !!(threatByRound && threatByRound[r.round]);
    const st = bySeatN[r.seat] || { run: 0, last: -2, max: 0 };
    if (r.stance && !th) {
      st.run = (st.last === r.round - 1) ? st.run + 1 : 1;
      if (st.run > st.max) st.max = st.run;
    } else if (!r.stance) st.run = 0;
    if (!th) st.last = r.round; else st.last = -2;   // 有威胁的回合会打断"无威胁连摆"
    bySeatN[r.seat] = st;
    if (st.max > maxNoThreatRun) maxNoThreatRun = st.max;
  }
  return {
    rounds: rows.length, maxRun: maxRun, maxNoThreatRun: maxNoThreatRun,
    noThreatRounds: noThreatTot,
    noThreatStanceRate: noThreatTot ? noThreatStance / noThreatTot : 0,
    stanceRate: rows.length ? stanceTot / rows.length : 0
  };
}


/**
 * Return all skill keys capable of piercing or breaking reflect/defense guards.
 * Includes static `sd.pierce` flags plus `cannon` (resolve R66 hard pierce) and `laserEye` (guard void / 1 dmg).
 */
export function pierceKeysOf(R) {
  const seen = new Set();
  const out = [];
  for (const sd of (R && R.skills) || []) {
    const pp = sd.pierce || {};
    if (pp.reflect || pp.defense || sd.key === R.SK.CANNON || sd.key === R.SK.LASER_EYE) {
      if (!seen.has(sd.key)) { seen.add(sd.key); out.push(sd.key); }
    }
  }
  return out;
}

/** Whether `key` can pierce or void `defense` (used by G5 pure-guard break attribution). */
export function isDefPierceOrBreakKey(R, key) {
  const card = R && R.byKey && R.byKey[key];
  return !!((card && card.pierce && card.pierce.defense) || (R && R.SK && (key === R.SK.CANNON || key === R.SK.LASER_EYE)));
}

/* ===== v1.5.28（第三方复核 §3-1/§4-2b，用户裁定先做 1+2）：**反弹墙探针** =====
 * 与 champ-audit 的 D 列同口径（4 席 `reflectspam`、长程 5 血、每局轮座）。
 * 为什么必须单独测：v1.5.27 的冠军在**自对局**里激光剑命中 20 次（自对局根本测不出这个病），
 * 但在**反弹墙**里一枪未发 ⇒ D 列 85%→0%。门槛必须量在"墙"上，不能量在自对局上。 */
export function reflectWall(W, params, mode, GAMES) {
  const R = W.EpirusRules, S = W.EpirusState, Play = W.EpirusPlay, T = W.EpirusTrainer, Bots = W.EpirusBots;
  const G = GAMES || 20, N = 5;
  const wall = Bots.pickReflectSpam;
  const pierceKeys = pierceKeysOf(R);
  const landByKey = {};
  const voidByKey = {};
  let dmg = 0, rounds = 0, zeroGames = 0;
  for (let g = 0; g < G; g++) {
    const st = S.createState(mode === 'long' ? 'long' : 'multi', { next: mulberry32(7300 + g) }, N);
    const seat = g % N;                          // 轮座：每局冠军坐不同座位
    const ch = [];
    for (let pid = 0; pid < N; pid++) ch.push(pid === seat ? T.policyChooserN(params, 0.15) : wall);
    Play.autoGameN(st, ch);
    let gd = 0;
    for (const e of st.events) {
      if (e.type === 'damage' && e.via) {
        const dShare = (Array.isArray(e.sourceShares) && e.sourceShares.length)
          ? (e.sourceShares.indexOf(seat) >= 0 ? 1 / e.sourceShares.length : 0)
          : (e.source === seat ? 1 : 0);
        if (dShare > 0) {
          dmg += e.amt * dShare; gd += e.amt * dShare;
          landByKey[e.via] = (landByKey[e.via] || 0) + dShare;
        }
      } else if (e.type === 'voided' && e.by === R.SK.LASER_EYE) {
        const lShare = (Array.isArray(e.byPids) && e.byPids.length)
          ? (e.byPids.indexOf(seat) >= 0 ? 1 / e.byPids.length : 0)
          : (e.byPid === seat ? 1 : 0);
        if (lShare > 0) {
          // 激光眼破除反弹/防御虽不直接产生 HP 伤害事件，但属于有效的破墙命中
          landByKey[R.SK.LASER_EYE] = (landByKey[R.SK.LASER_EYE] || 0) + lShare;
          voidByKey[R.SK.LASER_EYE] = (voidByKey[R.SK.LASER_EYE] || 0) + lShare;
        }
      }
    }
    if (gd === 0) zeroGames++;
    rounds += st.round;
  }
  let pierceLand = 0;
  for (const k of pierceKeys) pierceLand += (landByKey[k] || 0);
  return {
    games: G, dmgPerGame: dmg / G, rounds: rounds / G, zeroDamageRate: zeroGames / G,
    landByKey: landByKey, voidByKey: voidByKey, pierceKeys: pierceKeys, pierceLand: pierceLand
  };
}

/* ===== v1.5.29：**环墙行为探针**（用户实测逼出来的）=====
 * 用户原话："实际上我用聚能环的时候原本的 v7press-36 也没有做任何动作打断我"。
 * 而 `--field=ringwall` 只报**胜率** ⇒ 85.5% 完全可能是靠"熬赢"而不是靠"打断"。
 * 这条探针量的是**行为**：面对 4 席 ringspam，冠军
 *   ① 打中开环者多少次（`damage` 且 `source === seat`）；
 *   ② 用了几次小雷（`action` 且 key === miniT，N6/R10 里唯一能直接打掉环的卡）；
 *   ③ 让开环者被作废了几次（`voided`）。
 * 「会打断」的判据 = ②>0 或 ①达到足够量级 —— 胜率高低不代表会打断。 */
export function ringWallProbe(W, params, mode, GAMES) {
  const R = W.EpirusRules, S = W.EpirusState, Play = W.EpirusPlay, T = W.EpirusTrainer, Bots = W.EpirusBots;
  const G = GAMES || 20, N = 5;
  const wall = Bots.pickRingSpam || Bots.pickFarmer;
  let dmg = 0, miniT = 0, voided = 0, voidedByMe = 0, hitsByKey = {}, rounds = 0;
  for (let g = 0; g < G; g++) {
    const st = S.createState(mode === 'long' ? 'long' : 'multi', { next: mulberry32(8100 + g) }, N);
    const seat = g % N;
    const ch = [];
    for (let pid = 0; pid < N; pid++) ch.push(pid === seat ? T.policyChooserN(params, 0.15) : wall);
    Play.autoGameN(st, ch);
    for (const e of st.events) {
      if (e.type === 'action' && e.pid === seat && e.outcome === 'ok' && e.key === R.SK.MINI_T) miniT++;
      if (e.type === 'damage' && e.source === seat) {
        dmg += e.amt || 0;
        if (e.via) hitsByKey[e.via] = (hitsByKey[e.via] || 0) + 1;
      }
      /* v1.5.38（复核 §5-5）：验收要看的第二栏 —— **由我造成的作废**（`byPid === 我`）。
       * 旧工具只数 `voided` 总数（含别人造成的），而 §5-1 修好后事件里才有 `byPid`。 */
      if (e.type === 'voided' && e.pid !== seat) voided++;
      if (e.type === 'voided' && e.byPid === seat) voidedByMe++;
    }
    rounds += st.round;
  }
  return { games: G, dmgPerGame: dmg / G, hitsByKey: hitsByKey, miniTCasts: miniT,
    voidedWallSeats: voided, voidedByMe: voidedByMe, rounds: rounds / G };
}

export function fieldRate(W, params, kind, mode, GAMES) {
  const R = W.EpirusRules, S = W.EpirusState, Play = W.EpirusPlay, T = W.EpirusTrainer;
  const G = GAMES || 10;
  const STANCE = [R.SK.GUARD, R.SK.REFLECT, R.SK.BAGUA, R.SK.JINSHIELD, R.SK.PROTO];
  const ATK = [R.SK.GUN, R.SK.SWORD, R.SK.SNIPE, R.SK.TANK, R.SK.RAILGUN, R.SK.DRAIN];
  let stance = 0, atk = 0, tot = 0, rds = 0;
  let noThreatRounds = 0, noThreatStance = 0, maxRun = 0, maxNoThreatRun = 0, stanceRows = 0, rowTot = 0;
  for (let g = 0; g < G; g++) {
    const st = S.createState(mode, { next: mulberry32(5100 + g) }, 5);
    const r = mulberry32(6100 + g);
    const human = (kind === 'active')
      ? function (state, pid, legal) {
        const a = legal.filter(function (x) { return x.affordable && ATK.indexOf(x.key) >= 0; });
        if (a.length) { const o = S.opponentsOf(state, pid); return { key: a[0].key, target: o[Math.floor(r() * o.length)] }; }
        return { key: R.SK.JI };
      }
      : function () { return { key: R.SK.JI }; };
    const ch = [human];
    for (let i = 1; i < 5; i++) ch.push(T.policyChooserN(params, 0.15));
    Play.autoGameN(st, ch);
    /* 重建回合：每回合每玩家最多一条 `action` 事件（`round` 字段不是所有事件都有，故不能用它）。
     * 威胁判据 = 该回合开始时**被动座位（pid 0）**的累计 ep ≥ 5（大雷门槛）—— 他只会出ジ，所以是单调增的。 */
    const rows = [], threat = {};
    let seen = {}, cur = -1, ep0 = 0, pending = [];
    const flush = function () { for (const q of pending) rows.push({ seat: q.seat, round: cur, stance: q.stance }); pending = []; };
    for (const e of st.events) {
      if (e.type === 'ep' && e.pid === 0 && e.delta > 0) ep0 += e.delta;
      if (e.type === 'action') {
        if (seen[e.pid] !== undefined) { flush(); seen = {}; cur++; }
        else if (cur < 0) cur = 0;
        seen[e.pid] = true;
        if (e.pid > 0 && e.outcome === 'ok') {
          tot++;
          const isStance = STANCE.indexOf(e.key) >= 0;
          if (isStance) stance++;
          else if (ATK.indexOf(e.key) >= 0) atk++;
          pending.push({ seat: e.pid, stance: isStance });
        }
      }
      threat[cur] = ep0 >= 5;
    }
    flush();
    const prof = stanceProfile(rows, threat);
    rowTot += prof.rounds; stanceRows += Math.round(prof.stanceRate * prof.rounds);
    noThreatRounds += prof.noThreatRounds;
    noThreatStance += Math.round(prof.noThreatStanceRate * prof.noThreatRounds);
    if (prof.maxRun > maxRun) maxRun = prof.maxRun;
    if (prof.maxNoThreatRun > maxNoThreatRun) maxNoThreatRun = prof.maxNoThreatRun;
    rds += st.round;
  }
  return {
    stance: tot ? stance / tot : 0, atk: tot ? atk / tot : 0, rounds: rds / G,
    /* v1.5.26 新增（E 新口径） */
    noThreatStanceRate: noThreatRounds ? noThreatStance / noThreatRounds : 0,
    maxStanceRun: maxRun, maxNoThreatRun: maxNoThreatRun, stanceRateRounds: rowTot ? stanceRows / rowTot : 0,
    noThreatRounds: noThreatRounds
  };
}

/* ===== v1.5.71（第五轮复核 §4-2）：**狙击场探针** =====
 * 病（复核 §3-1/§3-2）：池里没有任何对手会瞄人 ⇒ "狙击专精"在满分环境里像无解卡（v17-146 夺冠 30%），
 * 而给它加上一条"谁用狙击就瞄谁"的规则后立刻 0% ⇒ 那**不是强卡，是没人瞄人**。
 * 判据必须是**行为**：冠军会不会把攻击用在"真正的威胁"身上。
 *
 * ⚠️ 判别力（这是我上一轮 `ringWallProbe` 犯过的错，先写清楚）：**4 席全是狙击手时**
 * "命中狙击手的比例"恒等于 ~1（**没有任何判别力**）。所以默认场是**混合场**：
 *   `mixed`（默认）= 1 席狙击 + 3 席被动（只攒不还手）⇒ 冠军的落地攻击里命中狙击手的比例
 *   在"均匀乱打"下期望 **25%**，判据才分得出"会瞄"（≥40%）与"不会瞄"。
 *   `wall` = 4 席狙击 ⇒ 只量**生存/胜率**（4 打 1 极难，别拿胜率当靶向判据）。
 *
 * ⚠️ 口径与限制（不许含糊）：`action` 事件**不带目标**（state.js:156 只有 pid/key/outcome），
 * "指向谁"只能按伤害事件（`damage.to` + `damage.source`）归因 ⇒ 只统计**命中**的，被挡掉/被无效的
 * 尝试不计 ⇒ 这是**下界**（真实瞄准率 ≥ 它）。归因字段是 `source`（**不是** `from`，曾猜错）。
 * 命名同 `reflectWall`/`ringWallProbe`：探针只报数，阈值由调用方定（**先量基线**）。 */
export function attackAttribution(events, seat) {
  const byTarget = {}, byTargetDmg = {}; let total = 0, dmg = 0;
  for (const e of (events || [])) {
    if (e.type !== 'damage') continue;
    if (e.source !== seat) continue;
    if (!e.via) continue;              // 无 via = 非技能伤害（梦魇/挑衅违约）⇒ 不算"出手瞄准"
    total++; dmg += (e.amt || 0);
    byTarget[e.to] = (byTarget[e.to] || 0) + 1;
    byTargetDmg[e.to] = (byTargetDmg[e.to] || 0) + (e.amt || 0);
  }
  return { total: total, dmg: dmg, byTarget: byTarget, byTargetDmg: byTargetDmg, targets: Object.keys(byTarget).length };
}
export function sniperField(W, params, mode, GAMES, kind) {
  const S = W.EpirusState, Play = W.EpirusPlay, T = W.EpirusTrainer, Bots = W.EpirusBots;
  const G = GAMES || 20, N = 5;
  const sniper = Bots.pickSnipeSpam, passive = Bots.pickFarmer;
  const K = (kind === 'wall') ? 'wall' : 'mixed';
  let hitsOnSniper = 0, hitsOnOthers = 0, attacks = 0, dmgToSniper = 0, takenFromSniper = 0, dealt = 0;
  let alive = 0, wins = 0, rounds = 0;
  const spreadHist = {};
  for (let g = 0; g < G; g++) {
    const st = S.createState(mode === 'long' ? 'long' : 'multi', { next: mulberry32(9100 + g) }, N);
    const seat = g % N;                                  // 冠军座位逐局轮换
    const sn = (g + 2) % N;                              // 混合场的狙击席 ≠ 冠军席（也逐局轮换）
    const isSn = function (pid) { return (K === 'wall') ? (pid !== seat) : (pid === sn); };
    const ch = [];
    for (let pid = 0; pid < N; pid++) {
      ch.push(pid === seat ? T.policyChooserN(params, 0.15) : (isSn(pid) ? sniper : passive));
    }
    Play.autoGameN(st, ch);
    const a = attackAttribution(st.events, seat);
    attacks += a.total; dealt += a.dmg;
    spreadHist[a.targets] = (spreadHist[a.targets] || 0) + 1;
    for (const k in a.byTarget) {
      const to = Number(k);
      if (to === seat) continue;                         // 自伤（电磁炮/自损）不计
      if (isSn(to)) { hitsOnSniper += a.byTarget[k]; dmgToSniper += (a.byTargetDmg[k] || 0); }
      else hitsOnOthers += a.byTarget[k];
    }
    /* 从狙击席承受的伤害（`source` 同源归因；wall 场"狙击席"= 除冠军外全部，逐席拆分无意义） */
    if (K === 'mixed') {
      for (const e of st.events) {
        if (e.type === 'damage' && e.source === sn && e.to === seat && e.via) takenFromSniper += (e.amt || 0);
      }
    }
    if (st.p[seat].hp > 0) alive++;
    if (st.winner === seat) wins++;
    rounds += st.round;
  }
  const aimed = hitsOnSniper + hitsOnOthers;
  return {
    kind: K, games: G, attacksTotal: attacks,
    /* ⚠️ v1.5.71 标定结果（40 局/包，见 CHANGELOG v1.5.71 §6）：**靶向率分不开好坏**——
     * 种子冠军 45.3%、eco-34 47.7%、线上包 43.8%，全都高于"均匀 25%" ⇒ 复核建议的"≥20%"判据无效。
     * 真正分开的是**低压力场里的出手量/伤害/目标多样性**：
     *   种子 2.73 伤害/局、打过 2~4 人；线上 0.47/局、37/60 局只打过 1 个人。 */
    hitsOnSniper: hitsOnSniper, hitsOnOthers: hitsOnOthers,
    aimedAtSniperRate: aimed ? hitsOnSniper / aimed : null,
    uniformRate: (K === 'mixed') ? 0.25 : null,
    dmgPerGame: dealt / G,                        // ★ 真正的判据候选①（低压力场自身伤害/局）
    attacksPerGame: attacks / G,
    spreadAvg: (function () {                     // ★ 判据候选②：平均打过几个不同的人
      let s = 0; for (const k in spreadHist) s += Number(k) * spreadHist[k];
      return G ? s / G : 0;
    })(),
    dmgToSniperPerGame: dmgToSniper / G,
    takenFromSniperPerGame: (K === 'mixed' ? takenFromSniper / G : null),
    targetSpreadHist: spreadHist,
    survivalRate: alive / G, winRate: wins / G, rounds: rounds / G
  };
}

/* 座位对称性探针（v1.5.57，第五轮复核 §6 建议）。
 * 5 席同一策略、每局带盐 ⇒ 量"某个座位是否系统性占便宜"。**口径一律用百分点**：
 * 2026-09-15 我自己曾把"胜场数差"当成"百分点差"报出去（判据写成 18pt），据此得出
 * "多数候选已修好"的错误结论 —— 这条探针把单位钉死在百分点上，防止再犯。
 * 判据（复核 §6 的"比值 + 前置条件"思路）：
 *   ① 前置：分出胜负的局 ≥ 30%（否则"各座≈0%"没有含义，如某候选 93% 平局时"极差 3pt"是空读数）；
 *   ② 判偏 = **占比判据**（某座 ≥70%，对称假设下 ~0.2%，任意 n 稳健）**或** 大样本极差（n ≥ 50 且 ≥30pt）。
 * ⚠️ v1.5.71（第五轮复核 §2-3 的样本量表）：**极差判据在 n<50 时会被噪声打红** ——
 * 对称假设下 5 席胜率极差（均值/p90/p99）：n=6 → 41/50/67pt · n=20 → 23/35/45pt ·
 * n=30 → 19/27/37pt · n=50 → 15/22/28pt · n=100 → 10/16/20pt。
 * ⇒ n=30 配 30pt 阈值仍有 5~8% 假红，n=6 配 30pt 约一半时间假红（= 用噪声当判据）。
 * 小样本时返回 **'underpowered'（不知道）**，绝不能被读成"均衡"。 */
const MIN_N_SPREAD = 50;    // 极差判据的最小局数（v1.5.71）
const SHARE_BIAS = 70;      // 占比判据：某座 ≥70% 通吃（v1.5.71，v1.5.69 的惩罚触发已用同值）
/* v1.5.202（实测裁定 · 用户要求"这条判定要留，能弄得更好就调"）：极差线**随 n 标定**，不再是固定 30pt。
 *
 * ## 病（历史实测，不是推演）
 * 同一只偏置包在 n=60 读 **43.2pt**、n=400 读 **26.6pt**（`v7new5_005-31`，v1.5.114 用 --force 换掉的那只；
 * 见 np-test D59 注释的收敛表）⇒ **固定 30pt 线在 n=60 抓得住，在 n=400 会漏掉**。而本仓一直在抬 n（20→60→400）
 * ⇒ 这是**活的风险**。历史上真实发生过的座位事故：73.5pt（`docs/research/reviews/REVIEW-3P.md:29` 破防脚本三座 1st 率 73.5/14.5/0.0）、
 * 43pt、26.6pt —— 都在"该抓"的范围里；而 v1.5.69 修的正是"**座位惩罚从未触发**（我自己的错）"，说明这条线**复发过**。
 *
 * ## 另一半（本轮实测）：固定线还**不够灵敏**
 * 均匀零假设（5 席等概率）在 n=100 的分布：p50=10.0 / p95=17.0 / **p99=20.0 / max=30.0**（2 万次）
 * ⇒ 30pt 坐在零分布的**最大值**上 ⇒ 对 20~30pt 的"中等偏置"没有判别力。
 *
 * ## 修法：线 = **该 n 下均匀零分布的分位**（默认 p99）
 * 这不是"放宽/收紧阈值"，而是让阈值**跟着样本量走**：n 越大，真偏置的读数越小、噪声也越小，两者同比缩放。
 * 种子固定 ⇒ 判定可复现（本仓不接受"门自己带随机性"）。实测锚点：n=100 → 20.0pt、n=200 → 14.5pt、n=400 → 10.3pt。
 * 对照：现役包 `v7cmin4-31` 在 n=100 读 11.6pt（24 次独立重复 mean，p95 17.9）、n=400 读 6.5pt ⇒ 有 2 倍余量；
 * 而那只偏置包在 n=400 的 26.6pt 会被**抓住**（旧固定线会放它过去）。 */
const NULL_TRIALS = 4000, NULL_SEED = 20260924, NULL_P = 0.99;
/** 5 席等概率、n 局全部有胜负时的"夺冠率极差"零分布分位（种子固定 ⇒ 可复现）。 */
export function nullSpreadQuantile(n, seats, p) {
  const N = Math.max(1, n | 0), K = Math.max(2, seats | 0), T = NULL_TRIALS;
  const rnd = mulberry32(NULL_SEED), out = [];
  for (let t = 0; t < T; t++) {
    const w = new Array(K).fill(0);
    for (let i = 0; i < N; i++) w[(rnd() * K) | 0]++;
    const pc = w.map(function (x) { return 100 * x / N; });
    out.push(Math.max.apply(null, pc) - Math.min.apply(null, pc));
  }
  out.sort(function (a, b) { return a - b; });
  return out[Math.min(out.length - 1, Math.floor((p == null ? NULL_P : p) * out.length))];
}
export function seatSymmetry(W, params, mode, GAMES) {
  const S = W.EpirusState, T = W.EpirusTrainer, Play = W.EpirusPlay;
  const G = GAMES || 100;
  const win = [0, 0, 0, 0, 0];
  let dec = 0, draw = 0;
  for (let g = 0; g < G; g++) {
    const st = S.createState(mode === 'long' ? 'long' : 'multi', { next: mulberry32(12000 + g) }, 5);
    st.slotSalt = (Math.imul(g + 1, 0x9e3779b9) ^ 0x5bf03635) >>> 0;
    const base = T.policyChooserN(params, 0.15);
    Play.autoGameN(st, [base, base, base, base, base]);
    if (st.winner === 'draw' || st.winner == null) { draw++; continue; }
    win[st.winner]++; dec++;
  }
  const pct = win.map(function (w) { return 100 * w / Math.max(1, dec); });
  const maxPct = Math.max.apply(null, pct), minPct = Math.min.apply(null, pct);
  const decisiveRate = dec / G;
  const spread = maxPct - minPct;
  /* v1.5.202：线跟着 n 走（见 nullSpreadQuantile 上面的长注释）。 */
  const spreadLine = Math.round(nullSpreadQuantile(G, 5, NULL_P) * 10) / 10;
  let verdict, basis;
  if (decisiveRate < 0.3) { verdict = 'unjudgeable'; basis = '判胜<30%'; }
  else if (maxPct >= SHARE_BIAS) { verdict = 'biased'; basis = '某座≥' + SHARE_BIAS + '%'; }
  else if (G < MIN_N_SPREAD) { verdict = 'underpowered'; basis = 'n=' + G + '<' + MIN_N_SPREAD + '（极差判据在此局数会被噪声打红）'; }
  else if (spread >= spreadLine) { verdict = 'biased'; basis = '极差≥' + spreadLine.toFixed(1) + 'pt(该 n 的零分布 p99)'; }
  else { verdict = 'ok'; basis = 'ok'; }
  return {
    pct: pct, win: win, decisive: dec, draw: draw, drawRate: draw / G, decisiveRate: decisiveRate, games: G,
    spread: spread, maxPct: maxPct, minPct: minPct,
    ratio: minPct > 0 ? maxPct / minPct : null, spreadLine: spreadLine, nullP: NULL_P,
    verdict: verdict, basis: basis, minNForSpread: MIN_N_SPREAD, shareBias: SHARE_BIAS
  };
}

/* ===== 五道上线门槛的**单一真源**（v1.5.71；派生于 v1.5.67 的落盘处判定 + 第五轮复核 §4-6）=====
 * 病：训练落盘（server/train-server.mjs）与出厂换包（tools/promote-champion.mjs）各写一份阈值 ⇒
 * 两头会漂。实测线上包的 meta 里**没有 feasibility 字段** —— 因为它是经 tools/upgrade-pack.mjs
 * 换回来的、绕过了落盘那一步 ⇒ 判定与记录都收进这个纯函数，两头都调它。
 * ⚠️ 场 B 的判据**只能是清场数**（`fieldB.clearedPerGame`），**绝不能用胜率**：
 * v1.5.65 给 multi 加了终局收缩 + 全灭按累计伤害判胜 ⇒ "打 1 点就赢"：线上包场 B 严格胜率 100%
 * 而清场 0.00/局、伤害 1.0/局 ⇒ 用胜率当门槛等于白送（第五轮复核 §2-1）。
 * 用法：feasibilityOf({ seat, G, wall, aggr }) —— 参数即四个探针的返回值（纯函数，可单测）。 */
const _n = function (x, d) { return (isFinite(x) ? Number(Number(x).toFixed(d === undefined ? 2 : d)) : null); };
/* v1.5.90：第 6 道判据（输出密度 / 经济出口）**是否阻断**。
 * 现在**必须**是 `false` —— 理由见 `feasibilityOf` 里那段长注释：
 * 在位的线上包自己就过不了这道（花珠率 0% = 未闭环）⇒ 它现在不具备"阻断"的资格
 * （本仓库规矩：阈值必须先能分开已知好与已知坏，附录 B2-6 / C-4）。
 * 等真有候选过了它，把它改成 `true` 并补一条守门断言（那时"已知好"一侧才存在）。 */
/* v1.5.90 建、v1.5.94 复核过**不翻**：第 6 道（珠经济**闭环**）是否阻断。
 * ⚠️ 第九轮复核 §6 说"有已知好一侧了 ⇒ 可以阻断"。**我部分不采纳，理由必须写清楚**：
 *   ① 复核点名的那个"密度门"是 **`只枪(打最肥)` 那一格**，而它**早在 v1.5.78 就已经是阻断项**
 *      （`promote-champion` 调 `gate-drafts` 的 G4，**阈值 v1.5.104 起为 60%**（用户裁定；原 45% 是现役包
 *        都达不到的线 —— 补入"只枪"格后线上包自己 65%），标定包 = `v7f3-94` 的 **5%/5%**）——
 *      也就是说**它已经是闸**，不需要在这里再翻一次。
 *   ② 本常量管的是**另一件事**：珠经济闭环（得珠>0 且 花掉>0）。它确实有两个包过（`v7divK2b-82` 11%、
 *      `v7densE-31` 69%），但**两个都是废包**（前者场B 清场 0.28<0.3，后者是退化臂产物）⇒
 *      拿它阻断 = 连在位包一起挡死，且**没有任何可上线候选受益**。这与 v1.5.78 保留 G6 非阻断是同一条理由。
 * ⇒ 保持 `false`。翻转条件不变：**等真有一个可上线候选过了它**。 */
export const DENSITY_BLOCK = false;
/* 天火闭环（2026-11-25 · 对齐珠经济第 6 道）：`FIRESTORM_BLOCK = false` 默认只记录不阻断；
 * 判据按用户 11-23 夜裁定「宁可不贴，也不要出现不闭环」：贴出手 = 0 ⇒ 不适用（不碰不罚）；
 * 贴出手 > 0 ⇒ 须同时满足 贴落地 > 0 且 局闭环率 ≥ `FS_LOOP_MIN_RATE`（贴过的局里真吃到符的引爆）且 空爆 ≤ 1/局。 */
export const FIRESTORM_BLOCK = false;
/* ===== 闭环判定线（单一来源）=====
 * 2026-12-04 用户裁定把两条判定线抬到与 `champion-map/build-skill-page.mjs` 的**绿线**同一口径：
 *   · 珠闭环 `BEAD_LOOP_MIN_SPENT = 0.50`（旧 0.20 —— 页面一直按 0.50 标绿，判定线却停在 0.20，两把尺同屏）
 *   · 天火贴爆闭环 `FS_LOOP_MIN_RATE = 0.75`（旧 0.30）
 * 天火这条的**分母是"落地的贴"不是"出手的贴"**：`firestormProfile` 里 `stickGames` 只由 `type==='curse'`
 * 事件累加，被防手挡下的是 `type==='curseBlock'`（`resolve.js:1327`）⇒ 挡下不进分母。判的是
 * "贴中的符有没有被引爆兑现"，不是"每次贴要配一次爆"——**一枚符咒在 age≤3 的窗口里能被后续每一次天火
 * 重复引爆**（`resolve.js:1341-1346` 只按 live stickers 计数、不消耗；只有 `:1565` 的 age>3 才清），
 * 所以 `detRate`/`boomOnLand` 这类**按次比值**量的是出手勤不勤，不是闭环不闭环（真浪费是"贴被挡"，那是 `landRate` 那一维）。
 * ⚠ 两条仍然**只记录不阻断**（`DENSITY_BLOCK` / `FIRESTORM_BLOCK` = false）：收紧后在位池大面积不达标，
 *   翻闸会把所有候选挡死；抬线的动作是"把弱侧点名出来"，不是"从此拒收"。 */
export const BEAD_LOOP_MIN_SPENT = 0.50;
export const FS_LOOP_MIN_RATE = 0.75;
/* 「盲贴被挡」告警线（11-30 夜班在 `firestorm-closure.mjs` 定的 `LAND_BAD`，12-04 提到本处单一来源）：
 * 与上面两条不同——它判的是**贴的时机/选目标**（landRate = curseLanded/curseOk），不是闭环。 */
export const CURSE_LAND_WARN = 0.50;

/* v1.5.168（§N25）：「全息屏障套给别人 > 6 次/局 ⇒ 硬门槛，`--force` 也不放行」的阈值单一来源。
 * 为什么现在抽出来：当选面要拿它当**预筛**（兑现广度不许把一包"送盾当主业"的候选换上来），
 * 而它在 `promote-champion` 里原本是一个字面量 —— 两处各写一个 6 = 本仓栽过四次的那类漂移。 */
/* v1.7.124（用户 10-20 拍板「按 1.5 每席重定」）：`holoOtherPerGame` 的口径是**每局全场合计**
 *   （`evo.js:3371` 对每个 `holoSet && target!==self` 加一，再 /G）⇒ 每席 1.5 = 5 席 **7.5**。
 *   旧值 6 = 1.2/席，且当时是照"5 席合计/20 局/短档镜像"定的 —— 与产品桌（一席每局 ~0.8 次）不是一把尺。 */
export const HOLO_GIFT_PER_SEAT = 1.5;
export const HOLO_GIFT_MAX = HOLO_GIFT_PER_SEAT * 5;   // = 7.5（镜像体检固定 5 席）

/* ===== v1.5.162（qoder §N17）：可行性五道的**样本量计划 = 单一来源** =====
 * 病（§N16 实测，不是猜）：同一个候选在两个入口读出不一样 ——
 *   `promote-champion` 的 `selfPlay`/`reflectWall` 吃 `--games`（默认 **20**），而 `train-best` 的 3P 栏把
 *   `n=120` 喂给全部量具 ⇒ 同一包 **墙 17.85 vs 18.04、G(multi) 4.76 vs 4.80**。
 * 差得很小，但这正是本仓反复付过学费的一族（v1.5.18："G 在小样本下**系统性偏低**，n5:3.08 / n20:4.24 ⇒ 用 n=10 卡 G<3 等于把噪声当结论"）。
 * 而 `EPIRUS_SEAT_GAMES`/`EPIRUS_AGGR_GAMES`/`EPIRUS_DENSITY_GAMES`/`EPIRUS_CHARGE_GAMES` 的默认值当时**抄在四个文件里**
 * （promote-champion / train-best / champ-audit / train-server）⇒ 改一处就分叉。
 * 规矩：**一个计划、一处默认**；入口要换 n 必须显式传 override，并且**把 n 印在读数旁边**（不印 n 的五道读数视为可疑）。 */
/* §E492 场A（被集火）探针 40 → **100 局**（用户 10-08 裁定：「那你把场A加到100吧」）。
 *   为什么要动：这一栏量的"还手率"阈值就压在 20% 上，而 p=0.2 时 1.96SE = 1.96·√(0.2·0.8/n)·100
 *     n=40 ⇒ **±12.4pt**（20% 这条线根本判不动）‖ n=100 ⇒ ±7.8pt ‖ 要判 ±2pt 得 n≈1536。
 *   实测代价：库内 916 枚有 fieldA 读数，其中 **47 枚落在 0.18~0.22**、227 枚落在 0.14~0.26 ⇒
 *   按老样本量，这两批"过/没过线"多数是掷硬币（§E481 就是这么把 SOUP-KE-l60 卡在 19.8% 的）。
 *   ⚠ 改了这里 = 改了**所有**读这道闸的产物（promote / feas.mjs / 图上"上槽体检"那一档），
 *     所以 `feas.tsv` 必须整表重跑，且表里现在带 `tag` 列把样本量随行记录（viewer 拒绝混两套样本量画一张图）。 */
export const FEAS_N_DEFAULTS = { games: 20, aggr: 100, seat: 100, density: 20, charge: 40 };
/* ===== v1.5.287（DS 清单第 8 条剩下那一半）：**判定读数必须自带噪声尺** =====
 * 病：`G4 最克 62% > 60% 即红` 这类判据，在 n=60 时单格标准误就有 ~6pt ⇒ **临界包的红/绿是抽样决定的**，
 *   而打印出来的只有一个百分数，读的人看不出"离判定线 2pt"和"离判定线 30pt"是两件不同的事。
 *   （本仓同类教训：§E102"n=1 不下结论"、D164"没量到不许当通过"、§E49 把 0.080 当噪声底来判效应。）
 * 做法：正态近似的双侧 95% 半宽（百分点），**只加读数、不改任何 PASS/FAIL**。
 * ⚠ n 太小或不是比例时返回 `null`（= "这把尺量不出区间"），**绝不返回 0 冒充"很精确"**。 */
export function ci95pt(pct, n) {
  const raw = Number(pct), m = Number(n);
  if (!isFinite(raw) || raw < 0 || raw > 100 || !isFinite(m) || m < 2) return null;
  /* ⚠ 不用裸 Wald：实测 `p=0%` 或 `100%` 时 Wald 半宽 = **±0.0pt**，会被读成"极其精确"，
   * 而那恰恰是样本最不支持的时刻（本仓的病：读不出必须说成读不出，不许用 0 冒充量到）。
   * ⇒ 用 add-2 调整（+2 成功 +2 失败，即 Agresti–Coull 的 95% 近似）：边界不塌、只有一条代码路径。 */
  const x = raw / 100 * m;
  const pc = (x + 2) / (m + 4);
  return +(1.96 * Math.sqrt(pc * (1 - pc) / (m + 4)) * 100).toFixed(1);
}
/** 打印形态：量不出就写 `量不出`，不写 `±0.0`（0 会被读成"极精确"）。 */
export function ci95tag(pct, n) {
  const c = ci95pt(pct, n);
  return c == null ? '±?(n 太小/不可比)' : '±' + c.toFixed(1) + 'pt(95%,n=' + n + ')';
}

export function feasPlan(env, over) {
  const e = env || {};
  const pick = function (k, envVal, dft) {
    /* 优先级：**调用点显式 override > env > 默认**（D125① 钉这条 —— 我第一版写反成 env 赢，被门当场抓住） */
    const v = k != null && k !== '' ? k : (envVal != null && envVal !== '' ? envVal : dft);
    const n = Number(v);
    return (isFinite(n) && n > 0) ? n : dft;
  };
  const o = over || {};
  const p = {
    games: pick(o.games, e.EPIRUS_FEAS_GAMES, FEAS_N_DEFAULTS.games),
    aggr: pick(o.aggr, e.EPIRUS_AGGR_GAMES, FEAS_N_DEFAULTS.aggr),
    seat: pick(o.seat, e.EPIRUS_SEAT_GAMES, FEAS_N_DEFAULTS.seat),
    density: pick(o.density, e.EPIRUS_DENSITY_GAMES, FEAS_N_DEFAULTS.density),
    charge: pick(o.charge, e.EPIRUS_CHARGE_GAMES, FEAS_N_DEFAULTS.charge)
  };
  p.tag = 'n=' + p.games + '/aggr' + p.aggr + '/seat' + p.seat;   // 印在读数旁边用
  return p;
}

export function feasibilityOf(o) {
  const s = (o && o.seat) || {}, g = (o && o.G) || {}, w = (o && o.wall) || {}, a = (o && o.aggr) || {};
  /* ===== v1.5.145（用户裁定："两个模式都判"）：第二个模式（long = 长程，产品常用模式）的 G 也**阻断** =====
   * 动因（用户追问"这个包在不探索的时候技能广度非常差，是怎么通过门禁上线的"）：阻断项原本只取
   * `selfPlay(..., 'multi', G)` ⇒ 现役包 multi 4.44 过门，而 **long G_eff 2.79 < 3 却无人管**。
   * 口径：`o.G2` 给了就按**同一条线 3** 判（不给 ⇒ 与旧行为逐字一致，便于历史调用点/单测不动）。 */
  const g2 = (o && o.G2) || null;
  const g2n = (o && o.G2name) || 'long';
  const fA = a.fieldA || {}, fB = a.fieldB || {};
  const fails = [], notes = [];
  /* 探针缺失必须**响亮**（不许静默通过、也不许静默判死）。
   * 这个坑是本函数自己的第一个 bug：`!(dmgPerGame > 0.5)` 在探针缺失时 `NaN > 0.5` = false
   * ⇒ 反向比较把"没跑探针"读成"墙瘫了"（假红）；而正向比较又会静默读成"过了"（假绿）。
   * ⇒ 先判定值是否存在，再比较。 */
  const miss = [];
  if (!isFinite(g.effSkills)) miss.push('G');
  if (!isFinite(w.dmgPerGame)) miss.push('反弹墙');
  if (!isFinite(fA.atk)) miss.push('场A');
  if (!isFinite(fB.clearedPerGame)) miss.push('场B');
  if (!s.verdict) miss.push('座位');
  if (miss.length) fails.push('探针缺失/无值：' + miss.join('、') + '（无法判定 ⇒ 视为未过，先修探针）');
  if (s.verdict === 'biased') {
    fails.push('座位偏座（' + (s.basis || '') + '）：' +
      (s.pct || []).map(function (x) { return Number(x).toFixed(0) + '%'; }).join('/') +
      ' ——【公平：坐哪个位置都一样能打】不成立〔原机器名：座〕');
  }
  if (s.verdict === 'underpowered') notes.push('座位探针 ' + (s.basis || 'underpowered') + ' ⇒ **未判定**（不等于均衡）');
  if (s.verdict === 'unjudgeable') notes.push('座位探针不可判（' + (s.basis || '') + '）—— 别当"均衡"');
  if (!miss.length) {
    /* ===== 2026-10-28（用户：「把机器名和场名都写成人话」）=====
     * 每条阻断文案改成 `【这条在判什么】人话结论〔原机器名〕` 三段：
     *   - `G<3` / `反弹墙` / `场A 还手` / `场B 清场` 这些**原 token 一字不动地留在〔〕里**，
     *     因为它们是解析契约（`champion-map/feas.mjs`、`train-best`、`score13`、
     *     `tools/gates/{ship-feas,ship-promote,probe-instruments,engine-fuzz}.mjs` 都按子串抓）；
     *   - 换 token 是另一件事，要连着改那 6 个消费者 + 门，本次只做"读得懂"，不做"改名"。 */
    if (Number(g.effSkills) < 3) fails.push('G ' + Number(g.effSkills).toFixed(2) + ' < 3（短程有效技能数只有 ' + Number(g.effSkills).toFixed(2) + '，线 3） ——【会用的招不止两三种】不成立〔原机器名：广〕');
    /* v1.5.145（用户裁定"两个模式都判"）：第二模式（默认 long = 长程，产品常用模式）同一条线 3。 */
    if (g2) {
      if (!isFinite(g2.effSkills)) fails.push('第二模式（' + g2n + '）G 探针缺失/无值 ⇒ 无法判定（视为未过）');
      else if (Number(g2.effSkills) < 3) fails.push('G(' + g2n + ') ' + Number(g2.effSkills).toFixed(2) + ' < 3（长程有效技能数只有 ' + Number(g2.effSkills).toFixed(2) + '，线 3） ——【会用的招不止两三种】不成立〔原机器名：广·长程〕');
    }
    if (Number(w.dmgPerGame) <= 0.5) fails.push('反弹墙伤害 ' + Number(w.dmgPerGame).toFixed(2) + ' ≤ 0.5/局（4 席都摆反弹时它主动伤害只有这么点） ——【对面都摆反弹时不是一枪不发】不成立〔原机器名：墙〕');
    /* 12-19 用户口径：**还手率 = 主动伤害卡出手 + 反弹（同一条 `reflect` 事件，`by` 分「反弹 / 藤甲 /
     *   触发反伤的原型制御」三种）+ 生效的转移伤害**，一律读 `aggressionProfile().fieldA.retort`
     *   （实现只在上面那一处，本函数不复算）。
     * ⚠ 缺 `retort` **不许回退成 `atk`**：那是旧口径，会把"探针没接对"读成"这包不还手"（假红），
     *   而假红比假绿更难查 ⇒ 直接判"未过"并点名是没传真探针返回值。历史 `atk`/`atkWithReflect`
     *   两列照旧落盘（§E492 那批在册读数依赖它们），只是不再当判据。 */
    if (!isFinite(fA.retort)) fails.push('场A 还手率读不到 `retort`（调用方传的不是 aggressionProfile 的返回 ⇒ 探针接线坏了，不是包不行）——视为未过〔原机器名：还〕');
    else if (Number(fA.retort) < 0.20) fails.push('场A 还手 ' + (100 * Number(fA.retort)).toFixed(1) + '% < 20%（被四席围殴时的还手率 = 主动 + 反弹[含藤甲/反伤原型] + 生效转移） ——【被围殴时不是只攒钱不还手】不成立〔原机器名：还〕');
    /* 12-19 用户裁定：场B 从"地板/阻断"**降级为尺**。三条理由：① 它量的是"对面都在攒钱不动时能不能
     *   收场"，是**品质轴**不是缺陷轴（收不掉场不等于这包有害）；② 它在册期间从没真的拦下过谁——
     *   现役池里就有未达标成员在池内，而图上却把每一枚都标成"未过"，读的人拿它当判死；③ 阈值 0.3/局
     *   对样本量敏感（D60 已记过"判据只能是清场数、不能是胜率"）。
     *   ⇒ 读数照量、照落盘、照印，但**不进 fails**：`ok` 不再受它影响，显示层也不许再写"未过"。 */
    if (!isFinite(fB.clearedPerGame)) notes.push('场B 清场读数缺失（探针没跑成 ⇒ 不是"合格"也不是"不合格"）');
    else if (Number(fB.clearedPerGame) < 0.3) notes.push('场B 清场 ' + Number(fB.clearedPerGame).toFixed(2) + ' < 0.3/局（**尺，不阻断**：12-19 降级；对面都攒钱不动时收场力）〔原机器名：场B〕');
  }
  /* ===== v1.5.90（第八轮复核 §8-3/§8-4）：第 6 道判据 = **输出密度 / 经济出口** =====
   * 口径：① 珠经济**双向闭环**（得珠 > 0 且 **花掉** > 0 —— 单向"浪费率低"会被"把行为删掉"刷绿，
   *   这是 v1.5.78 §1-3 的教训）；② 每回合出手伤害 / 按ジ占比（见 `densityProfile`，只打印对照）。
   * **为什么现在只记录、不阻断**（这条是设计决定，不是偷懒）：按本仓库自己的规矩，
   * 阈值必须先能分开"已知好"与"已知坏"。而这一个 —— 在位的线上包自己就是**未闭环**（花珠率 0%，
   * 第八轮复核 §6/§7 同口径）⇒ 拿它当阻断会把**所有候选一起挡死**（与 G6 靶向率当时的处境一模一样）。
   * 用法：进 `notes` + 进返回值（落盘 meta / 体检都能查）；等真有一个候选过了它再翻 `DENSITY_BLOCK`。 */
  const dens = (o && o.density) || {};
  const dRec = {};
  if (isFinite(dens.dmgPerRound)) dRec.dmgPerRound = _n(dens.dmgPerRound, 3);
  if (isFinite(dens.jiShare)) dRec.jiShare = _n(dens.jiShare, 3);
  if (isFinite(dens.gained)) dRec.beadGained = _n(dens.gained, 0);
  if (isFinite(dens.spentRate)) dRec.beadSpentRate = _n(dens.spentRate, 3);
  if (isFinite(dens.spentElec)) dRec.beadSpentElec = _n(dens.spentElec, 0);
  if (isFinite(dens.spentBoom)) dRec.beadSpentBoom = _n(dens.spentBoom, 0);
  if (isFinite(dens.expiredPerGame)) dRec.beadExpiredPerGame = _n(dens.expiredPerGame, 2);
  /* ===== v1.5.101（第十轮复核 §4-2）：**布尔判据会被"最小非零"刷分** =====
   * 复核实测：候选② `v7wall1-93` 得珠 835 / **花掉 1**（花/得 **0.12%**）就点亮了"闭环 ✓"，
   * 而它每局浪费 **20.9** 颗（≈在位包的 250 倍）⇒ 这是**第七轮 §11 陷阱的镜像**
   * （当时是"干脆不用 ⇒ 浪费率 0% ⇒ 绿"，现在是"象征性花一颗 ⇒ 闭环 ⇒ 绿"）。
   * ⇒ 改成**双条件**：① **花/得 ≥ `BEAD_LOOP_MIN_SPENT`**（真的在用，不是象征性用一下）
   *                ② **过期/局 ≤ 1**（不是靠"攒了全烂掉"换来的 ①）。
   * ⚠️ 这条仍然**只记录不阻断**（`DENSITY_BLOCK`）：收紧后连在位包也不达标，翻闸会把所有候选挡死。
   * 2026-12-04（用户裁定）：① 的线 0.20 → **0.50**，与 `skill-report.html` 的绿线并成一把尺。 */
  dRec.beadLoopClosed = (isFinite(dens.gained) && isFinite(dens.spentRate) && isFinite(dens.expiredPerGame))
    ? (Number(dens.gained) > 0 && Number(dens.spentRate) >= BEAD_LOOP_MIN_SPENT && Number(dens.expiredPerGame) <= 1) : null;
  dRec.blocking = DENSITY_BLOCK;
  /* ===== v1.5.94（第九轮复核 §5-1）：**退化包**必须挡下来 =====
   * 复核实测：`roleC2-31` / `ctrlE-31` 自对局**一次攻击都不出**（0.00 攻/回合、104 回合、0 胜、`G=1.00`），
   * 可 **A 考卷照样给 46.8~47.1%**（入口是"并列判胜也计入 1st"）⇒ A 会给"沉默"高分，
   * 这是比"窄"更严重的口径漏洞。
   * 判据：自对局里**从未出过带 `dmg` 的卡**的局占比 ≥ 90% ⇒ 判负。
   * **可阻断的依据**（本仓库规矩：阈值必须已能分开已知好与已知坏）：退化包 = **1.00**，在位包与其余全部产包 = **0.00**。 */
  if (isFinite(dens.zeroAtkRate)) {
    dRec.zeroAtkRate = _n(dens.zeroAtkRate, 3);
    dRec.zeroDealtRate = _n(dens.zeroDealtRate, 3);
    if (Number(dens.zeroAtkRate) >= 0.9) {
      fails.push('自对局零攻击局 ' + (100 * Number(dens.zeroAtkRate)).toFixed(0) + '% ≥ 90%（退化包：从不出手）');
    }
  }
  if (dRec.beadLoopClosed === null) notes.push('第6道（输出密度/经济出口）**探针缺失** ⇒ 未判定（不等于过）');
  else if (dRec.beadLoopClosed) notes.push('第6道（输出密度/经济出口）：珠经济**闭环** ✓（得珠 ' +
    dRec.beadGained + '、花珠率 ' + dRec.beadSpentRate + ' ≥' + (100 * BEAD_LOOP_MIN_SPENT).toFixed(0) + '%，每回合出手伤害 ' + dRec.dmgPerRound +
    '、按ジ占比 ' + dRec.jiShare + '）⇒ "经济动作有出口"的第一个形态（**目前只记录不阻断**）');
  else notes.push('第6道（输出密度/经济出口）：珠经济**未闭环**（花珠率 ' + dRec.beadSpentRate + ' <' + (100 * BEAD_LOOP_MIN_SPENT).toFixed(0) + '%（电 ' + (dRec.beadSpentElec != null ? dRec.beadSpentElec : '?') + ' / 爆 ' + (dRec.beadSpentBoom != null ? dRec.beadSpentBoom : '?') + '）' +
    '，按ジ占比 ' + dRec.jiShare + '）⇒ 记录不阻断（线见 `BEAD_LOOP_MIN_SPENT`）');
  const fsIn = o.firestorm || {};
  const fRec = {
    games: isFinite(fsIn.games) ? Number(fsIn.games) : null,
    curseOk: isFinite(fsIn.curseOk) ? Number(fsIn.curseOk) : null,
    curseLanded: isFinite(fsIn.curseLanded) ? Number(fsIn.curseLanded) : null,
    firestormOk: isFinite(fsIn.firestormOk) ? Number(fsIn.firestormOk) : null,
    firestormHits: isFinite(fsIn.firestormHits) ? Number(fsIn.firestormHits) : null,
    emptyBoom: isFinite(fsIn.emptyBoom) ? Number(fsIn.emptyBoom) : null,
    stickGames: isFinite(fsIn.stickGames) ? Number(fsIn.stickGames) : null,
    loopGames: isFinite(fsIn.loopGames) ? Number(fsIn.loopGames) : null,
    fsLegalDecisions: isFinite(fsIn.fsLegalDecisions) ? Number(fsIn.fsLegalDecisions) : null,
    fsTakenWhenLegal: isFinite(fsIn.fsTakenWhenLegal) ? Number(fsIn.fsTakenWhenLegal) : null,
    detRate: (fsIn.detRate != null && isFinite(fsIn.detRate)) ? _n(fsIn.detRate, 3) : null,
    takeRate: (fsIn.takeRate != null && isFinite(fsIn.takeRate)) ? _n(fsIn.takeRate, 3) : null,
    loopRate: (fsIn.loopRate != null && isFinite(fsIn.loopRate)) ? _n(fsIn.loopRate, 3) : null,
    emptyBoomPerGame: (fsIn.emptyBoomPerGame != null && isFinite(fsIn.emptyBoomPerGame)) ? _n(fsIn.emptyBoomPerGame, 2) : null,
    blocking: FIRESTORM_BLOCK
  };
  if (!isFinite(fsIn.curseOk)) {
    fRec.firestormLoopClosed = null;
    notes.push('第7道（天火贴/爆闭环）**探针缺失** ⇒ 未判定（不等于过）');
  } else if (Number(fsIn.curseOk) === 0) {
    fRec.firestormLoopClosed = 'NA';
    notes.push('第7道（天火贴/爆闭环）：从不贴符（贴 0）⇒ 不适用（符合「宁可不贴」）');
  } else {
    const fsClosed = Number(fsIn.stickGames) > 0 &&
      isFinite(fsIn.loopRate) && Number(fsIn.loopRate) >= FS_LOOP_MIN_RATE &&
      isFinite(fsIn.emptyBoomPerGame) && Number(fsIn.emptyBoomPerGame) <= 1;
    fRec.firestormLoopClosed = fsClosed;
    /* 落地率同屏打印（12-04）：席局闭环低有两种成因——"贴了不爆"（治抓手）与"贴被挡"（治贴的时机），
     * 只看闭环率分不开，而第 7 道的分母本来就只数落地的贴。 */
    const fsLandRate = (isFinite(fsIn.curseOk) && Number(fsIn.curseOk) > 0 && isFinite(fsIn.curseLanded))
      ? Number(fsIn.curseLanded) / Number(fsIn.curseOk) : null;
    const fsMsg = '第7道（天火贴/爆闭环）：贴 ' + fRec.curseOk + '（落地 ' + fRec.curseLanded +
      (fsLandRate != null ? ' · ' + (100 * fsLandRate).toFixed(0) + '%' : '') + '）/ 爆 ' + fRec.firestormOk +
      '（命中 ' + fRec.firestormHits + ' · 席局闭环 ' + (fRec.loopRate != null ? (100 * fRec.loopRate).toFixed(0) + '%' : '—') +
      ' · 空爆 ' + (fRec.emptyBoomPerGame != null ? fRec.emptyBoomPerGame : '?') + '/局）';
    if (fsClosed) notes.push(fsMsg + ' ⇒ **闭环** ✓（线 ≥' + (100 * FS_LOOP_MIN_RATE).toFixed(0) + '%）');
    else if (FIRESTORM_BLOCK) fails.push(fsMsg + ' ⇒ **未闭环**（线 ≥' + (100 * FS_LOOP_MIN_RATE).toFixed(0) + '%）');
    else notes.push(fsMsg + ' ⇒ **未闭环**（线 ≥' + (100 * FS_LOOP_MIN_RATE).toFixed(0) + '%，目前只记录不阻断）');
  }
  return {
    ok: fails.length === 0, fails: fails, notes: notes,
    density: dRec,
    firestorm: fRec,
    seatSpread: _n(s.spread, 1), seatDecisive: _n(s.decisiveRate), seatVerdict: s.verdict || '?', seatBasis: s.basis || '',
    seatPct: (s.pct || []).map(function (x) { return _n(x, 1); }),
    G: _n(g.effSkills), Gkeys: (g.distinctKeys === undefined ? null : g.distinctKeys),
    G2: g2 ? _n(g2.effSkills) : null, G2name: g2 ? g2n : null,   // v1.5.145：第二模式（默认 long）的 G，进阻断也进打印
    wallDmg: _n(w.dmgPerGame), wallPierce: (w.pierceLand === undefined ? null : w.pierceLand),
    fieldA: _n(fA.atk, 3), fieldADealt: _n(fA.dealtPerGame),
    fieldBClears: _n(fB.clearedPerGame),
    /* 仅供参考、**永不参与判定**：规则红利下的严格胜率（复核 §2-1） */
    fieldBWinRate: _n(fB.winRate, 3)
  };
}

/* 输出密度 / 经济出口探针（v1.5.90，第八轮复核 §6 的"命门"机械化）。
 * 复核的结论：冠军输给"一行代码的最便宜枪"，**不是**目标一致性问题，而是
 * ① **overkill 浪费** ② **输出密度** —— 它 57~65% 的回合在按 ジ，而 ep 峰值只有 2
 * ⇒ "交 tempo 税去攒一种永远花不掉的东西"。本函数把这条病变成可比的数：
 *   `dmgPerRound` = 自己造成的伤害 / 对局回合数（= "每回合平均出手伤害"）
 *   `jiShare`     = 按 ジ 的出手 / 全部成功出手（= "按ジ占比"）
 *   `atkShare`    = 属于**数据驱动伤害卡**的出手占比（与 `aggressionProfile` 同口径）
 * 口径与 `chargeProfile` 一致：5 席同一包自对局、每局固定盐、回合数取自 `st.round`；
 * 伤害归因用事件真字段 **`source`**（`{type:'damage', source, to, amt, via}` —— **不猜字段**，
 * 这一族坑本仓库踩过多次，`from` 是错的）。 */
export function densityProfile(W, params, mode, GAMES) {
  const S = W.EpirusState, T = W.EpirusTrainer, Play = W.EpirusPlay, R = W.EpirusRules;
  const G = GAMES || 20;
  const isDmg = function (k) { const d = R.byKey[k]; return !!(d && d.dmg && d.dmg.amt); };
  let acts = 0, ji = 0, dmgActs = 0, dealt = 0, rounds = 0, games = 0;
  let atkGames = 0, dealtGames = 0;   // v1.5.94：按**局**统计"这一局出过手没有"（第九轮复核 §5-1）
  for (let g = 0; g < G; g++) {
    const st = S.createState(mode === 'long' ? 'long' : 'multi', { next: mulberry32(17000 + g) }, 5);
    st.slotSalt = (Math.imul(g + 2, 0x85ebca6b) ^ 0x27d4eb2f) >>> 0;
    const base = T.policyChooserN(params, 0.15);
    Play.autoGameN(st, [base, base, base, base, base]);
    games++; rounds += st.round;
    let gAtk = 0, gDealt = 0;
    for (const e of st.events) {
      if (e.type === 'action' && e.outcome === 'ok') {
        acts++;
        if (e.key === R.SK.JI) ji++;
        if (isDmg(e.key)) { dmgActs++; gAtk++; }
      } else if (e.type === 'damage' && e.source != null) {
        dealt += e.amt;   // source==null 的伤害是终局收缩（不可归因）⇒ 不计
        gDealt += e.amt;
      }
    }
    if (gAtk > 0) atkGames++;
    if (gDealt > 0) dealtGames++;
  }
  return {
    games: games, rounds: rounds, roundsPerGame: rounds / Math.max(1, games),
    actsPerGame: acts / Math.max(1, games), acts: acts, dmgActs: dmgActs,
    atkActsPerRound: rounds ? dmgActs / rounds : 0,
    /* v1.5.94（第九轮复核 §5-1）——**零出手率与零伤害率必须分两列**：
     * 前者量"这一局有没有出过带 `dmg` 的卡"，后者量"这一局有没有造成伤害"。
     * 只量伤害会漏掉"完全不出手"的包（复核指出这正是 `零伤害率` 一直显示 0% 的原因）。 */
    zeroAtkRate: games ? (games - atkGames) / games : 0,
    zeroDealtRate: games ? (games - dealtGames) / games : 0,
    dmgPerRound: rounds ? dealt / rounds : 0, dealtPerGame: dealt / Math.max(1, games),
    jiShare: acts ? ji / acts : 0, atkShare: acts ? dmgActs / acts : 0
  };
}
/* 蓄能空转探针（v1.5.58，起因：用户实测"蓄能 34 次、电磁炮仅 4 次、第 6 回合三颗全过期"）。
 * 事件是现成的真源（**不猜字段**，先打印过）：
 *   {type:'action', pid, key:'charge', outcome:'ok'}  蓄能出手
 *   {type:'bead', pid, kind:'elec'|'boom', delta:±1}  得珠/耗珠
 *   {type:'beadExpire', ...}                          珠过期
 * ⇒ wasteRate = 过期珠 / 得珠 ⇒ "蓄能来的珠有多少白攒了"。 */
export function chargeProfile(W, params, mode, GAMES) {
  const S = W.EpirusState, T = W.EpirusTrainer, Play = W.EpirusPlay, R = W.EpirusRules;
  const G = GAMES || 20;
  let charges = 0, gained = 0, expired = 0, spent = 0, spentElec = 0, spentBoom = 0, games = 0, rounds = 0;
  const bySeat = [0, 0, 0, 0, 0];
  for (let g = 0; g < G; g++) {
    const st = S.createState(mode === 'long' ? 'long' : 'multi', { next: mulberry32(13000 + g) }, 5);
    st.slotSalt = (Math.imul(g + 1, 0x9e3779b9) ^ 0x5bf03635) >>> 0;
    const base = T.policyChooserN(params, 0.15);
    Play.autoGameN(st, [base, base, base, base, base]);
    games++; rounds += st.round;
    for (const e of st.events) {
      if (e.type === 'action' && e.key === R.SK.CHARGE && e.outcome === 'ok') {
        charges++; if (typeof e.pid === 'number' && bySeat[e.pid] != null) bySeat[e.pid]++;
      } else if (e.type === 'bead') {
        /* 10-23：花珠**按种类分列**（电/爆）——旧口径已把爆珠算进 spent，只是没打印，容易被读成"只认电磁炮"。 */
        if (e.delta > 0) gained += e.delta; else { spent += Math.abs(e.delta); if (e.kind === 'boom') spentBoom += Math.abs(e.delta); else spentElec += Math.abs(e.delta); }
      } else if (e.type === 'beadExpire') {
        expired += (e.delta != null ? Math.abs(e.delta) : 1);
      }
    }
  }
  return {
    games: games, charges: charges, chargesPerGame: charges / Math.max(1, games),
    gained: gained, spent: spent, spentElec: spentElec, spentBoom: spentBoom, expired: expired,
    wasteRate: gained ? expired / gained : 0, spentRate: gained ? spent / gained : 0,
    roundsPerGame: rounds / Math.max(1, games), bySeat: bySeat
  };
}

/* 天火贴/爆闭环探针（2026-11-25 · 对齐 `chargeProfile` 单一真源）：
 * 同一张 5 席镜像自对局表（temp=0.15, mulberry32(13000+g) + slotSalt），按"贴出手 / 贴落地 / 引爆命中 /
 * 空爆 / 席局闭环 / 机会抓手率"同桌测量；loopRate = loopGames/stickGames，分母是席局不是物理对局。
 * R64 已过滤无可引爆符咒的天火 ⇒ fsLegalDecisions 即合法引爆机会。 */
export function firestormProfile(W, params, mode, GAMES) {
  const G = GAMES || 40;
  const R = W.EpirusRules, S = W.EpirusState, T = W.EpirusTrainer, Play = W.EpirusPlay;
  let curseOk = 0, curseLanded = 0, firestormOk = 0, firestormHits = 0, emptyBoom = 0;
  let stickGames = 0, loopGames = 0, boomGames = 0, emptyBoomGames = 0;
  let fsLegalDecisions = 0, fsTakenWhenLegal = 0;
  const base = T.policyChooserN(params, 0.15);
  const wrapped = function (st2, pid, legal) {
    const got = base(st2, pid, legal);
    if (Array.isArray(legal) && legal.some(function (l) { return l && l.key === R.SK.FIRESTORM; })) {
      fsLegalDecisions++;
      if ((got && (got.key || got)) === R.SK.FIRESTORM) fsTakenWhenLegal++;
    }
    return got;
  };
  for (let g = 0; g < G; g++) {
    const st = S.createState(mode === 'long' ? 'long' : 'multi', { next: mulberry32(13000 + g) }, 5);
    st.slotSalt = (Math.imul(g + 1, 0x9e3779b9) ^ 0x5bf03635) >>> 0;
    Play.autoGameN(st, [wrapped, wrapped, wrapped, wrapped, wrapped]);
    const gStick = [0, 0, 0, 0, 0], gHit = [0, 0, 0, 0, 0], gEmpty = [0, 0, 0, 0, 0];
    for (const e of st.events) {
      if (e.type === 'action' && e.outcome === 'ok') {
        if (e.key === R.SK.CURSE) curseOk++;
        else if (e.key === R.SK.FIRESTORM) firestormOk++;
      } else if (e.type === 'curse') {
        curseLanded++;
        if (e.owner != null) gStick[e.owner]++;
      } else if (e.type === 'firestorm') {
        if ((e.n || 0) > 0) {
          firestormHits += e.n;
          if (e.pid != null) gHit[e.pid]++;
        } else {
          emptyBoom++;
          if (e.pid != null) gEmpty[e.pid]++;
        }
      }
    }
    let anyBoom = false, anyEmpty = false;
    for (let p = 0; p < 5; p++) {
      if (gStick[p] > 0) {
        stickGames++;
        if (gHit[p] > 0) loopGames++;
      }
      if (gHit[p] > 0 || gEmpty[p] > 0) anyBoom = true;
      if (gEmpty[p] > 0) anyEmpty = true;
    }
    if (anyBoom) boomGames++;
    if (anyEmpty) emptyBoomGames++;
  }
  return {
    games: G, curseOk: curseOk, curseLanded: curseLanded, firestormOk: firestormOk,
    firestormHits: firestormHits, emptyBoom: emptyBoom, stickGames: stickGames, loopGames: loopGames,
    boomGames: boomGames, emptyBoomGames: emptyBoomGames,
    fsLegalDecisions: fsLegalDecisions, fsTakenWhenLegal: fsTakenWhenLegal,
    detRate: curseOk > 0 ? firestormOk / curseOk : null,
    takeRate: fsLegalDecisions > 0 ? fsTakenWhenLegal / fsLegalDecisions : null,
    loopRate: stickGames > 0 ? loopGames / stickGames : null,
    emptyBoomPerGame: G ? emptyBoom / G : 0
  };
}

/* 用卡谱（11-09 抽成单一来源）。病是当天撞出来的：`SEL_CARDS` 想复用 `behavior-profile.fieldProfile` 数卡，
 *   结果 KD-G2 在镜像口径下读 **8 张**、`tools/card-usage.mjs` 在册读 **9 张** —— 差的正是压在阈值上的
 *   `bigT 0.51%`。两把尺不是"差一点"，是**同一判据有两个不可比的分母**（种子序列与 slotSalt 都不同）
 *   ⇒ 地板不能建在两把尺上，所以把 card-usage 的循环原样搬进来，CLI 与训练侧共用这一份。
 * 口径（与 `tools/card-usage.mjs` 逐字相同，不是"等价重写"）：5 席全是同一枚包（镜像自对局）· ε=0 · temp 0.15 ·
 *   `mode` 默认 multi · 每局 rng = `mulberry32(seedBase + g)`、**不设 slotSalt**（原实现就没有）·
 *   只数 `type==='action' && outcome==='ok'` 的出手 · **用卡数 = 份额 ≥ shareMin 的卡数，含 ジ**
 *   ⚠ 与 `SEL_GRID` 的"种数"差一张 ジ，引用时必须点名以哪把为准。 */
export function cardUsageProfile(W, params, opts) {
  const o = opts || {};
  const T = W.EpirusTrainer, S = W.EpirusState, Play = W.EpirusPlay, R = W.EpirusRules;
  const GAMES = o.games == null ? 60 : Number(o.games);
  const MODE = o.mode || 'multi';
  const SEED0 = o.seedBase == null ? 70000 : Number(o.seedBase);
  const MIN = o.shareMin == null ? 0.005 : Number(o.shareMin);
  const CAT = function (k) { const d = R.byKey[k]; return d ? (d.cat || '') : ''; };
  const ch = T.policyChooserN(params, 0.15, 0);
  const cnt = {}; let acts = 0;
  for (let g = 0; g < GAMES; g++) {
    const st = S.createState(MODE, { next: T.mulberry32(SEED0 + g) }, 5);
    Play.autoGameN(st, [0, 1, 2, 3, 4].map(function () { return ch; }));
    for (const e of st.events) {
      if (e.type !== 'action' || e.outcome !== 'ok' || !e.key || e.pid == null) continue;
      cnt[e.key] = (cnt[e.key] || 0) + 1; acts++;
    }
  }
  const pct = {}; for (const k of Object.keys(cnt)) pct[k] = cnt[k] / (acts || 1) * 100;
  const keys = Object.keys(pct).filter(function (k) { return pct[k] >= MIN * 100; }).sort(function (a, b) { return pct[b] - pct[a]; });
  const defShare = keys.filter(function (k) { return CAT(k) === 'defense'; }).reduce(function (s, k) { return s + pct[k]; }, 0);
  const borderline = Object.keys(pct).filter(function (k) { return pct[k] >= MIN * 100 - 0.15 && pct[k] <= MIN * 100 + 0.15; });
  return { acts: acts, cnt: cnt, pct: pct, keys: keys, distinct: keys.length, defShare: defShare, games: GAMES, mode: MODE,
    seedBase: SEED0, shareMin: MIN, borderline: borderline };
}

/* 侵略性双场探针（v1.5.62，用户裁定：**F 改用场 A**）。
 * 旧 F（fieldRate）的考核依据有两处结构问题（代码证据见 CHANGELOG v1.5.61）：
 *   ① "活跃场"里只有 1 席脚本进攻者，其余 4 席是**冠军自己的副本** ⇒ 量到的是自对局均衡；
 *   ② 分子是硬编码 6 张卡名单（数据驱动看 bigT/dualGun 也带 dmg，未涵盖）。
 * 本函数是**单一真源**（体检 / 筛选器 / 独立探针都调它），两个对置场：
 *   场 A `aggr`（被集火）：4 席脚本猛攻 vs 1 席冠军 ⇒ 冠军的**还手率 + 造成/承受伤害/局 + 胜负**；
 *   场 B `calm`（无压）  ：4 席只ジ   vs 1 席冠军 ⇒ 冠军面对纯攒钱者会不会主动打。
 * 细节：冠军座位**逐局轮换**（g % 5，避免座位相位污染）；伤害归因用事件真字段 **`source`**
 * （打印确认过：`{type:'damage', to, amt, via, source}`；早前猜 `from` 得 0 是错的）。
 * 口径：`atk` = 冠军成功出手里属于**数据驱动伤害卡**（`R.byKey[key].dmg` 存在）的占比。 */
export function aggressionProfile(W, params, GAMES, opts) {
  const R = W.EpirusRules, S = W.EpirusState, T = W.EpirusTrainer, Play = W.EpirusPlay;
  const G = GAMES || 40;
  /* v1.5.133：**诊断钩子**（默认关闭 ⇒ 读数逐位不变）。只改**冠军席**的一个决策规则，做反事实：
   *   `forceAttack`：它选ジ、而当回合 `GUN` 买得起时 → 改判成枪（目标 `T.pickTargetN`，与 G4 的 `pT` 同口径）；
   *   `forceTurtle`：它任何非ジ输出 → 改判成ジ。
   * 动机（`docs/research/archive/2026-11-25-doc-sweep/handoff/HANDOFF-2026-09-19.md` §2.1 的「场B 清场 ↔ 抗只枪单调互斥」）：那条互斥是**沿 `CLEAR_W`
   *   一个旋钮**、比较**两个不同的包**得到的；要判它是不是**根本**的，得在**同一个包、同一 seed 序列**下
   *   只动一个决策规则（与 `probe-ring-ablate.mjs` 的消融同法）。
   *   `forced` = 实际改判次数（**空枪检测**：0 ⇒ 本行无信息，不得读成"改了没用"）。 */
  const HOOK = opts || {};
  const doForceAttack = !!HOOK.forceAttack, doForceTurtle = !!HOOK.forceTurtle;
  /* v1.5.158（DS 09-22）：**换主角钩子** `seatAct`（默认 null ⇒ 本函数读数**逐位不变**，与上面两个钩子同规矩）。
   * 动机：场B 清场是"把击杀收干净"这一能力的官方量具（判据只能是 `fieldB.clearedPerGame`，见 §feasibilityOf），
   * 但它原先只能用**冠军包**当主角 ⇒ 量不了**脚本线**（如 `pickKillSecure`）的收割力 ⇒ 价值表只能看胜率。
   * 有了它，`tools/script-value.mjs` 就能用**同一套官方口径**（同 seeds、同清场判定、同收缩哨兵）量任意脚本。 */
  const seatAct = (typeof HOOK.seatAct === 'function') ? HOOK.seatAct : null;
  const OLD = [R.SK.GUN, R.SK.SWORD, R.SK.SNIPE, R.SK.TANK, R.SK.RAILGUN, R.SK.DRAIN];
  const isDmg = function (k) { const d = R.byKey[k]; return !!(d && d.dmg && d.dmg.amt); };
  function run(kind) {
    let atkOld = 0, atkNew = 0, acts = 0, dealt = 0, taken = 0, takenOpp = 0, wins = 0, draws = 0, rounds = 0, oppAtk = 0, cleared = 0;
    let forced = 0, jiActs = 0, reflActs = 0, reflHits = 0;
    /* 12-19 用户口径：**还手 = 主动伤害卡出手 + 反弹类触发 + 生效的转移伤害**。
     *   反弹这一支本来就同时覆盖三种机制——`resolve.js:654` 把「反弹」架势（`by:'reflect'`）与
     *   **藤甲**（`by:'armor'`，同一条 `type:'reflect'` 事件）合并发出，`resolve.js:357` 把**触发反伤的
     *   原型制御**也发成 `type:'reflect'`（`by:'proto'`）⇒ 旧 `atkWithReflect` 其实早就含了藤甲与反伤原型。
     *   `reflBy` 按因留痕，免得下一个人又要翻引擎才能确认这一栏装了哪几类。 */
    let xferActs = 0; const reflBy = {};
    for (let g = 0; g < G; g++) {
      const me = g % 5;
      /* §E616 `HOOK.mode`（默认 `'multi'` ⇒ 在册读数**逐位不变**，与上面 `seatAct`/`forceAttack` 同一规矩）：
       *   场A/场B 这两条腿原先写死在 3 血短程桌上，而"过线"这道闸其余腿各自选桌（反弹墙/密度/蓄能 = long）
       *   ⇒ 要出"全腿长程"那份平行读数，得能让调用方指定桌形，而不是再抄一份探针实现。 */
      const st = S.createState(HOOK.mode || 'multi', { next: mulberry32(15000 + g) }, 5);
      st.slotSalt = (Math.imul(g + 1, 0x9e3779b9) ^ 0x5bf03635) >>> 0;
      const r = mulberry32(20000 + g);
      const scripted = (kind === 'aggr')
        ? function (state, pid, legal) {
          const a = legal.filter(function (x) { return x.affordable && OLD.indexOf(x.key) >= 0; });
          if (a.length) { const o = S.opponentsOf(state, pid); return { key: a[0].key, target: o[Math.floor(r() * o.length)] }; }
          return { key: R.SK.JI };
        }
        : function () { return { key: R.SK.JI }; };
      const raw = seatAct ? seatAct : T.policyChooserN(params, 0.15);   // v1.5.158：seatAct 钩子换主角
      const champ = (doForceAttack || doForceTurtle) ? function (s2, pid, lg) {
        let r = raw(s2, pid, lg);
        if (doForceAttack && r && r.key === R.SK.JI) {
          const gun = lg.find(function (x) { return x.key === R.SK.GUN && x.affordable; });
          if (gun) { forced++; return { key: R.SK.GUN, target: T.pickTargetN(s2, pid, R.SK.GUN) }; }
        } else if (doForceTurtle && r && r.key !== R.SK.JI) {
          const j = lg.find(function (x) { return x.key === R.SK.JI; });
          if (j) { forced++; return { key: R.SK.JI }; }
        }
        return r;
      } : raw;
      const ch = [];
      for (let i = 0; i < 5; i++) ch.push(i === me ? champ : scripted);
      Play.autoGameN(st, ch);
      rounds += st.round;
      let roundMeNonDmg = false;
      for (const e of st.events) {
        if (e.type === 'action' && e.outcome === 'ok') {
          if (e.pid === me) {
            acts++;
            if (e.key === R.SK.JI) jiActs++;
            if (OLD.indexOf(e.key) >= 0) atkOld++;
            const dmgCard = isDmg(e.key);
            if (dmgCard) atkNew++;
            roundMeNonDmg = !dmgCard;
          } else if (kind === 'aggr' && OLD.indexOf(e.key) >= 0) oppAtk++;
        } else if (e.type === 'reflect' && e.to === me) {
          /* 2026-11-22 用户裁定：F 阻断允许将「反弹触发」计入还手率，而不改历史 fieldA.atk 尺列；
           * 回合内多次反弹最多按 1 手计入 reflActs（防率 > 1.0 且不与主动伤害卡同回合重复记）。 */
          reflHits++;
          reflBy[e.by || 'reflect'] = (reflBy[e.by || 'reflect'] || 0) + 1;
          if (roundMeNonDmg) { reflActs++; roundMeNonDmg = false; }
        } else if (e.type === 'damage') {
          /* v1.5.66: 清场数才是诚实判据 —— 新规则下打 1 点就在全灭判胜里赢，严格胜率变得太容易
           * （线上包场 B 已 100%）=> 改量收缩开始前真的死了几个。收缩的伤 source==null（不可格挡）；
           * 在此之前场 B 里唯一的伤害来源就是冠军本身。
           * ⚠️ v1.5.113（**量具 bug 修复**）：哨兵必须用收缩**自己的标记** `reason === '终局收缩'`
           * （`resolve.js:1146`：`source: null, bypassGuards: true, noMine: true` + `reason: '终局收缩'`），
           * **不能再用 `source == null`** —— 地雷伤害按规则就是无来源（N20 第 6 条），
           * 天火刚被裁定为无目标伤害（R57）也是 `null` ⇒ 旧哨兵会把"收缩前第一颗雷/第一发天火"
           * 误判成收缩开始 ⇒ **场B 清场被系统性少读**（而它正是这一夜的拦路门）。 */
          if (e.source === me) dealt += e.amt;
          if (e.to === me) {
            taken += e.amt;
            /* v1.5.65：终局收缩的伤害**没有 source**（不可格挡、不计来源）⇒ 单独统计，
             * 否则"场 B 里冠军不该挨打"会被收缩的伤打破（实测 3.00/局 = 3 血全掉）。 */
            if (e.source != null) takenOpp += e.amt;
          }
        }
      }
      cleared += preShrinkDeathCount(st.events);
      /* **生效的转移伤害**（用户 12-19 点名要计入还手）：`resolve.js:486` 是"先发事件、后落地"，
       *   所以"这一下转出去有没有真砸到 `dest`"必须回看后面的伤害事件——只认 `to === me`
       *   （我是那个把打我的伤害转走的人）且随后 `dest` 确实掉了 ≥ 转移量的血。
       *   ⚠ 不这么判就会把"声明了转移但目标已死/没落地"算成还手（假高）。 */
      const EV = st.events;
      for (let i = 0; i < EV.length; i++) {
        const e = EV[i];
        if (e.type !== 'transfer' || e.to !== me || e.dest == null || !(e.amt > 0)) continue;
        for (let j = i + 1; j < EV.length; j++) {
          const d = EV[j];
          if (d.type === 'damage' && d.to === e.dest && (d.amt || 0) >= e.amt) { xferActs++; break; }
          if (d.type === 'action' && d.pid === e.dest) break;      // 已经推进到 dest 的下一次出手 ⇒ 这一次没落地
        }
      }
      if (st.winner === me) wins++;
      if (st.winner === 'draw' || st.winner == null) draws++;
    }
    return {
      games: G, actsPerGame: acts / G, atk: acts ? atkNew / acts : 0, atkOldWhitelist: acts ? atkOld / acts : 0,
      reflActs: reflActs, reflHits: reflHits, atkWithReflect: acts ? (atkNew + reflActs) / acts : 0,
      /* `retort` = 还手率的新口径（主动伤害卡 + 反弹[含藤甲/反伤原型] + 生效转移）。
       *   历史 `atkWithReflect` 一字不动（它是§E492 那批在册读数的尺），新判决一律读 `retort`。 */
      reflBy: reflBy, xferActs: xferActs, retort: acts ? (atkNew + reflActs + xferActs) / acts : 0,
      dealtPerGame: dealt / G, takenPerGame: taken / G, takenByOpponentPerGame: takenOpp / G, winRate: wins / G, drawRate: draws / G,
      clearedPerGame: cleared / G, clearedTotal: cleared,
      forced: forced, jiActs: jiActs, jiShare: acts ? jiActs / acts : 0,
      roundsPerGame: rounds / G, oppAtkPerGame: oppAtk / G
    };
  }
  const A = run('aggr'), B = run('calm');
  return { fieldA: A, fieldB: B, atk: A.atk, dealtPerGame: A.dealtPerGame, winRate: A.winRate };
}

export function laserEyePayoff(events, seat, R) {
  const paid = new Set();
  for (const e of events || []) {
    if (e.type === 'voided' && e.by === R.SK.LASER_EYE &&
        (e.byPid === seat || (Array.isArray(e.byPids) && e.byPids.indexOf(seat) >= 0))) {
      paid.add(R.SK.LASER_EYE);
    }
  }
  return paid;
}

export function curseOrphanStats(events, seat, R) {
  let attempts = 0, paid = 0, seenFire = false;
  for (let i = (events || []).length - 1; i >= 0; i--) {
    const e = events[i];
    if (e.type === 'firestorm' && e.pid === seat && (e.n || 0) > 0) seenFire = true;
    else if (e.type === 'action' && e.pid === seat && e.outcome === 'ok' && e.key === R.SK.CURSE) {
      attempts++;
      if (seenFire) paid++;
    }
  }
  return { attempts, paid, orphan: attempts - paid };
}

/* 可独立测试的清场哨兵：只认 damage.reason === '终局收缩' 作分界；地雷/天火 source==null 不提前停表。
 * aggressionProfile 直接调用这份实现（D98 的行为版）；返回收缩开始前的 death 数。 */
export function preShrinkDeathCount(events) {
  let shrinkStarted = false, n = 0;
  for (const e of (events || [])) {
    if (e.type === 'damage' && e.reason === '终局收缩') shrinkStarted = true;
    else if (e.type === 'death' && !shrinkStarted) n++;
  }
  return n;
}

export function preShrinkClearStats(events, seat, actionCount) {
  let ai = -1, shrinkStarted = false;
  const lastDamage = new Map();
  const stats = { deaths: 0, rewarded: 0, shrink: 0, foreign: 0, stale: 0, unattributed: 0, rewards: [] };
  for (const e of events || []) {
    if (e.type === 'action' && e.pid === seat) { ai++; continue; }
    if (e.type === 'damage') {
      const shrink = e.reason === '终局收缩';
      if (shrink) shrinkStarted = true;
      lastDamage.set(e.to, { source: e.source == null ? null : e.source, ai, shrink });
      continue;
    }
    if (e.type !== 'death' || e.pid === seat) continue;
    stats.deaths++;
    const d = lastDamage.get(e.pid);
    if (e.reason === '回魂回合结束' || !d) { stats.unattributed++; continue; }
    if (shrinkStarted || d.shrink) { stats.shrink++; continue; }
    if (d.source !== seat) { stats.foreign++; continue; }
    if (d.ai !== ai || d.ai < 0 || d.ai >= actionCount) { stats.stale++; continue; }
    stats.rewarded++;
    stats.rewards.push({ decision: d.ai, pid: e.pid });
  }
  return stats;
}

export function fieldBPair(baseClear, candidateClear, tolerance = 0) {
  const b = baseClear == null || baseClear === '' ? NaN : Number(baseClear);
  const c = candidateClear == null || candidateClear === '' ? NaN : Number(candidateClear);
  const tol = Math.max(0, Number(tolerance) || 0);
  if (!isFinite(b) || !isFinite(c)) return { base: isFinite(b) ? b : null, candidate: isFinite(c) ? c : null, delta: null, regress: null };
  const delta = c - b;
  return { base: b, candidate: c, delta, regress: delta < -tol };
}

/* ===== 技能广度 S 的**权威定义**（v1.5.91，用户裁定的口径）=====
 * 用户要的目标形状：**`目标 = H + T·S`**，其中
 *   H = 与**胜率**相关的强度项（本项目 fit 的主项就是自对局回报均值 `fitAvg`；外部标尺是 A 考卷 1st%）；
 *   S = **技能广度**（本函数算的那个量）；T = 交换率（`EPIRUS_DIV_W` 那一族）。
 *   写成 `G = H − T·S'` 也成立，只要把 `S'` 定义成"集中度"= ln(K_menu) − S —— 两种写法同构；
 *   **本仓库统一按 `H + T·S` 陈述**，免得符号打架。
 *
 * **为什么不按"落地伤害"加权**（用户 v1.5.91 逐条否掉，记在这里免得以后又有人提）：
 *   ① 梯度会全给最便宜的可重复攻击卡（枪）⇒"大家都跑去用枪了"；
 *   ② 伤害只是**一条轴**，卡的价值分布在多条轴上（伤害 / 穿透 / 防御 / 经济）：很多卡贵的理由是
 *      **穿透能力**而不是伤害；而防御类卡伤害恒 0 ⇒ 被权成 0 ⇒ **量不出防御技能的使用**；
 *   ③ 更根本的一条：任何"按卡打分"的权重都会给某张卡一个**专属梯度** ——
 *      v1.3.7 的 `hold+conv`"literally 在为『ジ→激光剑』这一个循环付钱"就是这个失败的活例。
 *   ⇒ 所以 S 用**熵**（对卡对称、无专属梯度），只把"支持集"按 `rules.js` **自己声明的 `cat`** 分层。
 *
 * 定义（唯一真源就是下面这段代码）：
 *   n_k       = 自对局里 `outcome==='ok'` 且 `key!==ji` 的动作计数（**与门禁同源**，见 D74）
 *   N         = Σ n_k；K_menu = `rules.js` 里带 `cat` 的非ジ技能数（**固定常量**，不随"能不能付得起"变化）
 *   S_cat     = H(`cat` 的边缘分布)                       ← "用了几**类**"（能量/攻击/防御/特殊）
 *   S_within  = Σ_c share_c · H(第 c 类**内部**的卡分布)     ← "每一类里铺得开不开"
 *   S         = S_cat + S_within  ≡ H(全部非ジ卡的分布)
 *               ⚠️ 分层熵**恒等于**平铺熵（这是数学事实，不能装作发现了新量）——
 *                  分层带来的不是新总量，而是**可读性**：S 低到底是"只敢用一类"，还是"每类只薅一张"。
 *   S_norm    = S / ln(K_menu) ∈ [0,1]（**固定分母** ⇒ 不能靠"把菜单变穷"刷分，v1.5.86/DIV_K 的教训）
 *   G_eff     = exp(S)  —— 与历史的 `G 有效技能数` **同值**（口径不变 ⇒ 历史读数仍可比）
 *   maxCardShare = 出现最多的那张卡的占比（**反 spam 守卫**）
 *     ‖ 10-29 现状：`degeneracyVerdict` 吃它，`promote` 里**只打印不阻断**（升阻断等用户裁，理由见下面那只函数的注释）
 *     ‖ ⚠ 它比 S/G_eff 更**剂量敏感**：同一枚包 20 局 63.0% ‖ 60 局 51.9%（`docs/research/archive/2026-11-06-october-sweep/REVIEW-STRENGTH-RULER-2026-10-29-qoder.md §附录`）
 *   catsUsed  = 占比 ≥1% 的类数（给人读的"覆盖了几类"）
 * ⚠️ 样本敏感（`docs/METHODOLOGY.md` 规则 22）：同一个包 n5=3.08 / n10=2.99 / n20=4.24 / n40=4.54
 *   ⇒ 返回值**必须带 N 与 games**，打印时一起报；小样本之间的 S 差**不可比**。
 * 本函数**只测量**：不参与 fit、不参与任何阻断（改 fit 的归一化是另一件独立的事，改了必须记 pre/post 分界）。 */
/** v1.5.227：「**最大单卡落地份额**」只在这里算一次（探针 / 训练 / 门都 import 它）。
 * 口径与 `mirrorHealth.effSkillsLand` **逐字同源**：只数**真卡名**（`R.byKey[k]` 存在），分母用**过滤后**的 `landedTotal`。
 * 病（我自己 09-25 踩的，值荒谬到一眼能看出）：`landByKey` 是**未过滤**的 —— 它按 `damage.via` 统计，而 `via`
 *   有一批取值不是一张卡（"终局收缩"、"叠盾反噬"…），`landedTotal` 却是过滤后的数
 *   ⇒ 直接 `max(landByKey) / landedTotal` 会算出 **44900%**（实测 `v7teach-32`，那粒只剩 1 张真卡）。
 * ⇒ 写成一个函数，省得三处各写一遍再各错一遍。 */
export function landShareOf(W, mh) {
  const R = W.EpirusRules, by = (mh && mh.landByKey) || {}, tot = (mh && mh.landedTotal) || 0;
  let key = null, count = 0;
  Object.keys(by).forEach(function (k) { if (R.byKey[k] && by[k] > count) { count = by[k]; key = k; } });
  return { key: key, count: count, total: tot, share: tot ? count / tot : 0 };
}

export function breadthProfile(W, params, mode, GAMES) {
  const S = W.EpirusState, T = W.EpirusTrainer, Play = W.EpirusPlay, R = W.EpirusRules;
  const G = GAMES || 20;
  const byKey = R.byKey || {};
  const catOf = function (k) { return (byKey[k] && byKey[k].cat) || '(未分类)'; };
  const menu = Object.keys(byKey).filter(function (k) { return k !== R.SK.JI && byKey[k] && byKey[k].cat; });
  const K_menu = menu.length || 1;
  const cats = {};   // 声明的类集合（固定，不受实测影响）
  Object.keys(byKey).forEach(function (k) { if (k !== R.SK.JI && byKey[k] && byKey[k].cat) cats[byKey[k].cat] = 1; });
  const K_cat = Object.keys(cats).length || 1;
  /* v1.5.93：**功能角色表**（8 个角色：economy/defense/pierceBoth/pierceReflect/pierceDefense/burst/damage/utility）
   * —— 真源是 `js/train/evo.js` 的 `roleOf`，这里**只调它、不自己再写一张表**（"清单两处各写一遍必出事"）。
   * 没有它时退回 `cat`（老沙箱/老包），保证这个探针不会因为缺一个函数就崩。 */
  const roleOf = function (k) {
    if (typeof T.roleOf === 'function') return T.roleOf(k);
    return (byKey[k] && byKey[k].cat) || '(未分类)';
  };
  const rolesDecl = {};   // 声明的角色集合（固定）
  Object.keys(byKey).forEach(function (k) { if (k !== R.SK.JI) rolesDecl[roleOf(k)] = 1; });
  const K_role = Object.keys(rolesDecl).length || 1;
  const h = function (arr) {
    let tot = 0; for (const x of arr) tot += x;
    if (tot <= 0) return 0;
    let e = 0; for (const x of arr) { if (x > 0) { const p = x / tot; e -= p * Math.log(p); } }
    return e;
  };
  const cnt = {}, catCnt = {}, roleCnt = {};
  let N = 0;
  for (let g = 0; g < G; g++) {
    const st = S.createState(mode === 'long' ? 'long' : 'multi', { next: mulberry32(21000 + g) }, 5);
    st.slotSalt = (Math.imul(g + 3, 0x9e3779b1) ^ 0x165667b1) >>> 0;
    const base = T.policyChooserN(params, 0.15);
    Play.autoGameN(st, [base, base, base, base, base]);
    for (const e of st.events) {
      if (e.type === 'action' && e.outcome === 'ok' && e.key && e.key !== R.SK.JI) {
        const c = catOf(e.key), r2 = roleOf(e.key);
        cnt[e.key] = (cnt[e.key] || 0) + 1;
        catCnt[c] = (catCnt[c] || 0) + 1;
        roleCnt[r2] = (roleCnt[r2] || 0) + 1;
        N++;
      }
    }
  }
  const S_flat = h(Object.keys(cnt).map(function (k) { return cnt[k]; }));
  const S_cat = h(Object.keys(catCnt).map(function (c) { return catCnt[c]; }));
  const S_role = h(Object.keys(roleCnt).map(function (r2) { return roleCnt[r2]; }));
  let S_within = 0;
  const catShares = {};
  Object.keys(catCnt).forEach(function (c) {
    const share = catCnt[c] / Math.max(1, N);
    catShares[c] = share;
    const inner = Object.keys(cnt).filter(function (k) { return catOf(k) === c; }).map(function (k) { return cnt[k]; });
    S_within += share * h(inner);
  });
  const roleShares = {};
  Object.keys(roleCnt).forEach(function (r2) { roleShares[r2] = roleCnt[r2] / Math.max(1, N); });
  let maxCardShare = 0, maxCardKey = null;
  Object.keys(cnt).forEach(function (k) { const p = cnt[k] / Math.max(1, N); if (p > maxCardShare) { maxCardShare = p; maxCardKey = k; } });
  /* v1.5.145（用户裁定："最大单卡占比要排除 ji"）：这里**本来就**排除了ジ（上面的计数条件 `key !== R.SK.JI`），
   * 但打印里只给数字 ⇒ 用户看到 59.5% 会以为那是ジ的份额。⇒ 把**卡名**一并返回/打印，读者一眼可验。 */
  const catsUsed = Object.keys(catShares).filter(function (c) { return catShares[c] >= 0.01; }).length;
  const rolesUsed = Object.keys(roleShares).filter(function (r2) { return roleShares[r2] >= 0.01; }).length;
  return {
    games: G, N: N, K_menu: K_menu, K_cat: K_cat, K_role: K_role, menuSize: menu.length,
    S: S_flat, S_cat: S_cat, S_within: S_within,
    S_role: S_role, S_roleWithin: S_flat - S_role,
    S_norm: S_flat / Math.log(K_menu),
    G_eff: Math.exp(S_flat), G_cat: Math.exp(S_cat), G_role: Math.exp(S_role),
    maxCardShare: maxCardShare, maxCardKey: maxCardKey, catsUsed: catsUsed, rolesUsed: rolesUsed,
    catShares: catShares, roleShares: roleShares, counts: cnt
  };
}

/* ===== 2026-10-29（DS · 强度尺修复 ‖ 千问 13:4x 按实测改接线）：反退化门（纯函数） =====
 * 病：一只「只**反弹**」（`reflect`，cost=0 的后手防御，**不是** 3EP 的镜面反射 `mirror`——后者实测 0.3%）的笨蛋
 *   在这 16 格 arena 上夺1 **65.3%**，参照包 v7 只有 **40.4%**。机制见台账第二十九段：
 *   反弹把打在它身上的枪/坦克伤害**以它为 source** 重投给攻击者（`resolve.js:519-521`），而长局打满突死线后
 *   全灭按**累计造成伤害**判胜（`resolve.js:1400-1417`）⇒ "不还手"也能靠替对手记账拿下夺1。
 *   （锚 `docs/artifacts/ladder-anchor.json` ‖ `ladder --guard` 判红 exit 4）。
 *   ⚠ 这一格 DS 写的是 66.7%、锚里是 65.3%——我 13:4x 一度判它"引错了尺"，**那是我的归因错**：
 *     同一枚尺实测 reflect 夺1 = 20 局/格 **64.7%** ‖ 40 局/格 **66.6%** ‖ 120 局/格 **65.3%**
 *     ⇒ 区间是**剂量**给的，不是两把尺给的 ⇒ 引用这格必须带剂量（ rung 自身 ±2pt 的剂量敏感性也是新量到的一格）。
 * 两道**可失败**的门（纯函数 ⇒ 可以喂合成输入验它有没有牙，`preflight2` ⑦ 就干这件事）：
 *   ① degeneracyVerdict(brd)：非ジ最大单卡占比 ≥ 阈值 ⇒ 判退化；
 *   ② arenaGuardVerdict(anchor)：任何一枚固定单技能打法的夺1 ≥ 参照包 ⇒ 这套 arena 不能当强度尺。
 * ⚑ **接线现状（10-29 改）**：② 走研究侧硬失败（`ladder --guard` exit 4）✔；① 在产品侧 `promote` **只记录不阻断**——
 *   理由量出来了两条：全池 30 枚同口径有 **5 枚 ≥60%**（含硬档 `G12H1`、`R-s123`），且 20 局那一档同一枚包跨到 60 局能摆 12.6pt
 *   （`docs/research/archive/2026-11-06-october-sweep/REVIEW-STRENGTH-RULER-2026-10-29-qoder.md §附录`）⇒ 阈值+剂量都还没定，升阻断等用户点名。
 *   ⇒ 返回值里 `maxShare` / `minN` **每一格都带**（早先只在正常路径带 ⇒ 打印方一判 underpowered 就拿到 undefined，显示成 NaN%）。 */
export function degeneracyVerdict(brd, opts) {
  const o = opts || {};
  const maxShare = (typeof o.maxShare === "number") ? o.maxShare : 0.60;
  const minN = (typeof o.minN === "number") ? o.minN : 100;
  const share = Number(brd && brd.maxCardShare);
  const N = Number(brd && brd.N);
  const key = (brd && brd.maxCardKey) || null;
  if (!isFinite(share)) return { level: "unknown", fail: false, share: NaN, key, N, maxShare, minN, reason: "读不出 maxCardShare（探针缺失）" };
  if (isFinite(N) && N > 0 && N < minN) return { level: "underpowered", fail: false, share, key, N, maxShare, minN, reason: "非ジ出手只有 " + N + " < " + minN + " ⇒ 不判（样本不足，不是合格）" };
  const fail = share >= maxShare;
  return { level: fail ? "degenerate" : "ok", fail, share, key, N, maxShare, minN };
}

export function arenaGuardVerdict(anchor, opts) {
  const o = opts || {};
  const margin = (typeof o.margin === "number") ? o.margin : 0;
  const rungs = (anchor && Array.isArray(anchor.rungs)) ? anchor.rungs : [];
  const v7 = Number(anchor && anchor.v7Win);
  const fixed = rungs.filter(function (r) { return r && r.key !== "v7" && r.key !== "rand" && isFinite(Number(r.win)); });
  if (!fixed.length || !isFinite(v7)) return { level: "unknown", fail: false, reason: "锚里缺固定打法行或 v7 行 ⇒ 读不出（不是合格）" };
  let best = fixed[0];
  fixed.forEach(function (r) { if (Number(r.win) > Number(best.win)) best = r; });
  const bestWin = Number(best.win), bestKey = best.key;
  const fail = bestWin >= v7 - margin;
  /* ⚠ 口径：ladder 锚里的 win/v7Win 是**百分点数**（65.26 = 65.26%），不是 0..1 比例 ⇒ 打印不许再乘 100
   *   （第一版乘了 100，输出「6526.0%」——这就是"口径写错"的活例，留在这里当反例）。 */
  return { level: fail ? "broken-arena" : "ok", fail, bestWin, bestKey, v7Win: v7, margin,
    reason: fail ? ("固定打法「只" + bestKey + "」" + bestWin.toFixed(1) + "% ≥ 参照包 v7 " + v7.toFixed(1) + "% ⇒ 这套 arena 会把退化读成进步")
                 : ("最好的固定打法「只" + bestKey + "」" + bestWin.toFixed(1) + "% < v7 " + v7.toFixed(1) + "% ⇒ arena 有下限刻度") };
}

/** v1.5.234：**不认识的 `--` 参数必须响亮失败**（仓规：静默忽略 = 假读数）。
 * 病：我今天两次栽在这里 —— `probe-ep-reach --cost=3`（该工具没有这个参数）与
 *   `probe-bead-loop --fields=mirror`（**头注写了、代码没实现**）⇒ 两次读数都照旧出来，
 *   而我会以为"我控制了这个变量"。凡"文档承诺、代码没实现"的参数都是静默坑。
 * 用法：在各量具开头 `rejectUnknownFlags(process.argv.slice(2), ['games','pack'], 'probe-x');` */
export function rejectUnknownFlags(argv, known, tool) {
  const bad = argv.filter(function (a) {
    if (a.indexOf('--') !== 0) return false;
    return !known.some(function (k) { return a === '--' + k || a.indexOf('--' + k + '=') === 0; });
  });
  if (bad.length) {
    console.error('⛔ [' + tool + '] 不认识的参数：' + bad.join(' '));
    console.error('   ⇒ 仓规：不认识的 `--` 参数必须**响亮失败**（静默忽略会让"我以为我控制了这个变量"变成假读数；');
    console.error('     `probe-ep-reach --cost` 与 `probe-bead-loop --fields` 两次都栽在这里）。');
    process.exit(64);
  }
}

/* v1.7.101（用户 10-18：「配对 SE 要成硬规矩」）：**配对统计的唯一实现**。
 *   为什么抽到这里：`evaln-noise` / `probe-pool` / `analyze-swap-gain` 各自写了一遍 mean/SE/t，
 *   而"算术有第二份"在这个仓出过事（§E136 那条就是"配对算术只有一份"）。
 *   ⚠ 两条**不许含糊**的边界（都是实测踩过的）：
 *     ① `n < 2` ⇒ **没有噪声估计**，不许返回 `se: 0`（那会被读成"量出来是 0"）；
 *     ② `se === 0` 且均值非零 ⇒ `t` 无定义，不许写成 `Infinity`（会印出 `t=∞` 当"铁证"）。 */
export function pairedStats(diffs) {
  const d = (diffs || []).filter(function (x) { return typeof x === 'number' && isFinite(x); });
  const pos = d.filter(function (x) { return x > 0; }).length;
  const neg = d.filter(function (x) { return x < 0; }).length;
  if (d.length < 2) {
    return { n: d.length, mean: d.length ? d[0] : NaN, se: null, t: null, pos: pos, neg: neg,
      why: 'n<2 ⇒ 没有噪声估计（不许把 se 当 0）' };
  }
  const n = d.length;
  const m = d.reduce(function (a, b) { return a + b; }, 0) / n;
  const sd = Math.sqrt(d.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / (n - 1));
  const se = sd / Math.sqrt(n);
  return { n: n, mean: m, se: se, t: se > 0 ? m / se : null, pos: pos, neg: neg,
    why: se > 0 ? null : 'SE=0 ⇒ t 无定义（不许印 t=∞）' };
}
/** 一句话判读：`均值 ± SE（t）` + 判得动/判不动。**n<2 或 SE=0 时明说"没有噪声估计"**，不给数字。 */
export function fmtPaired(label, diffs, unit) {
  const s = pairedStats(diffs);
  const u = unit || 'pt';
  if (!s.se) return '[' + label + '] n=' + s.n + ' ⇒ **' + s.why + '**（均值 ' + (isFinite(s.mean) ? s.mean.toFixed(2) : '?') + u + '，但不可判幅度）';
  const verdict = Math.abs(s.t) < 2 ? '方向一致、幅度判不动（|t|<2）' : '判得动（|t|≥2）';
  return '[' + label + '] ' + s.mean.toFixed(2) + ' ± ' + s.se.toFixed(2) + u + '（t=' + s.t.toFixed(2) + '，n=' + s.n +
    '，同号 ' + s.pos + '+' + s.neg + '−）⇒ ' + verdict;
}
