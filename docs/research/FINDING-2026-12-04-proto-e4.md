# FINDING 2026-12-04 · E4/E4b proto/cannon（拒绝）

## E4（TFW64-COMBO-PPO-w64 + unlock proto,cannon,tank）

- 起点：`TFW64-COMBO-PPO`（已是 hid2=64 / 19,681）；`--unlock=proto,cannon,tank --unlockProb=0.3 --ecoMix=0.7 --dmgW=0.06 --clearW=0.04 --defTax=0.04`。
- 5P 1st 50.4%（母本 45.5%）；`promote --dry` 5P 考卷 46.7%，但**五道地板场B 清场 0.09/局 < 0.3** ⇒ 不能入池。
- 2P 考卷 90.88/min0（defreflectgun 0）——2P 只记录。
- Stage1：union **18** / self **14**（母本 19/17）；proto 81→**65**、taunt 70→51、transfer 51→44；
  `cannon/tank` 仍是 **0/0**，尽管训练计数 `cannon 826 / tank 1,228`。

## E4b（同载体，加强攻击塑形）

- `--dmgW=0.12 --clearW=0.12 --defTax=0.10`；训练计数 `proto 10,949 / cannon 915 / tank 1,549`。
- 5P 1st **45.4%**（与母本 45.5% 持平），没有解决 5P 弱；
- 2P 考卷 **95.38/min72.5，20/20 全过**——但 2P 专用带不做，2P 不立项；这条只作记录。

## 判定

**E4 / E4b 都不进池。** TFW 这条“从 proto 载体解锁 cannon/tank”的线停止：
1. 覆盖没有净增（union 19→18，proto 还下降；cannon/tank 覆盖 0）；
2. E4 场B 不过，E4b 5P 不改善；
3. E4b 的 2P 全过不改变结论（不做 2P 专用带）。

## 下一步

- 不再从 `TFW64-COMBO-PPO` 叠第三臂。
- 若继续 5P 覆盖，应换真正有 cannon/proto 先验且 5P 稳健的载体（`PGCNW64-FIRE-C1-PPO` / `PROTW64-ECO3-PPO`），
  先做“覆盖是否可转化”的小探针，再开完整臂；否则只是重复 E4。
