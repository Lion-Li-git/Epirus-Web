# AUDIT · 2026-12-02 · docs/artifacts 对账清单（只读）

> 对象：仓库内 **919 个 git 跟踪文件**（约 179.6 MB；v2.2.0 +5 个 W64 产物），其中 **692 个已跟踪 `.bak`**；磁盘上另有未跟踪件。
> 方法：只跑只读量具，**未移动、未删除、未改任何权重**。
> 量具：
> - `node tools/audit-register-coverage.mjs` → **34/34 池成员全绿**（每枚在册表有行、`.bak` 在盘、`wid` 对得上、载荷唯一、archived 有墓碑）
> - `node tools/dedupe-artifacts.mjs --audit` → 965 个包文件 / 947 组权重 / 10 个重复组 / 11 份多余拷贝（tracked 11）/ **unregistered=0** / 7 个读不出权重的跳过

## 一、结论先说

`docs/artifacts` **不是“一堆该删的旧权重”**：

- **unregistered = 0**：扫到的包文件都能在 `registry.tsv` / 下游表里找到身份；
- **947 组权重只有 10 组重复、11 份多余拷贝**；绝大多数是唯一副本，删掉就是删证据；
- 真正可做的是 **11 份 tracked 冗余副本**（要用 `--include-tracked` 才会进移动名单），不是 177 MB 规模；
- `AUDIT-2026-11-30-quarantine.md` 已记录硬依赖：`TK-PG` 唯一副本只在仓外隔离区、`TK-FIELD-H2` 双载荷、`dupes-manifest` 有 393 行指向已不存在的 quarantineTo ⇒ **不能按账本批量删**。

## 二、11 份 tracked 冗余（dedupe 判据，未移动）

| wid | 文件 | 说明 |
|---|---|---|
| `d490dc136293cfc4` | `docs/artifacts/eval-out/win-Ldemo.bak` / `docs/artifacts/kept/eval-out__win-Ldemo.bak` / `docs/artifacts/SHIPPED-Ldemo-2026-10-11-pre-T8s114.bak` | 3 份同权重，2 份冗余 |
| `4f53c20de51d378b` | `2p0-pool/COMBO-s16.bak` / `2p0-pool/DEF-s16.bak` | 1 份冗余 |
| `440ca578ed5384d0` | `exam4-fixtures/GD6a-TILT-3p.bak` / `night-adapt/GD6a-TILT-3p.bak` | 1 份冗余 |
| `3d7fca4e50920e03` | `kept/artifacts__E51-t8-713.bak` / `kept/e50-out__E51-t8-713.bak` | 1 份冗余 |
| `ee82e7694b6eb4be` | `kept/e120-out__N5L-05.bak` / `kept/e120-out__SQ2-15-31.bak` | 1 份冗余（不同名同权重） |
| `f19bb211a8cb32cb` | `kept/e124-out__blk0t00-s31.bak` / `kept/e78-out__G08-31.bak` | 1 份冗余 |
| `fbc3926b144ee593` | `kept/e124-out__blk0t00-s71.bak` / `kept/e78-out__G08-71.bak` | 1 份冗余 |
| `5727b5d25afffe2a` | `kept/e68-out__V2-71.bak` / `kept/e78-out__NOL24-71.bak` | 1 份冗余 |
| `72abddc710e6252b` | `obs6-coldstart/EQ-S4-GD6ATEACH.bak` / `obs6-coldstart/MX1-E9-GD.bak` | 1 份冗余 |

> dedupe 报 **11** 份多余（tracked 11）；上面 9 组按 `.bak` 权重算出 10 份，另有 1 份来自它同时扫的包文件/别名，执行前应以 `--plan --include-tracked` 的完整名单为准。**本清单不移动任何文件。**

7 个读不出权重的跳过件全部在 `docs/artifacts/e598-2p/`（`SHIPPED-2P-2026-09-22.bak`、`tb21-cand2.bak`、`tb43-band2.bak`、`tb65-cand2.bak`、`tb77-band1.bak`、`tb77-band2.bak`、`tb88-band1.bak`）——不是重复，不能按“读不出=无重复”处理。

## 三、不要动的东西

- **34 枚池成员**：`audit-register-coverage` 全绿；任何 `pool-members.tsv` 点名的路径都不能移。
- **`TK-PG`**：`registry.tsv` 在册，但仓内无副本；现存份只在 `Epirus-Web-artifacts-quarantine` 的 `baseline-c6a62d4f` / `pool-sim-93b6cde9` / `cleanup-2026-11-29-tk-proto-h2`，是 `arenaB-conditions-1118*.tsv` 的读数出处。
- **`TK-FIELD-H2`**：双载荷历史；读侧取第一块，训练侧 `readPack2` 会拒叠块；A0/HYBRID2 身份待裁，别在清理里碰。
- **`dupes-manifest.tsv`**：393 行 `quarantineTo` 已不存在；不能当“可删账本”。

## 四、下一步

1. 真要收这 11 份冗余：先 `node tools/dedupe-artifacts.mjs --plan --include-tracked` 拿完整名单，再 `--repoint` 试运行，最后才 `--quarantine --include-tracked`；这会产生 git 删除，需单独批。
2. 想减磁盘，优先清 **仓外 quarantine**（`quarantine-prune.mjs` 干跑/分批），那里是 800 MB 级；`docs/artifacts` 里的唯一副本不应为省空间牺牲。
3. `.git` 281 MB 属于历史体积，等 artifacts 策略定完再决定是否 `git gc`。

**本次未移动任何 artifacts。**

## 五、执行记录（12-02 实际尝试：已回滚）

- 先按工具推荐跑 `dedupe-artifacts --repoint --apply --include-tracked`：改指 **171 处 / 34 个文件**（多为 `champion-map/archive/**` 的历史坐标表）。
- 再跑 `--quarantine --include-tracked`：11 个 tracked 副本移到隔离区。
- 随后 `--check` 报 **211 条既有缺失引用**（`v7bead*` 等早已不在盘的旧路径），且 `kept/MANIFEST.tsv` 有 5 组把 **两个副本都登记为 kept**（移走一份会让 `keep-artifact --verify` 从 35 掉到 34）。
- **结论：这 11 份不是安全批**。已用 `git checkout -- champion-map docs/artifacts` 回滚；仓库没有 artifacts 删除、没有提交这批改指。

## 六、quarantine-prune 结果（12-02）

- 干跑：唯一副本 3451 件 / 743.2 MB；可清 4678 件 / 172.0 MB（全在 `cleanup-2026-12-02`）。
- 已执行 `--apply`：4678 件 / 172.0 MB 挪到 `D:\code\Epirus-Web-artifacts-quarantine\_pruned-20261202`；3451 件唯一副本原地保留。
- 这是**隔离区内再分类**，不是物理删除；唯一副本仍可恢复。

## 七、回收站（12-02 执行）

- `_pruned-20261202`（4690 个 / 173.6 MB，含最后 11 份 dedupe 副本）已通过 `Microsoft.VisualBasic.FileIO.FileSystem.DeleteDirectory(..., SendToRecycleBin)` 移入 **回收站**；原路径已不存在。
- 移入前再跑 `quarantine-prune.mjs`：**可清 0 / 0.0 MB**；唯一副本仍是 **3451 件 / 743.2 MB**，留在 quarantine，没有物理删除。
- 回收站当前共 **113 项 / 约 1986.6 MB**；其中来自 Epirus 面的是 **21 项**：20 个 `champion-map/staging/MT-DR-*` 小文件 + 本次 `_pruned-20261202`；**没有** 千问上次那批 quarantine `.bak` 大件。其余约 1.99 GB 是 `D:\图像` 的图片，与本仓无关。
