# RESULTS: 2026-11-29 多轨训练突破与正式入池报告

**基线**：`v2.1.51`（`60f013d3`，35 枚池 `hard 17 / soft 18`，规则指纹 `c61298e6`）
**结论**：三枚绿色候选（[`MT-H2-S600`](file:///d:/code/Epirus-Web/docs/artifacts/MT-H2-S600.bak)、[`DG-PG2`](file:///d:/code/Epirus-Web/docs/artifacts/DG-PG2.bak)、[`TA-R9`](file:///d:/code/Epirus-Web/docs/artifacts/TA-R9.bak)）全部通过 `selftest3`、Stage 1、小雷/双目标闭环核验、`promote --dry --support=2`、`90210/90211` 人席探针与 6 粒 `Arena B` 测算，已按 `AGENTS.md §20` 完整走完建图（`fam=27`）、替换入池（`MT-PG` / `FC-S1` / `TA-S3-R8` 退役）、Stage 1+2 普查、`bundle --split`、难度阶梯复核与门禁验证；`PROTO-H1` 与 `TK-ARM1/TK-ARM2` 按红线止损淘汰。

## 一、正式入池与替换总览（35 枚池：hard 17 / soft 18）

| 新入池包 (`wid`) | 带位 | 替换旧包 | Stage 1 关键读数 | 专项核验 | `promote` | `90210/90211` `seatKill` | `Arena B` (6 seed) | 地图 `fam=27` |
|---|---|---|---|---|---|---|---|---|
| `MT-H2-S600` (`c26cb4db5d5131b2`) | `hard` | `MT-PG` | `49.67%` / 并集 `18` / 废珠 `34.0%` / `miniT=5(31)` / `drain=12` / `ring=21` | 小雷 **`24` 分**（`0.774`/cast，`railgun:20, tank:2, ring:1`） | 0 阻断（G4 `0.3%/0%` · G5 `0%/0%`） | `0`（max `6.5% / 7.5%`） | `-2.3704pt`（极差 `47.58pt`） | `H=51, S=1.56, skE=20` |
| `DG-PG2` (`56b5149bd92f2fb5`) | `soft` | `FC-S1` | `50.33%` / 并集 `18` / 废珠 `56.3%` / `dualGun=17(117)` / `mirror=4(35)` / `rod=6(35)` | `dualGun` **`93` 次**`双枪射手` 命中；`mirror` `35` 次（`laserEye:1`） | 0 阻断（G4 `2.7%/0%` · G5 `0%/0%`） | `0`（max `3.0% / 5.0%`） | **`+6.8286pt`**（5/6 正，极差 `31.29pt`） | `H=61, S=1.45, skE=21/23` |
| `TA-R9` (`d940327eeb477271`) | `soft` | `TA-S3-R8` | `47.00%` / 并集 `16` / `armor=99` / `tank=28` / `jin=24` / `bagua=92` | `Stage 2` 强度 `21` 技（消融 `7`） | 0 阻断（G4 `24%/7.3%` · G5 `15%/0%`） | `0`（`long` 反弹 `8→1% / 6.5→4%`） | **`+50.1883pt`**（6/6 正，极差 `26.35pt`） | `H=46.4, S=1.98, skE=16` |

## 二、未入池止损分支

1. **`PROTO-H1`（`hard proto` 备份）**：`PG-DR + PH-S2(proto,holo@0.55)` 于 `snap0` 绿但 `proto=0`；`snap1` 与终点出 `proto=3 / holo=24` 但 `selftest3` 腿 C 数值梯度红（结构不连续），止损淘汰，保留 `T65-RINGBEAD`。
2. **`TK-ARM1 → TK-ARM2`（低废 `armor/tank` 备份）**：`TK-ARM1` 起点 `win=45.83%, armor=100, tank=19, 废珠=100.0%`；接 `1800` 局全模式 KL + `ridge` 基线 `TK-ARM2` 虽在 `seg1200/end` 恢复 `selftest3` 全绿并给出 `win=47.33%, union=18, armor=103, tank=22, ring=18`，但电珠样本极少导致 `waste=93.1%(27/29)`，且 `promote --dry` 在 **反弹墙 0 伤害** 与 **`G5[long]=28%>25%`** 两项阻断未过，止损淘汰，保留现役 `AR-TK2`（`TA-R9` 已在 `soft` 将 `armor/tank/jin` 同步拉高）。

## 三、退役与隔离审计（`AGENTS.md §24`）

- 已将退役包 `MT-PG`、`FC-S1`、`TA-S3-R8` 及其替身 `AR-TK2` 备份、`js/pool-packs/` 中 40 个历史未跟踪残留分片整体迁移/备份至仓外目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-29-carriers\`，`docs/artifacts/*.bak` 与 `registry.tsv`/`lineage.tsv` 父链完整保留。

## 四、池级核验与难度阶梯（`probe-diff-ladder.mjs --pool=1`）

- **`pool-add --audit`**：`members=35 (hard:17, soft:18)`, `untracked=0`, `dupWid=0`, `blockedAuto=0`, `untestedAuto=0`, `seatKilledAuto=0`, `seatUnknown=0`, `arenaFloor=1`, `arenaUnknown=0`, `bad=[]`。
- **四条难度阶梯（全部严格单调）**：
  - `2P legacy`（`2400` 局）：`hard 20.4% < regular 24.4% < sparring 27.8%`（`-4.00±2.05pt` / `+3.33±2.31pt`）
  - `2P rule`（`600` 局）：`hard 33.3% < regular 41.7% < sparring 54.0%`
  - `5P multi`（`600` 局）：`hard 3.3% < regular 7.2% < sparring 11.8%`
  - `5P long`（`600` 局）：`hard 1.7% < regular 9.0% < sparring 12.5%`
- **地图与门禁**：`rebuild-map.mjs` + `map-selfcheck.mjs` 四视图（`tree / 1d / 3db / map`）`101 PASS / 0 FAIL`；最终校验与 `gate-all.mjs --auto` 见本班运行记录。
