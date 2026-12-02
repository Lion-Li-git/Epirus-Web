# RESULTS · 2026-11-30 · TA 场B/2P 候选的 armor-waste 修复

> 起点：`TA-H1-S600`（armor 102 / tank 27）。目标：保留 TA 的 2P/场B 收益，同时把 armor 拉回 ≥101、waste 控住。全部 scratch，未改池。

## 1. 基线

- `TK-TAC-C16`（当前 soft 控制）：win 47.33 / union 17 / tank 26 / armor 101 / waste 33.3% / multi fieldB 1.64 / 2P 替身 44.0%。
- `TA-T1-style`（前一轮）：win 48.25 / union 17 / tank 29 / armor 84 / waste 50% / fieldB 2.19 / 2P 17.0%。

## 2. 修复臂

| 臂 | 做法 | win | union | tank/armor | waste | fieldB | 2P |
|---|---|---:|---:|---|---:|---:|---:|
| TA-T1-ARMOR | T1 剂量 + armor:.30 | 44.50 | 15 | 20/115 | 100% | 1.70 | — |
| TA-T1-ARMOR-MILD | T1 剂量 + armor:.10 | 46.83 | 15 | 24/111 | 0* | 1.65 | — |
| TA-TAIL-ARMOR | 只训 tacBias + armor:.05 | — | 17 | — | — | 1.51 | — |
| TA-POLICY | 只训 policyHead/cand | 43.00 | 20 | 61/80 | 87.2% | 2.65 | — |
| TA-S2-ARMOR | 从 T1-style S2 续训 + armor:.05 | 46.92 | 15 | 35/86 | 0* | 2.17 | **19.9%** |
| TA-SKILL-ARMOR | skillHead-only + armor:.05 | **48.00** | 16 | 25/98 | 0* | 1.97 | **18.4%** |
| TA-SKILL-ARMOR6 | skillHead-only + armor:.06 | 46.67 | 14 | 26/100 | 0* | 1.88 | — |
| TA-SKILL-ARMOR8 | skillHead-only + armor:.08 | 45.75 | 17 | 23/102 | 0* | 1.88 | 38.5% |
| TA-ARMOR-TEACHER | armor 教师蒸馏 skillHead | 44.08 | 14 | 25/102 | 0* | 2.03 | — |
| TA-S1-POLICY | `TA-S1` 只训 `policyHead/cand`（lr5e-4, 1000g） | 47.58 | 16 | 21/100 | 0* | — | — |
| TA-ARMORWINDOW | `seedWindow=armor` + `skillHead + armor:.10`（1000g） | 46.75 | 17 | 27/94 | 66.7% (3/1/2) | — | — |

\* 无可靠珠分母，不能读成“0% 浪费”；`TA-S1-POLICY`（`curse=5`）与 `TA-ARMORWINDOW`（`curse=3`）均未送入 `exam-fb` / 2P 测表。
\*\* 口径提示（AGENTS §8）：表中基线 `TK-TAC-C16` 的 `44.0%` 与实验臂 `17.0%/18.4%/19.9%/38.5%` 并非同一 `2P` 尺——实测 300 局 `rule` 替身下单包 `TAC-AB-TA-SKILL-ARMOR` 为 `81.3%`、`TK-TAC-C16` 为 `92.7%`（`18.x%` 属已退役 `2p-legacy` 量纲，不可直接与 `44.0%` 相减）。

## 3. 判读

- armor 剂量能拉回 armor，但会同步压 2P/win：`.08` 把 armor 拉到 102，2P 却退到 38.5%。
- 最强 2P 是 `TA-S2-ARMOR`（19.9%），但 armor 只有 86。
- 最平衡是 `TA-SKILL-ARMOR`：armor 98、2P 18.4%、fieldB 1.97、win 48.0；仍差 armor 3 格，union 只有 16。
- `TA-POLICY` 把 fieldB 打到 2.65，但 tank 61/armor 80/waste 87%、win 43，不可用。
- armor 教师只产出 70/1200 个藤甲标签、非ジ只有 1 类（一维坍缩），armor 102 但 win 44.08/union14，不可用。
- 没有任何一枚同时满足：armor ≥101、waste ≤45%、fieldB ≥1.8、2P ≤20%。

## 4. 当前结论

TA 的 2P/场B 方向是真的；但 armor 与 2P 在这个配方里是**直接互斥**，不是缺一个超参。
下一轮若继续，应改机制而不是继续扫 armor 权重：
- 从 `TA-SKILL-ARMOR` 出发，冻结 2P 行为，单独用 armor 教师/状态窗补 armor；
- 或把 armor 作为独立候选头/片段，不再和 skillHead 同一梯度预算；
- 在修复前不要送 admission：armor 98 与 current 101 仍有差距。

## 5. 5P long / 2P 口径说明（收尾补注）

- 下午 `09eda843` 已将 `--surrogate=legacy` 正式退役；当前 2P 阶梯唯一尺为 `2p-rule`（v2.1.59 `5000g` 复测 `29.6% / 40.9% / 54.3%` 或 `33.1% / 41.1% / 52.4%`，`hard-regular` 达 `9.0–13.0σ`），`5P long` 阶梯为 `1.7% / 4.0% / 11.0%`。
- 单靠 TA 单包改标量权重无法兼顾 `armor≥101` 与高 `2P/fieldB`；若后续继续 TA，改走机制分担（多载体或头解耦），`--seedWindow=armor` 已并入 `pg-train.mjs` 作可选状态窗保留。

未改池、未改权重。