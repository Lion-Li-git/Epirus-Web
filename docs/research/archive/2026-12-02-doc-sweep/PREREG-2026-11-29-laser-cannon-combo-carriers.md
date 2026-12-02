# PREREG · 2026-11-29 · `LASER-W1 / CANNON-W1`：组合技第二载体

> 立项时间：2026-11-29 14:52（UTC+8）。
> 基线：`v2.1.52`（`8e2c05f1`），规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 方法论对账：激光眼/过载炮现有 Stage 1 只记录“出手”，P0 已补真实兑现；本批用已有事件级 mastery 判“会组合”，不以出手次数代替覆盖。

## 1. 共同配方

- 起点/主教师：`docs/artifacts/PG-CN.bak`（绿色、hard 过载炮载体，long 场B 1.85/局）。
- 次级教师：
  - `LASER-W1`：`lasereye`，键道 `charge,laserEye`，保留 `charge#boom → 打防御席激光眼` 的候选级标签。
  - `CANNON-W1`：`cannon`，键道 `cannon`，保留 `2/1/0 EP` 相位与第 3 下打 EP 顶目标。
- 共同参数：`teacher2frac=0.15`、`rareFrac=0.25`、`groups=1200`、`steps=120`、`lr=0.00015`、`seed=20261168`、`objective=cand`、`dagger=1`、`snapEvery=1`、`keySplit=1`、`shapeBal=1`、`classPow=0.5`、`classCap=6`。
- 对手池：`ringspam,beadburst,deepsaver,tankline,wall,heavyfire,guardgun,gunspam`；桌形：`2:standard@2,3:multi,5:multi,5:long@2,8:multi,8:long`。
- 输出：`scratch/arms/LASER-W1.bak`、`scratch/arms/CANNON-W1.bak`。

## 2. 验收

1. 首件与终点 `selftest3` 六腿全绿。
2. Stage 1：目标键 `≥3` 格、正兑现、`winRate ≥45%`、废珠 `≤60%`。
3. 事件级 mastery：
   - 激光眼 `≥0.2 次/局（各格）` 且 `≥1/2` 打防御席。
   - 过载炮“第 3 下打 EP 顶”`≥0.1 次/局（各格）`。
4. 场B long `≥0.3/局`；对 `PG-CN` 的差值只作软检查。
5. 考虑入池时：`promote --dry --support=2` 0 阻断、`90210/90211 seatKill=0`、四组难度阶梯保序。

## 3. 止损

- 首件或终点结构红：该臂立即淘汰。
- 全部快照目标键 `<3`、兑现为 0 或 mastery 不达标：该臂淘汰，不扫份额/步数。
- 场B `<0.3/局`：不入池。两臂独立裁定。
