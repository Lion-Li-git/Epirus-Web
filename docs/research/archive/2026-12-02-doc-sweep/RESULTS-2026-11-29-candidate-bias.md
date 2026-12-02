# RESULTS · 2026-11-29 · 候选级确定性偏置（cannon 课程）

**结论：机制接线成功，但两个臂都没有把 `cannon3` mastery 从 0 拉起来；未入池、未改池。**

## 回执

| 臂 | 起点 | 局数 | bias | selftest3 | Stage 1 win | union | cannon 使用 | 训练期 cannon3 命中 | long mastery cannon3 |
|---|---|---:|---|---|---:|---:|---:|---:|---:|
| `CANNON-BIAS-A1` | `CANNON-PG-A0` | 1200 | `cannon3` p=.35 w=.08 | 绿 | 55.67% | 18 | 162 | 77（`biasHits=41`） | 0 |
| `CANNON-BIAS-A2` | `CANNON-PG-A0` | 1200 | `cannon` p=.45 w=.06 | 绿 | 48.83% | 19 | 785 | shape 命中、第三相未成 | 0 |

## 判读

- 确定性偏置确实改变了行为：A2 把 cannon 使用从 A0 的量级抬到 **785 次**，但 `skill-mastery` 的 `cannon3` 仍是 0。
- A1 的 `biasHits=41` 说明“可用时强制”只覆盖了少量窗口；A2 虽强制任意炮，仍没有形成“第 3 下打 EP 顶”的部署段。
- 因此问题不只是采样密度，**还缺相位课程/第三相目标窗**；继续扫同一组权重没有意义。
- 产物留在 `scratch/arms/CANNON-BIAS-A1.bak`、`CANNON-BIAS-A2.bak`；未改池、未改 bundle、未提交。

## 代码
`training/proto2/pg-train.mjs` 新增 `--biasKey=cannon|cannon3|charge#boom|charge#elec|laserEye`、`--biasW`、`--biasProb`；默认关，旧路径不变。被强制选中的决策不进入 REINFORCE，只做目标候选 `logπ` 上升。
