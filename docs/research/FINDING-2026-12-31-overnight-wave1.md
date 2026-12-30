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

## 四、Wave 4 只读审计段（00:5x）

- `audit-register-coverage` 全绿（fp 账 151 枚、无 fp 欠账 0）；`check-lineage` OK（586 行、池 24/24 ts 钟域与 META 同瞬时）。
- `map-audit`：结构全过；两项"数据缺口"均为**已归档既有账**——registry 22 枚路径不在盘（11-19 清理件，池成员 0 枚，见 `docs/ARTIFACT-LOSS-1119.md`）+ 148 枚 quarantine 恢复件 sha256 与字节不符（wid 一致⇒权重等价，同文书）。非本班新增，不动。
- **池卫生新账（本段唯一发现）**：现役 24 枚行为距离里 **`MT-CM6-BT1 ↔ MT-UP1 = 0.0058`** 低于近重复闸 0.02（12-08"母女同桌"同族残留，MT 家族内部）；次对 `AR13F-H3-MT1 ↔ V3-AR13F = 0.0174`（跨带血亲，危害低）。**本班不摘**：`MT-UP1` 持 `soft:holo` 独票不可动，摘 `BT1` 需一枚更远亲且保 `railgun41/miniT25/mine30` 票面的替代件（BT7 与 BT1 同盆地，不达标）。白班若换血：从 `MT-UP1` 的 NN 视角看候选必须 >0.02。
- 待跑：全库 `proj-tsne` + `rebuild-version-projections`（长耗时，W3 结束后串行）；`scratch/arms` 过期件仓外隔离（对账 registry 后）。

## 五、Wave 3 判词：`SUPPORT_PRIOR=0 vs 2` 全池配对审计（`sp-pair-1231.mjs`，同 seed 77000，eval-5p 24 局/组合，jobs=3）

- **结论：可关。** 24 枚池包全部四指标零显著差：**holo 出手占比 Δ 最大 <0.2pt**（无一枚 >2pt 线）、**1st Δ ≤1pt**、平局率与"被弹回/局"逐枚几乎同值。与 `probe-support-prior` 九腿账一致（§E644"桌上没有长招生态，先验大部分时间无事可做"——谓词挑得到的仅 10/2445 手）。
- **执行边界（按计划书 §三.W3 原文，不越权）**：`js/ui/ui.js:21` 的 `Trainer.setSupportPrior(2)` 属**面向玩家的现网部署口径**，且 `exam4n-arena-page` 系页面门禁联动账挂在旧档——本班只交数据与清单，**不改 ui.js**。
- **一键改动清单（用户点头即生效）**：
  1. `js/ui/ui.js:21` 附近：`setSupportPrior(2)` → `setSupportPrior(0)`（或整段移除并保留函数存在性守卫）；
  2. `tools/gates/ui-contract.mjs` 若有"先验已开"断言需同步换口径（grep `setSupportPrior`）；
  3. CHANGELOG 记"页面先验换尺"一句，历史 `exam4n-arena-page` 读数加 vintage 注（不回改）；
  4. 重跑定向腿 `ui-contract + meta-repo + ship-feas` 即可，无需全库重测（本审计已证 24 枚零敏感）。

## 六、soft:bigT 第 6 票：五条路一夜全闭（00:5x–01:1x）

| 路 | 件 | 死因 |
|---|---|---|
| BT1 原位加剂量 | `MT-CM6-BT6/7/8`（照方 3000/4800 + BT7 续 4800） | 剂量曲线 **10→11→16→22**（末档达标）**但 miniT 兑现 0.115/mine 7.7 塌票**，whatif **ΔOK −1**（`soft:miniT OK→short`）——BT2/3 同病第三次 |
| MR-HL-R1 提效率（477 手@49.5 只差 0.5pt） | `MR-BT60`/`MR-F656`（×LEW-CR17/×EH-F65 t=0.6） | **融合塌并集 13/30、10/30**（JS 0.0008/0.013）——"行为对立父本毁优侧"第三次同形（BB70 为第二次）；R1 只可作教师不可作融合父 |
| 注入面（supfit-gd R1220 同款，teacher2=LEW-CR17@bigT + rareOnly 0.5） | `AR13F-BT1` | **bigT cov=0**——transfer 注入三度可复现，bigT 不行：**bigT 不在 payoffW 名单**（§151 输入面墙），rareOnly 只收标签不造先验；AR13F 其余票全保（并集 22/30） |
| 新软载体 | — | 今晚未开（剩 4.5h 优先 hard:miniT——miniT 在 payoffW 名单，同剂量必可动） |

**账**：`soft:bigT 5/6` 缺口保留；FINDING §二.2 的"payoffW 名单"墙在 bigT 上再获三例。转攻 `hard:miniT`（`AR13F-MT5` 在飞：up=AR13F-H3-MT1，payoffW 0.22 + unlock=miniT@0.06 + 零 wastePen 零 holoPen，避开 MT4 的 immune 证伪路）。

## 七、hard:miniT 第 3 票攻坚（01:0x–01:2x，MT5→MT8 四臂）

**票面底数（本段现查）**：`hard:miniT 2/3` 的两票主 = **P4C-HF4（31@0.516）+ ECO-CL-S50（67@0.343）**——AR13F-H3-MT1 自己那 44@0.227 **从来不是票**。所以第 3 票 = 任意非票主 hard 成员补 `≥20 手 @ ≥0.30`。

| 臂 | 配方 | miniT | 代价 | 判定 |
|---|---|---|---|---|
| MT5 | MT1 续训 `unlock=miniT@0.06` + payoffW .22，零 wastePen | 54 手但 **0.13** | **兑现被稀释**（0.227→0.13） | unlock 只扩菜单第二证（首证 12-20 激光眼） |
| MT6 | supfit-gd R1220 同款，teacher2=BT1@miniT rareFrac .5 | **170@0.229** 剂量打开 | 兑现不动 + **bigT cov=0**（rareOnly 抢标签预算） | 注入开剂量不条件化（与 §六 AR13F-BT1 同形） |
| MT7 | MT6 续 `wastePen=.08` | **235@0.383 过线** | **bigT 票没了** + 2P 成片落后 3 格（reflectmix/reflecttank…全是反弹格） | 一步过线但两处拆账 |
| MT7F | 母子融合 MT7×MT1 t=.55 | 114@**1.009** 翻倍 | **mine 21.4/ring/bigT(12@53) 三票全拆** | 母子同谱也挡不住标签预算挤占 |
| MT8 | MT1 直训 `shapeKey=miniT:0.22` + `wastePen=.08` + payoffW .22 温和 lr | 在飞 | 目标=不动 bigT/mine/ring 直上 20@0.30 | 本班最后一手 |

**机制合账**：miniT 兑现走"花珠纪律"（wastePen 通道，BT1 谱系三度证实）；**剂量竞争是零和的**——`rareOnly` 与 `shapeKey` 都会从别的键抽出手数预算，"补第 N 票"与"保既有的票"在同一枚上天然打架。若 MT8 再不成，hard:miniT 留给白班做"票主以外第三成员"的新盆地基（候选 ARM-LES2-S60/SW-HP12-P1，都非票主）。

**MT8 终判（01:2x）**：`shapeKey=miniT:0.22 + wastePen=.08` 温和直训——miniT **57@0.228**（剂量与兑现都没上去），且 **mine 51@19.6 与 bigT 38@37.9 双双跌破票线**（母本 MT1 是 30.6/51.6 双票主）——若强推不仅补不到第 3 票，还倒贴 2 票。**四臂全灭，hard:miniT 挂白班**：唯一未穷尽方向 = "票主以外第三成员"从新盆地基（ARM-LES2-S60 / SW-HP12-P1，均非票主且可训）做 miniT 定向，避免 MT1 的"补票即拆票"零和。

**ZPF 线终账（01:5x）**：第四迭代 `ZPF66D`（MT 教训后改默认分层桌 + `wastePen=0.06`）2P **guardgun 1.25% / beadburst 17.5%** 双格崩——比 66C 更差。五臂（66/66B/66C/66D/BB70）全灭，`ARM-Z0P38-V8` 的 negHolo 26 与 railgun 第 7 票**今晚无解**：ZPF 盆地"高穿反主动面"与"多基准 2P 稳健"结构性互斥，白班若再碰需换盆地基而非换剂量。

## 八、T1B2 盆地洗涤六臂全灭（02:0x 终账）

`67` 是现役最大单包 negHolo。累计六臂：`CL5`（砍 payoffW→railgun 饿死 + G4[multi] 无一可破）、`CL6/CL6F/TCL42/TCL35`（12-30 晚班账：卡 G4[long] 激光剑连刺 ~70/60%）、`SW1`（G4[multi] 66.7 + railgun 掉 7）、**本班 `CL9`**（holoPen .40 + wastePen .10 + payoffW .10 保剂量——holo 67→55 有效、railgun 17 手由 7→6 余量吸收、白得 laserEye 第 5 票，**但 charge/laserEye 4557 手把 G4[multi] 顶成"无一可破"（最克仅 86% 基线 21%）**）。

**机制合账**：该盆地的全息行为与"charge→laserEye 龟壳"共生——压 holo 必抬 charge 面，G4 两翼（multi 无一可破 / long 激光剑）双向封死。**盆地级结论：T1B2 的 67 不换盆地基不可洗**；替代路线=白班以 CL4 票面（bigT/taunt/transfer/railgun 四票，需逐一保票的 whatif）从更广场地重训一枚"第二 T1B2"再换。挂账 `negHolo 229` 内 T1B2 占 24%。

## 九、ECO-CL-S50（21）洗涤六臂全记录（03:0x–03:5x）与 E 闸新账

| 臂 | 配方 | holo | miniT | promote | 判定 |
|---|---|---|---|---|---|
| ECO-HF1 | holoPen .30 payoffW .14 | 21→**10** ✓ | 45@**0.40** ✓ | **红：E 摆架势 75%>60** | 洗涤最强但龟壳化 |
| ECO-HF2 | holoPen .18 payoffW .16 | →13 ✓ | 59@0.254 ✗ | **0 过** | E 安全但兑现塌 |
| ECO-HF3 | HF2×HF1 t=.45 融合 | 12 | 52@0.346 ✓ | **红：E 75%**（继承 HF1） | 融合救不了 E 闸 |
| ECO-HF4 | HF2 回灌 shapeKey miniT .22+wastePen .06 | 13 | 49@0.245 ✗ | 0 | 回灌在 ECO 盆地不发芽 |
| ECO-S1 | CL1 原档（holoPen .14 + wastePen .04） | 14 | 59@0.237 ✗ | **红：G4[multi] 无一可破** | 最温和档也塌兑现 |

**新闸账（E）**：`E 无威胁摆架势` 与 **holoPen 强度同向**（0.30/融合必塌 75%，0.18 安全）——全息洗涤存在 **E 闸天花板**，P4C 系能连洗三轮（0.09→0.14→0.34+0.45 混合档）是因为它底子进攻面厚。**盆地判决（第三条）**：ECO 的 holo21 与 miniT 兑现 0.343 **共生**（任何 holoPen≥0.14 的续训把兑现拉到 ≤0.254），且 ECO 是 hard:miniT 仅有的两票主之一——**不换盆不可洗**；若将来第 3 票主补上（ARM-LES2/SW-HP12 路线），ECO 降为普通件再洗才安全。

## 十、hard:laserEye 第 3 票首发判死（03:5x）+ 本班总账

- `FSTR-LE1`（up=FS-TR-BT2，payoffW .18 + wastePen .04，3000 局）：**laserEye cov=0**——0.8×payoffW 的按次奖在 BT2 盆地完全发不出芽（charge 结构不同源），且 **transfer 从 41.7→38.1 跌破票线**（拆票副证）。 ⇒ W2-3 三个目标（laserEye/miniT/mine）全部撞"盆地互斥"墙：本班 13 臂唯一成功模式 = **同型回灌**（P4C HF5→HF6），跨型教学（laserEye←BT2、bigT←AR13F、miniT←ECO）零成活。**方向账：想要 X 票就在已有 X 芽的盆地加纪律，别指望换键**。
- **本班总账**：三连发 v2.4.41/42/43（EH-F65/CSDG-H1/P4C-HF6），`negHolo 243→213（−12.3%）`，`OK 55/缺口 6` 维持零退化；W3 SUPPORT_PRIOR 判"可关"（清单 §五）；W4 全库重算+111 件仓外隔离；计划复核抓到 5 处硬错（起点账 227、railgun↔payoffW 互斥、BT1 漏 wastePen、proj-tsne 死路、MR 融合禁父），全部落账。**白班三拍板**：先验关档、克隆对换血、三个"盆地锁"格的换盆重训立项。

## 十一、收口巡检臂（04:4x）

- `BTAR-CN1`（BT-AR15-S30 + payoffW .20 补 cannon 剂量）：cannon 12→**17 仍不足 20**、效率保 62.5，但 **bigT 48.2 跌破自己票线**（该件是 hard:bigT 票主）——低垂果摘取也遵守"预算零和"。**第二形态补账**：拆票既发生在 shapeKey/rareOnly（标签预算），也发生在 **payoffW 抬档**（奖励预算向别键倾斜）⇒ 加剂量臂必须同带"回灌纪律"（wastePen/shapeKey 护旧票），下次试 `payoffW↑ + shapeKey=bigT 护票` 组合。
- `FS-TR-BT2` 教训同型（LE1 抬 payoffW 拆 transfer）。**今夜第 14 臂，判发板收线**。

**终账**：v2.4.41/42/43 三发、`negHolo 243→213`、覆盖缺口 6→6 零退化、W3/W4 全收、111 件隔离、14 臂全记账（成功 3、判死 11、五处计划硬修正）。CI 全绿至 `d2105b9d`。

**CN2 追加判词（05:2x，第 15 臂=末臂）**：`shapeKey=bigT:0.18` 护盾只改剂量不改兑现（bigT 102@43.1 仍破线）、cannon 顶到 **18**（12→17→18 强亚线性）——BT-AR15 盆地 cannon 芽的天花板低于票线。**第三形态：芽位 dose 上限由盆地决定，payoffW 与局数都推不穿 ⇒ hard:cannon 第 3 票也归"换盆重训"清单**。今晚 15 臂：3 发入池、12 判死、形态账三条（标签预算零和 / payoffW 倾斜拆票 / 盆地 dose 天花板）。收线。
