# PREREG · 2026-11-29 · `SOFT-TAUNT-PROBE` 完整准入评估

> 立项时间：2026-11-29 06:30（UTC+8）。
> 基线：`main@86b49def`，规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 边界：只做候选验收；不自动入池、不删成员。

## 1. 前置事实

- `SOFT-TAUNT-PROBE.bak`（`85eb06cb92d19ac9`）已通过探针：`selftest3` 全绿，Stage 1 `49.50% / union19 / taunt20 / ring15`。
- 底座 `L1B-S1200` 的六 seed Arena B 为 `+17.9454pt`，极差 `39.9005pt`。

## 2. 固定验收

1. 六 seed Arena B：`arena-noise-floor.mjs --json --id=SOFT-TAUNT-PROBE --pack=scratch/arms/SOFT-TAUNT-PROBE.bak`，要求中位 `≥0pt`，并报告极差与逐 seed。
2. `promote-champion.mjs --dry --support=2`：要求 0 阻断。
3. `90210/90211` 两批人席：按 soft 带内参照重算，要求 `seatKill=0`。
4. 前三项全过才考虑池级同位/新增槽位阶梯；任一失败即淘汰，不扫参、不补 PG。

## 3. 产物

- 原始回执落 `docs/research/evidence-2026-11-28-overnight-qwen/soft-taunt-full-*`。
- 本臂不改池表、不改线上 bundle。
