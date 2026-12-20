# R1220 六枚退役候选 · 测试结果存档（2026-12-20）

这六枚已**退役、不在池 / registry / lineage**；权重和训练参数在 `docs/artifacts/V3-R1220-*.bak` + `*.bak.meta.json`。本目录保存它们**入池当时**跑出来的测试结果，后续不要重跑才能知道。

- 规则版本：`rulesFingerprint=a44c0862`；Stage-1/2 的 `fixtureKey=fx-pool1220v3d`。
- Stage-1（会用/覆盖/perCast）与 Stage-2（强度）的完整原始 JSON：`V3-R1220-*.skill-report.json`（六个文件，含 cells / perCast / stage2 results）。
- promote 体检原始输出：`V3-R1220-*.promote.txt`（promote-champion --dry 的整段文本）。
- 机器可读汇总：`summary.json`；人读见下表。

## 关键读数

| 候选 | 目标技能 | cov / uses | perCast 关键值 | unionN | winRate | stage2 强度(消融) | 最近邻 JSD | promote | 2P 入池闸 | seatKill | arR (arS/arL) | noise 中位/极差 |
|---|---|---|---|---:|---:|---|---:|---|---|---:|---|---|
| TAUNT | taunt | 108 / 2355 | effectRate 99.4%, penaltyRate 91.9% | 15 | .5475 | 16 (6) | .1481 → V3-V2-ECO3-MIR-P3 | block：反弹墙穿透零命中 | PASS（落后 2 格/线 3） | 1 | .7203 (.1260/.2988) | 60.69 / 20.50 |
| CANNON | cannon | 97 / 3056 | scaledEff 63.0, rawEff 1.008, counterRate 7.7% | 14 | .4267 | 19 (8) | .1516 → V3-PFSP-C1-CANM | block：G4/long 73%、G5/long 68%、G5/multi 27% | BLOCK：3 格结构零（tankline/heavyfire/beadburst） | 0 | .0790 (.0073/.0331) | 9.69 / 12.54 |
| RING | ring | 57 / 17338 | effectRate 3963.3%, abortRate 8.7%, avgChainLen 40.6 | 8 | .5733 | 14 (7) | .1375 → V3-V2-MINE-ARM | block：G4/long、G5/long 85%、G4/multi 72%、G5/multi 76% | PASS（落后 0 格） | 2 | .7463 (.2273/.2285) | 70.41 / 26.74 |
| TAUNT2 | taunt | 103 / 2031 | effectRate 100%, penaltyRate 91.5% | 15 | .5550 | 20 (5) | .0819 → V3-COMBO5K-M | pass | BLOCK：guardgun 1 格结构零 + 3 格落后 | 0 | .6680 (.1454/.2271) | 56.13 / 20.06 |
| CANNON2 | cannon | 95 / 2999 | scaledEff 57.2, rawEff .915, counterRate 3.7% | 9 | .5550 | 14 (6) | .1086 → V3-PFSP-C1-CANM | pass | BLOCK：reflectmix 1 格结构零 | 0 | .5442 (.1449/.1878) | 35.12 / 17.21 |
| MINIT | miniT | 45 / 653 | highRate 1.4%, avgPoints .121（high9/mid61/low216，voided286） | 10 | .5500 | 16 (9) | .0870 → V3-T8-HLSOUP | block：G4/long 63%、G5/long 66% | BLOCK：3 格结构零（balanced/reflectmix/defreflectgun） | 1 | .2185 (.0576/.0718) | 29.33 / 22.61 |

## 说明与坑

- **六枚没有一枚同时过完 promote + 2P + 人席**，全凭 `pool-add --invite --seat= --arena=0` 进池（`invited=1`）→ 被用户发现后全部 `--retire`；不要把它们当作「过了线的候选」再直接拉回。
- `stage1.coverage[k]` 是 120 格中该技能出现≥3 手的格数；`totalUses` 是总使用次数。`unionN` = 15 个对局里会用到的技能种数。
- perCast 的完整字段（含 raw 计数）在 JSON 的 `stage1.perCast.<target>`；上面只列要点。
- Stage-2 的 forced 臂有已知仪器盲区：当时 `legalActions` 在补珠之前算好 affordable，导致 railgun / laserEye 的 forceHit 偏低（0%/4%）；不要拿这两项的 forced 读数做效度结论。
- `arenaB`（arR/arS/arL）与 noise-floor 来自 stash 里的 `exam4n-arena-1214.tsv` / `arena-noise-floor-1214.tsv`；noise=6 seeds 的中位，极差=各 seed 的极差。
- seatKill 是 26 枚 canonical 人席表（90210/90211，200 局/格）重算后的值——**当时被 invite 放过**；后来已全部退役。
- `promote.txt` 是完整体检段落；`promote` 列只是结论摘要。

## 文件

- `summary.json` — 机器可读；含 coverage、totalUses、targetPerCast、stage2 数、behaviorDistance、gates、arenaB、noiseFloor
- `V3-R1220-*.skill-report.json` — 原始 Stage1+Stage2 JSON（从隔离区拷回档案，不在 champion-map/data/skill-report）
- `V3-R1220-*.promote.txt` — 原 promote 输出