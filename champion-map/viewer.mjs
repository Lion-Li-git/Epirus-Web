/* §E293 可交互查看器 v2 —— 用户 10-04 六条反馈逐条落地（本版是对 §E292 v1 的整页重写）：
 *   ① 「二维的地板和点脱节了」→ 位图不再走 setTransform（v1 的矩阵按图像像素算，缩放时场和点各走各的）。
 *      现在把**同一个 map()** 作用到场网格的四个角，用 drawImage(矩形目标) 贴 ⇒ 地板和点在数学上是同一变换。
 *   ② 「三维版做的还挺好看」→ 保住（模式 = `三维势阱`），只把它抽成"有高度的那个视图"。
 *   ③ 「二维行为轴版本的点颜色就表示家族好了，底下给出图例，按家族顺序放并可以选择高亮特定点」
 *      → 二维/一维默认色 = 家族；页底一条**家族图例 = 按钮**，按成员数从多到少排；点一个就把该家族之外的点压到
 *        alpha 0.10（可多选，有"清除高亮"）。
 *   ④ 「把一维和三维行为轴也放到网页里吧，三维行为轴的就只能用点颜色表示势了」
 *      → 四个模式：`一维`（F 排序带 + H/珠价分解条，718 枚全可数、零重叠）‖ `二维行为轴` ‖
 *        `三维行为轴`（x3/y3/z3，颜色**只能**是势 F）‖ `三维势阱`（地板 = 势场、柱高 = U）。
 *   ⑤ 「做一个调整网页底色的模块，不然有时候对比度会太低了」→ 底色预设 + 取色器；setBg() 按亮度自动翻
 *      墨色/淡色（亮底 ⇒ 深字），并把 CSS 变量一起换掉（面板、图例、提示框跟着变）。
 *   ⑥ 「切换的时候会卡一下……T 滑杆点一下就卡死完全没法用」→ 根因是每次改 T 都重跑 150×150 格 × 718 点 IDW
 *      （含每格一次全排序）≈ 3 亿次运算。现在**邻域只算一次**（每套坐标轴一份，缓进 Int16Array/Float32Array），
 *      并且每格存的是 Σw、Σw·H、Σw·S 三个加数和 —— 换 T 只是"每格两次乘加"（96×96 ⇒ 约 1e5 次操作，亚毫秒级）。
 *      所有重绘经 requestAnimationFrame 合并，一帧最多画一次。
 *
 * 自包含：数据内联进 HTML、纯原生 JS + Canvas，**不引任何 CDN**（离线可开）。
 * 坐标来自 `coords.tsv`（由 `docs/artifacts/e287-out/e287-figs.mjs` 算好后拷进来）⇒ 交互页与静态图共用同一批坐标，不重算不漂移。
 * 用法：node champion-map/rebuild-map.mjs   # 正路（先 build-view/data 再烘）
 *       node champion-map/viewer.mjs [--fit=data/build/coords-view.tsv] [--out=index.html]   # 直烘仅当 build-view 已最新
 *
 * §E294 追加（用户 10-04 第二轮：「旋转和缩放中心出问题了，一维也因此被裁掉了一块。
 *   二维的背景图能不能直接扩散到所有点的范围并且卡住缩放上界，不要看起来背景图很割裂」）：
 *   ⑦ **真凶是 `clear()` 里多叠的一个 dpr 变换**：全页坐标本就按设备像素算（恒等变换约定），再乘 dpr ⇒
 *      dpr=1.75 的屏幕上整个场景放大 1.75 倍绕原点偏到右下 ⇒ 旋转/缩放的视觉支点全错、一维底部被裁。
 *      **无头截图 dpr=1 恰恰看不出来** —— 这轮起截图一律带 --force-device-scale-factor=1.75 复核。
 *      缩放公式另有一处独立的错（少了画布中心项），一并修。
 *   ⑧ 势场网格从"截尾范围"改成**全体点的 min/max + 3% 边距**（视野拟合仍用截尾，两套范围分开存）⇒
 *      没有一枚点脚下悬空；缩放/平移由 clampView 卡死：k 的下界 = 场恰好铺满视口，平移区间 = 场始终盖住视口。
 *   ⑨ 三维势阱的地板从 9216 枚方片改成**整张位图一次仿射贴上**（z=0 在正交相机下就是仿射）⇒
 *      格缝抗锯齿网纹消失，还省一次排序；旋转轴心从"场的中点"改成**云团质心**（绕偏轴扫 → 绕云团转）。
 *
 * §E295 追加（用户 10-04 第三轮：「二维的底和图又错位了。底图效果不好，雾蒙蒙的；势阱版还不如旧底图，边缘割裂。
 *   把势阱版做成二维版的一个选项，点一下无缝平面/立体切换。三维渲染左键拖动、右键旋转」）：
 *   ⑩ **错位的真凶**：旧二维的矩形贴法把位图行 0（数据 y0）贴到了 y1 的屏幕位置 ⇒ **上下颠倒**。
 *      修法不是补丁而是**合并**：平面与立体共用同一台渲染器（drawMap）、同一条仿射贴图路径 ⇒ 不可能再各贴各的。
 *   ⑪ **雾蒙蒙**：位图改成**不透明**——每格把势色按覆盖度合成到底色上（4 次幂淡出，远处=纯底色），
 *      半透明牛奶晕消失；立体态的透明边割裂也一并消失（位图之外就是底色，边界在视觉上不存在）。
 *   ⑫ **无缝切换**：地图模式一个"立体"按钮 = 相机在 FLAT（正俯视，投影退化为旧二维地图）与 SOLID 之间
 *      插值 + 柱高从 0 长到 U（520ms 缓动）——不是跳页面，是同一台相机躺下/起来。
 *   ⑬ **左键平移、右键旋转**（地图立体态与三维行为轴都如此）；contextmenu 在画布上禁掉。
 *
 * §E296 追加（用户 10-04 第四轮：「切换动画立起来的同时发生了旋转，应该原地立起来；
 *   底图每个点扩散出来的势函数是扁的而不是正圆的（中间空位也很大）；二维版缺了原先的"过线"范围」）：
 *   ⑭ **原地立起**：FLAT/SOLID 改成**同一方位角**（yaw 都是 −π/2）只差俯仰 ⇒ 平面→立体只压 pitch、yaw 不动；
 *      立体→平面才把 yaw 插回正北（平面图必须北朝上）。
 *   ⑮ **势晕是扁的 + 空位大**：根因 = 场的距离在**数据空间**算，而屏幕上两轴比例尺差 ~4 倍
 *      （bx≈295 px/单位 vs byy≈74）⇒ 数据空间的圆上屏是 4:1 扁椭圆，且扁轴上淡出半径只盖 ~8px、
 *      点距 ~37px ⇒ 中间空位。修法 = 距离一律按**屏幕度量**（dx·bx, dy·byy），网格按显示跨度分配
 *      （显示空间里格子是正方形）；淡出尺度 3.5×（屏幕度量下的）最近邻中位数。
 *   ⑯ **过线范围**（§E287 判据；2026-11-11 后数据在 data/feasibility.tsv）：过线包周围 1.2×nmed 的**盘并**——
 *      烘一张与场同网格的绿色 overlay（同一矩阵贴上，alpha 0.13）+ 走格边画并盘边界线（旧静态图
 *      edgesOf 的移植）；平面/立体两态都画；悬停明细里标注 过线✓/未过线。
 *
 * §E297（用户 10-04 第五轮：「势阱图的高度轴反了，变成阱底在上面能量高的反而在下面」）：
 *   ⑰ 柱高原来取 U = F_max − F ⇒ 高 F 反而贴着地板。改成**柱高 = F − F_min**（能量高的在上）。
 *   ⑱ 连带查出**地板配色也反了**：原来按 U 上色 ⇒ 低 F 那枚脚下是红、高 F 是蓝，与图例（红 = F 高）和点色全部相反
 *      （实测修前：低 F 脚下 [101,64,81] 红 / 高 F 脚下 [60,109,141] 蓝）。改成按 F 上色，三处同向。
 *   ⑲ 顺手清掉标签里自相矛盾的话：F = H + T·S 里 H=夺1率、S=广度**都是越大越好**（rank 1 = F 最高 =
 *      线上冠军那一端），所以旧文案"贴基线 = 阱底（最好）"是错的 ⇒ 图例/提示/明细一律改成显式
 *      "F 高 = 好 / F 低 = 差"，不再用阱口阱底说好坏。
 *      ⚠ 代价（留给用户裁定）：按"高度 = F"画，冠军在**峰顶**而不是阱底 —— "势阱"这个名字在这种约定下是反的；
 *        要恢复"冠军在阱底"只需把柱高翻回 F_max − F（一个常数），但那正是本轮点名"反了"的方向。
 *
 * §E298（用户 10-04 第六轮：「加一个选项可以自动选择要顶还是底；过线范围好像是沿用旧图，只有很少的点有写是否过线，
 *   要是耗时不长的话就把所有点都搞一遍做一个精度更高的过线范围」）：
 *   ⑳ **顶/底开关**（按钮"好在上 ⇅"，深链 `&dir=bottom`）：只翻高度方向，**颜色恒为 红 = F 高** ⇒ 两态下图例/点色/地板
 *      永远同向，翻的只是"把好的那头放在顶上还是放在阱底"。一维阶梯同步跟这个开关。
 *   ㉑ **过线扩到全量**：旧图吃的是包自己 META 的历史 `feasibility.ok`（面板只 94 枚有值；全表也只有 482/718，
 *      且那 482 枚**跨 6 个 opps 层**，而 §E287 实测"只换 opps 池过线率 45.7%→6.4%"= 六把尺混画）。
 *      ⇒ 新脚本 `e287-feas.mjs` **照抄 promote-champion 的调用配方**（同一个 `feasibilityOf` 单一真源、
 *        同一份 `feasPlan` 样本量 n=20/aggr40/seat100），对 718 枚现跑一遍：113 过 / 605 不过 / 0 错，7.6 分钟。
 *        自检：4 枚历史过线包全部复现 ok=1；eco-34-v7 复现"场B 清场 0.00 ⇒ 挡"（与 audit-lib 注释里点名的例子一致）。
 *      ⚠ 与包内历史记录一致率 **417/482 = 86.5%**，65 处分歧里 25 枚"历史过→现在不过"（栽在 v1.5.145 才加的
 *        G(long)<3、以及偏座判据的零分布 p 门槛）、40 枚"历史不过→现在过" ⇒ **本图画的是"按今天的闸会不会过"**，
 *        不是"当年怎么过的门"。图例里把判据来源标出来了。
 *
 * §E299~§E302（第七、八轮）过线**怎么标**这条线来回三次，结论是"别画范围"：
 *   ㉒ DS：绿区太大 ⇒ 把盘半径缩到 1.4×nmed、又建一张 6× 细网 mask 想解分辨率 ⇒ 但 `buildBitmap` 造 `FL` 时
 *      没带 `okMF/okGx/okGy` ⇒ 细网从没上过屏，屏幕上只剩粗格降采样的**方块**（用户："他搞半天全改坏了"）。
 *   ㉓ 我：换成"局部过线率场 + 插值等值线 + 阈值滑杆 + 覆盖率/纯度读数"，纯度从 53.1% 做到 88%。
 *   ㉔ 用户：「现在这个绿区还会把底图盖掉，把二维的绿区删掉吧，留着绿点就行了」⇒ **绿区/等值线/滑杆全删**，
 *      只留逐枚**绿环**（= 这枚自己过了今天那道闸）+ 悬停明细里"栽在哪条腿"。为什么不该再画回去，写在 `buildNB` 末尾。
 */
import { readFileSync as _readFs, writeFileSync, existsSync } from 'node:fs';
import * as slotIdentity from './slot-identity.mjs';   /* §E600-A：活槽身份的唯一解析处 */
/* §E333 本仓工作树是 CRLF（autocrlf），而下面八处读表全是 `split('\n')` ⇒ 每行**末列**会带一个裸 \r，
 *   末列的名字就变成 "path\r" 这种查不到的键（本班 coords.tsv 的 path 列正好在末列，被 git checkout 兜一圈后就瞎了）。
 *   与其在八处各写一遍归一，不如在读文件这一步统一 ⇒ 任何新增的表都自动免疫这一族。*/
const readFileSync = (f, enc) => _readFs(f, enc || 'utf8').replace(/\r\n/g, '\n');
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const a = process.argv.find(x => x.indexOf('--' + k + '=') === 0); return a ? a.slice(('--' + k + '=').length) : d; };
/* §E303 从 `docs/artifacts/e287-out/` 挪到仓库根的 `champion-map/`（用户：「不要放在很深的文件夹里面」）。
 *   文件名一律去掉 `e287-` 前缀；**输入表是拷进来的**：`coords.tsv` 由 `docs/artifacts/e287-out/e287-figs.mjs`
 *   算出来（它吃 `results/`〔用户私有〕+ gitignored 的臂产物 ⇒ 换机不能重算），重算后要手工拷到本目录。*/
const OUT = arg('out', 'index.html');
/* 四格卷读哪一族列（11-11 用户令「转正：先跑 long 批再切显示」⇒ 主尺 = F2 滚动夹具的综合分 C·R）。
 *   列名 = XCOL + 格数 + XSUF + 桌形后缀：C2R/C2RL = (P2 + P2R)/2，A 轴脚本桌 v2 ‖ B 轴 F2 滚动夹具。
 *   XSUF='' 是旧固定夹具那一族（C2/C2L = (P2+P2B)/2，D-33），**冻结在数据层**不再当显示源。
 *   ‖ P = 页面剂量（A 轴单侧）‖ X = ε=0 考卷口径（历史对照）。
 *   ⚑ 必须在这里定义：生成侧的空洞守卫（比 var st 更早执行）要读它；页内 st.XP/st.XSUF 由这里插值，
 *     不许在页面里再写死一份（两处各写一遍 = 早晚漂移，白名单同族病）。 */
const XCOL = 'C';
const XSUF = 'R';
/* ===== 主尺的**身份**不写在这里，住在注册表里（11-12 数据模型 A）=====
 *   `data/rulers.tsv`  = 每条尺的 axis/status/label/batch_id（status=current 且 axis=B 的那条就是现在算数的 B 轴）
 *   `data/batches.tsv` = 那条尺的 batch 行，`champ` 列是夹具成员（'+' 分隔）
 *   为什么非搬不可：这段代码原来在**三处**写死 F2 那四枚的名字（补测命令 ‖ 烘页日志 ‖ 页内尺说明），
 *   而 11-12 实测全仓**没有任何门禁读 rulers.tsv**（tools/ scripts/ champion-map/*.mjs 三处 grep 全空，
 *   只有 6 个 pipeline 工具读它）⇒ 真换 B 轴尺的那天，注册表改了、读数改了、页面出处没改，而且一条都不红。
 *   ⚠ 列名拼法（XCOL/XSUF）留在代码里是有意的：那是 display.tsv 的物理列名，注册表没有这一维。
 *     所以这里把"注册表里当前那条 C 尺 ↔ 页面这一族怎么拼"钉成一张表：**认不出就拒绝出图**，
 *     而不是继续拿旧文案往下印 —— 新增一族列名本来就要改这里，这条守卫只是把"要改这里"变成响亮的前提。 */
const RULER_FAMILY = { 'c-cr': ['C', 'R'] };
/* `--datadir=` 是给**反向实验**用的（gate-audit R4 第③步要造一个"它该抓的注册表"）：
 *   没有这个口子就只能去改在册的 data/*.tsv，而那是三个班共用的表。 */
const DATADIR = arg('datadir', 'data');
function readTsv(rel) {
  /* 路径口径与 `--out=`/`--fit=` 同族（§E608）：带盘符或前导 `/` 的是绝对路径，不许再拼一层 HERE
   *   （`join` 遇到后面的绝对段**不会**重置，会把两个路径黏在一起 ⇒ 表"不存在"，看着像注册表丢了）。 */
  const base = /^[A-Za-z]:[\/\\]/.test(DATADIR) || DATADIR[0] === '/' ? DATADIR : join(HERE, DATADIR);
  const p = join(base, rel);
  if (!existsSync(p)) return null;
  const t = readFileSync(p).replace(/\n+$/, '').split('\n').map((l) => l.split('\t'));
  return { ix: Object.fromEntries(t[0].map((x, i) => [x, i])), rows: t.slice(1), path: p };
}
const FITARG = arg('fit', 'data/unified.tsv');
const FITCAND = [FITARG, join(HERE, FITARG), join(HERE, FITARG.split(/[\\/]/).pop())];
const CF = FITCAND.find(p => existsSync(p)) || '';
if (!CF) { console.error('⛔ --fit=' + FITARG + ' 三个候选路径都不存在：\n   ' + FITCAND.join('\n   ') + '\n   ⇒ 先跑 node champion-map/pipeline/build-unified.mjs'); process.exit(2); }
const t = readFileSync(CF, 'utf8').trim().split('\n'), head = t[0].split('\t');
const rows = t.slice(1).map(l => { const c = l.split('\t'); const o = {}; head.forEach((k, i) => { o[k] = c[i]; }); return o; });
const RULERINFO = (function () {
  const m = rows[0] || {};
  if (!m._metaRulerA || !m._metaRulerB) return { err: 'unified.tsv 缺 _metaRulerA/_metaRulerB（先跑 build-unified）' };
  const cid = 'c-cr', want = RULER_FAMILY[cid];
  if (!want) return { err: '当前 C 尺是 ' + cid + '，而这段代码只知道 ' + Object.keys(RULER_FAMILY).join('/') + ' 的列名拼法' };
  if (want[0] !== XCOL || want[1] !== XSUF) return { err: '当前 C 尺 ' + cid + ' 说列族该是 ' + want.join('') + '，而 XCOL/XSUF 写的是 ' + XCOL + '/' + XSUF };
  const champ = String(m._metaChampCsv || '').split(',').filter(Boolean);
  if (!champ.length) return { err: 'unified.tsv 的 _metaChampCsv 是空的 ⇒ 报不出夹具是谁' };
  return { aId: m._metaRulerA, bId: m._metaRulerB, cId: cid, aLabel: m._metaALabel || '', bLabel: m._metaBLabel || '', batchId: m._metaBatchId || '', champ: champ, champDirty: m._metaChampDirty || '' };
})();
if (RULERINFO.err) { console.error('⛔ 主尺身份核不出来：' + RULERINFO.err +
  '\n   ⇒ 宁可不出图。页面上一切名次/颜色都建立在"这是哪把尺"之上，说不清出处就等于在印旧结论。'); process.exit(2); }
const CHAMP_CSV = RULERINFO.champ.join(',');            /* 补测命令里的 --champ= */
const CHAMP_SHORT = RULERINFO.champ.map((s) => s.replace(/-R\d+S\d+$/, '')).join('+');   /* 页面上那串简写 */
/* 页面文案用**去掉括号尾巴**的短名：注册表 label 是 `F2 冠军夹具（page dose）`，直接拼进
 *   `B=…（MSB11+…）` 就成了两层括号，读起来像打字错误。剂量这一维在悬停卡别处已经说了。 */
const SHORTLAB = (s) => String(s || '').replace(/（[^（）]*）\s*$/, '').trim();
const A_SHORT = SHORTLAB(RULERINFO.aLabel), B_SHORT = SHORTLAB(RULERINFO.bLabel);
console.log('主尺身份 ⇐ 注册表：A=' + RULERINFO.aId + ' B=' + RULERINFO.bId + '（批次 ' + RULERINFO.batchId + ' ‖ 夹具 ' +
  RULERINFO.champ.length + ' 枚 ' + CHAMP_SHORT + '）');
if (RULERINFO.champDirty) console.log('⚠ batches.tsv 的 champ 列把席位倍数写进了名字（' + RULERINFO.champDirty +
  '）⇒ 这里按包名剥掉才拼得出补测命令；请注册表那一格只放包名，倍数另开一列');
/* §G3：三张预置图的初始版本模式。
 *   ⚠ 11-05 傍晚的实测事故（本班自己造的）：按文件名习惯传了 `--preset=20`，而合法取值是 `all/1.8/2.0`
 *     ⇒ 原来这一行**静默回落成 'all'** ⇒ 子集页丢掉 SUBSETP 判据域，页内自检从 `74/3/22 SKIP` 变成
 *     `74/24/1`，读起来像"代码改坏了产品"，其实是烘焙参数没认。
 *   ⇒ 与仓规「不认识的 `--` 参数必须响亮失败」对齐：取值不认识就点名退出，不许回落成另一档。 */
{ const bad = ['preset', 'verpages', 'proj', 'projcols'].filter(k => {
    const a = process.argv.find(x => x.indexOf('--' + k + '=') === 0);
    if (!a) return false;
    const v = a.slice(k.length + 3);
    if (k === 'preset') return ['all', '1.8', '2.0'].indexOf(v) < 0;
    if (k === 'verpages') return v !== '0';
    if (k === 'projcols') return ['0', '1'].indexOf(v) < 0;
    return ['tsne', 'old'].indexOf(v) < 0;
  });
  if (bad.length) {
    console.error('⛔ ' + bad.join('/') + '= 的取值不认识（preset ∈ all|1.8|2.0 ‖ verpages 只剩 0 ‖ proj ∈ tsne|old ‖ projcols ∈ 0|1）。' +
      '\n   verpages=1 这个能力 11-06 已退役：三张分页图（index-2v-18 / -20 / -all）文件已删，' +
      '要给页面加回"版本=换页"得先恢复那三页并补一条"三页与单页同源"的判据，而不是这里放个开关。' +
      '\n   这一行以前会**静默回落默认值** ⇒ 烘出语义不同的页面而判据照跑（11-05 实测踩过）。宁可不出图。');
    process.exit(2);
  } }
const PRESET = arg('preset', 'all');
/* ===== 单页化（11-06 夜 · 用户点名「三个网页并成一个」）=====
 * `--projcols=1`：DATA 里带三套投影列（xt/yt/xt3/yt3/zt3 = 全库 fit ‖ *18 ‖ *20，由
 * `pipeline/rebuild-version-projections.mjs` 挂列），页内"版本"下拉**换投影**而不是换页：
 *   · 版本切换 = st.batch 过滤（原有页内过滤路）+ 把可见点的 x2/y2 与 x3/y3/z3 换成那一版的投影列
 *     + 作废地图/三维壳几何缓存 + 相机复位（= 重新适配）。
 *   · 谱系（时间×家族）/ 一维（F 序）两张视图不消费这组列 ⇒ 不受影响。
 *   · SUBSETP（子集页判据域）从烘焙常量改成**运行时**：batch=all 判全套，1.8/2.0 走 NA_IN_SUBSET 跳过。
 * 换页那条路（--verpages=1）已随三张分页图一起退役，见下面 VERPAGES 那一行的说明。 */
const PROJCOLS = arg('projcols', '0') === '1';

/* 11-05 上午（用户："选择批次并不是像拉显示范围一样只需要把旧点扣掉就行了"）：投影是**局域性**的 ⇒
 *   换视图曾要连点坐标一起重算 ⇒ 当时是三张页各自从自己的子集表（coords-view-18 / coords-view-20 / 全部）烘出来，
 *   页面里的"版本"下拉因此**换页**而不是换滤镜。11-06 单页化把三套投影列挂进同一份 DATA 之后这条路作废：
 *   三张分页图 11-06 夜删除（`3a90b845`，3.4 MB），这里换成**空表**——下拉走页内换投影（`VER_PAGES` 空 ⇒ 页内过滤分支）。
 *   ⚠ 空表不等于"忘了配"：页面里那条 `NAVLOCK` 与页内自检的 SKIP 口径都按"单页"算，别再把开关加回来。 */
const VERPAGES = {};
/* §E608 路径口径与 `pool-sync.mjs` / `seat-rule.mjs` 同族：带盘符或前导 `/` 的是**绝对路径**，不许再 join 一层。
 *   触发点是 D234⑩c：门从 tmpdir 传 `--out=C:\...\np-d234-rebake.html` 进来 ⇒ 无条件 `join(HERE, OUT)` 拼出歪路径
 *   ⇒ 写盘失败 exit 1，看起来像"烘焙崩了"。这一族今晚是第四次撞（`--seat=`/`--in=`/`--chart=` 都栽过）。 */
const OUTP = (OUT.indexOf(':') >= 0 || OUT[0] === '/' || /^[A-Za-z]:[\/\\]/.test(OUT)) ? OUT : join(HERE, OUT);
/* E393 DS（丙·投影）：生成侧选定坐标（默认 t-SNE，--proj=old 回旧布局）。
 *   ⚠ 必须在生成侧：浏览器取景范围 PV 是装载时按坐标算的，装载后再换 ⇒ 视口对不上（实测画到右下角）。 */
const PROJTSNE = arg('proj', 'tsne') !== 'old';
/* §G3（11-05 上午 · 千问）：`--fit` 的路径口径必须与下面 `OUT` 同族（§E608）——
 *   原来写死 `join(HERE, arg('fit',…))` ⇒ 传绝对路径会被拼成 `champion-map\D:\code\…` 而"表不存在"，
 *   看起来像"表坏了/没跑成"。这是本仓第五个栽在同一族上的旗标（`--out/--in/--seat/--chart` 都栽过）。 */
/* unified.tsv 已在顶部加载（--fit 默认 data/unified.tsv）。 */
/* 阶段 3 守卫：--projcols=1 要吃 18/20 的二维与三维十列；缺列就必须走 rebuild-map.mjs。
 *   不许静默退回全库坐标，否则 1.8/2.0 预设会混用不同版本的 fit。 */
if (PROJCOLS) {
  const need = ['xt18', 'yt18', 'xt318', 'yt318', 'zt318', 'xt20', 'yt20', 'xt320', 'yt320', 'zt320'];
  const miss = need.filter(c => head.indexOf(c) < 0);
  if (miss.length) {
    console.error('⛔ 表 ' + CF + ' 缺 18/20 投影列 ' + miss.join('/') + '（表头 ' + head.length + ' 列）' +
      '\n       ⇒ --projcols=1 会退化成全库坐标，1.8/2.0 预设就混轴了。' +
      '\n         正路：node champion-map/rebuild-map.mjs（先 build-view/data 再 viewer）' +
      '\n         或：--fit=data/unified.tsv（页面吃的就是这张）‖ 确实不要分版投影：--projcols=0');
    process.exit(2);
  }
}
/* 行数地板：原来写死 `< 50`，那是"整表 800+ 行"年代的口径 ⇒ 11-05 的**逐视图重投影**（2.0 只有 39 枚）会被它误杀，
 *   而误杀的形态和"表真的坏了"一模一样（都是 exit 2 + 一句话），所以不能直接删。改成旗标：默认地板降到 20
 *   （仍然拦得住"join 只写出几行"这类塌方），烘子集页时不必带旗标；要更狠的场合显式传 `--minrows=`。 */
const MINROWS = Number(arg('minrows', 20)) || 20;
if (rows.length < MINROWS) { console.error('⛔ 坐标表只有 ' + rows.length + ' 行（地板 ' + MINROWS + '，可用 --minrows= 调）'); process.exit(2); }
/* ===== §E604 副名 → 主名 的翻译表（10-14 折行之后加的一跳，位置必须在池表读入**之前**）=====
 *   `coords.tsv` 现在**一行 = 一份权重**（用户裁：「同权重只算一枚」），组内其它历史名字搬到 `aliasIds` 列，当引用与指针。
 *   可别的键表仍然按**当年的名字**写：`pool-members.tsv` 里写的是 `SHIPPED-Ldemo`、`lineage.tsv` 的 parentOf 也指它，
 *   而那一枚权重在图上的行叫 `Ldemo`。不在这里翻译，页内会红出三种样（10-14 实测）：
 *   ①「不许有任何父边指向图上不存在的枚」红 91 条 ②「池层每一枚都在图上」缺 2 枚 ③「环数 == 表行数」25 对 27。
 *   ⚠ 补的是**翻译**，不是放松判据：那三条判据一个字没改，判的仍是"每一个键都得落到图上的某一枚"，
 *   只是允许它经由副名这一跳落到同一枚上；既不是主名、也不是任何人的副名的键，照样红。 */
const MAIN_OF = {}, ALIASES_OF = {};
for (const r of rows) {
  if (!r.id) continue;
  MAIN_OF[r.id] = r.id;
  const als = String(r.aliasIds === undefined ? '' : r.aliasIds).trim().split(/\s+/).filter(Boolean);
  if (als.length) { ALIASES_OF[r.id] = als; for (const a of als) if (!MAIN_OF[a]) MAIN_OF[a] = r.id; }
}
const mainOf = id => (id ? (MAIN_OF[id] || id) : id);
console.log('§E604 副名指针：图上 ' + rows.length + ' 枚 ‖ 其中 ' + Object.keys(ALIASES_OF).length + ' 枚带着历史副名 ‖ ' +
  '翻译表覆盖 ' + Object.keys(MAIN_OF).length + ' 个名字（副名 ' + (Object.keys(MAIN_OF).length - rows.length) + ' 个）');
/* ===== §E489 投影列不齐就是**装错货**，不许静默逐行退回到旧力导向 =====
 *   缺列或空行都拒绝出图；--proj=old 是显式选择旧布局，不是运行时回退。 */
if (PROJTSNE) {
  const noCol = ['xt', 'yt'].filter(c => head.indexOf(c) < 0);
  if (noCol.length) { console.error('⛔ coords.tsv 没有投影列 ' + noCol.join('/') + '（表头 ' + head.length + ' 列）' +
    '\n         补投影：node champion-map/proj-tsne.mjs（重建链第⑥步）‖ 确实要旧投影：--proj=old'); process.exit(2); }
  const empty = rows.filter(r => !(r.xt && r.yt));
  if (empty.length) { console.error('⛔ 投影列在，但 ' + empty.length + '/' + rows.length + ' 行是空的' +
    '\n         空的前 8 枚：' + empty.slice(0, 8).map(r => r.id).join(' ') + '\n         补投影：node champion-map/proj-tsne.mjs'); process.exit(2); }
  console.log('投影口径 ✅ ' + rows.length + '/' + rows.length + ' 枚用投影列 xt/yt（t-SNE；无逐行回退）');
  /* §G3（11-05 上午 · 千问 · 用户报"团成一块几个点飞出去"）：**投影列不许是主坐标的拷贝**。
   *   11-05 夜班那份合并器把 `x2/y2`（未投影的线性主坐标）抄进了 `xt/yt`，而上面两条守卫**看不见**这个病
   *   （列在、值也非空，只是值来自另一套坐标）。后果实测：xt 的范围从 ±1.0 变成 −19.2…8.2
   *   ⇒ 两枚离群点把视口撑开，**89% 的点落在 ±1.5 的方框里** = 用户说的那个老形态。
   *   判据用"整表逐字相同"⇒ 单行同值只是巧合（浮点撞车概率极低），全表同值只可能是抄的。 */
  const copyN = rows.filter(r => String(r.xt) === String(r.x2) && String(r.yt) === String(r.y2)).length;
  if (copyN === rows.length) { console.error('⛔ 投影列是主坐标的拷贝：' + copyN + '/' + rows.length + ' 行的 xt/yt **逐字等于** x2/y2' +
    '\n       ⇒ 图上画的其实是没有投影的那两列（这就是"团成一块 + 几个点飞出去"的成因；空列守卫看不见它，因为值非空）。' +
    '\n         重投影整表：node champion-map/proj-tsne.mjs --in=' + (process.argv.find(a => a.indexOf('--fit=') === 0) || 'coords.tsv').slice(6) + ' ‖ 确实要用主坐标出图：--proj=old'); process.exit(2); }
  if (copyN > 0) console.log('⚠ ' + copyN + '/' + rows.length + ' 行的 xt/yt 与 x2/y2 逐字相同（少量=浮点巧合；**全表**相同才判死，见上面那条）');
}
/* ===== §E491 头号尺有空洞就是**装错货**，比缺投影更狠 =====
 *   下面那句 DATA 取数是 `Hp: +r.Hp5` ⇒ 空串变成 **0**，而 `Fv(d) = d.Hp5/100 + st.T*d.S` 是图上**所有**排序与
 *   颜色的底（名次、F 窗口、绿红分界、色标定标全读它）。于是"没测过"被画成"线上口径夺1率 0%"。
 *   实测踩过：三枚融合粒没跑 attach-hp 那张 --more ⇒ Hp 空 ⇒ 图上名次 728/732，悬停卡还写着
 *   「Hp 线上口径夺1率 = 0.0%（图上的尺就是它）」；补测之后是 51.8 / 52.8 / 53.0（现役 47.3）⇒ 完全反过来。
 *   这与 §E308 那条"空串必须是 null，不许当 0"是同一条规矩，只是这次漏在 Hp 上。
 *   ⇒ 这里**不留退路**：要出图就得补测（命令照抄下面那句）。留一个 --allow-no-hp 就等于把这条守卫变成建议。 */
 { /* 列名 = XCOL + 格数 + XSUF + 桌形后缀（与页内 CK(n,L) 同一条拼法）。
    *   ⚠ 后缀在**格数之后**：C2R 不是 CR2。第一版写成 XCOL+XSUF+格数 ⇒ 守卫去查一个不存在的列，
    *     838 枚全报"空"而拒绝出图（接线干烘当场抓到）。族前缀单独拼是错的，必须走这个函数。 */
   const XC = (n, L) => XCOL + n + XSUF + (L || '');
   const noX = rows.filter(r => String(r[XC(2)] === undefined ? '' : r[XC(2)]).trim() === '');
   const noXL = rows.filter(r => String(r[XC(2, 'L')] === undefined ? '' : r[XC(2, 'L')]).trim() === '');
   if (noX.length || noXL.length) { console.error('⛔ 四格卷读数有空洞：' + XC(2) + ' 空 ' + noX.length + ' 枚 ‖ ' + XC(2, 'L') + ' 空 ' + noXL.length +
     '\n       前 8 枚：' + noX.concat(noXL).slice(0, 8).map(r => r.id).join(' ') +
     '\n       ⇒ F = X̄₄ + T·S 是图上**所有**排序的底，空格会被当“未测”灰掉 ⇒ 先补测再烘。' +
     '\n       补测（multi + long 必须一起跑，仓规）：node tools/exam-4n-full.mjs --out=… --extra=… --only=… --mode=multi|long' +
     ' --dose=page --exam=B --champ=' + CHAMP_CSV + ' --champn=1' +
     '\n       再 intake ⇒ node champion-map/attach-cmean-r.mjs'); process.exit(2); }
   console.log('四格卷口径 ✅ ' + rows.length + ' 枚的 ' + XC(2) + '/' + XC(2, 'L') + ' 全部在册（' +
     (XSUF === 'R' ? '综合分 C·R=(A+B)/2：A=' + RULERINFO.aLabel + '，B=' + RULERINFO.bLabel + ' ' + CHAMP_SHORT
       : XCOL === 'C' ? '综合分 C=(A+B)/2（旧固定夹具）' : XCOL === 'P' ? '页面剂量 lv:regular' : 'ε=0 考卷') +
     ' ‖ 追溯按注册表：A=' + RULERINFO.aId + ' ‖ B=' + RULERINFO.bId + '（批次 ' + RULERINFO.batchId + '））'); }
const fit = (rows[0] && rows[0]._fit) ? String(rows[0]._fit).split('~') : [];
const LIN = {}, REGTS = {}, REGFAM = {}, REGSTATUS = {}, G2M = {};
for (const r of rows) {
  if (!r.id) continue;
  LIN[r.id] = { fam: r.fam || '', famLabel: r.famLabel || '', ts: r.lin_ts || r.reg_ts || '', metaSeed: r.metaSeed || '', nameSeed: r.seed || '', parent: r.parent || '', parentOf: r.parentOf || '', parentName: r.parentName || '', wid: r.wid || '', parentSrc: r.parentSrc || '', parentOf2: r.parentOf2 || '', parentName2: r.parentName2 || '', parentSrc2: r.parentSrc2 || '', parentOf3: r.parentOf3 || '', parentName3: r.parentName3 || '', parentSrc3: r.parentSrc3 || '', teacher: r.teacher || '' };
  REGTS[r.id] = r.reg_ts || ''; REGFAM[r.id] = { fam: r.fam || '', famLabel: r.famLabel || '' }; REGSTATUS[r.id] = r.reg_status || '';
  if (r.g2 !== '' && r.g2 !== undefined && isFinite(+r.g2)) G2M[r.id] = +r.g2;
}
/* ===== §E677 两把纯桌闸的口径（用户 2026-10-21 裁「改成纯短程和纯长程两种，不要留混合桌环」）=====
 *   环的主语跟着**桌形**换：默认(3血短程) = `okShort` 列（全腿短程），长程(5血) = `okLong` 列（全腿长程）。
 *   两句话都**从腿表读**（`legsMode` 列），不抄第二份文案 —— 与上面 §E492 那条"样本量随行记录"同一条规矩：
 *   哪天腿表被换掉，页面上这句会跟着变，而不是继续宣称一套已经不存在的桌形。
 *   在册那把混合桌闸（`ok`）仍然烘进 DATA（promote 侧用的就是它），只是不当环、不当壳的过线场。 */
const LSRC = 'unified.tsv okLong 列（全腿长程）';
const MSRC = 'unified.tsv okShort 列（全腿短程）';
/* §E308 进池体检（`promote --dry` 的实测裁决，由 promscan.mjs 从日志汇总）。§E677 改名：这一档**原来叫「上槽体检」**，
 *   改名理由 = 它现在的活用途是"能不能自动进池"（D234③ 判 `promoteVerdict` 不许 block），而"上槽"那半件事只剩
 *   两颗回退包的老路径（`docs/POOL-CONTRACT.md` §0③ 与第 16 行同时记着这两件）。旧名字请在本注释里查，别再去页面上找。
 *   为什么还要这一张表：绿环那条 `feasibilityOf` 只是**五道**，而真正决定能不能换包的是另外三条腿
 *   —— G4（不许被一行脚本打穿 >60%）‖ G5（面对"只防御不还手"必须清场 ≤25%）‖ 送盾硬门槛（不可 --force）。
 *   §E305/§E307 一枚一枚数出来的结论就是：F 前沿**系统性死在这三条腿上**，而它们在图上原本完全隐形。
 *   代价：一枚 `--dry` ≈ 2.5 分钟（要跑考卷 + 行为门），所以只覆盖实测过的那几十枚 ⇒ 未测的显灰，不当"没过"。*/
const PROM = {};
for (const r of rows) if (r.id && r.promoteVerdict) PROM[r.id] = { pass: r.promoteVerdict === 'pass', verdict: String(r.promoteVerdict || ''), b: String(r.promoteBlocks || '').slice(0, 150) };
console.log('进池体检实测 ' + Object.keys(PROM).length + ' 枚（✅ ' + Object.values(PROM).filter(x => x.pass).length + ' ‖  ' + Object.values(PROM).filter(x => !x.pass).length + '）');
/* §E590 冠军池（真源 pool-members.tsv，由 tools/pool-add.mjs 写）。
 *   为什么这张表必须上图：v1.6.63 之后"线上冠军"不再是一枚包而是**按难度档抽的池**（困难 7 ‖ 中 6 ‖ 低 7），
 *   而谱系图原来只有"这一枚强不强"的三条腿（过线 / 体检 / 决斗）⇒ 玩家问"我现在遇到的这枚在池里是哪一档、
 *   它给人送过分没有"，图上完全读不出来，只能去翻 tsv。
 *   ⚠ 这里**只读不判**：谁是成员、踩了几格，全由 pool-add/seat-rule 那边算完落表；图抄数不重算（单一来源）。 */
const POOLM = {};
const POOL_ALIAS = {}; const POOL_CLASH = [];
const POOL_COL = { hard: '#ff4fa3', mid: '#8f7bff', soft: '#ff9a3c' };
const POOL_HIST = new Set(), POOL_HIST_WID = new Set();
for (const r of rows) {
  if (!r.id) continue;
  if (r.poolHistory === '1') { POOL_HIST.add(mainOf(r.id)); POOL_HIST.add(r.id); }
  if (r.wid && r.poolHistoryWid === '1') POOL_HIST_WID.add(r.wid);
  if (r.poolTier) { const km = mainOf(r.id); if (POOLM[km] && POOLM[km].tier !== r.poolTier) POOL_CLASH.push(km + '：池表两个名字给了不同档（' + POOLM[km].tier + ' vs ' + r.poolTier + '）'); POOLM[km] = { tier: r.poolTier, sk: (r.seatKill === '' || r.seatKill === undefined) ? -1 : +r.seatKill, pv: r.poolPromoteVerdict || '', inv: r.poolInvited === '1' }; }
}
const byT = {}; for (const k in POOLM) byT[POOLM[k].tier] = (byT[POOLM[k].tier] || 0) + 1;
console.log('冠军池 ' + Object.keys(POOLM).length + ' 枚 ' + JSON.stringify(byT) + ' ‖ 人席踩过的 ' + Object.values(POOLM).filter(x => x.sk > 0).length + ' 枚 ‖ 没量过的 ' + Object.values(POOLM).filter(x => !(x.sk >= 0)).length + ' 枚' + (POOL_ALIAS && Object.keys(POOL_ALIAS).length ? ' ‖ 别名 ' + Object.keys(POOL_ALIAS).length : '') + (POOL_CLASH.length ? ' ‖ ⛔ ' + POOL_CLASH.join(' ‖ ') : ''));
console.log('历史进池总计 ' + POOL_HIST_WID.size + ' 枚权重');
/* §E310 决斗着色/字段已整体删除（用户 2026-11-11）。 */
/* §E313 部署口径表 = 图上第 5 条腿："页面开着**默认档那条剂量**还值多少"（§E597 起 = lv:regular 的斜坡 0→0.05→0.1 ‖ k5 ‖ soft；
 *   旧写法 ε=0.2 常数在今天等于**简单档**，所以那句"页面口径"必须点名到档 id 才成立）。
 *   为什么这一格非补不可：图上那把头号尺 H = `eval-5p` 的**考卷口径（ε=0 贪心）**，而真页面每手有 20% 概率
 *   在短名单里软采样（§E275 才把这条口径接进工具）⇒ 两把尺一直没并排量过。
 *   §E571（10-10 晚）换了**产法**：旧的是 `eps-scan.mjs`（硬编码 30 局/组合 · 串行）+ `epsread.mjs`；
 *     v1.6.55 全图换 120 档之后那张表就成了"旧档数混在新档图上"，所以改由 `eps2seed.mjs` 把
 *     **两批 eps-full（seed 77000 与 88000 · 都 120 档）**按 id 配对平均成这张表，`examG` 列随表走，
 *     页内有一条判据盯它（§E571 那条：档不同 ⇒ 红）。实测（121 枚 × 2 seed × 2 口径 = 484 遍）：
 *     两口径的**排名**几乎同构（ρ ≈ 0.91），**电平**不同构，但**"现役特别脆"那句在 120 档下不成立** ——
 *     现役 Δε = 1.95pt，在 121 枚里第 75.2 百分位（旧 30 档给的 4.55pt / 第 94 百分位是小样本形状，
 *     已被 v1.6.55 的 986 枚重测算推翻，见 METHODOLOGY 129）。Δε 分布：中位 0.80 ‖ p90 2.90 ‖ max 7.95。
 *   字段：`hp` = 页面口径夺1率 ‖ `de` = Δε（考卷 − 页面，正 = 开探索就掉）‖ `examG` = 这张表的档。*/
/* 11-07 H5 撤场：epsagg/Δε/页面口径整子系统退出页面（旧考卷仪器 eps-scan/epsread 留仓作历史账） */
/* 11-07 H5 撤场：EPSG（epsagg 档集）随部署口径子系统一起退 */
/* §E338 上线时刻（用户 ⑤：「冠军卡按上线时间排序放一列」）。
 *   ⚠ 不能用 coords.tsv 的 `ts` 顶替 —— 那是**训出**时刻；上线是另一次动作（用户 GO 之后换包），
 *   两者能差好几天（实测 v7cmin4-31 训出于 09-20 前后、09-21 18:49 才上槽）。
 *   表由 `ship-scan.mjs` 从 git 里**逐提交算槽文件权重指纹**抽出来（不是按提交标题点名，那条会造假账）。 */
const shipP = join(HERE, 'data/page/ship-times.tsv');
let SHIP = {};
/* §E378 旧槽位冠军的两把钟（§E376 只留了一把）：`SLOT_FIRST` = **第一次**进槽的时刻，
 *   `SLOT_META` = 那枚包自己 META 里的写盘时刻（= 训出）。横轴用的是后者，理由见 §E378 那一节。 */
let SLOT_FIRST = {}, SLOT_META = {};
const SID = slotIdentity.load();   /* §E600-A 唯一解析处：时间轴 + 声明表 + 图上的同权重组 */
/* §E600-A：**主源改成解析**（`slot-timeline.tsv` + `slot-history.tsv`），`ship-times.tsv` 降级成对账的第二只眼。
 *   为什么必须换主语：旧写法只读那张表 ⇒ 换包那一笔只要没人重跑 `ship-scan`，图就**静默落后**。
 *   实测已经发生过一次：`T8-s114` 10-11 17:30 起住在槽里（`2f88f09` v1.6.62、声明表有它、时间轴有那一段），
 *   而 `ship-times.tsv` 停在 09-27 的 `SHIPPED-Ldemo` ⇒ 真现役被画成"没上过线"的小点、退役那枚被画成 ★。
 *   牙没丢：`:3641` 那条变异（把 `slot-timeline.tsv` 挪走 ⇒ 16 枚里 0 枚有时刻）在解析版下同样成立，
 *   而且"换了包没同步"从此落进同一颗牙里。 */
if (!SID.segs.length) console.log('提示：解析不到任何槽位段 ⇒ 冠军序列只能按训出时刻排（跑 node champion-map/slot-timeline.mjs）');
/* 时刻一律归一成 `YYYY-MM-DD HH:MM[:SS]`：**秒必须留着**。
 *   第一版截到分钟，实测把 `SLOT-f970452c` 判红 —— 它 ts=19:07:28.308 而槽那一段起于 19:07:28（同一条提交既写盘又上槽），
 *   截掉秒之后 sh 变成 19:07:00 ⇒ "上槽早于写盘"，页内那条「横轴必须是训出时刻、同一根轴不许两把钟」当场红。
 *   也就是说：**截精度会自己造出一类假病**（第 92 条同一族）。对账时才降到分钟（`ship-times.tsv` 只有分钟精度）。 */
const MIN = function (s) { const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/.exec(String(s || ''));
  if (!m) return String(s || '');
  return m[1] + '-' + m[2] + '-' + m[3] + ' ' + m[4] + ':' + m[5] + (m[6] ? ':' + m[6] : ''); };
const M1 = function (s) { return String(MIN(s)).slice(0, 16); };   /* 分钟版，只用于两张表对账 */
for (const s of SID.segs) { if (!s.coordsId) continue;
  const w8 = String(s.wid).slice(0, 8);
  if (!(w8 in SLOT_FIRST)) { SLOT_FIRST[w8] = MIN(s.from); SLOT_META[w8] = s.metaTs || ''; }
  /* 组内每个名字都填一行（查看器与判据读的是**名字**，不是权重）；同一枚回槽多次时取**最早**那段（§E378）*/
  const names = (SID.GROUP[s.coordsId] && SID.GROUP[s.coordsId].length) ? SID.GROUP[s.coordsId] : [s.coordsId];
  for (const nm of names) { const cur = SHIP[nm]; const w = MIN(s.from);
    if (!cur || (w && w < cur.when)) SHIP[nm] = { when: w, hash: s.sha || '', ver: s.ver || '', wid: s.wid }; } }
console.log('上线时刻走解析：' + Object.keys(SHIP).filter(k => SHIP[k].when).length + ' 枚在册（覆盖 ' +
  SID.segs.length + ' 段 ‖ 面板有名 ' + SID.onSlot.length + ' 枚）‖ 活槽现主 ' + (SID.live.coordsId || '⛔ 认不出'));
if (!SID.live.coordsId) console.log('⛔ 活槽解不到图上任何一行 ⇒ 换包那一笔没同步（这条与 D234⑪ 同判据）');
/* ship-times 旧表已归档；上线时刻由 slot-identity 解析。 */
/* §E375 那条兜底**并入解析**了（§E600-A）：原来 `ship-times.tsv` 只收"面板上有名字的包"，
 *   16 枚 `SLOT-<wid8>` 靠下面这一段从 `slot-timeline.tsv` 补 —— 那是两处逻辑、两份口径，
 *   而解析早就同时覆盖两者（`slot-identity.mjs` 的 `via` 字段记的就是"这行是按 panelId / wid8 / metaArm 哪一跳认到的"）。
 *   留着它的后果是构建日志会说"上线时刻补自槽位时间轴 **0** 枚"（实际全来自解析）——那是句假话，删。
 * ⚠ §E463 那条"版本号从提交标题认回、且不用正则"的纪律原样搬进 `slot-identity.verOf`。 */
console.log('时间轴共 ' + SID.segs.length + ' 段 / ' + Object.keys(SLOT_FIRST).length + ' 个不同权重 ‖ 横轴取 META 写盘时刻的 ' +
  Object.keys(SLOT_META).filter(k => SLOT_META[k]).length + ' 个 ‖ 版本号从提交标题认回 ' +
  Object.keys(SHIP).filter(k => SHIP[k] && SHIP[k].ver).length + ' 行');
const SKES_MAP = {}, SKEL_MAP = {};
for (const r of rows) { if (!r.id) continue; if (r.skeS !== undefined && r.skeS !== '') SKES_MAP[r.id] = +r.skeS; if (r.skeL !== undefined && r.skeL !== '') SKEL_MAP[r.id] = +r.skeL; }
const DATA = rows.map(r => ({
  /* §E314 **头号尺换成线上口径**（用户："把冠军演化全部改成线上口径吧"）‖ §E569（10-10 晚）**考卷档整体换到 120，不留两套值**
   *   （用户："H120 既然一定比 H30 更准确，就不要留 H30 做历史对照，历史数据反而是准确度差的那一份"）。
   *   `Hp` = 同一台 `eval-5p`、同一批 35 组合、同 seed，主体席按页面默认档开剂量（§E597 起走 `--eps-tier=lv:regular` = 斜坡 0→0.05→0.1 ‖ k5 ‖ soft；旧写法是常数 ε=0.2，那在今天已经是**简单档**的剂量。局数与 `H` 同档，写在 `examG` 里）；
   *   `H`  = 考卷口径（ε=0 贪心）· **档 = `examG` 列**（自 §E569 起全图 120 局/组合）⇒ 不再并列 30/120 两套数；
   *   `De` = Δε = H − Hp（正 = 开探索就掉）—— 两口径必须**同批同档成对**，否则 Δε 里会混进采样量之差（档差中位就有 0.30pt）。*/
  id: r.id, lin: r.lineage || '', kin: r.kin || '', seed: r.seed || '',
  /* §G3：H/De 对 2.0 行 = 真未测 ⇒ null（不许 NaN 流进 toFixed）；Hp 全表在册（2.0 行 = 夜班 200 局读数） */

  /* 四格卷（11-07 全图首跑）：excess 与每格局数随行；空格 = 缺测（X̄4 按有格重归一） */
  X2: (r.X2 === '' || r.X2 === undefined) ? null : +r.X2,
  X3: (r.X3 === '' || r.X3 === undefined) ? null : +r.X3,
  X5: (r.X5 === '' || r.X5 === undefined) ? null : +r.X5,
  X8: (r.X8 === '' || r.X8 === undefined) ? null : +r.X8,
  n2: (r.n2 === '' || r.n2 === undefined) ? null : +r.n2,
  n3: (r.n3 === '' || r.n3 === undefined) ? null : +r.n3,
  n5: (r.n5 === '' || r.n5 === undefined) ? null : +r.n5,
  n8: (r.n8 === '' || r.n8 === undefined) ? null : +r.n8,
  X2L: (r.X2L === '' || r.X2L === undefined) ? null : +r.X2L,
  X3L: (r.X3L === '' || r.X3L === undefined) ? null : +r.X3L,
  X5L: (r.X5L === '' || r.X5L === undefined) ? null : +r.X5L,
  X8L: (r.X8L === '' || r.X8L === undefined) ? null : +r.X8L,
  n2L: (r.n2L === '' || r.n2L === undefined) ? null : +r.n2L,
  n3L: (r.n3L === '' || r.n3L === undefined) ? null : +r.n3L,
  n5L: (r.n5L === '' || r.n5L === undefined) ? null : +r.n5L,
  n8L: (r.n8L === '' || r.n8L === undefined) ? null : +r.n8L,
  /* 页面剂量族（11-07 · P/m + L 后缀）：与 X 族**同一套形状**，页面默认读它（XCOL='P'）。
   * ⚠ 必须在这里显式映射：DATA 是白名单，表里有列不等于 d 上有字段（漏映射 = 全页 F=NaN ⇒ 0 个点）。 */
  P2: (r.P2 === '' || r.P2 === undefined) ? null : +r.P2,
  P3: (r.P3 === '' || r.P3 === undefined) ? null : +r.P3,
  P5: (r.P5 === '' || r.P5 === undefined) ? null : +r.P5,
  P8: (r.P8 === '' || r.P8 === undefined) ? null : +r.P8,
  m2: (r.m2 === '' || r.m2 === undefined) ? null : +r.m2,
  m3: (r.m3 === '' || r.m3 === undefined) ? null : +r.m3,
  m5: (r.m5 === '' || r.m5 === undefined) ? null : +r.m5,
  m8: (r.m8 === '' || r.m8 === undefined) ? null : +r.m8,
  P2L: (r.P2L === '' || r.P2L === undefined) ? null : +r.P2L,
  P3L: (r.P3L === '' || r.P3L === undefined) ? null : +r.P3L,
  P5L: (r.P5L === '' || r.P5L === undefined) ? null : +r.P5L,
  P8L: (r.P8L === '' || r.P8L === undefined) ? null : +r.P8L,
  m2L: (r.m2L === '' || r.m2L === undefined) ? null : +r.m2L,
  m3L: (r.m3L === '' || r.m3L === undefined) ? null : +r.m3L,
  m5L: (r.m5L === '' || r.m5L === undefined) ? null : +r.m5L,
  m8L: (r.m8L === '' || r.m8L === undefined) ? null : +r.m8L,
  /* 综合分族（11-10 · D-33 固定夹具）：C<n> = (P<n> + P<n>B)/2 页面级均值，长程带 L。
   *   11-11 起**冻结在数据层**（显示主尺换成下面的 C·R 族），留着是为了两把尺可对账。
   *   C 侧不设独立计数列：X4T 在 XSUF='' 时的"有格"判定沿用 n 族（X 侧考卷计数全库在册）。 */
  C2: (r.C2 === '' || r.C2 === undefined) ? null : +r.C2,
  C3: (r.C3 === '' || r.C3 === undefined) ? null : +r.C3,
  C5: (r.C5 === '' || r.C5 === undefined) ? null : +r.C5,
  C8: (r.C8 === '' || r.C8 === undefined) ? null : +r.C8,
  C2L: (r.C2L === '' || r.C2L === undefined) ? null : +r.C2L,
  C3L: (r.C3L === '' || r.C3L === undefined) ? null : +r.C3L,
  C5L: (r.C5L === '' || r.C5L === undefined) ? null : +r.C5L,
  C8L: (r.C8L === '' || r.C8L === undefined) ? null : +r.C8L,
  De: (r.De === '' || r.De === undefined) ? null : +r.De, DeL: (r.DeL === '' || r.DeL === undefined) ? null : +r.DeL,
  /* F2 滚动夹具族（11-11 转正 · 新尺新列族）：P·R = B 轴单侧读数，C·R = (P + P·R)/2 = 现在的显示主尺。
   *   这一族**自带计数列 m·R**（X4T 的"有格"判定读它，不再借 n 族 —— 借别的尺的分母就是 R8 那条"算不出当算过"）。
   *   ⚠ 名单必须显式：DATA 是白名单，表里有列不等于 d 上有字段，漏一个 = 那一格静默变未测。 */
  /* X 族（2026-11-13 · Δε ε=0 半边）：值 X<c>R(L) + 计数 n<c>R(L) —— viewer DE4（Δε 标签）的查找键；
   *   没量过的点落 null ⇒ DE4 如实印"未测"，不借旧族的数顶上（同族配对原则）。 */
  ...Object.fromEntries(['P2R', 'P3R', 'P5R', 'P8R', 'm2R', 'm3R', 'm5R', 'm8R',
    'P2RL', 'P3RL', 'P5RL', 'P8RL', 'm2RL', 'm3RL', 'm5RL', 'm8RL',
    'C2R', 'C3R', 'C5R', 'C8R', 'C2RL', 'C3RL', 'C5RL', 'C8RL']
    .map(k => [k, (r[k] === '' || r[k] === undefined) ? null : +r[k]])),
  S: +r.S, Ge: +r.Geff, rk: +r.rank,
  /* ⚠ 11-05 上午（用户点名"2.0 的点里为什么会有 D4a？D4a 是很早以前的 1.8 点"）：
   *   原来这里写 `(G3IDS.has(r.id) || r.ver === '2.0')` ⇒ **"在 2.0 谱系 sidecar 里"被当成了版本判据**，
   *   而 D4a 正是 2.0 树的克隆根（v7 面产物）、V7C/V7M/V7L 六枚是 v7 面的对照臂 ⇒ 全被拉进 2.0。
   *   版本从此**只读数据列 `ver`**（由合并器按容器 `"v":92` 判定）；sidecar 只供家族与父边（父边允许跨版本）。 */
  ver: r.ver === '2.0' ? '2.0' : '1.8',
  /* §E566：同枚的 exam=120 档读数。**空必须是 null，不许 `+'' = 0`**（§E491 那条病就是 Hp 空洞被当 0% 画成库内倒数） */
  examG: (String(r.examG === undefined ? '' : r.examG).trim() === '') ? null : +r.examG,
  /* §E373 预留的那个标记现在真的有值了：§E375 把 16 枚旧槽位冠军并进 coords.tsv 之后，
   *   档位里"旧冠军段"那一档才有东西可按（§E373 那版库里一枚旧包都没有 ⇒ 它一直藏着不出现）。
   *   判据按**类别名**判，不按 id 前缀判 —— id 是我起的名字（SLOT-<wid8>），lineage 才是"它住在槽里过"这件事的记录。
   *   ⚠ §E373 那版还留了一档"定标不算旧包"，这次**删了**：旧包的 F（0.203~0.407）整个落在不含它们的那批的范围
   *     （0.169~0.795）里面 ⇒ 那档算出来的两端就是 [0,1] = 出厂态，点下去一个像素都不动。空按钮比没按钮更坏。 */
  old: (r.lineage || '') === '旧槽位冠军' ? 1 : 0,
  /* §E321 当选键那条腿（`attach-sc.mjs` 贴进去的四列）：
   *   Sc  = 8 粒 seedBase 的 sc 均值 ‖ Scd = 逐 seedBase 与现役的配对差均值 ‖ Scs = 同号计数 ‖ Sch = 主场（@987654）那一粒。
   *   ⚠ 空串必须是 null，不许当 0 —— "没测过"与"和现役一样"是两件事（§E308 那条灰≠红的教训）。*/
  sc: r.Sc === '' || r.Sc === undefined ? null : +r.Sc,
  scd: r.Scd === '' || r.Scd === undefined ? null : +r.Scd,
  scs: r.Scs || '', sch: r.Sch === '' || r.Sch === undefined ? null : +r.Sch,
  /* 批2（11-17）：mixed 夹具列族 mx1116 —— MxSkE/MxSkU = 跨环境技能（两模式取大 = 并集下界），
   *   MxC/MxCL = mixed 夹具复合 C（C=(A+B)/2，multi/long 两桌形）。空 = 未测，绝不当 0。 */
  ske: r.MxSkE === '' || r.MxSkE === undefined ? null : +r.MxSkE,
  skeS: (r.id in SKES_MAP) ? SKES_MAP[r.id] : (r.MxSkE === '' || r.MxSkE === undefined ? null : +r.MxSkE),
  skeL: (r.id in SKEL_MAP) ? SKEL_MAP[r.id] : (r.MxSkE === '' || r.MxSkE === undefined ? null : +r.MxSkE),
  skU: r.MxSkU === '' || r.MxSkU === undefined ? null : +r.MxSkU,
  mxc: r.MxC === '' || r.MxC === undefined ? null : +r.MxC,
  mxcl: r.MxCL === '' || r.MxCL === undefined ? null : +r.MxCL,
  /* 05:0x 用户令"新版当选键写到图上"：mxsc = (MxC+MxCL)/2 —— 池分带用的那把尺（谁进 hard 由它说了算）。
   *   旧版 Sc（GA 选举尺 · 仅 41 枚）留表当账，当选键 UI 档切读新版（sc 档原逻辑整体换成 mxsc）。 */
  mxsc: (r.MxC !== '' && r.MxC !== undefined && r.MxCL !== '' && r.MxCL !== undefined) ? (+r.MxC + +r.MxCL) / 2 : null,
  /* 夜3班（11-18）：bp1118 列族 —— 5 外墙 B 轴 X̄₄（EXTE=真覆盖新代墙）+ bpM=5 墙均值（混合尺：
   *   对单挑 0.587/桌战 0.547 双真值均衡最优；两真值彼此仅 0.227 ⇒ 单值"实际强度"不存在）。空 = 未测。 */
  bpM: r.bpM === '' || r.bpM === undefined ? null : +r.bpM,
  bpA: r.bpA === '' || r.bpA === undefined ? null : +r.bpA,
  arR: r.arR === '' || r.arR === undefined ? null : +r.arR,
  arS: r.arS === '' || r.arS === undefined ? null : +r.arS,
  arL: r.arL === '' || r.arL === undefined ? null : +r.arL,
  arR6: r.arR6 === '' || r.arR6 === undefined ? null : +r.arR6,
  arMed6: r.arMed6 === '' || r.arMed6 === undefined ? null : +r.arMed6,
  arSD6: r.arSD6 === '' || r.arSD6 === undefined ? null : +r.arSD6,
  arS6: r.arS6 === '' || r.arS6 === undefined ? null : +r.arS6,
  arSSD6: r.arSSD6 === '' || r.arSSD6 === undefined ? null : +r.arSSD6,
  arL6: r.arL6 === '' || r.arL6 === undefined ? null : +r.arL6,
  arLSD6: r.arLSD6 === '' || r.arLSD6 === undefined ? null : +r.arLSD6,
  /* E393 DS（丙·投影）：坐标由 --proj 选（t-SNE 列 xt/yt/xt3/yt3/zt3 由 proj-tsne.mjs 写进 coords.tsv）。
   *   判据 kNN@10 保住率：旧力导向布局 0.08 → t-SNE 0.52（同一个 12 维招法空间；用户：不用死磕实际意义）。 */
  x2: PROJTSNE ? +r.xt : +r.x2, y2: PROJTSNE ? +r.yt : +r.y2,
  /* 单页化（11-06 夜）：三套投影列按行挂——只在本行所属版本有值（其余版本行在对应过滤下不可见）。
   * ⚠ 必须是**扁平数组**字段（pj18/pj20），不能是嵌套对象：D234⑪b 用 `"id":"X"[^}]*\}` 截节点，
   *   嵌套 `}` 会把截断点提前、sh/sv 被切掉 ⇒ 门假红（实测踩过一次）。数组只有中括号，不犯这条。 */
  pj18: (typeof PROJCOLS !== 'undefined' && PROJCOLS && r.xt18 !== '' && r.xt18 !== undefined && r.xt18 != null && isFinite(+r.xt18)) ? [+r.xt18, +r.yt18] : null,
  pj20: (typeof PROJCOLS !== 'undefined' && PROJCOLS && r.xt20 !== '' && r.xt20 !== undefined && r.xt20 != null && isFinite(+r.xt20)) ? [+r.xt20, +r.yt20] : null,
  pj318: (typeof PROJCOLS !== 'undefined' && PROJCOLS && r.xt318 !== '' && r.yt318 !== '' && r.zt318 !== '' && isFinite(+r.xt318) && isFinite(+r.yt318) && isFinite(+r.zt318)) ? [+r.xt318, +r.yt318, +r.zt318] : null,
  pj320: (typeof PROJCOLS !== 'undefined' && PROJCOLS && r.xt320 !== '' && r.yt320 !== '' && r.zt320 !== '' && isFinite(+r.xt320) && isFinite(+r.yt320) && isFinite(+r.zt320)) ? [+r.xt320, +r.yt320, +r.zt320] : null,
  pjAll: (typeof PROJCOLS !== 'undefined' && PROJCOLS) ? [+r.xt, +r.yt] : null,
  pj3All: (typeof PROJCOLS !== 'undefined' && PROJCOLS) ? [+r.xt3, +r.yt3, +r.zt3] : null,
  x3: PROJTSNE ? +r.xt3 : +r.x3, y3: PROJTSNE ? +r.yt3 : +r.y3,
  z3: PROJTSNE ? +r.zt3 : +r.z3,
  /* §E334 权重身份去重（`attach-dup.mjs`）：`dn` = 同一份权重在面板上有几行 ‖ `dups` = 那几行的 id。
   *   不标就会把"901 行"读成"901 种打法"：实测只有 **713 个不同权重**，而最刺眼的一组是 **4 行都是现役本身**
   *   （SHIPPED-Ldemo ‖ Ldemo  C5-02-31 ‖ C5-02-71）⇒ 对局仪器反过来自证：那三枚打现役配对差恰好 0.0pt。*/
  /* §E604：折行之后 `dupN` 恒为 1，"这枚权重有几个名字"搬到 `aliasIds` ⇒ dn 的所指随之改成 1 + 副名数，
   *   否则图上那句"共 N 份"会永远说 1（同一枚权重确实有 N 个历史名字，池表与血统表用的就是这些名字）。 */
  dn: ALIASES_OF[r.id] ? 1 + ALIASES_OF[r.id].length : (r.dupN === '' || r.dupN === undefined ? 1 : +r.dupN),
  dups: ALIASES_OF[r.id] ? [r.id].concat(ALIASES_OF[r.id]).join(' ') : (r.dupOf || ''),
  /* §E338 上线时刻（`ship-scan.mjs` 逐提交算槽文件权重指纹抽出来的）：`sh` = 上槽时间 ‖ `sv` = 那一版号。
   *   抽不到 = 这枚**从没真进过槽**（实测 coords.tsv 的 lineage 列把 v7new6-94/96 标成"历代上槽"，
   *   而 git 里那两条只是 v1.5.114 标题"同时记 v7new6"的顺带点名 ⇒ 那是记账，不是上槽）。*/
  sh: SHIP[r.id] ? SHIP[r.id].when : '', sv: SHIP[r.id] ? SHIP[r.id].ver : '',
  /* §E304 家族：`fam` = 方法/目标等价类编号（按最早 ts 排 ⇒ 号大 = 训得晚）；`ms` = META 里真正的 RNG seed
   *   （和包名后缀那个数**不是一回事**，实测 META.seed 有 84 个取值、名字后缀只有 14 个）。*/
  fam: LIN[r.id] ? +LIN[r.id].fam : 0, ms: LIN[r.id] ? LIN[r.id].metaSeed : '',
  archived: REGSTATUS[r.id] === 'archived' ? 1 : 0,
  ts: (LIN[r.id] && LIN[r.id].ts) || REGTS[r.id] || '', par: LIN[r.id] ? LIN[r.id].parent : '', pof: mainOf(LIN[r.id] ? LIN[r.id].parentOf : ''),
  /* §E363：wid = 这枚自己的**权重哈希** ⇒ 用来证"倒挂的那条边确实连的是同一份权重"（页内自检里判），
   *   没有它就只能拿 ts 说话，而"ts 倒挂"这件事本身有两种相反的解释（槽位时刻 vs 数据错）。*/
  wid: LIN[r.id] ? (LIN[r.id].wid || '') : '',
  /* §E314 解析不到实体时不再写"盘上查无该权重"（那句话暗示"还能找回来"）—— 换成有名有姓的合成节点 */
  pnm: LIN[r.id] ? (LIN[r.id].parentName || '') : '',
  /* §E367：父指针的**来路** —— hash = 包自己 META 里记的（实录）；seedpack/arm = 生成器按路径或臂名推的（推断）；
   *   demoted = 推出来的是"今天的槽主"而时间对不上 ⇒ 生成器已把它退回"父不可考"，图上不许再有这条边。*/
  psrc: LIN[r.id] ? (LIN[r.id].parentSrc || '') : '',
  /* §E487 融合粒有**两个父**：第一父走 pof（正常血统边），第二父走 pof2，画成另一种颜色的线。
   *   来源是 tools/soup-pack.mjs 写进包 meta 的实录（每粒来源的 wid），由 lineage.mjs 反查成图上的节点。*/
  pof2: LIN[r.id] ? (LIN[r.id].parentOf2 || '') : '', psrc2: LIN[r.id] ? (LIN[r.id].parentSrc2 || '') : '',
  pof3: LIN[r.id] ? (LIN[r.id].parentOf3 || '') : '', psrc3: LIN[r.id] ? (LIN[r.id].parentSrc3 || '') : '',
  teacher: LIN[r.id] ? (LIN[r.id].teacher || '') : '',
  gl: (r.g2 === '' || r.g2 === undefined) ? null : +r.g2,
  pv: r.id in PROM ? (PROM[r.id].pass ? 1 : 0) : null, pvText: r.id in PROM ? PROM[r.id].verdict : '', pb: r.id in PROM ? PROM[r.id].b : '',
  /* §E590 池层：pt = 该枚在池里的档（hard/mid/low），不在池里 = ''；psk = 人席否决格数（-1 = 没量过）；pi = 用户点名越过门槛 */
  pt: r.id in POOLM ? POOLM[r.id].tier : '', psk: r.id in POOLM ? POOLM[r.id].sk : null,
  ppv: r.id in POOLM ? POOLM[r.id].pv : '', pi: r.id in POOLM ? POOLM[r.id].inv : false,
  ph: (POOL_HIST.has(r.id) || (LIN[r.id] && LIN[r.id].wid && POOL_HIST_WID.has(LIN[r.id].wid)) || (r.id in POOLM)) ? 1 : 0,
  /* §E313 部署口径：`hp` = 页面（默认档 lv:regular 的剂量）夺1率 ‖ `de` = Δε = 考卷 − 页面（正 = 开探索就掉）*/
  /* 11-07 H5 撤场：hp/he/de（部署口径）与 hl2/hpl2/fl（长程 H5）不再进页面 —— 四格卷 X 系是唯一读数 */
  /* §E615 长程桌那一档（`eps-full --mode=long` 同 seed 同档重测，由 `attach-hlong.mjs` 挂进表）：
   *   `hl2` = 考卷（Hlong5） ‖ `hpl2` = 页面（Hplong5） ‖ `fl` = Flong = Hplong5 + T·S（与 F 同式，只差桌形）。
   *   ⚠ 表里的 `-` / 空 = **没量到** ⇒ null，走"未测 = 灰"那支；**不许当 0**（0 会被色标读成"最差"，而它是缺测）。 */

  /* §E616 全腿长程版的过线（`feas.mjs --allLong=1`）：`okl` = 1/0/null（null = 没量，**不是没过**）‖ `flongs` = 阻断原话。
   *   §E677 全腿短程版（`feas.mjs --allMulti=1`，用户 2026-10-21 裁「改成纯短程和纯长程两种，不要留混合桌环」）：
   *   `oks` / `fshorts` 同形。环的主语跟着桌形换，出口只有一个 `RSUBJ()` —— 而**两把都是纯桌**：
   *   短程档读 `oks`（八条腿全在 3 血桌）‖ 长程档读 `okl`（八条腿全在 5 血桌）。
   *   在册那把混合桌闸（`ok` / `why`，= `feasibilityOf` 的出厂腿序）**不再当环**，但它仍是 promote 侧用的那道闸，
   *   所以两列都留在 DATA 里，只是页面不拿它当"过线"宣称。 */
  okl: (r.okLong === undefined || r.okLong === '-' || r.okLong === '') ? null : +r.okLong,
  flongs: String(r.failsLong || ''),
  oks: (r.okShort === undefined || r.okShort === '-' || r.okShort === '') ? null : +r.okShort,
  fshorts: String(r.failsShort || ''),
  dmg: +r.dmg, heavy: +r.heavy, holo: +r.holo, rounds: +r.rounds, draw: +r.drawRate, zero: +r.zeroRate,
  seat: +r.seatSpread, keys: +r.distinctKeys, chg: +r.charges, waste: +r.waste, stance: +r.noThreatStance, atk: +r.fieldAAtk, rw: +r.rwDmg
}));
/* §E600-A：不再有"某一枚是线上冠军"这回事 —— 活槽住的是谁由解析说，图只报事实、不给身份。
 *   （池上线后逐席抽签，`docs/POOL-CONTRACT.md` §0③ 早就写了"不再有 promote 这件事"）*/
console.log('内联 ' + DATA.length + ' 枚（带冠军记录 ' + DATA.filter(d => d.lin).length + ' 枚 ‖ 活槽现主（解析）= ' +
  (SID.live.coordsId || '⛔ 认不出') + (SID.live.coordsId && DATA.some(d => d.id === SID.live.coordsId) ? ' ‖ 在图上' : '') + '）');
/* 家族标签**去重**：22 条长文本 × 718 枚 = 86 KB 的重复 ⇒ 表只发一份，枚上只留编号。*/
const FAMLAB = {};
for (const r of DATA) if (r.fam && LIN[r.id]) {
  if (FAMLAB[r.fam] && FAMLAB[r.fam] !== LIN[r.id].famLabel) {
    console.error('⛔ 家族 ' + r.fam + ' 存在冲突 famLabel：「' + FAMLAB[r.fam] + '」 vs 「' + LIN[r.id].famLabel + '」（节点 ' + r.id + '）');
    process.exit(2);
  }
  FAMLAB[r.fam] = LIN[r.id].famLabel;
}
/* §E376 这 16 枚在 lineage.tsv 里天生没有行（面板上没名字 = §E369 那批），而谱系图的行表是按 `P[i].fam` 建的
 *   ⇒ 实测它们被**静默丢掉**：页内自检报"树上只有 901/917 枚、旧包 0/16 有位置"，而页面标题仍说 917 枚。
 *   修法不是猜血统，而是给一行**明说是合成**的家族：横轴位置用它们的**上槽**时刻（slot-timeline.tsv，与训出时刻不同件事，
 *   左栏字样里就把这一点点明），父边一律不画 —— 那条要等 #156 把嵌入态 wid 的别名接进 lineage.mjs。
 *   这一段必须跑在下面那句"家族几个"的日志**之前**，否则那句话说的是补之前的数。
 * §E377 行号从"最大号 + 1"改成 **0 放最上面**（用户："旧冠军应该按家族0放在最上面而不是最下面"）。
 *   行表本来就是 `fams.sort(a-b)` ⇒ 号小在上，而"号大 = 训得晚"这条规则说的是**训练家族**之间的序；
 *   旧槽位冠军是"更早的一批"，排在最下面等于把它们读成"最新"。
 *   ⚠ `fam = 0` 在 JS 里是 falsy，而行表与几处判据都写的是 `if (P[i].fam …)` ⇒ 必须另带一个 `famTop` 标记，
 *     并把那几处改成"有家族号 **或** 是这一行"。 */
(function () {
  var n = 0, nmeta = 0;
  for (const d of DATA) { if (!d.old) continue;
    d.fam = 0; d.famTop = 1;
    /* §E378 横轴改取**训出/写盘**时刻（slot-timeline 的 metaTs），不再拿上槽时刻顶。
     *   理由不是"哪个更正"，是**同一根轴上不能有两把钟**：其余 901 枚的 ts 全部出自 lineage.tsv（训出），
     *   而 §E376 给这 16 枚填的是上槽时刻 ⇒ 一接血统边就出现"父比子晚"（实测 57 条里有 4 条这样倒挂，
     *   而那 4 条是真的从这份权重热启动出来的）。上槽时刻仍然留着，但它是 `d.sh`（冠军序列那一列读它）。
     *   ⚠ metaTs 抽不到就**留空**：留空 ⇒ 这一枚不落格 ⇒ 页内自检「旧包必须真被画出来」当场红，
     *     比悄悄换一把钟好（第 92 条：两个时代的读数不许并成一句话）。 */
    const w8 = String(d.id).slice(5, 13);
    if (SLOT_META[w8]) { d.ts = SLOT_META[w8]; nmeta++; }
    n++; }
  if (n) { FAMLAB[0] = '旧槽位冠军 ' + n + ' 枚（点线 = 接替边）';
    console.log('谱系图补一行合成家族：' + n + ' 枚旧槽位冠军 → 家族 0（排在最上面 ‖ 横轴取 metaTs 的 ' + nmeta + ' 枚）'); }
})();
/* ===== §E378（#156）旧冠军的连线：15 条**槽位接替边** + 把悬空的实录血统边接回它的父 =====
 *   用户 10-07：「连线做一下吧……连线说的是旧冠军相关的连线」。两批边的**来路不同**，所以线型不同、页脚分开说：
 *   ① 接替边（灰点线）：说的是"上一次住在那个槽里的是谁"，**不是**"谁生了谁"。这 16 枚在 lineage.tsv 里天生没有行，
 *      真正的训练父一枚都没留下证据（实测：14/16 连 META 里都没有 hotstartFrom；e379c62c 记的 f6788d9c… 在盘上
 *      1503 份产物与 634 个可达 git blob 里都查无 ⇒ 那条只能继续空着）。
 *      ⚠ 链必须按**首次进槽**去重之后再连：那张表 39 段只有 32 个不同权重，按行直连会造出自边与环
 *        （实测出现 e379c62c ← e379c62c，且 037b2f71 同时被三段当父）。
 *   ② 悬空的血统边（淡蓝曲线，与其余血统边同型）：lineage.tsv 里 parent='e379c62c' 而 parentOf 写的是**文件名**
 *      「champion-5p-ab2-base」⇒ §E376 之前图上没有这个节点，**57 条实录边（parentSrc=hash，最硬的一级来路）静默不画**。
 *      §E374 已证到底：那份文件的权重与 SLOT-e379c62c 是同一枚 ⇒ 别名成立。
 *      ⚠ 为什么别名做在这一层而不是回 lineage.mjs 改表：SLOT-* 这批节点是本文件合成的，lineage.tsv 里没有它们的行
 *        ⇒ 生成器看不见靶节点，接不了。别名在这里解，就必须在这里自证（页内那条判据按 wid 前缀核身份，第 92 条①）。
 *      ⚠ 57 条里只接 **56**：long-33 训出于 09-12 13:26，而 e379c62c 的 META 写盘是 14:15 ⇒ 接上就是一条
 *        "父比子晚"的边，而图上那个琥珀虚线的意思恰恰是"假血统"（§E367）。宁可少画一条，并把它记在判据里。
 *   ③ §E464 改：584 枚共父 d13d3c85 **现在画得出来，而且是真边** —— 那个哈希不是"查无实体"，它是 SLOT-e379c62c
 *      （v1.3.57）那枚包**嵌入成 v7 之后**的指纹：训练服务记父走 weightsId(loadAny(种子).params)，
 *      而旧版这里与 §E314 都只按"文件里那份数组"的哈希去找 ⇒ 永远差一层嵌入。
 *      仍然要记住的读法警告：runner 对每一枚候选都拷同一份 BASE ⇒ 这条边不带方法信息，
 *      画出来是 500+ 根收在一个点的扇形（页脚第二行说这句），别读成"演化收敛"。 */
(function () {
  const byId = {}; for (const d of DATA) byId[d.id] = d;
  const olds = DATA.filter(d => d.old && d.ts);
  const ord = olds.slice().sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));
  let nchain = 0;
  for (let i = 1; i < ord.length; i++) { const c = ord[i], p = ord[i - 1];
    if (c.pof || p.id === c.id) continue;
    c.par = String(p.id).slice(5, 13); c.pof = p.id; c.psrc = 'slot-chain'; nchain++; }
  const tgt = byId['SLOT-e379c62c'];
  let nfix = 0, held = 0;
  if (tgt) for (const d of DATA) {
    /* §E554：这里原来只认 `champion-5p-ab2-base` 这**一个文件名**。但那是同一份权重在盘上的两份拷贝之一
     *   （§E374 已证 ab2-base 与 v1.3.58 同 wid），而 `lineage.mjs` 的 `parentOf` 填的是"当时在盘上的那份的名字" ⇒
     *   10-09 早上清掉那份未入库的拷贝之后，生成器改填 `champion-5p-v1.3.58`，别名不匹配 ⇒ **56 条实录边又悬空**
     *   （页内那条"父边不许指向图上不存在的枚"当场红，实测 56 条）。
     *   ⇒ 别名必须按**身份**认，不能按"哪份拷贝今天活着"认：两个名字都收，下面的 wid/时间守卫原样不动。 */
    if (d.pof !== 'champion-5p-ab2-base' && d.pof !== 'champion-5p-v1.3.58') continue;
    /* 身份守卫先于接线：父哈希必须真的是这枚节点的权重（不是"名字看着像"） */
    if (String(d.par).slice(0, 8) === String(tgt.id).slice(5, 13) && Date.parse(d.ts) > Date.parse(tgt.ts)) { d.pof = tgt.id; nfix++; continue; }
    /* 挡下来的必须**显式退回**，不许留着那个图上没有的文件名 —— 留着就是"静默少画"（§E378 之前 57 条就是这么没的）。
     *   走的是本仓已有的 demoted 形状（lineage.mjs §E367：不可信的父 ⇒ 退回不可考 + 标来路）。 */
    d.pof = ''; d.psrc = 'demoted-time'; held++; }
  console.log('§E378 接线：接替边 ' + nchain + ' 条（' + olds.length + ' 枚旧槽位冠军的链，按训出时刻排）‖ 悬空血统边接回 SLOT-e379c62c ' +
    nfix + ' 条 ‖ 被时间/身份守卫退回 ' + held + ' 条');
})();
let NRAW = 0;   /* §E440 去重**之前**的面板行数（= 原始 tsv 行数），给页内那句"729 种打法（面板原始 917 行）"用 */
/* ===== §E440 权重去重：同一份权重在图上只留一枚（用户 10-08：「去掉这些重复的权重再重新渲染一下」）=====
 *   §E334 那版只做了**标注**（悬停里印"同一份权重在面板上占 17 行"），图上照旧 917 枚 ⇒ 一撮拷贝挤在同一个位置，
 *   数点会多数，而"917 枚"与"729 种打法"这两个数永远对不上。现在直接从 DATA 里把重复行摘掉。
 *   留哪一枚必须确定（§E596 之后分界是**一批的均值**、不再按某一枚的 id 找；§E600-A 又把组内代表从
 *     「优先 SHIPPED-Ldemo」改成三条可复算的序，见下面 keeper 处）：
 *     ① 留有血统记录的那枚（d.lin 非空 ⇒ 它身上才有 ts/fam/par 这些信息）；
 *     ② 同格取**上线时刻最新**的那枚；③ 都没上过线 ⇒ 取 dupOf 里排最前的那枚
 *        （dupOf 是 attach-dup 按**文件权重哈希**算出来的组内全集，顺序稳定）。
 *   摘掉的那枚不丢：id 记在保留那枚的 dups 上（悬停从"警告"改口成"本枚代表 N 份同名拷贝"），
 *   而**所有指向被摘那枚的父边一律改指保留那枚** —— 同一份权重 ⇒ 改指不改变这条边的意思（与 §E378 的别名接回同一种做法）。
 *   ⚠ 兜底还是页内那条「不许有任何父边指向图上不存在的枚」：漏改一条边它就红。 */
(function () {
  const groups = {};
  NRAW = DATA.length;
  for (const d of DATA) { if (!(d.dn > 1) || !d.dups) continue; (groups[d.dups] = groups[d.dups] || []).push(d); }
  const byId = {}; for (const d of DATA) byId[d.id] = d;
  const keeperOf = {}, drop = [];
  for (const key in groups) {
    const mem = groups[key];
    const order = key.split(' ').filter(Boolean);
    /* 组内代表的**确定规则**（§E600-A 改掉"优先 SHIPPED-Ldemo"那句硬编码 —— 那句话的实际意思是"让退役那枚继续当组代表"）：
     *   ① 带血统记录的优先（d.lin 非空 ⇒ 它身上才有 ts/fam/par 这些信息）；
     *   ② 同格时取**上线时刻最新**的那枚（时刻来自解析，冠军序列那一列读的就是它）；
     *   ③ 都没上过线 ⇒ 取 dupOf 组内排最前的那枚（attach-dup 的顺序稳定，不随遍历次序漂）。
     *   ⚠ 这条序必须与 id 无关地确定：第一版靠 `mem.find(d => d.id === ...)`，等于把一次裁定写死在代码里，
     *     下次换包它不会报错，只会**静默把一族的 fam/ts/par 挪到另一枚身上**。 */
    const linned = mem.filter(d => d.lin);
    const bySh = function (a, b) { const wa = (SHIP[a.id] && SHIP[a.id].when) || '', wb = (SHIP[b.id] && SHIP[b.id].when) || '';
      if (wa !== wb) return wa < wb ? 1 : -1; return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0); };
    let k = (linned.length ? linned.slice().sort(bySh)[0] : null) ||
      mem.slice().sort((a, b) => { const ia = order.indexOf(a.id), ib = order.indexOf(b.id);
        return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib); })[0];
    keeperOf[k.id] = k.id;
    for (const d of mem) if (d !== k) { keeperOf[d.id] = k.id; drop.push(d.id); }
  }
  const before = DATA.length;
  /* ⚠ 只摘"**在某个重复组里且不是保留那枚**"的行：不在任何组里的行 keeperOf[id] 是 undefined，
   *   写成 `!== id` 会把全部独苗一起删掉（第一版实测 917 → 97 枚，就是这个条件漏了"没登记"这一支）。 */
  for (let i = DATA.length - 1; i >= 0; i--) { const kd = keeperOf[DATA[i].id]; if (kd && kd !== DATA[i].id) DATA.splice(i, 1); }
  /* 父边改指：pof 指向被摘那枚的，一律换成保留那枚（同一份权重） */
  let nrep = 0;
  for (const d of DATA) { if (d.pof && keeperOf[d.pof] && keeperOf[d.pof] !== d.pof) { d.pof = keeperOf[d.pof]; nrep++; } }
  /* 保留那枚的 dn 必须重算成"它代表几份"（原来那列是**全组行数**，摘完之后图上的语义才是"几份拷贝合成一枚"）
   *   ⚠ §E604 折行之后 §E440 的 drop 恒为空（表里已经没有可摘的了），这行不能再把 dn 覆盖成 1 ——
   *   那一列现在的来源是 `aliasIds` 的个数（行模型里算好的），这里只在**真的摘过行**时才重算。 */
  for (const d of DATA) if (d.dn > 1 && drop.length) d.dn = 1 + drop.filter(x => keeperOf[x] === d.id).length;
  console.log('§E440 权重去重：' + before + ' 行 → ' + DATA.length + ' 枚（' + Object.keys(groups).length + ' 组共摘 ' + drop.length +
    ' 行）‖ 父边改指 ' + nrep + ' 条 ‖ 活槽现主(解析) ' + (SID.live.coordsId || '认不出') +
    ' 在图上=' + (SID.live.coordsId && DATA.some(d => d.id === SID.live.coordsId) ? '是' : '⛔没了'));
})();
console.log('家族 ' + Object.keys(FAMLAB).length + ' 个（来自 lineage.tsv，旧槽位冠军那一行是本台补的合成行）‖ 无家族号 ' + DATA.filter(d => !d.fam && !d.famTop).length + ' 枚');
/* §E440：这一行的三个数必须**同源**（都从去重之后的 DATA 数），不能再印 POK = OKM 的键数 ——
 *   那是"判定表里有 901 个 id"，与图上有几枚无关，混在一行里就是两条尺。 */
/* §E677 环的两把主语都是**纯桌**闸 ⇒ 这一行报的是它们各自的覆盖与"翻脸"枚数（那才是要给用户看的数）。
 *   在册那把混合桌闸另起一行报，主语写清它已经不是环了（promote 侧仍用它，别把两件事混成一句）。 */
{ const nS = DATA.filter(d => d.oks !== null), pS = nS.filter(d => d.oks === 1);
  const nL = DATA.filter(d => d.okl !== null), pL = nL.filter(d => d.okl === 1);
  const both = DATA.filter(d => (d.oks === 0 || d.oks === 1) && (d.okl === 0 || d.okl === 1));
  const flipUp = both.filter(d => d.oks === 0 && d.okl === 1), flipDown = both.filter(d => d.oks === 1 && d.okl === 0);
  console.log('环的两把主语 = 全腿短程 过 ' + pS.length + '/' + nS.length + '（没量 ' + (DATA.length - nS.length) + '）‖ 全腿长程 过 ' + pL.length + '/' + nL.length + '（没量 ' + (DATA.length - nL.length) + '）' +
    ' ‖ 两把都有读数 ' + both.length + ' 枚 ‖ **翻脸 ' + (flipUp.length + flipDown.length) + ' 枚**（短程不过→长程过 ' + flipUp.length +
    ' ‖ 短程过→长程不过 ' + flipDown.length + '）‖ 环跟着桌形换主语（短程档=全腿短程 ‖ 长程档=全腿长程）' +
    (flipUp.length ? ' ‖ 例：' + flipUp.slice(0, 5).map(d => d.id).join(' ') : '') + (flipDown.length ? ' ‖ 例：' + flipDown.slice(0, 5).map(d => d.id).join(' ') : '')); }
console.log('（腿表 = unified.tsv）');

/* E404 DS（D-3）：壳的 WebGL2 后端放在独立文件里，生成时内联（避开模板字面量的转义坑）。 */
const GLJS = readFileSync(join(HERE, 'gl-mesh.js'), 'utf8');
const JS = `
var P = DATA, N = P.length;
/* §E440 权重去重挪到**生成侧**做了（图上 729 枚 = 729 种打法，一枚一档），所以原来那个"Σ1/dn 数出几种打法"的
 *   NDUP 删掉 —— 去重之后再套它会把每组只算 1/k 份，反而**少算**（原来它数 917 行 = 713 种；现在 N 本身就是种数）。
 *   NRAW = 去重前的面板行数，留着是因为"面板上有几行"与"图上有几枚"仍然是两件事，得说得出数。 */
var cv = document.getElementById('cv'), g = cv.getContext('2d');
var KF = 12;   /* E387 DS：换回 §E382b 场区时它引用的顶层常量（§E385 曾把它改名 KFK 挪进函数内部 ⇒ 换回后 KF 未定义 ⇒ 整页黑）*/
var KEXP = 2.5;   /* §E330 IDW 核的指数：1/d^KEXP。**淡出的覆盖度也用它**（见 buildBitmap），所以提成常数 ——
                     两处各写一份字面量时，改一处会让"晕有多远"和"核有多硬"悄悄脱钩。*/
var EDGEK = 8;    /* §E331 位图外沿收口的格数。必须**小于**网格边距折算出来的格数（边距 10% ⇒ 约 19 格），
                     否则会把点云自己的晕切掉一刀 —— 那是"为了藏边而砍数据"。*/
var COV_MED = 1;  /* 覆盖度按对数密度做平滑 Logistic 映射；p5/p95 只定标，不再把两端夹成平台。
                     1 = 平滑映射（默认）‖ 0 = 按点间距定尺的旧有理曲线（A/B 用，#cov=0）。 */
var COV_LO = 0, COV_HI = 0;   /* 有场格子的 wsum 的 p5 / p95（对数尺定标），buildBitmap 每次重算 */
var OKL = [], POKJ = 0, PV = null;
/* ===== §E677 绿环的主语 = 当前桌形那把**纯桌**闸（用户 2026-10-21 裁「改成纯短程和纯长程两种，不要留混合桌环」）=====
 *   默认(3血短程) → oks = 全腿短程（八条腿全在 3 血桌上判）
 *   长程(5血)     → okl = 全腿长程（八条腿全在 5 血桌上判）
 *   在册那把混合桌闸（ok / why）从环上退下来了 —— 它既不是"短程"也不是"长程"，叫不出桌形名字。
 *   ⚠ 两把**是两套腿表**，不是一道闸的两个档 ⇒ 主语一换，环、过线壳、底率、"栽在哪条腿"必须一起换。
 *   所以下面这些消费点一律走 RSUBJ / RSUBWHY，不许再直接读 d.ok —— 那是"环的主语是谁"这件事的唯一出口。 */
function RLONG() { return (typeof st !== 'undefined' && st.ftab === 'long'); }
function RSUBJ(d) { return RLONG() ? d.okl : d.oks; }
function RSUBWHY(d) { return String(RLONG() ? (d.flongs || '') : (d.fshorts || '')); }
function RSUBNAME() { return RLONG() ? '全腿长程闸' : '全腿短程闸'; }
function ROTH(d) { return RLONG() ? d.oks : d.okl; }          /* 另一把纯桌闸的判定（卡片要两把并排印）*/
function ROTHNAME() { return RLONG() ? '全腿短程闸' : '全腿长程闸'; }
function RYESNO(v) { return v === 1 ? '是' : (v === 0 ? '否' : '没量过'); }   /* 「没量」与「没过」不许同形 */
function failItems(s) { return String(s || '').split('；').map(function (x) { x = x.trim(); var k = x.search(/（|——|〔/); if (k >= 0) x = x.slice(0, k).trim(); return x; }).filter(Boolean).join('；'); }
function RSUBSRC() { return RLONG() ? (LSRCJ || '（没读到全腿长程的腿表）') : (MSRCJ || '（没读到全腿短程的腿表）'); }
function recomputePV(verFilter) {
  var xa = [], ya = [];
  for (var i = 0; i < N; i++) {
    if (P[i].archived) continue;
    if (verFilter && verFilter !== 'all' && batchOf(P[i]) !== verFilter) continue;
    xa.push(P[i].x2); ya.push(P[i].y2);
  }
  if (!xa.length) for (var j = 0; j < N; j++) { if (P[j].archived) continue; xa.push(P[j].x2); ya.push(P[j].y2); }
  if (!xa.length) for (var k = 0; k < N; k++) { xa.push(P[k].x2); ya.push(P[k].y2); }
  PV = { x0: pct(xa, .005), x1: pct(xa, .995), y0: pct(ya, .005), y1: pct(ya, .995) };
}
recomputePV('all');
/* 环的计数（图例那串 N/M 与阈值标签上的底率共用**同一份**）：缓存键必须带桌形 —— 与 §E617 那条
 *   "凡缓存由 Fv 导出的量，键就要带上 Fv 的每一个自由度"是同一条规矩。主语换了而缓存不换，
 *   印出去的就是上一档桌的数（那正是用户 10-16 点名的"读数与状态脱钩"）。 */
var RKEY = '';
function ringTally() { var k = 'ring#' + st.ftab + '#' + st.batch + '#' + (st.cmp || []).join(','); if (RKEY === k) return; RKEY = k;
  OKL = []; POKJ = 0; var nHas = 0, nPass = 0;
  for (var i = 0; i < N; i++) { if (P[i].archived || !batchKeep(P[i])) continue; var o = RSUBJ(P[i]);
    if (o === 1 || o === 0) { nHas++; if (o === 1) { nPass++; OKL.push([P[i].x2, P[i].y2]); } } }
  POKJ = nHas; BASEP = nHas ? nPass / nHas : 0.15; }
/* §E308 实测过进池体检的枚数（分母只算实测过的，别把"没测"说成"没过"）*/
var NPRM = 0, NPPASS = 0;
/* §E314 → §E464 更正：这里原来写「584 枚的父指针解析不到实体 · 无实体」—— **那句是错的**，错在检索口径：
 *   §E314 那遍穷尽扫过盘上 1461 个 .bak + 593 个可达 blob + 4190 个对象库 blob，但逐枚算的是「文件里那份数组」的哈希，
 *   而训练服务记父走的是 weightsId(loadAny(种子).params) = **嵌入成 v7 之后**那份数组的指纹 ⇒ 差的这一层没人补。
 *   补上之后 d13d3c85 = SLOT-e379c62c（v1.3.57，实体 = 已入库的 champion-5p-v1.3.58.bak）⇒ 这 584 条边是真边，画在图上。
 *   仍然成立的那半句：tools/ring2-run.mjs:95 历史上**无条件**把 EPIRUS_BUNDLE_IN 覆写成这一份 BASE
 *   ⇒ 81% 共父不是"演化收敛"而是 runner 恒拷。这条读法警告现在写在页脚第二行（NRBASE 只数真的还解析不到的零星几枚）。*/
var NRBASE = 0;   /* §E464 父指针仍然解析不到图上任何一枚的枚数（原来是 584 枚共用一个"查无实体"的锚，现在只剩零星） */
(function () { for (var i = 0; i < N; i++) if (P[i].pnm && P[i].pnm.indexOf('RUNNER-BASE') === 0) NRBASE++; })();
/* §E467 边密度压透明度那台仪器的读数（drawTree 每帧填一次）：
 *   ELOG = 0 只有一条判据会用（拿固定 alpha 当对照组做 A/B），不是用户开关。 */
var ELOG = 1;
var EPROBE = 0;   /* §E467b 页内判据设成"每 N 条留一条"的步长；0 = 不收集探针 */
/* 探针上限与步长必须**同一个常数**（11-06 实测：只把步长改成 边数/48、上限还留 24 ⇒ 抽中的那批边整体挪到
 *   前半段，"空地上那 10 个采样点"反而掉到 4 —— 改的是抽样范围，不是覆盖）。
 *   24 → 48 的理由：2.0 池 20 枚进图后父边变密，稀疏格里的采样点从 ≥12 掉到 10，
 *   下面那条判据红在样本量地板上而墨本身过了（中位 76 ‖ 线 30）⇒ 加取样密度，判据与地板一字不动。 */
var PROBE_MAX = 96;   /* 12-08 加密（48→96）：家族重划（30→27）之后 1D 视图"稀疏格"采样点在 CI 只剩 11、本地 ≥12，
                       *   而墨色读数两边都达标（CI 中位墨 71 ≥ 30）⇒ 红的是"探针不够"不是"线看不见"。
                       *   视口/DPR 早已钉死（shot.mjs --window-size=1600,900 ‖ --force-device-scale-factor=1），
                       *   两边的差只剩 Chrome 版本间几像素的排版差，却足以把绝对地板 12 撞穿。
                       *   ⇒ 按 11-06 那条同一处方：**加密量具，不动判据**（≥12 与 ≥30 两个数一个没改）。 */
var EDGR = { n: 0, segs: 0, amin: 1, amax: 0, hub: null, hubn: 0, probe: [], inked: 0, shortLiftMax: 0, longLiftMax: 0, capS: 0 };
/* ===== §E363 / §E367 时间倒挂的父边（用户 10-06 点名：e35prod807 比现役还早，父却写着现役）=====
 *   §E363 当时我给的诊断是"槽位节点的 ts 是进槽时刻，边是真的" —— **那个诊断是错的**，§E367 查翻了：
 *   现役那份权重（d490dc13）自己 META.ts = 09-27T08:55Z，最早可证的 git 实体是提交 3c17e23 @09-27T10:42Z，
 *   而 e35prod807 的 ts = 09-26T06:37Z ⇒ 它不可能热启动自一份 26 小时之后才产出的权重。
 *   真相：那五条边的父指针记的是**路径**（seedpack = js/bundled-champion-3p.js），lineage.mjs 的退路按
 *   "这条路径**今天**住的是谁"反查 ⇒ 把"当时槽里那份已被覆写、没留档的权重"接成了**现在的槽主**。
 *   ⇒ 修在生成器（lineage.mjs §E367：推断级 + 时间倒挂 ⇒ 退回 parentSrc=demoted、parentOf 留空、图上无边），
 *     这里保留一份**运行期守卫**：万一还有别的来路漏网，画虚线 + 页脚点名 + 自检判红，不许画成实线冒充血统。 */
var TSBY = {};
/* §E373 这一帧真的画了几条父边 —— 连线开关的判据要能读到它（页内自检拿它 + 像素差一起判，见 §E338 末尾）*/
var NEDG = 0;
var NOPTS = 0;   /* §E451 只给页内自检用的"只画底、不画点"开关：谱系图那条"左栏真被画上东西"要一张**只有底图的帧**做参照，
                  *   而不是拿"中心与四邻不同"当代理（那个代理在名字上、在同族密集处都会看错，§E447 自己就记了污染）。
                  *   出厂恒为 0；判据用完必须还原，否则下一帧就没有点了。 */
var NCHAIN = 0;   /* §E378 这一帧画了几条**接替边**（页脚与页内自检都读它，不许各自数一份）*/
var NSOUP = 0;    /* §E487/§E490 这一帧画了几条**融合父边**（第一父 + 第二父都算，同色 ⇒ 同一个数；页脚与自检读它）*/
var NSOUP1 = 0, NSOUP2 = 0, NSOUP3 = 0;   /* §E490 拆成三根边各自计数：第一父那条走的是"血统边循环里认 psrc=soup"的分支，
                               *   第二父那条走的是专门的循环 ⇒ 两条分开数才判得出"谁没同色"（见页内那条腿）*/
var LASTFAMS = [];   /* §E448 上一帧谱系图的行表（fams 原样）—— 页内那条"家族 0 排最上面"在窗口把整行切没时读这个 */
(function () { for (var i = 0; i < N; i++) TSBY[P[i].id] = P[i].ts || ''; })();
function backOf(d) {   /* 返回"父节点的 ts"，当且仅当它晚于本枚（空串 = 正常边 / 父不在图上）*/
  if (!d.pof || !d.ts) return '';
  var pt = TSBY[d.pof];
  return (pt && pt > d.ts) ? pt : ''; }
(function () { for (var i = 0; i < N; i++) { if (P[i].pv === 1) { NPRM++; NPPASS++; } else if (P[i].pv === 0) NPRM++; } })();
/* §E310 决斗实测数 —— §E600-A 退场：那一档量的永远是"与**某一枚参照包**对局的 A−B"
 *   （'duel-run.mjs:37' 的默认参照至今仍是 'SHIPPED-Ldemo'，而它 10-11 就退役了），
 *   再叠上 'METHODOLOGY.md' 第 110 条量过的"A−B **不传递**"（差 ≈25pt = 那把尺分辨率的五倍），
 *   ⇒ 这个数不能当"比现役强多少"读，而它除了这个意思之外没有别的意思。
 *   'ds/da/db/dm' 四列留在表里当账：**不上色、不进明细、档从下拉撤掉**，计数一并撤。 */
/* 11-07 H5 撤场：NEPS/NBRIT/NSTRONG（部署口径 Δε 计数）随子系统一起退 */
/* §E615 长程桌那一档的计数：**只算当前尺族的读数**（缺测写 '-' → null，绝不进分母）。
 * 2026-11-11：这里原来还数旧 X*L 族（A 轴 ε=0 考卷），而 11-11 主尺已转 C·R
 *   ⇒ 19 枚只有 C*RL 的新点被报成"缺长程"、页头说不画（实际 Fv 有值）。
 *   统一改走 NHP()（它读 st.XP+XSUF 当前族、与 Fv/X4 同一判据），旧计数据此撤掉。 */
/* §E321 当选键那条腿的计数：NSEL = **有读数**的枚数（留空 = 这台仪器没测过，绝不当 0）。
 *   §E600-A：原来还分 NSELUP / NSELSOFT / NSELDOWN，判据是"与某一枚参照包的配对差 ≥+2pt 且 ≥6/8 同号"——
 *   参照物一退场这三个数就没有主语了，一并撤（'Scd/Scs/Sch' 三列留在表里当账，只是不再上色、不再进明细）。 */
var NSEL = 0;
/* §E321 当选键计数：只算**有读数**的枚。§E600-A 起读的是绝对值 'Sc'（evalN · vs 脚本对 · 出厂 ε=0），
 *   不再读 'Scd'（那是"与某一枚参照包的配对差"，参照物已退场；三列 Scd/Scs/Sch 留表里当账）。 */
(function () { for (var i = 0; i < N; i++) { var v = P[i].mxsc;
  if (v === null || v === undefined || !isFinite(v)) continue; NSEL++; } })();
/* 按当前桌形计数：有效技能(ske) / 当选键(sc) / Arena(ar) / 部署脆弱性(De) */
function deOf(d) { return st.ftab === 'long' ? d.DeL : d.De; }
function arOf(d) { return st.ftab === 'long' ? d.arL : d.arS; }
function ar6Of(d) { return st.ftab === 'long' ? d.arL6 : d.arS6; }
function gOf(d) { return st.ftab === 'long' ? d.gl : d.Ge; }
function skeOf(d) { return st.ftab === 'long' ? d.skeL : d.skeS; }
function scOf(d) { return st.ftab === 'long' ? d.mxcl : d.mxc; }
function countValid(getter) { var n = 0; for (var i = 0; i < N; i++) { var v = getter(P[i]); if (v !== null && v !== undefined && isFinite(v)) n++; } return n; }
var st = { mode: 'map', T: 0.10, color: 'F', size: 1, labels: 'champ', q: '', ftab: 'long',
  /* 11-07 新标尺（用户令"跑完就换过来"）：ruler='exam4' = 四格加权 excess（DS §10.6）；'ref' = 旧 H5 参照系。
   * 权重默认 5P .45 / 3P .25 / 2P .15 / 8P .15（§10.7 待裁项由滑杆接手），页脚/提示随动显示权重串。 */
  wTilt: 0.5,   /* 统一权重参数（用户令）：0 = 最倾向 2P/3P ‖ 0.5 = 现状（15/25/45/15）‖ 1 = 最倾向 5P/8P；w2..w8 由 deriveW 派生 */
  w2: 0.15, w3: 0.25, w5: 0.45, w8: 0.15,
  /* 四格名单提前到 st 处声明：INC 锚构建（先于 X4 定义行）就会走 Fv→X4，var 赋值晚于调用 = 初始化序 bug（11-07 实测抓回） */
  NS4: [2, 3, 5, 8], XP: '${XCOL}', XSUF: '${XSUF}',
  /* 四格卷读哪一族列：列名 = XP + 格数 + XSUF + 桌形后缀（''=短程 / 'L'=长程）。
   *   XP='C' + XSUF='R' ⇒ C2R/C2RL = F2 滚动夹具综合分（11-11 用户令转正的主尺）；
   *   XSUF='' ⇒ C2/C2L 旧固定夹具（数据层冻结）‖ XP='P' ⇒ A 轴单侧 ‖ XP='X' ⇒ ε=0 考卷（历史对照）。
   *   ⚑ 这两个值由生成侧 XCOL/XSUF 插值，页面里不许再写死第二份。 */
  elaw: 'log',        /* §E673 谱系图线条叠加的法律：'log' = 每条线静态 alpha + 像素累加之后过对数表（**默认，用户 10-20 下午点名换的**）
                         ‖ 'attr' = 旧的"密度压进每条线的属性"，仍可达（#elaw=attr），页内那两条 §E467/§E469 判据各自钉的是它 */
  lgPos: null,        /* §E462 图例被拖到哪儿（相对 #wrap 的 CSS px）；null = 出厂那角 */
  sortBy: 'F',          /* E399 DS：一维图的排序轴 —— 'F' = F 名次（默认）‖ 'time' = 训出时刻。 */
  flo: 0, fhi: 1,       /* §E371 强度窗口的两端，存成"占全库 F 值域的比例"⇒ 出厂 (0,1) 就是全范围 */
  edges: 'all',         /* §E373 谱系图父边：'all' 全开 ‖ 'hash' 只画实录级 ‖ 'off' 一条不画（默认全开 = 已验收的那张图） */
  chain: 1,             /* §E763（用户 10-26 00:3x「其他三张图加上一个可开关的链条，只显示选中点的链，同时要显示链上点的标签」）
                         *   主语 = 一维带 / 地图 / 三维行为轴 这三张；**谱系图不在内**（它本来就把父边全画出来，那是 #edges 那一层）。
                         *   默认开 = 用户描述的"选中一个点之后可以显示"这件事必须第一次就成立；关掉是给嫌挤的人的退路。 */
  iso: 0, isoT: 0.40,   /* 0=关 1=半透壳 2=只描边；阈值按场分别保存。 */
  isoField: 'ok',       /* ok = 局部过线概率 ‖ pot = 势（F）归一化 */
  isoTok: 0.60, isoTpot: 0.60,
  ox: 0, oy: 0, k: 1, yaw: -Math.PI / 2, pit: Math.PI / 2, elev: 0, goodTop: true,
  dragAct: 'pan', dragPin: 0,
  ox3: 0, oy3: 0, zoom3: 1, hi: {}, bg: '#0f1522', ink: '#dce6f5', dim: '#9fb0cc',
  tKx: 1, tKy: 1, tX: 0, tY: 0,   /* §E312/§E314 谱系图那台相机（只影响 tree 视图；默认 1/1/0/0 = 与加相机之前逐像素相同）
                                     §E314 拆成横纵两把：滚轮管 tKx（时间），Shift+滚轮管 tKy（家族行）*/
  tTilt: 0, tShear: 0,            /* §E333 谱系图立体 = **不透视地板**的"原地上升"（用户否掉了压扁版）：
                                     tTilt = 把行方向按 cos 压扁（右键上下），tShear = 顺带一点横向错切（右键左右）。
                                     两者默认 0 ⇒ 立体态就是"同一张 2D 版式 + 点沿屏幕纵轴抬起"。*/
  isoGN: 72,
  /* §E608（用户 10-15 00:5x 点题的"签名场 ↔ 平滑壳 折中"）：**壳的比较带宽**滑轨，c = 核宽 / σ。
   *   c=1 ⇒ **今天逐字不变**（这就是这条滑轨的锚点，也是它唯一的"零剂量"状态）；c→0 ⇒ 核收到只剩自己那一点 ⇒
   *   比值场退成 1-NN ⇒ 等值面 = Voronoi 边界 = 签名端（每个过线点一个小泡，误包归零、代价是碎片度爆掉）。
   *   ⚠ 这条**不动阈值**（DS 交接件 §1.5 把 t 也一起插值成 0.30+0.20c，那会吃掉用户自己那根阈值滑杆的所指，
   *     而且他 §1.5.1 与 §1.5.2/§1.6.1 对 c 的方向自相矛盾：一处说 c=0 是今天、三处说 c=1 是今天 ⇒ 按锚点那三条定）。
   *   配套退场的还有两个补丁：M0 与密度门都是给"稀疏区长假壳"打的，小带宽天然不需要它们 ⇒ 让它们随 c 线性退场。*/
  isoBW: 0.6 };        /* §E677（用户 2026-10-21 裁「默认改为 0.6 而不是 1.0」）：比较带宽 c 的**装载值**。
                           c=1 仍然是"逐项回到原式"的那个恒等点（页内自检有一条钉它，走显式 isoBuild 不靠这个默认值）。 */
var DEF_COLOR = { '1d': 'fam', 'map': 'fam', '3db': 'F', 'tree': 'F' };   /* 三维行为轴与谱系图只能用颜色表示势 */
/* ===== §E338（用户 01:4x 那批八条里的 1/2/3/4/5）=====
 *   ① 批次切换：谱系图 24 个家族 × 901 枚一起画，行带只剩 29px，左栏两行字必然叠（截图实测）。
 *      批次 = **训出日期**（用户举的例子就是 0923/0928/1002 这种日号）。
 *   ② 点大小 = 名次（名次越高越小）+ 命中范围按半径算（原来固定 14px，圈大圈小都按同一个阈值判 ⇒ "选中范围非常模糊"）。
 *   ③ 颜色分界 = 最强一批的均值（见下面 splitSets/fCol）。
 *   ④ 滚轮放大时点跟着变大（原来刻意不跟，理由写在 §E314 那段"经典统计图约定"里 —— 用户看了实物否掉了）。
 *   ⑤ 冠军一列按**上线时刻**排（ship-scan.mjs 从 git 逐提交算槽文件权重指纹抽的，不是按提交标题点名）。 */
st.batch = '${PRESET}';   // §G3：--preset 由生成器插值（浏览器段没有 arg）
/* §G3 之续（11-05 上午 · 用户："选择批次不是像拉显示范围一样把旧点扣掉就行"）：投影是局域性的 ⇒
 *   换视图必须换一套 fit。三张页各自从自己的子集表烘出来，所以这个下拉**换页**、不是换滤镜。
 *   VER_PAGES 由生成器插值（--verpages=0 ⇒ 空表 ⇒ 退回页内过滤，单独烘一页时用）。SELF_PAGE 防自己跳自己。 */
var SELF_PAGE = (location.pathname.split('/').pop() || 'index.html');
var VER_PAGES = ${JSON.stringify(VERPAGES)};
/* §G3（11-05 中午 · 千问）自检期间**禁止换页**。页内自检会挨个点下拉（§E338"工具栏接线"那条），
 *   而"版本"下拉现在的动作是改 location.href ⇒ 子集页在自检里被点了一下就跳回 index.html，
 *   跳转不带 hash ⇒ 那一页的自检根本没跑 ⇒ dump 读到"0 PASS / 0 FAIL"（实测 index-2v-18/20 都是这个形态）。
 *   NAVLOCK=1 时下拉退回原来的**页内过滤**分支：那条判据量的是"点下去 st 真的变了"，仍然成立。
 *   ⚠ 本段注释里**不许出现反引号**：这里在模板字符串内部（§E338 那条老坑，跑一次 --check 才知道）。 */
var NAVLOCK = 0;
/* §G3（11-05 中午 · 千问）**单版本子集页**（index-2v-18 / index-2v-20 = 烘这一页时 --preset 点了某一个版本）：
 *   这一页的 DATA 里**只有那一个版本的枚**（投影也是这批点自己重算的 ⇒ 用户令"换视图必须连坐标一起重算"）。
 *   于是 §E338 里一批"判的是全库分布 / 池层 / 活槽那 16 枚 / 共父 584 枚 / 过线壳"的判据在本页**取不到样本**——
 *   它们的 got 串本来就印着 0 条 / 0 个 / 样本不足。原来这些一律算 FAIL ⇒ 子集页 26 条红，
 *   读的人分不清"图坏了"与"这条判据不在这张图的定义域里"，而下一个人为了消红会把子集页改回"同一套坐标 + 页内过滤"
 *   ——那正是用户 11-05 上午否掉的形态。⇒ 点名清单内的这些条在子集页走既有的第三态 SKIP（**逐条印名字与理由**，不静默）。
 *   ⚠ 主图（--preset=all）SUBSETP=0 ⇒ 一个字都不变；不在清单里的（画边/像素/交互）在子集页照判。 */
var SUBSETP = ${PRESET === 'all' ? 0 : 1};
/* ===== 单页化（11-06 夜 · ZCode）：三套投影列 + 版本下拉=页内换投影 =====
 *   PROJCOLS 由生成器插值（--projcols=1）；DATA 的每行带 pj = {'1.8':[x,y]|null, '2.0':[x,y]|null}
 *   （行映射处挂，见 r.xt18 那支）。版本切换 = st.batch 过滤 + setProj(版本)。
 *   SUBSETP 在单页模式下是**运行时**的：batch=all 判全套、1.8/2.0 走 NA_IN_SUBSET 跳过 ——
 *   判据域跟着"当下画的是哪批点"走，不再跟着"烘的是哪一页"走。 */
var PROJCOLS = ${PROJCOLS ? 1 : 0};
var PCUR = 'all';                                   /* 当前投影：all | 1.8 | 2.0 */
function SUBSETP_NOW() { return PROJCOLS ? (st.batch !== 'all' ? 1 : 0) : SUBSETP; }
var NA_IN_SUBSET = ['批次过滤：切一批要少点', '冠军序列：声称上过槽', '倒挂假边必须被修掉', '父边来路必须标全',
  '强度窗口：两端顶到色端', '强度窗口：分界被切掉', '标签：常驻名单', '点大小：上过线那一档', '命中：标签中心不许命中',
  '那 584 枚共父', '池层：真源表每一枚都在图上', '池层：环数', '融合边：红线必须真画出来', '家族配色要',
  '壳：带宽滑轨', '壳：带宽真的改场', '壳：版本（all/1.8/2.0）', '连线开关：全开', '沿一条边走一圈', '空地上的单根线', '平移/缩放/旋转一条线的 alpha',
  '工具栏剩下的都能点', '谱系图：旧包没有 lineage 行'];
st.sel = null; st.cmp = []; st.side = false;
/* ===== §E596 分界的锚从"某一枚包"换成"最强那一批的均值"（用户 10-12：「演化图里还标着现役，应该把这些都去掉或者改成最强一批的平均值」）=====
 *   病：颜色的分界、库内百分位、明细里那句"vs 现役"、标签上那颗 ★，原来全都钉在 'SHIPPED-Ldemo' 这一枚上 ——
 *   而它是 v1.6.62 就被 'T8-s114' 换掉的旧冠军，且池上线后**没有任何一枚**是"玩家遇到的那一个"（四席逐席抽）。
 *   ⇒ 拿一枚不下场的包当"现役"，读起来问的是"能不能换掉现役"，量到的却是历史。
 *   做法：把锚做成一个**伪行**（只带下游真会读的字段：'Hp'/'S'/'rk'/'hp'/'H'），于是 20 多处 'Fv(INC)' 一处不用改；
 *     而它的 'id' 故意不像任何包名 ⇒ 'd.id === INC.id' 恒假 ⇒ 那颗 ★ 自然消失（就是用户要的"去掉"）。
 *   ⛔ **这句在 §E596 当时是不成立的，更正记在 §E600-A（10-13）**：★ 那四处（外加明细/对比表/几何判据）比的
 *     是字面量 'SHIPPED-Ldemo'，不是 'INC.id'，所以伪行换锚**根本碰不到它们** —— 当时实测只剩 2 处用 'INC.id'、
 *     12 处仍是字面量，★ 一直挂在 09-27 就退役的那枚上。真正的清除是 §E600-A 这一笔做的（现在代码位 0 处）。
 *     留这句话在这里，是因为它就是"自述与实现不符"的样本：判据/注释说"自然消失"，页面却照旧画着 ★，
 *     而四视图 86 条自检里没有一条管"★ 落在不在活槽那一枚"⇒ 它绿着漂了一整天。
 *   ⚠ 池表里没有这一带（清空/改名）⇒ 退回图上 F 最高的那一枚并**在控制台响亮说**，不许静默拿 0 当中性分界（§E308 那条"灰≠红"同一课）。
 *   ⚠ 'ANCH_TIER' 必须是 'pool-members.tsv' 里最难那一带（契约 §2 与 'tools/pool-add.mjs:TIERS' 的第一项）；
 *     它不读 'bots.js' 的档位表，因为图侧没有那棵树 —— 改了带名要连这里一起改，页内"每一档都有环色"那条牙会提醒。 */
var ANCH_TIER = 'hard';
var ANCHN = 0;                                     /* 锚盖住几枚（必须在 IIFE 之前声明：'var' 会 hoist，但后面那句 '= 0' 会把 IIFE 里赋的数冲掉 —— 第一版就踩了这个） */
/* §E600-A：页面上所有说这个锚的文案**一律从这里取**（下拉 tooltip ‖ 图例 ‖ 页脚 ‖ 明细）。
 *   原来这三处各写一遍"现役"，而 §E596 把锚换成"最强一批的均值"之后，字还留着、数已经换了 ——
 *   那就是"给了承载不了的语义"（同一课见 'METHODOLOGY.md' 第 110/114 条）。 */
var BANDLBL = '困难席平均水平（池 hard 带均值）';
var INC = (function () {
  var mem = [], best = P[0], i;
  for (i = 0; i < N; i++) { if (P[i].pt === ANCH_TIER) mem.push(P[i]); if (Fv(P[i]) > Fv(best)) best = P[i]; }
  if (!mem.length) {
    console.warn('⚠ 池表里没有 tier=' + ANCH_TIER + ' 这一带 ⇒ 分界退回图上 F 最高的一枚（' + best.id + '），**不是均值**');
    return best;
  }
  function mean(get) { var s = 0, n = 0; for (var k = 0; k < mem.length; k++) { var v = get(mem[k]);
    if (typeof v === 'number' && isFinite(v)) { s += v; n++; } } return n ? s / n : null; }
  ANCHN = mem.length;
  return { id: '@cohort:' + ANCH_TIER, name: '最强一批均值（池 ' + ANCH_TIER + ' 带 ' + mem.length + ' 枚）',
    S: mean(function (d) { return d.S; }),
    rk: Math.round(mean(function (d) { return d.rk; })),
    /* 新标尺的四格列也要进伪行（Fv(INC) 在 exam4 尺下读 X̄4；缺格按有格重归一） */
    X2: mean(function (d) { return d.X2; }), X3: mean(function (d) { return d.X3; }),
    X5: mean(function (d) { return d.X5; }), X8: mean(function (d) { return d.X8; }),
    n2: mean(function (d) { return d.n2; }), n3: mean(function (d) { return d.n3; }),
    n5: mean(function (d) { return d.n5; }), n8: mean(function (d) { return d.n8; }),
    X2L: mean(function (d) { return d.X2L; }), X3L: mean(function (d) { return d.X3L; }),
    X5L: mean(function (d) { return d.X5L; }), X8L: mean(function (d) { return d.X8L; }),
    n2L: mean(function (d) { return d.n2L; }), n3L: mean(function (d) { return d.n3L; }),
    n5L: mean(function (d) { return d.n5L; }), n8L: mean(function (d) { return d.n8L; }),
    /* 伪行也要带 P 族（Fv(INC) 在页面剂量尺下读的是 P 列；漏了 = 锚点变 NaN） */
    P2: mean(function (d) { return d.P2; }), P3: mean(function (d) { return d.P3; }),
    P5: mean(function (d) { return d.P5; }), P8: mean(function (d) { return d.P8; }),
    m2: mean(function (d) { return d.m2; }), m3: mean(function (d) { return d.m3; }),
    m5: mean(function (d) { return d.m5; }), m8: mean(function (d) { return d.m8; }),
    P2L: mean(function (d) { return d.P2L; }), P3L: mean(function (d) { return d.P3L; }),
    P5L: mean(function (d) { return d.P5L; }), P8L: mean(function (d) { return d.P8L; }),
    m2L: mean(function (d) { return d.m2L; }), m3L: mean(function (d) { return d.m3L; }),
    m5L: mean(function (d) { return d.m5L; }), m8L: mean(function (d) { return d.m8L; }),
    /* 伪行也要带 C 族（11-10 F 源切 C：Fv(INC) 读的是 C 列；漏了 = 锚点在默认尺下变 NaN） */
    C2: mean(function (d) { return d.C2; }), C3: mean(function (d) { return d.C3; }),
    C5: mean(function (d) { return d.C5; }), C8: mean(function (d) { return d.C8; }),
    C2L: mean(function (d) { return d.C2L; }), C3L: mean(function (d) { return d.C3L; }),
    C5L: mean(function (d) { return d.C5L; }), C8L: mean(function (d) { return d.C8L; }),
    /* 伪行也要带 F2 那一族（11-11 主尺切 C·R：Fv(INC) 读的是 C·R 列；漏了 = 锚点在默认尺下变 NaN）
     *   11-13 追加 X 族同理（DE4 在伪行上也要能算，锚点 Δε 标签不许因缺列静默未测）。 */
    ...Object.fromEntries(['P2R', 'P3R', 'P5R', 'P8R', 'm2R', 'm3R', 'm5R', 'm8R',
      'P2RL', 'P3RL', 'P5RL', 'P8RL', 'm2RL', 'm3RL', 'm5RL', 'm8RL',
      'C2R', 'C3R', 'C5R', 'C8R', 'C2RL', 'C3RL', 'C5RL', 'C8RL']
      .map(function (k) { return [k, mean(function (d) { return d[k]; })]; })),
    /* 伪行也得带长程那一列：hpNow 现在两档各读 Hp / hpl2，只给 Hp 会让"最强一批均值"这条锚在长程档画成灰 */
    pt: ANCH_TIER, ts: '', lin: false };
})();
/* §G3（11-05 · 用户令）：批次选项退役，换成**版本**三模式（1.8及以前 / 2.0系 / 全部点）。
 *   batchOf 从"训出日期"改成"版本"——st.batch 的全部缓存键/快照/行表机制原样复用（键域变成 {'1.8','2.0'}），
 *   下拉的分组、排序（'1.8'<'2.0' 字典序恰好对）、"最新一批"按钮全部自动跟着对。 */
function batchOf(d) { return d.ver || (d.ts ? String(d.ts).slice(0, 10) : ''); }
function batchKeep(d) { return st.batch === 'all' || batchOf(d) === st.batch || (st.batch !== '2.0' && !!d.lin && batchOf(d) !== '2.0') || (st.cmp && st.cmp.indexOf(d.id) >= 0); }
var BATCH = [];                                    /* [{k:'1.8'|'2.0', n:枚数, no:第几批}] 按版本正序 */
(function () { var m = {}; for (var i = 0; i < N; i++) { var k = batchOf(P[i]); if (!k) continue; m[k] = (m[k] || 0) + 1; }
  Object.keys(m).sort().forEach(function (k, ix) { BATCH.push({ k: k, n: m[k], no: ix + 1 }); }); })();
var VIS = new Uint8Array(N), NVIS = N, NACTIVE = P.filter(function (d) { return !d.archived; }).length || N, NVER = NACTIVE, LAST_VIS_MODE = '';
/* ===== §E371 强度窗口（用户 10-06 深夜：「默认显示全范围，然后可以手动拉强度上下顶点，
 *   用满色域渲染中间的点而超出范围的不显示」）=====
 *   切的是**头号尺 F**（= Hp/100 + T·S），不是"当前颜色那一档" —— 标签上就写 F窗口，
 *   因为切到 Δε / 当选键那些档时"强度"仍然是 F，混着讲就会有两套读法。
 *   两端存成**占全库 F 值域的比例**（0..1）⇒ 出厂态 (0,1) 天然就是"全范围"，
 *   而且拖 T 那根滑杆（值域本身会跟着挪）时窗口不会莫名漂移。
 *   ⚠ 与批次过滤有一条**故意的**差别：批次永远留着冠军（分界参照物不能被切没），
 *     窗口一律不例外 —— 它表达的就是"我只看这一段"，留一个越界点在图上就是没听话。
 *     代价（现役被切掉时绿红分界看不见）由页脚那句响亮的话兜。 */
var _FR = { k: '', v: [0, 1] };
/* §E617 缓存键**必须含桌形**：这三处都是"按 Fv 算出来的东西"，而键里原来只有 st.T（与窗口/批次）⇒
 *   换 st.ftab 之后旧值域会被回吐，症状是"旧冠军段"那档点完 flo 落到 0.000 而断言算出 0.040
 *   （两边都按 Fv 算，但一边拿到了新尺、一边拿到缓存里的旧尺）。
 *   规矩：**凡缓存"由 Fv 导出的量"，键就要带上 Fv 的每一个自由度**（T / ftab / 窗口 / 批次）。 */
function FKEY() { return st.T.toFixed(4) + '#wt' + st.wTilt + '#' + st.ftab; }
/* 统一权重：三锚点分段线性（各锚点权重和 = 1 ⇒ 任意 tilt 下和恒 1） */
function deriveW(tilt) {
  var L = [0.45, 0.35, 0.15, 0.05], C = [0.15, 0.25, 0.45, 0.15], R = [0.05, 0.15, 0.45, 0.35];
  var A = tilt <= 0.5 ? L : C, Bv = tilt <= 0.5 ? C : R, f = tilt <= 0.5 ? tilt * 2 : (tilt - 0.5) * 2;
  return A.map(function (v, i) { return v + (Bv[i] - v) * f; });
}
function applyW(tilt) { var w = deriveW(tilt); st.w2 = w[0]; st.w3 = w[1]; st.w5 = w[2]; st.w8 = w[3]; }
function FR() { var k = FKEY(); if (_FR.k === k) return _FR.v; _FR.k = k;
  var a = Infinity, b = -Infinity; for (var i = 0; i < N; i++) { if (P[i].archived) continue; var v = Fv(P[i]); if (v < a) a = v; if (v > b) b = v; }
  _FR.v = [a, b]; return _FR.v; }
function winLo() { var r = FR(); return r[0] + st.flo * (r[1] - r[0]); }
function winHi() { var r = FR(); return r[0] + st.fhi * (r[1] - r[0]); }
function winFull() { return st.flo <= 1e-9 && st.fhi >= 1 - 1e-9; }
function winEps() { var r = FR(); return (r[1] - r[0]) * 1e-9; }   /* §E569：与 winFull() 已有的 1e-9 同一量级，比 F 的 1e-6 量化小三个数量级 */
/* §E569 边界一致性（不是新判据，是修一条既存脆弱）：
 *   oldBand() 数"段里有几枚"用精确闭区间 lo/hi，而点击之后 inWin 比的是 winLo()=a+((lo-a)/sp)*sp
 *   ⇒ 分数往返会把上边压低约 5.55e-17（node 实测：wh − hi = -5.55e-17），
 *   于是**F 正好等于段上边的那一枚**（换档后实测是 SLOT-037b2f71，F=0.42565000）被踢出窗外 ⇒ 页检报"窗内 100 ‖ 段里 101"。
 *   修法只有一处：两边的边界判定共用同一个 epsilon，不靠运气对齐浮点。 */
function inWin(d) { if (!fKnown(d)) return false;   /* v1.8.27：当前桌形这档没读数 ⇒ **不画**（旧行为是静默退回另一张桌） */
  if (winFull()) return true; var v = Fv(d), e = winEps(); return v >= winLo() - e && v <= winHi() + e; }
function recomputeVIS() { NVIS = 0; LAST_VIS_MODE = st.mode;
  for (var i = 0; i < N; i++) { var d = P[i];
    if (d.archived && st.mode !== 'tree') { VIS[i] = 0; continue; }
    var keep = batchKeep(d);
    /* §G3：'2.0 系'模式**严格只画 2.0 点**——v7 的冠军记录行（d.lin）不再钉住（用户令"只包含2.0点"；
     *   '1.8 及以前'与'全部'两模式里冠军钉住的老规矩不变：分界参照物不能被切没）。 */
    if (keep && !inWin(d)) keep = false;   /* §E371 窗口：越界一律不画，冠军也不例外 */
    VIS[i] = keep ? 1 : 0; if (keep) NVIS++; } }
recomputeVIS();
/* 点大小 = 名次：第 1 名最小（1.7px 基准），最差那档最大（5.6px）—— 用户 ② 点名"名次越高，点越小"。
 *   再乘 st.size（那根滑杆）与**缩放因子**（用户 ④：放大时间距变大而点不变 ⇒ 观感差）。
 *   缩放取 sqrt 并夹在 1~3.2：线性跟 k 会在放大 8 倍时把点吹成饼，完全不跟又回到用户否掉的那个样子。 */
function dotR(d, zk) { var t = (d.rk - 1) / Math.max(1, N - 1);
  return (d.sh ? 5.8 : 2.6) * st.size * Math.max(1, Math.min(3.2, Math.pow(zk || 1, 0.5))); }   /* E349 DS: 按「是否上线」两档（上过线 4.6 / 没上过 2.0）；名次只留在悬停明细 */
/* 命中半径：按这枚**自己**的半径判（±2px 容差），不再全场一个 14px ⇒ 小点不再"一划就中别人的卡" */
function hitR(d, zk) { return dotR(d, zk) + 2.5 * devicePixelRatio; }
/* 地图模式的两个相机预设：**同一个方位角**（yaw 都是 −π/2），只差俯仰 —— 平面态 = 正俯视（pitch π/2，
 *   投影恰好退化为旧二维地图：x→右、y→上、各向异性缩放全保留）；立体态 = 同方位角下俯 0.40。
 *   §E296 之前 SOLID.yaw=0.62 ⇒ 切换时相机在"立起来"的同时绕竖轴转了 ~56°，整张图边立边转 ——
 *   用户点名"应该默认原地立起来"。现在平面→立体只压 pitch（yaw 不动）；立体→平面要回正 yaw（平面图必须北朝上）。*/
var FLAT = { yaw: -Math.PI / 2, pit: Math.PI / 2 }, SOLID = { yaw: -Math.PI / 2, pit: 0.40 };
/* §E333 谱系图的"立体"是"原地上升 + 可选压扁/错切"，见 st.tTilt/st.tShear 与 drawTree 里的 PL。
 *   （§E332 那一版借 SOLID 的 pit 把地板压到 0.66 高 ⇒ 24 行塌成一条横带，被用户拿截图否掉了。）
 *   ⚠ 这句原来还写着"谱系图**不用**这两个预设"—— §E352 之后已经不成立：树的投影换成了与地图同一台 cam()，
 *     平面态就是 FLAT 这一档（立体态由 st.elev 抬升，不借 SOLID 的 pit）。 */
/* §E377 谱系图版式的**支点**（左栏宽 / 上边距 · 设备像素）。单独摆出来是因为滚轮"以光标为锚"那道算法
 *   要减掉支点再乘缩放比 —— 不放在模块级就得在事件里重算一遍立体态那套挤行距的逻辑（会算错）。 */
/* E396 DS（用户 10-08）：左栏 340 → 520 —— 家族名搬到坐标轴这一侧显示完整（底部高亮选项改成只显示家族号，把位置让出来）。
 * §E451 520 → 392：E396 那一步定在 E397 的"总结式标签"**之前**，量的是当时那种一整列权重哈希的长标签。
 *   总结式之后实测（页内那条"左栏与它承载的家族名相称"量的，无头 1600×900）：
 *   25 行家族名最宽 348px（家族 22）‖ 次宽 317/291/266/266/260 ‖ 中位 186 ⇒ 520 里有 ~172px 是死空。
 *   392 = 348 + 12（文字右端离分界的间距）+ 24（maxW 的余量）+ 8（分界线）⇒ 最宽那行仍然单行装得下，
 *   数据区在 1100px 窗口下宽 12.7%、1600px 下宽 8.75%。
 *   ⚠ 上一班试过这一步，被 §E447 那条像素代理挡住（"中心与四邻不同"在名字上、同族密集处都会看错，带子一挪通过率从 ≥60% 掉到 44%）
 *     ⇒ 这次先把那条代理换成"与一枚点都不画的那一帧逐点比差"（NOPTS），换完实测通过率 101/102 = 99%，栏宽这件事才做得下去。 */
var TPAD = { l: 392 * devicePixelRatio, t: 40 * devicePixelRatio };

/* §E314 势 = **线上口径**的 H + T·S（用户裁定把整张图换成玩家真正拿到的那个数）。
 *   旧写法是 d.H5 / 100（考卷口径 · ε=0 贪心）。两口径**排名同构**：§E571 在**同一档（exam=120）**下重测的
 *   图上 794 枚给 ρ(H, Hp) = 0.966（986 行加权口径 0.967）—— 比当年 30 档"新页面 vs 旧考卷"的 0.947 更高。
 *   但**电平**不同构：120 档全库 Δε 中位 1.00pt ‖ p90 3.70 ‖ max 9.50 ‖ min −7.80，现役 2.40pt = 第 75.9 百分位；
 *   两 seed 那张表（121 枚）给现役 1.95pt = 第 75.2 百分位 —— 两个独立仪器同向。
 *   ⚠ 这里原来写的是"现役 8.10pt = 第 99.6 百分位 / 全库中位 0.20pt"—— 已被 v1.6.55 的 986 枚重测**推翻**
 *     （那是 30 档的小样本形状）。规矩写在 METHODOLOGY 129：档一变，所有百分位/极值断言必须重算才许引用。*/
/* ===== §E617 头号尺的**桌形**是一个全局口径，不是颜色的一档（用户 10-16 下午纠正）=====
 *   用户原话："针对不同F标准要有一个独立的选项，因为这会影响到整个地图和点排序，而不是缩在点颜色的选项里面。
 *   因为三维行为轴和谱系图里都不能选择点颜色，他们的点颜色直接就是F定的。"
 *   ⇒ 正确的位置就是这里：Fv 是**单一函数、41 处消费**（谱系点色 / 三维高度与颜色 / 一维位置 / 名次 / 立体 / 冠军序列 / F窗口）
 *     改这一层，全部视图一起跟着换；而颜色下拉与排序按钮里那两档是我上一版塞错地方，已撤。
 *   ⚠ 缺测**不许静默退回默认桌**（那等于一张图上混两把尺）⇒ 必须在表头报出来。
 *   ⚠ 但报的是**枚数**（N − NHP()，纯函数的面板属性），不是"回退了几次"：Fv 每帧被叫几十次
 *     （颜色 / 高度 / 排序比较器 / 标签 / 色带三端都走它），早先那个累加器 NFALL 会随拖动画布和拉滑块
 *     无上限上涨（用户 10-16 傍晚："缺测回默认桌 人次这个东西会随着拖动画布或调整滑块疯狂上涨"）
 *     ⇒ 一个只量"你动了多少下鼠标"的数不是读数，删。 */
/* §E672 长程桌的 F 必须**现算**，不许回表里烘死的 Flong：那一列 = Hplong/100 + **0.10**·S（实测最大偏差 5e-5），
 *   所以旧写法下这根 T 滑杆在长程档**根本不动 F**（前 400 枚 0/400 变），而默认档 393/400 变 ⇒ 两档不是同一套方法。
 *   现在两档同式：H/100 + T·S，只差 H 读哪一列（Hp ‖ Hplong）。表里的 Flong 仍留着当历史账（图例/明细不再吃它）。 */
/* 11-07 H5 撤场：Fl（长程参照尺）随参照尺一起退 —— 长程由 X*L 列承载 */
/* ===== v1.8.27（用户 10-23：「缺少的值应该**不显示**而不是显示错的」）=====
 *   旧写法在长程档遇到没量过 Hplong 的那几枚时**静默退回默认桌**（拿 Hp/100 + T·S 顶上），
 *   页头只补一句"这些枚退回默认桌，一张图上混两把尺"就算了 ⇒ 用户看到的仍然是一个像长程桌的数。
 *   §E491 对 Hp 空洞的立场本来就是"有空洞就是装错货、不留退路"⇒ 这里按同一条规矩改：
 *   缺长程读数 ⇒ NaN，配合下面的支路：**不画（inWin=false）‖ 名次垫底 ‖ 色带给未测灰 ‖ 文案印"未测"**。
 *   ⚠ 只改长程档；默认档（Hp）仍由 §E491 那道生成侧守卫保证全在册，走不到非有限这一支。
 *   ⚑ 这段注释里不许出现反引号：本文件的注释嵌在模板字符串里，一个反引号就把生成器打断（v1.8.27 第一次生成就挂在这也）。 */
/* 四格加权 excess（§10.6）：缺格按**有格重归一**（缺格不许当 0），一格都没有 = 未测 */
/* 列名键（11-11 主尺转正）：一族 = XP + 格数 + XSUF + 桌形后缀（''=短程 / 'L'=长程）。
 *   计数列跟着**同一族**走：C·R 族自带 m·R；旧 C/P/X 族没有自己的计数列，沿用 n 族（考卷计数，全库在册）。
 *   ⛔ 不许跨族借分母，也不许某族缺列时静默退回另一族 —— 那就是"一张图上混两把尺"。 */
function CK(n, L) { return st.XP + n + st.XSUF + L; }
function XK(n, L) { return st.XSUF ? 'm' + n + st.XSUF + L : 'n' + n + L; }
function X4T(d, L) {
  /* 11-07 长程批并入：四格卷也有桌形维（multi=3血短程 ‖ long=5血长程），列名带 L 后缀 ⇒ Fv 的桌形自由度回来了 */
  var sw = 0, acc = 0;
  for (var i = 0; i < st.NS4.length; i++) { var n = st.NS4[i], x = d[CK(n, L)];
    if (x !== null && x !== undefined && isFinite(x) && d[XK(n, L)]) { acc += st['w' + n] * x; sw += st['w' + n]; } }
  return sw > 0 ? acc / sw : null;
}
function X4(d) { return X4T(d, (st.ftab === 'long') ? 'L' : ''); }
/* Δε / X 族已退役（2026-11-18）：页面不再显示 Δε；定义在 docs/MAP-PIPELINE.md §5。 */
function X4miss(d) { var L = (st.ftab === 'long') ? 'L' : '', m = [];
  for (var i = 0; i < st.NS4.length; i++) { var x = d[CK(st.NS4[i], L)];
    if (!(x !== null && x !== undefined && isFinite(x))) m.push(st.NS4[i] + L); } return m; }
function WSTR() { return '2P:' + Math.round(st.w2 * 100) + ' 3P:' + Math.round(st.w3 * 100) + ' 5P:' + Math.round(st.w5 * 100) + ' 8P:' + Math.round(st.w8 * 100); }
/* 当前桌的四格夺1率串（由 excess 反解 p = X·(1−1/N)+1/N）；缺格 = – */
function H4STR(d, L) { L = (L === undefined) ? ((st.ftab === 'long') ? 'L' : '') : L;
  return st.NS4.map(function (n) { var x = d[CK(n, L)];
    return (x === null || x === undefined || !isFinite(x)) ? '–' : ((x * (1 - 1 / n) + 1 / n) * 100).toFixed(1); }).join('/'); }
function X4F(d, L) { var x = X4T(d, L); return (x === null || !isFinite(x)) ? '未测' : x.toFixed(3); }
function X4D(d) { var a = X4T(d, ''), b = X4T(d, 'L');
  return (a === null || b === null || !isFinite(a) || !isFinite(b)) ? '未测' : ((b - a >= 0 ? '+' : '') + (b - a).toFixed(3)); }
function XFAM() { return st.XP + (st.XSUF ? '·' + st.XSUF : ''); }   /* 族名怎么念：C·R / C / P / X（表里 10 处写的是 C·R，别在页面上印成 CR） */
function FLBL() { return 'F = X̄₄(' + XFAM() + ') + T·S（X̄₄ = 四格加权 excess · 综合 = (A+B)/2：A=${A_SHORT}，B=' +
  (st.XSUF === 'R' ? '${B_SHORT}（${CHAMP_SHORT}）' : '冠军桌固定夹具') +
  (st.ftab === 'long' ? '，长程桌' : '，短程桌') + '）'; }
function Fv(d) {
  /* 11-07 H5 撤场：单一标尺 = 四格卷（X̄₄ 随桌形切列）+ T·S */
  var x = X4(d);
  return (x === null || !isFinite(x)) ? NaN : x + st.T * d.S; }
function fKnown(d) { var v = Fv(d); return v !== null && isFinite(v); }
function Ftxt(d) { return fKnown(d) ? Fv(d).toFixed(3) : '未测'; }
/* ===== 页面口径那一档（颜色 'hp'）：两个桌形**必须同一套取数**（用户 10-20 裁定）=====
 *   默认桌读 coords 的「Hp」，长程桌读 coords 的「Hplong」（烘进页面叫「hpl2」）—— 同一台 eval-5p、同 seed 同档、
 *   只换桌形，两列都是**全库**读数（各 803 枚）。
 * ⚑ 原来默认桌读的是 d.hp（= epsagg.tsv 的 page 列，那张表只有 121 行 ⇒ 86% 落进"未测灰"），
 *   长程桌却读全库列 ⇒ "长程档看着不一样"的真是原因是**一档读小表**，不是长程坏了（10-20 §E669 复核量出来的：
 *   页面里 "hp" 出现 803 次其中 null=692 ‖ "hpl2" null=0 ‖ coords.Hp 全库有值）。
 *   epsagg 那份"**两 seed 配对均值**"仍然只服务 Δε 那条腿（de）—— 它必须同批成对，不能换成 coords 的单批值。 */
/* 11-07 H5 撤场：hpNow（旧页面口径读数）整台退出（体随头一起删） */
/* 当前桌形这一档"有读数"的枚数：图例与页头都读它，**不再拿 NEPS 顶替**（NEPS 管的是 Δε 那条腿的分母）。 */
function NHP() { let n = 0; for (let i = 0; i < N; i++) if (!P[i].archived && batchKeep(P[i]) && X4(P[i]) !== null) n++; return n; }
/* 名次必须跟着尺重算：coords.tsv 的 rank 列是**考卷口径 + 出厂 T** 下算的，沿用就会把"第 N 名"读成旧尺。
 *   §E617 抽成函数：换桌形（st.ftab）之后名次要重排，否则卡片上那句"第 N 名"还是默认桌的。
 *   rkExam 只在**第一次**跑时从表里的 rank 抄走（那是出厂账），之后再跑不许覆盖 —— 否则第二遍抄的是自己算出来的数，
 *   "考卷口径第 N 名"那句话就变成"上一次换尺之后的名次"，历史账就没了。 */
var RKX_DONE = false;
/* v1.8.27：比较子先过一层 rkKey ⇒ 当前桌形**没读数**的那几枚垫到底，而不是让 NaN 把排序变成"维持原序"
 *   （NaN 参与减法返回 NaN，sort 把它当 0 ⇒ 旧写法下这几枚会散落在中间，卡片却写"第 N 名"= 显示错的）。 */
function rkKey(d) { if (d.archived) return -Infinity; var v = Fv(d); return isFinite(v) ? v : -Infinity; }
function recalcRank() { var o = []; for (var i = 0; i < DATA.length; i++) {
    if (DATA[i].archived) { if (!RKX_DONE) DATA[i].rkExam = null; DATA[i].rk = null; continue; }
    if (batchKeep(DATA[i])) o.push(i); else { if (!RKX_DONE) DATA[i].rkExam = DATA[i].rk; DATA[i].rk = null; } }
  o.sort(function (a, b) { return rkKey(DATA[b]) - rkKey(DATA[a]); });
  NVER = o.length;
  for (var k = 0; k < o.length; k++) { if (!RKX_DONE) DATA[o[k]].rkExam = DATA[o[k]].rk; DATA[o[k]].rk = k + 1; } RKX_DONE = true; }
recalcRank();
function fRange() { var a = Infinity, b = -Infinity; for (var i = 0; i < N; i++) { if (P[i].archived) continue; var v = Fv(P[i]); if (v < a) a = v; if (v > b) b = v; } return [a, b]; }
/* §E297：顶/底由用户选。**只翻高度方向，不翻颜色**（颜色恒为"红 = F 高"，与点色同向）：
 *   goodTop=true  ⇒ 高度 = F（能量高的在上，冠军在峰顶）；false ⇒ 高度 = F_max − F（冠军在阱底）。*/
function u01(F, fr) { var rng = (fr[1] - fr[0]) || 1; if (!isFinite(F)) return 0;   /* v1.8.27：没读数不许把 NaN 灌进几何（这批点在长程档本来就不画，这里只兜底） */
  return st.goodTop ? (F - fr[0]) / rng : (fr[1] - F) / rng; }
/* §E330 色带：**两端拉满、正中放中性灰**。旧表是青蓝 (24,150,196) → 紫灰 (131,102,126) → 红 (238,54,56)
 *   的单段线性插值，中段那个"偏紫的脏灰"正是用户点名"堆在灰色偏红、看不清"的底色之一。*/
var LUT = (function () { var o = [],
  S = [[0, [23, 96, 214]], [0.28, [66, 172, 236]], [0.5, [152, 160, 174]], [0.72, [240, 138, 58]], [1, [233, 36, 36]]];
  for (var i = 0; i < 256; i++) { var t = i / 255, k = 0;
    while (k < S.length - 2 && t > S[k + 1][0]) k++;
    var A = S[k], B = S[k + 1], f = (t - A[0]) / (B[0] - A[0]);
    o.push([Math.round(A[1][0] + (B[1][0] - A[1][0]) * f), Math.round(A[1][1] + (B[1][1] - A[1][1]) * f),
      Math.round(A[1][2] + (B[1][2] - A[1][2]) * f)]); }
  return o; })();
function rampRGB(tt) { var i = Math.max(0, Math.min(255, Math.round(tt * 255))); return LUT[i]; }
function ramp(tt) { var c = rampRGB(tt); return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
/* §E338 用户 ③：F 那一档的色标换成**以最强一批均值为分界的发散带**（红 = 不如最强一批 ‖ 正中 = 现役那一档 ‖ 绿 = 比最强一批强）。
 *   原来那条蓝→红带读得出"高/低"，读不出"能不能换掉现役"，而后者才是这张图唯一要回答的问题。
 *   中性灰放在分界上（不是放在全库中位上）⇒ 图例那条刻度线的 50% 处必须画一根针，否则"分界"没人找得到。*/
var LUTF = (function () { var o = [],
  S = [[0, [186, 32, 32]], [0.26, [226, 122, 78]], [0.5, [136, 146, 165]], [0.74, [62, 178, 112]], [1, [16, 190, 100]]];
  for (var i = 0; i < 256; i++) { var t = i / 255, k = 0;
    while (k < S.length - 2 && t > S[k + 1][0]) k++;
    var A = S[k], B = S[k + 1], f = (t - A[0]) / (B[0] - A[0]);
    o.push([Math.round(A[1][0] + (B[1][0] - A[1][0]) * f), Math.round(A[1][1] + (B[1][1] - A[1][1]) * f),
      Math.round(A[1][2] + (B[1][2] - A[1][2]) * f)]); }
  return o; })();
function rampF(tt) { var c = LUTF[Math.max(0, Math.min(255, Math.round(tt * 255)))]; return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
function rampRGBF(tt) { return LUTF[Math.max(0, Math.min(255, Math.round(tt * 255)))]; }
/* §E330 F 的色归一化换成**分位（秩）**，不用 min-max 线性。实测（901 枚 · 出厂 T）：
 *   F 的 min 0.169 ‖ p05 0.366 ‖ **中位 0.589** ‖ p95 0.704 ‖ max 0.795 ⇒ 线性带下中位归一化到 **0.671**，
 *   等于"一多半点全挤在带的红半边并且挤在一起"，而带的蓝半边几乎空着 —— 用户看到的两极失衡是这条归一化
 *   造成的，不是数据造成的。按秩铺色 = 每档塞同样多的点，中位数正好落在带的正中（中性灰）。
 *   ⚠ **只改颜色，不改几何**：u01()/高度/势场仍是线性 min-max —— 阱的深浅是**量的**比较，
 *     把高度也换成秩会把"差 0.02"和"差 0.2"画成同样高，那是另一种骗人。
 *   秩按 st.T 缓存（F = Hp/100 + T·S 跟着 T 变，排序也变）。*/
/* §E347（用户 10-06 上午点名"地图背景这是搞什么鬼"）：**§E338 把底图换成"以现役为界、两侧各自铺满"是一次改坏了的改动，撤回。**
 *   为什么必然难看（实测，不是观感问题）：现役 F 落在**库内第 82 百分位**（901 枚里只有 164 枚在它之上）⇒
 *   ① 中性灰被压成分界那一条**测度为零的线**（图上没有"平"的地方了）；
 *   ② 底图是 IDW **平均**，平均完正好落在"那一侧的中位秩"上 ⇒ 82% 的图一律深红（而红端 alpha 是 0.92，几乎不透明）；
 *   ③ 场只要抖一点就在 0.5 两侧来回翻 ⇒ 用户看到的那种**大块硬边绿斑**；
 *   ④ 右侧那条渐变带画的是 LUT（蓝→灰→红），与图上的绿红**根本对不上** —— 我当时是用一行"这一档不参与着色"糊过去的，那是错的。
 *   ⇒ 底图回到 §E338 之前的读法：「fCol」= 全库分位（秩），色带 = LUT（蓝 = 地板 ‖ 中性灰 = 库内中位 ‖ 红 = 好）。
 *   ⚠️ §E601（10-13 夜班 S4 · 用户：「这个红绿板块实际上变得只有红了，没有任何意义。整个删掉吧」）：
 *     原来这一段末尾写着"这个读法没丢，它降到颜色下拉第 6 档「rel」" —— **那一档已经整档删除**。
 *     现测删除时的形状：分界 iv = 困难席平均水平 = 0.7296，而库内 986 枚里**绿侧只有 45 枚（4.6%）**、
 *     两侧 p90 距 = 绿 0.035 ‖ 红 0.325（**9.3×** 不对称）⇒ 一根 18px 的条上 95% 的点挤在红侧、绿侧几乎不存在。
 *     根因是 §E596 把参照物从"现役"换成"池 hard 带均值"之后，分界落到了库内约第 95 百分位（中位数才 0.593）。
 *     ⇒ 不另换锚（换锚等于改用户 10-12 那条"参照物 = 困难带均值"的裁定），也不留着让人误读；
 *       "谁超过困难席平均水平"这句话由**档位按钮「困难席±10pt」**与明细卡的分位去承载。
 *   ⚠ 只改颜色，不改几何：u01()/高度/势场仍是线性 min-max（把高度也换成秩会把"差 0.02"和"差 0.2"画成一样高）。
 *   ⚠ 分位的分母永远是**全库**（不是当前可见那些）⇒ 缓存键只需要 T，批次不参与（切批次只改"画哪些点"）。*/
var FSRT = { key: '', all: null, up: null, dn: null, win: null, iv: 0, sU: 0.05, sD: 0.05 };
function p90(a) { var n = a.length; if (n < 2) return 0; return a[Math.min(n - 1, Math.round(0.9 * (n - 1)))]; }
function splitSets() { var key = FKEY() + '@' + st.flo.toFixed(3) + ',' + st.fhi.toFixed(3) + '@' + st.batch;
  if (FSRT.key === key) return FSRT;
  var iv = Fv(INC), all = [], up = [], dn = [], win = [], vis = [];
  for (var i = 0; i < N; i++) { if (P[i].archived) continue; var v = Fv(P[i]); all.push(v); if (inWin(P[i])) win.push(v); if (v >= iv) up.push(v - iv); else dn.push(iv - v);
    /* §E379（用户 10-07 第三遍口径）：**色带读的是"当下真画出来的那批点"** —— 批次筛掉的与被窗口切掉的都算"摘出去"，
     *   它们不许参与定标（否则拉一下范围就把一批点钉到纯色，用户看到的"红/蓝占比变多"就是这么来的）。 */
    if (VIS[i] && inWin(P[i])) vis.push(v); }
  all.sort(function (x, y) { return x - y; }); up.sort(function (x, y) { return x - y; }); dn.sort(function (x, y) { return x - y; });
  win.sort(function (x, y) { return x - y; }); vis.sort(function (x, y) { return x - y; });
  FSRT = { key: key, all: all, up: up, dn: dn, win: win, vis: vis, iv: iv,
    /* 下限 0.02：某一侧只剩几枚时 p90 会趋零 ⇒ 整条色带被那一两枚点决定（0.5 一侧全饱和）。 */
    sU: Math.max(0.02, p90(up)), sD: Math.max(0.02, p90(dn)) };
  return FSRT; }
function bnd(a, v, inc) { var lo = 0, hi = a.length;   /* inc=false → 第一个 ≥v；inc=true → 第一个 >v */
  while (lo < hi) { var m = (lo + hi) >> 1; if ((inc ? a[m] <= v : a[m] < v)) lo = m + 1; else hi = m; } return lo; }
function qr(a, v) { var n = a.length; if (n < 2) return 0.5;
  return Math.max(0, Math.min(1, ((bnd(a, v, false) + bnd(a, v, true)) / 2) / (n - 1))); }
/* 底图与「F」档用的：全库分位（= §E338 之前那个读法） */
/* §E349 DS（用户 10-06：「纯按分位映射就看不出绝对差距了；中位尽量放灰，但两边要反映数值差距」）：
 *   原来这里是 qr() = **全库分位（秩）**：每档塞同样多的点 ⇒ 等数值差 ≠ 等色差（差 0.02 与差 0.2 同色）。
 *   改成以**中位**为心的绝对线性带：t = 0.5 + (F − 中位) / (2·span)，span = max(p95−中位, 中位−p05)（下限 0.02）。
 *   ⇒ 中位仍落 t=0.5（中性灰，图例那根针的位置不用动）；两端**按数值差线性铺**。
 *   ⚠ 代价如实说：p05…p95 之外的点会顶到色端（那是真实分布，不是归一化造的）。几何一律不动。 */
/* §E371：窗口拉起来之后，色带的**中位与两端都换成窗口内那一段**（= 用户要的"用满色域渲染中间的点"）。
 *   窗口是全范围时 win ≡ all ⇒ 与改之前逐字同形，不动任何已验收过的读数。
 *   ⚠ 只有"地形"这一档（F / 底图）随窗口重铺；incPct()（现役在**库内**第几百分位）仍按全库算 ——
 *     那句话的主语是"库"，把它悄悄换成"窗口"就是另一件事了。 */
/* §E373 色带 = **一条线性映射**，两端由当前状态决定（用户 10-07 澄清："顶到色带端点的意思是重新做一下映射的
 *   缩放罢了，目标是提高显示点的区分度"）：
 *   全范围态 ⇒ 两端 = 中位 ± span，span = max(p95−中位, 中位−p05) —— 与 §E349 逐字同一条（换写法没换数学：
 *     (F − (med−span)) / (2·span) ≡ 0.5 + (F − med)/(2·span)，所以已验收过的读数一枚都不会变）。
 *   窗口态 ⇒ 两端 = **窗内那一段的最低/最高 F**，线性铺满 ⇒ 区分度拉满，而"等数值差 = 等色差"仍然成立
 *     （这正是 §E349 当初否掉"纯按秩铺色"时要保的那条，窗口没理由破坏它）。
 *   图例那两端的数字与"深浅怎么读"那句话都改读这一份，不许图上是一套、文字是另一套。 */
/* §E379（用户 10-07 第三遍口径，这次把话说明白了）：
 *   「对于任意的范围，**最红的是范围内所有点中 F 最大的，灰色是范围中位数，最蓝的是范围中 F 最小的**，
 *    中间的斜率突变你可以做一个简单的小过渡但不是最重要的。**而不渲染的点直接从图中摘出去，不影响范围内点的渲染。**」
 *   ⇒ 定标名单 = **当下真画出来的那批点**（批次筛掉的 + 窗口切掉的都算摘出去）；
 *     映射 = 两段线性（min→med 铺 [0,0.5] ‖ med→max 铺 [0.5,1]）⇒ 中位回到中性灰、两端必然顶满。
 *   ⚠ 代价照实记：跨中位有一次斜率折（上下两段"等数值差 = 等色差"的比例不同）。用户明说这条不重要，
 *     要平滑也只是"小过渡"，本班没做 —— 做了就要牺牲用户更看重的"中位正好落灰"。
 *   ⚠ 这条**覆盖** §E349 的"全库分位定标"与 §E373 的"窗内两端"，也**反向**推掉了旧判据
 *     「颜色：切批次不许挪分位」—— 那条钉的正是"批次不参与定标"，而现在的口径是批次参与（它就是"摘出去"）。 */
function colBand() { var b = splitSets().vis, n = b.length;
  if (n < 2) return null;
  /* 11-13 二版：中段 p02–p98 仍走**中位灰 + 两侧线性**（保强度差）；p02 以下 / p98 以上
   *   不再硬钳到 0/1，而是把尾巴按**排名**铺进两端各 4% 的窄色域（tail=0.04）。
   *   这样单点离群（GD4-RATION 的 C2R -0.814）仍能看出先后，又不会把 96% 的中段压扁；
   *   0.5% 硬截在实测里只裁 9/934，但尾巴全挤在端点、损失顺序信息 ⇒ 换成尾巴排名。
   *   n<20 时样本太少，退回真实 min/max、tail=0。 */
  var trim = 0.02, tail = 0.04;
  var k = n >= 20 ? Math.floor((n - 1) * trim) : 0;
  var j = n >= 20 ? Math.ceil((n - 1) * (1 - trim)) : n - 1;
  var lo = b[k], hi = b[j];
  return { lo: lo, hi: hi, rawLo: b[0], rawHi: b[n - 1],
    loIdx: k, hiIdx: j + 1, tail: n >= 20 ? tail : 0,
    med: (b[(n - 1) >> 1] + b[n >> 1]) / 2, n: n, mode: winFull() ? 'lib' : 'win' }; }
function fCol(F) { var bd = colBand(); if (!bd) return 0.5;
  if (!isFinite(F)) return 0.5;   /* v1.8.27：没读数不参与色标（色带那一档由 colOf 直接给未测灰，这里只防 NaN 走进 ramp） */
  if (bd.tail > 0 && F < bd.lo) {
    /* 低尾：排名铺到 [0, tail]；最低 = 0，贴近 p02 = tail */
    var b = splitSets().vis;
    var k = bnd(b, F, false);
    return bd.tail * (k / Math.max(1, bd.loIdx));
  }
  if (bd.tail > 0 && F > bd.hi) {
    var b2 = splitSets().vis;
    var k2 = bnd(b2, F, true);
    return (1 - bd.tail) + bd.tail * ((k2 - bd.hiIdx) / Math.max(1, bd.n - bd.hiIdx));
  }
  var t = F <= bd.med ? bd.tail + (F - bd.lo) / ((bd.med - bd.lo) || 1e-9) * (0.5 - bd.tail)
    : 0.5 + (F - bd.med) / ((bd.hi - bd.med) || 1e-9) * (0.5 - bd.tail);
  return Math.max(0, Math.min(1, t)); }
// §E601：这里原来是「rel」档用的 fColRel()（绿=比最强一批强 ‖ 红=不如）。**整档已删** ——
//   分界被 §E596 挪到池 hard 带均值之后它落在库内约第 95 百分位，95% 的点落进红侧、绿侧只剩 4.6%（45/986），
//   一根发散色带退化成了单色。删除理由与现测数字记在上面 §E347 那段注释里，页内自检留一条负向腿钉它不许回来。
function fMed() { var a = splitSets().all; return a.length ? a[Math.floor(a.length / 2)] : 0; }
/* 现役在库内的百分位（= 底图色带上那根针的位置；也是"为什么不能拿现役当中性灰"的那个证据） */
function incPct() { var s = splitSets(); return s.all.length ? 100 * s.dn.length / s.all.length : 0; }
/* §E304 两套分组并存：'fam' = **训练方法/目标家族**（默认），'seed' = RNG 种子（旧口径，留着当对照）。
 * §E557（用户 10-09：「各个家族的颜色已经非常多了，以至于很容易搞混掉。要做成有区分度、且临近颜色对应临近家族」）：
 *   原来这两件事**都是反的** ——
 *   ① 色相按黄金角铺（137.508°/家）⇒ 相邻序号被推到色环两端，"挨着的家族"在颜色上毫不相邻，
 *      它优化的是"任意两家不撞色"，代价正是用户要的"临近对应"没有了；
 *   ② 序号本身按**枚数**排 ⇒ 家族号相邻的两家，颜色可以完全无关。
 *   现在：色相 = 360 × 排名 / 家族数 **顺序**走一圈（图例那排也跟着家族号 ⇒ 读起来是一条渐变），
 *   代价是 n=30 时相邻色相差只有 12°，肉眼分不开 ⇒ 补**第二条轴**：明度按 3 档循环、饱和按 2 档循环（合周期 6）
 *   ⇒ 相邻两家同时差"色相 + 明度 + 饱和"，而隔 6 家的那两家虽然 s/l 相同，色相已经差开 72°。
 *   ⚠ 这条改动只动**分类色**（fam / seed 两档）；F / Hp / Δε / sc 那几档是连续 LUT，不归它管。 */
function hueAt(i, n) {
  var nn = Math.max(1, n || 1);
  /* ⚠ 色相**不许铺满一整圈**（10-12 02:2x 实测：n=31 时铺满一圈 ⇒ 头尾两家在色环上又贴回一起，
   *   差 12°，而这两家恰好 s/l 都相同 ⇒ 页内那条「家族配色」自检一直红着）。
   *   现在铺到 316° 为止：缝 = 360−316 = 44° ≥40 ⇒ 头尾分得开；同 (s,l) 的两家下标差 6 的倍数，
   *   6 × (316/(n−1)) ≥ 40 解到 n ≤ 48 —— 家族数超过 48 时这条几何上就不可能再满足，
   *   那时该改的是"家族不该只用一维颜色编码"，而不是把 40° 调小。 */
  /* 11-09（用户：家族颜色会随新增家族整体重排 ⇒ 记不住）：分母从「当前家族数」改成固定槽数，
   *   已有家族的颜色从此不再因新增家族而变；11-17 升到 30 槽（6 的倍数，容 ≤30 家且同 s/l 相差 6 位 = 65° ≥ 40°）。 */
  var FAM_SLOTS = 30;
  var h = Math.round(316 * (i % FAM_SLOTS) / (FAM_SLOTS - 1));
  var s = (i % 2) ? 60 : 88;
  var l = [50, 74, 62][i % 3];
  return 'hsl(' + h + ',' + s + '%,' + l + '%)'; }
function gk(d) { return String(d.famTop ? 0 : (d.fam || '?')); }
var GRP = { keys: [], cnt: {}, col: {} };
function buildGroups() { var cnt = {}, keys = [];
  for (var i = 0; i < N; i++) { var k = gk(P[i]); if (!(k in cnt)) { cnt[k] = 0; keys.push(k); } cnt[k]++; }
  /* §E557：排序键从"枚数"换成**家族号**（颜色与图例都跟着它走 ⇒ "临近颜色 = 临近家族"这句真的成立）。
   *   非数字的键（缺家族号的老行）排到最后，不参与渐变。 */
  keys.sort(function (x, y) { var nx = +x, ny = +y;
    var badx = isFinite(nx) ? 0 : 1, bady = isFinite(ny) ? 0 : 1;
    return badx - bady || (badx ? String(x).localeCompare(String(y)) : nx - ny); });
  var col = {}; for (var j = 0; j < keys.length; j++) col[keys[j]] = hueAt(j, keys.length);
  GRP = { keys: keys, cnt: cnt, col: col }; }
buildGroups();
/* §E557 悬停明细卡的落点（用户：「只出现在右下角，点靠右下的时候会看不见，做成自适应展开」）。
 *   抽成纯函数是为了**能被自证**：页内那条腿直接喂四个角 + 中心给它，判"卡永远整张在视口里"，
 *   而不是靠人去鼠标挪到角落看一眼（那种"验过"下次改回去也没人知道）。
 *   规则：默认落在指针右下；右下放不下就**翻面**（右→左、下→上）；翻面后还溢出就夹进视口。
 *   ⚠ 不裁内容、不缩字号 —— 内容读不全比卡片挡一点更糟。 */
function tipPlace(cx, cy, w, h, vw, vh) {
  vw = vw || window.innerWidth; vh = vh || window.innerHeight;
  var x = cx + 14, y = cy + 10;
  if (x + w + 8 > vw) x = cx - w - 14;
  if (y + h + 8 > vh) y = cy - h - 10;
  if (x < 8) x = 8; if (y < 8) y = 8;
  if (x + w > vw - 4) x = Math.max(8, vw - 4 - w);
  if (y + h > vh - 4) y = Math.max(8, vh - 4 - h);
  return [x, y]; }
function fieldVal(d) {
  var c = st.color;
  if (c === 'fam' || c === 'F') return Fv(d);
  if (c === 'G') return gOf(d);
  if (c === 'de') return deOf(d);
  if (c === 'sc') return scOf(d);
  if (c === 'ske') return skeOf(d);
  if (c === 'arena') return arOf(d);
  if (c === 'arena6') return ar6Of(d);
  return Fv(d);
}
function pctlRange(getter, def, minSpan) {
  var a = P.filter(function (d) { return inWin(d); }).map(getter)
    .filter(function (v) { return v !== null && v !== undefined && isFinite(v); }).sort(function (x, y) { return x - y; });
  if (a.length <= 8) return def;
  var lo = a[Math.floor(a.length * 0.02)], hi = a[Math.floor(a.length * 0.98)];
  if (hi - lo < (minSpan || 1e-6)) { var m = (lo + hi) / 2, h = (minSpan || 0.02) / 2; lo = m - h; hi = m + h; }
  return [lo, hi];
}
var _SCR = { k: '', v: [-0.25, 0.30] }, _SKER = { k: '', v: [3, 12] }, _GR = { k: '', v: [1, 8] }, _ARR = { k: '', v: [-0.35, 0.25] }, _ARR6 = { k: '', v: [-0.6, 1.0] }, _DER = { k: '', v: [-0.1, 0.1] };
function _rk() { return FKEY() + '@' + st.flo.toFixed(3) + ',' + st.fhi.toFixed(3) + '@' + st.batch; }
function SCR() { var k = _rk(); if (_SCR.k !== k) { _SCR.k = k; _SCR.v = pctlRange(scOf, [-0.25, 0.30]); } return _SCR.v; }
function SKER() { var k = _rk(); if (_SKER.k !== k) { _SKER.k = k; _SKER.v = pctlRange(skeOf, [3, 12]); } return _SKER.v; }
function GR() { var k = _rk(); if (_GR.k !== k) { _GR.k = k; _GR.v = pctlRange(gOf, [1, 8]); } return _GR.v; }
function ARR() { var k = _rk(); if (_ARR.k !== k) { _ARR.k = k; _ARR.v = pctlRange(arOf, [-0.35, 0.25]); } return _ARR.v; }
function ARR6() { var k = _rk(); if (_ARR6.k !== k) { _ARR6.k = k; _ARR6.v = pctlRange(ar6Of, [-0.6, 1.0]); } return _ARR6.v; }
function DER() {
  var k = _rk();
  if (_DER.k !== k) {
    _DER.k = k;
    var a = P.filter(function (d) { return inWin(d); }).map(function (d) { return deOf(d); })
      .filter(function (v) { return v !== null && v !== undefined && isFinite(v); })
      .map(function (v) { return Math.abs(v); }).sort(function (x, y) { return x - y; });
    var mx = a.length > 8 ? a[Math.floor(a.length * 0.98)] : (a.length ? a[a.length - 1] : 0.1);
    mx = Math.max(0.02, mx || 0.1);
    _DER.v = [-mx, mx];
  }
  return _DER.v;
}
function mix(c1, c2, t) {   /* 十六进制线性插值，t∈[0,1] */
  var p = function (c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; };
  var A = p(c1), B = p(c2);
  return 'rgb(' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * t); }).join(',') + ')'; }
function fieldSpec() {
  var c = st.color;
  if (c === 'G') return { id: c, kind: 'scalar', r: GR() };
  if (c === 'de') return { id: c, kind: 'scalar', r: DER(), sym: true };
  if (c === 'sc') return { id: c, kind: 'scalar', r: SCR() };
  if (c === 'ske') return { id: c, kind: 'scalar', r: SKER() };
  if (c === 'arena') return { id: c, kind: 'scalar', r: ARR() };
  if (c === 'arena6') return { id: c, kind: 'scalar', r: ARR6() };
  return { id: c, kind: 'F', bnd: colBand() };
}
function fieldT(v, sp) {
  if (sp.kind === 'F') return fCol(v);
  return Math.max(0, Math.min(1, (v - sp.r[0]) / ((sp.r[1] - sp.r[0]) || 1)));
}
function fieldRGB(t, sp) {
  return rampRGB(t);
}
function colOf(d, fr) {
  if (st.color === 'fam') return GRP.col[gk(d)] || '#9aa8bd';
  var v = fieldVal(d);
  if (v === null || v === undefined || !isFinite(v)) return '#5a6478';
  return ramp(fieldT(v, fieldSpec()));
}
function unmeasuredGray(d) {
  if (st.color === 'fam' || st.color === 'F') return false;
  var v = fieldVal(d);
  return v === null || v === undefined || !isFinite(v);
}
function mapPlainCol(d) {
  if (unmeasuredGray(d) || (st.color === 'F' && !fKnown(d))) return '#5a6478';
  return lum(st.bg) > 0.45 ? '#334155' : '#8fa0b8';
}
function colorTitle() {
  var h = st.ftab === 'long' ? '长程' : '短程';
  if (st.color === 'F') return 'F（' + h + '）';
  if (st.color === 'arena') return 'Arena·' + h + '（实测 ' + countValid(arOf) + ' 枚）';
  if (st.color === 'arena6') return 'Arena 6种子·' + h + '（实测 ' + countValid(ar6Of) + ' 枚）';
  if (st.color === 'de') return 'Δε·' + h + '（实测 ' + countValid(deOf) + ' 枚）';
  if (st.color === 'G') return '自对局广度 G(' + h + '·实测 ' + countValid(gOf) + ' 枚)';
  if (st.color === 'sc') return '当选键·' + h + '（实测 ' + countValid(scOf) + ' 枚）';
  if (st.color === 'ske') return '有效技能数·' + h + '（实测 ' + countValid(skeOf) + ' 枚）';
  return '训练方法家族';
}
function alphaOf(d) { var n = 0; for (var kk in st.hi) if (st.hi[kk]) n++;
  /* §E308 进池体检口径下 705/718 枚是"没测过"⇒ 不压暗就找不到那 13 枚（灰压到 0.16，实测过的照旧）*/
  if (unmeasuredGray(d)) return 0.16;
  if (!n) return 1; return st.hi[gk(d)] ? 1 : 0.34; }
  /* §E338 用户 ④「点选中框会全部变暗」：非高亮那批原来压到 0.10 —— 24 个家族里点一家，
   *   其余 742/901 枚直接糊成背景噪点，图例点下去之后整张图读不动。压到 0.34 既留住"谁被选中"的对比，
   *   又保住上下文（这张图的价值恰恰在"被选中的那家相对别人在哪"）。*/
/* 家族短标：只取"改了什么"那一段并截断（长说明留给悬停），否则一个按钮吃掉整条图例栏。*/
/* §E463 图上那 16 枚旧槽位冠军的 id 是 SLOT-<8位权重哈希>，用户 10-08：「太长了也让人看不明白，你把标签改成对应版本号」
 *   ⇒ 有版本号（sv，从引入它的那条提交标题认回，见构建侧 verOf）就标版本号，没有仍回落到 id —— 不许编一个。
 *   悬停与选中卡上仍然给全 id + 哈希，身份这件事不能因为好读就丢掉。*/
/* 短显示名：**只改图上标签，不改 id / 表键 / 父边 / 池**。
 *   MSB 的尾部 S<seed> 是 RNG seed，不是身份；图上一长串数字会盖住点。
 *   MSB6-R2 有两粒同缩写，显式加 a/b；新点未登记时退回“去掉尾部 S数字”。 */
const SHORTNAME = {
  'MSB11-R2S306293884': 'MSB11-R2', 'MSB10-R1S1149480262': 'MSB10-R1',
  'MSB8-charge-R1S1861674281': 'MSB8-charge', 'MSB8-bagua-R1S88974978': 'MSB8-bagua',
  'MSB6-R2S501866988': 'MSB6-R2a', 'MSB6-R2S297540638': 'MSB6-R2b',
  'MSB9-R2S443656264': 'MSB9-R2', 'MSB12-beadplan-R1S666728707': 'MSB12-beadplan',
  'MSB12-seqboom-R1S1308870894': 'MSB12-seqboom', 'MSB2-R1S1494663071': 'MSB2-R1',
  'MSB13-R1S791820660': 'MSB13', 'MSB14-railgun-R1S175656469': 'MSB14-railgun',
  'MSB11-R1S130778313': 'MSB11-R1', 'MSB6-R1S1628871127': 'MSB6-R1',
  'MSB2-R2S103437527': 'MSB2-R2',
  'MSB15R-HITMIX': 'HITMIX', 'MSB15-SOUPB': 'SOUPB',
  'MSB15-LASER-R3': 'LASER-R3', 'MSB15R-GD4RAT': 'GD4RAT'
};
function shortOf(id) { const s = String(id || ''); return SHORTNAME[s] || (s.indexOf('MSB') === 0 ? s.replace(/-?S[0-9]{6,}$/, '') : s); }
function labOf(d) { return (d && d.sv && String(d.id).indexOf('SLOT-') === 0) ? d.sv : (d ? shortOf(d.id) : ''); }
function famLab(d) { return FAMLAB[d.fam] || ''; }
/* E397 DS（用户 10-08：一大堆调整数字被截掉在这里也看不清楚，尤其家族 5 / 22 这种超长标签）：
 *   上游那条 recipe 是**一长串「名 a→b」**，其中大多数是「-→v」（从默认打开）或「v→-」（关掉回默认）。
 *   按方向归类成**总结式**：开/关**只留名字**（超过 5 个就只列前 4 个 + 项数），真正改了数值的才带 before→after。
 *   例：家族 5 ⇒「开 7 项（珠价 divW/囤珠奖励/囤珠惩罚/输出权重…）· 对手池 15→12」。 */
function famSummary(s) {
  /* E397b DS：**不用正则**（生成器内联时会把反斜杠吃掉：\s ⇒ s、\d ⇒ d ⇒ 正则静默失效）。
   *   纯字符串运算分类：按「 · 」切段，每段再按箭头 → 切成「名 / 左值 / 右值」。
   *   左值是 '-' ⇒ 从默认打开（开）；右值是 '-' ⇒ 关掉回默认（关）；两边都是数才带 before→after。 */
  var items = String(s || '').split(' ‖ ')[0].split(' · ').filter(function (x) { return x.trim(); });
  var on = [], off = [], num = [], i, ARROW = String.fromCharCode(8594);
  function isNum(v) { if (!v || v === '-') return false; for (var q = 0; q < v.length; q++) {
    var ch = v.charCodeAt(q); if (!((ch >= 48 && ch <= 57) || ch === 46)) return false; } return true; }
  for (i = 0; i < items.length; i++) {
    var it = items[i].trim(), k = it.lastIndexOf(ARROW);
    if (k < 0) { num.push(it); continue; }
    var lhs = it.slice(0, k), rhs = it.slice(k + 1).trim();
    var sp = lhs.lastIndexOf(' ');
    var nm = (sp > 0 ? lhs.slice(0, sp) : lhs).trim(), a = (sp > 0 ? lhs.slice(sp + 1) : '').trim();
    if (a === '-') on.push(nm);
    else if (rhs === '-') off.push(nm);
    else if (isNum(a) && isNum(rhs)) num.push(nm + ' ' + a + ARROW + rhs);
    else num.push(it);
  }
  function grp(t, arr) { if (!arr.length) return '';
    return t + (arr.length > 5 ? (' ' + arr.length + ' 项（' + arr.slice(0, 4).join('/') + '…）') : ('：' + arr.join('/'))); }
  var out = [];
  if (on.length) out.push(grp('开', on));
  if (off.length) out.push(grp('关', off));
  if (num.length) out.push(num.join(' · '));
  return out.join(' · ') || items.join(' · ');
}
/* 10-21：左栏宽度自适应（用户合并家族后 29→10 家，固定 392px 会留死空、页内自检「栏宽 ≤ 最宽标签+60」会红）。
 *   用与自检完全同一把尺（famSummary + 9px system-ui）量一遍，取 max+60，夹在 [220,520]。 */
function fitTpad() {
  var keys = (typeof LASTFAMS !== 'undefined' && LASTFAMS && LASTFAMS.length) ? LASTFAMS : Object.keys(FAMLAB);
  try {
    var c = document.createElement('canvas').getContext('2d');
    c.font = (9 * devicePixelRatio) + 'px system-ui,sans-serif';
    var mx = 0;
    for (var i = 0; i < keys.length; i++) {
      var fu = famSummary(famLab({ fam: keys[i] })) || ('家族 ' + keys[i]);
      var w = c.measureText('家族 ' + keys[i] + ' · ' + fu).width / devicePixelRatio;
      if (w > mx) mx = w;
    }
    if (!mx) mx = 260;
    TPAD.l = Math.max(220, Math.min(520, Math.floor(mx + 60))) * devicePixelRatio;
  } catch (e) { }
}
/* E396 DS：把家族名按「 · 」装箱成最多 max 行（超出的部分不进图，完整串在悬停提示里）。 */
function wrapLabel(t, s, maxW, max) {
  /* §E826（用户 10-27「家族13的排版也出问题了」）：改成**按字符** greedy —— 原来只按 ' · ' 分段，
   *   单个 part 比列宽时整段落到下一行（家族 13 的尾巴就是一大段）⇒ 第二行冲出左栏/压到日期刻度。
   *   现在：逐字符填行（行数上限 max），最后一行放不下的用 '…' 收尾 —— 版式只保证"不出栏"；
   *   完整串仍在悬停提示里（E396 原话）。 */
  var clip = function (x) {
    if (t.measureText(x).width <= maxW) return x;
    var lo = 0, hi = x.length;
    while (lo < hi) { var m = (lo + hi + 1) >> 1; if (t.measureText(x.slice(0, m) + '…').width <= maxW) lo = m; else hi = m - 1; }
    return x.slice(0, lo) + '…';
  };
  var str = String(s), lines = [], i = 0;
  while (i < str.length && lines.length < max) {
    var lo = 0, hi = str.length - i;
    while (lo < hi) { var m = (lo + hi + 1) >> 1; if (t.measureText(str.slice(i, i + m)).width <= maxW) lo = m; else hi = m - 1; }
    if (lo <= 0) lo = 1;
    lines.push(str.slice(i, i + lo)); i += lo;
  }
  if (i < str.length) lines[lines.length - 1] = clip(lines[lines.length - 1] + str.slice(i));
  return lines;
}
function famShort(d, n) { var s = String(famLab(d)).split(' ‖ ')[0] || ('家族 ' + d.fam);
  return s.length > (n || 26) ? s.slice(0, n || 26) + '…' : s; }
/* ---- §E571 特性剖面（明细卡的主体，替代"以总分为头"的旧写法）----
 *   一维一行：读数 + 库内分位 P + 10 格条；两列并排 ⇒ 一眼读出这枚包的形状。
 *   P 的定义写在剖面那一行的行头（图例里不重复）。缺测那一维**不进分位样本**，条上如实写「未测」
 *   （§E491 那一族：不许把缺测读成 0）。分位数组按维惰性烘一次并缓存：DATA 全程不变 ⇒ 悬停帧只做二分。*/
var PC = {};
function pcol(key) { var a = PC[key]; if (!a) { a = [];
  for (var i = 0; i < DATA.length; i++) { if (DATA[i].archived) continue; var v = DATA[i][key]; if (typeof v === 'number' && isFinite(v)) a.push(v); }
  a.sort(function (x, y) { return x - y; }); PC[key] = a; } return a; }
function pctl(key, v) { var a = pcol(key); if (!a.length || typeof v !== 'number' || !isFinite(v)) return null;
  var lo = 0, hi = a.length; while (lo < hi) { var m = (lo + hi) >> 1; if (a[m] <= v) lo = m + 1; else hi = m; } return lo * 100 / a.length; }
function dwc(s) { var w = 0; for (var i = 0; i < s.length; i++) { w += s.charCodeAt(i) >= 0x3000 ? 2 : 1; } return w; }
function padc(s, n) { s = String(s); var k = n - dwc(s); while (k-- > 0) s += ' '; return s; }
function pbar(p) { var k = Math.round(p / 10), s = ''; for (var i = 0; i < 10; i++) s += i < k ? '#' : '.'; return s; }
function pfmt(kind, v) {
  if (typeof v !== 'number' || !isFinite(v)) return '未测';
  if (kind === '%') return v.toFixed(1) + '%';
  if (kind === 'sgn') return (v >= 0 ? '+' : '') + v.toFixed(1);
  if (kind === 'pt') return v.toFixed(0) + 'pt';
  if (kind === 'p0') return (v * 100).toFixed(0) + '%';
  if (kind === 'f2') return v.toFixed(2);
  if (kind === 'f0') return v.toFixed(0);
  return v.toFixed(1);
}
/* 剖面那张表：卡片与页内自检读**同一份**（维名在两处各列一遍，早晚漂移 —— 白名单同族病） */
var PROF = [['Ge', '广度', 'f2'], ['gl', '长程广度', 'f2'], ['mxsc', '当选键', 'f2'], ['ske', '跨环境技能', 'f0'], ['seat', '座位极差', 'pt'],
  ['dmg', '伤害/局', 'f1'], ['heavy', '重击/局', 'f1'], ['holo', '护盾/局', 'f1'], ['rounds', '回合', 'f1'],
  ['chg', '蓄能/局', 'f1'], ['waste', '珠浪费', 'p0'], ['stance', '摆架势', 'p0'], ['arR', 'Arena分', 'f3'], ['arS', 'A轴脚本成绩', 'f3']];
function prow(key, lab, v, txt) { var p = pctl(key, v);
  return padc(lab, 10) + padc(txt, 7) + ' ' + (p === null ? '               ' : padc('P' + Math.round(p), 5) + pbar(p)); }
function prof(d) {
  var s = '';
  for (var i = 0; i < PROF.length; i += 2) {
    var A = PROF[i], B = PROF[i + 1];
    s += '\\n' + prow(A[0], A[1], d[A[0]], pfmt(A[2], d[A[0]])) + '│ ' +
      prow(B[0], B[1], d[B[0]], pfmt(B[2], d[B[0]]));
  }
  return s;
}
function tip(d) {
  /* §E570（用户 10-10 20:2x：「这个标签展开之后内容也太多了，这里只要写纯信息就可以了，注释什么的不要写在里面」）
  *   §E571（用户 10-10 21:1x：「我们的考卷目标是分析冠军的特性而不是单纯拿几个数字比」）
  *   ⇒ 卡片 = **身份 + 特性剖面**。总分那一行（F 与"高于地板"）与所有解释性旁注都拿掉了：
  *     F 是图上那根轴，名次行已经带着它；剖面才是这张卡要回答的问题。 */
  return d.id + (d.archived ? ' 【已丢失权重的旧数据参考】' : '') + (d.lin ? ' 【' + d.lin + '】' : (!d.pt && d.ph ? ' 【曾入冠军池】' : '')) + (d.kin ? ' 〔' + d.kin + '〕' : '') +
    (d.dn > 1 ? '\\n同权重 ×' + d.dn + '：' + d.dups : '') +
    '\\n家族 ' + d.fam +
    '\\nRNG seed 后缀=' + d.seed + ' ‖ META.seed=' + (d.ms || '—') + ' ‖ 训出 ' + (d.ts || '—') +
    /* §E607（用户 10-15 00:3x：「把图上无父节点和父节点不可考分别标注出来」）：
     *   原来这三种情况都印同一句「（父指针未落档）」⇒ 冷启动的臂、解不出来的实录、SLOT 合成锚点，读起来都像"数据漏了"。
     *   现在按 lineage.mjs 新记的 parentSrc 分开说（表里没有这三种值的旧表 ⇒ 退回原来那句，不瞎猜）。 */
    '\\n热启动父 ' + (d.par || '—') + (d.pof ? ' = ' + d.pof
      : (d.psrc === 'cold' ? '（冷启动）'
        : (d.psrc === 'synthetic' ? '（合成锚点）'
          : (d.psrc === 'unresolved' ? '（不可考）' : '')))) +
    '\\n短程四格 ' + H4STR(d, '') + ' ‖ 长程四格 ' + H4STR(d, 'L') + ' ‖ 长−短 ' + X4D(d) +
    '\\nΔε(短) ' + (d.De == null ? '未测' : d.De.toFixed(3)) + ' ‖ Δε(长) ' + (d.DeL == null ? '未测' : d.DeL.toFixed(3)) +
    '\\n环/过线：短程 ' + RYESNO(d.oks) + (d.oks === 0 && d.fshorts ? '：' + failItems(d.fshorts) : '') + ' ‖ 长程 ' + RYESNO(d.okl) + (d.okl === 0 && d.flongs ? '：' + failItems(d.flongs) : '') +
    (d.pof2 ? '\\n融合的另一粒父 ' + d.pof2 + (d.pof3 ? ' ‖ 第三粒父 ' + d.pof3 : '') : '') +
    (d.teacher ? '\\n蒸馏教师 ' + d.teacher : '') +
    (backOf(d) ? '\\n⛔ 父边时间倒挂：父 ' + d.pof + ' 的 ts=' + backOf(d) + ' 晚于本枚 ' + d.ts : '') +
    '\\n名次 ' + (d.rk != null ? (d.rk + '/' + NVER) : '不计入排名') +
    (d.pv === null || d.pv === undefined ? '' : '\\npromote --dry：' + (d.pv === 1 ? '✅ ' + (d.pvText || 'pass') : '⛔ ' + (d.pb || d.pvText))) +
    /* §E590 池层：只印读数，口径那句话（"两批同号 ≥20pt"）留给图例，卡片不写旁注（用户 10-10 的排版裁定）。 */
    (d.pt ? '\\n冠军池 · ' + d.pt + ' 档' + (d.pi ? '（点名）' : '') +
      ' ‖ 人席否决 ' + (d.psk === null || d.psk < 0 ? '没量过' : d.psk + ' 格') +
      ' ‖ 体检 ' + (d.ppv || '未记') : '') +
    /* §E600-A：'对现役配对决斗 A−B' 那一行从明细撤掉 —— 它的主语是"某一枚参照包"（'duel-run.mjs' 的默认参照
     *   至今是已退役的 Ldemo），而 'METHODOLOGY.md' 110 条量过 A−B 不传递。'da/db/dm/ds' 四列留表里当账。 */
    (d.arR6 === null || d.arR6 === undefined ? '' : '\\nArena 6种子 ' + (d.arR6 >= 0 ? '+' : '') + (d.arR6 * 100).toFixed(1) + '±' + (d.arSD6 * 100).toFixed(1) + 'pt（中位 ' + (d.arMed6 >= 0 ? '+' : '') + (d.arMed6 * 100).toFixed(1) + '）‖ 短 ' + (d.arS6 == null ? '—' : ((d.arS6 >= 0 ? '+' : '') + (d.arS6 * 100).toFixed(1) + '±' + (d.arSSD6 * 100).toFixed(1))) + ' · 长 ' + (d.arL6 == null ? '—' : ((d.arL6 >= 0 ? '+' : '') + (d.arL6 * 100).toFixed(1) + '±' + (d.arLSD6 * 100).toFixed(1)))) +
    '\\n──── 特性剖面 ────' + prof(d);
}
/* §E574 两件事都必须在这条函数里成立（用户报"缩小范围的瞬间整张黑一下"，实测在他机器上一次拖拽触发了 9 次 fit0）：
 *   ① **幂等**：给 canvas 的 width/height 赋值 = 清空画布，哪怕赋的是同一个值。原来这里无条件赋值
 *      ⇒ 布局只要抖 1 物理像素（RO → refit → fit0）就清空一次。
 *   ② 尺寸按**四舍五入**取（原来是截断）：截断会让 cv.width 与 CSS 盒 × dpr 恒差 ~1px，
 *      正好落在 refit 那道 1.5px 守卫的边界上 ⇒ 抖一下就翻过去。四舍五入后差 ≤ 0.5px，稳。 */
function fit0() { var r = cv.getBoundingClientRect();
  var w = Math.max(1, Math.round(r.width * devicePixelRatio)), h = Math.max(1, Math.round(r.height * devicePixelRatio));
  if (cv.width === w && cv.height === h) return false;
  cv.width = w; cv.height = h; return true; }
function pct(a, q) { var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.max(0, Math.min(b.length - 1, Math.floor(q * b.length)))]; }

/* ---- 势场：邻域缓存（每套"坐标轴 × 屏幕比例尺"一次）+ 位图（每次换 T 只重算加权和） ----
 *   §E296：距离一律按**屏幕度量**算（dx·bx, dy·byy）。数据空间的圆上屏是 ~4:1 的扁椭圆
 *   （bx≈295 px/单位 vs byy≈74），而且扁的那根轴上淡出半径只盖 ~8px、点距 ~37px ⇒ 中间大片空位。
 *   按屏幕度量 ⇒ 势晕是正圆且互相搭接。比例尺取**不含缩放**的基础值（缩放对两轴均匀，
 *   位图随仿射一起放大即可，不必重烘）；窗口尺寸变了才重建（resize 时清 NBK）。*/
var NBK = {}, FL = null;
var CHROMEVEC = 1;
/* E401 DS（B 界面修法）：阈值标签把**底率**一起写出来 —— 用户不该自己猜这条线该定在哪。 */
var BASEP = -1;
/* §E677（用户 2026-10-21：「底率不是壳阈值」）：这句标签原来把**过线率**印在两种场的旁边 ——
 *   过线场还说得通（等值面的参照就是全库过线率），势场档就成了两个不相干的量并排：
 *   那条线是"归一化势 ≥ 50%"，而全库过线率是"多少枚过了闸"，谁也不是谁的阈值。
 *   ⇒ 参照量**按场各给各的**，并且都取壳自己用的那个数（同一份算法，不另起第二把尺）：
 *     'ok'  ⇒ 参照 = 全库过线率（= isoBuild 的 base，也是「壳内纯度要赢过的那条线」）
 *     'pot' ⇒ 参照 = 全库平均势（= isoBuild 的 p0 在势场上的值）
 *   「底率」这个词只留给"壳要赢过的线"那一处（判据与图例里），不再当滑杆的注脚。
 *   ⚠ 线落在参照之下必须自己说：滑杆下限 0.15 比参照低是**故意的**（等值面是水平，不是下限），
 *   但低于参照时圈进来的就是"低于平均的一片"，标签要讲出来，不能让人以为还在挑最好的那坨。 */
var POTK = '', POTREF = -1;
function potRef() { var k = FKEY() + '@' + visSig3();   /* Fv 的全部自由度（尺/T/权重/桌形）与当前可见集 ⇒ 键必须都带上（§E617 同一条规矩）*/
  if (POTK === k) return POTREF; POTK = k;
  var lo = Infinity, hi = -Infinity, i, v;
  for (i = 0; i < N; i++) { if (P[i].archived || !VIS[i]) continue; v = Fv(P[i]); if (isFinite(v)) { if (v < lo) lo = v; if (v > hi) hi = v; } }
  var fr = isFinite(lo) ? [lo, hi] : fRange(), span = (fr[1] - fr[0]) || 1, s = 0, n = 0;
  for (i = 0; i < N; i++) { if (P[i].archived || !VIS[i]) continue; v = (Fv(P[i]) - fr[0]) / span; if (isFinite(v)) { s += v; n++; } }
  POTREF = n ? s / n : 0.5; return POTREF; }
function THRLBL(v) { ringTally(); var t = (v === undefined || !isFinite(v)) ? st.isoT : v, pc = Math.round(t * 100);
  if (st.isoField === 'pot') { var pr = potRef() * 100;
    return pc + '%（等值面 · 均势' + pr.toFixed(1) + '%' + (pc < pr ? ' ⚠' : '') + '）'; }
  var br = BASEP * 100;
  return pc + '%（等值面 · ' + RSUBNAME() + br.toFixed(1) + '%' + (pc < br ? ' ⚠' : '') + '）'; }
/* §E608 带宽旋钮的标签要说**生效值**而不是滑块的刻度：c 同时缩核宽、退 M0、退密度门，完整拆解放在滑杆 title 悬浮提示里。 */
function BWLBL(c) { c = (c === undefined || !isFinite(c)) ? st.isoBW : c;
  return c.toFixed(2) + (c >= 0.995 ? '（满带宽）'
    : '（核' + (c).toFixed(2) + 'σ · M0 ' + (DM0 * c).toFixed(2) + '）'); }
var FRMS = 0, FRMA = [];
var PERFON = 0;
var GLPROBE = 0;
var GLFAILS = 0;
var FRN = 0;
var ISOBUILDS = 0;
var SIGMS = 0, BUILDMS = 0;
var GEOBUILD = 0, GLRESIZE = 0;
/* E428 DS：GL 的填充/线框 alpha。2D 路是**逐面填、重叠处 alpha 累积**（偏亮），GL 是**并集填一次**（偏淡）
 *   ⇒ 这里把 alpha 提上来折中；两个值都可用深链微调：#gfa=0.30 #gla=0.62。 */
var GFA = 0.40, GLA = 0.75;   /* E428 定稿（用户 10-08：「#gfa=0.40&gla=0.75 够了」）*/
var MISSWHY = '';   /* E423：上一次重建的原因（sig/thr/gn/field/noISO）*/   /* E422：isoEnsure 里两件事分开计时 */
var ISOMS = 0, GLBUILD = 0, GLDRAW = 0, GLBLIT = 0;   /* E420：把 1.2s/帧拆开定位 */
var GLERR = '';   /* E418：GL 分支抛出的异常文本（揪出静默中断）*/   /* E418：帧序（判"只画了哪一帧"）*/
var GLPATH = 0;     /* E413: 0=not-yet 1=GL-used 2=GL-unavailable */
var GLDREW = 0;     /* E413：走 GL 路的帧数 */
var GLSIG = '';     /* E405：GL 几何缓存键（相机/网格/画布任一变化才重算重传）*/
var GLISO = 1;      /* E428 DS（用户 10-08 裁定）：**GL 转默认** —— 阈值不变时旋转/平移，2D 路每帧要重画
                     *   1.2 万个四边形（卡），GL 路只重发命令（顺滑）⇒ GL 该是默认。#gl=0 可切回 2D 逐面。
                     *   起不来时 §E417b 会自动回落 2D 并留痕（GLPATH=2 / data-path=glfail）。 */
var BATCHISO = 0;   /* E403：壳合并成一个 path 画（1）还是逐面画（0）。**默认 0 —— 实测合并更慢**：
 *   96 格 4868 面：合并 102.78 ms/帧 vs 逐面 23.54 ms/帧（52 格：25.12 vs 18.06）。
 *   原因：Path2D 里 4868 个子路径 ⇒ fill 要算并集/绕数、stroke 要整条 tessellate ⇒ 远贵于逐个小面。
 *   留这个开关是为了**别再有人试第二遍**（要试先看这两个数）。#batch=1 可复现。 */   /* E402：#perf=1 打开按需仪表 */   /* E402 DS（D-3 前置）：最近一帧的绘制耗时与滑动均值（用来把「卡在哪」量出来，而不是凭感觉）*/
var ATDEN = 0;          /* E400：at() 最近一次的核质量（密度门用）*/
var DGATE = 1, DM0 = 2;  /* E400：密度门开关（1 开 / 0 关）与收缩强度 M0（旧值 5）。#dgate=0&m0=5 可回旧行为做 A/B。 */   /* E395 DS：谱系图底图走矢量直画（1）还是旧位图烘焙（0）。#chrome=bmp 切回旧路。 */
var VK = null;   /* E388 DS: 可见点 k-NN 表缓存（键 = 位图键 + 可见名单签名）*/
function buildNB(key, bx, byy) {
  var ax = key.slice(0, 2), by = key.slice(2, 4);
  var xs = new Float32Array(N), ys = new Float32Array(N), xa = [], ya = [];
  for (var i = 0; i < N; i++) { xa.push(P[i][ax]); ya.push(P[i][by]); }
  /* 两套范围分开：**视野拟合用截尾**（默认视图不被离群点压扁），**势场网格用全体点的 min/max + 3% 边距**
   *   （用户 10-04：「背景图直接扩散到所有点的范围」——截尾框外的离群点脚下是空的，看着割裂）。*/
  var px0 = pct(xa, .005), px1 = pct(xa, .995), py0 = pct(ya, .005), py1 = pct(ya, .995);
  var x0 = Math.min.apply(null, xa), x1 = Math.max.apply(null, xa);
  var y0 = Math.min.apply(null, ya), y1 = Math.max.apply(null, ya);
  /* §E331 网格边距 3% → 10%：位图铺到"最外一圈点的晕**淡尽**"之外，而不是贴着点云切一刀。
   *   平面态看不出问题（晕外就是底色），立体态那块底板是一整块平行四边形 ⇒ 边缘直接割裂（用户截图）。
   *   底色 = 晕尽处的颜色 ⇒ 板的边界在视觉上不存在了。*/
  /* 先留 35% 边距，再按显示像素把短边补到长边：底图计算域与网格都为正方形，
   * 旋转后也不会因为纵向计算域较短而提前露出板边。点坐标与相机比例不变。 */
  var mgx = (x1 - x0) * 0.35, mgy = (y1 - y0) * 0.35; x0 -= mgx; x1 += mgx; y0 -= mgy; y1 += mgy;
  var cx0 = (x0 + x1) / 2, cy0 = (y0 + y1) / 2;
  var side0 = Math.max((x1 - x0) * bx, (y1 - y0) * byy);
  x0 = cx0 - side0 / (2 * bx); x1 = cx0 + side0 / (2 * bx);
  y0 = cy0 - side0 / (2 * byy); y1 = cy0 + side0 / (2 * byy);
  for (i = 0; i < N; i++) { xs[i] = P[i][ax]; ys[i] = P[i][by]; }
  var nn = [], d12 = [];
  for (i = 0; i < N; i++) {
    /* 每枚点顺带维护"最近 12 名"插入表：nn[0] = 最近邻（淡出的老基准，实测只有 ~5px——
     *   家族内部挤成一撮 ⇒ 半径跟着挤成一撮，中间全是空位）；d12 = 第 12 近邻（邻域填满的尺度）。
     *   §E296 实测：nmed=5.1px 而 d12 中位=19.6px ⇒ 淡出半径改按 2.2×d12（≈43px，覆盖率 26%→50%+）、
     *   过线盘半径改按 1.6×d12（≈31px，21 格→321 格）。*/
    var heap = [];
    for (var j = 0; j < N; j++) if (j !== i) {
      var ex = (xs[i] - xs[j]) * bx, ey = (ys[i] - ys[j]) * byy, dd = Math.sqrt(ex * ex + ey * ey);
      if (heap.length < 12) { heap.push(dd); heap.sort(function (a, b) { return a - b; }); }
      else if (dd < heap[11]) { heap[11] = dd; heap.sort(function (a, b) { return a - b; }); }
    }
    nn.push(heap[0] || 1); d12.push(heap[11] || heap[0] || 1);
  }
  var nmed = pct(nn, .5) || 1, d12m = pct(d12, .5) || nmed;
  var dispX = (x1 - x0) * bx, dispY = (y1 - y0) * byy;
  /* 正方形计算域配正方形网格；约 4 显示像素一格，最多 200×200，初始重建不随屏幕尺寸失控。 */
  var gx = Math.max(40, Math.min(200, Math.round(Math.max(dispX, dispY) / 4) || 40)), gy = gx;
  var idx = new Int16Array(gx * gy * KF), dst = new Float64Array(gx * gy * KF);   /* §E573：距离用双精度，与独立暴力同串（Float32 在 1e-15 tie 上会翻 membership） */
  /* E388 DS（用户 10-07 第三件）：地板的值从 **H（考卷口径）** 换成 **Hp（页面口径）**。
 *   原来吃 H 而色带/点/图例读 Fv = Hp/100 + T·S ⇒ 两条尺 ⇒ 一收窄范围场值就跑出可见点的 F 区间 ⇒
 *   被「带外收尾」涂成底色 = 黑洞的一半成因（另 half 是加权没按可见名单过滤，§E381 已修）。
   *   §E672 再往下一层：地板现在**只吃 Fv**（当前桌形 + 当前 T），而这里只剩 SW（"画空"守卫的分母）。
   *   原来同处还存了一对 SH/SS（= 逐格的 Σw·Hp/100 与 Σw·S，配下面那句"(SH + T·SS)/SW"的快路），
   *   但 §E381 之后加权必须按**可见名单**每帧现算 ⇒ 那两张表**只写不读**，而且硬编码 Hp ——
   *   留着就是下一次"第二处取数"的温床（这张缓存**不按桌形作废**，接回去就会静默把长程档画成默认桌的场），已删。 */
var SW = new Float32Array(gx * gy);
  /* §E573（11-11 夜）：LIB 与 visKNN 必须用**同一把距离尺**。原来这里按数据坐标算、visKNN 按格坐标算
   *   （代数同式、浮点不同串）⇒ 新点把某个 1e-15 级 tie 翻到 12 名边界上，快路取 925、独立暴力取 920，
   *   页内自检红。改成两边都先映射到格坐标，再乘同一对 csx/csy ⇒ 逐位同串。 */
  var csx = (x1 - x0) * bx / (gx - 1), csy = (y1 - y0) * byy / (gy - 1);
  var gxs = new Float64Array(N), gys = new Float64Array(N);
  for (var gi0 = 0; gi0 < N; gi0++) {
    gxs[gi0] = (xs[gi0] - x0) / (x1 - x0) * (gx - 1);
    gys[gi0] = (ys[gi0] - y0) / (y1 - y0) * (gy - 1);
  }
  for (var gj = 0; gj < gy; gj++) for (var gi = 0; gi < gx; gi++) {
    var ci = gj * gx + gi, base = ci * KF;
    for (var q = 0; q < KF; q++) { idx[base + q] = -1; dst[base + q] = 1e18; }
    for (var c2 = 0; c2 < N; c2++) {
      var ex2 = (gxs[c2] - gi) * csx, ey2 = (gys[c2] - gj) * csy, ds2 = ex2 * ex2 + ey2 * ey2;
      if (ds2 < dst[base + KF - 1] * dst[base + KF - 1]) {
        var d2 = Math.sqrt(ds2), pos = KF - 1;
        while (pos > 0 && dst[base + pos - 1] > d2) { dst[base + pos] = dst[base + pos - 1]; idx[base + pos] = idx[base + pos - 1]; pos--; }
        dst[base + pos] = d2; idx[base + pos] = c2;
      }
    }
    var wsum = 0;
    for (var u = 0; u < KF; u++) { var pi = idx[base + u]; if (pi < 0) break;
      wsum += 1 / Math.pow(Math.max(dst[base + u], 1e-6), KEXP); }
    SW[ci] = wsum;
  }
  /* 守卫：坐标列名取错时 pct 会**静默**返回 undefined ⇒ 距离全是 NaN ⇒ 一格邻居都没有 ⇒ 整页画空。
   *   这一版 2D 就是这么"什么都没画"的（by 拼成 '2' 而不是 'y2'）。空画布比红字坏得多 ⇒ 必须抛出来。*/
  var nz = 0; for (var zi = 0; zi < gx * gy; zi++) if (SW[zi] > 0) nz++;
  if (!(x1 > x0) || !(y1 > y0) || !(nmed > 0) || nz < gx * gy * 0.9) {
    throw new Error('坐标轴 ' + ax + '/' + by + ' 构建失败（x ' + x0 + '~' + x1 + '，y ' + y0 + '~' + y1 +
      '，有邻格 ' + nz + '/' + (gx * gy) + '）');
  }
  /* §E302 二维**不画"过线范围"**（用户裁定：绿区会把底图盖掉 ⇒ 删）。这里留一段判据说明，免得下一轮又有人来"修半径"：
   *   范围这个表示本身不成立 —— DS 实测过线点到最近未过线点的中位距离只有 6.5px，而 718 枚里 605 枚未过线，
   *   所以"过线点固定半径盘并"任何半径都是二选一的假范围（r=1.2×nmed ⇒ 圈住过线 113 + 未过线 100 = 纯度 53.1%）；
   *   我换的"局部过线率场 + 插值等值线"能把纯度做到 88%，但代价是绿区糊在底图上、且只圈到两成过线枚。
   *   ⇒ 过线只按**逐枚真值**标（drawMap 里的绿环），悬停明细给"栽在哪条腿"。*/
  NBK[key] = { idx: idx, dst: dst, SW: SW, x0: x0, x1: x1, y0: y0, y1: y1,
    px0: px0, px1: px1, py0: py0, py1: py1, nmed: nmed, d12m: d12m, ax: ax, by: by, gx: gx, gy: gy };
}
/* §E672：这里原来第一句是"每格只需 (SH + T·SS)/SW ⇒ 换 T 不碰邻域" —— 那是 §E381 之前的快路，**早已没人走**
 *   （地板必须按**可见名单**每帧现算，见 buildBitmap 里烘的那张 FV9 表），两张表只写不读，删了。
 * 位图**不透明**：每格把势色按覆盖度合成到底色上（远格 = 纯底色）⇒
 *   平面态没有"雾蒙蒙"的半透明晕，立体态没有透明边的割裂/接缝（位图边界之外就是底色）。*/
/* E388 DS：**可见点**的 k-NN 表（每格最近 KF 枚"当下画得出来的点"）。
 *   为什么：§E381 的候选表是**全库** 12 近邻、再按可见名单过滤 ⇒ 若某格那 12 枚全在窗外，
 *   过滤后 wsum = 0 ⇒ 那格留空 = **黑洞**（用户截图：缩到 1/6 时一块块黑斑）。
 *   ⚠ 这不是"两套渲染机制"：两条路算的是**同一个量**（"被画的那批点里最近 KF 枚"的 IDW 加权平均）；
 *     nShown === N 时两条路**逐字节相同**，所以那种情况用已在 buildNB 缓存好的全库表（快），有过滤时才现算。
 *     （对比 §E382b 被否：它两条路的**数学不同**（12 近邻截断 vs 半径内全点）⇒ 切换瞬间观感突变。）
 *   成本 cells × |可见|，且只在**可见名单变化**时重算（T 滑动不触发 ⇒ 那条交互仍跟手）。*/
/* §E573 快路（修"从全范围缩小的那一帧要 169.8~189.1ms"那条病；机制与实测读数见日志 §E573）。
 *   证明只有一条：**若某格"全库 12 近邻"此刻全都画得出来，那这 12 名也就是"窗内 12 近邻"**
 *     —— 可见集 ⊆ 全库 ⇒ 任何别的可见点在全库序里也排在它们之后 ⇒ 挤不进前 12。
 *   于是绝大多数格只要 12 次可见判断 + 12 次距离重算；只有"少了人"的边界格走原来那条暴力循环
 *   （那条循环**一个字没改** ⇒ 快路的证明成立时两张表逐位相同，不成立时页内那条抽格对比会红）。
 *   ⚠ 距离必须用**本函数自己的表达式**重算，不许抄 nb.dst：buildNB 那份写的是 (x−X)·bx、这里是 (格坐标差)·cs，
 *     代数相同但浮点不同串 ⇒ 抄过来就是"看着一样、判据红"的那类病（§E314 只错一行的同族）。
 *   ⚠ 插入按 (距离, 点号) 字典序留最小的 12 个：暴力那版"严格大于才挪位 + 扫描序就是点号升序"的终态
 *     正是这个序，所以快路不必管 nb.idx 里那 12 名是按什么顺序给的。
 *   ⚠ 诚实记下这条证明唯一的缝：两份距离是不同浮点串 ⇒ 只有当两枚点到该格的距离差在 1e-15 量级、
 *     又正好卡在 12 名边界上才可能翻membership。那种翻在视觉与数值上都读不出来，但**它不是零**，
 *     所以才配一条抽格对比的腿，而不是只靠这段论证。*/
function knnLess(dA, iA, dB, iB) { return iB < 0 ? true : (dA < dB || (dA === dB && iA < iB)); }
function knnPut(dst, idx, b0, dd, pi) {
  var last = b0 + KF - 1;
  if (!knnLess(dd, pi, dst[last], idx[last])) return;
  var p0 = KF - 1;
  while (p0 > 0 && knnLess(dd, pi, dst[b0 + p0 - 1], idx[b0 + p0 - 1])) {
    dst[b0 + p0] = dst[b0 + p0 - 1]; idx[b0 + p0] = idx[b0 + p0 - 1]; p0--; }
  dst[b0 + p0] = dd; idx[b0 + p0] = pi;
}
function visKNN(nb, sig, SHOWN) {
  if (VK && VK.sig === sig) return VK;
  var gx = nb.gx, gy = nb.gy, cells = gx * gy;
  var idx = new Int16Array(cells * KF), dst = new Float64Array(cells * KF);
  for (var z = 0; z < cells * KF; z++) { idx[z] = -1; dst[z] = 1e18; }
  /* ⚠ 这里必须是**双精度**：第一版我写成 Float32Array，每格距离就被削到 ~1e-4px ⇒ 与原来的逐位不同，
   *   而近 tied 的两枚点完全可能因此换名次（等价性实测当场抓到：idx 全同、dst 全项不等）。 */
  var vx = new Float64Array(N), vy = new Float64Array(N), vlist = [];
  for (var i = 0; i < N; i++) {
    if (!(VIS[i] && inWin(P[i]))) continue;
    vx[i] = (P[i][nb.ax] - nb.x0) / (nb.x1 - nb.x0) * (gx - 1);
    vy[i] = (P[i][nb.by] - nb.y0) / (nb.y1 - nb.y0) * (gy - 1);
    vlist.push(i);
  }
  var csx = (nb.x1 - nb.x0) * nb.bx / (gx - 1), csy = (nb.y1 - nb.y0) * nb.byy / (gy - 1);
  var LIB = nb.idx, nFast = 0, nSlow = 0;
  for (var c = 0; c < cells; c++) {
    var cgi = c % gx, cgj = (c / gx) | 0, b0 = c * KF, q, allv = true;
    for (q = 0; q < KF; q++) { var pc = LIB[b0 + q]; if (pc < 0 || !SHOWN[pc]) { allv = false; break; } }
    if (allv) {
      nFast++;
      for (q = 0; q < KF; q++) { var pf = LIB[b0 + q];
        var dxf = (vx[pf] - cgi) * csx, dyf = (vy[pf] - cgj) * csy;
        knnPut(dst, idx, b0, Math.sqrt(dxf * dxf + dyf * dyf), pf); }
      continue;
    }
    /* 慢路 = 原来那条暴力循环，一字未改（候选从 vlist 取，值与原来的 vi 逐项相同） */
    nSlow++;
    var w2 = dst[b0 + KF - 1] * dst[b0 + KF - 1];
    for (var v = 0; v < vlist.length; v++) {
      var pi = vlist[v], dx = (vx[pi] - cgi) * csx, dy = (vy[pi] - cgj) * csy, d2 = dx * dx + dy * dy;
      if (d2 >= w2) continue;
      var dd = Math.sqrt(d2), p0 = KF - 1;
      while (p0 > 0 && dst[b0 + p0 - 1] > dd) { dst[b0 + p0] = dst[b0 + p0 - 1]; idx[b0 + p0] = idx[b0 + p0 - 1]; p0--; }
      dst[b0 + p0] = dd; idx[b0 + p0] = pi;
      w2 = dst[b0 + KF - 1] * dst[b0 + KF - 1];
    }
  }
  /* E388 DS：**覆盖度的尺度也必须跟着可见集**。原来 kcov 按全库 d12m 标定 ⇒ 只画 16% 时最近可见点变远、
   *   wsum 掉到 kcov 以下 ⇒ fade → 0 ⇒ 整片场淡成底色（实测：窗口 151/917 时场全没了）。
   *   这里顺手算可见集的 d12 中位，交给 buildBitmap 当新基准。 */
  var dv = []; for (var cc = 0; cc < cells; cc++) { if (idx[cc * KF + KF - 1] >= 0) dv.push(dst[cc * KF + KF - 1]); }
  dv.sort(function (x, y) { return x - y; });
  var d12v = dv.length ? dv[dv.length >> 1] : (nb.d12m || 1);
  VK = { sig: sig, idx: idx, dst: dst, n: vlist.length, d12v: d12v, nFast: nFast, nSlow: nSlow };
  return VK;
}
function buildBitmap(key, visSigNow) {
  var nb = NBK[key];
  var fscale = Math.max(1.5 * nb.d12m, 14);   /* §E331 淡出尺度 2.2× → 1.5× 第12近邻中位（≈29px）：
                                                 单点的"实心"范围缩一档 ⇒ 立体态不再糊成一整块熔岩。
                                                 **中间不会因此裂开** —— 覆盖度是各点核权重相加（见下面 fade），
                                                 邻域只要有两三枚，权重和照样过阈 ⇒ 裂开的正是旧版按"最近点距离"才会有的病。*/
  var EXTW = (nb.bx && nb.byy) ? Math.max((nb.x1 - nb.x0) * nb.bx, (nb.y1 - nb.y0) * nb.byy) : 0;
  /* 11-05 走过的弯路照记：这里加过「fscale ≤ COVCAP×画面宽（0.06）」+ 给 fade 压幂（FADEP=2.2），
   * 想治"稀疏区被洗成一片灰"。三方对照（改动前那版页面 / 关掉两个旋钮的本版 / 默认本版）显示：
   * 云内干净格 4% → 5%、大于 6 格的空洞岛 1 → 3 —— **它自己就是新的病**（把晕与晕之间钳出洞），
   * 而"洗平"的量级差别不在这里。这正是 §E389 早就否掉的那族"用硬截断藏空处"的形状，已撤回。
   * ⚠ 11-05 晚再记一条实测：fscale 在这两张表上分别是 104px（39 枚）/ 26px（870 枚），
   *   而 0.25×画面宽 ≈ 289/301px ⇒ **任何 >0.09 的相对上限都不咬**；咬到它的值（0.06）就正好等于点间距
   *   ⇒ 必然抠出圆团。所以"动尺度"这条路到此为止，改用循环里那个**全局渐隐遮罩**（与点间距无关）。 */

  var kcov = 1 / Math.pow(0.5 * fscale, KEXP);
  /* 只读诊断（11-05）：本轮两次"改了看不见效果"都出在尺度这条线上 —— 到底是上限没生效（EXTW=0）、
   * 缓存没跟着旋钮失效，还是**我量的是另一层**（地板位图之外还有壳/场），读一次就知道。
   * 页面自检不读它，量具/A-B 可以读。covA 记录有遮罩/无遮罩时的那两格。 */
  var __covAcc = { nPainted: 0, aCorner: -1, aMid: -1, aCornerNoMask: -1, aMidNoMask: -1, midIdx: ((nb.gy >> 1) * nb.gx + (nb.gx >> 1)) };
  /* 只读诊断（11-05）：本轮两次"改了看不见效果"都出在尺度这条线上 —— 到底是上限没生效（EXTW=0）
   * 还是缓存没跟着旋钮失效，读一次就知道。页面自检不读它，量具/A-B 可以读。 */
  if (typeof window !== 'undefined') window.__covBase = { d12m: nb.d12m, EXTW: EXTW, fscale: fscale, kcov: kcov, COV_MED: COV_MED, bx: nb.bx, byy: nb.byy, gx: nb.gx, gy: nb.gy };
  /* E394c DS（用户 10-08 澄清）：**空的地方不需要是底，但不能实心，要有透明度**。
   *   ⇒ 不硬切（场覆盖整片、没有硬边界），改由覆盖度把不透明度压下去；尺度从 fscale 收到 **0.5×fscale**
   *     （等价于把 fade 调得更敏感：点脚下 wsum 远大于 kcov ⇒ 实；离点 fscale 处 wsum 已明显小于 kcov ⇒ 透明）。*/
  /* E394 DS：**每个点的可见半径**（显示像素）。取 fscale 的 2.5 倍 ⇒ 晕与晕搭接、但没有点的空间拿不到任何权重 ⇒ 回底色。 */
  /* = 单点在 fscale 处的核权重（全库尺） */
  /* E389 DS：**不加硬截断**。局部性由 fade = wsum/(wsum+kcov) 自己给出：
   *   离任何可见点都很远的格子 wsum ≪ kcov ⇒ fade ≈ 0 ⇒ 自然回到底色（每个可见点只发散自己那块区域）；
   *   可见点脚下 wsum ≫ kcov ⇒ fade ≈ 1 ⇒ 一定有颜色（无洞）。硬截断会把全范围那 85% 的格子一起砍掉（实测 6162/39952）。 */      /* = 单点在 fscale 处的核权重：覆盖度在半径 fscale 处正好落一半 */
  var bR = parseInt(st.bg.slice(1, 3), 16), bG = parseInt(st.bg.slice(3, 5), 16), bB = parseInt(st.bg.slice(5, 7), 16);
  var c = document.createElement('canvas'); c.width = nb.gx; c.height = nb.gy;
  var cg = c.getContext('2d'), img = cg.createImageData(nb.gx, nb.gy), dta = img.data;
  var CIX9 = new Uint16Array(nb.gx * nb.gy), ALP9 = new Float64Array(nb.gx * nb.gy);
  var SP9 = fieldSpec();
  var BND9 = (SP9.kind === 'F') ? SP9.bnd : null;
  var nPainted = 0, nOob = 0;   /* §E381 见下面 FL.painted / FL.oob */
  var SHOWN = new Uint8Array(N), nShown = 0;
  for (var s9 = 0; s9 < N; s9++) { SHOWN[s9] = (VIS[s9] && inWin(P[s9])) ? 1 : 0; nShown += SHOWN[s9]; }
  var VIS_TB = (nShown === N) ? null : visKNN(nb, key + '@' + visSigNow, SHOWN);
  /* 底图场值随 st.color 切换：fam/F 画 Fv 地形；其余数值/体检指标在地图页直接给底图地形上色。 */
  var FV9 = new Float64Array(N), fieldRawLo = Infinity, fieldRawHi = -Infinity;
  for (var f9 = 0; f9 < N; f9++) {
    var vv9 = fieldVal(P[f9]);
    var nf9 = (vv9 === null || vv9 === undefined || !isFinite(vv9)) ? NaN : +vv9;
    FV9[f9] = nf9;
    if (SHOWN[f9] && isFinite(nf9)) {
      if (nf9 < fieldRawLo) fieldRawLo = nf9;
      if (nf9 > fieldRawHi) fieldRawHi = nf9;
    }
  }
  /* 平滑全可见核粗网格（消除 KF=12 在稀疏空隙遇上 >=12 成员密集簇时产生的 Voronoi 切边）：
   * 仅用 51×51 粗格算无截断正则化 RBF (1 / (d² + sR²)^1.5)，再按最近点距离平滑混入。 */
  var CG9 = 51, CGX9 = new Float64Array(CG9 * CG9), sR2_9 = Math.pow(Math.max(fscale * 0.85, 14), 2);
  var sGap2_9 = Math.pow(Math.max(nb.d12m * 0.90, 12), 2);
  var vx9 = [], vy9 = [], vf9 = [];
  for (var p9i = 0; p9i < N; p9i++) {
    if (!SHOWN[p9i] || !isFinite(FV9[p9i])) continue;
    vx9.push((P[p9i][nb.ax] - nb.x0) / (nb.x1 - nb.x0) * (nb.gx - 1));
    vy9.push((P[p9i][nb.by] - nb.y0) / (nb.y1 - nb.y0) * (nb.gy - 1));
    vf9.push(FV9[p9i]);
  }
  if (vf9.length) {
    var csx9 = (nb.x1 - nb.x0) * nb.bx / (nb.gx - 1), csy9 = (nb.y1 - nb.y0) * nb.byy / (nb.gy - 1);
    for (var cy9 = 0; cy9 < CG9; cy9++) {
      var gy9 = cy9 * (nb.gy - 1) / (CG9 - 1);
      for (var cx9 = 0; cx9 < CG9; cx9++) {
        var gx9 = cx9 * (nb.gx - 1) / (CG9 - 1), sn9 = 0, sd9 = 0;
        for (var k9 = 0; k9 < vf9.length; k9++) {
          var dx9 = (vx9[k9] - gx9) * csx9, dy9 = (vy9[k9] - gy9) * csy9;
          var wk9 = 1 / Math.pow(dx9 * dx9 + dy9 * dy9 + sR2_9, 1.5);
          sn9 += wk9 * vf9[k9]; sd9 += wk9;
        }
        CGX9[cy9 * CG9 + cx9] = sd9 > 0 ? sn9 / sd9 : 0;
      }
    }
  }
  /* p5/p95 只决定 Logistic 的中心与斜率；两端仍连续趋近 0/1，不产生全透或全实平台。 */
  if (COV_MED) {
    var __ws = new Float64Array(nb.gx * nb.gy), __TB0 = VIS_TB || nb;
    for (var i0 = 0; i0 < nb.gx * nb.gy; i0++) {
      var b0 = i0 * KF, s0 = 0;
      for (var u0 = 0; u0 < KF; u0++) { var p0 = __TB0.idx[b0 + u0]; if (p0 < 0) break; if (nShown !== N && !SHOWN[p0]) continue;
        s0 += 1 / Math.pow(Math.max(__TB0.dst[b0 + u0], 1e-6), KEXP); }
      __ws[i0] = s0;
    }
    var __pos = []; for (var i1 = 0; i1 < __ws.length; i1++) if (__ws[i1] > 0) __pos.push(__ws[i1]);
    __pos.sort(function (a, b) { return a - b; });
    if (__pos.length) {
      COV_LO = __pos[Math.floor(__pos.length * 0.05)] || __pos[0];
      COV_HI = __pos[Math.floor(__pos.length * 0.95)] || __pos[__pos.length - 1];
    }
    if (typeof window !== 'undefined') window.__covMed = { lo: COV_LO, hi: COV_HI, n: __pos.length };
  }
  /* E389 DS：**不再**把覆盖度基准跟着可见集放大 —— 那会让远处的可见点把场拉成一片平均（用户：「暴力拉到无穷远」）。
   *   覆盖度基准保持全库 d12m 那一把尺 ⇒ 晕有固有尺度；配合下面的截断半径，远处自然回到底色。 */
  for (var i = 0; i < nb.gx * nb.gy; i++) {
    /* §E381（用户 10-07：「不渲染的点摘出去**但别的附近点要正常渲染覆盖对应区域**，而不是直接挖空变成黑色。
     *   何况现在有的点还没摘出去周围就变成黑的了」）：地板的 IDW **只吃当下画出来的那批点**。
     *   做法是把两件事拆开：**邻域表**（每格最近 12 名）仍按全库算一次并缓存 —— 那是几何，与"谁被画"无关；
     *   **加权**这一遍按可见名单过滤（40000 格 × 12 = 48 万次，比整张邻域重算便宜两个数量级，实测每帧可跑）。
     *   ⇒ 场的取值必然落在可见点的 F 区间之内（加权平均的性质）⇒ 既不钳位、也没有黑洞。
     *   ⚠ 我上一版的错正是反过来的：场含被摘出去的点、色带按可见点定标 ⇒ 带外一大片 ⇒ 那个"淡出"把那片涂成底色 = 黑洞。
     *   ⚠ 一格 12 个邻居全被摘掉 ⇒ wsum = 0 ⇒ 那一格留空。那不是洞，是"这块地方没有画得出来的点"。 */
    /* E388 DS：候选表 =「当下画得出来的那批」里最近的 KF 枚（见 visKNN 的说明）。
     *   nShown === N ⇒ 用 buildNB 缓存好的全库表（两者逐字节相同）；否则现算可见表
     *   ⇒ 不再存在"候选全在窗外 ⇒ wsum=0 ⇒ 留空"的格子。 */
    var TB = VIS_TB || nb;
    var bs9 = i * KF, wsum = 0, wVal = 0, fraw9 = 0, nnb9 = 0;
    while (nnb9 < KF && TB.idx[bs9 + nnb9] >= 0) nnb9++;
    for (var u9 = 0; u9 < KF; u9++) { var pi9 = TB.idx[bs9 + u9]; if (pi9 < 0) break;
      if (nShown !== N && !SHOWN[pi9]) continue;
      var dd9 = Math.max(TB.dst[bs9 + u9], 1e-6), w9 = 1 / Math.pow(dd9, KEXP);
      wsum += w9;
      if (isFinite(FV9[pi9])) { fraw9 += w9 * FV9[pi9]; wVal += w9; }
    }
    if (!(wsum > 0)) continue;
    /* §E331 覆盖度换成**核权重和**，不用「到最近点的距离」。旧写法 1/(1+(DM/fscale)^4) 在两枚点中间
     *   必然下凹（DM 在 Voronoi 脊线上取局部极大）⇒ 底图上那一片"凹陷的接缝"就是脊线本身，跟数据无关，
     *   是度量的形状病。SW = Σ1/d^KEXP 是各点晕的**相加**，靠近谁都不减 ⇒ 相邻晕平滑搭接。
     *   ⚠ 但 cov 永远 > 0（每格都取得到 12 个邻居）⇒ 板的**外沿**是一圈"差一点点"的颜色，
     *     平面态看不出来，立体态那块平行四边形的边就被这条 17/255 的台阶画出来了（实测 edgeDev 顶 17 ‖ 底 14 ‖ 左 13 ‖ 右 8）。
     *     所以再乘一个**贴边收口**：最外 EDGEK 格线性拉到 0 ⇒ 板的边界与底色逐像素相同，边缘不存在。
     *     10% 的网格边距（buildNB）保证这 EDGEK 格全在点云之外的空裙里，不会把晕切一刀。*/
    var gi = i % nb.gx, gj = (i / nb.gx) | 0;
    var fade;
    if (COV_MED && COV_HI > COV_LO) {
      var lw = Math.log(wsum), lm = (Math.log(COV_LO) + Math.log(COV_HI)) / 2;
      fade = 1 / (1 + Math.exp(-6 * (lw - lm) / (Math.log(COV_HI) - Math.log(COV_LO))));
    } else fade = wsum / (wsum + kcov);
    fade *= Math.min(1, Math.min(gi, nb.gx - 1 - gi, gj, nb.gy - 1 - gj) / EDGEK);
    /* §E297：地板色一直按 U = F_max − F 上色 ⇒ 与图例（红=阱口/蓝=阱底）和点色**全部反了**
     *   （实测最好那枚脚下是红 [101,64,81]、最差那枚脚下是蓝 [60,109,141]）。改成直接按 F 上色。*/
    /* 颜色权重在第 12 近邻处连同斜率一起归零：减少密集区平均发灰，也消掉近邻换人的折痕。
     * 覆盖度仍用未收边的 wsum，避免稀疏外围被尺度补偿重新涂实。 */
    var ci9 = 128, rgb = [96, 108, 128], a = 0.30 * fade;
    if (wVal > 0) {
      var Fav = fraw9 / wVal;
      if (vf9.length) {
        var ux9 = gi / Math.max(1, nb.gx - 1) * (CG9 - 1), uy9 = gj / Math.max(1, nb.gy - 1) * (CG9 - 1);
        var x0i = Math.min(CG9 - 2, ux9 | 0), y0i = Math.min(CG9 - 2, uy9 | 0);
        var fx9 = ux9 - x0i, fy9 = uy9 - y0i;
        var fGlobal9 = (CGX9[y0i * CG9 + x0i] * (1 - fx9) + CGX9[y0i * CG9 + x0i + 1] * fx9) * (1 - fy9) +
                       (CGX9[(y0i + 1) * CG9 + x0i] * (1 - fx9) + CGX9[(y0i + 1) * CG9 + x0i + 1] * fx9) * fy9;
        var dMin9 = nnb9 ? TB.dst[bs9] : 0;
        var gapW9 = (dMin9 * dMin9) / (dMin9 * dMin9 + sGap2_9);
        Fav = Fav * (1 - gapW9) + fGlobal9 * gapW9;
      }
      var tt = fieldT(Fav, SP9);
      ci9 = Math.max(0, Math.min(255, Math.round(tt * 255)));
      rgb = fieldRGB(tt, SP9);
      a = 0.82 * fade;
      if (BND9) {
        var bLo9 = (BND9.rawLo !== undefined) ? BND9.rawLo : BND9.lo;
        var bHi9 = (BND9.rawHi !== undefined) ? BND9.rawHi : BND9.hi;
        if (Fav < bLo9 - 1e-9 || Fav > bHi9 + 1e-9) nOob++;
      } else if (isFinite(fieldRawLo) && isFinite(fieldRawHi)) {
        if (Fav < fieldRawLo - 1e-9 || Fav > fieldRawHi + 1e-9) nOob++;
      }
    }
    CIX9[i] = ci9; ALP9[i] = a;
    __covAcc['a' + (a < 0.05 ? 0 : a < 0.2 ? 1 : a < 0.5 ? 2 : a < 0.8 ? 3 : 4)] = (__covAcc['a' + (a < 0.05 ? 0 : a < 0.2 ? 1 : a < 0.5 ? 2 : a < 0.8 ? 3 : 4)] || 0) + 1;
    if (i === 0) __covAcc.aCorner = a;
    if (i === __covAcc.midIdx) __covAcc.aMid = a;
    nPainted++;
    var o = i * 4;
    dta[o] = Math.round(bR + (rgb[0] - bR) * a);
    dta[o + 1] = Math.round(bG + (rgb[1] - bG) * a);
    dta[o + 2] = Math.round(bB + (rgb[2] - bB) * a);
    dta[o + 3] = 255;
  }
  cg.putImageData(img, 0, 0);
  __covAcc.nPainted = nPainted;
  if (typeof window !== 'undefined') (window.__covdbg = window.__covdbg || []).push(__covAcc);
  FL = { c: c, px: dta, img: img, cg: cg, cix: CIX9, alp: ALP9, key: key, tv: st.T, bgc: st.bg, col: st.color, tab: st.ftab, cov: COV_MED, fk: FKEY(),
    vis: NVIS + '|' + st.batch + '|' + st.flo.toFixed(3) + ',' + st.fhi.toFixed(3),
    /* §E381 自检要读的两个数：地板被涂了几格 ‖ 有几格的场值跑到"可见点的 F 区间"之外（应当恒为 0）。
     *   带外 = 0 这一条同时排掉两种病：钳位（一大片纯色）与淡出（黑洞）—— 因为加权平均不可能跑到被平均的那些点之外。*/
    painted: nPainted, oob: nOob, nShown: nShown, cells: nb.gx * nb.gy,
    x0: nb.x0, x1: nb.x1, y0: nb.y0, y1: nb.y1,
    nmed: nb.nmed, ax: nb.ax, by: nb.by, gx: nb.gx, gy: nb.gy };
}
function rebgField() {
  var bR = parseInt(st.bg.slice(1, 3), 16), bG = parseInt(st.bg.slice(3, 5), 16), bB = parseInt(st.bg.slice(5, 7), 16);
  for (var i = 0; i < FL.cells; i++) {
    var rgb = LUT[FL.cix[i]], a = FL.alp[i], o = i * 4;
    FL.px[o] = Math.round(bR + (rgb[0] - bR) * a);
    FL.px[o + 1] = Math.round(bG + (rgb[1] - bG) * a);
    FL.px[o + 2] = Math.round(bB + (rgb[2] - bB) * a);
    FL.px[o + 3] = 255;
  }
  FL.cg.putImageData(FL.img, 0, 0); FL.bgc = st.bg;
}
function ensureField(key, bx, byy) {
  var k2 = key + '@' + Math.round(bx) + ',' + Math.round(byy);   /* 比例尺进缓存键：窗口尺寸变了才重建 */
  if (!NBK[k2]) buildNB(k2, bx, byy);
  /* E388 DS：§E381 那版 buildNB **不把 bx/byy 存进缓存**（它们是 §E382 才加的）⇒ 我的可见表拿它算格宽会得 NaN。 */
  if (NBK[k2].bx === undefined) { NBK[k2].bx = bx; NBK[k2].byy = byy; }
  /* §E347：位图**内容**现在跟着色标档变（rel 与否是两条 LUT）⇒ 判据必须带 st.color，漏了就是切档拿旧位图
   * §E371：同理还要带**强度窗口** —— 它重铺的是同一条色带。
   * §E381 改口径：**地板的 IDW 现在按"当下画出来的那批点"加权**（用户："不渲染的点摘出去，附近点要正常覆盖那块区域"）
   *   ⇒ 缓存键必须带**可见名单**（批次 + 窗口 + 可见枚数），漏了就是"切了批次、地形还是上一批的形状"。
   *   ⚠ 邻域表 NBK 仍然不进这些：那是几何（每格最近 12 名，按全库算一次），过滤发生在**加权**那一步 ⇒ 每帧只多 48 万次乘加。
   * §E623（用户 10-16 傍晚："单纯切换右上角的桌型不会重新渲染地图，必须配合调整一下点颜色才会更新"）：**第六项必须是桌形**。
   *   位图的内容吃 colBand() 与 Fv()（两样都随桌形变），而这一判定原来只有 key/tv/bgc/col/vis 五项 ——
   *   那个 key 还是常量 'x2y2'（第 2097 行传进来的坐标空间名），所以只翻桌形时**位图根本不重建**，
   *   要"顺手改一下点颜色"（col 变了）才更新 ⇒ 用户那句现象一字不差就是这一条。
   *   ⚠ 下拉框处理程序里那串"清键"（_FR.k='' 那些）是另一条自救路，它掩盖这个洞：判据必须**绕开清键**去量（见 §E623 那条）。 */
  var visSig = NVIS + '|' + st.batch + '|' + st.flo.toFixed(3) + ',' + st.fhi.toFixed(3);
  if (FL && FL.key === k2 && FL.tv === st.T && FL.col === st.color && FL.tab === st.ftab && FL.cov === COV_MED && FL.vis === visSig && FL.bgc !== st.bg) rebgField();
  /* 11-07 晚：fk（尺/T/权重/桌形）是第九项 —— 用户实测"底图颜色跟随并没有成功"：ISO 场层修了，
   *   位图层（这一层）的判定漏了权重维 ⇒ 拖倾向滑杆底图纹丝不动。Fv 的每个自由度都必须在键里（§E617 总规矩）。 */
  if (!FL || FL.key !== k2 || FL.tv !== st.T || FL.bgc !== st.bg || FL.col !== st.color || FL.tab !== st.ftab || FL.cov !== COV_MED || FL.vis !== visSig || FL.fk !== FKEY()) buildBitmap(k2, visSig);
}
/* ---- 通用：2D 标签布局（稀疏原位 · 2–3 枚局部避让 · 密集簇极角扇形引线） ---- */
var boxes = [];
var NLABPUSH = 0;   /* §E376 这一帧里触发避让/推开的次数 */
var LAB = [];       /* §E338 命中表：每画出一个标签，记下它的包围盒 + 属于哪一枚（下标） */
function labelReset() { boxes = []; LAB = []; NLABPUSH = 0; }
/* 标签的包围盒：非旋转 = [x, y顶, 宽, 高]；旋转 = 文字向上伸，所以顶边是 ay−字长 */
function noteLab(bx, top, bw, bh, idx) { if (idx === undefined || idx === null || idx < 0) return; LAB.push([bx, top, bw, bh, idx]); }
function drawText(txt, x, ybase, rot) {
  var ink = st.ink, halo = st.bg;
  if (!rot && !LUMQ.off) {
    var L = patchLum(x, ybase, g.measureText(txt).width, 13 * devicePixelRatio);
    if (L !== null) { if (L < 0.5) { ink = st.ink; halo = st.bg; } else { ink = st.bg; halo = st.ink; } }
  }
  g.fillStyle = ink; g.lineJoin = 'round'; g.lineWidth = 2.6 * devicePixelRatio; g.strokeStyle = halo;
  if (rot) { g.save(); g.translate(x, ybase); g.rotate(-Math.PI / 2);
    g.strokeText(txt, 0, 0); g.fillText(txt, 0, 0); g.restore(); return; }
  g.strokeText(txt, x, ybase); g.fillText(txt, x, ybase);
}
var LUMQ = { off: false, box: {}, frame: -1 };
function patchLum(x, y, w2, h2) {
  var bx = Math.max(0, Math.round(x / 12) * 12), by = Math.max(0, Math.round((y - h2) / 12) * 12);
  var bw = Math.max(12, Math.round(w2 / 12) * 12), bh = Math.max(12, Math.round(h2 / 12) * 12);
  if (bx + bw > cv.width || by + bh > cv.height) return null;
  var k = bx + ',' + by + ',' + bw + ',' + bh, hit = LUMQ.box[k];
  if (hit && hit.f === LUMQ.frame) return hit.v;
  var d; try { d = g.getImageData(bx, by, bw, bh).data; } catch (e) { LUMQ.off = true; return null; }
  var s = 0, n = 0;
  for (var i = 0; i < d.length; i += 4 * 5) { s += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; n++; }
  var v = n ? s / n : null; LUMQ.box[k] = { f: LUMQ.frame, v: v }; return v;
}
function putLabel(txt, x, y, force, rot, idx) {
  g.font = (11 * devicePixelRatio) + 'px system-ui,sans-serif';
  var bw = g.measureText(txt).width, bh = 13 * devicePixelRatio;
  if (rot) {
    /* 旋转标签向上伸 ⇒ 窗口偏矮时最高那几枚的名字顶出画布上沿（用户：「一维被裁掉了一块」）。
       把锚点压回画布内；压得离点太远（> 2.2× 字宽）的非冠军标签宁可不画。 */
    var ay = Math.max(y - 4, bw - bh + 2 * devicePixelRatio);
    if (ay - (y - 4) > bw * 2.2 && !force) return false;
    var cand = [[Math.max(2, x + 5), ay, bh, bw], [Math.max(2, x + 5 + bh), ay, bh, bw]];
    for (var c = 0; c < cand.length; c++) { var r = cand[c], hit = false;
      for (var b = 0; b < boxes.length; b++) if (r[0] < boxes[b][0] + boxes[b][2] && r[0] + r[2] > boxes[b][0] &&
        r[1] < boxes[b][1] + boxes[b][3] && r[1] + r[3] > boxes[b][1]) { hit = true; break; }
      if (!hit || c === cand.length - 1) {
        if (!hit || force) { boxes.push(r); noteLab(r[0], r[1] - r[3], r[2], r[3], idx); drawText(txt, r[0], r[1] + bh, true); return true; }
      }
    }
    return false;
  }
  var _isPin = idx != null && P[idx] && pinLabel(P[idx]);
  if (!_isPin && (x < -12 * devicePixelRatio || x > cv.width + 12 * devicePixelRatio || y < -12 * devicePixelRatio || y > cv.height + 12 * devicePixelRatio)) return false;
  var bx = Math.min(x + 8, cv.width - bw - 4 * devicePixelRatio), by = Math.min(Math.max(y - 5, 2), cv.height - bh - 2), hit2 = false;
  for (var b2 = 0; b2 < boxes.length; b2++) if (bx < boxes[b2][0] + boxes[b2][2] && bx + bw > boxes[b2][0] &&
    by < boxes[b2][1] + boxes[b2][3] && by + bh > boxes[b2][1]) { hit2 = true; break; }
  if (hit2 && !force) return false;
  if (hit2) { by += bh; NLABPUSH++; }
  boxes.push([bx, by, bw, bh]); noteLab(bx, by, bw, bh, idx); drawText(txt, bx, by + bh - 3, false); return true;
}
var LAB_MEM = Object.create(null);
var LAB_CAM = { mode: '', ver: '', elev: 0, labels: '', sel: null, q: '', w: 0, h: 0 };
function drawLabels2D() {
  var dpr = devicePixelRatio || 1;
  g.font = (11 * dpr) + 'px system-ui,sans-serif';
  var bh = 13 * dpr, padX = 6 * dpr, minY = 6 * dpr, maxX = cv.width - 6 * dpr, maxY = cv.height - 28 * dpr;
  var qVal = (typeof document !== 'undefined' && document.getElementById('q')) ? document.getElementById('q').value : '';
  if (st.mode !== LAB_CAM.mode || st.ver !== LAB_CAM.ver || st.labels !== LAB_CAM.labels ||
      st.sel !== LAB_CAM.sel || qVal !== LAB_CAM.q ||
      Math.abs(cv.width - LAB_CAM.w) > 2 || Math.abs(cv.height - LAB_CAM.h) > 2 ||
      Math.abs((st.elev || 0) - LAB_CAM.elev) > 0.45) {
    LAB_MEM = Object.create(null);
  }
  LAB_CAM = { mode: st.mode, ver: st.ver, elev: st.elev || 0, labels: st.labels, sel: st.sel, q: qVal, w: cv.width, h: cv.height };
  var isRot = !!((typeof drag !== 'undefined' && drag && drag.kind === 'rot') ||
                 (typeof touchSt !== 'undefined' && touchSt && touchSt.kind === 'rot') ||
                 (typeof tw !== 'undefined' && tw));

  var legRect = null;
  var legEl = typeof document !== 'undefined' && document.getElementById('legend');
  if (legEl && legEl.offsetWidth > 0 && legEl.offsetHeight > 0) {
    var cr = cv.getBoundingClientRect(), lr = legEl.getBoundingClientRect();
    if (cr.width > 0 && cr.height > 0) {
      var sx = cv.width / cr.width, sy = cv.height / cr.height;
      legRect = [(lr.left - cr.left) * sx - 6 * dpr, (lr.top - cr.top) * sy - 4 * dpr,
        (lr.right - cr.left) * sx + 4 * dpr, (lr.bottom - cr.top) * sy + 6 * dpr];
    }
  }
  function boxInBounds(bx, by, bw, useLeg) {
    if (bx < padX || by < minY || bx + bw > maxX || by + bh > maxY) return false;
    if (useLeg && legRect && bx < legRect[2] && bx + bw > legRect[0] && by < legRect[3] && by + bh > legRect[1]) return false;
    return true;
  }
  function boxFree(bx, by, bw, pad, useLeg) {
    if (!boxInBounds(bx, by, bw, useLeg)) return false;
    for (var q = 0; q < boxes.length; q++) {
      var B = boxes[q];
      if (bx - pad < B[0] + B[2] && bx + bw + pad > B[0] && by - pad < B[1] + B[3] && by + bh + pad > B[1]) return false;
    }
    return true;
  }
  function overlapArea(bx, by, bw) {
    var area = 0;
    if (legRect && bx < legRect[2] && bx + bw > legRect[0] && by < legRect[3] && by + bh > legRect[1]) {
      area += (Math.min(bx + bw, legRect[2]) - Math.max(bx, legRect[0])) * (Math.min(by + bh, legRect[3]) - Math.max(by, legRect[1])) * 4;
    }
    for (var q = 0; q < boxes.length; q++) {
      var B = boxes[q];
      if (bx < B[0] + B[2] && bx + bw > B[0] && by < B[1] + B[3] && by + bh > B[1]) {
        area += (Math.min(bx + bw, B[0] + B[2]) - Math.max(bx, B[0])) * (Math.min(by + bh, B[1] + B[3]) - Math.max(by, B[1]));
      }
    }
    return area;
  }
  function dotCount(bx, by, bw) {
    var n = 0;
    for (var pi = 0; pi < N; pi++) {
      var pp = scr[pi]; if (!pp || !VIS[pi]) continue;
      if (pp[0] >= bx - 2 * dpr && pp[0] <= bx + bw + 2 * dpr && pp[1] >= by - 2 * dpr && pp[1] <= by + bh + 2 * dpr) n++;
    }
    return n;
  }
  function commitItem(it, bx, by) {
    boxes.push([bx, by, it.bw, bh]);
    noteLab(bx, by, it.bw, bh, it.idx);
    drawText(it.txt, bx, by + bh - 3, false);
    if (it.force) {
      var dxm = bx - it.x, dym = by - it.y;
      /* 只记住紧邻点位的合理偏移，避免把撞边/图例 clamp 出的远偏移锁死进 LAB_MEM */
      if (Math.abs(dxm) <= it.bw + 16 * dpr && Math.abs(dym) <= 2 * bh) {
        LAB_MEM[it.idx] = {
          dx: dxm, dy: dym,
          displaced: Math.hypot(bx - it.defX, by - it.defY) > 4 * dpr
        };
      } else {
        delete LAB_MEM[it.idx];
      }
    }
  }

  var ls = labelSet(), mand = [], opt = [];
  for (var i = 0; i < ls.length; i++) {
    var idx = ls[i].i, pp = scr[idx];
    if (!pp) continue;
    var x = pp[0], y = pp[1], d = P[idx], _pin = pinLabel(d);
    if (!_pin && (x < -12 * dpr || x > cv.width + 12 * dpr || y < -12 * dpr || y > cv.height + 12 * dpr)) continue;
    var txt = labOf(d), bw = g.measureText(txt).width, force = mustLabel(d);
    var defX = Math.min(Math.max(x + 8 * dpr, padX), maxX - bw);
    var defY = Math.min(Math.max(y - bh / 2, minY), maxY - bh);
    var rec = { idx: idx, txt: txt, x: x, y: y, bw: bw, defX: defX, defY: defY, force: force, pin: _pin, prev: LAB_MEM[idx] || null };
    if (force) mand.push(rec); else opt.push(rec);
  }

  /* 统计默认位置碰撞度数：先摆疏松点与双/三点小冲突，保证它们零重叠且稳在原地，不被引线带飞 */
  var M = mand.length, deg = new Int16Array(M);
  var padC = 1.5 * dpr;
  for (var di = 0; di < M; di++) {
    for (var dj = di + 1; dj < M; dj++) {
      var A0 = mand[di], B0 = mand[dj];
      if (A0.defX - padC < B0.defX + B0.bw && A0.defX + A0.bw + padC > B0.defX &&
          A0.defY - padC < B0.defY + bh && A0.defY + bh + padC > B0.defY) {
        deg[di]++; deg[dj]++;
      }
    }
  }
  for (var mi = 0; mi < M; mi++) mand[mi]._deg = deg[mi];
  mand.sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || a._deg - b._deg || a.y - b.y || a.x - b.x; });

  /* 纯无引线紧邻点位布局：严格贴点、绝不漂移或画长线；仅旋转中沿用上一帧贴点槽位防乱跳 */
  var gap = 8 * dpr, stepY = bh + 2 * dpr;
  for (var k0 = 0; k0 < M; k0++) {
    var it = mand[k0], prev = it.prev;
    if (prev) {
      var px0 = Math.min(Math.max(it.x + prev.dx, padX), maxX - it.bw);
      var py0 = Math.min(Math.max(it.y + prev.dy, minY), maxY - bh);
      /* 非旋转态只要默认位没撞其他标签/图例就立刻弹回，不再被单颗未标名背景点或 4px 缓冲锁死 */
      var defCalm = prev.displaced && !isRot && boxFree(it.defX, it.defY, it.bw, 1.5 * dpr, true);
      if (isRot && boxFree(px0, py0, it.bw, 0.5 * dpr, true)) {
        commitItem(it, px0, py0);
        continue;
      }
      if (!isRot && !defCalm && boxFree(px0, py0, it.bw, 0.5 * dpr, true) && !boxFree(it.defX, it.defY, it.bw, 1.5 * dpr, true)) {
        commitItem(it, px0, py0);
        continue;
      }
    }
    var baseY = it.y - bh / 2;
    var cands = [
      [it.defX, it.defY],
      [it.x + gap, baseY - stepY],
      [it.x + gap, baseY + stepY],
      [it.x - it.bw - gap, baseY],
      [it.x - it.bw - gap, baseY - stepY],
      [it.x - it.bw - gap, baseY + stepY],
      [it.x - it.bw / 2, it.y - bh - 4 * dpr],
      [it.x - it.bw / 2, it.y + 5 * dpr]
    ];
    var best = null, bestScore = 1e9;
    for (var k = 0; k < cands.length; k++) {
      var bx = Math.min(Math.max(cands[k][0], padX), maxX - it.bw);
      var by = Math.min(Math.max(cands[k][1], minY), maxY - bh);
      if (!boxFree(bx, by, it.bw, 1.5 * dpr, true)) continue;
      var pc = dotCount(bx, by, it.bw);
      var dist = Math.hypot(bx - it.defX, by - it.defY);
      var stab = (prev && isRot) ? Math.min(30 * dpr, Math.hypot(bx - (it.x + prev.dx), by - (it.y + prev.dy))) * 0.5 : 0;
      var treePen = (st.mode === 'tree' && bx < 220 * dpr) ? 28 * dpr : 0;
      /* 统一按 dpr 缩放；背景点只作轻量并列消歧（2*dpr），避免孤立标签被 1 颗灰点踢到对侧 */
      var sc = pc * 2 * dpr + dist * 0.25 + k * 2 * dpr + stab + treePen;
      if (sc < bestScore) { bestScore = sc; best = [bx, by]; }
      if (pc <= 1 && dist < 4 * dpr && !isRot) break;
    }
    if (best) {
      commitItem(it, best[0], best[1]);
    } else {
      /* 8 邻紧邻槽全满时，在紧邻 4 处里选遮挡最小的一档（死锁原地附近，不甩远） */
      NLABPUSH++;
      var fbCands = [
        [it.defX, it.defY],
        [it.defX, Math.min(it.defY + bh, maxY - bh)],
        [it.defX, Math.max(it.defY - bh, minY)],
        [Math.max(it.x - it.bw - gap, padX), it.defY]
      ];
      var fbBest = fbCands[0], fbArea = 1e12;
      for (var fk = 0; fk < fbCands.length; fk++) {
        var fbx = Math.min(Math.max(fbCands[fk][0], padX), maxX - it.bw);
        var fby = Math.min(Math.max(fbCands[fk][1], minY), maxY - bh);
        var ovA = overlapArea(fbx, fby, it.bw) + fk * 8;
        if (ovA < fbArea) { fbArea = ovA; fbBest = [fbx, fby]; }
      }
      commitItem(it, fbBest[0], fbBest[1]);
    }
  }

  /* 可选标签（仅 labels==='all' 时存在）：只占空位、不挤不画引线 */
  for (var oi = 0; oi < opt.length; oi++) {
    var op = opt[oi];
    if (boxFree(op.defX, op.defY, op.bw, 1 * dpr, true)) commitItem(op, op.defX, op.defY);
  }
}
/* §E606（用户 10-14 21:1x 裁：「只要标历代上槽和当前池子里的冠军就行了，并且你可以多做一个可选档位只标当前冠军」）：
 *   出厂档不再是"冠军 + 名次前 12 / 尾 6"，而是**两批有名字的人** ——
 *     ① lineage = 历代上槽（真上过活槽的那批）‖ ② 当前池子里的冠军（pool-members.tsv 解析到面板行的那批，看 d.pt）。
 *   为什么由这一刀来解拥挤度：整图重算之后"被别人的名字压住的点"从 57 涨到 129（线 110），
 *   而那 18 条**与身份无关**的名次名字正好压在最密的那片带上；读图的人要找的是"谁上过槽 / 池里现在是谁"，不是"第 9 名叫什么"。
 *   ⚠ 这一裁的直接后果写清楚：**旧槽位冠军**（lineage = 旧槽位冠军 且不在池里的那批）从此没有常驻名字 ——
 *     点照样画、"旧冠军段"那一档窗口照旧、点一下照样出卡，找回名字用搜索框或"冠军序列"侧栏。
 *   ⚠ 上面那条"可见冠军必须全员上名"的硬判据跟着**换主语**（从"所有 lineage 非空"换成这一条常驻名单），
 *     否则它判的就不是产品规则了 —— 判据换主语必须让人看见，不许静默跟着代码走。
 *   ⚠ 这段住在模板字面量里 ⇒ 注释里**不许出现反引号**（出现了就是把整页字符串在这里截断，烘页面当场语法错）。 */
function isLabOn(d) { return d.lin === '历代上槽' || !!d.pt; }
/* 11-07 补（用户实测：「这些点有和历代上槽相同的白圈，说明确实在某个地方被判定成了历代上槽」）：
 *   白圈/柱子原来按 d.lin（**任何**血统标签）判 ⇒ 19 枚「代3臂产物」（蒸馏产线，从没上过槽）也带白圈，
 *   看起来和「历代上槽」一模一样。现在统一成 isShipped：**真进过活槽**（sh 有值）或血统就是「历代上槽」。
 *   「旧槽位冠军」都有 sh ⇒ 照旧有圈；「代3臂产物」没有 sh ⇒ 圈和柱子都撤掉。 */
function isShipped(d) { return !!(d.sh || d.lin === '历代上槽'); }
/** 曾经以单包上过槽（历代上槽/旧槽位冠军）或曾经/正在冠军池中。 */
function isEverChamp(d) { return !!(d.lin || d.pt || d.ph); }
/* §E606-D 「用户自己点名的那几枚」—— 选中 / 加进对比 / 搜索命中 / 被高亮。
 *   它们与常驻名单一样**挤了也要画**：避让只该丢"顺手多标的那些"，不该把用户刚搜到的那枚藏起来
 *   （牙口：复原避让之后页检当场红在搜索框那条 —— 片段「eco2」命中 6 枚只上了 4 个名字）。 */
function pinLabel(d) {
  if (d.id === st.sel || st.cmp.indexOf(d.id) >= 0) return true;
  /* §E763：链上的每一枚都算"用户自己点名的那批"——用户要的是"看到训练的变化"，链上点没名字就等于只画了根线。 */
  if (st.chain && LCH && LCH.deep[d.id] !== undefined) return true;
  if (st.q && String(d.id).toLowerCase().indexOf(st.q) >= 0) return true;   /* §E453 搜索不分大小写：包名里有 v7FGta / SLOT-AB12 这种混写 */
  return !!st.hi[gk(d)];
}
function mustLabel(d) { return isLabOn(d) || pinLabel(d); }
function wantLabel(d) {
  /* §E763 的"链上点一定上名"住在 pinLabel 里（与"选中/对比/搜索命中"同一档），**不越过"不标"这一档**：
   *   第一版我在这里加过一条压在 labels==='off' 之前的覆盖，页检当场在三条无关判据上红 ——
   *   那三条（指针往返 ‖ 边走一圈 ‖ 池环）为了 isolate 几何，都会自己把标签钉成"不标"，
   *   而我那条覆盖等于替用户否决了它们的前提 ⇒ 覆盖别人测量环境的"功能"不是功能，是污染。
   *   现在：档位在" champ/pool/all" 时链上成员全部上名（pinLabel 已经把它们算作用户点名的那批），
   *   档位="off" 时尊重 off。 */
  /* §E827（用户 10-27）：「不标」= **默认不标，但选中点与追溯链的标签仍要显示**。
   *   内部另有「none」（全不标）只给页内自检隔离几何用 —— 那几条（指针往返 / 链差分 / 池环）
   *   必须把"选中/链上多出来的墨"完全拿掉才量得准，所以它们钉 none 而不是用户档 off。 */
  if (st.labels === 'none') return false;
  if (pinLabel(d)) return true;
  if (st.labels === 'off') return false;
  /* §E556（用户 10-09 08:5x：「按家族高亮的时候，历代冠军的标签并不会暗掉，很容易导致混淆」）：
   *   被点选 / 加进对比 / 搜索命中的**一定标**（这是用户自己指定的，不能被高亮规则挤掉）。 */
  /* §E556：高亮态下常驻名单那几条**让位给高亮** —— 压暗的是标签，不是数据，取消高亮全回来。 */
  var hiOn = false; for (var hk in st.hi) if (st.hi[hk]) { hiOn = true; break; }
  if (hiOn) return false;
  if (st.labels === 'all') return true;
  if (st.labels === 'pool') return !!d.pt;   /* §E606 新档：只标当前池子里的冠军 */
  return isLabOn(d);
}
function labelSet() {
  var out = [];
  /* §E338 批次过滤在这里生效（不在 wantLabel 里，因为 wantLabel 拿的是枚、这里拿的是下标 ⇒ VIS 按下标算）。
   *   选中的那枚与"加进对比"的那几枚**永远要标出来**，否则切了批次就找不到刚点的那张卡。 */
  for (var i = 0; i < N; i++) { if (!VIS[i]) continue; if (!wantLabel(P[i])) continue;
    var rkSort = P[i].rk != null ? P[i].rk : 999999;
    var pri = pinLabel(P[i]) ? -1 : (isLabOn(P[i]) ? 0 : (rkSort <= 12 ? 1 : 2));
      /* §E606-D 用户点名的那几枚排在最前占位（挤了也要画 ⇒ 该先挑地方），常驻名单其次；名次那一档只剩 labels=all 时才进得来 */
    out.push({ i: i, pri: pri }); }
  out.sort(function (a, b) {
    var ra = P[a.i].rk != null ? P[a.i].rk : 999999, rb = P[b.i].rk != null ? P[b.i].rk : 999999;
    return a.pri - b.pri || ra - rb; });
  return out;
}

/* ---- ④ 一维：F 排序带（718 枚全可数、零重叠）+ 下面一条 H / T·S 分解 ---- */
/* ===== §E763（用户 10-26 00:3x 提、00:5x 收窄）：选中一枚 ⇒ 沿父边一路追溯到根 =====
 *   「设置一个开关，选中一个点之后可以显示其一路追溯父节点的链条，用来显示训练的变化。
 *     这个箭头可以用类似谱系图里连线渲染方式不过要做成有向的」
 *   ‖「我是说演化图的链条，谱系图就不用链条了本来就有，其他三张图加上一个可开关的链条，
 *     只显示选中点的链，同时要显示链上点的标签」
 *   ⇒ 三件事写死在这里：① 主语是 一维带/地图/三维行为轴（tree 完全不碰）；② 只有选中那一枚的链；
 *     ③ 链上每一枚都要上名（连"不标"那一档也标 ⇒ 见 wantLabel 顶上那条）。
 *   边的数据**只有一个来源**：lineage.tsv 经 LIN join 落到每枚的 pof / pof2（融合的第二父）
 *     ⇒ 与谱系图那张线是同一批边，不存在第二套血缘账（同一件事两处各写一遍 = 本仓反复踩的那族病）。
 *   方向：箭头指向**子代**（读的是"训练往下长"的那一边；追溯是往上走，画出来是一路往下）。
 *   画法照谱系图那一族（二次贝塞尔 + 侧向弓开），但一条链 ≤24 跳 ⇒ 不需要 §E467 那套按局部密度压 alpha 的法律。
 *   ⚠ 落笔次序：点在先、链在中、标签在后 —— 链压着点会读不出箭头，被标签盖住则链断掉可见性。
 *   ⚠ 名字定成「追溯链」而不是「父链」：页头那句统计里早就有"父链 N 枚"，它数的是 kin==='父链'
 *     （续训来路的分类，与"选中一枚往上追"完全是两件事）。同名会让读者以为按钮在数那 N 枚。
 *   ⚑ 命名记一笔（第一版就死在这）：这一层原来叫 CH —— 而本页早有 var CH = champList()（冠军序列两处）
 *     与 var CW = cv.width, CH = cv.height（立体几何），于是我这只"全局 CH"一写就把别人的账改了，
 *     页检当场在**三条与本功能无关**的判据上红（指针往返 ‖ 边走一圈 ‖ 差分里链色只占 37%）。
 *     ⇒ 在这个六千行的单文件里加全局，先 grep 同名，再谈功能。 */
var LCH = null, LCHKEY = '';
function chainOf(id) {
  var out = { deep: {}, ed: [], orphan: 0, bridged: 0, missingNames: [], stubMissing: [] };
  if (!id) return out;
  var seen = {}, Q = [[id, 0]], missSeen = {};
  var noteMiss = function (mid) { if (mid && !missSeen[mid]) { missSeen[mid] = 1; out.missingNames.push(mid); } };
  while (Q.length) {
    var it = Q.shift(), cur = it[0], dep = it[1];
    if (seen[cur] !== undefined) continue;
    seen[cur] = dep; out.deep[cur] = dep;
    var i = nOf(cur); if (i < 0) continue;
    var d = P[i], ps = [];
    if (d.pof && d.psrc !== 'distill-v3' && d.psrc !== 'distill-v7') ps.push([d.pof, d.psrc || '']);
    if (d.pof2) ps.push([d.pof2, d.psrc2 || 'soup']);
    if (d.pof3) ps.push([d.pof3, d.psrc3 || 'soup']);
    for (var k = 0; k < ps.length; k++) {
      var pid = ps[k][0];
      if (!pid || seen[pid] !== undefined) continue;
      var pi = nOf(pid);
      if (pi < 0) { out.orphan++; noteMiss(pid); continue; }
      if (P[pi].archived && st.mode !== 'tree') {
        /* 非谱系图不画 archived 节点：沿祖先跨过缺失点直连现存节点并标「存在缺失」 */
        var archQ = [[pid, [pid]]], archSeen = {}, hitSurv = false;
        while (archQ.length) {
          var ait = archQ.shift(), ac = ait[0], apath = ait[1];
          if (archSeen[ac]) continue;
          archSeen[ac] = 1;
          var ai = nOf(ac); if (ai < 0) continue;
          if (!P[ai].archived) {
            hitSurv = true;
            for (var mx = 0; mx < apath.length - 1; mx++) noteMiss(apath[mx]);
            out.bridged += apath.length - 1;
            out.ed.push([cur, ac, 'bridged', apath.slice(0, -1)]);
            if (seen[ac] === undefined && dep < 24) Q.push([ac, dep + 1]);
            continue;
          }
          noteMiss(ac);
          var ad = P[ai], aps = [];
          if (ad.pof) aps.push(ad.pof);
          if (ad.pof2) aps.push(ad.pof2);
          if (ad.pof3) aps.push(ad.pof3);
          for (var ak = 0; ak < aps.length; ak++) {
            var np = aps[ak];
            if (np && !archSeen[np] && apath.length < 24) archQ.push([np, apath.concat([np])]);
          }
        }
        if (!hitSurv) {
          out.orphan++;
          out.stubMissing.push(cur);
        }
        continue;
      }
      out.ed.push([cur, pid, ps[k][1], null]);
      if (dep < 24) Q.push([pid, dep + 1]);
    }
  }
  return out;
}
/* 选中改了或开关翻了才重算（纯查表，≤24 跳）；平移/缩放复用同一份拓扑，每帧只重取坐标。 */
function ensureChain() {
  var k = (st.chain ? '1' : '0') + '|' + (st.sel || '') + '|' + (st.mode === 'tree' ? 'tree' : 'non');
  if (k !== LCHKEY) { LCH = (st.chain && st.sel) ? chainOf(st.sel) : null; LCHKEY = k; }
  return LCH;
}
/* §E785（用户 10-26 11:3x：「橙色在红蓝轴上，那是我们 F 的颜色带。换成不在红蓝轴上的颜色，例如绿/紫/亮黄」）：
 *   查了一遍这页**已被占用的状态色**（色相按 hsl 现算）：绿 #39d98a=152°（过线环）‖ 金 #ffd166=45°（选中环）‖
 *   青 #7fd1ff=202°（对比环）‖ 品红 #ff4fa3=337°（池·难带）‖ 蓝紫 #8f7bff=251°（池·中带）‖
 *   橙 #ff9a3c=28°（池·简单带）‖ 红 #ff6b6b=0°（判据否）‖ 黄 #f2c94c=46°（针）。
 *   ⇒ 真正的撞色比"红蓝轴"更窄：**旧链 #ff8f4d 是 24°，与池环"简单带"那支橙只差 4°** —— 而这两件事
 *     （这枚在池里哪一带 / 这枚的血统从哪来）恰恰最不该同色。
 *   ⇒ 选 **亮黄绿 #b8f53a（82°）**：不在 F 的蓝↔红连续带中间那段暖色上，且到上面每一个状态色的色相距离
 *     都 ≥37°（最近的是选中环 45°，其次是过线环 152°）—— 用户给的三个候选里，绿撞过线环(152°)、
 *     紫撞池·中带(251°)、亮黄撞选中环(45°)，取它们中间那条缝反而最干净。
 *   ⚠ 换色是**两处一起改**的动作：下面页检那条"墨是链色"的腿写死了期望的通道次序（G 最强），
 *     它故意**不**从 LCH_COL 反推 —— 反推就变成"拿另一把尺自证"的恒真腿（改色时两边一起红，是设计，不是事故）。 */
var LCH_COL = '#b8f53a';
/* §E784 追溯链这一层的"落墨"档位（主语是样子，不是几何 ⇒ 曲率与箭头位置一律不动）：
 *   10-26 10:5x 用户「完全不透明而且很粗，看着很杂乱。用谱系图连线一样的半透明模式」⇒ 一次压到 1px / alpha 0.30
 *   （就是 drawTree 里父边那条 lineWidth = 1 * devicePixelRatio 与实线基准常数 EA0）。
 *   11:1x 用户回看：「现在又太淡了很难看得见，折中一下，例如 1.5px alpha=0.6」⇒ 停在中间这一档。
 *   ⇒ 两句话合起来读：这层的 alpha 不是"越像谱系图越好"，而是要**在点位堆里仍能被追出来**；
 *     0.30 是谱系图那一档的起点，但那张图背景干净、这张图底下是 822 枚的密度图 ⇒ 同一档 alpha 在两张图上不等价。
 *   ⚠ 注释里不许写反引号：本页整段源码是包在模板字面量里烘出去的，反引号会把模板截断（本笔第一次就烘挂了）。
 * ⚠ 箭头仍留 0.60：线抬到 0.60 之后它不再"比线重"，方向靠的是三角形那点面积差，不是 alpha 差。
 *   （alpha 若再往回压，先动 LCH_A、别动这个数 —— 箭头是这层唯一承载"有向"的部件。） */
var LCH_A = 0.60, LCH_AA = 0.60;
function drawChain() {
  var c = ensureChain();
  if (!c || !scr) return 0;
  var dpr = devicePixelRatio, n = 0, i;
  for (i = 0; i < c.ed.length; i++) {
    var a = scr[nOf(c.ed[i][1])], b = scr[nOf(c.ed[i][0])];   /* a = 父，b = 子（箭头指着 b） */
    if (!a || !b) continue;
    var bridged = c.ed[i][3];
    var vx = b[0] - a[0], vy = b[1] - a[1], L = Math.sqrt(vx * vx + vy * vy) || 1;
    if (L < 2 * dpr) continue;                                 /* 父子叠在同一个像素上 ⇒ 这一跳画不出方向，不硬涂一团 */
    var bow = Math.min(34 * dpr, L * 0.18);
    var cx = (a[0] + b[0]) / 2 - (vy / L) * bow, cy = (a[1] + b[1]) / 2 + (vx / L) * bow;
    g.globalAlpha = LCH_A; g.strokeStyle = LCH_COL; g.lineWidth = 1.5 * dpr;
    if (bridged && bridged.length) g.setLineDash([5 * dpr, 4 * dpr]);
    g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(cx, cy, b[0], b[1]); g.stroke();
    g.setLineDash([]);
    if (bridged && bridged.length) {
      var mx = 0.25 * a[0] + 0.5 * cx + 0.25 * b[0], my = 0.25 * a[1] + 0.5 * cy + 0.25 * b[1];
      g.globalAlpha = 0.9; g.fillStyle = LCH_COL; g.font = (10 * dpr) + 'px system-ui,sans-serif';
      g.fillText('存在缺失(' + bridged.length + ')', mx + 4 * dpr, my - 4 * dpr);
    }
    /* 箭头落在离子点 7.5px 之外：压着选中环就读不出"这枚是我点的"与"这枚是链上的" */
    var t = Math.max(0.35, 1 - (7.5 * dpr) / L), s = 1 - t;
    var hx = s * s * a[0] + 2 * s * t * cx + t * t * b[0];
    var hy = s * s * a[1] + 2 * s * t * cy + t * t * b[1];
    var tx = 2 * s * (cx - a[0]) + 2 * t * (b[0] - cx), ty = 2 * s * (cy - a[1]) + 2 * t * (b[1] - cy);
    var tl = Math.sqrt(tx * tx + ty * ty) || 1; tx /= tl; ty /= tl;
    var ah = 7 * dpr;
    g.beginPath();
    g.moveTo(hx + tx * ah, hy + ty * ah);
    g.lineTo(hx - ty * ah * 0.62 - tx * ah * 0.35, hy + tx * ah * 0.62 - ty * ah * 0.35);
    g.lineTo(hx + ty * ah * 0.62 - tx * ah * 0.35, hy - tx * ah * 0.62 - ty * ah * 0.35);
    g.closePath(); g.globalAlpha = LCH_AA; g.fillStyle = LCH_COL; g.fill();
    n++;
  }
  if (c.stubMissing && c.stubMissing.length) {
    for (i = 0; i < c.stubMissing.length; i++) {
      var ps = scr[nOf(c.stubMissing[i])]; if (!ps) continue;
      g.globalAlpha = 0.9; g.strokeStyle = LCH_COL; g.lineWidth = 1.3 * dpr; g.setLineDash([4 * dpr, 3 * dpr]);
      g.beginPath(); g.moveTo(ps[0], ps[1]); g.lineTo(ps[0] - 24 * dpr, ps[1] - 18 * dpr); g.stroke();
      g.setLineDash([]);
      g.fillStyle = LCH_COL; g.font = (10 * dpr) + 'px system-ui,sans-serif';
      g.fillText('存在缺失(' + c.missingNames.length + ')', ps[0] - 26 * dpr, ps[1] - 22 * dpr);
    }
  }
  g.globalAlpha = 1;
  return n;
}
/* 一句话给页脚/按钮用：这条链有几级、有没有断在"图上没这枚"的地方。 */
function chainNote() {
  var c = ensureChain();
  if (!st.chain) return '追溯链：关';
  if (!st.sel) return '追溯链：开';
  var missInfo = (c && c.missingNames && c.missingNames.length) ? '·存在缺失(' + c.missingNames.length + ')' : (c && c.orphan ? '+' + c.orphan + '缺' : '');
  if (!c || !c.ed.length) return '追溯链：开（无现存父边' + missInfo + '）';
  var lv = 0; for (var k in c.deep) if (c.deep[k] > lv) lv = c.deep[k];
  return '追溯链：开（' + Object.keys(c.deep).length + '枚·' + lv + '级' + missInfo + '）';
}

function draw1(fr) {
  var w = cv.width, h = cv.height, i;
  clear(w, h);
  var pad = 26 * devicePixelRatio, band = h * 0.16, base = h * 0.86;   /* §E432 用户 10-08：仍然遮挡 ⇒ 继续下移（0.78 → 0.86）*/   /* §E431 用户 10-08：整幅往下挪（底下本来空着）*/
  /* E399 DS（用户 10-08：「现在拉范围只会硬切，你直接改成随时顶满两头就行」+「加一个根据时间排序的选项」）：
   *   ① 排位只在**当前画得出来的那批**（VIS）里做 ⇒ 范围一拉就**顶满两头**，不再留一串空位（硬切）。
   *   ② sortBy='time' 时按**训出时刻**排（与 F 名次并存的一个开关）。 */
  var ord = []; for (i = 0; i < N; i++) ord.push(i);
  if (st.sortBy === 'time') ord.sort(function (a, b) { var ta = P[a].ts || '', tb = P[b].ts || ''; return ta < tb ? -1 : (ta > tb ? 1 : 0); });
  else ord.sort(function (a, b) { return Fv(P[b]) - Fv(P[a]); });   /* §E617 桌形是全局口径 ⇒ 这一行自己就会跟着 st.ftab 换，不需要第三态 */
  var ordV = ord.filter(function (k) { return VIS[k]; });
  g.strokeStyle = st.dim; g.lineWidth = 1;
  g.beginPath(); g.moveTo(pad, base); g.lineTo(w - pad, base); g.stroke();
  g.fillStyle = st.dim; g.font = (12 * devicePixelRatio) + 'px system-ui,sans-serif';
  g.fillText(st.sortBy === 'time' ? '训出时刻（旧 → 新）→' : ('名次（当前可见集内 · 已顶满两头 · ' + (st.ftab === 'long' ? '长程桌 F' : '默认桌 F') + '）→'), pad, base + 46 * devicePixelRatio);
  g.fillText('纵轴 = F = X̄₄ + T·S（X̄₄ = 四格加权 excess · F 越高越好）：' + (st.goodTop ? '越高 = 越好，贴基线 = 最差' : '贴基线 = 最好（冠军在底），越高 = 越差'), w * 0.34, band - 10 * devicePixelRatio);
  scr = new Array(N);
  var dx = (w - 2 * pad) / Math.max(1, ordV.length - 1);
  for (i = 0; i < ordV.length; i++) {
    var d = P[ordV[i]], x = pad + i * dx, y = base - u01(Fv(d), fr) * (base - band);
    /* §E338 批次过滤：横轴是**名次**（不是时间），所以隐藏某一批会在这条带上留下空位 ——
     *   这是对的：空位本身就说"这些名次被那一批占着"。scr 仍按名次下标落，命中表不会错位。 */
    scr[ordV[i]] = [x, y];
    var al = alphaOf(d);
    /* 718 根柱子挤在 1500px 里会糊成一整块（第一版就是这样）⇒ 只给冠军/被点选的家族画茎，其余留点。
       注意别写成 al > 0.5：没高亮时 al 恒为 1，那个条件等于"全都画"。 */
    if (isShipped(d) || st.hi[gk(d)]) {
      g.globalAlpha = al * 0.55;
      g.strokeStyle = colOf(d, fr); g.lineWidth = (isShipped(d) ? 1.6 : 0.8) * devicePixelRatio;
      g.beginPath(); g.moveTo(x, base); g.lineTo(x, y); g.stroke();
    }
    g.globalAlpha = al;
    /* ⚠ 一维这条带**故意不跟"半径 = 名次"**（与地图/谱系/三维不同）：这里横轴已经是名次本身，
     *   901 枚挤在 1500px（间距 1.7px）⇒ 再按名次放大到 5.6px 会把整条带糊成一块，
     *   而"名次"这件事在这张图上已经由横轴表达了，重复编码只会损失可读性。*/
    /* 11-07 修：原来这里按 d.lin（**任何**血统标签）定大小 ⇒ 2.0 的「代3臂产物」13 枚、1.8 的「旧槽位冠军」16 枚
     *   全被画成大号点，看起来像「历代上槽」；而地图/谱系/三维三处用的是 d.sh（真进过活槽），页内自检也只量那三处。
     *   现在 1D 跟它们同一条判据（E349 的两档规则：上过线一档 / 没上过线一档）。 */
    var rr1 = (d.sh ? 5.8 : 2.6) * st.size;
    g.beginPath(); g.arc(x, y, rr1, 0, 6.284); g.fillStyle = colOf(d, fr); g.fill();
    if (isShipped(d) && al > 0.5) { g.strokeStyle = st.ink; g.lineWidth = 1.4; g.stroke(); }
    /* §E590 池层环（与 drawTree/drawMap 同一件事）：**这一条是补的 bug** —— 10-12 把页内自检搬到 mode=1d 上跑，
     *   量到"两帧差分 0 颗像素"⇒ 池环在 1D 视图里**整层不存在**，而池档正是"这枚玩家会不会遇到"的身份信息。
     *   判据没写错（它就是在量"这个视图里画没画"），错的是我只在两个视图里画了环。 */
    if (d.pt && POOL_COL[d.pt]) { g.globalAlpha = Math.max(0.55, Math.min(1, al * 0.95)); g.strokeStyle = POOL_COL[d.pt];
      g.lineWidth = 1.7 * devicePixelRatio;
      g.beginPath(); g.arc(x, y, rr1 + 3.7 * st.size, 0, 6.284); g.stroke(); }
    if (d.id === st.sel) { g.globalAlpha = 1; g.strokeStyle = '#ffd166'; g.lineWidth = 2 * devicePixelRatio;
      g.beginPath(); g.arc(x, y, rr1 + 5 * devicePixelRatio, 0, 6.284); g.stroke(); }
    /* 分解条：蓝 = Hp（线上口径夺1率），黄 = T·S（广度）。谁靠哪一头站在这上面一眼可见。
       §E314（口径随尺走）：纵轴位置已经是 X̄₄ + T·S，蓝条画的就是 X̄₄（同一把尺的两个分解项），
       那正是本仓反复踩的"图上画一个数、旁边一行另一个口径的数"。*/
    /* 11-07 exam4 单尺：蓝条 = X̄₄（四格加权 excess，可为负 ⇒ 钳 0 画，精确值在提示行） */
    var hh = Math.max(0, X4(d) || 0), ss = st.T * d.S, tot = hh + Math.abs(ss) || 1;
    var bh = 9 * devicePixelRatio;
    g.globalAlpha = al * 0.9;
    g.fillStyle = '#4c9ff5'; g.fillRect(x - dx * 0.42, base + 8 * devicePixelRatio, Math.max(1, dx * 0.84 * hh / tot), bh);
    g.fillStyle = '#f2c94c'; g.fillRect(x - dx * 0.42 + Math.max(1, dx * 0.84 * hh / tot), base + 8 * devicePixelRatio, Math.max(1, dx * 0.84 * Math.abs(ss) / tot), bh);
    g.globalAlpha = 1;
  }
  drawChain();   /* §E763：一维带上这条链是"名次之间那一级训练关系"——横向间距不表示先后，所以箭头必须自己说方向 */
  labelReset(); g.fillStyle = st.ink;
  var ls = labelSet();
  for (i = 0; i < ls.length; i++) { var p = scr[ls[i].i]; if (!p) continue;
    putLabel(labOf(P[ls[i].i]), p[0], p[1], mustLabel(P[ls[i].i]), true, ls[i].i); }
  g.fillStyle = st.dim; g.font = (12 * devicePixelRatio) + 'px system-ui,sans-serif';
  g.fillText('一维：位置 = ' + (st.sortBy === 'time' ? '训出时刻' : (st.ftab === 'long' ? '长程桌 F 名次' : 'F 名次')) + '（下方蓝条 = X̄₄ 四格加权 excess（' + WSTR() + '），黄条 = T·S）· 悬停看明细 · 点一枚 = 选中（点空白取消）· 点家族图例可高亮', pad, h - 14 * devicePixelRatio);
}

/* §E332 把谱系图的**版式**（车道带 + 左栏家族名/统计 + 左右分界 + 日期竖线与刻度）烘成一张离屏画布。
 *   为什么要烘：立体态要把整张版式当**底图**贴到倾斜平面上（用户："把这个网格和标签当做地图模式的底图，
 *   然后仿照地图的模式做渲染，这样对应也好"）。前一版只把点抬起来、标签留在原地 ⇒ "右边的点进了 3D、
 *   左边的字还在 2D"，读不出谁属于谁。烘一次之后平面/立体共用同一张图、同一个矩阵 ⇒ 错位这件事在结构上不可能。
 *   ⚠ 页脚说明与 RUNNER-BASE 那条注**不进底图** —— 它们是轴饰，跟着相机转就没人读得了（§E314 同一个理由）。*/
var CHM = null;
/* ===== §E379 底图 = **一张纸**：这张函数里不许出现任何视图变换（WX/WY/TKX/TKY/TPX/TPY/PL 一律不进）=====
 *   为什么重写：原来这张纸是**带着当前缩放与平移烘出来的**，而纸里每个元素各自决定参不参与那套变换
 *   （日期线参与、家族名不参与、行带只参与纵向……）⇒ 用户要的"整张底图一起平移缩放"这句话在这套结构里
 *   根本写不出来，于是 §E351/§E369/§E377 每修一次都是在重投一次票，投错一个就是下一个 bug。
 *   现在：纸面坐标一次画完，视图变换只在**贴这张纸**与**算点的屏幕位置**两处施加，两者读同一个 PS ⇒ 结构上不可能各走各的。
 *   日期步长是唯一的例外：它按当前横轴倍率现算（字不能糊成一坨），但**只有步长真的变了才重烘**（步长进缓存键，倍率不进）。 */
/* E395 DS（谱系图去位图 · 步1）：绘制体独立出来，位图/矢量两条路共用同一份代码（「不要修完又变坏」的结构保证）。 */
/* §E656 行带的灰度：改成按**与当下底色的 L* 差**给（用户 10-19 实测指出 SDR 下灰行几乎与黑行同色）。
 *   原来这一格写死 rgba(255,255,255,.028) —— 一层"往透明纸上刷 2.8% 白"的洗色，抬多少**取决于纸后面是什么**，
 *   所以四档底色的分离度各走各的。无头 Chrome 2560x1600 截图像素实测（改前 / 改后，ΔL* 按 CIE L* 算）：
 *     纯黑 #05070d：黑行 rgb(5,7,13) ‖ 旧灰行 rgb(11,13,19) ⇒ ΔL* **1.74** ‖ 新灰行 rgb(21,23,29) ⇒ ΔL* **5.83**
 *     深蓝 #0f1522：黑行 rgb(15,21,34) ‖ 旧灰行 rgb(21,27,40) ⇒ ΔL* **2.87**  ‖ 新灰行 rgb(27,33,46) ⇒ ΔL* **5.84**
 *     浅底 #e6ebf5：旧档**整条带子根本不出现**（837 行扫描线上只有一种颜色）‖ 新灰行 rgb(213,218,228) ⇒ ΔL* **6.00**（朝暗走）
 *   ⇒ 1 个 L* 约等于刚能看见，旧值贴着阈、再经显示链路低端那一段就归零（用户此前在 HDR 下分得开，是那条 tone-map
 *     把低电平抬高的假象）。现在带子是**不透明色**，落点由 BAND_DL 这一个数说了算，与纸后面是什么无关。
 * ⚠ 10-19 变异实测过：BAND_DL 设到 60 ⇒ 灰行亮到 rgb(156,162,175)、比左栏统计行的字还亮，而页内自检全套仍然全绿。
 *   页内那条 inkLeft 的 150 门槛拦不住它 —— 带子横贯整行，被当成「最左边的墨」时两帧都返回
 *   x=0，位移差仍然是 80px ⇒ 断言照样过。⇒ 10-20 起代码里有了上界（下面 BAND_DL_MAX）；
 *   10-21 起**页内自检有一条行为腿**（§E338 末尾那条"行带亮度"，判四档 ΔL* ∈ [1,12.5] 且旋钮调到 60 仍被钳）：
 *   调回不设上界、或把上界改成 60，都会红。 */
var BAND_DL = 6;
/* v1.7.124（用户 10-20 拍板「加上界 + 一条门」）：这个旋钮原来**没有任何上界** —— 10-19 变异实测设到 60 时
 *   灰行亮到 rgb(156,162,175)、比左栏统计行的字还亮。上界取 **12**：与底色的 L* 差 ≈12 已经在 8 位色深里明显可读，
 *   再往上就进入「比正文还亮」那一档。下界 1（0 等于关掉行带，那是另一个开关）。 */
var BAND_DL_MIN = 1, BAND_DL_MAX = 12;
function __clampDl(v) { var n = Number(v); if (!isFinite(n)) return BAND_DL; return Math.max(BAND_DL_MIN, Math.min(BAND_DL_MAX, n)); }
function srgbL(v) { var s = v / 255, l = s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  return l <= 0.008856 ? 903.3 * l : 116 * Math.pow(l, 1 / 3) - 16; }
function lSrgb(L) { var l = L <= 7.9916 ? L / 903.3 : Math.pow((L + 16) / 116, 3);
  var s = l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, Math.round(s * 255))); }
function rgbOf(c) { var h = String(c || '000000'); if (h.charAt(0) === '#') h = h.slice(1);
  if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
  return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
function bandFillFor(bg) {
  var c = rgbOf(bg), L = 0.2126 * srgbL(c[0]) + 0.7152 * srgbL(c[1]) + 0.0722 * srgbL(c[2]);
  var __bdl = __clampDl(BAND_DL);   /* v1.7.124：**唯一使用点过钳**（上界 12） */
      var dlt = lSrgb(L < 50 ? L + __bdl : L - __bdl) - lSrgb(L);
  /* 三通道同一个增量 ⇒ 深蓝/石板这些非中性底色不会把带子偏成灰白，档色线索留在字与点上 */
  function cl(v) { return Math.max(0, Math.min(255, v + dlt)); }
  return 'rgb(' + cl(c[0]) + ',' + cl(c[1]) + ',' + cl(c[2]) + ')'; }
function paintChrome(t, w, h, fams, rowH, padL, padT, padB, tmin, tmax, X, ff, dayStep) {
  /* ===== v1.8.34（用户 10-24：「放大缩小的时候字体会跟着拉伸，容易变成很诡异的情况」）=====
   *   这张纸上的字原来跟着"纸面 → 屏幕"那道仿射**各向异性**地长，而那台相机是横纵分开的
   *   （§E314：滚轮管横轴、Shift+滚轮管纵轴）⇒ 只滚横轴时家族名被拉成 3 倍宽 1 倍高，只按 Shift 就反过来。
   *   现在：字号只跟**两个倍率里较小的那个**等比长（S = min(a, d)），日期刻度那一排再夹一道
   *   min(1, S)（用户：「坐标轴的字可以偏小但不能偏大」）。
   *   落点仍然走原仿射 ⇒ 页内那条"左栏与数据走同一个矩阵"量的是位移，一个字都不必改。
   *   装箱/溢出判断**不动**（仍按纸面名义字号量）⇒ 换行结果与缩放档无关：屏幕上那一格变宽时字不会
   *   趁机多装一行，所以"字变大了"这件事只剩等比那一种可能，页内那条新判据才读得干净。
   *   ⚠ 只在矩阵**正交**（无剪切/旋转）时换成等比：立体态要的就是字躺在倾斜那块板上
   *     （用户 10-24 点名"切换到立体投影旋转的时候不用改，保持目前紧贴图片的投影剪切"）⇒ 那一路照旧走纸面坐标。 */
  var M = (t.getTransform ? t.getTransform() : null);
  var FLATX = !!M && Math.abs(M.b) < 1e-9 && Math.abs(M.c) < 1e-9 && M.a > 0 && M.d > 0;
  var SZ = FLATX ? Math.min(M.a, M.d) : 1;
  function put(txt, x, y, size, capUnit) {
    if (!FLATX) {
      /* §E826（用户 10-27：「现在又变成分别缩放了」）：立体态**保留倾斜**（用户 10-24 点名"字要躺在倾斜的板上了"），
       *   但字号不再被横纵两个倍率各拉一遍：把两个基向量**各自归一化到同一长度 s=min(|colX|,|colY|)**，
       *   方向不变（剪切/旋转还在）、长度统一；锚点用 (x·lx/s, y·ly/s) 落回真 M(x,y)。
       *   ⇒ 与正交分支同一条规则（字号只跟 min 倍率；轴字 capUnit 再夹 min(1,·)），只是多保留板子的方向。 */
      var lx = Math.sqrt(M.a * M.a + M.b * M.b) || 1, ly = Math.sqrt(M.c * M.c + M.d * M.d) || 1;
      var s0 = Math.min(lx, ly), s = capUnit ? Math.min(1, s0) : s0;
      t.save();
      t.setTransform(M.a / lx * s, M.b / lx * s, M.c / ly * s, M.d / ly * s, M.e, M.f);
      t.font = ff(size);
      t.fillText(txt, x * lx / s, y * ly / s);
      t.restore();
      return;
    }
    var s = capUnit ? Math.min(1, SZ) : SZ;
    t.save(); t.setTransform(1, 0, 0, 1, 0, 0);
    t.font = (size * devicePixelRatio * s) + 'px system-ui,sans-serif';
    t.fillText(txt, M.a * x + M.e, M.d * y + M.f);
    t.restore();
  }
  t.font = ff(11);
  for (i = 0; i < fams.length; i++) {
    var f = fams[i], mem = P.filter(function (d, mi) { return d.fam === f && VIS[mi]; });
    var nOk = mem.filter(function (d) { return RSUBJ(d) === 1; }).length, nCh = mem.filter(isEverChamp).length;
    var bestVal = Math.min.apply(null, mem.map(function (d) { return d.rk != null ? d.rk : 999999; }));
    var best = bestVal < 999999 ? bestVal : '—';
    t.fillStyle = i % 2 ? bandFillFor(st.bg) : 'rgba(255,255,255,.0)';
    t.fillRect(0, padT + i * rowH, w, rowH);
    /* E396 DS：名字优先（最多 2 行），装得下才在第二行带计数 —— 不硬塞、不溢出。
     *   ⚠ 装箱与"装得下"都按**纸面名义字号**量（与改前逐字同一把尺）⇒ 换行结果与缩放档无关，
     *   而画出来那个字号由 put 走等比，所以"字变宽了"这件事只剩等比那一种可能，页内那条判据才读得干净。 */
    var maxW = padL - 24 * devicePixelRatio;
    var full = famSummary(famLab({ fam: f })) || ('家族 ' + f);
    t.fillStyle = st.ink; t.textAlign = 'right'; t.font = ff(9);
    /* §E826（用户 10-27「家族13的排版也出问题了」）：名字**只占一行**（超宽用 '…' 收），第二行永远留给计数。
     *   原来允许名字占 2 行 ⇒ 长标签（家族 13）把计数挤没、而且第二行会压到底部日期刻度那一排。
     *   完整标签仍在悬停提示里（E396 原话："完整串在悬停提示里"）。 */
    var ls = wrapLabel(t, '家族 ' + f + ' · ' + full, maxW, 1);
    put(ls[0], padL - 12 * devicePixelRatio, padT + i * rowH + rowH * 0.36, 9, false);
    var cnt = mem.length + ' 枚 · 过线' + (RLONG() ? '(长程)' : '(在册)') + ' ' + nOk + ' · 冠军 ' + nCh + ' · 最好名次 ' + best;
    t.fillStyle = st.dim; t.font = ff(9);
    if (ls[1]) put(ls[1], padL - 12 * devicePixelRatio, padT + i * rowH + rowH * 0.82, 9, false);
    else if (t.measureText(cnt).width <= maxW) put(cnt, padL - 12 * devicePixelRatio, padT + i * rowH + rowH * 0.82, 9, false);
    t.font = ff(11);
  }
  t.textAlign = 'left';
  t.fillStyle = st.dim;   /* 日期刻度那一排（put 只管字体与落点，颜色留在这里给）*/
  t.strokeStyle = 'rgba(159,176,204,.22)'; t.lineWidth = 1;
  t.beginPath(); t.moveTo(padL - 6, 0); t.lineTo(padL - 6, h); t.stroke();
  for (var tt2 = Math.ceil(tmin / dayStep) * dayStep; tt2 <= tmax; tt2 += dayStep) {
    var xx = X(tt2);
    t.strokeStyle = 'rgba(159,176,204,.16)'; t.lineWidth = 1;
    /* 线仍然只画在数据区里（画进左栏就是脏），**字只要在这张纸上就必须画** ——
     *   §E377 那句"9/14 往左的分度消失"根因不在这道门上，在"门读的是屏幕坐标而平移是屏幕空间的"那一层：
     *   纸与数据现在同进同退，这道门就变回它本来的意思（纸内的版式规则）。 */
    if (xx >= padL - 6) { t.beginPath(); t.moveTo(xx, padT); t.lineTo(xx, h - padB); t.stroke(); }
    put(new Date(tt2).toISOString().slice(5, 10), xx + 3, h - padB + 16 * devicePixelRatio, 10, true);
  }
}
function treeChrome(w, h, fams, rowH, padL, padT, padB, tmin, tmax, X, ff, dayStep, SS) {
  var c = document.createElement('canvas'); c.width = Math.round(w * SS); c.height = Math.round(h * SS);
  var t = c.getContext('2d'); t.setTransform(SS, 0, 0, SS, 0, 0);
  paintChrome(t, w, h, fams, rowH, padL, padT, padB, tmin, tmax, X, ff, dayStep);
  return c;
}

/* ⑤ §E304 谱系图：**行 = 家族（按最早 ts 排，所以从上往下就是时间推进）**，横轴 = 训练时刻。
/* ⑤ §E304 谱系图：**行 = 家族（按最早 ts 排，所以从上往下就是时间推进）**，横轴 = 训练时刻。
 *   为什么需要它：二维/三维那张图回答"这枚长什么样"，回答不了"哪一次方法改动把 F 抬上去了"——
 *   后者要的是 (家族 × 时间) 的排布，而且必须能看见**热启动父**这条血统边。
 *   颜色恒为 F（行已经把家族表达了，再按家族上色就是重复编码）；绿环 = 过线，墨环 = 历代冠军。
 *   ⚠ 血统边只有 133/717 枚能连上：「hotstartFrom」是**权重哈希** —— 这段注释里不能出现反引号：本文件的整段 JS
 *     注释里出现反引号会把字符串截断（第一版就是这么崩的 SyntaxError）⇒ 这段以后统一用「」而不是反引号。
 *     父往往是"当时的现役冠军"、那一枚后来被覆写没留档 ⇒ 81% 的包共用同一个查无此人的祖先 d13d3c85（这条本身就是个结论）。*/
/* ===== §E673 线条"真对数叠加"的累加器与色调映射表（用户 10-20 下午：「试一下做真对数叠加的线条显示（好像要用啥GL缓冲区来着）」）=====
 *   为什么这张表能代替"把密度压进每条线的属性"：Canvas 的 source-over 是**透射率相乘**，
 *   所以叠了若干层之后的 A 满足 1−A = Π(1−αi) ⇒ 光密度 D = −ln(1−A) = Σ −ln(1−αi) **逐像素相加、与顺序无关**。
 *   这就是字面上的"对数叠加"，而且它发生在像素上而不是在线上 ⇒ 一条线不会"因为蹭到密格就整条被拉暗"，
 *   也不会有沿程渐变（旧法律那 5 个 stop 按曲线参数算、却用弦上的 createLinearGradient 铺色，弯边根本对不齐）。
 *   色调映射的形状是**量出来定的**：目标是"孤立一条线的墨与旧法律的全 alpha 持平"，而密处只许按压缩增长。
 *   旧法律靠"把密处每条线压暗"做到过"堆比单线还淡"（实测 Δ墨 68 vs 93）—— 真累加**做不到那一件事**（累加只会变深），
 *   所以换成一条比纯对数还缓的曲线：ink = EK·(ln(1+n))^EP，解 EK=0.3625 ‖ EP=0.53 使
 *   n=1 → .30 ‖ n=10 → .56 ‖ n=50 → .75 ‖ n=200 → .87（纯对数 EP=1 时 n=50 已 1.14 ⇒ 直接顶满，那就是"糊成板"）。
 *   ⚠ 累加器是 **8 位画布** ⇒ D 顶到 a=254 就取不回来：按 ELA1=0.06 折算约 n≈90 条当量之后进入平台
 *     （表现是"不再更黑"，不是"糊成一块板"）。要越过这条上界就得换**浮点累加缓冲**（WebGL2 的 RGBA16F + 加法混合，
 *     本目录 gl-mesh.js 那套后端已经为"壳"开过这条路）⇒ 本班先把法律换对并留好 A/B 闸，GL 缓冲留给看图之后的第二次决定。
 *   开关只走 hash（#elaw=log|attr）：**不加下拉** —— 浮层面板面积有闸（§E671 实测把图例加长就顶红 15% 那条）。 */
var ELA1 = 0.06, ELA2 = 0.12, ELK = 0.3625, ELP = 0.53, ELCAP = 0.9961;
var ECV = null, ELUT = null;
function edgeLut() {
  if (ELUT) return ELUT;
  var d1 = -Math.log(1 - ELA1), L = new Uint8Array(256);
  for (var a = 0; a < 256; a++) { var A = a / 255; if (A > ELCAP) A = ELCAP;
    var n = (-Math.log(1 - A)) / d1;                     /* n = 折算成"几条单线"的当量 */
    L[a] = Math.round(255 * Math.min(1, ELK * Math.pow(Math.log(1 + n), ELP))); }
  ELUT = L; return L;
}
function edgeCtx(w, h) {
  if (!ECV) { ECV = document.createElement('canvas'); ECV.width = w; ECV.height = h; }
  else if (ECV.width !== w || ECV.height !== h) { ECV.width = w; ECV.height = h; }   /* 改尺寸会重置画布状态 ⇒ 调用方每次自己赋 lineWidth */
  return ECV.getContext('2d', { willReadFrequently: true });   /* 每帧要 getImageData：不声明这个，Chrome 会走 GPU 回读那条慢路 */
}
function drawTree(fr) {
  var w = cv.width, h = cv.height, i;
  clear(w, h);
  /* §E312/§E314 谱系图相机 = **横纵分开**（用户："改成横纵轴分别缩放的版本，类似经典统计图缩放"）
   *   滚轮 = 横轴（时间）‖ Shift+滚轮 = 纵轴（家族行）‖ 各自以光标为锚。
   *   两轴独立之后，"把 22 行拉开好读"和"把某一天那批点拉开看散度"是两件事，不必再互相绑架
   *   （旧版单一 tK 下想把行拉开就会把时间轴也吹出画布，反之亦然）。
   *   ⚠ 点半径**不跟缩放**（经典统计图就是这个约定：放大是为了分开位置，不是为了把点吹大）；
   *     只有左栏家族名跟纵轴长（行高了，字不跟着长就读不出那是同一行）。*/
  var fams = [], fset = {};
  /* §E338 用户 ①「家族太多了，加一个按钮只展示当前批次」：行表**按当前批次现算**，
   *   切到一批就只剩这一批碰过的家族（实测 09-28 那批 6 行 vs 全库 24 行 ⇒ 行带从 29px 涨回 100+px，
   *   左栏那两行字不再互相压）。冠军行永远保留（分界参照物不能被批次切没）。 */
  for (i = 0; i < N; i++) if ((P[i].fam || P[i].famTop) && VIS[i] && !fset[P[i].fam]) { fset[P[i].fam] = 1; fams.push(P[i].fam); }
  fams.sort(function (a, b) { return a - b; });
  LASTFAMS = fams.slice();   /* §E448 交给页内判据：窗口切到"家族 0 一行里一枚都没有"时，像素上读不到行序了，
                                 但行表本身就是"谁排在最上面"这件事的主语 ⇒ 判据可以退到这一层，而不是整条跳过 */
  var tmin = Infinity, tmax = -Infinity;
  for (i = 0; i < N; i++) { if (!VIS[i]) continue; var tv = Date.parse(P[i].ts); if (isFinite(tv)) { if (tv < tmin) tmin = tv; if (tv > tmax) tmax = tv; } }
  if (!(tmax > tmin)) { g.fillStyle = st.dim; g.fillText('没有可用的 ts ⇒ 谱系图画不了（要 lineage.tsv）', 30 * devicePixelRatio, 60); return; }
  fitTpad(); var padL = TPAD.l, padR = 26 * devicePixelRatio, padT = TPAD.t, padB = 66 * devicePixelRatio;
  var rowH = (h - padT - padB) / fams.length, X = function (tv) { return padL + (tv - tmin) / (tmax - tmin) * (w - padL - padR); };
  /* §E377 缩放**以数据区左上角为支点**（不是画布原点）‖ §E379 这套 WX/WY 从此**只在两个地方用**：
   *   贴那张纸的仿射、以及算每枚点的屏幕位置 —— 纸本身不带它（原来纸是带着它烘的，于是"哪些元素参与"
   *   变成逐元素的投票，这就是修一个坏一个的根）。支点用**挤行之前的** TPAD.t：
   *   下面那行抬升带会就地加 padT，若拿它当支点，同一档 tKy 在平面/立体下会锚到两个地方。 */
  var TKX = st.tKx, TKY = st.tKy, TPX = st.tX, TPY = st.tY;
  var WX = function (x) { return TPAD.l + (x - TPAD.l) * TKX + TPX; },
      WY = function (y) { return TPAD.t + (y - TPAD.t) * TKY + TPY; };
  var ff = function (n) { return (n * devicePixelRatio) + 'px system-ui,sans-serif'; };   /* §E379 纸面字号不乘 TKY：放大由贴纸那一步负责 */
  /* §E333 立体要**上面留一条抬升带**：不然最上面几家的点一抬就顶出画布（它们本来就在顶上）。
   *   做法 = 把整张地板往下挤 LIFT·T3，行距按剩下的空间重排 ⇒ 行仍然全在画布内，
   *   而"原地上升"有了去处。挤完 padT/rowH 就是立体版的那张版式，底图与点共用同一套 ⇒ 不会错位。*/
  var LIFT = (h - padT - padB) * 0.22;
  /* §E469 记下**挤行之前**的布局：边的密度网格要建在这一层上（只随数据/窗口/批次变，不随相机变）。
   *   拿挤行之后的 padT/rowH 去建网格 ⇒ 转视角时行被压缩、格子整体换档，一条线的 alpha 会跳
   *   （实测偏航 +0.05rad 跳 0.207，def-31 从 0.300 掉到 0.093）= 用户点的"旋转时抽搐"。 */
  var padT0 = padT, rowH0 = rowH;
  if (st.elev > 1e-4) { padT += LIFT * st.elev; rowH = (h - padT - padB) / fams.length; }
  var KS = 1;   /* §E314 点半径不跟缩放（经典统计图约定）—— 保留这个名字是因为下面两处按它算半径 */
  /* §E379 日期步长按**当前横轴倍率**现算：恒为 1 天时缩到 0.57 实测 13px 一格压 34px 宽的字 ⇒ 糊成一坨。
   *   目标是屏幕上至少隔 46 CSS px 一根 ⇒ 倍率越小步长越大（1 → 2 → 5 → 7 天）。
   *   ⚠ 只有**步长真的变了**才重烘那张纸（步长进缓存键，倍率不进）⇒ 拖动与连续缩放不会每帧重画版式。 */
  var DAY = 86400000, pxD = (w - padL - padR) / ((tmax - tmin) / DAY) * TKX;
  var dayStep = DAY * (pxD >= 46 * devicePixelRatio ? 1 : pxD >= 23 * devicePixelRatio ? 2 : pxD >= 12 * devicePixelRatio ? 5 : 7);
  /* ===== §E332 → §E379 底图 = 一张**纸面坐标**的离屏画布（车道带 + 左栏家族名/统计 + 分界 + 日期竖线与刻度）=====
   *   用户裁定：「把这个网格和标签当做地图模式的底图，然后仿照地图的模式做渲染」+ 10-07「网格当做底图整体进行平移缩放」。
   *   平面按仿射贴、立体按同一台相机贴，点用**同一个 PS** ⇒ 点与它那一行的名字必然对齐，
   *   因为两者出自同一张纸、同一个矩阵。 */
  var SS = Math.max(1, Math.min(2, TKX));
  /* §E656：st.bg 必须进这张纸的缓存键 —— 行带现在跟着底色算（见 bandFillFor），不进就等于"换底色但纸不重烘"，
   *   带子会停在旧底色上。原来它是白 alpha、与底色无关，所以漏了也没现形。 */
  var ck = [w, h, fams.join(','), tmin, tmax, st.ink, st.dim, st.bg, devicePixelRatio,
    st.elev.toFixed(3), st.batch, NVIS, st.flo.toFixed(3) + ',' + st.fhi.toFixed(3), Math.round(dayStep / DAY), SS.toFixed(2)].join('|');
  if (!CHROMEVEC && (!CHM || CHM.k !== ck)) CHM = { k: ck, c: treeChrome(w, h, fams, rowH, padL, padT, padB, tmin, tmax, X, ff, dayStep, SS) };
  var T3 = st.elev, uc = w / 2, vc = h / 2, cb = cam();   /* E352 DS: 相机基 cb（与地图同一套） */
  /* ===== §E369 → §E377 立体态**不再有任何形式的"把整张图塞进窗口"**（用户："看的很难受，把这个东西去掉"）=====
   *   §E369 为消掉"上下左三面截断"加了一层"包围盒等比缩小 + 居中"。缩小被点名撤掉之后，**居中也必须一起撤**：
   *     ox = (w - bw)/2 - x0 里的 x0 随平移线性移动 ⇒ 居中公式把平移量**原样抵消**，
   *     立体态下左键拖动整个不起作用（"拉不回来"就是这么来的，比截断更难受）。
   *   现在 PL 就是相机投影本身：转到刁钻角度真的会溢出画布，但那是可操作的（平移能拉回来，判据②钉着），
   *   而默认立体视角（SOLID）由判据①保证"一打开就是完整的图"。
   *   §E369 的另一半仍然成立：平面态那道 clip 已撤；FLAT 相机下投影 == 恒等 ⇒ 二维那张图逐像素不变。 */
  function PL(u, v, z) {
    var a = u - uc, bb = v - vc;
    return [uc + a * cb.r[0] + bb * cb.r[1], vc + a * cb.u[0] + bb * cb.u[1] - (z || 0)]; }
  /* §E333 立体 = **原地上升**，不是把地板压扁。用户两张截图点名的病：上一版借地图那台相机（pit 0.72 ⇒ 行方向
   *   只剩 cos = 0.66 的高度），24 行被挤成一条横带，格内抖动又被我挪去横方向 ⇒ 比二维更挤。
   *   现在：地板按二维那张版式贴（行方向最多按 tTilt 轻微压扁），点沿**屏幕纵轴**抬起，每枚留一根立柱接回自己那一格。
   *   T3=0 ⇒ cos(0)=1、错切 0、抬升 0 ⇒ 逐字等于二维；TH/SH 只由右键拖动给，默认 0。*/
  /* E352 DS：PL 原来只做 tTilt/tShear 仿射 ⇒ 谱系图没有旋转。换成正交相机投影（与地图同一套 cam()）。
   *   默认 th=-pi/2, ph=pi/2 ⇒ r=[1,0,0]、u=[0,1,0] ⇒ 退化成 [u, v-z]，与旧版逐像素相同。
   *   树里所有几何（地板四角/棋子/立柱/标签/scr[] 命中表）都经过 PL ⇒ 换它即全部同步。
   *   §E369：PL 的定义挪到上面去了（拟合要先算包围盒），并且外面多包了一层 fit —— **这里不要再声明一遍**
   *   （函数声明会提升，重复声明的那一份会**静默覆盖**前一份 ⇒ 拟合白做）。 */
  /* §E351 DS（用户 10-06：「平移的时候坐标轴并不跟着动」）：地板（轴文字烘在 CHM.c 里）原样贴 (0,0)-(w,h)，**没走 WX/WY**；而棋子的落点走的是 WX(X(tv))（含 tKx/tKy/tX/tY）⇒ 棋子跟着平移、地板和轴不走。
   *   修法：地板角点也走同一套映射（分母仍是 w/h，因为源画布就是 w×h）⇒ 地板/轴与棋子**永远同一套变换**。 */
  /* §E351 更正（DS 10-06 第二版）：地板角点**回到裸画布坐标** —— treeChrome 里 x 已经走过 WX（见日期刻度的 xx），
   *   这里再走一遍 WX/WY 等于把平移用了两次 ⇒ 日期刻度 2×、表格 1× ⇒ 错位（用户实测）。真正的绑定见 treeChrome 里日期刻度那一行。 */
  /* §E379 **一个矩阵两处用**：PS(纸面坐标) = 相机投影 ∘ 视图变换。
   *   地板用它贴（下面那三个角点），点/立柱/血统边/标签也用同一个 PS ⇒ "整张底图跟着一起平移缩放"
   *   这句话现在是结构事实，不是每次改动要逐元素重新投票的口头承诺。 */
  function PS(x, y, z) { return PL(WX(x), WY(y), z || 0); }
  var q0 = PS(0, 0), qX = PS(w, 0), qY = PS(0, h);
  g.save();
  g.setTransform((qX[0] - q0[0]) / w, (qX[1] - q0[1]) / w, (qY[0] - q0[0]) / h, (qY[1] - q0[1]) / h, q0[0], q0[1]);
  /* E395 DS（用户 10-08）：网格修好了但改成位图 ⇒ 缩放发虚、字被糊扭。改成矢量直画：
   *   这里上下文已设好「纸面 → 屏幕」仿射，paintChrome 就在纸面坐标里画 ⇒ 字与线在最终分辨率上栅格化。
   *   两条路共用 paintChrome ⇒ 不会变成两套版式；旧路径留在 #chrome=bmp。 */
  if (CHROMEVEC) { g.save(); paintChrome(g, w, h, fams, rowH, padL, padT, padB, tmin, tmax, X, ff, dayStep); g.restore(); }
  else { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(CHM.c, 0, 0, CHM.c.width, CHM.c.height, 0, 0, w, h); }
  g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
  var FR3 = fRange();
  g.save();
  /* §E369 那道 clip(padL-5) 已撤；§E379 连"画完数据再回贴左栏"那一步也一起撤了 ——
   *   左栏现在是纸的一部分，与数据同进同退，不存在"点滑进左栏把名字糊住"这一说（要糊一起糊）。 */
  /* 血统边（画在点底下，免得盖住点）*/
  /* 每枚的落点 = 纸上那一格 (x,y)（**与底图逐字同一套坐标**，含格内纵向抖动）+ 按 F 抬起来的 z。
   *   高度用**线性** min-max，不用 §E330 那套按秩铺色 —— 秩是"颜色要能分开"的读法，几何要的是量的比较。
   *   ⚠ 格内抖动（同一秒训出的一撮）**两态都留在纵方向**：上一版把它挪去横方向，正逢地板被压扁 ⇒ 一撮点全叠成一条横线。
   *   立体态反而要它：同一格里纵向散开一点才好观察（用户点名）。*/
  var pos = {}, base = {}, pap = {};
  /* 谱系行内纵向排布（取代原先纯哈希随机抖动）：
   *   1) 按跨行权重父/子方向把「只接上方家族」的节点放行上侧、「只接下方家族」的节点放行下侧；
   *   2) 做 4 轮确定性重心松弛（同行父子拉直、跨行邻点贴近对应上下缘）；
   *   3) 对同一家族行内时间相近（<0.012×图宽）的点做轻度纵向排斥并钳回 [-0.48, +0.48]，避免重叠且不串行。 */
  var JIT = new Array(N);
  (function () {
    var famRow = {}, idIdx = {};
    for (var fi = 0; fi < fams.length; fi++) famRow[fams[fi]] = fi;
    for (var ii = 0; ii < N; ii++) { idIdx[P[ii].id] = ii; JIT[ii] = 0; }
    var nbrs = new Array(N);   // 每节点邻接表：[对方索引, 对方行差sign (-1上/0同/+1下), 权重]
    for (ii = 0; ii < N; ii++) nbrs[ii] = [];
    var addEdge = function (a, b, w) {
      if (a < 0 || b < 0 || a === b || !VIS[a] || !VIS[b]) return;
      var ra = famRow[P[a].fam], rb = famRow[P[b].fam];
      if (ra === undefined || rb === undefined) return;
      var sgn = rb > ra ? 1 : (rb < ra ? -1 : 0);
      nbrs[a].push([b, sgn, w]);
      nbrs[b].push([a, -sgn, w]);
    };
    for (ii = 0; ii < N; ii++) {
      if (!VIS[ii]) continue;
      var dm = P[ii];
      if (dm.pof && dm.psrc !== 'distill-v3' && dm.psrc !== 'distill-v7' && idIdx[dm.pof] !== undefined) addEdge(idIdx[dm.pof], ii, 1.0);
      if (dm.pof2 && idIdx[dm.pof2] !== undefined) addEdge(idIdx[dm.pof2], ii, 0.8);
      if (dm.pof3 && idIdx[dm.pof3] !== undefined) addEdge(idIdx[dm.pof3], ii, 0.8);
    }
    // 初值：有跨行连接按上下方向落位；纯同行节点保留轻微确定性散开作为打破对称的种子
    for (ii = 0; ii < N; ii++) {
      if (!VIS[ii] || P[ii].famTop) { JIT[ii] = 0; continue; }
      var nb = nbrs[ii], up = 0, dn = 0;
      for (var k = 0; k < nb.length; k++) {
        if (nb[k][1] < 0) up += nb[k][2];
        else if (nb[k][1] > 0) dn += nb[k][2];
      }
      var seed = (((ii * 2654435761) % 1000) / 1000 - 0.5) * 0.22;
      if (up + dn > 0) JIT[ii] = ((dn - up) / (up + dn)) * 0.42 + seed * 0.35;
      else JIT[ii] = seed * 2.2;
    }
    // 4 轮重心松弛：跨行邻点作为 ±0.48 边界锚，同行邻点拉向彼此当前纵向位置
    var nextJ = new Array(N);
    for (var it = 0; it < 4; it++) {
      for (ii = 0; ii < N; ii++) {
        if (!VIS[ii] || P[ii].famTop) { nextJ[ii] = 0; continue; }
        var nbs = nbrs[ii];
        if (!nbs.length) { nextJ[ii] = JIT[ii]; continue; }
        var sum = 0, ws = 0;
        for (var j = 0; j < nbs.length; j++) {
          var o = nbs[j][0], sg = nbs[j][1], wt = nbs[j][2];
          var tgt = sg === 0 ? JIT[o] : (sg * 0.48);
          var wEff = sg === 0 ? wt * 1.15 : wt * 1.35;
          sum += tgt * wEff; ws += wEff;
        }
        var blended = ws > 0 ? (JIT[ii] * 0.25 + (sum / ws) * 0.75) : JIT[ii];
        nextJ[ii] = blended < -0.48 ? -0.48 : (blended > 0.48 ? 0.48 : blended);
      }
      for (ii = 0; ii < N; ii++) JIT[ii] = nextJ[ii];
    }
    // 同时间窗口轻微纵向排斥，防止重叠
    var byRow = {};
    for (ii = 0; ii < N; ii++) {
      if (!VIS[ii] || P[ii].famTop) continue;
      var tv2 = Date.parse(P[ii].ts); if (!isFinite(tv2)) continue;
      var r0 = famRow[P[ii].fam]; if (r0 === undefined) continue;
      (byRow[r0] || (byRow[r0] = [])).push([ii, tv2]);
    }
    var xTol = (tmax - tmin) * 0.012;
    for (var rk in byRow) {
      var arr = byRow[rk];
      if (arr.length < 2) continue;
      for (var p2 = 0; p2 < 2; p2++) {
        arr.sort(function (a, b) { return JIT[a[0]] - JIT[b[0]] || a[1] - b[1]; });
        for (var a = 0; a < arr.length; a++) {
          var ia = arr[a][0], ta = arr[a][1];
          for (var b = a + 1; b < arr.length; b++) {
            var ib = arr[b][0], tb = arr[b][1];
            if (Math.abs(tb - ta) > xTol) continue;
            var gap = JIT[ib] - JIT[ia];
            if (gap < 0.16) {
              var push = (0.16 - gap) * 0.5;
              JIT[ia] = Math.max(-0.48, JIT[ia] - push);
              JIT[ib] = Math.min(0.48, JIT[ib] + push);
            }
          }
        }
      }
    }
  })();
  function PT(i) {
    var d = P[i], tv = Date.parse(d.ts); if (!isFinite(tv)) return null;
    if (!VIS[i]) return null;      /* §E338 批次过滤：不在当前批次 ⇒ 不落格、不连线、不进命中表 */
    var ri = fams.indexOf(d.fam); if (ri < 0) return null;
    /* 旧槽位冠军的合成行不抖动：它是“排最上面”的参照行，抖动会让它的中位 y 与下一行
     * 只差几个像素，页内判据（旧包行中位必须比其余家族行最小中位高 10px）就会假红。 */
    var jit = d.famTop ? 0 : JIT[i];
    /* 旧槽位合成行额外上移 12px：家族行压缩后它与下一行的中位差会掉到 <10px，页内判据要的是“明确在最上面”。 */
    var topLift = d.famTop ? -12 * devicePixelRatio : 0;
    var px = X(tv), py = padT + (ri + 0.5) * rowH + jit * rowH * 0.78 + topLift;   /* **纸面坐标**（§E379：与底图同一套，视图变换交给 PS） */
    var uf = Math.max(0, Math.min(1, (Fv(d) - FR3[0]) / ((FR3[1] - FR3[0]) || 1)));
    return [PS(px, py, uf * LIFT * T3), PS(px, py, 0),
            [px, padT0 + (ri + 0.5) * rowH0 + jit * rowH0 * 0.78 + topLift]];   /* 第三项 = 挤行之前的纸面点（§E469 密度建在那一层）*/
  }
  for (i = 0; i < N; i++) { var q = PT(i); if (!q) continue; pos[P[i].id] = q[0]; base[P[i].id] = q[1]; pap[P[i].id] = q[2]; }
  if (T3 > 0.02) {   /* 立柱：把"浮在多高"接回底图上那一格，否则立体里读不出它属于哪一行 */
    g.strokeStyle = 'rgba(159,176,204,.20)'; g.lineWidth = 1;
    for (i = 0; i < N; i++) { var pb = pos[P[i].id], gb = base[P[i].id];
      if (!pb || !gb || Math.abs(pb[1] - gb[1]) < 1.5) continue;
      g.beginPath(); g.moveTo(gb[0], gb[1]); g.lineTo(pb[0], pb[1]); g.stroke(); } }
  /* ===== §E467 边的透明度按**局部密度**压（用户 10-08：「线连太多了之后还是有点太糊了，调整一下透明度或者考虑一下连线透明度叠加时使用对数叠加」）=====
   *   固定 .30 在 726 条上必然糊：n 条重叠的等效不透明度是 1-(1-.3)^n，10 条就 0.97 ⇒ 扇根与主带整块成板。
   *   而"板"没有信息量 —— 它只说"这里很多"，读者要的是"能数出几条、各自往哪儿去"。
   *   现在的法律：**拐点 + 反比归一** —— 先把"哪些边经过哪个格子"栅格进一张粗网格（格 = 22 CSS px），
   *   每条边沿曲线取 5 个位置的格子线数 d，alpha = 基准 × min(1, ED0 / d)（地板 EMIN），**一条边一次 stroke**（渐变 strokeStyle）。
   *   为什么不是字面的"对数相加"：量过，它压不住这块板。按 基准/(1+ln d)^1.5 时最密那一格（523 条）单段只到 .041，
   *   而一个像素上仍压着 ~40 段 ⇒ 1-(1-.041)^40 = 81% 照样到顶；更要紧的是对数律把**中等密度**（一格 9~32 条）也一并压暗
   *   （实测那一段的中位墨从 131 掉到 67），这就是用户接着说的"单根线看不见了"。拐点律在 d ≤ 25 时**一字不改全 alpha**，
   *   只在真堆里按 1/d 收，使那格的总墨量有界。
   * §E467a 中间一版被当场否掉（「现在线条重合的部分反而出现了中断」）：那条边切 8 段、按段密度**分桶批量 stroke** ⇒
   *   同一条线在不同桶里以不同 alpha 落笔、桶又按 alpha 升序画 ⇒ 亮段压在暗段上 = 肉眼可见的断口。
   *   教训：分桶是省 stroke 的手段，**不能拿它改单条线的连续性**；连续性现在由 §E467b 那条判据钉住。
   *   三个常数是量出来的（判据自己报的读数，窗 = 最密那一格 ±40px，那一格压着 523 条线）：
   *     ED0=8 ⇒ 到顶 436→20、有墨 790→754、d=9~32 那档中位墨 67（太暗）‖ **ED0=25 ⇒ 到顶 436→26（6%）、有墨 765（97%）、d=9~32 中位墨 131**
   *     地板 .03 只管"埋在堆里那一段"：一条 1px 线满量程墨 ≈ 221，alpha 低于 .03 就落到 6.6 墨以下 = 肉眼与判据同时看不见。
   *   ⚠ 网格每帧重算（平移/缩放会改密度）；代价 = 726×5 次算术 + 726 次 stroke + 3630 次 addColorStop（与改动前同量级）。
   *     ELOG=0 是页内那两条判据自己用的对照组（固定 alpha），不是给用户的开关。 */
  var EA0 = 0.30, ED0 = 25, EMIN = 0.03, EGRID = Math.max(10, Math.round(22 * devicePixelRatio));
  var NINF = 0   /* §DS②：路径推断来源的父边条数（与槽位接替/倒挂同型）*/
var NBACK = 0; NEDG = 0; NCHAIN = 0; NSOUP = 0; NSOUP1 = 0; NSOUP2 = 0; NSOUP3 = 0; NSELF = 0;
  EDGR = { n: 0, segs: 0, amin: 1, amax: 0, hub: null, hubn: 0, probe: [], inked: 0, shortLiftMax: 0, longLiftMax: 0, capS: 0 };
  if (st.edges !== 'off') {
    /* 谱系图父边二次贝塞尔向上抬升按两点距离平滑饱和：近点小拱避免尖刺，超长跨行/跨时段连线受 cap 上限封顶不爆表；
     * 纸面密度网格使用不含缩放因子 TKY 的 edgeCapP，保持 §E469 平移/缩放/偏航下透明度不跳档。 */
    var edgeCapS = Math.min(rowH * 1.35 * TKY, 110 * devicePixelRatio, h * 0.20);
    var edgeCapP = Math.min(rowH0 * 1.35, 110 * devicePixelRatio, h * 0.20);
    EDGR.capS = edgeCapS;
    function edgeCtrl(a, b, cap, track) {
      var dx = b[0] - a[0], dy = b[1] - a[1], dist = Math.sqrt(dx * dx + dy * dy);
      var s = dist * 0.72;
      var lift = (s > 0 && cap > 0) ? (s * cap) / (s + cap) : 0;
      if (track) {
        if (dist <= 12 * devicePixelRatio && lift > EDGR.shortLiftMax) EDGR.shortLiftMax = lift;
        if (lift > EDGR.longLiftMax) EDGR.longLiftMax = lift;
      }
      return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - lift];
    }
    var EL = [];
    for (i = 0; i < N; i++) { var dd = P[i]; if (!dd.pof || !pos[dd.id] || !pos[dd.pof]) continue;
      /* 自父不是父：pof === id 时 pa 与 pb2 是同一个坐标 ⇒ 下面那条二次贝塞尔的控制点被抬到
       * 「中点 − rowH·0.5」，画出来就是用户 11-05 指认的"某个点的父节点垂直向上、什么都不指向"。
       * 来路是 lineage-g3-build.mjs 用产物 meta 的 hotstartFrom 回解父时，蒸馏根那枚的 seedpack
       * 指向了它自己的输出（WIDEFIX-s7）⇒ 生成器侧已加守卫，这里再挡一道：任何来路的自环都不许上桌。 */
      if (dd.pof === dd.id) { NSELF++; continue; }

      /* §E373 连线开关：'off' 一条不画；'hash' 只画**父身份可证**那一级（哈希 / 种子文件同权重）。
       *   §E378 的接替边 psrc='slot-chain' 在 'hash' 档**不画**（它不是血统）。
       *   ⚠ 原来这一档写的是 「psrc !== 'hash'” ⇒ 连 「hash-emb”（§E464 那批靠"嵌入后身份"才对上的）都不画，
       *     与同一文件里"实线 = hash / hash-emb"的分级自相矛盾；这次一起收进来。 */
      if (st.edges === 'hash' && dd.psrc !== 'hash' && dd.psrc !== 'hash-emb' && dd.psrc !== 'seedpack-wid') continue;
      var bq = backOf(dd), cq = dd.psrc === 'slot-chain', sq = dd.psrc === 'soup';
      /* 蒸馏教师属于训练手段/属性（统一记在详情卡 teacher），不画成权重血统连线，避免全库近百条蒸馏线形成蜘蛛网。 */
      if (dd.psrc === 'distill-v3' || dd.psrc === 'distill-v7') continue;
      /* §E490 融合粒的**两根父边同色**（用户 10-08：「让两根融合线都用同一个颜色。可以用红色的和蓝色区分开」）：
       *   原来第一父走普通淡蓝、只有第二父是紫 ⇒ 读起来像"一枚热启动 + 一枚额外说明"，
       *   而事实是这两条边**是同一种关系**（这枚 = 这两粒的权重平均）。所以两条一起换红、一起实线。
       *   优先级仍是 倒挂 > 接替 > 融合 > 普通：倒挂那条是"守卫漏了来路"的报警色，不能被融合盖掉。
       *   ⚠ 计数挪到 kind **定完之后**，而且数的是 kind 本身：原来写的是「if (sq) NSOUP1++」，
       *     那量的是"这枚的来路是融合"，不是"这条边真被画成红色" ⇒ 把 kind 改回 0 它照样 +1，
       *     页内那条腿就变成一台只会回显条件的假仪器（本仓"回显生效值"那条老规矩；牙口实测过这一层）。 */
      /* §2026-10-08 DS（用户转 Claude 复核：「实线 = 有哈希为证的血缘，虚线 = 从路径推断出来的」）：
       *   kind 0 原来没有区分来源 ⇒ 把"实线"收紧为**只有 hash / hash-emb**（有哈希为证）；
       *   其余来源（seedpack / arm / slot-at-time）与倒挂假边一样走**长虚线**（kind 1 的既有样式）。
       * §2026-10-09 §E555 把这条分级修准了一格（用户 08:5x：「你昨天刚训练的怎么会不确定父节点」）：
       *   「train-3p” 写进包里的父只有 「EPIRUS_SEEDPACK”（路径）没有 「hotstartFrom”（哈希）⇒ 今晚 271 枚连同 K2/D4a 全被画成虚线，
       *   读起来像"父是谁不知道"，而**父节点从来是确定的**，不确定的只是证据级别。
       *   「lineage.mjs” 现在会把那条路径指向的文件算一遍权重指纹、与图上节点的指纹比：**相等 ⇒ psrc=seedpack-wid**
       *   （同名不同权重那种假父边会被这一步否掉，正是 §E330/§E367 的病）⇒ 与 hash 同级画实线；
       *   不等/读不到 ⇒ 留在 「seedpack”，继续虚线。**这一级不等于哈希级**：哈希是训练服务自己记的，这条是 runner 的环境变量 + 事后核权重，
       *   所以图例与页脚都写成"父身份可证（哈希 / 种子文件同权重）"，不写成"哈希为证"。 */
      var _idenBacked = (dd.psrc === 'hash' || dd.psrc === 'hash-emb' || dd.psrc === 'seedpack-wid' || dd.psrc === 'slot-wid');
      /* §2026-10-08 DS②（用户：「黄虚线比蓝线还显眼…灰点线又太虚…既然这两个都是不能完全确定的类型，
       *   你就统一成一种线，能见度跟蓝线差不多或略低」）：**三类不确定合一个 kind** ——
       *   倒挂假边(bq) / 槽位接替边(cq) / 路径推断(seedpack·arm·slot-at-time) 全部 = kind 1（淡蓝虚线）。 */
      if (!_idenBacked && !cq && !bq && !sq) NINF++;   /* §DS②②：路径推断来源（seedpack/arm/slot-at-time）—— 别把槽位接替也算进来 */
      var kind = (sq ? 3 : (_idenBacked ? 0 : 1));
      if (bq) NBACK++; if (cq) NCHAIN++; if (kind === 3) { NSOUP++; NSOUP1++; }
      var pa = pos[dd.pof], pb2 = pos[dd.id];
      /* §E469 每条边同时带**纸面坐标**（papA/papB）：密度网格建在那一层上，而不是建在投影后的屏幕上。
       *   屏幕空间网格 = 平移 1px 就可能整体换格 ⇒ 一条线的 alpha 离散跳档（实测偏航 0.05rad 跳 0.27，
       *   0.030→0.300 差十倍）= 用户点的"平移旋转时抽搐"。纸面网格只随布局（窗口/尺寸）变，不随视图变。 */
      var ua = pap[dd.pof], ub = pap[dd.id];
      EL.push([pa, pb2, edgeCtrl(pa, pb2, edgeCapS, 1),
        kind ? 0.62 : EA0, kind, dd.id, ua, ub,
        ua && ub ? edgeCtrl(ua, ub, edgeCapP, 0) : null]); }
    /* ===== §E487/§E490 融合粒的**第二父边**（kind=3，与第一父同色同线型：红、实线）=====
     *   融合粒天生有两个父（tools/soup-pack.mjs 把每粒来源的 wid 写进包 meta，lineage.mjs 反查成节点），
     *   两条边是同一种关系 ⇒ 同色（用户 10-08：「让两根融合线都用同一个颜色。可以用红色的和蓝色区分开」）。
     *   'hash' 档不画它（这一档只画包自己 hotstartFrom 里那份哈希；融合父不是哈希级来路）。 */
    for (i = 0; i < N; i++) { var d2 = P[i]; if (!d2.pof2 || !pos[d2.id] || !pos[d2.pof2]) continue;
      if (st.edges === 'hash') continue;
      var q2a = pos[d2.pof2], q2b = pos[d2.id], v2a = pap[d2.pof2], v2b = pap[d2.id];
      NSOUP++; NSOUP2++;
      EL.push([q2a, q2b, edgeCtrl(q2a, q2b, edgeCapS, 1),
        0.62, 3, d2.id, v2a, v2b,
        v2a && v2b ? edgeCtrl(v2a, v2b, edgeCapP, 0) : null]); }
    /* 三粒融合的第三父边（kind=4，同红、实线；用户 11-12：三包融合就画三条线） */
    for (i = 0; i < N; i++) { var d3 = P[i]; if (!d3.pof3 || !pos[d3.id] || !pos[d3.pof3]) continue;
      if (st.edges === 'hash') continue;
      var q3a = pos[d3.pof3], q3b = pos[d3.id], v3a = pap[d3.pof3], v3b = pap[d3.id];
      NSOUP++; NSOUP3++;
      EL.push([q3a, q3b, edgeCtrl(q3a, q3b, edgeCapS, 1),
        0.62, 4, d3.id, v3a, v3b,
        v3a && v3b ? edgeCtrl(v3a, v3b, edgeCapP, 0) : null]); }
    NEDG = EL.length; EDGR.n = NEDG;
    /* 网格尺寸按**纸面**范围算：纸面 = 未经 PS 投影的那一层（X() 与行高都在 device px 上），
     *   所以范围就是 w×h，格子仍是 22 CSS px 一档 —— 只是原点不跟着平移走。 */
    var GW = Math.max(1, Math.ceil(w / EGRID)), GH = Math.max(1, Math.ceil(h / EGRID));
    var GC = new Int16Array(GW * GH);
    function PCIX(px, py) {   /* 纸面坐标 → 格子（越界一律夹到边上，与旧版屏幕网格同一套处理）*/
      return Math.min(GH - 1, Math.max(0, Math.floor(py / EGRID))) * GW + Math.min(GW - 1, Math.max(0, Math.floor(px / EGRID))); }
    for (var e = 0; e < EL.length; e++) {
      var A0 = EL[e][6] || EL[e][0], B0 = EL[e][7] || EL[e][1], C0 = EL[e][8] || EL[e][2], sn = {};
      for (var s = 0; s <= 8; s++) { var tt = s / 8, it = 1 - tt;
        var qx = it * it * A0[0] + 2 * it * tt * C0[0] + tt * tt * B0[0];
        var qy = it * it * A0[1] + 2 * it * tt * C0[1] + tt * tt * B0[1];
        var ci = PCIX(qx, qy);
        if (!sn[ci]) { sn[ci] = 1; GC[ci]++; } } }
    var hi = 0; for (var c2 = 0; c2 < GC.length; c2++) if (GC[c2] > GC[hi]) hi = c2;
    EDGR.hubn = GC[hi];
    EDGR.hub = PS((hi % GW + 0.5) * EGRID, (Math.floor(hi / GW) + 0.5) * EGRID, 0);   /* 交回屏幕坐标，判据要按像素开窗 */
    /* ⚠ 一条边**一次 stroke**（§E467a：上一版把每条边切成 8 段、按段的密度分桶批量 stroke ⇒
     *   同一条线在不同桶里以不同 alpha 落笔，桶又按 alpha 升序画 ⇒ 亮段压在暗段上面，
     *   重合处出现肉眼可见的**断口**（用户 10-08 10:5x 直接否掉：「这版不行，现在线条重合的部分反而出现了中断」）。
     *   分桶是省 stroke 的手段，不能拿它去改单条线的连续性 —— 连续性优先，回到 726 次 stroke。 */
    g.lineWidth = 1 * devicePixelRatio;
    /* §E673 两条法律共用这一段的几何与探针，只在"落在哪张画布、alpha 怎么定"上分岔：
     *   'log'（默认）= 每条线**静态 alpha**，画进离屏累加器，循环结束后逐像素过对数表再合成回来；
     *   'attr'（旧）= 沿线 5 格查密度、alpha = 基准×min(1,ED0/d)、渐变 strokeStyle，直接画在主画布。 */
    var ELOG_ON = (st.elaw !== 'attr'), EX = null;
    if (ELOG_ON) { EX = edgeCtx(w, h); EX.clearRect(0, 0, w, h); EX.lineWidth = 1 * devicePixelRatio; }
    var GT = ELOG_ON ? EX : g;
    for (var e2 = 0; e2 < EL.length; e2++) { var A2 = EL[e2][0], B2 = EL[e2][1], C2 = EL[e2][2], bs = EL[e2][3], kd = EL[e2][4];
      /* §E467c 密度取在**曲线沿线的五个位置**上，一次 stroke 画完（渐变 strokeStyle）：
       *   上一版把整条边取一个均值 ⇒ 一条长线只要蹭到扇根那一格，整条被拉到地板（用户 10-08 11:0x：
       *   「这一版密集处确实好了，但是单根线看不见了」）。均值这件事在"根密尾疏"的边上必然冤枉尾段。
       *   渐变仍是**一次落笔** ⇒ 不会有 §E467a 那种分桶断口；密处压到地板、疏处回到全 alpha。 */
      var ST5 = [0, 0.25, 0.5, 0.75, 1], AL5 = [], col3 = (kd === 3 || kd === 4) ? '248,81,73' : (kd === 1 ? '104,168,214' : '120,200,255');
      var PA2 = EL[e2][6] || A2, PB2 = EL[e2][7] || B2, PC2 = EL[e2][8] || C2;
      for (var s2 = 0; s2 < 5; s2++) {
        var t0 = ST5[s2], i0 = 1 - t0;
        var mx = i0 * i0 * PA2[0] + 2 * i0 * t0 * PC2[0] + t0 * t0 * PB2[0];
        var my = i0 * i0 * PA2[1] + 2 * i0 * t0 * PC2[1] + t0 * t0 * PB2[1];
        var mi = PCIX(mx, my);
        var dn = GC[mi] > 1 ? GC[mi] : 1;
        var al2 = ELOG_ON ? (kd === 1 ? ELA2 : ELA1) : (ELOG ? bs * Math.min(1, ED0 / dn) : bs);
        if (!ELOG_ON && al2 < EMIN) al2 = EMIN;   /* 地板只管"埋在堆里的那一段"；疏处的 alpha 由自己那一格的密度决定 */
        if (al2 < EDGR.amin) EDGR.amin = al2; if (al2 > EDGR.amax) EDGR.amax = al2;
        AL5.push(al2); }
      EDGR.segs++;
      /* §E467b 探针：EPROBE 是"每几条留一条"的步长（页内两条判据设的，平时 0 = 不收）。
       *   沿同一条曲线取 40 个点，每个点带上"它自己那一格压了几条线" ⇒ 判据能分清
       *   "埋在堆里所以淡"与"在空地上还看不见"（后者才是用户点的病）。
       * §E555（10-09 早上这条红了，查出来的根因在这里）：**探针只收实线**（kind 0 身份可证的父边 ‖ kind 3 融合红线）。
       *   虚线在下面一句按设计 setLineDash([4,4]) ⇒ 每 4px 就有一段"没墨"，而这条判据数的是"连续 ≥3 个采样点没墨"
       *   ⇒ 拿虚线去量它，量到的是**虚线自己的间隔**，不是 §E467a 那种"边被切成不同 alpha 的段"的病。
       *   为什么以前没红：步长 = 边数 / 24，边数一变，被抽中的那 24 条就换一批（10-09 加进 63 枚代表之后
       *   抽到一条 'arm' 级虚线 B5-10-71 就当场红）。**改的是采样范围，不是阈值。** */
      if (EPROBE && (!kd || kd === 3 || kd === 4) && e2 % EPROBE === 0 && EDGR.probe.length < PROBE_MAX) { var pp = [];
        for (var u = 0; u <= 39; u++) { var tu = u / 39, iu = 1 - tu;
          var ux = iu * iu * A2[0] + 2 * iu * tu * C2[0] + tu * tu * B2[0];
          var uy = iu * iu * A2[1] + 2 * iu * tu * C2[1] + tu * tu * B2[1];
          /* 像素读在屏幕上取，密度问的是**同一个参数 t 上的纸面点**（法律用的就是这一层的格子）*/
          var vx = iu * iu * PA2[0] + 2 * iu * tu * PC2[0] + tu * tu * PB2[0];
          var vy = iu * iu * PA2[1] + 2 * iu * tu * PC2[1] + tu * tu * PB2[1];
          pp.push(ux, uy, GC[PCIX(vx, vy)]); }
        EDGR.probe.push({ pts: pp, al: AL5[2], al5: AL5.slice(), id: EL[e2][5] }); }
      if (!ELOG_ON) { var gr = g.createLinearGradient(A2[0], A2[1], B2[0], B2[1]);
        for (var s3 = 0; s3 < 5; s3++) gr.addColorStop(ST5[s3], 'rgba(' + col3 + ',' + AL5[s3].toFixed(3) + ')'); }
      /* §E363 倒挂边（父的 ts 晚于子）虚线 + 琥珀；§E378 接替边点线 + 灰：连的都是"槽位接替"，不是谁生了谁。
       *   §E487 融合的第二父边（kd=3，紫）**走实线**：它是一条真血统（这枚确实是那两枚的平均），
       *   只是"不是热启动" —— 用颜色分辨就够了，再加虚线会让人读成"这条更不可信"。 */
      GT.save();
      if (kd && kd !== 3 && kd !== 4) GT.setLineDash([4 * devicePixelRatio, 4 * devicePixelRatio]);   /* §DS②：只留一种虚线 */
      /* §E673 新法律：**一条线一个静态 alpha**（沿程不渐变 ⇒ 你点的"一根长线不同位置亮度不同"从根上去掉；
       *   密不透的差别交给累加之后的那张对数表按**像素**处理，而不是按"这条线蹭到了哪一格"处理）*/
      GT.strokeStyle = ELOG_ON ? ('rgba(' + col3 + ',' + AL5[0].toFixed(3) + ')') : gr;
      GT.beginPath(); GT.moveTo(A2[0], A2[1]); GT.quadraticCurveTo(C2[0], C2[1], B2[0], B2[1]); GT.stroke();
      GT.restore(); }
    if (ELOG_ON && EX) {   /* 累加完了才压暗：逐像素 A → 对数表里的墨，再一次性合成回主画布 */
      var EIM = EX.getImageData(0, 0, w, h), EPX = EIM.data, ELT = edgeLut(), NHIT = 0;
      for (var q4 = 3; q4 < EPX.length; q4 += 4) { var av4 = EPX[q4]; if (av4) { EPX[q4] = ELT[av4]; NHIT++; } }
      EX.putImageData(EIM, 0, 0);
      EDGR.inked = NHIT;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(ECV, 0, 0); g.restore(); }
    if (!ELOG_ON) g.strokeStyle = 'rgba(120,200,255,' + EA0.toFixed(2) + ')'; }
  /* §E464 这里原来是 §E442 那台「RUNNER-BASE 锚 + 467 条灰雾边」—— 它建在 §E314 的一条**错判**上：
   *   那遍 hunt 只按「文件里那份数组」的哈希找 d13d3c85，而训练服务记父时用的是**嵌入成 v7 之后**那份数组的
   *   指纹（FEAT_S 123→213 ⇒ 3337→5689 ⇒ 哈希必变）⇒ 找不着就判成「盘上无此包」。
   *   现在 lineage.mjs 一枚包同时索引两个身份，584 枚的父直接解析到图上的真节点 SLOT-e379c62c（标签 = v1.3.57），
   *   边走普通热启动父边 ⇒ 锚、灰雾、那句「盘上无此包 · 非血统」全部删掉（留着就是一段永不执行的代码 + 一句假话）。
   *   ⚠ "runner 恒拷同一份 BASE ⇒ 81% 共父不是演化收敛"这条读法警告仍然成立，它挪到页脚第二行去说。 */
  scr = new Array(N);
  for (i = 0; i < N; i++) { var d = P[i], p = pos[d.id]; if (!p) continue; scr[i] = p;
    if (NOPTS) continue;   /* §E451 落点表照记（判据要按位置取样），只跳过"画"这一步 */
    var al = alphaOf(d); g.globalAlpha = al;
    var rr = dotR(d, TKX);
    g.beginPath(); g.arc(p[0], p[1], rr, 0, 6.284);
    g.fillStyle = colOf(d); g.fill();
    if (d.archived && al > 0.25) {
      g.save(); g.setLineDash([2.2 * devicePixelRatio, 2 * devicePixelRatio]);
      g.strokeStyle = st.ink; g.lineWidth = 1.1 * devicePixelRatio; g.stroke();
      g.restore();
    }
    if (isShipped(d) && al > 0.5) { g.strokeStyle = st.ink; g.lineWidth = 1.4; g.stroke(); }
    if (RSUBJ(d) === 1 && al > 0.3) { g.globalAlpha = al * 0.72; g.strokeStyle = '#39d98a'; g.lineWidth = 1.15 * devicePixelRatio;
      g.beginPath(); g.arc(p[0], p[1], rr + 2.2 * st.size, 0, 6.284); g.stroke(); }   /* §E677 环 = 当前桌形那把闸过了 */
    g.globalAlpha = 1;
  }
  labelReset();
  drawLabels2D();
  /* 池层与选中/对比环放在点填充及标签之后叠加，避免密簇（如 fam=24 右端）的邻点填充与标签描边压掉池环；仍保留 §E590 选中/对比压在池环之上 */
  if (!NOPTS) {
    for (i = 0; i < N; i++) { var d = P[i], p = scr[i]; if (!p || !(d.pt && POOL_COL[d.pt])) continue;
      var al = alphaOf(d), rr = dotR(d, TKX);
      g.globalAlpha = Math.max(0.55, Math.min(1, al * 0.95)); g.strokeStyle = POOL_COL[d.pt];
      g.lineWidth = 1.7 * devicePixelRatio;
      g.beginPath(); g.arc(p[0], p[1], rr + 3.7 * st.size, 0, 6.284); g.stroke();
    }
    for (i = 0; i < N; i++) { var d = P[i], p = scr[i]; if (!p) continue;
      var isSel = d.id === st.sel, isCmp = !isSel && st.cmp.indexOf(d.id) >= 0;
      if (!isSel && !isCmp) continue;
      var rr = dotR(d, TKX); g.globalAlpha = 1;
      if (isSel) { g.strokeStyle = '#ffd166'; g.lineWidth = 2 * devicePixelRatio;
        g.beginPath(); g.arc(p[0], p[1], rr + 5 * devicePixelRatio, 0, 6.284); g.stroke(); }
      else { g.strokeStyle = '#7fd1ff'; g.lineWidth = 1.6 * devicePixelRatio;
        g.beginPath(); g.arc(p[0], p[1], rr + 3.4 * devicePixelRatio, 0, 6.284); g.stroke(); }
    }
    g.globalAlpha = 1;
  }
  g.restore();   /* §E314 数据层的裁剪到这里收口（点与点标签都不许滑进左栏）*/
  /* §E379 这里原来是"数据画完之后按同一仿射把左栏那一条回贴一遍"（§E377 加的，为了让点糊不住家族名）。
   *   撤掉：左栏现在是纸上的墨，与点同进同退，"糊住"这件事只能靠层序（纸在下、点在上）表达，
   *   而回贴做的事恰好相反 —— 它把纸的一条**盖回点上面**，于是往左平移时那一条看起来完全不动（用户 10-07 报的病）。 */
  g.fillStyle = st.dim; g.font = (12 * devicePixelRatio) + 'px system-ui,sans-serif';
  /* 页脚 = 轴饰，不进相机（同上：跟着放大 2.4 倍会直接掉出画布，"缩放 ×" 那个数也就永远看不到了）。
   *   §E331 这条串必须**量过宽度**再上屏：它是单行 fillText，画布不折行，超长就从右缘直接截掉 ——
   *   1600px 窗口实测被截在"左键拖动 = 平移"之前，交互提示整段看不见。所以只留别处没有的信息：
   *   颜色口径/绿环在右上图例里，这里不重复。*/
  var foot1 = '行 = 家族（按首次出现排，上→下即时间推进）· 横轴 = 训练时刻 · 点颜色 = ' + colorTitle() +
    (st.color === 'fam' ? '（可在左上角颜色框切换按 F / Arena / Δε 等重染）'
      : st.color === 'de' ? '（蓝=开探索掉分 ‖ 灰=0 ‖ 红=page更强）'
      : st.color === 'F' ? '（蓝 = 低 = 地板 → 红 = 高 = 好 ‖ 针 = 最强一批均值那一档 ‖ 它在库内第 ' + Math.round(incPct()) + ' 百分位）'
      : '（蓝低 → 红高 ‖ 灰 = 未测）');
  /* §E442 页脚拆**两行**（用户 10-08：「超级长的第二行就可以分成两行显示」）：第一行 = 这张图怎么读（行/轴/颜色口径），
   *   第二行 = 边与手势。⚠ 原来那个"量宽缩字"是**死代码**：先 measureText 算出该缩到几号，紧接着下一句又把字体写回 12px
   *   ⇒ 缩字从未生效，超长那行是被画布右缘**截掉**的（用户截图里"· 滚轮 = 横轴"整段看不见就是这件事）。 */
  var foot2 = (st.edges === 'off' ? '父边已关掉（开关在工具栏「连线」）' : '淡蓝实线 = 父身份可证（哈希 ‖ 种子文件同权重 ‖ 活槽期实录权重）· 淡蓝虚线 = 只按名字/时间推出来的（共画了 ' + NEDG + ' 条父边'
      + (st.edges === 'hash' ? ' ‖ 只身份可证那一级' : '') + '）') +
    /* §E378 接替边必须自己在图上说一句它是什么：它和血统边画在同一片地方，而两者的意思完全不同
       （'hash' 那一档不画它，所以那句计数跟着 NCHAIN 走，为 0 就整段不出现）*/
    (NCHAIN ? ' ‖ 不确定来源：路径/槽位时间轴推断 ' + NINF + ' + 槽位接替 ' + NCHAIN + ' + 倒挂 ' + NBACK + '，不是身份可证的血统' : '') +
    /* 自父边被挡掉的条数（用户 11-05 指认"有个点的父垂直向上什么都不指"）：为 0 就整段不出现，不许承诺图上没有的东西 */
    (NSELF ? ' ‖ 自环已剔除 ' + NSELF + ' 条（父解析成它自己，不是父边）' : '') +
    /* §E487：融合粒的第二父走紫色实线 —— 它是"两枚的权重平均"里的那一条，不是热启动 */
    (NSOUP ? ' ‖ 红线 = 融合父边 ' + NSOUP + ' 条（这枚 = 多粒的权重平均；第一/第二/第三父各自连一个父，不是热启动）' : '') +
    /* §E442：RUNNER-BASE 那批边现在**画得出来了**（收到时间轴最左那颗灰菱形），所以这句话从原来的"这条边上不画"
       改成说清它连的是什么。'hash'/'off' 两档不画 ⇒ 计数为 0 就整段不出现，不许承诺图上没有的东西。 */
    (NRBASE ? ' ‖ 另有 ' + NRBASE + ' 枚的父指针解析不到图上任何一枚（见页内那条血统边判据）' : '') +
    /* §E333 页脚是单行 fillText（画布不折行），所以两态**各说各的手势**而不是把两段接起来：
       立体态把"滚轮/Shift+滚轮/拖动"换成"右键压扁错切"—— 那三件在二维态已经说过，长度也就不会顶出右缘。
       （§E331 立体态必须自己说清"高度是哪把尺"：颜色按秩铺、几何仍是线性，不写就会被当成同一件事。画布不认 markdown ⇒ 这句里不许带 *）*/
    (T3 > 0.5 ? ' · 立体 = 原地按 F 抬起（与颜色的按秩铺色不同尺）· 立柱 = 回本行那一格 · 左键/单指 = ' + (curDragAct() === 'rot' ? '旋转' : '平移') + '（Alt+左键/双指可切换 · 右键亦可旋转）'
              : ' · 滚轮/双指 = 缩放 · Shift+滚轮 = 纵轴 · 拖动 = ' + (curDragAct() === 'rot' ? '旋转' : '平移')) +
    ' · 缩放 ×' + TKX.toFixed(2) + ' ‖ ×' + TKY.toFixed(2) +
    /* §E363：倒挂边的条数必须在图上自己说清，否则读图的人只会看到"现役生了两星期前的包" */
    (NBACK ? ' · ⛔ 时间倒挂的父边 ' + NBACK + ' 条 = 按路径反查"今天的槽主"造出来的假血统（lineage.mjs §E367 应已退回，出现即守卫漏了来路）' : '');
  /* §E431：底部小字从**页面最左侧**起（原来跟着 padL 缩进）‖ §E436：13px 偏大 ⇒ 12px。
   *   每行各自量宽：短了按 12px，长了才缩（缩到 9px 为止），不再出现"算完缩又写回原字号"那种死自适应。 */
  function footLine(txt, y) {
    g.font = (12 * devicePixelRatio) + 'px system-ui,sans-serif';
    var fw = g.measureText(txt).width / devicePixelRatio, avail = (w - 20) / devicePixelRatio;
    if (fw > avail) g.font = Math.max(9, Math.round(12 * avail / fw) * devicePixelRatio) + 'px system-ui,sans-serif';
    g.fillText(txt, 10 * devicePixelRatio, y); }
  /* §E331 图底三条字必须各占一行：日期刻度在 h − padB + 16（= h−50·dpr），页脚两行在 h−32 / h−14·dpr。
   *   §E442 删掉了原来那条琥珀色的「另有 N 枚的父 = RUNNER-BASE ⇒ 这条边上不画」—— 那批边现在画得出来了，
   *   它的话已经并进第二行（"灰雾 = RUNNER-BASE 覆写边 N 条…"），留两条反而逼着日期刻度与注挤在同一 y。 */
  footLine(foot1, h - 32 * devicePixelRatio);
  footLine(foot2, h - 14 * devicePixelRatio);
}
/* 场大于视口时限制平移以盖住视口；场较小时居中，不再把它强推到一侧。 */
function clampView(w, h, nb, bx, byy, cxp, cyp) {
  var kmin = Math.max((nb.px1 - nb.px0) / (0.90 * (nb.x1 - nb.x0)), (nb.py1 - nb.py0) / (0.86 * (nb.y1 - nb.y0)));
  if (st.k < kmin) st.k = kmin;
  if (st.k > 60) st.k = 60;
  var oxLo = w / 2 - (nb.x1 - cxp) * bx * st.k, oxHi = -w / 2 - (nb.x0 - cxp) * bx * st.k;
  var oyLo = h / 2 + (nb.y0 - cyp) * byy * st.k, oyHi = -h / 2 + (nb.y1 - cyp) * byy * st.k;
  st.ox = oxLo <= oxHi ? Math.max(oxLo, Math.min(oxHi, st.ox)) : (oxLo + oxHi) / 2;
  st.oy = oyLo <= oyHi ? Math.max(oyLo, Math.min(oyHi, st.oy)) : (oyLo + oyHi) / 2;
}

/* ---- ②③ 地图模式：平面（俯视）⇄ 立体（势阱）共用一台渲染器 ----
 *   elev ∈ [0,1]：0 = 纯平面地图（与旧二维逐像素同构），1 = 势阱（柱高 = F − F_min，地板 = 阱底平面）。
 *   平面态 = yaw −π/2 / pitch π/2 的相机特例 ⇒ 仿射地板退化成轴对齐贴图、立柱长 0。
 *   "无缝切换"不是跳页面：相机在 FLAT/SOLID 两个预设间插值 + 柱高从 0 长到 U（520ms 缓动）。*/
function drawMap(fr) {
  var w = cv.width, h = cv.height, i;
  clear(w, h);
  /* 视野按**截尾范围**拟合（默认视图不被离群点压扁），场位图按**全幅范围**铺 ⇒ 每枚点脚下都有地。
   *   基础比例尺（不含 st.k）先于建场算好：场的距离/淡出半径都按这套屏幕度量定义。*/
  /* 点云与底图共用统一比例：旋转时几何仍是正圆/正方；最小缩放档保留全点可见。 */
  var bs0 = Math.min(w / Math.max(1e-6, PV.x1 - PV.x0) * 0.93, h / Math.max(1e-6, PV.y1 - PV.y0) * 0.90), bx0 = bs0, by0 = bs0;
  ensureField('x2y2', bx0, by0);
  var nb = NBK[FL.key], cb = cam();
  var bx = bx0, byy = by0;
  var cxp = (nb.px0 + nb.px1) / 2, cyp = (nb.py0 + nb.py1) / 2;
  if (st.elev < 0.5) clampView(w, h, nb, bx, byy, cxp, cyp);
  var sx = bx * st.k, sy = byy * st.k;
  var zspan = (fr[1] - fr[0]) || 1;
  var zH = 0.30 * Math.max(nb.px1 - nb.px0, nb.py1 - nb.py0) * (bx + byy) / 2 * st.k;
  var voff = 0.06 * h * st.elev;
  function ptw(x, y, z01) {
    var a = (x - cxp) * sx, b = (y - cyp) * sy, c = z01 * zH;
    return [w / 2 + (a * cb.r[0] + b * cb.r[1] + c * cb.r[2]) + st.ox,
      h / 2 + voff - (a * cb.u[0] + b * cb.u[1] + c * cb.u[2]) + st.oy];
  }
  /* 地板：整张位图**一次仿射贴上**（位图行 0 = 数据 y0，与 buildNB 同约定 ⇒ p0/pX/pY 三角定矩阵）。
   *   旧二维的矩形贴法把行 0 贴到了 y1 的位置 ⇒ 上下颠倒 —— 这就是"又错位了"；两态共用这一条路径后不可能再各贴各的。*/
  var G1X = nb.gx - 1, G1Y = nb.gy - 1;
  var p0 = ptw(nb.x0, nb.y0, 0), pX = ptw(nb.x1, nb.y0, 0), pY = ptw(nb.x0, nb.y1, 0);
  g.save();
  g.setTransform((pX[0] - p0[0]) / G1X, (pX[1] - p0[1]) / G1X, (pY[0] - p0[0]) / G1Y, (pY[1] - p0[1]) / G1Y, p0[0], p0[1]);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(FL.c, -0.5, -0.5);
  g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
  var pr = [];
  for (i = 0; i < N; i++) {
    if (!VIS[i]) continue;      /* §E338 批次过滤：不进投影表 ⇒ 不画、不排深度、不进命中 */
    var a = (P[i].x2 - cxp) * sx, b = (P[i].y2 - cyp) * sy;
    /* §E297：柱高原来取 U = F_max − F ⇒ **阱底被顶到空中、能量高的反而贴着地板**（用户点名的高度轴反向）。
     *   地板就是 F_min 平面 ⇒ 柱高 = F − F_min：越好的包越贴地（阱底），越差顶得越高（阱口）。*/
    var c = u01(Fv(P[i]), fr) * zH;
    pr.push({ x: w / 2 + (a * cb.r[0] + b * cb.r[1] + c * cb.r[2]) + st.ox,
      y: h / 2 + voff - (a * cb.u[0] + b * cb.u[1] + c * cb.u[2]) + st.oy,
      dep: a * cb.f[0] + b * cb.f[1] + c * cb.f[2], i: i });
  }
  pr.sort(function (p, q) { return q.dep - p.dep; });
  scr = new Array(N);
  for (i = 0; i < pr.length; i++) {
    var d = P[pr[i].i], isC = isShipped(d), al = alphaOf(d);
    var foot = ptw(d.x2, d.y2, 0);
    if (st.elev > 0.02 && (isC || st.hi[gk(d)])) {
      g.globalAlpha = al * 0.6 * st.elev;
      g.strokeStyle = isC ? st.ink : st.dim; g.lineWidth = (isC ? 1.7 : 1) * devicePixelRatio;
      g.beginPath(); g.moveTo(foot[0], foot[1]); g.lineTo(pr[i].x, pr[i].y); g.stroke();
    }
    g.globalAlpha = al * (isC ? 1 : 0.82);
    var rr = dotR(d, st.k);      /* §E338 半径 = 名次 × 缩放（原来冠军固定 6px、其余按 k 微涨） */
    g.beginPath(); g.arc(pr[i].x, pr[i].y, rr, 0, 6.284);
    g.fillStyle = (st.color === 'fam') ? colOf(d, fr) : mapPlainCol(d); g.fill();
    if (st.color !== 'fam' && !isShipped(d) && al > 0.3 && !unmeasuredGray(d)) {
      g.strokeStyle = st.bg; g.lineWidth = 0.85 * devicePixelRatio; g.stroke();
    }
    if (isC && al > 0.5) { g.beginPath(); g.arc(pr[i].x, pr[i].y, rr, 0, 6.284);
      g.strokeStyle = st.ink; g.lineWidth = 1.5; g.stroke(); }
    /* §E302 过线**只**按逐枚真值标：绿环 = 这枚自己过了**当前主语**那道闸（枚数现读，印在右侧图例与表头，别抄进注释）。
     *   二维的"过线范围"已删（用户：绿区会把底图盖掉），为什么不该再画回去的理由写在 buildNB 末尾。*/
    if (RSUBJ(d) === 1 && al > 0.3) {
      g.globalAlpha = al * 0.72; g.strokeStyle = '#39d98a'; g.lineWidth = 1.15 * devicePixelRatio;
      g.beginPath(); g.arc(pr[i].x, pr[i].y, rr + 2.2 * st.size, 0, 6.284); g.stroke(); }
    /* §E590 池层环（三维态与二维同一条规则：环色 = 档，画在选中环之前） */
    if (d.pt && POOL_COL[d.pt]) { g.globalAlpha = Math.max(0.55, Math.min(1, al * 0.95)); g.strokeStyle = POOL_COL[d.pt];
      g.lineWidth = 1.7 * devicePixelRatio;
      g.beginPath(); g.arc(pr[i].x, pr[i].y, rr + 3.7 * st.size, 0, 6.284); g.stroke(); }
    if (isC && st.elev > 0.02) { g.globalAlpha = al * st.elev;
      g.beginPath(); g.arc(foot[0], foot[1], 2.4 * st.size, 0, 6.284); g.fillStyle = st.ink; g.fill(); }
    g.globalAlpha = 1;
    scr[pr[i].i] = [pr[i].x, pr[i].y];
  }
  for (i = 0; i < pr.length; i++) {
    var od = P[pr[i].i], os = scr[pr[i].i];
    if (!os) continue;
    var orr = dotR(od, st.k), ocol = null, ow = 0;
    if (od.id === st.sel) { ocol = '#ffd166'; ow = 2 * devicePixelRatio; orr += 5 * devicePixelRatio; }
    else if (st.cmp.indexOf(od.id) >= 0) { ocol = '#7fd1ff'; ow = 1.6 * devicePixelRatio; orr += 3.4 * devicePixelRatio; }
    if (!ocol) continue;
    g.globalAlpha = 1; g.strokeStyle = ocol; g.lineWidth = ow;
    g.beginPath(); g.arc(os[0], os[1], orr, 0, 6.284); g.stroke();
  }
  drawChain();   /* §E763 地图（平面⇄立体同一台相机）：链跟着点走，缩放/平移每帧重取坐标 */
  labelReset();
  drawLabels2D();
  if (st.q) for (i = 0; i < N; i++) if (String(P[i].id).toLowerCase().indexOf(st.q) >= 0 && scr[i]) {   /* §E453 与 labelSet 那一处必须同一条规则 */
    g.beginPath(); g.arc(scr[i][0], scr[i][1], 11 * st.size, 0, 6.284); g.strokeStyle = st.ink; g.lineWidth = 2; g.stroke(); }
  g.fillStyle = st.dim; g.font = (12 * devicePixelRatio) + 'px system-ui,sans-serif';
  var mapColorFoot = st.color === 'fam'
    ? '点 = 家族 · 底色 = F（蓝 = 低 → 红 = 高 · 针 = 最强一批均值那一档，它在库内第 ' + Math.round(incPct()) + ' 百分位）'
    : '底色 = ' + colorTitle() + ' · 点 = 自动素点（灰=未测）';
  g.fillText(st.elev < 0.5
    ? '滚轮/双指 = 缩放 · 左键/单指 = ' + (curDragAct() === 'rot' ? '旋转视角' : '平移') + ' · ' + mapColorFoot + ' · 绿环 = ' + RSUBNAME() + '过线 · 池环 = 冠军池按档着色 · 点一枚 = 选中 · 缩放 ×' + st.k.toFixed(2)
    : '左键/单指 = ' + (curDragAct() === 'rot' ? '旋转（Alt+左键/双指 = 平移）' : '平移（Alt+左键/顶部切换 = 旋转 · 防在线右键手势冲突）') + ' · 滚轮/双指 = 缩放 · 柱高 = ' + (st.goodTop ? 'F − F_min（越高越好）' : 'F_max − F（越低越好 = 冠军在阱底）') + ' · ' + mapColorFoot,
    14 * devicePixelRatio, h - 12 * devicePixelRatio);
}
/* ---- 三维投影（3db 行为轴 / 3dw 势阱 共用） ---- */
function cam() {
  var th = st.yaw, ph = st.pit;
  return { r: [-Math.sin(th), Math.cos(th), 0],
    u: [-Math.cos(th) * Math.sin(ph), -Math.sin(th) * Math.sin(ph), Math.cos(ph)],
    f: [Math.cos(th) * Math.cos(ph), Math.sin(th) * Math.cos(ph), Math.sin(ph)] };
}
function pt3(x, y, z, cx, cy, base, w, h, cb, zBase, zspan) {
  var a = x - cx, b = y - cy, c = z / zspan * zBase;
  /* 纵向偏置从 0.18h 降到 0.06h：偏置越大，旋转的视觉支点越偏下，拖起来像云团在"荡秋千" */
  return [w / 2 + (a * cb.r[0] + b * cb.r[1] + c * cb.r[2]) * base + st.ox3,
    h / 2 + 0.06 * h - (a * cb.u[0] + b * cb.u[1] + c * cb.u[2]) * base + st.oy3];
}
/* 全页统一用**恒等变换 + 设备像素坐标**（v1 的约定）：坐标全部按 cv.width/height（设备 px）算，字号单独乘 dpr。
 *   千万别在这里再叠一个 dpr 变换 —— 那一版在 dpr=1.75 的屏幕上把整个场景放大 1.75 倍绕原点偏到右下，
 *   用户看到的"旋转/缩放中心不对"和"一维被裁掉一块"都是它；而无头截图 dpr=1 恰恰看不出来。 */
function clear(w, h) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = st.bg; g.fillRect(0, 0, w, h); }

/* ===== §E306 三维行为轴里的"过线闭合曲面"（可开关）=====
 * 用户：「研究一下能否在三维行为轴的图里面整出通过连贯的一些闭合曲面圈出过线的冠军（当然要可开关，不然会挡的很严重）」
 *
 * 场：每个网格点取 **高斯加权的局部过线占比** f = Σ_{过线} G(d) / (Σ_{全体} G(d) + ε)，G(d)=exp(−d²/2σ²)。
 *   ⇒ f∈[0,1]、天生平滑，等值面 f=t 就是"这一片里过线的占多数"的边界。
 *   σ 用**显示度量**（**第 6 近邻**距离的中位，见下面 isoSigma 的 heap[5]；§E608 顺手订正：这句原来写"第 12 近邻"，
 *     而 12 近邻是**淡出尺度**那把量（d12m，§E331），两者不是一回事 —— 注释错了六天，读它的人会把核宽算错一倍）
 *     ⇒ 曲面在屏幕上是圆的，不会被轴的比例尺拉扁（§E296 那条教训的三维版）。
 * 抽面：**surface nets / dual contouring**，不用 marching cubes 的 256 项查表：
 *   ① 符号混合的格里，把 12 条"跨阈值"的棱按线性插值取交点、平均 ⇒ 该格一个顶点（顶点天然贴着等值面）；
 *   ② 每条网格棱的**四个相邻格**若都有顶点 ⇒ 连成一个四边形。
 *   ⇒ 出来的面**闭合、连贯、朝向连续**，且顶点数远小于 marching cubes。
 * 关键性质：网格建在 (a,b,c) 空间（= 三轴各乘自己的屏幕尺度）⇒ **与相机无关**，建一次缓存，旋转/缩放每帧只重投影。*/
function isoBuild(sig, thr, GN, field, bw) {
  /* §E608 带宽滑轨（c = bw）：核宽 σ_k = c·σ，同时让两个"给稀疏区长假壳打的补丁"线性退场（M0 与密度门）。
   *   c=1 ⇒ 下面每一处都逐项回到今天的式子（这条是硬要求，页内自检有一条钉它）。
   *   传进来是 undefined 的旧调用（没有）一律当 1。*/
  var BW = (bw === undefined || !isFinite(bw)) ? 1 : Math.max(0.02, Math.min(1, bw));
  /* 只让当下可见的那批点（VIS[i]，受版本 all/1.8/2.0 与 F 窗口约束）进空间网格、核评估与读数统计 */
  var i, j, k, pts = [], a = [], b = [], c = [];
  for (i = 0; i < N; i++) {
    if (!VIS[i]) continue;
    pts.push(i); a.push(P[i].ax); b.push(P[i].by); c.push(P[i].cz);
  }
  var M = pts.length;
  if (!M) {
    return { quads: [], dims: [8, 8, 8], sig: sig, thr: thr, gn: GN, field: field, bw: BW, tab: st.ftab, vis: visSig3(),
      nCell: 0, nDrop: 0, cov: 0, ins: 0, covL: 0, insL: 0, insCell: 0, bad: 0, miss: 0, missIds: [], missPool: 0, missPoolHard: 0, missPoolExempt: [], p0: 0.15, base: 0.15, nOk: 0, maxF: 0 };
  }
  var loA = Math.min.apply(null, a), hiA = Math.max.apply(null, a);
  var loB = Math.min.apply(null, b), hiB = Math.max.apply(null, b);
  var loC = Math.min.apply(null, c), hiC = Math.max.apply(null, c);
  var R = 2.6 * sig * BW;   /* GN 由调用方给（§E312：52 是旧默认、棱面明显；72/96 磨平一档，代价是重建时间平方涨）
                               §E608：支撑半径跟着**核宽**走（σ_k = BW·σ）⇒ 小 c 时桶也变细（nb ∝ 1/R）*/
  var ext = Math.max(hiA - loA, hiB - loB, hiC - loC) + 2 * R;
  var dims = [Math.max(8, Math.round(GN * (hiA - loA + 2 * R) / ext)),
              Math.max(8, Math.round(GN * (hiB - loB + 2 * R) / ext)),
              Math.max(8, Math.round(GN * (hiC - loC + 2 * R) / ext))];
  loA -= R; hiA += R; loB -= R; hiB += R; loC -= R; hiC += R;
  var dA = (hiA - loA) / (dims[0] - 1), dB = (hiB - loB) / (dims[1] - 1), dC = (hiC - loC) / (dims[2] - 1);
  /* 粗哈希：格心 → 附近点桶，桶边 = R ⇒ 每格只扫 27 个桶（直接 718×34³ = 2800 万次 exp 会卡死）*/
  var BK = R, nb = [Math.ceil((hiA - loA) / BK) + 1, Math.ceil((hiB - loB) / BK) + 1, Math.ceil((hiC - loC) / BK) + 1];
  /* E427 DS（乙·用户批准）：**字符串键桶 → 扁平 CSR 网格 + 预取场值**。
   *   原来每个格点要拼 27 个字符串键做哈希查找（128 格 ⇒ 2.1M × 27 = 5600 万次拼接），真机实测单次重建 1175ms，
   *   这是主因之一。数学**逐字不变**：仍是同 27 个桶、同一个 exp 核、同一点序与累加顺序（⇒ 结果应当逐字节相同）。 */
  var nbc = nb[0] * nb[1] * nb[2];
  var cellStart = new Int32Array(nbc + 1), cellItem = new Int32Array(M), bidx = new Int32Array(M);
  for (i = 0; i < M; i++) {
    var b0 = Math.floor((a[i] - loA) / BK), b1 = Math.floor((b[i] - loB) / BK), b2 = Math.floor((c[i] - loC) / BK);
    if (b0 < 0) b0 = 0; else if (b0 >= nb[0]) b0 = nb[0] - 1;
    if (b1 < 0) b1 = 0; else if (b1 >= nb[1]) b1 = nb[1] - 1;
    if (b2 < 0) b2 = 0; else if (b2 >= nb[2]) b2 = nb[2] - 1;
    bidx[i] = (b0 * nb[1] + b1) * nb[2] + b2; cellStart[bidx[i] + 1]++;
  }
  for (i = 0; i < nbc; i++) cellStart[i + 1] += cellStart[i];
  var _cf = new Int32Array(nbc);
  for (i = 0; i < M; i++) { cellItem[cellStart[bidx[i]] + _cf[bidx[i]]++] = i; }
  /* ⚠ 必须在下面 VF 预计算**之前**求值：vAt 是函数声明（提升 ⇒ 那行调得动），而它 'pot' 那支读 fr2
   *   —— fr2 若还留在 VF 之后，var 提升只声明不赋值 ⇒ 切到「势」场整页抛 TypeError。
   *   'ok' 那支不读 fr2 ⇒ 只有势场死，这就是它躲过页内自检的原因。 */
  var fr2 = (function () {
    var flo2 = Infinity, fhi2 = -Infinity;
    for (var ii = 0; ii < M; ii++) { var vv = Fv(P[pts[ii]]); if (isFinite(vv)) { if (vv < flo2) flo2 = vv; if (vv > fhi2) fhi2 = vv; } }
    return isFinite(flo2) ? [flo2, fhi2] : fRange();
  })(), fspan = (fr2[1] - fr2[0]) || 1;
  var VF = new Float64Array(M);
  for (i = 0; i < M; i++) VF[i] = vAt(i);   /* 内层不再重复调 vAt 闭包 */
  var F = new Float32Array(dims[0] * dims[1] * dims[2]);
  var s2 = 2 * sig * sig * BW * BW;   /* §E608 高斯核的宽度 = σ_k²（σ_k = BW·σ），支撑 R 已经跟着缩 ⇒ 两者必须一起缩 */
  /* §E312 场 = **往全局先验收缩的局部比值**。旧写法是裸比值 num/den ⇒
   *   稀疏区一个核里常只有一两个点，只要那点恰好过线比值就是 1.0（≥阈值）；稠密区比值被压向全局过线率 15.7%，永远够不到 50%
   *   ⇒ **旧壳恰好只在数据最稀的地方长出来**，那是纯噪声，与"圈出过线的冠军"完全相反（用户看到的"只圈到边缘"就是这个）。
   *   改法：ESS = (Σw)²/Σw² 是核里的有效样本数，场 = (ESS·p̂ + M0·p0)/(ESS + M0)，p0 = 全局先验。
   *   ⇒ 孤点过线被拉回 p0 不成壳；M0=5 时要抬到 0.30 需要核里有 ≈2 个有效样本、抬到 0.5 需要 ≈4 个 —— 那才是"一坨过线的点挤在一起"。
   * 两种场（isoField）：
   *   'ok'  ⇒ 值 = 过不过线（0/1），p0 = 全库过线率 ⇒ 壳 = "局部过线概率高"的区域；
   *   'pot' ⇒ 值 = 该枚的势 F 归一化到 0..1，p0 = 全库均值 ⇒ 壳 = "预测势高"的区域。
   *   为什么两种都要（数出自 iso-sweep.mjs，M0=5 / σ=6 近邻 / 718 枚，显示度量与页面同式）：'ok' 场收缩后**峰值只有 42%**，
   *   所以阈值 50% 时壳内 0 枚 —— "没有壳"是数据的正确回答，不是 bug。降到 30% 才有 38 枚里 25 枚过线（66%），
   *   但那一步留一复核只剩 27 枚里 3 枚（11% < 底率 16%）⇒ **这层壳是"点把自己照亮"，不是局部富集**。
   *   既然'ok'场能给的诚实信息就这么多，再给一个不会空的场：同一套壳画在**势**上，回答"该往哪片形状继续训"。
   *   势场阈值 67% ⇒ 壳内 122 枚、纯度 28%，而**留一还有 21%**（底率 15.7%）⇒ 全场唯一"过了留一复核还站得住"的壳。
   *   ⚠ §E314 换尺后这一组数全部重扫过（旧势场是 64% / 68 枚 / 31% / 23%）—— 场的定义一动，默认值就必须重定。*/
  /* 没判定的枚一律 NaN ⇒ 不进核、不进分母（旧写法 null 会被 isFinite 放进来当 0，是个静默偏置）*/
  function vAt(m) { var pm = P[pts[m]]; if (field === 'pot') return (Fv(pm) - fr2[0]) / fspan;
    var r = RSUBJ(pm);   /* §E677 过线场吃**当前主语**那把闸（切到长程桌，壳圈的就是全腿长程过线的那批）*/
    return r === 1 ? 1 : (r === 0 ? 0 : NaN); }
  var nOk = 0, sumV = 0, nV = 0, nHas = 0;
  for (i = 0; i < M; i++) { var v0 = VF[i]; var r0 = RSUBJ(P[pts[i]]);
    if (r0 === 1 || r0 === 0) { nHas++; if (r0 === 1) nOk++; }
    if (isFinite(v0)) { nV++; sumV += v0; } }
  /* base = 当前可见集过线率，**与场无关**：壳内纯度要跟它比才知道壳是不是白画的。
   *   'pot' 场的 p0 是"平均势"（59%），拿它当"底率"印出去会把人带沟里（截图第一版就印成 59%）。*/
  var p0 = nV ? sumV / nV : 0.15, base = nHas ? nOk / nHas : 0.15, M0 = DM0 * BW, maxF = 0;
  /* §E608：M0 是"往 0 收缩"的那剂药（E401），它治的是**稀疏区一两个点就把比值抬到 1** 的长假壳。
   *   而带宽收到很小之后，一个核里本来就只有自己那一枚 ⇒ 那个假壳的来源自己没了 ⇒ 药该跟着退（M0 → 0 = 纯比值场）。
   *   BW=1 ⇒ M0 = DM0 = 2 = 今天，逐字。*/
  /* E400 DS（用户 10-08：曲面经常过大、甚至整个在没有点的地方；而点很多的地方反被未过线点干扰保不住）：
   *   病根是这两行：① 空处 den→0 时直接 return p0（全库均值）⇒ 虚空里照样有值；
   *   ② M0=5 的收缩让「一小簇过线点」被拉向全库均值 ⇒ 局部证据被摊薄。
   *   修法：**平滑密度门** —— v' = p0 + (v − p0)·min(1,(den/dref)²)。den 是这一格附近真实的核质量，
   *   dref 取「典型点自己那儿的核质量」的 0.6 倍 ⇒ 真簇 ⇒ 门≈1（原值不动）；孤立一枚 ⇒ 门≈0 ⇒ 值回 p0
   *   （'ok' 场 p0≈底率 < 阈值 ⇒ 虚空不再成壳；'pot' 场 p0=平均势 ⇒ 同理）。**平滑**门不会像硬截断那样凭空生出一道墙。 */
  var DMED = 0;
  /* self 传索引 = 把自己剔掉（leave-one-out）⇒ 读覆盖/纯度不吹；传 -1 = 普通格点 */
  function at(X, Y, Z, self) {
    var bi0 = Math.floor((X - loA) / BK), bj0 = Math.floor((Y - loB) / BK), bk0 = Math.floor((Z - loC) / BK);
    var num = 0, den = 0, den2 = 0;
    for (var di = -1; di <= 1; di++) { var _ii = bi0 + di; if (_ii < 0 || _ii >= nb[0]) continue;
      for (var dj = -1; dj <= 1; dj++) { var _jj = bj0 + dj; if (_jj < 0 || _jj >= nb[1]) continue;
        for (var dk = -1; dk <= 1; dk++) { var _kk = bk0 + dk; if (_kk < 0 || _kk >= nb[2]) continue;
      var _ci = (_ii * nb[1] + _jj) * nb[2] + _kk, _s = cellStart[_ci], _e = cellStart[_ci + 1];
      for (var q = _s; q < _e; q++) { var m = cellItem[q];
        if (m === self) continue;
        var vm = VF[m]; if (!isFinite(vm)) continue;
        var ex = X - a[m], ey = Y - b[m], ez = Z - c[m], dd = ex * ex + ey * ey + ez * ez;
        if (dd > R * R) continue;
        var gv = Math.exp(-dd / s2); den += gv; den2 += gv * gv; num += gv * vm; } } } }
    ATDEN = den;   /* E400 DS：把这次的核质量带出来 ⇒ 密度门用（不改 at 的签名，调用点零改动）*/
    /* E401 DS（A 结构修法）：**没证据 ⇒ 0**，不再回落到 p0。
     *   旧式子把虚空钉在 p0 = 全库过线率（今天 20.5%）⇒ 阈值一旦 ≤ p0，整片虚空也算壳内 ⇒
     *   21%→20% 那一跳就是这么来的（用户 10-08 实测）。基准归 0 后，任何 >0 的阈值都不会把虚空算进去。 */
    if (den <= 1e-6) return 0;
    var ess = den * den / (den2 || 1e-9);
    return (ess * (num / den)) / (ess + M0);   /* E401：向 0 收缩（没证据 = 0），不再向底率收缩 */
  }
  /* 预扫（只扫可见集）：每枚自己那儿的核质量 ⇒ 取中位数当 dref 的基准 */
  var _d = []; for (i = 0; i < M; i++) { at(a[i], b[i], c[i], i); if (ATDEN > 0) _d.push(ATDEN); }
  _d.sort(function (x, y) { return x - y; }); DMED = _d.length ? _d[_d.length >> 1] : 1;
  var DREF = 0.6 * DMED * DGATE;
  /* §E608（千问 10-15 ‖ DS 交接件 §3.1）**画壳与印读数从此只过这一个函数**：
   *   原来这道密度门只乘在网格那一层（下面的 F），而逐点读数直接拿 at() 比阈值 ⇒
   *   同参数下页面印的"壳内 N 枚"比看得见的壳大 ~40%（DS 离线复刻实测 带门 70 枚 ‖ 不带门 100 枚）。
   *   收进 gfield() 之后"读的是画出来那个场"是**结构保证**，不是注释承诺。
   *   A/B 逃生口不动：DGATE=0 ⇒ DREF=0 ⇒ 门恒 1（#dgate=0 那条回旧行为的路照旧）。*/
  function gfield(X, Y, Z, self) {
    var v = at(X, Y, Z, self);
    if (!(DREF > 0)) return v;
    var gg = ATDEN / DREF, gate = gg < 1 ? gg * gg : 1;   /* E401：门 = 纯衰减（基线已是 0）*/
    return v * (1 - BW * (1 - gate));   /* §E608：BW=1 ⇒ v*gate（今天，逐字）‖ BW→0 ⇒ 门退场（小带宽不需要这道补丁）*/
  }
  for (k = 0; k < dims[2]; k++) for (j = 0; j < dims[1]; j++) for (i = 0; i < dims[0]; i++) {
    var fv = gfield(loA + i * dA, loB + j * dB, loC + k * dC, -1);
    F[(k * dims[1] + j) * dims[0] + i] = fv; if (fv > maxF) maxF = fv; }
  /* 壳画得对不对，当场给数（不许只靠眼睛）：在每枚自己位置上估一次，数"被壳包住"的枚数。
   *   两遍都要：含自己 = 与画出来的壳同一口径（但循环 —— 一枚会把自己那格抬上去）；
   *   留一 = "它不是靠自己被圈进来"的读数。iso-sweep.mjs 实测这两列能差一倍（25% 档 56/109 ‖ 26/100）
   *   ⇒ 只报含自己那列，就是拿点的自我照亮冒充"局部真的富集过线枚"。*/
  var cov = 0, ins = 0, covL = 0, insL = 0, missIds = [], missPool = 0, missPoolHard = 0, missPoolExempt = [];
  /* 2026-12-25 邻域碰撞反事实检验（仅在现役池 ok=1 枚被漏时触发）：
   *   剔除非池 ok=0 历史邻居后若该点场值 >= thr，说明漏画纯因同位历史 ok=0 点稀释（如升级包紧贴旧父代），
   *   属于点云分布邻域碰撞而非建壳/场算回归 ⇒ 计入 missPoolExempt 并点名碰撞邻居，不计入 missPoolHard。 */
  function histZeroExempt(idx) {
    var X = a[idx], Y = b[idx], Z = c[idx];
    var bi0 = Math.floor((X - loA) / BK), bj0 = Math.floor((Y - loB) / BK), bk0 = Math.floor((Z - loC) / BK);
    var num = 0, den = 0, den2 = 0, bestW = 0, nearId = '';
    for (var di = -1; di <= 1; di++) { var _ii = bi0 + di; if (_ii < 0 || _ii >= nb[0]) continue;
      for (var dj = -1; dj <= 1; dj++) { var _jj = bj0 + dj; if (_jj < 0 || _jj >= nb[1]) continue;
        for (var dk = -1; dk <= 1; dk++) { var _kk = bk0 + dk; if (_kk < 0 || _kk >= nb[2]) continue;
      var _ci = (_ii * nb[1] + _jj) * nb[2] + _kk, _s = cellStart[_ci], _e = cellStart[_ci + 1];
      for (var q = _s; q < _e; q++) { var m = cellItem[q];
        var vm = VF[m]; if (!isFinite(vm)) continue;
        var ex = X - a[m], ey = Y - b[m], ez = Z - c[m], dd = ex * ex + ey * ey + ez * ez;
        if (dd > R * R) continue;
        var gv = Math.exp(-dd / s2);
        var pm = P[pts[m]];
        if (!POOLM[pm.id] && RSUBJ(pm) === 0) {
          if (gv > bestW) { bestW = gv; nearId = pm.id; }
          continue;
        }
        den += gv; den2 += gv * gv; num += gv * vm; } } } }
    if (!nearId || den <= 1e-6) return null;
    var ess = den * den / (den2 || 1e-9);
    var v = (ess * (num / den)) / (ess + M0);
    if (DREF > 0) { var gg = den / DREF, gate = gg < 1 ? gg * gg : 1; v = v * (1 - BW * (1 - gate)); }
    return v >= thr ? nearId : null;
  }
  for (i = 0; i < M; i++) { var vi = VF[i]; if (!isFinite(vi)) continue;
    var rPt = RSUBJ(P[pts[i]]);
    var fvPt = gfield(a[i], b[i], c[i], -1);
    if (fvPt >= thr) { ins++; if (rPt === 1) cov++; }
    /* 漏画是谁：判据只给数就说不清"这枚为什么没被自己的壳包住"（§E608 的原话是要说得出几个，
     *   而 12-07 夜班撞红时发现说不出**是谁**就没法判断这是数据分布问题还是画错了）⇒ 顺手记下点名。
     *   missPool 单独数：现役池是用户真在看的那批，非邻域碰撞导致的漏画（missPoolHard）一枚都不许有；
     *   若仅因非池 ok=0 历史邻点同位稀释（histZeroExempt 命中），计入 missPoolExempt 并点名留痕。*/
    else if (rPt === 1) {
      var isPool = !!POOLM[P[pts[i]].id];
      var exNear = isPool ? histZeroExempt(i) : null;
      if (isPool) {
        missPool++;
        if (exNear) missPoolExempt.push(P[pts[i]].id + '←' + exNear);
        else missPoolHard++;
      }
      if (missIds.length < 6) missIds.push(P[pts[i]].id + '(' + fvPt.toFixed(3) + (isPool ? (exNear ? '/池豁免←' + exNear : '/池') : '') + ')');
    }
    if (gfield(a[i], b[i], c[i], i) >= thr) { insL++; if (rPt === 1) covL++; } }
  /* §E608（DS 交接件 §1.6 第 4 条）：**两个错分开印**。原来只有"壳内 N 枚 / 里面几枚真过线"，
   *   而用户抱怨的两件事（过线密集区里的未过线点被包住、未过线密集区里的过线点不画）各是这两个数之一，
   *   不印出来就没法说"这只壳错了几个"，只能靠眼睛。漏画的分母 = nOk（当前可见有判定里过线那批）。*/
  var badIn = ins - cov, missOut = nOk - cov;
  /* §E608 同场的**可判据版本**：上面那个循环是解析地在点的坐标上重算场，而壳是画在 F 这张网格上的。
   *   两者都是"同一个 gfield"才会数到同一批点 ⇒ 在 F 网格上按三线性插值（与等值面抽壳棱上线性插值同口径，
   *   避免点数增长后 sig 变窄引起的最近格截断混叠；若读数切回不走门的 at()，ins 与 insCell 仍会当场分叉）。*/
  var insCell = 0;
  for (i = 0; i < M; i++) { var vc = VF[i]; if (!isFinite(vc)) continue;
    var gx = Math.max(0, Math.min(dims[0] - 1, (a[i] - loA) / dA));
    var gy = Math.max(0, Math.min(dims[1] - 1, (b[i] - loB) / dB));
    var gz = Math.max(0, Math.min(dims[2] - 1, (c[i] - loC) / dC));
    var i0 = Math.min(dims[0] - 2, Math.floor(gx)), fx = gx - i0;
    var j0 = Math.min(dims[1] - 2, Math.floor(gy)), fy = gy - j0;
    var k0 = Math.min(dims[2] - 2, Math.floor(gz)), fz = gz - k0;
    var s0 = dims[0], s1 = dims[0] * dims[1], baseI = k0 * s1 + j0 * s0 + i0;
    var c00 = F[baseI] * (1 - fx) + F[baseI + 1] * fx;
    var c10 = F[baseI + s0] * (1 - fx) + F[baseI + s0 + 1] * fx;
    var c01 = F[baseI + s1] * (1 - fx) + F[baseI + s1 + 1] * fx;
    var c11 = F[baseI + s1 + s0] * (1 - fx) + F[baseI + s1 + s0 + 1] * fx;
    var fvCell = (c00 * (1 - fy) + c10 * fy) * (1 - fz) + (c01 * (1 - fy) + c11 * fy) * fz;
    if (fvCell >= thr) insCell++; }
  /* ① 每格一个顶点：12 条棱上"跨阈值"的交点取平均 */
  var vx = new Float32Array(F.length), vy = new Float32Array(F.length), vz = new Float32Array(F.length);
  var has = new Uint8Array(F.length);
  for (k = 0; k < dims[2] - 1; k++) for (j = 0; j < dims[1] - 1; j++) for (i = 0; i < dims[0] - 1; i++) {
    var cnt = 0, ax = 0, ay = 0, az = 0;
    for (var e = 0; e < 3; e++) for (var o1 = 0; o1 < 2; o1++) for (var o2 = 0; o2 < 2; o2++) {
      /* 12 条棱显式枚举端点格索引（在位运算里绕容易错，这里宁可直白）*/
      var A, B;
      if (e === 0) { A = [i, j + o1, k + o2]; B = [i + 1, j + o1, k + o2]; }
      else if (e === 1) { A = [i + o1, j, k + o2]; B = [i + o1, j + 1, k + o2]; }
      else { A = [i + o1, j + o2, k]; B = [i + o1, j + o2, k + 1]; }
      var fa = F[(A[2] * dims[1] + A[1]) * dims[0] + A[0]], fb = F[(B[2] * dims[1] + B[1]) * dims[0] + B[0]];
      if ((fa >= thr) === (fb >= thr)) continue;
      var u = (thr - fa) / (fb - fa || 1e-9); u = Math.max(0, Math.min(1, u));
      ax += loA + (A[0] + (B[0] - A[0]) * u) * dA; ay += loB + (A[1] + (B[1] - A[1]) * u) * dB; az += loC + (A[2] + (B[2] - A[2]) * u) * dC;
      cnt++;
    }
    if (!cnt) continue;
    var id = (k * dims[1] + j) * dims[0] + i;
    has[id] = 1; vx[id] = ax / cnt; vy[id] = ay / cnt; vz[id] = az / cnt;
  }
  /* ③ §E312 拉普拉斯松弛 2 轮：把"棱面感"磨掉（分辨率不变、壳是光的）。
   *   只动"六邻里 ≥3 个有顶点"的格 ⇒ 边界点原地不动，否则壳会被自己啃出洞。*/
  for (var pass = 0; pass < 2; pass++) {
    var nx = new Float32Array(F.length), ny = new Float32Array(F.length), nz = new Float32Array(F.length);
    for (k = 1; k < dims[2] - 1; k++) for (j = 1; j < dims[1] - 1; j++) for (i = 1; i < dims[0] - 1; i++) {
      var id3 = (k * dims[1] + j) * dims[0] + i; if (!has[id3]) continue;
      var nbid = [id3 - 1, id3 + 1, id3 - dims[0], id3 + dims[0], id3 - dims[0] * dims[1], id3 + dims[0] * dims[1]];
      var mm = 0, sx = 0, sy = 0, sz = 0;
      for (var t6 = 0; t6 < 6; t6++) if (has[nbid[t6]]) { mm++; sx += vx[nbid[t6]]; sy += vy[nbid[t6]]; sz += vz[nbid[t6]]; }
      if (mm < 3) { nx[id3] = vx[id3]; ny[id3] = vy[id3]; nz[id3] = vz[id3]; continue; }
      nx[id3] = vx[id3] + 0.5 * (sx / mm - vx[id3]); ny[id3] = vy[id3] + 0.5 * (sy / mm - vy[id3]); nz[id3] = vz[id3] + 0.5 * (sz / mm - vz[id3]);
    }
    vx = nx; vy = ny; vz = nz;
  }
  /* ② 每条网格棱的四个相邻格 → 一个四边形
   *   §E312 退化片闸：一个四边形若有任意一对角超过 2.2 倍格对角，就不是"贴着等值面的一片"，而是
   *   两块各自合理的顶点被同一条网格棱硬连起来的**桥**（实测：'ok' 场阈值 30% 时有一根细绿带从中央团
   *   一路拉到右上角的空域 —— 那里两格都刚好过线，中间却一个点都没有）。看着像"壳连着两个族群"，其实是几何假象 ⇒ 宁缺。*/
  var quads = [], qmax = 2.2 * Math.sqrt(dA * dA + dB * dB + dC * dC), qmax2 = qmax * qmax, ndrop = 0;
  for (k = 0; k < dims[2]; k++) for (j = 0; j < dims[1]; j++) for (i = 0; i < dims[0]; i++) {
    for (var ax2 = 0; ax2 < 3; ax2++) {
      var t1 = (ax2 + 1) % 3, t2 = (ax2 + 2) % 3, o = [], bad = 0;
      for (var s1 = 0; s1 < 2 && !bad; s1++) for (var s2b = 0; s2b < 2 && !bad; s2b++) {
        var q = [i, j, k];
        q[t1] += s1 - 1; q[t2] += s2b - 1;
        /* 越界 / 该格没顶点 ⇒ 这条棱不产面。用 bad 标志一次退出两层，
         *   别把 o 置 null 再 break —— 外层会继续跑，下一圈就在 null 上 push（第一版就是这么抛的）。*/
        if (q[0] < 0 || q[1] < 0 || q[2] < 0 || q[0] >= dims[0] - 1 || q[1] >= dims[1] - 1 || q[2] >= dims[2] - 1) { bad = 1; break; }
        var id2 = (q[2] * dims[1] + q[1]) * dims[0] + q[0];
        if (!has[id2]) { bad = 1; break; }
        o.push([vx[id2], vy[id2], vz[id2]]);
      }
      if (bad || o.length !== 4) continue;
      var far = 0;
      for (var u1 = 0; u1 < 4 && !far; u1++) for (var u2 = u1 + 1; u2 < 4; u2++) {
        var ux = o[u1][0] - o[u2][0], uy = o[u1][1] - o[u2][1], uz = o[u1][2] - o[u2][2];
        if (ux * ux + uy * uy + uz * uz > qmax2) far = 1; }
      if (far) { ndrop++; continue; }
      quads.push(o);
    }
  }
  return { quads: quads, dims: dims, sig: sig, thr: thr, gn: GN, field: field, bw: BW, tab: st.ftab, vis: visSig3(), nCell: F.length, nDrop: ndrop,
    cov: cov, ins: ins, covL: covL, insL: insL, insCell: insCell, bad: badIn, miss: missOut, missIds: missIds, missPool: missPool, missPoolHard: missPoolHard, missPoolExempt: missPoolExempt, p0: p0, base: base, nOk: nOk, maxF: maxF };
}
/* σ = 第 6 近邻距离的中位，**按显示度量**（三轴各自换算成同一屏幕单位之后）⇒ 曲面在屏幕上是圆的。
 *   用数据单位算就是 §E296 那个病的三维版：三轴比例尺不同 ⇒ 球被拉成椭球。
 *   §E312：从 12 近邻改成 6 近邻 —— "样本不够"这件事已经交给收缩项兜了，核就该只管"局部有多近"；
 *   核不变小的话，稠密区永远被邻居里的未过线点稀释，壳仍然只在边缘长。*/
var ISO = null;
/* E421 DS（真机实测 1.2s/帧的真身）：isoSigma() 是 **O(N²)**（917² ≈ 84 万次距离 + 内层 heap.sort），
 *   而它**每帧**都被 isoEnsure() 调一次 ⇒ 一帧白烧 ~1.2 秒（GL 三段计时全 0、ISOBUILDS 只有 7 ⇒ 与此吻合）。
 *   它只依赖装载时算好的静态显示坐标（P[i].ax/by/cz）⇒ **本该只算一次**，这里加会话级 memo。 */
var SIGCNT = 0, SIGVAL = 0;
/* 11-13：三维壳必须跟着**当前图可见点集 VIS** 与行为轴一起变化：
 *   版本 all / 1.8 / 2.0（或 F 窗口过滤）点数不同，原来 isoSigma/axisSig/isoBuild/isoEnsure 都扫全库 0..N-1，
 *   导致 all / 1.8 / 2.0 三张图共用同一只过线曲面与势曲面。现在 visSig3 与 axisSig 都只按 VIS[i] 计算并进入所有缓存键。 */
function visSig3() {
  var h = 2166136261;
  for (var i = 0; i < N; i++) {
    if (!VIS[i]) continue;
    h ^= i | 0; h = Math.imul(h, 16777619);
  }
  return NVIS + '|' + st.batch + '|' + st.flo.toFixed(3) + ',' + st.fhi.toFixed(3) + '|' + (h >>> 0).toString(16);
}
function axisSig() {
  var h = 2166136261;
  for (var i = 0; i < N; i++) {
    if (!VIS[i]) continue;
    var x = +P[i].ax, y = +P[i].by, z = +P[i].cz;
    h ^= (isFinite(x) ? Math.round(x * 1e6) : -1) | 0; h = Math.imul(h, 16777619);
    h ^= (isFinite(y) ? Math.round(y * 1e6) : -1) | 0; h = Math.imul(h, 16777619);
    h ^= (isFinite(z) ? Math.round(z * 1e6) : -1) | 0; h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}
function isoSigma() {
  var vs = visSig3(), axs = axisSig();
  var _stamp = N + '|' + vs + '|' + axs;
  if (SIGVAL && SIGCNT === _stamp) return SIGVAL;
  var pts = [], i, j;
  for (i = 0; i < N; i++) if (VIS[i]) pts.push(i);
  var M = pts.length;
  if (M < 2) { SIGCNT = _stamp; SIGVAL = 1; return SIGVAL; }
  var nn = [];
  for (i = 0; i < M; i++) {
    var pi = pts[i], heap = [];
    for (j = 0; j < M; j++) { if (j === i) continue;
      var pj = pts[j];
      var dx = P[pi].ax - P[pj].ax, dy = P[pi].by - P[pj].by, dz = P[pi].cz - P[pj].cz;
      var dd = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (heap.length < 6) { heap.push(dd); heap.sort(function (a, b) { return a - b; }); }
      else if (dd < heap[5]) { heap[5] = dd; heap.sort(function (a, b) { return a - b; }); } }
    nn.push(heap[5] || heap[0] || 1);
  }
  SIGCNT = _stamp; SIGVAL = pct(nn, .5) || 1;
  return SIGVAL;
}
function isoEnsure() {
  var _tS = performance.now();
  var vs = visSig3(), sg = isoSigma(), axs = axisSig();
  SIGMS = performance.now() - _tS;   /* E422：算签名花了多少 */
  /* §E619 第六个条件必须是**桌形**：场值走 Fv（vAt 里 field 是 pot 的那一支），而 Fv 现在有两个自由度（T 与 ftab）。
   *   原来只比 sig/thr/gn/field/bw ⇒ 换桌形时这五项全相等 ⇒ 直接回吐旧场，**底图一动不动**。
   *   用户 10-16 傍晚的现象就是这条："切换桌型不会重新渲染地图，必须配合调整一下点颜色才会更新"。
   *   （与今早那三处缓存键同一族病：凡缓存"由 Fv 导出的量"，键要带上 Fv 的每一个自由度。） */
  /* 11-07：FKEY（尺/T/权重/桌形）也是场值的自由度——拖权重滑杆而底图纹丝不动就是这条键漏维（用户点名） */
  if (ISO && ISO.sig === sg && ISO.axs === axs && ISO.vis === vs && ISO.thr === st.isoT && ISO.gn === st.isoGN && ISO.field === st.isoField && ISO.bw === st.isoBW && ISO.tab === st.ftab && ISO.fk === FKEY()) return ISO;
  /* E423 DS：**指名道姓**记录这次为什么重建**（空闲时四个条件 sig/thr/gn/field 都该稳定）。
   *   §E608：带宽是**第五个**条件 —— 不进缓存键的话，滑块一动而壳纹丝不动（"改了没生效"那一族，
   *   与 §E464 那座只搭一半的桥同形：代码写了、路是空的，而页面自己看起来一切正常）。
   *   顺带把 SIGMS/BUILDMS 在该帧重建时才是当帧值；读数那边每帧清零，避免拿陈旧值判读。 */
  MISSWHY = ISO ? ((ISO.sig === sg ? '' : 'sig') + (ISO.thr === st.isoT ? '' : '|thr') +
    (ISO.gn === st.isoGN ? '' : '|gn') + (ISO.field === st.isoField ? '' : '|field') + (ISO.bw === st.isoBW ? '' : '|bw') +
    (ISO.tab === st.ftab ? '' : '|tab') + (ISO.axs === axs ? '' : '|axs') + (ISO.vis === vs ? '' : '|vis') + (ISO.fk === FKEY() ? '' : '|fk') || 'all-equal?') : 'noISO';
  ISOBUILDS++;   /* E419 DS：建壳次数 —— 用户真机实测 1.2s/帧、而每帧只有 3073 次画布调用(≈1.5ms)
                  *   ⇒ 1.2 秒必然花在"每帧重算"上；头号嫌疑就是这里被反复重建（GN=128 建一次 ~0.6~1.5s，量级吻合）。 */
  var t0 = performance.now(); ISO = isoBuild(sg, st.isoT, st.isoGN, st.isoField, st.isoBW); ISO.axs = axs; ISO.vis = vs; ISO.fk = FKEY(); ISO.ms = performance.now() - t0;
  BUILDMS = ISO.ms;   /* E422：真重建花了多少 */
  return ISO;
}
/* 画序：**先画壳、后画点** ⇒ 点永远浮在曲面上，不会被挡（用户担心的正是这个）。
 *   壳内部再按深度背面先画，看起来才是一个立体壳而不是一片绿糊。*/
function drawIso(cx, cy, base, w, h, cb, shell) {
  var m = isoEnsure(); if (!m.quads.length) return m;
  var prj = function (X, Y, Z) { var a = X - cx, b = Y - cy, c = Z;
    return [w / 2 + (a * cb.r[0] + b * cb.r[1] + c * cb.r[2]) * base + st.ox3,
      h / 2 + 0.06 * h - (a * cb.u[0] + b * cb.u[1] + c * cb.u[2]) * base + st.oy3,
      a * cb.f[0] + b * cb.f[1] + c * cb.f[2]]; };
  /* §E312 壳的配色跟着场走：绿 = 过线概率场，琥珀 = 势场。
   *   两种场共用一套壳代码，但"绿"在这个页面上已经被绿环定义成"过线" ⇒ 势场再画绿就是撒谎。*/
  var pot = m.field === 'pot';
  var fillC = pot ? 'rgba(224,177,60,.075)' : 'rgba(57,217,138,.085)';
  var lineC = shell ? (pot ? 'rgba(224,177,60,.6)' : 'rgba(57,217,138,.55)') : (pot ? 'rgba(224,177,60,.24)' : 'rgba(57,217,138,.22)');
  /* E403 DS（D-3 的第一刀，量出来的）：原来**逐面** beginPath→fill→stroke ⇒ 96 格 4868 面 = 上万次画布调用/帧
   *   （E402 实测稳态 23.5ms/帧，且开不开 GPU 一样 ⇒ 成本全在这条 CPU path 填充上）。
   *   线框颜色是**统一**的 ⇒ 整张壳合并成**一个 Path2D**，fill/stroke 各一次即可；线框与绘制顺序无关
   *   ⇒ 连那道 4868 元素的深度排序与每面一个对象分配都可以省掉。
   *   ⚠ 半透壳的**填充**在旧路里靠重叠累积 alpha（有层次感），合并成一个 path 后是"并集填一次"⇒ 会变淡一点。
   *   ★ **实测结论：合并这条路是错的**（E403）：96 格 4868 面 **合并 102.78 ms/帧 vs 逐面 23.54 ms/帧**（52 格 25.12 vs 18.06）。
   *     原因：大 Path2D 的 fill 要算并集/绕数、stroke 要整条 tessellate ⇒ Canvas 对超大 path 的代价远高于逐个小面。
   *     ⇒ 默认走逐面（BATCHISO=0）。要省 CPU 只能换后端（WebGL2 一次上传 VBO、逐帧只换矩阵），不是"合并 path"。 */
  /* E404 DS：GL 分支 —— 面一次性上传，逐帧只改 uniform（把光栅化从 CPU 挪走）。失败即回落 2D 路。 */
  if (!GLPROBE) { GLPROBE = 1; console.log('PROBE drawIso GLISO=' + GLISO + ' GLMon=' + GLM.on() + ' quads=' + m.quads.length); }
  if (GLISO) { try {   /* E418：**把被 draw() 的 catch 吞掉的异常揪出来** —— 探针已证明 GLISO=1 进了分支，
                          *   却三个出口都没留痕 ⇒ 只能是这里抛异常、当场中断、被静默吞掉。 */
    if (!GLM.on() && !GLM.init(cv)) { GLPATH = 2; GLFAILS++;   /* E417b：失败只记数、本帧回落 2D，下一帧继续试（原来这里写 GLISO = 0 ⇒ 首帧一旦失败就永久走老路）*/
      (function () { var _n = document.getElementById('perfru'); if (_n && _n.dataset) _n.dataset.path = 'glfail'; })();
      console.log('GL 起不来（webgl2 上下文/着色器失败）⇒ 本帧走 2D 老路'); }
    if (GLISO && GLM.on()) {
      var _dpr = devicePixelRatio || 1;
      /* E409 DS：**用画布自己的尺寸**。drawIso 收到的 w/h 不是画布尺寸（是板的像素尺度，实测 756x125
       *   ⇒ 视口比画布矮 85px ⇒ 壳大半画到视口外，这才是"看不见"的真根因）。 */
      var CW = cv.width, CH = cv.height;
      var _tR = performance.now();
      GLM.resize(CW, CH, CW / _dpr, CH / _dpr);
      GLRESIZE = performance.now() - _tR;
      /* E405 DS：**几何缓存**。原来每帧都重建 5k 个投影点 + 三个类型数组 ⇒ 这部分 CPU 成本顶掉了换后端
       *   的收益（E404 实测 GL 25.76 vs 2D 26.18 ms/帧）。相机/网格/画布任一变了才重算重传；否则逐帧只 drawElements。 */
      /* ⚠ 这个键必须带上"这只壳是由什么导出的"**每一个**自由度 —— 与 §E619 给 isoEnsure 补 tab 那次同一条规矩。
       *   原来它缺 m.bw 与 m.tab：换桌形时 CPU 侧 isoEnsure 会重建（那边判了 tab），而 GL 这侧的键没变
       *   ⇒ **不重传 VBO**，屏幕上留的还是上一档桌的壳；用户 2026-10-21 报的"切短程/长程壳不立刻重画，
       *   要等动了壳参数才重画"就是这个（动壳参数会改 thr/gn/field 里某一项，键才终于变）。
       *   quads.length 挡不住这种 stale：换主语常常面数一样，不一样的只是里面是哪几枚。 */
      var _sig = [cb.r[0], cb.r[1], cb.r[2], cb.u[0], cb.u[1], cb.u[2], cb.f[0], cb.f[1], cb.f[2],
        st.ox3, st.oy3, base, w, h, m.quads.length, m.gn, m.thr, m.field, m.bw, m.tab, m.axs, m.vis].join('|');
      if (_sig !== GLSIG) {
      GLSIG = _sig;
      var _tG = performance.now();
      var nq = m.quads.length, vv = new Float32Array(nq * 8), tri = new Uint32Array(nq * 6), lin = new Uint32Array(nq * 8);
      for (var gi = 0; gi < nq; gi++) {
        var gq = m.quads[gi];
        for (var gk = 0; gk < 4; gk++) {
          var gp = prj(gq[gk][0], gq[gk][1], gq[gk][2]);
          /* E412 DS：**转到裁剪空间（NDC [-1,1]）** —— 着色器就是 gl_Position = vec4(p, 0, 1)，
           *   原来直接塞像素坐标（如 389,78）⇒ 全在视锥外 ⇒ 一个像素都没画出来（bisect 的 gltest=1
           *   用不透明红画壳也无变化，证明问题不在颜色而在几何）。 */
          vv[gi * 8 + gk * 2] = gp[0] / CW * 2 - 1;
          vv[gi * 8 + gk * 2 + 1] = (CH - gp[1]) / CH * 2 - 1;
        }
        var b0 = gi * 4;
        tri[gi * 6] = b0; tri[gi * 6 + 1] = b0 + 1; tri[gi * 6 + 2] = b0 + 2;
        tri[gi * 6 + 3] = b0; tri[gi * 6 + 4] = b0 + 2; tri[gi * 6 + 5] = b0 + 3;
        for (var g4 = 0; g4 < 4; g4++) { lin[gi * 8 + g4 * 2] = b0 + g4; lin[gi * 8 + g4 * 2 + 1] = b0 + ((g4 + 1) % 4); }
      }
      var _tU = performance.now();
      GEOBUILD = performance.now() - _tG;
      GLM.upload(vv, tri, lin);
      GLBUILD = performance.now() - _tU;
      }   /* E405：/几何缓存 */
      var fRG = pot ? [0.878, 0.694, 0.235, GFA] : [0.224, 0.851, 0.541, GFA];   /* E428：alpha 走旋钮（GL 无重叠累积 ⇒ 要比 2D 的 .085 更高） */
      var lRG = shell ? (pot ? [0.878, 0.694, 0.235, GLA] : [0.224, 0.851, 0.541, GLA])
                      : (pot ? [0.878, 0.694, 0.235, GLA * 0.44] : [0.224, 0.851, 0.541, GLA * 0.4]);
      GLDREW++; GLPATH = 1;
      (function () { var _n = document.getElementById('perfru'); if (_n && _n.dataset) _n.dataset.path = 'gl'; })();   /* E413：证明这一帧真的走了 GL 路（用来校验仪表，别再拿"对不上"的数下结论） */
      var _tD = performance.now();
      GLM.draw(fRG, lRG);
      GLDRAW = performance.now() - _tD;
      /* E411 DS：**一次贴图**进主画布 ⇒ 壳落在 2D 绘制序列里（先壳后点，顺序天然正确），
       *   层叠/z-index/命中测试全都不涉及；每帧那 ~29k 次调用（壳占 70%）变成这 1 次 drawImage。 */
      var _tB = performance.now();
      g.drawImage(GLM.canvas(), 0, 0);
      GLBLIT = performance.now() - _tB;
      return m;
    }
  } catch (eGL) { GLPATH = 3; GLERR = String(eGL && eGL.message || eGL);
    console.log('GL 分支抛异常（原来被 draw() 静默吞掉）：' + GLERR); }
  } else if (GLM.on()) { GLM.clear(); }
  if (!BATCHISO) {
    var q = [];
    for (var i0 = 0; i0 < m.quads.length; i0++) {
      var v0 = m.quads[i0], p0 = [];
      for (var k0 = 0; k0 < 4; k0++) p0.push(prj(v0[k0][0], v0[k0][1], v0[k0][2]));
      q.push({ p: p0, d: (p0[0][2] + p0[1][2] + p0[2][2] + p0[3][2]) / 4 });
    }
    q.sort(function (a, b) { return b.d - a.d; });
    for (var i1 = 0; i1 < q.length; i1++) {
      g.beginPath(); g.moveTo(q[i1].p[0][0], q[i1].p[0][1]);
      for (var k1 = 1; k1 < 4; k1++) g.lineTo(q[i1].p[k1][0], q[i1].p[k1][1]);
      g.closePath();
      if (!shell) { g.fillStyle = fillC; g.fill(); }
      g.strokeStyle = lineC; g.lineWidth = 1 * devicePixelRatio; g.stroke();
    }
    return m;
  }
  var pth = new Path2D();
  for (var ii = 0; ii < m.quads.length; ii++) {
    var vq = m.quads[ii];
    for (var kk = 0; kk < 4; kk++) { var P3 = prj(vq[kk][0], vq[kk][1], vq[kk][2]);
      if (kk === 0) pth.moveTo(P3[0], P3[1]); else pth.lineTo(P3[0], P3[1]); }
    pth.closePath();
  }
  if (!shell) { g.fillStyle = fillC; g.fill(pth); }
  g.strokeStyle = lineC; g.lineWidth = 1 * devicePixelRatio; g.stroke(pth);
  return m;
}
/* ④ 三维行为轴：x3/y3/z3 全是行为轴，**势只能靠点的颜色**（用户原话） */
function draw3b(fr) {
  var w = cv.width, h = cv.height, i;
  clear(w, h);
  var cb = cam(), xs = [], ys = [], zs = [];
  for (i = 0; i < N; i++) { if (P[i].archived) continue; xs.push(P[i].x3); ys.push(P[i].y3); zs.push(P[i].z3); }
  if (!xs.length) for (i = 0; i < N; i++) { xs.push(P[i].x3); ys.push(P[i].y3); zs.push(P[i].z3); }
  /* 地板/跨度用截尾范围（不被离群点压扁）；但**旋转轴心**要跟着云团质心（中位数）走，否则拖动时云团绕偏轴扫 */
  var xl = pct(xs, .005), xh = pct(xs, .995), yl = pct(ys, .005), yh = pct(ys, .995);
  var cx = pct(xs, .5), cy = pct(ys, .5);
  var span = Math.max(xh - xl, yh - yl) || 1;
  var zmin = pct(zs, .005), zspan = (pct(zs, .995) - zmin) || 1;
  var base = Math.min(w * 0.86, h * 1.30) / span * st.zoom3;
  var zBase = span * 0.26;   /* 第三轴的高度只用来"看得出分层"，抬太高就变成一片森林而不是一个云团 */
  /* 线框地板（不上热图：这张图的颜色已被第三根行为轴占用，再叠势场就读不出轴了）*/
  var FN = 8, lo = xl, hi = xh;
  g.strokeStyle = 'rgba(150,170,200,.16)'; g.lineWidth = 1;
  for (i = 0; i <= FN; i++) {
    var a1 = pt3(lo + (hi - lo) * i / FN, yl, 0, cx, cy, base, w, h, cb, zBase, zspan);
    var a2 = pt3(lo + (hi - lo) * i / FN, yh, 0, cx, cy, base, w, h, cb, zBase, zspan);
    g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(a2[0], a2[1]); g.stroke();
    var b1 = pt3(lo, yl + (yh - yl) * i / FN, 0, cx, cy, base, w, h, cb, zBase, zspan);
    var b2 = pt3(hi, yl + (yh - yl) * i / FN, 0, cx, cy, base, w, h, cb, zBase, zspan);
    g.beginPath(); g.moveTo(b1[0], b1[1]); g.lineTo(b2[0], b2[1]); g.stroke();
  }
  /* §E306 过线闭合曲面（可开关）：先算好这个空间里的坐标，再画壳 ⇒ 后面的点全部浮在壳上，不会被挡 */
  var isoInfo = null;
  if (st.iso) {
    for (i = 0; i < N; i++) { P[i].ax = P[i].x3; P[i].by = P[i].y3; P[i].cz = (P[i].z3 - zmin) / zspan * zBase; }
    var _tIso = performance.now();
    isoInfo = drawIso(cx, cy, base, w, h, cb, st.iso === 2);
    ISOMS = performance.now() - _tIso;   /* E420：drawIso 总耗时 */
  }
  var pr = [];
  for (i = 0; i < N; i++) {
    if (!VIS[i]) continue;      /* §E338 批次过滤 */
    var zz = (P[i].z3 - zmin) / zspan * zBase;
    var foot = pt3(P[i].x3, P[i].y3, 0, cx, cy, base, w, h, cb, zBase, zspan);
    var e = pt3(P[i].x3, P[i].y3, P[i].z3 - zmin, cx, cy, base, w, h, cb, zBase, zspan);
    var dep = (P[i].x3 - cx) * cb.f[0] + (P[i].y3 - cy) * cb.f[1] + zz;
    pr.push([e[0], e[1], dep, foot[0], foot[1], zz, i]);
  }
  pr.sort(function (a, b) { return b[2] - a[2]; });
  scr = new Array(N);
  for (i = 0; i < pr.length; i++) {
    var d = P[pr[i][6]], al = alphaOf(d);
    /* 只给冠军/被点选家族画茎：718 根全画就是一片"头发"，第三轴反而读不出来了 */
    if (isShipped(d) || st.hi[gk(d)]) {
      g.globalAlpha = al * 0.5;
      g.strokeStyle = st.dim; g.lineWidth = 1.2 * devicePixelRatio;
      g.beginPath(); g.moveTo(pr[i][3], pr[i][4]); g.lineTo(pr[i][0], pr[i][1]); g.stroke();
    }
    g.globalAlpha = al;
    var rr3 = dotR(d, st.zoom3);
    g.beginPath(); g.arc(pr[i][0], pr[i][1], rr3, 0, 6.284);
    g.fillStyle = colOf(d, fr); g.fill();
    if (isShipped(d) && al > 0.5) { g.strokeStyle = st.ink; g.lineWidth = 1.5; g.stroke(); }
    /* §E590 池层环（第三处，也是最后一片空白）：10-12 把同一条页内自检搬到 mode=3db 上跑 ⇒ 差分 0 颗像素。
     *   先排除了"判据量错画布"这种解释：draw3b 用的就是同一块 cv/g（见上面 clear(w, h)），所以那不是仪器瞎，是真没画。
     *   与选中环的先后顺序同 drawTree/drawMap：环画在前，选中金环才压得住它。 */
    if (d.pt && POOL_COL[d.pt]) { g.globalAlpha = Math.max(0.55, Math.min(1, al * 0.95)); g.strokeStyle = POOL_COL[d.pt];
      g.lineWidth = 1.7 * devicePixelRatio;
      g.beginPath(); g.arc(pr[i][0], pr[i][1], rr3 + 3.7 * st.size, 0, 6.284); g.stroke(); }
    if (d.id === st.sel) { g.strokeStyle = '#ffd166'; g.lineWidth = 2 * devicePixelRatio;
      g.beginPath(); g.arc(pr[i][0], pr[i][1], rr3 + 5 * devicePixelRatio, 0, 6.284); g.stroke(); }
    scr[pr[i][6]] = [pr[i][0], pr[i][1]];
    g.globalAlpha = 1;
  }
  drawChain();   /* §E763 三维行为轴：链画在投影后的屏幕上（与点同一套 z 排序之后的层），不跟随立柱 */
  labelReset();
  drawLabels2D();
  g.fillStyle = st.dim; g.font = (12 * devicePixelRatio) + 'px system-ui,sans-serif';
  g.fillText('三维行为轴（版本 ' + (PCUR === 'all' ? '全部' : PCUR) + ' 独立 fit）· 左键/单指 = ' + (curDragAct() === 'rot' ? '旋转（Alt+左键/双指 = 平移）' : '平移（Alt+左键/顶部切换 = 旋转）') + ' · 滚轮/捏合 = 缩放 · 点颜色 = ' + colorTitle() + ' ⇒ 第三轴是行为不是深度' +
    /* §E312 壳好不好必须当场给数，而且**两列一起给**：含自己那列与画出来的壳同口径但循环，留一那列才是"不是靠自己被圈进来"。
     *   只报一列就会被骗（iso-sweep.mjs 实测两列差一倍）⇒ 这也回答"壳到底有没有用"：留一塌到 0 就说明这层壳是自我照亮。*/
    (isoInfo ? ' ‖ 壳[' + (isoInfo.field === 'pot' ? '势' : '过线概率') + '] 阈值 ' + Math.round(st.isoT * 100) +
      '% · 带宽 c=' + isoInfo.bw.toFixed(2) + '（σ ' + SIGVAL.toFixed(3) + ' → 核 ' + (SIGVAL * isoInfo.bw).toFixed(3) +
      (isoInfo.bw < 0.2 && isoInfo.gn < 96 ? ' ‖ ⚠ 小 c 配 ' + isoInfo.gn + ' 格会把小泡当退化片丢掉，抬到 128' : '') + '）· 网格 ' + isoInfo.gn + ' 格/最长轴 · ' + isoInfo.quads.length + ' 片' +
      (isoInfo.nDrop ? '（另丢 ' + isoInfo.nDrop + ' 片退化桥）' : '') + ' · 建壳 ' + isoInfo.ms.toFixed(0) + 'ms（与相机无关，只建一次）' +
      ' ‖ 壳内 ' + isoInfo.ins + ' 枚（含自己 ' + isoInfo.cov + ' 枚真过线 = ' + (isoInfo.ins ? (100 * isoInfo.cov / isoInfo.ins).toFixed(0) : '—') +
      '%）‖ 误包（壳里的未过线）' + isoInfo.bad + ' 枚 ‖ 漏画（壳外的过线）' + isoInfo.miss + '/' + isoInfo.nOk + ' 枚 ‖ 留一复核 ' + isoInfo.insL + ' 枚里 ' + isoInfo.covL + ' 枚（' + (isoInfo.insL ? (100 * isoInfo.covL / isoInfo.insL).toFixed(0) : '—') +
      '%）· 全库过线率 ' + (100 * isoInfo.base).toFixed(0) + '% · 场先验 ' + (100 * isoInfo.p0).toFixed(0) +
      ' · 帧 ' + FRMS.toFixed(1) + 'ms（均值 ' + (FRMA.length ? (FRMA.reduce(function (x, y) { return x + y; }, 0) / FRMA.length).toFixed(1) : '-') +
      'ms / ' + isoInfo.quads.length + ' 片 = ' + (isoInfo.quads.length ? (1000 * FRMS / isoInfo.quads.length).toFixed(1) : '-') + 'µs/片）' +
      '% · 场峰值 ' + (100 * isoInfo.maxF).toFixed(0) + '% ⇒ 阈值拖过这个数必然空壳' : ''),
    14 * devicePixelRatio, h - 12 * devicePixelRatio);
}

function draw() { try { var _ft0 = performance.now(); drawBody();
  FRMS = performance.now() - _ft0; FRMA.push(FRMS); if (FRMA.length > 20) FRMA.shift();
  /* E402 DS：**按需**的机器可读仪表（#perf=1 才建，display:none ⇒ 不给用户添浮字）。
   *   为什么必须有：帧时那条读数画在画布上，无头复核读不到 DOM ⇒ 量不了就只剩猜。 */
  if (PERFON) { var _pe = document.getElementById('perfru');
    if (!_pe) { _pe = document.createElement('pre'); _pe.id = 'perfru'; _pe.style.display = 'none'; document.body.appendChild(_pe); }
    var _av = FRMA.length ? (FRMA.reduce(function (x, y) { return x + y; }, 0) / FRMA.length) : 0;
    FRN++; _pe.dataset.gliso = String(GLISO); _pe.dataset.frn = String(FRN);
    var _o1 = 0, _ok2 = ''; for (var _k2 in OPC) { _o1 += OPC[_k2]; _ok2 += _k2 + '=' + OPC[_k2] + ' '; }
    _pe.textContent = 'FRMS=' + FRMS.toFixed(2) + ' AVG=' + _av.toFixed(2) + ' N=' + FRMA.length + ' MODE=' + st.mode
      + ' FACES=' + (ISO && ISO.quads ? ISO.quads.length : 0) + ' GN=' + st.isoGN + ' ISOBUILDS=' + ISOBUILDS + ' MISSWHY=' + MISSWHY + ' GEOBUILD=' + GEOBUILD.toFixed(1) + ' GLRESIZE=' + GLRESIZE.toFixed(1) + ' SIGMS=' + SIGMS.toFixed(1) + ' BUILDMS=' + BUILDMS.toFixed(1) + ' ISOMS=' + ISOMS.toFixed(1) + ' GLBUILD=' + GLBUILD.toFixed(1) + ' GLDRAW=' + GLDRAW.toFixed(1) + ' GLBLIT=' + GLBLIT.toFixed(1) + ' GLISO=' + GLISO + ' GLPATH=' + GLPATH + ' GLDREW=' + GLDREW
      + ' **OPSF=' + _o1 + '** ' + _ok2;
    _pe.dataset.path = _pe.dataset.path || '2d';
    /* E425 DS：**清零必须在打印之后** —— 我上一版把它写在 textContent 之前，
     *   结果"量到的值先被清零、再被打印" ⇒ 读数全是 0.0（连续两轮被这个假数误导）。 */
    if (FRN > 1) { SIGMS = 0; BUILDMS = 0; GEOBUILD = 0; GLRESIZE = 0; }
    for (var _k3 in OPC) OPC[_k3] = 0;   /* 每帧清零 ⇒ OPSF = 这一帧真实画了多少次 */
  }
  } catch (e) {
  /* 静默空跑比红字更坏（v1 的 3D 就是抛异常后画了个全空画布，看不出来）⇒ 异常必须显形 */
  var el = document.getElementById('err');
  if (el) { el.style.display = 'block'; el.textContent = '⛔ 渲染抛错：' + ((e && e.message) || e); }
  throw e; } }
var scr = [];
function drawBody() {
  if (LAST_VIS_MODE !== st.mode) recomputeVIS();
  /* §E333 逐枚取底片亮度的缓存按帧作废（拖一次 60 个标签 × getImageData 是看得出来的开销）；
     表本身按 400 帧清一次，免得长时间挂着越积越大。*/
  LUMQ.frame++; if (LUMQ.frame % 400 === 0) LUMQ.box = {};
  var fr = fRange();
  if (st.mode === '1d') draw1(fr); else if (st.mode === 'map') drawMap(fr); else if (st.mode === 'tree') drawTree(fr); else draw3b(fr);
  paintLegend(fr);
  paintChainBtn();   /* §E763：按钮那句"几枚/深几级"是**状态**，必须跟着每帧重算的那份链走（深链 sel= 进来时没人点过按钮，也要说得出话） */
  /* 图例的内容是**每帧重画**的（口径不同行数不同），所以冠军序列那条"让开图例"的位置也得每帧跟一次；
   *   只在 paintSide 里算一次会拿到的还没撑开的旧高度 ⇒ 实测压住图例下面两行字。
   *   这里只挪 top，不重建 DOM（重建 = 每帧重画几十个按钮 + 一张表，拖动会卡）。 */
  if (st.side) { var _sp = document.getElementById('side'), _lg = document.getElementById('legend');
    if (_sp && _lg && _sp.style.display !== 'none') _sp.style.top = (_lg.offsetTop + _lg.offsetHeight + 10) + 'px'; }
  var n = 0; for (var kk in st.hi) if (st.hi[kk]) n++;
  ringTally();   /* §E677 表头要说得出"当前这圈环是哪把闸"，顺带把计数刷新（按桌形缓存 ⇒ 仍是状态的纯函数，§E622 那条判得住）*/
  document.getElementById('stat').textContent = NVER + ' 种活跃打法' + (st.batch !== 'all' ? '（版本 ' + st.batch + '）' : '') + '（全部活跃 ' + NACTIVE + ' 枚 ‖ 失权旧谱系 ' + (N - NACTIVE) + ' 枚 ‖ 原始 ' + NRAW + ' 行）· 投影 xt/yt（多维行为签名 t-SNE）· 真当过线上冠军 ' + P.filter(function (d) { return batchKeep(d) && isEverChamp(d); }).length +
    ' 枚 · 父链 ' + P.filter(function (d) { return batchKeep(d) && d.kin === '父链'; }).length + ' 枚 · 父边 ' + P.filter(function (d) { return batchKeep(d) && !!d.pof && d.pof !== d.id; }).length + ' 条可画 · T = ' + st.T.toFixed(2) + ' · ' + (st.ftab === 'long' ? ('F = 长程桌（5血；已测 ' + NHP() + '/' + NVER + '）') : 'F = 默认桌（3血；已测 ' + NHP() + '/' + NVER + '）') + ' · 环 = ' + RSUBNAME() + '（过 ' + OKL.length + '/' + POKJ + ' ‖ 没量 ' + (NACTIVE - POKJ) + '）' + ' · ' + (st.mode === 'map' && st.color !== 'fam' ? ('底图 = ' + colorTitle() + '（点=素点）') : ('颜色 = ' + colorTitle())) +
    (st.mode === 'map' || st.mode === 'tree' ? ' · ' + (st.elev < 0.5 ? '平面' : '立体') : '') +
    /* §E371 窗口不是"关着"的状态就必须报出来：只画了 312 枚却写着"901 枚候选"，读图人会把一张局部图当全库。
     *   现役被切掉时额外点名 —— 那时图上的绿红分界（rel 档）与色带上的针都指向一个**不在图上**的东西。 */
    (winFull() ? '' : ' · ⚠ F窗口 ' + winLo().toFixed(3) + '…' + winHi().toFixed(3) + ' ⇒ 只画 ' + nWin() + '/' + N + ' 枚'
      + (inWin(INC) ? '' : ' ‖ **分界（最强一批均值）在窗外**')) +
    (n ? ' · 高亮 ' + n + ' 个家族' : '');
}
/* ⑥ 所有重绘走 rAF 合并：一帧最多画一次（拖动/滑杆连续事件下这是"卡死"的第二条来源）*/
var queued = false;
function req() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; draw(); }); }

function paintLegend(fr) {
  var lg = document.getElementById('legend'); lg.innerHTML = '';
  /* §E373 色标两端的**值**由 colBand 说了算（窗口态 = 窗内两端）⇒ 图例必须读同一份，
   *   否则就是"图上铺一套色、旁边写着另一套数"（这条本仓已经吃过几次，见 §E347 的教训）。 */
  var CB = colBand() || { lo: fr[0], hi: fr[1], mode: 'lib' };
  /* §E349 DS（用户 10-06：「文字标记横着占了一大串，适当搞几个换行」）：容器收窄 + 允许换行，长句自己折成几行；色标条保持原尺寸（用户的蓝端曾被截掉过一回，已回滚）。 */
  /* §E349 DS：不要自动换行（用户否掉）—— 改成一行一句、按含义自己断行，能删的就删。 */
  lg.style.maxWidth = '260px'; lg.style.lineHeight = '1.35';
  var BARH = 150;   /* 出厂高度；§E441 在排版完成之后按文字列高收（见本函数末尾），所以画条这件事抽成函数好重画 */
  var c = document.createElement('canvas'); c.style.width = '18px'; c.style.height = BARH + 'px'; var cg = c.getContext('2d');
  function barDraw(Hcss) {
    c.width = 18 * devicePixelRatio; c.height = Hcss * devicePixelRatio;
    var SP = fieldSpec();
    for (var i = 0; i < Hcss * devicePixelRatio; i++) {
      var ltt = 1 - i / (Hcss * devicePixelRatio);
      var rgb = rampRGB(ltt);
      cg.fillStyle = 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')'; cg.fillRect(0, i, 18 * devicePixelRatio, 1);
    }
    if (st.color === 'F' || st.color === 'fam') {
      var npos = fCol(Fv(INC));
      var ny = Math.round((1 - npos) * Hcss * devicePixelRatio);
      cg.fillStyle = '#0d1420'; cg.fillRect(0, ny - 2 * devicePixelRatio, 18 * devicePixelRatio, 4 * devicePixelRatio);
      cg.fillStyle = '#ffd166'; cg.fillRect(0, ny - 0.75 * devicePixelRatio, 18 * devicePixelRatio, 1.5 * devicePixelRatio);
    } else if (SP.sym) {
      var zy = Math.round(0.5 * Hcss * devicePixelRatio);
      cg.fillStyle = '#0d1420'; cg.fillRect(0, zy - 1 * devicePixelRatio, 18 * devicePixelRatio, 2 * devicePixelRatio);
    }
  }
  barDraw(BARH);
  var SPB = fieldSpec(), hTag = st.ftab === 'long' ? '长程' : '短程';
  var s1 = document.createElement('div');
  var s2 = document.createElement('div');
  if (st.color === 'fam') {
    s1.textContent = ''; s2.textContent = '';
  } else if (st.color === 'G') {
    var nG = countValid(gOf);
    s1.textContent = 'G(' + hTag + ') 高 ' + SPB.r[1].toFixed(2) + '（红）· 实测 ' + nG + ' 枚';
    s2.textContent = 'G(' + hTag + ') 低 ' + SPB.r[0].toFixed(2) + '（蓝）· 闸要求 ≥3';
  } else if (st.color === 'de') {
    var nDe = countValid(deOf);
    s1.textContent = 'Δε·' + hTag + ' 正 +' + SPB.r[1].toFixed(3) + '（红 · page更强）· 实测 ' + nDe + ' 枚';
    s2.textContent = 'Δε·' + hTag + ' 负 ' + SPB.r[0].toFixed(3) + '（蓝 · 开探索掉）· 灰 = 0';
  } else if (st.color === 'ske') {
    var nSk = countValid(skeOf);
    s1.textContent = '有效技能(' + hTag + ') 高 ' + SPB.r[1].toFixed(0) + '（红）· 实测 ' + nSk + ' 枚';
    s2.textContent = '有效技能(' + hTag + ') 低 ' + SPB.r[0].toFixed(0) + '（蓝）· 灰 = 未测（' + (N - nSk) + ' 枚）';
  } else if (st.color === 'sc') {
    var nSc = countValid(scOf);
    s1.textContent = '当选键(' + hTag + ') 高 ' + SPB.r[1].toFixed(3) + '（红）· 实测 ' + nSc + ' 枚';
    s2.textContent = '当选键(' + hTag + ') 低 ' + SPB.r[0].toFixed(3) + '（蓝）· 灰 = 未测（' + (N - nSc) + ' 枚）';
  } else if (st.color === 'arena') {
    var nAr = countValid(arOf);
    s1.textContent = 'Arena·' + hTag + ' 强 ' + SPB.r[1].toFixed(3) + '（红）· 实测 ' + nAr + ' 枚';
    s2.textContent = 'Arena·' + hTag + ' 低 ' + SPB.r[0].toFixed(3) + '（蓝）· 灰 = 未测（' + (N - nAr) + ' 枚）';
  } else if (st.color === 'arena6') {
    var nAr6 = countValid(ar6Of);
    s1.textContent = 'Arena6·' + hTag + ' 强 ' + (SPB.r[1] * 100).toFixed(1) + 'pt（红）· 6种子 ' + nAr6 + ' 枚';
    s2.textContent = 'Arena6·' + hTag + ' 低 ' + (SPB.r[0] * 100).toFixed(1) + 'pt（蓝）· 灰 = 未测（' + (N - nAr6) + ' 枚）';
  } else {
    s1.textContent = '红 = 好（F 顶 ' + CB.hi.toFixed(2) + (CB.mode === 'win' ? ' = 窗内最高' : '') + ' ‖ 针 = ' + BANDLBL + '）';
    s2.textContent = '蓝 = 地板（F 底 ' + CB.lo.toFixed(2) + (CB.mode === 'win' ? ' = 窗内最低' : ' ‖ 灰 = 库内中位') + '）';
  }
  var s3h = null;
  var LEG_NOTE = {
    fam: '点 = 家族色 · 带 = 底图同一 LUT（蓝 = 低 → 红 = 高）· 名次看点大小',
    F: '针 = ' + BANDLBL + ' 的铺位比（当下窗口）‖ 灰 = 库内中位',
    G: 'G = 镜像自对局技能熵 exp(H)（' + (st.ftab === 'long' ? '5血长程' : '3血短程 Geff') + '）',
    de: 'Δε = C_page − C_greedy（随右上桌形切短/长程）',
    sc: '当选键 = mixed 夹具 C̄（随右上桌形切 MxC / MxCL）',
    ske: '有效技能数 = 对 mixed 夹具 ≥3手且≥3格（随右上桌形切短/长）',
    arena: 'Arena = 24锚多元 PL 超额胜率（现役 B 轴 · 6种子均值 · 随桌形切 arS / arL）',
    arena6: 'Arena 6种子 = s82200–s87200 均值评分 r（fp=7da4f9a6 · 随桌形切短/长程）'
  };
  var _nt = LEG_NOTE[st.color] || '';
  if (st.mode === 'map' && st.color !== 'fam') _nt = (_nt ? _nt + ' · ' : '') + '地图点 = 自动素点（灰 = 未测）';
  if (_nt) { s3h = document.createElement('div'); s3h.style.color = 'var(--dim)'; s3h.textContent = _nt; }
  /* §E378 强度窗口的控制轴就贴在这条色带旁边（用户 10-07：「做到右边图例边上，用一根纵轴两个端点可拖动来表示范围」）。
   *   为什么是**并排另一根轴**而不是把柄画在这条带上：这条带的两端在窗口态读的是**窗内两端**（§E373），
   *   柄画上去就永远贴在顶和底 —— 那条带说的是"色怎么铺"，这根轴说的是"窗在库里的哪一段"，两件事不能合成一根。*/
  var wr = document.createElement('div'); wr.style.display = 'flex'; wr.style.alignItems = 'flex-start'; wr.style.gap = '6px';
  wr.style.justifyContent = 'flex-end';   /* §E432 用户 10-08：色条与 F 轴要**右对齐**（原来在 flex 行里是左对齐）*/
  /* §E434 DS（用户 10-08：「图例确实缩小了，但是还是很拉胯，左上空一大块」）：
   *   这一行是 block 级 flex，会被容器宽度（由最长文字行撑到 ~260px）拉满 ⇒ 两个小 canvas 贴右、左边空出两百多像素。
   *   做法：width 设 max-content 让它缩到内容宽，margin-left 设 auto 再把它贴到右缘 ⇒ 空白消失。 */
  wr.style.width = 'max-content'; wr.style.marginLeft = 'auto';
  /* 这张 canvas **只造一次**，之后每帧只是搬个位置：图例是每帧重建的（paintLegend 里 innerHTML=''），
   *   跟着重建就会把绑在它上面的双击/按下监听一起扔掉（§E378 第一版"每次只能拖一格"的另一半）。*/
  if (!WINAX) { WINAX = document.createElement('canvas'); WINAX.id = 'winax';
    WINAX.width = AXW * devicePixelRatio; WINAX.height = AXH * devicePixelRatio;
    WINAX.style.width = AXW + 'px'; WINAX.style.height = AXH + 'px'; winaxBind(WINAX); }
  wr.appendChild(c); wr.appendChild(WINAX);
  /* §E435 DS（用户 10-08：「两个竖杠始终得占一定高度，然后你还把文字给上下排，肯定中间得浪费一大块。
   *   不如直接把文字做成一整块排在两个竖杠左侧，并且多换行」）⇒ 改成**两列**：左列文字（限制宽度 ⇒ 自动多换行、
   *   高度与竖杠齐平），右列两个竖杠。原来 s1/wr/s2 竖着堆 ⇒ 文字只占一两行、竖杠占满高 ⇒ 中间必空一块。 */
  var _col = document.createElement('div'); _col.style.maxWidth = '150px'; _col.style.flex = '0 0 auto';
  _col.appendChild(s1); _col.appendChild(s2);
  /* §2026-10-08 DS：补两处口径说明 —— ① 底色/壳是**空处插值**（只在有点的地方有意义）；
   *   ② 壳建在**这台视图当下那三个轴**上 —— ⚠ §E608 更正：这句原来写"建在三维行为轴 (x3/y3/z3)，不是投影坐标"，
   *      而 t-SNE 面板上 P[i].x3/y3/z3 这三个字段装的**就是投影坐标 xt3/yt3/zt3**（见本文件 386 行那一支）
   *      ⇒ 页面那只壳量的是投影空间的密度（σ=0.105），行为轴上另有一张云（σ=0.1927，iso-sweep.mjs --axes=behavior 量的是它）；
   *      ③ 谱系图实线 = 父身份可证（哈希 ‖ 种子文件同权重）、虚线 = 只按名字/时间推出来的。 */
  var _cav = document.createElement('div'); _cav.style.marginTop = '4px'; _cav.style.color = 'var(--dim)'; _cav.style.maxWidth = '150px';
  _cav.innerHTML = (st.mode === 'tree')
    ? '实线 = 父身份可证<br>（包里的哈希 ‖ 种子文件同权重 ‖ 活槽期实录权重）<br>虚线 = 只按名字/时间推出'
    : '底色/壳只在有点的地方有效（空处 = 插值）<br>壳 = 当前三轴（投影 t-SNE 坐标）';
  _col.appendChild(_cav); if (s3h) _col.appendChild(s3h);   /* §E458 只有 hp 档多这一行（单批读数的噪声必须写在读数的地方）*/
  var _row = document.createElement('div'); _row.style.display = 'flex'; _row.style.gap = '8px';
  /* §E461 文字列与竖杠**垂直居中对齐**（原来 flex-start ⇒ 文字比条短时那条差全堆在底下，看着就是"图例下面空一块"；
   *   而 §E441 为了消这块空去砍条高，把两端刻度挤没了 —— 用户否掉）。现在条高固定 150，短了的文字上下各让一半，
   *   长的（sc / de 那两档）自然把块撑高，条仍是 150 ⇒ 纯排版，不动任何高度。 */
  _row.style.alignItems = 'center';
  _row.appendChild(_col); _row.appendChild(wr);
  lg.appendChild(_row);
  winaxDraw();
  /* §E330/§E347：这根带**到底在量什么**必须印出来 —— 不印，读图的人会把"中性灰"当成"不好不坏的绝对电平"，
   *   而 F 档的灰其实是"库里第 50% 名"、rel 档的灰才是"就是现役那一档"。两档共用一个 18px 的条，说法完全不同。*/
  /* §E445 这条 sm **故意不进** §E436 那个「·」→换行的统一收尾（那个 forEach 只管 s1/s2）：
   *   sm 是"F/rel 两档那条解释性长句"，按每个「 · 」断开会变成 6~7 行短句 ⇒ 图例框反而**长回去**
   *   （§E441 刚把竖条从 158px 收到文字实际高，F 档现在整框 202px）。
   *   留在这里说明，免得下一个人把它当"漏改"补上、再把省下来的空间吃回去。 */
  if (st.color === 'F') { var sm = document.createElement('div'); sm.style.color = 'var(--dim)';
    sm.textContent = ('针 = 最强一批（池 hard 带）均值（F ' + Fv(INC).toFixed(3) + ' = 库内第 ' + Math.round(incPct()) + ' 百分位）· 红 = 好 ‖ 蓝 = 地板 · 深浅 = '
        + (CB.mode === 'win' ? '窗内两端线性铺满（' + CB.lo.toFixed(3) + ' → ' + CB.hi.toFixed(3) + ' ‖ 等数值差 = 等色差）'
          : '中段 p02–p98 线性铺满 + 两端各 4% 排名尾（' + CB.lo.toFixed(3) + ' → ' + CB.hi.toFixed(3) + ' ‖ 等数值差 = 等色差 ‖ 中位在 ' + (CB.med !== undefined ? fCol(CB.med).toFixed(2) : '—') + ' 那一格）') + ' · 名次看点大小')
    lg.appendChild(sm); }
  /* §E590 池层图例：**常驻一行**（不塞进 LEG_NOTE —— 那本账是"按当前着色口径的说明"，而池环在任何口径下都画）。
   *   三色环 = 这枚在冠军池的哪一档；枚数直接从真源表数，不抄死（改了池忘了改图例就是又一处"记账说门在、门不在"）。 */
  if (Object.keys(POOLM).length) {
    var plg = document.createElement('div'); plg.style.color = 'var(--dim)';
    var _pt = {}; for (var _pk in POOLM) _pt[POOLM[_pk].tier] = (_pt[POOLM[_pk].tier] || 0) + 1;
    /* 段由 POOL_COL 现生成（不在这里抄第二份档名清单）：10-12 池从三档收成两带，抄死的清单会把已经不存在的档印成 0 枚。
     *   只印"表里真有这一档"的段 ⇒ 表改了新档名而 POOL_COL 没跟上 ⇒ 这里少一段，而页内第三条牙会红（不是这里静默少）。 */
    var _pl = { hard: '困难带', soft: '软带' }, _seg = [];
    for (var _ck in POOL_COL) if (_pt[_ck]) _seg.push('<span style="color:' + POOL_COL[_ck] + '">◍</span>池·' + (_pl[_ck] || _ck) + ' ' + _pt[_ck] + ' 枚');
    plg.innerHTML = _seg.join(' ‖ ') +
      '<br><span style="color:' + POOL_COL.hard + '">◍</span> 环色 = 这枚在冠军池哪一带（多人桌四个 AI 席逐席各抽一枚）';
    plg.title = '真源 champion-map/pool-members.tsv（图只抄数不重算）。多人桌的四个 AI 席**逐席各抽一枚**（同档可重复、禁四席全同）' +
      ' ⇒ 环只在"这枚是池成员"时画；悬停里那句"人席否决 N 格"的口径 = 与现役比、两批同号 ≥20pt 的格数（§E531，检出力脚注见 §E587）。';
    lg.appendChild(plg);
  }
  /* §E433 DS（用户 10-08：「图例下方那两行字纹丝不动…要怎么排版比较合适可以省图例空间」）：
   *   原图例 **五块竖堆**：s1(点色行,§E432 已空) → wr(色条+F轴) → s2(黄针=现役) → s3(绿环…) → s4(现跑同一道闸…)
   *   ⇒ 这里把 s3/s4 **并进 s2 一行**、闸门那句移进 hover 提示（信息不丢）⇒ **五块变两块**。
   *   三次踩坑都记下：① 插在 paintLegend 函数外 ⇒ s2 不在该作用域 ⇒ 整块被跳过；② 替换区间吃掉函数收尾大括号 ⇒ 解析失败；
   *   ③ 上一版其实已经生效，却因为我校验时只截了 420 字符的 DOM 窗口而**误判为未生效**并把它撤掉了（校验方式本身有坑）。 */
  ringTally();
  if (OKL.length && st.color === 'fam') {
    s2.innerHTML = '黄针 = ' + BANDLBL + ' · 绿环 = 过了' + RSUBNAME() + '<br>' + OKL.length + '/' + POKJ;
    s2.title = RSUBSRC();
    s1.textContent = '底图 = F（X̄₄ + T·S，四格卷）· 蓝 = 低 → 红 = 高';
  }
  /* §E436 DS（用户 10-08：「你把两个·隔开的地方都直接改成换行好了」/「谱系图这里的图例怎么没有跟着改成新的」）：
   *   上一版我只在 fam/seed 那一档写死换行，而谱系图用的是 F/rel 那几档（走别的分支）⇒ 没跟上。
   *   这里改成**通用收尾**：所有档位统一把「 · 」分隔处换成换行 ⇒ 一处生效、各档一致。
   *   （用 split/join 而不是正则：模板字面量会吃反斜杠，本仓已有教训。） */
  [s1, s2].forEach(function (el) {
    /* §E437 DS（用户 10-08：「蓝低红高的蓝前面不是也有一个·怎么没有换行成功」）：
     *  「）· 蓝」里那个点**前面没有空格**，而我只按「空格 + 点 + 空格」拆 ⇒ 漏掉了（第一次断行其实是 CSS 按列宽自动折的）。
     *  改成对 innerHTML 两种都换：「空格+点+空格」与「点+空格」（后者只要求后面有空格 ⇒ T·S 里的点仍安全、不会被断）。
     *  用 innerHTML 而不是 textContent ⇒ 能保留调用方已写好的 <br>（见下面绿环那句）。 */
    if (el && el.innerHTML && el.innerHTML.indexOf('· ') >= 0) el.innerHTML = el.innerHTML.split(' · ').join('<br>').split('· ').join('<br>');
  });
  /* ===== §E460 轴高**恢复成固定 150**（用户 10-08 早：「你现在把普通版图例压的太矮了，红绿轴同样被压矮了但字排版没换，
   *   而 F 值图例却没改。先把图例的轴高都恢复一下，然后你再去优化那些尚未优化的图例版本。只换字排版」）=====
   *   §E441 那一步把"条有多高"改成跟文字列高走（72~150），死空是消掉了，代价是色条本身可读性变差：
   *   18×72 的渐变带上"绿侧 0.074 / 红侧 0.294 各按本侧 p90 距归一"这种两段刻度根本摆不开（用户截图里那两块）。
   *   ⇒ 方向反过来：**高度是恒量，死空用换行/措辞去消**（见下面 §E461 那段逐档文字排版）。
   *   ⚠ 色条与那根窗口轴必须同一个高度：原来 §E441 就是为了让两者别变成"条 150 ‖ 轴 72"两把尺才一起收的，
   *     现在一起恢复成 BARH，WINAX 的尺寸与 AXH 同步落一遍（§E380 要求它是常驻节点，不重建）。 */
  AXH = BARH;
  c.style.height = BARH + 'px'; barDraw(BARH);
  if (WINAX) { WINAX.width = AXW * devicePixelRatio; WINAX.height = AXH * devicePixelRatio;
    WINAX.style.width = AXW + 'px'; WINAX.style.height = AXH + 'px'; winaxDraw(); }
  floatApply(lg, 'lgPos');   /* §E462 图例每帧重建 children，但 #legend 本身是常驻节点 ⇒ 拖过的位置在这儿落回去 */
}
/* ③ 家族图例 = 可点按钮（按成员数从多到少），点一个只留这些家族。
 *   §E304：默认按**方法家族**列（22 家，按钮上直接写"改了什么"），切到 RNG seed 才列 seed。*/
function buildFamBar() {
  var el = document.getElementById('fam'); el.innerHTML = '';
  var byFam = {};
  for (var i = 0; i < N; i++) if (P[i].fam || P[i].famTop) byFam[P[i].fam] = famLab(P[i]);
  for (var j = 0; j < GRP.keys.length; j++) {
    (function (k) {
      var b = document.createElement('button'); b.className = 'fam';
      var lab = '家族 ' + k;
      b.innerHTML = '<i style="background:' + GRP.col[k] + '"></i>' + lab;
      b.title = (byFam[k] || '') + ' · ' + GRP.cnt[k] + ' 枚';
      b.onclick = function () { st.hi[k] = !st.hi[k]; b.classList.toggle('on', !!st.hi[k]); req(); };
      el.appendChild(b);
    })(GRP.keys[j]);
  }
  var r = document.createElement('button'); r.id = 'clearhi'; r.textContent = '清除高亮';
  r.onclick = function () { st.hi = {}; Array.prototype.forEach.call(el.querySelectorAll('.fam'), function (x) { x.classList.remove('on'); }); req(); };
  el.appendChild(r);
  var tipEl = document.createElement('span'); tipEl.className = 'famtip';
  tipEl.textContent = '家族（训练方法 / 目标大改） · 点选可高亮，可多选';
  el.insertBefore(tipEl, el.firstChild);
}
/* ===== §E338 批次下拉 / 选中卡 / 冠军序列与对比表 ===== */
function buildBatchSel() {
  var el = document.getElementById('batch'); if (!el) return; el.innerHTML = '';
  var VLBL = { '1.8': '1.8 及以前', '2.0': '2.0 系' };
  var o0 = document.createElement('option'); o0.value = 'all'; o0.textContent = '全部 (' + N + ')'; el.appendChild(o0);
  for (var i = 0; i < BATCH.length; i++) { var b = BATCH[i], o = document.createElement('option');
    o.value = b.k; o.textContent = (VLBL[b.k] || b.k) + ' (' + b.n + ')'; el.appendChild(o); }
  el.value = st.batch; }
function nOf(id) { for (var i = 0; i < N; i++) if (P[i].id === id) return i; return -1; }
/* 「相对现役」那一行（用户 ③ 后半句）。⚠ 三个数一起给，只给一个就会被当成"综合更强"：
 *   F 是训练目标那一把尺、Hp 是页面口径、名次是全库秩；§E336 实测这三把与配对决斗的秩相关只有 0.39~0.53。 */
function relLines(d) {
  if (!INC) return [];
  if (d.archived) return ['历史参考对照：F ' + (Fv(d) >= Fv(INC) ? '+' : '') + (Fv(d) - Fv(INC)).toFixed(3) + '（已丢失权重 · 不计入当前排名与非谱系图）'];
  var out = [];
  out.push('vs 最强一批均值：F ' + (Fv(d) >= Fv(INC) ? '+' : '') + (Fv(d) - Fv(INC)).toFixed(3) +
    ' ‖ 名次 ' + (d.rk != null ? ('第 ' + d.rk + ' vs 第 ' + INC.rk + '（' + (d.rk < INC.rk ? '强 ' + (INC.rk - d.rk) + ' 位' : '落后 ' + (d.rk - INC.rk) + ' 位') + '）') : '未计入排名'));
  return out;
}
function paintCard() {
  var el = document.getElementById('card'); if (!el) return;
  var i = st.sel === null ? -1 : nOf(st.sel);
  if (i < 0 || !P[i]) { el.style.display = 'none'; el.textContent = ''; return; }
  var d = P[i];
  var head = d.id + (d.archived ? ' 【已丢失权重的旧数据参考】' : '') + (d.lin ? ' 【' + d.lin + '】' : '') + (d.pt ? ' ‖ ' + d.pt + ' 带成员' : (d.ph ? ' ‖ 曾入冠军池' : '')) + (d.kin ? ' 〔' + d.kin + '〕' : '')
    + (d.sv && String(d.id).indexOf('SLOT-') === 0 ? ' v' + d.sv : '');   /* §E463 卡上给全身份 */
  var _ch = (st.chain && st.mode !== 'tree') ? ensureChain() : null;
  var _missChain = (_ch && _ch.missingNames && _ch.missingNames.length)
    ? ['⚠ 追溯链存在缺失（已跨越/略过失权祖先直连现存节点）：' + _ch.missingNames.join(' → ')] : [];
  var body = [head,
    '家族 ' + d.fam + '（' + (famSummary(famLab(d)) || '—') + '）· 版本 ' + (batchOf(d) || '—') + ' · 训出 ' + (d.ts || '—') + (d.sh ? ' ‖ 上线 ' + d.sh + ' ' + d.sv : ''),
    (d.archived ? '[旧数据参考] ' : '') + 'F = ' + Ftxt(d) + '（' + BANDLBL + ' ' + Fv(INC).toFixed(3) + '）· 四格夺1率（当前桌）= ' + H4STR(d) + ' · S = ' + d.S.toFixed(2),
    /* §E449 这两处原来写 slice(0, 90) / slice(0, 60)：卡是 white-space:pre（不折行），长句会把卡撑到横贯画布，
     *   当时拿截断挡住那件事。现在卡改成 pre-wrap（400px 内自己折行、超高滚），截断就只剩坏处了：
     *   实测全库 why 最长 131 字符（R391）‖ pb 最长 128（v7tgt4-63）⇒ 折行后最多 4 行，装得下；
     *   而不截的话 v7seat24-31 那条本来读得出"四条腿各差多少"，截 60 就断成"场B 清场 0.20 < "（阈值那半句没了）。
     *   这张卡是"为什么这枚不能上槽"的唯一自证位，半句等于没写。*/
    '进池体检：' + (d.pv === 1 ? '✅ ' + (d.pvText || 'pass') : (d.pv === 0 ? '⛔ ' + String(d.pb || d.pvText) : '未测')) +
    ' ‖ 过线：短程 ' + RYESNO(d.oks) + (d.oks === 0 && d.fshorts ? '：' + failItems(d.fshorts) : '') + ' ‖ 长程 ' + RYESNO(d.okl) + (d.okl === 0 && d.flongs ? '：' + failItems(d.flongs) : '') +
    /* 卡片只保留当前桌形的短程 / 长程两把纯桌闸。 */
    /* §E590 池层（读 pool-members.tsv，不重算）：这一行回答的是"玩家现在这局会不会遇到它、遇上了算哪一档"。 */
    (d.pt ? ' ‖ 冠军池：' + d.pt + ' 档' + (d.pi ? '（点名）' : '') +
      ' · 人席否决 ' + (d.psk === null || d.psk < 0 ? '没量过' : d.psk + ' 格') : '')
  ].concat(_missChain).concat(relLines(d)).concat(d.dn > 1 ? ['⚠ 同一份权重占 ' + d.dn + ' 行：' + String(d.dups).split(',').slice(0, 4).join(' ‖ ') + (d.dn > 4 ? ' 等 ' + d.dn + ' 行' : '')] : []);
  el.style.display = 'block'; el.textContent = body.join('\\n');
  floatApply(el, 'cardPos');   /* §E462 卡是盖住数据最多的那块（实测 39 枚，含 12 枚历代冠军）⇒ 也要能拖走 */
}
/* 冠军序列 + 对比表。⚠ 排序键是**上线时刻**（ship-scan 从 git 逐提交算槽文件权重指纹抽的），
 *   抽不到的（实测 v7new6-94/96：coords.tsv 的 lineage 列把它们标成"历代上槽"，git 里那两条只是 v1.5.114
 *   标题"同时记 v7new6"的顺带点名 ⇒ 从没真进过槽）退回训出时刻，并在行上标"未上槽"，不假装知道。 */
function champList() {
  var a = [];
  for (var i = 0; i < N; i++) if (P[i].lin) a.push(i);
  a.sort(function (x, y) { var ax = P[x].sh || ('~' + (P[x].ts || '')), ay = P[y].sh || ('~' + (P[y].ts || ''));
    return String(ax).localeCompare(String(ay)) || P[x].rk - P[y].rk; });
  return a;
}
function paintSide() {
  var el = document.getElementById('side'); if (!el) return;
  if (!st.side) { el.style.display = 'none'; return; }
  el.style.display = 'block'; el.innerHTML = '';
  floatApply(el, 'sidePos');   /* §E462 */
  /* 让开图例：图例的高度随口径变（F 档三行、pm 档两行…），写死 top 一定会盖住它 —— 第一版截图就是
   *   把"加测过（F 底 0.17）"那行压在冠军序列底下。按图例实际底边算，两块永远各占各的。 */
  var lg = document.getElementById('legend');
  if (!st.sidePos) el.style.top = (lg && lg.offsetHeight ? lg.offsetTop + lg.offsetHeight + 10 : 172) + 'px';   /* §E462 拖过就不再跟图例 */
  var h = document.createElement('h4');
  h.textContent = '冠军序列（按上线时刻 · ' + champList().length + ' 枚）· 点一下加入对比';
  el.appendChild(h);
  var CH = champList();
  for (var j = 0; j < CH.length; j++) { (function (i) { var d = P[i];
    var b = document.createElement('button');
    b.className = (st.cmp.indexOf(d.id) >= 0 ? 'on ' : '');
    b.textContent = (d.sh ? '' : '⚠') + labOf(d) +   /* §E463 序列里也标版本号（原来 16 枚全是 SLOT-8位哈希，读不懂）*/
      /* §E463 标签已经换成版本号的那几枚，第二栏就别再把同一个版本号抄一遍 ⇒ 让位给全 id（身份还在，只是排在可读名后面）*/
      ' ‖ ' + (labOf(d) === d.sv ? d.id : (d.sv || (d.sh ? '' : '未上槽'))) + ' ‖ ' + (d.sh ? d.sh.slice(5, 10) : (d.ts || '').slice(5, 10)) +
      ' ‖ F ' + Ftxt(d) + ' ‖ 四格 h2/h3/h5/h8 ' + H4STR(d);
    b.title = ('id ' + d.id + (d.wid ? ' ‖ 权重 ' + d.wid : '') + '\\n' + (d.sh ? '上线 ' + d.sh : 'git 里没找到上槽提交 ⇒ 按训出时刻 ' + (d.ts || '—') + ' 排（这枚从没真进过槽）')) +
      '\\n名次 ' + (d.rk != null ? '第 ' + d.rk : '未排名') + ' ‖ 权重 ' + WSTR() +
      '\\n短程四格 h2/h3/h5/h8 ' + H4STR(d, '') + ' ‖ X̄₄短 ' + X4F(d, '') +
      '\\n长程四格 h2/h3/h5/h8 ' + H4STR(d, 'L') + ' ‖ X̄₄长 ' + X4F(d, 'L') + ' ‖ 加权差(长−短) ' + X4D(d) +
      '\\nS ' + d.S.toFixed(2);
    b.onclick = function () { var k = st.cmp.indexOf(d.id);
      if (k >= 0) st.cmp.splice(k, 1); else { if (st.cmp.length >= 7) { st.cmp.shift(); } st.cmp.push(d.id); }
      st.sel = d.id; recomputeVIS(); paintCard(); paintSide(); buildFamBar(); req(); };
    el.appendChild(b); })(CH[j]); }
  if (st.cmp.length > 1) {
    var h2 = document.createElement('h4'); h2.style.marginTop = '10px'; h2.textContent = '对比（' + st.cmp.length + ' 枚）';
    el.appendChild(h2);
    var tb = document.createElement('table'), tr, i2;
    function row(lab, fn) { tr = document.createElement('tr'); var th = document.createElement('th'); th.textContent = lab; tr.appendChild(th);
      for (var q = 0; q < st.cmp.length; q++) { var td = document.createElement('td'); var d = P[nOf(st.cmp[q])];
        td.textContent = d ? fn(d) : '—'; tr.appendChild(td); } tb.appendChild(tr); }
    row('上线', function (d) { return d.sh ? d.sh.slice(5, 10) : '未上槽'; });
    row('名次', function (d) { return d.rk != null ? '第' + d.rk : '未排名'; });
    row('X̄₄（四格加权）', function (d) { var x = X4(d); return x === null ? '未测' : x.toFixed(3) + (X4miss(d).length ? '（缺N:' + X4miss(d).join(',') + '）' : ''); });
    row('四格原值 X2/X3/X5/X8', function (d) { var f = function (v) { return v === null || v === undefined ? '–' : (+v).toFixed(3); }; return f(d.X2) + ' / ' + f(d.X3) + ' / ' + f(d.X5) + ' / ' + f(d.X8); });
    row('F', function (d) { return Ftxt(d); });
    row('ΔF vs 最强一批', function (d) { return fKnown(d) ? ((Fv(d) - Fv(INC) >= 0 ? '+' : '') + (Fv(d) - Fv(INC)).toFixed(3)) : '未测'; });
    row('四格夺1率（当前桌）', function (d) { return H4STR(d); });
    row('S 广度', function (d) { return d.S.toFixed(2); });
    row('当选键', function (d) { return d.mxsc === null || d.mxsc === undefined ? '未测' : d.mxsc.toFixed(3); });   /* §E600-A：原来是「当选键差」（对某一枚参照包取差），参照物退场后改画绝对值 */
    row('进池体检', function (d) { return d.pvText || '未测'; });
    row('过线', function (d) { return RYESNO(RSUBJ(d)); });   /* 原来这行叫「最优」，可它印的是过/不过，不是名次 */
    row('珠/局', function (d) { return (d.chg === null || isNaN(d.chg)) ? '—' : d.chg.toFixed(2); });
    row('浪费ep', function (d) { return (d.waste === null || isNaN(d.waste)) ? '—' : d.waste.toFixed(2); });
    el.appendChild(tb);
    var note = document.createElement('div'); note.style.color = 'var(--dim)'; note.style.marginTop = '5px';
    note.textContent = '⚠ 同屏最多留 7 列（第 8 枚挤掉最早的）。';
    el.appendChild(note);
  }
}
document.getElementById('batch').addEventListener('change', function () {
  /* 11-05 上午（用户）：版本 = **另一套投影** ⇒ 换版本就换页（页内坐标是本页这批点自己拟合出来的，拿去过滤另一批点是假坐标）。
   *   目标页就是本页（或 VER_PAGES 为空）时，退回原来的页内过滤，行为与旧版逐字同。
   *   11-06 夜（单页化）：PROJCOLS 页 = 页内**换投影**（VER_PAGES 必为空 ⇒ 本来就走这支）：
   *   setProj 把可见点的 x2/y2 与 x3/y3/z3 换成那一版自己的 fit 列并作废几何缓存 —— "换视图必须连坐标一起重算"
   *   这条裁定在页内兑现，不再靠换页。 */
  var k = this.value, tp = (typeof VER_PAGES !== 'undefined' && VER_PAGES[k]) ? VER_PAGES[k] : '';
  if (tp && tp !== SELF_PAGE && !NAVLOCK) { location.href = tp; return; }
  st.batch = k;
  recalcRank();
  if (PROJCOLS && typeof setProj === 'function') setProj(k);
  recomputeVIS();
  syncIso();
  buildFamBar(); paintSide(); req(); });
/* ===== 单页化：换投影 = 换可见点的二维/三维坐标 + 作废几何缓存 + 相机复位 =====
 * 地图与三维行为轴消费不同维度的 fit，但两者必须来自同一个版本子集。 */
function setProj(kind) {
  if (!PROJCOLS) return;
  PCUR = (kind === '1.8' || kind === '2.0') ? kind : 'all';
  for (var i = 0; i < N; i++) {
    var q = PCUR === '1.8' ? P[i].pj18 : (PCUR === '2.0' ? P[i].pj20 : P[i].pjAll);
    var q3 = PCUR === '1.8' ? P[i].pj318 : (PCUR === '2.0' ? P[i].pj320 : P[i].pj3All);
    if ((PCUR === 'all' || batchOf(P[i]) === PCUR) && (!q || !q3)) {
      throw new Error('版本 ' + PCUR + ' 缺投影：' + P[i].id + '（拒绝沿用旧坐标）');
    }
    if (q) { P[i].x2 = q[0]; P[i].y2 = q[1]; }
    if (q3) { P[i].x3 = q3[0]; P[i].y3 = q3[1]; P[i].z3 = q3[2]; }
  }
  if (typeof recomputePV === 'function') recomputePV(PCUR);
  for (var kb in NBK) delete NBK[kb];
  FL = null;
  FSRT.key = ''; _FR.k = ''; _SCR.k = '';
  LCHKEY = '#reset';                     /* 壳/链拓扑缓存随坐标空间作废（与 st.chain 翻转同一招） */
  document.getElementById('reset').onclick();
}
/* ===== §E371 强度窗口（用户："默认显示全范围，然后可以手动拉强度上下顶点，用满色域渲染中间的点而超出范围的不显示"）
 *   §E378 换成一根竖轴（用户 10-07：「F窗口用两个独立的轴调很奇怪，你直接做到右边图例边上，用一根纵轴两个端点可拖动来表示范围」）
 *   整根 = 全库 F 值域的比例 [0,1]（顶 = 高 F）‖ 亮段 = 当前窗口 ‖ 两个黄柄 = 窗口的两端，可拖、双击回全范围。
 *   两端不许交叉（交叉就顶住对方留最小缝 ⇒ 图上永远有东西可看，不会出现"拉到看不见还以为是数据没了"的空图），
 *   但**各自必须能拉到 0 与 1** —— 窗口存的是比例，所以换 T 之后不漂移。 */
function nWin() { var n = 0; for (var i = 0; i < N; i++) if (!P[i].archived && inWin(P[i])) n++; return n; }
var WINAX = null;                       /* 图例里那根轴的 canvas（paintLegend 每次重建图例 ⇒ 这里跟着换一份）*/
var AXW = 26, AXH = 150;                /* CSS 尺寸；位图按 dpr（§E372 的教训：指针换算必须按实际盒子，不是按 dpr 反推）*/
function axY(f, H) { return (1 - f) * H; }
function winaxDraw() {
  var c = WINAX; if (!c) return;
  var a = c.getContext('2d'), W = c.width, H = c.height, d = devicePixelRatio, x = Math.round(W / 2);
  a.clearRect(0, 0, W, H);
  a.strokeStyle = 'rgba(159,176,204,.55)'; a.lineWidth = Math.max(1, d);
  a.beginPath(); a.moveTo(x, axY(1, H)); a.lineTo(x, axY(0, H)); a.stroke();          /* 整根 = 全库值域 */
  a.strokeStyle = '#7fd1ff'; a.lineWidth = 3 * d;
  a.beginPath(); a.moveTo(x, axY(st.fhi, H)); a.lineTo(x, axY(st.flo, H)); a.stroke(); /* 亮段 = 窗口内 */
  a.fillStyle = '#ffd166';
  a.fillRect(0, axY(st.fhi, H) - 2.5 * d, W, 5 * d);
  a.fillRect(0, axY(st.flo, H) - 2.5 * d, W, 5 * d);
}
function winaxFrac(e, box) {   /* box = 按下那一刻量好的 CSS 盒（不在拖动中途重量：那一帧图例可能正被重建，
                                 *   拿到的会是 0×0 ⇒ 端点会跳一下。§E372 同一族：换算只许按实际盒子。*/
  return Math.max(0, Math.min(1, 1 - (e.clientY - box.top) / (box.height || 1))); }
function winaxBind(c) {
  c.style.cursor = 'ns-resize';
  c.addEventListener('pointerdown', function (e) {
    var box = c.getBoundingClientRect(), H = c.height || 1;
    var f0 = winaxFrac(e, box);
    /* 按下时先判抓哪一端：出厂态两柄一个在顶一个在底，中点等距 ⇒ 拿到的是下沿（判据里明写着这条） */
    var hold = Math.abs(axY(st.flo, H) - (1 - f0) * H) <= Math.abs(axY(st.fhi, H) - (1 - f0) * H) ? 'lo' : 'hi';
    /* 拖动中的监听挂 **window** 而不是这张 canvas：drawBody() 每帧调 paintLegend() 重建图例，
     *   绑在 canvas 上的 move 会随节点一起被换掉 ⇒ 用户报的"每次只能动一格"就是这么来的（实测：一次按下只吃一次 move）。*/
    var mv = function (ev) { var f = winaxFrac(ev, box);
      if (hold === 'lo') setWinLight(f, st.fhi); else setWinLight(st.flo, f); };
    var up = function () { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      setWin(st.flo, st.fhi); };   /* 收尾走一次全量：家族条与侧栏的计数要跟着窗口掉 */
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    e.preventDefault();
  });
  c.addEventListener('dblclick', function () { setWin(0, 1); });
}
/* ===== §E462 浮层做成可拖动件（用户 10-08：「你干脆可以把这个图例整体做成可动件试试，
 *   让他可以在页面上拖动，这样就永远不会遮挡了」）=====
 *   §E455 量出来的账：图例只压住 0~16 枚点，真正盖住数据的是选中卡（39 枚，含 12 枚历代冠军）与冠军序列（26 枚）
 *   ⇒ 所以**三块一起**能拖（图例 / 选中卡 / 冠军序列），只拖图例解决不了用户指的那个问题。
 *   位置存在 st 里（切模式、换色档、重建图例都不跳回原位），双击复位。
 *   ⚠ 三条不能碰坏的：① 图例里那根窗口轴自己听 pointerdown（拖两个柄）⇒ 拖动必须让开它和图例里的按钮；
 *     ② paintLegend 每帧重建 children ⇒ 监听只能绑在常驻节点上（绑到子元素每帧就没，§E378 同一族）；
 *     ③ 卡与侧栏自己有 overflow:auto 滚动 ⇒ 只有"按下没移动"才算单击，移动过就别抢滚动。 */
function floatClamp(el, x, y) {
  var wr = document.getElementById('wrap'); if (!wr || !el) return [0, 0];
  return [Math.max(0, Math.min(Math.max(0, wr.clientWidth - el.offsetWidth), x)),
          Math.max(0, Math.min(Math.max(0, wr.clientHeight - el.offsetHeight), y))]; }
function floatApply(el, key) {
  if (!el) return;
  var d = FLOAT_DEF[key];
  if (!st[key]) { el.style.left = d.left; el.style.right = d.right; el.style.top = d.top; el.style.bottom = d.bottom; return; }
  var p = floatClamp(el, st[key][0], st[key][1]); st[key] = p;
  el.style.right = 'auto'; el.style.bottom = 'auto'; el.style.left = p[0] + 'px'; el.style.top = p[1] + 'px';
  if (key === 'lgPos') { var sd = document.getElementById('side');   /* 侧栏本来贴在图例下面 ⇒ 图例拖走它跟着走 */
    if (sd && st.side && !st.sidePos) sd.style.top = (p[1] + el.offsetHeight + 10) + 'px'; } }
var FLOAT_DEF = { lgPos: { left: 'auto', right: '6px', top: '12px', bottom: 'auto' },
  cardPos: { left: '14px', right: 'auto', top: 'auto', bottom: '34px' },
  sidePos: { left: 'auto', right: '14px', top: '172px', bottom: 'auto' } };
function floatBind(el, key) {
  if (!el || el._fBound) return; el._fBound = 1;
  el.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    if ((key === 'cardPos' || key === 'sidePos') && e.pointerType === 'touch') return;
    var t = e.target;
    while (t && t !== el) { if (t.id === 'winax' || t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'SELECT') return;
      t = t.parentNode; }
    var wr = document.getElementById('wrap'), wrr = wr.getBoundingClientRect(), r = el.getBoundingClientRect();
    var ox = e.clientX - r.left, oy = e.clientY - r.top;
    if (!st[key]) st[key] = [r.left - wrr.left, r.top - wrr.top];
    var p0 = st[key].slice(), moved = 0;
    var mv = function (ev) { var nx = ev.clientX - wrr.left - ox, ny = ev.clientY - wrr.top - oy;
      if (Math.abs(nx - p0[0]) + Math.abs(ny - p0[1]) > 2) moved = 1;
      st[key] = [nx, ny]; floatApply(el, key); };
    var up = function () { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (moved && key === 'lgPos') { var sd = document.getElementById('side'); if (sd && st.side) sd.style.top = el.style.top; }
      if (!moved) el._fTap = 1; };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    e.preventDefault();
  });
  el.addEventListener('dblclick', function () { st[key] = null; floatApply(el, key); if (key === 'lgPos') paintSide(); });
}
function floatBindAll() {
  floatBind(document.getElementById('legend'), 'lgPos');
  floatBind(document.getElementById('card'), 'cardPos');
  floatBind(document.getElementById('side'), 'sidePos');
  floatApply(document.getElementById('legend'), 'lgPos'); }
function paintWin() {
  var el = document.getElementById('wv'); if (!el) return;
  el.textContent = winFull() ? '全范围 (' + N + ')'
    : winLo().toFixed(2) + '..' + winHi().toFixed(2) + ' (' + nWin() + '/' + N + ')';
  el.style.color = (!winFull() && !inWin(INC)) ? '#ffb454' : 'var(--dim)';
  winaxDraw();
  markWinPre();   /* 手拖过轴之后，档位按钮的高亮必须跟着掉（否则"看着还停在现役±10pt"其实是另一段） */
}
function applyWin(a, b) {
  st.flo = Math.max(0, Math.min(0.995, a)); st.fhi = Math.min(1, Math.max(st.flo + 0.005, b));
}
function setWin(a, b) { applyWin(a, b); recomputeVIS(); buildFamBar(); paintSide(); paintWin(); req(); }
/* 拖动途中只走这一条：家族条与侧栏每帧重建一次会吃掉整帧预算（§E293 ⑥ 那句"卡死"的同一个来源），
 *   而它们读的是"窗内有几枚"，拖完由 setWin 补一次全量就够。 */
function setWinLight(a, b) { applyWin(a, b); recomputeVIS(); paintWin(); req(); }
/* ===== §E373 默认档位（用户："你其实可以给几个默认的缩放档位（比如当前不加旧包就可以当做一个档位）"）=====
 *   每个档位给一组 [flo, fhi]（仍是"占全库 F 值域的比例"），点一下就把两端推过去；手拖滑杆后高亮自动跟。
 *   need:1 的两档**只在旧冠军真的被画进图里时出现**（要不要画 = 待裁），所以现在这张图上只会有两档 ——
 *   这不是省事，是"库里没有的东西不许做成按钮"（点了没反应的那种控件比没有控件更坏）。 */
function frOf(list) { var a = Infinity, b = -Infinity;
  for (var i = 0; i < list.length; i++) { var v = Fv(list[i]); if (v < a) a = v; if (v > b) b = v; }
  return [a, b]; }
function onlyOld() { var a = []; for (var i = 0; i < N; i++) if (P[i].old) a.push(P[i]); return a; }
/* §E376 自检要用的一份**独立**算法：页面上那两档是 frOf(...)+toFrac(...) 算的，判据不能也拿它们自己当期望值
 *   （那就是"信代码自己的说法"，第 91 条红过的那件事）。这里从 Fv 直接重算一遍分位，只用到加减除。
 *   返回 [低端分位, 高端分位, 旧包枚数]；没有旧包时第三项为 0 ⇒ 自检里那两档本来就该不出现。 */
function oldBand() {
  var lo = Infinity, hi = -Infinity, n = 0, i;
  for (i = 0; i < N; i++) if (P[i].old) { var v = Fv(P[i]); if (v < lo) lo = v; if (v > hi) hi = v; n++; }
  if (!n) return [0, 1, 0, 0];
  var a = Infinity, b = -Infinity;
  for (i = 0; i < N; i++) { if (P[i].archived) continue; var w = Fv(P[i]); if (w < a) a = w; if (w > b) b = w; }
  var sp = (b - a) || 1, eps = sp * 1e-9, inb = 0;
  for (i = 0; i < N; i++) { if (P[i].archived) continue; var v2 = Fv(P[i]); if (v2 >= lo - eps && v2 <= hi + eps) inb++; }   /* §E569：与 inWin 同一条边界判定（共用 epsilon），否则"段里的枚数"和"点下去窗内的枚数"永远差一枚压线的 */
  return [(lo - a) / sp, (hi - a) / sp, n, inb];
}
function toFrac(lo, hi) { var r = FR(), w = (r[1] - r[0]) || 1; return [(lo - r[0]) / w, (hi - r[0]) / w]; }
var WINPRE = [
  { n: '全范围', t: '把两端推回全库 F 的最小/最大（= 出厂态）', f: function () { return [0, 1]; } },
  { n: '困难席±10pt', t: '以' + BANDLBL + '那一档为中心开 20pt 的窗 —— 读"谁真能超过困难席平均水平"用的就是这一段',
    f: function () { var c = Fv(INC); return toFrac(c - 0.10, c + 0.10); } },
  { n: '旧冠军段', need: 1, t: '把两端推到旧冠军那一批的 F 区间。⚠ 它切的是**数值**不是**类别** ⇒'
    + '同一段里的今天的候选也会一起留下（要看那 16 枚自己，用左侧搜索框或冠军序列）',
    f: function () { var q = frOf(onlyOld()); return toFrac(q[0], q[1]); } },
];
function hasOldPacks() { for (var j = 0; j < N; j++) if (P[j].old) return true; return false; }
function winPreIndex() {
  for (var i = 0; i < WINPRE.length; i++) { var w = WINPRE[i]; if (w.need && !hasOldPacks()) continue;
    var r = w.f(); if (Math.abs(r[0] - st.flo) < 0.002 && Math.abs(r[1] - st.fhi) < 0.002) return i; }
  return -1; }
function markWinPre() { var sel = document.getElementById('winpreSel'); if (!sel) return; sel.value = String(winPreIndex()); }
function buildWinPre() { var el = document.getElementById('winpre'); if (!el) return;
  el.innerHTML = '';
  var lab = document.createElement('span'); lab.textContent = '档位'; el.appendChild(lab);
  var sel = document.createElement('select'); sel.id = 'winpreSel';
  sel.title = '默认缩放档位：选一个把强度窗推到那一段；手拖滑杆后自动回「自定义」';
  var o0 = document.createElement('option'); o0.value = '-1'; o0.textContent = '自定义（手拖）'; sel.appendChild(o0);
  for (var i = 0; i < WINPRE.length; i++) { var w = WINPRE[i]; if (w.need && !hasOldPacks()) continue;
    var o = document.createElement('option'); o.value = String(i); o.textContent = w.n; o.title = w.t; sel.appendChild(o); }
  sel.onchange = function () { var v = +this.value; if (v < 0) return; var r = WINPRE[v].f(); setWin(r[0], r[1]); };
  el.appendChild(sel); markWinPre(); }
buildWinPre();
paintWin();
document.getElementById('bside').onclick = function () { st.side = !st.side; this.classList.toggle('on', !!st.side); paintSide(); };
document.getElementById('edges').addEventListener('change', function () { st.edges = this.value; req(); });
/* ===== §E763 追溯链开关（只有那三张图吃它，见 chainOf 上面那段主语声明）===== */
function paintChainBtn() { var b = document.getElementById('chainb'); if (!b) return;
  var s = chainNote();
  /* 只在真的变了才写 DOM：这句挂在 drawBody 末尾，每帧都会经过（拖一次平移 = 几十帧）。 */
  if (b.classList.contains('on') !== !!st.chain) b.classList.toggle('on', !!st.chain);
  if (b.textContent !== s) b.textContent = s; }
document.getElementById('chainb').addEventListener('click', function () {
  st.chain = st.chain ? 0 : 1; LCHKEY = '#reset';   /* 拓扑缓存随开关作废，否则翻回来还是上一份 */
  paintChainBtn(); req(); });
paintChainBtn();   /* 出厂那句必须与 st.chain 一致（写死在模板里的"追溯链：开"只是初值，真状态由这里覆盖） */
buildBatchSel();
/* ⑤ 底色模块：预设 + 取色器，按亮度翻墨色（亮底必须深字，否则对比度就是用户说的那个问题）*/
function lum(c) { var r = parseInt(c.slice(1, 3), 16) / 255, gg = parseInt(c.slice(3, 5), 16) / 255, b = parseInt(c.slice(5, 7), 16) / 255;
  return 0.2126 * r + 0.7152 * gg + 0.0722 * b; }
function setBg(c) {
  st.bg = c; var L = lum(c), lite = L > 0.45;
  st.ink = lite ? '#0d1420' : '#eef4ff'; st.dim = lite ? '#4a5670' : '#9fb0cc';
  var d = document.documentElement.style;
  d.setProperty('--bg', c);
  d.setProperty('--panel', lite ? '#dfe6f2' : shade(c, 8));
  d.setProperty('--btn', lite ? '#ffffff' : shade(c, 16));
  d.setProperty('--ink', lite ? '#141a26' : '#dce6f5');
  d.setProperty('--dim', lite ? '#4d5872' : '#9fb0cc');
  /* 图例浮在右上，会压住点云右缘的标签 ⇒ 给它一层与底色同系的半透明底，读得清又不假装是数据 */
  var lg = document.getElementById('legend');
  if (lg) lg.style.background = 'rgba(' + parseInt(c.slice(1, 3), 16) + ',' + parseInt(c.slice(3, 5), 16) + ',' + parseInt(c.slice(5, 7), 16) + ',.82)';
  d.setProperty('--line', lite ? '#b7c2d6' : '#33415c');
  var _bgcEl = document.getElementById('bgc');
  if (_bgcEl) _bgcEl.title = '自定义底色 · 当前 ' + c + (lite ? '（浅底 ⇒ 深色字）' : '（深底 ⇒ 浅色字）');
  var _bgn = document.getElementById('bgn');
  if (_bgn) _bgn.textContent = c + (lite ? '（浅底 ⇒ 深色字）' : '（深底 ⇒ 浅色字）');
  req();
}
function shade(c, amt) { var r = Math.min(255, parseInt(c.slice(1, 3), 16) + amt), gg = Math.min(255, parseInt(c.slice(3, 5), 16) + amt),
  b = Math.min(255, parseInt(c.slice(5, 7), 16) + amt); return 'rgb(' + r + ',' + gg + ',' + b + ')'; }

/* ===== §E372 指针 → 位图：一律按**实际 CSS 盒**换算，不再假设"1 CSS px = devicePixelRatio 位图像素" =====
 *   那个假设只在 cv.width == rect.width·dpr 时成立，而装载序列 fit0(); buildFamBar(); … 会让盒子在 fit0 之后
 *   再变一次（家族条 / 工具栏折行都会吃掉画布高度）⇒ 位图被 CSS 纵向压扁，而换算按 dpr 算
 *   ⇒ **越靠下偏得越多**，正是用户 10-06 说的"光标要在偏下的地方才能选中当前点"（实测 1600×900：位图 597 高、盒子 581 高）。
 *   另一半修法在下面那条 ResizeObserver：它让位图尺寸跟着盒子走 ⇒ 图不糊、比例也对。 */
function ptrXY(clientX, clientY) { var r = cv.getBoundingClientRect();
  return [(clientX - r.left) * (r.width > 0 ? cv.width / r.width : 1),
    (clientY - r.top) * (r.height > 0 ? cv.height / r.height : 1)]; }

/* ---- 交互：桌面支持 左键按模式平移/旋转（立体/三维默认左键旋转防在线右键手势）、Alt/Shift/中键反相切换；触屏支持单指拖动+双指捏合缩放与平移 ---- */
var drag = null, dragMoved = 0, touchSt = null;
function makeCamSnap() {
  return { ox: st.ox, oy: st.oy, yaw: st.yaw, pit: st.pit, ox3: st.ox3, oy3: st.oy3, tX: st.tX, tY: st.tY };
}
function camPivotClient() {
  var r = cv.getBoundingClientRect();
  var cx = r.left + r.width * 0.5, cy = r.top + r.height * 0.5;
  var sx = cv.width > 0 ? r.width / cv.width : 1, sy = cv.height > 0 ? r.height / cv.height : 1;
  if (st.mode === 'map') {
    cx += st.ox * sx;
    cy += (0.06 * cv.height * st.elev + st.oy) * sy;
  } else if (st.mode === '3db') {
    cx += st.ox3 * sx;
    cy += (0.06 * cv.height + st.oy3) * sy;
  }
  return [cx, cy];
}
var ROT_KY = 0.006;   /* 轨道相机：水平/垂直拖动直接映射到 yaw/pitch（rad per CSS px） */
var ROT_KP = 1 / 200;
function makeRotState(x0, y0) { return { px: x0, py: y0 }; }
function rotStep3D(rotSt, x, y, sign) {
  /* 2026-12-19：去掉绕画布中心的角度积分/枢纽死区。
   * 旧式 dYaw 取 atan2 差值 ⇒ 径向拖动 Δ角=0、贴近中心 (<24px) 无 yaw、上下半区方向相反；
   * 改为标准轨道相机：last-pointer → current-pointer 的位移直接驱动 yaw/pitch，
   * 不依赖落鼠位置与半径；pitch 到边界只停该轴，水平拖动仍有效。 */
  var dx = x - rotSt.px, dy = y - rotSt.py;
  rotSt.px = x; rotSt.py = y;
  return [-sign * dx * ROT_KY, dy * ROT_KP];
}
function dragKind(btn, altKey, shiftKey) {
  if (btn === 2) return 'rot';
  var base = curDragAct();
  if (btn === 1 || altKey || shiftKey) return base === 'rot' ? 'pan' : 'rot';
  return base;
}
function applyRotateStep(rotSt, snap, x, y, cdx, cdy) {
  if (!rotSt) rotSt = { px: x - cdx, py: y - cdy };
  if (st.mode === 'map') {
    if (st.elev <= 0.05) {
      var piv = camPivotClient();
      var u0 = rotSt.px - piv[0], v0 = rotSt.py - piv[1], u1 = x - piv[0], v1 = y - piv[1];
      if (Math.hypot(u0, v0) > 12 && Math.hypot(u1, v1) > 12) {
        var dAng = Math.atan2(v1, u1) - Math.atan2(v0, u0);
        if (dAng > Math.PI) dAng -= 2 * Math.PI; else if (dAng < -Math.PI) dAng += 2 * Math.PI;
        st.yaw += dAng;
      } else {
        st.yaw += (rotSt.py < piv[1] ? 1 : -1) * (x - rotSt.px) / 160;
      }
      rotSt.px = x; rotSt.py = y;
    } else {
      var s3 = rotStep3D(rotSt, x, y, 1);
      st.yaw += s3[0]; st.pit = Math.max(0.06, Math.min(1.62, st.pit + s3[1]));
    }
  } else if (st.mode === '3db') {
    var s3b = rotStep3D(rotSt, x, y, 1);
    st.yaw += s3b[0]; st.pit = Math.max(0.06, Math.min(1.5, st.pit + s3b[1]));
  } else if (st.mode === 'tree') {
    if (st.elev > 0.05) {
      var s3t = rotStep3D(rotSt, x, y, -1);
      st.yaw += s3t[0]; st.pit = Math.max(0.06, Math.min(1.62, st.pit + s3t[1]));
    }
  }
}
function applyPanDelta(snap, cdx, cdy) {
  var sx = cdx * devicePixelRatio, sy = cdy * devicePixelRatio;
  if (st.mode === 'map') { st.ox = snap.ox + sx; st.oy = snap.oy + sy; }
  else if (st.mode === '3db') { st.ox3 = snap.ox3 + sx; st.oy3 = snap.oy3 + sy; }
  else if (st.mode === 'tree') {
    /* §E379：通过逆相机矩阵解算屏幕位移到世界平面的步长。 */
    var cbn = cam(), det = cbn.r[0] * cbn.u[1] - cbn.r[1] * cbn.u[0];
    if (!isFinite(det) || Math.abs(det) < 1e-6) { st.tX = snap.tX + sx; st.tY = snap.tY + sy; }
    else { st.tX = snap.tX + (cbn.u[1] * sx - cbn.r[1] * sy) / det;
      st.tY = snap.tY + (cbn.r[0] * sy - cbn.u[0] * sx) / det; }
  }
}
function applyZoomAt(f, clientX, clientY, shiftAxis, bothTreeAxes) {
  if (!(f > 0) || !isFinite(f)) return;
  if (st.mode === 'map') {
    if (st.elev < 0.5) {
      var wm = ptrXY(clientX, clientY), mx = wm[0], my = wm[1];
      var u = mx - cv.width / 2, v = my - cv.height / 2;
      var k2 = Math.max(0.2, Math.min(60, st.k * f)), rf = k2 / st.k;
      st.ox = u - (u - st.ox) * rf; st.oy = v - (v - st.oy) * rf; st.k = k2;
    } else {
      var k3 = Math.max(0.2, Math.min(60, st.k * f)), rf2 = k3 / st.k;
      st.k = k3; st.ox *= rf2; st.oy *= rf2;
    }
  } else if (st.mode === '3db') {
    st.zoom3 = Math.max(0.15, Math.min(20, st.zoom3 * f));
  } else if (st.mode === 'tree') {
    var wm2 = ptrXY(clientX, clientY), mt = wm2[0], nt = wm2[1];
    if (shiftAxis || bothTreeAxes) {
      var ky = Math.max(0.25, Math.min(40, st.tKy * f)), fy = ky / st.tKy; st.tKy = ky;
      var ay = nt - TPAD.t; st.tY = ay - (ay - st.tY) * fy;
    }
    if (!shiftAxis || bothTreeAxes) {
      var kx = Math.max(0.25, Math.min(240, st.tKx * f)), fx = kx / st.tKx; st.tKx = kx;
      var ax = mt - TPAD.l; st.tX = ax - (ax - st.tX) * fx;
    }
  }
}
cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
cv.addEventListener('mousedown', function (e) {
  if (e.button === 1) e.preventDefault();
  dragMoved = 0;
  cv.style.cursor = 'grabbing';
  drag = { x0: e.clientX, y0: e.clientY, kind: dragKind(e.button, e.altKey, e.shiftKey), snap: makeCamSnap(), rot: makeRotState(e.clientX, e.clientY) };
});
window.addEventListener('mouseup', function () { drag = null; cv.style.cursor = 'grab'; });
window.addEventListener('mousemove', function (e) {
  if (drag) {
    var cdx = e.clientX - drag.x0, cdy = e.clientY - drag.y0;
    if (Math.abs(cdx) + Math.abs(cdy) > dragMoved) dragMoved = Math.abs(cdx) + Math.abs(cdy);
    if (drag.kind === 'rot') applyRotateStep(drag.rot, drag.snap, e.clientX, e.clientY, cdx, cdy);
    else applyPanDelta(drag.snap, cdx, cdy);
    req(); return;
  }
  if (e.target !== cv) return;
  var mm = ptrXY(e.clientX, e.clientY), mx = mm[0], my = mm[1];
  var hit = pickAt(mx, my);
  var t2 = document.getElementById('tip');
  if (hit >= 0) {
    /* §E557（用户 10-09）：悬停数据卡片自适应翻转位置并夹进视口。 */
    t2.textContent = tip(P[hit]);
    t2.style.display = 'block';
    var tp = tipPlace(e.clientX, e.clientY, t2.offsetWidth, t2.offsetHeight);
    t2.style.left = tp[0] + 'px'; t2.style.top = tp[1] + 'px';
  } else t2.style.display = 'none';
});
/* ---- 移动端与触屏支持：单指拖动（按当前交互模式平移或旋转）+ 单指轻点选点 + 双指捏合缩放与中点平移 ---- */
function tDist(t0, t1) { var dx = t1.clientX - t0.clientX, dy = t1.clientY - t0.clientY; return Math.sqrt(dx * dx + dy * dy); }
function tMid(t0, t1) { return [(t0.clientX + t1.clientX) * 0.5, (t0.clientY + t1.clientY) * 0.5]; }
function startTouch1(t, wasMulti) {
  touchSt = { n: 1, x0: t.clientX, y0: t.clientY, t0: Date.now(), moved: 0, multi: wasMulti ? 1 : 0, kind: curDragAct(), snap: makeCamSnap(), rot: makeRotState(t.clientX, t.clientY) };
}
function startTouch2(t0, t1) {
  var mid = tMid(t0, t1);
  touchSt = { n: 2, mx: mid[0], my: mid[1], dist: Math.max(8, tDist(t0, t1)), moved: 99, multi: 1, t0: Date.now() };
}
cv.addEventListener('touchstart', function (e) {
  e.preventDefault();
  var t2 = document.getElementById('tip'); if (t2) t2.style.display = 'none';
  if (e.touches.length >= 2) startTouch2(e.touches[0], e.touches[1]);
  else if (e.touches.length === 1) startTouch1(e.touches[0], 0);
}, { passive: false });
cv.addEventListener('touchmove', function (e) {
  if (!touchSt) return;
  e.preventDefault();
  if (e.touches.length >= 2) {
    if (touchSt.n < 2) { startTouch2(e.touches[0], e.touches[1]); return; }
    var mid = tMid(e.touches[0], e.touches[1]);
    var d = Math.max(8, tDist(e.touches[0], e.touches[1]));
    var mdx = mid[0] - touchSt.mx, mdy = mid[1] - touchSt.my;
    var f = Math.max(0.7, Math.min(1.4, d / touchSt.dist));
    applyPanDelta(makeCamSnap(), mdx, mdy);
    applyZoomAt(f, mid[0], mid[1], false, true);
    touchSt.mx = mid[0]; touchSt.my = mid[1]; touchSt.dist = d;
    req();
  } else if (e.touches.length === 1 && touchSt.n === 1) {
    var cdx = e.touches[0].clientX - touchSt.x0, cdy = e.touches[0].clientY - touchSt.y0;
    var mv = Math.abs(cdx) + Math.abs(cdy);
    if (mv > touchSt.moved) touchSt.moved = mv;
    if (touchSt.kind === 'rot') applyRotateStep(touchSt.rot, touchSt.snap, e.touches[0].clientX, e.touches[0].clientY, cdx, cdy);
    else applyPanDelta(touchSt.snap, cdx, cdy);
    req();
  }
}, { passive: false });
function onTouchEnd(e) {
  if (!touchSt) return;
  e.preventDefault();
  if (e.touches.length >= 2) startTouch2(e.touches[0], e.touches[1]);
  else if (e.touches.length === 1) startTouch1(e.touches[0], 1);
  else {
    if (touchSt.n === 1 && !touchSt.multi && touchSt.moved <= 10 && (Date.now() - touchSt.t0) < 500) {
      var cm = ptrXY(touchSt.x0, touchSt.y0);
      var hit = pickAt(cm[0], cm[1]);
      st.sel = hit >= 0 ? (st.sel === P[hit].id ? null : P[hit].id) : null;
      paintCard(); paintChainBtn(); req();
    }
    touchSt = null;
  }
}
cv.addEventListener('touchend', onTouchEnd, { passive: false });
cv.addEventListener('touchcancel', onTouchEnd, { passive: false });
/* §E338 命中判定（悬停与点击共用一份 ⇒ 不会出现"看着能点、点下去没反应"）：
 *   ① 先按标签包围盒判（倒序找最上层）；② 再按这枚自己的半径判。 */
function curZoom() { return st.mode === 'tree' ? st.tKx : (st.mode === 'map' ? st.k : (st.mode === '3db' ? st.zoom3 : 1)); }
function pickAt(mx, my) {
  for (var li = LAB.length - 1; li >= 0; li--) { var L = LAB[li];
    if (L[4] >= 0 && L[4] < N && VIS[L[4]] && mx >= L[0] && mx <= L[0] + L[2] && my >= L[1] && my <= L[1] + L[3]) return L[4]; }
  var best = -1, bd = 1e9, zk = curZoom();
  for (var i = 0; i < N; i++) { if (!scr[i] || !VIS[i]) continue;
    var dx = scr[i][0] - mx, dy = scr[i][1] - my, d = Math.sqrt(dx * dx + dy * dy) - hitR(P[i], zk);
    if (d < bd) { bd = d; best = i; } }
  return bd > 0 ? -1 : best;
}
/* 点一下 = 选中这枚（再点同一枚 = 取消）；点空白 = 取消选中（仅在未拖动超过 4px 时触发）。 */
cv.addEventListener('click', function (e) {
  if (e.button !== 0) return;
  var cm = ptrXY(e.clientX, e.clientY), mx = cm[0], my = cm[1];
  if (dragMoved > 4) return;
  var hit = pickAt(mx, my);
  st.sel = hit >= 0 ? (st.sel === P[hit].id ? null : P[hit].id) : null;
  paintCard(); paintChainBtn(); req();
});
cv.addEventListener('wheel', function (e) { e.preventDefault();
  var f = e.deltaY < 0 ? 1.12 : 1 / 1.12;
  applyZoomAt(f, e.clientX, e.clientY, e.shiftKey, false);
  req(); }, { passive: false });
/* 平面 ⇄ 立体：同一台相机躺下/起来 + 柱高 0⇄U，520ms 缓动 —— 不是跳页面。
 *   立起方向不碰 yaw（原地立起）；放平方向才把 yaw 插回 FLAT（平面图必须北朝上）。*/
var tw = null;
function toggle3d() {
  var to3d = st.elev < 0.5, tree = st.mode === 'tree';
  /* §E333 谱系图的"立体"只动抬升（st.elev），**不借地图那台相机**：它的视角由 tTilt/tShear 管，
   *   而 yaw/pit 会把地板真的转到侧视 ⇒ 24 行塌成一条线（用户点名的病）。地图那侧维持原行为。*/
  tw = { t0: performance.now(), dur: 520, from: { e: st.elev, y: st.yaw, p: st.pit },
    /* §E362（用户 10-06 晚：「谱系图从 3d 切回 2d 之后没有复位」）：§E352 把谱系图的投影换成读这台相机之后，
     *   旧写法（tree 那一支把 to.y/to.p 设成 st.yaw/st.pit）就变成了"把 yaw/pit 插回它们自己" ⇒ elev 归零只是不留高度，
     *   地板还歪着。现在两个模式的"放平"是同一件事：相机回 FLAT。立起方向仍不碰 yaw（§E296 的"原地立起"）。*/
    to: (to3d && !tree) ? { e: 1, y: null, p: SOLID.pit }
      : to3d ? { e: 1, y: null, p: st.pit }
        : { e: 0, y: FLAT.yaw, p: FLAT.pit } };
  document.getElementById('b3dt').textContent = to3d ? '平面' : '立体';
  if (!st.dragPin) { st.dragAct = (!tree && to3d) ? 'rot' : 'pan'; syncDragBtn(); }
  tick();
}
function tick() {
  if (!tw) return;
  var t = Math.min(1, (performance.now() - tw.t0) / tw.dur), s = t * t * (3 - 2 * t), to = tw.to;
  st.elev = tw.from.e + (to.e - tw.from.e) * s;
  if (to.y !== null) st.yaw = tw.from.y + (to.y - tw.from.y) * s;   /* 立起方向 to.y = null ⇒ yaw 原地不动 */
  st.pit = tw.from.p + (to.p - tw.from.p) * s;
  if (t >= 1) { st.elev = to.e; if (to.y !== null) st.yaw = to.y; st.pit = to.p; tw = null; }
  req();
  if (t < 1) requestAnimationFrame(tick);
}
/* ===== §E620 工具栏分三段 ===== */
var BAR_VIEW = { sortb: ['1d'], fitt: ['map', '1d', '3db'], helpt: ['1d', 'map', 'tree', '3db'], edgerow: ['tree'], bside: ['map', 'tree'], bdrag: ['map', 'tree', '3db'],
  chainb: ['1d', 'map', '3db'],   /* §E763：链条的主语只有这三张（谱系图已有全套父边，见 edgerow） */
  bisos: ['3db'], bh: ['1d', 'map'] };
function barVis() { for (var k in BAR_VIEW) { var el = document.getElementById(k); if (!el) continue;
  el.style.display = BAR_VIEW[k].indexOf(st.mode) >= 0 ? '' : 'none'; } }
var BAR_G3 = ['b3dt', 'bh', 'bdrag', 'bisos', 'bisodet', 'isorow', 'isobwrow', 'isognrow', 'edgerow', 'bside', 'chainb'];
function barGroup() { var bar = document.getElementById('bar'); if (!bar) return;
  var g2 = document.getElementById('g2h'), g3 = document.getElementById('g3h'), anchor = document.getElementById('sortb');
  if (!g2 || !g3 || !anchor) return;
  bar.insertBefore(g2, document.getElementById('reset'));
  bar.insertBefore(g3, anchor);
  BAR_G3.forEach(function (k) { var el = document.getElementById(k); if (el) bar.insertBefore(el, anchor); }); }
barGroup();
var MORE_OPEN = 0, ISO_OPEN = 0, MOB_BAR_OPEN = 0, MOB_LEG_OPEN = 0;
function syncBarMore() {
  var btn = document.getElementById('barMoreBtn'), box = document.getElementById('barMore');
  if (box) box.classList.toggle('open', !!MORE_OPEN);
  if (btn) { btn.classList.toggle('on', !!MORE_OPEN); btn.textContent = MORE_OPEN ? '参数/外观 ▾' : '参数/外观 ▸'; }
}
var _bmb = document.getElementById('barMoreBtn');
if (_bmb) { _bmb.onclick = function () { MORE_OPEN = MORE_OPEN ? 0 : 1; syncBarMore(); }; syncBarMore(); }
function syncMobBar() {
  var bar = document.getElementById('bar'), mb = document.getElementById('mobBarBtn');
  if (bar) bar.classList.toggle('mob-open', !!MOB_BAR_OPEN);
  if (mb) { mb.classList.toggle('on', !!MOB_BAR_OPEN); mb.textContent = MOB_BAR_OPEN ? '收起 ▴' : '更多 ▾'; }
}
var _mbb = document.getElementById('mobBarBtn');
if (_mbb) { _mbb.onclick = function () { MOB_BAR_OPEN = MOB_BAR_OPEN ? 0 : 1; syncMobBar(); }; syncMobBar(); }
function syncMobLeg() {
  var lg = document.getElementById('legend'), mlb = document.getElementById('mobLegBtn');
  if (lg) lg.classList.toggle('mob-open', !!MOB_LEG_OPEN);
  if (mlb) { mlb.classList.toggle('on', !!MOB_LEG_OPEN); mlb.textContent = MOB_LEG_OPEN ? '收起图例 ▴' : '图例 ▾'; }
}
var _mlb = document.getElementById('mobLegBtn');
if (_mlb) { _mlb.onclick = function () { MOB_LEG_OPEN = MOB_LEG_OPEN ? 0 : 1; syncMobLeg(); }; syncMobLeg(); }
function curDragAct() { return st.dragAct === 'rot' ? 'rot' : 'pan'; }
function syncDragBtn() {
  var b = document.getElementById('bdrag'); if (!b) return;
  var r = curDragAct() === 'rot';
  b.textContent = r ? '左键/单指：旋转 ↻' : '左键/单指：平移 ✥';
  b.classList.toggle('on', r);
}
function syncColorUi() {
  var row = document.getElementById('colorrow'), lbl = document.getElementById('colorlbl');
  if (!row) return;
  row.style.opacity = '1';
  if (lbl) lbl.textContent = (st.mode === 'map' && st.color !== 'fam') ? '底图色' : '颜色';
  row.title = st.mode === 'map'
    ? '地图页：选「家族」时点=家族色、底图=F；选其余指标直接染地图底图（点自动转为素点）'
    : '一维 / 谱系 / 三维行为轴：直接控制点颜色（均已开放可切换）';
}
function setMode(m) {
  st.mode = m; st.color = DEF_COLOR[m] || 'fam';
  recomputeVIS();
  barVis();   /* §E620 第三段（本图特有）随视图显隐 */
  buildGroups();   /* 分组的键随颜色口径变 ⇒ 每次换模式都要重建，否则上一口径的颜色表会串色 */
  var cs = document.getElementById('color'); if (cs) cs.value = st.color;
  Array.prototype.forEach.call(document.querySelectorAll('#bar button[data-m]'), function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m); });
  var _ms = document.getElementById('modeSel'); if (_ms) _ms.value = m;
  syncColorUi();
  /* §E331 谱系图共用这同一个"立体"档（st.elev）：地图是"相机躺/立 + 柱高"，谱系图是"行躺平 / 高度=F"。
   *   共用一个开关是刻意的：用户在两个视图间来回看时，"立体"不该是两个各记一份的状态（否则一边立着一边躺着）。*/
  document.getElementById('b3dt').style.display = (m === 'map' || m === 'tree') ? '' : 'none';
  document.getElementById('b3dt').title = m === 'tree' ? '同一张谱系图：点一下让每枚点沿纵轴**原地升起**到它自己的 F 高度（地板不动，右键可压扁/错切）' : '同一张底，平面/立体无缝切换';
  if (m === 'map') { var pp = st.elev < 0.5 ? FLAT : SOLID; st.yaw = pp.yaw; st.pit = pp.pit; }
  else if (m === '3db') { st.yaw = 0.62; st.pit = 0.40; }
  /* §E362：谱系图的地板自 §E352 起**真的**由这台相机转 ⇒ 平面态切进来必须先回正，
     否则从 3db 或立体态转出来的角度会被带进一张"号称平面"的图里（歪的）。
     立体态仍**跨视图保留**（§E333：用户摆好的角度不该因为点了一下别的页就丢）。
     ⚠ 旧的"tree 什么都不碰"是 §E333 时代的决定 —— 那时谱系图视角由 tTilt/tShear 管，与相机无关；那个前提已经没了。*/
  else if (m === 'tree' && st.elev < 0.5) { st.yaw = FLAT.yaw; st.pit = FLAT.pit; }
  if (!st.dragPin) st.dragAct = (m === '3db' || (m === 'map' && st.elev >= 0.5)) ? 'rot' : 'pan';
  syncDragBtn();
  syncIso();
  req();
}
document.getElementById('b3dt').onclick = toggle3d;
var _bdrag = document.getElementById('bdrag');
if (_bdrag) {
  _bdrag.onclick = function () { st.dragAct = curDragAct() === 'rot' ? 'pan' : 'rot'; st.dragPin = 1; syncDragBtn(); req(); };
  syncDragBtn();
}
/* §E306 曲面开关：三态循环（关 → 半透壳 → 只描边）。只在三维行为轴里出现。*/
var ISO3 = ['关', '半透壳', '只描边'];
function syncIso() { var b = document.getElementById('bisos'), bd = document.getElementById('bisodet');
  b.textContent = '过线曲面：' + ISO3[st.iso]; b.classList.toggle('on', st.iso > 0);
  var on3 = (st.mode === '3db'), showDet = (on3 && st.iso > 0 && !!ISO_OPEN);
  b.style.display = on3 ? '' : 'none';
  if (bd) { bd.style.display = (on3 && st.iso > 0) ? '' : 'none'; bd.classList.toggle('on', !!ISO_OPEN); bd.textContent = ISO_OPEN ? '壳参数 ▾' : '壳参数 ▸'; }
  /* 阈值滑杆只在"曲面开着 + 三维行为轴 + 壳参数展开"时显示 ⇒ 顶栏默认保持 2 行不挤占画布 */
  var r = document.getElementById('isorow'); if (r) r.style.display = showDet ? '' : 'none';
  var rg = document.getElementById('isognrow'); if (rg) rg.style.display = showDet ? '' : 'none';
  var rw = document.getElementById('isobwrow'); if (rw) rw.style.display = showDet ? '' : 'none';
  var ws = document.getElementById('isobw'), wv = document.getElementById('isobwv');
  if (ws) ws.value = String(st.isoBW); if (wv) wv.textContent = BWLBL();   /* §E608 同 #isot 那条：深链 #isobw= 要既改状态又改旋钮 */
  var gs = document.getElementById('isogn'); if (gs) gs.value = String(st.isoGN);
  var fs2 = document.getElementById('isof'); if (fs2) fs2.value = st.isoField;
  /* 滑杆位置也由这里统一刷 ⇒ 深链 #isot= 才能既改状态又改旋钮（放在初始化 IIFE 里会早于 hash 解析 ⇒ 显示 50%、实际 25%）
     ⚠ 这段在 const JS 那段模板字符串**里面** ⇒ 注释里绝不能出现反引号，出现一次就把整段字符串截断（本仓第 2 次踩，第二次就踩在这句警告上）*/
  var s = document.getElementById('isot'), v = document.getElementById('isotv');
  if (s) s.value = String(st.isoT); if (v) v.textContent = THRLBL();
  var tr = document.getElementById('isorow');   /* 阈值行的提示跟着场走：两场刻度不同，说明必须分开写 */
  if (tr) tr.title = (st.isoField === 'pot'
    /* §E677：说明里不再抄绝对数（原来写着 63%/70%/122 枚/28%/21%，换腿表换面板就全过期）⇒ 参照值就在滑杆右边那串里现读。 */
    ? '这条线是**等值面的水平**，不是"最低阈值"：壳 = 局部归一化势 ≥ 该水平的那一坨。它只在"全库平均势"之上才有意义（均值就是标签里那个参照）—— 落在均值之下等于把整片云圈进来，纯度退回参照线，等于什么都没圈。为什么势场也要一条线：面要有水平才画得出来，但读它要当"等高线"读，不是当"过没过"读。实测这一层是全场唯一过了留一复核还站得住的壳（数在页内自检那条腿里）。'
    : '这条线是**等值面的水平**，不是"最低阈值"：壳 = 局部过线占比 ≥ 该水平的那一坨，占比已往全库过线率收缩（参照就是标签里那个数，随桌形/主语换）。滑杆下限比参照低是故意的 —— 但线一旦落到参照之下，圈进来的就不再是"过线富集"区。收缩后场的峰值不高 ⇒ 拖到峰值以上必然空壳，那是数据的正确回答，不是坏了。⚠ 这一层壳没过留一复核（每枚点把自己那格照亮）：看形状可以，别当证据。'); }
document.getElementById('bisos').onclick = function () { st.iso = (st.iso + 1) % 3; syncIso(); req(); };
var _bisodet = document.getElementById('bisodet');
if (_bisodet) _bisodet.onclick = function () { ISO_OPEN = ISO_OPEN ? 0 : 1; syncIso(); };
(function () { var s = document.getElementById('isot'), v = document.getElementById('isotv');
  if (!s) return;
  s.value = String(st.isoT); if (v) v.textContent = THRLBL();
  /* 滑杆写进"当前场"那一格 ⇒ 来回切场不会把对方调好的线冲掉 */
  /* E426 DS：**拖动阈值不再每个 tick 都重建壳**。真机实测：isoBuild 一次 **1175ms**（GN=128 ⇒ 200 万格、
   *   每格扫邻域），而 MISSWHY=|thr 说明重建就是被阈值变化触发的 ⇒ 原来 input 每次都改 st.isoT，
   *   下一次 draw 立刻重建 ⇒ 拖一下卡一秒多（ISOBUILDS=5 就是这么攒出来的）。
   *   现在：数值与标签**先跟手**（廉价），网格等**停手 160ms** 再重建。 */
  var _isoTimer = 0;
  s.addEventListener('input', function () {
    var val = +this.value;
    if (st.isoField === 'pot') st.isoTpot = val; else st.isoTok = val;   /* 记住但**不动 st.isoT** ⇒ 不触发重建 */
    if (v) v.textContent = THRLBL(val);   /* §E677：原来这里把标签式子抄了第二份（还漏了势场那一支）⇒ 统一走 THRLBL */
    clearTimeout(_isoTimer);
    _isoTimer = setTimeout(function () { st.isoT = val; if (v) v.textContent = THRLBL(); req(); }, 160);
  });
})();
/* §E608 带宽滑轨（c = 核宽 / σ；c=1 = 满带宽 = 恒等点，装载默认 §E677 起是 0.6）。用 **change**（松手才重建）而不是逐 tick 重建：
 *   isoBuild 一次 0.2~1.5 秒（GN 相关），拖动里每个 tick 都重建就是 E426 那次"拖一下卡一秒多"的重演。
 *   两个预设按钮是给用户的：用户问的是"从签名场拉到平滑壳"，来回拉比认刻度快。 */
(function () { var w = document.getElementById('isobw'), wv2 = document.getElementById('isobwv');
  if (!w) return;
  w.value = String(st.isoBW); if (wv2) wv2.textContent = BWLBL();
  w.addEventListener('input', function () { if (wv2) wv2.textContent = BWLBL(+this.value); });
  w.addEventListener('change', function () { st.isoBW = +this.value; if (wv2) wv2.textContent = BWLBL(); req(); });
  function setBw(c, gn) { st.isoBW = c; if (gn) st.isoGN = gn;
    var a1 = document.getElementById('isobw'), a2 = document.getElementById('isogn');
    if (a1) a1.value = String(c); if (a2) a2.value = String(st.isoGN);
    if (wv2) wv2.textContent = BWLBL(); req(); }
  /* §E677（用户 2026-10-21 裁）：这颗按钮的语义是**回到装载时那一档**，不是"回到 c=1"——
   *   原来它写 setBw(1) 而文案叫「今天的壳」，两件事都随默认值过期。默认既然改成 0.6，它就设 0.6。
   *   c=1（恒等点）仍然够得到：滑杆右端就是，页内自检那条"c=1 ⇒ 逐项回到原式"走显式 isoBuild，不靠这颗按钮。 */
  var bt = document.getElementById('bwToday'); if (bt) bt.addEventListener('click', function () { setBw(0.6); });
  /* 预设停在 **0.20** 而不是 0.05：扫描实测 c=0.2 就是"漏画归零"的那一档（本机 67→0 ‖ 误包 91→30 ‖ 7158 片画得出来），
   *   而 c≤0.05 在**数值**上才是签名端（误包 3→0），画面上却看不见东西 —— GN=72 只剩 310 片、抬到 128 也只剩 1965 片亚像素小泡。
   *   所以按钮叫"贴簇"不叫"签名端"：它给的是"壳贴着过线簇长"，不是那个画不出来的极限。*/
  var bs = document.getElementById('bwSign'); if (bs) bs.addEventListener('click', function () { setBw(0.2); });
})();
(function () { var g2 = document.getElementById('isogn'), g3 = document.getElementById('isof');
  if (g2) { g2.value = String(st.isoGN);
    g2.addEventListener('change', function () { st.isoGN = +this.value; req(); }); }   /* isoEnsure 的缓存键含 gn ⇒ 自动重建 */
  if (g3) { g3.value = st.isoField;
    g3.addEventListener('change', function () { st.isoField = this.value;
      st.isoT = (st.isoField === 'pot' ? st.isoTpot : st.isoTok);   /* 换场 = 换刻度 ⇒ 阈值必须跟着换，否则新场用的是旧场的线 */
      syncIso(); req(); }); }
})();
function syncHdir() { document.getElementById('bh').textContent = st.goodTop ? '好在上 ⇅' : '好在下 ⇅'; }
document.getElementById('bh').onclick = function () { st.goodTop = !st.goodTop; syncHdir(); req(); };
document.getElementById('sortb').onclick = function () {
  st.sortBy = (st.sortBy === 'time' ? 'F' : 'time');   /* §E617 撤掉第三态：桌形已经升到全局开关，排序只需"名次/时刻"两态 */
  this.textContent = '排序：' + (st.sortBy === 'time' ? '训出时刻' : 'F 名次');
  recomputeVIS(); req(); };
document.getElementById('reset').onclick = function () {
  st.ox = st.oy = 0; st.k = 1; st.ox3 = st.oy3 = 0; st.zoom3 = 1; st.tKx = 1; st.tKy = 1; st.tX = 0; st.tY = 0;
  if (st.mode === 'map') { var pp = st.elev < 0.5 ? FLAT : SOLID; st.yaw = pp.yaw; st.pit = pp.pit; }
  else if (st.mode === 'tree') { st.yaw = FLAT.yaw; st.pit = FLAT.pit; st.tTilt = 0; st.tShear = 0; }
    /* §E362（用户：「复位按钮只会平移，结果歪掉了」）：§E352 之后谱系图能转的就是这台相机，
       而旧复位只清 §E333 那对 tTilt/tShear（已经不再参与投影）⇒ 它复的是"没在用的那两个量"。
       树里的立体感来自抬升（elev · LIFT）不来自倾角 ⇒ 正视图在两个模式下都是 FLAT 相机。
       tTilt/tShear 仍顺手清一次，是因为深链 tilt=/shear= 还会写它们。*/
  else { st.yaw = 0.62; st.pit = 0.40; }
  req(); };
document.getElementById('fitt').onclick = function () { var el = document.getElementById('fit');
  var on = el.style.display === 'none'; el.style.display = on ? 'block' : 'none'; this.classList.toggle('on', on); };
document.getElementById('helpt').onclick = function () { var el = document.getElementById('help');
  var on = el.style.display === 'none'; el.style.display = on ? 'block' : 'none'; this.classList.toggle('on', on); };
var Tt = document.getElementById('T');
Tt.addEventListener('input', function () { st.T = +Tt.value; document.getElementById('Tv').textContent = (+Tt.value).toFixed(2);
  /* §E371 窗口存的是"占全库 F 值域的比例"，而 T 一动 F 值域本身就在挪 ⇒ 必须重算可见集，
   *   否则"窗口没动、点却该进该出"这件事会停在旧的一次判定上（图上表现为拖 T 时点数不变）。 */
  recomputeVIS(); paintWin(); req(); });
/* 11-07 四格权重滑杆：F 的自由度变了 ⇒ 与 T 同一套失效+重画；权重串随动（§10.6） */
(function () {
  var wt = document.getElementById('wt');
  wt.addEventListener('input', function () { st.wTilt = +wt.value; applyW(st.wTilt);
    document.getElementById('wtv').textContent = (+wt.value).toFixed(2);
    var ws = document.getElementById('wstr'); if (ws) ws.textContent = WSTR();
    recomputeVIS(); paintWin(); req(); });
  var tt0 = document.getElementById('tunetoggle'), tb0 = document.getElementById('tunebox');
  if (tt0 && tb0) tt0.addEventListener('click', function () {
    var on = tb0.style.display === 'none'; tb0.style.display = on ? 'inline' : 'none';
    tt0.innerHTML = '细调 <span id="wstr">' + WSTR() + '</span> ' + (on ? '▾' : '▸'); });
  var ws0 = document.getElementById('wstr'); if (ws0) ws0.textContent = WSTR();
})();
document.getElementById('color').addEventListener('change', function () { st.color = this.value;
  st.hi = {}; buildGroups(); buildFamBar(); syncColorUi(); req(); });
document.getElementById('labels').addEventListener('change', function () { st.labels = this.value; req(); });
/* §E617 **桌形 = 全局口径**（用户纠正：不该缩在颜色档里，因为三维行为轴与谱系图的颜色本来就是 F 定的、不给选）。
 *   换档之后必须：① 重算名次（recalcRank，否则卡片"第 N 名"还是旧桌）；② 清高亮键（分组口径变了）；
 *   ③ 清 Fv 的缓存（fRange/色域/窗口都按值缓存过，键里没桌形 ⇒ 不清会拿旧域画新尺）；④ 重烘当前视图。 */
(function () { var f = document.getElementById('ftab'); if (!f) return; f.value = st.ftab;
  var b0 = document.getElementById('ftabl'); if (b0) b0.textContent = st.ftab === 'long' ? '桌形·长程' : '桌形';
  f.addEventListener('change', function () { st.ftab = (this.value === 'long' ? 'long' : 'multi');
    recalcRank(); FSRT.key = ''; _FR.k = ''; _SCR.k = '';
    st.hi = {}; buildGroups(); buildFamBar(); syncIso(); req();
    var b = document.getElementById('ftabl'); if (b) b.textContent = st.ftab === 'long' ? '桌形·长程' : '桌形'; }); })();
document.getElementById('size').addEventListener('input', function () { st.size = +this.value; req(); });
document.getElementById('q').addEventListener('input', function () { st.q = this.value.trim().toLowerCase(); req(); });   /* §E453 归一下大小写，匹配两处都按小写比 */
var _msel = document.getElementById('modeSel'); if (_msel) _msel.onchange = function () { setMode(this.value); }; else Array.prototype.forEach.call(document.querySelectorAll('#bar button[data-m]'), function (b) { b.onclick = function () { setMode(b.getAttribute('data-m')); }; });
var _bgSel = document.getElementById('bgSel'); if (_bgSel) _bgSel.onchange = function () { if (this.value === 'custom') { var _c = document.getElementById('bgc'); if (_c) _c.click(); } else setBg(this.value); }; Array.prototype.forEach.call(document.querySelectorAll('#bar button[data-bg]'), function (b) { b.onclick = function () { var c = b.getAttribute('data-bg');
  document.getElementById('bgc').value = c; setBg(c); }; });
document.getElementById('bgc').addEventListener('input', function () { setBg(this.value); });
/* §E372 位图必须跟着 CSS 盒走。fit0() 原来只在装载与 window resize 时跑，而**盒子还会因为别的理由变**
 *   （工具栏折行、家族条出现、侧栏展开）⇒ 位图留在旧尺寸 = 图被纵向压扁 = 点击越靠下越偏（用户 10-07 点名的病）。
 *   ResizeObserver 盯的是盒子本身 ⇒ 这些理由一个都不漏。guard 判"差 > 1.5px 才动"：
 *   fit0 改的是位图尺寸、不改盒子（CSS 是 100%×100%），本来就不回环，这一句挡的是 dpr 抖动时的连续重算。 */
function refit() { var r = cv.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return;
  if (Math.abs(cv.width - r.width * devicePixelRatio) <= 1.5 && Math.abs(cv.height - r.height * devicePixelRatio) <= 1.5) return;
  /* §E574 ②：fit0 一赋值就是**清空**，而原来这里把重画交给 req()（下一帧的 rAF）⇒ 中间那一帧是空画布，
   *   浏览器会把它合成出去 = 用户看到的"整张黑一下"。改成**同一个任务里立刻重画**：清空与重画之间不经过帧边界，
   *   空画布就没有被呈现的机会。真变了才作废缓存（fit0 返回 false 时什么都不动）。 */
  if (!fit0()) return;
  NBK = {}; FL = null; draw(); }
window.addEventListener('resize', function () { if (!fit0()) return; NBK = {}; FL = null; draw(); });   /* 比例尺变了 ⇒ 场要按新度量重建 */
if (typeof ResizeObserver !== 'undefined') { try { new ResizeObserver(refit).observe(cv); } catch (E) {} }
/* 深链：#mode=map&3d=1&T=0.2&labels=all&color=fam&hi=31,82&bg=%23e6ebf5（mode=2d/3dw 是旧链兼容，也方便无头截图复核）*/
var HCL = null, HT_SEEN = 0, WSEEN = 0;
/* §E605-B 「#detail=1」：自检的**实测串原来只在 FAIL 时才吐** ⇒ 一条界翻红之前拿不到它的读数，
 *   就没法判"该不该红"。踩过：整图重算后浮层拥挤度翻红，而"重算前是多少"在册里查不到 ——
 *   §E488 改那条判据时记的两个实测值（8.8% ‖ 12.0%）是另一棵树上的，不能拿来当对照。
 *   深链开关默认关 ⇒ 出厂页一条都不多打（只有 #check=1&detail=1 这条无头复验的路径上才吐）。 */
var CHKDETAIL = 0;
(function () { var hs = (location.hash || '').replace(/^#/, '').split('&');
  for (var i = 0; i < hs.length; i++) { var kv = hs[i].split('='); if (kv.length !== 2) continue;
    if (kv[0] === 'mode') {
      if (kv[1] === '3dw') { st.mode = 'map'; st.elev = 1; }
      else if (kv[1] === '2d' || kv[1] === 'map') { st.mode = 'map'; st.elev = 0; }
      else if (kv[1] === '3db' || kv[1] === '1d' || kv[1] === 'tree') st.mode = kv[1];
    }
    if (kv[0] === '3d') st.elev = +kv[1] ? 1 : 0;
    if (kv[0] === 'dir') st.goodTop = kv[1] !== 'bottom';
    if (kv[0] === 'T') { st.T = +kv[1]; Tt.value = kv[1]; document.getElementById('Tv').textContent = (+kv[1]).toFixed(2); }
    if (kv[0] === 'labels') { st.labels = kv[1]; document.getElementById('labels').value = kv[1]; }
    if (kv[0] === 'color') { var _c0 = document.getElementById('color'); _c0.value = kv[1]; st.color = _c0.value || 'fam'; _c0.value = st.color; HCL = st.color; }
    if (kv[0] === 'hi') { var a = kv[1].split(','); for (var j = 0; j < a.length; j++) st.hi[a[j]] = true; }
    if (kv[0] === 'iso') st.iso = Math.max(0, Math.min(2, +kv[1]));   /* §E306 无头复核要用 */
    if (kv[0] === 'isot') { st.isoT = Math.max(0.15, Math.min(0.9, +kv[1])); HT_SEEN = 1; }
    /* §E312 壳分辨率 + 谱系图相机也走深链 ⇒ 无头复核能钉住这两个状态 */
    if (kv[0] === 'isogn') st.isoGN = Math.max(24, Math.min(128, +kv[1] || 72));
    if (kv[0] === 'isobw') st.isoBW = Math.max(0.02, Math.min(1, +kv[1] || 0.6));   /* §E608 带宽（无头复核要用；缺省 = 装载默认 0.6，§E677）*/
    if (kv[0] === 'isof') st.isoField = (kv[1] === 'pot' ? 'pot' : 'ok');
    if (kv[0] === 'tkx') st.tKx = Math.max(0.4, Math.min(12, +kv[1] || 1));
    if (kv[0] === 'tky') st.tKy = Math.max(0.4, Math.min(12, +kv[1] || 1));
    if (kv[0] === 'tk') { st.tKx = Math.max(0.4, Math.min(12, +kv[1] || 1)); st.tKy = st.tKx; }   /* 旧深链（单轴）= 两轴一起，兼容 §E312 那批截图 */
    if (kv[0] === 'tx') st.tX = +kv[1] || 0;
    /* §E333 谱系图立体视角也走深链 ⇒ 无头复核能钉住"压扁/错切"这两档（默认 0 = 原地上升）*/
    if (kv[0] === 'tilt') st.tTilt = Math.max(0, Math.min(1.15, +kv[1] || 0));
    if (kv[0] === 'shear') st.tShear = Math.max(-0.55, Math.min(0.55, +kv[1] || 0));
    if (kv[0] === 'ty') st.tY = +kv[1] || 0;
    /* §E371 强度窗口两端也走深链 ⇒ 无头复核能钉住"只画某一段强度"那张图（不钉就没法复验色带重铺对不对）*/
    if (kv[0] === 'flo') { st.flo = Math.max(0, Math.min(0.995, +kv[1] || 0)); WSEEN = 1; }
    if (kv[0] === 'fhi') { st.fhi = Math.max(st.flo + 0.005, Math.min(1, +kv[1] || 1)); WSEEN = 1; }
    /* §E338 无头复验要能钉住"选中那枚"和"冠军序列开着"这两个状态（不点开就永远截不到新面板）*/
    if (kv[0] === 'side') st.side = +kv[1] ? true : false;
    if (kv[0] === 'sel') st.sel = decodeURIComponent(kv[1]);
    /* §E763 追溯链开关也走深链 ⇒ 无头复验能钉住"开着链 + 选中那一枚"这一态（关掉 = chain=0，认不出的值不动）。 */
    if (kv[0] === 'chain') { st.chain = (+kv[1] ? 1 : 0); LCHKEY = '#reset'; }
    /* §E449 补 edges：§E442 那节记过一条"edges= 不是 hash 参数 ⇒ 无头复验没法深链到'只实录'那一档，
     *   只能靠代码路径的守卫"——  RUNNER-BASE 那条雾边到底在 'hash' 档不画、在 'all' 档画，之前只有页内断言能证，
     *   截不到图给人看。三档都收，认不出的值不动（默认是 all）。*/
    /* §E462 浮层位置也走深链 ⇒ 无头复验能钉住「图例被拖到 (x,y) 之后画面与判据都对」这一态（认不出就不动）*/
    if (kv[0] === 'lgpos' || kv[0] === 'cardpos' || kv[0] === 'sidepos') { var lp = kv[1].split(',');
      if (lp.length === 2 && isFinite(+lp[0]) && isFinite(+lp[1])) st[kv[0] === 'lgpos' ? 'lgPos' : kv[0] === 'cardpos' ? 'cardPos' : 'sidePos'] = [+lp[0], +lp[1]]; }
    if (kv[0] === 'elaw' && (kv[1] === 'log' || kv[1] === 'attr')) st.elaw = kv[1];   /* §E673 A/B 用：#elaw=attr 回到旧法律 */
    if (kv[0] === 'edges' && (kv[1] === 'all' || kv[1] === 'hash' || kv[1] === 'off')) {
      st.edges = kv[1]; document.getElementById('edges').value = kv[1]; }
    if (kv[0] === 'bg') { st.bg = decodeURIComponent(kv[1]); }
    if (kv[0] === 'ver' && (kv[1] === 'all' || kv[1] === '1.8' || kv[1] === '2.0')) { st.batch = kv[1]; var _vb = document.getElementById('batch'); if (_vb) _vb.value = kv[1]; }
    if (kv[0] === 'chrome') CHROMEVEC = kv[1] === 'bmp' ? 0 : 1;
    if (kv[0] === 'cov' && isFinite(+kv[1])) COV_MED = (+kv[1] === 0 ? 0 : 1);   /* A/B：#cov=0 回到按点间距定尺的旧法律 */
    if (kv[0] === 'detail') CHKDETAIL = +kv[1] ? 1 : 0;   /* §E605-B 只给页内自检用（#check=1&detail=1）*/
    if (kv[0] === 'gl') { GLISO = (+kv[1] === 1 ? 1 : 0); console.log('PROBE parse gl kv=' + kv[1] + ' => GLISO=' + GLISO); }
    if (kv[0] === 'gfa') GFA = Math.max(0, Math.min(1, +kv[1]));
    if (kv[0] === 'gla') GLA = Math.max(0, Math.min(1, +kv[1]));
    if (kv[0] === 'batch') BATCHISO = (+kv[1] === 0 ? 0 : 1);
    if (kv[0] === 'perf') PERFON = (+kv[1] || 0);   /* 2 = 跑一次性基准（原来写成 ===1 ? 1 : 0 ⇒ #perf=2 被吞成 0）*/
    if (kv[0] === 'sort') st.sortBy = (kv[1] === 'time' ? 'time' : 'F');
    /* §E617 桌形走深链 ⇒ 无头复验能钉住"同一张图换一把 F"这两态分别长什么样（不钉就只能靠人手动切，截图对不上）*/
    if (kv[0] === 'ftab') { st.ftab = (kv[1] === 'long' ? 'long' : 'multi');
      /* 控件必须跟着深链一起改（同 T / labels / color 那三支的写法）：只改 st 的话，
       *   用 #ftab=long 打开的人看到「桌形 = 默认（3血短程）」而画的是长程桌 ⇒ 控件在说谎。 */
      var _ft = document.getElementById('ftab'); if (_ft) _ft.value = st.ftab; }
    if (kv[0] === 'dgate') DGATE = (+kv[1] === 0 ? 0 : 1);
    if (kv[0] === 'm0') DM0 = Math.max(0, Math.min(20, +kv[1] || 0)); }
  /* 装载时那一次 recomputeVIS 跑在深链之前 ⇒ 不补这一句，#flo=/#fhi= 只会重铺色带、不会真的少画点。 */
  recomputeVIS(); recalcRank();
  /* §E312 两场各有各的刻度 ⇒ 深链只给 isof 不给 isot 时，必须把阈值换成**那场自己的**默认值
   *   （#isof=pot 若沿用 ok 场的 40%，会把整片云圈进去、纯度退回底率 = 一张什么都没圈的壳）。
   *   两个都给时按字面 honored，并把这条线记进那一场的格子，回来切场不会丢。*/
  if (HT_SEEN) { if (st.isoField === 'pot') st.isoTpot = st.isoT; else st.isoTok = st.isoT; }
  else st.isoT = (st.isoField === 'pot' ? st.isoTpot : st.isoTok);
  if (st.mode === 'map') { var pp = st.elev < 0.5 ? FLAT : SOLID; st.yaw = pp.yaw; st.pit = pp.pit;
    document.getElementById('b3dt').textContent = st.elev < 0.5 ? '立体' : '平面'; } })();
(function () { var b = document.getElementById('sortb'); if (b) b.textContent = '排序：' + (st.sortBy === 'time' ? '训出时刻' : 'F 名次'); })();   /* E399：放到深链解析之后，否则 #sort=time 时标签是假的 */
if (PROJCOLS && typeof setProj === 'function') setProj(st.batch);
fit0(); buildFamBar(); setBg(st.bg); setMode(st.mode); syncHdir(); paintCard(); paintSide(); floatBindAll();   /* §E462 三块浮层的拖动只绑一次（它们是常驻节点）*/
/* E417 DS（缺口 A）：计数器**在 #perf>=1 就挂**（原来只在 #perf=2 的基准里挂 ⇒ #perf=1 下 OPSF 恒为 0）。 */
if (PERFON >= 1) {
  var _ops = ['beginPath', 'fill', 'stroke', 'arc', 'fillText', 'strokeText', 'fillRect', 'drawImage', 'closePath', 'moveTo', 'lineTo'];
  for (var _oi2 = 0; _oi2 < _ops.length; _oi2++) { (function (m2) {
    var _f2 = g[m2]; if (typeof _f2 !== 'function') return;
    g[m2] = function () { OPC[m2] = (OPC[m2] || 0) + 1; return _f2.apply(g, arguments); }; })(_ops[_oi2]); }
}

/* E402 DS（D-3 量度）：#perf=2 ⇒ 一次性基准：连画 6 次，**丢掉第一帧**（那一帧含建壳），报稳态均值。
 *   为什么必须这样量：headless 只画一帧 ⇒ 帧时读数会把"建壳 0.3s"和"逐帧光栅化"混在一起，量出来的不是卡的那部分。 */
/* E406 DS（用户 10-08：卡，但任务管理器里 CPU 只有 9% ⇒ 不是吞吐不够，是**串行在主线程**）：
 *   把每帧的**画布调用数**与缓冲区规模量出来，才能说清"低 CPU + 卡"是怎么来的。 */
var OPC = {};
if (PERFON === 2) { var _btry = 0; (function _bwait() {
  /* E416 DS：**等首帧真实绘制之后再量**。原来跑在装载序列里（或固定延时）⇒ 那时模式/场未就绪 ⇒
   *   drawIso 不被调到 ⇒ 基准必然读到 GLPATH=0，而真实帧发生在它之后（我已被这个假数误导两次）。 */
  if ((!ISO || !ISO.quads || !ISO.quads.length) && (++_btry) < 120) { requestAnimationFrame(_bwait); return; }
  (function () {
  var _ops = ['beginPath', 'fill', 'stroke', 'arc', 'fillText', 'strokeText', 'fillRect', 'drawImage', 'closePath', 'moveTo', 'lineTo'];
  for (var _oi = 0; _oi < _ops.length; _oi++) { (function (m) {
    var _f = g[m]; if (typeof _f !== 'function') return;
    g[m] = function () { OPC[m] = (OPC[m] || 0) + 1; return _f.apply(g, arguments); }; })(_ops[_oi]); }
  var tt = [], q;
  try { for (q = 0; q < 6; q++) { var _b0 = performance.now(); draw(); tt.push(performance.now() - _b0); } }
  catch (e2) { console.log('基准跑不了: ' + e2.message); }   /* drawBody 是 draw 内的闭包 ⇒ 从外面只能调 draw()（顶层）*/
  var rest = tt.slice(1), av = rest.reduce(function (x, y) { return x + y; }, 0) / (rest.length || 1);
  var pe = document.createElement('pre'); pe.id = 'bench'; pe.style.display = 'none';
  var _tot = 0, _kv = ''; for (var _k in OPC) { _tot += OPC[_k]; _kv += _k + '=' + OPC[_k] + ' '; }
  pe.textContent = 'BENCH first=' + tt[0].toFixed(1) + ' avg=' + av.toFixed(2) + ' FACES=' + (ISO && ISO.quads ? ISO.quads.length : 0) + ' GN=' + st.isoGN
    + ' GLISO=' + GLISO + ' GLPATH=' + GLPATH + ' GLDREW=' + GLDREW + ' FRAMES=6 OPS6=' + _tot + ' OPS1=' + Math.round(_tot / 6) + ' PX=' + cv.width + 'x' + cv.height + ' DPR=' + (devicePixelRatio || 1) + ' ' + _kv;
  document.body.appendChild(pe); })(); })(); }   /* E416：等 ISO 就绪再量，读数与路标同帧取 */


/* §E371 深链 #flo=/#fhi= 是在上面那个解析循环里写进 st 的 ⇒ 那两根滑杆与读数必须在这里回压一次，
 *   否则页面按窗口画、工具栏却写着"全范围"（实测截图抓到过：图里 134 枚，栏上 901 枚）。 */
paintWin();
/* §E372 这一串里 fit0() 排在最前，而 buildFamBar()/paintSide() 会把画布盒子改一次（家族条出现、工具栏折行）
 *   ⇒ 首帧之前必须再对一次尺寸。RO 是异步的，救不了第一帧。 */
refit();
if (HCL) { st.color = HCL; var _cs = document.getElementById('color'); if (_cs) _cs.value = HCL; syncColorUi(); }   /* setMode 会把颜色重置成默认 ⇒ 深链的颜色最后再压回去（下拉框与标签也要跟着压）*/
/* ===== §E338 页内自检（深链 #check=1 ⇒ 由 champion-map/shot.mjs --dump 跑）=====
 *   为什么要它：这批改动全是**交互**（命中/选中/高亮/批次/缩放跟点），而交互在截图里看不出来；
 *   受控标签又常常没有视口（实测 canvas 1×1 ⇒ 布局数学整个是假的）。所以判据只能让页面自己算给自己看。
 *   ⚠ 每条都是"改坏了会红"的形状，不是打印读数。*/
(function () { if ((location.hash || '').indexOf('check=1') < 0) return;
  var out = [], nok = 0, nbad = 0, nskip = 0;
  var el0 = document.getElementById('selftest');
  /* 自检自己也要有牙：跑挂了必须留下一行红字。空 div 与"0 PASS / 0 FAIL"是同一种假绿
   *   —— 看的人分不清"没跑"与"跑完没写"，而这两件事的处置完全相反。*/
  el0.style.display = 'block'; el0.textContent = 'RUNNING §E338 页内自检…';
  NAVLOCK = 1;   /* ↑ 自检会点下拉 ⇒ 这段时间禁止"版本=换页"（见上面 NAVLOCK 那段）*/
  try {
  function T(name, cond, got) {
    if (SUBSETP_NOW() && !cond && NA_IN_SUBSET.some(function (s) { return String(name).indexOf(s) >= 0; })) {
      nskip++; out.push('SKIP ' + name + ' ‖ 单版本子集页（本页 ' + N + ' 枚）取不到这条判据的对象 ‖ 原判读：' + (got === undefined || got === null ? '—' : got)); return; }
    if (cond) { nok++; out.push('PASS ' + name + (CHKDETAIL && got !== undefined && got !== null ? ' ‖ ' + got : '')); }
    else { nbad++; out.push('FAIL ' + name + (got === undefined || got === null ? '' : ' ‖ 实测 ' + got)); } }
  /* §E338 的第三态「判不动」（10-21）：**不是**"可以忽略的红"，而是"这个态下量具够不到判据"
   *   —— 判据自己印出够不到的理由，行首 SKIP ⇒ 不进 PASS/FAIL 分母，但 shot.mjs 与页眉都会把
   *   SKIP 数报出来（数没报 = 静默吞掉）。纪律：能用"按当下窗口算期望"修的，不许直接降成判不动。 */
  function TS(name, reason) { nskip++; out.push('SKIP ' + name + ' ‖ ' + reason); }
  /* §E674 一行**只读定标快照**（DS 10-20 §6.4 待查 #2 点名要的："给页面加一行打印当前 EPR() 域 + inWin 命中数"）。
   *   走既有的 #check=1&detail=1 通道 ⇒ 出厂页与四视图复验都不多打一行；它**不是判据**
   *   （行首是 INFO，shot.mjs 只数 PASS/FAIL ⇒ 不进分母、坏了也不会红）。
   *   要它的理由就是今天这两格：画面与读数打架时，先要有一行说清"这张图吃的是哪一列、域是多少、位图是哪一态烘的"
   *   —— §E672 那次我要靠临时写探针才问出来，下一班不该再付一次那个钱。 */
  if (CHKDETAIL) {
    var _fr0 = FR(), _cb0 = colBand(), _nhp0 = NHP(), _nw = 0;
    for (var _zi = 0; _zi < N; _zi++) if (inWin(P[_zi])) _nw++;
    out.push('INFO 定标快照 ‖ 桌形=' + st.ftab + ' ‖ 颜色=' + st.color + ' ‖ T=' + st.T.toFixed(2)
      + ' ‖ F 域 [' + _fr0[0].toFixed(4) + ', ' + _fr0[1].toFixed(4) + '] ‖ 窗口 flo/fhi=' + st.flo.toFixed(3) + '/' + st.fhi.toFixed(3)
      + ' → [' + winLo().toFixed(4) + ', ' + winHi().toFixed(4) + '] ‖ inWin 命中 ' + _nw + '/' + N + ' ‖ 批次筛后 NVIS=' + NVIS
      + ' ‖ 色带 colBand=' + (_cb0 ? '[' + _cb0.lo.toFixed(4) + ', ' + _cb0.med.toFixed(4) + ', ' + _cb0.hi.toFixed(4) + ' n=' + _cb0.n + ' ' + _cb0.mode + ']' : 'null')
      + ' ‖ 四格卷有读数 ' + _nhp0 + '/' + N
      + ' ‖ 位图 tab=' + (FL ? FL.tab : '—') + ' vis=' + (FL ? FL.vis : '—') + ' painted=' + (FL ? FL.painted : '—') + ' oob=' + (FL ? FL.oob : '—'));
  }
  /* ===== §E372 装载完成时的"位图 vs CSS 盒"（用户 10-07：「3d 下点的位置与光标选定的坐标似乎有偏移，
   *   光标要在偏下的地方才能选中当前点；三维行为轴开过线曲面时也是」）=====
   *   ⚠ 这条必须跑在下面那句 fit0() **之前** —— fit0 会把位图重新对齐到当前盒子，跑在它后面永远量不到装载时的错位。
   *   错位来源候选：装载序列是 fit0(); buildFamBar(); … ⇒ 家族条/侧栏把画布盒子撑改之后位图没跟着重算
   *   ⇒ CSS 把位图纵向压扁，而鼠标换算按 devicePixelRatio 算 ⇒ 越靠下偏得越多，方向正是"要点下面一点才中"。
   *   受控标签常常没有视口（实测 canvas 1×1）⇒ 那种环境下不适用，明写出来而不是假绿。 */
  var _rr0 = cv.getBoundingClientRect();
  T('指针换算：装载完成时位图尺寸必须等于 CSS 盒 × dpr（不等 ⇒ 越靠下点得越偏）',
    _rr0.width < 2 || _rr0.height < 2 ||
    (Math.abs(cv.width - _rr0.width * devicePixelRatio) <= 1.5 && Math.abs(cv.height - _rr0.height * devicePixelRatio) <= 1.5),
    _rr0.width < 2 ? '无视口 ⇒ 本条不适用（位图 ' + cv.width + '×' + cv.height + '）'
      : '位图 ' + cv.width + '×' + cv.height + ' ‖ CSS ' + Math.round(_rr0.width) + '×' + Math.round(_rr0.height)
        + ' × dpr ' + devicePixelRatio + ' ⇒ 纵向比 ' + (cv.height / (_rr0.height * devicePixelRatio)).toFixed(3));
  fit0(); draw();
  /* ① 批次过滤真的减人 */
  var all = NVIS, probeV = Fv(P[0]), cBefore = fCol(probeV);
  st.batch = BATCH.length ? BATCH[BATCH.length - 1].k : 'all'; recomputeVIS(); draw();
  T('批次过滤：切一批要少点', NVIS < all && NVIS > 0, NVIS + ' / ' + all);
  /* §E371 → §G3 之后主语换过一次：这条原来判"切任一批次后**所有**冠军必须还在"，而 §G3 把"批次"定义成了
   *   **版本子集**（batchOf = d.ver ⇒ 只看 1.8 时 2.0 的冠军本来就该消失）。前提换了，判据要跟着换，
   *   否则它替一个已经作废的旧设计（"批次只是显示过滤器"）作证。
   *   现在判仍然成立的那件事：**属于当前批次的那批冠军，一枚都不许少**（分界参照物不能被批次切没）。
   *   覆盖面自己报数（R8）：切掉了多少枚、当下批次里该有多少枚都印出来，不许把"这一批里没有冠军"读成合格。 */
  /* 11-07（用户裁：血统列不再兼记产物来源）⇒ 主语从 d.lin 换成 isShipped(d)；「代3臂产物」19 枚已迁到 kin。
   *   2.0 这一批本来就没有上过槽的冠军 ⇒ 该批 _bch.length = 0 时本条不适用（不是少了冠军）。 */
  var _bch = P.filter(function (d) { return isShipped(d) && inWin(d) && (st.batch === 'all' || batchOf(d) === st.batch); });
  var _bchBad = _bch.filter(function (d) { return VIS[nOf(d.id)] !== 1; });
  T('批次过滤：本批次内的冠军永远保留（分界参照物不能被批次切没 ‖ 窗口切它不算这条 ‖ 批次 = 版本子集，别的批次的冠军被切走是设计不是丢点）',
    _bchBad.length === 0,
    '当下批次 ' + st.batch + ' ‖ 该批里在窗内的冠军 ' + _bch.length + (_bch.length ? ' 枚' : ' 枚（该批没有上过槽的冠军 ⇒ 本条不适用）') + ' ‖ 被切掉的 ' + _bchBad.length + ' 枚'
      + (_bchBad.length ? '：' + _bchBad.map(function (d) { return d.id; }).slice(0, 8).join(',') : '')
      + ' ‖ 全库带血统标的 ' + P.filter(function (d) { return d.lin; }).length + ' 枚');
  /* 「颜色：切批次不许挪分位」这一条**删掉了**（用户 10-07：「需要重构的时候就把没用的门禁删了」+ 新口径
   *   「不渲染的点直接从图中摘出去，不影响范围内点的渲染」）—— 它钉的正是"批次不参与定标"，
   *   与新口径正面冲突，留着只会替一个已经作废的读法作证。换成钉新口径的那三条（下面这条）。 */
  T('颜色定标按**当下画出来的那批点**：中段 p02–p98 线性、中位落灰；两端各 4% 色域按排名铺尾，不硬钳',
    (function () { var bd = colBand(); if (!bd) return false;
      return Math.abs(fCol(bd.lo) - bd.tail) <= 0.02 && Math.abs(fCol(bd.med) - 0.5) <= 0.02 &&
        Math.abs(fCol(bd.hi) - (1 - bd.tail)) <= 0.02 && Math.abs(fCol(bd.rawLo)) <= 0.02 && Math.abs(fCol(bd.rawHi) - 1) <= 0.02
        && bd.n > 1 && bd.n <= nWin() && bd.n <= NVIS; })(),
    (function () { var bd = colBand(); if (!bd) return '定标名单不足 2 枚';
      return '定标名单 ' + bd.n + ' 枚（画出来的 ' + NVIS + ' ‖ 窗内 ' + nWin() + '）‖ min/中位/max = ' +
        bd.lo.toFixed(3) + '/' + bd.med.toFixed(3) + '/' + bd.hi.toFixed(3) + ' → 色值 ' +
        fCol(bd.lo).toFixed(3) + '/' + fCol(bd.med).toFixed(3) + '/' + fCol(bd.hi).toFixed(3); })());
  /* 11-15 深夜（ZCode · 用户令"老版本图应冻结"）：「1.8 及以前」模式**零 2.0 点**。
   *   钉的是过滤结果不是数据列——将来谁再让 2.0 行带上了 lin（无论族名还是真血统），这条当场红。
   *   跑在批次='2.0' 的测试段尾、恢复 'all' 之前：切 1.8 → 数 2.0 可见点 → 报数。 */
  st.batch = '1.8'; recomputeVIS(); draw();
  var _leak = []; for (var i = 0; i < N; i++) if (VIS[i] && batchOf(P[i]) === '2.0') _leak.push(P[i].id);
  T('批次过滤：1.8 及以前模式零 2.0 点（版本冻结——血统钉住不许把 2.0 行带回旧图）',
    _leak.length === 0,
    '泄漏 ' + _leak.length + ' 枚' + (_leak.length ? '：' + _leak.slice(0, 8).join(',') : '') + ' ‖ 1.8 模式可见 ' + NVIS + ' / ' + N);
  st.batch = 'all'; recomputeVIS(); draw();
  /* §E600-A 新增的一条：标签文字里**不许出现 ★**。
   *   为什么这条值得占一处：★ 原来钉的是"当前线上那一枚"，而它比的是字面量 'SHIPPED-Ldemo' ——
   *   §E596 把分界锚换成 hard 带均值之后，注释写着"★ 自然消失"，实际上 12 处字面里有 10 处根本没走锚，
   *   那颗星就一直在退役那枚头上，而这一版自检当时 86 条全绿 ⇒ **没有一条读的是标签内容**。
   *   这条不钉源码，钉的是渲染出来的文本（走的是画标签同一个函数 labOf），所以将来谁再往标签里塞
   *   身份符号，这里就会红。 */
  var starBad = [];
  for (var sbi = 0; sbi < LAB.length; sbi++) { var sbi2 = LAB[sbi][4];
    if (sbi2 === undefined || sbi2 < 0 || !P[sbi2]) continue;
    if (String(labOf(P[sbi2])).indexOf('★') >= 0) starBad.push(P[sbi2].id); }
  T('标签文字里不许出现 ★（"当前现役"那个身份 §E600-A 已退场，分界 = ' + BANDLBL + '）',
    starBad.length === 0, '这一帧画了 ' + LAB.length + ' 条标签 ‖ 带 ★ 的 ' + starBad.length + ' 条' +
      (starBad.length ? '：' + starBad.slice(0, 6).join(' ‖ ') : '') +
      ' ‖ 全库带冠军记录的 ' + P.filter(function (d) { return d.lin; }).length + ' 枚（同一帧内判，不看构建期源码）');
  /* ② 命中：指着**标签**必须读到那一枚自己（这条就是用户说的"悬停显示上一个冠军的信息"）。
   *    两条标签本来就可能重叠（force 那几枚允许避让失败照样画）⇒ 判据换成"命中者的框必须真的盖住这个点"，
   *    那才是用户看到的：盖在最上面的那张卡说话，不许出现"命中一张不在这儿的卡"（phantom）。*/
  var wrong = 0, phantom = 0, tested = 0, overlapped = 0;
  for (var li = 0; li < LAB.length; li++) { var L = LAB[li];
    var px = L[0] + L[2] / 2, py = L[1] + L[3] / 2, hit = pickAt(px, py); tested++;
    if (hit === L[4]) continue;
    var HL = null;
    for (var q2 = LAB.length - 1; q2 >= 0; q2--) { var B = LAB[q2];
      if (B[4] === hit && px >= B[0] && px <= B[0] + B[2] && py >= B[1] && py <= B[1] + B[3]) { HL = 1; break; } }
    if (HL) overlapped++; else phantom++; }
  wrong = phantom;
  /* §E452 标签关掉时这条**没有可测的对象**（LAB 本来就是空的），不是"标签层坏了"：
   *   原来写成 tested > 0 ⇒ 从 #labels=off 深链进来恒红，而红的是"这条此刻不适用"。
   *   ⚠ 只放过 st.labels === 'off' 这一种零标签；开着标签却一枚都没画出来仍然红（那才是真病）。 */
  T('命中：标签中心不许命中一张盖不住这个点的卡（phantom ‖ labels=off 时本条不适用）',
    phantom === 0 && (tested > 0 || st.labels === 'off'),
    phantom + ' phantom / ' + tested + ' 个标签'
      + (tested === 0 && st.labels === 'off' ? ' ‖ 标签开关在「不标」⇒ 没有可测对象，本条不适用（开着标签却零标签仍判红）' : ''));
  T('命中：重叠标签按"谁盖在上面"说话（这是对的，只记账不判红）', true, overlapped + ' 枚与别人重叠');
  T('命中：空白处不许命中任何东西', pickAt(3, 3) < 0 && pickAt(cv.width - 3, cv.height - 3) < 0);
  /* ③ 点大小 = **按是否上线两档**（E349 DS 撤回的）。
   *   原来这里判的是"名次越高越小"，而那条要求出自一份**被压缩摘要伪造的"用户 ②"**（见 §E348 损失清单）⇒
   *   DS 把行为改回两档之后，这条断言就变成了"判一件没人要过的事"。判据跟着换成实际规则：**名次不许进入半径**。*/
  var byRk = P.slice().sort(function (a, b) { return a.rk - b.rk; });
  var shA = null, nsA = null, rSet = {};
  for (var qi = 0; qi < N; qi++) {
    if (P[qi].sh && !shA) shA = P[qi]; if (!P[qi].sh && !nsA) nsA = P[qi];
    if (!P[qi].sh) rSet[dotR(P[qi], 1).toFixed(3)] = 1; }
  T('点大小：上过线那一档必须明显大于未上过线那一档（E349 的两档规则）',
    !!shA && !!nsA && dotR(shA, 1) > dotR(nsA, 1) * 1.5,
    shA && nsA ? dotR(shA, 1).toFixed(2) + ' vs ' + dotR(nsA, 1).toFixed(2) : '样本不足');
  T('点大小：名次不许进入半径（未上线那一档内部只能有一个值）',
    Object.keys(rSet).length === 1, Object.keys(rSet).slice(0, 4).join(' / '));
  T('滚轮放大：点要跟着变大（用户 ④）', dotR(byRk[3], 8) > dotR(byRk[3], 1) * 1.5,
    dotR(byRk[3], 1).toFixed(2) + ' → ' + dotR(byRk[3], 8).toFixed(2));
  /* §E601（10-13 夜班 S4）：这里原来有三条腿钉「rel」档（分界正好落 0.5 ‖ 强/弱各在一侧 ‖ 半侧 p90 距 = 半程 0.25），
   *   随整档删除一起撤掉，换成下面这一条**负向腿**（口径变了就撤掉旧判据，别留成装饰）。
   *   ⚠ 原来为了钉 rel 要把 F 窗口推回全范围、钉完还原并补一帧 draw()；现在没有受试者了 ⇒ 那套推/还原/补帧一并删，
   *     下面「底图两端」那条自己会推窗口（SWIN），不依赖这里。 */
  T('「rel」与废项(seed/hp/bpm)已删除：颜色下拉无退役项，且地图页切换指标与短/长程均重烘底图',
    (function () {
      var opts = Array.prototype.map.call(document.querySelectorAll('#color option'), function (o) { return o.value; });
      if (opts.indexOf('rel') >= 0 || opts.indexOf('seed') >= 0 || opts.indexOf('hp') >= 0 || opts.indexOf('bpm') >= 0) return false;
      if (opts.indexOf('de') < 0 || opts.indexOf('arena') < 0 || opts.indexOf('G') < 0) return false;
      var sn = { mode: st.mode, color: st.color, e: st.elev, tab: st.ftab };
      st.mode = 'map'; st.elev = 0; st.color = 'arena'; st.ftab = 'multi'; syncColorUi(); draw();
      var okS = !!FL && FL.col === 'arena' && FL.tab === 'multi' && FL.oob === 0;
      st.ftab = 'long'; draw();
      var okL = !!FL && FL.col === 'arena' && FL.tab === 'long' && FL.oob === 0;
      st.mode = sn.mode; st.elev = sn.e; st.color = sn.color; st.ftab = sn.tab; syncColorUi(); draw();
      return okS && okL;
    })(),
    '现存选项 = ' + Array.prototype.map.call(document.querySelectorAll('#color option'), function (o) { return o.value; }).join('/'));
  /* ⭐§E347：用户点名"地图背景这是搞什么鬼"的根因钉在这里 ——
   *   §E338 把**底图**也换成"以现役为界、两侧各自按秩铺满"，而现役落在库内第 82 百分位
   *   ⇒ 中性灰被压成分界那一条线、82% 的图一律深红、少数 pockets 荧光绿（用户看到的大块硬边斑）。
   *   ⇒ 底图必须回到全库分位：库内中位那枚要落在中性灰上。这两条在 §E338 那一版都会红。*/
  var MDS = (function () { var a = P.map(function (d) { return Fv(d); }).sort(function (x, y) { return x - y; });
    return { lo: a[0], med: a[a.length >> 1], hi: a[a.length - 1] }; })();
  /* §E371：这条说的是**全库那一条色带** ⇒ 判之前先把窗口推回全范围，
   *   否则拿 #flo=0.8 跑 check 时锚已经换到窗内两端上了（那是下面那条新判据管的事，不是这条）。
   * ⚠ §E379 把这条的**期望**换掉了：原来钉"中位落在中性灰（±0.06）"，那是 §E349 的读法；
   *   用户 10-07 要的是"最红最蓝必须到头"⇒ 现在钉**两端顶满**，中位落在哪一格只如实报、不判红。
   *   保留的一条硬的是"不许塌"（中位仍在带内），换锚换错了它会红。 */
  var SWIN = { flo: st.flo, fhi: st.fhi }; st.flo = 0; st.fhi = 1; recomputeVIS();
  T('底图（F 档 ‖ 全范围态）：raw min = 0 ‖ raw max = 1 ‖ p02/p98 = 尾色域边界；被钉在两端的只应是真实 min/max',
    (function () {
      var pin = 0; for (var z = 0; z < N; z++) { var t9 = fCol(Fv(P[z])); if (t9 <= 1e-6 || t9 >= 1 - 1e-6) pin++; }
      return Math.abs(fCol(MDS.lo)) <= 1e-6 && Math.abs(fCol(MDS.hi) - 1) <= 1e-6 && pin <= Math.max(2, Math.round(N * 0.03)); })(),
    (function () {
      var pin = 0; for (var z = 0; z < N; z++) { var t9 = fCol(Fv(P[z])); if (t9 <= 1e-6) pin++; else if (t9 >= 1 - 1e-6) pin++; }
      return '钉在两端 ' + pin + '/' + N + '（' + (100 * pin / N).toFixed(1) + '%）‖ 最低 ' + fCol(MDS.lo).toFixed(3) +
        ' ‖ 最高 ' + fCol(MDS.hi).toFixed(3) + ' ‖ 中位 ' + fCol(MDS.med).toFixed(3) +
        '（§E349 的"中位放灰"让位给"两端顶满"； 单看"最低=0"是**假判据** —— fCol 会钳位，窄带照样满足）'; })());
  st.flo = SWIN.flo; st.fhi = SWIN.fhi; recomputeVIS();
  /* §E381 地板这一条钉的是"黑洞 / 纯色"两种病共同的根：**场的取值必须落在可见点那批的 F 区间之内**。
   *   加权平均在数学上不可能跑出被平均的那些点的范围 ⇒ 只要 IDW 只吃可见点，oob 必然 = 0。
   *   上一版的错恰好是反的（场吃全库、带按可见点 ⇒ 带外一大片 ⇒ 我拿"淡出"收尾 = 用户截图里的黑窟窿）。
   *   红测：把加权那一步的「if (!SHOWN[pi9]) continue;」去掉（= 场又吃进被摘出去的点）⇒ 带外格数从 0 跳到数千，红。 */
  /* §E382 判据换了主语。**原来那句「painted > cells × 55%」是我拍的数**（没有出处），而它把两种相反的病混在一起：
   *   涂得少可能是"有洞"，也可能只是"网格铺在点云之外"（点云本来就只占网格一块，百分比不该固定）。
   *   换成一条有主语的话：**每一枚画得出来的点，它脚下那一格必须被涂到** —— 这正是用户要的"附近点要接上、不许挖空"，
   *   且与网格大小、点云形状无关。红测：把某枚可见点脚下那一格从 pmask 里抹掉 ⇒ 当场点名是谁。 */
  /* §E385 这条判据**漏掉了一种病**：方形窟窿那一格 pmask 是 1（远处点的权重也算"涂到"），画出来却是黑的。
   *   ⇒ 主语从"有没有被涂"换成"涂得实不实"：脚下那一格的**覆盖度**不许明显低于全图涂到的格子的中位。
   *   取相对数（×中位）不取绝对数：覆盖度整体随 fscale / 底色 / 窗口变，绝对阈值会在某次改模型后变成假绿。 */
  var UNPAINT = [], THIN = [], FADEMED = 0, FADEMIN = 9;
  if (FL && FL.cellOf) {
    var fdv = []; for (var fq = 0; fq < FL.cells; fq++) if (FL.pmask[fq]) fdv.push(FL.fade[fq]);
    fdv.sort(function (a, b) { return a - b; }); FADEMED = fdv.length ? fdv[fdv.length >> 1] : 0;
    for (var up = 0; up < N; up++) {
      if (!(VIS[up] && inWin(P[up]))) continue;
      var ciU = FL.cellOf(P[up]); if (ciU < 0) continue;
      if (!FL.pmask[ciU]) { UNPAINT.push(P[up].id); continue; }
      var fu = FADEMED > 0 ? FL.fade[ciU] / FADEMED : 1;
      if (fu < FADEMIN) FADEMIN = fu;
      if (fu < 0.5) THIN.push(P[up].id + ' ' + FL.fade[ciU].toFixed(2) + '/中位' + FADEMED.toFixed(2)); } }
  T('每一枚画得出来的点，脚下那一格必须被地板**涂实**（覆盖度 ≥ 全图中位的一半 ‖ 摘出点之后附近的晕要接上，不许挖空）‖ 带外格数必须为 0',
    !FL || (UNPAINT.length === 0 && THIN.length === 0 && FL.oob === 0),
    /* ⚠ 明细也必须挡 null：**地板位图只在地图模式建**，谱系模式下 FL 还没出生 ⇒ 上一版这里直接读 FL.painted
     *   把整条自检打断（实测「自检中途抛错：Cannot read properties of null」⇒ 后面 39 条一条没跑）。 */
    FL ? ('脚下没涂到 ' + UNPAINT.length + ' 枚' + (UNPAINT.length ? '：' + UNPAINT.slice(0, 4).join(' ‖ ') : '') +
      ' ‖ 涂不实 ' + THIN.length + ' 枚' + (THIN.length ? '：' + THIN.slice(0, 4).join(' ‖ ') : '') +
      ' ‖ 脚下最低覆盖度 = 中位的 ' + (FADEMIN * 100).toFixed(0) + '%（中位 ' + FADEMED.toFixed(2) + '）' +
      ' ‖ 带外 ' + FL.oob + ' 格 ‖ 涂了 ' + (FL.painted * 100 / (FL.cells || 1)).toFixed(1) + '% 格 ‖ 铺色的点 ' +
      FL.nShown + '/' + N) : '本页没有地板位图（谱系图/一维/三维模式）⇒ 这一条不适用');
  /* 图例那条带与底图必须是**同一条映射**（§E347 那次坏在"带画 LUT、图涂绿红"，我当时还拿一行"这一档不参与着色"糊过去）。
   *   ⚠ 这条原来判的是"针落在现役的**库内分位**上" —— E349 DS 把 fCol 换成"以中位为心的绝对线性带"之后那句话就不成立了
   *   （分位 0.818 ≠ 色带位置 0.671）。⇒ 判据换成端到端的像素核对，它不依赖 fCol 用哪种归一化：
   *     ① 带在针上方 8px 那一行的颜色 == 那条带在该位置应有的颜色（带是连续映射，不是随手涂的）；
   *     ② 针那一行真的画在 fCol(现役) 算出来的位置上。*/
  T('图例：那条带与底图同一条映射，且针真画在' + BANDLBL + '那一档的位置上', (function () {
    if (st.color !== 'fam' && st.color !== 'F') return true;   /* 其余档这条带不是 F 地形（无硬编码现役针） */
    var cn = document.querySelector('#legend canvas'); if (!cn || !cn.height) return false;
    var H = cn.height, npos = fCol(Fv(INC));
    var ny = Math.round((1 - npos) * H);
    var col = cn.getContext('2d').getImageData(Math.round(cn.width / 2), 0, 1, H).data;
    var sy = Math.max(0, Math.min(H - 1, ny - Math.round(8 * devicePixelRatio)));
    /* §E448 针被钳到带的**两端**时会出事（现役落在 F 窗口之外就是这种状态：fCol 钳到 1 ⇒ ny = 0）：
     *   原来固定取"针上方 8px"那一行，在 ny=0 时钳回 0 ⇒ **采到的正是针自己的暗槽/黄线** ⇒ 拿针的颜色比带的颜色，必然不等；
     *   同时"槽起点应在 ny − 2dpr"变成 −2（画布外）⇒ 又差 3 行判红。两条都是判据在边界上失配，不是画面坏。
     *   ⇒ 采样行改成"**离针最远的那一端、再让开槽的半宽**"（任何钳位下都不会落在槽里）；槽的位置按钳位后的实际期望比。 */
    var slot = Math.round(4 * devicePixelRatio);
    if (Math.abs(sy - ny) < slot + 1) sy = Math.max(0, Math.min(H - 1, ny < H / 2 ? (H - 1 - slot) : slot));
    var want = rampRGB(1 - sy / H), o = sy * 4;
    var okBar = Math.abs(col[o] - want[0]) <= 8 && Math.abs(col[o + 1] - want[1]) <= 8 && Math.abs(col[o + 2] - want[2]) <= 8;
    /* 针 = 4px 暗槽（#0d1420）+ 上面 1.5px 黄线 ⇒ 黄线只有 1.5px 会被抗锯齿混成 (194,162,84) 这类值，
     *   按"纯黄"数会数到 0 个（我第一版就这么误判过一次）。判**暗槽**才稳，而且槽的起点就是 ny − 2dpr。
     *   实测槽只有 2 行落在"纯暗"阈值内（第 3、4 行被黄线与带的颜色混掉了）⇒ 判据取 ≥2 行 + 位置对上。*/
    var dk = 0, first = -1, lo = ny - Math.round(4 * devicePixelRatio), hi = ny + Math.round(4 * devicePixelRatio);
    for (var yy = Math.max(0, lo); yy <= Math.min(H - 1, hi); yy++) {
      var q = yy * 4; if (col[q] < 60 && col[q + 1] < 60 && col[q + 2] < 80) { dk++; if (first < 0) first = yy; } }
    /* 钳位时（ny 贴到 0 或 H−1）槽会被画布切掉一半 ⇒ 只要求 ≥1 行，但**位置必须贴到边** */
    var clamped = (ny <= slot || ny >= H - 1 - slot);
    var wantFirst = Math.max(0, Math.min(H - 1, ny - Math.round(2 * devicePixelRatio)));
    return okBar && dk >= (clamped ? 1 : 2) && Math.abs(first - wantFirst) <= 2;
  })(), (function () {
    var cn = document.querySelector('#legend canvas');
    if (!cn) return '图例里没有 canvas';
    var H = cn.height, ny = Math.round((1 - fCol(Fv(INC))) * H);
    var col = cn.getContext('2d').getImageData(Math.round(cn.width / 2), 0, 1, H).data;
    var dk = 0, first = -1;
    for (var yy = 0; yy < H; yy++) { var q = yy * 4;
      if (col[q] < 60 && col[q + 1] < 60 && col[q + 2] < 80) { dk++; if (first < 0) first = yy; } }
    var sy = Math.max(0, Math.min(H - 1, ny - Math.round(8 * devicePixelRatio))), o = sy * 4;
    var w = rampRGB(1 - sy / H);
    return 'H=' + H + ' ‖ 针行 ' + ny + ' ‖ 暗槽 ' + dk + ' 行（起点第 ' + first + ' 行，应在 '
      + (ny - Math.round(2 * devicePixelRatio)) + '±2）‖ 采样行 ' + sy + ' 实际 [' + col[o] + ',' + col[o + 1] + ','
      + col[o + 2] + '] 应为 [' + w[0] + ',' + w[1] + ',' + w[2] + ']';
  })());
  /* ⑤ 点家族图例不许把整张图压黑（用户 ④「点选中框会全部变暗」）
   *   §E443 改判：原来这条取"全图最低 alpha"，于是把 §E308 那支**故意**压到 0.16 的"未测过灰"也算进来了 ⇒
   *   在 pm/duel/de/hp/sc 五档恒红（实测 0.16），红得没有信息量。现在两支分开量：
   *   高亮那支仍要 ≥ 0.2（这条测的是"点一家之后别人还在不在"），未测过那支单独钉住"确实是 0.16、且不许变成 0"。 */
  st.hi = {}; buildGroups(); var k0 = GRP.keys[0]; st.hi[k0] = true;
  var mn = 1, nGray = 0, mnGray = 1;
  for (var hi2 = 0; hi2 < N; hi2++) { var ag = alphaOf(P[hi2]);
    if (unmeasuredGray(P[hi2])) { nGray++; if (ag < mnGray) mnGray = ag; continue; }
    if (ag < mn) mn = ag; }
  T('高亮：非选中那批不许压到 0.2 以下（留上下文）‖ 未测过那一支单独量（§E308 = 0.16，不许掉到 0）',
    mn >= 0.2 && (nGray === 0 || mnGray >= 0.15),
    '非选中最低 ' + mn.toFixed(2) + '（' + (mn >= 0.2 ? '✅' : '✗') + '）‖ 未测过 ' + nGray + ' 枚 ‖ 其最低 ' + (nGray ? mnGray.toFixed(2) : '—'));
  /* §E569（10-10 晚 · 用户裁定「120 更准就全换成 120，不要留 H30 做历史对照、不要堆一堆变量」）：
   *   图上从此只有**一把**考卷尺，所以这条自检从"两档对照"换成"**每一行都得自带它的档**"。
   *   它能红的三种情况（都是真会发生的，不是装饰）：
   *     ① 生成链忘了挂 examG ⇒ 整列没值，卡片上那句"exam=?"就是空话（§E566 的根病就是 provenance 只活在人脑子里）
   *     ② 只有部分行有档（半挂）⇒ 没档那些行的读数没法跨文档比，却照样被画进同一张排序里
   *     ③ 一张表里出现**两个不同的档** ⇒ 那才叫"混档画在一张图上"，正是 §E566/§E562 那次误判的形状 */
  var gHas = 0, gVals = {}, gKeys;
  /* §E569 撤（11-08）：examG = H5 时代仪器（eps-full 35 组合×120 局）的档签，H5 撤场时 DATA 里的 H5 字段一并
   *   删除 ⇒ 页内**没有主语可判**。考卷档号卫生改由两处承担：① 表列 examG 留档（历史行 = 120；四格卷新行不填，
   *   不拿旧档签冒领新仪器——METHODOLOGY 145 同族）；② 烘焙闸已强制 X2/X2L/P2/P2L 全量在册（同批同参才许烘）。
   *   新收编行进图见 91c… 后续 intake 提交（3 枚 2.0 候补，读数与全表同批同参）。 */
  st.hi = {};
  /* §E571 撤（11-07）：epsagg/Δε 子系统退场，两口径同档判据随之失去主语 */
  st.hi = {};
  /* ⑥ 冠军序列按上线时刻排，抽不到的**必须标出来**（不许拿训出时刻冒充上线时刻） */
  var CH = champList(), prevS = '';
  for (var c2 = 0; c2 < CH.length; c2++) { var s2 = P[CH[c2]].sh || '';
    if (s2 && prevS && s2 < prevS) { prevS = '⛔ 乱序'; break; } if (s2) prevS = s2; }
  T('冠军序列：有上线时刻的那些按时间正序', prevS !== '⛔ 乱序');
  /* 主语换过一次（11-06）：这条原来数的是"**任何**带血统标的行里没有上线时刻的枚数 ≤4"。
   *   而 2.0 之后 '代3臂产物' 这一类标的就是**从没上过槽的臂产物**（实测 19 枚全无上线时刻，且旧槽位冠军那 16 枚
   *   由另一条腿按类判）⇒ 把它们算进"抽不到上线时刻的冠军"是把分类当缺陷。
   *   现在判仍然成立的那件事：**声称上过槽的那一类（历代上槽）里，抽不到上线时刻的不许超过 4 枚**
   *   （v7new6-94/96 就是这一类里的历史两枚）。覆盖面自己报数：另外两类的枚数一并印出来，不静默排除。 */
  var _nsShip = P.filter(function (d) { return d.lin === '历代上槽' && !d.sh; });
  T('冠军序列：声称上过槽（历代上槽）却抽不到上线时刻的必须显式标（线 4 枚 ‖ 臂产物与旧槽位冠军各按自己的类判，见下）',
    _nsShip.length <= 4,
    '历代上槽 ' + P.filter(function (d) { return d.lin === '历代上槽'; }).length + ' 枚里无上线时刻 ' + _nsShip.length + ' 枚'
      + (_nsShip.length ? '：' + _nsShip.map(function (d) { return d.id; }).slice(0, 8).join(',') : '')
      + ' ‖ 代3臂产物（本就没上过槽）' + P.filter(function (d) { return d.kin === '代3臂产物'; }).length + ' 枚'
      + ' ‖ 旧槽位冠军（时刻来自槽位时间轴，另一条腿逐枚核）' + P.filter(function (d) { return d.lin === '旧槽位冠军'; }).length + ' 枚');
  /* §E375 旧槽位冠军的上线时刻必须来自**槽位时间轴**（ship-times.tsv 按面板上的名字反查，天生覆盖不到它们）。
   *   牙口验过：把 slot-timeline.tsv 临时挪走 ⇒ 这一条红在"16 枚里有时刻的 0"。
   *   上面那条阈值（≤4）当时**也**红了，但它只说"18 枚未上槽"—— 看不出是旧的 2 枚还是新掉的 16 枚，
   *   所以这条按**类**判：新加的这一类必须全员有时刻，红的时候点名是谁。 */
  var OLD16 = P.filter(function (d) { return d.lin === '旧槽位冠军'; });
  T('旧槽位冠军必须各自带上线时刻（来自 slot-timeline.tsv，不许拿训出时刻顶；库里没有旧包时不适用）',
    OLD16.length === 0 || OLD16.every(function (d) { return !!d.sh; }),
    OLD16.length + ' 枚旧槽位冠军，其中有时刻的 ' + OLD16.filter(function (d) { return !!d.sh; }).length);
  /* ===== §E362（用户 10-06 晚点名的两个 bug）平面 ⇄ 立体与复位：四页内自检 =====
   *   病一：谱系图从立体切回平面**不复位**，而"复位"按钮只平移 ⇒ 画面是歪的。根因是 §E352 把谱系图的投影
   *         换成读地图那台相机（PL 用 cam()）之后，toggle3d 的树分支还在把 yaw/pit "插回它们自己"，
   *         而 reset 清的是 §E333 那一对早已不参与投影的 tTilt/tShear。
   *   病二：平面模式下右键还能把图拉成立体。根因是 §E349 为了修"3D 里转不动"把 elev 闸**整条撤了** ⇒ 过度修正。
   *   ⇒ 判据形状：这四条都是**真按一次按钮/真发一次鼠标事件再看状态**，不是读源码里的字符串。 */
  var SNAP = { mode: st.mode, e: st.elev, y: st.yaw, p: st.pit, ox: st.ox, oy: st.oy, k: st.k,
    ox3: st.ox3, oy3: st.oy3, z3: st.zoom3, tkx: st.tKx, tky: st.tKy, tx: st.tX, ty: st.tY,
    tl: st.tTilt, sh: st.tShear, col: st.color, lab: document.getElementById('b3dt').textContent,
    da: st.dragAct, dp: st.dragPin };
  function mdown(b, x, y, mod) { cv.dispatchEvent(new MouseEvent('mousedown', Object.assign({ button: b, clientX: x, clientY: y }, mod || {}))); }
  function mmove(x, y) { window.dispatchEvent(new MouseEvent('mousemove', { clientX: x, clientY: y })); }
  function mup() { window.dispatchEvent(new MouseEvent('mouseup', {})); }
  /* ① 平面态右键上下左右拖：pitch 必须一动不动，下半区与上半区右拖均按手指方向转动（2D 极角跟手，不反相）*/
  tw = null; st.mode = 'map'; st.elev = 0; st.ox = 0; st.oy = 0; st.yaw = FLAT.yaw; st.pit = FLAT.pit;
  var pivMap = camPivotClient();
  mdown(2, pivMap[0], pivMap[1] + 150); mmove(pivMap[0] + 60, pivMap[1] + 150); mup();
  var dyLow = st.yaw - FLAT.yaw, pitFlatLow = st.pit;
  st.yaw = FLAT.yaw;
  mdown(2, pivMap[0], pivMap[1] - 150); mmove(pivMap[0] + 60, pivMap[1] - 150); mup();
  var dyTop = st.yaw - FLAT.yaw;
  T('平面态右键拖拽：pitch 不许离开正俯视（且上下半区右拖均跟手）',
    pitFlatLow === FLAT.pit && st.pit === FLAT.pit && dyLow < -0.25 && dyTop > 0.25,
    '实测 pit=' + st.pit.toFixed(4) + ' ‖ dyLow=' + dyLow.toFixed(4) + ' (<0) · dyTop=' + dyTop.toFixed(4) + ' (>0)');
  /* ② 立体态右键上下拖：pitch 必须仍然跟手 —— 这一条是 §E349 的原判据，本次修复不许把它退回去 */
  st.elev = 1; st.yaw = FLAT.yaw; st.pit = FLAT.pit;
  mdown(2, 300, 300); mmove(340, 360); mup();
  T('立体态右键拖拽：pitch 必须仍然跟手（夹在 0.06~1.62 内）',
    Math.abs(st.pit - Math.min(1.62, FLAT.pit + 60 / 200)) < 1e-9, '实测 pit=' + st.pit.toFixed(4));
  /* ②b 立体态左键免右键手势 + #bdrag 切换 + Alt 反相平移 + 上下半区右拖同向跟手 */
  st.dragPin = 0; setMode('3db');
  st.yaw = 0.62; st.pit = 0.40; st.ox3 = 0; st.oy3 = 0;
  var piv3 = camPivotClient();
  mdown(0, piv3[0], piv3[1] + 90); mmove(piv3[0] + 80, piv3[1] + 130); mup();
  var rotLowOk = st.dragAct === 'rot' && st.yaw < 0.62 - 0.20 && st.ox3 === 0;
  st.yaw = 0.62; st.pit = 0.40;
  mdown(0, piv3[0], piv3[1] - 90); mmove(piv3[0] + 80, piv3[1] - 50); mup();
  var rotTopOk = st.yaw < 0.62 - 0.20;
  mdown(0, 300, 300, { altKey: true }); mmove(330, 320); mup();
  var altPanOk = Math.abs(st.ox3 - 30 * devicePixelRatio) < 1e-6 && Math.abs(st.oy3 - 20 * devicePixelRatio) < 1e-6;
  var _bdEl = document.getElementById('bdrag'); if (_bdEl) _bdEl.click();
  var pinPanOk = st.dragAct === 'pan' && st.dragPin === 1;
  T('三维态左键默认旋转（上下半区同向跟手）、Alt+左键平移与 #bdrag 按钮切换必须生效',
    rotLowOk && rotTopOk && altPanOk && pinPanOk,
    'rotLow=' + rotLowOk + ' rotTop=' + rotTopOk + ' altPanOk=' + altPanOk + ' pinPanOk=' + pinPanOk);
  /* ②b-2 2026-12-06：穿过枢纽死区不许出现符号翻转/跳变（用户报的“经过中心附近乱转”）*/
  st.dragAct = 'rot'; st.dragPin = 0; st.mode = '3db'; st.yaw = 0.62; st.pit = 0.40; st.ox3 = 0; st.oy3 = 0;
  var piv4 = camPivotClient();
  mdown(0, piv4[0] + 90, piv4[1]); mmove(piv4[0], piv4[1]); mmove(piv4[0] - 90, piv4[1]); mup();
  var centerOk = isFinite(st.yaw) && Math.abs(st.yaw - (0.62 + 180 * ROT_KY)) < 0.03;
  T('三维态穿过枢纽：轨迹成线性位移积分（无死区、不翻转）', centerOk, '实测 yaw=' + st.yaw.toFixed(4) + ' 期望=' + (0.62 + 180 * ROT_KY).toFixed(4));
  /* ②c 触屏单指拖（含连续划过上下半区不反向）+ 双指捏合缩放 */
  if (typeof Touch === 'function' && typeof TouchEvent === 'function') {
    st.mode = 'map'; st.elev = 0; st.dragAct = 'pan'; st.k = 1; st.ox = 0; st.oy = 0;
    var mkT = function (id, x, y) { return new Touch({ identifier: id, target: cv, clientX: x, clientY: y }); };
    var tA = mkT(1, 200, 200);
    cv.dispatchEvent(new TouchEvent('touchstart', { touches: [tA], targetTouches: [tA], changedTouches: [tA], cancelable: true }));
    var tA2 = mkT(1, 250, 230);
    cv.dispatchEvent(new TouchEvent('touchmove', { touches: [tA2], targetTouches: [tA2], changedTouches: [tA2], cancelable: true }));
    cv.dispatchEvent(new TouchEvent('touchend', { touches: [], targetTouches: [], changedTouches: [tA2], cancelable: true }));
    var touch1Ok = Math.abs(st.ox - 50 * devicePixelRatio) < 1e-6 && Math.abs(st.oy - 30 * devicePixelRatio) < 1e-6;
    st.mode = '3db'; st.dragAct = 'rot'; st.ox3 = 0; st.oy3 = 0; st.yaw = 0.62; st.pit = 0.40;
    var tpiv = camPivotClient();
    /* 轨道相机：上下半区同方向拖都必须同向改变 yaw（不再按绕中心角度积分） */
    var tU1 = mkT(3, tpiv[0], tpiv[1] - 100), tU2 = mkT(3, tpiv[0] + 80, tpiv[1] - 100);
    cv.dispatchEvent(new TouchEvent('touchstart', { touches: [tU1], targetTouches: [tU1], changedTouches: [tU1], cancelable: true }));
    cv.dispatchEvent(new TouchEvent('touchmove', { touches: [tU2], targetTouches: [tU2], changedTouches: [tU2], cancelable: true }));
    cv.dispatchEvent(new TouchEvent('touchend', { touches: [], targetTouches: [], changedTouches: [tU2], cancelable: true }));
    var touchTopOk = st.yaw < 0.62 - 0.20;
    st.yaw = 0.62; st.pit = 0.40;
    var tD1 = mkT(4, tpiv[0], tpiv[1] + 100), tD2 = mkT(4, tpiv[0] + 80, tpiv[1] + 100);
    cv.dispatchEvent(new TouchEvent('touchstart', { touches: [tD1], targetTouches: [tD1], changedTouches: [tD1], cancelable: true }));
    cv.dispatchEvent(new TouchEvent('touchmove', { touches: [tD2], targetTouches: [tD2], changedTouches: [tD2], cancelable: true }));
    cv.dispatchEvent(new TouchEvent('touchend', { touches: [], targetTouches: [], changedTouches: [tD2], cancelable: true }));
    var touchBotOk = st.yaw < 0.62 - 0.20;
    st.mode = 'map'; st.elev = 0; st.dragAct = 'pan'; st.k = 1; st.ox = 0; st.oy = 0;
    var tP1 = mkT(1, 200, 200), tP2 = mkT(2, 300, 200);
    cv.dispatchEvent(new TouchEvent('touchstart', { touches: [tP1, tP2], targetTouches: [tP1, tP2], changedTouches: [tP1, tP2], cancelable: true }));
    var tQ1 = mkT(1, 175, 200), tQ2 = mkT(2, 325, 200);
    cv.dispatchEvent(new TouchEvent('touchmove', { touches: [tQ1, tQ2], targetTouches: [tQ1, tQ2], changedTouches: [tQ1, tQ2], cancelable: true }));
    cv.dispatchEvent(new TouchEvent('touchend', { touches: [], targetTouches: [], changedTouches: [tQ1, tQ2], cancelable: true }));
    var touch2Ok = st.k > 1.25 && st.k < 1.65;
    T('移动端触屏：单指平移/上下半区同向旋转与双指捏合缩放必须生效',
      touch1Ok && touchTopOk && touchBotOk && touch2Ok,
      '单指平移=' + touch1Ok + ' 上半区=' + touchTopOk + ' 下半区=' + touchBotOk + ' 捏合 k=' + st.k.toFixed(3));
  }
  /* ③ 谱系图"立体 → 平面"那一步：缓动的**目标**必须是 FLAT 相机（旧写法的目标是"自己"，所以永远回不去）*/
  st.mode = 'tree'; st.elev = 1; st.yaw = -2.0; st.pit = 0.7;
  toggle3d();
  T('谱系图切回平面：缓动目标必须把 yaw/pit 插回 FLAT',
    !!tw && tw.to.e === 0 && tw.to.y === FLAT.yaw && tw.to.p === FLAT.pit,
    tw ? ('to.e=' + tw.to.e + ' ‖ to.y=' + tw.to.y + ' ‖ to.p=' + tw.to.p) : 'tw 没建（按钮没反应？）');
  tw = null;
  /* ④ 复位按钮：谱系图里必须连相机一起清（旧实现清的是 tTilt/tShear = 已经不在用的两个量）*/
  st.yaw = -2.0; st.pit = 0.7; st.tTilt = 0.4; st.tShear = 0.3; st.tX = 77; st.tKx = 3;
  document.getElementById('reset').onclick();
  T('谱系图按复位：相机 + 两轴缩放 + 平移必须一起回正',
    st.yaw === FLAT.yaw && st.pit === FLAT.pit && st.tTilt === 0 && st.tShear === 0
      && st.tX === 0 && st.tKx === 1,
    '实测 yaw=' + st.yaw.toFixed(4) + ' pit=' + st.pit.toFixed(4) + ' tilt=' + st.tTilt
      + ' shear=' + st.tShear + ' tX=' + st.tX + ' tKx=' + st.tKx);
  /* 附带一条：平面态切视图也不许把别处转出来的斜角带进谱系图 */
  st.elev = 0; st.yaw = -2.0; st.pit = 0.7; setMode('tree');
  T('平面态切进谱系图：必须先回正相机（否则是一张"号称平面"的斜图）',
    st.yaw === FLAT.yaw && st.pit === FLAT.pit, '实测 yaw=' + st.yaw.toFixed(4) + ' pit=' + st.pit.toFixed(4));
  st.mode = SNAP.mode; st.elev = SNAP.e; st.yaw = SNAP.y; st.pit = SNAP.p; st.ox = SNAP.ox; st.oy = SNAP.oy;
  st.k = SNAP.k; st.ox3 = SNAP.ox3; st.oy3 = SNAP.oy3; st.zoom3 = SNAP.z3; st.tKx = SNAP.tkx; st.tKy = SNAP.tky;
  st.tX = SNAP.tx; st.tY = SNAP.ty; st.tTilt = SNAP.tl; st.tShear = SNAP.sh; st.color = SNAP.col;
  st.dragAct = SNAP.da; st.dragPin = SNAP.dp;
  syncDragBtn();
  buildGroups();
  document.getElementById('b3dt').textContent = SNAP.lab;
  /* ===== §E363 + §E367 时间倒挂的父边（用户点名 e35prod807）：三条判据 =====
   *   §E367 查翻之后判据换了方向：这些边**不是**"真边配错时间"，是生成器按路径反查"今天的槽主"造出来的假血统
   *   ⇒ 修在 lineage.mjs（推断级 + 倒挂 ⇒ 退回"父不可考"），这里判的是**修完之后必须成立的三条不变量**。 */
  var BK = P.filter(function (d) { return backOf(d); });
  var DM = P.filter(function (d) { return d.psrc === 'demoted'; });
  var _e7 = P.filter(function (d) { return d.id === 'e35prod807'; })[0];
  T('倒挂假边必须被修掉：e35prod807 的父现在按**子包 ts 落在的那一段槽期**接到 v7cmin4-31（它跑的那一刻槽里是这枚）',
    !!_e7 && (_e7.psrc === 'slot-at-time' || _e7.psrc === 'slot-wid') && _e7.pof === 'v7cmin4-31' && !backOf(_e7),
    _e7 ? ('psrc=' + (_e7.psrc || '(空)') + ' ‖ parentOf=' + (_e7.pof || '(空)') + ' ‖ 其 ts=' + (TSBY[_e7.pof] || '—') + '（本枚 ' + _e7.ts + '）') : '图上查无此枚');
  /* §E593：这一条**不再钉死等级名**（原来只认 slot-at-time）。父**是谁**（v7cmin4-31 = 它跑的那一刻的槽主）
   *   与"不许倒挂"这两件是实质，必须继续钉；而"用哪条来路接上的"是机制：活槽路径那一族现在是**先**由
   *   seedpackOf 按 ts 问完整时间轴解出父、再由 seedpackVerified 核权重 ⇒ 等级是 slot-wid（实线），
   *   只有"父指针记的是非活槽路径、而按今天的内容解析出更晚的节点"那种才走 slot-at-time。
   *   若哪天有人把"今天的槽主"当成父接上去，pof 立刻不是 v7cmin4-31 ⇒ 这一条照样红（实测过，见 §E593）。 */
  T('全库不许有任何时间倒挂的父边（0 条 ⇒ 有就是守卫漏了来路，图上会拿假血统画实线）',
    BK.length === 0, BK.length + ' 条：' + BK.slice(0, 4).map(function (d) { return d.id + '→' + d.pof; }).join(' ‖ '));
  /* §E487 'soup' = 这一枚的父是**权重平均的另一粒**（tools/soup-pack.mjs 写进包 meta 的来源 wid），
   *   与热启动的五个来路并列放在这里：它同样是一条"真边"，只是语义不是"续训自谁"。
   *   融合格式：'soup' 档的**第一父**进 pof，**第二父**进 pof2（下面那条 §E487 腿管它）。 */
  T('父边来路必须标全：有父边的只能来自 hash/hash-emb/seedpack-wid/slot-wid/slot-infer/seedpack/arm/slot-at-time/slot-chain/soup/distill-v3/distill-v7，标 demoted 的一律不许还有父边',
    (function () {
      for (var q = 0; q < N; q++) { var d = P[q];
        /* §E555：来路的白名单必须跟着分级一起长 —— 新加的「seedpack-wid」（种子路径 + 事后核过权重一致）
         *   与早就存在但漏在册的「hash-emb」（§E464 靠"嵌入后身份"才对上的那批）都要列进来，
         *   否则这条腿会把**合法的新等级**判成"标了个没见过的来路"。
         * §E593：「slot-wid」同理 —— 子包点名的是**活槽路径**、按子包 ts 问完整时间轴核过权重的那一级。
         * ⚠ 同时补「slot-infer」（10-12 §E593 前一笔给 E51 那族加的"有 HOTSTART 证据、但没记路径"的推断级，
         *   虚线）—— 它一直漏在这张白名单外，于是那一笔把这同一条腿打红过一次。
         *   == 白名单**必须跟着分级一起长**：§E555 写过一次，这是第三次踩同一个坑。 */
        if (d.pof && ['hash', 'hash-emb', 'seedpack-wid', 'slot-wid', 'slot-infer', 'seedpack', 'arm', 'slot-at-time', 'slot-chain', 'soup', 'distill-v3', 'distill-v7'].indexOf(d.psrc) < 0) return false;
        if (d.pof2 && d.psrc2 !== 'soup') return false;      /* §E487 第二父只有融合格一种来路 */
        if ((d.psrc === 'demoted' || d.psrc === 'demoted-time') && d.pof) return false; }
      /* §E593：这条腿的**实质** = "按时间轴解父"这台机器真的在用（原来是数 slot-at-time >= 1）。
       *   活槽路径那一族现在先被 slot-wid 接走 ⇒ 只数 slot-at-time 会误报（10-12 CI：四个视图各 2 FAIL 中的一条）。
       *   ⇒ 要求两条来路**合起来 ≥ 1**：机器没在用、或两条都塌成 0，照样红。 */
      return P.filter(function (d) { return d.psrc === 'slot-at-time' || d.psrc === 'slot-wid'; }).length >= 1; })(),
    '按时间轴（改接 slot-at-time ' + P.filter(function (d) { return d.psrc === 'slot-at-time'; }).length
      + ' 枚 + 活槽期解析 slot-wid ' + P.filter(function (d) { return d.psrc === 'slot-wid'; }).length + ' 枚）‖ 退回不可考 ' + DM.length + ' 枚 ‖ 有父边 '
      + P.filter(function (d) { return d.pof; }).length + ' 枚 ‖ 融合第一父 '
      + P.filter(function (d) { return d.psrc === 'soup'; }).length + ' 枚');
  /* ===== §E378 旧冠军的连线：三条判据（悬空边 / 接替链的形状 / 横轴那把钟）=====
   *   第一条是**这次真正的收获**：§E376 之前有 57 条 parentOf 指向一个图上没有的节点（写的是文件名），
   *   边就静默没了 —— 画了多少条没人对账。所以这条判据不判"接回几条"（那个数会变），
   *   判的是**不许再有指向空气的父边**。牙口：把 §E378 那段接线注掉 ⇒ 它必须红在"57 条指向没有节点的枚"。 */
  var IDSET = {}; for (var qz = 0; qz < N; qz++) IDSET[P[qz].id] = 1;
  var DANGL = P.filter(function (d) { return d.pof && !IDSET[d.pof]; });
  T('不许有任何父边指向图上不存在的枚（§E378 那 57 条静默丢失就是这么来的）',
    DANGL.length === 0, DANGL.length + ' 条：' + DANGL.slice(0, 4).map(function (d) { return d.id + '→' + d.pof; }).join(' ‖ '));
  /* ===== §E489 投影口径：旗标 + **每一枚的实际坐标**两道一起钉 =====
   *   为什么把这条钉在这儿：五步重建链跑完（那时链子里还没有第⑥步 proj-tsne）⇒ coords.tsv 从 41 列掉到 36 列，
   *   第 271 行那句**逐行**退路把 920 枚全画回旧力导向坐标，页内 69 条判据一条没红，
   *   先看见的是用户：「投影结果一下子变回很早的版本了，区分度变得很低」。
   *   生成侧现在会拒绝出图（viewer.mjs 顶部 §E489 那段），这条腿是产物侧的第二道 ——
   *   而且它**不信旗标**：只判 PROJTSNE===1 的话，"列在、但某些行是空的"那一种照样绿。
   *   实测两套坐标的量纲不同，所以能分开：t-SNE（proj-tsne 自己归一）xt/yt ∈ [−1.05, 1.02]，
   *   力导向那套 x2/y2 ∈ [−3.32, 3.45] × [−4.92, 17.71] ⇒ 界放 ±2.0，两边都有余量。 */
  var _YO = 0, _XW = 0, _YW = 0, _XWM = -Infinity, _YWM = -Infinity, _XWP = Infinity, _YWP = Infinity;
  for (var xq = 0; xq < N; xq++) { var _x = P[xq].x2, _y = P[xq].y2;
    if (!isFinite(_x) || !isFinite(_y)) { _YO++; continue; }
    if (Math.abs(_x) > 2 || Math.abs(_y) > 2) _XW++;
    _XWM = Math.max(_XWM, _x); _YWM = Math.max(_YWM, _y); _XWP = Math.min(_XWP, _x); _YWP = Math.min(_YWP, _y); }
  T('图上的坐标必须真的来自 t-SNE 那一套（§E489 ‖ 整列 xt 没了会静默退回旧力导向，kNN@10 从 0.52 掉回 0.08 = "区分度很低"）',
    PROJTSNE === 0 || (_YO === 0 && _XW === 0),
    'PROJTSNE=' + PROJTSNE + '（0 = 这份是 --proj=old 特意出的旧投影，本条不适用）‖ 图上 ' + N + ' 枚' +
      ' ‖ 越出 ±2 的 ' + _XW + ' 枚 ‖ 非数的 ' + _YO + ' 枚 ‖ 实际范围 x [' + _XWP.toFixed(2) + ', ' + _XWM.toFixed(2) +
      '] · y [' + _YWP.toFixed(2) + ', ' + _YWM.toFixed(2) + ']（t-SNE 实测 ±1.05 ‖ 旧力导向是 x ±3.4 / y −4.9~17.7）');
  /* 接替链：结构式判据（不写死 15 这个数 —— 库里旧包增减它就漂，正是第 89 条说的那类钉措辞的腿） */
  var OLDS = P.filter(function (d) { return d.old; });
  var CHN = OLDS.filter(function (d) { return d.psrc === 'slot-chain'; });
  var CHHEAD = OLDS.filter(function (d) { return d.psrc !== 'slot-chain'; });
  T('接替链必须是一条链：除链头那一枚（最早进槽的）之外全员有接替父，且父也只能是这一批里的、不许自边、不许倒挂',
    OLDS.length === 0 || (CHHEAD.length === 1 && CHN.length === OLDS.length - 1 &&
      CHN.every(function (d) { return d.pof !== d.id && P.some(function (e) { return e.id === d.pof && e.old; }) && !backOf(d); })),
    OLDS.length + ' 枚旧包 ‖ 有接替父 ' + CHN.length + ' ‖ 链头 ' + CHHEAD.map(function (d) { return d.id; }).join(' ') +
      ' ‖ 倒挂 ' + CHN.filter(function (d) { return backOf(d); }).length);
  /* 横轴那把钟：这 16 枚的 ts 必须来自 META 写盘（训出），不是上槽时刻 —— 两者差 14 分钟到几天不等，
   *   而同一根轴上混两把钟会让真血统边看起来"父比子晚"（实测拿上槽时刻填 ts 时 57 条里倒挂 4 条）。
   *   判据按"两列必须不同源"判，不按某枚的具体时间判 ⇒ 谁把 ts 换回 sh，这一条当场红。 */
  T('旧槽位冠军的横轴必须是训出时刻（ts 与上槽时刻 sh 不同源；同一根轴上不许有两把钟）',
    OLDS.length === 0 || (OLDS.every(function (d) { return !!d.ts; }) && OLDS.filter(function (d) { return d.ts === d.sh; }).length === 0 &&
      OLDS.every(function (d) { return Date.parse(d.ts) <= Date.parse(d.sh); })),
    'ts 空的 ' + OLDS.filter(function (d) { return !d.ts; }).length + ' ‖ ts 与 sh 同值的 ' + OLDS.filter(function (d) { return d.ts === d.sh; }).length +
      ' ‖ ts 晚于 sh 的 ' + OLDS.filter(function (d) { return Date.parse(d.ts) > Date.parse(d.sh); }).length);
  /* ===== §E369 → §E377 渲染空间：立体态**不再有任何形式的"把整张图塞进窗口"**（用户："看的很难受，把这个东西去掉"）=====
   *   这一条原来钉的是"旋转到刁钻角度后所有可见点必须仍在画布内（拟合生效）"。拟合撤掉之后这句话不再成立，
   *   但**不能因此删了判据**（那就变成"改了行为还留着旧承诺的门"）。换成三句各自可反证的话：
   *     ① 默认那两帧 —— 二维、以及点「立体」之后实际到的那一帧（树的立体只动 st.elev，相机仍 FLAT）——
   *        必须**打开就是完整的**。截断不许靠「你自己平移」解决。
   *        ⚠ 红测记在两处**没红**上（别把这两句当证据）：删掉「padT += LIFT * st.elev」（抬升不留带）没红 ——
   *        当前批次里最高 F 的那几枚不在最上面几行，抬升够不着顶边；把居中的 s 改回 <1 也不会红 —— 缩小本来就装得下。
   *        真让它红的是「默认帧真的少一片」：把 PL 里 z 的减号写成加号（抬升方向翻反）⇒ 实测 27 枚在画布外，红。
   *     ② 平移必须**真的作用在内容上**。§E369 那层居中 ox = (w-bw)/2 - x0 里的 x0 跟着平移线性走 ⇒ 拖动被
   *        原样抵消 ⇒ 立体态左键整个失灵（用户那句"拉不回来"就是这么来的）。
   *        红测（实测）：把 WX/WY 里的平移项去掉（等价于"拖了不动"）⇒ 要求屏幕 (40,30)、实测 (0,0)，红。
   *        ②同时校验"拖回来的算法"本身：正交投影的 2×2 基有 r/u 谁当行谁当列这一层，写反了拖的方向就是歪的
   *        （第一版就在这里红：要求屏幕 (40,30)，实测 (-46.8,42.8)）。
   *     ③ 转出画布不算病，**永久看不到**才算病 ⇒ 每个角度取"离画布最远的那一枚"，按相机基解出把它拖回画面中心的
   *        平移量，拖完它必须在里面。**不承诺"一次拖回全部"**：红测（实测）把判据退回"拖包围盒 + 全员回画布"那一版，
   *        在**当前正确的代码**上就红 —— yaw=-2.40/pit=1.10 拖完仍剩 462 枚在外（投影包围盒 737×990 ‖ 画布 1576×569），
   *        因为转近侧视时投影高度本来就超过窗口。写"平移装得下全部"是假话（第一版就是这么骗自己的）。
   *   三条都读几何命中表 scr[]，不读像素：这里要证的是"没有哪一枚被永久裁掉"，"真画出来了"由下面那条像素判据管。 */
  var SNAP2 = { mode: st.mode, e: st.elev, y: st.yaw, p: st.pit, tx: st.tX, ty: st.tY, kx: st.tKx, ky: st.tKy };
  st.mode = 'tree'; st.tKx = 1; st.tKy = 1; st.tX = 0; st.tY = 0;
  var dfltBad = '', panBad = '', reachBad = '', outAvg = 0;
  function panBy(dx, dy) {   /* 要屏幕位移 (dx,dy) ⇒ 解 (tX,tY) 增量。
    *   这台相机的约定是 **r 管屏幕横轴、u 管屏幕纵轴**（与 pt3 同一套：screenX = a·r[0] + b·r[1]、
    *   screenY = a·u[0] + b·u[1]）⇒ 基矩阵是 [[r0,r1],[u0,u1]]。把 r/u 当**列**写就会解错，
    *   而这条判据（②）正是这么把它抓出来的：要 (40,30)、实测 (-46.8,42.8)。z 项逐枚常量，不参与平移。*/
    var cb2 = cam(), det = cb2.r[0] * cb2.u[1] - cb2.r[1] * cb2.u[0];
    if (Math.abs(det) < 1e-9) det = det < 0 ? -1e-9 : 1e-9;
    st.tX += (cb2.u[1] * dx - cb2.r[1] * dy) / det; st.tY += (-cb2.u[0] * dx + cb2.r[0] * dy) / det; }
  function outCount() { var n = 0; for (var a = 0; a < N; a++) { var sp = scr[a]; if (!sp || !VIS[a]) continue;
    if (sp[0] < -1 || sp[0] > cv.width + 1 || sp[1] < -1 || sp[1] > cv.height + 1) n++; } return n; }
  /* ① 默认两帧必须完整 */
  for (var di = 0; di < 2; di++) {
    st.elev = di; st.yaw = FLAT.yaw; st.pit = FLAT.pit; st.tX = 0; st.tY = 0; draw();
    var nOut0 = outCount();
    if (nOut0 > 0) { dfltBad = (di ? '点「立体」后默认那一帧（相机 FLAT + 抬升 1）' : '二维默认帧')
      + ' 有 ' + nOut0 + ' 枚在画布外 ⇒ 用户打开就少一片，这个病不许留给手动平移（画布 '
      + cv.width + '×' + cv.height + '）'; break; } }
  /* ② 拖动不是空操作 */
  var REF = { yaw: -2.2, pit: 0.5 }, DX = 40 * devicePixelRatio, DY = 30 * devicePixelRatio;
  st.elev = 1; st.yaw = REF.yaw; st.pit = REF.pit; st.tX = 0; st.tY = 0; draw();
  var refI = -1; for (var ri2 = 0; ri2 < N; ri2++) if (scr[ri2] && VIS[ri2]) { refI = ri2; break; }
  if (refI < 0) panBad = '树模式一帧都落不出点';
  else { var ax0 = scr[refI][0], ay0 = scr[refI][1]; panBy(DX, DY); draw();
    var mvx = scr[refI][0] - ax0, mvy = scr[refI][1] - ay0;
    if (Math.abs(mvx - DX) > 1 || Math.abs(mvy - DY) > 1) panBad = 'yaw=-2.20/pit=0.50 下要求把 ' + P[refI].id
      + ' 走屏幕 (' + Math.round(DX) + ',' + Math.round(DY) + ')，实测 (' + mvx.toFixed(1) + ',' + mvy.toFixed(1)
      + ') ⇒ 要么平移被抵消（§E369 那层居中的病），要么基的逆解错'; }
  /* ③ 每个角度最远那枚都拖得回来 */
  var angs = [[-1.2, 0.35], [-2.4, 1.1], [-0.4, 1.55], [-2.9, 0.1], [-Math.PI / 2, 0.40]];
  for (var ai = 0; ai < angs.length; ai++) {
    st.yaw = angs[ai][0]; st.pit = angs[ai][1]; st.tX = 0; st.tY = 0; draw();
    var wI = -1, wE = 0, q2;
    for (q2 = 0; q2 < N; q2++) { var spx = scr[q2]; if (!spx || !VIS[q2]) continue;
      var ee = Math.max(-spx[0], spx[0] - cv.width, -spx[1], spx[1] - cv.height); if (ee > wE) { wE = ee; wI = q2; } }
    outAvg += outCount();
    if (wI < 0) continue;
    panBy(cv.width / 2 - scr[wI][0], cv.height / 2 - scr[wI][1]); draw();
    var sp2 = scr[wI];
    if (sp2[0] < 0 || sp2[0] > cv.width || sp2[1] < 0 || sp2[1] > cv.height) {
      reachBad = '角度 yaw=' + angs[ai][0].toFixed(2) + '/pit=' + angs[ai][1].toFixed(2) + ' 把最远的 '
        + P[wI].id + ' 拖向画面中心之后它仍在 (' + Math.round(sp2[0]) + ',' + Math.round(sp2[1]) + ') ⇒ 这一枚永久看不到';
      break; } }
  T('立体态：默认两帧必须完整，平移必须真生效，转出画布的每一枚都拖得回来（整张图强制缩放已撤）',
    dfltBad === '' && panBad === '' && reachBad === '', dfltBad || panBad || reachBad
      || ('默认两帧 0 枚在外 ‖ 平移实测逐字跟手 ‖ ' + angs.length + ' 个角度各拖回最远那枚全成 ‖ 平均每角转出 '
        + Math.round(outAvg / angs.length) + ' 枚（转出不是病，拖不回才是）'));
  st.tX = SNAP2.tx; st.tY = SNAP2.ty; st.yaw = SNAP2.y; st.pit = SNAP2.p; st.elev = SNAP2.e;
  /* §E377 旧冠军那一行必须排在**最上面**（用户："应该按家族0放在最上面而不是最下面"）。
   *   判据读几何不读 fams 数组：数组自己算自己 = 永远绿，而真正的病是"这一行有没有排在现役上面、有没有被丢掉"。 */
  var SNAPT = { kx: st.tKx, ky: st.tKy, tx: st.tX, ty: st.tY, e: st.elev, y: st.yaw, p: st.pit };
  st.mode = 'tree'; st.elev = 0; st.yaw = FLAT.yaw; st.pit = FLAT.pit; st.tKx = 1; st.tKy = 1; st.tX = 0; st.tY = 0; draw();
  var yOld = [], yBand = [], nBandAll = 0, yInc = -1, oi;
  for (oi = 0; oi < N; oi++) { if (!VIS[oi] || !scr[oi]) continue;
    if (P[oi].famTop) yOld.push(scr[oi][1]);
    /* §E600-A：参照物不再是一枚包，而是**困难带那一批**（分界 = hard 带均值）。
     *   所以这里收整带的 y，取中位数当"分界画在哪"；整带被窗口切掉时 nBandVis = 0 ⇒ 下面那句
     *   "画得出来才判"照旧成立，但页脚会把它点出来（不许静默把分界弄看不见）。 */
    if (P[oi].pt === 'hard') yBand.push(scr[oi][1]); }
  if (nBandAll === 0) for (oi = 0; oi < N; oi++) if (P[oi].pt === 'hard') nBandAll++;
  yBand.sort(function (a, b) { return a - b; });
  var nBandVis = yBand.length, yInc = nBandVis ? yBand[Math.floor(nBandVis / 2)] : -1;
  yOld.sort(function (a, b) { return a - b; });
  var medOld = yOld.length ? yOld[Math.floor(yOld.length / 2)] : -1;
  /* §E448 主语换掉：原来判的是"旧包那一行必须比**现役那一行**高 100px 以上"，
   *   而现役一旦落在 F 窗口之外（深链 &flo=0.169&fhi=0.541 就是这种状态，现役 F=0.665 在窗上方）它根本不画 ⇒
   *   yInc = −1 ⇒ 判据红的理由是"参照物没画"，不是"这一行排错了"。
   *   ⇒ 换成不依赖参照物的说法：**家族 0 那一行的中位 y 必须是所有家族行里最小的**（这才是"排在最上面"这句话）。
   *   ⚠ 不是放松：现役画得出来的时候，原来那条更强的判据**照样跑**（两条是"与"），所以任何一档都不会比以前更容易过。 */
  var rowY = {};
  for (oi = 0; oi < N; oi++) { if (!VIS[oi] || !scr[oi] || P[oi].famTop) continue;
    var fk0 = P[oi].fam; if (!rowY[fk0]) rowY[fk0] = []; rowY[fk0].push(scr[oi][1]); }
  var minOther = 1e18, nOther = 0;
  for (var rk in rowY) { var av = rowY[rk].sort(function (a, b) { return a - b; });
    nOther++; var md = av[av.length >> 1]; if (md < minOther) minOther = md; }
  var topBad = !(yOld.length > 0 && nOther > 0 && medOld < minOther - 10 * devicePixelRatio);
  /* 行表是**按可见点现算**的（§E338：切一批就只剩这一批碰过的家族）⇒ 窗口把家族 0 整行切没时，
   *   图上根本没有"家族 0 那一行"，这条的主语不存在。此时如实退一层：
   *   ① 家族 0 在行表里 ⇒ 它必须是第一行（这条永远判，是"排最上面"的硬核心）；
   *   ② 家族 0 不在行表里 ⇒ 只能声明"这一档没有这一行"，并把窗口值印出来，不许悄悄当过了。
   *   ⚠ 这不是放松：出厂态与 &flo=0.169 那两档家族 0 都有点，走的还是像素那条更强的判据。 */
  var inRows = LASTFAMS.indexOf(0) >= 0;
  var rowOk = inRows ? (LASTFAMS[0] === 0) : true;
  var noRow = yOld.length === 0 && !inRows;
  T('旧槽位冠军那一行必须排在最上面（家族 0）‖ 困难带画得出来时它必须在那一批之上 100px',
    (noRow ? rowOk : (!topBad && rowOk)) && (yInc <= 0 || medOld < yInc - 100 * devicePixelRatio),
    (noRow ? '这一档窗口（' + st.flo.toFixed(3) + '~' + st.fhi.toFixed(3) + '）里家族 0 一枚都没有 ⇒ 图上没有这一行，退到行表核（行表 ' + LASTFAMS.length + ' 行，第一行 = 家族 ' + LASTFAMS[0] + '）‖ '
      : '行表第一行 = 家族 ' + (LASTFAMS[0] === undefined ? '—' : LASTFAMS[0]) + ' ‖ ') +
    '旧包行 y 中位 ' + Math.round(medOld) + ' ‖ 其余家族行最小的中位 y ' + (nOther ? Math.round(minOther) : '—') +
    ' ‖ 困难带窗口内 ' + nBandVis + '/' + nBandAll + ' 枚，中位 y ' + Math.round(yInc) +
    (yInc > 0 ? '' : '（整带都被窗口切掉 ⇒ 只比行序，分界在这一档看不见）') + ' ‖ 画布高 ' + cv.height);
  /* §E379 这条判据**方向反了**，而且是故意的：§E377 钉的是"左栏不许跟着横轴走"（把左栏当屏幕上的框），
   *   而用户 10-07 的口径从头到尾是「网格当做底图整体进行平移缩放」⇒ 那一半恰恰是"修一个坏一个"的来源
   *   （纸带着视图变换烘出来，于是每个元素各自决定参不参与，每修一次重投一次票）。
   *   现在钉的是**同矩阵**：平移 80px 之后，左栏最靠左那枚文字的 x 与数据点的中位 x 都必须正好走 80px（±3）。
   *   ⚠ 读的是**最终画布**的像素。读 CHM.c 就是拿那张纸自己当期望值 —— 纸现在与视图无关，永远绿 = 假判据（第 91 条）。
   *   ⚠ 只在 tkx=1 与 0.55 两档量：2.2 档名字被放大 2.2 倍、最左那一枚会顶出左边缘，检测会读到"没有墨"而不是"走少了"。
   *   名字被推出画布这件事没有失去保护 —— 它现在由"每枚都拖得回来"与上面那条"左栏与数据同矩阵"合起来兜。 */
  function hexSum(h) { h = String(h || ''); if (h.charAt(0) === '#') h = h.slice(1);
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    if (h.length < 6) return -1;
    return parseInt(h.slice(0, 2), 16) + parseInt(h.slice(2, 4), 16) + parseInt(h.slice(4, 6), 16); }
  function inkLeft(x1, y0, y1) {
    /* §E453 判据原来写死"三通道之和 > 430"（= 深底上的亮字）⇒ 从 #bg=%23e6ebf5（浅底 · 字是 #0d1420）深链进来
     *   一个字都数不到 ⇒ 报"左栏文字只走了 0px"，红的是仪器假设了深色主题。
     *   改成"与**当下底色**差得够远"：浅底深字、深底亮字都合，行带那 .028 的白抬不动 150 这一档。 */
    var BGS = hexSum(st.bg), d;
    try { d = g.getImageData(0, y0, x1, y1 - y0).data; } catch (E9) { return -2; }
    for (var x = 0; x < x1; x++) for (var y = 0; y < y1 - y0; y++) { var q = (y * x1 + x) * 4;
      if (Math.abs(d[q] + d[q + 1] + d[q + 2] - BGS) > 150) return x; }   /* 家族名 = st.ink、统计行 = st.dim，两档与底色都合；行带 alpha .028 上不去 */
    return -1; }
  function medPX() { var xs = []; for (var z = 0; z < N; z++) if (scr[z] && VIS[z]) xs.push(scr[z][0]);
    xs.sort(function (a, b) { return a - b; }); return xs.length ? xs[xs.length >> 1] : -1; }
  var SNAPV9 = { kx: st.tKx, ky: st.tKy, tx: st.tX, ty: st.tY, e: st.elev, y: st.yaw, p: st.pit };
  st.elev = 0; st.yaw = FLAT.yaw; st.pit = FLAT.pit; st.tKy = 1; st.tY = 0;
  var PAN9 = 80 * devicePixelRatio, pivBad9 = '', pivEx9 = [];
  for (var zi9 = 0; zi9 < 2; zi9++) {
    var zK9 = [1, 0.55][zi9];
    st.tKx = zK9; st.tX = 0; draw();
    var c0 = inkLeft(Math.round(TPAD.l - 20 * devicePixelRatio), Math.round(TPAD.t), cv.height - 70), p0 = medPX();
    st.tX = PAN9; draw();
    var c1 = inkLeft(Math.round(TPAD.l - 20 * devicePixelRatio), Math.round(TPAD.t), cv.height - 70), p1 = medPX();
    pivEx9.push('tkx=' + zK9 + ' 名字 ' + c0 + '→' + c1 + ' ‖ 点 ' + Math.round(p0) + '→' + Math.round(p1));
    if (c0 < 0 || c1 < 0) { pivBad9 = 'tkx=' + zK9 + ' 那一档左栏读不到墨（' + c0 + '/' + c1 + '）⇒ 无从比对'; break; }
    if (Math.abs((c1 - c0) - PAN9) > 3) { pivBad9 = 'tkx=' + zK9 + ' 拖 80px 之后左栏文字只走了 ' + (c1 - c0) + 'px'; break; }
    if (Math.abs((p1 - p0) - PAN9) > 3) { pivBad9 = 'tkx=' + zK9 + ' 拖 80px 之后数据点走了 ' + Math.round(p1 - p0) + 'px（与左栏不同速）'; break; } }
  T('左栏与数据必须走同一个矩阵：拖 80px 之后，左栏文字的位移与数据点的位移都得是 80px（±3）',
    pivBad9 === '', pivBad9 || pivEx9.join(' ‖ '));
  st.tKx = SNAPV9.kx; st.tKy = SNAPV9.ky; st.tX = SNAPV9.tx; st.tY = SNAPV9.ty;
  st.elev = SNAPV9.e; st.yaw = SNAPV9.y; st.pit = SNAPV9.p; draw();
  /* §E379 立体态平移**必须跟着光标**：把图转到"离正俯视 45°"那一档（默认 yaw = FLAT.yaw = −π/2，
   *   所以取 FLAT.yaw + π/4 —— 用户报的"转 90 度就完全不对"就是这类非轴对齐角度），派一次真左键拖动，
   *   要求画面走的**向量**等于鼠标走的向量（±4px）。
   *   ⚠ 为什么必须挑非轴对齐的角度：解相机基逆时把 r/u 当成列（我第一版的错）在 r1=u0=0 的角度上同值，
   *     也就是只有 ±90°（默认那一档与转 180°）看着正常 —— 拿默认角度测这条 = 永远绿。
   *   实测复原（写反那一版，探针）：横拖 120px ⇒ 画面走 Δx=0 ‖ Δy=120（整个转了 90°），红。 */
  var SNAPV3 = { m: st.mode, e: st.elev, y: st.yaw, p: st.pit, kx: st.tKx, ky: st.tKy, tx: st.tX, ty: st.tY, da: st.dragAct };
  st.mode = 'tree'; st.elev = 1; st.dragAct = 'pan'; st.yaw = FLAT.yaw + Math.PI / 4; st.pit = FLAT.pit;
  st.tKx = 1; st.tKy = 1; st.tX = 0; st.tY = 0; draw();
  function medXY() { var xs = [], ys = []; for (var z = 0; z < N; z++) if (scr[z] && VIS[z]) { xs.push(scr[z][0]); ys.push(scr[z][1]); }
    xs.sort(function (a, b) { return a - b; }); ys.sort(function (a, b) { return a - b; });
    return [xs[xs.length >> 1] || 0, ys[ys.length >> 1] || 0]; }
  var p3a = medXY(), cr3 = cv.getBoundingClientRect();
  mdown(0, cr3.left + cr3.width * 0.6, cr3.top + cr3.height * 0.5);
  mmove(cr3.left + cr3.width * 0.6 + 120, cr3.top + cr3.height * 0.5 + 70); mup();
  draw();   /* 拖动只改 st 并重绘经 rAF 合并 ⇒ 不先同步画一次，scr[] 还是拖之前的（实测那样读到 Δ=0） */
  var p3b = medXY();
  T('立体态平移跟手：转到离正俯视 45° 那一档，鼠标走 (120,70) 画面也必须走 (120,70)（±4px）',
    Math.abs((p3b[0] - p3a[0]) - 120 * devicePixelRatio) <= 4 && Math.abs((p3b[1] - p3a[1]) - 70 * devicePixelRatio) <= 4,
    '画面实际走了 Δx=' + Math.round(p3b[0] - p3a[0]) + ' ‖ Δy=' + Math.round(p3b[1] - p3a[1]) +
      '（yaw 取 FLAT.yaw + 45°：轴对齐的角度上"写反了"也看不出来）');
  st.mode = SNAPV3.m; st.elev = SNAPV3.e; st.yaw = SNAPV3.y; st.pit = SNAPV3.p; st.dragAct = SNAPV3.da;
  st.tKx = SNAPV3.kx; st.tKy = SNAPV3.ky; st.tX = SNAPV3.tx; st.tY = SNAPV3.ty; draw();
  /* §E377 缩放支点：WX/WY 原来直接乘 x、y（支点 = 画布原点），而 x 里含着 padL ⇒ tkx<1 时整张数据区连日期
   *   刻度一起朝左栏压过去（tkx=0.55 那张实测：刻度文字压在家族名上）。改成绕数据区左上角缩放，这一条钉住：
   *   **平移归零时，任何一档横轴缩放下最左那枚都必须在分界线右侧**（红测实测：支点改回 0 ⇒ tkx=0.4 时最左那枚
   *   在 x=136 而分界在 340，红）。
   * ⚠ 这一条只读几何（scr 的最小 x），不读滚轮 —— 滚轮那道锚点算法由紧跟着的那一条管，两处的病不一样。 */
  /* §E377 缩放支点：WX/WY 原来直接乘 x、y（支点 = 画布原点），而 x 里含着 padL ⇒ tkx<1 时整张数据区连日期
   *   刻度一起朝左栏压过去（tkx=0.55 那张实测：刻度文字压在家族名上）。改成绕数据区左上角缩放，这一条钉住：
   *   **平移归零时，任何一档横轴缩放下最左那枚都必须在分界线右侧**（红测实测：支点改回 0 ⇒ tkx=0.4 时最左那枚
   *   在 x=136 而分界在 340，红）。
   * ⚠ 这一条只读几何（scr 的最小 x），不读滚轮 —— 滚轮那道锚点算法由紧跟着的那一条管，两处的病不一样。 */
  var pivBad = '', pivEx = [];
  for (var zi = 0; zi < 5; zi++) {
    var zK = [0.4, 0.55, 1, 2.2, 12][zi];
    st.tKx = zK; st.tX = 0; st.elev = 0; st.yaw = FLAT.yaw; st.pit = FLAT.pit; draw();
    var zMin = 1e9;
    for (var z2 = 0; z2 < N; z2++) { var spz = scr[z2]; if (!spz || !VIS[z2]) continue; if (spz[0] < zMin) zMin = spz[0]; }
    pivEx.push(zK + '→' + Math.round(zMin));
    if (zMin < TPAD.l - 1 && !pivBad) pivBad = 'tkx=' + zK + ' 时最左那枚在 x=' + Math.round(zMin)
      + '，而左栏分界在 ' + Math.round(TPAD.l) + ' ⇒ 数据（连日期刻度）挤进左栏了'; }
  T('横轴缩放不许把数据挤进左栏（缩放支点在数据区左上角，不在画布原点）',
    pivBad === '', pivBad || ('各档最左那枚的 x：' + pivEx.join(' ‖ ') + ' ‖ 分界 ' + Math.round(TPAD.l)));
  /* §E377 滚轮"以光标为锚"必须跟着支点一起改：p' = (m − 支点) − f·((m − 支点) − p)。
   *   这一条**派真事件**（WheelEvent），因为要证的正是事件处理里那三行；改 st.tKx 自己算自己 = 永远绿。
   *   红测（实测）：锚点退回旧式（不减支点）⇒ tkx 1.00→1.12 时光标下那枚横漂 41px，红；
   *   只把支点改回 0 而锚点留新的 ⇒ 同样漂 41px（反方向），而且上面那条一起红 —— 这两处必须一起动。
   *   ⚠ 第一版在这里踩到一件事：上一段刚把 tKx 顶到钳位上限 12，再滚就夹住不动 ⇒ 判据当时报的是
   *     "事件没接到这条腿上"（那条守卫救了我一次）。所以锚点测试前必须把 tKx 归 1 再重画。 */
  var ancBad = '', wI2 = -1, wBest = 1e9;
  st.tKx = 1; st.tX = 0; st.tKy = 1; st.tY = 0; draw();   /* 必须从 1 起跳：上一段刚把 tKx 顶到 12，而 12 是上限 ⇒ 再滚就夹住不动，测的是钳位不是锚点 */
  for (var w2 = 0; w2 < N; w2++) { var spw = scr[w2]; if (!spw || !VIS[w2]) continue;
    var wd = Math.abs(spw[0] - cv.width * 0.62) + Math.abs(spw[1] - cv.height * 0.5);
    if (wd < wBest) { wBest = wd; wI2 = w2; } }
  if (wI2 < 0) ancBad = '找不到可当锚点的可见枚';
  else {
    var rect = cv.getBoundingClientRect(), sxc = rect.width / cv.width, syc = rect.height / cv.height;
    var tgtX = scr[wI2][0], tgtY = scr[wI2][1], kBefore = st.tKx;
    cv.dispatchEvent(new WheelEvent('wheel', { clientX: rect.left + tgtX * sxc, clientY: rect.top + tgtY * syc,
      deltaY: -100, bubbles: true, cancelable: true }));
    draw();
    if (st.tKx === kBefore) ancBad = '派了 wheel 而 tKx 没动（' + kBefore + '）⇒ 事件没接到这条腿上，这条判据是空的';
    else { var drift = Math.abs(scr[wI2][0] - tgtX);
      if (drift > 2 * devicePixelRatio) ancBad = 'tkx ' + kBefore.toFixed(2) + '→' + st.tKx.toFixed(2)
        + ' 之后光标下那枚 ' + P[wI2].id + ' 从 x=' + Math.round(tgtX) + ' 漂到 ' + Math.round(scr[wI2][0])
        + '（漂 ' + Math.round(drift) + 'px，容差 ' + Math.round(2 * devicePixelRatio) + '）⇒ 锚点没跟着支点走'; } }
  T('滚轮缩放：光标下那一枚必须还在光标下（支点改了，锚点公式必须一起改）', ancBad === '', ancBad || '一次滚轮 ×1.12，锚点未漂');
  st.tKx = SNAPT.kx; st.tKy = SNAPT.ky; st.tX = SNAPT.tx; st.tY = SNAPT.ty; st.elev = SNAPT.e; st.yaw = SNAPT.y; st.pit = SNAPT.p;
  /* §E447 这条量的是**谱系图平面态**的左栏，所以必须把模式钉住再量：原来只钉了 yaw/pit/elev，没钉 st.mode
   *   ⇒ 从 mode=1d 深链进来时它在**一维那张画布**上找"左栏那一片"，量到的东西与判据毫无关系
   *   （实测：同一版产物，出厂态 PASS、「mode=1d&color=sc」却 FAIL —— 两种结果都不是谱系图给的）。
   *   着色档也必须钉：这条要逐枚取像素，而 §E308 那支会把"未测过"的点压到 alpha 0.16 并被下面的 alpha<0.5 筛掉 ——
   *   在 sc/pm/duel/hp/de 这五档里剩下的探针只有个位数（实测 4 枚），红的是"探针不够 12 枚"而不是"左栏没画上"。
   *   钉到 fam（这一档没有"未测过"那支）才是这条判据本来工作的画面。模式与档在下面的 SNAP2 还原里一并恢复。 */
  var BAKCOL = st.color, BAKWIN = { flo: st.flo, fhi: st.fhi };
  st.color = 'fam'; st.mode = 'tree'; st.flo = 0; st.fhi = 1; recomputeVIS();
  st.yaw = FLAT.yaw; st.pit = FLAT.pit; st.elev = 0; st.tX = -900 * devicePixelRatio;
  /* §E468 这条原来只钉了 tX（要平移 900 把左栏那片推到取样区），**tY 与两轴缩放跟着深链走** ⇒
   *   从 #ty=300 进来时取样带里只剩 4 枚（要 ≥12），从 #kx=2.2 进来时一枚都没有 —— 红的是"样本不够"，
   *   不是"左栏没画上"（HEAD 产物在 #ty=300 上同样红，实测 4 枚 / 4 枚画上 = 100%）。
   *   取样用的那条线是**屏幕坐标**上的 515，所以视图必须钉成确定的；下面的 SNAP2 还原负责把三个都还回去。 */
  st.tY = 0; st.tKx = 1; st.tKy = 1; draw();
  /* ② 的判据必须读**像素**，不能读命中表：scr[] 是几何落点，剪裁只决定"画没画出来"，
   *   所以拿 scr 写的那一版**撤掉剪裁与留着剪裁都会 PASS**（§E369 变异实测：把 clip 加回去 ⇒ 27/0 全绿 ⇒ 那条是假的）。
   *   现在逐枚取样：中心像素必须与"自己半径之外"四个方向都不像同一个颜色，才叫真被画出来了；
   *   有 clip 时左栏那一片只剩底图 ⇒ 中心与旁边是同一块背景，一条也过不了。 */
  /* §E447 这个像素代理有一个已知污染：**标签是画在点之后的**（drawTree 里 label 晚于点），
   *   所以"中心与四周不像同一个颜色"量的可能是**文字与它的描边**，不是那一枚点被画出来了没有。
   *   实测：labels 出厂档（只标冠军+首尾）时 229 枚全过；切到 labels=all 之后一批中心被标签压住 ⇒ 只剩 59.8%，
   *   差 0.2 个百分点就红 —— 而画面本身没有任何"没画上"的地方（§E440 去重之后可排的标签变多，才把这条压过线）。
   *   ⇒ 用现成的 LAB（每画一个标签记下它的包围盒）把"中心落在某个标签框里"的那几枚**跳过并单独计数**：
   *     代理对它们无效，不是它们不合格。⚠ 杀伤力必须复验：把当年那道 clip 加回去，剩下的（没被盖住的）那些
   *     全是裸背景 ⇒ 照样一条过不了（红测见 CHANGELOG §E447）。 */
  function underLabel(x, y) {
    for (var lb = 0; lb < LAB.length; lb++) { var B = LAB[lb];
      if (x >= B[0] && x <= B[0] + B[2] && y >= B[1] && y <= B[1] + B[3]) return true; }
    return false; }
  /* §E451 探针带 = **当年那道剪裁线**（旧 padL=520 时代的 padL-5 = 515），不是"当下的分界"：
   *   这条要防的病是"有人在数据区左缘把剪裁加回去"，那条线历史上就在 515。
   *   原来写死 340 是"分界左边一条"的旧校值 —— 栏宽一改就只剩分界左 52px 一条，带内 74 枚里 64 枚被名字压住，样本掉到 10；
   *   取 515 之后带子同时盖住左栏与紧挨分界那一条数据区，加回剪裁时两边都会空 ⇒ 牙口比原来强，样本也大得多。 */
  var pLG = Math.round(515 * devicePixelRatio), nProbe = 0, nPaint = 0, nCov = 0, missEx = '';
  /* §E451 参照帧换成"同一帧但一枚点都不画"（NOPTS 那个开关）⇒ "画没画上"从代理变成直测：
   *   两帧只在"这点自己画的那几笔"上不同 ⇒ 中心处不同 = 这点真被画上去了。
   *   原来那四个"四周取样点"能看错的来源（家族名文字、同族密集处四邻同色、底图深浅）一次全部去掉 ——
   *   上面那段 §E447 自己记的"已知污染"就是这个代理的，不是画面的。
   *   ⚠ 自己的标签仍然盖在中心上（标签晚于点）⇒ 那种中心两帧仍然相同，照旧按 LAB 跳过并单独计数。 */
  var cand3 = [];
  for (var q3 = 0; q3 < N; q3++) { var sp3 = scr[q3]; if (!sp3 || !VIS[q3]) continue;
    if (alphaOf(P[q3]) < 0.5) continue;
    var rr3 = dotR(P[q3], st.tKx) + 8 * devicePixelRatio;
    var cX = sp3[0], cY = sp3[1];
    if (cX < rr3 + 6 || cX > pLG - 8 || cY < rr3 + 6 || cY > cv.height - rr3 - 6) continue;
    if (underLabel(cX, cY)) { nCov++; continue; }
    cand3.push([q3, cX, cY]); }
  var dA3 = null, dB3 = null;
  try { dA3 = g.getImageData(0, 0, cv.width, cv.height).data; } catch (E9) {}
  NOPTS = 1; draw(); NOPTS = 0;
  try { dB3 = g.getImageData(0, 0, cv.width, cv.height).data; } catch (E9b) {}
  draw();   /* ⚠ 立刻画回有点的那一帧：后面还有读像素的判据，不许看到一张"没有点"的画布（§E448 那条"钉→画→判→还原→再画"） */
  nProbe = cand3.length;
  if (dA3 && dB3) for (var z3 = 0; z3 < cand3.length; z3++) {
    var o3 = (Math.round(cand3[z3][2]) * cv.width + Math.round(cand3[z3][1])) * 4;
    if (dA3[o3] !== dB3[o3] || dA3[o3 + 1] !== dB3[o3 + 1] || dA3[o3 + 2] !== dB3[o3 + 2]) nPaint++;
    else if (!missEx) missEx = P[cand3[z3][0]].id + ' 中心 (' + Math.round(cand3[z3][1]) + ',' + Math.round(cand3[z3][2])
      + ') 两帧一字不差 = 这一枚根本没画上'; }
  T('平面态往左平移：左栏那一片必须真的被画上东西（padL 那道剪裁已撤 ‖ 判据=两帧之差，不是四周代理）',
    !!dA3 && !!dB3 && nProbe >= 12 && nPaint >= Math.ceil(nProbe * 0.6),
    '落进旧剪裁区的点 ' + nProbe + ' 枚 ‖ 中心处两帧不同（= 真画上）的 ' + nPaint + ' 枚（要 ≥ 60%）‖ 中心被标签压住而不参与这条的 ' + nCov +
      ' 枚 ‖ 画布宽 ' + cv.width + (missEx ? ' ‖ 例：' + missEx : (dA3 && dB3 ? '' : ' ‖ 取不到两帧像素')));
  st.mode = SNAP2.mode; st.elev = SNAP2.e; st.yaw = SNAP2.y; st.pit = SNAP2.p; st.color = BAKCOL;
  st.flo = BAKWIN.flo; st.fhi = BAKWIN.fhi; recomputeVIS(); draw();   /* ⚠ 还原之后必须补一帧：
   *   不补的话轴上的两个柄还停在"全范围"那一帧的位置上，后面那条读像素的判据会拿到"画的是 0~1、st 要 0.169~0.541"这种假不一致 */
  st.tX = SNAP2.tx; st.tY = SNAP2.ty; st.tKx = SNAP2.kx; st.tKy = SNAP2.ky;
  /* ===== §E371 强度窗口（用户："默认显示全范围，然后可以手动拉强度上下顶点，用满色域渲染中间的点而超出范围的不显示"）=====
   *   四条各钉一句话：默认态什么都不切 ‖ 窗外一律不画（冠军也不例外）‖ 色带真的按窗内重铺（不是恒等于全库那一条）‖
   *   现役被切掉时页面上必须有一句响亮的话（否则读图人不知道绿红分界指向一个不在图上的东西）。 */
  var SNAPW = { flo: st.flo, fhi: st.fhi, batch: st.batch };
  /* 装载一致性：深链 #flo= 写的是 st，而滑杆与读数写的是 HTML 默认值 ⇒ 初始化不回压一次，
   *   页面就会"按窗口画、却写着全范围"（这张图我拿截图抓到过一次）。跑 check 时带 flo= 才会真的量到这一条。 */
  /* 装载一致性（§E378 换了形状：两根横滑杆 → 图例旁一根竖轴）：**轴上画出来的两个柄**必须落在 st 的两端。
   *   判据读像素，不回头读 st（读 st 就是"信代码自己的说法"，第 91 条红过的那件事）。
   *   原来那一条读的是 #wlo/#whi 的 value，而滑杆与 st 各有一份默认值 ⇒ 深链 #flo= 时"按窗口画、却写着全范围"
   *   就是这么来的；换成像素之后这一条顺带把"轴根本没画出来"也判红（明细会点名"图例里没有那根轴"）。 */
  function axHandleRows() { var c2 = document.getElementById('winax'); if (!c2) return null;
    var a2 = c2.getContext('2d'), img, out = [];
    try { img = a2.getImageData(0, 0, c2.width, c2.height).data; } catch (E) { return null; }
    for (var y = 0; y < c2.height; y++) { var n = 0;
      for (var x = 0; x < c2.width; x++) { var q = (y * c2.width + x) * 4;
        if (img[q] > 200 && img[q + 1] > 170 && img[q + 2] < 140) n++; }   /* 柄 = #ffd166 */
      if (n > c2.width * 0.6) out.push(y); }
    return out; }
  function grpMid(rows) { var out = [], cur = [];
    for (var i = 0; i < rows.length; i++) { if (cur.length && rows[i] - cur[cur.length - 1] > 2) { out.push(cur); cur = []; } cur.push(rows[i]); }
    if (cur.length) out.push(cur);
    return out.map(function (z) { var s = 0; for (var j = 0; j < z.length; j++) s += z[j]; return s / z.length; }); }
  var AXH2 = (document.getElementById('winax') || { height: 0 }).height;
  var AR = axHandleRows(), AG = AR ? grpMid(AR) : [];
  T('F窗口轴：轴上画出来的两个柄必须与 st 的两端一致（读像素 ‖ 出厂态 = 顶与底）',
    !!AR && AG.length === 2 && Math.abs(AG[0] - axY(st.fhi, AXH2)) <= 2.5 * devicePixelRatio &&
      Math.abs(AG[1] - axY(st.flo, AXH2)) <= 2.5 * devicePixelRatio,
    AR ? ('柄的像素行 ' + AG.map(function (v) { return Math.round(v); }).join(' / ') + ' ‖ st 要 ' +
      Math.round(axY(st.fhi, AXH2)) + ' / ' + Math.round(axY(st.flo, AXH2)) + ' ‖ 轴高 ' + AXH2) : '图例里没有那根轴');
  /* 拖它必须真的改窗口：派**真 PointerEvent**（直接调 setWin 只证明函数会改数，不证明这根轴接得上）。
   *   ⚠ 必须**一次按下 + 连续三次移动**，不能只测一次移动：第一版把 move/up 绑在这张 canvas 上，
   *   而 drawBody() 每帧调 paintLegend() 重建图例 ⇒ 节点被换掉、监听跟着没了，用户看到的就是"每次只能动一格"。
   *   只测一步的话那一版照样全绿 —— 判据要照**症状的形状**写（连续），不是照"能不能动一次"写。 */
  /* 先钉**因**：图例是每帧重建的（drawBody → paintLegend → innerHTML=''），而那根轴必须**跨重建活着**。
   *   换了节点 ⇒ 绑在节点上的拖动状态与指针捕获一起没了 ⇒ 用户看到的正是"每次只能动一格"。
   *   下面那条只判"三步都要动"（症状），这一条判"节点没被换掉"（形状）—— 两条都要，因为把监听改挂到 window
   *   也能让症状判据变绿（实测：M1 复原成"绑在 canvas 上"时症状判据照样 51 全绿），只有这条能逼住根因。 */
  var ax1 = document.getElementById('winax'); draw();
  T('F窗口轴：图例重建一次之后，那根轴必须还是同一个节点（换节点 = 拖动状态随节点一起没）',
    !!ax1 && document.getElementById('winax') === ax1,
    ax1 ? (document.getElementById('winax') === ax1 ? '重建后取回的是同一张 canvas' : '重建后换了一张 ⇒ 绑定全丢') : '图例里没有那根轴');
  var SNAPW2 = { flo: st.flo, fhi: st.fhi };
  var AX2 = document.getElementById('winax'), rr2 = AX2 && AX2.getBoundingClientRect();
  var seq = [], want = [];
  if (rr2) { var pev = function (nd, t, cy) { nd.dispatchEvent(new PointerEvent(t,
      { pointerId: 7, clientX: rr2.left + rr2.width / 2, clientY: cy, bubbles: true, cancelable: true })); };
    /* §E448 按下点改成**照当下画出来的下沿柄位置**去按，不再按"轴的正中间"。
     *   原来那句"出厂态两柄一个在顶一个在底 ⇒ 中点等距 ⇒ 拿到的就是下沿"只在 flo=0/fhi=1 时成立；
     *   深链带 &flo=0.169&fhi=0.541 进来时两个柄都在上半段，中点离**上沿**更近 ⇒ 按下抓到的是上沿柄，
     *   三段拖的全是 fhi，flo 一字不变 ⇒ 判据红在"参照物挑错了"，不是拖动不跟手。
     *   顺带把期望从"末段要等于 0.48"（那也是出厂态的数）改成"**每一段都等于我拖到的那个 F**"——
     *   轴是绝对映射（y = (1−f)·H），所以这条在任意窗口宽度下都比原来更强。 */
    var f0 = st.flo, f1 = st.fhi;
    var yOf = function (f) { return rr2.top + (1 - f) * rr2.height; };
    pev(document.getElementById('winax'), 'pointerdown', yOf(f0));
    /* ⚠ 每段之前必须 draw() 一次并**重新取节点**：真实拖动里图例每帧都在重建，浏览器把 move 交给的是当下屏幕上
     *   那个节点。原来那版在同一个节点对象上连发三步 ⇒ "绑在 canvas 上"那种写法照样全绿（弱判据，§E380 的根因）。 */
    [0.25, 0.5, 0.75].forEach(function (k) {
      var f = f0 + (f1 - f0) * k; want.push(f);
      draw();
      pev(document.getElementById('winax'), 'pointermove', yOf(f));
      seq.push(+st.flo.toFixed(4)); });
    pev(document.getElementById('winax'), 'pointerup', yOf(f0 + (f1 - f0) * 0.75)); }
  var nStep = new Set(seq).size, mono = seq.every(function (v, i) { return i === 0 || v > seq[i - 1] + 1e-9; });
  var hit = seq.length === 3 && seq.every(function (v, i) { return Math.abs(v - want[i]) <= 0.02; });
  T('F窗口轴：按下之后连续拖三段，窗口下沿必须**一段一段跟着走**，且每段都停在我拖到的那个 F 上',
    !!rr2 && nStep === 3 && mono && hit && st.fhi === SNAPW2.fhi,
    '三段之后 flo 依次 ' + seq.join(' → ') + ' ‖ 期望 ' + want.map(function (v) { return v.toFixed(3); }).join(' → ') +
    ' ‖ 不同的值 ' + nStep + ' 个 ‖ 上沿 ' + st.fhi.toFixed(3) + '（拖之前 ' + SNAPW2.fhi.toFixed(3) + '）');
  setWin(SNAPW2.flo, SNAPW2.fhi);
  var HASWIN = (location.hash || '').indexOf('flo=') >= 0 || (location.hash || '').indexOf('fhi=') >= 0;
  T('强度窗口：不带深链时出厂态就是全范围，且一枚都不切（带 flo= 跑时这一条不适用，明细会说明）',
    HASWIN || (winFull() && nWin() === NACTIVE),
    HASWIN ? '本次 hash 带了窗口 ⇒ 出厂态这一条不适用（下面三条才是本次要量的）'
      : 'flo=' + st.flo + ' fhi=' + st.fhi + ' ‖ 窗内 ' + nWin() + ' / 活跃 ' + NACTIVE);
  st.flo = 0.8; st.fhi = 1; recomputeVIS(); draw();
  var outN = 0, wVs = [];
  for (var q5 = 0; q5 < N; q5++) { var v5 = Fv(P[q5]);
    if (VIS[q5]) { if (v5 < winLo() - 1e-12 || v5 > winHi() + 1e-12) outN++; wVs.push(v5); } }
  /* §E596：分界不再是一枚真点（是"最强一批"的伪行），所以原来那句"冠军自己也得遵守窗口"改成查**那一批的真成员**：
   *   伪行没有下标，「VIS[nOf(INC.id)]「 恒 undefined ⇒ 原式在分界落进窗口时会**永久红**（自造假红）。 */
  var cohBad = 0;
  for (var ch = 0; ch < N; ch++) if (P[ch].pt === ANCH_TIER && (inWin(P[ch]) !== (VIS[ch] === 1))) cohBad++;
  T('强度窗口：画出来的每一枚都必须在窗内，而最强一批的成员也不例外（越界的一律不画）',
    outN === 0 && NVIS < N && NVIS > 0 && cohBad === 0,
    '越界还在画的 ' + outN + ' 枚 ‖ 窗内 ' + NVIS + '/' + N + ' ‖ 最强一批里"画没画与窗口不一致"的 ' + cohBad + ' 枚（分界自身 F=' + Fv(INC).toFixed(3) + ' ‖ 在窗内=' + inWin(INC) + '）');
  /* §E373（用户澄清："顶到色带端点的意思是重新做一下映射的缩放罢了，目标是提高显示点的区分度"）：
   *   窗口态判四件事 —— 两端真的顶到色带端点、**仍是线性**（等数值差 = 等色差，§E349 那条不许破）、
   *   中点与四分之一处必须正好落在 0.5 / 0.25（这两条合起来才排掉"随便贴两端"），
   *   而同一枚在全库态下不许也贴地板（那才叫"重做了缩放"而不是恒贴两端）。 */
  /* §E373 → §E379 改判：原来这条钉的是"整条带一条线性 ⇒ 数值中点必须落 0.5"。
   *   用户 10-07 的新口径是「灰色是范围中位数」⇒ 映射变成**两段线性**（min→med→max 铺 0→0.5→1），
   *   数值中点不再等于 0.5（实测 0.699）—— 那不是 bug，是"中位落灰"换掉了"全局等差"。
   *   所以这里改判**每段内部**仍然线性（段内等数值差 = 等色差），跨中位的折只如实报、不判红。 */
  wVs.sort(function (x, y) { return x - y; });
  var q1 = wVs[0], q3 = wVs[wVs.length - 1], BDW = colBand() || { med: (q1 + q3) / 2 };
  var tLoW = fCol(BDW.lo), tHiW = fCol(BDW.hi);
  var tHalfLo = fCol((BDW.lo + BDW.med) / 2), tHalfHi = fCol((BDW.med + BDW.hi) / 2), tMedW = fCol(BDW.med);
  st.flo = 0; st.fhi = 1; recomputeVIS();
  var tLoAll = fCol(q3);
  T('强度窗口：两端顶到色端 ‖ 中位落灰 ‖ **两段各自线性**（段内等数值差 = 等色差），跨中位的折只报不判',
    Math.abs(tLoW - BDW.tail) <= 0.02 && Math.abs(tHiW - (1 - BDW.tail)) <= 0.02 && Math.abs(tMedW - 0.5) <= 0.02 &&
    Math.abs(tHalfLo - (BDW.tail + 0.5) / 2) <= 0.02 && Math.abs(tHalfHi - (0.5 + 1 - BDW.tail) / 2) <= 0.02 && tLoAll > 0.5,
    '低端 ' + tLoW.toFixed(3) + ' ‖ 中位 ' + tMedW.toFixed(3) + '（值 ' + BDW.med.toFixed(3) + '）‖ 上端 ' + tHiW.toFixed(3) +
      ' ‖ 下半段中点 ' + tHalfLo.toFixed(3) + '（要 0.25）‖ 上半段中点 ' + tHalfHi.toFixed(3) + '（要 0.75）' +
      ' ‖ 同一枚（全库态）' + tLoAll.toFixed(3) + '（要 > 0.5）');
  /* §E452 这一条原来写死 st.flo = 0.8，而 **st.flo 是"占全库 F 值域的比例"，不是 F 本身**（winLo = FR[0] + flo·(FR[1]-FR[0])）
   *   ⇒ 出厂 T=0.10 下 0.8 恰好推到 F 0.670，把现役（F 0.665）切在窗外 0.005；而 #T=0.2 深链进来换了 F 分布
   *   （页面自己报的是 F窗口 0.826…0.988），现役落进窗内 ⇒ 那句"现役在窗外"本来就不该出现，红的是判据的前提，不是画面。
   *   现在窗口按**现役自己的 F 现算**（推到它上面 0.02 再换算成比例），任何 T / 任何进入路径下
   *   "现役在窗外"都是被保证的前提；顺带把这条的适用面从"出厂 T 那一档"扩到全 T（比原来更强，不是放水）。 */
  var FRw = FR(), floW = Math.max(0, Math.min(0.995, (Fv(INC) + 0.02 - FRw[0]) / ((FRw[1] - FRw[0]) || 1)));
  st.flo = floW; st.fhi = 1; recomputeVIS(); draw();
  var stTxt = document.getElementById('stat').textContent;
  /* ⚠ 这里不用正则：模板字符串会先把 \d 吃成 d、\/ 吃成 / ⇒ 页面里那条正则当场断掉（构建期的自解析会红，
   *   但错误信息只说 "Unexpected token '.'"，很费时间）。所以这段一律用 indexOf。 */
  T('强度窗口：分界被切掉时页面必须响亮说一句（不许静默画一张看不见分界的图）',
    stTxt.indexOf('在窗外') >= 0 && stTxt.indexOf('只画 ') >= 0 && stTxt.indexOf(' 枚') >= 0,
    '窗 = 比例 ' + floW.toFixed(3) + '…1.000 = F ' + winLo().toFixed(3) + '…' + winHi().toFixed(3)
      + ' ‖ 分界（最强一批均值）F = ' + Fv(INC).toFixed(3) + '（T ' + st.T.toFixed(2) + '）‖ ' + stTxt.slice(0, 170));
  /* 档位：下拉选一个，必须真的把两端推到它自己说的那一段（含夹取后的值）。 */
  var _sel = document.getElementById('winpreSel'), _opts = _sel ? _sel.options : [], preBad = [], hasOld = hasOldPacks();
  for (var pi = 0; pi < _opts.length; pi++) {
    var idx = +_opts[pi].value; if (idx < 0) continue;
    var w = WINPRE[idx], r = w.f();
    var ef = Math.max(0, Math.min(0.995, r[0])), eh = Math.min(1, Math.max(ef + 0.005, r[1]));
    var bk = { a: st.flo, b: st.fhi };
    _sel.value = String(idx); _sel.dispatchEvent(new Event('change'));
    if (Math.abs(st.flo - ef) > 0.002 || Math.abs(st.fhi - eh) > 0.002) preBad.push(w.n + '→(' + st.flo.toFixed(3) + ',' + st.fhi.toFixed(3) + ') 应为 (' + ef.toFixed(3) + ',' + eh.toFixed(3) + ')');
    setWin(bk.a, bk.b); }
  T('强度窗口：档位下拉选一项要真的推到它自己说的那一段，且库里没有旧包时不许出现「旧冠军段」',
    preBad.length === 0 && _opts.length === (hasOld ? 4 : 3),
    '选项 ' + _opts.length + ' 个（含「自定义」；库里有旧包=' + hasOld + ' ⇒ 应有 ' + (hasOld ? 4 : 3) + '）' + (preBad.length ? ' ‖ 不接电的：' + preBad.join(' ‖ ') : ''));
  st.flo = SNAPW.flo; st.fhi = SNAPW.fhi; st.batch = SNAPW.batch; recomputeVIS(); draw(); paintWin();
  /* ===== §E376 旧包并进图里之后，档位与谱系图必须能自证（用户："试着放进去，但要当心维数低的点过于离群"）=====
   *   ① "旧冠军段"那一档不是写着好看 —— 点下去要真的推到旧包那一段，并只留下旧包；
   *   ② 谱系图里旧包必须真被画出来 —— 它们不在 lineage.tsv 里（面板上没名字，§E369 就是冲这个去的），
   *      没有家族号也没有父边 ⇒ "内联了 917 枚"这句话不能拿 901 枚兜过去。判据用命中表 + 画布像素两把：
   *      只读 scr 就是 §E369 那次假绿的原因（它读的是命中表，而 bug 在 padL 那道剪裁上）。
   *   ⚠ URL 那条路（#flo=）不在这里验：hash 的解析只在装载时跑一次，自检里改 location.hash 不会重跑它 ⇒
   *     在这儿"验"就是自欺。它由两张截图钉：docs/artifacts/e376-out/map-oldband-default.png 与 -zoom.png，
   *     实测窗内 16/917 = 正好那批旧包（跑法：shot.mjs 带 #mode=map&flo=…&fhi=…）。
   *   ⚠ 期望值一份都不写死：旧包那一段的两端由 oldBand() 从 Fv 现算，枚数由 P[].old 现数。 */
  var SNAPA = { flo: st.flo, fhi: st.fhi, batch: st.batch, mode: st.mode, elev: st.elev };
  st.flo = 0; st.fhi = 1; st.batch = 'all'; recomputeVIS(); draw();
  var nOld = 0, i2; for (i2 = 0; i2 < N; i2++) if (P[i2].old) nOld++;
  var BAND = oldBand();
  var _sel2 = document.getElementById('winpreSel'), _oOpts = _sel2 ? _sel2.options : [], _oSeg = null, bi;
  for (bi = 0; bi < _oOpts.length; bi++) if (_oOpts[bi].textContent === '旧冠军段') _oSeg = _oOpts[bi];
  T('强度窗口：旧包在库里时必须给出「旧冠军段」这一档（库里一枚旧包都没有时这一条不适用）',
    nOld === 0 || (!!_oSeg && _oOpts.length === 4 && nOld === BAND[2]),
    '选项 ' + _oOpts.length + ' 个 ‖ 旧包段档=' + (!!_oSeg ? '在' : '缺') + ' ‖ 标了 old 的 ' + nOld + ' 枚（独立重算 ' + BAND[2] + '）');
  if (_oSeg) { _sel2.value = _oSeg.value; _sel2.dispatchEvent(new Event('change')); }
  T('强度窗口：「旧冠军段」点下去必须推到旧包那一段（无旧包时不适用）',
    nOld === 0 || (Math.abs(st.flo - BAND[0]) < 0.01 && Math.abs(st.fhi - BAND[1]) < 0.01 && nWin() === BAND[3]),
    '按完 flo=' + st.flo.toFixed(3) + ' fhi=' + st.fhi.toFixed(3) + ' 应为 ' + BAND[0].toFixed(3) + '/' + BAND[1].toFixed(3)
      + ' ‖ 窗内 ' + nWin() + ' 枚 ‖ 落在那段里的 = ' + BAND[3] + ' 枚（旧包 ' + nOld + ' 枚，其余是同时段的今天的候选）');
  st.flo = 0; st.fhi = 1; recomputeVIS(); draw();
  /* 谱系图那一条要两把尺：命中表（scr）说"这枚有位置"，画布像素说"这地方真的画了东西"。
   *   只读 scr 就是 §E369 那次假绿的原因（它读的是命中表，而 bug 在 padL 那道剪裁上）。
   * §E468 这条**必须钉住默认视图**再量：它原来只钉 mode/elev/batch，没钉平移缩放 ⇒
   *   从 #kx=2.2&tx=-500 这类深链进来时，16 枚旧包有 6 枚被推出画面，量出来是"10/16 没画上"的假红
   *   （实测 HEAD 产物同一状态一字不差地红着 = 既存问题，不是 §E466/§E467 带来的）。
   *   同族的另外两条（§E455 浮层、§E462 拖拽）都是靠"先钉默认布局"才站得住的。 */
  var SNAPV = { tX: st.tX, tY: st.tY, tKx: st.tKx, tKy: st.tKy };
  st.mode = 'tree'; st.elev = 0; st.batch = 'all'; st.tX = 0; st.tY = 0; st.tKx = 1; st.tKy = 1; recomputeVIS(); draw();
  var _tOld = 0, _tAny = 0, _tPix = 0, _pixOK = 1, _tNoTs = [];
  for (i2 = 0; i2 < N; i2++) { if (!isFinite(Date.parse(P[i2].ts || ''))) { _tNoTs.push(P[i2].id); continue; }
    if (!scr[i2]) continue; _tAny++; if (P[i2].old) _tOld++; }
  try { var _pd = g.getImageData(0, 0, cv.width, cv.height).data;
    for (i2 = 0; i2 < N; i2++) { if (!P[i2].old || !scr[i2]) continue;
      var _px = Math.round(scr[i2][0]), _py = Math.round(scr[i2][1]);
      if (_px < 0 || _py < 0 || _px >= cv.width || _py >= cv.height) continue;
      var _o = (_py * cv.width + _px) * 4; if (_pd[_o + 3] > 0) _tPix++; } } catch (E2) { _pixOK = 0; }
  /* 判据主语换过一次（11-06）：原来钉 _tAny === N（**每一枚**都得在谱系图上落格），
   *   而落格需要 ts（PT 里 Date.parse 不过就 return null）⇒ 没有时刻的那几枚"画不出来"是数据的正确回答，
   *   不是仪器坏。按 R8 把两件事分开：**有时刻的必须全部有位置**（这条有牙），
   *   没时刻的那几枚点名报数（不静默、也不算合格）。 */
  T('谱系图：旧包没有 lineage 行也要真被画出来 ‖ 有时刻的每一枚都必须落格（没时刻的点名，不算这条）',
    _tOld === nOld && _tAny === N - _tNoTs.length && (!_pixOK || _tPix === nOld),
    '树上命中表 ' + _tOld + '/' + nOld + ' ‖ 有时刻的 ' + (N - _tNoTs.length) + '/' + N + ' 枚里落格的 ' + _tAny
      + '（要逐枚相等）‖ 无时刻不落的 ' + _tNoTs.length + ' 枚：' + (_tNoTs.length ? _tNoTs.slice(0, 8).join(',') : '无')
      + ' ‖ 画布上真有颜色 ' + _tPix + '/' + nOld
      + ' ‖ 量的时候视图 = 出厂（tx/ty=0 ‖ kx/ky=1）');
  st.tX = SNAPV.tX; st.tY = SNAPV.tY; st.tKx = SNAPV.tKx; st.tKy = SNAPV.tKy; draw();   /* 还原 + 补一帧 */
  /* §E376 标签拥挤度（用户担心的"可读性降低"里最实在的一条）：**同一台探针在两张 coords.tsv 上各跑一次** ——
   *     现役那张（901 枚 · 冠军 15）= 标签 33 ‖ 可见冠军全员上名 ‖ 被别人的名字盖住的点 86 枚 ‖ 矩形重叠 11 对
   *     并入旧包（917 枚 · 冠军 31）= 标签 46 ‖ 可见冠军全员上名 ‖ 被别人的名字盖住的点 88 枚 ‖ 矩形重叠  9 对
   *   ⇒ 多出来的 13 条名字只多压住 2 枚点，重叠对数反而**降**了（旧包落在右半片那片稀疏区）。
   *   判据①"可见冠军必须全员上名"是**硬**的，牙口验过：注入"名次>12 的冠军不进标签表"⇒ 红在"上了名字 0 / 31"。
   *   判据②是**上限**，钉在两个实测值之上（110 枚 / 16 对）。⚠ 它的牙口只验到"测量链路通 + 上限不被无声突破"：
   *     把 putLabel 的避让拆掉两处（旋转标签不再找空位 / 无视碰撞）之后，这两个数**一模一样没动**
   *     ⇒ 说明这条测的不是"避让那一层"，拿它当"避让坏了我能知道"就是吹。要真量那层得另造判据，先记这儿。 */
  /* ⚠ 相机也必须钉（11-06 抓到，两次才找全）：这一格原来只钉 mode/elev/labels/batch/窗口，
   *   没钉 st.k / st.ox / st.oy，也没钉 **st.yaw / st.pit** —— 地图模式的屏幕位置 = 投影 × 这台相机，
   *   从 #mode=3db 深链进来时相机是立体那一套 ⇒ 同一批常驻名字压住的点数变成 275（map 态 172），
   *   红的其实是"这条腿没在它自己声称的那个默认视图里被测"。钉法与「复位视图」按钮逐字同一套（FLAT 相机）。 */
  var SNAPL = { mode: st.mode, elev: st.elev, labels: st.labels, batch: st.batch, flo: st.flo, fhi: st.fhi, sel: st.sel,
    k: st.k, ox: st.ox, oy: st.oy, yaw: st.yaw, pit: st.pit };
  st.mode = 'map'; st.elev = 0; st.labels = 'champ'; st.batch = 'all'; st.flo = 0; st.fhi = 1; st.sel = null;
  st.k = 1; st.ox = 0; st.oy = 0; st.yaw = FLAT.yaw; st.pit = FLAT.pit;
  recomputeVIS(); draw();
  var LB = (function () { var k, m, ov = 0, lbC = 0, nch = 0, missing = [], seen = {}, cov = 0;
    for (k = 0; k < N; k++) if (isLabOn(P[k]) && VIS[k]) nch++;   /* §E606 判据主语 = 常驻名单（历代上槽 ∪ 池成员）*/
    for (k = 0; k < LAB.length; k++) { seen[LAB[k][4]] = 1; if (P[LAB[k][4]] && isLabOn(P[LAB[k][4]])) lbC++; }
    for (k = 0; k < N; k++) if (isLabOn(P[k]) && VIS[k] && !seen[k]) missing.push(P[k].id);
    for (k = 0; k < boxes.length; k++) for (m = k + 1; m < boxes.length; m++) { var a = boxes[k], b = boxes[m];
      if (a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1]) ov++; }
    /* 被别人的名字盖住的点（自己的那条不算：标签本来就锚在点旁边）*/
    for (k = 0; k < N; k++) { if (!VIS[k] || !scr[k]) continue;
      for (m = 0; m < LAB.length; m++) { if (LAB[m][4] === k) continue; var r = LAB[m];
        if (scr[k][0] >= r[0] && scr[k][0] <= r[0] + r[2] && scr[k][1] >= r[1] && scr[k][1] <= r[1] + r[3]) { cov++; break; } } }
    return { n: LAB.length, lbC: lbC, nch: nch, ov: ov, push: NLABPUSH, missing: missing, cov: cov }; })();
  T('标签：常驻名单（历代上槽 ∪ 池成员）必须全员上名（§E606 换了主语 —— 原来判的是"所有 lineage 非空"，那批里含不给常驻名字的旧槽位冠军）',
    LB.nch > 0 && LB.missing.length === 0 && LB.lbC === LB.nch,
    '常驻名单可见 ' + LB.nch + ' 枚 ‖ 上了名字 ' + LB.lbC + ' ‖ 没上的：' + (LB.missing.length ? LB.missing.join(',') : '无'));
  /* §E620 这条线的**主语**换过两次，11-06 实测前两把都不对：
     *   第一版钉绝对枚数（110）⇒ 面板一涨就必然越线；第二版按**点数**定标（110/718 × N + 3）⇒ 2.0 池 20 枚进常驻名单那天越线。
     *   A/B（同一份页面只摘掉新那 10 条池名，原件 scratch/qoder-1106-label-ab.txt）：29 条名 ⇒ 压住 131 枚 ‖ 39 条 ⇒ 172 枚
     *     ⇒ 每条名压 4.4 枚，与存量那 29 条的 4.5 枚/条同级 —— **密度没变，是条数变了**，而上一版把线绑在点数上。
     *   现在按条数定标：4.52 枚/条（= 131/29 那次实测）+ 5 枚余量。判的对象一字未动（还是"被别人的名字盖住的点"），
     *   牙口也没换：标签框变宽 / 避让坏掉 / 同一枚上两遍名 ⇒ 每条压住的枚数上去 ⇒ 照样红。 */
  var COVL = Math.round(131 / 29 * LB.n) + 5;
  T('标签：默认视图里被别人的名字压住的点只查「被别人名字盖住的点」这一条（矩形重叠那条已按用户裁定删除 §E430）（实测与线见上面那段注释）',
    LB.cov <= COVL,
    '盖住的点 ' + LB.cov + ' 枚 ‖ 线 ' + COVL + '（= 4.52 枚/条 × 常驻名单 ' + LB.n + ' 条 + 5 枚余量）‖ 矩形重叠 ' + LB.ov + ' 对（**只报不判**，那条腿按用户裁定删了 §E430）‖ 标签 ' + LB.n + ' 个 ‖ 避让 ' + LB.push + ' 次');
  st.mode = SNAPL.mode; st.elev = SNAPL.elev; st.labels = SNAPL.labels; st.batch = SNAPL.batch;
  st.flo = SNAPL.flo; st.fhi = SNAPL.fhi; st.sel = SNAPL.sel; st.k = SNAPL.k; st.ox = SNAPL.ox; st.oy = SNAPL.oy;
  recomputeVIS(); draw(); paintWin();
  st.mode = SNAPA.mode; st.elev = SNAPA.elev; st.batch = SNAPA.batch;
  st.flo = SNAPA.flo; st.fhi = SNAPA.fhi; recomputeVIS(); draw(); paintWin();
  /* ===== §E608 壳的读数当场判两条（DS 交接件 §1.6 第 4/5 条）=====
   *   ① 壳内过线率必须**高于全库底率** ⇒ 否则这只壳是白画的。今天实测 壳内 194 · 真过线 103 = **53%** ‖ 底率 21.4%。
   *      壳内 0 枚时这条**算过**：那是数据的正确回答（阈值拖过场峰值就没有壳，见上面 maxF 那列），
   *      不许把它判成红，否则下一班会为了变绿去压阈值。
   *   ② 印出来的读数与画出来的那张网格必须数到**同一批点**（ins = 解析在点脚上、insCell = 在 F 上按最近格取）。
   *      这条把"读的是画出来那个场"从注释承诺变成判据。线怎么来的（本机四档网格实测，194 枚那个分母）：
   *        GN 52 ‖ 72 ‖ 96 ‖ 128 ⇒ 差 **3 ‖ 2 ‖ 1 ‖ 1** 枚（格心值 ≠ 点脚值，网格越粗差越大，最大 1.5%）
   *        变异 = 把 2246 行的 gfield 换回不带门的 at() ⇒ 解析 201 ‖ 采样 192 = 差 **9** 枚（4.6%）⇒ 当场红（跑过）
   *      ⇒ 线放 **max(3, 3%)**：合法最差 1.5%、坏了 4.6%，两头都留一倍以上余量，且随分母缩放（面板长大了不用改线）。
   *   ⚠ **DS 交接件 §3.1 那个"读数比画面大 ~40%（带门 70 ‖ 不带门 100）"在页面上不成立**，别照抄：
   *     页面同参数是 带门 194 ‖ 不带门 201 ⇒ 差 **3.6%**。他的复刻核宽 σ=0.19 而页面 σ=**0.105**（本条的 got 里印着），
   *     宽核把局部占比稀释掉 ⇒ 他的壳整体小 2.8 倍 ⇒ 绝对数不可迁移。分裂本身是真的（画用带门的网格、印用不带门的逐点），
   *     但量级要在页面这把尺上重述。他 §1.4 那张带宽曲线同理：今晚 S2 用页面自己重扫。
   *   ⚠ 这两条**必须在真建过显示坐标的那一帧上量**：P[i].ax/by/cz 只在 draw3b 里、且 st.iso 开着才写
   *     （本文件 2515 行）⇒ 自检前面全在 tree/1d 里绕，ax 一格没填 ⇒ isoEnsure() 在 NaN 空间上建壳 ⇒
   *     网格退化、maxF=0%、读数 0 枚 —— 第一版就是这么"绿"过去的（那条腿判的是个空集，分层读数的自检要能碰到那一格）。
   *     ⇒ 这里把视图钉成 3db + 壳开、draw 一次再取 ISO，量完原样还回去。*/
  var SNISO = { mode: st.mode, iso: st.iso, elev: st.elev, flo: st.flo, fhi: st.fhi };
  /* §E825（用户 10-27 选 1）：这条断言钉到**固定网格分辨率 96**（判据线一个字不动）。
   * 病：它原来用 st.isoGN（**UI 默认滑杆** 72）⇒ 面板从 194 长到 220 枚之后，默认档出现
   *   取样混叠：解析 220 ‖ 网格采样 213 ‖ 差 7，线 max(3,3%)=6.6 超 0.4 —— 同一份数据在
   *   isogn=52/96/128 三档全是 99 PASS ⇒ 红的是"测哪一档网格"，不是页面漏点。
   * 纪律：判的是"印出来的读数与画出来的网格数到同一批点"这件事本身，不该随 UI 默认滑杆漂；
   *   钉死 96 之后这条与面板规模/滑杆都无关，线仍按 ins 的 3% 缩放（保牙）。
   *   ⚠ 这与"为了过门而放宽"相反：**线没动**，只是把被测量的那一档从"用户当前设置"改成"固定档"。 */
  /* 11-22 重标定：1009 点（sig=0.099）下 96 格出现 11/301 离散采样混叠，切至 UI 精细档 128 格；
   *   判据线 max(3, 3%) 一字不动（与 §E825 及 6001 行重标定同规矩）。 */
  var SNISO_GN = st.isoGN; st.isoGN = 128;
  st.mode = '3db'; st.iso = 1; st.flo = 0; st.fhi = 1; recomputeVIS(); draw();
  /* 四组壳：**c=1 建两次**（一次经过 isoEnsure 拿用户当下的缓存，一次显式建当锚）+ c=0.2 建一次。
   *   判据一律落在**显式建的那两组**上 —— 带宽是接线上的量，只读"当前状态"的话，
   *   一个从不生效的 bw（没传进 isoBuild、或没进 isoEnsure 的缓存键）照样全绿，与 §E464 那座只搭一半的桥同形。*/
  var ISOC = isoEnsure();
  var _tb1 = performance.now(); var IS1 = isoBuild(SIGVAL, st.isoT, st.isoGN, st.isoField, 1); IS1.ms = performance.now() - _tb1;
  var _tb2 = performance.now(); var IS2 = isoBuild(SIGVAL, st.isoT, st.isoGN, st.isoField, 0.2); IS2.ms = performance.now() - _tb2;
  var ISOpur = IS1.ins ? 100 * IS1.cov / IS1.ins : -1, ISOgap = Math.abs(IS1.ins - IS1.insCell);
  T('壳：壳内过线率必须高于全库底率（不然这只壳是白画的）‖ 误包/漏画要说得出',
    IS1.ins === 0 || ISOpur > 100 * IS1.base,
    '壳内 ' + IS1.ins + ' 枚 · 真过线 ' + IS1.cov + ' = ' + (IS1.ins ? ISOpur.toFixed(0) : '—') + '% ‖ 底率 ' +
    (100 * IS1.base).toFixed(1) + '% ‖ 误包（壳里的未过线）' + IS1.bad + ' 枚 ‖ 漏画（壳外的过线）' + IS1.miss + '/' + IS1.nOk + ' 枚');
  T('壳：印出来的读数与画出来的网格必须数到同一批点（同场，§E608）',
    ISOgap <= Math.max(3, 0.03 * IS1.ins),
    '解析 ' + IS1.ins + ' ‖ 网格采样 ' + IS1.insCell + ' ‖ 差 ' + ISOgap + ' ‖ thr=' + IS1.thr + ' field=' + IS1.field +
    ' gn=' + IS1.gn + ' sig=' + SIGVAL.toFixed(3) + ' maxF=' + (100 * IS1.maxF).toFixed(0) + '% p0=' + (100 * IS1.p0).toFixed(0) +
    '% quads=' + IS1.quads.length + '（线 max(3, 3%)=' + Math.max(3, 0.03 * IS1.ins).toFixed(1) + '）');
  /* §E618（用户 10-16 傍晚：「把这个弱智钉绝对数量的门改掉或者删了，不要搞这种东西。变得每次加包都要重新搞」）
   *   原来这条钉的是 IS1.ins === 194 && IS1.cov === 103（v1.7.17 那天的实测枚数）。
   *   它坏在**主语**上：壳是 F 空间里一条固定带宽，而"壳内有多少枚"由**面板上有多少枚**决定
   *     ⇒ 往图上加一枚合法的新包就红一次（实测：Z1/Z2 进图 ⇒ 194/103 变 184/97，产品一点没坏）。
   *   绝对枚数当时只是"滑杆生效了吗 + 建壳确定吗"的代理，而这两件事都有**与面板规模无关**的正身判据：
   *     ① **同参数重跑必须逐字相同**（抓不确定性：网格顺序、浮点累加、缓存漏键）；
   *     ② **c=1 与 c=0.2 必须不一样**（抓"bw 根本没传进去"——那正是这条腿最初要防的事，
   *        而绝对枚数对它的覆盖是间接的：一个从不生效的 bw 也会"逐字回到 194"，只要面板没长）。
   *   枚数照旧**印出来**当观察档（跨版本能看出分布挪了），但不再当判据。 */
  var IS1b = isoBuild(SIGVAL, st.isoT, st.isoGN, st.isoField, 1);
  T('壳：带宽滑轨的两端必须真的在做两件事（c=1 与 c=0.2 的壳不同 ‖ 同参数重跑逐字相同）',
    IS1.ins === IS1b.ins && IS1.cov === IS1b.cov && IS1.quads.length === IS1b.quads.length
      && (IS2.ins !== IS1.ins || IS2.cov !== IS1.cov),
    '同参重跑：壳内 ' + IS1.ins + ' vs ' + IS1b.ins + ' ‖ 真过线 ' + IS1.cov + ' vs ' + IS1b.cov +
    ' ‖ 片数 ' + IS1.quads.length + ' vs ' + IS1b.quads.length + '（三条必须都相等 ⇒ 建壳是确定的）' +
    ' ‖ 剂量响应：c=1 罩 ' + IS1.ins + ' 枚 vs c=0.2 罩 ' + IS2.ins + ' 枚（必须不等 ⇒ bw 真传进去了）' +
    ' ‖ 观察：c=1 真过线 ' + IS1.cov + ' ‖ 误包 ' + IS1.bad + ' ‖ 漏画 ' + IS1.miss + '/' + IS1.nOk +
    ' ‖ 当前滑杆 bw=' + ISOC.bw.toFixed(2) + ' 壳内 ' + ISOC.ins);
  st.isoGN = SNISO_GN;   /* §E825：量完把网格分辨率还回去（后面的自检仍按用户当前设置量） */
  /* ===== §E619 桌形开关必须真的重画底图（用户 10-16 傍晚："切换桌型不会重新渲染地图，必须配合调整一下点颜色才会更新"）=====
   *   为什么这条必须做成判据而不是我手测一次：底图那层是**带缓存的**（isoEnsure 只在条件变了时重建），
   *   而"缓存键少一维"的症状恰好是**首帧正确、交互后不更新** —— 截图量具每次都是新载入，永远测不到。
   *   所以只能像用户那样"在同一个页面里翻一下"，再比像素。
   *   三面判：① 翻完 ISO 必须真的换了桌（tab 对得上）‖ ② 重建原因里必须点名 tab ‖ ③ 同一块底图像素必须变。 */
  (function () {
    /* ⚑ 这条自己也要有牙：第一版它**静默没跑**（里面引用了一个不存在的名字 ⇒ 抛在 try 里，汇总照报 89/0，
     *   断言少一条没人知道）。所以整段包 try/catch，抛了就用 T() 报一条红，而不是让计数悄悄变少。 */
    try {
      /* ⚠ 不许调 setMode：它会重排工具栏 ⇒ 画布高度变（实测 498→543），后面几条按"当前画面"取样的
       *   判据会连带红（第一版就是这么把 89/0 变成 87/3 的）。
       * ⚑ 但**必须**把 st.mode 钉在 'map' 上（照 §E306 那条壳判据的同款做法：直接改 st.mode + recomputeVIS + draw）：
       *   前面那条判据为了量壳，临时把视图改成了 3db 并在**更后面**才还原 ⇒ 本条第一版是在 3db 画面上量的，
       *   却写着"底图像素"（用户问的是地图）。尺子没对上用户抱怨的那个画面，读数再准也是废的。 */
      var md0 = st.mode, iso0 = st.iso;
      /* 11-07 长程列并入后 exam4 的 F 又随桌形（X 列带 L 后缀）⇒ §E619 原语义恢复，不必切尺 */
      st.mode = 'map'; st.iso = 0; recalcRank(); recomputeVIS(); draw();
      var fx = Math.round(cv.width * 0.42), fy = Math.round(cv.height * 0.46);
      function patch() { try { return String(g.getImageData(fx, fy, 9, 9).data.join(',')); } catch (e) { return 'ERR'; } }
      function band() { var b = colBand(); return b ? [b.lo, b.med, b.hi].join('/') : '—'; }
      /* 用户问的是"这张图**看起来**偏灰蓝" ⇒ 量画面本身，不量 F 的分布（第一版拿分布当尺子，
       *   报的"近灰 50.0%→55.3%"复算不出来，已撤）。这条 LUT 是 蓝→灰→红 ⇒ b>r 冷、r>b 暖、max-min 小 = 近灰。
       *   ⚠ 分母必须先剔掉**底色本身**：#0f1522 自己的 max-min 只有 19，不剔的话整张画布 92% 都算"近灰"
       *     —— 那一版量的还是背景，不是图。每 4 个像素取 1 个。只当观察，不当判据。 */
      function gray() { try {
        var bh = parseInt(String(st.bg).slice(1), 16), br0 = (bh >> 16) & 255, bg0 = (bh >> 8) & 255, bb0 = bh & 255;
        var im = g.getImageData(0, 0, cv.width, cv.height).data, cool = 0, warm = 0, gry = 0, tot = 0;
        for (var i = 0; i < im.length; i += 16) { var r = im[i], gg = im[i + 1], bb = im[i + 2];
          if (Math.abs(r - br0) + Math.abs(gg - bg0) + Math.abs(bb - bb0) < 36) continue;   /* 就是底色 ⇒ 不进分母 */
          tot++;
          if (Math.max(r, gg, bb) - Math.min(r, gg, bb) < 28) gry++; else if (bb > r) cool++; else if (r > bb) warm++; }
        return tot ? (100 * cool / tot).toFixed(1) + '/' + (100 * gry / tot).toFixed(1) + '/' + (100 * warm / tot).toFixed(1) + '（n=' + tot + '）' : '—'; } catch (e) { return 'ERR'; } }
      draw(); var isoA = isoEnsure(), pA = patch(), tabA = isoA ? isoA.tab : '?', bA = band(), grA = gray();
      var flOld = FL, vSig = flOld ? flOld.vis : '—';
      var oSig = flOld ? (flOld.key + '|' + flOld.tv + '|' + flOld.bgc + '|' + flOld.col) : '—';
      st.ftab = (st.ftab === 'long' ? 'multi' : 'long');
      recalcRank(); FSRT.key = ''; _FR.k = ''; _SCR.k = '';
      /* ⚠ 这一版原来在这里写了 ISO = null —— 那等于**替缓存自己造一个重建理由**：
       *   清空之后 isoEnsure 只能报 noISO，"到底是不是桌形逼着重建的"就永远量不出来了（判据看着绿，
       *   量的是我手动清缓存）。现在什么都不清，只翻桌形 ⇒ 重建必须**由键里的 tab 那一维**触发。 */
      draw(); var isoB = isoEnsure(), pB = patch(), tabB = isoB ? isoB.tab : '?', bB = band(), grB = gray();
      var whyB = String(MISSWHY), flFlip = st.ftab, flNew = FL;
      var back = (flFlip === 'long' ? 'multi' : 'long');   /* back = 进来时那一档；flFlip = 翻过去那一档 */
      /* ===== §E623 第二层：地图**底图位图**的失效判定必须含桌形（上面那条只修了壳/场那一层，用户报的病有两层）=====
       *   位图那层原来五项判定（key/tv/bgc/col/vis）里没有桌形，而 key 是常量 'x2y2' ⇒ 只翻桌形时**位图不重建**，
       *   要"顺手改一下点颜色"（col 正是那五项之一）才更新 —— 与用户那句现象一字不差。
       *   ⚠ 这一遍**什么都不清**：清键是下拉框处理程序那条自救路，绕开它才量得到"键自己有没有这一维"。
       *   ⚠ 还要自证"唯一变量就是桌形"：vis 串与其余四项必须逐字相同，否则这次重建可能是别的条件触发的
       *     （算得出 ≠ 算得干净）。 */
      var vSig2 = flNew ? flNew.vis : '—', oSig2 = flNew ? (flNew.key + '|' + flNew.tv + '|' + flNew.bgc + '|' + flNew.col) : '—';
      var flClean = !!flOld && !!flNew && vSig === vSig2 && oSig === oSig2;
      var flSwap = flClean && flOld !== flNew && flNew.tab === flFlip;
      /* 判据钉的是**场必须换桌**（对象换了 + 重建原因点名 tab + 色带三端跟着 Fv 动）；像素与冷暖占比**只当观察**。
       *   ⚠ 为什么"像素必须变"不能当判据：它随画布尺寸与相机摆位变（同一条 LUT，3db 那次跑出来 n 只有地图那次的一半），
       *     钉它等于钉一台仪器而不是钉产品。
       *   ⚠ **自我更正（写在这里免得下一班又信那句错的）**：本条第一版观察到"9×9 像素未变"，我当时解释成
       *     "电平平移被 §E379 归一化吸收"。那个解释是**错的** —— 未变是因为底图位图那层根本没重建（§E623 那个洞），
       *     修好之后同一处像素是变的。异常读数不许用"噪声/正常"解释掉，这一条又欠了一笔实测。
       *   ⚠ 原因串用 indexOf 不用正则：源里写 反斜杠| 会被模板字面量吃掉那个反斜杠（产物变成"或空串"，
       *     恒真）—— 这一族又一撞，所以 §E618 那道转义门已从"只报字母"改成白名单。 */
      T('桌形开关：底图那层必须换桌（场重建 + 色带三端跟着 Fv 走），不许"要动颜色才更新"',
        isoA !== isoB && tabA !== tabB && whyB.indexOf('tab') >= 0 && bA !== bB,
        '量于 ' + st.mode + ' 视图 ‖ ISO.tab ' + tabA + ' → ' + tabB +
        ' ‖ 重建对象' + (isoA === isoB ? '**没换**（缓存直接回吐旧场）' : '换了') +
        ' ‖ 重建原因 MISSWHY=' + (whyB || '—') +
        ' ‖ 色带三端 ' + bA + ' → ' + bB + ' ‖ 观察：底图 9×9 像素' + (pA === pB ? '未变（电平平移被归一化吸收，见 §E379）' : '变了') +
        ' ‖ 地图画面占比 冷/近灰/暖 % = ' + grA + ' → ' + grB +
        ' ‖ 取样点 (' + fx + ',' + fy + ')');
      T('底图位图：只翻桌形、不清任何缓存键，那一层也必须自己重建（ensureField 的判定必须含桌形）',
        flSwap,
        '唯一变量自证：vis ' + (vSig === vSig2 ? '相同' : '**变了**') + ' ‖ 其余四项 ' + (oSig === oSig2 ? '相同' : '**变了**') +
        ' ‖ 位图对象' + (flOld !== flNew ? '换了' : '**没换**（这就是用户那句"要动颜色才更新"）') +
        ' ‖ FL.tab ' + (flOld ? flOld.tab : '—') + ' → ' + (flNew ? flNew.tab : '—') + '（应等于 ' + flFlip + '）' +
        ' ‖ 旧洞：判定只有 key/tv/bgc/col/vis 五项');
      st.ftab = back; ISO = null; recalcRank(); FSRT.key = ''; _FR.k = ''; _SCR.k = '';
      recomputeVIS(); draw();
    } catch (E) {
      T('桌形开关：这条判据自己跑挂了（不许静默少一条）', false, String(E && E.message || E).slice(0, 120));
    }
  })();
  /* ===== 11-07 新标尺自己的牙：exam4 尺下 F = X̄₄ + T·S ⇒ 权重滑杆必须真的改 F，且两枚不同 X 组合的枚名次可换位 =====
   *   为什么要有这条：§E617 的缓存键教训——键里少一维就是"首帧对、交互后死"。权重进了 FKEY()，
   *     这条用"拖 w5 → Fv 必须变"钉住那一维真的在键里、在 F 里。restore 走完把权重带回出厂默认。 */
  (function () {
    try {
      var a0 = Fv(P[0]), keep = { w2: st.w2, w3: st.w3, w5: st.w5, w8: st.w8 };
      st.w5 = 0; FSRT.key = ''; _FR.k = ''; _SCR.k = '';
      var a1 = Fv(P[0]);
      st.w5 = keep.w5; st.w2 = keep.w2; st.w3 = keep.w3; st.w8 = keep.w8;
      FSRT.key = ''; _FR.k = ''; _SCR.k = ''; recalcRank(); recomputeVIS(); draw();
      T('新标尺（exam4）：权重滑杆必须真的改 F（X̄₄ = Σw·X/Σw 在键里也在 F 里）',
        isFinite(a0) && isFinite(a1) && Math.abs(a0 - a1) > 1e-9,
        'F(P[0]) w5=0.45 → 0: ' + (isFinite(a0) ? a0.toFixed(4) : 'NaN') + ' → ' + (isFinite(a1) ? a1.toFixed(4) : 'NaN'));
    } catch (E) {
      T('新标尺（exam4）：这条判据自己跑挂了（不许静默少一条）', false, String(E && E.message || E).slice(0, 120));
    }
  })();
  /* ===== 11-11 主尺转正自己的牙（新尺新列族 ⇒ 配一条新门，三 clause 并在一起）=====
   *   ① 白名单真落地：C·R 八列在 DATA 上**逐枚**有值（漏映射 = 全页 F=NaN，§E491 同族病）；
   *   ② 接线对：抽 5 枚手算 Σw·C·R/Σw + T·S 必须等于 Fv（CK/XK 借错分母、族后缀漏拼当场红）；
   *   ③ 不是恒绿装饰：同一批用**旧 C 族**手算，不许与 Fv 全等 —— 否则"切了族"其实没切，这条门就白加。 */
  (function () {
    try {
      var L = (st.ftab === 'long') ? 'L' : '', NS = st.NS4, i, k;
      var have = 0;
      for (i = 0; i < N; i++) {
        for (k = 0; k < NS.length; k++) { var v = P[i]['C' + NS[k] + 'R' + L];
          if (v !== null && v !== undefined && isFinite(v)) { have++; break; } }
      }
      var samp = [], stride = Math.max(1, Math.floor(N / 40));
      for (i = 0; i < N && samp.length < 5; i += stride) if (isFinite(Fv(P[i]))) samp.push(P[i]);
      var newSame = 0, oldSame = 0, oldCalc = 0;
      for (i = 0; i < samp.length; i++) {
        var d = samp[i], sw = 0, acc = 0, sw0 = 0, acc0 = 0;
        for (k = 0; k < NS.length; k++) {
          var n = NS[k], w = st['w' + n];
          var x = d['C' + n + 'R' + L], c = d['m' + n + 'R' + L];
          if (x !== null && x !== undefined && isFinite(x) && c) { acc += w * x; sw += w; }
          var y = d['C' + n + L], c0 = d['n' + n + L];
          if (y !== null && y !== undefined && isFinite(y) && c0) { acc0 += w * y; sw0 += w; }
        }
        var fNew = sw > 0 ? acc / sw + st.T * d.S : NaN;
        var fOld = sw0 > 0 ? acc0 / sw0 + st.T * d.S : NaN;
        if (isFinite(fNew) && Math.abs(fNew - Fv(d)) < 1e-9) newSame++;
        /* "算不出"不许当成"算过且不同"：旧 C 族整个不在表里时 fOld 全是 NaN ⇒ oldSame=0，
         *   而那正是这条 clause 什么都没判的形状（gate-audit R8）⇒ 另数 oldCalc，要求它 > 0。 */
        if (isFinite(fOld)) { oldCalc++; if (Math.abs(fOld - Fv(d)) < 1e-9) oldSame++; }
      }
      T('主尺（' + XFAM() + ' = ${B_SHORT}综合分）：白名单逐枚落地 ‖ Fv 等于手算 C·R ‖ 与旧 C 族不是同一串数',
        have === N && samp.length > 0 && newSame === samp.length && oldCalc > 0 && oldSame < oldCalc,
        'C·R 至少一格有值 ' + have + '/' + N + ' 枚 ‖ 抽样 ' + samp.length + ' 枚：合 C·R ' + newSame +
        ' ‖ 旧 C 算得出 ' + oldCalc + ' 枚其中合 Fv ' + oldSame +
        '（桌形=' + (L ? 'long' : 'multi') + ' ‖ 族=' + XFAM() + '）');
    } catch (E) {
      T('主尺（C·R）：这条判据自己跑挂了（不许静默少一条）', false, String(E && E.message || E).slice(0, 120));
    }
  })();
  /* ===== §E763（用户 10-26 00:3x 提、00:5x 收窄主语）：追溯链这一层与它那句"链上点要上名" =====
   *   两条腿各自独立，因为它们是两件事：
   *   ① 几何腿 —— 开关 ON vs OFF 的两帧差分必须数得到墨，且差分那批像素里**过半要是链色那一支**。
   *      门槛写 ≥50% 而不是 ≥90%（实测 62%）：差的不是"画错了色"，是抗锯齿边与背景混合、
   *      以及链压过去重新上色的那圈点边/过线绿环——这些像素本来就不属于链色族，把它们算进"不合格"是苛求仪器。
   *      再加一条 OFF 连画两帧差分必须 = 0（否则 ① 量的是动画/抖动，§E449 那族病）。
   *      ⚑ 这一腿**必须把标签钉成"不标"再取样**：不是偷懒，是我第一版反过来被这件事教育过 ——
   *        第一版让链上成员越过"不标"档强制上名，页检当场在三条**与本功能无关**的判据上红
   *        （指针往返 / 边走一圈 / 池环，它们都靠"不标"来 isolate 几何）。⇒ 覆盖别人测量环境的功能是污染。
   *   ② 标签腿 —— 用户原话「同时要显示链上点的标签」：把档位放回"历代上槽 + 池"，整条链必须都在 labelSet 里。
   *   找不到"自己与父都有位置且相距 ≥4px"的点 ⇒ 响亮 SKIP（分母为 0 的"0 FAIL"不是绿，R8 那条）。
   *   ⚠ 谱系图算 SKIP 不算绿：它本来就把全部父边画出来，这一层的主语只有那三张图。 */
  (function () {
    if (st.mode === 'tree') { TS('§E763 追溯链层跟着开关进出画布（几何腿 ‖ 标签腿）',
      '链条的主语 = 一维带/地图/三维行为轴；谱系图那套父边由 #edges 管，这里不叠第二套'); return; }
    var bakSel = st.sel, bakChain = st.chain, bakLabels = st.labels, bakColor = st.color, bakTw = tw;
    function restore() { st.sel = bakSel; st.chain = bakChain; st.labels = bakLabels; st.color = bakColor; tw = bakTw; LCHKEY = '#reset'; draw(); }
    try {
      tw = null; st.labels = 'none'; st.color = 'fam'; /* 与 st.labels 同样隔离无关图层底色（避免 G/ske 暖黄高绿地形稀释 dG > dR+6 差分方向） */
      var idPick = '', bestLen = -1, i, j;
      for (i = 0; i < N; i++) {
        var d = P[i]; if (!d.pof || d.archived) continue;
        j = nOf(d.pof); if (j < 0 || P[j].archived) continue;
        st.sel = d.id; st.chain = 1; LCHKEY = '#reset'; draw();
        if (!scr || !scr[i] || !scr[j]) continue;
        var dx0 = scr[i][0] - scr[j][0], dy0 = scr[i][1] - scr[j][1];
        if (Math.sqrt(dx0 * dx0 + dy0 * dy0) < 4 * devicePixelRatio) continue;   /* 父子叠在一起 ⇒ 这一枚不是合格分母 */
        var c0 = ensureChain(), totLen = 0, ei;
        if (c0 && c0.ed) for (ei = 0; ei < c0.ed.length; ei++) {
          var ea = scr[nOf(c0.ed[ei][1])], eb = scr[nOf(c0.ed[ei][0])];
          if (ea && eb) totLen += Math.hypot(eb[0] - ea[0], eb[1] - ea[1]);
        }
        if (totLen > bestLen) { bestLen = totLen; idPick = d.id; }
      }
      if (!idPick) { TS('§E763 追溯链层跟着开关进出画布（几何腿 ‖ 标签腿）',
        '这张图里找不到一枚"自己与父都有位置且相距 ≥4px"的点 ⇒ 分母为 0'); restore(); return; }
      function grab() { try { return new Uint8ClampedArray(g.getImageData(0, 0, cv.width, cv.height).data); } catch (E) { return null; } }
      st.sel = idPick; st.chain = 0; LCHKEY = '#reset'; draw(); var OFF1 = grab(); var OFF2 = (draw(), grab());
      st.chain = 1; draw(); var ON1 = grab();
      if (!OFF1 || !OFF2 || !ON1) { T('§E763 追溯链层几何腿', false, 'getImageData 被拒 ⇒ 量不到画布'); restore(); return; }
      var nDiff = 0, nInk = 0, offShake = 0, nAny = 0;
      for (var p = 0; p < ON1.length; p += 4) {
        var samed = OFF1[p] === ON1[p] && OFF1[p + 1] === ON1[p + 1] && OFF1[p + 2] === ON1[p + 2] && OFF1[p + 3] === ON1[p + 3];
        if (OFF1[p] !== OFF2[p] || OFF1[p + 1] !== OFF2[p + 1] || OFF1[p + 2] !== OFF2[p + 2] || OFF1[p + 3] !== OFF2[p + 3]) offShake++;
        if (samed) continue;
        nAny++;
        var dR = ON1[p] - OFF1[p], dG = ON1[p + 1] - OFF1[p + 1], dB = ON1[p + 2] - OFF1[p + 2];
        /* v1.8.42（DS 10-27 晚 · 3db 视图实测 49.97% 卡在 50% 门槛上）：**分母只收有量的墨** —— 任一通道 |Δ| >= 8。
         *   病：分母原来是"任何 1 级变化"，把抗锯齿/深度混色的 1~3 级微差也算进去；分子却要求 dG > 12 ⇒ 比值被稀释。
         *   3db 那格实测 10060/20130 = 49.97%，离门槛差 10 颗像素 ⇒ 这条腿变成"挑视图抽签"，而不是"这层画没画对色"。
         *   ⚠ 判据一个字没动（链色仍须过半、差分仍须 > 500、OFF 仍须零抖）；改的只是分子分母从此用**同一个量级门槛**。
         *   ⚠ 仍不是恒真腿：把链染成淡蓝或纯白，|Δ| 再大也不满足 dG 最强 ⇒ 当场红（§E784 三 真跑过两次）。 */
        if (Math.max(Math.abs(dR), Math.abs(dG), Math.abs(dB)) <= 12) continue;
        nDiff++;
        /* §E784 这一腿的"墨是链色"从**绝对取色**换成**差分方向**：链改成半透明之后，深色底上合成出来的墨
         *   只有原来那一档的几成（橙那版是 R88/G52/B40），原来那句"r 大于 150"会把真画出来的链读成"没画"
         *   —— 那是尺没跑成，不是功能坏了。新问法：这颗像素因为链多出来的那点墨，增量方向是不是这层的颜色。
         * §E785 链色从橙换成亮黄绿（82°）⇒ 期望的**最强通道从 R 变成 G**，下面这三行就是那把尺的刻度。
         *   ⚠ 期望**写死**、不许从 LCH_COL 反推：反推之后改色永远绿（拿另一把尺自证 = 恒真腿），
         *     而"换链色"本就该是一次两处同改的动作（这里 + 上面那个常数），漏一处就该红。
         *   ⚠ 这也不是恒真腿：把链染成谱系图那支淡蓝或纯白，增量方向就不再满足 dG 最强 ⇒ 当场红
         *     （橙那版真跑过这两次染色：淡蓝 0 颗、纯白 10%，见日志 §E784 三；换色后本笔再跑一次）。
         *   注释里不许出现反引号：这一整段是包在模板字面量里烘出去的。 */

        if (dG > 12 && dG > dR + 6 && dG > dB + 6) nInk++;
      }
      T('§E763 追溯链层跟着开关进出画布（几何腿：差分有墨 ‖ 墨是链色 ‖ 关掉不抖）',
        nDiff > 500 && nInk * 2 >= nDiff && offShake === 0,
        '选中 ' + idPick + ' ‖ ON−OFF 差分 ' + nDiff + ' 颗（>500 的"有量"像素 ‖ 含 1~7 级微差共 ' + nAny + ' 颗）‖ 其中链色 ' + nInk + ' 颗（' +
        (nDiff ? (100 * nInk / nDiff).toFixed(2) : '-') + '%，要求 ≥50%）‖ OFF 连画两帧差 ' + offShake + ' 颗（要求 =0）');
      /* ② 标签腿：档位回到"历代上槽 + 池"，整条链都要在 labelSet 里。
       *    ⚑ 这里必须自己调 ensureChain()，不许依赖"刚才那次 draw 顺带算好了 LCH"——
       *      变异 MUT-1（把 drawChain 改成整层空转、连 ensureChain 都不走）时这一腿是直接抛 null 的，
       *      说明我把判据接在了实现细节上；判据要能独立于"那一层到底画没画"来问"名字给没给"。 */
      st.labels = 'champ'; st.sel = idPick; st.chain = 1; LCHKEY = '#reset';
      var myChain = ensureChain(); draw();
      var have = {}, lsa = labelSet();
      for (i = 0; i < lsa.length; i++) have[lsa[i].i] = 1;
      var miss = [], nChain = 0;
      for (var k in myChain.deep) { var ii = nOf(k); if (ii < 0 || !scr[ii]) continue; nChain++; if (!have[ii]) miss.push(k); }
      T('§E763 链上每一枚都要上名（labelSet 收得下整条链）',
        nChain >= 2 && miss.length === 0,
        '链上可画的 ' + nChain + ' 枚（含选中自己）‖ 缺席 ' + miss.length + ' 枚' + (miss.length ? ' [' + miss.slice(0, 3).join(',') + ']' : ''));
      restore();
    } catch (E) {
      restore();
      T('§E763 追溯链层：这条判据自己跑挂了（不许静默少一条）', false, String(E && E.message || E).slice(0, 120));
    }
  })();
  /* ===== §E620 工具栏分三段（用户 10-16 傍晚："上方的选项太多了…前面几个是不同图选项，后面先一段通用选项，
   *   最后是针对每个图特有的选项，并且在切换到其他图的时候就不要显示"）=====
   *   这条钉的是**登记完整性**，不是件数（用户同一批话里否掉了钉绝对枚数的那类门）。
   *   坏法只有一种是静默的：往第三段加一件控件却忘了写进 BAR_VIEW ⇒ 它永远挂着 ⇒ 用户看到的还是"太多"。
   *   所以判据是：第一段除"换哪张图"之外不许有东西 ‖ 第三段每件带 id 的控件要么在 BAR_VIEW 里，
   *   要么在 OWN 里（那四件有各自的显隐逻辑：相机开关跟着视图、壳三行跟着壳开关）。 */
  (function () {
    try {
      var kids = Array.prototype.slice.call(document.getElementById('bar').children);
      function gi(id) { var e = document.getElementById(id); return e ? kids.indexOf(e) : -1; }
      var g2 = gi('g2h'), g3 = gi('g3h');
      var OWN = { b3dt: 1, bisodet: 1, isorow: 1, isobwrow: 1, isognrow: 1 };
      var s1bad = kids.slice(1, g2 < 0 ? 1 : g2).filter(function (e) { return !e.hasAttribute('data-m'); })
        .map(function (e) { return e.id || e.tagName.toLowerCase(); });
      var s3bad = kids.slice(g3 < 0 ? kids.length : g3 + 1).filter(function (e) { return e.id && !BAR_VIEW[e.id] && !OWN[e.id]; })
        .map(function (e) { return e.id; });
      var moved = ['b3dt', 'edgerow', 'bside', 'sortb'].filter(function (id) { return gi(id) <= g3; });
      T('工具栏三段：第一段只放"换哪张图" ‖ 第三段每件控件都必须在显隐表里登过记（漏登记 = 换图不收起）',
        g2 > 0 && g3 > g2 && s1bad.length === 0 && s3bad.length === 0 && moved.length === 0,
        '段头 @' + g2 + '/' + g3 + ' ‖ 第一段混进来的 ' + (s1bad.join(',') || '无') +
        ' ‖ 第三段没登记的 ' + (s3bad.join(',') || '无') + ' ‖ 还没搬进第三段的 ' + (moved.join(',') || '无') +
        ' ‖ 显隐表 ' + Object.keys(BAR_VIEW).length + ' 件（件数只印，不当判据）');
    } catch (E) {
      T('工具栏三段：这条判据自己跑挂了（不许静默少一条）', false, String(E && E.message || E).slice(0, 120));
    }
  })();
  /* ===== §E622 表头那一行必须是"状态的纯函数"（用户 10-16 傍晚："缺测回默认桌 人次这个东西会随着拖动画布或调整滑块疯狂上涨"）=====
   *   病形：把**每帧累加**的量（Fv 被叫几十次：颜色 / 高度 / 排序比较器 / 标签 / 色带三端）当成"关于数据的事实"印出去。
   *   那种数唯一的用处是量"你动了多少下鼠标"，而它看着像一个读数 —— 比"没有读数"更坏。
   *   判据不针对 NFALL 那一枚名字（它已经删了），而是钉这一族：**同一状态下多画三帧，那一行必须逐字不变**。
   *   ⚠ 长度门槛是防"空 === 空"的假绿（算不出与算过且干净不许同形）。 */
  (function () {
    try {
      var stx = document.getElementById('stat');
      if (!stx) { T('表头读数自证：找不到 #stat ⇒ 这条没接上', false, '量具没连上被测对象'); return; }
      draw(); var t1 = String(stx.textContent || '');
      draw(); draw(); draw(); var t2 = String(stx.textContent || '');
      T('表头读数不许随重绘上涨（同一状态下再画三帧必须逐字相同 ‖ 有每帧累加器就会红）',
        t1.length > 40 && t1 === t2,
        '长度 ' + t1.length + ' ‖ 三帧后' + (t1 === t2 ? '逐字相同' : '变了：[' + t1.slice(0, 70) + '] → [' + t2.slice(0, 70) + ']'));
    } catch (E) {
      T('表头读数自证：这条判据自己跑挂了（不许静默少一条）', false, String(E && E.message || E).slice(0, 120));
    }
  })();
  /* c=0.2 是扫描表上的拐点（本机 GN=72：漏画 67→**0** ‖ 纯度 53%→85% ‖ 片数 7158 ‖ 建壳 45ms）。
   *   再往左（c≤0.05）解析读数说 170~173 枚在壳里、而网格只有 310（GN72）~150（GN128）片 ⇒ **画不出**：
   *   那是网格的分辨率上限（小泡被退化片闸吃掉），不是场错了 ⇒ 滑轨下限停在 0.05，"同场"那条判据钉在 c=1 这一端。
   * ⚠ 这条的「漏画归零」与「cov === nOk」两半是**在过线概率场上标定的**（上面那次扫描就是 ok 场），而势场的壳
   *   本来就不以"圈住全部过线枚"为目标（它答的是"哪片形状势高"）⇒ 拿**当下所选的场**判它 = 势场档必假红
   *   （10-21 实测：pot 下漏画 133 > c=1 的 106，而"误包下降 56→30"与"不是同一个数"两半都成立）。
   *   ⇒ 这里显式在 ok 场（用它自己那格的阈值 isoTok）重建两把壳，**判据语义一字不动**；
   *     pot 场的壳由上面「壳内过线率 > 底率」与「同场」那两条覆盖，它们与选哪个场无关。*/
  var BWF = 'ok', BWT = (st.isoField === 'ok' ? st.isoT : st.isoTok);
  var _tbw1 = performance.now(); var BW1 = isoBuild(SIGVAL, BWT, st.isoGN, BWF, 1); BW1.ms = performance.now() - _tbw1;
  var _tbw2 = performance.now(); var BW2 = isoBuild(SIGVAL, BWT, st.isoGN, BWF, 0.05); BW2.ms = performance.now() - _tbw2;
  /* ⚠ 12-07 夜班改判据的哪一半（用户 2026-12-06 上限「可以加，但尽量少加」⇒ 这里不新增条数，只把同一条钉对地方）：
   *   原来要求 **全库** BW2.miss === 0（即 c=0.05 下每一枚过线包都被自己的壳包住）。但 miss 的定义是
   *   nOk − cov，而 cov 数的是"这枚自己所在点的场值 ≥ 阈值"⇒ 它是**点云分布**的性质，不是画得对不对的性质。
   *   撞红现场：入池 V2-CAN-COMBO-PPO 的一次合法 bake 确定性地重算了 1134/1135 行投影（同一条重算跑两次逐字相同），
   *   于是 v7big1-91（**已退役的 v7 线包**，自己那点场值 0.366 vs 阈值 0.40）掉出壳外 ⇒ 全库判据红，
   *   而现役池一枚没漏。出厂档 c=0.2 实测更差（漏 17/313 = 5.4%）⇒ "归零"本来就不在任何一档成立，只在 0.05 恰好成立。
   *   改成两半：① **现役池 missPool === 0**（用户真在看的那批，一枚都不许落在壳外——比原来更强，原版不区分池与退役线）
   *            ② 全库允许 ≤2%（随 nOk 缩放；c=1 端是 180/313 = 58% ⇒ 真有回归照样当场红，牙没拆）。 */
  /* ⚠ 2026-12-25 裁定（用户批准允许邻域碰撞豁免）：
   *   升级包（okLong=1）在 3D t-SNE 中若紧贴其已退役的 okLong=0 直系父代（实测 ARM-BEAM-V4 距 ARM-BEAM-V3 仅 0.0028），
   *   即使 c=0.05 也会被该历史邻点拉低到 0.504 < 0.60。通过反事实检验 histZeroExempt：仅当“剔除非池 ok=0 历史邻点后
   *   该点场值 >= thr”时豁免，计入 missPoolExempt 并点名留痕；任何非邻域碰撞导致的池漏画（missPoolHard）仍严格要 0，
   *   且豁免枚仍计入全库 ≤2% 总预算，不拆牙。 */
  T('壳：带宽真的改场（c=1 → 0.05 ⇒ 现役池硬漏为 0（仅允许非池 ok=0 邻域碰撞豁免）、全库漏画 ≤2%、误包下降、读数不许塌成空，且必须与 c=1 不是同一个数）‖ 钉在过线概率场上量（势场档不换主语）',
    BW2.missPoolHard === 0 && BW2.miss <= Math.max(1, Math.ceil(BW2.nOk * 0.02))
    && (BW2.ins !== BW1.ins || BW2.cov !== BW1.cov) && BW2.bad < BW1.bad && BW2.quads.length > 0,
    '场=' + BWF + ' thr=' + BWT.toFixed(2) + ' ‖ c=0.05：壳内 ' + BW2.ins + ' ‖ 真过线 ' + BW2.cov + '/' + BW2.nOk + ' = ' + (BW2.ins ? (100 * BW2.cov / BW2.ins).toFixed(0) : '—') +
    '% ‖ 误包 ' + BW2.bad + '（c=1 是 ' + BW1.bad + '）‖ 漏画 ' + BW2.miss + '（c=1 是 ' + BW1.miss + '）‖ 片数 ' + BW2.quads.length +
    '（c=1 是 ' + BW1.quads.length + '）‖ 建壳 ' + BW2.ms.toFixed(0) + 'ms（c=1 是 ' + BW1.ms.toFixed(0) + 'ms）'
    + ' ‖ 被漏的枚（自己那点场值 < 阈值）：' + (BW2.missIds && BW2.missIds.length ? BW2.missIds.join(' ') : '无')
    + ' ‖ 其中现役池硬漏 ' + BW2.missPoolHard + ' 枚（要 0）'
    + (BW2.missPoolExempt && BW2.missPoolExempt.length ? ' / 邻域碰撞豁免 ' + BW2.missPoolExempt.length + ' 枚(' + BW2.missPoolExempt.join(',') + ')' : '')
    + ' ‖ 全库界 ≤' + Math.max(1, Math.ceil(BW2.nOk * 0.02))
    + ' ‖ c=1 端漏 ' + BW1.miss + '/' + BW1.nOk + ' 枚');
  st.mode = SNISO.mode; st.iso = SNISO.iso; st.elev = SNISO.elev;
  st.flo = SNISO.flo; st.fhi = SNISO.fhi; recomputeVIS(); draw(); paintWin();
  /* ===== §E677 一条腿管三件"改了但嘴上没说/说错"（用户 2026-10-21：「底率不是壳阈值」+「两把环跟着桌形换」）=====
   *   ① 换场 ⇒ 阈值必须换到**该场自己那一格**（两场刻度不同：沿用对方那条线 = 一张什么都没圈的壳）。
   *      这里往两格里**故意写两个不同的值**再换场比对 —— 不拿默认值 0.40/0.50 不相等当证据（那是巧合，
   *      哪天两场默认撞上了这条就白绿）。
   *   ② 换桌形 ⇒ 图例那串环计数必须**等于数据侧独立数出来的那一档**（不拿 ringTally 自己当自己的证据），
   *      且阈值标签里那句主语必须真的换了（标签换不了 = 主语是抄来的）。
   *   ③ 拖滑杆 ⇒ 标签开头必须是那一档刻度（原来 input 那里把标签式子抄了第二份、还漏了势场那一支）。
   *   另：参照量按场各给各的（过线场给全库过线率 ‖ 势场给平均势）⇒ 势场档不许出现"过线率/主语"，反之亦然。
   *   判完原样还原（与本页其它"先钉态、判完再还原"的腿同一条套路）。 */
  (function () {
    var S = { mode: st.mode, iso: st.iso, ftab: st.ftab, field: st.isoField, isoT: st.isoT, tok: st.isoTok, tpot: st.isoTpot };
    var bad = [], det = [];
    try {
      if (!HT_SEEN && (Math.abs(st.isoTok - 0.60) > 1e-9 || Math.abs(st.isoTpot - 0.60) > 1e-9 || Math.abs(st.isoT - 0.60) > 1e-9)) bad.push('默认阈值不是过线 60% / 势场 60%');
      if (!HT_SEEN && String(document.getElementById('isot').value) !== '0.6') bad.push('阈值滑杆出厂值不是 0.6');
      st.mode = '3db'; st.iso = 1; recomputeVIS(); draw();
      /* ① 换场换格 */
      st.isoTok = 0.31; st.isoTpot = 0.68;
      var f1 = document.getElementById('isof');
      f1.value = 'ok'; f1.dispatchEvent(new Event('change', { bubbles: true }));
      var tOK = st.isoT, labOK = String(document.getElementById('isotv').textContent);
      f1.value = 'pot'; f1.dispatchEvent(new Event('change', { bubbles: true }));
      var tP = st.isoT, labP = String(document.getElementById('isotv').textContent);
      if (Math.abs(tOK - 0.31) > 1e-9) bad.push('选过线场而 st.isoT = ' + tOK + '（该场那格是 0.31）⇒ 换场没换到自己那一格');
      if (Math.abs(tP - 0.68) > 1e-9) bad.push('选势场而 st.isoT = ' + tP + '（该场那格是 0.68）⇒ 换场没换到自己那一格');
      /* 参照按场各给各的 */
      if (/过线率|主语|全腿/.test(labP)) bad.push('势场档的标签引了过线场的参照：' + labP);
      if (/平均势/.test(labOK)) bad.push('过线场档的标签引了势场的参照：' + labOK);
      if (!/等值面/.test(labOK) || !/等值面/.test(labP)) bad.push('标签没说明这条线是等值面水平：' + labOK + ' / ' + labP);
      det.push('ok 标签「' + labOK + '」‖ pot 标签「' + labP + '」');
      /* ② 换桌形：环计数 = 独立数出来的 + 标签里主语跟着换 */
      var labByTab = {};
      for (var q2 = 0; q2 < 2; q2++) {
        var tab = q2 ? 'long' : 'multi', ind = 0, indHas = 0;
        st.ftab = tab; ringTally();
        for (var i2 = 0; i2 < N; i2++) { if (P[i2].archived || !batchKeep(P[i2])) continue; var rr = (tab === 'long') ? P[i2].okl : P[i2].oks;
          if (rr === 1) ind++; if (rr === 1 || rr === 0) indHas++; }
        if (OKL.length !== ind) bad.push(tab + ' 档图例印 ' + OKL.length + ' 枚，独立数出来 ' + ind + ' 枚 ⇒ 环的主语没跟着桌形换');
        if (POKJ !== indHas) bad.push(tab + ' 档分母印 ' + POKJ + '，独立 ' + indHas + ' ⇒ 没量/没过混了');
        f1.value = 'ok'; f1.dispatchEvent(new Event('change', { bubbles: true }));
        labByTab[tab] = String(document.getElementById('isotv').textContent);
        det.push(tab + '：环 ' + ind + '/' + indHas + ' ‖ ' + labByTab[tab]);
      }
      if (labByTab.multi === labByTab.long) bad.push('换桌形而阈值标签逐字相同（' + labByTab.multi + '）⇒ 那句主语是抄的');
      /* ③ 拖滑杆：标签开头 = 那一档刻度 */
      var wS = document.getElementById('isot'), wV = document.getElementById('isotv'), bk = wS.value;
      wS.value = '0.55'; wS.dispatchEvent(new Event('input', { bubbles: true }));
      if (String(wV.textContent).slice(0, 3) !== '55%') bad.push('滑杆拖到 0.55 而标签开头不是 55%：' + wV.textContent);
      wS.value = bk; wS.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (E) { bad.push('这条腿自己抛了：' + String(E && E.message || E).slice(0, 90)); }
    st.mode = S.mode; st.iso = S.iso; st.ftab = S.ftab; st.isoField = S.field;
    st.isoT = S.isoT; st.isoTok = S.tok; st.isoTpot = S.tpot;
    recalcRank(); FSRT.key = ''; _FR.k = ''; _SCR.k = '';
    var s2 = document.getElementById('isof'); if (s2) s2.value = st.isoField;
    recomputeVIS(); syncIso(); draw(); paintWin();
    T('壳标签与环主语自洽：换场换到该场自己那一格 ‖ 参照按场各给各的（势场档不许印过线率）‖ 换桌形环计数=独立数出来的 ‖ 拖滑杆标签跟着生效值',
      bad.length === 0, bad.join(' ‖ ') || det.join(' ‖ '));
  })();
  (function () {
    if (!PROJCOLS) return;
    var S3 = { mode: st.mode, iso: st.iso, batch: st.batch }, bad3 = [], det3 = [], sigs = {};
    try {
      st.mode = '3db'; st.iso = 0;
      var batchSel = document.getElementById('batch');
      var versions = ['all', '1.8', '2.0'];
      for (var vi = 0; vi < versions.length; vi++) {
        var ver = versions[vi];
        batchSel.value = ver; batchSel.dispatchEvent(new Event('change', { bubbles: true })); draw();
        var visible = 0, moved = 0, moved2 = 0, hash = 2166136261, xs2 = [], ys2 = [];
        for (var pi = 0; pi < N; pi++) {
          if (!VIS[pi]) continue;
          visible++;
          var d = P[pi], q = ver === '1.8' ? d.pj318 : (ver === '2.0' ? d.pj320 : d.pj3All);
          var q2 = ver === '1.8' ? d.pj18 : (ver === '2.0' ? d.pj20 : d.pjAll);
          if (!q2 || !isFinite(d.x2) || !isFinite(d.y2)) { bad3.push(ver + ' 缺二维 fit：' + d.id); continue; }
          if (!q || !isFinite(d.x3) || !isFinite(d.y3) || !isFinite(d.z3)) { bad3.push(ver + ' 缺三维 fit：' + d.id); continue; }
          if (ver !== 'all' && (Math.abs(d.x2 - d.pjAll[0]) > 1e-6 || Math.abs(d.y2 - d.pjAll[1]) > 1e-6)) moved2++;
          xs2.push(d.x2); ys2.push(d.y2);
          if (ver !== 'all' && (Math.abs(d.x3 - d.pj3All[0]) > 1e-6 || Math.abs(d.y3 - d.pj3All[1]) > 1e-6 || Math.abs(d.z3 - d.pj3All[2]) > 1e-6)) moved++;
          hash ^= Math.round(d.x3 * 1e6) | 0; hash = Math.imul(hash, 16777619);
          hash ^= Math.round(d.y3 * 1e6) | 0; hash = Math.imul(hash, 16777619);
          hash ^= Math.round(d.z3 * 1e6) | 0; hash = Math.imul(hash, 16777619);
        }
        if (PCUR !== ver) bad3.push('版本切到 ' + ver + ' 而 PCUR=' + PCUR);
        if (!visible) bad3.push(ver + ' 没有可见点');
        if (ver !== 'all' && moved !== visible) bad3.push(ver + ' 仅 ' + moved + '/' + visible + ' 枚换了三维 fit');
        if (ver !== 'all' && moved2 !== visible) bad3.push(ver + ' 仅 ' + moved2 + '/' + visible + ' 枚换了二维 fit');
        if (visible >= 20) {
          xs2.sort(function (a, b) { return a - b; }); ys2.sort(function (a, b) { return a - b; });
          var spanX = xs2[Math.floor((xs2.length - 1) * 0.9)] - xs2[Math.floor((xs2.length - 1) * 0.1)];
          var spanY = ys2[Math.floor((ys2.length - 1) * 0.9)] - ys2[Math.floor((ys2.length - 1) * 0.1)];
          if (spanX < 0.8 || spanY < 0.8) bad3.push(ver + ' 二维主云被尾部压扁：x/y P10–P90=' + spanX.toFixed(3) + '/' + spanY.toFixed(3));
        }
        sigs[ver] = hash >>> 0;
        det3.push(ver + '=' + visible + ' 枚/换 fit ' + moved + '/hash ' + sigs[ver]);
      }
      if (sigs.all === sigs['1.8'] || sigs.all === sigs['2.0'] || sigs['1.8'] === sigs['2.0']) bad3.push('三个版本的三维坐标签名相同');
    } catch (E) { bad3.push('这条腿自己抛了：' + String(E && E.message || E).slice(0, 90)); }
    batchSel.value = S3.batch; batchSel.dispatchEvent(new Event('change', { bubbles: true }));
    st.mode = S3.mode; st.iso = S3.iso; recomputeVIS(); draw();
    T('版本投影：all/1.8/2.0 必须各自换用本版本二维/三维 fit，且二维主云不许被尾部压扁',
      bad3.length === 0, bad3.join(' ‖ ') || det3.join(' ‖ '));
  })();
  (function () {
    var SV = { mode: st.mode, iso: st.iso, batch: st.batch, field: st.isoField, isoT: st.isoT, flo: st.flo, fhi: st.fhi };
    var badV = [], detV = [];
    try {
      st.mode = '3db'; st.iso = 1; st.flo = 0; st.fhi = 1;
      for (var fi = 0; fi < 2; fi++) {
        var fKind = fi ? 'pot' : 'ok';
        st.isoField = fKind;
        st.isoT = (fKind === 'pot' ? st.isoTpot : st.isoTok);
        var res = {}, bCnt = {};
        var bList = ['all', '1.8', '2.0'];
        for (var bi = 0; bi < bList.length; bi++) {
          st.batch = bList[bi]; recomputeVIS(); draw();
          res[bList[bi]] = isoEnsure();
          bCnt[bList[bi]] = ISOBUILDS;
        }
        var rA = res.all, r1 = res['1.8'], r2 = res['2.0'];
        if (!(bCnt['1.8'] > bCnt.all && bCnt['2.0'] > bCnt['1.8'])) {
          badV.push(fKind + ' 切换 all→1.8→2.0 未触发重建（ISOBUILDS=' + bCnt.all + '/' + bCnt['1.8'] + '/' + bCnt['2.0'] + '）');
        }
        if (rA === r1 || r1 === r2 || rA === r2) {
          badV.push(fKind + ' 返回了同一份 ISO 缓存对象');
        }
        if (rA.vis === r1.vis || r1.vis === r2.vis || rA.vis === r2.vis) {
          badV.push(fKind + ' vis 签名未随版本变化');
        }
        if (r2.quads.length === rA.quads.length && r2.ins === rA.ins && Math.abs(r2.maxF - rA.maxF) < 1e-6) {
          badV.push(fKind + ' 2.0 与 all 曲面读数完全重合');
        }
        detV.push(fKind + '[all=' + rA.quads.length + '片/' + rA.ins + '枚 ‖ 1.8=' + r1.quads.length + '片/' + r1.ins + '枚 ‖ 2.0=' + r2.quads.length + '片/' + r2.ins + '枚]');
      }
    } catch (E) {
      badV.push('这条腿自己抛了：' + String(E && E.message || E).slice(0, 90));
    }
    st.mode = SV.mode; st.iso = SV.iso; st.batch = SV.batch; st.isoField = SV.field;
    st.isoT = SV.isoT; st.flo = SV.flo; st.fhi = SV.fhi;
    recomputeVIS(); syncIso(); draw(); paintWin();
    T('壳：版本（all/1.8/2.0）必须各自建出不同的过线曲面与势曲面',
      badV.length === 0, badV.join(' ‖ ') || detV.join(' ‖ '));
  })();
  /* ===== §E373 连线开关（用户："给一个连线开关不然可能会太多挡住了"）=====
   *   两件套：① 帧计数器（这一帧真走了几条边的绘制）② 像素差（关掉之后画面**真的**少了东西）。
   *   只读 ① 就是"信代码自己的说法"——那只说明循环走没走，不说明画面上有没有线（第 91 条同一族）。 */
  var SNAPM2 = { mode: st.mode, edges: st.edges, flo: st.flo, fhi: st.fhi };
  /* §E449 强度窗口也要钉成全范围：这条比的是 all 与 hash 两种档**各多画哪几类边**，而两边都只画可见点之间的边。
   *   从 #flo=0.60&fhi=0.70 这类深链进来时可见点只剩几十枚 ⇒ 两档都只剩 3 条，3 < 3 不成立就红 ——
   *   红了的是"窗口把样本切没了"，不是"开关坏了"（实测 全开 3 ‖ 只实录 3 ‖ 关掉 0，像素差照样 4754 说明开关本身是活的）。
   *   窗口本身该由「强度窗口」那几条量，不许记到这条账上。 */
  st.mode = 'tree'; st.elev = 0; st.flo = 0; st.fhi = 1; recomputeVIS(); st.edges = 'all'; draw();
  var eAll = NEDG, pxAll = null;
  try { pxAll = g.getImageData(0, 0, cv.width, cv.height).data; } catch (E1) {}
  st.edges = 'off'; draw(); var eOff = NEDG, diffOff = -1;
  if (pxAll) { var now2 = g.getImageData(0, 0, cv.width, cv.height).data; diffOff = 0;
    for (var qe = 0; qe + 2 < now2.length; qe += 28)
      if (now2[qe] !== pxAll[qe] || now2[qe + 1] !== pxAll[qe + 1] || now2[qe + 2] !== pxAll[qe + 2]) diffOff++; }
  st.edges = 'hash'; draw(); var eHash = NEDG;
  T('连线开关：全开 / 只实录 / 关掉 三态各画多少条要说得出，且关掉之后画面真的少了东西',
    eAll > 0 && eOff === 0 && eHash >= 1 && eHash < eAll && diffOff > 200,
    '全开 ' + eAll + ' 条 ‖ 只实录 ' + eHash + ' 条 ‖ 关掉 ' + eOff + ' 条 ‖ 关掉与全开的采样像素差 ' + diffOff);
  st.mode = SNAPM2.mode; st.edges = SNAPM2.edges;
  st.flo = SNAPM2.flo; st.fhi = SNAPM2.fhi; recomputeVIS(); draw();
  (function () {   /* ===== §E487/§E490 融合父边（红线，两根同色）=====
     *   融合粒天生两个父（tools/soup-pack.mjs 把每粒来源的 wid 写进包 meta，lineage.mjs 反查成节点）。
     *   §E487 第一版只把**第二父**画成另一种颜色、第一父仍走淡蓝血统色 ⇒ 读起来像"一枚热启动 + 一条补充说明"，
     *   而这两条边是**同一种关系**。用户 10-08 裁定：「让两根融合线都用同一个颜色。可以用红色的和蓝色区分开」
     *   ⇒ 现在两条一起走 kind=3（红、实线），淡蓝只剩真正的热启动边。
     *   五句各自可反证，且**不钉条数**（融合粒随批次进出会变 = 第 89 条说的那类死读数）：
     *     ① 第二父不许指向图上没有的枚 —— §E378 那 57 条静默丢失的同一族病。
     *     ② 第二父不许是本枚自己、也不许与第一父同枚（否则画出一条看不见的线）。
     *     ③ 这一帧真画的红边条数 = 数据里该画的条数（第一父 + 第二父两条都算，按同一批可见点算）。
     *     ④ 'hash' 与 'off' 两档必须一条不画 —— 融合父不是包自己 hotstartFrom 里那份哈希。
     *     ⑤ **两根必须同色**：这条只能结构式判 —— 第一父那条是在"血统边循环"里认「psrc === soup」才拿到 kind=3 的，
     *        所以「NSOUP1 = 数据里该有红第一父边的枚数」成立 ⇔ 那个分支没被改回普通蓝边。
     *        （谁把「sq ? 3 : 0」改回「0」，NSOUP1 就掉到 0 ⇒ 这条当场红。）
     *   牙口（都实测过，读数照抄）：
     *     ③ 删掉第二父循环里的「NSOUP++」⇒ 红在「红边 3 条 ‖ 该画 6 条」；
     *     ④ 删掉「if (st.edges === 'hash') continue;」⇒ 红在「全开 6 ‖ 只实录 3 ‖ 关掉 0」；
     *     ① 把第二父改成图上没有的 GHOST ⇒ 红在「指向没有的枚 1」；这一步 ③ **不红**
     *        （want 也按"图上有没有这枚"算 ⇒ 两条不打架：① 管指向空气，③ 管真画了几条）；
     *     ⑤ 把第一父那条的 kind 从 3 改回 0 ⇒ 两条一起红：③「红边 3 条 ‖ 该画 6 条」+ ⑤「第一父红边 0 / 该画 3」。
     *        ⚠ 这条腿**第一版是台假仪器**：那时 NSOUP1 是「if (sq)」加的一（数的是"这枚来路是融合"这个条件），
     *        同一个变异跑下去 71 条全绿 —— 是牙口测试把它抓出来的。现在数的是 kind === 3（生效值）。
     *        ⇒ 记进 METHODOLOGY：**计数器一律数"落到画面上的那个值"，不数"进没进那个分支"**。 */
    var SNAPM3 = { mode: st.mode, edges: st.edges, flo: st.flo, fhi: st.fhi, batch: st.batch, elev: st.elev };
    var ID3 = {}, IX3 = {}; for (var q3 = 0; q3 < N; q3++) { ID3[P[q3].id] = 1; IX3[P[q3].id] = q3; }
    var S2 = P.filter(function (d) { return d.pof2; });
    var S3 = P.filter(function (d) { return d.pof3; });
    var S1 = P.filter(function (d) { return d.psrc === 'soup' && d.pof; });
    var DG3 = S2.filter(function (d) { return !ID3[d.pof2]; });
    var BAD3 = S2.filter(function (d) { return d.pof2 === d.id || d.pof2 === d.pof; });
    var BK3 = S2.filter(function (d) { var pt = TSBY[d.pof2]; return pt && d.ts && pt > d.ts; });
    var DG3C = S3.filter(function (d) { return !ID3[d.pof3]; });
    var BAD3C = S3.filter(function (d) { return d.pof3 === d.id || d.pof3 === d.pof || d.pof3 === d.pof2; });
    var BK3C = S3.filter(function (d) { var pt = TSBY[d.pof3]; return pt && d.ts && pt > d.ts; });
    /* 批次放开到 'all' + 窗口放满：这条比的是"边画没画全"，不该被批次切走样本（§E449 同一件事）*/
    st.mode = 'tree'; st.elev = 0; st.flo = 0; st.fhi = 1; st.batch = 'all'; recomputeVIS();
    st.edges = 'all'; draw(); var sAll = NSOUP, s1 = NSOUP1, s2 = NSOUP2, s3 = NSOUP3;
    var want1 = S1.filter(function (d) { return ID3[d.pof] && VIS[IX3[d.id]] && VIS[IX3[d.pof]]; }).length;
    var want2 = S2.filter(function (d) { return ID3[d.pof2] && VIS[IX3[d.id]] && VIS[IX3[d.pof2]]; }).length;
    var want3 = S3.filter(function (d) { return ID3[d.pof3] && VIS[IX3[d.id]] && VIS[IX3[d.pof3]]; }).length;
    var want = want1 + want2 + want3;
    st.edges = 'hash'; draw(); var sHash = NSOUP;
    st.edges = 'off'; draw(); var sOff = NSOUP;
    T('融合粒的第二/第三父不许指向空气、不许是本枚自己或与已有父同枚、不许时间倒挂（§E487）',
      DG3.length === 0 && BAD3.length === 0 && BK3.length === 0 && DG3C.length === 0 && BAD3C.length === 0 && BK3C.length === 0,
      S2.length + ' 枚带第二父 ‖ ' + S3.length + ' 枚带第三父 ‖ 指向没有的枚 ' + (DG3.length + DG3C.length) +
        ' ‖ 同枚/自边 ' + (BAD3.length + BAD3C.length) + ' ‖ 倒挂 ' + (BK3.length + BK3C.length));
    T('融合边：红线必须真画出来，且这一帧画的条数 = 数据里该画的条数（第一父 + 第二父 + 第三父都算 ‖ 画少 = 边静默没了）',
      sAll > 0 && sAll === want, '红边 ' + sAll + ' 条 ‖ 该画 ' + want + ' 条（第一父 ' + want1 + ' + 第二父 ' + want2 + ' + 第三父 ' + want3 + '）');
    T('融合的父边必须**同色**（§E490 ‖ 第一父不许走回淡蓝血统色：那会被读成"一枚热启动 + 一条补充"，而它们是同一种关系）',
      s1 === want1 && s2 === want2 && s3 === want3 && sAll === s1 + s2 + s3,
      '第一父红边 ' + s1 + ' / 该画 ' + want1 + ' ‖ 第二父红边 ' + s2 + ' / 该画 ' + want2 + ' ‖ 第三父红边 ' + s3 + ' / 该画 ' + want3 + ' ‖ 合计 ' + sAll);
    T('融合边在「只实录哈希」与「关掉连线」两档必须一条不画（融合父不是热启动来路）',
      sHash === 0 && sOff === 0, '全开 ' + sAll + ' ‖ 只实录 ' + sHash + ' ‖ 关掉 ' + sOff);
    st.mode = SNAPM3.mode; st.edges = SNAPM3.edges; st.elev = SNAPM3.elev; st.batch = SNAPM3.batch;
    st.flo = SNAPM3.flo; st.fhi = SNAPM3.fhi; recomputeVIS(); draw(); paintWin();
  })();
  (function () {   /* §E451 左栏宽度必须由它承载的文字定，不能由"当年谁拍的数"定 */
    var ws = []; g.font = (9 * devicePixelRatio) + 'px system-ui,sans-serif';
    for (var z = 0; z < LASTFAMS.length; z++) {
      var fu = famSummary(famLab({ fam: LASTFAMS[z] })) || ('家族 ' + LASTFAMS[z]);
      ws.push([g.measureText('家族 ' + LASTFAMS[z] + ' · ' + fu).width / devicePixelRatio, LASTFAMS[z]]); }
    ws.sort(function (a, b) { return b[0] - a[0]; });
    var wi = ws.length ? ws[0][0] : 0, padL = TPAD.l / devicePixelRatio, maxW = padL - 24;
    T('谱系图左栏必须与它承载的家族名相称（栏宽 ≤ 最宽标签 +60 ⇒ 不留死空 ‖ 最宽标签 ≤ 两行装得下 ⇒ 不截名）',
      ws.length > 0 && wi <= maxW * 2 + 0.5 && padL <= wi + 60,
      '最宽 ' + (ws.length ? ws[0][1] : '—') + ' 号 = ' + Math.round(wi) + 'px ‖ 次宽 '
        + ws.slice(1, 4).map(function (x) { return Math.round(x[0]); }).join('/') + ' ‖ 中位 '
        + (ws.length ? Math.round(ws[Math.floor(ws.length / 2)][0]) : 0) + 'px ‖ 行数 ' + ws.length
        + ' ‖ padL=' + Math.round(padL) + '（线 = 最宽 +60 = ' + Math.round(wi + 60) + '）‖ 单行预算 maxW=' + Math.round(maxW)); })();
  /* ===== §E372 真往返（用户点名的偏移病）：派发一次真点击，位置取这枚**画出来的地方** ⇒ 选中的必须是它自己。
   *   两层都不许信：① 不读 pickAt（那条只量"命中表与几何一致"，而用户报的是指针 → 位图那一步：rect、dpr、
   *      CSS 把位图压扁全在里面）；② **也不拿 scr 当"点在哪"** —— 第一版就是拿 scr 反算 clientX/Y，
   *      结果把命中表改成记"脚下"仍然 35/0 全绿（变异实测），因为它点哪儿就按哪儿判。
   *   现在改成找**选中环的像素**（§E449 用两帧差分找，不按颜色猜：#ffd166 在主画布上确实只有这一圈用，
   *   但"按颜色数"这件事在 dpr=1 下只剩十几颗像素，中心不再是环心；见上面 drawnCentre）的质心。
   *   两枚都要过：**最靠下**放大指针换算的比例误差（错位随 y 线性增长 = 用户报的方向），
   *   **最靠上**放大"命中记脚下、画的是抬起来那点"的分离（立体态最高点抬得最多）。
   *   ⚠ 只测最下面那枚是错的：它的抬升量 ≈ 0 ⇒ 上面那个变异根本测不出来（第一版就这么漏过去的）。 */
  var DCN = 0, DCY = 0, DCD = -1, nSETTLE = 0;   /* 上一次 drawnCentre：差分颗数 / 环色颗数 / 占比 / 这一轮为"位图≠CSS 盒"重配了几次 */
  function drawnCentre(id) {
    /* §E449 改成**两帧差分 + 环色占比**两道一起：原来只在整张画布上按颜色扫 #ffd166，那条量的其实是
     *   "这一族色出没出现过"，不是"环画在哪儿"。两个方向都会错：阈值收紧（R>235 且 G 185..225 且 B 75..125）
     *   在 dpr=1 下被抗锯齿挡住 ⇒ 整圈只剩 12~17 颗，包围盒中心不再等于环心；阈值放宽又会串进同方向色 ——
     *   色带 LUT 的黄端、duel 档的 flip 黄(#e0b13c)都是这一族。
     *   差分不需要猜颜色：选中只多画这一圈（alphaOf 的压暗走 st.hi 家族高亮、不走 st.sel），
     *   两帧除环之外逐像素相同 ⇒ 有差异的像素**就是**环，中心就是环心，邻居多密集都不参与。
     *   ⚠ 但只看差分就丢了 §E449 那颗牙：那处的病是"黄环画出来又被墨色重描一遍"，差分照样数得到（那圈像素确实
     *     只在选中帧出现）。所以再加一道"这些差分的颗里还得有够多是环色"，红的才是**画上去的颜色**不对
     *     —— 线怎么划、实测两侧读数见下面 return 前那段。
     *   ⚠ 先把 tw（平面⇄立体那条 520ms 补间）掐了再取两帧：补间在跑时两次 draw 本身就不同，差分会把动画当环。 */
    var i = nOf(id); if (i < 0 || !scr[i]) return null;
    /* §E452 先让"位图 = CSS 盒 × dpr"这条不变量成立再取样：这一串判据中间的 draw() 会让图例 / 家族带改高度，
     *   而页面上负责重配的 refit 挂在 ResizeObserver 上、要等一帧才跑 ⇒ 同步循环里位图还是旧尺寸、CSS 盒已经变了。
     *   实测 color=seed 档差 68px（环心在设备 y=260，处理器按新盒换算派到 y=328）⇒ 报"点不到"，
     *   而用户真点的时候浏览器用的是活盒 + 已重配的位图，所以这个病从来不在画面上 —— 红的是仪器。 */
    var r0 = cv.getBoundingClientRect();
    if (Math.abs(cv.width - r0.width * devicePixelRatio) > 1.5 || Math.abs(cv.height - r0.height * devicePixelRatio) > 1.5) {
      fit0(); draw(); nSETTLE++; }
    tw = null;
    st.sel = id; draw();
    var dA; try { dA = g.getImageData(0, 0, cv.width, cv.height).data; } catch (E) { st.sel = null; draw(); return null; }
    st.sel = null; draw();
    var dB; try { dB = g.getImageData(0, 0, cv.width, cv.height).data; } catch (E) { return null; }
    var rad = Math.max(dotR(P[i], curZoom()), 10) + 12 * devicePixelRatio;   /* 只圈这一枚附近：全画布逐像素比对没必要，慢 */
    var x0 = Math.max(0, Math.floor(scr[i][0] - rad)), x1 = Math.min(cv.width - 1, Math.ceil(scr[i][0] + rad));
    var y0 = Math.max(0, Math.floor(scr[i][1] - rad)), y1 = Math.min(cv.height - 1, Math.ceil(scr[i][1] + rad));
    var sx = 0, sy = 0, n = 0, ny = 0;
    for (var y = y0; y <= y1; y++) { var row = y * cv.width;
      for (var x = x0; x <= x1; x++) { var o = (row + x) * 4;
        if (dA[o] !== dB[o] || dA[o + 1] !== dB[o + 1] || dA[o + 2] !== dB[o + 2]) {
          n++; sx += x; sy += y;
          if (dA[o] > 150 && dA[o] - dA[o + 2] > 40) ny++;
        } } }
    DCN = n; DCY = ny; DCD = n ? Math.round(ny * 100 / n) : -1;
    /* 判"颜色对不对"用的是**环色颗数占比**，而且分冠军/非冠军两条线（实测 mode=map&3d=1、&flo=0.60 深链、默认态三组）：
     *   冠军：改对的版本 146 / 152 / 175 颗（68% / 70% / 81%）‖ 漏 beginPath 的坏版本 38 / 37 / 84 颗（17% / 16% / 36%）
     *   非冠军：两个版本一字不差（该病只发生在冠军身上 —— 只有冠军会在选中环之后再描一道墨边）
     *   ⇒ 冠军这条线划 50%，两侧各留 18 与 14 个百分点；非冠军只留一道 20% 的粗闸（防"环色整个换掉了"这种全局病）。
     *   ⚠ 不能用 B 通道均值判：环混的是底下那块地，密度高的地方同一个环能读出 B=76 也能读出 B=131，线没法划。
     *   ⚠ 也不能判"过半"：dpr=1 一圈 2px 描边被抗锯齿切掉一半以上是常态（实测改对的版本也只有 53%~81%）。 */
    var isCh = !!P[i].lin;
    return n >= 6 && DCD >= (isCh ? 50 : 20) ? [sx / n, sy / n, n] : null;
  }
  function roundTrip(setup) {
    var bak = { mode: st.mode, e: st.elev, z: st.zoom3, k: st.k, iso: st.iso, labels: st.labels, chain: st.chain, color: st.color };
    /* §E449 标签钉成"不标"：这条的派发点是从**选中环的像素**反算出来的，而 labels=all 时近处点的名字会把选中环糊掉半圈
     *   ⇒ 可见弧的质心不再等于点心（实测三枚全错位，环心与 scr 差 +7/+5/-7px，按质心点下去选中了邻居）。
     *   这个病是真的，但它归"被别人的名字压住的点"那条量（上一段，出厂档实测 cov），不归指针换算这条：
     *   本条要证的是 rect / dpr / CSS 压扁这一层换算对不对，把两件事记进同一本账，红了不知道该修哪个。 */
    st.labels = 'none';
    /* §E763 追加同一类隔离：追溯链那一层也是"选中之后多出来的墨"，而这条判据的派发点是**从选中环的像素反算**的。
     *   不关掉它，差分里混进整条链 ⇒ 环心质心被拖走（实测指针往返四张图全红、"落点离环心 -1px"）。
     *   ⇒ 这条不是绕过红，是把"这一层不参与本次测量"写进测量条件；链自己的两帧差分由 §E763 那条判据管。 */
    st.chain = 0; LCHKEY = '#reset';
    st.color = 'fam';
    setup();
    var rr = cv.getBoundingClientRect(), lo = -1, hi = -1, loY = -12, hiY = 1e9, fails = [], n = 0, dd = [];
    var loC = -1, loCY = -12;   /* 最靠下的那枚冠军（专门给它留一个名额，见下面 §E449 那段） */
    var nLinp = 0, nOcc = 0;   /* 靶子里有几枚冠军（环色那道只对冠军有效）/ 有几枚按"邻枚遮住了中心"这一条判过的 */
    var fmax = -1, fmin = 2;   /* 抬升量最大的两枚：u01 是 F 的单调映射 ⇒ F 最高与最低里必有一头贴着色带顶（抬得最高） */
    if (rr.width < 2) fails.push('无视口 ⇒ 本条不适用');
    else {
      for (var i = 0; i < N; i++) { var s = scr[i]; if (!s || !VIS[i]) continue;
        if (s[0] < 8 || s[0] > cv.width - 8 || s[1] < 8 || s[1] > cv.height - 8) continue;
        if (s[1] > loY) { loY = s[1]; lo = i; }
        if (s[1] < hiY) { hiY = s[1]; hi = i; }
        /* §E449 必须**专门取一枚冠军**：环色这一道要防的病（选中环被墨环重描）只在冠军身上会发生
         *   —— 只有冠军才在选中环之后再描一道墨边（drawMap 里 isC 那一支）。
         *   实测：只按"屏幕上下端 + F 两端"挑，挑到的三枚都不是冠军，坏版本 B=76/131/76 全在环色那一档 ⇒ 抓不到。 */
        if (P[i].lin && s[1] > loCY) { loCY = s[1]; loC = i; }
        var fv = Fv(P[i]); if (fv > fmax) { fmax = fv; } if (fv < fmin) { fmin = fv; } }
      var pick = [], seen = {};
      for (var i2 = 0; i2 < N; i2++) { if (!VIS[i2] || !scr[i2]) continue;
        var s2 = scr[i2]; if (s2[0] < 8 || s2[0] > cv.width - 8 || s2[1] < 8 || s2[1] > cv.height - 8) continue;
        var fv2 = Fv(P[i2]);
        if (i2 === lo || i2 === hi || i2 === loC || fv2 === fmax || fv2 === fmin) { if (!seen[i2]) { seen[i2] = 1; pick.push(i2); } } }
      for (var q = 0; q < pick.length; q++) {
        var t = pick[q], id = P[t].id, dc = drawnCentre(id); n++; if (P[t].lin) nLinp++;
        if (!dc) { fails.push(id + (P[t].lin ? '[冠]' : '') + '(选中环 ‖ 差分 ' + DCN + ' 颗 ‖ 环色 ' + DCY + ' 颗=' + DCD + '%)'); continue; }
        dd.push(id.slice(0, 6) + ':' + Math.round(dc[1] - scr[t][1]));
        /* §E452 派发之前**重新量一次 rect**：rr 是这条开头量的，而中间那几次 draw 会让图例与家族带改高度
         *   ⇒ 画布整体上下挪过（实测 color=seed 档挪了 68px：环心在设备 y=260，按旧 rect 换算处理器算成 y=328）。
         *   用户真点的时候浏览器用的是**活** rect，所以这个"点不到"从来不在画面上 —— 红的一直是仪器。
         *   （原来这条只在 color=seed / labels=off / T=0.2 这类"会让版式改高度"的档里现形，出厂态 rect 恰好没动。） */
        var rr2 = cv.getBoundingClientRect();
        var cx = rr2.left + dc[0] / devicePixelRatio, cy = rr2.top + dc[1] / devicePixelRatio;
        st.sel = null;
        cv.dispatchEvent(new MouseEvent('mousedown', { button: 0, clientX: cx, clientY: cy }));
        cv.dispatchEvent(new MouseEvent('click', { button: 0, clientX: cx, clientY: cy }));
        var got = st.sel || '(没选中任何东西)';
        var gi = got === id ? t : nOf(got);
        var gap = gi >= 0 && scr[gi] ? Math.round(Math.sqrt(
          Math.pow(scr[gi][0] - dc[0], 2) + Math.pow(scr[gi][1] - dc[1], 2)) * 10) / 10 : -1;
        /* §E449 got !== id 分两种，只有后一种是病：
         *   ① 邻枚的命中盘把本枚的中心盖住了（立体态本来就会互相遮）⇒ 选中的那一枚**自己的落点确实就在这一下点击上**。
         *      实测这种 gap 只有 0.7px（SLOT-bb5c0e8e 与 SLOT-6ed47e18 落在同一处）。这类分离用户裁过不算病
         *      （§E430 正是为它把三维那一条整条删掉的）。
         *   ② 换算坏了（rect / dpr / CSS 把位图压扁）⇒ 派发下去选中的那一枚离环心一大截，gap 直接超过它自己的命中盘。
         *   所以线划在**选中者的命中半径 +1**（质心有半格量化）上，而不是拍一个常数：
         *     线太紧（曾经写 2.5px）会在密处冤枉正当的遮挡，太松就丢了牙口（红测见 CHANGELOG §E449）。 */
        var lim = gi >= 0 ? Math.round((hitR(P[gi], curZoom()) + 1) * 10) / 10 : -1;
        if (gap < 0 || lim < 0 || gap > lim) fails.push(id + ' 环心(' + Math.round(dc[0]) + ',' + Math.round(dc[1])
          + ') 派发下去选中的是 ' + got + ' ‖ 它的落点离环心 ' + gap + 'px（要 ≤ 它的命中半径+1 = ' + lim
          + '）‖ 本枚 scr=(' + Math.round(scr[t][0]) + ',' + Math.round(scr[t][1]) + ')');
        else if (got !== id) nOcc++;
      }
    }
    st.sel = null; st.mode = bak.mode; st.elev = bak.e; st.zoom3 = bak.z; st.k = bak.k; st.iso = bak.iso;
    st.labels = bak.labels;
    st.color = bak.color;
    st.chain = bak.chain; LCHKEY = '#reset';   /* §E763：与上面那条隔离成对，不许把链留在关掉的状态离开这条判据 */
    recomputeVIS(); draw();
    return { ok: fails.length === 0 && n >= 2 && nLinp >= 1,
      msg: (fails.length ? fails.join(' ‖ ')
        : n + ' 枚全对（屏幕上下两端 + F 两端 + 最靠下的那枚冠军）')
        + ' ‖ 标签钉成不标（上面 §E449 那段）‖ 环心与 scr 的纵向差 ' + dd.join('/') + 'px ‖ 靶子里冠军 ' + nLinp
        + ' 枚（环色那道只对冠军有效，要 ≥1）‖ 中心被邻枚的盘压住、按"选中者落点落在它自己命中盘里"判过的 ' + nOcc
        + ' 枚 ‖ 为"位图 ≠ CSS 盒"重配过 ' + nSETTLE + ' 次' };
  }
  var rt1 = roundTrip(function () { st.mode = 'map'; st.elev = 1; draw(); });
  T('指针往返（立体地图 · 屏幕上下端 + F 两端 + 一枚冠军）：按**画出来的环**派发真点击，选中的必须是它自己', rt1.ok, rt1.msg);
  /* §E430 用户裁定删除：这条腿的派发点是按"环心"算的，而三维态下环心与命中表差 2px（实测 (659,225) vs scr (660,227)）
   *   ⇒ 它测的是"我算出来的点"而不是"用户点下去会怎样"；用户手动验过**指针往返没有问题**。
   *   立体的那条仍在跑（§E449 改名成"屏幕上下端 + F 两端 + 一枚冠军"），保留覆盖。 */
  /* ===== §E464 那 584 枚共父必须解析到图上一枚真节点（这条钉的是"别再退回那个锚"）=====
   *   背景：§E314 判过「盘上无实体」，§E442 因此造了一颗灰菱形锚 + 467 条雾边。两边都错在同一台仪器的口径：
   *   父指针记的是**嵌入成 v7 之后**那份数组的指纹，而检索只按"文件里那份数组"的哈希算 ⇒ 所有 pre-v7 包隐身。
   *   现在 lineage.mjs 一枚包同时索引两个身份，584 枚的父解析到 SLOT-e379c62c（标签 v1.3.57，实体 = champion-5p-v1.3.58.bak）。*/
  (function () {
    var bi = nOf('SLOT-e379c62c'), nb = 0, nbVis = 0;
    for (var q4 = 0; q4 < N; q4++) { if (P[q4].pof === 'SLOT-e379c62c') { nb++; if (VIS[q4]) nbVis++; } }
    T('那 584 枚共父要解析到图上一枚真节点（SLOT-e379c62c = v1.3.57），不许再退回「RUNNER-BASE 锚 + 灰雾边」',
      bi >= 0 && nb >= 400 && NRBASE === 0 && !!P[bi].sv,
      '父边收到 SLOT-e379c62c 的 ' + nb + ' 枚（当下可见 ' + nbVis + '）‖ 靶节点在图上=' + (bi >= 0 ? '是（' + P[bi].id + ' 标签 ' + (P[bi].sv || '无版本') + '）' : '否')
        + ' ‖ 仍然解析不到实体的父锚 ' + NRBASE + ' 枚（要 0）');
  })();
  /* ===== §E467 连线密度对数叠加：拿"固定 alpha 那一版"当对照组，三帧互比 =====
   *   用户 10-08：「线连太多了之后还是有点太糊了，调整一下透明度或者考虑一下连线透明度叠加时使用对数叠加。」
   *   这条量的不是"有没有画线"，是**扇根那块板有没有被拆开**：
   *   ① 窗内"到顶"（墨 ≥200）的像素数要塌到固定 alpha 的 40% 以下 —— 那就是"板"本身；
   *   ② 窗内"有墨"（≥6）的像素数不能跟着塌（≥ 50%）—— 否则是"把线擦没了"而不是"压淡了"。
   *   两条一起才叫"能数清几条"：单独 ① 可以被"整条不画"骗过去，单独 ② 可以被"照旧画满"骗过去。
   *   ⚠ 判据**不拿"窗内最亮像素"当标准**（第一版这么写过，量出来 221→218 直接假红）：
   *     那块窗 ±40px 里必然穿过几条疏尾边，它们本来就该保持全 alpha —— "最亮"量的恰好是不该变的那个东西。
   *     改成数"到顶像素有几个"才是"板"的直测。三帧都带 NOPTS=1（一枚点都不画），判完立刻还原并补一帧。 */
  (function () {
    var SN = { elev: st.elev, yaw: st.yaw, pit: st.pit, tX: st.tX, tY: st.tY, tKx: st.tKx, tKy: st.tKy,
      edges: st.edges, color: st.color, labels: st.labels, mode: st.mode, elaw: st.elaw };
    function grab() { try { return g.getImageData(0, 0, cv.width, cv.height).data; } catch (E8) { return null; } }
    st.mode = 'tree'; st.elev = 0; st.yaw = FLAT.yaw; st.pit = FLAT.pit;
    st.tX = 0; st.tY = 0; st.tKx = 1; st.tKy = 1;
    /* §E673：这条判据量的是**旧法律内部的 A/B**（密度律帧 vs 固定 alpha 帧），所以它自己钉住 attr 档来跑 ——
     *   默认换成 log 之后两帧会变成同一张图（那不是"压不住板"，是"这条判据够不到新法律"），
     *   让它恒红或恒绿都是假信号；新法律的覆盖由下面那条 §E673 判据负责。 */
    st.elaw = 'attr';
    st.edges = 'all'; st.color = 'fam'; st.labels = 'none'; NOPTS = 1;
    ELOG = 1; draw();
    var hub = EDGR.hub, hn = EDGR.hubn, amin = EDGR.amin, amax = EDGR.amax, nE = EDGR.n;
    st.edges = 'off'; draw(); var d0 = grab();
    st.edges = 'all'; ELOG = 1; draw(); var dL = grab();
    ELOG = 0; draw(); var dF = grab();
    var satL = 0, satF = 0, covL = 0, covF = 0, ceilL = 0, ceilF = 0, R = Math.round(40 * devicePixelRatio);
    if (d0 && dL && dF && hub) {
      var x0 = Math.max(0, Math.round(hub[0]) - R), x1 = Math.min(cv.width - 1, Math.round(hub[0]) + R);
      var y0 = Math.max(0, Math.round(hub[1]) - R), y1 = Math.min(cv.height - 1, Math.round(hub[1]) + R);
      for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) {
        var o = (yy * cv.width + xx) * 4;
        var iL = Math.max(Math.abs(dL[o] - d0[o]), Math.abs(dL[o + 1] - d0[o + 1]), Math.abs(dL[o + 2] - d0[o + 2]));
        var iF = Math.max(Math.abs(dF[o] - d0[o]), Math.abs(dF[o + 1] - d0[o + 1]), Math.abs(dF[o + 2] - d0[o + 2]));
        if (iL > satL) satL = iL; if (iF > satF) satF = iF;
        if (iL >= 6) covL++; if (iF >= 6) covF++;
        if (iL >= 200) ceilL++; if (iF >= 200) ceilF++; } }
    for (var kk in SN) st[kk] = SN[kk];
    ELOG = 1; NOPTS = 0;
    recomputeVIS(); draw();   /* 还原 + 补一帧：后面还有读像素的判据，不许看到一张"只有边"的画布 */
    var _boardName = '连线太糊这条要真被压下去：扇根那块「板」的到顶像素必须塌掉一大截，而「有墨的像素」不能跟着塌（密度律 vs 固定 alpha，三帧互比）';
    /* 10-21 订正：窄窗口态只有 94 条边，这块窗里"到顶"像素只有 11 个 ⇒ 对照组本身不够 20，判据的文义
     *   是"这块窗根本没板可言"（原判词自己写着）。那不是断口/压不住，是**量具够不到** ⇒ 判不动并印理由。
     *   全范围态（出厂/四视图）到顶像素远大于 20，这条照旧有牙。 */
    var _boardWhy = !(d0 && dL && dF && hub) ? '取不到三帧像素'
      : (ceilF < 20 ? '这个窗口里没有板可量（固定 alpha 到顶像素 ' + ceilF + ' < 20 ‖ 全图 ' + nE + ' 条边，最密那一格压着 ' + hn + ' 条线）' : '');
    if (_boardWhy) { TS(_boardName, _boardWhy); } else {
    T(_boardName,
      ceilL <= ceilF * 0.4 && covL >= covF * 0.5,
      '窗 = 最密那一格 ±40 CSS px（那一格压着 ' + hn + ' 条线 ‖ 全图 ' + nE + ' 条边，一条一次 stroke）‖ 整条 alpha '
        + amax.toFixed(3) + '~' + amin.toFixed(3) + ' ‖ **到顶**（墨 ≥200）的像素 固定 alpha ' + ceilF + ' → 对数 ' + ceilL
        + '（要 ≤ 40%，且对照组本身要 ≥20 个 —— 不然这块窗根本没板可言）‖ 有墨（≥6）像素 ' + covF + ' → ' + covL + '（要 ≥ 50%）'
        + ' ‖ 参考：窗内最亮像素 ' + satF + ' → ' + satL + '（这条不拿它当判据：疏尾那条本来就该亮）');
    }
  })();
  /* ===== §E467b 一条线**一路上不许断**（用户 10-08 10:5x 否掉上一版的原话：「现在线条重合的部分反而出现了中断」）=====
   *   上一版把每条边切成 8 段按密度分桶，同一条线在不同段上以不同 alpha 落笔 ⇒ 断口。
   *   这条判据不读代码结构（"我是不是分了桶"数组自己算自己 = 永远绿），它读**画面上有没有墨**：
   *   沿探针边取 40 个点，每点在 3×3 邻域里问一句"这儿有没有线"；**连续 ≥3 点没墨**才叫断口
   *   （单个孤立点是抗锯齿噪声，实测地板 alpha=.030 的线上会撞到 1/480 —— 拿它当断口会把判据磨成"永远红"）。
   *   ⚠ 与上一条共用同一套钉法：mode=tree、平面、labels 关、NOPTS=1（点与名字都不许混进差里）。 */
  (function () {
    var SN2 = { elev: st.elev, yaw: st.yaw, pit: st.pit, tX: st.tX, tY: st.tY, tKx: st.tKx, tKy: st.tKy,
      edges: st.edges, color: st.color, labels: st.labels, mode: st.mode };
    function grab2() { try { return g.getImageData(0, 0, cv.width, cv.height).data; } catch (E9) { return null; } }
    st.mode = 'tree'; st.elev = 0; st.yaw = FLAT.yaw; st.pit = FLAT.pit;
    st.tX = 0; st.tY = 0; st.tKx = 1; st.tKy = 1;
    st.edges = 'all'; st.color = 'fam'; st.labels = 'none'; NOPTS = 1; ELOG = 1;
    /* 步长要**按当下的边数算**（先空跑一帧拿 EDGR.n）：写死 60 在出厂态（726 条）取到 12 条探针，
     *   而 #flo=0.3 那一态只剩 184 条 ⇒ 只收到 4 条，红的是"探针不够"不是"线断了"。
     *   分母必须用 PROBE_MAX（与上面收集探针的那道上限同一个数）：11-06 只把这里改成 48、上限还留 24，
     *   结果是"抽中的 24 条挪到前半段"，稀疏格采样点从 10 掉到 4 —— 量具没加密，只是换了抽样范围。 */
    EPROBE = 0; draw(); var nEd = EDGR.n;
    var strd = Math.max(1, Math.round(nEd / PROBE_MAX)); EPROBE = strd; draw(); var pb = EDGR.probe.slice();
    var amin2 = EDGR.amin, amax2 = EDGR.amax;
    var dOn = grab2();
    st.edges = 'off'; draw(); var dOff = grab2();
    for (var kk2 in SN2) st[kk2] = SN2[kk2];
    EPROBE = 0; ELOG = 1; NOPTS = 0; recomputeVIS(); draw();
    var nBad = 0, nS = 0, nP = 0, runMax = 0, worst = '', spInk = [], spInk2 = [], spInk3 = [];
    if (dOn && dOff) for (var z = 0; z < pb.length; z++) { var pts = pb[z].pts, run = 0, rmx = 0;
      for (var u2 = 0; u2 < pts.length; u2 += 3) {
        var px2 = Math.round(pts[u2]), py2 = Math.round(pts[u2 + 1]), den2 = pts[u2 + 2]; nS++;
        /* 取 3×3 邻域里的**最大**墨：一条 1px 抗锯齿线会把墨分到相邻两行，
         *   按"恰好那一个像素"读会把好线误判成断口（实测 alpha=.030 的线峰值墨只有 6.6，四邻一分就掉到 3 以下）。
         *   "这儿有没有线"这件事本来就该按邻域问，不是按一个像素问。 */
        var ik2 = 0;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var qx2 = px2 + dx, qy2 = py2 + dy;
          if (qx2 < 0 || qy2 < 0 || qx2 >= cv.width || qy2 >= cv.height) continue;
          var o2 = (qy2 * cv.width + qx2) * 4;
          var ik = Math.max(Math.abs(dOn[o2] - dOff[o2]), Math.abs(dOn[o2 + 1] - dOff[o2 + 1]), Math.abs(dOn[o2 + 2] - dOff[o2 + 2]));
          if (ik > ik2) ik2 = ik; }
        /* "中断"的操作性定义 = **连续 3 个采样点以上没墨**（一条边 40 个点，3 个连着 = 线长的 7% 看不见，那才叫断口）。
         *   单个孤立点没墨是抗锯齿/取整的噪声，拿它当断口会把判据磨成"永远红"。 */
        if (ik2 < 3) { run++; if (run > rmx) rmx = run; } else run = 0;
        if (den2 <= 8) spInk.push(ik2); else if (den2 <= 32) spInk2.push(ik2); else spInk3.push(ik2); }   /* 分两档：d=1 才是"单根线"，d=2~3 已经在小堆里 */
      if (rmx > runMax) { runMax = rmx; worst = pb[z].id + '（中段 alpha ' + pb[z].al.toFixed(3) + '）最长连续没墨 ' + rmx + ' 个点'; }
      if (rmx >= 3) nBad++; }
    nP = pb.length;
    T('沿一条边走一圈不许有断口（§E467a 那一版把边切成不同 alpha 的段，重合处肉眼看得见中断 ‖ 断口 = 连续 ≥3 个采样点没墨 ‖ §E555：**只探实线**，虚线按设计每 4px 留白，量它等于量虚线自己的间隔）',
      !!dOn && !!dOff && nP >= 6 && nBad === 0,
      '当下 ' + nEd + ' 条边 ⇒ 每 ' + strd + ' 条留一条，收到探针 ' + nP + ' 条 × 40 个采样点 = ' + nS + ' 点 ‖ 有断口的边 ' + nBad + ' 条（要 0）‖ 全组最长连续没墨 ' + runMax + ' 个点'
        + (worst ? ' ‖ 例：' + worst : '') + (dOn && dOff ? '' : ' ‖ 取不到两帧像素'));
    /* §E467c 第二条：埋在堆里可以淡，**真正独处的那一段必须看得见**。上一版整条边取一个均值 ⇒
     *   一条长线只要蹭到扇根那一格，整条（包括它自己那段空地）被拉到地板 alpha .03 = 6.6 墨，肉眼等于没有。 */
    function med(a5) { if (!a5.length) return -1; var b5 = a5.slice().sort(function (x, y) { return x - y; }); return b5[b5.length >> 1]; }
    var m1 = med(spInk), m23 = med(spInk2);
    T('空地上的单根线必须看得见（探针里"所在格子只压着 ≤8 条线"那些采样点，中位墨要 ≥30 = 满量程 221 的 14%）',
      !!dOn && !!dOff && spInk.length >= 12 && m1 >= 30,
      'd≤8 的采样点 ' + spInk.length + ' 个 ‖ 中位墨 ' + m1 + ' ‖ 参考 d=9~32 的 ' + spInk2.length + ' 个中位墨 ' + m23 + ' ‖ d>32 的 ' + spInk3.length + ' 个中位墨 ' + med(spInk3));
  })();
  /* ===== §E469 平移/旋转时，一条线的 alpha 不许变（用户 10-08 11:3x：「这个版本整体不错，不过在平移旋转时会有抽搐」）=====
   *   根因是我自己那套法律的形式：密度格子按**画布坐标**取整（floor(y/EGRID)），平移 1px 就可能整体换格 ⇒
   *   同一条线的 alpha 离散跳档（实测中位跳幅见下面这条的读数），肉眼就是抽搐。旋转同理，而且更凶。
   *   判据读的是"同一条边在两个视图下的 alpha 差"，不读像素（像素上还有别的线压着，量不出这一条自己跳了多少）。
   *   当时它钉的是还没做的事：把"压暗"从"每条线的属性"搬到"像素累加之后"
   *     （离屏累加 + Reinhard/对数色调映射，用户转的 gemini 方案）⇒ 每条线的属性绝对静态，抽搐从根上消失。
   *   ⚑ **这条今天不红了**（10-20 实测 attr 档 93 PASS / 0 FAIL）：§E469 之后密度网格已搬到**纸面坐标**（见上面 EL.push 里那段 pap），
   *     换视图不再整体换格 ⇒ 它钉的"alpha 不许随平移/缩放/旋转跳档"已经成立。
   *   §E673 又补一层：默认法律换成 log（每条线**静态属性** + 累加之后压缩）⇒ 这一档下 al5 恒等，这条判据**没有牙**，
   *     所以它自己钉住 attr 档跑（测它写得那套法律），新法律的牙在下面那条 §E673 判据上。 */
  (function () {
    var SN3 = { elev: st.elev, yaw: st.yaw, pit: st.pit, tX: st.tX, tY: st.tY, tKx: st.tKx, tKy: st.tKy,
      edges: st.edges, color: st.color, labels: st.labels, mode: st.mode, elaw: st.elaw };
    st.elaw = 'attr';
    st.mode = 'tree'; st.elev = 0; st.yaw = FLAT.yaw; st.pit = FLAT.pit;
    st.tX = 0; st.tY = 0; st.tKx = 1; st.tKy = 1; st.edges = 'all'; st.color = 'fam'; st.labels = 'none';
    NOPTS = 1; ELOG = 1; EPROBE = Math.max(1, Math.round(EDGR.n / PROBE_MAX));
    draw(); var A0p = EDGR.probe.slice();
    st.tX = -3 * devicePixelRatio; draw(); var A1p = EDGR.probe.slice();
    st.tKx = 1.03; draw(); var A2p = EDGR.probe.slice();
    st.elev = 1; st.yaw = FLAT.yaw + 0.05; draw(); var A3p = EDGR.probe.slice();
    for (var kk3 in SN3) st[kk3] = SN3[kk3];
    EPROBE = 0; NOPTS = 0; recomputeVIS(); draw();
    function dmax(P0, P1) { var m = 0, ex = '';
      for (var q = 0; q < Math.min(P0.length, P1.length); q++) { var a5 = P0[q].al5, b5 = P1[q].al5;
        for (var w = 0; w < 5; w++) { var dv = Math.abs(a5[w] - b5[w]); if (dv > m) { m = dv; ex = P0[q].id + ' ' + a5[w].toFixed(3) + '→' + b5[w].toFixed(3); } } }
      return [m, ex]; }
    var dP = dmax(A0p, A1p), dZ = dmax(A0p, A2p), dR = dmax(A0p, A3p);
    T('平移/缩放/旋转一条线的 alpha 不许变（§E469 根因 = 密度取在屏幕空间网格里 ⇒ 换格就跳档；§E673 起这条钉在 attr 档跑）',
      A0p.length >= 6 && dP[0] <= 0.02 && dZ[0] <= 0.02 && dR[0] <= 0.02,
      '探针 ' + A0p.length + ' 条边 × 5 个位置 ‖ 平移 3px 最大跳幅 ' + dP[0].toFixed(3) + (dP[1] ? '（' + dP[1] + '）' : '')
        + ' ‖ 缩放 ×1.03 ' + dZ[0].toFixed(3) + (dZ[1] ? '（' + dZ[1] + '）' : '')
        + ' ‖ 立体偏航 +0.05rad ' + dR[0].toFixed(3) + (dR[1] ? '（' + dR[1] + '）' : '') + '（三条都要 ≤0.02）');
  })();
  /* ===== §E673 新默认法律（像素累加 + 对数表）自己得有一条判据 =====
   *   四个条件缺一条就红，各挡一种"看不见的死法"：
   *   ① 累加器真被涂到（inked > 0）—— 挡"忘了合成 / 合成到别处"：那样画面上根本没有线，而其余判据一条都不会红；
   *   ② 与 attr 帧**确有差别**（差 ≥6 墨的像素数 > 0）—— 挡"新法律写成空转，两档同一张图"（这正是 §E467 那条在 log 档失效的形状）；
   *   ③ 扇根那块"到顶"像素数不许超过 attr 的 1.35 倍 —— 挡"把板又堆回去"；
   *   ④ "有墨"像素数 ≥ attr 的 60% —— 挡"把线整个擦没"。
   *   ⚑  为什么是"≤1.35 倍"而不是"必须更少"：**真累加只会让堆变深**（旧法律那种"堆比单线还淡"是靠压每条线的属性换来的，
   *      累加律做不到那件事），所以这条钉的是"变深要有界"。读数由判据自己印，不抄在文案里。 */
  (function () {
    var SN4 = { elev: st.elev, yaw: st.yaw, pit: st.pit, tX: st.tX, tY: st.tY, tKx: st.tKx, tKy: st.tKy,
      edges: st.edges, color: st.color, labels: st.labels, mode: st.mode, elaw: st.elaw };
    function grab4() { try { return g.getImageData(0, 0, cv.width, cv.height).data; } catch (E9) { return null; } }
    st.mode = 'tree'; st.elev = 0; st.yaw = FLAT.yaw; st.pit = FLAT.pit;
    st.tX = 0; st.tY = 0; st.tKx = 1; st.tKy = 1; st.edges = 'all'; st.color = 'fam'; st.labels = 'none'; NOPTS = 1;
    ELOG = 1; st.elaw = 'attr'; draw();
    var hubA = EDGR.hub, hnA = EDGR.hubn, dAttr = grab4();
    st.elaw = 'log'; draw(); var dLog = grab4(), inked = EDGR.inked;
    var sLift = EDGR.shortLiftMax, lLift = EDGR.longLiftMax, cLift = EDGR.capS;
    st.edges = 'off'; draw(); var dOff4 = grab4();
    for (var k5 in SN4) st[k5] = SN4[k5];
    NOPTS = 0; recomputeVIS(); draw();
    var ceilA = 0, ceilL = 0, covA = 0, covL = 0, dif = 0, R5 = Math.round(40 * devicePixelRatio);
    if (dAttr && dLog && dOff4 && hubA) {
      var x5 = Math.max(0, Math.round(hubA[0]) - R5), x6 = Math.min(cv.width - 1, Math.round(hubA[0]) + R5);
      var y5 = Math.max(0, Math.round(hubA[1]) - R5), y6 = Math.min(cv.height - 1, Math.round(hubA[1]) + R5);
      for (var yy5 = y5; yy5 <= y6; yy5++) for (var xx5 = x5; xx5 <= x6; xx5++) { var o5 = (yy5 * cv.width + xx5) * 4;
        var iA = Math.max(Math.abs(dAttr[o5] - dOff4[o5]), Math.abs(dAttr[o5 + 1] - dOff4[o5 + 1]), Math.abs(dAttr[o5 + 2] - dOff4[o5 + 2]));
        var iL = Math.max(Math.abs(dLog[o5] - dOff4[o5]), Math.abs(dLog[o5 + 1] - dOff4[o5 + 1]), Math.abs(dLog[o5 + 2] - dOff4[o5 + 2]));
        var iD = Math.max(Math.abs(dAttr[o5] - dLog[o5]), Math.abs(dAttr[o5 + 1] - dLog[o5 + 1]), Math.abs(dAttr[o5 + 2] - dLog[o5 + 2]));
        if (iA >= 200) ceilA++; if (iL >= 200) ceilL++;
        if (iA >= 6) covA++; if (iL >= 6) covL++;
        if (iD >= 6) dif++; } }
    T('§E673 新默认法律（#elaw=log）有牙：累加器真被涂到 ‖ 与旧法律确有差别 ‖ 扇根变深要有界且不擦没',
      inked > 0 && dif > 0 && covL >= 0.6 * covA && ceilL <= 1.35 * ceilA + 2,
      '累加器涂到 ' + inked + ' 格（要 >0）‖ 与 attr 帧差别像素 ' + dif + '（要 >0）‖ 扇根窗 ±40px（那格压 ' + hnA + ' 条）'
        + '到顶 attr ' + ceilA + ' → log ' + ceilL + '（线 ≤1.35×）‖ 有墨 ' + covA + ' → ' + covL + '（线 ≥60%）');
    T('谱系连线拱高按距离自适应且封顶：近邻不拉尖拱 ‖ 超长连线不爆表',
      cLift > 0 && sLift <= 9 * devicePixelRatio && lLift > sLift && lLift <= cLift + 0.01 && lLift <= 110 * devicePixelRatio + 0.01,
      '近邻(≤12px)最大控制点抬升 ' + (sLift / devicePixelRatio).toFixed(2) + 'px（线 ≤9px）‖ 全图最大抬升 '
        + (lLift / devicePixelRatio).toFixed(2) + 'px ‖ 封顶 ' + (cLift / devicePixelRatio).toFixed(2) + 'px');
  })();
  /* ===== §E466 家族行序必须与"这一行真显示的那些枚"的训练时刻同向 =====
   *   用户 10-08：「怎么有几个后期的点飞到家族 1 去了，是不是哪里写错了」—— 写错的地方在 lineage.mjs 的聚类：
   *   16 枚旧槽位冠军（不是训练产物）一起进了聚类，其中 SLOT-6ed47e18（09-09）与 E59/BIG 那批"配置字段全空"的类
   *   签名逐字相同 ⇒ **整类被这一枚拖到第 2 行**，于是 09-27/10-02 的 12 枚显示在"最早那一批"那一行。
   *   ⚠ 判据不许读 fams 数组自己（数组自己算自己 = 永远绿，§E44x 记过这一族），要读**每行真显示的那些枚的时刻**；
   *     零散那一行按定义就是混装，不套这条序。 */
  (function () {
    var byF = {};
    for (var i8 = 0; i8 < N; i8++) { var d8 = P[i8], tv8 = Date.parse(d8.ts); if (!isFinite(tv8)) continue;
      var f8 = d8.famTop ? 0 : d8.fam; if (f8 === undefined || f8 === null || f8 === '') continue;
      (byF[f8] || (byF[f8] = [])).push(tv8); }
    var rows8 = Object.keys(byF).map(Number).sort(function (a, b) { return a - b; });
    var st8 = rows8.map(function (f) { var a = byF[f].slice().sort(function (x, y) { return x - y; });
      return { f: f, n: a.length, min: a[0] }; });
    var bad8 = [], nSlotOut = 0, nBadFam0 = 0;
    for (var k8 = 1; k8 < st8.length; k8++) { var cu = st8[k8], pv = st8[k8 - 1];
      if (cu.f === 0 || /零散/.test(String(FAMLAB[cu.f] || '')) || /零散/.test(String(FAMLAB[pv.f] || ''))) continue;
      if (cu.min < pv.min) bad8.push('行 ' + cu.f + ' 最早 ' + new Date(cu.min).toISOString().slice(5, 10)
        + ' 早于行 ' + pv.f + ' 的 ' + new Date(pv.min).toISOString().slice(5, 10)); }
    for (var j8 = 0; j8 < N; j8++) {
      if (String(P[j8].id).indexOf('SLOT-') === 0 && !P[j8].famTop && P[j8].fam) nSlotOut++;
      if (!P[j8].old && (!P[j8].fam || P[j8].fam <= 0)) nBadFam0++;
    }
    T('家族行序要与"这一行真显示的那些枚"的训出时刻同向，且旧槽位冠军与普通包各自归位不混入 fam 0（§E466）',
      bad8.length === 0 && nSlotOut === 0 && nBadFam0 === 0,
      st8.length + ' 行 ‖ 序违规 ' + bad8.length + ' 条' + (bad8.length ? '：' + bad8.slice(0, 4).join(' ‖ ') : '')
        + ' ‖ 落在家族 0 之外的旧槽位冠军 ' + nSlotOut + ' 枚（要 0）‖ 误入家族 0/缺家族号的非旧包 ' + nBadFam0 + ' 枚（要 0）‖ 头三行 '
        + st8.slice(0, 3).map(function (s) { return s.f + '：n' + s.n + ' ‖ 最早 ' + new Date(s.min).toISOString().slice(5, 10); }).join(' '));
  })();
  /* ===== §E462 拖动手本身要有判据 =====
   *   三块浮层各拖一次：① 真的落在拖到的地方（不是"看着动了"）；② 拖不出画面（夹取）；③ 双击回得到出厂位；
   *   ④ 图例拖过之后，图例里那根窗口轴的两个柄**还抓得住** —— 两者都听 pointerdown，这是最容易互相抢的一处。*/
  (function () {
    var SNF = { lgPos: st.lgPos, cardPos: st.cardPos, sidePos: st.sidePos };
    var wr = document.getElementById('wrap'), dBad = [];
    function relOf(el) { var a = el.getBoundingClientRect(), b = wr.getBoundingClientRect(); return [a.left - b.left, a.top - b.top]; }
    function dragTo(el, x, y) { var b = wr.getBoundingClientRect(), r = el.getBoundingClientRect();
      /* 按下点取元素左上角往里 5px（避开边缘），所以 move 的目标要**加上这 5px**，
       *   否则"拖到 (x,y)"实际落在 (x-5,y-5) —— 第一版就是这么量出 -65/+115 这种 5px 系统差的。 */
      el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: r.left + 5, clientY: r.top + 5 }));
      window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: b.left + x + 5, clientY: b.top + y + 5 }));
      window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: b.left + x + 5, clientY: b.top + y + 5 })); }
    /* §E462 这条要钉住**默认布局**再拖：从 #lgpos=40,300 这类深链进来时，图例已经贴到左缘，
     *   再往左拖 60px 会被夹取挡住 ⇒ 量出来的是夹取，不是拖动（实测 delta -40 而不是 -60）。
     *   夹取本身由下面那一发 99999 单独判，两件事分开记。*/
    st.lgPos = st.cardPos = st.sidePos = null;
    floatApply(document.getElementById('legend'), 'lgPos'); floatApply(document.getElementById('card'), 'cardPos');
    floatApply(document.getElementById('side'), 'sidePos');
    var LG = document.getElementById('legend'), CD = document.getElementById('card'), SD = document.getElementById('side');
    st.side = true; paintSide(); st.sel = st.sel || P[0].id; paintCard();
    var L0 = relOf(LG);
    dragTo(LG, L0[0] - 60, L0[1] + 80);
    var L1 = relOf(LG);
    if (Math.abs((L1[0] - L0[0]) + 60) > 4 || Math.abs((L1[1] - L0[1]) - 80) > 4)
      dBad.push('图例拖 (-60,+80) 之后实际走了 (' + Math.round(L1[0] - L0[0]) + ',' + Math.round(L1[1] - L0[1]) + ')');
    dragTo(LG, 99999, 99999);
    var L2 = relOf(LG);
    if (L2[0] + LG.offsetWidth > wr.clientWidth + 2 || L2[1] + LG.offsetHeight > wr.clientHeight + 2)
      dBad.push('往死里拖没夹住：落在 (' + Math.round(L2[0]) + ',' + Math.round(L2[1]) + ')，块 ' + LG.offsetWidth + '×' + LG.offsetHeight
        + '，画面 ' + wr.clientWidth + '×' + wr.clientHeight);
    /* 拖完轴还得能用：按**画出来的下沿柄**按下去拖一格，st.flo 必须动 */
    var AX = document.getElementById('winax');
    if (!AX) dBad.push('拖过图例之后窗口轴不见了');
    else { var lgBefore = relOf(LG), ar = AX.getBoundingClientRect(), f0 = st.flo, yOf = function (f) { return ar.top + (1 - f) * ar.height; };
      AX.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: ar.left + ar.width / 2, clientY: yOf(f0) }));
      window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: ar.left + ar.width / 2, clientY: yOf(Math.min(0.99, f0 + 0.12)) }));
      window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
      if (Math.abs(st.flo - (f0 + 0.12)) > 0.03) dBad.push('图例拖过之后轴柄不接了：flo ' + f0.toFixed(3) + ' → ' + st.flo.toFixed(3) + '（该到 ' + (f0 + 0.12).toFixed(3) + '）');
      /* ⚠ 只判「轴还接得住」没有牙（红测实测：把让开轴那句拆掉，轴照样能用，症状是拖柄时整块图例跟着跑）。
        所以这一条必须判图例没动 —— 那才是用户会看见的坏法。*/
      var lgAfter = relOf(LG);
      if (Math.abs(lgAfter[0] - lgBefore[0]) + Math.abs(lgAfter[1] - lgBefore[1]) > 1)
        dBad.push('拖窗口轴的柄把整块图例也拖走了 (' + Math.round(lgBefore[0]) + ',' + Math.round(lgBefore[1])
          + ') → (' + Math.round(lgAfter[0]) + ',' + Math.round(lgAfter[1]) + ') ⇒ 轴那一下没让开');
      setWin(SNF.flo === undefined ? 0 : 0, 1); }
    /* 卡与侧栏也各拖一次（它们才是盖住数据最多的两块） */
    var C0 = relOf(CD); dragTo(CD, C0[0] + 120, Math.max(8, C0[1] - 90)); var C1 = relOf(CD);
    if (Math.abs((C1[0] - C0[0]) - 120) > 4) dBad.push('选中卡拖 +120 实际走 ' + Math.round(C1[0] - C0[0]));
    var S0 = relOf(SD); dragTo(SD, Math.max(8, S0[0] - 200), S0[1] + 40); var S1 = relOf(SD);
    if (Math.abs((S1[0] - S0[0]) + 200) > 4) dBad.push('冠军序列拖 -200 实际走 ' + Math.round(S1[0] - S0[0]));
    /* 双击复位 */
    LG.dispatchEvent(new PointerEvent('dblclick', { bubbles: true }));
    if (st.lgPos !== null) dBad.push('双击图例没复位（st.lgPos 还是 ' + JSON.stringify(st.lgPos) + '）');
    CD.dispatchEvent(new PointerEvent('dblclick', { bubbles: true })); SD.dispatchEvent(new PointerEvent('dblclick', { bubbles: true }));
    st.lgPos = SNF.lgPos; st.cardPos = SNF.cardPos; st.sidePos = SNF.sidePos;
    floatApply(LG, 'lgPos'); floatApply(CD, 'cardPos'); floatApply(SD, 'sidePos');
    st.side = SNF.sidePos === undefined && SNF.lgPos === undefined ? st.side : st.side;
    /* ===== §E557 两条新腿：悬停卡不许出视口 ‖ 家族配色要"临近号 = 临近色"还分得开 =====
     *   都是"改完必须能自己喊"的那种：不靠人把鼠标挪到角落看一眼，也不靠肉眼扫一遍色板。 */
    (function () {
      var VW = 1600, VH = 900, bad = [], nCases = 0;
      var PTS = [[VW - 30, VH - 20], [VW - 30, 20], [30, VH - 20], [VW / 2, VH / 2], [VW - 6, VH - 6], [6, 6]];
      var SIZES = [[420, 260], [640, 120], [180, 700], [300, 200]];   /* 明细卡实际会有的几种体型（pre 排版 ⇒ 宽由文案决定）*/
      for (var pi = 0; pi < PTS.length; pi++) for (var si = 0; si < SIZES.length; si++) {
        var w = SIZES[si][0], h = SIZES[si][1], pt = PTS[pi];
        var r = tipPlace(pt[0], pt[1], w, h, VW, VH); nCases++;
        if (r[0] < 0 || r[1] < 0 || r[0] + w > VW || r[1] + h > VH)
          bad.push('指针(' + pt[0] + ',' + pt[1] + ') 卡 ' + w + 'x' + h + ' ⇒ 落在 (' + r[0] + ',' + r[1] + ') 溢出');
      }
      /* 卡片比视口还大时不可能整张放下 —— 那种情况只许它**贴左上**（内容至少从头读起），不许跑到右下去 */
      var big = tipPlace(VW - 10, VH - 10, VW + 200, VH + 200, VW, VH);
      if (!(big[0] === 8 && big[1] === 8)) bad.push('卡比视口大时没有贴左上，而是落在 (' + big[0] + ',' + big[1] + ')');
      T('悬停明细卡必须整张在视口内（§E557 用户：「点靠右下的时候会看不见」）—— 四个角 + 中心 × 四种卡尺 ' + nCases + ' 个组合',
        bad.length === 0, bad.slice(0, 3).join(' ‖ ') + (bad.length ? '' : ' ⇒ 右下放不下就翻面，再溢出就夹进视口'));
    })();
    (function () {
      /* 家族配色：从 GRP.col 里把 hsl() 解回来量，不重新算一遍（重算就是拿另一把尺自证）*/
      function parse(c) { var m = /^hsl\\((\\d+),(\\d+)%,(\\d+)%\\)$/.exec(c); return m ? [+m[1], +m[2], +m[3]] : null; }
      var ks = GRP.keys, n = ks.length, p = [], adjBad = [], monoBad = [], farBad = [];
      for (var i = 0; i < n; i++) { var q = parse(GRP.col[ks[i]]); if (!q) { adjBad.push('家族 ' + ks[i] + ' 的颜色不是 hsl() 形式：' + GRP.col[ks[i]]); q = [0, 0, 0]; } p.push(q); }
      if (n >= 10) {
        for (var j = 0; j + 1 < n; j++) {
          var dl = Math.abs(p[j][2] - p[j + 1][2]), ds = Math.abs(p[j][1] - p[j + 1][1]);
          if (!(dl >= 10 || ds >= 20)) adjBad.push('家族 ' + ks[j] + ' / ' + ks[j + 1] + ' 只差色相（Δ明度 ' + dl + ' ‖ Δ饱和 ' + ds + '）');
        }
        for (var k2 = 1; k2 < n; k2++) if (p[k2][0] <= p[k2 - 1][0]) monoBad.push('排名 ' + k2 + ' 的色相没有比上一家更走（' + p[k2 - 1][0] + ' → ' + p[k2][0] + '）');
        /* 同 (饱和,明度) 的两家只能靠色相分 ⇒ 必须差开 40° 以上（周期 6 ⇒ n=30 时是 72°）*/
        for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++)
          if (p[a][1] === p[b][1] && p[a][2] === p[b][2]) {
            var dh = Math.abs(p[a][0] - p[b][0]); dh = Math.min(dh, 360 - dh);
            if (dh < 40) farBad.push('家族 ' + ks[a] + ' / ' + ks[b] + ' 明度饱和都相同而色相只差 ' + dh + '°'); }
      } else monoBad.push('家族数只有 ' + n + ' ⇒ 这条测不到东西');
      T('家族配色要"临近家族号 = 临近色相"且相邻两家分得开（§E557 用户：「颜色已经非常多了，很容易搞混；要临近颜色对应临近家族」）',
        adjBad.length === 0 && monoBad.length === 0 && farBad.length === 0,
        n + ' 家 ‖ 色相不单调 ' + monoBad.length + ' 处（' + monoBad.slice(0, 2).join(' ‖ ') + '）‖ 相邻分不开 ' + adjBad.length +
        ' 处（' + adjBad.slice(0, 2).join(' ‖ ') + '）‖ 同明度饱和而色相差 <40° 的 ' + farBad.length + ' 对（' + farBad.slice(0, 2).join(' ‖ ') + '）');
    })();
    T('浮层可拖动：图例 / 选中卡 / 冠军序列各拖一次要真跟着走、拖不出画面、双击回出厂位，且图例拖过之后窗口轴那两个柄还接得住',
      dBad.length === 0, dBad.join(' ‖ ') || '三块都跟着走 ‖ 夹取生效 ‖ 双击复位 ‖ 轴柄仍接得住');
  })();
  /* ===== §E453 工具栏那几个控件：以前每一条判据都是"直接写 st 再画"，没有一条从**控件本身**走起 =====
   *   这笔账是 §E452 逼出来的：那条门写死 st.flo = 0.8，而 T 滑杆一动 F 分布就动 ——
   *   "滑杆 → st → 分布"这条链从来没被走过一遍，所以它断在哪儿都没人知道。
   *   下面三条按**真事件**点控件（dispatchEvent，不写 st），点完核两件事：st 跟上了 ‖ 画面/分布真的跟着变了。
   *   ⚠ 全部点完要把 st 与 DOM 两侧一起还原：只还原 st 的话用户回头看到的下拉会停在被点过的档位上
   *     （"控件写着 seed 而图是 fam"就是 §E371 那类两本账）。 */
  var SNAPI = { mode: st.mode, e: st.elev, labels: st.labels, color: st.color, edges: st.edges, batch: st.batch,
    T: st.T, size: st.size, q: st.q, side: st.side, sortBy: st.sortBy, bg: st.bg, flo: st.flo, fhi: st.fhi, ftab: st.ftab };
  var HIBK = {}; for (var hik in st.hi) HIBK[hik] = st.hi[hik];
  function fireEv(el, typ) { el.dispatchEvent(new Event(typ, { bubbles: true })); }
  var wireBad = [];
  var WSEL = [['color', st.color === 'arena' ? 'F' : 'arena'], ['labels', 'all'], ['batch', 'all'], ['edges', 'hash'], ['ftab', st.ftab === 'long' ? 'multi' : 'long']];
  for (var wi = 0; wi < WSEL.length; wi++) { var wid = WSEL[wi][0], wnt = WSEL[wi][1];
    var wel = document.getElementById(wid), wbk = wel.value;
    wel.value = wnt; fireEv(wel, 'change');
    if (st[wid] !== wnt) wireBad.push(wid + ' 选到「' + wnt + '」而 st.' + wid + ' = ' + st[wid]);
    wel.value = wbk; fireEv(wel, 'change');
    if (st[wid] !== wbk) wireBad.push(wid + ' 还原失败（st 是 ' + st[wid] + '，控件是 ' + wbk + '）'); }
  var loT0 = winLo(), r0 = dotR(P[0], 1), wT = document.getElementById('T'), bkT = wT.value;
  /* 11-06 夜修判据对象（在册旧账"T 滑杆与 F 值域脱钩"的真定性）：链路本身是通的——
   *   实测 winHi 0.817→1.119 跟着 T 走，而 winLo 不动的原因是**全库 S 的最小值 = 0**：
   *   下界被那枚 S=0 的点钉死（它的 F = Hp/100 + T·0 与 T 无关）⇒ "winLo 必须动"量的是一个
   *   T 不变量的量。改量**探针点**：任取一枚 S≠0 的点，它的 F 必须跟着 T 变——
   *   这才是"F = Hp/100 + T·S 与这根滑杆接通"的直接判据（FR/窗口都从 Fv 派生，探针动 ⇒ 全链通）。 */
  var tProbe = -1; for (var ti = 0; ti < N; ti++) { if (P[ti].S) { tProbe = ti; break; } }
  var fProbe0 = tProbe >= 0 ? Fv(P[tProbe]) : null;
  wT.value = '0.25'; fireEv(wT, 'input');
  if (Math.abs(st.T - 0.25) > 1e-9) wireBad.push('T 滑杆拖到 0.25 而 st.T = ' + st.T);
  if (tProbe < 0 || Math.abs(Fv(P[tProbe]) - fProbe0) < 1e-9) wireBad.push('st.T 动了但探针点的 F 一点没动'
    + '（F = ' + FLBL() + ' 与这根滑杆脱钩了 ‖ ' + (tProbe < 0 ? '全库 S 恒 0，探针找不到' : '探针 #' + tProbe + ' S=' + P[tProbe].S) + '）');
  var wS = document.getElementById('size'), bkS = wS.value;
  wS.value = '2'; fireEv(wS, 'input');
  if (Math.abs(st.size - 2) > 1e-9) wireBad.push('点大小滑杆拖到 2 而 st.size = ' + st.size);
  var r1 = dotR(P[0], 1);
  if (!(r1 > r0 * 1.5)) wireBad.push('st.size 翻倍而 dotR 没跟着长（' + r0.toFixed(2) + ' → ' + r1.toFixed(2) + '）');
  wS.value = bkS; fireEv(wS, 'input'); wT.value = bkT; fireEv(wT, 'input');
  T('工具栏接线：四个下拉与两根滑杆点下去必须真的改 st，且 T / 点大小要真的改动到画面',
    wireBad.length === 0, wireBad.join(' ‖ ') || ('下拉 ' + WSEL.length + ' 个 + 滑杆 2 根都接上了 ‖ 探针点(S≠0)的 F 随 T 已动 ‖ dotR ' + r0.toFixed(2) + ' → ' + r1.toFixed(2)));
  /* ② 搜索框：它的可观察效果只有两样 —— 匹配那几枚**上名字** + 在它们外面描一圈墨环（drawMap 里 11·st.size 那一圈）。
   *    所以判据也得读这两样，不能只信 st.q 变了。 */
  /* 片段从**当下看得见的那批点**里现找（4 字一段，优先命中 2~6 枚的那一段），不写死：
   *   上一版写死 ['bead','ring','new5',…]，§E440 去重之后命中数掉到 1 ⇒ 这条自己变成"没测到东西"；
   *   改成全库现找之后又在 #flo=0.60&fhi=0.70 下红一次 —— 那段「eco2」全库命中 6 枚，可当下窗内一枚都不在，
   *   于是"可见的匹配 0 枚"。这条测的是"搜索框把**图上看得见**的那几枚标出来"，取样就必须从看得见的里面取。 */
  var SNAPQ = { mode: st.mode, e: st.elev, labels: st.labels };
  st.mode = 'map'; st.elev = 0; st.labels = 'champ'; st.q = ''; recomputeVIS(); draw();
  var qFrag = '', qN = 0, QCH = 'abcdefghijklmnopqrstuvwxyz0123456789', QCNT = {}, QORD = [];
  for (var qi0 = 0; qi0 < N; qi0++) { if (!VIS[qi0] || !scr[qi0]) continue;
    var pid = String(P[qi0].id).toLowerCase();
    for (var po = 0; po + 4 <= pid.length; po++) { var pk = pid.slice(po, po + 4), okk = true;
      for (var pz = 0; pz < 4; pz++) if (QCH.indexOf(pk.charAt(pz)) < 0) { okk = false; break; }
      if (!okk) continue;
      if (QCNT[pk] === undefined) { QCNT[pk] = 0; QORD.push(pk); } QCNT[pk]++; } }
  for (var qo = 0; qo < QORD.length; qo++) { var ck = QCNT[QORD[qo]];
    if (ck >= 2 && ck <= 6 && ck > qN) { qN = ck; qFrag = QORD[qo]; } }
  if (qFrag === '') for (var qo2 = 0; qo2 < QORD.length; qo2++) if (QCNT[QORD[qo2]] === 1) { qN = 1; qFrag = QORD[qo2]; break; }
  var dQ0 = null, qBad = [];
  try { dQ0 = g.getImageData(0, 0, cv.width, cv.height).data; } catch (Eq) {}
  var wq = document.getElementById('q'); wq.value = qFrag; fireEv(wq, 'input'); draw();
  var dQ1 = null; try { dQ1 = g.getImageData(0, 0, cv.width, cv.height).data; } catch (Eq2) {}
  if (st.q !== qFrag) qBad.push('搜索框打了「' + qFrag + '」而 st.q = ' + JSON.stringify(st.q));
  var nLab = 0, nRing = 0, qVis = 0, rrq = 11 * st.size;
  for (var qi3 = 0; qi3 < N; qi3++) { var d3 = P[qi3]; if (String(d3.id).toLowerCase().indexOf(qFrag) < 0 || !scr[qi3] || !VIS[qi3]) continue;
    qVis++;
    var got3 = false;
    for (var lb3 = 0; lb3 < LAB.length; lb3++) if (LAB[lb3][4] === qi3) got3 = true;
    if (got3) nLab++;
    if (dQ0 && dQ1) { var cx3 = Math.round(scr[qi3][0]), cy3 = Math.round(scr[qi3][1]), nd = 0;
      for (var ax = -rrq - 3; ax <= rrq + 3; ax++) for (var ay = -rrq - 3; ay <= rrq + 3; ay++) {
        var rr2q = Math.sqrt(ax * ax + ay * ay); if (rr2q < rrq - 2 || rr2q > rrq + 2) continue;
        var oq = ((cy3 + ay) * cv.width + (cx3 + ax)) * 4; if (oq < 0) continue;
        if (dQ0[oq] !== dQ1[oq] || dQ0[oq + 1] !== dQ1[oq + 1] || dQ0[oq + 2] !== dQ1[oq + 2]) nd++; }
      if (nd >= 8) nRing++; } }
  if (qFrag === '' || qVis < 1) qBad.push('片段「' + qFrag + '」在当下这张图上数到 ' + qVis + ' 枚可见的匹配 ⇒ 这条没测到东西');
  else if (nLab < qVis) qBad.push('可见的匹配 ' + qVis + ' 枚只上了名字 ' + nLab + ' 枚（搜索框的作用就是把这几枚标出来）');
  if (dQ0 && dQ1 && qVis >= 1 && nRing < qVis) qBad.push('可见的匹配 ' + qVis + ' 枚里只有 ' + nRing + ' 枚周围真多出一圈墨环');
  if (!dQ0 || !dQ1) qBad.push('取不到两帧像素');
  wq.value = ''; fireEv(wq, 'input');
  st.mode = SNAPQ.mode; st.elev = SNAPQ.e; st.labels = SNAPQ.labels;
  T('搜索框：打一个包名片段，匹配那几枚必须真的被标出来（上名字 + 描一圈环，两帧之差为证）',
    qFrag !== '' && qBad.length === 0,
    (qFrag === '' ? 'id 堆里找不到命中 2~6 枚的 4 字片段 ⇒ 这条没测到东西' : '片段「' + qFrag + '」全库命中 ' + qN + ' 枚 ‖ 当下可见 ' + qVis + ' 枚 ‖ 上名字 ' + nLab + ' ‖ 描环 ' + nRing)
      + (qBad.length ? ' ‖ ' + qBad.join(' ‖ ') : ''));
  /* ③ 三个按钮：排序（1d 那张的横轴顺序真的换）、冠军序列（面板出现）、底色（连字色一起翻，深浅底上白字会看不见）*/
  var btnBad = [], wsort = document.getElementById('sortb'), sbk = st.sortBy;
  function idOf(i) { return (i >= 0 && P[i]) ? P[i].id : '(一枚都没有)'; }
  st.mode = '1d'; recomputeVIS(); draw();
  var leftA = -1, leftAx = 1e9;
  for (var li2 = 0; li2 < N; li2++) if (scr[li2] && VIS[li2] && scr[li2][0] < leftAx) { leftAx = scr[li2][0]; leftA = li2; }
  wsort.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  if (st.sortBy === sbk) btnBad.push('排序按钮点下去 st.sortBy 没翻（还是 ' + st.sortBy + '）');
  if (wsort.textContent.indexOf(st.sortBy === 'F' ? 'F 名次' : '训出时刻') < 0) btnBad.push('按钮文案没跟着改：' + wsort.textContent);
  recomputeVIS(); draw();
  var leftB = -1, leftBx = 1e9;
  for (var li3 = 0; li3 < N; li3++) if (scr[li3] && VIS[li3] && scr[li3][0] < leftBx) { leftBx = scr[li3][0]; leftB = li3; }
  if (leftA < 0 || leftB < 0) btnBad.push('两种排序下都找不到可比的落点（' + leftA + '/' + leftB + '）');
  else if (leftA === leftB) btnBad.push('两种排序下最左那枚是同一枚（' + idOf(leftA) + '）⇒ 这根按钮换了个文案没换图');
  wsort.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  var wbs = document.getElementById('bside'), sdk = st.side;
  wbs.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  if (st.side === sdk) btnBad.push('冠军序列按钮点下去 st.side 没翻');
  var sdv = document.getElementById('side').style.display;
  if (st.side && sdv === 'none') btnBad.push('st.side 开了但 #side 还藏着');
  if (!st.side && sdv !== 'none') btnBad.push('st.side 关了而 #side 还占着画面');
  wbs.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  /* 底色：这条不能拿"进入时的字色"当参照（深链 #bg=%23e6ebf5 进来时字色已经是浅底那份了），
   *   改成**两档各点一次互相比**，并且把语义也判掉：浅底上字必须比底暗、深蓝上字必须比底亮（否则就是"看不见字"）。 */
  var wsel = document.getElementById('bgSel'), wLite = null, wDark = null;
  for (var bi = 0; bi < (wsel ? wsel.options.length : 0); bi++) { var bv = String(wsel.options[bi].value).toLowerCase();
    if (bv === '#e6ebf5') wLite = '#e6ebf5'; if (bv === '#0f1522') wDark = '#0f1522'; }
  var inkLite = '', inkDark = '';
  if (wLite) { wsel.value = wLite; wsel.dispatchEvent(new Event('change')); inkLite = st.ink; }
  if (wDark) { wsel.value = wDark; wsel.dispatchEvent(new Event('change')); inkDark = st.ink; }
  if (!wLite || !wDark) btnBad.push('底色下拉里找不到「浅底」或「深蓝」两项');
  else {
    if (inkLite === inkDark) btnBad.push('浅底与深蓝两档字色一模一样（' + inkLite + '）⇒ 换底色没换字色');
    if (hexSum(inkLite) >= hexSum('#e6ebf5')) btnBad.push('浅底上字比底还亮或同亮（ink ' + inkLite + '）⇒ 那一档等于看不见字');
    if (hexSum(inkDark) <= hexSum('#0f1522')) btnBad.push('深蓝上字比底还暗或同暗（ink ' + inkDark + '）⇒ 这一档等于看不见字'); }
  var _preset = ['#0f1522', '#05070d', '#212a3b', '#e6ebf5'].indexOf(String(SNAPI.bg).toLowerCase()) >= 0;
  if (wsel) { wsel.value = _preset ? SNAPI.bg : 'custom'; if (_preset) wsel.dispatchEvent(new Event('change')); else setBg(SNAPI.bg); }
  if (String(st.bg).toLowerCase() !== String(SNAPI.bg).toLowerCase()) btnBad.push('底色没还原成进来时那档（' + st.bg + ' ≠ ' + SNAPI.bg + '）');
  T('工具栏三个按钮：排序要真的换 1d 的顺序、冠军序列要真的出现、底色两档必须连字色一起翻（浅底深字 / 深底亮字）',
    btnBad.length === 0, btnBad.join(' ‖ ') || ('排序：最左 ' + idOf(leftA) + ' → ' + idOf(leftB)
      + ' ‖ 侧栏开合两态都对 ‖ 字色 浅底 ' + inkLite + ' / 深蓝 ' + inkDark + ' ‖ 已还原到 ' + st.bg));
  /* ④ 剩下那几个能点的东西：平面⇄立体（那条 520ms 缓动要**一步推到底**才看得到落点，同一条 tick() 路径）、
   *    投影判据、底色取色器、地板四粒（开关 / 阈值 / 网格 / 场）、好在上⇅。
   *    判的还是两件事：st 跟上 ‖ 有个可观察的东西跟着动（按钮文案 / 面板显隐 / 夹取后的值）。 */
  var SN2 = { iso: st.iso, isoT: st.isoT, isoGN: st.isoGN, isoField: st.isoField, isoBW: st.isoBW, goodTop: st.goodTop,
    bg: st.bg, elev: st.elev, yaw: st.yaw, pit: st.pit, fitOn: document.getElementById('fit').style.display };
  var c2Bad = [];
  var wb3 = document.getElementById('b3dt'), e0 = st.elev, t0b3 = wb3.textContent;
  wb3.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  if (tw) { tw.t0 = performance.now() - (tw.dur + 80); tick(); }   /* 把缓动一步推到终点（走的是同一套 tick，不是替它写结论） */
  var e1 = st.elev, t1b3 = wb3.textContent;
  if (Math.abs(e1 - e0) < 0.4) c2Bad.push('点平面⇄立体之后 st.elev 只从 ' + e0.toFixed(2) + ' 走到 ' + e1.toFixed(2));
  /* 文案不跟"进入时那一眼"比，跟**当下 elev 该有的那一句**比：前面好几条判据都会临时把 elev 放平再还原，
   *   而它们改的是 st 不是按钮 ⇒ 进入这条时那句文案可能已经是陈的（实测 #mode=map&3d=1 就这样）。
   *   拿"变没变"判就是判错了对象；这条不变量（elev>=0.5 该写「平面」，否则该写「立体」）比原来更强。 */
  var want1 = e1 >= 0.5 ? '平面' : '立体';
  if (t1b3 !== want1) c2Bad.push('点完这一粒 elev = ' + e1.toFixed(2) + '，按钮该写「' + want1 + '」而它写着「' + t1b3 + '」');
  wb3.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  if (tw) { tw.t0 = performance.now() - (tw.dur + 80); tick(); }
  if (Math.abs(st.elev - SN2.elev) > 0.05) c2Bad.push('点回去之后没落在进入时那一档（' + SN2.elev.toFixed(2) + ' → ' + st.elev.toFixed(2) + '）');
  var wf = document.getElementById('fitt'), df0 = document.getElementById('fit').style.display;
  wf.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  var df1 = document.getElementById('fit').style.display;
  if (df1 === df0) c2Bad.push('投影判据按钮点下去 #fit 显隐没变（' + df0 + '）');
  if (!wf.classList.contains('on') === (df1 !== 'none')) c2Bad.push('#fit 开着而按钮没高亮（或反过来）：' + df1 + ' / on=' + wf.classList.contains('on'));
  wf.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  var wbgc = document.getElementById('bgc'), bgBk = wbgc.value;
  wbgc.value = '#212a3b'; fireEv(wbgc, 'input');
  if (String(st.bg).toLowerCase() !== '#212a3b') c2Bad.push('底色取色器填 #212a3b 而 st.bg = ' + st.bg);
  wbgc.value = bgBk; fireEv(wbgc, 'input');
  var isoBk = st.iso, isoSeen = {};
  for (var iz = 0; iz < 3; iz++) { isoSeen[st.iso] = 1;
    document.getElementById('bisos').dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  if (!(isoSeen[0] && isoSeen[1] && isoSeen[2])) c2Bad.push('地板开关点三圈没有轮完三档（见到的是 ' + Object.keys(isoSeen).join('/') + '）');
  if (st.iso !== isoBk) c2Bad.push('地板开关点三圈没回到原来那档（' + isoBk + ' → ' + st.iso + '）');
  /* 阈值这根滑杆是 **E426 故意做的防抖**："槽位先跟手、st.isoT 停手 160ms 之后才动"（isoBuild 一次 1175ms，
   *   每个 tick 都改 st.isoT 就是拖一下卡一秒）。同步自检里那个 setTimeout 永远不会跑，
   *   所以这条只许测**槽位与标签跟没跟手** —— 拿 st.isoT 判就是判错了对象。 */
  var wit = document.getElementById('isot'), witBk = wit.value, slotBk = (st.isoField === 'pot' ? st.isoTpot : st.isoTok);
  wit.value = '0.9'; fireEv(wit, 'input');
  var slotNow = (st.isoField === 'pot' ? st.isoTpot : st.isoTok);
  if (Math.abs(slotNow - 0.9) > 1e-9) c2Bad.push('阈值滑杆拖到 0.9 而当下场那一格槽位 = ' + slotNow.toFixed(3) + '（槽位必须先跟手）');
  var lblT = document.getElementById('isotv').textContent;
  if (lblT.indexOf('90%') < 0) c2Bad.push('阈值数值跟手了而标签没跟（读数是「' + lblT + '」）');
  wit.value = witBk; fireEv(wit, 'input');
  if (st.isoField === 'pot') st.isoTpot = slotBk; else st.isoTok = slotBk;
  /* 网格与场是两个 select：它们听的是 change（不是 input），而且填一个没有的选项会被浏览器清成空串 ⇒ 用真的档位测 */
  var wig = document.getElementById('isogn'), wigBk = wig.value;
  wig.value = '128'; fireEv(wig, 'change');
  if (st.isoGN !== 128) c2Bad.push('壳网格选 128 而 st.isoGN = ' + st.isoGN);
  wig.value = wigBk; fireEv(wig, 'change');
  if (st.isoGN !== +wigBk) c2Bad.push('壳网格没还原（' + st.isoGN + ' ≠ ' + wigBk + '）');
  var wif = document.getElementById('isof'), wifBk = wif.value;
  wif.value = 'pot'; fireEv(wif, 'change');
  if (st.isoField !== 'pot') c2Bad.push('场选 pot 而 st.isoField = ' + st.isoField);
  wif.value = wifBk; fireEv(wif, 'change');
  if (st.isoField !== wifBk) c2Bad.push('场没还原（' + st.isoField + ' ≠ ' + wifBk + '）');
  /* §E608 带宽滑轨的**接线**判据（前面那几条判的是场本身，判不到这根滑杆）。
   *   三条各卡一种"写了但没生效"：st 没改（监听没挂）‖ isoEnsure 还返同一个缓存（bw 没进缓存键）‖
   *   重建了但读数一模一样（bw 没传进 isoBuild）。这一族就是 §E464 那座只搭一半的桥的形状。
   *   ⚠ 11-08 夜：探针值从 0.2 改成 0.05 —— 899 枚这版数据上 bw=0.2 的壳内枚数与 bw=1 恰好相同（实测 285/285），
   *     而 0.05 能分开；接线本身没坏（缓存键与重建计数都已判过），是样本碰撞不是死线。留此一行免得以后被当成改门放水。*/
  var wbw = document.getElementById('isobw'), wbwBk = wbw.value, bv = document.getElementById('isobwv');
  var nB0 = ISOBUILDS, iso0 = isoEnsure();
  wbw.value = '0.05'; fireEv(wbw, 'change');
  if (Math.abs(st.isoBW - 0.05) > 1e-9) c2Bad.push('带宽滑到 0.05 而 st.isoBW = ' + st.isoBW + ' ⇒ 监听没挂上');
  /* §E677（用户裁「奇怪的钉措辞的门删掉」）：原来这句判的是"标签里不许还有『今天』两个字"——
   *   它想证的事是真的（标签必须跟着生效值走），但它钉的是**散文**，于是给"今天的壳"那次改名埋了个雷。
   *   换成钉标签开头的**生效值**：改名、改文案都不红，而标签冻在旧值上照样红。 */
  if (bv && String(bv.textContent).slice(0, 4) !== '0.05') c2Bad.push('带宽滑到 0.05 而标签开头的生效值不是 0.05（印的是「' + bv.textContent + '」）');
  var iso2 = isoEnsure();
  if (iso2 === iso0) c2Bad.push('带宽改了而 isoEnsure 返同一个缓存对象 ⇒ bw 没进缓存键（滑块一动壳不动）');
  else if (iso2.ins === iso0.ins) c2Bad.push('重建了但壳内枚数与 c=1 一模一样（' + iso0.ins + '）⇒ bw 没传进 isoBuild');
  if (nB0 === ISOBUILDS) c2Bad.push('改了带宽而 ISOBUILDS 没加 ⇒ 根本没重建');
  wbw.value = wbwBk; fireEv(wbw, 'change');
  if (Math.abs(st.isoBW - +wbwBk) > 1e-9) c2Bad.push('带宽没还原（' + st.isoBW + ' ≠ ' + wbwBk + '）');
  var bbw = document.getElementById('bwToday'), bbs = document.getElementById('bwSign');
  if (!bbw || !bbs) c2Bad.push('带宽那两个预设按钮没找到（今天的壳 / 签名端）');
  var wbh = document.getElementById('bh'), gt0 = st.goodTop, tx0 = wbh.textContent;
  wbh.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  if (st.goodTop === gt0) c2Bad.push('好在上⇅ 点下去 st.goodTop 没翻');
  if (wbh.textContent === tx0) c2Bad.push('好在上⇅ 翻了状态没翻文案（还是「' + tx0 + '」）');
  wbh.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  if (st.goodTop !== gt0) c2Bad.push('好在上⇅ 点两下没回到原档');
  T('工具栏剩下的都能点：平面⇄立体（缓动推到底）、投影判据、底色取色器、曲面三档与阈值/网格/场/带宽、好在上⇅',
    c2Bad.length === 0, c2Bad.join(' ‖ ') || ('st.elev ' + e0.toFixed(2) + ' → ' + e1.toFixed(2) + ' → 回到 ' + st.elev.toFixed(2)
      + ' ‖ #fit 显隐两态都对 ‖ 底色取色器接上 ‖ 曲面轮完三档并回到 ' + isoBk + ' ‖ 阈值槽位与标签跟手（st.isoT 由 E426 防抖，不在这里判）‖ 网格/场两个下拉走 change'));
  st.iso = SN2.iso; st.isoT = SN2.isoT; st.isoGN = SN2.isoGN; st.isoField = SN2.isoField; st.isoBW = SN2.isoBW;
  st.goodTop = SN2.goodTop; st.bg = SN2.bg; st.elev = SN2.elev; st.yaw = SN2.yaw; st.pit = SN2.pit;
  document.getElementById('fit').style.display = SN2.fitOn;
  syncIso(); syncHdir(); setBg(SN2.bg); document.getElementById('bgc').value = SN2.bg;
  st.mode = SNAPI.mode; st.elev = SNAPI.e; st.labels = SNAPI.labels; st.color = SNAPI.color; st.edges = SNAPI.edges;
  st.batch = SNAPI.batch; st.T = SNAPI.T; st.size = SNAPI.size; st.q = SNAPI.q; st.side = SNAPI.side;
  st.sortBy = SNAPI.sortBy; st.bg = SNAPI.bg; st.flo = SNAPI.flo; st.fhi = SNAPI.fhi;
  st.hi = {}; for (var hk2 in HIBK) st.hi[hk2] = HIBK[hk2];
  var dColor = document.getElementById('color'), dLab = document.getElementById('labels');
  var dBatch = document.getElementById('batch'), dEdges = document.getElementById('edges'), dQ = document.getElementById('q');
  dColor.value = SNAPI.color; dLab.value = SNAPI.labels; dBatch.value = SNAPI.batch; dEdges.value = SNAPI.edges;
  dQ.value = SNAPI.q; wT.value = SNAPI.T; wS.value = SNAPI.size;
  document.getElementById('Tv').textContent = (+SNAPI.T).toFixed(2);
  recomputeVIS(); buildGroups(); buildFamBar(); paintSide(); paintWin(); draw();
  (function () {
    var mb = document.getElementById('barMoreBtn'), mbox = document.getElementById('barMore');
    var bd = document.getElementById('bisodet'), barEl = document.getElementById('bar');
    var tbBad = [], bkM = MORE_OPEN, bkI = ISO_OPEN, bkMode = st.mode, bkIso = st.iso;
    if (!mb || !mbox) tbBad.push('缺少参数/外观折叠按钮');
    else {
      MORE_OPEN = 0; syncBarMore();
      mb.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      if (!MORE_OPEN || !mbox.classList.contains('open')) tbBad.push('参数/外观按钮点击未展开');
      mb.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      if (MORE_OPEN || mbox.classList.contains('open')) tbBad.push('参数/外观按钮再次点击未收起');
    }
    if (!bd) tbBad.push('缺少壳参数折叠按钮');
    else {
      st.mode = '3db'; st.iso = 1; ISO_OPEN = 0; syncIso();
      if (document.getElementById('isorow').style.display !== 'none') tbBad.push('壳参数未展开时 isorow 应隐藏');
      bd.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      if (!ISO_OPEN || document.getElementById('isorow').style.display === 'none') tbBad.push('壳参数按钮点击未展开 isorow');
      bd.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      if (ISO_OPEN || document.getElementById('isorow').style.display !== 'none') tbBad.push('壳参数按钮再次点击未收起');
    }
    MORE_OPEN = 0; ISO_OPEN = 0; syncBarMore(); syncIso();
    var barH = barEl ? Math.round(barEl.getBoundingClientRect().height) : 0;
    if (window.innerWidth >= 1200 && barH > 105) tbBad.push('宽屏收起态顶栏仍过高：' + barH + 'px');
    MORE_OPEN = bkM; ISO_OPEN = bkI; st.mode = bkMode; st.iso = bkIso; syncBarMore(); syncIso();
    T('顶栏折叠收纳：参数/外观 与 壳参数 可开合，宽屏默认收起态顶栏保持紧凑（<=2行）', tbBad.length === 0, tbBad.join(' ‖ ') || ('barHeight=' + barH + 'px'));
  })();
  /* ===== §E455 浮层面板压住多少数据：按**最坏情况**量，不量"自检跑到这儿时恰好开着什么" =====
   *   三块浮层（图例 / 选中卡 / 冠军序列）都是 DOM 盖在画布上 ⇒ 被它们压住的点既看不见也点不着（点击落在面板上）。
   *   原来这这件事只有"标签中心不许命中一张盖不住这个点的卡"那条管到卡与自己那枚点的关系，没人量过总量。
   *   取样状态钉死：平面地图 + 全范围窗口 + 卡开着（选库里 why 最长的那一枚 ⇒ 卡最高的一种）+ 侧栏开着。
   *   实测（1600×900）：画布内 729 枚 ‖ 被压住 65 枚 = 9%（卡 39 ‖ 侧栏 26）‖ 其中冠军 12 ‖ **现役 0**；
   *   只开图例的几种态：谱系图 0 枚、一维 0 枚、三维行为轴 3 枚、立体地图 16 枚。
   *   ⇒ 硬判据一条："现役不许被压住"（它是全图唯一的分界参照物，被压住就等于图上没有基准）；
   *     再加一条总量界（原来 80 枚，§E488 改成"面板面积 + 相对比例"两条 —— 那 15 枚余量赌的是落点骰子）。 */
  (function () {
    var SN5 = { mode: st.mode, e: st.elev, sel: st.sel, side: st.side, flo: st.flo, fhi: st.fhi, labels: st.labels,
      lgPos: st.lgPos, cardPos: st.cardPos, sidePos: st.sidePos };
    /* §E462 浮层能拖之后，这条必须钉住**默认布局**再量：它判的是「出厂那套位置不许把现役盖住」，
     *   不是「用户把它拖到现役上面也不许」。拖到哪是用户选的，不该由判据管（量完照旧还原）。*/
    st.lgPos = st.cardPos = st.sidePos = null;
    var worst = -1, worstId = '';
    /* §E677 这条挑的是「**当前主语**下栽得最难看的那枚」⇒ 过/不过与腿名都要跟着主语走
     *   （原来它钉 d.ok + d.why = 在册那把，长程档下它量的还是上一把闸的账）。 */
    for (var wi5 = 0; wi5 < N; wi5++) { var wl = RSUBWHY(P[wi5]).length + String(P[wi5].pb || '').length;
      if (RSUBJ(P[wi5]) === 0 && wl > worst) { worst = wl; worstId = P[wi5].id; } }
    st.mode = 'map'; st.elev = 0; st.flo = 0; st.fhi = 1; st.labels = 'champ'; st.side = true;
    st.sel = worstId; recomputeVIS(); paintCard(); paintSide(); draw();
    var cvr = cv.getBoundingClientRect(), PAN = [];
    function addP(id) { var e = document.getElementById(id); if (!e) return;
      var cs = window.getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      var r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
      PAN.push([id, (r.left - cvr.left) * devicePixelRatio, (r.top - cvr.top) * devicePixelRatio,
        r.width * devicePixelRatio, r.height * devicePixelRatio]); }
    addP('legend'); addP('card'); addP('side');
    var hid = 0, hidCh = 0, tot = 0, hidBy = {}, exCh = '', hidBand = 0, bandTot = 0;
    for (var oi = 0; oi < N; oi++) { var so = scr[oi]; if (!so || !VIS[oi]) continue; tot++;
      if (P[oi].pt === 'hard') bandTot++;
      for (var pi = 0; pi < PAN.length; pi++) { var B = PAN[pi];
        if (so[0] >= B[1] && so[0] <= B[1] + B[3] && so[1] >= B[2] && so[1] <= B[2] + B[4]) {
          hid++; hidBy[B[0]] = (hidBy[B[0]] || 0) + 1;
          if (P[oi].pt === 'hard') { bandTot++; hidBand++; }
          if (P[oi].lin) { hidCh++; if (!exCh) exCh = P[oi].id; }
          break; } } }
    var parts = []; for (var kk in hidBy) parts.push(kk + ' ' + hidBy[kk]);
    /* ===== §E488 这条的总量界原来钉的是「hid <= 80」（注释写的是"实测最坏 65 之上留 15 枚余量"），
     *   可它挡的病是「某块面板无声变大」，而 hid 数的是**点恰好落在画布哪一块**。
     *   这两件事不是一回事：x2/y2 是每次重建按**当下节点集**重算的力导向布局 ——
     *   实测这一次只往 coords.tsv 加了 3 枚融合粒（917→920 行 ‖ H/S/F 一字未动 ‖ 尺没有重测），
     *   917 行的 x2/y2 却全部变了（平均 0.75px / 0.75px，最大 5.61 / 38.57px）⇒ 被压数从 64 跳到 88。
     *   红的是"这一下骰子掷到哪"，不是面板变大 ⇒ 按第 89 条（不许钉死读数）与"门红了先问它该不该红"改钉两件可控的：
     *     ① 面板**面积**：单块 ≤ 画布 15% ‖ 三块合计 ≤ 40%。出厂态实测（画布 1576×543 CSS）
     *        图例 7.6% ‖ 选中卡 422×216 = 10.7% ‖ 侧栏 256×361 = 10.8% ‖ 合计 29.1%
     *        ⇒ 界放在"哪一块要无声长大四成才红"的位置。这个比是 dpr 无关的（分子分母同乘 devicePixelRatio）。
     *        这才是那句"无声变大"，且与坐标完全无关，任何重建都判得到。
     *     ② 相对总量界 hid ≤ tot 的 20%（实测 64/729 = 8.8% ‖ 88/732 = 12.0%）：布局重算确实会把点挪到面板底下，
     *        这条只挡"面板盖掉大半个画面"那种真病，不赌某一次的落点。
     *   §E600-A：分界参照物从"某一枚现役"改成**困难带那一批** ⇒ 这一条从 hidInc === 0（那枚不许被压）
     *     改成"**整带不许一起被压**"（hidBand < bandTot）。语义等价于原句"看不见基准"，
     *     而它不再要求某一枚恰好没落在面板底下 —— 用户 10-13 裁定「改成整带可见性」。
     *   牙口（两条都实测过，读数照抄）：
     *     ⚠ 第一版写的牙口是**假的**：把卡的 max-width 400 → 660 之后**没红**（卡的高度由内容驱动，
     *        加宽就换行变矮 ⇒ 面积几乎不变，实测仍 10.7%，点也没多被压）。这条判据量的是面积，
     *        本来就不该被那个变异骗到 —— 是我挑错了变异：第 15 条要的"把 bug 复原一次"对**判据自己的牙口**同样适用。
     *     ✅ 真变异 = 把卡的 font-size 12px → 18px（同一份明细占更大一块地方）：实测红在 ② ——
     *        被压 88 → 175 枚 = 23.9%（线 20%）。当时面积只到 12.1%（高度被 max-height 42% 夹住）⇒ 没红在 ①。
     *        两条各管一件事：① 管"形状失控"，② 管"真吃掉多少点"，缺一条就有一类病漏过去。
     *   删掉「NSOUP++」是另一条腿（§E487）的事，这条不该动。 */
    var AR = PAN.map(function (x) { return x[3] * x[4]; });
    var aMax = Math.max.apply(null, AR), aSum = 0; for (var ai = 0; ai < AR.length; ai++) aSum += AR[ai];
    var aCv = Math.max(1, cv.width * cv.height);
    var pMax = 100 * aMax / aCv, pSum = 100 * aSum / aCv;
    T('浮层面板不许把困难带整排压掉（分界就是那一批的均值）‖ 面板面积不许失控 ‖ 被压住的点按当下样本有相对界',
      PAN.length >= 2 && tot > 0 && (bandTot === 0 || hidBand < bandTot) && pMax <= 15 && pSum <= 40 && hid <= tot * 0.20,
      '钉的态：平面地图 + 卡开着（选 why 最长那枚 ' + worstId + '，明细 ' + worst + ' 字符）+ 侧栏开着'
        + ' ‖ 画布内 ' + tot + ' 枚 ‖ 被压住 ' + hid + ' 枚 = ' + (100 * hid / Math.max(1, tot)).toFixed(1) + '%（线 20%）‖ 分块 ' + (parts.join(' ‖ ') || '无')
        + ' ‖ 其中冠军 ' + hidCh + (exCh ? '（例 ' + exCh + '）' : '') + ' ‖ 困难带被压 ' + hidBand + '/' + bandTot + ' 枚（要 <整带）'
        + ' ‖ 画布 ' + Math.round(cv.width / devicePixelRatio) + '×' + Math.round(cv.height / devicePixelRatio) + ' CSS'
        + ' ‖ 面板 ' + PAN.map(function (x) { return x[0] + ' ' + Math.round(x[3] / devicePixelRatio) + '×' + Math.round(x[4] / devicePixelRatio) +
            '（' + (100 * x[3] * x[4] / aCv).toFixed(1) + '%）'; }).join(' / ') + ' ‖ 最大 ' + pMax.toFixed(1) + '%（线 15）‖ 合计 ' + pSum.toFixed(1) + '%（线 40）');
    st.mode = SN5.mode; st.elev = SN5.e; st.sel = SN5.sel; st.side = SN5.side;
st.flo = SN5.flo; st.fhi = SN5.fhi; st.labels = SN5.labels;
    st.lgPos = SN5.lgPos; st.cardPos = SN5.cardPos; st.sidePos = SN5.sidePos;   /* §E462 位置也要还原：自检不许把用户拖好的布局改掉 */
    recomputeVIS(); paintCard(); paintSide(); draw();
  })();
  /* §E571 明细卡剖面的两条牙（都按"改坏了会红"的形状写，不是打印读数）：
   *   ① 分位边界不变量 —— 任一维的**最大**读数，P 必须是 100。把 a[m] <= v 写成 a[m] < v、或二分差一格，这条立刻红。
   *   ② 接线不变量 —— 剖面那 16 维每一维都必须在屏上取到 ≥1 枚读数。键名打错（coords 的 Geff 对成 DATA 的 Ge 之类）
   *     的症状是整列静默"未测"，卡片照样画得出来 ⇒ 只有数取值枚数才拦得住（§E491 那一族）。*/
  var _pv = [];
  for (var _z = 0; _z < PROF.length; _z++) _pv.push([PROF[_z][0], pcol(PROF[_z][0])]);
  T('剖面：每维最大读数的 P 必须 = 100（分位边界与二分同一条线）', (function () {
    for (var z = 0; z < _pv.length; z++) { var a = _pv[z][1];
      if (a.length && pctl(_pv[z][0], a[a.length - 1]) !== 100) return false; }
    return true; })(), '红 = pctl 的 ≤ 或二分偏了（用**精确等于**判：取整会把 99.87 读成 100，那条就白写）');
  T('剖面：16 维每一维都取到读数（键名接错会整列静默未测）', (function () {
    var bad = []; for (var z = 0; z < _pv.length; z++) if (!_pv[z][1].length) bad.push(_pv[z][0]);
    return bad.length === 0; })(), '取不到值的维：' + (function () { var b = [];
    for (var z = 0; z < _pv.length; z++) if (!_pv[z][1].length) b.push(_pv[z][0]); return b.join(','); })());
  /* ===== §E590 池层的三条牙（为什么要有：v1.6.63 之后线上冠军是**按档抽的池**，而这张图原来只标"过线/体检/决斗"，
   *   池成员在图上和普通臂**长得一样** ⇒ 读图的人分不清"这枚是玩家真会遇到的"还是"库里的一粒臂"。
   *   三条各防一种坏法：① 表里改了名/被 §E440 去重摘掉 ⇒ 图上没有那枚的环（少标）
   *   ② 表与图两边都有但档写错 ⇒ 环色不对（错标） ③ POOL_COL 少给一档 ⇒ 那一档**静默不画环**（最阴：看起来只是"这枚没进池"）。*/
  (function () {
    var ids = Object.keys(POOLM);
    if (!ids.length) { T('池层：真源表非空（pool-members.tsv 读到东西）', false, '读到 0 枚 ⇒ 表不在或读法变了，池环整层隐形'); return; }
    var miss = [], wrong = [];
    for (var i = 0; i < ids.length; i++) {
      var hit = null; for (var j = 0; j < P.length; j++) if (P[j].id === ids[i]) { hit = P[j]; break; }
      if (!hit || !hit.pt) miss.push(ids[i]);
      else if (hit.pt !== POOLM[ids[i]].tier) wrong.push(ids[i] + '(图=' + hit.pt + ' 表=' + POOLM[ids[i]].tier + ')');
    }
    T('池层：真源表每一枚都在图上且带档（少一枚 = 图读不出这枚是池成员）', miss.length === 0,
      '图上没有或没有档的：' + miss.join(','));
    T('池层：图上标的档必须逐字等于真源表的档', wrong.length === 0, wrong.join(' ‖ '));
    var tiers = {}; for (var k = 0; k < ids.length; k++) tiers[POOLM[ids[k]].tier] = 1;
    var noCol = Object.keys(tiers).filter(function (t) { return !POOL_COL[t]; });
    T('池层：表里出现的每一档都得有环色（漏一档 = 那一档静默不画环）', noCol.length === 0, '没有颜色的档：' + noCol.join(','));
    var nRing = 0; for (var q = 0; q < P.length; q++) if (P[q].pt) nRing++;
    T('池层：环数 == 表行数（多出来的环 = 表里删过成员而图上还挂着）', nRing === ids.length, '环 ' + nRing + ' ‖ 表 ' + ids.length);
    /* 第五条：字段有 ≠ 画得出来。用**两帧差分**（把 pt 摘掉画一帧、装回去画一帧），差分的像素里必须真有环色。
     *   为什么按差分而不是直接扫颜色：F 底色与家族色里也有红紫，按颜色数会把"节点本身"数成环（§E449 同一课）。
     *   窗口切掉大部分池成员时这条**不适用**（明写出来，不许让它靠运气绿）。 */
    var nVis = 0; for (var w = 0; w < P.length; w++) if (P[w].pt && VIS[w]) nVis++;
    if (nVis < 5) { T('池层：环真画到画布上（两帧差分里得有环色像素）', true, '不适用：当下可见的池成员只有 ' + nVis + ' 枚（窗口切掉了）'); }
    else {
      var iIdx = [], iHeld = [], img0 = null, img1 = null, blew = '';
      for (var w = 0; w < P.length; w++) if (P[w].pt) { iIdx.push(w); iHeld.push(P[w].pt); }
      try {
        for (w = 0; w < iIdx.length; w++) P[iIdx[w]].pt = '';
        draw(); img0 = g.getImageData(0, 0, cv.width, cv.height).data;
        for (w = 0; w < iIdx.length; w++) P[iIdx[w]].pt = iHeld[w];
        draw(); img1 = g.getImageData(0, 0, cv.width, cv.height).data;
      } catch (eE) { blew = String((eE && eE.message) || eE); }
      var nDiff = 0, nCol = 0;
      /* 环色名单**从 POOL_COL 现取**，不在这里抄第二份 RGB（§E595：抄第二份的后果是"改了色没改检查"
       *   与"检查里的三种色已经不在表里了"—— 10-12 池收成两带，硬编码的 mid/low 那两色就成了幽灵）。 */
      var cols = Object.keys(POOL_COL).map(function (h) { var s = String(POOL_COL[h]).replace('#', '');
        return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; });
      if (!blew) for (var q = 0; q < img1.length; q += 4) {
        if (img0[q] === img1[q] && img0[q + 1] === img1[q + 1] && img0[q + 2] === img1[q + 2]) continue;
        nDiff++;
        for (var c = 0; c < cols.length; c++) if (Math.abs(img1[q] - cols[c][0]) < 46 && Math.abs(img1[q + 1] - cols[c][1]) < 46 &&
          Math.abs(img1[q + 2] - cols[c][2]) < 46) { nCol++; break; }
      }
      /* 为什么"落在环色 ±46 内"而不是精确等值：环宽 1.7dpr、alpha 0.95，边缘那一圈与底下的节点/连线混过色，
       *   离纯色很远 —— 精确等值会把真画出来的环判成没画（这条最早就是这么定的，没变）。 */
      /* 判据从"占比 >20%"改成"**每枚可见成员 ≥8 颗环色**"（§E595，10-12，被 CI 逼出来的）：
       *   本机四视图实测（把阈值临时改成不可能、让 FAIL 行把读数印出来量的）：
       *     tree 差分 1309 颗 / 环色 342（26%） ‖ 1d 1645/587（36%） ‖ 3db 2063/766（37%） ‖ map 2107/878（42%）
       *   而 GitHub 的 windows runner 跑 tree 是 **2104/338 = 16%** ⇒ 占比这条**跨环境不稳**：
       *   分子（环色颗数）两处都一样（338 对 342），分母（差分总颗数）却随视图与 runner 的窗口/像素比变 1.6~2.6 倍。
       *   这条断言要判的是"环这一层画没画到画布上"，那是**分子**的事；把分母拽进来等于让"别的层重绘了多少"
       *   决定池环的存活 —— 红了也说不清是谁坏了。改成按可见成员数归一：20 枚 ⇒ 下限 160 颗，
       *   实测最少的 runner 有 338 颗 ⇒ 2.1 倍余量；而"环色改成白色"那格变异照样当场红（0 颗 < 160，重验过）。
       *   ⚠ 换来的盲区要如实写：检测名单改成从 POOL_COL 现取之后，**"整层换个颜色"这条它抓不到了**
       *     （检测器跟着一起换色，旧写法靠硬编码 RGB 能抓，代价是那份抄本在 10-12 变成了幽灵）。
       *     这一条判的就剩"画没画"；"画的是不是**该画的那档的颜色**"由上面第二条（图上档 == 表里档）与配色表本身管。
       *     牙的复验用的是"把四处画环整体短路"那格变异 ⇒ 实测 差分 0 颗 / 环色 0 颗，当场红（14:33 本机）。 */
      T('池层：环真画到画布上（两帧差分里得有环色像素）', !blew && nDiff > 300 && nCol >= 8 * nVis,
        (blew ? '取色抛错 ' + blew : '差分 ' + nDiff + ' 颗 ‖ 其中环色 ' + nCol + ' 颗（每枚可见成员 ' +
          (nCol / Math.max(1, nVis)).toFixed(1) + ' 颗 ‖ 下限 8 颗/枚 ‖ 占比 ' + (nDiff ? (nCol / nDiff * 100).toFixed(0) : 0) + '%）‖ 可见池成员 ' + nVis + ' 枚'));
    }
  })();
  /* §E574 三条"清空画布"的牙（用户报：拖窗口时整张黑一下；他机器上一次拖拽里 fit0 触发 9 次。
   *   给 canvas 的 width/height 赋值本身就是**清空** ⇒ 清空与重画之间只要跨过一帧边界，那一帧就是空的画布）：
   *   ① fit0 幂等 —— 布局没变时重复调用不许再动位图；
   *   ② 位图与 CSS 盒 × dpr 的差 ≤ 0.5px（四舍五入的不变量。原来截断 ⇒ 恒差 ~1px，正好卡在 refit 那道 1.5px 守卫上，抖一下就翻过去）
   *      ⚠ 这条**只在盒×dpr 的分数部分 > 0.5 的尺寸上才咬得住**：实测把 Math.round 改成 Math.floor，
   *        在这台 1600×900/dpr1 的窗口里两者同值 ⇒ 判据照样绿（变异实测记在这儿，不假装它全能）。
   *        真正承重的是 ① 与 ③ 两条，它们各自被变异打红过。
   *   ③ refit 真的改了尺寸必须**同一帧画回来** —— 判法是把位图强行改小、跑 refit，然后立刻取中心像素的 alpha：
   *      还是 0 就说明清空与重画之间跨了帧（那正是用户看见的黑帧）。这条对"改回 req()"会红。*/
  (function () {
    var r4 = cv.getBoundingClientRect(), w0 = cv.width, h0 = cv.height;
    var c1 = fit0(), c2 = fit0(), c3 = fit0();
    /* ⚠ v1.7.62（修 CI 上 1d / 3db 两个视图各 1 FAIL）：原来这条钉的是"自检跑的那一刻位图必须已经与盒子逐像素同步"，
     *   可那是个**环境前提**，不是产品不变量：盒子只要在最后一次 fit0 之后变了不到 1px（RO 对亚像素改动不触发），
     *   位图就会与四舍五入值差 1 ⇒ 第一次 fit0 必然返回 true。
     *   实测：CI 上 1584x543 → 1584x542（tree / map 两个视图恰好已同步，所以那两个是绿的）。
     *   真正要钉的是**收敛且对齐**：清空只许发生在第一次，之后连续两次都不许再动位图（那才是"重复赋值 = 重复清空"
     *   那条黑帧的病），且收敛后的位图必须等于盒 × dpr。这样"无条件赋值"与"来回振荡"照旧红。 */
    var r4b = cv.getBoundingClientRect(), dpr4 = devicePixelRatio || 1;
    var wantW = Math.max(1, Math.round(r4b.width * dpr4)), wantH = Math.max(1, Math.round(r4b.height * dpr4));
    T('§E574 fit0 必须收敛且幂等（收敛后重复调用不许再清空位图）',
      c2 === false && c3 === false && cv.width === wantW && cv.height === wantH,
      '第一次 ' + c1 + ' ‖ 第二次 ' + c2 + ' ‖ 第三次 ' + c3 + ' ‖ 位图 ' + w0 + 'x' + h0 + ' → '
      + cv.width + 'x' + cv.height + ' ‖ 盒×dpr 四舍五入 ' + wantW + 'x' + wantH);
    T('§E574 位图 = CSS 盒 × dpr 且误差 ≤ 0.5px（四舍五入，不许截断）',
      Math.abs(cv.width - r4.width * devicePixelRatio) <= 0.5 && Math.abs(cv.height - r4.height * devicePixelRatio) <= 0.5,
      '位图 ' + cv.width + 'x' + cv.height + ' ‖ 盒×dpr ' + (r4.width * devicePixelRatio).toFixed(2) + 'x' + (r4.height * devicePixelRatio).toFixed(2));
    var a4 = -1;
    try { cv.width = Math.max(2, cv.width - 30); refit();
      var px = g.getImageData(Math.round(cv.width / 2), Math.round(cv.height / 2), 1, 1).data; a4 = px[3]; } catch (E4) { a4 = -2; }
    T('§E574 refit 改了尺寸必须同帧重画（否则空画布会被合成出去 = 整张黑一下）', a4 > 0,
      '中心像素 alpha = ' + a4 + '（0 = 清空后没重画；-2 = 取像素抛错）');
  })();
  /* §E573 势场快路的牙：抽格把快路那张表与一份**独立写的暴力**逐位比（名次比 idx，距离比 Float32 存储尺下的 dst）。
   *   为什么这条必须常驻而不是只跑一次探针：快路的依据是"库里那 12 名此刻全都画得出来"，
   *   而它挂在三个别人手里的前提上 —— SHOWN 的口径、nb.idx 的来源、KF 的大小。前提哪天被改动，
   *   代码不会报错，只会把**地形算歪**（正是 §E388 当初修的那类"看着一样、读出来不同"的病）。
   *   树状档没铺过势场 ⇒ 这条临时切到 map 画一帧再切回来（与其它"先钉态、判完还原"的腿同一条套路）。*/
  (function () {
    var SN9 = { mode: st.mode, flo: st.flo, fhi: st.fhi }, bad = '', ncmp = 0;
    try {
      st.mode = 'map'; st.flo = 0.22; st.fhi = 0.74; recomputeVIS(); draw();
      var nb9 = (window.FL && NBK[FL.key]) || null;
      if (!nb9) bad = '这一帧没铺出邻域表（FL.key 找不到 NBK 条目）';
      else {
        var SH9 = new Uint8Array(N);
        for (var i9 = 0; i9 < N; i9++) SH9[i9] = (VIS[i9] && inWin(P[i9])) ? 1 : 0;
        var TB9 = visKNN(nb9, 'selfchk@' + st.flo.toFixed(3) + ',' + st.fhi.toFixed(3), SH9);
        var g9 = nb9.gx, g9y = nb9.gy, cs9x = (nb9.x1 - nb9.x0) * nb9.bx / (g9 - 1), cs9y = (nb9.y1 - nb9.y0) * nb9.byy / (g9y - 1);
        var F9 = new Float64Array(1);   /* §E573：快路 dst 已是 double；这里用 Float32 会把暴力值先削一截 ⇒ 假红 */
        for (var s9 = 0; s9 < g9 * g9y && !bad; s9 += 197) {
          var cg9i = s9 % g9, cg9j = (s9 / g9) | 0, cd9 = [];
          for (var q9 = 0; q9 < N; q9++) { if (!SH9[q9]) continue;
            var xx9 = (P[q9][nb9.ax] - nb9.x0) / (nb9.x1 - nb9.x0) * (g9 - 1), yy9 = (P[q9][nb9.by] - nb9.y0) / (nb9.y1 - nb9.y0) * (g9y - 1);
            var dx9 = (xx9 - cg9i) * cs9x, dy9 = (yy9 - cg9j) * cs9y; cd9.push([Math.sqrt(dx9 * dx9 + dy9 * dy9), q9]); }
          cd9.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
          for (var u9 = 0; u9 < KF; u9++) {
            var gi9 = u9 < cd9.length ? cd9[u9][1] : -1;
            F9[0] = u9 < cd9.length ? cd9[u9][0] : 1e18; ncmp++;
            if (TB9.idx[s9 * KF + u9] !== gi9) { bad = '第 ' + s9 + ' 格第 ' + u9 + ' 名：表 ' + TB9.idx[s9 * KF + u9] + ' ‖ 独立暴力 ' + gi9; break; }
            if (gi9 >= 0 && TB9.dst[s9 * KF + u9] !== F9[0]) { bad = '第 ' + s9 + ' 格第 ' + u9 + ' 名距离：表 ' +
              TB9.dst[s9 * KF + u9] + ' ‖ 独立暴力 ' + F9[0]; break; }
          }
        }
      }
    } catch (E9) { bad = '抛错 ' + ((E9 && E9.message) || E9); }
    st.mode = SN9.mode; st.flo = SN9.flo; st.fhi = SN9.fhi; recomputeVIS(); draw();
    T('§E573 势场快路必须逐位等于独立暴力（' + ncmp + ' 项比对）', !bad, bad);
  })();
  var el = document.getElementById('selftest');
  /* ===== 10-21（用户 10-20 裁「BAND_DL 加上界 + 一条门」的后半）：行带亮度要有行为牙 =====
   *   T1 变异实测过：BAND_DL 设到 60、上界改回 60，94 条自检全绿 ⇒ 这个钳坏了没人知道。
   *   这条判「看得见的亮度差」：四档底色（纯黑/深蓝/石板/浅底）各算 ΔL*，当前档必须 ∈ [1,12.5]；
   *   再把旋钮临时调到 60，输出仍必须被钳在 12.5 内（直接测钳，不钉函数名/常量名）。跑完原样放回。 */
  (function () {
    var bgs = ["#05070d", "#0f1522", "#212a3b", "#e6ebf5"], bad = [], det = [];
    function Lc(c) { return 0.2126 * srgbL(c[0]) + 0.7152 * srgbL(c[1]) + 0.0722 * srgbL(c[2]); }
    function Lof(hex) { return Lc(rgbOf(hex)); }
    function dlOf(hex) { var b = String(bandFillFor(hex)).replace("rgb(", "").replace(")", ""); var q = b.split(","); return Math.abs(Lc([+q[0], +q[1], +q[2]]) - Lof(hex)); }
    var saved = BAND_DL;
    for (var q = 0; q < bgs.length; q++) {
      BAND_DL = saved; var d0 = dlOf(bgs[q]);
      if (!(d0 >= 1 && d0 <= 12.5)) bad.push(bgs[q] + " 当前档 ΔL*=" + d0.toFixed(2));
      det.push(bgs[q] + " " + d0.toFixed(2));
      BAND_DL = 60; var d60 = dlOf(bgs[q]);
      if (!(d60 <= 12.5)) bad.push(bgs[q] + " 旋钮=60 时 ΔL*=" + d60.toFixed(2) + "（钳失效）");
      BAND_DL = saved;
    }
    T("行带亮度：四档底色上的 ΔL* 必须肉眼可辨又不刺眼（当前档 ∈ [1,12.5]；旋钮临时调到 60 也必须被钳在 12.5 内）",
      bad.length === 0, det.join(" ‖ ") + (bad.length ? " ‖ 越界：" + bad.join("；") : ""));
  })();
  el.style.display = 'block'; el.textContent = '§E338 页内自检：' + nok + ' PASS / ' + nbad + ' FAIL' + (nskip ? ' / ' + nskip + ' SKIP' : '') + '\\n' + out.join('\\n');
  } catch (E) { el0.textContent = 'FAIL 自检中途抛错：' + ((E && E.message) || E) + '\\n已经跑到：\\n' + out.join('\\n'); nbad++; }
  NAVLOCK = 0;
  st.sel = null; paintCard(); draw();
})();
`;

const html = '<!doctype html><html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>冠军进化查看器</title>\n' +
'<style>\n' +
':root{--bg:#0f1522;--panel:#131a29;--btn:#1b2436;--ink:#dce6f5;--dim:#9fb0cc;--line:#33415c}\n' +
'html,body{height:100%}\n' +
'body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,"Microsoft YaHei",sans-serif;font-size:13px;display:flex;flex-direction:column;overflow:hidden}\n' +
'#bar{flex:0 0 auto;background:var(--panel);border-bottom:1px solid var(--line);padding:5px 10px;display:flex;gap:5px 8px;align-items:center;flex-wrap:wrap;z-index:5}\n' +
'button,select,input{background:var(--btn);color:var(--ink);border:1px solid var(--line);border-radius:5px;padding:3px 7px;font:inherit}\n' +
'button.on{background:#2f6df6;border-color:#2f6df6;color:#fff;font-weight:600}\n' +
'button:hover{border-color:#6f83a8}\n' +
'#barMore{display:none;flex-wrap:wrap;gap:5px 8px;align-items:center;width:100%;padding-top:4px;border-top:1px dashed var(--line)}\n' +
'#barMore.open{display:flex}\n' +
'#wrap{position:relative;flex:1 1 auto;min-height:0;touch-action:none;user-select:none;-webkit-user-select:none}\n' +
'canvas#cv{width:100%;height:100%;display:block;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}\n' +
'#fam{flex:0 0 auto;background:var(--panel);border-top:1px solid var(--line);padding:4px 10px;display:flex;gap:4px 6px;align-items:center;flex-wrap:wrap;z-index:6}\n' +
'#fam button.fam{padding:2px 6px;border-radius:12px;font-size:11px;display:flex;gap:4px;align-items:center;flex-shrink:0}\n' +
'#fam button.fam i{width:10px;height:10px;border-radius:50%;display:inline-block;border:1px solid rgba(255,255,255,.35)}\n' +
'#fam button.fam b{color:var(--dim);font-weight:400}\n' +
'#fam .famtip{color:var(--dim);font-size:12px;padding-right:6px}\n' +
'#tip{position:fixed;display:none;background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:8px 10px;white-space:pre;font-size:12px;line-height:1.5;pointer-events:none;z-index:9;box-shadow:0 6px 22px rgba(0,0,0,.55);color:var(--ink);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Noto Sans Mono CJK SC",monospace}\n' +
'#legend{position:absolute;right:6px;top:12px;cursor:move;user-select:none;touch-action:none;   /* §E431 用户 10-08：整块往右缩（贴右缘），别压到一维图 */font-size:11px;color:var(--ink);text-align:left;padding:7px 9px;border:1px solid var(--line);border-radius:6px}\n' +
'#legend canvas{border:1px solid #8ea2c0;margin:3px 0}\n' +
'#stat{position:absolute;left:14px;top:10px;color:var(--dim);font-size:12px;pointer-events:none;max-width:calc(100% - 320px);line-height:1.35}\n' +
'label{color:var(--dim);display:flex;gap:6px;align-items:center}\n' +
/* §E371 强度窗口那两根：默认宽度（约 128px）会把工具栏挤到多一行，而这两根本来就是"拉个区间"的细活 ⇒ 收窄。 */
/* §E379 原生滑杆"两端各空出来一点"（用户那张 T 的截图）：根因是两条叠在一起的 ——
 *   ① `button,select,input{…padding:5px 9px…}` 这条通用规则把 9px 塞进了滑杆两侧，白道子本身就比控件窄一截；
 *   ② Chrome 的原生轨道把滑块**中心**的行程卡在 [半滑块, 宽 − 半滑块]，两端各留半个滑块。
 *   修法不是去挪滑块（挪不动），是**把画出来的轨道缩到滑块中心真正走得到的那一段** ⇒ 拖到头 = 看上去到头。
 *   轨道色用 --dim：深浅两套底色下都看得见（用 --line 在深蓝底上几乎与面板同色，等于没有轨道）。 */
'#bar .tbgrp{align-self:center;font-size:11px;color:var(--dim);border-left:1px solid var(--line);padding-left:9px;margin-left:4px;white-space:nowrap}\n' +
'#bar > .tbgrp:first-child{border-left:0;padding-left:0;margin-left:0}\n' +
'#bar select{font-size:12px}\n' +
'input[type=range]{-webkit-appearance:none;appearance:none;background:transparent;border:none;padding:0;height:16px;cursor:pointer;min-width:60px}\n' +
'input[type=range]::-webkit-slider-runnable-track{height:16px;background:linear-gradient(var(--dim),var(--dim)) no-repeat;' +
'background-size:calc(100% - 14px) 4px;background-position:7px center;border-radius:2px}\n' +
'input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;' +
'background:#4f9cff;border:1px solid var(--ink);margin-top:1px}\n' +
'input[type=range]::-moz-range-track{height:4px;background:var(--dim);border-radius:2px;margin:0 7px}\n' +
'input[type=range]::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:#4f9cff;border:1px solid var(--ink)}\n' +
'#winrow span{min-width:132px;font-variant-numeric:tabular-nums}\n' +
/* §E378 两根横滑杆换成图例旁一根竖轴 ⇒ 那行只剩读数 + 一句"去哪儿拖"；滑杆那条宽度规则一起撤。 */
'#whint{color:var(--dim);font-size:11px;min-width:0}\n' +
'#winax{border:1px solid var(--line);border-radius:3px;touch-action:none}\n' +
'#fit{position:absolute;left:14px;bottom:14px;color:var(--dim);font-size:11px;max-width:640px;line-height:1.5}\n' +
'#help{position:absolute;left:14px;top:48px;max-width:460px;max-height:60%;overflow:auto;background:rgba(19,26,41,.95);border:1px solid var(--line);border-radius:6px;padding:8px 10px;font-size:11.5px;line-height:1.55;color:var(--ink);display:none;z-index:8}\n' +
/* §E338 三块新面板（用户 ②③⑤）：
 *   #card   = 选中那枚的"冠军卡"（含**相对现役**的位置，这是 ③ 后半句要的）
 *   #side   = 冠军序列（按上线时刻排的一列，点一下加入对比）+ 对比表
 *   #cmp    = 对比表本体（挂在 #side 里，超过一屏就滚）
 *   位置刻意避开 #legend（右上）与 #stat（左上）：这三块要同时看得见，叠了就等于没有。*/
'#card{position:absolute;left:14px;bottom:34px;max-width:400px;max-height:42%;overflow:auto;background:rgba(19,26,41,.94);border:1px solid var(--line);border-radius:6px;padding:8px 10px;font-size:12px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;display:none;z-index:7}\n' +
'#side{position:absolute;right:14px;top:172px;width:236px;max-height:calc(100% - 200px);overflow:auto;background:rgba(19,26,41,.94);border:1px solid var(--line);border-radius:6px;padding:8px 9px;font-size:11px;line-height:1.45;display:none;z-index:7}\n' +
'#side h4{margin:0 0 6px;color:var(--dim);font-size:11px;font-weight:600}\n' +
'#side button{display:block;width:100%;text-align:left;margin:0 0 4px;padding:4px 6px;font-size:11px;border-radius:4px;line-height:1.35}\n' +
'#side button.on{background:#2f6df6;border-color:#2f6df6;color:#fff}\n' +
'#side .cur{border-color:#39d98a}\n' +
'#side table{border-collapse:collapse;width:100%;font-size:10px}\n' +
'#side td,#side th{border-bottom:1px solid var(--line);padding:2px 3px;text-align:right;white-space:nowrap}\n' +
'#side th{color:var(--dim);font-weight:400;text-align:left}\n' +
'#selftest{display:none;position:fixed;left:14px;top:40%;background:#101a2c;border:1px solid #6f83a8;color:#dce6f5;padding:8px 10px;border-radius:6px;font-size:11px;white-space:pre;z-index:30}\n' +
'#mobBarBtn,#mobLegBtn{display:none}\n' +
'@media(max-width:760px){\n' +
'body{font-size:12px}\n' +
'#bar{padding:4px 7px;gap:4px 6px;max-height:52vh;overflow-y:auto}\n' +
'#bar:not(.mob-open) .mob-opt,#bar:not(.mob-open) span.tbgrp,#bar:not(.mob-open) #barMore{display:none!important}\n' +
'#mobBarBtn{display:inline-flex;align-items:center}\n' +
'#bar select{max-width:132px}\n' +
'button,select,input{padding:3px 7px;min-height:26px;font-size:11.5px}\n' +
'#fam{padding:4px 8px;gap:5px;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch}\n' +
'#fam .famtip{flex:0 0 auto;white-space:nowrap;font-size:11px;padding-right:2px}\n' +
'#fam button.fam,#fam button#clearhi{flex:0 0 auto;white-space:nowrap;padding:2px 7px;min-height:24px;font-size:11px}\n' +
'#stat{left:8px;top:6px;right:64px;font-size:10.5px;max-width:none;line-height:1.35;max-height:2.7em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;background:rgba(15,21,34,.55);padding:1px 6px 0;border-radius:4px}\n' +
'#mobLegBtn{display:inline-flex;align-items:center;position:absolute;right:6px;top:6px;z-index:9;padding:2px 8px;min-height:24px;font-size:11px}\n' +
'#legend{display:none!important;right:6px;top:34px;padding:6px 7px;font-size:10.5px;max-width:calc(100% - 12px);max-height:58vh;overflow:auto}\n' +
'#legend.mob-open{display:block!important}\n' +
'#card{left:6px;right:6px;bottom:6px;max-width:none;max-height:36vh}\n' +
'#side{right:6px;top:auto;bottom:6px;width:min(240px,80vw);max-height:46vh}\n' +
'}\n' +
'</style></head><body>\n' +
'<div id="bar">' +
'<span class="mob-opt" style="display:inline-flex;gap:4px;align-items:center">' +
'<a href="trends.html" style="color:#9fc3ff;text-decoration:none;padding:0 4px" title="A/B/C 考卷趋势（30 枚滑动，按 ts）">A/B 趋势 ↗</a>' +
'<a href="skill-report.html" style="color:#9fc3ff;text-decoration:none;padding:0 4px" title="池成员两级技能覆盖普查（Stage 1 观察层 ‖ Stage 2 强度消融层）">技能普查 ↗</a>' +
'</span>' +
'<label class="tbgrp" data-m="map" title="第一段：换的是「看哪张图」">视图 <select id="modeSel"><option value="1d">一维（F 排序带）</option><option value="map" selected>地图（缩放/平移）</option><option value="tree">谱系（时间 × 家族）</option><option value="3db">三维行为轴</option></select></label>' +
'<button id="b3dt" title="同一张底，平面/立体无缝切换">立体</button>' +
'<button id="bh" class="mob-opt" title="翻的只有高度方向；颜色恒为 红=F高">好在上 ⇅</button>' +
'<button id="bdrag" title="切换左键/单指默认拖动动作（解决在线浏览器右键拖动手势冲突）；旋转态下 Alt+左键 / Shift+左键 / 中键 / 双指可平移，平移态下 Alt+左键 / 中键亦可旋转">左键/单指：平移 ✥</button>' +
'<button id="bisos" title="在三维行为轴里用闭合曲面圈出过线那一坨。三态：关 → 半透壳 → 只描边（壳永远画在点后面，点不会被挡）">过线曲面：关</button>' +
'<button id="bisodet" style="display:none" title="展开/收起三维过线曲面的阈值、带宽、网格精度与场参数">壳参数 ▸</button>' +
'<label id="isorow" style="display:none" title="壳的判据（两种场各有各的刻度，说明见右边那个下拉框）">壳阈值 <input type="range" id="isot" min="0.15" max="0.9" step="0.01" value="0.6"><span id="isotv">60%</span></label>' +
'<label id="isobwrow" style="display:none" title="§E608 壳的**比较带宽** c = 核宽 / σ（σ = 显示度量第 6 近邻中位，现在印在下面那行读数里）。&#10;· c=1 = 今天这只壳：平滑的局部过线占比（M0 收缩 + 密度门都在）。&#10;· 往左收到 c→0 = 签名端：核里只剩自己那一枚 ⇒ 比值场退成 1-NN ⇒ 等值面就是 Voronoi 边界，每个过线点冒一个小泡、未过线一枚也不包（代价：壳碎成一片）。&#10;M0 与密度门跟着 c 线性退场 —— 它们是给「稀疏区一两个点就把比值抬到 1」打的补丁，小带宽天生不需要。&#10;⚠ 阈值这根滑杆不动（那是另一个所指）。⚠ 小 c 的泡比格子还小 ⇒ 要配 96~128 格，否则被退化片闸吃掉，看着像什么都没画。">带宽 <input type="range" id="isobw" min="0.05" max="1" step="0.01" value="0.6"><span id="isobwv">1.00</span><button id="bwToday" title="c=0.60 ‖ 回到装载时那一档（§E677 用户裁的默认带宽）。要恒等点 c=1 就把滑杆拉到右端。">默认 c=0.6</button><button id="bwSign" title="c=0.20 ‖ 实测这一档漏画归零（67→0）、误包 91→30，壳碎成一坨一坨各自抱住过线簇。再往左（c≤0.05）数值上才是签名端（误包 3→0），但那些小泡比格子还小 ⇒ 画出来像什么都没画（GN=72 只剩 310 片）">贴簇 c=0.2</button></label>' +
'<label id="isognrow" style="display:none" title="壳的网格分辨率：格数越多壳越圆，但重建时间按立方涨（72 格实测约 0.2~0.3 秒，96 约 0.6 秒，128 约 1.5 秒；建一次就缓存，转视角/缩放每帧只重投影 ⇒ 嫌慢可以停在中档）">网格 <select id="isogn"><option value="52">52（旧默认）</option><option value="72">72</option><option value="96">96</option><option value="128">128（最圆）</option></select> 场 <select id="isof" title="同一个壳引擎、两种场，默认阈值不同（都是从 iso-sweep.mjs 那张表定的，不是看着顺眼挑的）：&#10;· 过线概率（默认 30%）⇒ 壳 = 局部过线富集区。收缩后场峰值只有 42%，所以 50% 以上正确地什么都不画。&#10;· 势 F（默认 67%）⇒ 壳 = 预测势最高的一片。这条线只能落在均值 63% 与峰值 70% 之间，用 30% 会把整片云圈进去。&#10;两列读数（含自己 / 留一）就是判这层壳能不能当证据的地方：留一塌到 16% 上下 = 每枚点把自己照亮。"><option value="ok">过线概率</option><option value="pot">势（F）</option></select></label>' +
'<span id="g2h" class="tbgrp" title="第二段：所有图通用的口径与筛选">通用</span>' +
'<button id="reset">复位视图</button>' +
'<button id="mobBarBtn" title="展开/收起全部筛选、着色、搜索与外链选项">更多 ▾</button>' +
'<label id="ftabrow" class="mob-opt" title="§E617 头号尺 F 用哪张桌的读数（全局口径，不是颜色的一档）。&#10;四格卷：短程 = X2..X8 列（3血）‖ 长程 = X2L..X8L 列（5血），同一批 seed=77000 · R=100；旧 H5 参照系已撤场（历史读数在表与 git 史里）；新四格卷(X2/X3/X5/X8)上线后旧 H5 系列整列退出。&#10;长程（5血）= 同 seed、同档 exam=120、同剂量 lv:regular，只换 --mode=long 重测的那一版（Flong5 = Hplong5/100 + T·S）。&#10;换的是**整张图**：谱系点色、三维高度与颜色、一维位置与名次、立体、冠军序列都跟着 Fv 走。&#10;实测两桌 Spearman(F, Flong)=0.910 但 |Δrank| 中位 51/798 ⇒ 全局像同一把尺，逐枚不是。&#10;⚠ 绿环（过线）不随这一档变 —— 那是另一道闸的判据，见日志 #47。"><span id="ftabl">桌形</span> <select id="ftab"><option value="multi">短程（3血）</option><option value="long">长程（5血）</option></select></label>' +
'<label id="colorrow" class="mob-opt"><span id="colorlbl">颜色</span> <select id="color"><option value="fam">训练方法家族</option><option value="F" title="F（标尺势 · 随权重滑杆动 · 四格卷=X̄₄+T·S）">F（标尺势）</option><option value="arena" title="Arena 多人超额胜率（24锚 · 随桌形分短/长）">Arena 超额胜率</option><option value="arena6" title="Arena 6种子均值 r（s82200–s87200 · fp=7da4f9a6 · 随桌形分短/长）">Arena 6种子</option><option value="de" title="部署脆弱性 Δε（随桌形分短/长）">部署脆弱性 Δε</option><option value="G" title="自对局广度 G（镜像熵 · 随桌形分短/长）">自对局广度 G</option><option value="ske" title="有效技能数（实战混桌 · 随桌形分短/长）">有效技能数</option><option value="sc" title="当选键（mixed 复合 C · 随桌形分短/长）">当选键（mixed C）</option></select></label>' +
'<label class="mob-opt">标签 <select id="labels"><option value="champ">上槽 + 池（避让）</option><option value="pool">只标池冠军（避让）</option><option value="all">尽量全标（避让）</option><option value="off">不标（选中仍标）</option></select></label>' +
'<label id="batchrow" class="mob-opt" title="§G3（11-05 用户令，退役 §E338 的训出日期批次）：版本三模式——1.8 及以前 = 旧池全部；2.0 系 = 只画 2.0 精选点（严格模式，v7 冠军行不钉住）；全部 = 两代并绘。强度列 Hp 的口径两代不同（2.0 = 5P long 200 局 ε=0；1.8 = 35 组合 120 局带剂量）⇒ 跨版本比强度只看方向不看小数">版本 <select id="batch"></select></label>' +
'<label class="mob-opt">找 <input type="search" id="q" size="10" placeholder="包名片段"></label>' +
'<button id="barMoreBtn" class="mob-opt" title="展开/收起：T 广度、四格权重细调、F窗口与档位、点大小、底色">参数/外观 ▸</button>' +
'<span id="barMore">' +
'<label title="标尺广度系数 T（F = X̄₄ + T·S）">T <input type="range" id="T" min="0" max="0.3" step="0.01" value="0.10"><span id="Tv">0.10</span></label>' +
'<label id="tunetoggle" style="cursor:pointer" title="展开/收起四格权重滑杆（2P/3P ←→ 5P/8P）">细调 <span id="wstr">2P:15 3P:25 5P:45 8P:15</span> ▸</label>' +
'<span id="tunebox" style="display:none">' +
'<label title="统一权重：最左 = 最倾向 2P/3P ‖ 最右 = 最倾向 5P/8P ‖ 中 = 出厂（15/25/45/15）">倾向 2P/3P ←→ 5P/8P <input type="range" id="wt" min="0" max="1" step="0.01" value="0.5"><span id="wtv">0.50</span></label>' +
'</span>' +
'<label id="winrow" title="§E371 / §E378：切的是头号尺 F（可拖右边图例旁那根竖轴的两端 · 双击 = 回全范围）。窗口外一律不画。">F窗口 <span id="wv">全范围</span></label>' +
'<span id="winpre" style="display:inline-flex;gap:4px;align-items:center"></span>' +
'<label>点大小 <input type="range" id="size" min="0.6" max="2.2" step="0.1" value="1"></label>' +
'<label title="切换背景预设与自动深浅字色">底色 <select id="bgSel"><option value="#0f1522">深蓝</option><option value="#05070d">纯黑</option><option value="#212a3b">石板</option><option value="#e6ebf5">浅底</option><option value="custom">自定义…</option></select></label>' +
'<input type="color" id="bgc" value="#0f1522" title="自定义底色">' +
'</span>' +
'<label id="edgerow" class="mob-opt" title="§E373（用户 10-07：「给一个连线开关不然可能会太多挡住了」）&#10;谱系图的热启动父边：全开 = 四种来路都画（hash/seedpack/arm/slot-at-time）；&#10;只实录 = 只画包自己记下的权重哈希那一级（§E367 之后最硬的一级）；&#10;关掉 = 一条都不画，点云本身不受影响。&#10;默认仍是全开：这一版的图就是按全开验收过的，改默认等于偷偷换读法。">连线 <select id="edges"><option value="all">全开</option><option value="hash">只实录</option><option value="off">关掉</option></select></label>' +
'<button id="bside" class="mob-opt" title="历代冠军按**上线时刻**排的一列（上线时刻由 ship-scan.mjs 逐提交算槽文件权重指纹抽出，不是按提交标题点名）。点一枚加入对比">冠军序列 ⇄</button>' +
'<button id="chainb" class="on mob-opt" title="§E763（用户 10-26 00:3x 提、00:5x 收窄）：选中一枚 ⇒ 沿父边一路追溯到根，画成**有向**的一条链（箭头指向子代那一端），链上每一枚都强制上名。&#10;主语只有这三张图：一维带 / 地图 / 三维行为轴。&#10;**谱系图没有这个开关**——它本来就把全部父边画出来（顶上那个「连线」管那一层），再叠一条就是同一件事画两遍。&#10;边与谱系图同源（lineage.tsv 的 parentOf / 融合的第二父），所以这里不会长出第二种血缘。&#10;父子叠在同一个像素上时那一跳不画（画不出方向，不硬涂一团）；父边指向图上没有的那一枚时会数进按钮那句"另有 N 处"。">追溯链：开</button>' +
'<span id="g3h" class="tbgrp" title="第三段：只有当前这张图用得上的（换图就收起来，不占地方）">本图</span>' +
'<button id="sortb" class="mob-opt">排序：F 名次</button>' +
'<button id="fitt" class="mob-opt">投影判据 ⓘ</button>' +
'<button id="helpt" class="mob-opt">说明 ⓘ</button>' +
'</div>\n' +
'<div id="wrap"><canvas id="cv"></canvas><div id="stat"></div><button id="mobLegBtn" title="展开/收起图例与 F 窗口滑杆">图例 ▾</button><div id="legend"></div>' +
'<div id="card"></div><div id="side"></div>' +
'<div id="help" style="display:none"><b>口径说明</b><br>环/过线：短程 = 全腿短程闸（3血）；长程 = 全腿长程闸（5血）。全腿 = 同一条 feasibility 的所有阻断腿（G、长程 G、反弹墙伤害、场A 还手、座位等）同时判；不是平均值。<br>势场均势：当前可见活跃点的 F 做 min–max 归一化后的平均；不是胜率，也不保证 50%（分布偏斜或筛选变化都会变）。过线场标签旁的百分比是全库过线率。<br>失败项只写具体门槛；括号里是注释，放在这里：<br>· G：有效技能数不足线 3（会用的招不止两三种）；<br>· 反弹墙伤害：4 席都摆反弹时它主动伤害 ≤ 0.5/局（对面都摆反弹时不是一枪不发）；<br>· 场A 还手：主动+反弹等还手占比不足 20%。<br>Δε = C 页面 − C 贪心；四格 2/3/5/8 人按 0.15/0.25/0.45/0.15 加权，短/长分别算。<br>四格卷：页面 A = a-v2coop-page-1213，B = b-arena6-page-1214（6种子均值）；贪心 A = a-v2coop-exam-1118 + a-v2coop-exam-1213（同一把尺的两批），贪心 B = b-arena-pl-1214。<br>特性剖面：P = 本屏 N 枚里 ≤ 该读数的占比；未测不参与分位。<br>名次：当前桌形 F 的排名。<br>热启动父：冷启动 = 无父边；合成锚点 = 盘上无留档；不可考 = 权重解不出。<br>进池体检：promote --dry 的原始 verdict；冠军池档位与人席否决来自池源表。</div>' +
'<div id="fit" style="display:none">' + (fit.length ? '本图坐标与判据（' + 'fit.tsv ← e287-fit.mjs' + ' 实测，随机排点当地板）：<br>' +
  fit.map(l => l.split('\t').join(' · ')).join('<br>').replace(/</g, '&lt;') : '') + '</div></div>\n' +
'<div id="fam"></div>\n' +
'<div id="err" style="display:none;position:fixed;right:14px;bottom:60px;background:#5b1620;border:1px solid #ff6b6b;color:#ffd9d9;padding:8px 12px;border-radius:6px;font-size:12px;z-index:20"></div>\n' +
'<div id="tip"></div>\n' +
'<div id="selftest"></div>\n' +
'<script>var DATA = ' + JSON.stringify(DATA) + '; var OKSRCJ = \"\"; var LSRCJ = ' + JSON.stringify(LSRC) + '; var MSRCJ = ' + JSON.stringify(MSRC) + '; var NRAW = ' + NRAW + '; var PROJTSNE = ' + (PROJTSNE ? '1' : '0') + '; var POOLM = ' + JSON.stringify(POOLM) + '; var POOL_COL = ' + JSON.stringify(POOL_COL) + ';\n' + GLJS + ' var FAMLAB = ' + JSON.stringify(FAMLAB) + ';\n' + JS + '</script></body></html>';
/* §E338 落盘之后**必须把内联脚本再解析一遍**（"写完不回读"这一族的第三种形态）：
 *   模板里写 '\n' 会被 Node 先吃成**真换行** ⇒ 写进页面就成了一条未闭合的字符串 ⇒ **整页脚本一条都不执行**，
 *   而构建照样打印"已写 xxx KB"、截图照样是一张画布（地板是 canvas 之外没画 ⇒ 看着像空的但没人报错）。
 *   lint-viewer 只查反引号那一族，查不到这一族 ⇒ 唯一可靠的判据是让 JS 引擎自己解析一遍。*/
{ const i0 = html.indexOf('<script>'), i1 = html.lastIndexOf('</script>');
  const src = html.slice(i0 + 8, i1);
  try { new Function(src); } catch (e) {
    const ln = (/:(\d+)/.exec(e.stack || '') || [])[1];
    console.error('⛔ 内联脚本解析失败 ⇒ 这一版页面整个不会跑（不是"某块没画"，是 JS 全灭）：' + e.message +
      (ln ? '（内联第 ' + ln + ' 行）' : ''));
    if (ln) { const ls = src.split('\n'); console.error('   >>> ' + String(ls[Number(ln) - 1] || '').trim().slice(0, 160)); }
    writeFileSync(join(HERE, '_inline-fail.js'), src);   /* 11-07：失败版内联落盘（node --check 直接定位，不再猜） */
    process.exit(3); }
  console.log('内联脚本解析自证 ✅ ' + src.split('\n').length + ' 行 JS 能被引擎收下'); }
/* E398 DS：**模板转义门**。浏览器那段 JS 住在 `const JS = <反引号>…<反引号>` 模板字面量里，
 *   模板字面量会把「反斜杠 + 字符」变成那个字符（反斜杠 s 变 s、反斜杠 d 变 d、反斜杠 n 变真换行）
 *   ⇒ **正则/字符串静默失效**（§E397b 家族标签就是这么坏的：源里 \s+[\d.] 产物里变成 s+[d.]，
 *     内联自证用 new Function 只查语法、查不出语义失效）。
 *   门：**代码与字符串**里不许出现「反斜杠 + 字母」，除双反斜杠（产物里是一个）与反斜杠 u / x（合法 unicode/hex）。
 *   ⚠ **注释跳过**：注释里写这些是为了记录这个坑（现有 4 处都是注释）⇒ 不能因此红。
 *   要写正则里的反斜杠 s，就得在源里写**两个反斜杠**。 */
{
  const self = readFileSync(fileURLToPath(import.meta.url), 'utf8');
  const BT = String.fromCharCode(96), BS = String.fromCharCode(92), NL = String.fromCharCode(10);
  const head = 'const JS = ' + BT;
  const a0 = self.indexOf(head), b0 = a0 < 0 ? -1 : self.indexOf(BT, a0 + head.length);
  if (a0 < 0 || b0 < 0) { console.error('⛔ 找不到 JS 模板区 ⇒ 转义门失效（拒绝落盘）'); process.exit(3); }
  const tpl = self.slice(a0 + head.length, b0), bad = [];
  /* §E621 这一族第五撞补的课：原来只报「反斜杠 + **字母**」，而我今天写的是 反斜杠|（正则里的"或"）
   *   ⇒ 模板字面量照样把反斜杠吃掉，产物变成"空串 或 tab"⇒ 恒真，那条判据看着绿、其实一条都没判。
   *   规则改成**白名单**：只有 双反斜杠 / 反斜杠$（防插值）/ 反斜杠换行（续行）是有意为之，
   *   其余（字母、数字、任何标点）在模板里都会掉反斜杠 ⇒ 源里必须写两个。 */
  const OKBS = BS + '$' + NL;
  let inBlk = false, inLine = false, q = '';
  for (let i = 0; i < tpl.length; i++) {
    const c = tpl[i], n = tpl[i + 1] || '';
    if (inBlk) { if (c === '*' && n === '/') { inBlk = false; i++; } continue; }
    if (inLine) { if (c === NL) inLine = false; continue; }
    if (c === BS) {
      const ln = tpl.slice(0, i).split(NL).length + 1;
      if (n === BS) { i += 2; continue; }                    /* 双反斜杠 ⇒ 产物里是一个，后面那个字符是正文 */
      if (OKBS.indexOf(n) < 0) bad.push('第 ' + ln + ' 行' + (q ? '（字符串内）' : '') + '：反斜杠 ' + n + ' ⇒ 产物里会变成 ' + n);
      i++; continue;
    }
    if (q) { if (c === q) q = ''; continue; }
    if (c === '/' && n === '*') { inBlk = true; i++; continue; }
    if (c === '/' && n === '/') { inLine = true; i++; continue; }
    if (c === String.fromCharCode(39) || c === String.fromCharCode(34)) { q = c; continue; }
  }
  /* §E618 同一条扫描顺手补一刀：**模板体内出现裸反引号 = 生成器自己编译不过**（整页源码是模板字面量，
   *   注释里的一个反引号就能把它提前闭合 —— 本班连撞三次，第三次是靠"跑页检前先 echo exit=$?"才发现的）。
   *   这条比上面那条更便宜：不用管字符串/注释状态，模板体内**任何**裸反引号都是错的。 */
  { const BT = String.fromCharCode(96), at = tpl.indexOf(BT);
    if (at >= 0) {
      console.error('⛔ 模板体内有裸反引号（第 ' + (tpl.slice(0, at).split(NL).length + 1) + ' 行）⇒ 它会把整页源码的模板字面量提前闭合，'
        + '生成器直接 SyntaxError。注释里也别写反引号，改用「」或裸词。');
      process.exit(3);
    } }
  if (bad.length) {
    console.error('⛔ 模板区（代码/字符串）里有会被模板字面量吃掉的转义 —— 在源里写**双反斜杠**即可：');
    console.error('  ' + bad.slice(0, 12).join(NL + '  '));
    process.exit(3);
  }
  console.log('模板转义自证 ✅ 代码/字符串里没有会被模板字面量吃掉反斜杠的写法（白名单：双反斜杠 / 反斜杠$ / 续行；注释不计）');
}

/* E391 DS：先自证、后落盘。原来是反的（先写坏文件、再自证失败 exit 3）⇒ 产物已经坏了，而我下一句没看退出码就截图。顺序一换，写坏文件这一步根本不会发生。 */
writeFileSync(OUTP, html);
console.log('已写 ' + OUTP + '（' + (html.length / 1024).toFixed(0) + ' KB，自包含、无外部依赖）');
