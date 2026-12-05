# FINDING · 2026-12-05 午后：下一阶段怎么训（EXP1–EXP5 五组对照实测）

> 时刻：2026-12-05 14:16 ‖ 仓库基线：`be31ad49` ‖ **池未动（仍 36 枚 `hard 16 / soft 20`），5 枚产物全部留在 `scratch/arms/`**。
> 本轮只做研究试训与全链复核，所有数据均在固定 seed (`1205`)、6000 局 × 8 workers 下当场实测。

## 一、核心结论（后续训练该怎么配）

1. **已塌 2P 的底座不能靠恢复 `2:multi@3` 配额挽救（印证 `METHODOLOGY §148.1`）**：
   - `EXP1` 从 `P6-PGCNCANNON`（2P 规则替身输率 `79.5%`）恢复默认 `DEFAULT_SHAPES`（含 `2:multi@3`，2P 占 `38.5%`）重训 6000 局，2P 规则替身仅微降至 **`78.8%`**，2P 考卷 `83.75%` 仍挂 `tankline 0% / heavyfire 0% / defreflectgun 30%`。
   - **规矩**：2P 退化了就**必须从 2P 底座重训**，不要在已洗掉 2P 的产物上再叠配额。

2. **`--ecoMix=1` 是避开反弹墙（`90210/90211` 与 `G5`）和推起 `proto` 的关键前提**：
   - `EXP3` 从极强 2P 底座 `PG-CN`（2P 规则替身 `0.0%`）活扩容到 `hid2=64`（`40/40` 活行）+ 默认 `2:multi@3` + `payoffW=0.42`（**未开 `--ecoMix=1`**）：虽把 2P 规则替身压在 **`1.5%`**、2P 考卷 **`92.19% (19/20)`**、且把 `cannon` 可得性从 `4.3% (0 家)` 推到 **`53.2% (85% @ 5:multi4)`**，但 `90210/90211` 在反弹墙全部踩死（`multi 28.0%/32.5%`、`long 47.5%/40.5%`，`seatKill=4`）。
   - 而开 **`--ecoMix=1`** 的 `EXP4` 与 `EXP5` 在 `90210/90211` 全表 14 格全部 `0%–11.0%` / `0%–4.0%`（`seatKill=0`），`promote --dry` `G4/G5` 压到 **`0%–1%`**。

3. **推 `proto` 绝不能挂 `proto#quiet:-0.10` 负惩罚，应只用正向 `proto#threat` + `--ecoMix=1` + `--unlock=proto`**：
   - `EXP4`（`PROTW64-H2-SOFT` + `--ecoMix=1` + `proto#threat:0.15,proto#quiet:-0.10`）：训练期 `proto#quiet` 命中 `536` 次、`proto#threat` 仅 `84` 次，负奖净值直接把原 `PROTW64-H2-SOFT` 的 `proto` 先验洗到 `eval-5p` `topcards` 里 **0 次**（同时把 5P 拉到 `55.0%`、2P 拉到 `97.75% (20/20)` / `0.5%`）。
   - `EXP5`（`PROTW64-ECO3-PPO` + `--ecoMix=1` + `--unlock=proto --unlockProb=0.12` + 仅正向 `proto#threat:0.18`）：`proto` 训练期触发 `2,447` 次（`shapeHits(proto#threat=1676)`、`payoffHits(proto=439)`），把 `arena2` 逐局可得性从母本 `2.3%`（最高 `15%@2:long`）拉到 **`20.5%`（跨过 `av≥20%` 线，最高 `45% @ 5:multi4`）**，`eval-5p` `proto` 使用 `1 → 275` 次（`0.0% → 3.2%`），且 `promote --dry` 全过（`exit 0`，5P `54.0%`，`G4/G5 0%/1%`，`90210/90211` `seatKill=0`）。
   - **边界如实记**：① 条件内/外用率同频（`condRate 3.1%` vs `outRate 3.5%`），与 `T/U` 一致仍是抬整体先验，尚未实现纯输入级条件化；② `PROTW64-ECO3-PPO` 原先在 2P 考卷 `guardgun 2.5%` 被修到 **`85.0%`**，但 `reflectmix 5% / reflecttank 45% / defreflectgun 0%` 仍未过线（均值 `85.38%`，2P 规则替身 `8.5%` vs 母本 `5.0%`）。

4. **实打实产出 1 枚“2P+5P 全门全过 + 活 64 宽 + `nHome=2`”的新 `JN-DR` 候选（`EXP2-JNDR64-RING`）**：
   - 将 `JN-DR.bak` 活扩容（`widen-pack --noise=0.05`，`40/40` 活行）后走默认 `DEFAULT_SHAPES`（`2:multi@3`）+ `--shapeKey=ring:0.14 --shapeModes=long --payoffW=0.42`（修正了昨晚 `U3` 的两处缺陷：`U-JNDR-w64` 死容量与 `$SH_5LONG` 压低 2P 配额）：
     - **`promote --dry` 全链通过（exit 0）**：多人 3 血 `59.1%`，五道地板全过，G4/G5（含带档）全部 `0%–0.7%`，反退化 `long 35.5% / multi 43.4% (ok)`；
     - **`90210/90211` 全表 14 格 `0.0%–2.0%`（`seatKill=0`）**；
     - **2P 考卷 `98.00%`（`20/20` 全过，最差 `mix 77.50%`）**，2P 规则替身 **`6.0%`**（与 `JN-DR` 原件完全相等）；
     - **逐局可得性 `nHome=2`**：新增 `ring 50% @ 5:multi4` 家（母本 `<20%`、0 家）并保留 `jinshield 50% @ 2:long` 家；`top4Share = 65.5%`。
     - **唯一需记账回吐**：`long` 240g 珠闭环 `0/14`（`JN-DR` 原件为 `7/31 = 22.6%`；`multi 240g` 为 `3/3 = 100%`）。

## 二、五组对照总表

| 臂 | 起点 | 核心变量（vs 昨晚失败臂） | 2P 考卷 | 2P 规则替身 | 90210/90211 | 5P `promote` / Stage 1 | 逐局可得性变化（`av` 20g/格） |
|---|---|---|---|---|---|---|---|
| `EXP1-P6-DEF2P` | `P6-PGCNCANNON` | 仅恢复默认 `2:multi@3` | 83.75% (17/20，挂 `tankline/heavyfire 0%`) | 78.8% | 未重跑 | — | `cannon` 54.1%（`80%@3:multi`），`mine` 4.1% |
| **`EXP2-JNDR64-RING`** | `JN-DR-w64LIVE`（活 64） | 活扩容 + 默认 `2:multi@3` + `ring:0.14(long)` | **98.00% (`20/20`)** | **6.0%**（平 `JN-DR`） | **0.0%–2.0% (`seatKill=0`)** | **pass (`exit 0`, 59.1%, G4/G5 0–0.7%)** | **`ring 50%@5:multi4` + `jinshield 50%@2:long`**（`nHome=2`） |
| `EXP3-PGCN64-CAN` | `PG-CN-w64LIVE`（活 64） | 活扩容 + 默认 `2:multi@3` + `payoffW=0.42` | 92.19% (19/20，仅 `guardgun 7.5%`) | **1.5%** | **⛔ 踩反弹墙 (`seatKill=4`, 28–47.5%)** | 取消（已踩人席） | `cannon` 4.3% → **53.2% (`85%@5:multi4`)** |
| `EXP4-PROTW64H2-ECO-PROTO` | `PROTW64-H2-SOFT` | `--ecoMix=1` + `proto#threat:0.15,proto#quiet:-0.10` + 默认 `2:multi@3` | **97.75% (`20/20`)** | **0.5%** | **0.0%–11.0% (`seatKill=0`)** | Stage 1 55.0% | **`proto` 被 `proto#quiet` 洗回 0 次（2.3%）** |
| **`EXP5-PROTW64ECO3-2PTHREAT`** | `PROTW64-ECO3-PPO` | `--ecoMix=1` + `--unlock=proto@0.12` + **仅正向** `proto#threat:0.18` + 默认 `2:multi@3` | 85.38% (17/20，`guardgun 2.5→85%`) | 8.5%（母本 5.0%） | **0.0%–4.0% (`seatKill=0`)** | **pass (`exit 0`, 54.0%, G4/G5 0–1%)** | **`proto` 2.3%→20.5% (`45%@5:multi4`)**；`holo` 80%@8:multi |

## 三、下一步可执行训练路线（按优先级）

1. **立即评估是否用 `EXP2-JNDR64-RING` 原地替换 `JN-DR`（`hard`，`hid2=24 → 64`）**：仅需确认是否接受 `long` 240g 珠闭环由 `7/31 (22.6%)` 降至 `0/14`，若接受即可走完整入池链（`measure-point --bake` → `pool-add` → `pool:2p` 验证）。
2. **用“`20/20` 2P 底座 + `--ecoMix=1` + 默认 `2:multi@3` + 正向 `shapeKey` + `--unlock`”攻克 `proto` 与 `cannon`（不留负惩罚 `proto#quiet`）**：
   - `proto` 线：从 `PROTW64-H2-SOFT`（`20/20` 2P）或 `EXP5` 出发，跑 `--ecoMix=1 --unlock=proto --unlockProb=0.12 --payoffW=0.42 --shapeKey=proto#threat:0.18`（加 `--poolOppFrac=0.35` 或把 `2:multi@4` 并配合对 2P 反制线保底），避免 `EXP4` 的 `-0.10` 静默惩罚。
   - `cannon` 线：从 `P6-PGCNCANNON`（`EXP1` 已证拉不回 2P）**停开**；改从 `PG-CN-w64LIVE`（`1.5%` 2P）加 **`--ecoMix=1` + `--payoffW=0.42`**（修复 `EXP3` 无生态轮换踩 `90210/90211` 反弹墙的缺陷），并直接先验 `90210/90211` 再跑 `promote`。
3. **继续避免的已证负路（`AGENTS §15`）**：不拿死 `--noise=0` 副本起点、不从已丢 2P 的包硬拉 2P、不用 `proto#quiet` 负惩罚、不用 `--arenaShapes` 覆写 `DEFAULT_SHAPES` 里的 `2:multi@3`。
