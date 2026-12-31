# HANDOFF — 2026-12-31 早班交接（千问夜班 12-30 23:30 → 12-31 04:0x）

> 终态：**v2.4.43 / epirus322 / poolSig=c2f47ae5d30d / fx-pool1229a / 24=hard12/soft12 / invited=0**。工作树净、CI 至 `968bf90d` 复核（`c787151d` 在跑）。全账 `FINDING-2026-12-31-overnight-wave1.md`（§一~§十），计划原文 `PLAN-2026-12-30-overnight.md`。

## 一、三发收口（每发都走 pool-batch-swap 全链，零绕闸）
- **v2.4.41** `EH-F65[soft]` 替 `ARM-EFF3-V6`：**零训练融合现货**（EFF3-HF1×HF2 t=0.65，计划 Step A 首发命中）；四关全绿 + `soft:railgun` 余量 6→7。
- **v2.4.42** `CSDG-H1[hard]` 替 `V3-D1221-CS-DG`：holo 洗涤臂 **14→6**，mirror 独票无缝（"⛔灭独票"警告行只看 retire 半段，ΔOK 才是要害）。
- **v2.4.43** `P4C-HF6[hard]` 替 `P4C-HF4`：三段洗涤 30→22→**14** + miniT 回灌 275@0.353——**"先拆后灌"操作范式成立**（拆掉的票用 shapeKey+wastePen 原位灌回，MT 系列缺的就是这个纪律）。
- `negHolo 243 → 213`（−12.3%，起点账修正见 FINDING §一.1）；覆盖 **OK 55/缺口 6 零退化**；阶梯 full 三跑 16/16（最窄 4.14σ）；unified 1292 行；rebuild 106 PASS。

## 二、白班三拍板（数据齐、只等点头）
1. **`SUPPORT_PRIOR=2→0` 可关**：24 枚同 seed 配对四指标最大差 <0.2pt（FINDING §五一键清单：ui.js 一行 + ui-contract 断言 + CHANGELOG 换尺注 + 三条定向腿）。
2. **克隆对换血**：`MT-CM6-BT1↔MT-UP1=0.0058<0.02`（UP1 持 soft:holo 独票不可摘；BT1 替代件须与 UP1 距离 >0.02 且保 railgun41/miniT25/mine30）。
3. **三个"盆地锁"格立项**：`hard:laserEye 2/3`、`hard:miniT 2/3`、`soft:bigT 5/6`——跨盆地教学 13 臂零成活（FINDING §十"想要 X 票就在已有 X 芽的盆地加纪律"）；`T1B2-CL4(67)`/`ECO(21)`/`Z0P38(26)` 洗涤=兑现/龟壳/爆珠三向纠缠，**都要换盆地基重训**（第二 T1B2 须保 bigT/taunt/transfer/railgun 四票、逐票 whatif）。

## 三、Wave 4 已做
`rebuild-version-projections`（1.8×703/2.0×586 独立自证）+ 全库只读三账（全绿）+ **仓外隔离 111 件**（计划点名家族，git grep 零引用核对，`cleanup-2026-12-31/`，未物理删）。**注意：计划里 `proj-tsne.mjs` 那步是死路（无活消费者）**。

## 四、操作教训三条（详见 FINDING/记忆）
- 链 ⑨ 硬闸"清单变而戳不变"两次生效——**先抬 index.html 戳再 bundle**（顺序：抬戳→bundle→probe→rebuild→ladder）。
- 后台任务"failed 且日志不存在" ⇒ 查链首之前的 cp/git-add 前置（CSDG 首启 128 教训：臂落 `scratch/arms/`，不是 w1-screen）。
- 凡带时刻的账，落笔前 `date`（本班初记快 1.5h，已按提交时间戳全线修正）。

---

## 五、白班更新（2026-12-31 12:20 · `v2.4.44 / epirus323`）
- 终态：**`v2.4.44 / epirus323 / poolSig=3e625dfe4b18 / fx-pool1229a / 24=hard12/soft12 / invited=0 / SUPPORT_PRIOR=0`**。
- **已落地**：
  1. **正式关闭部署层全息注入 `SUPPORT_PRIOR=2→0`**：补齐 `5P long` 24 枚配对（`sp-pair-1231-long.json`：`max|Δdraw|=0.0pt`、`max|Δ1st|=1.1pt`、`max|Δholo%|=0.6pt`）、头部 10 枚 `promote --dry --support=0`（`9/10` 为 `0.0–0.1/g`、`draw=0%`）与真池 `probe-pool --support=0 vs 2`；同步 `js/ui/ui.js`、`tools/probe-pool.mjs`、`tools/promote-champion.mjs`、`D236`（真 Chrome 回读 `RESULT 0` 绿）。
  2. **攻破 `T1B2-CL4` 盆地换入 `EL24-50[soft]`**（`0.50*EL2 + 0.50*EL4`，`wid=dce675f1c920aaa3`，配方保留 `stratified` + `dmgW=0.14 / pierceW=0.14 / lamC=0.12 / lamF=0.22 / payoffW=0.04`）：`holo 67@-9.0% → 35@0.0%`（`real=1@-100%`），**严格 `<0` `negHolo` `197 → 130`（`-67`，较 `807` 累降 `-83.9%`）**；四关全绿（`promote --dry --support=0 EXIT=0`、`2P 80g 97.38%/min 61.25%`、`human-seat 10/12=0.0%`、canonical `24/24`、`ΔOK=0`）；`rebuild-map 106/106`、`diff-ladder full 16/16 ≥4.06σ`（`4.06σ–31.99σ`）。
  3. **卫生修复**：隔离误跟踪 `scratch/w1-screen/EH-F65.bak` 至仓外并修复 `README.md` 反引号闭合。
- **待发下一发 `v2.4.45 / epirus324`（现货已就绪）**：
  - `scratch/arms/AP4V-80.bak`（`0.80*AR13F-BT-P4 + 0.20*V3-AR13F`）：`bigT 39@82.1% / miniT 61@0.377 / mine 135@40% / holo=2`、`promote --dry --support=0 EXIT=0`、`human-seat 12/12=0.0%`、`whatif` 替 `V3-AR13F` **`ΔOK=+1`（`soft:bigT 5→6/6` = SOFT 30/30！）**。
  - 因 `V3-AR13F` 为 `fx-pool1229a` 锚，需换锚 `fx-pool1231a` 并全池 24 枚重扫 Stage-1。
- **余下硬账**：`negHolo(<0)=130`（`TN-PRO3 34 / Z0P38 26 / ECO-CL-S50 21 / P4C-HF6 14 / EH-F65 11 / CSDG-H1 6`）、`hard` 缺口 5（`mine 1/3 | cannon 2/3 | miniT 2/3 | laserEye 2/3`）、克隆对 `MT-CM6-BT1↔MT-UP1=0.0058`。

---

## 六、午班更新（2026-12-31 13:10 · `v2.4.45 / epirus324` · **软带首次 `SOFT 30/30` 清零**）
- 终态：**`v2.4.45 / epirus324 / poolSig=5952e3d23e78 / fx-pool1231a / 24=hard12/soft12 / invited=0 / SUPPORT_PRIOR=0`**。
- **已落地**：`fixtures.tsv` 换锚 `fx-pool1229a → fx-pool1231a`（`V3-AR13F → AP4V-80`），全池 24 枚 Stage-1 重扫；`AP4V-80[soft]`（`wid=9f4e85f50554bc63`，`bigT 39@80.0% / miniT 60@0.383 / mine 132@38.6% / cannon 1499@65.6% / holo=3@0.0%`）四关全绿入池（`promote --dry --support=0 EXIT=0`、`2P 80g 98.87%/81.25%` 18/20 满分、canonical `24/24 seatKill=0`）。
- **覆盖汇总**：**`OK 55 / 缺口 6`（`hard OK 25 / short 6；soft OK 30 / short 0` 软带首次清零！）**；新锚下 `FS-TR-BT2 bigT` 由 `20` 微幅波动到 `17@94.1%`（差 3 手），`hard:bigT 5/6` 列入下轮顺手回补项。
- **余下账**：`negHolo(<0)=129`（`≤0` `181→148, -33`；`EL24-50` 在新锚转正 `+2.9%`），`hard` 6 缺口（`bigT 5/6 | mine 1/3 | cannon 2/3 | miniT 2/3 | laserEye 2/3`），克隆对 `MT-CM6-BT1↔MT-UP1=0.0058`。
- **验证**：`rebuild-map 106/106`、`bundle --prune` 24 分片、`diff-ladder full 16/16 ≥4.20σ`（`4.20σ–20.50σ`）。

---

## 七、午班续推（2026-12-31 14:15 · `v2.4.46 / epirus325` · **`OK 57 / 缺口 4`**）
- 终态：**`v2.4.46 / epirus325 / poolSig=e1d81d9a7a29 / fx-pool1231a / 24=hard12/soft12 / invited=0 / SUPPORT_PRIOR=0`**。
- **已落地**：`FS-TR-BT3[hard]` 替 `FS-TR-BT2`（`hard:bigT 5→6/6`、`2P 98.31%/83.75%`）、`P14-35[hard]` 替 `AR13F-H3-MT1`（`hard:miniT 2→3/3`、`mine 123@39%`、`cannon 1496@66.3%`、`holo 4@0%`、`2P 98.75%/82.50%`）、`HF68-50[hard]` 替 `P4C-HF6`（`holo 13→9, real=0`、`laserEye 29@82.8%`、`2P 96.81%/61.25%`）。
- **未入池留档**：`Z0P38-W1`（`holo 27→4`, `promote --dry EXIT=0`）因 canonical 人席 `seatKill=2` 被拦，仅作 `registry` 非池测量点。
- **终态账**：`OK 57 / 缺口 4`（`hard OK 27 / short 4`：`laserEye 2/3 | cannon 2/3 | mine 1/3`；`soft OK 30 / short 0`），`negHolo(<0)=123`（`≤0` `146`），`diff-ladder full 16/16 ≥5.56σ`（`5.56σ–21.09σ`），`rebuild-map 106/106`。
- **下轮待办**：① `Z0P38` 同盆融合（`ARM-Z0P38-V8 × Z0P38-W1`）降 `seatKill=0` 压 `holo`；② `MT-CM6-BT1 ↔ MT-UP1 (0.0057)` 克隆拆解（`MT-DIV2` 近似 JSD 已放大 2.8×，需守住 `mine+miniT`）；③ `P14-35 ↔ AP4V-80 (0.0002)` 与 `hard` 余下 4 缺口。

---

## 八、克隆拆解实测账与全息线正式收口（2026-12-31 15:30 · 池稳态仍为 `v2.4.46 / epirus325` `51165525`）
- **用户裁定**：全息浪费已降 **`-84.8%`（`807 → 123`）**，**本波结束后不再单独开全息洗涤线**。`Z0P38-W1`（`seatKill=2`）与 `ZW-35`（`holo 27→11`, `promote EXIT=0`, 但仍 `seatKill=2`）均未入池、不绕闸。
- **两对 `JSD<0.02` 已验证出精确拉开配方与卡点（全部现货留在 `scratch/arms/`，已将未入池的 `docs/artifacts/*.bak` 副本按 §24 隔离出仓，工作树已恢复洁净 `51165525`）**：
  1. **`P14-35 ↔ AP4V-80 (0.0002)`（已有 `2P 20/20` 底座 + `whatif=0` 底座）**：
     - **`P14-DIV3`**（`P14-35→DIV1→DIV2→DIV3`）：近似 `vsAP=0.0096`（**96×**！），`whatif ΔOK=0`（`hard:ring 6→7`），`promote --dry EXIT=0`，**canonical `seatKill=0`**；唯一卡 `2P` 三格（`breakdef 3% / tankline 13% / heavyfire 8%`）。
     - **`P14D-50`**（`0.50*P14-DIV3 + 0.50*P14-DIV4`）：`vsAP=0.0067`（**67×**），`holo 3@+16.7%`（转正！），`whatif ΔOK=0`，`promote EXIT=0`，`seatKill=0`；`2P` 三格大幅拉回至 `breakdef 20% / tankline 48% / heavyfire 46%`。
     - **`P14-DIV5`**（`P14D-50` + `2:multi@12` `breakdef/tankline/heavyfire`）：`2P 80g` 三格全拉满 **`100% / 100% / 100%`**（`16/20` 满分），仅 `beadburst 0%`。
     - **`P56-50`**（`0.50*P14-DIV5 + 0.50*P14-DIV6[含 beadburst]`）：**`2P 80g 20/20 gateOk: true`（`均 94.5% / 最差 55%`）**、`vsAP=0.0073`（**73×**）、`holo 2@+25%`、`bigT 24@56.7%`、`cannon 998@65%`、`ring 361@114.6%`、`sword 2621@56.7%`；仅差 **`mine 78@24.4%`（-0.6pt）** 与 **`miniT 158@0.158`**。
     - **下班直通配方（1–2 分钟）**：基于 `scratch/arms/P56-50.bak` 跑轻 `wastePen=0.08 + payoffW=0.18 + shapeKey=miniT:0.25` 并保留 `2:multi@6`（含 `breakdef/tankline/heavyfire/beadburst`），过 `2P` + `Stage-1` + `seatKill=0` 即可彻底消灭 `P14-35 ↔ AP4V-80`。
  2. **`MT-CM6-BT1 ↔ MT-UP1 (0.0057)`（已有 `vsUP=0.0937` 49× 全票现货）**：
     - **`BTCM-77`**（`0.77*BTCS-MT1 + 0.23*BTCS-MT2`，源于 `MT-CM6-BT1 × FS-CS7-MT2`）：**`vsUP=0.0937`（49×！）**、**`holo=0`**、`bigT 563@61.0%`（`soft:bigT 6→7`）、`miniT 245@0.302`、`mine 138@25.2%`、`railgun 27@85.2%`、`ring 2209@176.1%`、`sword 2971@57.2%`、`whatif ΔOK=0`、`promote --dry EXIT=0`；**唯一卡 canonical 人席 `seatKill=1`**（几乎全格 `0–1.5%`，仅 `重火力+反弹 37.5–55.5% / long 攒钱+反弹 48.5–50%` 偏高）。
     - **下班直通配方**：对 `BTCM-77` 跑 `heavyfire + deepsaver + reflectspam` 混合桌 + `defTax=0.03` + `shapeKey=miniT:0.25`（保留 `railgun/mine/miniT`），压平 `重火力+反弹` 即可一次打掉 `MT-CM6-BT1 ↔ MT-UP1` 且稳守 **`SOFT 30/30`**。
  3. **余下 `hard` 4 缺口**：`laserEye 2/3 | cannon 2/3 | mine 1/3`（门槛：`cannon scaledEff≥62.5%`, `mine triggerRate≥25%`, `laserEye effectRate≥50%`）。

---

## 九、晚班收口（2026-12-31 19:30 · `v2.4.47 / epirus326` · **`JSD<0.02` 克隆 `2 → 0` 清零**）
- 终态：**`v2.4.47 / epirus326 / poolSig=085451be02ef / fx-pool1231a / 24=hard12/soft12 / invited=0 / SUPPORT_PRIOR=0`**。
- **已落地（`pool-batch-swap` 全链，零绕闸）**：
  1. **`GMS-78[hard]`** 替 `P14-35`（经 `PD3P-65` 中间站再收口；`0.78×G2D-MP1 + 0.22×P14-SW1`，`wid=6907a86d3b9fcbdd`）：`vs AP4V-80 JSD=0.0210`（**105×**），**`holo=0/0`**（`≤0` `146→142`），稳保 `hard:mine 1/3` 独票（`stage1.closure.mine 67@40.3%`）及 `bigT 31@64.5% / miniT 63@87.3% / cannon 399@92.0% / sword 1038@93.9%`；`unified arR 28.5→42.6`、`2P 80g 96.63%/78.75%`、`promote --dry --support=0 EXIT=0`、canonical `seatKill=0`。
  2. **`M4U-55[soft]`** 替 `MT-UP1`（`0.55×MT-U4 + 0.45×MT-UP1`，`wid=a99ae99978c36a2b`）：`vs MT-CM6-BT1 JSD=0.0236`（**4.1×**），保住 `MT-CM6-BT1`（`soft:mine`/`soft:miniT`/`holo=0`）与 `soft:holo 1/1`（`11@95.5% / 7@-50%`），`bigT 127@64.6% / miniT 44@68.2% / railgun 44@100%`；`unified arR=37.0`、`2P 80g 98.81%/80.00%`、`promote --dry --support=0 EXIT=0`、canonical `seatKill=0`。
- **关键方法学复盘（下班勿重踩）**：
  - **`ring` 诱发地雷泛滥**：在 `P14-35` 推 `ring` 会印出过量免费 EP 倾倒进 `mine`（即使无 `mine` shapeKey 与开 `wastePen=0.20`）；改走去 `ring` + 复启用既有配方 `--minePen=0.40` + 被动/主动混合池（`CHANGELOG.md:233`），一次性将 `mine` 压回健康有效区间（`PD3P-65: 1370 → GMS-78` 健康独票）。
  - **`BTCM-*` 整条线弃用**：`BTCM-77`、`BTCM-2P5`、`BTCM-HS1/2` 均在 `long 攒钱+反弹` / `long 重火力+反弹` 输 `41.7%–60.0%`（即使补训 `5:long` PPO），改由 `MT-UP1` 侧直发散（`MT-U4 → M4U-55`）一次过关。
  - **克隆判断只信 `pool-behavior-distance.mjs` 真 JSD**（`stage1.closure[键].uses` log2 基），不信 `totalUses` 近似估算。
- **失败/中间地标已补入图（均未入池、留档对照）**：`PD3P-65`、`BTCM-2P5`、`BTCM-77`、`P14-DIV3`、`ZW-35`（加既有 `Z0P38-W1` 共 6 枚），`unified.tsv` 升至 **`1304` 行**。
- **终态账**：**`JSD<0.02 = 0` 对**（`<0.05` 共 8 对 / 276 对）；**`OK 57 / 缺口 4`**（`SOFT 30/30` 零缺口）；`negHolo(<0)=123`（`≤0=142`）；`arR` 中位 `hard 71.5 / soft 38.4`（`gapR=33.1pt`）；`bundle --prune` 24 分片（`6,946 KB`）；`diff-ladder full 16/16 ≥3.40σ`（`3.40σ–21.00σ`，最窄 `pool:multi hard→reg 2.70±0.79`）。
- **下一主目标**：集中攻克**最后 4 个 `hard` 技能缺口**：`laserEye 2/3 | cannon 2/3 | mine 1/3`（不再单开全息洗涤线，保持 `24 = hard 12 / soft 12`）。
