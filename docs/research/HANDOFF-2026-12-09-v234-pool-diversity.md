# HANDOFF · 2026-12-09 v2.3.4（技能表指纹重刷 + 方案一近重复与多样化替换）

> 基线：`v2.3.4`（规则指纹 `4306d1be`，`epirus250`，现役池 `26` 枚 `hard 13 / soft 13`）。旋钮口径见 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)；判据口径见 [`DECISIONS.md`](DECISIONS.md) D-51~D-54 与 [`docs/METHODOLOGY.md`](../METHODOLOGY.md) §155。

## 一、技能表指纹全过期根因

- 昨晚 `v2.3.2`（`40cdd21d`）修改 `js/core/resolve.js`（多发激光眼破盾+光伤去偏置）后 `rulesFingerprint` 变为 `4306d1be`，当时只刷了在线 bundle 与 Arena 地板，未重扫 `champion-map/data/skill-report/*.json`（仍停在 `91d52371`）。
- 今天 `v2.3.3` 入池 `T1b-AB1-CF` 生成新指纹 JSON 并重烘 `champion-map/skill-report.html` 后，页面对比当前 `rulesFingerprint()` 把其余 `25/26` 枚标为「指纹过期」。
- 现已在 `fx-pool1209a` 夹具下重扫全部 `26/26` 枚的 Stage 1 + Stage 2（`fp=4306d1be`），并重烘 `champion-map/skill-report.html`（`missing=0`）。

## 二、本轮筛选 / 淘汰 / 入池账（严格走 D-38 六环 + D-51~D-54）

| 臂 / 候选 | 起点血统 | 2P | `promote --dry` | 5P (`eval-5p`) | 人席 `90210/90211` | Arena B | 处置与依据 |
|---|---|---|---|---|---|---|---|
| `B2-PFSPA1-CHARGE` | `PFSP-A1-LES2` | 99.00% / 82.5% | PASS | — | — | — | ❌ 对母本 `JSD 0.0033` 纯复刻 |
| `T2e-ARMCLEAN-PPO` | `T2d ← V2-ARM-CLEAN` | 96.75% / 72.5% | ✗ `G4[multi] 坦克线 61.7%` | — | — | — | → 偏 `multi` 微调得 `S2` |
| `H1` / `H1b-CANMINE-LONG` | `PFSP-C1-CANMINE` | 98.75% / 95.63% | `H1` PASS | 35.0% | ✗ `long` 反弹 `45–61%` | +24.7pt | ❌ 无装甲/坦克底座，`long` 反弹被拖垮 |
| `H2-TAR9-HRD` | `TAR9W64-FIX` | 训尾 `pfsp2pLow 0%` | — | — | — | — | ❌ 继承 2P 0% 缺陷，早停未评测 |
| `H3-P18A-HRD` | `P18AW64-MINI-PPO` | 98.94% / 78.75% | PASS | 46.0% vs 50.7% | PASS (`≤6.5%`) | +48.97pt | 留库备选（`5P` 略弱且对母本 `JSD 0.0145`） |
| `H4-MINEARM-HRD` | `V2-MINE-ARM-PPO` | ✗ `defreflectgun 20%` | — | — | — | — | ❌ 2P 挂科，改用 `--snapEvery` 得 `H5` |
| **`H6-ARMFS-HRD`** | **`V2-ARMFS-CLEAN`** | **98.87% / 82.5%** | **PASS**（`G4 0.3%/0%`） | **64.3%**（vs 67.9%） | **PASS**（`≤15%`） | **+39.35pt** | ✅ **入池 `hard` 顶 `DG-PG2-ECO-A6`** |
| **`S2-T2E-MULTI`** | **`T2e ← V2-ARM-CLEAN`** | **95.25% / 55.0%** | **PASS**（`G4 4%/26.7%`） | **44.6%**（vs 46.9%） | **PASS**（`≤11.5%`） | **+8.03pt** | ✅ **入池 `soft` 顶 `COMBO2P-TRANS-PPO`** |
| **`H5-MINEARM-SNAP`** | **`V2-MINE-ARM-PPO`** | **96.62% / 62.5%** | **PASS**（`G4 10%/3%`） | **65.3%**（vs 62.1%） | **PASS**（`≤11%`） | **+13.61pt** | ✅ **入池 `hard` 升级顶 `V2-MINE-ARM-PPO`** |

## 三、后续接力点（下班可继续收窄的池位）

1. **现役行为距现状（`fx-pool1209a`，325 对）**：`<0.02` 仅剩 **1 对**（`PFSP-A1-LES2 ↔ V2-FS-CLEAN` `0.0191`，且 `V2-FS-CLEAN` `selftest3` 腿 C 原红）；`<0.05` 从 `12 → 9` 对。
2. **两条零余量线仍需后续备厚**：`laserEye = 5/5`（因 `PFSP-C2-CHAIN-P4` 在 `fx-pool1209a` 未触发 `1` 格）、`mine = 5/5`。
3. **无目标键席位**：`V2-DG-MIR4-PPO`（`hard`）仍为现役唯一 `0` §155 目标键成员（仅持 `mirror/dualGun/ring`，均已有第二载体）；后续做出兼带 `laserEye/mine` 与高胜率的 `hard` 异源包时，可直接顶掉 `V2-FS-CLEAN` 或 `V2-DG-MIR4-PPO`。
