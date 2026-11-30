# HANDOFF · 2026-12-01 夜班（Qoder）· 计划修订 + 贴落地量具 + 卫生账 + 抓手四臂

> 交接时刻：**00:11（本机真实时钟，日期已跨到 12-01）**。池仍 `v2.1.60`（`d45ca5ef`，35 枚 = `hard 17 / soft 18`，指纹 `c61298e6`，夹具 `fx-pool1129c`）——**本夜没有入池、没有退役、没有改权重文件**。
> 上游交接：[HANDOFF-2026-11-30-morning.md](HANDOFF-2026-11-30-morning.md)（早班收工账）。

## DONE（已提交推送）

1. **`53c07360`** 把 gemini 22:27 写的 [PLAN-2026-11-30-next-phase.md](PLAN-2026-11-30-next-phase.md) 按盘上实读数复核并改写：§1.1 拆分表逐条对上 `champion-map/data/skill-report/*.json`（唯一错处 `DG-H1-S1200` 胜率应是 50.33%）；Phase 0 改成"加列不改义"；P1-A 拆成"零训练换席 A0 + 训练臂 A1"；P1-B 补今早 C9/11-29 A5 的在册负例与覆写率前置门槛；Phase 4 夹具口径补 `DG-PG2` 与"表序=字母序"。
2. **`35d15fa6` Phase 0 量具**：[tools/firestorm-closure.mjs](../../tools/firestorm-closure.mjs) 新增 `landRate / boomOnLand / blindStick`（**`detRate` 原义不动**，AGENTS §8），重烘 `champion-map/data/firestorm-closure-1124.tsv` 到 v2.1.60 全池 35 枚；[tools/promote-champion.mjs](../../tools/promote-champion.mjs#L480-L495) 摘要加打印落地率；新增第三枚包派条件教师 `packGrabFs`（[supfit-gd.mjs:947](../../training/proto2/supfit-gd.mjs#L947)）+ 把四条 `--teacher*` 校验的名单收成一份 `PACK_TEACHER_RE/HINT`；`training/README.md` 教师表同步。**默认路径逐位不变已按 §17 证实**：同 seed 改前/改后各跑一枚，`wid` 均为 `2aa39601905224ea`（520 个坐标确有变动，不是"没动"）。
3. **`35d15fa6` 卫生账**：新量具 [tools/audit-register-coverage.mjs](../../tools/audit-register-coverage.mjs)（池成员 × 在册读数表 × 出处 × 载荷唯一，带 `--selftest` 判别力自证：改名后缺口 2→13）；结果账 [AUDIT-2026-11-30-repo-hygiene.md](AUDIT-2026-11-30-repo-hygiene.md)。
4. **`37205cbb`**：用户抓到的"进图没测线"= **`R-GD12`**（池表备注写 `arenaB=+15.89pt`，两张 `arenaB-conditions` 表 0 行）⇒ 已用 `tools/arena-eval.mjs --pack … --id R-GD12` 回补 exam + page 各 1 行，量具现 **35/35 全绿**；`docs/MAP-PACK-INVENTORY.md` §三 按 `pool-members.tsv` 重烘成现役 35 枚（旧 23 枚表降级为 `### 3.1 11-24 旧表快照`，一条谱系信息没删）；`README.md:31` 把 `RG-MN` 换成现役三枚。
5. **`93b25b84`**：量具加第 ④ 条（`status=archived` 且不在盘 ⇒ 必须有墓碑）；实测唯一缺墓碑的是 **`TK-PG`**（`4fb5b59cb4e5a446`，`.bak` 只在仓外隔离区，却是 Arena B 14 行读数的出处）⇒ 已补登墓碑行，未知字段留空不猜。**同时撤回我自己的两条误判**：退役但仍在盘的包本就不该进墓碑账；133 行 `status=active` 指向丢失文件全部在 `docs/ARTIFACT-LOSS-1119.tsv` 里，属 11-19 事故的既有账，不是缺陷。
6. **`bb43be4d` + 早先两笔**：训练账（`docs/TRAINING-RUN-LOG.md` 顶部四行）——
   - `TM-CW25-F1`（`packNoCurse` + `condWeight=25`）：覆写 `0.89%` 过门槛，**win 44.67→49.25、curse 25→9、贴出手 212→73、transfer 21**，但 **miniT 4→2** ⇒ 不入池；这是"少贴 ↔ miniT 掉"同梯度预算互斥的**第 3 次独立复现**。
   - `TM-GRAB-F1`（新教师 `packGrabFs`，`condWeight=8`）：覆写 `25/7427 = 0.34%`，按前置门槛判空转。
   - `TM-GRAB-F2`（同教师，`groups=6000 × condWeight=50`）：覆写绝对数仍只有 **40**，留出 ll 起点即终点，产物 `wid` 与母本**逐字相同** ⇒ **条件覆写教不动"抓手"**（标签预算不足），已按"空臂早停"不再测 Stage 1。
   - `TM-GRAB-F3`（在册正路径：`--teacher2=pack:FS2-LE26 --teacher2keys=firestorm --teacher2frac=0.20`）：新粒 `0ae07a7e9ac6c6e5`，win **48.92%**、curse 18、miniT 5、transfer 22，但 `taken 0 / 197`；查 `label.byKey` 发现**没有 firestorm 标签** ⇒ 漏了 11-24 配方的 `--rareOnly`。
7. 门禁：`node tools/np-test.mjs --part=probe-instruments` **32/32**（跑过两次，改代码后复跑）。⚠ 这不是整轮；共享树禁 `--auto`；门不许直接 `node tools/gates/*.mjs`（模块，空日志 exit 0 假绿）。

## DOING / 已收口（00:5x）

- `TM-GRAB-F4`（F3 + `--rareOnly=firestorm --rareFrac=0.5`）：新粒 `2f2bf35c188e2c0a`，但日志印 **`t2=3094 次咨询 ‖ t2 命中键道 0`** ⇒ `FS2-LE26` 在 `TM-S5-a40` 的轨迹状态里**从不选天火**（它自己当冠军席时 takeRate 52%），`firestorm` 标签为零。⛔ **条件覆写（F1/F2）与双教师轮替（F3/F4）两条路都教不动"抓手"**，机制原因写在台账行里（`teacher2keys` 只问教师自己选什么，学生不用的键道不会被凭空激活）。
- `P1-A0`：`node tools/promote-champion.mjs docs/artifacts/TA-R9.bak --dry --support=2` ⇒ **自检通过、0 阻断**，所以 `TA-R9` 不需要配套训练臂（P1-A1 不开）。剩下的"退役 `TK-FS4` 换席 + 缩池 34 还是补 soft"属 AGENTS §10 不可逆面 ⇒ **列成提案等用户**，本夜没动池表。
- 门腿已加：**`D237`**（`tools/gates/probe-instruments.mjs`）钉"现役池在册覆盖 0 缺口 + `--selftest` 必须有牙 + 池表路径漂走必须非零"。加门要同步三处账（`ords`、头里的 `gates`/`ranges`、`np-test.mjs:241` 的 GRP 名单）⇒ `probe-instruments` 现 **33/33**、§E335 **168 条门全部归组**。

## NEXT（按结果分叉，别顺序盲跑）

1. **F4 已判"仍 0"**（见上）⇒ 下一班第一件事是把这条钉进 `docs/METHODOLOGY.md` 新节：抓手这一维在 `TM` 血脉上四种剂量全空转（`condWeight` 1/8/25/50 + `rareFrac=0.5`），机制原因是 `teacher2keys` 的键道门只看教师自己的选择；**别再扫剂量**。
2. 然后**换目标**：B 类"盲贴被挡"（`TK-FS4` 落地率 17%、`FS2-LE26` 30%、`LE-S2` 40%）——那是**贴谁/何时贴**的目标选择问题，不是少贴；能动的杠杆是候选条件塑形（`--shapeKey=tank#shield` 一族）与 `--biasKey`，`condWeight` 对这一维同样没有预算。
3. **P1-A0 结果决定 P1-A1**：只有人席 / `2p-rule` / 场B 任一项退化才开训练臂，且**不许再扫 armor 权重**（下午 `TA-*` 11 臂已证 armor↔2P 在同一梯度预算里互斥）。
4. 卫生账：门腿那半条**已完成**（`D237`，见上）。仍待用户点头的只剩 **`TK-FIELD-H2.bak` 单载荷化**（文件里两份不同权重，现役装配读第一份、`wid` 与池表一致 ⇒ 不用改也能跑，但属不可逆面，本夜只让 `D237` 持续点名）。
5. 早上汇总已交：[AUDIT-2026-11-30-quarantine.md](AUDIT-2026-11-30-quarantine.md)（830 MB 隔离区，可回收 ≈826 MB，**动手前必须先把 `TK-PG.bak` 挪回仓内**；根 `docs/` 38 MB 与 `champion-map/dupes-manifest.tsv` 749 行同笔改账）。

## 给下一班的坑（本夜踩到/查到的）

- `supfit-gd` / `pg-train` **都有** `rejectUnknownFlags`（`supfit-gd.mjs:26`），把 `pg-train` 的 `--klW/--klTilt/--shapeKey` 写进 supfit 命令是 exit 64 响亮失败，不是假读数（我 23:4x 的评审把它说成"静默吞掉"，已更正）。
- `--rareOnly` 必须配 `--rareFrac>0`，否则 exit 2；`teacher2keys` 把第二教师限在键道内 ⇒ **没有 rareOnly 靶向采集时，被限的键道可能一条标签都采不到**（F3 就是这么空的）。
- 覆写率是"采集配置 × 剂量"的函数，跨臂比较要用**覆写绝对枚数**或同 `groups`，别拿不同分母的百分率对话。
- `docs/artifacts/*.bak` 一般没有 `.bak.meta.json` 侧车（约定：入仓产物出处记在 `registry.tsv`）；侧车只在 `scratch/arms/`，那里两半都要断言。

## 追加（00:5x–02:0x）· 四条训练线的收口

| 线 | 臂 | 结果 | 裁定 |
|---|---|---|---|
| 清无效贴（A 类） | `TM-CW25-F1` | win `44.67→49.25`、`curse 25→9`、贴出手 `212→73`，但 `miniT 4→2` | ⛔ 不入池；"少贴 ↔ miniT"第 3 次复现 |
| 教抓手 | `TM-GRAB-F1/F2` | 条件覆写只有 25 / 40 枚；F2 产物 `wid` 与母本相同 | ⛔ 标签预算不足，判空转（§153 A/B/C） |
| 教抓手（在册配方） | `TM-GRAB-F3/F4` | F4 日志 `t2=3094 次咨询 ‖ 命中键道 0`，`firestorm` 标签为零 | ⛔ 键道门把自己饿死；TM 线停 |
| B 类盲贴（`LE-S2`） | `LE-SURG-A1/A2/A3/A4` | 设计目标达成（`landRate 40→61%`、过期电珠 `113→42`），但 `laserEye 14 → 3/2/4/5` | ⛔ **定案：塌稀有键与塑形项无关**，是 `skillHead,policyHead,cand` 三头同训的代价（§153 E/F）；这条线停 |
| proto 扩席 | `PROTO-FUSE-XJ-t50` → `PROTO-XJ-B1/B2` | 融合起点自己就 `proto=0`（win 54.83），两臂蒸馏都养不回 | ⛔ 根因在 `pack-fuse`，X2b 的"双父教师"前提是起点仍带两条键道 |
| proto 扩席（RL） | `PROTO-DW-C1` | **`proto 29`（现役最高，`PROTO-X1-S600` 只有 15）**、`holo 42`、`union 19`、win 49.92、废珠 `77.4%→63.2%`，但 multi 场B `2.53→0.48`（Δ −2.05） | ⛔ 场B 挡住准入；`PROTO-DW-C2`（零 `shapeKey` 对照）跑中，用来分岔"是 `charge` 负压还是三头代价"。⛔ **C2 已跑完且更糟**：multi 场B `2.53 → 0.02`（Δ −2.51）、`railgun` 归零、废珠回到 83.3% ⇒ 代价不属于塑形项；`PROTO-DW-C3` 正在分离最后一个变量（只训 `policyHead,cand`，冻住 `skillHead`），若场B 保住就证明这套配方的破坏专属于技能选择头被重训 |
| hard 第二强席 | `P1-A0`（零训练） | `promote --dry --support=2` **0 阻断** | ✅ `TA-R9` 不需要配套臂；换席本身属不可逆面，等用户裁定 |

## 本夜提交链（按时间）

`53c07360` 计划修订 → `35d15fa6` 落地率量具 + 覆盖量具 → `37205cbb` R-GD12 回补 + 池名册重烘 → `93b25b84` TK-PG 墓碑 + 卫生账更正 → `bb43be4d` F3/F4 账 → `684326b2` 门腿 D237 → `56cb3ca7` §153 → `e6ebdba1` 教师文档 → 之后是 `LE-*`/`PROTO-*` 各臂的预注册与读数（见 `git log --oneline`）。
门禁：`probe-instruments` 现 **33/33**、§E335 **168 条门全部归组**；`training/knobs.mjs --check` 全绿（env 35 ≤ 40、暗键 0）。**全程未改池表、未改任何现役 `.bak`**；池仍 `v2.1.60 / 35 枚`。

## 给用户的两件待裁

1. **`TA-R9` 换席替 `TK-FS4`**（`TK-FS4` 是全池最大被挡贴源：贴手 1546 里只落地 270、`ArenaB −3.40pt`、win 39.6%）。`promote` 已过，剩下的是"池从 35 变 34 还是补一枚 soft"，以及替完之后的 6-seed Arena B + 人席全链。
2. **`TK-FIELD-H2.bak` 单载荷化**（文件里有两份不同权重，现役读第一份，`wid` 与池表一致）⇒ 动权重文件属不可逆面，本夜只让 `D237` 持续点名。
3. 仓外隔离区 **830 MB** 的可删清单已写好（[AUDIT-2026-11-30-quarantine.md](AUDIT-2026-11-30-quarantine.md)）：**动手前必须先把 `TK-PG.bak` 挪回仓内**，根 `docs/` 那 38 MB 要与 `champion-map/dupes-manifest.tsv` 的 749 行同笔改账。

## 追加二（02:0x–02:3x）· 长度轴与 A4 人席

- **`LE-SURG-A5/A6` 把代价钉成连续量**：只改 `--games`，`laserEye / 过期电珠` 走 `2400 局 → 2–5 / 36–42`、`600 局 → 8 / 44`、`300 局 → 9 / 78`（母本 `14 / 113`，胜率四档都不过 42%）。⇒ 性价比点在 **600 局**，但**任何剂量都救不回 ≥12 格激光眼** ⇒ `LE-S2` 手术线正式停（§153 结论 H）。
- **`PROTO-X2-A4-ACCEPT`（不训练，只补测它欠的账）**：人席两粒 seed 最坏 `multi 4.0% / long 2.0%`，同批现装池基线是 `26.5% / 29.0%`（另一粒 `24.0% / 33.0%`）⇒ **比现装池干净一个量级，但过不了在册的 `seatKill = 0`**。
- **proto 线定案**：三件套重训毁 multi 场B（C1 −2.05 / C2 −2.51 / C3 −2.32，冻住 `skillHead` 也一样）；不重训的 `A4` 又卡在 4% 人席。⇒ 缺的是**一档"只动候选偏置、不动三头"的新配方**，不是继续调剂量或调段范围。今晚 proto 最高覆盖仍是 `A4` 的 25 格（C1 训出 29 格但场B 归零，不能上桌）。
- 至此本夜所有臂都收口，无在飞任务；池仍 `v2.1.60 / 35 枚`，未改任何现役 `.bak`。

## 追加三（00:5x）· 单头对照与"候选锚"处方被否证

- `LE-SURG-A7`（只训 `policyHead`）：`laserEye 11`（只掉 3），但过期电珠 **135** 比母本 113 更糟 ⇒ 收益不在这个头。
- `LE-SURG-A8`（只训 `cand`）：`laserEye 8`、过期 71、花珠 6→16、win 45.75 ⇒ 收益与代价都在 `cand`。
- `LE-SURG-A9`（`--klCand` 0.03→0.15，其余同 A1）：**`laserEye` 仍 5 格**，但 win **47.17**、花珠 6→**49**、过期 `113→72`。⇒ 我自己给的"抬候选锚"处方当晚被否证：**代价来自 `cand` 被重训本身，与锚强无关**（§153 结论 I 已就地改正，附六档证据表）。
- **本夜最强一枚 = `LE-SURG-A9`**（`8ea1ffb98d22cbe8`，win 47.17 / 花珠率八倍），但它不再守激光眼；若日后接受"激光眼由 `FS-DR`/`FS2-LE26` 守"，A9 值得补测 Arena B 当纯实力候选。
- 所有训练线今晚收口，无在飞任务；池仍 `v2.1.60 / 35 枚`，未动任何现役 `.bak`；门 `probe-instruments 33/33`、`§E335 168 条全归组`、`knobs --check` 全绿。

## 追加四（01:2x）· proto 线结案

- `PROTO-DW-C4`（600 局，其余同 C1）：**`proto 36 格`**（本夜最高，母本 25 / 现役最高 15）、win 48.83、`union 18`，但废珠 **84.6%**、multi 场B Δ **−1.71**（C1 是 −2.05）。
- ⇒ **长度轴在 proto 上不复现**：LE 的激光眼是"多路可达"的键，降长度能换回一部分；proto 靠清场吃饭，`cand` 一训就崩，近乎二值。§153 结论 I 已就地补这条反例。
- **提 proto 覆盖只剩两条路**：① 不重训，先修 `PROTO-X2-A4` 自己的 4% 人席（它是现役最佳 proto 载体，从未入池）；② 从 `PROTO-X1-S600` 做长程 PG 自然生长（11-29 的 `A1..A4` 就是这条路，代价是废珠 77%+）。**不要**再拿冻结编码器三件套去改这两枚。
- 本夜共 13 臂/测量（TM 六臂、LE 六臂、proto 五臂含融合与人席），全部有预注册与读数；池仍 `v2.1.60 / 35 枚`未动。

## 追加五（01:1x）· 找到一条硬边界，proto/LE 两线彻底结案

- `PROTO-SK-E1`（只训 `skillHead` + `proto#threat`）：`proto` **仍是 15 格 = 与母本逐字相同**，win 51.92，multi 场B Δ 只有 **−0.43**（含 `cand` 的各档 −1.71~−2.51）。
- ⇒ 候选偏置要长进权重必须经 `cand` 头；而 `cand` 一动场B 就崩。**"提覆盖"与"保场B"在现有工具下互斥**，这条写进 §153 结论 J，明确禁止下一班再用 `games`/`klCand`/段范围找拐点。
- 本夜共 **15 个臂/测量**全部收口，无在飞任务、无遗留进程：TM 六臂、LE 六臂、proto 三臂（含融合起点与人席补测）。
- 结论清单：条件蒸馏改不了低频决策（覆写要数绝对枚数）；`pack-fuse` 会清零供体键道；冻结编码器三件套的收益与代价都住在 `cand`；场B 类行为对 `cand` 的破坏近乎二值。**没有一枚候选达到入池线，池仍 `v2.1.60 / 35 枚` 未动。**
- 等用户裁定的三件事：`TA-R9` 换席（promote 已过、只差退役 `TK-FS4` 与缩池）、`TK-FIELD-H2.bak` 单载荷化、隔离区 830 MB 的分批清理（先挪回 `TK-PG.bak`）。**→ 12-01 01:5x–03:1x 三件全部执行完，见下面的「追加六」；其中"先挪回 `TK-PG.bak`"这条按本仓约定改成了"留仓外 + 补全墓碑账"。**

## 追加六（01:5x–02:3x）· 三件待裁全部执行完

用户令「这几个都做吧」⇒ 上面那三件事**已经做完，不再有"待裁"**：

1. **`TA-R9` 换席 → 发布 `v2.1.61`**。池 `hard 17 / soft 17 = 34`（**裁定不补 soft**，理由写进 CHANGELOG：11-30 夜班 15 臂无一枚达线）。`TK-FS4` 走 `pool-add --retire` 摘除，raw 报告与 `js/pool-packs/` 分片按原相对路径迁 `cleanup-2026-12-01-tk-fs4-retire/`，`.bak` 与 registry 行照 11-30 `TF-DR/RG-MN` 先例留仓内。链上验证：`map-selfcheck` 四视图 0 FAIL ‖ `pool-add --audit bad=[]`（34 枚）‖ `check-canonical-seat` 34×1 ‖ `probe-pool` hard 17 枚 840 局全同局 ‖ `firestorm-closure` 重烘 34 行（`TA-R9` 落地率 0.75，被挡贴源 1546→摘除）‖ `MAP-PACK-INVENTORY` §三 重烘 34 行 ‖ 难度阶梯两条 pool 档复测仍严格正序（四步全 ≥2σ）。**夹具没换代号**——表序是「hard 块 + soft 块、块内字母序」，`TA-R9` 落 hard 第 15 位，`hard[:4] + soft[:1]` 逐名不变；这句话不是我手算的，是 `pool-skill-report.mjs:491` 那条对账腿给的（`--stage=1` 会先比"现役 vs `fixtures.tsv` 声明"，不符直接 exit 2）——本笔跑 `--stage=1 --pack=__nonexistent__` 让它走到对账之后才报"包不在池表" ⇒ 夹具判定当场过。
2. **`TK-FIELD-H2.bak` 单载荷化**（commit `8c2498ad`）。顺带抓到真正该修的东西：`audit-register-coverage` 的第三条腿只打印不打分、成功文案还写"载荷唯一" ⇒ 昨晚 33/33 是**看着绿的过程里它已经报过这枚**。现已 `defectCount()` 四腿同源 + 第二条自证变异，D237 当场红、裁完才回绿。
3. **隔离区 830 MB → 79 MB**（commit `b20abad5`）。**判据换掉了**：11-30 那份清单按"在册"判可删，而 `cleanup-2026-11-24` 有 **241 枚**、根 `docs/` 有 **134 枚**权重的仓内副本根本不存在 ⇒ 照它清就是把唯一副本当废品。新量具 `tools/quarantine-prune.mjs` 按字节级 `widOf` 对撞仓内 3,103 个唯一 wid，挪 14,304 个 / 725.1 MB 进 `_pruned-2026-12-01` 后整体送**回收站**（要还原从回收站放回）。另外两处旧结论已就地更正：`--check` 从不读 `dupes-manifest`（那条"必须同笔改账"不成立），而该账 412 行里 **393 行的回连路径在我动手之前就已不存在**。

- **另外顺手清的一笔**（commit `b9441202`）：人席批表 `pool-seat-90210/90211.tsv` 各 1,259 行只有 214 个键（每键被追加 6 份）。去重与 HEAD 逐行对账（丢行 0 ‖ 多行 0），并把"一键一行 + 同键不许多值"钉进 D234 腿⑧ 的 ⑧b（牙用真插重复行的变异验过：0/1 → 恢复后 1/1）。
- **两件事留给白班提案后再动**（都在 `AUDIT-2026-11-30-repo-hygiene.md` §六 7/8 条）：① 阶梯账的 `sigOf()` 只钉带混抽、钉不住带内成员换人——11-30 两次换席与本次跨档都没让它红，而它自己的注释声称"池一改签名就变"；② 跨档没有工具路径，本笔手工同步了 `pool-history.tsv` 的 `lastTier`。
- **换席之外的最大收获（12-01 最该交出去的一条）**：裁 `TK-FIELD-H2.bak` 的单载荷顺手把一条六天的口径分叉照了出来——`packArr`/`loadChamp` 取**第一块**、`training/proto2/arch2.mjs` 的 `readPack2` 取**最后一块**，同一枚包在两条链上是两套权重。第一块 `ccfde311b6c183ae` = `TK-PROTO-F80-A0` 本体（注册表、bundle、Stage 1/2、Arena B、promote 全算它），第二块 `29931722587380ab` = 研究记录里"正式入池"的 HYBRID2。裁完 `selftest3` 当场红腿C（16,949 格解析/数值梯度不符，16561 坐标只有 2,585 可分辨），而同一支 selftest3 在裁前**全绿** ⇒ v2.1.55 起那句"全池 selftest3 35/35"绿的是第二块。修法已落：`readPack2` 见叠块即抛、`champion-gate:221` 与 `breadth2:56` 的 `catch` 不再吞这件事（只吞"不是 2.0 容器"）；回程对照 37 枚 wid 改前改后逐位相同。**留给用户裁的是"A0 还是 HYBRID2 才算 TK-FIELD-H2"**（两条出路见 `AUDIT-2026-11-30-repo-hygiene.md` §六 9），本笔没动它的身份。
- **状态**：`node --check` 全过、`probe-instruments 33/33`、`ship-pool 1/1`、`ship-promote 19/19`、`ship-feas 10/10`、`ui-contract 8/8`（都是定向面，不是整轮）‖ 全池 `selftest3` 逐枚复跑 **33/34 绿**，唯一红的就是上面那枚（`scratch/arms/1201-selftest3-pool.log`），README 现状句已按实改写。
