# FINDING · 2026-12-08 laserEye：推理层有效、训练层学不会的成因与试跑账

> 基线：v2.3.0（54ac68b2，epirus247）→ 本地 v2.3.2（40cdd21d，未推送）。
> 执行：2026-12-08 12:53–19:15 CST。线上仍是 v2.3.0；本地 main ahead 3。

## 一句话结论

**策略已经会“有爆珠→打激光眼”，但不会自己“为了激光眼先蓄爆珠”。** 推理层把爆珠直接喂给它就立刻有效；训练侧 teacher、forceBoom、seedBoom、PPO 加 shape 都只改变了行为策略的数据，没有改变推理时对 charge#elec / charge#boom 的选择。真正缺的是 DAgger/BC 或包级推理规则，不是再换 seed。

## 用户口径（2026-12-08）

- 激光眼**不应该在 2P 使用**：2P 没有第三方集火，破防后无人补刀，首次还要 1 ジ + 爆珠。
- 激光眼的主要价值在 **5 人以上**：击破防御，并看**同回合是否有其他人攻击同一个玩家**；没有集火时破防是低价值的。
- 2P 考卷不能作为 laserEye 的准入判据；应看 5P/8P 的防御命中与集火。

## 〇、下午 v2.3.1/v2.3.2 的修正（覆盖本文件早期的“当前代码”说法）

### v2.3.1（7e2a46b5）

- **撤销产品层 2P 屏蔽**：`policy.js` 已还原到 v2.3.0 逐字节相同；训练侧 2P 弃权/采集屏蔽保留。
  - 依据：池内 4 枚激光眼载体在 2P 只有 0.005–0.06 次/局；屏蔽会把近阈值包 91.56 打到 80.25，纯代价。
- **退掉 `--forceBoom` / `--laserSeedBoom`**：只在训练日志生效、推理 0 次；seedBoom 免费送珠把“自己造珠”从课程删掉。
- **新增 `--crossFireW`（默认 0）**：奖励“激光眼 void 后同回合他人打进该目标的伤害”，封顶 3。
- **量具更正**：先前用 `pickMix` 脚本桌量“破防且被集火”得 6%；**真桌是 31–32%**（5P/8P，60 局）。脚本桌 3–19%，全防守桌 2%。以后不能用 pickMix 判集火。
- **三臂**（同起点 AB1-R、同 seed 9501、6000 局）：

| 臂 | 环境/奖励 | Stage-1 win | 珠闭环 | 爆珠过期 |
|---|---|---:|---:|---:|
| 起点 AB1-R | — | 0.3367 | 90% | 334 |
| E1 | 真桌阵容 | 0.3158 | 89% | 464 |
| E1c | 默认训练桌 | 0.3258 | 89% | 486 |
| **E2** | 真桌 + crossFireW=0.3 | **0.3358** | **94%** | **237** |

⇒ 只换环境无效；环境 + 集火奖励才动。E2 未入池（2P 未过）。

### v2.3.2（40cdd21d）

- **多发激光眼规则**：同回合 k≥2 发打同一有防目标时，只消耗 1 发破防，其余 k−1 发各 1 光伤；破盾/光伤按 k 人均摊，消除座位偏置。规则指纹 91d52371→4306d1be。
- 重认证 bundled champion；战报辅助次数/个人分数；A/B 轴与 26 包新指纹重测。
- A 轴 28 席脚本 **0/28** 出激光眼；B 轴 24 枚联赛锚 **2/24**；现役 26 枚 **25/26 Δ=0**，仅 V2-COMBO2P-ARM-PPO −1.51pt（包内 67.18pt 极差内）。

## 一、Phase A 异源硬注（L1–L4）

目标：从 L1 V2-ARM-CLEAN / L2 V2-MINI-CAN-ARM8 / L3 TAR9W64-FIX / L4 V2-MINE-ARM-PPO 注入 laserEye，做出 laserEye≥10、charge 闭环≥50%、armor>0 且 2P 全过的包。

结果：四条都失败。

| 臂 | 注入标签 | 2P 平均/最差 | 失败点 |
|---|---|---:|---|
| L1c | laserEye 353 / armor 423 | 84.00 / 15.0 | breakdef、reflectspam、defreflectgun |
| L2c | laserEye 439 / armor 5 | 70.63 / 2.5 | 6 格，armor 太薄 |
| L3 | laserEye 326 / armor 638 | 91.31 / 0.0 | 只挂 beadburst 0.0 |
| L4 | laserEye 511 / armor 207 | 72.88 / 0.0 | mix、guardgun、reflectmix、reflecttank、defreflectgun |

补充：

- 计划原配方 teacher2=lasereye 在 L1/L2 上 laserEye 标签 0：母本 rollout 没有爆珠，teacher2 只会蓄爆珠，被 teacher2keys=laserEye 过滤。
- 主教师 lasereye 能出 2645/2663 个标签，但产物只有 3 键（激光眼/ジ/蓄能），是一维空转件。
- 混合教师（主 lasereye + teacher2 母本键道）才有 laserEye+armor；L3 最接近，但 beadburst 0.0 与昨夜 AB6 同格同形态，按止损线不再加剂。

**Phase A 判负；未动池、未改版本。**

## 二、2P 屏蔽 + 8P + forceBoom + seedBoom（历史，已被 v2.3.1 退掉）

1. **2P 屏蔽（训练侧保留，产品侧已撤）**
   - supfit-gd laserPick：2P 直接弃权。
   - ppo-worker 采集：2P 移除 LASER_EYE。
   - js/train/policy.js 的 2P 候选过滤：v2.3.1 已撤销。
2. **8P**
   - L3f 注入：8:multi / 8:long / 5:multi / 5:long / 3:multi。
   - L3f2 PPO：8P 占 72.7% 槽位。
3. **forceBoom + bead 级 shape**
   - 5P+ 无珠强制 charge#boom；决策记录补 bead/target；完整路径强制 idx。
4. **seedBoom 课程**
   - 一半训练局开局给训练席一颗爆珠；另一半无珠 + forceBoom。

### 训练 vs 推理的硬读数

| 臂 | 训练日志 | 正常推理 Stage-1 | 5P/8P 无强制 cross-fire |
|---|---|---|---|
| L3e7 5P forceBoom+shape | shapeHits charge#boom=32087 / laserEye=16286；laser=16286 | **boomGained=0，laserEye=0** | 0 次 |
| L3f2 8P forceBoom | 同上 | **boomGained=0，laserEye=0** | 0 次 |
| L3e8 5P seedBoom=0.5 | shapeHits charge#boom=31204 / laserEye=15472；laser=15472 | **boomGained=0，laserEye=0** | 0 次 |

⇒ 训练期脚手架越强，训练日志 laser 越多；撤掉脚手架，推理仍蓄电珠。训练日志不是目标策略读数。

## 三、推理层规则一加就有效

测试包装层（不改产品）：5P+ 无珠先 charge#boom，再让原策略打；2P 移除 laserEye。以下用 pickMix 脚本桌，**是低估**（真桌 31–32% 集火）。

| 臂 | 5P 激光眼 | 5P 防御命中/其中集火 | 8P 激光眼 | 8P 防御命中/其中集火 |
|---|---:|---:|---:|---:|
| L3f2（8P 训练） | 62 | 18 / 5 | 36 | 13 / 3 |
| L3e7（5P 训练） | 48 | 17 / 3 | 26 | 7 / 1 |
| LEW64-BEAM 对照 | 33 | 9 / 1 | 24 | 9 / 1 |

对照无规则时：L3/L3e7/L3f2 全部 0 次激光眼。

## 四、为什么训练学不会（根因）

1. **on-policy 断层**：forceBoom/seedBoom 是行为策略脚手架；PPO 数据不再完全来自目标策略。强制 idx 不会自动抬起推理时 charge#boom 的概率。
2. **奖励在激光眼，不在蓄爆**：payoff 只对 voided 给奖励；蓄爆收益延迟且被 γ 折扣稀释。
3. **DAgger 分布漂移**：supfit 标签主要在教师状态；学生自访状态里 charge#boom 一致率 0%。
4. **两级候选 + bead 内选择**：charge 有 elec/boom 两个候选；只强化最终 laserEye 不够。
5. **没有集火奖励**：只记“我 void 了防御”，不记“破防后队友打进多少”。

## 五、当前代码改动（v2.3.2 本地，未推送）

- `js/train/policy.js`：**无产品层 2P 屏蔽**（v2.3.1 已还原 v2.3.0）。
- `training/proto2/supfit-gd.mjs`：laserPick 的 2P 弃权；3P+ 才教。
- `training/proto2/ppo-worker.mjs`：2P 采集屏蔽；`--crossFireW` 计集火伤害；多发规则适配。**forceBoom/seedBoom 已删除**。
- `training/proto2/ppo-train.mjs`：`--crossFireW`；forceBoom/laserSeedBoom 已删除。
- `js/core/resolve.js`：v2.3.2 多发激光眼破防/光伤均摊。
- 文档：本文件、Phase A 负结果、PLAN。

## 六、v2.3.2 下的 T1u/T1e 复核（19:1x）

| 臂 | 2P 平均/最差 | Stage1 并集 | 场A 还手 | 珠闭环 | promote dry 阻断 |
|---|---:|---:|---:|---:|---|
| T1u-AB1-GS | 96.94 / 73.75 | 22/30 | **18.1% <20%** | 47.1% 未闭环 | 场A |
| T1e-AB1-WALL | 97.63 / 72.50 | — | **17.1% <20%** | 75.4% 闭环 | 场A |

- T1u G(long)10.39、G4 long30.3、G5 1%/19%（旧账）；T1e G(long)6.88、G5 旧账 51%/55%（v2.3.2 复核未见 G5 阻断行）。
- 两枚 2P gateOk=true，但 promote dry 都因场A 未过；未入池。
- T1u Stage1 产物：scratch/skill-report/T1u-v232.json/T1u-AB1-GS.json。

## 六b、补场A 的三臂（19:2x，全部未入池）

| 臂 | 起点/改动 | 2P 平均/最差 | 场A | 珠闭环 | 判决 |
|---|---|---:|---:|---:|---|
| T3a | T1e + dmgW0.40 / defTax0.03 | 97.19 / 70.00 | 14.4% | 36.2% | 场A 更差 |
| T3b | T1u + aggressive 对手池 | 86.63 / 30.00 | 14.7% | 2.7% | 2P 多格崩 |
| T3c | T1u + dmgW0.30 小步 | 87.63 / 37.50 | 未测 | 未测 | 2P 崩 |

⇒ 补场A 不是 reward 尺度能解决的：T3a 把场A 推到 14.4%，T3b/T3c 直接打坏 2P（tankline 41–46%、heavyfire 36–38%、beadburst 30–48%）。T1u/T1e 本身已在 2P 阈值附近，任何扰动都先掉 2P。

## 六c、DAgger fieldA（T4a/T4b，均未入池）

- 新增 supfit-gd 教师 `--teacher=fieldA`：只在“上一回合至少 3 名对手指向我”的学生态出标签，优先激光眼/电磁炮/枪/剑还手，目标锁集火者；非集火态回落主链。
- T4a（T1u，dagger=2，3300 组）：标签只出 ジ/蓄能/电磁炮 3 类，非ジ 2 类 < labelKindsMin=3，当场拒写。
- T4b（T1u，dagger=1，2500 组，labelKindsMin=2）：产物成功，但标签仍以 ジ/蓄能/电磁炮 为主（狙击枪 1 条）；学生自访留出 53.4%。
- T4b 实测：**2P 46.88%（多格 0%，aggro/balanced/breakdef/combocounter/reflectmix/defreflectgun/beadburst 全挂）**；场A **10.5%**、场B 清场 0.15/局、花珠率 14.4%，全部更差。

⇒ DAgger 方向本身没问题，但这个 fieldA 教师太窄：集火态只教出“蓄电珠→电磁炮”，没有激光眼/枪/剑的多样还手；从 T1u 直接 finetune 40 步就把 2P 打崩。需要更宽的教师（脚本/包）与 2P 约束，不能只按“指向我”出标签。

- T4c（T1u，dagger=1，3000 组，宽攻击顺序 + 2P chain 教师）：标签仍是 ジ/蓄能/电磁炮/枪（枪 1 条），没有剑/激光眼；学生自访留出 **41.8%**。2P **69.94%（aggro/balanced/breakdef/combocounter/beadburst 全 0）**，promote dry false。

⇒ 2P 用了 chain 教师也没保住：DAgger 的集火态标签把整体策略拉去蓄能/电磁炮，2P 先崩。这个教师形状在当前 supfit 机制下不可用。

## 六d、真桌面复核（v2.3.2，1 冠军 + 4 脚本，product ε=0.2 soft）

这是 v2.3.1 要求的真桌口径，不再用 pickMix。读数格式 = 激光眼出手 / 破防 / 同回合他人打同一目标 / 单独命中。

| 臂 | 5P long | 5P multi | 8P long | 8P multi | 2P multi |
|---|---:|---:|---:|---:|---:|
| T1u | 37 / 3 / 3 / 35 | 18 / 4 / 3 / 15 | 40 / 1 / 1 / 39 | 16 / 0 / 0 / 16 | 2 / 0 / 0 / 2 |
| T1e | 27 / 0 / 4 / 25 | 13 / 1 / 1 / 12 | 35 / 0 / 0 / 35 | 13 / 0 / 0 / 13 | 1 / 0 / 0 / 1 |
| LEW64 | 65 / 1 / 2 / 63 | 51 / 1 / 0 / 51 | 63 / 2 / 4 / 60 | 92 / 13 / 3 / 90 | 0 / 0 / 0 / 0 |

结论：**不是“不会出激光眼”**。T1u 5P long 60 局出 37 次、8P long 40 次；但**破防只有 3/37、1/40**，同回合集火也只有 3/37、1/40。真正缺的是**选到“同回合会用防御的人”/“别人也在打的人”**，不是爆珠。

### 目标偏好测试（只在已选激光眼时改目标）

优先选上一回合有防御的集火者，再选上一回合被他人指向的目标：

| 臂 | 5P long 出手/破防/集火 | 8P multi 出手/破防/集火 |
|---|---:|---:|
| T1u | 33 / 1 / 5 | 15 / 1 / 0 |
| T1e | 25 / 0 / 2 | 11 / 0 / 0 |
| LEW64 | 59 / 0 / 1 | 91 / 13 / 5 |

⇒ 用 lastSkill 当“会不会防御”的代理不够：T1u 5P 破防 3→1，集火 3→5，8P 破防 1→1、集火 1→0；没有解决“打错人”。

## 六e、池成员真桌（B轴口径，2026-12-08 20:2x）

**口径更正**：v2.3.1 的 1 冠军 + 4 脚本是**产品代理栏**，不是电脑对战的实际对手。实际 AI 对局是池成员（B 轴）；用脚本桌预测集火对产品没有意义。

读数（60 局，1 测试席 + N−1 池成员，product 参数 ε=0；格式：出手 / 破防 / 同回合他人打同一目标 / 单独命中）：

| 臂 | 5P long | 8P multi | 2P multi |
|---|---:|---:|---:|
| T1u | 81 / 4 / 6 / 76 | 12 / 0 / 0 / 12 | 0 / 0 / 0 / 0 |
| T1e | 24 / 4 / 1 / 23 | 10 / 3 / 2 / 9 | 0 / 0 / 0 / 0 |
| LEW64 | **149 / 25 / 12 / 138** | **85 / 8 / 1 / 84** | 0 / 0 / 0 / 0 |

⇒ 实际池桌里，**LEW64 才是激光眼载体**：5P long 149 次、25 次破防、12 次集火；T1u 出手更多但破防只有 4/81、集火 6/81；T1e 更低。2P 三枚都是 0 次。

⚠️ 之前用脚本 1+4 得到的 T1u 37/3/3、目标偏好、多特征打分，全部只能当**产品代理**，不能当池桌结论；这些实验不再作为激光眼目标模型的依据。

### 池桌目标模型第一版（20:3x）

- 采集：200 局 5P 池成员，6680 个带目标决策；防御率 29.7%，平均集火 0.34 家。
- 防御 logistic：留出 AUC **0.647**；focus 线性模型 MAE **2.39**（信号弱）。
- 用模型给激光眼重排目标后的池桌读数：

| 臂 | 5P long 基线 → 模型 | 8P multi 基线 → 模型 |
|---|---:|---:|
| T1u | 81/4/6 → 74/6/4 | 12/0/0 → 12/0/0 |
| T1e | 24/4/1 → 26/7/1 | 10/3/2 → 10/2/1 |
| LEW64 | 149/25/12 → 157/24/6 | 85/8/1 → 84/8/5 |

⇒ 没有稳定收益：LEW64 5P 集火 12→6（更差），8P 1→5（更好）；T1e 5P 破防 4→7；T1u 破防 4→6、集火 6→4。简单 logistic 的特征/样本不够，不能直接接产品。

### 池桌 pairwise 目标模型（20:4x）

- 800 局 5P 池桌、26,785 个带目标决策；pairwise softmax（目标/对手/关系/聚合特征）留出 top-1 **52.8%**；防御 logistic AUC 仍 **0.647**。
- 用 pair 模型 + 防御模型重排激光眼目标后的池桌读数：

| 臂 | 5P long 基线 → pair | 8P multi 基线 → pair |
|---|---:|---:|
| T1u | 81/4/6 → 79/6/4 | 12/0/0 → 12/0/0 |
| T1e | 24/4/1 → 27/6/1 | 10/3/2 → 10/3/1 |
| LEW64 | 149/25/12 → 152/24/6 | 85/8/1 → 81/9/4 |

⇒ 仍无稳定收益：T1e 5P 破防 4→6、LEW64 8P 集火 1→4，但 LEW64 5P 集火 12→6、T1u 5P 破防 4→6/集火 6→4。模型 top-1 52.8% 只有弱信号，不能接产品。

- 再扩到 800 局、26,785 个决策，加入 **池成员 one-hot + 最近 2 手历史** 后，pairwise top-1 只从 **52.8% → 53.1%**；防御 AUC 仍约 **0.647**。
- 目标模型仍是弱信号：没有把池桌的破防/集火稳定抬起来，不能接产品。

## 七、证据与复现

- 产物：scratch/arms/L3e7-PPO-5P-forceBoom-shape4.bak、L3e8-PPO-5P-curriculum.bak、L3f2-PPO-8P-forceBoom2.bak、T1u-AB1-GS.bak、T1e-AB1-WALL.bak。
- Stage-1：scratch/skill-report/L3e7-PPO.json、L3e8-PPO.json、L3f2-PPO.json、T1u-v232.json。
- cross-fire：scratch/probe-laser-crossfire.mjs；promote 日志：scratch/logs/T1u-promote-v232.log、T1e-promote-v232.log。
- 训练（历史，现已被 v2.3.1 删旗标）：
  ~~~
  node training/proto2/ppo-train.mjs --up=scratch/arms/L3e-TAR9-LE-5P.bak --forceBoom --laserSeedBoom=0.5 --shapeKey=charge#boom:0.50,laserEye:0.30 --arenaShapes=5:multi@4,5:long@4,3:multi@2 ...
  ~~~

## 八、未决 / 下一步

- **T1u/T1e 的场A 是当前唯一硬阻断**；T1u 还差珠闭环。下一步优先补场A（被四席围殴时还手），不是继续换 seed。
- **crossFireW** 已证明“环境+集火奖励”能让 E2 回到起点胜率、闭环 94%、爆珠浪费减半；E2 仍未过 2P，可在 v2.3.2 多发规则下重训。
- **包级推理规则**仍是最稳产品化路线；全局 5P 规则改动面大。
- **DAgger/BC** 是训练侧真正解法；不要再靠 forceBoom/seedBoom。
- 本地 v2.3.1/v2.3.2 未跑 CI、未推送；线上仍 v2.3.0。