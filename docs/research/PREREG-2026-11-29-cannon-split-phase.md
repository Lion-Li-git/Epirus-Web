# PREREG · 2026-11-29 · `CANNON-W3`：前两下主轨迹 + 第三下专道

> 立项时间：2026-11-29 15:20（UTC+8）。
> 基线：`v2.1.52`（`73453f4f`），规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 方法论对账：`CANNON-W2` 的第三下教师命中键道 0；本臂用 `cannon12` 主轨迹稳定推进相位，再由 `cannon3` 只标第三下。

## 1. 固定配方

- 起点：`docs/artifacts/PG-CN.bak`。
- 主教师：`cannon12`，只演示 phase 1/2，phase 3 回落链。
- 次教师：`cannon3`，键道 `cannon`，只在 phase 3 且存在 EP≥3 目标时标 EP 顶候选。
- `teacher2frac=0.15`、`objective=cand`、`dagger=1`、`snapEvery=1`、`keySplit=1`、`shapeBal=1`、`classPow=0.5`、`classCap=6`。
- `groups=1200`、`steps=120`、`lr=0.00015`、`seed=20261172`。
- 对手池：`ringspam,beadburst,deepsaver,tankline,wall,heavyfire,guardgun,gunspam`；桌形：`2:standard@2,3:multi,5:multi,5:long@2,8:multi,8:long`。
- 输出：`scratch/arms/CANNON-W3.bak`。

## 2. 验收与止损

1. 首件与终点 `selftest3` 六腿全绿，训练日志 `cannon3` 命中键道 `>0`。
2. Stage 1：`cannon ≥3` 格、正兑现、`winRate ≥45%`、废珠 `≤60%`。
3. `skill-mastery`：第 3 下打 EP 顶 `≥0.1 次/局（各格）`。
4. 场B long `≥0.3/局`；对 `PG-CN` 的差值只作软检查。
5. 第三下标签仍为 0 或 mastery 不达标：淘汰，不扫参。
