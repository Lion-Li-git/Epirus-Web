# FINDING · 2026-12-12 P1 实测：P38 边际防御消融、CMINE 8P 分布修复与 `hctx` 威胁辅助头证伪

> 一句话：**三件事给出明确分叉结论**——① `Z0-P38-REFLECT` 在 `8P multi` 偏弱不是「零威胁白防」，而是 `maxOppEp≤1` 低威胁态高频出 `reflect`（候选重归一化去掉后两 seed 稳定 `+6.9/+7.4pt`）；② `CMINE` 从 `INJ` 追加 `8:multi@1,8:long@1` 即可将 8P 从 `22–28` 拉回 `53–57`（地雷增 5–7×），但 `2P reflectmix` 与 `8P` 在共享权重下存在拉锯；③ 对 `obs6` 共享瓶颈 `hctx` 加 `--auxThreatW=0.15` 虽抬高 `AUC(hctx→blk)`，却因拉动共享坐标系而显著伤害 8P 实打名次（已回滚，补丁留仓外/scratch）。

## 一、历史作弊教师账对照（避免重证已有结论）

- [`ORACLE-TEACHER-2026-11-02-ds.md`](archive/2026-12-02-doc-sweep/ORACLE-TEACHER-2026-11-02-ds.md) 与 [`WHY-DEFENSE-2026-11-03-ds.md`](archive/2026-11-06-doc-sweep/WHY-DEFENSE-2026-11-03-ds.md) 已证明：在同时出招规则下，**事后先知 `--teacher=oracleDef` 直接做动作级监督蒸馏**会因公开特征精确率仅 ~10% 而塌向「99% 全防」或「全不防」（原「+7.1pt / 0.8 手」gate 为误留作弊条件所致，去掉后回落 92% 白防）。
- 本轮不再重跑动作级 `oracleDef` 模仿，改探两条新假设：**（A）P38 候选重归一化边际消融**；**（B）只给 `obs6` 的 `hctx` 加训练期 BCE 辅助头（`--auxThreatW`），动作仍全权交由 PPO 优势决策**。

## 二、`Z0-P38-REFLECT` 候选重归一化边际价值消融

脚本：[`p38-cand-renorm.mjs`](../../scratch/p0-seat-np/p38-cand-renorm.mjs)（禁用特定候选后按策略自身概率重归一化 softmax，200 局/格，混合档真池 `ε=0.1`）：

| 消融条件 | 5P multi（s4242） | 8P multi（s4242 / s4243） | 8P long（s4242 / s4243） |
|---|---:|---:|---:|
| `base` | 29.5 | 30.8 / 33.6 | 58.7 / 54.3 |
| `noPassiveSafe`（`maxOppEp=0` 禁 6 防） | 28.8 (`−0.8±2.6`) | 30.2 (`−0.6±1.4`) | 58.2 (`−0.4±2.3`) |
| `noGuardSafe`（`maxOppEp=0` 禁 `guard/reflect`） | 28.3 (`−1.3±2.5`) | 30.2 (`−0.6±1.3`) | 58.7 (`+0.1±2.3`) |
| **`noReflectLow`（`maxOppEp≤1` 禁 `reflect`）** | 26.1 (`−4.0±5.4`) | **37.7 (`+6.9±5.3`) / 40.8 (`+7.4±4.8`)** | 54.2 (`−4.6±5.3`) / 53.8 (`−0.3±4.9`) |
| `noReflectAll`（全禁 `reflect`） | 22.8 (`−6.6±6.0`) | 28.8 (`−1.9±6.6`) | **41.4 (`−17.5±5.7`)** |
| `noGuardAll`（全禁 `guard/reflect`） | 22.0 (`−7.3±6.1`) | 26.6 (`−4.1±6.6`) | **32.2 (`−26.1±5.6`)** |
| `noBaguaAll`（全禁 `bagua`） | 31.1 (`+1.4±5.0`) | 33.5 (`+2.7±4.5`) | 59.7 (`+1.2±5.0`) |

判读：
1. 去掉「无人付得起攻击时的白防」（`noPassiveSafe` / `noGuardSafe`）收益为 **0（−0.4～−1.3pt）**，再次证实白防本身不是 P38 弱的原因。
2. `reflect` 与 `guard` 对 `8P long` 是实打实的硬支撑（`−17.5 / −26.1pt`），问题只出在 **`8P multi` 对 `maxOppEp≤1` 也高频出 `reflect`**（两 seed 均涨 `+6.9 / +7.4pt`）。

## 三、CMINE `INJ` 8P 分布配对臂与 `2P ↔ 8P` 拉锯

全部同自 `scratch/arms/C-PFSP-C1-CANMINE-INJ.bak`（`ppo-train`、`workers=8`、`payoffW=0.42`、`wastePen=0.12`、`pfsp=1`、`seed=9101`，评测两 seed `4242/4243 × 200 局`）：

| 臂 | 桌形配方 | 2P 考卷（40g） | 5P multi / long | 8P multi（s4242 / s4243） | 8P long（s4242 / s4243） | 8P 雷/局 |
|---|---|---|---:|---:|---:|---:|
| `INJ`（父代） | — | — | 55.7–57.6 / 53.5–54.9 | 30.6 / 30.3 | 49.9 / 47.1 | 0.04–0.14 |
| `CMINE-8P-CTRL` | `2:m@3,5:m@3,5:l@4`（0% 8P） | **97.06%（20/20 过）** | 55.3–56.5 / 51.0–56.0 | 22.5 / 24.5 | 27.7 / 24.4 | 0.03–0.04 |
| **`CMINE-8P-ADD8`** | `+8:m@1,8:l@1`（16.7% 8P，25% 2P） | 90.69%（`reflectmix 0%`） | **55.6–59.3 / 53.3–57.5** | **57.2 / 53.6** | **53.9 / 52.9** | **0.20–0.28** |
| `CMINE-8P-ADD8B` | `2:m@4` 提 2P（15.4% 8P，30.8% 2P） | **96.31%（20/20 过）** | 55.4–57.x / 55.6 | 25.0（s4243） | 24.5（s4243） | 0.05 |
| `CMINE-8P-ADD8-P2K` | 自 `ADD8` 强锚定续训 2k（`seed=9102`） | 92.12%（`reflectmix 0%`） | 53.4 / 58.6 | 28.8（s4242） | 46.2（s4242） | 0.14 |

配对关键差：
- `ADD8 − CTRL`：**`8P multi +34.6±5.7 / +29.0±6.0pt`**、**`8P long +26.3±6.2 / +28.5±5.6pt`**；且相对 `INJ` 也净赚 `8P multi +26.6±6.4 / +23.4±6.0pt`、`8P long +4.1±6.3 / +5.6±6.2pt`，`promote --dry` 8/8 全绿（5P `59.4%`），`focusRatio` 从 `1.53–1.94` 降至 `0.79–0.90`。
- 但只要 PFSP 在 `2:multi` 上强刷回 `reflectmix`（`ADD8B` 训中升至 `71%`、考卷 `90%`），同组共享参数上的 `8P` 地雷与生存行为即退回 `24–25`。

## 四、`obs6` 威胁可预测性诊断与 `--auxThreatW=0.15` 证伪（已回滚）

1. **前置表示诊断**（[`obs6-threat-probe.mjs`](../../scratch/p0-seat-np/obs6-threat-probe.mjs)，8P 混合档真池，70/30 留出）：
   - `Z0-P38-REFLECT` 的 64 维 `hctx` 已能较强预测「可格挡攻击命中」（`multi AUC=0.798`、`long AUC=0.690`）；
   - `V2-ARM-CLEAN` 与 `CMINE-8P-ADD8` 的 `hctx` 对可格挡攻击近乎盲区（`multi AUC(hctx→blk)=0.515 / 0.500`），且低于显式 10 维公开特征基线（`0.652 / 0.625`）。
2. **默认路径逐位校验**：先按 `§17` 用 `CMINE-8P-ADD8` 同配方（`--auxThreatW=0`）复跑 `seed=9101` 6,000 局，与改前产物 `wid` 逐位相等（`b7c925e0d0c01535 === b7c925e0d0c01535`）。
3. **`--auxThreatW=0.15` 严格同 seed 对照**（给 `hctx` 接两维训练期 BCE 辅助头预测「可格挡 / 穿透」被攻）：
   - **表征指标确实涨了**：`ARM` `AUC(hctx→blk)` `multi 0.621→0.691`、`long 0.521→0.592`；`CMINE` `multi 0.500→0.662`、`long 0.560→0.637`。
   - **但真实对局与防御时机全部恶化（两系同负）**：

| 对照 | 2P multi Δ | 5P multi Δ | 8P multi Δ | 8P long Δ | 关键行为变化 |
|---|---:|---:|---:|---:|---|
| `ARMCLEAN-8P-THR − BASE`（s9201） | +0.5 / −1.5 | +1.3 / +1.6 | −3.5 / +2.8 | **−5.5±4.9 / −9.0±5.6** | `8P long` 防时 `18.6/21.1→15.6/12.7`，2P 倍差 `2.09/2.05→1.80/1.61` |
| `CMINE-8P-ADD8-THR − ADD8`（s9101） | −9.1 / +1.0 | −2.8 / −5.7 | **−34.5±5.6 / −28.4±5.8** | **−26.0±6.2 / −23.0±6.3** | `8P` 防率 `12.9/13.5%→6.2/6.7%`，`focusRatio 0.79/0.9→1.89/1.77` |

4. **结论与代码处置**：`hctx` 是 `policyHead`、`cand` 与 `Critic` 共用的 64 维瓶颈，训练期直接往 `hctx` 注入强 BCE 辅助梯度会旋转特征坐标并冲刷既有策略表征。已用 `git checkout` 回滚 `pg-lib.mjs` / `ppo-worker.mjs` / `ppo-train.mjs`（实验补丁留 [`aux-threat-head.patch`](../../scratch/p0-seat-np/aux-threat-head.patch)），`training/train.mjs --selftest` 恢复全绿。

## 五、后续实验建议（基于今日实证更新）

1. **不再往 `hctx` 上挂强 BCE 辅助头**；若还要给模型显式威胁信号，要么走**冻结已有底座、仅旁路/门控或 Critic 独立拟合**（不旋转 `policyHead/cand` 共用基），要么先从行为层修 `P38` 的 `maxOppEp≤1` `reflect`。
2. **`Z0-P38-REFLECT` 优先测试无辅助头的针对性微调**：从 `P38`（或 `P31`）起在 `8P multi + 5P` 分布下做轻量负向塑形或条件奖励（压低 `maxOppEp≤1` 无谓 `reflect`），保留 `8P long` 54+，验证能否把 `8P multi` 拉到 38+ 而不损 `seatKill=0`。
3. **解决 `CMINE` 的 `2P reflectmix` vs `8P` 冲突**：`CMINE-8P-ADD8` 已证明 8P 可拿 53–57 且地雷真用起来；若需进统一池，后续尝试 `CMINE-8P-ADD8` 起用 **2P `reflectmix` 少量蒸馏（`supfit-gd --teacher2Shapes=2:multi` 或 `--freezeBaseCand` 扩容/局部分支）**，避免 PFSP 在全局参数上把 8P 地雷刷没。
4. **池当前仍不动**：`CMINE-8P-ADD8` 因 `2P reflectmix=0%` 未过 2P 门暂不入池，留作下一步 `2P/8P` 解耦实验起点；`V2-ARM-CLEAN` 在本轮 `probe-seat-np` 两 seed 复测下 `5P 55–57 / 8P 54–56` 稳定健康，暂无需替换。
