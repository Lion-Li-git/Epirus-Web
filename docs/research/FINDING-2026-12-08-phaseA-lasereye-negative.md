# FINDING · 2026-12-08 Phase A「异源硬注 laserEye」判负

> 基线：v2.3.0（54ac68b2），池 26 枚 hard 13 / soft 13，§155 十项达标，laserEye 5/5（零余量）。
> 执行时间：2026-12-08 12:53–13:10 CST。
> 目标：按 PLAN-2026-12-08-next-phase.md Phase A，从 L1–L4 异源母本注入 laserEye + 爆珠，做出 laserEye≥10、charge 闭环≥50%、armor>0 且 2P 20 基准严格 >50% 的新包，1 换 1 顶 V2-E3B-F60-PPO。

## 一、结论先行

**L1–L4 四条异源母本都没有做出可入池的 laserEye 包。** 最接近的是 L3 TAR9W64-FIX：2P 平均 **91.31%**，19/20 格 ≥62.5%，但 **beadburst 0.0%**，按严格 >50% 不过；继续叠定向剂量在昨夜 AB6 已证无效，按预登记止损线不再加剂。

⇒ **Phase A 的「异源硬注」路线判负；本轮不动池、不改版本、不提交产物。laserEye 仍是 5/5 零余量。**

## 二、四组实验与结果

### A. 计划原配方 --teacher2=lasereye（L1/L2）
- 结果：**laserEye 标签 = 0**，无产物（--labelSupportMin=25 响亮拒写）。
- 原因：L1/L2 的 rollout 里没有爆珠；teacher2 在无爆珠时只会蓄爆珠，而 --teacher2keys=laserEye 把蓄能标签过滤掉 ⇒ 采集里没有激光眼。
- 附带发现：同一条 --labelSupportMin=25 还会被母本自带的稀有键（L1 挑衅1、L2 天火1）触发；它不是“只查 laserEye”的闸。

### B. 主教师 lasereye（L1b/L2b）
- 标签：L1b laserEye 2645、L2b 2663，过支持数。
- 但产物只有 **3 键**（激光眼/ジ/蓄能），非ジ 2 类，学生自访留出 L1b 28.9%；属一维空转件，未进入 PPO。

### C. 混合教师（主 lasereye + teacher2 母本键道，teacher2frac=0.8）
- **L1c**（teacher2 = armor/tank/proto）：laserEye 353、armor 423、tank 201、proto 146、蓄能 1811，非ジ 5 类。
- **L2c**（teacher2 = cannon/miniT/armor）：laserEye 439、cannon 448、蓄能 2308、armor 5，非ジ 5 类（armor 极薄）。
- **L3**（TAR9W64-FIX，teacher2 = armor/tank/proto）：laserEye 326、armor 638、tank 230、蓄能 1380，非ジ 4 类。
- **L4**（V2-MINE-ARM-PPO，teacher2 = armor/tank/mine）：laserEye 511、armor 207、mine 117、tank 113、蓄能 2692，非ジ 5 类。

四枚都进入 6000 局 PPO（--wastePen=0.12，通用回血，未叠加第二剂）。

### D. 2P 考卷（20 基准 × 40 局，严格 >50%）

| 臂 | 平均 | 最差 | 挂掉的格 |
|---|---:|---:|---|
| L1c PPO | 84.00% | 15.0% | breakdef 15 / reflectspam 40 / defreflectgun 25 |
| L2c PPO | 70.63% | 2.5% | aggro / balanced / breakdef / combocounter / beadburst 等 6 格 |
| **L3 PPO** | **91.31%** | **0.0%** | **beadburst 0.0**（其余 19 格 ≥62.5） |
| L4 PPO | 72.88% | 0.0% | mix 46.3 / guardgun 10 / reflectmix 0 / reflecttank 16.3 / defreflectgun 13.8 |

- L1c/L2c 的**注入产物本身**更差（2P 平均 40.4% / 51.8%），PPO 只是把一部分格拉回来，没有改变结构。
- L3 是唯一“只剩一格”的臂，但 beadburst 0.0 与昨夜 AB6 是同一格、同一形态；AB6 已证加定向剂量纹丝不动。
- L4 在 reflect 系多格塌陷，比 L3 更远。

## 三、为什么不再加臂

1. 计划预登记止损线：**2P 任意 0.0% ⇒ 结构性被克，弃臂，禁止叠第二剂**。L3 撞的正是这条。
2. 昨夜 AB1/AB3/AB5/AB6/AB7 五臂已反复证明：laserEye 注入能买键、能带珠票，但过不了 2P 的固定原型格（尤其 beadburst）；本班 L1–L4 是同一结论的**第六到第九个独立证据**。
3. 继续换 seed/加剂量只会重复 AGENTS §15 的“重证已有结论”；换母本到现役 laserEye 载体又会变成近重复（5 枚载体中 4 枚持闭环票，顶谁赔票）。

## 四、下一步建议（不在本笔执行）

- **优先 P-2**：2P 考卷锚表尾追加“laserEye/爆珠流”原型，允许新套路过门；这是唯一能同时保留新行为与严格门的结构改动，但属 §10 在册锚，需用户点头。
- 或者**保留 laserEye 5/5 不动**：目标已达标，零余量是风险但不是当前故障；先把 Phase B 的 #1 近重复（V2-CAN-COMBO ↔ V2-E3B-F60，JSD 0.0041）用现成异源包处理，成本更低。
- 不建议再跑“异源硬注 laserEye”第六个母本；除非先改考卷或先证明某个母本在 2P 的 beadburst 格 >50%。

## 五、证据与复现

- 产物：scratch/arms/L1c-V2-ARM-CLEAN-LE-HYB.bak、L2c-V2-MINI-CAN-ARM8-LE-HYB.bak、L3-TAR9-LE-HYB.bak、L4-V2-MINE-ARM-LE-HYB.bak 及对应 *-PPO-*.bak。
- Stage-1：scratch/skill-report/L1c-PPO.json、L2c-PPO.json、L3-PPO.json、L4-PPO.json（各自子目录内 JSON）。
- 2P：node tools/promote-champion2p.mjs --pack=<bak> --games=40 --json。
- 注入：node training/proto2/supfit-gd.mjs --up=<母本> --teacher=lasereye --teacher2="pack:<母本>" --teacher2keys=... --teacher2frac=0.8 --labelKindsMin=3 ...。
- 回血：node training/proto2/ppo-train.mjs --up=<注入产物> --games=6000 --workers=8 ...。

## 六、实际使用复核（12-08 13:3x）

- **最终 PPO 产物根本没有用出激光眼**：四枚 Stage-1 的 `bead.boomGained = 0`，`coverage.laserEye` 为 0/未登记；L2 仅记录到 2 次（8P 连用），L1/L3/L4 为 0。
- **注入产物也一样**：L3-INJ / L4-INJ 的 Stage-1 仍是 `boomGained = 0`，说明标签里有激光眼、但学生自访从未蓄爆珠；`charge#boom#boom 0%` 与日志一致。
- **5P 实测（30 局 multi，1 席候选 + 4 席 pickMix）**：
  - L3-PPO：激光眼 **0 次**；L4-PPO：**0 次**。
  - 现役载体 LEW64-BEAM-C2-PPO：22 次；其中命中防御席 **7 次**、非防御席 15 次；**同回合同目标还有其他攻击的只有 6/22（27%）**，单独使用 16/22；**防御命中里只有 1/7 有同回合他人集火**（6/7 是 solo），cross-fire 共 5 点他人伤害、3 次击杀。
- 结论：**这批训练产物的 laserEye 使用无效——不是“用得差”，而是基本没用出来**；现役最厚的 LEW64-BEAM 会使用，但多数也是单独打，不是用户要的“5P 击破防御 + 其他人同时集火同一目标”。

