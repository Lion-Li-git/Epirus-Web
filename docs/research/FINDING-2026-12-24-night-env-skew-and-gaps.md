# FINDING · 2026-12-24 夜班：三条口径的账（偏斜普查 ‖ 净化机会分母 ‖ 母女否决）+ 图的 g2 欠账修补

> 基线：`v2.4.14 / epirus294 / fx-pool1224a / 7da4f9a6`，池 26=13/13。计划=本夜 `PLAN-2026-12-24-night.md`（§九复核 Gemini patch、§十用户三条口径）。
> 用户 23:25/23:5x 三条：①环境对策技能（净化/避雷针）训练与测试都要给足对应环境（贴符咒的对手），"身上没有东西本来就不能净化"；②不追绝对强度（尤其简单带），只补缺陷；③每键带间分布不许偏斜——transfer/laserEye 明显偏软带，硬带许多空贴。

## 一、LOO 与独票图（`loo-votes-1224.txt`，26 枚现读）

- 两带**没有任何"摘掉即跌破门槛"的键**——破门约束只剩 ⑦b ΔOK、Z0 相对 seatKill、去重/多样性。
- 独票地图：hard＝AR2(miniT)/CMBS(taunt·transfer·rod)/CS-DG(dualGun·mirror)/LES-P2(laserEye)/HP12(holo)；soft＝CMB15(rod)/D1M1F(holo)，其余 11 枚零独票。hard:transfer 有效票全场只有 CMBS 一枚（用户偏斜指认属实：hard 1 vs soft 6，laserEye 1 vs 4）。

## 二、空贴账（`band-skew-1224.md`）

hard 5 枚 100% 孤咒（贴了从不引爆）：AR2/CS-DG/HP12/MX8R2/PRO2；另 DUAL2 贴 37 爆 10。它们的 `firestormOk=0`——**从没长出天火出口**，按 §161 后验 credit 造不出出口，训练面补不动；soft 侧同样形状只有 EFF3/P4CH 小剂量。健康对照：D1F1(524/412)、LES-P2(672/474)、AR15F、BEAM、LEW-P1、P18HP。
**处置**：记底账不开臂（§15 不重证"credit 造出口已死"）；若要天火闭环臂，母本必须已有 firestorm 出口（D1F1/LES-P2 血统），另排。

## 三、净化机会分母（`purify-opp-LEWP1.txt` ‖ 用户口径一的直接验收）

| 桌型 | 窗口/局 | 选净化率 | 平均清场 n |
|---|---|---|---|
| react1（cursestorm+heavyfire+prototransfer+gunspam） | 0.57 | **19/23=83%** | 1.00 |
| react2 | 0.47 | 16/19=84% | 1.00 |
| 4×cursestorm | 0.28 | 7/11=64% | 1.86 |
| 无咒桌（对照） | 0.00 | 0/0 | — |

- LEW-P1 **不弃窗口**（74–83% 取用）——"会用低"是机会分母小，不是策略拒绝。
- 无咒桌 0 窗口/0 出手自证 v1.5.199 菜单闸门在位（`hasPurgeable`，evo.js:604/636）。
- 反应族在考卷只有 ~5 格 ×10 局，窗口率 ~0.5/局 ⇒ **整卷 purify 窗口上限 ≈20±，正卡在 `uses≥20` 剂量线上**：现行夹具下 soft:purify 有效票是"够线边缘的门"，即使满取也用不满考卷。**这是考卷侧环境没给足**——修法（反应族加咒桌格数/加剂量=夹具换代 `fx-pool1225a`）属在册判据面，§10 先提案：〔待用户点头〕。

## 四、PU-C 单变量臂：训练面给环境是**阴性**（§18 镜像=C12-22 PUR4）

同母本 `DIV-LEW-P1.bak` 同 seed=20261604 同配方，唯一改动 `--ecoMix=0.4 --ecoPreset=curseChaos`（12-22 PUR4 的 arenaPool 里其实已有 cursestorm×2/18 席——"给过一点≈没给"）。Stage-1 同代对照（`cand-screen/*.json` + 现役 `V3-DIV-LEW-P1.json`）：

| 件 | purify cov/uses | 空净化(zeroCurse) | cursesCleared | 备注 |
|---|---|---|---|---|
| DIV-LEW-P1（v2 母本） | 1/5 | 5/5 | 0 | 全是清 cooldown 的空净化 |
| V3-PUR4（12-22 无咒桌臂） | 0/1 | 1 | 0 | 训练反而丢掉 |
| **V3-PUC1224（本夜咒桌臂）** | **0/0** | 0 | 0 | **给足训练环境也没练出来** |
| V3-DIV-LEW-P1（现役，蒸馏血统） | 2/15 | 1 | 21（heal 7） | 全池唯一真净化者 |

**判词**：purify 载体的出生方式是**蒸馏/教师注入**，不是 PPO+探索概率——`--unlock` 语义本就"只在探索期留手，不改收敛策略"（ppo-train:569 在册警告），curseChaos@0.4 把训练 payoff 命中 7→13 也救不了收敛。按 §155.5（不设覆盖目标、不因数字低开臂）**本线今晨收口**，不再投 PPO 臂；若将来要 hard 载体，走 `supfit-gd --teacher2=pack:<LEW-P1>` 的教师注入腿，且先拿考卷侧加环境（§三提案）过闸——否则量的是"窗口上限"而不是行为。

## 五、TR-I 注入臂：机制阳性，入池否决（预注册四条判据 ②③ 未齐 ⇒ 只留档）

`supfit-gd` 双教师注入（母本 `V3-AR15F` ← 教师 `V3-CMBS`，`--teacher2keys=transfer --rareOnly=transfer --rareFrac=0.5`，R1220 六臂同剂量，seed=20263001）＋ 同 seed 无教师镜像 `V3-TR01225`：

| 件 | transfer | 有效票集 | 备注 |
|---|---|---|---|
| 母 AR15F（在池） | cov0/uses0 | sword,snipe,railgun,tank,proto | |
| **V3-TRI1225** | **cov73/uses949/rate44.2 ⇒ 过线** | transfer,sword,snipe,tank | **并集 20/30**（母 15） |
| V3-TR01225（镜像） | cov0/uses0 | sword,snipe,tank | railgun/proto 同样掉 ⇒ 亏损在蒸馏面本身，非 CMBS 教师 |

- **判据① 达成**：注入面造出 hard transfer 载体，镜像同 seed 零出手——`rareOnly`+专科教师的因果干净（§18 对照）。
- **判据② 破裂**：母本 railgun/proto 两票被 120-step 自蒸馏磨掉（镜像同损）。whatif 判 `AR15F→TR-I` **ΔOK=−1**：`hard:proto 4→3` 恰好翻 OK→short——本池 proto 只剩 4 张有效票，AR15F 握第四张。
- **处置**：TR-I **留档不入池**（`cand-screen/V3-TRI1225.json`，权重在 `docs/artifacts/`）。下一腿方向（未预注册，留给白班/下夜）：多教师保护再注（`--teacher3=pack:<proto载体>` 或 `shapeTeachers`），或换 proto 票厚一点的母本；**先跑 whatif 再开臂**（工具已进链 ④c）。
- **TR-II（00:4x 追加，判据同 TR-I）**：`V3-TR21225.bak` = TR-I 同参 + `--teacher3=pack:V3-AR2.bak --teacher3keys=proto,railgun`（seed=20263002）。transfer 保持过线（cov84/uses810/rate45.8）、**railgun 救回 78.4 过线**（教师3 对"行为已存在"的键有效），但 **proto 滥用不兑现**（uses1144、rate 5 < 30）⇒ whatif 仍判 **ΔOK=−1**（`hard:proto 4→3` 翻格，与 TR-I 同墙）。**线收口判词**：注入造 transfer 载体三次复现成立；入池被「hard proto 只剩 4 张有效票」锁死——解锁需要**第五枚非母女 hard proto 载体**（重扫 8 件里没有：AR3 场A 阻断、M4=AR2 0.0057 母女）或把 TR-II 的 proto 兑现率推过 30 的续训（新机制臂，留白班评估）。两件均留档不入池。
- 顺带产出量具：`tools/pool-swap-whatif.mjs`（同尺预测翻转格+偏斜点名，ΔOK<0 exit 3）+ 接进 `pool-batch-swap` ④c（仅增量模式；`--allow-coverage-drop` 连它一起绕）。该工具当场抓出旧 `roster-whatif` 漏判的 `AR14F→hard` 真因：**破的是 hard:armor/firestorm 覆盖格（4→3<需4），不是母女**——LOO 没抓到是因为摘带后门槛随 n=12 降，换人带宽不变，两问不同。

## 五之二、候选名单的母女否决与 Wave B 执行账

8 枚重扫（同代 `fx-pool1224a`）后按离池 jsDiv 裁决：AR14F=P4CH **0.0053**、AR12=AR13F **0.0019**、M4=AR2 0.0057、STYL=MX8R2 0.0361——**全部否决**（跨带母女与 M1B/CMN2 0.0070 同罪，12-08"近重复成因是血统"现行实例 ×4；AR14F 另有 whatif 抓到的 armor/firestorm 翻格硬伤）；CMB-9101 最近 0.0690/次近 0.0832＝可用件里最孤。
**Wave B 执行 ✅**（23:46–23:50）：`pool-batch-swap M1B → CMB-9101(soft, fam26)` 全链绿——⑦b **ΔOK 0 / Δshort 0**、人席 26×1 对 0 新增回归、`--audit bad=[]`（invited 仍只 P18HP 一枚）、bundle 26 枚 wid 逐条核对、rebuild-map 0 FAIL、阶梯 fast 32 格全 ≥3σ 且 LADDER_CLAIM 自动写回（poolSig `698da7b91b20`）；退役 raw 按 §24 隔离在 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-24-retire\`。已知代价如实记账：soft:mine 有效票 2→1（该格本就 2/4 短、训练面 §四在册判负、不构成整池清零）。

## 六、图读数小账修补（用户 00:0x 点名"未测是测了没写还是没测"）

- **长程广度 g2**：现役 26 枚中 5 枚 `unified.tsv.g2` 空（LES-P2/LEW-P1/P18HP/COMBO5K-P2/ECO3-MIR-P3）＝页上"长程广度未测"。**判词：测了没写入**——`feasibility.tsv` 里 okLong 全有值、P18HP 的 failsLong 还带着当时原文"G 2.58<3"；写路径（measure-point 读 feas allLong 的 `G` 列转 `--g2=`）在 v2.1.6 就有，这 5 枚都是路径之前的 bake 链（12-15 DIV / 12-19 归口全库 / 12-21 P18HP）带进来的欠账。stage2 强度层无缺。**已修（00:0x）**：`g2-backfill.mjs` 逐枚重跑 `feas.mjs --allLong=1`（与在册写路径同尺同纯 long 桌），回填值 LES-P2 **5.99** / LEW-P1 **6.4** / P18HP **2.58**（与旧账原文逐字吻合＝"测了没写入"的复算自证）/ COMBO5K-P2 **8.45** / ECO3-MIR-P3 **4.16**；`unified.tsv`+`feasibility.tsv` 各 5 行；`rebuild-map` 页内自检 **105 PASS / 0 FAIL**。
- **`promote.tsv` 缺行**：`V3-D1221-CMN2` 整行不在 526 行里（12-24 v2.4.12/13 换代入池没走带审计的链）——正规入口=链同款 `measure-point --audit --skip-proj` 补印。〔执行中〕
- **`V3-CMBS.bak` 缺 meta**：查实为**工具面缺陷**而非个例——`pack-fuse`/`pack-soup` 只把配方嵌在包头 `EPIRUS_CHAMPION_3P_META`，从不写 sidecar，全库 **34 枚** fuse 产物裸头（多数是 F 后缀件）。**已修**：两工具补"两半同落"（12-25 夜）；在池 5 枚 fuse 件（CMBS/AR13F/AR15F/D1H1F/D1M1F）用 `meta-sidecar-from-header.mjs` 从包头机械提取补 sidecar，零编造（AR13F 0.4/0.6 与 FINDING-2026-12-24-antiring §三在册配方逐字一致，作为提取正确性的对照）。
- **`pipeline-audit` 池内缺漏 11/26，分三类**：
  ① **soup 件缺第二父边 ×4**（AR13F/AR15F/D1H1F/D1M1F）：根因＝各**第二父（V3-AR13/V3-AR15/V3-D1H1/V3-D1M1）从未进图**，add-point 的 `p2Id` 解析不到节点 ⇒ 静默只落单父边（CMBS 干净正因白班先烘焙了 CMB13——同一个 add-point，差别只在父节点在不在图）。修＝把 6 枚中间件（AR12/AR13/AR10/AR15/D1H1/D1M1）按正路 `measure-point --bake` 进图，再 `lineage-edge-fix.mjs` 补 `parentOf2/parentSrc2=soup`（严格 5 行落点断言，CMBS 行当模板）。
  ② **distill-v3"假父嫌疑"×5**（LES-P2/CMB-9101/LEW-P1/P18HP/COMBO5K-P2）：**量具自身的 bug**——`pipeline-audit` 假父检查只豁免 `parentSrc='soup'`，漏了在册域值 `distill-v3`（lineage 20 行在用；迁移工具的 hotstartFrom 是内存中间值，`distill-v3` 实现不在仓内 ⇒ 该 wid 永不可图上解析，按名父边就是这条线的诚实形态）。已修豁免集（诊断脚本非 np-test 门，三处账不牵动）。这一条也解释了全面板 634/1166"带问题"里的大头噪声。
  ③ **真错标 ×1**：`V3-Z0-P38R5` 父边写成祖辈 `V3-Z0-P38M`，而 sidecar `meta.up=V3-Z0-P38R3.bak`、hotstartFrom `fb2f56cf7d9f` 与图上 P38R3 的 wid 逐字吻合 ⇒ parent 三列纠正（与 12-21"图壳 ok=0 豁免不对称"归因同族）。
- **03:0x 追加（CS8 烘焙撞出的自家欠账）**：`page/promote.tsv` 第 527 行 `V3-MX8R2` 只有 3 列（表头 6 列，缺尾随制表符）——是我 v2.4.15 批次（`09665f2f`）写行时手尾没补齐；`map-table readTable` 的行列宽断言让 CS8 的 `measure-point --audit` 在 AUDIT 段当场炸（registry/lineage/unified 都没落，签名行先写了）。已补 3 个 `\t` 重跑。**教训**：手写在册表行必须按表头列数逐列对齐（工具的"尾随空列"不是装饰，`readTable` 按列宽硬闸）；第二坑＝同一次 bake 崩溃后**不许原地重跑**——feas/exam 子进程把首跑落的 `staging/CS8-*` 当"已量"，判"待量为 0" exit 2，要先把本枚 staging 残件挪走再重跑（挪 `scratch/cs8-screen/stale-staging/`，不删）。

## 七、事故披露

本夜 23:33 误跑一次**非 --dry** `promote-champion`（AR14F）：真实写入 `js/bundled-champion-3p.js`+`index.html`。2 分钟内发现（日志尾"✅ 已提升"），TaskStop 杀循环 + `git checkout` 复原，`git status` 零残留。教训：`--dry` 不是 promote-champion 的默认，入口白名单里有 `dry` 不代表默认 dry——预检类命令一律显式点名。

## 八、第二笔事故披露（提交完整性，12-21 教训第三次复发）

`git mv gap-lib → tools/` 那笔里，**第一条 `git add` 因混入不存在的 glob（`evidence-2021*.mjs`）整条中止**，随后的 `git mv` 只暂存了改名前的旧内容 ⇒ release 提交 `09665f2f` 带的是**旧 import 的坏 gap-lib**（`../../../tools/…` 在 tools/ 下指错三层，干净克隆 `import('./tools/gap-lib.mjs')` 必炸）。靠"提交后 `git status` 仍显示 `M tools/gap-lib.mjs`"抓回（若无这条脏痕就随它进 main 了），`c134708c` 修正并本地双入口验证。**规矩回扣：每笔 `git add` 后必须 `git show --stat` 数文件；混入被忽略/不存在路径会让整条 add 静默不生效——这是同坑第三犯（12-21、12-24、12-25）。**

## 九、冷启动外岛线（用户 01:0x 批准"接着做"）——可达性已证，可行性未证，卡门呈三角权衡

**做法**：新随机根 `CANON-RAND-s3001/s3002`（make-canon-init，与在册 s2 同构；按 OBS6-GA 先例以 `parent=-/src=root` 进图）→ 纯 PPO 大剂量（不经 v7 教师，避开 12-18 B5"教师拽回池+饱和"老路）。

| 臂 | 配方差异 | 离池最近邻（P90=.0781） | promote --dry | 卡点 |
|---|---|---|---|---|
| `CS1-AGGRO` | 宽桌+shaping+payoff .42 | **0.1310** ✔ | rc=6 | 场A 0.5% + G(multi) 2.98 |
| `CS2-PURE` | 宽桌无 shaping（pay .1） | **0.1266** ✔ | **0 阻断** + 2P 98.71/79.29 | **人席 `long 攒钱+反弹 51.5/48` 杀刀**（链 ③ 拦停，池表未动）；续修被拒——**已饱和**（selftest3 腿C rel 4.5e-2、可分辨<60） |
| `CS3-ISLAND` | 根重训：CS3=宽桌∪W2R4 人席修正桌 5:long@6 | 0.1089 ✔ | rc=6 | 场A 治好了（39.5）但 **G 2.46 坍缩** + G5[long] 34% |
| `CS4-FIELDA` | CS1 续训围殴反弹桌+pierce/dmg | **0.1328** ✔ | rc=6 | 场A 只到 4.0%（被反弹桌打趴，**修法无效**） |
| `CS6-ISLAND2` | 根重训：CS3 桌 + pierceW .08 + entW .010 + 5:long@3 | 0.1147 ✔ | rc=6 | **坍缩更狠**（G 2.37/1.45）+ G5[long] 72% 清不了防——反弹脚本专桌=广度塌的元凶，加破口/熵不救 |
| `CS5-FUSE` | 0.5·CS2+0.5·CS1 | —（未测远） | rc=6 | 融合把 CS2 的场A 行为搅坏（5.7%）——**融合救门在"行为对立"的两父上失效**（与 12-24 三次融合全阳对照：那三次父本行为同向） |
| `CS7-HUMANX4` | CS2 同宽桌，人席替身 2→4（`human:rule×2+human:legacy×2`） | **0.0989** ✔ | **0 阻断** + 2P 98.71/79.29 + seatKill 0 | **全门过 ⇒ 入池**（v2.4.17，soft，链 ⑦b ΔOK +1）——见下 §九.4 |
| `CS8-HUMANX4B` | CS7 逐字同桌换独立根（`CANON-RAND-s3003`，seed 3108） | 0.0807（<新 P90 .0883） | 0 阻断 + 2P 97.71/82.86 + seatKill 0 | **复现成立 ⇒ v2.4.18 入池[hard]**（04:0x 用户总授权后翻案：12-16 多样性主目标+约束全过+shortR 0.690±0.038 定 hard ⇒ 14/14 带衡；⚠ 缺陷账：whatif ΔOK 0、有效票仅 snipe/taunt，transfer 偏斜未修，如实挂"diversity/parity 件"） |
| `CS9-HUMANX4C` | 第三起点（`CANON-RAND-s3004`，seed 3109） | **0.1253** ✔（NN=CS8） | **双红**：promote 阻断 2 项（G long 2.54<3 + G4[long] 无一可破）+ 2P 成片落后 3 格 | **归档不入池**（§25 不 force）；shortR 0.779 定 hard；配方过门率 2/3；读数件全测留图 |
| `CS10-HUMANX4D` | 第四起点（`CANON-RAND-s3005`，seed 3110） | **0.1120** ✔（NN=AR13F，四件最孤） | **1 项阻断**：G(long) 2.48<3 长程坍缩（selfPlay 2.48‖breadth 2.61）‖ 2P PASS 96.46 | **归档不入池**；shortR 0.026 定 soft；并集 24/30 广度好但长程打法塌——**孤立度与过门率反相关**（过门件贴家族，最孤件卡门） |

**在册新事实**：
1. **外岛可达坐实**：随机根 9000 局 PPO 全部落在 0.109–0.133，比现役最孤件（STYL 时代 .079）还远——12-21 判"在盘底座枯竭"后，这条线第一次产出真外岛。
2. **卡门呈三角权衡**（场A ↔ 人席杀刀 ↔ 广度坍缩）：宽桌打赢围殴→人席杀刀（CS2）；上反弹专桌修杀刀→广度塌（CS3）；从饱和件续修→入口拒（CS2/CS4 之训不可续）。**修刀臂必须从欠饱和起点（根）出发**，且反弹桌剂量要配破口（pierceW）与熵下限——CS6 即此假设的检验。
3. **融合救门有边界**：两父行为对立时平均权重会摧毁较强一侧的策略（CS5），不是普适救援。
4. **CS7-HUMANX4 = 破局点（假设证实）**：完全复刻 CS2 的宽桌、仅加 human×2（共 4 人席）→ promote --dry **0 阻断** ‖ 2P **98.71/79.29 PASS** ‖ 人席 `攒钱+反弹 15.5/13.5/17/18` 全 <20（CS2 同格 51.5/48 杀刀被治）‖ 离池 **0.0989 > P90** ‖ 有效票 6 张含 **transfer(74)/cannon(3034)**——whatif 判 add-only **ΔOK+1**（唯一翻转格 `soft:cannon 3→4` 转正；`miniT` 只动 uses 3→4 而效票 2→2 不转正；`soft:transfer` 效票 6→7 ⇒ 偏斜 1:6→1:7 未收窄）。链 ⑦b 实测 **ΔOK +1/Δshort −1 与预演逐格吻合**（预演工具上线第二跑即命中真值）。**结论：外岛杀刀是"对手桌里人席替身剂量"问题，不是外岛与门账的固有冲突；治刀用 human 席、不要用 reflect 脚本专桌（CS3/CS6 的坍缩元凶）。** 已链入池（v2.4.17，池 26→27，13 hard/14 soft，仍"两带数量接近"；离池读数 `docs/artifacts/CS7-HUMANX4.bak.meta.json`）。**复现（03:2x）**：CS8 换独立根 s3003 同桌全绿（promote 0 / 2P 97.71 / seatKill 0）⇒ "human 席剂量治外岛杀刀"坐实为两独立起点结论；但同配方落带随根 seed 大摆（shortR 四样本 **−0.131/0.690/0.779/0.026**＝两 hard 两 soft，六粒聚合 ±0.038）⇒ 带不住配方。，且 CS8 无缺陷翻转可补 ⇒ 初判归档；**04:5x 用户总授权后改判入池[hard]**（v2.4.18：多样性主目标+约束全过+14/14 带衡；transfer 偏斜未修如实挂账）。5. 可训性闸本线三次按 §32 只拒梯度、不否池读数：CS2 的 promote/2P/覆盖票账**全部保留有效**（它只是不能再当训练底座）。
