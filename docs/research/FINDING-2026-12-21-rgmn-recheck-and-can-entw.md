# FINDING · 2026-12-21 21:16 晚：RGMN 当前口径复测与 CAN2 广度单变量臂（不进池）

> 对应用户“那就这么做吧”：按现行 §155 政策先做 RGMN 零训练复测；不顺带重启 rod/purify/dualGun/mirror。

## 1. RGMN（V3-D1221-RGMN）当前 fixture 复测：门全过但**没有新有效覆盖**

- 环境：`fx-pool1221d`，`rulesFingerprint=b49c0ee9`，池27枚。
- Stage1（`--candidate=docs/artifacts/V3-D1221-RGMN.bak`）：`union=14/30, self=13`。`railgun` 现读数 coverage=2格、uses=37、effectRate=**45.9%**，有效票门槛 `effectRate>=50 && uses>=20` → **不过线**。旧 fixture `fx-pool1221c` 上它是 `effectRate=50.0%` 恰好压线；换 d 后掉到45.9%。所以不能再用旧“补railgun有效票”的理由推它入池。`ring` 有效（断28.8%/长17.39/链132），`mine` triggerRate=4.6%（<25线）无效。
- Stage2 完成（22技、消融10）；完整 `promote --dry` exit0（G breadth multi4.10/long4.65，E无威胁摆架24%，反弹墙17.95/局）；2P 80局/格 PASS（mean98.75%，worst77.50%，成片落后0）；两批人席 seed90210/90211 ×200局/格重跑并用 `seatKillIndexBand` 复算：hard/soft 均 **kills=0**。
- 结论：所有门槛过，但无新增目标键有效票；且池27→28会使 `round(N/5)` 5→6，增加达标压力。**本轮不把 RGMN 写进池表，不跑 measure-point/pool-add**，只留作候选。

## 2. CAN2 广度修复：entW .005→.007 的严格同 seed 结果

| 变体 | seed | entW | Stage1 union / 有效票键 | promote | 2P mean / worst / gate |
|---|---:|---:|---|---|---|
| CAN2 原件当前复测 | 20261504 | .005 | 23 / 同9键 | rc6：G multi2.96<3（breadthProfile3.64） | 98.09% / 65.63% / PASS |
| **CAN4（严格单变量）** | **20261504** | **.007** | 22 / **仍同9键** | **PASS**：G multi5.51、long3.83 | 98.13% / 70.00% / PASS |
| CAN3（额外 seed 探索） | 20261507 | .007 | 25 / 仍同9键 | PASS：G multi5.00、long3.43 | 96.00% / 57.50% / PASS |

- CAN2 原 `wave9-screen` 测的是旧 fixture c；上表 CAN2 基线是**当前 fixture d 重测**，不能和旧文件混列。
- 有效9键基线：drain, proto, cannon, bigT, ring, taunt, snipe, tank, sword。CAN4同9键；关键值：cannon scaledEff79.2%(u128)↓于基线80.9%(u269)，bigT64.8%(u116)↑于54.7%(u98)，proto38.3%(u4623)↓于53.7%(u5854)，ring断24.4%/长2.89，tank81.6%，sword50.0%，holo=-10.9%仍负。
- **结论**：同 seed 下 entW=.007 确实把 G 广度从阻断拉到通过（2.96→3.83/5.51），2P mean +0.04pt、worst +4.37pt 未退化；但 Stage1 union 23→22（少1键）、有效票键集合完全不变，没有新覆盖增量。按当前“覆盖优先、池规模27”口径，**不建议入池**；留作候选/广度修复配方。CAN3 seed 不同，只作为“不同 seed 也可能过 promote”的旁证，不能当作单变量归因。

## 3. mine 诊断（未改代码）

- 现行 `minePayoffOf`（tools/damage-attribution.mjs）只在真实雷伤且 `alive>=4` 时给 `payoffW`；`applyMinePenalty` 只对 `alive>=4` 的过期/覆盖罚，2P/3P不奖不罚（防三重负）。
- RGMN 当前 Stage1：mine use=217、触发 direct=10、indirect=0、expired=183、stillArmed=14、triggerRate=4.6%、overwriteRate=4.6%；closure uses=96, paid=10, wasted=86, rate=10.4%。perShape 小样本：5:long 1/28 paid、8:long1/15、8:multi0/15、2:long1/8、3:multi3/7。主要问题是埋下后没被踩（expired183），不是需要再刷使用次数。**本轮不改人数地板/奖励代码**，下一步如继续 mine 应设计按落点/引爆窗口或2P/3P口径的对照实验并先立新尺。

## 4. 复现命令与文件
- RGMN证据：`docs/research/evidence-2026-12-21-rgmn-recheck/`（README、Stage1/2日志、报告JSON、promote、2P、两批seat）。
- CAN3/CAN4证据：`docs/research/evidence-2026-12-21-can3-recheck/`（含 `can2-baseline-d/` 同 fixture 对照）、`docs/research/evidence-2026-12-21-can4-recheck/`。
- 训练权重在盘：`docs/artifacts/V3-CAN3.bak`(seed20261507, entW.007)、`docs/artifacts/V3-CAN4.bak`(seed20261504, entW.007)。未写入池表、未改 js 产品、未重启已裁定不追键。
- 未推送。