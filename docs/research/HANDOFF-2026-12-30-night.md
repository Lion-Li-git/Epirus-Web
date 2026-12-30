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

### 2026-12-30 晚班续跑（完成 · 21:23 · `v2.4.39` / `epirus318`）
- **目标**：用户令保持 `soft=12`，将 `hard` 从 `14` 缩至 **`12`**（全池 `26 → 24`）。
- **跨盆地实验留档（`scratch/arms/PR-RG-*`，未入池）**：
  - `PR-RG-KD2`（`PR-D1H-BT6 + SW-HP12-P1`）打通 `railgun 85@71.8%`；
  - `PR-RG-P2C`：`railgun 29@86.2%` / `bigT 30@42.7%` / `armor 4(c0)` / `tank 77.7%` / `sword 71.7%` / `holo=0`；
  - `PR-RG-Q1`：`armor 5(c1)` / `railgun 9@77.8%` / `bigT 79@36.5%` / `tank 77.1%` / `sword 53.2%` / `holo=0`；
  - `PR-RG-R2`（多键 `railgun:0.18,charge:0.06,bigT:0.12`）：**`bigT 34@54.1% PASS`** / `railgun 4@50%` / `armor 4(c0)` / `tank 75.2%` / `sword 52.5%` / `holo=0`；
  - 多组 `pack-fuse`（`CF55/CF65/CP55/CA60/KF50/KF35/CP75/CP65/CB65/CF80/RP50/RP35/RQ50/R2P65`）未能在同枚权重同时收齐 `railgun+bigT+armor+tank+sword`。
- **池更新**（`pool-batch-swap.mjs --ver=epirus318 --ladder=full --jobs=6`，增量 `fx-pool1229a`，`poolSig: a23913a656fb → e529b70135a0`，`invited=0`）：
  - 全枚举 55 对无锚 `hard` 直退组合确认 `V3-D1221-CS-DG`（`mirror` 独票）与 `KD-CAN4`（`purify` 独票）不可摘；选用唯一 **`ΔOK=+2`** 且保留 `mine/cannon` 的 **`retire MN-A6-U1S55, PR-D1H-BT6`**。
  - **终态**：`OK 55 / 缺口 6`（`hard OK 26 / short 5`：`mine 1/3 | cannon 2/3 | miniT 2/3 | laserEye 2/3`；`soft OK 29 / short 1`，仅余 `soft:bigT 5/6`；**`hard:railgun 6/6 OK` 与 `hard:transfer 3/3 OK` 双翻绿**）、`negHolo=245`、`hard med 71.5 (min 40.7) vs soft med 28.5`（`gapR=43.0pt`）、`bundle 24 分片 (7689 KB)`（`--prune` 清 2 枚过期分片）、`diff-ladder 16/16 ≥4.61σ`（`4.61σ–17.90σ`）；退役 `raw JSON` 已隔离至仓外 `Epirus-Web-artifacts-quarantine/cleanup-2026-12-30-retire/`（两枚 `.bak` 仍留 `docs/artifacts/`）。
- **下轮建议**：① 在 `hard=12` 尺下，`cannon/miniT/laserEye` 各差 1 票、`mine` 差 2 票、`soft:bigT` 差 1 票——可优先给 `CN-CAN4.bak` 或 `ECO-CL-S50`/`BT-AR15-S30` 补 1–2 票翻绿；② 用低 `lr` + `swordspam` 样本救 `T1B2-CL6`（`holo 41@+2.4%`）；③ `negHolo` 继续压低后做 `SUPPORT_PRIOR=0` vs `2` 对照。

### 2026-12-30 晚班第 2 轮（完成 · 22:21 · `v2.4.40` / `epirus319`）
- **池更新**（`pool-batch-swap.mjs --ver=epirus319 --ladder=full --jobs=6`，增量 `fx-pool1229a`，`poolSig: e529b70135a0 → 22b4e5f1ad8f`，`invited=0`）：
  - **`P4C-HF2 → P4C-HF4[hard]`**：`holo 45→30`（真包 `6@+66.7%`）、五强全保、`arenaB rAll 49.0→63.3`（6 种子 `arR=44.4`）、`G4=3.7%/3.7%`、`G5=7%/2%`、反制期望损失 `0.5%`、`2P 80g 97.69% / min 62.50%`、`seatKill=0`。
  - **`MT-CM6-S65 → MT-CM6-BT1[soft]`**：`holo 6→3`、`bigT 4→10@80%`、`railgun 28→41@100%`、`miniT 22→25@0.36`、`mine 30@26.7%`、`cannon 1224@64.9%`、`arR=41.6`（`arenaB rAll=24.8`）、`G4=2%/15.7%`、`G5=0%/0%`、天火闭环 `100%`、`2P 80g 95.88% / min 37.50%`、`seatKill=0`。
- **终态**：`24 = hard 12 / soft 12`、`OK 55 / 缺口 6`（`hard OK 26 / short 5`：`mine 1/3 | cannon 2/3 | miniT 2/3 | laserEye 2/3`；`soft OK 29 / short 1`：`soft:bigT 5/6`）、**`negHolo 245 → 227`（`-18`，累降 `-71.9%`）**、`hard med 71.5 (min 40.7) vs soft med 31.8`（`gapR=39.7pt`）、`diff-ladder 16/16 ≥5.27σ`（`5.27σ–15.32σ`）、`rebuild-map 106 PASS / 0 FAIL`、`bundle 24 分片 (7853 KB)`（`--prune` 清 2 枚过期分片）。
- **淘汰/留档**：`T1B2-CL6F` 与 `TCL42/TCL35`（`holo 25/44/50`）均卡 `G4[long] 激光剑连刺 ~70%/60%`；`AR13F-H3-MT4` `miniT immune` 飙至 `58.9%`；`MT-UP1-BT2/BT4/BT5` 与 `MB42` 未同时过 `bigT≥20@50%` 与 `soft:holo 1/1`；`MT-CM6-BT2/BT3` 掉 `mine/miniT`。
- **下轮建议**：① 给 `T1B2-CL4` 定向加 `swordspam` 对手重练洗 `holo 67`（头号 `negHolo` 大户，占全池 `29.5%`！）；② `hard:cannon/miniT/laserEye/mine` 与 `soft:bigT` 可改从高净值盆地新训补位；③ 确认 `negHolo` 目标值后做 `SUPPORT_PRIOR=0` vs `2` 对照。

### 2026-12-30 晚班第 3 轮探索（未入池，工作树洁净于 `b806527e` / `v2.4.40`）
- **重大突破（三枚均已落盘 `scratch/arms/`，各差唯一 1 道小闸）**：
  1. **`ZPF65-AG.bak`**（替 `ARM-Z0P38-V8`，`holo 26→6@-16.7%, np=-1`）：**`railgun=22@63.6% [OK]`（第 7 张 `soft:railgun` 票！）**、`laserEye=4183@50.3%`、**人席 `100g` 12/14 格 `0.0%`（全部 6 计分格双双清零，仅 `重火力+反弹 4%/4%`）**、**`G4=0.7%/0.7%`、`G5=0%/0%`、反制期望损失 `0.1%/0.1%`、珠经济闭环 `93.0% ✓`**、`whatif ΔOK=0`。唯一阻断：`场A 还手率 8.0% < 20%`（`Z0P38-HF1` `场A=20.8%` 但 `seatKill=2`，`ZPF50` `场A=17.2%`；需对 `ZPF65-AG` 补主动攻击/反弹先验抬 `场A`，或与 `Z0P38-HF1` 低 `t` 融合并复核 `seatKill`）。
  2. **`EFF3-HF2.bak` / `EFF3-HF3.bak`**（替 `ARM-EFF3-V6`，`holo 17→11 / 19`）：`EFF3-HF2` 获 **`railgun=25@100% [OK]`**、`bigT=51@87.8%`、`cannon=160@86%`、**`G_role=5.01`（8/8 功能角色全覆盖）**、`arenaB rAll=87.5`、`5P 70.4%`、`human-seat 9/14 0.0%`；`HF2/HF3` 唯一阻断均为 `G4[multi] 珠爆发 64%/63% > 60%`（仅超 `3–4pt`！）。
  3. **`T1B2-CL4-SW1.bak`**（替 `T1B2-CL4`，`holo 67→44@-6.8%`、`real=2`）：**人席 `100g` 12/14 格 `0.0%`（最差 `2.0%`）**、`arenaB rAll=-25.9`（优于 `CL4` 的 `-30.6`），但 `railgun=7@100%`（若 `ZPF65-AG` 或 `EFF3-HF2` 先入池提供第 7 张 `soft:railgun` 票，即可解锁 `T1B2-CL4-SW1`！）；`T1B2-SW1`（自 `CL6`）仍卡 `G4[long] 激光剑连刺 77.3%`。
- **回退留痕**：`Z0P38-HF1` 正式 `pool-batch-swap` 在 canonical `200g × 2 seed` 拦截 `seatKill=2`（`全程刷反弹 30%/29.5%/29%/25%`），已洁净回退至 `b806527e` 并将 `docs/artifacts/Z0P38-HF1.bak` 隔离至 `Epirus-Web-artifacts-quarantine/cleanup-2026-12-30-retire/`（母本仍留 `scratch/arms/`）。
- **下轮最快收口路径**：① 从 `ZPF65-AG`（保 `holo=6/railgun=22/seat=0%`）微调抬 `场A 8%→≥20%`（加 `pierceW` 或 `gun/reflect` 对抗或与 `Z0P38-HF1` `t=0.25–0.35` 融合），一次拿 **`negHolo 227→207` + 第 7 张 `soft:railgun` 票**；② 随后立刻验 `T1B2-CL4-SW1` `promote --dry`（若过，`negHolo` 再降 **`-23` → `~184`**）；③ 并行解 `EFF3-HF2` `beadburst` 最后 `4pt`。
