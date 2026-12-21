# FINDING · 2026-12-21 22:15：RGMN 能替换池里哪个‘有缺陷’成员？

> 本轮只做 what-if/复测，不改池表。证据：`docs/research/evidence-2026-12-21-rgmn-replace-audit/`。当前 `pool-add --audit bad=[] / members27 hard14 soft13`。

## 1. 正式缺陷与较弱成员
- **正式例外**：`V3-COMBO5K-M`（soft）是唯一 `invited=1, seatKill=1` 的成员。
- **当前相对 2P 门（仅入池时判，不追溯）若重算会拦住**：`V3-DIV-H6-P2`（mean86.38%, worst13.75%，成片落后4格）与 `V3-DIV-LEW-P1`（86.69%, worst3.75%，落后3格）。这是既有状态，不是换 RGMN 才产生。
- **绝对 2P 单格不合格**：`V3-D1221-P4CH` 在 balanced 只有 **1.25%**（均值92.59%，worst1.25%），但相对门只 behind1格（线3）所以 PASS；`V3-COMBO5K-M` beadburst10%、`V3-DIV-LEW-P1` guardgun6.25/defreflectgun3.75% 等亦绝对低格，但相对门按现行规则通过。
- **非缺陷但目标贡献为零**：`V3-D1221-CS-DG` 的 Stage1 有效目标票0、raw目标0（它实际提供 hard mirror、dualGun 近线），2P 99.19%/85.00%为全池最强；不是弱件。

## 2. 用 RGMN 替换的账单（当前 fx-pool1221d，2P 80局/格，两批人席200局/格）
RGMN 自身：promote exit0、2P PASS（98.75%/77.50%）、seatKill hard/soft=0。

| 被替者 | 替代后的 raw §155 覆盖（coverage-whatif） | 人席连带 / 2P | 有效票（probe）质量 | 判 |
|---|---|---|---|---|
| **V3-COMBO5K-M**（soft，invited=1,seatKill1） | **倒退**：armor11→10⛔，tank14→13⛔；mine4→5↑；closure Δ0 | RGMN候0，但 **V3-Q1221-W2 seatKill 0→1** | tank14→13, taunt6→5 | ❌ 不可顶；旧缺陷会转给W2 |
| **V3-DIV-H6-P2**（hard，相对2P 4格落后） | **倒退**：tank14→13⛔；closure珠13→12 Δ−1 | candidate0，无新seat伤 | tank14→13 | ❌ 覆盖/闭环掉 |
| **V3-DIV-LEW-P1**（soft，相对2P 3格落后） | raw `倒退键数=0`（mine4→5↑），但 closure **珠13→12、天火6→5 各−1** | candidate0，无新seat伤 | eff目标票本来0；RGMN也不增目标票 | ❌ raw过但丢两条闭环（且它是soft purify载体） |
| **V3-D1221-P4CH**（soft，absolute balanced1.25%） | raw **无倒退**：mine4→5↑达标；taunt6→5、transfer9→8、miniT6→5 仍≥目标5；closure珠13→13/火6→6 Δ0 | candidate0；无新seat伤；RGMN 2P无≤50%格 | **有效票退步**：miniT2→1、transfer6→5、taunt6→5；RGMN只带来sword/snipe/ring | ⚠️ 唯一过raw账的弱件但不纯赚，drop 3张有效票+一个真外岛 |
| **V3-D1221-CS-DG**（hard，非缺陷） | raw 无倒退，mine4→5↑，closure Δ0 | candidate0，无新seat伤 | 有效目标票本来0（换RGMN也不增目标） | ⚠️ 只在不重视 hard mirror/dualGun 时是“零成本”；它2P最强，不建议为换而换 |

## 3. 结论
**严格说：没有一个‘有缺陷且 RGMN 能无代价替换’的成员。**
- 若只按 METHODOLOGY §155 的 raw coverage 尺（coverage-whatif说`倒退键数=0`）+ 2P，唯一可换的是 **V3-D1221-P4CH → RGMN**；它修掉 balanced1.25%的绝对弱格，RGMN 2P强一大截。但 `gap-lib.probe` 的严格有效票会少 miniT/transfer/taunt 各1张（miniT 仅2→1，最痛），并丢掉一个真外岛/独特血统，因此**不建议直接换**。
- 若目标是清掉唯一 `invited=1/seatKill=1` 的 V3-COMBO5K-M：RGMN 不行——覆盖会掉 armor/tank 且把 W2 变成 seatKill=1；需要另找能接住 armor/tank 的 soft 件，不是 RGMN。
- V3-DIV-H6-P2、V3-DIV-LEW-P1 在现行相对2P重算下弱，但 RGMN 替换分别丢 tank或珠/天火闭环；不换。

## 4. 证据文件
`evidence-2026-12-21-rgmn-replace-audit/`：`pool-health-now.json`（27枚逐格2P）、`pool2p-now.log`、`rgmn2p.json`、`swap-*.txt`（coverage-whatif原文）、`replace-seat-sim.txt`、`pool-audit.json`。
