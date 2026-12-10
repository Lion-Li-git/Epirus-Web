# FINDING · 2026-12-09 开局「全桌反弹」：是名次口径下的均衡，不是策略不会算

> 起点：用户 12-09 夜「打了好几次都出现第 2 回合大量反弹、第 3 回合大量枪」；随后指出「对第 2 回合反弹，ジ 应该更优（多赚一回合 ep）」；再指出「训练测的对手调过很多次，应该从训练侧调，而不是考卷」。
> 本文只记录**读数与归因**，未改任何池/权重/考卷。

## 一、口径（先写清尺）

- 主体：`A6W64-MINE-PPO`（hard 池）坐 0 号席；8P 池内局 = 其余 7 席按 `pool-draw.compose` 从 hard 13 枚抽（`slotSalt` 用产品式 `imul(seed,2654435761)`）。
- 名次：`T.rankOf(state, 0, seed)`（最终 HP → 承伤 → 输出，与 eval-5p 同口径）；报 1st / top2 / avgRank。
- 每臂 300 局（8P 池内）/ 350 局（eval-5p core）/ 400 局（2P）。强制动作只覆盖指定回合，其余回合交回原策略。
- 量具（本机 scratch，未提交）：`scratch/probe-opening.mjs`、`probe-exam-opening.mjs`、`probe-script-r2.mjs`、`probe-pool-opening.mjs`、`probe-2p-opening.mjs`。
- ⚠ **ジ ≠ 蓄能**：ジ 免费 +1 ep；蓄能花 1 ジ产珠。下文所有「ジ」都不含蓄能。

## 二、8P 池内：第 2 回合反弹 86%，且反弹是名次最优

7 个冠军席，300 局/臂；对手第 2 回合实际分布 **反弹 86% / ジ 7% / 藤甲 7%**（没有枪）：

| 主体第 2 回合 | 1st | top2 | avgRank |
|---|---:|---:|---:|
| 正常策略 | 21.7% | 40.3% | 3.58 |
| 强制ジ | 4.7% | 10.3% | 5.56 |
| **强制反弹** | **27.3%** | **47.7%** | **3.27** |
| 强制枪 | 4.7% | 11.0% | 5.92 |
| **ジ → 第 3 回合激光剑**（2 ep 破反弹） | 16.0% | 30.3% | 4.01 |

⇒ 即使把「ジ 攒 2 ep → 激光剑破反弹」的完整计划写死，仍**打不过直接反弹**。这不是“ジ 不赚 ep”，而是 8P 的 `rankOf` 奖励**保 HP/少承伤**：反弹不费 ep、不冒自伤；ジ→剑花一回合只换 1 点光伤，名次上不划算。

## 三、eval-5p（晋升考卷）方向相反：它奖励第 2 回合枪

A6W64 vs core 7 脚本的 35 场 4 组合 × 10 局：

| 第 2 回合动作 | 1st | top2 | avgRank |
|---|---:|---:|---:|
| 正常 | 64.0% | 79.4% | 1.75 |
| 强制反弹 | 67.1% | 82.9% | 1.63 |
| **强制枪** | **70.3%** | **84.9%** | **1.56** |

core 脚本第 2 回合实测：`defend` **枪 76%**；`antidef` / `heavyfire` / `deepsaver` ジ 100%；`wall` 防御 100%；`farmer` ジ 63% / 蓄能 37%；`random` 混合。

⇒ **晋升考卷（eval-5p core）本身偏好枪，不是反弹**；用户记忆里“冠军曾经爱在第二回合用枪”与这张考卷一致。当前池的反弹不是 eval-5p 选的。

## 四、训练对手池：反弹的“威胁”不多，但缺少反反射出口

PPO 默认训练局 = 50% `buildOpps` 脚本（`js/train/evo.js:401-426`，权重合计 32，含 champion 1.5）+ **25% 自对局快照** + **25% 池对手包**（`training/proto2/ppo-train.mjs:101-107`；包预设 `ppo-worker.mjs:34-42`）。

`buildOpps` 的脚本按第 2 回合实测：

| 第 2 回合 | 脚本（权重） | 加权占比 |
|---|---|---:|
| ジ/蓄能 | breakdef 1.5 · tankline 2.0 · heavyfire 1.8 · guardgun 1.8 · reflectmix 1.8 · reflecttank 1.8 · defreflectgun 1.8 · whiff 1.2 · beadburst 2.0 | **~49%** |
| 枪 | aggro 1.2 · combocounter 1.8 · balanced 1.0 · defend 2.2 | **~19%** |
| 防御/八卦/原型 | wall 1.5 · guardspam 1.6 · baguaspam 1.0 · protowall 1.6 | **~18%** |
| 反弹 | reflectspam 1.6 | **~5%** |
| 混合 | mix 1.3 | ~4% |

- 五个 reflect 系条目（reflectmix/reflecttank/defreflectgun/reflectspam/combocounter）权重合计 8.8/32 ≈ **27.5%**，但其中 r2 真反弹的只有 `reflectspam`（1.6 ≈ 5%）；其余 reflect 系在 r2 蓄能、中后段才反弹。
- `buildOpps` **没有** farmer / deepsaver / antidef / gunspam / gunfocus / earlypressure；`farmer`（经济轴）与 `swordspam` / `piercemix` / `snipespam`（穿透/瞄人）也不在默认池。
- 自对局 25% + 池包 25% 的对手本身就是“反弹 r2”的冠军 ⇒ 这一半训练局在强化反弹。

## 五、归因：8P 名次口径下的协调陷阱

1. **名次口径**：`rankOf` 看最终 HP → 承伤 → 输出；反弹是“零成本保血”，ジ→剑是“花一回合买 1 点输出”，前者在 7 人桌更划算。
2. **协调陷阱**：对手 86% 反弹；单方面改ジ（4.7%）或ジ→剑（16.0%）都被名次惩罚 ⇒ 没人先动。这不是“不会算”，是**局部最优**。
3. **训练/考卷错位**：eval-5p core 的脚本偏蓄能（枪最优），训练里 50% 是自对局/池包（反弹最优）；两张表的方向相反，冠军的开局由训练侧定型。
4. **2P 的例外**：2P 对 100% 反弹脚本，正常/ジ/反弹/ジ→剑都是 **100% 胜**，枪只有 **73.3%** ⇒ “对反弹不要用枪”在 2P 成立；但 2P 里ジ与反弹都赢，分不出“ジ 更优”。

## 六、后续训练调整（提案，未执行）

**不要只调 `buildOpps` 权重**——上面“完美ジ→剑仍输反弹”说明单改对手不够。建议两段：

### 臂 A（先做）：奖励口径
- 在 8P 的 rank/奖励里提高**早期输出/节奏**权重（或对“零伤害回合”收一点税），让ジ→剑这类线不再被“保血”压死。
- 对手池不动；看 `r2dist`（反弹/ジ/枪/防占比）能否从 86% 反弹降下来。
- 如果 A 不动 ⇒ 是自对局锁定，不是奖励。

### 臂 B：A 的基础上再动对手
- 枪系加权：`aggro 1.2→2.0`、`combocounter 1.8→2.2`、`defend 2.2→2.5`，新增 `gunspam 1.5`、`earlypressure 1.0`。
- 加穿透/瞄人：`swordspam`、`piercemix`、`snipespam`、`targeter`（现只在 `OPP_SPECS`，不在 `buildOpps`）。
- 补经济/蓄能：`farmer 1.2`、`deepsaver 1.2`、`antidef 1.2`。
- 降重复反射系：`reflecttank 1.8→1.0`、`defreflectgun 1.8→1.0`、`reflectmix 1.8→1.2`；保留 `reflectspam 1.6`。
- 自对局/池比例单杠杆：`--selfPlayFrac=0.15 --poolOppFrac=0.15` 一臂。

### 判定列（新列族，不动 eval-5p）
- `r2dist`（反弹/ジ/枪/防）‖ eval-5p 1st ‖ 5P place（存活名次）‖ 5P/8P 池内 1st。
- 任一臂都要同 seed/同 recipe 配对；`buildOpps` 改动加 `--oppMix=v2` 开关，默认 v1 逐字不变。

## 七、未决/风险

- 本读数只用 A6W64 一枚主体、8P hard 池、300 局/臂；换主体/人数可能变号，未扫。
- 强制动作只覆盖 r2（或 r2+r3），后续回合交回原策略；这是“策略能不能利用”的量，不是“纯策略值”。
- `buildOpps` 在 `js/train/evo.js`（训练与产品共用文件），改权重会影响训练动力学与历史臂复现 ⇒ 必须版本化开关 + 同 seed A/B。
- 训练侧改动不在本次范围；本文**未改任何权重/池/考卷**。

## 八、复现

```bash
node scratch/probe-opening.mjs        # 8P 池内，各回合动作分布
node scratch/probe-exam-opening.mjs   # eval-5p core，强制 r2 动作
node scratch/probe-script-r2.mjs      # 脚本第 2 回合倾向
node scratch/probe-pool-opening.mjs   # 8P 池内强制 r2 / r2+r3
node scratch/probe-2p-opening.mjs     # 2P vs reflectspam
```

（scratch 脚本仅本机，未提交；若要把这套尺长期保留，下一步应把 `r2dist` 与池内反事实收进 `tools/` 的量具，而不是留在 scratch。）
