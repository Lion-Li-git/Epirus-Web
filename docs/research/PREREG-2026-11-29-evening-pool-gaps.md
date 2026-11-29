# PREREG · 2026-11-29 晚间波：补齐 `hard tank+armor`、`proto` 扩容与清零最后 1 枚 `obs5`

**代码基线**：`v2.1.53` 现态（池 `35 枚：hard 17 / soft 18`，规则指纹 `c61298e6`，夹具 `fx-pool1129a`）。
**方法论核对（`AGENTS.md §15`）**：不重跑 `PG-DR / PG-CN` 单键强蒸馏补 `tank/armor/proto`（此前 `HARD/SOFT` 探针、`TK-ARM1/2`、`TANK-W1/ARMOR-W1`、`PROTO-W1/W2` 均已证破坏废珠或场B）；全部改为**从已有绿色 `obs6` 载体直跑全模式 KL 岭 PG**：

## 计划臂清单（按两批 2+2 并行推进）

1. **`TA-H1`（`hard` 第二 `tank + armor` 载体，候选替零独享弱包 `FS-G2`）**
   - 起点：`docs/artifacts/TA-R9.bak`（`GREEN, win=47.67%, armor=101(3130), tank=30(254), jinshield=27(233), waste=0%`）。
   - 配方：`1200g`, `lr=0.0002`, `baseline=ridge`, `--klModes=standard,multi,long --klW=0.40 --klCand=0.35 --klTilt=armor,tank,jinshield,bagua --klTiltMul=3 --lamExp=0.35 --penDeadElec=0.30 --beadSpendW=0.10 --dmgW=0.05 --defTax=0.02 --segEvery=600 --seed=20261301`。
   - 硬门：`selftest3=GREEN`、`win≥47.5%`、`armor≥85`、`tank≥20`、`waste≤40%`、`promote 0` 阻断、`90210/90211 seatKill=0`、`Arena B ≥ +20pt`。
2. **`TK-H1`（原地升级 `hard` 孤岛 `TK-FS4`：`win=39.50%` 提胜率保技能）**
   - 起点：`docs/artifacts/TK-FS4.bak`（`GREEN, win=39.50%, union=15, waste=16.7%, armor=100(1531), tank=19(150), firestorm=35(268), curse=64(1581), railgun=12(223)`）。
   - 配方：`1200g`, `lr=0.00025`, `baseline=ridge`, `--klModes=standard,multi,long --klW=0.40 --klCand=0.30 --klTilt=armor,tank,firestorm,curse,railgun --klTiltMul=3 --lamExp=0.45 --penDeadElec=0.35 --beadSpendW=0.15 --dmgW=0.05 --segEvery=600 --seed=20261302`。
   - 硬门：`selftest3=GREEN`、`win≥46%`、`waste≤40%`、`armor≥80`、`tank≥15`、`firestorm≥25`、`curse≥40`、`promote 0` 阻断、`90210/90211 seatKill=0`、`Arena B > TK-FS4`。
3. **`PH-PG3`（强化 `proto` 覆盖格数与降废，替 `PH-S2` 或进 `hard`）**
   - 起点：`docs/artifacts/PH-S2.bak`（`GREEN, win=49.17%, proto=8(58), holo=26(269), ring=21(206), waste=51.7%`）。
   - 配方：`1200g`, `lr=0.00025`, `baseline=ridge`, `--shapeKey=proto:0.25 --shapeModes=multi,long --klModes=standard,multi,long --klW=0.35 --klCand=0.25 --klTilt=proto,holo,ring,drain --klTiltMul=3 --lamExp=0.65 --penDeadElec=0.40 --beadSpendW=0.15 --dmgW=0.04 --segEvery=600 --seed=20261303`。
   - 硬门：`selftest3=GREEN`、`win≥47.5%`、`waste≤42%`、`proto≥12`、`promote 0` 阻断、`90210/90211 seatKill=0`。
4. **`TN-S6`（`obs6` `soft taunt` 载体，用于清零全池最后 1 枚 `obs5` `MSB11-R1S130778313`）**
   - 起点：`docs/artifacts/TN-S5.bak`（`GREEN, win=42.92%, waste=28.6%, taunt=36(331), holo=31(771), jinshield=21(228), curse=33(202), ring=18(495)`）。
   - 配方：`1200g`, `lr=0.0002`, `baseline=ridge`, `--klModes=standard,multi,long --klW=0.45 --klCand=0.35 --klTilt=taunt,holo,jinshield,curse,ring --klTiltMul=3 --lamExp=0.50 --penDeadElec=0.30 --beadSpendW=0.15 --dmgW=0.05 --segEvery=600 --seed=20261304`。
   - 硬门：`selftest3=GREEN`、`win≥45.5%`、`waste≤38%`、`taunt≥20`、`promote 0` 阻断、`90210/90211 seatKill=0` -> 连同 `PH-PG3`（或 `PH-S2`）保证 `soft proto` 不掉线后替换 `MSB11-R1S130778313`。
