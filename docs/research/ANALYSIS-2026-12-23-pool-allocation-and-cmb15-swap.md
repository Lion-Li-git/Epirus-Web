# ANALYSIS · 2026-12-23 下午：CMB15 的 1-for-1 覆盖账，以及强/弱池分配 Pareto

> 读数时刻 2026-12-23 13:46–13:52；当前 HEAD `cb2af258`（rollback 后 v2.4.10 基线：池28 hard15/soft13，fixture fx-pool1223a，fp7da4f9a6）。**只读分析，未改池/未改权重**。所有口径为探索用静态重算，不是新门禁。

## 1. 度量口径
- 强度：`champion-map/data/arena-noise-floor-1214.tsv` 的 `arenaB`（6 粒 seed 的 rAll×100 中位；越高越强），`arenaSpread` 6 粒极差；现役28枚 spread 中位 24.73pt（范围7.73–40.73）⇒ 单枚强度点估计噪声很大，下面的分组是产品分配依据，不是显著性排序。
- 技能覆盖：沿用 `docs/research/evidence-2026-12-21-night-p0/gap-lib.mjs` 的 `probe/RULER/T1/T2/T4` 与 §155 动态门槛：T1 2/3、T2 1/2、T3 1/4（向上取整）、T4=1。对每带每 key 判会用+有效，统计：
  - **OK键**: 30个 key 中，hard 和 soft 两边都达门槛 的键数（当前15/30）；
  - **sat（达标项）**: 30 key × 2 band =60 个门槛格中达标的格数（当前35/60）；
  - **short**: 各门槛格有效票缺口之和（越低越好，当前47）。
- 强度区分：`gap = min(B_hard) - max(B_soft)`（>0 即全部 hard 点估计高于 soft，无重叠；AUC=1），另看均值差。

## 2. 当前28枚：强度确实有小范围交错，但整体仍偏分离；真正的问题是下档尾部/包数
- hard: mean60.18 / median55.90 / SD20.04 / min35.17(M2C) / max101.82(ECO3)；soft: mean21.19 / median31.84 / SD21.75 / min−43.56(T1B2) / max37.27(COMBO5K-M).
- 均值差38.98pt；用全部15×13对算 **AUC(P hard>soft)=0.974**，只有 **5/195 个跨带对反序**——交错主要在 hard 尾部：`V3-Q1221-M2C 35.17` 低于和接近 soft 顶部五枚 `COMBO5K-M37.27 / W2 36.16 / M1B36.10 / LEW64 36.02 / FS35.53`；其余 hard 最低的 CMN2 37.67、H6B38.24、MX8 40.03 已高于全部 soft。
- ⇒ 不能说‘强度完全乱’；但0.974并非1，且 soft 内部从−43.6到37.3、hard从35.2到101.8，内部分散大、枚数也偏多（28）。
- 当前覆盖：**OK 15/30，sat 35/60，short 47**。

## 3. 一换一：把 V3-CMB15 放进当前28枚池，覆盖上谁值得换
> 输入：当前28份 fx-pool1223a Stage1 + CMB15 在 `scratch/rod-recheck-1223/V3-CMB15.json`（同代fx1223a）；动态门槛按换完后的带人数重算。CMB15 强度 arenaB≈31.20(当次floor量)，不是强件。

对全部28种 removal 各算一次（hard换走→hard14/soft14；soft换走→hard15/soft13）。**按覆盖的候选只有 soft 槽**：
| 移除换入 CMB15 | OK键 | sat/60 | short | 变化 vs 现状 | 重要副作用 |
| --- | --- | --- | --- | --- | --- |
| **V3-LEW64-KIT** | **17** | **38** | **44** | OK+2 / sat+3 / short−3 | **soft laserEye 3/4→2/4 更短**；但 LEW64 本身与 BEAM 近重复 JSD .0147，退它反而减冗余 |
| V3-DIV-LEW-P1 | 16 | 37 | 46 | +1/+2/−1 | 失去 soft 唯一少量 purify 载体(现有uses2，本来不达标) |
| V3-HL-P18HP-s7 | 16 | 37 | 46 | +1/+2/−1 | soft ring 7→6短 |
| V3-Q1221-M1B | 16 | 37 | 46 | +1/+2/−1 | soft cannon/mine各再少1 |
| V3-V2-FS-CLEAN | 16 | 37 | 45 | +1/+2/−2 | — |
| V3-D1221-BEAM | 16 | 37 | 47 | +1/+2/0 | soft laserEye3→2 |
| V3-COMBO5K-M | 15 | 36 | 46 | 0/+1/−1 | 能去掉唯一 invited=1/seatKill=1，但 2P seatKill 连锁要测；覆盖提升很小 |

其它 hard 槽换入 CMB15 的最好也只 OK15不变；硬换 `HP-ARM-SOUP`/`ECO3` 可 short−4但会失强件且 soft人数14抬高门槛，不推荐。

**结论（覆盖筛选）**：若只在现28枚做1换1，最优是 **CMB15 换 V3-LEW64-KIT**：CMB15 补 soft tank/rod/soft sword三个达标格，OK15→17、sat35→38、short47→44；但 `hard rod` 仍0/1，`rod` 没有变成全池 OK 键，且 soft laserEye短更严重（3/4→2/4）。LEW64 同时是近重复件（与BEAM JSD.0147），卖点清晰，但结论仅覆盖筛选。
**注意**：这还没有 seatKill canonical 复核（上一轮净加CMB15用了29枚表才查出W2 kill=1）；换人必须用 `--replace=…` 的新名册重新跑 canonical 全表。若换入CMB15后fixture仍是soft首位会再次变fx-pool1223b（现CMB15是soft最前id），本次只对旧夹具静态算，不能当新夹具定论。

## 4. 重分强弱池（从28里选子集，按强度上下端切）
纯按 arenaB 排序后：hard=顶端 nH，soft=底端 nS（可丢中间）。所有列的 ‘间隔’ 为 min(B_H)−max(B_S)>0=两端完全不交叉（点估计）。
| 方案 | 规模 | OK键/30 | sat/60 | short | 边界 gap(PT) | 均值差 | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 现状 | 15+13=28 | 15 | 35 | 47 | **−2.10** (重叠) | 38.98 | 只有M2C压到五个soft之下 |
| 纯顶端10+底端10 | 10+10=20 | 17 | 38 | 36 | 11.24 | 54.21 | 均衡、间隔大 |
| **搜索变体 10+10** | **10+10=20** | **18** | **41** | **31** | **8.16** | **49.76** | **人数均衡、覆盖与间隔折中好** |
| **纯顶端12+底端8** | **12+8=20** | **18** | **41** | **27** | **5.47** | **54.16** | **OK/sat最高且short最少；边界较薄** |
| 纯顶端11+底端8 | 11+8=19 | 17 | 40 | 29 | 9.76 | 56.52 | 偏强度区分/较小 |
| 纯顶端10+底端8 | 10+8=18 | 17 | 40 | 31 | 12.21 | 58.92 | |
| 纯顶端8+底端8 | 8+8=16 | 16 | 39 | 28 | **21.34** | 64.04 | 最小、间隔最大；两带刚好≥7 |
| 纯顶端12+底端12 | 12+12=24 | 16 | 38 | 32 | 3.92 | 46.19 | 比20枚多4枚但覆盖不再涨 |
| 纯顶端14+底端14 | 14+14=28 | 16 | 37 | 44 | 0.39 | — | 全员重新分档也只是勉强不交；且 hard 含 invited COMBO5K-M，不推荐 |

### 4.1 两个20枚候选名单
- **A：12强+8弱（覆盖深度优先）**
  - 强12：V3-V2-ECO3-MIR-P3, V3-Q1221-M4, V3-HP-ARM-SOUP, V3-D1221-CS-DG, V3-D1221-HP12, V3-MIN2, V3-DUAL2, V3-DIV-LES-P2, V3-PRO2, V3-D1221-EFF3, V3-CMBS, V3-D1221-MX8
  - 弱8：V3-D1221-P4CH, V3-MINE-H5-P1, V3-HL-P18HP-s7, V3-D1221-BEAM, V3-V2-COMBO5K-P2, V3-D1221-CS-CMB, V3-DIV-LEW-P1, V3-D1221-T1B2
  - 丢掉8枚：H6B,CMN2,COMBO5K-M,W2,M1B,LEW64,FS-CLEAN,M2C。hard均值65.96/soft均值11.81；硬12/软8人数不均衡但都在常规容量内。
  - 若在这20枚上继续用CMB15换MINE-H5-P1：OK仍18、sat 41→42、short27→26、gap5.47不变。换CS-CMB同OK18/sat42但short28。
- **B：10强+10弱（局部搜索改进、均衡优先）**
  - 强10：V3-V2-ECO3-MIR-P3, V3-Q1221-M4, V3-D1221-CS-DG, V3-D1221-HP12, V3-MIN2, V3-DUAL2, V3-DIV-LES-P2, V3-PRO2, V3-D1221-EFF3, V3-CMBS
  - 弱10：V3-Q1221-W2, V3-LEW64-KIT, V3-V2-FS-CLEAN, V3-Q1221-M2C, V3-HL-P18HP-s7, V3-D1221-BEAM, V3-V2-COMBO5K-P2, V3-D1221-CS-CMB, V3-DIV-LEW-P1, V3-D1221-T1B2
  - 排除8：HP-ARM-SOUP(83.03强但覆盖与现有重合，为了CMBS腾格), CMN2, MX8, H6B, COMBO5K-M, M1B, P4CH, MINE-H5-P1。B把一个强度83的hard换成44的CMBS，hard均值66.85/SD17.42、soft均值17.09/SD23.25，gap8.16，均值差49.76。
  - 这是由top10/bottom10起步、1-swap调优得到的**启发式局部最优**；不是全局最优证明。

### 4.2 取舍结论
- 若优先‘覆盖最多’（OK键与sat）：选 **A 12+8**（OK18/sat41/short27）或 **B 10+10**（OK18/sat41/short31）；A的缺口总量更少、均值差更大，B边界gap更大且人数均衡。
- 若更在意‘强/弱区分最大、包数少’：**8+8=16** gap21.34、OK16/sat39（仍优于现状15/35）是最激进 Pareto 点；代价是只保留最上和最下各8枚，丢掉中段所有包，且要重新证明8P差异性和人席。
- **不要只看覆盖不做区隔约束**：同规模8+8纯强度切分是OK16/sat39，局部搜索为追覆盖可到OK22/sat45/short16，但gap只剩0.85pt（把W2/M1B/LEW64等压到hard边缘），基本把强弱档抹平，不符合目标，故不采纳。

## 5. 执行前必须复核
- 以上全部是 fx-pool1223a 的静态重算；任何删/换/改档都会改池名单或 soft/hard 首位 ⇒ 真包夹具换代（新fixture需全池Stage1重扫，前车 fx-pool1223b）、poolSig/canonical seat 必变。
- `seatKill` 是相对的带内指标，改名单/改档必须 `pool-seat-canonical --force --pool=<新名册>` + `check-canonical-seat`；上一轮净加CMB15就是 pool-add --audit bad=[] 但 canonical 复查发现W2归零失败而回滚。
- 覆盖数字是结构筛选，不等于产品难度阶梯；需要 `probe-diff-ladder`/`diff-ladder-claims` 目标验收；`arenaB` 单枚 spread 大(中位24.73)，分档后建议用多 seed重测确认。**本报告未改池表或产品 js，所有名单只是候选。**
