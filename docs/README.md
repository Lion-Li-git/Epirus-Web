# `docs/` 的两层 —— 先读这一页再翻文件

这一页只回答一件事：**你要找的是"结论"还是"过程"。**

| 层 | 在哪 | 是什么 | 怎么引 |
|---|---|---|---|
| **长期文档** | `docs/`（本目录顶层） | 给人看的、**可以被裁定直接引用**的东西：规则裁定、方法学、门禁口径、候选登记、报表 | 直接引文件名 + 条款号（如 `docs/RULES-2P.md` R56） |
| **研究流水** | `docs/research/` | 按天/按班次记的**过程账**：做了什么、实测到什么、判读、自曝 | 引**编号锚**（`§E342`、`⑩c`、`§7-5`），别引行号 —— 行号会随增删漂 |

---

## 一、顶层：长期文档

| 文件 | 它管什么 | 谁在读它 |
|---|---|---|
| [`RULES-2P.md`](RULES-2P.md) | **2 人规则裁定版**：R1–R70 + 子证 | 引擎注释逐条对应；`spec-run` / `np-test` 有多道门读它 |
| [`RULES-NP.md`](RULES-NP.md) | **多人（2–8 人）裁定版**：N1–N28（血量轴 N26、难度阶梯 N27） | 同上 |
| [`POOL-CONTRACT.md`](POOL-CONTRACT.md) | **冠军池装配、抽签、换池与降级契约**（含 `pool-batch-swap` 链） | 产品抽签、换池工具、`D234` |
| [`METHODOLOGY.md`](METHODOLOGY.md) | **方法学与口径陷阱**（编号逐条累积） | 人读；开臂前先查（`AGENTS.md §15`） |
| [`GATE-SHIFTS.md`](GATE-SHIFTS.md) | **班次 → 该跑哪几组门禁**（§E335 六组 + §E341 `--auto` + §E355 CI 整轮） | 每班对照 |
| [`MAP-PACK-INVENTORY.md`](MAP-PACK-INVENTORY.md) | **全图谱冠军包盘存与现役池总表**（`registry.tsv` / `pool-members.tsv` 快照） | 盘点、查在盘状态 |
| [`MAP-PIPELINE.md`](MAP-PIPELINE.md) | **地图测点与统一数据管线说明** | 进图与重烘排查 |
| [`TRAINING-RUN-LOG.md`](TRAINING-RUN-LOG.md) | **训练参数固定台账**（超参 / 上游 / 读数流水） | 训练复现 |
| [`MEASUREMENTS.md`](MEASUREMENTS.md) | **测量口径与尺度总表** | 评测对照 |
| `skill-report.html` / `skill-report-cmp.html` | 技能分布报表（现役池页见 `champion-map/skill-report.html`） | 由 `tools/skill-report*.mjs` 重新生成 |

⚠️ **规则是用户的**：`js/core/*` 与这两份 RULES 文档里的裁定，改动一律只能由用户裁定；两个代理（DS / Qoder）不许自行"还原"或"顺手统一"。

## 二、`docs/research/`：研究流水（四个抽屉）

| 抽屉 | 装什么 | 规矩 |
|---|---|---|
| [`logs/`](research/logs/README.md) | `OVERNIGHT-<日期>-<代理>.md`（值班日志：DONE/DOING/NEXT + 预注册判据 + 自我报告）‖ `RESEARCH-LOG-<日期>-<代理>.md`（当日研究账：§E 编号 → 预注册 → 实测 → 判读） | **一份只装一天**；收工后整块搬进 `archive/`，不在活文件里堆历史 |
| [`handoff/`](research/handoff/) | `HANDOFF-FOR-DS-*`（Qoder 写给 DS）‖ `HANDOFF-FOR-QWEN-*`（**DS 写给 Qoder** —— "千问"="QWEN"=Qoder 本尊，不是第三方） | 交接件会过期；过期了就搬 `archive/`，别留在顶层骗下一个人 |
| [`reviews/`](research/reviews/) | 第三方复核（`REVIEW-*` ‖ `AUDIT-RESPONSE-*`）、决策单（`DECISIONS-*`）、提案（`PROPOSAL-*`）、薄汇总（`SUMMARY-*`）、研究队列（`RESEARCH-QUEUE-*`）、单次分析（`PARAMS-PLAN` / `OPTIMIZATION-ep-cliff` / `REVIEW-3P`） | 这类文件的**结论若被采纳**，要落进 CHANGELOG + 长期文档，然后它就退化成过程账 |
| [`archive/`](research/archive/README.md) | 过期流水（只读）。里面有历次搬动的 **old→new 对照表** | 只进不出；改名/合并都要在对照表里补一行 |

顶层另有一张**跨班状态表**（不是流水，不参与"收工搬 `archive/`"）：[`research/LIVE-LINES.md`](research/LIVE-LINES.md) —— 谁在哪条线、在哪个工作树、动的是哪一面、状态是活/parked/已并，以及"主工作树常驻 `main`、实验自开 worktree"这四条规矩。

当前专题交接（**已归档** —— 2.0 线已并进 main / v2.0.0，归档于 2026-11-06）：[`research/archive/2026-11-06-october-sweep/CHAMPION-2.0-RESEARCH-2026-10-27.md`](research/archive/2026-11-06-october-sweep/CHAMPION-2.0-RESEARCH-2026-10-27.md) —— 规则基线、v7 包结构、跨 2–10 人/血量的瓶颈与 2.0 研究方向（研究记录，非实施裁定）。

冠军验收线的**人话版**（同一话题的另一半：门槛本身怎么写、每条量的是哪种能力、哪些该摘哪些该加）：[`research/archive/2026-11-06-october-sweep/ACCEPTANCE-LINES-2026-10-28-qoder.md`](research/archive/2026-11-06-october-sweep/ACCEPTANCE-LINES-2026-10-28-qoder.md)。判据分层 = 单包只判「任何风格都不该有的缺陷」，能力覆盖归整池。

**冠军架构 2.0 研究（原分支 `research/champion-2.0-repr-2026-10-28` —— 该分支 2026-11-06 已并进 main 并删除；本文档**已归档**）**：[`research/archive/2026-11-06-october-sweep/CHAMPION-2.0-ARCH-2026-10-28-qoder.md`](research/archive/2026-11-06-october-sweep/CHAMPION-2.0-ARCH-2026-10-28-qoder.md) —— 现形状底账（5689 = `W1(24×235)‖b1‖W2‖b2` 单隐层标量头）+ 两把新尺的实测（§E815 隐元利用率与组内判别力 ‖ §E816 哪些"后果量"是当前输入的真空）+ 表示层/层数/训练的草案。**研究记录，非实施裁定**；台账在 [`research/logs/2026-10-28-afternoon-arch-qoder.md`](research/logs/2026-10-28-afternoon-arch-qoder.md)。

还有三个**产物目录**不属于"文档"：[`docs/artifacts/`](artifacts/README.md)（在册 `.bak`、`kept/` 耐久账本与门禁读取的历史仪器脚本）‖ `docs/debug/` ‖ `docs/screenshots/`。
另外，非图纯中转链证据统一放 [`champion-map/chain-evidence/`](../champion-map/chain-evidence/README.md)，临时训练输出放 `scratch/`（`.gitignore` 忽略），清理时统一按相对路径迁入仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-<日期>\`（不直接物理删除）。

## 三、引用规矩（本仓栽过的形状，逐条对着防）

1. **别引行号，引编号。** `§E342` / `D229⑧` / `§7-5` 这种锚会活着；"某某文件第 N 行"一定会落空（本仓已四次踩到）。
2. **历史文本里的旧锚不改写。** 搬家时只修**活引用**（代码、README、当前有效的交接件）；
   `CHANGELOG.md` 与 `research/**` 里那些指向旧路径的句子属于**当时的账**，按下面的对照表换读法即可 —— 把它们逐条改掉等于改写历史。
3. **产物 ≠ 结论。** `docs/artifacts/` 里的东西**大部分只在个别机器上存在**（`*.log`、`*-out*/` 全被 gitignore），
   文档引用它时必须同时给出**可重跑的命令行**。
4. **门不许钉"某句话必须出现"**（`METHODOLOGY.md` 第 89 条）：文档面只允许钉存在性/一致性（版本号三处相等、点名的产物盘上真有、
   提到的门号真在册、指针不许落空）。措辞在册那种门同时造出假绿与假红。

## 四、搬动对照表（旧路径 → 现在在哪）

| 旧锚（历史文本里还会看到） | 现在的路径 | 何时搬的 |
|---|---|---|
| `docs/OVERNIGHT-<日期>-*.md` ‖ `docs/RESEARCH-LOG-<日期>-*.md` | `docs/research/logs/…` | 10-06（§E356；此前 10-05 §E339 已把它们从顶层收进 `docs/logs/`） |
| `docs/HANDOFF-*.md`（顶层散文件） | `docs/research/handoff/…` | 10-06（§E356） |
| `docs/REVIEW-*.md` ‖ `docs/AUDIT-RESPONSE-*.md` ‖ `docs/DECISIONS-*.md` ‖ `docs/PROPOSAL-*.md` ‖ `docs/SUMMARY-*.md` ‖ `docs/RESEARCH-QUEUE-*.md` ‖ `docs/PARAMS-PLAN.md` ‖ `docs/OPTIMIZATION-ep-cliff.md` ‖ `docs/REVIEW-3P.md` | `docs/research/reviews/…` | 10-06（§E356） |
| `docs/logs/` ‖ `docs/archive/` | `docs/research/logs/` ‖ `docs/research/archive/` | 10-06（§E356） |
| 更早在 `docs/archive/README.md` 里记的那批（10-05 §E339 的 19 + 16 份） | 同上，再套一层 | 10-05 / 10-06 |
| `docs/research/` 顶层 2026-10-17～26 的 `HANDOFF/HANDOVER/NEXT/OVERNIGHT/PLAN/DOING/BRANCH/BRIEF`（27 份过程账） | `docs/research/archive/` 同名文件 | 10-27（v1.8 收尾；硬引用面零命中，历史软引用不改写） |
| `CHANGELOG.md` 里 **v1.6.69 及更早**的逐字条目 | `docs/research/archive/CHANGELOG-v1.5.320-v1.6.69-full.md`；根文件保留 v1.7.0 起正文、v1.5.320～333 门边界与索引 | 10-27（v1.8 收尾；沿用 v1.7.0 的压缩边界） |
| `CHANGELOG.md` 里 **v1.5.319 及更早**的逐字条目 | 同一文件末尾那份「历史版本索引」里的一行摘要（全文 `git log -p CHANGELOG.md`） | 10-13（v1.7.0 · 用户要求「把旧的 changelog 压缩一下」；**界限抬到 v1.5.320 是为了保住 `## v1.5.` 这道门自己在用的抽取式边界** —— `D224⑩a` ‖ `D205④`） |
| `CHANGELOG.md` 里 v1.5.129 及更早的逐字条目 | 同上（第一次压缩留下的那一段索引，现在并成一份 384 行） | v1.5.145（DS） |
| `docs/research/` 顶层 **2026-10-31 及更早**的 49 份过程账 | `docs/research/archive/2026-11-06-october-sweep/` 同名文件 | 11-06（v2.0.1 收尾；16 处活引用已同步改：`docs/README` 三处、`GATE-SHIFTS` 三处、源码注释 13 处） |
| `docs/research/handoff/` 24 份旧交接 ‖ `docs/research/` 顶层 10 份零引用旧 PLAN/STATUS/HANDOFF/FINDING | `docs/research/archive/2026-11-25-doc-sweep/` 同名文件 | 11-25（通宵清理；活引用面零命中，历史软引用保留） |
| `docs/research/` 顶层 149 份无活引用散文档 ‖ 35 个零引用 `evidence-*` 目录 ‖ `docs/research/archive/` 未跟踪旧归档（1,536 份）‖ `docs/` 5 份零引用旧件（`CHAMPION-CANDIDATES.md` 等） | 迁入仓外冷备 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2027-01-02-b\`（git 历史与 `v2.5.0` 标签永久可查；`docs/research/` 顶层现仅留 29 份活引用/`2027-01` 最新记录及 20 个被引 `evidence-*`） | 2027-01-02 |
| `champion-map/index-2v-18.html` ‖ `index-2v-20.html` ‖ `index-2v-all.html`（3.4 MB） | **已删除** —— 三合一后由单页 `champion-map/index.html` 取代；要读旧版从 git 历史取 | 11-06 |
| `champion-map/` 里 25 份**零代码引用**的数据回执（`seat-*` / `k8*` / `opphuman-verdict-*` 等） | `docs/research/archive/2026-11-06-champion-map-cleanup/`（对照表 `INDEX.tsv`） | 11-06 |
| `champion-map/*.tsv` ‖ `*.txt` 里**没有任何人按文件名点名**的 77 张点数据表 | 同一目录下那份单文件容器 `champion-map/point-data.tsv`（读法：`node champion-map/point-data.mjs` 的 `rows(batch)` / `valueOf(batch,id,metric)` / `reconstruct('<旧表名>')`） | 10-13（v1.7.4 · §E593 夜班 S1；**判据在 v1.7.6 改过一次** —— "文件名被源码点名"的表**一律留盘，注释里点名也算**，所以 `epsfull-tier-*`、`cont1200-*` 这 6 张又回到了盘上） |

⚠️ 这一行的读法与上面几条不同：搬动是把**正文**挪到别处，而 CHANGELOG 的压缩只留摘要 —— 历史文本里"见 CHANGELOG v1.5.x"这类句子仍然成立，
只是它现在指向索引行；要逐字读数请从 git 历史取（**别在索引行上续写新结论**，那会把摘要当成证据用）。

⚠️ 三处**故意没改**的旧锚：`js/core/resolve.js`、`js/core/state.js`、`js/train/policy.js` 的注释里还写着顶层旧路径。
原因是这三个文件属于**规则指纹五件套**（`tools/rules-fingerprint.mjs` 的 `FINGERPRINT_FILES`），改一个字符就要换代指纹 + 重记两个线上槽的 meta，
而代价只是"注释里的锚要多跳一次" ⇒ 留旧锚，靠本表兜。**别顺手去改它们**（改了指纹就变，那是裁定面）。

## 五、机器怎么守这一层

`np-test` 的门 **D230** 扫**活引用面**（`tools/` `server/` `js/` 非指纹部分 `champion-map/` `tests/` `.github/` 与 `README.md`）：
其中出现的每个 `docs/…md` 指针都必须**真的在盘上** ⇒ 下一次再搬目录，漏改引用会当场红，而不是像今天这样靠人翻。
历史文本（`CHANGELOG.md` 与 `docs/research/**`）不在扫描范围内 —— 那是账本，改写账本比留着错更糟。
