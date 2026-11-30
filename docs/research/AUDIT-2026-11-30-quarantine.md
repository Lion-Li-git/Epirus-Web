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
| 去重台账的回连路径 | [tools/dedupe-artifacts.mjs:164](../../tools/dedupe-artifacts.mjs#L164) 的 `quarantineTo` 列 + `--restore/--check`，账在 [champion-map/dupes-manifest.tsv](../../champion-map/dupes-manifest.tsv)（749 行） | 删根目录 `docs/`（38 MB）会让这 748 条账指向空路径 ⇒ **必须同笔改账**，否则 `--check` 永远红 |
| 文档指定的恢复源 | `training/README.md` §75/§81 点名 `cleanup-2026-11-28`（v7 整体退役归档）与 `cleanup-2026-11-24/training/zero-ref-probes` | 这两处是"文档承认的存档位"，保留 |

## 四、可删清单（等用户点头；本轮一格没动）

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
