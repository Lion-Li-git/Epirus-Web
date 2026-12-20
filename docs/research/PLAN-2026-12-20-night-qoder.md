# PLAN · 12-20 夜班（Qoder）· 23:00 → 06:30 · 训练为主 + 逐枚替换/添加（池总数不下于 20）

> 用户 22:5x 定调：**20 已是池下限，不能再删包**；今晚后续工作 = **进一步训练 → 逐步做池替换和添加**；目标与 DS 之前一致；**强度不是必要条件**（平均强度已高，宁可略降，换更多技能覆盖 / 更高按次有效率 / 更多冠军风格 / 填掉"人类能看穿但 AI 会掉"的坑）。
> 现场：`v2.4.0` ‖ `epirus279` ‖ 规则指纹 `a44c0862` ‖ 池 20 枚（hard 10 / soft 10）‖ `origin = 1c5c7b29`。

## 〇、今晚**不动**的四件事（等用户裁，别顺手改）

1. `champion-map/seat-rule.mjs` 的 `CELLS` / `LINE`（末格计不计票）⇒ 影响账在 [`PROPOSAL-2026-12-20-seat-7th-cell.md`](PROPOSAL-2026-12-20-seat-7th-cell.md)。
2. 池表那三行继承来的 `promoteVerdict=pass`（`V3-V2-E3B-F60-W2` ‖ `V3-HL-P18HP-s7` ‖ `V3-PFSP-C1-CANM` 实际 block）⇒ 补丁在 `evidence-2026-12-20-v240-gap-audit/refresh-flip-3-members.patch`。**今晚如果这三枚被训练修好，就不必翻了**；如果没修好而要留池，需要用户逐枚点名 `invited`。
3. 已有的三枚 `invited=1`（`V3-HOLO-P12-P2` ‖ `V3-V2-MINE-ARM` ‖ `V3-COMBO5K-M`）：不撤名、不追加。
4. 退役任何一枚（池下限 20）⇒ 只做**一换一**或净增。

## 一、P0 前置：把尺和名册对齐（≈25 分钟，不训练）

现在所有覆盖票都属**换带前夹具**（`fixtures.tsv` 停在 `fx-pool1220v3c`，而 `pool-skill-report` 的自证要求 `hard[:4]+soft[:1]` 与现池逐字相等 ⇒ 已 exit 2 拒跑）。**不先做这步，后面每条线的判据都建在旧代次读数上。**

1. 滚 `champion-map/data/skill-report/fixtures.tsv` 的 `real-opponents` 到现池算出的五枚，`fixtureKey` bump 成 **`fx-pool1220v3e`**（改内容即换代 ⇒ 按 §8 新读数走新列族，旧 `fx-pool1220v3c/d` 的票保留但标注"换带前"）。
2. `node tools/pool-skill-report.mjs --stage=1 --all-pool --jobs=4`（实测 45–63s/枚 ⇒ ≈ 5–7 分钟）。
3. 重算新分级下的缺口表（见第二节），**并同表并列"按次有效率"**（`stage1.perCast[k].effectRate/use`），因为用户这次要的是"覆盖 + 尽量有效"，不是只看有没有。
4. 顺手把六枚 R1220 在 `v3e` 下用 `--candidate --out=docs/research/evidence-...` 复测一遍（**不碰在册表**），这样"该不该让它回池"才有同代次可比数——它们的旧票是 `fx-pool1220v3d`，与在册不同夹具。
5. 落盘 + 提交（一次纯读数笔，不动池）。

**完成判据**：`fixtures.tsv` 声明 == 现池；20 枚 Stage-1 全部 `fail=0`；新缺口表进 `FINDING`。

## 二、今晚的目标表（用户 22:5x 的新分级 · 现读 20 枚）

| 级 | 键 | 目标 | 现（报告尺） | 现（4N≥20 次） | 缺口 | 强度换覆盖的取舍 |
|---|---|---|---|---|---|---|
| **T1 基础**（过线自动会，≥2/3=14） | `ji` `gun` `snipe` `guard` `reflect` | 14 | 各 **20/20** | 20 | ✔ 无 | **不特意学**，只防整池清零 |
| | `sword` `bagua` | 14 | 17 / 17 | 20 / 17 | ✔ 无 | 同上 |
| **T2 半池**（≥10） | `bigT` `railgun` `tank` | 10 | 12 / 12 / 11 | 12 / 14 / 11 | ✔ 无 | 不投算力 |
| | **`ring`** | 10 | **7/20 短 3** | 13/20 | ⚠ 两把尺打架 ⇒ 待 P0 复扫定 | `payoffW` **不给 ring 发奖**（在册名单外）⇒ 只能 `shapeKey` 或现成件 |
| **T3 强弱各一枚** | **`rod`(避雷针)** | hard≥1 且 soft≥1 | hard **0** ‖ soft 2 | 同 | ⚠ **缺 hard 侧** | 名单外键 ⇒ 现成件优先（`V3-R1220-RING` 带 rod 5） |
| | **`purify`(净化)** | 各 1 | hard **0** ‖ soft 1 | 同 | ⚠ **缺 hard 侧，且全库无 hard 载体** | 只能训练（最贵的一条，排最后） |
| | `dualGun`(双枪) | 各 1 | 1 / 1 | 1 / 0 | ✔（弱侧靠 `V3-DG-MIR4`） | 无覆盖要求，只防清零 |
| | **`mirror`(镜面反射)** | 各 1 | hard 1 ‖ soft **0** | 同 | ⚠ **缺 soft 侧** | `V3-R1220-TAUNT` 带 mirror 14（但是 hard 档） |
| **T4 其余**（≥1/4=5） | **`mine`** | 5 | **1/20 短 4** | 4/20 | 🔴 最大缺口 | `payoffW` 在名单内 ⇒ 可训 |
| | **`miniT`** | 5 | **2/20 短 3** | 3/20 | 🔴 | 名单内 ⇒ 可训 |
| | `laserEye` | 5 | 3/20 短 2 | 3/20 | ⚠ | 名单内，但**冷启动激光眼线已判负关闭**（T1/T2/T3 五臂全负 ‖ `unlock` 只扩菜单）⇒ 不开那条线 |
| | `taunt` | 5 | 3/20 短 2 | 5/20 | ⚠ | 名单内 |
| | `cannon` | 5 | 4/20 短 1 | 6/20 | ⚠ | 名单内，现成件多（R1220-CANNON 97 次） |
| | **`holo`** | 5 | 4/20 短 1 | 5/20 | ⚠ 差 1 | **holo 线本夜已判负关闭**（7 枚真池复筛全负、无合格母本）⇒ **不开臂**，只写取舍 |
| | `transfer` `drain` `armor` `firestorm` `curse` `shift` `proto` `jinshield` `charge` | 5 | 6–17 | — | ✔ 无 | 不投算力 |

**算力只投清单外的方向**（AGENTS §21）：今晚真正的靶子是 **`mine`(短4) ‖ `miniT`(短3) ‖ `ring`(短3，待复扫) ‖ `rod`-hard ‖ `mirror`-soft ‖ `purify`-hard**，加"人席坑"线（第五节）。

## 三、训练线（主战场，23:30 → 03:30，≤6 枚产物 / 最多 3 条线）

统一规矩（每条线都写进臂计划）：
- **开臂前先 grep** `docs/METHODOLOGY.md` 相关节 + `docs/research/` 的 PROPOSAL/FINDING，写明"这是不是已有结论"（§15）。已关闭路线清单：`holo` 线、`LDM/holo` 候选线、冷启动激光眼线、条件蒸馏同族加档（C/E 系列）、开局反弹两条臂、`packBeadSpend` 降废、`--mixseats=0` 拆因、3P 台阶。
- **第一枚产物落盘就验血统**（`v/arch/params`，§16）；`.bak` 与 `.bak.meta.json` **两半都要有**（§31，v2.4.0 那 20 枚缺 meta 就是教训）。
- **方向性主张配镜像对照**（§18）：正反两向各一臂再下机制结论。
- 母本一律从**现役池**取（换代后可复用的就是 `V3-*`），起点 `training/proto2/ppo-train.mjs --up=docs/artifacts/<母本>.bak`；缺省落点要有（§"跑臂必须默认落盘产物"）。
- 每臂实测成本参考：PPO 6000 局 ≈ 30–45s（1800 局口径），supfit-gd 一臂 ≈ 2–4 分钟；**便宜筛先跑，贵的尺只上 3–5 枚**（小样本按行为挑代表）。

### 线 A（最高优先）：修三枚"带着缺键但被门挡在门外"的现成件
`V3-R1220-RING`（hard，带 `ring 57 + rod 5`）、`V3-R1220-TAUNT`（hard，带 `mirror 14 + taunt 108`）、`V3-R1220-MINIT`（soft，带 `miniT 45`）——**一枚修好 ≈ 同时补 2–3 个缺口**，这是今晚性价比最高的一条线。它们各自的阻断项明确：

| 件 | 阻断项 | 今晚的动法 |
|---|---|---|
| `V3-R1220-RING` | `G4/multi 被一行脚本打穿 72%` ‖ `G5 夺冠 85%/76% 清不了防席` | 以它为母本续训，动**防席清场**与**被打穿**两面（在册可用旋钮：`pfsp` / `arenaShapes` / `crossFireW` / `privCritic`），`ring` 保持（`payoffW` 不给 ring 发奖 ⇒ 靠 `shapeKey=ring` 钉住，别指望奖励面） |
| `V3-R1220-TAUNT` | `promote block：反弹墙穿透零命中` ‖ seatKill 1 | 它已经会 `taunt/mirror`；缺的是**打穿反弹墙**——与今早 §三第 3 件同源，反例已记（`pfsp+反弹桌`、`defTax+dmgW` 镜像都推反了）⇒ **不许重跑同族**，只试在册未试过的面（`placeW`/`privCritic`/`anchorKlW`） |
| `V3-R1220-MINIT` | `G4 63% / G5 66%` ‖ 2P 三格结构零 | 结构零是"某格完全不做"，优先补行为而非补强度；候选动法 `payoffW(miniT 已在名单)` + `beadSpendW`（⚠ `packBeadSpend` 降废全败已判负，别再叠） |

预算：每枚 2 臂（正 + 镜像对照）⇒ **最多 4 枚产物**，超了就停。

### 线 B：`mine`（短 4，全库无高频载体）
- 事实：`V3-V2-MINE-ARM`（名字带雷）在 Stage-1 里 `totalUses.mine` 键都不存在；`V3-PFSP-C1-CANM` 只出 1 次；真正常埋的是 `V3-CMB-9101`（136 次）。
- 动法：以 **`V3-CMB-9101` 为母本**，`payoffW` 名单含 `mine` ⇒ 抬 `mine` 回报 + 一臂镜像（把 `mine` 回报压回去）证明因果；备选是从 v2 真埋雷件 `A6W64-MINE-PPO`（16 次，`fd390b23` 代）做 v3 迁移，但**迁移不可复现**（仓内无 `distill-v3` 实现）⇒ 只做参考，不当弹药。
- 判据：`coverage.mine ≥ 5/20` 且 `perCast.mine.effectRate` 不低于母本现值（"尽量有效"）。

### 线 C（备用，只在 A/B 提前收敛时才开）：`miniT` 或 `purify`-hard
- `purify` 的 hard 侧全库没有 ⇒ 只能新臂；但 `purify` 不在 `payoffW` 名单 ⇒ 走 `shapeKey=purify`（已知能"把名单外键练成家但不条件化"）⇒ **先只开一臂探量，别预设成功**。
- `miniT` 若线 A 的 MINIT 修好了就**不开**（避免同族重证）。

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
