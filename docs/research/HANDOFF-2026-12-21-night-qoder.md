# HANDOFF · 12-21 夜班（Qoder）· 23:30 → 02:2x 交班

> 计划 [`PLAN-2026-12-20-night-qoder.md`](PLAN-2026-12-20-night-qoder.md)（用户 23:3x 四条口径 + 00:0x 的"占比高的排前面/做到七点/两带各算/不许纯覆盖"）‖
> 本班实测账 [`FINDING-2026-12-21-night-v3e-and-candidates.md`](FINDING-2026-12-21-night-v3e-and-candidates.md)（十八节）‖
> 上一班 [`FINDING-2026-12-20-v240-gap-audit.md`](FINDING-2026-12-20-v240-gap-audit.md)
> 现场起点 `ad38e247`（v2.4.0 / `epirus279`）⇒ 交班点 **v2.4.1 / `epirus281` / 池 20 枚 hard10 soft10**（HEAD 用 `git log -1 --oneline` 现读）

## 一、本班落地的池变更（全部自动成员过闸，零例外通道）

| 动作 | 件 | 顶掉的那枚（它的真值缺陷） | 门账 |
|---|---|---|---|
| 入 soft → 后退 hard 件 | **`V3-Q1221-M1B`** | `V3-PFSP-C1-CANM`（体检 `G(long) 2.41<3`） | 体检 pass ‖ 2P PASS（落后 1 格）‖ seatKill **0** ‖ 前线 B=36.10pt ‖ 并集 18/30 ‖ 有效票 3（**池里第一张真·有效埋雷票** `mine ✓/78 触发 48.7%`） |
| 入 hard | **`V3-Q1221-M2C`** | `V3-V2-MINE-ARM`（换代后 `mine` 覆盖 **0 手**、靠 `invited=1` 挂池、`seatKill=1`） | 体检 pass ‖ 2P PASS（落后 0 格）‖ seatKill **0** ‖ 前线 B=35.17pt ‖ 并集 21/30 ‖ 有效票 4 |
| 入 hard | **`V3-Q1221-M4`** | `V3-V2-E3B-F60-W2`（体检 `场A 还手 11.0%<20%`） | 体检 pass ‖ 2P PASS（落后 1 格）‖ seatKill **0** ‖ 前线 B=84.96pt（极差 31.64 ⇒ 批间 σ 超窗，只可看不可排序）‖ 并集 22/30 ‖ 有效票 7 |

- 退役件的 `skill-report` raw **整体挪仓外** `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-21-retire\`（AGENTS §24，不物理抹除；权重 `.bak` 仍留仓内供母子对照）。
- `pool-add --audit` 终态：`members 20 ‖ tiers hard10/soft10 ‖ untracked 0 ‖ dupWid 0 ‖ blockedAuto 0 ‖ untestedAuto 0 ‖ seatKilledAuto 0 ‖ seatUnknown 0 ‖ arenaUnknown 0 ‖ bad []`。
- 现役不可训 **5/20 → 3/20**（剩 `V3-HOLO-P12-P2` ‖ `V3-DIV-LEW-P1` ‖ `V3-HL-P18HP-s7`）；`invited=1` **3 → 2**（剩 `V3-HOLO-P12-P2` ‖ `V3-COMBO5K-M`）。
- **夹具没有换代**：`hard[:4]+soft[:1]` 与 `fixtures.tsv` 逐字相等 ⇒ 仍是 `fx-pool1220v3e`，旧读数继续属现行尺（不需要全池重扫）。

## 二、本班量到的成本账（下一班排产直接用，别重测）

| 操作 | 实测 | 备注 |
|---|---|---|
| `ppo-train --up=<v2原件> --games=4500 --workers=3` 一臂 | **独占 69–76s** ‖ 三批并发时 153–240s | 远比计划写的"2–4 分钟"便宜 |
| `pool-skill-report --stage=1` 单枚 | **20–40s** | jobs=4 时 20 枚 ≈ 4 分钟 |
| `pool-2p-dist --games=80 --jobs=4` 全表（20 枚 × 20 格 × 80 局） | **20 秒** | ⇒ 逐枚入池之间刷分母**不是成本问题**，12-20 的"6 分钟"恐惧不适用 |
| `pool-seat-canonical` 两批 ×20 枚 ×200 局/格 `--jobs=6` | **≈ 8 分钟**（12-20 记的 13–20 分钟/批偏保守） | 名单定了再跑，一次到位 |
| `measure-point --bake` 单枚（含 add-point + rebuild-map） | **≈ 2 分钟** | ⚠ 别用 `--reuse`：它会跳过 arena 腿 |
| `promote-champion --dry` | **130–170s/枚** | 与在册账一致 |
| `promote-champion2p --games=140` | **≈ 15s/枚** | ⚠ 40 局只出 `UNJUDGED`（分母 <80 局/格） |
| `selftest3` 全扫 | **6–9s/枚** | 便宜到该进门（现役 5 枚就是这么抓出来的） |
| `probe-diff-ladder --n=5 --games=1000` 单 seed | **≈ 20s** | ⚠ `--seed` 只吃单个整数（写范围 = NaN 静默退化，本班已补 fail-fast） |

## 三、本班没做成的事与原因（不要读成"以后也别做"）

0. **难度阶梯在册账已换代完成**（11 组 × 2 对 × 8 粒 seed，`ladder-agg.txt`）：台阶基本都在，**唯一翻档的是 `pool8:long` 的 `lv:hard→lv:regular`（+0.74 ±0.39，σ=1.9 < 2 ⇒ 从"分得开"改判并列）**——那一格 12-20 也只有 0.64pt，本来就薄；要重新拉开得动 8 人档的抽法/注入，不是动这张账。
1. **`mine` 的 hard 侧没修成**：`M2C` 会埋雷（116 手）但触发率只有 **1.7%**（线 25），且它的 v2 原件同尺也只有 5.6% ⇒ **"埋雷有效"在训练面上至今没有已证动法**，唯一那张有效票来自 soft 的 `M1B`。剩输入面（`METHODOLOGY` §151 的卡点）。
2. **六臂里三枚死在同一条 G4**（`M6/M7/M8` 都是「无一行脚本能以 >60% 击败它」）⇒ 重迁移配方倾向产"打不穿的墙"。要修的是**留破口的桌形/惩罚**（`--zeroThreatDefPen` / `--crossFireW` / `--placeW=0.35 --privCritic=1`），**别再重跑同配方**（AGENTS §15）。
3. **`V3-DIV-LEW-P1`（不可训 + 唯一净化载体）没顶**：它的重迁移 `M3` 把 `purify` 洗到 0 手 ⇒ 顶它等于打掉池里唯一净化票。低频键要走注入面（`--rareOnly=<键> --rareFrac` + 教师键道）。
4. **`V3-HOLO-P12-P2` 没顶**：替代件 `M9` 三项都好（可训 ‖ 体检 0 阻断 ‖ 2P pass）但 `seatKill=2`，只能点名入池 ⇒ §25 要求逐枚拿门账向用户点头，本班没做。
5. **没跑整轮门禁**（AGENTS §9/§30），只跑定向腿：`ship-pool 1/1`、`ship-promote 19/19`、`ui-contract 9/9`、`probe-instruments 28/28`、`meta-repo 13/13` 都已在改池前后各跑一遍。

## 四、下一班（白班）该做的事，按性价比排

1. **把 `M9` 或等价件的人席杀刀打掉再入池**（`V3-HOLO-P12-P2` 现在是"不可训 + invited=1"双重问题件）；杀刀在 `重火力+反弹`/`只攒不打` 那两格，参照是**本带同伴**（`--ref=band`）。要么给它配 `pfsp + 重枪桌`（12-17 治同类杀刀已证有效），要么逐枚向用户拿 `--invite`。
2. **给 `E3B` 那条 hard 线补"留破口"的臂**（`M6` 已证明还手能修到 41.9%，挂在 G4/G5 与 `E 无威胁摆架势 75%`）⇒ 动法见 §三.2，别复用 §十五之二 的原配方。
3. **`purify` / `dualGun` / `mirror` 三个单点票**只能靠注入面：`--rareOnly=<键> --teacher2=pack:<载体> --teacher2keys=<键> --rareFrac`，且必须先记住"不带 `rareOnly` 时键道几乎采不到标签"（实测 10/4000）。
4. ~~`selftest3` 腿C 并进门（`D234` 一条子句，别新开门）~~ ⇒ **本班已做，但落点改在入池当刻**：`tools/pool-add.mjs` 第⑥道留痕（红腿=软闸、跑不成=硬闸、不追溯现役；双向牙见 FINDING §二十二）。**剩下的可选面**：要不要让 `D234` 也为现役 3 枚红腿件判红（那需要门里重扫 20×6–12s 或在表里加 `untrainable` 列并让门只查账不重测）——这是"新尺该不该追判在册成员"的取向问题，留给用户点名。
5. **`invited=1` 与"表里 pass 但 promote.tsv 是 block"这两笔账**：`V3-V2-E3B-F60-W2` 已随退役消失；剩的一格本班**已复算并对齐到留痕**——`V3-HL-P18HP-s7` 的现跑真值是 **block 1 条：`G(long) 2.58 < 3`**（场A 27.2%、穿墙 93、珠经济闭环都好，只有长程牌型坍缩；另有一条"只记录"的反退化 `long 非ジ单卡 ring 69.3%`，量具自己写着"若升阻断会被拒（等用户裁）"）。账与两条出路（`--refresh` 对齐⇒门 ③ 正确的红 ‖ `--invite` 点名留池⇒`invited` 2→3）都在 FINDING §二十三；**两个开关都不该由夜班按**，用户点头任一即可。

## 五、待用户裁（本班没动，也不该我动）

1. 人席第 7 格（`重火力+反弹`）计不计票：账在 [`PROPOSAL-2026-12-20-seat-7th-cell.md`](PROPOSAL-2026-12-20-seat-7th-cell.md)，本班给它补了牙（`tools/check-canonical-seat.mjs` 现印"11/80 行同值 ⇒ 末格已是独立一维"）。
2. 剩下的 `invited=1` 两枚（`V3-HOLO-P12-P2` 不可训、`V3-COMBO5K-M` 人席否决 1 格）要不要继续留池。
3. 是否给"成员可训性"补门（见四.4）。
4. `V3-HL-P18HP-s7`：它给 soft 带供着 `dualGun` 与 `ring` 两张票（留一法：摘它同时破 `T2:ring` 和 `T4:dualGun`），但自身不可训 + 体检真值 block ⇒ 要动它必须先造一张"既 fit soft 又带 dualGun 有效票"的替代件。

## 六、交班后补记（03:3x–03:4x，账在 FINDING §十九/二十/二十一）

1. **四.2 那条"补留破口的臂"要加限定**：B3 的体检账落地了——破口旋钮（`crossFireW .2 + zeroThreatDefPen .12 + privCritic + placeW .35`）加在**已洗过的 v3 成员**上，G4/G5 确实全过，但**场A 还手从 11.0% 掉到 2.3%**、`bigT 114 手→0`、`unionN 19→18`。它是用"整包变软"换的 G4（反制者期望损失 mean 3.6%），不是留下可被打穿的形状。⇒ **破口只加在 v2 原件重迁移这条血脉上**（那里 M6 的场A 本来就有 41.9% 可保）。本班已按此发 `V3-Q1221-W1`（原件同 M6）与 `V3-Q1221-W2`（原件同 M8），预注册判据见 FINDING §二十一。
2. **聚集度的换代前后账**（同一把尺 4N 牌面边际 JSD）：中位 `.1361 → .1346` **没动**；<0.05 近邻的成员 `11/20 → 9/20`；唯一低于入池近重复闸 .02 的那一对（`V3-V2-MINE-ARM ↔ V3-MINE-H5-P1` = .0181）随退役消失，最紧对变成 `.0235`（`V3-DIV-H6-P2 ↔ V3-HOLO-P12-P2`）。三枚新件自己的最近邻是 `.0534–.0633`，比 9 枚现役件离群更远。⇒ **本班买到的是"近重复对消失"，不是"池子变散"**；现池最紧的一簇仍在 hard 头部（`DIV-H6-P2/HOLO-P12-P2/HP-ARM-SOUP/ECO3-MIR-P3` 两两 .0235–.0490）。真加外岛只剩 §159 那条冷启动路线。
3. 定向门复跑：改版本戳与文书后 `meta-repo 13/13` 绿（D8 四方一致 ‖ D82 只警告 7 枚属 24h 内旧产物）。
