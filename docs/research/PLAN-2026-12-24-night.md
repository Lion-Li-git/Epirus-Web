# PLAN · 12-24 夜班（21:0x → 12-25 07:00）

> 交接依据：`FINDING-2026-12-24-lead-audit-hardening.md`（换池审计的纠偏）‖ `FINDING-2026-12-24-antiring-minit-cannon-and-bead-loop.md`（4 波 21 臂 + 三条规律）‖ `FINDING-2026-12-24-family-paradigm-reclassify.md` / `-family-short-labels.md`（地图侧）‖ 12-21 我的 `HANDOFF-2026-12-21-night-qoder.md` §七
> 用户长期口径（在册）：池 **20–30 枚且难易两带数量接近** ‖ 覆盖**按带各算**且**不许纯覆盖**（要有效票）‖ **强度不是入池必要条件** ‖ 主目标 **多样性**（12-16 裁定）‖ 例外通道逐枚点名（AGENTS §25）

## 〇、基线（22:2x 现读，不是抄来的）

| 项 | 现值 |
|---|---|
| HEAD / 远端 | 写计划时 `05ad5434` **本地领先 `origin/main` 6 笔**（最后一条 CI 是 `062c513e` 12-24 20:30）⇒ 已随 `75c2b2c3` 推送并 CI 双绿，见 §一.1 |
| 版本 / 戳 | `程序 v2.4.14` ‖ `epirus294` ‖ 规则指纹 `7da4f9a6` ‖ 夹具 `fx-pool1224a`（`real-opponents = AR15F, AR2, CMBS, D1221-CMN2, AR13F`） |
| 池 | **26 枚 = hard 13 / soft 13**；`--audit bad=[]`；`invited=1` 一枚 `V3-HL-P18HP-s7`（`promote=block`，用户 20:20 授权陪练） |
| 全池覆盖（同口径 `gap-lib`） | **OK 39 ‖ 缺口 43**（hard OK 18 / short 28 ‖ soft OK 21 / short 15）；对 `v2.4.12` 是 **ΔOK −2 ‖ Δshort +6**（趋势：38/41 → 41/37 → 40/40 → 39/43） |
| 分带（我 12-21 那把 6 粒聚合 `shortR`） | hard `0.356 – 1.005` ‖ soft `−0.294 – 0.404` ⇒ 接缝只剩 0.05 宽，跨带倒挂 4 枚（`D1M1F .404`、`EFF3 .395` 在 soft；`CMN2 .375`、`CMBS .356` 在 hard） |
| 难度阶梯 | 16/16 相邻对正序且 **≥10.01σ**（全仓最宽纪录，上版 5.33σ） |
| 定向腿（对未推送的 HEAD 现跑） | ship-pool 1/1 ‖ ui-contract 9/9 ‖ meta-repo 12/12 ‖ meta-lint 3/3 ‖ probe-instruments 28/28 ‖ ship-feas 8/8 ‖ ship-promote 17/17 |

## 一、P0：先把已经做完的东西变成可依赖的状态（不开新实验，约 30–40 分钟）

1. **推送那 6 笔并盯 CI**（`7cb961b4` 审计纠偏+覆盖闸、`cd56b76b`/`3ab9ac34` 批处理提速、`4fc479f8` mx 回填、`2610b691`/`05ad5434` fam 重整与标签）。
   理由：这批含**门禁与池工具改动**，一次 CI 都没跑过；且只存在这台机器上。推之前逐笔 `git show --stat` 数文件（防 12-21 的 `git add` 整条中止事故），推后挂监视器等 `gates` 结论，不前台轮询。
   > ✅ **本项已于 22:2x 闭合**：随计划提交 `75c2b2c3` 一起快进推送（`main` 与 `origin/main` 已同步），CI 两条工作流对含这批内容的树都出结论 —— **`gates` success ‖ `pages` success**（12-24 14:26 UTC）。即那 6 笔此前未经 CI 的池工具/门禁/地图改动，现已验证通过。
2. **文档漂移同笔补**：`tools/pool-batch-swap.mjs` / `tools/pool-ladder-batch.mjs` 是现行入池链的统一入口，但 [AGENTS.md §27](../../AGENTS.md) 与 [POOL-CONTRACT 附录「入池收口必跑清单」（12-20 定）](../POOL-CONTRACT.md) 还写着手工清单。补一行"手工链已由 `pool-batch-swap` 编码，⑦b 覆盖不退化 + ⑧ 对账内含"，并把 `--allow-coverage-drop` 归到 §25 那类逐项点名通道里说清。
3. **未跟踪的 `ANALYSIS-2026-12-23-post-v2410-next-training.md` 定处置**：它基线是「池 28 枚 / `v2.4.10` / `fx-pool1223a`」，与现行差两代夹具。要么 `git add` 并在标题写死"过期基线，只作路线史"，要么挪进 `docs/research/archive/2026-12-24-superseded/`。**不留悬空引用**（AGENTS §19）。

## 二、今晚的靶子：覆盖缺口表（现读，按"离达标多远 × 路线状态"排）

| 优先级 | 格（带:键 现值/需） | 性质 | 已知路线状态 |
|---|---|---|---|
| **A1** | **`hard:purify 0/13 会用`（需 1）** | **全带零载体** | 只能注入面：教师用盘上**实存**的 purify 血统件（`docs/artifacts/nov21-purify-dsp0.bak` 等；注：`DAY1119-PURIFY-T2B.bak` 盘上不存在 `MISS`），走 **`supfit-gd`**（`--rareOnly=purify --teacher2=pack:<载体> --teacher2keys=purify --rareFrac`） |
| **A2** | **`soft:mirror 0/13 会用`（需 1）** | **全带零载体** | 注入面；教师用盘上 **v2 原件 `docs/artifacts/V2-DG-MIR4-PPO.bak`**（已退役的 `V3-V2-DG-MIR4` 迁移后 `mirror 22→0`，不能直接回炉拿票），走 **`supfit-gd`** `--teacher2=pack:docs/artifacts/V2-DG-MIR4-PPO.bak --teacher2keys=mirror` |
| A3 | `soft:purify 会用 1 有效 0`（需 1） | 有载体但**不兑现** | 那枚是 `V3-DIV-LEW-P1` 血统；12-22 的 purify 规则换代（`7da4f9a6`）后旧塑形失配 ⇒ 用 `purify-shape-lib.mjs` 对齐后的剂量重注，别再跑 12-22 那批 A/B |
| A4 | `soft:dualGun 会用 1 有效 0`（需 1） | 同上 | 低频键，注入面；`PFSP-B1-DUAL` 血统在册可当教师 |
| B1 | `hard:{holo,laserEye,mine,miniT,taunt,transfer} 1/13`（需 4）、`hard:cannon 2/13` | hard T3 整片差 3 | **大部分已判负**：`mine` 四条路试尽（§十）、`laserEye` 冷启动 T1–T3 全负、后验 credit §161 判死 ⇒ 今晚只做"最便宜的一格"，见 §三 Wave B |
| B2 | `soft:{mine,miniT} 2/13`、`soft:holo 1/13`、`soft:cannon 3/13`、`soft:firestorm 3/13` | 差 1–2 的贴线格 | **先只读预演**（`roster-whatif`）：这些格只要 +1~2，靠换一枚回血件比训练便宜 |
| C1 | `hard:T2 bigT 4/7、railgun 5/7、tank 6/7` | T2 贴线 | 门槛随带大小自动算（`T1=⌈2n/3⌉=9 ‖ T2=⌈n/2⌉=7 ‖ T3=⌈n/4⌉=4 ‖ T4=1`，n=13）⇒ 加枚数会把线抬高，别为贴线格单开臂 |

> ⚠ **今晚的选靶硬约束（新）**：`pool-batch-swap` ⑦b 已把「全池 OK 不得下降」变成默认闸。任何换人在动手前必须先出 **ΔOK 预演数**，同时看清三件事：① 相对 `v2.4.12`（28 枚 `14/14`）→ `v2.4.13`（27 枚 `13/14`）→ `v2.4.14`（26 枚 `13/13`），后者相对 `v2.4.13` 仅 **ΔOK −1 / Δshort +3**（主因 `EFF3` 降入 `soft` 致 `hard:ring 7→6`、`hard:tank 7→6`）；② **去重/补缺陷同样重要**（`hard:V3-DUAL2` 0 独票且 `rsL=0%` / `重火力+反弹 34.5%/46.5%`、`hard:V3-AR15F` 孤咒 `33/1007` + 死珠 `45/412`、`soft:V3-Q1221-M1B` 与 `CMN2 JSD=0.0070` 最近孪生）；③ **`soft:V3-Z0-P38R5` 悬崖**：其 `multi 攒钱+反弹` 卡在 **`+19.73pt`**（距 `20pt` `seatKill` 线仅 **`0.27pt`**），若请回任何偏强 `soft` 件都会触发它相对 `seatKill=1`。

## 三、波次计划（顺序执行，每段落盘 + 提交 + 推送）

### Wave A（只读预演，0 训练，约 25 分钟）——今晚最高性价比
1. 把 `loo-votes.mjs` / `roster-whatif.mjs` 对**当前 26 枚**跑一遍：`loo-votes-1224.txt`（谁摘不得）+ `roster-whatif-1224.txt`（把退役件请回能否补 A1–A4/B2 且 ΔOK 为正）。
2. 退役件回炉预演名单（注：**`V3-V2-DG-MIR4` 迁移后 `mirror 22→0`，不能指望回炉它补 `mirror`**，要补 `mirror` 得用 `V2-DG-MIR4-PPO.bak` 当教师走 Wave C）：`V3-CMB-9101`（miniT/ring）‖ `V3-Q1221-M4`（并集 22/30，注意它是 `V3-AR2` 严格子集）‖ `V3-STYL-MX8CN`（4N 最孤 .0790）‖ `V3-T8-HLSOUP`。
3. 产出**一张"谁换谁、ΔOK、Δshort、`Z0-P38R5` 相对 Δpt、代价"决策表**进 `docs/research/evidence-2026-12-24-night/`（同时把 `Z0-P38R5` 本身是否替掉列进候选），据此定 Wave B 的真实动作。

### Wave B（换人执行，约 40–60 分钟/次，最多 2 次）
- 只执行 Wave A 里 **ΔOK ≥ 0、新增 A1–A4 格且不触发 `Z0-P38R5` 相对 `seatKill`**（或同时替掉 `Z0-P38R5`）的替换，走 `tools/pool-batch-swap.mjs`（它已含 stage1/2、bake、⑦b、对账、`--write-claims`；**已禁 `--skip-mx`**）。
- 每次动池前后各留一次 `ship-pool` 定向腿；动池前 `git stash create` 或临时分支留回退点（AGENTS §28）。
- 档位一律用 **6 粒聚合 `shortR ± SE`** 定（AGENTS/我 12-21 §二十五；单粒 sd≈0.19 不够）；接缝那 0.05 宽区里的件**不许靠单粒读数改档**。

### Wave C（注入面补 T4 零载体，约 2 臂，每臂 4–6 分钟 + 筛查 5 分钟）
- 只有 Wave A/B 之后仍缺 A1/A2 才开：先用 **`supfit-gd.mjs`**（**注意 `--rareOnly` / `--teacher2` 仅 `supfit-gd.mjs` 支持，`ppo-train.mjs` 没有这两个旗标**）走 `--rareOnly=<键> --teacher2=pack:<载体> --teacher2keys=<键> --rareFrac≤0.5`（`rareFrac=0.85` 在 12-21 实测会挤掉母本别的票），达标后再用 `ppo-train` 收口。
- 预注册判据：① 目标键 `会用>0 且 uses≥20`；② **主尺过线**（`purify effectRate≥50`、`mirror effectRate≥50`）；③ 母本原有票不丢（`loo` 复算 ΔOK ≥ 0）；④ `promote --dry` 0 阻断。**四条不齐只留档不入池**（AGENTS §25/§27）。
- 方向性主张配镜像对照（§18）：正反各一枚再下机制结论。

### Wave D（量具/账的欠账，见 §五，约 40 分钟；时间不够就写进 HANDOFF 顺延）
- 先做 §五.1 的**只读普查**：数 `promote.tsv` 526 行里有多少行缺 `fp/fixtureKey` 戳、其中多少属于现役 26 枚 ⇒ 有数之后再决定"补测 vs 显式豁免"，不先动判据。
- §五.3 的接线：把 `loo-votes` / `roster-whatif` 的结果并进 `pool-batch-swap` 的 ⑦b 前置（选靶阶段自动跑），免得换池前没人手动预演 ΔOK。
- §五.2 的 `arenaOverBand=21/26` 只写账不动刀（改窗口或加 seed 都在册判据面上）。
- 三条都落不完就只留普查数 + 一行 HANDOFF，**不留半成品判据**。

## 四、路线状态账（开臂前先 grep，AGENTS §15；重证已有结论的臂不许跑）

- ❌ **后验 credit 造出口**（`METHODOLOGY §161`）：`shapeKey`/`payoffW`/`dmgW` 对 <0.1% 用量的键无效——12-21 与 12-23 各撞一次。
- ❌ **`mine` 的训练面**：注入三臂 + `payoffW` + `minePen` + `shapeKey` 全负（12-21 §十）；剩输入面（§151）。
- ❌ **冷启动 `rod` 低剂量**（`--unlock=rod --unlockProb=0.02`）：`V3-ROD3` 已证伪（12-23）。
- ❌ **`CMB3` 系高 `payoffW`（0.35–0.42）配 `reflectspam×2`**：`proto` 奖飙升 3× 淹没主动伤害（12-23）。
- ❌ **在盘异家族底座 `TFW64-*` 造外岛**：可训但离池最近邻只有 0.0189–0.0507（12-21 §三十，`offpool-distance.mjs` 15 秒可复验）。**真外岛只剩 `make-canon-init` 冷启动**（按小时计，今晚不做）。
- ✅ **还活着**：多键教师注入（`supfit-gd` 带 `rareOnly`）‖ 同盆地 `pack-fuse`（12-24 三次融合全部质变，最差格 `13.75%→82.50%`）‖ **治死珠配方需按目标分流（12-24 20:00 `V3-MX8R2` 实测更正）**：① **戒掉电珠** → 「去 `beadSpendW` + 纯负 `charge#elec` + 高 `lamExp`」（警告：若 `spent === railgun`，会连坐阉割电磁炮，`MX8C4` `47→3`）；② **闭环且保住 `railgun`** → 「**不罚 `charge#elec`** + `lamF=0` + `lamExp=0.2–0.6` + `beadSpendW=0.15–0.20` + `ecoMix=econBurst`」（`V3-MX8R2` 死珠 `-79%`、保 `railgun=16`、`G4 9.7%/8.7%`、`G5 10%/5%`、`floor=45.24`）‖ `pfsp + 重枪桌` 治人席杀刀。

## 五、量具与门禁欠账（今晚发现的，按性价比排）

1. **`promote.tsv` 是最后一张无代次戳的裁决表**（526 行：`pass 299 / block 202`，列只有 `id/verdict/blocks/g4worst/g5worst/holoOther`，**没有 `fp` 也没有 `fixtureKey`**）⇒ `poolVerdictOf` 会把上一代夹具/规则下的裁决当现行读（12-21 的 `M2C/…pass vs block` 与 12-24 靠 `--refresh` 修的 `P18HP` 都是这一族）。
   **动作**：加两列并让 `pool-add --audit` + `D234` 拒读代次不符的行（**并进 D234 子句，别新开门**；三处同步：`ords` 尾项 + 头 JSON 的 `gates/ranges` + `np-test` 的 `GRP` 名单）。落地当天历史行会大面积判"缺戳"，故**先做只读普查打印多少行会不合格**，再决定是否需要用户点头。
2. **`arenaOverBand = 21/26`**：现役 26 枚里有 21 枚的前线批间 σ 超当选判决窗口（`decideBandPt=5.8`）⇒ 前线读数大面积"只可看不可排序"。这是既有状态，但比例值得记；要修是加 seed 或改窗口，属在册判据 ⇒ **只普查+写账，不动刀**。
3. **`loo-votes` / `roster-whatif` 仍是 12-21 的一次性脚本**（写死 `--pool` 路径、只读工作树）：今晚把它们的结果格式并进 `pool-batch-swap` 的 ⑦b 前置（选靶阶段跑），否则换池前没人会手动跑。

## 六、成本账（今晚实测/在册，别重测）

`ppo-train --games=4500 --workers=3` 一臂独占 **69–76s**（抢核 153–240s）‖ `promote-champion --dry` **130–170s/枚** ‖ `promote-champion2p --games=140` **≈15s** ‖ `pool-skill-report --stage=1` **20–40s/枚**、`--stage=2` **≈19s** ‖ `pool-2p-dist --games=80 --incremental` **<1–5s**（全量 `--jobs=4` **20s**）‖ `pool-seat-canonical --incremental --seeds=90210,90211 --games=200`（复用未变 `wid`，1–2 枚新件）**≈1 分钟**（全量 26 枚重跑 ≈11–13 分钟）‖ `measure-point --skip-proj` + 合批 `project-batch`（`--reuse --no-add --skip-proj` 补 mx 只要 **8.7s**）‖ `probe-diff-ladder --n=8 --games=1000` 单 seed 独占 ≈20s、**4 路抢核 ≈2 分钟/seed** ‖ `selftest3` **6–12s**（只训练侧用，池侧禁用）。

## 七、硬规矩与停手条件

- 时间自觉：现在 22:2x，收工 07:00 ⇒ 有效 **8.5 小时**；按 §六 折算，**最多容 2 次换池链 + 2 臂训练**，计划按 2× 余量排（Wave A 若吃掉 1 小时就砍 Wave D）。
- **不跑整轮门禁**（AGENTS §9/§30）：定向腿按改动面选；真要整轮会先被 `--full-reason` 拦。
- 后台一层并发 ≤2；靠通知不轮询。第一枚产物落盘立即验血统（v/arch/params + wid ≠ 母本）。
- 空转即停：主尺失败或结构红立即终止该臂，不把半截读数写成结论。
- 破坏性动作一律挪仓外 + 先对账 `registry.tsv`（AGENTS §24）。
- 计划跑完 ≠ 收工：留 `HANDOFF-2026-12-25-morning-*.md` + `LIVE-LINES` 快照 + `CHANGELOG` 条目，且逐笔 `git show --stat` 核对提交完整性。

## 八、留给用户点名（今晚不做）

1. `V3-HL-P18HP-s7`（`invited=1 / promote=block / seatKill=0`）继续作"极端滚环陪练"留池还是退役——**实测纠错：它在 `soft` 已 0 独票**，且 `miniT`（`uses=8, pass=false`）/`proto`（`val=28.2, pass=false`）均非有效票；真正独有价值是双闭环（电珠 `72/86`、爆珠 `5/5`、天火 `66/90` 零空爆）+ 抗滚环强（`long 2P–8P = 10/10/9/8`）。
2. §五.1 的 `promote.tsv` 代次戳：普查后若"缺戳行"覆盖现役成员，是补测还是显式豁免（会牵动 `--audit`/D234 的红）。
3. 人席第 7 格（`重火力+反弹`）计不计票（`PROPOSAL-2026-12-20-seat-7th-cell.md`，`check-canonical-seat` 已印"11/80 行同值 ⇒ 末格已是独立一维"）。
4. 是否给"换池必须净增覆盖"设**硬门**（现在只是批工具的 ⑦b 默认 + 显式 `--allow-coverage-drop` 豁免）。
5. 冷启动造外岛那条按小时算力线（唯一还没被证伪的多样性路线）要不要排一整夜。

## 九、对 §二/§三 patch 的逐条复核（23:0x 我现跑，`20cc324f` 的六处改动全部成立）

| Gemini 的改动 | 我的复验方式 | 结论 |
|---|---|---|
| `DAY1119-PURIFY-T2B.bak` 盘上不存在 | `ls docs/artifacts/` | ✔ **MISS**（我列错了教师；`nov21-purify-dsp0.bak` 确实在盘）|
| `--rareOnly` / `--teacher2` 只有 `supfit-gd.mjs` 支持 | `grep -c` 两个入口 | ✔ `supfit-gd` 命中 7 / 23，**`ppo-train` 命中 0 / 0** ⇒ 我原文"ppo-train / supfit-gd 走 rareOnly"是错的 |
| 不能用退役的 `V3-V2-DG-MIR4` 补 `mirror` | `grep` 池表 + `gap-lib probe` 全池扫 | ✔ 它已不在 26 枚里；**现供 `hard:mirror` 有效票的是 `V3-D1221-CS-DG`**（`cov=2 uses=24 pass=true`），另一枚 `V3-V2-ECO3-MIR-P3` `uses=10` 不过线 |
| `pool-batch-swap` 已禁 `--skip-mx` | 读 `tools/pool-batch-swap.mjs:37,49` | ✔ 旗标仍在白名单里，但第 49 行显式报错退出（注释也写了"不再接受"）|
| ΔOK 对 `v2.4.13` 是 −1/+3 | `pool-skill-coverage --base=1d287b02` 现跑 | ✔ 复算一致（我原文只给了对 `v2.4.12` 的 −2/+6，两个都对，是两代基线）|
| `V3-HL-P18HP-s7` 在 soft 已 0 独票 | `gap-lib probe` 逐键 + 带内排他统计 | ✔ 它有 7 个有效键（`railgun bigT snipe laserEye drain transfer ring`）**但带内独票 = 0**；`miniT uses=8`、`proto val=28.2`、`dualGun uses=18` 全不过线 ⇒ 我原文"少数 miniT/proto 载体"是错的 |
| 治死珠配方要按目标分流（戒电珠 vs 保 `railgun`） | 对 `CHANGELOG` v2.4.14 的 `MX8R2` 实测条目 | ✔ 比我原来那条单配方准（`spent === railgun` 的连坐是我 12-21 没看到的机制）|

**一处数字口径不同，写清楚**：`V3-Z0-P38R5` 的贴线度我按 `seat-rule` 现算是 **19.29pt**（`攒钱+反弹(会玩)/multi`，leave-one-out 参照；含自身参照则是 17.71pt），Gemini 写 `+19.73pt`。**方向和量级一致、且它是全场最贴线的一枚（次高 `V3-V2-COMBO5K-P2` 只有 14.98pt）**，但取数基线不同。⇒ Wave B 的约束按保守写法执行：**给 `Z0-P38R5` 留 ≥1pt 余量，任何"请回偏强 soft 件"前先重跑这条贴线度**。

### 复核中另外冒出来的两条事实（原计划与 patch 都没写）

1. **`soft` 带 13 枚里有 11 枚独票为 0**：带内排他统计只剩 `V3-CMB15`（`rod`）与 `V3-D1M1F`（`holo`）各 1 枚独票。⇒ **soft 侧换人几乎不破门，脆的是 hard 侧**——这与 12-21 §二十七"hard 侧顶替免费"正好反过来，Wave A 的预演应当把火力放在"hard 侧谁摘不得"。
2. **`soft:purify` 的缺口是剂量洞，不是率**：唯一载体 `V3-DIV-LEW-P1` 的 `purify cov=2 / uses=15`，**卡在 `uses≥20` 的分母线上**（主尺根本没读到）。⇒ A3 要买的是"把用量抬过 20"，不是改惩罚权重；这正是 memory「低频招的缺口要先怀疑剂量洞」的现行实例。

## 十、用户 23:25/23:5x 三条追加口径（23:5x 落账，覆盖 §二 部分选靶）

1. **环境对策技能必须给对应环境**（净化/避雷针同构）：训练与测试都要摆**贴符咒的对手**（`names:cursestorm` / 活咒源 `pack:` 席；roster-lib 头注 11-17 的 `pack:` 席就是为此开的）——"身上没有东西本来就不能净化"。⇒ **A1/A3 的 PUR3 式 0%/u0 读数先判"机会分母没给够"再判"练不出"**；任何 purify/rod 读数必须同列机会数（`curseStats`/legal 窗口）。考卷侧 Stage-1 反应族两组合已含 `cursestorm`，训练侧 2P 基线表**不含**（`tools/p2-baselines.mjs` grep 无）。
2. **不追绝对强度，尤其简单带**：只要补上缺陷。⇒ 候选排序不看"变强"（shortR/ΔOK 的强度侧全部让位），验收判据不含强度提升项；§八.1 的 P18HP 也不以强度论去留。
3. **每键带间分布不许偏斜**（23:5x 补）：总量接近≠分布合理——`transfer`（有效 hard 1 vs soft 6）与 `laserEye`（1 vs 4）明显偏软带，**hard 带 5 枚 100% 孤咒空贴**（AR2/CS-DG/HP12/MX8R2/PRO2，另 DUAL2 贴 37 爆 10）。底账见 `evidence-2026-12-24-night/band-skew-1224.md`。⇒ Wave B 换人表加 **Δ每键带间分布** 列；把 transfer/laserEye 继续堆 soft 的动作不选。

### §二 靶子按 §155.5 + 本节的修正（AGENTS §15 自查结果）

- **A2 `soft:mirror` / A4 `soft:dualGun`：撤臂**。`METHODOLOGY §155.5` 白纸黑字："dualGun/mirror 仍不追，不因为它们数字低而开臂"（12-22 用户授权 lead 审计整改）。我 22:2x 写计划时没 grep 到这条——两处靶子作废，只留 `V3-D1221-CS-DG` 独票的记录。
- **A1/A3 净化：降级为"受限探索臂 + 机会分母审计"**，不是覆盖缺口——§155.5 设了例外（rod/purify 不设覆盖目标），今晚只做 `--unlock=purify` 带贴符桌的正反对照（§18 镜像），成功标准按 §155.5（固定 A/B 尺净收益改善且 2P/promote/seatKill 不退），**不因数字低开补覆盖臂**。
- B1/B2 维持；Wave B 目标从"补 ΔOK"改为"补缺陷 + 去偏斜 + 去重"（LOO 现读：两带 26 枚**无一枚摘掉会跌破门槛**，约束只剩 ΔOK、Z0 悬崖、多样性与偏斜）。

## 十一、执行账（00:0x 滚动）

- **Wave A ✅**（23:2x–23:5x）：LOO/独票图、每键偏斜+空贴普查、净化机会分母（`purify-opp-LEWP1.txt`）、8 枚候选重扫+母女距离否决、whatif S1、promote 三件体检、决策表 `decision-table-1224.md`。
- **Wave B ✅**（23:46–23:50）：`pool-batch-swap M1B→V3-CMB-9101(soft,fam26)` 全链绿——⑦b **ΔOK 0/Δshort 0**、人席 26×1 对 0 新增回归、`--audit bad=[]`（invited 仍只 P18HP）、bundle wid 逐条核对、rebuild-map 0 FAIL、阶梯 fast 32 格全 ≥3σ 且 claims 自动写回（poolSig `698da7b91b20`）。池 26=13/13。
- **Wave C 净化线 ✅ 阴性收口**（§四 of FINDING）：PU-C 单变量咒桌臂 Stage-1 **uses=0**（对照 PUR4=1、v2 母本=5、现役 LEW-P1=15）——训练给环境不改变收敛策略；载体出生方式是蒸馏/教师注入。按 §155.5 不再投 PPO 臂；考卷侧加环境提案（`fx-pool1225a`）留用户。
- **Wave C′ 注入面 ✅ 机制阳性/入池否决**（00:0x）：TR-I transfer 过线（cov73/uses949/rate44.2；镜像 TR-0 同 seed 零出手——教师因果干净），但 120-step 自蒸馏磨掉母本 railgun/proto 票（镜像同损），新 `pool-swap-whatif` 判 `AR15F→TR-I` **ΔOK=−1**（`hard:proto 4→3` 翻格）⇒ **留档不入池**。下一腿=多教师保护再注或换 proto 厚母本（FINDING §五）。
- **Wave D（进行中）**：D.1 promote.tsv 普查 ✅（526 行无戳 + **CMN2 缺行**实锤）；D.2 arenaOverBand=21/26 维持只记账（链 ⑧ 现读复述）；D.3 ✅ `tools/gap-lib.mjs` 提升进产线（`pool-skill-coverage` 的反向依赖消除，证据目录留垫片）+ 新 `tools/pool-swap-whatif.mjs` 接进 `pool-batch-swap` **④c**（写表前预演，ΔOK<0 exit 3 停链；全池重扫模式跳过、`--allow-coverage-drop` 连它一起绕）。whatif 上线第一抓：AR14F→hard 真伤是 `hard:armor/firestorm` 覆盖翻格（4→3<需4），旧 roster-whatif 的门槛算错漏判、LOO 因摘带降门槛也看不见——**"摘一补一"和"摘一枚"是两个问题**。
- **图的读数小账（用户 23:5x 点名）**：见 FINDING §六——g2 5 枚"测了没写入"已回填（P18HP 复算 2.58 与旧账原文逐字同）+ rebuild-map ✅；pipeline-audit 池内 11 枚缺漏分三类修（soup 边 4 / distill-v3 假父豁免=量具 bug 已修 / CMN2 promote 行）+ Z0-P38R5 父边错指祖辈按 meta 纠正；pack-fuse/soup 补 sidecar 落盘。
- **01:0x 用户续批两线（夜班延长到 07:00 确认）**：
  - 咒桌 **A 档批准并落地**——实施修正见 PROPOSAL 状态行（近空门在 Stage-1 不在 STRATA；观察层脚本 12→13 补 `protomine`，136→144 格 + react combos 2→4），`fx-pool1224a→fx-pool1225a`；单枚自证 136 旧格逐字不变；旧代 26 份 JSON 已存 `pool1224/`（含从 git HEAD 复原），全池 Stage-1/2 重扫后台进行中。
  - **冷启动外岛开跑**——`CS1-AGGRO`（新随机根 `CANON-RAND-s3001`，9000 局纯 PPO，`--unlock=all` 保广度 + 17 席宽桌含咒/雷源，poolOpp .25/pfsp 齐刷 .25）+ `CS2-PURE`（s3002，无 shaping 对照）顺序后台。与 12-18 B5 的区别=不经 v7 教师蒸馏。判据=离池最近邻 > P90(.0756) 且过入池门（`offpool-distance.mjs` 口径），不过门只留档。

## 十二、收口账（03:4x，夜班自主裁定 §23）

- **Wave C′/C 收口**：咒桌 A 档已落地并验收=干净阴性（T4 零移动；近空门卡可付性+行为，不卡咒格数）；§155.5 语义全程未破。
- **Wave D（冷启动外岛线）✅ 做透**：可达性（CS1/CS2 首账）→ 破局配方（CS7 human×4，v2.4.17 入池 27 枚）→ 复现（CS8 独立根 s3003：promote 0 / 2P 97.71 / seatKill 0 ⇒ "人席剂量治刀"两起点成立）→ 归档判据（CS8 ΔOK 0 无缺陷可补、0.0807<新 P90 .0883；带随起点摆 −0.131 vs +0.690）。图账：s3003+CS8 全链进图、Stage-1/2 读数件补齐、rebuild 105 PASS、skill-report missing=0。
- **尾巴（白班可捡，无裁项）**：D.2 arenaOverBand 若未收则属工具面；CS2 饱和件的训练侧诊断已在 FINDING §五之二；hard:taunt 第二载体、第五枚非母女 hard proto 载体仍是**未预注册**的新机制方向（开臂前按 §15 查账）。
- **05:3x 追加（末抽）**：CS10-HUMANX4D（s3005）归档——G[long] 2.48<3 卡门但 0.1120 为四件最孤；带样本四点 −0.131/0.690/0.779/0.026。本线终止条件达成：配方产能=过门件贴家族、孤件卡门，继续加抽不再产新知识，改桌形属白班立项。
