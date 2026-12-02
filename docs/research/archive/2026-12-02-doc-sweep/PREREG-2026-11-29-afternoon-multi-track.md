# PREREG · 2026-11-29 下午并行收口与状态窗复验

**代码基线**：`fd0627b4`（池 `v2.1.52`，35 枚 `hard 17 / soft 18`，规则指纹 `c61298e6`）。
**方法论核对（`AGENTS.md §15`）**：不重跑“冷基地整网蒸馏强灌稀有卡”（`METHODOLOGY` 及今日 `HARD/SOFT` 探针、`PROTO-W2/TANK-W1/ARMOR-W1` 已证破坏场B与废珠）；改为：
1. **已有绿色 `obs6` 低阶载体直跑全模式 KL `ridge PG`**（承今日 `DG-PG2`/`TA-R9` 成功经验）；
2. **修复 `pg-train.mjs` `--seedWindow=laser|cannon3` 真实缺陷后低成本复验组合技语义**（此前 `laser` 误设 `me.ep=0` 致 `biasHits=0`、`cannon3` 全员均等 `ep=3` 无 `oppMaxEp` 区分度）。

## 计划臂清单

1. **`PUR-H1`（`hard purify` 补空）**
   - 起点：`docs/artifacts/PUR-DR.bak`（`GREEN, purify=6(41), 95% 闭环, win=48.08%, arB=+26.7pt, waste=53.3%`）。
   - 配方：`1800g`, `lr=0.0003`, `baseline=ridge`, `--klModes=standard,multi,long --klW=0.35 --klCand=0.25 --klTilt=purify,drain,ring --klTiltMul=3 --lamExp=0.80 --penDeadElec=0.45 --beadSpendW=0.15 --segEvery=600 --seed=20261221`。
   - 成功门槛：`selftest3=GREEN`、`win≥49%`、`waste≤40%`、`purify≥5`、`exam-fb --base=PUR-DR` 无退化、`promote 0` 阻断、`90210/90211 seatKill=0` -> 替换 `PUR-2P` 进 `hard`。
2. **`DG-H1`（`hard dualGun + mirror` 补空）**
   - 起点：`docs/artifacts/DG-PG2.bak`（`GREEN, dualGun=17, mirror=4, win=50.33%, waste=56.3%, arB=+6.8pt`）。
   - 配方：`1800g`, `lr=0.0003`, `baseline=ridge`, `--klModes=standard,multi,long --klW=0.35 --klCand=0.25 --klTilt=dualGun,mirror,rod,ring --klTiltMul=3 --lamExp=0.70 --penDeadElec=0.40 --beadSpendW=0.15 --shapeKey=dualGun:0.20,mirror:0.20 --shapeModes=multi,long --segEvery=600 --seed=20261222`。
   - 成功门槛：`selftest3=GREEN`、`waste≤42%`、`win≥49%`、`dualGun≥12`、`mirror≥3`、`arB≥+12pt`、`exam-fb --base=DG-PG2` 无退化、`promote 0` 阻断、`90210/90211 seatKill=0` -> 替换 `hard` 零独享高废 `nov22-ring3-gd6a18`。
3. **`LASER-WINDOW-B` 与 `CANNON-WINDOW-C`（修 `seedWindow` bug 后各 1 臂机制复验）**
   - 修复：`laser` 改 `me.ep=1; me.boom=1` + 非对称防御目标；`cannon3` 改非对称对手 EP（`4 / 2 / 0..1`）+ 加 `3:long@2,5:long@2` 形状。
   - 若部署 mastery 过线（`≥0.1/局`）且 `exam-fb` 不退化再进全评；否则结论明确止损，不再堆同路线参数。
4. **`PROTO-H2` 与 `MINE-H1`（清零全池最后 2 枚 `hard` 红座）**
   - **`PROTO-H2`**：`docs/artifacts/PH-S2.bak`（`GREEN, proto=8, win=48.83%, arB=+29.0pt`）直跑全模式 KL `ridge PG`（`--klTilt=proto,holo,ring,drain @3`）-> 目标 `proto≥12, waste≤40%, win≥49%`，替红座 `T65-RINGBEAD`。
   - **`MINE-H1`**：`docs/artifacts/RG-MN.bak`（`GREEN, mine=41, win=43.17%, waste=85.4%`）直跑全模式 KL `ridge PG`（`--klTilt=mine,ring,snipe @3 --lamExp=0.90 --penDeadElec=0.50`）-> 目标 `waste≤45%, win≥48%, mine≥15`，替红座 `MN-PG`。
