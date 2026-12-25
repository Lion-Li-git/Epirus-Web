# HANDOFF — 2026-12-25 午后自主班收工账（`28 → 29 → 28 → 27 → 25`，`fam=28` 五枚在池，全量阶梯 `≥5.81σ`）

> 写于 `2026-12-25 16:10+08:00`（原定 `14:43 → 16:43+08:00` 两小时自主窗）。  
> 池真源：`champion-map/data/page/pool-members.tsv`（`poolSig=d814e131a3b9`，`rulesFingerprint=7da4f9a6`，`fx-pool1225a`）。  
> 旋钮配置只引用 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)。  
> 技能性价比参照表：[`docs/research/ANALYSIS-2026-12-25-skill-ev-table.md`](ANALYSIS-2026-12-25-skill-ev-table.md)。

## 一、本轮总览（`v2.4.18` 终态）

| 指标 | 开班基线 | 终态（`poolSig=d814e131a3b9`） | 变化 |
| --- | ---: | ---: | --- |
| 池成员数（目标 20–30） | 28 (`14/14`) | **25 (`hard 13 / soft 12`)** | **−3（瘦身且带衡）** |
| 全池覆盖 `OK / 缺口`（`pool-skill-coverage`） | `40 / 41` | **`44 / 34`** | **`+4 OK / −7 缺口`** |
| `hard` / `soft` `arena-noise-floor` 中位 | —（混叠） | **`59.24` / `19.20`**（`hard 37.7–111.1`，`soft -43.6–60.5`） | 几乎零重叠 |
| `arenaOverBand` | 23 | **20** | **−3** |
| `seatKill=0`（canonical `90210/90211`） | 28/28 | **25/25** | 零回归 |
| `invited=1`（既有授权例外） | 1 (`V3-HL-P18HP-s7`) | 1 (`V3-HL-P18HP-s7`) | 零新增 |
| `diff-ladder`（8 组 × 8 seed × 1000 局） | `≥3.8σ`（4×500） | **`16/16 ≥ 5.81σ`（`5.81σ–36.29σ`）** | 全线固实 |
| `js/bundled-champion-pool.js` | ~9.6 MB | **8.77 MB**（`--prune` 清理 3 旧分片） | 更轻 |

## 二、本轮提交链与关键改动

1. **`3140b3d6`**：兼容 bug 修复（`selftest3 DK` 拆分、`arch2` 零初始化 `modeBias`/`tacBias`、`hctx` 复用、`ppo-worker` `transferableIncoming` / 地雷 `payHit` / `logitL2`、`ppo-train` `SNAP_KEYS` 与 opt-in `--lrDecay`/`--wd`/`--logitL2`/`--minibatchKlStop`、UI/CSS/bots/pool-loader/train-server 修复、`build-pool-bundle --prune`、`map-table` 备份改道 `scratch/map-table-bak/`），清理 220 个被跟踪构建产物。
2. **`f3c07b3c`**：原地换代 `V3-CMB-9101 → ARM-CMB9101-V4[soft]`（死电珠 `341→0`，`railgun 79→420@88.3%`，`cannon 33@68.6%`，`2P 98.00%/73.75% PASS`，`floor 81.54`）；修复 Windows `errno -4094`（原子 `.tmp` + `renameSync`）；`ARM-CS2-RESCUE` 留图（`seatKill=2` 未入池）。
3. **`b0a4bb9c`**：落盘 [`ANALYSIS-2026-12-25-skill-ev-table.md`](ANALYSIS-2026-12-25-skill-ev-table.md)（`1 HP = 2 EP`、`0.5 EP/回合`，有限窗 `curse+firestorm` 与 `bigT` 0–4 人连带伤害矩阵）。
4. **`65925ad5`**：新增 `ARM-TR21225-P3[hard]`（`28→29`，`transfer 251@59.4%`、`hard:transfer 1→2`、`railgun 211@82.0%`、`tank 817@74.8%`、`29/29 seatKill=0`）。
5. **`813e57c8`**：按训练范式开 **`fam=28` (`PPO-v2·正则续训与解禁（12-25）`)**（家族区分训练方法，`parent` 连线维持谱系）。
6. **`6cc79b51`**：**1 换 2** `V3-PRO2 + V3-MX8R2 → ARM-PRO2-V2[hard]`（`29→28`，`ΔOK=+2, Δshort=-3`，`G4 0%/0%`、`G5 0%/0%`、反制期望损失 `0.0%/0.0%`，`hard:ring` 与 `hard:tank` 双转 OK `7/7`）。
7. **`6dedcaac`**：**1 换 2** `V3-D1221-EFF3 + V3-D1221-P4CH → ARM-EFF3-V4[soft]`（`28→27`，`8/8` 功能角色全覆盖 `G_role=5.04`、`G=6.98/7.80`、`eff=9`、`holo -90%`、孤咒 `-78%`、`floor 60.48`、`ΔOK=0`）。
8. **`683e8121`**：原地换代 `V3-D1221-BEAM → ARM-BEAM-V3[soft]`（`27→27`，激光眼专精升级：`promote --dry rc=0`，反制期望损失 **`7.9%/7.3%`（中位 `0.0%/0.0%`）**、`G4 44%/32.7%`、`G5 0%/0%`、`场A 34.5%` 穿墙 500 激光眼、`2P 98.66%/80.00% PASS`、`laserEye 3871→4174@50.4%`、`railgun 40→120@75.8%`、死电珠 `-62%`、死爆珠 `-76%`、孤咒 `-87%`、`floor 12.41`、`ΔOK=0`）。
9. **本笔 `W8` 分带重平衡 + 瘦身收口**：`ARM-CMB9101-V4` 升 `hard`（`floor 81.54`），退役 `V3-V2-ECO3-MIR-P3`（与 `V3-D1H1F` 的 `0.0412` 近邻且全方位被支配、无 `mirror` 票）与 `V3-D1F1`（`eff=3` 零稀缺票）⇒ **`27→25`（`hard 13 / soft 12`）**，**`ΔOK=+2, Δshort=-6`**（`hard:railgun 7/7 OK`、`soft:firestorm 3/3 OK`、`hard:cannon 1→2/4`）。

## 三、现役 `fam=28` 五枚主力

| ID | 带 | floor 中位 | 关键收益 |
| --- | :---: | ---: | --- |
| `ARM-CMB9101-V4` | `hard` | `81.54` | 死电珠 `341→0`、`railgun 420@88.3%`、`cannon 33@68.6%`、`ring L5.51/d1.7%` |
| `ARM-PRO2-V2` | `hard` | `59.24` | 1 换 2、`G4 0%/0%`、`G5 0%/0%`、反制损失 `0%/0%`、补齐 `hard:ring`/`hard:tank` |
| `ARM-TR21225-P3` | `hard` | `47.84` | `transfer 251@59.4%`、`railgun 211@82.0%`、`tank 817@74.8%` |
| `ARM-EFF3-V4` | `soft` | `60.48` | 1 换 2、`eff=9`、`8/8` 功能角色、`holo -90%`、孤咒 `-78%`（留 `soft` 守 `bigT`/`cannon`） |
| `ARM-BEAM-V3` | `soft` | `12.41` | 激光眼 `4174@50.4%`、`railgun 120@75.8%`、`2P 98.66%/80.00%`、反制损失 `7.9%/7.3%` |

## 四、激光眼（`laserEye`）机制结论与未入池候选

- **机制结论**：按 EV 表，`蓄能+N连激光眼` 对无防 HP 仅 `0.67–0.75` ROI，`payoffW` 下空放惩罚 `0.8×`；从非激光眼母本（`V3-AR15F`）硬训会被拉回 `tank/sword/snipe`。**有效路径是原地强化已有激光眼专精包**（`V3-D1221-BEAM → ARM-BEAM-V3` 成功验证）。
- **已弃用/留档（不重跑）**：
  - `ARM-Z0P38-V5`：`2P 97.47%/55.63% PASS` 且加 `soft:railgun`，但 `promote --dry` 阻断 **`场A 还手 6.0% < 20%`**（`场B=0.00`、`零出手局 20%`），按硬闸拒入。
  - `ARM-CS2-RESCUE`：`seatKill=2`（仅图上留档）；`ARM-CS2-R2`（龟缩）、`ARM-AR15F-V4/V5/V6`、`ARM-TR21225-P2`、`ARM-MX8R2-V2`、`ARM-Z0P38-V2/V3/V4`、`ARM-CS8-V2`、`ARM-CS7-V2`、`ARM-AR2-V2`、`ARM-EFF3-V2/V3`、`ARM-BEAM-V2` 均已如实淘汰。

## 五、终局缺口与下一步建议

当前 25 枚 `SHORT` 清单（`OK 44 / 缺口 34`）：
- `hard (13)`：`bigT 3/7`、`cannon 2/4`、`mine 1/4`、`miniT 1/4`、`transfer 2/4`、`holo 1/4`、`taunt 2/4`、`laserEye 1/4`、`purify 0/1`。
- `soft (12)`：`railgun 4/6`、`mine 1/3`、`miniT 1/3`、`holo 1/3`、`purify 0/1`、`dualGun 0/1`、`mirror 0/1`。

建议下一班优先顺序：
1. **修 `ARM-Z0P38-V5` 的 `场A`（`6%→≥20%`）**：针对 `V3-Z0-P38R5` 续训时加大围殴/主动反击比例（保留 `railgun 56@80.4%` 与 `laserEye 4000@50.1%`），过门即可把 `soft:railgun` 拉到 `5/6` 并再砍死爆珠/死电珠。
2. **提升 `hard` 端 `laserEye`/`bigT`/`transfer`**：重点看 `V3-D1221-T1B2`（`eff=10`，含 `laserEye`/`transfer`/`bigT` 但 `floor=-43.6`）或 `V3-AR15F`（`floor=39.8`，`G4/G5` 可继续提效），但开臂前先查 [`docs/METHODOLOGY.md`](../METHODOLOGY.md) 避免重证旧结论。
3. **继续关注 `pool-seat-canonical` 杂散文件**：`pool-seat-canonical.mjs` 会往 `champion-map/` 输出 `seat-raw-*.txt`，提交前记得移走（长期可改其默认落盘到 `scratch/`）。
4. **`rebuild-map` 的 Windows `EPERM` 瞬时锁**：`map-table.mjs` 的 `renameSync` 偶发撞文件锁（`build-unified`/`proj-tsne` 已改原子写），可考虑在 `writeTable` 加短暂重试。

## 六、终局验证记录

- 全量 `diff-ladder`（`scratch/logs/ladder-batch-1225-full.json`，`8 组 × 8 seed × 1000 局`）：`16/16 ≥ 5.81σ`（最窄 `pool8:multi reg→spar 5.81σ`，最宽 `pool:long hard→reg 36.29σ`）。
- 退役 `raw` 已全部按 `AGENTS §24` 隔离至 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-25-retire\`。
- 定向门禁（`meta-repo` / `ship-pool` / `ui-contract`）结果见最终提交与收工汇报。
