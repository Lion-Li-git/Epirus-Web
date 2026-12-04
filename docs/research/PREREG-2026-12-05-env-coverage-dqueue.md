# PREREG · 2026-12-05 03:5x · 队列 D：把「纸面载体」练成「桌上可得」——单变量 = 训练桌形的环境剂量

> 用户 12-05 03:5x 的方向修正（原话要义）：**「刷每键深度恰恰是错的，会搞出来一个只知道刷稀有技能的包一点用都没有，
> 稀有技能本来就应该作为跨环境变招以及包风格的一部分而不是什么时候都用，所以重点是提高跨包覆盖率。
> 更何况之前 ds 测出来对局里有效广度实际上比表面的覆盖率低得多。」**
> ⇒ 本篇同时**撤回** `FINDING-2026-12-05-arm-breadth-c1` §三 我提的「把覆盖口径改成每键深度」那条建议，
> 并撤回 `PLAN-2026-12-04-overnight.md` §六 待裁① 的"每键深度"选项。**覆盖率仍是目标，但要用对局内口径量它。**

## 〇、这把尺（新列族，引用必须带条款）

`training/proto2/game-availability.mjs`（本批新建，只读、不加门）：

- 桌 = 在册 `arena2` **冻结桌**（11 格 n×hp 档 × 每格 20 局 = 220 局/枚，局号 `200000+s*1000+g`、盐 5077，`stratified=mild(cap2,mix0.5)`，temp 0.15）；
- 每局只数**被测席自己**的 `action` 事件、**非ジ**（`arena2.playOne` 的 `cat`，与考卷自己的判据同源）；
- `gkMed` = 每局非ジ种类数的**中位数**（0 也算一局）；`unionArena` = 跨局并集（与在册 `kindN` 同定义）；
- **`av_<key>` = 这一手至少在桌面上出现一次的局占比**——这是与 `coverage`（120 格里 ≥3 次的格数）和 `G_eff`（跨局汇总分布的熵）**不同的分母**。

三条自证都过：同批对账（逐局聚合 vs `evalParams(frozen)` 差 <1e-12）‖ 逐枚 `verifyWired` ‖ 重跑逐字相同（`[复现自证] PASS`）。

> ⚠ 在册前两把每局尺**都不覆盖这一格**：`docs/debug/tier-census.mjs` 的 `perGameKinds` 是**池装配**口径（每档抽 4 个 AI 席），
> `FINDING-2026-11-12-night2` 的 `env-matrix.mjs` 量的是**格内并集**且生成器已删 ⇒ "整池 × 单包 × 逐局"以前没有数。

## 一、基线（36 枚在册池，03:5x 实测，`evidence-2026-12-05-game-breadth/`）

- **每局非ジ种类池中位 4**（P10 2 ‖ P90 7 ‖ 最大 5）‖ **跨局并集池中位 14**（最大 21）⇒ **3.5×**：并集把"偶尔露一手"与"每桌都靠它"记成同一个"会"。
- 池均可得性 ≥50% 的键只有 4 张：**gun 84.7% ‖ snipe 62.5% ‖ reflect 59.9% ‖ bagua 58.3%**（+ guard 47.5%、sword 31.9%）
  ⇒ 用户转述的"中位对局只剩 ジ/枪/反弹/狙击"**成立**（第四名实测是八卦而非防御，其余一致）。
- **在册那列覆盖大部分是纸面的**：`bigT` 32 枚有格 → **0 枚**可得性 ≥20%；`railgun` 28→**0**；`charge` 32→3；`ring` 29→2；`shift` 28→0；`drain` 19→0；`miniT` 5→0；`transfer` 5→0。
- 少数键**确实有"家"**（最高单格可得性）：`armor`→`TAR9W64-FIX@8:multi` 100% ‖ `proto`→`TFW64-COMBO-PPO@5:multi4` 95% ‖ `laserEye`→`LEW64-BEAM-C2-PPO@5:long` 90% ‖ `taunt`→`TMW64-CHAIN-B2-PPO@5:long` 100% ‖ `cannon`→`PGW64-FIRE-C3-PPO@5:long` 100% ‖ `tank`→`TK-FIELD-H2@5:long` 55%。

⇒ **可操作的缺口不是"零先验"，是"有先验但桌上见不到"**：C1 已证零先验教不进（`armor` 49 次归因 → 0 格），
但上面这批母本对目标键**有非零先验**（并集里在，`av` 2~20%），正处在 A（先验厚、改得动）与 C（先验零、教不进）之间的**可训区间**。

## 二、假设与单变量

**H**：把这枚键的**池内已证 home 格**在训练桌形里加权（`@4`，其余 10 格 @1），在同 seed、同 `payoffW=0.42`、同 `--games=6000` 下，
能把该键从"纸面载体"抬到"桌上可得"；而**均衡 11 格**（batch2 的在册默认配方）做不到 ⇒ 推进覆盖率的有效变量是**环境剂量**，不是剂量大小、不是 unlock。

- **不动的东西**：不用 `--unlock`（C1 已证它只改探索期）、不用 `--shapeKey` 给该键发形状奖（那正是用户否掉的"什么时候都用"式刷分）。
- 键的 home 由 §一 的池内证据定，**不由母本自己的习惯定**（否则就是把现状复读一遍）。

| 臂 | 母本（带） | 目标键 | home 格 | 母本现状 `av` |
|---|---|---|---|---|
| D1 | `LES2-PPO-6K`（hard，扩容 w64） | laserEye | `5:long@4` | 2%（3:long 15%） |
| D2 | `LES2W64-BEAM-C4-PPO`（hard） | laserEye | `5:long@4` | 3%（5:long 20%） |
| D3 | `PROTW64-ECO3-PPO`（hard） | proto | `5:multi4@4` | 2%（2:long 15%） |
| D4 | `PROTW64-H2-SOFT`（soft） | proto | `5:multi4@4` | 3%（5:multi4 15%） |
| D5 | `TK-FIELD-H2`（soft，扩容 w64） | armor | `8:multi@4` | 5%（10:multi 20%） |
| D6 | `PG-CN`（hard，扩容 w64） | cannon | `5:long@4` | 17%（8:multi 40%） |

每臂都配 **同 seed 的 BAL 对照**（11 格全 @1，其余一字相同）⇒ 12 枚产物。laserEye 与 proto 各两个独立母本，满足"机制级结论要 ≥2 个独立起点"。

## 三、判线（跑前写死，读到账不许再挪）

1. **主判据**：`av_<key>` 在 home 格 ≥50%，且比同 seed BAL 对照高 **≥20pt**。
2. **变招护栏（不是专才）**：off-home 各格的 `av` 平均升幅 ≤ home 升幅的 **1/2**；且该键占非ジ出手的份额不高于对照的 2 倍。
   ⇒ 我们要的是"在这张桌上它才出"，不是"每桌都出"。
3. **风格护栏**：`gkMed`（每局种类中位）相对母本下降 ≤1；`top4Share` 上升 ≤5pt。
4. **强度护栏**：arena 冻结桌夺1 相对母本倒退 ≤8pt（12-03 裁定"强度允许倒退"，但要有上限，否则任何退化都能自称换来覆盖）。
5. **池级判据（唯一的成功定义）**：该键 **`av≥20%` 的包数净增 ≥1 枚**。纵深变深但枚数不动 = C1 那种失败，不算推进。
6. **反号也要记**：若臂与对照**同涨** ⇒ 桌形不是有效变量（涨的是"又训了一轮"），必须写"环境剂量无效"，不许挑对自己有利的解释。
7. 入池不在本批范围：先只看 §5；过线的枚再走完整链（`promote --dry` → `measure-point --bake` → `pool-add` → 门）。

## 四、这一批如果成立，改的是什么账

- 覆盖目标（`armor/tank ≥10`、其余 `≥7`）**从 stage1 格口径换成 `av≥20%` 枚数口径**，并把 §一的基线表当起点账；
- `arena2.SHAPES` 的"默认均衡"要注明它是**考卷**默认，不是**训练**默认——训练侧按目标键的 home 加剂量才有覆盖收益（若 §1 成立）；
- 若 §1 不成立而 §6 成立（桌形无效），则覆盖率的可行路只剩 coldstart 造新载体，那要单独提案（不是本夜的活）。

## 复现

```
node training/proto2/game-availability.mjs --games=20 --twice=1 \
  --out=docs/research/evidence-2026-12-05-game-breadth/game-availability.tsv \
  --shapes-out=docs/research/evidence-2026-12-05-game-breadth/game-availability-shapes.tsv \
  --win-out=docs/research/evidence-2026-12-05-game-breadth/game-availability-shapewin.tsv
bash docs/research/evidence-2026-12-05-env-coverage/arms.sh A    # D1/D2/D5 + 同 seed 对照
bash docs/research/evidence-2026-12-05-env-coverage/arms.sh B    # D3/D4/D6 + 同 seed 对照
```
