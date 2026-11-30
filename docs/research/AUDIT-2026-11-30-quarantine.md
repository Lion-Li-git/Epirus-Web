# AUDIT · 2026-11-30 夜班 · 仓外隔离区盘点（可删性，早上裁定用）

> 对象：`D:\code\Epirus-Web-artifacts-quarantine\`（AGENTS §24 规定的仓外隔离目录，11-30 实测 **830 MB / 46 个顶层条目**）。
> 方法：只读盘点，**未删、未挪、未改名任何文件**。总量、两处硬依赖、`TK-PG.bak` 副本位置由我本人复核；
> 逐枚 `.bak` 的三分类计数由子代理跑对账得出（下表标 `*`），早上要动手前请对要删的那批再点一次原件。

## 一、总体构成（复核：`du -sh` = 830M）

| 条目 | 体积 | 内容 |
|---|---:|---|
| `cleanup-2026-11-24` | 304 MB | `e337-out` 里的 chrome-profile 159 MB + `scratch/zcode-all-dump.txt` 77 MB + 253 枚 `scratch/arms/*.bak` 59 MB |
| `baseline-c6a62d4f` | 210 MB | 整树快照（4,141 个相对路径） |
| `pool-sim-93b6cde9` | 210 MB | 整树快照（4,141 个路径，与上一份**逐名相同**，仅 17 个文件内容不同） |
| `docs/`（根） | 38 MB | 230 枚 `.bak`（`champion-map/dupes-manifest.tsv` 749 行的去重件） |
| `cleanup-2026-11-29-scratch` | 34 MB | 会话日志类 |
| carriers ×4 + 11-20/23/26/27/28-* + loo + d180 + pilot ×2 | ~21 MB | 退役载体与临时件 |
| 根目录 12 枚 `baseline-*` + 2 个 `.mjs` | ~4 MB | 早期对照权重 |

合计 **1,815 枚 `.bak`（270 MB）与 109 枚侧车**（`*`）。

## 二、`.bak` 对账三分类（`*` 子代理计数，依据 = `registry.tsv` 1,079 行 / `pool-members.tsv` 35 枚 / `page/lineage.tsv` / 现役文档）

> ⛔ **本节口径 12-01 已作废**，留着只为记"当时怎么判错的"。这张表按"是否在 registry/lineage 在册"分 B/C 两类判可删，
> 而**在册 ≠ 有副本**：12-01 用逐文件 `widOf` 与仓内全量 wid 集合硬碰（`tools/quarantine-prune.mjs` 的判据），
> 实测 `cleanup-2026-11-24` 里 **241 枚**、根 `docs/` 里 **134 枚**权重的仓内副本根本不存在 ⇒ 那 50.2 + 14.3 MB 是**唯一副本**，
> 按本表的 B/C 分类会被当成废品清掉。修订后的名单与执行结果见 §六。

| 类 | 枚数 | 体积 | 判定 |
|---|---:|---:|---|
| A 在册有主 | 28 | ~9 MB | 13 枚池权重在两份快照里各存一份副本 + `scratch/arms/R-GD12.bak`（wid 与池表同）+ `TK-PROTO-H2.bak`（wid == 现 soft 席 `TK-FIELD-H2`，字节相同）⇒ **都是冗余副本**，删了也不丢在册件 |
| **A-独有（唯一一份）** | **1 枚 / 3 份副本** | 0.9 MB | [docs/artifacts/TK-PG.bak](../../docs/artifacts) 在 `registry.tsv` 在册，但**仓内已无该路径**（我复核：`ls` 报 No such file）；现存全部三份都在隔离区（`baseline-c6a62d4f`、`pool-sim-93b6cde9`、`cleanup-2026-11-29-tk-proto-h2` 各一份，路径已复核）。它是 `arenaB-conditions-1118*.tsv` 那 1 + 13 行读数的出处 ⇒ **动任何快照之前，先把它按原相对路径挪回 `docs/artifacts/`** |
| B 已被现役取代 | 1,477 | 214 MB | `wid` 在 registry/lineage/dupes-manifest 可查且已不在池 ⇒ 可删候选（留证据链即可） |
| C 孤儿与临时 | 310 | 47 MB | `night2-*` / `nov22-*` 臂、根 `baseline-*` ×12、`test-rare-split` 等，无活文档引用 ⇒ 可删候选 |

**侧车缺口（要点名，别当"成对齐全"）**：1,815 枚 `.bak` 里只有 63 枚带侧车。① 根目录 12 枚 `baseline-*` 有 **9 枚丢侧车**（8k / seg500 / seg1000 变体）——权重在、出处记录没了，删掉就等于把这段历史彻底抹掉；② `cleanup-2026-11-29-tk-proto-h2` 那 2 枚均缺侧车；③ 46 枚"只有 meta 没有 .bak"的孤儿侧车全部位于两份快照的 `evidence-*/packs`，而仓内同名 evidence 目录 `.bak` + meta 成对齐全 ⇒ 不是新事故。

## 三、硬依赖（活代码会读隔离区，删了就不是"回收空间"而是"拆功能"）

| 依赖 | 位置 | 后果 |
|---|---|---|
| 锚挽回扫描源 | [tools/anchor-recover.mjs:24](../../tools/anchor-recover.mjs#L24) 的 `--sources` 默认含 `D:/code/Epirus-Web-artifacts-quarantine`（还有 `Epirus-Web-tables-quarantine`、`wt-repro-1114/1115`） | 删空后，11-19 那次 `docs/ARTIFACT-LOSS-1119.tsv` 的 `missing` 行就再也挽回不了 |
| 去重台账的回连路径 | [tools/dedupe-artifacts.mjs:164](../../tools/dedupe-artifacts.mjs#L164) 的 `quarantineTo` 列 + `--restore/--check`，账在 [champion-map/dupes-manifest.tsv](../../champion-map/dupes-manifest.tsv)（749 行） | ⛔ 本行结论 12-01 更正：`--check` **不**会把账本当引用源（同文件 `:89-91` 的注释正是在规避这件事），所以清掉副本 `--check` 不会红；真实损失只有 `--restore` 对这些行变成 no-op。且 12-01 逐行 `existsSync` 实测：412 行指向隔离区的账里 **393 行的 `quarantineTo` 早就不存在** ⇒ 这本账在本次清理之前就是坏的，"必须同笔改账"的前提不成立 |
| 文档指定的恢复源 | `training/README.md` §75/§81 点名 `cleanup-2026-11-28`（v7 整体退役归档）与 `cleanup-2026-11-24/training/zero-ref-probes` | 这两处是"文档承认的存档位"，保留 |

## 四、可删清单（等用户点头；本轮一格没动）

> 12-01 已按 §六 的字节级修订名单执行完毕（本表的"依据/风险"两列是 11-30 的判断，保留作历史）。

| 路径 | 体积 | 依据 | 风险 |
|---|---:|---|---|
| `pool-sim-93b6cde9` | 210 MB | 与 `baseline-c6a62d4f` 逐名相同的孪生快照，差异仅 17 个文件且都是 git 可复现的代码面 | 内含 `TK-PG.bak` 副本 ⇒ 先挪 §2 那枚 |
| `baseline-c6a62d4f` | 210 MB | 同上（两份快照等于把整棵工作树存了两遍） | 同上 |
| `cleanup-2026-11-24`（除 `training/`） | ~303 MB | chrome-profile、会话 dump、253 枚 arms 属 B/C 类 | 含 `R-GD12.bak` 的池副本，删前确认池包在仓内 |
| `cleanup-2026-11-29-scratch` | 34 MB | 会话日志 | 无 |
| 根 `docs/` | 38 MB | `dupes-manifest` 去重件 + 已死线 | **必须同笔清 749 行账**，否则破坏 `--check` |
| carriers ×4、11-20/23/26/27/28-*、loo、d180、pilot ×2、根 12 枚 `baseline-*`、2 个 `.mjs` | ~21 MB | 退役载体与临时件 | 根 `baseline-*` 丢侧车 ⇒ 出处彻底消失，建议先补侧车再删 |
| **保留**：`cleanup-2026-11-29-tk-proto-h2` 870 KB、`cleanup-2026-11-28` 549 KB、`cleanup-2026-11-24/training` 252 KB | — | 文档指定恢复源 / 在册唯一件 | — |

**可回收合计 ≈ 826 MB**（首波不碰台账纠缠的 ≈ 774 MB；根 `docs/` 38 MB 需与 `dupes-manifest.tsv` 同笔处理）。

## 五、建议的执行形状（明早若点头）

1. 先把 `TK-PG.bak` 从任一快照按原相对路径挪回 `docs/artifacts/`，并在 `archived-pack-meta.tsv` 补登记（对接 [AUDIT-2026-11-30-repo-hygiene.md](AUDIT-2026-11-30-repo-hygiene.md) §1.3 的"8 枚退役包未进归档账"）。
2. 删 = 再挪一层，不是抹除：整体挪进 `Epirus-Web-artifacts-quarantine\_pruned-2026-12-01\`（或回收站），保留相对路径，等用户确认空间后再谈物理清盘。
3. 根 `docs/` 若动，`champion-map/dupes-manifest.tsv` 同笔改账并重跑 `tools/dedupe-artifacts.mjs --check`。
4. 删完再跑一次 `node tools/audit-register-coverage.mjs`——在册有主的那 28 枚副本被删后，池包与 registry 必须仍然全绿。

## 六、12-01 执行记录（用户令「这几个都做吧」）

**判据换掉**：不再按"在册"判可删，改按**字节级唯一性**——一台 `tools/quarantine-prune.mjs` 先把仓内（含 `scratch/`）所有 `.bak/.js` 的 `widOf` 收成集合（实测 3,103 个唯一 wid），再对隔离区每个文件问一句"这枚权重在仓内还有另一份吗"。缺省是干跑，`--apply` 才动；仓内 wid 少于 1,000 或读不出内容的文件超过 400 个 ⇒ 直接拒动（防止判据本身坏了还照着它清）。

| 结果 | 数值 |
|---|---:|
| 挪走 | 14,304 个文件 / **725.1 MB** |
| 判为唯一副本、留在原位 | 392 枚 / 68.6 MB |
| 整棵未动（文档指定的恢复源 + 当天新笔） | 53 个文件 |
| 隔离区总体积 | **830 MB → 79 MB** |

- 挪 = 同卷改名进 `_pruned-2026-12-01/`（保留原相对路径 + `PRUNE-MANIFEST.tsv` 逐文件记原因），再把这一只目录整体送进**回收站**（AGENTS §24 明写的"或进回收站"档）。要还原就从回收站放回，不必经过我。
- 唯一副本的分布：`cleanup-2026-11-24` 241 枚（50.2 MB，`scratch/arms/` 的历史臂）‖ 根 `docs/` 134 枚（14.3 MB，多为 `e513-out/*.js` 旧链产物）‖ 根目录 12 枚 `baseline-*`（每枚 0.3 MB，其中 9 枚本来就没有侧车）‖ `cleanup-2026-11-23` 2 枚。
- 整棵保留：`cleanup-2026-11-28`（`training/README.md` §75/§81 指定的 v7 退役归档）、`cleanup-2026-11-24/training`（同一文档指定的 zero-ref-probes）、`cleanup-2026-11-29-tk-proto-h2`、11-30 的三笔新退役、`cleanup-2026-12-01`（今天的手术留证）。
- **两份整树快照（420 MB）确认零唯一副本**：852 枚包件的 wid 全在仓内另有副本，且"快照里有、仓内没有"的 26 条路径**逐条在 git 历史里可取**（21 枚 `skill-report/*.json` + `training/train-3p.mjs` 等 5 个已退役代码面）⇒ 删掉等于把同一棵工作树少存一遍。

**TK-PG 的处置改了方向**：§五.1 原写"先按原相对路径挪回 `docs/artifacts/`"——12-01 复核本仓约定后**不成立**：`archived-pack-meta.tsv` 20 行里 19 行的表路径都不在盘，退役包不留仓内副本才是既有形状（挪回反而造出唯一例外）。改成：`.bak` 挪去 `cleanup-2026-12-01/docs/artifacts/`（与被删的两份快照逐字节同 sha，另有 `cleanup-2026-11-29-tk-proto-h2` 一份），墓碑行的 `meta_json` 按本表约定换成**原侧车逐字**（侧车一直都在，昨晚"侧车缺失"是我只核了一份），仓内的 `TK-PG.bak.meta.json` 是 git 跟踪件、保留不动。

**清理后的验证**：`audit-register-coverage.mjs` exit 0（35/35）‖ `dedupe-artifacts.mjs --check` 251 条断链，全是仓内侧（11-19 TRIM 与 v7 退役的产物路径），本次一个仓内路径都没动过 ⇒ 条数与清理前同源 ‖ `anchor-recover.mjs --dry` 报「可恢复 0 ‖ 无源 133」——**这个 0 在清理之前就是 0**（清理前我用同一判据扫过整棵隔离区：133 枚 `missing` 锚点在这里一份副本都没有，`tools/anchor-recover.mjs:24` 把这个目录列进 `--sources` 属历史遗留）。控制组跑了：拿 178 枚"在册且在盘"的 wid 当靶，隔离区命中 135 枚 / 288 个文件 ⇒ 匹配链是通的，0 不是接错线。

**留给白班裁的一件事**：`champion-map/dupes-manifest.tsv` 里 393 行 `quarantineTo` 指向已不存在的路径（其中绝大多数在我动手之前就坏了）。要么给这台账加一条"回连路径必须在场"的判据并把死行标出来，要么明确它只当"当时挪走过什么"的历史账——现在它是既不判红也不可用，属 §153 那类"静默空转的账"。
