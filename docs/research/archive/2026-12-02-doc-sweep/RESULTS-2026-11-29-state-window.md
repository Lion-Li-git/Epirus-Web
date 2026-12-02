# RESULTS · 2026-11-29 · 状态窗课程（cannon3）

**结论：状态窗能把部署 cannon3 段数从 1 提到 2（40 局），但仍低于 0.1/局；未入池、未改池。**

## 机制

- js/train/evo.js 的 oneGameN 新增可选 opts.seedState(st)；默认不传，旧路径逐字不变。
- training/proto2/arena2.mjs 的 playOne 新增可选 seedState(state, seat) 透传。
- training/proto2/pg-train.mjs 新增 --seedWindow=cannon3|laser：cannon3 把学习席置为 cannonCount=2、对手 EP=3；laser 置爆珠并给对手 lastSkill=guard。

## cannon3 状态窗

起点 CANNON-CHAIN-A，1200/1800 局，biasKey=cannon3，biasProb=0.7–0.8：

| 臂 | 局数 | 训练期 cannon3/局 | Stage 1 | long 三连 n=3 | long 三连 n=5 |
|---|---:|---:|---|---:|---:|
| CANNON-WINDOW-A | 1200 | 1.06 | union18 | 0/0 | 2/2 |
| CANNON-WINDOW-B | 1800 | 1.06 | 未测 | 0/0 | 1/1 |

- 状态窗 A 让 n=5 的 cannonEpMax 到 2 段/40 局（0.05/局），比 chain 的 1 段有进展；但 n=3 仍是 0，整体低于 0.1/局。
- B 没有继续增加；说明仅换初始状态还不能稳定形成第三相目标窗。

## 判定

- 未达到 skill-mastery 的 cannon 线（0.1/局，且各格都要），不进入 Stage1/场B/入池链。
- 池保持 v2.1.52 的 35 枚不变。
- 下一步要同时做状态窗和目标 EP 顶的联合奖励/教师，不能只靠 seedState。

## 产物
本文件只记录研究；未改池、未改 bundle、未推送。

## laser 状态窗

起点 LASER-CHAIN-A，1200 局，seedWindow=laser、biasKey=laserEye：训练期 laserEye 仍为 0.00/局，未形成部署命中；不进入 Stage 1。

说明：把“有爆珠 + 对手是防御族”作为初始状态仍不够，爆炸窗口之外的目标/时机没有被策略学到。