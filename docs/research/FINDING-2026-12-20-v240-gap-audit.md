# FINDING · 12-20 晚 · v2.4.0 之后池还短什么（换代后的缺口清点）

> 现场（现读）：`main = b110ea96` ‖ 产品 `v2.4.0` ‖ 缓存戳 `epirus279` ‖ 规则指纹 **`a44c0862`**（12-20 白天从 `fd390b23` 换过来）‖ 池 **20 枚（hard 10 / soft 10）** ‖ 两张 canonical 人席表 + 2P 分母与现池同代（`poolSig=12a810466fc7 ‖ games=200/80 ‖ fp=a44c0862`）‖ `pool-add --audit bad=[]` ‖ 定向门 `ship-pool` 1/1 绿（不是整轮）。
> 本文只清点"缺什么、有没有弹药"，不改任何判据。R1220 那六枚的入池事故与教训见 [`FINDING-2026-12-20-r1220-pool-add-rollback.md`](FINDING-2026-12-20-r1220-pool-add-rollback.md)。

## 一、换代把尺修好了，于是冒出一个**新的在册口径问题**

早上 06:1x 报的"canonical 人席表反弹族三格其实是同一格"（104/104 行逐字同值，因由是 `tools/audit-lib.mjs:55-66` 的兜底支路从不触发），**白班已经把它当一件事修掉了**：`tools/audit-lib.mjs` 里两席都重写过（源码注释写着"2026-12-20 拆开原死兜底"）——`攒钱+反弹(会玩)` 改成"零威胁 / `ep≥5` / 血厚且 `ep≥3` 走 `pickDeepSaver`，否则刷反弹过渡"，`重火力+反弹` 改成"`ep≥2` 走 `pickHeavyFire`、零威胁或血厚奇数回合攒气至 `ep=2`，否则刷反弹"。现读结果：**80 行里只剩 11 行同值，最大差 86.5pt**。
（注意账的完整度：`CHANGELOG.md` 第 14 行只写了 `重火力+反弹` 那一席和它的复测 `21.7%/75.0%/30.0%`，`攒钱+反弹(会玩)` 这席的改写没进发布账。）

⇒ 但 `champion-map/seat-rule.mjs:20` 的 `CELLS` 仍然只数六格，排除末格 `重火力+反弹` 的理由（"末格与攒钱格逐字相同，不计重复票"）已经失效。**按七格重算（同一份带内实现）：带伤从 3 枚变 6 枚，新增 `V3-TAR9-FIX`、`V3-DIV-LEW-P1`、`V3-MINE-H5-P1`，其中 `V3-DIV-LEW-P1` 的 `long·重火力+反弹` 带内 gap 是 +75.2/+75.2（线是 20）**。

这不是门禁坏了，是**一条口径的前提被换代换掉了**。影响账、选项与建议都在 [`PROPOSAL-2026-12-20-seat-7th-cell.md`](PROPOSAL-2026-12-20-seat-7th-cell.md)（改 `CELLS` = 改在册锚，AGENTS §10，要用户点头；本班没动，只把"末格独立性"写进 `check-canonical-seat` 的成功行，并给这条新读法做了正对照）。

## 二、三枚带伤成员是 `invited=1` 挂在池里的，note 写的"微压线"与数不符

| 成员 | 档 | invited | 表记 seatKill | 越线格（带内 gap 两批） |
|---|---|---|---|---|
| `V3-HOLO-P12-P2` | hard | 1 | **2** | `multi·攒钱+反弹` +33.3/+40.3 ‖ `long·攒钱+反弹` +33.4/+34.9 |
| `V3-V2-MINE-ARM` | hard | 1 | **1** | `long·全程刷反弹` +28.1/+20.6（另 `攒钱+反弹` +17.7/+17.7 贴线） |
| `V3-COMBO5K-M` | soft | 1 | **1** | `long·攒钱+反弹` +30.2/+27.2 |

三枚的池表 note 都是"v2.4.0 暂标 invited=1（人席微压线待后续精修，保 30/30 覆盖）"。**gap 超线 8–20pt、最大 40pt，不是"微"**：作为对照，今早 03:2x 触发退役的那三枚，裸值只有 26–36。按 AGENTS §25，`invited` 是逐项点名的例外通道，这三枚是换代当天批量标的 ⇒ 要么逐枚立案精修，要么逐枚由用户点名留池，不能一直挂着。

## 三、§155 覆盖：N=20 时五个键短九票

`node docs/research/evidence-2026-12-05-nightprep/coverage-whatif.mjs`（目标值从 `docs/METHODOLOGY.md` §155.2 解析，不在脚本里维护）：

| 键 | 现 | 目标 | 缺口 | 现役载体（`skill-report.stage1.coverage`，fp=a44c0862） |
|---|---|---|---|---|
| `mine` | **1** | 4 | **差 3** | 只有 `V3-CMB-9101`（9） |
| `armor` | 8 | 10（半池） | 差 2 | `HP-ARM-SOUP` ‖ `TAR9-FIX` ‖ `V2-DG-MIR4` ‖ `V2-E3B-F60-W2` ‖ `V2-ECO3-MIR-P3` ‖ `CMB-9101` ‖ `COMBO5K-M` ‖ `MINE-H5-P1` |
| `miniT` | 2 | 4 | 差 2 | `HL-P18HP-s7`（5） ‖ `PFSP-C1-CANM`（2） |
| `laserEye` | 3 | 4 | 差 1 | `DIV-LES-P2`（59） ‖ `LEW64-KIT`（79） ‖ `HL-P18HP-s7`（1） |
| `taunt` | 3 | 4 | 差 1 | `V2-E3B-F60-W2`（81） ‖ `COMBO5K-M`（114） ‖ `V2-COMBO5K-P2`（96） |
| `tank`/`cannon`/`firestorm`/`proto`/`transfer` | 11/4/8/12/6 | 10/4/4/4/4 | ✔ | — |

**两条口径注意**：
1. `V3-V2-MINE-ARM` 与 `V3-MINE-H5-P1` **名字带雷但 coverage.mine = 0** —— 与今早"包名不等于行为"完全同形（那次是 `V2-MINE-CLEAN`/`MINE-H5-P4` 一枚都不埋）。判载体只能读报告/行为，不能读 lineage。
2. 覆盖是**比例**：补进第 21、22 枚会把 `armor` 的半池目标推到 11、`round(N/5)` 目标仍是 4 ⇒ 补票要连着算，别补一票以为达标。

## 三之二、同一批权重，两把运行时尺给的覆盖差很多——但缺口仍然成立（要连尺一起裁）

`behavior-signatures.tsv` 来自 **exam-4n 累积**（每枚 71,330–107,269 次出手，中位 86,192），`skill-report` 来自 **Stage-1 夹具**（120 格 × `--games-census=10`，且 `coverage` 要 ≥ `--coverth=3` 次才记一票）。两把都是按 action 事件落的运行时账，但剂量差一到两个数量级 ⇒ 逐键并列（目标见 METHODOLOGY §155.2）：

| 键 | 目标 | 报告尺 | 4N `sk>0` | 4N `≥0.1%` | 4N `≥0.3%` | 判读 |
|---|---|---|---|---|---|---|
| `mine` | 4 | 1 | 4 | **2** | 0 | 会碰雷的有 4 枚，但频率全在 0.1% 以下 ⇒ 两把尺都短 |
| `miniT` | 4 | 2 | 4 | **0** | 0 | 同上，且更空 |
| `taunt` | 4 | 3 | 5 | **4** | 3 | **唯一在一把尺下达标的**（4N ≥0.1% 刚好 4 枚） |
| `laserEye` | 4 | 3 | 4 | 2 | 2 | 两把都短 |
| `armor` | 10 | 8 | 18 | 8 | 3 | `>0` 那个 18 是噪声，不能当载体 |
| `tank` | 10 | 11 | 12 | 11 | 11 | 达标（两把） |
| `cannon` | 4 | 4 | 7 | 4 | 3 | 报告尺达标，≥0.3% 掉到 3 |
| `firestorm` | 4 | 8 | 11 | 7 | 4 | 达标 |
| `proto` | 4 | 12 | 18 | 6 | 5 | 达标 |
| `transfer` | 4 | 6 | 16 | 9 | 3 | 达标（≥0.3% 也够） |

**三条结论**：

1. **别拿 `sk>0` 当覆盖**：那样 `armor` 会变成 18/20，而它的含义只是"八万次出手里出现过一张牌"。要么带门槛，要么就只用报告尺。
2. **`mine` 缺口的真相不是"零弹药"**：在册报告自己的字段就把机制摊开了——`coverage[k]` 记的是**"夹具里该招 ≥`--coverth=3` 次的格子数"**，而 `stage1.totalUses[k]` 才是全局出手数。现读：

| 枚 | Stage-1 `totalUses.mine` | `coverage.mine` | 4N 签名推算的埋雷次数 |
|---|---|---|---|
| `V3-CMB-9101` | 136 | **9** | ≈154 |
| `V3-PFSP-C1-CANM` | **1** | 0 | ≈187 |
| `V3-V2-MINE-ARM` | 键都不存在（`perCast.mine.use=0`） | 0 | ≈66 |
| `V3-MINE-H5-P1` | 键都不存在 | 0 | ≈51 |

   ⇒ 同一枚 `V3-PFSP-C1-CANM`，在 4N 的十万次出手里埋了约 187 次雷，在 Stage-1 那 120 格里只出了 **1** 次 —— 差的是**夹具能不能开出埋雷窗口**，不是这枚包会不会。`miniT` 同理（`V3-CMB-9101` 用 10 次但 coverage 0；`V3-T8-HLSOUP` 的 4N 份额 <0.1%）。
   ⇒ 所以"补 `mine`/`miniT`"有三种花得完全不一样钱的动法：**(a) 调夹具剂量把低频招读出来**（零训练成本）、**(b) 换/训包真改行为**（一枚 PPO 臂 30–45s 但整条入池链 ≈10 分钟起）、**(c) 改目标口径**（要点头）。**当前在册账没有区分 (a) 与 (b)**，所以别先开臂——先做一次剂量敏感性（同一个夹具把 `--games-census` 从 10 抬到 40，看这几键翻不翻；跑完把在册 JSON 用 `git checkout` 还原，不留脏读）。
3. 盘外候选**没有 4N 签名行**（六枚 R1220 与 10 枚孪生件全无）⇒ 它们只有报告尺或 `card-usage` 60 局的替身尺，比在册覆盖更粗；下一节的"弹药"表凡引 4N 处只对在册 20 枚成立。

## 四、弹药盘点（盘上有没有现成件能补）

盘上 `docs/artifacts/V3-*.bak` 共 36 枚 = 池 20 ‖ R1220 六枚（已退） ‖ 孪生件 10。逐键看谁真会那招：

| 弹药 | 载体证据 | 挡在哪 |
|---|---|---|
| `V3-R1220-MINIT` | `miniT` 45（现行报告） | promote **block**（G4 63% / G5 66%） ‖ 2P **BLOCK**（3 格结构零） ‖ seatKill 1 |
| `V3-R1220-TAUNT2` | `taunt` 103 ‖ `armor` 18（一票补两键） | 2P **BLOCK**（1 格结构零 + 3 格落后） |
| `V3-R1220-TAUNT` | `taunt` 108 ‖ `armor` 8 ‖ `tank` 79 | promote **block**（反弹墙穿透零命中） ‖ seatKill 1 |
| `V3-R1220-CANNON` / `-CANNON2` | `cannon` 97 / 95 | 2P **BLOCK**（结构零 3 格 / 1 格）——而 `cannon` 已经 4/4 达标，不需要 |
| 孪生件 10 枚（`STYL-HOLO` ‖ `V2-E3B-F60` ‖ `S2-T2E-MULTI` ‖ `T1b-AB1-CF` ‖ `TAR9-V3P5` ‖ `HOLO-P12-P1/s7` ‖ `V2-ECO3-MIR*`） | 只有 `tools/card-usage.mjs --games=60` 的行为谱（**另一把尺**）：`STYL-HOLO` taunt 4.77 / cannon 7.50 ‖ `V2-E3B-F60` taunt 2.27 / armor 1.32 ‖ `T1b-AB1-CF` laserEye 0.73 | **都没有现行 skill-report**：`pool-skill-report --stage=1` 拒绝非池成员（"候选请先入图"），而 `measure-point --bake` 对已量过的 id 报"batch 已存在" ⇒ 今早撞过的死锁在 v3 代一样在。要拿在册口径的数，只能先走 `promote --dry` + `measure-point` 链 |

⇒ **结论要说准：`mine` 不是"零弹药"，而是"零高频弹药"**（见三之二第 2 条：池内四枚都会碰雷但都 <0.1%，而盘外十六枚候选在两把尺下都没有 `mine`）。`miniT` 只有 MINIT 一枚且两道门全 block。`taunt` / `armor` 有现成件但都卡在 2P 结构零或墙穿透。⇒ 补票的第一步是**裁夹具剂量**（量具侧，便宜），第二步才是给 `mine`/`miniT` 开新臂（贵，且要在新根下训）。

## 五、换代还有一处没跟上：`promote` 册子整个是空的

- `champion-map/data/page/promote.tsv` 有 453 行，但**按 id 和按 wid 扫，20 枚在册成员命中 0/20**。池表那一列 `promoteVerdict=pass` 是从 v2 父包继承来的字符串，`a44c0862` 下从没重跑过 `promote-champion`。
- 有 v3 promote 原文的只有那六枚已退候选（`docs/artifacts/promote-V3-R1220-*.txt`）。
- 更要紧的是：`ship-pool` 印的"体检没量过的自动成员 0 枚"读的就是那个继承值 ⇒ **这条门看不见空白**。本班正按 `promote-champion --dry` 逐枚补测（一枚实测 **138s**，`--dry` 自证"未写任何文件"；批量 `tools/promote-dry-batch.mjs --jobs=4`，日志落 `scratch/dry-batch/`）⇒ **逐枚裁决见本文第八节**（已跑完并入册：`19 pass ‖ 7 block`，其中在册三枚 block）。

## 六、迁移不是等价换壳：权重数值与尺度都变了，八个键的出手归零

对每一枚 `V3-*` 与它 note 里写的源包（`源=X`）现读 `docs/artifacts/*.bak`：

| 对 | 参数量 | `dims` | 权重全域范围 | 权重均值 |
|---|---|---|---|---|
| `V2-MINE-ARM-PPO` → `V3-V2-MINE-ARM` | 19,681 → 19,681 | 新增 `bagFix:1` | **[-4.723, +5.422] → [-0.826, +0.623]** | −0.0291 → +0.0094 |
| `DIV-LEW-P1` → `V3-DIV-LEW-P1` | 19,681 → 19,681 | 同上 | **[-4.726, +5.442] → [-0.601, +0.624]** | −0.0288 → +0.0041 |
| `CMB-9101` → `V3-CMB-9101` | 19,681 → 19,681 | 同上 | 同为"量级被压小"，逐位哈希不同 | — |

⇒ **同一套网络尺寸（19,681 个参数、`v:92`、`arch S1o`）下数值整个换了一批**，且幅度大约缩到原来的 1/7。这就解释了为什么"行为"会掉：logit 尺度被压平以后，贪心选卡的排序会变，冷门卡更容易被永久压过。

**代价逐枚数出来（源包 `coverage>0` → 迁移包 `coverage=0`）**：

| 键 | 归零的枚数 | 具体（源→迁移，旧值→新值） |
|---|---|---|
| `mine` | **3** | `V2-MINE-ARM-PPO`→`V3-V2-MINE-ARM` 37→0 ‖ `MINE-H5-P1` 14→0 ‖ `PFSP-C1-CANMINE`→`V3-PFSP-C1-CANM` 13→0 |
| `armor` | 3 | `V2-COMBO5K-P2` 37→0 ‖ `V2-MINE-ARM-PPO` 75→0 ‖ `DIV-H6-P2` 7→0 |
| `taunt` | 3 | `HP-ARM-SOUP-G` 2→0 ‖ `V2-DG-MIR4-PPO` 3→0 ‖ `HL-P18HP-s7` 1→0 |
| `cannon` | 3 | `V2-MINE-ARM-PPO` 1→0 ‖ `T8-HLSOUP-s7` 1→0 ‖ `MINE-H5-P1` 3→0 |
| `laserEye` | 2 | **`DIV-LEW-P1` 82→0** ‖ `V2-FS-CLEAN` 14→0 |
| `miniT` | 2 | `T8-HLSOUP-s7` 2→0 ‖ `CMB-9101` 3→0 |
| `firestorm` | 2 | `V2-MINE-ARM-PPO` … ‖ `COMBO5K-MULTI-PPO` 1→0 |
| `proto` | 1 | `V2-MINE-ARM-PPO` 5→0 |

（反向也有：`V3-HOLO-P12-P2` 新增 `firestorm`/`transfer`，`V3-DIV-LEW-P1` 新增 `transfer` 等 ⇒ 不是单纯衰减，是策略换了排序。）

**代次账缺了半截**（说准一点，别一竿子打翻）：`champion-map/data/registry.tsv` **有** 25 行 V3 记录，含 `parent`（v2 源包）、`parentSrc=distill-v3`、逐枚 `metaSeed`、`sha256` ⇒ **变换的名字和种子是有账的**。但三件事没有：
1. `docs/artifacts/V3-*.bak.meta.json` —— **在册 20 枚一个都没有**（只有那六枚已退候选有）。按 AGENTS §31"参数在 meta 里"与今早立的"`.bak` 与 meta 两半都要断言"，这次只落了半张。
2. **仓内不存在叫 `distill-v3` 的实现**：全仓 grep 这个串只命中数据表（`registry`/`lineage`/`build/*.tsv`），`tools/`、`training/`、`champion-map/` 里没有对应脚本 ⇒ 换壳的**具体做法（步数/教师/剂量/是否续训）无法从仓内复现**。
3. **12-20 白天这一班没有任何研究文书**：`docs/research/` 里没有 v2.4.0 的 FINDING / HANDOFF / STATUS（只有早上我那份 `HANDOFF-2026-12-20-seat-vintage-closeout.md` 与晚间的 R1220 事故账）⇒ AGENTS §11"收工必留交接"这一条今天断了，而这次动的是**规则根 + 全池权重**。

**与 CHANGELOG 那句 `30/30 技能全覆盖` 的关系（口径，不是打架）**：发布账用的是**出现/带得出**口径（`stage1.unionN`，且 `envOnlySkills` 里的技能也算），而 §155 的目标口径是**真按 action 事件出手**（`stage1.coverage>0`）。例：`V3-PFSP-C1-CANM` 的 `envOnlySkills` 含 `mine`/`miniT`，`perCast.mine.use=1`，但 `coverage.mine=0`。⇒ 两句都对，但**不能互相引用**：说"全覆盖"时要写是哪把尺，否则下一班会以为 §155 的九票缺口已经不存在。

## 七、本班做完 / 没做的

**做完**：把三笔只在本地的提交推上 `origin`（`4e549a7e` AGENTS §25–31 + 六枚权重、`74e39b9f` R1220 证据归档、`7c6fe403` pool-add 缺信息硬失败）；给 `check-canonical-seat` 的"末格"读数补了**有牙**的检测（正对照：把末格抄成同值 ⇒ 读到"≥90% 同值，六格口径成立"）；末格计票的影响账写成 PROPOSAL；覆盖与弹药清点（本文三、四节）；把"30/30 全覆盖"与 §155 行为口径的差别钉清（第六节末）；在册 20 枚 `promote --dry` 补测并**入册**（V3 行 0 → 26 行，`19 pass ‖ 7 block`；在册三枚 block，见第八之二节）。

**没做（都要用户点头或要开新臂）**：翻那三行 `promoteVerdict`（证据已在册，一条命令可执行，见第八节第 2–3 点）；改 `CELLS`；三枚 `invited=1` 的精修或退役；`mine`/`miniT` 的新训练臂（**先做第八节之外的剂量敏感性**）；给"promote 空白"加门禁腿——**这一条现在只是被本次补测临时堵上**，册子对 v3 代仍没有代次列，下次换根还会重演（要加就得给 `promote.tsv` 补 `rulesFingerprint`，属改在册表结构）。

## 八、在册 20 枚体检：**三枚实际 block**（明细见八之二）

## 八之二、在册 20 枚 `promote --dry` 裁决表（19 枚批 + 1 枚单跑）

`promote-champion --dry` 逐枚跑完（138s/枚，19 枚走 `tools/promote-dry-batch.mjs --jobs=4`），日志已进被 promscan 扫描的目录 `docs/artifacts/e1220-out/dry-V3-*.txt`，裁决已入册 `champion-map/data/page/promote.tsv`（V3 行 0 → **26 行**：`19 pass ‖ 7 block`）。

| 在册 20 枚 | 体检裁决 | 阻断项 |
|---|---|---|
| 17 枚 | **pass** | — |
| `V3-V2-E3B-F60-W2`（hard） | **block** | `场A 还手 11.0% < 20%`（被四席围殴时的还手率 = 主动 + 反弹[含藤甲/反伤原型] + 生效转移） |
| `V3-HL-P18HP-s7`（soft） | **block** | `G(long) 有效技能数 2.58 < 3`（selfPlay 2.58 ‖ breadthProfile 2.76 ⇒ 长程打法坍缩到两三张卡） |
| `V3-PFSP-C1-CANM`（soft） | **block** | `G(long) 有效技能数 2.41 < 3`（selfPlay 2.41 ‖ breadthProfile 2.47） |

**三点对上了**：

1. 这三枚**正是** `feasibility` 里 `okLong=0` 的那三枚（第九节）⇒ 两把独立尺（promote 体检 / 可行性标签）互相印证，不是某把尺抖动。
2. `pool-add --refresh` 会提出把这三枚 `promoteVerdict` 从 `pass` 改成 `block`；改完 `pool-add --audit` 就是 **`blockedAuto=3 ‖ bad=[三枚]`**，`ship-pool D234 ③`（"自动成员不许带伤"）**判红**。补丁与 audit 原文留在 `evidence-2026-12-20-v240-gap-audit/refresh-flip-3-members.patch` ‖ `audit-after-refresh.json` ‖ `block-reasons.txt`。
3. **本班没有替用户翻这三行**（翻完 CI 会红，而红是要求一个处置决定：`invited=1` 逐枚点名接受 / 修行为 / 退役换件 —— 按 AGENTS §25 点名权在用户）。已回退到原表并重烘图页保持门绿（`build-unified → viewer` 全链，`ship-pool` 复跑 **1/1 绿**）。要翻就一条命令：`node tools/pool-add.mjs --refresh && node champion-map/pipeline/build-unified.mjs && (cd champion-map && node viewer.mjs $(cat bake-flags.txt))`。

**顺带一个流程事实（下次别再踩）**：`champion-map/promote.tsv` 变了就必须**先跑 `build-unified.mjs` 再烘** `viewer.mjs`，否则 D234 ⑩c 判"在册 index.html ≠ 现烘"——门自己会跑 `build-unified`（`tools/gates/ship-pool.mjs:322-323`），只烘不编译必然假红。


## 九、可行性标签的换代账（今早那份"五枚栽墙"的账在 v3 代不可比）

现读 `champion-map/data/feasibility.tsv`（表头 10 列：`pack_id, ok, fails, g2, tag, okLong, failsLong, okShort, failsShort, source`）对在册 20 枚：

- **反弹墙那一条线，整池过了。** 今早 05:5x 数是"25 枚里 5 枚 `ok=0`，五枚全栽在【反弹墙伤害 ≤0.5/局】"；v2.4.0 下 `failsLong`+`failsShort` 里**一条墙线都没有**。⇒ 用户说的"补上了重大漏洞"，在行为面上就落在这里（与 `bagFix=1` 修掉 30 维 `self.bag23` 死特征 + `beadAfford` 异常相合）。
- **短处换了维度**：`okLong=0` 三枚、`okShort=0` 一枚，栽的是另外两条线——
  - `V3-V2-E3B-F60-W2`（hard）：`场A 还手 2.3% < 20%`（long）‖ `11.0%`（short） ⇒ 两把桌形都不过；
  - `V3-HL-P18HP-s7`（soft）与 `V3-PFSP-C1-CANM`（soft）：`广 G 2.58 / 2.41 < 3`（短程有效技能数不够）⇒ 只挂 `okLong=0`。
- **汇总列 `ok` 与 `fails` 对 20 枚全为空**（`ok 空 20/20 ‖ fails 空 20/20`）⇒ 这一代只落了分桌标签。页面读的是 `okLong/okShort`，所以图上看不出来；但**任何按 `ok` 列读"过没过线"的旧脚本/旧账会在 v3 行上读到空**。今早那份 `HANDOFF-2026-12-20-seat-vintage-closeout.md` §三第 1 件（壳对 `ok=0` 的豁免、"五枚全栽墙"）是 **v2.3.33 世代的账**，在 v2.4.0 下要按本节重读，不能直接引用。
- 与第六节同源的解释：包内没落 `feasibility` 历史记录 ⇒ `feas.mjs` 只能现算分桌两把，写不出汇总 `ok`/`fails`。补 meta 时这条会一起好。

## 十、Stage-1 夹具已经和名册脱钩（我那个剂量实验跑不起来，真因在这）

`tools/pool-skill-report.mjs` 有一道自证：`realPackFixtures(现池)` 算出的真包对手必须逐字等于 `fixtures.tsv` 声明，否则响亮 exit 2（AGENTS §3/§7）。现跑（`--stage=1 --packs=… --games-census=40 --out=scratch/dose40`，产物目录为空 = 一个都没跑）报：

```
⛔ 现役池真包夹具已变：
   V3-CMB-9101,V3-DIV-H6-P2,V3-DIV-LES-P2,V3-HOLO-P12-P2,V3-HP-ARM-SOUP
   !== fixtures.tsv 声明的 V3-CMB-9101,V3-COMBO5K-M,V3-DIV-H6-P2,V3-DIV-LES-P2,V3-HOLO-P12-P2
```

- 夹具定义是"现役池 `hard[:4] + soft[:1]`（随池滚动 ⇒ 池换代时 bump fixtureKey）"。v2.4.0 做了 **2 对 2 换带**（含 `V3-COMBO5K-M` hard→soft），头四名就变了，**但 `fixtures.tsv` 停在 `fx-pool1220v3c` 没跟着滚**（该文件最后一次提交就是 `5175a743`）。
- ⇒ 在册 20 枚的 Stage-1 读数（含我上面引用的 `mine 1/20`、`armor 8/20`、闭环票）是**换带前对手夹具**下量的；按 §7「不同夹具的读数不混表」，它们与当前名册不同代。
- 还有一处：六枚 R1220 候选的 `skill-report` 打的是 **`fx-pool1220v3d`**，而 `fixtures.tsv` 里登记的只有 `v3c` ⇒ 那个 key 没进册（多半随那次回退的 `stash@{0}` 一起丢了）。所以"六枚无一全过"这句里，凡依赖夹具的比较都还欠一次同代次复测。

**修法（一条链，约 17 分钟，但会改在册读数的代次，要先点头）**：
1. 把 `fixtures.tsv` 的 `real-opponents` 滚到当前名册算出的五枚，`fixtureKey` bump 成 `fx-pool1220v3e`，并按 §7 **换列族**（新批次读数不许与 v3c 的混进一张表）。
2. `node tools/pool-skill-report.mjs --stage=1 --all-pool --jobs=4`（在册 20 枚重扫，实测约 45–63s/枚 ⇒ ≈ 5–7 分钟/四路）。
3. 顺手把六枚候选在同一夹具下重打 Stage-1（`--candidate --out=` 独立目录，**不碰在册表**），这样"该不该让它们回池"才有同代次的数可比。
4. 重扫后 §155 的票会重算 ⇒ 再决定 `mine`/`miniT` 要不要开训练臂。**剂量敏感性实验排在第 2 步之后**，否则测的还是错位夹具。
