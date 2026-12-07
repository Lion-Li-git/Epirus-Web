# HANDOFF · 2026-12-07 夜班（qoder · 起跑 22:1x ‖ 基线 `e8c556a0` = `v2.2.24`）

> 接续三份白班文书：[`HANDOFF-2026-12-07-day-mirror.md`](HANDOFF-2026-12-07-day-mirror.md) ‖ [`HANDOFF-2026-12-07-audit-fixes.md`](HANDOFF-2026-12-07-audit-fixes.md) ‖ [`HANDOFF-2026-12-07-pool-cleanup.md`](HANDOFF-2026-12-07-pool-cleanup.md)。
> 本班**没有新包入池**（无训练臂在跑），做的是"把白班那三笔的账算准 + 让 Arena 读数账自己说得出陈旧"。
> 下面每一条数字都是现算的（脚本名在括号里），凡与白班文书不一致的地方，**不一致本身就是记下来的结论**。

## 一、复核结论：白班三笔是对的，但那句话不是

1. **§155 十项确实 0 倒退**（`coverage-whatif.mjs` 现算）：`armor 13 ‖ tank 14 ‖ proto 12 ‖ taunt 11 ‖ cannon 8 ‖ transfer 8 ‖ firestorm 7 ‖ mine 5 ‖ miniT 5 ‖ laserEye 5`，每枚平均 **3.38** 个目标键（我上一班收工是 3.31）。
2. **"消废珠"是真的**：全池 Stage-1 珠账从「得 9988 ‖ 花 7218（72.3%）‖ 过期 **2710**」到「得 8625 ‖ 花 7024（81.4%）‖ 过期 **1552**」，过期 −43% ‖ 孤儿符从「贴 871 / 废 342」到「贴 751 / 废 263」。
3. ⚠ **但闭环票掉了两张，而那句话写的是"闭环票一枚没赔"**（`night-o-roster.mjs` + `night-m-arena-vintage.cjs` 两处独立实现复算）：按 §155.2 自己声明的口径（`closure.charge.readable && rate ≥ 0.5`），现池**珠 7 枚**（不是 9）。丢的是 `TK-FIELD-H2`（50%，v2.2.22 退）与 `V2-CMINE-ARM6-PPO`（60%，v2.2.24 退），六枚新件一票没接上。天火那侧**票还上了**（`V2-ARMFS-P2 99% → V2-ARMFS-CLEAN 98%`），所以只有珠这一半漏了。
   - 为什么会漏：**闭环不住在 §155 十项里**——`coverage-whatif` 不读它，也没有任何门读闭环数（12-06 实测确认）。⇒「十项 0 倒退」不等于"三本账都过了"。已写进 §155.2。
   - 口径必须点名：CHANGELOG 里「花珠 71.4%」是 **promote 探针 40+40 局的密度口径**（线在 `tools/audit-lib.mjs:630`），Stage-1 口径下同一枚 `V2-ARMFS-CLEAN` 是 **得 261 / 花 51 = 20%**。两个数都对，但不是同一把尺。
   - 机制看清一点：过期数下降有**一多半来自"得珠变少"**（`V2-ARMFS-P2` 得 1154 → `V2-ARMFS-CLEAN` 得 261），不是"学会了花珠"。这类"不囤珠"的包在闭环账里就是 **0 票**（12/26 枚的 `closure.charge` 因分母太小而 `readable=false`）。
4. **三条压线键的余量现在是 0**：`mine 5 ‖ miniT 5 ‖ laserEye 5` 恰好等于 `round(26/5)`，且各有极薄载体（`PFSP-C2-CHAIN-P4` 的 `laserEye` **1 格** ‖ `P18AW64-MINI-PPO` 的 `miniT` **1 格**）⇒ 下一笔一进一退若顶掉这些载体而新枚不带该键，那条线当场破。
5. **带位与 Stage-1 win 已经不同序**（`night-o-roster.mjs`）：hard 带 win `0.40–0.63`，soft 带 `0.33–0.57`，交叠一大段（`V2-ECO3-MIR-BAL3` soft 0.5650 vs `A6W64-MINE-PPO` hard 0.6300）⇒ 重排带之前别拿 win 判带。

## 二、本班动了什么（工具与账，产品 JS 一格未动）

1. **五张在册读数表加了尾列 `fp`**（`arena-noise-floor-1118.tsv` ‖ `arenaB-conditions-1118.tsv` ‖ `-page.tsv` ‖ `exam4n-arena-1118.tsv` ‖ `-page.tsv`）：新行由 `tools/arena-eval.mjs` / `tools/arena-noise-floor.mjs` 写 `rulesFingerprint()`，**旧行留空 = 指纹未知**（不回填成今天的值冒充证据）。列一律加在尾部——这几张表按位置读的只有 `audit-register-coverage` 的包名列（第 0/1 列），其余读者都按表头取列。
2. **`tools/audit-register-coverage.mjs` 新腿⑤**：两档判法——带 `fp` 且与现行不符 ⇒ **计分成缺口**；没有 `fp` ⇒ 用 `at` 与"当前指纹由哪笔提交带来"（`git log -1 --format=%cI -- <FINGERPRINT_FILES>`，本机推出 `2026-12-06T14:03:53+08:00`，正是 v2.2.13）比，**只报数不计分**。
   `--selftest` 加了第三条变异（把一枚的 `fp` 写成 `dead0000` ⇒ 必须进清单且原表仍 0），已验牙；`D237` 四腿仍绿。
3. **抓掉一个真 bug（`arena-noise-floor.mjs` 的 CLI）**：原来 `--packs=` 走的是**整表 `writeFileSync(rows)`** ⇒ 只点名 9 枚就把 149 行的在册表截成 9 行，且文档里没写。改成 `appendFloor` 按 id 就地替换、其余行保留；同时把"剂量口径"检查提到跑之前（原来跑完整批才抛，白烧算力）。两处都有实测：`--seeds=2` 打 6 粒表 ⇒ 秒退并点名；行数保持 150。
4. **`tools/arena-eval.mjs` 新增 `--all --only-ids=`**：只重测点名的几枚并就地换行（`--all` 裸跑是清空整表再灌，`--resume` 又只补"从没出现过的 id"，两条都刷不了旧行）。
5. **修了本班自己那件量具的瞎眼**（`night-o-roster.mjs`）：闭环列原来写 `Number(r.cl.charge)`，而 `closure.<key>` 是对象 ⇒ 恒 `NaN` ⇒ **那一列永远空**，看着像"这些包都没闭环票"。现已按 §155.2 的判线重写，并把总数直接印出来（珠 7 ‖ 天火 6 ‖ 另有 12 枚不可读）——两处独立实现给出的数一致，才敢写进 METHODOLOGY。
6. ⚠ **一条既有行为要说在前面**（不是本班引入）：`arena-noise-floor` 每跑一枚六粒地板，会通过 `arenaOnce → arena-eval --pack` **往条件表追加 6 行**（同 `pack` 同 `seedBase` 不同 `at`）。所以本次重测让 `arenaB-conditions-1118-page.tsv` 长了 ~170 行——它是 append-only 的测量流水，读者要么取 `max(at)` 要么自己按 (pack,seed) 归并，别当成"一行一枚"。

## 三、本班最硬的一条数据：Arena 账在 12-06 14:03 之后漂了多少

拿 `--only-ids` 重测在册 26 枚的 page 剂量 `arR`（27 包 35.6s，`--jobs=12`），与 `HEAD` 版逐枚对账：

- **10 枚动了 >0.01pt**，最大 **39pt**：`P12a2-TANK-2P −39.1` ‖ `COMBO5K-MULTI −36.9` ‖ `COMBO2P-TRANS +20.9` ‖ `PGW64-ECO3 −19.1` ‖ `DG-PG2-ECO-A6 +17.8` ‖ `A6W64-MINE −17.7` ‖ `TAR9W64-FIX +16.0` ‖ `LEW64-BEAM −14.7` ‖ `LEW64-SOFT-KIT +14.4` ‖ `P18AW64-MINI −11.0`（pt，正=重测后更高）。
- ⇒ **后果**：凡"新枚 Arena B 相对某同伴有优势"的判语，只要那枚同伴的读数是 12-06 14:03 之前测的，就是**跨 vintage 比数**——漂移量级（±39pt）比带内判决窗口 **5.8pt** 大一个数量级。白班三笔的优势面论证里 `V2-MINI-CAN-ARM8 +44.73` 对 `PGW64-FIRE-C3 −1.8` 这一类参照，方向大概率没错（差距远大于漂移），但 `V2-MINE-ARM-PPO 4.3` vs `V2-COMBO2P-ARM-PPO 2.2` 这种 2pt 的比较**不能引用**。
- 修之前 `arena-noise-floor` 的接线自证**直接红**（复算 vs 在册差 17.8 / 39.1 / 11.0pt），修之后 **0.0045pt** ✔ ⇒ 这条链条现在是通的；`--only-ids` 只重测了在册 26 枚，其余 910 枚在册行仍是旧规则口径（不影响现役判决，影响历史对照）。
- **地板表 26 枚全部重测完**（六粒 seed，`9 枚 173s + 17 枚 348s`）：中位动了 **10 枚**，最大 **17.1pt**：`COMBO2P-TRANS +17.1` ‖ `LEW64-SOFT-KIT +16.3` ‖ `PGW64-ECO3 −16.7` ‖ `LEW64-BEAM-C2-PPO +10.5` ‖ `P12a2-TANK-2P −10.8` ‖ `P18AW64-MINI +6.5` ‖ `TAR9W64-FIX −5.1` ‖ `COMBO5K-MULTI −5.9` ‖ `DG-PG2-ECO-A6 −4.8` ‖ `A6W64-MINE +3.6`。
  **其余 16 枚逐位复现**白班文书里的数（`V2-ARMFS-CLEAN 11.98` ‖ `V2-MINI-CAN-ARM8 44.73` ‖ `V2-MINE-ARM-PPO 4.33` ‖ `V2-CMINE-CLEAN4 −34.2` 全等）⇒ 动的那 10 枚就是 vintage，不是噪声。
  重测后的带表：hard `+2.2`（`V2-COMBO2P-ARM-PPO`）… `+103.0`（`A6W64-MINE-PPO`）‖ soft `−34.2`（`V2-CMINE-CLEAN4`）… ，**下沿那两席没变**（都是 12-07 新测）。
  现在 26 枚全部带 `fp=91d52371` ⇒ 这张表**第一次**能被机器判陈旧（腿⑤报 `带 fp 的 26 枚 ‖ 只报档 0 枚`，`pool-add --audit` 仍 `bad=[]`，`arenaOverBand` 26/26 ⇒ Arena B 依旧只能看不能排序）。
  ⇒ **能引用什么，说清楚**：白班带表里的 pt 数住在**地板表**，而地板表**从来没有 `at` 列**（只有 `pack_id/arenaB/arenaSpread/seeds/s82200…`）⇒ 那 17 枚没被我今天重测的行，**至今无法判断是哪个 vintage**——这正是 `fp` 列要解决的问题（本班起新行才带）。至于 `exam4n-arena-page` 的 `arR`：10 枚漂 11–39pt 是实测，其中 `A6W64-MINE-PPO −17.7`、`COMBO5K-MULTI −36.9` 都在旧行里 ⇒ 任何拿"旧 arR"当参照的推论要重算。
- **`at` 推断档的量程也实测了**：按时间判 9 枚陈旧 ∩ 实际漂移 10 枚 = **7** ⇒ 漏 3 枚（`COMBO5K-MULTI`/`COMBO2P-TRANS`/`A6W64-MINE`，漂 17–39pt）、误报 2 枚（`PFSP-C1-CANMINE`/`PFSP-C2-CHAIN-P4`，其实没漂）。⇒ 所以腿⑤"只报不计分"是对的量程，判据只能是 `fp` 本身。这条已写回量具注释。

## 四、接下来做什么（按性价比，含成本）

**P0 一条就能同时打三本账的现成臂**（本班盘点的收获，都在盘上不用重训）：`scratch/arms/L-V2-MINE-CLEAN-R9201.bak`（母本 `V2-MINE-CLEAN`，12-07 02:17）——
**2P 已过门 `97.13%（最差 65.0）`** ‖ 现行指纹 `91d52371` 下的 Stage-1：`mine:48`（全池最厚的 mine，现池 mine 载体只有 5 枚且最厚 38）‖ `armor:72 ‖ tank:10 ‖ proto:6 ‖ cannon:1`，并集 21 ‖ win `0.4383`。
- **但它现在不能入池**：`closure.charge` 只有 **17%**，且 135 得珠里 **111 颗过期** ⇒ 它是**囤珠件**，入池等于把白班刚清掉的废珠问题换一枚带回来（这正是 §一.3 那条"两套口径"容易看漏的方向）。
- ⇒ **建议只补一剂 `--wastePen=0.30` 的 6000 局续训**（本班已证的处方：同 seed 把 `beadburst 50.0→92.5` ‖ win `0.3983→0.4608`），一臂同时买三样：**`mine` 脱离零余量 ‖ 珠闭环票 +1（7→8）‖ win 抬进 hard 带**。时长账：训练 ≈3 分钟（S 组实测 6000 局 3 分钟/枚），整条 D-38 六环 ≈25 分钟。
- ⚠ 处方只在**一粒起点**上证过，别当默认值；跑完要按 §155.2 现算三本账 + **手工算闭环**。同批可顺手拿 `R9202`（2P `97.75`，`mine:38`）做第二粒起点复现。

> ⚑ **12-08 01:4x 更正（上面 P0 那段已被自己的对照否掉，别照它开工）**
> ① 「一臂买三样」不成立：`wastePen 0.12→0.30` 在 `R9201/R9202` 两粒起点上**都没把珠闭环推过线**（25%→26%、21%→**12%**），
>    还把 `mine` 厚度**腰斩**（37→16、31→18）⇒ 12-07 那条处方是 beadburst 那一格的局部结论，**跨起点搬就翻**。
> ② 更要紧：AA 四臂与现役 `V2-MINE-ARM-PPO` 的行为距离 **0.0116–0.0300**（池内最像的一对才 0.0041）⇒ 入池=把用户点名要防的近重复再买一份。
>    ⇒ **AA 组四枚全部不入池**，账见 `docs/research/FINDING-2026-12-08-mine-teaching-and-legD-false-red.md`。
> ③ 下面 P0-b 关于 mine 的通路也补一刀：`ration*` 教师**确实会出地雷标签**，但要求 `aliveN≥4`（`supfit-gd.mjs:788`），
>    而 `supfit-gd` 不给 `--arenaShapes` 时默认桌形凑不出 ≥4 活人 ⇒ 实测第一腿种类表里**没有 地雷**。修法是显式给 5 人桌形，不是换教师。
> ④ 另外查明 `ppo-train` 预检**腿D「尾同源」在带 `charge#elec/charge#boom` 的候选表上是假红**（兜底键表把两键并成一键），已修并验牙——
>    这条不修，AB 组第一腿会像 AA 之前几臂一样"莫名其妙起不来"。

**P0-b 加厚另外两条压线键**（`miniT`/`laserEye` 各 5 = 线，载体 1 格）。教师名已核（`supfit-gd.mjs:1217` 的 `TEACHER_KNOWN`，注意是**小写教师名**不是 `R.SK` 键名）：
- `laserEye` ⇒ `--teacher2=lasereye`（有现成脚本教师）；`miniT` ⇒ `--teacher2=minit`；
- **`mine` 没有独立教师名**（`detonate` 是"贴符引爆"族，打的是 `SK.FIRESTORM`，见 `supfit-gd.mjs:410`）⇒ 只能走 `--teacher=pack:<mine 载体>`（在册载体：`A6W64-MINE-PPO` / `DG-PG2-ECO-A6` / `PFSP-C1-CANMINE` / `V2-MINE-ARM-PPO` / `V2-CMINE-CLEAN4`）。
- 剂量按本班已证的配方：**注入 + 高 `wastePen`（0.30）**，别沿用默认 0.12——armor 注入必掉 Stage-1 win，而抬 `wastePen` 是唯一看到能把 win 回抬的路（12-07 一粒起点证过，未普适）。
- ⚠ 顶人前记得算三本账 + **闭环账要手工算**（它不在门上，见§一.3）。

**P1 把珠闭环票还回去（7 → ≥9）只有两条路**：① **原地升级已有票的母本**（票不赔）——现成的厚票母本（就是 §一.3 那 7 枚）：`PFSP-A1-LES2 98%` ‖ `LEW64-BEAM-C2-PPO 98%` ‖ `V2-FS-CLEAN 88%` ‖ `LEW64-SOFT-KIT 86%` ‖ `P18AW64-MINI-PPO 64%` ‖ `V2-ARM-CLEAN 54%` ‖ `PGW64-ECO3 51%`；② 把囤珠件练成会花珠的（就是 P0 那剂 `wastePen=0.30`）。
- ⛔ **别从"不囤珠"的新件里找票**：白班三枚新件的珠分母只有 2–19 颗，`readable` 直接不成立 ⇒ 它们对闭环票的贡献恒为 0（§一.3）。顶掉一个载体而新枚是这种"干净但不玩珠"的包，就是这次掉票的确切机制。

**P2 Arena 全库表整表重跑：成本已量出来了**——`27 包 / 35.6s @ 12 线程` ⇒ 936 枚活跃包 ≈ **21 分钟**（不是我原先以为的"整轮很贵"）。跑法 = `node tools/arena-eval.mjs --all --dose=page --jobs=12`（裸跑会先清空整表，先 commit 再跑，崩了 `git checkout` 回）。**属 AGENTS §10 在册锚，等用户点头**；只重测在册 26 枚已完成。
- **另一半没做**：人席那**四张**表（`champion-map/pool-seat-90210.tsv` ‖ `-90211.tsv` ‖ `pool-seat-ml2-90210.tsv` ‖ `-ml2-90211.tsv`，表头是 `id/path/mode/games/seed0/七格/六格均值/最大格/最大格是谁/和棋均值`，**既没有 `at` 也没有 `fp`**）仍未加指纹列——读者有 `champion-map/seat-rule.mjs` ‖ `tools/pool-add.mjs` ‖ `tools/gates/ship-pool.mjs`（含读 `pool-seat-ml2-*` 的那条）‖ `tools/check-canonical-seat.mjs`，外加量具 `docs/research/evidence-2026-12-05-nightprep/seat-append.mjs`，动列要四处一起改（12-06 那次人席是"整池复测并回"救的，不是靠列）。要加就先给这四处做一次"按表头取列"的收敛，别只改一半。

**P3 阶梯最紧的一格在 2P**：`8 seed` 两批对比——`v2.2.22` 池 + 旧替身：2P `41.9 / 58.3 / 69.8`（台阶 `+16.40 7.5σ` / `+11.49 5.5σ`）→ `v2.2.24` 池 + 强化替身：`35.7 / 41.0 / 46.5`（`+5.33 2.5σ` / `+5.42 2.5σ`）。判线是 ≥2σ ⇒ **只剩 0.5σ 余量**，且三档绝对电平下移 `6.2 / 17.3 / 23.3pt`（越简单掉得越多）。
- ⚠ **这个下移现在不能归给单一原因**：三笔换包与换尺**同时**发生（白班没留"同池 × 新旧替身"的对照）⇒ "替身变强把三档压向中间"目前是**假说，不是结论**。
- ⇒ 下一班再动 `makeRuleHuman` 时**同池双跑** separability（AGENTS §17 那句"声称默认不变必须同 seed 双跑证实"在这里同样适用），否则"阶梯变窄"永远分不清是池还是尺。
- ⇒ 下一笔入池**必须**重跑 `probe-diff-ladder --pool=1`（2P 那两对现在贴着线）。

**P4 产品面遗留**（不在本班授权内，只登记）：移动端触控目标 23–25px 与 ARIA ‖ `file://` 10.4MB 整表拆分 ‖ LICENSE 选型（要用户挑）。

## 五、别再做的（在册结论，别重证）

- 人席那三格反弹（`全程刷反弹`/`攒钱+反弹`/`重火力+反弹`）在 `tools/audit-lib.mjs:55-66` 是同一次读数，**三格同值 ≠ 三次复现**。
- 点名挂掉的格 = 打地鼠（三条同路径复现）；串行注入是**覆盖**不是累加；`--pfspTeamFrac` 对 2P 效应 ≈ 0，主导考卷的是 seed（摆 ±13pt）。
- 第二剂通用回血治"从零到会"，不治"已会但不占优"（后者吃 `--wastePen`，不吃 `--beadSpendW`）。
- `armor` 注入必然掉 Stage-1 win（五点实测 −0.025…−0.157）⇒ 默认只补 soft 带。
- 引用闭环必须点名口径（`closure.rate` vs promote 密度），两套数混用会造出"闭环倒退"的假账。

## 六、22:5x 追加授权后的今晚排班（用户令：这四件 + 我前列的都可以做，排好顺序）

排班原则：**长任务先发、需要眼力的先做、复测留足余量**（AGENTS §12 后台靠通知、§13 看真时钟）。

| 时段 | 干什么 | 为什么要在这个位置 |
|---|---|---|
| 22:5x–23:20 | 发家族盘点（只读子代理 #1）‖ 我读页面侧代码（`bots.js:STYLES/DIFF_TIERS` ‖ `pool-draw.js:scriptSeats/compose` ‖ `ui.js:syncDiffOptions/seatOppLabel`） | 盘点是纯读，扔后台不占我注意力；代码面先摸清才能定混桌方案 |
| 23:20–23:55 | **实机打几局**（真 Chrome，非隐藏页——应用内浏览器会节流 timer）：看新冠军的手感、脚本席在多人桌的存在感、开局有没有说清"谁在打" | 用户点名项，且它决定混桌怎么设计；需要 CPU 干净，所以放在重活之前 |
| 23:55–00:25 | 后台发 **Arena 全库 page 重跑**（`--all --dose=page --jobs=12`，实测 27 包/35.6s ⇒ 936 枚 ≈21 分钟）‖ 我并行做**行为近重复矩阵**（用现成的 26 份 Stage-1 报告算出手分布距离，不重跑 sim） | 重跑是纯 IO/CPU，跑起来后我做不需要 CPU 的判断活；两者不抢同一张表 |
| 00:25–02:00 | **风格脚本收成"一桌混抽"**（缩 STYLES 的下拉暴露 ‖ 逐席抽**不同**脚本 ‖ 开局标明 ‖ 人席 `makeRuleHuman` 进池）＋ D227/D234 相关腿 | 产品面最重的一笔，放在中间，后面还有复测要排队 |
| 02:00–02:40 | **P0 训练臂**：`L-V2-MINE-CLEAN-R9201` + 一剂 `wastePen=0.30`（≈3 分钟）→ 六环链（≈25 分钟） | 训练短、判定链长；放这里是为了让"混桌 + 新臂"一起进同一次阶梯复测，省一轮 |
| 02:40–03:30 | 阶梯 `8 seed × 77000..77007` 复测（新档位数 ⇒ `sig` 与在册账同步，`D227④a` 现算打印）‖ `probe-diff-ladder --pool=1` | 混桌一旦进了 `DIFF_TIERS`，`sigOf` 必变 ⇒ 这步不能省，否则 `ship-pool ⑮` 红 |
| 03:30–04:45 | **家族重划落地**（按盘点方案改 `registry.tsv`/`lineage.tsv` 归属 ‖ 重烘演化图与趋势页 ‖ `map-selfcheck`） | 纯数据+重烘，放后段；有前面积累的读数当依据 |
| 04:45–05:45 | 入池（若 P0 过六环）＋ 三本账现算（含**手工闭环**）＋ `coverage-whatif` ‖ `pool-add --audit` ‖ `check-canonical-seat` | 动池的活放最后一段，出问题还有时间退 |
| 05:45–06:30 | 文档收口：`README.md`（只写现状）‖ `CHANGELOG.md` 新版本节 ‖ 版本号与 `epirus` 缓存戳三方一致 ‖ `gate-all` 按改动面 ‖ 推送 + CI | 留 45 分钟给意外（历史上这一段总是最紧的） |
| 06:30–07:00 | 余量 + 收工账 | 计划跑完 ≠ 收工 |

**这次打算做的（含用户点名的四件与我前列的）**：家族重划 ‖ 近重复包的行为面与训练法建议 ‖ 风格脚本混桌 + 人席脚本进产品 + 开局标明 ‖ 实机试打 ‖ Arena 全库 page 重跑（≈21 分钟，可逆：表在 git 里）‖ P0 现成臂补一剂 `wastePen` 并走六环。
**仍然不动的**：人席那四张表的 `fp` 列（四处读者要一起收敛，属 §10 改在册锚，本班只做设计不做落地）‖ 不删任何在册产物（§24 挪仓外）‖ 不动在跑/在册的对照件。

### 实际账（02:55 ‖ 排班表 vs 真正做完的）

| 计划 | 实际 | 差在哪 |
|---|---|---|
| 23:20 实机试打 | ✅ 做了三轮，最后一轮在 v2.2.28 构建上：8 人混桌 = 脚本席 7 ‖ 不同套路 5 种 ‖ 开局行「本桌对手：激进快攻 ×2 ‖ 人类路数 ×2 ‖ 节奏型 ‖ 憋大招 ‖ 全能型」；5 人混桌 15 回合打到终局（我随机点键，冠军是席 3，人类侧 0 胜 2 负）；`hard5` 17 回合、`regular5` 19 回合都终局；JS 异常：无 | 计划里没写"混桌 8 人局打不完"：110s 内只跑到第 16 回合（8 人 × 3 血本来就长），不是卡死 |
| 02:00–02:40 P0 臂 + 六环 | ❌ P0 那剂 `wastePen=0.30` 判负（见 §四 顶部 ⚑ 更正）‖ ✅ 换成 AB 组，最终入池的是 **AB4 → `V2-EC3A-MINE-PPO`**（顶母本 `V2-ECO3-ARM-PPO`） | 计划"一臂买三样"是错的；实际买到的是 **mine 5→6 ‖ miniT 5→6**（另一条零余量线 `laserEye` 四条臂都练出来了但全部过不了 2P，见 FINDING §五） |
| 02:40–03:30 阶梯复测 + sig | ✅ 02:41–02:52 跑完 8 seed × 3 批（24 粒，并行 6 路），六对相邻档全正 ‖ 0/8 负号 ‖ 2.4–7.2σ ⇒ 单调性成立；`d` 六格 + `se` 一格 + `sig` + `measuredAt` 已写回，`ship-pool` 1/1 | 我第一次把 `sig` 抄成日志里被 `cut -c260` 截断的串 ⇒ 门继续红；**教训：截断过的输出不能当 Edit/patch 的锚**（已在 memory 在册） |
| 03:30–04:45 家族重划 | ✅ 提前在 00:5x 做完（30→27，图重烘 105 PASS） | — |
| 04:45–05:45 入池 + 三本账 | ✅ 提前做完（02:11–02:37 走完 D-38 六环，audit `bad: []`） | — |
| 05:45–06:30 文档收口 + CI | 🕐 正在做；**本夜多出一件计划外的活**：CI 从 v2.2.25 起连红四枚（Pages 停在线上 v2.2.24），根因与修法见下 | — |

**计划外那件（白班必读）**：
1. `pages.yml` 硬编码 `--ver=epirus243`，而我把 `index.html` 的戳推到 245 ⇒ `build-pool-bundle --split` 在 CI 响亮拒 ⇒ **线上从 v2.2.25 就没更新过**。本地 `meta-repo`/`ui-contract`/`ship-pool` 全绿抓不到它，因为没有任何尺把 `.github/` 读进输入面。
   ⇒ 已修：戳推到 `epirus246` 且 workflow 同步；`D8` 从三方改**四方**（判据写成"两边相等"，换戳不用改门），牙验过（workflow 改 `epirus200` ⇒ D8 红并点名第四方）。
2. `gates` 档另一条红是 1D 视图自检「空地上的单根线」：CI 报的是**分母**（`d≤8 采样点 11 < 12`）而墨色达标（71 ≥ 30）。现算这张尺的输入面：同一份页面 1600×900→48 ‖ 1280×720→44 ‖ 800×600→**0** ⇒ 分母是画布尺寸的函数，CI 的有效画布比 `--window-size` 声称的小。
   ⇒ 已按 11-06 同一处方处理：**加密量具**（`PROBE_MAX` 48→96，重烘后本地四视图 105 PASS / 0 FAIL，全表 44.4s），判据两个数一个没改。
   ⚑ **遗留提案（§10 在册锚，白班点头才动）**：真正干净的是把页内自检的几何钉死（自检路径下固定画布 CSS 尺寸，或 CDP `setDeviceMetricsOverride`），否则这条判据的分母仍随环境漂——本夜只是把它推离地板，不是消除依赖。

**本夜新通的训练配方（值得复用，别重证）**：`mine` 注入 = `--teacher2=pack:<地雷载体> --teacher2keys=mine --rareOnly=mine --rareFrac=0.85` + 5 人桌形 ⇒ 地雷标签 1500 个（另两种写法各 0 个）。
**本夜判负、别再照抄的**：`wastePen` 处方跨起点翻车 ‖ AA 四臂与 `V2-MINE-ARM-PPO` JSD 0.0116–0.0300（入了就是买重复）‖ 四条 laserEye 臂都能练出键但过不了 2P（母本逐位复现在册读数 ⇒ 是注入打坏的，不是门槛变了）。

### 收工前的线上对账（03:06 ‖ 这一节是"用户看得见"那本账，不是数据进去了那本）

- CI：`gates` 对 `239ac859` 与 `17eb73f9` **都 success** ‖ `pages` success ⇒ 两条红各自修根之后第一次全绿。
  其中 1D 视图那条**由 CI 自己证成**：探针 `PROBE_MAX` 48→96 推上去之后 CI 不再报"分母 11"⇒ 这条判据本夜是被环境量撞红的，不是产品坏了。
- 站点实测（`https://lion-li-git.github.io/Epirus-Web/`）：页头 `程序 v2.2.28` ‖ 资源戳 `?v=epirus246`。
- 新科冠军真在场上（不是"表里有这行"）：
  `js/pool-manifest.js?v=epirus246` 里有 `V2-EC3A-MINE-PPO` + `wid=145744c693e230e0` + `tier=soft`，被退的 `V2-ECO3-ARM-PPO` 已从清单消失；
  `js/pool-packs/V2-EC3A-MINE-PPO.js` **HTTP 200 ‖ 398,279 字节 ‖ 与本地分片 sha1 前 12 位相同（`7aead6f0cdde`）**。
- 真 Chrome 打线上（`tools/play-feel.mjs --url=…`，本笔给它加了这个旗标，为的就是"部署的那一份"可验）：
  `mix8` = 脚本席 7 ‖ 不同套路 5 种；`regular5` 逐席显示池成员名（懒加载期间是 `...(加载中)`，加载完替换成真名）；`mix5` 打到第 29 回合终局、冠军席 3；**JS 异常：无**。
- ⚠ 我这次差点把"清单里有这行"当成"玩家能玩到"——只有分片 200 + 哈希相同 + 真浏览器无异常，才是交付。

### 一条没查清的杂项（03:10 ‖ 别让它吓到白班）

仓根反复出现一个 **0 字节**未跟踪文件，文件名正好是 `tools/behavior-profile.mjs:6` 注释里那段 `ε=0（浏览器实际口径）**，`
⇒ 形状是"某处把源码文本喂进 shell 的双引号串，被一个 `>` 当重定向截走"。观察到的创建时刻：01:30:00 ‖ 01:52:37 ‖ 03:08:04（都和我发起一批工具调用同批）。
已排除的嫌疑：直接跑 `node tools/behavior-profile.mjs`（不产生它）‖ `.git/hooks/post-commit`/`post-checkout`（只有 `#!/bin/sh` 一行，空的）‖
`probe-instruments`/`ship-promote`/`engine-rules` 里那六处 `readFileSync('tools/behavior-profile.mjs')`（只做正则，不落盘）‖ 单跑 `--part=meta-repo`（不产生）。
**03:20 收窄到一条确定复现**：`node tools/np-test.mjs --part=probe-instruments` 跑完必产生（03:17:32 ‖ 03:20:43 两次），
但拆到单条门就不产生（`--only=D207`/`D209`/`D211` 三跑都干净）⇒ 创建者在 `probe-instruments` 的**别处**，且
用 `NODE_OPTIONS="-r scratch/hook-fs.cjs"` 预载钩子（拦 `fs.writeFileSync/appendFileSync/openSync` 与 `execSync/spawnSync/exec/spawn/fork`）**没抓到它**
⇒ 剩下三种形状：`fs.createWriteStream` ‖ `fs.promises.*` ‖ 不带钩子的孙进程里一条 bash 重定向。钩子脚本留在 `scratch/hook-fs.cjs`（未跟踪），白班接这条先补这两个口子。
本夜按 AGENTS §24 已把 5 份挪到 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-20261208-night-scratch\`（没有物理删除）。
**它不影响任何判定**（0 字节、未跟踪、没进过 commit——第 4 次我是在 `git add -A` 之后才发现并 `git rm --cached` 撤下的），
但下次再看到，先 `ls --time-style=+%H:%M:%S` 对一下当刻我跑了什么，别顺手 `rm`。

## 七、上一段落的收工账（2026-12-07 22:4x · Arena/账本那批已推送）

- **产品 JS 一格未动** ⇒ 不升版本号（照 `00d423c3` 那笔 `chore(map/docs)` 的先例），线上仍是 `v2.2.24 / epirus243`。
- 跑过的判定（都**不是整轮**，AGENTS §9）：`--only=D237` 1/1 ✔ ‖ `--part=ship-pool` 1/1 ✔ ‖ `--part=ship-promote` 19/19 ✔ ‖ `--part=meta-repo` 13/13 ✔ ‖ `tools/audit-register-coverage.mjs --selftest` 三条变异全"有牙" ✔ ‖ `pool-add --audit` `bad=[]` ✔ ‖ `coverage-whatif` 倒退键数 0 ✔。
- 改动清单：`tools/arena-eval.mjs`（`fp` 列 + `--only-ids`）‖ `tools/arena-noise-floor.mjs`（`fp` 列 + 就地替换 + 剂量预检）‖ `tools/audit-register-coverage.mjs`（腿⑤ + 变异三）‖ 五张在册表表头/数据（26 枚行重测回填）‖ `champion-map/data/README.md`（列说明）‖ `docs/METHODOLOGY.md` §155.2（快照 + 闭环更正）‖ `docs/research/ANALYSIS-2026-12-07-pool-and-next.md`（三处复核）‖ 新量具 `night-m-arena-vintage.cjs` ‖ 修 `night-o-roster.mjs`。
- 没有臂在跑、没有后台任务残留；本班自建的 scratch 件已按 Rule 24 挪去 `Epirus-Web-artifacts-quarantine/cleanup-20261207-night-scratch/`（未物理删除）。
