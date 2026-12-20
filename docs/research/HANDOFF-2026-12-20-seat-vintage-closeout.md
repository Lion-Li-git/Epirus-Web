# HANDOFF — 12-20 通宵班（Qoder）交班：池 25 枚 / `v2.3.33` / `epirus278`

> 交班时刻：2026-12-20 05:5x
>
> ⚠ **本文件是 `v2.3.33`（规则指纹 `fd390b23`、池 25 枚）世代的账。** 白天 `v2.4.0` 换了规则根（`bagFix=1+seqOutV2=1`，指纹 `a44c0862`，池 20 枚），本文的枚数、`§155` 十项达标、"5 枚 `ok=0` 全栽反弹墙"、`JSD`/阶梯读数在当代**都要重读**——现状与差异见 [`FINDING-2026-12-20-v240-gap-audit.md`](FINDING-2026-12-20-v240-gap-audit.md)（其中第九节逐条对了两把可行性尺）。仍然成立的只有方法账（§六、§七、§八）与 `POOL-CONTRACT` 附录那条链。。计划原文与逐时账见 [`PLAN-2026-12-19-overnight-qoder.md`](PLAN-2026-12-19-overnight-qoder.md)，判决细节见 [`FINDING-2026-12-19-overnight-candidate-screen.md`](FINDING-2026-12-19-overnight-candidate-screen.md) 第四至七节。

## 一、现在是什么状态（全部现读复核过）

- 产品 `v2.3.33` ‖ 缓存戳 `epirus278` ‖ 规则指纹 `fd390b23` ‖ `main` 的 HEAD 用 `git log -1 --oneline` 现读（本表不写死 SHA）；CI 侧的账要分两笔看：盖 `epirus278` 戳的 `e5834595` 门禁**红过一次**（D237 —— 新入池成员缺 `arenaB-conditions-1214.tsv` 的行，本地漏跑 `--part=probe-instruments`），由 `5ed95470` 补行修好 ⇒ 从 `5ed95470` 起 `gates` 与 `pages` 双绿。其后全是纯文档笔：**到 06:1x 已见 10 笔 `gates` success，尾笔 `e7006bea` 也是 success**；纯文档笔不触发 `pages`，产品面未动。
- 冠军池 **25 枚（hard 12 ‖ soft 13）**，全部满足：代次合格的 `90210/90211` 人席两批表 `seatKill=0` ‖ `promoteVerdict=pass` ‖ 在册十项目标键缺口 0（含 `mine 5/25`）‖ 图页内自检四视图 `105 PASS / 0 FAIL`。
- 代次一致性：`pool-2p-dist.tsv` 与两张 canonical 人席表同为 `poolSig=499d5d0a1664` ‖ `games=80 / 200` ‖ `fp=fd390b23`；`check-canonical-seat ✅ 25 枚 × 1 对`；`pool-add --audit bad=[]`。
- 多样性：`JSD<0.02` 0 对 ‖ `<0.05` 4 对（分母 300）‖ 最小 `0.0265`（`COMBO5K-MULTI-PPO ↔ V2-E3B-F60-PPO`）。
- 难度阶梯：18 个在册相邻对全部正序，最窄 `pool8:long` 普通→简单 `6.59±0.86 = 7.68σ`；`tools/diff-ladder-claims.mjs` 的读数与 `sigOf(现表)` 同批回填。

## 二、本班做了什么（一句话版）

代次合格的人席尺一重算就揭出三枚"人类长局刷反弹能赢它 30% 上下"的在册成员 ⇒ 全部退役（27→24）；三次修复尝试（子代续训、Z0 三枚、EC3A 正反两向）都没同时过两把尺；最后用一把 60 秒的卡影像尺从库里挑出真正带雷的 `V2-MINE-ARM-PPO` 入池补回 `mine`（24→25）。判据侧补了两道闸：canonical 人席表的代次校验（12-20 上午）与 2P 相对分母的 `poolSig` 闸（含正对照）。末段两件只读账：壳的 `ok=0` 豁免量成"5 枚全栽在同一条反弹墙线、建议不改判据"（§三第 1 件），以及人席尺的反弹族三格其实是同一格（§三第 4 件 ⇒ `seatKill` 的反弹维被计两遍，属读法账不改名单）。

## 三、下一班的四件事（按优先级）

1. **【本班已裁定，无需重开】图壳对 `ok=0` 成员的豁免要不要改** —— 本班已量到底：**建议不改这条判据**，它不是漏洞；剩下的只是池组成问题（真要改判据仍属 AGENTS §10，需用户点头）。现状：页内自检只把"自己声称过线"的点纳入 `真过线` 集合，因此退役的 `V2-COMBO2P-ARM-PPO`（`ok=0 ‖ okLong=0`，反弹墙两格都不达标）一直没被"现役池一枚不许落在壳外"这条检查。改成"`ok=0` 不许留池"或"照样必须在壳内"都会立刻红 5 枚在册成员（探针与读数见 [`evidence-2026-12-20-seat-vintage/shell-exemption-1220.md`](evidence-2026-12-20-seat-vintage/shell-exemption-1220.md)），且这 5 枚的场值都是 **0.000** 而非贴着阈值。
   - 05:5x 补量：豁免现在罩着的是 `COMBO5K-MULTI-PPO`(hard) ‖ `TAR9W64-FIX`(hard) ‖ `DIV-LEW-P1`(soft) ‖ `T1b-AB1-CF`(soft) ‖ `V2-E3B-F60-PPO`(soft)，**五枚全栽在同一条【反弹墙伤害 ≤0.5/局】**，不是本节上面点名的那枚已退役子代。另有 2 枚 `ok` 空读（`HL-P18HP-s7` ‖ `HP-ARM-SOUP-G`）但两把桌形表都是 1，属被检查且过线。
   - 本班倾向**不改这条判据**：壳是过线概率场，"没声称过线的点在壳外"是它该有的样子；改成"照样必须在壳内"等于要求壳圈住不过线的点，会削弱"壳内过线率高于全库底率"这条主判据。此项从"待裁判据"降级为**池组成问题**（按这条线数：**5/25 不合格 ‖ 20/25 合格**，且这五枚的 `fails` 里只有墙这一条 ⇒ 缺的是打穿的机制而不是席位；与下面第 3 条同一维度）。
   - 这条线没有死角，别去改它：桌形能走 hash（`champion-map/viewer.mjs:4897` 的 `#ftab=long|multi`，缺省 `long`），两把主语都跑过了——长程档 `105 PASS`（5 枚被豁免）、短程档 `#ftab=multi` 也 `105 PASS`（只剩 `T1b-AB1-CF` ‖ `V2-E3B-F60-PPO` 两枚 `okShort=0` 被豁免，其余三枚短程过线的确被壳包住）。要复现短程那遍得自己补 `#ftab=multi`，因为 `tools/map-selfcheck.mjs` 只按缺省桌形跑——**这是运行方式，不是判据缺陷**。
2. **贴线成员复量**：`COMBO5K-MULTI-PPO` 在 `long·全程刷反弹` 两批都 26.5%，带内差约 +18.9pt（线下 1.1pt）；400 局/格加倍旁测是 27.3 / 24.5，仍线下但只剩 0.3pt。**动任何 hard 成员之前先复量它**（带内参照会随名单移动，这是本班两次教训）。
3. **COMBO2P 线的补法**：要补的是"打穿反弹墙"的机制，不是再叠续训臂——两枚反例（`V2EC3A-RSH-s1` pfsp+反弹桌、`V2EC3A-RSH2-s2` 镜像的 `defTax+dmgW`）都把目标维度推反了，权重都在 `docs/artifacts`，别重训。
4. **人席尺的反弹族三格是同一格**（06:1x 交叉验证时撞出，详见 FINDING 第八节）：`全程刷反弹` == `攒钱+反弹(会玩)` == `重火力+反弹` 在 52×2 现读行与归档 380×2 行里逐字全等，成因是 `tools/audit-lib.mjs:55-66` 那两席的兜底支路从不触发 ⇒ **实际只有 5 个独立人类形状，"会玩"和"重火力"两席没在量东西**。读数影响：反弹维被计两遍，`seatKill=2` 可能只是一维；名单不回滚（判据没松没紧）。要修就是换考卷 ⇒ 按 AGENTS §8 开新列族 + 重烘两批 canonical 表（≈15 分钟），属用户点头范围，本班没动，只把注释更正到 `champion-map/seat-rule.mjs:17-21`。

## 四、要继续入池时的命令骨架（顺序别换）

完整清单已固化进 [`docs/POOL-CONTRACT.md`](../POOL-CONTRACT.md) 的"附录：入池收口必跑清单（2026-12-20 定）"。最容易被漏的一条：`arenaB-conditions-1214.tsv` 的行**不在 `pool-add` 的自动普查里**，要单独 `node tools/arena-eval.mjs --pack=<bak> --id=<id>`，然后跑 `node tools/np-test.mjs --part=probe-instruments`（D237 就在里面）——本班 `e5834595` 就是因此红了一次 CI，`5ed95470` 修好。

## 五、量具与底稿位置

- 产线量具：`tools/pool-seat-canonical.mjs`（两批人席表，分片流式、`--reuse-chunks/--reuse-stamp` 可续）、`tools/pool-2p-dist.mjs`（现带 `poolSig`）、`tools/p2-baselines.mjs`（直校入口 + 三道代次闸）。
- 本班新增可复用量具（**已入 git**）：`docs/research/evidence-2026-12-20-seat-vintage/` 下 `ladder-batch-1220.mjs`、`sync-ladder-claims-1220.cjs`、`seat-gap-detail.cjs`、`mine-replacement-screen.cjs`、`append-seat-row.cjs`；06:1x 再加 `wall-vs-seat-1220.cjs`（墙 × 人席交叉表，自带"反弹三格同值"自证行）与输出 `wall-vs-seat-1220.txt`。另有壳豁免探针的读法与原文：`shell-exemption-1220.md` ‖ `shell-exemption-1220-raw.txt`（临时诊断已 revert，页内代码没留改动；复现只需 `#ftab=long|multi` 两遍 `shot.mjs`）。
- 退役件证据（**没物理删**）：`D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-20-retire\` 下三枚 `skill-report` 原件 + 四枚 `js/pool-packs` 分片；旧版人席表在 `docs/research/archive/2026-12-20-seat-vintage/`。
- 原始 stdout 留痕：`champion-map/seat-raw-9021{0,1}-<stamp>.txt`（五代人席表，含本班每次名单换代）。

## 六、两条方法账（这次真金白银换来的）

- **名单未定稿前不要跑贵尺**：难度阶梯与人席表都现读池表，本班因中途换名单停了三次阶梯批（每批 96 格 ≈ 25 分钟）。顺序应当是"入池决定 → 两批人席 → 2P 分母 → 图壳 → 阶梯 → 版本戳"。
- **稀缺维度可以先用便宜尺验**：`mine` 票要不要补，本来要"入池后跑普查"才知道；`tools/card-usage.mjs --games=60` 六十秒就能看出谁真埋雷（`V2-MINE-CLEAN` 与 `MINE-H5-P4` 都不埋），省掉一整轮入池测量还避开了"名字带雷"的陷阱。

## 七、05:5x 追加：待裁项要带着数目交，不要带着问号交

交班第一件原本写成"这条豁免一直罩着谁不清楚，先出方案再动"——那等于把一次十分钟就能做完的普查留给了下一班。补做之后（探针见 `evidence-2026-12-20-seat-vintage/shell-exemption-1220.md`）：5 枚在册成员被豁免、五枚栽在同一条反弹墙线、假想取消豁免当场红这 5 枚且场值全是 0.000，两把桌形主语都跑过都是 `105/0` ⇒ 结论从"等用户裁一个未知"变成"建议不改，剩池组成问题"。

规矩：**凡是"要不要改某条在册判据"的待裁项，交班时必须带上"改了会红谁、红几枚"**。跑不动也要写明跑不动的原因和成本（这条的临时诊断 = 改页内代码 + 重烘 + 一次 `shot.mjs`，约 4 分钟，跑完 `git checkout` 撤干净）。

⚠ 同一段的两个自我更正：我先写"`ftab` 不在页内 hash 键里 ⇒ 壳只在长程主语下跑"，那是 grep 只看了 `viewer.mjs:4843-4856` 半屏，键其实就在 `4897`。补跑 `#ftab=multi` 直接证伪。⇒ 判"某个键不存在"要把那段函数体整块读完，或者直接跑一遍。

## 八、06:1x 追加：异常读数先查"是不是接错线"，但接错线背后可能藏着真事

`wall-vs-seat-1220.cjs` 第一版三个反弹格逐枚同值，我先按"脚本接错列"去核原件——核的过程里用错了 awk 列序（`$5` 是 `seed0`，表头有 5 个前置列），第二次用表头索引重数才确认：**列没接错，是尺本身如此**（原型兜底从不触发）。两件事分开记：
- 若我当时只写"脚本 bug 已修"就交班，这条在册注释的错（`seat-rule.mjs` 说"只有末格重复"）就会继续误导下一个读 `seatKill` 的人。
- 若我当时直接宣布"三列同源所以 seatKill 算重了"而不回去核 `audit-lib.mjs` 的定义与门禁消费点，就会把一件"读法账"说成"判据账"，白白动摇本班三枚退役的正当性。
- ⇒ 规矩不变，但补一条：**异常读数查到"仪器没问题"之后，要继续问"那这个仪器实际在量什么"**——本夜两次（`ok=0` 豁免、反弹三格）都是这么挖出来的。
