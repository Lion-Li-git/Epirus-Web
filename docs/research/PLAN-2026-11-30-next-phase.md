# PLAN · 2026-11-30 下一阶段训练与量具方案（覆盖扩席、清无效贴、控废珠）

> 制定时刻：`2026-11-30 22:27 +08:00` · 基于基线：`v2.1.60`（`d45ca5ef`，全池 35 枚：`hard 17 / soft 18`，`selftest3` 全绿，`fx-pool1129c`）。
> 修订：`2026-11-30 23:40 +08:00` · Qoder 夜班把 §1.1/§1.2 的读数逐条对回 `champion-map/data/skill-report/*.json`（除 `DG-H1-S1200` 胜率应为 `50.33%`，原文写 `51.0%`，其余全部成立），并按此重写 §二（加列不改义）、§三 P1-A/P1-B（补在册负例与止损）、§四（补 `champ=` 与触发率前置）、Phase 4（夹具口径补 `DG-PG2` 与表序触发条件），新增 §五 卫生账。
> 状态：夜班已开工 —— Phase 0 量具 + `P1-A0` 零训练换席判定 + `P1-B` condWeight 首测臂；执行账见 [TRAINING-RUN-LOG.md](../TRAINING-RUN-LOG.md)。

---

## 一、核心诊断与口径纠偏（基于 `v2.1.60` 全池实时数据）

### 1.1 「浪费的贴贴」必须拆成两种完全不同的病

此前报告里常把 `curse` 使用总数与 `firestorm` 总数并看，混入了大量「出手贴了但被对方防御挡掉、并未落地」的局。按规则与 [pool-skill-report.mjs](../../tools/pool-skill-report.mjs#L142-L158)、[audit-lib.mjs](../../tools/audit-lib.mjs#L900-L958) 实测记录，必须严格区分两件事：

1. **天火闭环只算「贴中（`curseLanded` / `stickGames`）」之后是否引爆**：被挡住压根没贴上的部分不是“贴了不爆（未闭环）”，而是另一个维度的问题；
2. **「瞎贴被挡（`curseOk − curseLanded`）」浪费回合数与行动权，同样要单列治理**：目前池里几个表面 `curse` 最高的席位，`60%–82.5%` 的贴贴压根没落地，这直接拖垮了胜率与 Arena B。

`v2.1.60` 全池高 `curse` 席位的精确拆分（Stage 1 120 格普查实测）：

| 类别 | 席位（带位） | `win` / `Arena B` | `curseOk` | `curseLanded` | **被挡率** | `fsOk` / `fsHits` | `fsTaken/fsLegal` | 席局闭环 (`loopG/stickG`) | 真实诊断 |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| **真·空贴未闭环** (`fs=0/极低`) | `TM-S5-a40` (`soft`) | `44.7%` / `+8.97pt` | 212 | 191 | `9.9%` | `0 / 0` | `0 / 243` (`0.0%`) | `0 / 143` (`0%`) | 贴中 191 次，**0 次引爆**（真未闭环） |
| **真·空贴未闭环** (`fs=0`) | `TN-S5` (`hard`) | `43.3%` / `−2.57pt` | 210 | 178 | `15.2%` | `0 / 0` | `0 / 431` (`0.0%`) | `0 / 163` (`0%`) | 贴中 178 次，**0 次引爆**（真未闭环） |
| **真·空贴未闭环** | `L1B-S1200` (`soft`) | `51.3%` / `+17.95pt` | 59 | 59 | `0.0%` | `2 / 2` | `2 / 130` (`1.5%`) | `2 / 57` (`3.5%`) | 贴中 59 次只爆 2 次（真未闭环） |
| **已闭环 · 瞎贴被挡严重** | `TK-FS4` (`hard`) | `39.6%` / `−3.40pt` | 1546 | 270 | **`82.5%`** | `242 / 234` | `242 / 539` (`44.9%`) | `168 / 215` (`78.1%`) | 贴中后 78% 闭环；病在 1276 次盲贴被挡 |
| **已闭环 · 瞎贴被挡严重** | `FS2-LE26` (`hard`) | `36.7%` / `+14.52pt` | 1117 | 330 | **`70.5%`** | `452 / 427` | `452 / 877` (`51.5%`) | `228 / 251` (`90.8%`) | 贴中后 91% 闭环；病在 787 次盲贴被挡 |
| **已闭环 · 瞎贴被挡严重** | `LE-S2` (`soft`) | `41.9%` / `−2.52pt` | 1174 | 470 | **`60.0%`** | `594 / 564` | `594 / 1231` (`48.3%`) | `310 / 341` (`90.9%`) | 贴中后 91% 闭环；病在 704 次盲贴被挡 |
| **已闭环 · 低胜率重蓄** | `SOFT-RING-C3G25` (`soft`) | `34.5%` / `−32.56pt` | 944 | 621 | `34.2%` | `872 / 842` | `872 / 1405` (`62.1%`) | `397 / 421` (`94.3%`) | 闭环正常，但全池最弱、废电 172 |
| **已闭环 · 中度被挡+高废电** | `FS-DR` (`hard`) | `44.8%` / `+14.45pt` | 654 | 445 | `32.0%` | `587 / 557` | `587 / 1176` (`49.9%`) | `263 / 289` (`91.0%`) | 闭环正常，主要问题是废电 274 |

### 1.2 六张短板技能卡的现状瓶颈（`Stage 1` 格数 / 总次数）

| 技能 | `hard`（17 枚） | `soft`（18 枚） | 结构短板结论 |
|---|---|---|---|
| **坦克 `tank`** | `TA-H1-S600:27(252)`, `TK-FS4:17(137)` | `TA-R9:27`, `TA-S1:23`, `TK-FIELD-H2:19`, `TK-TAC-C16:26` | `hard` 真强位只有 `TA-H1-S600`（`+55.61pt`）；另一席 `TK-FS4` 仅有 `39.6% / −3.40pt` |
| **藤甲 `armor`** | `TA-H1-S600:102(3060)`, `TK-FS4:98(1484)` | `TA-R9:101`, `TA-S1:100`, `TK-TAC-C16:101`, `TK-FIELD-H2:5` | 同上：`hard` 缺第二枚高胜率且无 1546 贴的 `tank+armor` 载体 |
| **原型制御 `proto`** | `PROTO-H2:5(49)`, `PROTO-X1-S600:15(90)` | `PH-PG3-S600:5(46)`, `PH-S2:9(61)` | 全池 4 枚里 2 枚只有 `5` 格，且全部局限在 `PROTO / PH` 两系 |
| **激光眼 `laserEye`** | `FS-DR:12(112)`, `FS2-LE26:55(1452)` | `LE-S2:14(293)` | 全池只有 3 枚，且均带 `32%–70.5%` 盲贴被挡 + `113–319` 颗过期电珠 |
| **过载炮 `cannon`** | `PG-CN:18(160)`, `MT-TAC-B2K:1(6)` | `PG-CN-S1200:23(195)` | 实质只有 `PG-CN` 单一血脉，离开 `PG-CN` 几乎为空 |
| **转移伤害 `transfer`** | `TF-DEWASTE-A1:30(361)` | `TM-S5-a40:22(236)`, `TF2-RD:8(66)`, `TF2-DR:4(33)` | `hard` 只有 `TF-DEWASTE-A1` 1 枚；`soft` 高频 `TM-S5-a40` 带 `191` 次空贴未闭环 |

---

## 二、Phase 0 · 量具与反馈口径对齐（先校正尺子）

在 [audit-lib.mjs](../../tools/audit-lib.mjs#L956) 中，`loopRate = loopGames / stickGames` 已经以「贴中过的席局」为分母，但：
- 第 956 行 `detRate: curseOk > 0 ? firestormOk / curseOk : null` 仍把**全部出手（含被对方防手挡住的 `curseOk − curseLanded`）**算进分母，导致像 `TK-FS4`（`242 / 1546 = 15.7%`）与 `TM-S5-a40`（`0 / 212 = 0%`）的口径混淆。

**Phase 0 改动要点（修订版：加列不改义、复用已有尺、先堵空转）**：
1. **不重定义 `detRate`**（AGENTS §8「新尺 = 新列族」）：`detRate` 这个名字已经出厂在 `champion-map/data/firestorm-closure-1124.tsv` 的列头和页面行内显示里，改分母等于把旧读数静默换成另一把尺。改为**新增两列** —— `landRate = curseLanded / curseOk`（落地率，即 `1 − 被挡率`）与 `boomOnLand = firestormOk / curseLanded`（贴中后引爆强度），`detRate` 原义保留并在注释里写明它是**次数比、可 >100%**。门禁阻断线 `loopRate`、`FIRESTORM_BLOCK=false` 一律不动。
2. **「贴被挡」这一维早有在册量具，不许另造**：[firestorm-closure.mjs](../../tools/firestorm-closure.mjs#L57) 已经在算 `stick / land / boom / hit / dudRate / legal / taken / takeRate / loop`。Phase 0 的动作是（a）给它补上面两列；（b）把三列并列并进 [promote-champion.mjs](../../tools/promote-champion.mjs#L485-L491) 摘要与 `pool-skill-report`，印成「贴出手 / 落地率 / 按落地引爆」；（c）**重烘 `firestorm-closure-1124.tsv`** —— 该表仍停在 11-29、里面还列着已退役的 `TF-DR`，缺 v2.1.60 的 `TF-DEWASTE-A1 / RGMN-SOFT-A1 / MN-H2-FIX2`。
3. **旋钮归位（夜班 23:5x 实测更正）**：本条原写「`supfit-gd` 的 `arg()` 静默取默认、需要补未知参数守卫」—— **说错了**：[supfit-gd.mjs:26](../../training/proto2/supfit-gd.mjs#L26) 早就接了 `rejectUnknownFlags`（`pg-train` 同样有），实测 `--klW=0.1` 会打 `⛔ [supfit-gd] 不认识的参数` 并拒绝执行。⇒ 遗留问题只是**原 §P1-B 把 `pg-train` 的旋钮写进了 supfit 命令**（是 exit 64 响亮失败，不是假读数）：`supfit-gd` 没有 `klW / klTilt / shapeKey`，KL 锚与塑形只在 PG 臂里成立，已在 §P1-B 归位。

---

## 三、分阶段训练方案

**引用能指到行的边界**（修订：原文列的「`PROTO-DIFF` 无供体空底座扩散」「`seedWindow=fieldB` 负路径」在 [METHODOLOGY.md](../METHODOLOGY.md) 里查不到在册条目，`seedWindow` 只在 [TRAINING-RUN-LOG.md:356](../TRAINING-RUN-LOG.md#L356) 作为新旋钮登记、`PROTO-DIFF` 无在册结论 ⇒ 不当已证边界引用）：
- **§148.6 X2（负）/ X2b（正）**：融合起点 + **单**教师自由巩固 ⇒ 双卡全归零；同一融合起点 + **双父系教师**（教师键道必须 ⊇ 两父系键道）才保住 `tank 14% / armor long 12%`，且各卡仍弱于专职父系。⚠ X2b 只证到蒸馏这一步，**「再接短程 PG 保场B」不在它的结论里** ⇒ Phase 2 的 PG 收尾必须自带场B 判据。
- **v2.1.59 / v2.1.60 已证正路径**：`pg-train` 侧「冻结 `seatEnc..ctx` + 只训 `policyHead,cand` + `railgun#spend` + 负 `charge` + `klTilt` 核心卡（对手池不带 `fieldB`）」，四枚绿升（`MN-H2-FIX2 / TF-DEWASTE-A1 / RGMN-SOFT-A1`，`DR-DEWASTE-A1` 全门已过只等换夹具）。
- **⚠ 上面这条不能外推成「`supfit-gd` 也能训 `cand`」**：11-30 早班 `PROTO-SUP-D11` 在 `supfit-gd` 同训 `policyHead,cand` 造成行为整体塌缩；蒸馏侧的安全配置是 **`objective=cand + onlySeg=skillHead`**（`TM-SUP-C4…C9` 六臂实证），`onlySeg=policyHead` 单训则保行为但学不到部署（`TF-SUP-E1…E5`）。
- **下午已证的互斥**：`TA` 线的 armor 与 2P 在 `skillHead` 同一梯度预算里直接互斥（`armor:.08` 拉到 102 但 2P 退到 38.5%），且 2P 专科续训 5 臂最好只挪 `−0.2pt`（噪声内）⇒ 继续扫 `armor:` 权重属于重证已有结论。

### Phase 1（P0）· 清理「真未闭环空贴」+ 替代高被挡负资产 + `hard tank/armor` 强席翻倍

1. **P1-A · 为 `hard` 补出第二尊 `tank+armor` 强位，替下 `TK-FS4`（`win 39.6%, Arena −3.40pt, 贴出手 1546 / 落地仅 270`）**
   - **先认清瓶颈**：现役 `TA-R9`（`tank=27 / armor=101 / curse=0`）与 `TK-TAC-C16`（`26 / 101 / 0`）**形状已经达标**，缺的不是训练而是「hard 席位」。所以下面拆成两步，零训练那步先跑。
   - **P1-A0（零训练，先判定）**：直接拿 `TA-R9` 走 `promote --dry --support=2` + `90210/90211` 人席 + 6-seed Arena B，模拟「soft 现役包原位替入 `hard` 的 `TK-FS4` 席位」。注意这会让池变成 `hard 17 / soft 17 = 34`，需要在同一笔里裁定「补一枚 soft」还是「接受 34 枚」并把结论写进 CHANGELOG，不许留成隐式缩池。
   - **P1-A1（训练臂，只在 A0 不合格时才开）**：若 A0 的人席 / `2p-rule` / 场B 任一项退化，就从 `TA-R9` 起走 v2.1.59 那套冻结编码器配方（`pg-train --onlySeg=policyHead,cand --biasKey=railgun#spend --klTilt=tank,armor,guard,reflect,gun,snipe,sword`，对手池不带 `fieldB`），**目标只修 A0 暴露的那一项**，不要再扫 armor 权重。
   - **预期效果**：`hard tank/armor` 真强席 `1 → 2`，一次摘掉全池最大被挡贴源（`1276` 次没落地）与 `−3.40pt` 拖累包。
   - **夹具口径**：`TK-FS4` 确实不在 `fx-pool1129c` 真包席（`hard[:4]` 表序 = `DG-H1-S1200 / DR-R3E / FS-DR / FS2-LE26`）⇒ 替它本身不换夹具；但**新载体的包名若按表序挤进 `hard[:4]` 或 `soft[:1]`，`fixtureKey` 仍要换代**（详见 Phase 4 修正）。

2. **P1-B · 用 `--condWeight` + 无 `fieldB` 冻结编码器 PG 治理 A 类真未闭环空贴（`TM-S5-a40`, `TN-S5`, `L1B-S1200`）**
   - **先读在册负例（AGENTS §15，别把它当新发现）**：
     - `TN-S5-CURSE-A5`（11-29 夜班，`avoidCurse=0.70` + `curse:-0.60`，4800 局）**已经做到 `curse=2 / taunt=35`，但 multi 场B=0、农民胜率 0% ⇒ ⛔**（[TRAINING-RUN-LOG.md:307](../TRAINING-RUN-LOG.md#L307)）；同法 `MT-H2-CURSE-A7.seg8400` 到 `curse=1` 也栽在 multi 场B（:305）。
     - `L1B-TAC-E1/E2` 只到 `curse=4` 且场B `−0.03 / −0.12` ⇒ ⛔（:371）；`MT-TAC-B2L/B2M` 到 `curse=3` 后空贴目标回弹（:374）。
     - 11-30 早班 `TM-SUP-C4…C9`：C9 做到 `curse=2` 但 `miniT` 掉到 3（线是 `≥4`）⇒ 止损；`TF-SUP-E1…E5` 的 `packBeadSpend` 覆写率只有 `93 / 76720 = 0.12%`，模型仍不花珠。
   - **实验臂 1（唯一新变量 = `--condWeight`）**：[supfit-gd.mjs:1323](../../training/proto2/supfit-gd.mjs#L1323) 的 `--condWeight` 自 `74e2b29e` 合入后从未跑过。首臂 `--teacher=packNoCurse:<现役 TM-S5-a40> --condWeight=25 --objective=cand --onlySeg=skillHead`，同笔预登记 `condWeight=1` 的零剂量对照（今早已证的 C 系配方）。原方案的「`+ klW 锚`」删掉 —— `supfit-gd` 没有这根旋钮，静默走默认等于没锚。
   - **触发率前置门槛（判"这臂有没有在动"，不是验收判据）**：第一枚产物落盘立即读 `teacherConditionalStats` 的 `overrides / calls`；**覆写率 <0.5% 判「空转」**，先修采集（加大诅咒决策的暴露面）再谈加权剂量，不许直接进 Stage 1 出读数。
   - **验收线（三项同时成立才算过）**：`curse ≤2` 格 **且** `miniT ≥4` **且** `transfer ≥20`；**硬止损**：`multi` 或 `long` 场B 归零、`seatKill > 0`、`win` 较母本跌逾 3pt ⇒ 立即停，不继续加剂量、不批量测剩余快照。过线才进 `exam-fb → 人席 → 6-seed Arena B → promote`。
   - **实验臂 2（对照：冻结编码器 PG）**：`pg-train --onlySeg=policyHead,cand --shapeKey=curse:-0.65 --klW=0.10 --klCand=0.04 --klTilt=<本包核心卡>`（无 `fieldB` 对手池）—— 这条与 A5 的差别只有「对手池不带 fieldB + klTilt 组合」，预注册时必须写明，否则属于同族加档。
   - **顺序**：`TM-S5-a40` 首臂出读数之前，`TN-S5` / `L1B-S1200` 不开。
   - **夜班首轮读数（11-30 00:0x，两臂都落盘，见 [TRAINING-RUN-LOG.md](../TRAINING-RUN-LOG.md) 顶部）**：
     - `TM-CW25-F1`（`packNoCurse` + `condWeight=25`）：覆写率 `0.89%` 过门槛 ⇒ 剂量确实改得动行为。Stage 1 **`win 44.67% → 49.25%`、`curse` 覆盖 `25 → 9`、贴出手 `212 → 73`、`transfer` 保住 21**，但 **`miniT 4 → 2`** ⇒ 未过验收线，不入池。这把"少贴 ↔ 少爆 ↔ miniT 掉"从两次孤例升级成**同梯度预算互斥的第 3 次独立复现**（另两次：C9 `miniT=3`、11-29 `TN-S5-CURSE-A5` 场B 归零）。
     - `TM-GRAB-F1`（新教师 `packGrabFs` + `condWeight=8`）：**覆写只有 `25 / 7427 = 0.34%` ⇒ 按前置门槛判空转**，不进机制结论。按**每决策率**比较两套口径：普查 `243 / 29683 = 0.82%` vs 自访 `0.34%` ⇒ **同量级**（我 00:0x 先写的"差一个数量级"是拿绝对数比不同分母，已更正）。00:1x 又实测：把采集换成真包夹具口径后覆写率反而更低（`1 / 669 = 0.15%`）⇒ 瓶颈不是暴露面而是**覆写信号的绝对预算**，`TM-GRAB-F2` 因此改跑 `groups=6000 × condWeight=50`。
     - **口径提醒（写进方法论账）**：条件覆写率是**采集配置 × 剂量**的函数，不是包的属性；比较两臂的覆写量必须同分母（同 `groups` 或改看**覆写绝对枚数**），否则会把"看不见"读成"不改"。
     - `TM-GRAB-F2`（`groups=6000 × condWeight=50`）：**仍然空转** —— 覆写绝对数只有 `40`（门槛 150），留出 ll 起点即终点，产物 `wid` 与母本逐字相同。⇒ **条件覆写这条路教不动"抓手"**：这类决策在原包自访轨迹里天然稀有，加权再高也只是给几十枚标签放大。
     - **抓手这一维在册早有答案**（00:4x 查账所得，别再自造机制）：11-24 `nov24-fsclose-*` 用「底座自访 + 天火专精当 `--teacher2` + `teacher2frac` 剂量网格」把抓手率从 0 抬到 **48–59%、局闭环 84–93%**，**代价是 `G5[long]` 超 ≤25 线**（0.10/0.35 档多粒全塌，§4.29 判"剂量移动塌的概率"作废）。⇒ 本方案的 P1-B 正式改口径：**"清无效贴"与"教抓手"是两个目标，后者要连带付 G5 的代价**，不许只拿 takeRate 单维判好坏。**00:5x 收口**：首臂 `TM-GRAB-F3`（`--teacher2=pack:FS2-LE26 --teacher2keys=firestorm --teacher2frac=0.20`）与补件 `TM-GRAB-F4`（再加 `--rareOnly=firestorm --rareFrac=0.5`）都跑完，**两臂的天火标签都是 0**（F4 印 `t2=3094 次咨询 ‖ 命中键道 0`）⇒ 11-24 那条配方**搬不动到 `TM` 血脉**：键道门只看 teacher2 自己选什么，学生不用的键道不会被凭空激活。P1-B 今晚定论：清无效贴能做到 `curse 25→9` 但 `miniT` 掉到 2；抓手这一维在 `condWeight` 1/8/25/50 + `rareFrac=0.5` 下全空转 ⇒ **不再扫剂量**，下一班换打 B 类"盲贴被挡"的目标选择。

3. **P1-C · 淘汰 `SOFT-RING-C3G25`（`win 34.5%, Arena −32.56pt, curse 944, 废电 172`）**
   - 不做原地抢救，直接预留为下一个通过 `promote + 6-seed Arena B` 的 `soft` 新候选（优先由下方 Phase 2 产出的新 `laserEye` / `proto` / `cannon` / `purify` 候选替出）。

---

### Phase 2（P1）· 跨血脉扩散四张核心稀缺卡（`proto`、`cannon`、`laserEye`、`transfer`）

按 `METHODOLOGY §148.6 (X2b)` 与 `v2.1.56 TK-FIELD-H2` 已证正路径：**强底座 + 高覆盖供体融合（`pack-fuse`）+ 双父系教师 `supfit-gd`（`--teacher=pack:<供体> --teacher2=pack:<底座> --teacher2frac` + `--rareFrac`，蒸馏侧 `--objective=cand --onlySeg=skillHead`）→ 短程冻结编码器 `pg-train --onlySeg=policyHead,cand` 保 `场B` 与人席**。
> ⚠ 修订要点：蒸馏段**不许把 `cand` 放进 `onlySeg`** —— 11-30 早班 `PROTO-SUP-D11` 同训 `policyHead,cand` 直接改写整体行为；`cand` 只在 RL 侧（`pg-train`）安全，这条区分是本方案能否复现 X2b 的关键。

1. **扩充 `proto`（从「仅 1 枚高频 + 3 枚偏弱」扩到 `hard 3+ / soft 3+` 跨系载体）**
   - **组合 1（非 `PROTO/PH` 跨系，进 `hard`）**：`PROTO-X1-S600`（`+33.77pt, proto=15, holo=24`）× **`JN-DR`**（`+37.43pt, jinshield=26`）或 **`DG-H1-S1200`**（`win 50.33%`，实读 `stage1.winRate`）双父教师扩散 + 短程 PG；保住 `proto ≥ 10–15` 且保留底座高胜率与正 `Arena B`。
   - **组合 2（`TK/TA` 兼容线）**：在 `TK-FIELD-H2`（已有 `holo=51, tank=19`）或 `TA-H1-S600` 侧以 `PROTO-X1-S600` 做轻量扩散，力争顺带产出一枚 `tank + proto` 双携载体。

2. **扩充 `cannon`（打破 `PG-CN` 单系 2 枚孤岛，目标 `hard 3 / soft 2`）**
   - **切入点 1（利用已有引线）**：`MT-TAC-B2K`（`hard`, `win 55.25%`）在 Stage 1 已有 `cannon=1(6)` 与 `miniT=4`、`curse=2`；用 `--teacher=pack:PG-CN --teacher2=pack:MT-TAC-B2K --rareFrac=0.25` 双教师拉大 `cannon` 比例，再接 `klTilt=cannon,miniT,gun,sword,snipe,guard,reflect` 短程 PG 把 `cannon` 拉至 `10+` 格。
   - **切入点 2（高 Arena B 新血脉）**：`PG-CN`（`+30.38pt, cannon=18`）× **`JN-DR`**（`+37.43pt`）或 `DG-H1-S1200` 双教师扩散，产出非 `PG-CN` 家族的 `cannon` 强载体。

3. **治 `laserEye` 席位并补强（降 60–70% 瞎贴被挡率 + 砍废电珠）**
   - **短期手术（针对 `LE-S2` `soft`, `Arena −2.52pt`）**：`LE-S2` 不在 `fx-pool1129c` 夹具前四中；用 `MN-H2-FIX2` 同款冻结编码器配方，以 **`klTilt=laserEye,firestorm,gun,sword,snipe,guard,reflect`** 死保激光眼（`≥12`）与天火闭环，同时加温和 **`--shapeKey=curse:-0.35,charge:-0.45` + `--biasKey=railgun#spend`**，专门压缩“对防席盲贴被挡”（`blockRate 60% → ≤25%`）与废电珠（`113 → ≤40`），把 `LE-S2` 从 `-2.52pt` 拉回正收益再替换原位。
   - **跨系扩出新 `laserEye` 载体**：通过 `FS2-LE26` × 强绿底（如 `TA-H1-S600` 或 `JN-DR`）做双父扩散，为 `soft`（可替 `SOFT-RING-C3G25`）或 `hard` 新增第 4 枚低盲贴、低废电的 `laserEye` 载体，摆脱必须靠高 `curse` 才带得起 `laserEye` 的绑定。

4. **扩充 `transfer`（`hard` 从 1 枚扩至 2 枚；`soft` 清旧废）**
   - **途径 1**：`TM-S5-a40` 在 Phase 1B 清掉 `212` 次空贴后即成为 `soft` 干净的 `transfer=22 + miniT=4` 载体（原地替掉旧 `TM-S5-a40`）。
   - **途径 2**：以新近稳入 `hard` 的 `TF-DEWASTE-A1`（`+33.21pt, transfer=30, curse=2`）作供体，向 **`DR-DEWASTE-A1`**（`+29.54pt`）或 `PUR-H1-S600` / `RD-PG` 做小比例融合 + 双父教师蒸馏，为 `hard` 补出第 2 枚独立血脉的 `transfer`（`≥10` 格）与 `drain/purify/rod` 复合载体。

---

### Phase 3（P2）· 降低「盲贴被挡率」的训练期精准机制（不急加全局 env 旋钮）

针对 `TK-FS4`（`82.5%` 被挡）、`FS2-LE26`（`70.5%` 被挡）、`LE-S2`（`60.0%` 被挡）暴露出来的共性弱点——**模型习惯对举着 `guard / reflect / bagua` 等免疫/防手或已有符咒的对手继续点 `curse`**：
- 先在 Phase 1/2 观察「冻结编码器 + 温和 `curse:-0.35` + 保护 `firestorm`」能否靠自然胜负奖励把 `curseLandRate` 从 `17%–40%` 拉高到 `≥65%`；
- 若仅靠统一 `curse` 负权会误伤有效 `curse → firestorm`（使 `firestorm` 连带塌掉），再在 `pg-train.mjs` 塑形事件里新增**区分「有效落地 `curse`」与「被挡无效 `curse#blocked`」**的窄局部键（只作用于 `--shapeKey`，不新增 env 旋钮，遵守 [AGENTS.md](../../AGENTS.md) env ≤ 40 红线）：只罚 `curse#blocked`，不罚甚至微奖能成功落地接天火的 `curse`。

---

### Phase 4（P3）· 夹具换代批与遗留收口

**夹具口径修正（原文只点名三席，漏了两处）**：`fixtures.tsv` 的真包席是 **`hard[:4] + soft[:1]` 的表序**，而 `pool-members.tsv` 实际是**字母序**（不是强度序）⇒ 现役五席 = `DG-H1-S1200 / DR-R3E / FS-DR / FS2-LE26` + soft 首席 **`DG-PG2`**。所以换夹具的触发条件是「这五席里任何一席换了 `wid`」，而不是「替换了某枚特定包」；连 P1-A 换入的新载体只要包名按表序挤进前五也算。每次 `pool-add --audit` 之后必须先用 `pool-skill-report` 核对 `fixtures.tsv` 声明与实际取包一致，再决定是否 bump `fixtureKey`。

当 Phase 1–2 完成后，池里涉及夹具的待替换席位是 `DR-R3E`、`FS-DR`、`FS2-LE26`（`DG-H1-S1200`、`DG-PG2` 暂无替身）：
1. 用已过全门的 **`DR-DEWASTE-A1`**（`+29.54pt` 全正、过期电珠 `266→26`、花珠率 `55.2%`，见 [TRAINING-RUN-LOG.md:412](../TRAINING-RUN-LOG.md#L412)）替 `DR-R3E`；
2. 用 Phase 2 训出的低被挡贴、低废电版替 `FS2-LE26` / `FS-DR`；
3. 统一将 [fixtures.tsv](../../champion-map/data/skill-report/fixtures.tsv) `fx-pool1129c` 升级为新代 `fixtureKey`，执行全池重测重烘与四图自检（注意同步保持 `v2.1.60` [viewer.mjs](../../champion-map/viewer.mjs#L3283-L3299) 的三线性采样不变），并把停在 11-29 的 `firestorm-closure-1124.tsv` 一起重烘（它还列着已退役的 `TF-DR`）。

---

## 四、统一验收漏斗与止损线

1. **任何新候选落盘即测**：`selftest3` 6 腿全绿 + 第一枚产物立即验血统（[AGENTS.md](../../AGENTS.md) §16）。参数量按 `dims` 现算，别照抄常数：当前 obs6 基础 `16561`、带 `tacBias` 为 `16741`（原文写死的 `v:92 / obs6 / 16561` 在 `tacBias` 臂上必然不等）。
2. **先证「机制真的被调用」**（11-30 早班两次栽在这里）：凡走条件教师 / 状态窗 / 候选偏置的臂，落盘先读 `teacherConditionalStats.overrides / calls` 与旋钮自证行；**触发率 <0.5% 判空转**，先修采集不出读数；产物 `wid` 与母本相同 = 根本没动权重，直接止损不批量。
3. **Stage 1 快筛（先过才能进 `Arena B / promote`）**：
   - 扩散臂：目标新卡 `Stage 1 ≥ 8` 格且原底座核心技能不流失；
   - 去空贴/降被挡臂：对 `fs=0` 包 `curse` 降至 `≤2` 格**并保住本包卖点卡**（`TM` 要 `miniT≥4 / transfer≥20`，`TN` 要 `taunt≥30 / holo≥25`）；对 `fs>0` 包用**新列**判：**`landRate ≥60%` 且 `loopGames/stickGames ≥75%`、`firestorm` 不崩**（`detRate` 保留原义，只作历史对照，不许拿新口径读旧行）；
   - 去废蓄臂：电珠过期较母本显著下降（参考 `MN-H2-FIX2` `-78%`、`TF-DEWASTE-A1` `-66%`、`RGMN-SOFT-A1` `-80%`、`DR-DEWASTE-A1` `-90%`）。
4. **读数一律 A/B/C 三列同看并带 `champ=` 夹具戳**（AGENTS §7）：批量表必须有 `champ` 列，不同夹具的读数不混表。
5. **行为与实力终门**：`exam-fb`（`multi` + `long` 两档，任一档归零即 ⛔）、`90210/90211 seatKill = 0`、`promote --dry --support=2` 0 阻断、`Stage 2` 有核消融、`6-seed Arena B` ≥ 母本或 ≥ 同带基准，入池走 `promote --dry → measure-point --bake → pool-add → check-canonical-seat → pool-add --audit → build-pool-bundle --split → rebuild-map → map-selfcheck → 三条难度阶梯（2p-rule / 5p-multi / 5p-long）→ 按改动面跑门`。
   - ⚠ 共享工作树里**禁 `gate-all --auto`**（会与并班抢临时产物）；改按 `--group=training` / `--part=probe-instruments` 这类窄组跑，并写明「不是整轮」。门只许用 `tools/np-test.mjs --part/--group`，直接 `node tools/gates/*.mjs` 是模块、会空日志 exit 0 假绿。

---

## 五、Phase 5（用户 11-30 夜增令）· 仓内卫生与仓外隔离区盘点

> 用户原话：「有空的时候研究一下目前仓内有没有哪些卫生问题或者遗漏，例如我发现现在有一个包进图之后没有测过线。以及分析移出仓外的一大堆东西，有哪些是已经确认不用可以删掉的，你早上汇总一下。」

1. **在册未测线对账（用户已现场抓到一例）**：以 `champion-map/data/page/pool-members.tsv` 为基准，对 `readings/current.tsv`（按 `pack_id` 聚合 `ruler_id` 集合）、`skill-report/*.json`、`display.tsv`、`projections.tsv`、`features.tsv`、`feasibility.tsv`、`arenaB-conditions-1118.tsv`、`firestorm-closure-1124.tsv`、`js/pool-packs/*.js` 做集合差集，输出「哪一枚、缺哪几张尺、缺在哪一档」。**差集要落成可重跑的量具**（`tools/` 下一件 + 一条断言），不许只在会话里手跑一次就完（AGENTS §「新尺配新门，尽量少加」：优先给既有门加腿而不是新开门号）。
2. **文档漂移清零**：`MN-PG / TF-DR / RG-MN / nov21-armor-tzt2d / MT-DR / MN-DR / ROD-DR / MX8-R6C-KL` 等已退役包，凡在 `README.md` 现状面、`tools/`、数据表里仍被当活物的引用，与删除同一笔清零（AGENTS §19）；`CHANGELOG.md` 历史节保留不动。
3. **在册表新鲜度**：`firestorm-closure-1124.tsv` 停在 11-29 且仍列退役 `TF-DR` ⇒ 随 Phase 0 重烘；`fixtures.tsv` 的「声明五席」与「实际取包」之间加一条自检（表序是字母序，池换代后容易悄悄错位）。
4. **仓外隔离区盘点**：`D:\code\Epirus-Web-artifacts-quarantine`（11-30 实测 **830 MB / 46 个顶层条目**，大头 `cleanup-2026-11-24` 304 MB、`baseline-c6a62d4f` 210 MB、`cleanup-2026-11-29-carriers` 13 MB）逐条与 `champion-map/data/registry.tsv`、`page/lineage.tsv`、现役文档引用对账，分「在册有主（不许动）/ 已被现役取代（可删候选）/ 纯日志与缺侧车孤儿（可删候选，缺哪一半单独点名）」三类，早上交可删清单 + 可回收体积。**本轮不物理删除**（AGENTS §24，11-19 NVMe TRIM 事故 800 枚在册权重）；真要放手也只挪 `cleanup-<日期>-pruned`，等用户点名再清盘。

---

## 六、夜班执行序与留痕（防中途崩溃）

- 顺序：`Phase 0 量具` → `P1-A0 零训练换席判定` → `P1-B condWeight 首臂 + condWeight=1 对照` → `P1-A1（仅当 A0 不合格才开）` → `§五 卫生账 1–4` → 早上汇总。
- 并发上限：同时在跑的训练 / 评测子进程 **≤2**；后台任务靠自动通知，不前台 sleep 轮询（AGENTS §12）。
- 每完成一块：先看真实时钟（AGENTS §13），再把「文档 + 数据 + 代码」同笔 commit，实质性改动直接 push；预注册（命令 + 唯一变量 + 止损线）必须在开臂之前落账，不在事后补。
- 大文件不整读：`readings/current.tsv`（约 7 万行）、`CHANGELOG.md`、`champion-map/viewer.mjs`、`tools/pool-add.mjs` 一律走差集脚本或窄窗 grep，省上下文也防抄错锚点。
- 不提前收工：计划跑完不等于收工，续班上仍有余量时把 §五 与 Phase 2 的预注册补齐再停。
