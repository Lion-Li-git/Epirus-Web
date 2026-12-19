# 探针：壳不变量的 `ok=0` 豁免现在罩着谁（12-20 05:5x）

## 要回答的问题

`HANDOFF-2026-12-20-seat-vintage-closeout.md` §三第 1 条要把"要不要改豁免"交给用户裁，但当时写不出"改了会立刻红几枚"。本探针量这个数。

## 判据的原文（未改动）

`champion-map/viewer.mjs` 的壳自检：

- `RSUBJ(d)`（`viewer.mjs:734`）= `RLONG() ? d.okl : d.oks`，而 `RLONG()` 只看 `st.ftab === 'long'`（`viewer.mjs:733`）。
- `isoBuild()` 内 `viewer.mjs:3399-3404`：只有 `rPt === 1`（这枚在当前主语下**自己声称过线**）的点才参与"壳内/壳外"计数 ⇒ `ok=0` 的成员根本不被"现役池一枚不许落在壳外"（`missPool === 0`，`viewer.mjs:6324`）这条检查。
- 断言标题写"势场档不换主语"，而**桌形档取装载时的 `st.ftab`**：`ftab` 是 hash 键（`viewer.mjs:4897`，还会同步控件以免"控件说谎"），所以两把主语都能无头跑到 ⇒ 本探针跑了 `ftab=long`（缺省）与 `ftab=multi` 两遍。**（本节初稿写过"`ftab` 不在 hash 键里、这条线只管长程桌"，那是只 grep 到 `viewer.mjs:4856` 就下结论造成的错，已作废。）**

## 只读普查（`champion-map/data/feasibility.tsv` × 现役 25 枚）

| 成员 | 档 | `ok` | `okLong` | `okShort` | 栽的线 |
|---|---|---|---|---|---|
| `COMBO5K-MULTI-PPO` | hard | 0 | 0 | 1 | 反弹墙伤害 0.00 ≤ 0.5/局 |
| `TAR9W64-FIX` | hard | 0 | 0 | 1 | 反弹墙伤害 0.35 ≤ 0.5/局 |
| `DIV-LEW-P1` | soft | 0 | 0 | 1 | 反弹墙伤害 0.00 ≤ 0.5/局 |
| `T1b-AB1-CF` | soft | 0 | 0 | 0 | 反弹墙伤害 0.00 ≤ 0.5/局 |
| `V2-E3B-F60-PPO` | soft | 0 | 0 | 0 | 反弹墙伤害 0.00 ≤ 0.5/局 |

- 25 枚里 20 枚三项全 1，5 枚 `ok=0`，且**五枚栽在同一条线**（对面都摆反弹时不是一枪不发）。
- 另有 2 枚 `ok` 是空读（`HL-P18HP-s7` hard ‖ `HP-ARM-SOUP-G` soft），两把桌形表都是 1 ⇒ 它们**被检查**且现在过线。
- `okShort=0` 只有 2 枚（`T1b-AB1-CF`、`V2-E3B-F60-PPO`）⇒ 若把主语换成短程桌，被豁免的就是这两枚，其余三枚会进检查。

## 假想"取消豁免"的红数（临时诊断，用完 revert）

在 `isoBuild()` 里额外记一枚不看 `rPt` 的池外名单，并把条数塞进一条临时 PASS 标题，重烘 `index.html` 后跑：

```
node champion-map/viewer.mjs --fit=data/unified.tsv --preset=all --projcols=1 --verpages=0
node champion-map/shot.mjs "--hash=mode=tree&check=1" --dump --profile=d-probe2
```

读数（现役 25 枚名单）：

```
PASS [12-20 临时] 不看 label 的现役池壳外枚 = 5 → TAR9W64-FIX(rPt=0 场0.000) COMBO5K-MULTI-PPO(rPt=0 场0.000)
  V2-E3B-F60-PPO(rPt=0 场0.000) T1b-AB1-CF(rPt=0 场0.000) DIV-LEW-P1(rPt=0 场0.000) ‖ 按 label 判的 missPool = 0
断言：106 PASS ‖ 0 FAIL
```

⇒ 名单一字未动，**改成"池成员不看 label 必须在壳内"会当场红这 5 枚**，而且它们的场值不是"贴着阈值下沿"，是 **0.000**——点云上被过线枚彻底孤立。原始 stdout 同目录 `shell-exemption-1220-raw.txt`。

短程主语（`#ftab=multi`，无需改代码）现跑一遍：**`105 PASS ‖ 0 FAIL`**，壳断言同档绿 ⇒ 三枚"短程声称过线"（`COMBO5K-MULTI-PPO` / `TAR9W64-FIX` / `DIV-LEW-P1`）在短程壳内，两枚 `okShort=0` 的（`T1b-AB1-CF` / `V2-E3B-F60-PPO`）在短程档被豁免。留痕 `scratch/probe-shell-ftab-multi.txt`（未跟踪，读数就这一行）。

## 结论（供裁定，不代表已改）

1. 这条"豁免"不是漏洞，是这条断言的定义：壳是**过线概率场**，没声称过线的点本来就该在场外。把 5 枚 `ok=0` 的成员硬圈进壳里，等于要求壳去圈不过线的点——那才会让"壳内过线率 > 底率"这条主判据失去意义。
2. 两把主语都能钉（`#ftab=long|multi`），且**两把现在都是绿的**：长程档 5 枚被豁免、短程档 2 枚被豁免，其余池成员在各自档内都真被检查并过线 ⇒ 这条线没有"跑不起来"的死角，也没有潜伏的红。`tools/map-selfcheck.mjs` 只按缺省桌形跑一遍，所以短程档的绿要复现得自己补一次 `#ftab=multi`（这是**运行方式**的问题，不是判据的问题）。
3. 剩下可裁的是**池组成**而不是判据：现役 25 枚里 5 枚（hard 2 / soft 3）面对反弹墙主动伤害为 0，与 §三第 3 条"COMBO2P 线缺的是打穿反弹的能力"是同一维度。这不是门禁坏了，是这批成员的能力剖面如此。

## 补一行对照（同一份 `feasibility.tsv` 现读）

按【反弹墙伤害 ≤0.5/局】这条线数：**5/25 不合格 ‖ 20/25 合格**，且这五枚的 `fails` 里只有墙这一条（没有别的在册线在拖它们）。⇒ 池对反弹墙的整体覆盖是八成，缺的是"打穿"这一维的**机制**（交班 §三第 3 条），不是席位不够；而人类刷反弹能在人席尺上赢那三枚退役件 30% 上下，正是撞在这 5 枚（尤其 hard 那两枚）身上。

## 可选的收口（本夜没做，留给白班点头）

要让短程主语那遍不再靠人手补，最省事的做法是给 `tools/map-selfcheck.mjs` 的视图矩阵加一遍 `&ftab=multi`（**只是多跑一次既有断言，不新增门、不改任何通过线**）。本夜没加的理由：它是运行矩阵而非判据，而两把现在都绿 ⇒ 加与不加都不改变交付；加了则每次图重建多一个 Chrome（本机并发四路，CI 两路）。
