# FINDING · 2026-12-23 傍晚：激光眼线 6 臂复训筛查（无新有效载体；A 仅小幅打磨）

> 只读池基线：池28（hard15/soft13），fx-pool1223a/fp7da4f9a6。现有 laserEye 有效票：hard 1/15（仅 V3-DIV-LES-P2 3679次/50.9%/cov54），soft 3/13（BEAM、T1B2、LEW64-KIT，50.7–51.1%），门槛 T3=4/4。**没有改池。**

## 复用的旧成功参数（从 `docs/artifacts/<id>.bak.meta.json` 原档读取）
- `DIV-LES-P2`: 800局 lr2e-5 anchorKlW.14 selfPlay.1 poolOpp0 unlock=laserEye@.08 payoffW.4 holoPen.45 crossFireW.45 wastePen.24 placeW.3 privCritic1；arenaShapes `2:multi@8,5:multi@1,5:long@1`。
- `DIV-LES-P1`: 4200局 lr1.8e-4 anchor.08 selfPlay.2 pool.3 unlock=laserEye@.08 payoffW.4 holoPen.45 crossFireW.45 wastePen.24 placeW.3 privCritic1；arenaPool wall/reflectspam/defend/guardgun/beadburst/tankline，arenaShapes `2:multi@3,5:multi@4,5:long@3,8:multi@2`。
- `LEW64-BEAM-C2-PPO`: 6000局 lr2e-4 anchor.06 selfPlay.25 pool.25 unlock=cannon,miniT,laserEye@.14 payoffW.35 ecoMix.45；`LEW64-SOFT-KIT`: 2000局 lr1.8e-4 anchor.06 同 unlock 类（mine,laserEye,cannon,miniT）@.14。
- `DIV-LEW-P1`: 5400局 lr2.5e-4 anchor.035 selfPlay.1 pool.3 无 unlock payoffW.42 dmgW.2。`Z0-P6-FIX`(冷启动): 18000局 lr3e-4 anchor.06 payoffW.45 unlock=laserEye@.08 crossFireW.35 wastePen.10 dmgW.02 shapeKey cannon3:.08。
- 旧包在现规则现夹具下仍有 laserEye：`DIV-LEW-P1` use3771/51.9% (旧报告 fx-pool1220v3e)，但 V3-DIV-LEW-P1 换代后 laserEye=0；现成外池 `V3-Q1221-M3`（DIV-LEW-P1 重迁移）现筛 fx-pool1223a 仍 **use4107/cov102/50.9%**，union14，效票4（railgun,laserEye,snipe,sword）。

## 六臂结果（fx-pool1223a Stage1；新权重在 docs/artifacts/V3-LES-{A..F}.bak，均未入池）
| 臂 | 父本/配方 | laserEye | 广度/结论 |
| --- | --- | --- | --- |
| `V3-LES-A` | V3-DIV-LES-P2 + 旧 DIV-LES-P2 800g向量(现棋桌) | use 3679→3889, cov54→62, rate50.9→51.2%, focusHits90→111, damage350→414.5 | union17→17，效票仍 laserEye/snipe/sword；轻微打磨，不是新载体。promote --dry --skip-gate-drafts exit0，2P 98.75/80过。 |
| `V3-LES-B` | V3-DIV-LES-P2 + 旧 DIV-LES-P1 4200g向量 | use4156, cov84, rate50.9%, damage715 | union17→14（丢3项广度）；变窄，不取。2P同过。 |
| `V3-LES-C` | V3-D1221-EFF3 + unlock=laserEye@.08（DIV-LES-P1 4200g配方） | 训练日志laser51次，但Stage1 use3/cov0/rate50% | union24→24且效票9张保持；没有长出可兑现 laserEye |
| `V3-LES-D` | V3-D1221-MX8 + LEW64-BEAM方向(6000g,unlockProb.14) | 训练全程 laser=0；Stage1 use0 | union17→17，效票4→5（多bigT），但laser未获得 |
| `V3-LES-E` | V3-D1221-EFF3, supfit-gd: teacher2=pack:DIV-LEW-P1, teacher2keys=laserEye, rareOnly=laserEye, rareFrac.35, objective=cand,dagger0,lr.0004,groups1600,steps220 | teacher2命中键道0；Stage1 use2/cov0 | union24→21，丢proto有效票 |
| `V3-LES-F` | 同上但teacher2=V3-DIV-LES-P2 | teacher2命中键道仍0（1次laser来自主教师）；Stage1 use0 | union24→23，效票9张保持，但laser未获得 |

## 结论
- 当前 laserEye 携带者在50.7–51.1%有效线附近，`unlock=laserEye` 的 PPO 只能把已有携带者略微打磨或换厚度；对无/低 prior 底座（EFF3/MX8）不生成新行为。
- `supfit-gd` 的 `teacher2keys=laserEye` 在现采集流程里两枚教师均命中键道0（旧包和现役都一样）；不能用换 seed 继续盲试这条。
- **本轮无新增 laserEye 有效票、无新池候选**；唯一现成的有效替代是外池 `V3-Q1221-M3`（union14较窄），而非新训A–F。下一步若要新增票，应从冷启动/多教师（不把laser作为被gate过滤的teacher2）另开真实独立线，并接受当前全池无新票事实；不要把 A 当新载体。
- 证据目录 `docs/research/evidence-2026-12-23-lasereye-retrain/`（A–F Stage1 JSON+meta、A/B promote日志、E/F supfit日志）。新权重在 docs/artifacts（本轮一并提交供复现；未改产品/池表）。
