# PREREG · 2026-11-29 · `TANK-W1 / ARMOR-W1`：hard 第二载体单键课程

> 立项时间：2026-11-29 14:40（UTC+8）。
> 基线：`v2.1.52`（`2bf82396`），规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 方法论对账：`TK-ARM1/2` 已证明 armor+tank 双键高剂量会带来高废珠与 promote 阻断；本批拆成两个单键、低剂量、状态窗教师，且以场B 1.85/局的绿色 `PG-CN` 为共同底座。

## 1. 共同配方

- 起点/主教师：`docs/artifacts/PG-CN.bak`。
- 次级教师与键道：
  - `TANK-W1`：`tank`，只打防御/转移目标或 HP≤1 收头；避开反弹/藤甲/原型制控，每局最多 2 次。
  - `ARMOR-W1`：现有 `armor`，只贴最高 HP 且未挂火弱的敌人，每局最多 2 次。
- 共同参数：`teacher2frac=0.15`、`rareOnly=<目标键>`、`rareFrac=0.25`、`groups=1200`、`steps=120`、`lr=0.00015`、`seed=20261167`、`objective=cand`、`dagger=1`、`snapEvery=1`、`keySplit=1`、`shapeBal=1`、`classPow=0.5`、`classCap=6`。
- 对手池：`ringspam,beadburst,deepsaver,tankline,wall,heavyfire,guardgun,gunspam`；桌形：`2:standard@2,3:multi,5:multi,5:long@2,8:multi,8:long`。
- 输出：`scratch/arms/TANK-W1.bak`、`scratch/arms/ARMOR-W1.bak`。

## 2. 验收

1. 首件与终点 `selftest3` 六腿全绿。
2. Stage 1：目标键 `≥3` 格、正兑现、`winRate ≥45%`、废珠 `≤60%`。
3. 场B long `≥0.3/局`；对 `PG-CN` 的差值只作软检查。
4. 考虑入池时：`promote --dry --support=2` 0 阻断、`90210/90211 seatKill=0`、四组难度阶梯保序。

## 3. 止损

- 首件或终点结构红：该臂立即淘汰。
- 全部快照目标键 `<3` 或兑现为 0：该臂淘汰，不扫份额/步数。
- 场B `<0.3/局`：不入池。两臂独立裁定，互不挑对方快照。
