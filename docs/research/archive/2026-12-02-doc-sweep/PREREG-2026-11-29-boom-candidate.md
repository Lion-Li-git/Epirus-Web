# PREREG · 2026-11-29 · `BOOM-A0 / BOOM-A1`：爆珠候选层独立课程

> 立项时间：2026-11-29 15:12（UTC+8）。
> 基线：`v2.1.52`（`745632ff`），规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 方法论对账：`LASER-W1` 已证明 laserEye 标签不是瓶颈，`charge#boom` 学生态一致率为 0；本批先只学候选层，并用同条件电珠镜像作方向对照。

## 1. 固定配方

- 起点/主教师：`docs/artifacts/PG-CN.bak`。
- 次级教师：
  - `BOOM-A0`：`chargeBoom`，只在没有爆珠时选 `charge#boom`。
  - `BOOM-A1`：`chargeElec`，只在没有电珠时选 `charge#elec`，镜像对照。
- 键道：`charge`；`teacher2frac=0.15`；`objective=cand` 保留珠种候选。
- 共同参数：`groups=1200`、`steps=120`、`lr=0.00015`、`seed=20261169`、`dagger=1`、`snapEvery=1`、`keySplit=1`、`shapeBal=1`、`classPow=0.5`、`classCap=6`。
- 对手池：`ringspam,beadburst,deepsaver,tankline,wall,heavyfire,guardgun,gunspam`；桌形：`2:standard@2,3:multi,5:multi,5:long@2,8:multi,8:long`。
- 输出：`scratch/arms/BOOM-A0.bak`、`scratch/arms/BOOM-A1.bak`。

## 2. 验收与止损

1. 首件与终点 `selftest3` 六腿全绿。
2. 训练日志学生态 `charge#boom#boom` 同枚一致率 `≥50%`，且 Stage 1 `boomGained ≥20`。
3. 镜像对照 `BOOM-A1` 不应获得同等爆珠获取；若两臂同形，候选层课程判空转。
4. `winRate ≥45%`、废珠 `≤70%`、场B long `≥0.3/局`。
5. 任一结构红或 A0 爆珠获取仍为 0：淘汰，不叠 laserEye、不扫份额。
6. A0 过线后才开 `LASER-W2`：以 A0 为起点，仅用 `lasereye` 教师的 `laserEye` 键道，验收沿用 `≥0.2 次/局且≥1/2 打防席`。
