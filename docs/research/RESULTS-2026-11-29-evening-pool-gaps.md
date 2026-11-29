# RESULTS-2026-11-29-evening-pool-gaps — 清零最后 1 枚 `obs5` 与 `tank / armor / proto` 双载体扩容（`v2.1.54`）

> 前置预注册：[`PREREG-2026-11-29-evening-pool-gaps.md`](PREREG-2026-11-29-evening-pool-gaps.md)

## 一、实测推进总览（全池 `35` 枚：`hard 17 / soft 18`，`35/35` 全员 `obs6`）

围绕用户点名的「换掉 `obs5` 包 + 增加坦克/藤甲/原型制御覆盖」，本波共跑 8 组 PG 试验（含续训纠偏），4 枚通过全部硬闸（`selftest3`、`exam-fb`、`promote --dry --support=2`、`90210/90211`、`6` 粒 `Arena B`、`check-canonical-seat`）并正式入池：

| 新成员（替出原成员） | 带位 / `wid` / 父本 | `fx-pool1129c` Stage 1 & 2 | `exam-fb`（相对基线） | `promote --dry --support=2` & 人席 | `Arena B`（6 seeds） |
|---|---|---|---|---|---|
| `TA-H1-S600`（替 `FS-G2`） | `hard` / `f633fffbd6642f26` / `TA-R9` | `win=47.50%, union=19/30, js=0.1807, tank=27(252), armor=102(3060), 废珠 0.0%`；Stage 2 `25技/消融7` | 相对 `TA-R9`：`multi 1.51 (+0.03 OK)`、`long 0.00 (+0.00 OK)`、`100% win` | **0 blocks**（`A=47.8%, G4 21%/5.3%, G5 10%/0%`）；`90210/90211` max `9.5% / 11.0%`（`seatKill=0`） | **`+52.8684pt`**（6/6 正，spread `60.2728pt`；入池地板 `B=55.6055pt`） |
| `PROTO-X1-S600`（替 `HL-G1`） | `hard` / `e64e72098df613e9` / `PH-PG3-S600` | `win=51.33%, union=17/30, js=0.0688, proto=15(90), holo=24, 废珠 60.7%`；Stage 2 `25技/消融7` | 相对 `PH-S2`：`multi 2.12 (-0.60)`、`long 1.21 (+0.60 OK)`、`100% win` | **0 blocks**（`A=52.3%, 墙=13.65/局, G4 1.7%/0%, G5 0%/0%, 反制者 mean=0.2%/0.0%`）；`90210/90211` max `10.5% / 6.0%`（`seatKill=0`） | **`+32.4797pt`**（6/6 正，spread `33.7022pt`；入池地板 `B=33.7713pt`） |
| `PH-PG3-S600`（替 `MSB11-R1S130778313`） | `soft` / `7c7babb2d78951b5` / `PH-S2` | `win=49.17%, union=17/30, js=0.0887, proto=5(46), holo=32, 废珠 43.3%`；Stage 2 `25技/消融6` | 相对 `PH-S2`：`multi 3.39 (+0.67 OK)`、`long 1.30 (+0.69 OK)`、`100% win` | **0 blocks**（`A=52.1%, 墙=15.5/局, 场A=36.1%`）；`90210/90211` max `2.0% / 1.5%`（`seatKill=0`） | **`+28.7513pt`**（6/6 正，spread `32.6424pt`；入池地板 `B=31.8954pt`） |
| `TA-S1`（替触红 `AR-TK2`） | `soft` / `5437ad3d4eb90b07` / `TA-R9` | `win=46.33%, union=18/30, js=0.1881, tank=23(230), armor=100(3003)`（`elecGained=1`）；Stage 2 `24技/消融7` | 相对 `TA-R9`：`multi 1.62 (+0.14 OK)`、`100% win` | **0 blocks**（`A=46.9%, G4 20%/8.7%, G5 12%/0%`）；`90210/90211` max `9.5% / 8.0%`（`seatKill=0`） | **`+45.6616pt`**（6/6 正，spread `52.1237pt`；入池地板 `B=43.4996pt`） |

### 关键机制与门控发现

1. **攻击型对手池解锁 `proto` 三倍扩容**：常规混合对手池上 `--shapeKey=proto`（`PH-PG3/PH-PG4`）仅停在 `proto=4–5` 格；改用攻击型名单（`--arenaPool=names:heavyfire,gunspam,guardgun,tankline,wall,aggro,combocounter,mix`）+ `--shapeKey=proto:0.40 --klTiltMul=8` 后，`PROTO-X1-S600` 将 `proto` 抬至 **`15 格 / 90 次`**，同时保留 `win=51.33%`、`G5=0%/0%` 与 `+32.48pt` Arena B。
2. **最后 1 枚 `obs5` 清零与 `check-canonical-seat` 联动纠偏**：替换掉 `MSB11-R1S130778313` 后全池达到 `35/35` `obs6`；替换 `soft` 成员使同带 `long 全程刷反弹` 中位数下移，触发 `AR-TK2`（`25.0%`）相对线 `seatKill=2`。据此退池隔离 `AR-TK2` 并保留 `nov21-armor-tzt2d`（`90210/90211 max 12.0%/16.0%, seatKill=0`），`check-canonical-seat.mjs`（`35 × 1` 对）与 `pool-add --audit`（`bad=[]`）全绿。
3. **目标技能现役覆盖（`fx-pool1129c`）**：
   - `tank`：`hard` `2` 枚（`TA-H1-S600:27(252)`、`TK-FS4:17(137)`），`soft` `3` 枚（`TA-R9:27(241)`、`TA-S1:23(230)`、`TK-PG:4(23)`）；
   - `armor`：`hard` `2` 枚（`TA-H1-S600:102(3060)`、`TK-FS4:98(1484)`），`soft` `3` 枚（`nov21-armor-tzt2d:120(5300)`、`TA-R9:101(3104)`、`TA-S1:100(3003)`）；
   - `proto`：`hard` `2` 枚（`PROTO-H2:5(49)`、`PROTO-X1-S600:15(90)`），`soft` `2` 枚（`PH-PG3-S600:5(46)`、`PH-S2:9(61)`）。

## 二、止损未入池分支

- **`TK-H1`**（`TK-FS4` 起点）：终点 `1200g` 因 `座位对称性 22pt` 阻断；`seg600` 虽 `promote` 0 阻断与 `seatKill=0`，但 Stage 1 `win=39.83%`（仅 `+0.33pt`）且 `Arena B` `-4.8538pt`（`2/6` 正），保留 `TK-FS4`。
- **`TN-S6` / `TN-S7`**（`TN-S5` 衍生 `soft taunt`）：`TN-S6` `multi 场B` 降至 `0.99/2.54`（`SOFT_REGRESS`）；`TN-S7` 虽将 `场B` 拉回 `2.76`，但 `90210` `全程只防御 26.5%` 触人席红线且 `Arena B -0.3791pt`，均止损淘汰。
- **`PH-PG4`**：`proto=4(38)`、废珠 `60.0%` 均劣于 `PH-PG3-S600`，弃用。

## 三、`v2.1.54` 四组难度阶梯（`fx-pool1129c`，`probe-diff-ladder.mjs --pool=1`）

| 难度阶梯 | 困难 · 冠军 | 普通（默认） | 简单 · 陪练 |
|---|---|---|---|
| `2p-legacy`（`2400g`） | `22.6%`（`-1.33 ±2.07pt, 1.3σ`） | `23.9%` | `24.9%`（`+1.00 ±2.28pt, 0.9σ`） |
| `2p-rule`（`600g`） | `36.2%`（`-4.17 ±5.11pt, 1.6σ`） | `40.3%` | `50.3%`（`+10.00 ±5.49pt, 3.6σ`） |
| `5p-multi`（`600g`） | `2.7%`（`-6.00 ±2.53pt, 4.6σ`） | `8.7%` | `12.2%`（`+3.50 ±3.40pt, 2.0σ`） |
| `5p-long`（`600g`） | `2.5%`（`-2.67 ±2.16pt, 2.4σ`） | `5.2%` | `9.5%`（`+4.33 ±2.83pt, 3.0σ`） |
