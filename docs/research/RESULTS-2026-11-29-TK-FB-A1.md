# RESULTS · 2026-11-29 · TK-FB-A1 场B优先坦克试验

**结论：坦克覆盖从 28 拉到 36 格，但 multi 场B只从 0.07 到 0.08，long 仍为 0；未入池、未改池。**

## 起点与命令

- 起点：`scratch/arms/TK-PG2-A8.bak`（tank28/armor5/废40.8%，multi 场B 0.07、long 0.00）
- 训练：1800 局，`pg-train`，ridge 基线，seed 20261215
- 对手池：`farmer,guardgun,guardspam,protowall,tankline,wall,pack:TK-FS4`
- 桌形：`2:multi,2:long,5:multi,5:long`
- 塑形：`tank#shield:0.10,tank#bad:-0.05`；`dmgW=0.04`、`lamExp=0.30`、`penDeadElec=0.25`、`klW=0.05`、`klCand=0.02`、`klTilt=tank,sword,snipe,ring`

完整命令：

```bash
node training/proto2/pg-train.mjs --up=scratch/arms/TK-PG2-A8.bak --games=1800 --batch=48 --lr=0.0002 --baseline=ridge --seed=20261215 --arenaPool=names:farmer,guardgun,guardspam,protowall,tankline,wall,pack:TK-FS4 --arenaShapes=2:multi,2:long,5:multi,5:long --shapeKey=tank#shield:0.10,tank#bad:-0.05 --dmgW=0.04 --lamExp=0.30 --penDeadElec=0.25 --klW=0.05 --klCand=0.02 --klTilt=tank,sword,snipe,ring --klTiltMul=2 --out=scratch/arms/TK-FB-A1.bak
```

## 读数

| 指标 | A8 起点 | TK-FB-A1 |
|---|---:|---:|
| multi 场B 清场 | 0.07/局 | 0.08/局 |
| long 场B 清场 | 0.00/局 | 0.00/局 |
| Stage1 win | — | 54.67% |
| Stage1 union | — | 20/30 |
| tank 格 | 28 | **36** |
| armor 格 | 5 | 8 |
| 废珠 | 40.8% | 59.8% |
| 训练伤害/局 | — | 4.75 |
| selftest3 | 绿 | 绿 |

`exam-fb` 相对 A8：multi `Δ+0.01`、long `Δ0.00`；均未达到“场B优先”的目标。

## 判读

- 场上坦克覆盖确实上去了，但 **场B只多了 0.01/局**；说明“混合池里放一个 farmer”不足以教会清场。
- 废珠从 40.8% 升到 59.8%，经济变差；这条臂不能进 Stage1 之后。
- 下一步若继续这条线，必须改成 **farmer 占多数的场B课程**，并把清场/真实击杀作为主奖励，而不是把 farmer 当 1/7 的普通对手。

## 产物
- `scratch/arms/TK-FB-A1.bak` / `.meta.json`
- `scratch/logs/TK-FB-A1.log`
- `scratch/carrier-eval/TK-FB-A1/TK-FB-A1.json`


## 追加：TK-FB-A2（farmer 占多数的场B课程）

起点同为 `TK-PG2-A8`，1200 局，farmer×4 + guardgun + pack:TK-FS4，`dmgW=0.15`、`tank#shield:0.08`、`tank#bad:-0.03`，每 300 局存 seg。

| 指标 | A8 起点 | TK-FB-A2 |
|---|---:|---:|
| multi 场B | 0.07 | **0.00（SOFT_REGRESS −0.07）** |
| long 场B | 0.00 | 0.00 |
| Stage1 win | — | 54.50% |
| Stage1 union | — | 19/30 |
| tank 格 | 28 | 26 |
| armor 格 | 5 | 8 |
| 废珠 | 40.8% | 50.0% |
| 训练伤害/局 | — | 5.27 |

- `tank#shield` 训练命中只有 0.02/局，低于 A1 的 0.45；farmer 占比提高并没有把“清场”变成可学习信号。
- A2 的场B直接归零（−0.07），比 A1 的 +0.01 更差；不进入 Stage1 后续门。
- 结论：**farmer 多数 + `dmgW` 也不是场B的解**；下一臂必须同时改奖励/状态窗，不能继续在这条池上扫权重。

## 当前结论

- 场B优先的 tank 线本轮两臂均未过线；池保持 v2.1.56 不变。
- 不再继续 A1/A2 同族参数；若继续，需要新增“清场/击杀”主奖励或专门 farmer 状态窗课程。


## 追加：TK-FB-A3（纯 farmer 5P）

起点 `TK-PG2-A8`，1200 局，`arenaPool=names:farmer`、`5:multi,5:long`，`dmgW=0.05`、`shapeKey=tank:0.05`，每 300 局存 seg。

| 指标 | A8 起点 | TK-FB-A3 |
|---|---:|---:|
| multi 场B | 0.07 | **0.04（SOFT_REGRESS −0.03）** |
| long 场B | 0.00 | 0.00 |
| 训练净分 | — | 0.997 |
| 训练伤害/局 | — | 9.59 |
| 训练 tank 命中 | — | 0.00 |
| Stage1 | — | 未跑（场B先红） |

- 纯 farmer 训练把训练净分打到 0.997、伤害 9.59/局，但 `exam-fb` 场B反而从 0.07 降到 0.04。
- 这说明“训练里赢 farmer”与“考试里清场 farmer”不是同一个信号：训练净分可以靠对手互相消耗/最后收掉，场B要求主动清场。
- 这条也不进入后续门。

## 三次尝试总结

| 臂 | 场B multi | 相对 A8 |
|---|---:|---:|
| TK-FB-A1 | 0.08 | +0.01 |
| TK-FB-A2 | 0.00 | −0.07 |
| TK-FB-A3 | 0.04 | −0.03 |

**结论：farmer 池、dmgW、tank 塑形三种组合都没有把场B做上去；tank 线先停。**
继续训练前必须先补一个真正的“清场/击杀”奖励或专门的场B状态窗，否则只会重复这三种失败。