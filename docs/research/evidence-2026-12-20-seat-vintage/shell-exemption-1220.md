# 探针：壳不变量的 `ok=0` 豁免现在罩着谁（12-20 05:5x）

## 要回答的问题

`HANDOFF-2026-12-20-seat-vintage-closeout.md` §三第 1 条要把"要不要改豁免"交给用户裁，但当时写不出"改了会立刻红几枚"。本探针量这个数。

## 判据的原文（未改动）

`champion-map/viewer.mjs` 的壳自检：

- `RSUBJ(d)`（`viewer.mjs:734`）= `RLONG() ? d.okl : d.oks`，而 `RLONG()` 只看 `st.ftab === 'long'`（`viewer.mjs:733`）。
- `isoBuild()` 内 `viewer.mjs:3399-3404`：只有 `rPt === 1`（这枚在当前主语下**自己声称过线**）的点才参与"壳内/壳外"计数 ⇒ `ok=0` 的成员根本不被"现役池一枚不许落在壳外"（`missPool === 0`，`viewer.mjs:6324`）这条检查。
- 断言标题写"势场档不换主语"，但**桌形档也不换**：`hash` 解析（`viewer.mjs:4843-4856`）里没有 `ftab` 这个键，`st.ftab` 缺省 `'long'`（`viewer.mjs:837`）⇒ `tools/map-selfcheck.mjs` 的四个视图全部只在**长程主语**下跑这条线。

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

## 结论（供裁定，不代表已改）

1. 这条"豁免"不是漏洞，是这条断言的定义：壳是**过线概率场**，没声称过线的点本来就该在场外。把 5 枚 `ok=0` 的成员硬圈进壳里，等于要求壳去圈不过线的点——那才会让"壳内过线率 > 底率"这条主判据失去意义。
2. 真正的缺口是另一件事：`missPool` 只在**长程主语**下跑（`ftab` 不可从 hash 切），所以 3 枚"短程声称过线"的成员（`COMBO5K` / `TAR9W64` / `DIV-LEW`）的短程说法从没被这条线校过。要么给 hash 加一个 `ftab` 键（不改判据，只让它跑得起来），要么承认这条线只管长程桌。
3. 剩下可裁的是**池组成**而不是判据：现役 25 枚里 5 枚（hard 2 / soft 3）面对反弹墙主动伤害为 0，与 §三第 3 条"COMBO2P 线缺的是打穿反弹的能力"是同一维度。这不是门禁坏了，是这批成员的能力剖面如此。
