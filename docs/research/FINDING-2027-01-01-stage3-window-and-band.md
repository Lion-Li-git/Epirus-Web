# FINDING — 2027-01-01 追加：阶段三窗口掩码多档实测（含 `rareOnly`）与阶段四分带预演

> 接 [`HANDOFF-2027-01-01-overnight.md`](HANDOFF-2027-01-01-overnight.md)。所有实验只写 `scratch/3c-skill/`（git 忽略）与系统临时目录，未动池/权重/规则。

## 一、阶段三 C–G：窗口掩码 + 靶向采集（teacher=`pack:KD-CAN4`，up=`MR-HL-R1.bak`，`--objective=cand --arenaShapes=3:multi,5:multi --shapeBal=1 --seed=20261031` 除注明外）

### 1. 关键读数表

| 配置（组/步/lr/`rareFrac`/锚权） | 种子 | 窗口内教师一致 训/测 | unionN 无掩码 → 掩码 | 有效键数 无→掩 | cannon（无 → 掩） | 掩码臂保留的母本/新增有效键 |
|---|---:|---|---|---|---|---|
| 600 / 60 / 4e-4 / 无 rare / 1.0 | 31 | — / 20.8→18.8% | —（未量 stage1） | — | avail 0 → 0.106 | 行为：gkMean 3.71→4.94（母本 4.19），cos 0.378→0.536 |
| 1200 / 60 / 2e-4 / 无 rare / 1.0 | 31 | — / 17.8→23.1% | — | — | avail 0 → 0 | gkMean 3.54→5.05，cos 0.432→0.564，cov≥.2 6→10 |
| **C3** 1200 / 120 / 4e-4 / 0.5 / 1.0 | 31 | 18.0% / 14.5% | **13 → 26** | **2 → 6** | 3@75%（fail 剂量）→ **14@67.5%（fail 剂量，DOSE=20 差 6 手）** | 掩：miniT/mirror/dualGun/snipe/railgun/laserEye；无掩：taunt/railgun（ring/bigT/drain 全 0） |
| D：同 C3 但 240 步 | 31 | 与 C3 **逐位同参数 md5 `5e0e98f8…`** | — | — | — | 平台在 ~120 步，加步数不涨 |
| E：C3 锚权 0.5 | 31 | 18.2% / 14.5% | — → 24 | — → 5 | — → 1@62.5% fail | 弱锚更差（cannon 更少） |
| F：C3 `rareFrac=0.8` | 31 | 16.5% / 15.5% | — → 26 | — → 8 | — → 3@62.5% fail | 保 ring/drain 更好，但 cannon 富集未转化 |
| **G** 2400 / 120 / 4e-4 / 0.5 / 1.0 | **31** | **80.5% / 82.9%** | **11 → 18** | **2 → 8** | 78@53.8%（fail）→ **3591@64.3% PASS** | 掩：drain/cannon/sword/bigT/mirror/dualGun/ring/snipe（ring 916@54.2% pass、bigT 334@57.5% pass、drain 280@78.2% pass）；无掩：snipe/taunt 仅 2 效（ring 13 手 0% / bigT 4 手 / drain 0） |
| G 同配置 | **32** | 17.4% | 11 → 24 | 3 → 6 | 114@64.1% **PASS** → 1 手 fail | 掩：drain/mirror/dualGun/snipe/ring/laserEye（ring pass、drain pass）；无掩：snipe/taunt/cannon（ring/bigT/drain 洗掉） |
| G 同配置 | **33** | 16.2% | 13 → 24 | 4 → 3 | 111@72.3% **PASS** → 5 手 fail | 掩：mirror/dualGun/snipe；无掩：taunt/snipe/cannon/railgun |

G 行为画像（`game-availability` 40 局、prod=false）：母本 `gkMed 4 / gkMean 4.16 / top4Share 0.80 / cov 8 / cannonAv 0.000`；无掩码 `4 / 3.56 / 0.96 / 6 / 0.020`；掩码 `3 / 2.97 / 0.84 / 5 / **0.880**`（cannon 真正进入实战画像）。

### 2. 结论（3 seed 口径，别只报 seed31）

- **广度/母本保护：掩码 3/3 胜**——`unionN` 掩码 `18/24/24` vs 无掩码 `11/11/13`；母本招牌键 `ring/drain/bigT` 在掩码臂 3/3 至少大部分保留，无掩码臂基本全洗（ring 0/0/0 手、drain 0/0、bigT 0/4/0）。
- **目标键 `cannon` 有效票：掩码 1/3 seed（seed31）成立**（3591 手@64.3% PASS，且不是空打），无掩码 2/3 seed 成立（seed32/33 约 111–114 手@64–72%）——无掩码更容易靠“收窄成全炮/枪包”拿到 cannon，代价是洗掉母本与广度；掩码的锚权 1.0 在高样本（seed31）能同时过 cannon 与保广度，但 seed32/33 窗口内一致只有 16–17%，目标键被锚压到 1–5 手。
- **机制判定（旧配方 anchor1.0/lr4e-4）**：窗口掩码 + KL 锚“少洗母本、保广度”方向成立且跨 3 seed 稳定；`cannon` 有效票落地不稳定（1/3）。**统一配方（lr8e-4+anchor0.7，见 §一.3）已把 `cannon` 拉到 3/3 且广度 18/18/18**，结论以 §一.3 为最终口径。
- 训练脚本默认路径未被这些实验改动（`--winKeys` 缺省时参数 md5 逐位不变，见上一份 HANDOFF）。

### 3. 统一配方三 seed 同剂量镜像（`groups=2400 / steps=120 / lr=8e-4 / rareFrac=.5 / 锚=0.7`；无掩码镜像同参数只去 `--winKeys/--winAnchorW`）

| seed | 无掩码 窗口一致(测) | 无掩码 unionN / 效键 / cannon | 掩码 窗口一致(测) | 掩码 unionN / 效键 / cannon |
|---|---:|---|---:|---|
| 20261031 | — | 10 / 3 [taunt,cannon,snipe] / 1154@65.8% PASS | 87.5% | 18 / 6 [cannon,sword,drain,mirror,dualGun,bigT] / 1943@64.7% PASS |
| 20261032 | — | 11 / 2 [snipe,taunt] / 743@57.5% fail | 84.1% | 18 / 7 [transfer,cannon,drain,sword,mirror,dualGun,bigT] / 2011@65.3% PASS |
| 20261033 | — | 13 / 4 [snipe,sword,taunt,railgun] / 743@44.5% fail | 87.2% | 18 / 5 [cannon,sword,mirror,dualGun,proto] / 2169@64.3% PASS |

- **锚权 1.0 复核（同 `lr=8e-4/groups=2400/steps=120/rareFrac=.5`，3 seed）**：`cannon` 2665/2268/2287 手@63.3/65.6/63.7% **3/3 PASS**；`unionN` 19/17/18、`eff` 7/6/7；**bigT 75.6/76.6/75.5 pass 与 drain pass 在 3/3 seed 都保住**（比锚 0.7 更稳），seed31 还保住 transfer 有效票；ring 仍失（3/3 false）。⇒ 最终推荐默认锚权用 **1.0**（保留率更稳）；ring 的丢失是已知缺口。
- **扩到 5 seed（同统一配方锚 1.0：groups=2400/steps=120/lr=8e-4/rareFrac=.5，追加 seed 20261034/35）**：掩码臂 `unionN` **19/17/18/18/18**、`eff` 7/6/7/7/6、`cannon` **5/5 PASS**（2665/2268/2287/2604/2748 手@63.3–65.6%）、bigT 73–77 pass 5/5、drain pass 5/5（seed31/34 还保 transfer 有效）；同剂量无掩码 `unionN` **10/11/13/13/14**、`eff` 3/2/4/5/2、`cannon` 仅 **2/5 PASS**（seed31 1154@65.8、seed34 331@65.6；32/33/35 fail）、bigT 40.6/null/null/34.3/45.7 全不过、drain 全 false。⇒ 5 seed 口径：**目标键有效票 5/5 vs 2/5；广度 17–19 vs 10–14；bigT/drain 5/5 vs 0/5**。
- **只训头部失败（反例）**：同配方 seed31 加 `--onlySeg=cand,policyHead`（冻结主干，仅 4993/19681 可训）⇒ 窗口内教师一致 0.0%、cannon 0 手、union 17（ll 反比起点差）——120 步下冻结主干学不动 cannon，**不推荐**。
- 备注：教师 `KD-CAN4` 自身 `ring` 0 手（probe cov=0），无法用 `winKeys=cannon,ring` 教 ring（且 `ring` 未登记进 `WIN_PREDS` 时会被 fail-fast 拒绝，机制正常）；`ring` 缺口需要换懂 ring 的教师或其它手段。
- 母本键留存：无掩码 3 seed 的 ring/bigT/drain 全失（ring 无、bigT 40.6/null/null 不过、drain 全 false）；掩码 3 seed 的 bigT 69.7/69.1 pass（seed33 未现）、drain pass（seed31/32）、mirror/dualGun/sword 保留；两边都丢 ring，母本其余 eff（transfer/laserEye/railgun 等）也未全保（母本 unionN 22/eff 9）。
- **结论（最终口径）**：统一配方下窗口掩码臂 **3/3 seed** 达成目标键 `cannon` 有效票 PASS（约 1943–2169 手@64–65%），广度 `unionN` 18/18/18 远高于同剂量无掩码（10/11/13）；无掩码仅 1/3 seed cannon PASS 且洗掉 bigT/drain 等母本票。⇒ **窗口掩码 + 锚在同 seed 同剂量镜像对照下成立**（比早期 anchor1.0/lr4e-4 只有 1/3 seed 稳）；缺口是 ring/transfer/laserEye/railgun 未全保，需下一班在锚权/窗口键/分阶段冻结上继续。本批为机制研究产物，未跑 2P/promote/人席、不入池。

## 二、单种子 `s82200` → 6 种子 `rAllMean` 漂移（用 1,280 表量化）

- 相关 `corr = 0.9853`；`|Δ|` 中位 **6.30pt**、P90 **15.57pt**、最大 **33.6pt**；`|Δ|>10pt` **372/1280（29.1%）**、`>20pt` **44（3.4%）**；`s82200 > 6seed 均值` **729/1280**（单种子偏乐观）。
- 池 24 枚均值 vs 单种子 `s82200`：平均 **−3.25pt**（最大 +18.7 / 最小 −18.8）；池内排名变化：单种子第 1 `SW-HP12-P1` → 6seed 第 1 `ECO-CL-S50`（SW-HP12 变第 4）；`KD-CAN4 4→5`、`ARM-LES2-S60 8→7`、`TN-PRO3 7→8`、`HF68-50 12→9` 等。
- 结论：旧单种子 `arR/s82200` 的名次与强度不可再作决策依据；6seed 表为新准（列族独立 `arena-6seed-1214.tsv`，未覆写旧 `arR`）。

## 三、阶段四：分带对调只读预演（`gap-lib` 同一把尺，未改任何表）

- 现行：`OK 57 / 未达标 3 格（欠 4 票）`（hard 27/30：`laserEye 2/3 | cannon 2/3 | mine 1/3`；soft 30/30）。
- 模拟 15 组边界单换（`MR-HL-R1 / EH-F65 / FS-CS7-MT2` 之一下放 soft→hard，与 `GMS-78 / V3-CMBS / FS-TR-BT3 / BT-AR15-S30 / ARM-LES2-S60` 之一上移 hard→soft 对调；成员集不变、只改 tier）：
  - **全部 15 组 `ΔOK ≤ −1`**；最好一组 `EH-F65→hard ⇄ V3-CMBS→soft`：`OK 56 / miss 4 / short 5`（`ΔOK −1`；失 `hard:transfer 2/3`、`hard:rod 0/1`，得 `hard:cannon 2/3`）。
  - `MR-HL-R1→hard` 的任意对调 `ΔOK −4…−8`（它一离开 soft，`soft:ring/railgun/dualGun/mirror` 掉票）。
  - `FS-CS7-MT2↔GMS-78` `ΔOK −2`（`GMS-78` 离 hard 直接灭 `hard:mine 0/3` 并掉 `bigT/armor`）。
- 结论：**不做单枚分带对调**（违反不降覆盖政策）。若目标是修 `MR-HL-R1[soft] 长程 132.3 错位` / `GMS-78[hard] 37.9 地板`，只能走契约级提案（待用户拍板）：① `pool-draw.js` 按 `state.mode` 对 `bandW` 加权（不改 tier 表，但需改产品抽签规则；注意 `pool-draw.js` 未在 `rules-fingerprint.mjs` 清单内，改它需要独立的 draw 版本戳或重新定义指纹）；② 等新候选同时补票后再重排（按 `AGENTS §29` 连锁成本：`poolSig`/`pool-2p-dist`/canonical 人席表/阶梯/claims/定向门，一次只能一个变更走 `pool-batch-swap`）。
- 另按 6seed 边界事实备查：`MR-HL-R1` 90.8/48.6/132.3；`EH-F65` 62.4/50.7/74.4；`FS-CS7-MT2` 51.3/38.4/64.2；`V3-CMBS` 46.6/35.6/57.8；`GMS-78` 37.9/30.2/45.8。

## 四、未做 / 留待下一班

- 阶段四的 QD 生态位冷启探针未开（优先级低于把 2A/2B/3 做实）；分带/抽签契约改动只写了预演、未动代码。
- 阶段三稳 seed 与 `onlySeg`/锚权中间档未扫完（见 §一.2 待办）。
