# PLAN · 2026-12-04 22:4x 定稿 · 23:1x 按用户口径修正后**开始执行**

> 22:4x 版写完后用户追加两条：① **闭环两条线是珠 50% / 天火 75%**（不是代码里的 20% / 30%）；② **开工**。
> 所以本文件的"只定计划不开工"作废，**§一 G0 闸已开始执行**，§六 DONE 逐块更新。
> 口径改在量具侧的落地见 `tools/audit-lib.mjs` 的 `BEAD_LOOP_MIN_SPENT` / `FS_LOOP_MIN_RATE`（单一来源），
> 重算账在 [`evidence-2026-12-04-closure-recalc/`](evidence-2026-12-04-closure-recalc/recalc.mjs)。
> 输入：`HANDOFF-2026-12-04-overnight-batch2.md`（gemini 的经验总结，22:25）· `PLAN-2026-12-04-next-training.md` ·
> `evidence-2026-12-04-2p-exam/SUMMARY.md`（36 枚 × 20 基准矩阵）· `FINDING-2026-12-04-{2p-quota-e1,2p-quota-e2,armor-e3,proto-e4}.md` ·
> [`PROPOSAL-2026-12-04-training-next.md`](PROPOSAL-2026-12-04-training-next.md)（Qoder 提案）· `METHODOLOGY.md` §148–154 · `AGENTS.md`
>
> **用户裁定仍然生效**：不做 2P 专用带；2P 不单独立项，只作为护栏与记录。
> 本班的 2P 部分全部是**不退步护栏**，不是"为 2P 调参"。

---

## 〇、本班要解决什么（一句话）

白天三臂（E3/E4/E4b）的失利不是配方不好，是**桌子被悄悄换过、而且换动没被记下来**：
一枚成功但未入池的臂（E2）把 `2:multi@3` 升成了全局默认，默认又成了 5P 覆盖被洗掉的成因之一，
而臂的持久记录里恰好没有 `arenaShapes` / `shapeKey` / `dmgW/clearW/defTax` 这几个归因需要的字段。

⇒ **先把"能审计"做回来（§一），再开臂（§二–§四）。顺序不许倒。**
（AGENTS §15/§17 与仓规"已知缺口先全部修完再开工"。）

**训练侧的头条（按用户 12-04 夜的闭环口径 50%/75% 重算后成立）**：
- **天火**：过 75% 席局闭环线的只有 **7/36**；其中"贴手 ≥20 却未过线，而且本包 Stage 1 天火 0 格"的有 **9 枚**，
  合计 **776 次贴手全部落空**（有合法引爆机会却从不抓手，见 §2.2）（`TM-S5-a40` 213 ‖ `PGW64-FIRE-C3-PPO` 158 ‖ `TN-PPO-P2` 138 ‖ 余 6 枚 23–60）。
  ⇒ 这 9 枚的符咒**结构上到不了 75%**（教它们天火是另一条路，但天火 10/36 已够、用户不追）⇒ **把贴贴训没，预算让给 §2.3 的七个缺口键**。
- **另外 8 枚是"贴得起来、但大半被挡"**（`FS2-LE26` 被挡 801/1113 ‖ `LEW64-SOFT-KIT` 772/968 ‖ `LES2W64-BEAM-C4-PPO` 750/913 ‖
  `LES2-PPO-6K` 724/928 …，合计被挡 **3817** 次）：它们的 `loopRate` 57–95%，病是**贴谁/何时贴**，不是贴太多——
  这条线 `METHODOLOGY §153`（`LE-SURG` A1–A4）已经定案停过，**本批不重跑**（AGENTS §15）。
- **珠**：过 50% 的只有 **17/36**（hard 7/16 ‖ soft 10/20），但**其中 7 枚得珠不到 20 颗，比率根本读不出**；
  真囤积户是 **8 枚**（得珠 ≥100 且未过线），最大的一枚 `JN-DR` 得 445 花 91、**废 339 颗**。

---

## 一、开臂前必须修完的缺口（G0 闸，全部做完才允许进 §二）

| # | 缺口 | 已核实的证据 | 修法 | 验收 |
|---|---|---|---|---|
| **G0-1** | **臂的落盘记录缺归因字段**（比经验总结说的更严重） | `training/proto2/ppo-train.mjs` 有三处配置快照：`envOpts`（:263–275，**齐全**）、`.bak` 的 META（:412–421）、`.bak.meta.json`（:644–655）。**后两处都漏 `arenaShapes` / `shapeKey` / `dmgW` / `clearW` / `defTax` / `ecoPreset`**。实读 `scratch/arms/E3-ARMOR-TK64.bak.meta.json` 顶层键确认缺失 | 两处落盘记录**从 `envOpts` 派生**（一份实现，AGENTS §4），不再手写第二遍字段 | 新臂的 `.meta.json` 里能直接读出实际桌形权重与塑形配置；`np-test --part=probe-libs` 不红 |
| **G0-2** | **`payoffW: 0` 被 `|| undefined` 吞成"键不存在"** | `ppo-train.mjs:419/649` 写 `payoffW: PAYOFF_W \|\| undefined` ⇒ 从产物无法区分"传了 0""没传""老版本不记"。这正是仓里刚在 `drainHpMax`（`state.js:178`）与 `maxRounds`（本轮 `resolve.js`）修过的同一族 `||` 病，只不过长在**记录层** | 记录层改成无条件写值（`payoffW: PAYOFF_W`），0 就写 0 | 拿一枚 `payoffW=0` 的臂重跑，meta 里 `payoffW` 是 `0` 而不是缺键 |
| **G0-3** | **`--unlock` 而不给 `--payoffW`/`--shapeKey` 是结构性空转，没有闸** | E3/E4/E4b 三臂 `payoffHits` 全 0，而 `unlockProb=0.3` 照样探索、照样在 rollout 里打出 `proto` 2,751 次 / `cannon` 915 次 ⇒ 静默跑完 6000 局再在 Stage 1 归零。与刚加的 `requireWidened`（`c18912ce`）完全同型 | 在 `net-banner.mjs` 同处加 `requirePayoff(unlock, payoffW, shapeKey)`：`unlock` 非空且 `payoffW<=0` 且 `shapeKey` 为空 ⇒ **响亮拒绝**；`--allowNoPayoff=1` 才放行（只作研究，禁止入池） | 正对照：不带 payoff 跑 `--unlock=proto` 必须 exit 非 0；带上 `--payoffW=0.4` 必须放行 |
| **G0-4** | **默认桌形配额无法事后审计**（经验总结的铁律 1 要求"记得显式传"，但没人能验证某臂真传了） | `arena2.mjs:43` 权重 `3,1,1,…` = 13 槽 ⇒ 2P 5/13=**38.5%**、5P 3/13=**23.1%**（与经验总结数字逐字对上）；而 meta 不记 `arenaShapes`（G0-1） | G0-1 修完后，meta 里额外落**解析后的实际占比**（`arenaShapesResolved` + `pct2P/pct3P/pct5P/pct8P`）。**默认值本身本班不动**（撤回与否等 5P 补齐后一并提案，与经验总结 §五 一致） | 任一历史臂重跑后，能只读 meta 回答"它在哪个桌形分布上训的" |
| **G0-5** | **被拒/未入池臂的报告混在册目录里且已被 git 跟踪** | `champion-map/data/skill-report/` 现有 **39** 个 JSON，池表只 36；多出 `E3-ARMOR-TK64.json` / `E4-PROTO-TFW64.json` / `2PQUOTA-E2-JN-w64.json`（`D234` 只查池成员所以不红） | ⚠ **本行原文写"40 个"与"挪 3 份"都已被现账否掉**：`registry.tsv` 对账后 **只挪 2 份**（E3/E4，registry 0 命中），`2PQUOTA-E2-JN-w64.json` 是 `status=active` 的 **E2 map 节点**、被 6+ 张在册表引用 ⇒ **留档不动**（AGENTS §24）。按 §24 挪到 `docs/research/evidence-2026-12-04-arms/`（**不 `rmSync`**）→ 重烘 `skill-report.html` → 重烘 `firestorm-closure-1124.tsv` | 目录 = 池 36 + E2 节点；html 重烘只差时间戳；closure 表 34→36 行 |
| **G0-6** | **两笔改了所有未来臂的行为，没进 CHANGELOG** | `21ef170b`（默认桌形配额）、`c18912ce`（宽度闸）。`D82` 只管 `.bak` 点名所以不红 | 补 CHANGELOG 条目（默认配额属于"以后每次训练的主语变了"） | `--part=meta-repo` 全绿 |
| **G0-7** | **22:25 的 HANDOFF 未提交**（通宵班唯一操作手册，别人 clone 不到） | `git status` 显示 `?? docs/research/HANDOFF-2026-12-04-overnight-batch2.md` | 与本计划同一笔提交 | 工作树干净 |

⚠ **G0-1…G0-4 是量具/记录层，不改任何训练语义**；改完必须复跑一次既有臂（如 `PILOT-PGCNW64-C2-PPO` 同参数）确认**产物逐字节不变**，否则就是"管线手术"，按 AGENTS §17 同 seed 双跑证实。

---

## 二、起点分母（12-04 23:1x 用**新口径**从 36 份在册报告现算，`evidence-2026-12-04-closure-recalc/closure-recalc.tsv`）

**⚠ 22:4x 版的本节整段作废**（它按代码里的 20% / 30% 算，那两条线用户说不是要求）。
**23:1x 版按用户口径重算：珠 花/得 ≥50% ‖ 天火 席局闭环 ≥75%**，量具侧同一笔已改（`audit-lib.mjs` 导出两个常数，
`promote-champion` / `champion-gate` L3「火」行 / `skill-report.html` 绿线 / `firestorm-closure` 全部吃同一份）。

### 2.1 珠闭环（第 6 道，新线 `BEAD_LOOP_MIN_SPENT = 0.50`，旧 0.20）

- **过线 17/36**（`hard 7/16` ‖ `soft 10/20`）⇒ 抬线**有牙**了：旧线 29/36 通过（我在 22:4x 版里正是拿这条说"阈值没判别力"）。
- 分布（Stage 1 120 格累计）：P10 **6%** ‖ 中位 **39%** ‖ P90 **89%**；废/得中位 **50%**。
- ⚠ **7 枚的比率不可判**（得珠 <20，分母不足只写"读不出"，不写"无响应"）：`TAR9W64-FIX` 得 2 ‖ `TN-PPO-P2` 得 2 ‖
  `TA-H1-S600` 得 2 ‖ `TMW64-CHAIN-B2-PPO` 得 3 ‖ `TK-TAC-C16` 得 3 ‖ `TFW64-COMBO-PPO` 得 9 ‖ `PGW64-FIRE-C3-PPO` 得 19。
  **⇒ 22:4x 版把 `TN-PPO-P2` 的 `花/得 0%` 写成"双浪费"是错的**：它得珠只有 2 颗，那个 0% 是分母噪声。
- **真囤积户 = 得珠 ≥100 且未过线，共 8 枚**（按废珠绝对量降序，这才是要治的账）：

| 枚 | 带 | 花/得 | 得珠 | 废珠 | 备注 |
|---|---|---:|---:|---:|---|
| `JN-DR` | hard | **20%** (91/445) | 445 | **339** | 全池最大囤积；也是 2P 护栏的参照母本（E2 母本） |
| `DR-R3E` | soft | **21%** (74/345) | 345 | **267** | 同时是 A 类贴手（48 贴 / 0 爆 / 天火 0 格）⇒ **一包两病，但一次只动一个变量** |
| `RGMNW64-MINE3-PPO` | hard | **9%** (27/296) | 296 | 245 | `mine` 5 枚载体之一 |
| `PGCNW64-FIRE-C1-PPO` | hard | **1%** (1/177) | 177 | 175 | 得 177 颗只花 1 颗，`cannon` 4 枚载体之一 |
| `RGMNW64-SOFT-KIT` | soft | **16%** (29/181) | 181 | 149 | |
| `DG-PG2-ECO-A6` | hard | **16%** (26/164) | 164 | 134 | |
| `PGW64-ECO3` | hard | **39%** (64/163) | 163 | 98 | |
| `RGMN-SOFT-A1` | soft | **21%** (26/125) | 125 | 96 | |

> ⇒ **目标（写成能判的数）**：过线 **17 → ≥21 枚**（B 队列 4 臂各净增 1），**中位 39% → ≥45%**，
> 且上表 8 枚真囤积户 **≤4 枚仍在 25% 以下**。
> ⚠ **口径**：本表是 Stage 1 **120 格累计**；promote 第 6 道吃的是 `chargeProfile` **40 局长程**，两台尺数字不会逐字相等（AGENTS §8）——
> 引数必须一起写是哪台尺，臂的验收一律以 `promote` 那台为准。

### 2.2 贴贴 / 天火闭环（第 7 道，新线 `FS_LOOP_MIN_RATE = 0.75`，旧 0.30）

**为什么 75% 这条线的分母不是"贴出手"**（读码核实，不是顺着话写）：`firestormProfile` 的 `stickGames` 只由
`type==='curse'`（**落地**）事件累加，被防手挡下发的是 `type==='curseBlock'`（`resolve.js:1327`）不进分母；
而一枚落地的符咒在 `age≤3` 窗口里能被后续**每一次**天火重复引爆（`resolve.js:1341-1346` 只按 live stickers 计数、
不消耗 stickers，只有 `:1565` 的 `age>3` 才清）⇒ "每次贴配一次爆"这类按次比值（`detRate` / `boomOnLand`）
量的是出手勤不勤，**不是闭环不闭环**。75% 判的是"贴中的符有没有兑现"。

- **过线 7/36**：`FS-PPO-6K` 96% ‖ `RING-PPO-P2` 95% ‖ `LEW64-SOFT-KIT` 94% ‖ `FS2-LE26` 91% ‖
  `LES2W64-BEAM-C4-PPO` 85% ‖ `LES2-PPO-6K` 83% ‖ `RD-PG` 83%（贴 7 手的轻贴户）。
- **从不贴符 6 枚 ⇒ NA**（`RGMNW64-MINE3-PPO` `PUR-DR` `RGMN-SOFT-A1` `RGMNW64-SOFT-KIT` `TA-H1-S600` `TK-TAC-C16`）——
  按 11-23 裁定「宁可不贴」，收紧线也不许把它们判成未闭环（`ship-promote` 有专门一条腿钉这个）。
- **贴手 ≥20 的 17 枚里 11 枚未过线**，分两类，**处置完全相反**：

| **A 类：未过线 ∧ 本包 Stage 1 天火 0 格**（**不是抽不到天火**：`firestormProfile` 量到它们**有合法引爆机会却一次都没抓**——`TM-S5-a40` 机会 **198**/抓手 0% ‖ `TN-PPO-P2` 195/0% ‖ `TMW64-CHAIN-B2-PPO` 115/0% ‖ `PGW64-FIRE-C3-PPO` 97/1% ⇒ 贴了不炸，到不了 75%） | 贴手 | 落地率 | 爆手 | 天火覆盖 |
|---|---:|---:|---:|---:|
| `TM-S5-a40`（soft，`miniT:3 transfer:22 curse:26`） | **213** | 74% | 0 | **0** |
| `PGW64-FIRE-C3-PPO`（soft，`cannon:109 armor:2 miniT:4`） | **158** | 35% | 1 | **0** |
| `TN-PPO-P2`（hard，`taunt:34 curse:12 holo:29`） | **138** | 71% | 1 | **0** |
| `TF-DEWASTE-A1`（soft，`transfer:29 curse:9 ring:31`） | 60 | 85% | 0 | **0** |
| `TMW64-CHAIN-B2-PPO`（hard，`miniT:19 taunt:78 transfer:27`） | 55 | 93% | 0 | **0** |
| `MT-TAC-B2K`（soft，`cannon:1 miniT:4 curse:5`） | 50 | 94% | 0 | **0** |
| `DR-R3E`（soft，`taunt:1 curse:5 railgun:9 ring:23`） | 48 | 92% | 0 | **0** |
| `PROTW64-X1-SOFT2`（soft，`proto:16 curse:2 railgun:7`） | 31 | 90% | 0 | **0** |
| `PROTW64-ECO3-PPO`（hard，`proto:12 tank:11 curse:2`） | 23 | 43% | 0 | **0** |
| **合计 776 次贴手，全部打在"自己从不天火"的包上** | | | | |

| **B 类：占天火覆盖、落地率 <50% ⇒ 病是贴谁/何时贴**（`METHODOLOGY §153` 已定案停线，**本批不动**） | 被挡/贴手 | 席局闭环 |
|---|---:|---:|
| `FS2-LE26` | 801/1113 | 91% ✓ |
| `LEW64-SOFT-KIT` | 772/968 | 94% ✓ |
| `LES2W64-BEAM-C4-PPO` | 750/913 | 85% ✓ |
| `LES2-PPO-6K` | 724/928 | 83% ✓ |
| `LES2-PROTO-SOFT` | 492/596 | **57% ✗** |
| `LEW64-BEAM-C2-PPO` | 105/152 | **66% ✗** |
| `RING-PPO-P2` | 71/120 | 95% ✓ |
| （`PGW64-FIRE-C3-PPO` 同时落在 A 表：它被挡 102/158，但 Stage 1 天火 0 格 ⇒ 按 A 处置） | 102/158 | **2% ✗** |

- **"贴得少但贴了就爆"是健康形态，不许动**：`RD-PG`（贴 7 / 闭环 83%）`TF2-RD`（13 / 54%）`DG-PG2-SOFT-A3`（14 / 54%）`FS-PPO-6K`。
- **决定性的一条仍然成立**：A 类 9 枚的 Stage 1 天火覆盖**全为 0** ⇒ 砍它们的贴贴不会让 `firestorm` 从 10/36 掉下来一根毛。

> ⇒ **目标（用户 12-04 夜裁定）**：`curse` 覆盖 **24 → 14–17/36**（正好是砍掉 A 类 9 枚的落点：24 − 9 = 15），
> `firestorm` 保持 **≥10**，过 75% 线的枚数 **7 → ≥7（不许掉）**。
> ⚠ 护栏：任何臂都不许把母本**已过 75%** 的 `loopRate` 或**已过 50%** 的 `花/得` 训退步 >10pt——
> "为了瘦身把已闭环的包打死"是这两道唯一会被玩坏的方式；A 队列的 9 枚本来都不在已闭环名单里，所以这条护栏在 A 队列里是**防空转外溢**，不是主要判据。
> ⚠ 口径：引用 `loopRate` 必须一起报 `curseOk` 与 `stickGames`（贴 7 手和贴 1113 手的 90% 不是一个东西）。
> ⚠ 引用旧文档里的"局闭环 ≥30%"一律按**旧尺**读，不许和新数混排一张表（AGENTS §8）。



### 2.3 稀有技能覆盖与"不互斥"组合（`coverage ≥ 1` 的载体枚数，现算）

| 卡 | 载体 | hard/soft | 卡 | 载体 | hard/soft |
|---|---:|---|---|---:|---|
| `proto` | **5** | 2/3 | `taunt` | **5** | **4/1**（soft 缺） |
| `cannon` | **4** | 2/2 | `transfer` | **5** | 2/3 |
| `armor` | **5** | **1/4**（hard 缺） | `mine` | **5** | 3/2 |
| `tank` | **6** | 3/3 | `miniT` | **5** | 2/3 |
| `laserEye` | 7 ✅ | 3/4 | `rod` | 6 | 3/3 |
| `firestorm` | 10 ✅ | 4/6 | `purify`/`mirror`/`dualGun` | 1/1/2 | 不追（roadmap 已定） |
| **`curse` 贴贴** | **24** ⚠**过覆盖** | 9/15 | — 不在 ≥7 目标清单里，且 §2.2 的 A 类证明其中 **9 枚重度使用者（776 次贴手）贴了从不抓引爆** ⇒ **本班唯一要往下压的卡** | | |
| `shift` / `ring` / `bigT` / `railgun` / `holo` | 28 / 29 / 32 / 28 / 20 | — | 不在本轮稀有目标里，仅作共现参照 | | |

**同包共现频次（12 个稀有键两两 = 66 对，23:2x 现算 36 份报告）** —— 这是"不互斥"的**唯一实证依据**
（⚠ 22:4x 版这组数有 bug：我按数组序拼键名、按字母序记账，`firestorm+rod` 被记成 0；现在按字母序统一，下面全部重算过）：

- **已被证明能共存（≥2 枚）**：`curse+firestorm` **10**（**全池最强的一对**：天火载体 10 枚**无一例外**都带贴贴）‖
  `firestorm+laserEye` **7** ‖ `curse+laserEye` **7**（同一批 7 枚）‖ `armor+tank` **4** ‖
  `curse+proto` **4** ‖ `curse+miniT` **4** ‖ `curse+transfer` **4** ‖ `curse+rod` **4** ‖
  `cannon+curse` **3** ‖ `curse+taunt` **3** ‖ `cannon+miniT` **2** ‖ `armor+curse` **2** ‖ `curse+tank` **2** ‖
  `miniT+transfer` **2** ‖ `taunt+transfer` **2** ‖ `rod+transfer` **2** ‖ `firestorm+rod` **2**。
- ⚠ **读出来的形状：`curse` 是共现枢纽，不是竞争者**。它和谁都共存（10 对里 9 对带 `curse`）——
  因为它便宜、每回合都能出。⇒ **"砍贴贴腾出的不是某个键的位，是每回合的出手数"**：判据要看
  "省下的出手有没有真换成目标键的 `uses`"，不能只看 `curse` 覆盖率掉下来就算赢。
- **只共存过 1 枚（= 未验证，不是"互斥"，别当结论用）** 13 对：`proto+tank`(PROTW64-ECO3-PPO) ‖
  `proto+taunt` / `proto+transfer` / `proto+rod` / `rod+taunt`（都是 TFW64-COMBO-PPO）‖ `firestorm+proto` / `laserEye+proto`(LES2-PROTO-SOFT) ‖
  `cannon+mine` ‖ `armor+cannon` ‖ `armor+miniT` ‖ `tank+taunt` ‖ `miniT+taunt` ‖ `mine+rod`。
- **从未共存（36/66 对）**：`proto` 侧 `proto+cannon` `proto+armor` `proto+miniT` `proto+mine` 全空；
  `cannon` 侧除 `miniT/curse/railgun/ring/shift/bigT/armor(1)` 外基本全空；`laserEye` 与 `tank/miniT/taunt/transfer/mine/rod` **六对全空**。
  ⇒ **"不互斥"目前只有上面 ≥2 那批是实证**；C 队列只许从 ≥2 里挑，挑 1 次或 0 次的对必须先单独预注册并说明与 §2.3 的差别。
- **机制上已知互斥/相食**：`proto` 与"零费防御族"争同一个决策位（PILOT 实证：`anchorKlW>0` 下 `proto` 回弹到 0）。
  ⇒ **任何带 `proto` 的臂，母本必须自带 `proto` 先验**（`PROTW64-*` / `TFW64-COMBO-PPO` / `LES2-PROTO-SOFT`），
  零先验底座硬 unlock `proto` 已被 E3 与 PILOT **双证不留**，本班不再试。

---

### 2.4 起点宽度（开臂前必查，本池有一半不合格）

现池 **36 枚里只有 17 枚是 `hid2=64 / 19681`**，**19 枚仍是 `hid2=24`**（18 枚 16561 + `MT-TAC-B2K` 16741 带 tacBias）：
`FS-PPO-6K` `JN-DR` `LES2-PPO-6K` `PG-CN` `RING-PPO-P2` `TN-PPO-P2` `DG-PG2-SOFT-A3` `DR-R3E` `FS2-LE26` `MT-TAC-B2K`
`PUR-DR` `RD-PG` `RGMN-SOFT-A1` `TA-H1-S600` `TF-DEWASTE-A1` `TF2-RD` `TK-FIELD-H2` `TK-TAC-C16` `TM-S5-a40`。
⇒ `requireWidened`（`c18912ce`）会**直接拒**拿这些当母本，所以 A1/A3/B3 三臂必须先 `widen-pack.mjs --hid2=64`（无损）。
⇒ 顺带纠正一个常见误述：**"36 枚池包全是 19681 参数"是错的**（README 的表本来就写 16561/19681 两档，在册账也对）；
验血统那条 `params=19681` 只对**扩容后的新臂**成立，别拿它去判在位的老包。

## 三、训练队列（每条臂预注册；一次一变量；成功即走完整入池链，不等全部训完）

**通用约束（全部臂）**
- 起点一律 `hid2=64`（`requireWidened` 已拦 24 宽，`c18912ce`）。
- **5P 覆盖臂必须显式传 `--arenaShapes`**（均衡 11 格），因为默认是 2P@3、5P 只剩 23.1% 槽位；G0-4 修完后这件事变成可审计而不是靠人记。
- 必传 `--payoffW`（≥0.35）与对应 `--shapeKey`（G0-3 之后这是硬闸，不是建议）。
- `soft` 候选零战功膨胀（不传 `--dmgW/--clearW/--defTax`），Stage 1 胜率锚 **40–47%**；`hard` 候选才允许 `dmgW 0.02–0.04 / clearW 0.03–0.05`，**别再开高 `defTax`**（E4b 实证会练成 2P 专精并洗掉 5P）。
- 第一枚产物落盘立即验血统 `v=92 / arch=S1o / params=19681`（AGENTS §16）。
- `--out` 有默认落点（`scratch/arms/<臂>.bak`），`.bak` 与 `.bak.meta.json` **两半都要断言**。
- **凡"某个键训没掉/长出来"这类归因臂，必须同 seed 同配置再跑一枚裸对照**（12-04 A1 实测：`curse` 从 213 掉到 40
  发生在**没有负压**的裸训里，负压只贡献 40→25；不带对照就会把续训效果记成塑形项的功劳）。
- **`curse` 省下的出手不会自己变成稀有键**：要么接受"只瘦身"，要么同臂显式 `--unlock` + `--payoffW`（那就不是单变量臂）
  ⇒ 队列 A 的"资源让给别的稀有技能"必须拆成两步臂，不许一句话混着报。

### 队列 A · 贴贴瘦身（**用户 12-04 夜裁定：天火够、贴贴过量；不能闭环就把贴贴训没，资源让给别的稀有技能**）

> ⚠ **本队列已开臂并跑出结论，处方要按 [`FINDING-2026-12-04-curse-ablation-a1.md`](FINDING-2026-12-04-curse-ablation-a1.md) 改**：
> ① 贴手下降**主要由"再训一轮"贡献**（`TM-S5-a40` 213→**40**、`TN-PPO-P2` 138→**76**，都是**裸对照**），
> ② `curse:-0.10` 这一档是**低估的剂量**——`-0.05` 在 hard 位甚至**没有压低**（97 > 对照 76），`-0.20` 才降到 49，
> ③ 就算 `-0.20` 也**降不到 0/NA**（仍 49 贴 / 6 格）且**并集 17→15** ⇒ 这不像一枚该入池的臂，
> ④ **省下的出手没有流向稀有键**（流向 `ji/gun/防御`）⇒ "资源让给别的稀有技能"在同臂里必须显式 `--unlock` 才成立。
> ⇒ 下表保留作**预注册原文**（不许事后改判据），但**开臂顺序已改：A 队列停在此，算力挪 B/C**。

**为什么这条是主战场**（§2.2 按 75% 线逐格重算）：`firestorm` 覆盖 **10/36 已达标**，而**占天火覆盖的 10 枚里 8 枚 `loopRate ≥ 57%`**
⇒ **天火这张卡没问题**；问题是 **9 枚"贴手 ≥20 却 Stage 1 天火 0 格"的包**，合计 **776 次贴手贴了从不抓引爆**（`TM-S5-a40` 213 ‖ `PGW64-FIRE-C3-PPO` 158 ‖ `TN-PPO-P2` 138 ‖ 余 6 枚 23–60）。
贴贴是 **24/36 的过覆盖卡，且不在这轮的 ≥7 目标清单里** ⇒ 该往下压的是它。

**选臂规则**：A 母本必须同时满足 ① Stage 1 天火 0 格（砍了不动 firestorm 覆盖）② 贴手 ≥20（否则省不出预算）
③ **本包的卖点键不在 `curse` 上**（`curse:2` 的 `PROTW64-*` 两枚属于"顺手带"，不单开臂）。⇒ **单开 4 臂**：

| 臂 | 母本 | 唯一变量 | 预注册判据 |
|---|---|---|---|
| **A1** | `TM-S5-a40`（soft，贴 **213** / 贴符局 123 / 爆 **0** / `loopRate 0%` / 天火 0 格；卖点 `miniT:3 transfer:22 curse:26 holo:21`） | `--shapeKey=curse:-0.10` **单变量**（不加 unlock、不动其它奖励项） | `curse` 覆盖归 0 **或** `curseOk ≤ 30`；**同时** `Stage 1` 胜率仍落 **40–47%**、`transfer`（本包卖点，22 格）一个不许掉；A2 才允许在这块瘦身后地上开 |
| **A2** | A1 的产物（**只有 A1 过判据才开**） | 只加 `--unlock=<A1 腾出的预算对应的键>` + 必带 `--payoffW` 与对应 `--shapeKey` | 该键 `coverage ≥ 1` **且 `uses ≥ 20`**（§2.3：`curse` 是共现枢纽，砍它省的是**出手数**不是"某个键的位"，所以必须证明省下的出手真换成了目标键的出手）；5P `eval-5p` / Arena B 不退步 >3pt；**2P 两条护栏**（§四.2） |
| **A3** | `TN-PPO-P2`（hard，贴 **138** / 爆 1 / `loopRate 2%` / 天火 0 格；卖点 `taunt:34 holo:29 ring:8`） | 同 A1 的 `curse:-0.10` 单变量 | 同 A1；另：它是 hard 带 `taunt` 4 枚之一，**`taunt` 不许掉**；`hard` 位胜率不许掉 >3pt。<br>⚠ **22:4x 版说它"贴 138 不兑现 + 花/得 0% = 双浪费"是错的**：它得珠只有 **2 颗**，那个 0% 是分母噪声、**读不出**（见 §2.1 的地板），所以本臂**不带珠议题**——珠那账要动就先解决"它压根没在攒珠"这个更前置的事实 |
| **A4** | `PGW64-FIRE-C3-PPO`（soft，贴 **158** / 爆 1 / `loopRate 2%` / 天火 0 格，`cannon:109` = 4 枚 cannon 载体之一） | 同 A1 | 同 A1；**`cannon` 不许掉**；`空爆 ≤ 1/局`（砍贴贴会让它仅剩的 1 次引爆失去弹药 ⇒ 宁可一起归零，也不许留"空爆"） |
| **A5（顺手，不单开臂）** | 余下 5 枚 A 类：`TF-DEWASTE-A1(60)` `TMW64-CHAIN-B2-PPO(55)` `MT-TAC-B2K(50)` `DR-R3E(48)` + 轻贴的 `PROTW64-X1-SOFT2(31)` `PROTW64-ECO3-PPO(23)` | 只在它们各自作为覆盖臂（B/C 队列）的母本时，把 `curse:-0.10` 作为**该臂的既定项**带上 | 池级目标：`curse` 覆盖 **24 → 14–17/36**，且 `firestorm` 保持 **≥10**、过 75% 线的 **≥7 枚不许掉**（该砍的 9 枚天火覆盖本来就是 0，所以这两件事不冲突） |

**为什么不砍 laserEye 那 7 枚**（这版最容易做错的地方）：`FS-PPO-6K` `LES2-PPO-6K` `LES2W64-BEAM-C4-PPO` `FS2-LE26` `LEW64-SOFT-KIT` 五枚**已过 75% 线**，
它们贴 152–1113 手是为了当天火弹药，砍贴 = 直接打死 5 枚闭环 + 动摇 10 枚天火覆盖；另两枚 `LES2-PROTO-SOFT`(57%) `LEW64-BEAM-C2-PPO`(66%)
的病是**落地率 17%/31%**（贴谁/何时贴），而 `METHODOLOGY §153` 的 `LE-SURG` A1–A4 已经用四档镜像对照定案"这条线停"——
**动它 = 重证已有结论（AGENTS §15）**。所以 B 类 8 枚（被挡 3817 次）本班**全部不动、只记录**。

**为什么这个工具是安全的**（已读代码，不是推测）：`ppo-worker.mjs:448-460` 对负向 `curse` 键**显式豁免"本局最后一次成功天火之前"的贴贴**
（`if (it.key === R.SK.CURSE && it.w < 0 && !it.curseMode && i < lastFireIdx) continue;`）⇒ **它只罚没兑现的贴贴，不会把过线的 7 枚打坏**。
`curse#blocked` / `curse#landed` 两个条件模式也在解析表里（`:99`），若纯负值过猛可退一步用 `curse#blocked:-0.10`（只罚被挡下的贴贴）。
⚠ 但这条豁免只在"本局爆过"时才生效——**A 类 9 枚本来就几乎不爆，所以豁免对它们几乎不触发**，这正是我们想要的效果；
反过来，若某臂把 `curseOk` 打到 0 而 `firestorm` 覆盖也掉了，说明罚过头，回滚。

**不许做的替代方案**：不要用"删卡/禁用 `curse`"来瘦身（那是改规则，且会把 §2.2 那 7 枚已闭环的包一起打死）；
不要为了凑 `curse=0` 用高 `defTax`（E4b 实证会洗掉 5P）。

⚠ **A 队列不许碰蒸馏**：`HANDOFF-2026-12-03-proto-teacher.md` 与 §153/§154 已证蒸馏长不出新键道；`packNoCurse` / `packBeadSpend` 两类条件教师 11-30 已全败（memory 在册：C/E 系列别再重跑同族加档）。
⚠ 若某臂选择**反过来把天火装上**（而不是砍贴贴）：那是另一条处方，必须先回答"为什么这枚包该同时带 `curse` 与 `firestorm` 两键"——
`firestorm` 已 10/36 达标，**再加天火载体不在本轮目标里**，所以默认走瘦身。

### 队列 B · 珠闭环尾部（治 §2.1 那 **8 枚真囤积户**，按废珠绝对量排序，不是按比率）

> ⚠ **本队列的前提已被实测否掉，处方见 [`FINDING-2026-12-05-bead-loop-b1.md`](FINDING-2026-12-05-bead-loop-b1.md)**：
> ① 全池只有**电磁炮（花 1 电珠）与激光眼（花 1 爆珠）**两张卡会花珠 ⇒ 未过线的 19 枚**全在电珠侧**，
> 而**爆珠侧的 7 枚花/得已是 98–99%**（这条线是好的）；
> ② `--beadSpendW=0.04` 实测**发奖 4 次 / 6000 局**（`beadSpendBonus=4`）——奖励只在"已经花珠"的事件上发放，
> 而 `probe-seq-opportunity` 量到该包 **机会 0.01/局、出不起 14/15** ⇒ 失败类型是"**充了但下一回合买不起**"，
> 不是"不肯花"。同 seed 裸对照同样花 0 颗，`--shapeKey=railgun:+0.10` 也只让电磁炮打出 **3 次 / 6000 局**；
> ③ 11-30 在册账早有 `packBeadSpend` 降废全败 ⇒ **再开 `beadSpendW` 臂 = 重证（AGENTS §15）**。
> ⇒ **改判：珠闭环要推进得动经济配方**（`--ecoMix/--ecoPreset`、`--penDeadElec` 罚"低ジ还蓄电珠"），
> 且必须先各自预注册再开。**下表作废，只留作预注册原文。**

| 臂 | 母本（废珠 = 得−花） | 唯一变量 | 预注册判据 |
|---|---|---|---|
| **B1** | `PGCNW64-FIRE-C1-PPO`（**1% = 1/177，废 175**；`cannon:109` = 4 枚 cannon 载体之一） | ~~`--beadSpendW`~~ **已跑：`0.04` 发奖 4 次、`railgun:+0.10` 发奖 3 次，两档均 0 格 → 拒** | ~~`花/得 ≥ 0.50` 且 `废/得 ≤ 0.50`~~ ⇒ 实测 3% / 2%，机制判死（见上） |
| **B2** | `RGMNW64-MINE3-PPO`（**9% = 27/296，废 245**，`mine` 5 枚载体之一） | 同 B1 的 `beadSpendW`，**不加 unlock** | 同 B1；另：`mine` 的 `2P/3P << 5P/8P` 抽检必须仍然成立（`alive>=4` 铁律） |
| **B3** | `DR-R3E`（soft，**21% = 74/345，废 267**；`ring:23 bigT:16 railgun:9`） | 同 B1 | 同 B1；soft 位胜率仍须落 **40–47%**，`ring/bigT` 不许掉 |
| **B4（余量够才开）** | `RGMNW64-SOFT-KIT`（16%，废 149）/ `DG-PG2-ECO-A6`（16%，废 134） | 同 B1 | 同 B1；soft 那枚胜率仍须落 40–47% |
| **⏸ 不开** | `JN-DR`（hard，**废 339 = 全池最大**） | — | ⚠ 它同时是 **2P 护栏的参照母本**（E2 = `JN-DR-w64`）且在 hard 带前列；换它会动 `fixtures` 表序 ⇒ 按 `champion-map/data/fixtures.tsv` 对账 + 全池 `seatKill` 重算才允许动。**列为白班裁定，不在通宵班顺手做**（AGENTS §10 在册夹具）。 |

⚠ **`JN-DR` 顺带从 B 名单里剔除**：它 `railgun` 12 格、兑现率 **91%**（paid 68 / uses 75）——病是**得珠 445 相对出手太多**
（"蓄得太勤"），不是"不肯花"。同一个 `beadSpendW` 治不了两种病；真要动它，动的是 `--penDeadElec` 那一侧。

⚠ **B 队列的历史风险必须写在臂计划里**（AGENTS §15）：§148.9 记过 11-16 那次 `beadSpendW=0.08 + klModes=standard` 的 PG 臂 selftest 红、按预注册回滚。
**但那次配置今天已经不可表达**（`standard` 模式已于 12-03 删除，`klModes` 里没有它了），所以 B 不是重证——
差异点要在开臂前一行字写清：**"上次是 PG + 已删的 `klModes=standard`；这次是 PPO + 无 `klModes`"**。写不出这句就不许开。
另记：`packBeadSpend` 蒸馏教师 11-30 已"降废全败"（memory 在册）⇒ **B 队列只走 PPO，不走蒸馏**。

### 队列 C · 不互斥多稀有技能覆盖（**池级主战场**：`proto 5 / cannon 4 / armor 5 / taunt 5 / transfer 5 / miniT 5 / mine 5` 全部低于 `≥7`）

按 §2.3 的**共现实证**挑组合，不挑"想要的组合"：

| 臂 | 组合 | 为什么是这一组（实证） | 母本要求 |
|---|---|---|---|
| **C1** | `armor + tank` | 已共存 **4 枚**（全池第二强的一对），且 `armor` 的 hard 侧只有 1 枚（`TAR9W64-FIX` 独苗） | hard 位母本；E3 已证 `armor` 靠 `payoffW` 的真实格挡反馈 + `heavyFire/meleeTempo` 极易留存（`armor:90`）⇒ **C1 只做 armor/tank，不带 proto** |
| **C2** | `taunt + transfer` | 已共存 **2 枚**，且 `HANDOFF-2026-12-03-taunt-strategy.md` 已把连招经济写清（`taunt(2)+transfer(2)=4 EP`）；`taunt` 的 **soft 侧只有 1 枚** | soft 位母本（零战功膨胀）；`unlockProb` 控制在 0.12–0.15（PILOT 实证：预算分散会饿死低频卡） |
| **C3** | `firestorm + laserEye`（补 laserEye 第 8/9 枚） | 已共存 **7 枚** = 全池最强、机制上最不互斥的一对（`FS-PPO-6K` `LES2-PPO-6K` `LES2W64-BEAM-C4-PPO` `FS2-LE26` `LES2-PROTO-SOFT` `LEW64-BEAM-C2-PPO` `LEW64-SOFT-KIT`） | 已有 `laserEye` 的母本延伸；**`boomGained/boomSpent` 必须与 §2.1 一起看**（激光眼吃爆珠 ⇒ 这一臂同时是珠闭环的顺风车） |
| **C4** | `proto` 第 6/7 枚 | **只许从自带 `proto` 先验的母本起**（`PROTW64-ECO3-PPO` / `TFW64-COMBO-PPO` / `LES2-PROTO-SOFT`），配 `proto#threat:0.14,proto#quiet:-0.08` | ⚠ 与 §153/§154 的负结果差异点必须先写一句；`ecoMix` 控制在 **0.50–0.60**（PILOT 实证 0.75 太高 + `场B` 继承 0.09） |

**明确不开**：`purify` / `mirror` / `dualGun` 扩覆盖（roadmap 已定不追）；零 `proto` 底子硬训 `proto`（E3 与 PILOT **双证不留**）；TFW 线继续叠（E4/E4b 已叫停）；任何 2P 专科臂（用户裁定不立项）；
**未验证组合**（`proto+tank`、`proto+taunt`、`proto+transfer`、`proto+rod`、`mine+rod`、`tank+taunt` 等只共存过 1 次的对）——"只共存 1 次"是**未验证**，不是"已证互斥"，要试必须先单独预注册并说明与 §2.3 那 7 枚共存证据的差别。

**明确不开**：`purify` / `mirror` / `dualGun` 扩覆盖（roadmap 已定不追）；零 `proto` 底子硬训 `proto`（双证不留）；TFW 线继续叠（E4/E4b 已叫停）；任何 2P 专科臂（用户裁定不立项）。

---

## 四、2P 护栏（不建专用带，只保证"不太拉胯"）

依据：矩阵判定 **hard 1/16、soft 2/20 全过**，失败集中在 `reflectmix`(10/16) / `defreflectgun`(8/16) / `beadburst`(8/16) / `guardgun`(6/16)；
E1 证明"只加 2P 配额 + 错底座"会把 2P 替身阶梯**练到序反**；E2 证明"扩容 + 配额"能 20/20 且 5P 不回退。

1. **不把 2P 考卷当入池硬闸**（否则 33/36 被拒，池缩到 3 枚）。它进**记录列**，与 `Arena B` 同格并列。
2. **每条臂加两条相对护栏**（相对母本，不是绝对门）：
   - `2P 考卷（20 基准 × 40 局）平均` 退步 **≤ 5pt**，且 `min ≥ 30%`（绝对地板：E1 的 min 是 20%、EQ-S4-E9 起点是 2.5%，地板 30% 能同时拦住这两种）；
   - `2P 替身阶梯 hard`（`--n=2 --mode=multi --pack=<臂>`，4 seed×1000）**不得高于母本**（越高 = 替身赢得越多 = AI 越弱）。
   ⇒ 这两条正是 E1 翻车被抓出来的那两把尺，直接复用，不新造。
3. **默认 `2:multi@3` 保留**（它是 E2/E4b 里"2P 不拉胯"的来源），但按 G0-1/G0-4 变成可审计；撤回与否等 5P 补齐后一并提案。
4. ~~**注册 `defreflectgun` 进 `OPP_SPECS`**~~ ⇒ **本条是假缺口，00:2x 现查后删掉**。
   2P 考卷的基准名册住在 [`tools/p2-baselines.mjs`](../../tools/p2-baselines.mjs) 的 `P2_FNAME`（**不是** 我原写的 `tools/opp-pool.mjs:74`——**该文件不存在**），
   而四个热点**全都已经在册**：`reflectmix` ‖ `defreflectgun`（`:22`）‖ `guardgun`（`:21`）‖ `beadburst`（`:31`，v1.5.129 特意**只追加表尾**以保 `20260207 + i*977` 逐位不变）。
   `js/train/evo.js:329/413` 也早已把 `defreflectgun` 当带权 specialist（w=1.8）用；
   真正**不在**默认池的是 `OPP_DEFAULT`（`ship-promote.mjs:335` 冻结的 9 名：`random/balanced/aggro/defend/wall/antidef/breakdef/mix/farmer`）
   —— 而那里"不进默认基线"是**在册规矩**（门腿明写"新增 specialist 只许追加尾部，不许挤进默认基线"），不是漏配。
   ⇒ **本项无需动作**。教训按 `grep-miss-is-not-absence` 记账：我拿一个凭上下文记出来的路径判了"这能力不知在哪"。
5. 若某臂同时满足"5P 覆盖净增"与"2P 两条护栏" ⇒ 优先它入池；若只满足 5P 而 2P 掉到地板下 ⇒ 不入池（这是"不太拉胯"的落地形式）。

---

## 五、验收、成本与续班余量

**每臂的快筛顺序（先便宜后贵，30 秒闸在前）**
1. 验血统（`v=92/S1o/19681`）→ 2. Stage 1 覆盖写到 `scratch/arms/sr-check`（不污染在册目录）→
3. `eval-5p 40 局` + `exam-4n --exam=B --dose=page` → 4. **2P 两条护栏**（§四.2）→ 5. 全过才走完整链：
`promote --dry`（0 阻断，盯 `场B`/`G4`/`G5`）→ `probe-human-seat`（`90210/90211` `seatKill=0`）→ `measure-point --bake` →
`pool-add`（**1 换 1 锁 36 枚**）→ `build-pool-bundle --split` → `pool-skill-report --stage=1/2` + `--bake` →
`probe-diff-ladder`（`multi|long` 各 1500g + 2P 8 seed）→ `gate-all --auto` → `knobs.mjs --check` → `pool-add --audit`。

**成本实测参考**（今天量到的）：PPO 一臂 6000 局 / 8 workers ≈ **64–85 秒**；36 枚 × 20 基准 × 40 局的 2P 矩阵 ≈ **20 分钟**；
三族阶梯复测（5P 两模式 1500g + 2P 8 seed 1000g）≈ **2 分钟**。⇒ **贵的是 `promote` 全套（约 3 分钟/枚）与入池后的重烘**，不是训练本身。

**余量**：按约 **2× 工作量**排。臂清单 = **A1→A2、A3、A4、A5（随臂带）** + **B1–B3（B4 余量够才开）+ `DR-R3E` 的 A5 续腿** + **C1–C4**，共 **10 条可开臂 + 2 条链式后续**；
加 G0 七项与每臂入池链，按"一臂训 90s + 快筛 3 分钟 + 入池链 8 分钟"估，**全部走完约 3–4 小时**，通宵窗口有余量；
**若时间不够，砍的顺序从尾部开始**：先停 C3/C4（覆盖冲刺），**不要停 A 队列**（瘦身是本轮方向性裁定，且 A2 的产出直接给 C 队列腾预算）。
**计划跑完 ≠ 收工**：跑完后要更新 `LIVE-LINES.md`、本文件 §六、`CHANGELOG.md`（新入 `.bak` 必须点名，`D82`），并留 STATUS。

**并发**：后台一层（不要套两层）；臂之间串行跑（`workers=8` 已吃满核），入池链串行。

---

## 六、DONE / DOING / NEXT（交班时更新，别靠回忆）

```
DONE  · 23:2x 口径修正（用户裁定 50%/75%）：`tools/audit-lib.mjs` 新增单一来源常数
        `BEAD_LOOP_MIN_SPENT=0.50` / `FS_LOOP_MIN_RATE=0.75` / `CURSE_LAND_WARN=0.50`，
        第 6/7 道判定、`promote-champion` 摘要、`champion-gate` L3「火」行、`skill-report.html` 绿线、
        `firestorm-closure` 的 `LAND_BAD` **五处全部改吃同一份**（AGENTS §1，此前 0.20/0.30/0.50/0.75 各写各的）。
        记录文案现在自带线值（"≥75%"）；`ship-promote` 那条钉整句源码的字面量腿换成**常数名 + 值钉 + 边界行为钉**
        （0.49→false / 0.50→true、0.74→false / 0.75→true、贴 0 → NA），实测 `--part=ship-promote` **19/19**。
        重算账：`evidence-2026-12-04-closure-recalc/{recalc.mjs,closure-recalc.tsv}`（36 枚 × fp `2c3a6ca8`）。
DONE  · 23:5x **G0-1…G0-4 完成**（CHANGELOG 第六批）：`ppo-train` 新增 `SNAP_KEYS`(23 根) + `trainConfig()`，
        `.bak` META 与 `.meta.json` **两处共用**（原是手抄第二遍，漏 `arenaShapes/shapeKey/dmgW/clearW/defTax/ecoPreset`）；
        记录层 `|| undefined` 清零（0 写 0、缺写 null）；meta 落 `arenaShapesResolved/arenaSlots/arenaShare`
        ⇒ 默认实测 `n2 38.5% n3 23.1% n5 23.1% n8 7.7% n10 7.7%`（13 槽，与经验总结的数逐字对上，从今可只读产物复核）；
        新增 `requirePayoff`（`--unlock` 必须带剂量 + 归因，`--allowNoPayoff=1` 才放行）。
        **两条新证据**：① `--unlockProb` 默认 0 ⇒ `--unlock=cannon` 是**逐位无效旗标**（同 seed 对照 wid 均 `0beb7e660b9796c8`）；
        ② `requireWidened`（`c18912ce`）此前**全仓零覆盖** ⇒ selftest2 新增 **T20**（37→38 条）钉两道闸 + 记录契约，
        两个摘腿变异都验过牙（摘 `clearW` ⇒ 红并点名；`requirePayoff` 恒 0 ⇒ 红）。
        §17 手术中性：HEAD 基线 vs 改后同 seed 双跑 **wid 逐位相同**。`train.mjs --selftest` 全绿 ‖ `knobs --check` 暗键 0。
        ⚠ 订正 G0-3 的处方写法：`--unlock` **不支持** `key@0.18` 行内概率（`resolveSk` 只认技能键会当场抛），
        剂量一律走 `--unlockProb`；HANDOFF 里 `--unlock=proto,cannon,tank@0.18` 是散文简写，照抄会崩。
DOING · **A 队列开臂中**：A1 段（`TM-S5-a40` soft）已跑三档 + 同 seed 裸训对照 ⇒ **见
        [`FINDING-2026-12-04-curse-ablation-a1.md`](FINDING-2026-12-04-curse-ablation-a1.md)**。
        **三条改到计划里的结论**：
        ① **裸 PPO 续训就够瘦身**：无负压时贴手 213 → **40**、`curse` 26 格 → 4 格；负压净贡献只有 40 → 23~25，
        且 `-0.05` 与 `-0.10` 的差落在噪声里 ⇒ **`--shapeKey=curse:-w` 不是瘦身开关，"再训一轮"才是**。
        ② **拦路石是强度带不是覆盖率**：44.33% → **50.42%** 这一跳在没有负压时就发生（越 soft 锚 40–47%）
        ⇒ soft 位 A 类**不能裸续训瘦身**，必须同时锁强度（短训 2000 局 或 抬 `anchorKlW` 到 0.06 + `anchorBuf` 600，各自预注册）。
        ③ **省下的出手不会自己流向稀有键**：A1 的余量被 `gun/reflect/ji` 接走，`miniT` 3→2、`holo` 21→6、珠 63%→33%
        ⇒ 印证 §2.3 新加的"`curse` 是共现枢纽，省的是出手数"；**瘦身臂要拿到稀有键，必须同臂显式 `--unlock`+`--payoffW`**，
        但那就不再是单变量臂 ⇒ A 队列拆成"瘦身腿（锁带）"与"接预算腿（显式 unlock）"两步，别指望一笔两用。
        另：`shapeHits` 已落进 `.meta.json`（本夜补），所以"负压到底咬没咬到"从今可只读产物证明
        （A1 实测 `shapeHits={curse:631}`、A1b `{curse:469}`、裸训 `{}`）。
        ⚠ 顺手记下：现役池 **19/36 枚仍是 `hid2=24`**（见 §2.4），A1/A3/B3 都得先 `widen-pack`（无损，实测 `max|Δlogit|=0.00e+0`）。
        在跑：~~A3~~ **A3/A3b 已回**（hard 位）：裸对照 76 贴、`-0.05`→**97（比对照还高）**、`-0.20`→**49**、并集 17→15
        ⇒ **预注册的 `-0.10` 是低估剂量，且大剂量也降不到 0/NA**；结论与四档表在 FINDING §五。
        **A 队列到此为止**（算力按 §五 的砍序挪走）。
DONE  · 00:2x **B 队列的处方判死**（[`FINDING-2026-12-05-bead-loop-b1.md`](FINDING-2026-12-05-bead-loop-b1.md)）：
        全池**只有电磁炮花 1 电珠、激光眼首放花 1 爆珠**两个出口 ⇒ 未过线的 19 枚全在**电珠侧**，
        而**爆珠侧那 7 枚（= 7 枚激光眼载体）花/得已经 98–99%**——那条线本来就是好的。B1 三档实测（同 seed 1204）：
        裸对照 花 0 ‖ `beadSpendW=0.04` **发奖 4 次 / 6000 局**、花 1 ‖ `railgun:+0.10` **发奖 3 次**、花 1、`railgun` 仍 0 格。
        `probe-seq-opportunity` 给出定性与数：**机会 0.01/局、出不起 14/15** ⇒ 失败类型是"**充了但下一回合买不起**"
        （电磁炮要 2ジ+1 珠，ジ被 `cannon:16`/`mine:36` 吃光），不是"不肯花"；该工具自己的边界注就说这种"**要改配方不是改口径**"。
        ⇒ **B 队列原样不开第二臂**（11-30 在册 `packBeadSpend` 降废全败是同一课，AGENTS §15 不许重证）。
        **顺手抓到一个假读数并修掉**：`beadSpent/beadExp` 原先只在 `lamExp>0` 分支里累加 ⇒ 默认配置的 meta 写"花珠 0"，
        而同一枚产物的新列 `beadSpendEvents=4` —— **0 是仪器瞎，不是包没花**（`pg-train` 这种情况写 `null`，`ppo-train` 写 `0`）。
        按 §8 加新列 `beadSpendEvents / beadExpireEvents / beadSpendBonus`（最后一列直接答"这旋钮发过几次奖"），老键语义不动；
        改前后同命令复跑 **wid 逐位相同 `fa41a6d8afd7e142`** ⇒ §17 那句"中性"是跑出来的。
        另：`JN-DR`（废 339 最大）从 B 名单剔除——它 `railgun` 12 格、兑现率 **91%**，病是"得珠 445 相对出手 75 太多"
        = **蓄得太勤**，与"不肯花"两种病，同一个旋钮治不了。要再推珠闭环，动的是 `--ecoMix / --ecoPreset / --penDeadElec`（经济面）。
DONE  · 00:4x **C1 也回，三队列合起来撞到同一堵墙**（[`FINDING-2026-12-05-arm-breadth-c1.md`](FINDING-2026-12-05-arm-breadth-c1.md)）：
        `PROTW64-ECO3-PPO` + `--unlock=armor --unlockProb=0.16 --payoffW=0.42` ⇒ 训练期 armor **归因 49 次**，
        但 Stage 1 **0 格 / 0 次** ⇒ **`--unlock` 只改探索期分布，不改收敛后的策略**（与 E3/PILOT 的 proto 形状同型，
        这次换了键所以不是 proto 专属）。裸对照更关键：**`proto` 从 12 格 / 81 次 → 0 格 / 11 次**——
        **现役池成员的稀有键会被"无 payoff 的续训"自己洗掉**；带 payoff 那枚反而 12→**14 格 / 125 次**。
        ⇒ 本批唯一净正向机制结论：**`payoffW` 买的是"老键不被冲掉"，不是"新键学得会"**。
        `tank` 纵深 11→18 格成立但**不改覆盖枚数**（母本本来就是载体）⇒ **C1 不入池**。
        **合账**：A（先验厚的键能被改变）/ B（`railgun` 零先验 ⇒ 花珠发奖 4 次）/ C（`armor` 零先验 ⇒ 0 格）
        ⇒ **"从零先验长出新稀有键"这条路被三批独立否掉**；而 ≥7/≥10 枚的覆盖目标要的正是这个动作
        （armor 真实分布：`TA-H1` 101 / `TK-TAC` 100 / `TAR9W64-FIX` 89 且**只有它是 hard**，E3 那枚 90 但 win 47.17% 换不上 hard 槽；
        E3 换自己母本 `TK-TAC-C16` 也不划算：armor **100→90 退步**）。
        ⇒ **训练臂到此停止**，剩两件是裁定不是算力：① 覆盖目标改口径（枚数 → 深度/可得性）还是先造新载体；
        ② 是否把"续训必须带 `payoffW`"升成入口闸（它会挡掉现在的默认裸训路径 ⇒ 不擅自动，留给点名）。
DONE  · 23:4x **G0-5 完成，但比计划少挪一枚**（先对账 `champion-map/data/registry.tsv` 才动，AGENTS §24）：
        `E3-ARMOR-TK64.json` / `E4-PROTO-TFW64.json` ⇒ 挪 `docs/research/evidence-2026-12-04-arms/`（registry 0 命中，是被拒废臂）。
        ⚠ **`2PQUOTA-E2-JN-w64.json` 留档不动**：registry 第 1113 行 `status=active`、`scratch/arms/2PQUOTA-E2-JN-w64.bak`，
        且被 `data/{batches,display,arenaB-conditions-1118*,exam4n-arena*,build/*}.tsv` 引用 —— 它是 E2 的 **map 节点**（用户裁定"2P 不立项，E2 留作 research/map 节点"）。
        ⇒ **在册目录里有一枚非池报告是设计内的**，不是脏数据；`skill-report/` 现 37 = 池 36 + E2 节点。
        重烘：`skill-report.html` 差异**只有烘焙时间戳**（长度 663,486 逐字相同、首差在 `stamp">烘焙`）
        ⇒ 第五批把绿线换成常数是**视图中性**的，这一句是比出来的不是断言。
        `firestorm-closure-1124.tsv` 34 行 → **36 行**（原表停在 11-29 的 34 枚池、还列着已退役 `TF-DR`），
        顺带印出 A 类的真成因：**16 枚"有机会不抓手"**（机会 ≥10 ∧ 抓手率 <30%），A 类 9 枚全在里面。
NEXT  · ~~第一批（记录层）~~ **已完成（见 DONE 23:5x）**
NEXT  · ~~第二批（卫生 G0-5/G0-6）~~ **已完成**（见上两条 DONE；G0-5 少挪一枚的理由也在上）
NEXT  · ~~第三批（瘦身主线 A1→A2/A3/A4/A5）~~ **已跑并收口**（A1/A1b/A3/A3b + 裸对照，见 DONE 与 FINDING-2026-12-04-curse-ablation-a1）
NEXT  · ~~第四批（珠尾部 B1–B4）~~ **前提判死**（`beadSpendW` 发奖 4 次 / 6000 局；见 FINDING-2026-12-05-bead-loop-b1）
NEXT  · ~~第五批（覆盖冲刺 C1–C4）~~ **C1 已跑并拒**（`armor` 49 次归因 → 0 格；裸对照把 `proto` 洗到 0 而 payoff 那枚 12→14）
        ⇒ **C2–C4 不再开**：C 队列的假设（unlock 能把零先验键教进包）已被 C1 否证，再跑就是重证（AGENTS §15）。
NEXT  · **白班两裁**：① 覆盖目标改口径（`≥7/≥10 枚` → 每键深度 / 带内可得性）还是先造新载体（coldstart 起带 armor/proto 主键的包）；
        ② 要不要把"以在册池成员为 `--up` 的续训必须带 `payoffW`"升成入口闸——它会挡掉现在的默认裸训路径，属于改规矩不是补洞，不擅自加。
NEXT  · A5 不单开臂，随各覆盖臂带做；每臂过筛即走完整入池链，不等全部训完
```

**失忆日志规矩**：每块做完立刻写 DONE 带**实测数字与耗时**（不是"已完成"）；失败臂写 FINDING 并标"停止条件命中在哪一条"；
任何"我以为默认是 X"的陈述，必须先只读 meta 证明（G0-1/G0-4 没修好之前，这类陈述一律不可信）。
