# HANDOFF — 2027-01-01 通宵班（阶段一 6 种子全库 + 阶段二A/B + 阶段三窗口掩码初测）

> 真实时钟：2027-01-01 03:55（GMT+8）。基线 `v2.4.47 / epirus326 / 2bb9c1ae` → 本班已提交：`0349884e`（计划修订 + `pool-add` support=0 对齐）、`2b08f694`（supfit-gd 窗口掩码机制）、`a6377c09`（掩码 CE/锚两路归一修正）、`deb9fc99`（6 种子全库表 + FINDING）。
> 本班**未改池表、未改权重、未改规则、未跑整轮门禁**；所有产物/临时读数在 `scratch/`（git 忽略）或系统临时目录 `C:/Users/14765/AppData/Local/Temp/epirus-research/`，未入仓。

## 阶段一（已完成 · 产物已提交 `deb9fc99`）

- 命令：`node tools/arena-6seed-backfill.mjs --jobs=12 --recompute-nf`；总耗时 **158.5 min**（`7459` 种子任务，实测 0.78–0.86 seed/s）；接线自证 3/3 `0.0000pt`。
- 验收（脚本化）：`rows=1280`（去重 1280）、`fp=7da4f9a6` 不符 0、`seeds=6` 不符 0、`nShort=6` 不符 0、`nLong=6` 不符 0、`rShortSD/rLongSD` 缺失 0。
- 产物：[`champion-map/data/arena-6seed-1214.tsv`](../../champion-map/data/arena-6seed-1214.tsv)（1,280 行，353 KB）；分析：[`FINDING-2027-01-01-6seed-full.md`](FINDING-2027-01-01-6seed-full.md)。
- 关键读数：hard 12 枚 `rAll 68.93 / rShort 65.57 / rLong 72.77`；soft 12 枚 `26.85 / 23.30 / 30.17`；跨带倒挂 `rAll 17/144 (11.8%)`、`rShort 11/144`、`rLong 22/144`；SD 中位 `rAll 8.16 / rShort 12.30 / rLong 9.91`。
- 边界：`MR-HL-R1[soft] rAll 90.8（全池第2）/ rLong 132.3（第1）/ rShort 48.6`；`GMS-78[hard] rAll 37.9` 为 hard 最低；hard 中 `rAll≥60` 仅 8/12、`rShort≥50` 仅 9/12。
- 盘外高分（非池 `rAll≥60 && rShort≥50`）：**84 枚**（路径全在盘），前五 `CS3-ISLAND 148.8 / PR-D1H-BT6 130.6 / MN-A6-U1S55 128.8 / V3-HOLO-P12-P1 126.0 / Z0-P28-S11PPO 125.7`。

## 阶段二A（已完成 · 负结果 · 未提交权重；产物在 `scratch/arms/2A-*`）

- 底座：`scratch/arms/PD3P-65.bak`（非池、hid2=64/obs6、`selftest3` 绿；v2.4.47 前 GMS-78 中间包）。
- 8 臂：`base` / `exp` × seed `20270101..04`，`--games=2400 --workers=6 --upstream=scratch/arms/PD3P-65.bak --privCritic=1`；base=`temp 0.5 / placeW 0 / poolOppFrac 0.25 / preset current(hard)`，exp=`temp 0.25 / placeW 0.35 / poolOppFrac 0.45 / poolOppPaths=<24 枚现役池>`；两臂其余逐字同、meta 已核对。总训练耗时 12.5 min，8/8 exit 0。
- 五把尺读数（`base → exp`，均值/4 seed）：

| 尺 | base 均值 | exp 均值 | 逐 seed（base→exp） |
|---|---:|---:|---|
| 人类替身 5P multi 夺冠率（300 局） | **16.59%** | **12.17%**（−4.42pt） | 15.7→8.0 / 8.7→11.3 / 21.0→17.7 / 21.0→11.7（仅 1/4 升） |
| 人类替身 5P long 夺冠率（300 局） | 22.25% | 22.83%（+0.58pt） | 15.3→25.7 / 16.7→11.3 / 20.7→34.3 / 36.3→20.0（2/4 升） |
| 单局广度 `gkMed`（prod, 15 局） | 4.75 | 4.50 | 4→5 / 5→4 / 5→4 / 5→5（1/4 升） |
| `gkMean / top4Share / unionArena` | 4.88 / 64.0% / 20.75 | 4.81 / 64.3% / 19.50 | 持平略降 |
| 2P 80g（`gate2P` 过闸） | 2/4 pass | 1/4 pass | 101 pass/pass；102 block/block；103 pass/block；104 block/block；strict `gateOk` 0/8（均有 breakdef 低格） |
| `promote --dry --support=0` | **0/4 pass**（全 exit 6） | **0/4 pass**（全 exit 6） | 全部被 G4/G5 `long`「只防御(不还手)」阻断；exp102 仅剩 1 条阻断（G5 long 56%），base102 是 4 条 |
| 场A 还手率（promote 内） | 33.3% | 34.0% | 均远高于 20% 线，未塌 |
| Stage-1 覆盖（`pool-skill-report --stage=1`） | unionN 19.5 / used 18.5 / cov 16.75 | unionN 19.5 / used 18.5 / cov 17.25 | 基本持平 |

- **预注册判据判定：不成立。** 三项机制尺各自都没有 ≥3/4 seed 改善（multi 1/4、long 2/4、gkMed 1/4；按“任一指标改善”拼盘才是 3/4，不构成机制成立）；2P 过闸更少（1/4 vs 2/4）；两臂都被 promote 行为门阻断（底座 PD3P-65 自身带 G4/G5 long 破口，2400 局改不掉，行为门对两臂无区分度）。结论：**`temp=0.25 + placeW=0.35 + poolOppFrac=0.45 + 全池 poolOppPaths` 在该底座/该剂量下不建议采用**；若复测，先选无 G4/G5 long 破口的底座，或多给局数/换配方，且用同 seed 配对。
- 原始读数：`2a-avail.json`、`2a-human.json`、`2a-2p.json`、`2a-promote.json`、`2a-summary-table.json`、`2A-*.promote.txt`（均在临时研究目录）；臂权重在 `scratch/arms/2A-*.bak`。

## 阶段二B（已完成筛选与预演 · 不改池 · 待用户裁）

- 对 84 枚高分盘外候选全量现跑 `pool-skill-report --stage=1 --candidate=... --jobs=6 --out=scratch/2b-skill`（84/84，fp=7da4f9a6，fail=0）。先用 `closure.mine` 粗筛得 2 枚；按正式 `gap-lib.probe`（`perCast.triggerRate≥25%` 且 `uses≥20`）复核后**仅 1 枚**（`DG-PG2-ECO-A6` 的 `triggerRate` 只有 9.6%，不算 mine 有效）：

| 候选 | 6seed rAll/rShort/rLong | mine（`gap-lib.probe`） | promote `--dry --support=0` | 2P 80g | 结论 |
|---|---|---|---:|---|---|
| `MN-A6-U1S55`（前 hard 池成员，12-30 瘦身退池，`.bak` 仍在盘） | **128.8 / 116.5 / 142.0** | **probe PASS：79 用@27.8%**（closure 77@28.6%） | **EXIT 0 过**（场A 61.2%，场B 2.0%） | **gateOk=true / gate2P pass**（avg 98.81%，min 80%） | 唯一合强度/mine 的候选；**但换入路径受阻**（见下） |
| `DG-PG2-ECO-A6`（12-09 退池隔离） | 74.0 / 76.0 / 72.7 | **probe FAIL：437 用@9.6%**（closure 137@30.7% 是另一把尺，不能当有效票） | EXIT 0 过（场A 55.1%） | **gate2P block**（tankline/heavyfire/reflectmix/reflecttank/beadburst 5 格落后；min 45%） | **mine 有效票不过 + 2P 不过 ⇒ 淘汰** |

- `MN-A6-U1S55` 其余门槛：
  - 行为距离（`pool-behavior-distance --candidate=scratch/2b-skill/MN-A6-U1S55.json`）：vs `AP4V-80` **0.1574** ✓；全池最近邻 **CSDG-H1 0.0221**（高于仓库克隆线 0.02、全池现有最小对 0.0210，但**低于计划自设的“最近邻 >0.04”**；<0.05 对现为 8 对）→ 多样性上属“偏近但非克隆”。
  - 人席现行实测（`probe-human-seat --games=200 --modes=multi,long`）：seed **90210** 最大格 1.5%（long 攒钱+反弹）；seed **90211** 最大格 2.0%（long 攒钱+反弹）⇒ 双种子 `seatKill=0`。
  - `pool-swap-whatif`：**只 add 不 retire = ΔOK −6**（hard 12→13，全套门槛抬升）；逐个 hard 槽位退休测试：**只有 `--retire=CN-CS8-GS3 --add=MN-A6-U1S55:...:hard` 得 `ΔOK=0`（exit 0，零翻转；hard:mine 有效 1→2，sword 效票 +1，proto/taunt/rod/holo 效票 −1 但不翻格）**；退 `GMS-78` ΔOK −4（还灭 hard:mine 独票）、退其他 hard −1…−5。
  - **阻塞点**：`CN-CS8-GS3` 是 `champion-map/data/skill-report/fixtures.tsv` 的 5 个 `real-opponents` 锚之一（`fx-pool1231a`）——退它会改 `fixtureKey`，触发全池 Stage-1 重扫（AGENTS §8/§10 在册夹具锚，契约级改动）⇒ **本班不动池**，作为提案交用户。
- 建议给用户的选项：① 保持现状；② 批准「`MN-A6-U1S55` 替 `CN-CS8-GS3[hard]` + 换锚 `fx-*` 全池重扫 + `pool-batch-swap` 全链」（收益：hard 强度 78.5→128.8、hard:mine 有效票 1→2、ΔOK=0；代价：夹具重扫、与 CSDG-H1 行为近邻 0.0221 收窄多样性、失去“历史首枚 30/30 全卡包”锚）；③ 不改锚，等后续用 `minePen=0.40` 配方训一枚可替非锚槽位的新载体。

## 阶段三（机制已实现并提交；初测方向成立、目标键尚未落地）

- 代码：`training/proto2/supfit-gd.mjs` 新增 `--winKeys=k1,k2`（窗口键）+ `--winAnchorW=0..1`（窗口外对冻结母本 `up` 的 KL 锚权）；窗口谓词单一真源 `WIN_PREDS`（`laserEye/cannon/firestorm/purify/railgun/mine`，逐条对照 `js/core/state.js rawCost`）；窗口 CE 与锚**两路分别归一**；`rejectUnknownFlags` 已登记；`training/README.md` 已加说明。
- 验证：
  - 缺省路径（不给 `--winKeys`）同 seed 参数段 md5 前后均为 **`b36fd1b76f44173920888c09f469169f`**（AGENTS §17 逐位不变 ✓）；`--winKeys=notaskill` exit 2、`--winAnchorW` 单独给 exit 2；key/cand 两种 objective 的锚分支均实跑通过；`training/train.mjs --selftest` 全绿、`knobs.mjs --check` 暗键 0。
  - 初版把 CE 与锚混在同一 denom ⇒ 锚权重压死 CE，600 组/60 步窗口内教师一致 0%；改为两路归一后修好（同 seed 窗口内一致 train 24.5% / test 18.8%）。
- 镜像小测（teacher=`pack:docs/artifacts/KD-CAN4.bak`，up=`MR-HL-R1.bak`，`--objective=cand --seed=20261031 --arenaShapes=3:multi,5:multi --shapeBal=1`）：

| 组 | 配置 | 窗口内教师一致(训/测) | gkMed | gkMean | top4Share | cov≥0.2 | cos(av, 母本) | cannon av |
|---|---|---|---:|---:|---:|---:|---:|---:|
| 母本 `MR-HL-R1` | — | — | 4 | 4.16–4.19 | 0.80–0.81 | 8–9 | 1.000 | 0.000 |
| 600 组/60 步/4e-4 无掩码 | — | 0/0 | 4 | 3.71 | 0.97 | 5 | 0.378 | 0.000 |
| 600 组/60 步/4e-4 掩码 a=1.0 | — | 20.8% / 18.8% | 5 | 4.94 | 0.73 | 10 | 0.536 | 0.106 |
| 1200 组/60 步/2e-4 无掩码 | — | — | 4 | 3.54 | 0.98 | 6 | 0.432 | 0.000 |
| 1200 组/60 步/2e-4 掩码 a=1.0 | — | 17.8% / 23.1% | 5 | 5.05 | 0.80 | 10 | 0.564 | 0.000 |

  （行为读数 = `game-availability` `availabilityOf` 40 局、prod=false；小样本噪声大，仅作方向参考。）
- 读法：**掩码臂比无掩码臂更宽、离母本更近**（gkMean/top4Share/cov/cos 四项一致方向），且窗口内教师一致从 0% 抬到 18–23%；但 **母本招牌键 `ring/drain/bigT` 仍没保住**（masked top4 变成 `reflect/transfer/armor/jinshield`），**目标键 `cannon` 在 40 局画像里仍未涌现**（cannon av=0；窗口一致 ≠ 全局覆盖落地）。⇒ 机制方向成立，但“目标键覆盖净增 + 非目标票不磨损 + 2P/promote/人席不阻断”的正式验收**未达标**，后续需调锚权/冻结主干（如 `--onlySeg` 只训候选头）/靶向采集（`--rareOnly=cannon`）并用 `pool-skill-report --stage=1 --candidate` 做正式票账。

## 阶段四（未开展，留待后续）

- 分带边界/换带预演数据已具备（`arena-6seed-1214.tsv`），但换带与 `poolDrawFor`、`seat-rule.CELLS` 等契约改动本班未动、未写提案；生态位冷启探针未开。建议下一班优先基于新表做「hard/soft 按 rShort/rLong 重排」的 whatif 量化提案（不改表）。

## 收工检查（按改动面，定向）

- `node --check training/proto2/supfit-gd.mjs tools/pool-add.mjs` ✓；`node training/knobs.mjs --check`：全集 38、暗键 0 ✓；`node training/train.mjs --selftest` exit 0 ✓；`meta-repo` 12/12 ✓、`meta-lint` 3/3 ✓、`ship-pool` 1/1 ✓。未跑整轮门禁。
- 工作区干净（阶段一表/FINDING/机制/计划均已提交）；`scratch/` 与临时目录不入仓。

## 追加（04:25 · 阶段三加深与阶段四预演，详见 FINDING）

- 阶段三再测 C–G（见 [`FINDING-2027-01-01-stage3-window-and-band.md`](FINDING-2027-01-01-stage3-window-and-band.md)）：`rareOnly=cannon` + `winKeys=cannon` + 锚 1.0，3 seed 复现下**掩码 3/3 稳保广度与母本键**（unionN 18/24/24 vs 无掩码 11/11/13；ring/drain/bigT 留存好），但 `cannon` 有效票只在 1/3 seed（seed31：3591 手@64.3% PASS；无掩码 2/3 seed 拿到 cannon 却洗掉母本键）⇒ 机制方向成立、目标键落地不稳，下一步多 seed 取优 + 锚权/onlySeg 中间档。
- 阶段四分带对调只读模拟：15 组边界单换全部 `ΔOK ≤ −1`（最佳 `EH-F65⇄V3-CMBS` `OK 56 / miss 4 / short 5`），**不建议单枚分带对调**；分模式抽签/换锚提案留待用户拍板。
- 单种子 `s82200` vs 6seed 表：`|Δ|` 中位 6.30pt、P90 15.57pt、`>10pt` 占 29.1%、单种子偏乐观 729/1280；池 24 平均 −3.25pt（最大 ±18.8pt）。
- **阶段三统一配方补测（04:45 追加）**：`groups=2400/steps=120/lr=8e-4/rareFrac=0.5/anchor=0.7` 同剂量三 seed 镜像——掩码臂 **3/3 seed 窗内一致 84–87%、`cannon` 有效票 PASS（1943/2011/2169 手@64–65%）、unionN 18/18/18**；同剂量无掩码 unionN 10/11/13、仅 1/3 seed cannon PASS 且洗掉 bigT/drain；母本 ring 两边都丢、transfer/laserEye/railgun 未全保。详见 FINDING §一.3。
- **阶段三 5-seed 扩证（05:00 追加）**：锚 1.0 统一配方扩到 5 seed——掩码 `cannon` **5/5 PASS**、`unionN` 17–19、`bigT/drain` 5/5 保留；无掩码镜像 `cannon` 2/5、`unionN` 10–14、bigT/drain 0/5；`--onlySeg=cand,policyHead` 冻结主干反例失败（窗内一致 0%、cannon 0 手）。
- **2A 底座归因证实**：`PD3P-65` 自身 `promote --dry --support=0` 即 BLOCK（G4/G5 long+multi「只防御不还手」，场A 34.8%）⇒ 2A 八臂阻断为继承底座破口，不是实验配方造成（实验臂 exp102 只剩 1 条阻断 G5 long 56%）。
- **2B 训练补强失败尝试（不进池/留档）**：从 `MR-HL-R1` 与 `GMS-78` 各训 2 seed（`--minePen=0.40 --payoffW=0.08`，4800 局）：`MINE-MR-*` mine 0 手（fail）；`MINE-GMS-*` mine 163/191 手但 triggerRate 仅 8%/11%（fail）且丢 armor/bigT 票 ⇒ 两路都未产出可替槽位的新 mine 载体；产物仅在 `scratch/arms/`。

## 午班收口（2027-01-01 14:35 · `v2.4.48 / epirus327`）

- **主 B 轴 6 种子切换完成（`b5bc0286` → `01c7490a` → `2de1ce88`）**：重写 `tools/arena-6seed-backfill.mjs` 保存全部 8 格均值/SD（`1280×6=7680`，116.7 min，自检 `0.0000pt`）→ `champion-map/data/arena-6seed-cells-page-1214.tsv`；主 B 轴切至 `b-arena6-page-1214`（旧聚合表已仓外隔离），冗余 `arena6` 颜色下拉已移除。
- **阶段三两段式管线验证（`scratch/stage3-val/`，未入仓）**：证实窗口掩码蒸馏裸包（`S3-1031`、`S3-1034`）不可直接入池（`2P 65–68%`、人席 `multi` 刷反弹 `85.5–90%`、`promote` 3 阻断），但**「窗口掩码蒸馏 → 轻锚(`0.01–0.02`) + 定向对手池 PPO」两段式成立**：`S3-1034 → R3` 达成 `wr 51.6%`、`cannon 215@99.5%`、`bigT 210@93.3%`、`holo 0`、`2P 90.38%/50.63% (gateOk: true)`、`场A 28.5% PASS`、`G4[multi] 50.7% PASS`（仅剩 `G4[long] 72.3%` 单阻断；`S3-1031-R3` 同向复现）。副作用实测：PPO 收口会压低 `switchJs`（`0.0571 → 0.0281`）并压缩 `unionN`（`18 → 14`）。
- **`v2.4.48 / epirus327` 换锚落盘（`MN-A6-U1S55[hard]` 替 `CN-CS8-GS3[hard]`）**：
  - `CN-CS8-GS3` 实测 `switchJs=0.0416`（池内倒数第 5）、`top4=86.5%`（最偏科），其 30/30 由 10 张小众卡（1–8 次）凑出；换入 **`MN-A6-U1S55`**（`arR 128.8±8.7` vs `78.5±4.7` **`+50.3pt`**、`switchJs 0.0547` **`+31.5%`**、`holo 0/0`）。
  - `poolSig=ce018146b34c`、`fx-pool0101a` 全池 24/24 重扫完成、`2P 98.81%/min 80%`、canonical `24/24`（`0` 新 `seatKill`、`0` 漂移）、`JSD<0.02 = 0` 对（`<0.05 = 11` 对）、`bundle 24` 分片 `6,948 KB`、`rebuild-map 106 PASS / 0 FAIL`；退役 `CN-CS8-GS3.json` 已仓外隔离。
  - **阶梯大幅拉开**：`diff-ladder`（8 组 × 8 seed × 1000 局）**16/16 正序分离且 `≥6.14σ`（`6.14σ–23.02σ`）**；最窄由 `3.40σ` 升至 **`6.14σ`**，`pool:multi hard→reg` 由 `2.70±0.79 (3.40σ)` 暴涨至 **`5.55±0.4 (13.98σ)`**。
  - **全池技能与全息账**：`OK 55 格 / 未达标 5 格（共欠 6 票）`（`SOFT 30/30` 零退化；`hard 25/30`），3 处换锚贴线抖动：`MN-A6-U1S55 mine 24.7%`（差 `0.3pt`）、`FS-TR-BT3 bigT 19@101.1%`（差 `1` 手）、`HF68-50 miniT 0.282`（差 `0.018`）；per-pack `perCast.holo` 口径 `tot 287→212`、`negHolo(<0) 123→118`、`≤0: 142→137`。
- **下一步高 ROI 顺序**：
  1. 用已证两段式管线收掉 `hard` 5 个缺口（3 个贴线：`bigT 5/6`、`mine 1/3`、`miniT 2/3`；2 个真缺口：`laserEye 2/3`、`cannon 2/3`；若打 `mine` 先检查/修 `WIN_PREDS.mine`）。
  2. 在两段式 PPO 收口阶段验证提升 **`switchJs`（换招率）**（如 `entW` / 多样性项），评估时同步看 `switchJs + top4Share + prod gkMed` 与 `OK/short`。
  3. `pool-draw.js` 分模式抽签现已降为低优先级润色（`pool:multi` 已 `13.98σ`，主要仅剩 `MR-HL-R1` 短/长程差）。
  4. `b-arena-pl-1214`（`Δε` 的 greedy exam 半边）仍为单种子，仅在确需降 `Δε` 噪声时再补跑 6 种子。

## 午后收口（2027-01-01 16:16 · `v2.4.49 / epirus328`）

- **1+2 战果（原地两段式+融合+2P 抛光全链打通）**：
  - **`ECO-F15-P4[hard]` 替 `ECO-CL-S50[hard]`**（`poolSig=e7c6ee188b1f`，`invited=0`）：单包 **`ΔOK=+2`**，同时翻绿 **`hard:laserEye 2→3/3`**（`858@50.1✓`）与 **`hard:bigT 5→6/6`**（`310@54.5✓`），稳保 `proto 3/3` / `drain` / `railgun` / `ring`；**`S=2.439 / G_eff=11.46`**（`long` 最大单卡仅 `15.6%`）、`unionN 22→26`、`swJs=0.0459`；**`negHolo(<0) 118→107` / `≤0: 137→126`**；`2P 97.06%/min 58.75%`（16/20 满分）、`human-seat` 双种子近乎全零、`JSD≥0.1081`、`diff-ladder 16/16 ≥5.43σ`。
  - **全池覆盖**：**`OK 57 格 / 未达标 3 格（共欠 5 票）`**（`SOFT 30/30` 零退化；`hard` 仅剩 **`cannon 2/3 | miniT 1/3 | mine 1/3`**）。
- **三处根因修复**：`supfit-gd.mjs`（`mapPackGot` 保留 `got.bead` 解锁 `charge#boom → laserEye`；窗口掩码 `best` 改在 `_win` 子集选型；`WIN_PREDS` 补 `charge`）；`measure-point.mjs`（`RID_BX` 将 `b-arena6-page-1214` 映回 `b-arena-pl-1214`）。
- **`switchJs` 机理证实**：`entW=0.025 + anchorKlW=0.004 + lrDecay=cosine` 修复 Stage-2 PPO 换招率磨损（`S3-1034`: `0.0281→0.0341→0.0444`，`FS-CAN-R1`: `0.0521→0.1059`）。
- **下一步**：只剩 **`hard` 最后 3 格（`cannon 2/3 | miniT 1/3 | mine 1/3`）**。优先攻 **`cannon 2→3/3`**（`FS-TR-BT3` 线上 `FS-CAN-R1` 已 `promote EXIT=0` + `swJs=0.1059` + `cannon 1720@61.4`，仅需把 `2P` 5 格和 `railgun/tank` 拉回）与 **`miniT 1→3/3`**（`HF68-50` 仅差 `0.018`），再收 `mine 1→3/3`（`MN-A6-U1S55` 仅差 `0.3pt`），即可冲击 **`60/60`（`hard 30/30 + soft 30/30`）**！

## 晚间收口（2027-01-01 17:32 · `v2.4.50 / epirus329`）

- **`ARM-D1F50[hard]` 原地升级替 `ARM-LES2-S60[hard]`**（`poolSig=b237c2024aa1`，`invited=0`）：
  - **单包 `ΔOK=+1`**：翻绿 **`hard:cannon 2→3/3`**（`2794@68.2✓`），稳保 `laserEye 1575@51.1✓` / `transfer 26@61.5✓`；`holo=0/0`、`swJs=0.0926`、`unionN 15→17`、`wr 56.9%→58.1%`。
  - **历史级四关**：`promote --dry --support=0 EXIT=0`（`G4[long] 8.3%/G4[multi] 4.3%`、`G5 0%/0%`、`珠经济闭环 96.9%`、`场A 26.8%` 胜率 `74%`、`零伤害局 0%`）；`2P 98.00%/min 77.50%`；`human-seat` 双种子 **28/28 格 `≤5.0%`**；`JSD≥0.1321`；**`diff-ladder full` 16/16 `≥7.18σ`（`7.18σ–22.10σ`，历史最高！）**。
  - **全池覆盖**：**`OK 58 格 / 未达标 2 格（共欠 4 票）`**（`SOFT 30/30` 清零；**`hard` 仅剩 `miniT 1/3 | mine 1/3`！**）。
- **关键方法学收获**：
  - `ARM-AG2` 验证 **`--zeroThreatDefPen=0.08 --dmgW=0.10 --clearW=0.10` + `defend/reflectspam/deepsaver`** 可一步打破自对局被动僵局（`零伤害局 80%→0%`、`场A 13.2%→32.5%`、`G 2.52/1.54→6.26/6.62`）。
  - `supfit-gd.mjs` `WIN_PREDS` 已补 `miniT`；`HF-CAN-P2`（基于 `HF68-50`）已把 `miniT` 拉至 `66@0.561✓`（因丢 `laserEye` 未替入），下班聚焦 **`miniT 1→3/3` + `mine 1→3/3` 冲刺 `60/60`**！
