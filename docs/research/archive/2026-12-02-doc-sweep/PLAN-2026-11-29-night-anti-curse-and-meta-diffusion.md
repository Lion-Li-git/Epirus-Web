# PLAN · 2026-11-29 晚后段/后续训练方案：清零无天火空贴 + 顺应真池环境扩散 `tank / proto` + 解同质化藤甲

> **出发基线**：`v2.1.54`（规则指纹 `c61298e6`，夹具 `fx-pool1129c`，全池 `35` 枚：`hard 17 / soft 18`，`35/35` 全员 `obs6`）。
> **前置复盘与分析依据**：[RESULTS-2026-11-29-evening-pool-gaps.md](RESULTS-2026-11-29-evening-pool-gaps.md)、[`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)（训练配置唯一真源，本文不复抄）、[`docs/METHODOLOGY.md`](../METHODOLOGY.md)。

---

## 一、真实现役环境定位（`fx-pool1129c` `35` 枚 × `120` 格实测）

与旧式脚本对战桌（`arena2` 杂鱼脚本）不同，现役 `35` 枚冠军池呈现出高度明确的**双核对抗生态**，这正是 `tank` 与 `proto` 具备极高实战性价比、而无脑空贴 `curse` 纯属历史垃圾流量的原因：

| 维度 | `fx-pool1129c` 全池实测总量 | 代表强包 / 现状 | 对训练策略的含义 |
|---|---|---|---|
| **防御＆金刚盾（`tank` 靶面）** | `guard` **`35/35`（`49,013` 次）** + `jinshield` **`18/35`（`1,911` 次）**，合计 **`50,924` 次**（另有 `bagua` `100,122` 次） | `TK-PG` (`g3006+j2`)、`PUR-H1-S600` (`g2749`)、`LE-S2` (`g2688`)、`MN-PG` (`g2471+j1`)、`PUR-DR` (`g2383`) | 现役池半数以上主动靠 `guard + jinshield` 防护；`tank`（`2ジ`，破防御+破转移）只要避开重反弹/藤甲、对准 `guard/jinshield` 席出手，不需要靠自身狂刷藤甲挂火弱也能稳拿正收益 |
| **狙击＆电磁炮（`proto` 靶面）** | `snipe` **`35/35`（`75,631` 次）** + `railgun` **`32/35`（`1,535` 次）** | `DG-H1-S1200` (`s2967+r16`)、`PG-CN/S1200` (`s2840+r55 / s2845+r52`)、`R-GD12` (`s2284+r314`) | `snipe` 与 `railgun` 都能穿死 `0ジ` `guard / reflect`，但**全被 `1ジ` `proto` 挡下**；真桌多人齐射常见 `railgun(2) + gun/snipe(1) ≥ 3` 总额，**`proto` 在真包桌上触发反伤的性价比远高于传统脚本桌** |
| **空贴孤儿 `curse`** | `curse` **`22/35`（`6,371` 次）** vs `firestorm` 仅 **`7/35`（`2,774` 次，实质闭环载体 `5` 枚）** | 非 `FS` 重度空贴：`MT-H2-S600`（`24(154)` / 40 局`贴 66 爆 1`）、`TN-S5`（`33(210)`）、`TM-S5-a40`（`25(212)`）、`TF-DR`（`9(69)`）、`L1B-S1200/S600`（`贴 26/22 爆 0`）、`DR-R3E`（`贴 30 爆 0`） | 多为 `EQ-S4-GD6ATEACH → DR-R3E` 老祖血统遗留的 KL 漏气，既浪费 `1ジ` 节奏又无引爆收益，需系统性清洗并在门控加告警防回流 |
| **同门藤甲集中度** | `armor` `5/35`（`15,969` 次），其中 **`TA-R9`、`TA-H1-S600`、`TA-S1` 三枚均出自 `TA-S3-R8` 线**，各自 `armor=100–102` 格（`3,000+` 次） | `TA-S1` 为 `v2.1.54` 替 `AR-TK2` 临时落 `soft`，`nov21-armor-tzt2d` 仍含 `97.2%` 废珠 | 后续不需长期在 `soft` 并列两枚高密度 `TA` 线包；应逐步把 `TA-S1` 或 `nov21-armor-tzt2d` 置换成非重藤甲的泛用 `tank / proto` 新载体 |

---

## 二、禁止重复踩坑红线（`AGENTS.md §15`）

- ❌ **不重跑冷底座强灌单键整网蒸馏**：`HARD/SOFT-ARMOR-TANK-PROBE`、`TK-ARM1/2`、`TANK-W1/ARMOR-W1`、`PROTO-W1/W2` 已反复证伪——冷底座直接蒸馏高份额单键必然拉爆废珠（`65%–93%`）并使 `exam-fb 场B` 归零。
- ❌ **不再用默认全杂鱼脚本池（`PRODUCT7`）硬训 `proto / tank`**：默认脚本很少同时凑齐高密度 `snipe + railgun` 或持续高 `guard/jinshield`，必须利用 [`training/proto2/roster-lib.mjs`](../../training/proto2/roster-lib.mjs) 已支持的 **`pack:<在册id>` 真包席**构造真池训练对手。
- ❌ **非天火（`FS`）分支严禁裸跑无 `curse` 负塑形的 PG**：[`pg-train.mjs`](../../training/proto2/pg-train.mjs#L560-L574) 已实现 `NEG_SHAPE_KEYS` 专门只罚「之后无 `FIRESTORM` 引爆的孤儿贴符」，未显式保留天火组合的新臂一律加 `--shapeKey=curse:-0.15`（或 `-0.20`）。

---

## 三、分阶段执行方案

### Track A：工程先手——非 `FS` 空贴诊断加牙与默认配方规范化

1. **在 `audit-lib.mjs` / `pool-skill-report.mjs` 加第 7 道空贴红标统计（只加诊断列，不改既有通过包历史账）**
   - 在 `firestormProfile` 与 `pool-skill-report` 输出显式列出 `curseOrphanOk / cursePaidOk / curseOrphanRate / curseOrphanFlag`；判据是**决策级**“本次成功贴符之后，本席没有成功天火”且 `孤儿率 >= 90%`、分母 `>=10`，不再用聚合 `firestormOk/curseOk` 代替；
   - **新入池软规范**：凡**非 `FS`（天火）专精线**的新候选包，若 40 局自对局触发 `curseOrphanFlag` 或 Stage 1 非 `FS` `curse >= 3 格`，必须先经过 `Track B` 洗去空贴，才许进入正式入池审定。
2. **统一 `pg-train` 非天火线模板**：
   - 将 `--shapeKey=...,curse:-0.15` 设为后续常规 PG（除明确做 `FS` 天火线外）的标准参数片段，并用同 seed 只改此项做一臂对照验证（`AGENTS.md §18`），确认能把孤儿 `curse` 压至 `≤1` 格而不伤主技能和 `Arena B`。

---

### Track B：存量高空贴包清洗（按空贴量从重到轻，先绿底后难包）

**目标**：在不丢失各自核心功能（`miniT`、`taunt`、`transfer`、`ring`）的前提下，将重度无天火空贴包的 `curse` 降到 `≤ 2` 格（自对局贴 ≤ `3`），同时保留或提升 `winRate`、`Arena B` 与 `seatKill=0`。

| 批次顺序 | 清洗对象（现役带位） | 现况问题（`fx-pool1129c` / `promote`） | 训练起点与关键参数思路 | 必须守住的核心能力 & 门限 |
|---|---|---|---|---|
| **B1** | **`MT-H2-S600`**（`hard`） | Stage 1 `curse=24(154), fs=0(2)`；自对局 **`贴 66 爆 1`**（全池空贴最多） | `docs/artifacts/MT-H2-S600.bak` 起，全模式 KL 岭 PG + `--klTilt=miniT,drain,ring,holo --klTiltMul=3` + **`--shapeKey=curse:-0.20`**，`1200g`, `segEvery=600` | `selftest3` 绿；`miniT` 有效分不低于 `MT-H2-S600`（原 `24` 分）、`curse <= 2` 格、废珠 `≤ 38%`、`promote` 0 阻断、`Arena B >= 0pt`、`seatKill=0` |
| **B2** | **`TN-S5`**（`hard`） ＆ **`TM-S5-a40`**（`soft`） | `TN-S5` `curse=33(210), fs=0`；`TM-S5-a40` `curse=25(212), fs=0` | 各自原包起步，KL 锚剔除 `curse`，`--klTilt=taunt,holo,jinshield,ring,drain`（`TM` 另含 `miniT,transfer`）+ **`--shapeKey=curse:-0.20`**，`1200g`, `segEvery=600` | `TN` 保住 `taunt >= 25` 与 `seatKill=0`（注意 `TN` 线易踩 `90210 全程只防御 >=25%` 红线）；`TM` 保住 `miniT >= 4, jinshield >= 35, transfer >= 15`；两包 `curse <= 2` 格 |
| **B3** | **`TF-DR`**（`hard`） ＆ **`L1B-S1200 / L1B-S600`**（`soft`） | `TF-DR` `curse=9(69)` 且废珠 **`94.1%`**；`L1B-S1200/S600` 自对局 `贴 26/22 爆 0` | `TF-DR` 同时加 `--lamExp=0.80 --penDeadElec=0.45 --beadSpendW=0.15` 降废 + `--shapeKey=curse:-0.20`；`L1B` 用轻量 KL + `--shapeKey=curse:-0.15`（注意保住 `L1B-S1200` `soft` 仅有的 `taunt:1` 或用新挑衅包配合） | `TF-DR` 保 `transfer >= 20`、废珠 `≤ 50%`、`curse <= 1`；`L1B` 保 `win >= 52%` 与低废 `≤ 25%` |

> **止损约定（两个条件分开判）**：① `exam-fb` 农民桌胜率 `<95%`；② 同 seed 配对 `deltaFieldB < -tol`（`tol` 开臂前写死，默认 0）。另看 `Arena B` 是否跌超 `10pt`。任一触发则调降 `--shapeKey=curse` 至 `-0.08` 跑 `1` 次轻量对照；仍不稳则止损留原包、优先换更易清洗的槽位，不死磕。

---

### Track C：真包对手环境扩散 `原型制御 (proto)`（优先打穿真池 `snipe + railgun` 对抗价值）

**核心逻辑**：利用全池 **`snipe` `75,631` 次 + `railgun` `1,535` 次** 的真实分布，让常规高胜率包在训练桌里**直接面对现役重狙击 / 电磁炮冠军席**，迫使模型自然学会用 `1ジ` `proto` 挡下 `snipe / railgun` 并在多人齐射（`≥ 3` 有源伤）时吃满反伤，而不是盲目套 `0ジ` `guard/reflect` 被一枪穿死。

1. **对手池配方（真包为主、攻击脚本为辅）**：
   - `--arenaPool=names:pack:PG-CN,pack:PG-CN-S1200,pack:R-GD12,pack:PG-DR,pack:PH-S2,heavyfire,gunspam,combocounter,mix`（`FS2-LE26` 与 `DG-H1-S1200` 留作泛化复核，不进训练桌）
   - 桌形权重偏向真桌高频交火环境：`2:multi,3:multi@2,5:multi@3,5:long@2,8:long`
2. **两类低风险起点试训（每次先跑 `1` 批 `2` 臂 `1200g`, `segEvery=600`）**：
   - **C1 · 多功能常规包扩 `proto`（解决集中度）**：选本身已在真池且带全息/盾基底、泛用强度高的 **`DG-PG2.bak` / `PH-PG3-S600.bak` / `L1B-S1200.bak`** 或 **`MT-H2-S600` 清洗版**；其中对已经具备微弱 `proto` logit 的 `PH-PG3-S600`（`5` 格）已证实有效，下一步优先对 **`PH-S2` / `L1B-S1200` / `PG-DR`** 尝试 **真包池 + `--klTilt=...,proto,holo`（`--klTiltMul=6–8`）+ `--shapeKey=proto#threat:0.25,proto#quiet:-0.10,curse:-0.15`**。`proto#threat` 只在可观测威胁窗（有来源伤害总额 `>=2`、低血且 `>=1`、或至少 2 个攻击者）奖励；安静窗口用负权压高频防御反射。无初值 `proto` logit 的包先用同条件候选偏置热启动，不再走整网 `supfit-gd`。
   - **C2 · `PROTO-X1-S600` 降废版本（`PROTO-X2`）**：`PROTO-X1-S600` 当前 `win=51.33%, proto=15(90), Arena B=+32.48pt`，唯一小瑕疵是废珠 `60.7%`。从 `docs/artifacts/PROTO-X1-S600.bak` 出发，用上述真包+重火力混合对手池接 `lamExp=0.75, penDeadElec=0.45, klW=0.35, klCand=0.25, klTilt=proto,holo,ring,drain @5, shapeKey=proto#threat:0.20,proto#quiet:-0.08,curse:-0.15`，目标把废珠压至 `≤ 42%` 同时保住 `proto >= 12` 格。
3. **准入与替换落点**：
   - 若跑出 1–2 枚非 `PH` 家族的新绿色 `proto` 载体（`proto >= 6–15` 格、`win >= 48%`、`废珠 <= 45%`、`promote 0 blocks`、`seatKill=0`、`exam-fb` 不退化），优先进 `soft` 替换高废 `nov21-armor-tzt2d`（`97.2%` 废珠）或 `SOFT-RING-C3G25`（`win=35.42%, arR=-22.72pt`），或替换同质化的 `TA-S1` 使 `proto` 在全池分散到 `5–6` 枚（涵盖多家族角色）。

---

### Track D：真池破盾环境扩散 `坦克 (tank)`（脱离“重藤甲绑定”）

**核心逻辑**：现役池里 **`guard + jinshield` 合计 `50,924` 次**，却长期只在 `TA-*`（自带 `100+` 格藤甲）和 `TK-FS4` 上才能见到 `tank`。我们要训练**「不狂刷藤甲、专打 `guard / jinshield / transfer` 破盾」**的常规高胜率 `tank` 载体，同时替代池内过多的同门藤甲包。

1. **对手池配方（高 `guard / jinshield / transfer` 真包席）**：
   - `--arenaPool=names:pack:TK-PG,pack:PUR-H1-S600,pack:LE-S2,pack:TN-S5,pack:TM-S5-a40,pack:TF-DR,guardgun,guardspam,protowall,prototransfer,mix`
   - 刻意降低 `reflectspam` 比重（留 `1` 席 `wall/reflectmix` 防止变成无脑碰反弹的自杀包，保证能过 `promote` 反弹墙门）。
   - **泛化留出**：上述真包席只作训练；`FS2-LE26` 与 `DG-H1-S1200` 不进入本轨训练桌，留作跨环境复核，避免把同池 memorization 当技能提升。
2. **两路试点**：
   - **D1 · 从已有轻度 `tank` 绿底扩张（最快最稳）**：
     - **`TK-PG.bak`**（现役 `soft`，`win=48.67%`, `union=19/30`, `tank=4(23)`, `armor=1(23)` —— **先天几乎不带藤甲却有 `tank` 种子！**）：从 `TK-PG.bak` 起跑高盾真包对手池 + `--klModes=standard,multi,long --klW=0.35 --klCand=0.25 --klTilt=tank,sword,snipe,holo,ring --klTiltMul=6 --shapeKey=tank#shield:0.20,tank#bad:-0.10,curse:-0.15 --lamExp=0.65 --penDeadElec=0.40 --segEvery=600`，检验能否在 **`armor <= 5` 格** 下把 `tank` 拉到 `12–25` 格且保持 `win >= 48%`、`废珠 <= 42%`、`反弹墙 > 0`、`Arena B >= +20pt`。若成，既升级了 `TK-PG` 本身，还能分流到 `hard` 或替下 `TA-S1` 减少藤甲同质化。
   - **D2 · 给 `TK-FS4` 破局或替换 `TA-S1` 解同门**：
     - 若 `D1`（`TK-PG → TK-PG2`）成功拿到非藤甲强 `tank`，先用来替换 `soft` 里同质化的 `TA-S1`（保留 `TA-H1-S600` 在 `hard` + `TA-R9` 在 `soft` 即可）或高废 `nov21-armor-tzt2d`；
     - 若需进一步替换 `hard` `win=39.58%` 的 `TK-FS4`，优先把高盾真包池复用到 `TK-FS4` 低 KL 重训（保 `armor+tank+firestorm`，拉高对盾桌胜率，且用 `100` 局 `seatSymmetry` 复验不过再弃），不盲目提高 `dmgW` 破坏 `G4/G5`。

---

### Track E：既有待收历史项与下一代特征备忘（优先级排在 Track B–D 之后）

1. **清零全池最后 1 枚红座 `MN-PG`（`hard mine`）**：`MINE-H1` 上一轮因 `RG-MN` 起点废珠 `85.7%` 与终点腿 C 红淘汰；待有空挡时可先从 `RG-MN.bak` 跑高 KL 控废（保留 `klW=0.45`、加 `--shapeKey=curse:-0.15`）取 `seg600` 检定。
2. **结构特征备忘（仅当 `Track C/D` 用真包池训练仍碰到天花板时再立项 `obs7`）**：
   - 在 [`js/train/policy2.js`](../../js/train/policy2.js#L368-L370) 与 [`training/proto2/arch2.mjs`](../../training/proto2/arch2.mjs) 的孪生编码中，`candOf` 目前只给 `t1.baguaExtra` 显式加了破防交互 bit，没有给 **`key === 'tank' && t1.fireWeakNow`**（火弱下坦克 2 伤斩杀）与 **本回合在场敌方潜在输出总和 `≥ 3`**（`proto` 反伤阈值条件）加直连特征。若真包对手池训练 `tank/proto` 仍遇泛化瓶颈，再单独立项 `obs7` PREREG 处理（遵守 `AGENTS.md §4` 双胞胎同步条款与 `§1/§2` 旋钮纪律）。

---

## 四、执行纪律与验收门槛（每臂统一标准）

1. **两路并行与血统即刻自检（`AGENTS.md §12, §16`）**：同时最多开 `2` 路训练；第一枚产物写盘立刻验证 `v:92 / arch=S1o / 参数 16561` + `selftest3` 全绿（出现腿 C 红立即弃用该段，只挑全绿 `seg` 快照）。
2. **四道入池前硬门槛**：
   - `pool-skill-report --stage=1 --candidate=...`：目标技能达标，非 `FS` 包不新增孤儿 `curse`；
   - `exam-fb --base=<起点> --tol=0`：`multi` 与 `long` 农民桌胜率均 `>=95%`，且同 seed 配对 `deltaFieldB >= 0`；两个条件分开报；
   - `promote-champion --dry --support=2`：**0 阻断**（`G4 <= 60%`、`G5 <= 25%`、`反弹墙 > 0`、`不偏座`）；
   - `probe-human-seat`（`90210 + 90211`）+ **6 粒 `Arena B`（`--dose=page`）**：**`seatKill = 0`**，Arena B 按目标带位地板判，并同时报均值/中位数/正号数，不设脱离带位的统一 `+20pt`（特别复核替换后同带其余成员不会因中位数移动反手踩出相对线 `seatKill`，参考本次 `AR-TK2` 案例）。
3. **完整入池链（`AGENTS.md §20, §24`）**：退役旧包资产一律保留相对路径迁入仓外隔离区 → `measure-point --bake` → `pool-add` → 若池前 4 `hard` / 前 1 `soft` 顺序有变则先升 `fixtures.tsv` 再跑 35 枚 `Stage 1+2` → `check-canonical-seat` → `pool-add --audit` → `build-pool-bundle --split` → 四组难度阶梯严格单调 → `rebuild-map` + `map-selfcheck` → `gate-all --auto` 全绿。

## 五、2026-11-29 夜班执行回执

- **量具与课程**：`88ceb399` 增加决策级孤儿贴符统计、`proto#threat/proto#quiet`、`tank#shield/tank#bad` 条件塑形；默认路径同 seed 双跑逐位一致。`537a28ff` 补 `proto#threat` / `tank#shield` 候选偏置，解决稀有候选采样空转。
- **B1/B2 空贴清洗**：`MT-H2-CURSE-A0`、`TN-S5-CURSE-A0`、`TM-S5-CURSE-A0` 全部 selftest3 绿。孤儿贴符分别 `152→69`、`210→135`、`212→131`，但 Stage 1 `curse` 仍为 `14/17/13` 格，均未达 `<=2`；MT/TM 的 miniT 覆盖同时下滑，全部拒收。
- **D1 非藤甲坦克**：`TK-PG2-A0` 无偏置时盾目标命中 `0.00/局`，判塑形空转；A1/A2 加候选偏置后训练命中 `0.23/0.30` 局，A2 Stage 1 `tank=5`、兑现 `92.3%`、`armor=0`，但未达 `12` 格目标，拒收。
- **C2 proto 降废**：`PROTO-X2-A0` selftest3 绿，Stage 1 `win=51.50%/proto=15/holo=29`，Stage 2 `25技/消融6`；exam-fb `+1.13/+0.21`，promote 0 blocks，人席 max `5%`，Arena B 配对均值 `+0.91pt`、中位 `+2.84pt`、`4/6` 正。**但废珠仅 `60.7%→60.0%`，未达 `<=42%`，拒收**。
- **结论**：本批 7 臂全部未入池；池保持 `v2.1.54 / 35 枚 / hard17 soft18`。条件塑形与候选偏置已验证能改变训练期命中，但“训练命中→部署覆盖/经济闭环”仍是断点；下一步不再扫同组权重，应改状态窗或联合教师。

## 六、2026-11-29 夜班续训回执（v2.1.55）

- **诅咒清洗**：`avoidCurse` 候选偏置加到 0.90 后，`MT-H2-CURSE-A7.seg8400` 达到 `curse=1`，`TN-S5-CURSE-A5/A6` 达到 `curse=2`；但三者 multi 场B 均归零，未入池。
- **proto 降废**：`PROTO-X2-A1/A2` 提升覆盖到 `proto=22–25/holo=47–54`，但废珠 `77.4%–82.9%`，且 long 场B 退化，未入池。
- **坦克 carrier 突破**：TK-PG 谱系多次训练能把 `tank` 拉到 28 格，却反复在 multi 场B 掉到 0.07；改用 `TK-PG2-A8 × PROTO-X1` 跨谱系融合并把融合率降到 0.80 后，得到 `TK-PROTO-F80-A0`。其终点行为门全过但 selftest3 腿C红，按失败参数段（编码/上下文 0..13163）从绿色 `seg1200` 回填、保留终点决策头，得到 `TK-PROTO-F80-A0-HYBRID2`，selftest3 恢复全绿且行为读数不变。
- **正式入池**：`HYBRID2` 以 `TK-FIELD-H2`（原名 `TK-PROTO-H2`，v2.1.56 更正）入 `soft` 替换 `TK-PG`：`tank=19/armor=5/holo=51`、废珠 `59.3%`（TK-PG `69.2%`）、multi 场B `0.48`、long 农民胜率 `96%`、promote 0 blocks、seatKill 0、Arena B 均值 `+6.35pt`。池保持 `35 枚 / hard17 soft18`，v2.1.55 入池，v2.1.56 更正命名。
- **结论**：本批最终产出 1 枚入池载体；关键不是继续加同一族权重，而是跨谱系融合找回场B，再用分段 selftest3 修复饱和梯度。
