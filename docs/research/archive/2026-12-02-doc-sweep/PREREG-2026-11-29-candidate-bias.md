# PREREG · 2026-11-29 · 候选级确定性偏置（cannon 课程）

## 问题
`CANNON-PG-A0` 的 Stage 1 与场B都能过，但 `cannon3` 第 3 下打 EP 顶的 mastery 仍为 0；已有 `--shapeKey=cannon3` 只在被采样时生效，而训练轨迹里该候选的采样密度太低。连续扫描同一组权重已被证明无效。

## 机制假设
在**训练采集**阶段，当目标候选可用时以一定概率确定性地选中它，并只对被强制选中的决策做一次目标候选 `logπ` 上升（不把这条 off-policy 决策当作 REINFORCE 样本）。这应当先提高目标候选的样本密度，再让普通 PG 接管。

## 臂
1. `CANNON-BIAS-A1`：起点 `CANNON-PG-A0`；`--biasKey=cannon3 --biasProb=0.35 --biasW=0.08`；1200 局，lr 2e-4，ridge 基线，`--shapeKey=cannon3:0.1`，`--klW=0.01 --klCand=0.01 --klTilt=cannon`，seed 20261201。
2. `CANNON-BIAS-A2`：同起点；`--biasKey=cannon --biasProb=0.45 --biasW=0.06`（先强制任意炮，增加第三相到达率）；1200 局，其余同上，seed 20261202。

## 验收（研究臂，不入池）
- `selftest3` 必须绿；否则不读行为。
- 记录 Stage 1 win/union/cannon 使用、`skill-mastery` 的 `cannon` 与 `cannon3`、场B。
- 只有出现可重复的 `cannon3 mastery > 0` 且 Stage 1/场B不退化，才讨论进入预注册准入链；否则只记为负结果，不改池。
