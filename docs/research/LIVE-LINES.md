# 活线登记（谁在哪条线上做什么）· 单一来源

> **快照：2026-12-17 17:27（v2.3.23：低反高效 `T8-2P-G5B-s7` 顶下 soft 带 `V2-ARMFS-CLEAN` · `JSD<0.05` 6→5 对 · `8P multi` 顺正 · 指纹 `c25e7c6f` ‖ `epirus268`）** · 当前版本 `v2.3.23` · `main` 的 HEAD 一律用 `git log -1 --oneline` 现读，本表不写死 SHA。
>
> 2026-10-27 的旧全表（344 KB）已归档：[archive/2026-12-02-doc-sweep/LIVE-LINES-2026-10-27.md](archive/2026-12-02-doc-sweep/LIVE-LINES-2026-10-27.md)。
>
> **更新纪律**：① 每班开头把自己的行改成“活/parked/已并”，动了哪条线写清；② 改状态不必进 CHANGELOG、不必升版本（这是文档面，不是判据）；③ 时刻从 `date` / 产物 mtime 取，不顺着叙事估钟；④ 主工作树 `D:/code/Epirus-Web` 常驻 `main`，实验自开 worktree。

## 一、现在的线

| 线 | 归属 | 状态 | 继续做之前的入口条件 |
|---|---|---|---|
| `main` | 公共脊柱 | **活** | 主工作树常驻这里；当前 HEAD 用 `git log -1 --oneline` 现读，本表不写死 |
| 训练/规则/池研究线 | — | **活**（12-05 14:16 `EXP1–EXP5` 已完结，见 [`FINDING-2026-12-05-exp-next-training.md`](FINDING-2026-12-05-exp-next-training.md)） | `EXP2-JNDR64-RING`（活 64 宽 + `2:multi@3` + `ring:0.14`）过 `promote --dry` / `90210/90211` / `2P 20/20`；`EXP5` 证仅正向 `proto#threat:0.18 + --ecoMix=1 + --unlock=proto` 把 `proto` 可得性从 `2.3%` 拉到 `20.5%`（`45%@5:multi4`）；产物留 `scratch/arms/EXP*`，池未动 |
| **闭环判定线口径** | 12-04 用户裁定 | **已并入默认**（珠 50% / 天火 75%，`audit-lib` 单一来源） | 改这两个数 = 改口径：要重算在册读数并重烘 `skill-report.html`（页面绿线本来就与之一致） |
| **臂的记录层与入口闸** | 12-04 夜 G0 | **已并**（`SNAP_KEYS`/`trainConfig`/`requirePayoff`/`beadSpend*` 新列，`selftest2` T20 钉住） | 别再手写第二份字段清单；新臂的归因一律只读 `.bak.meta.json` |
| 队列 A（贴贴瘦身） | 12-04 裁定 | **已收口/未入池** | A1/A1b/A3/A3b + 裸对照已跑 ⇒ **不重开同族剂量**（`FINDING-2026-12-04-curse-ablation-a1`）：瘦身主要来自"再训一轮"，soft 位会越 40–47% 带 |
| 队列 B（珠闭环） | 12-04 裁定 | **前提判死/未入池** | 只有 `railgun`/`laserEye` 会花珠；`beadSpendW` 发奖 4 次 / 6000 局，属"机会≈0 ⇒ 要改配方不是改口径"（`FINDING-2026-12-05-bead-loop-b1`）。要再推只能动 `--ecoMix/--ecoPreset/--penDeadElec` |
| 队列 C（多稀有键覆盖） | 12-04 裁定 | **C1 已拒/未入池；C2–C4 不开** | `armor` 49 次归因 → 0 格 ⇒ `--unlock` 只改探索期；**零先验键教不进**是三批共同结论（`FINDING-2026-12-05-arm-breadth-c1`） |
| **覆盖队列 D/N/M/P/R/Q/S/T/U/V/W/X/Y** | 12-05 续班 + 白班严审 | **已收口/全 7 枚未入池**（`P6` 实测塌 2P 阶梯已回退 `PG-CN`，待 2P 混训修补） | 目标从"每键深度"改回**跨包覆盖率**，尺换成**逐局可得性**（`game-availability.mjs`，已通过选项 A+C 并入 `champion-gate --pool` 的只读列）；**7 枚 `promote --dry` 候选白班全链核验后均未入池**：`P7`/`P8L` 踩 `90210/90211 seatKill=2`、`U3`/`M2`/`S1`/`T1` 2P 考卷失败且大多源自 `--noise=0` 死容量起点；`P6` 虽 `90210/90211` 通过且强化 5P，但 2P 规则替身输率 `79.5%`（`PG-CN` 为 `0.0%`）把 `pool:2p` 困难→普通压成 `0.73σ`（分不开），已回退保持 36 枚原池（`P6` 留作下班 2P 混训起点）。**其余结论不变**：别再开 PPO 加剂量与蒸馏臂 ‖ `--noise=0` = 死容量 ‖ `"母本画像预测 shapeKey"` 规则已作废。 |
| **白班两裁**（12-05 留） | 用户 | **① 选项 A+C 已并（只读）· ② 已落地** | ① `PROPOSAL-2026-12-05-coverage-caliber` 的选项 A+C（`availabilityOf` 抽至 `game-availability.mjs` 单一来源，`champion-gate --pool` 并排显示只读 `av≥20%` 与 `有家≥50%` 两列，仅对 `--paths=` 候选列双轨 `✅/❌`）已并入，原 `POOL_QUOTAS` 锚不动；② 在册成员裸续训入口闸**已上**（`requirePayoff` 第 ③ 条，T20 钉住） |
| **对局内可得性线（新尺 + 队列 D/N/M）** | 12-05 03:5x–04:3x | **活**（臂已判，池未动） | 尺 `training/proto2/game-availability.mjs`（新列族 `gk*`/`av_*`/`home_*`/`nHome`）；基线与判定见 `FINDING-2026-12-05-game-breadth-and-coverage` ‖ 可推的是**已有 ≥15% 雏形的 (包,键) 对**，零/薄先验别再开臂（C1 + D5 + N3 三次独立失败） |
| 训练侧 Phase 3.1（`curse#blocked`） | — | **已收口/未入池** | 机制代码已回滚，实验补丁在仓外 quarantine；不重开同一剂量，除非有新机制 |

## 二、当前交接

- **12-17 17:27（v2.3.23 换代：`T8-2P-G5B-s7` 顶下 soft 带 `V2-ARMFS-CLEAN` + `Fam 28` 7 枚进图 · `epirus268`）**：
  ① 复测 `v7 Fam 9/11` 代表：`Ldemo`（`reflect 0.4%`）在现行 `promote --dry` 全五道门**实测通过**（`场A 32.0%`、`穿墙 40`、`G 5.79/3.58`、`G4 23.7–26.7%`、`G5 12–17%`、`charge 闭环 80.9% / railgun 86.8%`），与 `T8-s114` 同属低反高效分支；
  ② 基于 `T8` 与 `Ldemo` 在 `2.0` 规范架构（`v:92 / obs6 / hid2=64`）推进四轮跨线精调，**产出 [`T8-2P-G5B-s7`](../../docs/artifacts/T8-2P-G5B-s7.bak)（wid `870c9cb727e63a4d`）一替一顶下 `soft` 带 `V2-ARMFS-CLEAN`**（池仍 `27` 枚：`hard 13 / soft 14`，被替包 raw 按 `AGENTS §24` 移入仓外隔离区）：`2P 40g` **`98.06%`**（最差 `63.75%`）、`promote --dry` **exit 0**（`5P 68.0% / E 13% / F 29.5% / 穿墙 260 / G 7.64 & 7.12 (S=2.016) / G4 16.7%/23.7% / G5 7%/0% / 珠 59.6%`）、`90210/90211` **28 格全 `≤22.5%`（`seatKill=0`）**、`Arena B = 16.4389pt`、`Stage-1` 均胜 `51.6%`（`14/30`, **`charge 76.4%(933)`**, **`railgun 99.3%(289)`**, **`snipe 91.4%(280)`**, **`miniT 100.0%(30)`**, `refl 11.4%`）、池最近邻 `JSD 0.0691`；消除 `MINE-H5-P1 ↔ V2-ARMFS-CLEAN`（`0.0474`）紧对（`JSD<0.05` `6→5` 对，池中位最近邻 `0.0546→0.0575`），`§155` 十项全绿（`miniT 6→7`、`bigT 15→16`）；`probe-diff-ladder`（`seed=77000 × 1500g`）`2P 34.2/43.5/51.8%`（`5.4σ/4.9σ`）、`5P multi 7.0/18.5/23.6%`（`9.5σ/3.3σ`）、`5P long 9.6/21.3/30.2%`（`8.8σ/5.6σ`）、诊断 `3P multi 31.3/41.3/45.5%`（`5.8σ/2.3σ`），`probe-place` `8P multi` 由 `41.7/40.0/43.1` 顺正为 **`41.7/44.6/48.4`**；
  ③ 将千问昨晚代表 **`EFF-E3B-s7` / `DIV-MX8H-s7` / `ISL2-E3B-s7` / `ISL6-RICH-s7` / `ISL9-D30-s11` / `TA3-A00-s7`** 连同 **`T8-2P-G5B-s7`** 并入 `Fam 28` 完成 `measure-point --ver=2.0 --fam=28 --bake`（`1070` 行、页内自检 `105 PASS / 0 FAIL`），详见 [`FINDING-2026-12-17-ldemo-transfer-and-overnight-map.md`](FINDING-2026-12-17-ldemo-transfer-and-overnight-map.md)。

- **12-17 01:1x（夜班收尾：第六～八波 ‖ 两条准入门的实证副作用）**：外岛供给已**榨干**——剩余 12-16 探索件对现役最近邻 `STYL-CMN-FAIL1 0.0053 ‖ FREE-CMN-FAIL1 0.0206 ‖ STYL-PGW-FAIL1 0.0293`，全在现役附近 ⇒ 下一批外岛只能**造**（冷启动 + 非典型奖励面），不是在存量里挑。
  两条**惩罚/塑形旋钮的副作用**已实测并记账：① `--holoPen=0.25` 的 `EFF-E3B-s7` 人席更好（`只枪压制 0–1%`）却被 `promote --dry` **rc=6 阻断**——四面反弹墙下**穿透卡零命中**（母本 `V2-E3B` 在册是 `pass`）⇒ 不入池，再用 holoPen 必须同笔带穿墙约束；② TZPUR 线在 `tankline/heavyfire` 两格**五根权重都恰好 50.0%**、加倍到 80 局仍是 40/80 ⇒ 是**座位对称均势**，`>50%` 门在这里等价于"劣势座位也要赢"，属机制问题不是剂量问题（提级成 [`METHODOLOGY §158`](../METHODOLOGY.md)）。
  量具补一处：`tools/probe-shield-value.mjs` 现在能用 `--pack=<权重文件>` 量**池外候选**（拒绝与在册枚同名 / 读不出 wid 就响亮拒绝），默认 `--subj` 里退役的 `HOLO-MINI8-P4` 也换成现役三枚；holo 那条负结果已回原尺复测（母本 −38.8% → s7 −22.5%，方向对但 8 格只 3 格转正）。CI：`gates`/`pages` 对 `133e130b ‖ d332a705 ‖` 后续提交全绿，线上 = **v2.3.22 ‖ epirus267**。

- **12-17 03:0x（夜班第二段：外岛面试收线 ‖ 存量普查 ‖ 池子健康账）**：`main` = **v2.3.22 不变**（三波候选都不过门，一个字节没动产品）。
  `Z0-P23-RICH` 血统四通道全试过（`mix` 席 1→7、5 人桌权重、`--shapeKey=sword:0.08→0.18`、`--dmgW=0.15→0.30`）都推不动 F 门（0.7–2.9%，线 20%）与 `mix` 格（40–49%）
  ⇒ 收线，提级 [`METHODOLOGY §160`](../METHODOLOGY.md)（归因先跑对照件）与 §161（后验 credit 造不出出口）。
  存量 76 枚普查：考卷 PASS 30、`promote --dry` 零阻断 2 枚（`PFSP-E1-TFCOMBO` 0.0895 ‖ `PFSP-B1-DUAL` 0.0708），**但两枚都是 12-06 退役件 ⇒ 不重招**（§162：先查 `pool-history.tsv`）。
  **池子健康账（白班先看这条）**：80 局尺复测现役 27 枚，5 枚有 ≤50% 格，最差 `TAR9W64-FIX` 均 64.00%（4 格 0.0%）、`COMBO5K-MULTI-PPO` `beadburst 0.0%`——**而它们今天 `promote --dry` 都是 rc=0** ⇒ 2P 考卷与阻断门不同轴，要不要给考卷补阻断属判据变更要用户点名。
  `tools/pool-add.mjs` 新增入池当刻「牌面距离」三行留痕（只记录不阻断）；总账见 [`OVERNIGHT-2026-12-16-diversity.md`](logs/OVERNIGHT-2026-12-16-diversity.md) §十六–§三十四 与 [`FINDING-2026-12-17-island-supply.md`](FINDING-2026-12-17-island-supply.md)。

- **12-17 00:4x（v2.3.22 换代 ‖ 五波臂判决 ‖ 千问夜班）**：`main` 现读为基线，**外岛 `STYL-MX8CN-P3`（wid `807ee72d520c4a9a`）顶下 hard 带 `PGW64-ECO3`**，池仍 27 枚（`hard 13 / soft 14`）；准入链一次跑完（`promote --dry` exit 0、2P `98.38%/67.5%`、人席 `90210/90211` **seatKill=0** 最大格 17.0%、`measure-point --bake --fam=28` 105 PASS、`pool-add --audit` 干净、`check-canonical-seat` 27×1、`--part=ship-pool` D234 绿），`epirus266→267` 四方戳同步，夹具 `fx-pool1215b` 未变（被替那枚不在 `hard[:4]+soft[:1]` ⇒ 免全池重扫）。换代后账：`tank 16→15 ‖ taunt 11→10 ‖ cannon 8→9`、`ring 20→19`、蓄能票 `11→10`、天火票 6、`JSD<0.05` `7→6` 对；阶梯 `pool:2p` `34.2/43.4/52.7`（5.4σ/5.4σ）、5P 两模式四步 4.7~9.3σ，`probe-place` 8P multi hard 32.9→**41.7**。
  **对通宵班计划的三条实测纠正**：① 线 1 的前提不成立——`STYL-MX8CN-P2` 的 3P 面**弱于** `PGW64-ECO3`（`C3R 0.223 vs 0.245 ‖ P3 0.335 vs 0.397`），真正可用的是它被 `pfsp` 治过人席的那粒后代；② 3P 台阶二偏紧的因**不是**强弱带对调（`--banddef` 复原后 multi 侧 3.93 vs 3.67 无可测差），而是 `lv:regular` 那一席脚本，详见 [`FINDING-2026-12-16-3p-ladder-attribution.md`](FINDING-2026-12-16-3p-ladder-attribution.md)，且**注册规则是 ≥2σ、3P 不在此账内**；③ `gate-all --auto` 的判定与门的读取面不符已修（新增 `tools/gate-surface.mjs` + `auditSurfaceRouting` + `--plan`，见 CHANGELOG 12-16 23:3x）。
  **负结果也入账（别再重跑同族）**：`--holoPen=0.25` 与 `--minePen=0.25` 都只砍用量不抬按次有效率（holo `netEffectRate −5.4%→−7.2%`；mine `triggerRate 6.5%→4.6/5.1%`）；低锚拆近重复对（`anchorKlW=0.02`）打穿 2P 考卷；低反射非高地底座（`TFW64-SIX2-SOFT-PPO`）过不了 2P 门。**下一班入口**：新件 `STYL-MX8CN-P3` 的 `② 买得起却不射 49.2%` 属输入面问题（`--penDeadElec` 与 12-06 的 `lamExp+beadSpendW+charge:-0.20` 都试过，兑现率 11.7→14.3/15.3%），要再推得动 `obs6` 特征面（`js/train/policy2.js` ‖ `training/proto2/arch2.mjs` 孪生账，要用户点名）；另外 `purify` 全池只剩 `DIV-LEW-P1` 一枚载体，`V2-DG-MIR4-PPO` 仍同时扛 `rod/dualGun/mirror` 三键 ⇒ 这两枚不是自由换代位。明细 [`OVERNIGHT-2026-12-16-diversity.md`](OVERNIGHT-2026-12-16-diversity.md)。

- **12-16 22:4x（通宵班交接计划归档 · 给千问接手 · 仅增文档未改池与代码）**：基于 `v2.3.21` 现测 `3P multi 30.8/41.1/45.0%`（`6.0σ / 2.2σ`）与 `3P long 31.7/43.1/48.3%`（`6.6σ / 2.9σ`），写入 [`PLAN-2026-12-16-overnight-3p-diversity.md`](PLAN-2026-12-16-overnight-3p-diversity.md)：明确以 **线 1 `STYL-MX8CN-P2` 加练人席抗压顶 `PGW64-ECO3`**、**线 2 `E3B/COMBO5K` 带穿甲反弹墙保底重训顶 `COMBO5K-MULTI-PPO`**、**线 3 `V2-FS-CLEAN` 轻量补 2P 回 `hard` / `STYL-TZPUR-FAIL1` 补 2P 考卷** 在不丢稀有技能有效率与不多拆家族（固定 `Fam 28`）的前提下补齐 `3P` 区分度并推开高地外风格。

- **12-16 19:4x（v2.3.21 · 2P 强弱带校准：4 枚对调 · 覆盖率总量不变）**：`LEW64-SOFT-KIT`、`V2-COMBO2P-ARM-PPO` 升入 `hard`，`V2-FS-CLEAN`、`V2-E3B-F60-PPO` 降入 `soft`；池仍 27 枚（hard 13 / soft 14），`pool-add --refresh` 后全员 `seatKill=0`、`check-canonical-seat` 27×1、`pool-add --audit` 通过。2P `pool:2p` `41.8/41.5/47.9` → `37.8/44.0/52.5`（困难→普通 −0.27±1.78pt 0.1σ → **+6.20±1.73pt 3.6σ**；普通→简单 +6.33→**+8.47±1.77pt 4.8σ**）；5P multi `7.3/16.7/25.9`（8.0σ/6.1σ）、long `9.7/18.9/33.5`（7.2σ/9.5σ）；`probe-place`（200g）5P multi `30.9/42.4/50.7`、long `35.9/49.6/52.6`、8P multi `32.9/35.0/43.1`、long `35.2/40.6/45.4`；全池 quota 技能总量不变（hard 带 cannon 3→2、全池仍 8/27），最小 JSD 0.0265；`diff-ladder-claims.mjs`、bundle/manifest/pool-packs 与缓存戳 `epirus266` 同步。

- **12-16 17:3x（v2.3.20 · `STYL-HOLO-P2` 替换 `HOLO-MINI8-P4` + 7 枚风格化探索入图 + 家族并轨 `Fam 28`）**：`STYL-HOLO-P2`（`HOLO-MINI8-P4` 底 `holoPen=0.25 + 2P/5P 混训`）替换 `hard` 带 `HOLO-MINI8-P4`，池维持 27 枚（`hard 13 / soft 14`）；`promote --dry` 全绿（2P `98.25% / min 72.5%`、5P `60.9%`、`G4<=29.7%`、`G5<=12%`）、人席 `90210/90211` `seatKill=0`（`15.5% / 18.5%`）、前线 `B=51.49pt`、`cannon 77→80 / miniT 4→5(1.000) / drain 50→65 / taunt 43→68 / jinshield eff 12.2→18.0`。另将高地外 `STYL-MX8CN-P2`（`ALL(0.51,-0.19)`, `JSD=0.1304`, `promote --dry` 全过，因人席 `只枪压制 46–47%` 踩 `seatKill=3` 暂不越权入池）与 5 枚代表性失败/阻断样本（`STYL-E3B-P2` / `STYL-CMN-FAIL1` / `STYL-PGW-FAIL1` / `STYL-TZPUR-FAIL1` / `FREE-CMN-FAIL1`）全部 `measure-point --bake`（`1062` 行）进图；调整 [`champion-map/pipeline/family-classifier.mjs`](../../champion-map/pipeline/family-classifier.mjs) 按 `ppo-eff2p` 范式把近期 10 枚与本批 7 枚统一并入 **`Fam 28`**（`Fam 29` 消除）。`pool:2p` `41.8 / 41.5 / 47.9`、`pool:multi` `6.3 / 17.3 / 26.8`、`pool:long` `8.9 / 19.4 / 29.0`，同步 `diff-ladder-claims.mjs`、分片包与 `epirus265`。

- **12-15 22:3x（v2.3.19 · DIV-LES-P2 替换 DIV-LES-P1 · 2P 微调 + 稀有技能保持）**：`DIV-LES-P2`（`2PFT-LES-s11`，父本 `DIV-LES-P1`）替换 hard 带 `DIV-LES-P1`，池保持 27 枚（hard 13 / soft 14）；`promote --dry` 通过（2P 考卷 95.81% / 最差 53.75%）、人席 `90210/90211` `seatKill=0`、`measure-point --bake`、全池 Stage-1（fixture `fx-pool1215a→fx-pool1215b`）+ 新包 Stage-2、`check-canonical-seat` 27×1、`ship-pool` 通过；旧包 skill-report raw 移入仓外隔离区。2P `pool:2p` `43.7/44.3/47.9` → `41.1/42.9/47.9`（困难→普通 0.3σ→1.0σ，普通→简单 2.0σ→2.9σ）；5P multi `6.1/14.9/26.8`（7.9σ/8.0σ）、long `7.7/19.5/29.0`（9.5σ/6.2σ）；`probe-place` 5P multi `30.4/40.3/50.9`、long `29.4/45.5/50.8`、8P multi `30.7/40.9/42.1`、long `32.0/42.1/41.1`；全池 min JSD `0.0265`、`JSD<0.02` 0 对；`tools/diff-ladder-claims.mjs`、bundle/manifest/pool-packs、缓存戳 `epirus264` 同步。

- **12-15 19:25（产品容错/教学修复 + HOLO 送盾先验开关对照 · 规则/训练/池未动）**：修复 `js/pool-loader.js` 整表回退后 `resetForRetry` 不恢复懒加载清单（回退后 30s 重试永远失效、UI 将正常成员误判坏包，见 `tools/probe-pool-loader.mjs` 新增回归）；`js/ui/ui.js` 种子 0 的 `slotSalt` 不再落 0（`|| 1`）；`guide.js` 第 3 课与 `rules-panel.js` 全息 FAQ 改按现行逐层破盾口径；`tools/smoke.mjs` 新增 `--http` 本地服务器并接进 CI browser 作业，真正覆盖生产池分片懒加载（`index.html` 补内联 favicon 消 404）；`tools/probe-shield-value.mjs` 新增 `--support=0|2`、默认被测包去掉退役 `V2-MINI-CAN-ARM8`；全 27 枚池包 × support 0/2 × seeds 4242–4245（`P12a2` 追加 4246/4247 共六 seed）× 5P/8P × multi/long × 80 局：OFF 加权 HOLO 净点数率 `−43.23%` / ON `−36.81%`，OFF 使用 `0.123` 次/局 vs ON `0.067`，平均名次 `49.60 / 49.70`；OFF 在 `V2-ARM-CLEAN`（`−12.67pt`, 配对 95% CI `7.28`）与 `P12a2-TANK-2P`（`−14.69pt`, CI `9.00`）显著变差 ⇒ 按用户条件**保留页面送盾先验**、未关闭、未重跑全库。核对到全库 A/B 轴与池 `skill-report` 工具本来就是 support0 口径；页面 support2 与 `probe-diff-ladder`/`probe-place` 0 口径的分叉仍在（两工具头注已标警示）。门禁已跑：`spec-run 118/118`、`engine-rules 64/64`、`engine-fuzz 13/13`、`ui-contract 9/9`、`ship-pool 1/1`、`meta-lint 3/3`、file:// 与 HTTP smoke、2P battle 均绿。

- **12-15 17:3x（v2.3.18 · 5 组换代落地 + 强弱带校准 + 阶梯/普查全链重烘 · 缓存戳 `epirus263`）**：完成 `DIV-LES-P1`（替 `PFSP-A1-LES2`）、`DIV-LEW-P1`（替 `LEW64-BEAM-C2-PPO`）、`DIV-H6-P2`（替 `H6-ARMFS-HRD`）、`HOLO-MINI8-P4`（替 `V2-MINI-CAN-ARM8`）、`MINE-H5-P1`（替 `H5-MINEARM-SNAP`）全部 5 组 `measure-point --bake`（补全 `promote.tsv` 缺列、87 维行为签名与分版投影 `1050` 行）+ `90210/90211(0杀)` + `pool-add` 入池换代；随后将 `V2-E3B-F60-PPO`（`+66.0pt`）/`PFSP-C1-CANMINE`（`+38.9pt`）调入 `hard`，将 `V2-COMBO2P-ARM-PPO`（`+5.3pt`）/`MINE-H5-P1`（`+17.9pt`）调入 `soft`（维持 `hard 13 / soft 14`、`§155` 十项全达标）。全池 `JSD<0.02` 清零（最小对 `0.0270`），`probe-place` `5P multi` 难软 `29.4 / 40.1 / 50.9`、`5P long` `28.1 / 45.5 / 50.8`、`8P long` `32.6 / 41.1`，`probe-diff-ladder`（1500g）`pool:multi 5.6/15.5/26.8%`（`8.9σ/7.6σ`）、`pool:long 8.0/19.7/29.0%`（`9.3σ/6.1σ`）；升级 `fixtures.tsv` 为 `fx-pool1215a` 重扫 27 枚 `Stage-1` + 5 枚 `Stage-2`，更新 `diff-ladder-claims.mjs` 与 `epirus263` bundle。

- **12-15 16:1x（提效开关 `--holoPen`/`--minePen` 落地 + 风格分散与提效实验收口 · 未改正式池）**：[`training/proto2/ppo-worker.mjs`](../../training/proto2/ppo-worker.mjs) 与 [`training/proto2/ppo-train.mjs`](../../training/proto2/ppo-train.mjs) 新增可选 `--holoPen`（回合界限精确对账 + `AnchorBuf` 去全息锁）与 `--minePen`（自覆盖全罚 + 仅低威胁/小桌过期罚），默认 `0` 下同 seed `wid`（`f414d06e6fdbb345`）逐位不变、`selftest2` 38/38 与 `selftest3` 全绿。产出 **5 组全部通过 `2P + promote --dry + 90210/90211(0杀)` 的一替一候选**（`DIV-LES-P1` 替 `PFSP-A1-LES2`、`DIV-LEW-P1` 替 `LEW64-BEAM-C2-PPO`、`DIV-H6-P2` 替 `H6-ARMFS-HRD`、`HOLO-MINI8-P4` 替 `V2-MINI-CAN-ARM8`、`MINE-H5-P4`/`MINE-H5-P1` 替 `H5-MINEARM-SNAP`）：仿真全池置换可消除全部 `<0.02` 近重复对（`1→0`）、池最近邻 JSD 中位数 `0.0374→0.0530`（`+41.7%`）、`§155` 十项全达标且真实池 `holo` 盲送砍降 93%（`43→3`、`−38.5→−3.0`）。详情与未过边界见 [`FINDING-2026-12-15-efficiency-diversity-training.md`](FINDING-2026-12-15-efficiency-diversity-training.md)。

- **12-15 14:3x（`v2.3.17` 规则/界面修复上线收口 · 指纹 `c25e7c6f` · 戳 `epirus262`）**：同步 `6f6bb9f2`（大雷镜面 `t1/t2` 连带与 `D23`、真死亡状态清理、`baguaExtra` 独立层、`champion-pack` 花括号配对解析、终局收缩即时生效及 27 枚 `skill-report` 重扫至 `c25e7c6f`）的版本号（`v2.3.16→v2.3.17`）、`epirus262` 缓存戳与 `CHANGELOG` 记账，并只重算 27 枚在册池 `exam4n-arena-page-1214.tsv` 与 `arena-noise-floor-1214.tsv`（中位极差 `21.42pt`，`D237` 全绿 0 缺口）；其余非池全库图谱与历史探针快照按用户裁定免重跑。

- **12-15 12:1x（后续规划落盘 · 不开工训练）**：用户裁定 `tank`/`sword` 属基础技能不做硬压消废，后续优先推进 **`holo` 裸包净效转正**与 **`mine` 低触发/自覆盖治理**，次优为 `ring` 1 手断链拆因、`mirror` 廉价复制只读选拔参考及 `perCast` 接入候选体检提示；完整方案见 [`PLAN-2026-12-15-percast-followup.md`](PLAN-2026-12-15-percast-followup.md)。

- **12-15 12:0x（第二批收编 · 25 技 `stage1.perCast` 入表 · `e5a3c84f`）**：[`tools/skill-value-lib.mjs`](../../tools/skill-value-lib.mjs) 继续补齐 `mirror` / `ring` / `purify` / `taunt` / `snipe` / `dualGun` / `rod` / `tank` / `sword` 共 9 技（总计 **25 技**，全表仅余 0-EP `ji` 与已在 `bead` 闭环的 `charge` 及 `curse`/`firestorm` 在外部计数），27/27 全池重扫并重烘 [`skill-report.html`](../../champion-map/skill-report.html)。实测直接揭出：两枚 `mirror` 载具（`V2-DG-MIR4` / `V2-ECO3-MIR`）`100%` 在用 3 EP 复制 ≤1 EP 廉价卡（均价仅 `0.04` / `0.32 EP`）；全池 66 次 `rod` `modeA=0`、`modeBTriggered=0`（`0%` 实际挡雷）；`CMB-9101` 聚能环 `59.2%` 1 手断链而 `V2-EC3A` 仅 `13.4%`；`sword` 对无反目标溢价率高达 `60–68%`。

- **12-15 11:4x（第一批收编 · 16 技 `stage1.perCast` 入表 · `e5a3c84f`）**：[`tools/skill-value-lib.mjs`](../../tools/skill-value-lib.mjs) 新增 `scoreGamePerCast`，将 `cannon`（含 `cannonCountered` 扣除与阶段成本）、`bigT`、`laserEye`、`mine`（3 回合跨回合生命周期）、`miniT`（高/中/低价值拦截）及常规防御 6 技（`guard/reflect/bagua/shift/jinshield/armor` + `shift` 次轮八卦 + `jinshield` 判定 + `armor` 火弱兑现）全部纳入 `stage1.perCast`（共 16 技），`pool-skill-report --stage=1 --all-pool` 27/27 重扫通过并重烘 [`skill-report.html`](../../champion-map/skill-report.html)。接下来准备第二批规则盲区（`mirror` / `ring` / `purify` / `taunt` / `snipe` 等）。

- **12-15 11:2x（研究探针清障与 `pool-skill-report` `perCast` 接入 · `e5a3c84f` · 池/规则/训练未动）**：修复 [`tools/probe-rare-value.mjs`](../../tools/probe-rare-value.mjs)（`transfer` `voided` 重复累加/重名键、`transfer.from` 匹配 `destDamaged`、`railgun`/`drain` `from` 匹配重定向，自测升至 7 条）与 [`tools/probe-shield-value.mjs`](../../tools/probe-shield-value.mjs)（`lethalSaved` 须 `blockedHp>0` 且当回合存活，自测升至 6 条；`V2-E3B / COMBO5K / V2-MINI` 救即死由误算 `7/3/17` 修正为 `3/2/13`）；抽至单一真源 [`tools/skill-value-lib.mjs`](../../tools/skill-value-lib.mjs) 并以独立列族 `stage1.perCast` 接入 [`tools/pool-skill-report.mjs`](../../tools/pool-skill-report.mjs)（全池 27/27 重扫 0 fail）与 [`skill-report.html`](../../champion-map/skill-report.html)；第一批重复/有错漏的 `probe-rare-skills.mjs`、`probe-firestorm-loop.mjs`、`probe-miniT-eff.mjs` 按仓规第 24 条移入仓外隔离区。

- **12-15 00:1x（原型制御/全息屏障按次有效率 · `e5a3c84f` · 池/训练/消融未动）**：新增 [`tools/probe-shield-value.mjs`](../../tools/probe-shield-value.mjs)，显式 `setSupportPrior(0)` 并在 meta 自证，避免把页面送盾注入当成包本体行为。原型/全息按“普通挡0.5、高优先挡1、反伤每HP计1”；全息再对“无收益地给普通动作目标套盾”每次扣 `−1`。两 seed 真池：V2-E3B 原型 `20.2%`、COMBO5K `24.6%`；全息毛点数率 `13.7% / 9.6% / 18.4%`，净点数率 `−35.3% / −48.1% / −39.0%`，说明三枚裸包都存在普通动作白送盾。V2-MINI 的27次有效出手中13次真救即死（已按 `blockedHp>0` 且当回合存活口径复核）、23次保护链招，仍是三者里救援质量最高的。电磁炮同步退回既有闭环率之外的单次兑现率。详见 [`FINDING-2026-12-14-shield-value-caliber.md`](FINDING-2026-12-14-shield-value-caliber.md)。

- **12-14 23:45x（稀有技能按次有效率标度 · `e5a3c84f` · 池/训练/消融未动）**：新增 [`tools/probe-rare-value.mjs`](../../tools/probe-rare-value.mjs)，只认结算 action 事件作为真实出手，在 27 枚真池的 `5P/8P × multi/long × 2 seed × 80局` 上分测转移、电磁炮、摄魂的机会与按次兑现。转移按“Σ转走 HP ÷ 真实出手 ×100%”计，一次转 2 点即 200%：PFSP `48.7%`、V2 `46.3%`，损耗主要来自约一半出手没有转走伤害；LEW 75 颗新电珠中 61 颗过期、只接成 14 次付费电磁炮；V2 130 次摄魂有 85 次同时造成伤害并回血。主标度按卡种定义，旧 `closure.rate` 继续只作局级兑现率。详见 [`FINDING-2026-12-14-rare-skill-value-caliber.md`](FINDING-2026-12-14-rare-skill-value-caliber.md)。

- **12-13 21:0x（v2.3.16 · `Z0-P38-ZPEN` 原位替换 `Z0-P38-REFLECT` · 标志解耦复盘 · 戳 `epirus261`）**：
  - **入池替换**：`Z0-P38-ZPEN`（[`Z0-P38-ZPEN.bak`](../../docs/artifacts/Z0-P38-ZPEN.bak)，`Z0-P38-REFLECT` 自训 `placeW=0.35 + privCritic=1 + zeroThreatDefPen=0.12` 无 `defCreditW`、`bagFix=0`）原位替换 `soft` 档 `Z0-P38-REFLECT`：`2P` `97.63% / min 65.00%`、`eval-5p` `1st 36.5% / Δ+4.1pt`、真池 `s4242` 六格全正、`Arena -11.5711pt`（极差 `37.251pt`）、`90210/90211 seatKill=0`、`Stage-1 miniT 5→6`、`taunt 11→10`、蓄能/天火闭环 `11/7`；`V2-MINI-CAN-ARM8` 2 臂（`P8L`/`P8L2`）因 `seatKill=4`/短程掉点拒入（详见 [`FINDING-2026-12-13-training-p38-zpen-arm8.md`](FINDING-2026-12-13-training-p38-zpen-arm8.md)）。
  - **地图与池产物对齐**：补全 `promote.tsv` 第 428 行缺列与 `rulers.tsv` `a-v2coop-exam-1213`，刷新 `behavior-signatures.tsv`（`1021×87`）、`1.8/2.0` 分版投影、`probe-diff-ladder` / `diff-ladder-claims.mjs` 与 `epirus261` 懒加载分片（`v2.3.16`）。

- **12-13 19:5x（v2.3.15 · 规则与产品收口发布 · 指纹 `e5a3c84f` · 戳 `epirus260`）**：
  - **规则与产品上线**：落地激光眼逐层破盾 + 全息不顶掉施放者次轮八卦（`5a990411`）、产品审计修复（梦魇死锁 / 池局内冻结与容错冷却重试 / `#inp-seed` / 2P 解包缓存 / 脚本席记忆修复），补正 [`js/ui/rules-panel.js`](../../js/ui/rules-panel.js) 全息 FAQ 矛盾与 `**` 字面星号、补全 [`.github/workflows/gates.yml`](../../.github/workflows/gates.yml) `np` 缓存键范围，发版 `v2.3.15`（`epirus260`）。
  - **激光眼新规则对全库影响评估**：`1,020` 枚包 `sk_laserEye` 均值仅 `0.067%`、`sk_holo` `0.367%`；`27` 枚池 `skill-report` 22/27 轨迹零变化、`Stage-2` 663 项 `verdict/pass` 0 变；Arena 6-seed 地板 `MAE = 1.166 pt`（`mean = -0.305 pt`，`9/27` 逐位不变），暂无需重跑全库图谱。

- **12-13 13:2x（v2.3.14 · 撤除产品外挂、`1213` 全库重跑与 85 维行为地图）**：
  - **产品推理无外挂化**：[`js/train/evo.js`](../../js/train/evo.js) 移除 `BIGT_PUSH / DRAIN_PUSH / SUPPORT_PRIOR` 硬编码偏置；规则指纹 `a6f1d42d → 3680e5c4`，重扫 27 枚池成员 `skill-report` 与 [`arena-noise-floor-1213.tsv`](../../champion-map/data/arena-noise-floor-1213.tsv)（`44.77pt` 中位极差），刷新内置 `2P/3P` 元数据；缓存戳 `epirus258 → epirus259`。
  - **`1213` 全库重测与 `85` 维多尺度 t-SNE**：完成 `1,020` 枚在盘活跃包全量重跑（`A=a-v2coop-page-1213`、`B=b-arena-page-1213`）；以 `85` 维行为签名替换旧 `12` 维坐标并按样本规模自适应 `LR`/困惑度（总图 `2D Spearman 0.664 / 3D 0.725`）；裁除 `135` 枚 `v7` 失权叶子，`17` 枚 `2.0` 失权归档包仅留 `谱系图` 并恢复正常配色与悬停旧数据提示。新发现与后续建议详见 [`FINDING-2026-12-13-noheuristic-behav-map.md`](FINDING-2026-12-13-noheuristic-behav-map.md)。

- **12-12 21:1x（`Z0-P38-REFLECT` 全技能面、第 2 回合与 `0/1 EP` 消融复盘 · 池/源码未动）**：
  - **短程垫底（`soft` 档）**：纯 `soft` 池 `ε=0` 200g×2 测得 `5P multi place 36.7 / 1st 8.25%`、`long 48.8 / 14.5%`；混合池 `ε=0.1` 下 `5P/8P multi` 仅 `29.5/30.8`（同档 `V2-ARM-CLEAN 56.4/55.2`、`LEW64-SOFT-KIT 49.5/55.6`），仅 `8P long` 达 `58.7`；`JSD` 最近邻 `0.1299`（差异化成立）。
  - **第 2 回合与 `0/1 EP` 拆解**：现役池对手在第 2 回合 `78–100%` 反弹，而 `P38` 第 2 回合 `0%` 反弹——`5P multi` 仍有 `48% gun`（`96/96` 全被弹回），**`8P multi/long` 仍 `91%/94% gun`**（`170/182` 与 `172/188` 被弹回）。拆分候选屏蔽证明：`reflect` 为免费 0-EP 技，`maxOppEp=1` 硬禁自保会让 `5P/8P long` 掉 `−12.4/−17.6pt`（`1 EP` 防枪是刚需）；P1 的 `noReflectLow` 涨分实为 `8P multi` 换 `bagua` 的局部红利（`5P/8P long` 反而转负）。
  - **全技能面严重坍缩**：Stage-1 纸面 `Geff=9.80`（`cannon 76/120`、`laserEye 65/120`，缺 `tank 0`、`sword 2`、`firestorm 0`），但真池局因三键（`reflect+bagua+ji`）占 `70–78%`、`defRate 42–64%`，`myEp≥2` 窗口仅 `0.4–0.6/局`（少 `V2-ARM-CLEAN` 5.5–9×），输出 `76–85%` 退化成 `gun`，`sword/tank/firestorm=0`、`snipe` 200 局 2–27 次、`laserEye/cannon` 仅 `0.13–0.51/局`。详见 [`FINDING-2026-12-12-p38-full-audit.md`](FINDING-2026-12-12-p38-full-audit.md)。

- **12-12 20:4x（P2 `obs6` `oracleDef` 重测与精确率实测 · `e172a189` · 池/线上产品未动）**：
  - **`obs6` 公开精确率已大幅高于 11-02**：[`obs6-oracle-pr.mjs`](../../scratch/p0-seat-np/obs6-oracle-pr.mjs) 测 `obs6` `xin`（80 维）对同时被攻的预测精确率，`Z0-P38-REFLECT` 8P multi `@rec33%` 可格挡精确率达 **`82.9%`（`AUC=0.785`）**、`5P long` **`51.9%`**（旧版仅 10–12%）；`V2-ARM-CLEAN` 2P `79.0%`、8P multi `37.2%`（注意当前 `obs6` 仅末端 `hid2` 扩至 64，前端 `seatH=16/hid=32` 未扩）。
  - **修 `supfit-gd` `oracleHook`（`e172a189`）**：修 `oracleSubset=1` 读 `atk.pid===undefined`、修 `snipe→gun`/`railgun→transfer` 目标匹配、补轮次与 `_acctKey` 同步。
  - **`obs6` `oracleDef + selfTeacher=V2-ARM-CLEAN` 五臂对照（`DW10/DW04/DW02/DW10-PPO/SUBSET`）**：`defWeight<1` 连带压低母本自然防御致 `DW04` 塌到 19–22；`DW10`/`SUBSET`/`DW10-PPO` 的 8P 时机与名次仍均未超母本（`SUBSET` 8P multi `49.8` / long `44.4` vs 母本 `55.2 / 55.3`）。详见 [`FINDING-2026-12-12-p2-obs6-oracle-pr.md`](FINDING-2026-12-12-p2-obs6-oracle-pr.md)。

- **12-12 20:0x（P1 实测完结 · `--auxThreatW` 证伪回滚 · 池/源码未动）**：
  - **P38 重归一化消融**（s4242/4243 × 200g）：去零威胁白防（`maxOppEp=0`）收益为 0；全禁 `reflect/guard` 让 `8P long` 掉 `−17.5 / −26.1pt`；**仅在 `maxOppEp≤1` 禁 `reflect`（`noReflectLow`）让 `8P multi` 两 seed 稳定 `+6.9±5.3 / +7.4±4.8pt`（`30.8→37.7 / 33.6→40.8`）**。
  - **CMINE `INJ` 8P 配对**：`CMINE-8P-ADD8`（追加 `8:multi@1,8:long@1`）将 `8P multi/long` 从 `CTRL` 的 `22.5–27.7` 拉到 **`57.2/53.6` & `53.9/52.9`**（地雷增 5–7×），`promote --dry` 8/8 全绿，但 `2P reflectmix=0%`；提高 2P 占比（`ADD8B`）修回 `2P 96.3%` 却把 `8P` 重新洗塌到 `24.5–25.0`。
  - **`obs6` `hctx` 辅助威胁头证伪**：先验证默认路径 `--auxThreatW=0` 与改前 `wid` 逐位一致（`b7c925e0d0c01535`）；开 `--auxThreatW=0.15` 虽抬升 `AUC(hctx→blk)`，但在 `ARM-CLEAN`（`8P long −5.5/−9.0pt`）与 `CMINE`（`8P −23/−34pt`）均显著伤分。已回滚 `pg-lib`/`ppo-worker`/`ppo-train` 改动（补丁留 `scratch/p0-seat-np/aux-threat-head.patch`）。详见 [`FINDING-2026-12-12-p1-ablation-cmine-auxthreat.md`](FINDING-2026-12-12-p1-ablation-cmine-auxthreat.md)。

- **12-12 14:5x（P0 技能效果量具与合波地雷归因）**：`promote` 新增 8P multi/long 真池只读栏与父代配对差；正式探针落逐局 JSONL；合波地雷按 `sourceShares` 记回原埋雷决策。两 seed×200 局复测显示 CMINE 退化须分模式分三段，MINI-ARM8 仅稳定复现 8P long 退化，P38 是高覆盖/高频率而非漏防。结论与后续臂见 [`FINDING-2026-12-12-p0-skill-effectiveness.md`](FINDING-2026-12-12-p0-skill-effectiveness.md)，原始账在 `evidence-2026-12-12-p0/`。**池、权重、线上产品未动。**

- **12-12 12:1x（v2.3.12 · 规则边界修复）**：回合末死者存活窗口、双藤甲回滚、镜面挑衅履约、地雷转移豁免/落点链爆/均分归因、非有限人数与悔棋历史一致性修复；规则指纹 `a6f1d42d`（权重未动），27 枚池 skill-report 重扫，缓存戳 `epirus258`。定向门禁与 2P/8P 真机回归全绿。

- **12-11 20:5x–21:1x（v2.3.11 · `Z0-P38-REFLECT` 替换 `Z0-P6-CLEAN`）**：P31（P6×P30 25/75 权重 soup；父边 `Z0-P6-CLEAN`，P30 记在 soup.sources）再做 1.5k 反弹专项（`reflectspam` + 强锚定）⇒ `seatKill=0`（去 P6 带、两批 canonical）、2P 95.13% 过门、5P 40g 34.5%、反弹格 multi 12/18 · long 26/30；白防 90.8% 基本未动。已 `promote --dry` 8/8、`measure-point --bake`、`pool-add --tier=soft`，池保持 27 枚（P6 退役）；`diff-ladder-claims` 按新池重测（5P multi 6.3/15.6/25.7、long 9.4/20.6/31.1、2P 39.5/43.4/50.3）；默认 `probe-diff-ladder --pool` 改为 1。

- **12-11 14:3x–15:0x（历史 · `Z0-P6-CLEAN` 入 `soft` 池，现已被 P38 替换）**：零先验冷启洗杂子代 [`Z0-P6-CLEAN.bak`](../../docs/artifacts/Z0-P6-CLEAN.bak)（`wid=fd5d5014a26c4875`，父节点 `Z0-P6-FIX` 登记 `fam=27`；解决 `D-57`）完成全链准入（`promote --dry` 8/8 全绿、`measure-point --bake`、`pool-add --tier=soft --invite`，池 `26 → 27` 枚 `hard 13 / soft 14`）。人席 `90210/90211` 在 1 席全程刷反弹格有 `seatKill=4`（`multi 38.5%/42.0%`、`long 61.5%/49.0%`），已按 `--invite` 实写留痕并与 `check-canonical-seat` 27/27 对账；`tools/diff-ladder-claims.mjs` 已按 `seed=77000 × 1500` 重测更新；`README.md` 同步至 27 枚现状（暂保 `v2.3.9`，待后续发版补 CHANGELOG）。

- **12-09 夜（开局反射均衡）**：8P 池内 r2 反弹 86%；强制反事实 反弹 27.3% > ジ→剑 16.0% > ジ/枪 4.7%；eval-5p 正相反（枪 70.3 > 反弹 67.1 > 正常 64.0）。训练局 50% `buildOpps` + 25% 自对局 + 25% 池包；`buildOpps` 枪系 r2 仅 ~19%，无 farmer/deepsaver。结论/调整提案见 [`FINDING-2026-12-09-opening-reflect-equilibrium.md`](FINDING-2026-12-09-opening-reflect-equilibrium.md)。**池/权重/考卷未动**。

- **12-09 20:5x（v2.3.8 · toast/清理）**：导入/导出/异常 10 处 `alert()` → 页内 `#toast`（`role=status`，4.2s）；`js/pool-packs` 的 42 个孤儿分片挪仓外隔离（在册 26 不动）；缓存戳 epirus254。

- **12-09 20:4x（v2.3.7 · 移动端/无障碍）**：8P 手机速览条 ≥5 席吸顶 + 右缘渐隐；`nav.tabs`/`#modal-root`/`#logbox` 语义、弹层焦点归还、`#a11y-status` 读屏状态、`prefers-reduced-motion`；CI 补 6P/7P 终局。缓存戳 epirus253。**池与权重未动**。

- **12-09 20:3x（v2.3.6 · 名次分接入）**：`placeScore`（池名次分）落成 `tools/placement-lib.mjs` + `tools/probe-place.mjs`；`promote --dry` 固定印 5P 存活名次、`eval-5p --place` / `probe-pool --place` 可选行；**盐=0 的 8P 旧读数作废**（产品盐下 8P 困难/普通/简单 = 31.7 / 46.8 / 59.2）。脚本桌按产品夹具：5P 46.2 / 8P 49.8（对真人是上界）。**池与权重未动**。

- **12-09 19:2x–19:3x（审查小修 · 未推送）**：缓存戳统一（`bundled-champion.js` 的 `mxatg6qa` 补成 `epirus251`，D8 补「index.html 内所有 `?v=` 同戳」断言并用改回旧戳反证过）‖ 新局日志首行在池分片 resolve 后重写（修前永久显示「加载中」）‖ `gates.yml` browser 档先 `build-pool-bundle --split` 再跑三档（生产懒加载路径首次进回归）‖ 文档：本表快照、README `R1..R66`、`docs/README` `R66/N28`、`bots.js` 的 `tiers` 指引。**池与权重未动**。

- **12-05 05:1x–06:1x（续班第二段 · T/U/V/W/X 五波）**：**"扩容是死的"这一条改了开臂规矩**——`--noise=0` 的 `-w64` 副本功能上仍是 24 宽（3132/3132 个新增参数训 6000 局不动 ‖ 与同 seed 真 24 宽臂逐字同分）⇒ 新增 `requireLiveWidth` 入口闸 + `widen-pack` 尾部印「活的新增行 40/40」，`selftest2` T20 输入 13→**17**（摘掉接线当场红，已实测）。
  ‖ **shapeKey 通道推广成功但不条件化**：`U2`/`U3` 在另外两枚独立母本上各造出 `ring` 家 75%/67%（5~8σ），但受奖格**都不是最大涨幅**（含 T1 共 0/4 局部化），漏的轴向是**席位数**不是模式；`U1` 反而把母本雏形 32%→15% ⇒ 记失败模式。
  ‖ **剂量对照 `X1` 归零**：只加 `8:multi@4` 不给 `shapeKey` ⇒ ring 一格没动 ⇒ T/U 的增益来自条件化奖励本身。
  ‖ **同量程家账重算**：全池 36 枚 × 60 局/格 ⇒ 基线 **42 个家**（14 枚包 0 家）、每局 4 vs 并集 16 = **4.0×**；18 对臂-母本 **新增 20 / 丢掉 11 / 净 +9**，可采纳组合 **42→50**（§七之十）——旧写的「17→22、净 +4」作废。
  ‖ `T1-DRR3E-RING-COND.bak` 过 `promote --dry`（第 6 枚）‖ **池未动、未发布**。
- **12-05 03:5x–05:1x（续班 · 用户方向修正）**：新造**逐局可得性**尺（`game-availability.mjs`，三条自证 ‖ `--prod=1` 吃玩家档 ε）‖ 量出**池的覆盖率有 3.5× 是纸面的**（每局非ジ种类中位 4 vs 并集 14；产品 ε 档并集 18 ⇒ 差距 4.5×，**且与评估温度无关**）‖ `requirePayoff` 加第 ③ 条（在册成员裸续训 = 响亮拒绝）‖ **D/N/M/P/R/Q/S 七波 40+ 枚臂**：
  ① 归因找到正确的因——**`payoffW` 只给硬编码名单发奖**（`ppo-worker.mjs:411`），名单外（ring/bigT/holo/curse/jinshield/firestorm）改不动 ⇒ 按名单重下 R 队列的样本外预测，命中 **6/6**（按"即时/铺垫"只有 1/6）；
  ② 量程这一课——60 局/格重量后**"成家"从 8 枚压到 4 枚**（1σ≈6.5pt，20 局档的跨线不算）；
  ③ **`M2`/`P7`/`P8`/`P6` 四枚过了 `promote --dry`**（五道地板 + G4/G5 + 自检），全是原地替换自己母本；`D6` 三把尺全赢却被 **G5 双模式阻断**；
  ④ **现池可推面已见底**：名单内 × 家高 25–49% 的对全池只有 9 个，本夜 9 个做完 ⇒ 再涨要改归因面（9 → 35+ 对）或 coldstart。**池未动**、**未发布**。
- **12-04/05 夜（本版 `v2.2.7`，第五～第十批）**：闭环判定线抬到 50%/75% 并收成单一来源 · 回合上限差一已修（`>=`→`>`）· 规则指纹纳入 `js/train/policy2.js` · 2P 阶梯注册成新列族 `pool:2p` · 臂的落盘记录补齐归因字段（含 `arenaShare`、`shapeHits`、`beadSpendEvents/Bonus`）· 两道入口闸（宽度 + payoff）· `map-table-selftest` 去假红 · 废臂报告出库（对账后只挪 2 枚，E2 是 map 节点留档）。**池未动**、**未发布新版**（`v2.2.7` 仍是 12-04 白天那次入池的版本号）。
- **发布/tag（12-09 现读）**：`git tag` 最新 **`v2.1.16`**，`gh release list` 最新 **`v1.8.44`** ⇒ `v2.2.x`–`v2.3.4` 的池换代全部**未打 tag / 未出 Release**（按规矩要点名）；线上以 Pages 推送为准，最近一次 `gates`/`pages` 双绿 = `0e240c71`（12-09 21:0x，v2.3.8）。
- **池（12-11 v2.3.10 现读）**：**27 枚（`hard 13 / soft 14`）**；规则指纹 **`e28d9ad2`**；`champion-map/data/skill-report/` = 池 27 + 冷启动图节点（P28/P27/S9/T2-RICH 等）。
- **训练侧**：PPO 跨环境多技能（`--ecoMix`/`--unlock`/`--unlockProb`/`--payoffW`/`--shapeKey`）；
  ⚠ **12-05 实测**：拿在册成员当 `--up` 做**无 `payoffW` 的裸续训**会把它自己的稀有键洗掉（`PROTW64-ECO3-PPO` 的 `proto` 12 格 → **0 格**）
  ⇒ 续训默认带 `--payoffW≥0.4` 是本批唯一净正向操作结论；`train.mjs --selftest`（38 条 + 六腿 + 浏览器↔训练逐位同分）与 `knobs --check`（暗键 0）本地通过；CI 不跑训练。
- **起点宽度（开臂前必查）**：现役池 **26/26 枚已是 `hid2=64`**（`v:92 / obs6 / S1o / dof=287`，12-09 逐枚分片现读，与 README 声明一致）；要再扩容就用 `widen-pack --hid2=64`，**但一律用默认 `--noise=0.05`**：
  12-05 实锤 `--noise=0` 扩出来的是**死容量**（新增行入边 `widen-pack.mjs:88` 与出边 `:92` 两头全 0 ⇒ 梯度恒 0；
  该副本训满 6000 局后 **3132/3132 个新增参数仍为 0**，与同 seed 的 24 宽臂在两表共有的每一列上全等（143 条逐桌×键 + 11 条逐桌胜率 0 处不同））。
  **默认噪声同样 `max|Δlogit|=0.00e+0`（行为不破）却收得到梯度**（活容量臂 `W1` 训后新增 40 行全非零）
  ⇒ 入口已拦：`requireLiveWidth`（`--noise=0` exit 2，纯测量副本要显式 `--allowDeadWidth=1`），`selftest2` T20 钉住。
  ⚠ 12-04 那批 `scratch/arms/*-w64.bak`（`--noise=0`）**功能宽度仍是 24**：从它们开的臂读数有效，但不许写成"64 宽的结果"。
  （历史注：36 枚时代那句「全是 19681 参数」是误述；现役 26 枚已按 README 声明逐枚核过。）
- **产品侧行为实现（`js/`）改法**：本段**没动 `js/`**（新尺与闸都在 `training/` + `tools/audit-lib.mjs`，`js/train/evo.js` 不在 `FINGERPRINT_FILES` 里，只读加函数不触发重烘）。
  唯一还没落地的产品侧候选是给 `training/proto2/ppo-worker.mjs:411/469-545` 的 `payoffW` 归因补"环境成立才付"分支——
  **那是训练实现（不在 `js/`）+ 新判据**，按 AGENTS §15/§10 要用户点名才动；`js/train/policy2.js` 与 `training/proto2/arch2.mjs` 是孪生账，改一边必改两边。
- **文档**：`docs/research/` 新增 `PLAN-2026-12-04-overnight.md`、`FINDING-2026-12-04-curse-ablation-a1.md`、`FINDING-2026-12-05-bead-loop-b1.md`、`FINDING-2026-12-05-arm-breadth-c1.md`、`evidence-2026-12-04-closure-recalc/`、`evidence-2026-12-04-arms/`；
  12-05 续班再加 `FINDING-2026-12-05-game-breadth-and-coverage.md`（主账）、`PROPOSAL-2026-12-05-coverage-caliber.md`、`PREREG-2026-12-05-env-coverage-dqueue.md`、`HANDOFF-2026-12-05-late-night.md`、`evidence-2026-12-05-env-coverage/`（含 `queue-read.mjs` / `home-delta.mjs` / `pool60.tsv` 与 `arms*.sh`）。
- **artifacts 审计（12-02 18:xx）**：`docs/artifacts` **919 个跟踪件/179.6 MB**；`dedupe-artifacts --audit` 为 **965 包 / 947 权重 / 10 重复组 / 11 份 tracked 冗余 / unregistered=0**；池 34/34 覆盖全绿。11 份冗余实测**不能按 dedupe 清**（`kept/MANIFEST` 双登记 + 既有 211 条断链）⇒ 已回滚，仓库无 artifacts 删除。
- **仓外（两批合账，按 §24 只挪不删）**：12-02 的 52 个未跟踪 v2.2.0 中间件（9.8 MB）在 `cleanup-2026-12-02-v220`；29 个 git 跟踪脚本/证据（0.8 MB）仍留 `scratch/`；`_pruned-20261202`（173.6 MB）在回收站，唯一副本 3451 件/743.2 MB 留 quarantine。12-04 批：G0 测试件在 `cleanup-2026-12-04\scratch-g0\`，4 枚未入池分片在同目录 `js\pool-packs\`；本夜新臂（`A1*` `A3*` `B1*` `C1*`、`TMS5W64`、`TNW64`）留在 `scratch/arms/` 待收工同批出库（`registry.tsv` 无名）。
  12-05 续班 + 白班批：经对账 `registry.tsv` 后，已按 §24 将 `171` 份已结题/死容量废臂迁出至 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-05\scratch\arms\`（附 `manifest.tsv`），`scratch/arms/` 仅保留 18 份在册引用件及昨晚/今晨待复用标本（`P6-PGCNCANNON`、`P7`、`P8`、`P8L`、`S1`、`M2`、`T1`、`U2`、`U3`、`W1`、`TA-H1-S600-w64LIVE` 等）。

## 三、历史

- 旧活线表的完整历史在归档快照里；当前表只保留“现在谁在哪条线上”，不再重复十月的逐日追记。
- 任何需要旧分支/旧 worktree 结论的读法：先看归档快照对应行，再到 `docs/research/archive/2026-12-02-doc-sweep/` 找同日期的 HANDOFF/RESULTS。
