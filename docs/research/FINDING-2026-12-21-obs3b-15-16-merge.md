# FINDING · 2026-12-21 18:44：只合并同架构的 obs3b fam15+16；obs5 两族保留

> 前一次把 fam15+16+17（跨 obs3b/obs5）合并被用户纠正并已撤销（`a2a26d2b`）。最新口径：只合并同为 obs3b 的 fam15+16；obs5 的课程链/GD6 两族绝不跨架构混。

## 证据
- 读可读 `.bak/.js` 的 `window.EPIRUS_CHAMPION_3P_META`：fam15(14枚)与fam16(4枚)的 `recipe.env.EPIRUS_ARCH2` 均为 `S1ob:input=obs3b,gen=3,keySplit=1`；fam16的4/4 为 long/games24/pop8 + `COURSE_EVERY=1, MIX8=4, MIX2_EVERY=4, MIXHP_EVERY=2, KILL_FIELD=1, KILL_REWARD=2, WIDTH_W=0.5`；fam15 12/14同课程参数（另2枚CTRL2为同线未开课程基线）；fam16父链 `WSEL9-200`→`G5C-100`来自fam15。合并后 **fam15=18枚**，标签 `2.0 GA 强化与行为课程线（obs3b · 11-07→09）`。
- obs5 **fam17（23枚 课程链）原样保留**：它的 `EPIRUS_ARCH2` 是 `S1ob:input=obs5,...`，且额外 `TRIPLET=1, SEL_COUNTER=1`（15枚archived缺权重，仅8枚可读）。obs5 **fam18（4枚 GD6 蒸馏）** 也保留，`GD6a-TILT` 为 `tool:supfit-gd, groups800, lr0.02, teacher:ration, shapeBal/rareOnly`，不并入任何 obs3b 族。

## 执行与编号
- `docs/research/evidence-2026-12-21-families/merge-15-16-plan.tsv`：18行，原 fam15/16→fam15；fam17/18 未动。
- `merge-15-16-compact-plan.tsv`（356行）：合并后去掉空位，按原序整体压紧 **原17→16、18→17、19→18、20→19、21→20、22→21、23→22、24→23、25→24、26→25、27→26**；0–15不动（原obs5课程族号变16，不是被合并）。
- 最终 registry fam **0–26 连续无空位**（27个号），活跃2.0家族 **15→14**。
- 最终 obs3b/obs5：fam13=50(obs3b)、fam14=9(obs3b KD)、fam15=18(obs3b GA/课程合并)、**fam16=23(obs5课程)**、**fam17=4(obs5 GD6)**；obs6 fam18–26。

## 验证
- 完整 `node champion-map/rebuild-map.mjs`：**105 PASS / 0 FAIL**（30.8s）。
- registry/page lineage/unified 逐 id fam+fam_label 0 mismatch；registry distinct fam 0–26 连续。
- D234、meta-repo、git diff --check 见提交前验证。
