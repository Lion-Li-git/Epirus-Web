# RESULTS · 2026-11-30 · 2P legacy / 5P long 专科臂

> 起点：v2.1.59 池（35 枚）。目标：用专用载体补 2P legacy 与 5P long 的困难档短板。全部 scratch，未改池。

## 1. 2P standard（1000 局，替身夺冠越低越好）

| 臂 | 起点 | 2P 替身 | 相对基线 |
|---|---|---:|---:|
| TA-SKILL-ARMOR 基线 | — | 18.4% | — |
| TA-2P-A1 | TA-SKILL-ARMOR, policyHead/cand 1200g | 18.3% | −0.1pt |
| TA-2P-A2 | TA-S2-ARMOR, policyHead/cand 1200g | 19.0% | +0.6pt |
| TA-2P-A3 | TA-SKILL-ARMOR, skillHead 2400g | 18.2% | −0.2pt |
| TK-2P-A1 | TK-TAC-C16, policyHead/cand 1200g | 21.5% | +3.1pt |
| MN-2P-A1 | MN-H2-FIX2, policyHead/cand 1200g | 25.2% | +6.8pt |

结论：2P 专科训练没有把 18.4% 再往下推；最好的 `TA-2P-A3` 只到 18.2%，在噪声内。

## 2. 5P long（300 局/档，替身夺冠越低越好）

| 臂 | 起点 | hard/regular | simple |
|---|---|---:|---:|
| TA-SKILL-ARMOR 基线 | — | 7.3% | 7.3% |
| TA-5L-A1 | TA-SKILL-ARMOR, policyHead/cand 1200g | 10.3% | 7.3% |
| TA-5L-A2 | TA-S2-ARMOR, policyHead/cand 1200g | 8.7% | 9.3% |
| MN-5L-A1 | MN-H2-FIX2, policyHead/cand 1200g | **3.0%** | 4.3% |
| MN-5L-A2 | MN-H2-FIX2 + mine/charge shape | 3.3% | 3.7% |
| MN-5L-A3 | MN-5L-A1 + mine/charge shape | **2.7%** | 3.3% |
| MN-5L-A4 | MN-5L-A3, skillHead + mine:0.20,charge:0.10（1200g） | — | — |

结论：`MN-5L-A3` 的单包 2.7% 比 TA 基线 7.3% 明显好，但 Stage1 总并集 `13/30` 略低于母本 `MN-H2-FIX2`（`win=50.00% / union=14 / mine=17 / charge=10 / waste=82.8%`），且该单包对照中 `hard` 与 `regular` 同值；`v2.1.59` 全池实际 `hard` 为 `1.7%`。实测 Stage 1：`MN-5L-A1` 为 `win=48.42% / union=15 / mine=15(366) / charge=8(58) / waste=86.2%`；`MN-5L-A2` 为 `win=50.50% / union=14 / mine=23(553) / charge=13(156) / waste=84.6%`；`MN-5L-A3` 为 `win=48.75% / union=13 / mine=18(446) / charge=12(89) / waste=76.4%`；`MN-5L-A4` 为 `win=48.83% / union=13 / mine=20(462) / charge=13(95) / waste=77.9%`。

## 3. 当前判断

- `09eda843` 已退役 `--surrogate=legacy`，`2p-rule` 在 5000 局下的池阶梯为 `29.6% / 40.9% / 54.3%`（另一批 `33.1% / 41.1% / 52.4%`，`hard-regular 9.0–13.0σ`）；不再为旧 `2P legacy` 尺专门训练 `2P-specialist`。
- 5P long 的 `MN-5L-A3/A4` 在 `mine/charge` 覆盖（`18/12` 与 `20/13`）及废珠（`76.4% / 77.9%`）上其实已优于母本 `MN-H2-FIX2`（`17/10`，`82.8%`），短板是总并集掉到 `13/30` 且未跑 `promote` / `Arena B` / 人席全链验证，不直接入池。
- 下一步应做“覆盖保留锚 + 多技能闭环”或针对薄弱技能补载体，而不是无约束单模式续训。

未改池、未改权重。