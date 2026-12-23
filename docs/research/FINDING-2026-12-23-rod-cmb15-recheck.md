# FINDING · 2026-12-23 中午：G4 修复后复审 CMB9/10/14；从 CMB14 续训出 V3-CMB15（rod 53.8%，行为更远）

> 时间 2026-12-23 12:34–12:50 · 起点 `a308fbab`（v2.4.10/fx-pool1223a/fp7da4f9a6，池28 hard15/soft13）· 用户「开工吧，也注意同血统行为过于接近」。本轮只复审/训练/筛查，**未改池表、未改产品 js、未入池**。

## 1. G4 修复后的零训练复审
现行 `promote-champion.mjs <candidate> --dry`（G4 已改真滚环）rc0：CMB9 / CMB10 / CMB14 全部 pass。当前夹具 fx-pool1223a 重扫 Stage1 与 2P：
| 候选 | Stage1 union | rod use/effectRate | eff票 | 最近邻（JSD） | 2P 均/最差 | 判定 |
| --- | --- | --- | --- | --- | --- | --- |
| V3-CMB9 | 18 | 200 / **51.5%** | 9（含rod） | CMBS 0.0546 | 89.38/25.00 **BLOCK**（defend/reflectspam/guardgun 3格落后） | **淘汰**：2P 不行 |
| V3-CMB10 | 17 | 202 / 48% | 8（无rod） | CMBS 0.0675 | 未跑 | rod 不到50 |
| V3-CMB14 | 18 | 246 / **50.0%** | 8（含rod） | CMBS 0.1080 | 96.66/70.63 **PASS** | gate/2P过，但rod贴线0余量 |
| **V3-CMB15** | **20** | 290 / **53.8%** | **9（含rod）** | **CMBS 0.1166** | **96.78/66.25 PASS** | 新候选，尚需完整链 |

- 距离口径 `tools/pool-behavior-distance.mjs`（Stage1 closure[*].uses, jsDiv log2）；现役28最近邻 P10 .0058 / 中位 .0797 / P90 .1203；近重复线<.02。CMB13↔CMBS 只有 .0173（之前评估的近重复对，不能硬塞）。
- 复审证明：G4 bug 修复后 CMB9/10/14 的 promote 全解禁；CMB9 虽 rod 合格、也离 CMBS不算近，但 2P 成片落后，不推；CMB14 是最接近可用的现成件但 rod 恰50，想要余量并继续防近亲。

## 2. 新臂 V3-CMB15
- 母本 `docs/artifacts/V3-CMB14.bak`，seed=20261830，**4000局**，out `docs/artifacts/V3-CMB15.bak`，63.7s exit0。
- 配方：沿用 CMB14(batch96/epochs3/minibatch256/lr0.00012/temp.5/clipEps.15/targetKl.03/gamma.96/gaeLambda.95/criticHid64/selfPlayFrac.2/poolOppFrac.2/pfsp1/workers4/anchorKlW.05/anchorBuf400/klCand.02/entW.007/payoffW.15/pierceW.20/dmgW.08/zeroThreatDefPen.14/crossFireW.22/isFix1/bagFix1/seqOutV2=1，arenaPool 4×ringspam+2×reflectspam 等)。
- **唯一改动**：`--unlock=rod,taunt --unlockProb=0.015`（CMB14 原为 `--unlock=taunt --unlockProb=0.035`；加回显式 rod 解锁并压低剂量，尽量不伤其已有行为）。训练 `keyCounts.rod 216→217`、`payoffHits.rod 0→86`、`taunt 1364→965`、meanScore .374→.433（非同配方不可直接比强度）。

### 筛查（fx-pool1223a/fp7da4f9a6）
- Stage1 union **20/30**（self13），gap-lib有效票 **9**：`transfer, drain, proto, bigT, taunt, snipe, rod, tank, sword`（含 rod，无 railgun/ring）。`rod use=290, modeA=38, modeB=252, modeBTriggered=118, effectRate=53.8%`；`payoffHits.rod=86` 在评估有兑现。
- 行为距离：最近是 CMBS **JSD=.1166**，其次 EFF3 .1790、HP-ARM-SOUP .1937；高于池最近邻中位 .0797、接近 P90 .1203，**不是近重复**；比母本 CMB14（vs CMBS .1080）更远一点。
- promote —dry **rc0 PASS**：`场A还手率29.9%`（线20；主动伤害卡14.1%、反弹197/247、生效转移14；CMB14/之前 V3-CMB5曾场A16.5% blockage），`墙17.2/局`（>0.5），`G4 long最克激光剑连刺16.7%<60`、`multi最克珠爆发9.3%<60`，`座位对称ok极差13pt`。
- 2P 80局/格：**平均96.78% / 最差66.25%，PASS**（无结构零，成片落后1格<线3）；比母本CMB14 avg+0.12pt，worst 70.63→66.25有下降但门过。

## 3. 当前结论
- **V3-CMB15 过了 Stage1 / promote --dry / 2P 三项筛查且行为显著更远，是本轮可推进候选**；但还没走完入池全链：尚缺 `measure-point --audit --bake`、gap-what-if（加/换谁、动态门槛）、seatKill全量、pool-add、bundle/rebuild-map与定向门。**当前未入池、未动池表。**
- 同血统风险按实测控制：CMB13（.0173）已在近重复档不值得；CMB9（.0546）虽不近重复但2P阻断；CMB15（.1166）来自较远的CMB14，续训后仍远于中位最近邻，可作为后续入池审查对象。
- 证据：`docs/research/evidence-2026-12-23-rod-cmb15-recheck/`（当前夹具四份Stage1 JSON、promote/2P日志、V3-CMB15训练日志+四份meta）；临时产物 `docs/artifacts/V3-CMB15.bak` 与 `scratch/rod-recheck-1223/`。
