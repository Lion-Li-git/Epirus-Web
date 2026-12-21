# FINDING · 2026-12-21 18:38：obs3b/obs5 旧家族按训练参数合并

> 起点 `6839059a`；用户：“obs3b和obs5的家族有些太多了，尤其是有些家族的包非常少，可以根据训练参数分析有没有哪些可以合并。”

## 1. 六族的真实训练参数

从每枚可读 `.bak/.js` 的 `window.EPIRUS_CHAMPION_3P_META` 读取 `recipe.env` / `recipe` 或蒸馏顶层字段（缺权重/目录的旧包按 registry 记，不猜 meta）。

| 原 fam | 包数 | 可读 | 观察到的训练参数 | 结论 |
|---|---:|---:|---|---|
| 13 蒸馏根/L5/CB/D/gen3臂 | 50 | 50 | obs3b GA，纯 baseline/variant：15种参数签名；long/multi、gens 50–1200、games 8/24、pop8；无课程/蒸馏字段；`ARCH2=S1ob:input=obs3b,gen=3,keySplit=1` | 保留（基础探索大族） |
| 14 KD 蒸馏链 | 9 | 9 | 5枚 supfit：steps400,groups1200,lr5e-5,batch24,temp0.5,教师Q-s47/e70；另4枚续训 GA：gens150/400,games24,pop8,long,oppSweep1 | 保留（KD蒸馏链；与课程GA目标不同） |
| 15 GA 强化线 | 14 | 14 | obs3b long, games24, pop8；12/14已带 `COURSE_EVERY=1/2, MIX8=4, MIX2_EVERY=4, MIXHP_EVERY=2, KILL_FIELD=1, KILL_REWARD=2, WIDTH_W=0.5`，2枚CTRL2为同线未开课程基线；末尾 `WSEL9-200` 是后继16的父本 | **并入15** |
| 16 行为课程线 | 4 | 4 | 4/4 obs3b long games24 pop8；`COURSE_EVERY=1, MIX8=4, MIX2_EVERY=4, MIXHP_EVERY=2, KILL_FIELD=1, KILL_REWARD=2, WIDTH_W=0.5`；gens 50/100；全部父系 `WC-100`→`WSEL9-200`(fam15) | **并入15** |
| 17 obs5 课程链 | 23 | 8 | 8/8 可读：`COURSE_EVERY=1,MIX8=4,MIX2_EVERY=4,MIXHP_EVERY=2,KILL_FIELD=1,KILL_REWARD=2` + obs5架构 + `TRIPLET=1,SEL_COUNTER=1`；15枚archived缺权重无法读meta | **并入15**（同课程配方的obs5延展；缺权重行按同族/命名保留） |
| 18 GD6 蒸馏多线 | 4 | 2(GD6a有meta) | GD6a-TILT：`supfit-gd, steps400,groups800,lr0.02,teacher='ration',shapeBal1,rareOnly='bigT,ring',rareFrac0.5`；GD16m无META；GD6b/MSB18 archived缺权重 | 保留（与14的KD超参/教师不同，数据也不全） |

## 2. 实际执行
- 合并计划 `docs/research/evidence-2026-12-21-families/old-merge-15-16-17-plan.tsv`：fam15+16+17→**fam15**，41枚，新标签 `2.0 GA/行为课程线（obs3b→obs5 · 11-07→12）`。
- 合并后再次按用户要求压紧编号 `old-merge-compact-plan.tsv`（333行）：原18→16、19→17、20→18、21→19、22→20、23→21、24→22、25→23、26→24、27→25；0–15不动。
- 最终 registry fam **0–25 连续无空位**（26个号）；活跃 2.0家族从15→**13**。最终 obs3b/obs5只剩：fam13=50、fam14=9、fam15=41(合并)、fam16=4(GD6)；其余fam17–25为obs6。

## 3. 参数上不并的理由
- fam14 的 supfit 共享 `groups1200/lr5e-5/batch24/temp0.5` 与教师 e70 / Q-s47；fam16 的GD6a是 `tool:supfit-gd,groups800,lr0.02,teacher:ration,shapeBal,rareOnly`——学习率、组数、教师、采样均不同；fam16 4枚里只有1枚带可读超参 +2枚缺权重，证据不足以并入14。
- fam14 中4枚继续 GA 来自 KD 权重但配方是 gens150/400,games24,long,oppSweep1、无课程字段；也不与15/16/17的课程GA混。
- fam13 50枚有15种变体签名，是 base GA 探索总汇（long/multi/不同gens等），不是单一配方；保留。

## 4. 验证
- 完整 `node champion-map/rebuild-map.mjs`：**105 PASS / 0 FAIL**（35.4s）。
- registry/page lineage/unified 全量 fam+fam_label 0 mismatch；registry distinct fam `0..25` 连续。
- `D234`、`meta-repo` 与 `git diff --check` 见提交前最终验证。
