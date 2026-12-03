# HANDOFF · 2026-12-03 · 原型制御时机、脚本教师与蒸馏经验

> 本文件记录 v2.2.5 之后的实验，不含产品/池改动。当前 HEAD ce22692d；本文件与训练代码为新增未提交内容。

## 规则与实测基线

- 原型制御：1 ジ、pri 3、自用；挡除地雷/转移伤害外的技能伤害；单次有来源伤害总额 >=3 时按来源反伤；无来源伤害计入总额但不反；激光眼单发无效化；过载炮穿透普通防御但原型制御照挡。
- 1000 局 5P 集火（TFW64-COMBO-PPO）：HP 最高被攻击 43.9%（随机约 25%），EP 最高 34.6%，HP 前二 53.8%，EP 前二 44.9%；focus 目标 HP 最高 31.9%、EP 最高 24.7%。
- 电磁炮是明显前摇：18 次电磁炮全部打当前 HP 最高，11 次也是 EP 最高；但这 18 次里目标一次都没用 proto。

## 对手珠账普查

- 全池没有“零珠浪费 + 电磁炮”的包；唯一 waste=0 的是 TA-H1-S600，但只拿 2 珠、没有电磁炮。
- PG-CN 珠浪费 47.1%，不适合做前摇环境。
- 低浪费电磁炮载体：LES2W64-BEAM-C4-PPO waste 5.5% / railgun 8；PROTW64-ECO 15.2% / railgun 11 / proto 5；LEW64-BEAM-C2-PPO 1.4% / railgun 1。

## PPO 环境训练（均未入池）

| 臂 | 对手 | 结果 |
|---|---|---|
| TFW64-PROTO-A1 | 真实包池 70% | railgun 27，railgunProto 1；proto 覆盖 88 |
| TFW64-PROTO-A2 | PG-CN 80% | railgun 60，railgunProto 0；proto 89；stage1 union 19 |
| TFW64-PROTO-A3 | PG-CN 80% + oppBead 先制奖励 | railgun 24，railgunProto 0；stage1 union 18 |
| TFW64-PROTO-A4 | LES2W64-BEAM-C4-PPO 80% | railgun 63，railgunProto 0；stage1 union 18 |

经验：

1. 只加“对方有珠 → 奖励 proto”会变成常驻 proto，不能绑定到电磁炮那一回合。
2. 电磁炮只有 2 点伤害，proto 能挡但不触发 >=3 的反伤，reflect 奖励对它不生效；只有 blocked 的较小奖励。
3. 观测里只有 hasBead（电/爆不分），这是规则允许的不可观测信息，不应该加特征；场上大多数珠确实是电磁炮，所以用 hasBead 做教师/奖励可以，但不能要求网络区分珠型。
4. 换低浪费对手后 railgun 频次上来了（27→63），但 railgunProto 仍为 0：瓶颈在策略/奖励绑定，不在环境。

## 脚本教师 tauntproto

- 新增在 training/proto2/supfit-gd.mjs：protoThreatPick + tauntprotoPick。
- protoThreatPick：对方有任意珠、过载炮第 3 发循环、或自己 HP/EP 最高且至少两个活敌时选 proto；否则按聚能环优先挑衅；再走 tauntComboPick。
- 6000 组教师标签：挑衅 1858、反弹 689、转移 444、原型制御 337（5.6%）。
- 教师留出（key 蒸馏）：taunt 87%、reflect 83%、proto 61%、transfer 30%。

## 蒸馏失败模式

| 臂 | 目标/段 | 结果 |
|---|---|---|
| TFW64-PROTO-SUP-A1 | objective=key，onlySeg=skillHead | proto 留出 61%，但 1000 局只有 340 个攻击回合/428 次攻击，进攻塌缩；stage1 union 20 但不可用 |
| TFW64-PROTO-SUP-A2 | objective=cand，onlySeg=policyHead | proto 留出 15%、transfer 0%；只训 65 个坐标，教师标签进不去 |

经验：

1. 只蒸 skillHead 会把分布推向 taunt/proto/reflect，进攻端塌缩；覆盖数字会假繁荣。
2. 只蒸 policyHead 又学不进 proto/transfer；两个单头路线都不成立。
3. 下一步必须联合头蒸馏（skillHead + policyHead，或至少 cand+policy），并加“进攻动作占比/攻击回合数”守护指标，防止只防不打。

## 未提交代码

- training/proto2/ppo-train.mjs：新增 --poolOppPaths，可指定单一真实包对手。
- training/proto2/ppo-worker.mjs：proto reflect 奖励按实际反伤量；proto 动作在对方有珠时给先制奖励；ds 记录 oppBead。
- training/proto2/supfit-gd.mjs：新增 tauntproto 教师。

## 当前状态

- 没有改池、没有改产品页面、没有提交。
- 训练候选全部在 scratch/arms；探针在 scratch/audit-2026-12-03。
