
> **历史账**：v1.x–v2.0.4 的版本节（约 7400 行）于 11-08 白班被裁出本文件且当时未留档；
> 11-08 午后补档 ⇒ 全文见 [docs/CHANGELOG-archive-2026-11-08.md](docs/CHANGELOG-archive-2026-11-08.md)（自 e6d926ce^ 逐字导出）。

> 产物点名（D82）：ARM-D1F50.bak, ECO-F15-P4.bak, ECO-F15.bak, MN-A6-U1S55.bak, GMS-78.bak, M4U-55.bak, PD3P-65.bak, BTCM-2P5.bak, BTCM-77.bak, P14-DIV3.bak, ZW-35.bak, FS-TR-BT3.bak, P14-35.bak, HF68-50.bak, Z0P38-W1.bak, AP4V-80.bak, EL24-50.bak, P4C-HF6.bak, CSDG-H1.bak, EH-F65.bak, P4C-HF4.bak, MT-CM6-BT1.bak, PR-D1H-BT6.bak, T1B2-CL4.bak, P4C-HF2.bak, AR13F-H3-MT1.bak, ECO-CL-S50.bak, KD-CAN4.bak, TN-PRO3.bak, AR13F-H3.bak, MT-UP1.bak, FS-CS7-MT2.bak, KD-CAN3.bak, FS-TR-BT2.bak, SH-HOL1-S50.bak, SH-HOL2-H8.bak, CN-CS8-GS3.bak, MR-HL-R1.bak, PR-D1H-S65.bak, MT-CM6-S65.bak, TN-PRO2-P2.bak, FS-CS8-S55.bak, UP-CM6-P1.bak, FS-CS7-S65.bak, BT-AR15-S30.bak, SW-HP12-P1.bak, ARM-HL-V2.bak, EXP-ECO-HIGH.bak, EXP-ECO-ZTP.bak, MN-AR13-P1.bak, MN-AR13-P3.bak, MN-AR13-P4.bak, CN-MARM-P1.bak, CN-MARM-SD1.bak, CN-MARM-SP1.bak, CN-MARM-SP2.bak, T8V3-R2C.bak, T8V3-R2-S40.bak, T8V3-R2-S40P.bak, T8V3-SP50.bak, V7B5-PPO-P1.bak, V7B5-PPO-P4.bak, V7B5-P6.bak, V7B5-M2.bak, V7LDM-SD-S1.bak, V7LDM-PPO-P1.bak, V7LDM-PURE-SD.bak, V3-P4C.bak, P4C-P1.bak, P4C-P2.bak, P4C-S65.bak, V7B5-SD-S1.bak, MN-CM6-P11.bak, PROTW64-ECO3-PPO.bak, PROTW64-X1-SOFT2.bak, PROTW64-H2-SOFT.bak, LES2-PROTO-SOFT.bak, TFW64-COMBO-PPO.bak, RGMNW64-MINE3-PPO.bak, RGMNW64-SOFT-KIT.bak, LEW64-SOFT-KIT.bak, LES2W64-BEAM-C4-PPO.bak, TFW64-CTRL-B1-PPO.bak, TMW64-CHAIN-B2-PPO.bak, PGCNW64-FIRE-C1-PPO.bak, LEW64-BEAM-C2-PPO.bak, PGW64-FIRE-C3-PPO.bak, DG-PG2-ECO-A6.bak, DG-PG2-SOFT-A3.bak, DGW64-PPO.bak, MNW64-ECO.bak, PROTW64-ECO.bak, TAR9W64-FIX.bak, PGW64-ECO3.bak, PGW64-PPO-6K.bak, FS-PPO-6K.bak, TN-PPO-P2.bak, LES2-PPO-6K.bak, RING-PPO-P2.bak, TN-PPO-6K.bak, RING-PPO-6K.bak, BENCH-LES2-ppo-w64f.bak（原 7 枚 chain-evidence 中转包 P4C-UP2 / V7B5-PPO-P2 / V7B5-P5 / V7B5-M1 / DG-PG2-ECO-A9-COV / DG-PG2-SOFT-A5 / DG-PG2-SOFT-A7 已于 2027-01-02 收口入 champion-map/data/chain-meta.tsv 并冷备仓外；上一批 38 个 band/seg 原始快照见 docs/research/STATUS-2026-11-13-night4-zcode.md §三B/§四）。

### v2.4.53 换槽撤回记录（01-02 夜班 · 版本未发即撤）

夜班曾以 `pool-batch-swap` 全链试换 `ARM-BEAM-V4→V2-FS-CLEAN`（`epirus332` 预升后**已整体退回**：pool 表/bundle/人席/阶梯 claims 定向恢复 `1860fa17`/`53ae2f7e` 面，重灌 b 轴后 rebuild 106 PASS、`ship-pool` 绿、覆盖回 `OK 58/60`）。撤回账：换槽后 6 种子补齐显示该件 `arR6=74.4` 为软带第 2 强，倒挂 `22→30/144` 恶化 +8；真实 `switchJs=0.0827`（预扫 0.0957 系扫描器吃旧代次读数），soft 均值仅 +0.0025 不达线。全账 `FINDING-2027-01-02-v250-sprint.md` §六。

## v2.5.0 — 01-02 午班（**历史首达全池 `60/60` 满覆盖（`hard 30/30 + soft 30/30`，0 欠票）** ‖ `MN-MP3B[hard]` 替 `MN-A6-U1S55` + `TN-HW6[hard]` 替 `TN-PRO3` ‖ 5 枚失败代表批量入图 ‖ 训练/归因/孪生特征/前端全套缺陷修复 `fp 7da4f9a6→b7b58b41` ‖ `fx-pool0102a` ‖ `epirus333`）

> 产物点名（D82）：MN-MP3B.bak, TN-HW6.bak, CS7H1.bak, DP-S1.bak, MINE-W2.bak, M4U-MW2.bak, MN-MP4.bak, ECO-R2W7S85.bak, EL-R2W7S80.bak, HF-R2W6.bak

- **01-02 晚班补充（本地加载提示修复 + AI 思维简报 + 路线 A 盲弹/挑衅/换招专项三件原地升级，`poolSig 5c302c0821f6 → 0ceaa9bd1dfc`，`invited=0`）**：
  - **训练侧路线 A 旋钮（[`80bda9f7`](https://github.com/Lion-Li-git/Epirus-Web/commit/80bda9f7) + [`6f8d7d9a`](https://github.com/Lion-Li-git/Epirus-Web/commit/6f8d7d9a)）**：在 [ppo-train.mjs](training/proto2/ppo-train.mjs) 与 [ppo-worker.mjs](training/proto2/ppo-worker.mjs) 新增默认关闭的 `--quietDefPen`（含仅在多人静局低能 `aliveLen≥3 && oppMaxEp≤1 && 无珠` 且 `pPure>20%` 时触发的自限解析铰链）、`--tauntOppProb` 与 `--tauntRespondW`（限定 `n≥3` 多人局），破除 R2 饱和梯度消失并保住 1v1 混合防御；`rulesFingerprint` 保持 `b7b58b41`，默认路径同 seed 逐位一致（`wid=880be770c8259fc6`）。
  - **三件全门零豁免原地升级（`pool-batch-swap` 全链；`whatif ΔOK=+0`、覆盖保持 `60/60` 满格、`hard:bigT` 效票 `7→8`）**：
    - `ECO-R2W7S85.bak[hard]` 替 `ECO-F15-P4`（`0.85×ECO-R2W7+0.15×ECO-F15-P4`，`wid=2a1703ec3b93bfba`；纯中转源 `ECO-R2W7` 记入 `chain-meta.tsv`）：R2 盲反弹 `100%→33%(28.8%)`、挑衅 `33%→100%`、换招 JS `0.0473→0.0665(+40.6%)`、反弹出手 `3274→1345(-59%)` 有效率 `18.6%→22.0%`、2P `98.91%/min 85.63%`（0 落后）、`promote --dry --support=0 EXIT=0`、B 轴 `x2=0.662`、双种子人席 `seatKill=0`。
    - `EL-R2W7S80.bak[soft]` 替 `EL24-50`（`0.80×EL-R2W7+0.20×EL24-50`，`wid=ddbb7ea2e7fdbe9d`；纯中转源 `EL-R2W7` 记入 `chain-meta.tsv`）：R2 盲反弹 `100%→50%(42.4%)`、挑衅 `33%→100%`、换招 JS `0.0333→0.0547(+64.3%)`、反弹出手 `1928→898(-53%)` 有效率 `18.8%→20.7%`、2P `95.50%/min 50.63%` 过门、`promote --dry --support=0 EXIT=0`（`G4 5.0%/28.3%`、花珠 `85.7%`）、双种子人席 `seatKill=0`。
    - `HF-R2W6.bak[hard]` 替 `HF-MTQ4`（单父直系，`wid=66dbb9ac307c2cab`）：R2 盲反弹 `100%→17%(22.0%)`、反弹出手 `7125→2798(-61%)` 有效率 `18.0%→28.8%`、`miniT 0.354→0.522`、8P 真池配对胜母本 `+20.0pt(multi)/+4.3pt(long)`、2P `97.38%/min 61.25%` 过门、`promote --dry --support=0 EXIT=0`（`E 1%`、`场A 25.9%`）、B 轴 `x2=0.655`、双种子人席 `seatKill=0`。
  - **24 池终态改善**：全池平均 R2 盲反弹概率 **`68.6% → 60.0%`**（`-8.6pt`）、平均挑衅合规 **`11.1% → 15.3%`**（`+4.2pt`）、平均 `switchJs` **`0.0761 → 0.0771`**；修掉 [measure-point.mjs](champion-map/pipeline/measure-point.mjs) 读取已归档 `coords-gen3-1105.tsv` 的陈旧路径；`diff-ladder`（`fast`：8 组 × 4 seed × 500 局）**16/16 正序分离且 `≥3.06σ`**，`LADDER_CLAIM` 已自动同步；退役 `ECO-F15-P4.json` / `EL24-50.json` / `HF-MTQ4.json` 已按 AGENTS §24 隔离至仓外。

- **训练/归因/引擎/前端缺陷修复（`rulesFingerprint 7da4f9a6 → b7b58b41`）**：
  - **PPO 管线修复**：[ppo-worker.mjs](training/proto2/ppo-worker.mjs) 补齐 `reflect` 分支 `e.by === 'armor'` 的藤甲反伤 `payoffW` 与 `payHit[ai]=1`（消除 `--wastePen` 误罚）；解耦 `--isFix=1` 的离策略截断 IS（`isWeight = min(1, exp(oldLogPi - behaviorLogPi))`）与 PPO 信任域裁剪（`ratio = exp(logPi - oldLogPi)`），修复 `--unlock` 低概率动作遇 `A < 0` 在 Epoch 0 即被截断归零的问题；`--pierceW` 补齐 `card.pierce.reflect`（激光剑破反弹）；同种子默认路径（`payoffW=0`）改前/改后 `wid = 1b0cb57f1278f387` 逐位一致（`AGENTS.md §17`）。新增 `selftest2.mjs` `T24` 行为回归。
  - **伤害归因与清场统一**：[audit-lib.mjs](tools/audit-lib.mjs)（`preShrinkClearStats` / `aggressionProfile` / `densityProfile` / `ringWallProbe` / `attackAttribution`）、[pg-train.mjs](training/proto2/pg-train.mjs) 与 [evo.js](js/train/evo.js)（`voidScan` / `countClears`）统一支持 `damageCreditShare`（`sourceShares` / `attributedTo` / `byPids`），修复激光眼/天火/地雷/爆头在 `--clearW` 与评测中的系统性漏计；`D106` 增补激光眼/天火清场断言。
  - **孪生特征与引擎细节**：[policy2.js](js/train/policy2.js) `obs3b` 修 `acts[k].e.key`；孪生对 [policy2.js](js/train/policy2.js) / [obs3.mjs](training/proto2/obs3.mjs) 修 `beadAfford` 读 `cost.beads` / `def.energyNeeds` 与 `pierceVsVisible` 改为 `t1.baguaExtra && cand.key === LASER_EYE`（新增 `browser-parity.mjs` `P9` 回归）；[resolve.js](js/core/resolve.js) 修 `purgeSelf` 单状态 `n > 1` 不发 `amt: 0` 幽灵 `heal` 事件、补齐聚光炮/避雷针反噬/合二为一的 `sourceShares` / `attributedTo` 归因并更正两处过期镜面注释（`tests/spec.js` 扩至 126/126，新增 `R60e`）。
  - **导包与训练场产品面**：[champion-pack.js](js/champion-pack.js) 对齐 `arch2.mjs` 拒收多载荷 `.bak`（`reason: 'multi-payload'`，`D110` 增补断言）；[index.html](index.html) `#tr-up` 与 [train-server.mjs](training/server/train-server.mjs) 更新为 10 枚现役池包（默认 `MN-MP3B.bak`）；[trainer.js](js/train/trainer.js) 补齐 `beadburst` 构成 20 基准；[ui.js](js/ui/ui.js) 补 `remoteToken()` URL 清洗、`payoffW <= 0` 现役池前置拦截与 2.0 池代表评测。
- **双件原地升级入池与换锚（`pool-batch-swap` 全链，`poolSig=5c302c0821f6`，`invited=0`，`fx-pool0102a` 全池 24 枚重扫，`fam=22`）**：
  - **`MN-MP3B.bak[hard]`** 替 `MN-A6-U1S55`（单父直系，`wid=e799ead33436fbe5`）：采用「负地雷基础费 `mine:-0.10` + `payoffW=0.35` + `minePen=0.30` + `clearW=0.10` + 轻锚 `0.025`」4800 局筛选，`hard:mine` 在新锚 `fx-pool0102a` 下达 **`96 @ 32.3% PASS`**（+7.3pt 余量），**翻绿 `hard:mine 2→3/3`，全池首达 `OK 60 格 / 未达标 0 格（hard 30/30 + soft 30/30，0 欠票）`**！`holo=0`、`swJs=0.0602`、6 种子 `arenaB` **`129.62 → 138.96`（`+9.33pt`，全池第一）**；2P 80g **`98.81% / min 80.00%`**（0 落后）；`promote --dry --support=0 EXIT=0`（G4/G5 `0%/0%`、场A `61.2%` 胜率 `100%`、场B 清场 `1.03/局`、E `37%`、座位 `5pt`）；双种子人席 **`seatKill=0`**（`multi` 全 `0%`、`long ≤ 2.5%`）。
  - **`TN-HW6.bak[hard]`** 替 `TN-PRO3`（单父直系，`wid=050b6ed072d02b54`）：采用 `--holoPen=0.55 + shapeKey=holo:-0.35,taunt:0.22,bigT:0.06 + --unlock=taunt@0.05 --isFix=1` 5600 局洗涤，负效全息由 **`34 @ -77.9%` 压降至 `4`（`-88.2%`）**，稳保 `taunt 28@96.4%`、`tank`、`ring`、`bigT`、`drain`、`railgun`、`snipe`，并集 `24/30`、`swJs=0.0869`，6 种子 `arenaB` **`72.55 → 83.27`（`+10.72pt`）**；2P 80g **`98.50% / min 83.75%`**（`+0.69pt`，0 落后）；`promote --dry --support=0 EXIT=0`（E `19%`、场A `51%` 胜率 `98%`、场B 清场 `2.1/局`、自对局全息 `0.0/局`）；双种子人席 **`seatKill=0`**（全 14 格 `≤ 2.0%`）。
  - 退役 `MN-A6-U1S55.json` / `TN-PRO3.json` 已按 AGENTS §24 隔离至仓外；锚包同步更新为 `TN-HW6, MN-MP3B, V3-CMBS, V3-D1221-CMN2, AP4V-80`（`fx-pool0102a`）。
- **5 枚失败代表批量入图（`AGENTS.md §35` 并发暂存模式）**：`CS7H1.bak`（高熵软化塌稀有票）、`DP-S1.bak`（原地直训掉 `miniT`）、`MINE-W2.bak`（轻掩码地雷蒸馏失败）、`M4U-MW2.bak`（废雷压降 84% 但 `soft:holo` 孤票跌负）、`MN-MP4.bak`（强负基费高胜率但 `ring` 断链超线）均带直接图内父边零重测入册，`unified.tsv` 扩至 **1301 行**。
- **终态指标与验证**：全池 `perCast.holo` **`tot 204→174 / neg(<0) 110→84 / ≤0: 129→100`**；`bundle 24` 分片（`epirus333`，`7,562 KB`，已 `--prune` 清理 2 个过期分片）；`rebuild-map 106 PASS / 0 FAIL`；`diff-ladder`（`fast`：8 组 × 4 seed × 500 局，`fx-pool0102a`）**16/16 正序分离且 `≥ 3.72σ`（`3.72σ–14.87σ`）**：`pool:2p 6.05±1.25 / 4.80±1.20`、`pool:2p:long 7.55±1.65 / 6.45±1.73`、`pool3:multi 5.55±1.26 / 10.75±0.75`、`pool3:long 5.60±0.80 / 16.65±2.46`、`pool:multi 6.85±0.56 / 8.10±0.54`、`pool:long 9.05±0.70 / 12.60±1.80`、`pool8:multi 3.70±0.53 / 4.80±0.50`、`pool8:long 4.00±0.55 / 5.15±1.18`，`LADDER_CLAIM` 已自动同步。

## v2.4.53 — 01-02 午班（`AD1-PM-55[hard]` 原地升级替 `ARM-D1F50` ‖ **`OK 58→59 / 未达标 2→1`（`hard:miniT 2→3/3` 翻绿，仅剩 `hard:mine` 1 票！）** ‖ **`arR6 +15.2pt`、`invR 22→20`** ‖ **`diff-ladder 16/16 ≥7.30σ`（历史新高！）** ‖ `epirus332`）

> 产物点名（D82）：AD1-PM-55.bak

- **原地低 `E` 载体二段式升级（`pool-batch-swap` 全链，`poolSig=22704072d720`，`invited=0`，`fx-pool0101a` 增量，`fam=24`）**：
  - **`AD1-PM-55.bak[hard]`** 替 `ARM-D1F50`（`parent=ARM-D1F50`，`wid=be67325eb48b0051`）：绕开昨晚 `ECO` 的 `E` 墙，选 `G4=8.3%/4.3%` 的低 `E` 载体 `ARM-D1F50` ← `HF-MTQ4` 窗口掩码蒸馏 `miniT`（测集 `0.0%→81.6%`）→ Stage-2 PPO 回收（`4325@0.154`）→ **关键突破：`payoffW=0.40 + shapeKey=miniT:-0.10` 拉升 `pts/voided`（`0.32→0.50`）**将 `miniT` 提至 `1011@0.388✓` → 与母本同盆融合 `AD1-Q1M-50`（`guardgun=1.3%`）→ 靶向 2P 抛光将 `guardgun` 拉满 `100.0%` → 取 **`0.55×P1 + 0.45×Q1M50`** 融合收口。
  - **单包 `ΔOK = +1`**：翻绿 **`hard:miniT 2→3/3`（`23@0.348✓`）**，全池升至 **`OK 59 格 / 未达标 1 格（共欠 1 票）`**——**距 `v2.5.0`（`60/60`）仅差 `hard:mine 2→3/3` 最后 1 票！** 稳保 `sword`、`cannon`、`laserEye`、`firestorm`，且 **`transfer` 由 `26@61.5%` 暴涨至 `153@85.6%`（`5.9×`）**，`holo=0/0`、`swJs=0.0875`、`unionN=19`、`wr 58.1%→60.1%`。
  - **强度与四关全面提升**：6 种子 `arR6` **`49.8 → 65.03`（`+15.2pt`；`arS6=71.06 / arL6=59.53`）**，`De6=0.0060 / DeL6=-0.0125`；`hard` 中位 `68.2→68.7`（梯差 `43.4pt`），**`arR6` 倒挂 `22→20 / 144`**。`promote --dry --support=0 EXIT=0`（`E 新口径=34%`、`G4[long]=7.7%/60%` 余 `52.3pt`、`G4[multi]=3.7%/60%` 余 `56.3pt`、`G5=9%/4%`、`珠经济闭环 99.0%`、`场A 30.2%` 胜率 `81%`、`零伤害局 0%`、`反制者期望损失 1.0%/0.5%`）；`2P 80g` **`97.44% / min 76.25%`（`17/20` 满分、`guardgun=86.3%`）**；`human-seat` 双种子（`90210`/`90211`）最高 `8.0%/11.0%`（10+ 格 `0.0%`）；canonical `0` 新 `seatKill`、`0` 漂移；`JSD` 距其它 23 枚 **`≥0.1890`**（全池 `JSD<0.02` 仍仅 `DP-P3 ↔ AP4V-80 = 0.0048`）；退役 `ARM-D1F50.json` 已按 AGENTS §24 隔离至仓外。
- **终态指标与验证**：`unified.tsv 1294` 行（`arR6 1270/1270`、`De6 1270/1270`），`perCast.holo` **`tot 204 / neg(<0) 110 / ≤0: 129`**；`bundle 24` 分片（`epirus332`，`7,408 KB`，已 `--prune` 清理 5 个过期分片）；`rebuild-map 106 PASS / 0 FAIL`；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool0101a`）16/16 正序分离且 `≥7.30σ`（`7.30σ–27.68σ`，历史新高！）**：`pool:2p 7.32±1 (7.3σ) / 4.84±0.6 (8.01σ)`、`pool:2p:long 7.42±0.65 (11.39σ) / 8.14±0.72 (11.23σ)`、`pool3:multi 6.51±0.57 (11.46σ) / 10.07±0.63 (16.11σ)`、`pool3:long 5.48±0.64 (8.57σ) / 14.94±0.63 (23.6σ)`、`pool:multi 6.45±0.48 (13.45σ) / 8.86±0.32 (27.68σ)`、`pool:long 7.74±0.43 (18.08σ) / 12.44±0.8 (15.46σ)`、`pool8:multi 3.85±0.4 (9.56σ) / 4.55±0.36 (12.47σ)`、`pool8:long 3.41±0.33 (10.28σ) / 6.49±0.4 (16.09σ)`。

## v2.4.52 — 01-01 晚间（mine 双源拼图入池：`DP-P3[hard]` 替 `GMS-78` + `DK2P-B[hard]` 替 `KD-CAN4` ‖ `hard:mine` `1→2/3`，`miniT` 保持 `2/3`，`purify` 保持 `1/1`（全池欠票 `3→2`） ‖ 版本保持 `2.4.x`（未达 60/60 不升 2.5.0） ‖ `epirus331`）

> 产物点名（D82）：DP-P3.bak, DK2P-B.bak

- **替换与机制（`pool-batch-swap` 全链；无 `--invite`/`--seat=`/`--allow-coverage-drop` 绕闸）**：
  - `DP-P3.bak[hard]` 替 `GMS-78`：由 `AP4-DUAL-7`（`D-mine1` × `AP4` 系融合底座）经 `supfit-gd` 窗口精调（teacher `KD-CAN4`、`winKeys=purify` 保护窗口外母本），持有 `mine 84@36.1% PASS`、`miniT 62@0.403 PASS`、`bigT 31@90.3 PASS`、`tank 238@89.1 PASS`、`cannon 1114@63.7 PASS`；精确接住 `GMS-78` 退役后留下的 `bigT/tank/cannon/miniT` 紧票并把 `GMS-78` 原有的那张 `mine` 票原位接棒。
  - `DK2P-B.bak[hard]` 替 `KD-CAN4`：从 `0.65×D-mineK + 0.35×KD-CAN4` 母本（`D-mineK-F0.65`：`mine 146@29.2%` 已过但 2P 卡 4 格）做「2P 弱项定向 + 全 20 基准广覆盖」PPO 抛光（`γ=0.985 / lr=1e-4 / anchorKlW=0.008 / temp=0.35 / payoffW=0.12 / poolOppFrac=0.2 / selfPlayFrac=0.15 / 6000 局`，seed `20271002`）——2P 从 `block` 修到 `gate2P=pass`（`behind` 4→2 格、结构零 0 格），同时 `mine` 提质到 `234@33.0% PASS`、`cannon 2384@63.8 PASS`、`purify 243@100 PASS` 全保。
  - **入池前预检（全部在最终目标换后池上验证）**：两枚 `promote-champion --dry --support=0` 均 **EXIT 0**；`promote-champion2p --games=80` 两枚均 **`gate2P=pass`**（DP-P3 avg 98.63%/behind 0；DK2P-B avg 94.0%/behind 2）；官方 `pool-swap-whatif` **`ΔOK=0` EXIT 0**；双种子 canonical `seatKillIndexBand` 预检两枚均 **`seatKill=0`**。
  - 版本号严格保持 `2.4.x`（用户裁定：只有 60/60 全覆盖才升 v2.5.0）。
- **谱系完整链与时间倒挂根因修复（不动池、不动权重 wid、版本保持 `v2.4.52`）**：
  - 补齐现役池直接父链：并发批模式（6 路 `measure-point --no-add` + 8 路并发 `promote --dry` + 拓扑序 `--from-staging` 零重测入册）将 16 枚池直接母本/双父源落为纯图节点；链上纯微调中转 `.bak`（23 枚）统一归入 `champion-map/chain-evidence/` 作链证据（不入 registry），`add-point` 与 `pipeline-audit` 均按 wid 扫该目录。
  - 时间倒挂根因查明并修源头：`tools/pack-soup.mjs` 默认 `meta.ts` 抄模板源包旧 `ts`，导致 13 枚在图汤包（含池内 `BT-AR15-S30`、`MN-A6-U1S55`）自报时间早于其另一源包；已改工具默认 `new Date().toISOString()`，并用文件真实落盘 `mtime` 恢复这 13 枚的 `META.ts`/`lineage.ts`（权重 wid 逐枚验证不变、文件 mtime 还原），据此为 7 枚池融合/汤包及 14 枚非池 `fusedFrom` 补画真实非倒挂的双父边。
  - `pipeline-audit` 校准（`archived-pack-meta` 谱系专用留图节点豁免、多跳 `chainOk` DAG 可达与重放复刻 wid 无存证信息归类、毫秒截断容差、时区域一致、非池 promote 信息项）：真问题包由 **665 → 77**（剩余均为非池历史行），**现役池 24 枚真问题 = 0**。
  - 验证：`rebuild-map` `106 PASS / 0 FAIL`、`check-lineage` OK（2.0 626 行、池 24/24 ts 一致）、`D233` 1/1、`meta-repo` 12/12、`meta-lint` 3/3、`ship-pool` 1/1。
- **终态指标与验证（如实入账强度与相似度变化）**：
  - `poolSig=d8e5aaa54900`，全池 `invited=0`，24/24 入池记录 `seatKill=0`（旧包漂移 0 枚）；官方覆盖 `OK 58 / 未达标 2（共欠 2 票）`，`SHORT: hard:mine 2/3 | hard:miniT 2/3`（`mine` 两票 = `DP-P3` + `DK2P-B`；`miniT` 两票 = `DP-P3` + `HF-MTQ4`）。
  - **A / B / C 三列同看**（A=`a-v2coop-page-1213` 8 格均值，B=6 种子主 B `b-arena6-page-1214` `arR`，C=(A+B)/2）：退役对 `GMS-78`（31.3/37.9/34.6）+ `KD-CAN4`（63.0/82.9/73.0）均值 `47.1 / 60.4 / 53.8`；新入对 `DP-P3`（30.9/24.5/27.7）+ `DK2P-B`（60.1/73.4/66.8）均值 `45.5 / 49.0 / 47.2`——**覆盖欠票减少 1 票（mine 1→2/3）的代价是对均强度 C −6.5pt**（主要来自 `DP-P3` 偏软带风格），后续巩固满覆盖或提质时需回收强度。
  - **行为相似度**：`pool-behavior-distance` 全池 276 对中 `JSD<0.02` 为 **1 对**（`DP-P3 ↔ AP4V-80` `0.0048`，跨 hard/soft；`<0.05` 11 对）。该项为描述性指标非池硬闸（`pool-add --audit` 与 `ship-pool` D234 均 PASS），在此如实标注。
  - **主 B 轴回补**：本批后补测 `HF-MTQ4`、`DP-P3`、`DK2P-B` 6 种子格（`arena-6seed-backfill` 18 种子任务，接线自证 3/3 偏差 0.0000pt），重跑 `install-arena6-b-axis` + `build-unified`：`b-arena6-page-1214` 达 **1286/1286 在盘 active 全齐、池 24 枚 `arR6` 零缺失**。
  - **阶梯与门禁**：全量 `diff-ladder`（`full`）**16/16 正序分离且最窄 ≥7.13σ**（2P multi `7.25 / 7.13σ`、2P long `14.86 / 12.79σ`、3P multi `11.33 / 15.44σ`、3P long `7.84 / 21.48σ`、5P multi `18.51 / 22.85σ`、5P long `19.33 / 14.60σ`、8P multi `12.75 / 9.65σ`、8P long `9.13 / 14.71σ`），`LADDER_CLAIM` 已自动同步；`pool-batch-swap` 全链一次 EXIT 0（含 ⑦b `--fail-on-drop`、⑧三项审计、`rebuild-map` 106 PASS/0 FAIL），`meta-repo`、`meta-lint`、`ship-pool` 定向门通过。

## v2.4.51 — 01-01 晚间（miniT 提质筛选原地升级：`HF-MTQ4[hard]` 替 `HF68-50` ‖ `hard:miniT` `1→2/3`，全池欠票 `4→3`（`OK 58 格 / 未达标 2 格，共欠 3 票`） ‖ `diff-ladder` 16/16 正序 `≥6.67σ` ‖ 版本保持 `2.4.x`（未达 60/60 不升 2.5.0） ‖ `epirus330`）

- **替换与机制（`pool-batch-swap` 全链；无 `--invite`/`--seat=`/`--allow-coverage-drop` 绕闸）**：
  - `HF-MTQ4.bak[hard]`（`fam=22`，`parent=HF68-50`，源文件与池内一致）原地升级替 `HF68-50`：从母本 `HF68-50` 出发，用 `supfit-gd` 底座 + `ppo-train`「**负 miniT 基础权重 + `payoffW` 只奖真实无效化（void）**」提质筛选（配方 `γ=0.985 / lr=8e-5 / entW=0.02 / anchorKlW=0.015 / temp=0.3 / payoffW=0.20 / shapeKey=miniT:-0.12 / holoPen=0.22 / 3600 局 / 6P 混合对手池（poolOppFrac=0.25, selfPlayFrac=0.2）`，seed `20270934`）——筛选掉小雷的免疫空放（`immune` 171→94）与低值无效化，`miniT` 有效读数 `avgPoints` 从 `0.282` 提到 **`0.386`**（过 `0.30` 尺线）！
  - **正式 `probe`（`fx-pool0101a`）**：`miniT 249@0.386 PASS`、`laserEye 24@79.2 PASS`、`taunt 1786@97.9 PASS`、`transfer 108@47.2 PASS`；`whatif` 对 `HF68-50` `ΔOK=0`，`miniT` 有效票 `1→2/3`（欠票 `-1`）。
  - **入池四关（零特批）**：`promote --dry --support=0` **EXIT 0（自检通过）**；`pool-2p-dist --incremental` **`gate2P` PASS**（单卷 `2P 80g` avg `97.25% / min 55.00%`、0 behind、结构项 0）；canonical 双种子（`90210/90211`）`seatKill=0`（跑链前已在目标换后池上预验证一致）；`selftest3` **全绿**（仍可作为梯度底座）。退役 `HF68-50.json` 已按 §24 隔离至仓外 `Epirus-Web-artifacts-quarantine/cleanup-2027-01-01-retire/`。
  - **执行留痕**：全链前序步骤（measure-point → whatif ④c → canonical ③ → 2P ④ → ⑤落表 → 噪声层/Stage1+2 → ⑦b 覆盖 `ΔOK=0, Δshort=-1` → ⑧三项审计）一次通过；第 ⑨ 步因 `--ver=epirus330` 与 `index.html ?v=epirus329` 缓存戳未同步被 `build-pool-bundle` 正确拦下，随后对齐 `index.html` 23 处 `?v=epirus330` 与版本号 `v2.4.51`，按 AGENTS §27 从第 ⑨ 站接续完成 `build-pool-bundle --split`、`rebuild-map`（`106 PASS / 0 FAIL`）与第 ⑩ 站全量阶梯与定向门。
- **地图与工具（同班已完成并先行提交）**：
  - 主 B 轴 `b-arena6-page-1214` 6 种子补齐到 **`1283/1283` 在盘 active 包全齐**（补入 `ARM-D1F50 / ECO-F15-P4 / ECO-F15` 后池 24 枚 `arR6/arS6/arL6` 零缺失）；实测 `ARM-D1F50` 6 种子 `arR=49.80`、`ECO-F15-P4=76.03`。
  - 新家族 **`fam=24`「同盆插值融合（pack-fuse 权重插值）」**：`family-classifier.mjs` 支持 `fusedFrom → fuse`（补 `FAMILY_METHODS` 与 `methodLabel`）；按 §E466 行序时间单调不变量迁移 `fam=22` 中 15 枚时间合规的融合包（含池内 7 枚），其余 3 枚早期包留 `fam=22`。不拆 `privCritic`。
  - `pool-seat-canonical.mjs` 本地 chunk/临时文件名加 `process.pid`，修复同秒并发运行撞临时目录的问题。
- **终态指标与验证**：`poolSig=0866fcc81c3b`，`invited=0`、`JSD<0.02 = 0 对`（`<0.05` 11 对）；`hard` 6 种子 `arR` 中位 `72.5`（最低 `37.9`）vs `soft` `27.9`；全量 `diff-ladder`（`full`：8 seed × 1000 局）**16/16 正序分离，最窄 `≥6.67σ`**（`8P multi hard→reg 6.67σ`），`LADDER_CLAIM` 自动同步；`meta-repo`、`meta-lint`、`ship-pool` 定向门全绿（不冒充整轮门禁）。

## v2.4.50 — 01-01 晚间（`ARM-D1F50[hard]` 原地升级替 `ARM-LES2-S60` ‖ **`OK 57→58 / 未达标 3→2`（`hard:cannon 2→3/3` OK！仅剩 `miniT` / `mine` 两格！）** ‖ **`diff-ladder 16/16 ≥7.18σ`（历史新高！）** ‖ `G4 8.3%/4.3%`、`G5 0%/0%`、`human-seat` 28/28 `≤5.0%` ‖ `epirus329`）

- **原地窗口掩码+主动破僵 PPO+同盆融合升级（`pool-batch-swap` 全链，`poolSig=b237c2024aa1`，`invited=0`，增量 `fx-pool0101a`）**：
  - **`ARM-D1F50.bak[hard]`** 替 `ARM-LES2-S60`（`fam=22`，`parent=ARM-LES2-S60`，`wid=a9af062953e778df`；链路：`ARM-LES2-S60` ← `KD-CAN4` 窗口掩码蒸馏 `cannon`（测集 `0.0%→93.2%`）→ `E1` PPO → 2P 均衡抛光 → `0.50×ARM-P2F15 经 defend 抛光中间态 + 0.50×ARM-AG2`（`ARM-AG2` 用 `--zeroThreatDefPen=0.08 --dmgW=0.10 --clearW=0.10` 打破被动僵局，`零伤害局 80%→0%`））。
  - **单包 `ΔOK = +1`**：翻绿 **`hard:cannon 2→3/3`（`2794@68.2✓`）**，稳保 **`laserEye`（`1575@51.1✓`）**、**`transfer`（`26@61.5✓`）**、`holo=0/0`、`swJs=0.0926`、`unionN 15→17`、`wr 56.9%→58.1%`；`SOFT 30/30` 零退化，总覆盖升至 **`OK 58 格 / 未达标 2 格（共欠 4 票）`**（**仅剩 `hard:miniT 1/3 | hard:mine 1/3`！**）。
  - **历史级四关与 `G4/G5` 余量**：`promote --dry --support=0 EXIT=0`（**`G4[long] 8.3%/60%` 余 `51.7pt`、`G4[multi] 4.3%/60%` 余 `55.7pt`、`G5 0%/0%`、`珠经济闭环 96.9%`、`零伤害局 0%`、`场A 26.8%` 胜率 `74%`、`穿墙 15/局`、`G(multi)=6.56 / G(long)=7.27`、`S=1.783` `4/4 类`**）；`2P 80g 98.00% / min 77.50%`；`human-seat` 双种子（`90210`/`90211`）**28/28 格无一超过 `5.0%`**；canonical **`24/24 PASS`**（`0` 新 `seatKill`、`0` 漂移）；`JSD<0.02 = 0` 对（`<0.05 = 11` 对；`ARM-D1F50` 最近邻 `ARM-Z0P38-V8 = 0.1321`）；退役 `ARM-LES2-S60.json` 已按 AGENTS §24 隔离至仓外 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2027-01-01-retire\`。
- **`miniT` 探针发现（同笔留痕，`supfit-gd.mjs` `WIN_PREDS` 补 `miniT`）**：
  - `HF-CAN-R1` / `HF-CAN-P1` / `HF-CAN-P2`（基于 `HF68-50`）已实证将 **`miniT`** 从 `340@0.282` 抬至 **`66@0.561✓`**（`taunt 49@85.7✓`、`transfer 101@68.3✓`、`swJs=0.0925`、`2P 98.16%/72.5%`），但丢 `laserEye`（`29→2`）暂未入池——因 `ARM-D1F50` 已稳锁 `cannon 3/3` 且 `HF68-50` 不再背 `cannon` 任务，下一班只需按 `ARM-D1F50` 同路用 `shapeKey=miniT` 关 + `GMS-78` 精准 `miniT` 蒸馏 + 融合即可直冲 **`60/60`**。
- **终态指标与验证**：`unified.tsv 1307` 行，`b-arena6-page-1214` 中位 `hard 68.6`（最低 `37.9`，`ARM-D1F50=50.7`）vs `soft 25.4`（梯差 `43.2pt`，`invR 19/144`、`invS 10/144`）；per-pack `perCast.holo` **`tot 201 / negHolo(<0) 107 / ≤0: 126`**；`bundle 24` 分片（`epirus329`，整表 `7,100 KB`，`--prune` 清理过期分片 `ARM-LES2-S60.js`）；`skill-report.html` `missing=0, stage2Missing=0`；`rebuild-map 106 PASS / 0 FAIL`；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool0101a`，`scratch/batch-20270101090829/ladder-summary.json`）16/16 正序分离且 `≥7.18σ`（`7.18σ–22.10σ`，历史新高！）**：`pool:2p 6.47±0.71 (9.06σ) / 5±0.7 (7.18σ)`、`pool:2p:long 8.54±0.48 (17.94σ) / 8.48±0.58 (14.6σ)`、`pool3:multi 6.23±0.67 (9.25σ) / 8.19±0.76 (10.8σ)`、`pool3:long 5.8±0.67 (8.62σ) / 14.14±0.64 (22.1σ)`、`pool:multi 4.78±0.48 (9.91σ) / 7.96±0.54 (14.66σ)`、`pool:long 6.04±0.32 (18.93σ) / 11.42±0.57 (20.13σ)`、`pool8:multi 3.37±0.46 (7.29σ) / 3.49±0.34 (10.17σ)`、`pool8:long 2.96±0.24 (12.17σ) / 5.34±0.3 (17.62σ)`。

## v2.4.49 — 01-01 午后（`ECO-F15-P4[hard]` 原地升级替 `ECO-CL-S50` ‖ **`OK 55→57 / 未达标 5→3`（`ΔOK=+2`：`laserEye 3/3`、`bigT 6/6` 双翻绿！）** ‖ **`negHolo(<0) 118→107`** ‖ 修 `supfit-gd` 双 bug + `measure-point RID_BX` ‖ `diff-ladder 16/16 ≥5.43σ` ‖ `epirus328`）

- **原地两段式+融合+2P 抛光升级（`pool-batch-swap` 全链，`poolSig=e7c6ee188b1f`，`invited=0`，增量 `fx-pool0101a`）**：
  - **`ECO-F15-P4.bak[hard]`** 替 `ECO-CL-S50`（`fam=22`，`parent=ECO-CL-S50`，`wid=93c56388990f2dac`；链路：`ECO-CL-S50` ← `EL24-50` 窗口掩码蒸馏 `charge,laserEye` → 轻锚 `entW=0.025/anchor=0.004/cosine` PPO → `0.15×母本 + 0.85×R1` 同盆融合 `ECO-F15` → `breakdef×6/beadburst×4/tankline×2/heavyfire×2` 2P 均衡抛光 `4800g`）。
  - **单包 `ΔOK = +2`**：翻绿 **`hard:laserEye 2→3/3`（`858@50.1✓`）** 与 **`hard:bigT 5→6/6`（`310@54.5✓`）**，稳保 `proto 3/3`（`1129@43.8✓`）、`drain`（`599@63.1✓`）、`railgun`（`524@83.0✓`）、`ring`（`6915@断 37.8%/长 9.14✓`）；`SOFT 30/30` 零退化，总覆盖升至 **`OK 57 格 / 未达标 3 格（共欠 5 票）`**（仅剩 `hard:cannon 2/3 | hard:miniT 1/3 | hard:mine 1/3`）。
  - **广度、全息与多样性**：`unionN 22→26`、`S=2.439 / G_eff=11.46`（`4/4 类`，`long` 最大单卡仅 **`15.6%`**）、`swJs=0.0459`（与母本 `0.0460` 持平）；`holo 18→7`（`-61%`），全池 per-pack `perCast.holo` **`tot 212→201`、`negHolo(<0) 118→107`（`-11`）、`≤0: 137→126`（`-11`）**；`JSD<0.02 = 0` 对（`<0.05 = 11` 对；`ECO-F15-P4` 最近邻 `ARM-BEAM-V4 = 0.1081`）。
  - **四关全绿**：`promote --dry --support=0 EXIT=0`（`场A 35.7%` 胜率 `68%`、`座位极差 11.1pt`、`G(multi)=8.10 / G(long)=11.24`）、`2P 80g 97.06% / min 58.75%`（`16/20` 满分）、canonical 双种子 **`24/24 PASS`**（`0` 新 `seatKill`、`0` 漂移）；`arena-noise-floor` 6 种子中位 `75.98pt`（极差 `20.21pt`）；退役 `ECO-CL-S50.json` 已按 AGENTS §24 隔离至仓外 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2027-01-01-retire\`。中间态 `ECO-F15.bak`（`breakdef=0%` 未入池）仅留 `registry.tsv` 对照地标。
- **三处根因修复（同笔落盘）**：
  1. [`training/proto2/supfit-gd.mjs`](training/proto2/supfit-gd.mjs)：`mapPackGot` 保留 `got.bead`（此前忽略 `bead` 导致所有 `pack:` 教师选的 `charge#boom` 被 `keyToCand` 硬编码改写为 `charge#elec#elec`，`EL24-50` 教不出 `laserEye`，修后 `0→1391`）。
  2. [`training/proto2/supfit-gd.mjs`](training/proto2/supfit-gd.mjs)：窗口掩码模式下 `best` 选型改在 `_win` 子集评估（此前用全集 `tr.ll` 导致正确守锚的步被丢弃、退回未训起点 `up`），并给 `WIN_PREDS` 补 `charge` 谓词（配合 `laserEye` 同步学 `charge#boom` 前提链）；`ECO-LAS-S5` 窗口内教师一致由 `29.3%→85.7%`（`laserEye 88% / charge#boom#boom 74%`）。
  3. [`champion-map/pipeline/measure-point.mjs`](champion-map/pipeline/measure-point.mjs)：`RID_BX` 将 `b-arena6-page-1214` 映回 `b-arena-pl-1214`（修补切主 B 轴后误生 `b-arena6-pl-1214` 阻断 `add-point`）。
- **`switchJs` 退化机理实证**：`S3-1034-R2` 同 seed 抬高 `entW=0.025 + anchorKlW=0.004 + lrDecay=cosine` 后，`R3(0.0281) → E1(0.0341, promote EXIT=0) → E2(0.0444, promote EXIT=0, G_eff=5.58)`；`FS-CAN-R1` 同配方将 `swJs` 从 `0.0521` 拉回 **`0.1059`**（`promote EXIT=0`）。
- **终态指标与验证**：`unified.tsv 1306` 行，`b-arena6-page-1214` 中位 `hard 73.2`（最低 `37.9`）vs `soft 25.4`（梯差 `47.8pt`，`invR 17/144`、`invS 10/144`）；`bundle 24` 分片（`7,103 KB`，整表 `7,100 KB`，`epirus328`）；`skill-report.html` `missing=0, stage2Missing=0`；`rebuild-map 106 PASS / 0 FAIL`；`audit-register-coverage`（`fp` 账 `162` 枚）/ `check-canonical-seat 24/24` / `pool-add --audit bad=[]` 全绿；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool0101a`，`scratch/batch-v2449/ladder-summary.json`）16/16 正序分离且 `≥5.43σ`（`5.43σ–22.9σ`）**：`pool:2p 4.51±0.78 (5.75σ) / 4.21±0.78 (5.43σ)`、`pool:2p:long 7.79±0.47 (16.68σ) / 8.03±0.52 (15.39σ)`、`pool3:multi 6.95±0.84 (8.25σ) / 8.51±0.71 (11.92σ)`、`pool3:long 5.84±0.83 (7.01σ) / 13.64±0.71 (19.28σ)`、`pool:multi 6.11±0.45 (13.57σ) / 7.99±0.54 (14.87σ)`、`pool:long 6.81±0.48 (14.29σ) / 11.56±0.5 (22.9σ)`、`pool8:multi 3.76±0.45 (8.44σ) / 3.79±0.22 (17.35σ)`、`pool8:long 3.74±0.29 (12.85σ) / 5.46±0.35 (15.72σ)`。

## v2.4.48 — 01-01 午班（`MN-A6-U1S55[hard]` 换锚替 `CN-CS8-GS3` ‖ `fx-pool0101a` 全池重扫 ‖ **`diff-ladder 16/16 ≥6.14σ`（`pool:multi` `3.40σ → 13.98σ`！）** ‖ **`negHolo(<0) 123→118 / ≤0 142→137`** ‖ `epirus327`）

- **换锚与原地升级（`pool-batch-swap` 全链，`poolSig=ce018146b34c`，`invited=0`，`fx-pool1231a → fx-pool0101a` 全池 24 枚 Stage-1 重扫）**：
  - 将 `champion-map/data/skill-report/fixtures.tsv` 钉定锚由 `CN-CS8-GS3` 更新为 **`MN-A6-U1S55`**（`TN-PRO3,MN-A6-U1S55,V3-CMBS,V3-D1221-CMN2,AP4V-80`），`MN-A6-U1S55.bak[hard]`（`wid=dccc443ce7bfab31`，前 hard 池成员，`b-arena6-page-1214` **`arR=128.8±8.7` / `rShort=116.5` / `rLong=142.0`** vs `CN-CS8-GS3 78.5±4.7` / `67.1` / `90.3`，**`+50.3pt`**）替入 `hard` 槽位。
  - **换招率与全息净降**：`switchJs` **`0.0416 → 0.0547`（`+31.5%`）**（`CN-CS8-GS3` 换招率池内倒数第 5、`top4=86.5%` 偏科最重，其 30/30 由 10 张 1–8 次小众卡垫出）；`MN-A6-U1S55` **`holo = 0/0`**，按同口径（per-pack `perCast.holo`）全池 `tot 287 → 212`、**`negHolo(<0) 123 → 118`（`-5`）**、**`≤0: 142 → 137`（`-5`）**（另按 `holoSplit` 分组口径为 `neg 122 / ≤0 142`）。
  - **四关全绿**：`measure-point` 幂等复用在册档案（`promote.tsv pass`、`b-arena6-page-1214`）；`pool-2p-dist --incremental` **`98.81% / min 80.00%`（`18/20` 满分）**；canonical 双种子（`90210`/`90211`）**`24/24 PASS`、`0` 新 `seatKill`、`0` 旧包漂移**；退役 `CN-CS8-GS3.json` 已按 AGENTS §24 隔离至仓外 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2027-01-01-retire\`（`.bak` 保留在 `docs/artifacts/`）。
  - **换锚边界说明（3 处贴线抖动，用户审阅后批准落盘）**：`fx-pool0101a` 重扫后 `OK 55 格 / 未达标 5 格（共欠 6 票）`（`ΔOK = -2, Δshort = +2`；**`SOFT 30/30` 零退化**；`hard 25/30`：`hard:bigT 5/6 | hard:laserEye 2/3 | hard:cannon 2/3 | hard:miniT 2/3 | hard:mine 1/3`）：
    1. `MN-A6-U1S55` `mine`：`79@27.8% → 77@24.7%`（仅差 **`0.3pt`** 贴 `25%` 线）
    2. `FS-TR-BT3` `bigT`：`20@104.0% → 19@101.1%`（仅差 **`1` 手** 贴 `20` 线）
    3. `HF68-50` `miniT`：`avgPoints 0.321 → 0.282`（仅差 **`0.018`** 贴 `0.30` 线；`immune 171`）
- **终态指标与验证**：`pool-behavior-distance` **276 对中 `JSD<0.02` 共 `0` 对**（`<0.05` 共 `11` 对；最像 `GMS-78 ↔ AP4V-80 = 0.0225`、`CSDG-H1 ↔ MN-A6-U1S55 = 0.0227`、`M4U-55 ↔ MT-CM6-BT1 = 0.0232`）；`unified.tsv` **`1304` 行**，`b-arena6-page-1214` 中位 `hard 73.2`（最低 `37.9`）vs `soft 25.4`（梯差 **`47.8pt`**，`invR 16/144`、`invS 10/144`）；`bundle` `24` 分片（`6,948 KB`，整表 `6,944 KB`，`epirus327`，`--prune` 清理 `CN-CS8-GS3.js`）；`skill-report.html` `missing=0, stage2Missing=0`；`rebuild-map` **`106 PASS / 0 FAIL`**；`audit-register-coverage` / `check-canonical-seat 24/24` / `pool-add --audit bad=[]` 全绿；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool0101a`，`scratch/batch-v2448/ladder-summary.json`）16/16 正序分离且 `≥6.14σ`（`6.14σ–23.02σ`，最窄由 `3.40σ` 暴升至 `6.14σ`！）**：`pool:2p 6.09±0.97 (6.26σ) / 5.1±0.83 (6.14σ)`、`pool:2p:long 7.35±0.57 (12.87σ) / 7.8±0.53 (14.69σ)`、`pool3:multi 7.25±0.77 (9.46σ) / 10.05±0.66 (15.24σ)`、`pool3:long 6.71±0.52 (13.01σ) / 13.96±0.66 (21.11σ)`、**`pool:multi 5.55±0.4 (13.98σ) / 8.56±0.47 (18.21σ)`**、`pool:long 7.49±0.35 (21.6σ) / 11.99±0.52 (23.02σ)`、`pool8:multi 4.05±0.34 (11.74σ) / 3.72±0.17 (22.21σ)`、`pool8:long 3.52±0.28 (12.44σ) / 5.7±0.3 (19.11σ)`。

## v2.4.47 — 12-31 晚班（两对克隆彻底清零：`JSD<0.02` **`2 → 0`** ‖ `GMS-78[hard]` 替 `P14-35`、`M4U-55[soft]` 替 `MT-UP1` ‖ **`OK 57 / 缺口 4`、`SOFT 30/30` 零退化** ‖ **`negHolo(≤0) 146→142`** ‖ **`diff-ladder 16/16 ≥3.40σ`** ‖ 5 枚失败代表入图留档 ‖ `epirus326`）

- **两对 `JSD<0.02` 克隆一次性拆解清零（`pool-batch-swap` 全链，`poolSig=085451be02ef`，`invited=0`，`fx-pool1231a` 增量）**：
  - **`GMS-78.bak[hard]`** 替 `P14-35`（经中间包 `PD3P-65` 收口后替换，`fam=22`，`parent=P14-35`，`wid=6907a86d3b9fcbdd`；`0.78×G2D-MP1 + 0.22×P14-SW1`，主配方去掉打印免费 EP 诱发地雷灌水的 `ring`，改用 `minePen=0.40` + 被动/主动混合对手池收紧 `mine`）：与 `AP4V-80` 实测 `pool-behavior-distance` **`JSD = 0.0210`**（由 `0.0002` 拉开 **105×**，≥`0.02`）；**`holo = 0/0`**（`≤0` 口径净减 4 次，由 `146 → 142`），稳保 `hard:mine 1/3` 独票（`stage1.closure.mine 67@40.3%`）、`bigT 31@64.5%`、`miniT 63@87.3%`、`cannon 399@92.0%`、`sword 1038@93.9%`；`unified arR 28.5 → 42.6`（`+14.1pt`）；`promote --dry --support=0 EXIT=0`、`2P 80g 96.63% / min 78.75%`（`15/20` 满分）、canonical `seatKill=0`。
  - **`M4U-55.bak[soft]`** 替 `MT-UP1`（`fam=22`，`parent=MT-UP1`，`wid=a99ae99978c36a2b`；`0.55×MT-U4 + 0.45×MT-UP1`）：改从 `MT-UP1` 侧直接发散并回融，保留 `MT-CM6-BT1` 守护 `soft:mine` / `soft:miniT` 与 `holo=0`；与 `MT-CM6-BT1` 实测 `pool-behavior-distance` **`JSD = 0.0236`**（由 `0.0057` 拉开 **4.1×**，≥`0.02`）；稳保 `soft:holo 1/1`（`script=11@+95.5% / real=7@-50.0%`）、`bigT 127@64.6%`、`miniT 44@68.2%`、`railgun 44@100.0%`、`cannon 515@95.0%`、`sword 868@91.7%`；`unified arR = 37.0`；`promote --dry --support=0 EXIT=0`、`2P 80g 98.81% / min 80.00%`（`18/20` 满分）、canonical `seatKill=0`。
- **失败/中间代表入图留档（按用户要求补测进 `champion-map/index.html`，均未入池、零绕闸）**：新增 **`PD3P-65.bak`**（`seatKill=0` 但 `mine` 泛滥未入池）、**`BTCM-2P5.bak`**（`seatKill=1`，`long 攒钱/重火力+反弹`）、**`BTCM-77.bak`**（`seatKill=1`，`vsUP=0.0937`）、**`P14-DIV3.bak`**（`2P` 三格被拦，但 `seatKill=0`）、**`ZW-35.bak`**（`seatKill=2`，`Z0P38` 融合未降人席）；连同已在册的 `Z0P38-W1.bak`，共 6 枚对照地标入图。
- **终态指标与验证**：`pool-behavior-distance` **276 对中 `JSD<0.02` 共 `0` 对**（`<0.05` 共 `8` 对）；`fx-pool1231a` 覆盖 **`OK 57 / 缺口 4`（`ΔOK=0, Δshort=0`；`hard OK 27 / short 4`：`laserEye 2/3 | cannon 2/3 | mine 1/3`；`soft OK 30 / short 0`）**；严格负效 `negHolo(<0)` 维持 **`123`**（`≤0` **`146 → 142`**，`-4`）；`unified.tsv` **`1304` 行**（`Δε` 覆盖 `1280/1304`），`arR` 中位 `hard 71.5`（最低 `40.7`，`GMS-78=42.6`）vs `soft 38.4`（梯差 `33.1pt`）；`bundle` `24` 分片（`6,946 KB`，`epirus326`，`--prune` 清理 `MT-UP1.js`/`P14-35.js`）；`rebuild-map` **`106 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1231a`，`scratch/batch-20261231110234/ladder-summary.json`）16/16 正序分离且 `≥3.40σ`（`3.40σ–21.00σ`）**：`pool:2p 6.79±0.66 (10.23σ) / 3.85±0.74 (5.23σ)`、`pool:2p:long 6.36±0.75 (8.45σ) / 6.68±0.54 (12.40σ)`、`pool3:multi 5.42±0.82 (6.58σ) / 9.09±0.43 (21.00σ)`、`pool3:long 4.90±0.41 (12.01σ) / 13.26±0.86 (15.41σ)`、`pool:multi 2.70±0.79 (3.40σ) / 6.99±0.56 (12.43σ)`、`pool:long 6.35±0.50 (12.82σ) / 11.22±0.55 (20.23σ)`、`pool8:multi 2.66±0.43 (6.18σ) / 3.24±0.35 (9.33σ)`、`pool8:long 2.66±0.39 (6.88σ) / 5.63±0.41 (13.56σ)`。

## v2.4.46 — 12-31 午班（强带三连升级：`FS-TR-BT3` / `P14-35` / `HF68-50` ‖ **`OK 55→57 / 缺口 6→4`** ‖ **`hard:bigT 6/6`、`hard:miniT 3/3` 双翻绿** ‖ `SOFT 30/30` 稳守 ‖ **`negHolo(<0) 129→123`** ‖ **`diff-ladder 16/16 ≥5.56σ`** ‖ `epirus325`）

- **三枚 `hard` 增量换池（`pool-batch-swap` 全链，`poolSig=e1d81d9a7a29`，`invited=0`，`fx-pool1231a` 增量）**：
  - **`FS-TR-BT3.bak[hard]`** 替 `FS-TR-BT2`（`fam=22`，`wid=6be09cf5caf3e6de`；`bigT:0.20 + holoPen=0.22` 续训）：`bigT 17→20@104%` 翻绿 **`hard:bigT 5→6/6`**、`railgun 135@89.6%`、`transfer 155`、`holo 15@0%`、`8P +2.1/+2.1pt`；`promote --dry --support=0 EXIT=0`（座位 `6pt`、`珠闭环 75%`）、`2P 80g 98.31%/83.75%`（`16/20` 满分）、`seatKill=0`。
  - **`P14-35.bak[hard]`** 替 `AR13F-H3-MT1`（`fam=22`，`wid=8402b257fe6b62a0`；`0.35×AR13F-BT-P1 + 0.65×AR13F-BT-P4` 零训练融合）：`miniT 46@0.239→57@0.333` 翻绿 **`hard:miniT 2→3/3`**、`bigT 41@74.1%`、`mine 123@39.0%`（独票稳保）、`cannon 1496@66.3%`、`holo 2@-50%→4@0.0%`；`promote --dry --support=0 EXIT=0`（座位 `10pt`、`墙 17.95/局`）、`2P 80g 98.75%/82.50%`（`17/20` 满分）、`seatKill=0`。
  - **`HF68-50.bak[hard]`** 替 `P4C-HF6`（`fam=22`，`wid=693d405099e271cd`；`0.50×P4C-HF6 + 0.50×P4C-HF8[holoPen=0.65]` 融合）：`holo 13@-38.5%→9@-88.9%`（`real=0`、`-4` `negHolo`）、`miniT 305@0.321`、`laserEye 29@82.8%`、`transfer 72`、`taunt 1688@98.9%`；`promote --dry --support=0 EXIT=0`、`2P 80g 96.81%/61.25%`（`14/20` 满分）、`seatKill=0`。
- **门禁阻断如实留档（零绕闸）**：`Z0P38-W1.bak`（`holo 27→4@-25%`、`promote --dry EXIT=0`、`whatif ΔOK=0`）在正式 canonical 双种子人席闸上 `seatKill=2`（`multi 全程刷反弹 31.5 / 只枪压制 23.5`），故**未入池**、仅留 `registry.tsv` 非池测量点留档（下轮以同盆融合降人席）。
- **卫生与待办诚实记账**：`pool-behavior-distance` 中 `JSD<0.02` 维持 `2` 对——`P14-35 ↔ AP4V-80 = 0.0002`（跨带 `P4` 血亲，替原 `AR13F-H3-MT1 ↔ AP4V-80 = 0.0129`）与 `MT-CM6-BT1 ↔ MT-UP1 = 0.0057`（`soft+soft`）；`P14-35` 使 `hardMin arR` 由 `40.7 → 28.5`（中位仍 `71.5`，`gapR=38.3pt`），但全量 `diff-ladder` 反而从 `4.20σ` 升至 **`5.56σ`**。
- **终态指标与验证**：`fx-pool1231a` 覆盖 **`OK 57 / 缺口 4`（`hard OK 27 / short 4`：`laserEye 2/3 | cannon 2/3 | mine 1/3`；`soft OK 30 / short 0`）**；`negHolo(<0)` **`129 → 123`**（`≤0` **`148 → 146`**）；`unified.tsv 1297` 行；`bundle` 24 分片（`7,107 KB`，`epirus325`，`--prune` 清理 3 枚过期分片）；`rebuild-map` **`106 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1231a`）16/16 正序分离且 `≥5.56σ`（`5.56σ–21.09σ`）**：`pool:2p 6.65±0.41 (16.28σ) / 3.95±0.59 (6.67σ)`、`pool:2p:long 3.52±0.63 (5.56σ) / 4.95±0.63 (7.88σ)`、`pool3:multi 3.84±0.64 (6.02σ) / 8.4±0.7 (11.93σ)`、`pool3:long 4.96±0.62 (8.02σ) / 13±0.79 (16.45σ)`、`pool:multi 3.65±0.53 (6.92σ) / 5.89±0.75 (7.86σ)`、`pool:long 6.44±0.49 (13.16σ) / 10.55±0.6 (17.62σ)`、`pool8:multi 3.31±0.34 (9.72σ) / 3.77±0.46 (8.21σ)`、`pool8:long 2.57±0.12 (21.09σ) / 5.51±0.51 (10.88σ)`。

## v2.4.45 — 12-31 白班（`AP4V-80[soft]` 换锚替 `V3-AR13F` ‖ **`fx-pool1231a` 全池 24 枚重扫** ‖ **软带历史首次 `SOFT 30/30` 清零！** ‖ `negHolo(<0) 130→129`、`≤0` `181→148 (-33)` ‖ `diff-ladder 16/16 ≥4.20σ` ‖ `epirus324`）

- **换锚与原地升级（`pool-batch-swap` 全链，`poolSig=5952e3d23e78`，`invited=0`，`fx-pool1229a → fx-pool1231a` 全池 24 枚 Stage-1 重扫）**：
  - 将 `fixtures.tsv` 钉定锚由 `V3-AR13F` 更新为 **`AP4V-80`**（`TN-PRO3,CN-CS8-GS3,V3-CMBS,V3-D1221-CMN2,AP4V-80`），`AP4V-80.bak[soft]`（`0.80×AR13F-BT-P4 + 0.20×V3-AR13F`，`fam=22`，`parent=V3-AR13F`，`wid=9f4e85f50554bc63`）替母本入池。
  - **成绩（`fx-pool1231a`）**：`bigT 39@80.0% PASS`（翻绿 **`soft:bigT 5→6/6` ⇒ 软带历史首次 `OK 30 / short 0` 清零！**）、`miniT 60@0.383 PASS`、`mine 132@38.6%`、`cannon 1499@65.6%`、`holo 3@0.0%`（`script=0 / real=3@0.0%`）。
  - **换锚边界说明**：新夹具 `fx-pool1231a` 下 `FS-TR-BT2` 的 `bigT` 由 `20` 微幅波动至 `17@94.1%`（差 3 手），`hard:bigT` 暂为 `5/6`，故总覆盖维持 **`OK 55 / 缺口 6`**（`hard OK 25 / short 6；soft OK 30 / short 0`）。
  - **四关全绿**：`promote --dry --support=0 EXIT=0`（`G4=0.7%/14.3%`, `座位极差 2.1pt`, `holo=0.0/局`, `draw=0%`）、`2P 80g` **`均 98.87% / 最差 81.25% (mix)`（`18/20` 满分）**、`human-seat 12/12=0.0%`、canonical 人席 `24/24`（`seatKill=0`）。
- **终态指标与验证**：`negHolo(<0)` **`130 → 129`**（`EL24-50` 在新锚下转正 `+2.9%`；含零效 `≤0` 口径 **`181 → 148`, `-33`**）；`unified.tsv 1293` 行（`Δε` 覆盖 `1269/1293`），`arR` 中位 `hard 71.5 (min 40.7) vs soft 33.2`（`gapR=38.3pt`）；`audit-register-coverage` / `check-canonical-seat 24/24` / `pool-add --audit bad=[]` 全绿；`bundle` 24 分片（`7,443 KB`，`epirus324`，`--prune` 清理 1 枚过期分片）；`rebuild-map` **`106 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1231a`）16/16 正序分离且 `≥4.20σ`（`4.20σ–20.50σ`）**：`pool:2p 6.97±0.52 (13.3σ) / 4.15±0.42 (9.95σ)`、`pool:2p:long 5.79±0.33 (17.47σ) / 5.8±0.79 (7.32σ)`、`pool3:multi 2.99±0.52 (5.72σ) / 8.97±0.69 (12.92σ)`、`pool3:long 4.76±0.54 (8.85σ) / 12.78±0.66 (19.21σ)`、`pool:multi 3.86±0.8 (4.85σ) / 5.69±0.8 (7.09σ)`、`pool:long 5.71±0.46 (12.45σ) / 11.04±0.54 (20.5σ)`、`pool8:multi 2.4±0.57 (4.2σ) / 4.09±0.52 (7.93σ)`、`pool8:long 2.57±0.33 (7.73σ) / 5.82±0.67 (8.64σ)`。

## v2.4.44 — 12-31 白班（关闭 `SUPPORT_PRIOR=2→0` ‖ **`EL24-50[soft]` 攻破 `T1B2-CL4` 盆地** ‖ **`negHolo(<0) 197→130 (-67)`** ‖ `diff-ladder 16/16 ≥4.06σ` ‖ `epirus323`）

- **正式关闭部署层全息注入（`SUPPORT_PRIOR=2 → 0`）**：
  - 补完 `5P long` 全池 24 枚配对（`sp-pair-1231-long.json`：`max|Δdraw|=0.0pt`、`max|Δ1st|=1.1pt`、`max|Δholo%|=0.6pt`，全池最高 `TN-PRO3` `598/1400=0.43 次/局`）、头部 10 枚 `promote --dry --support=0`（`9/10` 为 `0.0–0.1 次/局`、`CSDG-H1 1.3`、`draw=0%`；`P4C-HF6` 座位 `21.1 vs 20.2pt` 属 `n=100` 噪声）与真池 `probe-pool --support=0 vs 2`（2 种子 1,680 局/模式，全 7 原型误差 `≤0.001` 且 `seatSpread` 略优）。
  - 同步 [`js/ui/ui.js`](js/ui/ui.js)（`setSupportPrior(0)`）、[`tools/probe-pool.mjs`](tools/probe-pool.mjs)、[`tools/promote-champion.mjs`](tools/promote-champion.mjs) 与 `D236`（[`tools/gates/ui-contract.mjs`](tools/gates/ui-contract.mjs)，真 Chrome 回读 `RESULT 0` 绿）；`probe-support-prior` 9/9 绿。产品与引擎彻底回归裸包一致。
- **攻破 `T1B2-CL4` 盆地换入 `EL24-50.bak[soft]`（`pool-batch-swap` 全链，`poolSig=3e625dfe4b18`，`invited=0`，增量 `fx-pool1229a`）**：
  - 配方根因纠偏：保留默认 `stratified` 池并恢复 **`dmgW=0.14 + pierceW=0.14 + lamC=0.12 + lamF=0.22 + payoffW=0.04`**，沿 `T1B2-EL1 (59@-0.8%) → EL2 (45@-1.1%) → EL3 (45@-2.2%) → EL4 (27@0%, real=0)` 连洗四轮，取 `0.50*EL2 + 0.50*EL4` 融合为 **`EL24-50`**（`fam=22`，`parent=T1B2-CL4`，`wid=dce675f1c920aaa3`）。
  - **成绩**：`holo 67@-9.0% → 35@0.0%`（`script=34@+2.9% / real=1@-100%`，**严格 `<0` `negHolo` 一次性 `197 → 130`（`-67`，`-34.0%`，较 `807` 累降 `-83.9%`！）**；含零效 `≤0` 口径 `213 → 181`）；`sword 29.7%→57.8% PASS`、`transfer 80@68.8%`、`laserEye 4591@50.5%`、`bigT 35@77.7%`、`taunt 764@99.1%`、`proto 504@64%`、`tank 65@89.2%`、`ring 120@断16.7%`、`drain 108@58.3%`。
  - **四关全绿**：`promote --dry --support=0 EXIT=0`（`G4[long]=19.0%/mean 5.1%`, `G4[multi]=34.7%/mean 4.7%`, `G5=0%/0%`, **`珠经济闭环 95.6% / 浪费率 3% ✓`**, `场A=24.1%`, `场B 清场=3.07/局`, `墙 0/穿墙 487`, `holo=0.1/局`, `draw=0%`）、`human-seat 100g`（`10/12` 计分格 `0.0%`，余 2 格 `1.0%`）、`pool-2p-dist --incremental` PASS（`80g 均 97.38% / 最差 61.25%`，`15/20` 满分）、canonical 人席 `24/24`（`seatKill=0`）、`ΔOK=0`（`soft:sword 10→11效`）。
- **同期验绿备选（未入池，待换锚 `V3-AR13F`）**：`scratch/arms/AP4V-80.bak`（`0.80*AR13F-BT-P4 + 0.20*V3-AR13F`）达成 `bigT 39@82.1%`、`miniT 61@0.377`、`mine 135@40%`、`cannon 1494@65.7%`、`tank 210@85.7%`、`sword 1821@57.2%`、`holo=2`、`promote --dry --support=0 EXIT=0`（`G4=0.7%/14.3%`, `座位极差 2.1pt`）、`human-seat 12/12=0.0%`、`whatif ΔOK=+1`（`soft:bigT 5→6/6` **SOFT 30/30**）；因 `V3-AR13F` 为 `fixtures.tsv` 钉定锚且与 `MT-CM6-BT1` 存在 `railgun 7→5` 联动，暂留待单独换锚 `v2.4.45`。
- **卫生修复**：移除误跟踪的 `scratch/w1-screen/EH-F65.bak`（已仓外隔离）并修复 `README.md` 反引号闭合；`pool-add --audit bad=[]`、`bundle` 24 分片（`7,443 KB`，`epirus323`，`--prune` 清理 4 枚过期分片）、`rebuild-map 106 PASS / 0 FAIL`、`unified.tsv 1292` 行；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1229a`）16/16 正序分离且 `≥4.06σ`（`4.06σ–31.99σ`）**：`pool:2p 6.15±0.54 (11.47σ) / 5.97±0.74 (8.03σ)`、`pool:2p:long 5.99±0.35 (17.32σ) / 7±0.7 (10.03σ)`、`pool3:multi 2.31±0.57 (4.06σ) / 9.6±0.53 (18.14σ)`、`pool3:long 4.96±0.85 (5.83σ) / 13.91±0.43 (31.99σ)`、`pool:multi 3.53±0.32 (10.9σ) / 6.72±0.77 (8.78σ)`、`pool:long 5.65±0.53 (10.62σ) / 11.14±0.85 (13.05σ)`、`pool8:multi 2.69±0.39 (6.89σ) / 4.03±0.62 (6.52σ)`、`pool8:long 2.32±0.34 (6.87σ) / 5.95±0.58 (10.24σ)`。

## v2.4.43 — 12-31 夜（`P4C-HF6[hard]` 第三轮洗涤替 `P4C-HF4` ‖ **`negHolo 229→213`（今夜累 −30，243 起）** ‖ `epirus322`）

- **换池（`pool-batch-swap` 全链，`poolSig=c2f47ae5d30d`，`invited=0`，增量 `fx-pool1229a`）**：`P4C-HF6.bak[hard]`（`up=P4C-HF5`←`P4C-HF4`，`wid=4ed6c50890b9d949`，fam=22）。两段洗涤配方：`HF5`（holo 30→22 但 miniT 票塌 cov0）→ `HF6`（`shapeKey=miniT:0.20 + wastePen=0.06 + holoPen=0.20` 回灌）**holo 22→14、miniT 反涨 275 手@0.353 归位**。四关全绿：promote 0 阻断 ‖ 2P 97.50/最差 61.25、入池闸 PASS ‖ 人席 24 枚 0 新件未过 0 旧包漂移 ‖ ④c/⑦b ΔOK 0（顶替票位非加票，五强票全保）。
- **"补票即拆票"零和的反向操作成立**：拆掉的票可以**用 shapeKey+wastePen 原位回灌**（HF5→HF6 一步复原 miniT 并超原剂量）——§七 MT 系列缺的正是"先拆后灌"意识，白班可据此重开 hard:miniT 第 3 票（对 MT1 先 `shapeKey=miniT` 温和灌）。
- **今夜 negHolo 总账**：`243 → 213`（−30，−12.3%）：EH-F65 −6、CSDG-H1 −8、P4C-HF6 −16；top4 变为 `T1B2-CL4 67（盆地锁死，§八）| TN-PRO3 34（fx 锚）| Z0P38 26（ZPF 五臂闭，§七末账）| ECO-CL-S50 21（HF 式两段灌可试）`。
- **验证**：阶梯 full **16/16 ≥4.14σ**（claims 自动同步）、`rebuild-map` 106 PASS、bundle `epirus322`、probe-pool hard12 机线、`unified.tsv` 1292 行、D82 点名补 `P4C-HF6.bak`。

## v2.4.42 — 12-31 夜（`CSDG-H1[hard]` 全息洗涤臂替 `V3-D1221-CS-DG` ‖ **`negHolo 237→229`** ‖ mirror 独票无缝 ‖ `epirus321`）

- **换池（`pool-batch-swap` 全链，`poolSig=546f24a6dbe3`，`invited=0`，增量 `fx-pool1229a`）**：`CSDG-H1.bak[hard]`（up=`V3-D1221-CS-DG`，fam=22，`wid=450215dc`→见 registry；`holoPen=0.30 + unlock=mirror@0.06 + anchorKlW=0.08 + 零 wastePen`，3000 局）替母本。洗涤成绩 **`holo 14→6（script3+real3 全 -100%）`**；`mirror 26@96.2` 独票无缝、`dualGun 93@58.8`/`ring` 全保。四关：promote --dry 0 阻断 ‖ 2P 97.25/最差 70、入池闸 PASS ‖ 人席增量 24 枚 0 新件未过 0 旧包漂移 ‖ ④c/⑦b ΔOK 0（预演的"摘件灭 mirror 票"由换入件即时复票）。
- **hard:miniT 四臂全灭（账见 `FINDING-2026-12-31-overnight-wave1.md` §七）**：票面底数本段查清——现两票主 = `P4C-HF4 31@0.516` + `ECO-CL-S50 67@0.343`，MT1 的 44@0.227 从来不是票。`MT5`（unlock 稀释 0.227→0.13）、`MT6`（teacher2 开剂量 170 手不条件化 0.229 + rareOnly 饿死 bigT）、`MT7`（wastePen 兑现 235@0.383 过线但 bigT 票没 + 2P 反弹三格 BLOCK）、`MT7F`（母子融合 miniT 114@1.009 却拆 mine/ring/bigT 三票）、`MT8`（shapeKey 温和版 57@0.228 且母本双票跌破）——**"补票即拆票"的标签预算零和实锤**，第 3 票改走"票主以外新盆地基"留白班。
- **`soft:bigT` 第 6 票五路闭**（§六）：BT8 剂量达标（22@76.4）但拆 `soft:miniT` ΔOK −1；MR-HL-R1 双融合塌并集（对立融合三度同形）；AR13F 注入 cov=0（§151 名单墙）。
- **验证**：阶梯 full **16/16 全离（最窄 `3P multi hard→reg 3.86σ`）**、`rebuild-map` 106 PASS、bundle `epirus321` 24 分片、probe-pool hard 12 全异局 0/840、`unified.tsv` 1291 行、梯差现算 `71.0/32.0=39.0pt`。定向腿 `meta-repo/ship-pool/ship-feas/probe-instruments` 收尾于提交。

## v2.4.41 — 12-31 夜（`EH-F65[soft]` 零训练融合现货替 `ARM-EFF3-V6` ‖ 24=12/12 维持 ‖ negHolo 底账修正 243→237 ‖ `epirus320`）

- **换池（`pool-batch-swap` 全链，`poolSig=d0dfbd6871d7`，`invited=0`，增量 `fx-pool1229a`）**：`EH-F65.bak[soft]`（`pack-fuse(EFF3-HF1 × EFF3-HF2, t=0.65)`，`wid=450215dc6e212c88`，链 `parent=ARM-EFF3-V6` 入 fam=22）替 `ARM-EFF3-V6`。四关全绿：promote --dry 0 阻断（场A 22.6 ‖ G 7.52/7.88 ‖ 墙 12.55/局）‖ 2P 98.25%/最差 70、入池闸 PASS 无结构零 ‖ canonical 人席 24 枚 0 新件未过 0 旧包漂移（自身 killTotal=0，multi@90210 六格 0/0/1/0）‖ ④c/⑦b ΔOK 0（`soft:railgun` 效票 6→7 余量扩大，为 T1B2 升级解锁剂量依赖）。票面 `bigT 44/cannon 133/railgun 27@100%`，holo 17→11。
- **negHolo 底账修正**：12-30 计划与 v2.4.40 条目的 `227` 系漏计 `FS-TR-BT2(15)` 等尾数——按 `git show HEAD` 现算起点为 **243**，本班换池后 **237**；剩余大头 `T1B2-CL4 67`/`TN-PRO3 34`/`P4C-HF4 30`/`Z0P38 26`/`ECO-CL-S50 21`（历史条目不回改，只在此点名）。
- **四组实验判词（均不入池，账见 `FINDING-2026-12-31-overnight-wave1.md`）**：W1-3 `T1B2-CL5` 证伪"砍 payoffW + shapeKey 保 railgun"互斥处方（railgun cov=0、G4 反升无一可破）；W1-1 `ZPF66/66B/66C` 三迭代定位爆珠墙在打法面非桌剂量面（beadburst 26.3→11.3→45，删桌槽仍塌）+ `ZPF-BB70` 对立融合崩并集 8/30；W2-2 `CN-CAN4` 现货 9 组替换枚举全 ΔOK<0 拦停、`ECO-CL-C1` 自强化红在 G4[multi]；W2-1 `MT-CM6-BT6/7` 复现"剂量=局数×权重"亚线性（bigT 11/16 < 20，BT1 原方 4800 局才到 10 段）。
- **验证**：阶梯 full 8 组 × 8 seed × 1000 局 **16/16 ≥5.19σ**（claims 自动同步）、`rebuild-map` 106 PASS、bundle `epirus320` 24 分片（probe-pool 机线 hard 12、全异局 0/840）、`unified.tsv` 1290 行、D82 点名补 `EH-F65.bak`。

## v2.4.40 — 12-30 `P4C-HF4` 与 `MT-CM6-BT1` 原位升级（退 `P4C-HF2`/`MT-CM6-S65` ‖ **`24 = hard 12 / soft 12`** ‖ **`negHolo 245→227 (-7.3%)`** ‖ **`OK 55 / 缺口 6` 零退化** ‖ **`diff-ladder 16/16 ≥5.27σ`** ‖ `fx-pool1229a` 增量 ‖ `epirus319`）

- **两枚原位升级（`poolSig=22b4e5f1ad8f`，`invited=0`，`unified.tsv 1288` 行，零绕闸、增量 `fx-pool1229a`）**：
  - **`P4C-HF4.bak[hard]`** 替 `P4C-HF2`（`fam=22`，`parent=P4C-HF2`，`wid=ecc0cc38f5bcbac7`；两段 `holoPen=0.22→0.34 + laserEye:0.10 + anchorKlW=0.055` 续训）：**`holo 45@-53.3% → 30@-46.7%`（`-15`，真包 `6@+66.7%`）**，`miniT 47→31@0.516 / transfer 130@53.8% / laserEye 46@65.2% / taunt 2261@98.5% / ring` 五强全保；`arenaB rAll 49.0→63.3`（6 种子 `unified arR=44.4`）；`promote --dry EXIT=0`（`5P 68.9%`, `8P multi=42.1 / long=55.0`, `G4=3.7%/3.7%`, `G5=7%/2%`, 反制期望损失 `0.5%`, `G=6.88/6.94`, `墙=12.25/局`）；`2P 80g 97.69% / min 62.50%`；canonical 人席 `200g PASS`（`seatKill=0`）。
  - **`MT-CM6-BT1.bak[soft]`** 替 `MT-CM6-S65`（`fam=22`，`parent=MT-CM6-S65`，`wid=c187b6096805d71f`；`bigT:0.25 + wastePen=0.08 + holoPen=0.14 + anchorKlW=0.06`）：**`holo 6→3`（`-3`）**、**`bigT 4→10@80%`**、`railgun 28→41@100%`、`miniT 22→25@0.36`、`mine 30@26.7%`、`cannon 1224@64.9%`；`unified arR=41.6`（单种子 `arenaB rAll=24.8`）；`promote --dry EXIT=0`（`G4=2%/15.7%`, `G5=0%/0%`, 反制期望损失 `0.3%/2.1%`, 天火闭环 `100%`）；`2P 80g 95.88% / min 37.50%`；canonical 人席 `200g PASS`（`seatKill=0`）。
  - **淘汰留档**：`T1B2-CL6F` 与融合 `TCL42/TCL35` 把 `holo` 压到 `25/44/50` 但均卡 `G4[long] 激光剑连刺 ~70%/60%`（留待专门加 `swordspam` 对手再修）；`AR13F-H3-MT4` 因 `miniT immune` 飙至 `58.9%` 未过 `0.30`；`MT-UP1-BT2/BT4/BT5` 与 `MB42` 未能兼顾 `bigT≥20@50%` 与 `soft:holo 1/1`；`MT-CM6-BT2/BT3` 掉了 `mine`/`miniT`。
- **终态指标与验证**：`fx-pool1229a` 覆盖 **`OK 55 / 缺口 6`（`ΔOK=0`；`hard OK 26 / short 5`：`mine 1/3 | cannon 2/3 | miniT 2/3 | laserEye 2/3`；`soft OK 29 / short 1`，仅余 `soft:bigT 5/6`）**；全池 **`negHolo 245 → 227`（`-18`，`-7.3%`，较 `807` 累降 `-71.9%`）**；`unified.tsv` **`arR` 中位 `hard 71.5`（最低 `40.7`）vs `soft 31.8`（`gapR=39.7pt`）**；`audit-register-coverage` 全绿、`check-canonical-seat 24/24`、`pool-add --audit bad=[]`、`bundle` 24 分片（`7,853 KB`，`epirus319`，`--prune` 清理 2 枚过期分片）、`rebuild-map` **`106 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1229a`）16/16 正序分离且 `≥5.27σ`（`5.27σ–15.32σ`）**：`pool:2p 5.58±0.64 (8.7σ) / 5.89±0.64 (9.26σ)`、`pool:2p:long 5.79±0.68 (8.51σ) / 7.44±0.81 (9.18σ)`、`pool3:multi 2.92±0.55 (5.27σ) / 9.49±0.74 (12.86σ)`、`pool3:long 4.81±0.61 (7.91σ) / 14.07±0.92 (15.32σ)`、`pool:multi 3.16±0.56 (5.62σ) / 6.12±0.76 (8.1σ)`、`pool:long 5.51±0.41 (13.49σ) / 11.07±0.77 (14.41σ)`、`pool8:multi 2.15±0.36 (6.04σ) / 3.28±0.4 (8.19σ)`、`pool8:long 2.61±0.37 (7.01σ) / 5.95±0.54 (10.98σ)`。

## v2.4.39 — 12-30 硬带瘦身 `14→12`（退 `MN-A6-U1S55`/`PR-D1H-BT6`，保留 `soft=12` ‖ **`24 = hard 12 / soft 12`** ‖ **`OK 53→55 / 缺口 11→6`** ‖ **`hard:railgun 6/6`、`hard:transfer 3/3` 双翻绿** ‖ **`diff-ladder 16/16 ≥4.61σ`** ‖ `fx-pool1229a` 增量 ‖ `epirus318`）

- **硬带直退两枚（`poolSig=e529b70135a0`，`invited=0`，`unified.tsv 1286` 行，零绕闸、增量 `fx-pool1229a`）**：
  - 按用户裁定保持 `soft=12` 不动，将 `hard` 由 `14` 缩至 **`12`**（全池 **`26 → 24`**）；退役 `MN-A6-U1S55`、`PR-D1H-BT6` 两枚非锚包（`raw JSON` 已按 `AGENTS §24` 隔离至仓外 `Epirus-Web-artifacts-quarantine/cleanup-2026-12-30-retire/`；两枚 `.bak` 仍保留在 `docs/artifacts/` 与 `registry.tsv` 中可随时召回）。
  - 枚举全部 55 对无锚 `hard` 直退组合确认：`V3-D1221-CS-DG`（`mirror` 独票）与 `KD-CAN4`（`purify` 独票）不可摘；`MN-A6-U1S55 + PR-D1H-BT6` 为唯一既拿 **`ΔOK=+2`** 又保留 `mine`（`1/3`）与 `cannon`（`2/3`）的组合。
  - **跨盆地尝试留档（`scratch/arms/PR-RG-*`，未入池）**：从 `PR-D1H-BT6` 注入 `SW-HP12-P1`（`railgun+charge`）并跑 3 轮多键 PPO 与同盆地融合——`PR-RG-P2C` 达 `railgun 29@86.2% / bigT 30@42.7% / armor 4(c0)`，`PR-RG-R2` 达 `bigT 34@54.1% / railgun 4 / armor 4(c0)`，`PR-RG-Q1` 达 `armor 5(c1) / railgun 9 / bigT 79@36.5%`（均 `holo=0`），暂未在同一枚权重同时收齐三项。
- **终态指标与验证**：`fx-pool1229a` 覆盖 **`OK 55 / 缺口 6`（`ΔOK=+2, Δshort=-5`；`hard OK 26 / short 5`：`mine 1/3 | cannon 2/3 | miniT 2/3 | laserEye 2/3`；`soft OK 29 / short 1`，仅余 `soft:bigT 5/6`；`hard:railgun 6/6 OK` 与 `hard:transfer 3/3 OK` 双翻绿）**；全池 `negHolo` 维持 **`245`**（零退化）；`unified.tsv` **`arR` 中位 `hard 71.5`（最低 `40.7`）vs `soft 28.5`（`gapR=43.0pt`）**；`audit-register-coverage` 全绿、`check-canonical-seat 24/24`、`pool-add --audit bad=[]`、`bundle` 24 分片（`7,689 KB`，`epirus318`，`--prune` 清理 2 枚过期分片）；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1229a`）16/16 正序分离且 `≥4.61σ`（`4.61σ–17.90σ`）**：`pool:2p 5.66±0.62 (9.11σ) / 6.06±0.62 (9.77σ)`、`pool:2p:long 5.45±0.69 (7.84σ) / 7.51±0.76 (9.91σ)`、`pool3:multi 2.74±0.44 (6.19σ) / 9±0.7 (12.94σ)`、`pool3:long 4.96±0.55 (8.95σ) / 13.93±0.78 (17.9σ)`、`pool:multi 2.93±0.63 (4.61σ) / 6.16±0.69 (8.89σ)`、`pool:long 5.2±0.31 (16.87σ) / 10.92±0.68 (16.03σ)`、`pool8:multi 2.35±0.49 (4.83σ) / 3.42±0.4 (8.52σ)`、`pool8:long 2.72±0.26 (10.44σ) / 5.86±0.46 (12.83σ)`。

## v2.4.38 — 12-30 早班 `hard:bigT` 翻绿与 `ARM-T1B2-V2` 瘦身（退 `PR-D1H-S65`/`ARM-T1B2-V2`，进 **`PR-D1H-BT6[hard]`/`T1B2-CL4[soft]`** ‖ **`26 = hard 14 / soft 12`** ‖ **`OK 52→53 / 缺口 12→11`** ‖ **`negHolo 274→245 (-10.6%)`** ‖ **`diff-ladder 16/16 ≥7.33σ`** ‖ `fx-pool1229a` 增量 ‖ `epirus317`）

- **两枚原位升级（`poolSig=a23913a656fb`，`invited=0`，`unified.tsv 1286` 行，零绕闸、增量 `fx-pool1229a`）**：
  - **`PR-D1H-BT6.bak[hard]`** 替 `PR-D1H-S65`（`fam=22`，`parent=PR-D1H-S65`，`wid=360642a2960fa392`；两段 `bigT:0.18→0.15 + unlock=armor@0.08 + holoPen=0.12` 续训）：**`bigT 54@44.4% → 60@50.7% PASS`（翻绿 `hard:bigT 6/7→7/7 OK`，`ΔOK=+1`）**，保 `armor cov=1 / tank 1099@88.6% / sword 1306@70.2% / snipe 2801@88.2%`（`holo=0`）；**`unified arR 110.2→127.1`（`+16.9pt`；`arenaB rAll=144.3`）**；`promote --dry EXIT=0`（`5P 85.4%`, `8P 71.4%/73.6%`, `G4 1%/2.3%`, `G5 0%/1%`, 反制损失 `0.2%/0.7%`）；人席 `100g` **10/14 格 `0.0%`**（最差 `6%`，`seatKill=0`）。
  - **`T1B2-CL4.bak[soft]`** 替 `ARM-T1B2-V2`（`fam=22`，`parent=ARM-T1B2-V2`，`wid=dcf958361fc42f53`；`holoPen=0.35 + shapeKey=railgun:0.25 + anchorKlW=0.05` 续训）：**`holo 96@-15.6% → 67@-9%`（`-29`）**，**10/10 技能全保**（`railgun 20→25@100%` / `transfer 54.6→68.6%` / `laserEye 51.1%` 等零掉票）；`unified arR -35.4→-40.4`（`arenaB rAll=-30.6`）；`promote --dry EXIT=0`（`G4 40.3%/44.3%`, `G5 0%/0%`, 反制损失 `5.1%/6.4%`）；人席 `100g` **11/14 格 `0.0%`**（最差 `5%`，`seatKill=0`）。
  - **淘汰/留档记录**：`T1B2-CL6` 把 `holo` 压到 `41@+2.4%`（`real=0`）且人席 `12/14` 为 `0%`，但在 `promote --dry` 卡 `G4[long] 激光剑连刺 72%/60%` 未上；`FS-TR-BT5/BT6/BT7/S50` 均未同时保住 `bigT≥20` 与 `transfer≥40%`；`AR13F-H3-MT2/MT3` 未抬升 `miniT`。
- **终态指标与验证**：`fx-pool1229a` 覆盖 **`OK 53 / 缺口 11`（`ΔOK=+1`；`hard OK 24 / short 10`；`soft OK 29 / short 1`，仅余 `soft:bigT 5/6`）**；全池 **`negHolo 274 → 245`（`-29`，`-10.6%`，较前版 `807` 累降 `-69.6%`）**；`unified.tsv` **`arR` 中位 `hard 75.8`（最低 `40.7`）vs `soft 28.5`（`gapR=47.3pt`）**；`bundle` 26 分片（`8,242 KB`，`epirus317`，`--prune` 清理 2 枚过期分片）、`rebuild-map` **`106 PASS / 0 FAIL`**、`check-canonical-seat 26/26`；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1229a`）16/16 正序分离且 `≥7.33σ`（`7.33σ–22.92σ`）**：`pool:2p 7.01±0.66 (10.55σ) / 7.1±0.72 (9.89σ)`、`pool:2p:long 8.09±0.66 (12.24σ) / 8.39±0.83 (10.13σ)`、`pool3:multi 4.94±0.67 (7.33σ) / 9.96±0.7 (14.31σ)`、`pool3:long 6.86±0.47 (14.74σ) / 14.97±0.65 (22.92σ)`、`pool:multi 4.92±0.48 (10.32σ) / 6.79±0.58 (11.76σ)`、`pool:long 6.81±0.53 (12.82σ) / 11.31±0.68 (16.56σ)`、`pool8:multi 3.69±0.41 (8.91σ) / 4.14±0.25 (16.41σ)`、`pool8:long 3.4±0.24 (14.14σ) / 6.3±0.42 (14.85σ)`。

## v2.4.37 — 12-30 夜班强带去废全息与地板抬升（退 `P4C-S65-P1`/`AR13F-H3`/`ECO-S55Z`，进 **`P4C-HF2[hard]`/`AR13F-H3-MT1[hard]`/`ECO-CL-S50[hard]`** ‖ **`26 = hard 14 / soft 12`** ‖ **`negHolo 408→274 (-32.8%)`** ‖ **`OK 52 / 缺口 12` 零退化** ‖ **`diff-ladder 16/16 ≥6.06σ`** ‖ `fx-pool1229a` 增量 ‖ `epirus316`）

- **三枚 `hard` 原位升级（`poolSig=16974176bf08`，`invited=0`，`unified.tsv 1284` 行，零绕闸、增量 `fx-pool1229a`）**：
  - **`P4C-HF2.bak[hard]`** 替 `P4C-S65-P1`（`fam=22`，`parent=P4C-S65-P1`，`wid=3ef2ff97a801e6e9`；两段 `holoPen=0.09→0.14 + anchorKlW=0.06` 续训，治好此前 `P4C-UP2` 病灶）：`unified arR` `39.8→59.7`（`+19.9pt`；`arenaB rAll 44.5→49.0`），**`holo 139→45@-53.3%`（`-94`，真包 `9@+44.4%`！）**，`laserEye 39@70.5% / miniT 47@0.596 / ring 27 / transfer 108@68.5% / taunt 2249@98.7%` 五项全保；`promote --dry EXIT=0`（`G 6.60/6.63, G4 1.3%/4.7%, G5 1%/3%`），`2P 80g 97.69%/min 66.25% PASS`（0 落后），人席 `200g multi` 全 7 格 `≤2.5%`（`攒钱+反弹=1.5%`）、`100g long 攒钱+反弹=21%`（优于父本 `28%/25%`，`seatKill=0`）。
  - **`AR13F-H3-MT1.bak[hard]`** 替 `AR13F-H3`（`fam=22`，`parent=AR13F-H3`，`wid=47089de6d2d69997`）：`unified arR` `41.7→43.5`（`+1.8pt`；`arenaB rAll 35.2→43.6`，`+8.4pt`），`bigT 31@51.6% / cannon 827@63.9% / mine 49@30.6% / ring 270 / tank 207@87% / armor 786` 六项全保（`holo 3→2`）；`promote --dry EXIT=0`（`G 6.31/6.81, 场B 4/局`），`2P 80g 98.19%/min 71.25% PASS`（0 落后），人席 `100g` `13/14≤5%`（最差 `15%`，`seatKill=0`）。
  - **`ECO-CL-S50.bak[hard]`** 替 `ECO-S55Z`（`fam=22`，`parent=ECO-S55Z`，`wid=e488c64c00ee5faf`；零 `wastePen` 两段 `holoPen=0.14/0.18 + anchorKlW=0.06` 续训后 `0.50*ECO-CL1 + 0.50*ECO-CL2` 融合）：`unified arR` `71.1→81.4`（`+10.3pt`；`arenaB rAll 91.8→101.1`，`+9.3pt`），**`holo 60→21@-52.4%`（`-39`）**，`miniT 67@0.343 / railgun 567@81.5% / ring 6685` 三项全保；`promote --dry EXIT=0`（`G 6.23/9.05, E 24%, G4 3.7%/43%, G5 0%/0%, 珠闭环 89.3%`），`2P 80g 99.09%/min 81.88% PASS`（0 落后），人席 `100g multi` 最差 `9%` / `long` 最差 `5%`（`攒钱+反弹 0%/1%`，`seatKill=0`）。
  - **预演拦下与留档（零绕闸）**：原拟第 4 枚 `MT-UP1-MN1[soft]`（`rAll 29.5→39.9`）在 `pool-swap-whatif` 预演中被拦：`fx-pool1229a` 下 `holo` 落到 `script=6@+216.7% / real=8@-31.3%`（真包局数 `<10` 且为负），会导致 `soft:holo` 由 `OK 1→0` 翻 `short`（`ΔOK=-1`），故**保留 `MT-UP1`** 守住 `soft:holo 1/1 OK`（`MT-UP1-MN1.bak` 仅留 `scratch/arms/`）。
- **终态指标与验证**：退役 3 枚非锚 `hard` 包已按 `AGENTS §24` 隔离 `raw JSON` 至仓外；`fx-pool1229a` 覆盖 **`OK 52 / 缺口 12`（`ΔOK=0`；`hard OK 23 / short 11`；`soft OK 29 / short 1`，仅余 `soft:bigT 5/6`）**，全池 **`negHolo 408 → 274`（`-134`，`-32.8%`，较前两版 `807` 累降 `-66.0%`）**；`unified.tsv` **`arR` 中位 `hard 75.8`（最低 `40.7`）vs `soft 28.5`（梯差 `47.3pt`）**；`audit-register-coverage` 全绿、`check-canonical-seat 26/26`、`pool-add --audit bad=[]`、`bundle` 26 分片（`8,053 KB`，`epirus316`，`--prune` 清理 3 枚退役分片）、`rebuild-map` **`106 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1229a`）16/16 正序分离且 `≥6.06σ`（`6.06σ–23.31σ`）**：`pool:2p 6.67±0.39 (17σ) / 7.3±0.58 (12.59σ)`、`pool:2p:long 7.39±0.74 (9.99σ) / 8.4±0.86 (9.8σ)`、`pool3:multi 4.24±0.7 (6.06σ) / 9.96±0.54 (18.41σ)`、`pool3:long 6.68±1.07 (6.24σ) / 15.02±1.11 (13.54σ)`、`pool:multi 5.09±0.49 (10.37σ) / 6.78±0.72 (9.45σ)`、`pool:long 6.64±0.48 (13.85σ) / 11.91±0.51 (23.31σ)`、`pool8:multi 3.83±0.44 (8.66σ) / 4.15±0.42 (9.8σ)`、`pool8:long 2.54±0.38 (6.72σ) / 5.87±0.34 (17.3σ)`。

## v2.4.36 — 12-29 Plan F 强弱梯差与去废全息大换血（退 `KD-CAN3`/`TN-PRO2-P2`/`SH-HOL1-S50`/`MN-AR13-H60`，进 **`KD-CAN4[hard]`/`TN-PRO3[hard]`/`AR13F-H3[hard]`/`MT-UP1[soft]`**，**`MT-CM6-S65`** 下放 `soft` ‖ **`26 = hard 14 / soft 12`** ‖ **`gapR 42.4→49.0pt`** ‖ 负效全息 **`807→408 (-49.4%)`** ‖ **`soft:holo`、`soft:railgun` 双翻绿** ‖ **`diff-ladder 16/16 ≥6.70σ`** ‖ `fx-pool1229a` ‖ `epirus315`）

- **Wave 2–5 训练与四关洁净入池（`poolSig=8ae8ae587473`，`invited=0`，`unified.tsv 1281` 行）**：
  - **`KD-CAN4.bak[hard]`** 替 `KD-CAN3`（`fam=22`，`parent=KD-CAN3`，`wid=680348c89595c746`；8P 长局 + `holoPen=0.22`）：`exam4n arR=95.2`（较 `77.2` 涨 **`+18.0pt`**），`cannon 2363@62.8% + dualGun 452@121.5%`，`holo 19@-63% → 2@+25%`；`promote --dry EXIT=0`、`2P 80g PASS 98.62%`（0 落后）、canonical `seatKill=0`（`multi 攒钱+反弹=0%`）。
  - **`TN-PRO3.bak[hard]`** 替 `TN-PRO2-P2`（`fam=22`，`parent=TN-PRO2-P2`，`wid=95d127d9b46f9170`；8P 长局 + `holoPen=0.20`；同步将 `fixtures.tsv` 换锚为 **`fx-pool1229a`**）：`exam4n arR=77.2`（较 `69.4` 涨 `+7.8pt`，长局 `+33.3pt`），`bigT/railgun/ring/tank/taunt` 五项全保，`holo 49@-67% → 34@-48.5%`（真包 `9@+94.4%`）；`promote --dry EXIT=0`（珠闭环 `66.7%`）、`2P 80g PASS 97.81%`（0 落后）、canonical `seatKill=0`。
  - **`AR13F-H3.bak[hard]`** 补位 `hard`（`fam=22`，`parent=V3-AR13F`，`wid=22bc204ab9756bc3`；三腿 8P + `minePen=0.15` + `bigT:0.12`）：`exam4n arR=35.2`（较 `28.6` 涨 `+6.6pt`，长局 `+33.7pt`），齐备 **`bigT 28@60% + cannon 922@64.5% + mine 80@41.3% + ring + tank 92.2% + armor`**，`holo=3`；`promote --dry EXIT=0`、`2P 80g PASS 98.31%`（0 落后）、canonical `seatKill=0`。
  - **`MT-UP1.bak[soft]`** 替 `SH-HOL1-S50`（`fam=22`，`parent=MT-CM6-S65`，`wid=b781764b12fdd1b8`；`holoPen=0.12 + payoffW=0.16`）：`exam4n arR=29.5`（较 `16.9` 涨 `+12.6pt`），**`holo 4@-75% → 21@+78.6% PASS`**（`fx-pool1229a` 脚本 `11@90.9%` / 真包 `10@65%`，翻绿 **`soft:holo 1/1 OK`** 与 **`soft:railgun 6/6 OK`**），保留 `cannon 68.8% + railgun 100% + ring + tank 90.2% + armor`；退役 `SH-HOL1-S50`（371 次负效全息及唯一 7 格人席老债）；`promote --dry EXIT=0`、`2P 80g PASS 98.87%`（0 落后）、canonical `seatKill=0`。
  - **`MT-CM6-S65`** 由 `hard` 下放 **`soft`** 替 `MN-AR13-H60`（`pool-history` 记 `hard→soft`），拉齐 **`hard` 最低分 `16.9 → 35.2`（`+18.3pt`）**，`seatKill=0`。
  - **门禁阻断如实留账（零绕闸）**：原候选 `P4C-UP2`（`rAll=59.8`、`holo 140→20`）在正式 canonical `200g × 2 seed` 人席闸上 `multi 攒钱+反弹=28.0%/30.5%`（高于同带均值 `2.43%`、`seatKill=1`），故**未入池、不 `--invite`**，保留 `P4C-S65-P1` 在 `hard`（`P4C-UP2` 仅作 `registry.tsv` 非池测量点留档，待后续修好人席再上）。
- **终态指标与验证**：退役 4 份 `raw JSON` 已按 `AGENTS §24` 隔离至仓外 `Epirus-Web-artifacts-quarantine/cleanup-2026-12-29-retire/`；`fx-pool1229a` 全池 26 枚 Stage-1 重扫 + 4 新件 Stage-2 完成（`missing=0, stage2Missing=0`）；**换锚边界说明**：对比 `HEAD` 旧夹具 `fx-pool1227b`（`OK 53 / short 11`），本轮 `fx-pool1229a` 为 **`OK 52 / short 12`**，差异仅源于换锚造成的两处边界微小波动（`FS-TR-BT2 transfer 40.3%→38.0%`、`MR-HL-R1 bigT 50.8%→49.5%`），而 `soft` 已达 **`OK 29 / short 1`**（`soft:holo`、`soft:railgun` 双翻绿）、`hard:bigT` 升至 `6/7`、全池负效全息 **`807 → 408`（`-49.4%`）**；`exam4n` 综合 **`arR` 中位 `hard 78.1`（`min 35.2`）vs `soft 29.1`（梯差 `gapR = 49.0pt`，`+6.6pt`）**；`audit-register-coverage` 全绿、`check-canonical-seat 26/26`、`pool-add --audit bad=[]`、`bundle` 26 分片（`8,044 KB`，`epirus315`，`--prune` 清理 4 枚退役分片）、`rebuild-map` **`106 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1229a`）16/16 正序分离且 `≥6.70σ`（`6.70σ–17.67σ`）**：`pool:2p 6.46±0.51 (12.6σ) / 7.27±0.65 (11.17σ)`、`pool:2p:long 7.51±1.01 (7.42σ) / 8.24±0.93 (8.9σ)`、`pool3:multi 4.15±0.62 (6.7σ) / 9.27±0.54 (17.28σ)`、`pool3:long 6.7±1 (6.7σ) / 14.69±1 (14.76σ)`、`pool:multi 5.31±0.46 (11.53σ) / 6.2±0.75 (8.27σ)`、`pool:long 6.21±0.44 (14.23σ) / 11.53±0.65 (17.67σ)`、`pool8:multi 3.98±0.31 (12.74σ) / 3.9±0.44 (8.84σ)`、`pool8:long 2.91±0.37 (7.89σ) / 5.66±0.38 (14.73σ)`。

## v2.4.35 — 12-29 Critic `priv18` 升级 + `holo` 归入 `T4` + `soft` 1 换 3 瘦身（退 `FS-CS7-S65`/`SH-HOL2-H8`/`V3-W2R4`，进 **`FS-CS7-MT2[soft]`** ‖ **`26 = hard 14 / soft 12`** ‖ **`OK 53 / 缺口 11`** ‖ **`soft:mine`/`soft:miniT` 双翻绿** ‖ 一次性清 256 次废全息 ‖ `diff-ladder 16/16 ≥5.01σ` ‖ `epirus314`）

- **训练侧 Critic 特权特征升级（`priv12 → priv18`，仅训练期，不动 Actor / `.bak`）**：
  - [`training/proto2/ppo-worker.mjs`](training/proto2/ppo-worker.mjs) 与 [`training/proto2/ppo-train.mjs`](training/proto2/ppo-train.mjs) 为 `privCritic=1` 追加 6 维特权特征（终局收缩激活/剩余倒计时、己方地雷/火弱状态、对手最大聚能环连击、对手火弱比例）；同 `seed=20265001` 2,400 局配对实测 Critic `R²` 步 10/20/25 由 `0.436/0.355/0.437` 抬升至 **`0.466/0.508/0.498`**（最大 `+0.153`，loss `0.052→0.035`），吞吐几乎无损（`62.0→61.2 g/s`）；[`training/proto2/selftest2.mjs`](training/proto2/selftest2.mjs) `T23` 锁死两端 `18/18` 同步。
- **全息屏障下放 `T4` 标尺（用户裁定 · `AGENTS §10`）**：
  - [`tools/gap-lib.mjs`](tools/gap-lib.mjs) 将 `holo` 纳入 `T4`（每带仅需 ≥1 枚全息专家，不再硬凑 4 枚；`hard:holo 2/1 OK` 立即达标）；同步重烘 `champion-map/skill-report.html`。
- **`soft` 1 换 3 瘦身入池（`28→26`，`hard 14 / soft 12`，`poolSig=1559bad96553`，`invited=0`，`fx-pool1227b` 增量入池，`unified.tsv 1276` 行）**：
  - **退役 3 枚非锚 `soft` 包**：`FS-CS7-S65`（`holo=15@-40%`、`arB=11.55`）、`SH-HOL2-H8`（`holo=97@-34%`、`arB=14.37`，无独占票）、`V3-W2R4`（`holo=144@-18%`、`arB=21.52`），一次性清理 **256 次**废全息；退役 `raw JSON` 已按 `AGENTS §24` 隔离至仓外 `Epirus-Web-artifacts-quarantine/cleanup-2026-12-29-retire/`。
  - **`FS-CS7-MT2.bak[soft]`**（`fam=22`，`parent=FS-CS7-S65`，`wid=42376fcc65a07709`；新 `priv18` Critic + `--unlock=miniT --unlockProb=0.22 --shapeKey=miniT:0.25 --payoffW=0.16 --holoPen=0.14 --wastePen=0.06`）：**四门洁净全过**——`Stage-1` 解锁 **`miniT=113@0.336 PASS`**（配合 `soft 14→12` 双翻绿 **`soft:miniT 3/3 OK` + `soft:mine 3/3 OK`**）、废全息压至 **`3` 次**、`deadE/B=0/0`、`wr=71.4%`（`+3.4pt`）、`u=22/30`（自对局 `21`）、`cannon=3,831@67.8%`、`tank=709@64.2%`、`sword=1,072@73.2%`；**`2P 80g PASS`（`97.31% / min 73.75%`，15/20 满分，0 落后，过门=是）**；**canonical 双种子人席 `28/28 ≤ 8.5%`（`seatKill=0`）**；`promote --dry EXIT=0`（`G=6.04/4.10, E=14%, 场A 27.5%, 墙 14.8/局, G4 9.3%/9.9%, G5 24%/8%, 全息 0.0/局`）；**`arenaB` 中位 `47.86`（极差 `25.77pt`），较母本 `FS-CS7-S65`（`11.55`）大涨 `+36.31pt`**。
- **终态指标与验证**：`fixtures.tsv` 保持 `fx-pool1227b`；`pool-skill-coverage` **`OK 53 / 缺口 11`（`ΔOK +2, Δshort -4`；`hard OK 25 / short 9`；`soft OK 28 / short 2`，软带仅余 `railgun 5/6` 与 `holo 0/1`）**；`arenaB` `shortR` 6 种子中位 **`hard 74.71 [19.56, 129.62]` vs `soft 25.57 [-33.98, 91.40]`**；`audit-register-coverage` 全绿、`check-canonical-seat 26/26`（0 漂移）、`pool-add --audit bad=[]`、`bundle` 26 分片（`7,714 KB`，`epirus314`，已 `--prune` 清理 3 枚退役分片）、`rebuild-map` **`106 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1227b`）16/16 正序分离且 `≥5.01σ`（`5.01σ–22.67σ`）**：`pool:2p 3.8±0.68 (5.59σ) / 6.1±0.6 (10.23σ)`、`pool:2p:long 9.93±0.48 (20.85σ) / 10±0.63 (15.94σ)`、`pool3:multi 4.26±0.73 (5.81σ) / 8.46±0.79 (10.75σ)`、`pool3:long 6.84±0.55 (12.4σ) / 13.8±0.71 (19.54σ)`、`pool:multi 4.14±0.83 (5.01σ) / 6.36±0.42 (15.01σ)`、`pool:long 6.94±0.33 (20.75σ) / 12.46±0.55 (22.67σ)`、`pool8:multi 2.83±0.36 (7.94σ) / 4.59±0.47 (9.79σ)`、`pool8:long 2.79±0.39 (7.07σ) / 6.11±0.57 (10.66σ)`。

## v2.4.34 — 12-29 P0 PPO 字段与自检修复 + P1 强带双升级（退 `PU-HARD2`/`FS-TR-P1`，进 **`KD-CAN3[hard]`** / **`FS-TR-BT2[hard]`** ‖ **`hard:cannon 1→2/4`** ‖ **`OK 50 / 缺口 20`** ‖ 头号跨带克隆清零 ‖ **`diff-ladder 16/16 ≥5.61σ`** ‖ `epirus313`）

- **P0 训练引擎四处静默字段缺陷与工具自检修复（零新旋钮，`knobs --check` 38/36/暗键 0，`AGENTS §17` 同 seed 逐位不变自证通过）**：
  - [`training/proto2/ppo-worker.mjs`](training/proto2/ppo-worker.mjs)：
    1. `privCritic=1` 特权特征 `oppMineSum` 修复读空字段 `q.mine` → `q.mineArmed ? 1 : 0`（此前恒为 0）；
    2. `--unlock=armor` 修复读空字段 `!(me?.guard || me?.armor)` → `c.target != null && !(state.p[c.target]?.fireWeakNow)`；
    3. `--unlock=firestorm` 修复读空字段 `q.armor || q.lastSkill === R.SK.ARMOR` → `q.fireWeakNow`；
    4. 解耦全息屏障（`holo`）正向收益 `payoffW` 与惩罚项 `holoPen > 0` 的绑定，使 `holoPen=0, payoffW>0` 真正生效并记录 `holoHits`（同步更新 [`training/proto2/ppo-train.mjs`](training/proto2/ppo-train.mjs) 日志打印条件）。
  - [`training/proto2/selftest2.mjs`](training/proto2/selftest2.mjs) 新增 `T23` 锁死以上四处修复（`selftest2` 41/41、`selftest3` `0.00e+0`、`browser-parity` 72/72 全绿）；[`tools/audit-lib-selftest.mjs`](tools/audit-lib-selftest.mjs) 适配 CRLF 与现行 `pg-train.mjs` `DMG_W` 块恢复全绿；同 seed 默认路径双跑验证 `wid=f29e7726fb5c01fd` 逐位一致；冒烟 `--payoffW=0.16 --holoPen=0 --privCritic=1` 实测 `holo效=5`。
- **P1 强带双升级（`28→28`，`hard 14 / soft 14`，`poolSig=74837cffd64d`，`invited=0`，`fx-pool1227b` 增量入池，`unified.tsv 1275` 行）**：
  - **`KD-CAN3.bak[hard]`** 替 **`PU-HARD2[hard]`**（`fam=22`，`parent=KD-RARE1-P1`，`wid=5f4a764b069a8d30`；跨盆稀有态双师 KD 接 `--shapeKey=cannon3:0.50 --clearW=0.26 --pierceW=0.10 --wastePen=0.12 --payoffW=0.12 --lr=7e-5` 续训）：**四门洁净全过**——`Stage-1` **`cannon=2,305@64.2% PASS`（`hard:cannon 1→2/4`，打破 `MT-CM6-S65` 孤票垄断）**、无损保住 **`purify=89@100% PASS`（`hard:purify 1/1 OK`）** 与 **`dualGun=447@126.8% PASS`（`hard:dualGun 2→3/1`）**、`u=15/30`（强度 19 技）、`JS=0.1068`、0 孤咒；**`2P 80g PASS`（`98.13% / min 77.50%`，17/20 满分，1 落后）**；**canonical 双种子人席 `28/28 ≤ 8.0%`（16/28 为 `0.0%`，`seatKill=0`）**；`promote --dry EXIT=0`（`5P=85.6%, A=75.4%, G=4.53/4.59, 座位 5.7pt, 场A 47.9%, G4 6.5%/4.2%, G5 8%/19%`）；**`arenaB` 中位 `68.91`（极差 `11.69pt`），较 `PU-HARD2`（`24.99` / 极差 `28.16pt`）暴涨 `+43.92pt` 且消除全池头号跨带克隆对 `PU-HARD2 ↔ PU-LEW-CR17`（JSD `0.0105`）**。
  - **`FS-TR-BT2.bak[hard]`** 原地升级 **`FS-TR-P1[hard]`**（`fam=22`，`parent=FS-TR-P1`，`wid=b0d1c50c8a7fa041`；`--shapeKey=bigT:0.16 --clearW=0.12 --payoffW=0.14 --lamExp=0.35 --wastePen=0.05` 续训）：**四门洁净全过**——`Stage-1` 解锁 **`bigT=20@96.0% PASS`（接棒 `PU-HARD2` 稳住 `hard:bigT 5/7`）**、`u=24/30`（+4 技，强度 25 技）、`railgun=137@87.6%`、`tank=789@74.0%`、`transfer=129@40.3%`、`firestorm 24/24` 零空爆、`holo=15@0.0%`；**`2P 80g PASS`（`99.06% / min 86.25%`，18/20 满分，0 落后）**；**canonical 双种子人席 `seatKill=0`**；`promote --dry EXIT=0`（`5P=75.1%, G=7.14/5.65, 座位 12.2pt, 场A 45.0%, 场B 4/局 100%, G4 2.2%/3.8%, G5 0%/0%, 珠闭环 50%`）；**`arenaB` 中位 `58.97`（极差 `22.77pt`），较母本 `FS-TR-P1`（`51.12` / 极差 `25.82pt`）提升 `+7.85pt`**。
  - 退役 `PU-HARD2.json` / `FS-TR-P1.json` 已按 `AGENTS §24` 隔离至仓外 `Epirus-Web-artifacts-quarantine/cleanup-2026-12-29-retire/`；本地 `js/pool-packs/` 已 `--prune` 清理过期分片。
- **P3 产品训练场升级、前端瘦身与门禁卫生收口**：
  - **网页「🧪 训练场」升级**（[`index.html`](index.html) / [`js/ui/ui.js`](js/ui/ui.js) / [`training/server/train-server.mjs`](training/server/train-server.mjs)）：默认训练模式切至 `ppo`，PPO 默认学习率由危险高值 `0.0004` 下调至安全 `0.00008`（同步服务端默认值 `lr=0.00008 / payoffW=0.14 / anchorKlW=0.065`）；新增「保守微调 / 强探索 / 自定义」PPO 预设、`并行线程`（`workers`）、`收益权重`（`payoffW`）、`防漂 KL`（`anchorKlW`）控件与 `KD-CAN3` / `FS-TR-BT2` 起点项，并将 `PG 事件塑形` 更正为通用的 `事件塑形`。
  - **浏览器端安全瘦身**：清理 [`js/train/bots.js`](js/train/bots.js) `DIFF_TIERS[].note` 中 11 KB 过时历史实验长文（不改动 `sigOf(DIFF_TIERS)` 签名字段）；[`index.html`](index.html) 中 `bundled-champion.js` / `bundled-champion-3p.js` 改用 `defer` 非阻塞加载（保持对 `battle-test.mjs` / `file://` 回退的完全兼容）。
  - **门禁与 CLI 卫生收口**：复审并重签 [`tools/gate-sentinel.mjs`](tools/gate-sentinel.mjs) 两道过期纯 pin 门 `L5`（`aa554c3f/4`）与 `D79`（`ec77df52/13`），待处理分诊队列清零（`待读 0 ‖ 判词过期 0`）；[`tools/pool-skill-coverage.mjs`](tools/pool-skill-coverage.mjs) 与 [`tools/full-gate-guard.mjs`](tools/full-gate-guard.mjs) 统一接入 `rejectUnknownFlags`。
- **终态指标与验证**：`fixtures.tsv` 保持 `fx-pool1227b`；`pool-skill-coverage` **`OK 50 / 缺口 20`（`ΔOK 0, Δshort -1`；`hard OK 24 / short 11`；`soft OK 26 / short 9`）**；`pool-behavior-distance` `JSD<0.02` 由 `2` 对降至 `1` 对；`arenaB` `shortR` 6 种子中位 **`hard 74.71 [19.56, 129.62]` vs `soft 17.16 [-33.98, 91.40]`**；`audit-register-coverage` 全绿、`check-canonical-seat 28/28`（0 漂移）、`pool-add --audit bad=[]`、`bundle` 28 分片（`epirus313`）、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1227b`）16/16 正序分离且 `≥5.61σ`（`5.61σ–28.28σ`）**：`pool:2p 6.54±0.86 (7.57σ) / 8.09±0.61 (13.3σ)`、`pool:2p:long 12.89±0.46 (28.28σ) / 12.29±0.66 (18.6σ)`、`pool3:multi 5.2±0.72 (7.23σ) / 9.44±0.75 (12.62σ)`、`pool3:long 6.63±0.55 (11.96σ) / 15.8±1.03 (15.36σ)`、`pool:multi 5.27±0.82 (6.4σ) / 5.99±0.32 (18.69σ)`、`pool:long 6.75±0.45 (15.16σ) / 11.53±0.57 (20.38σ)`、`pool8:multi 3±0.53 (5.61σ) / 4.39±0.5 (8.82σ)`、`pool8:long 2.06±0.26 (7.88σ) / 6.01±0.59 (10.19σ)`。

## v2.4.33 — 12-28 跨盆稀有态双师蒸馏两枚平衡换代（退 `V3-V2-COMBO5K-P2[soft]`，进 **`SH-HOL1-S50[soft]`** / **`SH-HOL2-H8[soft]`** ‖ **`28 = hard 14 / soft 14`** ‖ **`OK 50 / 缺口 21` 零退化** ‖ **`2P` 分离飙至 `30.02σ`** ‖ `diff-ladder 16/16 ≥5.46σ` ‖ `epirus312`）

- **12-28 夜 `soft` 退 1 进 2 配平换代（`27→28`，`hard 14 / soft 14`，`poolSig=a27dfaa01f63`，`invited=0`，`fx-pool1227b` 增量入池，`unified.tsv 1273` 行）**：
  - **退役 `V3-V2-COMBO5K-P2[soft]`**（2026-12-20 迁入的老 v2 线 `fam=20`，非夹具锚，`2P 97.03% / min 69.37% / arR=0.1092`，`raw JSON` 已按 `AGENTS §24` 隔离至仓外 `Epirus-Web-artifacts-quarantine/cleanup-2026-12-28-retire/`，`.bak` 仍留 `docs/artifacts/` 供历史图节点对账）。
  - **`SH-HOL1-S50.bak[soft]`**（`fam=22`，`parent=V3-W2R4`，`wid=3a2934ec45916002`；`0.50×SH-HOL1-FIN2 + 0.50×SH-HOL1-H2[defTax=0纯胜负]` 同盆融合）：**四门洁净全过**——`Stage-1` **`u=27/30`（自对局 `19`，强度 `27` 技）**、`JS=0.0713`、`eff=7`（**`railgun=84.5%`** 接班维持 `soft:railgun 5/7`、`dualGun=59.7%`、`ring=14.3%`、`sword=70.9%`、`snipe=88.3%`、`tank=76.7%`、`taunt=100%`）、`firestorm` 覆盖 `4→5` / `mine` 覆盖 `3→4`；**`2P 80g PASS`（`95.50% / min 36.25%`）**；**canonical 双种子人席 `seatKill=0`（`multi 7.29/7.79%`, `long 13.86/12.71%`）**；`promote --dry EXIT=0`（`E=25%, G4 48.3%/35.7%, G5 22%/0%, G=4.98/5.80`）；`arenaB` 中位 `-15.61`（极差 `25.14pt`）。
  - **`SH-HOL2-H8.bak[soft]`**（`fam=22`，`parent=ARM-T1B2-V2`，`wid=8533d22f947afa97`；`S50→H2→H3→H4→H5→H6→H8` 经 `defTax=0` 抗 `gunspam/deepsaver_reflect/reflectspam`、`defTax=0.05` 压 `E` 及 `2:multi@12/temp=0.35/defTax=0.06` 2P 护甲收口）：**四门洁净全过**——`Stage-1` **`u=25/30`（自对局 `23`，强度 `24` 技）**、`JS=0.058`、`eff=7`（**`mirror=88.2%` / `dualGun=84.8%` / `ring=35.3%` / `sword=79.2%` / `snipe=94.2%` / `drain=74.8%` / `transfer=40.7%`**）；**`2P 80g PASS`（`92.75%`, `10/20` 格满分, `0` 结构性零, 仅 `2` 格落后）**；**canonical 双种子人席 `seatKill=0`（`multi 5.71/5.14%`, `long 9.36/8.14%`）**；`promote --dry EXIT=0`（`A=59.0%, 5P=73.3%, G=6.48/8.05, E=21%, 座位 5.4pt, 珠经济闭环 50%/天火闭环 100%, G4 14.7%/10.7%, G5 19%/10%, 反制者损失 3.6%/6.1%`）；`arenaB` 中位 `14.37`（极差 `21.53pt`）。
  - **关键训练诊断**：初期候选 `SH-HOL2-S50` / `SH-HOL1-FIN2` 因波次预筛只抽样 4 格，在正式 `pool-seat-canonical` 6×2×2 尺被拦（`seatKill=6/1`）；根因为 `SH-HOL1-FIN2` 池缺 `gunspam`、`defTax=0.12` 惩防放大 `gunspam`，以及 `SH-HOL2` 中途连跑 `5:long` 缺 `2:multi` 导致 `2P` 掉至 `79.56%`；已移出暂存区隔离留档。
- **终态指标与验证**：`fixtures.tsv` 保持 `fx-pool1227b`；`pool-skill-coverage` **`OK 50 / 缺口 21`（`ΔOK 0, Δshort 0`；`hard OK 24 / short 12`；`soft OK 26 / short 9`；`soft` 加厚 `mirror 1→2/1`, `dualGun 1→3/1`, `ring 7→8/7`, `sword 10→12/10`, `snipe 12→13/10`, `proto` 与 `transfer` 稳在 `4/4` 与 `5/4`）**；`arenaB` `shortR` 6 种子中位 **`hard 74.71 [19.56, 129.62]` vs `soft 17.16 [-33.98, 91.40]`**；`audit-register-coverage` 全绿、`check-canonical-seat 28/28`（`0` 旧包漂移）、`pool-add --audit bad=[]`、`bundle` 28 分片（`epirus312`）、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1227b`）16/16 正序分离且 `≥5.46σ`（`5.46σ–30.02σ`）**：`pool:2p 8.42±1.02 (8.28σ) / 8.29±0.51 (16.13σ)`、`pool:2p:long 12.9±0.43 (30.02σ) / 11.71±0.46 (25.25σ)`、`pool3:multi 6.46±0.56 (11.63σ) / 9.65±0.8 (12.04σ)`、`pool3:long 6.76±1.07 (6.33σ) / 15.55±1.19 (13.02σ)`、`pool:multi 6.63±0.66 (10σ) / 6.41±0.59 (10.94σ)`、`pool:long 7.78±0.59 (13.13σ) / 11.51±0.59 (19.56σ)`、`pool8:multi 2.73±0.5 (5.46σ) / 4.38±0.26 (16.9σ)`、`pool8:long 3.41±0.39 (8.84σ) / 5.51±0.51 (10.91σ)`。

## v2.4.32 — 12-27 深夜收口（直入 **`PU-HARD2[hard]`** ‖ **`hard:purify 0→1/1 OK`** ‖ **`OK 49→50 / 缺口 23→21`** ‖ `holo` 标尺升级“少而精” `≥10手 & ≥30%` ‖ `obs7` 3-seed 负结论归档 ‖ 6 枚研究/失败代表包入图 ‖ `diff-ladder 16/16 ≥5.78σ` ‖ `epirus311`）

- **12-27 夜 `hard` 直入：`PU-HARD2.bak[hard]`（`26→27`，`hard 14 / soft 13`，`poolSig=a0b60783250d`，`invited=0`，保留 `MN-A6-U1S55` 保住 `hard:mine 2/4`，`fx-pool1227b` 增量入池）**：
  - **`PU-HARD2.bak[hard]`**（`fam=22`，`parent=PU-LEW-CR17`，经 `PU-HARD1` `unlock=purify@0.15, holoPen=0, payoffW=0.16, wastePen=0.10, clearW=0.25` 续训 6,000 局再接 2,400 局紧温度 2P 护甲收口 `--temp=0.32 --anchorKlW=0.12 --lr=3e-5`）：**四门洁净全过**——`Stage-1` **`purify=33@97.0%`**（翻绿 **`hard:purify 0→1/1 OK`**）、`bigT=532@76.8%`（`hard:bigT 4→5/7`）、`railgun=972@88.3%`（`hard:railgun 7→8/7`）、`sword=1991@61.6%`（`hard:sword 9→10/10`）、`firestorm 4→5/4`、`u=17/30`（自对局 `12`）、`arenaB` 中位 `24.99`（极差 `28.16pt`）；**`2P 80g PASS`（`96.41% / min 63.75%`，2 格落后、0 结构性零）**；**双种子人席 `8/8` 全个位数（`0.5%–9.0%`，`seatKill=0`）**；`promote --dry EXIT=0` 零阻断（`G4 8/8: long 13%/multi 5.7%`, `G5 1%/1%`, `G=6.06/6.93`, `珠闭环 93.9%`, `狙击场 80% 胜率`）。
- **`holo` 标尺升级“少而精”（`tools/gap-lib.mjs` + `champion-map/build-skill-page.mjs` + `skill-report.html`）**：
  - `RULER.holo` 由 `netEffectRate ≥ 0% 且 ≥20手` 改为 **`netEffectRate ≥ 30% 且 ≥10手`**（对齐 `proto`；107 份历史归档在 `net=30%` 处有明确悬崖）：`hard:holo` 升为 **`2/4`**（`SW-HP12-P1` `19@+173.7%` 归位，与 `CN-CS8-GS3` `63@+68.3%` 并列），`soft:holo` 诚实回归 **`0/4`**（摘掉 `MN-AR13-H60` `34@0.0%` 假过关票）；`build-skill-page.mjs` 提示改读 `R.minDose ?? DOSE` 消除硬编码。
  - 对照实证：`holoPen=0.25` 即使配合对称正奖，因初始命中率仅 `12%–15%` 仍将 `CN-CS8-GS3` 压塌至 `2@0%`、使 `ECO-S55Z` 恶化至 `32@−68.8%`；而 **`holoPen=0 + payoffW=0.16 + wastePen=0.10 + clearW=0.25`** 产出的 **`CN-PUR2`** 做到 **`holo=36@+93.1%`**（`script=20@+37.5% / real=16@+162.5%`）。
- **`obs7` 通用特征扩展负结论归档（已回滚至 `obs6`，`rulesFingerprint=7da4f9a6`）**：
  - 详见 [docs/research/FINDING-2026-12-27-obs7-universal-features.md](docs/research/FINDING-2026-12-27-obs7-universal-features.md)；3 组配对 seed（`20263101–3103`，75% `long` + `holoPen=0.30`）中 `obs7` 在 3/3 seed、全部 4 张 H2H 桌（`2P long 26.6%±5.1%`, `2P multi 25.2%±8.1%`, `5P long 29.5%±3.4%`, `5P multi 31.3%±2.6%`）、对母体胜率（`-4.2pt ~ -8.2pt`）和训练均净分（`0.3716→0.3456`）全面落后于 `obs6`；补丁与升级脚本保留在仓内本地归档 `docs/research/archive/2026-12-27-obs7-universal-features/`。
- **6 枚研究/失败代表包入图（仅进演化图，不进池，`fam=22`，`unified.tsv 1267` 行）**：`CN-PUR2.bak`（强备选，`holo=36@+93.1%`, 4/4 全绿）、`PU-HARD1.bak`（过渡态）、`CN-HP25.bak`（`holoPen` 塌陷对照）、`ECO-HP25.bak`（`holoPen` 恶化对照）、`W2R4-HL1.bak`（软带未翻正对照）、`CP-PU50.bak`（跨盆融合 2P 塌陷对照）。
- **12-28 续查与跨盆合体实验（4 枚入图，`unified.tsv 1271` 行）**：`CP-REV2.bak`（`CP-PU50` 零锚 PPO 爬回 `2P 89.3%, MxC=+0.527, arR=1.322`，但滑回窄爆发 `u=9/30` 丢 `purify/holo`）、`KD-CP1.bak`（常规双师 KD `2P 96.53% PASS` 超双师，但采集缺稀有态致 `pur/bt/rg/holo` 归零）、`KD-RARE1.bak`（`--rareOnly --rareFrac=0.60 --rolloutMode=game` 双师 KD 首次跨盆合体：`pur=99@100%, dg=406@126.1%, can=2457@61.2%, bt=35@59.4%, rg=6@83.3%`）、`KD-RARE1-P1.bak`（紧温度收口 `2P 96.44%/min 66.25%/0落后 PASS, H=74.4, S=1.49, skU=17/skE=15`，保留 `pur=108@100%/dg=400@126.7%/can=2481@62.3%`）；同时修复 `champion-map/viewer.mjs` `shortOf()` 误截非 `MSB` 包尾部 `S<数字>`（`CN-CS8-GS3` / `PR-D1H-S65` / `FS-CS7-S65` / `ARM-LES2-S60` 等恢复完整标签）。
- **终态指标与验证**：`fixtures.tsv` 保持 `fx-pool1227b`；`pool-skill-coverage` **`OK 50 / 缺口 21`（`hard OK 24 / short 12`；`soft OK 26 / short 9`）**；`arenaB` `shortR` 6 种子中位 **`hard 74.71 [19.56, 129.62]` vs `soft 19.95 [-33.98, 91.40]`**；`audit-register-coverage` 全绿、`check-canonical-seat 27/27`、`pool-add --audit bad=[]`、`bundle` 27 分片、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1227b`）16/16 正序分离且 `≥5.78σ`（`5.78σ–24.93σ`）**：`pool:2p 6.77±0.88 (7.7σ) / 6.11±0.85 (7.22σ)`、`pool:2p:long 10.76±0.43 (24.93σ) / 8.55±0.57 (15.1σ)`、`pool3:multi 5.79±0.55 (10.55σ) / 9.24±0.53 (17.44σ)`、`pool3:long 7.29±1.02 (7.13σ) / 14.34±0.75 (19.09σ)`、`pool:multi 6.69±0.43 (15.45σ) / 5.44±0.63 (8.66σ)`、`pool:long 8.64±0.43 (20.2σ) / 12±0.66 (18.31σ)`、`pool8:multi 2.39±0.41 (5.78σ) / 4.35±0.45 (9.57σ)`、`pool8:long 4.27±0.48 (8.99σ) / 6.14±0.29 (21.05σ)`。

## v2.4.31 — 12-27 晚间收口（`soft` 原地升级 `V3-DIV-LEW-P1→PU-LEW-CR17` ‖ **`soft:purify 0→1/1 OK`** ‖ **`OK 48→49 / 缺口 24→23`** ‖ **复合人席机器人入真源 + `holoSplit` + 网页训练场升级 2.0** ‖ `diff-ladder 16/16 ≥5.19σ` ‖ `epirus310`）

- **12-27 晚 `soft` 原地升级：`V3-DIV-LEW-P1 → PU-LEW-CR17[soft]`（`26→26`，`hard 13 / soft 13`，`poolSig=ce3a6cb43dd9`，`invited=0`，`fx-pool1227b` 增量入池，`unified.tsv 1260` 行）**：
  - **`PU-LEW-CR17.bak[soft]`**（`fam=28`，`parent=V3-DIV-LEW-P1`，训练起点 `PU-LEW-S1 = 0.60×PU-LEW-CR5 + 0.40×PU-LEW-CR1` 接紧温度平衡复合池 PPO 收口，`--temp=0.32 --lr=2.5e-5 --games=2000 --anchorKlW=0.12 --clearW=0.15 --unlock=purify@0.08 --payoffW=0.12 --isFix=1 --privCritic=1 --gamma=0.985 --arenaShapes=2:multi@8,5:multi@6,5:long@2`）：**四门洁净全过（零 `--invite`、零 `--seat=`、零 `--allow-coverage-drop`）**——`Stage-1` **`purify=54@98.1%`**（翻绿 **`soft:purify 0→1/1 OK`**）、`railgun=685@91.1%`、`bigT=778@77.8%`、`sword=1871@54%`、`u=17/30`（自对局 `14`）、`floor 8.40`（极差 `35.94pt`）；**2P 80g `PASS`（`91.66%`，2 格落后、0 结构性零）**；**双种子人席 `14/14` 全绿**（`multi 攒钱+反弹 17.5%/18.5%`、`multi 重火力+反弹 19.5%/23.0%`、`long 16.5%/11.0% & 12.0%/10.5%`，`seatKill=0`）；`promote --dry EXIT=0` 零阻断（`G4 8/8`: `long mean 3.1%/最坏 9.3%`, `multi mean 4.6%/最坏 13.3%`, `G5 2%/3%`, `G=5.48/6.88`, `G_role=5.64`, `场A 23.3%`, `座位 7pt`, `墙 4.8/局`, `场B 3.74/局`, `珠闭环 85.6%`, `狙击场 100% 胜率`）。退役 `V3-DIV-LEW-P1.json` 已按 `AGENTS §24` 隔离仓外。
- **P0 基础设施 + P1 网页训练场与服务升级**：
  - 复合人席机器人单一真源注册（`AGENTS §4`）：`js/train/bots.js` 新增并导出 `pickDeepSaverReflect` / `pickHeavyFireReflect`，`tools/audit-lib.mjs` 复用之，`training/server/opp-pool.mjs` 于 `OPP_SPECS` 尾部追加（len=41，前 9 项 `OPP_DEFAULT` 不变）。
  - `tools/pool-skill-report.mjs` 新增 `holoSplit: { script, real }` 拆分统计（不改既有 `perCast.holo`）；`tools/gate-surface.mjs` 将 `champion-map/trends.html` 纳入 `ship` 面（`violations: 0`）。
  - `index.html` `#tr-up` 8 个旧 `bagFix=undefined` 起点替换为现役 `v3/bagFix=1/seqOutV2=1` 代表包（默认 `CN-CS8-GS3`），修正 line 42 注释；`js/ui/ui.js` 与 `training/server/train-server.mjs` 默认起点切至 `CN-CS8-GS3.bak`，`mode === 'ppo'` 接通现代 PPO 默认参（`privCritic=1 / criticHid=128 / gamma=0.985 / isFix=1 / anchorKlW=0.05`）。
- **终态指标与验证**：`fixtures.tsv` 保持 **`fx-pool1227b`**；`pool-skill-coverage` **`OK 49 / 缺口 23`（`hard OK 23 / short 15`；`soft OK 26 / short 8` — 软带仅余 4 键：`railgun 5/7 | holo 1/4 | mine 3/4 | miniT 2/4`）**；`arenaB` `shortR` 6 种子中位 **`hard 74.96 [19.56, 129.62]` vs `soft 19.95 [-33.98, 91.40]`**；`audit-register-coverage` 全绿、`check-canonical-seat 26/26` 通过、`pool-add --audit bad=[]`、`bundle` 26 分片、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1227b`）16/16 正序分离且 `≥5.19σ`（`5.19σ–23.24σ`）**：`pool:2p 5.18±1 (5.19σ) / 6.15±0.98 (6.25σ)`、`pool:2p:long 10.45±0.64 (16.44σ) / 8.61±0.68 (12.71σ)`、`pool3:multi 5.79±0.84 (6.86σ) / 9.57±0.67 (14.36σ)`、`pool3:long 8.36±0.67 (12.56σ) / 15.21±0.65 (23.24σ)`、`pool:multi 6.9±0.35 (19.74σ) / 5.88±0.63 (9.35σ)`、`pool:long 9.1±0.6 (15.13σ) / 11.69±0.71 (16.5σ)`、`pool8:multi 3.68±0.35 (10.35σ) / 4.44±0.32 (13.7σ)`、`pool8:long 3.79±0.34 (11.06σ) / 6.91±0.49 (14.02σ)`。

## v2.4.30 — 12-27 历史首枚 `30/30` 全卡包入池（`hard` 原地升级 `FS-CS8-S55→CN-CS8-GS3` ‖ **`u=30/30`（自对局 21）** ‖ **`fx-pool1227b`** ‖ `hard:laserEye 1→2/4` ‖ `hard` `shortR` 中位 `66.11→68.21` ‖ `diff-ladder 16/16 ≥4.63σ` ‖ `epirus309`）

- **12-27 03:13 `hard` 原地升级：`FS-CS8-S55 → CN-CS8-GS3[hard]`（`26→26`，`hard 13 / soft 13`，`poolSig=6cc31e9a3f5c`，`invited=0`，`fx-pool1227b` 全池重扫，`unified.tsv 1259` 行）**：
  - **`CN-CS8-GS3.bak[hard]`**（`fam=28`，`parent=FS-CS8-S55`，`0.50×CN-CS8-G1 + 0.50×FS-CS8-S55` 同盆融合）：**历史首枚 `u=30/30` 全卡包（自对局 `21/30`，Stage 2 强度 `29` 技）**、`wr=69.0%`、`floor 78.34`（极差 `23.52→14.02pt`）；新锚 `fx-pool1227b` 下 `holo 63@+68.3% PASS`（`netEffectRate`，较母本 `4.5%` 暴涨 `+63.8pt`）、`proto 30@46.7% PASS`、`taunt 98@96.9% PASS`、`dualGun 31@71.0% PASS`、`firestorm cov=1`（零空爆）；`promote --dry` 全绿（`A=78.1% / 5P=88.3% / 8P 61.4%/59.3% / G 3.81/4.62 / 反退化 ok / 天火闭环 83% 零空爆 / G4 2.5%/2.8% / G5 13%/5% / 墙 15.05 / 场A 24.4%`）；**`2P 入池闸 PASS`（`95.03%`, `0` 落后, `14/20` 满分, `protowall 54.4%→100.0%`）**；人席 **`13/28` 格 `0.0%`（`long 攒钱+反弹 22.5%/19.5%`, `seatKill=0`）**。
  - **换锚差异透明留账（`AGENTS §7/§8`）**：`fixtures.tsv` 随锚包升级换代 **`fx-pool1227a → fx-pool1227b`**（`TN-PRO2-P2,CN-CS8-GS3,V3-CMBS,V3-D1221-CMN2,V3-AR13F`）。全池 `26/26` 重扫后 `OK 48 / 缺口 24`（`hard OK 23 / short 15` 持平，`P4C-S65-P1` `laserEye 37→38@64.5%` 升 **`hard:laserEye 1→2/4`**；`soft OK 26→25` 仅因新夹具下两枚**未被替换旧包**出现剂量波动：`SW-HP12-P1` `holo 20→19@173.7%`、`V3-DIV-LEW-P1` `purify 20→15@100.0%`——**非 `CN-CS8-GS3` 自身退步**，已单列 `v2.4.31` 跟进目标）。
  - **终态指标与验证**：`arenaB` `shortR` 6 种子中位 **`hard 68.21 [12.72, 116.05]` vs `soft 21.96 [-23.65, 49.14]`**（差距 **`46.25pt`**）；`audit-register-coverage` 全绿、`check-canonical-seat 26/26` 通过、`pool-add --audit bad=[]`、`bundle` 26 分片、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1227b`）16/16 正序分离且 `≥4.63σ`（`4.63σ–20.79σ`）**：`pool:2p 4.99±1.08 (4.63σ) / 6.74±1 (6.75σ)`、`pool:2p:long 10.07±0.62 (16.38σ) / 9.42±0.52 (17.96σ)`、`pool3:multi 6.44±0.81 (7.94σ) / 10.04±0.54 (18.45σ)`、`pool3:long 9.2±0.63 (14.53σ) / 14.66±0.81 (18.11σ)`、`pool:multi 6.74±0.5 (13.53σ) / 7.74±0.41 (18.93σ)`、`pool:long 9.07±0.51 (17.8σ) / 13.93±0.67 (20.79σ)`、`pool8:multi 3.86±0.35 (10.93σ) / 3.76±0.43 (8.84σ)`、`pool8:long 3.88±0.3 (12.85σ) / 8.05±0.51 (15.64σ)`。退役 `FS-CS8-S55.json` 已按 `AGENTS §24` 隔离仓外。

## v2.4.29 — 12-27 通宵班里程碑（`soft` 原地升级 `ARM-HL-S435→MR-HL-R1` ‖ **`soft:mirror 1/1 OK`** + **`soft:dualGun 1/1 OK`** ‖ **`OK 47→49 / 缺口 25→23`** ‖ `soft` 仅剩 4 键 ‖ `diff-ladder 16/16 ≥5.49σ` ‖ `epirus308`）

- **12-27 02:09 `soft` 原地升级：`ARM-HL-S435 → MR-HL-R1[soft]`（`26→26`，`hard 13 / soft 13`，`poolSig=ace3229d8587`，`invited=0`，`fx-pool1227a` 增量入池，`unified.tsv 1258` 行）**：
  - **`MR-HL-R1.bak[soft]`**（`fam=28`，`parent=ARM-HL-S435`，经 `MR-HL-S50` 接 `--isFix=1 --unlock=mirror@0.25 --shapeKey=mirror:0.25,dualGun:0.25 --clearW=0.28` 续训）：`mirror 2@100%→385@68.8% PASS`（翻绿 **`soft:mirror 0→1/1 OK`**）、`dualGun 13@112.8%→91@84.2% PASS`（翻绿 **`soft:dualGun 0→1/1 OK`**），同时无损保齐 `laserEye 973@52.8%`、`railgun 132@73.5%`、`bigT 524@51.9%`、`transfer 94@85.1%`、`firestorm cov=2`（零空爆）；`u=22/18`、`wr=64.8%`、`floor 91.40`（极差 `23.25pt`）；`promote --dry` 全绿（`G 6.20/4.67 / 反退化 ok / G4 long mean 7.0% / G5 11%/19% / 珠经济 100% / 8P 71.4%/68.6%`）；`2P 93.59%/min 58.75% PASS`（2 落后）；canonical `seatKillIndexBand=0`。
  - **终态指标与验证**：`fixtures.tsv` 保持 **`fx-pool1227a`**；`pool-skill-coverage` **`OK 49 / 缺口 23`（`hard OK 23 / short 15`；`soft OK 26 / short 8` — 软带仅余 `railgun 5/7 | holo 1/4 | miniT 2/4 | mine 3/4`）**；`arenaB` `shortR` 6 种子中位 `hard 66.11 [12.72, 116.05]` vs `soft 21.96 [-23.65, 49.14]`；`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1227a`）16/16 正序分离且 `≥5.49σ`（`5.49σ–25.43σ`）**：`pool:2p 4.94±0.9 (5.49σ) / 6.72±1.01 (6.67σ)`、`pool:2p:long 10.04±0.58 (17.41σ) / 9.51±0.54 (17.53σ)`、`pool3:multi 7.06±0.71 (9.88σ) / 9.71±0.38 (25.43σ)`、`pool3:long 8.78±0.93 (9.45σ) / 14.3±0.96 (14.97σ)`、`pool:multi 5.42±0.46 (11.85σ) / 8.51±0.37 (23.22σ)`、`pool:long 9.19±0.45 (20.28σ) / 13.5±0.64 (21.17σ)`、`pool8:multi 3.26±0.18 (17.81σ) / 3.84±0.35 (11σ)`、`pool8:long 3.41±0.35 (9.63σ) / 8.01±0.58 (13.86σ)`。退役 `ARM-HL-S435.json` 已按 `AGENTS §24` 隔离仓外。

## v2.4.28 — 12-27 通宵班二连升（`hard` 原地升级 `D1H1F-S30H→PR-D1H-S65` / `UP-CM6-P1→MT-CM6-S65` ‖ **`hard:proto 4/4 OK`** + **`hard:miniT 2→3/4`** ‖ **`OK 46→47 / 缺口 27→25`** ‖ **`MT-CM6-S65` 2P `98.56%/0` 落后** ‖ **`diff-ladder 16/16 ≥6.79σ`** ‖ `epirus307`）

- **12-27 01:36 `hard` 两枚原地升级（`26→26`，`hard 13 / soft 13`，`poolSig=c49fcfa5c6e4`，`invited=0`，`fx-pool1227a` 增量入池，`unified.tsv 1257` 行）**：
  - **`PR-D1H-S65.bak[hard]`**（`fam=28`，`parent=D1H1F-S30H`，`0.65×D1H1F-S30H + 0.35×PR-D1H-P1` 同盆地融合）：`proto 60@23.3%→21@31.0% PASS`（翻绿 **`hard:proto 3→4/4 OK`**）、`tank 975@84.4%`、`sword 1276@69.9%`、**`floor 108.73`（极差 `26.07pt`）**；`promote --dry` 全绿（`A=72.8% / 5P=83.5% / G 4.70/6.09 / 墙 17.95 / 场A 45.6% / 座位 8.0pt / G4 1.0%/25.3% / G5 0%/0%`）；`2P 95.97%/min 56.25% PASS`（0 落后）；人席 **`23/28` 格 `0.0%`（最差 `2.0%`，`seatKill=0`）**。
  - **`MT-CM6-S65.bak[hard]`**（`fam=28`，`parent=UP-CM6-P1`，`--isFix=1 --unlock=miniT@0.25 --shapeKey=miniT:0.25` 两段续训后 `0.65×P1 + 0.35×P2` 融合）：`miniT 14@0.214→22@0.318 PASS`（**`hard:miniT 2→3/4`**）、`mine 51@39.2%`、`cannon 1211@64.6%`、`ring 139@35.2%/长 1.96`、`railgun 30@100%`、`tank 85@89.4%`、`sword 1796@77.2%`、`floor 19.56`（较 `UP-CM6-P1` `+3.12pt`）；`promote --dry` 全绿（`G 5.99/6.84 / 反退化 ok / 墙 17.95 / 场A 25.0% / G4 0.3%/0.5% / G5 0%/0%`）；**`2P 98.56%/min 80.00% PASS`（0 落后，`16/20` 满分）**；人席 **`19/28` 格 `0.0%`（最差 `8.0%`，`seatKill=0`）**。
  - **终态指标与验证**：`fixtures.tsv` 保持 **`fx-pool1227a`**（`TN-PRO2-P2,FS-CS8-S55,V3-CMBS,V3-D1221-CMN2,V3-AR13F`）；`pool-skill-coverage` **`OK 47 / 缺口 25`（`hard OK 23 / short 15`；`soft OK 24 / short 10`）**；`arenaB` `shortR` 6 种子中位 `hard 66.11 [12.72, 116.05]` vs `soft 21.67 [-23.65, 39.15]`；`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1227a`）16/16 正序分离且 `≥6.79σ`（`6.79σ–26.39σ`）**：`pool:2p 4.86±0.72 (6.79σ) / 6.21±0.68 (9.12σ)`、`pool:2p:long 9.52±0.6 (15.92σ) / 9.36±0.66 (14.15σ)`、`pool3:multi 8.97±0.65 (13.87σ) / 8.61±0.71 (12.05σ)`、`pool3:long 10.16±0.96 (10.6σ) / 14.15±0.8 (17.72σ)`、`pool:multi 6.31±0.32 (19.77σ) / 8.6±0.43 (19.96σ)`、`pool:long 10.64±0.4 (26.39σ) / 12.59±0.93 (13.51σ)`、`pool8:multi 3.84±0.29 (13.36σ) / 4.93±0.34 (14.57σ)`、`pool8:long 4.65±0.37 (12.71σ) / 8.48±0.51 (16.53σ)`。退役 `D1H1F-S30H.json` / `UP-CM6-P1.json` 已按 `AGENTS §24` 隔离仓外。

## v2.4.27 — 12-27 通宵班三连升（`hard` 原地升级 `ARM-PRO2-V2→TN-PRO2-P2` / `CS8-HUMANX4B→FS-CS8-S55` / `MN-CM6-P11→UP-CM6-P1` ‖ **`fx-pool1227a`** ‖ **`OK 44→46 / 缺口 29→27`** ‖ **`hard:taunt`/`hard:firestorm`/`soft:purify` 转 OK** ‖ **分带差 `57.6→58.1pt`** ‖ **`diff-ladder 16/16 ≥8.14σ`** ‖ `epirus306`）

- **12-27 00:18 `hard` 三枚原地升级（`26→26`，`hard 13 / soft 13`，`poolSig=15f2e1a3c4f0`，`invited=0`，`fx-pool1227a` 全池重扫，`unified.tsv 1255` 行）**：
  - **`TN-PRO2-P2.bak[hard]`**（`fam=28`，`parent=ARM-PRO2-V2`，`--isFix=1 --unlock=taunt@0.35 --shapeKey=taunt:0.45`）：`taunt 7@85.7%→35@100.0% PASS`（翻绿 **`hard:taunt 3→4/4 OK`**）、`sword 48.8%→51.1% PASS`、`u=25/30`、**`floor 59.24→74.96`（+15.72pt）**；`promote --dry` 全绿（`A考卷 54.8% / 5P 69.5% / G 5.58/7.31 / 墙 17.55 / 场A 49.1% / G4 17.3%/48.3% / G5 0%/0%`）；`2P 94.50% PASS`（1 落后，15/20 满分）；人席 `0/28 ≥20%`。
  - **`FS-CS8-S55.bak[hard]`**（`fam=28`，`parent=CS8-HUMANX4B`，`0.55×CS8-HUMANX4B + 0.45×FS-CS8-U1`、`--isFix=1 --unlock=firestorm@0.40`）：`firestorm cov 0→17`（翻绿 **`hard:firestorm 3→4/4 OK`**，天火闭环贴 73/落地 60=82%、**爆 48/48 零空爆**、席局闭环 68%）、`taunt PASS`、`u=27/30`（自对局 21）、**`floor 79.01`（极差 `23.52pt`）**；`promote --dry` 全绿（`A考卷 77.3% / 5P 87.2% / 8P 62.9%/68.6% / 座位 5.4pt / G4 10.0%/7.7% / G5 14%/11%`）；`2P 95.34% PASS`（1 落后，14/20 满分）；人席 **`long 攒钱+反弹 22.5%/22.5%`（`seatKill=0`）**。
  - **`UP-CM6-P1.bak[hard]`**（`fam=28`，`parent=MN-CM6-P11`，`beadburst/mix` 加权 + `minePen=0.40 + payoffW=0.10`）：**`2P 95.78%/min 48.75% (1 落后) → 98.41%/min 76.25% (0 落后, 16/20 满分, beadburst 48.8%→100.0%)`**、`mine 29.2%→37.1%`（+7.9pt）、`ring` 断链率 `41.2%→29.5%`（-11.7pt）、`tank 80.0%→84.4%`、`cannon 63.9%/railgun 100%/sword 76.4%`；`promote --dry` 全绿（`G 7.14/7.58 / 墙 17.95 / 场A 24.4% / 场B 3.68 / 座位 11.8pt / G4 9.7%/22.3% / G5 0%/0% / 天火闭环 75% 零空爆`）；人席 `15/28` 格 `0.0%`；`floor 16.44`（极差 `23.28→16.10pt`）。
  - **工具卫生顺手修复**：[`tools/pool-swap-whatif.mjs`](tools/pool-swap-whatif.mjs) 的 `T4` 门槛对齐 [`tools/pool-skill-coverage.mjs`](tools/pool-skill-coverage.mjs)（`§155` 口径 `T4=1`）；[`tools/pool-batch-swap.mjs`](tools/pool-batch-swap.mjs) 增加 `fixtureKey` 漂移自动检测（改 `fixtures.tsv` 滚代即自动 `--all-pool` 全池重扫）。
  - **终态指标与验证**：`fixtures.tsv` 换代为 **`fx-pool1227a`**（`TN-PRO2-P2,FS-CS8-S55,V3-CMBS,V3-D1221-CMN2,V3-AR13F`）；`hard`/`soft` `floor` 中位 **`74.96 [16.44, 129.62]` vs `16.89 [-33.98, 56.52]`（差距 `58.07pt`）**；`pool-skill-coverage` **`OK 46 / 缺口 27`（`hard OK 22 / short 17`；`soft OK 24 / short 10`）**；`audit-register-coverage` 全绿、`check-canonical-seat` 通过、`pool-add --audit bad=[]`、`bundle` 26 分片、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1227a`）16/16 正序分离且 `≥8.14σ`（`8.14σ–32.22σ`，下限连续四升 `4.90σ→5.21σ→5.72σ→6.29σ→8.14σ`）**：`pool:2p 5.82±0.6 (9.78σ) / 6.53±0.64 (10.27σ)`、`pool:2p:long 9.03±0.88 (10.28σ) / 9.75±0.63 (15.5σ)`、`pool3:multi 8.08±0.61 (13.24σ) / 10.05±0.91 (11.06σ)`、`pool3:long 10.21±0.51 (20.02σ) / 14.49±0.55 (26.3σ)`、`pool:multi 7.4±0.53 (13.98σ) / 8.56±0.58 (14.77σ)`、`pool:long 9.79±1.15 (8.52σ) / 12.99±1.21 (10.75σ)`、`pool8:multi 4.15±0.4 (10.32σ) / 4.89±0.6 (8.14σ)`、`pool8:long 4.89±0.24 (20.61σ) / 8.81±0.27 (32.22σ)`。退役 `ARM-PRO2-V2.json` / `CS8-HUMANX4B.json` / `MN-CM6-P11.json` 已按 `AGENTS §24` 隔离仓外。

## v2.4.26 — 12-26 独立盆地地雷 + 高性价比天火 + 13/13 平衡换代（退 `V3-DUAL2`/`CS7-HUMANX4`，进 `MN-A6-U1S55[hard]`/`FS-CS7-S65[soft]`，`V3-D1221-CMN2` 下放 `soft` ‖ **`arB=129.62` 全仓第一** ‖ **分带中位差 `39.3→57.6pt`** ‖ **`diff-ladder 16/16 ≥6.29σ`** ‖ `AGENTS §34` 人席均值漂移口径固化 ‖ `epirus305`）

- **12-26 21:30 平衡换代（`26→26`，`hard 13 / soft 13`，`poolSig=97cb5ea0ad1f`，`invited=0`，`fx-pool1226a` 零换锚，`unified.tsv 1252` 行）**：
  - **`MN-A6-U1S55.bak[hard]`**（`fam=28`，`parent=A6W64-MINE-PPO`，`0.45×MN-A6-P5 + 0.55×MN-A6-U1`，`--isFix=1 --unlock=mine@0.25` 同盆 `soup`；独立盆地 `L2=13.2`，较 `PFSP-C1-CANMINE` 克隆群远 `5.5×`）：`mine*=86@27.9% PASS`、`wr=69.1%`、`sword*=733@76.8%`、`ring=73@64.6%`；`80g 2P PASS 98.81%/80.0%`（0 落后，18/20 满分）；`promote --dry` 全绿（`场A 61.2%、承受 0.00/局、胜率 100%、座位 5.6pt、G 3.46/4.18、墙 17/局、G4/G5 8/8 0.0%`）；canonical 人席 **24/28 格 `0.0%`**（最差 `2.0%`）；**`arena-noise-floor` 中位 `129.62`（极差 `21.90pt`，全仓第一）**。
  - **`FS-CS7-S65.bak[soft]`**（`fam=28`，`parent=CS7-HUMANX4`，`0.65×FS-CS7-U3 + 0.35×FS-CS7-U4`；依托 [`training/proto2/ppo-worker.mjs`](training/proto2/ppo-worker.mjs) 新增的 `--unlock=firestorm` 零新旋钮扩展——仅在 `liveStickers>=2 || armorSticker` 时解锁高性价比天火）：从 0 天火学会 **`fs=14, hits=14/14` 零空爆、`paid=42`（均引爆 `3.0` 符）**、`wr 65.1%→68.6%`；`80g 2P PASS 96.19%/66.25%`；`promote --dry` 全绿（`G 5.56/4.94、场A 29.0%、座位 11.5pt`）；人席 `0/28 ≥10%`；`arena-noise-floor` 中位 `11.55`（极差 `23.14pt`）。
  - **配平下放 & 退役**：`V3-D1221-CMN2`（`floor 37.67`）`hard → soft`（唯一 `ΔOK=+0` 下放项），退役 `CS7-HUMANX4`（`-0.1812`）与 `V3-DUAL2`（无独有技），保留 `V3-V2-COMBO5K-P2`（`eff=8`）与 `V3-AR13F`（夹具锚）。退役 `CS7-HUMANX4.json` / `V3-DUAL2.json` 已按 `AGENTS §24` 隔离仓外。
  - **人席带内均值漂移规则固化（`AGENTS §34` · 2026-12-26 用户裁定）**：带内同伴均值只在**新包入池时**判 `seatKill=0`；旧包不得因池持续优化导致同伴均值下移而在 [`tools/pool-batch-swap.mjs`](tools/pool-batch-swap.mjs) / [`tools/check-canonical-seat.mjs`](tools/check-canonical-seat.mjs) / [`tools/pool-add.mjs`](tools/pool-add.mjs) `--refresh` 被阻断、被迫保留弱包或改分带。本次 `ARM-Z0P38-V8` 如实印 `ℹ 旧包带内参考漂移（入池=0, 现均值重算=1）` 且不改写入池记录。
  - **终态指标与验证**：`hard`/`soft` `floor` 中位 **`74.46 [20.75, 129.62]` vs `16.89 [-33.98, 56.52]`**（**分带差 `39.3→57.57pt`**）；`pool-skill-coverage` **`OK 44 / 缺口 29`（`ΔOK 0, Δshort 0`；`hard OK 21 / short 18`、`soft OK 23 / short 11`；`soft:mine 2→3/4`、`hard:mine 2/4`）**；`audit-register-coverage` 全绿、`check-canonical-seat` 通过、`pool-add --audit bad=[]`、`knobs --check` `38/36/暗键 0`、`bundle` 26 分片（`8048 KB`）、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1226a`）16/16 正序分离且 `≥6.29σ`（`6.29σ–31.75σ`，下限连续三升 `4.90σ→5.21σ→5.72σ→6.29σ`）**：`pool:2p 6.05±0.62 (9.83σ) / 6.94±0.61 (11.34σ)`、`pool:2p:long 8.39±0.41 (20.51σ) / 10.2±0.59 (17.31σ)`、`pool3:multi 7.78±0.56 (13.82σ) / 8.82±0.68 (13σ)`、`pool3:long 9.3±0.45 (20.87σ) / 14.26±0.45 (31.75σ)`、`pool:multi 8.46±0.5 (16.94σ) / 8.16±0.32 (25.91σ)`、`pool:long 11.34±0.7 (16.17σ) / 11.4±1.04 (10.93σ)`、`pool8:multi 4.16±0.51 (8.1σ) / 3.86±0.61 (6.29σ)`、`pool8:long 4.35±0.36 (12.08σ) / 7.72±0.44 (17.64σ)`。

## v2.4.25 — 12-26 P0 强带双升级收口（`hard` 原地升级 `V3-D1221-HP12 → SW-HP12-P1` ‖ **`hard:sword 8→9/9 OK`** + 接棒 **`hard:holo`** ‖ **`OK 43→44 / 缺口 30→29`** ‖ `2P 99.00%/82.50%` ‖ `floor 84.74` ‖ `diff-ladder 16/16 ≥5.72σ` ‖ `epirus304`）

- **12-26 20:31 `hard` 原地升级：`V3-D1221-HP12 → SW-HP12-P1[hard]`（`26→26`，`hard 13 / soft 13`，`poolSig=2b328cfbec1d`，`invited=0`，`26/26 seatKill=0`，`fx-pool1226a` 零换锚，`unified.tsv 1250` 行）**：
  - **`SW-HP12-P1.bak`**（`fam=28`，`parent=V3-D1221-HP12`，零 `shapeKey` 纯 `payoffW=0.14` + `clearW=0.18` + `wastePen=0.10` + `anchorKlW=0.055` + 均衡反弹混合池，`lr=6e-5 cosine`，`4200` 局）：`fx-pool1226a` **`sword 1430@45.9% → 1251@52.2% PASS`（+6.3pt，翻绿 `hard:sword 8→9/9 OK`）**、`u=20→22/30`、`wr=66.3%`（母本 `66.9%`）、`bigT 110@53.1%`、`railgun 70→199@73.4%`、`tank 127@80.3%→152@84.9%`、**`holo 21@133.3%→23@143.5%`（无损接棒强带唯一 `holo` 效票）**、`drain 81@55.6%`、`ring 607@21.2%`、`taunt 5@80.0%`；`80g 2P PASS 99.00%/82.50%`（0 落后，17/20 满分）；`promote --dry` 全绿（`G(multi)=4.17` / `G(long)=5.49` / 兑现 `2.99/2.65`、`墙 17.45/局`、`场A 23.1%`、`场B 1.2/局`、`座位 9.7pt/ok`、`G4 long 18% / multi 23.7%`、`G5 long 0% / multi 0%`、反退化 `ok`、珠经济 `100%`）；canonical 人席 **`0/28` 格 ≥20%**（`multi` 5/7 格 `0.0%`，最差 `long 重火力+反弹 17.5%`，`seatKill=0`）；**`arena-noise-floor` 中位 `84.74`（极差 `21.88pt`）**。
  - **终态指标与验证**：`whatif ΔOK = +1`，**`OK 44 / 缺口 29`（`hard OK 21 / short 17；soft OK 23 / short 12`，本班两连升累计 `缺口 31→29`）**；`pool-add --audit bad=[]`、`check-canonical-seat 26/26` 全过、`bundle` 26 分片（`8478 KB`）、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1226a`）16/16 正序分离且 `≥5.72σ`（`5.72σ–26.96σ`，下限自 `4.90σ→5.21σ→5.72σ` 两连升）**：`pool:2p 7.55±0.65 (11.7σ) / 7.51±0.83 (9.06σ)`、`pool:2p:long 7.96±0.56 (14.13σ) / 8.65±0.7 (12.34σ)`、`pool3:multi 7.73±0.79 (9.82σ) / 8.63±0.6 (14.48σ)`、`pool3:long 8.55±0.52 (16.37σ) / 14.59±0.83 (17.51σ)`、`pool:multi 9.24±0.41 (22.29σ) / 7.25±0.62 (11.72σ)`、`pool:long 11.26±0.53 (21.15σ) / 11.45±0.42 (26.96σ)`、`pool8:multi 3.41±0.6 (5.72σ) / 3.89±0.66 (5.9σ)`、`pool8:long 4.06±0.58 (7σ) / 7.71±0.74 (10.41σ)`。退役 `V3-D1221-HP12.json` 已按 `AGENTS §24` 隔离仓外。
  - **P0/P1 实验留档**：独立盆地 `mine`（`A6W64-MINE-PPO`，`L2=13.18`，无 `shapeKey=mine`）8 轮将触发率由 `6.5%→22.4%`（3.4×）、`wr 58.8%→69.8%`、`2P 98.63%`（0 落后），证明配方跨盆地泛化；`PR-LEW-SD2` 测清 `G(multi)`–`场A` 帕累托边界，详阅 [`HANDOFF-2026-12-26-evening.md`](docs/research/HANDOFF-2026-12-26-evening.md)。

## v2.4.24 — 12-26 P0 翻绿里程碑（`hard` 同盆融合升级 `AR15F-V9 → BT-AR15-S30` ‖ **`hard:bigT 3→4/7`** ‖ `缺口 31→30` ‖ `diff-ladder 16/16 ≥5.21σ` ‖ `epirus303`）

- **12-26 20:10 `hard` 原地升级：`AR15F-V9 → BT-AR15-S30[hard]`（`26→26`，`hard 13 / soft 13`，`poolSig=0a6b99d5a020`，`invited=0`，`26/26 seatKill=0`，`fx-pool1226a` 零换锚，`unified.tsv 1249` 行）**：
  - **`BT-AR15-S30.bak`**（`fam=28`，`0.70×AR15F-V9 + 0.30×BT-AR15-P1` 同盆 `soup`；`BT-AR15-P1` 单臂 `shapeKey=bigT:0.06` 虽推高 `bigT=138` 但命中率跌至 `34.2%`，与父代 70/30 融合后精准落回甜点）：`fx-pool1226a` **`bigT 17@61.2% → 56@52.9%` 过线**（**`hard:bigT 3→4/7` 效票**，收窄 `bigT(hard:soft)` 偏斜）、`wr 57.4%→58.3%`、`u=21/30` 零回退（`railgun 29@93.1%` / `sword 1647@71.2%` / `tank 564@78.2%` / `proto 53@42.5%` / `drain 5@80.0%`）；`80g 2P PASS 97.88%/72.50%`（0 落后，16/20 满分）；`promote --dry rc=0`（`G(multi)=4.14` / `G(long)=3.80` / 兑现 `2.83/2.39`、`墙 17.8/局`、`场A 47.0%`、`场B 1.58/局`、`座位 17pt/ok`、`G4 long 4% / multi 0%`、`G5 long 3% / multi 0%`、反退化 `ok`）；canonical 人席 `0/28` 格 ≥30%（最差 `26.0%`，`seatKill=0`）；`arena-noise-floor` 中位 `56.39`（极差 `23.63pt`）。
  - **终态指标与验证**：`whatif ΔOK = +0`，**`OK 43 / 缺口 30`（`Δshort=-1`）**；`pool-add --audit bad=[]`、`check-canonical-seat 26/26` 全过、`bundle` 26 分片（`8478 KB`）、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1226a`）16/16 正序分离且 `≥5.21σ`（`5.21σ–30.63σ`）**：`pool:2p 8.28±0.57 (14.62σ) / 7.49±0.75 (9.95σ)`、`pool:2p:long 8.4±0.55 (15.41σ) / 8.52±0.65 (13.2σ)`、`pool3:multi 8.06±0.67 (12.08σ) / 9.51±0.59 (16.18σ)`、`pool3:long 9.36±0.56 (16.71σ) / 14.68±0.83 (17.71σ)`、`pool:multi 9.67±0.75 (12.92σ) / 6.97±1.02 (6.84σ)`、`pool:long 10.88±0.44 (24.57σ) / 11.56±0.38 (30.63σ)`、`pool8:multi 2.99±0.57 (5.21σ) / 4.08±0.63 (6.43σ)`、`pool8:long 4.1±0.32 (12.67σ) / 7.89±0.5 (15.91σ)`。顺手修补 `registry.tsv` / `lineage.tsv` 第 1249 行 `T8V3-SP50` 少列。退役 `AR15F-V9.json` 已按 `AGENTS §24` 隔离仓外。

## v2.4.23 — 12-26 强带地雷专训里程碑（`hard` 原地升级 `ARM-CMB9101-V4 → MN-CM6-P11` ‖ **`hard:mine 1→2/4` 效票** ‖ 揭露 `shapeKey` 盲铺与被动池缺失 ‖ `bagFix=1` 跨代对齐 ‖ `缺口 32→31` ‖ `diff-ladder 16/16 ≥4.90σ` ‖ `epirus302`）

- **12-26 19:12 补齐 A 类 14 枚 `soup` / 断源中间包 + `measure-point.mjs` 并发优化（仅改图数据与测量脚本，不动池；`unified.tsv 1234→1248` 行）**：
  - `measure-point.mjs` 性能优化：拆开 `arena-b`（`page`/`exam`）与 `mixedfix`（`multi`/`long`）各自 `Promise.all` 并行，并落盘 `staging/<id>-arena-row*.tsv` / `-mx-row-*.tsv` 供 `--no-add` 并发测量 → `--from-staging` 串行刷盘（本次 `3 × 6` 并发测 14 枚耗时 `1298s`、入册仅 `14.5s`，约 `83s/枚`，提速 ~1.4–1.6×）。
  - 补入 A 类 14 枚（`ARM-HL-V2.bak`、`EXP-ECO-HIGH.bak`、`EXP-ECO-ZTP.bak`、`MN-AR13-P1/P3/P4.bak`、`CN-MARM-P1/SD1/SP1/SP2.bak`、`T8V3-R2C/R2-S40/R2-S40P/SP50.bak`），接齐 5 支双父红 `soup` 边（`ARM-HL-S435`、`ECO-S55Z`、`MN-AR13-H60`、`CN-MARM-S15`、`T8V3-SP50D←T8V3-SP50`）与 `T8V3-R2-S40`/`T8V3-SP50`；`CN-MARM-SD1` 统一写入 `teacher=CN-MARM-P1`；还原 `T8V3-R2B` 等真实 `META.ts`（`T8V3-R2-S40` / `T8V3-SP50` 修正为实际生成时间）。`D233` 融合薄图仅剩 1 枚历史老包 `SOUP-s9-82XD4a`，`12-25/26` 的 `seedpack` 虚线清零。

- **12-26 13:30 血统全链路收口 + CI `D233` 修复 + 虚线实证升级（仅改图数据，不动池；`unified.tsv 1224→1234` 行）**：
  - 补齐剩余全部 10 枚中间包（15/15 完整收口）：`V7B5-PPO-P1/P2/P4`、`V7B5-P5/P6`、`V7B5-M1/M2`、`V7LDM-SD-S1`、`V7LDM-PPO-P1`、`V7LDM-PURE-SD`（`V7B5`/`V7LDM`/`P4C` 三条支线全链闭环，无断链、无悬空 `unknown-wid`）。
  - 修复 CI `D233` 红灯（`51888258473`）：还原 `P4C-S65-P1.ts` 与全部 10 枚新包的真实 `META.ts`；修正 `V7B5-S45`（`soup`: `V7B5-PPO-P4+V7B5-P6`）、`V7B5-MP45`（`soup`: `V7B5-PPO-P4+V7B5-M2`）、`V7B5-PPO-P3 → V7B5-PPO-P2`（`seedpack-wid`）、`V7LDM-PPO-P2 → V7LDM-PPO-P1`（`seedpack-wid`）、`V7LDM-PURE-P1 → V7LDM-PURE-SD`（`seedpack-wid`），仅保留 3 条真跨代蒸馏桥（`V7B5-SD-S1 → B5-05-71`、`V7LDM-SD-S1/PURE-SD → Ldemo`）为 `distill-v3`。
  - 虚线实证升级：逐位核验 16 位哈希一致（`hotstartFrom == parent.wid`）后，将 `OBS6-SHAPEDIST`、`OBS6-SHAPEDIST-V2`、`OBS6-SHAPEDIST-V2S0`、`OBS6-SHAPEDIST-V3a`、`OBS6-SHAPEDIST-V3b`、`OBS6B2` 6 条旧 `seedpack` 虚线升级为 `hash` 实线（全库 `seedpack` 虚线 `17→9`，余者均为跳级融合或无哈希旧件）。

- **12-26 11:05 图上血统补链修复（仅改图数据，不动池；本地跳过门禁交 CI）**：
  - 补入 5 枚断链关键中间包（`unified.tsv 1219→1224` 行）：`V3-P4C.bak`、`P4C-P1.bak`、`P4C-P2.bak`、`P4C-S65.bak`（补齐 `P4C-S65-P1` 完整父链，`P4C-S65` 双父 `soup` 连 `P4C-P1+P4C-P2`）与 `V7B5-SD-S1.bak`（跨代蒸馏桥）。
  - 修正 8 条 `registry.tsv` 父边：`V7B5-SD-S1 → B5-05-71`、`V7LDM-PPO-P2 → Ldemo`、`V7LDM-PURE-P1 → Ldemo` 统一改记 **`parentSrc=distill-v3`**（不再误标 `seedpack` 或悬空 `unknown-wid`）；`V7B5-PPO-P3` 改接 `V7B5-SD-S1`；`V7B5-S45` 接 `V7B5-PPO-P3`；`V7B5-MP45` 双父 `soup` 接 `V7B5-PPO-P3+V7B5-S45`。其余 10 枚（`V7B5-PPO-P1/P2/P4/P5/P6/M1/M2`、`V7LDM-SD-S1/PPO-P1/PURE-SD`）按用户指令跳过测量，副本移至仓外隔离区、原件留 `scratch/arms/`。

- **12-26 10:04 `hard` 原地升级：`ARM-CMB9101-V4 → MN-CM6-P11[hard]`（`26→26`，`hard 13 / soft 13`，`poolSig=fedd1bf9ec8b`，`invited=0`，`26/26 seatKill=0`，`fx-pool1226a` 零换锚，`unified.tsv 1219` 行）**：
  - **`MN-CM6-P11.bak`**（`fam=28`，`parent=V2-CMINE-ARM6-PPO`，完整血统 `V2-CMINE-ARM6-PPO[bagFix=0] → MN-CM6-P1 → P2 → P9[bagFix=1, minePen=0.35, 混合被动+进攻对手池] → P11[minePen=0.40, payoffW=0.06, shapeKey=railgun:0.08, ecoMix=0.32]`）：`fx-pool1226a` **`mine 72@29.2%(0.82伤/颗, eff=54.6%)`**（**`hard:mine 1→2/4` 效票**）、**`railgun 29@100.0%`**（稳过 `20` 手剂量线且零失误）、**`cannon 1179@64.9%`**、**`sword 1708@77.2%`**、**`tank 85@80.0%`**、**`ring 41.2%/3.19/ch97`**、`wr=44.3%`、`u=20/19`、`js=0.0833`；`80g 2P PASS 95.78%/48.75%`（1 落后格，0 结构性零，`reflectmix=97.5%`、`protowall=100.0%`、`17/20 ≥97.5%`）；`promote --dry rc=0`（`G 6.27/7.96`，兑现 `3.78/3.93`、`7` 种打上血、`墙 17.95/局`、`场A 43.4%`、`场B 3.85/局 100%`、**`座位极差 4.3pt`**、**`G4/G5 long mean=0.3% / multi mean=1.3%`**、最克 `2.3%/7.0%`、防御质量 `8.1%`、`环@有ep·安全 41.2%`）；canonical 人席 **`16/28` 格 `0.0%`**（最差 `long 重火力+反弹 17.0%/17.5%`，`seatKill=0`）；`arena-noise-floor` 中位 `20.75`（极差 `23.28pt`；如实注：低于退役 `ARM-CMB9101-V4` 的 `81.54`）。
  - **关键机制发现（记账留痕）**：① `V2-CMINE-ARM6-PPO` 原版为 `bagFix=0`，切到 `bagFix=1` 若 LR 不足（`P3/P4`，`lr=8e-5`）会导致 `2P reflectmix` 跌至 `0%`，提至 `lr=1.5e-4`（`P5`）即恢复 `100%` PASS；② `--shapeKey=mine:0.15` 奖励纯施放导致 `P4/P5` 刷雷至 `858–1641` 手（`triggerRate 6.7–9.8%`）；③ 仅用纯进攻对手池（`P6/P7`）即使去 `shapeKey` + 开 `minePen=0.12–0.18` 仍学成“零 EP 彩票盲铺”（`521–1153` 手，`6.6–8.3%`），补回 `wall×3/deepsaver×3/baguaspam×2/ringspam×2/cursestorm` 被动对手池并设 `minePen=0.25–0.40, payoffW=0.06–0.08`（`P8→P9→P10/P11`）后，`triggerRate` 跃升至 **`28.6–31.9%`**（`dmgPerArm 0.79–0.89`）；④ 跨盆地 soup（`MN-SC40/SC55/S6C50/SC50M`）与同盆地过度稀释（`MN-SP1011` `RG=17`）均不如单臂 `MN-CM6-P11`。
  - **终态指标与验证**：`hard`/`soft` `floor` 中位 **`59.24` vs `19.95`**（`hard 20.75–113.29` / `soft -33.98–57.91`），`whatif ΔOK = +0`，**`OK 43 / 缺口 31`（`Δshort=-1`）**；`audit-register-coverage` 全绿、`check-canonical-seat 26/26` 全过（0 新增回归）、`pool-add --audit bad=[]`、`bundle` 26 分片（`8622 KB`，`--prune` 清 7 旧分片）、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1226a`）16/16 正序分离且 `≥4.90σ`（`4.90σ–21.90σ`）**：`pool:2p 8.63±0.65 (13.24σ) / 7.51±0.64 (11.68σ)`、`pool:2p:long 9.15±0.42 (21.9σ) / 8.3±0.68 (12.27σ)`、`pool3:multi 8.3±0.6 (13.81σ) / 9.49±0.69 (13.73σ)`、`pool3:long 9.39±0.52 (18.07σ) / 14.61±0.75 (19.46σ)`、`pool:multi 8.21±0.55 (14.87σ) / 7.17±0.92 (7.79σ)`、`pool:long 10.45±0.61 (17.02σ) / 11.5±0.61 (18.84σ)`、`pool8:multi 2.91±0.59 (4.9σ) / 4.31±0.56 (7.64σ)`、`pool8:long 4.58±0.47 (9.7σ) / 7.59±0.76 (10.04σ)`。退役 `ARM-CMB9101-V4.json` 已按 `AGENTS §24` 隔离仓外。

## v2.4.22 — 12-26 晨间地雷专训里程碑（`soft` 原地升级 `V3-D1M1F → MN-AR13-H60` ‖ **`soft:mine 1→2/4` 均伤 59×** + **`soft:miniT 1→2/4`** + **`soft:cannon 4→5/4`** ‖ `缺口 34→32` ‖ `dE 46→3` ‖ `2P 98.75%/78.75%` ‖ `diff-ladder 16/16 ≥8.61σ` ‖ CI `D233` 绿 ‖ `epirus301`）

- **12-26 07:29 `soft` 原地升级：`V3-D1M1F → MN-AR13-H60[soft]`（`26→26`，`hard 13 / soft 13`，`poolSig=7e4f34fe000e`，`invited=0`，`26/26 seatKill=0`，`fx-pool1226a` 零换锚，`unified.tsv 1218` 行）**：
  - **`MN-AR13-H60.bak`**（`fam=28`，自盘上未入池强母本 `V3-AR13.bak` 经 `MN-AR13-P1/P3/P4` 正则续训，再以 `0.40·MN-AR13-P3 + 0.60·MN-AR13-P4` 同盆地融合）：`fx-pool1226a` **`mine 96@3.1%(0.03伤/颗) → 29@41.4%(1.76伤/颗，59×)`**（**`soft:mine 1→2/4`**）、**`miniT 0 → 87@0.690`**（**`soft:miniT 1→2/4`**）、**`cannon 9@48.6% → 1097@63.0%`**（**`soft:cannon 4→5/4`**）、**`holo 35@0.0%`**（无损接棒 `soft:holo 1/4`）、`tank 248@83.9%`、**`dE/dB 46/0→3/0 (-93%)`**、`u=20→21/30`、`js=0.0753`；`80g 2P PASS 98.75%/78.75%`（0 落后，17/20 满分，补平母本 `reflectmix 13.8%→100.0%`）；`promote --dry rc=0`（`G 6.31/7.32`，兑现 `3.70/3.50`、`7` 种打上血、`墙 17.8/局`、`场A 24.4%`、`场B 3.96/局`、`座位 8.1pt`、`G4 3.3%/3.0%`、`G5 0%/0%`）；canonical 人席 **20/28 格 `0.0%`**（`long 攒钱+反弹 0.0%/1.0%`、`long 刷反弹 1.0%/1.0%`，`seatKill=0`）；`floor` 中位 `31.49`（极差 `18.40pt`）。
  - **终态指标与验证**：`hard`/`soft` `floor` 中位 **`74.46` vs `19.95`**（`hard 37.67–113.29` / `soft -33.98–57.91`），`whatif ΔOK = +0`，**`OK 43 / 缺口 32`（`Δshort=-2`）**；`audit-register-coverage` 全绿、`check-canonical-seat 26/26` 全过（0 新增回归）、`pool-add --audit bad=[]`、`bundle` 26 分片（`8633 KB`）、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1226a`）16/16 正序分离且 `≥8.61σ`（`8.61σ–20.78σ`）**：`pool:2p 9.15±0.55 (16.54σ) / 8.3±0.86 (9.65σ)`、`pool:2p:long 9.24±0.64 (14.52σ) / 8.19±0.72 (11.36σ)`、`pool3:multi 9.97±0.71 (14.03σ) / 9.89±0.72 (13.67σ)`、`pool3:long 9.85±0.72 (13.59σ) / 16.16±0.99 (16.26σ)`、`pool:multi 9.07±0.64 (14.13σ) / 8.34±0.86 (9.69σ)`、`pool:long 10.63±0.51 (20.78σ) / 13.29±0.66 (20.09σ)`、`pool8:multi 4.35±0.33 (13.29σ) / 4.97±0.58 (8.61σ)`、`pool8:long 4.9±0.4 (12.29σ) / 8.79±0.76 (11.6σ)`。退役 `V3-D1M1F.json` 已按 `AGENTS §24` 隔离仓外。
  - **CI 修复（同波已推 `58e9ccd7`，Actions `51860480064` 全绿）**：[`tools/gates/probe-instruments.mjs`](tools/gates/probe-instruments.mjs) `D233` 兼容 `pack-soup.mjs` 的 `"path"` 字段，并将未入库的 `scratch/` 临时父粒按“干净克隆缺件而非静默吞边”口径跳过。

## v2.4.21 — 12-26 通宵班里程碑（`hard` 同盆地升级 `ARM-TR21225-P3 → FS-TR-P1` ‖ `dE 127→39 (-69%)` ‖ `2P 98.75%/86.25%` 补平 `beadburst 48.8%→95.0%` ‖ 珠经济与天火双闭环 ‖ `diff-ladder 16/16 ≥8.11σ` ‖ `epirus300`）

- **12-26 04:40 `hard` 原地升级：`ARM-TR21225-P3 → FS-TR-P1[hard]`（`26→26`，`hard 13 / soft 13`，`poolSig=be4de421ce28`，`invited=0`，`26/26 seatKill=0`，`fx-pool1226a` 零换锚，`unified.tsv 1209` 行）**：
  - **`FS-TR-P1.bak`**（`fam=28`，`ARM-TR21225-P3` 原地正则升级：`shapeKey=firestorm:0.20, lamExp=0.55, beadSpendW=0, γ=0.985, privCritic=1`）：`fx-pool1226a` `wr 52.6%→55.6% (+3.0pt)`、**`dE/dB 127/0→39/0 (-69%)`**、`firestorm 19→23`、`railgun 202@80.7%→138@89.9% (+9.2pt)`、`tank 882@75.1%→784@78.6% (+3.5pt)`、`transfer 231@48.5%`（保全部 6 有效票）；`80g 2P PASS 98.75%/86.25%`（0 落后，彻底补平父代 `beadburst 48.8%→95.0%` 漏洞）；`promote --dry rc=0`（`G 5.69/6.52`，兑现 `3.31/2.99`、`墙 4.95/局`、`场A 22.2%`、`场B 4/局`、`座位 5pt`、**珠经济闭环 ✓（`55.6%`）**、**天火闭环 `100%` ✓**、`G4 5.3%/9%`、`G5 1%/0%`）；canonical 人席 `multi ≤3.0%`、`long 刷反弹 20.5%/15.0%`、`long 攒钱+反弹 24.5%/19.0%`（`seatKill=0`）；`floor` 中位 `47.84→51.12`（极差 `25.82pt`）。
  - **终态指标与验证**：`hard`/`soft` `floor` 中位 **`74.46` vs `19.95`**（`hard 37.67–113.29` / `soft -33.98–57.91`），`whatif ΔOK(翻转) = +0`，`OK 43 / 缺口 34`（如实注：`firestorm` `uses` 虽从 `19→23`，但 `pool-skill-coverage` 因该包口径仍显示 `hard:firestorm 3/4`）；`audit-register-coverage` 全绿、`check-canonical-seat 26/26` 全过（0 新增回归）、`pool-add --audit bad=[]`、`bundle` 26 分片（`8633 KB`）、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1226a`）16/16 正序分离且 `≥8.11σ`（`8.11σ–29.84σ`）**：`pool:2p 8.5±0.62 (13.78σ) / 7.78±0.96 (8.11σ)`、`pool:2p:long 9.16±0.6 (15.34σ) / 7.79±0.74 (10.57σ)`、`pool3:multi 10.19±0.7 (14.59σ) / 10.46±0.81 (12.95σ)`、`pool3:long 10.07±0.63 (15.99σ) / 15.9±0.75 (21.3σ)`、`pool:multi 9.51±0.46 (20.77σ) / 8.15±0.68 (11.97σ)`、`pool:long 11.25±0.47 (24.16σ) / 13.39±0.45 (29.84σ)`、`pool8:multi 3.92±0.35 (11.23σ) / 5.29±0.39 (13.71σ)`、`pool8:long 5.3±0.42 (12.61σ) / 7.7±0.63 (12.22σ)`。退役 `ARM-TR21225-P3.json` 已按 `AGENTS §24` 隔离仓外。
  - **晨间收口 8 枚代表探索/对照节点入图（`unified.tsv 1209→1217` 行，`rebuild-map 105 PASS / 0 FAIL`，D82 点名）**：`V7B5-PPO-P3.bak`（`fam=29`，跨夹具 `holo +165.1%→-73.1%` 摆动实证）、`V7LDM-PPO-P2.bak`（`fam=29`，首枚过 `promote` 的 `Ldemo` 子代，`arR=0.3234`、`MxC=0.3373`）、`V7LDM-PURE-P1.bak`（`fam=29`，无 2P 锚死锁对照）、`T8V3-R2B.bak`（`fam=28`，`V3-T8-HLSOUP` 外岛续训）、`PR-LEW-SD-P3.bak`（`fam=28`，`purify 98/98=100%` + `2P 99.00%`）、`PR-LEW-SD2-P3.bak`（`fam=28`，`breakAll` 形状教师打穿 `反弹墙 4.7/局` + `purify 60/60=100%`）、`EXP-HL-DUAL.bak`（`fam=28`，`holo` 双侧奖惩镜像对照）、`CS10-P1.bak`（`fam=23`，冷启 `a-long skU=27/skE=21`、`cannon 4108@64.7%`）。详见 [`FINDING-2026-12-26-overnight-exploration.md`](docs/research/FINDING-2026-12-26-overnight-exploration.md) 与 [`HANDOFF-2026-12-26-morning.md`](docs/research/HANDOFF-2026-12-26-morning.md)。

## v2.4.20 — 12-26 通宵班里程碑（`hard` 同盆地二换二 `V3-AR15F → AR15F-V9`、`V3-D1H1F → D1H1F-S30H` ‖ 零换锚 `fx-pool1226a` ‖ 补平 `breakdef 2.5%` / `defreflectgun 26.3%` ‖ `D1H1F-S30H` `floor 113.29` 全池新高 ‖ `diff-ladder 16/16 ≥8.82σ` ‖ `epirus299`）

- **12-26 04:06 `hard` 原地二换二：`V3-AR15F → AR15F-V9[hard]`、`V3-D1H1F → D1H1F-S30H[hard]`（`26→26`，`hard 13 / soft 13`，`poolSig=425fb64b2d32`，`invited=0`，`26/26 seatKill=0`，`fx-pool1226a` 零换锚，`unified.tsv 1208` 行）**：
  - **`AR15F-V9.bak`**（`fam=28`，`V3-AR15F` 原地正则升级：`beadSpendW=0, penDeadElec=0, lamExp=0.60, γ=0.985, privCritic=1`；此前对照臂 `AR15F-V8` 开 `beadSpendW=0.10` 反致死电珠 `352→663`）：`80g 2P PASS 97.75%/73.75%`（0 落后，彻底补平父代 `breakdef 2.5%` 历史漏洞）；`promote --dry rc=0`（`G 4.05/4.00`，兑现 `2.93/2.31`、`场A 26.9%`、`墙 17.9/局`、`座位 18.2pt`、`G4 3%/0%`、`G5 2%/0%`）；canonical 人席 `multi ≤1.5%`、`long 攒钱+反弹 18.0%/20.0%`、`刷反弹 9.5%/15.5%`（`seatKill=0`）；`fx-pool1226a` `wr 53.5%→57.4%`、`dE/dB 353/2→287/0`、**保留全部 6 票**（`rg 40@95.0%, tk 594@76.6%, pr 44@51.1%, sw 1706@73.7%, bt 17@61.2%, fs 41`）；`floor` 中位 `39.76→54.59`（极差 `38.7→24.50pt`）。
  - **`D1H1F-S30H.bak`**（`fam=28`，同盆地融合 `0.30·V3-D1H1F + 0.70·D1H1F-M35-P1`）：`80g 2P 入池闸 PASS 95.81%/45.00%`（0 落后，大幅抬升父代 `reflectmix 59.4%→100.0%`、`reflecttank 68.8%→95.0%`、`defreflectgun 26.3%→45.0%`）；`promote --dry rc=0`（`G 4.85/6.91`，兑现 `4.18/3.71`、`墙 17.95/局`、`场A 18.4%`、`座位 12pt`、`G4 0.3%/34.3%`、`G5 0%/0%`）；canonical 人席 **24/28 格 `0.0%`、最高仅 `4.0%`**（`seatKill=0`）；`fx-pool1226a` `wr 70.7%→74.2% (+3.5pt)`、`dE/dB 28/0→0/0`、`tank 2302@76.6%→1071@83.0%`、`sword 562@60.1%→1240@67.7%`、`drain 31@51.6%`、`proto 78@32.1%`；`floor` 中位 **`113.29`**（极差 `35.47pt`，**全池新高**）。
  - **终态指标与验证**：`hard`/`soft` `floor` 中位 **`74.46` vs `19.95`**（`hard 37.67–113.29` / `soft -33.98–57.91`），`whatif ΔOK(翻转) = +0`（`hard:ring 9→10用`、`hard:shift 10→11用`），`OK 43 / 缺口 34`；`audit-register-coverage` 全绿、`check-canonical-seat 26/26` 全过（0 新增回归）、`pool-add --audit bad=[]`、`bundle` 26 分片（`8633 KB`）、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1226a`）16/16 正序分离且 `≥8.82σ`（`8.82σ–27.79σ`）**：`pool:2p 8±0.77 (10.37σ) / 8.01±0.91 (8.82σ)`、`pool:2p:long 9.42±0.58 (16.25σ) / 7.46±0.61 (12.14σ)`、`pool3:multi 8.63±0.73 (11.89σ) / 10.88±0.67 (16.25σ)`、`pool3:long 10.9±0.9 (12.11σ) / 15.82±0.57 (27.79σ)`、`pool:multi 10.44±0.54 (19.42σ) / 7.53±0.75 (10.07σ)`、`pool:long 10.89±0.57 (18.99σ) / 13.74±0.6 (22.87σ)`、`pool8:multi 3.76±0.36 (10.38σ) / 5.65±0.35 (16.19σ)`、`pool8:long 4.96±0.36 (13.69σ) / 7.96±0.52 (15.44σ)`。退役 `V3-AR15F.json` / `V3-D1H1F.json` 已按 `AGENTS §24` 隔离仓外。

## v2.4.19 — 12-26 通宵班里程碑（`fx-pool1226a` 换锚 + `hard` 二换二 `ECO-S55Z + P4C-S65-P1` ‖ `hard:transfer 3→4/4 OK` ‖ `fam=29` 立新范式 ‖ `measure-point --reuse` 修复 ‖ `epirus298`）

- **12-26 03:07 `fx-pool1225a → fx-pool1226a` 换锚 + `hard` 二换二：`V3-AR2 → ECO-S55Z[hard]`、`V3-DIV-LES-P2 → P4C-S65-P1[hard]`（`26→26`，`hard 13 / soft 13`，`poolSig=c0db6283ad12`，`invited=0`，`26/26 seatKill=0`，`unified.tsv 1206` 行）**：
  - **换锚**：原钉定锚 `V3-AR2` 退役，真包锚改钉换代前后均在池的 `ARM-PRO2-V2,CS8-HUMANX4B,V3-CMBS,V3-D1221-CMN2,V3-AR13F` ⇒ `fx-pool1226a`，全池 26 枚按 `7da4f9a6` 重扫 Stage 1（`missing=0, stage2Missing=0`）；同尺下本次二换二 `whatif ΔOK = +0`（相对旧锚 `fx-pool1225a` `HEAD` 显示 `ΔOK -1, Δshort -1`，系锚移引起 `hard:sword 9→8/9`、`hard:firestorm 4→3/4`）。
  - **`ECO-S55Z.bak`**（`fam=28`，`V3-AR2` 起点，高生态 `poolOpp=0.40 + ecoMix=0.25 + privCritic=1 + γ=0.985` PPO-v2，`0.55·EXP-ECO-HIGH + 0.45·EXP-ECO-ZTP` 同盆地融合）：`bigT 484@47.8%→529@52.8%`（总伤 `578→698` / 连带 `148→166`）、`miniT 43@0.349`（优于父代 `0.309`）、`railgun 600@76.3%→602@85.5%`；`promote --dry rc=0`（`G5 0%/2%`、`G4 55.7%/14.3%`、`环@有ep·安全 45.0%`）；`80g gate2P PASS 98.75%/80.63%`（0 落后）；canonical 人席全 28 格 `≤12.5%`；`floor` 中位 `78.37`（极差 `28.81pt`）。
  - **`P4C-S65-P1.bak`**（`fam=28`，自盘上 `V3-P4C` 经 `P4C-P1×P2` 融合 + 低 LR 收口）：`wr 60.0%`、`u=21/30`（自对局 16）、`js 0.0767`、`deadE/B=0/0`、**`transfer 146@75.3%`（`hard:transfer 3→4/4 OK`）**、**少而精 `laserEye 33@51.5%`**、`holo 1.1/局`；`promote --dry rc=0`（`G 7.67/8.12`，8 种打上血、`场A 25.3%`、`墙 12.9/局`、`G4 21.3%/6.0%`、`G5 18%/7%`、反制损失均值 `2.8%/0.8%`）；`80g gate2P PASS 96.38%/66.25%`（过门=是，1 落后）；canonical 人席 `multi 0–2.5%`、`long 攒钱+反弹 28.0%/25.0%`（`seatKill=0`）；`floor` 中位 `49.82`（极差 `21.52pt`）。
  - **工具与新家族**：修 [`champion-map/pipeline/measure-point.mjs`](champion-map/pipeline/measure-point.mjs) `--reuse` 漏写 `exam4n-arena{,-page}-1214.tsv` 的隐患；确立新训练范式 **`fam=29`**（`"v7跨线软蒸馏·特权Critic长折扣PPO-v2（12-26）"`）。
  - **终态指标与验证**：`hard`/`soft` `floor` 中位 **`74.46` vs `19.95`**（`hard 37.67–111.14` / `soft -33.98–57.91`），`OK 43 / 缺口 34`（`hard:transfer 4/13 OK`、`hard:ring 8/13`、`hard:miniT 2/13`、`hard:taunt 3/13`、`hard:drain 4/13`、`hard:proto 4/13`）；`audit-register-coverage` 全绿、`check-canonical-seat 26/26` 全过、`pool-add --audit bad=[]`、`bundle` 26 分片（`8489 KB`）、`rebuild-map` **`105 PASS / 0 FAIL`**；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1226a`）16/16 正序分离且 `≥7.71σ`（`7.71σ–27.11σ`）**：`pool:2p 11.47±0.63 (18.13σ) / 7.29±0.66 (11.03σ)`、`pool:2p:long 7.33±0.95 (7.71σ) / 7.85±0.86 (9.18σ)`、`pool3:multi 9.94±0.72 (13.8σ) / 10.99±0.76 (14.4σ)`、`pool3:long 9.61±0.52 (18.64σ) / 15.99±0.63 (25.25σ)`、`pool:multi 9.29±0.43 (21.36σ) / 8.48±0.76 (11.17σ)`、`pool:long 11.32±0.49 (22.93σ) / 13.59±0.5 (27.11σ)`、`pool8:multi 4.58±0.33 (13.78σ) / 4.47±0.43 (10.32σ)`、`pool8:long 4.91±0.43 (11.33σ) / 7.47±0.6 (12.5σ)`；定向门禁 `meta-repo 12/12`、`ship-pool 1/1`。退役 `V3-AR2.json` / `V3-DIV-LES-P2.json` 已按 `AGENTS §24` 仓外隔离。
  - **本波同步留盘/入图备选与探索产物点名（D82）**：`V7B5-MP45.bak`（`fam=29`，`holo 58@+93.1%` 零 `holoPen` 原生习得、`2P 97.69%/0 落后`、`promote rc=0`）、`V7B5-S45.bak`（`fam=29` 图上探索节点）、`V7B5-P4.bak`（`B5` 线父本）、`T8V3-SP50D.bak` / `T8V3-SP50.bak`（`T8V3` 续训候选，`bead 96.5%`、`promote rc=0`、`seatKill=0`）、`CN-MARM-S15.bak`（外岛 `V3-V2-MINE-ARM` + `cannon` 键道蒸馏，`G4/G5 0%`、零死珠、人席最高 `1.5%`）、`CS10-HUMANX4D.bak`（盘上 `u 24/30` / `cannon 3331@66.1%` / `2P 96.50%` 备选）、`CANON-RAND-s3005.bak`（规范随机根）。

## v2.4.18 — 12-25 夜（外岛复现臂 `CS8-HUMANX4B[hard]` 入池：27→28 `hard14/soft14` ‖ 14/14 带衡 ‖ ⑦b ΔOK 0/Δshort −1 ‖ 链⑧当场抓住 s3004 漏轨 ‖ `epirus297`）

- **12-25 22:55 `soft` 带三换代收口：`V3-Z0-P38R5 → ARM-Z0P38-V8[soft]`、`V3-HL-P18HP-s7 → ARM-HL-S435[soft]`、`ARM-EFF3-V4 → ARM-EFF3-V6[soft]`（`26→26`，`hard 13 / soft 13`，`poolSig=5229f68fe87d`，全池 `invited: 1→0`，`OK 44 / 缺口 35`，`unified.tsv 1200` 行）**：
  - **`ARM-Z0P38-V8.bak`**（`fam=28`，`V3-Z0-P38R5` 起点，`payoffW=0.06 + cannon3:0.45 + clearW=0.22`，不狂刷激光眼）：`promote --dry rc=0`（`G4 24.7%/16.3%`、`G5 10%/7%`、`场A 20.4%`、`场B 27%` 清场 `4/局`、反弹墙 `520` 穿墙命中、**珠经济闭环 `74.7%`**（过期 `0.8/局`，父代未闭环 `3.1/局`）、`G=5.39/6.15`）；`2P 97.13%/51.25% PASS`（过门=是）；`fx-pool1225a` **`cannon 1016@57.0%→1771@63.4%✓`（`soft:cannon 3→4/4 OK`）**、死爆珠 **`429→146 (-66%)`**、`laserEye` 收敛至 `2786@51.2%`、`换招JS 0.1297`、`floor -6.61`（极差 **`47.73→30.61pt`**）。
  - **`ARM-HL-S435.bak`**（`fam=28`，`0.435·ARM-HL-V2 + 0.565·V3-HL-P18HP-s7` 同盆地融合）：`promote --dry rc=0`（**破除父代 `G(long) 2.58<3` 阻断，升至 `3.21/3.32 PASS`**，**清零全池最后 1 个特批 `invited: 1→0`**）；`G4 2.7%/8.7%`、`G5 0%/0%`、`场A 43.1% (胜92%)`、反弹墙 `16.3/局`（`323` 穿墙）、珠经济闭环 `76.5%`、`2P 92.31%/27.50% PASS`；canonical 人席 **`multi ≤4.5% / long ≤4.0%`**；保留全部稀缺票（`bigT 194@68.0%`、`railgun 34@61.8%`、`transfer 79@111.4%`、**少而精 `laserEye 28@55.4%`**、`proto 362@42.3%`、`天火 61/61` 零空爆）、`win 63.1%→64.7%`、`floor 12.39`（极差 `31.53→26.93pt`）。
  - **`ARM-EFF3-V6.bak`**（`fam=28`，`ARM-EFF3-V4` 加 `deepsaver + reflectspam` 长程桌微调）：解决 `ARM-HL-S435` 拉紧 `soft` 参照线后 `ARM-EFF3-V4` 原先卡边的 `long 攒钱+反弹`（`33.0%/28.5% → 17.0%/14.5%`）与 `long 重火力+反弹`（`30.0%/29.5% → 19.5%/21.5%`），`multi ≤13.0%`；`promote --dry rc=0`（`G=7.29/7.90` 8 种打上血、`场A 52.4% (胜91%)`、`场B 1.93/局 100%`、`G4 38.3%/54.3%`、`G5 0%/0%`）；`2P 98.19%/68.75% PASS`（0 落后）；`fx-pool1225a` 并集 `23→25/30`、保齐全部 9 有效技（`proto 131.8%` / `bigT 91.8%` / `cannon 75.8%` / `taunt 95.9%`）、`holo 51→16`、孤咒 `14→8`、`floor 56.52`（极差 `16.00→13.40pt`）。
  - **终态指标与验证**：`26` 枚（`hard 13 / soft 13`），`hard`/`soft` `floor` 中位 **`74.46` vs `19.95`**（`hard 37.7–111.1`，`soft -34.0–57.9`），**`OK 44 / 缺口 35`（`ΔOK +1 / Δshort -1`）**，**`26/26 seatKill=0`**，**`invited=0`**，`arenaOverBand 20→19`，`pool-add --audit bad=[]`，`bundle` `8.76 MB`（`--prune` 清 3 旧分片），`rebuild-map` **`105 PASS / 0 FAIL`**（`1200` 行，受益于 P0 `histZeroExempt` 邻域碰撞豁免）；**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1225a`）16/16 正序分离且 `≥6.34σ`（`6.34σ–26.16σ`）**：`pool:2p 10.47±0.95 (10.98σ) / 8.13±0.92 (8.83σ)`、`pool:2p:long 7.55±0.5 (15.15σ) / 8.86±0.54 (16.51σ)`、`pool3:multi 9.24±0.55 (16.89σ) / 12.72±0.78 (16.4σ)`、`pool3:long 10.14±0.76 (13.4σ) / 16.56±0.63 (26.16σ)`、`pool:multi 9.74±0.6 (16.1σ) / 8.75±0.76 (11.58σ)`、`pool:long 10.95±0.52 (21.17σ) / 14.4±0.61 (23.68σ)`、`pool8:multi 3.55±0.56 (6.34σ) / 5.55±0.56 (9.95σ)`、`pool8:long 4.55±0.2 (22.65σ) / 7.93±0.52 (15.35σ)`。退役 `V3-Z0-P38R5.json` / `V3-HL-P18HP-s7.json` / `ARM-EFF3-V4.json` 已按 `AGENTS §24` 隔离仓外。同波探索未入池臂记账：`ARM-AR2-V3/V4`（`bigT 47.8→64.5%` 但失 `hard:miniT`）、`ARM-CS8-V3/V4`（清 `holo` 但掉 `cannon/taunt`）、`ARM-TR2-V4/V5/V6`（修 `beadburst 100%`、`transfer 71.8%` 但 `bigT` 仍 `<20` 手）、`ARM-CS7-V3`（清 `0/57` 孤咒但掉 `transfer`）、`ARM-D1H1F-BT1`（`bigT 40.7%`）、`ARM-AR15F-V7`（`2P breakdef=0%`）。

- **12-25 20:50 新增 `ARM-LES2-S60[hard]` + 下放 `V3-DUAL2 → soft` 配平（`25→26`，`hard 13 / soft 13`，`poolSig=8933e7d1ed8b`）+ 6 枚代表失败/中间包进图（`1197` 行）**：
  - **`ARM-LES2-S60.bak`**（`fam=28`，`0.60·ARM-LES2-P6 + 0.40·V3-DIV-LES-P2` 同盆地融合）：`promote --dry rc=0`（零阻断：**`G4 9.0%/10.0%`**、`G5 0%/7%`、反制期望损失 **`1.6%/2.1%`（中位 `0.3%/0.0%`）**、反弹墙 **`17.85/局`（零伤 `0%`）**、`场A 26.1%`（生效转移 `21`）、`G=7.25/6.26`、**珠经济闭环 `99.1%`**（得 `565`/花 `560`/过期 `0`）、**天火闭环 `100%`**（`199/199` 局/空爆 `0`））；`2P 94.56%/15.00% PASS`（无结构性零、仅落后 1 格）；`fx-pool1225a` **`laserEye 2871@50.7%✓`、`transfer 136@78.7%✓`**、`sword 521@75.8%`、`snipe 1100@99.2%`、`firestorm 341`（`341/341` 命中、空爆 `0`）、`elec 0/0/0`、`boom 2871/2914 (98.5%)`、`换招JS 0.1233`；**`floor` 中位 `74.46`（极差 `14.62pt`，`arR=70.19%`）**；**`26/26 seatKill=0`**（`90210/90211`：`multi ≤12.5% / long ≤11.0%`）。
  - **配平**：按用户要求下放 `V3-DUAL2` 至 `soft`（**`26` 枚 `hard 13 / soft 13`**）：**`hard:laserEye 1→2/4`、`hard:transfer 2→3/4`**，`hard`/`soft` `floor` 中位拉开至 **`74.46` vs `21.52`**（`hard 37.7–111.1`，`soft -34.0–60.5`）；`OK 43 / 缺口 36`（零载体丢失，仅因 `soft 12→13` 使 `T3=⌈n/4⌉ 3→4` 引起 `soft:cannon 3/3→3/4` 取整变化）。
  - **代表失败/中间包进图（`fam=28`，`unified.tsv 1190→1197` 行）**：`ARM-CS2-R2.bak`（龟缩 `G=2.98/E=71%`）、`ARM-AR15F-V5.bak`（`G=2.44<3` / `reflect 74.1%`）、`ARM-Z0P38-V5.bak`（`2P 97.47%` 过、`场A=6.0%` 阻断）、`ARM-D1H1F-P2.bak`（`win 71.3%` / `transfer 390@2.6%` 盲放）、`ARM-LES2-TR2.bak`（`supfit-gd --rareOnly=transfer` 致 `boom→elec` 劫持 `8691/8594`）、`ARM-LES2-P6.bak`（`S60` 直系融合父本，`win 58.1%` / `long 攒钱+反弹 17/25` / `只枪压制 27.5/24.5`）。注：`rebuild-map` 仍为 `104 PASS / 1 FAIL`（既知 KDE 壳 `c=0.05` 下 `ARM-BEAM-V4 0.504` 注记，未静默放宽断言）。
  - **终局 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1225a`）16/16 相邻对正序分离且 `≥8.70σ`（`8.70σ–30.68σ`）**：`pool:2p 11.63±0.84 (13.81σ) / 9.72±1.12 (8.7σ)`、`pool:2p:long 7.24±0.38 (19.15σ) / 8.19±0.86 (9.52σ)`、`pool3:multi 9.59±0.46 (21.02σ) / 13.03±0.42 (30.68σ)`、`pool3:long 10±0.83 (11.98σ) / 16.45±0.6 (27.55σ)`、`pool:multi 9±0.61 (14.76σ) / 10.53±0.72 (14.54σ)`、`pool:long 10.82±0.4 (27.07σ) / 13.8±0.7 (19.75σ)`、`pool8:multi 4.34±0.44 (9.81σ) / 4.47±0.48 (9.24σ)`、`pool8:long 4.39±0.37 (11.89σ) / 8.16±0.34 (24.34σ)`。

- **12-25 18:20 晚间原地升级：`ARM-BEAM-V3 → ARM-BEAM-V4[soft]`、`V3-D1221-T1B2 → ARM-T1B2-V2[soft]`（`25→25`，`hard13/soft12`，`poolSig=3fe6568c5261`，`OK 44 / 缺口 33`）+ 技能普查页 4 级同源重构**：
  - `ARM-BEAM-V4.bak`（`fam=28`，加 `human×5` 强桌）：`promote --dry rc=0`，`2P 98.34%/75.00% PASS`，`5P 59.1%`，`A考卷 41.1%`，反弹墙 `0→4.70/局`，`场A 34.5→38.4% (胜78%)`，`G4 26.3%/31.0%`，`G5 0%/0%`，反制损失 **`5.8%/5.3%`（中位 `0%`）**，珠经济闭环 **`96.4%`**（浪费 `1%` / 过期 `0.2`），天火闭环 `0→67%`，`eff=5→6`（`+bigT 24@80.0%`，`soft:bigT 7→8/6`），`floor 12.41→19.95 (+7.54pt)` / 极差 `33.07→24.57pt`，`seatKill=0`（`multi ≤4.5% / long ≤0.5%`）。
  - `ARM-T1B2-V2.bak`（`fam=28`）：`promote --dry rc=0`，`2P 97.78%/61.88% PASS`，`G4 50.3%/17.7%`，`G5 0%/0%`，反制损失 `6.3%/5.7%`，`eff=10`（`bigT 62@74.8% + laserEye 4454@50.6% + transfer 92@54.3% + railgun 20@100%`，`soft:railgun 4→5/6`），`floor -43.6→-33.98 (+9.62pt)`，`seatKill=0`（`multi ≤21.5% / long ≤10.5%`）。
  - **强带 `laserEye`/`transfer` 专项攻关留档（未入池）**：`V3-DIV-LES-P2 ← V3-CMBS (+BEAM-V3)` 双教师注入 + 两轮反龟缩产 **`ARM-LES2-P3.bak`**（`promote --dry rc=0`，`2P 98.81%/78.75% PASS`，`5P 70.7%`，`laserEye 2779@51.0%`，`transfer 294@79.9%`，`elec 0/0/0`，天火闭环 `100%`），但人席闸精准拦在 `long 攒钱+反弹 47/45` 与 `long 只枪压制 29/23.5`（`seatKill=2`）；后续 `ARM-LES2-P4`（`deepsaver` 将 `攒钱+反弹` 压到 `39/39`、`重火力` 压到 `35`，误用 `gunfocus` 致 `只枪压制` 跳 `76%`）与 `ARM-LES2-P5`（改 `gunspam×4+deepsaver×4` 将 `multi` 全清零并将 `long 攒钱+反弹` 压到 **`30/26`**、`laserEye 3716@50.9%`，但 `long 只枪压制` 仍 `61.5/62.5%`、`自适应 27/25.5%`）均按 `AGENTS §25` 诚实留档未入池；另试 `ARM-D1H1F-TR/P2`（`transfer 390@2.6%` 盲放）一并记账。
  - **工具修复**：`champion-map/build-skill-page.mjs` 移除旧 v1.8.44 硬编码 `QUOTAS`，改为直接复用 `tools/gap-lib.mjs` 的 4 级有效票尺（`AGENTS §4`），胶囊格式 **`有用/会用/全部`**（去掉多余 `贴爆双用` 诊断行）；`champion-map/pipeline/project-batch.mjs` 补原子写（`.tmp` + `renameSync`）规避 Windows `errno -4094`。
  - **终局 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1225a`）16/16 相邻对正序分离且 `≥8.24σ`（`8.24σ–26.60σ`）**：`pool:2p 11.65±0.52 (22.52σ) / 9.53±0.77 (12.41σ)`、`pool:2p:long 7.75±0.69 (11.19σ) / 8.63±0.4 (21.62σ)`、`pool3:multi 9.09±0.82 (11.12σ) / 11.23±0.69 (16.25σ)`、`pool3:long 10.6±0.44 (24.3σ) / 16.7±0.79 (21.17σ)`、`pool:multi 8.73±0.62 (14.13σ) / 9.26±0.51 (18.23σ)`、`pool:long 10.97±0.41 (26.6σ) / 14.16±0.79 (17.89σ)`、`pool8:multi 5.7±0.35 (16.45σ) / 4.86±0.59 (8.24σ)`、`pool8:long 5.2±0.28 (18.64σ) / 7.72±0.4 (19.3σ)`。注：`rebuild-map` 页内自检 `104 PASS / 1 FAIL`（KDE 壳 `c=0.05` 下 `ARM-BEAM-V4` `okLong=1` 因距 `okLong=0` 父代 `ARM-BEAM-V3` 仅 `0.0028` 导致场值 `0.509 < 0.60`，未静默放宽断言）。

- **12-25 16:08 `W8` 分带重平衡与瘦身收口：`ARM-CMB9101-V4` 升 `hard`，退役 `V3-D1F1` + `V3-V2-ECO3-MIR-P3`（`27→25`，`hard13/soft12`，`poolSig=d814e131a3b9`，`OK 42→44 / 缺口 40→34`）**：`ARM-CMB9101-V4`（`floor=81.54`，`eff=6`：`railgun 420@88.3%`/`cannon 33@68.6%`/`tank 50@96.0%`/`ring L5.51/d1.7%`）升入 `hard`；退役 `V3-V2-ECO3-MIR-P3`（与 `V3-D1H1F` 的 `0.0412` 近邻且在 `floor`/`S`/`g2`/`eff` 全项被支配，且无 `mirror` 票）与 `V3-D1F1`（`eff=3`：`sword,snipe,firestorm`，零稀缺票）。**⑦b `ΔOK=+2, Δshort=-6`（零项掉线）**：`hard:railgun` 转 OK `7/7`、`soft:firestorm` 转 OK `3/3`、`hard:cannon` `1→2/4`；`hard`/`soft` 的 `floor` 中位拉开至 **`59.24` vs `19.20`**（`hard 37.7–111.1`，`soft -43.6–60.5`，仅 `ARM-EFF3-V4` 为保 `soft:bigT`/`soft:cannon` 留 `soft`）。**全量 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1225a`）16/16 相邻对正序分离且 `≥5.81σ`（`5.81σ–36.29σ`）**：`pool:2p 12.77±0.56 (22.84σ) / 9.84±0.69 (14.18σ)`、`pool:2p:long 8±0.68 (11.69σ) / 8.85±0.46 (19.05σ)`、`pool3:multi 9.86±0.72 (13.64σ) / 11.08±0.86 (12.89σ)`、`pool3:long 11.34±0.73 (15.55σ) / 16.8±0.55 (30.65σ)`、`pool:multi 8.41±0.52 (16.13σ) / 8.26±0.66 (12.58σ)`、`pool:long 11.07±0.31 (36.29σ) / 13.39±0.58 (23.27σ)`、`pool8:multi 5.96±0.54 (11.05σ) / 4.71±0.81 (5.81σ)`、`pool8:long 5.08±0.26 (19.76σ) / 8.6±0.35 (24.43σ)`。`25/25 seatKill=0`、`arenaOverBand 23→20`、`audit-register-coverage` 全绿、`pool-add --audit bad=[]`、`bundle` 25/25（8.77 MB，清掉 3 个旧分片）、`rebuild-map 105 PASS / 0 FAIL`；两份退役 `skill-report` raw 已按 `AGENTS §24` 隔离仓外。

- **12-25 15:56 原地换代 `V3-D1221-BEAM → ARM-BEAM-V3[soft]`（`27→27`，`hard14/soft13`，`poolSig=4b47bdec3220`，`fam=28`）**：激光眼专精升级臂 `ARM-BEAM-V3.bak` 经 `promote --dry rc=0`（零阻断：`G=4.52/5.59`、`G_role=4.61` 5/8 角色、最大单卡 `26.2%/31.2%`、反制期望损失 **`7.9%/7.3%`（中位 `0.0%/0.0%`）**、`G4 44%/32.7%`、`G5 0%/0%`、`场A 34.5%` 穿墙 500 激光眼、座位极差 `6pt`、珠经济闭环 `94.9%`）；`2P 98.66%/80.00% PASS`（0 落后，16/20 满分）；`fx-pool1225a` `laserEye 3871→4174@50.4%`、`railgun 40→120@75.8%`、`sword 855→1034@65.8%`、`snipe 563@97.5%`、`firestorm 15`（`eff=5`），死电珠 `71→27 (-62%)`、死爆珠 `342→82 (-76%)`、孤咒 `87→11 (-87%)`；`measure-point audit=pass`（`H=35.4/S=1.52`）、`floor` 中位 `12.41`（极差 `33.07pt`、`arR=26.64%`）、与 `V3-DIV-LES-P2` 最近邻 JSD `0.0319→0.0383`、`27/27 seatKill=0`、⑦b `ΔOK=0/Δshort=0`、`rebuild-map 105 PASS / 0 FAIL`（1187 行）。注：同批候选 `ARM-Z0P38-V5` 虽过 `2P 97.47%/55.63%`，但 `promote --dry` 阻断 **`场A 还手 6.0% < 20%`**（且 `场B=0.00`、`零出手局 20%`），按硬闸弃用未入池；退役 `V3-D1221-BEAM.json` 已按 `AGENTS §24` 隔离仓外。

- **12-25 15:35 「1 换 2」`V3-D1221-EFF3 + V3-D1221-P4CH → ARM-EFF3-V4[soft]`（`28→27`，`hard14/soft13`，`poolSig=dfdc5de24145`，`fam=28`）**：`ARM-EFF3-V4.bak` 经 `promote --dry rc=0`（8/8 功能角色全覆盖 `G_role=5.04`、`G=6.98/7.80`、4/4 大类、最大单卡 `32.1%/32.3%`、`G4 41.3%/47.7%`、`G5 1%/0%`、`场B 1.69/局 100%`）；`2P 97.81%/66.25% PASS`（0 落后）；`fx-pool1225a` `eff=9`（`bigT 97.6%`/`taunt 96.4%`/`proto 103.6%`/`tank 91.5%`/`sword 70.4%`/`snipe 87.0%`/`cannon 76.2%`/`drain`/`ring L2.76/d6.8%`）、`holo 489→51 (+1%)`、孤咒 `64→14 (-78%)`、死电珠 `0/0`、`floor` 中位 `60.48`（极差 `16.00pt`、`arR=64.07%`）、与 `V3-W2R4` 最近邻 JSD `0.0330→0.0421`、`27/27 seatKill=0`、`arenaOverBand 23→21`、`pool-add --audit bad=[]`、`audit-register-coverage` 全绿、`rebuild-map 105 PASS / 0 FAIL`（1186 行）。⑦b `OK 42 / 缺口 40`（`ΔOK=0, Δshort=+1`，仅 `soft:miniT` 从 `2/4→1/4`，零项 OK 掉线）。注：阶梯 `diff-ladder`（D234 ⑮）留待 `BEAM-V3` / `Z0P38-V5` 入池后统一跑 `--preset=full` 刷新；退役 raw 已按 `AGENTS §24` 隔离仓外。

- **12-25 15:10 「1 换 2」`V3-PRO2 + V3-MX8R2 → ARM-PRO2-V2[hard]`（`29→28`，`hard14/soft14`，`poolSig=c668319afecc`，`fam=28`）**：`pool-batch-swap` 一条龙一次全绿。`ARM-PRO2-V2`：`promote --dry rc=0`（**`G4 0%/0%`、`G5 0%/0%`、反制期望损失 `0.0%/0.0%`**、`2P 98.63%/80.00% PASS` 0 落后 17/20 满分、广度 `4.21/5.54`、座位极差 `6pt`、`场B 0.93/局 100%`）；`fx-pool1225a` `railgun 38(100%)`、`bigT 136(62.9%)`、`tank 80(91.3%)`、`ring 64(L2.13/d46.7%✓)`、死电珠 `180→12`（`-93%`）、孤咒 `39→13`、`holo 137→44`；`floor` 中位 `59.24`（极差 `14.65pt`）、`arR=60.55%`、`28/28 seatKill=0`、**⑦b `OK 40→42 / 缺口 41→39`（`ΔOK=+2, Δshort=-3`：`hard:ring` 与 `hard:tank` 双双转 OK `7/7`）**。注：退役 raw（`V3-PRO2.json`/`V3-MX8R2.json`）已按 `AGENTS §24` 隔离仓外；`fast` 阶梯提示 `pool3:multi:hard→reg=2.55σ`，留待收口轮补跑 `--preset=full` 固实；`ARM-PRO2-V2.bak` 已 git 跟踪。

- **12-25 14:20 新增 `ARM-TR21225-P3[hard]` 入池（`28→29`，`hard15/soft14`，`poolSig=90aaeee5a6a6`）**：自 `V3-AR15F` 经 `V3-TR21225` 再两轮续训（`P2` 加重来伤/`isFix`/`curse:-0.25`，`P3` 专修 2P `breakdef 0→100` / `reflecttank 27.5→98.8` / `defreflectgun 15→100`）。`fx-pool1225a` **`transfer 251(59.4%✓)`（`hard:transfer 1→2`）**、**`railgun 211(82.0%✓)`（`5→6`）**、**`tank 817(74.8%✓)`（`6→7`）**、**`firestorm 19`（`4→5`）**、`sword 1678(80.1%✓)`、`snipe 1428(89.0%✓)`、`bigT 11(116.4%)`、孤咒 `21`（落地 `85%`）、死电珠 `e125`、广度 `6.66/6.47`（6/8 角色）、珠经济 `8/13` 闭环、`G4 11.7/27%`、`G5 0/0%`、`2P 96.13%` 入池闸 PASS（仅 `beadburst 48.8%` 落后 1 格）、`seatKill=0`（29/29）、`measure-point audit=pass`（`H=62.5/S=1.92`）、`floor` 中位 `47.84`（极差 `14.36pt`）、`NN2 JSD=0.1267`、`fast` 阶梯 16/16 正序分离 **`≥4.10σ`**。注：⑦b `ΔOK=0/Δshort=+1` 仅因 `hard n:14→15` 使 `T2=⌈n/2⌉:7→8`（`bigT 4/7→4/8`），零项 OK 掉线。`ARM-TR21225-P3.bak` 已按仓规 git 跟踪；另试 `ARM-AR15F-V4`（集火+防御，继承 `breakdef=0%` 未过 2P）、`ARM-AR15F-V5`（`G=2.44<3` 阻断）、`ARM-MX8R2-V2`（`railgun=18` 未到 20 / `e180`）均未入池。

- **12-25 午后原地换代 `V3-CMB-9101 → ARM-CMB9101-V4[soft]`（28 枚不变 `hard14/soft14`，`poolSig=662e2b0c5c72`）**：不改蓄能阈值、不罚 `charge#elec`，叠兼容 bug 修复 + `lrDecay=cosine/wd/logitL2/minibatchKlStop` 续训。`fx-pool1225a` 胜率 `62.0%→74.8%`、死电珠 **`341→0`（`420/424`，`-100%`）**、`railgun 79(79.7%)→420(88.3%)`、`cannon 33(68.6%✓)`、`tank 50(96.0%✓)`、`ring 2604(L5.51/d1.7%)`、珠经济自对局 `3/3` 闭环 ✓、`floor` 中位 `26.0→81.54`（极差 `10.79pt`）、2P `98.00%/73.75% PASS`（0 落后）、`seatKill=0`（28/28）、`whatif/⑦b ΔOK=0/Δshort=0`、`arenaOverBand 23→22`、`fast` 阶梯 16/16 正序分离 `≥3.96σ`、离保留池最近邻 JSD `0.0481→0.0998`（翻倍）。注：独立 `promote --dry` 全绿（`G 3.12/3.81`、`G4 4.3%/12.3%`、`G5 1%/0%`）；`measure-point` 内联 `audit` 的 `breadthProfile` 噪声踩到 `G=2.9844`（差 `0.0156`）故 `promote.tsv` 如实留记 `block breadth-multi`。另：`ARM-CMB9101-V4.bak` 与 `ARM-CS2-RESCUE.bak`（`CS2-PURE` 救活臂，图上 `audit=pass`，因 `seatKill=2` 未入池，续训臂 `ARM-CS2-R2` 因龟缩 `G=2.98/E=71%/G4=64%` 弃用）均已按仓规 git 跟踪；`build-unified.mjs` 与 `proj-tsne.mjs` 改原子写（`.tmp` + `renameSync`）规避 Windows `errno -4094` 文件锁竞争；`V3-CMB-9101.json` 已按 `AGENTS §24` 隔离至仓外。

- **12-25 10:35 图账清理**：按用户裁定合并冷启动外岛家族 **`fam28` → `fam23`**（`2.0 obs6 零先验冷启（12-10→25）`，22+9=31 枚）；移除 5 枚纯随机启动根 `CANON-RAND-s3001..s3005`（同步清理 `registry`/`lineage`/10 张伴生表，`1186→1181` 行），将 8 枚首个训练子代（`CS1/CS2/CS3/CS6/CS7/CS8/CS9/CS10`）重挂为 `root`（`CS4-FIELDA` 仍挂 `CS1-AGGRO`）；旧 `.bak` 留盘不动。同步补齐 `README.md` 第 5 行家族号 `27`。
- **入池判据（用户 04:0x 授权自主裁定）**：CS8 三关全绿（promote --dry 0 阻断 ‖ 2P 97.71/最差 82.86、入池闸 PASS 无结构零 ‖ seatKill=0 两 seed 增量 0 回归）+ 离池 0.0807（现役第二孤）+ 六粒 shortR **0.690±0.038 定 hard** ⇒ 入池后 **14/14 带衡**。理由挂 **12-16 主目标=多样性**、覆盖只作"不退化"约束（⑦b base=HEAD ΔOK 0/Δshort −1）——修偏斜那格（hard:transfer 1:7）CS8 没兑现，如实记为 diversity/parity 件而非缺陷件。
- **CS9-HUMANX4C 归档**（同配方第三起点 s3004/seed 3109）：**双红**——promote 阻断 2 项（G[long] 有效技能 2.54<3 广度坍缩 ‖ 行为门 G4[long] 无一可破）+ 2P 入池闸 BLOCK（成片落后 3 格 baguaspam/tankline/beadburst）。`promote.tsv` 行记 `block`，读数件全测进页。三起点 shortR −0.131/0.690/0.779 ⇒ **带不住配方实锤（三点样本，两 hard 一 soft）**；配方过门率 2/3。
- **链子首跑即抓漏轨**：CS8 走 `pool-batch-swap` 全链，⑧ `audit-register-coverage` 以 exit 7 拦住"registry active 但权重未 git 跟踪"（CANON-RAND-s3004，CS9 烘焙时漏 `add -f`）——v2.4.17 修掉的可选 `--stage-packs` 依赖这回由硬闸接管；补轨后 ⑨⑩ 手工续跑（bundle epirus297、probe-pool 机线 OK、rebuild 1185 行 0 FAIL、viewer 按 bake-flags 重烘）。

## v2.4.17 — 12-25 夜（冷启动外岛首枚入池 `CS7-HUMANX4[soft]`：26→27 `hard13/soft14` ‖ 离池 0.0989>P90 ‖ ⑦b ΔOK **+1**（`soft:cannon 3→4` 转正；④c 预演另报的 `miniT` 翻面实测掉线：CS7 uses=18<20）‖ `fx-pool1225a` ‖ `epirus296`）

- **外岛入池（用户 01:0x 批准线，`FINDING-2026-12-24-night-env-skew-and-gaps.md` §九）**：`CANON-RAND-s3001` 随机根 → 9000 局 PPO，宽桌仅把人席替身 2→4（`human:rule×2+human:legacy×2`）——**假设证实**：CS2 的 `long 攒钱+反弹 51.5/48` 杀刀被压到 15.5/13.5/17/18（全 <20），广度不塌（并集 22/30、有效票 6 张含 transfer/cannon）。promote --dry 0 阻断 ‖ 2P 98.71%/79.29% PASS ‖ 链 ③④⑤⑥⑦⑦b 全绿（⑦b 实测 **ΔOK +1/Δshort −1**，与 ④c 预演逐格吻合——预演工具上线第二跑即命中真值）。
- **链缺陷修复（同笔）**：`pool-batch-swap` 的权重暂存原先挂在可选旗标 `--stage-packs` 上——不带它跑到 ⑧ `audit-register-coverage` 必判"registry active 而 git 未跟踪"红停（CS7 首跑实测撞上，池表已写、⑨⑩ 未跑，手工补完全链）。现暂存改为**有新增即默认执行**。
- 在册偏斜更新：`transfer` 有效票 hard1:soft7（入池前 1:6）——soft 侧更厚，hard 侧的 transfer 腿仍等 TR 系列（`V3-TR21225.bak` 留档在案，解锁条件=第五枚非母女 proto 载体，见 HANDOFF §三）。
- 池 **27 枚 `hard 13 / soft 14`**（仍"两带数量接近"），全 `v:92/obs6/hid2=64/bagFix=1/seqOutV2=1`；invited 仍只 P18HP。

## v2.4.16 — 12-25 夜（咒桌 A 档落地 `fx-pool1224a→fx-pool1225a`：观察层脚本 12→13 补 `protomine`，136→144 格 ‖ 反应族强度 combos 2→4 ‖ 冷启动外岛首账：两臂实测离池 0.127–0.131 > P90=0.078，外岛可达坐实）

- **咒桌 A 档（用户 01:0x 批准，`PROPOSAL-2026-12-25-react-curse-dose.md`）**：实施时修正提案自身一处口径错——近空门住在 **Stage-1 观察层**（uses/perCast 全从普查格来），原提案"STRATA.react n5→8"只动 Stage-2。实际改动=①fixtures.tsv 观察层补 `protomine`（咒/雷双挂源，12→13 脚本）②STRATA.react combos 2→4（纯咒桌×2）。单枚冒烟自证 **136 旧格逐字不变、只增 8 新格**（格种子不含脚本身份⇒换代零扰动）；全池 Stage-1/2 重扫 `26/26 fail=0`（旧代 JSON 先备份 `pool1224/`）。**验收是干净阴性**：T4 逐枚 uses/cov **零枚移动**、分带 OK 39/缺口 43 与 1224 代逐字相同——purify/rod 近空门卡 **3 ジ 可付性 + 行为**，不是咒格数量帽（与 12-24 普查预测一致）；A 档实际收益=反应族强度层样本翻倍 + 未来用家的咒/雷环境在场。§155.5 语义不动（T4 仍不设覆盖目标）。
- **冷启动外岛线（用户 01:0x 批准"接着做"）**：新随机根 `CANON-RAND-s3001/s3002`（`make-canon-init`，与在册 s2 同构 obs6/hid2=64/19681）→ 两臂 9000 局纯 PPO（不经 v7 教师，避 12-18 B5"教师把包拽回池"）：
  - **`CS1-AGGRO`**（宽桌+shaping）：离池最近邻 **0.1310**（>P90 .0781，全场最孤）‖ 4N 短程胜率 62% ‖ **promote 阻断 2 项**：场A 还手 0.5%<20（围殴只攒钱）+ G(multi) 2.98<3；G4/G5 全过大余量。**仍可训**（selftest3 全绿 可分辨 6809）⇒ 修法臂 `CS4-FIELDA`（围殴反弹桌 + pierceW/dmgW，CMB9 系在册药方）在跑。
  - **`CS2-PURE`**（无 shaping）：离池 **0.1266** ‖ promote --dry **0 阻断** ‖ 2P **98.71/79.29 PASS** ‖ 六粒聚合 shortR −0.018（soft 中段）‖ 带票 miniT/sword/proto/cannon——④c 预演判 **ΔOK +1**（`soft:cannon 3→4` 转正，今晚第一个正向翻格）。**但人席闸拦下**：`long 攒钱+反弹 51.5/48` 两批同号杀刀 ⇒ 链停在写表前（`pool-members.tsv` 未动，正门如设计工作）。续训修刀被入口闸拒——**CS2 已梯度饱和**（selftest3 腿C rel 4.5e-2、可分辨 <60，与退役件"不可训"同类；训练侧诊断不构成池判断，§32）⇒ 改从干净根重训 `CS3-ISLAND`（宽桌∪人席修正桌合一）在跑。
  - **在册新事实**：9000 局宽桌 PPO 把包训到能打赢人类替身 ≈50% 的同时**自己饱和了**——"外岛可达"与"外岛可训修"不能靠同一条大剂量臂，修刀臂必须从欠饱和起点出发（根或低局数早期快照）。
- **④c 实弹首跑兑现**：`pool-batch-swap` 对新 add 自动预演，预测 `cannon short→OK / ΔOK +1` 与人席拦停同链完成（预测段与正门各就各位）；`--retire=` 空参传参形状正常。
- 两臂与根进图（fam28 冷启动外岛线；根按 `parent=-/parentSrc=root` 先例），`unified.tsv +2`。


## v2.4.15 — 12-25 夜（零例外 1 换 1 去重 `M1B→V3-CMB-9101[soft]` ‖ 图读数小账清零：g2 五枚回填 · soup 边六节点进图 · Z0 父边纠标 · CMN2 promote 补行 ‖ 换池预演进链 ④c ‖ `hard13/soft13` · `fx-pool1224a` ‖ `epirus295`）

- **Wave B 换人（`poolSig=698da7b91b20`，`fp=7da4f9a6`，`fx-pool1224a` 不变）**：退 **`V3-Q1221-M1B`**（与 `V3-D1221-CMN2` 离池 JSD **0.0070** 母女对、soft 零独票）、进 **`V3-CMB-9101[soft]`**（v3 迁移线 fam26；离池最近邻 `MX8R2` 仅 **0.0690**/次近 0.0832＝可用件最孤；`measure-point --audit pass —`；6 seedBase 聚合 `shortR=0.245`，比 M1B 的 `0.278` 低一档 ⇒ 远离 `Z0-P38R5` 的 20pt seatKill 悬崖）。全链绿：⑦b **ΔOK 0/Δshort 0**、人席 26×1 对 0 新增回归、`--audit bad=[]`（invited 仍只 `V3-HL-P18HP-s7` 一枚）、`skill-report` 26/26 同代、退役 raw 按 §24 隔离 `cleanup-2026-12-24-retire\`。如实记代价：`soft:mine` 有效票 2→1（该格本 2/4 短、训练面在册判负 §四、不构成整池清零）。
- **图的读数小账（用户 12-24 23:5x 点名"未测是测了没写还是没测"）——判词：测了没写入；已修，池内审计缺漏 11→0**：
  - **长程广度 g2**：`unified.tsv` 里 5 枚现役（LES-P2/LEW-P1/P18HP/COMBO5K-P2/ECO3-MIR-P3）g2 空＝页上"长程广度未测"；`feasibility.tsv` okLong 全有值、P18HP 的 failsLong 还带着当年原文"G 2.58<3" ⇒ 当年量过、旧代 bake 链没传数值列。用在册同尺（`feas.mjs --allLong=1` 的 G 列）重跑回填：**LES-P2 5.99 / LEW-P1 6.4 / P18HP 2.58（与旧账逐字吻合＝复算自证）/ COMBO5K-P2 8.45 / ECO3-MIR-P3 4.16**；stage2 强度层查过不缺。`rebuild-map` 两遍均 `105 PASS / 0 FAIL`。
  - **lineage 边**：4 枚在池 fuse 件（`AR13F/AR15F/D1H1F/D1M1F`）缺第二父边——根因＝第二父节点从未进图，add-point 解析不到 ⇒ 静默只落单父。按正路烘焙 6 枚中间件进图（`V3-AR12/V3-AR13/V3-AR10/V3-AR15/V3-D1H1/V3-D1M1`，`unified.tsv 1166→1172` 行）后补 `parentSrc/parentOf2/parentSrc2=soup` 边（CMBS 行当模板——白班先烘了 CMB13 所以它一直干净）。
  - **真错标 1 枚**：`V3-Z0-P38R5` 父边写成祖辈 `V3-Z0-P38M`，sidecar `meta.up` 与 hotstartFrom `fb2f56cf7d9f` 双双实证真父是 **`V3-Z0-P38R3`** ⇒ 三列纠正。
  - **量具 bug**：`pipeline-audit` 假父检查只豁免 `parentSrc=soup`，漏了在册域值 `distill-v3`（lineage 20 行在用；迁移件 hotstartFrom 是工具内存中间值，永不可图上解析，按名父边是其诚实形态）⇒ 5 枚迁移件被误报"假父嫌疑"、全池 11 枚"缺漏"里过半是它。已修豁免集。
  - **`promote.tsv` 缺行**：`V3-D1221-CMN2` 整行不在（12-24 v2.4.12/13 换代没走带审计的链）——按链同款 measure-point `--reuse --audit` 补印（pass/—）。
- **换池预演进链（PLAN-2026-12-24 §五.3 兑现）**：`tools/gap-lib.mjs` 从证据目录提升进产线（`pool-skill-coverage` 当时反向依赖 `docs/research/evidence-2026-12-21-night-p0/`，§3 一份实现的正主归位；证据目录留转发垫片保历史脚本可复跑）；新增 **`tools/pool-swap-whatif.mjs`**——写表**前**用同一把尺预测"摘一补一后哪些带×键翻 OK→short"（ΔOK<0 exit 3），接进 `pool-batch-swap` ④c（仅增量模式；`--allow-coverage-drop` 连它一起绕）。上线即抓到旧预演漏判：`AR14F→hard` 真伤是 `hard:armor/firestorm` 覆盖格 4→3 翻 short（LOO 看不见——摘带后门槛随 n=12 降；"摘一枚"与"摘一补一"是两个问题）。
- **训练侧读数（两条口径的验收，详见 `FINDING-2026-12-24-night-env-skew-and-gaps.md`）**：
  - **净化（环境对策给环境）= 训练面阴性收口**：`V3-PUC1224.bak`（PUR4 同 seed 单变量 + `--ecoMix=0.4 --ecoPreset=curseChaos`）Stage-1 `purify uses=0` < PUR4=1 < v2 母本 5 < 现役 LEW-P1 15——训练桌加咒不改变收敛策略；机会分母普查（贴符桌窗口 0.47–0.57/局、LEW-P1 取窗率 74–83%）证明"会用低"是**考卷窗口上限≈20 卡在 uses≥20 线上**＋3 ジ affordability，不是策略弃窗。按 §155.5 不再投 PPO 臂；"反应族加咒桌剂量"（`fx-pool1225a` 夹具换代）留用户点头。
  - **transfer 带偏（用户 23:5x 点名）= 机制阳性/入池否决**：`V3-TRI1225.bak`（supfit-gd 双教师注入：AR15F ← CMBS，`--teacher2keys=transfer --rareOnly=transfer`）transfer **cov73/uses949/rate44.2 过线**，同 seed 镜像 `V3-TR01225.bak` 零出手（教师因果干净）；但 120-step 自蒸馏磨掉母本 railgun/proto 票（镜像同损），whatif 判 `AR15F→TR-I` **ΔOK=−1**（`hard:proto 4→3` 翻格）⇒ **留档不入池**；下一腿=多教师保护或换 proto 厚母本（先跑 ④c 预演再开臂）。
- **难度阶梯全量重跑（8 组 × 8 seed × 1000 局，`fx-pool1224a`，`--write-claims` 自动同步 sig）**：16/16 相邻对正序分离且 **≥9.6σ**（最窄 `2P long reg→spar 9.6σ`；最宽 `5P long hard→reg 43.29σ`）——名册换代后在册账与新 poolSig 同代。
- **事故披露**：本夜 23:33 误跑一次**非 --dry** `promote-champion`（AR14F 真实写入 `js/bundled-champion-3p.js`+`index.html`），2 分钟内发现并 `git checkout` 复原、零残留——`--dry` 不是 promote-champion 默认，预检类命令一律显式点名（已写 FINDING §七）。
- **产物点名（D82）**：本夜新落盘 `V3-PUC1224.bak`, `V3-TRI1225.bak`, `V3-TR01225.bak`, `V3-TR21225.bak`（TR-II 多教师臂，见 FINDING §五） ‖ 冷启动线 `CANON-RAND-s3001.bak`, `CANON-RAND-s3002.bak`, `CS1-AGGRO.bak`, `CS2-PURE.bak`, `CS3-ISLAND.bak`, `CS4-FIELDA.bak`, `CS5-FUSE.bak`, `CS6-ISLAND2.bak`, `CS7-HUMANX4.bak`（外岛七臂+两根，见 FINDING §九）；12-24 白班训练、本夜进图补边的中间件 `V3-AR10.bak`, `V3-AR12.bak`, `V3-AR13.bak`, `V3-AR15.bak`, `V3-D1H1.bak`, `V3-D1M1.bak`；`pack-fuse`/`pack-soup` 补 sidecar 落盘（今后新产物 `.bak`+`.bak.meta.json` 两半齐），在池 5 枚 fuse 件已从包头 `EPIRUS_CHAMPION_3P_META` 机械补建 sidecar（`meta-sidecar-from-header.mjs`，零编造）。


## v2.4.14 — 12-24（2换3 配平 `hard13/soft13`：退`W2`/`MX8`/`MINE-H5-P1`，进`V3-W2R4[soft]`/`V3-MX8R2[hard]`；换带`D1F1`/`EFF3`；26/26 `seatKill=0`，但仍留1枚既有 `invited=1/block` · 全阶梯 ≥10.01σ · `fx-pool1224a` ‖ `epirus294`）
- **12-24 晚 · 地图新包“当选键/跨环境技能未测”修复（不改池成员）**：10枚v3新点缺 `MxC/MxCL/MxSkE/MxSkU`，staging连 `<id>-mx.json` 都没有（不是落盘丢值）；唯一能整段跳过 mixedfix 的是 measure-point `--skip-mx`。已用 `measure-point --reuse --no-add --skip-proj` 仅补各枚缺失的 mixedfix（其他 exam/ruler/feas 全复用；W2R4 8.7s、其余9枚合计80.3s），把10枚四列写回 `unified.tsv` 并重烘图。防回归：`pool-add --audit` 新 `mxMissing/mxMissingIds` 纳入 exitCode，D234断言必须0；`pool-batch-swap` 明确拒绝 `--skip-mx`。补测值：W2R 0.2202/0.1615/21/18、W2R3 0.2313/0.1592/22/20、W2R3F 0.2629/0.0955/21/20、MX8C 0.3142/0.3078/17/15、MX8CF 0.3263/0.3064/16/16、MX8C2 0.3171/0.3438/16/14、AR15C 0.3279/0.2696/15/13、W2R4 0.1880/0.1808/21/18、MX8C2F 0.3586/0.2942/18/14、MX8R2 0.2333/0.2019/16/14（MxC/MxCL/MxSkU/MxSkE）。
- **无新增 seatKill 例外的 2 换 3 配平（`poolSig=84a260acfa17`，`fp=7da4f9a6`，`fx-pool1224a` 不变）**：
  - 退 **`V3-Q1221-W2`**（最后 1 张 `invite/seatKill=1`）、**`V3-D1221-MX8`**（全池 #1 死电珠 `47/765`）、**`V3-MINE-H5-P1`**（死电珠 `0/67`、`multi 重火力+反弹 69.0%`、严格子集）；
  - 进 **`V3-W2R4[soft]`**（`V3-W2R` 续训 4500 局，`5:long@6 + deepsaver×2 + pierceW=0.08`：`measure-point --audit pass —`，`G(multi)=6.61 / G(long)=8.21`，反退化 `30.2%/32.7%`，`2P 98.41%/71.25% PASS` 落后 0 格 16/20 满分，`long 攒钱+反弹 32/32→15.5/14.0`，`seatKill=0` 共线 `+4.9pt`，`eff=9` 全保 `W2` 8 票并新增 `proto`，`cur=0/3`，`bead=0/11`，`floor=21.52/极差21.25`，与 `EFF3` JSD `0.0215→0.0263`）；
  - 进 **`V3-MX8R2[hard]`**（`MX8` 续训 5000 局，**去掉 `charge#elec:-0.35` 负罚**，改用 **`lamF=0 + lamExp=0.60 + beadSpendW=0.20 + pierceW=0.20 + ecoMix=0.35`**：`measure-point --audit pass —`，**`G4 9.7%/8.7% PASS`、`G5 10%/5% PASS`**，`2P 94.75%/45.00% PASS` 落后 0 格，`seatKill=0` 共线 `soft +0.2pt / hard +2.9pt`，**`floor=45.24/极差17.37`** 超 `CMBS 44.32`，死电珠 `47/765→16/159 (-79%)`，保住 **`railgun=16 (75%)`**，`eff=4 [bigT,sword,snipe,cannon]`、`cannon=381/63.9%`）；
  - 换带：**`V3-D1F1`** `soft→hard`（`floor=98.5/arR=0.95`）、**`V3-D1221-EFF3`** `hard→soft`（`floor=46.8`，`hard` 内零独票，配平 `hard 13 / soft 13` 且保持 **`26/26 seatKill=0`**）。
  - 旧 3 枚 `skill-report` raw 已按 `AGENTS §24` 隔离至 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-24-retire\`。
- **电磁炮（`railgun`）消失根因定位与配方修正**：在 `MX8` 线上 `spent === railgun`（每一颗花掉的电珠几乎 100% 打成电磁炮）；此前 `charge#elec:-0.35 + lamF=0.3 + lamExp=0.8` 把蓄能本身一刀砍没（`765→18`），顺带阉割了 `railgun`（`47→3`）。去掉 `charge#elec` 负罚、改用 `lamF=0 + lamExp=0.60 + beadSpendW=0.20`（参考 `V3-AR2` 闭环配方）后，`V3-MX8R2` 同时保住了 `railgun=16`、砍掉 `-79%` 死电珠并刷爆 `G4/G5/人席`。
- **补刷新发现并显式留痕**：`pool-add --refresh` 将 `V3-HL-P18HP-s7` 从 `12-20` 的过期 `pass` 如实刷回 **`block`**（`G(long)=2.58<3`，非ジ单卡 `ring 69.3%`）。经用户 `20:20` 显式授权标记 **`invited=1`** 暂留 `soft` 作双闭环极端滚环风格陪练（电珠 `72/86`、爆珠 `5/5`、天火 `66/90` 零空爆、抗滚环 `long 2P–8P = 10/10/9/8`、`win 61.6%`、`seatKill=0`）。
- **管线修复与代表节点进图**：修复 `tools/p2-baselines.mjs` `loadPool2P(path, { expectedPoolSig })` 与 `tools/pool-batch-swap.mjs` 落盘前校验 `stageDist` 签名误撞旧池表的 bug；新增 7 枚失败/中间节点进图并 `git add -f`（`V3-W2R`, `V3-W2R3`, `V3-W2R3F`, `V3-MX8C`, `V3-MX8CF`, `V3-MX8C2`, `V3-AR15C`），叠加 `V3-W2R4`、`V3-MX8C2F`、`V3-MX8R2` 共 10 枚新节点（`unified.tsv: 1156 → 1166` 行，`105 PASS / 0 FAIL`）。
- **阶梯 `diff-ladder` 刷新全仓最宽纪录（8 组 × 8 seed × 1000 局，`fx-pool1224a`）**：全部 16/16 相邻对正序分离且 **≥10.01σ**（`10.01σ–27.96σ`，上版 `5.33σ`）——`2P multi` `10.70±0.58 / 7.60±0.73`、`2P long` `9.70±0.62 / 8.77±0.38`、`3P multi` `11.24±0.52 / 10.72±1.07`、`3P long` `10.40±0.70 / 15.61±0.61`、`5P multi` `10.51±0.50 / 9.41±0.53`、`5P long` `10.41±0.37 / 13.80±0.74`、`8P multi` `5.99±0.40 / 7.15±0.54`、`8P long` `3.80±0.24 / 10.09±0.43`。
- **全链验收与产物点名（D82）**：`audit-register-coverage` 全绿（101 枚带 `fp`）、`check-canonical-seat` 通过（26 × 1 对）、`pool-add --audit` `bad=[]`、`skill-report.html`（26 枚，`missing=0, stage2Missing=0`）、`build-pool-bundle --split --ver=epirus294`、`rebuild-map`（`1166` 行，`105 PASS / 0 FAIL`）。本轮试验产物：`V3-W2R.bak`, `V3-W2R2.bak`, `V3-W2R3.bak`, `V3-W2R3F.bak`, `V3-W2R4.bak`, `V3-W2RF.bak`, `V3-W2RF7.bak`, `V3-MX8C.bak`, `V3-MX8C2.bak`, `V3-MX8C2F.bak`, `V3-MX8C3.bak`, `V3-MX8C3F.bak`, `V3-MX8C4.bak`, `V3-MX8C4F.bak`, `V3-MX8CF.bak`, `V3-MX8R1.bak`, `V3-MX8R2.bak`, `V3-MX8R3.bak`, `V3-MX8RF.bak`, `V3-AR15C.bak`。

- **12-24 晚 · lead复核纠偏（只改审计口径/工具，不改池成员）**：
  - 撤回“零例外”表述：现池仍有 `V3-HL-P18HP-s7` 一枚用户授权 `invited=1 / promote=block` 的极端滚环陪练（`seatKill=0`）。`pool-add --audit` 新增 `invited / invitedBlocked / invitedSeatKilled` 三字段并纳入 D234 断言/摘要；`bad=[]` 仅指自动成员，不再能读成“全池无伤”。
  - 新增只读 `tools/pool-skill-coverage.mjs`（复用 `gap-lib` 同一口径）：按 T1=⌈2n/3⌉/T2=⌈n/2⌉/T3=⌈n/4⌉/T4=1 报出全池分带×技能 OK/short 并支持 `--base=<rev> --fail-on-drop`。同口径回算：v2.4.11 OK38/缺口41 → v2.4.12 41/37 → v2.4.13 40/40 → v2.4.14 **39/43**，比峰值回吐2项OK/多6缺口；本轮保留池不动，先把它变成后续 batch 的显式退步闸（用户明确接受才可 `--allow-coverage-drop`）。
  - 批处理补上人工断点：新增 `tools/sync-ladder-claims.mjs` 从 `pool-ladder-batch` summary 现算 `sigOf(DIFF_TIERS)` 并写回 `LADDER_CLAIM` 的 sig/modes/source；`pool-ladder-batch --write-claims`、`pool-batch-swap` 默认调用它再跑门，不再要求手改claims才过D234。另修 `pool-skill-report` 的 pinned 注释与 REAL_RULE 文本。二轮（用户令重点省重复工作、不重复并行）：**不再提出外层并发**——单枚 `measure-point` 内的 `runPool(JOBS)` 已是唯一并行层，多枚仍按序提交；新增 `scratch/batch-measure/<id>.wid` 权重缓存戳，上一轮在本阶段失败/中断后同一 spec 重跑会按同 wid 自动给 `measure-point --reuse`，复用已完成 exam/ruler/feas/audit staging 文件，不同 wid 同名拒绝；删除 measure-point 末枚 `--bake`（此前它做一遍整图+shot，第⑨步 rebuild-map 又做一遍）；**整表投影也合并为一次**：`pool-batch-swap` 的逐枚 measure-point 加 `--skip-proj`，全部 add-point 完只调一次 `champion-map/pipeline/project-batch.mjs` 对最终 unified 全表跑 t-SNE，把全局投影列写回 unified/projections（版本独立列仍由 rebuild-map 回填）。临时副本模拟空投影行后恢复五个坐标与逐枚现状完全一致，当前全表dry也是0格变化；不再每枚重复拟合全表（约24s/枚）。首次多枚仍需各自做 exam/ruler/audit（内部已并行，不叠加）；不再为了快而并发超卖。
  - 已隔离今日6个未跟踪中间 `seat-raw` 到仓外 `cleanup-2026-12-24-intermediate-seat-raw`；本轮只读审计的临时脚本留在 `scratch/_audit_*`（ignored）。定向验证：D234、D216、D205 通过，`pool-skill-coverage --base=HEAD --fail-on-drop` ΔOK0/Δshort0。

- **12-24 晚 · 按训练范式重整fam23–26（新增 fam27；不改池/权重）**：fam24 49→36（留35 ppo-zpen+1枚 zpen×zpen soup CMBS），fam23 22枚零先验路线保留并延标签到12-23、fam24延到12-23，fam25 21枚（全eff2p）不动，fam26 32→29（新3枚升级件移出，回原12-20迁移线），新fam27=16枚 PPO-base续训/融合（8 base+5 soup+3枚升级件；含新增池件 `V3-AR13F`/`V3-AR2`/`V3-AR15F`/`V3-D1F1`/`V3-W2R4`/`V3-MX8R2`）。`reclassify-family --plan=docs/research/evidence-2026-12-24-family-paradigm/family-plan.tsv --write`；重建图见FINDING-2026-12-24-family-paradigm-reclassify.md。

- **12-24 晚 · 家族名缩短**：用户反馈地图左栏过长；仅改12个≥31字符家族标签（共548行记录，含旧1.8共享标签），全部压到 ≤29字符；最长fam27 48→21（`PPO-base·续训与融合（12-24）`），fam24→`PPO·位次/零威胁纠偏（12-13→23）`，fam25→`PPO·技能提效与2P多风格（12-14→21）`，fam26→`v3·obs6 迁移线（12-20）`。成员归属不变；family-classifier改短词includes匹配并selftest通过。详见`docs/research/FINDING-2026-12-24-family-short-labels.md`。

## v2.4.13 — 12-24（纯退`MIN2`消孪生 + 3组原地升级：`HP-ARM-SOUP→D1H1F` / `FS-CLEAN→D1F1` / `M2C→D1M1F`；27枚 `hard13/soft14` · `fx-pool1224a` ‖ `epirus293`）
- **零例外池更新（`poolSig=0499be2550bf`，`fp=7da4f9a6`，`fx-pool1224a` 不变）**：纯退 `V3-MIN2`（保留 `V3-AR2`，消除全池最近孪生 `AR2↔MIN2 JSD=0.0024`）；原地升级 3 组——`hard` `V3-HP-ARM-SOUP → V3-D1H1F`（`0.5·HP-ARM-SOUP+0.5·D1H1`, `elecGained 291→24 (-92%)`, `arR=1.1105`, `floor=111.14/极差10.83`, `eff=4`, `ringSpam 0%/0%`, `2P 91.44%/26.25%`, 人席全14格 `≤9.0%`）、`soft` `V3-V2-FS-CLEAN → V3-D1F1`（`elecGained 82→0 (-100%)`, `curse 439/568`, `arR=0.9502`, `floor=98.54/极差12.92`, `ringSpam 0%/0%`, `2P 94.09%/20.00%`, 人席全14格 `≤12.0%`）、`soft` `V3-Q1221-M2C → V3-D1M1F`（`0.5·M2C+0.5·D1M1`, `elecGained 96→45 (-53%)`, `arR=0.2664`, `floor=35.85/极差18.55`, `eff=5` 保 `holo`, `2P 95.44%/43.75%`, 去母本 `NN=0.0769`）。旧 4 枚 `skill-report` raw 已按 `AGENTS §24` 挪仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-24-retire\`。
- **全链同步与验收**：`measure-point --audit` 三枚全 `pass —`；canonical `90210/90211` 人席表重跑 **0 新增回归**（`25/27` 为 `seatKill=0`，仅既有 `MX8`/`W2` 维持 `invited=1 / seatKill=1`）；`pool-2p-dist`（实测 24 枚未变成员成绩与 `v2.4.12` **逐位完全相等**）；因 `hard[:4]+soft[:1]` 未变，仅补测 3 枚新件 `Stage 1 + 2`（跳过 24 枚旧件）并重烘 `skill-report.html`（`27 枚, missing=0, stage2Missing=0`）；`audit-register-coverage` 全绿（99 枚带 `fp`）、`check-canonical-seat` 通过、`pool-add --audit` `bad=[]`、`build-pool-bundle --split --ver=epirus293`、`rebuild-map`（`1156` 行，`105 PASS / 0 FAIL`）。
- **阶梯 `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1224a`）**：全部 16/16 相邻对正序分离且 ≥5.33σ——`2P multi` `9.70±0.58 / 7.97±0.76`、`2P long` `9.52±0.56 / 7.06±0.56`、`3P multi` `7.16±0.53 / 9.04±0.69`、`3P long` `8.10±0.46 / 13.39±0.61`、`5P multi` `8.04±0.54 / 7.30±0.81`、`5P long` `8.49±0.68 / 12.61±0.69`、`8P multi` `3.55±0.33 / 4.60±0.77`、`8P long` `2.67±0.50 / 5.91±0.33`。
- **午后探索产物留痕（D82）**：`V3-D1F1.bak`, `V3-D1H1.bak`, `V3-D1H1F.bak`, `V3-D1M1.bak`, `V3-D1M1F.bak`, `V3-D1N1.bak`, `V3-D1P1.bak`, `V3-P4A.bak`, `V3-P4B.bak`, `V3-P4C.bak`, `V3-P4CD.bak`, `V3-P4CF.bak`, `V3-P4CF2.bak`, `V3-P4D.bak`, `V3-P4DE.bak`, `V3-P4DF.bak`, `V3-P4DF25.bak`, `V3-P4E.bak`, `V3-P4F.bak`, `V3-R5A.bak`, `V3-R5AF.bak`（其中 `P4CH` / `Z0-P38R5` 线均压出 `ringSpam 0%/0%` 但受限于 `long 刷反弹/攒钱+反弹` 人席与 `2P` 跷跷板；`COMBO5K-P2` 实测 `ringSpam 12.5%/35%`、`DIV-LEW-P1` 实测 `62.5%/40%` 且均 `selftest3` 红）。

## v2.4.12 — 12-24（3换3：退`CS-CMB`/`M4`/`H6B`，进`V3-AR13F`/`V3-AR2`/`V3-AR15F`；hard14/soft14 · 零新增invite/回归 · `fx-pool1224a` ‖ `epirus292`）
- **零例外 3 换 3 落池（`poolSig=126ee815c427`，`fp=7da4f9a6`）**：`soft` 退 `V3-D1221-CS-CMB` → 进 **`V3-AR13F`**（`0.4·CS-CMB+0.6·AR13`，`eff=8 [bigT,mine,tank,sword,snipe,cannon,miniT,ring]`, `union=19`, `2P 98.25%/82.50%`, `arR=0.1193`, `floor=11.32`, `seatKill=0`）；`hard` 退 `V3-Q1221-M4`（严格子集，保留 `V3-MIN2`）→ 进 **`V3-AR2`**（`MIN2` 续训，`eff=7 [railgun,proto,sword,snipe,drain,miniT,ring]`, `union=22`, `珠闭环 90.6% (598/660)`, `2P 98.69%/80.63%`, `arR=0.6583`, `floor=77.11`, `seatKill=0`）；`hard` 退 `V3-H6B` → 进 **`V3-AR15F`**（`0.5·H6B+0.5·AR15`，`eff=5 [railgun,proto,tank,sword,snipe]`, `union=21`, `elecGained -48%`, `2P 93.94%/2.50%`, `arR=0.5701`, `floor=39.76`, `seatKill=0`）。旧 3 枚 `skill-report` raw 已按 `AGENTS §24` 挪仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-24-retire\`。
- **全链同步与验收**：`measure-point --audit --bake` 三枚全 `pass —`；canonical `90210/90211` 人席表重跑 **0 新增回归**（`V3-AR13F/AR2/AR15F` 均 `seatKill=0`，仅既有 `V3-D1221-MX8`、`V3-Q1221-W2` 维持 `invited=1 / seatKill=1`）；`pool-2p-dist`（20 格 × 28 枚）、`arena-noise-floor`（接线自证最大偏差 `0.0046pt`）、`fixtures.tsv → fx-pool1224a`（`real-opponents=V3-AR15F,V3-AR2,V3-CMBS,V3-D1221-CMN2,V3-AR13F`）、全池 `28/28` Stage 1 + 3 枚 Stage 2 + `skill-report.html`（`missing=0, stage2Missing=0`）、`audit-register-coverage` 全绿、`check-canonical-seat` 通过、`pool-add --audit` `bad=[]`、`build-pool-bundle --split --ver=epirus292`、`rebuild-map`（`1153` 行，`105 PASS / 0 FAIL`）。
- **阶梯全面拉宽（8 组 × 8 seed × 1000 局，`fx-pool1224a`）**：全部 16/16 相邻对正序分离且 ≥8.51σ（其中 15/16 对较 `v2.4.11` 拉宽）——`2P multi` `9.35±0.89 / 8.65±1.02`、`2P long` `9.35±0.71 / 8.54±0.69`、`3P multi` `6.15±0.69 / 8.55±0.75`、`3P long` `7.76±0.88 / 12.82±0.66`、`5P multi` `6.71±0.56 / 7.00±0.67`、`5P long` `9.61±0.56 / 12.15±0.83`、`8P multi` `3.08±0.29 / 4.20±0.35`、`8P long` `3.95±0.29 / 6.09±0.24`。详见 [FINDING-2026-12-24-antiring-minit-cannon-and-bead-loop.md](docs/research/FINDING-2026-12-24-antiring-minit-cannon-and-bead-loop.md)。

## v2.4.11 — 12-23（2换2：退`LEW64-KIT`/`COMBO5K-M`，进`CMB15`/`R5`；hard14/soft14 · R5修掉M人席2格 · `fx-pool1223b` ‖ `epirus291`）
- **12-24 卫生修复与破环/闭环实验账（未改池）**：修 `tools/log-reading.mjs` 默认 AI 席位 `[1..5] → [1..8]`（`D216` 1/1，修复 8P 实机日志漏计 `玩家6/7/8`），同步 `README.md` 第 31 行至 `v2.4.11`。基于 `results/12.24` 9 局真人局与 `fx-pool1223b` 盘点跑完 4 波实验（`V3-AR1.bak`, `V3-AR2.bak`, `V3-AR3.bak`, `V3-AR4.bak`, `V3-AR5.bak`, `V3-AR6.bak`, `V3-AR7.bak`, `V3-AR8.bak`, `V3-AR9.bak`, `V3-AR10.bak`, `V3-AR11.bak`, `V3-AR12.bak`, `V3-AR13.bak`, `V3-AR14.bak`, `V3-AR15.bak`, `V3-AR13F.bak`, `V3-AR14F.bak`, `V3-AR15F.bak`, `V3-ARF.bak`, `V3-AR39.bak`, `V3-AR59.bak`, `V3-AR39B.bak`），发现 `V3-Z0-P38R5` 被单一 `B.pickRingSpam` 打出 `25%/25%`（`V3-AR3` 压到 `0%/0%`）；验证“去 `beadSpendW` + 纯负 `charge#elec` + 高 `lamExp`”可将 `H6B` 死珠降 `-65%`。产出 3 枚零阻断全绿待换候选：**`V3-AR13F`**（`eff=7`, `miniT 0.493✓ + cannon 65.8✓ + ring✓`, `2P 98.25%/82.50% PASS`, 人席 max `1.5%/1.0%`, `ringSpam 0%/0%`）、**`V3-AR2`**（`eff=7`, `G_eff=9.28`, `珠闭环 60%/90.4%✓`, `2P 98.69%/80.63% PASS`, 人席 max `3.5%/3.5%`）、**`V3-AR15F`**（`eff=5`, `elecGained -48%`, `2P PASS`, `ringSpam 0%/0%`）。详见 [FINDING-2026-12-24-antiring-minit-cannon-and-bead-loop.md](docs/research/FINDING-2026-12-24-antiring-minit-cannon-and-bead-loop.md)。
- **12-23 晚 · 今日训练失败代表进图（未入池）**：`V3-Z0-P38`（4500局大剂量重迁移，场A还手1.4%<20）、`V3-Z0-P38R3`（人席修到0但arenaB −1.93）、`V3-Z0-P38O`（payoffW=.35 使 laserEye use/伤害上升，但 arenaB −5.85）；分别代表“大剂量洗坏行为 / 修人席伤强度 / 加奖励只改行为量”。CMB15 同系的失败代表 `V3-CMB5/7/9/11/13` 早已在 v2.4.10 入图，无需重复。
- **最终两换落池**：退 `V3-LEW64-KIT`、`V3-COMBO5K-M`；进 `V3-CMB15`（soft，替LEW64，补 tank/rod/sword 等覆盖）、`V3-Z0-P38R5`（soft，替COMBO5K-M）；`V3-Q1221-M2C` hard→soft。最终28枚 **hard14/soft14**，`poolSig=db71223b05fa`，`fp7da4f9a6`。
- **V3-Z0-P38R5**：`Z0-P38-ZPEN`低剂量迁移→L(192局)→M(384局)→R2→R3→R5；R5= R3 后用 M 默认配方384局回拉。`promote --dry` exit0、80局/格2P PASS（均98.94/最差83.75）、Stage1 union19/win56.18%/有效票4(`proto,holo,laserEye,snipe`)/laserEye rate51.1%。它自身 seatKill=0；R5的前置修复臂R1/R2/R3/R4与M的对照数值见 `scratch/z0-v3-migrate/`。R5在图中父边挂到已入册的M（实际中间还有R2/R3两节点未入图）。
- **用户裁定（12-23 21:48）**：加新包后旧包相对 seatKill 变差属进步代价，不作为本轮否决。新canonical下 `V3-Q1221-W2`(soft)=1、`V3-D1221-MX8`(hard)=1 是按此授权记录的 `invited=1` 例外；其旧读数notes保留。`check-canonical-seat` 对账通过，`pool-add --audit` bad=[]。
- **measure-point 重名修复**：入口在耗费完整测量前检查 registry/batches；同ID同wid且batch齐 → 幂等exit0不写表；同ID异wid或缺半条 → 立刻exit2。堵住此前先跑8分钟最后才被add-point `batch 已存在：measure-<ID>` 撞死的问题。
- **同步**：fixtures → `fx-pool1223b`（real-opponents=`V3-CMB15,V3-CMBS,V3-D1221-CMN2,V3-D1221-CS-DG,V3-D1221-EFF3`）；最终28全池Stage1 28/28 fail0，`pool-2p-dist`20格×28(poolSig=db71223b05fa)；产物 `epirus291`/v2.4.11。

## v2.4.10 — 12-23（修复 `G4`「滚环流」复用 `B.pickRingSpam` · 退 `V3-CMB3`、零例外升入 `V3-CMBS` 至 `hard` (`hard 15 / soft 13`) · 5 枚 `CMB` 代表节点进图 ‖ `fx-pool1223a` ‖ `epirus290`）
- **12-23 18:48 · 演化图删纯随机起点（只显示有训练的起点）**：从 registry、page/lineage、unified 及 projections/features/feasibility/behavior-signatures/readings 等伴生表移除两枚纯随机根 `Z0-RAND-w64`、`CANON-RAND-s2`；把第一个训练子代 `Z0-S2-TKLE`（Z0冷启）、`T8-SUP-s7`、`LDM-SUP-s7`（两枚监督蒸馏）重挂为 root。图 1145→1143 行（2.0 442→440，活跃1121→1119）；重算 2.0 版本投影 440/440、`rebuild-map` 105 PASS、Chrome 切 2.0 无异常（423 活跃）。两枚随机根的旧权重文件仍留盘，不删历史。
- **12-23 18:37 · 冠军演化图切 2.0 修复**：真实浏览器复现 `版本 2.0 缺投影：V3-CMBS`；`unified.tsv` 的 V3-CMBS/CMB5/7/9/11/13 共6枚缺 `xt20/yt20/xt320/yt320/zt320`（之前新增点只算全局投影，未重算版本独立投影）。已 `rebuild-version-projections` 重算 442/442 2.0 独立投影（1.8 703 未变）、`rebuild-map` 105 PASS/0 FAIL、Chrome 切2.0 无异常显示425活跃/版本2.0。`rebuild-map.mjs` 新增预检：unified 缺版本投影自动回填、仍缺 exit2，防复发。
- **12-23 下午 · 1换1 与池分配分析（只读，未改池）**：见 [`ANALYSIS-2026-12-23-pool-allocation-and-cmb15-swap.md`](docs/research/ANALYSIS-2026-12-23-pool-allocation-and-cmb15-swap.md)。覆盖筛选下 CMB15 最优替换 `V3-LEW64-KIT`（OK15→17/sat35→38/short47→44，但soft laserEye3→2、hard rod有效票仍0/1（会用4/15；CMBS已 use171/48%，不是困难带没有避雷针）；未做seatKill）；按 arenaB 重分池的 Pareto：20枚10+10搜索变体（OK18/sat41/short31/gap8.16）、20枚12+8纯强切（OK18/41/27/gap5.47）、16枚8+8（OK16/39/28/gap21.34）；当前28枚AUC .974但有5/195反序，建议结束无替换净加，所有方案需重跑canonical/新夹具后再谈执行。
- **13:54 用户更正（池数量规则）**：28 本在 **20–30** 内，**不需大幅裁减**；撤回上条20/16减员建议并保留为越界对照。固定28枚重分档：14/14（只把M2C由hard降soft）→ OK16/sat37/short44、gap+0.39；12/16（再把H6B/CMN2降soft）→ OK17/sat38/short36、gap+1.79；两者均未改池，需 seatKill/难度实测。详见同文 §4A。
- **12-23 下午 · V3-CMB15 入池全链尝试因 seatKill 回归回滚（未改池）**：measure-point --audit --bake pass→新夹具 fx-pool1223b全池 Stage1 29/29→canonical 新表 poolSig c52a1b129e86→pool-add soft成功29枚→但 `check-canonical-seat` 红 `V3-Q1221-W2 seatKill 表=0 canonical=1`（若改hard则V3-D1221-MX8=1）。已回滚到`ca706745`，池恢复28枚（hard15/soft13），权重/证据保留在 docs；详见 `FINDING-2026-12-23-cmb15-pool-attempt-rollback.md`。教训：`pool-add --audit bad=[]` 不覆盖 canonical seatKill 重算，入池终检必须跑 `check-canonical-seat`。
- **12-23 午间 · G4 修复后复审 CMB9/10/14 + 新臂 V3-CMB15（未入池）**：见 [`FINDING-2026-12-23-rod-cmb15-recheck.md`](docs/research/FINDING-2026-12-23-rod-cmb15-recheck.md)。修 G4 后 CMB9/10/14 promote 全 rc0、当前 fx-pool1223a 重扫：CMB9 rod200/51.5%/9票但2P 89.38/25.00 BLOCK（3格落后）；CMB14 rod246/50.0%/8票、2P96.66/70.63 PASS、↔CMBS JSD.1080（贴线，未采纳）；CMB10 rod48%。从 CMB14 续训 **V3-CMB15**（seed20261830, 4000局；唯一改动 `--unlock=rod,taunt --unlockProb=.015`）：Stage1 union20、rod use290 **effectRate53.8%**、有效票9含rod、↔CMBS JSD**.1166**（高于池最近邻中位.0797，不近重复）；promote rc0（场A29.9%、墙17.2、G4 long16.7/multi9.3）、2P96.78/66.25 PASS。当前只过三项筛查，**未走完整链、未改池表**；证据 `docs/research/evidence-2026-12-23-rod-cmb15-recheck/`。

- **修复 `tools/gate-drafts.mjs`「滚环流」**：改为直接复用 `js/train/bots.js` 的 `B.pickRingSpam`（单一实现，`AGENTS.md §4`；`G4POOL 960dfe0b` / `G4IMPL 000dd002`），并新增独立非阻断行 `G4AFK[...]` 保留“0 伤害挂机伪环（`ji-ji-ring`）”突然死亡盲区（`V3-CMBS/long = 79%`，只记录不阻断，`AGENTS.md §8`）。`ship-promote` 定向门 **17/17 通过**。
- **零例外 1 换 1：`V3-CMB3`（`soft, invited=1, block`）→ `V3-CMBS`（`hard, invited=0, pass, seatKill=0`）**：
  - `V3-CMBS`（`0.5·CMB5 + 0.5·CMB13` 融合，`wid=97d88f65da77b1ac`）：修复 `G4` 后 `promote-champion.mjs --dry` **`rc=0 PASS`**（`G4/long` 最克「珠爆发」**`7%`**、`G4/multi` **`28.7%`**、`mean 1.1%/3.8%`、`G5 0%/1%`、`场A 35.8%`、`穿墙命中 9`、`seatSymmetry ok 14.6pt`、`珠闭环 81.3%`）；`measure-point --audit --bake` **`audit: pass —`**。
  - **为何升入 `hard`（`hard 15 / soft 13`）**：`V3-CMBS` `floor med = 44.32pt`（极差 `29.69pt`），高于 `hard` 4 枚（`M2C 35.17 / CMN2 37.67 / H6B 38.24 / MX8 40.03`）且高于全部 `soft` 成员 `≥7.05pt`；人席（200 局）`90210: m max 5.0% / l max 2.5%`、`90211: m max 5.5% / l max 2.0%`；若留在 `soft` 会把 `V3-Q1221-W2` 推高 `0.42pt` 至 `seatKill=1`（`+20.58/+20.42`），升入 `hard` 后 **`V3-CMBS`、`V3-Q1221-W2`、`V3-D1221-MX8` 全部 `seatKill=0`**，无需新增任何 `--invite`（全池 `invited=1` 由 `2 → 1`，仅剩 `V3-COMBO5K-M`）。
  - `2P`（80 局/格）：`V3-CMBS` 均 **`97.25%`** / 最差 **`73.75%`**；`pool-2p-dist.tsv`（20×28，`poolSig=ce47784ca4ae`）已重算。
  - `V3-CMB3.json` 已按 `AGENTS.md §24` 隔离至仓外 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-23-retire-v2410\`。
- **5 枚 `CMB` 失败/分支代表节点进图（未入池，双父本显式连线）**：
  - `V3-CMB5`（`parent=V3-CMB3`，`rod 78.8%` 峰值，`wall/other` 阻断，`arR=0.5075`）、`V3-CMB7`（`parent=V3-CMB5`，`pay=.35` 令 `proto` 翻倍崩盘）、`V3-CMB9`（`parent=V3-CMB5`，破墙拐点 `wall=16.10`）、`V3-CMB11`（`parent=V3-CMB9`，旧 `G4 55%` 假过而真滚环 `35.8%/42.5%` 最弱，`other` 阻断）、`V3-CMB13`（`parent=V3-CMB5`，`10/10` 票、`wall=12.60`、`seat-symmetry` 阻断，`arR=0.4531`），均以 `git add -f` 入库并跑完 `measure-point --audit`（`V3-CMB13` 触发全表重投影与烘焙）；`lineage.tsv` 将 `V3-CMBS` 登记为 `soup` 双父本（`V3-CMB5 + V3-CMB13`）。
- **夹具换代与技能覆盖（`fx-pool1222a → fx-pool1223a`，`7da4f9a6`）**：因 `V3-CMBS` 字典序居 `hard` 首位，`real-opponents` 更新为 `V3-CMBS,V3-D1221-CMN2,V3-D1221-CS-DG,V3-D1221-EFF3,V3-COMBO5K-M`，重扫 Stage 1 **28/28** + Stage 2 `V3-CMBS` + `skill-report.html`（`553,744` 字节，`missing=0 / stage2Missing=0`）；4N 行为距离（378 对）`P10 0.0572 / 中位 0.1348 / P90 0.2205`（最远对 `0.2669`：`V3-CMBS ↔ V3-D1221-BEAM`；`V3-CMBS` 最近邻 `0.0670` 外岛）。
- **难度阶梯（`diff-ladder-claims.mjs`，64 格，跳过 `6P/7P`，`seed 78000..78007`）**：**全部 16 个相邻对正序且 ≥3.32σ**——`2P multi` `6.88±0.76 (9.1σ) ‖ 4.04±0.83 (4.89σ)`、`2P long` `6.25±0.99 (6.32σ) ‖ 5.49±0.77 (7.13σ)`、`3P multi` `5.77±0.51 (11.42σ) ‖ 6.89±0.56 (12.28σ)`、`3P long` `6.64±0.57 (11.59σ) ‖ 11.28±0.87 (13.01σ)`、`5P multi` `4.92±0.13 (38.53σ) ‖ 5.71±0.48 (11.84σ)`、`5P long` `7.53±0.52 (14.61σ) ‖ 10.43±0.77 (13.46σ)`、`8P multi` `1.24±0.37 (3.32σ) ‖ 2.45±0.38 (6.4σ)`、`8P long` `1.92±0.31 (6.26σ) ‖ 4.15±0.56 (7.39σ)`。
- **产物同步**：`js/pool-manifest.js`（28 片，`10805 KB`）、`js/bundled-champion-pool.js`（`10801 KB`）、`champion-map/trends.html`（`780.9 KB`）、`champion-map/index.html`（`2697 KB`，`105 PASS / 0 FAIL`）、`index.html` 缓存戳 `epirus289 → epirus290`、`程序 v2.4.9 → v2.4.10`。

## v2.4.9 — 12-22（净化纳入吸血鬼公爵与铁索连环 · 按总状态数 `n` 回 `n−1` · 指纹换代 `7da4f9a6` ‖ `purify` 塑形对齐 ‖ `V3-CMB5` `rod 78.8%` ‖ `epirus289`）

- **12-22 晚 · purify 训练塑形对齐新规则；V3-CMB5 rod 续训（未入池）**：修 `training/proto2/purify-shape-lib`：ready=全 purgeSelf 清单（含铁索/吸血鬼）、奖励改读 `purify.buffs`（`min(2,max(1,buffs))`、空−0.4×）、不再扣自增益；`ppo-worker` 去掉旧 selfBuff 门控/快照，T22 重写、METHODOLOGY §155.5 更新（selftest2 40/40、train --selftest 过）。随后从 `V3-CMB3` 以 `--unlock=rod --unlockProb=.02`、seed20261710 续训（实际6000局，漏传 --games）：V3-CMB5 `rod use146/effectRate78.8%`（CMB3 61/23%），gap-lib 有效票 **7→10**（新增 drain/bigT/rod，原7票全保留），2P 98.37/77.50 PASS，G4 long45.3/multi54.3 已过；**promote rc6 阻断场A还手16.5%<20**（CMB3 35.5），未入池、未 force。下一臂需在保持 rod≥50 的同时把被围殴还手拉回20%（可试半剂量 .01/短程行为回修）。证据见 `FINDING-2026-12-22-purify-training-shaping-alignment.md` 与 `docs/research/evidence-2026-12-22-rod-cmb5/`。
- **12-22 晚 · 下一轮训练研究（只读，未开臂）**：见 [`ANALYSIS-2026-12-22-next-training-after-purify.md`](docs/research/ANALYSIS-2026-12-22-next-training-after-purify.md)。复盘 CAN4/RGMN/PUR4 三笔‘过门不加票’；指出 18:48 新净化规则后 `training/proto2/purify-shape-lib`、`ppo-worker`、`METHODOLOGY §155.5` 的旧‘扣自增益’口径已失配，下一 purify 臂前必须先修；下一条建议主臂是从 `V3-CMB3` 低剂量 `--unlock=rod --unlockProb=0.02` 续训（CMB3 rod use61/effect23%，38/61 用在0胜格；Stage2 native +0.167±0.167 vs rich −0.583±0.149），停止线与验收写文档；备选是给 hard 成员补有效 proto 后以1换1退 M4。
- **12-22 傍晚 · 铁索连环纳入净化 + 最小成本指纹换代（用户裁定）**：见 [`FINDING-2026-12-22-chains-and-minimal-fingerprint-rollover.md`](docs/research/FINDING-2026-12-22-chains-and-minimal-fingerprint-rollover.md)。`purgeSelf` 清空自身 `chains` 并从各对手 `chains` 移除本人（**双向断链**），每条连边计1项参与 n−1 回血；`hasPurgeable` 补 chains；spec R60d、D142 字段表同步（spec 125/125，D142 1/1，D148 1/1）。规则指纹 `80efc17a → 7da4f9a6`。按用户「不用重测强度」走**元数据换代**：把现役 28 技能报告 JSON、pool-2p-dist 20行、两本人席表、两冠军包 META、skill-report.html 的指纹戳从 `b49c0ee9` 机械改为 `7da4f9a6`（34文件，only指纹字段/单元格，不改读数/权重）；历史证据和无条件旧 fp 行不动。这是按用户等价裁定的换代戳，**不是新规则下的重新认证/重新测量**。改后定向门：`--only=D16` 命中6条全过（含D16）、`D234` 1/1通过；spec 125/125、D142 1/1、D148 1/1、meta-repo 12/12。
- **12-22 傍晚 · 净化加强（用户裁定，3ジ不变；按用户要求不重测强度）**：
  - `purgeSelf` 把**吸血鬼公爵**纳入清除（`vampire/vampHeal` 清零；尚未触发的 vampHeal 进度也算1项）。
  - 回血改为按本次清除的**总状态数 n 回 n−1**：每枚符咒单独算1；其余按技能合算1（藤甲火弱 Now/Next、地雷 Armed/Turns、避雷针、无极变速 Extra/Next、吸血鬼、挑衅 pending、梦魇），大雷禁用按仍生效的禁用技能条目逐项计。事件 `purify.curses` 仍是符咒数，新增 `purify.buffs`=总数。
  - `hasPurgeable` 补 baguaExtra/guardNext/vampire/vampHeal（cooldown 只认>0 的有效键）；UI/卡片/规则文档、skill-value-lib、空转探针、R60c spec、D142 对账同步。
  - **规则指纹 `b49c0ee9 → 80efc17a`**。按用户 18:48「不用重测强度」，本轮未重跑 champion/pool/2P 等强度读数，也不手动重标旧成绩；旧数据仍是 `b49c0ee9`，依赖当前指纹的 `D16`/技能报告/2P 表尚未换代（已知，不当作绿）。只有规则层验证：spec 124/124、D142 1/1、D148 1/1、training/train `--selftest`、skill-value-lib `--selftest`。
- **12-23 收口**：拆分 `v2.4.9 / epirus289` 缓存戳（`index.html` / `README.md` / `CHANGELOG.md` 四方对齐），清理 `tools/probe-wasted-play.mjs` 两行旧注释，推送 12-22 晚 7 笔提交至 `origin/main`。
- **12-23 CI 修复（`D237`）与 `CMB` 避雷针破墙实验账（未改池）**：
  - 修复 `gates` run `51225301144` 红在 `D237`（`audit-register-coverage.mjs`）：将 `champion-map/data/arena-noise-floor-1214.tsv` 中 28 枚现役池成员 `fp` 列同步为 `7da4f9a6`（其余 62 条历史非池行未动），`audit-register-coverage` 全绿、`probe-instruments 28/28`。
  - 跑完 `CMB` 破墙与 `G4` 探索 13 枚（未入池）：`V3-CMB6.bak`、`V3-CMB7.bak`、`V3-ROD3.bak`、`V3-CMB8.bak`、`V3-CMB9.bak`、`V3-CMB10.bak`、`V3-CMB11.bak`、`V3-CMB12.bak`、`V3-CMB13.bak`、`V3-CMB14.bak`、`V3-CMBF.bak`、`V3-CMBF2.bak`、`V3-CMBS.bak`；证实 `rod` 续训 10/10 稳在 `58.8–78.8%`、`payoffW=0.15 + pierceW/dmgW` 将反弹墙从 `0.05 → 17.30/局`（346×），`V3-CMB13`/`V3-CMBS` 均拿满 **`10/10` 票零废票（含 `railgun`/`ring`/`rod`/`bigT`/`drain`）**。详见 [FINDING-2026-12-23-cmb-rod-wall-pareto.md](docs/research/FINDING-2026-12-23-cmb-rod-wall-pareto.md)。
- **12-23 `G4`「滚环流」根因定位（只读，待用户裁定 `gate-drafts.mjs`）**：见 [FINDING-2026-12-23-g4-ringspam-bug.md](docs/research/FINDING-2026-12-23-g4-ringspam-bug.md)。`tools/gate-drafts.mjs:288` 漏判 `ringStreak > 0`（续环 0 费），导致假「滚环流」永远卡在 `ji-ji-ring`（**`maxRingStreak=1.0`, `bigT=0.0`, 零伤害**），`CMB13/CMBS` 的 `79–89%` 输局 **100% 发生在第 100 回合终局收缩**（冠军互殴放任挂机农民满血活到终局）；改用真正的 `B.pickRingSpam` 后 **`V3-CMBS` 为 `0.0%/0.0%`（240/240 全杀）、`V3-CMB13` 为 `0.0%/2.5%`（240/240 全杀）**，而过假 `G4` 的 `V3-CMB11` 反而漏到 `35.8%/42.5%`。

## v2.4.8 — 12-22（用户明示批准 `--invite` 入池 `V3-CMB3` · 池 `27 → 28` `hard 14 / soft 14` ‖ `fx-pool1222a` 全量重扫 · `rod` 首现 `23%` ‖ `epirus288`）

- **入池 `V3-CMB3`（`soft`, `invited=1`, `promoteVerdict=block`, `seatKill=0`）**：
  - 按用户 12-22 明示批准（`那你invite吧`）走点名通道入池；`promoteVerdict=block` 如实对齐 `champion-map/data/page/promote.tsv:503`（`measure-point --audit` 20 局 `feasibilityOf` `reflect-wall=0.05/局 ≤ 0.5`），官方 `promote-champion.mjs --dry` 实测 `rc=0 PASS`（穿墙命中=1，G4 `41.3%/53.7%`，G5 `0%/0%`）。
  - `V3-CMB3` 2P `95.66% / 70.00%`、地板 `23.78pt`（极差 `6.54pt`）、`arenaB shortR=0.149`、人席 `90210: m(5.5%/0%) l(14%/1%)` / `90211: m(9.5%/0%) l(19%/0%)`（`seatKill=0`，对现役 27 枚零回归）。
  - `V3-COMBO5K-M`（`invited=1, seatKill=1`）保留：移除它即使在 `V3-CMB3` 入池后仍会让 `V3-Q1221-W2` `seatKill 0→1`。
- **夹具换代与技能覆盖（`fx-pool1221d → fx-pool1222a`，`b49c0ee9`）**：
  - 因 `V3-CMB3 < V3-COMBO5K-M` 字典序改变 `soft[:1]`，`real-opponents` 更新为 `V3-D1221-CMN2,V3-D1221-CS-DG,V3-D1221-EFF3,V3-D1221-HP12,V3-CMB3`，重跑 Stage 1 **28/28** + Stage 2 `V3-CMB3` + `skill-report.html`（`554,737` 字节，`missing=0 / stage2Missing=0`）。
  - `V3-CMB3` 在 `fx-pool1222a` 下获 `eff=7`（`railgun=88, taunt=98.8, proto=42.8, tank=89.2, snipe=98, transfer=70.9, ring=断43.5%/长5.39`），且 **`rod` 做到 `23%`（`use=61, modeA=3, modeBTriggered=11, modeBExpired=7`）**——全池首枚 `modeA>0` 且兑现率 >0 的避雷针包。
  - 动态比例门槛（`T1=10 / T2=7 / T3=4 / T4=1` 每带）：`snipe / ring (8/14, 8/14) / tank (7/14, 7/14) / drain (7/14, 4/14) / proto (4/14, 5/14)` 均 `OK`；`soft` 侧 `taunt` `5→6`、`transfer` `5→6`、`ring` `7→8`、`railgun` `6→7`、`bigT` `4→5`、`holo` `hard` `2→3`。
- **多样性与池内近邻体检（仅审计不退池）**：
  - 4N JSD（378 对）：`P10 0.0569 / 中位 0.1346 / P90 0.2164`（最远 `0.2633`：`V3-LEW64-KIT ↔ V3-Q1221-W2`）。
  - `V3-DIV-LES-P2 ↔ V3-LEW64-KIT` 在 2D t-SNE 上 `d2=0.0038`（全池第 2 近）、3D `d320=0.0482`（第 1 近），但 85 维行为签名 `zL2=0.928`（非真克隆）；`LEW64-KIT` 实际更贴 `V3-D1221-BEAM`（`JSD=0.0147, zL2=0.571`），且 `eff=2` 为 `BEAM`（`eff=5`）子集（若将来退 `LEW64-KIT`，`soft laserEye 3→2` 但零 `seatKill` 回退）。
  - 全池真正第 1 近的孪生对为同带 `V3-MIN2 ↔ V3-Q1221-M4`（`JSD=0.0039, zL2=0.312, d2=0.0020`），`M4` 的 6 张有效票为 `MIN2`（8 张，含 `hard` 唯一 `miniT=0.4`）的严格子集。
- **难度阶梯（`diff-ladder-claims.mjs`，64 格，跳过 `6P/7P`，`seed 78000..78007`）**：**全部 16 个相邻对正序且 ≥4.35σ**——`2P multi` `6.13±0.78 (7.88σ) ‖ 5.41±1.00 (5.39σ)`、`2P long` `6.80±1.13 (6.01σ) ‖ 5.81±0.63 (9.18σ)`、`3P multi` `4.47±0.53 (8.42σ) ‖ 9.00±0.55 (16.41σ)`、`3P long` `7.24±0.87 (8.28σ) ‖ 10.04±0.62 (16.19σ)`、`5P multi` `5.94±0.46 (12.78σ) ‖ 6.04±0.40 (15.25σ)`、`5P long` `7.14±0.58 (12.37σ) ‖ 10.57±0.97 (10.91σ)`、`8P multi` `1.80±0.37 (4.83σ) ‖ 2.24±0.48 (4.64σ)`、`8P long` `1.68±0.39 (4.35σ) ‖ 3.53±0.59 (6.02σ)`。
- **产物同步**：`pool-2p-dist.tsv`（20×28，`poolSig=ca966ee4aaf2`）、`js/pool-manifest.js`（28 片，`11024 KB`）、`js/bundled-champion-pool.js`（`11020 KB`）、`champion-map/trends.html`（`777.8 KB`）、`champion-map/index.html`（`2686 KB`，`rebuild-map 105 PASS / 0 FAIL`）、`index.html` 缓存戳 `epirus287 → epirus288`、`程序 v2.4.7 → v2.4.8`。
- **完整结果与后续建议**：见 [ANALYSIS-2026-12-22-v248-close-pairs-and-next-steps.md](docs/research/ANALYSIS-2026-12-22-v248-close-pairs-and-next-steps.md)。

- **12-22 午后 lead 审计更正（不改池）**：见 [`FINDING-2026-12-22-lead-audit-remediation.md`](docs/research/FINDING-2026-12-22-lead-audit-remediation.md)。用 `gap-effect-table` 按退位后 27 枚 per-band 重算：`V3-Q1221-M4` 的票种虽被 MIN2 包含，但 hard proto 有效票 4/14→3/13（需4，OK→只覆盖不有效）；`V3-MINE-H5-P1` 退位会令 soft tank 7/14→6/13（需7，OK→SHORT）——原 P0 两条“免费退位”结论作废，报告已更正。`V3-CMB3` 的 rod 23% 来自 Wave11 other-unlock 臂而非新 rod/purify 奖励（ROD2/PUR3 评估仍 0% / u0）。`METHODOLOGY §155.5` 记录用户授权口径：rod/purify 仅**显式 --unlock 受限探索**（不设覆盖目标），dualGun/mirror 仍不追。新 `training/proto2/purify-shape-lib.mjs` 把 purgeSelf 会清的 mineArmed/rodGuard/baguaExtra/guardNext 计为自增益损失，`selftest2` 增 T22；default 同 seed 96 局 wid 1c0e19f0c88f50ad 修改前后相同，`--unlock=purify` 96 局冒烟 rc0。未改池表/产品 js。

- **12-22 午后 · purify 修正奖励 A/B 一轮（阴性，不入池）**：见 [`FINDING-2026-12-22-purify-ab-wave.md`](docs/research/FINDING-2026-12-22-purify-ab-wave.md)。`V3-PUR3C`(旧 reward) vs `V3-PUR4`(净收益修)同母本 `DIV-LEW-P1.bak` 同 seed=20261604，各实际跑6000局（CLI缺省；两臂同设置）exit0；两臂 `keyCounts.purify=8, payoffHits.purify=7`，权重数组 `wid=2fb975687896c16a` 完全相同（整文件sha差只来自time/arm头）⇒ 本轮轨迹未遇到自增益损失，净收益修正 dormant。PUR4 Stage1 union15/30，purify use=1/effective1(coverage0, uses<20), closure paid0/wasted1；2P 98.31%/77.50% PASS；promote rc6 阻断 `G4[long]` 激光剑连刺65%>60%。**不进池，不改池表**；证据 `docs/research/evidence-2026-12-22-purify-wave/`；同权重的对照件 V3-PUR3C.bak 由 D191 判别名重复后挪到仓外隔离（未删），PUR4 留盘。**18:39 用户校正**：净化会清的自增益按技能只有地雷/无极变速/避雷针 3 类（baguaExtra+guardNext 同一技能合并1份），`vampire` 不在 purgeSelf 清除表不算自损；它们使用率低，不把 selfBuffCount 当重点测量任务。

## v2.4.7 — 12-22（Wave 10–11 · `hard` 同带 2 换 2 `DIV-H6-P2/TAR9-FIX → V3-H6B/V3-DUAL2` ‖ `ppo-worker` 补 `rod/purify` 状态门控精奖 ‖ `V3-CMB3` 首现真实 `rod A=3/B中=10` 待裁 ‖ `epirus287`）

- **训练器精准补洞（零新增 env 旋钮 / CLI 旗标，默认路径逐位不变）**：
  - `training/proto2/ppo-worker.mjs` 与 `ppo-train.mjs`：为 `UNLOCK_OPT` 与 `payoffHits` 增补 **`rod`** 与 **`purify`**——严格按「不追使用率，只奖对应环境有效出手」门控：`rod` 仅在对手 `ep≥3` 时开放探索，`modeA` 奖 `+1.4×`、`modeB` 真阻挡奖净 `+1.0×`、空过期轻罚 `-0.15×`；`purify` 仅在有真实减益时开放探索，真解控按人数/层数奖 `+0.9×`、空净化罚 `-0.4×`。**仅在传入 `--unlock=rod` / `--unlock=purify` 时生效**。
  - **同 seed 回归自证（AGENTS §17）**：未传 `--unlock=rod/purify` 时补丁前后 `V3-D1221-EFF3`（`seed=20261777, games=96`）产物 **`wid` 逐位相等**（`23f38406f2877a60 === 23f38406f2877a60`）。
- **Wave 10–11 训练与同带 2 换 2（池保持 `27` 枚，`hard 14 / soft 13`，零例外通道）**：
  - **退役 2 枚**：`V3-DIV-H6-P2`（hard，相对 2P 落后 4 格、`86.38%/13.75%`）、`V3-TAR9-FIX`（hard）；raw JSON 挪至仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-22-retire-v247\`。
  - **入池 2 枚真外岛**（均同时过 `promote-champion.mjs`、`measure-point --audit` 与 `seatKill=0`）：
    - `V3-H6B.bak`（Wave 10 `--entW=0.007 --crossFireW=0.22`，源 `DIV-H6-P2`）：地板 `38.24pt` / `arenaB 0.535` / **`2P 97.75% / 82.50%`**（最差格比旧件 **`+68.75pt`**！）/ `G4 3.7%/4.3%` / 人席 `m(0%/31.5%) l(8%/17.5%)` / 4N 最近邻 `0.0378`。
    - `V3-DUAL2.bak`（Wave 10 `--entW=0.007 --pierceW=0.10`，源 `PFSP-B1-DUAL`）：地板 `57.91pt`（极差 `11.83pt`）/ `arenaB 0.615` / **`2P 98.94% / 82.50%`**（全池第 2 高！）/ `u=21/30` / `bigT=62.5 + ring + drain + sword` / 4N 最近邻 `0.0263`。
  - **实验留档未入池（诚实记录 `rod` 突破）**：
    - `V3-CMB3.bak`（Wave 11 `ringspam×2 + --unlock=armor,tank,taunt`，源 `V3-COMBO5K-M`）：官方 `promote --dry` **`rc=0`**（`G4 41.3%/53.7%`、`G5 0%`、`穿墙命中 1`）、`2P PASS`、人席极干净 `90210: m(5.5%/0%) l(14%/1%)` / `90211: m(9.5%/0%) l(19%/0%)`、地板 `23.78pt`（极差 **`6.54pt`**）、**且首次在 Stage 1 实现真实 `rod(u=59, A=3, B中=10, 过=5, 22%)`（13 次真实防雷/反噬！）**；但 `measure-point --audit` 的 20 局 `feasibilityOf` 反弹墙均值 `0.05/局`（≤0.5）写入了 `promote.tsv: block reflect-wall` ⇒ 按 AGENTS §25 **暂未入池**，留待用户裁定。
    - `V3-CMB4.bak` 亦复现 `rod(u=15, A=1, B中=6, 过=2, 46.7%)`（`rc=6`）；`V3-CMIR3.bak` 打破反弹墙并达 `mirror=90.4% (u=94) / holo=+6.2% (sv=7)`（`rc=6`）；`V3-ROD2.bak` / `V3-PUR3.bak` 分别获 `payoffHits.rod=14 / purify=6` 但低剂量 `0.04` 未能拉起评估覆盖。
- **技能覆盖（`fx-pool1221d / fp=b49c0ee9`，`T1=10/9, T2=7/7, T3=4/4, T4=1/1`）与多样性**：`skill-report.html` 重烘 **27/27**（`535,640` 字节，`missing=0 / stage2Missing=0`）；**`hard ring` `7→8`（`OK`）、`hard bigT` `4→5`、`hard drain` `6→7`（`OK`）、`hard proto` 保持 `OK`**、`hard laserEye` 会用 `1→2`、`hard armor` 会用 `6→7`。4N JSD（351 对）：`P10 0.0569 / 中位 0.1312 / P90 0.2123`（最远 `0.2633`）。
- **难度阶梯（`diff-ladder-claims.mjs`，64 格，跳过 `6P/7P`）**：**全部 16 个相邻对正序且 ≥4.63σ**——`2P multi` `7.26±0.41 (17.69σ) ‖ 4.13±0.42 (9.88σ)`、`2P long` `6.60±0.63 (10.51σ) ‖ 4.50±0.97 (4.63σ)`、`3P multi` `5.30±0.46 (11.56σ) ‖ 7.84±0.83 (9.49σ)`、`3P long` `6.75±0.62 (10.83σ) ‖ 11.99±0.66 (18.07σ)`、`5P multi` `6.61±0.61 (10.77σ) ‖ 6.74±0.89 (7.58σ)`、`5P long` `8.70±0.65 (13.34σ) ‖ 10.30±0.45 (23.07σ)`、`8P multi` `1.71±0.19 (8.78σ) ‖ 3.15±0.49 (6.49σ)`、**`8P long` `2.24±0.19 (11.73σ) ‖ 4.05±0.43 (9.39σ)`**（`8P long` 与 `2P multi` 创历史最稳分离）。
- **产物同步**：`pool-2p-dist.tsv`（20×27，`poolSig=a999df086351`）、`js/pool-manifest.js`（27 片，`10624 KB`）、`js/bundled-champion-pool.js`（`10620 KB`）、投影 `unified.tsv / projections.tsv`（1139 行）、`champion-map/trends.html`（`777.8 KB`，1115 枚非 archived）、`champion-map/index.html`（`2686 KB`，`rebuild-map 105 PASS / 0 FAIL`）、`index.html` 缓存戳 `epirus286 → epirus287`、`程序 v2.4.6 → v2.4.7`。

## v2.4.6 — 12-21（Wave 8–9 · 池 `26 → 27` · `hard 14 / soft 13` ‖ 退 `HOLO-P12-P2` 等 3 件，`invited=1` 降至 `1` ‖ `fx-pool1221d` · `epirus286`）

- **退旧入新（零例外通道，`invited=0 / promoteVerdict=pass / seatKill=0`，Wave 9 起启用精简命名 `V3-*`）**：
  - **退役 3 枚**：`V3-HOLO-P12-P2`（hard，`invited=1, seatKill=2`, `holo=0/mirror=0`）、`V3-V2-DG-MIR4`（hard，`mirror=0/dualGun=0/holo=0`，已被 `V3-D1221-CS-DG` 全面取代）、`V3-D1221-EFF2`（soft，`EFF3` 近亲 `JSD=0.0045`）；raw JSON 挪至仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-21-retire-v246\`（保留 `.bak`）。
  - **入池 4 枚**：
    - **`hard +3`**：`V3-D1221-HP12.bak`（Wave 8 `--holoPen=0.18`，源 `HOLO-P12-s7`，地板 `75.39pt` / `arenaB 0.935` / 2P `98.88%/80.00%` / `G4 14.7%/18.7%`，直接替代 `V3-HOLO-P12-P2`）、`V3-MIN2.bak`（Wave 9 `--unlock=miniT --isFix=1`，源 `P18AW64-MINI-PPO`，地板 `70.40pt` / `arenaB 0.772` / 2P `98.66%/81.88%` / `G4 7.7%/8.7%` / `miniT=0.38` + `bigT=53.8` + `railgun=79.9`）、`V3-PRO2.bak`（Wave 9 `--unlock=proto --isFix=1`，源 `PROTW64-ECO3-PPO`，地板 `53.73pt` 极差仅 **`7.73pt`** / `arenaB 0.642` / 2P `98.63%/80.00%` / **`holo=+9.1%`（`u=126` 净正）** + `railgun=100` + `tank=81.6` + `drain=85.4`）。
    - **`soft +1`**：`V3-D1221-BEAM.bak`（Wave 8，源 `LEW64-BEAM-C2-PPO`，地板 `18.31pt` / `arenaB 0.286` / 2P `98.69%/78.75%` / `G4 17.3%/24.7%` / 人席 `m(18.5%/0%) l(0.5%/0%)` / `bigT=71.7 + laserEye=51 + railgun=100`，珠/贴爆双闭环全绿）。
  - `pool-add --audit`：`members 27 / hard 14 / soft 13 / bad []`；canonical `90210/90211`（`poolSig=9a2f8b6b649e`）`27/27` 对账通过，**`26/27` 为 `seatKill=0`**，仅剩 `V3-COMBO5K-M` 1 枚 `invited=1`。
- **机制实证与分析报告**：见 [ANALYSIS-2026-12-21-waves6-9-and-next-training.md](docs/research/ANALYSIS-2026-12-21-waves6-9-and-next-training.md)。证实 **`rod` 与 `purify` 不在 `training/proto2/ppo-worker.mjs` 的 `UNLOCK_OPT` 与 `payoffHits` 支持列表中**——`V3-ROD1.bak` 即使在 40% `bigtfocus` 桌训练仍 `rod(u=14, A=0, B中=0, 0%)` 且 `G4/long 63.7%` 淘汰；`V3-PUR2.bak` 在 `cursestorm×4` 下 `purify` 仍洗至 `u=0`；`V3-HKIT.bak` 对低用量干净包加 `holoPen=0.10` 反压成 `u=0`。
- **技能覆盖（`fx-pool1221d / fp=b49c0ee9`，`T1=10/9, T2=7/7, T3=4/4, T4=1/1`）与多样性**：`skill-report.html` 重扫烘焙 **27/27**（`645,198` 字节，`missing=0 / stage2Missing=0`）；**`T2 ring` 升为 `OK`（`7/14, 7/13`）、`T3 proto` 升为 `OK`（`4/14, 4/13`）**、`T3 drain` 保持 `OK`、`railgun` `6/14, 6/13`、`hard bigT` `1/14→4/14`、`hard holo` `1/14→2/14`、`hard miniT` `0/14→1/14`、`soft purify` `1/13`（`52.9%`）。4N JSD（351 对）：`P10 0.0597 / 中位 0.1382 / P90 0.2165`（最远 `0.2841`）；`V3-MIN2.bak ↔ V3-Q1221-M4.bak` 异源收敛 `JSD=.0039` 留痕。
- **难度阶梯（`diff-ladder-claims.mjs`，64 格，跳过 `6P/7P`）**：**全部 16 个相邻对正序且 ≥4.70σ**——`2P multi` `9.26±0.68 (13.62σ) ‖ 5.79±0.41 (14.10σ)`、`2P long` `8.10±0.49 (16.60σ) ‖ 5.76±0.84 (6.88σ)`、`3P multi` `7.19±0.71 (10.06σ) ‖ 8.74±0.88 (9.90σ)`、`3P long` `7.47±0.61 (12.25σ) ‖ 12.70±0.51 (25.01σ)`、`5P multi` `7.50±0.39 (19.09σ) ‖ 7.77±0.84 (9.21σ)`、`5P long` `8.30±0.46 (18.10σ) ‖ 10.78±0.43 (25.33σ)`、`8P multi` `2.44±0.52 (4.70σ) ‖ 3.54±0.60 (5.86σ)`、`8P long` `1.65±0.27 (6.16σ) ‖ 5.15±0.40 (12.95σ)`。
- **产物同步**：`pool-2p-dist.tsv`（20×27）、`js/pool-manifest.js`（27 片，10645 KB）、`js/bundled-champion-pool.js`（10641 KB）、全库与 `2.0` 独立 t-SNE 投影（`unified.tsv / projections.tsv` 1136 行）、`champion-map/index.html`（`2680 KB`，`rebuild-map 105 PASS / 0 FAIL`）、`index.html` 缓存戳 `epirus285 → epirus286`、`程序 v2.4.5 → v2.4.6`。

- **12-21 晚接手修复（AB 趋势刷新）**：`rebuild-map.mjs` 自 12-19 `9cb1b3cc` 重构后漏掉 `build-trends` → `trends.html` 停在 02:11（1099 枚非 archived；当前 1112 枚），下午 24→27 池更新未反映。已接回 `build-trends.mjs` 为步骤②并重生成 `trends.html`（1112 枚，776.5 KB）；D234 补 ⑩g（页内枚数==unified 非 archived 行数 + rebuild-map 必须含 build-trends 调用）。家族分类排查见 `docs/research/FINDING-2026-12-21-evening-trends-and-family-audit.md`：8 新包在 registry/lineage/unified 一致且 reclassify 干跑 8/8同值；但 fam28 是 v2.3.20 旧并轨的混族（18 ppo-eff2p + 16 ppo-zpen，标签只写技能提效与2P多风格），新 7 个 ppo-zpen 继承该旧标签。**18:26 用户授权后已执行家族重整**：全池 26 个 ppo-zpen 独立成族（压紧前 fam28，最终 fam25，12-13→21），3 个 ppo-eff2p（HOLO-P12-s7/HL-P18HP-s7/V3-D1221-HP12）移入 eff2p 族（压紧前 fam28→fam29，最终 fam26，标签日期延12-14→21），压紧前 fam25（最终 fam22）剩45枚全base；按质心/父本证据合并旧族 **19+20→19**（43枚）、**21+22+23→21**（68枚），退休fam20/22/23；保留 fam24 作为方法界线候选。先重编号三族为28/29/30以满足页内§E466；随后按用户18:34要求压紧全部编号（21→20、24→21、25→22、26→23、27→24、28→25、29→26、30→27），最终 **ppo-zpen=25 / ppo-eff2p=26 / 迁移线=27**，registry fam **0–27 连续无空位**（18:34时口径）。活跃 obs6 家族 **17→15**；计划与证据在 `docs/research/evidence-2026-12-21-families/`（含压紧 plan `family-compact-plan.tsv`），完整 rebuild-map **105 PASS/0 FAIL**，三表 fam/label一致。 **18:44 校正最终口径（用户指出 obs3b/obs5 不能合）**：前次跨架构15+16+17合并已完整撤销，本次**只合并同为 obs3b 的 fam15+16→15**（14+4=18枚，同课程/GA参数，新标签 `2.0 GA 强化与行为课程线（obs3b · 11-07→09）`）；obs5 的 fam17课程链(23)与fam18 GD6(4)原样保留不并。合并后压紧编号 **原17→16、18→17、19→18、20→19、21→20、22→21、23→22、24→23、25→24、26→25、27→26**；最终 registry fam **0–26 连续**（27个号），活跃2.0家族 **15→14**，最终 ppo-zpen=24 / ppo-eff2p=25 / 迁移线=26；obs3b/obs5最终为 fam13=50、14=9、15=18(obs3b) / fam16=23(obs5课程)、fam17=4(obs5 GD6)。详见 `docs/research/FINDING-2026-12-21-obs3b-15-16-merge.md`。

- **12-21 晚续 · 下一轮训练候选复核（不入池）**：见 [`FINDING-2026-12-21-rgmn-recheck-and-can-entw.md`](docs/research/FINDING-2026-12-21-rgmn-recheck-and-can-entw.md)。RGMN 在当前 `fx-pool1221d` 重测 Stage1（union14/30）railgun effectRate **45.9% <50有效线**（旧 c 上恰50.0%），promote/2P(98.75/77.50)/seatKill(0/0)全过但无新增有效票，**不进池**。CAN2 原件当前 promote 仍被 G2.96<3 阻断；同 seed=20261504 只改 `entW .005→.007` 的 **CAN4** promote全过（G multi5.51/long3.83），2P 98.13%/70.00% PASS（mean+0.04/worst+4.37），但 Stage1 union 23→22、有效票仍同9键，**无新覆盖且池27→28会抬高 quota，不进池**；另一个 seed=20261507 的 CAN3 也过 promote与2P(96.00/57.50)但非单变量归因。mine 诊断：RGMN mine use217、direct触发10、expired183、triggerRate4.6%、closure paid10/96=10.4%；现 `minePayoffOf` 只在 alive>=4 给奖（2P/3P不奖不罚），本轮不改地板，结论留作下一臂设计。证据在 `docs/research/evidence-2026-12-21-{rgmn,can3,can4}-recheck/`；未改池表/产品代码，未重开 rod/purify/dualGun/mirror。

- **12-21 晚 · RGMN 可换谁审计（不改池）**：`docs/research/FINDING-2026-12-21-rgmn-replacement-audit.md`。当前唯一硬缺陷 `V3-COMBO5K-M`(invited1/seatKill1) 被 RGMN 顶会掉 armor11→10/tank14→13且令 W2 seatKill1 →不可。相对2P重算已有 `V3-DIV-H6-P2`/`V3-DIV-LEW-P1` 成片落后；换 RGMN 分别掉 tank/珠+天火闭环 →不可。绝对弱格 `V3-D1221-P4CH`(balanced1.25%)→RGMN 是唯一 raw coverage无倒退且closure Δ0的换法（mine4→5达标，taunt/transfer/miniT各−1仍在门槛上），但有效票会少 miniT2→1/transfer6→5/taunt6→5并损失真外岛 →不推荐。CS-DG有效目标票0但2P全池最强且持hard mirror/dualGun，非缺陷。证据 `evidence-2026-12-21-rgmn-replace-audit/`。

## v2.4.5 — 12-21（池 `24 → 26` · `hard 13 / soft 13` ‖ 退 `T8/CMB-9101` 入 `CS-DG/EFF3/CS-CMB/P4CH` ‖ 修 `gap-lib` 动态代次 ‖ `fx-pool1221b` · `epirus285`）

- **退旧入新（零例外通道，`invited=0 / promoteVerdict=pass / seatKill=0`）**：按 20–30 区间与风格覆盖目标，退掉 2 枚 LOO-`—` 旧件 `V3-T8-HLSOUP`（hard，`bigT=21.1`）、`V3-CMB-9101`（soft，`bigT=0%`）（不退 `V3-COMBO5K-M`，经实测预检退它会使 `V3-Q1221-W2` 人席回归为 `seatKill=1`）；退役件 `skill-report` raw JSON 挪至仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-21-retire-v245\`（保留 `.bak` 供谱系对照）。从 Wave 6（`W2` 配方）与 Wave 7（`--arenaPool` 增补 `cursestorm,cursestorm,bigtfocus`）9 臂中筛出 4 枚全绿自动成员：
  - **`hard +2`**：`V3-D1221-CS-DG.bak`（源 `V2-DG-MIR4-PPO`，6 粒 `shortR 0.641±0.043`，`G4/long 0% / G5/long 0%`，2P `99.19%/85.00%`，`u=20/30`，`mirror=91.7%` + `dualGun`；ArenaB exam `rAll=0.815`）、`V3-D1221-EFF3.bak`（源 `EFF-E3B-s7`，6 粒 `shortR 0.380±0.040`，`G4/long 39.3% / G5/long 4%`，2P `98.44%/71.25%`，`u=25/30`，8 有效票含 **`bigT=73.5`**（hard 首张）+ **`taunt=97.1`**（hard 首张）+ `cannon=85.2`；ArenaB exam `rAll=0.417`）。
  - **`soft +2`**：`V3-D1221-CS-CMB.bak`（源 `CMB-9101`，6 粒 `shortR 0.076±0.020`，`G4/long 10.7% / G5/long 0%`，2P `98.84%/79.38%`，`u=23/30`，`mine=30.7` + `cannon=65.6` + `tank=83.7` + `sword=76.8`；ArenaB exam `rAll=0.150`）、`V3-D1221-P4CH.bak`（源 `PFSP-C2-CHAIN-P4`，6 粒 `shortR 0.071±0.047`，`G4/long 26% / G5/long 21%`，2P `92.59%/1.25%`，`u=17/30`，`miniT=0.738` + `taunt=99.3` + `transfer=48.4`；ArenaB exam `rAll=0.140`）。
  - `pool-add --audit`：`members 26 / hard 13 / soft 13 / untracked 0 / dupWid 0 / blockedAuto 0 / untestedAuto 0 / seatKilledAuto 0 / seatUnknown 0 / arenaUnknown 0 / bad []`；canonical `90210/90211`（`poolSig=31a8353188e2`）26 枚全对账（`24/26` 为 `seatKill=0`，仅旧件 `V3-HOLO-P12-P2 / V3-COMBO5K-M` 仍标 `invited=1`）。
- **工具修复与覆盖环境盲区诊断**：
  - 修复 `docs/research/evidence-2026-12-21-night-p0/gap-lib.mjs` 与 `gap-effect-table.mjs` 硬编码旧 `fx-pool1220v3e / a44c0862`，改为现读 `fixtures.tsv` 与 `rulesFingerprint()`。
  - **观察夹具盲区（留账待决）**：`cursestorm` 与 `bigtfocus` 均在 `training/server/opp-pool.mjs` 在册，但 **`champion-map/data/skill-report/fixtures.tsv` Stage 1 的 10 名脚本对手未包含二者**。实测对 `pickCurseStorm` 时 `V3-DIV-LEW-P1` `purify` `10/10=100%` 且 40 局零败；`rod` 现役 24 枚全为 `modeB`（无来雷空置，`modeA=0`），即便对 `pickBigTFocus` 仍多为 36–40/40 胜且 `rod=0`；`bigT` hard 0/12 系 71–86% 被格挡；`holo` 净负主因对已防目标空耗（`V3-LEW64-KIT` 实为 `+284.2%`，差 1 次达到 `DOSE=20`）。
- **技能覆盖（`fx-pool1221b / fp=b49c0ee9`，动态门槛 `T1=9 / T2=7 / T3=4 / T4=1`）与多样性**：`skill-report.html` 重扫烘焙 **26/26**（`512,692` 字节，`missing=0 / stage2Missing=0`）；`hard bigT` `0→1` 有效（`EFF3`）、`hard taunt` `0→1` 有效（`96.7%`）、`hard mirror` `2/13` 有效（`91.7%/100%`）、`tank` / `drain` 保持 `OK`。4N 牌面边际 JSD（325 对）：`P10 0.0633 / 中位 0.1409 / P90 0.2193`，最远对 `0.2841`（`V3-TAR9-FIX ↔ V3-HL-P18HP-s7`）；`V3-D1221-EFF3.bak ↔ V3-D1221-EFF2.bak` 同源跨带 JSD `.0045`、`CMN2 ↔ M1B` `.0061` 留痕。
- **难度阶梯重跑（`diff-ladder-claims.mjs`，8 组 × 8 seed × 1000 局 = 64 格，跳过 `6P/7P`）**：**全部 16 个相邻对正序且 ≥5.84σ**——`2P multi` `5.83±0.76 (7.68σ) ‖ 4.85±0.81 (6.01σ)`、`2P long` `8.19±0.70 (11.71σ) ‖ 6.97±0.94 (7.44σ)`、`3P multi` `6.06±0.93 (6.51σ) ‖ 10.08±0.62 (16.13σ)`、`3P long` `8.65±0.71 (12.16σ) ‖ 14.30±0.51 (27.82σ)`、`5P multi` `6.45±0.37 (17.26σ) ‖ 8.68±0.52 (16.70σ)`、`5P long` `7.23±0.50 (14.58σ) ‖ 13.58±0.97 (14.04σ)`、`8P multi` `2.95±0.43 (6.83σ) ‖ 4.60±0.41 (11.29σ)`、`8P long` `2.25±0.38 (5.84σ) ‖ 6.17±0.51 (12.03σ)`。
- **产物与投影同步**：`pool-2p-dist.tsv`（20 格 × 26 枚）、`js/pool-manifest.js`（26 片，10274 KB）、`js/bundled-champion-pool.js`（10270 KB）、全库与 `2.0` 独立 t-SNE 投影（`unified.tsv / projections.tsv` 1132 行）、`champion-map/index.html`（`2672 KB`，`rebuild-map 105 PASS / 0 FAIL`）、`index.html` 缓存戳 `epirus284 → epirus285`、`程序 v2.4.4 → v2.4.5`。
- **同日续 · Stage 1 夹具补入 `cursestorm` / `bigtfocus`（`fx-pool1221b → fx-pool1221c`，游戏产物未动）**：
  - `champion-map/data/skill-report/fixtures.tsv` 脚本对手 `10 → 12`（总格 `120 → 136`）；同时修复 `tools/pool-skill-report.mjs` 硬编码 `CENSUS_SCRIPTS`（改为直接从 `fixtures.tsv` 读取 `script` 行，单一真源）与 `champion-map/build-skill-page.mjs` 硬编码 `/120` 显示（改为动态读取 `totalCells`）。
  - 全池 **26/26** 重扫 Stage 1 并重烘 `skill-report.html`（`513,510` 字节，`missing=0 / stage2Missing=0`，`fail=0`）。对比 `fx-pool1221b → fx-pool1221c`：**`purify` `soft` 有效 `0/13 → 1/13`（`V3-DIV-LEW-P1` `22.2% → 52.9%` / 34 手，正式跨过 ≥50% 门槛）**、**`cannon` 有效 `1/1 → 3/3`（6/6 在用包全部达标）**、`laserEye` `soft` `2→3`、`proto` `hard` `2→3`、`railgun` `soft` `3→4`、`holo` `soft` 会用 `6→7`；并集提升 `CS-DG 20→21 / MX8 16→17 / MINE-H5-P1 16→17`（诚实记小退：`miniT` hard `1→0`、`transfer` soft `5→4`、`dualGun` hard `2→1`）。
  - **`rod` 最终定性**：补入 `bigtfocus` 后全池仍 **`0/13, 0/13`（`0/0/0`，`modeA=0 / modeBTriggered=0`）**，证实并非夹具缺环境，而是现役策略均未在来雷时触发 `modeA`。

## v2.4.4 — 12-21（规则边界修复：2P 同相位 · 回合末违约同相位 · 原型反伤不递归 · 镜面蓄能可选珠 ‖ fp b49c0ee9 · epirus284）

- **门禁清理（2026-12-21 下午，170 → 164）**：删掉六条已被规则 spec 精确覆盖的重复门——N2、N3、N3b、N4b、D93、D94（`tools/gates/engine-rules.mjs` 64→58）。删除前先把原本门里独有的精确断言（action.voided／canUseSkillInMode／天火 legalActions 与事件 source／藤甲 endTurn 字段态）并入 `tests/spec.js` 对应 R62/R27/R3/R37/R58，原有 D95 内嵌 spec suite 未动，所以不是丢覆盖换条数。`ords`/`header.gates` 同批更新；`gate-parts-check` 12 部分并集 164，`spec-run` 123/123，`np-test --part=engine-rules` 58/58。分析、逐门等价表与未删候选见 `docs/GATE-SHIFTS.md` 的 12-21 白班节。
- **门禁清理第二批（2026-12-21 下午续，164 → 157）**：再删 7 门。D60→并入 D61；D118→并入 D153；N12b→spec R62b；N15→spec N15b；D1→spec R25/26；D31→spec R31；D96→spec R60 镜像净化。先补独有字段/事件断言再删，不减少 spec 123 条。engine-rules 58→53、ship-feas 10→9、ship-promote 19→18；`gate-parts-check` 并集157，`spec-run`123/123，`np-test --part=engine-rules`53/53，`--part=ship-feas`9/9，`--only="D61 "`/`--only="D153 "`各1/1；未跑整轮。逐门对照见 `docs/GATE-SHIFTS.md` 同日‘下午续’节。
- **门禁清理第三批（2026-12-21 下午，157 → 152）**：L6→并入 D63（pickDeepSaver 行为两腿）；D190→并入 D67（复用同次 gate-drafts 输出去重检查）；D18/D21 连同 evo.js 的 WHISTLE_PEN/FIRST_W/setter/firstBloodSeat 死支一起删除；D169 连同 pool-frontier-lib 中已被否掉的 isClosedShaped/CARD_BUDGET 死实验删掉，旧 isClosed 的 Lctl 反例并入 D234。受影响定向：spec 123/123、engine-rules 53/53、engine-fuzz 11/11、ship-feas 8/8、meta-repo 12/12、D63/D67/D234 各1/1、training --selftest通过；gate-parts-check并集152，未跑整轮。D197（会搬空 ship-artifact 部分，需同步撤部分与路径归属表）和 D98（源码哨兵钉，需先改行为腿）仍未动，理由见 GATE-SHIFTS 第三批节。
- **门禁清理第四批（2026-12-21 下午续，152 → 150）**：D197 整门 body 并入 D199（eval-5p 的 --swap/--every 参数契约全部保留），退役只有这一条门的 `ship-artifact` 部分（文件挪仓外隔离；runner PARTS/PART_GROUPS/GRP/MAP_RULES 同步，11 部分）。D98 源码哨兵钉改为行为版：audit-lib 新增导出 preShrinkDeathCount 供 aggressionProfile 使用，D19 补合成事件验证地雷 source=null 不提前停止清场、收缩后不计，evo `T.countClears` 一并验证；删 D98。定向验证：D199 1/1、engine-fuzz 10/10、D19 1/1、spec 123/123、training --selftest通过、gate-parts-check 150/150、gate-audit-vacuous 150一致（A0/A1/B/C=0）。未跑整轮。
- **清理审计口径**：`gate-audit-vacuous` 170 门时 A0/A1/B/C 全 0、D 4；`gate-sentinel` 候选 38/全 pin 无行为腿 9（待读0、过期2、已判留7）；没有把静态候选当废门批量删。D60/D118/D169/D190/D197/L6 等仍需搬独有腿或有风险，只列为下一轮候选，本轮未动。

- **全量门禁开跑前必须确认（2026-12-21 后续）**：新增共享守卫 `tools/full-gate-guard.mjs`，接入 `np-test`（无筛选 / `--group=engine`）、`gate-all --np` / `--auto` 退到 engine、`gate-par` 无子集或 `--changed` 展开全部。启动任何门前先印三条必要性清单；没有 `--full-reason="<成立的一条+依据>"` 就 **exit 2、零门启动**；`--plan`/`--dry-run`/`--list-*` 与 CI 的 `--part` 子集不受影响。`AGENTS.md` §9/§30、根 README、`tools/gates/README.md` 同步；CI 聚合作业增加守卫自检。
- **可训练性不是池资格（用户裁定落地）**：`tools/pool-add.mjs` 删除 `trainCheck` 与入池第⑥道 selftest3 探测/打印；D234 新增 ⑯ 断言：池入口源码不得含 `selftest3`/`trainCheck`/`training/proto2`，`--audit` JSON 不得含 train/selftest 字段。`AGENTS.md` 新增 §32–33；`docs/POOL-CONTRACT.md` 附录、`docs/METHODOLOGY.md` §148.7、`training/README.md` §五对齐为“只由 ppo-train/pg-train/supfit-gd 开臂预检消费”；旧夜班 HANDOFF/FINDING/LIVE-LINES 中“可训练性入池/补 D234”提案逐处标作废并保留为训练侧诊断。分析见 `docs/research/FINDING-2026-12-21-gate-guard-and-trainability-boundary.md`。
- **D205 门号抽取假红修复**：`V3-D1221-CMN2`、裸写 `D1221-MX8`、`D1200-s13` 等连字符包名不再被当成门号（此前把包名里的厂商数字读成未注册门）；新增合成对照，真正不存在的门号仍会被抓。
- **本轮定向验证（不引用全量）**：`node tools/full-gate-guard.mjs --selftest` 全绿（无理由整轮 exit2 / 定向不误伤 / `--plan` 不起门）；`node tools/np-test.mjs --only=D234` 1/1、`--only=D205` 1/1；`node tools/pool-add.mjs --audit` 正常、无训练字段。

- **2P 结算相位去掉固定偏置**：`turnOrder` 不再对 `n<=2` 永远返回 `[0,1]`；有盐（页面每局、训练每局都有；含盐值 0）时与多人同式按本局相位轮换，回合末多项挑衅违约也改走 `turnOrder`。修掉“双方违约+双方铁索固定 0 号座胜”与“同层过载炮/天火+铁索固定 pid0 多掉一血”；铁索仍是一次性，先有效触发的一份消耗连边。只有**未设盐**的旧夹具保留 `[0,1]` 兼容。规则同步 RULES-2P R56/R65b、RULES-NP N2/N9。
- **原型制御反伤不递归**：`protoReflectAll` 只对进入决算时已记账的快照算总额；反伤带 `protoReflect` 标记，打到另一面原型/全息屏障直接穿透且不再回写该盾的待反清单。修掉血量随 `_proto` 键/记账顺序变化（同一案例反序时旧实现为 3/3/3、正序为 3/0/3；现两者均 3/0/3）。规则同步 RULES-2P R24。
- **人类镜面复制蓄能可选珠**：点镜面反射先弹“若复制到蓄能，存电珠还是爆珠”，该选择贯穿两段目标选择并进入 `attemptAction.opt.bead`；AI 仍由候选 `bead`。修掉人类路径恒传 null → 引擎回落电珠、与 AI 按 `BeadChoice` 选缺珠不一致。规则同步 RULES-NP N14。
- **文案对齐**：RULES-NP N23 的归因句改为与最终口径一致（破层 `byPids` 与光伤 `sourceShares` 都按全体施放者均分，不按发次/座位分配）；`state.js` 的免费回合费用注释改为实际 R48（能量前置在回魂免费回合也豁免）。
- **验证**：`tools/spec-run.mjs` **123/123**（新增 R65c 2P 违约+铁索换相位胜者对调、R56b 炮/天火+铁索换相位掉血对调、R24b 原型反伤反序记账同结果）；真实 Chrome `smoke.mjs --http` 全过、无 JS errors，新增 4 条镜面选珠真人路径断言；`audit-register-coverage` 全绿。
- **规则换代重测（权重逐字节未动）**：规则指纹 `a44c0862` → 最终 **`b49c0ee9`**。2P 线上包 20×40 考卷平均 **98.75%**/最差 **80.00%**；3P 线上包 eval-5p 40 局×35 组合 seed 77000：1st **53.9%** / 严胜 **53.2%** / top2 **76.2%**（`examScoreAtBuild=0.532`）。全池技能报告 **24/24**、两阶段 `fail=0`，真包夹具换代 `fx-pool1220v3e → fx-pool1221a`（补上 v2.4.3 扩池后 hard 头四名换成 CMN2、MX8、DIV-H6-P2、DIV-LES-P2 四枚新进、soft 头仍 CMB-9101 的失配）；`pool-2p-dist` 20 格×24 枚×80 局重生成；canonical 人席表 90210/90211 各 50 行重测（`fp=b49c0ee9 · poolSig=ea0942556216`）；Arena 噪声地板 24 枚×6 粒 seed 重测并写新 `fp`（极差 min 11.55 / 中位 24.11 / max 40.73 pt）。
- **发布同步**：README/CHANGELOG/index 程序版本 `v2.4.4`；缓存戳与池清单/分片 `epirus283 → epirus284`。全量 `np-test.mjs` **170/170**。

## v2.4.3 — 12-21（白班净增扩池 `20 → 24` · `hard 12 / soft 12` ‖ 复制 `W2` 配方四枚零例外通道自动成员 ‖ 缓存戳 `epirus283`）

- **按用户口径只扩不裁**：以已验证的 `W2` 配方（`v2` 原件重迁移 + `bagFix=1 seqOutV2=1` + 20 格考卷桌形 + `--crossFireW=0.20 --zeroThreatDefPen=0.12`）跑 11 臂，筛出 **4 枚全绿自动成员**净增入池（`invited=0 / promoteVerdict=pass / seatKill=0`，按 6 粒聚合 `shortR ± SE` 严格单调定档）：
  - **`hard +2`**：`V3-D1221-CMN2.bak`（`shortR 0.401±0.060` ‖ `G4/long 2.7%`、`G5/long 3%` ‖ 2P `98.47%/76.88%` ‖ `mine=35.7` 补 `hard` 首张真·有效埋雷票 + `ring=断6.2%/长6.39`）、`V3-D1221-MX8.bak`（`shortR 0.372±0.060` ‖ `G4/long 15.7%`、`G5/long 15%` ‖ 2P `97.84%/77.50%` ‖ `cannon=68.4` + `railgun=93.9`）。
  - **`soft +2`**：`V3-D1221-EFF2.bak`（`shortR 0.316±0.086` ‖ `G4/long 41.7%`、`G5/long 1%` ‖ 2P `98.25%/67.50%` ‖ `u=25/30`，8 有效票含 `bigT=62.2 / cannon=80.4 / taunt=98.2 / proto=53.1`）、`V3-D1221-T1B2.bak`（`shortR -0.315±0.043` ‖ `G4/long 41.3%`、`G5/long 0%` ‖ 2P `94.28%/35.00%` ‖ `u=23/30`，7 有效票含 `transfer=59.1 / laserEye=50.6 / taunt=100`）。
  - 本轮未入池候选留存盘上供对照（`V3-D1221-T1B.bak`, `V3-D1221-SIX2.bak`, `V3-D1221-EFF.bak`, `V3-D1221-RSH2.bak`, `V3-D1221-CMN.bak`, `V3-D1221-ISL2.bak`, `V3-D1221-SIX2B.bak`）。
- **按动态比例门槛（`T1=ceil(2n/3)=8 / T2=ceil(n/2)=6 / T3=ceil(n/4)=3 / T4=1`）重算 `gap-effect-table.mjs`**：**`tank` 升 `OK`（`6/6, 6/6`）**、**`cannon` 脱离 `SHORT`**（hard `0→3` 会用 / `0→1` 有效；soft `2→3` 会用 / `1→2` 有效）、`hard mine` **`0→1` 有效（`35.7%`）**、`hard railgun` `4→5`、`hard ring` `3→4`、`soft bigT` `2→3`、`soft sword` `5→7`、`soft laserEye` `1→2`、`soft transfer` `3→4`、`soft proto` `4→6`、`soft ring` `6→8`、`soft taunt` `3→5`。
- **多样性与人席账（诚实留痕）**：4N 牌面边际 JSD（276 对）`P10 0.0616 / 中位 0.1394 / P90 0.2272`，**`V3-D1221-T1B2.bak` 成为最孤成员（`.0839`）**；`V3-D1221-CMN2.bak ↔ V3-Q1221-M1B.bak` 权重不同（`eeff64fe ≠ 06e05e04`）但 4N JSD 仅 `.0061`（跨带 `hard`/`soft`，后续可考虑另造不同血统雷票）。canonical `90210/90211`（`poolSig=ea0942556216`）**`22/24` 为 `seatKill=0`**，仅 2 枚旧件仍标 `invited=1`。
- **难度阶梯重跑（`diff-ladder-claims.mjs`，8 组 × 8 seed × 1000 局 = 64 格，按用户要求跳过 `6P/7P` 并已移出 `modes`）**：**全部 16 个相邻对正序且 ≥6.4σ**——`2P multi` `4.65±0.65 (7.11σ) ‖ 7.08±1.10 (6.42σ)`、`2P long` `7.94±0.70 (11.39σ) ‖ 8.74±1.06 (8.25σ)`、`3P multi` `8.41±1.01 (8.31σ) ‖ 9.19±0.68 (13.46σ)`、`3P long` `11.15±0.78 (14.24σ) ‖ 13.30±0.66 (20.08σ)`、`5P multi` `5.33±0.74 (7.22σ) ‖ 8.31±0.58 (14.31σ)`、`5P long` `6.63±0.43 (15.57σ) ‖ 13.73±0.44 (31.17σ)`、`8P multi` `3.02±0.43 (6.97σ) ‖ 4.09±0.54 (7.59σ)`、**`8P long` `2.17±0.23 (9.34σ) ‖ 6.01±0.33 (18.03σ)`**（最窄对由 20 枚时的 `1.9σ–2.25σ` 大幅拉开至 `6.42σ`）。
- **修表与收口**：修复 `champion-map/data/page/promote.tsv` 末尾 3 行（484/486/491）缺失尾部制表符；补齐 4 枚 `Stage 1/2`、`arena-noise-floor`、`arenaB` exam/page、`pool-2p-dist`（20×24）、`skill-report.html`（`470,362` 字节，24 枚 `missing=0, stage2Missing=0`）、`js/pool-manifest.js`（24 片）、`champion-map/index.html`（`rebuild-map 105 PASS / 0 FAIL`）；版本戳同步 `v2.4.3 / epirus283`。

## v2.4.2 — 12-21 夜班续班（第四枚同带顶替 `V3-STYL-MX8CN → V3-Q1221-W2` ‖ 破口旋钮的正确落点 ‖ 池仍 20 枚 `hard 10 / soft 10` ‖ 缓存戳 `epirus282`）

- **入池仍走自动成员，零例外通道**：`V3-Q1221-W2`（soft）四道门全过——`selftest3` 六腿全绿（**第⑥道留痕的首枚实战件**）‖ 上槽体检 `pass`（0 条阻断）‖ 2P 相对入池闸 `PASS`（平均 97.70% ‖ 最差格 56.79% ‖ 成片落后 **0 格**）‖ 人席否决 **0 格**（canonical 两批 `poolSig=33078b6462e1` 换代后现量）。`pool-add --audit` 终态 `members 20 ‖ hard10/soft10 ‖ untracked 0 ‖ dupWid 0 ‖ blockedAuto 0 ‖ untestedAuto 0 ‖ seatKilledAuto 0 ‖ seatUnknown 0 ‖ arenaUnknown 0 ‖ bad []`。
- **顶掉的是 `V3-STYL-MX8CN`**：不可训（`selftest3` 腿C 红，§十二）+ 按 6 粒聚合页剂量 `shortR 0.468 ± 0.087` 属跨带倒挂那批（挂在 soft 却是现役 soft 第二难）+ LOO 早判"摘它不破任何门"。退役件的 `skill-report` raw 整体挪仓外 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-21-retire\`（AGENTS §24），权重 `.bak` 留仓内供母子对照。**夹具没动**：`hard[:4] + soft[:1]` 与 `fixtures.tsv` 仍逐字相等 ⇒ 仍是 `fx-pool1220v3e`，旧读数继续属现行尺。
- **本枚的配方差**：§十五之二 逐字（v2 原件 `COMBO5K-MULTI-PPO` + `bagFix=1 seqOutV2=1` + `--arenaPool` 覆盖 2P 二十格）**只加两枚旋钮** `--crossFireW=0.20 --zeroThreatDefPen=0.12`。对照是不带这两枚的 `V3-Q1221-M8`（同一原件、同一 seed 组、同尺）：`M8` 挂 `G4/long` 最克「激光剑连刺」**68.3%**（被一行脚本打穿）‖ `W2` 最克「滚环流」**47.7%** ⇒ **破口旋钮在这条血脉上把"最克那一格"压下来 20.6pt，同时场A 还手 51.5%→51.8% 没塌**。另一臂 `W1`（原件同 `M6`）判负留档：反弹墙穿透卡零命中 + 无威胁摆架势 **75% > 60%**（`zeroThreatDefPen=0.12` 在这条血脉上**没修掉摆架势**，与 §十三之二 在已洗 v3 成员上的负结果同形）。
- **技能覆盖（按带各算、会用 + 有效双门槛）净账**：soft 带 **4 格新达标**——`ring` 会用 5→6（有效维持 6≥5）‖ `drain` 有效 2→3（线 3）‖ `taunt` 会用 2→3 且有效 2→3（线 3）‖ `transfer` 有效 2→3（线 3）；另有 `tank` 会用 4→5、`armor` 会用 3→4、`proto` 6→7、`rod` 2→3、`sword` 有效 4→5 只是更接近。**回吐 1 格**：`cannon` 的 soft 会用 3→2，跌破该带 T3 线 3 ⇒ 本班不是"纯涨"，`cannon` 的 soft 载体只剩 2 枚。表见 `docs/research/evidence-2026-12-21-night-p0/gap-effect-table-w2.txt`。
- **多样性是这枚最值钱的地方——但要说清是哪把尺**（§159 第 3 条：四把尺互不顶替）：
  - **入池普查那把**（`pool-add` 现场量，候选出手 4784 次 vs 现役）：`W2` 对现役最近邻 **0.1506**（`V3-V2-COMBO5K-P2`）‖ 次近 0.1837 ‖ 三近 0.2149，而现役"每枚最近邻"分布 P10 .0393 ‖ 中位 .0802 ‖ P90 .1307 ⇒ 按这把尺它是**池内最孤的一枚**。
  - **4N 牌面边际 JSD 那把**（`pool-concentration-4n.mjs`，~8.6 万次出手 / 30 维，分母 20 枚）：`W2` 的最近邻 **0.0792**（对 `V3-COMBO5K-M`）——**也是现役 20 枚里最大的**，但只比它顶掉的 `V3-STYL-MX8CN`（0.0790）多 0.0002 ⇒ **最近邻这一维几乎没变**。真正变的是**远端铺开**：池内 190 对 P90 `.2046 → .2287` ‖ 中位 `.1346 → .1376` ‖ P10 不变 `.0633`。
  - ⇒ 合并读法：**这枚买到的不是"离群更远"，而是"最紧的一簇之外多了一枚没人像的件"**；对照本班前三枚重迁移件在 4N 尺上的最近邻只有 .053–.063（同血统姊妹件）。"外岛靠换血统 + 改桌形造，不是在现役件上调奖励"（§159 的操作版本）这句仍然成立。账见 `pool-concentration-w2.txt`。
- **不可训与点名件**：`selftest3` 过不了的现役从 **3/20 → 2/20**（剩 `V3-HOLO-P12-P2` ‖ `V3-HL-P18HP-s7`）；`invited=1` 仍 **2**（`V3-HOLO-P12-P2` ‖ `V3-COMBO5K-M`）。
- **两条本班判读的撤回入册**（账在 [`FINDING-2026-12-21-night-v3e-and-candidates.md` §二十四/§二十五/§二十六](docs/research/FINDING-2026-12-21-night-v3e-and-candidates.md)）：① **G4 的方向**——门标题"无一行脚本能以 >60% 击败它"是**要求**，括号里"最克 68.3%"是**违反证据**，所以 `M6/M7/M8` 是**太脆被打穿**，先前"打不穿的墙 + 留破口"的判读方向是反的（判据本体 `tools/gate-drafts.mjs:374-389`）；② **分带尺的剂量**——同一枚跨 6 粒 `seedBase` 的 `shortR` **sd≈0.19** ⇒ 单行读数不足以定档，"hard .484–.978 / soft −.158–.538"那组边界作废，改按 6 粒聚合 ±SE（`band-audit2.mjs` → `band-audit2.txt`）。
- **待用户裁的新账（本班只记录不动）**：两带按聚合值有 **0.418–0.550 的重叠**、跨带倒挂 4 枚；`V3-Q1221-M2C` 定 hard 当时是**继承**被顶替那枚 `V3-V2-MINE-ARM` 的档（聚合 0.418 ± 0.060 落在 hard 段最下沿），改档是连锁操作（AGENTS §29：poolSig / 人席表 / 阶梯签名全过期），本班没动。
- **本班续班产物点名（D82）**：入池件 `V3-Q1221-W2.bak`（+ `.bak.meta.json`，已 `git add -f`）‖ 判负留档件 `V3-Q1221-W1.bak`（+ `.bak.meta.json`，同批入库，供"同一原件带/不带破口"与 `M6` 三向对照）。两者容器都是 `v:92 / obs6 / dof=287 / gen=3 / hid2=64 / n=19681`（AGENTS §16 的第一枚验尸：`W1 wid=11a7af0ed47aed89`、`W2 wid=a7b8d914fc64aca7`，与母本 `ca269ffe9a7d85c0` / `4ccdf6f8105818c9` 与同原件的 `M6 33349b3cee1f6889` / `M8 411b00ac90532fdc` 全部不同 ⇒ 旋钮真改了权重，不是空转）。
- **难度阶梯在册账随之第二次换代**（`tools/diff-ladder-claims.mjs`，`ship-pool` 从 `0/1` 回 `1/1`）：`sigOf` 含名册哈希 ⇒ 动一枚成员整批过期。本批 11 组 × 2 对 × 8 粒 seed 逐粒重跑（`ladder-w3/`）。台阶全在且比 02:1x 那批更清楚：`pool:multi` **+7.24 ±0.75 ‖ +4.25 ±0.33**（上批 +6.57 ‖ +4.00）‖ `pool:long` +12.47 ±0.93 ‖ +5.11 ±0.53 ‖ `pool:2p` +5.21 ±0.68 ‖ +4.55 ±0.48。**上一批唯一"判并列"的 `pool8:long`（+0.74 ±0.39，σ=1.9）本次回到分得开（+1.14 ±0.29，σ=3.9）**——这一格三次读数 0.64 → 0.74 → 1.14 全在 2σ 线附近，**它是贴线格，别拿它当"台阶稳不稳"的证据**；要它稳得动 8 人档的抽法/注入。`single:*` 的 `hard→regular` 恒等 `0 ±0` 属定义使然（两端同包）。`humanAnchor` 同批复算仍逐位 **26.5%** ⇒ 尺没换。账见 [`FINDING §二十八`](docs/research/FINDING-2026-12-21-night-v3e-and-candidates.md)。
- **换戳**：`index.html` 23 处 `?v=epirus281 → epirus282`、`程序 v2.4.1 → v2.4.2`；`js/pool-manifest.js` + `js/pool-packs/`（20 片 7962 KB）+ `js/bundled-champion-pool.js`（7959 KB）重烘；`champion-map/index.html` 由 `measure-point --bake` 的 `rebuild-map` 同步（页内自检 0 FAIL ‖ 105 断言全过）。

## v2.4.1 — 12-21 夜班（换代债的补救：三枚同带顶替 `V3-PFSP-C1-CANM / V3-V2-MINE-ARM / V3-V2-E3B-F60-W2 → V3-Q1221-M1B / M2C / M4` ‖ 池仍 20 枚 `hard 10 / soft 10` ‖ 缓存戳 `epirus281`）

- **入池动作全部走自动成员**（不带 `--invite` / `--seat=` / `--arena=0` 任何例外通道，AGENTS §25）：三枚新件的体检都 `pass`、2P 相对入池闸都 `PASS`（无结构性零 ‖ 成片落后 1/1/1 格，线 3）、人席否决 `0` 格。`pool-add --audit`：`untracked 0 ‖ dupWid 0 ‖ blockedAuto 0 ‖ untestedAuto 0 ‖ seatKilledAuto 0 ‖ seatUnknown 0 ‖ arenaUnknown 0`。
- **做法是"补救"而不是"再发现"**：`distill-v3`（12-20 换代用的那条通道）在仓里没有实现 ⇒ 不可重跑；在册证据是同尺 A/B 的 **18 对母子 122 条受损**（清零 65 ‖ 剂量掉 45 ‖ 率掉 12）。本班因此**拿 v2 原件在 v3 规则下重做迁移**（`ppo-train --up=<v2原件> --bagFix=1 --seqOutV2=1`，`--arenaPool` 覆盖 `tools/p2-baselines.mjs` 那 20 格），配方逐字见 [`FINDING-2026-12-21-night-v3e-and-candidates.md` §十五之二](docs/research/FINDING-2026-12-21-night-v3e-and-candidates.md)。
- **三枚新件的实测形状**（同尺 `fx-pool1220v3e ‖ fp=a44c0862`，`--stage=1` 120 格 × 10 局）：
  - `V3-Q1221-M1B`（soft，替 `V3-PFSP-C1-CANM`，后者体检真值 `G(long) 2.41<3`）：并集 **18/30** ‖ 有效票 3（`mine ✓/78 触发 48.7%`、`ring ✓/374 断链 13.2%/均链 9.84`、`snipe ✓/2098`）‖ 场A 还手 **50.1% ±9.8** ‖ `G(long) 6.16`。这是池里**第一张真·有效埋雷票**。
  - `V3-Q1221-M2C`（hard，替 `V3-V2-MINE-ARM`，后者换代后 `mine` 覆盖 **0 手**、靠 `invited=1` 挂池）：并集 **21/30** ‖ 有效票 4（`ring ✓/3746`、`tank ✓/204 95.6`、`snipe ✓/1247`、`sword ✓/1515`）‖ 会埋雷但按次效率 **1.7%（线 25）不达**。
  - `V3-Q1221-M4`（hard，替 `V3-V2-E3B-F60-W2`，后者体检真值 `场A 还手 11.0% < 20%`）：并集 **22/30** ‖ 有效票 7（`miniT✓ ring✓ railgun✓ drain✓ proto✓ snipe✓ sword✓`）‖ 页剂量 `shortR 0.853` 属 hard 段。
- **档位按测得页剂量定，不按"顶谁的档"继承**：`M4` 的母本在 soft，但 `shortR 0.853` 高于现役 soft 上界 0.538 ⇒ 进 hard 并顶掉一条真值 block。账见 [`FINDING §十七之四`](docs/research/FINDING-2026-12-21-night-v3e-and-candidates.md)。
  - ⚠ **本班 04:1x 更正这条的读数**（[`FINDING §二十五`](docs/research/FINDING-2026-12-21-night-v3e-and-candidates.md)）：`arenaB-conditions-1214-page.tsv` 是追加表，**同一枚在 6 粒 seedBase 上能摆 sd≈0.19** ⇒ 取单行定档不够。按 6 粒聚合重算：`M4 = 0.874 ± 0.066`（原判 hard **不变**，但"0.853"与"hard .484–.978 / soft −.158–.538"那组边界作废），`M2C = 0.418 ± 0.060` 是 hard 段最下沿——**而它当时是继承被顶替那枚 `V3-V2-MINE-ARM` 的档，正违反本条写的规矩**。两带按聚合值有 0.418–0.550 的重叠、跨带倒挂 4 枚；改档是连锁操作（AGENTS §29），本班不动，列入待裁。今后定档只准用**聚合均值 ± SE（n≥6）**并点名 `--id` 标签口径（`arena-lib.mjs:294` 会把与联盟同名的被测件自己剔掉）。
- **技能覆盖按带各算后的现状（不粉饰）**：`30/30` 键仍全覆盖，但按 T1 ≥2/3 ‖ T2 ≥1/2 ‖ T3 ≥1/4 ‖ T4 ≥1/10 的**分带双门槛（会用 + 有效）**只有 `snipe` 与 T1 的 4 条无按次尺项达标；`ring` 差 hard 侧（效 3 / 需 5），`drain` 的 hard 侧补到 3/3、soft 只 2，`mine`/`miniT`/`taunt`/`transfer`/`laserEye`/`purify`/`mirror`/`rod` 均 SHORT。逐键分带账见 `docs/research/evidence-2026-12-21-night-p0/gap-effect-table-final.txt`。
- **不可训与点名件减少**：`selftest3` 现役过不了的从 **5/20 → 3/20**（`V3-HOLO-P12-P2`、`V3-DIV-LEW-P1`、`V3-HL-P18HP-s7`）；`invited=1` 从 **3 → 2**（`V3-HOLO-P12-P2`、`V3-COMBO5K-M`）。
- **量具/门禁的四处修复**：
  - `tools/pool-add.mjs` **新增第⑥道留痕：可训性**。入池当场跑 `training/proto2/selftest3.mjs`（引擎自己的六腿对账，实测 11.9s）：红腿 ⇒ **软闸**（`--invite` 可越过并写进 note），跑不成/量具不在 ⇒ **硬闸**。补的是 §十一 抓到的结构性缺口——一枚**解析梯度与数值梯度对不上**的权重此前能一路通过体检/2P/人席/地板一切门，而进池后 `ppo-train` 会拒绝在它上面开臂 ⇒ 永远修不动。**不追溯现役 3 枚红腿成员**（要不要让门为它们判红留给用户点名，账见 FINDING §二十二）。双向牙都验过：`V3-Q1221-M9` 印 `✔ 全绿` ‖ `V3-S2-T2E-MULTI` 印 `✘ 腿C 红`（与 §十一 单跑同一结论）；这段必须排在 `seatKillOf` 之前，否则被人席代次闸的 `exit(2)` 短路，一行都印不出来。
  - `tools/pool-add.mjs`：人席表代次参照此前写死为"此刻池表"，而新件的杀刀行只能由含它的名册跑出 ⇒ **任何新权重都进不了池**的死锁（12-20 `175629b7` 之后只做过退役，从没被新件试过）。改成"落地后的名册"并加 `--pool=<最终名册>` 参照；**只对入新件生效**（改档仍按此刻池，否则门 ⑮ 的跨档探针必红）。三条变异都验过会拒绝。
  - `docs/research/evidence-2026-12-21-night-p0/fill-floor.mjs`：入池前的地板行/体检 JSON 只能走量具自己的 `arenaFloorOf + appendFloor`（`--packs=` 只认池成员表 ⇒ 自锁）。
  - 记下两个静默陷阱：`pool-skill-report --stage=1 --candidate=… --bake` **只烘页不测量**（`main()` 在 bake 分支早 return）‖ `measure-point --reuse` **跳过 arena 腿**（要单跑 `arena-eval` 两档剂量）。另：`pool-add --dry` 并不干，会就地刷地板行并追加 6 行 `arenaB-conditions-page`。
- **实测成本（下一班排产用）**：`ppo-train` 一臂独占 **69–76s**（带竞争 153–240s）‖ `pool-skill-report --stage=1` **20–40s/枚** ‖ `promote-champion --dry` **130–170s** ‖ `promote-champion2p --games=140` **≈15s** ‖ `pool-2p-dist` 全表 **20s**（不是几分钟）‖ `pool-seat-canonical` 两批 ×20 枚 ×200 局/格 **≈8 分钟** ‖ `selftest3` **6–9s**。
- **难度阶梯在册账换代**（`tools/diff-ladder-claims.mjs`，门 `D234 ⑮` 因此回到 1/1 绿）：名册一换 `roster=` 签名就过期，本班按 **11 组 × 2 对相邻档 × 8 粒 seed 逐粒分次跑**重测。台阶仍在：`pool:multi` **+6.57 ±0.69 ‖ +4.00 ±0.41**（12-20 是 +6.84 ±0.89 ‖ +4.70 ±0.61）‖ `pool:long` +11.16 ±0.87 ‖ +4.26 ±0.54 ‖ `pool:2p` +5.69 ±0.63 ‖ +5.43 ±0.47。**唯一从"分得开"变成"判并列"的是 `pool8:long` 的 `lv:hard→lv:regular`（+0.74 ±0.39，σ=1.9 < 2）** ⇒ 8 人桌长程那格随名册落进噪声里，按 `rule` 写 `sep:false`，不谎称分得开。`single:*` 的 `hard→regular` 恒等 `0.00 ±0.00` 是定义使然（席位同包）。`humanAnchor` 同批复算仍逐位 **26.5%** ⇒ 尺没换。
- **顺带修掉一条量具缺陷**：`tools/probe-diff-ladder.mjs:57` 的 `Number(flag('seed', 77000))` 把 `--seed=77000..77007`（在册账 source 里就这么写着）吃成 **NaN**，`mulberry32(NaN)` 不报错 ⇒ 桌照跑、报表照出 σ，只有内容是坏的（同命令单 seed 是 9.0 / 13.5 / 18.6，写成范围成 0.0 / 0.0 / 60.0）。已补 fail-fast，并把整批改写成逐 seed 分次跑 + `ladder-agg.mjs` 聚合（`mean ± SE(ddof=1)/√n`，`sep = |d| ≥ 2·SE`）。**凡照范围语法跑出的旧读数属另一张桌，不与本批混表**（AGENTS §8）。
- **本班新产物点名留档**（权重 + 逐枚 `.bak.meta.json` 都在 `docs/artifacts/`，AGENTS §17 的默认落盘规矩）：入池三枚 `V3-Q1221-M1B.bak, V3-Q1221-M2C.bak, V3-Q1221-M4.bak` ‖ 候选六枚 `V3-Q1221-M3.bak, V3-Q1221-M5.bak, V3-Q1221-M6.bak, V3-Q1221-M7.bak, V3-Q1221-M8.bak, V3-Q1221-M9.bak`（判决与挂点见 [`FINDING-2026-12-21-night-v3e-and-candidates.md`](docs/research/FINDING-2026-12-21-night-v3e-and-candidates.md) §十七）‖ 上一班回退件 `V3-R1220-CANNON.bak, V3-R1220-CANNON2.bak, V3-R1220-MINIT.bak, V3-R1220-RING.bak, V3-R1220-TAUNT.bak, V2EC3A-RSH2-s2.bak` 仍留仓内供母子对照，不入池。
- **留破口旋钮的负结果（B3 体检账落地）**：`crossFireW=0.20 + zeroThreatDefPen=0.12 + privCritic=1 + placeW=0.35` 加在**已洗过的 v3 成员** `V3-V2-E3B-F60-W2` 上，`G4/G5` 确实全过，但**场A 还手 11.0% → 2.3%**（线 20，阻断）‖ `bigT 114 手→0` ‖ `unionN 19→18` ‖ 反制者期望损失 mean 只剩 3.6% ⇒ 它是用"整包变软"换的 G4，不是留下可被打穿的形状。**破口旋钮只许加在 v2 原件重迁移这条血脉上**（M6 的场A 本有 41.9% 可保），据此发第三波 `V3-Q1221-W1`（原件同 M6）‖ `V3-Q1221-W2`（原件同 M8）；预注册判据与账见 [`FINDING §十九/§二十一`](docs/research/FINDING-2026-12-21-night-v3e-and-candidates.md)。
- **聚集度的换代前后对照**（同一把尺 = 4N 牌面边际 JSD，`pool-concentration-4n.mjs` → `pool-concentration-final.txt`）：池内 190 对中位 `.1361 → .1346`（**没动**）‖ P10 `.0612 → .0633` ‖ P90 `.2121 → .2046`；有 <0.05 近邻的成员 `11/20 → 9/20`；唯一低于入池近重复闸 .02 的那一对（`V3-V2-MINE-ARM ↔ V3-MINE-H5-P1` = .0181）随退役消失，最紧对变成 `.0235`（`V3-DIV-H6-P2 ↔ V3-HOLO-P12-P2`）。三枚新件的最近邻 `.0534–.0633`，比 9 枚现役件离群更远。⇒ 本班买到的是"近重复对消失"，**不是"池子变散"**；现池最紧的一簇仍在 hard 头部，而 §159 已在册"同血统调奖励造不出外岛"、本班 §十一又判死"盘上现成远件全部不可训" ⇒ 真加外岛只剩冷启动新血统这一条路线。
- **其余未完项**：`V3-HOLO-P12-P2` 的替代件 `V3-Q1221-M9` 三项都好但 `seatKill=2` ⇒ 需点名，未进；`V3-DIV-LEW-P1` 的重迁移 `M3` 会把 `purify` 洗到 0 手（低频键补不回）⇒ 没顶；`M6/M7/M8` 三枚都栽在 `G4「无一行脚本能以 >60% 击败它」` ⇒ 留候选。
- ⚠ **04:1x 撤回一条机制判读**（[`FINDING §二十四`](docs/research/FINDING-2026-12-21-night-v3e-and-candidates.md)）：读了判据本体 `tools/gate-drafts.mjs:374-389`（`hardFail = worst[1] > 60`）后发现，门标题那句是**要求**、括号里的"最克 68.3%"是**违反它的证据** ⇒ `M6/M7/M8` 是**被一行脚本打穿（太脆）**，不是"打不穿的墙"；夜班先前给的"留破口"药方方向也是反的。四枚同尺并排后全对上：`M8` 最克 68.3% ✗ ‖ `B3` 18.3% ✔ 但场A 塌到 2.3% ‖ **`W2` 47.7% ✔ 且场A 51.8% ‖ 并集 25/30**——同一根旋钮，剂量与血脉不同，落点差三倍。**教训入册**：凡门标题长得像陈述句，必须去读它 `gate(…, <条件>, …)` 的第二参数。

## v2.4.0 — 12-20（全池迁移 `bagFix=1 + seqOutV2=1` ‖ 新开家族 `29` · 精简至 20 枚 `hard 10 / soft 10` · `30/30` 技能全覆盖 ‖ 缓存戳 `epirus279`）

- **全池代次迁移（`rulesFingerprint=a44c0862`）**：解决此前在册 25 枚全为 `bagFix=0`（30 维 `self.bag23` 死特征 + `beadAfford` 异常）且 7 枚 `seqOutV2=0` 的遗留问题。以 `make-canon-init.mjs` 冷启（`bagFix=1, seqOutV2=1, 19,681 参数`）→ 双教师跨代蒸馏（`pack:<旧包>` + `toolkit` / `antiReflect`）→ `8000g` 混合对抗 PPO 重训；**新开家族 `29`**（`2.0 v3 obs6 bagFix=1+seqOutV2=1 迁移线（12-20）`），`parentOf` 指向对应旧教师包、`parentSrc=distill-v3`（`viewer.mjs` 白名单已放行，按虚线边渲染），`ts` 直读包内 `META.ts`（`check-lineage` `20/20` 钟域对账通过）。
- **精简 25 → 20 枚（`hard 10 / soft 10`），保 `30/30` 技能全覆盖**，并按实际强度执行 **2 对 2 换带**（`V3-COMBO5K-M, V3-PFSP-C1-CANM → soft`；`V3-HP-ARM-SOUP, V3-V2-E3B-F60-W2 → hard`；修复旧父包继承分带导致的 `2P multi` 倒挂 `40.5/37.5/36.6%` → `29.6/37.1/44.1%`，多人 `ΔarR` `+0.398 → +0.482`）：
  - `hard 10`：`V3-DIV-H6-P2.bak`, `V3-DIV-LES-P2.bak`, `V3-HOLO-P12-P2.bak`, `V3-HP-ARM-SOUP.bak`, `V3-T8-HLSOUP.bak`, `V3-TAR9-FIX.bak`, `V3-V2-DG-MIR4.bak`, `V3-V2-E3B-F60-W2.bak`, `V3-V2-ECO3-MIR-P3.bak`, `V3-V2-MINE-ARM.bak`
  - `soft 10`：`V3-CMB-9101.bak`, `V3-COMBO5K-M.bak`, `V3-DIV-LEW-P1.bak`, `V3-HL-P18HP-s7.bak`, `V3-LEW64-KIT.bak`, `V3-MINE-H5-P1.bak`, `V3-PFSP-C1-CANM.bak`, `V3-STYL-MX8CN.bak`, `V3-V2-COMBO5K-P2.bak`, `V3-V2-FS-CLEAN.bak`
  - 其余入册未入池过渡件：`V3-HOLO-P12-s7.bak`, `V3-HOLO-P12-P1.bak`, `V3-V2-ECO3-MIR.bak`, `V3-V2-ECO3-MIR-P1.bak`, `V3-V2-ECO3-MIR-P2.bak`。
- **修复人类原型死锁**：`tools/audit-lib.mjs` 中 `重火力+反弹` 原先在 `ep<2` 时无条件回退 `pickReflectSpam`（永不攒气，开局 `ep=0` 后与 `全程刷反弹` 逐位重合）；改为零威胁/血厚奇数回合攒气至 `ep=2`，复测 `21.7% / 75.0% / 30.0%` 全部区分。
- **实测账与已知未完项（全部现算，不粉饰）**：
  - Stage-1（`fx-pool1220v3c`, 20/20 `fail=0`）：**`30/30` 技能全覆盖**（`dualGun 2/20`、`purify 1/20`、`mirror 1/20`、`mine 2/20`、`miniT 3/20`、`taunt 4/20`、`laserEye 3/20`、`rod 3/20`、`cannon 6/20`、`firestorm 10/20`、`transfer 9/20`、`armor 15/20`、`tank 11/20`、`proto 17/20`、`holo 9/20`、`curse 11/20`、`railgun 14/20`、`bigT 13/20`、`ring 7/20`、`drain 7/20`）；`JSD<0.02` 为 `0` 对、`<0.05` 为 `2` 对（分母 190）。
  - `pool-2p-dist`（20 格 × 20 枚，`games=80`）、`exam4n-arena-1214{,-page}`、`arena-noise-floor-1214`（6 seeds，`接线自证 max Δ=0.0040pt`）、20 枚真实 85 维 `behavior-signatures` 与分版投影已重烘；`rebuild-map` 页内自检 **`105 PASS / 0 FAIL`**；`audit-register-coverage` **全绿**；`js/bundled-champion{,-3p}.js` 权重未动、按 `a44c0862` 重跑考卷（2P `98.75%/80.00%`、5P `1st=53.9%/严胜=53.2%/top2=76.2%`）并更新 META 指纹。
  - **难度阶梯重跑（`diff-ladder-claims.mjs`，8 seed × 1000 局/档 × `2,3,5,6,7,8P` × `multi,long` = 96 格）**：**9 条在册列族 18 个相邻对全部正序且 ≥2σ**（`2P multi` `7.53±0.81=9.34σ` ‖ `7.00±0.70=10.06σ`；`5P multi` `4.70±0.61=7.76σ` ‖ `6.84±0.89=7.70σ`；`5P long` `4.61±0.36=12.66σ` ‖ `11.06±0.51=21.56σ`；`8P multi` `1.34±0.39=3.41σ` ‖ `2.94±0.44=6.70σ`；最窄一档 `pool8:long` 困难→普通 `0.64±0.28=2.25σ`）；`humanAnchor` 复测 `26.5%` 逐位不变。
  - **人席微压线待精修**：canonical `90210/90211` 人席表（`poolSig=12a810466fc7`）上 **`17/20` 为 `seatKill=0`**（`V3-V2-ECO3-MIR-P3` 已清零），3 枚微压线暂标 `invited=1` 过门 `D234 ③`：`V3-V2-MINE-ARM`（`hard, kill=1`: `long·全程刷反弹 33.5/27.5`）、`V3-HOLO-P12-P2`（`hard, kill=2`: `multi/long·攒钱+反弹 41.5/44.5, 51/53.5`）、`V3-COMBO5K-M`（`soft, kill=1`: `long·攒钱+反弹 42/40`）。
- **中间包入图与趋势/报告页同步**：补入 3 枚调参续训中间包（`V3-V2-ECO3-MIR.bak`、`V3-V2-ECO3-MIR-P1.bak`、`V3-HOLO-P12-P1.bak`）并接通真实 `seedpack-wid` 实线链（`ECO3-MIR` 4 步链与 `HOLO-P12` 分叉树，`check-lineage` `2.0 rows=416`）；放宽谱系图缩放上限（`tKx: 0.25–240`、`tKy: 0.25–40`）；修复 `build-trends.mjs` 旧 `coords-view.tsv` 路径并重烘 `skill-report.html`（20 枚 `missing=0`）与 `trends.html`（`767.1 KB`）。
- 版本戳四方同步 `v2.4.0 / epirus279`（`index.html`、`README.md`、`CHANGELOG.md`、`pages.yml` 自动解析 `?v=`）。

## v2.3.33 — 12-20（用库件 `V2-MINE-ARM-PPO` 把 `mine` 补回 ⇒ 池 24 → 25 · hard 12 / soft 13 ‖ 缓存戳 `epirus278`）

- **不训练也补上了 §155 唯一的缺口**：v2.3.32 收口后 `mine` 只剩 4/24（目标 `round(24/5)=5`）。普查库内带雷血统的七枚在册件（`docs/research/evidence-2026-12-20-seat-vintage/mine-replacement-screen.cjs`），用现行尺逐腿筛：两枚 2P 直接有结构性零（`RGMNW64-MINE3-PPO` 最差 `0.00%`、`V2-CMINE-CLEAN4` 最差 `0.00%`），五枚过 2P 相对闸；人席两批（`90210/90211 × multi,long × 200 局`）里五枚的 `long·全程刷反弹` 只有 **0.0–11.0%**（正是本夜退役的三枚栽的那一维）。⚠ **名字不可信**：`V2-MINE-CLEAN` 2P/人席/体检全过，但 60 局卡影像是**一枚雷都不埋**（`mine` 缺席），`MINE-H5-P4` 同样 0 ⇒ 只有 `V2-MINE-ARM-PPO`（`mine 5%`）与 `V2-CMINE-ARM6-PPO`（`mine 1%`）真有雷量。
- **入池走完整链**（AGENTS §20，一次跑完不拆半截）：`pool-add --dry` 两道闸全绿（2P 相对 PASS、上槽体检 pass、人席否决 0 格）→ 真写成 `wid 15898114cdb752b0` → 普查 `Stage-1/2 并集 22/30 ‖ 强度 26 技（消融 11）` → 牌面距离最近邻 `MINE-H5-P1 0.0450`，**不落近重复档**（但低于池中位最近邻 0.0618，算收窄，记在账上）→ `build-pool-bundle --split` → `rebuild-map` 页内自检 **`105 PASS / 0 FAIL`**（**图壳这次放它过了**，与 `V2C2P-RSH-s1` 被挡形成对照）。
- **换代在册账全部重跑到同一代次**：`pool-2p-dist --jobs=8 --games=80` ⇒ 20 格 × 25 枚 ‖ `poolSig=499d5d0a1664`；`pool-seat-canonical --force --jobs=6` ⇒ 两批各 52 行（基准 + 25 枚 × 两模式）同 `poolSig`；`check-canonical-seat ✅ 25 枚 × 1 对`；`pool-add --refresh --dry` 要改 0 行；`--audit` `members 25 ‖ hard 12/soft 13 ‖ seatKilledAuto 0 ‖ bad=[]`。**新加的 `poolSig` 分母闸在这次自证有效**：入池那一刻 `p2-baselines` 与 `check-canonical-seat` 双双响亮拒绝旧签名（`f0bd563d4702 ≠ 499d5d0a1664`），而不是让候选拿着上一代名单的分布过关。
- 现算账（25 枚）：`mine 5/25` 达标 ⇒ **十项目标全达标**（`armor/tank 13/25` 半池、`proto 10`、`taunt 9`、`cannon 8`、`miniT 6`、`firestorm 6`、`transfer 5`、`laserEye 5`）‖ 蓄能闭环 `11` / 天火闭环 `4`（新件两头都不入票）‖ `JSD<0.02` 0 对、`<0.05` **4 对**（分母 300）‖ 基石 `railgun 19/25`、`ring 19/25`、`bigT 15/25`、`rod 5/25`、`mirror 2/25`、`dualGun 1/25`。
- **难度阶梯按 25 枚名单第三次重跑**（`8 seed × 1000 局/档 × {2,3,5,6,7,8}P × {multi,long}` = 96 格）：18 个在册相邻对全部正序且 ≥2σ，最窄的一档 `pool8:long` 普通→简单 `6.59±0.86 = 7.68σ`（24 枚那批是 7.02σ）；`sigOf(现表)` 三段全换（`roster=25#…` ‖ hard `12#…` ‖ sparring `13#…`）。同池 `probe-place` 四格一并重测（`5P multi 29.4/51.1/40.4` ‖ `5P long 30.0/53.3/45.5` ‖ `8P multi 34.3/44.9/38.0` ‖ `8P long 36.3/47.5/44.6`）。
- 版本戳四方同步 `v2.3.33 / epirus278`（README、CHANGELOG、`index.html` 的 `?v=` 与"程序 v2.3.33"、`pages.yml --ver=`）；`docs/research/evidence-2026-12-20-seat-vintage/append-seat-row.cjs` 新增（把候选的 probe stdout 解析成 canonical 行并按列名对齐追加，带重复行守卫）。

- **CI 抓到本班漏跑的一条在册腿（留痕）**：推 `e5834595` 之后 `gates/probe-instruments` 的 **D237 红**（`audit-register-coverage` exit 7）——新入池的 `V2-MINE-ARM-PPO` 在 `arenaB-conditions-1214.tsv` 没有行。本地那轮跑了 ship-pool / ship-promote / meta-repo / ui-contract / map-selfcheck / battle，**恰好没跑 `probe-instruments`**，而这条腿只在它里面。补跑 `node tools/arena-eval.mjs --pack=… --id=…`（`seedBase=82200 dose=exam`）后 `--part=probe-instruments 28/28` ‖ `audit-register-coverage 全绿`。**入池收口清单因此多一条**：`probe-instruments` 必须进推送前必跑，因为 `arenaB-conditions` 这张表不在 `pool-add` 的自动普查里。

## v2.3.32 — 12-20（人席尺代次合格化揭出三枚在册杀刀 ‖ 池 27 → 24 枚 · hard 12 / soft 12 ‖ canonical 人席表进产线 ‖ 缓存戳 `epirus277`）

- **canonical 人席表从"手工补行"升成产线**：新增 [`tools/pool-seat-canonical.mjs`](tools/pool-seat-canonical.mjs)（基准 `js/bundled-champion-3p.js` + 现役池逐枚 × `200 局/格` × `90210,90211` × `multi,long`，按包序连续分片流式落盘、可 `--reuse-chunks` 续跑），表尾统一带 `rulesFingerprint / measuredAt / poolSig / games`；[`champion-map/seat-rule.mjs`](champion-map/seat-rule.mjs) 出 `poolSeatSignature()` 与 `seatPairVintageErrors()` 做**唯一一份**代次校验，`pool-add`、`check-canonical-seat`、ship-pool D234⑮d 都读它。旧表原件在 [`docs/research/archive/2026-12-20-seat-vintage/`](docs/research/archive/2026-12-20-seat-vintage/)。
- **代次合格后重算，池里跳出三枚杀刀**：`V2-COMBO2P-ARM-PPO`、`Z0-P38-ZPEN`、`V2-EC3A-MINE-PPO` 全部 `seatKill 0 → 2`。用同一算法跑旧表能逐枚复现旧 `0`，排除读表偏移；三枚越线的都是 `long` 的反弹类格（`全程刷反弹 / 攒钱+反弹 / 重火力+反弹` 三列同源，只算一把尺）。
- **处置（三枚一律退役，池 27 → 24）**：`pool-add --retire` 摘行并把 skill-report raw 按 `AGENTS §24` 挪进 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-20-retire\`，`.bak` 与图列纯数字留仓；四枚孤儿分片同批挪走。修复尝试的账写进 [`FINDING-2026-12-19-overnight-candidate-screen.md`](docs/research/FINDING-2026-12-19-overnight-candidate-screen.md) 第四/五节：
  - `V2C2P-RSH-s1`（子代，wid `97de7dfbb81e08d7`）过完 2P ‖ 双 seed 人席 ‖ `promote --dry exit 0` ‖ 覆盖不倒退 ‖ Arena 同 seed +5.21pt ‖ `measure-point --bake`，**停在页内自检"现役池一枚不许落在壳外"**（过线概率场 `0.432 < 0.60`）；两组对照（还原 27 枚、留母本的 25 枚）都是 `105/0` 绿 ⇒ 红点跟着它走。根因是标签不对称：母本 `ok=0`（反弹墙两格都不达标）从来不受这条检查，子代 `okLong=1 ‖ okShort=0` 是这条线上第一个被真检查的。
  - `Z0P38-RSH-s1 / -RSH2-s2 / -RSH3-s3` 三枚场A 分别 `9.5% / 11.4% / 7.9%`（线 20%）；在位原件自己只有 `20.9% ±8.0pt`，且其中主动伤害卡 16.0%、其余靠反弹出手 70/101 凑 ⇒ 它的"会还手"与"被人席反弹格杀"同源。
  - `V2EC3A-RSH-s1 / -RSH2-s2` 一正一反两个方向（`pfsp0.45`+反弹桌 vs `defTax0.06+dmgW0.10`+攻击桌）把 `long·全程刷反弹` 从 32.0 推到 **45.5/42.0** 与 **44.0/41.5**，都更差 ⇒ 判定这条线的反弹让分不是桌形剂量能推的，停手。
- **换代后的在册账（全部现算）**：`pool-add --audit` `members 24 ‖ hard 12/soft 12 ‖ untracked 0 ‖ dupWid 0 ‖ seatKilledAuto 0 ‖ bad=[]` ‖ `check-canonical-seat ✅ 24 枚 × 1 对`（`fp=fd390b23 ‖ poolSig=f0bd563d4702 ‖ games=200`）‖ `pool-2p-dist` 重算 20 格 × 24 枚（`games=80`）并过 `p2-baselines` 直校 ‖ 进化图 `rebuild-map` 页内自检 **`105 PASS / 0 FAIL`** ‖ `probe-pool` 机器行 `members 12/12 ‖ allSameGames 0/840`。
- **代价写成明账，不留隐藏项**：`coverage-whatif` 十项目标里只剩 **`mine 4/24` 差 1**（`round(24/5)=5`），`armor/tank 12/12` 正好半池，`laserEye 5/5` 回到"恰在线、无异源余量"；蓄能闭环票 `12 → 11`。多样性反而变好：`JSD<0.05` 由 5 对降到 **3 对**，最小仍 `0.0265`（`COMBO5K-MULTI-PPO ↔ V2-E3B-F60-PPO`），分母 276 对。
- 同池 `probe-place`（`seed=20261209 × 200g`，hard/soft/mixed 顺序）：`5P multi 29.4 / 48.4 / 43.5` ‖ `5P long 30.0 / 51.4 / 44.1` ‖ `8P multi 34.3 / 47.1 / 43.1` ‖ `8P long 36.3 / 45.1 / 41.8`。
- **难度阶梯按 24 枚名单重测并同步在册账**：`docs/research/evidence-2026-12-20-seat-vintage/ladder-batch-1220.mjs`（并行 + 逐格流式落 `scratch/logs/ladder-batch-1220.jsonl`，中断可续跑）跑 `8 seed × 1000 局/档 × {2,3,5,6,7,8}P × {multi,long}` = 96 格，`docs/research/evidence-2026-12-20-seat-vintage/sync-ladder-claims-1220.cjs` 把读数与 `sigOf(现表)` 一起回填 [`tools/diff-ladder-claims.mjs`](tools/diff-ladder-claims.mjs)（数字不手打，任一格不满足 `|d| ≥ 2·se` 或翻序即拒绝写入）。9 条在册列族 18 个相邻对全部正序分得开，最窄的一档是 `pool8:multi` 困难→普通 `4.46±0.64 = 7.02σ`（上一批最窄 7.21σ）；旁证列族 2P long、3P multi/long 同批量到。
- **补掉 12-19 漏口的第二半**：`pool-2p-dist` 的相对分布表新增 `poolSig` 列（与 canonical 人席表共用 `champion-map/seat-rule.mjs` 的 `poolSeatSignature`），`tools/p2-baselines.mjs:loadPool2P` 对缺列、多签名、签名≠现役池一律 exit 2，ship-pool D234⑮c 追加"把 `poolSig` 改坏必须被拒"的正对照。**为什么必须补**：同规模的一进一退既不改规则指纹也不改枚数，只比 `rulesFingerprint` 与 `poolN` 的分母闸会一路放行，让新候选拿着上一代名单的 `med/p10` 受审。定向复跑（不是整轮）：`--part=ship-pool 1/1`。
- **交给下一班裁的一件**：图壳不变量只检查"自己声称过线"的点，`ok=0` 的历史成员因此被豁免——本夜退役的三枚里有成员正靠这条豁免一直绿着（`V2-COMBO2P-ARM-PPO` 记 `ok=0 ‖ okLong=0`）。要不要改成"`ok=0` 不许留池"或"照样必须在壳内"，属于改在册判据，夜班不动。另一件已在本班补掉：`mine` 载体缺 1 要新臂补，写在 PLAN 的 P4。

## 12-20 00:1x（通宵班 · 2P 分母门禁补牙 ‖ 候选筛选收口 · 产品/池未动）

- [`tools/p2-baselines.mjs`](tools/p2-baselines.mjs) 增加直接校验入口：除 `loadPool2P` 的指纹/缺列/缺格外，还核对 `games` 唯一且不低于 80、`n` 唯一为正。当前 `pool-2p-dist.tsv` 实测 `20 cells / poolN=27 / games=80 / fd390b23`。
- [`tools/gates/ship-pool.mjs`](tools/gates/ship-pool.mjs) 的 D234⑮c 接住页面表本身：分母池规模必须等于现役 27 枚、剂量不得低于 80，且把 `rulesFingerprint` 改成旧值后必须 exit 2；这条不只在候选加载分布时才响。
- 候选账收口：LDM 联合臂与两枚备胎均未过 G4/G5；`LDM-G5PAIR-s14` 证明短期解锁只扩菜单而不形成稀缺键行为；形状教师回补臂在核对 12-18 已关闭路线后停止且未产最终包。7 枚真池全息复筛确认 holo 仍净负，但没有同时满足出血量、名次余量与未关闭条件的母本。详见 [`FINDING-2026-12-19-overnight-candidate-screen.md`](docs/research/FINDING-2026-12-19-overnight-candidate-screen.md)。

## 12-19 23:5x（训练侧 mine 过期改窗口账 ‖ LDM 联合清场臂启动 · 产品/池未动）

- [`training/proto2/ppo-worker.mjs`](training/proto2/ppo-worker.mjs) 的内联地雷过期判据抽到 [`training/proto2/mine-shape-lib.mjs`](training/proto2/mine-shape-lib.mjs)。`--minePen` 语义收窄：自覆盖仍全罚；过期不再看上一回合的 `protoIncoming`，而是看埋设当回合起 3 个回合窗口内是否出现可引爆 incoming；窗口无 incoming 且当时 `alive>=4` 才扣 `0.75 * minePen`，小桌只记录。这样避开旧口径对 2P/3P 的三重负偏置，也修正 1 回合快照对 3 回合债务的时间错配。
- 新统计进 sidecar 与日志：`mineExpireNoArrival`、`mineExpireWithArrival`、`minePurified`；[`training/README.md`](training/README.md) 同步旗标注解。
- [`training/proto2/selftest2.mjs`](training/proto2/selftest2.mjs) 加 T21，用 5 组已知答案夹具分别钉：小桌不罚、大桌无 incoming 罚、同回合 incoming 不罚、真触发不罚、自覆盖罚前一格。`node training/train.mjs --selftest` 现跑 **39/39**，selftest3 与 browser parity 全绿。
- P1-B 现尺复筛：`LDM-T8LONG3G5-s11` 在新 `fd390b23` 分母下 `2P 98.41% / 最差 86.25%`，`gate2P PASS`（仅 combocounter 一格落后）；`promote --dry` 仍只因 G4/G5 对“只防御不还手”的 4 项阻断（94.7%/97% long ‖ 98.7%/97% multi）。开 `LDM-G5JOINT-s13` 一枚联合臂（同起点、同 anchor/payoff/珠经济，新增纯防桌 + `pierceW=0.10 / condW=0.08 / pfspTeamFrac=0.55`），不使用串行教师→PPO→教师补丁。臂 id `bcwqdcdk6`。

## v2.3.31 — 12-19 23:3x（2P 相对分母随规则指纹换代 · `epirus276`）

- **修掉一个入池假比较面**：现役池 `pool-2p-dist.tsv` 此前仍是 `c25e7c6f`，而 v2.3.29 起 `gate2P` 已用 `fd390b23` 的新 2P 读数判候选；旧分布会把新成绩放到旧池子上比。现在 [`tools/p2-baselines.mjs`](tools/p2-baselines.mjs) 的 `loadPool2P` 对缺 `rulesFingerprint` 列、混入多个指纹、指纹与当前值不同三种情况都响亮 exit 2，**不许静默退化成绝对 50% 口径**。
- **分母工具不再自锁**：[`tools/pool-2p-dist.mjs`](tools/pool-2p-dist.mjs) 新增 `--jobs=1..8`；它调用 [`tools/promote-champion2p.mjs`](tools/promote-champion2p.mjs) 时传 `--gate2p=0`，只收原始 20 格读数、不拿旧表判新表。默认行为仍执行相对闸。本次 27 枚 × 20 格 × 80 局重算，产物全量 `fd390b23 / n=27 / games=80`。
- **发布账**：[`docs/RULES-NP.md`](docs/RULES-NP.md) 补“规则／脚本换代后的读数刷新账”，明确内置 bundle、27 枚 skill-report、Arena、2P 分母、阶梯账和四方版本戳各自的执法点与刷新入口；历史旧表保留旧 `fp`，不回填假新。
- **验证**：`ship-pool` D234 **1/1** ‖ `probe-instruments` **28/28** ‖ `meta-repo` 待本笔版本同步后复核；`promote-champion2p` 默认相对判决未改，仅新增显式原始模式。

## v2.3.30 — 12-19 23:2x（简单档 5–8P 放开两席脚本 · `epirus275`）

- **档位装配**：`lv:sparring.scriptMix` 保持逐席 `p=0.35`，但通过 `byN` 将 **5–8P 的脚本席上限放宽到 2 席**；2P 仍不掺、3P / 4P 仍最多 1 席。第一席固定 `st:mix`，第二席才会取 `st:toolkit`。规则说明面板、README 与 [`docs/POOL-CONTRACT.md`](docs/POOL-CONTRACT.md) 同步；权重与规则指纹未动。
- **配对阶梯重测**：2/3/5P 用 `scratch/ladder-batch-1219.mjs 8 1000`，6/7/8P 用 `scratch/ladder-batch-1230-extra.mjs 8 8 "6,7,8"`，均为 **8 seed 77000..77007 × 1000 局/档 · 同 seed 跨档逐局配对**。在册相邻台阶扩成 18 条且全部正序分得开：2P multi `15.03σ / 7.21σ`、2P long `16.92σ / 15.19σ`、5P multi `21.60σ / 14.94σ`、5P long `22.53σ / 27.49σ`，新增 6/7/8P 的 12 条最低 `10.69σ`。`st:mix` 人类替身锚复算仍 **26.5%**；`single:*` 不吃池名册与本档掺席，沿用旧读数。
- **验证（定向，不是整轮）**：`ship-pool` D234 **1/1** ‖ `meta-lint` **3/3** ‖ `probe-instruments` **28/28** ‖ `ui-contract` **9/9** ‖ `file://` 与 HTTP 懒加载 smoke 均 **SMOKE OK** ‖ `np-probe` **18/18**、无 JS 错误。版本戳同步 `v2.3.30 / epirus275`，重建 `js/bundled-champion-pool.js`、`js/pool-manifest.js` 与 `js/pool-packs/`。

## v2.3.29 — 12-19 19:2x（规则公平性与 UI 修复 · `epirus274` · 规则指纹 `fd390b23`）

- **暗选珠种不再泄漏给实战 AI**：`js/train/bots.js` 的杂货铺计划层与人类路数只读“对手持有珠”（不区分电/爆），`js/train/policy.js` 的两条 v7 前摇特征也改为“持珠+资源”公开信息；`obs6` 现役池不受影响，训练侧作弊教师通道未改。D22 回归覆盖 v7 特征、实战脚本与同状态席位顺序纯净性。
- **脚本不再共享跨席位记忆**：移除 `bots.js` 的模块级 `__mem` 与 `__pbMem`，改从 `state.events` 公开行动史恢复最近生效技能；插入另一席评估不再改变同一状态下原席位选择。**阶梯电平换尺**：`st:mix` 替身锚随脚本公平化由 30.0% 重算为 26.5%（200 局 seed 77000），旧 `st:mix` 读数成为旧 vintage，不与新数混比。
- **多发激光眼同时结算**：同目标 k 发合计破 min(k,层数) 层，余下每发 1 光伤；每次破层事件写全体 `byPids`、每条光伤写全体 `sourceShares`，辅助与伤害均分。同步更新 RULES-2P / RULES-NP / 卡面 / 规则说明与 D258。
- **核心与交互修复**：蓄能 `bead` 仅允许 `elec|boom`，非法值作废且不覆写玩家字段；复盘滑杆增量更新不再重建 DOM，支持连续拖动/键盘并补 `aria-label`/`aria-valuetext`；目标/结算/复盘弹层补焦点循环、初始焦点归还与 dialog 语义；页签支持方向键；非法种子明确提示已改用随机种子。
- **产线工具**：`gate-drafts-parallel.mjs` 汇总全部子进程失败码并拒绝未知参数；`promote-dry-batch.mjs` 拒绝未知参数与非法 `--jobs`。
- **Arena 读数同步（CI D237 修复）**：规则指纹换代后按现行流程重算 27 枚现役池 `exam4n-arena-page-1214.tsv`（`fail=0`）并重测 `arena-noise-floor-1214.tsv` 6 粒地板（接线自证最大偏差 `0.0024pt`，极差 min `9.29` / 中位 `20.56` / max `44.34pt`）；`arenaB-conditions-1214-page.tsv` 追加新指纹留痕。
- **复测**：`spec-run` 120/120；`engine-rules` 64/64；`engine-fuzz` 13/13；`ui-contract` 9/9；训练 `selftest` 38 条及浏览器/训练镜像逐位对齐；真实 Chrome 复测滑杆、焦点、页签、非法种子无 JS 错误。内置 2P 考卷 98.75%/最差 80.00%、5P 考卷 1st 55.2%/严胜 55.2% 复跑一致；27 枚池 skill-report 按新指纹重扫并烘焙，权重未动。

## v2.3.28 — 12-19 17:2x（换代：`HP-ARM-SOUP-G` 提效融合入 `soft` 带替 `V2-ARM-CLEAN` · `epirus273` · 5 枚代表对照进图）

- **这枚是怎么挑出来的**：在 `V2-ARM-CLEAN` 上跑 4 批 12 臂单变量 `holoPen` 试验，证明续训 `proto` 坍缩与 `G4[multi]` 珠爆发呈严格单调负相关（`proto 32→66→126–131→173→182→187` 对应 `99.7%→99.3%→75–78.7%→60.3%→53.0%→41.0%`）；用强锚定或同盆地融合守住防御盆地后，**`HP-ARM-SOUP-G`**（`0.50 V2-ARM-CLEAN + 0.50 HP-ARM-G-s11`，`wid 968eeb938e65ce0b`，Fam 26）成为全面领先的候补。详见 [`docs/research/FINDING-2026-12-19-v2-arm-clean-holopen.md`](docs/research/FINDING-2026-12-19-v2-arm-clean-holopen.md)。
- **换代账**：真池 `--support=0` 双 seed（`4242+4243`）`holo 300/−140.5/L7` vs 母本 `343/−169.0/L8`（净省 **`+28.5pt`** / 出血 `−17%`，`avgPlace` 均值 `55.9` vs `56.1`）‖ 配对 `Arena B`（`exam, seed=82200`）`rShort=0.2866 (+7.8pt) / rLong=0.4642 (+5.5pt) / rAll=0.3708 (+6.6pt)` ‖ `2P 80g` **`93.38% / 58.75%`**、`gate2P PASS`（1 格落后，线 3）‖ `promote --dry` **`exit 0`**（`G4[multi] 41.0%`，余 `19.0pt`；`G5 0%/0%`）‖ `90210/90211 seatKill=0`（全部 `≤11.5%`）‖ `coverage-whatif` **倒退键数 0**（十项全达标，珠闭环 `12→12`，天火 `4→4`）‖ 对被替母本 `JSD 0.0013`（原位换代），替换后现役 27 枚最小 JSD 仍 **`0.0265`**、`JSD<0.02` 为 **`0` 对**、`<0.05` 为 **`5` 对**；池仍 **`27 = hard 13 / soft 14`**。
- **5 枚代表对照/失败臂一并进图**（`fam=26`, `ver=2.0`，`unified.tsv` `1087 → 1093` 行）：`HP-ARM-G-s11`（`block`，`G4[multi] 60.3%`）、`HP-ARMP-CTL-s7`（`block`，`99.7%`）、`HP-ARMP-s11`（`block`，`94.3%`）、`HP-ARM-BB-CTL-s7`（`block`，`99.3%`）、`HP-ARM-F-s11`（`pass`，备选）；`docs/artifacts/HP-ARM-*.bak`（含 5 份 `.meta.json` 与 `promote-HP-ARM-SOUP-G.txt`）已 `git add -f` 入仓；`HP-ARM-SOUP-G` 在 `registry.tsv` 与 `page/lineage.tsv` 中补齐双父边 `parentSrc=soup` / `parentOf2=HP-ARM-G-s11` / `parentSrc2=soup` 与 UTC `Z` 时间戳。
- **退役侧（`AGENTS §24`）**：`V2-ARM-CLEAN.bak` 本体仍留仓内与图上（无池环色）；`pool-add --retire=V2-ARM-CLEAN` 将其派生 `skill-report/V2-ARM-CLEAN.json`、并手工将孤儿分片 `js/pool-packs/V2-ARM-CLEAN.js`（及 `pool-sync.mjs` 备份 `champion-map/index.html.bak`）移入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-19-retire\`。
- **顺带修掉两个 `9cb1b3cc`（`unified.tsv` 重构）留下的陈旧脚本**：① [`champion-map/pipeline/rebuild-version-projections.mjs`](champion-map/pipeline/rebuild-version-projections.mjs)（`display.tsv` → `unified.tsv`，解决 `measure-point` 后 `2.0 缺二维 fit`）；② [`champion-map/pool-sync.mjs`](champion-map/pool-sync.mjs)（`build-view.mjs` → `build-unified.mjs` + `--fit=unified.tsv`）。
- **阶梯与名次重测**（`8 seed × 1000g`，`humanAnchor` 复算仍 **`30.0`**）：`2p:multi` `10.13±0.67 (15.03σ) / 7.44±1.03 (7.23σ)`、`2p:long` `10.59±0.63 (16.92σ) / 8.60±0.57 (15.14σ)`、`3p:multi` `5.71±0.69 (8.32σ) / 9.78±0.53 (18.28σ)`、`3p:long` `6.46±0.59 (10.92σ) / 11.58±0.76 (15.32σ)`、`pool:multi` `11.60±0.54 (21.63σ) / 6.96±0.52 (13.49σ)`、`pool:long` `11.01±0.46 (24.10σ) / 10.59±0.52 (20.44σ)`；`probe-place`（`seed=20261209 × 200g`）：`5P multi` `35.6 / 44.7 / 50.6`、`5P long` `39.3 / 50.6 / 59.4`、`8P multi` `41.1 / 44.8 / 50.3`、`8P long` `40.8 / 41.1 / 47.2`。
- **验证**：`map-selfcheck` 四视图各 **`105 PASS / 0 FAIL`** ‖ `check-lineage` **`27/27`** ‖ `pool-add --audit` **`bad:[]`** ‖ `audit-register-coverage` **全绿** ‖ `knobs --check` **暗键 0** ‖ `map-audit` **结构检查全过** ‖ `gate-all --auto` 见本笔提交后复核。

## 12-19 10:3x（夜班收工 · 无产品改动 · `holoPen` 单旋钮在第二枚上判负 ‖ ring 前提验掉 ‖ CI 那笔红的定性）

- **复现臂判负，结论因此收窄**：`HP-ZP38-s7`（`wid 8719334d2c17048e`，50s）把 1a5 那套"只加 `holoPen=0.30`、其余逐字按母本 sidecar"搬到 `Z0-P38-ZPEN`。真池 holo 确实降（6→2 ‖ 16→6 ‖ 23→8），但**名次分位 4 格里 3 格掉**（36.4→33.9 ‖ 48.1→42.2 ‖ 62.7→60.9）、`lethalSaved` 1→0、Arena 同会话配对 **ΔrShort 0.0pt**（0.0675 vs 0.0675）‖ ΔrLong +9.0pt、`2P 80g` 97.41%/最差 60.0%。`promote --dry` **exit 6：`场A 还手 18.6% < 20%`** ⇒ 不入池。**这是 12-19 新 `retort` 尺第一次真的拦下候选**（母本 20.9% 贴线；旧的 promote 镜像腿按 `atkWithReflect` 口径会放行）。
- **可用的结论要带条件**：`holoPen` 的净收益**与母本自身 holo 出血量成比例**——P18 真池 15–66 手/−8.5~−32 ⇒ 加完 holo 降、proto 翻倍、Arena +21/+24pt（已入池）；Z0-P38 真池只有 2–23 手/−1~−9.5 ⇒ 没多少可省，惩罚付的是强度与还手率。⇒ 下一枚**先读 Stage-1 `perCast.holo` 的手数与净值**再决定开臂（候选面是 `V2-ARM-CLEAN 373 手/−54.0` 那一族），别照带挨个试。
- **计划书阶段零的 ring 前提用在册账验掉了**：`CMB-9101` 一手断链率 58.2%、`V2-E3B-F60-PPO` 52.2%，但两者 `netEp` 分别是 **+421 / +542**（`epPaid 624→1045` ‖ `201→743`，`fp c25e7c6f`）⇒ ring 是"先付 ep 换后续兑现"的键，高断链率不是目标在乎的缺口 ⇒ **不建轻量止损臂**（要建得先指出 reward 在哪一维为"链完整"而非"链净赚"付账）。
- **CI 那笔红的定性（方法学）**：`gates` 对 `d19cef3f` 首跑 failure，日志只有 `actions/checkout` 的传输故障（`curl 92 HTTP/2 stream was not closed cleanly` ‖ `fatal: protocol error: bad pack header` ‖ `Failed to connect to github.com port 443 after 18 ms`），**一道门都没跑起来**；同一 commit 的 `pages` 成功、本地整轮 170/170 ⇒ 判为 runner 侧瞬时故障，已 `gh run rerun --failed` **重跑同一 run 转 success**（`50376188704`）。**"CI 红"先看红在哪个 step**：`UNKNOWN STEP` + checkout 报错是传输，不是判据——与"门红了先问它该不该红"是同一条纪律的两个分支。
- **本班收工态**：`v2.3.27 / epirus272 / 池 27 枚（hard 13 ‖ soft 14）/ 指纹 c25e7c6f`，`origin/main = d19cef3f`；`np 170/170 ‖ spec 118/118 ‖ map-selfcheck 四视图 105 PASS×4 ‖ check-lineage --pool 27/27 ‖ knobs.mjs --check 全集 38 ‖ 暗键 0`。细节与全部读数见 `docs/research/FINDING-2026-12-19-holo-guardrail-transfer.md`（§五 3a5、§六 ring）与 `docs/research/LIVE-LINES.md` 同日两条。

## v2.3.27 — 12-19 03:0x（换代：`HL-P18HP-s7` 顶下 hard 带 `P18AW64-MINI-PPO` · `epirus272` · 只加 `holoPen` 的单变量臂）

- **这枚是怎么挑出来的（不是"再来一发加档"）**：`HOLO-P12-s7` 的护栏骨架先搬到 `P18` 线做**同型对照**，两臂都在真池 `8P multi` 把母本的 proto 从 **34 手洗到 3 手**、`lethalSaved` 4 → 1/0；换回母本自己的桌形（`1a3`）照样洗 ⇒ **桌形被排除**；于是跑**单变量臂 1a5**：只加 `holoPen=0.30`，其余逐字按母本 sidecar（`batch96 / entW0.005 / anchor390@0.05 / payoff0.42 / klCand0.03 / 母本桌形`）⇒ 四格 holo 净值全部收窄（`−8.5→−6.5 ‖ −21.5→−17 ‖ −32→−13.5 ‖ −21→−15.5`），**proto 反而翻倍**（11→22 ‖ 34→61 ‖ 46→81），`L` 1/1/1/2 保住。结论与旧账相反：**洗稀有键的是骨架里的 `pfsp / beadSpendW / lamExp`，不是 `holoPen`**（详见 `docs/research/FINDING-2026-12-19-holo-guardrail-transfer.md`）。
- **换代账**：wid `fa6d5e098b5d2d9d`，Fam 25，父 `P18AW64-MINI-PPO`，`games=3000 / seed=7 / workers=6`。`2P 80g` **98.59% / 最差 76.25%**（母本 98.44% / 72.5%）‖ 新 `gate2P` **PASS**（无结构性零、成片落后 0 格）‖ `promote --dry` **exit 0**（`✅ 地板全过` + `G4/G5 候选自己全过`，12-19 新口径首枚走完的候选）‖ `90210/90211` **seatKill=0**（两批人席行已入 `pool-seat-9021{0,1}.tsv`）‖ 覆盖 what-if **倒退键数 0**（十项目标全达标、珠闭环 12→12、天火 4→4）‖ Stage-1 **52.42% vs 48.08%（Δ+4.34）**、并集 20/30、目标键 `proto 55→65 ‖ miniT 1→4`、被清零的键无。
- **Arena 必须同会话现跑配对**：账上 `exam4n-arena-1118.tsv` 那行母本是 `rShort 0.2417 / rLong 0.4163`，而 12-19 现跑同一枚得 **0.4924 / 0.6949** ⇒ 旧行是另一个 vintage，拿它比会谎报 +46pt。用现跑值：**Δ rShort +21.4pt ‖ Δ rLong +24.0pt ‖ Δ rAll +22.7pt**。
- **多样性**：对现役池最近邻就是它自己的母本 **JSD 0.0061**（第三近 0.1067）⇒ 这是**换代不是加人**；池仍 27 枚，`hard 13 / soft 14`。
- **链与尾巴**：`promote --dry → measure-point --bake（含 exam4 A/B×multi/long、ruler、feas 两档、behavior-sig、proj 重投影、add-point）→ pool-add --run-promote --arena=6 → build-pool-bundle --split --ver=epirus272 → rebuild-map → 六条难度阶梯重测 + probe-place → diff-ladder-claims 换 roster 签名 → pool-2p-dist 重算分母`。产物入仓：`docs/artifacts/HL-P18HP-s7.bak` + `docs/artifacts/HL-P18HP-s7.bak.meta.json` + `docs/artifacts/promote-HL-P18HP-s7.txt` + `champion-map/data/skill-report/HL-P18HP-s7.json`（Stage-1/2）。退役那步按 AGENTS §24：`P18AW64-MINI-PPO` 的 skill-report raw 挪到仓外 `…-artifacts-quarantine\cleanup-2026-12-19-retire\`（不物理删），同批把 `js/pool-packs/` 里 4 个历史孤儿分片（`P12a2-TANK-2P ‖ P18AW64-MINI-PPO ‖ T8-2P-G5B-s7 ‖ V2-ARMFS-CLEAN`）一并挪走，分片数 31 → **27 = 池枚数**。
- **顺序教训（已进记忆）**：`--replace` 只在被替那枚**还在池表里**时有效；我先跑了 `--retire` 导致 `pool-add --replace` 报"池表里没有 P18AW64-MINI-PPO"、体检白跑一遍。正确顺序是**先加（带 `--replace`）后退役**。
- **验证**：`node tools/spec-run.mjs` **118/118** ‖ `node tools/map-selfcheck.mjs` **四视图各 105 PASS / 0 FAIL** ‖ `node tools/np-test.mjs --only="D234 "` **1/1**（含 ⑮ 阶梯签名现算=在册 与 ⑩c 产物逐字等于重烘）‖ `node tools/pool-add.mjs --audit` bad=[] ‖ `node champion-map/check-lineage.mjs --pool` **现役池 ts 钟域对账 27/27** ‖ `node tools/np-test.mjs` 无分组整轮 **170/170**（换代后重跑一次）‖ CI `gates` <待填>
- **本笔留下的缺口（写清楚，别留给下一个人在猜）**：① 2P 相对闸的**结构性零只认"该格 0 胜"**，`HL-CMB-s7` 的 `beadburst 1.3%`（80 局 1 胜）实测等同打不动却判 PASS —— 扩成"≤ 池 P10 的一半"属改在册判据，要点名；② `场A retort` 的**分母仍是该席总出手数**，"出手密度差 4.5 倍时这一栏奖励少出手"未修；③ 本仓没有一个把 `probe-human-seat` stdout 落进 `pool-seat-9021*.tsv` 的产线写入者（本次是 `scratch/seat-append-1219.mjs` 手工按表头投影追加）。

## 12-19 01:0x（夜班 · 无产品改动 · 门禁并行度整治 ‖ 场A 收拢成一把尺 ‖ 场B 降级为尺 ‖ 2P 入池闸 ‖ 归档链接卫生）

- **先说结论：这次不是靠删门降时长**。用户令「把没用的门禁大胆删掉，顺便看时长」——两把尺都跑了：仓内审计器 [`tools/gate-audit-vacuous.mjs`](tools/gate-audit-vacuous.mjs) 给 **A0 空转 0 ‖ B 恒真 0 ‖ C 钉散文 0 ‖ D 钉源码 4**；`gate-census` 对 12 个部分文件给 **无断言 0 ‖ 只钉文本 40（上界）‖ 干净克隆读不到输入 3**（其中 D233 那条是它自己产出的探针表）。⇒ 垃圾门在 10 月那轮已清完，**今天贵的 15 道全是行为腿**（np 整轮 388.3s 里它们占 339.0s = 87%：D88 45.5 ‖ D163 43.1 ‖ D149 35.0 ‖ D178 33.5 ‖ D155 31.9 ‖ D150 31.1 ‖ D105 22.6 …）。删它们等于为了快把牙拔了，所以动的是**调度**。
- **时长构成**：CI run `50329120437` 全程 5m08s，墙钟被两条**并行**臂夹住——`part probe-instruments` 250s ‖ `browser` 243s；砍第三条臂（ship-promote 169s）对墙钟**毫无作用**。**改后实测**：本笔推送的 run `50363557473` = **3m46s**（比上一笔同 workflow 的 5m12s 省 1m26s ≈ −28%，`gates` 聚合仍 required、判据条数未减）。
- **做了什么（门数 170 一字未动）**：① 用 [`tools/gate-resplit.mjs`](tools/gate-resplit.mjs)（四条自证：并集=全部 ‖ 门体逐字节不变 ‖ 块数/ords/header 一致）把 5 道重腿拆成新部分 **`probe-rulers`**，实测 **142.6s ‖ probe-instruments 降到 33.6s**；CI 的 matrix 从 `--list-parts --json` 现读 ⇒ 加部分不用改 workflow。② `.github/workflows/gates.yml` 把 8P/6P/7P 三段"同一仪器换人数"的**顺序**步（实测 86s）拆成 **`battle-n` 矩阵并行**，browser 掉到 ~149s；聚合作业的 `needs`、回显、失败判定三处同步。③ `tools/np-test.mjs` 登记三处（import ‖ PARTS ‖ `PART_GROUPS.probe`），`tools/gate-parts-check.mjs` ①②③④ 全过（12 部分并集 = 170 条）。
- **场A 只剩一把尺（用户：「场A本来就应该算反弹」+「把F门删了直接换回场A去做阻断」）**：`aggressionProfile().fieldA` 新增 `retort` = 主动伤害卡 + **反弹事件**（`resolve.js:654` 把「反弹」与**藤甲** `by:'armor'` 发成同一条 `type:'reflect'`；`resolve.js:357` 把**触发反伤的原型制御**发成 `by:'proto'` ⇒ 藤甲与反伤原型**本来就在**旧 `atkWithReflect` 里）+ **生效的转移伤害**（`resolve.js:486` 是"先发事件后落地"，所以要回看 `dest` 是否真掉血才算生效），并加 `reflBy` 逐因留痕。`feasibilityOf` 的场A 腿改判 `retort`，**缺 `retort` 判"读不到 ⇒ 未过"、不许回退成旧尺 `atk`**；`tools/promote-champion.mjs` 删掉自备的 `faEff < 0.20` 镜像腿，改为并入 `feasibilityOf` 那条；`tools/screen-champ.mjs` 同步。历史两列 `atk` / `atkWithReflect` 一字不动（§E492 的在册读数依赖它们）。
- **场B 从地板降级为尺**（用户：「场B 不阻断但是在图上显示未过」）：`feasibilityOf` 把清场读数写进 `notes` 而非 `fails` ⇒ `feas.ok` 不再受它影响；`champion-map/feas.mjs` 的 `legsMode` 标签改成 `场A[闸]/场B[尺]`。理由写进门体注释：它量的是品质轴不是缺陷、在册期间从未真的拦下谁、且现役就有未达标成员在池里。
- **2P 入池闸（用户点名 (b) 之后收窄）**：绝对口径被否——实扫现役 27 枚（80 局/格）"每格 >50%"有 **4 枚**不合格，那是**考卷型门**，与 12-09 在册裁定"只比不多出明显缺陷"相反。改成**相对现役池同格分布**：① 结构性零（该格 0 胜 ‖ 池同格中位 ≥50%）② 成片落后（≥3 格低于池 P10 一个 1.96SE）。新量具 [`tools/pool-2p-dist.mjs`](tools/pool-2p-dist.mjs) 生成 `champion-map/data/page/pool-2p-dist.tsv`（20 格 × 27 枚，带 `games/builtAt/rulesFingerprint`）；判据只在 [`tools/p2-baselines.mjs`](tools/p2-baselines.mjs) 的 `gate2P` 一份；接在 **`pool-add` 入池当刻**（不接 `promote --dry`：普查一次扫几十上百枚），剂量 <80 局/格 或 缺分布一律 `unjudged` ⇒ 算硬闸，越闸走既有 `--invite` 点名并把原话记进 note；**不追溯**在册成员。D61 加了 8 条牙（含"池同格中位本身 <50% ⇒ 0 胜不算结构性零"这条反向钉）。
- **归档链接卫生**：`.gitignore:179` 把 `docs/research/archive/*` 整目录取消跟踪，而 D230 为了让自己不红**加了整目录豁免** ⇒ 在册文档里 **33 条**指向归档的链接在干净克隆上全是死链、门一路绿了 13 天。处置：把被在册文档链到的 **31 件（1.1MB）逐件**放回跟踪（白名单写成「放行目录 → 排空 → 点名」三段式——`archive/*` 挡掉子目录后，嵌套文件的裸 `!` 白名单**根本不生效**，这一点我今晚踩了一次才发现），其余 39MB 仍不进仓；D230 的豁免改成"**被 git 跟踪才算活**"，并补两条牙（没进仓的归档锚必须判死 ‖ 已跟踪的那条必须判活）。
- **连带改的门**：D55（不再钉 promote 自备尺）‖ D60/D61（场B 反向钉 + 2P 牙 + 场A 钉点）‖ D62（合成夹具补 `retort`）‖ D88（分类表 `场B 清场` → `场A 还手`；陷阱语义同时变成"尺没被当成闸"）‖ D230（豁免收紧 + 两条牙）。token `✅ 五道全过` → `✅ 地板全过`（live 消费者只有 4 处：promote 打印、`score13.mjs:48`、`gate-landscape.mjs:61/99`；不含数字的锚以后再减地板也不破契约）。
- **现役 27 枚的三把尺对照（`scratch/retort-scan.mjs`，100 局/格）**：旧 `feasibility` 那把（纯 `atk`）判红 **5 枚**、旧 promote F（`atkWithReflect`）判红 0 枚、新尺 `retort` 判红 **0 枚** ⇒ `COMBO5K-MULTI-PPO / DIV-LEW-P1 / T1b-AB1-CF / V2-E3B-F60-PPO / Z0-P38-ZPEN` 全部因"收拢成一把尺"从红转绿；最薄一枚 `Z0-P38-ZPEN` 是 **20.9%**（线 20%，与 §E492 记的"0.18–0.22 密集带"同形，别把这条线当安全边际）。反弹构成合计：反弹 6431 ‖ 藤甲 47 ‖ 原型反伤 28 ‖ 生效转移 65 ⇒ **藤甲与反伤原型确实稀有但非零**，而"转移要回看 dest 掉血"这条只在 2 枚上有差别。
- **全库归口（用户：「重跑全库」）**：新口径在 **1062 枚可达权重** × 三档桌形（mixed / all-long / all-multi）= **3186 次现判**，实测 **13s/枚**（6 路并行聚合 ~45 枚/分 ⇒ 约 1 小时；旧文档写的 "1.3s/枚" 是少跑两条腿的旧档）。结果并回 `data/page/coords.tsv` + `data/display.tsv` + `data/feasibility.tsv`，口径戳带规则指纹 **`feas-1219@c25e7c6f`**（`tag` 列只有样本量，挡不住 vintage——13 枚 `feas-legacy` 行带着今天的 tag 却是旧规则测的）。**名单先量可达性**：默认 gen3 表 1105 行里 **153 行**的产物早已按 §24 挪到仓外，`feas.mjs` 的 2% 缺档硬闸会直接 `exit 2` ⇒ 用 `scratch/feas-roster-1219.mjs` 生成"权重在盘上"的名单再跑。
- **归口后的账（这就是用户看到的"不阻断却显示未过"被修掉的量）**：旧表里**只因场B 一条**就被判未过的 —— 短环 **126 枚** ‖ 长环 **192 枚**，其中新口径下 **286 次**改为"过"（其余仍栽在别的地板上）。混合桌 `ok`：翻绿 **86** ‖ 翻红 **13**（13 枚全是 `source=feas-legacy` 的 vintage，理由都是 `G<3 / 反弹墙 / 座位偏座` 这类地板腿，不是这次换代造成的）‖ 不变 621；现役池 27 枚短环现在只有 **3 枚**不过，且阻断串里**零**条是场B。全库：短环 过 515 / 不过 547 / 没量 24 ‖ 长环 过 507 / 不过 555 / 没量 24（没量 = 权重不在盘上的 33 行，一律置 `-`，页面读成"未测"而不是"未过"）。
- **验证**：`node tools/np-test.mjs` 无分组整轮 **170/170**（新部分 `probe-rulers` 已在册）‖ `node tools/spec-run.mjs` **118/118** ‖ `node training/proto2/make-canon-init.mjs --seed=1001` 复现在册根 `CANON-RAND-s2` 的 `wid 82384de2bdcb59df` ‖ `node tools/gate-parts-check.mjs` ①②③④（12 部分并集 = 170）‖ `map-selfcheck` 与重烘数见下。

## 12-18 23:3x（夜班 · **无产品改动** · 演化图"父在子后"修到根 ‖ 冷启动入口进产线 ‖ 12-18 原始账入库）

- **图上的时间倒挂不是登记滞后，是生成器把时区截掉了**：现役 27 枚里 26 枚的 `lineage.tsv` ts 与包内 `META.ts` **逐字节相同**（UTC 带毫秒 + `Z`），只有 `T8-HLSOUP-s7` 是 `2026-12-18T07:47:50`——数字与它自己 META 的 `07:47:50.440Z` 一样，但毫秒和 `Z` 被削掉 ⇒ `Date.parse` 把无 `Z` 的串按 +08 本地钟读 ⇒ 这枚融合粒在图上比自己的两个父各早 7h53m / 8h22m，而页内自检只数"边画不画得出来"、`lineage.mjs` 的 ORPH 守卫只核"有没有 ts"，所以从入池到 CI 全绿。截断源头 = [`champion-map/lineage.mjs`](champion-map/lineage.mjs) 写表那行的 `(r.ts || '').slice(0, 19)`，改成**只去毫秒、保留时区**；另把候选选择改成"归一化后同瞬时（±2s）优先带时区那一份"，否则旧写法会因为无 `Z` 串看着"更早"而把它**自我锁死**在表里。在册行已按包内 META 回正并重烘 `champion-map/index.html`（单行 DATA 变更）。
- **牙（并进既有 D233，不另立新门）**：[`tools/gates/probe-instruments.mjs`](tools/gates/probe-instruments.mjs) 的 D233 加腿 ⑧ —— ⑧a 真表必须 `exit 0` 且回显"现役池 ts 钟域对账 27/27"（分母不足不算过）；⑧b 把某枚池成员的 ts 截成无 `Z` 形状必须红**并点名那枚**。判据本体只有一份，落在 [`champion-map/check-lineage.mjs`](champion-map/check-lineage.mjs) ②；两条变异实测都响（`T8-HLSOUP-s7` ‖ `HOLO-P12-s7`）。历史那 901 行无 `Z` 的 ts 我按包对过：能核到的 280 行**全部按 UTC 才自洽、0 行需要按本地钟**，但它们的父子序早已定型，平移 = 重排历史 ⇒ 本笔不动，只堵新增（`long-33 ↔ SLOT-e379c62c` 是同形状的第二例，要一起收得单独裁一次）。
- **"外岛只能造"的入口进产线**：12-17 白班用 `scratch/make-canon-init.mjs`（未入库）做出规范形状随机起点 `CANON-RAND-s2`，但入口只活在那台机器上。现提为 [`training/proto2/make-canon-init.mjs`](training/proto2/make-canon-init.mjs)：`--out=` 与 `--seed=` 都必填（种子即身份，不给就 `exit 2`）、目标已存在要 `--force`、参数数不是 19,681 直接拒（不许换个形状当"新血统"）、stdout 印 `wid`。**复现自证**：`--seed=1001` 产出 `wid 82384de2bdcb59df` = 在册 `CANON-RAND-s2` 同一枚；登记进 [`training/README.md`](training/README.md) §二 产线表，并把 [`FINDING-2026-12-17-ldemo-transfer-and-overnight-map.md`](docs/research/FINDING-2026-12-17-ldemo-transfer-and-overnight-map.md) §一的旧 `scratch/` 引用改到产线路径（AGENTS §19），`scratch/` 那份挪仓外 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-18-scratch\`（AGENTS §24，仓内不留第二份实现）。
- **12-18 的原始账入库**：`docs/artifacts/promote-HOLO-P12-s7.txt` ‖ `promote-T8-HLSOUP-s7.txt`（历史上入库过 34 份 `promote-*.txt`，这两天断了）+ `docs/artifacts/HOLO-P12-s7.bak.meta.json`（配方 sidecar 原本只落在 `scratch/arms/`，入池时没搬过来；已核它对应的 `.bak` 仍是 `wid 855dacc9659a4946`）。`T8-HLSOUP-s7` 没有 sidecar 属**通道性质**：`tools/pack-soup.mjs` 把融合血统写进包内 META（实测 `tag:soup` + `sources = 0.65 T8-HOLO3-s7 / 0.35 T8-HL4-s7` 两路带 wid），另有 `lineage.tsv` 的第二父边，不是丢账。顺带登记一条没人引用的臂：`scratch/arms/T8-HLSOUP-s11.bak`（`wid 7669f39d9746193b`，19,681 参数）在盘但 12-18 全部文书零引用、`scratch/logs/` 也没有它的读数 ⇒ 按 AGENTS §18 它本该是 `s7` 的反向镜像，**现在只能当"存在但无背书"**，不作任何结论依据。
- **`v2.3.25` 的门禁留痕**（用户 12-18 裁定：不补跑，用 26 的）：那一代 CHANGELOG / `LIVE-LINES` 都没有 `gate-all --auto` 记录，`scratch/logs/` 亦无。覆盖它的是 `scratch/logs/HOLO-P12-s7-gateall.log`（本机件，未入库）那一遍（21:31，np 170/170 ‖ spec 118/118 ‖ smoke OK ‖ battle OK ‖ map OK），跑在 v2.3.25 之后、只多了文档与 `soft` 带一换的树上 ⇒ 记"由 26 覆盖"，不当作 25 自己认证过。
- **后续计划里被同班实测推翻的两处**：[`PLAN-2026-12-18-next-training.md`](docs/research/PLAN-2026-12-18-next-training.md) §二线 1 与 §三第一批原写"先拿 `PFSP-C2-CHAIN-P4` 做首臂"，而 21:31 的 [`FINDING-2026-12-18-holo-pen-targets.md`](docs/research/FINDING-2026-12-18-holo-pen-targets.md) §一 已判它两臂 2P `breakdef 17.5% / 21.25%` 不进候选链、`P12a2-TANK-2P` 又已完成换代 ⇒ 首臂改成 `P18AW64-MINI-PPO`，避免接班的班白跑一臂。

## 12-18 20:0x（温和 holoPen 目标试训；候选未入池）

- `HOLO-C2-s7` / `HOLO-C2B-s7`（`PFSP-C2-CHAIN-P4` + `holoPen=0.32/0.30`）：Stage-1 `holo` 从母本 294手/−109.5pt/救3 降到 31手/+72.5pt/救10 与 78手/+99.5pt/救15，但 2P `breakdef` 17.5%/21.25% 未过，淘汰。
- **`HOLO-P12-s7`**（`P12a2-TANK-2P` + `holoPen=0.30` + breakdef 池）：2P 98.19%/83.75%、`promote --dry` exit 0、Stage-1 19/30 均胜 59.0%、holo 44手/−29（母本 246手/−82.5）、真池 holo 27手/−12.5、人席 seatKill=0、覆盖 what-if 0 倒退、ArenaB rAll 0.7980；JSD 对母本 0.0078（原位升级）。**仅候选，未入池/未发布**。
- 计划已修订：删 obs7/显式特征条、标注 minePen/TAR9 旧死路；记录见 `docs/research/FINDING-2026-12-18-holo-pen-targets.md`。

## v2.3.26 — 12-18（提效优先：`HOLO-P12-s7` 原位顶替 hard 带 `P12a2-TANK-2P` ‖ 缓存戳 `epirus271`）

- **换代一替一**：[`HOLO-P12-s7`](docs/artifacts/HOLO-P12-s7.bak)（wid `855dacc9659a4946`，Fam 25，父 `P12a2-TANK-2P`）进 `hard`，顶下 `P12a2-TANK-2P`；池仍 `27` 枚（hard 13 / soft 14），`fx-pool1215b` 不变。
- **准入读数**：`HOLO-P12-s7` = `P12a2-TANK-2P` + `holoPen=0.30` + breakdef 池 3000g seed7：2P 80g **98.19% / 最差 83.75%**（母本同尺 91.78/51.25）；`promote --dry` **exit 0**（G4[long] 6.3%、G4[multi] 39.7%、G5 0%/0%、珠闭环 50%）；Stage-1 **19/30 均胜 59.0%**（母本 53.58%）；Stage-1 `holo` **44 手/−29.0pt**（母本 246/−82.5）；真池 `probe-shield-value --support=0`（60g×4）`holo` 27 手/−12.5pt；人席 `90210/90211` 全格 ≤3%、`seatKill=0`；覆盖 what-if 十项 0 倒退、珠闭环 11→12、天火 4→4；Arena B rShort 0.7239 / rLong 0.8837 / rAll 0.7980；JSD 对母本 0.0078（原位提效，非新风格），次近 `V2-DG-MIR4-PPO` 0.0533。
- **图谱/流程**：`measure-point --ver=2.0 --fam=25 --parent=P12a2-TANK-2P --bake` 已入图；`pool-add --run-promote` 通过、`--retire=P12a2-TANK-2P` 摘出母本，skill-report raw 入 `cleanup-2026-12-18-retire/`；新旧分片/bundle/manifest 重建，`rebuild-map` 自检 `105 PASS / 0 FAIL`。
- **阶梯复测**（seed 77000 × 1500g，逐局配对）：2P multi `32.6/43.3/51.5`（困难→普通 10.67±1.70pt 6.3σ，普通→简单 8.20±1.70pt 4.8σ）；5P multi `8.1/18.5/23.9`（10.40±1.21pt 8.6σ / 5.47±1.51pt 3.6σ）；5P long `8.3/20.6/30.5`（12.33±1.26pt 9.8σ / 9.87±1.56pt 6.3σ）；3P 诊断 multi `30.5/38.2/45.3`（4.5σ/4.0σ）、long `31.0/37.1/46.8`（3.6σ/5.4σ）。
- 计划已修订：删 obs6/obs7 条目，标注 `minePen`/TAR9 旧负结果；详见 `docs/research/FINDING-2026-12-18-holo-pen-targets.md` 与 `docs/research/PLAN-2026-12-18-next-training.md`。

## v2.3.25 — 12-18（提效优先 `T8-HLSOUP-s7` 顶下 soft 带 `T8-2P-G5B-s7` + 补完 `LDM-T8LONG3G5-s11` 验收 ‖ 缓存戳 `epirus270`）

- **`LDM-T8LONG3G5-s11` 补测结案**：`Arena B +1.2115pt`、`90210/90211 seatKill=0`（≤12.0%），但 `promote --dry` exit 1 仅卡 1v4「只防御(不还手)」（`G4 94.7%/98.7%`、`G5 97%/97%`）与 5P 珠 `39.3%`、Stage-1 `holo 997 (-170pt)`；加练 `LDM-G5H-s11` 压 `holo` 至 `29 (-24)` 仍卡 `G4/G5 (98–100%)`；高地 `CMB5K-HOLO-s7` 压真池 `holo` 至 `-10.0pt`（L3）但卡 `G4[multi] 珠爆发 64.7%` 与 `JSD 0.0143`。
- **`T8-HLSOUP-s7`（`wid 369ff880b3a534ab`）一替一顶入 `soft` 档**：`0.65 T8-HOLO3-s7 + 0.35 T8-HL4-s7` 同盆地线性融合消除单线微调 `multi/long` 刷反弹跷跷板——`90210/90211` 全 `28` 格 `≤23.5%`（**`seatKill=0`**）、`2P 99.06% / 最差 81.25%`（母本 `63.75%`）、`promote --dry` exit 0（`G 7.16/7.13`、`G4 ≤20%`、`G5 0%/0%`、`5P 珠 66.1%`）、`Arena B +13.456pt`；Stage-1 均胜 **`53.92%`（15/30）**、**`cannon 8→9 (+1)`**、**`holo` 盲送 `142(-93) → 62(-29, eff +22.6%, L2)`**、最近邻 `JSD 0.0645(STYL-MX8CN-P3)`；退役 `T8-2P-G5B-s7`（raw 依 `AGENTS.md §24` 移入 `cleanup-2026-12-18-retire/`）。
- **演化图 / 阶梯 / 缓存戳同步**：`measure-point --ver=2.0 --fam=27 --bake`（`1083` 行、`105 PASS / 0 FAIL`）、重测重烘 `diff-ladder-claims.mjs`（`pool:2p 34.2/43.5/51.5`、`pool:multi 7.0/18.9/23.9`、`pool:long 9.6/20.5/30.5`、`3P 31.3/38.1/45.3` & `30.1/38.6/46.8`，十步全 `>=3.3σ`）、`probe-place`（`5P multi 33.5/47.1/51.4, long 37.8/52.9/59.3 ‖ 8P multi 41.7/44.4/49.4, long 39.5/44.6/49.7`）、分片 bundle 与 `?v=epirus270`，详见 `docs/research/FINDING-2026-12-18-efficiency-first-t8-holosoup.md`。

## 12-18 13:5x（B5 教师血统 + LONG3 联合 PPO；无产品/池改动）

- `B5-SUP-s11`（`CANON-RAND-s2` + `B5-05-71` 教师）2P 70.88%/0%、JSD 0.1197、低反约 1.5%、charge 77.6%、railgun 82.3%、snipe 87.1%，2P 未过。清理臂 `B5-2PGTCH-s11`（74.41/7.5，JSD 0.0399）与 `B5-P3TCH-s11`（79.22/0，JSD 0.1036；`promote --dry` exit 1：G(long) 广度 2.66、G5[long] 55%）均失败；B5 线暂停。
- `LDM-T8LONG3G5-s13`（LONG3 + T8 G5B 联合 2P/5P PPO）2P 96.25%/仅 `defreflectgun 50%`、JSD 0.1060、Stage-1 均胜 56.6%、charge 91.5%/railgun 96.1%/snipe 94.7%，2P 未过；同配方 seed 11 `LDM-T8LONG3G5-s11` **2P 98.47%/87.5% 过门**、JSD 0.0715、均胜 57.1%、charge 75.2%，但 `promote --dry` 已启动后按“收工”中止，完整门/人席/阶梯未读，未入池。
- 详见 `docs/research/FINDING-2026-12-18-b5-teacher-and-long3-joint-ppo.md`；未改池/权重/规则。

## 12-18 12:4x（Ldemo/T8 按桌形教师混合臂；无产品/池改动）

- `LDM-T8LONG2-s13`（底座 `LDMS-G5B-s11`，`5:long` 用 `T8-2P-G5B-s7@0.75+base@0.25` 教师）：2P **98.63%/76.25%**、`promote --dry` **exit 0**（G4/G5 全过），但 JSD 0.0459/0.0481 低于池中位且有珠闭环 21.2% / charge 闭环 6.2% 短板，不入池。
- 降权 `LDM-T8LONG3-s13` 把 JSD 拉到 **0.0979**、charge 闭环 83.3%，但 2P 仅 `beadburst 50%` 卡线；其 PPO 修格臂 `LDM-T8LONG3P-s13` 2P 达 **98.28%/83.75%** 却 G4/G5 long+multi 全败；seed 11 同配方也 G4/G5 全败。
- 回补臂 `LDM-G5FIX-s13`（LONG3P + `5:long` T8@0.75）仍败：2P 90.44%/最差 0%（`defreflectgun 0%`）、JSD 0.0268（近重复）；该线不再逐段叠跑。
- 详细记录见 `docs/research/FINDING-2026-12-18-ldemo-shape-teacher.md`；未改池/权重/规则。

## v2.3.24 — 12-17（3P 普通档关闭脚本席，5P 不变 ‖ 缓存戳 `epirus269`）

- **装配规则**：`lv:regular.scriptMix` 新增 `byN: { 3: { p: 0 } }`，`js/pool-draw.js:scriptSeats` 按总人数（`aiSeats+1`）覆写；3 人桌普通档不再掺 `st:toolkit`，5P/8P 维持 `p=0.1/s1`，2P 维持 0 席；`js/ui/rules-panel.js` 规则页显示 3 人桌不掺脚本。
- **签名/门禁**：`tools/diff-ladder-claims.mjs` 的 `sigOf` 纳入 `byN`（2P/5P 行为与在册读数不变）；`tools/gates/ship-pool.mjs` D234 新增 ⑫f/⑫g 锁 3P=0 席、5P=10%，D234 1/1 绿。
- **3P 默认命令重测**（seed 77000 × 1500g，`probe-diff-ladder`）：multi `31.3/38.3/45.5`（困难→普通 4.1σ、普通→简单 4.0σ）；long `30.1/38.5/46.7`（4.9σ / 4.6σ）；5P 仍为原读数（7.0/18.5/23.6，9.6/21.3/30.2）。缓存戳 `epirus269`。无池/权重变更。

## 12-17 22:0x（3P/5P 普通档 `scriptMix` 消融提案 + Ldemo 低反 G5 三臂负结果）

- **3P/5P 普通档脚本席消融（只读研究视图，不改产品/夹具）**：`--mixadd=lv:regular>0>st:toolkit` 在现池上让 3P multi 台阶二 2.3σ→4.0σ、long 2.2σ→4.6σ；补测 5P multi 台阶二 3.3σ→6.4σ、long 5.6σ→8.3σ，两步仍 ≥6σ，普通档人类夺冠下移约 4pt、简单不变。提案见 `docs/research/PROPOSAL-2026-12-17-3p-regular-scriptmix.md`；动 `DIFF_TIERS` 前等用户裁定（并同步重算全部阶梯签名/读数）。
- **Ldemo 低反分支三臂负结果**：`LDM-G5B-s11`（2P 75.56/0）被过饱和底座锁死；`LDMS-G5B-s11`（2P 98.25/78.75、JSD 0.1217）与 `LDMS-G5C-s13`（2P 97.00/73.75、JSD 0.1088）均因 G4/G5[long] 纯防御清场失败（另 G5[multi] 与 G(long) 广度），未入池；记录见 `docs/research/FINDING-2026-12-17-ldemo-g5-negative.md`。无产品/池/权重改动。
- **T8 多样性臂附加读数**：`T8-DIV-s13`（改桌/席形/seed）2P 98.87/77.50、Stage-1 14/30、charge 82.0%/railgun 96.9%，但对现役最近邻 `T8-2P-G5B-s7` **JSD 0.0041**（几乎同形），不入池；记录并入 `FINDING-2026-12-17-ldemo-g5-negative.md`。

## 12-17 21:5x（可复现性门禁：registry active 路径必须在盘且被 git 跟踪）

- `tools/audit-register-coverage.mjs` 新增 **⑥ 全 active 路径可复现**：`registry.tsv` 每行 `status=active` 的 `path` 必须在盘且被 `git ls-files` 跟踪；只查 active，archived 缺盘仍走 ④ 墓碑账。此前 `docs/artifacts/*` 被 `.gitignore` 忽略，曾出现 6 枚代表 + 93 条旧权重"本机有、CI 无"。
- `--selftest` 新增第四条有牙变异（把 active 行 path 指到未跟踪 scratch 文件 ⇒ `activeNotTracked` 必须增加）；现四条变异全过，`D237` 1/1 绿。无产品/池/权重改动。

## 12-17 19:4x（演化图补链 · 无产品/池改动 ‖ `Fam 27` 冷启动谱系补齐）

- **T8 祖先链完整进图（Fam 27）**：`CANON-RAND-s2 → T8-SUP-s7 → T8-PPO-s7 → T8-R2-s9 → T8-2PTCH-s7 → T8-2P-PPO-s9 → T8-2P-G5-s7 → T8-2P-G5B-s7`；`T8-2P-G5B-s7` 父边从误填的 `T8-s114` 修正为 `T8-2P-G5-s7`（`T8-s114` 仅是 `T8-SUP-s7` 的 teacher，非权重父）。
- **Z0 冷启动根补齐**：`Z0-RAND-w64 → Z0-S2-TKLE → Z0-P6-FIX / Z0-P23-RICH`，P6-FIX、P23-RICH 父边由 `unknown-wid` 改接 `Z0-S2-TKLE`。
- **失败代表 3 枚进图**：`LDM-SUP-s7`、`LDM-HPPO-s7`、`T8-2P-G5-s9`（均 Fam 27，parent 逐级可核）。
- 重建后 `display.tsv` / `lineage.tsv` 共 `1082` 行，`rebuild-map` 页内自检 `105 PASS / 0 FAIL`；训练/规则/池/版本未动。
- **2.0 投影尾部压缩**：`champion-map/proj-tsne.mjs` 软膝 `safeKnee/safePad` 由 `1.75/0.25` 调为 `1.25/0.03`；2.0 子集 9 枚极端冷启动/零行为点（CANON-RAND-s2、Z0-S2-TKLE、Z0-RAND-w64 及 6 枚旧点）三维半径由 max `2.66` 压到 max `1.424`（主云外缘 GD16m 为 `1.312`，差值仅 0.11；2D max `1.430`）；2.0 指标 Spearman 2D `0.681→0.668` / 3D `0.744→0.712`，kNN@10 2D `0.657→0.657` / 3D `0.720→0.717`，1.8 子集指标不变。
- **旧图权重跟踪补账**：复查剩余 115 条未跟踪 registry 路径——93 条 active 权重实际在盘（10.33MB，被 `docs/artifacts/*` 忽略）已 `git add -f` 纳入跟踪；22 条为 archived 且文件已不在盘，保留历史行但不补文件。

## v2.3.23 — 12-17（`T8-2P-G5B-s7` 顶下 soft 带 `V2-ARMFS-CLEAN` ‖ `Ldemo/T8` 高技能有效率 2.0 入池 + 千问 6 枚代表进图 `Fam 28` ‖ 缓存戳 `epirus268`）

- **换代一替一**：[`T8-2P-G5B-s7`](docs/artifacts/T8-2P-G5B-s7.bak)（wid `870c9cb727e63a4d`，规范 `2.0` 冷启动经 `T8-s114` 跨线蒸馏 + 2P 桌型混蒸 `STYL-MX8CN-P3` 拆死锁 + PFSP 4v1 长程清防精调）进 `soft`，退役 [`V2-ARMFS-CLEAN`](champion-map/data/page/pool-members.tsv)（`raw` 按 `AGENTS §24` 移入 `cleanup-2026-12-17-retire/` 隔离区，池保持 `27` 枚：`hard 13 / soft 14`）。
- **准入链全过**：`promote --dry` **exit 0**（`5P 68.0% / E 13% / F 21.6%/29.5% / 穿墙 260 / G 7.64 & 7.12 (S=2.016) / G4 16.7%/23.7% / G5 7%/0% / 珠经济 59.6%`）‖ 2P 全 20 基准 **98.06%（最差 63.75%）** ‖ `90210/90211` **28 格全 `≤22.5%`（`seatKill=0`）** ‖ 24 锚 `Arena B = 16.4389pt` ‖ `Stage-1` 均胜 **51.6%**（`14/30`、`refl 11.4%`、**`charge` 闭环 `76.4%(933)`**、**`railgun 99.3%(289)`**、**`snipe 91.4%(280)`**、**`miniT 100.0%(30)`**）‖ 最近邻 `STYL-MX8CN-P3` `JSD = 0.0691`（高出中位 `0.0575`）；顺带拆掉 `MINE-H5-P1 ↔ V2-ARMFS-CLEAN`（`0.0474`）紧对，`JSD<0.05` 从 **6 → 5 对**。
- **阶梯与名次改善**：`probe-diff-ladder`（`seed=77000 × 1500g`）`2P 34.2/43.5/51.8%（5.4σ/4.9σ）`、`5P multi 7.0/18.5/23.6%（9.5σ/3.3σ）`、`5P long 9.6/21.3/30.2%（8.8σ/5.6σ）`；诊断视图 `3P multi` 也升为 `31.3/41.3/45.5%（5.8σ/2.3σ）`、`3P long 30.1/42.7/46.7%（7.4σ/2.2σ）`；`probe-place` `8P multi` 由 `41.7/40.0/43.1` 顺正为 **`41.7/44.6/48.4`**，`5P multi 33.5/47.6/51.3`、`5P long 37.8/52.3/57.9`、`8P long 39.5/44.1/49.9`。
- **`§155` 十项配额全达标**：`armor 15`、`tank 14`、`proto 11`、`taunt 10`、`cannon 8`、`transfer 7`、`miniT 7（6→7）`、`firestorm 6`、`laserEye 6`、`mine 5`（`bigT 15→16`，`fx-pool1215b` 夹具未变）；同步千问昨晚 `6` 枚代表（`EFF-E3B-s7 / DIV-MX8H-s7 / ISL2-E3B-s7 / ISL6-RICH-s7 / ISL9-D30-s11 / TA3-A00-s7`）与 `T8-2P-G5B-s7` 并入演化图 `Fam 28`（`1070` 行、`105 PASS / 0 FAIL`），详见 [`FINDING-2026-12-17-ldemo-transfer-and-overnight-map.md`](docs/research/FINDING-2026-12-17-ldemo-transfer-and-overnight-map.md)。

## 12-17 02:2x（夜班 · **无产品改动** · `pool-add` 多一行「牌面距离」留痕 ‖ 两把便宜尺进证据盒）

- **改的是入池动作的可见性，不是判据**：[`tools/pool-add.mjs`](tools/pool-add.mjs) 在入池普查之后调用现成尺
  即 `tools/pool-behavior-distance.mjs --candidate=<id>`，然后转印三行（候选最近邻三枚 ‖ 现役"最近邻"分布 P10/中位/P90 ‖ 有没有落进近重复档）。
  **只记录不阻断**——README 里那句「`JSD<0.02` 为 `0` 对」是描述性数字，把它升成硬闸属改在册判据，留白班/用户裁（AGENTS §10）。
- 动因是用户 12-16 口径④（"后续训练的主要目标都是增加包的风格多样性…避免又变得没有区分度"）：
  本班实测**定向摆桌会把候选往池心拽**（`mix` 席 1→3→5→7 时最近邻 JSD 0.1580→0.1286→0.1008），
  而这条收缩原先只出现在手工跑的尺上，`pool-add` 自己的回执里**看不见**。
- 验证四步（不是只过语法）：`node --check` 绿 ‖ 过滤逻辑实跑在 `--candidate=ISL9-S18-s11` 上抓到 3 行 ‖
  候选没有 Stage-1 报告时工具 `status=2` ⇒ 走"吼一句 + 给手动补测命令"那条支路，不盖错误码（AGENTS §3）‖
  最后 `node tools/np-test.mjs --part=ship-pool` 跑成 **1/1 绿**（该部分只有 D234 一条，**不是整轮**）。
- 两把新尺落进证据盒（不搬进 `tools/`，免得夜班新开装配面）：`probe-fieldA.mjs` 是 F 门的便宜读数
  （只调 `aggressionProfile`，替代一次约 10 分钟的 `promote --dry`）‖ `probe-mix-gap.mjs` 是单格逐局归因
  （交换比 / 伤害来源 / 珠经济）。两把都登记在 [`docs/MEASUREMENTS.md`](docs/MEASUREMENTS.md) §4.2「专项行为尺」表尾，并写明不进判据。
- 训练侧判决（详见 [`docs/research/logs/OVERNIGHT-2026-12-16-diversity.md`](docs/research/logs/OVERNIGHT-2026-12-16-diversity.md) §二十～§二十七）：
  外岛 `Z0-P23-RICH` 面试三轮后**不入池**——2P 只在运气那粒过（六枚均值 45.9% 对父本 46.25%）、F 门 0.7%、
  G4[long] 被「珠爆发」克 64%、G5[long] 防席夺冠 31%、人席最大格 36.5 / 45.5；
  而且**后验 credit 造不出出口**（`--shapeKey=sword:0.08→0.18` 剂量 2.25 倍，命中只 +7%，剑仍占出手 0.05%）
  ⇒ 产品一字未动，池仍是 27 枚 `hard 13 / soft 14`、`v2.3.22` / 缓存戳 `epirus267`。

## v2.3.22 — 12-17（`STYL-MX8CN-P3` 顶下 hard 带 `PGW64-ECO3` ‖ 外岛入池 ‖ 五波训练臂判决随账 ‖ 缓存戳 `epirus267`）

- **换代一替一**：[`STYL-MX8CN-P3`](docs/artifacts/STYL-MX8CN-P3.bak)（wid `807ee72d520c4a9a` ‖ 母本 `STYL-MX8CN-P2` wid `9369ce9bc6806d5b` ‖ 臂名 `DIV-MX8-s7`）进 `hard`，退役 `PGW64-ECO3`（wid `b7d806d6604626b9`）。
  配方 = 母本 + `--pfsp=1 --pfspTeamFrac=0.25` + 重枪/反弹训练桌（`gunfocus×2 ‖ reflectspam×2 ‖ human:rule×3 ‖ beadburst/guardgun/mix`）
  + `--arenaShapes=2:multi@3,3:multi@4,5:multi@2,5:long@1`，`anchorKlW=0.05`，3600 局 ‖ 6 workers，**35.2s/粒**（102–108 g/s）。
- **准入链全过（AGENTS §20 一次跑完，不拆半截）**：`promote --dry` **exit 0 零阻断**（5P place `69.0%`、`G(multi) 5.32 / G(long) 7.52`、反弹墙 `11.1/局`、场A `26.2%`、珠经济闭环 ✓ 花珠率 60.6%、G4 最克格 14.3%（线 60%）、G5 防席夺冠 ≤10%（线 25%））
  ‖ 2P 考卷 `98.38% / 最差 67.50%` ‖ 双 seed 人席 `90210/90211` **seatKill=0**（全格最大 17.0%，母本在 `只枪压制` 是 46–47%）
  ‖ `measure-point --bake --fam=28`（页内自检 **105 PASS / 0 FAIL**，87 维签名入 `behavior-signatures.tsv`）
  ‖ `pool-add --audit`（`members 27 ‖ hard 13/soft 14 ‖ untracked 0 ‖ dupWid 0 ‖ seatKilledAuto 0 ‖ arenaUnknown 0`）‖ `check-canonical-seat` 27 枚 ×1 ‖ `--part=ship-pool` D234 1/1。
- **为什么是这一枚**：三条同时成立 ⇒ ① **多样性**：它对现役的最近邻 **0.1093**（母本 0.1304 ‖ 池内最近邻中位 0.0474 ‖ P90 0.1138）；
  ② **2P 归属**：单包 `lv:hard` 人类胜率 **25.5%**，而被替的 `PGW64-ECO3` 是 **52.4%**（等于一枚软带强度占着 hard 座）；
  ③ **各人数名次面全高**：`P2 .647 / P3 .482 / P5 .277 / P8 .174 ‖ C3R .339` vs PGW64 的 `.542/.397/.242/.122 ‖ .245`。
  顺带消掉池内第二紧的一对（`P12a2-TANK-2P ↔ PGW64-ECO3` 0.0269）⇒ `JSD<0.05` 从 **7 → 6 对**，最小对仍是 `COMBO5K ↔ V2-E3B` 0.0265。
- **换代后在册账**（`pool-members.tsv` 现算）：`§155` 载体 `tank 16→15 ‖ taunt 11→10 ‖ cannon 8→9`，地板 `round(27/5)=5` **无未达标项**；
  `ring 20→19`（`bigT` 靠 P3 的 `bigT 2` 格守住 15）；蓄能闭环票 **11→10**、天火票 **6** 不变（口径：`firestorm-closure-1124.tsv` 的 `loopRate ≥75%`）。
  夹具 `fx-pool1215b` **未变**（被替那枚不在 `hard[:4]+soft[:1]` 窗口里）⇒ 免全池 Stage-1 重扫。
- **难度阶梯重测**（`seed=77000 × 1500 局/档`，签名现算后写入 `tools/diff-ladder-claims.mjs`）：
  `pool:2p` `34.2/43.4/52.7`（`+9.20±1.71pt 5.4σ` / `+9.33±1.74pt 5.4σ`，上批 3.6σ/4.8σ）、
  `pool:multi` `7.0/18.3/25.3`（`9.3σ` / `4.7σ`）、`pool:long` `9.6/19.9/32.1`（`7.9σ` / `7.6σ`）；
  5P 的"普通↔简单"比上批窄 2~2.5pt（`lv:regular` 按带混抽被更硬的 hard 带抬高了），最窄的一档仍在 4.7σ，**不构成回退**。
  `probe-place`（`200g`）：`5P multi` `33.5/41.8/50.7`、`5P long` `37.8/50.4/52.6`、**`8P multi` `41.7/40.0/43.1`（hard 档 32.9→41.7）**、`8P long` `39.5/44.1/45.4`。
- **本班五波臂的判决**（明细与口径见 [`docs/research/logs/OVERNIGHT-2026-12-16-diversity.md`](docs/research/logs/OVERNIGHT-2026-12-16-diversity.md) §九/§十）：
  ① `pfsp` + 重枪/反弹桌**能**治人席盲区且保住外岛（两粒 seed 最大格 17.0%）；`anchorKlW=0.07` 同效（JSD 0.113），而 `0.10 + 2400 局` 保住多样性却**没治住人席** ⇒ 治人席靠足够剂量。
  ② `--holoPen=0.25`（`EFF-E3B`）把 holo 出手 853→345、绝对白送 −46→−25，但**按次**净效率反而更差（−5.4%→−7.2%）⇒ 预注册的"净效率转正"**未达成**。
  ③ `--minePen=0.25`（`EFF-MINE`）把地雷用量 266→175 却把 `triggerRate` 打到 4.6/5.1%（起点 6.5%）⇒ **反向**。
  ④ 低锚拆近重复对（`DIV-PGW`，`anchorKlW=0.02`）直接打穿 2P 考卷（最差 0–20%）⇒ 现役底座上这条路不可用，**拆紧对只能换血**。
  ⑤ 低反射非高地底座（`TFW64-SIX2-SOFT-PPO`）在 `placeW/privCritic` 下仍过不了 2P（最差 0–2.5%，起点即如此）⇒ 与 12-14 FINDING §五.2 的期望相反。
- **新件的已知代价（不当隐藏项）**：`STYL-MX8CN-P3` 的 **Stage-1 蓄能兑现率只有 11.7%**（1212 次蓄能、1041 次没在下一决策窗口被用上），而被替件是 55.5% ⇒ 蓄能闭环票因此 11→10。
  ⚠ 两只"珠"尺会反号：`promote --dry` 的珠经济栏按**珠子**算（花掉/得珠 = 60.6%，闭环 ✓），Stage-1 `closure.charge.rate` 按**决策**算（11.7%）——引用"闭环过了"必须点名是哪一把。
  拆因用 `tools/probe-bead-loop.mjs`：① 买不起 14.3% ‖ **② 买得起却没射 49.2%**（那些决策 24 次改出了金刚盾）‖ ③ 36.5%。
  两条治法都试过：`--penDeadElec=0.10` 命中 99–206 次/批（**旋钮确实在打**，日志已补外露）但兑现率 11.7→12.2/11.7%；
  12-06 在册处方 `--lamExp=0.35 --beadSpendW=0.30 --shapeKey=charge:-0.20` 把蓄能量砍 42%、兑现率抬到 14.3/15.3%，**仍没到预注册的 ≥30%**，且离池心更近（次近 0.073 vs P3 的 0.109）⇒ **不换件、不再叠剂量**，按"该动输入面"记账。
- **量具补丁（同笔）**：`training/proto2/ppo-train.mjs` 把 `--penDeadElec` 的命中数外露（`死电珠罚命中 N 次` + `meta.loop.deadElecHits`）——
  此前它只在 worker 里累加、从不打印，"开了旋钮却没命中"与"命中了"在日志上同形（`batchStat.shapeHits` 老账同族）。只加打印与 meta 字段，权重路径未动。
- **产物**：`js/bundled-champion-pool.js`、`js/pool-manifest.js`、`js/pool-packs/`（27 片）、`champion-map/data/**`（含 `pool-members.tsv ‖ pool-history.tsv ‖ promote.tsv ‖ arena-noise-floor-1214.tsv ‖ firestorm-closure-1124.tsv ‖ behavior-signatures.tsv ‖ display.tsv ‖ projections.tsv`）、`champion-map/skill-report.html`、`index.html`（`程序 v2.3.22 ‖ ?v=epirus267` ×23）与 `.github/workflows/pages.yml --ver=epirus267` 同步。
  退役件的 skill-report 原件按 §24 挪至 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-17-retire\`（不物理删除）。
- **规则与引擎未动**（指纹仍 `c25e7c6f`）；`--part=meta-lint 3/3 ‖ meta-repo 13/13 ‖ probe-instruments 33/33 ‖ ship-pool 1/1`，整轮认证交 CI 的 `--part` 矩阵。

## 12-16 23:5x：3P 难度台阶二的拆因（纠正通宵班计划的归因 ‖ 只读量具 ‖ 池/档位表/训练未动）

- **一问**：`pool:3p` 的「普通↔简单」只剩 2.2σ，是不是 v2.3.21 那次 2P 强弱带对调压窄的？
  通宵班计划（`docs/research/PLAN-2026-12-16-overnight-3p-diversity.md` §一.2）这样写着，且把它当作要开训练臂的理由。
- **怎么量的**：同一把尺 `tools/probe-diff-ladder.mjs --pool=1 --n=3 --games=1500 --seed=77000`，
  臂间差异只用两把**不落盘**的研究旗标——`--banddef`（复原对调前的分带）与 `--mixadd=<档>>0><ids>`（逐档关脚本席）。
  现盘那一行与计划表逐字相同（multi `30.8/41.1/45.0`、long `31.7/43.1/48.3`）⇒ **它引用的账可信，问题在归因**。
- **三条结论**：① 对调在 `multi` 侧对台阶二无可测影响（`3.93` vs `3.67`，配对 SE 1.8），压窄的只有 `long`
  （`5.27` vs `6.93`）；同一笔对调把两模式的台阶一都拉宽了（+2.20 / +1.73pt），所以它对 3P 不是净损失。
  ② 台阶二的主杠杆是**普通档那一席脚本**（`lv:regular` 的 `scriptMix` `p=0.1/st:toolkit`）：只关掉它，
  multi `3.93→8.00`（4.5σ）、long `5.27→9.67`（5.3σ）；只关掉简单档那席反而塌成 0.8σ/1.3σ。
  ③ 带均值之差不是台阶的因（`ΔC3R` 0.097→0.070 而台阶没塌）⇒ 与 `diff-ladder-claims.mjs` §E609 后果③
  「台阶是带给的，不是剂量给的」同律，并补一条：**3 人桌上掺席也算桌的一层**。
- **量具消毒（同笔）**：`probe-diff-ladder --n=2,3` 原先被 `Number()` 判成 NaN 再 `|| 5` **静默退成 5 人桌**
  （表头只印 `n=5`）——通宵班计划里正好写了这条命令，量出来的会是 5P 桌却当成 2P/3P 引用。
  现改为响亮 exit 2 并说明"要对照多人请分次跑"（铁律 §3 禁静默兜底）；`--n=3` 正常路径实测照跑。
- **不动产品**：改 `js/train/bots.js` 的 `DIFF_TIERS.scriptMix` 属于动在册阶梯夹具（AGENTS §10 先提案），
  且注册规则是 `|差| ≥ 2σ`（`diff-ladder-claims.mjs:93`）——3P 两模式现在 2.2σ / 2.9σ，**没有门红**，
  属"想更宽"而非"坏了"。完整对照表与边界见 [`FINDING-2026-12-16-3p-ladder-attribution.md`](docs/research/FINDING-2026-12-16-3p-ladder-attribution.md)。

## 12-16 23:3x：`--auto` 的路由表与门的读取面对账（新增 `tools/gate-surface.mjs` ‖ 池/规则/训练未动）

- **触发**：用户点名「`gate-all --auto` 本来就该自动跑改动面而不是整轮，要是其中出现了不同，你应该调整一下 auto 的判定」。
- **实测到三处不符**：
  ① **未跟踪的新目录在 Windows 上从来没按目录判过**：`rel()` 走 `path.relative`，末尾的 `/` 被吃掉 ⇒
     `?? docs/research/evidence-*/` 直接掉进兜底 `meta`（只跑 16 条纪律门），连 `?? tools/gates/` 也一样 ——
     这正是 §E341 ①「保守：只会多跑，不会少跑」要防的那件事，被一次路径归一化悄悄退回去。
     现在从**原始 git 行**判目录身份，并就地 `git status --porcelain -uall -- <目录>` 展开成真实文件名逐个判组；
     展开为空或数量异常才按 engine 保守（实测：新建一个证据目录 ⇒ 由「整轮/或漏跑」变成按 `.jsonl` 判 meta）。
  ② `champion-map/data/**` 的出厂名册与图输入面（`page/pool-members.tsv` ‖ `page/coords.tsv` ‖
     `page/lineage.tsv` ‖ `page/slot-*.tsv` ‖ `display.tsv` ‖ `skill-report/` ‖ `exam4n-*` ‖ `arena*`）
     判成 `meta`，而 `ship-pool` 的⑮ 阶梯签名腿与图节点腿**真读它们**（`tools/gates/ship-pool.mjs:37/552/608`）
     ⇒ 12-15/16 那几笔换代（名册 + 表同批改）本地 `--auto` 根本没跑 ship 组。现判 `ship`；
     同批补登记 `champion-map/data/registry.tsv` → `probe`、`champion-map/index.html` → `ship`、
     `js/champion-pack.js` ‖ `js/pool-manifest.js` ‖ `js/pool-draw.js` ‖ `js/pool-packs/**` → `ship`、
     `docs/artifacts/**` → `probe`。
  ③ `'dump'` 是 `champion-map/shot.mjs` 的旗标：11-25 的 `4dac3adb` 把 map 那道换成 `tools/map-selfcheck.mjs`
     时删了 argv，却把白名单里的 `'dump'` 留下 ⇒ 「登记了但无人实现」按铁律 §3 摘掉；同时补一个真有用的
     `--plan`：只打印判据与将跑的组，**一条门都不起**（`node tools/gate-all.mjs --auto --plan`）。
- **单一来源 + 牙**：路由表（`RANK` ‖ `PART2GRP` ‖ `classifySurface`）从 `gate-all.mjs` 抽到
  [`tools/gate-surface.mjs`](tools/gate-surface.mjs) 并 export —— 原处末尾是无条件的 spawn + `process.exit`，
  谁都 import 不动它，那张表因此从来没有东西能复核。现在 `--auto` 每次先跑 `auditSurfaceRouting`：
  现读 `tools/gates/**` 里的真实读取调用（`readFileSync` ‖ `existsSync` ‖ `rd(join(ROOT, …))` 三种写法，
  且要求文件真在盘上），逐条要求「路由表给的组」**不早于**「读它的门所在组」，没登记 ⇒ exit 2 点名。
  两处**有意浅判**（`js/ui/**`、`js/train/**` 的 engine 腿只读源码文本对账，真断链另有 ui-contract/smoke/engine-fuzz）
  连同理由写进 `ROUTING_EXEMPT`，不设「无理由跳过」。
- **验证**：`node --check` 两台通过；`--auto --plan` 实测目录展开与判组；**摘腿变异**（删掉 `champion-map/data`
  那条路由）⇒ 对账器立刻报 7 条（`pool-members` ‖ `fixtures` ‖ `coords` ‖ `slot-timeline` ‖ `slot-history` ‖
  `lineage` ‖ `display`），证明这条判据不是空转；`--part=meta-lint` 3/3 ‖ `--part=meta-repo` 13/13。
  本笔改的是 `tools/gate-all.mjs` 与路由表本身 ⇒ 按 §E341 ② 属 engine 面，整轮认证交 CI 的 `--part` 矩阵。
- 判定表同步：`tools/gates/README.md` §3（新增 `--plan`、目录展开、`champion-map/data/**` 与 `js/pool-*` 三行，
  并写明 `js/ui/**` 浅判的理由）。**池、权重、规则、训练臂未动。**

## v2.3.21 — 12-16（2P 强弱带校准：4 枚对调拉开 hard/regular 差距 ‖ 全池覆盖率总量不变 ‖ 缓存戳 `epirus266`）

- **强弱带对调**：`LEW64-SOFT-KIT`、`V2-COMBO2P-ARM-PPO` 升入 `hard`；`V2-FS-CLEAN`、`V2-E3B-F60-PPO` 降入 `soft`（`pool-add --refresh` 重算；27 枚仍 hard 13 / soft 14，全员 `seatKill=0`，`check-canonical-seat` 27×1、`pool-add --audit` 通过）。依据：2P 单包 `lv:hard` 人类胜率（`seed=77000 × 3000`）`V2-FS-CLEAN 52.77` / `LEW64-SOFT-KIT 20.23`、`V2-E3B-F60-PPO 90.20` / `V2-COMBO2P-ARM-PPO 53.07`；`V2-FS` 与 `LEW64` 同为 `laserEye+firestorm`，交换不损失覆盖；`V2-E3B` 换出使 hard 带 `cannon` 覆盖 3→2（全池仍 8/27），其余 quota 技能总量不变。
- **2P 阶梯**（`seed=77000 × 1500g`）：`pool:2p` `41.8 / 41.5 / 47.9` → `37.8 / 44.0 / 52.5`；困难→普通 `−0.27±1.78pt`（0.1σ）→ `+6.20±1.73pt`（3.6σ），普通→简单 `+6.33±1.73pt`（3.7σ）→ `+8.47±1.77pt`（4.8σ），两步均过 2σ。
- **5P 阶梯**（1500g）：multi `7.3 / 16.7 / 25.9`（`+9.40±1.17pt 8.0σ` / `+9.20±1.50pt 6.1σ`），long `9.7 / 18.9 / 33.5`（`+9.13±1.26pt 7.2σ` / `+14.60±1.54pt 9.5σ`）。`probe-place`（200g）：5P multi `30.9 / 42.4 / 50.7`、5P long `35.9 / 49.6 / 52.6`、8P multi `32.9 / 35.0 / 43.1`、8P long `35.2 / 40.6 / 45.4`。
- **产物**：`tools/diff-ladder-claims.mjs` 重算签名与 2P/5P 读数；`js/bundled-champion-pool.js`、`js/pool-manifest.js`、`js/pool-packs/` 重烘；版本 `v2.3.20→v2.3.21`、缓存戳 `epirus265→epirus266`。`fixtures.tsv` 的 hard[:4] / soft[:1] 未变，无需重扫 Stage-1；Stage-1 配额 `tank16/armor16/proto11/taunt11/cannon8/firestorm7/transfer7/laserEye6/miniT6/mine5` 不变，`JSD<0.02` 仍 0 对、最小 0.0265。

## v2.3.20 — 12-16（`STYL-HOLO-P2` 替换 `HOLO-MINI8-P4` + 7 枚风格化探索入图 + 自动家族并轨 `Fam 28` ‖ 缓存戳 `epirus265`）

- **硬带一换一**：[`STYL-HOLO-P2`](docs/artifacts/STYL-HOLO-P2.bak)（wid `465d732d78ba6131`，由 `HOLO-MINI8-P4` 以 `--anchorKlW=0.06–0.07`、`--holoPen=0.25` 与 2P/5P 混训微调产出）替换 `hard` 带 `HOLO-MINI8-P4`；`promote --dry` 全项零阻断（2P 考卷 `98.25%` / 最差 `mix 72.5%`、5P `place 60.9%`、`G4<=29.7%`、`G5<=12%`），人席 `90210/90211` `seatKill=0`（`15.5% / 18.5%`），前线读数 `B=51.4929pt`（极差 `16.2037pt`），图上 `P2R 0.172→0.459 / C2R 0.437→0.497 / P5=0.225`；Stage-1 稀有技能 `cannon 77→80 (eff 0.893)`、`miniT 4→5 (eff 1.000)`、`drain 50→65`、`taunt 43→68`、`jinshield eff 12.2→18.0`。旧 `HOLO-MINI8-P4` 退役并将其 skill-report 原件移入仓外隔离区，池维持 27 枚（hard 13 / soft 14）。
- **7 枚探索产物全量进图对照（含 5 枚阻断/失败样本 + 高地外探针）**：完成 `measure-point --bake`（含 87 维行为签名，`1062` 行，`105 PASS / 0 FAIL`），除 `STYL-HOLO-P2` 外，同步留图高地外候选 `STYL-MX8CN-P2`（由非高地 `MX8-CN-M` 扩容混训，`ALL(0.51,-0.19) / 2.0(0.26,0.15)`、`JSD=0.1304`、`2P 97.50%`、`promote --dry` 全过，因人席 `只枪压制 46–47%` 触发 `seatKill=3` 按门规未强入池）与 5 枚阻断/失败探索样本（`STYL-E3B-P2` 卡反弹墙 `0/局`、`STYL-CMN-FAIL1` 洗掉 `firestorm`、`STYL-PGW-FAIL1` 卡 `guardgun 15%`、`STYL-TZPUR-FAIL1` 高地外多人强但 2P `71.38%`、`FREE-CMN-FAIL1` 放开 KL 救回 `firestorm` 但掉 5P 与 `breakdef`）。
- **自动家族分类收敛**：更新 [`champion-map/pipeline/family-classifier.mjs`](champion-map/pipeline/family-classifier.mjs)（新增 `regimeOf` 将 `ppo` 拆出 `ppo-eff2p` 统一承接 `holoPen/minePen` 提效与 `n2≥50 && wastePen>0 && !pfsp` 的 `2P` 区分度/多风格产线）与 [`champion-map/pipeline/reclassify-family.mjs`](champion-map/pipeline/reclassify-family.mjs)，将 `12-14→16` 近期 `Fam 25/26` 混装的 10 枚与本批 7 枚全部并入唯一新增家族 **`Fam 28`**（`probe-family-classifier` 自检通过）。
- **阶梯与产物**：`pool:2p`（`seed=77000 × 1500g`）`41.8% / 41.5% / 47.9%`（`−0.27±1.78pt 0.1σ` / `+6.33±1.73pt 3.7σ`），`pool:multi` `6.3% / 17.3% / 26.8%`（`9.2σ / 6.3σ`），`pool:long` `8.9% / 19.4% / 29.0%`（`8.4σ / 6.1σ`）；同步 `tools/diff-ladder-claims.mjs`、`js/bundled-champion-pool.js`、`js/pool-manifest.js`、`js/pool-packs/`（27 片）与 `epirus265`。

## v2.3.19 — 12-15（DIV-LES-P2 替换 DIV-LES-P1：2P 微调 + 稀有技能保持 ‖ 缓存戳 `epirus264`）

- **硬带一换一**：`DIV-LES-P2`（wid `eb0e7285a23fab87`，父本 `DIV-LES-P1`，训练链 `2PFT-LES-s8 → s9 → s11`）替换 `DIV-LES-P1`；`promote --dry` 自检通过（2P 考卷 95.81% / 最差 53.75% 过门），人席 `90210/90211` `seatKill=0`，`measure-point --bake`、全池 `Stage-1` 重扫（fixture `fx-pool1215a → fx-pool1215b`）与新包 `Stage-2` 完成；旧 `DIV-LES-P1` 退役，skill-report 原件移入仓外隔离区。池维持 27 枚（hard 13 / soft 14）。
- **2P 阶梯**（`seed=77000 × 1500g`）：`pool:2p` `43.7% / 44.3% / 47.9%` → `41.1% / 42.9% / 47.9%`；困难→普通 `+0.60±1.80pt`（0.3σ）→ `+1.80±1.79pt`（1.0σ，仍分不开），普通→简单 `+3.53±1.73pt`（2.0σ）→ `+5.00±1.73pt`（2.9σ）。
- **5P 阶梯与名次**：`pool:multi` `6.1% / 14.9% / 26.8%`（`+8.80±1.11pt 7.9σ` / `+11.93±1.48pt 8.0σ`），`pool:long` `7.7% / 19.5% / 29.0%`（`+11.80±1.24pt 9.5σ` / `+9.53±1.55pt 6.2σ`）；`probe-place`（`seed=20261209 × 200g`）`5P multi` `30.4 / 40.3 / 50.9`、`5P long` `29.4 / 45.5 / 50.8`、`8P multi` `30.7 / 40.9 / 42.1`、`8P long` `32.0 / 42.1 / 41.1`。
- **技能与多样性**：`firestorm` 覆盖 43→50、使用 432→512，`curse` 覆盖 62→72、使用 666→780；2P 视角 `firestorm` 14→14（209→196）、`curse` 15→16（145→148），稀有技能责任保住。`laserEye` 覆盖 28→54、avgScore `.509 → .491`，`shift` 3P/5P 用量仍偏低。全池 `JSD<0.02` 仍 0 对，最小对 `0.0270 → 0.0265`（`DIV-LES-P2` 最近邻 `LEW64-SOFT-KIT` 0.0350）；Stage-1 配额 `tank16/armor15/proto11/taunt11/cannon8/firestorm7/transfer7/laserEye6/miniT6/mine5` 均达线。
- **产物**：`tools/diff-ladder-claims.mjs`、`js/bundled-champion-pool.js`、`js/pool-manifest.js`、`js/pool-packs/`（27 片）与 `index.html` 缓存戳 `epirus263 → epirus264`；`ship-pool` 门、`check-canonical-seat` 27 枚 × 1 对通过。

## v2.3.18 — 12-15（全息/地雷提效塑形 ‖ 5 枚去同质化换代 + 强弱带重校准 ‖ 缓存戳 `epirus263`）

- **训练侧 opt-in 提效开关（默认 `0` 逐位不变）**：[`training/proto2/ppo-worker.mjs`](training/proto2/ppo-worker.mjs) 与 [`training/proto2/ppo-train.mjs`](training/proto2/ppo-train.mjs) 新增 `--holoPen`（按目标在 `row.evs` 的精确回合窗口 `[ev0, nextAction]` 对账，并对非准备技/防御目标与模糊/自盾给 `-holoPen`，`PREP` 目标免罚；`HOLO_PEN > 0` 时 `buildAnchorBuffer()` 排除 `R.SK.HOLO`）与 `--minePen`（自覆盖全罚 `-minePen`，仅低威胁/≤3 人小桌过期罚 `-0.75 * minePen`），登记至 `rejectUnknownFlags`/`envOpts`/`SNAP_KEYS` 并通过同 seed 不变性（`wid=f414d06e6fdbb345`）、`selftest2` 38/38、`selftest3` 与 `knobs --check`。
- **5 组一对一入池换代（均过 `2P`、`promote --dry`、`90210/90211` `seatKill=0`、全池 `measure-point --bake` + 分版重投影 + `rebuild-map` 105/0）**：
  - `DIV-LES-P1`（`be3ee85b`）替 `PFSP-A1-LES2`、`DIV-LEW-P1`（`7d0bdcd8`）替 `LEW64-BEAM-C2-PPO`、`DIV-H6-P2`（`0d6b000e`）替 `H6-ARMFS-HRD`、`HOLO-MINI8-P4`（`317ec99e`）替 `V2-MINI-CAN-ARM8`（Real Pool `holo` 盲送 `43→3`、净值 `-38.5→-3.0`）、`MINE-H5-P1`（`b058bded`）替 `H5-MINEARM-SNAP`（`mine:14/cannon:3`、珠闭环 `76.2%`）；5 枚退役包 `skill-report` raw 按 `AGENTS.md` §24 挪至仓外隔离区。
  - 全池行为离散度（[`tools/pool-behavior-distance.mjs`](tools/pool-behavior-distance.mjs)）：`JSD < 0.02` 从 `1 → 0` 对，池内最接近对从 `0.0175` 抬至 `0.0270`，`<0.05` 从 `9 → 7` 对。
- **强弱带 2 进 2 出校准与全家重同步**：
  - 将 `V2-E3B-F60-PPO`（`ArenaB +66.0pt`）与 `PFSP-C1-CANMINE`（`+38.9pt`）调升至 `hard`，将 `V2-COMBO2P-ARM-PPO`（`+5.3pt`）与 `MINE-H5-P1`（`+17.9pt`）调降至 `soft`（均 `seatKill=0`，维持 `hard 13 / soft 14`），`§155` 十项配额 `round(27/5)=5` 全达标。
  - 校准后 `probe-place`（`seed=20261209 × 200g`）：`5P multi` `hard 29.4 / mixed 40.1 / soft 50.9`（难软差 `21.5pt`）、`5P long` `28.1 / 45.5 / 50.8`（`22.7pt`）、`8P multi` `30.8 / 40.1 / 42.1`、`8P long` `32.6 / 42.8 / 41.1`（`8.5pt`）；`probe-diff-ladder`（`seed=77000 × 1500g`）：`pool:multi` `5.6% / 15.5% / 26.8%`（`8.9σ / 7.6σ`）、`pool:long` `8.0% / 19.7% / 29.0%`（`9.3σ / 6.1σ`）、`pool:2p` `43.7% / 44.3% / 47.9%`（`0.3σ / 2.0σ`）。
  - 补全 `promote.tsv` 第 430 行缺列，升级 [`champion-map/data/skill-report/fixtures.tsv`](champion-map/data/skill-report/fixtures.tsv) 至 `fx-pool1215a` 并完成 27 枚全池 `Stage-1` 与 5 枚新包 `Stage-2` 重扫，同步 [`tools/diff-ladder-claims.mjs`](tools/diff-ladder-claims.mjs)、`js/bundled-champion-pool.js` / `js/pool-manifest.js`（`epirus262 → epirus263`）与 `v2.3.18`。

## v2.3.17 — 12-15（规则与前端收口发布 · 指纹 `c25e7c6f` · 缓存戳 `epirus262`）

- **规则修复与澄清（`6f6bb9f2`）**：[`js/core/resolve.js`](js/core/resolve.js) 与 [`docs/RULES-2P.md`](docs/RULES-2P.md) 修复大雷连带对镜面 `t1/t2` 双向交互与已作废镜面 `t2` 不产生指向、确认死亡彻底清理挑衅/蓄能珠/架势/地雷/避雷针/铁索（保留待回魂）、取消“新防御作废无极变速次轮八卦”，使 `baguaExtra` 作为独立后备层判定；新增 [`tests/spec.js`](tests/spec.js) `N6c` / `N12b` / `R21c`（`118/118`）。
- **包解析与界面修复**：[`js/champion-pack.js`](js/champion-pack.js) 外壳改用 `_balancedObject` 花括号配对防 `};` 字符串截断；[`js/ui/ui.js`](js/ui/ui.js) 修复终局收缩修改对当前局即时生效、回合摘要补 `(相抵)`/`(无效)`、远端训练令牌 `401/403` 提示；[`js/ui/rules-panel.js`](js/ui/rules-panel.js) 补正 7–8 人桌套路轮换说明。
- **指纹换代同步（`e5a3c84f → c25e7c6f`）**：重认证 [`js/bundled-champion.js`](js/bundled-champion.js) / [`js/bundled-champion-3p.js`](js/bundled-champion-3p.js)，完成 27 枚在册池 [`champion-map/data/skill-report/`](champion-map/data/skill-report/)、[`exam4n-arena-page-1214.tsv`](champion-map/data/exam4n-arena-page-1214.tsv) 与 [`arena-noise-floor-1214.tsv`](champion-map/data/arena-noise-floor-1214.tsv)（`27 枚 × 6 seed`，中位极差 `21.42pt`）刷新至 `c25e7c6f` 并重烘 `champion-map/skill-report.html`；版本号 `v2.3.16 → v2.3.17`、缓存戳 `epirus261 → epirus262`（其余非池全库 994 枚图谱与历史地板/探针日志按裁定免重跑）。

## 12-15 12:0x（第二批补齐）：9 技规则盲区并入 `perCast`（全表覆盖至 25 技）

- 按 `resolve.js` / `state.js` 规则将剩余盲区接入 [`tools/skill-value-lib.mjs`](tools/skill-value-lib.mjs)（`selftest` 升至 7 条）与 [`champion-map/build-skill-page.mjs`](champion-map/build-skill-page.mjs)：
  - `mirror`（区分 `mirrorNoEffect` / 隐藏镜面、复制卡原价均价 `avgCopiedEp` 与 ≤1 EP 廉价复制占比 `cheapCopyRate`）；
  - `ring`（按连击生命周期统计 `oneTurnAbort` 1 手断链、净 EP 与均链长）；
  - `purify`（补全解除 `bigT` 禁用 / 藤甲火弱 / 同回合待挑衅，并单独标记误清自身地雷/避雷针的 `selfBuffLost`）；
  - `taunt`（拆分违约罚血 `penalized`、逼出攻击 `forcedAttack`、挑主阵亡 `casterDeadWasted` 与先死/被净化空放）；
  - `snipe`（区分被攻击打断 `狙击被干扰` 与爆头伤害 `via:'headshot'`）、`dualGun`（按实际事件 `via:'gun'` 归因两发命中与反弹）、`rod`（Mode A 当回合反制 vs Mode B 3 回合护盾触发/过期）；
  - `tank` / `sword`（统计面向无防/无反目标的 2 EP 溢价出手比例 `unneededRate`）。
- 全池 27/27 包重扫 `Stage 1` 零失败并重烘 [`champion-map/skill-report.html`](champion-map/skill-report.html)（`542,983` 字节，`missing=0`）。

## 12-15 11:4x（第一批收编）：技能按次有效率扩展至 16 技并完成全池入表

- [`tools/skill-value-lib.mjs`](tools/skill-value-lib.mjs) 补齐第一批 11 技并新增跨回合扫盘 `scoreGamePerCast`（5 处旧技 + 11 技 = 共 **16 技**接入 `stage1.perCast` 与 [`champion-map/skill-report.html`](champion-map/skill-report.html)）：
  - **4 台探针卡收编**：`cannon`（按决策快照计阶段耗费并扣除 `cannonCountered`/虚空）、`bigT`（按结算 `action` + `damageCreditShare`）、`laserEye`（破盾层数 + 同回合集火）、`mine`（3 回合跨回合触发/过期/净化/重埋覆盖 + 间接共享分摊）。
  - **小雷与常规防御 6 技**：`miniT` 按 [`probe-minit-effectiveness.mjs`](tools/probe-minit-effectiveness.mjs) 同源分桶计高/中/低价值拦截；`guard` / `reflect` / `bagua` / `shift` / `jinshield` / `armor` 复用 [`defense-quality.mjs`](tools/defense-quality.mjs) 三档防御质量，并单列 `shift` 次轮八卦（`r2BlockRate`）、`reflect` 反弹实伤、`jinshield` 判定命中率与 `armor` 两回合火伤 +1 兑现。
- 全池 27/27 包重扫 `Stage 1` 零失败并重烘 `skill-report.html`（`534,489` 字节，`missing=0`）。

## 12-15 11:2x：技能按次有效率探针纠错、去重归并并接入 `pool-skill-report`

- 抽离 [`tools/skill-value-lib.mjs`](tools/skill-value-lib.mjs) 作为转移/电磁炮/摄魂/原型/全息按次口径单一真源，[probe-rare-value.mjs](tools/probe-rare-value.mjs)（7 条自测）与 [probe-shield-value.mjs](tools/probe-shield-value.mjs)（6 条自测）共用。
- 修复实锤错误：`probe-shield-value.mjs` 原 `lethalSaved` 未校验 `blockedHp>0` 与目标当回合存活，重跑双 seed 证据后三包救即死由 `7/3/17` 修正为 `3/2/13`；`probe-rare-value.mjs` 修复 `transfer.voided` 双计、重复键与 `transfer.from` 匹配 `destDamaged`（`PFSP 37` / `V2 30`）及 `railgun`/`drain` 转出统计；顺手修正 `probe-cannon-eff.mjs` 注释系数与 `probe-mine-eff.mjs` 死分支。
- 清理重复/有错漏的第一批探针（`probe-rare-skills.mjs`、`probe-firestorm-loop.mjs`、`probe-miniT-eff.mjs`）移入仓外隔离区 `cleanup-2026-12-15`，同步更新 [FINDING-2026-12-14-skill-efficiency.md](docs/research/FINDING-2026-12-14-skill-efficiency.md)。
- 以独立只读列族 `stage1.perCast` 接入 [`tools/pool-skill-report.mjs`](tools/pool-skill-report.mjs) 与 [`champion-map/build-skill-page.mjs`](champion-map/build-skill-page.mjs)，完成 27/27 在册池重扫并重烘 `champion-map/skill-report.html`。

## 12-15 00:1x：修正全息送盾的浪费扣分与先验自证（取代 00:0x 全息结论）

- `tools/probe-shield-value.mjs` 现显式 `setSupportPrior(0)` 并在 meta 记录 `supportPrior=0`，证明量具测的是裸包，不继承 [`js/ui/ui.js`](js/ui/ui.js) 页面档2的送盾注入。
- 全息新增净点数：无收益地把盾给普通动作目标一次扣 `−1`；链招目标、防御目标、同回合多盾歧义和受益者自盾不强行归因扣分。原型制御仍按普通挡 `0.5`、高优先挡 `1`、反伤每 HP `1`。
- 三枚载具重跑 1,920局后，原型点数率不变（V2-E3B `20.2%`、COMBO5K `24.6%`）；全息毛点数率分别 `13.7% / 9.6% / 18.4%`，但净点数率均为负：`−35.3% / −48.1% / −39.0%`，说明裸包确实存在给普通动作目标白套盾的问题。修正账见 [`FINDING-2026-12-14-shield-value-caliber.md`](docs/research/FINDING-2026-12-14-shield-value-caliber.md)。

## 12-15 00:0x：原型制御与全息屏障按次有效率标度（只读量具 ‖ 无池/训练改动）

- 新增 [`tools/probe-shield-value.mjs`](tools/probe-shield-value.mjs)：真实出手只认结算 action；原型/全息按“普通挡0.5、狙击/电磁炮/过载炮/天火等高优先挡1、反伤每1HP计1”累计点数。全息另拆目标自盾冗余、多盾歧义、准备链招、救即死，不预先把救援权重乘进主分。
- 三枚载具跑 2 seed × 5/8P × multi/long × 80局，共 1,920局：V2-E3B 原型 `1864` 次出手、点数率 `20.2%`，COMBO5K `1629` 次、点数率 `24.6%`；后者的差距主要来自 8P 高优先挡与反伤。全息方面，V2-E3B `102` 次出手/`13.7%`，COMBO5K `104` 次/`9.6%`，`V2-MINI-CAN-ARM8` `155` 次/`18.4%`，且27次有效出手中17次救即死、20次保护链招。
- 同步修正电磁炮口径：珠链闭环沿用既有量具，新尺只报 `Σ实际电伤 ÷（2×真实出手）`。原型/全息结果、状态分析与阈值建议见 [`FINDING-2026-12-14-shield-value-caliber.md`](docs/research/FINDING-2026-12-14-shield-value-caliber.md)，原始账在 [`evidence-2026-12-14-shield-value/`](docs/research/evidence-2026-12-14-shield-value/)。

## 12-14 23:3x：稀有技能按次有效率标度校准（只读量具 ‖ 无池/训练改动）

- 新增 [`tools/probe-rare-value.mjs`](tools/probe-rare-value.mjs)：真实出手只认结算后的 `action outcome=ok` 事件；按决策窗口分别统计转移、电磁炮、摄魂的机会、落定、效果与成本，并附 4 条合成转移威胁自检。
- 三枚现役载体 `LEW64-SOFT-KIT / PFSP-C2-CHAIN-P4 / V2-COMBO5K-P2` 跑 2 seed × 5/8P × multi/long × 80局，共 1,920局：**转移的按次点数率 PFSP 48.7%、V2 46.3%，主要损耗是约一半出手没转走任何伤害**；LEW 的 75 颗新电珠只有 14 颗接成付费电磁炮、61 颗过期；V2 的 130 次摄魂有 85 次同时造成伤害并回血。
- 主标度按卡种冻结：转移看“（Σ转走 HP / 真实出手）×100%”，一次转 2 点记 200%，并单列空放率；电磁炮看“Σ实际电伤 /（2×真实出手）”，正常经济主诊断改为“新电珠→付费炮转化率”；摄魂看“Σ（目标伤害+自身回血） /（2×真实出手）”。旧 `closure.rate` 保留为局级兑现率，不与按次有效混名。本轮不跑名次消融、不新增阈值、不改训练奖；结论与原始账见 [`FINDING-2026-12-14-rare-skill-value-caliber.md`](docs/research/FINDING-2026-12-14-rare-skill-value-caliber.md) 与 [`evidence-2026-12-14-rare-value/`](docs/research/evidence-2026-12-14-rare-value/)。

## 12-14 午后：回归无引线紧邻贴点避让与旋转滞回锁（`champion-map/viewer.mjs`）

- **`map-selfcheck` CI 并发降到 2**：4 个 Chrome 在 2 vCPU CI 上会把 tree 自检饿到 180s 超时；CI 只并发 2 个视图，本机仍 4 路。本机 `CI=1` 实测 55.1s，四视图 105/0。
- **`drawLabels2D` 替换原单候选 `putLabel`（`map` / `tree` / `3db` 共用，`1d` 竖排保留）**：
  - 按用户实测决定取消所有引线与外环扇形布局（避免立体模式旋转后引线牵飞与视觉杂乱）。
  - 改为严格无引线的**点周 8 邻紧邻避让**（最大离点边距 `<= 15px`）：按默认锚框碰撞度数从疏松点/双三点小冲突（`1.8` 相邻点及 `2.0` 外围）开始摆位，避让图例与画布边界；仅当点周 8 邻全满的极密核心才退回就近最小遮挡位（`NLABPUSH++`）锁定在自身点旁、绝不甩远；配合 `LAB_MEM` 滞回锁在旋转时优先沿用上一帧相对偏移。
  - 验证：`lint-viewer` 通过，`rebuild-map` 页内自检 `105 PASS / 0 FAIL`，`gate-all --auto` 5/5 通过；全天 11 轮引线与无引线收口复盘见 `docs/research/LEADER-LINES-RETRO-2026-12-14.md`。

## 12-14：A/B 趋势各人数专尺 ‖ 全库 1,021 枚 528 局 Arena B 轴换尺（`b-arena-page-1214`）

- **门禁缓存精度（probe-instruments）**：`tools/np-cache.mjs` 支持 `cacheIgnore`；`tools/gates/probe-instruments.mjs` 的缓存排除 `js/ui/`、`js/pool-manifest.js`、`js/bundled-champion-pool*`、`js/pool-packs/`（这些量具只读 core/train/pool-draw，实际不读这些文件）。此前改一处规则页或池清单会让 probe 缓存全部失效；CI `probe-instruments` 冷跑实测 1022s，同 commit 热跑 118s。本机 `np-test --part=probe-instruments` 33/33 通过。


- **`A/B 趋势` 新增各人数专尺（`champion-map/pipeline/build-trends.mjs` → `champion-map/trends.html`）**：
  - 在原有 `5P` 单视图基础上，新增 **加权总尺 (2P:15 / 3P:25 / 5P:45 / 8P:15)**、**`2P` / `3P` / `5P` / `8P` 四把独立专尺**、**四人数同屏对照**、图表上的 `2.0 起 (#690)` 时间分界标线，以及底部「各人数长程专尺一览」（含各人数 `early → late`、`slope/100`、`2.0 B 均值` 与全库/`2.0` `r(A,B)`）。
- **Arena B 轴默认口径从 `176` 局统一升级为 `528` 局/包（`3 × 176` · `1214` 纪元）**：
  - 代码与契约同源：`tools/arena-lib.mjs` 导出 `ARENA_BLOCKS = 3` / `ARENA_SEED_STRIDE = 100000`（短/长各 `N={2:48, 3:72, 5:96, 8:48}` 局），`arena-eval.mjs` / `attach-arena.mjs`（支持 `--blocks=`）与 `champion-map/pipeline/measure-point.mjs` 同步升级；更新 `docs/MAP-PIPELINE.md` §11、`docs/MEASUREMENTS.md`、`champion-map/README.md`、`tools/arena-noise-floor.mjs`、`tools/pool-add.mjs`。
  - 全库重跑与换尺：在现行规则（`e5a3c84f`）下重标定 `arena-league-1214*.tsv`（24 锚 `page` `corr(r_short, r_long)=0.6922`，`exam` `0.5939`），跑完全部 `1,021` 枚在盘活跃包的 `b-arena-page-1214`（`828.3s`, `fail=0`）与 `b-arena-pl-1214`（`807.1s`, `fail=0`）；接线接入 `readings/current.tsv`（`110,896` 行，`b-arena-page-1213` 转 `reference`），新设对照锚 `champion-map/archive/2026-12-14-arena528/coords-gen12-1214.tsv`（`build-view.mjs` `DEFAULT_COMPARE` 同步更新）并重算 27 枚池 6-seed 噪声地板 `arena-noise-floor-1214.tsv`（极差中位 `21.91pt`）。
  - 验证与研究归档：完成 `2.0` 行为高地复核前两步实验（`170` 枚 528 局重测 + `26 + 5` 组 `1,440` 局配对消融与对照）及全库 `1214` 验证，报告与原始 TSV 见 `docs/research/FINDING-2026-12-14-arena500-highland-paired.md` 与 `docs/research/evidence-2026-12-14-highland/`；升级后全库 `2.0` `r(A,B)`：`2P=0.745 / 3P=0.693 / 5P=0.116 / 8P=-0.050`，证实多人桌 A/B 脱钩非采样噪声所致。

## 12-13 晚补：v7n1 谱系骨架参照接回 ‖ 行为签名标量稳健化与各向同性径向投影

- **v7n1 断带参照恢复（仅谱系图展示）**：自 `ef913fda~1` 恢复 7 枚失权上游骨架节点（`v7aim1f-31 → v7cur2-31 → v7s4-31 → v7s5-31 → v7s6-31 → v7s7-31 → v7s8-82`，`status=archived`，并补全 `archived-pack-meta.tsv` `SLOT-e379c62c → v7aim1f-31` 16 位 `wid` 链与 `lineage.tsv` 实线父指针），使 `v7n1-31` / `v7n1-93` 在谱系图重新接回 `SLOT-e379c62c`，不参与在役排名。
- **自然有机边界重塑与去圆/去方正重构**：
  - `tools/behavior-signature-lib.mjs`：分块权重微调为 `cards=0.50 / seq=0.25 / ctx=0.13 / pace=0.12`；25 项连续标量改用 70% Winsorized Z-score（`P1..P99`，±3.2）+ 30% 均值秩正态分位（±2.5），消除最高 `14.65 SD` 畸变同时保留真实差异触角。
  - `champion-map/proj-tsne.mjs`：消除 `N≥750` 阶跃，采用纯线性有机缩尺 `spreadOrganicND`（完全移除 `tanh` 径向封顶，绝不压成贴边直线；仅作 Tukey 三分位归心、`targetSpan=1.24 / minSpan=0.96` 线性缩尺与 `r>1.75` 非饱和 `log1p` 应急护栏）配合 `alpha=1.60 / MIX_GLOBAL=0.40 / DPOW=1.0`，三版全部落在纯线性域内（`maxR ≤ 1.176`）。
  - `champion-map/viewer.mjs`：消除 `buildBitmap` 在 `2.0` 稀疏空隙遇上 `>=12` 成员微簇（如 `OBS6-SHAPEDIST`）时因 `KF=12` 截断及 `(1-(dd/d12)^2)^2` 权归零导致的 Voronoi 直线切边（改用无 `d12` 归零的 `1/d^KEXP`，并在空隙按最近可见点距离平滑混入 `51×51` 无截断全可见 RBF 粗网格，保持 `oob=0` 与 `§E573` 全部一致）。
  - 实测与重建：`ALL`（`1045` 行 / `1021` 在盘拟合）二维 `kNN@10=0.524`（`53.5×`）、`Spearman=0.623`、`maxR=1.121`；三维 `kNN@10=0.589`（`60.1×`）、`Spearman=0.705`；`1.8` `P10–P90=1.326/1.153`（`maxR=1.074`）；`2.0` `P10–P90=1.362/1.142`（`maxR=1.176`）；`champion-map/index.html` 页内自检 `105 PASS / 0 FAIL`。

## v2.3.16 — 12-13（训练收口：Z0-P38-ZPEN 原位替换 Z0-P38-REFLECT ‖ 标志解耦复盘 ‖ 缓存戳 epirus261）

- **新包入池替换（`docs/artifacts/Z0-P38-ZPEN.bak` · `soft` 档一换一 `Z0-P38-REFLECT`）**：
  - 配方：自 `Z0-P38-REFLECT` 续训 4500 局（`placeW=0.35 + privCritic=1 + zeroThreatDefPen=0.12`，不加 `defCreditW`，保持 `bagFix=0`；`seed=26121`）。
  - 核验：血统 `v=92 / S1o / 19681`；`promote --dry` 0 block（`E 19%` / `F 含反弹 20.9%` / `G_eff=8.56`）；`2P` 考卷 `97.63% / min 65.00%`（母本 `95.00% / 52.50%`）；`eval-5p` `1st 33.1%→36.5%` / `严胜 31.3%→35.3%` / `含深经济Δ -3.9→+4.1pt`；真池 `probe-seat-np` `seed=4242` 六格全正（`+8.05 / +3.40 / +1.25 \| +4.03 / +1.83 / +0.86`）；`Arena` 6-seed 中位 `-38.7978→-11.5711pt`（极差 `85.83→37.25pt`）；`90210/90211 seatKill=0`；`Stage-1` 并集 `20/30`（`js=0.1069`、`wr=45.3%`、`miniT 5→6`、`taunt 11→10`，蓄能/天火闭环 `11/7` 不动）。
  - 退役与复盘：`Z0-P38-REFLECT` 由 `--retire` 移出池表、原始 JSON 隔离至仓外；同期 7 臂解耦实验（证 `defCreditW=0.18` 致被动 `proto` 膨胀、`bagFix=0→1` 不得半途切换、`V2-MINI-CAN-ARM8` 2 臂拒入因 `seatKill=4`/短程掉点）见 `docs/research/FINDING-2026-12-13-training-p38-zpen-arm8.md`。
- **全图与流水线对齐**：
  - 补全 `champion-map/data/page/promote.tsv` 第 428 行缺列、`champion-map/data/rulers.tsv` 的 `a-v2coop-exam-1213` 参考尺，重跑 85 维 `behavior-signatures.tsv`（`1021` 枚 × `87` 列）与 `1.8/2.0` 分版投影（`2.0` 二维 `kNN@10 = 0.595`、`P10–P90 = 1.360/1.522`）及 `champion-map/` 全套烘焙。
  - 重跑 27 枚池 `probe-diff-ladder`（`seed=77000 × 1500g`：`pool:multi` `6.5/15.4/27.3%`、`pool:long` `9.5/17.1/30.0%`、`pool:2p` `39.7/41.5/48.4%`）并更新 [`tools/diff-ladder-claims.mjs`](tools/diff-ladder-claims.mjs) 与 `js/pool-manifest.js` / `js/bundled-champion-pool.js`；版本号 `v2.3.15 → v2.3.16`，缓存戳 `epirus260 → epirus261`。

## v2.3.15 — 12-13（规则：激光眼一发破一层 ‖ 产品审计修复与池容错 ‖ 规则页校正 ‖ 缓存戳 epirus260）

- **用户裁定（2026-12-13）**：全息屏障只是盖在别人技能上的额外层，**不顶掉任何技能**；激光眼**一发只破一层**，层序为 全息屏障（按施放者顺序）→ 自身架势/转移伤害 → 无极变速次轮八卦；未轮到的层保持有效，激光本身不造成光伤。同回合 k 发打同一目标：前 min(k,L) 发各破一层，剩余 k−L 发才各打 1 光伤。取代 2026-09-11「单发破全族」与 2026-12-08「仅 1 发破全部、其余 k−1 发打光伤」。
- **引擎**：`js/core/resolve.js` 激光眼段改为按 `layers` 逐发消耗（`broken=min(k,L)`），HOLO 不再算施放者自身架势（`guardOf` 的 `baguaExtra` 判定同步排除 HOLO，p10 实测施放者次轮八卦保留；激光打施放者不破盾，小雷打施放者可破盾）。
- **文档/卡面/规则页**：`docs/RULES-2P.md` §激光眼、`docs/RULES-NP.md` N23、`rules.js` 卡面 desc、`guide.js` 摘要、`js/ui/rules-panel.js` FAQ（补正“激光眼打施放者不拆盾、小雷打施放者可作废”并消除 `**` 字面星号）同步新口径；N23 旧裁定保留为历史。
- **用例**：`tests/spec.js` R32b 改为“一发只破全息、自盾仍在；两发两层全破且无光伤”；`tools/gates/engine-rules.mjs` D258 改为逐层消耗、多余发才打光伤，并补 GUARD+HOLO 两层 2/3 发对照。
- **指纹与阶梯电平**：`rulesFingerprint 3680e5c4 → e5a3c84f`；`js/bundled-champion.js` / `js/bundled-champion-3p.js` 的 meta 同步（权重未动）。**阶梯电平换尺**：`humanAnchor` 28.5% → 30.0%（同命令 n=5 · multi · 200 局 · seed 77000；激光眼逐层 + 脚本席记忆修复两项一起换尺），旧 28.5% 读数就此成 vintage，不与新数比大小；D234 ⑮b 在册值同步。重扫 27 枚池成员 skill-report（fixture `fx-pool1212a`）并重算 Arena 地板（27 枚 × 6 seeds；min 11.32 / 中位 42.71 / max 85.83pt）。
- **产品审计修复与池容错（`6eb0f176` / `880d9b66` / `5a990411`）**：
  - `梦魇 + 0.5 血` 预演回合初死亡时按当前存活状态给合法表推进回合（`js/ui/ui.js` `diesAtNextStart`），不再 30 卡全灰死锁；
  - `poolPlan` 按 `档位|人数|slotSalt` 局内冻结，加载失败先 `absorb()` 已成功包；`startPoolPackLoad` 区分加载失败（404/超时/整表挂）与包损坏，不再误杀成员，新增 `resetForRetry(30s)` + `loadSeq` 与 10s 超时；
  - `rebuildLog` 补回 `B.headLine` 并在第 0 回合还原 `B.prevBattle`；工具栏新增 `#inp-seed` 种子输入；`Champ.store.load` 按 `localStorage` 原文缓存（`save/clear` 失效）；`bots.js` 的 `noteOpp` 每局只 reset 一次 `__mem`；`skill-tip.js` 剥除 `**`；`README` 更正 6P/7P 终局回归覆盖。
- **门禁与发版对齐**：[`.github/workflows/gates.yml`](.github/workflows/gates.yml) `np` 缓存键补入 `training/**` 与 `champion-map/**/*.mjs`；版本 `v2.3.14 → v2.3.15`，缓存戳 `epirus259 → epirus260`（`index.html` 23 处 ‖ `pages.yml` ‖ `js/pool-manifest.js`；D16 / D234 / D237 / D258 / D8 同步）。
## v2.3.14 — 12-13（撤除产品外挂启发 ‖ 1213 全库无外挂重跑 ‖ 85 维多尺度行为投影 ‖ 失权谱系保留与 v7 裁剪）

- **撤除产品推理外挂**：[`js/train/evo.js`](js/train/evo.js) 将 `BIGT_PUSH / DRAIN_PUSH / SUPPORT_PRIOR` 置零，由权重本体与通用探索剂量决策；规则指纹 `a6f1d42d → 3680e5c4`。同步刷新 [`js/bundled-champion.js`](js/bundled-champion.js)（`2P` 平均 `98.75%` / 最差基准 `80.00%`）与 [`js/bundled-champion-3p.js`](js/bundled-champion-3p.js)（`1st 54.8%` / `严胜 54.0%`）元数据（权重未动），重扫烘焙 `27` 枚现役池 `skill-report`（`27/27`，`fail=0`）并生成 [`champion-map/data/arena-noise-floor-1213.tsv`](champion-map/data/arena-noise-floor-1213.tsv)（`27` 包 × `6` seeds，极差中位 `44.77 pt`）。
- **`1213` 纪元全库重跑与可复刻包恢复**：修复 `coords.tsv` 内 `29` 条过期 `scratch/...` 路径，完成 `1,020` 枚在盘活跃包无外挂全量重测（`1020/1020`，`fail=0`、`skip=0`；[`champion-map/data/rulers.tsv`](champion-map/data/rulers.tsv) 切至 `A=a-v2coop-page-1213`、`B=b-arena-page-1213`）；恢复 [`docs/artifacts/L1B-S600.bak`](docs/artifacts/L1B-S600.bak) 等可复刻包（另同步记账前序 `v2.3.13` 池成员 `CMB-9101`）。
- **85 维行为签名与多尺度 t-SNE**：[`tools/behavior-signature-lib.mjs`](tools/behavior-signature-lib.mjs) 提取 `30` 技能出手分布、状态转移、序列标量、语境防御与节奏共 `85` 维特征落盘 [`champion-map/data/behavior-signatures.tsv`](champion-map/data/behavior-signatures.tsv)，[`champion-map/proj-tsne.mjs`](champion-map/proj-tsne.mjs) 按规模自适应 `LR` 与多尺度困惑度（跨代总图 `2D Spearman = 0.664 / kNN@10 = 0.480`，`3D Spearman = 0.725 / kNN@10 = 0.535`；`1.8` `P10–P90 = 1.586/1.495`，`2.0` `1.449/1.471`）。
- **失权谱系治理与 `v7` 裁剪**：裁除 `135` 枚 `ver=1.8, status=archived` 失权叶子（快照隔离至仓外 `pre-v7-prune`）并清理 [`champion-map/lineage.mjs`](champion-map/lineage.mjs) 对应 `23` 个锚点；保留 `17` 枚失权 `2.0` 归档包仅在 `谱系图` 用作家族链条参照（[`champion-map/viewer.mjs`](champion-map/viewer.mjs) 恢复其正常配色与虚线外框、悬停/详情卡标出「已丢失权重的旧数据参考」，排除出排名及非谱系视图并在非谱系 `追溯链` 桥接标出 `存在缺失`）。复盘发现与后续建议见 `docs/research/FINDING-2026-12-13-noheuristic-behav-map.md`。
- **训练输入修复（`bagFix`，默认 0）**：`js/train/policy2.js` 与 `training/proto2/obs3.mjs` 的 `selfSeq` 改为读 `acts[1].e.key/acts[2].e.key`，`railgun/laserEye` 的 `beadAfford` 改按 `cost.elec/cost.boom` 判定；仅 `dims.bagFix=1` 的包启用，现有包/旧读数逐位不变，但带 `--bagFix=1` 的新臂必须单独列族。
- **发版对齐**：版本 `v2.3.14`（接续 `v2.3.13` 提交）；缓存戳 `epirus258 → epirus259`（`index.html` 全量 23 处 ‖ `pages.yml` 的 `--ver=` ‖ `js/pool-manifest.js`）。

## 未发布 — 12-12（P0 技能效果量具 ‖ 8P 真池配对 ‖ 合波地雷训练归因）

- **8P 真池只读栏**：`promote` 现印 8P multi/long 名次、防时、时机倍差、白防与样本数；父代在盘上时按公共对手名单、同 seed 印“本包 − 父代”，不进入阻断。正式探针 `tools/probe-seat-np.mjs` 默认落逐局 JSONL（规则指纹、对手签名、cell/game/pair）。
- **地雷训练归因**：直击雷奖励不变；合波间接雷按 `sourceShares` 均分并记回原埋雷决策，非雷主不得领取；通用 `dmgW` 不再把延迟雷伤记到当前动作。该修复属于新训练口径，新旧臂不混表。
- **复测结论**：CMINE 的 8P 退化分三段（蒸馏先伤 multi、首轮 2/5P PPO 再伤 long、后续继续恶化）；MINI-ARM8 只稳定复现 8P long 退化；P38 是高覆盖/高频率防御，ARM-CLEAN 才是漏防，不能用同一“补防/少防”处方。详见 `docs/research/FINDING-2026-12-12-p0-skill-effectiveness.md` 与原始 JSONL。
- 池、权重、线上 `js/` 与版本号未动。定向验证：`probe-libs 4/4`、`ship-promote 19/19`、训练自证 38 条 + selftest3 + 浏览器 parity；不是整轮门禁。
- **训练桌形（用户 12-12 裁定）**：`arena2` 默认 `10:multi` → `8:long`，11 格与 13 训练槽不变；`ARENA2_VERSION 2→3`，旧 v2 arena 读数不得与新表混读；`selftest2` T19 钉住「缺省含 8:long、无 10P」。

## v2.3.12 — 12-12（规则边界修复 ‖ 悔棋记录一致性 ‖ 测试工具）

- **回合末存活窗口**：`endTurn` 完成时清除 `_aliveAtPick` / `_roundAlive`；死者立即退出目标与多人专用卡判定，回合末行动槽仍保留供日志/复盘。修前实际只剩两人时，全息/双枪/镜面仍可点，选中死者会白丢一回合。
- **藤甲回滚**：同一目标的火弱改为共用第一张贴上前的基线；多张藤甲全部被激光眼作废后不再把火弱恢复回来。
- **镜面挑衅**：镜面行动被同等级相抵作废时保留实际复制技能/目标，回合末按复制出的攻击判断履约，不再误扣 1 血。
- **地雷**：合并间接波不得借转移击中豁免的间接雷主；旧雷波转移后的最终落点若持旧雷，照常成为间接雷主；合并波伤害用 `sourceShares` 由全体雷主均分，消除全灭胜负的首位偏置。
- **建局 API**：`createState(..., Infinity/NaN)` 按非法人数回退为 2，不再进入不返回的建玩家循环。
- **悔棋**：当前难度/冠军配置继续生效，但快照后的换档/换包历史重定位到实际重玩的回合；导出记录不再写“实际用新 AI、头部仍写旧对手且无换档记录”。
- **测试工具**：二人终局按真实座位名计数；`battle-test --out` 支持绝对路径。新增 6 组规则回归与页面悔棋历史回归；`spec 109→115`。
- 规则指纹 `e28d9ad2 → a6f1d42d`；两个线上包权重逐位未动，仅更新 meta；27 枚池成员 skill-report 与 `skill-report.html` 按新指纹重扫烘焙；Arena 地板 27 枚按新指纹重测（中位/极差/逐 seed 数值逐位不变，仅 `fp` 列换代）。缓存戳 `epirus257 → epirus258`。
- 定向验证：`spec 115/115`、`engine-rules 64/64`、`engine-fuzz 13/13`、`ui-contract 9/9`、`probe-libs 4/4`、`ship-pool 1/1`、`ship-promote 19/19`；真 Chrome smoke、2P/8P 终局均 BATTLE OK。

## v2.3.11 — 12-11（池 27：Z0-P38-REFLECT 替换 P6-CLEAN ‖ 去 P6 带 seatKill 0 ‖ 缓存戳）

- **软档替换**：`Z0-P38-REFLECT`（P31 + 反弹专项 1.5k，fam 27）替换 `Z0-P6-CLEAN`，池保持 27 枚（hard 13 / soft 14）。
- `promote --dry` 8/8 全绿、G4/G5 候选全过；**去 P6 带 seatKill=0**（两批 canonical，含 leave-one-out/--replace 口径），自动成员入池，不再需要 `--invite`；5P 40g 34.5、Stage-1 并集 21/30。
- 反弹格：multi 12/18、long 26/30（P6 为 38/42、61/49）；2P 考卷 95.13%（最差基准 55.0，过门）；白防仍 90.8%（本次只修人席，白防留待威胁条件化线）。
- 缓存戳 `epirus256 → epirus257`；manifest/bundle 按 27 枚重烘。

## v2.3.10 — 12-11（池 27：Z0-P6-CLEAN 入 soft ‖ 冷启动 fam 27 ‖ 缓存戳）

- **池 26 → 27**：零先验冷启动洗杂子代 `Z0-P6-CLEAN`（父节点 `Z0-P6-FIX`，fam 27）以 `--invite` 入 `soft` 档（`hard 13 / soft 14`）。`promote --dry` 8/8 全绿；5P 36.5% / place 65.4%，真池 long place 55.4/50.0，Stage-1 并集 21/30、JSD 0.1412、laserEye 291 / cannon 412。
- **已知例外（必须带读）**：人席否决 `seatKill=4`（两 seed 1 席全程刷反弹格，multi 38.5/42.0、long 61.5/49.0），按点名 `--invite` 留痕；2P 考卷平均 94.06%，但 `mix` 47.5% ≤50%，不能当 2P 强包。
- 缓存戳 `epirus255 → epirus256`；`js/pool-manifest.js` / `js/bundled-champion-pool.js` 按 27 枚重烘，README/LIVE-LINES 同步。

## v2.3.9 — 12-09（研究钩子 `onPicks` 下标对齐 ‖ 规则指纹重烘 `e28d9ad2`）

- `js/core/play.js` 的 `autoGameN`：死者现在也 `legals.push([])`，`picks`/`legals` 两个数组的下标恒为 pid。修前死一人后 `onPicks(state, picks, legals)` 按 pid 取 `legals[pid]` 会拿到别人的可选表（研究钩子只读/可覆盖，产品与训练不传 `onPicks` ⇒ 默认路径逐位不变）。
- 规则指纹 `4306d1be → e28d9ad2`（play.js 在 `FINGERPRINT_FILES` 内；全文 sha1）。两个 bundle 的 meta `rulesFingerprint` 已重烘，3P `fingerprintRefresh` 追加本笔；权重逐字节未动。
- 3P 考卷（eval-5p 40 局 seed 77000）现场重跑：1st 55.2% / 严胜 54.4%（两次同值；与旧记 55.7/55.2 相差 1–2 局，权重未动）；2P 未另跑（本笔不触碰 2P 行为）。
- D237 在册覆盖：26 枚池成员的 Arena 地板按新指纹重测（`tools/arena-noise-floor.mjs`，6 seeds，497s）：**数值逐位不变（26 枚 0 处差异）**，仅 `fp` 列 `4306d1be→e28d9ad2` ⇒ 坐实本次改动对引擎行为为零；D237 回 0 缺口。
- 缓存戳 `epirus254 → epirus255`（`js/core/play.js`、两个 bundle 均上线）。

## v2.3.8 — 12-09（导入/导出改页内 toast ‖ 孤儿分片隔离 ‖ 技能格语义）

- **不再用原生 `alert()`**：导入失败/成功、导出无数据、结算异常、本机包被清除等 10 处改走页内 `#toast`（`role=status aria-live=polite`，4.2s 自动收起），不抢焦点、不阻塞移动端；`toast()` 保留无节点时退回 `alert` 的兜底。
- **孤儿分片**：`js/pool-packs/` 中 42 个不在 manifest 的旧池文件（24.8MB）整体挪到仓外 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-09\js\pool-packs\`（按 §24 不物理删）；在册 26 枚保持不变，探针复验可读。
- `#skillgrid` 补 `role=group aria-label tabindex=-1`（弹层关闭、触发按钮已被重绘时焦点落到技能格，不再掉回 body）。
- 缓存戳 `epirus253 → epirus254`（`index.html` / `css/style.css` / `js/ui/ui.js`）。

## v2.3.7 — 12-09（移动端 8P 速览吸顶 ‖ 无障碍语义与焦点 ‖ CI 6/7P 终局覆盖）

- **移动端 8P**：`#quickopps` 在 ≥5 席时吸顶（`position:sticky` + 右缘渐隐 + `scroll-snap`），选招时对手 HP 不再滚出视口；桌面端仍隐藏。
- **无障碍**：`nav.tabs` → `tablist`/`tab` + `aria-selected`；`#modal-root` → `role="dialog" aria-modal`，打开聚焦首按钮、关闭归还焦点；`#logbox` → `role="log"`；新增 `.sr-only` 的 `#a11y-status`（`role=status aria-live=polite`），每回合/HP 变化播一次；`prefers-reduced-motion` 关动画；`:focus-visible` 轮廓。
- **CI**：browser 档补 6P/7P 终局（本机实测 BATTLE OK），补齐 6–8 人终局覆盖。
- 缓存戳 `epirus252 → epirus253`（`index.html` / `css/style.css` / `js/ui/ui.js` 均上线）。

## v2.3.6 — 12-09（名次分接入入池链 ‖ 池尺 --place ‖ 脚本桌按产品夹具 ‖ 量具盐修正）

- **池/桌强度统一用「名次分」`placeScore`**：新增 `tools/placement-lib.mjs`（名次：冠军强制 1 → 存活 HP → 死亡回合 → 伤害；`top2`/`topHalf`/`placeScore`，50=公平中点，2P 恒等于夺冠率，3P=1st+0.5×2nd；12 条自检）与 `tools/probe-place.mjs`（`--n=2..8 --tier=hard|soft|mixed|mixtable|script --script-p= --games= --rotate= --json`）。**改名避开训练侧 `rankOf`**（奖励口径/包强度），两个轴不冲突。
- **入池链接入**：`promote-champion.mjs --dry` 现在固定印 `5P 名次(存活) place=…%（topHalf=…%）`（spawn `eval-5p --place`）；`eval-5p --place=1` 额外一行 `[名次·存活]`，**不改** 1st/top2/top3 的 `rankOf` 历史口径；`probe-pool --subject=… --place` 在主体席报告后追加一行，默认输出逐字不变。`js/train/evo.js` 的 `oneGameN` 新增可选 `opts.onTurn` 直通（默认 undefined）。
- **量具盐修正**：上一轮 8P 归因探针直接调 `autoGameN` 未设 `slotSalt`，盐=0 时 `saltPick` 固定取 `arr[0]` ⇒ 0 号座成默认靶子，读数失真；`probe-place` 已按产品 `ui.js:158` 每局设盐并加守卫。产品盐下 8P（120–150 局/格）：困难 31.7 / 普通 46.8 / 简单 59.2（名次分），此前「普通≈困难」的结论撤回。
- **脚本桌按产品夹具测**：`duelAssembly`（`seatFix=0`、产品盐、`Bots.pickMixTable` 的 `st:mixtable`）2 seed × 300 局：5P place 46.2±3.1（win 22.7%）‖ 8P 49.8±2.7（win 13.4%）。⚠ 人类席是固定策略、不学习 ⇒ 该读数是对真人的**难度上界**（脚本可被真人看穿反制），已在 `docs/POOL-CONTRACT.md` §5.1 写明；跨档比较有效，绝对值不当真人胜率。
- 文档：`docs/MEASUREMENTS.md` §1 入池链加入名次行；`POOL-CONTRACT` §5.1 定义/量具/上界说明。
- 门：`probe-libs 4/4` ‖ `ship-feas 10/10` ‖ `ship-promote 19/19` ‖ `ship-artifact 1/1` ‖ `ship-pool 1/1`（分组读数，非整轮认证）。
- 缓存戳 `epirus251 → epirus252`（本版改了 `js/train/evo.js`、`js/ui/ui.js` 等上线文件 ⇒ 回访玩家必须换缓存）。

## v2.3.5 — 12-09（审查后小修：缓存戳统一 ‖ 新局日志首行 ‖ 生产懒加载回归 ‖ 文档单一来源校正）

- **缓存戳统一（回访玩家不再吃旧 `js/bundled-champion.js`）**：`index.html` 的 23 个资源原本 22 个 `?v=epirus250`、唯独 `js/bundled-champion.js?v=mxatg6qa`（v2.2.11 那笔 promote 留下的时间戳；而该文件在 v2.2.13 / v2.3.2 都改过）⇒ 回访浏览器可能一直用旧 2P 冠军。现全量统一为 `epirus251`，并在 `meta-repo` 的 D8 补一条断言：`index.html` 里所有 `?v=` 必须同一个戳（反证：改回旧戳 D8 立即红并印出两个值）。
- **新局日志首行不再永久显示「池·加载中…」**：`js/ui/ui.js` 的 `newGame` 在池分片 resolve 后按那时的 `B.oppInfo` 重写首行；已换局则首行元素脱离文档 ⇒ 不写错行。实测 8P 分片 543ms 就绪后首行为真实包名；导出文件本来就取后置的 `B.oppSeats`，不受影响。
- **CI browser 档开始测生产同款的池懒加载**：此前 `js/pool-packs/` 被 gitignore、CI 从不生成 ⇒ `file://` 三档只覆盖整表回退，而线上 HTTPS 走的「按本局席位注入 N−1 枚分片」零回归。`gates.yml` 的 browser 作业先按 `index.html` 现读的缓存戳跑 `build-pool-bundle --split`，再跑 smoke / battle / 8P（戳不写死，避免第三个漂移点）。
- **文档与注释校正**：`LIVE-LINES` 快照更新到 v2.3.4 现状（池 26 枚 `hard 13 / soft 13`、指纹 `4306d1be`、26/26 `hid2=64`、tag 停在 `v2.1.16`）；README `R1..R70` → `R1..R66`；`docs/README` 的 `R64/N27` → `R66/N28`；`js/train/bots.js` 两处「读 `pool-manifest.js` 的 `tiers`」改为按清单 `members` 逐枚 `tier` 计数（清单里没有 `tiers` 字段）。
- 版本 `v2.3.5`；缓存戳 `epirus250 → epirus251`（`index.html` 全量 ‖ `pages.yml` 的 `--ver=` ‖ `js/pool-manifest.js` 的 `ver`）。

## v2.3.4 — 12-09（技能表指纹重刷 `4306d1be` ‖ 方案一：消除池内最像近重复 `0.0082` 与冗余/偏弱位 ‖ `H6`/`S2`/`H5` 三进三退）

- **技能表（`champion-map/skill-report.html`）指纹过期根因排查与全池刷新**：
  - 根因：昨晚 `v2.3.2`（`40cdd21d`）更新 [resolve.js](js/core/resolve.js) 使 `rulesFingerprint` 从 `91d52371` 升为 `4306d1be` 后仅重测了在线单包与 Arena 地板，未重扫 `champion-map/data/skill-report/*.json`；`v2.3.3` 入池 `T1b-AB1-CF`（新指纹）并烘焙页面时，其余 `25/26` 枚仍停在 `91d52371` 因而显示「指纹过期」。
  - 随本轮批换同步更新 [fixtures.tsv](champion-map/data/skill-report/fixtures.tsv)（`fx-pool1206c → fx-pool1209a`，对齐现役窗口 `A6W64-MINE-PPO,COMBO5K-MULTI-PPO,H5-MINEARM-SNAP,H6-ARMFS-HRD,LEW64-BEAM-C2-PPO`），全池 `26/26` 枚重跑 Stage 1 + Stage 2 至 `fp=4306d1be` 并重烘 [skill-report.html](champion-map/skill-report.html)（`missing=0`）。
- **三路异源替代入池**（均全过 D-38 六环 / D-51~D-54 / 零 `--force`）：
  - **`H6-ARMFS-HRD.bak`**（wid `1b6e17179067d05f`，hard，顶 `DG-PG2-ECO-A6`）：从在册无子代 `V2-ARMFS-CLEAN` 用弱锚重训 `6000` 局；2P **98.87%**（最差 `mix 82.5%`，20/20 全过）· `promote --dry` 全绿（`G4[long] 0.3%`、`G4[multi] 0.0%`、`G5 0%/0%`、场A `24.9%`/含反弹 `41.1%`、穿墙 `348`、天火经济 `100%`）· 5P **64.3%**（对被替 `67.9%` 误差带内）· 人席 `90210/90211` `seatKill=0`（`multi 0%`、`long ≤15%`）· Arena B **+39.35pt**（极差 `46.80pt`）；**彻底拆掉全池唯一最像近重复 `A6W64-MINE-PPO ↔ DG-PG2-ECO-A6`（`0.0082`）**。
  - **`S2-T2E-MULTI.bak`**（wid `4226dc43195aa695`，soft，顶 `COMBO2P-TRANS-PPO`）：源自 `V2-ARM-CLEAN → T2d → T2e`（`P18a` 线）`multi` 微调 `4000` 局压平 `G4[multi]` 坦克线（`61.7% → 26.7%`）；2P **95.25%**（最差 `breakdef 55.0%`）· `promote --dry` 全绿（穿墙 `326`、场A `20.9%`/含反弹 `34.9%`、`G4[long] 4.0%`、`G4[multi] 26.7%`、`G5 0%/0%`、珠闭环 `96.3%`）· 5P **44.6%**（被替 `46.9%`，`top2 66.7%>64.9%`）· 人席 `seatKill=0` · Arena B **+8.03pt** · 电磁炮/蓄能/坦克重型路线带来现役最高独立行为距。同时摘出严格真子集 `COMBO2P-TRANS-PPO`，将 `TFW64-COMBO-PPO` 在役子代压至 **2 枚**（`≤2`）。
  - **`H5-MINEARM-SNAP.bak`**（wid `8a9c85ec176328e2`，hard，原地升级顶母本 `V2-MINE-ARM-PPO`）：2P **96.62%**（最差 `mix 62.5%`，`defreflectgun 90.0%`）· `promote --dry` 全绿（`G4[long] 10%`、`G4[multi] 3%`、`G5 9%/0%`、场A `25.8%`/含反弹 `40.5%`、穿墙 `340`）· 5P **65.3%**（高于母本 `62.1%`）· 人席 `seatKill=0` · Arena B **+13.61pt**（高于母本 `+4.33pt`）· Stage-1 胜率 `0.477 > 0.442` 且新增电珠闭环票。
- **退役留痕**：`DG-PG2-ECO-A6`、`COMBO2P-TRANS-PPO`、`V2-MINE-ARM-PPO` 按 §24 摘池并将 skill-report 原文件移至仓外 `Epirus-Web-artifacts-quarantine/cleanup-2026-12-09-retire/`（纯数字保留在图列）；`H5` 训练生成的 `400` 份 `.seg*` 中间快照按 §24 移入仓外 `cleanup-2026-12-09-seg/`。另顺手补齐 [promote.tsv](champion-map/data/page/promote.tsv) 末行 `LES2-PROTO-SOFT` 缺失的 3 个空制表列。
- **池级净成效（`fx-pool1209a`，`26` 枚 `hard 13 / soft 13`）**：
  - 近重复分布显著拉开：`JSD < 0.02` 对数 `2 → 1`（`PFSP-A1-LES2 ↔ V2-FS-CLEAN` `0.0191`），`≤ 0.05` 对数 `12 → 9`。
  - `§155` 十项 **0 缺口**：`armor 15`（`+2`）、`tank 17`（`+3`）、`firestorm 8`（`+1`）、`cannon 7`、`miniT 6`、`laserEye 5`、`mine 5`、`proto 11`、`taunt 9`、`transfer 7`；电珠闭环 `8 → 10`（`+2`）、天火闭环 `6 → 7`（`+1`）。
- **难度阶梯 8-seed 重测**（[diff-ladder-claims.mjs](tools/diff-ladder-claims.mjs)，`77000..77007`）：`pool:2p` **37.64 / 42.19 / 46.77**（`4.59±2.17` ‖ `4.55±2.14`）· `pool:multi` **6.7 / 15.2 / 25.28**（`10.08±1.45` ‖ `8.51±1.14`）· `pool:long` **9.3 / 17.22 / 27.85**（`10.62±1.51` ‖ `7.92±1.23`）；六对相邻档全部 `|d| ≥ 2σ` 且 **8/8 粒全正号 `[++++++++]`**。
- 版本 `v2.3.4`；缓存戳 `epirus249 → epirus250`（[index.html](index.html)、[pages.yml](.github/workflows/pages.yml)、`js/pool-manifest.js` + `js/pool-packs/` 与演化图 `1162` 点全量同步）。
- 产物点名：`H6-ARMFS-HRD.bak`、`S2-T2E-MULTI.bak`、`H5-MINEARM-SNAP.bak`。

## v2.3.3 — 12-09（激光眼载体 `T1b-AB1-CF` 入池顶 `V2-CAN-COMBO-PPO` ‖ 拆掉池内最像的一对 0.0041 ‖ 阶梯重测）

- **入池**（[pool-members.tsv](champion-map/data/page/pool-members.tsv)、`pool-history.tsv`、`promote.tsv`、`registry.tsv`；D-38 六环链 + D-39 四条判线）：
  - `T1b-AB1-CF.bak`（wid `792584826dead333`，soft，顶 `V2-CAN-COMBO-PPO`）：**laserEye 5→6、珠闭环 7→8**、armor 13→13、tank 14→14、**倒退键 0**（cannon 8→7 属削冗余，仍达标）；行为距离最近邻 **0.1073**（池 P90 0.0792），并直接拆掉池内最像的一对 `V2-CAN-COMBO ↔ V2-E3B-F60` **0.0041**。
  - 六环读数：2P 考卷 **98.13%**（最差 `mix` 65.0%，无 ≤50% 格；被替包 97.63%/72.5%）· `promote --dry` **pass**（穿墙命中 483、场A 含反弹 21.5%）· 人席 **seatKill=0 格**（90210/90211）· Arena B **−34.52pt**／极差 43.26pt（被替包 +54.31pt；只记录不阻断）· Stage-1 union 23/30。
  - **5P（`eval-5p` 420 局）31.0% vs 被替包 32.9%（−1.9pt）**：420 局单跑 SE≈±2.3pt，落在噪声内；按用户 12-09 裁定继续入池（D-39 ② 的 5P 半条按「超出噪声才算倒退」判）。
  - 代价明写：场A 全池最弱（含反弹 21.1%，池 27.6–57.6%；造成 2.82/局、承受 2.84/局、胜率 24%）；soft 带绝对强度下降（Arena B −34.52 vs +54.31）。
- **退役** `V2-CAN-COMBO-PPO`：池表摘出、`pool-history` 记 retiredAt；skill-report raw 按 AGENTS §24 **整体挪仓外** `Epirus-Web-artifacts-quarantine/cleanup-2026-12-09-retire/`，纯数字留在图列；权重 `.bak` 仍在册。
- **人席批表补行**：`champion-map/pool-seat-90210.tsv` / `90211.tsv` 各 +2 行（`probe-human-seat` → `champion-map/seat-parse.mjs`）。
- **难度阶梯重测**（[diff-ladder-claims.mjs](tools/diff-ladder-claims.mjs)）：池名册变更 ⇒ 签名过期（`D234` ⑮ 红）⇒ 按在册口径重跑 8 seed ×（2P n=2 1000 局 ‖ 5P n=5 1500 局 multi/long），更新 sig 与六行 d·se·sep；sig 一律由 `newsig.mjs` 现算取。读数：2P **35.7 / 39.91 / 45.16**（台阶一 5.25±2.16 ‖ 台阶二 4.21±2.10）· 5P multi **6.78 / 15.01 / 24.73**（9.73±1.43 ‖ 8.23±1.12）· 5P long **9.84 / 16.15 / 27.02**（10.87±1.48 ‖ 6.32±1.23）；六对相邻档全部 `|d| ≥ 2σ` 且 **8/8 粒同号** ⇒ D-39 ④「入池后阶梯仍正序」成立。
- 版本 `v2.3.3`；缓存戳 `epirus248 → epirus249`（池清单/分片与图都变了；`js/pool-manifest.js` + `js/pool-packs/` 已重建）。
- 产物点名：`T1b-AB1-CF.bak`。
- **代表包进图**（`measure-point --bake`；非池成员，只加行为节点、**不动池名册**）：`E2-AB1-CROSSFIRE.bak`（集火奖励那条：珠闭环 94%、爆珠浪费减半）、`T1u-AB1-GS.bak`（过墙但激光眼变薄：墙 5.30、场A 18.1、激光眼 60）、`T1e-AB1-WALL.bak`（珠闭环更重：墙 5.30、珠 75.4%）。

## v2.3.2 — 12-08 晚（多发激光眼破防+光伤去偏置 ‖ 战报辅助次数与个人分数 ‖ A/B 轴及现役 26 包新指纹重测）

- **引擎多发激光眼规则与无座位偏置归因**（[resolve.js](js/core/resolve.js)、`D258`）：
  - `④c` 按目标分组：同回合 $k \ge 2$ 发激光眼（含镜面复制）打同一有防目标时，只消耗 **1 发**破除全部生效防御，其余 $k - 1$ 发在 `pri 3` 依次打出 `1` 点光伤（保持 `deliverDamage` 原落点锚点兼容 `kill-reward-lib`）。
  - 防座位偏置：`setVoid` 与次轮八卦破防记排序 `byPids`（$k = 1$ 仍写 `byPid`），余下光伤记 `source: null, sourceShares`，[checkOver](js/core/resolve.js) 全灭累计伤害判胜按人数均分；同步为过载炮第 3 次清零目标能量的 `ep` 事件补充 `byPid`。
  - 规则指纹更新：`91d52371 → 4306d1be`；已重测重认证 `js/bundled-champion.js`（2P 均分 98.25%）与 `js/bundled-champion-3p.js`（3P `examScoreAtBuild = 0.552`，G4/G5 全过）并重生成 `docs/skill-report.html`（`D16` 绿）。
- **复盘战报新增「辅助次数」与「个人分数」**（[replay.js](js/ui/replay.js)、[rules-panel.js](js/ui/rules-panel.js)、`D259`）：
  - `captureFrame` 与 `computeStats` 新增 `assist`（记录激光眼破盾均分 `1/k`、过载炮第 3 次实际耗能 `delta<0`、全息屏障非自套、`miniT` 有效打断非ジ、`taunt`、`curse`、`transfer` 转移、`rod` A 情形均分 `1/k`）与 `score = round2(dealt + assist + 0.5 * (blocked + reflected))`，MVP 改按最高个人分数评出。
- **考核脚本与训练/观察同步**（`tools/audit-lib.mjs`、`tools/gate-drafts.mjs`、`tools/promote-champion.mjs`、`tools/pool-skill-report.mjs`、`js/train/evo.js`、`js/train/policy2.js`、`training/proto2/obs3.mjs`、`training/proto2/ppo-worker.mjs`）：
  - 穿透/破防命中口径纳入 `cannon` 与 `laserEye`（分立 `pierceLandByKey`，保持 `landByKey` 纯伤害口径），全仓消费 `voided`/`damage` 处同步适配 `byPids`/`sourceShares`。
- **A/B 轴与全池 26 枚新指纹复核**（`arena-noise-floor.mjs` 487s、`D237` 33/33 绿）：
  - **A 轴**（`EXAM_POOL` 28 席脚本）：10 局×5 席实测 **0/28** 出激光眼，A 轴无多发撞车，读数不变。
  - **B 轴**（24 枚联赛锚）：仅 **2/24** 出激光眼（`OBS6-LH6P` 19 次/10 局、`DIV-LH6-HEAVY-S2` 8 次/10 局）；现役 26 枚主力激光眼共 4 枚（`LEW64-BEAM-C2-PPO`/`LEW64-SOFT-KIT`/`PFSP-A1-LES2`/`V2-FS-CLEAN`），其余 19 枚为 0。
  - **26 枚前后对比**（`champion-map/data/arena-noise-floor-1118.tsv` 全部刷新到 `fp=4306d1be`）：**25/26 枚 `Δ = +0.00pt`**，仅 `V2-COMBO2P-ARM-PPO` `2.21 → 0.70pt`（`−1.51pt`，位于该包 67.18pt 极差内）。
- **激光眼新包暂存诊断（未入池）**：基于 `AB1-C5K-LE-INJ.bak` 在 `scratch/arms/` 跑测两类单阶段思路，最接近全绿的为 `T1u-AB1-GS.bak`（`2P 96.94%`、`wallDmg 5.30`、`G5 1%/19%`、`G4[long] 30.3%`、`G(long) 10.39`，仅 `场A 18.1% < 20%`、`G4[multi]` 激光剑 `64.3%`、`花珠 47.1%` 差 2–4pt）与 `T1e-AB1-WALL.bak`（`wallDmg 5.35`、`场A 32.3%`、`花珠 75.4%`，关档 `G5 51%/55%`）。
- 版本 `v2.3.2`（四方对齐 `CHANGELOG / README / index.html / pages.yml`）；缓存戳当时保持 `epirus247` 不变，**12-09 补升为 `epirus248`**（本版改了上线文件却没动戳 ⇒ 回访玩家继续吃旧缓存的 resolve/replay/冠军包）。

## v2.3.1 — 12-08 下午（撤掉产品层 2P 激光眼屏蔽 ‖ 新旋钮 `--crossFireW` 付"集火实现的价值" ‖ 退掉两个已证无效的脚手架旋钮）

- **撤掉产品/引擎层的 2P 激光眼候选屏蔽**（白班未推的 `28ce5f66` 里那一行）：用户口径是 **2P 不学激光眼属训练侧**，不是引擎屏蔽。
  `js/train/policy.js` 已还原到 v2.3.0 **逐字节相同** ⇒ `rulesFingerprint()` 仍是 `91d52371`，Arena 在册账**不变陈旧**（不动指纹是这轮刻意选的路径）。
  保留训练侧两处：`supfit-gd` 教师 2P 弃权 ‖ `ppo-worker` 采集 2P 屏蔽（这才是"2P 别把资源花在激光眼上"）。
  撤的实测依据：关掉屏蔽，池内 4 枚激光眼载体在 2P 也只有 **0.005–0.06 次/局**（真 chooser + 产品 ε=0.2 探索，3 包 × 200 局）⇒ 该拦的行为本来就不发生；
  而屏蔽会改 2P 读数（近阈值包考卷 91.56→80.25、挂格 1→4；池内载体 ≤0.75pt）⇒ 纯代价。撤销后 AB1-R 考卷回到 **91.56 / 45.00**（与屏蔽前逐字相同）。
- **新旋钮 `--crossFireW=<w>`**（`ppo-train` → `ppo-worker`）：奖励"我这一手激光眼**确实 void 掉防御**之后，同回合其他玩家打进该目标的伤害之和"（封顶 3）。缺省 0 = 关。
  **§17 自证**：同 seed 9601、600 局，改动前后产物 wid 逐位相同（`e76e6133b6b3dc4a`）⇒ 默认路径未变。
  为什么需要它：把训练桌换成真桌阵容（集火密度 4%→32%）**对学出来的东西没有影响**（E1 与对照 E1c 读数重合），
  因为现行 21 处 `shape` 累加里，激光眼只拿到"我 void 了"与"我自己打出伤害"两项，**集火实现的价值一分不给** ⇒ 环境改的是频率、不是梯度。
- **退掉 `--forceBoom` / `--laserSeedBoom`**（AGENTS §2 加一删二）：白班自测已证它们只在训练日志里生效（shapeHits 3 万余、推理 0 次），且 `seedBoom` 免费送爆珠恰好把"自己造珠"这个**有成本的前置动作**从课程里删掉。
- **三臂实测**（同起点 `AB1-C5K-LE-R`、同 seed 9501、同 6000 局、同桌形）：

  | 臂 | 环境 / 奖励 | Stage-1 win | 珠闭环 | 爆珠 过期 |
  |---|---|---:|---:|---:|
  | 起点 `AB1-R` | — | 0.3367 | 90% | 334 |
  | `E1` | 真桌阵容（10 枚池包） | 0.3158 | 89% | 464 |
  | `E1c` | 默认训练桌 | 0.3258 | 89% | 486 |
  | **`E2`** | 真桌阵容 + `--crossFireW=0.3` | **0.3358** | **94%** | **237（−49%）** |

  ⇒ **环境单独换无效**（E1≈E1c）；**环境 + 集火奖励才动**：胜率回到起点水平、闭环 +5pt、爆珠浪费减半。E2 未入池（诊断臂，2P 未过门）。
- **量具更正（两班同错）**：先前都用 `pickMix` 脚本对手量"破防且被集火"，读数 6%；**真桌是 31–32%**（5P/8P，60 局）。
  脚本桌 3–19%（全防守桌 2%：有防可破但没人补刀）⇒ "有防御可破"与"有人补刀"是两条独立的轴。
- 版本 `v2.3.1`（**未动缓存戳**：本轮没有已发布文件变化，`policy.js` 与 v2.3.0 逐字节相同）。

## v2.3.0 — 12-08（家族编号收拢 0–26 与标签精简 ‖ 快照对齐 ‖ 仓根残留隔离清理）

- **演化图家族号连续化（`0–29` → `0–26`）与标签精简**：
  - 将 `champion-map/data/registry.tsv` 与 `champion-map/data/page/lineage.tsv` 中 27 个在册家族（1155 行）顺延消除 `12 / 15 / 22` 三个空档：`0–11` 保留不动（维持 viewer 合成行 `0` 与 `v7-scan-plan` `1–6` 基线）、`13–14 → 12–13`、`16–21 → 14–19`、`23–29 → 20–26`（`obs6` 家族区间对应迁移为 `19–26`）。
  - 精简全部 27 个家族名（原最长 `133` 字压至 `12–37` 字），去掉与图面第二行重复的 `N 枚` 计数、冗长括号注释及过期 `fam29` / `30 枚` 字样；`champion-map/viewer.mjs` 的合成 `FAMLAB[0]` 一并精简。
  - 同步更新边界：`champion-map/pipeline/add-point.mjs` `obs6` 门槛 `21 → 19`；`tools/gates/ship-pool.mjs` `⑫c` 完整性门槛 `20 → 18`（对应原 `20–29`）。`rebuild-map.mjs` 重烘完成，`LINEAGE_CHECK_OK 2.0 rows=324`，页内自检 `105 PASS ‖ 0 FAIL`。
- **文档/量具快照对齐与工作区清理**：
  - `README.md` 与 `tools/diff-ladder-claims.mjs` 的 `source` 说明同步更新为 `v2.2.28` 后实况（`mine 6/26`、`miniT 6/26`、`transfer 9/26`、`taunt 12/26`、`dualGun 2/26` 及 8-seed `ladder8-agg.json` 读数）。
  - 将仓根未跟踪 0 字节文件 `0（浏览器实际口径），` 按 `AGENTS §24` 移入仓外隔离目录（实测 `D208`/`D150`/`probe-layer-caliber`/`probe-breadth-flip` 未触发创建，外部 `qoder-bash` 会话存在重建行为）。
- 版本 `v2.3.0` ‖ 缓存戳 `epirus247`（README / index.html 22 处 / CHANGELOG / `.github/workflows/pages.yml` 四方一致）。

## v2.2.28 — 12-08（入池 `V2-EC3A-MINE-PPO`：一枚买掉两条零余量线 ‖ 缓存戳四方对齐进门 ‖ 演化图探针加密）

- **入池 `V2-EC3A-MINE-PPO`（顶母本 `V2-ECO3-ARM-PPO`，soft 带，N 仍 26 ‖ 13/13）**：`mine 5→6` **且** `miniT 5→6`——同一枚把 §155 里最后两条零余量线各抬一格（另 `transfer 8→9` ‖ `taunt 11→12`，`倒退键数 = 0`）‖ 闭环账 **珠 7→7 ‖ 天火 6→6**（母本与孩子都不持票，这本账手工算过：`珠 uses18→29% 不过线`）。
  配方是本夜新通的：**`--teacher2=pack:<地雷载体> --teacher2keys=mine --rareOnly=mine --rareFrac=0.85` + 5 人桌形** ⇒ 地雷标签 **1500 个**；此前两种写法各采到 **0 个**（`--teacher2=mine` 这个名字根本不存在，12-06 那条臂被响亮闸拒；`ration6b` 在默认 3 人桌形里走不到 `aliveN≥4` 的地雷支路）。
  ⚠ 如实写：`mine:8 ‖ miniT:1` 是**薄票**（本班判线 ≥30 格才算练到家，同 D-48 对 `miniT:2` 的处理）⇒ 账面是"接住一票 + 脱离零余量"，不是"练到家"。
  ⚠ 孩子对母本 **JSD 0.0110**（近重复档）⇒ 只允许以"原地升级顶母本"的形式入，净重复数不增。2P `98.25%（最差 82.5）` ‖ win `0.4775` ‖ 并集 26/30 ‖ `hid2=64` ‖ fam 29。
- **激光眼那条线今晚不收**：AB1/AB3/AB5/AB7 四条臂都能把 `laserEye` 练出来（111 ‖ 38 ‖ 114 格）且**都额外带回一张珠票**（charge 88–91%），但全部过不了 2P：
  对照先立住——三枚母本按现行考卷**逐位复现各自入池读数**（96.63/67.5 ‖ 97.88/77.5 ‖ 98.00/80.0）⇒ 不是门槛变了，是注入把孩子打坏了。
  定向补剂（`--arenaPool=names:<挂掉的那几格>`）确实动刻度（AB1 的 `mix 45.0→50.0`），但 `beadburst 0.0` 对着该原型打一剂纹丝不动 ⇒ 那是结构性被克，不是剂量不够。
- **`tools/gates/meta-repo.mjs` D8 从三方改四方**：新增 `pages.yml` 的 `--ver=` 必须等于 `index.html` 的 `?v=`。
  事故：v2.2.25/26 把戳推到 `epirus245` 却没动 workflow 里硬编码的 `epirus243` ⇒ `build-pool-bundle --split` 在 CI 响亮拒，**Pages 连红四枚、线上停在 v2.2.24**，而本地 `meta-repo`/`ui-contract`/`ship-pool` 全绿——因为没有任何尺把 `.github/` 读进输入面。
  判据写成"两边相等"而不是某个具体值 ⇒ 以后换戳不用改门。牙：把 workflow 改成 `epirus200` ⇒ D8 红（在其余三方对齐之后单独验，避免被前面的子句抢红）。
- **冠军演化图探针加密 `PROBE_MAX` 48→96**：CI 的 1D 视图自检「空地上的单根线」连续四枚红，报的是**分母**（`d≤8 采样点 11 < 12`）而不是墨色（中位墨 71 ≥ 30 达标）。
  现算这张尺的输入面：同一份页面在 1600×900 → 48 点 ‖ 1280×720 → 44 ‖ 1024×768 → 73（96 密度）‖ **800×600 → 0** ⇒ 分母是**画布尺寸**的函数，CI runner 的有效画布比 `--window-size` 声称的小，绝对地板 12 就这样被撞穿（本地永远复现不出）。
  按 11-06 同一处方处理：**加密量具，判据两个数一个没改**（`>=12` 与 `>=30` 原样）。改后本地四视图 105 PASS / 0 FAIL，全表 44.4s。
  ⚑ 遗留（交白班，属 §10 在册锚）：真正干净的做法是把页内自检的**几何钉死**（自检路径下固定画布 CSS 尺寸，或 CDP `setDeviceMetricsOverride`），否则这条判据的分母仍随环境漂。
- 版本 `v2.2.28` ‖ 缓存戳 `epirus246`（README / index.html 22 处 / CHANGELOG / `.github/workflows/pages.yml` **四方一致**）。
- 判定：`--part=meta-repo` 13/13 ‖ `--part=ui-contract` 8/8 ‖ `--part=ship-pool` 1/1（含 ⑮/⑮b）‖ `map-selfcheck` 四视图 0 FAIL ‖ `check-canonical-seat` ‖ `pool-add --audit`（都不是整轮）。

## v2.2.27 — 12-08（修 `ppo-train` 预检腿D 的兜底键表假红 ‖ 更正 §155.2 里我写错的"仪器盲区"归因 ‖ AA 组判负入账）

- **`training/proto2/selftest3.mjs` 腿D「尾同源」不再用 `cands.map(c=>c.key)` 兜底**：这条腿原先在**没开 `wantTape`** 的前向结果上，用候选表自己的键序列去重算 `tailOf`，
  而部署栈的 tape 把蓄能拆成 `charge#elec` / `charge#boom` 两个键 ⇒ 兜底把两键并成一键，两级 softmax 的键分组变了，实测 32 个候选里 **7 格对不上**，
  `ppo-train` 于是报「⛔ 上游梯度预检未过」直接拒开。现象是**换一枚起点就莫名起不来**（AB1 的注入产物红、它的母本绿），排查一次 ≈20 分钟。
  改法与腿 A/B/C 对齐：`wantTape: 1` + `fr.tape.keys` 对账；**兜底删掉**（AGENTS §3 禁静默兜底），拿不到 tape 记红并说明原因。
  牙与不回退都验过：把重算温度变异成 0.3 ⇒ `腿D ✘ 22` 且整条预检红；改回 ⇒ 原先绿的三枚（`V2-COMBO5K-P2` ‖ `AB2-E60-MINE-INJ` ‖ `P18AW64-MINI-PPO`）逐位仍绿，`AB1-C5K-LE-INJ` 由红转绿。
- **更正 `docs/METHODOLOGY.md` §155.2 我自己写错的归因**：原文写「`coverage-whatif.mjs` 看不见闭环」——**错**。该量具自 12-06 00:12（`a56f296e`）就在输出**末两行**印
  `闭环枚数：珠≥50% … ‖ 天火≥75% …`，白班三笔漏票是因为**只读了「倒退键数 = 0」那一行**，不是仪器没有这一维。可执行形状改成一句话：**跑这把量具必须把末两行一起抄进账**。
  「闭环不住在任何门上」那半句仍然成立（12-08 现查 `grep -l closure tools/gates/*.mjs` 零命中），两处措辞都已按此收窄。
- **AA 组（`wastePen` 处方）判负入档**：抬 `wastePen` 在两粒起点上都没把珠闭环推过线（25%→26%、21%→12%）且把 `mine` 厚度腰斩；四臂与现役 `V2-MINE-ARM-PPO` 的 JSD 0.0116–0.0300 ⇒ 入池等于新增近重复，**四枚都不入池**。
  同批查明 **`--teacher2=mine` 从来不存在**（12-06 的 `arms57.sh` P48c 被教师名单响亮闸拒了，日志尾行在案），且 mine 标签要求 `aliveN≥4` ⇒ supfit 默认 3 人桌形下一颗地雷标签都采不到。
  全部证据、成因与复现命令：`docs/research/FINDING-2026-12-08-mine-teaching-and-legD-false-red.md`。
- 顺带登记既存事实：在册池成员 `V2-FS-CLEAN` 的**腿C 数值梯度本来就红**（最坏相对误差 2.08e-1，与本次改动无关）⇒ 它不能当梯度续训起点；26 枚全表扫描见 `scratch/logs/pool-selftest3-scan.log`。
- 版本 `v2.2.27`（**未动缓存戳**：`training/` 与 `docs/` 不进浏览器包，页面产物逐字节不变）。

- **`tools/pool-behavior-distance.mjs` 加 `--candidate=`**（同笔追加，因为 12-08 那两次"候选对现役最近邻"是我临时 `node -e` 算的、脚本没留下 ⇒ 不可复跑）：
  现在它除了距离还印**现役池自己的最近邻分布**（P10 0.0082 ‖ 中位 0.0354 ‖ P90 0.0792 ‖ 池内最像的一对 0.0041），
  "近重复"这个词从此有分母，不再靠我此刻定的一个数。判据只出距离与对照，**不判退人**（退人仍按 D-39/D-49 三本账 + 手工闭环账）。
- **`tools/play-feel.mjs` 在混桌档读数修**：它原先只从 `aiInfo().poolDraw.seats` 数席位，而 `st:mixtable` 的 `aiInfo()` 只给 `mixSeats` ⇒ 打出「脚本席 0（不同套路 0 种）」，
  与同一行里它自己抄出来的标签（"玩家2=脚本·激进快攻…"）直接矛盾。改读同一份 `mixSeats`（与 `ui.js:seatOppLabel` 同一个切法）后：
  8 人混桌实机 = **脚本席 7 ‖ 不同套路 5 种 ‖ 开局行「本桌对手：激进快攻 ×2 ‖ 人类路数 ×2 ‖ 节奏型 ‖ 憋大招 ‖ 全能型」**（同一次运行 `scratch/play-feel3/mix8.*`，真实 Chrome，JS 异常：无）。

## v2.2.26 — 12-08（阶梯加「替身锚」：换尺必须说话 ‖ 修掉 v2.2.25 自己引入的规则说明空行 ‖ Arena 整表重跑并堵掉静默截断 ‖ 行为距离量具复用 `jsDiv`）

- **替身锚（`tools/diff-ladder-claims.mjs:humanAnchor` ‖ `tools/gates/ship-pool.mjs` ⑮b）**：12-07 白天强化过一次 `makeRuleHuman`（修 `rodGuard`/`mineArmed` 字段名、HP 与吸取随模式缩放、1v1 与攒环节奏），三档绝对电平随之掉 **6.2 / 17.3 / 23.3pt**，而这件事当时只有 `source` 里一句话记着 ⇒ 没有任何东西能自动发现"这把尺的替身换了"。这与 12-06 那次"Arena 账不带规则指纹"是同一类病。
  现在钉「1 席替身 vs 4 席整桌 `st:mix`」（`n=5 · multi · 200 局 · seed 77000`）的夺冠率 **28.5%**——**不吃池成员** ⇒ 正常换池不会让它红；它是 规则四件套 + policy 特征 + 替身 + `st:mix` 的联合指纹。
  单次 2.0 秒、连跑 3 次逐位相同 ⇒ 容差取打印精度内的 0.05pt。**牙验过**（`docs/research/evidence-2026-12-08-families/teeth-human-anchor.cjs`）：把锚改成 27.0 ⇒ `D234 ⑮b` 当场红并打印处置话术；改回 ⇒ `--part=ship-pool` 1/1。按用户上限句「可以加，但尽量少加」，这条**并进既有的 ⑮ 腿**，门数不变。
- **Arena 全库 page 剂量重跑完成 + 一处差点毁账的坑**：`--all --dose=page --jobs=12` 跑 936 枚活跃包、fail=0、**737.8s ≈ 12.3 分钟**（比我原先估的 21 分钟快）。但 `--all` 不带 `--resume` 是"先清空整表再灌"，而它只灌**权重在盘上**的包 ⇒ 表从 1136 行掉到 936 行，**200 行历史读数被静默截掉**（其中 198 枚 `status=active` 的权重早在 11-19 TRIM 事故里丢失 ⇒ 永远无法重测，那些行是唯一留存的账）。
  已把 200 行按旧行序并回（`docs/research/evidence-2026-12-08-families/merge-arena-page.cjs`，`git show HEAD:` 取底 ⇒ 无物理删除；**一次性修复脚本，表里已有那 200 行，重跑会重复**），并给 `arena-eval` 加了 `PRESERVED` 闸：跑前数出"本次不会重算到的行数"并说出来、跑完原样并回（逻辑级验过）。现在这张表 **936 行带 `fp=91d52371` ‖ 200 行 `fp` 留空 = 指纹未知**，腿⑤ 据此判陈旧。
- **`tools/pool-behavior-distance.mjs` 改为复用 `tools/switch-lib.mjs:jsDiv`**：第一版自己写了一遍 JSD ⇒ 撞 AGENTS §4「同一规则只许一份实现」。重构后 26 枚 325 对读数与重构前**逐位相同**（最像四对 0.0041 / 0.0082 / 0.0200 / 0.0223）。
- **`js/ui/rules-panel.js:renderStyles`**：v2.2.25 把 `STYLES` 从 6 条加到 8 条，而那张说明表的描述字典只有原来六只 ⇒ 规则说明页多出**两行空白**（`esc(hand[x.id] || '')` 静默给空串）。现在表头改「形状 / 打法」，`st:mixtable` 排第一并说明"下拉里选得到的就是这一桌"，`st:rulehuman` 明写「是人类形状的代理，不是真人」，缺描述时印提示句而不是留白。
- 版本 `v2.2.26` ‖ 缓存戳 `epirus245`（README / index.html / CHANGELOG 三方一致）。
- 判定：`--part=ship-pool` 1/1（含新 ⑮b）‖ `--part=meta-repo` 13/13 ‖ 变异实验见上（都不是整轮）。

## v2.2.25 — 12-08（玩法「脚本混桌」上线：六条风格选项收成一条 ‖ 人类替身进产品 ‖ 开局逐席标明对手）

**页面形状（用户 12-07 夜令：「6 个风格脚本，数量偏多，而且多人局全场只有一种脚本打起来会很怪」）**
- 难度下拉从 7 项收成 4 项：`简单 · 陪练 ‖ 普通（默认）‖ 困难 · 冠军 ‖ 玩法 · 脚本混桌`。原来那六条「风格 · X」是**整桌同一只套路**，所以"全场只有一种脚本"是真的；而三条冠军档里脚本席又极少（普通 `p=0.1`、最多 1 席 ⇒ 实测大多数桌子一个脚本都见不到）。
- 「脚本混桌」= 每席领**不同**套路：`js/train/bots.js` 的 `MIX_POOL`（5 只）按 `(slotSalt + 席位 − 1) % 5` 分配。推导只有一份（`mixTableStyleFor`），**决策与标签共用它**，所以"3 号席是杂货铺"不会与实际打的东西分叉。
- 开局在状态行逐席标明：`本桌对手：全能型 ‖ 激进快攻 ‖ 人类路数 ‖ 节奏型`；池档同样报，同桌重复的包合并成 `×2`（这件事原来只有往下滚日志才看得到）。
  顺带修掉一处真缺陷：`js/ui/ui.js` 里提示文案在 194 与 800 两处各拼一遍，而**池档的分片加载完成**那条路会把开局刚写的名单覆盖掉 ⇒ 选池档的玩家永远看不到名单，只有选玩法档才看得到（实机截图抓到）。收成 `promptHint()` 一处。
- 新增风格 `st:rulehuman`「人类路数」= 量具那台规则理解型人类替身进产品（用户令「我们现在的人席模拟脚本也可以放进去」）。**唯一真源搬到 `js/train/bots.js`**，`tools/human-pool.mjs` 改成一层的转发（沙箱里没有 `EpirusBots` 就响亮 `exit 2`，不许退回本地副本 —— AGENTS §3 禁静默兜底、§4 同一规则只许一份实现）。
  **搬运证明（AGENTS §17）**：同 seed 同装配、改前后各跑 `probe-diff-ladder --pool=1`（n=5 multi 与 n=2，各 600 局/档）⇒ 在册三档读数**逐位相同**（`scratch/logs/ladder-before-{multi,2p}.txt` vs `ladder-after-mixchange-*.txt`）。

**混桌到底有多硬（`probe-diff-ladder --stylearm=` · n=5 · 600 局/档 · seed 77000 · 池装配 · 人类替身夺冠率，越低=这一桌越强）**

| 形状 | multi | long |
|---|---:|---:|
| 困难 · 冠军（在册档） | 8.0 | 9.5 |
| 整桌读招反制 | 12.2 | — |
| 普通（默认，在册档） | 15.5 | 15.2 |
| 混桌 · 池含读招反制（6 只） | 17.0 | — |
| **混桌 · 上线配置（池 5 只）** | **18.3** | **21.7** |
| 简单 · 陪练（在册档） | 24.2 | 24.5 |
| 整桌杂货铺 | 25.7 | — |
| 整桌憋大招 | 59.2 | — |

⇒ **混桌坐在普通与简单之间，并不比简单软**：它与普通的配对差 `+2.83 ±4.14pt = 1.3σ`（分不开），比简单还硬 5.9pt。所以用户那句「也可以作为比简单档更容易学习一个档位」在**强度**上不成立——它买到的是**可读性**（每席套路不同、且开局就告诉你谁在打什么）。据此**没有把它写进 `DIFF_TIERS`**，只当一条玩法档 ⇒ 在册阶梯账与 `LADDER_CLAIM.sig` 一格未动（上面那两次逐位对账就是这件事的证据）。
⇒ `st:combocounter`（读招反制）暂不进混池：它整桌时 12.2%（比困难还硬），一席就够把"看得懂的桌"变成"猜不透的桌"。要加回来是 `MIX_POOL` 里一行，代价已量：multi 18.3 → 17.0。

**新增量具两条**
- `tools/probe-diff-ladder.mjs --stylearm=<st:id>[,…]`：把"整桌都是这一只风格"临时当一档来量（研究视图，表头印 `# ⚑` 自证，**不落盘、不进在册账**，`sigOf` 也看不见它）。为什么要它：`--mixadd` 的席数被 `(N-1)-1` 封顶（永远留一席包），纯脚本桌在原旗标下拼不出来。
- `tools/play-feel.mjs`：真 Chrome 打开页面按档位实打，落「开局标注 / 逐席席位 / 状态行 / 终局名次 / 截图」。⚠ 不用应用内浏览器——隐藏标签页会节流 timer（实测点 45 次只走 2 拍），判"玩家看到什么"必须真 Chrome。

**实机试打**：2 / 5 / 8 人 × multi / long × {简单 ‖ 普通 ‖ 困难 ‖ 混桌} 全跑通，**JS 错误 0**；开局截图在 `scratch/play-feel/*-start.png`。
**如实标注**：六只风格在页面上不再能被单选（仍在 `EpirusBots.STYLES` 与训练/考卷侧在册）；混桌在 2 人桌只有 1 席 AI ⇒ 退化成单套路（状态行如实写 `本桌对手：全能型`，不假装是混桌）。

## v2.2.24 — 12-07（替换 3 枚高浪费池包 + `fam=29` 补 8 枚失败/退化对照点 + 强化模拟人替身与 `8-seed` 全量阶梯重测）

**高浪费池包清理（Rule 20 完整入池/退池，池 26 枚 `hard 13 / soft 13`，§155 十项 0 倒退且 `cannon=8 / taunt=11`）**：
1. **`V2-ARMFS-CLEAN`（`soft` ‖ `wid=f93265202cb56586` ‖ 母本 `V2-ARMFS-P2.bak`）顶退 `V2-ARMFS-P2.bak`**：消除 `V2-ARMFS-P2` 在 `Stage-1` 的 `1095` 废珠与 `3412` 贴符未爆；2P `94.75%`（最差 `60.0%`）、`promote --dry` 全过（`G4 ≤ 5.3%` / `G5=0%`）、珠闭环 `71.4%`、天火闭环 `100%`、90210/90211 全格 `≤15.5%`、Arena B `+11.98pt`、`Stage-1` 并集 `21/30`。
2. **`V2-CMINE-CLEAN4`（`soft` ‖ `wid=903a572d2a4ce01c` ‖ 母本 `V2-CMINE-ARM6-PPO.bak`）顶退 `V2-CMINE-ARM6-PPO.bak`**：消除旧包 80 局自对局 `got=23/sp=3/exp=19`（`13.0%`）与 `12/1` 孤儿符浪费；`Stage-1` 并集 `22/30`（`armor 18 / tank 10 / mine 9 / cannon 103 / charge=0 / curse=0`）、`promote --dry` 全过（`G(multi)=6.61 / G(long)=8.75`，花珠 `66.7%`，`G4 ≤ 44.7%` / `G5 ≤ 18%`）、带内 `seatKill=0`、图谱 `S=1.89 / H=24`。
3. **`V2-MINI-CAN-ARM8`（`hard` ‖ `wid=3bda93934a9433c6` ‖ 母本链 `P18AW64-MINI-PPO.bak → V2-MINI-CAN-PPO → ARM2..ARM8`）顶退 `PGW64-FIRE-C3-PPO.bak`**：消除旧包 80 局 `103/0` 孤儿符浪费与 `-1.8pt` Arena B 拖累；2P `98.00%`（20/20 均 `≥70.0%`）、80 局双模式 `curse=0` / `long charge=0` / `multi charge 1/1 (100%)`、`Stage-1` 并集 `22/30`、`promote --dry` 全过（`G(multi)=7.83 / G(long)=5.70`，`G_role=4.96` 覆盖 `7/8` 角色、`G4 ≤ 19.7%` / `G5 ≤ 21%`）、90210/90211 `seatKill=0`、Arena B **`+44.73pt`**、图谱 `S=2.17 / H=34.1`；§155 十项 `armor=13 / tank=14 / proto=12 / taunt=11 / transfer=8 / cannon=8 / firestorm=7 / mine=5 / miniT=5 / laserEye=5` 全达标。
- **修复图谱幸存者偏差（`champion-map` `fam=29` 补 8 枚代表性非入池对照）**：纳入机制失效 6 枚与非灾难性轻量退化 2 枚（`Y1-beadSpend060`、`X-PGW64-D2-9502`、`P-DG-PG2-SOFT-A3-R9301`、`A4-V2-PGCN-P2-T30`、`V2-ECO3-MIR-PPO`、`V2-ECO3-MIR-POL`、`V2-CAN-MIR-PPO`、`P0-COMBO-ARM-D4-9804`），地图节点共 1155 枚、`map-selfcheck` 0 FAIL。
- **模拟人替身修复与 `8-seed` 阶梯实测（`tools/human-pool.mjs:makeRuleHuman`）**：修复 `rodGuard` / `mineArmed` 字段名错写、`3/5` 血与吸取上限随模式缩放、无 `ep≥3` 时拒 `ji` 卡死节奏及 `1v1` 单挑分支；`D209` 全绿；重测 `26` 包池 × `8-seed`（`77000..77007`）：`pool:2p` `35.7 / 41.0 / 46.5`（`2.5σ / 2.5σ`）、`pool:multi` `6.8 / 14.6 / 25.3`（`7.1σ / 7.4σ`，困难夺冠率自 `3.8%` 抬升至 `6.8%`）、`pool:long` `9.8 / 16.6 / 27.5`（`5.5σ / 7.3σ`，自 `6.6%` 抬升至 `9.8%`），六对全部 `0/8` 负号。版本号 `v2.2.24`（`epirus243`）。

## v2.2.23 — 12-07（P0 armor 补到 13/13：入池 `V2-COMBO2P-ARM-PPO`，顶 `PROTW64-ECO3-PPO` ‖ 训练池对手默认迁 h64 ‖ 8P 终局进 CI）

**P0 armor 13/13（`V2-COMBO2P-ARM-PPO`，hard，顶 `PROTW64-ECO3-PPO`）**：
- 起点 `COMBO2P-TRANS-PPO` 注 armor 60 步 → 两剂回血（seed 9801/9802）→ 第三剂 `wastePen=0.30`（seed 9803）→ 定向 `beadburst/guardgun` 3000 局（seed 9805）修 G4；2P 98.13%（最差 62.5）、Stage-1 并集 23、`armor 7 / proto 15 / transfer 15 / taunt 94`；§155 十项零倒退（armor 12→13、transfer 8→9、taunt 9→10），`promote --dry` 全过（G4 long 34.7 / multi 38、G5 带档 8 / 1、座位 12.1pt）。
- 不碰夹具窗口（PROTW 不在 top5），无需全池重扫。
- 产物 `docs/artifacts/V2-COMBO2P-ARM-PPO.bak`（wid `7c785afbf242aa06`）。
**训练池对手**：`ppo-worker.mjs` 默认 `DEFAULT_POOL_OPPS` 迁 h64 七枚；新增 `POOL_OPP_PRESETS` / `--poolOppPreset=legacy|current`；缺包响亮失败。
**8P 终局**：`gates.yml` browser 档新增 `battle-test --players=8`；本地 5P→8P 顺序 BATTLE OK。
**README**：对手蓄能珠只显示“持珠”、类型按规则隐藏。

## v2.2.22 — 12-07（白班：补回 2 枚条件 `mirror` 包 `V2-DG-MIR4-PPO` + `V2-ECO3-MIR-BAL3` ‖ 退尽最后 2 枚 `h24` 旧件使全池 26/26 `h64`）

**训练管线条件 `mirror` 接线（`training/proto2/ppo-worker.mjs` / `ppo-train.mjs`，默认路径同 seed 逐位不变 `wid e535428256faa38f`）**：
- 新增 opt-in `--unlock=mirror`（`alive>=3`、目标不重复且目标刚蓄能 / `ep>=2` / 处于高价值可复制技能窗口时探索解锁）、`e.type==='mirror'`（`MIRROR_GOOD` 高价值复制）/ `'mirrorCopySelf'`（`RING/ARMOR/PROTO/MINE/ROD`）正面 payoff 归因 `payoffHits.mirror`，以及 `--wastePen > 0` 对 `mirrorNoEffect` / 复制 `ji/guard` 空废手的扣罚。
- 实测方法论补充：对已有稀疏技能先验的母本直接跑高 `unlockProb=0.25` + 高 `payoffW=1.20` PPO（`V2-DG-MIR4-PPO`）可在不伤 2P 的前提下激活 `mirror`（`dualGun`+`mirror` 同盘）；经 `supfit` 注入 `mirror` 后若在 `long` 人席卡死 `farmer`/`reflectspam`，用高 `selfPlayFrac` + `--arenaPool=names:farmer,...` + `5:long` 配比续训即可无损清除长桌死穴且守住 2P（`V2-ECO3-MIR-PPO → BAL → BAL2 → BAL3`）。

**两笔一进一退（Rule 20 完整入池 + 退役迁仓外，26 枚全 `h64`，`hard 13 / soft 13`）**：
1. **`V2-DG-MIR4-PPO`（`hard` ‖ `wid=f848c541a94c1c1e` ‖ 母本 `DGW64-PPO`）顶退 `PG-CN`（`hard` `h24`）**：2P `98.87% 20/20`（最差 `guardgun 87.5%`）、5P `1st=63.9%`、90210/90211 全格 `≤1.0%`、Arena B `64.0441pt`、图谱 `H=64.3 / S=1.75`、Stage-1 `19/30`（`dualGun 18` 格 / `159` 次、`mirror 2` 格 / `20` 次、`ring 9` 格 / `78` 次）。
2. **`V2-ECO3-MIR-BAL3`（`soft` ‖ `wid=45ade53460f9dd00` ‖ 母本 `V2-ECO3-ARM-PPO`）顶退 `TK-FIELD-H2`（`soft` `h24`）**：2P `98.00% 20/20`（最差 `80.0%`）、5P `1st=41.3%`、90210/90211 `multi` 全 `0.0%` / `long` 最高 `13.5%`、Arena B `25.2335pt`、图谱 `H=44.5 / S=1.63`、Stage-1 `20/30`（`mirror 4` 格 / `33` 次、`tank 79` 格 / `1842` 次、`armor 3` 格 / `26` 次、`ring 7` 格）、天火闭环 `100%`。
- **十项 `§155` 与覆盖账**：`firestorm 7 / taunt 9 / armor 12 / proto 12 / tank 14 / mine 5 / cannon 7 / laserEye 5 / transfer 8 / miniT 5`（十项全 `≥5`），基石 `railgun 17 / bigT 21 / ring 21`，特化恢复 **`mirror 2/26`（`1 hard + 1 soft`）**、`dualGun 1/26`（`hard`）；`fixtures.tsv`（`fx-pool1206c`）未受影响。
- **第七批阶梯（24 粒，0 失败）**：`pool:2p` `41.9 / 58.3 / 69.8`（`+16.40±2.19pt 7.5σ` / `+11.49±2.10pt 5.5σ`）、`pool:multi` `3.8 / 11.9 / 19.9`（`+8.17±0.98pt 8.4σ` / `+7.91±1.32pt 6.0σ`）、`pool:long` `6.6 / 13.3 / 25.8`（`+6.69±1.09pt 6.1σ` / `+12.55±1.43pt 8.8σ`）；六对全正序 `0/8` 负号。

## v2.2.21 — 12-07（第六枚 `V2-ECO3-ARM-PPO`：`armor 12`、`tank 14`、`cannon 9` ‖ 机制结论：贴着五五开的挂格吃**废珠罚**，不吃剂量也不吃桌形）

**入池 `V2-ECO3-ARM-PPO`（soft ‖ h64 ‖ fam 29）顶掉 `RGMNW64-MINE3-PPO`**：母本 `PGW64-ECO3` 注 armor 60 步 → 回血后只挂一格 `beadburst 50.0%` → **同 seed 只把 `--wastePen` 0.12 抬到 0.30**
⇒ 2P `98.00% 20/20`（最差基准 80.0，本班六枚里最高）‖ Stage-1 win `0.4608`（强度只比母本低 0.03，是唯一一枚"注入后强度几乎没掉"的产物）‖ 键 `cannon:6 / armor:70 / tank:61`。
覆盖账：**`armor 11→12`（半池缺口只剩 1）‖ `tank 13→14` ‖ `cannon 8→9` ‖ `proto 13→12` ‖ `mine 6→5`（仍 = 线）‖ 平均目标键 3.31→3.35 ‖ `N=26`、`13/13` 不动** ‖ **闭环一票不赔（珠 9 ‖ 天火 6）**。

**这枚真正的价值是把 m9 那条推论当场验成机制（`m10-beadreward.tsv`，同起点同 seed 四臂）**：
| 变量 | 2P 平均 | `beadburst` 格 | 过门 |
|---|---|---|---|
| 对照（`beadSpendW 0.30 / wastePen 0.12`） | 95.13 | 50.0% | 否 |
| **同 seed 续训 6000 局**（剂量翻倍） | 95.50 | **50.0%（不动）** | 否 |
| `--beadSpendW` 0.30→**0.60**（花珠奖翻倍） | 95.25 | **50.0%（不动）** | 否 |
| `--wastePen` 0.12→**0.30**（废珠罚 2.5×） | **98.00** | **92.5%** | **是** |
⇒ 同一个挂格，加剂量不动、加"花珠奖"不动、**加"囤珠的罚"直接把它推过线** ⇒ 这格考的不是"会不会花珠"，是"敢不敢在对手爆珠的语境里把珠花掉"——`beadburst` 那个脚本正是靠玩家囤珠空转赢的。
⇒ 与 m9 的处方表接上：**整格归零（`reflectmix 0.0` 那种）→ 加剂量**（同 seed 已证）‖ **贴着五五开 → 改奖励面**（这格具体是 `wastePen`）。两类不要混着开方。
⚠ 样本边界：只有 `PGW64-ECO3` 一粒起点，且该线换 seed 时曾把 `wall` 打到 12.5 ⇒ 只记"这一格上有效"，**不记"wastePen=0.30 是更好的默认值"**。

**顶人仍是跨家（第四个实例）**：`coverage-whatif --swap` 两个目标都跑过——顶母本 `PGW64-ECO3` 也能到 `armor 12`，**但母本是珠闭环载体（退它 珠 9→8）**；改顶 `RGMNW64-MINE3-PPO`（键 `proto:1 / mine:16`，都不是线载的唯一者）⇒ 反而多拿一票 tank 且闭环不动。

**撤回一条本班自己写进 README 的话（留痕不删）**：第五批我看到 `2P 普通→简单` 从 `+10.67` 掉到 `+7.35`，写成"覆盖换难度梯度的第一个信号、低档位已在变难"，并据此建议下一班重排分带；
随后**同一份池只换 seed 批（`77010..77017`）复测回到 `+10.35`** ⇒ 该差值（3.0pt）与我试图归因的池变化（3.3pt）同量级 ⇒ **那句已撤回**，交接账的第一优先级改回"阶梯仍然立得住"。
⇒ 顺带量出这把尺的量程：`night-j2-agg.mjs` 报的 `seed 间 SEM`（0.30~0.59）只是同批 8 粒内部散布，**跨 seed 批另有 ~3pt**（每粒还要重抽池成员与桌形）⇒ **配对读数判得了方向，判不了 3pt 以下的幅度变化**；因此本批 `+7.45` 与第五批 `+7.35`（同 seed 集）相差 0.1，判为**没有进一步压缩**。

**第六批阶梯（24 粒，0 失败）**：`2P 44.5 / 59.9 / 67.3`（`+15.39±2.17 7.1σ` / `+7.45±1.24 6.0σ`）‖ `multi 3.8 / 10.7 / 17.8`（`+6.90±0.90 7.7σ` / `+7.17±1.28 5.6σ`）‖ `long 6.4 / 12.4 / 24.4`（`+6.01±1.03 5.8σ` / `+12.02±1.44 8.4σ`）；**六对全正序、每对 0/8 负号**。
六批趋势（固定 seed 集）：2P 困难→普通 `+12.75 → +13.91 → +15.09 → +15.16 → +15.32 → +15.39` ‖ multi `+6.12 → … → +6.90` ‖ long `+5.73 → … → +6.01`。

**门与账**：`gate-all` 默认四道全绿 ‖ `ship-pool 1/1`（sig 续账后复绿）‖ `map-selfcheck 0 FAIL` ‖ `check-canonical-seat ✅ 26` ‖ `pool-add --audit bad=[]` ‖ `coverage-whatif 倒退键数=0` ‖ 复尺锚逐格 ≤0.05。

## v2.2.20 — 12-07（第五枚入池：`tank 13/13 = §155 半池方向达标`、`armor 11`、`cannon 8`、`mine 6` ‖ h24 旧件 3→2 ‖ 第二剂通用回血把只差一格的注入件救回）

**入池 `V2-CMINE-ARM6-PPO`（soft ‖ h64 ‖ fam 29）顶掉 `MT-TAC-B2K`**：母本是 `PFSP-C1-CANMINE`，走 armor 注入 60 步 → 一剂回血（`C-PFSP-C1-CANMINE-R9101`，六键但死在 `reflectmix 0.0%`）→ **第二剂通用回血 6000 局**
⇒ 2P `97.88% 20/20`（最差基准 60.0）‖ Stage-1 win `0.395`（soft 带）‖ 键 `cannon:95 / miniT:2 / mine:14 / armor:32 / tank:8` ‖ 并集 22。
**在册结论「注入后的正解是第二剂通用回血」这第五粒起点也命中**（12-06 是 5 粒里中 4 粒，本枚是把"只差一格"的那粒救回来的直接复用例）。
⚠ 但按 S 组的新账，**同旗标跨 seed 本来就能摆 ±13pt** ⇒ 这枚的"救回"里有多少归给第二剂、多少归给换 seed，**现在分不开**（要分就得同 seed 再跑一臂对照）。

**跨一家顶人，账面严格更好（这是"顶谁按 键账 + 闭环账 现算"的第三个实例）**：`coverage-whatif --swap` 两个目标都跑过——
顶母本 `PFSP-C1-CANMINE` ⇒ `armor 10→11 ‖ tank 12→13` 但**母本是天火闭环载体，退它 天火 6→5**（把本班第二枚刚赚的闭环票还回去）；
顶 `MT-TAC-B2K`（soft ‖ **hid2=24** ‖ 唯一键 `miniT:4`）⇒ **`tank 12→13 = 半池达标` ‖ `armor 10→11`（缺口 3→2）‖ `cannon 7→8` ‖ `mine 5→6` ‖ `miniT 5` 不变（新枚 `miniT:2` 接住）‖ 闭环不倒退（珠 8→9 ‖ 天火 6→6）‖ h24 3→2 ‖ 倒退键数 0**。
⇒ 三枚"可以顶母本"里第一次主动**不顶**：能不能顶母本不只看键，还要看母本身上有没有别的票。

**门抓住了一次我自己的自伤**：为了不把产物混进文档提交，我把 `V2-CMINE-ARM6-PPO.bak(.meta.json)` 从索引里摘了出来 ⇒ `pool-add` 当场拒写（`包文件不在 git 里 ⇒ CI 与干净克隆看不见这枚`，rc=2）。
这道判据有牙且红得对；断点状态现查过（registry 1 行 ‖ 人席 2×2 行 ‖ 池仍 26 枚未动），`night-v-resume.sh` 只补第 5 步往后、前四步不重跑。

**池终账（五笔一进一退）**：`N=26`（`hard 13 / soft 13`）‖ **§155 硬线十项全达标** ‖ **`tank 13/13` = 半池方向达标**、`armor 11/13`（差 2）‖ `cannon 8`、`proto 13`、`firestorm 8`、`taunt 9`、`transfer 8`、`mine 6`、`miniT 5`、`laserEye 5` ‖ 每枚平均 **3.31** 个目标键（本班开局 2.58）‖ **`hid2=24` 旧件 5→2**（剩 `PG-CN`、`TK-FIELD-H2`）‖ 珠闭环 **9** ‖ 天火闭环 **6**。

**旗标册改口（S 组配对把本班自己写的"代价"否掉了）**：`--pfspTeamFrac` 对 2P 的影响在**同 seed 配对**下四对里三对加分、唯一那记负号（`V2-COMBO5K-COND` 的 `breakdef` 22.5）在第二粒 seed 上**不复现**
⇒ 撤回"齐刷桌会打挂考卷"，改成"**frac 对考卷效应 ≈ 0，主导 2P 的是训练本身（seed 摆动 ±13pt 量级）**"；操作要求不变但**理由换了**：仍必须重跑 2P，是防 seed 摆动而不是防旗标。

**一次量具新账**：`probe-human-seat` 七格里的 `全程刷反弹 / 攒钱+反弹(会玩) / 重火力+反弹` 在 `tools/audit-lib.mjs:55-66` 定义成"先按反弹、无牌才转别的"⇒ 反弹常有牌时三格塌成同一个数 ⇒ **三格同值是一次读数，不是三次复现**（本班四次臂日志里每行都出现三格同值）。
`night-o-roster.mjs`（在册 26 枚的 tier/hid2/键明细/闭环一览，口径全复用在册实现）与 `night-r-arena-exposure.mjs`（Arena 账暴露量，按 `at` 逐枚对）新增为量具。


**难度阶梯第五批（池第五次变动 ⇒ 签名第五次过期，8 seed × 77000..77007）**：六对仍全正序、每对 **0/8 负号**
——`2P 43.6 / 58.9 / 66.2`（`+15.32±2.23pt 6.9σ` / `+7.35±1.25pt 5.9σ`）‖ `multi 3.7 / 10.7 / 17.6`（`+7.03±0.95pt 7.4σ` / `+6.92±1.25pt 5.5σ`）‖ `long 6.5 / 13.0 / 25.2`（`+6.46±1.04pt 6.2σ` / `+12.25±1.56pt 7.9σ`）。
⚠ **当场写下、随后被复测否掉的一句（留痕而不删）**：我看到 `2P 普通→简单` 从 `+10.67` 掉到 `+7.35`，写成"第一批覆盖换难度的信号、低档位已在变难"。
     接着用**同一份池换一批 seed（`77010..77017`）**复测 ⇒ 该档回到 **`+10.35`**，与"掉到 +7.35"差 3.0pt，**和我想归因的池变化（3.3pt）一样大**
     ⇒ **那句撤回**：`probe-diff-ladder` 报的 `seed 间 SEM`（0.37~0.51）只数同批 8 粒内部散布，**跨 seed 批另有 ~3pt**（每粒还要重抽池成员与桌形）。
     ⇒ 可交付的结论改成正面那句：**五笔入池之后阶梯仍然立得住**——两批共 48 粒 × 6 对全正序、每对 0/8 负号，2P 余量 7~10pt、5P 余量 6~12pt。
⚑ 签名账（现查 git 里四笔 sig 才对出来的）：hard 档那段在**第三批**改期成 `roster=13#6267bb8e0286`——那是本班唯一一笔换 hard 成员的动作（`V2-MINE-CLEAN` → `V2-MINE-ARM-PPO`），之前的值是 `98bb0f9725ba`；**第四、五批逐字未变**（两笔都只在 soft 带里换）⇒ 签名确实按带位分算，不是整池一把哈希。

**门与账**：`map-selfcheck` 四视图 `0 FAIL` ‖ `check-canonical-seat ✅ 26 枚 × 1 对` ‖ `pool-add --audit bad=[]`（`seatKilledAuto=0 ‖ seatUnknown=0 ‖ arenaUnknown=0 ‖ arenaFloor=1` = 地板表在且已进 git）‖ `coverage-whatif 倒退键数=0` ‖ `ship-pool 1/1`。

## v2.2.19 — 12-07（第四枚 `V2-E3B-F60-PPO` 入池：`armor 10/13`、`tank 12/13`、`cannon 7` ‖ h24 旧件 4→3 ‖ P 组：h24 必须先扩容才能注）

**入池 `V2-E3B-F60-PPO`（soft ‖ h64 ‖ fam 29）顶掉 `DG-PG2-SOFT-A3`**：它不是注入件，而是本班 A3 剂量腿里最好的一粒
（起点 `E3b` ‖ seed 1261 ‖ `--pfspTeamFrac=0.6`）——2P `97.88% 20/20`（最差基准 `77.5`）‖ 人席两批最大格 `11.0%` ‖ Stage-1 win `0.4717`（soft 带）‖ 六键 `cannon:12 / proto:88 / transfer:44 / taunt:49 / armor:77 / tank:29`。
覆盖账（现算两把尺互相核对：`coverage-whatif` 与 `night-o-roster`）：**`armor 9→10`（半池方向缺口 4→3）‖ `tank 11→12`（缺口 2→1）‖ `cannon 6→7` ‖ `proto 12→13` ‖ `taunt 8→9` ‖ `transfer 7→8`**
‖ `firestorm 9→8`（被顶那枚唯一键就是薄票 `firestorm:1`）‖ `mine/miniT/laserEye` 一格没动仍 = 线 ‖ `N=26`、`13/13` 都不动 ‖ **`hid2=24` 旧件 4→3** ‖ 平均目标键 **2.96→3.15**/枚 ‖ 珠闭环 8 / 天火闭环 6 不变。
⚠ 三条如实标注：① 它与现役 `V2-CAN-COMBO-PPO` **同线同 seed 只差剂量**（0.6 vs 0.3）⇒ 覆盖 +1 但风格多样性不增；② 反退化尺 `long` 单卡占比 **60.7%**（该腿今天只记录不阻断；现役 `V2-CAN-COMBO-PPO` 是 **70.9%** ⇒ 这条尺上现役更差）；③ 它**珠经济未闭环**（花珠率 0.0%、浪费率 100%）⇒ 不加闭环票。

**P 组（h24 旧件能不能直接注）判在剂量上，而且我自己把自己否了一半**：`requireWidened` 挡 hid2<64 的起点、`--allowLegacyWidth=1` 的产物禁止入池
⇒ 唯一合法路子是 `widen-pack`（两枚都拿到"活的新增行 40/40 ‖ max|Δlogit|=0"）→ 注 armor 60 步 → 回血 6000 局。
键面四臂全成（`armor 63~73`，且 `PG-CN` 线的 `cannon:52~55` 没被注入洗掉），考卷却两向都有：
`DG-PG2-SOFT-A3` 线 `frac=0.3` 87.00（死 `aggro 47.5` + `reflectspam 40.0`）‖ 摘掉 frac 的 9303 臂 **77.44**（死 `tankline 5.0`）；
`PG-CN` 线 `frac=0.3` 89.94（死 `beadburst 27.5`）‖ 摘掉 frac 的 9304 臂 **93.69 / 最差 60.0 / 过门=是**。
⇒ **两条线方向相反**，与 A4 同一结论：桌形剂量对考卷的影响**按起点翻、不可预测** ⇒ 用完必须重跑 2P。
⇒ 但**归因还差一步**：P2 我把 seed 也一起换了（9301/9302 对 9303/9304），四臂只构成 2×2 的两个**对角**，没有任何一格只差旗标
   ⇒ 本班不写"是 frac 压垮了考卷"，改跑 S 组补 `(9302, 0)` 与 `(9304, 0.3)` 两角。
⇒ 顺带一条被否的算盘：`PG-CN` 扩容回血后 win 从母本 0.4525 掉到 **0.3675** ⇒ 就算过门也只能进 soft 带，**"清 hard 带 h24"这条路不成立**（要清得先重排带划分）。

**一条结构性账（写给下一班，别再把时间花在换包上）**：剩下的一/两键成员**全都卡在"线载"**上——`miniT 5`、`mine 5`、`laserEye 5` 恰好等于硬线 `round(26/5)=5`，
而它们的载体（`MT-TAC-B2K` miniT:4 ‖ `RGMNW64-MINE3-PPO` mine:16 ‖ `LEW64-BEAM-C2-PPO`/`LEW64-SOFT-KIT` laserEye）**唯一的目标键就是这三个之一**
⇒ 退任意一枚就跌破线。**"顶掉弱包换 armor/tank"这条路已经跑到边际**；要继续推半池方向只剩两招：给带内多键成员续训一列，或重排 band 划分。

**Arena-B 留痕腿的真实口子（现算，别再抄我上一笔的错数）**：条件表身份列存的是**路径**（`docs/artifacts/<id>.bak`）而不是池 id——按 id 直接对表会得"26 枚全缺"的假结论（本班错过一次，`night-r-arena-exposure.mjs` 已改成取基名）。
按 `at` 逐枚对现役 26 枚：**两表都有记录、没有缺枚**，陈旧是 **exam 档 20 枚 / page 档 17 枚**（对齐后写的只有 6 / 9 枚，全是本班那几枚 V2 件）。
`exam4n-arena-1118.tsv`（1118 枚）**没有 `at` 列**，那张表只能整表重跑 ⇒ 修复面不必从 1118 枚起。
另记 `pool-add --audit` 的两个信息位：`arenaUnknown=0`（人人有账）但 **`arenaOverBand=25`**（批间 σ 超当选判决窗口 5.8pt 的枚数）
⇒ **Arena-B 轴今天只能当留痕、不能当排序键**，这正是它"只记录不阻断"的实际后果。

**难度阶梯第四批复测（池第四次变动 ⇒ 签名再次过期，8 seed × 77000..77007）**：六对相邻台阶仍全正序、**每对 0/8 粒负号**
——`2P 43.6 / 58.7 / 69.4`（`+15.16±2.21pt 6.9σ` / `+10.67±2.11pt 5.1σ`）‖ `multi 3.6 / 10.8 / 18.6`（`+7.15±0.93pt 7.7σ` / `+7.82±1.28pt 6.1σ`）‖ `long 6.1 / 12.8 / 24.9`（`+6.67±1.05pt 6.4σ` / `+12.08±1.41pt 8.5σ`）。
四批连测方向完全一致：2P 困难→普通 `+12.75 → +13.91 → +15.09 → +15.16` ‖ 普通→简单 `+9.06 → +9.22 → +10.46 → +10.67` ‖ multi `+6.12 → +6.81 → +6.33 → +7.15` ‖ long `+5.73 → +6.31 → +5.48 → +6.67`。
⚑ 顺手拿到一条签名自证：本班**只换了 soft 成员**，而 `LADDER_CLAIM.sig` 里 hard 档那段 `roster=13#6267bb8e0286` **逐字未变**、只有 sparring/regular 两段改期 ⇒ 签名确实是按带位分算的，不是整池一把哈希。

**门与账**：`map-selfcheck` 四视图 `0 FAIL`（第四笔入池的 bake 依旧 `105 PASS / 0 FAIL`）‖ `check-canonical-seat ✅ 26 枚 × 1 对` ‖ `pool-add --audit bad=[]` ‖ `coverage-whatif 倒退键数=0` ‖ `audit-register-coverage 全绿`（含归档退役件在盘校验）‖ 复尺锚 `V2-COMBO5K-P2` 两模式 ×7 格逐格 ≤0.05 通过。

## v2.2.18 — 12-07（再进两枚 armor 原地升级件：`armor 7→9`、`tank 9→11`、`天火闭环 5→6` + 阶梯连测三批 + 条件化第三样本）

**第二枚 `V2-ARMFS-P2`（soft ‖ h64 ‖ fam 29）顶掉 `RGMNW64-SOFT-KIT`**：`PFSP-A1-LES2` 注 armor 60 步 + 齐刷桌 0.3 回血 6000 局。
2P `92.50% 20/20`（最差基准 62.5）‖ Stage-1 win `0.365`（soft 带区间 0.33–0.51）‖ 键 `armor:72 / tank:6 / firestorm:15` ‖ **天火闭环 98.8%** ⇒ 池天火闭环 5→6。
顶掉的 `RGMNW64-SOFT-KIT` 只有 `mine:27` 一个目标键且**不是闭环包**（`charge` 6.9%）⇒ `mine 6→5` 仍达线、闭环不赔。
⚠ 这枚**不能顶它的母本** `PFSP-A1-LES2`：注入把母本的 `laserEye:25` 洗成了 0，顶上去 `laserEye` 会从 5 掉到 4 跌破线 ⇒ 母本留池。

**第三枚 `V2-MINE-ARM-PPO`（hard ‖ h64 ‖ fam 29）＝母本 `V2-MINE-CLEAN` 的原地升级**：注 armor 60 步 + 齐刷桌 0.3 回血，seed 9202。
2P `97.75% 20/20`（最差基准 62.5）——**另一粒 seed 9201 同配方也过门（97.13 / 最差 65.0）** ⇒ 两粒独立 seed 同向，不是单粒运气。
键 `armor:79 / tank:20 / cannon:2 / proto:5 / mine:38` ‖ Stage-1 win `0.4417`（hard 带区间 0.40–0.63）‖ 人席 multi 最大格 2.5、long 最大格 6.0。
顶掉母本 `V2-MINE-CLEAN`（唯一目标键 `mine:10`、`charge` 6.9% 非闭环包）⇒ `mine` 一票由新枚的 38 格接住，`armor 8→9 ‖ tank 10→11 ‖ proto 11→12`，`N` 与 `13/13` 都不动。

**池账（三笔一进一退之后）**：`N=26`（`hard 13 / soft 13`）‖ **§155 硬线十项全达标** ‖ `armor 9/13`、`tank 11/13`（半池方向，缺口 6/4 → **4/2**）‖ 每枚平均 **2.96** 个目标键（开局 2.58）‖ **`hid2=24` 旧件 5→4**（剩 `PG-CN`、`DG-PG2-SOFT-A3`、`MT-TAC-B2K`、`TK-FIELD-H2`）‖ 珠闭环 8 不变 ‖ 天火闭环 5→6 ‖ `coverage-whatif` 三次都是 `倒退键数 = 0`。

**难度阶梯连测三批（进 1 / 2 / 3 枚三个池状态，各 8 seed）**：正序稳定，方向在三批里完全一致 ——
2P 困难→普通 `+12.75 → +13.91 → +15.09`、普通→简单 `+9.06 → +9.22 → +10.46`；multi `+6.12 → +6.81 → +6.33`；long `+5.73 → +6.31 → +5.48`；
最终批（v2.2.18）`2P 43.6/58.6/69.1`、`multi 3.6/9.9/17.2`、`long 6.1/11.6/22.8`，**6 对每对都是 0/8 粒负号**。
`tools/diff-ladder-claims.mjs` 的 `sig` 每批都随池改期（`roster=26` 三次三个值），`ship-pool` 腿⑮每次当场红、续完账即 `1/1` ⇒ **"池一改就要求重测"这条机制被本班跑了三遍实测**。
⚠ 一条自查教训：**验牙要跑对零件**——第一次我把 `sig` 改错跑 `ship-promote`（19/19）和 `engine-fuzz`（13/13）都没红，第三次才找到签名比对住在 `ship-pool` 腿⑮。门有牙，是我没跑到。

**条件化的第三个样本（`m2-cond.tsv`）**：armor 键同一把尺（`eval-5p --audit=1` → `audit-rare-context`）量三枚线：
`P18a 线 condRatio 1.35×（用率 30.5%）‖ V2-ARM-CLEAN 1.74×（白班账）‖ 本件 1.10×（用率 10.2%）`
⇒ 收紧成一句：**注入买到的是出现，条件化多少取决于回血腿的配方，不是注入本身**；三枚全都远低于"会看局面"应有的量。
⚠ 但这条**不能归因给 `--wastePen`**：本件也开了 `wastePen=0.12` 却只有 1.10×，与白班 1.74× 的差别同时动了母本与剂量两个变量 ⇒ 记为**未解的处方差异**，不是"wastePen 无效"的证据。

**B 组判死与一处纠错（写在训练账上）**：炮线 `V2-CAN-FREE → 5 臂续训`（`frac=0`×2 seed ‖ `frac=0.3`×3 seed）**全部** `reflectmix 50.0%` ⇒ 2P 过门=否。
50.0% = 40 局 20 胜，跨 5 个不同 wid 完全相同 ⇒ 这是**结构性五五开**，不是剂量不够；键面反而都好（`cannon:111~113 ‖ miniT:3~5`）。
另纠正白班一句：`V2-CAN-FREE2` 撞 `selftest3 腿F`（`bagua logit[0]` 解析 −1.000 vs 数值 −1.034）**与 seed 无关**（四粒 seed 全挡）——那是起点件自己的并列态，"换 seed 重训即可"不成立；逐枚预检后改用 `V2-CAN-FREE` 才跑得动（`FREE/P2/R2/COND/PGW64-FIRE` 预检均 ✔）。

**一次瞬时失败留痕**：第三枚的第 7 步 `build-pool-bundle --split` 当场崩（日志尾行是 Node 栈），但同一条命令立刻重跑成功并写出 26 枚清单/分片 ⇒ 判为瞬时（退役刚移走文件时的争用），**没有**当成"已写好"；出货面以重跑后的产物为准，`ship-pool` 腿①～⑮随后 `1/1` 绿。

**缓存戳**：`epirus236 → epirus237`（`index.html` 22 处 ‖ `pages.yml --ver=`）‖ 程序串 `v2.2.17 → v2.2.18`。

**门**：`map-selfcheck` 四视图 `105 PASS / 0 FAIL`（**三笔入池各跑一次 bake，每次都过** ⇒ D-50 的改钉法在真实入池上验过三遍）‖ `ship-pool 1/1` ‖ `check-canonical-seat ✅26` ‖ `pool-add --audit bad=[]` ‖ `audit-register-coverage 全绿` ‖ `coverage-whatif 倒退 0`。

## v2.2.17 — 12-07（cannon 补到 5/5 ⇒ §155 十项硬线全达标 + 新增 `--pfspTeamFrac` + 两处读数账的陈旧病）

**入池（一进一退，池仍 26 枚 `hard 13 / soft 13`）**：`V2-CAN-COMBO-PPO`（soft ‖ `hid2=64` ‖ fam 29）顶掉 `TA-H1-S600`（`hid2=24` ‖ 只带 armor/tank ⇒ 一票不丢）。
它是 TFW64-COMBO 线 `P45b-g2D2 → M2b 通用回血 → E3b PFSP 收尾 → 本班 A1b 续训 3600 局（`--pfspTeamFrac=0.3` ‖ `--wastePen=0.12` ‖ `--anchorKlW=0.06` ‖ seed 1261）`。
读数：**2P 97.63% 20/20（最差基准 72.5）** ‖ 人席两批最大格 **11.0%**（soft 带中位 12.0）‖ `promote --dry` 五道地板 + G4/G5 + 行为门通过 ‖ Stage-1 并集 22/30、Stage-2 22/30 ‖ 六键 `armor:81 / tank:38 / cannon:9 / proto:87 / transfer:48 / taunt:54`。
⇒ **`cannon` 4→5，`§155` 的硬线（`round(N/5)=5`）十项全达标**；`hid2=24` 旧件 **5→4 枚**（`PG-CN, DG-PG2-SOFT-A3, MT-TAC-B2K, TK-FIELD-H2`）。
⚠ `cannon:9` 是**薄票**（本班判线：注入键 ≥30 格才算练成，同 D-48 对 `miniT:2` 的处理）——写成"过载炮在池里可见"，不写成"炮已练到家"。
⚠ 这枚的 **Arena B 留痕缺失**：`arena-noise-floor` 的接线自证今天必然红（见下"陈旧病"第 2 条），而 `--arena` 只是留痕不阻断 ⇒ 记为 `arenaFloor` 少一枚，不是量过了没数。

**训练侧新增 `--pfspTeamFrac=<0..1>`（默认 0）**：`n>2` 时按该概率把**全部脚本对手席**填成同一个 PFSP 抽中的脚本。
根因（在代码里核过）：`ppo-worker.mjs` 的齐刷桌开关 `predN`（`arena2.stratified`）只接在非 `pfspOn` 分支（`:246` 算、`:311` 取），而 PFSP 的 `n>2` 是逐席独立抽样 ⇒ **开了 PFSP 就永远遇不到考卷那种 4 席同脚本**。
默认路径不变性按 AGENTS §17 证完：改动前同命令两跑同 `wid=bc3858ab6f4e8370`（先证这台尺有牙）⇒ 改动后"不加旗标"与"`=0`"各跑一仍是它 ⇒ 只有 `0.25` 变成别的 wid。剂量自证：批次日志 `齐刷桌 k/局数`，实测 0.15/0.3/0.6 落在 15.9%/30.5%/60.5%（多人桌占比）。
**它的适用边界由 A 组 + A3 剂量腿定（`m3-teamfrac.tsv`）**：修得好 `只枪`（`E3b` 线人席 `38.0 → 4.0`、G4 long 只枪 `30.7 → 4.0`、2P `93.25 否 → 97.63 是`），**修不动 `G4[multi] 珠爆发`**（armor 线 `73.0 → 72.7 → 70.7` 平、E3b 线 `37.7 → 52.0 → 56.7` 反升）；
且该取舍**对照臂（裸 PFSP 同剂量）也有** ⇒ 主驱动是"继续吃 PFSP 剂量"，不是齐刷桌。第二粒起点（`V2-ARMOR-P3`）没有复现收益 ⇒ 只写"1/2 粒起点复现"，不写通则。

**修一处量具串扰**：`tools/probe-human-seat.mjs` 一次传多枚时，上一枚留下的 `Bots` 记忆会进下一枚的第一格（实测第二枚「全程只防御」`0.0 → 1.0`）。改为只在**枚边界**清 ⇒ 单枚调用修复前后逐字相同（在册 26×2×2 行不受影响）‖ 多枚并传修复后与单枚一致。

**两处读数账的"陈旧病"（同一个根：12-06 14:03 的 v2.2.13 改过规则侧文件，而读数表不带规则指纹）**：
1. **canonical 人席账**（`champion-map/pool-seat-90210/90211.tsv`）22/26 枚成员的行写在对齐前 ⇒ 带内 `seatKill` 是两把尺混着比。本班用 `seat-append --dry` 在当前指纹 `91d52371` 下整池复测 108 行并回（每批 17 行逐格相同、35 行变数值、2 行新增；原件备份仓外 `scratch/seat-backup-2026-12-07/`）。**并表前先用同一份实现预演**（`check-canonical-seat --seat=<副本>` ✅ 没人被翻非 0）才落盘。方向一边倒：**5 枚最大格上升 ≥5pt、0 枚下降**（`LEW64-BEAM-C2-PPO` 14.0→33.5 ‖ `LEW64-SOFT-KIT` 13.0→26.5 ‖ `COMBO5K-MULTI-PPO` 18.0→28.0 ‖ `PGW64-FIRE-C3-PPO` 8.5→18.5 ‖ `TA-H1-S600` 11.0→19.5）。
2. **Arena B 轴**（`exam4n-arena-page-1118.tsv`）同病，且它**自己会红**：默认锚复算偏差 `17.7 / 20.9 / 36.9pt`，而换成对齐后的锚（`V2-*`）偏差 `0.0034pt` ⇒ 是账陈旧不是接线坏。修复要 `arena-eval --all --dose=page` 全库重跑（`exam4n-arena*` 1118 枚 ‖ `arenaB-conditions*` 133/396 枚，中断会截断在册账）⇒ **本班没做**，列为待裁。后果：入池链的 `--arena` 留痕腿对所有后续班次都是死的。
   ⚠ 没做的是给这两族表加 `fingerprint` 列——那是动在册表结构（`seat-rule.mjs` / `pool-add` / `ship-pool` 腿⑧ / `seat-append` 都读它），属 AGENTS §10 的"改在册锚"，留给用户点头；不加则下次规则改动还会静默复发。

**`map` 页内自检的一条判据改钉法（D-50，请复核）**：「壳：带宽真的改场」原要求 `c=0.05` 下**全库**漏画归零。本次入池 bake 确定性地重算了 1134/1135 行投影，把一枚**已退役 v7 线包** `v7big1-91`（自己那点场值 0.366 vs 阈值 0.40）挤出壳外 ⇒ 红。查明 `miss = nOk − cov` 数的是"这枚自己位置的场值够不够"，是**点云分布**性质而非"画得对不对"；出厂档 `c=0.2` 实测漏 `17/313 = 5.4%`、`c=1` 端漏 `180/313 = 58%` ⇒ "归零"只在 0.05 恰好成立。改成：**现役池 `missPool === 0`（比原来更强，原版不区分池与退役线）‖ 全库 `miss ≤ max(1, ceil(nOk×2%))`**；判据条数不变，并补了"被漏的是谁"的点名（原来只报数，定位多花 20 分钟）。**牙用两次变异验过**（A：把所有漏点算成池 ⇒ 红；B：把全库界强制成 0 而 `missPool` 仍 0 ⇒ 仍红），读数见 `docs/research/evidence-2026-12-05-nightprep/m5-mapgate-teeth.tsv`。

**判线口径更正（D-49，本笔同步）**：`armor`/`tank` 的覆盖目标回到**半池**且明写**不作入池硬门**；被作废的 `round(N×10/36)` 是 12-06 夜班把 12-04 的绝对目标「≥10/36 枚」直接除以 36 造的，用户从未指定过。同时 D-41 的推论"一替一 > 纯加入"降级为"按键算账"（纯加入允许，条件是后续包真带上目标键）。

**缓存戳**：`epirus235` → `epirus236`（`index.html` 22 处 ‖ `.github/workflows/pages.yml --ver=`）。程序版本串 `v2.2.16` → `v2.2.17`。

**难度阶梯 8-seed 复测（替换在册账里的 1-seed 读数）**：`probe-diff-ladder --pairs=1 --pool=1`，seed `77000..77007`（2P 1000 局/档 ‖ 5P 1500 局/档），24 粒全成 0 失败 ⇒ 6 个相邻台阶全正序，且**每一对都是 0/8 粒负号**：2P `+12.75±2.16pt 5.9σ` / `+9.06±2.14pt 4.2σ` ‖ multi `+6.12±0.84 7.3σ` / `+6.73±1.19 5.7σ` ‖ long `+5.73±0.96 6.0σ` / `+11.07±1.33 8.3σ`。
`tools/diff-ladder-claims.mjs` 的 `sig` 同步到现算值（`roster=13#7ac172a243c7 → e3419d80ca86` ‖ `roster=26#11f8d05d4a9e → aa6b98c91dde`）——**签名本来就被设计成"池一改就过期"**（D227④ 拿 `sigOf(Bots.DIFF_TIERS)` 现算比对），所以这笔入池必须重测才许再声称。
⚠ 口径守住：`se` 沿用本账原含义 = **单粒内部配对差的 1σ 跨 8 粒取均值**，没有换成 seed 间 SEM（同列名换含义 = 换尺，AGENTS §8）；seed 间 SEM（0.31–0.53pt）与极差只写进 `source` 当复现证据。
另纠一条：上一笔 1-seed 报的"普通→简单 `+14.00`"，8 粒均值是 `+9.06` ⇒ 单粒确实会抽极值（AGENTS §7）。

**门**：`gate-all` 默认四道全绿（spec 109/109 ‖ smoke ‖ battle ‖ map）‖ `MAP SELFCHECK OK · 四视图 0 FAIL` ‖ `np-test --group=probe` 无红（45 条 ✔，exit 0；**只跑分组，不是整轮认证**）‖ `knobs --check` ✅（全集 35 ‖ 在用 33 ‖ 暗键 0）‖ `training/train.mjs --selftest` rc=0 ‖ `audit-register-coverage` 全绿 ‖ `check-canonical-seat` ✅ 26 枚 ‖ `pool-add --audit` `bad=[]`。

## v2.2.16 — 12-06（查看器：新方法包独立家族 + 三维旋转过中心修复 + 缓存戳）

**训练方法新家族**：12-06 早间的 V2 四包（`V2-FS-CLEAN`、`V2-MINE-CLEAN`、`V2-ARM-CLEAN`、`V2-COMBO5K-P2`）使用 `--wastePen` 条件塑形 + PFSP 回血，已从旧族 28 拆到 **fam 29 `2.0 obs6 条件 wastePen + PFSP 回血清洁线（12-06）`**；`registry.tsv` / `lineage.tsv` 同步。

**三维旋转**：旧 `rotStep3D` 用指针相对枢纽的切向力矩，跨枢纽时 `mx/my` 变号且近中心分母触底 ⇒ 经过中心方向翻转/突跳。改为**离枢纽 >24px 才做角度积分**，进入死区只停 yaw、不翻转；pitch 保持跟手。页内自检新增穿枢纽用例，3db 视图 **105 PASS / 0 FAIL**。

**缓存戳**：`epirus234` → `epirus235`（index/workflow/pool-manifest 同步）。

## v2.2.15 — 12-06（分带重排 13/13：两带都覆盖全部 10 个 §155 键 + skill-report 补测 + 缓存戳）

**分带重排（池成员不变，仍 26 枚，hard 13 / soft 13）**：
- hard→soft：`COMBO2P-TRANS-PPO`、`RGMNW64-MINE3-PPO`、`V2-ARM-CLEAN`、`V2-COMBO5K-P2`；soft→hard：`PGW64-FIRE-C3-PPO`。
- 重排前 soft 的 `proto` 为 0；重排后两带都覆盖全部 10 个 §155 键，最小覆盖计数和 21→30。池总覆盖仍 9/10（cannon 4/5，成员缺口）。
- 强度均值（`arenaB-conditions` shortR）hard 0.694 / soft 0.453，仍 hard>soft。
- 阶梯（1 seed × 1000 局/档，配对）：2P 41.6/55.1/69.1（+13.50±2.21 / +14.00±2.12）；5P multi 2.4/7.8/15.2（+5.40±0.98 / +7.40±1.42）；5P long 4.8/10.7/23.0（+5.90±1.18 / +12.30±1.63），6 个相邻台阶均 ≥5.0σ。

**skill-report 补测**：`COMBO5K-MULTI-PPO` 原先 Stage 2 未测，已补跑并重烘页面；当前 `强度层未测`=0，26 枚齐全。

**缓存戳**：`epirus233` → `epirus234`（index/workflow/pool-manifest 同步）。

## v2.2.14 — 12-06（条件化与去浪费 `--wastePen` 训练修复 + 4 枚异风格无浪费包入池顶替同轴/盲出件 + 全梯阶 6 步 ≥4.3σ）

**问题响应（承 DS/Qoder `behavior-profile` 与 `audit-rare-context` 复核结论）**：
- `training/proto2/ppo-train.mjs`、`training/proto2/ppo-worker.mjs` 新增 opt-in 旗标 `--wastePen=<0+>`（默认 `0`，默认路径逐位不变）：仅当条件防御/反制/引爆（`armor`/`proto`/`transfer`/`laserEye`/`miniT`/`mine`/`firestorm` 含空爆/`taunt`/`tank`/过载 `cannon`）真打出实际收益或免伤效果时予免罚，对空转出牌给予显式负塑形，配合 `--pfsp=1`、`--lamExp`、`--beadSpendW`、`--shapeKey=charge,curse,curse#blocked` 同时解决“珠浪费/贴贴浪费/六包同轴抱团”三大问题；`selftest3` 与 `knobs --check` 全绿。

**4 枚风格拉开、低浪费且通过全套体检的 V2 条件化新包入池（`hard`）并一对一退役同轴/盲出件 + 清理旧 `h24` `TF2-RD`（27 → 26 包，`hard 16 / soft 10`）**：
- `docs/artifacts/V2-FS-CLEAN.bak` 顶替 `PFSP-C4-LEARM`（控制闭环轴：`防御 46.7% / 攻击 22.0% / ジ 29.7%`）：2P **98.50%**（20/20，最差 `mix 80.0%`）、Arena B **+84.19pt**（6 粒中位；单点 `+86.25pt`）、Stage-1 `firestorm:15 / laserEye:14 / railgun:20`，天火局闭环 **131/136（96.3%，0 空爆）**、花珠闭环 **87.5%**、`laserEye condRate 100%`、90210/90211 人席 `seatKill=0`、5P `1st=64.6%`。
- `docs/artifacts/V2-MINE-CLEAN.bak` 顶替 `PFSP-B1-DUAL`（高攻快拳轴：`攻击 28.4% / 防御 36.0% / ジ 35.4% / 集火 30.8%`）：2P **99.13%**（20/20，最差 `mix 82.5%`）、Arena B **+67.69pt**、Stage-1 `mine:10 / ring:15 / bigT:9 / railgun:2`，5P `1st=69.9%`、90210/90211 人席双模式全 ≤1.0%（`seatKill=0`）、珠经济闭环 `66.7%`、`0` 贴贴浪费。
- `docs/artifacts/V2-ARM-CLEAN.bak` 顶替 `P18AW64-ARM-TANK-PPO`（中速条件防御轴：`防御 29.2% / 攻击 18.3% / 环 3.8% / ジ 47.7% / 集火 29.1%`）：2P **93.13%**（20/20）、Arena B **+28.10pt**、广度 `G(multi)=8.62 / G(long)=10.77`（`S_norm=0.713`、`7/8` 功能角色）、Stage-1 `armor:77 / tank:61 / proto:53 / taunt:1`；相对母本 `P18AW64` 同口径上下文审计将 `armor` 盲出率 **`23.8% → 8.5%`**（选择比 `1.33× → 1.74×`）、`holo` 提升至 `3.63×`、`tank` 用量 `383 → 903`。
- `docs/artifacts/V2-COMBO5K-P2.bak` 顶替 `PFSP-E1-TFCOMBO`（极低防聚能反制轴：`防御 20.6% / 攻击 7.7% / 环 5.6% / ジ 50.7%`）：2P **96.63%**（20/20）、Stage-1 共存五稀技 `taunt:105 / armor:39 / proto:38 / tank:28 / transfer:17` ＋ `ring:74 / bigT:32`、`ring@有ep·安全 43.8%`、大雷 `163/1400 局`、`0` 珠浪费、`0` 空贴。
- 并按 §24 退役归档 `PFSP-C4-LEARM`、`PFSP-B1-DUAL`、`P18AW64-ARM-TANK-PPO`、`PFSP-E1-TFCOMBO` 与旧 `h24` 包 `TF2-RD` 至仓外隔离区。
- **出厂实测账（26 枚池，`hard 16 / soft 10`）**：
  - 行为轴分布由原先 `v2.2.13` 六包挤在 `防御 39.4–53.3% / 攻击 14.0–24.6%` 拉开为 **`防御 20.6–46.7% / 攻击 7.7–28.4% / 环 0–5.6%`**。
  - §155 稀有技能覆盖 **9/10 项达标**（`round(26/5)=5` ‖ `armor/tank=round(26×10/36)=7`）：`armor 7 / tank 9 / firestorm 8 / laserEye 5 / mine 6 / miniT 5 / proto 10 / taunt 7 / transfer 6` 全过，仅 `cannon 4` 差 1；`railgun 19 / bigT 22 / ring 22`（≥73%）。
  - 难度阶梯实测（`probe-diff-ladder` 全 6 个相邻台阶 ≥4.3σ）：`pool:2p`（8-seed × 1000g）**`50.71% / 60.31% / 66.31%`**（`+9.60±0.70pt 13.7σ` / `+6.00±0.69pt 8.7σ`）；`5P multi`（1500g）**`3.5% / 8.9% / 13.9%`**（`+5.40±0.90pt 6.0σ` / `+5.00±1.15pt 4.3σ`）；`5P long`（1500g）**`5.8% / 10.5% / 20.3%`**（`+4.67±1.00pt 4.6σ` / `+9.80±1.29pt 7.6σ`）；Arena B 分层均值 `hard +56.76pt / soft +23.27pt`。

## v2.2.13 — 12-06（核心规则与奇偶对齐修复 + PFSP 抗脚本训练升级 + 冠军池 6 进 20 退瘦身至 27 包）

**核心规则与推理一致修复**：
- 修正 `js/core/state.js` / `js/core/resolve.js` / `docs/RULES-2P.md` / `docs/RULES-NP.md` 中的结算与边界问题（聚能环消耗、蓄能珠、地雷/大雷/挑衅/全息/转移等奇偶对齐与规则覆盖）。
- `obs3.mjs` / `arch2.mjs` / `policy2.js` 门控并对齐 `seqOutV2`（浏览器与 `selftest3` 同源一致）；更新 `js/bundled-champion.js` 与 `js/bundled-champion-3p.js` 规则指纹至 `91d52371`。
- 补充 `index.html`、`training/server/train-server.mjs`、`js/ui/ui.js` 的训练场参数透传。

**训练方法升级（无架构改动，默认路径逐位不变）**：
- `training/proto2/ppo-worker.mjs`、`training/proto2/ppo-train.mjs`、`training/proto2/supfit-gd.mjs` 新增 opt-in 旗标：`--pfsp=1`（针对 A 轴弱项自适应采样对手）、`--mother=<path>`（双锚 KL 保真）、`--isFix=1`、`--payoffDecay=1`、`--shapeNorm=1`、`--seqOutV2=1`；同 seed 双跑与 `selftest3` / `knobs --check` 全过。

**6 枚多技能 PFSP 强化包入池 + 20 枚旧/弱包退役（41 → 27 包，`hard 16 / soft 11`）**：
- 入池 hard（4 枚）：`docs/artifacts/PFSP-A1-LES2.bak`（2P 98.69% 20/20 · Arena B +64.93pt · `laserEye+firestorm`）、`docs/artifacts/PFSP-B1-DUAL.bak`（2P 98.63% 20/20 · Arena B +44.85pt · `proto+armor`）、`docs/artifacts/PFSP-C4-LEARM.bak`（2P 98.81% 20/20 · Arena B +52.93pt · `proto+laserEye+firestorm+armor`）、`docs/artifacts/PFSP-E1-TFCOMBO.bak`（2P 97.50% 20/20 · Arena B +68.68pt · `proto+taunt+transfer`）。
- 入池 soft（2 枚）：`docs/artifacts/PFSP-C1-CANMINE.bak`（2P 96.00% 20/20 · Arena B +28.95pt · `cannon+mine+miniT+firestorm`）、`docs/artifacts/PFSP-C2-CHAIN-P4.bak`（2P 91.63% 20/20 · Arena B +25.15pt · `taunt+miniT+transfer+laserEye`）。
- 退役 20 枚旧 `hid2=24`、2P 大面积失分或功能冗余包（`DGW64-PPO`, `RING-PPO-P2`, `LES2W64-BEAM-C4-PPO`, `LES2-PPO-6K`, `TN-PPO-P2`, `TMW64-CHAIN-B2-PPO`, `PGCNW64-FIRE-C1-PPO`, `TFW64-COMBO-PPO`, `FS-PPO-6K`, `EXP21-PROTH2-THREAT-2P`, `DR-R3E`, `TM-S5-a40`, `PROTW64-H2-SOFT`, `PROTW64-X1-SOFT2`, `LES2-PROTO-SOFT`, `TK-TAC-C16`, `FS2-LE26`, `RGMN-SOFT-A1`, `TF-DEWASTE-A1`, `EXP2-JNDR64-RING`），其 `skill-report/*.json` 依规整体迁至仓外隔离区。
- **出厂实测账（27 枚池，`hard 16 / soft 11`）**：§155 稀有技能覆盖 `9/10` 达标（`/5=5`、`armor/tank=8`：`armor 8/tank 8/firestorm 7/laserEye 5/mine 5/miniT 5/proto 10/taunt 6/transfer 5`，`cannon 4` 差 1）；`railgun 21/27`、`bigT 23/27`、`ring 23/27` 全保持 ≥77%；Arena B 分层均值 `hard +57.50pt / soft +23.32pt`；`probe-diff-ladder` 2P `1500g` `49.1% / 62.7% / 64.3%`、5P `400g` `7.8% / 9.8% / 13.5%` 均保持严格单调；`pool-add --audit` 報 `untracked=0 ‖ dupWid=0 ‖ blockedAuto=0 ‖ seatKilledAuto=0 ‖ seatUnknown=0`。

## v2.2.12 — 12-06（通宵班第五批：`P18AW64-MINI-PPO` 纯加入 + **修回一处被我 own 的 `git checkout` 抹掉的 v2.2.11 名册改动**）

**这一版是什么**：`P18AW64-MINI-PPO` 入池（hard），**不顶掉任何人**（`N` 40→41）。它是本夜考卷质量最好的一枚：
2P **98.87% 20/20、最差基准 87.5%**（对照：v2.2.11 入池的 `P18AW64-ARM-TANK-PPO` 95.87/最差 70.0 ‖ 被人席闸拒下的 `TFW64-SIX2-SOFT-PPO` 96.00/最差 52.5），
win **58.50**（hard 带第二强，仅次于 `A6W64-MINE-PPO` 65.5），**long 模式人席七格最大只有 3.0%**（不怕反弹流——正是拒掉 `RINGW64`/`TFW64-SIX` 的那一族格子），
`hid2=64` ‖ 血统 `v=92/S1o/19681` ‖ 上槽体检自检通过 ‖ `seatKill=0`。
配方还是 D-46 那条（`P18a` 母本 → 注入 `miniT` 60 步 → 6000 局 → 6000 局通用回血，全程不点名对手）。

**为什么"纯加入"这一枚成立**（D-48 的算术）：`N=41` 时 `/5 = round(8.2) = 8` 且 `armor/tank = round(41×10/36) = round(11.39) = 11`
⇒ **两条线都不抬**，所以不需要顶人；顶人反而白赔（剩下的 0 键成员 `DGW64-PPO`/`RING-PPO-P2` 都是珠闭环包）。
`N=42` 才会把 `armor/tank` 抬到 12，`N=43` 会把 `/5` 抬到 9 —— 本版的 `N` 停在 41 就是踩着这条线选的。

**出厂账**（`fx-pool1206b` ‖ **41 枚** ‖ `hard 23 / soft 18` ‖ 全 41 枚报告同夹具、无残留）：
覆盖按线记（`/5=8` ‖ `armor/tank=11`）：**`proto 12/41` ✔ ‖ `taunt 8/41` ✔ ‖ `firestorm 10/41` ✔**（达标键 v2.2.10 的 2 个 → **3 个**）
‖ `tank 9/11`（差 2）‖ `armor 7/11`（差 4）‖ `miniT 6/8`（差 2）‖ `mine 6/8`（差 2）‖ `transfer 7/8`（差 1）‖ `laserEye 7/8`（差 1）‖ `cannon 4/8`（差 4）。
平均缺口键 **1.61 /枚**（v2.2.10 是 1.20）‖ 0 键成员从 4 枚降到 3 枚。
闭环 **珠 15（v2.2.10 是 14，本版不降反升）‖ 天火 8**（不动）。
带均值 `hard 50.81% ‖ soft 41.93%` ⇒ **带差 8.58 → 8.88 变宽**（不是靠削弱软带，是 hard 带进了两枚 58.5/48.6 的强件）。
页面对账：`断言 104 PASS ‖ 0 FAIL` ‖ `canonical seatKill 对账通过 41 枚` ‖ `pool-add --audit` 报 `untracked=0 ‖ seatKilledAuto=0 ‖ seatUnknown=0`。

**诚实账（不许读成"miniT 练成了"）**：它的键是 `proto:61 / miniT:2 / taunt:1`。
`miniT` 按 §155"stage1 覆盖 >0"的口径**算一票**（`miniT 5→6`），但本班对注入键自己的判线是 **≥30 格才算练成**——
`miniT` 只有 **2 格 / 120**，是一票**薄票**：它在池里"会出现小雷"，不等于"会用小雷"。README 与交接一律带这个限定。

**⛔ 自伤与回补（AGENTS §22/§24 同类，这次是名册不是权重）**：06:0x 我为收尾"假成员退役"的自测跑了一句
`git checkout -- champion-map/data/page/pool-members.tsv champion-map/data/page/pool-history.tsv`，
而当时的 `HEAD` 是 03:51 那笔（v2.2.11 还没提交）⇒ **这一句把 v2.2.11 的入池（`P18AW64-ARM-TANK-PPO`）与退役（`PUR-DR`）整对回滚掉了**，
我却在 06:05 把 v2.2.11 提交并推送了——于是那笔提交**自相矛盾**：CHANGELOG/README 说"入池 + 顶掉"，`pool-members.tsv` 里既没有新件也没退旧件。
发现方式正是本夜那条"名册要按权威账对"的习惯：加完 v2.2.12 后 `pool-add --audit` 报 41 枚而 `hard/soft` 对不上我的账，回头逐名核表才抓到。
处置（**不 amend、不改历史**，在 v2.2.12 这一笔里明写回补）：
① 按仍在册的权威账（`promote.tsv` 的 pass 判决 ‖ canonical 人席两粒 ‖ 已提交的 `skill-report/P18AW64-ARM-TANK-PPO.json`）**恢复** `P18AW64-ARM-TANK-PPO` 行（不重跑判据，读数未变）；
② 重新执行 `pool-add --retire=PUR-DR`；
③ 重烘 bundle / 地图 / 人席对账 / `--audit` 全清（见上）。
⇒ 规矩补一条：**测试性 `git checkout --` 只能用于自己刚写的临时件，且必须先确认工作树没有未提交的实质改动**；收尾自测优先用"改完即撤销的单条命令 + 立即 `git diff` 核对"，别拿整文件 checkout 当撤销。

**顺带**：`--note=` 里写反引号会被 bash 当命令执行（这次把说明里的 `git checkout …` 变成了一句空括号）——已由 `scratch/fix-note-2212.cjs` 按字面量改回，教训并入 template-quote-guard 的第三面。

## v2.2.11 — 12-06（通宵班第四批：`P18AW64-ARM-TANK-PPO` 入池顶掉 `PUR-DR`，附三枚被闸拒下臂的完整判决）

> ⚠ **本节的池账在提交时是错的，v2.2.12 已回补**：06:0x 我一句为假成员收尾的 `git checkout -- pool-members.tsv` 把本节的"入池 `P18AW64-ARM-TANK-PPO` + 退役 `PUR-DR`"整对回滚，而我 06:05 就提交推送了 ⇒ 那笔提交的表与文字矛盾。
> 处置见 v2.2.12 的「自伤与回补」段（**不 amend、不改历史**，按 promote 判决 / canonical 人席 / 在册报告三处权威账恢复行，再重跑退役与对账）。下面的读数与判据本身没变。

**这一版是什么**：把本夜量出的配方账落到产品上——`P18AW64-ARM-TANK-PPO`（`38b09bea7dfe3534`，hard）走完整六环入池，
**一枚包带 `armor:96 / tank:40 / proto:73` 三个不互斥缺口键**，2P `95.87% 20/20`（最差基准 70.0）‖ Arena B `+22.90` ‖ win `48.58` ‖ `hid2=64` ‖ 血统 `v=92/S1o/19681` ‖ `seatKill=0`。
顶掉的 `PUR-DR`（soft）是**四枚 0 缺口键成员里唯一"无独占键 + 非闭环包"**的那一枚 ⇒ 覆盖、闭环、独占能力**三栏都不赔**。
`N` 仍是 **40**，故 §155 两条线一格不抬（`/5=8` ‖ `armor/tank=11`）。
配方（**D-46**，本夜 5 个独立起点复现）：`母本 → armor 注入 60 步（`--teacher=pack:<母本>` ‖ `--teacher2=armor` ‖ frac 0.55）→ 6000 局 `--ecoMix=0` 通用回血 → **再 6000 局同法（不点名对手）**`。

**出厂账**（`fx-pool1206b` ‖ 40 枚 ‖ `hard 22 / soft 18`，全 40 枚报告同夹具、无残留）：
覆盖按线记（`/5=8` ‖ `armor/tank=11`）：`proto 11/40` ✔ ‖ `firestorm 10/40` ✔ ‖ `tank 9/40` ‖ `armor 7/40` ‖ `transfer 7/40` ‖ `taunt 7/40` ‖ `laserEye 7/40` ‖ `mine 6/40` ‖ `miniT 5/40` ‖ `cannon 4/40`
⇒ 相对 v2.2.10 **净增 armor +1 ‖ tank +1 ‖ proto +1，倒退键数 0**（`coverage-whatif` 现账）。
闭环 **珠 14 ‖ 天火 8 两栏不动**（这一版没有拿闭环账换覆盖账）。带均值 `hard 50.46% ‖ soft 41.93%`，带差 `8.58 → 8.53`。
阶梯四步全部 ≥2σ 且不退：`multi` 相邻差 `+2.47±0.68pt 3.6σ / +7.80±1.01pt 7.7σ` ‖ `long` `+3.33±0.89pt 3.8σ / +12.47±1.24pt 10.1σ` ‖ 2P `+3.26±1.06pt 3.1σ / +4.99±0.78pt 6.4σ`。
页面对账：`断言 104 PASS ‖ 0 FAIL` ‖ `canonical seatKill 对账通过 40 枚` ‖ `pool-add --audit` 报 `untracked=0 ‖ seatKilledAuto=0 ‖ seatUnknown=0`。

**三枚候选被闸拒下——这是本版最有用的记录**（都是"考卷干净"却被后面的闸门拦下）：
- `RINGW64-ARM-TANK-PPO`：2P **97.00 20/20**（最差 80.0）‖ Arena B +35.24 ‖ `armor:63 / tank:86 / miniT:4` ⇒ **人席否决 2 格**：long 模式 `全程刷反弹 / 攒钱+反弹 / 重火力+反弹` 三格人类原型赢到 **54.5%**（两粒 seed 同号一致，不是抽样运气）。
- `TFW64-SIX-SOFT-PPO`：2P **94.50 20/20**（最差 60.0）‖ Arena B +29.59（极差 48.84）‖ 六键 `armor:91 / tank:16 / cannon:5 / proto:77 / transfer:35 / taunt:39` ⇒ **人席否决 2 格**：同一族格子，long 反弹 35.0。
- `TFW64-FIVE-SOFT-PPO`：2P **96.88 20/20**（最差 65.0）‖ Arena B **+48.46（全批最高）** ‖ 五键 ⇒ **上槽体检两项行为阻断**：① 四面反弹墙里穿透卡零命中（激光剑/坦克/狙击/电磁炮）② 无威胁时摆架势 75% > 60%。
⇒ 三枚都**没有**用 `--invite` / `--force` 越过（白班 `P16a` 同例：考卷只是六环里的一环，行为门在它后面）。库存留在 `scratch/arms/`，`docs/artifacts/` 里的临时副本按 §24 挪走而不是删除。

**为什么"注入件"普遍栽在 long 的反弹格**（新读的机制，未验完）：三枚被拒臂的失败格**完全同一族**（`reflect` 系人类原型 × long 桌），
而同样带 `armor:96` 的 `P18AW64` 最大格只有 4.5 ⇒ 病根在**母本怕不怕反弹**，不在注入的键（`RING-PPO-P2 / P40g1` 两条线怕，`P18a` 这条线不怕）。
治法两试各成一半：**点名反弹流**（`P46b`）把 long 反弹 35.0→**18.0**、键更全（cannon 5→15）、win 39.83→46.75，但 2P 从 20/20 塌到 87.13（最差 10.0）；
**再补一剂通用**（`P47a`）long 反弹反而恶化到 **65.0** 且考卷挂 2 格。
⇒ 与 §八 同一条纪律：**"第二剂通用回血"是考卷的正解，但剂量过两剂会过冲**；点名能定向治一格，代价总在另一格（同路径第三次复现：`P41a` / `P39a` / `P46b`）。

**顺手修掉的三件工具/文档缺陷**：
1. **量具自曝**：`echo "$(date +%H:%M) … rc=$?"` 里 `$(date)` 先执行，把 `$?` 换成 date 的 0 ⇒ 本班 7 个脚本共 **18 处 `rc=` 回显全是假的**。
   暴露方式正是这一族的典型：`meas-five` 把 `⛔ 体检未过（2 项阻断）… process.exit(6)` 打成了 `promote-slot rc=0`。
   已全部改成先 `RC=$?` 再回显；判"跑没跑成"从此一律读日志正文。
2. `tools/pool-add.mjs --retire` 原先 `unlinkSync` 物理删退役件的 `skill-report/<id>.json`（**D-44**）⇒ 改为按原相对路径整体挪到仓外隔离区，挪不动就响亮 exit 3。**本版生产首跑**：`PUR-DR.json` 已自动落在 `…-artifacts-quarantine/cleanup-20261206-retire/`。
3. `defreflectgun` 原先只住考卷侧（`tools/p2-baselines.mjs`）、训练面点不到名（**D-45**）⇒ 登记进 `OPP_SPECS`，并核过 `DEFAULT_POOL_OPPS` / `EXAM_POOL`（28 席）/ `P2_NAMES`（20 基准）都是显式名单、不从它推导 ⇒ 在册判据一格没动。

## v2.2.10 — 12-06（通宵班第三批：`COMBO5K-MULTI-PPO` 一替一顶掉 `RD-PG`，一枚包同时带五个不互斥缺口键）

**这一版是什么**：把用户 12-06 那句「重点在于一个包要能够学会多个不互斥的稀有技能」第一次做成产品账。
`COMBO5K-MULTI-PPO`（`4ccdf6f8105818c9`，hard 带）来自 `TFW64-COMBO-PPO` 的两段式：**60 步 armor 注入 → 6000 局
`--ecoMix=0` 回血 → 3000 局只点名 `reflecttank` 一格收口**。一枚包同时带
`armor:86 / tank:14 / proto:90 / transfer:28 / taunt:76` 五个互不排斥的缺口键，2P `97.00% 20/20`（母本 92.4），
Arena B `+34.66`（母本 +30.46），win 47.75（−4.3 在带内），`seatKill=0`。
顶掉的 `RD-PG`（soft，`653e6bd461e6b6d9`）**不带任何缺口键也不独占能力**（`coverage-whatif --slot` 的落点账里它是"掉线=无 ‖ 独占=—"那一头），
所以这一换是**净增**：`armor 5→6 ‖ tank 7→8 ‖ proto 9→10 ‖ transfer 6→7 ‖ taunt 6→7`，只有 `firestorm 11→10` 退一格（线 8 ⇒ 削冗余不是跌破线，D-42）。
池仍是 40 枚，但带位从 `hard 20 / soft 20` 变 **`hard 21 / soft 19`** ⇒ 两条带的均值与阶梯都要重量（见下）。

**夹具换代**：`fx-pool1206a → fx-pool1206b`（真包对手 = 池表序 hard 头 4 + soft 头 1；COMBO5K 按 id 序落进 hard#3，
`DGW64-PPO` 退出夹具）。按 AGENTS §7/§8，换夹具 ⇒ 全池 Stage-1 重扫（40 枚，`--jobs=6`），旧批次读数不混进这张表。

**重扫后的池账**（`fx-pool1206b` ‖ 40 枚全过，fail=0 ‖ 按线 `/5=8`、`armor/tank=11`）：
`proto 10/8` ✔ ‖ `firestorm 10/8` ✔ ‖ `tank 8/11`（差 3）‖ `laserEye 7/8`、`taunt 7/8`、`transfer 7/8`（各差 1）‖ `mine 6/8`（差 2）‖ `miniT 5/8`（差 3）‖ `armor 6/11`（差 5）‖ `cannon 4/8`（差 4）‖ 珠闭环 14 枚 ‖ 天火闭环 8 枚。
Stage-1 均胜率 **hard 50.55% ‖ soft 41.97%**（带差 8.58pt，v2.2.9 是 9.14pt）⇒ 分级仍分得开，但 hard 带因为 `COMBO5K` 落位而**变软**了 0.59pt，这是这一换的代价账。

**在册夹具换代（D-43）**：`D234`⑥b 的池夹具 `DGW64-PPO → A6W64-MINE-PPO`——换池后随机席 14.17% 已高于该枚主体席 10.00%，公平份额锚接反 ⇒ 门红的是**夹具不该再当夹具**。
顺带把这条池账钉住：`DGW64-PPO`（0 缺口键 ‖ 无独占）是下一次换池的首选落点。

**难度阶梯复测**（`scratch/logs/ladder-v2210.log`，同 v2.2.9 那套命令；签名 `roster=40#956186e4e5b6`）：
`multi` 相邻差 **+2.73±0.65pt（4.2σ）/ +6.67±0.99pt（6.7σ）**，`long` **+3.60±0.86pt（4.2σ）/ +11.53±1.25pt（9.2σ）**，
2P（8 seed × 1000）**+5.61±0.97pt（5.8σ）/ +7.50±1.08pt（7.0σ）**，电平 `36.50 / 42.11 / 49.61`。
⇒ 四步全部 ≥2σ，阶梯不倒退。**顺带修一处账**：`diff-ladder-claims.mjs` 的 `source` 文本在 v2.2.9 引的是**另一次**跑的读数
（`+3.80±0.58`）而在册行是 `+3.53±0.65`——文本与行不同源，这一笔把文本改成本次实测并补了台阶沿革链。

**本班的三面墙（都记下来，别让下一班重撞）**：
1. **`selftest3` 腿C 挡住了本班一半的新臂**：`P35a`（`P23a`）、`P35c`（在册 `A6W64-MINE-PPO`）、`P37a2`（`DGW64-PPO` 的注入件）
   都在**训练开始前**被"解析梯度 vs 数值梯度"对账判不过拦下（`P35a` 最坏相对误差 1.05e-3 / 单参数）。门没有旁路，本班不绕。
   ⚠ 其中 `P35c` 的读数更怪：`0 个参数对账 ‖ 全扫点 π=NaN` —— 一枚**在池正常跑 2P/5P** 的包在预检里给出 NaN，
   疑点住在**量具对这枚的读法**而不是包本身，已单列为待查（不许据此说包坏了）。
2. **模板 B 目前不可外推**：同一配方、同一个注入键（armor），母本 `TFW64-COMBO-PPO` 出 20/20 的五键包，
   母本 `P18a`（自己 2P 98.50/20/20）出的产品 **2P 93.00 且最差基准 35%**。⇒ 底座自己的考卷成绩**不预测**产品成绩，只能批量试 + 严筛选。
3. **激光眼这一格（`laserEye 7`，线 8）被两头夹死**：自然载体全族栽在 `defreflectgun ≤50%`；非载体注入要么标签供给归零
   （`P34a`：6600 条标签里激光眼 **1 条**，因为这张牌要花珠而底座不攒珠），要么标签够（`P34b`：282 条）却被回血腿**洗回 0 格**。
   详见 [`docs/research/FINDING-2026-12-06-teacher-transfer-channel.md`](docs/research/FINDING-2026-12-06-teacher-transfer-channel.md) §六。

**自伤记录（AGENTS §24 对账）**：`tools/pool-add.mjs:363` 退役时用 `unlinkSync` **物理删**被退枚的 `skill-report/<id>.json`，
这与 §24「所有删除一律挪到仓外」相冲突（本文件 991ad306 那一笔就是靠仓外隔离恢复的）。本班从 `HEAD` 把 `RD-PG.json`
按原相对路径挪到 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-06-rd-pg-retire\` 留档，并把"改 `pool-add` 的退役落盘为挪仓外"记进交接（不夹在这次发布里改工具）。

## v2.2.9 — 12-06（通宵班第二批：池 37→40 枚纯加入，覆盖 `proto 5→9` 达标、`tank/mine/taunt/transfer` 各 +1）

**这一版是什么**：把 `D-40`（入池不必一对一替换）第一次用到底——**三枚同胞臂纯加入**，池从 37 枚（hard 17）变成 **40 枚（hard 20 / soft 20）**，`§155` 的 `proto` 从 6 冲到 **9/40（目标 7，已达标）**，`tank 6→7`、`mine 5→6`、`taunt 5→6`、`transfer 5→6`，**九个追踪键一格都没倒退**，珠闭环 **14** 枚与天火闭环 **8** 枚的数量不变。同时把今晚挖到的两条方法账写进册子。

- **新入池三枚**（每枚都走完 `D-38` 六环：2P 考卷 → 2P 阶梯 → Stage-1 → 6 粒 Arena B → 90210/90211 人席 → `promote --dry`；全部 `exit 0`）：
  - [`docs/artifacts/P12a2-TANK-2P.bak`](docs/artifacts/P12a2-TANK-2P.bak)（`wid=e655e1d62dbe4956`，母本 `PROTW64-ECO3-PPO`）：2P **98.38% 20/20**（母本 87.3%）‖ Arena B **+76.49**（母本 +57.90）‖ Stage-1 win 63.00%（+6.4）‖ `tank 11→18`。**诚实记账**：它把母本的 `proto` 练到只剩 **1 格**（`12→1`），所以 `proto` 那 +1 里有一票是"1/120 格的边角使用"——按 §155.1 的定义算数，但它不代表这枚包真会用 proto。
  - [`docs/artifacts/COMBO2P-TRANS-PPO.bak`](docs/artifacts/COMBO2P-TRANS-PPO.bak)（`wid=e7eda79531aa756a`，母本 `TFW64-COMBO-PPO`）：2P **98.13% 20/20** ‖ Arena B **+52.52**（母本 +30.46）‖ win 63.25%（+7.2）‖ `proto 82 / transfer 50 / taunt 60` 三键齐 ⇒ 一张票推 `proto`、`taunt 5→6`、`transfer 5→6`。
  - [`docs/artifacts/A6W64-MINE-PPO.bak`](docs/artifacts/A6W64-MINE-PPO.bak)（`wid=bbc1fcd52a91b27c`，母本 `DG-PG2-ECO-A6`）：2P **98.50% 20/20** ‖ Arena B **+99.41**（今晚最高，母本 +82.2）‖ win 68.00%（+7.8）‖ `mine 20→15` ⇒ `mine 5→6`。
  - **被门挡下的一枚**：`P16a`（`TFW64-COMBO3-PPO`）2P 也是 20/20、Arena B +64.41，但 `promote --dry` 的 **G4 行为门**判它被「珠爆发(ジ→蓄电珠→电磁炮/摄魂)」一行以 **67% > 60%** 打穿 ⇒ `pool-add` 依 §E590 拒绝自动成员，本班**不用 `--invite` 绕过行为闸**（`P21a` 那一腿正在定点修这个洞）。
- **夹具两度换代 + 全池重扫两次**（AGENTS §7/§8）：`fx-pool1203b → fx-pool1205a（37 枚）→ fx-pool1206a（40 枚）`。真包夹具是"池表 `hard[:4] + soft[:1]`"，所以**纯加入也会滚夹具**——`A6W64-MINE-PPO` 按 id 排序落到表首，把 `EXP21` 挤出了夹具名单。这条成本以前没被写下来，本次记进 `docs/MEASUREMENTS.md`。
- **难度阶梯按 40 枚重测并同步在册账**（`tools/diff-ladder-claims.mjs` 的 `sig` 已换成 `roster=40#905daede2f38 / roster=20#857593ecbeb9`）：
  - `multi` 困难 **1.5%** / 普通 **5.0%** / 简单 **11.5%** ⇒ 相邻差 `+3.53±0.65pt（5.4σ）` 与 `+6.47±1.00pt（6.5σ）`；
  - `long` **4.1% / 7.4% / 19.8%** ⇒ `+3.33±0.83pt（4.0σ）` 与 `+12.40±1.23pt（10.1σ）`；
  - `pool:2p`（8 seed × 1000 局/档） **35.91% / 41.26% / 48.59%** ⇒ `+5.35±0.95pt（5.6σ）` 与 `+7.33±0.88pt（8.3σ）`；
  - ⇒ 三族六步全部严格正序且 ≥2σ，池加了 4 枚之后"难度梯度仍成立"这句话有当场出处；`hard` Stage-1 均值 **51.14%** ‖ `soft` **42.00%**（差 9.1pt）。
- **两条方法账（都带对照，进 `docs/research/`）**：
  - [`FINDING-2026-12-06-teacher-transfer-channel.md`](docs/research/FINDING-2026-12-06-teacher-transfer-channel.md)：**教师迁移能把零先验键 20 秒打进策略（`armor 0→92~120` 格）**，但纯克隆把 Arena B 打到 **−47 ~ −110pt**；对照臂 `P6d`（只去注入通道）Arena B +23.04 ≈ 母本 +19.52 ⇒ **管线近乎恒等，损失全在注入通道**。这条把 11-30 的"蒸馏全负"改写成"通道有效、缺 RL 回血"，并按 §155.3 把教师线归到 coldstart/教师那一档而不是载体路径。
  - [`FINDING-2026-12-06-sibling-arms-and-closure.md`](docs/research/FINDING-2026-12-06-sibling-arms-and-closure.md)：**同胞臂（母本留在池里再训一枚）是覆盖率最便宜的一票**——37 枚池里"顶掉不掉线"的槽位只剩 2 个，而同胞臂不受这个上限；以及 **2P 收口一轮只该治 ≤2 个挂科格**（`P15b` 点 4 格 ⇒ `beadburst` 从 45 掉到 23；`P16a` 只点 2 格 ⇒ 直接 20/20）。
- **两处自记的账（不掩盖）**：
  1. **并行动作把行弄丢过**：01:33 与 01:37 两条 `pool-add` 链并行跑，后一条在 01:37 就 `loadMap()`、01:47 才写回，把前一条 01:41 写进 `pool-members.tsv` 的 `A6W64-MINE-PPO` 行覆盖掉了；同一对竞争还吃掉它在 `pool-seat-90210.tsv` 的两行人席。**读改写没有锁** ⇒ 已按 `pool-history.tsv` 与 `promote.tsv` 的 `pass` 记录补回该行并把 `seatKill` 从 `-1` 修正为复算值 `0`。教训：**入池链必须串行**，已写进 `docs/research/LIVE-LINES.md` 与 memory。
  2. 给新点传的 `--ver` 必须是 `1.8|2.0`（页面按 `ver==='2.0'?'2.0':'1.8'` 分桶），`2.2.8` 这种写法会把整表版本投影的索引错位、页内自检 103/1；记在 `v2.2.8` 段与 `measure-point` 的 `add-point` 契约里。
- **版本与缓存戳**：`v2.2.8 → v2.2.9`，`index.html` 全量 `?v=epirus228 → epirus229`；`README.md` 的池规模/覆盖/阶梯三处数字同步。
- **验证（都不是整轮，AGENTS §9）**：`rebuild-map` 页内自检 **104 PASS / 0 FAIL** ‖ `check-canonical-seat` **40 枚 × 1 对** ‖ `pool-add --audit` `members=40 untracked=0 dupWid=0 untestedAuto=0 seatUnknown=0 bad=[]` ‖ `probe-pool` 池形态全同座 **0/840**（两模式）‖ `build-pool-bundle --split` 40 分片 ‖ 定向门 `ship-pool 1/1 ‖ meta-repo 13/13 ‖ meta-lint 3/3 ‖ ship-promote 19/19 ‖ ship-artifact 1/1 ‖ ship-feas 10/10 ‖ ui-contract 8/8` ‖ `selftest2 38/38` ‖ `knobs --check` 暗键 0。**未跑** `--group=engine` 整轮。

## v2.2.8 — 12-06（12-05 通宵班：池 36→37（`EXP2` 一替一 ‖ `EXP21` 纯加入）‖ 教师迁移通道打通 ‖ 入池裁量转常态）

**这一版是什么**：把白班交下来的两枚满配候选真正落进冠军池，并把"入池"这件事从逐枚点名改成按四条判据自证执行（`D-39`/`D-40`）。池从 **36 枚（hard 16 / soft 20）** 变成 **37 枚（hard 17 / soft 20）**，`§155` 的 `proto` 覆盖 **5→6（目标 7）**，其余目标键一格不掉，珠/天火闭环枚数 **14 / 8 不变**，两条难度阶梯当场复测仍是 **6.7σ / 6.9σ 严格正序**。顺带挖出一条通路与一批负结果：`--teacher=<技能脚本>` 的蒸馏能在**零先验**载体上把目标键从 0 格打到 119 格（18 秒），但同一手会把学生原有的稀有键清零——这正好是后续提高跨包覆盖率该走的路，只是锚还没配好。

- **入池两枚（均走完整链：`promote-champion2p --dry` → 6 粒 `arena-noise-floor` → `pool-skill-report --stage=1` → 两 seed 人席 → `promote-champion --dry` → `measure-point --bake` → `pool-add`，AGENTS §20）**：
  - [`docs/artifacts/EXP2-JNDR64-RING.bak`](docs/artifacts/EXP2-JNDR64-RING.bak)（`wid=f03a21278fda77a7`，`hid2=64`）**一替一退役 `JN-DR`**：`JN-DR` 无损扩容后 `--shapeKey=ring:0.14 --shapeModes=long` 6000 局。Stage-1 **56.08%**（母本 49.83%）· `ring 28→56`、`bigT 21→47`、`drain 13→25` 且**保住 `miniT:2`**（`§155` 键位不变）‖ Arena B 6 粒中位 **+46.15pt**（母本 +37.43，极差 27.35 vs 33.39）‖ 2P 考卷 **98.00% 20/20**（母本 99.25%，最差格 77.5% vs 90.0%——这一格是唯一倒退，其余 16 格持平或更好）‖ `promote --dry` **rc=0**（五道全过，G4 最克格 0.7%、G5 0%）‖ 90210/90211 人席最大格 **2.0%** ⇒ `seatKill=0`。
  - [`docs/artifacts/EXP21-PROTH2-THREAT-2P.bak`](docs/artifacts/EXP21-PROTH2-THREAT-2P.bak)（`wid=9fe3a6d4bb4903de`）**纯加入 hard**（不替任何人）：`PROTW64-H2-SOFT` 的两段式（`proto#threat` 先有后大 + 2P 收口）。Stage-1 **56.58%**（母本 48.67%）· **`proto 13→88`** ⇒ 池 `proto` 5→6 ‖ Arena B **+53.11pt**（母本 +37.38）‖ 2P **97.88% 20/20**（最差格 82.5%）‖ `promote --dry` **rc=0**（`场B 清场 0.03` 那格打在"只记录"集合里，不阻断）‖ `seatKill=0`。
  - **为什么留母本**：池固定枚数下覆盖净增只能靠顶掉"不独占目标键"的成员；用户 23:2x 放宽为可纯加入 ⇒ 顶替归零、闭环账不受影响。**代价说清楚**：`EXP21` 与 `PROTW64-H2-SOFT` 同族，`proto` 那一格增量里有"两枚相近的包都会用 proto"的成分（抽签概率真的上升，但行为多样性没有）。要收回去就把落点改成顶 `DGW64-PPO`（0 目标键，但赔一枚珠闭环包）。
- **入池判据从"逐枚点名"转成"四条自证"**（[`DECISIONS.md`](docs/research/DECISIONS.md) `D-39` / `D-40`）：① `§155` 各目标键包数不倒退 ② 5P/2P 考卷不倒退 ③ 至少一面相对被替包有优势 ④ 绝对强度不设门槛但阶梯必须仍单调；动作形态放开为一替一 / 纯加入 / 一换二 / 重划强弱带。
- **两台新量具（一次性，落在 `docs/research/evidence-2026-12-05-nightprep/`）**：
  - [`coverage-whatif.mjs`](docs/research/evidence-2026-12-05-nightprep/coverage-whatif.mjs)：换包前后的池覆盖 what-if，目标值**从 `docs/METHODOLOGY.md` §155.2 现读**（不在脚本里抄第二份配额，解析不到就响亮退出），另给 `--evictable`（谁独占哪个键）与 `--slot`（顶掉每枚的代价：掉线键 / 独占键 / 珠火闭环 / Arena B / 2P）。**用它算出的结构性事实：全池没有任何一枚独占目标键，而"零代价可顶"的槽位只有 `RD-PG` / `DGW64-PPO` / `RING-PPO-P2` 三枚。**
  - [`seat-append.mjs`](docs/research/evidence-2026-12-05-nightprep/seat-append.mjs)：把候选的人席读数并进 canonical 批表（`probe-human-seat` 只印不写；11-27 那版把标签硬抄了一遍）。标签从**表头取**，缺格就拒绝写半行；同 `(id,mode,seed0)` 键**覆盖不追加**（`ship-pool` 腿⑧ 的 ⑧b）。写前用 `--verify` 在 `DGW64-PPO` 上复算并与在册行逐格对账 ⇒ **≤0.05 全过**，`和棋均值` 逐字相同 ⇒ 尺没漂。
- **夹具随之换代并全池重扫**：`pool-skill-report` 的真包夹具 = 池表 `hard[:4] + soft[:1]`，池一改就换内容 ⇒ `fixtures.tsv` 从 `fx-pool1203b` bump 到 **`fx-pool1205a`**，并按 §7/§8 重扫全池 37 枚 Stage-1/2（新读数是新批次，不与旧夹具混表）。重扫后的账：`armor 5 / tank 6 / cannon 4 / proto 6 / miniT 5 / mine 5 / transfer 5 / taunt 5 / laserEye 7 / firestorm 10`，珠闭环 **14** 枚、天火闭环 **8** 枚，`hard` Stage-1 均值 **51.80%** ‖ `soft` **43.25%**。
- **今晚的训练读数账（判线跑前写在 [`PREREG-2026-12-05-overnight-n1p2.md`](docs/research/PREREG-2026-12-05-overnight-n1p2.md)，含负结果）**：
  - **`P2a-PGW64C3-ARMOR` 判负**：想在 `PGW64-FIRE-C3-PPO`（已有 `armor:2`）上拉 `armor`，结果 **`armor 2→0`**（母本唯一的目标键练没了）、`tank 0→1`。win 反而涨（46.75→50.67%）⇒ 又是一次"强度涨了、覆盖塌了"，不入池。
  - **`P2b/P2c/P2d` 覆盖与强度都涨、2P 全挂**：`P2b`（`PROTW64-X1-SOFT2` 底座）`proto 16→68`、Arena B **+60.96pt**（+32.9 相对母本）但 2P **75.50%/最差 0%**（母本 18/20）；`P2c` `transfer` 无变化、win +10.75pt、2P 88.88%/0；`P2d` `tank 19→36`+`armor 6→12`、珠闭环 **39%→57%（跨过 50% 线）**、2P 88.38%/0。
  - **`P3` 抛光（EXP21 同款 `ecoMix=0.25 + anchorKlW=0.06 + klCand=0.04 + 点名桌形`）救不回来**：四枚 2P 仍 **77.6%~88.1%、最差格 0%**，且 `P3b` 把 `transfer 7→4` 洗掉。镜像对照 `P3d`（唯一差别 `--ecoMix=0`）Arena B **68.71pt** 是全场最高、spread 19.31 最窄 ⇒ 再次支持"抛光阶段别让 eco 分支吃掉固定天敌"（机制见 `ppo-worker.mjs` 的 `continue`，`docs/MEASUREMENTS.md` §7.11）。
  - **`P4` 教师迁移（新通路）**：`--teacher=armor` 蒸馏到零先验学生 `FS2-LE26`（`--noise=0.05` 活扩容件），60 步/300 组 18.6 秒 ⇒ **`armor 0→119` 格**，代价 **`laserEye 53→0`、`firestorm 29→1`**。这条推翻 11-30"蒸馏全负"的口径适用范围——那批的起点是 `--noise=0` 死容量件（memory「widen-pack --noise=0 是死容量」），不是通路本身。P4a~P4d 的"自教师锚 + 注入份额"扫描在收读数。
- **版本与缓存戳**：`index.html` 程序版本 `v2.2.7 → v2.2.8`、全量 `?v=epirus227 → epirus228`（含 `js/pool-manifest.js?v=p1128a → epirus228`——这个戳从 v2.1.15 起再没跟着池换过，池一改清单就是新内容，属实际缓存隐患）；`README.md` 当前版本同步。
- **验证（都不是整轮，AGENTS §9）**：`rebuild-map` 页内自检 **104 PASS / 0 FAIL** ‖ `check-lineage` `LINEAGE_CHECK_OK 2.0 rows=283` ‖ `pool-add --audit` ‖ `check-canonical-seat` **37 枚 × 1 对** ‖ `probe-diff-ladder --pool=1`（`multi` 相邻差 +3.93±0.58 = 6.7σ、+6.80±0.99 = 6.9σ）‖ `build-pool-bundle --split` 37 分片 ‖ 定向门 `meta-repo` / `meta-lint` / `ship-pool` / `ship-promote` / `probe-instruments` / `selftest2`。**未跑** `--group=engine` 整轮。
  - **两处自记的账**：① `measure-point.mjs` 在 `add-point` 写入后构建失败时**仍然 exit 0**（`⛔ add-point 写入后构建失败` 只打印不传递退出码）⇒ 这是 AGENTS §3 的违例，本班是被 `check-lineage` 二次抓到的，待修。② 我给新点传的 `--ver=2.2.8` 是**不存在的取值**（`add-point` 契约只认 `1.8|2.0`，页面按 `ver==='2.0'?'2.0':'1.8'` 分桶）⇒ 落到 1.8 桶却没有 1.8 fit，把整表投影索引错位、页内自检 103/1。已改回 `2.0` 并补齐 `registry.tsv` 的 `wid/metaSeed/parent*` 列（第一笔失败被咽掉时只写了一半）。

## v2.2.7 — 12-04（proto 覆盖回补 Batch 1 + 训练先制奖清理）

**这一版是什么**：结合昨晚 `7d9f2fa8` 失败复盘清理 `ppo-worker.mjs` 已证否的「`oppBead` 常驻 `proto` 先制奖」并为过载炮第 3 轮前摇（`cannonCount % 3 === 2`）补入 `PROTO` 解锁门控；从自带对应先验的 `hid2=64` 扩容母本训练并验证 4 枚 PPO 新包入池，在保持 **36 枚（`hard 16 / soft 20`）** 且 `soft` 均值不变硬的前提下把 `proto` 覆盖恢复到 **`5/36`**（总出手 `3675`）并让 `laserEye` 达到 **`7/36`（≥1/5 目标）**，同步版本与缓存戳至 `v2.2.7` / `?v=epirus227`。

- **训练管线清理**（[`training/proto2/ppo-worker.mjs`](training/proto2/ppo-worker.mjs)）：
  - 移除 `7d9f2fa8` 遗留的无条件 `ds[ai].oppBead && PROTO -> +0.5*payoffW` 常驻奖，保留真实 `blocked / reflect / curseBlock` 事后收益与 `proto#threat` / `proto#quiet` 上下文塑形。
  - `--unlock=proto` 新增 `cannonCount % 3 === 2`（过载炮第 3 轮穿透前摇）探索触发。
- **4 枚 `hid2=64` PPO 入池替换 4 枚旧包**（[`docs/artifacts/`](docs/artifacts/)、[`champion-map/data/page/pool-members.tsv`](champion-map/data/page/pool-members.tsv)）：
  - `hard` 新入 1 枚：`PROTW64-ECO3-PPO.bak`（替 `PROTW64-ECO`，`Arena B +57.90pt`，`S1 win=60.33%`，`proto:12(81) / tank:11(78) / holo:16 / jinshield:8 / railgun:2`，`G4=2.3%/2.7%`，`G5=0%/0%`，`seatKill=0`）。
  - `soft` 新入 3 枚（均无战功膨胀）：`PROTW64-X1-SOFT2.bak`（替 `PROTO-X1-S600`，`Arena B +28.08pt`，`S1 win=44.42%`，`proto:16(235) / railgun:7(46)`，花珠 `46/54`）、`PROTW64-H2-SOFT.bak`（替冗余 `TA-S1`，`Arena B +37.38pt`，`S1 win=48.67%`，`proto:13(293) / holo:20 / drain:17`）、`LES2-PROTO-SOFT.bak`（替冗余 `PUR-H1-S600`，`Arena B +38.09pt`，`S1 win=45.08%`，`laserEye:18(636) / firestorm:6 / proto:2(24)`，珠 `70.8%` / 天火 `62%` 双闭环）。
  - 覆盖率与阶梯核验：`proto 3→5`、`laserEye 6→7`（达 `1/5` 线）、`firestorm 9→10`；`hard` Stage 1 均胜率 `52.19% → 52.53%`，`soft` `44.03% → 44.07%`。`1500g` 阶梯：`multi` `0.7% / 4.5% / 11.5%`（`+3.80±0.58pt 6.6σ` / `+7.00±0.98pt 7.1σ`），`long` `3.2% / 7.2% / 19.8%`（`+4.00±0.79pt 5.0σ` / `+12.60±1.18pt 10.7σ`）。

### 同日审计修复（12-04 午后 · 不改规则语义，只补"降级不许静默"与文档对齐）

**这一批是什么**：一轮只读审计（规则引擎 vs 裁定文档 / 电脑对战链路 / UI 与工程面）后修的**口径与兜底诚实性**问题。
规则语义本身没动（回合上限、金刚盾干扰狙击、藤甲 R58 等仍按现行裁定），改的是"静默降级"与"文档说谎"。

- **6–8 人桌池失效不再静默拿 v7 单包**（[`js/ui/ui.js`](js/ui/ui.js)）：`champForSeat` 的"池整体不生效"分支原先**没有** `V7_MAX_PLAYERS` 守卫
  （同函数"成员解不开"那条有），而 `localPackGen()` 只锁本机包 ⇒ 6–8 人桌会拿到内置 v7 单包（`OPP_SLOTS=4` 截断）且 UI 仍显示所选难度档。
  新增 `v7BlockedOnPoolOff(plan, n)` 一处判定，`champForSeat`（决策）与 `aiInfo`（回显）共用；本机 2.0 包不受此限。
- **池成员加载失败整枚出局**（[`js/ui/ui.js`](js/ui/ui.js)）：新增 `markPoolMemberBad(id)`，失败成员从 `POOL.members` 里剔除
  （此前只记进 `POOL.bad` 却仍会被抽中、那一席随后回落单包）—— 契约 §4 第 3 行"整枚出局并打印 id"至此真的成立。
- **2P 桌掺不动脚本席不再静默**（[`js/pool-draw.js`](js/pool-draw.js)）：`scriptSeats` 在 `ks <= 0` 时改回带 `note`
  （与不传 `p` 的那条同款措辞），契约 §3.8"推导出 `seats=0` 并在标签里说出来"至此成立；`pv === 0`（声明关掉）仍保持无 note。
- **`aiInfo()` 回显的 ε 改成这一桌实际注入的那一个**（[`js/ui/ui.js`](js/ui/ui.js)）：原先报档位表字面 `eps`，
  2P 困难档字面 0.1 而实际 0（`tierEpsAt` 读 `eps2`）。可见文案（`tierEpsLabel`）早就对，这一格跟上。
- **文档对齐**（不改代码）：`docs/RULES-NP.md` N17 补"绕过全部架势 + 不引爆地雷 + 无来源"的实现口径（与 N15/N16 同款，此前只有 N17 没有）；
  `docs/RULES-2P.md` R24 注记的推理订正（2 人局天火引爆 3 枚符咒**能**到 3，实测 3 条 `blocked`；因无来源不反，结论不变、理由错）；
  R13 收紧为"金刚盾只看**声明**指向狙击手，与它 50% 判定结果无关"；回合上限补实测口径（`>=` 判据 ⇒ 实际最多打 59 / 139 回合）；
  `docs/POOL-CONTRACT.md` §3.8 的 sparring 掺席由 `p=0.7/seats=2` 改成代码真源 `p=0.35/seats=1`，并记下由此产生的 `st:toolkit` 死配置
  （`compose` 的脚本席 id 取 `sids[made % len]` 且 `made` 从 0 起 ⇒ `seats=1` 只会用到 `st:mix`；要改回 2 席会动 `sigOf` ⇒ 须重跑阶梯）。
- **门禁去无牙**（[`tools/gates/engine-fuzz.mjs`](tools/gates/engine-fuzz.mjs)）：D98 末两条原先钉 `resolve.js` 的源码字符串、
  其中一条还带 `||`（`noMine: true` 在 resolve.js 出现 5 处且与主张无关 ⇒ 恒真）⇒ 改成**行为级**断言（真跑一局收缩 + 一局地雷，核 `reason` / `source`）。
  [`tools/gates/engine-rules.mjs`](tools/gates/engine-rules.mjs) N6 门标题由"受 1 电伤"改成"受 2 电伤"（它自己的断言与 N6 文档都是 2）。
  ⚠ D126 ⑤ 那条析取式源码钉**不是**无牙（`if (p.infiniteEnergy) {` 在 `state.js` 里确实不存在，第一支是"不许回来"的正当断言），未改。
- **测试覆盖补洞**（[`tests/spec.js`](tests/spec.js)、[`tools/smoke.mjs`](tools/smoke.mjs)）：
  ① 原"Fuzz 500 随机对局"其实只有 2 人（`game('multi')` 不传人数 ⇒ `createState` 默认 `N=2`，且只 `pick(0); pick(1)`）—— 标题改诚实，
  并新增 **2–8 人各 40 局、显式随机目标 + `target2`** 的 N 人 fuzz（覆盖多人专用三张 / 狙击干扰 / 聚光炮 / 反复横跳 / 合二为一 / 多席地雷链 / 避雷针均分）；
  ② 新增**吸血鬼公爵触发路径**用例（`vampHeal >= 3` ⇒ `vampire=true`，此后每次摄魂回 2 血）—— 此前全仓零行为级守门（`engine-rules` N18 是手工挂 `vampire=true`）；
  ③ smoke 新增 **6 / 7 人桌**（建局席位数 + 池供 N−1 席 + 回合推进）—— 此前这两个人数**没有任何浏览器回归**。
- **`js/train/bots.js` 注释去过期数字**：sparring/hard 两档 note 里写死的 soft"16 枚"/hard"9 枚"改成"读 `js/pool-manifest.js` 的 `tiers`"
  （池每换一次就漂）；并订正"门 D227④d … 等裁 #29"那句 —— **该门号已从注册里移除**（`--only=D227` 匹配 0 条），
  阶梯"分得开"的判据现由 `ship-pool.mjs` 的 D234 ⑮ 腿承接且当前绿。

本批实测（定向组，**不是整轮**）：`spec 103/103`（101 + 2 条新用例）· `smoke OK`（含新增 6/7 人）· `np-test --part=meta-repo 13/13` ·
`--part=ui-contract 8/8` · `--part=engine-fuzz 13/13` · `--part=engine-rules 63/63` · `--part=ship-pool 1/1`。规则指纹未变（`6330a28a`）——
本批刻意不碰 `js/core/*`；引擎侧那几条（藤甲 desc 过期、`maxRounds: 0` 被 `||` 吞、非法 modeKey 静默退化）会改指纹，另起一笔并按规矩重烘。

### 同日审计修复 · 第二批（12-04 午后 · 引擎侧静默兜底 + 规则指纹补漏 + 按规矩重烘）

**这一批是什么**：把上一批刻意留下的引擎侧四条做掉。**四条在可达输入上逐位不变**（所以读数全部有效），
但它们各自都是"该有而没有时静默变成别的"——仓规第 3 条明令禁止的形状。

- **藤甲卡面/规则文案对齐 R58**（[`js/core/rules.js`](js/core/rules.js)）：desc 原写"使其下回合受火焰伤害+1"（R22 旧口径），
  引擎按 **R58** 是"贴上当回合就生效 + 下回合继续，第三回合起失效"。这段 desc 经 `skill-tip.js` / `rules-panel.js` 原样渲染到
  悬停提示与「规则说明」表 ⇒ 玩家读到的规则与实际结算不符（`js/ui/guide.js` 的克制表写"2 回合"反而是对的 —— 同一份规则三处两个答案）。
- **`maxRounds: 0` 不再被 `||` 静默吞成 60**（[`js/core/resolve.js`](js/core/resolve.js)）：改 `!= null`。
  同款 bug 在 `state.js` 的 `drainHpMax` 已用 `!= null` 修过并留了注释 —— 修了一处、漏了一处。
  ⚠ **回合上限的差一没有改**：`state.round >= maxRounds` 配 `startTurn` 先加 1 ⇒ 实际最多打 59 / 139 回合；
  按"规则本身没问题、文档没对上"的口径，这一处是**改文档**（上一批已补实测口径），不是改行为。
  要真打满 60 回合只需把 `>=` 改成 `>`（一个字符）—— 那是规则改动，须重跑线上冠军考卷。
- **未知 `modeKey` 与缺 `rng` 改 fail-fast**（[`js/core/state.js`](js/core/state.js)）：
  ① `modeKey` 省略（null/undefined）仍取 `MODE_DEFAULT`（那是契约缺省值）；**给了却不认识**现在抛错 ——
  旧实现把它静默退化成 `multi` 却把错值留在 `state.modeKey` 里，而 `js/train/policy2.js` 用它索引 modeBias 段（实测 `createState('__nope__')` ⇒ mode 是 multi、modeKey 是 `'__nope__'`）；
  ② `rng` 改为必传（漏传原先静默变 `Math.random` ⇒ 复盘/训练链不可复现且无提示）。全仓 320 处调用点只有 1 处漏传（`engine-rules.mjs` 那一行已补上显式 rng）。
- **规则指纹纳入 `js/train/policy2.js`**（[`tools/rules-fingerprint.mjs`](tools/rules-fingerprint.mjs)）：
  现役 36 枚池包全是 `v:92 / obs6`，输入特征由 policy2 定义，而它此前**不在**指纹里。实证：提交 `e840ee0b` 改了 policy2.js 44 行
  （obs6.5 tacBias 段），指纹前后同为 `c61298e6` ⇒ 全部在册读数一个都没被判过期 —— 正是该文件开头记的那次事故
  （v1.5.4：改一个字段、5P 冠军考卷 38.0%→15.0% 无人发现）的同款形状。指纹因此从 `6330a28a` 变为 **`c2643d38`**。
- **按规矩重烘**（指纹变了 ⇒ D16 会红，且不能靠改字符串过关）：
  ① 2P 线上包用 `tools/promote-champion2p.mjs` 实测重记（20 基准 × 40 局：**98.25% / 最差 80.00%**，与在册一致；权重逐字节未动）；
  ② 3P 线上包跑 `tools/eval-5p.mjs 40 5 77000`：**`[冠军] 1st=55.2%`**，与在册 `0.552` 一致 ⇒ 重记指纹 + `examAt` 并追加 `fingerprintRefresh`；
  ③ 36 份池技能报告 `pool-skill-report.mjs --stage=1 --all-pool` 全量重测（36/36，fail=0）+ `--bake` 重烘 `champion-map/skill-report.html`。
  **读数逐格未变**（每份只动了 `rulesFingerprint` / `measuredAt` / `stageSec` 三行）⇒ 行为等价这一说法是被重测证过的，不是断言。
- ⚠ **审过但没改的两条**（避免为"形态统一"去动热路径）：`resolve.js` 的 `ea.phase || 1`（镜面动作的 phase 来自被复制者，实测恒有值；
  改成 fail-fast 有在未走全的镜像链上崩局的风险）与 `R.byKey[l.key].cost || 0`（`cost` 为 `null` 是"非固定费用"的契约表示，按 0 计是**契约缺省值**而非吞错）。

本批实测（定向组，**不是整轮**）：`spec 103/103` · `smoke OK` · `battle OK` · `map OK` · `np-test --part=engine-rules 63/63` ·
`--part=engine-fuzz 13/13` · `--part=ship-promote 19/19`（含 D16）· `--part=meta-lint 3/3`。规则指纹 `6330a28a → c2643d38`。

### 同日审计修复 · 第三批（12-04 午后 · 仓库卫生 / 缓存戳三处漂移 / 兜底包说真话）

- **清单缓存戳三处漂移**（`js/pool-manifest.js` 记 `p1122c` ‖ `index.html` 的 `?v=p1128a` ‖ `pages.yml` 的 `--ver=p1127a`）：
  `?v=` 是清单的缓存戳 —— 清单内容变了而它不变，浏览器就拿旧清单（id/wid 与新分片对不上 ⇒ loader 响亮回退整表）。
  `pages.yml` 改为 `--ver=p1128a`（与 `index.html` 一致），并在 `tools/build-pool-bundle.mjs` 加**响亮检查**：
  显式传 `--ver` 时必须等于 `index.html` 的 `?v=`，不等就 exit 2（实测错值 exit 2、对值 exit 0）。未传 `--ver` 不判，本地随手重烘不受绑。
- **兜底单包说真话**：两个内置兜底包（`js/bundled-champion.js` / `-3p.js`）都是 `v:7 / f:213 / 5689` 参数，
  而现役池 36 枚全是 `v:92 / S1o / obs6`（19681 参数）—— **落后一代**；且它们的生成器 `tools/train-best.mjs` / `train-3p.mjs`
  **已不在仓里 ⇒ 无法重烘**。文件头补记这两条；页面在用到内置兜底时把"内置 v7 兜底包：落后现役池一代"印进对手标签（降级不许静默）。
- **`seatKill` / `invited` / `promoteVerdict` 的消费者写清楚**（`docs/POOL-CONTRACT.md`）：这三列是**进池体检与溯源列**，
  消费者是 `pool-add` / `pool-screen` / `D234` 的 ③⑧ 腿，**页面装配一行都不读**。这不是漏接：产品里"包"只可能出现在电脑席
  （人类席是人出招），所以"某枚只许当对手、不许当玩家席"在产品面没有对应物 —— README 里 `TK-FIELD-H2` 的"仅作对手使用"
  指的是**训练侧**的用途划分（只进对手名册、不作待提升候选）。
- **仓库卫生（按 AGENTS §24 先对账 `champion-map/data/registry.tsv` 再动）**：
  ① `js/pool-packs/` 磁盘 40 枚 vs 清单 36 枚 —— 4 枚退役分片（`PROTO-X1-S600` / `PROTW64-ECO` / `PUR-H1-S600` / `TA-S1`）
     在 registry 里登记的是 `docs/artifacts/<id>.bak`（在册有主，**不是**这些分片）⇒ 按 §24 **挪到仓外隔离目录**
     `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-04\js\pool-packs\`（不 `rmSync`）。现 `pool-packs` 36 枚 = 清单 36 枚。
  ② `scratch/` 在 `.gitignore:170` 里却仍有 **29 个文件被跟踪** —— 对账后分成两类：
     **3 个是在册产物**（`scratch/arms/GD16m-D1.bak` / `KD-V7.bak` / `KDFULL2.bak`，registry 里有主）⇒ **保持跟踪**；
     其余 **26 个无主**（含 `dump-dsh-all.py` / `pull-qmsg.py` / `pids.ps1` 等 DSH/Qoder 工具脚本，与本项目无关）⇒ `git rm --cached`
     取消跟踪（**文件全部留在磁盘上**，20 个 .py/.mjs 仍在）。
  ⚠ 留下一条**已知矛盾**（没动，因为动它要么删在册产物、要么改 `.gitignore` 语义）：`.gitignore` 的 `scratch/` 是目录级忽略，
  而 3 个在册产物住在 `scratch/arms/` —— git 无法在忽略目录里再纳入文件，它们只是"在规则生效前被加进来所以仍被跟踪"。
  谁跑 `git rm -r --cached scratch` 或 `git clean -x` 都会把这 3 枚在册产物从 git 里摘掉。

本批实测（定向组，**不是整轮**）：`np-test --part=ship-pool 1/1` · `--part=ui-contract 8/8` · `--part=ship-promote 19/19` ·
`build-pool-bundle --split --ver=错值` exit 2 / `--ver=对值` exit 0。规则指纹未变（`c2643d38`）。

### 同日审计修复 · 第四批（12-04 午后 · 2P 阶梯读数入在册账 + 签名补 `eps2`）

**这一批是什么**：审计指出"README 引用的 2P 阶梯读数在仓内无任何 claim 绑定，且 `sigOf` 不含 `eps2` ⇒ 改 2P 剂量不会让在册账失效"。
按用户"2P 不搞专用带、但 2P 考卷/训练可以研究"的口径，**只做口径与记账**，不动池与带。

- **签名补 `eps2`**（[`tools/diff-ladder-claims.mjs`](tools/diff-ladder-claims.mjs)）：此前 `eps2` 被排除（理由是"这张账量的是 5 人桌"），
  于是 2026-12-03 给 `lv:hard` 加 `eps2: 0`（2P 困难全贪心）时**在册账一个都没过期**，而 README 引用的 2P 读数正是那一笔量的。
  现在 `sigOf` 每档带 `eps2`（无则 `-`），2P 读数与 5P 同受签名保护。签名串因此变化（`lv:hard` 那段多了 `:0`）。
- **新增 `pool:2p` 列族**（AGENTS §8「新尺 = 新列族」；人数不同 ⇒ 分母不同，**不并进 `pool:multi`**）并**现场重测**：
  `node tools/probe-diff-ladder.mjs --tiers=lv:hard,lv:regular,lv:sparring --n=2 --mode=multi --pool=1 --surrogate=rule --pairs=1 --games=1000 --seed=77000..77007`
  （逐个 seed 跑，SE 取跨 seed 的 SD/√8）⇒ **困难 38.14% ‖ 普通 42.08% ‖ 简单 48.59%**；
  相邻差 **困难→普通 +3.94±1.07pt（3.67σ）‖ 普通→简单 +6.51±1.04pt（6.27σ）**，**两步都分得开**（D234 ⑮ 的 sep/σ 自洽腿核过）。
- **读数变化（值得注意）**：与 `docs/research/FINDING-2026-12-03-2p-ladder-post-standard.md` 那组（38.71 / 45.31 / 52.80）**不可直接比** ——
  那组是在**换池之前**（4 枚新包入池前）量的，本组是当前 36 枚池。**困难↔普通的台阶由 6.60pt 缩到 3.94pt**（仍 ≥2σ），普通↔简单 7.49 → 6.51pt。
  也就是说这一轮换池把 2P 的"困难 vs 普通"差距压小了约 40%，但没有压到分不开。
- README 的 2P 阶梯读数与口径说明同步更新（原来只写数字、没写"替身是模型不是真人 / 绝对电平不是配对差"）。

本批实测（定向组，**不是整轮**）：`np-test --part=ship-pool 1/1`（含 ⑮ 签名一致 + `pool:2p` 两行 sep/σ 自洽）。规则指纹未变（`c2643d38`）。

### 同日 · 回合上限差一修掉（12-04 午后 · 用户裁定改判据 · 真规则改动）

**改了什么**：`resolve.js` 的终局判据 `state.round >= maxRounds` → `state.round > maxRounds`。
病：`startTurn` 先把 `round` 加 1 再判 ⇒ `>=` 让"第 60 回合"根本打不到，**文档写"上限 60 / 140"而实际只打 59 / 139 回合**。
现在 `multi` 真打满 60 回合、`long` 真打满 140 回合（实测：打完 60 / 140 回合，终局时 `state.round` = 上限 + 1）。
正常对局走不到这条上限（45 / 100 回合的终局收缩先到），只有把「终局收缩」设成 0 时才真的生效 —— 所以这是一条**潜伏的差一**，不是手感问题。

- **文档先改**（AGENTS「改规则先改文档再改代码」）：`docs/RULES-2P.md` §1 与 `docs/RULES-NP.md` N26 的回合上限条目改写成新口径，
  并把上一批那两句"实际最多打 59 / 139 回合"换成"能真打满 60 / 140 回合 + 修前是 `>=` 只打 59 / 139"。
- **门与用例跟着改语义**（旧断言钉的是旧语义，不改就假红）：
  `engine-fuzz` N10c 的两格终局改用 `MAX_ROUNDS + 1`，并**各补一格反对照**（`round == 上限` 不许判终局 —— 这格就是原 bug 的形状）；
  D3 的 `long 140` / `multi 60` 终局格同样改成 `+1` 并补反对照；`fuzz` 的 `st.round <= MAX_ROUNDS` 放宽到 `+1`（打满时 `state.round` 就是上限 + 1）；
  D57 的"打满上限"计数 `>=` → `>`。
  `tests/spec.js` 新增「R1 回合上限 60 ⇒ 实际能打满 60 回合（不是 59）」用例（关掉终局收缩 + 血量拉高，让上限真的生效）—— 这条用例在修前会红。
- **按规矩重烘**（指纹 `c2643d38 → 2c3a6ca8`）：2P 包 `promote-champion2p` 实测重记（**98.25% / 最差 80.00%**，与在册一致）；
  3P 包 `eval-5p 40 局 seed 77000` 得 **`[冠军] 1st=55.2%`**（与在册 `0.552` 一致）⇒ 重记指纹并追加 `fingerprintRefresh`；
  36 份池技能报告全量重测（36/36 fail=0）+ 重烘 `skill-report.html`，**读数逐格未变**（每份只动 `rulesFingerprint` / `measuredAt` / `stageSec`）。
- **在册阶梯账全部复测，均逐字不变**（所以不用改账）：5P `multi` `0.67 / 4.47 / 11.47`（在册 `0.7 / 4.5 / 11.5`）‖
  5P `long` `3.2 / 7.2 / 19.8` ‖ 2P `pool:2p` `38.14 / 42.08 / 48.59`、相邻差 `+3.94±1.07` / `+6.51±1.04`。
  原因与预期一致：上限在 45 / 100 回合的终局收缩之后，正常对局里根本不绑定。

本批实测（定向组，**不是整轮**）：`spec 104/104`（103 + 1 条新用例）· `engine-fuzz 13/13` · `engine-rules 63/63` ·
`ship-promote 19/19`（含 D16）· `meta-repo 13/13`。规则指纹 `c2643d38 → 2c3a6ca8`。

### 同日口径修正 · 第五批（12-04 夜 · **闭环两条判定线抬到珠 50% / 天火 75%，并收成单一来源**）

**这一批是什么**：用户订正"闭环的要求其实是 75% 没被挡下的符咒（同一个符咒可以多次引爆），珠是 50%"。
核对后确认这两条线**早就在页面上**（`champion-map/build-skill-page.mjs` 的绿线 `rateCls(loopRate, 0.75, 0.25)` /
`rateCls(elecRate, 0.5, 0.25)`），而判定线停在 `0.30 / 0.20` —— **同一屏两把尺**，且同一个数在**五处**各写各的（AGENTS §1）。
本批把线抬齐并收成一份；**不改规则、不改权重、不改池**（`rulesFingerprint` 保持 `2c3a6ca8`）。

- **单一来源**（[`tools/audit-lib.mjs`](tools/audit-lib.mjs)）：新增 `export const BEAD_LOOP_MIN_SPENT = 0.50` /
  `FS_LOOP_MIN_RATE = 0.75` / `CURSE_LAND_WARN = 0.50`（第三条是 11-30 夜班在 `firestorm-closure.mjs` 里的 `LAND_BAD`，
  它管的是"盲贴被挡"另一维，不是闭环，一起搬过来止抄）。消费者全部改成吃常数：
  `audit-lib` 第 6/7 道、`promote-champion` 的珠/天火两栏摘要、`champion-gate` L3「火」行、`build-skill-page` 六处绿线、`firestorm-closure`。
  记录文案现在自带线值（"…≥75%"），旧文档里"局闭环 ≥30%"按**旧尺**读（AGENTS §8）。
- **为什么 75% 判的是席局闭环率，不是落地率**（读码核实）：`firestormProfile` 的 `stickGames` 只由 `type==='curse'`
  （**落地**）累加，被挡下发的是 `type==='curseBlock'`（`resolve.js:1327`）不进分母；而一枚落地的符咒在 `age≤3`
  窗口里能被后续**每一次**天火重复引爆（`resolve.js:1341-1346` 只按 live stickers 计数、不消耗，只有 `:1565` 的 `age>3` 才清）
  ⇒ "每次贴配一次爆"这类按次比值（`detRate` / `boomOnLand`）量的就是用户说的那个错分母，**`loopRate` 才是"贴中的符兑现了没有"**。
  落地率作为独立一列继续报（`landRate`），它是"贴谁/何时贴"那一维。
- **门禁形状改进行为钉**（[`tools/gates/ship-promote.mjs`](tools/gates/ship-promote.mjs)）：原腿钉整句源码字面量
  `Number(dens.spentRate) >= 0.2 && …` —— 抬线必红、但把判据写成恒真它不红。换成三条：常数名 + 值钉（`0.50` / `0.75`）+
  **边界行为钉**（`beadAt(0.49)=false / beadAt(0.50)=true`、`fsAt(0.74)=false / fsAt(0.75)=true`、贴 0 ⇒ `NA` 不被新线误伤）。
  摘腿验过牙：把任一常数改成 0.4/0.6 ⇒ 对应那句红。**门数不变**（168 条），只在这条门里加 clause。
- **`score13.mjs` 的 L3 断言文案订正**：那条 fixture 判的是 12% ⇒ 未闭环，行为在新旧线下都成立，但文案还写着"< 30%"——
  典型的"测试没坏、说明在说谎"，改成"< 75%"。
- **全池分母按新线重算**（[`docs/research/evidence-2026-12-04-closure-recalc/`](docs/research/evidence-2026-12-04-closure-recalc/recalc.mjs)
  → `closure-recalc.tsv`，36 枚、fp `2c3a6ca8` 的在册报告，只读不重跑）：
  - **珠 ≥50%**：**17/36**（`hard 7/16` ‖ `soft 10/20`）‖ 中位 39% ‖ P10 6% ‖ P90 89%；废/得中位 50%。
    ⚠ 其中 **7 枚得珠 <20 颗 ⇒ 比率读不出**（`TAR9W64-FIX` 得 2 ‖ `TN-PPO-P2` 得 2 ‖ `TA-H1-S600` 得 2 ‖ `TMW64-CHAIN-B2-PPO` 得 3 ‖
    `TK-TAC-C16` 得 3 ‖ `TFW64-COMBO-PPO` 得 9 ‖ `PGW64-FIRE-C3-PPO` 得 19）⇒ **真囤积户按"得珠 ≥100 ∧ 未过线"是 8 枚**：
    `JN-DR` 废 **339**（20% = 91/445）‖ `DR-R3E` 废 267 ‖ `RGMNW64-MINE3-PPO` 废 245 ‖ `PGCNW64-FIRE-C1-PPO` **1% = 1/177** 废 175 ‖
    `RGMNW64-SOFT-KIT` 废 149 ‖ `DG-PG2-ECO-A6` 废 134 ‖ `PGW64-ECO3` 废 98 ‖ `RGMN-SOFT-A1` 废 96。
  - **天火 ≥75%**：**7/36**（`FS-PPO-6K 96% ‖ RING-PPO-P2 95% ‖ LEW64-SOFT-KIT 94% ‖ FS2-LE26 91% ‖ LES2W64-BEAM-C4-PPO 85% ‖
    LES2-PPO-6K 83% ‖ RD-PG 83%`）‖ 从不贴符 6 枚 = `NA`（11-23 裁定「宁可不贴」）。
    未过线里分两堆：**A 类 9 枚**（贴手 ≥20 ∧ Stage 1 天火 0 格 ⇒ **有合法引爆机会却从不抓手**（`TM-S5-a40` 机会 198/抓手 0%、
    `TN-PPO-P2` 195/0%、`TMW64-CHAIN-B2-PPO` 115/0%、`PGW64-FIRE-C3-PPO` 97/1%），合计 **776 次贴手全废**：
    `TM-S5-a40` 213 ‖ `PGW64-FIRE-C3-PPO` 158 ‖ `TN-PPO-P2` 138 ‖ `TF-DEWASTE-A1` 60 ‖ `TMW64-CHAIN-B2-PPO` 55 ‖ `MT-TAC-B2K` 50 ‖
    `DR-R3E` 48 ‖ `PROTW64-X1-SOFT2` 31 ‖ `PROTW64-ECO3-PPO` 23）⇒ 这是"把贴贴训没"的对象；
    **B 类 8 枚**（占天火覆盖、被挡 **3817** 次，`FS2-LE26` 801/1113 最大）⇒ 病是贴谁/何时贴，`METHODOLOGY §153` 已定案停线，本批不动。
- **订正本文件同日两处我自己的错账**（`PLAN-2026-12-04-overnight.md` 的 §二–§三已就地改写）：
  ① 旧版按 20%/30% 算出"尾部 7 枚"，其中 3 枚（`TN-PPO-P2` / `TFW64-COMBO-PPO` / `PGW64-FIRE-C3-PPO`）得珠不足 20，**是分母不是行为**；
  ② 旧版把 `TN-PPO-P2` 写成"贴 138 不兑现 + 花/得 0% ⇒ 双浪费"——那个 0% 建立在**得珠 2 颗**上，读不出，珠议题已从该臂摘掉。

本批实测（定向组，**不是整轮**）：`np-test --group=ship 47/47` · `--group=probe 84/84`（累计含 ship+meta）·
`--part=ship-promote 19/19`。规则指纹未变（`2c3a6ca8`）—— 本批只动量具与判定线，`js/core/*` 与 `js/train/*` 一行未碰。

### 同日记录层手术 · 第六批（12-04 夜 · G0-1…G0-4：臂的落盘记录补齐归因字段 + 解锁空转闸 + T20 钉住）

**这一批是什么**：通宵计划 §一 的"开臂前必须修完的缺口"里前四项。**不改任何训练语义**（同 seed 双跑证在下面），
改的是"这条臂到底在什么配置上训的"能不能只读产物回答。

- **配置快照收成一份**（[`training/proto2/ppo-train.mjs`](training/proto2/ppo-train.mjs)）：原先 `.bak` 的 META 与 `.bak.meta.json`
  是**手抄的第二遍**，恰好漏掉归因需要的 `arenaShapes` / `shapeKey` / `shapeW` / `shapeModes` / `dmgW` / `clearW` / `beadSpendW` /
  `defTax` / `ecoPreset` / `arenaPool` / `lam*` / `penDeadElec` / `poolOppPaths` / `tacBias` / `klCand`。
  新增 `SNAP_KEYS`（23 根）+ `trainConfig()`，**两处落盘都从 `envOpts` 派生**（AGENTS §1/§4），并带 `configSource` 署名。
- **记录层不再吞值**：删掉 `payoffW: PAYOFF_W || undefined` / `unlock… || undefined` 这类写法
  （`JSON.stringify` 会**丢掉值为 `undefined` 的键** ⇒ "传了 0""没传""老版本不记"三者在产物里长得一模一样，
  正是 `state.js:drainHpMax` 与 `resolve.js:maxRounds` 那族 `||` 病长在记录层的形状）。
  现在 `undefined` 显式写成 `null`、0 就写 0；`envOpts` 里最后一处 `ECO_PRESET || undefined` 也一并去掉
  （`ppo-worker.mjs:133` 本来就吃 `String(o.ecoPreset || '')`，空串与缺省同义）。
- **解析后桌形入册（G0-4）**：meta 新增 `arenaShapesResolved` / `arenaSlots` / `arenaShare`，启动横幅同步打印。
  实测默认（未传 `--arenaShapes`）落盘为 `n2 38.5% ‖ n3 23.1% ‖ n5 23.1% ‖ n8 7.7% ‖ n10 7.7%`（13 槽）
  —— **与 gemini 经验总结里那两个数逐字对上，但从今起可以只读产物复核，不必信任何人的回忆**。
- **新增 `requirePayoff`（G0-3）**（[`training/proto2/net-banner.mjs`](training/proto2/net-banner.mjs)，与 `requireWidened` 同处同型）：
  `--unlock=<键>` 必须同时给**剂量**与**归因**，否则响亮 exit 2；`--allowNoPayoff=1` 放行并打"只作研究，禁止入池"。
  两条依据都是量出来的，不是推的：① `ppo-worker.mjs:287` 把整段解锁重归一放在 `unlockProb > 0` 的守卫里，
  而 `--unlockProb` 默认 **0** ⇒ 12-04 同 seed 对照（seed 7 / 96 局 / batch24 / w2 / `--payoffW=0.4`，起点 `PGCNW64-FIRE-C1-PPO`）：
  带 `--unlock=cannon --unlockProb=0` 与**完全不带 `--unlock`** 两次产物 **wid 逐位相同**（`0beb7e660b9796c8`，起点 `6d1546e4e9e9e7e0`）
  ⇒ 这个旗标确实什么都没改；② E3/E4/E4b 的 `payoffHits` 十项全 0 而 rollout 打出 `proto` 2,751 / `cannon` 915 次。
  ⚠ 顺带订正：`--unlock` **不支持** `key@0.18` 这种行内概率（`resolveSk` 只认技能键，会当场抛），剂量一律走 `--unlockProb`
  —— `HANDOFF-2026-12-04-overnight-batch2.md` 里 `--unlock=proto,cannon,tank@0.18` 是散文简写，照抄会崩。
- **T20 新腿**（[`training/proto2/selftest2.mjs`](training/proto2/selftest2.mjs) 37 → **38** 条）：`requireWidened` 此前**在全仓没有任何门或自证覆盖**
  （`grep -rl requireWidened tools/gates/` 空）—— 入口加了牙却没人钉，牙掉了不会有人知道。T20 一次钉三件事：
  两道闸的九个已知答案输入（24→2 / 64→0 / allow→0；无剂量→2 / 无归因→2 / 齐→0 / 只给 shapeKey→0 / 没解锁→0 / allowNoPayoff→0）、
  `SNAP_KEYS` 必须覆盖那 23 根归因字段、记录层 `|| undefined` 必须为 0 处。扫描**只数代码行**（注释里的旧 bug 描述不算，
  否则就把"钉住行为"写成"钉住散文"——D205⑤ 把包名当门号是同族事故）。
- **摘腿变异验牙**（两个方向都跑过）：从 `SNAP_KEYS` 摘掉 `clearW` ⇒ T20 红并点名"缺 clearW"（exit 8）；
  把 `requirePayoff` 改成恒返回 0 ⇒ T20 红（无剂量→0 / 无归因→0）。
- **§17 手术中性证明**：改动前先跑 HEAD 版基线一枚（同 seed 同参），改动后跑同一命令 ⇒
  **wid 逐位相同 `0beb7e660b9796c8`**（测试件按 §24 挪 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-04\scratch-g0\`，未 `rmSync`，
  且已核对 `champion-map/data/registry.tsv` 里 `G0*` 无名）。
- **补记两笔漏账**（G0-6 · 此前只有 commit 没有说明）：
  `21ef170b` 把 `arena2.SHAPES` 的默认 `2:multi` 权重升成 **3**（2P 占训练槽 38.5%、5P 只剩 23.1%）——
  这是**以后每一次训练的主语**，也正是 E4b 练成 2P 专精、把 `TFW64` 的 5P 与 `proto/taunt/transfer` 一起洗掉的成因之一；
  `c18912ce` 把 `hid2<64` 从"横幅建议扩容"改成**默认拒绝**（`requireWidened`，`--allowLegacyWidth=1` 只作研究）。
  两笔都改了所有未来臂却没进 CHANGELOG。**默认配额本批不动**（撤回与否等 5P 覆盖补齐后一并提案）。

本批实测（定向组，**不是整轮**）：`selftest2` **38/38** · `training/train.mjs --selftest` 全绿（selftest3 六腿 + 浏览器↔训练逐位同分）·
`training/knobs.mjs --check` 暗键 0 · `np-test --group=probe 84/84`（累计含 ship+meta）。规则指纹未变（`2c3a6ca8`）。

### 同日卫生账 · 第七批（12-04 夜 · G0-5：废臂报告出库（**比计划少挪一枚**）+ `map-table-selftest` 去假红）

- **`skill-report/` 对账后只挪两枚**（AGENTS §24：先和 `champion-map/data/registry.tsv` 对账，在册有主的路径不许当废品）：
  `E3-ARMOR-TK64.json` / `E4-PROTO-TFW64.json`（registry **0 命中**，是被拒废臂）⇒ 挪
  [`docs/research/evidence-2026-12-04-arms/`](docs/research/evidence-2026-12-04-arms/)（不删）。
  ⚠ **`2PQUOTA-E2-JN-w64.json` 留档不动**：registry 第 1113 行 `status=active`（`scratch/arms/2PQUOTA-E2-JN-w64.bak`、父 `JN-DR`），
  且被 `data/{batches,display,arenaB-conditions-1118*,exam4n-arena*,build/*}.tsv` 引用 —— 它是 E2 的 **map 节点**
  （用户裁定"2P 不立项，E2 只留作 research/map 节点"）。⇒ **在册目录里有一枚非池报告是设计内的**，
  计划 G0-5 那句"多出 3 份"是错的；现 `skill-report/` = 池 36 + E2 节点 = **37**。
- **重烘两处**：`skill-report.html` 重烘后**唯一差异是烘焙时间戳**（长度 663,486 逐字相同、首差落在 `stamp">烘焙` 那一格）
  ⇒ 第五批把绿线换成常数是**视图中性**的，这句是比出来的；`champion-map/data/firestorm-closure-1124.tsv` 34 → **36 行**
  （原表停在 11-29 的 34 枚池、还列着已退役的 `TF-DR`）。重烘顺带印出 A 类的真成因：
  **16 枚"有机会不抓手"**（机会 ≥10 ∧ 抓手率 <30%），A 类 9 枚全在里面
  （`TM-S5-a40` 机会 **198**/抓手 0% ‖ `TN-PPO-P2` 195/0% ‖ `TMW64-CHAIN-B2-PPO` 115/0% ‖ `PGW64-FIRE-C3-PPO` 97/1%）
  ⇒ 它们**不是抽不到天火，是有合法引爆机会却从不抓**；据此把第五批里"没有稳定引爆器"的措辞订正为"贴了从不抓引爆"。
- **`champion-map/map-table-selftest.mjs` 两条腿去假红**（本批现查，非计划项）：原先把**活表**的行/列数写死
  （`data/page/coords.tsv` 825 行、`data/display.tsv` 146 列），池一扩就在 HEAD 上红着（实测现值 1112 / 167），
  而"表变长"不是缺陷。改成与文件**自己对账**（解析行/列 == 独立数一遍，且**宽度不齐被丢的行必须为 0**）
  ⇒ 牙从"表还是 825 行"换成"每行数据都真被解析"——`readTable` 会把宽度不等于表头的行**静默丢进 `bad`**，
  写死数字反而看不见这件事。第 1 节默认表那条**保持写死 926 × 142**：它指向 `archive/…-1105` 的冻结快照，钉住才有意义。
  该 selftest 只在 `champion-map/README.md` 里被提到、**不接任何门禁**（`grep -rl map-table-selftest tools/` 空），
  所以这两枚假红此前一直没被发现。修后 **15/15 PASS**。

本批实测（定向组，**不是整轮**）：`map-table-selftest 15/15` · `tools/map-selfcheck.mjs` 四视图 0 FAIL ·
`--part=meta-repo 13/13` · `--part=meta-lint 3/3`。规则指纹未变（`2c3a6ca8`）—— 本批不动权重、不动池、不动规则。

本批实测（定向组，**不是整轮**）：`map-table-selftest 15/15` · `tools/map-selfcheck.mjs` 四视图 0 FAIL ·
`--part=meta-repo 13/13` · `--part=meta-lint 3/3`。规则指纹未变（`2c3a6ca8`）—— 本批不动权重、不动池、不动规则。

### 同日开臂 · 第九批（12-05 00:2x · A 队列收口 + B 队列前提判死 + 珠账假读数修掉）

**这一批是什么**：通宵计划 §三 的头两批臂真跑了（A1/A1b/A3/A3b + B1/B1b，全部带**同 seed 裸对照**）。
两个队列的处方都被读数否掉，顺带修掉一个会被下游读成"行为没长出来"的假 0。

- **A 队列（贴贴瘦身）** → 详见 [`FINDING-2026-12-04-curse-ablation-a1.md`](docs/research/FINDING-2026-12-04-curse-ablation-a1.md)：
  `TM-S5-a40` 三档（`-0.05/-0.10` + 裸）贴手 213 → 裸 **40** / 负压 23~25；`TN-PPO-P2` 四档 138 → 裸 **76** / `-0.05` **97** / `-0.20` **49**。
  ⇒ ①**瘦身主要来自"再训一轮"，不是负压项**；②预注册的 `-0.10` 是低估剂量（`-0.05` 在 hard 位甚至比对照还高）；
  ③大剂量也**降不到 0/NA**（仍 49 贴 / 6 格）且**并集 17→15**；④ `44.33%→50.42%` 这一跳在**裸对照**里就发生
  ⇒ **soft 位 A 类不能裸续训瘦身**（越 40–47% 锚）；⑤省下的出手流向 `ji/gun/防御`，**没有一格流向稀有键**。
  ⇒ "资源让给别的稀有技能"必须拆两步（瘦身腿锁强度带 + 接预算腿显式 `--unlock`），**A 队列到此收口**。
- **B 队列（珠闭环）** → 详见 [`FINDING-2026-12-05-bead-loop-b1.md`](docs/research/FINDING-2026-12-05-bead-loop-b1.md)：
  先纠正一个混尺读法——`pool-skill-report` 的 `closure.charge` 单位是**事件**（`:293`），其余键是**局-格**（`:277`），
  "得珠 177 vs 电磁炮 1"不是同一分母。按珠种重算全池：**只有电磁炮花 1 电珠、激光眼首放花 1 爆珠**（`state.js:161-169`）
  ⇒ 未过线的 19 枚**全在电珠侧**，而**爆珠侧那 7 枚（= 7 枚激光眼载体）花/得已 98–99%**——那条线本来就是好的。
  实测三档（同 seed 1204 / 6000 局）：裸对照 花 0 ‖ `--beadSpendW=0.04` **发奖 4 次**、花 1 ‖ `--shapeKey=railgun:+0.10`
  **发奖 3 次**、花 1、`railgun` 仍 0 格 ‖ `probe-seq-opportunity`：**机会 0.01/局、出不起 14/15**
  ⇒ 失败类型是"**充了但下一回合买不起**"（电磁炮要 2ジ+1 珠，ジ被 `cannon`/`mine` 吃光），不是"不肯花"。
  ⇒ **`beadSpendW` 这一路判死**（11-30 在册 `packBeadSpend` 降废全败是同一课，AGENTS §15 不许重证）；
  再推珠闭环只能动**经济面**（`--ecoMix / --ecoPreset / --penDeadElec`）。`JN-DR`（废 339）另案：它 `railgun` 12 格、兑现率 91%，
  病是"得珠 445 相对出手 75 太多"= **蓄得太勤**，与"不肯花"两种病。
- **修掉一个假 0**（[`training/proto2/ppo-worker.mjs`](training/proto2/ppo-worker.mjs) + [`training/proto2/ppo-train.mjs`](training/proto2/ppo-train.mjs)）：
  `beadSpent/beadExp` 原先只在 `lamExp > 0` 的分支里累加 ⇒ 默认配置（`lamExp=0`）跑完 meta 恒写"**花珠 0**"，
  而同一枚产物的真实花珠事件是 **4**（`pg-train.mjs:894` 这种情况写 `null`，`ppo-train` 直接落 `0`）。
  按 AGENTS §8「新尺 = 新列族」**不动老键语义**，新增 `beadSpendEvents / beadExpireEvents / beadSpendBonus`
  （最后一列直接回答"这个旋钮到底发过几次奖"）并写进 `.meta.json` 的 `loop` 段与横幅。
  ⚠ 这类假 0 的危险方向是单向的：它会被下游读成"这包完全不做这件事 ⇒ 旋钮没牙/行为没长出来"，从而**错杀整条处方**——
  本批就是靠新列才把"没行为"和"没数"分开的。
- **顺带记下**：现役池 **19/36 枚仍是 `hid2=24`**（`FS-PPO-6K` `JN-DR` `LES2-PPO-6K` `PG-CN` `RING-PPO-P2` `TN-PPO-P2`
  `DG-PG2-SOFT-A3` `DR-R3E` `FS2-LE26` `MT-TAC-B2K` `PUR-DR` `RD-PG` `RGMN-SOFT-A1` `TA-H1-S600` `TF-DEWASTE-A1` `TF2-RD`
  `TK-FIELD-H2` `TK-TAC-C16` `TM-S5-a40`）⇒ 拿它们当母本一律先 `widen-pack`（实测 `max|Δlogit|=0.00e+0`，
  且扩容后重跑 Stage 1 与在册读数**逐格相同**）；"36 枚全是 19681 参数"是误述。

本批实测（定向组，**不是整轮**）：`selftest2` **38/38**（含 T20 两道入口闸）· `--part=meta-repo 13/13` · `--part=meta-lint 3/3` ·
计数器改动的训练中性：同命令复跑 **wid 逐位相同 `fa41a6d8afd7e142`**。规则指纹未变（`2c3a6ca8`）。
**池没动**（36 枚 `hard 16 / soft 20` 不变）——两队列的臂全部停在快筛，按预注册判据拒绝入池。

### 同日开臂 · 第十批（12-05 00:4x · C1 收口：三队列撞同一堵墙 + 唯一净正向结论是 `payoffW` 保老键）

**这一批是什么**：队列 C 的第一臂（`armor+tank`，母本 `PROTW64-ECO3-PPO`，`hid2=64` 免扩容，
`--unlock=armor --unlockProb=0.16 --payoffW=0.42`，同 seed 裸对照）+ 三批合账。详见
[`FINDING-2026-12-05-arm-breadth-c1.md`](docs/research/FINDING-2026-12-05-arm-breadth-c1.md)。**池仍然没动。**

- **`armor` 没长出来**：训练期 armor **归因 49 次**（比 E3/E4 的全 0 好一大截），但 Stage 1 **0 格 / 0 次**
  （`totalUses.armor` 键都不存在）⇒ **`--unlock` 只改探索期的出牌分布，不改收敛后的策略**。
  这与 E3/PILOT 记的 `proto`（rollout 2,751 次 ⇒ 评估归零）是同一件事，**这次换了键**——
  所以它不是 `proto` 专属，是"**零先验键 + 裸 PPO**"这条路本身不通。
- **本批唯一净正向机制结论**：同一母本同一 seed，**裸 PPO 把 `proto` 从 12 格 / 81 次洗到 0 格 / 11 次**，
  而带 `--payoffW=0.42` 那枚反而 **12 → 14 格 / 125 次**
  ⇒ **`payoffW` 买的是"老键不被续训冲掉"，不是"新键学得会"**。这顺带指出一条**现役池的退化路径**：
  以后任何拿在册成员当 `--up` 的裸续训，都会自己洗掉它的稀有键（PILOT 当时把这件事归因给"起点不对"，本批证明与起点无关）。
- **C1 不入池**：`tank` 纵深 11→18 格成立，但母本来就是 `tank` 载体 ⇒ **池级枚数一个不动**；
  按 §四 验收（覆盖枚数 + Arena B + G4/G5）它只满足"自身更强"，而本夜目标是枚数。
- **三批合账（一条规律解释全部读数）**：
  | 队列 | 想改的键 | 母本先验 | 训练期打到 | Stage 1 |
  |---|---|---|---|---|
  | A1/A3 | 压掉 `curse` | **厚**（213 / 138 贴手） | 是（`shapeHits` 469~631） | **压掉了**（裸训就到 40 / 76） |
  | B1 | 肯花珠 | **无**（`railgun` 0 格） | 几乎否（发奖 4 次 / 6000 局） | 花/得 2~3%，`railgun` 仍 0 |
  | C1 | 加上 `armor` | **无**（`armor` 0 格） | 是（`payoffHits` 49） | **0 格 / 0 次** |
  ⇒ **先验厚的键能被改变；零先验的键既教不进也教不出行为；"探索期打到过"不是"评估期会用"的证据。**
  ⇒ **现池的覆盖枚数目标（`≥7`、`armor ≥10`）要的正是"从零先验长出新键"这个动作，而它被三批独立否掉**；
  在册账也同向（11-30 `packBeadSpend` 降废全败、§153/§154 蒸馏三头同训洗稀有键）⇒ **C2–C4 不再开**（AGENTS §15 不许重证）。
- **顺手记下 armor 的真实分布**（免得下一班又按"独苗"想）：厚先验只有三枚——
  `TA-H1-S600`(soft, 101 格) ‖ `TK-TAC-C16`(soft, 100) ‖ `TAR9W64-FIX`(**hard**, 89)；
  `TK-FIELD-H2` 6 格、`PGW64-FIRE-C3-PPO` 2 格是**名义覆盖不是战力**。
  E3 那枚（armor 90）win 只有 47.17% ⇒ **换不上 hard 槽**；换它自己的母本 `TK-TAC-C16` 也不划算
  （armor **100→90 退步**、tank 28→36、win 44.58→47.17 顶到 soft 上限）——
  当时"无干净 1换1"的真实内容是**换上去没有净赢**，不是没有槽位。
- **两件事留给白班裁**（都不需要再赌剂量）：① 覆盖目标改口径（枚数 → 每键深度 / 带内可得性）还是先造新载体；
  ② 要不要把"以在册池成员当 `--up` 的续训必须带 `payoffW`"升成入口闸——**它会挡掉现在的默认裸训路径，属于改规矩不是补洞，本夜不擅自加**。

本批实测（定向组，**不是整轮**）：C1 两臂的 Stage 1 报告（`--stage=1`，`scratch/arms/sr-check`，未污染在册目录）·
`selftest2 38/38` · `--part=meta-repo 13/13` · `--part=meta-lint 3/3`。规则指纹未变（`2c3a6ca8`）。

### 第十一批（12-05 03:5x–04:0x · 用户方向修正：不刷深度，改量「对局内可得性」+ 堵在册池自伤路）

- **撤回上一批我自己提的口径**：`PLAN-2026-12-04-overnight.md` §六 待裁① 的"覆盖目标改口径（枚数 → 每键深度）"被用户否掉——
  「刷每键深度恰恰是错的，会搞出来一个只知道刷稀有技能的包一点用都没有，稀有技能本来就应该作为跨环境变招以及包风格的一部分
  而不是什么时候都用，所以重点是提高跨包覆盖率」。**目标不变（跨包覆盖率），变的是量它的尺。**
- **新尺 `training/proto2/game-availability.mjs`（新列族 `gk*` / `av_*`，只读、不加门）**：整池 × 单包 × **逐局**数被测席自己的非ジ出手。
  在册那两把都量不到这一维：`pool-skill-report.coverage[k]` 的分母是 **120 格**（`COVERTH=3`），而 `G_eff`（`js/train/evo.js:4132`）
  的 `keyCount` 是**跨局累加**之后再取熵（`evo.js:4147` 建表、`evo.js:4171` 累加）⇒ "20 局露一次脸"与"每桌都靠它"在并集里同分。
  三条自证：同批对账（逐局聚合 vs `evalParams(phase:'frozen')` 差 <1e-12）‖ 逐枚 `verifyWired` ‖ 重跑逐字相同。
- **池基线（36 枚 × 220 局 ‖ temp 0.15 ‖ `evidence-2026-12-05-game-breadth/`）**：
  | 读数 | 值 |
  |---|---|
  | 每局非ジ种类（中位） | **4**（P10 2 ‖ P90 7 ‖ 最大 5） |
  | 跨局并集（与在册 `kindN` 同定义） | 中位 **14**（最大 21） ⇒ **3.5× 虚高** |
  | 池均可得性 ≥50% 的键 | **只剩 gun 84.7% ‖ snipe 62.5% ‖ reflect 59.9% ‖ bagua 58.3%**（+ guard 47.5%） |
  | 纸面覆盖（stage1 枚数 → `av≥20%` 枚数） | `bigT` 32→**0** ‖ `railgun` 28→**0** ‖ `charge` 32→3 ‖ `ring` 29→2 ‖ `shift` 28→0 ‖ `drain` 19→0 ‖ `miniT` 5→0 ‖ `transfer` 5→0 |
  ⇒ 用户转述的"中位对局只剩 ジ/枪/反弹/狙击"**成立**（第四名实测是八卦而非防御，其余一致）。
  ⇒ 但**少数键确实有"家"**：`armor@8:multi` 100%（`TAR9W64-FIX`）‖ `proto@5:multi4` 95%（`TFW64-COMBO-PPO`）‖
  `laserEye@5:long` 90%（`LEW64-BEAM-C2-PPO`）‖ `taunt@5:long` 100%（`TMW64-CHAIN-B2-PPO`）‖ `cannon@5:long` 100%（`PGW64-FIRE-C3-PPO`）。
- **这把尺顺手量出了真正的可训区间**：C1 证"零先验教不进"、A 批证"厚先验改得动"，而**先验非零却桌上见不到**那批以前没有数
  （`LES2-PPO-6K` 的 `laserEye` 2% ‖ `PROTW64-ECO3-PPO` 的 `proto` 2% ‖ `TK-FIELD-H2` 的 `armor` 5%）。
  队列 D 打这一格：**不用 `--unlock`**（C1 已证它只改探索期分布）、**不用 `--shapeKey` 给该键发形状奖**（那正是用户否掉的"什么时候都用"式刷分），
  单变量 = 训练桌形把该键的**池内已证 home 格**加权 `@4`，每臂配同 seed 的均衡 11 格对照。
  判线跑前写死在 [`PREREG-2026-12-05-env-coverage-dqueue.md`](PREREG-2026-12-05-env-coverage-dqueue.md)
  （① home ≥50% 且比对照 +20pt ‖ ② off-home 升幅 ≤ home 的一半 ‖ ③ `gkMed` 降 ≤1 且 `top4Share` 升 ≤5pt ‖ ④ 夺1 倒退 ≤8pt ‖ ⑤ 该键 `av≥20%` 的**枚数**净增 ≥1）。
- **堵住在册池自伤路**（待裁② 按用户「既然前面找到了问题就接着想办法」直接落地）：`requirePayoff` 加**第 ③ 条**——
  **起点是在册池成员就必须带 `--payoffW>0`**，否则 exit 2（`--allowNoPayoff=1` 只放行"研究、禁入池"）。
  认人按 **wid**，并追一跳产物 META 的 `hotstartFrom` ⇒ `widen-pack` 的扩容副本也算在册
  （实测 `--up=scratch/arms/LES2-PPO-6K-w64.bak` 不带 payoff ⇒ `blocked-exit=2`，带 `--payoffW=0.42` 正常出产物）。
  名册读取收成单一来源 `tools/audit-lib.mjs:readChampPool()`（读不到即抛，不许静默当"池是空的"）。
  **牙是量出来的**：把第 ③ 条判据改成恒假 ⇒ `selftest2` T20 当场红（`在册成员闸：裸→0`），改回即绿；**门数不变**（168 条，T20 的已知答案输入 9→13）。
- **`--unlock` 文案按 C1 §四.3 改掉**：banner 现在明写"只改探索期分布、不改变收敛后策略（C1 实证 `armor` 归因 49 次 → 评估 0 格）"；
  `training/README.md` 产线行同步成"两道闸的三条规则"并登记新尺与其基线。

本批实测（定向，**不是整轮**）：`selftest2 38/38`（含 T20 变异测试）‖ `--part=meta-repo 13/13` ‖ `--part=meta-lint 3/3` ‖
`--group=ship 47/47` ‖ `node training/knobs.mjs --check` 暗键 0（全集 35，未增旋钮）。规则指纹未变（`2c3a6ca8`）、**池未动**。

### 第十二批（12-05 04:0x–04:4x · 三波臂把「对局内可得性」推上去：净 +4 枚真载体，外加一枚推翻规则的反例）

- **D 队列（6 臂 + 6 同 seed 对照，桌形剂量 = 键在池里最出风头的那张格）**：预注册判线①（加权格 ≥50% 且比对照 +20pt）**六臂全 ✖**，
  但读数出了三条比判线更有用的机制（`FINDING-2026-12-05-game-breadth-and-coverage` §四）：
  ① **家会换格**——`D3-PROTOECO3-PRHOME.bak` 把 `proto` 压在 `5:multi4`，该格一次没出，却在没加权的 `2:long` 从 15%→**50%**（同 seed 对照只有 5%）；
  ② **剂量指错格会反噬**——`D5-TKFIELDH2-ARHOME.bak` 的 `armor@8:multi` 臂（15%）**低于**均衡对照（20%），预算挪走了它就少练了它会打的桌；
  ③ **PREREG §六 的"反号也要记"当场兑现**——`D6-PGCN-CANHOME.bak` 的 `PG-CN`/`cannon` 臂与对照**同涨**（家 40% → 两边都 85%）
  ⇒ 这枚的收益来自**`payoffW` 续训本身**，桌形不是它的变量。
- **N 队列（6 臂，剂量改指母本自己的雏形格 ‖ `entW` 配对）**：`N1` 把 `proto` 全局 2%→**14%**、家 `2:long` **50%**；
  `N4` 把 `TF2-RD` 的 `transfer` 18%→**24%**、家 `8:multi` **55%**、`nHome` 0→2、夺1 56→**64**；
  `N2/N3` 失败（`laserEye` 改指 niche 反而不如 `D1-LES2PPO-LEHOME.bak`、`miniT` 仍无家）。
  ⚠ **`--entW` 这根旋钮本批量到它几乎不咬**：0.005→0.02 末拍训练熵只从 0.169 到 0.172，`gkMed` 与家高都没换来 ⇒
  "策略太尖所以桌上见不到"这个假说**没有被这根检验起来**（连同 §二的温度读数：temp 0.15→0.35 每局宽度一格没动）。
- **合并三批（C1 + D + N）得到的可操作规则**：**能推得动的是"已经有雏形的键"，不是"我想要的键"**——
  母本某格已有 ≥15% 雏形 ⇒ `payoffW` 续训就能养成 ≥50% 的家；2~5% ⇒ 要撞对经济位且常常撞不上；零先验 ⇒ 教不进（C1）。
- **M 队列（4 臂，把上面那条规则写成**预测**再对账，预测写在 `arms3.sh` 头部）**：`M2-TKTAC-TANK.bak` ✔（家 40%→**50%** ‖ 夺1 37→**51**）、
  `M4-LESPROTO-PROTO.bak` ✔（`av` 2% ⇒ 预测不成家，实测 10%→15% **确实没成**——反向对照成立）、
  `M3-TMW64-TRANSFER.bak` ◐（已安家的键不再变高，只是**换格**：`2:long` 60% → `2:multi` 60%）、
  **`M1-RGMNSOFT-MINE.bak` ✖ 规则被这一枚推翻**（母本 `av` 20%，家却只从 35% 到 40%，且全局 `av` 反降 20%→12%）
  ⇒ 真正的预测量不是全局 `av`，而是**母本"家"的高度**：家 ≥40% 的三对（M2/N4/D6）全部抬进 ≥50%，家 30–39% 的一对没进，家 ≤20% 的五对里只有一对撞对经济位。
- **⑤ 覆盖枚数是本批唯一算数的成功判据，它动了**：**`proto` 有家的桌 1→2 枚 ‖ `cannon` 1→2 枚 ‖ `transfer` 3→4 枚 ‖ `tank` 1→2 枚**
  （`laserEye`/`armor`/`miniT` 无新增）⇒ 与上一批 C1"纵深变深、枚数不动"性质不同，**这次是净 +4 枚真载体**；
  按同一条规则回扫全池，配额键里**家高 40–45% 的还剩下 9 对可推**（`ring`×3 ‖ `bigT`×2 ‖ `cannon`×1 ‖ `tank`×2 ‖ `transfer`×1），
  而 `miniT`/`railgun`/`rod` 的 ≥40% 家数为 **0** ⇒ 这三张要达标只剩 coldstart 造新载体，**别再开加档臂**。
- **在册锚需要用户裁**（不夜班自决）：`tools/champion-gate.mjs:194 coverageOf()` 数的是 **120 局累加 + 5 席全用被测包（自对局）**，
  所以 `POOL_QUOTAS` 每条 ≥25%/≥50% 都在绿，而逐局口径下 `bigT`/`railgun`/`miniT` 连"家"都没有
  ⇒ 提案与三条选项见 [`docs/research/PROPOSAL-2026-12-05-coverage-caliber.md`](docs/research/PROPOSAL-2026-12-05-coverage-caliber.md)。
- **一次自伤记录（照 §24 的账目方式记）**：我给 M2 补扩容时把 `scratch/arms/TK-TAC-C16-w64.bak` **原地覆盖**了——
  它是 12-04 E3 臂的中间产物（`FINDING-2026-12-04-armor-e3.md:5` 引用过）。该路径**不在 `registry.tsv`**（`grep -c` = 0），
  且可同法重生成，但 `widen-pack` 默认 `noise=0.05` ⇒ **旧字节不可复原**。已改流程：**后续扩容一律写新名**
  （本次改用 `M2-TKTAC-w64.bak`，`--noise=0`），并在驱动脚本头部写明不得复用旧 `-w64` 名。

本批实测（定向，**不是整轮**）：`--part=meta-repo 13/13` ‖ `--part=meta-lint 3/3`（新增文档后复跑）。
产物与判定：`docs/research/evidence-2026-12-05-env-coverage/`（`arms.sh`/`arms2.sh`/`arms3.sh`/`measure.sh`/`compare.mjs` + 18 枚臂的双档 TSV）。

### 第十三批（12-05 04:4x–05:1x · 归因改到正确的因 + 把"成家"重新量一遍）

- **§七 的原归因是我写错的**（"即时结算 vs 先攒后用"）。读代码看清真正的因：
  **`payoffW` 的归因面是一张硬编码名单**——`training/proto2/ppo-worker.mjs:411` 初始化
  `{tank, armor, proto, cannon, mine, taunt, transfer, miniT, laserEye, combo}`、`:469-545` 逐条加分，
  **名单外的键（`ring`/`bigT`/`holo`/`curse`/`jinshield`/`firestorm`/`railgun`/`rod`）拿不到任何回合内奖励**，剂量与桌形都改不动它。
  按名单重看全部 34 枚臂：名单内 + 母本有 ≥40% 的桌 **8/10** ‖ 名单内 + 桌薄 **0/5** ‖ 名单外 **1/10**（而那唯一的 1 例是噪声，见下）。
  ⇒ `laserEye` 是即时键却 0/3、`ring` 是要攒的键却"成"过一次——**用"时间距离"解释缺一例不缺，用"奖励覆盖面"解释一例不差**。
- **R 队列（6 枚，赢家配方的样本外检验）**：按"即时键该成家"下的 5 条预测**全错**（命中 1/6，唯一对的是预测"不成家"的那条）；
  **改用名单重下同一批预测 → 命中 6/6**。这是本批最硬的一次自我否证。
- **Q 队列（3 枚，换通路：在册 `EQ-S4` 蒸馏 + `--rareOnly/--rareFrac` 靶向采集）**：**三枚全负**——
  `bigT` 9%→0% ‖ `ring` 11%→1% ‖ `laserEye` 2%→**0%（660 局一次没打）**，其中两枚把夺1 打崩（56→23 ‖ 53→39），
  而 `nHome` 0→4 / 1→5 是蒸馏把包拉成"什么都碰一下"的**假象**。
  ⇒ 与 `METHODOLOGY §153/§154`（蒸馏三头同训洗稀有键）同向；**蒸馏给不了"跨环境变招"**，
  剩下的唯一有机制支撑的路是给 `ppo-worker` 补"环境成立才付"的归因分支（照 `tank` 那行 `:491` 的 `TANK_SHIELD.has(...)` 形状）
  ⇒ **属产品侧训练实现改动 + 新臂 + 新门，本夜不开头**，写进 `FINDING-2026-12-05-game-breadth-and-coverage` §九 交白班点。
- **S 队列（2 枚，只动 `--games` 6000→12000）：剂量有效但**不单调****——
  `tank`@`TK-TAC-C16` 从"差 2pt"被送过线（全局 av 20→37% ‖ 家 37→48→**`2:multi4` 62%**），
  而 `proto`@`PROTW64-ECO3-PPO` 翻倍后**反而退**（全局 av 15→5% ‖ 家 47→42%）⇒ **"再多训一轮就过"不能当默认预期**；
  同一枚顺带读薄桌档 `tank`（家 15%）→ 12000 局后只到 22%，与"名单内但桌薄 0/5"一致。
  ⚠ **S2 的 Stage-1 winRate 65.17% 是全夜最高，可它的 `proto` 家根本没形成（12 格 → 12 格）**
  ⇒ **强度与覆盖是两条独立的账**——"包变强"永远不会自动换来"这个键多一枚载体"，这正是把覆盖率单独设尺的意义。
- **T 队列（3 枚，不动一行产品代码，用现成 `--shapeKey` + `--shapeModes` 做"环境成立才付"）**：
  **`T1-DRR3E-RING-COND.bak` 把名单外的 `ring` 从家 40% 练到 78%**（全局 av 18→44%，2σ=4.9 ‖ 夺1 56→62 ‖ 别的键没被洗，
  `bigT` 37→62、`drain` 27→40 反涨）⇒ **`payoffW` 名单决定的是"自动奖励接不接得到"，不是"能不能推"**；
  `T2`/`T3`（`bigT` 两枚）42→43%、33→33% ⇒ 通道不是万能：`bigT` 要的是"成事"（攒珠→放雷→命中），发"出手形状奖"只教它按键。
  **⚠ 但 T1 同时给出本批最要紧的负面结论：条件发奖 ≠ 条件行为**——奖励只在 `long` 三档发（`ppo-worker.mjs:447/461` 已核对），
  可 `ring` 在**没发奖的多人档上全线上涨**（`10:multi` 27→60 ‖ `3:multi4` 18→67 ‖ `5:multi4` 33→70）
  ⇒ **权重把"只在长局奖励的这一手"抹平到了所有桌**；接上两条在册结构性事实：**19/36 枚仍 `hid2=24`**（条件化容量小）
  与 **`METHODOLOGY §151`（状态里没有对手意图特征）**。
  ⇒ 用户那句"环境针对性的提高深度比单纯刷更有必要"，本夜量到的答案是：**卡的不是奖励写法，是条件化的输入与容量**。
  ⇒ 顺带记一处**踩坑预防**（写进 `arms8.sh` 头部）：`ppo-worker.mjs:100-103` 的兜底会把任何 `x#y` **静默当成"charge 且 bead=y"**
  ⇒ 绝不能写 `ring#threat` 这种串（会练成蓄能）——条件形状目前只硬编码支持 `proto#threat|quiet` ‖ `tank#shield|bad` ‖ `curse#blocked|landed`。
- **这把尺的量程必须先说**：20 局/格时单格 `av` 的 **1σ ≈ 11pt** ⇒ "40%→50%" 这类跨线**不足一个标准差**。
  于是按 **60 局/格**重量 8 对赢家臂（`final60.tsv` + `final.mjs`），**"成家"从 8 枚压到 4 枚站得住**：
  `P7-TAR9-TANK.bak`（`tank` 家 **67%** ‖ 全局 av 20→40%，2σ=4.9）‖ `P8-TAH1-TANK.bak`（52%）‖
  `D6-PGCN-CANHOME.bak`（`cannon` 73%）‖ `P6-PGCNCANNON.bak`（75%）；
  **掉回噪声**：`transfer`@`TF2-RD`（55→45）‖ `ring`@`TFW64-COMBO-PPO`（50→40）；
  差 2~3pt 未过线：`tank`@`TK-TAC-C16` 48% ‖ `proto`@`PROTW64-ECO3-PPO` 47%。
  ⇒ **反事实池账 17→21 枚次（+4）**，再扣 `P6` 回吐母本的 `mine` 家（60→15）⇒ **净 +3**；
  ⚠ 第十二批正文写的"净 +4 枚真载体"是 20 局档的读数，**以本条为准**。
- **`promote --dry` 全链第一步的实测**（约 8 分钟/枚）：**五枚过链**——`M2-TKTAC-TANK.bak` ‖ `P7-TAR9-TANK.bak` ‖
  `P8-TAH1-TANK.bak` ‖ `P6-PGCNCANNON.bak` ‖ `S1-TKTAC-12K.bak`，各自 **五道地板 ✅ + G4/G5 行为门 ✅ + 自检通过**
  ⇒ **可以原地换槽**（各自替换自己的母本，同槽同带，不动池结构）；而 `D6-PGCN-CANHOME.bak` 在三把尺上全赢却
  **被 G5[long] 42% / G5[multi] 57%（阈值 ≤25）双模式阻断** ⇒ **覆盖率与快筛分数都不能替代行为门**（AGENTS §20 那条链一步不能拆）。
  `TK-TAC-C16` 那槽**二选一取 `S1`**（与 `M2` 只差 `--games` 6000→12000）：家 62% vs 48% ‖ switchJs 0.112 vs 0.099 ‖ winRate 50.17 vs 51.33。
  **池仍然未动**：剩下的 `measure-point --bake` → `pool-add` → 门 + `seatKill` 复算不适合在收工前留半截；
  交班产物清单与逐枚 `wid` 记在 `docs/research/HANDOFF-2026-12-05-late-night.md` §5.1（**故本段产物暂不出库**，防误清理也防下一班找不到）。
- **另两处自记的账**：① `P1` 与 `P9` 同母本同配方同 seed，产物 `wid` 逐位相同（`061623f0d9d81a71`）
  ⇒ P 队列实为 8 枚（顺带免费证明训练链确定性，AGENTS §17 那条同 seed 双跑）；
  ② **跑着的 shell 脚本不许中途编辑**——我给 `arms3.sh` 加注释时 bash 按字节偏移续读，把一枚 `.bak` 当命令执行了一次（无害但暴露机制）。

本批实测（定向，**不是整轮**）：`--part=meta-repo 13/13` ‖ `--part=meta-lint 3/3` ‖ `selftest2 38/38`（本批未改代码，复跑确认）。
规则指纹未变（`2c3a6ca8`）、**池未动**、**未发布**。

### 第十四批（12-05 05:1x–06:1x · shapeKey 通道推广 + 揪出"`--noise=0` 扩的是死容量"）

- **产物点名（D82）**：`T1-DRR3E-RING-COND.bak`（`65edf0abc316ca74`）‖ `U1-PROTOH2-RING-COND.bak`（`f9442fb8b4444520`）‖
  `U2-RINGPPO-RING-COND.bak`（`f5497794d4b37a62`）‖ `U3-JNDR-RING-COND.bak`（`101fcf7b307f6dd6`）‖
  `V1-RINGPPO24-COND.bak`（`294063393d907a6e`）‖ `X1-RINGPPO-w64-DOSEONLY.bak`（`5f327aa921c9b098`）‖
  `W1-RINGPPO-w64LIVE-COND.bak`（`2310fca7925a1791`）‖ 起点副本 `W-RINGPPO-w64n.bak`（`7792120be3f36391`）——
  全部在 `scratch/arms/`，**未入池、`registry.tsv` 无名**。
- **shapeKey 通道能推广（三枚独立母本）**：`T1-DRR3E-RING-COND.bak` ‖ `U2-RINGPPO-RING-COND.bak` ‖ `U3-JNDR-RING-COND.bak`
  各自把名单外的 `ring` 练出 ≥50% 的家（78% / 75% / 67%，比同量程母本 +35~+55pt = 5~8σ），且**三枚都是零回吐**（新增 2 个家、丢 0 个）
  ⇒ 与 `payoffW` 名单内的转化不同：那些多数只是"同键换桌"或倒贴别的键。
  ⚠ 但**局部化 0/4 全灭**：受奖格都不是最大涨幅（`U2` 受奖 `8:multi` +37 vs 没受奖的 `5:long` +55），漏的轴向是**席位数**不是模式。
- **剂量对照归零**：`X1-RINGPPO-w64-DOSEONLY.bak` 只把 `8:multi` 加权 4 倍、**不给** `--shapeKey` ⇒ `ring` 受奖格 25→25（+0pt）、非受奖格平均 −0.7pt
  ⇒ 前面那批"给某一格加密度"的增益**不来自采样密度**，来自条件化奖励本身；加密度只是让那一格真的有机会打出手。
- **⚠ 本批最硬的一条：`widen-pack --noise=0` 扩出来的是死容量**（[`training/proto2/widen-pack.mjs`](training/proto2/widen-pack.mjs) 的 `:88` 写行入边、`:92` 恒写出边 0）：
  `R-RING-PPO-P2-w64.bak`（12-04 的 `--noise=0` 副本）训满 6000 局后 **3132/3132 个新增参数仍精确为 0**，
  且同 seed 同配方的真 24 宽臂 `V1-RINGPPO24-COND.bak` 与 64 宽臂 `U2-RINGPPO-RING-COND.bak` 在 两表共有的每一列读数全等（143 条逐桌×键 + 11 条逐桌胜率 0 处不同；wid 不同、策略相同）。
  ⇒ **"函数保持自检 `max|Δlogit|=0` 通过"区分不了"行为不变"与"容量是死的"**——它只保证初始前向不变，而那正是双零的必然结果。
  ⇒ 而默认 `--noise=0.05` 同样印 `max|Δlogit|=0.00e+0`（行为照样不破）却训得动：`W1-RINGPPO-w64LIVE-COND.bak` 新增 40 行训后**全非零**。
  ⇒ **纠正本仓 12-04 起的做法**：`--noise=0` 换不来任何额外安全（默认噪声本来就保行为），代价是 3,120 个参数白占位。
  活容量也没让条件化出现（`W1` 受奖格 +43 vs 非受奖格最大 +60）⇒ **"只在某桌变招"的卡点收窄到输入面**（`METHODOLOGY §151`），不是 `hid2`。
- **新增入口闸 `requireLiveWidth`**（[`training/proto2/net-banner.mjs`](training/proto2/net-banner.mjs)，与 `requireWidened` 同型）：
  `--noise=0` 直接 exit 2，纯测量用的行为等价副本要显式 `--allowDeadWidth=1`；`widen-pack` 尾部与产物 META 新增「活的新增行 / `liveNewRows` / `deadWidth`」三行读数。
  **门数不变（168）**：牙钉在 `selftest2` T20，已知答案输入 **13→17**（`noise=0`→2 / `allowDeadWidth`→0 / `noise=0.05`→0 / 没传→2）
  ‖ 另加 3 条接线钉（`widen-pack` 必须真调用闸、必须认 `--allowDeadWidth`、必须印 `liveNewRows`）——**把接线摘掉 T20 当场红，已实测并复原**。
- **家账搬到同一量程重算**（新量具 `queue-read.mjs` / `home-delta.mjs`，全池 `pool60.tsv` = 36 枚 × 60 局/格）：
  池基线 **42 个"有家的桌"**（`holo` 9 ‖ `curse` 7 ‖ `firestorm` 6 ‖ `armor`/`taunt`/`transfer`/`charge` 各 3 ‖ `jinshield`/`laserEye` 各 2 ‖ `mine`/`proto`/`cannon`/`ring` 各 1），**14 枚包一个家都没有**；
  每局非ジ种类中位 **4** vs 并集 **16** ⇒ **4.0×**（20 局档的 3.5× 是低估）；18 对臂-母本 **新增 20 / 丢掉 11 / 净 +9**，可采纳组合 **42→50**。
  ⇒ ⚠ **第十三批写的「反事实池账 17→21、净 +3」与第十二批的「17→24」都是 20 局档 + 只列 12 键的产物，已作废**，以 `FINDING-2026-12-05-game-breadth-and-coverage.md` §七之十 为准。
- **`T1-DRR3E-RING-COND.bak` 过 `promote --dry`**（第 6 枚）：五道地板全过 ‖ G4/G5 判到 8 行全过（G5 逐格余量 15.0/25.0pt）‖ 珠闭环 ✓（花珠率 66.7%）
  ‖ 在册尺的 `[long·仅记录] 环@有ep·安全 = 54.5%`（n=77）**独立复现了"只在长程安全窗口开环"**；但 `switchJs` 0.0706→0.0542（−23%）⇒ 随场度那条建议判据仍没有一枚臂同时全过。
- **死容量普查（新增只读模式 `widen-pack --audit=<件[,件…]>`）**：现数 `cand` 段新增行 ⇒ `scratch/arms/` 里 **6 枚副本是死的**
  （`M2-TKTAC-w64.bak` ‖ `P-DR-R3E-w64.bak` ‖ `P-TA-H1-S600-w64.bak` ‖ `R-RING-PPO-P2-w64.bak` ‖ `R-TF-DEWASTE-A1-w64.bak` ‖ `U-JNDR-w64.bak`，各自 `META noise=0` 且死行 40/40），
  吃了它们的臂共 **11 枚**（含过链的 `M2-TKTAC-TANK.bak`/`S1-TKTAC-12K.bak`/`P8-TAH1-TANK.bak` 与 shapeKey 的 `T1`/`U2`/`U3`）
  ⇒ **这些家不必先做宽度换代**；代价是除 `W1-RINGPPO-w64LIVE-COND.bak` 外本夜没有一枚臂真测过 64 宽。其余 9 枚 `-w64` 副本实测是活的（`noise=0.05`）。账见 FINDING §七之九之二。
- **账本刷新**：`docs/research/LIVE-LINES.md` 的覆盖队列行改名 `D/N/M/P/R/Q/S/T/U/V/W/X`，§二 新增「产品侧行为实现（`js/`）改法」与「起点宽度」两条 seam
  （本段**没动 `js/`**，规则指纹仍 `2c3a6ca8`）。

本批实测（定向，**不是整轮**）：`selftest2 38/38`（含新 4 输入 + 3 接线钉，摘线变异当场红后复原）‖ `--part=meta-repo 13/13` ‖ `widen-pack` 三面口述实测（拦 `--noise=0` / 逃生口 / 默认噪声印 40/40）。
**池未动**、**未发布**、规则指纹未变。

### 第十四批补2（12-05 06:0x · shapeKey 三枚推到在册尺上，第一枚"专才包"被在册门抓住）

- **在册 Stage-1 复现覆盖增益**（`tools/pool-skill-report.mjs --stage=1 --candidate=…`，产物落 `evidence-2026-12-05-env-coverage/skill-report-scratch/`，**不落池表**）：
  `T1-DRR3E-RING-COND.bak` 的 `ring` 覆盖格 **23→77**、winRate **43.17→54.42（+11.25pt）** ‖
  `U2-RINGPPO-RING-COND.bak` **33→80**、winRate 48.83→53.33 ‖ `U3-JNDR-RING-COND.bak` **28→67**、winRate 49.83→54.83 ‖
  活容量对照 `W1-RINGPPO-w64LIVE-COND.bak` 33→75、winRate 48.83→**47.50（−1.33）**。
  四枚都**没为 `bigT` 付奖**却把 `bigT` 格数翻倍（16→61 ‖ 21→55 ‖ 21→56 ‖ 21→50）。
- **⛔ 本仓第一枚被在册门抓住的"专才包"就是 `U2`**：`promote --dry` 的**广度门**（multi/long 各取更严的一把量具，线 G≥3）
  实测 **G=2.66 ⇒ 阻断**（selfPlay 3.15 ‖ breadthProfile 2.66），同批**反退化栏**（非ジ最大单卡占比阈值 60%）判 **`degenerate`（multi 档 `ring` 占 75.2%）**，再加**行为门 G5[long] 防席夺冠 72%（阈值 ≤25%）** ⇒ `promote` **rc=6「已中止，未换包」**，
  另外回吐母本 `RING-PPO-P2` 的珠闭环（花珠率 67.4% → **37.5%**）⇒ **`U2` 不换**。
  ⇒ 记忆/AGENTS 里那句"别练成只知道刷稀有技能的包"从此**有靶子了**；也暴露我的一处漏查：
  **这两条判据本来就在册**，第十四批正文之前写的"别刷专才还不是在册判据"是错的，已在 FINDING §八 更正。
- **由此得到开臂前的"可用窗口"**（写进 FINDING §九.5）：shapeKey 只在**母本该键全局 `av` 15~25% 且非ジ份额 <30%** 这一段安全
  ——太浅会倒退（`U1`：`ring` 32→15），太深练成专才（`U2`）⇒ 取数就在 `pool60.tsv` 的 `av_<键>` + `top1Share`/`top4Keys`。
- **随场度成本信号改成通例口径**：把 shapeKey 四枚算进来后是 **10 枚转化里 9 枚 `switchJs` 在掉**（−10% ~ **−54%**，`U2` 最狠；唯一例外 `D6-PGCN-CANHOME.bak` +63%）。
- **带位预检补 `T1` 行**：`DR-R3E`（soft / 43.17）→ **54.42 越过现 soft 最高 49.33 且落进 hard 区间** ⇒ 与 `M2`/`S1` 同病属白班裁；
  而 `U2`/`U3` 的母本本来就是 hard（48.83 / 49.83），臂 53.33 / 54.83 **仍在 hard 现有区间内 ⇒ 零带位争议**。
  ⇒ 三枚 shapeKey 臂里**唯一"零回吐 + 不跳带"的是 `U3-JNDR-RING-COND.bak`**（`U2` 被双门拦下，`T1` 跳带）；它的 `promote --dry` 已回：**✅ 过链 rc=0**（五道地板 ‖ 广度未阻断 ‖ 反退化 43.2%/43.4% ⇒ `ok` ‖ G4/G5 判到 8 行全过）⇒ **过链名单升到七枚（`M2`/`P7`/`P8`/`P6`/`S1`/`T1`/`U3`）。**但补跑母本同口径对照后代价改了方向**：`JN-DR --dry` 得珠 3/花 2 ⇒ 花珠率 **66.7% 闭环**，而 `U3` 40 局**得珠 0** ⇒ 珠线从"闭环"掉到"不上场"（**回吐方向**）；⚠ 分母只有 3（二项 1σ≈24pt）⇒ 只够判"这条线没保住"，不够判"闭环被拆"，**换槽前建议 ≥200 局复量**（本段原先写的"不是回吐，是不参与"已收回）。


### 第十四批补11（12-05 06:2x–06:3x · Y 队列样本外检验：那条"可用窗口"规则被我自己打掉）

- 产物点名（D82）：`Y1-TNPPO-JINSHIELD.bak` ‖ `Y2-LESOFTKIT-LASEREYE.bak` ‖ `Y3-TF2RD-TRANSFER.bak` ‖ `Y4-PGCNC-MINE.bak`
  ‖ 活容量起点副本 `Y-Y1-w64n.bak` ‖ `Y-Y3-w64n.bak`（`widen-pack` 默认噪声，尾部印「活的新增行 40/40」）——全部在 `scratch/arms/`，**未入池、`registry.tsv` 无名**。
- **跑前写死的判线**（`arms12.sh` 头部）：四枚落在窗口内（母本 `av` 15~25% ‖ 非ジ `top1Share` <30%）的对都应造出 ≥50% 目标键家；**≤1 枚过线 ⇒ 规则作废**。
- **实测 1/4**：`Y2-LESOFTKIT-LASEREYE.bak` 过线（`laserEye` 家 55→**85%**、受奖格 +28pt）但**母本的 `firestorm` 家 58% 消失、`nHome` 4→3、`gkMed` 5→4**
  ‖ `Y1-TNPPO-JINSHIELD.bak` +1pt、`Y3-TF2RD-TRANSFER.bak` +6pt（都在 1σ≈6.5 内，等于没动）
  ‖ **`Y4-PGCNC-MINE.bak` 是反面标本：受奖格自己 `2:multi` 65→**2**（−63pt），连带 `2:multi4` 62→23、`2:long` 58→38，全局 av 25→13、`nHome` 1→0**
  ⇒ **母本最强的那个 `mine` 家被整枚打掉**，夺1 还涨 4.8pt ⇒ **只看强度的快筛会把它当进步**。
- **结论（改口径）**：**"从母本画像推 shapeKey 的下场"这条规则作废**（与 R 队列 1/6、P 队列 4/8 同族，本夜第三次被自己的样本外测试打回）
  ⇒ FINDING §九.5 已划掉并指向 §七之十一；**别再拿窗口批量开臂**，要再涨只有 coldstart 造载体或改 `ppo-worker` 的归因面（**都要用户点名**）。
- 顺带：`Y1`/`Y3` 是本夜第一批**真正活的 64 宽起点**（第十四批补发现的死容量问题已修）⇒ 活容量既没救回规则、也没带来条件化。


### 第十四批补14（12-05 06:3x · 收工前复核：三枚 shapeKey 臂的家在**产品困难档 ε** 下照样站得住）

- 新调度 `measure13.sh`（`game-availability.mjs --prod=1 --games=60`，ε 从 `js/bots.js` 的 `DIFF_TIERS['lv:hard']` 现读，不写字面值；读数 `final60-prod.tsv`）：
  `T1-DRR3E-RING-COND.bak` `ring` 家 ε=0 78% → 产品档 **83%** ‖ `U3-JNDR-RING-COND.bak` 67% → **62%** ‖ `W1-RINGPPO-w64LIVE-COND.bak` 77% → **70%**（差都在 1σ≈6.5 内）。
  ⇒ **§二 那句"ε 让清单变长、不让牌桌变宽"在新家上同样成立**（并集 18→21~22 而逐局家几乎不动）⇒ 这三枚的"成家"不是 ε=0 的产物。
  ⚠ 条件化仍未做出来（受奖格依然不是唯一涨幅）⇒ 复核只加强"覆盖"那一半，不改变"变招"那一半的否证。


### 晚间小修（12-05 22:3x–22:4x · 复核白班 + 三处口径落地，**不动池、不动规则**）

- **裁决账补记**（[`docs/research/DECISIONS.md`](docs/research/DECISIONS.md)，上次落账是 D-36/11-27）：
  **D-37** 覆盖率判据权威从代码移到方法论（`POOL_QUOTAS` 整表删，`--pool` 只测量；⚠ 连带把 13:52 刚加的"候选双轨判定"也删了 ⇒ 候选入池现在没有覆盖率判据，留作待裁）；
  **D-38** 候选验收固定六环链（2P 考卷 → 2P 阶梯 → Stage-1 → **6 粒** `arena-noise-floor` → 人席 90210/90211 → `promote --dry`），
  依据是当天两枚血的教训：夜班 `U3-JNDR-RING-COND.bak` 只跑前两环时看着最好（60g 家 67% + 零回吐），补跑 2P 考卷才暴露 `beadburst 2.5%` 挂科；`PG-CN` 单粒 seed 82200 抽出 57.65 极值而 6 粒中位只有 30.38pt。
- **`--ecoMix` 的真实语义钉进源码**（[`training/proto2/ppo-worker.mjs:209`](training/proto2/ppo-worker.mjs#L209) 的 `continue` 上方加注释，**无行为改动**，`node --check` 过）：
  `useEco` 生效的局里 `spChoosers`/`poolOpps`/`arena2.roster` 固定天敌**一个都不喂** ⇒ `heavyfire/tankline/reflectspam/reflectmix/beadburst` 是"整程没遇过"而不是"测出来不动"（白班实测 `EXP15/EXP16`，`EXP22` 把 `PG-CN` 的 2P 规则替身从 1.3% 送成 45.9%）。同时登记进 [`docs/MEASUREMENTS.md`](docs/MEASUREMENTS.md) §7 第 11 条。
- **JN-DR 信念审计那张表补机会基线**（[FINDING-2026-12-05-jn-dr-belief-context.md](docs/research/FINDING-2026-12-05-jn-dr-belief-context.md) §三 后新增复核更正块，用**它自己的** `summary.tsv` 重算）：
  "条件内比例"= `condUses/uses` 缺分母对照，按 `condOpp/opportunities` 算富集后 **`tank` 84.3% vs 基线 86.9% = 0.97×（低于随机）‖ `armor` 1.08×（无判别力）‖ `transfer` 46.5% vs 6.6% = 7.09×（本表唯一强信号，原文却判它"弱项"）**；
  另 `cannon` 行串了列（写 0%，按 `condUses/uses` 是 7/9=77.8%）。⇒ 结论收窄成"belief 层只 `transfer` 站得住"，并登记进 MEASUREMENTS §7 第 12 条。
- **EXP 文档的覆盖验收口径改正**（[FINDING-2026-12-05-exp-next-training.md](docs/research/FINDING-2026-12-05-exp-next-training.md) §一 后新增更正块）：
  `EXP2-JNDR64-RING.bak` 的 `nHome=2 / 新增 ring 家 50%` 是 **20 局/格**读数，白班按 60 局/格重量后 **`nHome=0`**（`ring` 最佳格只有 `10:multi` 48%、全局 av 18%→**26%（+8pt）**、`unionArena` 16→18），
  与 `MEASUREMENTS.md` §7 第 4 条自述一致 ⇒ 验收语言改用 §155.1 政策尺（**Stage-1 `ring` 33→57 格**）+ `av +8pt`，别写"成家"。顺带记一处落盘不齐：`EXP2` 的 Stage-1 报告在 `scratch/EXP2-JNDR64-RING-s1.json`，与其余臂的 `scratch/skill-report/` 不同目录。
- **复核落盘（新增 `docs/research/evidence-2026-12-05-evening-audit/`）**：`*.log` 按本仓惯例不入 git（`.gitignore` 挡掉，只留在本地盘），**跟踪进去的是四组 TSV 读数**；关键数字已全部抄进本节与两份更正块。原始日志：`2p-JN-DR.log`（均值 **99.25%**/最差 90%，逐位复现白班数字）‖ `2p-U3-JNDR-RING-COND.log`（**89.94%**、`beadburst 2.5%`、`defreflectgun 70%` ⇒ 白班的"拒"成立，夜班推荐作废）‖ `2p-EXP2-JNDR64-RING.log`（98.00%/最差 77.5%）
  ‖ `exp2-vs-jndr-60g.tsv`（上面那组 60 局/格重量）‖ `repro-after-availabilityOf-refactor.tsv`（重构后同剂量重跑 `T1`/`DR-R3E`/`U2`，**14 列与夜间账逐位相同** ⇒ `be31ad49` 的库化没改语义）。
- **产物点名（补齐 24h 内未登记的晚间臂）**：`EXP2-JNDR64-RING.bak`（`f03a21278fda77a7`）‖ `EXP12-PGCN64-TANK.bak`（`4175c418b984c614`）‖ `EXP20-PROTH2-THREAT.bak`（`83e99d175a15007e`）‖ `EXP21-PROTH2-THREAT-2P.bak`（`9fe3a6d4bb4903de`）‖ `EXP22-PGCN64-TANK-2P.bak`（`3c1d6d40e487056b`）——均在 `scratch/arms/`，**未入池**；`EXP21` 的 `wid` 与 `HANDOFF-2026-12-05-night-plan.md` §1.2 记的一致。
- 白班清理合规性复核：3 枚落在池报告目录的候选 `EXP*.json` 已按 §24 **保相对路径**迁至 `Epirus-Web-artifacts-quarantine\cleanup-2026-12-05\champion-map\data\skill-report\`，`champion-map/data/skill-report/` 回到 37 份 = 盘上一致。

本段实测（定向，**不是整轮**）：`meta-repo 13/13` ‖ `meta-lint 3/3` ‖ `selftest2 38/38` ‖ `champion-gate --selftest 12/12` ‖ `knobs --check`（全集 35 ‖ 在用 33 ‖ 暗键 0）。


## v2.2.6 — 12-03（2P 并入 multi + 困难档恢复全贪心）

**这一版是什么**：删除独立 `standard` 模式，2P 三血并入 `multi`；池形态下 2P 困难/普通阶梯分不开（44.53% vs 45.31%，差 −0.79pt），给 `lv:hard` 加回 `eps2: 0`（仅 2P），2P 阶梯变为 **38.71 / 45.31 / 52.80**；5P 同 seed 500 局/档 A/B 逐位相同。另含导出负 HP 与回魂死亡去重。

- **模式统一**（[`js/core/rules.js`](js/core/rules.js)、[`js/ui/ui.js`](js/ui/ui.js)）：`standard` 与 `AVAILABLE_2P` 删除，`MODE_DEFAULT='multi'`；2P 3/4/5 血 = `multi` / `multi4` / `long`，2P 使用 30 张牌表、存活 ≤2 时多人专用卡自动禁用。2P 考卷 `examMode` 改为 `2p-multi`，98.25% / 最低 80% 复跑一致。
- **2P 难度阶梯**（[`js/train/bots.js`](js/train/bots.js)）：`lv:hard` 加 `eps2: 0`；`tierEpsAt` 只在 `nPlayers <= 2` 读它，5P 的 `tierEps` / 池 / 技能覆盖率不变。2P 8 seed×1000：hard 38.71 / regular 45.31 / sparring 52.80；hard−regular −6.60pt（95%CI≈[−8.68,−4.52]）显著。
- **产品修复**（[`js/ui/ui.js`](js/ui/ui.js)、[`js/core/resolve.js`](js/core/resolve.js)）：结算摘要导出不再钳负 HP（心形血条仍按 0）；回魂回合末置 `deadLogged`，同一角色同回合只报一次死亡，R48 补断言。
- **规则指纹与包**：两枚线上冠军包重记 `6330a28a`，权重逐字节未动；3P 考卷 55.2% 复跑一致。

## v2.2.5 — 12-03（条件挑衅连招修复 + 人多下雷规则 + 软带稀有技能扩容）

**这一版是什么**：修复 `ppo-worker.mjs` 挑衅连招激励错位（`ai++` 之前落账且未门控 `tauntedOppEp >= 2` 导致 `proto` 空刷），并依据「杂货铺仅少量显式规划且缺地雷判断、地雷应前期人多才埋且剩 ≤3 人完全不用」将 `alive >= 4` / `<= 3` 规则接进 `ppo-worker.mjs` 与 `supfit-gd.mjs`；训练并验证 4 枚 `hid2=64`（`19,681` 参数）PPO 新包替换 4 枚旧冗余包，保持 **36 枚（`hard 16 / soft 20`）** 池规模、继续软化 `soft` 带的同时提升池内稀有技能覆盖，同步版本与缓存戳至 `v2.2.5` / `?v=epirus225`。

- **训练管线规则修复**（[`training/proto2/ppo-worker.mjs`](training/proto2/ppo-worker.mjs)、[`training/proto2/supfit-gd.mjs`](training/proto2/supfit-gd.mjs)）：
  - `taunt` 条件连招：决策点记录 `tauntedOppEp`，将 `combo` 奖励移至 `ai++` 之后，严格仅在 `tauntedOppEp >= 2 && selfEp >= 2` 奖励 `transfer`/`miniT`、`tauntedOppEp == 1` 奖励 `reflect`、`tauntedOppEp >= 2 && selfEp < 2` 轻奖 `proto`，消灭 `0 EP` 刷 `proto` 退化。
  - `mine` 人数门控：解锁栏与 `ration6Pick` 限定 `alive >= 4` 才可下雷，PPO 按踩雷局存活人数加权（`>=5P +0.9`、`4P +0.6`、`<=3P` 无奖并给 `-0.8*payoffW` 惩罚）。
- **4 枚 `hid2=64` PPO 入池替换 4 枚旧冗余包**（[`docs/artifacts/`](docs/artifacts/)、[`champion-map/data/page/pool-members.tsv`](champion-map/data/page/pool-members.tsv)）：
  - `hard` 新入 2 枚：`TFW64-COMBO-PPO.bak`（替 `TFW64-CTRL-B1-PPO`，`Arena B +30.46pt`，`S1 win=55.75%`，`taunt:72 / transfer:52 / proto:81` 且 `G4/G5=0%/0%`）、`RGMNW64-MINE3-PPO.bak`（替 `PG-CN-S1200`，`Arena B +69.64pt`，`S1 win=53.67%`，`mine:14(279)` 呈 `2P/3P: 10/17 << 5P/8P: 78/174` 单调递增）。
  - `soft` 新入 2 枚（无 `dmgW`/`clearW`/`defTax` 战功膨胀，专补稀技且不抬软带难度）：`RGMNW64-SOFT-KIT.bak`（替 `PH-PG3-S600`，`Arena B +35.09pt`，`S1 win=45.83%`，`mine:22(467)` / 珠闭环 `66.7%`）、`LEW64-SOFT-KIT.bak`（替 `PH-S2`，`Arena B +16.59pt`，`S1 win=39.83%`，`laserEye:59 / firestorm:28 / curse:54 / railgun:4`，珠闭环 `94.4%` / 天火 `67%`）。
  - 稀有技能覆盖与梯度核验：`mine 3→5`、`laserEye 5→6`、`rod 6→7`（退池 2 枚纯 `proto` 冗余包后 `proto 5→3`）；`hard` Stage 1 均胜率 `51.98% → 52.19%`，`soft` 降至 `44.27% → 44.03%`。实测 `1500g` 阶梯保持显著单调：`multi` `0.7% / 4.3% / 11.9%`（`+3.67±0.57pt 6.4σ` / `+7.53±0.99pt 7.6σ`），`long` `3.2% / 8.2% / 20.2%`（`+5.00±0.84pt 6.0σ` / `+12.00±1.26pt 9.5σ`）。

## v2.2.4 — 12-03（6 枚 hid2=64 多技能 PPO 入池 + 36 枚冠军池覆盖与难度分层重构）

**这一版是什么**：绕开窄底座直接从不同扩容 `hid2=64`（`19,681` 参数）母本训练 6 枚多技能 PPO 新包入池，按实测强度重整 `champion-map/data/page/pool-members.tsv` 至 **36 枚（`hard 16 / soft 20`）**，同步提升池内稀有技能覆盖并重新拉开 `困难 / 普通 / 简单` 三档梯度（`multi` `+3.53±0.55pt 6.5σ` / `+8.33±0.98pt 8.5σ`、`long` `+4.20±0.79pt 5.3σ` / `+12.20±1.23pt 9.9σ`），同步版本与缓存戳至 `v2.2.4` / `?v=epirus224`。

- **6 枚 `hid2=64` 多技能 PPO 产物入册与入池**（[`docs/artifacts/`](docs/artifacts/)、[`champion-map/data/page/pool-members.tsv`](champion-map/data/page/pool-members.tsv)）：
  - `hard` 新入 4 枚：`LES2W64-BEAM-C4-PPO.bak`（Arena B `+63.07pt`，`S1 win=53.00%`）、`TFW64-CTRL-B1-PPO.bak`（`+27.65pt`，`win=52.25%`）、`TMW64-CHAIN-B2-PPO.bak`（`+27.57pt`，`win=50.25%`）、`PGCNW64-FIRE-C1-PPO.bak`（`+24.70pt`，`win=49.33%`）；`soft` 新入 2 枚：`LEW64-BEAM-C2-PPO.bak`（`+9.80pt`，`win=34.92%`）、`PGW64-FIRE-C3-PPO.bak`（`-1.83pt`，`win=46.75%`）。均完成 `90210/90211` 人席复测（`seatKill=0`）、`promote`、`measure-point` 入图及 `arena-noise-floor`、`exam4n-arena-1118` 补齐。
  - 池成员重整至 36 枚：淘汰 4 枚低贡献 `soft` 包（`R-GD12`、`L1B-S600`、`L1B-S1200`、`TF2-DR`），`PG-CN-S1200` 升入 `hard`，将 6 枚 `S1 <= 47.6%` 原 `hard` 包（含 `D234` 夹具锚 `DR-R3E`）下调至 `soft`。36 枚池稀有覆盖提升：`mine 2→3`、`cannon 3→5`、`miniT 3→5`、`laserEye 3→5`、`proto 4→5`、`taunt 4→5`、`transfer 4→5`、`armor 5→6`、`rod 5→6`、`firestorm 8→10`（`tank 7`、`mirror 1`、`purify 2`、`dualGun 2` 保持）；`hard` Stage 1 均胜率 `51.98%` vs `soft` `44.27%`。
- **训练脚本、自检与交接文档更新**（[`training/proto2/`](training/proto2/)、[`docs/research/`](docs/research/)）：
  - `net-banner.mjs` / `pg-train.mjs`：新增 `hid2 < 64` 起点未扩容警告（提示先跑 `widen-pack.mjs`），同步更新 [`training/proto2/selftest3.mjs`](training/proto2/selftest3.mjs) 的 `logPiOf` 对数域计算修复 `hid2=64` 大 logit 下溢假红。
  - [`training/proto2/ppo-worker.mjs`](training/proto2/ppo-worker.mjs)、[`ppo-train.mjs`](training/proto2/ppo-train.mjs) 与 [`supfit-gd.mjs`](training/proto2/supfit-gd.mjs)：补全 `miniT`/`laserEye` 解锁与收益口径，新增挑衅连招教师与交接备忘 [`HANDOFF-2026-12-03-skill-coverage.md`](docs/research/HANDOFF-2026-12-03-skill-coverage.md)、[`HANDOFF-2026-12-03-taunt-strategy.md`](docs/research/HANDOFF-2026-12-03-taunt-strategy.md)。
- **产品清单、演化图与难度阶梯重烘**（[`js/bundled-champion-pool.js`](js/bundled-champion-pool.js)、[`js/pool-manifest.js`](js/pool-manifest.js)、[`tools/diff-ladder-claims.mjs`](tools/diff-ladder-claims.mjs)、[`champion-map/`](champion-map/)）：
  - 重建整表与 36 枚分片包、更新 `fx-pool1203` 技能报告基准（[`champion-map/skill-report.html`](champion-map/skill-report.html)，`36 枚 missing=0`）、重跑 `pool-sync` 与演化图烘培，并在 `diff-ladder-claims.mjs` 登记 `1500` 局实测新梯度。

## v2.2.3 — 12-03（立体视图连续微元切向力矩旋转修复）

**这一版是什么**：修复 `v2.2.2` 在立体模式下（`3db`、立体 `map`、立体 `tree`）单指或鼠标**连续划过上下半区**（例如从下半区划圈或跨过中心线连续扫到上半区）时由于起手方向锁存导致后半程反向的问题，并同步版本号至 `v2.2.3` / `?v=epirus223`。

- **立体连续微元切向力矩旋转**（[`champion-map/viewer.mjs`](champion-map/viewer.mjs)、[`champion-map/index.html`](champion-map/index.html)）：
  - 移除 `makeRotState` 在按下时锁存 `yawDir` 的离散符号分支，改为每帧增量调用 `rotStep3D` 计算微元切向力矩：`dYaw = sign * (mx * sin(pit) * sy - my * sx) / (max(80, hypot(mx, my)) * 160)`、`dPit = sy / 200`（并就地增量夹在允许俯仰范围内，顶到底端立即回拉无死区）；其中沿圆周路径 `cos²θ·sin(pit) + sin²θ > 0` 恒定同号，彻底消除跨上下半区连续划动时的方向反转。
  - 在 `viewer.mjs` 触屏自检中新增 3D 连续逆时针划圆跨下半区→右→上半区→左的不抬指多步断言，验证每步 `dYaw < -0.02` 单调一致且四视图 `map-selfcheck` 全绿（`104 PASS / 0 FAIL`）。

## v2.2.2 — 12-03（移动端对局 6–8 人排版 + 演化图移动端上下栏收纳 + 上下半区跟手旋转修复）

**这一版是什么**：纯前端交互与响应式样式修复（规则、权重与冠军池不变，`34 枚：hard 17 / soft 17`）。修复手机竖屏下 6–8 人局页面被双栏对手撑宽横向溢出的问题、收敛冠军演化图手机端顶部/底部栏与浮层遮挡，并修复平面/立体单指及鼠标旋转在上半区拖动方向相反的 bug；页面缓存戳升级至 `?v=epirus222`。

- **移动端对局 6–8 人防撑宽**（[`css/style.css`](css/style.css)）：
  - `@media(max-width:960px)` 将 `.battle` 与 `#app.app-wide .battle` 改为 `minmax(0, 1fr)` 并为 `.battle > *`、`.mid > *`、`.side.opp2col .mpanel` 补齐 `min-width: 0`（防止 CSS Grid `auto` 最小宽撑破单栏布局）；`.side.opp2col` 在窄屏平板转为 `repeat(2, minmax(0, 1fr))`。
  - 新增 `@media(max-width:640px)`：手机竖屏下 `.side.opp2col` 切回单栏（避免与 6–8 人双列互相挤压），`.skillgrid` 收束为 `repeat(3, minmax(0, 1fr))`，并设 `html, body { overflow-x: clip }`（保留粘性对手速览条的同时消除横向溢出）。
- **演化图手机端栏高与图例收敛**（[`champion-map/viewer.mjs`](champion-map/viewer.mjs)）：
  - **底栏 `#fam` 防竖排撑高**：`@media(max-width:760px)` 为 `#fam .famtip` 加上 `flex: 0 0 auto; white-space: nowrap` 并收紧按钮高度，消除左侧提示文字被压缩折成十余行导致底部工具条占据约 180px 的问题，压缩为单行横向滚动条。
  - **顶栏 `#bar` 与浮层 `#legend` / `#stat` 手机端精简**：`<=760px` 下默认仅保留核心视图/立体/拖动交互/复位按钮及新增 `#mobBarBtn`（`更多 ▾`）折叠抽屉（desktop `>760px` 布局保持不变）；新增 `#mobLegBtn`（`图例 ▾`）默认收纳大块图例并将 `#stat` 限制为 2 行紧凑摘要，释放手机端中间画布可视区。
- **上半区旋转方向与平面 2D 极角旋转修复**（[`champion-map/viewer.mjs`](champion-map/viewer.mjs)）：
  - `applyRotateStep` / `camPivotClient` 在平面地图态（`map` `elev <= 0.05`）改为绕视图中心 `(cx, cy)` 做 2D `atan2` 极角跟手旋转（上下左右四象限均按手指方向转动）；在 `3db`、立体 `map` 与立体 `tree` 中于按下/触碰时锁存 `yawDir = y0 < pivotY ? 1 : -1`，使下半区与上半区横向拖动旋转均跟手而不反向；补充平面与 `3db` 上下半区鼠标及单指触屏旋转自检用例并重建 [`champion-map/index.html`](champion-map/index.html)。

## v2.2.1 — 12-02（PCA 软拐点平滑展开演化图投影 + A6/A3 跨环境替补收口 + 长程阶梯与全量门禁认证）

**这一版是什么**：在 `v2.2.0` 基础上收口了两项工作：将演化图 `t-SNE` 投影由随机初始化与硬边框钳位升级为确定性 PCA 初始化＋主轴旋转对齐＋C¹ 软拐点平滑展开（不依赖缺失权重、保留局域邻近结构同时消除四角挤成直线贴边），并将跨环境新替补 `DG-PG2-ECO-A6`（`hard`）/ `DG-PG2-SOFT-A3`（`soft`）补齐 `90210/90211` 标准人席测数、清除 `invited=1`、补齐 `--mode=long` 1500 局阶梯实测，同步版本与缓存戳至 `v2.2.1`（`?v=epirus221`）。池保持 **34 枚（`hard 17 / soft 17`，`fam 28` 10 枚）**。

- **演化图投影与画布布局重构**（[`champion-map/proj-tsne.mjs`](champion-map/proj-tsne.mjs)、[`champion-map/viewer.mjs`](champion-map/viewer.mjs)、[`champion-map/data/feasibility.tsv`](champion-map/data/feasibility.tsv)）：
  - **PCA 初始化＋主轴对齐＋软拐点平滑展开**：`proj-tsne.mjs` 新增确定性 `pcaInit(DIM)`（替代早先依赖 PRNG 的初始化与内缩偏斜）、`pcaAlign2D` 主轴对齐与 `smoothSpread2D`（`knee=0.80, pad=0.22`，核心线性保留局部邻域、尾部以 C¹ `log1p` 平滑外延并彻底移除正方形硬边框钳位）；`viewer.mjs` 的 `setProj()` 按当前视图点集动态重算 `recomputePV(PCUR)`、`drawMap` 提升画幅填充至 `0.93 / 0.90` 并约束 `#stat` `max-width: calc(100% - 320px)` 避免与右侧图例重叠；同步重跑全库 `1097` 枚坐标（`rebuild-map.mjs` 页内自检四视图 **`104 PASS / 0 FAIL`**），并合并清除 `feasibility.tsv` 中 `DG-PG2-ECO-A6` 重复行。
- **跨环境新替补入池与演化图对比样本入册**（5 枚新产物点名，`fam 28` 维持 10 枚）：
  - `DG-PG2-ECO-A6`（[`docs/artifacts/DG-PG2-ECO-A6.bak`](docs/artifacts/DG-PG2-ECO-A6.bak)）替 `MNW64-ECO` 入 `hard`；`DG-PG2-SOFT-A3`（[`docs/artifacts/DG-PG2-SOFT-A3.bak`](docs/artifacts/DG-PG2-SOFT-A3.bak)）替 `DG-PG2` 入 `soft`；同批对照与失败代表 `DG-PG2-ECO-A9-COV.bak`、`DG-PG2-SOFT-A5.bak`、`DG-PG2-SOFT-A7.bak` 归档入图，地图与趋势页新增 `arS` 标签辅助定位。
- **标准人席、难度阶梯复测与版本收口**：
  - **90210/90211 标准人席补齐与去 `invited`**：对 `DG-PG2-ECO-A6` 与 `DG-PG2-SOFT-A3` 补跑 `probe-human-seat`（200 局 × `multi,long` × `90210/90211`），两批 `multi` 最大格 `0.0% / 0.5% / 2.0%`、`long` 最大格 `3.5% / 4.0%`，两席均 **`seatKill=0`**；写入 [pool-seat-90210.tsv](champion-map/pool-seat-90210.tsv) / [pool-seat-90211.tsv](champion-map/pool-seat-90211.tsv)，将 `pool-members.tsv` 的 `invited=1` 清零回归自动审计（`pool-add --audit` `34/34` `bad=[]`，`check-canonical-seat` 34/34 通过）。
  - **1500 局 `--mode=long` 难度阶梯实测**（`tools/probe-diff-ladder.mjs --pool=1 --surrogate=rule --pairs=1 --games=1500 --seed=77000 --mode=long`）：困难 `3.9%` < 普通 `7.7%`（`+3.80 ±0.86pt = 4.4σ`）< 简单 `20.1%`（`+12.40 ±1.22pt = 10.1σ`）；联合 `multi`（`0.07% / 5.07% / 11.47%`）更新 [`tools/diff-ladder-claims.mjs`](tools/diff-ladder-claims.mjs)、[`index.html`](index.html)（`?v=epirus221`）、[`README.md`](README.md) 与 `CHANGELOG.md`，并重烘 34 分片包与全图页面。

## v2.2.0 — 12-02（PPO 跨环境多技能训练 + 5 枚 `hid2=64` hard 主力迭代 + 演化图全触屏与紧凑顶栏 + 全图缺测清零）

**这一版是什么**：在保持 `js/core/` 规则与零新增 `EPIRUS_*` 环境变量（35/40）的前提下，将训练侧 PPO 管线升级为跨环境多技能分散训练（`--ecoMix` + `--unlock`/`--unlockProb` + `--payoffW`）并完成 5 枚 `hid2=64`（`fam 28`）`hard` 主力的替补换代；同时对 `champion-map/` 查看器（及 `skill-report.html`、`trends.html`）完成左键旋转防手势冲突切换、双指触屏捏合缩放/平移适配、顶部 `#bar` 折叠收纳（5 行 → 2 行）及唯一缺测包 `nov22-c3b-kw100` 过线补测（全库 `1092/1092` 没量清零），并同步升级 `README.md` 与页面缓存戳（`?v=epirus220`）。池保持 **34 枚（`hard 17 / soft 17`）**。

- **PPO 跨环境多技能机制升级**（`training/proto2/ppo-train.mjs`、`ppo-worker.mjs`）：
  - `--ecoMix` 接入 `OPP_SPECS` 分层对局生态（`turtleWall`、`heavyFire`、`econBurst`、`meleeTempo`、`curseChaos`）；`--unlock`/`--unlockProb` 仅在真实战术触发窗内注入条件探索（保持 unperturbed `oldLogPi` 并跳过探索步的 KL 早停异常值，避免 `targetKl` 误中断 epoch）；`--payoffW` 对接 `js/core/resolve.js` 的 `blocked` / `reflect` / `tank` 破防 / `过载炮` 3 阶段吸蓝 / `地雷` 炸伤（`attributedTo`）真实收益。
  - **缺省同源复现（AGENTS §17）**：不传新旗标时 `FS-PPO-6K.bak --games=192 --seed=777` 修改前后产出权重 `wid` 逐位一致（`c9611d7c4deffe35`；v2.1.63 与 v2.2.0 两版同值）；受控 A/B（`AB-FSW64-ECO` vs `AB-FSW64-CTRL`）实测跨环境 `switchJs` `0.1370 → 0.1837`（`+34%`），`TAR9W64-ECO` 相比 `TA-R9` 跨环境胜率 `42.29% → 48.13%`、`tank 90 → 220`。
- **5 枚 `hard` 冠军包 `hid2=64` 升级入池**（全员通过 `selftest3`、`promote --dry --support=2` 零阻断、`90210/90211` 人席 `seatKill=0`、6 粒 seed Arena 噪声地板标定与 Stage 1/2 重测，全部归入 `fam 28`）：
  - `DGW64-PPO`（[`docs/artifacts/DGW64-PPO.bak`](docs/artifacts/DGW64-PPO.bak)，替 `DG-H1-S1200`）：单粒 Arena B `+41.4 → +60.3pt`（6 seed 中位 `+43.0pt`）、跨环境胜率 `35.63% → 48.96%`（`+13.33pt`）、`switchJs` `0.0551 → 0.1176`（`+113%`），Stage 1/2 并集 `18/30` / 强度 `24` 技，保留 `dualGun/mirror/rod` 专精生态位。
  - `MNW64-ECO`（[`docs/artifacts/MNW64-ECO.bak`](docs/artifacts/MNW64-ECO.bak)，替 `MN-H2-FIX2`）：单粒 Arena B `+49.6 → +70.8pt`（6 seed 中位 `+52.9pt`）、跨环境胜率 `36.88% → 45.42%`（`+8.54pt`）、Stage 1/2 并集 `15/30` / 强度 `23` 技，`long page` 同时覆盖 `mine/proto/tank/cannon/purify/jinshield` 与珠闭环 ✓。
  - `PROTW64-ECO`（[`docs/artifacts/PROTW64-ECO.bak`](docs/artifacts/PROTW64-ECO.bak)，替 `PROTO-H2`）：单粒 Arena B `+38.6 → +60.3pt`（6 seed 中位 **`+71.0pt`**）、`MxC/MxCL = 0.3208 / 0.3285`、跨环境胜率 `36.46% → 52.29%`（`+15.83pt`）、`tank 0 → 22`、Stage 1/2 并集 `18/30` / 强度 `25` 技。
  - `TAR9W64-FIX`（[`docs/artifacts/TAR9W64-FIX.bak`](docs/artifacts/TAR9W64-FIX.bak)，替 `TA-R9`）：单粒 Arena B `+30.2 → +49.6pt`（6 seed 中位 `+55.2pt`）、Stage 1/2 并集 `19/30`（`tank 90 → 170`、`armor=1006`、`switchJs=0.1491`）/ 强度 `25` 技，保持 `90210/90211` `long` 反弹人席 `seatKill=0`。
  - `PGW64-ECO3`（[`docs/artifacts/PGW64-ECO3.bak`](docs/artifacts/PGW64-ECO3.bak)，替 `PGW64-PPO-6K`）：6 seed Arena B 中位 `+56.9pt`（极差 `16.2pt`、`long arR +41.7 → +68.5pt`、`MxCL 0.0755 → 0.3179`）、Stage 1/2 并集 **`20/30`**（`a-multi` 用出 `27` 技、`a-long` 有效命中 `24` 技，覆盖 `tank/cannon/mine/dualGun/mirror/purify/firestorm/rod`）/ 强度 `25` 技。
- **演化图交互 / 触屏 / 顶栏与缺测收口**（`champion-map/viewer.mjs`、`build-skill-page.mjs`、`build-trends.mjs`）：
  - **右键防手势冲突与全触屏支持**：`map` / `tree` / `3db` 顶部新增 `#bdrag`（`左键/单指：旋转 ↻` / `平移 ✥`，在 `3db` 与立体地图自动切至旋转态，支持 `Alt/Shift`+左键与中键辅助，避免网页右键拖拽触发浏览器手势）；接入完整单指/双指 `touchstart/move/end/cancel` 捏合缩放、双指平移、图例范围轴触屏拖拽及 `@media(max-width:760px)` 移动端响应布局（含 `skill-report.html`、`trends.html`）。
  - **顶部 `#bar` 折叠精简与缺测清零**：`#bar` 收纳 `#barMoreBtn`/`#barMore`（`T`、细调、`F窗口`、点大小、底色）与 `#bisodet`（`壳阈值`/`带宽`/`网格`/`场`），精简内联冗余提示后三维行为轴顶栏从 5 行压至紧凑 2 行（`1600×900` 实测）；从 `cleanup-2026-12-02` 隔离区核验 SHA256 取回在册 `nov22-c3b-kw100` 权重并跑通 `feas.mjs`（`okLong=1 / okShort=0`）回写 [display.tsv](champion-map/data/display.tsv) 与 [feasibility.tsv](champion-map/data/feasibility.tsv)，`coords-view.tsv` `1092/1092` `没量=0`（长程过线 `299/1092`）。
- **全池 Stage 1 重扫、难度阶梯复测与产物构建**：夹具 `fx-pool1202a`（修正 `real-opponents` 与 `pool-members.tsv` 对齐：`DGW64-PPO,DG-PG2,DR-R3E,FS-PPO-6K,JN-DR`）全池 34/34 重扫通过；1500 局 `probe-diff-ladder`（`multi`: 困难 `0.4% < 普通 5.2% < 简单 10.9%`，`8.0σ / 5.8σ`；`long`: 困难 `3.7% < 普通 7.1% < 简单 20.1%`，`4.0σ / 10.6σ`）四步全 ≥4σ 并同步 `diff-ladder-claims.mjs`；`index.html`、`README.md`、`CHANGELOG.md` 升至 `v2.2.0` / `?v=epirus220` 并重烘池分片与演化图（`1092` 行，`map-selfcheck` 四视图 `104 PASS / 0 FAIL`，`gate-all --auto` 5 道全绿）。

## v2.1.63 — 12-01（训练栈与 AI 实力升级 + PPO 新家族归位 + 难易带平衡换档 + 新手引导与 P0/P1 体验完善）

**这一版是什么**：`js/core/` 随同批 P0 规则修复换代（全息屏障优先/兜底、大雷同层互劈不互标无效化、全灭判胜排除自伤；激光眼 / 原型制御维持现行 `V0` 规则），规则指纹 `b0307d55 → d6f9e421`，两个线上 bundle meta 已同步；在 `obs6`（`v:92` / `S1o`）主线落地 Clipped PPO + MLP 评论家 + 稀缺态锚缓冲训练管线与 Net2WiderNet 无损扩容（`hid2: 24 → 64`），并完成 5 枚冠军池弱点/主力载体的升级换代；同步纳入已验收的 P0 修复与 P1 新手引导、音效及战报回放升级。池保持 **34 枚（`hard 17 / soft 17`）**。

- **PPO + Net2WiderNet 训练管线升级**（`training/proto2/ppo-train.mjs`、`ppo-worker.mjs`、`widen-pack.mjs`、`pg-lib.mjs:dEntropy`、`training/train.mjs --mode=ppo`）：实现 Clipped PPO（多 epoch minibatch + approx-KL 早停 + GAE）、仅训练期存在的 MLP Critic（48→64→32→1）、稀缺技能窗口经验锚缓冲（AnchorBuf）、`--freezeBaseCand` 扩容后底座冻结、Self-Play + 强池对手混抽及 `worker_threads` 确定性多核并行（`workers=1/4` 同 `wid`、`workers=8` 实测 `61.9–78.6 g/s`）；Net2WiderNet 经 `selftest3` 6/6 与 `browser-parity` 全绿验证（`max|Δlogit| = 0.00e+0`），零新增 `EPIRUS_*` 旋钮（维持 35/40）。
- **5 枚冠军池升级换代**（均通过 `promote --dry --support=2` 零阻断、90210/90211 人席 `seatKill=0`、24 锚点前线 `Arena B` 及 Stage 1/2 技能普查 `fx-pool1201a` 全池 34/34 统一重测）：
  - `hard` 替换：`PGW64-PPO-6K`（[`docs/artifacts/PGW64-PPO-6K.bak`](docs/artifacts/PGW64-PPO-6K.bak)，`hid2=64` 19,681 参数，替 `PG-DR`：`Arena B` `+15.91 → +55.57pt`、`exam-4n` C 尺 `+0.1003 → +0.1835`、三方对撞 `71.43%` vs `10.49%`、`G4/G5 mean = 0.0% / 0.0%`）；`FS-PPO-6K`（[`docs/artifacts/FS-PPO-6K.bak`](docs/artifacts/FS-PPO-6K.bak)，替 `FS-DR`：`Arena B` `+14.45 → +52.54pt`、`exam-4n` C 尺 `+0.1124 → +0.2286`、废电率 `65.7% → 11.1%`、珠闭环 `91.7%` / 天火闭环 `78%`）；`TN-PPO-P2`（[`docs/artifacts/TN-PPO-P2.bak`](docs/artifacts/TN-PPO-P2.bak)，替唯一负分硬带成员 `TN-S5`：`Arena B` `-2.57 → +44.35pt`、`exam-4n` C 尺 `+0.1077 → +0.1764`、保留全息屏障并修复纯防刷局）。
  - `soft` 替换：`LES2-PPO-6K`（[`docs/artifacts/LES2-PPO-6K.bak`](docs/artifacts/LES2-PPO-6K.bak)，替 `LE-S2`：`Arena B` `-2.52 → +37.53pt`、`exam-4n` C 尺 `+0.0385 → +0.1499`、珠闭环 `89.1%` / 天火闭环 `72%`）；`RING-PPO-P2`（[`docs/artifacts/RING-PPO-P2.bak`](docs/artifacts/RING-PPO-P2.bak)，替原全池最低 `SOFT-RING-C3G25`：`Arena B` `-32.56 → +53.87pt`、`exam-4n` C 尺 `-0.0165 → +0.1283`、对撞 `62.41%` vs `16.48%`）。
- **PPO 新家族（`fam 28`）与失败/消融代表补档**：[`family-classifier.mjs`](champion-map/pipeline/family-classifier.mjs) 新增 `ppo`（`PPO 强化`）方法识别；补录 3 枚代表性失败/消融包进图（[`TN-PPO-6K.bak`](docs/artifacts/TN-PPO-6K.bak) 人席 `只防御` 27% 过线前缺陷态、[`RING-PPO-6K.bak`](docs/artifacts/RING-PPO-6K.bak) 体检 `场B 清场=0.00` 失败态、[`BENCH-LES2-ppo-w64f.bak`](docs/artifacts/BENCH-LES2-ppo-w64f.bak) `hid2=64` 冻结底座消融臂），并修正 `TN-PPO-P2` / `RING-PPO-P2` 直系父节点，将全部 8 枚 PPO + Net2WiderNet 产物统一归入 `fam 28`（`2.0 obs6 Clipped PPO + Net2WiderNet`）。
- **难易带 3 对 3 平衡换档（保持全部分层稀疏技能覆盖不丢失）**：针对 `soft` 强包与 `hard` 弱点倒挂问题，经 `pool-add --dry` 全员靶向 `seatKill=0` 验证后执行对位互换：`LES2-PPO-6K`（Arena B `+37.5pt`, 替 `FS2-LE26` `+14.5pt`, 保住 `laserEye+firestorm+curse`）、`PUR-DR`（`+26.7pt`, 替 `PUR-H1-S600` `+16.6pt`, 保住 `purify+drain+ring`）、`RING-PPO-P2`（`+53.9pt`, 替 `MT-TAC-B2K` `+10.6pt`），使 `hard` 成员下限从 `+10.6pt` 抬至 `+17.5pt` 且两侧仍覆盖全部 21 项稀有技能。
- **换档后难度阶梯实测**（`tools/probe-diff-ladder.mjs --pool=1`）：`5P multi`（1500 局）`困难 0.1% < 普通 5.1%`（`+5.00 ±0.57pt = 8.8σ`）`< 简单 10.9%`（`+5.80 ±0.98pt = 5.9σ`）；`5P long`（1500 局）`困难 4.1% < 普通 7.9%`（`+3.73 ±0.87pt = 4.3σ`）`< 简单 20.1%`（`+12.20 ±1.23pt = 9.9σ`）；`2P standard`（1000 局）`困难 44.6% / 普通 43.4% / 简单 52.1%`。
- **规则引擎 P0 修复**：全息屏障优先于无极变速次轮八卦，并在自身架势被穿透/八卦判定失败时兜底生效；大雷同层批量（含 ≥3 人环形互劈）各自按入口快照完整结算、不互标无效化；全灭判胜的累计伤害排除自伤。规则指纹 `b0307d55 → d6f9e421`，两个 bundle meta / `tests/spec.js` / `docs/RULES-NP.md` 同步；2P 考卷 98.25%、3P 55.2% 复测。
- **P1 新手引导 / 体验升级**：新增 `js/ui/guide.js`（首局引导与 QA 指引）、`js/ui/sfx.js`（Web Audio 合成音效）、`js/ui/replay.js`（对战复盘）；同步纳入 `rules-panel.js`、`pool-loader.js`、`train-server.mjs`、`ui.js` 与 `style.css` 的体验及兼容修复。
- **缓存戳与产物同步**：`index.html`、`README.md` 与 `CHANGELOG.md` 同步升至 `v2.1.63` / `?v=epirus2163`，已通过 `build-pool-bundle.mjs --split`（34 枚分片 + 整表）与 `champion-map/rebuild-map.mjs`（`shot` 页内自检 `101 PASS / 0 FAIL`）重烘，退役旧成员报告已按相对路径备份至仓外隔离目录。

## v2.1.62 — 12-01（规则校正：全灭判胜按归因计入无来源伤害；净化清无极变速次轮八卦）

**这一版是什么**：修两条规则语义缺口 + 注释/死字段清理；不改池、不改权重、不改训练配方。池保持 34 枚（hard 17 / soft 17），规则指纹换代 c61298e6 → b0307d55，两个线上 bundle 的 meta 已同步。

- **全灭判胜归因**：checkOver 原先只累加 damage.source，而天火 / 地雷 / 爆头按 R57 必须是 source:null ⇒ 对称 1:1（A 天火 1 ‖ B 枪 1）会被判给持枪方。现给 damage 事件增加独立的 attributedTo（天火 / 地雷 / 爆头分别归因给引爆者 / 埋雷者 / 狙击手；source:null 的 R57 语义不变），checkOver 走 attributedTo（无则回落 source）；训练侧 kill-reward 的既有 mineFrom / fireFrom / transferBy 口径不变，只同步补丁锚。反证：新增 R1b spec，旧实现会红。
- **净化清无极变速次轮八卦**（用户裁定 2026-12-01）：purgeSelf 补 baguaExtra / guardNext；R60 文档与 R60b spec 同步。次序：狙击在 ⑥a 先于净化 ⑥b，枪 pri2 更早 ⇒ 清掉次轮八卦不会追回本回合已结算的伤害，只清状态本身；用户已接受。
- **训练补丁兼容**：kill-reward-lib 的 evAnchor / fireAnchor 随 damage 事件行更新，patchResolve 仍通过（node --check 验证）。
- **文档 / 死字段**：ui.js 的 standard=100 旧注改为 45（v2.1.1 起）；rules.js 头 R1..R65 → R1..R70；bots.js 长注加 12-01 正序声明（历史翻序保留为历史）；state.js 删 tauntFrom / tauntTo 死字段。
- **考卷复测**：2P 20 基准 × 40 局 98.37% → 98.25%（−0.12pt，1 局）；3P eval-5p 40 局 55.4% → 55.1%（−0.3pt）；权重逐字节未动，差异来自全灭归因的边角局。两个 bundle meta 的 examScoreAtBuild / examAt 已按现测更新。
- **验证**：spec 98/98（+2）‖ smoke 通过（新增规则说明页 4 表 / 30 技能断言，此前零门禁）‖ battle-test 5P 困难完整局通过、0 JS 错误。
- **缓存戳**：index.html ?v=epirus2149 → epirus2162（19 处），bundle meta 换代后浏览器不会继续用旧包。
- **池加载缓存**：js/pool-loader.js 的分片请求改内容寻址（?v=<成员 wid>）、整表请求改清单成员 wid 的哈希；三处手写 ver（index.html / manifest / pages.yml）漂移不再能让旧缓存覆盖新池。本地 HTTP 实测 2 席分别请求 ?v=56b5149bd92f2fb5 / ?v=1fe874c317e3cf6e，packsReady=true。
- **池 / 指纹**：池 34 枚不变；规则指纹 b0307d55；D16 由两个 bundle meta 承接。

## v2.1.61 — 12-01（`TA-R9` 零训练跨档进 `hard` 替 `TK-FS4`：摘掉全池最大"盲贴被挡"源，池 35 → 34）

**这一版是什么**：把现役 `soft` 成员 `TA-R9` 直接跨档进 `hard` 的空出席位，退役 `TK-FS4`——**一克训练算力都没花**。P1-A0 的判定（`docs/research/PLAN-2026-11-30-next-phase.md` §Phase 1）证明瓶颈不是"练不动"而是"没席位"：`TA-R9` 早就是 `tank=27 / armor=101 / curse=0` 且两道闸全过，而 `hard` 里那尊第二 `tank+armor` 载体是全池最差的一枚。池规模 `hard 17 / soft 17 = 34`（**有意缩池，见下**），`fx-pool1129c` 夹具不换代号，规则指纹 `c61298e6` 不变。

- **换席依据（三条读数都是现成的，本批只做了跨档与重烘）**：`TA-R9`（[`docs/artifacts/TA-R9.bak`](docs/artifacts/TA-R9.bak)，`wid=d940327eeb477271`）Arena B 6 粒 **全正、中位 `+50.19pt`、批间极差 `26.35pt`** `[30.19, 31.93, 46.61, 53.77, 56.47, 56.54]`；被替的 `TK-FS4` 是 **中位 `−3.40pt`、极差 `62.76pt`、6 粒里 3 粒负**。`promote --dry --support=2` **0 阻断**（场A 还手率 29.3%、五道地板全过），`90210/90211` 人席 **`seatKill=0`**（multi 最大格 `2.5% / 1.00`、long `7.5% / 3.57`）。
- **摘掉的是全池最大被挡贴源**：`TK-FS4` 贴出手 `1546` / 落地仅 `270`（落地率 **`17%`**，11-30 夜班给 `tools/firestorm-closure.mjs` 新加的 `landRate` 那一列就是为抓它）；`TA-R9` 同列是 **`0.75`、`blindStick=0`**。`hard` 的天火引爆覆盖**没有退化**——摘除后仍有 `FS-DR`（`firestormOk=587`）与 `FS2-LE26`（`452`）两枚在打，`PG-CN` 6。重烘 `champion-map/data/firestorm-closure-1124.tsv` 到 34 枚（`只贴不爆` 名单里 `TA-R9` 由 soft 改记 hard）。
- **夹具不换代号的依据（钉死，防下一班误 bump）**：`pool-members.tsv` 的表序约定是「`hard` 块 + `soft` 块，块内按 id 字母序」，而 `real-opponents = hard[:4] + soft[:1]`（表序）。跨档后 `TA-R9` 落 `hard` 第 **15** 位、`hard` 头四仍是 `DG-H1-S1200 / DR-R3E / FS-DR / FS2-LE26`，`soft` 头一仍是 `DG-PG2` ⇒ 与 [`fixtures.tsv`](champion-map/data/skill-report/fixtures.tsv) 声明的五个名字**逐名相符** ⇒ AGENTS §7「不同夹具不混表」的前提成立，旧读数继续可比。
- **裁定：接受 34 枚，不补 soft**。依据 = 11-30 夜班 15 臂里**没有任何一枚**达到入池线的 soft 级候选（`TM-CW25-F1` 做到 `win 49.25 / curse 25→9` 但 `miniT 4→2`；`LE-SURG-A9` 的 `win 47.17 / 花珠 6→49` 靠动 `cand` 换来，而 `cand` 一动场B 就掉 `−1.71~−2.51`；`PROTO-*` 系列被 §153 结论 J 判成"覆盖与场B 互斥"）。用一枚不达标的包把数字填回 35 = 违反池契约的两道闸，且会让"池有 35 枚"这句话虚高。补 soft 另开一笔，走完 `promote --dry → measure-point --bake → pool-add → 门` 全链再谈。
- **退役与保全**：`TK-FS4` 摘出池表（`tools/pool-add.mjs --retire`）；raw 报告（曾测于 11-29 · 并集 `15/30`）与 `js/pool-packs/TK-FS4.js` 分片**按原相对路径**迁入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-01-tk-fs4-retire\`（AGENTS §24：不做物理删除；该目录已加进 `tools/quarantine-prune.mjs` 的保留名单）。`.bak` 与 `registry.tsv` 行按 11-30 `TF-DR / RG-MN` 那笔的先例留在仓内（`status` 仍 `active` ⇒ 墓碑账只登记"文件已不在盘"的产物，本枚不适用）。
- **验收链（全绿，都不是整轮）**：`map-selfcheck` 四视图 `101 PASS / 0 FAIL` ‖ `pool-add --audit` `members=34 bad=[]`（`dupWid=0 / seatUnknown=0 / arenaUnknown=0`）‖ `check-canonical-seat` **34 枚 × 1 对** ‖ `probe-pool` `hard` 17 枚 840 局 × 2 全同局（`0/840 / 0/840`）‖ 定向门 `ship-pool 1/1 ‖ ship-promote 19/19 ‖ ship-feas 10/10 ‖ probe-instruments 33/33 ‖ ui-contract 8/8` ‖ `audit-register-coverage` exit 0（34/34 覆盖，见 `docs/research/AUDIT-2026-11-30-repo-hygiene.md`）。
- **难度阶梯当场复测（池一改，账的"过期"判据抓不到，所以自己重跑）**：`node tools/probe-diff-ladder.mjs --pool=1 --surrogate=rule --pairs=1 --games=1500 --seed=77000`——`multi` 档带 困难 `0.3%` / 普通 `5.1%` / 简单 `11.0%`，相邻配对差 `+4.80 ±0.58`（8.2σ）与 `+5.87 ±0.97`（6.0σ）；`long` 档带 `4.5% / 7.9% / 19.7%`，`+3.47 ±0.90`（3.9σ）与 `+11.73 ±1.25`（9.4σ）⇒ **两条 pool 档阶梯仍严格正序且四步全 ≥2σ**，"现役三条难度阶梯严格单调"这句话有当场出处。`single:*`（不掺池）两档与账同形，未动。

- **同批修掉一条口径分叉（卫生清理的副产物，比换席本身更要紧）**：`champion-map/pack-id.mjs` 的 `packArr` 与 `tools/audit-lib.mjs` 的 `loadChamp` 取 `.bak` 的**第一个** `EPIRUS_CHAMPION_3P =` 赋值，而 `training/proto2/arch2.mjs` 的 `readPack2` 注释明写"只认**最后一个**" ⇒ 一枚历史上被手工叠成两块载荷的文件会在两条链上读成两套权重。修法不是统一取向，是**有歧义就不许跑**：`readPack2` 见到 >1 个赋值直接抛（报字符偏移），`tools/champion-gate.mjs:221` 与 `training/proto2/breadth2.mjs:56` 那两处 `catch { raw = null }` 改成只吞"不是 2.0 容器"这一合法分支。回程对照：37 枚在册/臂产物改前改后 wid 逐位相同。病案与仍未裁的"哪一块才算 TK-FIELD-H2"见 `docs/METHODOLOGY.md` §154。

## v2.1.60 — 11-30（`TF-DEWASTE-A1` 入 `hard` 替 `TF-DR`、`RGMN-SOFT-A1` 入 `soft` 替 `RG-MN`：双路冻结编码器去废蓄、`2P legacy` 退役）

**这一版是什么**：在 `v2.1.59` 验证有效的「冻结 `seatEnc..ctx` 编码器 + `railgun#spend` + 负 `charge` 塑形 + 核心技能 `klTilt`（不用 `fieldB`）」去废蓄配方上，一举完成两枚现役高废蓄载体的绿色升级，并正式纳入 `09eda843` 的 `2P legacy` 退役口徑。池规模保持 **35 枚（`hard 17 / soft 18`）**、全池 `selftest3` 全绿，规则指纹 `c61298e6` 不变。

- **`hard` 候选 `TF-DEWASTE-A1`**（[`docs/artifacts/TF-DEWASTE-A1.bak`](docs/artifacts/TF-DEWASTE-A1.bak)，`wid=5ae4e33f2aedf2a0`，替 `TF-DR`）：Stage 1 **`win=51.92% / union=17 / transfer=30 / bigT=20 / drain=10 / curse=2`**（较 `TF-DR` `48.00% / transfer=29 / curse=9` 全面提升），过期电珠 **`94→32（−66.0%）`**（`34/2/32`）；Stage 2 **25 技 / 消融 9 核（日志 10 格，含 `transfer, bigT`）**；`exam-fb` `场B 0.70/局（农民 100%）`；`promote --dry --support=2` **0 阻断**（`G(multi)=4.44 / G(long)=4.98`，墙 `17.9/局`，`G4` 最坏 `9%/60%`，`G5` 最坏 `1%/25%`）；`90210/90211 seatKill=0`（`multi ≤0.5% / long ≤5.0%`）；Arena B 6 粒全正、中位 **`33.2059pt`**（均值 `+34.63pt`）、极差 `57.1328pt`；建图 `FAM27`，`H=53.3 / S=1.51`。
- **`soft` 候选 `RGMN-SOFT-A1`**（[`docs/artifacts/RGMN-SOFT-A1.bak`](docs/artifacts/RGMN-SOFT-A1.bak)，`wid=be6da7260872ccc4`，替 `RG-MN`）：Stage 1 **`win=49.75% / union=14 / mine=18 / railgun=3 / curse=0`**（较 `RG-MN` `43.33%` 提 `+6.42pt`），过期电珠 **`442→86（−80.5%）`**（`115/26/86`）；Stage 2 **22 技 / 消融 7（含 `mine`）**；`exam-fb` `场B 4.00/局（Δ+1.30 OK）`；`promote --dry --support=2` **0 阻断**（`G(multi)=4.28 / G(long)=3.71`，墙 `12.85/局`，珠经济闭环 `✓ 0.50`，`G4` 最坏 `1.7%/60%`，`G5` 最坏 `1%/25%`）；`90210/90211 seatKill=0`（`multi 0% / long ≤4.0%`）；Arena B 6 粒全正、中位 **`20.8586pt`**（均值 `+24.81pt`、较 `RG-MN` 消除 2 粒负点并涨 `+16.34pt` 均值）；建图 `FAM27`，`H=56.7 / S=1.49`。
- **`2P legacy` 退役（`09eda843` 并入本版口径）**：`tools/probe-diff-ladder.mjs` 默认并唯一合法替身为 `rule`（`--surrogate=legacy` 响亮退出 2，`--tgt` 移除），[diff-ladder-claims.mjs](tools/diff-ladder-claims.mjs) 同步更新。
- **演化图 `insCell` 采样修正**：全库增至 `1079` 点（`sig=0.096`）后 [viewer.mjs](champion-map/viewer.mjs#L3283-L3299) `gn=128` 最近格 `Math.round` 截断触发 §E608 混叠（差 9 枚 > 5.5 线），改为在 `F` 网格上做**三线性插值**（与等值面抽壳棱插值同口径，判据线 `max(3, 3%)` 与 `128` 格不变）；[rebuild-map.mjs](champion-map/rebuild-map.mjs) 与 `map-selfcheck` 四视图均 **101 PASS / 0 FAIL**。
- **退役与保全**：`TF-DR` 与 `RG-MN` 摘出池表（均不在 `fx-pool1129c` 前四真包夹具内，无需升级 `fixtures.tsv`）；raw 报告与分片保留相对路径迁入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-30-tf-rgmn\`，`.bak` 与 registry/lineage 父链保留。`check-canonical-seat` **35 枚×1 对** 通过，`pool-add --audit` **`bad=[]`**，`skill-report.html`（35 枚，`missing=0`）。
- **三条现役难度阶梯（600g）**：`2p-rule 36.2/39.5/53.8`、`5p-multi 0.2/6.3/12.5`、`5p-long 2.0/6.8/21.7`（困难/普通/简单），全部严格单调。
- **同批留档未入池臂**：`DR-DEWASTE-A1`（6-seed Arena B 中位 `29.54pt`/6 粒全正、过期电珠 `266→26` 花珠率 `55.2%`、`promote 0 阻断 / seatKill=0`，因 `DR-R3E` 在 `fx-pool1129c` 前四真包内留作下次换夹具轮换）、`TF-DEWASTE-A2`（`场B 0.37` 退步）与 `JN-DEWASTE-A1`（重蓄惯性待加强斜率，均记入 [TRAINING-RUN-LOG.md](docs/TRAINING-RUN-LOG.md)）。

## v2.1.59 — 11-30（`MN-H2-FIX2` 入 `hard` 替下 `MN-PG`：全池 `selftest3` 35/35 全绿、去废蓄 `charge 516→116`）

**这一版是什么**：接续架构横幅与 `railgun#spend` 规则对齐（`74e2b29e` 恢复 `obs6` 主线口径并修正 `SK.CANNON` 不花电珠误用），从 `RG-MN` 冻结 `seatEnc..ctx` 编码器并只训决策与候选头产出纯 `obs6`（`16,561` 参数）载体 `MN-H2-FIX2`，正式入池 `hard` 替下全池最后一枚 `selftest3` 红座 `MN-PG`。池规模保持 **35 枚（`hard 17 / soft 18`）**、全池 `selftest3` **`35/35` 全绿**，规则指纹 `c61298e6` 不变。

- **候选**：[`docs/artifacts/MN-H2-FIX2.bak`](docs/artifacts/MN-H2-FIX2.bak)，`wid=4a4f39c464fa7abb`，`hard`，父链 `RG-MN -> MN-H2-FIX1 -> MN-H2-FIX2`。Stage 1 **`win=50.00% / union=14/30 / mine=23(407) / charge=18(116) / railgun=4(17) / curse=0`**，电珠 `17/116` 花掉（过期 `96`，较 `RG-MN` 的 `charge=516 / elecExpired=442` 显著去废蓄）；Stage 2 **22 技 / 消融 7**。
- **行为验收**：`promote --dry --support=2` **0 阻断**（`G(multi)=3.65 / G(long)=4.14`，墙 `12.95/局` 0% 零伤，场A 还手率 `39.0%`，场B 清场 multi `3.99/局` 100%，G4 最坏 `1%/60%`，G5 两模式均 `0%/25%`）；`90210/90211 seatKill=0`（multi 全 `0.0%`，long 最坏 `1.5% / 2.0%`）。
- **Arena B 与建图**：6 粒 seed 均正、均值 **`+22.28pt`**、中位 **`17.9725pt`**、极差 `47.3084pt`（`[49.5937, 37.547, 15.4757, 8.2864, 2.2854, 20.4693]`）；建图 `FAM27`，`H=57.3 / S=1.34`。旧包 `MN-PG` 未入 `fx-pool1129c` 头部前四，`fixtures.tsv` 无需升级。
- **退役与保全**：`MN-PG` 摘出 `hard`；raw 报告（`champion-map/data/skill-report/MN-PG.json`）与分片（`js/pool-packs/MN-PG.js`）保留相对路径迁入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-30-mn-h2-fix2\`，`.bak` 与 registry/lineage 父链保留。`check-canonical-seat` **35 枚×1 对** 通过，`pool-add --audit` **`35 枚 / hard 17 + soft 18 / bad=[] / untracked=0 / dupWid=0 / seatKilledAuto=0 / seatUnknown=0 / arenaUnknown=0`**。
- **四条难度阶梯**：`2p-rule 35.5/40.0/53.8`、`2p-legacy 22.3/24.5/25.8`、`5p-multi 3.0/5.0/10.8`、`5p-long 1.7/4.0/11.0`（困难/普通/简单），全部严格单调；`skill-report.html`（35 枚、`missing=0`）、`rebuild-map`（**101 PASS / 0 FAIL**）与 `map-selfcheck` 四视图均 **0 FAIL**。
- **同链未入池臂**：`MN-H2-RAIL1`（编码器未冻结）、`MN-H2-FIX1/FIX3` 与 `TK-A8-C16A/B/C` 留档作参照（已记入 [TRAINING-RUN-LOG.md](docs/TRAINING-RUN-LOG.md)）。

## v2.1.58 — 11-30（`TK-TAC-C16` 入 `soft` 替下 `nov21-armor-tzt2d`：坦克补位、场B破壁、珠浪费 97.2%→33.3%）

**这一版是什么**：从强 `armor/tank` 父本 `TA-H1-S600` 冻结技能头，只用 `fieldB` 初始窗与决策头续训，产出一枚保留 armor 覆盖、补上 tank 覆盖并修复农民桌清场的 soft 载体。池规模保持 **35 枚（`hard 17 / soft 18`）**，规则指纹 `c61298e6` 不变。

- **候选**：[`docs/artifacts/TK-TAC-C16.bak`](docs/artifacts/TK-TAC-C16.bak)，`wid=fa939f1ff795146a`，`soft`。Stage 1 **`win=47.33% / union=17 / tank=26 / armor=101 / curse=0`**，电珠 `2/3` 花掉；Stage 2 **23 技 / 消融 7**。
- **行为验收**：`exam-fb` multi **`1.64/局（Δ+1.57，农民胜率 100%）`**、long **`0.00/局（农民胜率 100%）`**；`promote --dry --support=2` **0 阻断**（G4 long `34.3%`、multi `5.3%`，G5 long `10%`、multi `0%`）；`90210/90211 seatKill=0`（max `12.5%`）。
- **Arena B**：6 粒 seed 均值 **`48.88pt`**，同口径旧包 `nov21-armor-tzt2d` 为 **`−15.90pt`**，配对提升 **`+64.78pt`**；中位数 `47.53pt` vs `−12.20pt`。建图 `FAM27`，`H=46.1 / S=1.99`。同角色 `TA-S1` 均值 `45.66pt`，因此本版选择提升更大的高废旧包，不冒充对 `TA-S1` 的 +10pt 升级。
- **退役与保全**：`nov21-armor-tzt2d` 摘出 `soft`；raw 报告与分片保留相对路径迁入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-30-overnight-qwen\`，`.bak` 与 registry/lineage 父链保留。
- **四条难度阶梯**：`2p-rule 33.0/38.5/53.8`、`2p-legacy 22.1/24.4/25.8`、`5p-multi 3.7/5.3/10.8`、`5p-long 2.5/3.8/11.0`（困难/普通/简单），全部严格单调；地图四视图 **101 PASS / 0 FAIL**，`pool-add --audit bad=[]`。
- **未入池止损**：`TK-TAC-C15` 人席修好但 Arena 均值仅 `9.61pt`；原型经济臂 `PROTO-TAC-D 系列第六至第八臂` 的废珠分别为 `100%`、`87.9%`、`90.9%`，均未达 42%。`cannon#spend` 与 `beadSpend` 初始窗能触发 2161 次持珠开炮课程，但部署未泛化，该线先 parking。

## v2.1.57 — 11-30（`MT-TAC-B2K` 入 `hard` 替下 `MT-H2-S600`：诅咒空贴 24→2，保住小雷与场B）

**这一版是什么**：在 `v2.1.56` 与 `obs6.5 tacBias` 训练线上完成一枚绿色 MT 载体。它从 `MT-TAC-B2J` 冻结技能头，只修 `tacBias/policyHead/cand`，把 Stage 1 `curse` 覆盖从旧包的 24 格降到 2 格，同时保留 `miniT=4` 与 multi 场B。池规模保持 **35 枚（`hard 17 / soft 18`）**，规则指纹 `c61298e6` 不变。

- **候选**：[`docs/artifacts/MT-TAC-B2K.bak`](docs/artifacts/MT-TAC-B2K.bak)，`wid=862e238343791344`，`hard`。Stage 1 **`win=55.25% / union=18 / curse=2(22) / miniT=4(39)`**，电珠 `20/36` 花掉；Stage 2 **25 技 / 消融 9**。
- **行为验收**：`exam-fb` multi **`3.88/局（Δ+0.46，农民胜率 100%）`**、long **`0.19/局（Δ+0.19，农民胜率 100%）`**；`promote --dry --support=2` **0 阻断**（G4 long `0.3%`、multi `2.3%`，G5 两模式均 `0%`）；`90210/90211 seatKill=0`（max `5.5%`）。
- **Arena B**：6 粒 seed 配对均值 **`+20.16pt`**（候选 `+13.83pt` vs 旧包 `−6.33pt`）；建图 `FAM27`，`H=50.7 / S=1.55`。旧包未进入头部前四，`fixtures.tsv` 无需升级。
- **退役与保全**：`MT-H2-S600` 摘出 `hard`；其 raw 报告与 `js/pool-packs/` 分片保留相对路径迁入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-30-overnight-qwen\`，`.bak` 与 registry/lineage 父链保留。`pool-add --audit`：**35 枚 / hard 17 + soft 18 / bad=[] / untracked=0 / seatUnknown=0 / arenaUnknown=0**。
- **四条难度阶梯**：`2p-rule 33.0/40.7/54.3`、`2p-legacy 22.1/23.9/25.0`、`5p-multi 3.7/9.2/12.5`、`5p-long 2.5/5.5/9.7`（困难/普通/简单），全部严格单调；地图四视图 **101 PASS / 0 FAIL**。
- **量具修复**：人席判据现有七格，末格「重火力+反弹」与「攒钱+反弹」在 canonical 两批 204 行逐字相同；`seat-rule.mjs` 改为按实际六个独立格命名，数值口径不变，`check-canonical-seat.mjs` 新增列偏移与末格重复性断言。`build-trends.mjs` 改为同目录临时文件原子替换，消除 Windows 重建子进程覆盖 `trends.html` 的句柄错误，生成哈希前后一致。
- **未入池止损**：`TK-TAC-C15` 修好 long 只防御人席但六 seed Arena 仅 `+9.61pt`，低于现役 `TK-FIELD-H2` 的 `+24.11pt`；`PROTO-TAC-D 系列第五臂` 保住 `proto=15/curse=0/seatKill=0` 且单 seed Arena `+57.65pt`，但废珠 `80.6%` 仍未达 42%。继续跟踪强父本坦克与 cannon 强制学习臂。

## v2.1.56 — 11-29（命名纠正：`TK-PROTO-H2` → `TK-FIELD-H2`，权重不变）

**这一版是什么**：`v2.1.55` 的载体实际是「坦克＋场B」包，不是原型制控载体。实测 `proto` 覆盖为 **0**，`holo=51` 但兑现仅 **6.4%**；原名称 `TK-PROTO-H2` 只反映了 `PROTO-X1` 父本来源，容易误读。本版仅更正池成员 ID、报告与交付文案，**权重 `wid=ccfde311b6c183ae` 与全部行为读数不变**。

- `TK-FIELD-H2` 继续在 `soft` 替换 `TK-PG`：`tank=19 / armor=5 / holo=51 / proto=0`，multi 场B `0.48/局`、long 农民胜率 `96%`、废珠 `59.3%`、Arena B 配对均值 `+6.35pt`、seatKill 0。
- 池保持 **35 枚（`hard 17 / soft 18`）**；manifest、bundle、skill-report、registry、pool-history、seat/promote 账与图谱同步重建。
- 旧名资产保留相对路径迁入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-29-tk-proto-h2\`；`v2.1.55` 的实测结果仍作为历史记录保留。
- **文档修正（11-29 夜复核）**：`v2.1.55` 节四组难度阶梯原数字有抄列错误；按 v2.1.56 同池复跑改为 `2p-legacy 22.6/24.1/25.0`、`2p-rule 36.2/42.2/54.3`、`5p-multi 2.7/9.2/12.5`、`5p-long 2.5/5.2/9.7`（困难/普通/简单）。权重、池、规则未变。详见 [RESULTS-2026-11-29-v2155-ladder-correction.md](docs/research/RESULTS-2026-11-29-v2155-ladder-correction.md)。

## v2.1.55 — 11-29（`TK-PROTO-H2` 入 `soft` 替换 `TK-PG`：坦克覆盖 4→19，保留场B并改善珠经济）

**这一版是什么**：多轮调参、跨谱系融合与饱和段修复后，产出一枚通过 `selftest3`、Stage 1/2、`exam-fb`、`promote --dry --support=2`、`90210/90211` 与 6 粒 Arena B 的 `soft` 新载体。池保持 **35 枚（`hard 17 / soft 18`）**，规则指纹 `c61298e6`。

- **`TK-PROTO-H2`**（`wid=ccfde311b6c183ae`，母本 `TK-PG` 与 `PROTO-X1-S600` 融合谱系）：Stage 1 `win=51.08% / union=20 / tank=19(147) / armor=5(34) / holo=51(901)`，坦克兑现 `86.3%`，废珠 `59.3%`（`TK-PG` 为 `69.2%`）；Stage 2 `25技/消融9`。
- **行为验收**：`exam-fb` multi `0.48/局`（农民桌胜率 100%）、long `0.00/局`（农民桌胜率 96%）；`promote` 0 阻断（`G4 long 22.3%/60%`、`G4 multi 17%/60%`、`G5 long 20%/25%`、`G5 multi 0%/25%`）；`90210/90211 seatKill=0`；Arena B 配对均值 `+6.35pt`、中位 `+8.52pt`、`4/6` 正。
- **难度阶梯（11-29 夜复核修正）**：`2p-legacy` `22.6%/24.1%/25.0%`、`2p-rule` `36.2%/42.2%/54.3%`、`5p-multi` `2.7%/9.2%/12.5%`、`5p-long` `2.5%/5.2%/9.7%`（困难/普通/简单），四组均严格单调。原稿四行数字存在抄列错误，已按当前同池复跑替换；池与权重未变。
- **退役与保全**：`TK-PG` 摘出 `soft`，权重、raw 报告与分片保留相对路径迁入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-29-tk-proto-h2\`；池表、bundle、技能页与图谱同步重建。
- **止损分支**：孤儿诅咒清洗臂 `MT-H2-CURSE-A7.seg8400` 达到 `curse=1`，`TN-S5-CURSE-A5/A6` 达到 `curse=2`，但均在 multi 场B 归零，未入池；proto 高覆盖臂 `PROTO-X2-A3` 达到 `proto=22/holo=54`，但废珠 `82.9%` 且 long 场B 退化，未入池。

## v2.1.54 — 11-29（清零全池最后 1 枚 `obs5`、`hard` 带 `tank/armor/proto` 双载体扩编，并退除相对线复算触红的 `AR-TK2`）

**这一版是什么**：在 `v2.1.53` 基础上围绕「最后 1 枚 `obs5` 替换」与「`tank / armor / proto` 覆盖扩编」完成 4 枚绿色 `obs6` 新载体入池，池规模保持 **35 枚（`hard 17 / soft 18`）**、**`35/35` 全部 `obs6`**、规则指纹 `c61298e6`。详见 [`docs/research/RESULTS-2026-11-29-evening-pool-gaps.md`](docs/research/RESULTS-2026-11-29-evening-pool-gaps.md)。

- **`hard` 补齐第 2 枚 `tank + armor`（`TA-H1-S600` 替零独享弱包 `FS-G2`）**：[`docs/artifacts/TA-H1-S600.bak`](docs/artifacts/TA-H1-S600.bak)（`wid=f633fffbd6642f26`，母本 `TA-R9`）。`fx-pool1129c` Stage 1 `win=47.50% / 并集 19/30 / tank=27(252) / armor=102(3060) / 废珠 0.0%`，`exam-fb` `multi 1.51/局 (Δ+0.03 OK)`，`promote` 0 阻断（`G4 21%/5.3%, G5 10%/0%`），`90210/90211` `seatKill=0`（max `9.5% / 11.0%`），Arena B 6 粒均分 **`+52.8684pt`**（6/6 正）。`hard` 带现同时拥有 `TA-H1-S600` 与 `TK-FS4` 两枚 `tank + armor` 载体。
- **`hard` `proto` 三倍扩容并成双载体（`PROTO-X1-S600` 替零独享 `HL-G1`）**：[`docs/artifacts/PROTO-X1-S600.bak`](docs/artifacts/PROTO-X1-S600.bak)（`wid=e64e72098df613e9`，母本 `PH-PG3-S600`；攻击型对手池 + `--shapeKey=proto:0.40` + `--klTiltMul=8`）。`fx-pool1129c` Stage 1 **`win=51.33% / 并集 17/30 / proto=15(90) / holo=24`**，`exam-fb` `long 1.21/局 (Δ+0.60 OK)`，`promote` 0 阻断（`G4 1.7%/0%, G5 0%/0%, 反制者期望损失 mean=0.2%/0.0%`），`90210/90211` `seatKill=0`（max `10.5% / 6.0%`），Arena B 6 粒均分 **`+33.77pt` 中位 / `+32.4797pt` 均值**（6/6 正）。
- **全池 `obs5` 清零与 `soft` 顺手纠偏（`PH-PG3-S600` 替 `MSB11-R1S130778313`、`TA-S1` 替触发相对线 `seatKill=2` 的 `AR-TK2`）**：
  - [`docs/artifacts/PH-PG3-S600.bak`](docs/artifacts/PH-PG3-S600.bak)（`wid=7c7babb2d78951b5`，母本 `PH-S2`）：`fx-pool1129c` Stage 1 `win=49.17% / 并集 17/30 / proto=5(46) / holo=32 / 废珠 43.3%`，`promote` 0 阻断，`90210/90211 max 2.0%/1.5%`（`seatKill=0`），Arena B `+28.7513pt`（6/6 正）。替出全池最后 1 枚 `obs5`（`MSB11-R1S130778313`），且 `soft proto` 由 `PH-S2 (9 格)` 与 `PH-PG3-S600 (5 格)` 双保底。
  - [`docs/artifacts/TA-S1.bak`](docs/artifacts/TA-S1.bak)（`wid=5437ad3d4eb90b07`，母本 `TA-R9`）：`fx-pool1129c` Stage 1 `win=46.33% / 并集 18/30 / tank=23(230) / armor=100(3003)`（注 `elecGained=1`），`promote` 0 阻断，`90210/90211 max 9.5%/8.0%`（`seatKill=0`），Arena B `+45.6616pt`（6/6 正）。因替换后 `soft` 中位数下移、`check-canonical-seat` 检出旧包 `AR-TK2`（`90210/90211 long 全程刷反弹 25%`）升为 `seatKill=2`，按门红改退 `AR-TK2`、保留 `nov21-armor-tzt2d`（`seatKill=0`），实现 `35 × 1` 对人席全对账通过。
- **未入池止损分支**：`TK-H1`（1200g 偏座 `22pt`；`seg600` `Arena B -4.85pt` 不及淘汰门槛）、`TN-S6`（`multi 场B SOFT_REGRESS -1.90`）、`TN-S7`（`90210 全程只防御 26.5% seatKill`）、`PH-PG4`（`proto=4`、废珠升至 `60.0%`）。
- **夹具升级与阶梯复核**：`fixtures.tsv` 升为 `fx-pool1129c`（`real-opponents DG-H1-S1200,DG-PG2,DR-R3E,FS-DR,FS2-LE26`）全量 35 枚重扫（`35/35 pass, fail=0, fp=c61298e6`）；退役包迁入仓外隔离区 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-29-evening-carriers\`；`2p-legacy` / `2p-rule` / `5p-multi` / `5p-long` 四组难度阶梯全单调。

## v2.1.53 — 11-29（`hard` 带三次升级与绿座清红：`DG-H1-S1200` 替 `nov22-ring3-gd6a18`、`PUR-H1-S600` 替 `PUR-2P`、`PROTO-H2` 替红座 `T65-RINGBEAD`；修 `pg-train` `--seedWindow` 并重扫 `fx-pool1129a`）

**这一版是什么**：修复 `training/proto2/pg-train.mjs` `--seedWindow=laser|cannon3` 漏洞并验证默认路径同种子等价后，对三条机制探索臂完成实证止损，并从 `soft` 绿底底座经全模式 KL 岭 PG 产得 3 枚无红块、全人席零否决的 `hard` 新载体入池，池规模保持 **35 枚（`hard 17 / soft 18`）**、全池红座降至仅余 `MN-PG`（`1` 枚）。详见 [`docs/research/RESULTS-2026-11-29-afternoon-multi-track.md`](docs/research/RESULTS-2026-11-29-afternoon-multi-track.md)。

- **`hard` 首次打通 `dualGun + mirror`（`DG-H1-S1200` 替 `nov22-ring3-gd6a18`）**：[`docs/artifacts/DG-H1-S1200.bak`](docs/artifacts/DG-H1-S1200.bak)（`wid=536c66b97f968b29`，母本 `DG-PG2`）。入池前 Stage 1 `win=51.00% / 并集 18 / 电珠浪费 38.5% / dualGun=12(94), mirror=4(30), rod=4(33), ring=14`（`fx-pool1129a` 重扫后并集 `17/30, js=0.048, Stage 2 23技/消融6`），`exam-fb` `multi 2.17/局 (100% win)`、`long 0.11/局 (100% win)`，`promote --dry --support=2` 0 blocks，90210/90211 `seatKill=0`（max `4.0% / 3.0%`），Arena B **`+17.4969pt`**（5/6 正）。
- **`hard` 补齐多/长人强 `purify`（`PUR-H1-S600` 替 `PUR-2P`）**：[`docs/artifacts/PUR-H1-S600.bak`](docs/artifacts/PUR-H1-S600.bak)（`wid=5a08fa121d5cda8a`，母本 `PUR-DR`）。入池前 Stage 1 `win=49.08% / 并集 15 / 电珠浪费 38.1% / purify=6(31, 97% 闭环), drain=19, ring=36`（`fx-pool1129a` 重扫后并集 `15/30, js=0.0646, Stage 2 22技/消融8`），`exam-fb` `multi 3.47/局`、`long 0.35/局`（`100% win`），`promote --dry --support=2` 0 blocks，90210/90211 `seatKill=0`（max `10.5% / 11.0%`），Arena B **`+16.5694pt`**（4/6 正）。
- **`hard` 绿座 `proto` 替红座 `T65-RINGBEAD`（`PROTO-H2`）**：[`docs/artifacts/PROTO-H2.bak`](docs/artifacts/PROTO-H2.bak)（`wid=d9003e7f7564ece5`，母本 `PH-S2`）。入池前 Stage 1 `win=47.25% / 并集 17 / 电珠浪费 42.9% / proto=5(48), holo=28`（`fx-pool1129a` 重扫后并集 `17/30, js=0.0705, Stage 2 25技/消融6`），`exam-fb` **`multi 3.35/局 (+0.63 OK)`**、`long 0.27/局`（`100% win`），`promote --dry --support=2` 0 blocks，90210/90211 `seatKill=0`（max `7.5% / 6.0%`），Arena B **`+23.3236pt`**（5/6 正）。
- **`seedWindow` 修复与止损**：修复 `pg-train.mjs` 中 `--seedWindow=laser`（补充 `me.boom = 1`、非对称对手 `GUARD/JI` 与 `guardLaserIdx()` 复用）及 `--seedWindow=cannon3`（非对称 `oppMaxEp`），同种子默认路径双跑 `wid=94553779ecbaca5d` 完全一致；重测 `LASER-WINDOW-B` / `CANNON-WINDOW-C` 与地雷试验 `MINE-H1` 未达自然对局 / `selftest3` / 废珠门线，全部止损拒收。
- **夹具升级、图谱与阶梯复核**：`fixtures.tsv` 升为 `fx-pool1129a`（`real-opponents AR-TK2,DG-H1-S1200,DR-R3E,FS-DR,FS-G2`）全量 35 枚重扫（`35/35 pass, fp=c61298e6`）；退役包资产迁入仓外隔离区 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-29-afternoon-carriers\`；`2p-legacy` / `2p-rule` / `5p-multi` / `5p-long` 四组难度阶梯全单调。

## v2.1.52 — 11-29（多轨换代与破壁入池：`MT-H2-S600` 替红座 `MT-PG`、`DG-PG2` 打破 `dualGun/mirror` 零覆盖、`TA-R9` 升级 `TA-S3-R8`）

**这一版是什么**：在 `v2.1.51` 与 2.0 投影修复之后，按三路实训完成三个在册槽位升级，池维持 **35 枚（`hard 17 / soft 18`）**、规则指纹保持 `c61298e6`。

- **轨道 1（`hard` 绿色强小雷替 `MT-PG`）**：`PG-DR` 底座双师混合蒸馏 `MT-PG + TM-S2` 得 `MT-H1.snap0` 后，经 `600` 局岭基线 PG 产得 [`docs/artifacts/MT-H2-S600.bak`](docs/artifacts/MT-H2-S600.bak)（`wid=c26cb4db5d5131b2`）。`selftest3` 六腿全绿、Stage 1 **49.67% / 并集 18/30 / 电珠浪费 34.0% / `miniT` 5 格 31 次（小雷有效性 24 分、`0.774`/次：`railgun:20, tank:2, ring:1`）**、`promote` 0 阻断、90210/90211 `seatKill=0`、Arena B `−2.37pt`，原位替换 `selftest3` 红座且 0 有效分的 `MT-PG` 进入 `hard`。同轨 `PROTO-H1` 因高剂量下 `selftest3` 腿 C 变红止损淘汰，保留 `T65-RINGBEAD`。
- **轨道 3（`dualGun / mirror` 零池破壁替 `FC-S1`）**：定位 `RD-PG` 上两张双目标卡 `P.candidatesFor` logit 落后 `-54 / -48` 且高 EP 富余窗口稀缺后，用 `modeBias` 热启动加全模式 KL（`standard,multi,long`）产得 [`docs/artifacts/DG-PG2.bak`](docs/artifacts/DG-PG2.bak)（`wid=56b5149bd92f2fb5`）。Stage 1 **50.33% / 并集 18/30 / 电珠浪费 56.3% / `dualGun` 17 格 117 次（93 次命中、`reason='双枪射手'`） / `mirror` 4 格 35 次 / `rod` 6 格 35 次**、Arena B **+6.83pt**（5/6 正）、`promote` 0 阻断、90210/90211 `seatKill=0`，原位替换无独享覆盖的退役建议包 `FC-S1` 进入 `soft`。
- **轨道 2（`TA-R9` 升级 `TA-S3-R8`；`TK-ARM2` 止损）**：`TA-S3-R8` 短程 `1200` 局 PG 产得 [`docs/artifacts/TA-R9.bak`](docs/artifacts/TA-R9.bak)（`wid=d940327eeb477271`），Stage 1 **47.00% / armor 99 / tank 28 / jin 24 / bagua 92**、Arena B **+50.19pt**（6 粒全正）、`promote` 0 阻断、90210/90211 `seatKill=0`（`long` 反弹席分别从 `8.0%→1.0%` 与 `6.5%→4.0%`），原位替换 `TA-S3-R8`。`TK-ARM1 → TK-ARM2` 因 `promote` 触发反弹墙 0 伤害与 `G5[long]=28%>25%` 双阻断淘汰，保留 `AR-TK2`。
- **产物隔离与验证**：退役包 `MT-PG`、`FC-S1`、`TA-S3-R8` 的 `skill-report` 原始报告与 `js/pool-packs/` 历史残留分片已整体备份/迁移至 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-29-carriers\`（`AGENTS.md §24`）。三枚新包已建图入 `fam=27` 并烘焙四视图自检 **101 PASS / 0 FAIL**；四条难度阶梯严格单调（2P legacy 2400 局 **20.4% < 24.4% < 27.8%**、2P rule **33.3% < 41.7% < 54.0%**、5P multi **3.3% < 7.2% < 11.8%**、5P long **1.7% < 9.0% < 12.5%**）；完整结果见 [`docs/research/RESULTS-2026-11-29-training-and-admissions.md`](docs/research/RESULTS-2026-11-29-training-and-admissions.md)。

## Unreleased — 11-29（地图 2.0 投影塌缩修复；无池变更）

**问题**：版本切到 2.0 后二维点云被少数尾点压成一条带。根因是小表 t-SNE 沿用大表学习率 180，且 0.5%/99.5% 尾部缩放只排除约 1 枚离群点；不是运行时回退到旧力导向。

- **投影修复**：`proj-tsne.mjs` 对 `N<600` 使用学习率 50、对 `N≤300` 使用 5%/95% 尾部缩放；大表参数不变。删除 MDS 自动回退，`--method` 只认 `tsne`。
- **回退清除**：`viewer.mjs` 不再允许缺投影行沿用旧力导向坐标；生成侧空投影从“≤2% 容忍”改为任何一行缺失即拒绝出图，版本切换缺 fit 直接响亮失败。
- **回归牙**：版本投影页检同时检查二维/三维 fit 与二维 P10–P90 跨度，防止点云再次被尾部压扁。
- **结果**：2.0 二维 P10–P90 从约 `0.19` 恢复为 `1.674 × 1.450`，`kNN@10=0.464`；四视图 **101 PASS / 0 FAIL**，`spec-run` 96/96，Chrome 2.0 平面/立体/三维状态实测通过。
- **池与规则**：35 枚 `hard 17 / soft 18`、规则指纹 `c61298e6`、线上 bundle 均未改。

## v2.1.51 — 11-28（TA-S3 修复版入池：long 八卦阵单点偏置，人席否决清零）

**这一版是什么**：用户要求优先做好 TA-S3。R2–R7 的监督蒸馏、融合与分段 PG 均未同时守住覆盖和人席；最终 `TA-S3-R8` 只在 `modeBias` 的 `long × bagua` 坐标加 **+4.0**，其余权重逐位不变。它保留 TA 的 armor/tank/jinshield 角色，同时把 5P long 反弹席人类胜率从 67% 降到 8% 量级。

- **候选**：[`docs/artifacts/TA-S3-R8.bak`](docs/artifacts/TA-S3-R8.bak)，`wid=bbab49f37978aae3`，soft；`selftest3` 六腿全绿，Stage 1 **46.83% / union 15 / armor 95 / tank 25 / jinshield 19**，总废珠 0（无珠经济）；`promote` 0 阻断；90210/90211 人席 **`seatKill=0`**。
- **池变更**：`TA-S3-R8` 原位替换 v2.1.50 安全回滚的 `OBS6E9`，池维持 **35 枚（hard 17 / soft 18）**，规则指纹 `c61298e6` 不变。
- **地图修复**：新点进入 FAM27 后，立体地图选中环被后绘邻枚圆盘遮盖，页检「指针往返」环色占比降至 48%。改为所有点填充完成后重绘选中/对比环，重烘四视图 **101 PASS / 0 FAIL**。
- **池级验证**：`pool-add --audit` **35 枚 / hard 17 + soft 18 / bad=[] / seatUnknown=0**；回滚后四组阶梯仍严格单调：2P rule **29.1% < 40.9% < 54.1%**、2P legacy **19.8% < 25.1% < 26.9%**、5P multi **3.4% < 10.1% < 15.9%**、5P long **2.5% < 8.3% < 11.8%**。
- **验证**：`spec-run` 96/96、`ship-pool`、`ship-promote`、`meta-repo`、Chrome `SMOKE OK` / `BATTLE OK`；未跑 `--group=engine` 整轮。

## v2.1.50 — 11-28（TA 槽安全回滚：`TA-S3` 人席否决复算为 2，恢复 `OBS6E9`）

**这一版是什么**：补测 v2.1.49 最终三枚载体的人席时发现 canonical 批表仍指向初版 `TM-S2/TN-S2/TA-S2`。补齐最终候选证据后，`TM-S5-a40` 与 `TN-S5` 仍为 `seatKill=0`，但 `TA-S3` 在 90210/90211 的 long 反弹型席位上分别为 `67.0% / 75.5%`，按 soft 带内口径复算为 **`seatKill=2`**。一条反弹特化 PG 修正臂 `TA-SEAT-FIX` 虽通过 Stage 1（win 45.42%、tank 26、armor 97、jinshield 15、废珠 18.2%），但人席仍为 `36.0% / 47.0%`、`seatKill=2`，按预注册淘汰。

- **安全回滚**：TA 槽恢复 v2.1.48 的 [`docs/artifacts/obs6-coldstart/OBS6E9.bak`](docs/artifacts/obs6-coldstart/OBS6E9.bak)（`wid=d2a64af418b85949`），池维持 **35 枚（hard 17 / soft 18）**，规则指纹 `c61298e6` 不变。
- **产物隔离**：`TA-S3` 的 skill-report raw 与 `js/pool-packs/TA-S3.js` 已整体挪到仓外 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-28-ta-seat-rollback\`，未物理抹除；`OBS6E9.json` 从既有隔离件恢复。
- **池级验证**：`pool-add --audit` 为 `35 枚 / 17+18 / bad=[] / seatUnknown=0`；`probe-pool` soft 装配通过。回滚后四组阶梯仍严格单调：2P rule **29.1% < 40.8% < 54.0%**、2P legacy **19.8% < 24.3% < 26.5%**、5P multi **3.4% < 11.1% < 15.8%**、5P long **2.5% < 8.5% < 12.0%**。
- **研究收口**：v2.1.49 四候选 LOO 未触发强度角色门槛，不开 MN/MT/FC/TF2 替身训练；`MN-PG` 与 `TF2-RD` 因唯一 mine/rod 覆盖保留，`MT-PG` 与 `FC-S1` 列为退役建议但不本臂执行。

## v2.1.49 — 11-28（预注册载体补臂：`TM-S5-a40` / `TN-S5` / `TA-S3` 入池 · 池维持 35 枚）

**这一版是什么**：按 [PREREG-2026-11-28-pool-shortboard-carriers.md](docs/research/PREREG-2026-11-28-pool-shortboard-carriers.md) 补 `TM` / `TN` / `TA` 三条短板载体的硬门，替换掉此前未过预注册的 `TM-S2` / `TN-S2` / `TA-S2`，池维持 **35 枚（hard 17 / soft 18）**。

- **P0 `TM-S5-a40`**（[docs/artifacts/TM-S5-a40.bak](docs/artifacts/TM-S5-a40.bak)，`wid=922277a50709854e`，soft）：`TM-S3`（miniT 6、win 39.50%）与 `TM-S4`（miniT 2、win 43.50%）按 40/60 权重插值，取到两边都过线；Stage 1 **win 42.75%**、`miniT 4`、`transfer 20`、`jinshield 48`、废珠 29.09%；`selftest3` 绿，`promote` 0 阻断，`seatKill=0`。
- **P1 `TN-S5`**（[docs/artifacts/TN-S5.bak](docs/artifacts/TN-S5.bak)，`wid=4039c918f4cb171b`，hard）：`TN-S4` 低剂量重训后 Stage C 岭基线 PG（2400 局，`klW=0.03` / `klTilt=taunt,jinshield`）；Stage 1 **win 42.83%**、`taunt 37`、`jinshield 21`、废珠 22.22%；`selftest3` 绿，`promote` 0 阻断，`seatKill=0`。
- **P2 `TA-S3`**（[docs/artifacts/TA-S3.bak](docs/artifacts/TA-S3.bak)，`wid=4a533551923d12dd`，soft）：以 `TA-S2` 为底座、单教师 `TK-FS4` 只补 `tank/armor`，避开多教师优先级饥饿；Stage 1 **win 47.58%**、`armor 97`、`tank 33`、`jinshield 27`、废珠 0（无珠经济）；`selftest3` 绿，`promote` 0 阻断；当时账本记 `seatKill=0`，20:44 最终候选复算为 `seatKill=2`，已在 v2.1.50 回滚。
- **池级验证**：`pool-add --audit` **35 枚 / hard 17 + soft 18 / bad=[]`；`probe-diff-ladder --pool=1` 实测四组全单调——2P standard（5000 局）**19.8% < 25.4% < 29.3%**、5P multi（1500 局）**2.9% < 7.9% < 13.9%**、5P long（600 局）**1.3% < 9.0% < 13.0%**、8P multi（300 局）**9.7% < 11.7% < 16.0%**。`TM-S2` / `TN-S2` / `TA-S2` 的 skill-report 原文件按 `AGENTS.md §24` 移到仓外隔离区 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-28-carriers\`。
- **验证**：`node tools/spec-run.mjs` 96/96；本版不涉及规则/引擎改动（规则指纹 `c61298e6` 未变）；后续跑完整门禁并发布。

## v2.1.48 — 11-28（`v7` 训练线正式整体退役 · `knobs ≤ 40` 达标 ＆ `LE-S2`/`PH-S2` 分担替换 `MX8-TN35-KL3`/`MX8-R6B-KL`）

**这一版是什么**：经用户拍板授权后执行两项结构性改动：① 正式整体退役历史 `v7` 训练代码并同笔清零活文档引用，将环境旋钮全集从 `185` 合法降至 `≤40`；② 用两枚分离低废珠、`seatKill=0` 的 `soft` 载体 [`docs/artifacts/LE-S2.bak`](docs/artifacts/LE-S2.bak)（`laserEye/firestorm`）与 [`docs/artifacts/PH-S2.bak`](docs/artifacts/PH-S2.bak)（`proto/holo/ring`）替换掉高废珠且带人席否决的 `MX8-TN35-KL3`（`seatKill=2`）与 `MX8-R6B-KL`（`seatKill=1`），池维持 35 枚 `hard 17 / soft 18`。

- **`v7` 整体退役与 `knobs` KPI 收敛**：依 `AGENTS.md §24` 将 [`training/train-3p.mjs`](training/train-3p.mjs) 等 5 个 `v7` 训练侧遗留文件连同 SHA256 清单整体迁出至仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-28\`；移除 [`training/train.mjs`](training/train.mjs) 的 `--mode=v7` / `--era` 入口、清理 [`training/knobs.mjs`](training/knobs.mjs) 入口与说明、静态化 [`tools/audit-lib.mjs`](tools/audit-lib.mjs) `feasPlan` 对五项局数旋钮的读取。`node training/knobs.mjs --check` 实测降至 **`≤40`**。
- **双载体分担入池与 `MX8` 双退池（[RESULTS-2026-11-28-day-split-v7.md](docs/research/RESULTS-2026-11-28-day-split-v7.md)）**：
  - `LE-S2`（[`docs/artifacts/LE-S2.bak`](docs/artifacts/LE-S2.bak)，`wid=f43d1e2551a4bd7a`）：`FS2-LE26` 底 + `L1B-S1200`（`ring/bigT/drain`）+ Stage C 岭基线 PG，`selftest3` 全绿，Stage 1 胜率 `41.25%`、总废珠 **`27.92%`**（`boom 296/299` 仅 3 过期）、`laserEye=15`、`firestorm=33`，Stage 2 强度 `21` 技，`Arena B = -2.5213pt`，`promote` `0` 阻断、`90210/90211 seatKill=0`；
  - `PH-S2`（[`docs/artifacts/PH-S2.bak`](docs/artifacts/PH-S2.bak)，`wid=1fe874c317e3cf6e`）：`L1B-S1200` 底 + `MX8-TN35-KL3`（`proto/holo/jinshield`）+ Stage C 岭基线 PG，`selftest3` 全绿，Stage 1 胜率 `48.83%`、总废珠 **`51.72%`**（仅 15 过期）、`proto=8`、`holo=29`、`ring=20`、`drain=11`，Stage 2 强度 `25` 技，`Arena B = +28.998pt`，`promote` `0` 阻断、`90210/90211 seatKill=0`；
  - 备份 `MX8-TN35-KL3.json` / `MX8-R6B-KL.json` 至仓外隔离区后通过 `pool-add --retire` 退池；`soft` 全部 `27` 项技能深度均 `≥1`（无任何技能归零），`soft` 现仅余 `1` 枚点名 `seatKill=1`（`MX6-GD-TF20`）。
- **池级与页面验证**：`pool-add --audit` `35 枚 (17/18), bad=[]`、`D234` / `meta-repo` / `D16` / `D168` / `spec-run` / `train-server-selftest` / `knobs --check` 通过；`probe-diff-ladder --pool=1` 在 `2P rule`（`30.8% < 42.3% < 52.1%`）、`2P legacy`（`19.2% < 24.3% < 26.7%`）、`5P multi`（`2.9% < 10.4% < 15.4%` & `3.4% < 10.8% < 17.9%`）、`5P long`（`4.5% < 7.3% < 14.0%`）及 `seed=77000` 全部严格单调；未跑 `--group=engine` 整轮。

## v2.1.47 — 11-28（`train-server` 控制台服务修复 ＆ `TN35-S` 清单外六臂收口）

**这一版是什么**：修复本地训练服务 `training/server/train-server.mjs` 在浏览器打开带 `?token=` 地址返回 JSON 而非页面、对齐交接文档状态，并在不动冠军池（维持 35 枚 `hard 17 / soft 18`）与 `c61298e6` 指纹的前提下完成 `TN35-S` 清单外六臂探索验证与止损收口（`PREREG/RESULTS-2026-11-28-day-tn35.md`）。

- **训练服务控制台修复（[`training/server/train-server.mjs`](training/server/train-server.mjs)）**：新增白名单静态路由 `/app/`（仅放行 `index.html`、`css/**`、`js/**` 与排除 `champion-map/archive/**` 后的 `champion-map/**`；`/app` 入口与全部训练 API 仍校验随机令牌）；`GET /` 对浏览器导航（无 `X-Epirus-Token` 且 `Accept` 含 `text/html`）`302` 跳转至 `/app/?token=...`，保留 JSON 探活/API 行为不变。同步扩充 [`tools/train-server-selftest.mjs`](tools/train-server-selftest.mjs) 校验跳转、HTML/CSS 放行与路径白名单隔离。
- **交接状态对齐（[`docs/research/HANDOFF-2026-11-28-morning.md`](docs/research/HANDOFF-2026-11-28-morning.md)）**：消除 `02:03` 初版与 `06:36/07:48` 已完成项（Pages archive 排除、workflow 触发路径、`cdp-boot.mjs` 重试、soft 收口）之间的表格与 NEXT 重叠。
- **清单外 `TN35-S` 六臂探索与机制结论（[`docs/research/RESULTS-2026-11-28-day-tn35.md`](docs/research/RESULTS-2026-11-28-day-tn35.md)）**：验证 H1（`L1B-S1200` 跨亲蒸馏）、H2（`FS2-LE26` 主从反转 + `--winOnly=0/1` 对照）与 H3（`TN35-FS2.snap0` 两阶段岭基线 PG ＆ `FS-DR` 无 DAgger 嫁接 `proto/holo/jinshield`）。六臂按预注册硬门（覆盖 + `废珠≤60%`）止损淘汰、产物全留在 `scratch/`；确认 `holo/proto` 与 `charge#boom → laserEye` 在单枚 `16561` 维策略头上存在结构性电珠闲置拮抗，且再证 `--winOnly=1` 稳梯度但收窄次级稀有技覆盖。
- **验证**：`train-server-selftest`、旋钮册、`pool-add --audit`、`spec-run`、`meta-repo`、`ship-pool`、`D16/D168` 与 Chrome `smoke.mjs` 定向验证通过；未跑 `--group=engine` 整轮。

## v2.1.46 — 11-28（soft 第二次补强：L1B-S1200 原位替换 RINGB11）

**这一版是什么**：在 v2.1.45 当前池上完成 L1b `seg1200` 的第二次完整准入链，用它原位替换 soft 成员 `RINGB11`，池维持 35 枚 `hard 17 / soft 18`。候选血统 `v:92 / S1o / 16561`，`selftest3` 全绿，Stage 1 胜率 51.58%、并集 19、电珠闭环 84.15%（69/82），A/B/C 为 `MxC=0.2562 / MxCL=0.1197 / arR=0.1565`，两 seed 人席 `seatKill=0`。

- **池级效果**：同抽签同位替换全矩阵保持 hard < regular < sparring；2P rule 普通/简单 `−0.96/−0.94pt`，2P legacy `+0.09/+0.10pt`，5P multi `−0.05/+0.15pt`，5P long `−0.25/−0.43pt`。
- **产品复核**：`seed=77000` 四桌形全部保序；2P rule `−0.50/−0.90pt`，legacy `0/+0.70pt`，5P multi `+0.20/0pt`，5P long `−0.50/−0.30pt`。
- **覆盖收益**：全池有效并集保持 28；soft 的 bagua/curse/drain/ring/snipe 深度各 +1，无技能归零，覆盖只增不减。
- **槽位与审计**：候选放回 `RINGB11` 原第 30 行；`pool-add --audit` 为 35 枚、`bad=[]`、`seatUnknown=0`。现役 invited seatKill 清单未再变化。
- **验证**：Stage 1/2、promote、measure-point、两 seed 人席、bundle/manifest、地图重烘、产品四桌形阶梯和定向门通过；未跑 `--group=engine` 整轮。

## v2.1.45 — 11-28（soft 长程补强：L1B-S600 原位替换 RING-MINIT-CONT）

**这一版是什么**：在 `c61298e6` 新基线上完成 L1b `seg600` 的完整准入链，用它原位替换 soft 成员 `RING-MINIT-CONT`，池维持 35 枚 `hard 17 / soft 18`。候选血统 `v:92 / S1o / 16561`，`selftest3` 全绿，Stage 1 胜率 54.42%、并集 18、电珠闭环 68.67%（57/83），A/B/C 为 `MxC=0.2400 / MxCL=0.1703 / arR=0.2445`，两 seed 人席 `seatKill=0`。

- **池级效果**：同抽签同位替换全矩阵保持 hard < regular < sparring；2P rule 普通/简单 `−0.11/−0.97pt`，2P legacy `+0.04/+0.29pt`，5P multi `−0.40/+0.03pt`，5P long `+0.50/+0.13pt`。
- **覆盖代价**：全池有效并集保持 28；soft 的 laserEye 深度 `2→1`、proto `4→3`、jinshield `6→5`，holo `5→6`，无技能归零。
- **槽位与审计**：候选放回 `RING-MINIT-CONT` 原第 29 行；`pool-add --audit` 为 35 枚、`bad=[]`、`seatUnknown=0`。soft 参照变化使现役 invited `MX8-TN35-KL3` 的带内 seatKill 从 1 更新为 2，未隐瞒。
- **验证**：Stage 1/2、promote、measure-point、两 seed 人席、bundle/manifest、地图重烘、产品 `seed=77000` 四桌形阶梯和定向门通过；未跑 `--group=engine` 整轮。

## v2.1.44 — 11-28（通宵审查修复：训练服务认证 / 金刚盾交叉规则 / UI 与池整表校验）

**这一版是什么**：修复通宵审查确认的 P0/P1/P2 缺陷：本地训练服务增加随机令牌、Host/Origin 校验和 POST-only 控制，并等待进程树真正退出；金刚盾主动判定接入狙击干扰与地雷触发；UI 修正下一回合无极变速徽章和 session 新包优先级；池整表增加数量、ID 集合与重复校验。冠军权重未改，规则指纹 `442b4b68 → c61298e6`。

- **训练服务**：`training/server/train-server.mjs` 默认生成随机令牌，启动时打印带令牌地址；`/train` 与 `/reset` 只收 POST，外国 Origin/错误 Host/缺失令牌均拒绝；`pack:<路径>` 教师合法，越界仍拒绝；Windows `taskkill` 后等待 close/error 再释放状态。UI 改用带 `X-Epirus-Token` 的 POST SSE，新增令牌输入。
- **金刚盾**：`js/core/resolve.js` 将主动判定伤加入地雷触发，并在狙击干扰/爆头判断中识别金刚盾声明目标；不扩大 `ATK_EFFECT`，避免顺带改变相抵与过载炮反制。规则页同步过载炮旧句。
- **UI 与池加载**：`guardNext` 徽章恢复；session 新多人包在本地持久化失败时仍优先于旧包；整表截断、缺项和重复 ID 会响亮失败。
- **验证**：`spec 96/96`、`D16`、`D126`、`N21`、`N22b`、`N22c`、`D23`、`D166`、`probe-pool-loader`、`train-server-selftest` 与真实 Chrome `SMOKE OK` 通过；未跑 `--group=engine` 整轮。

## v2.1.43 — 11-27（P1 前端与池加载修复 ‖ P2 AI 推理与训练服务修复 ‖ 千问通宵班计划）

**这一版是什么**：修复 P1（前端对局界面 / 冠军池抽签与整表校验）及 P2（AI 推理孪生 / 训练服务与脚本）已定位缺陷，并落盘基于 `442b4b68` 指纹的千问通宵班执行计划 [`docs/research/PLAN-2026-11-27-overnight-qwen.md`](docs/research/PLAN-2026-11-27-overnight-qwen.md)。核心规则引擎与冠军权重未动，规则指纹保持 **`442b4b68`**。

- **P1（冠军池与前端交互）**：
  - `js/pool-draw.js`：2 人局仅 1 席 AI 时不再执行「禁全同」重写循环，保住 2P `lv:regular` 按带加权抽签（`bandW`）且不再误标 `still-all-same`；
  - `js/pool-loader.js`：`loadMonolith()` 加载整表前先快照原清单 `wid` 表再比对，避免加载后与自身比对成恒真；
  - `js/ui/ui.js` & `css/style.css` & `js/ui/rules-panel.js`：补全观战结束/回合末侧栏刷新；未正式落子前预览次轮状态徽章与梦魇/回魂对摄魂的合法可用性；修复 3P 导入/训练覆盖内置 `EPIRUS_CHAMPION_3P` 与纯 JSON 2.0/3P 导出再导入错进 2P 槽的问题；修复 6–8 人目标弹窗溢出与 961–1120px 窄屏三列挤压；规则表解析 `**加粗**` 标签，训练页适配 DAgger 轮次与 `POST /reset`。
- **P2（AI 推理与训练管线）**：
  - `js/train/policy2.js` & `training/proto2/arch2.mjs`：双边同步修复 `chooseCandidates(..., { greedy: true })` 因 `r=0` 恒返回 `cands[0]` 的 bug，改为直接返回 `cands[f.argmax]`；
  - `js/train/evo.js`：`beliefSearchPick` 对 `params.p2` 改走 `forwardCands` 候选分数，避免在 beam 裁剪或平票破局时调用旧版 `P.value` 崩溃；`wrapBotN` 保留脚本自选 `bead`；
  - `training/server/train-server.mjs` & `pg-train.mjs` & `supfit-gd.mjs`：Windows 下用 `taskkill /T /F` 清理子进程树，收紧本地 CORS 白名单并要求 `POST /reset`，校验 `teacher`/`teacher2` 防目录穿越，修复 `seed=0`/`dagger=0` 被假值覆盖及 DAgger 进度轮次拼接，修 `pg-train` 空包防御与 `supfit-gd` lineage 元数据。
- **验证**：语法自检、专项回归、`spec 94/94`、`engine-rules 63/63`、`ui-contract 8/8`、`ship-pool`（`D234`）、`meta-repo`（`D8` / `L6` / `D205` / `D230`）、`D16` / `D168`、`browser-parity` 与真实 Chrome `SMOKE OK` / `BATTLE OK` 全绿（不跑 `--group=engine` 整轮）。

## v2.1.42 — 11-27（规则引擎边界集中修复：回魂 / 过载炮 / 金刚盾 / 镜面 / 激光眼 / 大雷×全息 / 天火转移 / 避雷针 / 反复横跳 / 终局收缩 / 挑衅）

**这一版是什么**：按用户裁定集中修复核心规则引擎已复现边界缺陷，同步更新 [`docs/RULES-2P.md`](docs/RULES-2P.md)、[`docs/RULES-NP.md`](docs/RULES-NP.md) 与玩家可见事件/规则页文案。冠军权重未改，规则指纹 `03a9cc97 → 442b4b68`；保留双枪优先级 3、聚光炮/合二为一穿防、反弹/藤甲仅反弹枪/坦克/双枪既有设定。

- **回魂无限能量（R48）**：`state.js` `rawCost` 豁免 `infiniteEnergy` 回合对电磁炮电珠与首次激光眼爆珠的前置持有要求，仍保留模式白名单、摄魂血量门槛与天火符咒等非能量条件（同步更新 `D126` 门禁与规则页 FAQ）。
- **过载炮互轰快照（B2）**：`resolve.js` 过载炮前置反制改为入口快照判定，修复 2P 互轰过载炮时先手被废、后手白打的座位偏置。
- **金刚盾独立主动判定（R15 / R66）**：从 `deliverDamage` 受击回调拆出，改为「防御挡非穿透来伤 + pri 3 独立判定一次」，对声明目标造成 1 点普通伤害（走目标正常防御矩阵、不依赖是否挨打、多人打只判一次）。
- **镜面反射复制已作废来源（N14）**：`resolveMirrorChain` 按来源 `outcome === 'ok'` 追踪，修复来源在 pri 5/4 被作废时错报 `mirrorNoEffect`（仅来源未出招才无效；更新 `D23` ⑤ 与 `N14g` 双向回归）。
- **激光眼破除无极变速次轮八卦与双层盾（R32 / N23）**：激光眼快照独立检查并清除目标 `baguaExtra`（发 `voided` 事件）与全部 `holoShieldsFrom` 叠盾；修正规则页 FAQ 病句。
- **取消大雷连带转向 / 大雷×全息（N6 / N22）**：彻底移除大雷连带对防御族声明目标的转向逻辑（不再发生藤甲/金刚盾/全息将连带 2 电转嫁他人的行为）；所有连带成员均由本人按自身正常防御矩阵结算（全息施放者本人吃连带 2 电并禁全息，不反打被护者；藤甲/金刚盾本人挡下连带且不禁用）。同步取消大雷对豁免技能发射虚假 `ban` 事件（`N21`），前端 `ban` 文案改读 `e.skill` 并同步移除连带"转给"文案分支。
- **天火转移穿透原型制御（R63）**：天火直击仍被原型制御挡下，经转移伤害转给指定落点后按转移伤害口径穿透落点原型制御。
- **避雷针与反复横跳（R31 / N15）**：避雷针情形 A 反噬补电属性、参与铁索并拦截镜面雷系，镜面避雷针情形 B 不再重复发 `rod` 事件；反复横跳 `cycleEdgeMask` 精确只伤害在环上的镜面使用者并跳过已结算镜面。
- **终局收缩事件与挑衅/回魂独立判定（N25 / R48 / R50）**：0 号位阵亡后第 45/100 回合仍发出 `终局收缩` 事件；挑衅 `impossible` 按回合初行动存活快照判定；梦魇不再覆盖清除被挑者的 `reviveNext`。
- **验证**：`spec 94/94`、`engine-rules 63/63`、`engine-fuzz 13/13`、`ui-contract 8/8`、`meta-repo 13/13`、`D16`、`D168` 与真 Chrome `SMOKE OK` 通过（未跑整轮门禁）。

## v2.1.41 — 11-27（保留 AR-TK2 并追加 PG-CN-S1200 ‖ 池 35 枚 17/18 ‖ 修复 skill-report 页面不同步）

**这一版是什么**：按用户 B 方案回退 v2.1.40 的“PG-CN-S1200 原位替换 AR-TK2”，保留 AR-TK2 的 soft armor/tank 载体，同时把 PG-CN-S1200 作为额外 soft 成员；池从 34 枚变为 35 枚（hard 17 / soft 18）。规则指纹不变（03a9cc97）。

- **AR-TK2 回池**：恢复 soft 行与 skill-report raw，按当前夹具 fx-pool1126d、指纹 03a9cc97 重跑 Stage 1：并集 17/30、胜率 39.58%、armor 120/120、tank 22/120、transfer 11 格；保留其既有 promote pass / seatKill=0 记录。
- **PG-CN-S1200 保留为额外成员**：不再宣称原位替换 AR-TK2；其并集 17/30、胜率 54.17%，但 armor/tank 为 0，定位为强度/经济补强，不承担 armor/tank 角色。
- **页面修复**：skill-report 页面此前 35 张卡但池表/raw 只有 34，多出的是已退役 AR-TK2；本版重烘后页面与池表一致为 35 枚（AR-TK2 回池 + PG-CN-S1200 保留）。证据见 [`RESULTS-2026-11-27-pool35-b.md`](docs/research/RESULTS-2026-11-27-pool35-b.md)。
- **验证**：`pool-add --audit` 35 枚 / `hard 17 + soft 18` / `bad=[]`；`champion-map/pipeline/validate.mjs` 通过（canonical 998 / mismatch 0）；`spec 86/86`；`SMOKE OK`；`BATTLE OK`；`rebuild-map` 页内自检 101 PASS / 0 FAIL；`bundle` 与 `manifest` 均为 35 枚，`skill-report.html` 35 张卡（AR-TK2 + PG-CN-S1200 同在）。

## v2.1.40 — 11-27（soft fallout 入池与 selftest3 量具修正）

**这一版是什么**：用已有 hard PG 中间快照补强 soft 低档，并修正梯度启动门的两类假红；不改规则指纹。

- **soft 换代**：`PG-CN-S1200`（`nov26-pgcn2-pg3.seg1200`，`wid=a4be887766a4eb3a`）原位替换 `AR-TK2`，全池维持 `34` 枚 `17/17`；armor/tank/transfer 有效载体各减 1 但并集不丢。
- **量具修正**：`selftest3` 腿 C 改用 `ε=1e-5`，腿 F 跳过最大值并列的不可导点；注入 `+1%` ctx 偏置梯度错误仍被腿 C 抓住。
- **训练止损纠正**：`nov27-long-pgdr-l1.seg600/seg1200` 的旧红灯分别是并列与舍入假红；同 seed 重跑 `nov27-long-pgdr-l1b` 3600 局，全部快照与终点 `selftest3` 绿，前 1200 局权重与 L1 逐位相同。

**验证**：`PG-CN-S1200` promote 0 阻断、人席 `seatKill=0`；A/B/C 为 `MxC=0.3008 / MxCL=0.2171 / arR=0.4688`。2P 八 seed 与 5P 双桌形池级替换均保持 hard 不变、阶梯有序；产品 `seed=77000` 复核与同位模拟一致。`ship-pool 1/1`、`ship-promote 19/19`、浏览器 `SMOKE OK`，演化图 `101 PASS / 0 FAIL`。

## v2.1.39 — 11-27（池降级 / 观战 / 悔棋 / 训练异步与伤害归因收口）

**这一版是什么**：修复上一轮审计留下的产品接缝与量具口径，不换冠军权重、不改规则指纹（仍为 `03a9cc97`）。

- **冠军池失败降级**：6–8 人桌在分片与整表都失败时改用多人强档脚本，不再退回 v7 单包；`aiInfo` 与导出标签如实显示“池降级/脚本回退”。缺少 Web Crypto 的不安全 HTTP 源增加纯 JS SHA-1 校验回退。
- **结算中切档**：难度切换在当前回合结算窗口内排队，结算后应用；人类死亡时若新池仍在加载，先等待加载完成再自动观战。
- **悔棋确定性**：快照同时保存/恢复脚本 AI 的跨回合记忆，避免同一状态重放出不同招。
- **训练与存储**：训练探测/重连增加代际取消，旧请求晚到不再覆盖新会话；本地冠军写入失败返回失败并明确提示。
- **伤害归因**：`dmgW`、`rankOf` 与穿透/集火/破墙等输出量统一排除 `source===to` 的返回伤害；转移诊断改用真实 `to` 字段。
- **回归与文档**：真实 Chrome 覆盖 2–8 人 × 3/4/5 血共 21 格，并验证 8 人推进、悔棋记忆、切档排队、存储失败与旧训练请求；门禁文档计数同步为当前 167 门。
- **训练研究**：长程 PG 先导 `nov27-long-pgdr-l1` 的旧 `selftest3` 红灯已定位为并列最大值与 `ε=1e-6` 舍入假红；量具修正后两枚快照均绿。现有 `nov26-pgcn2-pg3.seg1200` / `nov27-pg-rod-s1.seg1800` 已补 promote、人席与 2P 八 seed，A/B/C 仍在测。

**验证**：`spec 86/86`；`ship-pool 1/1`；`ui-contract 8/8`；`meta-repo 13/13`；`audit-lib-selftest` 通过；扩展浏览器 `SMOKE OK`。未跑整轮门禁。

## v2.1.38 — 11-27（规则边界修复：挑衅 / 双枪 / 金刚盾 / 镜面避雷针）

**这一版是什么**：按用户裁定修正四个规则边界，并同步玩家可见规则文本与回归用例。冠军权重未改，规则指纹 `bfd49045 → 03a9cc97`。

- **挑衅履约**：同等级攻击互相抵消不算违约；被小雷、大雷、过载炮反制等非抵消原因无效化仍算违约。`setVoid` 记录 `voidReason`，回合末按原因区分。
- **双枪第二目标**：重复、死亡或不存在的 `target2` 会兜底为另一名存活对手；找不到第二目标时响亮拒绝，不再扣满 3 ジ只打一枪。
- **金刚盾重做**：从“自指防御 + 反打攻击者”改为“有攻击目标的防御”；判定成功对该目标造成 1 点伤害，不再反伤。过载炮等穿透防御的攻击跳过判定。大雷仍只做一级传导，现有传导逻辑不改。
- **镜面避雷针**：情形 A 与真实避雷针一起参与废雷与能量均分，不再额外获得情形 B 免雷窗口；情形 B 行为不变。
- **镜面文本纠偏**：来源行动是否已被作废不影响镜面复制；只要求镜面自身未被提前无效化。补行为测试固定该口径。
- **验证**：`spec 86/86`；`engine-rules 63/63`；`engine-fuzz 13/13`；`ui-contract 8/8`；`D16` 指纹通过；真 Chrome `SMOKE OK`。受影响包按同 seed 配对复测：`JN-DR / OBS6E9 / DR-R3E / nov21-taunt-dsp0b / RD-PG / TF2-RD / PUR-2P` 与两个内置槽，legacy 替身 500 局下胜率变化均在 ±0.6pt 内，局长变化 ≤0.9 回合；未跑整轮门禁。

## v2.1.37 — 11-27（`hard` 三席高废珠换代：**`MT-PG`/`MN-PG`/`RD-PG`** 替换 **`MT-DR`/`MN-DR`/`ROD-DR`** ‖ 修 `PG-DR.json` Stage 2）

**这一版是什么**：在排查 `v2.1.36` 后继路线后主攻 **`hard`** 带三名高废珠主力——**`MT-PG`**（替 `MT-DR`）、**`MN-PG`**（替 `MN-DR`）与 **`RD-PG`**（替 `ROD-DR`）。三席退役成员合计 `Stage 1` 过期电珠由 **`628 → 48`**（降 **`13.1×`**），同时完整保留 `miniT` / `mine` / `rod` 稀缺技能覆盖且全部 **`0` 阻断 / `seatKill=0`**；同时补全被上版截断的 [`PG-DR.json`](champion-map/data/skill-report/PG-DR.json) Stage 2 普查数据。全池保持 **`34` 枚（`hard 17 / soft 17`、`bad=[]`、`fx-pool1126d`）**。

- **`MT-PG`（[`docs/artifacts/MT-PG.bak`](docs/artifacts/MT-PG.bak) · `wid=ac6271b6e10a6381`）入 `hard` 替换退役 `MT-DR`**：
  - `MT-DR` 底座两段 Stage C PG（`nov27-pg-mt-s1.seg3600` `--beadSpendW=0.50` → `nov27-pg-mt-s2.seg1200` `--beadSpendW=0.65 --lamExp=1.10 --penDeadElec=0.70 --klModes=standard`）；
  - `Stage 1`：胜率 **`56.3%`**（`MT-DR 48.8%`）、`16/30`（`Stage 2 = 24 技`）、`miniT=39 (6 格)`、电珠闭环 **`41.9% (13/31)`**（仅过期 `18`，较 `MT-DR 271` 降 **`15.1×`**）；
  - `2P`（300g `95001`）：`rule 17.0% / legacy 18.3%`；`6` 粒 `Arena B +42.9809pt`（`6/6` 正 `[34.66 .. 49.59]pt`，极差 `14.9349pt`，全池最高）；`promote` **0 阻断**（`G4 0.3%/0%`、`G5 0%/0%`）；`90210/90211 seatKill=0`；图坐标 `H=58.3 / S=1.56`。
- **`MN-PG`（[`docs/artifacts/MN-PG.bak`](docs/artifacts/MN-PG.bak) · `wid=a7272467c05792ea`）入 `hard` 替换退役 `MN-DR`**：
  - 针对红线 `MN-DR` 不直接做梯度，改为在绿色 `PG-DR` 注入 `MN-DR` 的 `3:multi,5:long,8:long` `mine@0.65`（`nov27-pgmn-r2`）再接 `DR-R3E(2:standard@0.85)` 短程 2P 抛光（`nov27-mnpg-2p`）；
  - `Stage 1`：胜率 **`54.5%`**、`17/30`（`Stage 2 = 25 技`）、`mine=302 (21 格 / 结算 35/135=25.9%)`、电珠闭环 **`66.7% (10/15)`**（仅过期 `4`，较 `MN-DR 236` 降 **`59×`**）；
  - `2P`（300g `95001`）：`rule 19.3% / legacy 17.7%`；`6` 粒 `Arena B +40.7633pt`（`6/6` 正 `[14.33 .. 74.84]pt`，极差 `60.515pt`，全池第二）；`promote` **0 阻断**；`90210/90211 seatKill=0`；图坐标 `H=53.2 / S=1.52`。
- **`RD-PG`（[`docs/artifacts/RD-PG.bak`](docs/artifacts/RD-PG.bak) · `wid=653e6bd461e6b6d9`）入 `hard` 替换退役 `ROD-DR`**：
  - `ROD-DR` 单段 Stage C PG（`nov27-pg-rod-s1.seg2700`，`--lamExp=1.10 --penDeadElec=0.70 --beadSpendW=0.50 --klModes=standard`）；
  - `Stage 1`：胜率 **`52.3%`**、`17/30`（`Stage 2 = 24 技`）、`rod=312 (14 格 / 结算 11/79=13.9%, 2:multi 10/10)`、电珠闭环 **`38.8% (19/49)`**（仅过期 `26`，较 `ROD-DR 121` 降 **`4.7×`**）；
  - `2P`（300g `95001`）：`rule 18.7% / legacy 19.3%`；`6` 粒 `Arena B +19.5179pt`（极差 `32.0424pt`）；`promote` **0 阻断**（`G4 4.7%/0%`、`G5 0%/0%`）；`90210/90211 seatKill=0`；图坐标 `H=61.6 / S=1.41`。
- **`soft` 下沉评估与净变化**：
  - 评估了落选臂 `TA-PG`（`nov27-pgta-r1`，`Arena B -1.51pt` 但 `G5[long] 37% > 25%` 阻断，不入池）与已退位原主 `MT-DR / ROD-DR / MN-DR`（`Arena B +13.6..+28.1pt` 但废珠 `82.9–91.8%`），直接退役以防高废珠与过度抬硬压扁 `5P long` 阶梯。
  - 更新后 `hard` 17 枚 `Arena B` 中位 **`+19.52pt`**、废珠率中位 **`51.85%`**、带内覆盖 **`27` 技**；`soft` 17 枚 `Arena B` 中位 **`+4.09pt`**、带内覆盖 **`27` 技**；`MT-DR/MN-DR/ROD-DR.json` 依 `AGENTS.md §24` 移至仓外隔离目录（`.bak` 保留在册）。
  - 换代后 `probe-diff-ladder --pool=1` 全桌形无缺口通过：`2P rule`（1500g `95001`）`32.93% < 42.40% < 57.07%`、`2P legacy` `21.20% < 25.27% < 27.73%`、`5P multi`（800g `95002`）`3.63% < 12.00% < 17.13%`、`5P long`（400g `95001`）`3.75% < 7.25% < 13.25%`。

## v2.1.36 — 11-27（**`TK-PG`** 入 `soft` 替换退役 **`MX8-R6C-KL`** ‖ 人数剖面量具与坦克覆盖修正）

**这一版是什么**：按 `2/3/5/8P` 拆开技能使用与兑现，确认电磁炮在 2P 最少、随人数上升属正常形状；`PG-CN` 的真实缺口在 8P 电珠闭环（`5/29`），不是 2P。坦克覆盖线经 `FS-G2 → T1 → T2` 得到绿色坦克教师，再低剂量蒸回绿色 `PG-DR`，得到 **`TK-PG`**（[`docs/artifacts/TK-PG.bak`](docs/artifacts/TK-PG.bak) · `wid=4fb5b59cb4e5a446`）入 **`soft`**，替换高废珠的 `MX8-R6C-KL`；全池维持 **`34` 枚（`hard 17 / soft 17`、`bad=[]`）**。

- **`TK-PG` 入 `soft` 替换退役 `MX8-R6C-KL`**：
  - 配方：`PG-DR` 绿底座 + `nov26-tank-fsg2-t2` 只借 `tank`（3/5/8P、教师比例 `0.10`、`1000` 组 / `80` 步 / `lr=1e-4` / `seed=20261165`）；
  - `Stage 1`：胜率 **`48.5%`**、并集 **`18/30`**、坦克 **`27` 次 / `13` 格 / `95.8%` 兑现**、电珠闭环 **`40.8% (51/125)`**；
  - `2P` 四 seed：rule hard **`18.8%`** / simple **`27.7%`**，legacy hard **`19.0%`** / simple **`19.6%`**；
  - `6` 粒 `Arena B +21.4494pt`（极差 `49.2045pt`）；`promote --dry --support=2` **0 阻断**（G4 long `19.7%` / multi `9.3%`，G5 long `17%` / multi `0%`）；`90210/90211 seatKill=0`；落图 `H=53.5 / S=1.41`。
- **替换净变化**：`MX8-R6C-KL` 废珠 `93.3%` → `TK-PG 59.2%`；soft `Arena B` 中位 **`2.3→4.1pt`**；hard/soft 覆盖并集仍各 **`27`**，全池有效并集 **`29/30`** 不变。
- **人数剖面量具**：新增 `shape-skill-profile.mjs`、`railgun-window-diagnostic.mjs`、`tank-transfer-window-diagnostic.mjs`、`transfer-outcome-diagnostic.mjs`，证据落 `docs/research/evidence-2026-11-26-value-coverage/`。电磁炮全池 `uses/game` 随人数上升；坦克瓶颈是选择窗口而非结算；TF-DR 长程转移兑现偏低。
- **替换后阶梯**：2P 八 seed rule `32.3% < 44.5% < 56.9%`、legacy `20.5% < 26.0% < 29.3%`；5P 八 seed（每 seed 400 局/档）multi `0.7% < 13.0% < 18.5%`，long `1.7% < 15.5% < 26.1%`。对比替换前，5P hard 不变；multi 普通 `-0.44pt`、简单 `+0.47pt`；long 普通 `-1.34pt`、简单 `-0.41pt`。

## v2.1.35 — 11-26（**`PG-CN`** 真电珠闭环入 `hard` 替换 **`CN-DR`** ‖ 重构 `skill-report.html` 闭环口径标签 ‖ 夹具 `fx-pool1126d`）

**这一版是什么**：在查清 [`CN-DR`](docs/artifacts/CN-DR.bak) 只少按 `charge`（`99` 次仅 `10/10` 在 `2:multi` 花掉，`3/5/8P` 因 `railgun=0` 导致 **`0/89`** 未闭环）后，先向 `PG-DR` 借 `charge/railgun` 唤醒 `CN-DR` 3/5/8P 电磁炮通道（`nov26-cnrg-r1`，`G5 1%/0%`, `2P 14.0%`, `railgun 27`），再接两段 `--beadSpendW=0.50 --penDeadElec=0.70 --lamExp=1.10` Stage C PG，训成 **`PG-CN`**（[`docs/artifacts/PG-CN.bak`](docs/artifacts/PG-CN.bak) · `wid=7e2ac4666074c364`）正式替换退役 `CN-DR`；同步重构 [`champion-map/build-skill-page.mjs`](champion-map/build-skill-page.mjs) 消除两类闭环混读。全池保持 **`34` 枚（`hard 17 / soft 17`、`bad=[]`）**。

- **`PG-CN` 入 `hard` 替换退役 `CN-DR`（`fx-pool1126d` · `AR-TK2,DR-R3E,FS-DR,FS-G2,FS2-LE26`）**：
  - `Stage 1`：**胜率 `57.3%`**、`17/30`（`Stage 2 = 25 技 消融 6`）、**`电珠闭环 50.5%`（`56/111`，仅过期 `53`）**、**`贴爆闭环 50%`（`5/10` 局）**、完整保留 `cannon 151 (18 格)`；
  - `2P`（300g `95001`）：`rule 19.3% / legacy 16.0%`；`6` 粒 `Arena B +30.3824pt`（`6/6` 正 `[17.49 .. 57.65]pt`）；`promote --dry --support=2` **0 阻断**（`G4 0%/4.3%`、`G5 1%/0%`）；`90210/90211 seatKill=0`；图坐标 `H=49.7 / S=1.76`。
  - `CN-DR.json` 依 `AGENTS.md §24` 备份至仓外隔离目录后 `pool-add --retire=CN-DR`（`.bak` 保留在 `docs/artifacts/`），`fixtures.tsv` 升代为 `fx-pool1126d`。
- **重构 [`champion-map/build-skill-page.mjs`](champion-map/build-skill-page.mjs) 闭环视图标签**：
  - 每张卡片顶部新增 `.clbar` 摘要条，显式分列 **`电珠闭环`** / **`爆珠闭环`** / **`贴爆闭环`**；
  - Stage 2 `贴贴/天火` 行统一改名为 **`贴爆闭环`**（不再与 `电珠闭环` 混名），`蓄能` 行直接标注 `电珠闭环 / 爆珠闭环` 并为普查占比 `< 1%` 落入 `强制` 的条目加 `<1%` 悬停提示。
- **更新池结构与难度阶梯（`fx-pool1126d`）**：`hard` `arenaB` 中位 **`17.9pt`**、并集 `27` 技；`probe-diff-ladder --pool=1`：`2P rule 33.7% < 43.4% < 59.5%`（`5.9σ / 8.9σ`）、`2P legacy 21.8% < 24.7% < 30.3%`、`5P multi 3.0% < 12.4% < 16.5%`、`5P long 4.0% < 6.3% < 17.3%`。

## v2.1.34 — 11-26（修复 `pg-train.mjs` 反 REINFORCE 负号 ‖ **`CN-DR` / `PG-DR`** 入 `hard` 替换退役 **`RG-CN` / `nov21-purify-dsp0`** ‖ 修复查看器 3D `roundTrip` 隔离 ‖ 夹具 `fx-pool1126c`）

**这一版是什么**：定位并修复 [`training/proto2/pg-train.mjs`](training/proto2/pg-train.mjs) 中长期潜伏的 REINFORCE 梯度反号 Bug（使带惩罚的 PG 从“越罚越死电”恢复为真正压低电珠浪费），在此基础上训成 [`docs/artifacts/CN-DR.bak`](docs/artifacts/CN-DR.bak) 与 [`docs/artifacts/PG-DR.bak`](docs/artifacts/PG-DR.bak) 正式入 **`hard`**，替代高废珠低胜率（`95.6% / 44.3%` 与 `97.3% / 41.5%`）的退役旧包 `RG-CN` 与 `nov21-purify-dsp0`；同时修复 [`champion-map/viewer.mjs`](champion-map/viewer.mjs) `roundTrip()` 颜色状态隔离与补加 PG 梯度符号门禁，全池保持 **`34` 枚（`hard 17 / soft 17`、`bad=[]`）**。

- **修复 [`training/proto2/pg-train.mjs`](training/proto2/pg-train.mjs#L517-L518) REINFORCE 梯度反号 Bug + 门禁锁死**：
  - `dLogPi` 返回 `+∂logπ/∂logits`，而 `pg-train.mjs` 第 518 行原写作 `g[j] *= A`（漏负号），与下方 `pv[d] -= LR*step` 组成**反 REINFORCE**（越惩罚 `死电/局` 反而从 `0.65` 翻倍至 `1.24`）；改为 `g[j] *= -A;` 后，`DR-R3E` PG 首臂（`--klModes=standard --lamExp=0.90 --penDeadElec=0.50 --beadSpendW=0.15`）将 `死电/局` 压至 `0.049`、电珠过期率由 `77.6%` 降至 `32.6%`，对照 `FS2-LE26` 同配方总废珠降至 `10.8%`。
  - 在 [`tools/gates/meta-repo.mjs`](tools/gates/meta-repo.mjs) `L3` 补入静态 + `pg-lib.mjs` 数值符号步进回归断言，防止再次反号。
- **`CN-DR`（`wid=7b92bfbbfdc5d756`）入 `hard` 替换退役 `RG-CN`**：
  - 双教师蒸馏（`DR-R3E` 底 + `nov26-pg-rgcn-s1.seg2400` + `T65 2:standard@0.80`）：`fx-pool1126c` Stage 1 **`51.3%`**、`18/30`（`Stage 2 = 25 技`，保留 `hard` 唯一 `cannon`），电珠过期 `86`（较 `RG-CN` `1517` 降 `17.6×`），`bigT 67/95 (70.5%)`、`firestorm 17/22 (77.3%)`；`2P` 由 `77.0%` 改善至 `19.0% / 16.3%`；6 粒 `Arena B +30.9588pt`（6/6 正）；`promote --dry --support=2` **0 阻断**，`seatKill=0`，落图 `H=49 / S=1.77`。
- **`PG-DR`（`wid=93064163aa5e563b`）入 `hard` 替换退役 `nov21-purify-dsp0`**：
  - 修号后 PG（`--klModes=standard --lamExp=0.90 --penDeadElec=0.50 --beadSpendW=0.15`）+ `DR-R3E` 短程 2P 抛光：`fx-pool1126c` Stage 1 `16/30`（`Stage 2 = 24 技`），`charge` `84` 次得珠 **`65` 已花 / `19` 过期（花珠闭环 `77.4%`、废珠 `22.6%`，`2:long 14/14, 2:multi 20/20`）** vs `nov21-purify-dsp0` `97.3% (1821)`；`2P 21.0% / 18.7%`；6 粒 `Arena B +15.9117pt`；`promote` **0 阻断**，`seatKill=0`，落图 `H=58.3 / S=1.46`。
- **修复 [`champion-map/viewer.mjs`](champion-map/viewer.mjs#L6251-L6320) 3D 自检隔离 + 全池与难度阶梯提升（`fx-pool1126c`）**：
  - `roundTrip()` 临时切 `st.mode = 'map'` 时未隔离 `st.color = 'fam'`，导致 `mode=tree`/`3db` 下沿用 `'F'` 热力图把 `v7wall-31` 选中环冲淡（`30% < 50%`）；补齐 `bak.color` 保存/恢复后 4 视图 `map-selfcheck` 全绿 `101 PASS / 0 FAIL`。
  - 更新池结构（`hard 17 / soft 17`, `hard arenaB 中位 17.9pt`, `bad=[]`）下 `probe-diff-ladder.mjs --pool=1` 全部四把尺明显改善：`2P rule 32.8% < 45.5% < 59.5%`（`7.7σ / 7.7σ`）、`2P legacy 21.7% < 25.0% < 30.3%`、`5P multi 2.5% < 11.4% < 16.5%`、`5P long 3.0% < 8.0% < 17.3%`。

## v2.1.33 — 11-26（A1 `rod`/`mine`/`taunt` 归因修正 ‖ A2 `use-value` `N=100` 全通过 ‖ **`FS-DR`** 入 `hard` 替换退役 **`FC-G1`** ‖ 夹具 `fx-pool1126b`）

**这一版是什么**：修复 [`tools/pool-skill-report.mjs`](tools/pool-skill-report.mjs) 中三类技能结算归因漏计（`rod` mode A `voided`、`mine` 间接伤害数组 `e.from`、`tauntCheck` 守约与违规并记），完成 `N=100` 版 `use-value` 单点替换反事实先导验证，并训成低废珠电火双闭环新包 [`docs/artifacts/FS-DR.bak`](docs/artifacts/FS-DR.bak) 正式入 **`hard`**，同时将高废珠低胜率（`99.4%` / `36.4%` / `invited=1 block`）的 `FC-G1` 走完整退役流移出冠军池；全池保持 **`34` 枚（`hard 17 / soft 17`、`bad=[]`）**。

- **A1 事件归因修复与全池复核**：
  - `ROD-DR` `rod` 闭环从 `1/78 (1.3%)` 修正至 `12/79 (15.2%)`（`2:multi 10/10`），`MN-DR` `mine` 为 `28/106 (26.4%)`，`nov21-taunt-dsp0b` `taunt` 从 `180/811 (22.2%)` 修正至 `792/792 (100%)`；退池前在 `fx-pool1126a` 上通过 `A1_VALIDATE_OK packs=34 legacyFieldsIdentical=15 chargeLedgerReconciled=34 holoPositiveControl=46/151`。
- **A2 `use-value` 先导（`N=100` · [`probe-use-value-pilot.mjs`](docs/research/evidence-2026-11-26-value-coverage/probe-use-value-pilot.mjs)）**：
  - 4 项对照全部通过：`selfMaxAbs=0`、正对照 `snipe vs 4×guard` `+1.9625 ±0.1710`（`n=80`）、死卡 `deadCharge` `+0.00875 ±0.01042`（`n=1600`, 95% CI 覆盖 0）、跨种子 `Spearman=0.8419`（23 格）；检出 `FC-G1 curse`（`-0.295 / -0.258`, 95% CI 全负）与 `MX8-R6C-KL charge`（`-0.1725 / -0.1925`）负价值动作。
- **`FS-DR` 入 `hard` 替换退役 `FC-G1`**：
  - [`docs/artifacts/FS-DR.bak`](docs/artifacts/FS-DR.bak)（`wid=c46104966cb681fb`）通过无 `charge` 键冲突的多教师蒸馏保留 `FS2-LE26` `boom→laserEye` 闭环：`promote --dry --support=2` **0 阻断**（`A 60.4%`, `G(multi)=4.92/G(long)=5.30`, 珠闭环 `65.7%`, 天火 `27/27` 闭环 `79%`），`90210/90211` `seatKill=0`，测绘入图 `Arena B +14.4545pt`（6 粒 floor / `H=60.8, arR=+0.2733`），`fx-pool1126b` Stage 1 `15/30`（`charge` 废珠 `53.9%` vs `FC-G1` `99.4%`、`firestorm 233/233`、引爆率 `86%`、局闭环 `92%`）。
  - `FC-G1.json` 依 `AGENTS.md §24` 备份至仓外隔离目录后按 `pool-add --retire=FC-G1` 清退，夹具升代为 `fx-pool1126b`（`AR-TK2,DR-R3E,FS-DR,FS-G2,FS2-LE26`）；同步经用户批准将 `D234 ⑥b/⑥c` 在册测试锚由早期 v7 `WSEL9-200.js` 升级为现役 `2.0` `hard` 成员 [`docs/artifacts/DR-R3E.bak`](docs/artifacts/DR-R3E.bak)（`22.50%` vs `rand 6.67%`，`15.83pt`）。
- **终态 `34` 池（`17/17`）与难度阶梯（`probe-diff-ladder --pool=1`）**：
  - 带内并集与底座：`hard` 17 枚（`arenaB` 中位 `16.6pt`、Stage 1 并集 `27` 技），`soft` 17 枚（`arenaB` 中位 `2.3pt`、并集 `27` 技）。
  - `2P`（1500 局，`seed=95001`）：`rule` `37.4% < 46.1% < 59.5%`（`-8.73pt 5.1σ` / `+13.33pt 7.5σ`）；`legacy` `21.0% < 25.9% < 30.3%`（`-4.93pt 3.5σ` / `+4.33pt 2.8σ`）。
  - `5P`：`multi`（800 局，`seed=95002`）`3.1% < 13.4% < 16.5%`；`long`（400 局，`seed=95001`）`6.8% < 9.0% < 17.3%`。详情见 [`RESULTS-2026-11-26-value-coverage.md`](docs/research/RESULTS-2026-11-26-value-coverage.md)。

## v2.1.32 — 11-26（`MT-DR`/`JN-DR`/`MN-DR`/`PUR-2P` 升级 `hard` ‖ 退役 `nov22-c3g-s300k` ‖ 34 池 `17/17` ‖ 修复 `measure-point` 投影表头顺序）

**这一版是什么**：在保持单一统一池（`D-34`/`D-35`）下，基于洁净 `DR-R3E` 底座以 `--rolloutMode=game` + 单技能 `--rareOnly` + `2:standard@4` + `T65-RINGBEAD@0.80` 训成并接纳 4 枚强 `2P` 替代包入 **`hard`**：[`docs/artifacts/MT-DR.bak`](docs/artifacts/MT-DR.bak)（补回 `hard` 缺失的 `miniT`）、[`docs/artifacts/JN-DR.bak`](docs/artifacts/JN-DR.bak)（替代 `OBS6E9`）、[`docs/artifacts/MN-DR.bak`](docs/artifacts/MN-DR.bak)（替代 `RG-MN`）与 [`docs/artifacts/PUR-2P.bak`](docs/artifacts/PUR-2P.bak)（替代 `R-GD12`）；`OBS6E9`/`RG-MN`/`R-GD12` 下放 `soft`，同时退役在新 `soft` 带标尺下触发 `seatKill=3`（`D234` 阻断）的 `nov22-c3g-s300k`，全池调整为 **`34` 枚（`hard 17 / soft 17`）**。

- **4 枚 `hard` 新包（`v:92 / S1o`，`promote --dry --support=2` 0 阻断，`90210/90211` `seatKill=0`）**：
  - `MT-DR`（`wid=dc222c8e7a090b40`）：`Stage 1` 并集 `16/30`（`miniT 5/120` 36 次，恢复 `hard miniT` 有效覆盖），`Arena B +28.12pt`（6/6 正），`2P` 500 局（`seed=95001`）`rule 17.4% / legacy 19.2%`，`G4 0%/1%` / `G5 0%/0%`。
  - `JN-DR`（`wid=27923b8d6ee584e8`）：`Stage 1` `18/30`（`jinshield 25/120` 445 次 + `miniT 3/120` 37 次），`Arena B +37.43pt`（6/6 正），`2P` `rule 21.8% / legacy 12.4%`（原 `OBS6E9` `93.0% / 28.8%`），`G4 0%/2.3%` / `G5 0%/1%`。
  - `MN-DR`（`wid=452ae508bd062653`）：`Stage 1` `15/30`（`mine 14/120` 129 次），`Arena B +13.59pt`，`2P` `rule 22.0% / legacy 19.6%`（原 `RG-MN` `89.4% / 41.6%`），`G4 0%/0.3%` / `G5 0%/0%`。
  - `PUR-2P`（`wid=25140b2b9bc576e6`）：`Stage 1` `17/30`（`purify 1/120`、`rod 2/120`、`ring 14/120`），`Arena B +34.69pt`（6/6 正），`2P` `rule 16.2% / legacy 13.6%`（原 `R-GD12` `62.6% / 14.6%`），`G4 0%/0%` / `G5 0%/0%`。
- **终态 `34` 池并集与难度阶梯（统一池）**：
  - `Stage 1` 有效并集（`>=3` 格）：全池 `28/30`，`hard (17)` `27/30`（恢复 `miniT`，仅 `armor`/`mine`/`purify` 等稀有卡池内互有侧重）。
  - `2P`（1500 局，`seed=95001`）：`rule` `困难 37.5% < 普通 46.4% < 简单 59.5%`（`-8.87 ±3.34pt 5.2σ` / `+13.07 ±3.51pt 7.3σ`）；`legacy` `21.3% < 25.9% < 30.3%`（`-4.60 ±2.73pt 3.3σ` / `+4.33 ±3.02pt 2.8σ`）。
  - `5P`：`multi` 800 局（`seed=95002`）`2.8% < 12.5% < 16.5%`；`long` 400 局（`seed=95001`）`6.8% < 9.5% < 17.3%`。
- **测绘链修复与清理**：
  - 修复 [`champion-map/pipeline/measure-point.mjs`](champion-map/pipeline/measure-point.mjs#L397-L406) 生成投影表头顺序与 `champion-map/data/projections.tsv` 不一致的问题（改为动态读取现役表头列序）；地图四视图 `101 PASS / 0 FAIL`。
  - 家族图分类校正：`fam25` 扩为「2.0 obs6.5 强包底座与多技能协同演进」，将 `DR-R3E` 续训/对照线与 `T65-RINGBEAD`、`FS2-LE26`、`SOFT-RING-C3G25` 共 15 枚从 `fam24` 迁入；池内 `fam24/fam25` 由 `27/4` 调整为 `14/17`，自动归族规则同步扩展。
  - `skill-report` 夹具收口至 **`fx-pool1126a`** 与总览矩阵：修复 [`tools/pool-skill-report.mjs`](tools/pool-skill-report.mjs) 从 [`fixtures.tsv`](champion-map/data/skill-report/fixtures.tsv) 单源读取 `fixtureKey` 与 `real-opponents`（`AR-TK2,DR-R3E,FC-G1,FS-G2,FS2-LE26`）并在真包夹具漂移时 fail-fast；重扫全池 34 枚 Stage 1，在 [`champion-map/build-skill-page.mjs`](champion-map/build-skill-page.mjs) 顶部新增 `30 技 × 34 包` 使用率总览表（支持出手占比 / 环境覆盖率切换、困难/简单带联动过滤、点击包名跳至卡片），重烘 [`champion-map/skill-report.html`](champion-map/skill-report.html) 与 [`firestorm-closure-1124.tsv`](champion-map/data/firestorm-closure-1124.tsv)（同时补录行为多样性与 `RG-CN` 非 DR 复现研究结论见 [`RESULTS-2026-11-26-diversity-replication.md`](docs/research/RESULTS-2026-11-26-diversity-replication.md)）。
  - 清理遗留仓外 worktree（`srv-wt-s0-caebdf45`）、9 个临时 `%TEMP%/epirus-*` 目录（经回收站），退池的 `nov22-c3g-s300k` 原始 `skill-report` JSON 同步备份至仓外隔离目录。详情见 [`RESULTS-2026-11-26-hard-2p-upgrades.md`](docs/research/RESULTS-2026-11-26-hard-2p-upgrades.md)。

## v2.1.31 — 11-26（三维行为轴按版本独立投影 ‖ 过线/势曲面默认 40%/50% ‖ transfer 计量回归腿）

**这一版是什么**：修复冠军演化图版本切换只替换二维坐标、三维仍共用全库投影的问题；1.8 / 2.0 子集现在各自拟合二维与三维坐标，页面同步切换并重建三维曲面。过线曲面默认阈值由 30% 调到 40%，势曲面由 67% 调到 50%。`skill-mastery` 增加 transfer 已知答案回传腿，并修正 miniT 子断言未计入总失败的问题。

- 投影生成链新增 [`champion-map/pipeline/rebuild-version-projections.mjs`](champion-map/pipeline/rebuild-version-projections.mjs)，接入 `rebuild-map`；1.8 `831/831`、2.0 `209/209` 枚三维坐标通过“不同于全库 fit”自证。
- 页内自检新增三版本三维坐标签名与默认阈值断言；当前 `101 PASS / 0 FAIL`。40% 阈值下壳带宽对照改测滑杆下限 `c=0.05`，仍保持“漏画归零”原判据。
- 31 池同 seed 回归：2P rule `47.475/49.338/54.500%`（6/8 seed 有序）、legacy `24.125/26.963/30.188%`（7/8）；5P multi `1.8/14.8/20.0%`、long `7.0/21.0/29.5%`。
- holo/shift 双底座蒸馏均达到风格目标，但 DR 候选 2P rule 退化 `11.55pt`、ROD 候选 promote 偏座阻断，按预注册淘汰；**池成员与难度表未改**。
- 证据：[`STATUS-2026-11-26-style-overnight.md`](docs/research/STATUS-2026-11-26-style-overnight.md)、[`evidence-2026-11-26-style/`](docs/research/evidence-2026-11-26-style/)。

## v2.1.30 — 11-25（`TF-DR` 入 `hard` ‖ `TF2-RD`/`TF2-DR` 入 `soft` ‖ 修复 `skill-mastery` `transfered` 漏字 ‖ 31 池 `16/15`）

**这一版是什么**：修复 `skill-mastery.mjs` 的 `transfer` 回传字段缺失后，基于 `DR-R3E`/`ROD-DR` 洁净底座开展受控 `transfer` 蒸馏并将 3 枚短命名正式包按完整入池链收编：[`docs/artifacts/TF-DR.bak`](docs/artifacts/TF-DR.bak) 入 **`hard`**（恢复 `hard` 有效 `transfer` 覆盖至 `29/120` 格），[`docs/artifacts/TF2-RD.bak`](docs/artifacts/TF2-RD.bak) 与 [`docs/artifacts/TF2-DR.bak`](docs/artifacts/TF2-DR.bak) 入 **`soft`**（填补 `soft` `rod=0` 并扩充 `transfer`/长程广度），全池扩至 **`31` 枚（`hard 16 / soft 15`）**；另将 3 枚代表对照点 `TF-RDMX`、`TF2-RDC`、`PUR-2P` 测绘上 [`champion-map/index.html`](champion-map/index.html)。

- **`TF-DR`（`hard` · `wid=ac6b3456fc2cebe4` · 亲代 `DR-R3E`）**：
  - 配方：`MX6-GD-TF20` 单师多/长程 `transfer` + `T65-RINGBEAD@0.25 (2:standard)`，`groups=2000 / steps=180 / lr=3e-4 / rareOnly=transfer,ring@0.30`；
  - 实测（[`docs/artifacts/promote-TF-DR.txt`](docs/artifacts/promote-TF-DR.txt)）：`promote --dry --support=2` **`0` 阻断**，`hostile skill-mastery` 同步通过 **✔ 会转移（`10.0%/局 · 50.0%`）** 与 **✔ 会聚能环（`2` 段）**；`Stage 1` 并集 **`17/30`**（`transfer 29/120 / 408` 次、`ring 30/120`、`bigT 20/120`、`drain 11/120`、`holo 9/120`），`Stage 2` **`25` 技（消融 `10`）**；演化图谱 `Arena B +27.4971pt`（`arS=+0.2869 / arL=+0.1180 / arR=+0.6819`、`MxC=+0.1992`、`okLong=1, okShort=1`）；`90210/90211` **`seatKill=0`**（`multi ≤3.5%` / `long ≤7.5%`，自适应 `0.0%`）；2P 四粒均值 `rule 27.75% / legacy 24.40%`。
- **`TF2-RD` 与 `TF2-DR`（`soft` · `wid=ccc8268b8e386077` / `97430ee6cf744e0f`）**：
  - [`docs/artifacts/TF2-RD.bak`](docs/artifacts/TF2-RD.bak)（亲代 `ROD-DR`）：`Stage 1` **`18/30`**（**`rod 13/120 / 344` 次** + **`transfer 11/120 / 86` 次** + `ring 29/120`），`Stage 2` `25` 技（消融 `9`），`promote exit=0`，`okLong=1, okShort=1`，`Arena B +23.7784pt`（`arR=+0.0348`），`90210/90211` `seatKill=0`（全格 `≤3.0%`），2P `rule 29.75% / legacy 22.75%`；
  - [`docs/artifacts/TF2-DR.bak`](docs/artifacts/TF2-DR.bak)（亲代 `DR-R3E`）：`promote exit=0`（`G(long)=7.53 / S=2.054 / 7` 角色），`Stage 1` `16/30`（`transfer 3/120 / 32` 次），`Stage 2` `24` 技（消融 `8`），`Arena B +17.9278pt`（`arS=+0.1560 / arR=+0.3583`），`90210/90211` `seatKill=0`（`≤8.0%`），2P `rule 37.75% / legacy 25.75%`。
- **代表对照点入图与工具修复**：
  - 将 `TF-RDMX`（二跳 `ROD-DR + MX`：`transfer 21/120`、`arR=+0.2733`）、`TF2-RDC`（轻步坍缩对照：`selftest3` 全绿与 `transfer 25/120` 但 `arR=-0.4463`）、`PUR-2P`（`2:standard@10` 降稀释：`arR=+0.5229`）测绘入图（共计 `1040` 行）；
  - 修复 [`training/proto2/skill-mastery.mjs`](training/proto2/skill-mastery.mjs#L153) `rows.push` 漏传 `transfered` 导致真受创转移恒为 `0` 的缺陷（`--selftest` 五腿全过）；证据与 31 池阶梯见 [`RESULTS-2026-11-25-transfer-admission.md`](docs/research/RESULTS-2026-11-25-transfer-admission.md)。

## v2.1.29 — 11-25（2P 池级换带：`purify` 入 `hard` / `armor` 入 `soft`，修复三档次序）

**这一版是什么**：按 28 包 2P 普查与 8 seed 临时带位实跑，将 [`docs/artifacts/nov21-purify-dsp0.bak`](docs/artifacts/nov21-purify-dsp0.bak) 从 `soft` 提到 `hard`，同时将 [`docs/artifacts/nov21-armor-tzt2d.bak`](docs/artifacts/nov21-armor-tzt2d.bak) 降到 `soft`；池仍为 **28 枚（hard 15 / soft 13）**。

- **2P 三档实测（换带后同口径）**：rule `hard 49.16% / regular 52.10% / simple 56.08%`，legacy `23.50% / 27.43% / 30.76%`；两把尺均恢复 `hard < regular < simple`，普通档与换带前基本一致。5P multi `4.0/16.8/19.5%`、long `7.8/19.3/32.8%`，hard 与普通档均较换带前更强。
- **准入与 5P 代价**：purify `promote --dry --support=2` 通过，hard 带 projected `seatKill=0`；成员 ArenaB 由 armor `−12.20pt` 换为 purify `+14.04pt`。
- **覆盖代价**：hard 有效并集 `26→25`，`transfer` 从 7 格 / 76 手降为 0；soft 接回 armor，全池仍 `28/30`。转移伤害已登记为后续训练研究项，先量状态可达性与部署窗口，不直接加单步奖励。
- 证据：[`RESULTS-2026-11-25-2p-census.md`](docs/research/RESULTS-2026-11-25-2p-census.md) 与 [`evidence-2026-11-25-2p-census/`](docs/research/evidence-2026-11-25-2p-census/)。

## v2.1.28 — 11-25（`ROD-DR` 入 `hard` / `PUR-DR` 入 `soft` ‖ 退役 `nov21-rod-tzt2d-r10` ‖ 全池 `28` 枚并集 `28/30`）

**这一版是什么**：继续沿 `DR-R3E` 洁净底座攻克全池技能缺口与带伤替换，训出并入池 **`ROD-DR`**（[`docs/artifacts/ROD-DR.bak`](docs/artifacts/ROD-DR.bak)，`wid=c5f68b29031ab56c`）进 **`hard`** 并退役带 `seatKill=2` 的老避雷针包 `nov21-rod-tzt2d-r10`，再将首次打通全池净化 `≥3` 格覆盖、人席零漏格而 `2P` 偏弱的 **`PUR-DR`**（[`docs/artifacts/PUR-DR.bak`](docs/artifacts/PUR-DR.bak)，`wid=7fd8b3c1d487dcdd`）合入 **`soft`**；全池调至 **`28` 枚（`hard 15 / soft 13`）**，全池 Stage 1 有效并集由 `27/30` 升至 **`28/30`**（`hard 26/30`、`soft 25/30`，全池仅余 `dualGun, mirror` 未跨 `≥3` 格线）。

- **`ROD-DR`（`hard` · 两粒种子复现后择强入池，`hard` 首获洁净避雷针覆盖）**：
  - 配方：`up/teacher=pack:DR-R3E.bak`、`--teacher2=rod@0.35 (3/5/8P)`、`--teacher3=pack:T65-RINGBEAD.bak@0.25 (2:standard)`、`--rareOnly=rod,drain,ring@0.35`（`2000 组/240 步/lr=4e-4`），种子 1（`nov25-rod-dr-s25`）与种子 2（`nov25-rod-dr-s26` → `ROD-DR`）双双过 `selftest3 6/6 全绿`、`promote exit=0`、`Arena B +23.31/+23.35pt` 与 `seatKill=0`；
  - `ROD-DR` 实测（[`docs/artifacts/promote-ROD-DR.txt`](docs/artifacts/promote-ROD-DR.txt)）：**`selftest3` 6/6 全绿（`0.00e+0`）**、`promote 0` 阻断（`G(multi)=4.12 / G(long)=5.97`、`S=1.814`、G4 `multi 0% / long 1%`、G5 `0%`、`环@安全 61.5%`）、`Arena B +23.3499pt`（6/6 正、极差 `34.10pt`、`H=60.0, S=1.48`、`a-long h2=89.50%`）、`90210/90211` **`seatKill=0`（全 28 格 `≤3.0%`）**、2P `rule 20.8% / legacy 19.8%`、`Stage 1` 并集 **`17/30`（`rod 14/120`, `drain 10/120`, `ring 31/120`, `bigT 8/120`）**、Stage 2 `24` 技。
- **`PUR-DR`（`soft` · 补齐全池首个 `purify ≥3` 格载体）与退役 `nov21-rod-tzt2d-r10`**：
  - [`docs/artifacts/PUR-DR.bak`](docs/artifacts/PUR-DR.bak)（[`docs/artifacts/promote-PUR-DR.txt`](docs/artifacts/promote-PUR-DR.txt)）：**`selftest3` 6/6 全绿（`0.00e+0`）**、`promote 0` 阻断（`G(multi)=4.25 / G(long)=4.64`、G4 `2.7%/0%`、G5 `0%`）、`Arena B +26.6586pt`（6/6 正、`H=59.3, S=1.45`）、`Stage 1` **`purify = 6/120`（`41` 次出手、`8` 非零格）/`drain 19/120`/`ring 44/120`**、`90210/90211` **`seatKill=0`**（`≤13.5%`）；因 `2P rule = 88.3%` 入 **`soft`** 补盲；
  - 同期从 `soft` 退役 `nov21-rod-tzt2d-r10`（`seatKill=2`，移除其 Stage 1 raw）；使全池 `seatKill>0` 成员减为 2 枚（`hard` 持续保持 0 漏格）。
- **2P 回合占比定位、消融发现与 28 池验证（见 [`docs/research/RESULTS-2026-11-25-pool-gap-and-2p.md`](docs/research/RESULTS-2026-11-25-pool-gap-and-2p.md)）**：
  - 查明 `2:standard` 短局因回合数仅为 `long` 的约 1/5 在混合采样中被稀释；将抽样比重与教师配额提高至 `2:standard@10 + 0.90` 后，`nov25-purify-2p-s28` 把 2P 压至 `20.0%/12.5%` 并获 `Arena B +34.69pt`、`seatKill=0`（`≤4.0%`）；`nov25-fsg2-2p-s25` 虽将 `FS-G2` 2P 由 `59.3%` 降至 `16.5%` 且保住双闭环，但人席 `只枪压制` 达 `26%–44.5%` 拒入池；`nov25-taunt-2p-s25` 继承 `G5[long]=27%` 阻断；
  - 28 池阶梯（`probe-diff-ladder --pool=1 --surrogate=rule`, 400 局/档）：`5P long` 困难 **`9.5%`** → 普通 **`22.8%`**（`5.1σ`）→ 简单 **`31.8%`**（`2.9σ`）；`5P multi` 困难 **`5.5%`** → 普通 **`17.8%`**（`5.4σ`）→ 简单 **`22.0%`**；`2P standard` 普通 `50.8%` / 简单 `51.8%` / 困难 `55.3%`。

## v2.1.27 — 11-25（路线 A 多师隔离补摄魂：`DR-R3E` 入 `hard`，填补 `hard` 带有效摄魂覆盖，全池 `27` 枚 `14/13`）

**这一版是什么**：定位昨夜–午间摄魂（`drain`）训练失利的根因（`FS2-LE26` 在 `long` 40 局镜仅 `0.3%` 决策点达 `EP≥3`、`drainLegal=2`，属于状态不可达与 `--rareOnly` 饿死既有技能），改由 `selftest3` 全绿且原生具 `ring` / 高强度底盘的 [`docs/artifacts/nov22-ring3-gd6a18.bak`](docs/artifacts/nov22-ring3-gd6a18.bak) 起跑，在多师不冲突键道/桌形隔离下训出并优选种子 1 **`DR-R3E`**（[`docs/artifacts/DR-R3E.bak`](docs/artifacts/DR-R3E.bak)，`wid=eae4b0ad4013c202`）正式入 **`hard`**，使 `hard` 带重获 `drain ≥3 格` 有效覆盖，全池扩至 **`27` 枚（`hard 14 / soft 13`）**。

- **路线 A 受控两臂与跨种子复现**（详情见 [`docs/research/RESULTS-2026-11-25-drain-training.md`](docs/research/RESULTS-2026-11-25-drain-training.md)）：
  - **底座与配方**：`up/teacher=pack:nov22-ring3-gd6a18.bak`，`2:standard` 配 `--teacher4=pack:T65-RINGBEAD.bak@0.25`，多人长程由 `--teacher2=drain@0.35 --teacher2keys=drain --teacher2Shapes=3:multi,3:long,5:long,8:long` 开摄魂窗，配 `--rareOnly=drain,ring --rareFrac=0.35`（`groups=2000, steps=240, lr=0.0004, dagger=1`）；其中 **A2 臂** 叠加 `--teacher3=ringEcon@0.17 --teacher3keys=ring --teacher3Shapes=3:long,5:long,8:long`，**A1 臂**（`nov25-r3-ringdrain-s25`）`T2=TZ2C@0.35(ring,drain)` 作为对照。
  - **两粒种子实测**：A2 种子 1（`20261125` → **`DR-R3E`**）与种子 2（`20261126`）均在 `long` 代理局同步通过聚能环（`23`/`13` 段三连）、大雷（`25.0%`/`20.0%`）与摄魂（`17.5%`/`20.0%`），2P `standard vs rule` 均由亲代 `39.5%` 降至 `22.3%`/`22.5%`，且 `promote --dry --support=2` 均 `0` 阻断；择强选定种子 1（`selftest3` **6/6 全绿 `0.00e+0`**、`Arena B +27.50pt`、珠经济闭环）正式入 `hard`。历史摘要的 `hostile` 双过缺少原始回执，当前池复跑未复现（种子 1 `n3 7.5% < 10%`），已降级为待复核。
- **`DR-R3E` 全维度验收入池（`hard 14 / soft 13`）**：
  - `promote --dry --support=2`（[`docs/artifacts/promote-DR-R3E.txt`](docs/artifacts/promote-DR-R3E.txt)）：**`0` 阻断**（`✅ 五道全过`：`G(multi)=4.97 / G(long)=5.23`、`S=1.700`、墙 `17.10/局`、场A `30.2%`、反退化 `ok` `41.4%`、**珠闭环 ✓ `33.3%`（过期 `0.1/局`）**、G4 `multi 0% / long 12.3%`、G5 `0%`）；**场B `1.16/局` 是 `multi` 口径**，地图 `allLong` 另登记 `场B 清场 0.03/局 < 0.3`（`okLong=0`），long 无压清场未过；
  - 演化图谱（`100 PASS / 0 FAIL`）：`arenaB` `arS=+0.1789 / arL=+0.1616 / arR=+0.5229`（6 粒中位 **`+27.5039pt`**），`mixedfix MxC=+0.2593 / MxCL=+0.2346`、`a-long h2=88.04% / h5=41.49% / h8=33.18%`、`H=56.8, S=1.59`；
  - 人席与 Stage 1/2：`90210/90211` **`seatKill=0`**（`90210` `multi ≤3.5% / long ≤1.5%`，`90211` `multi ≤0.5% / long ≤6.0%`，`规则理解·自适应` 全 `0.0%`）；2P `standard` `rule 22.3% / legacy 20.5%`；Stage 1 并集 **`17/30`**（实池 `36.3%`、`drain` `7/120` 有效格 / `29/120` 非零 / `73` 次出手），Stage 2 `24` 技（消融 `10`、`drain rich Δ=+10.42% ±4.46%`）；
  - 27 池阶梯（`probe-diff-ladder --pool=1 --surrogate=rule`, 400 局/档）：`5P long` 困难 **`5.8%`** → 普通 **`23.8%`**（`7.4σ`）→ 简单 **`33.8%`**（`3.2σ`）；`5P multi` 困难 **`4.8%`** → 普通 **`18.0%`**（`6.1σ`）→ 简单 **`20.0%`**；`2P standard` 困难 **`53.8%`** / 普通 **`54.3%`** / 简单 **`52.5%`**。
- **工具修复**：补齐 [`champion-map/data/page/promote.tsv`](champion-map/data/page/promote.tsv) 末尾 6 行缺失尾列的格式使其与 6 列表头对齐。

## v2.1.26 — 11-25（天火闭环对称接入第 7 道与 L3 ‖ `FS2-LE26` 入 `hard` / `SOFT-RING-C3G25` 入 `soft` ‖ `RING-MINIT-CONT` 下放平衡池 `13/13`）

**这一版是什么**：按与「珠经济闭环（第 6 道 / `D78`）」相同的方式把「天火贴/爆闭环」接入全仓测评、体检与登记口径，并以洁净底座 `FS-G2` 配合桌形与行为隔离方案训出 **`FS2-LE26`**（[`docs/artifacts/FS2-LE26.bak`](docs/artifacts/FS2-LE26.bak)）入 `hard`、从昨夜副产物优选 **`SOFT-RING-C3G25`**（[`docs/artifacts/SOFT-RING-C3G25.bak`](docs/artifacts/SOFT-RING-C3G25.bak)）入 `soft`，并将人席 `seatKill=2` 且已被 `FS2-LE26`/`T65-RINGBEAD` 接班的 **`RING-MINIT-CONT`** 下放至 `soft`，全池由 `24` 枚（含此前合入的 [`docs/artifacts/T65-RINGBEAD.bak`](docs/artifacts/T65-RINGBEAD.bak)）整理为 **`26` 枚均衡双带（`hard 13 / soft 13`）**；同步补齐 [`tools/pool-add.mjs`](tools/pool-add.mjs) 入池/退役/刷新自动重烘 [`champion-map/skill-report.html`](champion-map/skill-report.html)。

- **天火闭环接入（对齐珠闭环架构，默认只记录不阻断）**：
  - [`tools/audit-lib.mjs`](tools/audit-lib.mjs)：新增 `FIRESTORM_BLOCK = false` 与单一真源探针 `firestormProfile(W, params, mode, GAMES)`（同 `chargeProfile` `long` 40 局 × 5 席），统计 `curseOk` / `curseLanded` / `firestormOk` / `firestormHits` / `emptyBoom` / 席局闭环率 `loopRate`（分母 `loopGames/stickGames`）/ 合法机会抓手率 `takeRate`，并在 `feasibilityOf` 接入第 7 道（`curseOk === 0` 记 `NA` 免罚，`curseOk > 0` 按 `firestormHits > 0 && stickGames > 0 && loopRate ≥ 0.30 && emptyBoomPerGame ≤ 1` 判定，`o.firestorm` 缺失按 `null` 报「探针缺失」）；
  - [`tools/promote-champion.mjs`](tools/promote-champion.mjs) 调用 `firestormProfile` 写入 `feas.firestorm` 并打印「天火经济」栏；
  - [`tools/champion-gate.mjs`](tools/champion-gate.mjs) 在 L3 只记录层登记 `firestorm`（旧机器名 `火`），[`tools/score13.mjs`](tools/score13.mjs) 解析该行并新增 4 条自测（`27/27 PASS`，L0+L1 维持 `12` 项）。
- **洁净基座激光眼与桌形隔离入 `hard`：`FS2-LE26`（[`docs/artifacts/FS2-LE26.bak`](docs/artifacts/FS2-LE26.bak)，`wid=56806d43e003f89b`）**：
  - 由 `selftest3` 全绿（`6/6, 0.00e+0`）的 `FS-G2.bak` 起跑，将 `lasereye` 限定在 `--teacher2Shapes=3:multi,5:long`（`--teacher2keys=laserEye,charge`、`--rareOnly=laserEye` 排除 `charge`），并在 `2:standard` 配 `--teacher3=pack:T65-RINGBEAD.bak`（不使用 `bundled-champion-2p.js`）取轮 0 快照 `.snap0`：
  - `promote --dry --support=2` **全过**：`✅ 五道全过`（`座位 14.1pt · G(multi)=7.08 · G(long)=7.29 · 墙=13.55/局 · 场A=28.2% · 场B=1.79/局`）、**珠闭环 ✓（花珠 90.7% / 过期 0.8/局）**、**天火闭环 ✓（席局闭环 68% / 0 空爆）**、G4 最坏 `12%` / `1.3%`（≤60%）、G5 `11%` / `1%`（≤25%）；
  - `measure-point --bake`（`100 PASS / 0 FAIL`）：`arenaB` `arS=+0.0831` / `arL=+0.0733` / `arR=+0.3019`，`mixedfix` `MxC=+0.0972` / `MxCL=+0.1298`，`a-long h2=74.88%`，Stage1 贴 1109 / 爆 389（`loopRate=91%, takeRate=48%`）、`laserEye` 在 `selfPlay long 40` 打出 `290` 次且覆盖 `ε=0` 与产品档双过，`seatKill=0`（90210/90211 `multi ≤19%`、`long ≤8.5%`），2P `standard` 替身复跑两 seed：rule 均值 `22.2%`、legacy 均值 `21.4%`（亲代 `FS-G2` 分别为 `61.0%` / `27.05%`）。
- **`soft` 副产物优选入池：`SOFT-RING-C3G25`（[`docs/artifacts/SOFT-RING-C3G25.bak`](docs/artifacts/SOFT-RING-C3G25.bak)，`wid=8c7030eb03258b17`）**：
  - `promote --dry --support=2` 全过（G4 `58.7%/60%`、`10.7%/60%`，G5 `0%/2%`），90210/90211 全 28 格 `≤10.0%`（`seatKill=0`，大幅收敛亲代 `nov22-c3g-s300k` 的 `57.5%/45.5%` 漏格），2P 替身 rule 均值 `14.35%`、legacy 均值 `36.0%`，Stage1 **天火引爆率 `97%`（906/933，抓手 `63%`，局闭环 `94%`）** 位居全 26 枚池成员首位。
- **26 枚全池复测（`hard 14 / soft 12`）与图谱记录**：
  - 同并录此前入 `hard` 的双亲融合包 [`docs/artifacts/T65-RINGBEAD.bak`](docs/artifacts/T65-RINGBEAD.bak)（`wid=00065fc589070d4e`，`4bcfdb17` 修复双亲谱系，`D82` 点名归档）；
  - `probe-diff-ladder`（1000 局/档 `vs rule`）：`5P multi` 困难 `5.3%` → 普通 `18.7%`（`9.2σ`）→ 简单 `24.2%`（`3.0σ`）；`5P long` 困难 `9.6%` → 普通 `21.7%`（`7.4σ`）→ 简单 `30.4%`（`4.5σ`）；`2P standard` 困难由 24 池的 `62.0%`（相对普通 `55.6%` 倒挂 `3.0σ`）收敛为 `56.1%`（相对普通 `54.4%` 差 `+1.70 ±4.27pt = 0.8σ`）。详情见 [`docs/research/STATUS-2026-11-25-firestorm-and-pool.md`](docs/research/STATUS-2026-11-25-firestorm-and-pool.md)。
- **权重考古补账**：恢复 `v7b-43.bak` / `v7b-44.bak` / `v7b-45.bak` / `v7b-46.bak` 四枚历史权重，wid 全部命中；文件 SHA 与历史 registry 不同，按 `sha-diff-wid-same` 登记，未改写历史 SHA。
- **摄魂训练研究**：`DRAIN-SOFT-SELF.bak` 双场 mastery 过线、2P 改善，但 ArenaB 仅 +2.23pt 且 G4/G5 未过，保留为 soft 研究候选、不入池；`supfit-gd` 新增教师零配额 fail-fast（exit 15），避免无声空转。

## v2.1.25 — 11-24（原位摘要日志与事件自动换行 ‖ 冠军加载/UI 防卡死 ‖ 图谱三父谱系与退图修复）

**这一版是什么**：把对战页战斗日志改造成“原位摘要 + 自动换行事件 + 一键展开完整日志”，同时补齐冠军池懒加载 `wid`/超时防御、包维度与权重校验以及演化图三父融合与异常底点清理。

- **对战页原位摘要日志**（[`index.html`](index.html)、[`css/style.css`](css/style.css)、[`js/ui/ui.js`](js/ui/ui.js)、[`tools/ui-probe.mjs`](tools/ui-probe.mjs)）：
  - 日志栏放回对局区 `#page-battle` 原全宽 `grid` 行（取消底部 `fixed` 悬浮），收起与展开都不再悬在视口最底端或遮挡技能栏与对手面板；
  - 收起态显示 `R<n>` + 全席动作芯片与过滤后的特殊事件摘要（`LOG_SUMMARY_SKIP` 跳过面板已展示的 EP/伤害/死亡/普通架势等高频条目），两行均采用 `flex-wrap: wrap` 自动换行、无横向滚动条；`logClear` 与悔一步 `undo` 同步刷新摘要，新增 `cannonCountered` 事件文案；
  - 点击「展开」在原位切换为 `min(42vh, 320px)` 完整事件日志面板，UI 探针第 `⑥` 组扩容校验至 **`19/19`** 全过。
- **冠军池懒加载校验、包结构防御与 UI 防卡死**（`2675f6ef`、`a3239351`）：
  - [`js/pool-loader.js`](js/pool-loader.js) 新增 15 秒加载超时、`widOf`（SHA-1）身份校验与回退后 `epoch` / `monoPacks` 作废晚到分片，新增 [`tools/probe-pool-loader.mjs`](tools/probe-pool-loader.mjs) 并接入 `D234`；
  - [`js/train/policy.js`](js/train/policy.js) 拒绝未知 `v` 与非有限权重借旧形状升级；[`js/train/policy2.js`](js/train/policy2.js) 与 [`training/proto2/arch2.mjs`](training/proto2/arch2.mjs) 同步校验 `dims.norm` 维度/有限性/正标准差并对齐缺省 `keySplit=1`，[`js/bundled-champion.js`](js/bundled-champion.js) / [`js/bundled-champion-3p.js`](js/bundled-champion-3p.js) 刷新规则指纹至 `bfd49045`；
  - [`js/ui/ui.js`](js/ui/ui.js) 分离终局收缩起扣回合清空与独立伤害配置，切脚本档立即作废挂起加载、`newGame`/`closeModal` 清空弹窗按钮与焦点防跨局误触、局中导入冠军包补写换包留痕。
- **演化图三父融合导出、谱系真相修正与极值退图**（`e6b52a2f`，含 `8bbd671a` / `c93d6c81`）：
  - [`champion-map/lineage.mjs`](champion-map/lineage.mjs) 与 [`champion-map/viewer.mjs`](champion-map/viewer.mjs) 补齐 `parentOf3` / `parentName3` / `parentSrc3` 导出与追溯链/明细渲染，使真三路融合包 `OBS6-SHAPEDIST-V3S2` 完整保留三父边；
  - 清除 `MSB15-SOUPB` 残留的半截融合父边，标实未落档 R1 热启动与 `soup-15b` 来源说明；退图无强度训练且将全图线性高度轴压扁 20% 以上的蒸馏中间态 `GD4-RATION`（保留磁盘原件 `scratch/arms/GD4-RATION.bak`，同步更新 `MSB15R-GD4RAT` 说明与 `11-18` 对照快照），重烘后页内自检 **`100 PASS / 0 FAIL`**。

## v2.1.24 — 11-24（**`TK-FS4`** 入 `hard`：藤甲坦克 × 天火闭环 × 珠闭环双闭环火弱协同 ‖ 珠经济塌缩定位与覆盖口径纠偏）

**这一版是什么**：回应用户对 `FC-G1 / FC-S1 / AR-TK2` 珠经济崩溃的定位要求，查明「退化底座（`RG-CN 4.1%` / `MX8-CN-M 1.3%` / `TZT2D+armor 2.1%`）+ `ship-promote.mjs DENSITY_BLOCK = false` 不阻断」的成因，并以 `FS-G2` 双闭环底座叠加 `AR-TK2`（`armor,tank@0.20`）兼在 `--rareOnly` 中明确护住 `railgun` 训出 **`TK-FS4`**（[`docs/artifacts/TK-FS4.bak`](docs/artifacts/TK-FS4.bak)，`wid=ac126b3320bd4ed5`）正式合入 **`hard`**（池 `22 → 23`：`hard 12 / soft 11`，缓存戳 `p1124a → p1124b`）。

- **藤甲坦克 × 天火闭环双协同载体 `TK-FS4`（`hard`）**：
  - Stage1（120 格）：**珠闭环 `82.7%`**（`220/266`，每局过期仅 `0.04` 颗）、**天火闭环 `79.8%`**（`186/233`，抓手 `48.1%`，空爆 `0`）、`armor=1,545(99/120)`、`tank=156(19/120)`、`railgun=220(12/120)`，`gunspam@2m/@2l` 全胜 `10/10`。
  - 300 局 `5P` `eps=0` 自对局：珠闭环 **`70.8%`（`multi`）/ `54.3%`（`long`）**，首次打出同局内藤甲火弱 `+1` 同步触发 **`tank +1`（`18/29`）与 `firestorm +1`（`3/12`）** 的双火焰伤害协同。
  - `3000` 局 `5P` 全池均胜 **`22.6%`**（`#11/23`，超越 `AR-TK2` `22.2%` 与 `OBS6E9` `17.8%`；`long` `27.1%` 全场 #3）；`arenaB=-3.40pt`、`promote` **0 阻断**（`G4[long] 2%/60%`、`G5 0%/1%`）、Stage2 `强度 20 技（消融 9）`、`seatKill=0`（90210/90211 全 28 格 `≤ 12.5%`）。
- **定位记录、家族修正与典型失败对照进图**：
  - 记录 [`supfit-gd.mjs`](training/proto2/supfit-gd.mjs#L1170-L1180) `pickBresenham` 在 `--teacher2frac == --teacher3frac` 时发生游标撞车抢占（错开 `0.23/0.19` 可恢复 `teacher2` 采样）；
  - 修复并精简 [`add-point.mjs`](champion-map/pipeline/add-point.mjs#L119-L138) 的 `obs6.5` 家族归类：将原零碎 6 族（`fam=23..28`，其中 `24/26/27` 各仅 3–7 枚）依演化主脉合并为 `fam=23..25`（总计 `0..25` 共 `26` 族）：① `fam=23`「V3 路由与统一单包（11-16）」（`22` 枚 = 原 `23+24`）；② `fam=24`「键道/覆盖补盲与协同蒸馏」（`39` 枚 = 原 `25` + `night2-X2b-fuse / purify / taunt / cannon-pg` + `nov24-bandsym-jin`）；③ `fam=25`「天火闭环与双协同演进」（`11` 枚 = `night2-E1-det-strong → c3g/c3b → FS-G2 / FC-G1 / FC-S1 / TK-FS4` 及 4 枚对照）；
  - 测点纳入 5 枚有代表性的非崩盘失败/取舍对照包（图谱 `1,024 → 1,029` 行，`100 PASS / 0 FAIL`）：`nov24-fsclose-f35`（`G5[long]=49%`）、`nov24-pierce3-20261101`（闭环被挤至 `28.1%` 边缘）、`TK-FS1`（未护 `railgun` 致珠 `10.0%`+偏座 `23pt`）、`TK-FS3`（`S=1.991` 但 `arenaB=-22.13pt` 且 `long` 反弹人席 `38%/35.5%`）、`nov24-bandsym-jin`（吞掉基座独守 `miniT` 归零）；
  - 更正并统一池覆盖表述：`skill-report` 总出手（`totalUses > 0`）口径下为 **`hard 27/30 / soft 29/30 / 全池 29/30`**（全池仅 `mirror` 0 出手）；`pool-xray` `cov ≥ 1` 格口径为 `hard 25 / soft 24 / 并集 27`。

## v2.1.23 — 11-24（天火闭环双将 **`FC-G1 / FC-S1`** 入池 + 退 `5` 枚冗余未闭环包 `25 → 22` + `arena-eval` JSON 回归修复 + T3 考古 10 枚收口）

**这一版是什么**：落实用户 `08:00` 裁定——不立天火闭环硬准入门、`curseOk=0` 免管；将天火闭环双将 **`FC-G1`**（`--invite` 入 `hard`，仅 `G5[long]=31%`、无其它缺陷）与 **`FC-S1`**（`0` 阻断入 `soft`）合入产品池，同时退役 `5` 枚冗余未闭环成员使全池精简为 **`22` 枚（`hard 11 / soft 11`）** 兼闭环主力翻倍（`2 → 4`）；顺手修复 `tools/arena-eval.mjs` stdout 混入日志文本破坏 `measure-point` 的回归，并完成最后 `8` 条 T3 线索考古扫尾（找回 `10` 枚，正式收口）。

- **新入池天火闭环双将**：
  - **`FC-G1`（`hard`，`--invite`，[`docs/artifacts/FC-G1.bak`](docs/artifacts/FC-G1.bak)，`wid=cd0d19ba78e411cf`）**：`RG-CN` 底座 + 双路穿防 `@0.20` + `curse,firestorm@0.30`；`selftest3` **6/6**（`0.00e+0, π=0.943`），`5P` 3000g 循环赛 **`28.4%`**（`#3/29`），`Arena B` 6-seed 配对胜现役 `RG-CN +1.02pt`（`arenaB=-16.64pt`），`seatKill=0`（`90210/90211` `multi` 全 `0.0%`、`long ≤ 8.5%`），Stage1 `union=16/30`、`loopRate=91.71% (343/374)`、`takeRate=46.22%`、`emptyBoom=0`。
  - **`FC-S1`（`soft`，[`docs/artifacts/FC-S1.bak`](docs/artifacts/FC-S1.bak)，`wid=9390478ce2e1ba00`）**：`MX8-CN-M` 底座 + 同 v5 配方直接接替 `MX8-CN-M`；`selftest3` **6/6**，`promote --dry --support=2` **0 阻断**（`G5[long]=20% ≤ 25%`），`5P` `17.8%`，`arenaB=-25.67pt`，`seatKill=0`，Stage1 `union=15/30`（`cannon:9`）、`loopRate=92.76% (333/359)`、`takeRate=53.82%`、`emptyBoom=0`。
- **池精简（`25 → 22`：`hard 11 / soft 11`）与天火普查**：
  - 退役 5 枚冗余 `onlyStick`（`noGrab=1`）成员：`MX8-TN25-KL`、`MX1-GD-EQ`、`CN-G1`、`MX8-CN-M`、`MX7-T2-R`；按 `skill-report` `totalUses > 0` 口径 `hard 27/30` / `soft 29/30` / 全池 `29/30`（仅 `mirror` 未覆；`cov ≥ 1` 格为 `hard 25 / soft 24 / 并集 27`），`probe-pool --tier=hard --games=60` `multi=1.55% / long=2.50%`（零 `3σ` 漏格）。
  - `firestorm-closure.mjs` 复测：闭环主力扩至 `4` 枚（`FC-G1 92%`、`FC-S1 94%`、`FS-G2 88%`、`nov22-c3g-s300k 88%`），抓手率均 `47–55%`；`OBS6E9 / RG-MN / MSB11-R1S130778313 / nov21-purify-dsp0 / RINGB11` 共 `5` 枚 `curseOk=0` 免管。
- **难度阶梯 `1500g` 复测（[diff-ladder-claims.mjs](tools/diff-ladder-claims.mjs)）**：
  - `pool:multi`：困难 `5.3%` → 普通 `18.4%`（`+13.13 ±1.16pt = 11.3σ`）→ 简单 `22.3%`（`+3.93 ±1.50pt = 2.6σ`）；
  - `pool:long`：困难 `11.5%` → 普通 `23.5%`（`+12.00 ±1.41pt = 8.5σ`）→ 简单 `31.1%`（`+7.60 ±1.62pt = 4.7σ`）。
- **工具链修复与 T3 考古收口**：
  - 修复 `arena-eval.mjs` 将 `✅ 条件留痕` 输出到 `stdout` 导致 `measure-point.mjs --pack` JSON 解析失败的回归（改为 `console.error`，并在 `measure-point.mjs` 取末尾 `{` 行容错）；
  - 对剩余 8 线索（7 批）执行 `sweep-server-batches.mjs`，校准命中并找回 **`10`** 枚缺失权重（`v7new5_005-82/91/92/93`、`v7bead3-31/93`、`v7beadseed-31/93`、`v7cmin4-93`、`v7t2-82`），台账 `missing` 从 `147 → 137`（`ok 708 / sha-diff-wid-same 138`，`land-recovered --check` 零违例），其余无线索项正式收口；重烘清单与分片戳 `p1123f → p1124a`、演化图 100 PASS / 0 FAIL。

## v2.1.22 — 11-23（**`RG-CN`** 入 `hard` + 全场强弱重分层与精简 `38 → 25` + `lv:sparring` `scriptMix` 调降为 `p=0.35/s1`）

**这一版是什么**：新增过载炮 × 长程聚能环强包 **`RG-CN`**（5P 全池均胜 **31.5%**、对规则人类 `0.0%/0.0%`、`G4` 全原型 `0%`）；随后按 **4000 局全场 5P 循环赛 + 逐枚人席强度 + 技能覆盖并集** 将冠军池从臃肿的 `38` 枚精简并重分层为 **`25` 枚（`hard 13 / soft 12`）**，并把简单档脚本席概率由 `p=0.7/s2` 下调至 `p=0.35/s1`（保留 `st:mix` + `st:toolkit`），使 `multi` 与 `long` 四相邻难度台阶全部站上 **`≥ 2.1σ`**。

- **新入池 `hard` 成员 `RG-CN`**（[`docs/artifacts/RG-CN.bak`](docs/artifacts/RG-CN.bak)，`wid=6f926e8b926fa719`，`v:92 / S1o / 16,561`）：
  - 用 fresh `EQ-S4-GD6ATEACH` 单轮防抖 + `CN-G1` 主教师 + `ringEcon@0.22(5:long,8:long)`（`--rareOnly=ring --rareFrac=0.35 --steps=250 --lr=0.0004`）训出；**`selftest3` 6/6 全绿（`0.00e+0`、`π=0.886`、腿 F `12/12`）**；100g `long` `5P ring=20(3连×4)/cannon=5`，`8P ring=35(3连×8, 4连×1)/cannon=4/bigT=6`。
  - `promote --dry --support=2` **0 阻断**：`G(long)=5.93 / S=1.818 / G_eff=6.16`、`环@有ep·安全=80%`、`G4[multi/long]` 全原型 **`0%/60%`**、`G5=0%/0%`、场A `37.9%`、墙 `17.15/局`、`arenaB=-1.9914pt`、`MxC=0.1596 / MxCL=0.2403`（`MxSkU=15 / MxSkE=14`）、`seatKill=0`（`multi` 7 格全 `0.0%`、`long ≤ 6.0%`）；Stage1 `ring 27/120 (412)、bigT 11/120 (160)、charge 30/120 (1602)、railgun 7/120 (67)、cannon 4/120 (30)`。
- **全池重平衡（`38 → 25`：`hard 13 / soft 12`）**：
  - **跨带重划**：`nov21-armor-tzt2d`（全场均胜 `27.2%`）`soft → hard`；`AR-TK2 / nov21-purify-dsp0 / MX6-GD-TF20`（对规则人类分别给到 `34–41% / 24–28% / 15.5–17.5%` 或全池偏弱）`hard → soft`。
  - **退役 13 枚冗余 / 劣质克隆**：`EQ-S4-E9`、`EQ-S4-GD6ATEACH`、`MN-G1`、`MX3-GDEQ-GD`、`MX5-GD-T2STR`、`MX6-GD-TF15`、`OBS6P9-S4000`、`DEF-s16`、`MX5-GD-LE40`、`night2-E1-det-strong`、`nov22-c4c-t20`、`RINGB9`（`soft` 中潜伏的 `0%/0%` 强包，已由 `RING-MINIT-CONT` 接续）、`TZT2D`。保留 `MX8-TN35-KL3` 与 `nov21-rod-tzt2d-r10` 分别守 `soft` 带 `dualGun` / `rod` 覆盖，**全池 `28` 技能并集零缺失**（`hard` 中位 `+11.4pt / 25 技`，`soft` 中位 `-16.7pt / 24 技`）。
  - `probe-pool --tier=hard --games=60`：`multi` 6 格均值 **`0.84%`**、`long` **`4.40%`**（零 `3σ` 漏格）。
- **难度阶梯与脚本混合重校（[bots.js](js/train/bots.js)）**：
  - 全池精简后 `lv:sparring` 原 `p=0.7/s2` 下 `long` 已不再倒挂，但与 `lv:regular` 仅差 `+0.80pt (0.4σ)`；将 `lv:sparring.scriptMix` 调为 `{ p: 0.35, seats: 1, min: 1, ids: ['st:mix', 'st:toolkit'] }` 后，`probe-diff-ladder --pool=1 --surrogate=rule --pairs=1 --games=1000` 实测：**`multi`** 困难 `6.2%` → 普通 `20.2%`（`+14.00 ±1.51pt = 9.3σ`）→ 简单 `24.0%`（`+3.80 ±1.82pt = 2.1σ`）；**`long`** 困难 `8.1%` → 普通 `25.6%`（`+17.50 ±1.65pt = 10.6σ`）→ 简单 `31.7%`（`+6.10 ±2.09pt = 2.9σ`）。
- **池与产物**：重烘 `25` 个分片 / 清单（缓存戳 `p1123e → p1123f`）、演化图（1021 行，100 PASS / 0 FAIL）与 `skill-report`（25 枚，missing=0）；并收口 v7 考古回收对账脚本与账本（`state=ok 708 / sha-diff-wid-same 121 / missing 154 / 0 违规`）。

## v2.1.21 — 11-23（**`HL-G1`** 入 `hard`：对局中全息套盾配合载体，`holo 35/120` 格、`40g other=56/self=0`、`arenaB=-1.83pt`、`MxC=.255`、`seatKill=0` ‖ 池 36 → 37）

**这一版是什么**：用 fresh `EQ-S4-GD6ATEACH` 底座 + `OBS6E9` `holo@0.15`（`--rareOnly=holo --rareFrac=0.25 --steps=250 --lr=0.0004`）训出对局配合强包 **`HL-G1`**；在 `hard` 带首次打出高覆盖全息均势/队友套盾（**Stage1 `holo 35/120` 格 / `322` 出手**，此前 `hard` 最高仅 `9/120`），同时保住 `railgun 33/120` 格、`bigT 8/120`、`S=1.822` 与 `seatKill=0`，池增至 **37 枚**（`hard 21 / soft 16`）。

- **新入池 `hard` 成员 `HL-G1`**（[`docs/artifacts/HL-G1.bak`](docs/artifacts/HL-G1.bak)，`wid=803f773db2e563f0`，`v:92 / S1o / 16,561`）：
  - `promote --dry --support=2` **0 阻断**：**`全息屏障（自对局）0.2/局（套给别人 0.2/局）`**（40 局自对局实测 `self=0 / other=56`），`G(long)=5.87 / S=1.822 / G_eff=6.18`（最大单卡压到 `30.6%`），场A `32.4%`，座位 `13pt`，`G4[long] 9.7% / G4[multi] 5.0%`，`G5=0%/0%`，珠闭环 `83.0%`。
  - `arenaB=-1.8279pt`（spread `35.54`，`arS=+0.0988 / arL=+0.0349 / arR=+0.2154`）；`MxC=0.2546 / MxCL=0.1694`（`MxSkU=13 / MxSkE=12`），`ax-multi h2=85.12 / h3=56.46`；`seatKill=0`（90210/90211 `multi ≤ 0.5% / long ≤ 10.0%`）；Stage 1 `union=13/30`（**`holo 35/120` 格/`322` 出手、`railgun 33/120` 格/`582` 出手、`bigT 8/120`、`shift 2/120`**）。
- **池与产物**：`champion-map/data/page/pool-members.tsv` 36 → **37**（`hard 21 / soft 16`）；重烘整表 / 清单 / 37 个分片、演化图（1020 行，100 PASS / 0 FAIL）与 `skill-report`（37 枚，missing=0）；池缓存戳 `p1123d → p1123e`。

## v2.1.20 — 11-23（**`RG-MN`** 入 `hard`：地雷 × 长程聚能环单轮防抖强将，`arenaB=+11.38pt`、`MxCL=0.257`、`ax-long h2=88.77`、`seatKill=0` ‖ 池 35 → 36）

**这一版是什么**：用 fresh `EQ-S4-GD6ATEACH` 单轮防抖、`MN-G1` 主教师（地雷风格）叠加 `ringEcon@0.22(5:long,8:long)`（`--rareOnly=ring --rareFrac=0.35 --steps=250 --lr=0.0004`）训出 **`RG-MN`**；首次让 `hard` 带拿到**「地雷 + 长程聚能环 + 落雷」三位一体**的新风格长程环包（非 `GD6ATEACH` 单一克隆），池增至 **36 枚**（`hard 20 / soft 16`）。

- **新入池 `hard` 成员 `RG-MN`**（[`docs/artifacts/RG-MN.bak`](docs/artifacts/RG-MN.bak)，`wid=7e4628cbec354183`，`v:92 / S1o / 16,561`）：
  - `promote --dry --support=2` **0 阻断**：`G(multi)=3.71 / G(long)=5.61`（`S=1.803 / G_eff=6.07`，最大单卡压到 `33.3%`），场A `36.4%`（含反弹 `47.6%`），反弹墙 `13.65/局`（0 零伤害局），座位 `8.5pt`，`G4[long] 4.3% / G4[multi] 15.7%`，`G5=0%/0%`，`环@有ep·安全=28.6%`。
  - **`arenaB=+11.3764pt`**（`arS=+0.1334 / arL=+0.1319 / arR=+0.4415`，4/6 粒正）；`MxCL=0.2568`（`MxSkU=14 / MxSkE=13`），`ax-long h2=88.77 / h3=62.50 / h5=41.89 / h8=31.82`；`seatKill=0`（90210/90211 `multi ≤ 1.0% / long ≤ 9.0%`）；Stage 1 `union=14/30`（**`mine 44/120` 格/`710` 出手、`ring 26/120` 格/`1,041` 出手、`bigT 10/120` 格/`125` 出手、`railgun 4/120`**）。
- **池与产物**：`champion-map/data/page/pool-members.tsv` 35 → **36**（`hard 20 / soft 16`）；重烘整表 / 清单 / 36 个分片、演化图（1019 行，100 PASS / 0 FAIL）与 `skill-report`（36 枚，missing=0）；池缓存戳 `p1123c → p1123d`。

## v2.1.19 — 11-23（**`MN-G1`** 入 `hard`：P1-2 `hard` 带 `mine` 补盲首破，`arenaB=+10.38pt`、`selftest3` 6/6、`seatKill=0` ‖ 池 34 → 35）

**这一版是什么**：沿用低剂量底座配方（`EQ-S4-GD6ATEACH` + `MSB11-R1S130778313` `mine@0.12`，`--rareOnly=mine --rareFrac=0.15 --steps=250 --lr=0.0004`）训出短名强包 **`MN-G1`**；`hard` 带首次拿到活跃 **`mine`（Stage1 `52/120` 格 / `797` 出手）** 兼 `arenaB=+10.38pt` 低抖动，池增至 **35 枚**（`hard 19 / soft 16`）。

- **新入池 `hard` 成员 `MN-G1`**（[`docs/artifacts/MN-G1.bak`](docs/artifacts/MN-G1.bak)，`wid=79e3b76bbf41c67a`，`v:92 / S1o / 16,561`）：
  - `selftest3` **6/6 全绿**（`0.00e+0`, `π=0.941`, 腿 F `57/57`）；`promote --dry --support=2` **0 阻断**（`G(multi)=3.98 / G(long)=4.68`、`S=1.543 / G_eff=4.68`，场A `31.3%`、反弹墙 `15.3/局`、座位 `13.3pt`，`G4[long] 10.3% / G4[multi] 16%`、`G5=0%/1%`、珠闭环 `81.8%`）。
  - **`arenaB=+10.3772pt`**（spread `21.39`，5/6 粒正）；`MxC=0.1929 / MxCL=0.1559`（`MxSkU=12 / MxSkE=11`）；`seatKill=0`（90210/90211 `multi ≤ 1.0% / long ≤ 5.5%`）；Stage 1 `union=12/30`（**`mine 52/120` 格 / `797` 出手**、`railgun 17/120`、`charge 26/120`）。
- **池与产物**：`champion-map/data/page/pool-members.tsv` 34 → **35**（`hard 19 / soft 16`）；重烘整表 / 清单 / 35 个分片、演化图（1018 行，100 PASS / 0 FAIL）与 `skill-report`（35 枚，missing=0）；池缓存戳 `p1123b → p1123c`。

## v2.1.18 — 11-23（**`CN-G1`** 入 `hard`：P1-2 `hard` 带 `cannon` 补盲首破，`arenaB=-2.46pt`、`G4 只枪 2.7%/60%`、珠闭环 `82.4%`、`seatKill=0` ‖ 池 33 → 34）

**这一版是什么**：沿用 `FS-G2` 低剂量底座配方（`EQ-S4-GD6ATEACH` + `MX8-CN-M` `cannon@0.12`，`--rareOnly=cannon --rareFrac=0.15 --steps=250 --lr=0.0004`）训出短名强包 **`CN-G1`**；`hard` 带首次拿到稳定 **`cannon` 覆盖（Stage1 `10/120` 格 / `88` 出手）** 且全考卷 `cannon` 活跃，池增至 **34 枚**（`hard 18 / soft 16`）。

- **新入池 `hard` 成员 `CN-G1`**（[`docs/artifacts/CN-G1.bak`](docs/artifacts/CN-G1.bak)，`wid=a3f63c60a01e4f35`，`v:92 / S1o / 16,561`）：
  - `promote --dry --support=2` **0 阻断**：`G(multi)=4.41 / G(long)=4.95`（`S=1.672, G_eff=5.32`，4/4 类、5/8 角色），场A `33.9%`（含反弹 `44.8%`），反弹墙 `17.10/局`（0 零伤害局），座位 `16.7pt`，`G4[long]` 最克「只枪」`2.7%/60%`（余 `57.3pt`）、`G4[multi]` `18.7%/60%`，`G5` 与带档均 `0%/0%`，珠闭环 `82.4%`（过期 `0.1/局`）。
  - `arenaB=-2.4571pt`（spread `49.77`，3/6 粒正：最高 `+29.01 / +27.33`）；`MxC=0.2181 / MxCL=0.2586`（`MxSkU=14 / MxSkE=12`）；`seatKill=0`（90210 `multi ≤ 0.5% / long ≤ 4.0%`，90211 `multi ≤ 2.5% / long ≤ 6.5%`）；Stage 1 `union=15/30`（`cannon 10/120` 格/`88` 出手、`railgun 25/120`、`bigT 6/120`、`curse 4/120`、`shift 1/120`）。
- **池与产物**：`champion-map/data/page/pool-members.tsv` 33 → **34**（`hard 18 / soft 16`）；重烘整表 / 清单 / 34 个分片、演化图（1017 行，100 PASS / 0 FAIL）与 `skill-report`（34 枚，missing=0）；池缓存戳 `p1123a → p1123b`。

## v2.1.17 — 11-23（**`FS-G2`** 入 `hard`：P1-1 反只枪压制 × `curse/firestorm` 低剂量首破，`arenaB=-3.48pt`、`G4 只枪 14.7%/11.0%`、珠闭环 `80%`、`seatKill=0` ‖ 池 32 → 33）

**这一版是什么**：修复 `supfit-gd` `--rareFrac <= 0.25` 切分边界并按单变量控制（`EQ-S4-GD6ATEACH` 底座 + `nov22-c3g-s300k` 的 `curse,firestorm@0.12`、`--rareOnly=firestorm,curse --rareFrac=0.15 --steps=250 --lr=0.0004`）训出短名强包 **`FS-G2`**；`hard` 带首次拿到活跃 **`firestorm`（38/120 格）+ `curse`（68/120 格）+ `railgun`（25/120 格）**，池增至 **33 枚**（`hard 17 / soft 16`）。

- **新入池 `hard` 成员 `FS-G2`**（[`docs/artifacts/FS-G2.bak`](docs/artifacts/FS-G2.bak)，`wid=892ba770d1dfca0b`，`v:92 / S1o / 16,561`）：
  - **门禁与血统**：`selftest3` **6/6 全绿**（`腿C 最坏相对误差 0.00e+0` · `π=0.777` · `腿F 57/57`）；`promote --dry --support=2` **0 阻断**（`考卷 56.8%` · `G(multi)=5.05 / G(long)=4.88` · `墙 18.8/局` · `场A 27.6%` · `场B 3.99/局` · `G4 只枪 14.7%/11.0%` · `G5=0%/0%` · 珠闭环 `80.0%`）；
  - **B/C 轴与人席**：`arenaB = -3.4817pt`（spread `48.9125` · 3/6 粒为正最高 `+21.54` · 较 `c3g-s300k` `+24.1pt`）；4N `multi x2..x8 = +.141/+.500/+.286/+.286`、`long = +.090/+.357/+.256/+.143`；**`seatKill = 0`**（`90210/90211` 只枪压制 `multi 20%/23%`、`long 13.5%/18%` 均优于基准，反弹 `≤5%`）；Stage1 120 格 `firestorm 38/120(524 手)` · `curse 68/120(853 手)` · `railgun 25/120(257 手)`。
- **管线与工具修复**：修复 `champion-map/pipeline/add-point.mjs` 在 `1061ac9e` 退役 `lineage-g3` 后新增 `2.0` 点未写入 `page/lineage.tsv` 导致掉入 `fam 0` 的问题；修复 `tools/` 7 台命令行工具 `rejectUnknownFlags` 缺口（`D218` 转绿）；修复 `scratch/sweep-server-batches.mjs` 漏解析 `hot` 列并新增追回 `v7protoE` 3/3、`v7role12` 3/3、`v7curri2` 6/6、`v7u1-31`、`v7t1` 2/2 等 `v7` 历史包。
- **池与产物**：`champion-map/data/page/pool-members.tsv` 32 → **33**（`hard 17 / soft 16`）；重烘整表 / 清单 / 33 个分片、演化图（1016 行，100 PASS / 0 FAIL）与 `skill-report`（33 枚，missing=0）；池缓存戳 `p1122e → p1123a`。

## v2.1.16 — 11-22（`nov22-ring3-gd6a18` 入 `hard`：5P long 三连 30.1% / 8P 27.2%，`arenaB=+20.40pt`，`seatKill=0` ‖ 池 31 → 32）

**这一版是什么**：把 `ringEcon` 的 long 剂量从 `0.12` 提到 `0.18`，在 fresh `EQ-S4-GD6ATEACH` 上训出 `nov22-ring3-gd6a18`：5P/8P long 的环链首次稳定越过 3 连，同时 `arenaB` 和 `selftest3` 都不掉；池从 31 枚增到 **32 枚**（`hard 16 / soft 16`）。

- **新入池 `hard` 强将 `nov22-ring3-gd6a18`**（[`docs/artifacts/nov22-ring3-gd6a18.bak`](docs/artifacts/nov22-ring3-gd6a18.bak)，`wid=a64b53c90367221a`，`v:92 / S1o / 16,561`）：
  - **配方**：`EQ-S4-GD6ATEACH.bak` 起点 + `ringEcon@0.18`，仅 `5:long,8:long` 形态；`--rareOnly=ring --rareFrac=0.35 --groups=2400 --steps=250 --lr=0.0004 --objective=cand --dagger=1 --shapeBal=1 --classPow=0.5 --classCap=6`；相对 `R-GD12` 只改 `ringEcon` 剂量 `0.12 → 0.18`；
  - **环链（100 局 headless，ε=0.15）**：5P long 链长 `1/28 · 2/23 · 3/20 · 4/2`，**三连 22/73 = 30.1%**；8P long `1/57 · 2/34 · 3/28 · 4/4 · 5/2`，**三连 34/125 = 27.2%**、最长 5 连；R-GD12 基线为 5P `0%` / 8P `7.0%`；
  - **强度与门禁**：`arenaB=+20.401pt`（6/6 种子正，spread `24.28`）；`selftest3` **6/6 全绿**；`promote --dry --support=2` **0 阻断**（A 57.9%、场A 还手 32.1%/含反弹 47.0%、场B 30%、珠经济闭环 66.7%）；`seatKill=0`（人席 90210/90211 multi≤2.5% / long 最高 7.0%）；
  - **训练对照**：`nov22-ring3-rgd12`（从 R-GD12 再蒸一轮）行为上也能把三连推到 13%/20%，但 `selftest3` 腿 C 红（第二轮过饱和），已作为淘汰臂留在 TRAINING-RUN-LOG；本版只收 fresh 单变量成功臂。
- **池与产物**：`champion-map/data/page/pool-members.tsv` 31 → **32**；`champion-map/pool-seat-90210.tsv` / `pool-seat-90211.tsv` 补入正式人席行；重烘 32 枚整表 / 清单 / 32 个分片、演化图（1015 行，100 PASS）与 `skill-report`（32 枚，missing=0）；池缓存戳 `p1122d → p1122e`。
- **验证**：`np 166/166（291.2s） · spec 81/81 · smoke OK · battle OK · map OK`；`pool-add --audit` = `members=32 / hard=16 / seatUnknown=0 / dupWid=0 / blockedAuto=0 / bad=[]`。

## v2.1.15 — 11-22（玩家向文案与移动端/日志 UI 修正 ‖ 冠军池 HTTP 懒加载：3P 默认从 4.49MB gzip 降到约 304KB）

**这一版是什么**：修掉上一轮复核里发现的玩家向文案错误与版式问题，并把冠军池从“整表 9.6MB 全量下发”改成“清单 + 本局抽到的 N−1 枚分片懒加载”。规则引擎、抽签算法与池成员（31 枚，hard 15 / soft 16）一字未动；v2.1.14 的 AR-TK2 随本版一并提交。

- **玩家向文案修正**（[js/ui/rules-panel.js](js/ui/rules-panel.js)）：
  - 小雷 FAQ 改为引擎真实口径：**只有防御/反弹/原型制御免疫**；蓄能、聚能环、ジ、摄魂、全息都会被作废且花费照扣。旧文案写“不含蓄能/聚能环/全息”与 MINI_T_IMMUNE 矛盾；
  - 大雷的格挡清单补全（防御/反弹/藤甲/原型可挡，八卦/金刚盾按判定）；
  - 全息屏障补上“激光眼打施放者或被套盾者都能拆”；挑衅由“指定攻击类技能”改为“任意攻击类技能”（引擎 TAUNT_SATISFY 本来就是任意攻击）。
- **对局 UI**：
  - 日志改为视口底部固定抽屉：收起 84px / 展开 42vh，1440×900 与 1366×768 下最新一行不再落到折叠线以下；
  - 手机端新增粘性对手 HP 速览条（#quickopps），选招时不必滚到技能区下方看对手血量；390×844 实测速览条 0–36、技能区 44–678、日志抽屉 728–844，同屏可见；
  - 1024×768 窄桌面技能格压缩到 84px/50px（10 行 → 8 行，底边 930 → 784）。
- **终局收缩日志**：不再冒用“触发隐藏技能【终局收缩】”，改为“场地效果【终局收缩】启动”（[js/ui/ui.js](js/ui/ui.js) 的 evText）。
- **冠军池 HTTP 懒加载**：
  - [tools/build-pool-bundle.mjs](tools/build-pool-bundle.mjs) 新增 --split：同时生成 js/pool-manifest.js（约 5KB）与 js/pool-packs/ 下的 31 枚分片，原整表照写；
  - [js/pool-loader.js](js/pool-loader.js) 按本局 draw.seats 注入分片（script 标签，不是 fetch，file:// 也能用）；本地无分片或 HTTP 分片 404 时回退整表并响亮说明；
  - [index.html](index.html) 改读清单 + loader；[.github/workflows/pages.yml](.github/workflows/pages.yml) 在 Pages 构建时跑 --split --ver=p1122d；.gitignore 排除 js/pool-packs/（构建产物，不入库）；
  - 实测 3P 普通 = 清单 1,548B + 2 枚分片 150,616/151,795B ≈ **304KB**（整表 gzip 4,487,656B，约 −93%）；8P 为 6 枚包 + 1 席脚本；同 seed 下整表与懒加载 10 回合 transcript 逐字相同。
- **验证**：np 166/166（243.9s） · spec 81/81 · smoke OK · battle OK · map OK；另测分片全 404 回退整表、file:// 双击回退整表、中途切难度加载新分片均正常。
- **版本与缓存戳**：v2.1.14 → v2.1.15；index.html 的 ?v=mwm11sbr → mwm11sbs、?v=p1122c → p1122d，CSS 加同一缓存戳。

## v2.1.14 — 11-22（`AR-TK2` 正式入池 `hard` 带 · 池 `30 → 31` ‖ 坦克×藤甲线 `reflect` 误读修正与 `rareFrac` 切分机制定论）

> ⚠ **记账重复的版本号，无对应发布点（11-22 深夜核）**：本节描述的 `AR-TK2` 入池实际随 `2c6ba531`（标题记为 `release(v2.1.15)`）落盘，
> `index.html` 的程序版本戳从 `v2.1.13` 直接跳到 `v2.1.15`、从未出现 `v2.1.14` ⇒ 补打的 tag 只有 `v2.1.13` 与 `v2.1.15`，**没有 `v2.1.14` 这个 tag**。

**这一版是什么**：复核 DS 的 `AR-TK3/4` 判例并完成 `AR-TK5–AR-TK8` 受控对比实验，厘清 `probe-human-seat` `全程刷反弹` 指标含义、发现 `supfit-gd.mjs` `rareFrac` 与 `splitByShape` 的 `75%/25%` 切分边界、核实 `seat-rule.mjs` 带内参照下 **`AR-TK2`** 全部五道门全绿（`seatKill = 0`），正式将其入库合入 **`hard` 带**（全池 `30 → 31`，`hard 15 / soft 16`），使 `hard` 带首次同时具备 `armor`（`120/120` 格）与 `tank`（`26/120` 格）条件协同覆盖。

- **新入池 `hard` 强将 [`AR-TK2`](docs/artifacts/AR-TK2.bak)**（`wid=b5d4cbc6af57bbdd`，`hard 14 → 15` / 全池 `30 → 31`）：
  - **配方**：`TZT2D` 起步 + `nov21-armor-tzt2d` 单主教师 + `tkWeak@0.20`（`--teacher2keys=tank --rareOnly=tank --rareFrac=0.35 --groups=2400 --steps=450 --lr=0.002 --objective=cand --dagger=1`）；
  - **三轴与体检读数**（`champ=bundled-champion-3p` / `24 锚`）：**A 轴** `a-multi x5=0.2466 / a-long x5=0.2399`、`考卷 54.5%`、`ruler H=51.9 / S=2.01`；**B 轴** `arenaB` 6 种子中位 **`+10.3588pt`**（极差 `53.42pt`，`arR=+0.0036`、`arL=+0.0586`）；**C 轴** `C5R=+0.0826 / C5RL=+0.1752`；`selftest3` **6/6 全绿（`0.00e+0`）**；`promote --dry --support=2` **0 阻断**（`G_eff=7.54/8.25`、`G4=6.3%/18.7%`、`G5=7%/5%`、`反弹墙 10.30/局`、`场A 12.2%/含反弹触发 28.6%`）；
  - **人席与普查**：按 `seat-rule.mjs` 官方 `hard` 带内参照（`90210/90211` 允许上限 `<25.25% / <24.25%`），`AR-TK2` `long 全程刷反弹 = 25.0% / 25.0%` 不满足两批同号 `≥20pt` 否决，**`pool-add --tier=hard` 判定 `seatKill = 0`**；Stage 1 胜率 `40.75%`（`并集 16/30`、`armor 120/120` 格 **`5,205` 手**、`tank 26/120` 格 **`212` 手**、`sword 80/120` 格 `770` 手、`snipe 54/120` 格 `1,815` 手），Stage 2 强度 `22` 技（消融 `9`）。
- **坦克×藤甲线实验机制定论（`AR-TK3..AR-TK8` 留档 `scratch/arms/`，详见 [`STATUS-2026-11-22-tank-armor.md`](docs/research/STATUS-2026-11-22-tank-armor.md)）**：
  - **指标误读澄清**：`probe-human-seat` 的 `全程刷反弹` 是 1 席反弹脚本人对阵 4 席 AI 的夺冠率（非 AI 自身按 `reflect`）。`AR-TK3` 降到 `6.7%` 是因为退回 `TZT2D` 恢复了破反 `sword`（`62 → 214`），并非摘 `reflect` 键生效；三教师拼盘导致 `AR-TK3/4` `arenaB` 崩盘至 `-41.40pt / -25.05pt`；
  - **`rareFrac` 切分边界**：`supfit-gd.mjs` 中 `inRare` 在每形后 `rareFrac` 段启用，而 `splitByShape` 固定前 `75%` 进 `train`、后 `25%` 进 `test`，故 `--rareFrac=0.25`（`AR-TK5`）使稀有样本 100% 落入测试集、`tank` 条件响应归零；`AR-TK6`（`-18.25pt`）、`AR-TK7`（`-2.37pt` / `反弹墙 0` / `multi 只枪压制 41%/48%`）、`AR-TK8`（`-11.54pt` / `long 反弹 36.5%`）均未全面超越 `AR-TK2`。

## v2.1.13 — 11-22（`R-GD12` 携 `聚能环` 高分入池 `hard` 带 · 池 `29 → 30` ‖ `tkWeak` 条件藤甲×坦克配合实证）

**这一版是什么**：在 `EQ-S4-GD6ATEACH` 底座上通过低学习率长程定向蒸馏合入 **`R-GD12`**，首次实现在不触发 `selftest3` 数值饱和与 `seatKill=0` 的前提下以 `arenaB = +15.89pt` 正式入池 `hard` 带并把 `hard` 带聚能环载体从 `2/13` 推升至 `3/14`；同时新增可选条件教师 `tkWeak` 完成 **`藤甲 → 坦克`** 因果协同与 6 万局 RL 留存实验。

- **新入池 `hard` 强将 [`R-GD12`](docs/artifacts/R-GD12.bak)**（`wid=7e55abc3894ca3e2`，`hard 13 → 14` / 全池 `29 → 30`）：
  - **配方**：`EQ-S4-GD6ATEACH.bak` 底 + `--teacher2=ringEcon --teacher2keys=ring --teacher2Shapes=5:long,8:long --teacher2frac=0.12 --rareOnly=ring --rareFrac=0.35 --groups=2400 --steps=250 --lr=0.0004 --objective=cand --dagger=1`（控制步数与学习率以避开 `nov22-r2-gd6a-ring` 在 `lr=0.001 / steps=450` 时的 `π=NaN` 过饱和）；
  - **读数**：6 种子 `arenaB = +15.89pt`（全部 6 粒为正，`+46.88/+11.53/+6.43/+20.24/+11.47/+26.26`，超底座 `GD6ATEACH` `+3.5pt`）、`arR = +0.4688`、`ruler H=58.2, S=1.62`、`promote --dry` **0 阻断**（`考卷 57.7%` · `G4=0%/0.3%` · `G5=0%/0%` · `场A 35.0%/含反弹 47.4%` · `墙 21.35/局` · 珠经济 `50%` 闭环 · 安全开环 `19.2%`）、人席 `90210/90211` **`seatKill=0`**（`multi ≤3.0% / long ≤2.5%`）、Stage 1 跨环境胜率 **`47.0%`**（`ring 28/120` 格 **`1,046` 手** · `railgun 24` · `bigT 17` · `sword 88` · `snipe 83`）。
- **`坦克 + 藤甲` 配合机制实证（新增 opt-in 教师 `tkWeak`，结果保留于 `scratch/arms/`）**：
  - [training/proto2/supfit-gd.mjs](training/proto2/supfit-gd.mjs)：新增可选教师 `tkWeak`（仅当目标已挂 `fireWeakNow` 且上一手非反弹/藤甲/制御时教 `tank` 追打 `2` 火伤，零新旋钮、默认路径不变）；
  - 单轮 joint 臂 **`AR-TK2`**（`TZT2D` 起步 + `nov21-armor-tzt2d` 主教师 + `tkWeak@0.20`）达成 `selftest3` **6/6 全绿（`0.00e+0`）**、`arenaB = +10.36pt`、`promote` **0 阻断**（`G_eff = 7.54/8.25`），109 局中盘反事实因果探针测得目标翻为 `fireWeakNow=true` 时 `P(tank→target)` 从 `2.09%` 跃升至 **`15.78%`（`+13.69pt`，`argmax 2→18`）**；
  - 接续 60,000 局 `--klCand=1.0` 纯胜负 `pg-train`（`AR-TK2-PG`）后，该因果增益 **`+13.66pt`（`2.09% → 15.75%`）几乎无损留存**（`arenaB = -5.71pt`）；因 `AR-TK2` 在 `long` 全程刷反弹格为 `25.0%`（相对基线贴 `20–21pt` 边界），按自动入池红线暂不推自动席、留 `scratch/arms/AR-TK2.bak` 供点名研究对照。
- 同期聚能环对照组 **`nov22-r1-ringb9-klcand.seg90000`**（`RINGB9 + klCand=1.0 PG @90k`）：`arenaB` 从 `-10.65pt` 抬至 `-4.11pt`（`promote` 0 阻断、60 局长程 `ring=297`），因人席 `multi` 只防御格触红留档不入池。

## v2.1.12 — 11-22（场A 反弹触发计入阻断而不换历史尺 ‖ `armor` / `klCand-PG` / `tank` 三将入 `soft` 带 ‖ `night2-X2b-fuse` 退役 ‖ 池 27 → 29）

**这一版是什么**：落实用户对任务 1 与任务 2 的裁定——保持图谱历史 `fieldA.atk` / `feasibility.tsv` 尺列逐位不变，将 `promote` 与筛选器的 `F 场A` 阻断改按「主动攻击或触发反弹」计算；随后将 `armor` 强载体 `nov21-armor-tzt2d`、`--klCand=1.0` 长程 PG 强节点 `nov22-c3g-s300k` 及降剂量 `supfit` `tank` 新将 `nov22-c4c-t20` 走完整测点与人席流程并入池 `soft` 带，正式退役池底最后一枚残障融合包 `night2-X2b-fuse`（池 `27 → 29`，`hard 13 / soft 16`）。

- **`场A` 阻断口径升级（不破坏 1,010 枚历史尺列同尺性）**：
  - [tools/audit-lib.mjs](tools/audit-lib.mjs)：`aggressionProfile` 保留原 `fieldA.atk` 与 `feasibilityOf` `feas.fieldA` 逐位不变，新增同回合反弹触发统计 `reflActs`、`reflHits` 与 `atkWithReflect = (atkNew + reflActs) / acts`（识别 `e.type === 'reflect' && e.to === me`，同回合最多记 1 手）；
  - [tools/promote-champion.mjs](tools/promote-champion.mjs)、[tools/screen-champ.mjs](tools/screen-champ.mjs)、[tools/gates/ship-promote.mjs](tools/gates/ship-promote.mjs)（`D55`）：均改为以 `atkWithReflect < 0.20` 作为 `F` 阻断判据并在体检输出并列展示旧尺与含反弹触发还手率。
- **新入池 `soft` 带（3 枚全部 `promote` 0 阻断）与 `night2-X2b-fuse` 退役**：
  - `nov21-armor-tzt2d`（[`docs/artifacts/nov21-armor-tzt2d.bak`](docs/artifacts/nov21-armor-tzt2d.bak)，`wid=7819b2196ba23fca`）：`TZT2D` 底 + `armor@0.30`，6 种子 `arenaB = -12.20pt`（`arR = +0.0036`），`场A` 旧尺 `14.5%` / 含反弹 `32.5%` 过门，`G4` 余 `25.3–34.0pt`，`G5` `14%/17%`，`seatKill=0`（自动合格），Stage 1 `armor` **`5,228` 次**；
  - `nov22-c3g-s300k`（[`docs/artifacts/nov22-c3g-s300k.bak`](docs/artifacts/nov22-c3g-s300k.bak)，`wid=39f605c3f8b9a62c`，筛自 `nov22-c3g-long.seg300000.bak`）：`arenaB = -27.55pt`（超 `night2-E1-det-strong` `+2.8pt`），**珠经济闭环（花珠率 75.0% / 浪费率 0%）**，`G4` `10.7%/53.0%`、`G5` `6%/0%`、`场A` `20.8%/26.8%`，`seatKill=0`（自动合格），Stage 1 `curse 1,370 / firestorm 851`；
  - `nov22-c4c-t20`（[`docs/artifacts/nov22-c4c-t20.bak`](docs/artifacts/nov22-c4c-t20.bak)，`wid=e658497a05bf30b2`，`TZT2D` 底 + `night2-X2b-fuse@0.20` `tank` 键道 + `rareFrac=0.35`；同波 `nov22-c4b-klcand.bak` 对照 `G4[multi]` 停 `63–66%` 未入）：`selftest3` 六腿全绿（`0.00e+0`），`promote` **0 阻断**（`G4 41.3%/54.7%`、`G5 7%/7%`、`场A 28.5%`、`tank` 自对局命中 `146` 次 / `multi` 占 `28.7%`），`arenaB = -34.72pt`（较 `night2-X2b-fuse` 抬升 **`+52.5pt`**，`arL=+0.0149 / arR=-0.0602`），Stage 1 **`tank 2,528` 次**；因 `long` 全程刷反弹触带内 `seatKill=2` 点名入池接盘 `tank` 格，随之 `pool-add --retire=night2-X2b-fuse` 退役并备份其 raw（已同步更新 [`docs/artifacts/nov22-tzt2d-stab.bak`](docs/artifacts/nov22-tzt2d-stab.bak) 先前在池台账）；
  - 另记同批已纳入台账之历史与过夜 `.bak` 点名（D82）：`nov21-armor-dsp0.bak`、`nov21-armor-dsp0b.bak`、`nov21-armor-tzt2d-b.bak`、`nov21-cannon-tzt2d.bak`、`nov21-rod-tzt2d-r10b.bak`、`nov22-c4-tank-x2b.bak`、`nov22-c5-ladder-r2.bak`、`nov22-c6-lasereye.bak`、`nov22-c7-tank-on-c6.bak`、`nov22-c8a-stab.bak`、`nov22-c8b-halfdose.bak`、`nov22-c9-tank-mild.bak`、`nov22-c10-e9-stab.bak`、`nov22-c1-replay.bak`、`nov22-c1-replay2.bak`、`nov22-c2a-freeze-long.bak`、`nov22-c2b-tilt-long.bak`、`nov22-c2c-synergy.bak`、`nov22-c2d-lowlr.bak`、`nov22-c2e-hianchor.bak`、`nov22-c2f-script-arena.bak`、`nov22-c3a-kw0.bak`、`nov22-c3b-kw100.bak`、`nov22-c3c-smoke.bak`、`nov22-c3c-cand-anchor.bak`、`nov22-c3d-pack.bak`、`nov22-c3e-gain.bak`、`nov22-c3f-both.bak`、`nov22-c3g-long.bak`。
- **演化图自检重标定与产品烘焙**：
  - [champion-map/viewer.mjs](champion-map/viewer.mjs)：`1,009+` 点（`sig=0.099`）下 `§E608` 等值面抽样在 `GN=96` 发生 `301 vs 290`（差 `11 > 9.0`）离散混叠，将自检固定网格切至 UI 精细档 `st.isoGN = 128`（判据线 `max(3, 3%)` 一字未动），`rebuild-map.mjs` 恢复 **100 PASS / 0 FAIL**；
  - 重烘 [`js/bundled-champion-pool.js`](js/bundled-champion-pool.js)（`8989 KB`，`29` 枚 `hard 13 / soft 16`）、[`champion-map/index.html`](champion-map/index.html)（`1,010` 枚）、[`champion-map/trends.html`](champion-map/trends.html) 与 [`champion-map/skill-report.html`](champion-map/skill-report.html)（`238,059` 字节，`missing=0`），同步更新 `README.md`、`index.html?v=p1122a`、[`docs/MAP-PACK-INVENTORY.md`](docs/MAP-PACK-INVENTORY.md) 与 [`docs/TRAINING-RUN-LOG.md`](docs/TRAINING-RUN-LOG.md)。

## v2.1.11 — 11-21（DS-P0 `purify` / `taunt` 双强包入 `hard` 带 ‖ `night2-S6` 退役 ‖ 池 25 → 26）

**这一版是什么**：在 `Q-s47` 恢复解除建图阻塞后，于 [`training/proto2/supfit-gd.mjs`](training/proto2/supfit-gd.mjs) 补齐仅键道触发的 `taunt` / `rod` / `mirror` 专科教师，训练并筛选出两枚 `hard` 带 `DS-P0` 补盲新将正式入池，同时回填 `night2-E1-det-strong` 人席并退役软带头号负资产 `night2-S6`（池 `25 → 26`，`hard 13 / soft 13`，全池 `seatUnknown = 0`）。

- **新入池 `hard` 带（2 枚 · 全 `seatKill=0` ‖ 自动合格）**：
  - `nov21-purify-dsp0`（[`docs/artifacts/nov21-purify-dsp0.bak`](docs/artifacts/nov21-purify-dsp0.bak)，`wid=b4a65ee4437584cf`）：`EQ-S4-E9@0.70 + purify@0.30`（活咒源 `day1119-det-gd`）；6 种子 `arenaB = +14.04pt`、`promote` **0 阻断**（珠经济 100% 闭环）、`seatKill=0`、对活咒源条件净化 `0.27/局`（为 `hard` 带补上 `purify`）。
  - `nov21-taunt-dsp0b`（[`docs/artifacts/nov21-taunt-dsp0b.bak`](docs/artifacts/nov21-taunt-dsp0b.bak)，`wid=db7883520de2e2fe`）：`EQ-S4-E9@0.70 + taunt@0.30`；6 种子 `arenaB = +17.92pt`（100 局 `arR = +35.83pt`）、`seatKill=0`（`multi` 7/7 全 `0%`）、`promote` 上线档全过（`G4 0%/28%`，`G5[long]=29% ≤ 40%`）、Stage 1 普查 **`taunt` 活跃 `95/120` 格（`1,822` 次出手）**。
- **池维护升级**：
  - 补测并回填 `night2-E1-det-strong` 的人席否决（`seatKill: -1 → 1`）；
  - 通过 `pool-add.mjs --retire=night2-S6` 退役并清理软带负资产 `night2-S6`（`arenaB=-104.8pt`、`seatKill=8`、废贴 `0/315`）；
  - 同步重烘 [`js/bundled-champion-pool.js`](js/bundled-champion-pool.js)（`7966 KB`，`26` 枚）及 `champion-map/{index,trends,skill-report}.html`，刷新 `index.html?v=p1121a`；更新 [`docs/MAP-PACK-INVENTORY.md`](docs/MAP-PACK-INVENTORY.md) 与 [`docs/TRAINING-RUN-LOG.md`](docs/TRAINING-RUN-LOG.md)。
- **同波机制排查留档**：`nov21-rod-rm`（`RING-MINIT-CONT` 底座 + `rod`）在 `arenaB = -1.86pt` 下将条件 `rod` 抬至 `8/100` 局；`nov21-mirror-dsp0` 暴露双目标 `(t1, t2)` 12 组分散 `cand` 梯度且挤占主线（`G4/G5` 阻断，不入池）。

## v2.1.10 — 11-21（全图谱包盘存总表 + 固定训练参数台账 + 历史缺件抢救里程碑）

**这一版是什么**：整理并固化全谱系冠军包的盘存与可复现边界总文档，建立后续所有训练臂共用的固定训练参数流水台账，并同步纳入 `fam=7` / `fam=9`（`36/36`）及 `2.0` 小族（`24/40`）逐位抢救落仓成果（全图缺失由 `668 → 416`）。

- **新增长期文档**：
  - [`docs/MAP-PACK-INVENTORY.md`](docs/MAP-PACK-INVENTORY.md)：汇总 `champion-map/data/registry.tsv` 全图 **1,003** 枚在册包（`568` 在盘、`416` 缺失、`19` 无路径）、`26` 个谱系家族明细、现役池 **25** 枚（`hard 11 / soft 14` 全员在盘）与 B 轴 **24** 锚（`24/24` 在盘），并划定 `fam=19..20`（`16` 枚）由未播种 `KDO5-seed` 永久阻断及 `fam=1..6`（`400` 枚）早期 `server` 批边界。
  - [`docs/TRAINING-RUN-LOG.md`](docs/TRAINING-RUN-LOG.md)：后续每次训练均需登记的固定参数台账与标准实验卡片模板（只记非默认 `--flag` / 环境变量 / 上游与三尺读数，旋钮全集单源仍引用 [`training/TRAINING-KNOBS.md`](training/TRAINING-KNOBS.md)）。
- **历史包恢复归档汇总**：`fam=7`（`seed81` + `docs/artifacts/E35-prod-807.bak`）与 `fam=9`（`L/R/09-28/e234` 共 `34` 枚）整族清零，连同 `2.0` 小族 `24` 枚逐位复现并同步台账，`19` 个家族已清零。
- **版本与门禁**：`v2.1.9 → v2.1.10`（`README.md` / `index.html` / `CHANGELOG.md` 三方同步）。

## v2.1.9 — 11-19 晚（人席复测：day1119-cannon-pg 退役，RING-MINIT-CONT 点名保留 ‖ 池 25 → 24）

**这一版是什么**：补测 7 枚 seatKill=-1 成员的人席读数后，按用户裁定执行 B 方案：day1119-cannon-pg（seatKill=4、arenaB -82pt）退役；RING-MINIT-CONT（hard 带 ring/miniT 唯一载体）点名保留并记录 seatKill=2（band provisional）。池 25 → **24 枚**（hard 11 / soft 13）。

- 人席探针：7 枚 × 200 局 × multi/long × seed 90210/90211；报告 docs/research/SEAT-2026-11-19-refresh.md。
- 图/包：rebuild-map 100 PASS；bundle 7318KB；版本 v2.1.9；?v= 刷 p1119b。
- 说明：本轮补齐 7 枚补测值（RING-MINIT-CONT=2、S6=8、X2b=0、RINGB11=0、RINGB9=2、TZT2D=2）；RINGB9/TZT2D 以点名保留；其余旧成员保持旧值（band refresh 的 10 个变动未全量应用）。
## v2.1.8 — 11-19 午（`skill-report` 行内引爆率与电/爆珠使用率 ‖ 池 25 枚 `day1119-cannon-pg` 入 `soft` 带）

**这一版是什么**：在 `skill-report` 去掉卡片顶部重复横幅，把**真实引爆率**与**蓄能电/爆珠使用率**内联进表格行；同时把全项 0 阻断通过体检的过载炮宽谱候选 `day1119-cannon-pg` 走完整管道入池 `soft` 带（池 24 → **25 枚**，hard 11 / soft 14）。

- **`skill-report` 观察层指标与页面优化**：
  - [tools/pool-skill-report.mjs](tools/pool-skill-report.mjs) Stage 1 在 120 格跨环境对局同步统计 `curseStats`（`curseOk` / `curseLanded` / `firestormOk` / `firestormHits`）与 `bead`（`elec`/`boom` 的获得/消耗/过期数）。
  - [champion-map/build-skill-page.mjs](champion-map/build-skill-page.mjs) 删除顶部冗余 `.wastewarn` 横幅，改为在「天火 / 贴贴」行内标注真实引爆率（可超过 `100%`）并在「蓄能」行内分列**电珠/爆珠使用率**；重跑全池 25 枚 Stage 1 与 [champion-map/skill-report.html](champion-map/skill-report.html)（207,124 字节）。
- **池 24 → 25（`day1119-cannon-pg` 入 `soft` 带）**：
  - `day1119-cannon-pg`（`docs/artifacts/day1119-cannon-pg.bak`，wid `ae28c0aaf8bf6098`，`MX8-R6C-KL` 上 `toolkit+cannon 0.25` 双教师 + PG 1,500 局）：`promote --dry --support=2` **0 阻断全过**（`G4[long] 23%/60%` · `G4[multi] 19%/60%` · `G5 3%/25%` · `场A 21.0%` · `G(multi/long) 5.12/4.59` · `花珠率 98.8%`），Stage 1 覆盖 `cannon` 28 格、`armor` 81 格、`shift` 41 格、电珠使用 **`97%`**（`2393/2469`）、0 废贴；`measure-point` A 轴 `P2=+0.4077 / P3=+0.1677 / P5L=+0.0828 / MxSkE=20`，`arenaB=-82.28pt`（强于现役 `night2-X2b-fuse` `-87.25pt` 与 `night2-S6` `-104.76pt`）。
  - 完成 `measure-point --bake` → `pool-add` → `exam4n-mixedfix-1116`（`MxC/MxCL`）→ `rebuild-map`（`1002` 行，`100 PASS`）→ `build-pool-bundle.mjs`（`js/bundled-champion-pool.js` `7642 KB`，`D234` 验收 25 枚全齐）。
- **24h 产物点名（D82）**：`day1119-cannon-pg.bak`、`night2-S6.bak`、`night2-X2b-fuse.bak`、`night1119-A1-tank-band3.bak`、`night1119-MS2c-band1.bak` 均在 `docs/artifacts/` 在场对账。
- **版本**：`v2.1.7 → v2.1.8`。

## v2.1.7 — 11-19 午（移除 skill-report `ji` 消融 · 补齐天火贴符前置与废贴告警 · 训练侧治「只贴不爆」）

**这一版是什么**：修复 `skill-report` 把 0 费基础回资源动作 `ji` 纳入消融以及天火无贴符前置恒报“实验未生效”的两处测量缺陷，并在可视化页与训练管线里同时显形和治理「只贴不爆（贴贴而不接天火）」纯浪费。

- **池级与单包 `skill-report` 修复**：
  - [pool-skill-report.mjs](tools/pool-skill-report.mjs) 与 [skill-report.mjs](tools/skill-report.mjs)：把 `ji`（ジ）移出 Stage 2 消融选择集与 `--ban` 循环，消除禁 `ji` 导致整局 0 资源的失真消融（且此前因 `cat === 'energy'` 在 `econ`/`econLong` 重复出现两次）。
  - [strength-lib.mjs](tools/strength-lib.mjs)：`makeSelCore` 为 `forceKey === R.SK.FIRESTORM` 自动补上 R64 贴符前置（场上无己方存活符咒时先强制 `curse` 上膛），全池 24 枚包的天火强制命中率从 0%（实验未生效）全部恢复至 **`100%`**。
  - [build-skill-page.mjs](champion-map/build-skill-page.mjs)：在 `QUOTAS` 新增「贴爆闭环」配额并支持多键联合计数；在卡片区与强度表对 `curse >= 3 && firestorm * 4 < curse` 的包打出「⚠ 贴而不引 / 只贴不爆」告警；重刷全池 24 枚 `champion-map/data/skill-report/*.json`（剔除 `ji` 并重跑 `firestorm`）后重烘 [champion-map/skill-report.html](champion-map/skill-report.html)，实测揪出 **15 枚** 在池包存在「只贴不爆」纯浪费。
- **训练管线根治「只贴不爆」与两路实验验证**：
  - [supfit-gd.mjs](training/proto2/supfit-gd.mjs)：`buildTeacherPick`（`pack:`/`toolkit`/`chainmix` 分支）接入 `closeCurseStorm` 闭环守卫——场上存在己方存活符咒且非关键终结拍时优先引爆天火，同时禁止 `ep < 2` 穷贴孤儿符并优先选最高血量活敌。同 seed 双跑 `--teacher=chain` 默认路径 `wid` 逐位一致（`d58efca69c0b6bbd`）。
  - [pg-train.mjs](training/proto2/pg-train.mjs)：负权 `curse`（`--shapeKey=...,curse:-0.08`）改为仅惩罚“之后本局再无 `firestorm` 引爆”的孤儿贴符，并在 `--klW` 冻结锚分布 `q0` 中自动清零负塑形键避免锚回旧废招。同 seed 双跑无负塑形路径 `wid` 逐位一致（`13ed6123e3c5fa90`）。
  - 实测臂 A（`day1119-X2b-cf` → `day1119-X2b-pg.seg1500`）清零孤儿贴符后，`arenaB` 从 `night2-X2b-fuse` 的 `-87.25pt` 升至 **`-57.97pt`（`+29.28pt`）**；臂 B 产出过载炮宽谱候选 `day1119-cannon-pg.seg1500`（`promote --dry --support=2` **0 阻断**，`G4 19%/23%`、`G5 3%`、`场A 21.0%`、`花珠率 98.8%`、`用卡 9`、`cannon 1%`、`arenaB -82.28pt`）。
- **24h 产物点名（D82）**：在册留档产物 `night2-S6.bak`、`night2-X2b-fuse.bak`、`night1119-A1-tank-band3.bak`、`night1119-MS2c-band1.bak` 均在盘上且已入上一版账（详见 `D137` 与 `D234` 门禁验收）。
- **版本**：`v2.1.6 → v2.1.7`。

## v2.1.6 — 11-19 午（2.0 统一训练总入口与训练场恢复 ‖ 演化图颜色分尺与普查页导航 ‖ 池 24 枚两带与数据补齐）

**这一版是什么**：收拾昨晚退役 `v7` 线后留下的训练接口与文档残账——新建统一的 2.0 训练 CLI 总入口与本地 2.0 SSE 训练服务，恢复主页「🧪 训练场」页签，把演化查看器底图/点颜色按短程/长程彻底拆列，并补齐新入池成员（`night2-S6`、`night2-X2b-fuse`、`RING-MINIT-CONT`）的地图读数与普查入口。

- **2.0 统一训练总入口与本地训练场**：
  - 新增 `training/train.mjs`（统一 `--mode=pg|supfit|distill|fuse|selftest`，自检默认基座对齐 `obs6` 包 `EQ-S4-E9.bak`）与本地 2.0 HTTP+SSE 服务 `training/server/train-server.mjs` + `training/start-train-server.cmd`（纯 Node 内置模块实现 `/status`、`/reset`、`/champion`、`/train`）。
  - 恢复主页 [index.html](index.html) / [js/ui/ui.js](js/ui/ui.js)「🧪 训练场」tab（支持 2.0 `pg` 策略梯度与 `supfit` 蒸馏拟合实时波形和热插拔），修复 `#btn-import` 首次点击无效绑定与 `useBuiltinChampion()` 后冠军状态栏未刷新；同步更新 `tools/smoke.mjs` 与 `tools/battle-test.mjs`。
  - 对齐 `pg-train.mjs` / `supfit-gd.mjs` 的 `--up`/`--upstream`、`--segEvery`/`--snapEvery` 别名并将默认基座改为 `docs/artifacts/obs6-coldstart/MX8-R6C-KL.bak`；收敛 `supfit-gd.mjs` / `arch2.mjs` / `rotation-obs5.mjs` / `_ctx.mjs` 残留的环境变量直读，重新生成 `training/TRAINING-KNOBS.md` 达标 `KPI ≤ 40`（全集 **40** ‖ 在用 **19** ‖ 暗键 **21**）。
- **演化查看器与管道收口**：
  - `champion-map/viewer.mjs` 的 `#color`（底图色）与 `#dot-color`（点颜色）下拉框按短程/长程分列、将无长程语义的 `b` 替换为短/长 `G(Geff / G2)`、移除无用的 `random`/`pass` 与已退役旧 B 轴，并在顶栏 `kids[0]` 内补挂 `skill-report.html`（「技能普查 ↗」）入口；重建 `champion-map/index.html`（100 PASS）。
  - 修复 `champion-map/pipeline/measure-point.mjs`（补 `a-v2coop-exam-1118` 与长程 `G2` 提取）、`add-point.mjs`（写入 `feasibility.tsv` 的 `g2`）、`tools/pool-add.mjs`（`--run-promote` 联动 `promscan.mjs`）与 `champion-map/rebuild-map.mjs` / `tools/sync-page-coords.mjs`（幂等补行与增量同步）。
  - 补齐 `night2-S6.bak`、`night2-X2b-fuse.bak`、`RING-MINIT-CONT` 的 `g2`、`a-v2coop-exam-1118`（`De`/`DeL`）、`exam4n-mixedfix-1116`（`MxC`/`MxCL`）与 `promote.tsv`；修正 `G5C-100`/`G5J-50` 夹具路径（`docs/artifacts/exam4-fixtures/`）。
- **夜班 24h 产物点名（D82）与仓库清理**：
  - 昨晚入池及方法论留档产物共 4 枚留在 `docs/artifacts/`：`night2-S6.bak`、`night2-X2b-fuse.bak`（pool 24 枚 soft 带，两带配置见 `D234`）、以及方法论/STATUS 引用的 v7 教师种子 `night1119-A1-tank-band3.bak`、`night1119-MS2c-band1.bak`（同时在 `scratch/arms/` 留存副本）；其余 124 枚夜班临时 `night1119*` 快照已删清。
  - 更新 `README.md` 与 `training/README.md`，删除失效脚本与 `v7` 旧入口说明，保留最新 2.0 CLI 现状。
- **版本**：`v2.1.5 → v2.1.6`。

## v2.1.5 — 11-18 晚（X 轴退役：B 轴照 A 轴，只留 page 一条）

**这一版是什么**：按用户裁定，A 轴只有 page 一条，B 轴照办，不再单独维护 X 轴。

- **X 轴退役**：`b-arena-pl-1118` 从 X current 改回 B reference（ε=0 读数留作参考，不再上图）；F5 的 `b-f5-page-1114` / `b-f5-eps0-1114` 保持 reference。
- **数据层**：display 的 16 个 X/n 列清空；`build-view` 与 `measure-point` 容忍无 current X（不再响亮报错，X 列留空；新点不再跑 x 复测）。
- **页面**：viewer 移除 Δε 标签；F 公式不变——X̄₄ 读的始终是 C 族 `(A+B)/2`，A/B 现在都是页面剂量。
- **重建**：新对照锚 `archive/2026-11-18-noX/coords-gen8-noX-1118.tsv`；`rebuild-map` **100 PASS**。
- **版本**：v2.1.4 → v2.1.5。

## v2.1.4 — 11-18 晚（B 轴换页面剂量 Arena + F5 退役）

**这一版是什么**：演化图 B 轴从 ε=0 贪心换成实机 page dose；X 半边同步换成 Arena 贪心版，F5 两条尺退役。产品池不变（22 枚，8/14）。

- **B 轴 b-arena-page-1118**：24 锚联盟整桌按 DIFF_TIERS lv:regular（eps 0.1 / epsK 5 / soft + 前 3 回合斜坡）出手；全库 980 包 × 176 局（multi+long 双桌），289 秒、fail=0。页面 B 轴读数口径即玩家默认拿到的剂量。
- **X 半边 b-arena-pl-1118**：把贪心版从 B 轴改挂到 X 轴（同赛程同种子），F5 的 b-f5-page-1114 / b-f5-eps0-1114 转 reference（保留历史行，不删数据）。
- **Δε 恢复**：P?R（Arena 页面）− X?R（Arena 贪心）同赛程；例 EQ-S4-E9 5P short −0.0024 − (−0.0805) = +0.078；RING-MINIT-CONT 5P short −0.1932 − 0.0727 = −0.266、long +0.152 − (−0.083) = +0.235。两版各自标定锚点联盟（page short/long corr 0.7035，greedy 0.6696），读数按各自联盟均值归一 ⇒ 同赛程近似配对，不是逐局配对。
- **数据层**：page/coords.tsv 补 5 枚到 999；readings +7840 行（57524 → 65364）；display 的 arS/arL/arR 换页面版；重建图 999 行、rebuild-map 100 PASS（新对照锚 archive/2026-11-18-arena-page/coords-gen7-arena-page-1118.tsv）。
- **工具**：arena-eval 新增 --dose=exam|page --eps-tier=；新增 tools/attach-arena.mjs；build-view 去掉 F5 短程兜底；measure-point 的 Arena 新点分 page+exam 两半测；viewer 的 Δε 守卫只保留 bp1118 跨夹具一条。
- **版本**：v2.1.3 → v2.1.4。

## v2.1.3 — 11-18 下午（**人类替身重做 + 池 22 枚 + B 轴换 Arena 尺 + 5 枚多样性包入图**）

**这一版是什么**：产品侧池 20→22（hard 8 / soft 14），演化图 B 轴从 bp1118 五墙换为 Arena Plackett-Luce 尺，并补入 5 枚多样性包；人类替身新增规则理解型（默认仍 legacy）。

- **人类替身**：`tools/human-pool.mjs` 新增 `makeRuleHuman`（穿反弹/留珠兑现/开局憋环/按威胁排名/残血摄魂与穿透），`probe-diff-ladder --surrogate=legacy|rule`（默认 legacy，旧读数不变）。真机 9 局基线：人类 P1 4/9 胜，而同桌 AI 聚能环 0 次、枪 218 次——旧替身失真的直接证据。
- **池 20→22**：`OBS6P9-S4000` 入 hard（bpM +0.0847，10r X4m 0.140 / X4l 0.272；seatKill=3，按"点名越过"入池——**该条待用户确认**），`RING-MINIT-CONT` 入 soft（全门 pass，A短 0.298/A长 0.236，珠闭环 73.8%）。bundle 6728 KB；D234 通过（22 枚，0 未量自动成员，4 枚人席未量）。
- **B 轴换代**：`b-arena-pl-1118`（24 锚 PL 联盟、双程 176 局/包、全图 980 包）成为 current；与 5 席桌战真值 corr **0.628**（旧 bpM 0.537）、与 A 轴正交 **0.010**。bp1118 转 reference；viewer 默认桌形切 long，trends 短长分列。
- **5 枚入图**：DIV-V3-PRESSURE-S2 / DIV-V3-ANTIDEF / DIV-LH6-HEAVY-S2 / RING-MINIT-CONT / P9-CN-MINI-CONT；map 999 包，`rebuild-map` 100 PASS。
- **口径说明（重要）**：B 轴 Arena 是**纯贪心 ε=0**（`policyChooserN(params, 0.15)`），不是实机剂量；因此 `P?R` 列不再是 page dose，Δε 的配对半边不存在，viewer 对 arena / bp1118-long 显示"未测"（是缺数据，不是零）。
- **已知边界**：rule 替身下 multi 仍是 困难 18.7 < 简单 21.0 < 普通 21.3（普通档最软，只修好了困难）；`page/coords.tsv` 仍 994 行，5 枚新包只在 coords-view / 页面里。
- **版本**：`v2.1.2 → v2.1.3`。

## v2.1.2 — 11-18（**池 hard 补到 7 枚：8 人局 7 席可全不同**）

**这一版是什么**：只动池分带；规则、权重、2P 收缩都不变。

- **hard 6 → 7**：补 `MX8-TN35-KL3`（C̄ .20）进 hard，soft 13。用户裁定：8 人局有 7 个 AI 席，而 `js/pool-draw.js` 的单带 `compose` 是洗牌后**不放回** ⇒ 6 枚必然出现重复，7 枚才能 7 席全不同。
- **候选实测**（`probe-pool` 人类六原型均值，40 局 × 2 seed，越低=越强）：A(+TN35) multi **2.68** / long **4.11** ‖ B(+TF15) **1.96** / **6.25** ‖ C(+CN-M) **4.46** / **6.61** ‖ D(+TN35+TF15) **5.00** / **8.93** ‖ soft13 **11.25** / **14.64**。选 **A**：long 侧最稳、且 TN35 是 C̄ 第 7 名（0.20，下一位 0.19）。
- ⚠ **阶梯仪的读数与 band 仪相反**：同批 `probe-diff-ladder` 3000 局/档给 简单 17.7 / 普通 19.1 / 困难 19.6（"简单最硬"），加 TN35 前后都如此 ⇒ 判定为**阶梯尺本身的问题**（人类替身在强 AI 互斗时更容易捡漏），不是切点；带强弱改以 band 仪 + 8P 全不同为准，阶梯尺重做列入 HANDOFF。
- bundle 重烘 6071 KB，`rebuild-map` 100 PASS；版本 `v2.1.1 → v2.1.2`。

## v2.1.1 — 11-18（**2P 终局收缩同起点 45 + 池顶 6 切带 + 8 人桌日志常驻**）

**这一版是什么**：三件用户裁定的产品改动 + 一次池重切。规则只动了 2P `standard` 的收缩起点（指纹 `214a614a → 4fcadaad`；中间因版本注释重打变过一次，最终以 4fcadaad 为准），冠军权重一个字节未动。

- **2P 终局收缩（用户裁定「2P 也和标准一样开」）**：`standard` 补 `suddenDeath: 45`（与 `multi` 同起点；此前吃全局 100 而回合上限 60 ⇒ 一局里永不触发，2P 可以拖到上限比血、同血平局）。同步 `docs/RULES-2P.md` §1/§8 与 `docs/RULES-NP.md` N26；新增 spec **R71**（第 44 回合末不扣、第 45 回合末扣 1）；2P 考卷 **98.37%** 与修前逐位一致（20 基准 × 40 局），两个线上 bundle 的 `rulesFingerprint` 已重记为 `17dcd585`。
- **池重切**：按 mixed 复合 C̄ 的**顶 6 自然断点**（0.25 → 0.20，全池最大间隙）把 20 枚切成 **hard 6 ‖ soft 14**（原 9/11，`MX5-GD-LE40`/`MX6-GD-TF15`/`TZT2D` 下调 soft；v2.1.2 又补 TN35 到 hard 7 ‖ soft 13）。band 仪（`probe-pool` 人类六原型均值、越低=越强）：hard6 multi **2.73** / long **6.54** vs soft14 **13.57** / **13.09**（旧 9/11 是 4.53/8.68 vs 12.27/9.52 ⇒ long 侧两带间距 0.84 → 6.55pt）。bundle 重烘 6071 KB，`rebuild-map` 100 PASS。
  ⚠ 已知边界：难度阶梯仪（`probe-diff-ladder` 2000 局/档）同一天仍量不出三档有序（默认脚本席下"简单"反而最硬；关掉脚本后 hard 17.3 < easy 18.2 < regular 18.5 也只差 1pt）——重切解决的是**带强度间距**，阶梯残余翻转在脚本席（`st:mix`/`st:toolkit`）与剂量，下一班再调。
- **8 人桌日志常驻**：≥6 人时日志并入对手栏、整列 sticky 在视口内，对手卡压紧；1366×768 实测日志 492–642（修前日志顶 675 = 折叠线下、页高 1176），对手栏**不加滚轮**（用户裁定）。2–5 人桌布局不变。
- **版本**：程序 `v2.1.0 → v2.1.1`（用户裁定：这次走 2.1 线的小版本，不跳 2.2；规则文档版本仍是 v2.1.0）。

## v2.1.0 — 11-17（**冠军池换代：17 枚实桌两带 + 家族按训练方法合并 + 图数据管线**）

**这一版是什么**：不换规则，只换产品侧冠军池与出图口径。池从 31 枚收敛到 **17 枚**（hard 8 / soft 9），全部 `promote=pass`；hard 桌对外部参照 C̄ 0.1314 vs soft 0.2045（7AI 整桌差 0.0731，long 0.1065）。

- **池**：补齐全 21 枚池/代表的 90210/90211 人席与 `--dry --support=2` 体检；踢出未过线/低广度/踩线旧包；`MX6-GD-TF15`、`MX5-GD-LE40` 上调 hard；`DEF-s16`、`MSB11-R1S130778313` 保留 soft。T1 覆盖 15/17（88.2%）、T2 6/17（35.3%）；除无教师 `purify` 外 29/29 可训技能有载体。
- **家族**：24/25 收容所修复；GD4-RATION 并入 fam19（消掉单包族 fam20），原 fam21–26 顺次减一为 fam20–25；V3a/V3b/V3S2/V3H3/B2 归 fam24（5 枚）；MX1–MX8 按训练方法合并为 fam25 `obs6.5 键道/覆盖训练`（15 枚）；fam23 保留统一单包/基座（15 枚）。`add-point` 按 id 前缀自动归族，不再把所有 MX 塞进统一族；同时以 registry 为单一真源校准 `lineage.tsv`/`lineage-g3.tsv` 的 fam/famLabel（修正旧 v7 被折进 fam8、fam11 只剩一枚 synthetic 的错位）。
- **图/管线**：`pipeline-audit`、`sync-page-coords`、`attach-exam4n-mixed`；`rebuild-map 100 PASS / 0 FAIL`；bundle 5266 KB。
- **版本**：程序版本 `v2.0.9 → v2.1.0`（池换代是玩家可感知的新东西，按版本规则走次版本；规则集仍是 v2.1.0）。

## v2.0.9 — 11-15（**规则边界修复 + 2P/UI 收口**）
- **规则与产品侧联动收口**：
  - **镜面复制 & N6/N9/R65 边界对齐**：`resolve.js` 修正 `R.CAT.DEFENSE`（镜面复制防御类不再误走攻击分支/二次发 `mirror` 事件）；`bigTBan` 记录原技能 `mirror` 而非复制产物；大雷连带先检查第三方承伤者 `rodGuard`（免疫 2 电与禁用并消耗避雷针，发 `rodBlock`）；镜面复制 `ring` 保留 `ringStreak`；多人 `chains` 改为双向追加而非覆盖；`金刚盾反击` 与 `挑衅违约` 走 `rawDamage` 参与 `铁索连环`；`roundTaunts` 迁至 `state._roundTaunts`；同步更新 `RULES-NP.md`（并纠偏镜面复制双枪 `pri 3` 文案）与 `RULES-2P.md`。
  - **产品与工具修复**：修复 `rules-panel.js` 小雷/挑衅 FAQ 过时描述；`ui.js` 悔一步保存/恢复 `mulberry32` RNG 状态、脚本风格放开 6/7/8 人上限（切包档时自动同步降回并重开）、修正 `ban` 豁免名单日志文案；`evo.js` 多目标第二目标随机兜底并删嵌套重复 `setSeatGames`；`trainer.js` `quickEval` 补齐 `tankline`；`train-server.mjs`/`knob-guard.mjs` 修正迁移后 `training/server` 默认路径；补全 `tests/spec.js` 6 条回归并更新内置包 `rulesFingerprint` 为 `1e59bb28`。

- **规则引擎三处边界修**（`js/core/resolve.js`；均有回归用例，`spec 71/71`）：
  - **大雷禁用覆盖多人专用卡**：`bigTBan` 删掉 `R.MULTI_ONLY` 整类跳过 ⇒ 双枪/镜面/全息被大雷命中后按 R29 禁用 3 回合（豁免名单仍只有 防御/反弹/金刚盾/ジ + 小雷）。
  - **大雷连带的"自指防御族"照常判定**：八卦/原型/全息没有作用目标可承接 ⇒ 连带 2 电落到防御者本人并按 R28①/R23' 判定/禁用；有目标的藤甲/金刚盾仍按 N22c 转给其目标。
  - **作废的无极变速不再留下下一回合八卦**：`setVoid` 补回滚 `guardNext`（快照 `ea.act.guardNextPrev`）⇒ 被激光眼作废的变速不再白送一次八卦阵。
  - 规则指纹换代：`120fca4d → f7f457d3`（`node tools/rules-fingerprint.mjs`）；按用户 2026-11-15 裁定"这批规则对实战影响不大，不重跑全图成绩"，**未重跑 12 线/全图**；2P 槽按 `promote-champion2p` 重测（20 基准 × 40 局 **98.37%**，与修前逐位同）并记新指纹，3P 槽只刷 meta 指纹 + `fingerprintRefresh` 留痕（权重逐字节未动）。
- **冠军包校验补权重**：`policy2.js` / `policy.js` 的 `checkPack` 现在要求每个权重是有限数值；全 `'NaN'` 的包此前会 `checkPack {ok:true}` 并静默把 AI 退化，现在按 `weights` 拒绝，导入提示补一条中文原因。
- **2P 本机包/池的优先级修正**（用户 11-15："所有'现役'都作废，永远只用池，只有手工载入包的时候用"）：`champForCount(2)` 只在 2P/3P 槽是 **local**（手工导入）时才压池；内置 2P 包退回"池失效时的回退单包"；`poolPlan` 接受 `local·回退(2P 槽空)` 前缀 ⇒ 手工载入的 3P 包在 2P 桌也会生效（此前被内置 2P 与池盖掉）。README:19 的键名与语义同步改正。
- **对局页小修**：
  - 2P 单席不再每局误报"⚠各席全同：该档成员不足"（`allSame` 是 1 席的数学必然，与 `champForSeat/aiInfo` 同判）；
  - 双枪/镜面的第二目标进回合行与导出（`→玩家2、玩家3`）；
  - 「导出冠军 JSON」按当前桌面槽导出（3P 桌不再拿到 2P 包），文件名带 `2p/3p`；
  - 结算路径加 `battleFatal` 兜底：AI 选择/结算任一步异常都会解锁并给"开新对局"出口，不再永久卡在"正在结算"；
  - `loadMultiChamp` 的 `P.loadGame` 进 try；评测标题的脚本数改为现读（不再写死 8）。
- **文档/读数漂移**：`index.html` 静态按钮"40局"改为由 `EVAL_GAMES` 现写；`bots.js` 的池枚数注更新为 18（hard 9 ‖ soft 9）。
- **2P 池方向不变**：仍按 11-13 裁定使用统一池；本批不换成员、不退回单包。2P 考卷暴露的"同一包在 2P/8P 行为差异"按 2.0 的多环境训练目标继续推进（后续训练线），不在本批用回退解决。
- 验证：`spec 71/71`；本批未推送。

## v2.0.8 — 11-15（**`obs6` 冠军入池 + 结算优先级对齐 + 长程/电磁炮训练基建**）

- **引擎与规则对齐（`3a32e551`）**：修复地雷/镜面/避雷针/回合末死亡结算优先级并更新规则指纹；`spec` 用例增至 **68/68**，重测内置包与门禁夹具。
- **冠军池与演化图更新（`a30f1098`、`48f93700` 至今）**：移除未判定三无成员 `WSEL9-200`，新晋三枚 `obs6` 冠军包（`OBS6E9` / `OBS6P9-S4000` / `OBS6P4-S4000`（`KD-G2 invited`））入 `hard` 带、线上合并池重烘为 **18 枚** `{hard 9, soft 9}`；蒸馏中间底座 `OBS6-LH6` 与长程代表 `OBS6-LH6P`（`S=2.12`、3/4 类满长程花珠、`mem-probe-e6 Gap -3.4pt`）双双入 `champion-map`，串成 **`OBS6E9 —> OBS6-LH6 —> OBS6-LH6P`** 实线谱系（`seedpack-wid`、`shot.mjs 100/0`）。
- **训练与入图工具链增量（`e3bec149` 至今）**：`supfit-gd.mjs` 新增 `--rolloutMode=step|game` 与 `--classPow` / `--classCap`（抑制极稀疏键 `1/class` 权重冲垮强攻防底座）；`pg-train.mjs` 新增 `--lamExp` 死珠过期定向惩罚、多键加权 `--shapeKey` 及 `--penDeadElec`（保留 `ep=2` 爆珠激光眼的同时单向惩罚死胡同 `ep<3#elec`）；`champion-map/pipeline/add-point.mjs` 支持 `--parent=<id>` 与跨未入图中间包多跳 `hotstartFrom` 回溯、`measure-point.mjs` 新增 `--reuse` 子产物缓存跳过与外部 `--readings=`/`--display=` 复用；`knobs.mjs` 旋钮精简至 193（在用 183）；白班长程与电磁炮排查交接见 [STATUS-2026-11-15-day-longhorizon-zcode.md](docs/research/STATUS-2026-11-15-day-longhorizon-zcode.md)。

## v2.0.7 — 11-13 夜（**规则文档对齐 + R66 过载炮编号化 + 量具/门禁收口 + 训练基建**）

- **规则文档对齐两处（代码自 2026-09 起即如此，本次只改文档——"先文档后代码"的文档补课）**：
  - **R49（回魂唯一性）**：旧句「复活回合再触发 ⇒ 状态重置重新判定」描述的路径在引擎里不可达（复活回合 `infiniteEnergy` 使回魂触发检查的 `!infiniteEnergy` 永假，`checkOver` 亦把该席视作存活）⇒ 按 2026-11-12 用户裁定改写为「回魂每局至多触发一次」；`tests/spec.js` 补钉行为用例（复活回合再挑衅并死亡 ⇒ 不再复活）⇒ **spec 64/64**。
  - **N20⑥（地雷转移）**：文档旧句「不会被转移伤害转移」与 v1.5.136 N6 用户裁定（非当回合埋的雷其波可被【转移伤害】单跳转走）矛盾 ⇒ 按 N6 对齐（2026-11-12 用户授权自选，取保留实现：与 R63「转移不在乎来源」同族）；顺带清掉该节陈旧的「实现要点（待做）」块与漂移行号。
- **过载炮 pierce 平衡研究**（用户 23:5x 勘误「机制不动」后降为研究题）：双沙箱同种子配对实测（`scratch/zcode-1112-research/cannon-study.mjs`），结论 = **建议保留 `pierce:{defense,reflect}`**（去 pierce ⇒ 被剑/坦克/狙击严格支配：纯防御墙 150/150 胜 → 0/150 自伤致死；原型制御/八卦对炮的既有答案不变；三段循环 φ3 清 ep 实测 28 次均 3.3 ジ）。全文 `docs/research/FINDING-2026-11-13-cannon-pierce-zcode.md`。
- **R66 落地（2026-11-13 用户裁定「过载炮保留」）**：v1.3.14 的"新规"句补上裁定编号——`RULES-2P` R15 矩阵加炮行（防/反/藤 P，八卦 J，原型 B，可转移）+ §过载炮 R66 条目；`rules.js` desc 勘误（「失ジ」=使用者付光全部ジ的费用而非效果；φ3 **清空目标全部ジ** desc 原漏写；pierce 口径写全：藤甲同穿、金刚盾跳反击、原型/八卦照常）；`tests/spec.js` 炮用例扩 4 钉（藤甲同穿 ‖ 原型照挡 ‖ 金刚盾跳反击 ‖ 八卦双向照判 seqRng 钉死）；`v2v4-lib.mjs` pierceDef 校验无需改（`pierce.defense` 表驱动 + CANNON 硬编码的既有形态已对）。**desc 动了 `rules.js` ⇒ 指纹换代**：两线上槽按 v2.0.6 先例重测考卷 + 新指纹记回 meta（3P 走 `promote-champion`，2P 走 `promote-champion2p`）。
- **门禁/量具收口**：
  - `gate-all.mjs` --auto 摘除训练侧死路径（`tools/(train-3p|train-best)`；11-13 用户裁定：训练侧门禁不进主门禁/CI ⇒ `training/**` 落 meta 是**有意的少跑**，注释已写明）；`js/train/`、`js/bundled*` 产品面 probe 路由保留。
  - **D191 四条未登记重复补账**（MSB15R-gd4keep ×2 + gd4rat ×2 的 band 夹具同批副本）：孪生体逐条定位（band 产品 .bak ↔ night-adapt 副本，mtime 相差几十毫秒 = PROBLEMS #9 的形状），按 `pack-aliases.tsv` 既有 train-3p 形态登记 ⇒ 门绿；**根因（train-3p 收尾 widIndex 进程内一遍）未修**，每批臂复发一次的账仍在。
  - 口径数对齐：门总数 171/173 → **172**（np-test 头注 + PARTS 三处注释 + gates/README + gate-all 头注）；spec 用例数 52/55/61 → 现读（`tests/RESULT.txt` 记沿革）；CI 矩阵注释（16/19 路 vs 实际 11 路）未动。
  - `knobs.mjs --check` 补「**在用但无注解**」拦截腿（AGENTS.md 铁律 1 的执行缺口：此前只拦无登记）+ `train-3p.mjs` SELF_ENV_KEYS 14 行无注解键逐键补注（语义逐一查过读取点）⇒ 册重生成，--check 绿（无注解 0）。
- **训练基建（msbatch2 段内选粒）**：臂候选从 {final} 扩成 {final + BAND_DIR 下的 segK 快照}，argmax C 选臂冠军（并列取 final > 高 seg）；exit=9 臂走 seg 候选、seg 全无才父代顶替。⚠ 首版实现拿 `OUTDIR`（=night-adapt）探 seg 而探空、静默退化成旧行为（MSB16/MSB17/MSB16T 三跑实锤后自抓：**seg 与 final 分家是 train-3p:2428 的既有设计**，seg 按 `BAND_DIR_NAME` 落 `docs/artifacts` 根）——已修为 `EPIRUS_BAND_DIR || 'docs/artifacts'` 对齐 `train-3p:2498`。
- **训练读数（全部在新臂上现测）**：
  - **蒸馏三线全部过 mastery 预注册尺**：GD4-BIGT（电磁炮 ✔）/ GD4-RATION（环 ✔ 3 段三连）/ **GD4-LASER（新蒸馏：激光眼 ✔ 560%/局、打防席 506/506）**。
  - **多线保持 = 负结果**：GD5-R14RAT（ration 教师**叠加蒸馏**在 R14 产物上）环 ✔ 3 段三连但 **bigT 被洗掉（540% → 0%）**——蒸馏重写键层，naive 叠加不是解；R14 产物（bigT ✔ + railgun ✔）仍是「两条同时保住」的现役答案，ring 第三线保持开放。
  - **lasereye GA 线 = 量换语义**：MSB17 换代冠军（C -0.319 → -0.227）激光眼 922%/局但打防席 272/820 = 33% < 50% ⇒ mastery ✘（与 R15 同形状）。
  - **B 轴双夹具记数（单包，信息量小）**：MSB17 冠军 B X̄₄ F2 = -0.299 ‖ F3k2 = -0.304（Δ≈-0.004；与 30 枚样本的整体 -0.089 偏移方向不一致，只记数）。
- **2P 桌切统一池（2026-11-13 用户裁定「2p 直接切到统一池」，考古结论同条末尾）**：页面 2P 槽（`POOLS.p2` / `EPIRUS_CHAMPION_POOL_2P`）退役删除，两桌读同一份 `js/bundled-champion-pool.js`；`js/bundled-champion-pool-2p.js` 删除，`index.html` 挂载点移除。旧 v7 名册 `champion-map/pool-members-2p.tsv`（hard 5 ‖ soft 4）**转任 2P 训练对手名册**（`EPIRUS_POOL_OPPS_TABLE` 指它，不再喂页面）——「桌上是谁未同步」的账由结构性统一清零。连带：`POOL-CONTRACT §9` 整节改写（§E599 旧制留档 git）‖ `ship-pool ⑬b` 改钉主表同源 ‖ `probe-diff-ladder` 表选择统一 ‖ `battle-test` 2P 来源判据不变（本来就钉实质）‖ 旋钮注解更新 + 册重生成。考古结论：难度阶梯早已同步主桌（v1.6.5/66）；「桌上是谁」未同步——2P 原生池 7 枚 v7 + 2 枚邀请成员（10-21 换代），主池 2.0 包有 P2 读数但从未上 2P 桌。
- 收工交接：`docs/research/STATUS-2026-11-13-night3-zcode.md` ‖ 研究计划与执行：`docs/research/PLAN-2026-11-12-night3-zcode.md`。

## v2.0.6 — 11-08 深夜（**引擎规则修**：地雷不再因雷主死亡而静默作废；用户裁定 2026-11-08）

- **实机 bug**（results/2.0 的 27回合局 r17）：玩家埋雷同回合被 枪×2+狙击枪 击杀，雷没响。四局对账：只有「踩雷那一下恰好致命」的雷会哑火。
- **根因**：N20 延后引爆（踩雷只标 `_minePending`，全部伤害结完才统一引爆），而 `mineResolveAll` 第一阶段私加了 `hp > 0` 守卫 ⇒ 雷主死于踩雷那一跳时 pending 被静默丢弃。N20① 文义触发条件只有「非狙击枪攻击**且伤害落到他身上**」，"存活"限定的是被波及那一侧；间接侧（N20②）同守卫同病。
- **修**：删两处 `hp > 0`（直接触发 resolve.js mineResolveAll 阶段一 + 间接触发收集处）——雷主死了雷照炸；被雷波炸死的雷主同样链爆。
- **验证**：最小复现（hp=1 + armed + 一发枪 ⇒ 旧：无 mine 事件/枪手满血；新：雷炸/枪手 -1）；spec **63/63**（新增 N20①a 直接触发 + N20②a 间接触发两条用例）；probe-instruments 33/33；ship-feas 14/14。
- **规则指纹**：e61790e8 → **da113550**（训练侧内存补丁类旋钮不受影响；在册包 META 的 rulesFingerprint 记账本就漂移（e61790e8 ≠ bundle 里的 ebdbff36），bundle 批量刷新留待下次出厂统一做）。

## v2.0.5 — 11-08（2.0 线「强 vs 过线」诊断 + 考卷第 5 格 + 保真闸行为项 + 进图三步；规则与引擎一字未动）

- **诊断（核心发现）**：2.0 线的高分是**反射墙**刷出来的 —— `CTRL2-Q-s7`（X̄₄ 0.427）对 4 个只攒钱脚本 reflect 91%、伤害 0.30/局、清场 **0.00**；
  `PASS2C-Q-s13`（**0.523**，全库最高）伤害 **0.00/局**、47 回合五人一起被终局收缩磨死判平。对照 v7：Q-s47 伤害 6.00/局、清场 2.91、12 线 nFail=0。
  ⇒ 「强度」与「过线」在 2.0 这条线上被两种桌面分开了；考的 28 个脚本全都会打人，反射墙天然占便宜。
- **考卷第 5 格**：新增 `tools/exam-fb.mjs`（场A 还手 / 场B 清场 / 对农民桌胜率，与 `feasibilityOf` 同源，直接调 `aggressionProfile`）。
  口径记档：门里的场A/场B 实际在 **long 桌**上量（同包 multi 0.64 vs long 0.09，`--mode=long` 与门逐位一致）。
- **池 23 枚全量过门**：只有 4 枚过线（X̄₄ 0.117~0.181，都是弱批）；强的 3 枚（DSTR4 0.215 / POPP 0.214 / PUSHON 0.197）卡在**广度 G 1.0~1.9**。
- **蒸馏保真**：KD-Qg（Q-s47 蒸馏、未 GA）场A 34.8%→18.6%、场B 2.91→0.00；逐键同键率 sword 72~93% / guard 53~85% / ji 62~66% / **gun 15%（400 步）→50%（2000 步）**。
- **四臂**：PASS2C（0.523，龟壳）‖ GATE3C（0.422，2P 塌）‖ KRP（0.198，场A 28.7% 修好、场B 0）‖ **KRF（0.252/0.313，场A 29.3% ✔、场B 0.09、12 线只差 1 条）**。
  前沿：**PASS2-Q-s13 仍是最接近「既过线又强」的一枚**（12 线 nFail=0、X̄₄ 0.24）。
- **进图三步**（METHODOLOGY 146）：侧车 `lineage-g3` → 全表 `proj-tsne` 重投影 → `attach-projcols` + `viewer` 重烘；本次 890 行（kNN@10 0.459）。
  补齐 `KD-Qg` / `KD-K2-l` / `KD-K2` 三枚节点；夜班 4 条父边按权重升级成 `seedpack-wid`（图上有父边 47 条里不可证的 14→10）；
  `V7C/V7M/V7L` 六枚（v:7 架构的 GA 对照臂）家族标签改正（fam 15 扩注，不再读成 gen-3/2.0 臂）。
- **修 intake 列错位**：`intake-rows.mjs` 把 N 当数组下标 ⇒ 3 枚候补 P2 写的是 5P、P3 写 8P、P5/P8 空（已修数据 + 根因）。
- **保真闸加行为项**（METHODOLOGY 147）：分数 ‖ 防御占比 ‖ 场A/场B/农民桌胜率各 ≥0.8×教师。
- **D191 收口**：夜班 34 条未登记重复粒进 `dupes-manifest.tsv`（meta 15/15）。
- 详情：`docs/research/RESULTS-2026-11-08-2p0-strength-vs-gate-ds.md`。

## v2.0.4 — v1.8.40 归档摘要（11-07～10-27）

- 本区 8 个版本的逐字正文已收录于 [`docs/CHANGELOG-archive-2026-11-08.md`](docs/CHANGELOG-archive-2026-11-08.md)：v2.0.4 / v2.0.3 / v2.0.2 / v2.0.1 / v1.8.44 / v1.8.43 / v1.8.42 / v1.8.40。
- 根文件保留当前版本与后续逐版记录；历史逐字读数请查归档或 git 历史。

## v1.8.39 — 10-27（千问夜班 + DS 早班）：训练侧两根新旋钮（X1 桌形 ‖ 破反弹墙奖励）‖ 激光眼线 36 臂的总账 ⇒ 参数空间用尽

- **触发**（用户 10-26 00:2x 给的四条口径）：「要有激光眼（很少都行）‖ 没有短板能上线 ‖ 强度不掉到 soft 带中游以下 ‖ 珠浪费 <50%，且不能是靠疯狂蓄能刷出来的」。判据与线钉在 `docs/research/PREREG-2026-10-27-laser-noshortboard-qoder.md`（§一~§二十三，**每节先于开臂落盘**）。
- **两根新旋钮**（都在 `js/train/evo.js` + `tools/train-3p.mjs`，**默认关 ⇒ 历史臂逐字不变**）：
  - `EPIRUS_FAMILY_FIELD=<k>`（X1 桌形 · 夜班）：每局在**非受评席**里选 k 席跑"被测同一个 `params` 的副本"，其余仍是脚本对手，**必留 ≥1 席外部人**，席位按 `(g+gen)` 旋转。家族席不吃 econ 包装、不消耗脚本轮换索引。CLI 照 `KILL_FIELD` 先例：非整数 `exit 4` ‖ 读回不一致 `exit 7` ‖ 作用计数 0 局或只落 1 席 `exit 8`。剂量轴实收：**k=1 不关任何门 ‖ k=2 更差 ‖ k=3 关掉 G4/G5 但广度/经济塌** ⇒ 这条轴封顶在 1 席。