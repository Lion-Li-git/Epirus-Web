# PREREG · 2026-11-29 · `DG-RD-WARM2 → DG-PG`：`dualGun / mirror` 机制破冰原型

> 立项时间：2026-11-29 11:44（UTC+8，经实测标定修订底座与偏置）。
> 基线：`v2.1.51`（`60f013d3`），规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 根因诊断发现：
> 1. `PH-S2` / `L1B-S1200` / `PG-CN` 在高费多人局中 `EP >= 3` 可负担窗仅 `0.0%–0.14%`（全把钱花在 1–2 Ep 牌上），而 `RD-PG`（`hard` 避雷针载体）有 `2.5%`（`26/1031`）可负担窗；
> 2. 经完整 `P.candidatesFor` 双目标（`target2`）前向核实，`RD-PG` 对 `dualGun/mirror` 的真实 logit 均值缺口达 **`-54 / -48`**（连带 `target2` 特征惩罚 `~-40`），导致直接 PG 采样概率 `0`；
> 3. 给 `RD-PG` 的 `modeBias[multi/multi4/long]` 确定性加上 `dualGun +45.0 / mirror +40.0`（`DG-RD-WARM2.bak`）后，40 局探针立刻真实打出 **`dualGun=1, mirror=1`**（且 `selftest3` 六腿全绿 `0.00e+0`），正式打破全池长期 0 覆盖壁垒！

## 1. 两阶段固定配方

- **Step 1（`DG-RD-WARM2`，已完成）**：
  - 起点：`docs/artifacts/RD-PG.bak`；
  - 修改：`modeBias` 中 `multi / multi4 / long` 三行的 `dualGun +45.0`、`mirror +40.0`，`standard / 2:long` 保持不变；`selftest3` 全绿。
- **Step 2（`DG-PG`，`pg-train`）**：
  - `--up=scratch/arms/DG-RD-WARM2.bak --games=2400 --batch=48 --lr=0.0003 --baseline=ridge --lamExp=0.50 --penDeadElec=0.30 --beadSpendW=0.10 --dmgW=0.04 --defTax=0.02 --klModes=standard --klW=0.45 --klCand=0.45 --klTilt=rod,ring,drain --klTiltMul=2.5 --shapeKey=dualGun:0.25,mirror:0.25 --shapeModes=multi,long --arenaPool=names:ringspam,beadburst,deepsaver,tankline,wall,heavyfire,guardgun,gunspam --arenaShapes=2:standard@2,3:multi,5:multi@2,5:long@2,8:multi,8:long --segEvery=600 --seed=20261162 --out=scratch/arms/DG-PG.bak`
  - 各段（`seg600/1200/1800/2400`）验 `selftest3` 与 Stage 1。

## 2. 验收台阶

- **研究原型突破门（最低要求）**：`selftest3` 全绿 + Stage 1（`fx-pool1126d`）`dualGun ≥ 3` 格 **且/或** `mirror ≥ 3` 格并有正事件兑现、`winRate ≥ 42%`、废珠 `≤ 55%`。
- **现役入池硬门（仅在突破门过线且考虑入池时触发）**：`winRate ≥ 45%`、`promote --dry --support=2` 0 阻断、`90210/90211 seatKill=0`、四组阶梯保序。

## 3. 止损

- `DG-WARM` 或 `DG-PG.seg600` `selftest3` 红：立即淘汰；
- `DG-PG` 全四段（`600/1200/1800/2400`）若仍全 `0` 覆盖或胜率坍塌 `<38%` 废珠 `>70%`：记录诊断与实验结果收口，不扫超参硬凑。
