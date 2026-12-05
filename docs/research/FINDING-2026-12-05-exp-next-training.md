# FINDING · 2026-12-05 午后：下一阶段怎么训（EXP1–EXP5 五组对照实测与后续路线）

> 时刻：2026-12-05 14:23 ‖ 仓库基线：`be31ad49` / `53ff7162` ‖ **池未动（仍 36 枚 `hard 16 / soft 20`），5 枚产物 + 2 枚活扩容底座留在 `scratch/arms/`**。
> 本轮只做研究试训与全链复核，所有数据均在固定 seed (`1205`)、6000 局 × 8 workers 下当场实测。

## 一、核心经验与教训（后续训练必读）

1. **已塌 2P 的底座不能靠恢复 `2:multi@3` 配额挽救（印证 `METHODOLOGY §148.1`）**：
   - `EXP1` 从 `P6-PGCNCANNON`（2P 规则替身输率 `79.5%`）恢复默认 `DEFAULT_SHAPES`（含 `2:multi@3`，2P 占 `38.5%`）重训 6000 局，2P 规则替身仅微降至 **`78.8%`**，2P 考卷 `83.75%` 仍挂 `tankline 0% / heavyfire 0% / defreflectgun 30%`。
   - **规矩**：2P 一旦被洗塌，**不要在已塌产物上叠配额补救**，必须退回 2P 过线母本重训。

2. **`--ecoMix=1` 是避开反弹墙（`90210/90211` 与 `G5`）和制造稀缺对抗前提的关键**：
   - `EXP3` 从极强 2P 底座 `PG-CN`（2P 规则替身 `0.0%`）活扩容到 `hid2=64`（`40/40` 活行）+ 默认 `2:multi@3` + `payoffW=0.42`（**未开 `--ecoMix=1`**）：虽把 2P 规则替身压在 **`1.5%`**、2P 考卷 **`92.19% (19/20)`**、且把 `cannon` 可得性从 `4.3% (0 家)` 推到 **`53.2% (85% @ 5:multi4)`**，但 `90210/90211` 在反弹墙全部踩死（`multi 28.0%/32.5%`、`long 47.5%/40.5%`，`seatKill=4`）。
   - 而开 **`--ecoMix=1`**（轮转 `turtleWall / heavyFire / econBurst / meleeTempo / curseChaos` 五套对手生态）的 `EXP4` 与 `EXP5` 在 `90210/90211` 全表 14 格全部 `0%–11.0%` / `0%–4.0%`（`seatKill=0`），`promote --dry` `G4/G5` 压到 **`0%–1%`**。

3. **推 `proto` 绝不能挂 `proto#quiet:-0.10` 负惩罚，应只用正向 `proto#threat` + `--ecoMix=1` + `--unlock=proto`**：
   - `EXP4`（`PROTW64-H2-SOFT` + `--ecoMix=1` + `proto#threat:0.15,proto#quiet:-0.10`）：训练期 `proto#quiet` 命中 `536` 次、`proto#threat` 仅 `84` 次，负奖净值直接把原 `PROTW64-H2-SOFT` 的 `proto` 先验洗到 `eval-5p` `topcards` 里 **0 次**（同时把 5P 拉到 `55.0%`、2P 拉到 `97.75% (20/20)` / `0.5%`）。
   - `EXP5`（`PROTW64-ECO3-PPO` + `--ecoMix=1` + `--unlock=proto --unlockProb=0.12` + **仅正向** `proto#threat:0.18`）：`proto` 训练期触发 `2,447` 次（`shapeHits(proto#threat=1676)`、`payoffHits(proto=439)`），把 `arena2` 逐局可得性从母本 `2.3%`（最高 `15%@2:long`）拉到 **`20.5%`（跨过 `av≥20%` 线，最高 `45% @ 5:multi4`）**，`eval-5p` `proto` 使用 `1 → 275` 次（`0.0% → 3.2%`），且 `promote --dry` 全过（`exit 0`，5P `54.0%`，`G4/G5 0%/1%`，`90210/90211` `seatKill=0`）。
   - **边界如实记**：① 条件内/外用率同频（`condRate 3.1%` vs `outRate 3.5%`），与 `T/U` 一致仍是抬整体先验，尚未实现纯输入级条件化；② `PROTW64-ECO3-PPO` 原先在 2P 考卷 `guardgun 2.5%` 被修到 **`85.0%`**，但 `reflectmix 5% / reflecttank 45% / defreflectgun 0%` 仍未过线（均值 `85.38%`，2P 规则替身 `8.5%` vs 母本 `5.0%`）。

4. **实打实产出 1 枚“2P+5P 全门全过 + 活 64 宽 + `nHome=2`”的新 `JN-DR` 候选（`EXP2-JNDR64-RING`）**：
   - 将 `JN-DR.bak` 活扩容（`widen-pack --noise=0.05`，`40/40` 活行）后走默认 `DEFAULT_SHAPES`（`2:multi@3`）+ `--shapeKey=ring:0.14 --shapeModes=long --payoffW=0.42`（修正了昨晚 `U3` 的两处缺陷：`U-JNDR-w64` 死容量与 `$SH_5LONG` 压低 2P 配额）：
     - **`promote --dry` 全链通过（exit 0）**：多人 3 血 `59.1%`，五道地板全过，G4/G5（含带档）全部 `0%–0.7%`，反退化 `long 35.5% / multi 43.4% (ok)`；
     - **`90210/90211` 全表 14 格 `0.0%–2.0%`（`seatKill=0`）**；
     - **2P 考卷 `98.00%`（`20/20` 全过，最差 `mix 77.50%`）**，2P 规则替身 **`6.0%`**（与 `JN-DR` 原件完全相等）；
     - **逐局可得性 `nHome=2`**：新增 `ring 50% @ 5:multi4` 家（母本 `<20%`、0 家）并保留 `jinshield 50% @ 2:long` 家；`top4Share = 65.5%`。
     - **唯一需记账回吐**：`long` 240g 珠闭环 `0/14`（`JN-DR` 原件为 `7/31 = 22.6%`；`multi 240g` 为 `3/3 = 100%`）。

5. **旧入池前置顺序已证必要（不要先改池再测 2P 阶梯）**：
   - 今午初筛 `P6-PGCNCANNON` 时，直到走 `pool:2p` 重测才抓到其 2P 规则替身输率 `79.5%`（被替 `PG-CN` 为 `0.0%`）把 `pool:2p` `困难 → 普通` 从 `+3.94±1.07pt (3.67σ)` 压塌至 `+0.85±1.16pt (0.73σ)`。
   - **新入池顺序铁律**：候选必须先过「活 64 宽 → 2P 考卷 + 2P 规则替身不弱于被替槽位 → 240g 珠闭环 → `90210/90211` 人席 → `promote --dry` → `game-availability`」，最后才跑 `measure-point --bake` → `pool-add` → `build-pool-bundle --split` → `pool:2p/multi/long` 阶梯验证。

> ⚑ **口径更正（12-05 22:4x · 夜班）**：本条把 **20 局/格的 `nHome=2` 当卖点**，与本文之外的两份在册账打架——
> `docs/MEASUREMENTS.md` §7 第 4 条明写「EXP2 的 `nHome=2` 到 60g 变 0」，而 §155.1 又说覆盖唯一政策尺是 **`stage1 coverage>0` 的包数**。
> 夜班按 60 局/格重量（`tools/p2-exam-matrix` 无关；尺 = `training/proto2/game-availability.mjs --games=60`，
> 读数落 `docs/research/evidence-2026-12-05-evening-audit/exp2-vs-jndr-60g.tsv`）实测：
> **`EXP2-JNDR64-RING` 的 `nHome=0`**——`ring` 最佳格只有 `10:multi` **48%**（20g 那个「`5:multi4` 50%」落回 1σ≈6.5pt 之内），
> `jinshield` 也只剩 47%；全局 `ring` av **18% → 26%（+8pt）** 是真的，`unionArena` 16→18。
> ⇒ **验收语言请改成政策尺**：`Stage1 ring 33→57 格`（`scratch/EXP2-JNDR64-RING-s1.json`，夜班核对过 57.08%/ring:57 逐字一致）+ `av +8pt`，
> **不要写「新增 ring 家」**；家口径（≥50%）在 60g 下不成立，220g 才够当"稳定家"。
> ⇒ 顺带一处落盘位置：`EXP2` 的 Stage-1 报告在 `scratch/EXP2-JNDR64-RING-s1.json`，与 §五 说的 `scratch/skill-report/` 不同目录（其余 `EXP12/17/18/19/20/21/22` 都在后者）⇒ 建议归位，免得下一班找不到。

## 二、五组对照总表

| 臂 | 起点 | 核心变量（vs 昨晚失败臂） | 2P 考卷 | 2P 规则替身 | 90210/90211 | 5P `promote` / Stage 1 | 逐局可得性变化（`av` 20g/格） |
|---|---|---|---|---|---|---|---|
| `EXP1-P6-DEF2P` | `P6-PGCNCANNON` | 仅恢复默认 `2:multi@3` | 83.75% (17/20) | 78.8% | 未重跑 | — | `cannon` 54.1%（`80%@3:multi`），`mine` 4.1% |
| **`EXP2-JNDR64-RING`** | `JN-DR-w64LIVE`（活 64） | 活扩容 + 默认 `2:multi@3` + `ring:0.14(long)` | **98.00% (`20/20`)** | **6.0%**（平 `JN-DR`） | **0.0%–2.0% (`seatKill=0`)** | **pass (`exit 0`, 59.1%, G4/G5 0–0.7%)** | **`ring 50%@5:multi4` + `jinshield 50%@2:long`**（`nHome=2`） |
| `EXP3-PGCN64-CAN` | `PG-CN-w64LIVE`（活 64） | 活扩容 + 默认 `2:multi@3` + `payoffW=0.42` | 92.19% (19/20) | **1.5%** | **⛔ 踩反弹墙 (`seatKill=4`, 28–47.5%)** | 取消（已踩人席） | `cannon` 4.3% → **53.2% (`85%@5:multi4`)** |
| `EXP4-PROTW64H2-ECO-PROTO` | `PROTW64-H2-SOFT` | `--ecoMix=1` + `proto#threat:0.15,proto#quiet:-0.10` | **97.75% (`20/20`)** | **0.5%** | **0.0%–11.0% (`seatKill=0`)** | Stage 1 55.0% | **`proto` 被 `proto#quiet` 洗回 0 次（2.3%）** |
| **`EXP5-PROTW64ECO3-2PTHREAT`** | `PROTW64-ECO3-PPO` | `--ecoMix=1` + `--unlock=proto@0.12` + **仅正向** `proto#threat:0.18` | 85.38% (17/20) | 8.5%（母本 5.0%） | **0.0%–4.0% (`seatKill=0`)** | **pass (`exit 0`, 54.0%, G4/G5 0–1%)** | **`proto` 2.3%→20.5% (`45%@5:multi4`)**；`holo` 80%@8:multi |

## 三、现存产物清单（均在 `scratch/arms/`，可复验）

| 文件 | `wid` | 参数量 / 宽度 | 当前用途 |
|---|---|---|---|
| `scratch/arms/JN-DR-w64LIVE.bak` | `c14075410105df06` | `19681p / hid2=64`（`40/40` 活行） | `JN-DR` 活 64 宽标准底座 |
| `scratch/arms/PG-CN-w64LIVE.bak` | `dac74589080c1aac` | `19681p / hid2=64`（`40/40` 活行） | `PG-CN` 活 64 宽标准底座 |
| `scratch/arms/EXP1-P6-DEF2P.bak` | `9cd6a9ba000d0f22` | `19681p / hid2=64` | 负例证物：已塌 2P 恢复不了 |
| `scratch/arms/EXP2-JNDR64-RING.bak` | `f03a21278fda77a7` | `19681p / hid2=64` | **待入池候选**：原地换 `JN-DR`（`hard`） |
| `scratch/arms/EXP3-PGCN64-CAN.bak` | `45d12e6015e4d9a9` | `19681p / hid2=64` | 负例证物：无 `--ecoMix=1` 踩反弹墙 |
| `scratch/arms/EXP4-PROTW64H2-ECO-PROTO.bak` | `f12627b19ce6d6d1` | `19681p / hid2=64` | 负例证物：`proto#quiet:-0.10` 洗掉 `proto`（本身可作超强 `hard` 候选备查） |
| `scratch/arms/EXP5-PROTW64ECO3-2PTHREAT.bak` | `b4e68c2e822cdf36` | `19681p / hid2=64` | `proto` 正向配方证物（`av 20.5%`，2P `reflectmix/defreflectgun` 待修） |

## 四、后续可执行训练与验收建议（按优先级）

### 路线 1：确认并决定 `EXP2-JNDR64-RING` 原地替换 `JN-DR`（`hard`，`hid2=24 → 64`）
- **唯一待裁点**：`long 240g` 珠闭环由 `JN-DR` 原件的 `7/31 (22.6%)` 降至 `0/14`（`multi 240g` 仍 `3/3`）；其余全指标（2P `20/20` / 规则替身 `6.0%`、`90210/90211 seatKill=0`、`promote pass`、`+ring 50%@5:multi4` 家）均过线或更优。若接受即可走入池链并重测 `pool:2p` 验证阶梯不塌。

### 路线 2：从 `PG-CN-w64LIVE` 叠加 `--ecoMix=1` 攻克「带 2P + 过人席」的 `cannon` 载体
```bash
node training/proto2/ppo-train.mjs \
  --up=scratch/arms/PG-CN-w64LIVE.bak \
  --ecoMix=1 --payoffW=0.42 --games=6000 --workers=8 --seed=1205 \
  --out=scratch/arms/EXP6-PGCN64-ECO-CAN.bak
```
- **预期与通过判据**：用 `--ecoMix=1` 堵住 `EXP3` 的 `seatKill=4` 反弹墙缺口；要求 `90210/90211` `seatKill=0`、2P 规则替身 `≤5%`、`cannon` 保留 `home`（`≥50%`）且 `promote --dry` 通过，才替换 `PG-CN`（`hid2=24 → 64`）。

### 路线 3：从 `PROTW64-H2-SOFT`（`20/20` 2P 底座）按 `EXP5` 正向配方冲 `proto`
```bash
node training/proto2/ppo-train.mjs \
  --up=docs/artifacts/PROTW64-H2-SOFT.bak \
  --ecoMix=1 --payoffW=0.42 --unlock=proto --unlockProb=0.12 \
  --shapeKey=proto#threat:0.18 --games=6000 --workers=8 --seed=1205 \
  --out=scratch/arms/EXP7-PROTH2-THREAT.bak
```
- **预期与通过判据**：复现 `EXP5` 的 `proto` 逐局可得性提升（`av ≥20%`、避免 `EXP4` 的 `proto#quiet:-0.10` 洗牌），同时保留母本 `PROTW64-H2-SOFT` 的 2P `20/20`；注意完训后先核 `eval-5p` / `Stage 1` 胜率是否超 `soft` 上限（若越带则走 `hard` 替补评估，不强塞进 `soft`）。

### 路线 4：标准化入池前筛查顺序（杜绝“入池才发现退化”）
1. `node training/proto2/widen-pack.mjs --audit=<包>`（确认真活 `hid2=64`）
2. `node tools/promote-champion2p.mjs --pack=<包> --dry` & `node tools/probe-diff-ladder.mjs --tiers=lv:hard --n=2 --mode=multi --pool=0 --pack=<包> --surrogate=rule --games=400 --seed=77000`（确认不劣化被替槽位的 2P 实力）
3. `node tools/probe-human-seat.mjs --packs=<包> --seed=90210` & `90211`（确认 `seatKill=0`）
4. `node tools/promote-champion.mjs <包> --dry` & `node training/proto2/game-availability.mjs --packs=<母本>,<包> --games=20 --quiet=1`（确认五道地板 / G4 / G5 / 目标稀缺技能有家且无严重回吐）
5. 全部通过后才执行完整入池链：`measure-point --bake` → `pool-add` → `build-pool-bundle --split` → `pool:2p/multi/long` 阶梯实测 → `gate-all --auto`
