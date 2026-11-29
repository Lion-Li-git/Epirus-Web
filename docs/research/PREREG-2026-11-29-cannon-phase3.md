# PREREG · 2026-11-29 · `CANNON-W2`：第三下候选监督

> 立项时间：2026-11-29 15:12（UTC+8）。
> 基线：`v2.1.52`（`745632ff`），规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 方法论对账：`CANNON-W1` 已证明整卡蒸馏只增加前两下，第三下 EP 顶序列仍为 0；本臂只监督 phase=3 候选，前两下完全交回主教师。

## 1. 固定配方

- 起点/主教师：`docs/artifacts/PG-CN.bak`。
- 次级教师：`cannon3`，仅在本席 `cannonCount % 3 == 2` 且存在 EP≥3 目标时，选 EP 最高目标；其余相位返回主教师。
- 键道：`cannon`；`teacher2frac=0.15`；`objective=cand`。
- 参数：`groups=1200`、`steps=120`、`lr=0.00015`、`seed=20261170`、`dagger=1`、`snapEvery=1`、`keySplit=1`、`shapeBal=1`、`classPow=0.5`、`classCap=6`。
- 对手池：`ringspam,beadburst,deepsaver,tankline,wall,heavyfire,guardgun,gunspam`；桌形：`2:standard@2,3:multi,5:multi,5:long@2,8:multi,8:long`。
- 输出：`scratch/arms/CANNON-W2.bak`。

## 2. 验收与止损

1. 首件与终点 `selftest3` 六腿全绿。
2. Stage 1：`cannon ≥3` 格、正兑现、`winRate ≥45%`、废珠 `≤60%`。
3. `skill-mastery`：第 3 下打 EP 顶 `≥0.1 次/局（各格）`。
4. 场B long `≥0.3/局`；对 `PG-CN` 的差值只作软检查。
5. 全部快照第三下序列仍为 0，或结构红：淘汰，不扫参、不接 PG。
