# FINDING · 2026-12-08 laserEye：推理层有效、训练层学不会的成因与试跑账

> 基线：v2.3.0（54ac68b2，epirus247），池 26 枚 hard 13 / soft 13，laserEye 5/5 零余量。
> 执行：2026-12-08 12:53–13:45 CST。工作区未提交、未推送；线上仍是 v2.3.0。

## 一句话结论

**策略已经会“有爆珠→打激光眼”，但不会自己“为了激光眼先蓄爆珠”。** 推理层把爆珠直接喂给它就立刻有效；训练侧用 teacher、forceBoom、seedBoom、PPO 加 shape 都只改变了行为策略的数据，没有改变推理时对 charge#elec / charge#boom 的选择。真正缺的是 DAgger/BC 或包级推理规则，不是再换 seed。

## 用户口径（2026-12-08）

- 激光眼**不应该在 2P 使用**：2P 没有第三方集火，破防后无人补刀，首次还要 1 ジ + 爆珠。
- 激光眼的主要价值在 **5 人以上**：击破防御，并看**同回合是否有其他人攻击同一个玩家**；没有集火时破防是低价值的。
- 因此 2P 考卷不能作为 laserEye 的准入判据；应看 5P/8P 的防御命中与集火。

## 一、Phase A 异源硬注（L1–L4）

目标：从 L1 V2-ARM-CLEAN / L2 V2-MINI-CAN-ARM8 / L3 TAR9W64-FIX / L4 V2-MINE-ARM-PPO 注入 laserEye，做出 laserEye≥10、charge 闭环≥50%、armor>0 且 2P 全过的包。

结果：**四条都失败**。

| 臂 | 注入标签 | 2P 平均/最差 | 失败点 |
|---|---|---:|---|
| L1c | laserEye 353 / armor 423 | 84.00 / 15.0 | breakdef、reflectspam、defreflectgun |
| L2c | laserEye 439 / armor 5 | 70.63 / 2.5 | 6 格，armor 太薄 |
| L3 | laserEye 326 / armor 638 | 91.31 / 0.0 | 只挂 beadburst 0.0 |
| L4 | laserEye 511 / armor 207 | 72.88 / 0.0 | mix、guardgun、reflectmix、reflecttank、defreflectgun |

补充：

- 计划原配方 teacher2=lasereye 在 L1/L2 上 **laserEye 标签 0**：母本 rollout 没有爆珠，teacher2 只会蓄爆珠，被 teacher2keys=laserEye 过滤。
- 主教师 lasereye 能出 2645/2663 个标签，但产物只有 3 键（激光眼/ジ/蓄能），是一维空转件。
- 混合教师（主 lasereye + teacher2 母本键道）才有 laserEye+armor；L3 是最接近的，但 beadburst 0.0 与昨夜 AB6 同格同形态，按止损线不再加剂。

**Phase A 判负；未动池、未改版本。**

## 二、2P 屏蔽 + 8P + forceBoom + seedBoom

按用户令改了训练：

1. **2P 屏蔽**
   - supfit-gd 的 laserPick：2P 直接弃权，不生成激光眼/爆珠标签。
   - ppo-worker 采集：2P 从候选移除 LASER_EYE。
   - js/train/policy.js candidatesFor：2P 候选层移除 LASER_EYE（产品/训练共用）。

2. **8P**
   - L3f 注入：8:multi / 8:long / 5:multi / 5:long / 3:multi。
   - L3f2 PPO：8P 占 72.7% 槽位。

3. **forceBoom + bead 级 shape**
   - 新增 --forceBoom：5P+ 无爆珠/电珠时强制选中 charge#boom。
   - 修了两个真实断点：
     - ppo-worker 决策记录原先只存 key，不存 bead ⇒ shapeKey=charge#boom 永远命不中；
     - 强制候选被记成 push=1 ⇒ shape 阶段整条跳过。
   - 修法：记录 {key, bead, target, target2}；在完整决策路径上强制 idx 指向 charge#boom，保留 hctx/feat16。

4. **课程 seedBoom**
   - ppo-worker 新增 laserSeedBoom：按比例给训练席开局一颗爆珠，先学“有珠→激光眼”；另一半局无珠，配合 forceBoom。
   - ppo-train 新增 --laserSeedBoom 并写入配置快照。

### 训练 vs 推理的硬读数

| 臂 | 训练日志 | 正常推理 Stage-1 | 5P/8P 无强制 cross-fire |
|---|---|---|---|
| L3e7 5P forceBoom+shape | shapeHits charge#boom=32087 / laserEye=16286；laser=16286 | **boomGained=0，laserEye=0** | 0 次 |
| L3f2 8P forceBoom | 同上 | **boomGained=0，laserEye=0** | 0 次 |
| L3e8 5P seedBoom=0.5 | shapeHits charge#boom=31204 / laserEye=15472；laser=15472 | **boomGained=0，laserEye=0** | 0 次 |

⇒ 训练期脚手架越强，训练日志的 laser 越多；撤掉脚手架，推理仍蓄电珠。**训练日志不是目标策略读数。**

## 三、推理层规则一加就有效

测试包装层（不改产品）：5P+ 无珠时先 charge#boom，再让原策略打；2P 移除 laserEye。

| 臂 | 5P 激光眼 | 5P 防御命中/其中集火 | 8P 激光眼 | 8P 防御命中/其中集火 |
|---|---:|---:|---:|---:|
| L3f2（8P 训练） | 62 | 18 / 5 | 36 | 13 / 3 |
| L3e7（5P 训练） | 48 | 17 / 3 | 26 | 7 / 1 |
| LEW64-BEAM 对照 | 33 | 9 / 1 | 24 | 9 / 1 |

对照无规则时：L3/L3e7/L3f2 全部 **0 次激光眼**。

这说明：

- 策略的“有爆珠→激光眼”条件动作是会的；
- 缺的是“无珠时先蓄爆”的前置动作；
- 推理层直接跳过“学前置动作”，所以立刻有效。

## 四、为什么训练学不会（根因）

1. **on-policy 断层**：forceBoom/seedBoom 是行为策略脚手架；PPO 数据不再完全来自当前目标策略。强制 idx 不会自动把推理时的 charge#boom 概率抬起来。
2. **奖励在激光眼，不在蓄爆**：payoff 只对 voided 给奖励；蓄爆的收益延迟且被 γ 折扣稀释，短视动作（ジ/攻击/防御）占优。
3. **DAgger 分布漂移**：supfit 标签主要在教师状态；学生自访状态里 charge#boom 一致率 0%，教师没在这些“无珠学生状态”上反复标“先蓄爆”。
4. **两级候选 + bead 内选择**：charge 有 elec/boom 两个候选；要先把第一层（选 charge）和第二层（选 boom）都推起来，只强化最终 laserEye 不够。
5. **没有集火奖励**：当前只记“我 void 了防御”，不记“破防后队友打进多少”，策略没有动力等其他人也打同一目标。

## 五、代码改动（工作区，未提交）

- js/train/policy.js：2P 候选层移除 LASER_EYE。
- training/proto2/supfit-gd.mjs：laserPick 的 2P 弃权；3P+ 才教；3P+ 优先选上一回合有他人指向的防御席。
- training/proto2/ppo-worker.mjs：
  - 2P 候选屏蔽 LASER_EYE；
  - FORCE_BOOM（5P+ 无珠先蓄爆）；
  - rec 带 bead/target；完整路径强制 idx；
  - laserSeedBoom 课程（oneGameN seedState）。
- training/proto2/ppo-train.mjs：新增 --forceBoom / --laserSeedBoom，写入 envOpts 与 SNAP_KEYS。
- 未改产品 5P 规则；2P 产品候选过滤已落 policy.js。

## 六、证据与复现

- 产物：scratch/arms/L3e7-PPO-5P-forceBoom-shape4.bak、L3e8-PPO-5P-curriculum.bak、L3f2-PPO-8P-forceBoom2.bak。
- Stage-1：scratch/skill-report/L3e7-PPO.json、L3e8-PPO.json、L3f2-PPO.json。
- 5P/8P cross-fire：scratch/probe-laser-crossfire.mjs。
- 训练：
  ~~~
  node training/proto2/ppo-train.mjs --up=scratch/arms/L3e-TAR9-LE-5P.bak --forceBoom --laserSeedBoom=0.5 --shapeKey=charge#boom:0.50,laserEye:0.30 --arenaShapes=5:multi@4,5:long@4,3:multi@2 ...
  ~~~
- 推理测试包装：probe 的 forceBoom 模式（无珠先 charge#boom）。

## 七、未决 / 下一步

- **包级推理规则**（推荐）：只给新 laserEye 包启用“5P+ 无珠先蓄爆”，现役 26 枚不动；需给包一个显式标记，并跑 5P/8P cross-fire 验收。
- **全局 5P 规则**：所有 AI 都先蓄爆；改动面大，需重跑阶梯/Arena。
- **DAgger/BC**：真正训练侧解法；让学生自访无珠状态，教师标 charge#boom，再训。
- 2P 产品候选过滤（policy.js）尚未跑完整 smoke/battle/门禁。
- 未动池、未改版本、未提交、未推送；线上仍 v2.3.0。
