# data/ · champion-map 统一数据模型（2026-11-11）

> 源头：registry/rulers/batches/readings/features/projections/display/feasibility。
> 页面：build-view 编译 build/coords-view.tsv，rebuild-map 吃它；viewer 不再读旧 coords-projcols/feas/panel/duel。
> 换尺：在 rulers.tsv 加一行 + 追加 readings；把同轴旧尺标 reference；projections.tsv 不动。

| 文件 | 粒度 | 说明 |
|---|---|---|
| registry.tsv | 一行 = 一份权重 | id/path/ver/fam/fam_label/lineage/ts/sha256/status + 血统列（wid/metaSeed/nameSeed/parent/parentOf/parentName/parentSrc/tsSrc/融合 2/3 组）‖ **唯一真源**：家族号与 2.0 血统都只在这里存一份；`lineage.tsv` 由 `lineage.mjs` 从本表生成（`D234 ⑫e/⑫f` 两头对账）。2026-11-23 起 `lineage-g3.tsv` 已退役 |
| archived-pack-meta.tsv | 一行 = 一枚归档旧包 | 18 枚归档 1.8 包的 wid/ts/gens/seed/hotstartFrom/meta_json（不靠旧 packs/ 或 archive/ 路径重扫） |
| gate-arms-2026-10-09.tsv | 1.8 臂线批次表 | `lineage.mjs` 拆分 1.8 臂家族（fam 8/11/12）所需配方表 |
| arm-parents.tsv | 臂级父指针参考表 | `lineage.mjs`/`audit-parent-evidence.mjs` 三级父边参考（原 `_e330-armparent.tsv`） |
| rulers.tsv | 一行 = 一把尺 | axis/status(current/reference/frozen)/fixture/batch/formula |
| batches.tsv | 一行 = 一次考试批次 | batch_id/ruler/axis/fixture/champ/run/source/rows |
| readings/current.tsv | 长表 | pack_id,ruler_id,cell,horizon,value,n,batch_id |
| readings/h5-frozen.tsv | 宽表 | 旧 926 行 H5 参考；frozen，不更新；新点不写 H5/F/rank |
| feasibility.tsv | 一行 = 一份权重 | 混合桌 ok（旧）+ okLong/okShort/fails；viewer 绿环读纯桌列 |
| display.tsv | 一行 = 一份权重 | viewer 全部展示列（146 列）；旧 926 + 新点都在这里，不再依赖 coords-projcols |
| features.tsv | 一行 = 一份权重 | 行为列（rounds/dmg/.../S/Geff） |
| projections.tsv | 一行 = 一份权重 | xt/yt/xt3/yt3/zt3/xt18/yt18/xt20/yt20；换尺不动 |
| fit.tsv | 宽表 | 页面 fit 说明 |
| exam4n-arena-1118.tsv / exam4n-arena-page-1118.tsv / arena-league-1118.tsv / arena-league-1118-page.tsv | 一行 = 一份权重 ‖ 一枚锚 | **Arena B 轴的测量原件**（11-18 起 B=current=`b-arena-page-1118`）：联盟表存 24 枚锚的 path/era/role 与各向 r，读数表存 2/3/5/8 格 × short/long 与 arS/arL/arR。产=`tools/arena-eval.mjs`（⚠ `--dose` 默认是 exam，不是 page），接=`tools/attach-arena.mjs` |
| arena-noise-floor-1118.tsv | 一行 = 一份权重 | **Arena 这把尺的种子噪声地板**：6 粒 seedBase（82200 起步、步长 1000）的 `rAll` 中位/极差/逐粒值（pt）。产=`tools/arena-noise-floor.mjs`，它每次先做接线自证（复算对不上在册 `arR` 就直接红）。⚠ 判读用**批间 σ**（由逐粒值现算），不用极差——`docs/POOL-CONTRACT.md` §5.2：极差随批数增大，6 批 E[极差]≈2.33σ，拿它当 σ 会把尺子看粗一倍。冠军池入池的**第三道留痕只存这一份**，`page/pool-members.tsv` 按 id 引用、不复制读数（11-17 家族号那次的教训）。`fp` 列（12-07 夜班加）= 这行读数是在哪套规则下测的（`tools/rules-fingerprint.mjs`）；**旧行留空 = 指纹未知**，`tools/audit-register-coverage.mjs` ⑤ 对"带 `fp` 却与现行不符"计分成缺口，对"没有 `fp`"只按 `at` 报陈旧数不判红 |
| page/lineage.tsv | 一行 = 图上一点（**生成物**） | `lineage.mjs` 只从 registry 生成；viewer 吃这份上色与画父边。`rebuild-map` **不跑生成器** ⇒ 手改这里或改完 registry 不重生成，由 `D234 ⑫f` 抓 |
| page/lineage-g3.tsv | **已退役（2026-11-23）** | 200 行血统已并入 registry；10 枚无身份孤行归档在 `champion-map/archive/lineage-g3-orphans-2026-11-23.tsv`，不再参与管线 |
| page/coords.tsv / pool-members.tsv / promote.tsv / ship-times.tsv / slot-*.tsv | 页面元数据 | viewer/slot-identity 的页面输入；P0 从根目录迁入，根目录不再放这些表 |
| build/exam-view.tsv | 视图 | readings + rulers；与 coords-gen3 逐值对照 |
| build/coords-view.tsv | 页面视图 | display + canonical 编译；rebuild-map 直接吃 |
| build/report.json | 报告 | 行数/覆盖/对照 max diff/文件 sha（gitignore） |

新点测量+进图：node champion-map/pipeline/measure-point.mjs --pack=... --id=... --ver=2.0 [--bake]
只喂已有数据：node champion-map/pipeline/add-point.mjs --pack=... --id=... --readings=... --display=... [--projections=...] [--bake]
换尺接口：node champion-map/pipeline/rulers.mjs --set-current=<ruler_id>
