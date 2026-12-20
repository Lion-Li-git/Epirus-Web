# FINDING · 12-21 夜班 · 夹具换代后的分带缺口账 + 换代损失的第一手证据

> 承接 [`FINDING-2026-12-20-v240-gap-audit.md`](FINDING-2026-12-20-v240-gap-audit.md)（白班 v2.4.0 换代与 DS 回退的账）与 [`PLAN-2026-12-20-night-qoder.md`](PLAN-2026-12-20-night-qoder.md)（本班计划）。
> 现场：`fx-pool1220v3e` ‖ 规则 `a44c0862` ‖ 池 20 枚（hard 10 / soft 10）‖ 起于 `ad38e247`。
> 用户 23:3x 追加四条口径（池 20–30 枚 · 两带数量接近 · 覆盖按带各算 · 不许纯覆盖）与"学 DS 六枚的失败经验""可以开新血统"。本文件记本班**已实测**的部分。

## 一、尺与名册终于同代（P0，`bf9dda0a`）

`champion-map/data/skill-report/fixtures.tsv` 的真包夹具定义是"现役池 `hard[:4] + soft[:1]`（表序）"，而 v2.4.0 的两次换带没有滚本表 ⇒ `pool-skill-report --stage=1` 从 21:0x 起一直 `exit 2` 拒跑（`tools/pool-skill-report.mjs:509-516` 的自证闸）。本班把它滚成 **`fx-pool1220v3e`**（`d` 位留给白班 R1220 那批一次性候选票 `fx-pool1220v3d`，它从未登记进本表 ⇒ 不与在册票混表）：

- 夹具五枚从 `V3-CMB-9101,V3-COMBO5K-M,V3-DIV-H6-P2,V3-DIV-LES-P2,V3-HOLO-P12-P2` 变为
  **`V3-DIV-H6-P2,V3-DIV-LES-P2,V3-HOLO-P12-P2,V3-HP-ARM-SOUP` + `V3-CMB-9101`**。
- 20 枚 Stage-1 全量重扫：`==== 20/20 包完成（fail=0）fixture=fx-pool1220v3e fp=a44c0862 ====`（19–30s/枚，jobs=4）。
- `skill-report.html` 重烘（20 枚，missing=0）；`champion-map/data/unified.tsv` 随 promote 册子重算（20 枚 V3 的体检结论列不再空），`build-unified.mjs` 连跑两次逐位相同。
- 定向门 `np-test --part=ship-pool` **1/1 绿**（含 ⑩f 夹具代次闸）——注意这是**定向腿，不是整轮**。

## 二、"会用"与"有效"是两件事：分带双门槛缺口表

新量具 `evidence-2026-12-21-night-p0/gap-effect-table.mjs` + 口径唯一实现 `gap-lib.mjs`：

- **一票 = `coverage>0` 且 `totalUses≥20` 且 该键主尺 ≥ 门槛**。`totalUses≥20` 这条直接沿用 `tools/pool-skill-report.mjs:118` `closureRow` 自己在用的可信线，不另开口径。
- **六键不出有效票**：`guard`/`bagua`/`shift`/`reflect`/`jinshield`/`armor` 走 `qualityRate`，而这把尺**自己在源码里写明**"四席同包 ⇒ 决策相关，本读数只配当**相对排序键**，不配当绝对合格线"（`tools/defense-quality.mjs:72-74`）。⇒ 我最初的 `qualityRate≥50` 门槛是无效判据（会全员红），已降级为仅记录。**这是"用尺前先读这把尺的条款"的第五次踩坑**（见 memory 同名条目）。
- `ring` 不用 `effectRate`（那是 `epGained/epPaid` 的**比值**，候选能读出 3963%），改用"断链率 ≤50 且均链长 ≥1.5 **且链样本 ≥5**"——最后一条是本班加的：`V3-TAR9-FIX` 83 手全在 **1** 条链里，`abortRate=0/1` 没有分辨力。

结果（`gap-effect-table.txt`）：

| 现象 | 读数 | 含义 |
|---|---|---|
| T1 七键 | `ji`/`gun` 各 10/10 覆盖、`snipe` 有效 10/10、`guard`/`reflect` 覆盖 10/10 | 基础层**没有缺口**，与用户"过线自动会"的判断一致 |
| **`bigT` hard 带** | 会用 **5/10**，有效 **0/10**（中位 19.3 = 每手 0.48 点 / 上限 2.5） | hard 带"会按大雷但基本白打"，是**有效率缺口**而非覆盖缺口 |
| **`mine` 全池** | hard 0/10 ‖ soft 1/10 且该枚 `效 0%`（136 手埋雷，触发 **0**，过期 117） | 唯一使用者完全不兑现 |
| **`rod` 全池** | 会用 hard 0 / soft 2，有效 **0/20** | 换代后仍然 0% 真挡雷 |
| T4 三处侧带缺口 | `purify` 缺 hard（soft 那枚 69.6% ✓）‖ `mirror` 缺 soft（hard 那枚 83.3% ✓）‖ `dualGun` 两带都 ✔ | "强弱各一枚"里真正缺的是**带方向**，不是全池总量 |
| T3 剂量缺口 | `taunt`（用它的枚 99.6/99.4 都过线）‖ `laserEye` 1/2 ‖ `cannon` 1/3 ‖ `miniT` 0/2 | `taunt` 是**纯剂量**缺口（会且有效，只是人少），治法与"用了不灵"完全不同 |

⚠ 与上一版的差异必须写清：按带各算 + 要有效之后，缺口从"§155 短 9 票"变成 **hard 侧 13 键 / soft 侧 11 键不达标**；其中新增的判据贡献主要是 dose 线（`totalUses≥20`）——它把 `proto` hard 从 3 票压到 1 票、`railgun` soft 从 7 压到 6，说明**有几枚包在那 120 格里只摸了一两下**。

## 三、换代损失的第一手证据：`mine` 的触发行为是被迁移洗掉的，不是池里从来没有

扫全库 129 份 Stage-1 报告里 `perCast.mine.arm>0` 的 13 枚（`mine-regression.txt`）：

| 枚 | 代次 | 埋雷手数 | 触发率 | 按次有效率 | 过期 |
|---|---|---|---|---|---|
| `PFSP-C1-CANMINE` | v2（`fx-pool1215b`/`fd390b23`） | 122 | **32.0%** | 32.8% | 77 |
| `CMB-9101` | v2 | 88 | **27.3%** | **55.3%** | 57 |
| `STYL-CMN-FAIL1` | v2 | 61 | 29.5% | 43.7% | 42 |
| `FREE-CMN-FAIL1` | v2 | 52 | 21.2% | 52.6% | 38 |
| `A6W64-MINE-PPO` | v2 | 262 | 6.5% | 7.0% | 232 |
| `V2-MINE-ARM-PPO` | v2 | 608 | 5.8% | 11.2% | 559 |
| **`V3-CMB-9101`** | **v3 现役（`fx-pool1220v3e`/`a44c0862`）** | 136 | **0%** | **0%** | 117 |
| `V3-PFSP-C1-CANM` | v3 现役 | 1 | 0% | 0% | 1 |

**同一枚权重的母代与子代**（`CMB-9101` → `V3-CMB-9101`，`parentSrc=distill-v3`）从 27.3%/55.3% 掉到 0%/0%。两条诚实的限制：
1. 两把读数**不同夹具**（对手集不同）⇒ 差异是"规则换代 + 对手换代"的**联合效应**，不能单独归因权重；
2. 因此本班把 7 枚 v2 母本放进**现夹具 + 现规则**重测（`evidence-2026-12-21-night-p0/v2-under-v3/`），用同尺 A/B 分离两者——见 §五。

**为什么这件事值钱**：`distill-v3` 的实现不在仓内（全库只在 `champion-map/viewer.mjs` 与三份文档里出现这个词），所以迁移**不可重跑**；如果确认是迁移洗掉的，那今晚 `mine` 的性质就不是"探索新能力"，而是**补一笔已证明可学的债**——靶子、剂量、期望成功率完全不同，而且它顺带解释了为什么白班的 CHANGELOG 能写"30/30 全覆盖"而 §155 尺下少 9 票（两张账的口径与代次都不同，见 12-20 账 §三之二）。

## 四、聚集度：用户说的"比以前的冠军高地还集中"在尺子上成立

`evidence-2026-12-21-night-p0/pool-concentration-4n.mjs`（4N 行为签名 `sk_*` 30 维，每枚 ~8.6 万次出手；距离 = `tools/switch-lib.mjs` 的 `jsDiv`，单一实现）：

- 池内两两 190 对：P10 **0.0612** / 中位 **0.1361** / P90 **0.2121**，最远只有 **0.2841**。
- **11/20 枚在池内有 JSD<0.05 的近邻**；最紧的一对 `V3-V2-MINE-ARM ↔ V3-MINE-H5-P1` = **0.0181**，而且**跨带**（hard↔soft）——它的 JSD 低于入池近重复闸的 `0.02` 下限，是换代前后遗留的既有状态。
- 对照全册 1090 枚（`acts≥5 万`）：现役每枚在盘上的最近邻只有 0.011–0.060 ⇒ 盘上**不存在**能直接补位的"外岛"件（最孤独的几枚 `KDFULL2`/`day1119-cannon-pg`/`v7stock1-91`/`Z2`/`OBS6D3` 全是 v7 线世代，架构不兼容）。

## 五、同尺 A/B 判完：换代把在册成员的**技能面**洗掉了（7 对时 52 条 → 00:22 补齐 18 对后 **122 条受损**）

> 00:22 把剩下 13 枚母本也放进现夹具重测（`v2-under-v3/` 共 20 份），重跑 `migration-loss.mjs` ⇒ **18 对可配对**（在册 20 枚里有 2 枚的母本对不上现成报告），**受损 122 条**：清零 **65** ‖ 剂量掉（含"掉到不可信"）**45** ‖ 率掉 **12**，变好 47 条。平均每枚丢/损 **6.8 项**技能行为。逐枚清零条数：`V3-V2-MINE-ARM` 10 ‖ `V3-V2-DG-MIR4` 8 ‖ `V3-PFSP-C1-CANM` 8 ‖ `V3-MINE-H5-P1` 7 ‖ `V3-HL-P18HP-s7` 5(+5 剂量) ‖ `V3-COMBO5K-M` 4(+4 剂量+3 率掉) ‖ `V3-T8-HLSOUP` 4 ‖ `V3-V2-E3B-F60-W2` 4(+4 剂量)。全表见 `migration-loss-full.txt`。
>
> ⚠ 这条账决定了本班后半段的打法：与其在**已被洗过的**池成员上续训（§十三之二实测越训越窄），不如拿**行为还在的 v2 原件**当起点，在新规则（`--bagFix=1 --seqOutV2=1`）下重做一遍迁移 —— M1/M2 两臂就是为此发的。

`evidence-2026-12-21-night-p0/v2-under-v3/` 把 7 枚在册成员的 **v2 母本**放进现夹具（`fx-pool1220v3e`）+ 现规则（`a44c0862`）重测，与各自 v3 子代逐键对比（`migration-loss.mjs` → `migration-loss.txt`）。**两侧同尺同规则 ⇒ 差异只能来自权重**，v2 权重能被 `readPack2` 读（都是 `EPIRUS_CHAMPION_3P = {…}` 2.0 容器，不是 v7 的数组形状），本实验成立。

| 在册子代 | 换代后**清零**的键（母本手数→0） | 备注 |
|---|---|---|
| `V3-V2-MINE-ARM`(hard) | `ring 3885` ‖ `armor 1099` ‖ `bigT 929` ‖ `mine 593` ‖ `proto 33` ‖ `holo 30` ‖ `curse 28` ‖ `rod 18` ‖ `railgun 9` ‖ `firestorm 9` | **11 个键**没了，包括名字里那两张牌 |
| `V3-MINE-H5-P1`(soft) | `ring 2584` ‖ `bigT 345` ‖ `railgun 218` ‖ `mine 85` ‖ `cannon 33` ‖ `rod 9` ‖ `holo 8` | 7 个键 |
| `V3-V2-DG-MIR4`(hard) | `dualGun 106` ‖ `ring 85` ‖ `mirror 22` ‖ `holo 21` ‖ `drain 25` ‖ `rod 5` ‖ `curse 12` ‖ `shift 14` | ⚠ 镜面包的 `mirror` 也没了——今天 hard 带那一票来自子代别处 |
| `V3-PFSP-C1-CANM`(soft) | `ring 1015` ‖ `mine 120` ‖ `curse 92` ‖ `shift 82` ‖ `firestorm 55` ‖ `charge 59` ‖ `bigT 38` | `bagua` 剂量 2749→223 手 |
| `V3-DIV-LEW-P1`(soft) | **`laserEye 3771→0`** | 叫 LEW 的包换代后一次激光眼都不出；`purify` 从 100 掉到 69.6（仍过线，是它现在唯一的有效稀键） |
| `V3-TAR9-FIX`(hard) | `holo 30`；`ring` 链样本 17→**1**（断链率读数失去分辨力） | `bagua` 10322→792、`armor` 2004→49 手 |
| `V3-CMB-9101`(soft) | `miniT 28`；`mine` 触发 23.9%→**0%**（`armor` 529→20 手） | `ring` 反而**变好**：断链 59.1%→3.9% |

**合计 52 条受损 / 18 条变好**（变好主要是 `firestorm`/`jinshield`/`shift`/`proto` 这几张新出现的牌，以及 `CMB-9101` 的环链质量）。

**为什么这是本班最值钱的一条**：
1. 今晚的覆盖缺口有相当一部分**不是"池里从来没有这种能力"，而是"上一代有、迁移把它洗掉了"** ⇒ 训练性质从"探索"变成"恢复"，可行性判断完全不同（母本在现夹具下就做到了 `mine 触发 23.9%`／`ring 1015 手`，说明这张桌允许该行为存在）。
2. 在册旋钮对"名单外 + <0.1% 用量"键的后验发奖已被 §161 判死，但**教师注入是在册认可的那条路**（`METHODOLOGY.md:747`：PPO 硬开 `--unlock` 塌回 0，须走教师注入）⇒ 手上有 v2 原件当教师，等于这条路的弹药是现成的、且**每个键都有可复现的成功率下限**（母本的实测读数就是可达证明）。
3. 迁移不可重跑（仓内无 `distill-v3` 实现），所以这笔债只能靠训练一笔笔还 ⇒ 本班新增**线 R（恢复式蒸馏）**，并把它排在原计划线 A/D 之前。

⚠ 三条限制写在这里，不许被引用时丢掉：
- 只测了 7 对（母本在盘且白班已量），**另外 13 枚在册成员的母本还没测** ⇒ "52 条"是下界不是全貌。
- 对比用的是 Stage-1 那 120 格的**出手计数**；`清零` 也可能是"该夹具里开不出那手牌"，但母本在同一夹具里开得出 ⇒ 对同一张桌的差异仍归因权重。要彻底排除随机性，需要第二把尺（`tools/card-usage.mjs --games=60` 镜像自对局）复现，本班只对 `mine`/`laserEye` 两例做了跨尺核对（`mine-regression.txt`）。
- v2 母本本身**不能直接入池**：宽度闸 `net-banner.mjs:66-79` 规定 `hid2<64` 的旧宽度产物"只作研究，禁止入池"，要当起点得先 `widen-pack`。

## 六、本班训练线因此重排（线 R 优先）

| 线 | 母本（band） | 教师（v2 原件，同尺已证可达） | 注入键 | 目标票 |
|---|---|---|---|---|
| **R1** | `V3-CMB-9101`（soft，在册） | `CMB-9101` | `mine,miniT`（多键、**不带 `rareOnly`**） | soft 带 `mine` 有效票 + `miniT` 票 |
| **R2** | `V3-V2-MINE-ARM`（hard，在册） | `V2-MINE-ARM-PPO` | `ring,bigT,armor,mine` | hard 带 `ring`（现 2/5）＋`bigT`（现 0/5 有效） |
| **R3** | hard 带母本（`V3-TAR9-FIX` 或线 E 的远件） | `DIV-LEW-P1` 的 v2 原件 | `laserEye,purify` | hard 带 `laserEye`（现 1/3）与 T4 `purify`（现 0/1） |
| **R1c** | 同 R1 同 seed | 同教师但 `rareOnly=mine` | 单键 | 复现 DS 教训 #1 的结构零 ⇒ 机制对照（§18） |

回血一律接在注入之后（教训 #1：蒸馏只当注入），且**回血前先跑 2P 结构零**；`payoffW` 用 .42（在册池成员起点的入口闸要求，`net-banner.mjs:92-108`）。

### 六之二、R1 空转 61 秒买回来的在册机制（我发臂前只 grep 了旋钮名，没 grep 机制条款）

第一枚 `Q1221-R1-mineMiniT`（不带 `rareOnly`，以为能避掉 DS 的结构零）实测**几乎没注入**：

```
⚑ 组级教师轮替：t1=640（pack:V3-CMB-9101）‖ t2=960（pack:PFSP-C1-CANMINE，frac 0.6
   ‖ t2 命中键道 10 ‖ 越道回落 t1 3028 ‖ t2 键道 = mine/miniT）
⚑ 教师标签的种类：共 15 键（非ジ 14 类）… ‖ 最稀有的非ジ标签 = 蓄能 1/1600（0.06%）
```

而这条**早就写在册子里**：`HANDOFF-2026-12-01-night.md:37` ——「`teacher2keys` 把第二教师限在键道内 ⇒ **没有 `rareOnly` 靶向采集时，被限的键道可能一条标签都采不到**（F3 就是这么空的）」；机制在 `training/proto2/supfit-gd.mjs:1456-1460,1534-1537`：`rareOnly` 是**采集期筛选**（过了 `NGRP×(1−rareFrac)` 就只收教师选中稀有键的组），`teacher2keys` 只是"允许教师在这些手上发言"，**不会凭空造出这些状态**。

产物实测（`arm-R1-screen/Q1221-R1-mineMiniT.json`，同尺）：`mine 33 手 / 触发 0%`、`miniT 18 手 / avgPoints 0.222`（教师是 `mine 120 手 / 触发 29.2%`、`miniT 39 手 / 0.513`），且**广度被削**：`unionN 21→15`，母本原有的 `railgun✓`、`tank`、`drain`、`bigT` 票全丢。⇒ 单靠"多键、不带 rareFrac"这条我原本当作 DS 教训 #1 解法的假设**被自己的产物否证**。

**在册里已有成功配方**（不用重新发明）：`FINDING-2026-12-08-mine-teaching-and-legD-false-red.md:107` 的 `AB4-EC3A-MINE` = `--teacher2=pack:<地雷载体> --teacher2keys=mine --rareOnly=mine --rareFrac=0.85` + 5 人桌形 + **一剂回血** ⇒ `mine:8 ‖ miniT:1`、2P 98.25（最差 82.5）过门，最终入池为 `V2-EC3A-MINE-PPO`。所以本班 R1b 改成 `rareOnly=mine,miniT --rareFrac=0.85`（多键版），回血那一步照抄配方。

⚠ 同一条在册账也警告过剂量侧的坑：`rareFrac` 高 = 稀有期占掉大半采集配额，**别的键道被稀释**（12-05 三枚全负那批用的就是 `rareFrac=0.5`，`FINDING-2026-12-05-game-breadth-and-coverage.md:285`）⇒ 判 R1b 必须同时看"目标键有没有进标签"和"`unionN`/其它键票掉没掉"，只看前者会把窄化读成成功。



## 七、意外的性价比：盘上已有 16 枚"非池 V3 血统件"，其中三枚又远又带对的键

把 16 枚非池 `V3-*.bak` 用 `--candidate` 放进现夹具量了一遍（`cand-screen/`，16/16 fail=0，与在册同尺）。按"离现池最近邻 JSD"排序的头部：

| 件 | JSD 离池 | **arR**（exam4n 第 11 列；⚠ 我第一版把相邻的 `rShort` 抄成了 arR，已按脚本原值改正） | 白班 arenaB 登记 | 按新尺已**有效**掌握的缺键 |
|---|---|---|---|---|
| `V3-STYL-HOLO` | **0.2217** | **0.5083 → hard** | 06:54 | ring✓(7966手) taunt✓(2880手) railgun✓ drain✓ |
| `V3-S2-T2E-MULTI` | 0.1581 | **0.1086 → soft** | 07:05 | railgun✓ tank✓ holo✓(39手) drain✓ |
| `V3-T1b-AB1-CF` | 0.1573 | **0.1989 → soft** | 07:07 | ring✓(10543手) taunt✓ railgun✓ tank✓ drain✓ **rod✓(50手)** |

- 这三枚**比现池绝大多数成员彼此之间都更外**（池内中位 .136），且不消耗训练算力。
- `V3-T1b-AB1-CF` 是**全库目前唯一 `rod` 按次过门槛**的枚（其余 24 份有 rod 读数的报告最高只有 2.3%，`HL-P18HP-s7` 44 手 modeA=0/modeB=1）。
- ⚠ 三枚都**没有 `.bak.meta.json`**，不在 `registry.tsv`/`lineage.tsv`，且 `docs/artifacts/*` 被 gitignore（`.gitignore:7`）⇒ 要入池必须 `git add -f` 权重，并补一份**明确标 `metaReconstructed=1`、`params:null`** 的身份记录（`make-reconstructed-meta.mjs`）——不编造训练参数，只登记仓内可查证项（AGENTS §3 反静默兜底 / §16 验血统 / §31 两半都要有）。
- ⚠ `rod` 在 12-03 的用户裁定里是"不追"（`METHODOLOGY.md:705,761`）；今晚用户把它列进 T4"强弱各有一枚会用"。本班据此**只把它当现成件自带的一票**，不为它单开训练臂。

## 八、开臂前的方法论账（AGENTS §15）——原计划五条动法撞已判负同族

grep 结果完整记在计划 §三之〇（每条带 路径:行号）。摘要：`pierceW` 判负（刷廉价激光眼）、`clearW` 判负（塌成被动，G5 是 `clearW=0` 才过）、`pfsp`+反弹桌 是今早点名的不许重跑反例、`defTax`+`dmgW` 已关闭同族、`shapeKey`/`payoffW`/`dmgW` 对 <0.1% 用量出口的后验 credit **§161 判死**（这否掉了原计划"`shapeKey=ring` 钉住"和"线 C 用 `shapeKey=purify`"）、`minePen` 判负且前提过期（P1-A 不立项，这直接否掉原计划的线 B）、`beadSpendW`/`penDeadElec`/`defCreditW`/低锚拆近重复/`holoPen` 加档 全部在册为负或已关闭。

**还活着的面**：`placeW=0.35 + privCritic=1` 与 `zeroThreatDefPen=0.12` 的组合（在册只测过前两者，且"缺白防惩罚时 2P mix 卡线不过"，而 `zeroThreatDefPen=0.12` 是已入池 `Z0-P38-ZPEN` 的正向件）；`crossFireW` 对"重火力+反弹人类"这一维；以及**多键教师注入**（DS 用的是单键 + `rareOnly`，正是它造成 4/6 枚的 2P 结构零）。

## 九、本班门账（逐枚，随实测填）

| 候选 | promote 体检 | 2P 入池闸 | seatKill | arR/带 | 近重复 JSD | 结论 |
|---|---|---|---|---|---|---|
| `V3-STYL-HOLO` | 待填 | 待填 | 待填 | .5287 / hard | 0.2217 | 待填 |
| `V3-T1b-AB1-CF` | 待填 | 待填 | 待填 | .4741 / soft? | 0.1573 | 待填 |
| `V3-S2-T2E-MULTI` | 待填 | 待填 | 待填 | .1891 / soft | 0.1581 | 待填 |
| `V3-R1220-TAUNT` | block（反弹墙穿透零命中，在册） | PASS | 1 | .7203 / hard | 0.1481 | 待今晚复测 |
| `V3-R1220-CANNON` | block（G4/G5，在册） | BLOCK 3 格结构零 | 0 | .0790 / soft | 0.1516 | 待今晚复测 |

## 十、训练臂实测：`rareOnly` 的取舍与"恢复式蒸馏"的负结果（三臂同尺）

三臂都从**在册池成员** `V3-CMB-9101`（soft）出发，教师 `PFSP-C1-CANMINE`（v2 原件，同尺下 `mine 触发 29.2%`、`miniT avgPoints 0.513`），全部用 `pool-skill-report --stage=1` 在同一张 `fx-pool1220v3e` 上量（`arm-R*-screen/`）：

| 臂 | 配方差异 | unionN | 胜率 | 目标键 | 代价 |
|---|---|---|---|---|---|
| 母本 `V3-CMB-9101` | — | 21 | .530 | `mine ×/136手`（触发 0%）‖ `miniT —` ‖ `ring ✓/292` | — |
| **R1** `Q1221-R1-mineMiniT` | `teacher2keys=mine,miniT`，**不带 `rareOnly`** | 15 | .484 | `mine ×/33` ‖ `miniT ×0.222/18` | `ring` 保住，但**注入几乎没发生**（日志 `t2 命中键道 10/4000`），且 `railgun`/`tank`/`drain` 票丢 |
| **R1b** `Q1221-R1b-mineRare` | 同上 + `--rareOnly=mine,miniT --rareFrac=0.85` | 14 | .528 | `miniT ×0.258/256`（剂量 18→**256**）‖ **`mine` 一次都没进 120 格** | **`ring ✓→—`（292→0 手）**：高 `rareFrac` 把别的键道挤掉了 |
| **R1c** `Q1221-R1c-rec` | R1b + 一剂 PPO 回血（`6000局 · lr 3e-4 · payoffW .42`） | 13 | .533 | **`miniT ✓/159`**（终于过 0.3 线）‖ `mine` 仍缺席 | `ring` 没回来，广度继续掉到 13 |

**三条结论**：
1. **`rareOnly` 是必需的，但它买的是"剂量"不是"有效"**：R1 证明没有它键道是空的（`HANDOFF-2026-12-01-night.md:37` 的在册机制在 v3 血脉上复现，剂量差 26 倍）；R1b 证明有它 `miniT` 剂量能起来但**按次率仍差门槛**（0.258 vs 0.3）。
2. **`rareFrac=0.85` 的代价在本血脉上是"丢掉母本自己的有效票"**（`ring 292→0`）——与 12-05 那批 `rareFrac=0.5` 三枚全负是同一族现象（`FINDING-2026-12-05-game-breadth-and-coverage.md:285`）；配方里那句"回血一剂"（12-08 `AB4-EC3A-MINE`）在本血脉上**只把 `miniT` 抬过线，没有把 `ring` 换回来**。
3. **`mine` 今晚判"训练面打不开"**：注入（三臂）+ `payoffW`（名单内但 0 兑现 = 无梯度）+ `minePen`（判负）+ `shapeKey`（§161 判死）四条路都试/都记过 ⇒ 剩下的是**输入面**问题（策略看不到"对手会不会踩这格"），不是训练剂量问题。这与 §151"卡点在输入面"同形，也直接说明为什么白班 CHANGELOG 的"30/30 全覆盖"与 §155 尺下的缺口不矛盾——**覆盖票是有的，兑现能力在换代里没了**。

⇒ 本班因此不再往 `mine` 投臂；R1c 只作为"miniT soft 有效票 +1"的研究件留着，**不够入池**（广度 13 < 母本 21，且 `G` 维度会更差）。

## 十一、三枚"盘外远件"不可训：引擎自带的梯度预检就把它们拒了

`E1`（拿 `V3-T1b-AB1-CF` 当母本做广度修复）没有产出权重——`ppo-train` 的上游预检拒绝启动：

```
腿C 数值梯度:  ✘ 148 个参数对账 ‖ 全扫点 π=0.053 ‖ 判定 23 ‖ 不进判定 125
   ✘ 可分辨格不足 60 ⇒ 这条腿在这枚包上分不出真假，不许当过（换未饱和的起点再跑）
# selftest3 红 ⇒ 本次梯度训练不许开
⛔ 上游梯度预检未过 ⇒ ppo-train 不启动
```

把预检单独跑在几枚包上（`trainability-screen.txt`），形状很干净：

| 包 | `selftest3` 腿C | 在 `unified.tsv` 里 | 备注 |
|---|---|---|---|
| `V3-CMB-9101` / `V3-TAR9-FIX` / `V3-PFSP-C1-CANM`（在册） | ✔ | 有行（`parentSrc=distill-v3`） | 可训 |
| `CMB-9101` / `PFSP-C1-CANMINE`（v2 原件） | ✔ | — | 可训/可当教师 |
| **`V3-T1b-AB1-CF`** | ✘ 148 参数（π=0.053） | **无行** | 解析梯度与数值梯度 rel 2.4e-3 |
| **`V3-STYL-HOLO`** | ✘ 6352 参数（π=0.677） | **无行** | 同上量级 |
| **`V3-S2-T2E-MULTI`** | ✘ 7081 参数（π=0.147） | **无行** | 同上量级 |

⇒ 三枚盘外件**既不在册（没有 `unified.tsv` 行、没有参数原件、gitignore 挡住从未提交），又过不了引擎自己的梯度对账**，而它们的 Stage-1/2P/arenaB 读数却全都正常。**本班结论：不按"远 + 带缺键"把它们请进池**——§五之三 的"盘上三枚现成远件"路线作废，改成修在册成员（§十二）。

⚠ 同时记下一条**门禁缺口**：`promote-champion --dry` **不跑** `selftest3`，所以 `V3-S2-T2E-MULTI` 的体检是 `exit=0 PASS`——一枚梯度不自洽的权重可以一路通过体检、2P 之外的一切读数。按"新尺配新门"（memory `rules-are-not-the-goal`）该补一条腿，但按用户 10-21 的上限句「可以加，但尽量少加」⇒ **建议并进既有腿**而不是新开门：把"成员必须过 `selftest3` 腿C（不可分辨则记 `untrainable=1` 并阻断）"作为 `D234` 的一条子句，落点与同步项见 §十二 的 PROPOSAL 待办。

## 十二、【本班最重要的结构性发现】现役 20 枚里有 5 枚过不了引擎自己的梯度对账

把 `training/proto2/selftest3.mjs` 的腿C（解析梯度 vs 中心差分数值梯度，逐坐标全扫）单跑在全部 20 枚在册成员上（`pool-trainability.txt`，00:02 现跑；原始行 `pool-grad-mismatch-raw.txt`）：

| 成员 | 带 | 腿C | 可判定坐标 | 备注 |
|---|---|---|---|---|
| `V3-HOLO-P12-P2` | hard | ✘ | 8720 | 三枚 `invited=1` 之一 |
| `V3-DIV-LEW-P1` | soft | ✘ | 2745 | **全池唯一的净化载体**（`purify 69.6%` 那一票就是它） |
| `V3-HL-P18HP-s7` | soft | ✘ | 6876 | 也是 §〇-2 里"体检实际 block 却写 pass"的三枚之一（`G(long) 2.58<3`） |
| `V3-STYL-MX8CN` | soft | ✘ | 2689 | 12-17 靠 `pfsp+重枪桌` 入池的风格件 |
| `V3-V2-COMBO5K-P2` | soft | ✘ | 387 | — |
| 其余 15 枚（含全部 hard 侧除 HOLO 外） | — | ✔ | — | 可训 |

盘外三枚（`V3-T1b-AB1-CF` / `V3-STYL-HOLO` / `V3-S2-T2E-MULTI`）同样 ✘（§十一），而 v2 原件（`CMB-9101` / `PFSP-C1-CANMINE`）全 ✔。

**为什么这不是"预检误报"**：腿C 的两条豁免正是为精度噪声设计的（`selftest3.mjs:153-162`：`floor = 4·ε_machine·max|logπ|/EPS`，以及 `|num|,|ana|<1e-5` 不进判定），注释写明「真漏项（与训练梯度同量级，**O(1e-2)**）远在这条线之上」；实测错位相对误差是 **2.5e-2 ~ 1.6e-1**（如 `V3-STYL-MX8CN` 参数 15917 解析 3.598e-5 vs 数值 3.122e-5 = rel 1.3e-1），正好落在"真漏项"那一档，而不是地板档。

**三条直接影响本班的判断**：
1. **这 5 枚不能被任何训练改进**——`ppo-train` 会对它们 `⛔ 上游梯度预检未过 ⇒ 不启动`（本班实测：`arm-B-V3-HL-P18HP-s7.log` 就是这么被拦的，一枚权重都没写）。所以"修在册阻断项"只对**可训的** 2 枚（`V3-V2-E3B-F60-W2`、`V3-PFSP-C1-CANM`）成立；`V3-HL-P18HP-s7` 的 `G(long) 2.58<3` 今晚**无法用训练修**。
2. **它们仍可当教师**：蒸馏只需要前向（`readPack2` + `policyChooserN`），不需要反传，所以 `V3-DIV-LEW-P1` 的净化行为依然能被注入进别的包。
3. **门禁缺口是真的**：全仓 `grep selftest3 tools/gates/` **零命中**——`promote-champion` 也不跑它，所以 `V3-S2-T2E-MULTI` 的体检是 `exit=0 PASS`。也就是说"一枚梯度不自洽的权重"可以一路通过所有在册门。**建议并进既有腿**（用户 10-21 上限句「可以加，但尽量少加」）：给 `D234` 加一条子句——每名成员须 `selftest3 全绿`，否则显式记 `untrainable=1` 并阻断自动成员；落点要同步 `tools/gates/ship-pool.mjs` 的 ords 尾项 + 头 JSON 的 gates/ranges + `tools/np-test.mjs:241` 的 GRP 名单（见 memory「加一条门腿要同步三处账」）。**本班没有擅自落地**：它会让现役 5 枚立刻把 `ship-pool` 判红，而"红得对不对"该由用户看过这份账再定（AGENTS §10 + memory「门红了先问它该不该红」）。

## 十三、本班训练线收口（截至 00:08）

| 臂 | 母本 | 配方 | 结局 |
|---|---|---|---|
| R1 | `V3-CMB-9101`(soft) | 多键注入，无 `rareOnly` | 空转（`命中键道 10/4000`），`unionN 21→15` |
| R1b | 同上 | + `rareOnly=mine,miniT --rareFrac=0.85` | `miniT 256手`但 0.258 不过线；`mine` 缺席；**母本 `ring` 票被挤掉** |
| R1c | R1b + 一剂 PPO 回血 | `6000局·lr 3e-4·payoffW .42` | **`miniT ✓/159` 过线**；`ring` 未回来；`unionN 13` ⇒ 不够入池 |
| E1 | `V3-T1b-AB1-CF` | STYL 桌形配方 | **被预检拒绝启动**（§十一/§十二） |
| B1 | `V3-PFSP-C1-CANM`(soft，可训) | STYL 桌形配方原样 | 跑成（102.7s，35.1 g/s）但 `unionN 14→12` ⇒ 广度没抬起来，体检见 `promote-B.txt` |
| B2b | 同上 | 长程桌形加剂量（`5:long@3,8:long@2`） | 在跑 |
| B3 | `V3-V2-E3B-F60-W2`(hard) | 压力桌形 + `crossFireW .2`/`privCritic`/`placeW .35`/`zeroThreatDefPen .12` | 在跑（打"被围殴还手 11%<20%"这一洞） |

### 十三之二、B 组后续实测（00:14–00:18，同尺 `pool-skill-report --stage=1`）

| 臂 | 配方差异 | 结果 | 读法 |
|---|---|---|---|
| **B1**（STYL 配方原样搬到 `V3-PFSP-C1-CANM`） | `5:long@1` + `pfspTeamFrac .25` + `placeW .2` | `unionN 14→12`，promote **exit 6 且阻断 3 项**：`G 2.92<3` ‖ `G(long) 2.16<3` ‖ 类别覆盖 1/4 | **配方搬不动**：12-17 在 `STYL-MX8CN-P3` 上有效的桌形，搬到这枚母本上反而把长程压得更窄。与在册同族教训一致（`FINDING-2026-12-08-mine-teaching-and-legD-false-red.md:6,18-19`：wastePen 处方不跨起点搬） |
| **B2b**（同一母本，长程桌形加剂量 `5:long@3,8:long@2`，lr 1.2e-4，4200 局，230.2s） | 只改桌形剂量与 lr | `unionN 13`，**胜率 0.575→0.651**，`G(long)` 那条阻断**消掉了**，只剩 `G 2.80<3`（promote exit 6，1 项）；`miniT 9→364手`、`cannon 672→1510手`（仍 56-58 不过 62.5 线） | **方向对但剂量不够**：长程坍缩确实被长程桌形治住了（2.41→≥3），短程 G 还差 0.2。这是今晚唯一"往正确方向移动"的臂，可作下一夜的起点（配方已记在 `arm-B2b.log`） |
| **B3**（`V3-V2-E3B-F60-W2` 压力桌形 + `crossFireW .2` + `zeroThreatDefPen .12` + `privCritic` + `placeW .35`，4500 局 273.1s） | 打"被围殴还手 11%<20%"这一洞 | `reflect` 质量 **27.4→31.2**、但 `guard` 质量 **15.8→9.3**、`bigT 114手→0`、`unionN 19→18`、胜率 0.604→0.602 | 反弹质量抬了 3.8pt 但防御质量掉了一半——**这正是 §156 的"两把尺会反号"家族**：`zeroThreatDefPen` 把"没人打我时别防"练狠了，代价是防的手次变少。是否真把 场A 还手率推过 20% 线要看 `promote-B3.txt`（在跑） |

⚠ 三条臂的共同点：**产物都比母本窄**（`unionN` 12/13/18 vs 14/14/19）。这跟 §四 的聚集度账是同一件事的两面——**在现役池成员上续训，收敛方向是"更专"而不是"更杂"**，所以"靠续训换更多冠军风格"这条路本身是逆风的；要多样性得换起点（新血统），而这恰好是 §十二 里 5 枚不可训 + 盘外远件也不可训所卡住的地方。

## 十四、"加包"对达标几乎没有杠杆：目标随带大小按比例上升（`roster-whatif.txt`）

用户三条新口径叠在一起（按带各算 + 要有效 + 池可以长到 30）产生的效果必须先算清楚再动手。把 `V3-Q1221-M1B`（顶替 soft 的 `V3-PFSP-C1-CANM`）+ `Q1221-B5-CANM-mix`（净增 soft）放进名册重算同一把尺：

| 带·键 | 现（用→效） | 新（用→效） | 每带门槛变化 | 结果 |
|---|---|---|---|---|
| soft `ring` | 4→4 | 5→**5** | 5 → **6**（因为 soft 从 10 变 11） | **仍不达标** |
| soft `mine` | 1→0 | 2→**1** | 3 | 有效票 0→1（全池第一张）✔ 有进展但门槛未到 |
| soft `miniT` | 2→1 | 3→**2** | 3 | 差 1 |
| hard 全部 | — | — | — | **一点没动**（两枚都是 soft） |

⇒ **两条算术**：
1. **净增会抬高它自己那一带的门槛**（`ceil(比例 × 带内枚数)`），所以"加一枚 soft"买到的票数很可能被"soft 带从 10→11 后 T2 要 6 票"吃回去。**只有"同带顶替"（20 枚不变）才是纯赚**。
2. **hard 带的洞（`bigT` 有效 0/5 ‖ `ring` 2/5 ‖ `mine` 0/3 ‖ `miniT` 0/3 ‖ `rod`/`purify` 0/1）加 soft 包完全治不到**，必须靠 hard 带成员自己的弱键变有效。

⇒ 本班因此把动作定为**两次同带顶替**，不做净增：
- soft：`V3-PFSP-C1-CANM`（体检真值 block：`G(long) 2.41<3`）→ **`V3-Q1221-M1B`**（`G(long) 6.16`、`ring ✓/374`、`mine ✓/78`、2P PASS）
- hard：`V3-V2-MINE-ARM`（换代洗掉 11 个键、靠 `invited=1` 挂池）→ **`V3-Q1221-M2C`**（同源重迁移，桌形补了 2 人桌；体检与 2P 的账见 §十五）

⚠ 如果 M2C 过不了门，本班就只落地 soft 那一次顶替，**不为了"看起来动了池子"而凑数**（AGENTS §25/§27 + memory「门红了先问它该不该红」）。

## 十五、两枚重迁移件的过门账（00:4x 实测，`promote --dry` 原件在 `docs/artifacts/e1221-out/`）

| 件 | 顶替 | 体检（`--dry`） | 2P 相对入池闸 | 并集 | 有效票（同尺） |
|---|---|---|---|---|---|
| `V3-Q1221-M1B`（soft） | `V3-PFSP-C1-CANM` | 0 条阻断（父代那枚的 `G(long) 2.41<3` 在这里是 **6.16**） | PASS 94.7 ‖ 最差格 47.1 ‖ 零结构零 | 14 → **18** | 3 张：`mine ✓/78 触发 48.7%`、`ring ✓/374 断 13.2%/长 9.84`、`snipe ✓/2098` |
| `V3-Q1221-M2C`（hard） | `V3-V2-MINE-ARM` | 0 条阻断 | PASS 96.71 ‖ 最差格 67.86 | 13 → **21** | 4 张：`ring ✓/3746`、`tank ✓/204 95.6`、`snipe ✓/1247`、`sword ✓/1515` |

- 两枚都是**拿 v2 原件在 v3 规则下重迁移**（`ppo-train --up=<v2原件> --bagFix=1 --seqOutV2=1`），不是在池成员上续训（§一/§六 的结论）。
- ✅ 两枚 `selftest3` **全绿**（腿A–F 全过 ‖ M2C 腿F 跳过 22 个不可导并列最大值）⇒ 与 §十二 那 5 枚"现役但训不动"不同，**进池后还能接着练**。
- 训练成本实测：M1B `69.2s / 65 局每秒` ‖ M2C `75.5s / 59.6` ⇒ 一臂 ~75s，远比在册"2–4 分钟"估计便宜（`--games=4500 --workers=3`）。

### 十五之二、过门配方逐字（白班/夜班可直接复跑，别靠回忆）

```sh
node training/proto2/ppo-train.mjs \
  --up=docs/artifacts/<v2原件>.bak --out=docs/artifacts/<新 id>.bak \
  --seed=<每臂换一个> --games=4500 --batch=96 --epochs=3 --minibatch=256 \
  --lr=0.00015 --temp=0.5 --clipEps=0.15 --targetKl=0.03 --entW=0.005 \
  --gamma=0.96 --gaeLambda=0.95 --criticHid=64 --anchorKlW=0.04 \
  --selfPlayFrac=0.25 --poolOppFrac=0.25 --payoffW=0.42 --pfsp=1 --pfspTeamFrac=0.25 \
  --arenaPool="names:tankline,heavyfire,beadburst,reflectspam,guardgun,mix,random,defend,wall,farmer,deepsaver,gunfocus,human:rule,human:rule" \
  --arenaShapes="2:multi@2,3:multi@3,5:multi@3,5:long@2" \
  --bagFix=1 --seqOutV2=1
```

- 逐字来源是产物的 `.bak.meta.json`（`ppo-train` 自己写的），不是事后回忆；⚠ 它**只记 `arenaShapes` 与 `arenaPool`，不记 `--out` 的路径改名**，所以血统核验（AGENTS §16）要靠 `widOf(产物) == meta 里 parent 的产物` 现算。
- `--arenaPool` 那 12 个脚本名 + `human:rule`×2 是**为了覆盖 `tools/p2-baselines.mjs` 的 20 格考卷**（M1 三格结构零的根因见 §六，另见 memory「训练桌必须覆盖考卷那几格」）。
- hard 带那枚（M2C）把 `2:multi@2` 改成 `2:multi@3`：它需要**至少三张 2 人桌**才能在 2P 判据的 80 局/格分母上出数（M2b 没有 2 人桌 ⇒ `guardgun` 格 0% 是桌形没铺，不是包坏）。
- ⚠ 8P 配对差都是**负的**（M1B `multi −0.7±10.8 / long −5.0±14.0` ‖ M2C `multi −5.0±18.0 / long −5.7±16.7`，对照各自父代同对手同种子）⇒ 重迁移买回的是**技能面**，不是强度；用户 12-20 已裁"强度不是必要条件"，这两枚的账要按覆盖/有效读，不按 A 考卷读。

### 十五之三、顶替的理由要说准：`mine` 这张票是 M1B 带来的，不是 M2C（`mine-axis.txt`）

写 §十四 时我以为"hard 那枚顶 `V3-V2-MINE-ARM` 是为了把埋雷练回来"。同尺逐键读数把这个说法**削掉一半**：

| 件 | `mine` 覆盖/手 | 触发率（线 25%） | 说明 |
|---|---|---|---|
| 现役 `V3-V2-MINE-ARM`（被顶） | **—/0** | 读不出 | 换代把埋雷行为**整条洗掉**了（§五 的 11 键清零之一就是它） |
| v2 原件 `V2-MINE-ARM-PPO` | ✘/593 | **5.6%** | 连母本自己从来没过这条线 ⇒ "它本来是埋雷载体"不成立 |
| 本班 `V3-Q1221-M2C` | ✘/116 | **1.7%** | 会埋、会踩（116 手，从 0 补回来），但**按次效率不达线** |
| 本班 `V3-Q1221-M1B` | **✓/78** | **48.7%** | 池里第一张真·有效埋雷票（它的 v2 原件同尺 29.2 也刚好过线） |

⇒ **M2C 的顶替理由是"广度 13→21 + 四张有效票"，不是埋雷**；埋雷那张有效票实际由 soft 带的 M1B 补上（所以 soft 带 `mine` 有效票 0→1，见 `roster-whatif-final.txt`）。
⇒ 另一处要记的负账：M2C 的 `holo` 按次净值 **−2.7**（全息屏障白送负效），以及体检里 `花珠率 0.0%`（得 2 过期 2）与天火 `引爆 0`（贴落地 0）——这三条都是**只记录不阻断**，进池不等于它们被修好。

## 十六、入池链在这里是自锁的：`pool-add` 的 preflight 要的表，只有"进池之后"的工具才写

12-20 R1220 之后 `tools/pool-add.mjs:551-566` 会拿一枚的单行临时池表调 `tools/audit-register-coverage.mjs`，**缺任何在册读数表就 exit 7 = 硬闸**（`--invite` 也过不去）。但对一枚**还没进池**的新件，其中两张表是拿不到的：

- `champion-map/data/arena-noise-floor-1214.tsv`：`tools/arena-noise-floor.mjs --packs=` 只认池成员表（`⛔ --packs 里的 X 不在池成员表`），而 `pool-add` 自己是在 preflight **之后**才现量现落这行。
- `champion-map/data/skill-report/<id>.json`：只有 `tools/pool-skill-report.mjs --stage=1` 会写，而它按 `--candidate` 量完后把 `tier` 记成 `candidate`。

⇒ 桥写在 `docs/research/evidence-2026-12-21-night-p0/fill-floor.mjs`：**直接 import 量具自己的 `arenaFloorOf` + `appendFloor`**（与 `pool-add` 第三道留痕同一条代码路径，就地替换、随行带 `rulesFingerprint`），而不是手抄一行进表。手抄会让"极差随粒数变"这条口径失去约束（`arena-noise-floor.mjs:130-138` 的表头守卫也过不了）。

### 十六之一、三个本班真踩到的量具陷阱

1. **`pool-skill-report --stage=1 --candidate=<件> --bake` 只烘页、不测量**：`main()` 在 `has('bake')` 分支里 `import(...).then(bake)` 后**直接 return**（`tools/pool-skill-report.mjs:494-496`），`--stage` / `--candidate` 全被吞。stdout 照样印"候选枚 …"和"skill-report 页已烘焙（20 枚，missing=0）"——看着像测过了，其实 JSON 一个没写。⇒ 测量与烘页是**两次调用**。
2. **`measure-point --reuse` 会跳过 arena 腿**：本班 M1B 第一次入册用了 `--reuse`，结果 `arenaB-conditions-1214{,-page}.tsv` 两档都没有它的行（`measure-point.mjs:171` 的 arena-eval 在 reuse 分支里不跑）。补法是直接跑 `tools/arena-eval.mjs --pack=… --id=… --dose=exam|page` 各一次。
3. **`pool-add --dry` 并不干**：第三道留痕（前线读数）在 `has('dry')` 那行**之前**执行，所以每次 `--dry` 都会 ① 往 `arena-noise-floor-1214.tsv` 就地替换这枚的行，② 往 `arenaB-conditions-1214-page.tsv` **追加 6 行**（每粒 seed 一行）。本班跑两次 dry ⇒ 表里多了 12 行同 wid 的读数（内容一致，只是时间戳不同）。不是损坏，但"跑个 dry 看看"会悄悄长账 ⇒ 要么少跑，要么跑完把多余行连同本次真测的那一份一起提交。

### 十六之二、第二道自锁：人席表的代次参照写成了"此刻的池"，新件永远进不来

`tools/pool-add.mjs:201` 用 `seatPairVintageErrors(pair, rulesFingerprint(), poolSeatSignature(mapNow))` 要求**canonical 人席表的 `poolSig` 等于此刻池表**（`champion-map/seat-rule.mjs:250-254`）。但一枚新件的杀刀行只能由 `pool-seat-canonical --pool=<含这枚的名册>` 跑出来，那份名册的签名**必然不等于此刻池** ⇒ 两个条件互斥，**任何新权重都进不了池**。

- 为什么 12-20 没暴露：这道闸是 `175629b7`（v2.3.32）加的，而那次改动**只做了退役**（27→24），退役腿不查人席表代次 ⇒ 锁从没被一枚新件试过。
- 修法（`tools/pool-add.mjs` 的 `expectedSeatPoolRows`）：**不放宽判据，只是把"当前池"换成它本来要表达的东西——这次动作落地之后的名册**。
  - 缺省：`add` ⇒ 现役 − `--replace` 那枚 + 待入池这枚 ‖ `tier` ⇒ 只改这一行的档位 ‖ 无 pending ⇒ 现役原样。
  - 多枚一起换代时给 `--pool=<最终名册>`，代次就按那份表算；同时**要求待入池这枚真的在里面**，不在就拒（"拿别人的表糊弄"）。最终状态仍由门 `D234 ⑮d` 用"现役池 × 现役表"钉死。
- 牙是跑过变异验的（同一枚 M1B、同一对表）：
  | 变异 | 结果 |
  |---|---|
  | `--pool` 把另一枚待入池的 tier 改掉（名单等价于另一名册） | `⛔ canonical 人席表与本次动作落地后的名册不一致（期待 poolSig=91f841520a6f）` ✔ 拒绝 |
  | `--pool` 指向现役池（不含待入池这枚） | `⛔ --pool= 的名册里没有待入池这枚（wid=06e05e04d75c2372）` ✔ 拒绝 |
  | 不给 `--pool`（回落到"此刻 − replace + 新枚"） | `⛔ 期待 poolSig=077572b03f99 ≠ 表里的 46e78c863de3` ✔ 拒绝（这正是"每枚之间要重跑 canonical 或刷分母"的来源） |
  | 正确名册 | 放行，且体检 pass ‖ 人席否决 0 格 ‖ 2P PASS ‖ 前线 36.10pt 全部现量 |
- 同类锁还有一处**没改**：2P 相对分母 `tools/p2-baselines.mjs:91` 的 `poolSig` 也只认此刻池 ⇒ 逐枚入池之间必须重跑 `node tools/pool-2p-dist.mjs`（本班按这条走，不拿 `--seat=`/`--arena=0` 绕，AGENTS §25）。⚑ 成本实测：**`pool-2p-dist --games=80 --jobs=4` 只要 20 秒**（20 枚 × 20 格 × 80 局）⇒ "每枚之间刷一次分母"根本不是成本问题，12-20 那条"6 分钟全套门禁"的恐惧不适用于它。
- ⚠ **第一版我把改档（`--tier=`）也挪进了"落地后的名册"**，结果门 ⑮ 的跨档探针（`pool-add --id=V3-DIV-H6-P2 --tier=soft --dry`）立刻红：改档读的就是"此刻那份名册"跑出来的表，杀刀的逐格胜率与档位标签无关，带内参照另由 `widBandsMap(现役 + 待改档这枚)` 现算。**只有入新件**才必须挪参照（新件的行在旧表里根本不存在）。收回后 `--part=ship-pool` 1/1 绿。

## 十七、第二波：把"不可训 / 真值 block"的现役件各重做一枚，然后按**留一法**挑顶替对象

六臂（`M3–M8`）+ 追加一枚 `M9`，全部走 §十五之二 的逐字配方。产物在 `docs/artifacts/V3-Q1221-M{3..9}.bak`（含 `.bak.meta.json`），决策表 `screen-report2.txt`：

| 臂 | v2 原件 | 顶谁（它的缺陷） | 可训 | 体检 | 2P 闸 | union | 有效票 |
|---|---|---|---|---|---|---|---|
| `M3` | `DIV-LEW-P1` | `V3-DIV-LEW-P1`（不可训 + 全池唯一净化载体） | ✔ | pass | pass（落后 0 格） | 15 | 3 |
| `M4` | `HL-P18HP-s7` | `V3-HL-P18HP-s7`（不可训 + `G(long) 2.58`） | ✔ | pass | pass（落后 1 格） | **22** | **7** |
| `M5` | `STYL-MX8CN-P3` | `V3-STYL-MX8CN`（不可训） | ✔ | **block**：`G5/long 清不了防席（夺冠 27%）` | pass | 16 | 4 |
| `M9` | `V3-HOLO-P12-s7` | `V3-HOLO-P12-P2`（不可训 + `invited=1`） | ✔ | **pass（0 条阻断）** | pass（落后 2 格 ‖ 最差 43.6%） | 20 | **人席否决 2 格** ⇒ 自动成员被拦，本班不点名 ⇒ 留候选 |
| `M6` | `V2-E3B-F60-PPO` | `V3-V2-E3B-F60-W2`（`场A 还手 11.0%` block） | ✔ | **block 3 项**（含 G4 墙，见 §十七之三） | pass（最差 66.4%） | **24** | 还手已修到 **41.9%** |
| `M7` | `V2-COMBO5K-P2` | 同带（`invited=0` 但不可训） | ✔ | **block 1 项**（G4 墙） | pass（最差 61.8%） | 22 | 还手 51.5% |
| `M8` | `COMBO5K-MULTI-PPO` | `V3-COMBO5K-M`（`invited=1` + 人席否决 1 格） | ✔ | **block 1 项**（G4 墙） | pass | **25** | 本批最宽，但不进 |

### 十七之一、留一法才是"顶谁"的判据（`loo-votes.mjs` / `loo-votes.txt`）

不看候选自己有多好，先看**摘掉现成员会不会让某个键跌破该带门槛**：

- **hard 带十枚摘谁都写"跌破 —"** —— 因为 hard 侧本来就没有一格达标（§二），摘谁都破不了"已经破了的东西"。⇒ hard 侧的顶替在票数上是免费的，判据只剩"新那枚能加几张票"。
- soft 带五枚**摘不得**：`V3-CMB-9101` / `V3-COMBO5K-M` / `V3-HL-P18HP-s7` / `V3-V2-COMBO5K-P2` 摘了破 **T2:ring**（外加 `HL-P18HP` 的 **T4:dualGun**、`CMB-9101` 的 **T3:armor 覆盖**）；`V3-DIV-LEW-P1` 摘了破 **T4:purify**。
- soft 带**摘得**的三枚：`V3-LEW64-KIT` ‖ `V3-STYL-MX8CN` ‖ `V3-V2-FS-CLEAN`。

⇒ **本班的选择**：`M4` 不去顶它自己的母本 `V3-HL-P18HP-s7`（那会打掉 dualGun + ring 两张票），而是顶 **`V3-STYL-MX8CN`**（同为 soft、同样不可训、且摘它不破任何门）。`roster-whatif-M4b.txt`：soft `ring` 5→6、`miniT` 1→2、`drain` 2→3（触到该带 T3 门槛），**无有效票下降**。

### 十七之二、重迁移**不保证稀有键活着**（M3 的反例）

`M3` 是 `DIV-LEW-P1` 的原件重迁移，可训、体检 pass、2P 干净，但 **`purify` 覆盖 = 0 手**——而它的母本正是全池唯一那张净化票（`loo-votes` 里写得很硬：摘母本 ⇒ 跌破 `T4:purify`）。

⇒ "拿 v2 原件重做迁移"能补回**主流键面**（§十五 的 `mine`/`ring`/`tank`），**补不回低频键**：低频键在这 4500 局的采样里根本没有足够的梯度信号。要保低频键得走注入面（`--rareOnly=<键> --rareFrac` + 教师键道，见 §十的 `rareOnly` 账），或者干脆别动那张票的载体。
⇒ 所以 `V3-DIV-LEW-P1`（不可训）**今晚不顶**：宁可留一枚训不动的现役，也不要为了"清掉不可训"打掉池里唯一的净化。这条留给白班用注入臂解决。

### 十七之三、六臂里三枚死在同一条 G4：重迁移配方倾向产"打不穿的墙"

| 臂 | 体检阻断原话 | 另一侧读数 |
|---|---|---|
| `M6` | **3 项**：`E 无威胁时摆架势 75% > 60%` + `G4[M6/long] 无一行脚本能以 >60% 击败它（最克「珠爆发」61.7%）` + `G4[M6/multi] 同条（72.3%）` | 场A 还手 **41.9%**（母本 `V3-V2-E3B-F60-W2` 是 11.0%）‖ 2P pass 最差 66.4% |
| `M7` | **1 项**：`G4[M7/long] 无一行脚本能以 >60% 击败它（最克「激光剑连刺」67.7%）` | 场A 还手 51.5% ‖ 2P pass 最差 61.8% |
| `M8` | **1 项**：`G4[M8/long] 无一行脚本能以 >60% 击败它（最克「激光剑连刺」68.3%）` | union **25/30**（本批最宽）‖ 2P pass ‖ 前线 B=44.85pt |

⇒ 三条臂的 `2P`、`场A 还手`、`union` 都很好，**唯一挂点都是 long 模式"固定脚本打不穿"**。这不是巧合：`§十五之二` 那套配方（`--pfsp=1 --poolOppFrac=0.25 --payoffW=0.42 --selfPlayFrac=0.25`，4500 局）把包往"应对一切"的方向推，而 G4 要的是**留一个可被一套固定操作打穿的形状**。
⇒ 白班要修的方向不是再训一遍，而是**给这条臂配"留破口"的桌形/惩罚**：在册里现成的动法是 `--zeroThreatDefPen` / `--crossFireW` / `--placeW=0.35 --privCritic=1`（§三之〇 的活面清单），以及 12-08 那批 `AB*` 线的定向补剂 `--arenaPool=names:<挂掉那几格>`。**别再重跑同配方**（AGENTS §15：重证已有结论的臂不许跑）。
⇒ 另外记一条与本节相反的失败：`M5` 是 `G5/long 清不了防席（夺冠 27%）`——同一批臂里既有"太硬"也有"太软"，说明问题不在剂量而在**桌形没有逼出防席清场**。

### 十七之四、档位是**测出来的**，不是继承被顶替那枚的（M4 的软→硬纠正）

我一开始把 `M4` 记成"soft 带顶 `V3-STYL-MX8CN`"——理由是它的母本 `HL-P18HP-s7` 在 soft、而 STYL 也"摘得"（LOO 不破门）。查 `arenaB-conditions-1214-page.tsv` 的页剂量 `shortR` 后这条站不住：

| 件 | shortR | 落在哪一段 |
|---|---|---|
| 现役 soft 段上界 `V3-LEW64-KIT` / `V3-MINE-H5-P1` | 0.538 | soft |
| **`V3-Q1221-M4`** | **0.853** | **hard 段**（现役 hard 里只低于 HOLO 0.978 / ECO3 0.961） |
| 现役 hard 段下界 `V3-V2-E3B-F60-W2` | 0.484 | hard |
| `V3-Q1221-M9` | 0.801 | hard（与它的母本 `V3-HOLO-P12-P2` 0.978 同段，判 hard 站得住） |

⇒ 定档的唯一依据是**测得的页剂量**（§三·口径账：分带用 `shortR`，不是 `exam4n` 的 `arR`，也不是"它从哪枚来"）。把 0.853 的包塞进 soft 会让"简单档"名不副实——这正是用户 12-20 说的"两带数量接近"背后的语义要求，不只是个数对齐。
⇒ **本班最终动作改为：`M4` 进 hard，顶掉体检真值 block 的 `V3-V2-E3B-F60-W2`（场A 还手 11.0%）**；`V3-STYL-MX8CN` 暂留（它是不可训，但没有"既 fit soft 又过三道门"的替代件）。
⇒ 顺带一条查表教训：`arenaB-conditions-*.tsv` 是**追加式**表，同一个包会有多批行（不同 `seedBase`）。我第一版脚本取"每枚的第一行"，于是把 12-04 的旧行当成了现行读数，量出 M4=1.141、`TAR9` 与 `MINE-H5-P1` 同值这种明显不对的数——**取最后一行**才是现行尺。写这类对账脚本要按 `at` 排序取最新，或直接按 `seedBase` 点名批次。

## 十八、难度阶梯在册账要换代，顺带抓出一条单包形态的反序

`tools/pool-add.mjs` 一改池成员，`sigOf(Bots.DIFF_TIERS)` 尾巴里的 `roster=<枚数>#<sha1>` 就过期 ⇒ 门 `D234 ⑮` 直接判红（这次是**该红**：那张账的分母确实是上一代名单）。修法是整批重测 `tools/probe-diff-ladder.mjs` 并同步 `tools/diff-ladder-claims.mjs` 的 `modes/sig/source/measuredAt`——**不许只换个 sig 字符串**（那等于把旧读数标成新 vintage）。

### 十八之一、对照先跑：`--pool=0` 的单包形态，简单档比普通档**更难**

在等名册定稿的间隙先跑了池无关的两行（`ladder-batch/single-*.txt`，`n=5 · 8 seed × 1000 局/档`，包=默认 `3P`）：

| 模式 | 简单 · 陪练 | 普通（默认） | 困难 · 冠军 | 与 12-20 在册账 |
|---|---|---|---|---|
| single:multi | **0.0%** | 40.0% | 40.0% | 在册 `lv:regular→lv:sparring` 记的是 **+0.06 ±0.36**（判并列） |
| single:long | 数据同形（+20.00 ±1.27 / 0.00 ±0.00） | | | 在册记 **+0.51 ±0.44** |

- 同批把**替身锚**现算了一遍：`probe-diff-ladder --tiers=lv:regular --stylearm=st:mix --games=200 --n=5 --mode=multi --seed=77000` ⇒ **26.5%**，与在册 `humanAnchor.win=26.5` 逐位复现 ⇒ **规则四件套 / policy 特征 / 替身 / `st:mix` 这四样没换尺**。
- 所以 40pt 的落差不是尺变了，而是**单包形态下 `lv:sparring` 的注入把简单档变难了**：日志里简单档 摄魂 **0.60 张/桌** vs 普通 0.40、大雷同为 0.20。而池形态（玩家真正遇到的那张桌）方向是对的：困难 8.7% ‖ 普通 12.8% ‖ 简单 **18.8%**（`ladder-2021.out`，1500 局/档）。
- ⚠ 白班要查的具体问题：**"上线档带大雷/摄魂注入"这条是否漏判了 `lv:sparring`**（简单档本该最软，却拿到最多的摄魂）。这不是门禁的事，是产品手感的事——单包形态是研究配置，玩家看不见，但它是"注入随档位走"这条逻辑的唯一裸露处。
- 在册账处理：本班按**池形态为准**重测并换代（`sig` 现算贴上，不手打），`single:*` 两行按本次实测记下，同时在 `source` 里写明"与 12-20 那批的 `single:*` 差 40pt，疑因在 `lv:sparring` 注入，锚 26.5% 未变 ⇒ 尺未换、是档位配置变了"。**不把旧数当新数引用**（AGENTS §8 新尺=新列族）。

### 十八之二、`probe-diff-ladder --seed=77000..77007` 是**静默 NaN**，不是"8 批种子"

我照在册账头部的写法跑整批（`tools/diff-ladder-claims.mjs:101` 的 source 里就带着 `seed 77000..77007`），拿到的是：

| 命令 | 困难 | 普通 | 简单 |
|---|---|---|---|
| `--seed=77000..77007 --games=1000 --n=5 --pool=1 --pairs=1` | **0.0%** | **0.0%** | **60.0%**（se ±1.55 ⇒ 看着像"分得很开"） |
| 同命令改 `--seed=77000` | 9.0% | 13.5% | 18.6% |

根因只有一行：`tools/probe-diff-ladder.mjs:57` 是 `const SEED = Number(flag('seed', 77000))`，而 `Number('77000..77007') = NaN`；`mulberry32(NaN)` 不报错，退化成一个恒定序列 ⇒ **桌照跑、数照印、报表照出 σ**，只有内容是坏的。这台探针在 `--n` 上早就有同病族的守卫（"拼成列表会被静默退成 5 人桌 ⇒ 响亮拒绝"），`--seed` 没有。

⇒ 本班做了两件事：
1. `tools/probe-diff-ladder.mjs` 给 `--seed` 补 **fail-fast**（非纯整数直接 `exit 2`，并把这次实测的两行读数写进注释）；
2. `ladder-batch.sh` 改成**逐 seed 分次跑**（`77000…77007` 八次），`ladder-agg.mjs` 负责按 `d = 夺冠(to) − 夺冠(from)` 逐 seed 求 `mean ± SE(ddof=1)/√n`，`sep = |d| ≥ 2·SE`——与 `diff-ladder-claims.mjs` 的 `rule` 字段一字对齐，不另开口径。
   试点两粒 seed 的 pool:multi 读数：`regular→sparring +5.55 ±0.45` ‖ `hard→regular +3.95 ±0.55`，与 12-20 在册的 `+6.84 ±0.89 / +4.70 ±0.61` 同量级 ⇒ 聚合口径接得上。

⚠ 由此对**旧账**的推论（白班请复核，本班不动历史节）：凡是照"`--seed=77000..77007` 一条命令"跑出来的读数，都属于 NaN 恒定序列这一桌，不能与逐 seed 批混表（AGENTS §8 新尺=新列族）。`CHANGELOG-archive` 里"8 粒 seed × 1000 局"那几条至少有一条明写"逐 seed 配对"，是真分次跑的；分辨办法是看同批是否给出**逐 seed 原始行**（`docs/artifacts/e608-out/recheck/` 那种）。
