# FINDING — 2027-01-01 通宵阶段一：全库 Arena 6 种子对齐（`--recompute-nf`）

> 提交点：`fix`/`feat` 之后，阶段一产物落盘即记。原聚合-only 产物 `champion-map/data/arena-6seed-1214.tsv` 已于 2027-01-01 午班由含 8 格明细的 [`champion-map/data/arena-6seed-cells-page-1214.tsv`](../../champion-map/data/arena-6seed-cells-page-1214.tsv) 严格超集取代并隔离至仓外（主 B 轴已切至 `b-arena6-page-1214`）。
> 工具：`node tools/arena-6seed-backfill.mjs --jobs=12 --recompute-nf`；启动接线自证 3/3 最大偏差 `0.0000pt`；总耗时 **158.5 min**（实测吞吐 0.78–0.86 seed/s，`7459` 个种子任务）。

## 一、验收（脚本化只读核对，全绿）

| 项 | 结果 |
|---|---|
| 行数 / 去重 `pack_id` | `1280 / 1280` |
| `fp = 7da4f9a6` 不符 | `0` |
| `seeds = 6` 不符 | `0` |
| `nShort = 6` / `nLong = 6` 不符 | `0 / 0` |
| `rShortSD` / `rLongSD` 缺失 | `0` |

## 二、现役 24 枚 6-seed 汇总（`champion-map/data/page/pool-members.tsv` 对表）

- **HARD**（12）：`rAll` 均 **68.93**（最低 `GMS-78` 37.9），`rShort` 均 **65.57**，`rLong` 均 **72.77**。
- **SOFT**（12）：`rAll` 均 **26.85**（最高 `MR-HL-R1` 90.8），`rShort` 均 **23.30**，`rLong` 均 **30.17**。
- **跨带倒挂**：`rAll` **17/144 (11.8%)**；`rShort` 11/144；`rLong` **22/144**（长程错位最重）。
- **单种子 SD 中位**：`rAll 8.16pt` / `rShort 12.30pt` / `rLong 9.91pt`。

### 边界包（值得回看分带）

| 包 | 带 | rAll | rShort | rLong | 备注 |
|---|---|---:|---:|---:|---|
| `MR-HL-R1` | soft | **90.8**（全池第 2） | 48.6 | **132.3**（全池第 1） | 长程极端特化；高于 hard 中位 73.9，放 soft 明显错位 |
| `EH-F65` | soft | 62.4 | 50.7 | 74.4 | 高于 4 枚 hard（BT-AR15-S30 56.9 / FS-TR-BT3 52.4 / V3-CMBS 46.6 / GMS-78 37.9） |
| `FS-CS7-MT2` | soft | 51.3 | 38.4 | 64.2 | 高于 3 枚 hard |
| `GMS-78` | hard | **37.9**（hard 最低） | 30.2 | 45.8 | 仅略高于 `V3-D1221-CMN2` 37.5；与 `AP4V-80` JSD=0.0210 |
| `V3-CMBS` | hard | 46.6 | 35.6 | 57.8 | 短程弱、长程中 |
| `FS-TR-BT3` | hard | 52.4 | 47.4 | 57.8 | — |

- `hard` 中 `rAll≥60` 仅 **8/12**、`rShort≥50` 仅 **9/12**（`GMS-78 rShort=30.2`、`V3-CMBS 35.6`、`FS-TR-BT3 47.4`）⇒ 2B 自设增强门（`rAll≥60 && rShort≥50`）比 4 枚现役 hard 还严，已写入计划口径备注。
- 完整 24 枚排序表见运行记录 `C:/Users/14765/AppData/Local/Temp/epirus-research/6seed-summary.txt`（不入仓）。

## 三、盘外高分候选（下一步 2B 用）

- 非池且 `rAllMean≥60 && rShortMean≥50`：**84 枚**（全部有在盘路径，无缺件）。
- 前 5：`CS3-ISLAND` 148.8 / `PR-D1H-BT6` 130.6 / `MN-A6-U1S55` 128.8 / `V3-HOLO-P12-P1` 126.0 / `Z0-P28-S11PPO` 125.7。
- 旧技能报告只覆盖其中 12 枚且无现行指纹，**mine 有效性须在现行规则下现测**（本夜用 `pool-skill-report --stage=1 --candidate=... --out=scratch/2b-skill` 对全部 84 枚重测；结果见 HANDOFF）。
