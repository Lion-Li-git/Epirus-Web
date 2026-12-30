# FINDING · 2026-12-31 夜班（Wave 1 执行账：EH-F65 入池 ‖ 计划三处硬修正 ‖ railgun-payoffW 互斥与爆珠桌根因）

> 基线 `b7bbb80e`（v2.4.40），本班第 1 批换池 = **EH-F65[soft] 替 ARM-EFF3-V6[soft]**（`epirus320` / v2.4.41）。硬约束全程：零 `--invite/--seat/--arena=0`、定向门、删除仓外隔离。

## 一、计划账的三处现场修正（`PLAN-2026-12-30-overnight.md`）

1. **negHolo 起点不是 227 而是 243**（`git show HEAD` 现算，明细 15 枚：`T1B2-CL4 67 ‖ TN-PRO3 34 ‖ P4C-HF4 30 ‖ Z0P38 26 ‖ ECO-CL-S50 21 ‖ EFF3-V6 17 ‖ FS-TR-BT2 15 ‖ CS-DG 14 ‖ 零星 18`——计划"零星尾数"漏了 FS-TR-BT2 15）。⇒ 计划"Wave 1 后 ≤130"的算术基础（227−110）不成立；EH-F65 入池实测 **243→237（−6）**。剩余大头的现实路径只剩 `T1B2-CL4(67)` 与 `Z0P38(26)`。
2. **§二.1 根因在 railgun 上不成立（CL5 实锤）**：`shapeKey=railgun:0.25` 的按次效率奖走 **payoffW 标度**——把 payoffW 从 0.14 压到 0.03 断虹吸的同一步，把 railgun 剂量直接饿死（`T1B2-CL5` railgun cov=0、66→32 也没洗够、charge/laserEye 反爆量、G4[multi] 变"无一可破"promote 红）。⇒ **"砍 payoffW + shapeKey 保电珠"两个处方互斥**，W1-3 若走必须 `payoffW≥0.10` 或另找 railgun 奖励通道；soft:railgun 余量票（F65 入池后 7→8 用/6→7 效）只免掉"掉票破闸"，不给 G4 免死。
3. **爆珠墙是打法面不是桌剂量面（ZPF 三迭代）**：`ZPF66`（桌含 1 槽 beadburst）2P `beadburst=26.3%` → `ZPF66B`（续训 600 局）恶化到 `11.3%` → `ZPF66C`（**把 beadburst 从对手桌整个删掉**）仍 `45%`——练不练它都塌。`dmgW/pierceW` 抬高的"主动卡+零花珠"打法被爆珠桌结构性克制；`ZPF-BB70`（与爆珠专家 V3-D1221-EFF3 融合 t=0.7）**并集崩到 8/30**（12-25"行为对立两父融合毁优侧"再复现）。⇒ W1-1 三次迭代未过 2P 绝对闸，**本班弃单**；Z0P38 替身需要"主动面不牺牲爆珠应对"的新配方骨架（候选方向：`beadSpendW` 引导花珠 + 保留 gun 先验，白班评估）。

## 二、EH-F65 入池账（Wave 1 唯一收成）

- 出身：`pack-fuse(EFF3-HF1 × EFF3-HF2, t=0.65)` **零训练现货**（计划 Step A 直接命中；t=0.35/0.65 两组都好，取 0.65＝HF1 主导面 railgun 剂量最高）。
- 四关：promote --dry **0 阻断**（场A 22.6% ‖ G(multi) 7.52 / G(long) 7.88 ‖ 墙 12.55/局 ‖ 穿墙 251）‖ 2P `--pack=` 外部模式 **98.25%/最差 70.00%、入池闸 PASS（无结构零、成片落后 0）** ‖ canonical 人席增量 24 枚 **0 新件未过、0 旧包漂移**，EH-F65 自身 killTotal=0（multi@90210 六格 0/0/1/0）‖ ④c whatif **ΔOK 0**（`soft:railgun 6→7 效` 余量扩大、`soft:holo 1→1` 保住）。
- 票面：`bigT 44@84% / cannon 133 / railgun 27@100% / tank / ring`；holo 11（script7+real4，对基线 -28.6%/-100%）。
- 链 ⑨ 被 bundle"内容变戳不变"硬闸拦停一次（--ver 给了 320 而 index.html 还是 319——工具的自锁按设计工作），抬戳后手工续跑；⑦b 覆盖对比 base=HEAD **ΔOK 0/Δshort 0**。

## 三、Wave 2 执行账（00:0x–00:4x）

- **W2-2 `CN-CAN4` 现货路线判死**：以 F65 换后名册做 9 组枚举（可摘 hard = AR13F-H3-MT1/ARM-LES2-S60/BT-AR15-S30/ECO-CL-S50/FS-TR-BT2/P4C-HF4/SW-HP12-P1，锚与独票除外）——**全部 ΔOK −1 至 −6**（`hard:sword/bigT/tank/railgun/armor` 翻 short）。CN-CAN4 并集仅 15/30，票面撑不起任何被摘件的票位。现货替代路线关闭。
- **W2-2 自强化路线 `ECO-CL-C1`**（ECO-CL-S50 + `shapeKey=cannon3:0.35` + payoffW 0.16，3600 局）：holo 21→15 ✓、railgun/miniT/ring 票全保，但 **cannon cov=0 没学上**（cannon3 变体在 ECO 盆地不发芽，与 §150.11"低频键补不回"同族），且 **G4[multi] 无一可破**（最克仅 81% 基线断档）⇒ promote 红，弃。⇒ `hard:cannon` 第 3 票今晚两条路全黑，剩"新训 cannon 专臂"（多小时）留给白班。
- **W2-1 `soft:bigT` 清零未成**：BT1 真方含 `wastePen=0.08`（计划文书漏写——BT5 省掉它 bigT 直接 cov 0，§二.2 的 payoffW 名单账之外再加一条：**bigT/cannon 类按次奖走"花珠通道"**，`wastePen` 是开关）。BT6（3000 局照方）bigT=11、BT7（4800 局照方）bigT=16——**剂量=局数×权重的亚线性曲线**，BT1 当时 4→10 也用了 4800 局；10→20 段可能需要双倍预算或 `shapeW` 通道。BT6/7 未跑 2P（已知剂量不达标即停，§训练空转早停账）。
- **Wave 3 预备**：`probe-support-prior` 九腿全绿（120 局×6 趟）；配对审计脚本 `sp-pair-1231.mjs` 已冒烟（EH-F65：1st 20→20%、平局 0→0、holo 2→2——页面档对裸包无差），全池 24 枚跑批在 v2.4.41 提交后启动。
