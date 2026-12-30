# HANDOFF — 2026-12-30 夜班记录

- **开工时钟**：`2026-12-30T00:20:09+08:00`
- **基线 HEAD**：`d5c0f902`（`v2.4.36` / `epirus315`，`gates` `4m47s` 绿 / `pages` `1m4s` 绿）
- **基线池**：`26 = hard 14 / soft 12`，`poolSig=8ae8ae587473`，`fx-pool1229a`，`invited=0`
- **基线指标**：
  - `pool-skill-coverage`：`OK 52 / 缺口 12`（`hard OK 23 / short 11`：`bigT 6/7 | railgun 6/7 | mine 2/4 | cannon 2/4 | miniT 2/4 | transfer 3/4 | laserEye 2/4`；`soft OK 29 / short 1`：`bigT 5/6`）
  - `negHolo`：`408`（前 4 枚：`P4C-S65-P1 139` · `ARM-T1B2-V2 96` · `ECO-S55Z 60` · `TN-PRO3 34`，占 `80.6%`）
  - `exam4n arR`：梯差 `49.0pt`（`hard` 中位 `78.1` / 最低 `35.2`，`soft` 中位 `29.1`）
  - `diff-ladder`：`16/16` 正序且 `≥6.70σ`（`6.70σ–17.67σ`）
- **闲置现货**：`scratch/arms/CN-CAN4.bak`（`rAll=93.5`，`cannon 1235@65.3%`，`holo=0`，四关全过）
- **禁复跑**：`ECO-S55Z + wastePen`（`ECO-BT2` 掉 `bigT`）、`ARM-EFF3-V6` 强开 `railgun`、`BT-AR15-S30 + cannon` 硬推、`ARM-T1B2-V2` 往 `8P hard` 硬推、`MR-HL-R1.bak` 梯度起点（`selftest3` 红）。

## 批次日志（持续追加）

### 第 1 批（完成 · 00:25）
- `MT-UP1-BT1`（`rAll 29.5→34.3`，`+4.8pt`）：`holo PASS 20@37.5%` / `cannon 68.7%` / `railgun 100%` / `ring` / `tank 88.6%` / `mine 12.1→18.5%`，但 `bigT 12→9@71.1%` 未过剂量线；
- `FS-TR-BT3`（`rAll 53.5`，`-5.4pt`）：**`transfer PASS 84@41.7%`（翻绿 `hard:transfer 4/4`！）**、`holo 15→9@0%`、`railgun 168@82.7%`、`tank 815@77.2%`、`bigT 15@144%`（差 5 手剂量线 ⇒ 第 2 批顺手补 `FS-TR-BT4`）；
- `AR13F-H3-MT1`（**`rAll 35.2→43.6`，`+8.4pt`！**，`short 18.9→40.0`）：六强全保（`bigT 51.6%/cannon 63.9%/mine 30.6%/ring/tank 87%/armor`）+ `holo=2`，`miniT 44@0.227`（仍差 `0.073`）。

### 第 2A 批（完成 · 00:33）
- **`P4C-HF1`**（**`rAll 44.5→47.2`，`+2.7pt`**）：**`holo 139→50`（`-64%`）**，五强全保（`laserEye 67.6%/miniT 0.468/ring/transfer 58.9%/taunt 99.1%`），**`multi 200g` 人席 `攒钱+反弹=1.0%`（`重火力+反弹=0.0%`，全 7 格 `≤8.5%`）！**（`holoPen=0.09+anchor=0.06` 彻底治好 `P4C-UP2` 病灶）
- **`ECO-CL1`**（**`rAll 91.8→101.1`，`+9.3pt`！**，`short 91.4 / long 112.0`）：**`holo 60→22`（`-63%`）**，全保 `miniT 0.444/railgun 84.9%/ring 7092`（零 `wastePen` 配方大胜）
- `T1B2-CL1`（`rAll=-30.6`）：`holo 96→78`，`railgun 20→15`（需加重 `holoPen=0.28 + anchor=0.065` 重跑 `T1B2-CL2`）
- `FS-TR-BT4`（`rAll=53.5`）：`transfer` 滑回 `30%` 且 `bigT` 仍 `15` ⇒ 淘汰，留 `FS-TR-BT3`

### 第 2B+3 批（完成 · 00:55）
- **`P4C-HF2`**（接 `P4C-HF1`，`holoPen=0.14 + anchorKlW=0.06`）：**`arenaB rAll 44.5→49.0`（`unified arR 39.8→59.7`）**，**`holo 139→45@-53.3%`（`-94`，真包 `9@+44.4%`！）**，五强全保，四关全过（`2P 80g 97.69%`、`multi 200g 攒钱+反弹=1.5%`、`promote EXIT=0`）。
- **`AR13F-H3-MT1`**（接 `AR13F-H3`）：**`arenaB rAll 35.2→43.6`（`unified arR 41.7→43.5`）**，六强全保、`holo 3→2`，四关全过（`2P 80g 98.19%`、`human-seat 100g 13/14≤5%`、`promote EXIT=0`）。
- **`ECO-CL1` / `ECO-CL2` → `ECO-CL-S50`**（`0.50*CL1+0.50*CL2`，零 `wastePen`）：`CL1` 仅红 `E=70%`、`CL2` 仅红 `G4[multi]=91%`，融合后 **`ECO-CL-S50`** 全绿——**`arenaB rAll 91.8→101.1`（`unified arR 71.1→81.4`）**、**`holo 60→21@-52.4%`（`-39`）**、三强全保、`E=24%`、`G4=3.7%/43%`、`G5=0%/0%`、`2P 80g=99.09%`、`human-seat 100g multi≤9%/long≤5%`。
- `MT-UP1-MN1`（`rAll 29.5→39.9`，`mine 12.1→21.4%`）：四单关均过，但 `pool-swap-whatif` 拦下 `soft:holo OK 1→0`（`fx-pool1229a` 下 `script=6@+216.7% / real=8@-31.3%`）⇒ **保留 `MT-UP1`**，不绕闸。
- `T1B2-CL1/CL2`：`holo 96→78→69`，但 `railgun 20→15→13`（会破 `soft:railgun 6/6`）⇒ 暂留。

### 第 4 批入池与收工（完成 · 01:35 · `v2.4.37` / `epirus316`）
- **池更新**（`pool-batch-swap.mjs --ladder=full --jobs=6`，增量 `fx-pool1229a`，`poolSig: 8ae8ae587473 → 16974176bf08`，`invited=0`）：
  - 退 `P4C-S65-P1` / `AR13F-H3` / `ECO-S55Z` → 进 **`P4C-HF2[hard]`** / **`AR13F-H3-MT1[hard]`** / **`ECO-CL-S50[hard]`**。
  - `negHolo`: **`408 → 274`（`-134`，`-32.8%`）**；`OK 52 / 缺口 12`（零退化）；`unified arR` `hard 75.8 (min 40.7) vs soft 28.5`（`gapR=47.3pt`）；`rebuild-map 106 PASS / 0 FAIL`；`diff-ladder 16/16 ≥6.06σ`（`6.06σ–23.31σ`）；`bundle` `--prune` 清理 3 枚过期分片。
- **下班建议**：
  1. 剩余 `negHolo` 头号目标已变成 `ARM-T1B2-V2`（`96`，`soft`，需同时保 `railgun≥20`）与 `TN-PRO3`（`34`，`fx-pool1229a` 锚，真包已 `+94.4%`）；其余仅 `ARM-Z0P38-V8 (26)` / `ECO-CL-S50 (21)` / `ARM-EFF3-V6 (17)` / `V3-D1221-CS-DG (14)`。
  2. `hard` 覆盖缺口集中在 `mine 2/4`、`cannon 2/4`、`miniT 2/4`、`laserEye 2/4`、`transfer 3/4`、`bigT 6/7`、`railgun 6/7`；`scratch/arms/CN-CAN4.bak` 仍可作 `cannon` 备选（`rAll=93.5`, `holo=0`）；`FS-TR-BT3.bak` 过 `transfer 41.7%` 但差 `bigT` 5 手。
  3. 仅待 `MT-UP1-MN1` 若想再上，需先把 `real holo` 补回 `≥10` 且非负（或改练 `mine` 到 `hard`）。

### 2026-12-30 早班续跑（完成 · 08:18 · `v2.4.38` / `epirus317`）
- **池更新**（`pool-batch-swap.mjs --ladder=full --jobs=6`，增量 `fx-pool1229a`，`poolSig: 16974176bf08 → a23913a656fb`，`invited=0`）：
  - 退 `PR-D1H-S65` / `ARM-T1B2-V2` → 进 **`PR-D1H-BT6[hard]`** / **`T1B2-CL4[soft]`**。
  - **`PR-D1H-BT6[hard]`**：`bigT 54@44.4%→60@50.7% PASS`（翻绿 **`hard:bigT 7/7 OK`**，**`ΔOK=+1`**）、保 `armor cov=1`、`holo=0`、`unified arR 110.2→127.1`（`arenaB rAll=144.3`）、`G4=1%/2.3%`、`human-seat 10/14` 零胜。
  - **`T1B2-CL4[soft]`**：`holo 96→67 (-29)`、`railgun 20→25@100%`、10/10 技能全保、`promote EXIT=0`、`human-seat 11/14` 零胜。
- **终态**：`OK 53 / 缺口 11`（`hard OK 24 / short 10`；`soft OK 29 / short 1`）、`negHolo 274 → 245`（累降 `-69.6%`）、`diff-ladder 16/16 ≥7.33σ`（`7.33σ–22.92σ`）、`rebuild-map 106 PASS / 0 FAIL`、`bundle --prune` 清理 2 分片。
- **下一轮要点**：① `T1B2-CL6`（`holo 41@+2.4%`、`real=0`）仅差 `G4[long] 激光剑连刺 72%/60%`，值得以低 `lr` 加对 `swordspam` 样本洗下来；② 剩余 7 处缺口：`hard:railgun 6/7 | mine 2/4 | cannon 2/4 | miniT 2/4 | transfer 3/4 | laserEye 2/4 | soft:bigT 5/6`。
