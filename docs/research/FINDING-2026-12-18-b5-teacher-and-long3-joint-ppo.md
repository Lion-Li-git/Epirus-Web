# FINDING — 2026-12-18 B5 教师血统与 LONG3 联合 2P/5P PPO

> 基线 v2.3.24；只写 `scratch/arms/`，未改池/权重/规则。用户要求收工时 `LDM-T8LONG3G5-s11` 的 `promote --dry` 已启动并被中止，故其完整门读数未取得。

## 一、B5-05-71 v7 教师蒸馏进 2.0

`B5-SUP-s11`: `CANON-RAND-s2` + `supfit-gd --teacher=pack:docs/artifacts/e100-out/B5-05-71.bak`（seed 11, lr 0.01, steps 300, groups 2400, dagger 2, objective cand, shapeBal 1, classPow 0.35, 498.5s）。

- 2P 80g: **70.88% / 最差 0%**（`reflectmix/reflecttank/beadburst 0%`，`aggro/defend/balanced/guardspam/protowall 50%`）
- Stage-1: 10/30，均胜 33.4%；`reflect 49/3193≈1.5%`（低反保留），`charge 398 77.6%`、`railgun 113 82.3%`、`snipe 319 87.1%`
- JSD: **0.1197**（T8-2P-G5B-s7）/0.1450（DIV-H6-P2）/0.1921（STYL-MX8CN-P3），明显在池外

清理臂均失败：

| 臂 | 做法 | 2P 80g | Stage-1 | JSD | 其他 |
|---|---|---|---|---|---|
| `B5-2PGTCH-s11` | 2:multi/2:long/5:long 用 `T8-2P-G5B-s7@0.75+B5@0.25` | 74.41% / 7.5% | 12/30，均胜 32.6% | 0.0399（T8） | aggro11.3/defend7.5/balanced7.5/defreflectgun15；被拉向 T8 |
| `B5-P3TCH-s11` | 2:multi/2:long 用 `P3@0.75+B5@0.25` | 79.22% / 0% | 12/30，均胜 35.5% | 0.1036（T8）/0.1258（A6W64） | breakdef5、guardgun7.5、defreflectgun0、beadburst25；`reflect 2.8%`、charge73.4%、railgun90.7%、snipe91.3% |

`B5-P3TCH-s11` 的 `promote --dry` **exit 1**，两项阻断：
- `G(long)` 有效技能数 **2.66 < 3**（selfPlay 2.94 / breadthProfile 2.66；长程 gun 占 71.3%）；
- `G5[long]` 防御席夺冠 **55% / 25%**；另有 `G4[long]` 58.3%/60% 贴线，`G5[multi]` 15%/25% 通过，珠闭环 57.1% 通过，场A 30.9%、穿墙 350 通过。

结论：B5 血统在 2.0 中确实可保留低反（1.5–2.8%）与较高 charge/railgun/snipe 效率，且离池足够远；但它的 2P 与长局广度/清防无法靠 T8/P3 形状教师同时修好——T8 教师把风格拉到 0.0399，P3 教师虽保 JSD 0.1036 仍 2P 失败且 G(long) 广度/清防失败。

## 二、`LDM-T8LONG3` 上的联合 2P/5P PPO

起点 `LDM-T8LONG3-s13`（2P 94.44%、仅 `beadburst 50%` 卡线；JSD 0.0979；Stage-1 charge 83.3%）。套用 `T8-2P-G5B-s7` 的联合配方：`--games=3600 --lr=0.00009 --temp=0.6 --entW=0.018 --anchorKlW=0.06 --klCand=0.008 --payoffW=0.42 --wastePen=0.16 --placeW=0.24 --pfspTeamFrac=0.4 --arenaShapes=5:long@4,5:multi@2,2:multi@2,2:long@2 --arenaPool=names:defend,defend,guardspam,farmer,farmer,deepsaver,protowall,reflectspam,aggro,balanced,mix,guardgun,defreflectgun,beadburst,reflectmix,human:rule --lamExp=0.22 --beadSpendW=0.25`。

| 臂 | 2P 80g | Stage-1 | JSD | 技能闭环 | 门 |
|---|---|---|---|---|---|
| `LDM-T8LONG3G5-s13` | 96.25% / 最差 **50.0%**（`defreflectgun 50%`） | 12/30，均胜 56.6% | **0.1060**（T8）/0.1061（A6W64） | charge 130 **91.5%**、railgun 76 **96.1%**、snipe 357 **94.7%**、reflect 约 12.7% | 2P 未过，未跑 promote |
| `LDM-T8LONG3G5-s11` | **98.47% / 最差 87.50% 过门** | 12/30，均胜 57.1% | **0.0715**（T8）/0.0933（P3）/0.1071（H6） | charge 487 **75.2%**、railgun 111 **96.4%**、snipe 326 **88.3%**、reflect 约 14.2% | 2P 过门；`promote --dry` 已启动，但按用户收工指令中止，**没有完整门结果** |

## 结论与未完成项

1. 联合 2P/5P PPO 比单目标 2P 修格更有希望：seed 13 只差 `defreflectgun` 一格，seed 11 已过 2P 且 JSD 0.0715 仍高于池中位 0.0589、Stage-1 效率高。
2. **`LDM-T8LONG3G5-s11` 未完成完整验收**：`promote --dry`、`90210/90211` 人席、G4/G5、反退化/广度、5P/8P 阶梯与 coverage-whatif 都未读；不得当作已入池候选。
3. 没有池/权重/规则/图改动；所有候选 skill-report JSON 已移出仓库到 `D:/code/Epirus-Web-artifacts-quarantine/cleanup-2026-12-18-b5-long3/skill-report/`。

. 后续若要接着做，优先补跑 `LDM-T8LONG3G5-s11` 的 `promote --dry` 与双人席读数，再决定是否换池；B5 线暂不继续。