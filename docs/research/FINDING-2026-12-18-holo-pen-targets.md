# FINDING — 2026-12-18 温和 holoPen 提效臂：PFSP-C2 失败、P12a2 候选 `HOLO-P12-s7` 通过初步验收

> 基线 v2.3.25；只落 `scratch/arms/`，未改池/权重/规则/产品。计划已按用户裁定修订（删 obs7、标注 mine/TAR9 旧负结果）。

## 一、PFSP-C2-CHAIN-P4（全池最大 `holo` 出血点）

配方：T8-HOLO3 同型 3000g / lr 8e-5 / seed 7 / anchorKlW 0.09 / anchorBuf 175 / pfspTeamFrac 0.42 / holoPen 0.32（后降至 0.30 并加 breakdef 池）。

| 臂 | 2P 80g | Stage-1 | JSD（最近邻） | Stage-1 holo | 判定 |
|---|---|---|---|---|---|
| `HOLO-C2-s7` | 94.28% / 最差 **17.5%**（`breakdef 17.5%`） | 20/30，均胜 49.9% | 0.0224（PFSP-C2-CHAIN-P4） | **31 手 / +72.5pt / lethalSaved 10**（母本 294 手 / −109.5 / 3） | 2P 未过 |
| `HOLO-C2B-s7` | 94.50% / 最差 **21.25%**（`breakdef 21.25%`） | 19/30，均胜 54.5% | 0.0209（PFSP-C2-CHAIN-P4） | **78 手 / +99.5pt / lethalSaved 15** | 2P 未过 |

两臂都把母本 holo 盲送压到极低且救即死上升；代价是 2P `breakdef` 一格（母本 80g 为 91.78% / 最差 51.25%）掉到 17–21%。不进入候选链。

## 二、`P12a2-TANK-2P` → `HOLO-P12-s7`（候选）

起点 `docs/artifacts/P12a2-TANK-2P.bak`；同型配方 `holoPen=0.30` + `breakdef` 池，3000g seed 7。

- **2P 80g：98.19% / 最差 83.75%（过门）**；母本同尺 91.78% / 51.25%
- **`promote --dry` exit 0**：G4[long] 6.3%、G4[multi] 39.7%、G5 0%/0%；珠闭环 50%、广度 multi 3.84 / long 4.82 未阻断
- **Stage-1：19/30、均胜 59.0%**（母本 20/30、53.58%）
- **Stage-1 `holo`：44 手 / −29.0pt / lethalSaved 0**（母本 246 手 / −82.5 / 0）
- **真池 `probe-shield-value --support=0`（60g × 4 格）**：holo 27 手 / net −12.5pt / lethalSaved 0；5P multi 2、8P multi 6、5P long 7、8P long 12
- **人席 `90210/90211`（200g）**：全格 ≤3%，**seatKill=0**（multi 全 0% 属无判别力）
- **JSD**：对母本 0.0078；次近 `V2-DG-MIR4-PPO` 0.0533、`A6W64-MINE-PPO` 0.0545（原位升级，不是新风格）
- **覆盖 what-if（顶替 P12a2）**：0 倒退（armor15/tank14/cannon9/firestorm6/laserEye6/mine5/miniT7/proto11/taunt10/transfer7）；珠闭环 11→12、天火 4→4
- **Arena B**：rShort 0.7239 / rLong 0.8837 / rAll 0.7980（母本表 0.5738 / 0.7928 / 0.6844）

## 结论

`HOLO-P12-s7` 已通过当前候选拔（2P、promote --dry、人席、真池 holo、覆盖、Arena B）；`holo` 仍是负净值（Stage-1 −29 / 真池 −12.5），只是比母本大幅收敛，且与母本几乎同形（JSD 0.0078），属于**同位置提效换代**，不是多样性新血。

**已入池（v2.3.26 / epirus271）**：用户确认后执行完整链——artifact 入 `docs/artifacts`、`measure-point --ver=2.0 --fam=25 --parent=P12a2-TANK-2P --bake`、`pool-add --run-promote` 通过并 `--retire=P12a2-TANK-2P`、bundle/manifest/pool-packs 与 README/CHANGELOG/LIVE-LINES/缓存戳、阶梯/名次 claims、`gate-all --auto` rc0、`rebuild-map` 105 PASS/0 FAIL；母本 skill-report raw 在 `cleanup-2026-12-18-retire/`。