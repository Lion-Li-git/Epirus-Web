# HANDOFF · 2026-12-08 laserEye / 行为风格 / 下午训练臂审计

> 基线：本地 `v2.3.2`（40cdd21d，未推送）；远端/线上仍 `v2.3.0`（54ac68b2，epirus247）。
> 日期：2026-12-08 21:40 CST。池仍 26 枚（hard 13 / soft 13），LEW64-BEAM-C2-PPO 在 soft 带。

## 一、原始目标（不要再跑偏）

- `laserEye` 在 §155 是 **5/26，目标 5，零余量**；5 枚载体：`LEW64-BEAM-C2-PPO 85`、`LEW64-SOFT-KIT 59`、`PFSP-A1-LES2 26`、`V2-FS-CLEAN 14`、`PFSP-C2-CHAIN-P4 1`。
- 原始训练线要的是 **第 6 枚独立 laserEye 载体**，最好带回 `charge` 珠闭环和 `armor`，用来 1 换 1 顶 `V2-E3B-F60-PPO`（soft，近重复 JSD 0.0041），把 5/26 变 6/26。
- **不是**“让 LEW64 入池”：LEW64 已经是 soft 成员；复制它不会增加计数。

## 二、实际池桌读数（B 轴口径）

1 测试席 + N−1 个池成员，product 参数（ε=0），60 局；格式：激光眼出手 / 破防 / 同回合他人打同一目标 / 单独命中。

| 臂 | 5P long | 8P multi | 2P |
|---|---:|---:|---:|
| T1u | 81 / 4 / 6 / 76 | 12 / 0 / 0 / 12 | 0 |
| T1e | 24 / 4 / 1 / 23 | 10 / 3 / 2 / 9 | 0 |
| **LEW64** | **149 / 25 / 12 / 138** | **85 / 8 / 1 / 84** | 0 |

⇒ 实际池桌里 LEW64 是最强激光眼载体；T1u 出手更多但破防只有 4/81；2P 三枚都是 0。

## 三、重要口径更正

- `promote` 的 **1 冠军 + 4 脚本**是**产品代理栏**，不是电脑对战的池成员/B 轴。
- 用固定脚本预测“谁会集火/谁会防御”对实际池桌没有产品意义；之前基于脚本桌的 target preference / 多特征打分结论作废，只保留作产品代理读数。
- 池桌探针：`scratch/probe-laser-pool-table.mjs`；脚本桌探针：`scratch/probe-laser-true-table.mjs`。

## 四、目标模型试跑（池桌）

- 800 局 5P、26,785 个决策；pairwise 目标模型 top-1 **52.8% → 53.1%**（加池成员 one-hot + 2 手历史）；防御 logistic AUC **0.647**。
- 用模型重排激光眼目标：T1e 5P 破防 4→6、LEW64 8P 集火 1→4；但 LEW64 5P 集火 12→6、T1u 5P 集火 6→4。**没有稳定收益，不接产品。**
- 数据/模型：`scratch/collect-pool-decisions.mjs`、`train-pool-target.mjs`、`train-pool-pair.mjs`、`pool-pair-model.json`。

## 五、行为风格问题（Gemini / PFSP 旧结论）

- 当前 26 枚 325 对 JSD：`<0.02` 3 对、`≤0.05` 15 对；最小 `V2-CAN-COMBO ↔ V2-E3B-F60` **0.0041**、`A6W64 ↔ DG-PG2` **0.0082**、`PFSP-A1 ↔ V2-FS` **0.0200**、`LEW64-BEAM ↔ LEW64-SOFT` **0.0223**。
- hard 带同质化：13 枚到质心 L1 0.16–0.24；`ji/gun/sword/reflect/snipe` 占 66%；`laserEye` 等九轴合计 <10%。
- Gemini 的 PFSP 六包诊断：六枚全挤在防御 39–53% / 攻击 14–25% / ジ 28–40%；`B3` 异风格母本把轴拉开（防 31.0 / 攻 21.3 / ジ 41.4），但 2P **91.63%，defreflectgun 15.0%**；`B4/B5` 仍挂 defreflectgun 0。原文结论：**异风格能拉开行为轴，但 2P 的 defreflectgun 跟着掉。**
- `GOAL-2026-11-19` 把 `laserEye/drain/transfer2/ringEcon/ration6b` 列为空轴教师；`PLAN-2026-12-08` 的 L3（TAR9 独立血统）预期高 JSD。
- **仓库里没有“新 laserEye 包替换后 JSD 实测变大”的成功记录**；T1u/T1e 同出 `AB1-C5K-LE-INJ`，不能当多样性证据。

## 六、下午训练臂审计

- `E1/E1c/E2`：训练桌 / `crossFireW`；E2 win 0.3358、珠 94%、爆珠过期 237，但 2P 未过，未入池。
- `T1b–T1o`：围绕 AB1 的 `dmgW/clearW/crossFireW/shapeKey/arenaPool` 扫臂；T1b 场A12.1/墙0、T1e G5 51/55、T1l 墙/场A 挂；均未入池。
- `T1p–T1x`：后续微调；T1u 是唯一接近全绿（2P96.94、场A18.1、珠47.1），T1x polish 无 promote；未入池。
- `T2a–T2h`：armor/miniT/TAR9 rare 注入；T2e PPO laser 0；T2h 梯度预检未过；未入池。
- 结论：下午没有新包入池；留下的是 v2.3.1/v2.3.2 规则/量具改动 + T1u/T1e 诊断产物。

## 七、当前决策与下一步

- **不要**再复制 LEW64、不要再用脚本桌判断池桌目标、不要再用 fieldA/DAgger 绕路。
- 若继续激光眼：必须独立血统 + laserEye/charge/armor + 2P 全过 + JSD 对全池 ≥0.025；顶 `V2-E3B-F60` 或薄票 `PFSP-C2-CHAIN-P4`，不能顶 LEW64。
- 若不做新包：接受 laserEye 5/26 零余量；LEW64 留 soft。
- 本地 `main` ahead 3；远端/线上 v2.3.0；未推送。

## 八、工作区/提交

- 本次提交包含：`FINDING-2026-12-08-lasereye-inference-vs-training.md` 更新；`training/proto2/supfit-gd.mjs` 的 `fieldA` 实验教师（未产品化）。
- `scratch/` 下的探针、数据、T1/T2/T3/T4 臂均为 gitignore 研究产物，不入库。
- 没有改池、没有改版本、没有推送。