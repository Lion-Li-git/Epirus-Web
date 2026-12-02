# PREREG · 2026-11-29 · hard `transfer` 绿色备份探针

> 立项时间：2026-11-29 06:50（UTC+8）。
> 基线：`main@67e03b7d`，规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 边界：一枚轻量预研臂，只回答“能否给 hard 唯一 transfer 载体做低废绿色备份”；不强制入池。

## 1. 动机与方法论对账

- 当前 hard 唯一 `transfer` 载体是 `TF-DR`（`transfer=29`），电珠废珠 `94%`。
- 绿色 `PG-DR` 底座 `winRate=52.17%`、并集 17、`transfer=0`、废珠 `21.43%`；`TF-DR` 是现役绿色教师。
- 本臂只蒸 `transfer` 单键，验证能否在保住底座胜率、并集与低废经济的同时补出第二载体；不重跑 TF-DR 原始训练，不改规则或池。

## 2. 固定命令

```bash
node training/train.mjs --mode=supfit \
  --up=docs/artifacts/PG-DR.bak \
  --teacher=pack:docs/artifacts/PG-DR.bak \
  --teacher2=pack:docs/artifacts/TF-DR.bak --teacher2keys=transfer --teacher2frac=0.35 \
  --rareOnly=transfer --rareFrac=0.35 \
  --dagger=0 --objective=cand --rolloutMode=game \
  --groups=1200 --steps=120 --lr=0.00015 --seed=20261129 \
  --shapeBal=1 --arenaShapes=2:standard@2,3:multi,5:multi,5:long@2,8:long \
  --out=scratch/arms/HARD-TRANSFER-PROBE.bak
```

第一枚产物落盘立即验 `v:92 / S1o / 16561` 与 `selftest3`；血统错或结构红立即淘汰。

## 3. 探针判据

1. `selftest3` 六腿全绿；
2. Stage 1：`transfer ≥ 10`、`winRate ≥ 50%`、并集不少于底座 17、电珠废珠 `≤45%`；
3. 只报 Stage 1 与血统，不跑 promote、人席或入池；通过则留作白班完整评估候选，失败则记录负结果。

不扫教师份额、学习率、seed 或第二步 PG。
