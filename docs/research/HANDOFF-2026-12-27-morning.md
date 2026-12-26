# 2026-12-27 晨间交接（通宵班收工 · 07:00 截断）

> **当前基线**：`origin/main` 池版本 **`v2.4.30` / `epirus309` / `fx-pool1227b` / `poolSig=6cc31e9a3f5c`**（**Actions CI 双绿**，池成员 `26 = hard 13 / soft 13`，**`invited=0`**）。
> **本次收工追加提交**：仅落盘晨间交接文档（[HANDOFF-2026-12-27-morning.md](file:///d:/code/Epirus-Web/docs/research/HANDOFF-2026-12-27-morning.md)），**未改 `pool-members.tsv` 及谱系表**（`PU-LEW-S25`/`S254` 因声明的融合源 `PU-LEW-P2/S50/P4` 仍在 `scratch/arms/` 未入图，入图会触发 `D233 §E503`，已按 `AGENTS.md §24` 迁出仓外隔离，原字节副本完整保留于 `scratch/arms/`）。
> **相关文档**：[PLAN-2026-12-26-overnight.md](file:///d:/code/Epirus-Web/docs/research/PLAN-2026-12-26-overnight.md) · [AGENTS.md](file:///d:/code/Epirus-Web/AGENTS.md) · [TRAINING-KNOBS.md](file:///d:/code/Epirus-Web/training/TRAINING-KNOBS.md)

---

## 一、今晚已发版并推上 `origin/main`（`v2.4.26 → v2.4.30`）

| 提交 | 版本 / 夹具 | 变更要点 |
| --- | --- | --- |
| `2e0883d5` | `v2.4.26` · `epirus305` · `fx-pool1226a` | `MN-A6-U1S55[hard]` + `FS-CS7-S65[soft]` + `V3-D1221-CMN2 hard→soft` + 写入 `AGENTS.md §34`（带内均值仅在进池时判） |
| `e0ac68f1` | `v2.4.27` · `epirus306` · `fx-pool1227a` | `TN-PRO2-P2`、`FS-CS8-S55`、`UP-CM6-P1` + `pool-swap-whatif.mjs`（`T4=1`）+ `pool-batch-swap.mjs` 收口 |
| `1996f3ac` | `v2.4.28` · `epirus307` · `fx-pool1227a` | `PR-D1H-S65[hard]`（`hard:proto 3→4/4 OK`，floor `108.73`）+ `MT-CM6-S65[hard]`（`hard:miniT 2→3/4`，2P `98.56%/0 behind`） |
| `bedf4102` | `v2.4.29` · `epirus308` · `fx-pool1227a` | `MR-HL-R1[soft]`（`soft:mirror 1/1 OK` + `soft:dualGun 1/1 OK`，floor `91.40`，`seatKill=0`） |
| `50ec69e9` | **`v2.4.30` · `epirus309` · `fx-pool1227b`** | **`FS-CS8-S55 → CN-CS8-GS3[hard]`**：历史首枚 **`u=30/30` 全卡包**（`wr=69.0%`，`floor 78.34`，`holo 63@+68.3%`，`proto 30@46.7%`，`taunt 98@96.9%`，`dualGun 31@71.0%`，`firestorm cov=1` 零空爆，2P `95.03%/0 behind`，`seatKill=0`）；全池 26/26 重扫 |

### 当前池覆盖缺口（`OK 48 / 缺口 24`，`hard 13 / soft 13`）

- **`hard`**：`bigT 4/7 | laserEye 2/4 | holo 1/4 | cannon 1/4 | mine 2/4 | miniT 3/4 | purify 0/1`
- **`soft`**：`railgun 5/7 | holo 1/4 | mine 3/4 | miniT 2/4 | purify 0/1`

---

## 二、下半夜核心突破与根因定位（**今日白班最高优先级**）

### 🔥 根因发现：两条线同时只卡在 `multi` 的 `deepsaver+reflect` 与 `heavyfire+reflect`

核实代码：[tools/audit-lib.mjs](file:///d:/code/Epirus-Web/tools/audit-lib.mjs#L54-L78) 中 `2026-12-20` 拆解修复的两只复合人席机器人（`deepsaver+reflect` / `heavyfire+reflect`）**只是匿名闭包，未注册进 [js/train/bots.js](file:///d:/code/Epirus-Web/js/train/bots.js) 或 `arenaPool`**：

- `Select-String -Path tools/p2-baselines.mjs,training/proto2/ppo-train.mjs,js/train/bots.js -Pattern "deepsaver\+reflect|heavyfire\+reflect"` → **0 命中**。
- 因此**任何**新训练臂在 `arenaPool` 里无论怎样加权 `reflectspam / deepsaver / heavyfire`，都永远遇不到人席门禁里真正考的 `deepsaver+reflect` 与 `heavyfire+reflect`！
- **两条线被同一机制精准挡在门外**：
  1. **`PU-LEW`（`soft:purify 0→1/1 OK`，替 `V3-DIV-LEW-P1`）**：
     - **`PU-LEW-R4`**：`2P avg=97.88% / min=70.00% PASS (b=0, s=0)`、`whatif ΔOK=+1`（`u=16/30`），人席 `reflectspam / 攒钱+反弹 / 重火力+反弹` 全线 +36 ~ +87（`poolOpp=0 / selfPlay=0` 放大了过拟合）。
     - **`PU-LEW-MS1`（`0.70×M4 + 0.30×M5`）** / **`MS3`（`0.50×M4 + 0.50×M5`）**：均 `2P PASS (b=1)`、`u=18/30`、`whatif ΔOK=+1`（无退化），但仍超 `multi 攒钱+反弹`（+47.3 / +46.8）与 `重火力+反弹`（+53.6 / +73.1）。
     - **`PU-LEW-M2M4-30`（`0.70×M2 + 0.30×M4`）**：`2P 89.31% PASS (b=2)`，人席 **`long` 12/12 全绿**、`multi` 5/7 绿，仅 `攒钱+反弹 +22.8/+24.7`、`重火力+反弹 +49.1/+54.7`。
     - **`PU-LEW-S254`**（已入图落点）：`promote EXIT=0`、`seatKill=0`、`whatif ΔOK=+1`，仅缺 `2P` 4 格（`breakdef 61%, guardgun 3%, defreflectgun 1%, beadburst 74%`）。
     - **`PU-LEW-M2`**：`seatKill=0` **24/24 全绿**（`multi 重火力+反弹 +19.3` 贴线），`2P 88.59% (b=3: combocounter, guardgun, defreflectgun)`。
  2. **`BT-ECO`（`hard:bigT 4→5/7`，替 `ECO-S55Z`）**：
     - **`BT-ECO` 全系 `2P` 极强（8/8 全过）**：`P12=98.81% b=0`、`SP1213=98.75% b=0`、`P11=98.13% b=0`、`P13=98.03% b=0`、`SP13-65=97.97% b=0`、`SP12-50=97.28% b=1 (reflecttank)`。
     - **`BT-ECO-SP12-50`（`0.50×P12 + 0.50×S7525`）**：
       - `whatif ΔOK=+0`（**`u=23/30` 自对局 13**、`hard:bigT 4→5/7 效`、`hard:taunt 4→5/4 效`、`hard:purify 0→1 用`）。
       - `promote --dry` 前段地板门**全部通过**（`场A 34.3%`、`座位极差 6pt`、`反弹墙 4.10/局`、`G(multi)=3.60 / G(long)=4.77`、`珠经济闭环 75.9%`、`反退化 ok`）。
       - 人席 **`long` 14/14 全绿且跑赢均值**（`攒钱+反弹 2(-7.7)`、`重火力+反弹 6(-2.5)`），唯独 **`multi` `攒钱+反弹 27/40 (+26.4/+39.5)`、`重火力+反弹 88.5/84.5 (+78.3/+74.4)`**（注：`hard` 带 `multi` 同伴均值仅 `0.6%` / `10.2%`！）。

> [!TIP]
> **白班第一动作（一举解锁 `v2.4.31` 与 `v2.4.32`）**
> 把 [tools/audit-lib.mjs](file:///d:/code/Epirus-Web/tools/audit-lib.mjs#L54-L78) 的 `deepsaver+reflect` 与 `heavyfire+reflect` 抽出注册进 [js/train/bots.js](file:///d:/code/Epirus-Web/js/train/bots.js)（单一真源，`AGENTS.md §4`），供 `arenaPool` 直接引用；随后各用 1 轮带 `poolOpp=0.20..0.25 + selfPlay=0.20..0.25` 的短微调（~90–120s）即可把 `PU-LEW-S254/M2` 与 `BT-ECO-SP12-50` 的 `multi` 两格压进 `seatKill=0`。

---

## 三、已验证的负结论与可复用配方

### 可复用配方
1. **纯 2P 火箭配方**（`PU-LEW-G8C` / `PU-LEW-R4`）：`--poolOppFrac=0 --selfPlayFrac=0 --temp=0.33..0.36 --clearW=0.35 --anchorKlW=0.05..0.085 --lr=3.5e-5..6.5e-5 --arenaShapes="2:multi@10,5:multi@2"`（60–75s 把 2P 从 `85%` 拉到 `96.5–97.9% b=0`；**注意必须补回 `poolOpp/selfPlay` 或复合人席护甲，否则 `multi` 人席会飙升**）。
2. **2P 快速筛查（~8s/枚，无需临时池）**：`node tools/promote-champion2p.mjs --pack=<path> --games=80 --gate2p=0 --json`，解析 `@@JSON@@` 行送 `tools/p2-baselines.mjs` 的 `gate2P(j.per, 80, loadPool2P('champion-map/data/page/pool-2p-dist.tsv'))`。
3. **人席锚定律**：对比 `G8C / R3 / R4`（`poolOpp=0, selfPlay=0`）vs `M4`（`0.20/0.20`）vs `M2`（`0.25/0.25`），`poolOppFrac` 与 `selfPlayFrac` 是目前唯一有效的非复合人席锚。

### 已确认的负结论（勿重复投入）
- **冷启动禁令**：`purify=1`（`PU-FSTR-P1..P3`、`PU-CS8-P1`）与 `mine=0` 单靠 `unlockProb` 无法在 Stage 1（`temp=0.15`）拉起；必须从已有 `≥10–15` 次评估施放的底座起步（`V3-DIV-LEW-P1` 的 `purify=15@100%` 一段就拉到 `38–60@100%`）。
- **禁用 `shapeKey=miniT`**：`BT-ECO-P8` 把 `miniT` 从 `0.341` 打穿至 `0.100`。
- **`hard:holo 1→2/4`（`SW-HP12-P1`）**：续训（`HO-HP12-*`）虽把 `holo` 推到 `20–29@+150–182%`，但会把 `bigT` 从 `53.0%` 拽落至 `40.6–46.4%`（`bigT` 贴线边缘）。
- **`hard:cannon 1→2/4`**：`CN-CS8-GS3 → P1..P3` 可把 `cannon` 打到 `1545@65.7%`，但 `u=30→12/30` 丢唯一 `hard:holo` 票；`BT-AR15-S30 → CN-AR15-P1` 丢 `bigT` 与 `proto`。
- **`soft:railgun 5→6/7`**（`RG-EFF3-P1` 6→7）与 **`soft:miniT 2→3/4`**（`MR-HL-S50/R3` 丢 `miniT`）均未过。

---

## 四、`scratch/arms/` 高价值候选索引

| 方向 | 文件 | 关键读数 |
| --- | --- | --- |
| `soft:purify` | `scratch/arms/PU-LEW-S254.bak` | `promote EXIT=0`、`seatKill=0`、`whatif +1`，缺 2P 4 格（待白班入池/入图） |
| `soft:purify` | `scratch/arms/PU-LEW-M2.bak` | `seatKill=0` 24/24，`2P 88.59% (b=3)` |
| `soft:purify` | `scratch/arms/PU-LEW-R4.bak` | `2P 97.88% / min 70.00% PASS (b=0)`，`whatif +1` |
| `soft:purify` | `scratch/arms/PU-LEW-M4.bak` | `2P 92.88%`，`long` 11/12 绿，`reflectspam +8.3` |
| `soft:purify` | `scratch/arms/PU-LEW-M2M4-30.bak` | `2P 89.31% PASS (b=2)`，`long` 12/12 绿，`multi` 5/7 绿 |
| `soft:purify` | `scratch/arms/PU-LEW-MS1.bak` / `MS3.bak` | `2P 92.41% / 92.63% PASS (b=1)`，`u=18/30`，`whatif +1` |
| `soft:purify` | `scratch/arms/PU-LEW-T3.bak` / `T5.bak` | `2P 92.56% / 93.22% PASS (b=0)`，`whatif +1` |
| `hard:bigT` | `scratch/arms/BT-ECO-SP12-50.bak` | `2P 97.28% (b=1)`、`u=23/30`、`whatif +0`（`bigT 4→5/7`、`taunt 4→5/4`）、`promote` 前段全绿、`long` 14/14 绿 |
| `hard:bigT` | `scratch/arms/BT-ECO-P12.bak` | `2P 98.81% PASS (b=0)`、`bigT 77.2%`、`珠爆发 38%` |
| `hard:bigT` | `scratch/arms/BT-ECO-SP1213.bak` / `SP13-65.bak` | `2P 98.75% / 97.97% PASS (b=0)` |
| `hard:bigT` | `scratch/arms/BT-ECO-S7525.bak` | `bigT 57.8%`、`miniT 22@0.318`、`proto 284@43.8%`、`2P 94.75% (b=1)` |

---

## 五、遗留提示与收工门禁

- 本次仅提交交接文档；`pool-members.tsv` 与 `champion-map/` 完全保持 `v2.4.30`（`50ec69e9`）洁净状态，避免 `PU-LEW-S25`/`S254` 的 `scratch/arms/` 未入图融合源触发 `D233`。
- `docs/artifacts/PU-LEW-S25*` 与 `PU-LEW-S254*` 副本已按 `AGENTS.md §24` 移至仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-27-morning\`，且 `scratch/arms/PU-LEW-S25.bak` / `PU-LEW-S254.bak` 原件均在场。
- `node tools/gate-all.mjs --auto --plan` 报告一处既有轻量路由提示：`ship-pool [ship] 读 champion-map/trends.html ⇒ 现判 meta`（非本轮改动引起，白班可顺手补进 `tools/gate-surface.mjs`）。
- `pool-members.tsv` 未改动（零例外 `invited=0`），`origin/main` 维持 **CI 双绿**。
