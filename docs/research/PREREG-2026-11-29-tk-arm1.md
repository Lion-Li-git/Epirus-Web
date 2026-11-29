# PREREG · 2026-11-29 · `TK-ARM1 → TK-ARM2`：`TK-PG` 绿底座单键补 `armor` 降废替 `AR-TK2`

> 立项时间：2026-11-29 12:04（UTC+8）。
> 基线：`v2.1.51`（`60f013d3`），规则指纹 `c61298e6`。
> 动机与方法论差异（`AGENTS.md §15`）：
> - `AR-TK2`（`soft`）电珠废珠 **`97.3%`**、`90210/90211 long` 人席 `11.9%/11.7%` 接近红线；但昨晚 `armor+tank` 双键蒸馏在 `L1B-S1200` / `PG-DR` 上带着大量 `charge/firestorm` 上下文导致废珠高达 `78.4%–93.4%`；
> - `TK-PG.bak`（现役 `soft`）已自带 `selftest3` 全绿、`tank=27 (13 格)`、`win 48.6%`、`Arena B +21.45pt`、`seatKill=0`；以它为底座 **只从 `TK-FS4` 蒸单键 `armor@0.45`**（不重注 `tank`，避开双键竞争），再按需接短程 `ridge PG` 控废。

## 1. 两阶段固定配方

- **Stage 1（`TK-ARM1`，`supfit-gd`）**：
  - `--up=docs/artifacts/TK-PG.bak --teacher=pack:docs/artifacts/TK-PG.bak`
  - `--teacher2=pack:docs/artifacts/TK-FS4.bak --teacher2frac=0.45 --teacher2keys=armor`
  - `--rareOnly=armor,tank,ring --rareFrac=0.30 --rolloutMode=game --objective=cand --dagger=1 --snapEvery=1 --keySplit=1 --shapeBal=1 --classPow=0.5 --classCap=6 --groups=1800 --steps=180 --lr=0.0002 --seed=20261164 --arenaShapes=2:standard@2,3:multi,5:multi,5:long@2,8:long --out=scratch/arms/TK-ARM1.bak`
- **Stage C（`TK-ARM2`，若出现 `armor >= 25, tank >= 10` 绿快照）**：`1800` 局 `ridge PG` 控废保角色。

## 2. 硬门

- `selftest3` 全绿、`winRate ≥ 46%`、`armor ≥ 25`、`tank ≥ 10`、废珠 `≤ 55%`（较 `AR-TK2 97.3%` 腰斩级改善）、`promote 0` 阻断、`seatKill=0`。
