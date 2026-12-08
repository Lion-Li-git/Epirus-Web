# PLAN · 2026-12-08 后续工作方案（`v2.3.0` 基线：`laserEye` 破线 · 行为近重复治理 · §10 待裁事项）

> 基线版本：`v2.3.0`（`54ac68b2`，`epirus247`，现役池 `26` 枚 `hard 13 / soft 13`，全池 `v:92 / obs6 / S1o / hid2=64`，家族编号 `0–26` 共 27 族）。
> 旋钮口径唯一真源见 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)；覆盖率与训练方法结论见 [`docs/METHODOLOGY.md`](../METHODOLOGY.md) §155 及以下近期研究件：
> - [`FINDING-2026-12-08-behavior-near-duplicates.md`](FINDING-2026-12-08-behavior-near-duplicates.md)（现役 325 对 JSD 分布与三面治法）
> - [`FINDING-2026-12-08-mine-teaching-and-legD-false-red.md`](FINDING-2026-12-08-mine-teaching-and-legD-false-red.md)（`AA`/`AB` 组证伪、`AB4` 入池、腿 D 修复、腿 C 红禁区）
> - [`HANDOFF-2026-12-07-night-qoder.md`](HANDOFF-2026-12-07-night-qoder.md)（`v2.2.25–v2.2.28` 遗留清单）

---

## 一、现状盘点与瓶颈定位

### 1.1 `§155` 覆盖率与闭环账（`v2.3.0`，N = 26）

| 维 | 现值 | 目标 | 余量 / 缺口 | 关键事实（实测） |
|---|---:|---:|---:|---|
| `tank` / `armor` | `14` / `13` | `13` (1/2 方向) | `+1` / `0` | 达标；但 `soft` 侧一旦换掉 `V2-E3B-F60-PPO` 必须由自带 `armor` 的新包接住 |
| `mine` / `miniT` | `6` / `6` | `5` (1/5) | `+1` / `+1` | `v2.2.28` 由 `V2-EC3A-MINE-PPO` 脱离零余量（该枚 `mine:8 ‖ miniT:1` 为薄票） |
| `proto` / `taunt` / `transfer` / `cannon` / `firestorm` | `12 / 12 / 9 / 8 / 7` | `5` (1/5) | `+2` 至 `+7` | 均稳过线；`firestorm` 不追 |
| **`laserEye`** | **`5`** | `5` (1/5) | **`0`（唯一零余量）** | 5 枚载体：`PFSP-A1-LES2` (26)、`V2-FS-CLEAN` (14)、`LEW64-BEAM-C2-PPO` (85)、`LEW64-SOFT-KIT` (59)、`PFSP-C2-CHAIN-P4` (1) |
| **`charge` 珠闭环票** | **`7`** | —（参考线 ≥9） | `−2`（较 `v2.2.22` 前） | 持票 7 枚：`PFSP-A1-LES2` (98%)、`V2-FS-CLEAN` (88%)、`LEW64-BEAM-C2-PPO` (98%)、`LEW64-SOFT-KIT` (86%)、`P18AW64-MINI-PPO` (64%)、`V2-ARM-CLEAN` (54%)、`PGW64-ECO3` (51%) |
| `firestorm` 闭环票 | `6` | — | 稳态 | `PFSP-A1-LES2`、`V2-FS-CLEAN`、`LEW64-BEAM-C2-PPO`、`LEW64-SOFT-KIT`、`PFSP-C1-CANMINE`、`V2-ARMFS-CLEAN` |
| `dualGun` / `mirror` | `2` / `2` | 不追（保持 1–2 枚） | 够用 | `mirror`: `V2-DG-MIR4-PPO` + `V2-ECO3-MIR-BAL3`；`dualGun`: `V2-DG-MIR4-PPO` + `V2-EC3A-MINE-PPO` |

> **梯队约束提醒**：
> - `V2-FS-CLEAN` 与 `LEW64-SOFT-KIT` 的 `selftest3` 腿 C 数值梯度原本即红，**禁止用作 PPO/PG 梯度续训起点**，仅保留作对照/教师参考或被无损替换。
> - `fx-pool1206c` Stage-1 夹具窗口 = `hard` 前 4 枚（`A6W64-MINE-PPO`、`COMBO5K-MULTI-PPO`、`DG-PG2-ECO-A6`、`P12a2-TANK-2P`）+ `soft` 首枚（`COMBO2P-TRANS-PPO`）。**不动这 5 枚 = 不触发全池 26 枚重扫（≈21 分钟）**。

### 1.2 池成员行为近重复（`pool-behavior-distance.mjs`，325 对实测）

基线分布（26 枚各自最近邻）：`min = 0.0041`、`P10 = 0.0082`、`median = 0.0354`、`P90 = 0.0792`；全对中 `JSD < 0.02` 有 **3 对**、`<= 0.05` 有 **14 对**。结合血统账与 `coverage-whatif.mjs --slot` 替换代价：

| 优先级 | 问题对 / 节点 | JSD | 血统 / 键集诊断 | `slot` 替换代价 | 可否不动夹具直接换 |
|---|---|---:|---|---|---|
| **1** | **`V2-CAN-COMBO-PPO` ↔ `V2-E3B-F60-PPO`** (`soft+soft`) | **0.0041** | 同父 `TFW64-COMBO-PPO`、同日同 seed 只差剂量（0.3 vs 0.6）；该父目前共有 **4 枚**在役 | 均 **0 闭环票**；退 `V2-E3B-F60-PPO` 仅掉 `armor 13→12` | **是**（均不在 `fx` 窗口；用自带 `armor` 的异源 `soft` 包顶 `V2-E3B-F60-PPO` 即零损消掉 #1 近重复） |
| **2** | **`A6W64-MINE-PPO` ↔ `DG-PG2-ECO-A6`** (`hard+hard`) | **0.0082** | 母子同池，键集完全相同（`proto:1 mine:15`），子代更强（win 0.630 vs 0.510） | 退 **`DG-PG2-ECO-A6`** 为 **0 掉线、0 独占、0 闭环票** | **否**（`DG-PG2-ECO-A6` 在 `fx` 窗口，宜与 `COMBO2P-TRANS-PPO` 打包统一 bump 一次 `fixtureKey`） |
| **3** | **`COMBO2P-TRANS-PPO` ⊂ `V2-COMBO2P-ARM-PPO`** (`soft / hard`) | — | 母本键集被子代严格真包含；且母属 `TFW64` 第 3/4 子代 | 退 **`COMBO2P-TRANS-PPO`** 为 **0 掉线、0 闭环票** | **否**（在 `fx` 窗口，同上打包） |
| **4** | **`P12a2-TANK-2P` ↔ `PGW64-ECO3`** (`hard+hard`) | 0.0281 | 均属 `tank` 窄件，但 `PGW64-ECO3` 持珠票（51%）且 `P12a2` 为 `C=47%` 压线未过 | 退 **`P12a2-TANK-2P`** **0 掉线、0 独占、0 闭环票** | 否（`P12a2-TANK-2P` 在 `fx` 窗口），但若对 `P12a2` 原地微调珠转化只改 1 枚也属同窗口 |
| **保留** | **`PFSP-A1-LES2` ↔ `V2-FS-CLEAN`** (`0.0200`) & **`LEW64-BEAM-C2-PPO` ↔ `LEW64-SOFT-KIT`** (`0.0223`) | 0.0200 / 0.0223 | 窄集+双持珠火双票与 `laserEye` | 退任意一枚即掉 `laserEye 5→4` 且丢双闭环票 | **暂不动**（先做出新 `laserEye` + 闭环包再考虑更换其中的 `V2-FS-CLEAN` 或 `LEW64-SOFT-KIT`） |

---

## 二、前置方法论核对（AGENTS §15：不重证已有结论）

在开新实验臂前，确认本方案**全部避开**已证否/已定论方向：

1. **不做** `AA` 类单靠 `--wastePen` 推囤珠件进闭环（`FINDING-12-08-mine` §一 已两粒 seed 否证，还会腰斩 `mine` 且生成 JSD `0.01–0.03` 近重复）。
2. **不做** 连续串行注入叠加多技能（`METHODOLOGY` §155.3：串行注入是覆盖而非累加）；一次只瞄准一个键，或依赖能顺带长出关联键的起点。
3. **不做** 同父同 seed 仅改剂量跑多枚入池（`FINDING-12-08-near-dup`：必然打出 `JSD ~0.0041` 孪生件）。
4. **不做** 从已挂 `beadburst 0.0%` 的产物上继续加定向剂量（`FINDING-12-08-mine` §五之二：`AB6` 实测属结构性被克，加剂量无效）；应直接换不怕反弹/蓄珠流的高稳母本。
5. **不做** 无目标的旧 `laserEye` 母本 `V2-FS-CLEAN` / `LEW64-SOFT-KIT` 梯度续训（腿 C 原本红）。

---

## 三、分阶段执行方案（优先不改锚、收益可叠加）

### Phase A · 「一箭三雕」破局臂：`laserEye` + 珠闭环 + 消除全池最小 JSD 重复（不碰 `fx` 窗口）

**核心设计**：用**非 `TFW64` 系、抗反弹流、带（或易保留）`armor`** 的稳健母本，注入 `--teacher2=lasereye --teacher2keys=laserEye --rareOnly=laserEye --rareFrac=0.85`（关键键道隔离，避免与原包其余招式冲突），接 PPO 通用/轻量对抗回血；用 `2P 考卷 + Stage-1 + JSD` 当筛子，目标一次拿下：
- `laserEye` 净增 `+1`（`5 → 6`，彻底离开零余量地板）
- `charge` 珠闭环净增 `+1`（`7 → 8`，依托昨晚已证实的 `lasereye` 注入带回珠闭环 82–91% 机制）
- 若产物保有 `armor > 0`，直接**1 换 1 顶掉 `soft` 带 `V2-E3B-F60-PPO`**（消掉全池第一近重复 pair `JSD 0.0041`，`TFW64` 在役从 `4 → 3`，`armor` 维持 `13/13`，且不触发 `fx-pool1206c` 重扫）。

#### 候选母本矩阵（优先不同血统、避开 `TFW64` 与腿 C 红件）

| 臂代号 | 起点母本（现役/血统） | 选取依据（已实测指标） | 注入配置要点 | 回血策略与预算 | 成功入池替代位 |
|---|---|---|---|---|---|
| **L1** | `V2-ARM-CLEAN` (`soft`, `f26`, `par=P18AW64-ARM-TANK-PPO`) | 自带 `armor:76 tank:62 proto:52` **且自身已持珠票 `C=54%`**；属 `P18a` 后代（抗反弹谱系） | `supfit-gd`: `--teacher2=lasereye --teacher2keys=laserEye --rareOnly=laserEye --rareFrac=0.85`，5P 桌形（`5:multi@4,5:long@4,3:multi@1,2:multi@1`），支持度门 `--labelSupportMin=25` | `ppo-train`: 先跑 2 粒不同 seed（通用回血 `6000` 局 + 仅对挂科格补 1 剂定向，禁止连打结构零分格）；预算 4–6 臂 | 过 2P 顶 `V2-E3B-F60-PPO`（`soft`，不碰 `fx`） |
| **L2** | `V2-MINI-CAN-ARM8` (`hard`, `f26`, `par=P18AW64-MINI-PPO`) | `P18AW64-MINI-PPO` 亲代为池内 **2P 最差基准 87.5 最高、明确不怕反弹流**；子代自带 `armor:2 cannon:91 miniT:24` | 同上 `lasereye` 关键键注入；注入后立刻跑 `selftest3` + 2P 速筛 | 若过 2P 进 `soft`（或作 `hard`）且保持 `armor>0` / `miniT` / `cannon`，优先顶 `V2-E3B-F60-PPO` 或退换窄件 | 同上（或 `hard` 新替位） |
| **L3** | `TAR9W64-FIX` (`hard`, `f25`, `par=TA-R9`) | 自带池内最高 **`armor:91`** + `tank:39`，`TA-R9` 独立血统，与 `TFW64`、`PFSP` 均远缘 | 同上 `lasereye` 关键键注入（或先用 `pack:LEW64-BEAM-C2-PPO` 对比 `--teacher2=lasereye` 做单变量 A/B） | 独立血统易出高 JSD（推开行为分布）；仅取 2P ≥95% 且每格 >50% 的粒 | 顶 `V2-E3B-F60-PPO`（如 `soft` 档合适） |
| **L4** | `V2-MINE-ARM-PPO` (`hard`, `f26`, `par=V2-MINE-CLEAN`) | 兼带 `armor:79 tank:20 mine:38 proto:5`，`V2-MINE` 独立血统 | 同上 `lasereye` 注入；注完先查是否保留 `armor`/`mine` 之一与 `laserEye >= 10` | `ppo-train` 通用回血 `6000` 局，每组 2 粒 seed | 同上 |

> **关键止损线（AGENTS §16 & §18 & 昨晚教训）**：
> 1. 第一枚产物写盘立即验血统（`v:92 / obs6 / S1o / 19681`）与 `selftest3` 六腿。
> 2. 注入后必须先用快探针确认 `laserEye` 标签支持数 `≥ 25`（不足立即停，不浪费 6000 局回血算力）。
> 3. 回血后若 **2P 出现任意基准 `0.0%`（如 `beadburst 0.0%`）**，按昨晚 `AB6` 结论判定结构性被克、直接弃臂，**禁止再叠第二剂定向补强**。
> 4. 入池前必跑 `node tools/pool-behavior-distance.mjs --candidate=<json>`：非原地替换母本时，对所有现役的最近邻必须 **`> P10 (0.0082)`**（理想 `≥ 0.025`）。

---

### Phase B · `fx-pool1206c` 窗口打包清理：一次性清除“真近重复”与窄件冗余

`A6W64-MINE-PPO ↔ DG-PG2-ECO-A6`（`JSD 0.0082`）与 `COMBO2P-TRANS-PPO ⊂ V2-COMBO2P-ARM-PPO` 均落在 `fx-pool1206c` 夹具窗口内，按规**不得零敲碎打**，必须**攒够 1–2 枚高质量异源候选包后打包执行一次置换**：

1. **准备替代包（先练后换，目标 `hard` + `soft` 各 1 枚独立血统强包）**：
   - **`hard` 替 `DG-PG2-ECO-A6`（0 掉线 / 0 闭环票 / `JSD 0.0082` 对母）**：优先从**非 `DG`/`TFW` 血统**（例如 `PFSP-C1-CANMINE`、`V2-CMINE-CLEAN4` 或 `P18AW64-MINI-PPO` 线）做出“高胜率 + 不囤珠（更好能进 `charge` 闭环）”的新包；也可在换窗时顺手考察 `P12a2-TANK-2P`（当前 `C=47%(186)` 距 50% 仅差 3pt）能否跨线补票或由更丰富的异源 `tank` 包替代。
   - **`soft` 替 `COMBO2P-TRANS-PPO`（0 掉线 / 0 闭环票 / 严格子集 / `TFW64` 第 3/4 子代）**：与 Phase A 同思路，优先选独立血统且带 `charge` 闭环（或带 `cannon`/`mine`/`miniT` 厚票，补强 `V2-EC3A-MINE-PPO` 的 `mine:8/miniT:1` 薄票风险）的候选包。
2. **打包切换链（一次 bump `fixtureKey`，只重扫一轮 21 分钟 Stage-1）**：
   - 先用 `coverage-whatif.mjs`（含末两行闭环账）+ `pool-behavior-distance.mjs` 同时核验“连续退两枚窗口成员 + 进两枚新包”的净效果；
   - 走完整链：`promote --dry` → `measure-point --bake` → `pool-add` → 退役 `DG-PG2-ECO-A6` 与 `COMBO2P-TRANS-PPO` → 更新 `fixtureKey`（新列族对齐 `AGENTS §8`）并重扫全池 Stage-1 → `build-pool-bundle --split` → `rebuild-map` → 8-seed `probe-diff-ladder` → `gate-all --auto`。

---

### Phase C · 珠闭环票回升（`7 → ≥9`）与近重复防护常态化

1. **珠闭环专项补强**：
   - **路线 1（已在 Phase A 顺带验证）**：`lasereye` 注入自带电珠消费习惯（昨晚 4 臂均把 `charge` 拉到 `82–91%`）。
   - **路线 2（现有近线包微调，低成本高确定性）**：池里 **`P12a2-TANK-2P` 现测 `charge` 闭环 `47% (186)`**，距离 `50%` 线仅差 **3 个百分点**；`V2-EC3A-MINE-PPO` 现测 `29%`。后续对 `hard` 带做原地升级时，可对 `P12a2-TANK-2P` 试跑轻微 `--wastePen=0.16–0.20`（配 `--wastePen=0.12` 同 seed 镜像对照，§18）观察能否在不丢 `tank:23` 与 2P 的前提下跨过 `50%`（但须注意它与 `PGW64-ECO3` 目前 `JSD 0.0281`，若不能推开分布不如直接用异源带珠票包替换 `P12a2-TANK-2P`）。
2. **入池日常硬习惯（无需新增重门，写入操作纪律）**：
   - 每枚候选入池记录必须并列三行：`coverage-whatif` **末两行闭环读数** + `pool-behavior-distance --candidate=` **最近邻 JSD** + **父边在役数（建议同父 `≤ 2` 枚）**。

---

## 四、`AGENTS §10` 提案区（改动前须用户拍板，本方案不擅自执行）

以下四项涉及在册锚/产品抽样口径/共享表结构，均已整理清楚利弊，待你确认后再立项修改：

| 编号 | 提案内容 | 现状问题 | 改动影响面 / 成本 | 建议选项 |
|---|---|---|---|---|
| **P-1** | **抽签去重（`js/pool-draw.js:compose`）** | 逐席独立从带内抽取，5/8 人桌会出现同包 `×2`（目前靠开局状态栏 `×2` 缓解） | 改变抽样分布口径（`AGENTS §7/§8`）：在册 `diff-ladder-claims.mjs`、`Arena` 地板、8 人桌需 7 席不同包（单带 13 枚受限）全需重测对齐 | 先维持现状标注 `×2`；若确定要改，统一先补齐软/硬带独立血统后再切并整批重测 8-seed 阶梯 |
| **P-2** | **2P 考卷锚表尾追加（`tools/p2-baselines.mjs`）** | 考卷全部 20 格强制严格 `>50%`，把有新套路（如 `lasereye` 重度使用）的异源新包卡死在单一原型 `mix`/`beadburst` 上 | 只可在表尾追加并重跑全池 `promote`（禁止中间插行）；可能影响旧 `2P` 通过率历史对照 | **先跑 Phase A 看能否在不改考卷下做出 `laserEye` 新包**；若两轮异源母本仍被同格卡死，再单开提案动考卷 |
| **P-3** | **4 张人席历史表补 `fp / at` 列 + `1D` 自检钉死视口** | `pool-seat-{90210,90211,ml2-90210,ml2-90211}.tsv` 缺指纹列（4 处读器需同笔改）；`champion-map` 1D 自检依赖 headless 窗口尺寸 | 均属历史表头/自检锚改动，可做一次性干净重构，消除 CI 窗口抖动 | 建议批准并纳入下一个工程清理提交 |
| **P-4** | **`V2-FS-CLEAN` / `LEW64-SOFT-KIT` 腿 C 数值梯度排查 & 外部残留隔离** | 全池扫描唯二腿 C 数值梯度红（饱和 ‖ 换温度）；仓外独立 `qoder-bash` 进程会反复向仓根写出 `0（浏览器实际口径），` | 两条门与训练起点安全相关；查清腿 C 成因可防止后续 `V2-FS` 后代踩坑 | 列入日常工程排查（不阻断 Phase A 训练，只需禁止选这两枚当梯度起点） |

---

## 五、立即可启动的下一步建议顺序

1. **第一批（无需改锚，可立即开工）**：按 Phase A 启动 **L1 (`V2-ARM-CLEAN`)** 与 **L2 (`V2-MINI-CAN-ARM8`)** / **L3 (`TAR9W64-FIX`)** 的 `lasereye` 关键键注入 + 6000 局回血探索，先筛出 **“2P 全过 + `laserEye ≥ 10` + `charge` 闭环 `≥ 50%` + `armor > 0`”** 的异源新包，**1 换 1 顶掉 `V2-E3B-F60-PPO`**。
2. **第二批（攒齐窗口替换包后再做 1 次重扫）**：从非 `DG`/`TFW` 血统训出替代包，在一次 `fx-pool1206c` 窗口更新中打包退役 **`DG-PG2-ECO-A6`**（`JSD 0.0082` 重复母本）与 **`COMBO2P-TRANS-PPO`**（严格子集，`TFW64` 冗余子代）。
3. **并行的 §10 拍板**：请确认 **P-1（是否改同桌抽签去重）** 与 **P-3（人席 4 表补 `fp/at` + 1D 自检钉视口）** 是否一并核准实施。
