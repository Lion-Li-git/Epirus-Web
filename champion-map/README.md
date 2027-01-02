# `champion-map/` —— 冠军谱系图 + 数据仓（读我）

> 目的：**找数据不用翻目录**。这个目录同时装四样东西 —— ① 谱系图/趋势/技能覆盖三张单页与其源码；② `data/` 统一数据真源；③ `chain-evidence/` 非图纯中转链证据；④ `pipeline/` 与辅助脚本。
> 规矩：`_` 开头的都是临时产物（`.gitignore` 已挡），**别把它们当数据源**；现役数据真源一律在 `data/` 下。

## 一、我要找什么 → 看哪个位置

| 我想知道 | 看这个 | 说明 |
|---|---|---|
| **现役冠军池名单（24 枚）** | [`data/page/pool-members.tsv`](data/page/pool-members.tsv) | 列：`id wid path tier invited promoteVerdict seatKill addedAt note`（`hard 12 / soft 12`，`invited=0`） |
| **全图谱注册表（1,301 枚）** | [`data/registry.tsv`](data/registry.tsv) | 唯一在册真源：`pack_id path ver fam fam_label ts wid parent*` |
| **统一展示总表（编译产物）** | `data/unified.tsv` | 由 `pipeline/build-unified.mjs` 生成，不手改 |
| **血缘与父边证据分级** | `data/page/lineage.tsv` | `hash` / `seedpack-wid` / `soup` 为实线实证；禁全量重跑 `lineage.mjs`（`AGENTS.md §35`） |
| **非图纯中转链证据** | [`data/chain-meta.tsv`](data/chain-meta.tsv)（说明见 [`chain-evidence/README.md`](chain-evidence/README.md)） | 200 行轻量台账（`251.1 KB`，替代 `70.91 MB` 中转 `.bak`），供 `add-point` / `pipeline-audit` 验链 |
| **池成员两级技能覆盖报告** | `skill-report.html` + `data/skill-report/` | 由 `build-skill-page.mjs` 生成；夹具锚在 `data/skill-report/fixtures.tsv` |
| **某枚包能不能上槽** | `data/page/promote.tsv` | `promote-champion` 落盘结果 |
| **人席回归基准** | `pool-seat-90210.tsv` / `pool-seat-90211.tsv` | 双种子 canonical 人席结果；历史原始回执为 `seat-raw-*.txt` |
| **重复包与别名** | `dupes-manifest.tsv` / `coords-aliases.tsv` / `pack-aliases.tsv` | 与去重及别名解析配套 |
| **历史归档表** | `archive/` | 旧批次与 `2026-12-19-legacy-data/`（不进 git，仅本机留档） |

## 二、页面（产物，不许手改）

- `index.html` —— 谱系图主页面（由 `viewer.mjs` 烘焙；改源码后跑 `node champion-map/rebuild-map.mjs`）。
- `trends.html` —— A/B/C 考卷趋势独立页（由 `pipeline/build-trends.mjs` 生成）。
- `skill-report.html` —— 现役池技能覆盖与效用普查页（由 `build-skill-page.mjs` 生成）。
- `viewer.mjs` —— 主页面源码（内含 106 项页内自检；`node champion-map/lint-viewer.mjs` 可预检）。
- `shot.mjs` —— 无头 Chrome 截图与页内自检跑手（2027-01-02 起临时 profile 走系统 `os.tmpdir()` 并自动清理，不再写入 `docs/artifacts/e337-out/`）。
- `data/` + `pipeline/` —— 统一数据管线：详见 [`pipeline/README.md`](pipeline/README.md)。
- `rebuild-map.mjs` —— 页面唯一入口：`build-unified` → `build-trends` → `viewer` → `shot` 页内自检。

## 三、`attach-*.mjs`：每列一个脚本

| 脚本 | 补什么 |
|---|---|
| `attach-hp.mjs` | `Hp`（页面口径的夺冠率） |
| `attach-hlong.mjs` | `Hlong/Hplong/Flong/okLong/failsLong`（长程考卷） |
| ⚑ **`okLong` 的 `-`** | 它来自 `feas.mjs --allLong=1` 的分片表：`0`/`1` = 判过/判不过；**`-` = 介入实验臂**（`t5-*-ringon/ringoff` 那 5 枚），**不是候选包、按设计不跑可行性子集** —— 不是漏测，也不参与任何筛选 |
| `attach-sc.mjs` | `sc`（当选面打分） |
| `attach-exam-stamp.mjs` | `examA/examAL/examBs/examBl/examFix/examC` 六列（考卷批次戳；`--check` 只读） |
| `attach-kin.mjs` | 亲缘/父子边 |
| `attach-path.mjs` | 谱系路径 |
| `attach-dup.mjs` | 重复标记 |

## 四、命名约定

- **`_xxx.tsv` = 临时/中间产物**，gitignore 挡着，**不是数据源**（例：`_e1-arms.tsv`、`_pf-K2.tsv`）。
- **`eNNN-*.tsv` = 研究日志 §ENNN 那一段的落盘**（`docs/research/logs/` 里能按编号查到来龙去脉）。
- **`*-2026-MM-DD.tsv`** 带日期的 = 某一天的快照，**会被更新**，引用前先看 mtime。

## 五、三条使用纪律（踩过的坑）

1. **`coords.tsv` 不手改**：它由九步链生成；手改会在下次重建时被覆盖，而且会让页面显示与表不一致。
2. **`index.html` 不手改**：它是产物，改源码再重烘。
3. **口径要写清**：同一枚包在 `holo.tsv` 有两个送盾数（裸包 `holoOther` 与开档 `holoOtherPrior2`），**报告里引哪个要写明**；H5 是冻结旧尺，F/rank 是旧尺出厂账，页面名次按 C·R 重算。

## 六、常用命令

```bash
node champion-map/rebuild-coords.mjs          # 重建 coords.tsv（九步链）
node champion-map/attach-hlong.mjs --check    # 检查长程列在不在
node champion-map/rebuild-map.mjs             # 页面唯一入口：戳 → build-view(data) → viewer → shot 105/0
node champion-map/pipeline/measure-point.mjs --pack=<权重> --id=<id> --ver=2.0  # 新点四腿+feas+投影
node champion-map/pipeline/validate.mjs --strict   # 数据模型门；--bake 会跑页检
node champion-map/viewer.mjs                  # 仅当 data/build/coords-view.tsv 已是最新时才直接烘
node tools/promote-champion.mjs <pack> --dry  # 单枚上槽体检（≈2.5 分钟）
node tools/probe-pool.mjs --subject=<pack>    # 池尺对打（默认 support=2）
node tools/behavior-profile.mjs --champion=<pack> --buckets=1   # 行为画像 + 攒 ep 时机分桶
```

> 数据在哪：**产物本体在 `docs/artifacts/`**（多数被 `.gitignore` 挡，只在本机）；这个目录只放**表与页面**。

## 七、2026-11-06 清理（260 → 221 份）

- **删掉作废的分页图**：`index-2v-18.html` / `index-2v-20.html` / `index-2v-all.html`（共 3.4 MB）。三合一之后只有 `index.html` 是产物；
  页面自检四视图仍 99 PASS / 0 FAIL。要读旧版：`git show <old-commit>:champion-map/index-2v-18.html`。
  ⚠ 退役当夜只删了产物、没拆生成器（`--verpages=1` 与 `rebuild.sh` 还各烘一遍 ⇒ 跑完整链会把这三页和那条覆盖缺口一起长回来）。
  11-06 深夜拆干净：`VERPAGES` 恒为空表、`--verpages=1` 响亮拒绝（exit=2），`rebuild.sh` 那三行删除；拆前后各烘一遍产物**逐位相同**，所以这条不动页面。
- **搬走 25 份零代码引用的数据回执** → `docs/research/archive/2026-11-06-champion-map-cleanup/`（`INDEX.tsv` 是逐份对照表）。
- **原地没动的**：所有 `.mjs`（脚本是别条链的入口）‖ `*epsfull*` / `*ruler*`（`rebuild-coords.mjs` 按名字反推口径表）‖
  `feas-*`（`attach-hlong/hshort` 通配读）‖ `coords*` / `point-data*` / `lineage*` / `pool-*`（页面与池的真源表）。
- 判据写在 `docs/research/archive/README.md` 的 2026-11-06 那两节（含一次如实记录的事故：第一遍判据太宽，11 份未跟踪文件被误删且不可恢复）。

## 八、2026-11-07 整理（229 → ~100 项）+ H 系列改名 H5 参照系

- **归档**：`archive/`（103 份：已并入联合表的历史批次 e608~e825 对、一次性探针、退役分页图、旧考卷快照；`archive/README.md` 有逐组"信息现居地"对照表）。
- **建造源归拢**：`build-1105/` 与 `packs/` 已移入 `archive/2026-11-11-legacy-data/`（冻结输入/旧实验包；页面与新链不再读）。
- **留下的判据**：活脚本 + 活表全在顶层；`pool-seat-ml2-*`（ship 门读）、`holo.tsv`（promscan 读）、`oldpacks.tsv`（dedupe 门读）等真活件逐一核过引用才留；`panel/feas-s*/duel/fit/coords-projcols` 已迁入 `data/` 或归档。
- **H 系列改名（用户令）**：旧 5P 单卷读数整族改参照名 —— `H→H5 ‖ Hp→Hp5 ‖ De→De5 ‖ Hlong→Hlong5 ‖ Hplong→Hplong5 ‖ Flong→Flong5`，
  五张 coords 表 + viewer（字段/图例/tooltip/页检）+ attach-hp/hlong/sc + switch-gear/fold/dups/rebuild/repair + night6-join/r64-attach 全链同步；
  仪器 `eps-full` 的 `page/d` 输出 schema 不变（历史考卷表保持可比）。**H5 已退出页面主排序，只留参考**：旧 926 行冻结在 `data/readings/h5-frozen.tsv`，新点不再写 H5/F/rank。
