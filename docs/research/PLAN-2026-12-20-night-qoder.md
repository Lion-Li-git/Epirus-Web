# PLAN · 12-20 夜班（Qoder）· 23:00 → 07:00 · 训练为主 + 逐枚替换/添加（池 20–30 枚，两带数量接近）

> 用户 22:5x 定调：**今晚后续工作 = 进一步训练 → 逐步做池替换和添加**；目标与 DS 之前一致；**强度不是必要条件**（平均强度已高，宁可略降，换更多技能覆盖 / 更高按次有效率 / 更多冠军风格 / 填掉"人类能看穿但 AI 会掉"的坑）。
> 用户 23:3x 追加四条（本节以此为准，覆盖上一版的写法）：
> 1. **池成员保持 20–30 枚**，且**难易两带数量接近** ⇒ 不必一换一，可以净增；每加一枚要落进"使两带数差最小"的那一带。
> 2. **覆盖要求按带各算一遍**——不是全池 20 枚凑数，而是 hard 带和 soft 带**各自**都要满足该级比例。
> 3. **占比高的级别编号要小** ⇒ T3/T4 换序（见第二节）：`≥1/4` 那组是 T3，`强弱各一枚`（=每带 1 枚，占比最低）是 T4。
> 4. **不许纯覆盖**：刚做出来的"每技按次有效率"尺（`stage1.perCast`，单一真源 `tools/skill-value-lib.mjs`）必须一起用，一票要"会用**且**有效"。
> 现场：`v2.4.0` ‖ `epirus279` ‖ 规则指纹 `a44c0862` ‖ 池 20 枚（hard 10 / soft 10）‖ `origin = ad38e247`。

## 〇、今晚**不动**的四件事（等用户裁，别顺手改）

1. `champion-map/seat-rule.mjs` 的 `CELLS` / `LINE`（末格计不计票）⇒ 影响账在 [`PROPOSAL-2026-12-20-seat-7th-cell.md`](PROPOSAL-2026-12-20-seat-7th-cell.md)。
2. 池表那三行继承来的 `promoteVerdict=pass`（`V3-V2-E3B-F60-W2` ‖ `V3-HL-P18HP-s7` ‖ `V3-PFSP-C1-CANM` 实际 block）⇒ 补丁在 `evidence-2026-12-20-v240-gap-audit/refresh-flip-3-members.patch`。**今晚如果这三枚被训练修好，就不必翻了**；如果没修好而要留池，需要用户逐枚点名 `invited`。
3. 已有的三枚 `invited=1`（`V3-HOLO-P12-P2` ‖ `V3-V2-MINE-ARM` ‖ `V3-COMBO5K-M`）：不撤名、不追加。
4. ~~退役任何一枚（池下限 20）⇒ 只做一换一或净增~~ → 23:3x 放宽：**池可以长到 30 枚**，但仍**不许让两带数差扩大**（现 10/10）。净增是首选（不动在册票），一换一在"该枚既有缺键又带伤"时才用。

## 一、P0 前置：把尺和名册对齐（≈25 分钟，不训练）

现在所有覆盖票都属**换带前夹具**（`fixtures.tsv` 停在 `fx-pool1220v3c`，而 `pool-skill-report` 的自证要求 `hard[:4]+soft[:1]` 与现池逐字相等 ⇒ 已 exit 2 拒跑）。**不先做这步，后面每条线的判据都建在旧代次读数上。**

1. 滚 `champion-map/data/skill-report/fixtures.tsv` 的 `real-opponents` 到现池算出的五枚，`fixtureKey` bump 成 **`fx-pool1220v3e`**（改内容即换代 ⇒ 按 §8 新读数走新列族，旧 `fx-pool1220v3c/d` 的票保留但标注"换带前"）。
2. `node tools/pool-skill-report.mjs --stage=1 --all-pool --jobs=4`（实测 45–63s/枚 ⇒ ≈ 5–7 分钟）。
3. 重算新分级下的缺口表（见第二节），**并同表并列"按次有效率"**（`stage1.perCast[k].effectRate/use`），因为用户这次要的是"覆盖 + 尽量有效"，不是只看有没有。
4. 顺手把六枚 R1220 在 `v3e` 下用 `--candidate --out=docs/research/evidence-...` 复测一遍（**不碰在册表**），这样"该不该让它回池"才有同代次可比数——它们的旧票是 `fx-pool1220v3d`，与在册不同夹具。
5. 落盘 + 提交（一次纯读数笔，不动池）。

**完成判据**：`fixtures.tsv` 声明 == 现池；20 枚 Stage-1 全部 `fail=0`；新缺口表进 `FINDING`。

## 二、今晚的目标表（用户 23:3x 分级 · **按带各算** · 一票要"会用且有效"）

**分级编号按占比从高到低**（23:3x 换序：上一版把只占 10% 的"强弱各一枚"排在了占 25% 的"≥1/4"前面，读起来像要求更严，是错的）。

| 级 | 键 | 每带要求（hard n=10 / soft n=10） | 折算 | 是否要求"有效" |
|---|---|---|---|---|
| **T1 基础**（过线自动会） | `ji` `gun` `sword` `snipe` `guard` `reflect` `bagua` | **≥2/3** ⇒ 每带 ≥7 枚 | 全池 ≥14/20 | 否（这些键要么没有 perCast 尺，要么"会自动学"，只看别整带清零） |
| **T2 半池** | `ring` `bigT` `railgun` `tank` | **≥1/2 能有效使用** ⇒ 每带 ≥5 枚 | 全池 ≥10/20 | **是**：`perCast` 主尺 ≥该键卡面的一半 |
| **T3 其余** | `mine` `miniT` `laserEye` `taunt` `cannon` `holo` `transfer` `drain` `armor` `firestorm` `curse` `shift` `proto` `jinshield` `charge` | **≥1/4 会用** ⇒ 每带 ≥3 枚（并尽量有效） | 全池 ≥5/20 | **是**（尽量）：列覆盖率 + 有效率两列，短的是"没人用"还是"用了不灵"要分开 |
| **T4 强弱各一枚** | `rod` `purify` `dualGun` `mirror` | **每带 ≥1 枚** | 全池 ≥2/20 | **是**：这一档枚数少，每枚都得真有效，否则等于没有 |

> `ji`/`gun`/`firestorm`/`curse`/`charge` 五键**不在 `perCast` 的 25 键里** ⇒ 无按次尺，今晚只能按覆盖判并把这句话写进账（不许拿别的键的率冒充）。

**现读缺口（23:35 `fx-pool1220v3e` 重扫 20/20 fail=0 · 全表 `evidence-2026-12-21-night-p0/gap-effect-table.txt`）**：

| 级 | 键 | hard 会用→有效 | soft 会用→有效 | 每带需 | 短几票 | 备注 |
|---|---|---|---|---|---|---|
| T1 | `ji` `gun` | 10→— / 10→— | 10→— / 10→— | 7 | **0** | 无按次尺，只判覆盖 |
| | `snipe` | 10→**10** | 10→**10** | 7 | 0 | 中位 93.3 / 90.8 |
| | `sword` | 9→**7** | 8→**4** | 7 | soft 短 3 | 中位 61.2 / 65.3 ⇒ 弱侧不是不会用，是打不实 |
| | `guard` `reflect` `bagua` | 10/10/8→仅记录 | 10/10/9→仅记录 | 7 | 0 | `qualityRate` 尺自证"不配当绝对线"（白防率随桌形变） |
| T2 | **`ring`** | 3→**2** | 4→**4** | 5 | hard 短 3 ‖ soft 短 1 | 🔴 **剂量缺口而非链形缺口**：会用的人少，但用的人断链率只有 0–15.5%（中位 3.3%）、均链长 8.4 |
| | **`bigT`** | 5→**0** | 7→**3** | 5 | hard 短 5 ‖ soft 短 2 | 🔴 hard 带 5 枚用它，**按次全不及格**（中位 19.3 = 每手 0.48 点 / 上限 2.5） |
| | `railgun` | 5→**4** | 7→**7** | 5 | hard 短 1 | 中位 77.4 / 79.7 |
| | `tank` | 7→**7** | 4→**4** | 5 | soft 短 1 | soft 带只有 4 枚用它 |
| T3 | **`mine`** | **0** | 1→**0** | 3 | hard 短 3 ‖ soft 短 3 | 🔴 全库唯一使用者 effectRate **0%** ⇒ 缺口是"没人会 + 会了不灵"两层 |
| | **`miniT`** | **0** | 2→**1** | 3 | hard 短 3 ‖ soft 短 2 | soft 中位 avgPoints 1.353（有一枚真会） |
| | **`rod`** | **0** | 2→**0** | 1（T4） | 两带全零 | 🔴 见下 |
| | `laserEye` | 1→1 | 2→2 | 3 | hard 短 2 ‖ soft 短 1 | 冷启动激光眼线已判负 ⇒ 只靠现成件 |
| | `taunt` | 1→1 | 2→2 | 3 | hard 短 2 ‖ soft 短 1 | 用它的枚按次 99.6/99.4 ⇒ **纯剂量缺口，不是病理** |
| | `cannon` | 1→0 | 3→1 | 3 | hard 短 2 ‖ soft 短 2 | scaledEff 57.8/56.7 都压在 62.5 线下 ⇒ "用了略亏" |
| | `holo` | 1→0 | 4→1 | 3 | hard 短 2 ‖ soft 短 2 | 净点数率 hard −9.1、soft 中位 −48.6（白送盾）；holo 线已判负不开臂 |
| | `transfer` | 2→0 | 4→2 | 3 | hard 短 1~2 | hard 中位 16.4%（门槛 40） |
| | `drain` | 3→2 | 4→2 | 3 | 有效各短 1 | |
| | `firestorm` | 2 | 6 | 3 | hard 短 1（无尺） | |
| | `proto` | 6→**3** | 6→**4** | 3 | 0 | ✔ |
| | `armor` `jinshield` `shift` `charge` `curse` | 3–9 | 3–9 | 3 | 0 | rel/无尺，只判覆盖 |
| T4 | **`rod`** | 0→**0** | 2→**0** | 各 1 | 🔴 **两带都没有"真挡雷"的一枚** | 在册旧账同形（12-15 曾测"全池 66 手 modeA=0/modeBTriggered=0"）⇒ **换带后仍未修好** |
| | **`purify`** | 0→0 | 1→**1** | 各 1 | hard 短 1 | soft 侧那枚 69.6% ✔（`V3-DIV-LEW-P1`，唯一载体） |
| | `dualGun` | 1→**1** | 1→**1** | 各 1 | **0** ✔ | 127.8 / 116.7 |
| | **`mirror`** | 1→**1** | 0→0 | 各 1 | soft 短 1 | hard 侧 83.3% ✔ |

**两句话总结**：① 按带各算 + 要有效之后，缺口从上一版的"§155 短 9 票"变成 **hard 侧 13 键 / soft 侧 11 键不达标**；② 其中最贵的不是"没人会用"，而是 **`rod` 全池 0% 真挡雷**、**`bigT` hard 带 5 枚按次全不及格**、**`mine` 唯一使用者 0%**——这三条是"用了不灵"，光加覆盖票治不了。

**聚集度（4N 行为签名 `sk_*` 30 维，`pool-concentration-4n.txt`）**：池内两两 190 对 JSD 中位 **0.136**、P10 **0.061**、最远 **0.284**；**11/20 枚在池内有 JSD<0.05 的近邻**，最紧一对 `V3-V2-MINE-ARM ↔ V3-MINE-H5-P1` = **0.0181（还跨带）**。对照全册 1090 枚（acts≥5 万）：现役每枚在盘上的最近邻只有 0.011–0.060 ⇒ 用户说的"比以前的冠军高地还集中"在尺子上成立，且**盘上不存在能直接补位的外岛件**（最孤独的几枚 `KDFULL2`/`day1119-cannon-pg`/`v7stock1-91`/`Z2` 都是 v7 线世代，架构不兼容）。⇒ **多样性只能靠新血统训出来**，选择候选时把"离现池最近邻 JSD ≥0.08"当成排序键。

**算力只投清单外的方向**（AGENTS §21）+ **"有效"而非"用过"**：每键除了覆盖率，还要给池内按次有效率的分布（中位 / P10 / P90，分母 = 会用该键的枚数），因为 §156 已证"按次率与用量两把尺会反号"——只报率会把空转读成改善，只报覆盖会把白送读成会用。

## 二之二、DS 那六枚的失败经验（用户 23:3x 点名要学 · 数据在 `evidence-2026-12-20-r1220/`，不用重跑）

六枚的门账摆在一起，能读出**六条可复用的机制**（不是"它们运气差"）：

| # | 事实（在册读数） | 今晚因此怎么做 |
|---|---|---|
| 1 | **2P 结构零是头号杀手**：6 枚里 4 枚撞（CANNON 3 格、MINIT 3 格、TAUNT2 1 格、CANNON2 1 格 `reflectmix`）。它们的 supfit 参数是同一形状——`objective=cand` + `teacher2keys=<单键>` + `rareOnly=<单键>` + `keySplit=0`。 | **蒸馏只当"注入"，不当成品**。单键注入后必须跑 PPO 回血，且**回血前就把 2P 结构零当判据**；出现结构零时补的是"键集/桌形多样性"（放宽 `rareOnly`、多键教师、`shapeBal`），**不是加强度**。 |
| 2 | **PPO 回血修不了 G4/G5**：TAUNT/CANNON/RING 都跑了 `ppo-train 6000g · payoffW .42` 回血，仍 block 在"`G4/long` 被一行脚本打穿 73%"和"`G5` 清不了防席 68%"。 | **阻断项要指名道姓地练**。回血只抬综合强度，不会自动获得"打穿脚本席 / 清防席"这两个具体行为 ⇒ 用桌形与监督面旋钮（`arenaShapes`/`crossFireW`/`privCritic`/`pfsp`）对着 G4/G5 下靶，每面配镜像对照。 |
| 3 | **分带要靠实测，不靠名字或起点**：六枚曾被全填 `--tier=hard`，而 arenaB 的 arR 是 CANNON `.0790`、MINIT `.2185`——比当时 soft 带内最低 `.130` 还低。 | 新臂**先 arenaB 再定 tier**；且 `poolSeatSignature` 含 tier（AGENTS §29），改档是连锁操作 ⇒ 一次定对，别入池后再改。 |
| 4 | **supfit 天然贴近母本**：TAUNT2 → `V3-COMBO5K-M` 只有 JSD `.0819`、MINIT → `V3-T8-HLSOUP` `.0870`，都远低于池内最近邻水平。 | 今晚"池成员聚集得比以前的高地还集中"是**独立靶子**：新血统优先（换起点 / 跨带取母本 / 换 `objective`），选候选按**离现池最远**排，而不是只过 `JSD<0.02` 那条下限。 |
| 5 | **"用过"不等于"有效"的活例就在库里**：MINIT `use 653` 里 `voided 286`（44% 作废）、`avgPoints .121`、`highRate 1.4%`——覆盖票它有，按次尺判它基本白打。 | 覆盖表**每键并排列"会用"与"有效"**，缺口要分清是"没人用"还是"用了不灵"（后者是时机/策略病，训练旋钮不同）。 |
| 6 | 档案自写：Stage-2 的 forced 臂因 `legalActions` 在补珠前算 `affordable`，导致 **railgun / laserEye 的 forceHit 偏低（0%/4%）**——仪器盲区，不是行为结论。 | 判这两键"无效"前先看是否撞上该盲区；必要时单跑量具复现，别拿盲区读数开训练臂。 |

⚠ **`perCast` 各键分母不同，不许跨键比大小**：`ring.effectRate = epGained/epPaid` 是**比值**（RING 候选读出 3963.3%），`transfer` 按转走点数可 >100%，`cannon` 只有 `scaledEff`（62.5×收益/自付），`miniT` 只有 `avgPoints`/`highRate` 而没有 `effectRate`，防御族（`guard`/`bagua`/`shift`/`reflect`/`jinshield`/`armor`）走 `qualityRate`。⇒ 判"有效"必须用每键自己的尺和自己的门槛，门槛见下面这张表。

## 二之三、"有效"票的门槛（本夜新定尺 ⇒ 新列族，AGENTS §8）

一票 = **会用**（`stage1.coverage[k] > 0`，即 120 格里至少一格出现 ≥3 手）**且有效**（该键主尺读数 ≥ 门槛）**且剂量可信**（`stage1.totalUses[k] ≥ 20`——沿用 `tools/pool-skill-report.mjs:118` `closureRow` 自己在用的可信线，不另开口径）。门槛按"该键卡面的一半"定，跨键不可比：

| 主尺（`stage1.perCast[k].*`） | 用在哪些键 | 门槛 | 依据 |
|---|---|---|---|
| `effectRate`，分母已含卡面上限 | `railgun`(/2EP) `bigT`(/2.5) `mine`(/1.5) `dualGun`(/1.5) | **≥50** | 分母就是"这手最多值多少"，50 = 平均打出卡面一半 |
| `effectRate = 命中/真出手` 型 | `purify` `taunt` `mirror` `rod` `proto` | **≥50** | 同上一族，天然 0–100 |
| `netEffectRate`（扣白送后的净点数率） | `holo` | **≥0** | 12-15 在册读数：现役三枚净效率 −35%~−48% ⇒ 门槛只能定在"别净亏" |
| `qualityRate` | `guard` `bagua` `shift` `reflect` `jinshield` `armor` | **≥50** | `defenseQuality` 本身是 0–1 质量分 |
| `damage/use` 型（未归一） | `snipe` `tank` `sword` | **≥50**（=0.5 点/手） | 2EP 一击最多 2 点 ⇒ 0.5 点是"每两手兑现一个满血点" |
| `effectRate = score/use` | `laserEye` | **≥50** | 单手上限约 1.5 分（破防 0.5 + 集火 0.5×） |
| `scaledEff = 62.5×(伤+清EP/2)/自付` | `cannon` | **≥62.5** | 62.5 = 收益打平自身付出；CANNON 候选 63.0 刚好压线 |
| `successRate` | `drain` | **≥50** | 双效卡，按"至少一半出手有兑现" |
| `avgPoints` + `highRate` | `miniT` | **avgPoints ≥0.3** | 候选 MINIT `.121 / 1.4%` 是白打形态；此门槛待 v3e 分布校一遍再冻结 |
| `abortRate`(低为优) + `avgChainLen` | `ring` | **abortRate ≤50 且 avgChainLen ≥1.5** | `ring.effectRate` 是 EP 比值（候选读出 3963%）不可当百分率；在册病理是"一手断链"（`CMB-9101` 曾 59.2%） |
| — | `ji` `gun` `firestorm` `curse` `charge` | **无尺** | 不在 `perCast` 的 25 键里 ⇒ 今晚只能按覆盖判，缺口写"该键没有按次有效率尺"而不是拿别键的率冒充 |


## 三、训练线（23:45 → 03:30）

### 三之〇、开臂前的方法论账（AGENTS §15 · 23:41 grep 回来的结论）

上一版 §三 里我列的动法，**五条撞在已判负或已关闭的同族上**——这就是先 grep 的价值（省下的是一整个夜班）：

| 我原来想动 | 在册结论 | 出处 |
|---|---|---|
| `pierceW`（打穿反弹墙） | **判负**：触发成廉价激光眼刷伤害，防席与过载炮双输，"不要直接调大" | `docs/research/ANALYSIS-2026-12-10-coldstart-pareto.md:88,103` |
| `clearW`（清防席 credit） | **判负**：塌成被动、把"少打"当最优；G5 反而是 `clearW=0` 才过 | 同文件 `:11,60,86` ‖ `FINDING-2026-12-17-ldemo-transfer-and-overnight-map.md:71` |
| `pfsp` + 反弹桌 | **已点名不许重跑**的反例（今早的账） | `HANDOFF-2026-12-20-seat-vintage-closeout.md:26` |
| `defTax`+`dmgW` 镜像 | **已关闭同族**："反弹让分不是桌形/奖励能推的" | `PLAN-2026-12-19-overnight-qoder.md:84` ‖ `METHODOLOGY.md:899` |
| `shapeKey=ring/purify` 钉住名单外键 | **已关闭**：后验 credit 对 <0.1% 用量出口三族（`shapeKey`/`payoffW`/`dmgW`）"别再试同族臂"；`shapeModes` 不是条件化开关 | `METHODOLOGY.md:897,899`（§161）‖ `FINDING-2026-12-05-game-breadth-and-coverage.md:399` |
| `minePen`（治埋雷过期） | **判负 + 前提过期**：只砍用量不抬 triggerRate，旧判据已被 3 回合窗口账替换，P1-A 不立项 | `METHODOLOGY.md:777` ‖ `FINDING-2026-12-19-overnight-candidate-screen.md:221-223` |
| `beadSpendW` / `penDeadElec` / `defCreditW` | 判死 / 几乎不动 / hard 档加它必诱人席反伤漏洞 | `FINDING-2026-12-05-bead-loop-b1.md:34,46` ‖ `METHODOLOGY.md:789` ‖ `FINDING-2026-12-13-training-p38-zpen-arm8.md:26` |
| 低锚拆近重复（`anchorKlW≤0.02`‖`klCand≈0.006`） | **已关闭**：紧锚只回升 JSD、治不住人席 | `METHODOLOGY.md:806` |
| `holoPen` 加档 | 单变量在 P18 有效但**否证普适**；COMBO5K 线按止损线关闭 | `FINDING-2026-12-19-holo-guardrail-transfer.md:33,51,31` |

**还活着的面**（今晚只投这些）：`placeW=0.35 + privCritic=1`（在册只测过"稳定抬 5P/8P，缺白防惩罚时 2P mix 卡线不过" ⇒ 与 `zeroThreatDefPen=0.12` 的组合是**新对象上的未试面**，且 `zeroThreatDefPen=0.12` 本身是已入池 `Z0-P38-ZPEN` 的正向配方件 `FINDING-2026-12-13-...arm8.md:29`）、`crossFireW` 对"重火力+反弹人类"这一维（`PLAN-2026-12-20-night-qoder.md:158` 记为未试）、**多键教师注入**（DS 用的是单键 + `rareOnly` ⇒ 结构零；多键不带 rareOnly 在仓内无读数）。

### 线 M（新增 · 最高优先 · 不烧训练算力）：换代损失定界
- **触发它的新读**：`V3-CMB-9101` 在 `fx-pool1220v3e` 下 `mine 136 手 / 触发 **0%** / 过期 117`，而**同一枚权重的 v2 母本 `CMB-9101`** 在 `fx-pool1215b` 下是 `88 手 / 触发 27.3% / 按次 55.3%`。盘上会埋雷的 13 份报告里，触发率 >20% 的**全是 v2 代次**（`PFSP-C1-CANMINE 32% / STYL-CMN-FAIL1 29.5% / FREE-CMN-FAIL1 21.2%`），v3 侧全 0。
- 但两把读数**不同夹具**，差异 = 规则换代 + 对手换代的联合效应 ⇒ 不能直接归因权重。
- **做法**：把 7 枚 v2 母本用 `--candidate` 放进**现夹具 + 现规则**重测（`evidence-2026-12-21-night-p0/v2-under-v3/`，≈2 分钟），与各自 v3 子代逐键对比 ⇒ 分离出"换代洗掉的行为"vs"对手变了"。
- **为什么值得先做**：若 mine 的 0% 确属迁移损失，那"训练修 mine"的性质是**补一笔已经证明可学的债**（靶子=恢复触发时机），而不是探索新能力——剂量、判据、期望成功率全不一样。
- 附带硬事实：`distill-v3` 只在 `champion-map/viewer.mjs` 与三份文档里出现，**仓内无实现** ⇒ 迁移不可重跑，损失只能靠训练补（与 DS 账一致）。

### 线 A′：修 `V3-R1220-RING` 的 G4/G5（唯一在册未试组合，2 臂）
母本 `docs/artifacts/V3-R1220-RING.bak`（hard，`ring cov57 / 17338 手`、`rod cov5`，`unionN` 只有 8 ⇒ 本身就窄）。
- **A1**：`ppo-train --payoffW=0.42 --placeW=0.35 --privCritic=1 --zeroThreatDefPen=0.12 --games=6000 --seed=20261221`
- **A1c（对照）**：同 seed 同 games，**只去掉那三根新旋钮** ⇒ 等于复现 DS 的 rec 臂。两用途：① 归因（§18 正反各一臂）；② 若 A1c 的 wid 与在册 `V3-R1220-RING` 逐位相同，顺带自证我的管线没改默认路径。
- 判据：`G4/multi 72%`、`G5/long 85%`、`G5/multi 76%` 三项里至少一项进线，且 **`ring` 的断链率/链长不因回血变差**（覆盖票与有效率一起看）。若两面都推不动 ⇒ 写"该阻断项在在册旋钮下修不了"，不再叠第三臂。

### 线 D：跨带注入（学 DS 教训 #1 的**新做法**：多键教师、不带 `rareOnly`，2+2 臂）
今天最大的结构缺口都在**某一侧带**（`mirror` 缺 soft、`purify` 缺 hard、`taunt`/`ring` 缺 hard），所以注入方向定为**把另一带已有的有效行为搬进缺的那一带**，而不是再堆现役强项。
- **D1**：母本 `V3-S2-T2E-MULTI`（soft，arR `0.1086`，离池 JSD `.1581`，已有效掌握 railgun/tank/holo/drain）← 教师 `V3-R1220-TAUNT`，`teacher2keys=mirror,taunt` ⇒ 目标：soft 带出现 **mirror 有效票**（T4 soft 现 0/10）+ 补 taunt。⚠ **必须配 `--rareOnly=<目标键> --rareFrac`**：23:51 的 R1 实测 `t2 命中键道 10/4000`，不带 `rareOnly` 的注入等于空转（在册早记过：`HANDOFF-2026-12-01-night.md:37`），但 `rareFrac` 高会稀释别的键道（`FINDING-2026-12-05-game-breadth-and-coverage.md:285`）⇒ 验收要同时看"目标键进没进标签"和"`unionN`/别的键票掉没掉"。
- **D1c（机制对照）**：同母本同 seed，教师参数退回 DS 的原配方（`teacher2keys=mirror` + `rareOnly=mirror`）⇒ 若 D1c 出 2P 结构零而 D1 不出，"单键注入 ⇒ 结构零"这条就从推测变成有对照的机制结论。
- **D2**：母本取 hard 侧（`V3-T1b-AB1-CF` 或 `V3-STYL-HOLO`，见线 E）← 教师 `V3-DIV-LEW-P1`（唯一 purify 有效载体，`purify 效 69.6%`）⇒ 目标：hard 带出现 purify 票。
- 注入完一律接 PPO 回血（教训 #1：**蒸馏只当注入，不当成品**），回血前先跑 2P 结构零。

### 线 E（新风格 / 多样性）：**盘上已有三枚远的，不用训练**
23:40 的候选体检（`cand-screen-report.txt`，16 枚非池 V3 件全在 `fx-pool1220v3e` 同尺下量过）：

| 件 | 离现池最近邻 JSD | **arR**（`exam4n-arena-1214.tsv` 第 11 列 ⇒ 定带；⚠ 第一版误抄相邻的 `rShort` 列，23:54 已按脚本原值改正） | 有效掌握的缺键 |
|---|---|---|---|
| `V3-STYL-HOLO` | **0.2217** | **0.5083 ⇒ hard** | ring✓(7966手) taunt✓(2880手) railgun✓ drain✓ |
| `V3-S2-T2E-MULTI` | 0.1581 | **0.1086 ⇒ soft** | railgun✓ tank✓ holo✓(39手) drain✓ |
| `V3-T1b-AB1-CF` | 0.1573 | **0.1989 ⇒ soft** | ring✓(10543手) taunt✓ railgun✓ tank✓ drain✓ **rod✓(50手)** |

对照：现池两两中位 `.136`、11/20 枚在池内有 `<0.05` 的近邻 ⇒ 这三枚**比池内大多数成员都更外**，且 `V3-T1b-AB1-CF` 是全库目前唯一 `rod` 按次过线的枚（其余 24 份有 rod 读数的报告最高只有 2.3%）。
⚠ 这两条都改变判断：① 它们**没有 `.bak.meta.json`**，也不在 `registry.tsv`/`lineage.tsv`，且 `docs/artifacts/*` 默认被 gitignore（`git ls-files` 查不到）⇒ 入池必须 `git add -f` 权重 + 补一份写明"原件缺失、本夜重建"的 meta（§16/§31）；② `rod` 按 12-03 的用户裁定是"不追"（`METHODOLOGY.md:705,761`），今晚用户把它列进 T4"强弱各一枚会用"⇒ **按新口径它要有一票，但不为它开训练臂**，`T1b-AB1-CF` 的 rod✓ 属于现成件自带，正好合规地补上这票。

### 预算与停止线
- 训练产物上限：A 组 2 枚 + D 组 4 枚 = **6 枚**；线 M/线 E 是测量与入池，不占额度。
- 母本一律 `docs/artifacts/V3-*.bak`；**第一枚产物落盘立即验血统**（`v/arch/params` + `.bak` 与 `.bak.meta.json` 两半齐，§16/§31）。
- 空转早停：主尺失败或结构零立即停，不把剩余快照测完。
- 每臂实测成本以 A1 为准回填（supfit ≈2–4 分钟；PPO 6000 局待这次量准）。

## 四、池操作节奏（03:30 → 05:30）

**先定名单，再跑贵尺**（今早两条方法账之一）：canonical 人席两批（实测 13–20 分钟）与难度阶梯（96 格 ≈25 分钟）**都现读池表**，中途换一次名单就得重跑一次。顺序固定为：

1. 收齐候选 → 逐枚列门账（`promote --dry` 138s/枚 ‖ 2P 相对闸 ‖ seatKill band ‖ `pool-behavior-distance` 近重复 `JSD<0.02` 拒）→ 用户没点名的**不许 `--invite`/`--seat=`/`--arena=0`**（AGENTS §25）。
2. `pool-add` 一换一（**保持 20 枚**；若某枚候选是纯增则 21 枚，T2/T4 目标要按比例上调，先算再动）。
3. 名单定稿后一次性跑：`pool-2p-dist` → `pool-seat-canonical` 两批 → `check-canonical-seat` → `pool-add --audit` → `measure-point --bake` → `rebuild-map`（**先 `build-unified` 再 `viewer`**，否则 D234 ⑩c 假红，今晚已踩）→ 阶梯与 claims → 版本戳（`v2.4.1` / `epirus280` / `index.html` / `pages.yml --ver=` 四方同步）。
4. 定向门（不是整轮）：`--part=ship-pool` ‖ `--part=ship-promote` ‖ `--part=probe-instruments`（D237 在里面，今早 CI 就红过这条）‖ `--part=ui-contract` ‖ `--part=meta-repo`。
5. 5P 浏览器对战 smoke 一次（真 Chrome，不用应用内浏览器）。

## 五、"人类能看穿、AI 会掉"那条线（P1，穿插做）

换代后这把尺终于独立了（反弹三格不再同源），现读的坑位很具体：

| 坑 | 证据（`long` 两批 / 带内 gap） | 今晚动作 |
|---|---|---|
| `V3-DIV-LEW-P1` 被 `重火力+反弹` 打 | 裸 90/90 ‖ gap **+75.2/+75.2** | **不退役**（池下限）；改它的打法面：它是唯一 purify 载体，别动身份 |
| `V3-TAR9-FIX`、`V3-MINE-H5-P1` 同一席 | gap +45.9/+45.4、+47.4/+52.4 | 同上，训练时把"面对重火力+反弹人类"当监督信号（`privCritic`/`crossFireW` 未试过这维） |
| 三枚 `invited=1` 已计票的杀刀 | HOLO `攒钱+反弹` +33/+40、+33/+35 等 | 若线 A 的候选能顶替，优先**换掉**而不是留着 |

⚠ 这一节的判据依赖"末格是否计票"（第〇节第 1 条，未裁）⇒ 今晚**只降裸值/gap，不改 `CELLS`**，收口时把两口径并排列给用户看。

## 六、时间预算与停止线

| 时段 | 内容 | 落点 |
|---|---|---|
| 23:00–23:25 | P0 夹具滚代 + Stage-1 全池重扫 + 缺口表 | 一笔纯读数 commit |
| 23:25–23:55 | 线 A 母本预检（三枚候选的现读 gap/结构零清单）+ grep 已关闭路线 | 臂计划进本节 |
| 23:55–02:30 | 线 A（≤4 枚产物）+ 线 B（≤2 枚） | `docs/artifacts/` + `scratch/arms/` 日志 |
| 02:30–03:30 | 便宜筛（`card-usage --games=60`）+ 候选门账（`promote --dry`、2P、JSD） | 逐枚门账表 |
| 03:30–05:30 | 池替换（一换一）+ 全链收口（人席两批、2P、图、阶梯、版本戳） | 一笔 `v2.4.1`（若够格）或"今晚不入池"的判决笔 |
| 05:30–06:30 | 定向门 + 5P 对战 + 交班账（HANDOFF/FINDING/LIVE-LINES/PLAN） | 文档笔 |

- **06:30 后不开新臂**，只收尾已有产物与文书。
- 训练空转要提前终止：主尺失败或结构红立即停，不把剩余快照测完（§"训练空转要提前终止"）。
- 后台任务一层并发（≤2 个重活），靠通知不轮询；不跑整轮门禁（本地只跑定向腿，整轮交给 CI）。
- 破坏性动作一律挪到仓外 `Epirus-Web-artifacts-quarantine/cleanup-<日期>/`，且先与 `registry.tsv` 对账（§24）；今晚**预期零删除**。

## 七、什么算今晚做成

1. `fixtures.tsv` 与名册同代，20 枚 Stage-1 在新 `v3e` 下重扫完成，缺口表按**新分级**重算（并给按次有效率）。
2. 至少 **2 枚**带着缺键的候选（线 A 的 RING/TAUNT/MINIT 之中）阻断项被实测清掉或有"清不掉"的判决+数据。
3. 若 #2 达成 ⇒ 完成 **1–2 次一换一**，`audit bad=[]` 且 `blockedAuto=0`（靠真修好，不靠 invite）。
4. 若没达成 ⇒ 交班写明"哪一面被证伪、下一夜只试哪一面"（负结果要回原尺复测），并保持 `origin` 绿。
5. 全程不出现：批量 `--invite`、未登记 fixtureKey、缺 `.bak.meta.json` 的新产物、把旧代次读数与新读数混一张表。

## 六、本班对账（12-21 02:2x，逐条对上上面的验收项）

| 验收项 | 结果 | 证据 |
|---|---|---|
| 1 夹具与名册同代 + 新分级缺口表 | **达成** | `fx-pool1220v3e` 20/20 `fail=0`（`bf9dda0a`）‖ 交班时按表序核 `hard[:4]+soft[:1]` 与 `fixtures.tsv` 的 `real-opponents` 排序集合相等 ⇒ 三次换人后**仍是同一批尺**，不需重扫（`gap-effect-table-final.txt`） |
| 2 至少 2 枚缺键候选的阻断被清掉或给出"清不掉"的判决 + 数据 | **达成（换了一条路）** | 计划里的线 A（R1220 同族续训）在开臂前就被 §三之〇 的已判负账否掉，本班改走"拿 v2 原件重迁移"：`M1B` 清掉 `G(long)`（2.41→6.16）、`M4` 顶掉 `场A 还手 11.0%` 那枚；"清不掉"的判决也落了数据——`M6/M7/M8` 三枚全挂 `G4 打不穿的墙`、`M3` 把 `purify` 洗成 0 手 |
| 3 达成 #2 就完成 1–2 次一换一，`bad=[]` 且 `blockedAuto=0`（靠真修好，不靠 invite） | **超额：三次同带顶替** | `pool-add --audit`：`blockedAuto 0 ‖ untestedAuto 0 ‖ seatKilledAuto 0 ‖ seatUnknown 0 ‖ arenaUnknown 0 ‖ dupWid 0 ‖ untracked 0 ‖ bad=[]`，全程没用 `--invite`/`--seat=`/`--arena=0`（AGENTS §25） |
| 4 没达成就写清哪一面被证伪 | 达成 | `FINDING §十七之二/之三`（低频键补不回、重迁移倾向产墙）‖ `HANDOFF §三`（`mine` 的 hard 侧仍是输入面问题） |
| 5 全程不出现批量 invite / 未登记 fixtureKey / 缺 meta 的新产物 / 新旧读数混表 | 达成 | 九个新臂产物都带 `.bak.meta.json` 且 wid 逐枚核过父边（§16 血统核验）‖ `roster-whatif` 与 `gap-effect-table` 的对照只用同尺，前后差改用 `loo-votes` + `roster-whatif` 读（`gap-effect-table.txt` 与 `-after.txt` 是脚本两个版本，明写不许相减） |

**没做完的**：难度阶梯在册账换代（门 ⑮ 那条红）——批已按逐 seed 重跑中（`ladder-batch/` + `ladder-agg.mjs`）；`V3-HOLO-P12-P2` 的替代件 `M9` 因 `seatKill=2` 留候选。

## 七、本班终局对账（12-21 05:4x，交班点 `v2.4.2 / epirus282`）

上表 §六 写到 02:2x 为止；后半段又完成一次顶替、撤回两条判读、并修掉一次"本地绿而 HEAD 旧"的提交事故。逐条对上目标四段：

| 阶段 | 结果 | 现读证据（都已在 HEAD 里） |
|---|---|---|
| P0 尺与名册同代 | **达成，且随第四次换人仍然成立** | 夹具 `fx-pool1220v3e` 未换代（`hard[:4]+soft[:1]` 表序与 `fixtures.tsv` 的 `real-opponents` 逐字相等，soft 头仍是 `V3-CMB-9101`）‖ `ship-pool` ⑩f 判"20 枚 skill-report 与现算指纹 `a44c0862` + 夹具同代"绿 ⇒ **不需要全池重扫** ‖ 分带缺口表 `gap-effect-table-final.txt` → 换代后 `gap-effect-table-w2.txt` |
| 训练（修阻断 + 开新血统） | **达成（四枚重迁移件 + 两臂判负留档）** | R1220 三枚阻断件全部被过闸新件替换（`M1B/M2C/M4`）‖ 第四枚 `W2` 清掉一枚不可训 + 跨带倒挂件（`STYL`）‖ `W1` 判负留档（反弹墙穿透零命中 + 摆架势 75%）‖ 血统核验逐枚做（wid 与母本、同原件不带破口的 M6/M8 全不同） |
| 逐枚替换/添加（20–30 枚、两带接近、两带各自覆盖） | **池形达成 20 枚 `hard 10 / soft 10`；覆盖按带达成"部分"，且已给出不达成的每一格** | `--audit` `bad=[]` ‖ soft 带本班新达标 4 格、新回吐 1 格（`cannon` 会用 3→2）；hard 侧 `cannon/firestorm/laserEye/mine/miniT/taunt/transfer` 仍 SHORT，且 §二十七 证明"低频键补不回、`mine` 训练面四条路都试过" ⇒ **剩下的缺口在输入面与注入面，不在剂量** |
| 全链收口与定向门 | **达成** | 定向腿 7/7 绿（`gates-final-w2.txt`：ship-pool 1/1 ‖ ship-promote 19/19 ‖ ui-contract 9/9 ‖ ship-artifact 1/1 ‖ ship-feas 10/10 ‖ probe-instruments 28/28 ‖ meta-repo 13/13）‖ 真浏览器 `SMOKE OK / JS errors none` ‖ 阶梯在册账第二次换代完成 ‖ 逐笔 `git show --stat` + `git show HEAD:` 复核 HEAD 自洽 |

**§六 第 4 条里"重迁移倾向产墙"这句已撤回**（04:1x，FINDING §二十四）：G4 判的是"被一行脚本 >60% 稳赢 = 太脆"，不是"打不穿"。同批撤回的还有 §六 引用的 `shortR` 单行分段边界（§二十五：单粒 sd≈0.19 ⇒ 定档只准用 6 粒聚合 ±SE）。

**交班时留给用户的五项**（都不该由夜班按开关，账在 `HANDOFF §五/§六/§七`）：人席第 7 格计不计票 ‖ 两枚 `invited=1` 是否继续留池 ‖ 是否为"成员可训性"补门（现只有入池闸，不追判在册）‖ `V3-HL-P18HP-s7` 的 `--refresh` 对齐会让门 ③ 判正确的红 ‖ `M2C` 的 hard 档是继承来的、落在两带重叠区（0.418 ± 0.060）。
