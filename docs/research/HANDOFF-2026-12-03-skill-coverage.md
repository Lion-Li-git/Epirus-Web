# HANDOFF · 2026-12-03 · 技能覆盖策略与训练方向

> 与 HANDOFF-2026-12-03-taunt-strategy.md 配套。本文件记录 Claude 的覆盖建议、当前实测覆盖、技能共存关系、天火浪费和训练口径；不含提交。

## Claude 的覆盖建议（用户转述，2026-12-03）

- 后续逐步推进稀有技能在不同包之间的覆盖。
- 双枪、镜面、避雷针、净化本身就是低性价比技能；当前覆盖率已足够，不追。
- 其他技能逐步推进到池中至少 1/5 的包会用；有些可以更高，例如坦克、藤甲。
- 重点不是单包用多少次，而是有多少包会用；因此需要为每个稀有技能提供对标环境用于训练。

## 当前实测覆盖（34 枚池，stage1 coverage > 0 的包数）

| 技能 | 包数 | 目标 | 判断 |
|---|---:|---:|---|
| mirror | 1 | 不追 | 低性价比 |
| purify | 2 | 不追 | 低性价比 |
| dualGun | 2 | 不追 | 低性价比 |
| mine | 2 | 7 | 缺 |
| miniT | 3 | 7 | 缺 |
| cannon | 3 | 7 | 缺 |
| laserEye | 3 | 7 | 缺 |
| proto | 4 | 7 | 缺 |
| taunt | 4 | 7 | 缺 |
| transfer | 4 | 7 | 缺 |
| rod | 5 | 不追 | 低性价比 |
| armor | 5 | 10 | 缺口最大 |
| tank | 7 | 10 | 刚到 1/5，应更高 |
| firestorm | 8 | 7 | 已达标 |
| drain | 21 | - | 够 |
| holo | 22 | - | 够 |
| jinshield | 22 | - | 够 |
| curse | 24 | - | 够 |
| shift | 26 | - | 够 |
| railgun | 28 | - | 够 |
| charge | 30 | - | 够 |
| ring | 31 | - | 够 |
| bigT | 33 | - | 够 |
| guard / sword / bagua / snipe / reflect / gun / ji | 34 | - | 够 |

## 技能共存现状

- 当前没有任何包同时使用 3 个以上稀有技能；每包最多 2 个。
- armor + tank：5 个包（唯一稳定共存组合）。
- 其余稀有对都只有 1 个包：tank+taunt、tank+proto、transfer+miniT、cannon+miniT。
- 这说明池是成员制分工，不是每包全能；提升覆盖需要增加不同包的专精，而不是把一张包堆满。

## 可尝试的 2–3 技能簇

- A 防御簇：armor + tank + taunt（已有 armor+tank 的 5 个包做底）。
- B 控制簇：proto + transfer + taunt；按用户口径，taunt 后接 transfer/proto，且需要 EP 支持。
- C 火力簇：cannon + miniT + mine + laserEye（aoe/break 环境）。
- 不建议 laserEye + proto 同簇（原型制御会压主动技能）。

## 天火浪费（已达标但资源漏）

- FS2-LE26：elecGained=332，elecExpired=303（91% 电珠过期）；curseOk=1123，curseLanded=331，curseOrphanOk=830。
- LES2-PPO-6K：电珠过期约 39%，贴贴落地率约 23%，curseOrphanOk=750。
- FS-PPO-6K：电珠过期约 33%，贴贴落地率约 61%。
- 训练时可以对 beadExpired、curseOrphan 加负项，把资源转给稀有技能，而不是继续加天火剂量。

## 训练口径（用户修正）

- 不要单技能 specialist：学会一个会忘掉别的，覆盖率永远不够。
- 一臂训练 2–3 个稀有技能，用混合环境；不是 unlock=all 一把梭。
- 主指标 = 全池该技能的包数 + switchJs，不是单包使用次数。
- 强度允许倒退；入池时替换最弱的包，不强制同档 1:1 替换。
- 每个簇从不同母本起，避免又练成一枚全能包。

## 与挑衅连招的关系

- taunt/transfer 的 EP 阻塞与实验细节见 HANDOFF-2026-12-03-taunt-strategy.md。
- 关键：挑衅 2 费 + 转移 2 费 = 4 EP；当前池 EP 2–4 只占 14.8%，cost>=3 仅 0.4%。
- 在提高 transfer 覆盖前，必须先让携带包能稳定攒到 4 EP；否则单卡出现率再高也落不了连招。

## 当前状态

- 没有改池、没有改产品、没有提交。
- 训练代码两处未提交：training/proto2/ppo-worker.mjs、training/proto2/supfit-gd.mjs。
- 这份记录和挑衅 HANDOFF 都只在工作区。
