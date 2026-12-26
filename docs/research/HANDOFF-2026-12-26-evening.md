# HANDOFF — 2026-12-26 晚班（`v2.4.25` / `epirus304` · P0 两连升 + P1 独立盆地地雷实证）

> 时间：2026-12-26 20:32+08:00 · 当前提交前基线 `709dacbc`（`v2.4.24` / `epirus303`）→ 本班提交 `v2.4.25` / `epirus304`。
> 旋钮配置仅引用 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)。

## 一、已落地入池（`OK 43→44` · `缺口 31→29` · `diff-ladder 16/16 ≥5.72σ`）

| 版本 | 替换 | 核心增益 | 2P | `floor` 中位 | `diff-ladder` 下限 |
| --- | --- | --- | --- | --- | --- |
| `v2.4.24` (`709dacbc`, `epirus303`) | `AR15F-V9 → BT-AR15-S30[hard]` | `0.70×AR15F-V9 + 0.30×BT-AR15-P1`：`bigT 17@61.2% → 56@52.9%`（**`hard:bigT 3→4/7`**），`wr 57.4→58.3%`，零回退 | `97.88%/72.5%` (0 落后) | `56.39` (23.63pt) | `5.21σ` |
| `v2.4.25` (`epirus304`) | `V3-D1221-HP12 → SW-HP12-P1[hard]` | 零 `shapeKey` 纯 `payoffW=0.14`：**`sword 1430@45.9% → 1251@52.2%`（`hard:sword 8→9/9 OK`）**，`u 20→22/30`，`railgun 70→199`，`tank 80.3→84.9%`，`holo 21@133.3%→23@143.5%` | `99.00%/82.5%` (0 落后) | **`84.74`** (21.88pt) | **`5.72σ`** |

- **CI 修复已完成**：`792f84b3` 修复 `viewer.mjs` `mode=1d §E763` 分母阈值（`<8`→`<=12` 与 `dG>12` 对齐，4/4 视图 `105/0`，`gates`/`pages` 双绿）。
- **`registry.tsv` / `lineage.tsv`**：修复 `T8V3-SP50` 第 1249 行少列（36→39 / 31→35）。
- **现役池覆盖（`fx-pool1226a`，`poolSig=2b328cfbec1d`，`hard 13 / soft 13`，`invited=0`，`26/26 seatKill=0`）**：
  - `OK 44 / 缺口 29`（`hard OK 21 / short 17；soft OK 23 / short 12`）。
  - 剩余 `SHORT`：`hard:bigT 4/7 | hard:laserEye 2/4 | hard:firestorm 3/4 | hard:holo 1/4 | hard:taunt 3/4 | hard:cannon 2/4 | hard:miniT 2/4 | hard:mine 2/4 | hard:purify 0/1 | soft:railgun 5/7 | soft:holo 1/4 | soft:miniT 2/4 | soft:mine 2/4 | soft:purify 0/1 | soft:dualGun 0/1 | soft:mirror 0/1`。

## 二、P1 独立盆地 `mine` 实证（配方跨盆地泛化已成立，产物留 `scratch/arms/MN-A6-P*.bak`）

发现盘上非 `PFSP-C1-CANMINE` 盆地：`A6W64-MINE-PPO`（`fam=21`，`L2=13.15, cos=0.9880` 距 `MN-CM6-P11` 远 5.5×）。无 `shapeKey=mine` 下 8 轮受控推进：

| 包 | `wr` | `u/30` | `mine` | `sword` | `ring` | 2P (落后格) | 关键变量 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `A6W64-MINE-PPO` (母) | `58.8%` | 17 | `266@6.5%` | `2104@33.3%` | `720@10.8%` | — | 原版 |
| `MN-A6-P1` | `65.6%` | 17 | `159@15.7%` | `1278@51.1%` | `373@27.6%` | `94.13%` (2) | `minePen=0.40, lr=1.2e-4` |
| `MN-A6-P2` | `67.2%` | 18 | `131@16.2%` | `906@70.8%` | `308@35.2%` | `97.03%` (2) | `minePen=0.50`, +`tankline/heavyfire` |
| `MN-A6-P3` | `67.6%` | 18 | `113@20.4%` | `862@70.0%` | `261@39.3%` | `94.00%` (1) | `minePen=0.60, tankline×4` |
| `MN-A6-P4` | `68.5%` | 17 | `108@21.3%` | `670@84.2%` | `151@48.7%` | **`98.69%` (0)** | `minePen=0.65, beadburst×4` |
| **`MN-A6-P5`** | `68.1%` | **19** | `102@21.6%` | `740@79.7%` | `149@51.4%` | **`98.63%` (0)** | `minePen=0.72` (`L2=13.18, cos=0.9879`) |
| **`MN-A6-P6`** | **`69.8%`** | 17 | `78@21.8%` | `761@74.5%` | `55@51.5%` | **`98.63%` (0)** | `minePen=0.85, payoffW=0.14, lr=1e-4` |
| `MN-A6-P7` | `69.4%` | 14 | **`76@22.4%`** | `703@74.1%` | `54@57.9%` | — | `minePen=0.95` + 活跃进攻池（`无incoming` 最低 `32.6%`） |
| `MN-A6-P8` | `69.9%` | 17 | `82@20.7%` | `654@77.1%` | `81@40.9%` | `93.91%` (1) | `reflectspam` 掉至 `1.9%` |

- **结论**：`minePen` + 混合对手池配方完全跨盆地泛化（触发率翻 **3.4×**，`6.5%→22.4%`，`wr +11.0pt`），但在 `A6` 低熵（`0.11–0.15`）无 `cannon/proto` 盆地上自然平台于 `~22%`，距 `RULER.mine ≥25%` 差 `2.6pt`。若继续推进，可改用 **高熵 / 强经济种子** 或 **跨 `A6`+`CS10` 探索**；`V3-Q1221-M2C`（`MN-M2C-P1` `126@0%`）与 `CS10-HUMANX4D`（`MN-CS10-P1` `wr 74.9%` 但 Stage 1 `mine=0`）已证伪，勿重跑。

## 三、`PR-LEW-SD2`（`soft:purify 0→1/1 OK`）帕累托前沿实测

**重要 `whatif` 发现**：`PR-LEW-SD2-P5` 对全软带 13 枚跑 `whatif`，只有 **`CS7-HUMANX4`** 与 **`MN-AR13-H60`**（全池最挤克隆对 `L2=0.57, cos=1.000`）是 **`ΔOK=+0`**（替换 `V3-DUAL2` 会翻灭 `soft:ring 7→6/7`）。

| 包 | `G(multi)` | `场A` | `purify` | 2P (落后格) | 备注 |
| --- | --- | --- | --- | --- | --- |
| `PR-LEW-SD2-P3` | `4.18` | `16.5%` | `60@100%` | — | 缺 `场A` |
| `PR-LEW-SD2-S55` (`0.55×P3+0.45×P6`) | **`3.20`** | `18.5%` | `60@100%` | `96.59%` (0) | 仅差 `场A 1.5pt`，天火闭环 `100% (68/68)` |
| `PR-LEW-SD2-S36` (`0.40×P3+0.60×P6`) | `2.85` | `19.1%` | `63@100%` | `96.78%` (0) | 仅差 `G(multi) 0.15` |
| `PR-LEW-SD2-P6` | `2.59` | `21.5%` | `62@100%` | `97.31%` (0) | `guardgun 15%→100%` |
| `PR-LEW-SD2-P7` (from `S55`, `dmgW=0.45, defTax=0.12`) | `2.66` | **`22.4%`** | `49@100%` | **`98.06%`** (0) | `defreflectgun 50→87.5%` |
| `PR-LEW-SD2-S457` (`0.45×P3+0.55×P7`) | `2.52` | — | — | `96.66%` (0) | `G(multi)` 不足 |

- **下步建议**：线性融合已贴死 `G(multi)≥3.0` 与 `场A≥20%` 边界；改从 `P3` 或 `S55` 加大探索多样性（如 `temp=0.72` + 轻量 `dmgW` + `entW`）或另寻 `purify` 新种，过门即替换 `MN-AR13-H60`（一石二鸟：翻绿 `soft:purify` + 拆克隆对）。

## 四、已证伪勿重跑清单

- `TN-ECO-P5 / P6`（`ECO-S55Z` `taunt` 卡 `7–12@100%` 且 `miniT` 略掉 `0.357→0.28`）
- `BT-P4C-P1`（`bigT` 仍停 `14@57.1%`，2P 缺 `tankline` 4 落后）
- `DG-HL-P1`（`ARM-HL-S435` `dualGun 13→7`，`shapeKey=dualGun` 未触发 `shapeHits`，需先排查键名是否接入）
- `MT-CS7-P1`（`CS7-HUMANX4` `miniT` 在 Stage 1 反跌 `14→5` 且丢 `transfer*/proto*`）
- `PR-DIV-P1`（`V3-DIV-LEW-P1` `purify 15→10` 且 2P 4 落后）
- `MN-CS10-P1`（`wr 64.4%→74.9%` 但 Stage 1 `mine=0`）
- `MN-M2C-P1`（`mine=126@0.0%`，`wr=52.1%`）

## 五、P2 工具待办

1. 统一 `tools/pool-skill-coverage.mjs:39`（硬编码 `T4=1`）与 `tools/pool-swap-whatif.mjs`（`ceil(n/10)=2`）口径。
2. 排查 `ppo-worker.mjs` 中 `shapeKey=dualGun` 未打印 `shapeHits` 的原因。
3. 核查 `BT-AR15-S30` / `SW-HP12-P1` 晋升后的 `hard:bigT` 与 `soft:purify` 下一波。
