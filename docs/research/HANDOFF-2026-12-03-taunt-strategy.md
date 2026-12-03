# HANDOFF · 2026-12-03 · 挑衅/转移连招与 EP 阻塞

> 本文件只记录现状，不包含提交。HEAD bd568c08（v2.2.3）；工作区只有两处未提交的训练代码修改。

## 用户给出的策略（2026-12-03）

- 挑衅最优先目标是正在用聚能环的包；其余目标按情况选择。
- 挑衅使用时检查被挑衅者该回合结束时的 EP：
  - EP=0：不需要连招，对方无法攻击，必然被挑衅扣血；
  - EP=1：只能用枪，选择免费的反弹；
  - EP>=2：才考虑转移伤害 / 小雷 / 原型制御；
  - 小雷可以无效对方攻击技能，使对方必然被挑衅扣血；
  - 自己 EP 不够 2：用原型制御保证防住。
- 挑衅 2 费 + 转移 2 费 = 下一回合连招需要 4 EP；当前池大量决策只有 0–1 EP，所以转伤在策略上不可达。

## 已做实验

| 臂 | 做法 | 结果 |
|---|---|---|
| TA-CLUSTER-A1/A2 | 从 TA-H1 起，armor+tank+taunt，PPO | taunt 0；搭配错误（taunt 应配 transfer/proto） |
| TN-CONTROL-A1 | 从 TN-PPO-P2 起，PPO unlock=proto,transfer，3000 局 | union18，taunt31，transfer/proto 0 |
| TN-CONTROL-PPO-A1 | 同上，加直接 reward，unlock=taunt,transfer,proto | taunt61，transfer/proto 0 |
| TN-CONTROL-PPO-A2 | 修 transfer unlock 条件后重跑 | taunt50，transfer/proto 0 |
| TN-CONTROL-SUP-A1 | supfit：TN 主教师 + PROTW64(proto) + TM-S5(transfer) | taunt99，transfer0，proto0；transfer 标签 675、proto 6 |
| TN-CONTROL-SUP-A2b | supfit objective=cand，2400 组 | 终局=起点；transfer0/proto0（1433 transfer 标签也没学进去） |
| TN-CONTROL-SUP-A3/A3b | supfit policyHead | 教师调度饥饿；policyHead 9 分钟无步进，已 kill |
| TN-TAUNT-R6T-SMOKE/2 | ration6t 教师，600 组，EP 门 | 标签：挑衅 138–147、原型制御 195–202；transfer/miniT 0；冒烟挑衅 79 |

## EP 实测

- 规则：挑衅 2 EP，转移伤害 2 EP，连招需要 4 EP。
- TN-PPO-P2 5P eval（40 局）：
  - 最大 EP = 7；决策时 EP 2–4 占 14.8%，EP>=3 占 1.0%；
  - cost>=3 出手 0.4%；
  - 挑衅出手 1370 次（4.0%）；
  - transfer 仍 0（单卡 2 费可出，但 4 费连招窗口不存在）。
- promote-TN-PPO-P2.txt：最大 EP 3，花珠率 0%，珠经济未闭环。

## 已找回的挑衅资产/策略

- docs/artifacts/nov21-taunt-dsp0b.bak：taunt 95/120，ArenaB +17.92pt。
- docs/artifacts/TN-S5.bak：taunt37/jin21，win 42.83%。
- docs/artifacts/TN-S2.bak：最大 EP 6，珠经济闭环。
- docs/artifacts/TN-PPO-6K.bak / TN-PPO-P2.bak：TN PPO 版；P2 最大 EP3。
- 策略代码在 training/proto2/supfit-gd.mjs：
  - tauntPick：聚能环目标优先 + EP 门；
  - tauntComboPick：EP0 不接、EP1 反弹、EP>=2 转伤/小雷/制御；自己 EP<2 制御；
  - DOSE6 增加 miniT:2；ration6Pick 投资块优先聚能环。

## 未提交修改

- training/proto2/ppo-worker.mjs：
  - UNLOCK_ALL 加 taunt/transfer；
  - taunt/transfer unlock 分支；
  - payoffHits 加 taunt/transfer；
  - 直接 reward：taunt 动作、transfer mirror 事件。
- training/proto2/supfit-gd.mjs：
  - tauntPick 聚能环优先 + EP 门；
  - 新增 tauntComboPick；
  - DOSE6 加 miniT；ration6Pick 投资块聚能环优先。

## 结论 / 交给 Gemini 的下一步

1. 先解决 EP 经济：挑衅前至少攒到 4 EP，否则 transfer/miniT 连招在策略上不可达；单卡出现率不能作为覆盖指标。
2. 不要再用 supfit policyHead 硬推 transfer（已多次无步进/零变化）；优先在有效 EP 环境里做直接 RL 或固定脚本演示。
3. 评价指标改为 taunt→transfer/miniT/proto 的连招落地率，不是单卡出现次数。
4. 目前没有改池、没有改产品、没有提交；上述两处训练代码只在工作区。
