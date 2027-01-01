# data/ — 统一页面数据（2026-12-19）

页面只读 **`unified.tsv`**（一行 = 一份权重），由 `champion-map/pipeline/build-unified.mjs` 自动生成。
重建命令：`node champion-map/rebuild-map.mjs`（build-unified → viewer → 页内自检）。

## 活跃表
| 文件 | 用途 |
|---|---|
| `unified.tsv` | **唯一页面表**：身份/血统、features、投影、四格卷读数、Δε、feasibility 短/长程、冠军池、promote 裁决、技能字段、元数据 |
| `registry.tsv` | 权重身份/家族/父边原始注册表 |
| `features.tsv` / `projections.tsv` | 行为特征 / t-SNE 投影源 |
| `readings/current.tsv` / `readings/h5-frozen.tsv` | 原始读数（unified 自动汇总） |
| `rulers.tsv` / `batches.tsv` | 当前尺与夹具身份（unified 自动写入 meta 列） |
| `feasibility.tsv` | 短/长程判定输入（unified 自动合并 okShort/failsShort/okLong/failsLong/g2） |
| `fit.tsv` | 页面 fit 说明（unified `_fit`） |
| `page/lineage.tsv` | 家族/父边输入 |
| `page/pool-members.tsv` / `pool-history.tsv` / `promote.tsv` | 冠军池与进池裁决输入 |
| `page/slot-timeline.tsv` / `slot-history.tsv` | 上线槽位身份输入 |
| `arena-league-1214.tsv` / `arena-league-1214-page.tsv` | 现行 24 锚 Arena 联盟标定表（`tools/arena-eval.mjs` 输入） |
| `arenaB-conditions-1214.tsv` / `arenaB-conditions-1214-page.tsv` | 现行 Arena 逐次测量条件留痕（`arena-eval.mjs` 追加、`audit-register-coverage.mjs` 对账） |
| `exam4n-arena-1214.tsv` / `exam4n-arena-page-1214.tsv` | 现行 Arena 逐包得分表（`measure-point.mjs` / `arena-eval.mjs` 写入、`audit-register-coverage.mjs` 对账） |
| `arena-noise-floor-1214.tsv` | 现行 Arena 批间噪底账 |
| `behavior-signatures.tsv` | 现行 87 维行为签名表（`measure-point.mjs` 写入、`proj-tsne.mjs` 读取） |

## 自动更新规则
- `rebuild-map` 每次都会重跑 `build-unified`，自动刷新：当前 A/B 尺四格读数与计数、`Δε`（按完整覆盖选贪心尺，页面尺变化不影响原始贪心读数）、features、投影、短/长程 feasibility、池层、promote 裁决、家族/父子身份。
- `Δε = 页面综合分 − 贪心综合分`；口径固定：贪心 A = 同一把逻辑尺的两批互不重叠读数 `a-v2coop-exam-1118`（1043 包）+ `a-v2coop-exam-1213`（43 新包，重叠 0）；贪心 B 现行 = **`b-arena6-pl-1214`（6 种子均值 · s82200–s87200 · 1269 枚，`install-arena6-b-axis --secondary` 登记，2027-01-02 夜）**，写入 unified 新列族 `De6/DeL6`；旧单种子 `b-arena-pl-1214` 整批留档，`De/DeL` 列逐字保留为历史口径（同枚对比实测：183/1269 枚符号翻转 ⇒ 旧账近零区多为种子噪声，别再引用 De 判方向）。四格必须齐全，缺格才判未测，不按包动态换尺。
- 旧 `display.tsv`、`build/`、`page/coords.tsv`、旧 `1118`/`1213` 读数与派生表已移入 `champion-map/archive/2026-12-19-legacy-data/`；页面只读 `unified.tsv`。
