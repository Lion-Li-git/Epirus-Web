# FINDING · 2026-12-08 家族划分审计（谁和谁真是同一条线，用什么证据判）

> 起点：用户 12-07 夜点名「家族 15 一半是实验臂，一半居然是 v7 对照」，并要求把 v7 部分归到合适的 v7 家族、把实验臂与附近方法相近的归在一起，以缩减家族数。
> 本文件的每一条挪动都要三样证据之一（目录波次 / 父边归属 / 时间跨度），**不接受"标签读起来像"**。

## 一、归属到底住在哪张表（先纠正一处容易搞错的事实）

- 唯一真源 = `champion-map/data/registry.tsv` 的 `fam` + `fam_label` 两列（1,154 行在册，fam 0–29 共 **30 族**）。
- 生成物 = `champion-map/data/page/lineage.tsv` 的 `fam` + `famLabel`（同为 1,154 行）。
- **两表逐 id 对账：fam 与标签零漂移**（30 族逐族计数完全相等，总和 1154 = 演化图节点数）⇒ 不存在"两张表各说各话"，之前有过的分叉已被 12-07 白天那次 `00d423c3` 统一掉了。
- `display.tsv` **没有 fam 列**（它有 `lineage`），页面按 fam 上色走的是 `viewer.mjs` 里的 `FAMLAB`（烘进 `index.html`）。

现役 26 枚池成员的族分布：fam 28 = 13 枚 ‖ fam 29 = 13 枚（挪动之后变成 10 / 16，见 §三）。

## 二、判定用的三样证据（脚本 = `check-family-merges.cjs`）

| 候选挪动 | 挪动枚数 | 时间跨度 | 目录波次 | 父边落在接收族 | 结论 |
|---|---:|---|---|---:|---|
| fam15 的 v7 对照 → fam11 | 6 | 11-03 | `scratch/ga-arms/`（v7 面 GA 与 2.0 腿同批） | —（父是 `T8-s114`，就在 fam11） | **做**（用户点名，且 fam≥14 里 `ver=1.8` 只有这 6 枚） |
| fam15 余部 → fam14 | 25 | 11-01→11-05 | `docs/artifacts/2p0-pool` ×6 ‖ `scratch/ga-arms/*` | **19 / 25** | **做**（根就扎在 fam14 产线） |
| fam12 → fam11 | 13 | 10-08 单日 | `e514/e518/e521-out`，其中 e521-out 与 fam11 重叠 | 父边记 wid 串，解析不了 ⇒ 不作反证 | **做**（同日同波次，fam11 标签早已点名 COUNTER_OPPS） |
| fam22 → fam21 | 13 | 11-14→11-18 | `docs/artifacts/obs6-coldstart` 12/13 对 5/8 | 1 | **做**（同底座批的两条入口：无教师冷启 vs v7 教师蒸馏） |
| fam28 的 PFSP 批 → fam29 | 6 | 12-06 单日 | `docs/artifacts/*.bak` | 6（PFSP 六枚互为一族） | **做**（fam29 的标签主语就是「PFSP/齐刷」，12-07 白天刚统一过） |
| **fam20 → fam19** | 4 | 11-12→11-14 | `exam4-fixtures` ‖ `scratch/arms` vs 接收方 `night-adapt`×22 ⇒ **完全不同** | **0**（2 枚父在本族、2 枚无父） | **⛔ 不做** |

⚠ `fam20 → fam19` 这条是子代理盘点报告里的建议，理由写的是「`MSB18-*` 本身是 MSB 系列件 + 两族共享 `KDO5-seed` 永久阻断账」。
后者是**行政关联**（同一批随机种子没播种所以都不可比），不是训练方法同源；而目录与父边两项证据都反对。⇒ 拒绝。
这条留下来当反面教材：**"共享一条阻断账"不等于"同一条线"**。

净效果：fam **12 / 15 / 22** 三个号退役不复用（新包继续 `maxFam+1`，fam 29 号不动 ⇒ 不违反 12-07 白天"不另立 fam=30"的口径），家族数 **30 → 27**。

## 三、执行与波及面

- 执行载体：`champion-map/pipeline/reclassify-family.mjs --plan=family-plan.tsv`（先 `--dry` 再 `--write`，**双写** registry 与 lineage 两表）。
- 计划表 216 行 = 五个被改标签族的全部成员（工具的 `:38-40` 会检查"同族未迁移成员标签必须与计划一致" ⇒ 改标签就必须整族全列，这是 12-07 白天 `00d423c3` 改 fam29 时 24 行全列的同一形状）。
- 重烘链：`rebuild-map.mjs`（②投影 → ②b 视图/坐标 → ③a `check-lineage` → ④趋势页）→ `map-selfcheck` 四视图 0 FAIL。
  ⚠ ③ 的 `lineage.mjs` 全量重生成默认跳过（registry 缺 137+ 枚权重，重跑会把家族/父边塌坏 —— §E503），本次挪动**不依赖它**。
- 门禁：`ship-pool` ⑫/⑫b/⑫c/⑫e/⑫f/⑫g 读 fam；`probe-instruments` 只钉列形状；`page/lineage.tsv` 由 `check-lineage.mjs` 逐行对账。
- 不动的东西：任何 `.bak` 权重文件（这 6 枚 v7 对照的权重早在 11-19 清理中丢失，账在 `docs/ARTIFACT-LOSS-1119.md`，本次只动表行）；fam 0（viewer 合成行）；fam 1–6（`GOAL-2026-11-19-ruler-resolution.md` 与 `tools/v7-scan-plan.mjs` 按号取数）；fam 18（含在册夹具件 `exam4-fixtures`，动它属 AGENTS §10）。

## 四、顺带查出来的两处账面过期（不属于挪动，但会误导下一班）

1. `docs/research/ANALYSIS-2026-12-07-pool-and-next.md:17` 写「fam=28 在役 15 ‖ fam=29 在役 11」——现数是 **13 / 13**（v2.2.23–24 又换了一轮，池表赢）。
2. `docs/MAP-PACK-INVENTORY.md` 是 11-24 快照（1,029 枚、fam 0–25），现状 1,154 枚、fam 0–29 ⇒ 整表过期，引用它之前先数一遍 registry。
