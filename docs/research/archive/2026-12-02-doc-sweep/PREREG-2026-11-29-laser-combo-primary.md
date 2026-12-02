# PREREG · 2026-11-29 · `LASER-W2`：组合技主轨迹 + 广谱回退

> 立项时间：2026-11-29 15:20（UTC+8）。
> 基线：`v2.1.52`（`73453f4f`），规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 方法论对账：`BOOM-A0` 证明爆珠候选单独监督为空转；本臂让 `lasereye` 教师走完整 `charge#boom → laserEye` 轨迹，广谱 `PG-CN` 教师只接管非组合键道。

## 1. 固定配方

- 起点：`docs/artifacts/PG-CN.bak`。
- 主教师：`lasereye`（30% 组），负责爆珠与破防激光眼完整轨迹。
- 次教师：`pack:docs/artifacts/PG-CN.bak`（70% 组），键道限定为除 `charge/laserEye` 外的全部技能；越道回落主教师。
- `teacher2frac=0.70`、`rareOnly=laserEye`、`rareFrac=0.25`、`objective=cand`、`dagger=1`、`snapEvery=1`、`keySplit=1`、`shapeBal=1`、`classPow=0.5`、`classCap=6`。
- `groups=1200`、`steps=120`、`lr=0.00015`、`seed=20261171`。
- 对手池：`ringspam,beadburst,deepsaver,tankline,wall,heavyfire,guardgun,gunspam`；桌形：`2:standard@2,3:multi,5:multi,5:long@2,8:multi,8:long`。
- 输出：`scratch/arms/LASER-W2.bak`。

## 2. 验收与止损

1. 首件与终点 `selftest3` 六腿全绿。
2. Stage 1：`laserEye ≥3` 格、正兑现、`boomGained ≥20` 且 `boomSpent >0`、`winRate ≥45%`、废珠 `≤70%`。
3. `skill-mastery`：激光眼 `≥0.2 次/局（各格）` 且 `≥1/2` 打防御席。
4. 场B long `≥0.3/局`；对 `PG-CN` 的差值只作软检查。
5. 全部快照爆珠仍为 0 或激光眼 mastery 不达标：淘汰，不扫份额/步数。
