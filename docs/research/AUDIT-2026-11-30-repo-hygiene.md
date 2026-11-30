# AUDIT · 2026-11-30 夜班 · 仓内卫生账（在册覆盖 / 文档漂移 / 表结构）

> 起因：用户 23:3x 现场抓到「有一个包进图之后没有测过线」。这类账靠人肉翻表抓不住（每换一次池就新增一次机会），
> 所以本节同时落了一把可重跑的量具 [tools/audit-register-coverage.mjs](../../tools/audit-register-coverage.mjs)：
> 它按 `pool-members.tsv` 逐枚核 ①在册读数表有没有行 ②`.bak` 在不在盘且 `wid` 对得上 ③载荷是否唯一，
> 并自带判别力自证（`--selftest` 改一枚包名必须多报缺口，否则尺红）。以下每条都指到具体行/字节。

## 一、量具当前抓到的三项（`node tools/audit-register-coverage.mjs` ⇒ exit 7）

```text
首跑 00:0x：⛔ 缺读数的池成员 1 枚 R-GD12（两张 arenaB-conditions 表 0 行）‖ ⚑ TK-FIELD-H2(2) 载荷
补数据后 00:2x：⛔ `status=archived` 但无墓碑行：TK-PG(wid=4fb5b59cb4e5a446) ‖ ⚑ TK-FIELD-H2(2)
补墓碑后（本笔）：✔ 每枚池成员在全部在册表里都有行、`.bak` 在盘、`wid` 对得上 ‖ 只剩 ⚑ 双载荷一条待裁
12-01 白班（用户令「这几个都做吧」）：exit 0 全绿 —— 双载荷已裁、③ 号腿的牙已装上
```

1. **`R-GD12` = 用户说的那枚**。11-22 入 `soft`，[pool-members.tsv](../../champion-map/data/page/pool-members.tsv) 第 27 行的备注写着 `arenaB=+15.89pt`，但两张 Arena B 条件表 `grep -c R-GD12` 都是 **0**（35 枚里唯一）。⇒ 备注有宣称、在册表无读数。修法（择一，不许两不做）：跑 [tools/arena-eval.mjs](../../tools/arena-eval.mjs)（写表处 `:159`）回补两张条件表；或把那句 pt 从备注里删掉。**本笔已按第一条回补**：`--pack` 跑 exam 与 `--dose=page` 各落 1 行（两张表成为 111 / 1,135 行），量具现在对 35 枚全绿。
2. **`TK-FIELD-H2.bak` 里躺着两份不同权重**。体积 559,191 B，而其余 34 枚池包都是 332,000–333,100 B；文件内 `EPIRUS_CHAMPION_3P =` 出现 **两次**（字节偏移 419 与 280128，两段 sha 不同）。读侧 `widOf` 取第一段 ⇒ 与池表 `ccfde311b6c183ae` 一致，**当前装配面无恙**，但任何"取最后一个载荷"的读法都会静默换人。修法：单载荷化（第二段按原相对路径挪去隔离区留证），或在 [champion-map/pack-id.mjs](../../champion-map/pack-id.mjs) 的 `packArr` 里对多载荷响亮拒。**12-01 已按第一种做完**：原件（559,191 B）整体挪到 `D:/code/Epirus-Web-artifacts-quarantine/cleanup-2026-12-01/docs/artifacts/TK-FIELD-H2.bak` 并留 `TK-FIELD-H2.bak.dedup-record.json` 记 sha；仓内文件裁成 280,121 B（`META + 第一块`），裁前裁后 `wid` 都是 `ccfde311b6c183ae`（与池表/`js/pool-packs/` 逐字一致），`registry.tsv` 第 8 列 `sha256` 同笔重算。第二段 `wid=29931722587380ab` 在 registry/lineage/dupes-manifest/skill-report 全库 grep **零命中** ⇒ 不是任何在册身份；文件本身是 git 跟踪件（`git ls-files docs/artifacts | grep -c '\.bak$'` = 679），裁掉的那块随时可从 `f0aa3957` 之前的历史取回。另：读侧全部取第一块（`packArr` 与 `probe-g-collapse.mjs:44` 的非贪婪正则同口径，全仓无贪婪读法），所以这是一处**潜伏**歧义而非在跑的错装配。**⛔ 但本条里"第二段不是任何在册身份"这个推断是错的，12-01 当场被 selftest3 打脸**：第二块 `29931722587380ab` 正是 [TRAINING-RUN-LOG.md:342](../TRAINING-RUN-LOG.md#L342) 那枚 HYBRID2（`docs/METHODOLOGY.md` §154 有完整病案）——它不在台账是因为台账由取第一块的 `packArr` 写，不是因为它是残留。裁成单载荷之后训练侧 `readPack2` 也被迫读 A0，腿C 数值梯度当场报 16,949 个参数不符 ⇒ 现役 `TK-FIELD-H2` 的出厂权重过不了梯度预检。修法已落（`readPack2` 见叠块即抛 + `champion-gate`/`breadth2` 两处 `catch` 不再吞这件事），**但"A0 还是 HYBRID2 才算 TK-FIELD-H2"要用户裁**，见本文件 §六 第 9 条。
3. **墓碑账差一行（我 00:2x 先写的"8 枚退役包没进归档账"是错的，已按口径复核更正）**。`archived-pack-meta.tsv` 的口径是「**文件已不在盘**的 `status=archived` 产物的元数据留证」（11-14 定，见 [STATUS-2026-11-14-day-zcode.md](STATUS-2026-11-14-day-zcode.md)），不是"退役包名册"：
   - 退役但仍在盘的 `MN-PG / TF-DR / RG-MN / MT-DR / MN-DR / ROD-DR / nov21-armor-tzt2d / FC-G1 / FC-S1 / FS-G2` 全部 `status=active` 且 `.bak` 在盘 ⇒ **本就不该进墓碑账**，不是缺陷。
   - `status=active` 却不在盘的 **133 行**（`fgtA-35 / fstA-* / rwd0-32 / v7aim1f-*` 等）全部能在 `docs/ARTIFACT-LOSS-1119.tsv`（1,004 行）里对上 ⇒ 那是 11-19 TRIM 事故的损失账，`tools/anchor-recover.mjs` 就照它扫盘，**也不是缺陷**。
   - **真缺口只有一个**：`registry.tsv` 的 `status=archived` 共 20 行、20 行都不在盘，其中 **`TK-PG`（`wid=4fb5b59cb4e5a446`）没有墓碑行**——而它是 `arenaB-conditions-1118*.tsv` 那 1 + 13 行读数的出处，现存副本只在仓外隔离区（见另一份审计 §硬依赖）。**本笔已补登墓碑行**（`rules_fp` 留空并注明侧车缺失，不猜数），量具的 ④ 号判据就是为此加的。**12-01 两处更正**：① 侧车并不缺——`baseline-c6a62d4f/docs/artifacts/TK-PG.bak.meta.json`（5,091 B，`supfit-gd` / tag `tank-pgdr-t4` / seed 20261165 / parent `PG-DR`）一直在快照里，昨晚那句"侧车缺失"是我只看了 `cleanup-2026-11-29-tk-proto-h2` 那一份；墓碑的 `meta_json` 已按本表约定改成**原侧车逐字**（另 19 行也都是侧车内容），出处说明挪进 `_audit1201` 键。`rules_fp` 仍留空——侧车不带该字段，且本表其它 19 行同样为空 ⇒ 属约定不是缺账。② 我一度按另一份审计 §五.1 把 `TK-PG.bak` 挪回 `docs/artifacts/`，随后退回仓外：本表 20 行里 19 行的表路径都不在盘，**约定就是"退役包不留仓内副本"**，挪回反而造出唯一例外。

## 二、文档漂移（现状面写了旧账，违反 AGENTS §14）

- [README.md:31](../../README.md#L31)：「`hard` 与 `soft` 主力载体已完成高废蓄清理（`TF`、`RG-MN`、`MN`）」——`RG-MN` 与 `TF-DR` 已在 v2.1.60 退役出池，现役应是 `TF-DEWASTE-A1 / RGMN-SOFT-A1 / MN-H2-FIX2`。
- [docs/MAP-PACK-INVENTORY.md:60](../MAP-PACK-INVENTORY.md#L60)：节标题仍是「现役产品冠军池（23 枚 · `hard 12 / soft 11` · 全员在盘）」，且 `:69` 列 `nov21-armor-tzt2d`、`:75` 列 `RG-MN`、`:83` 列 `MX8-R6C-KL` 为现役席位——而该节自称真源就是 `pool-members.tsv`。⇒ 整节须按现役 35 枚（`hard 17 / soft 18`）重烘。

## 三、表结构（GFM 不落表）

[docs/TRAINING-RUN-LOG.md:31](../TRAINING-RUN-LOG.md#L31) 的表头是 11 列，但分隔行只有 10 格 ⇒ GFM 要求分隔行与表头列数相等，否则**整张 100+ 行的流水表按段落渲染**。本笔已补齐第 11 格。
全仓扫描（表头/分隔行列数比对，剥掉代码围栏与转义竖线）另有 **10 处同类断列**，全部落在 `docs/research/archive/**` 与 `docs/research/logs/**` 的历史件里 ⇒ 不影响现役页面，留着不动（改历史件等于伪造当时的记录）。

## 四、复核后判为「不是缺陷」（防下一班误修）

- [README.md:138](../../README.md#L138)/:141 与 [js/ui/ui.js:1735](../../js/ui/ui.js#L1735) 的默认上游写 `docs/artifacts/obs6-coldstart/MX8-R6C-KL.bak`：该文件**在盘**（332,781 B，11-17），它是 obs6 **冷启动底座**，不是池席位；MX8-R6C-KL 退役出池不影响它继续当起点。
- [tools/arena-lib.mjs:41](../../tools/arena-lib.mjs#L41) 把 `MX8-R6C-KL` 列为 arena 锚：对手名册允许用在野包当参照，与池成员名单是两回事。
- `docs/artifacts` 里 35 枚池包有 34 枚没有 `.bak.meta.json` 侧车：约定是「入仓产物的出处记在 `registry.tsv`，侧车只随 `scratch/arms/`」⇒ 不算断账（那唯一有侧车的一枚属历史遗留）。
- `arenaB-conditions-1118*.tsv` 里指向 `docs/artifacts/TK-PG.bak` 的 1 + 13 行**是真读数不是断链**，但那份 `.bak` 现在只在仓外隔离区存在（见另一份审计 §硬依赖），所以这几行在干净克隆里不可复算 ⇒ 归到隔离区账里一起处理，不算表本身的问题。
- `registry.tsv` 的 `wid` 列**有两种宽度并存**（12-01 实测：12 位 58 行、16 位 196 行）：[tools/pipeline-audit.mjs:58](../../tools/pipeline-audit.mjs#L58) 两种都建索引（`WID2ID.set(w)` 再 `set(w.slice(0, 12))`）⇒ 旧行截断是约定内的，不是脏数据。⚠ 我自己 12-01 的第一版 precheck 按 16 位全等比，凭空报了 56 条"wid 不符"——那条读数作废，别照它开账。
- `docs/artifacts/e337-out/chrome-profile-d/**` 下那些 Acrobat/扩展 `.js` 会解析不出权重：那是浏览器 profile 目录，不是冠军产物（`audit-register-coverage` 只扫池表点名的路径，不会被它污染）。

## 五、体量现状（11-30 实测）

| 路径 | 体积 | 备注 |
|---|---:|---|
| `docs/artifacts` | 182 MB | 现役与历史产物面 |
| `scratch` | 836 MB | 其中 `scratch/arms` 2,922 个文件 |
| `champion-map/data` | 44 MB | 含 208 个 `page/*.bak-map-table-*`（`.gitignore:167` 已忽略） |
| 仓外隔离区 | 830 MB | 可删性见 [AUDIT-2026-11-30-quarantine.md](AUDIT-2026-11-30-quarantine.md) |

## 六、修法清单（按代价从小到大）

1. ✅ 已做：`arena-eval` 回补 `R-GD12` 两张条件表（exam + page），覆盖 35/35 齐。
2. ✅ 已做：`MAP-PACK-INVENTORY.md` §三 按 `pool-members.tsv` 重烘成现役 35 枚（旧 23 枚表降级为 `### 3.1 11-24 旧表快照`，没删任何谱系信息）；`README.md:31` 那句改成 `TF-DEWASTE-A1 / RGMN-SOFT-A1 / MN-H2-FIX2`。
3. ✅ 已做：`TK-PG` 补登墓碑行（原第 4 条按口径收敛成这一行，"8 枚退役包"那条作废）。
4. ⏳ 待做（不可逆面，先提案）：`TK-FIELD-H2.bak` 第二段载荷挪去隔离区留证并单载荷化。**注意**：现役装配读的是第一段（`wid` 与池表一致），动权重文件属 AGENTS §10 的"不可逆面"，等用户点头；在此之前由量具的 `⚑` 持续点名。
5. ✅ 已做（11-30 夜班落 D237，12-01 复核条款）：门腿 D237（`probe-instruments`，`np-test.mjs:241` 的 `probe:` 组）——按 §四 的"一条门多件并测"，四条 clause 都在同一门号里（量具在仓 / 现役池 0 缺口 / `--selftest` 判有牙 / 池表漂走必须非零），没另开门号。
6. ✅ 12-01 已做，**而且是本账最该记的一条**：D237 与量具自身都判不出 ③。`audit-register-coverage.mjs` 把 `dupPayload` 只 `say()` 打一行、不进 `bad` 计数，而同一支脚本的成功文案写着"载荷唯一" ⇒ 昨晚 `np-test --part=probe-instruments` 报 33/33 时，那枚双载荷包**已经被量具看见了但没有牙**。修法：`defectCount()` 成为唯一计分处（四腿同源），成功文案改成按总数判定，`--selftest` 加第二条独立变异（把一枚真 .bak 的载荷段重复一次造样本，必须既被点名又计入总分），并让 D237 的 ③ 依赖它。修完当场 exit 7、裁完才回 0。

7. ⏳ **待提案（改在册夹具口径属 AGENTS §10 的不可逆面，不动手）**：难度阶梯账 `tools/diff-ladder-claims.mjs:32` 的 `sigOf()` **钉不住"带内成员换了"这件事**。签名的构成是 `id:kind:eps:epsK:epsMode:ramp:pool:style:poolMix:scriptMix`，其中 `poolMix` 记的是**带名与权重**（`hard=0.5+soft=0.5|else=mid`），不是成员名单 ⇒ 只要带混抽形状不变，把 `hard` 里任意几枚换成别的包，签名**逐字不变**，那张账继续宣称"有效"。
   - 这不是推测：`source` 字段自记 11-24 那次池从 25→22 是**重测过**才更新账的（"后 1500g 实测"），而 11-30 的 `TF-DEWASTE-A1 / RGMN-SOFT-A1` 与本次 `TA-R9` 跨档都**没有触发任何过期**——`ship-pool` 的 D227④ 全绿。
   - 同一个病 §E609 已经犯过一次：10-15 落地"两带混抽"时旧签名逐字没变，账明明换了抽法却还有效，当时是**给签名补了 `poolMix` 一节**才抓住（`diff-ladder-claims.mjs:53-57` 的注释就写着这段）。现在缺的是再补一节：成员名册摘要。
   - 建议形状（**等点头再做**）：`sigOf` 在 `poolMix !== '-'` 的档上追加 `roster=<该档可抽成员的 id:wid8 列表>`（从 `pool-members.tsv` 现读，不新增手工字段）。代价要先认：加了之后 11-24 那批账**当场过期**，必须重跑 `probe-diff-ladder --pool=1 --surrogate=rule --pairs=1 --games=1500 --mode=multi|long` 才能重新声称；好处是"池一改就红"从注释里的承诺变成真的判据。
   - 本班的临时处置：**不动签名**，但换席后把两条 pool 档阶梯重测一遍并把读数写进本账（见 `docs/TRAINING-RUN-LOG.md` 的 `P1-A2` 行），使 README「三条难度阶梯严格单调」这句话仍然有当场出处，而不是靠一张 11-24 的过期签名撑着。
8. ⏳ **待提案（小）**：跨档（同一枚包从 `soft` 挪到 `hard`）**没有工具路径**。`pool-add.mjs:384` 的规矩①"同 wid 已在池就拒绝"使得只能走 `--retire` + 重新 `--id/--pack/--tier`，而 `--retire` 会连着删掉 `skill-report/<id>.json` 的 raw 并把 `pool-history.tsv` 记成"退役"——可这枚包从没离过池。本笔因此直接改表（有 `86b38f8e` / `6ffba72f` 两次"整池重排定硬带"的先例），并**手工**按 `pool-add.mjs:85 syncPoolHistory` 的语义把 `pool-history.tsv` 的 `lastTier` 由 `soft` 改成 `hard`（`wid` 不变、`retiredAt` 必须为空，脚本三条都验了）。要收口的话，正确形状是给 `pool-add` 加一条 `--tier=` 改档模式（复用 `syncPoolHistory` 与 `syncChart/syncSkillPage`），而不是让下一个人再手改两张账。

9. ⏳ **待用户裁（12-01 新出，比本账其它条目都重）**：现役 `soft`→（本笔已跨档到）`hard` 的 `TK-FIELD-H2` 出厂权重到底是哪一枚。
   - 事实：文件原本叠两块；第一块 = `TK-PROTO-F80-A0` 本体（`ccfde311b6c183ae`），第二块 = 研究记录里"正式入池的那枚 HYBRID2"（`29931722587380ab`）。注册表 / bundle / Stage 1/2 / Arena B / promote 全部读第一块 ⇒ **在册的 TK-FIELD-H2 实际是 A0**；而 `selftest3` 一类走 `readPack2` 的量具六天里读的是第二块，所以"35/35 全绿"里那一枚绿的是 HYBRID2。
   - 裁法 A（认定 A0）：现状即答案，接受 `TK-FIELD-H2` **不能当 `--up=` 训练底座**（腿C 红），README 与 `pool-members` 备注写实；HYBRID2 那枚权重按 §24 留在隔离区，不再提入池。
   - 裁法 B（认定 HYBRID2 才是本意）：把隔离区第二块另存成单载荷产物（新 `wid` 进台账），走 `measure-point --bake → promote --dry → 人席 → 6-seed Arena B → pool-add` 全链重新入池；代价是 TK-FIELD-H2 现有读数（含本笔刚拿到的 hard 席位对照、`v2.1.55` 起的 CHANGELOG 账）全部要重算，且它现在占的席位需要重新体检。
   - 两种裁法**都不许**用"把 `readPack2` 改成取第一块"来让分歧消失——那是把历史叠块文件的含义静默改写，正是 §154 教训。
