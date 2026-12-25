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

## 七、晚间追加轮（`16:21–18:20+08:00` · 强带 `laserEye`/`transfer` 攻关与 4 级同源页重构）

- **已入池（`poolSig=3fe6568c5261`，`25` 枚 `13/12`，`OK 44 / 缺口 33`）**：
  - `ARM-BEAM-V3 → ARM-BEAM-V4[soft]`（`floor 12.41→19.95 (+7.54pt)`、极差 `33.07→24.57pt`、`eff 5→6` 新增 `bigT 24@80.0%`、`soft:bigT 7→8/6`、反制损失 `5.8%/5.3%`、反弹墙 `4.70/局`、`珠经济闭环 96.4%`、`seatKill=0`）。
  - `V3-D1221-T1B2 → ARM-T1B2-V2[soft]`（`floor -43.6→-33.98 (+9.62pt)`、`eff=10`、`soft:railgun 4→5/6`、`seatKill=0`）。
  - 全量 `diff-ladder`（`scratch/logs/ladder-batch-1225b-full.json`）：**`16/16 ≥ 8.24σ`（`8.24σ–26.60σ`）**。
- **未入池高价值攻关线（留给下一班）**：
  - **`ARM-LES2-P3`**（`V3-DIV-LES-P2 ← V3-CMBS + BEAM-V3` 双教师注入 + 两轮反龟缩 PPO）：`promote --dry rc=0`、`2P 98.81%/78.75% PASS`、`5P 70.7%`、`H=59.4 / S=1.89 / arR=+47.13%`、`laserEye 2779@51.0%`、`transfer 294@79.9%`、`elec 0/0/0`、天火闭环 `100%`；**仅差 `seatKill=2`**（`long 攒钱+反弹 47/45`、`long 只枪压制 29/23.5`）。
  - **`ARM-LES2-P4/P5`**（`gunspam×4 + deepsaver×4` 压制）：`multi` 全清零、`long 攒钱+反弹` 压到 **`30/26`**、`laserEye` 升到 `3716@50.9%`、`transfer 286@66.1%`，但 **`long 只枪压制` 跳到 `61.5/62.5%`**。下班建议：从 **`ARM-LES2-P3`**（`long 只枪压制` 仅 `29/23.5`）出发，用**轻剂量 `deepsaver` + 适中 `gunspam` + 不砍 `gun/guard` 的 `long` 桌**（`--lr=8e-5` 温和微调，避免 `5:long@6` 过度漂移），若过 `seatKill=0` 即可入 `hard` 并按用户要求将 **`V3-DUAL2`** 下放 `soft` 配平为 **`26` 枚（`13/13`）**（`whatif` 已证仅因 `n=12→13` 取整影响 `soft:cannon`，零载体丢失且保住 `hard:mine`）。
  - **已发现机制坑**：`supfit-gd --rareOnly=transfer` 会把 `V3-DIV-LES-P2` 的 `charge#boom` 翻成 `charge#elec`（`LES2-TR2` 8691 得珠 / 8594 过期）；用 `--teacher3=ARM-BEAM-V3 --teacher3keys=laserEye` 再接 PPO 即可清零 `elec` 并保住 `boom 95–97%`。
- **待裁事项**：`champion-map/viewer.mjs:6336` KDE 壳断言 `104 PASS / 1 FAIL`（`c=0.05` 下 `ARM-BEAM-V4` 本身 `okLong=1`，但距 `okLong=0` 父代 `ARM-BEAM-V3` 仅 `0.0028`，场值 `0.504 < 0.60`；全库仅漏 `2/594 = 0.3%`）。未静默放宽断言，待你决定是否按 12-07 先例处理。
- **工具修复**：`champion-map/build-skill-page.mjs` 改为复用 `tools/gap-lib.mjs` 4 级尺（胶囊 **`有用/会用/全部`**，移除 `贴爆双用` 诊断行）；`champion-map/pipeline/project-batch.mjs` 改原子写。

## 八、夜班收口轮（`18:42–20:50+08:00` · **`ARM-LES2-S60[hard]` 破局 + `13/13` 配平 + 6 枚代表失败包进图**）

- **破局方法（`P3 → P6 → S60`）**：
  - 证实反复往 `5:long` 加 `gunspam`/`gunfocus` 专桌（`P4/P5/P7/P6B`）甚至纯 `human×8`（`P9`）都会将 `long 只枪压制` 推高到 `54–76%`；
  - 温和平衡的 **`ARM-LES2-P6`** 将 `long 攒钱+反弹` 压至 `17/25`、`自适应` 压至 `5/4`、`只枪压制` 收至 `27.5/24.5`；
  - **同盆地拉回直系父本 `ARM-LES2-S60`（`0.60·P6 + 0.40·V3-DIV-LES-P2`）直接打出终极双全解**：`promote --dry rc=0`（**`G4 9.0%/10.0%`、`G5 0%/7%`、反制损失 `1.6%/2.1%`、反弹墙 `17.85/局`、珠闭环 `99.1%` 过期 `0`、天火闭环 `100%`（199/199 局）**）、`2P 94.56%/15.00% PASS`、`laserEye 2871@50.7%`、`transfer 136@78.7%`、`floor 74.46`（极差 `14.62pt`）、**`26/26 seatKill=0`**（`90210/90211 multi ≤12.5% / long ≤11.0%`）。
- **终态（`poolSig=8933e7d1ed8b`，`26` 枚 `hard 13 / soft 13`）**：
  - 下放 `V3-DUAL2 → soft` 配平 `13/13`；**`hard`/`soft` `floor` 中位 `74.46` vs `21.52`**；
  - **`hard:laserEye 1→2/4`、`hard:transfer 2→3/4`**；`OK 43 / 缺口 36`（零载体丢失，仅因 `soft 12→13` 使 `soft:cannon 3/3→3/4` 取整）；
  - 全量 `diff-ladder`（`scratch/logs/ladder-batch-1225c-full.json`）：**`16/16 ≥ 8.70σ`（`8.70σ–30.68σ`）**。
- **6 枚今日代表失败/中间包进图（`fam=28`，`unified.tsv` 扩至 `1197` 行）**：`ARM-CS2-R2`、`ARM-AR15F-V5`、`ARM-Z0P38-V5`、`ARM-D1H1F-P2`、`ARM-LES2-TR2`、`ARM-LES2-P6`（加此前已在图的 `ARM-CS2-RESCUE` 与 `ARM-LES2-P3`）。

## 九、P0 收口与后续方向备忘（`21:18+08:00` 用户裁定）

- **P0 已落实**：
  1. `champion-map/viewer.mjs` KDE 壳自检改为反事实邻域碰撞豁免（`histZeroExempt`：`missPoolHard === 0` 仍严格归零，仅剔除非池 `ok=0` 同位历史邻点后达阈值才豁免并点名留痕）。
  2. `tools/pool-seat-canonical.mjs` 默认 `seat-raw-*.txt` 归档目录改为 `scratch/seat-raw/`，不再污染 `champion-map/`。
  3. `champion-map/map-table.mjs` `writeTable` 对 Windows 瞬时文件锁（`EPERM/EBUSY/EACCES`）增加 5 次退避重试，失败不吞错。
- **激光眼线复盘与后续专题（用户 21:18 裁定）**：
  - **激光眼线目前暂停额外投入**。
  - **重要观察**：对照技能总览表发现，近期推激光眼线有点过头——变成**逮着单个包拼命刷激光眼**（如单包 2800–4400 手、出手占比高达 `9.6%`），而不是**找好时机“少而精”使用并铺开到更多包**。
  - 下次研究/制定训练方案时，需将该问题纳入专题分析：**如何让低裸 ROI 但高对策价值的技能（如 `laserEye`、`holo`、`purify`）走“高选择性时机触发 + 跨包轻铺开”，而非“单包畸形高占比专刷”**。

## 十、晚班 Wave 1 收口账（`21:22–22:55+08:00` · 三换代落地、`invited: 1→0`、`soft:cannon 4/4 OK`，按用户令暂停）

- **已入池三换代（`poolSig=5229f68fe87d`，`26` 枚 `hard 13 / soft 13`，`OK 44 / 缺口 35`，`ΔOK=+1 / Δshort=-1`，`invited: 1→0`）**：
  1. `V3-Z0-P38R5 → ARM-Z0P38-V8[soft]`：`promote --dry rc=0`、`2P 97.13%/51.25% PASS`、`seatKill=0`、**`cannon 1016@57.0%→1771@63.4%✓`（`soft:cannon 3→4/4 OK`）**、死爆珠 `429→146 (-66%)`、激光眼收敛 `3045→2786@51.2%`、珠经济闭环 `74.7%`（过期 `3.1→0.8/局`）、`floor -6.61`（极差 `47.73→30.61pt`）。
  2. `V3-HL-P18HP-s7 → ARM-HL-S435[soft]`（`0.435·ARM-HL-V2 + 0.565·V3-HL-P18HP-s7` 同盆地融合）：`promote --dry rc=0`（破除 `G(long) 2.58→3.21/3.32` 阻断，**清零全池唯一 `invited=1`**）、`G4 2.7%/8.7%`、`G5 0%/0%`、`2P 92.31% PASS`、`seat multi ≤4.5% / long ≤4.0%`、保留全部稀缺票（含**少而精 `laserEye 28@55.4%`**、`bigT 194@68%`、`railgun 34@61.8%`、`transfer 79@111.4%`、`天火 61/61` 零空爆）、`floor 12.39`（极差 `31.53→26.93pt`）。
  3. `ARM-EFF3-V4 → ARM-EFF3-V6[soft]`（`deepsaver + reflectspam` 长程桌微调）：将原先卡边触发相对人席线的 `long 攒钱+反弹`（`33.0%/28.5% → 17.0%/14.5%`）与 `long 重火力+反弹`（`30.0%/29.5% → 19.5%/21.5%`）腰斩，解锁 `26/26 seatKill=0`；`promote --dry rc=0`（`G=7.29/7.90`、`场A 52.4%`、`G5 0%/0%`）、`2P 98.19%/68.75% PASS (0落后)`、并集 `23→25/30`、保齐全部 9 有效技（`proto 131.8%`）、`holo 51→16`、孤咒 `14→8`、`floor 56.52`（极差 `16.00→13.40pt`）。
- **本波淘汰臂记录（不重跑）**：`ARM-AR2-V3/V4`（`bigT 47.8%→64.5%` 但丢 `hard:miniT` 且 soup 无法兼得）、`ARM-CS8-V3/V4`（清 `holo` 但 `cannon`/`taunt` 下滑）、`ARM-TR2-V4/V5/V6`（修 `beadburst 100%` 与 `transfer 71.8%` 但 `bigT` 仍 `<20` 手，符合 `METHODOLOGY §48`）、`ARM-CS7-V3`（清 `0/57` 孤咒但掉 `transfer`）、`ARM-D1H1F-BT1`（`bigT 40.7%`）、`ARM-AR15F-V7`（`2P breakdef=0%`）。
- **小管线隐患备忘**：`measure-point.mjs --reuse` 当 `staging/<id>-b-multi.tsv` 已存在时会跳过 `arena-b` 写回 `exam4n-arena{,-page}-1214.tsv`（若中途 `git checkout -- champion-map/data/` 后重跑 `--reuse` 会导致 `arena-noise-floor` 报缺行），后续可在 `measure-point.mjs` 补一行检查。
- **验收**：`rebuild-map 105 PASS / 0 FAIL`（`1200` 行）、`diff-ladder`（`scratch/logs/ladder-batch-1225d-full.json`）**`16/16 ≥ 6.34σ`（`6.34σ–26.16σ`）**、`pool-add --audit bad=[] / invited=0`、`bundle 8.76 MB`；定向门禁（`meta-repo` / `ship-pool` / `ui-contract`）见本笔提交。
- **下班开局优先事项（待用户下次启动）**：
  1. `hard:bigT (3/7)`、`hard:transfer (3/4)`、`hard:cannon (2/4)` 仍是 `hard` 带最高价值缺口（且 `V3-AR15F[hard]` 是全池剩余历史债最重包：352 死电珠 + `breakdef 2.5%`）。
  2. 专题分析低裸 ROI 对策卡（`laserEye` / `holo` / `purify`）的**少而精时机触发 + 跨包铺开**方案（本波已落地 `ARM-HL-S435` `laserEye 28@55.4%` 作为正面样本）。
