# FINDING · 2026-12-22 13:38–13:48：purify 修正奖励 A/B 一轮（阴性，未入池）

> 起点 HEAD=`d44df84c`（clean）；用户 13:38「那你开一轮吧」。本轮只训练+筛查两枚候选，未改池表/产品 js。

## 一、实验设计（同母本同 seed，唯一变量=purify reward 代码）
- 母本 `docs/artifacts/DIV-LEW-P1.bak`，seed=`20261604`，`--unlock=purify --unlockProb=0.04 --isFix=1`，`entW=.005, anchorKlW=.05, crossFireW=.20, zeroThreatDefPen=.12, payoffW=.42`，Wave10 V3-PUR3 配方。
- 对照 `V3-PUR3C`：临时把 `training/proto2/ppo-worker.mjs` 换回 `HEAD~1` 的旧奖励实现（旧 reward：只看 curses/ready，自增益不计；脚本 finally 已恢复 fixed worker 并验证 byte equal）。
- 处理 `V3-PUR4`：HEAD 的 fixed reward，`purifyPayoffOf` 扣 `selfBuffCount`（mineArmed/rodGuard/baguaExtra/guardNext），空净化仍 -0.4×。
- **实际 6000 局/臂（CLI 缺省，命令忘了传 `--games=5000`）**；双臂完全相同设置，不影响 A/B 比较。共约4分55秒训练。

## 二、结果：权重完全相同（修正奖励此轨迹未触发）
- 两臂 exit0；loop 均值 `.298333`，`keyCounts.purify=8`、`payoffHits.purify=7`（训练中相同次数），两臂 meta 配置相同。
- **权重数组 `wid=2fb975687896c16a`，完全相同**；整文件 sha 不同只因 pack 头 `time/arm`（长度差1）。原始 `weight-proof.json` 已存证。
- 解释：旧/新 reward 在本 6000 局命中的 purify 事件中，`selfBuffCount` 全为 0（或有/无损失净单位相同），梯度未分叉；这次只说明净收益修正在本轨迹上 dormant，不能说明它会不会改善。

## 三、候选筛查（同权重只测一次，PUR4 代表两臂）
- Stage1（`fx-pool1222a`，规则 `b49c0ee9`）：`union=15/30, self=12`。
- `perCast.purify`: `use=1, effective=1, zeroCurse=1, clearedBan=1, selfBuffLost=0, effectRate=100`，但 **uses=1 < DOSE=20**，`coverage.purify=0` ⇒ 不能构成有效票。
- `closure.purify`: `uses=1, paid=0, wasted=1, rate=null, readable=false`。
- 2P 80局/格：**98.31% / worst77.50% / PASS**（无结构零、无成片落后）。
- `promote-champion --dry`：**rc=6 阻断** —— `G4[V3-PUR4/long]` 最克「激光剑连刺」65% >60% 阈值（+5pt）。其余 G4 multi 26% / G5 0% 正常。

## 四、判决与下一步
**阴性，不进池；不运行 measure-point/pool-add，不移除任何池成员。** 仅修 reward 还不够：本轮 6000 局只有 8 次 purify 出手，训练里不足以让策略稳定；同时候选还有 G4[long] 65% 行为阻断。
若继续 purify 线：先量训练分布里 purify 的可用窗口（debuff 状态出现次数），再决定是否增加机会/换母本或换 seed；不要直接基于这一轮扩臂。**2026-12-22 18:39 用户校正**：自增益按技能只有地雷/无极变速/避雷针，且使用率低，vampire 也不在 purgeSelf 清除表；不把 `selfBuffCount>0` 出现率当重点测量任务。原 repair 保留（无行为回归），未删除候选权重。

## 五、证据文件
`docs/research/evidence-2026-12-22-purify-wave/`：`stage1.log`, `V3-PUR4.json`, `promote.log`, `p2.log`, `arm-V3-PUR3C.log`, `arm-V3-PUR4.log`, `V3-PUR3C.bak.meta.json`, `V3-PUR4.bak.meta.json`, `purify-ab-result.json`, `weight-proof.json`。权重 `V3-PUR4.bak` 留在 `docs/artifacts/`（gitignored，未提交）；同权重对照 `V3-PUR3C.bak`/meta 已被 D191 查为别名重复，按仓规移到仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-22-purify-wave\`（未删除，meta/日志副本仍在 evidence）。
