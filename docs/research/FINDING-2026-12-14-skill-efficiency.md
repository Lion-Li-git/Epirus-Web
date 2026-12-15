# FINDING — 2026-12-14 技能有效率探针（真实池）

> 只读研究；保留在册的探针脚本为 `tools/probe-skill-opportunity.mjs`、`tools/probe-cannon-eff.mjs`、`tools/probe-bigT-eff.mjs`、`tools/probe-mine-eff.mjs`（同批重复或有错漏的 `probe-rare-skills.mjs`、`probe-firestorm-loop.mjs`、`probe-miniT-eff.mjs` 已按仓规第 24 条移入仓外隔离区），运行日志仍在被忽略的 `scratch/logs/`。
> 口径：当前 27 枚冠军池、5P/8P × multi/long、每格 80 局、seed=4242、ε=0.1/temp=0.15，每局随机被测席位。

## 1. 激光眼（`probe-skill-opportunity.mjs`）

- 计分：纯伤害 0.5；纯破防 0.5；破防 + 同回合目标受 d 伤害 = 0.5+0.5d；被打断 0。
- ZPEN seed 4242/4243：激光总数 293，被打断 5；总得分 153，平均 0.522。
- 蓄能→激光：4242 137/160=85.6%；4243 156/181=86.2%。
- 破防后集火很少；3 点集火样本为 0。

## 2. 过载炮（`probe-cannon-eff.mjs`）

- 原始效率 =（对方伤害 + 清对方EP/2）/（自损血 + 自耗EP/2）；展示值乘 0.625。
- ZPEN：68 次使用，伤害 48、清 EP 9、自耗 EP 106、自损血 7，原始 0.875 / 展示 54.7%。
- PFSP-C1：270 次，伤害 208、清 EP 65、自耗 EP 333、自损血 67，原始 1.030 / 展示 64.4%。
- 合计：原始 0.998、展示 62.4%；第三轮打最高 EP 目标 PFSP 29/67=43%。

## 3. 贴贴+天火（现有 `firestormProfile`）

- 原 `probe-firestorm-loop.mjs`（21 行仅循环调用 [tools/audit-lib.mjs](../../tools/audit-lib.mjs) `firestormProfile` 的重复封装）已移入仓外隔离区，口径直接以 `audit-lib.mjs` `firestormProfile`（5 席镜像 long 40 局闭环）与 [tools/pool-skill-report.mjs](../../tools/pool-skill-report.mjs) 为准。
- 主要载体：PFSP-A1-LES2 loopRate 0.819（77/94）、det 0.543、take 0.311；LEW64-SOFT-KIT 0.739/0.704/0.355；V2-FS-CLEAN 0.720/0.606/0.294；Z0-P38-ZPEN loop 0、65 次合法天火决策 0 次选择；A6W64-MINE-PPO 0.118。
- 空爆已在规则层 ban，不再作为失败维度；天火理想有效率可 >100，不加 0.625 系数；75% 是闭环率线不是有效率。
- 真实池 PFSP-A1：firestorm 机会 97、使用 80、有效 79、伤害 84、0 打断。

## 4. 大雷（`probe-bigT-eff.mjs`）

- 真实池 A6/PFSP-C1/V2-E3B：15 次使用，总伤害 36（直击 24+连带 12），成本 15×2.5HP=37.5，原始伤害效率 96%；无效化 12、3回合禁用 13、被挡 6、被打断 0。
- 结论：大雷单目标直击 80% 是正常，连带/控制使其有价值；不加系数，控制收益单列，不作为单独训练目标。

## 5. 小雷（历史探索口径注记；已以 `probe-minit-effectiveness.mjs` 为准）

> 注：原临时脚本 `probe-miniT-eff.mjs` 存在 `curseCount`/`curseByOwner` 只增不减且未扣除过期/引爆符咒、未校验镜像/反被虚空的缺陷，且与既有 [tools/probe-minit-effectiveness.mjs](../../tools/probe-minit-effectiveness.mjs) 重复，已移入仓外隔离区；下述数值仅作 2026-12-14 探索快照保留，后续以 `probe-minit-effectiveness.mjs` 与 `pool-skill-report.mjs` 为准。

- 只算高价值目标：`ring` 3EP、`bigT` 5EP、`railgun`（蓄能1+2=3EP）、累计天火（贴贴前置+天火1/2，≥3EP）、过载炮第3轮（当轮单独计，不加前两轮）、其他 cost≥3；前置成本只算无纯效果技能（蓄能/贴贴/藤甲；藤甲按目标层计1EP且不管谁贴）。
- 三包 PFSP-C1/PFSP-C2/P18AW64：使用 219、任意 void 192、高价值 12（ring4/bigT2/railgun5/累计天火1/cannon3 0）、低价值 180（93.8%）；高价值率 5.5%；目标累计成本 40EP / 小雷成本 438EP = 价值/成本 9.1%。
- 结论：旧 `voidScan` 的任意非ジ void 会严重高估小雷；小雷绝大多数使用是低价值打断。

## 6. 地雷（`probe-mine-eff.mjs`）

- 3EP=1.5HP；整局事件流归因：直接触发全额、间接波按 `sourceShares` 雷数分摊；含藤甲火弱加成；覆盖/过期/打断占成本。
- A6/PFSP-C1/H5/V2-EC3A：机会 847、使用 96、触发 32（直 30/间 2）、过期 58、覆盖 6、打断 0；归属伤害 107（直 98+间分摊 9）；触发率 33.3%，伤害有效率 107/(96×1.5)=74.3%。
- A6 84.6%、PFSP-C1 81.5%、H5 40.0%、V2 55.1%；触发后平均每次 3.34 归属伤害（约 223% 成本）。
- 主要损失是触发率低（60% 自然过期 + 6% 自己覆盖）；去掉 6 次覆盖后总有效率约 79.3%。自覆盖是明确浪费，训练时应禁止/惩罚。

## 约束与未做

- 未改 rules/resolve/训练代码；未改冠军池；未提交/未推送任何训练臂。
- 探针是本地 scratch 研究，样本为单 seed 80 局/格；大雷/小雷/地雷高价值事件稀疏，需更大样本才能定门。
