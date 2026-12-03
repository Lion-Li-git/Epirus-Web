# HANDOFF · 2026-12-03 · 挑衅连招实测（v2.2.4 新包）

> 目的：量 v2.2.4 的 TFW64-CTRL-B1-PPO / TMW64-CHAIN-B2-PPO 在 5P 自对局里到底能不能打出 taunt→transfer/miniT/proto。
> 探针：scratch/audit-2026-12-03/combo-probe.mjs；5P、100 局、全席同包、temp=0.15、mode=multi；按 round 快照读取被挑衅者下一回合开始时的 EP。

## TFW64-CTRL-B1-PPO

- taunt 次数：649（100 局，6.49/局）。
- 被挑衅者回合末 EP：0 = 514（79.2%）、1 = 66（10.2%）、>=2 = 69（10.6%）。
- taunt 违约命中：616 / 649 = 94.9%；checkMiss=0。
- EP=0：不接连招，符合“对方无法攻击必扣血”。
- EP=1：反射出现 127 次，符合“只能枪 → 免费反弹”。
- EP>=2：只有 69 次窗口；原型制御 4 次，转移伤害 0、小雷 0。
- 其余 taunter 下一手：ji 417、bagua 24、guard 13、ring 12、bigT 8、railgun 8、其他少量。

## TMW64-CHAIN-B2-PPO

- taunt 次数：435（100 局，4.35/局）。
- 被挑衅者回合末 EP：0 = 406（93.3%）、1 = 29（6.7%）、>=2 = 0。
- taunt 违约命中：418 / 435 = 96.1%；checkMiss=0。
- EP=1：反射 21 次；EP>=2 窗口为 0，因此没有任何 transfer/miniT/proto 连招。
- 其余 taunter 下一手：ji 334、bagua 61、guard 4、bigT 7、laserEye 3、railgun 2。

## 结论

- v2.2.4 的新包已经把“挑衅本身”做出来了：TFW64 每局 6.5 次、95% 违约命中；TMW64 每局 4.35 次、96% 命中。
- 但“挑衅→转移/小雷”仍然基本不可达：TFW64 的 EP>=2 窗口只有 10.6%，且这段窗口里 taunter 仍选 ji/bagua，只有 4 次原型制御；TMW64 的 EP>=2 窗口是 0。
- 这说明当前瓶颈不是挑衅命中率，而是：① 对手被挑衅后往往只剩 0–1 EP，根本不进入 2+ 连招分支；② 进入 2+ 分支时，taunter 自己的 EP/策略也没有稳定选择 transfer/miniT。
- 下一步应分别统计“EP>=2 窗口里的 taunter 自身 EP”和“EP>=2 窗口里的候选是否含 transfer/miniT”，再决定是补 EP 经济还是改 reward/策略。

## 当前状态

- 探针只在 scratch，未入产品、未提交。
- v2.2.4 工作区干净；本文件为新增研究记录。
