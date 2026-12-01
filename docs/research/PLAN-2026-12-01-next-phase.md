# PLAN · 2026-12-01 下一阶段训练与机制演进方案

> **制定时刻**：`2026-12-01 16:10 +08:00`  
> **代码与池基线**：`v2.1.61` 后（34 枚：`hard 17 / soft 17`，含本日白班修复 `D8`、`skill-report.html` 重烘、`pool-add --tier=`、`diff-ladder-claims.mjs` 名册签名与 `D234 ⑩e/⑮`）。  
> **前置依据**：[PLAN-2026-11-30-next-phase.md](PLAN-2026-11-30-next-phase.md)、[HANDOFF-2026-12-01-night.md](HANDOFF-2026-12-01-night.md)、[METHODOLOGY.md §153–§154](../METHODOLOGY.md#L640-L679)、[TRAINING-RUN-LOG.md](../TRAINING-RUN-LOG.md)。

---

## 一、现状盘点与已排除路线（不开重复臂，遵守 `AGENTS.md §15`）

### 1.1 已落盘完成事项（不再重做）

1. **高被挡头号病灶摘除 & `hard` 双坦克成型**：`v2.1.61` 已把 `TA-R9`（Arena B `+50.19pt`、`tank=27 / armor=101 / curse=0`、`landRate 0.75`）零训练跨档进 `hard`，替下全池最大被挡贴源 `TK-FS4`（Arena B `−3.40pt`、贴 `1546` 仅落地 `270`）。`hard` 的 `tank+armor` 强席已由 `1` 扩为 `2`（`TA-H1-S600` + `TA-R9`）。
2. **池规模与 `TK-FIELD-H2` 口径定案**：全池保持 `34` 枚（`hard 17 / soft 17`，两端均大于 `8`）；`TK-FIELD-H2` 保留当前 `A0` 权重在 `soft` 作对手（训练侧 `selftest3` 腿 C 红灯与产品入池无关，仅禁止当作 `--up=` 训练起点）。
3. **量具与门禁补齐**：`firestorm-closure` 已拆出 `landRate / boomOnLand`；`D8`、`D234 ⑩e/⑮`、`pool-add --tier=`、`diff-ladder-claims` 名册签名已到位。

### 1.2 昨晚 `§153` 实证钉死的四条不可行边界（本阶段禁止重踩）

| 机制/路径 | 已证实验（昨晚） | 结论边界 | 本方案回避策略 |
|---|---|---|---|
| `supfit-gd` 条件覆写（低频动作） | `TM-GRAB-F1/F2`（`groups=6000 × condWeight=50`） | 自访轨迹里 `fsLegal` 仅 `25–40` 枚，留出 `ll` 未动、与母本同 `wid` 空转 | 不用条件覆写教学生原本几乎不选的新卡（改按绝对命中 `≥150` 判空转） |
| `supfit-gd --teacher2keys` 教新键道 | `TM-GRAB-F3/F4`（+`rareOnly=firestorm`） | `t2=3094` 次咨询命中 `0` 次：键道门只问副教师在主教师轨迹下自己选什么，学生不用的键道会被饿死 | 教学生不会的新卡不设 `--teacher2keys` 门（或改由 RL 侧长出） |
| `pack-fuse --t=0.5` 插值稀疏卖点 | `PROTO-XJ-B1/B2` | 线性插值直接把 `proto` 从 `15` 抹成 `0`，后续蒸馏 `0→0` 无从养回 | 不用对称 `0.5` 插值扩散低频卡；若用融合须非对称且融合后先验覆盖 `>0` |
| `pg-train` 重训 `cand` 头保低频卖点 | `LE-SURG-A1..A9`、`PROTO-DW-C1..C4`、`PROTO-SK-E1` | 去废蓄收益和稀有键/`fieldB` 代价同住 `cand` 头：`klCand` 提至 `0.15` 或缩短到 `300–600` 局仍塌；只训 `skillHead`（`E1`）不伤场 B 但 `proto` 停在 `15` 零增长 | 不再对带稀有键/清场卖点的包套现有「三头/含 `cand` 去废蓄配方」；要兼得必须先补机制（Phase 3） |
| `skillHead` 内同压 `curse` 保 `miniT` | `TM-SUP-C9`、`TM-CW25-F1`、`TN-S5-CURSE-A5` | 3 次独立复现：`condWeight=25` 将 `curse 25→9`，但 `miniT 4→2`（或 `TN` 场 B 归零） | 不在同一 `skillHead` 梯度里兼顾「强压 `curse`」与「保 `miniT`」 |

### 1.3 `v2.1.61` 全池 34 枚实测短板分布

按现役 [pool-members.tsv](../../champion-map/data/page/pool-members.tsv) 与 `champion-map/data/skill-report/*.json`、`arena-noise-floor-1118.tsv` 实读：

1. **待替换弱席 / 负分点名**：
   - **`SOFT-RING-C3G25`**（`soft`）：`win 34.5%`、**Arena B `−32.56pt`**、`curseOk 944 / landed 621 (66%)`、`elecExp 172` —— 全池最差负资产。
   - **`TN-S5`**（`hard`）：`win 43.3%`、**Arena B `−2.57pt`**、`curseOk 210 / landed 178 / fsTaken 0 (431 机会)` —— `hard` 唯一负 Arena B 且真未闭环空贴源。
   - **`LE-S2`**（`soft`）：`win 41.9%`、**Arena B `−2.52pt`**、`landRate 40% (470/1174)`、`elecExp 113`、`laserEye=14`。
   - **`FS2-LE26`**（`hard` · 夹具第 5 席）：`win 36.7%`、`Arena B +14.52pt`、`landRate 30% (330/1117)`、`elecExp 319`、`laserEye=55`。
   - **`FS-DR`**（`hard` · 夹具第 4 席）：`win 44.8%`、`Arena B +14.45pt`、`landRate 68%`、`elecExp 274`、`laserEye=12`。
   - **高废珠强将**：`R-GD12`（`soft`, `elecExp 366`, `+15.89pt`）、`JN-DR`（`hard`, `elecExp 294`, `+37.43pt`）、`TF2-DR`（`soft`, `elecExp 284`, `+17.93pt`）、`DR-R3E`（`hard` · 夹具第 3 席, `elecExp 266`, `+27.50pt`）。
2. **稀有/单系技能覆盖分布（`hard 17 / soft 17`）**：
   - **单系孤岛（各仅 `hard 1 / soft 1`）**：`purify`（`PUR-H1-S600:4`、`PUR-DR:4`）、`mirror`（`DG-H1-S1200:4`、`DG-PG2:4`）、`dualGun`（`DG-H1-S1200:12`、`DG-PG2:16`）。
   - **缺席偏少**：`laserEye`（`hard 2 / soft 1`：`FS2-LE26:55, FS-DR:12, LE-S2:14`）、`cannon`（`hard 2 / soft 1`：`PG-CN-S1200:23, PG-CN:18, MT-TAC-B2K:1`）、`miniT`（`hard 2 / soft 1`：最高 `4` 格）、`transfer`（`hard 1 / soft 3`：`hard` 只有 `TF-DEWASTE-A1:30`，`soft` 主力 `TM-S5-a40:22` 带 `191` 次空贴）、`proto`（`hard 2 / soft 2`：`PROTO-X1-S600:15, PH-S2:9`，另两枚各 `5` 格）。

---

## 二、分阶段工作方案

策略排序：**先低成本摘下已有可用成品与高频可洗包 → 再在不伤低频卖点的路径里扩孤岛血脉 → 最后在 `pg-train.mjs` 补两项窄机制去啃「`cand` 护行为」和「只罚被挡贴」硬骨头。**

### Phase 1 · 零训练收编已有成果 & 清理 `SOFT-RING-C3G25`（`P0`，立即可做）

1. **评估 `scratch/arms/LE-SURG-A9.bak` 直接替 `SOFT-RING-C3G25`（`soft`）**
   - **依据**：`LE-SURG-A9` 虽然没保住 `laserEye≥12`（剩 `5` 格），但 `Stage 1 win 47.17%`（`+5.25pt`）、花珠 `6→49`、废珠 `113→72`、`curse=25`。池内已有 `FS2-LE26 / FS-DR` 两枚高 `laserEye` 守在 `hard`，用 `LE-SURG-A9` 换下全池最弱负资产 `SOFT-RING-C3G25`（`−32.56pt`）本身不亏 `soft` 现有结构。
   - **动作**：跑 `exam-fb (multi/long) → promote --dry --support=2 → 90210/90211 人席 → 6-seed Arena B`。
   - **门槛**：`seatKill = 0`、`promote` 0 阻断、`Arena B > 0pt` 且 `loopRate ≥ 75%` 即可替出 `SOFT-RING-C3G25`；若退化则转入 Phase 2 产物来替。

2. **清点 `PROTO-X2-A4` 近邻快照（零训练快筛 `proto` 人席）**
   - **依据**：`scratch/arms/PROTO-X2-A4.bak` 已有 `proto=25 / holo=47 / multi 场B 2.53`，仅因 `90210 multi` 踩了 `4.0%` 人席线（`seatKill=0` 门槛）未入池；而昨晚三轮加 `cand` 重训均把 `场B` 打塌，仓盘里还留着 `PROTO-X2-A4.seg600 / .seg1200 / .seg1800`。
   - **动作**：直接对这 3 枚中段快照跑 `90210/90211` 人席 + `exam-fb`（只测量、零训练成本）。若任一快照同时满足 `proto ≥ 18`、`multi 场B ≥ 1.8`、`seatKill = 0`，直接补 `promote + Arena B` 作为 `proto` 扩席候选（可替代 `PH-PG3-S600` 的 5 格弱位或 `PROTO-H2`）。

3. **预留 `DR-DEWASTE-A1` + 夹具换代批（攒齐再一起动 [fixtures.tsv](../../champion-map/data/skill-report/fixtures.tsv)）**
   - `scratch/arms/DR-DEWASTE-A1.bak` 已全门通过（`win 51.58%`、过期电珠 `266→26 (-90.2%)`、`Arena B +29.54pt` 全正），仅因 `DR-R3E` 是 `fx-pool1129c` 前四真包席之一才按住未替。
   - 本阶段**不单独为它换代一次夹具**，先完成下面 Phase 2 对非夹具包/夹具包的定型，再连同 `DR-DEWASTE-A1 → DR-R3E` 一起批处理切换 `fixtureKey`（重烘 34 枚 `skill-report` 与 `firestorm-closure`）。

---

### Phase 2 · 绕开 `§153` 互斥区的现有工具改造（`P1`，不需要改训练源码）

按照 `§153` 边界拆成两类安全区执行：

#### 2.1 高频常驻卖点包继续去废蓄（沿用已证绿升配方）

> **准入红线**：只准用于卖点常驻高频、**不靠个位数稀有键**也不靠脆弱 `fieldB` 的载体；且第一枚仍必检 `exam-fb` 与 `Stage 1` 核心卖点留存。

1. **`R-GD12` 去废蓄（`soft`, 现过期电珠 `366` 全池第一）**
   - 核心卖点是 `ring / drain / rod`，均属高频经济线。套用 `MN-H2-FIX2 / DR-DEWASTE-A1` 冻结编码器配方（`--onlySeg=policyHead,cand --biasKey=railgun#spend --shapeKey=charge:-0.70,curse:-0.20 --klTilt=rod,ring,drain,gun,sword,snipe,guard,reflect --penDeadElec=0.8`），先打 `1` 臂验证能否把过期 `366 → ≤100` 且保留 `rod/ring/drain` 与 `Arena B ≥ +15pt`（原 `15.89pt`），过线原地替 `R-GD12`。
2. **`JN-DR` 去废蓄突破（`hard`, 现过期电珠 `294`, `Arena B +37.43pt`）**
   - 此前 `JN-DEWASTE-A1`（`charge:-0.70` 单阶段）因重蓄惯性太重只把废电拉到 `304`。只开 1 组对比试验：**只训 `policyHead,cand`（冻 `skillHead` 保 `jinshield=24`）** + `charge:-1.05` + `penDeadElec=1.0` + `klTilt=jinshield,bigT,railgun,guard,reflect`；若 `场B` 守不住则放弃强压 `JN-DR`（它 `+37.43pt` 本身是顶级强席，不硬洗）。
3. **`TF2-DR`（`soft`, 废珠 `284`）**：已有留档对照 `TF2-DEWASTE-A1`（废珠 `-84.9%`，`Arena B +15.00pt`，略低于母本 `+17.93pt`），仅当需在 `soft` 增加低废 `transfer/railgun` 时考虑微调或直接沿用 `TF2-RD`。

#### 2.2 高频底座原生生长 + 谨慎非对称融合，打破四张单系孤岛（`cannon` / `proto` / `transfer` / `mirror & purify & dualGun`）

1. **`cannon` 跨出 `PG-CN` 单系（目标：`hard +1` 或 `soft +1`）**
   - **切入点（已有引线）**：`MT-TAC-B2K`（`hard`, `win 55.25%`）本身已带 `cannon=1(6)`、`miniT=4`、`elecExp=16`。由于它已有合法激活，直接在 `pg-train` 上从 `MT-TAC-B2K` 起步，先试 `--onlySeg=skillHead --biasKey=cannon3 --shapeKey=cannon3:+0.45 --klW=0.10 --klTilt=mine,miniT,gun,sword,snipe,guard,reflect`，验证只靠 `skillHead` 能否把已有 `1` 格引线放大（若无增长，再看下文 Phase 3 的机制 2 是否放行 `cand`）。
   - **对照路线（高胜底座 + 非对称融合先验门）**：`PG-CN`（`+30.38pt, cannon=18`）× `DG-H1-S1200`（或 `JN-DR`）以 `--t=0.25/0.75` 两端比例试融，**前置硬门**：融合 `.bak` 直接跑快速 Stage 1，**必须 `cannon ≥ 3` 才准进无 `teacher2keys` 门的双教师蒸馏**，若融完归零当场止损。
2. **`proto` 原生重底增量（接续 `§153` 与 `PROTO-DW-C4` 结论）**
   - 昨晚结论已明确：不拿 `PROTO-X2-A4` 再套去废蓄三件套，也不做 `0.5` 对称融合。两条合规做法：
     - **方案 A**：从 `PROTO-X1-S600`（`+33.77pt, proto=15`）或 `PH-S2`（`+29.00pt, proto=9`）直接开原生慢推 PG（`klW=0.12, klCand=0.05` + `proto#threat` 偏置，不带负 `charge`），检验能否在保住胜率与 `Arena B` 的同时把 `proto` 推过 `20` 格；
     - **方案 B**：等 Phase 3 机制 2 落地后重回 `PROTO-X2-A4` 做保场 B 的去废蓄收尾。
3. **`purify` / `mirror` / `dualGun` 破孤岛**
   - 目前各仅 `PUR-*` / `DG-*` 两系守门。先补测 `PUR-DR`、`DG-PG2` 附近未入池分支或对 `DG-PG2`（`soft`, `dualGun=16`, `Arena B +6.83pt`）做纯实力/防席微调把 `Arena B` 抬到 `+15pt` 以上；再拿 `TF-DEWASTE-A1`（`transfer=30`）与 `PUR-H1-S600`（`purify=4`）或 `DG-H1-S1200`（`dualGun=12, mirror=4`）按非对称融合（先验必查双方关键格均 `>0`）+ 完整双教师蒸馏尝试复合载体，目标把 `hard` `transfer` 从 `1` 扩到 `2`、`purify/mirror/dualGun` 各多出 `1` 条独立血脉。
4. **`TN-S5`（`hard`, `−2.57pt`, 贴中 `178` 次 `0` 引爆）**
   - `TN-S5` 是 `hard` 唯一负分且真未闭环空贴源，但它不缺 `miniT` 卖点（核心卖点是 `taunt=37 / jinshield=21`）。待 `Phase 3` 做好精准闭环机制后再动，或者直接在保留 `taunt/jinshield/holo` 倾斜锚下用轻量无 `fieldB` PG 把 `curse` 压至 `≤2`、把 `Arena B` 救正。

---

### Phase 3 · 机制补课：`pg-train.mjs` 两项精准手术（`P2`，解开 `§153` 两个死结）

当 Phase 1/2 推进到受现有机制硬边界卡死的部分（**「盲贴被挡 `60%–70%` 却不敢动全局 `curse`」** 与 **「一动 `cand` 头就洗掉稀有键/`fieldB`」**）时，按 `AGENTS.md §2`（**不增全局 env 旋钮**，仅扩展 `--shapeKey` 语义 / `klCand` 选项）改 `training/proto2/pg-train.mjs`：

#### 3.1 机制 1 · 区分「有效贴中 (`curse#landed`)」与「被挡无效贴 (`curse#blocked`)」

- **痛点**：`FS2-LE26`（`landRate 30%`，被挡 `787` 次）与 `LE-S2`（`landRate 40%`，被挡 `704` 次）的核心问题不是「贴后不爆」（贴中后局闭环均在 `91%`），而是对免疫/防手目标瞎贴；但全局 `--shapeKey=curse:-w` 会连带压低正常引爆路线。
- **实现设计（局中结算回溯）**：
  - 当前 `pg-train.mjs` 在每个决策步记录 `step` 到局内缓冲；在当回合引擎 `resolve` 结束后，直接检查该席位所选的 `curse` 目标当回合是否成功挂上（或对比前后对方符咒状态/回合 `curseLanded` 事件计数），给该条决策写上精准标记：`landed = true / false`。
  - 拓展 `--shapeKey` 支持 **`curse#blocked:-0.45`**（和可选镜像 **`curse#landed:+0.10`**）：梯度汇总优势塑形时，**只扣被挡无效那一类决策，完全不惩罚已经成功贴中的 `curse`**。
- **同笔验证（`AGENTS.md §17–§18`）**：
  - 不传 `curse#blocked` 时同 `seed` `wid` 与改前逐位相等；
  - 跑镜像对照（`curse#blocked:-0.45` vs `curse:-0.45`）验证新键只压缩 `curseOk - curseLanded`，不连带压塌 `firestorm` 闭环率（目标：`FS2-LE26` / `LE-S2` 的 `landRate` 从 `30%–40%` 提到 `≥65%`）。

#### 3.2 机制 2 · `cand` 头按决策重要性加权的局部锚（破解 `§153 I/J`）

- **痛点**：`LE-SURG-A9` 证实均匀把 `--klCand` 抬高 5 倍（`0.03→0.15`）仍保不住 `laserEye`（`14→5`），`PROTO-DW-C3` 也说明只要动 `cand` 就崩 `multi 场B`；根因是全局均摊 CE 锚中，占决策 `<1%` 的稀有键/收割局面权重被占 `99%` 的日常蓄力回合淹没。
- **实现设计（不新增 env 旋钮，复用 `klCand` + `klTilt` 列表）**：
  - 在 `pg-train.mjs` 计算每决策的候选级 CE 锚 `klCand` 时，增加开关或权重参数（例如 `--klCandTilt=<mul>`，复用已有的 `--klTilt` 技能清单）：
  - **计算逻辑**：如果当前起点网络 `probs0` 在该决策点上对 `--klTilt` 里任一稀有键（如 `laserEye` / `proto` / `cannon`）或收割/清场高危局面给出的概率总和 `pTilt0 ≥ 阈值`（例如 `≥ 0.05`），将该决策步的 `klCand` 损失按 `1 + (klCandTilt - 1) * min(1, pTilt0 / 0.25)` 放大（可设上限防梯度爆炸）。
  - 这样在普通花珠/攒 `ji` 回合，策略可以自由学去废蓄；**一到本来该交激光眼或关键防御/收割的局面，候选头分布被起点锚死锁定**。
- **验证标准（一步一对照）**：
  - 以 `LE-S2` 为靶标，同参同 `seed` 对照 `A9`（全局均摊 `klCand=0.15`，`laserEye=5, elecExp=72`），检验加了局部分配倾斜锚后能否首次出现 **`laserEye ≥ 12` 且 `elecExp ≤ 65`**；
  - 以 `PROTO-X2-A4` 为靶标，检验在 `multi 场B ≥ 2.0` 的前提下能否把废珠率从 `77.4%` 压下。

---

## 三、统一执行规矩与验收漏斗

1. **前置检查不跳过**：任何训练脚本修改后先跑 `node --check` 与 `selftest3` 全绿；声称「默认路径不变」必须附改前/改后同 `seed` `wid` 一致验证（`AGENTS.md §17`）；第一枚新臂 `.bak` 落盘即验血统（`v:92 / arch:S1o / obs6` 与参数量，`AGENTS.md §16`）。
2. **绝不拿单指标过线入池**：
   - 去废蓄臂：`elecExp` 显著降 + 核心卖点不缩水 + `exam-fb (multi+long)` 不塌；
   - `firestorm` 相关臂：并列报 `landRate`（`≥60%`）、`boomOnLand`、`takeRate` 与 `loopRate`（`≥75%`）；
   - 终门全过才能进池：`promote --dry --support=2` 0 阻断 → `measure-point --bake` → `90210/90211 seatKill = 0` → `6-seed Arena B` 不弱于被替席/同带均值。
3. **池变更走标准工具链**：
   - 换席替入：`node tools/pool-add.mjs --retire=<旧id>`（原 raw 与分片按 `AGENTS.md §24` 迁出，不做物理抹除）+ `--id/--pack/--tier` 入新；
   - 跨档调级：`node tools/pool-add.mjs --id=<id> --tier=<hard|soft>`（不要再手改 `pool-members.tsv` / `pool-history.tsv`）；
   - 重烘与校验：`node tools/build-pool-bundle.mjs --split` → `node champion-map/rebuild-map.mjs`（已含 `skill-report.html` 与页内 4 视图自检）→ `node tools/probe-diff-ladder.mjs --pool=1 --surrogate=rule --pairs=1 --games=1500 --mode=multi|long` 更新 [tools/diff-ladder-claims.mjs](../../tools/diff-ladder-claims.mjs) → `node tools/np-test.mjs --part=ship-pool` & `--group=meta` & `node tools/gate-all.mjs --auto`。
