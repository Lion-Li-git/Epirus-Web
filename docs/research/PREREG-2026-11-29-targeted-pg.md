# PREREG · 2026-11-29 · `LASER-PG-A0/A1 / CANNON-PG-A0`：定点塑形 + 强 KL

> 立项时间：2026-11-29 15:38（UTC+8）。
> 基线：`v2.1.52`（`405f26cd`），规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 方法论对账：连续 `supfit` 臂证明整网蒸馏会洗崩经济/广度；本批不再蒸整网，只用 PG 对精确候选付钱，并以强 KL 锁住 `PG-CN` 起点。

## 1. 共同配方

- 起点：`docs/artifacts/PG-CN.bak`。
- 共同参数：`games=1200`、`batch=48`、`lr=0.0002`、`baseline=ridge`、`lamExp=0.05`、`beadSpendW=0.10`、`dmgW=0.02`、`klModes=standard,multi,long`、`klW=0.50`、`klCand=0.50`、`klTilt=ring,railgun,cannon,bigT`、`klTiltMul=2`、`segEvery=600`。
- 对手池：`ringspam,beadburst,deepsaver,tankline,wall,heavyfire,guardgun,gunspam`；桌形：`2:standard@2,3:multi,5:multi,5:long@2,8:multi,8:long`。
- 激光眼镜像：
  - `LASER-PG-A0`：`shapeKey=charge#boom:0.10,laserEye:0.20`，`shapeModes=multi,long`，seed `20261173`。
  - `LASER-PG-A1`：`shapeKey=charge#elec:0.10,laserEye:0.20`，同 seed，镜像对照。
- 过载炮：`CANNON-PG-A0`：`shapeKey=cannon3:0.25`，`shapeModes=multi,long`，seed `20261174`。
- 输出：`scratch/arms/LASER-PG-A0.bak`、`LASER-PG-A1.bak`、`CANNON-PG-A0.bak`。

## 2. 验收与止损

1. 首件与终点 `selftest3` 六腿全绿；日志对应 `shapeHits` 必须 >0。
2. Stage 1：目标键 `≥3` 格、正兑现、`winRate ≥45%`、废珠 `≤60%`。
3. 激光眼：`boomGained ≥20`、`boomSpent >0`，mastery `≥0.2 次/局且≥1/2 打防席`；A1 不应获得同等爆珠链。
4. 过载炮：mastery 第 3 下打 EP 顶 `≥0.1 次/局（各格）`。
5. 场B long `≥0.3/局`；对 `PG-CN` 的差值只作软检查。
6. `shapeHits=0`、结构红或全部快照不达标：淘汰，不扫权重/步数。
