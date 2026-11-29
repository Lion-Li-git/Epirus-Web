# RESULTS · 2026-11-29 · cannonChain / laserChain 课程

**结论：链式候选课程把训练期目标命中做出来了，但部署 mastery 仍不过线；未入池、未改池。**

## 1. cannonChain

起点 CANNON-PG-A0，每次 1800–2400 局，biasW 0.08–0.10，biasProb 0.80–0.90：

| 臂 | 训练期 cannon3/局 | Stage 1 | long cannon 三连 (can/canEp) |
|---|---:|---|---:|
| CANNON-CHAIN-A（1800g） | 0.34 | union18 | 0/0 in n=3, 1/1 in n=5 |
| CANNON-CHAIN-B（2400g） | 0.28 | union19 | 0/0 in n=3, 1/1 in n=5 |
| CANNON-CHAIN-C（1800g，起手 EP>=3） | 0.22 | union17 | 0/0 in n=3, 1/1 in n=5 |

- 修正起手条件后，n=5 能稳定出现 **1 段** 第三相打 EP 顶；但 skill-mastery 的线是 0.1/局，40 局要 ≥4 段，当前只有 1 段。
- 训练期 cannon3 命中存在，但部署段数仍不足；继续同一组参数的步数/权重没有意义。

## 2. laserChain

起点 LASER-BOOM-A，1800 局：

| 训练期 laserEye/局 | Stage 1 | long laserEye mastery |
|---:|---|---:|
| 3.57 | union17 | **0** |

- 训练期目标命中很高，但部署仍为 0；说明强制命中没有转成策略行为，下一步必须改状态窗/教师，而不是继续加 bias。

## 3. 判定

- 两套 chain 课程都没有达到入池门槛；**池保持 v2.1.52 不变**。
- 产物留在 scratch/arms/：CANNON-CHAIN-A/B/C、LASER-CHAIN-A。
- 当前机制代码默认关闭，不影响产品路径。
- 下一步建议：把 chain 的目标状态作为独立课程状态（从 phase3/defense target 状态开始），而不是从零局长链；这与现有单目标 bias 是不同机制。

## 4. 产物
本文件只记录研究；未改池、未改 bundle、未推送。