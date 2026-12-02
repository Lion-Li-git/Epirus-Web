# RESULTS · 2026-11-29 · 过载炮相位课程与激光两段课程

**结论：两条机制链都接线成立，但没有形成可部署 mastery；未入池、未改池。**

## 1. 过载炮相位课程

起点 CANNON-PG-A0，每段 1200 局，ridge 基线，biasW 0.05/0.08：

| 段 | biasKey | bias 命中 | 训练期 cannon/局 | Stage 1 | cannon3 mastery |
|---|---|---:|---:|---|---:|
| A | cannon1 | 1185 | 2.42 | 未入池 | 0 |
| B | cannon2 | 154 | 0.58 | 未入池 | 0 |
| C | cannon3 | 46 | 0.05 | win 57.58% / union 16 / cannon14 | **0** |

- 分段确实把控制权从“任意炮”推到 phase3；C 段阶段命中 46 次，但 skill-mastery 的 long cannon3 仍是 0。
- 结论：当前问题不只是 phase 进入，还是**第三相目标窗/EP 顶选择**在部署时没有成为策略；需要继续拆“第三相目标”而不是再扫权重。

## 2. 激光眼两段课程

起点 LASER-PG-A0，每段 1200 局：

| 段 | biasKey | 训练期命中 | 部署 |
|---|---|---:|---|
| A | charge#boom | 3.35/局 | 爆珠候选可被推起来 |
| B | laserEye | 0.00/局 | long laserEye mastery **0** |

- A 段证明 charge#boom 候选级偏置接线有效；B 段仍没有把 laserEye 的部署率抬起来。
- 结论：仅从爆珠再切 laserEye 不够；需要先让“有爆珠且目标在防御族”的状态成为可重复的课程窗。

## 3. 判定

- 两套方案都只作为机制探路，未达到 skill-mastery 的入池门槛；**池不变**。
- CANNON-PHASE-A/B/C、LASER-BOOM-A/B 留在 scratch/arms/。
- 下一步若继续：炮先做“phase3 + 目标 EP 顶”的联合教师；激光先做“爆珠窗口 + 防御族目标”的联合状态窗，不要继续单目标扫参。

## 4. 产物
本文件只记录研究结果；未改池、未改 bundle、未提交。
