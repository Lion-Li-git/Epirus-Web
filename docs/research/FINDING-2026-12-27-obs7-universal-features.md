# FINDING · 2026-12-27：`obs7` 通用终版观测面（负结论 · 已回滚回 `obs6`）

> **状态**：**已回滚至 `obs6`（`rulesFingerprint = 7da4f9a6`）**。
> **代码归档**（仓内保留供对照，不进在用主线）：[docs/research/archive/2026-12-27-obs7-universal-features/](archive/2026-12-27-obs7-universal-features/)（含 `obs7-code.patch`、`upgrade-obs6-to-obs7.mjs`、`eval-exp3.mjs`、`eval-summary.txt`）。
> **结论摘要**：排除实现 bug 后，3 组配对 seed 的定向盲区 PPO 对照（75% `long` 桌 + `--holoPen=0.30`）中，`obs7` 在 **3/3 seed、全部 4 张直打桌、对母体胜率和训练均分**上全面输给 `obs6`。**不要在无新机制前提下重复开 `obs7` 臂（`AGENTS.md §15`）。**

---

## 一、实验设计（零硬编码技能名、尾追加兼容）

在 `obs6` 各数组**最末尾**追加通用特征（共 **`+60` 维 / `+1,048` 参数，`+5.3%`：`287D/19,681p → 347D/20,729p`**），复用全部骨干权重（`ctxDim=80 / candIn=76 / hid2=64` 不变）：

1. **全局层 `G`（`+5`）**：`inSuddenDeath`, `sdEnabled`, `suddenDeathDmg/2`, `epRegen/2`, `drainHpMax/3`。
2. **自身层 `selfPhase`（`+3`）**：`ownObligationCount/4`, `ownDebuffCount/4`, `ownBuffCount/4`。
3. **逐席公开层 `seatVec`（`+40`）+ `rel`（`+2`）**：
   - `lsKey` 改读 `lastEffSkill || lastSkill`（方案 2，0 新增维）；
   - `cd[S=30]`（全量逐卡冷却 `cooldown[key]/3`）；
   - 整局风格率（`7`）：`rateCat[4]` + `rateReflect` + `ratePierce` + `seenNorm`；
   - 席位拓扑（`3`）：`targetedByCount/4`, `chainCount/4`, `otherMarks/4`；
   - `rel`（`2`）：`hasMyMark`, `myMarkExpiring`。
4. **候选层 `candOf`（`+10`）**：`costHp/2`, `costElec`, `costBoom`, `costFree`, `selfHealEst/4`, `selfBuffLoss/4`, `hitsMyMarkCount/6`, `obeysObligation`, `nextTurnUnlockDelta/5`, `tgtCdCount/4`。

---

## 二、排除实现 bug 与回归证明

- `upgrade-obs6-to-obs7.mjs`（`CN-CS8-GS3` / `ECO-S55Z`）：开局/非镜面差异 40/40 决策点 `max|Δlogits| = 0.000e+0`。
- 中盘抽检（`CN-CS8-GS3-o7` vs `CN-CS8-GS3`，40 局 788 决策点）：`maxDNoEff = 0.000e+0`（786/788 逐位同）；`lastEffSkill !== lastSkill` 仅 `2/788 (0.3%)`。
- 预训练前直打 `CN-o7 vs CN`（`2P long` 200 局）：`89–111`（噪声内）。
- `selftest3`（含浏览器同分 10/10）：两臂数值梯度最坏相对误差均 `0.00e+0`；训练后新列 RMS `6.65e-3 – 8.93e-3`（`max 0.02–0.04`，无爆炸/NaN/死列）。
- 现役 26/26 `obs6` 池包 × 761 决策点在改动前后逐位相等（`badPts = 0`）。

---

## 三、实验 1–2：单 seed 初筛（`2:multi@4,5:multi@8,5:long@4`，零 `holoPen`）

| 对照组 | `O7 vs O6` `2P multi` (`exp 50%`) | `5P multi` (`exp 40%`) | `5P long` (`exp 40%`) | 训练均分 / 废珠率 |
| --- | --- | --- | --- | --- |
| `CN`（4.8k, `lr=5e-5`, s=20263001） | `43.0%±4.9%` | `41.3%±5.6%` | `33.0%±5.3%` | `0.274→0.283` / `95.4%→97.5%` |
| `ECO`（4.8k, `lr=5e-5`, s=20263002） | `70.0%±4.7%` | `33.8%±5.4%` | `41.7%±5.7%` | `0.253→0.260` / `12.7%→14.9%` |
| `CN-HI`（12k, `lr=1.5e-4`, s=20263003） | `76.3%±4.2%` | `52.3%±5.7%` | `52.0%±5.7%` | `0.335→0.327` / `98.2%→97.8%` |
| `ECO-HI`（12k, `lr=1.5e-4`, s=20263004） | `25.6%±4.4%` | `40.6%±5.7%` | `41.2%±5.6%` | `0.282→0.290` / `16.0%→14.5%` |

- Stage-1 真实池桌（HI 4 臂）：`holo` 仍全负（`CN-HI -50%`、`ECO-HI -42.9%`），`ECO-HI` 孤儿符 `12/12 → 25/25`、电珠过期率 `11.6% → 20.6%`。
- 单 seed `2P` 在 `CN-HI` 与 `ECO-HI` 间从 `+26.3pt` 摆到 `-24.4pt`（低 `anchorKlW=0.02` 方差过大）。

---

## 四、实验 3：决定性 3-seed 定向盲区对照（`CN-CS8-GS3`）

配置：**75% `long` 桌**（`2:long@4,5:long@8,5:multi@4`）+ `--holoPen=0.30 --clearW=0.2 --payoffW=0.12`，`8,000` 局/臂，`lr=2e-4 cosine`，`anchorKlW=0.02`，`klCand=0.02`，配对 seed `20263101 / 20263102 / 20263103`（原始输出见 [eval-summary.txt](archive/2026-12-27-obs7-universal-features/eval-summary.txt)）。

| 指标 | 期望/口径 | `obs6` | `obs7` | 结论 |
| --- | --- | --- | --- | --- |
| **H2H `2P long`** | 50% | — | **`26.6% ± 5.1%`** (`19.3/30.5/29.8`) | `obs7` **0/3 输** |
| **H2H `2P multi`** | 50% | — | **`25.2% ± 8.1%`** (`14.3/27.5/33.8`) | `obs7` **0/3 输** |
| **H2H `5P long`** | 40% | — | **`29.5% ± 3.4%`** (`30.3/33.3/25.0`) | `obs7` **0/3 输** |
| **H2H `5P multi`** | 40% | — | **`31.3% ± 2.6%`** (`34.0/32.0/27.8`) | `obs7` **0/3 输** |
| **`vs PARENT` `2P long`** | 越高越好 | `91.9% ± 1.8%` | `83.7% ± 7.0%` | `obs7` **`-8.2pt`** |
| **`vs PARENT` `5P long`** | 越高越好 | `72.3% ± 4.7%` | `68.1% ± 5.2%` | `obs7` **`-4.2pt`** |
| **`vs PARENT` `5P multi`** | 越高越好 | `64.6% ± 1.0%` | `56.6% ± 2.9%` | `obs7` **`-8.1pt`** |
| **训练均净分** | 越高越好 | **`0.3716 ± 0.0102`** | `0.3456 ± 0.0069` | `obs7` **3/3 低（-0.026）** |
| **`critic R²`** | 越高越好 | `0.366 ± 0.038` | `0.345 ± 0.050` | 无提升 |
| **脚本 9 博弈胜率** (1620g) | 越高越好 | `93.6% ± 0.7%` | `94.0% ± 0.3%` | 饱和持平 |
| **`holo` 出手** (脚本 1620g) | 受 `holoPen=0.30` | `0.0` | `0.0` | 两臂同样归零 |
| **`SD WR`** | — | `0.0%` | `0.0%` | 持平（16–25 局） |
| **`FS closure`** | — | `33.3%` (1/3) | `0.0%` (0/1) | 样本极少 |

---

## 五、判定与教训

1. **实验 2 `CN-HI` 单 seed 胜出属随机波动**；扩展到 3 组配对 seed 后信号彻底翻转且一致偏向 `obs6`。
2. **原因判断**：在有限 PPO 样本（8k 局）中，一次性在成熟 `obs6` 底座末尾塞入 `+60` 维 / `+1,048` 新输入参数，对高频决策增益极小、却分散了优化预算并拉低样本效率。
3. **最终裁定**：整体回滚回 `obs6`（保持 `rulesFingerprint = 7da4f9a6` 与双胞胎零分叉）；`obs7` 完整补丁与升级脚本保留在仓内归档区备查，不进现役训练与产品代码。
