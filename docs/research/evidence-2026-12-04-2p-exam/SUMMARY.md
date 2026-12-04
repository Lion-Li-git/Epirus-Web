# 2P 考卷 × 池成员矩阵（2026-12-04）

装配：`tools/p2-exam-matrix.mjs` → 对 `champion-map/data/page/pool-members.tsv` 的 36 枚池包逐个调用
`promote-champion2p.mjs --pack=<包> --games=40 --json`；考卷 = `tools/p2-baselines.mjs` 的 20 个脚本基准 × 40 局，
seed 20260207 + i*977，temp 0.15；判据 = 每个基准 >50% 才算 gate 通过。

产物：`matrix.tsv`（逐包逐基准）、`summary.json`（原始读数）。只读量具，不改 bundle/缓存戳。

## 总表

| 带 | 枚数 | gate 全过 | 平均考卷胜率 | 平均通过基准数 |
|---|---:|---:|---:|---:|
| hard | 16 | **1/16** | 85.09% | 17.13 / 20 |
| soft | 20 | **2/20** | 82.78% | 16.80 / 20 |

全过者：`JN-DR`（hard）、`PROTW64-H2-SOFT`（soft）、`LEW64-SOFT-KIT`（soft）。

## 基准级失败频次（hard 16 枚）

| 基准 | hard 均值 | hard 失败 | soft 均值 | soft 失败 |
|---|---:|---:|---:|---:|
| reflectmix | 42.0% | **10/16** | 34.8% | **14/20** |
| defreflectgun | 54.1% | **8/16** | 47.8% | **11/20** |
| beadburst | 52.2% | **8/16** | 59.0% | **9/20** |
| guardgun | 67.2% | 6/16 | 68.0% | 7/20 |
| tankline | 76.3% | 4/16 | 69.9% | 7/20 |
| heavyfire | 74.1% | 4/16 | 69.3% | 5/20 |
| breakdef | 86.4% | 2/16 | 68.4% | 6/20 |
| 其余 13 个基准 | 93–100% | 0–1/16 | 91–100% | 0–1/20 |

失败不是均匀散开的：hard 的 16 枚里，`reflectmix` 失败 10 枚、`defreflectgun` 8 枚、`beadburst` 8 枚、
`guardgun` 6 枚；其余基准大多只在个别包上掉。即 **同一簇反制/珠爆/防御枪基准** 是主要缺口。

## A.2 判读

- **同序，不是反序**：hard 平均考卷胜率 85.09% > soft 82.78%，与 2P 替身阶梯（hard 38.14 < soft 48.59，越低越强）方向一致；
  池的强度带在“脚本考卷均值”上仍同序。
- **但尾部风险不按带排**：hard gate 1/16、soft gate 2/20；3 枚全过者里有 2 枚在 soft。
- **系统性弱，不是散挂**：失败集中在 `reflectmix / defreflectgun / beadburst / guardgun` 四个基准；
  这四格是同一类“反制/珠爆/防御枪”形状，不是每个包各挂一个不同基准。
- **与兜底差距巨大**：`js/bundled-champion.js`（v7，2P 专用训练）是 98.25% / 最低 80%，20 个基准全过；
  现役 36 枚池只有 3 枚全过。2P 池包不是“普遍弱”，是**在 2P 脚本考卷的这几个尾部形状上系统性偏弱**。

## A.3 建议

1. **先改 2P 桌形配额**（不要先开泛化 PPO）：`2:standard ×3` 已随 standard 删除失效；现行 `2:multi / 2:multi4 / 2:long`
   三格要显式写进训练配方，2P 合计权重对齐旧 `2:standard ×3` 的量级。
2. **2P 专项对局要显式覆盖这四个脚本**：`reflectmix`、`defreflectgun`、`beadburst`、`guardgun`；
   只加 2P 人数配额、不换对手，可能仍学不到这些尾巴。
3. **入池闸**：如果要求“2P 考卷全过”，33/36 会被拒，池会缩到 3 枚；现实做法是先把 2P 考卷作为**记录/分带**，
   或只对 2P 槽要求一个子集（例如 20 个里 ≥18 且 reflectmix/defreflectgun 必须过）。这条是产品裁定，不能量具自己定。
4. **不要动 5P 池带/技能覆盖**：本轮矩阵是 2P 口径；5P 的 Batch 2/3 是另一条线，互不替代。

## 复现

node tools/p2-exam-matrix.mjs --games=40 --out=docs/research/evidence-2026-12-04-2p-exam

## 边界

- 20 个基准是脚本，不是真人/替身；结果不能直接当玩家体验。
- 判据“每个基准 >50%”是项目既有的冠军门；它比“平均胜率”严格得多，尾部一个基准就能否掉整包。
