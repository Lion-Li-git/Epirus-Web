# PLAN — 后续训练与池优化路线（基于 2026-12-31 外部诊断实测与工具修复）

> 落笔时间：2026-12-31 23:50（GMT+8）｜基线：`v2.4.47 / epirus326 / poolSig=085451be02ef`｜规则指纹 `fp=7da4f9a6`｜池 `24 = hard 12 / soft 12`，`fx-pool1231a`（覆盖 `OK 57 格 / 未达标 3 格（欠 4 票）`，`SOFT 30/30`）。
> 配套记录：本班工具修复明细与验证见 `docs/research/HANDOFF-2026-12-31-night-toolfix.md`；全库 6 种子计划见 `docs/research/PLAN-2026-12-31-overnight-6seed.md`（工具缺陷已修）。
> 本文档是**分析与执行提案记录**；除已提交的工具修复外，下文训练机制改动、池契约改动与入池动作均需按各条标注的门槛/授权执行，不代表已生效。

## 一、实测基线结论（只读诊断已跑出的事实）

1. **引擎与基础栈健康**：`tools/spec-run.mjs` 125/125 通过；`node training/train.mjs --selftest`（selftest2 41 条 + selftest3 + browser-parity）全绿；真 Chrome `tools/smoke.mjs` `SMOKE OK`、JS errors 0；`obs6` 席位向量只给对手「是否有珠」布尔值，未泄漏珠种。
2. **纸面覆盖与单局实战脱节**：用 `training/proto2/game-availability.mjs` 测现役 24 枚（含 `prod=true` 产品 ε 口径）：
   - 24/24 每局非ジ技能种类中位数 `gkMed = 4`（`prod=true` 均值 4.38，产品 ε 仅将均值从 4.17 提到 4.42）；
   - 前 4 技能占非ジ出手平均约 **76%**（最高 `KD-CAN4` 93.2%）；`game-availability` 可得性「家」键平均 2.4 个（hard 2.0），而纸面 `unionArena` 均值 18.7——并集/单局差距扩大到 4–5 倍以上（12-05 为 3.5×）。
   - 根因指向 `docs/METHODOLOGY.md` §155.1 只考核跨局 `coverage>0` 包数、明确不看单局深度与 `av`。
3. **`hard`/`soft` 分带与真实强度及模式严重错位**（用修好的 `tools/arena-6seed-backfill.mjs --recompute-nf` 在临时目录对现役 24 枚实跑 6 种子）：
   - 单种子 `rAllSD` 中位 **8.16pt**（`rShortSD` 12.3pt），6 种子均值 SE 仍约 3.3pt；池中段多组相邻排名差距在 1 个 SE 以内；
   - 跨带倒挂 **17/144 对（11.8%）**：`soft` 的 **`MR-HL-R1` `rAllMean=90.8`（全池第 2，超 10 枚 hard 包）**，且极端偏长程（`rLong=132.3` 全池第 1 vs `rShort=48.6`，差 83.7pt）；`hard` 的 **`GMS-78` `rAllMean=37.9`**，弱于 3 枚 soft 包（`MR-HL-R1` 90.8 / `EH-F65` 62.4 / `FS-CS7-MT2` 51.3）；
   - 行为距离（`tools/pool-behavior-distance.mjs` 真 JSD）：`JSD<0.02 = 0` 对（清零属实），但 `<0.05` 有 **8 对**，且前列含跨带近邻 `GMS-78(hard) ↔ AP4V-80(soft) = 0.0210`、`M4U-55(soft)` 系等——拆 `<0.02` 靠阈值边缘 soup，未真正拉开主力套路。
4. **玩家视角难度分层偏弱**（`tools/probe-diff-ladder.mjs --n=5 --mode=multi --games=600 --pool=1 --seed=77000`）：1 席规则人类替身 vs 4 席同档 AI，夺冠率困难 **12.5%**、普通 **16.7%**、简单 **25.0%**；困难 vs 普通配对差 `-4.17±3.95pt`（仅 2.1σ，600 局下分不开），简单档对人类替身略高于随机基准（20%）。另：本机导入/训练场写入的 `localStorage` 包会压过池退回单包镜像（契约既定裁定，不改逻辑，但玩家易忘清导致难度感知失真）。
5. **训练与产品推理错配（读代码核实）**：
   - PPO rollout `temp` 默认 **0.5**（`ppo-train.mjs`），产品推理 **0.15**（`ui.js`）；产品 `epsMode='soft'` 另有训练 `eps=0` 不跑的软锁/并键规则（`evo.js`）；
   - 多人局 `placeW` 默认 **0** ⇒ 终局奖励退化为 1st-only（第 2 与第 8 同名次收益相同），动作只能靠塑形项激励；
   - `--privCritic` 默认 **0**（价值函数看不到对手隐藏珠信息，现有实验 `critic R²` 仅 ~0.35）；
   - `poolOppPreset=current` 动态读取但只取 `hard` 带（不含 `soft`、不含产品脚本掺席与人席替身）；
   - `econBase` 在打分前物理删除 `charge(ep<2)` / `purify(无状态时)` ⇒ 被删状态上网络对这些键收不到 softmax 负梯度；蒸馏脚本 `RULER` 对 `charge`/`firestorm` 标 `kind='none'` 只看 `cov>0`，不看真闭环。

## 二、建议路线（按优先级与依赖排序）

### Step 0：起跑前准备（零实验预算）
1. **6 种子批按目的选模式**：
   - 只为选包/换带决策 ⇒ 不必等全库 1280 枚（约 2.5–3 小时）；优先跑「现役 24 枚 + 重点候选」的 `--recompute-nf`（含 `nShort/nLong` 齐全校验）。
   - 要翻新全库地图（1047 枚旧指纹对齐 `7da4f9a6`）⇒ 后台直接 `node tools/arena-6seed-backfill.mjs --jobs=12 --recompute-nf`，预留约 3 小时；完成后按 §8 新列名（如 `arR6`）挂图，不覆写 `arR`；判 `rShort` 前必须 `nShort=6`。
2. **池目标改写**：不以清零 T3 超额的 `laserEye/cannon` 第 3 票为硬 KPI；聚焦**补一枚独立、强度达 hard、自带有效 `mine` 的 `hard` 载体**，降低 `hard:mine` 对单一 `GMS-78`（本身偏弱且与 soft 撞脸）的独票依赖。

### 路线 A：修正 PPO 训练目标与部署对齐（代码现成，先跑 4 seed 对照）
- **假设**：PPO 的多人短视刷分与温度软散主要来自 `temp=0.5`、`placeW=0`（默认纯 1st 终局分）与 Critic 缺隐藏信息（`privCritic=0`），而非网络容量。
- **改法（纯 CLI，不改代码）**：从 2 个欠饱和非池底座出发，对照臂 `--temp=0.25 --placeW=0.5 --privCritic=1`，基准臂为同 seed 现行常用配方；每组 **4 个平行 seed**。
- **四把尺同看**：2P 考卷 + `promote --dry`、分模式人类替身胜率（`makeRuleHuman`）、Stage-1 覆盖、单局广度（`game-availability` 的 `prod=true` `gkMed` 与 `top4Share`）。
- **预注册判据**：≥3/4 seed 在名次/人类替身胜率上改善且 2P 不塌、有效票净退化 ≤1，才算机制成立（单 seed 涨点不作数）。
- **对手分布**：`--poolOppFrac` 提到 0.4–0.5 并用 `--poolOppPaths` 显式喂入 `hard + soft` 混编与代表性人席替身（不要只用默认只抽 `hard` 的池）。

### 路线 B：针对「蒸馏洗掉母本键」的窗口掩码蒸馏（需小改 `supfit-gd.mjs`）
- **动机**：TR-I / TR-II 的同 seed 无教师镜像已证旧键磨损来自蒸馏更新本身（非新教师问题），而 `laserEye` 等键标签饥饿在前置攒珠链（§155.3 / §161 已证零先验不能靠纯 RL 塑形硬开）。
- **机制设计**：在 `training/proto2/supfit-gd.mjs` 现有 `condWeight` / 条件覆写骨架上新增可选参数（命名避免与现有 flag 撞车，登记入 `rejectUnknownFlags`）：
  - **窗口内**：仅在目标技能真实有利的状态窗口（如 `myElec>=1` 对 `cannon/laserEye`、本人贴在他人存活席上的 `age<=2` 符咒存在时对 `firestorm`、自身 `purgeSelf` 有效项 `n>=2` 对 `purify`）施加目标教师交叉熵梯度；
  - **窗口外**：不对新教师目标反传，仅保留对冻结母本的 KL/动作一致性锚，锁住母本原技能。
  - **教师选择**：前置链教师优先用会该循环的强包（例如已通过修复后 `selftest3`、现可作梯度训练与蒸馏的长程强包 `MR-HL-R1`）或专门训出的珠循环专家包作 `pack:<路径>` 条件教师。
- 按 AGENTS §1/§2 新增旗标注解、遵守 `knobs.mjs` 规矩；默认不传旗标时走同 seed 双跑验证 `wid` 逐位不变（§17）。
- **对照验收**：与「同 seed 同剂量无窗口掩码蒸馏」镜像比：目标键覆盖净增且非目标原有效票磨损显著小于镜像（目标 ≤1 票），2P/`promote`/人席不新增阻断。

### 路线 C：中期池结构与选拔口径提案（涉及契约，需用户点头）
1. **分模式或角色化池装配**：`ui.js` 的 `poolDrawFor` 目前只按 `tier` 不带 `state.mode` 分带，导致 `MR-HL-R1` 这类 `long` 巨兽 / `multi` 平庸包无处可放。两个提案备选：①保留 24 枚池但按模式给 `bandW`（`long` 偏 `rLong` 强包）；②分带同时参考 `rShort` 与 `rLong` 6 种子双列。改前按 `POOL-CONTRACT` 流程提案并全量重扫受影响阶梯。
2. **单局可玩性纳入候选比较**：把 `prod=true` 的 `gkMed` 与 `top4Share` 列为同等门过候选之间的优先决胜指标（先软尺后议硬闸），逐步扭转 `gkMed=4` 的平台期。
3. **生态位冷启（Quality-Diversity 思路）**：替代「随机根裸冲后硬卡通用门」，给 4–6 个角色位（2P 压制 / 5–8P 集火 / 长程经济 / 防反地雷陷阱等）各配对应桌面分布做带 `placeW` 的 PPO 爬山、多 seed 取优后组池；池多样性来自分工，不再只靠阈值边缘的 `JSD` soup。

## 三、多 agent 并行分工与纪律

| 线 | 工作范围 | 可写文件 | 禁止 |
|---|---|---|---|
| A 线：测量与后台批 | 跑 6 种子 `--recompute-nf` 与只读汇总 | `tools/arena-6seed-backfill` 输出文件、`scratch/` | 池表、`unified.tsv` 的 `arR` 原列、并发 append 其它条件表 |
| B 线：训练机制（`training/`） | 路线 A CLI 对照与路线 B 窗口掩码蒸馏实验 | `training/proto2/supfit-gd.mjs` 及 `training/` 测试、`scratch/arms/` | `js/core/*`、在册池表、绕过 `promote`/`selftest3` |
| C 线：候选预研 | 盘外历史包/候选包里筛带 `mine` 有效票的现货或非外岛近亲 soup，只跑 `--dry` 体检 + `whatif` 预演 | 只读工具输出到 `scratch/` | 直接跑非 `--dry` 的 `promote-champion` 或 `pool-add` |
| 唯一执行口 | 统一把候选送入完整链 | `tools/pool-batch-swap.mjs` 全链 | 任何 `--invite` / `--seat=` 绕闸通道（AGENTS §25–27） |

**禁重证红线（AGENTS §15，开臂前先对账）**：不再开 `obs7` 堆特征（已 3 seed 判负回滚，见 `docs/research/FINDING-2026-12-27-obs7-universal-features.md`）；不单开 `holo` 洗涤（用户裁定收口）；不靠纯 RL `--unlock` 教零覆盖键（§161）；跨盆地大改键道注入与线性 soup 硬解都已有多次败账（见 12-24、12-31 记录），新实验必须带新机制（如窗口掩码或新角色分布）而非只换惩罚剂量。
