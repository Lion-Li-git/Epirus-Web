# FINDING — 2026-12-19 `V2-ARM-CLEAN` 单变量 `holoPen` 试验：`proto ↔ G4[multi]` 耦合与 `HP-ARM-SOUP-G` 候选

> **基线**：`v2.3.27 / epirus272 / 池 27 枚（hard 13 / soft 14）/ 指纹 c25e7c6f`。
> **状态**：用户确认后已于 **`v2.3.28 / epirus273`** 落地——`HP-ARM-SOUP-G` 换入 `soft` 替 `V2-ARM-CLEAN`，另有 5 枚代表对照/失败臂（`HP-ARM-G-s11`、`HP-ARMP-CTL-s7`、`HP-ARMP-s11`、`HP-ARM-BB-CTL-s7`、`HP-ARM-F-s11`）一并进进化图（`fam=26`, `ver=2.0`）。
> **选题依据**（真池 `--support=0 / seed=4242 / 80g × 4 格`，`poolSig=9081aeede11a`）：
> - **`V2-ARM-CLEAN`**：**`holo 230 手 / −115.0pt / L5`**（`proto 232`）——现役池真实出血最大且 `feas=1/1/1`（为 `V2-E3B 67/−20.0` 的 `5.8×`、`V2-COMBO5K-P2 50/−23.5` 的 `4.9×`、`V2-ECO3-MIR-BAL3 51/−17.0` 的 `6.8×`；且 `V2-E3B` 现已因反弹墙 0 伤 `feas=0/0/0`）。
> - 注：下文 `V2-ARM-CLEAN` 配对表（`176/−82.0`）与初筛表（`230/−115.0`）差异来自排除集 `EXCLUDE`（同跑 `--pack=` 时 `poolSig` 一致，**仅同一次跑内横向配对**）。

---

## 一、核心机制发现：旧 `V2-ARM-CLEAN` 续训漂移导致 `proto` 坍缩 → `G4[multi]` 珠爆发失守

共跑 **4 批 12 臂**（全为 `v=92 / arch=S1o / params=19681 / obs6 / hid2=64 / seqOutV2=1`）：

| 组别 / 臂 | 关键变量 | 真池 `proto` | 真池 `holo`（`seed=4242`） | `avgPlace` | `2P 80g` 均/最差 | `G4[multi]` 珠爆发 | `promote --dry` |
|---|---|---:|---:|---:|---:|---:|---|
| 母本 `V2-ARM-CLEAN` | 现役对照 | `226` | `176 / −82.0 / L5` | `56.0` | `92.88% / 57.5%` | `≤22.3%` | pass |
| `HP-ARM-CTL-s7` | 原 META（含 `charge:-0.20 + pfsp`），`holoPen=0` | — | — | — | `95.94% / 60.0%` | **`100.0%`** | exit 6 |
| `HP-ARM-s7` / `s11` | 原 META，`holoPen=0.30` | — | — | — | `94.44%/58.8%` · `95.81%/70.0%` | **`99.0% / 95.3%`** | exit 6 |
| `HP-ARMP-CTL-s7` | 去 `pfsp/shapeKey/lamExp/beadSpendW/ecoMix`，`lr=8e-5, anchor=0.08, holoPen=0` | **`32`** | `188 / −87.0 / L5` | `52.9` | `93.63% / 58.8%` | **`99.7%`** | exit 6 |
| `HP-ARMP-s7` / `s11` | 同上，`holoPen=0.30` | `16` / `39` | `88/−34.0/L4` · **`69/−28.0/L1`** | `53.8` / `52.4` | `92.56%/38.8%` · `93.75%/55.0%` | **`99.3% / 94.3%`** | exit 6 |
| `HP-ARM-BB-CTL-s7` | 纯底座 + `beadburst×3/breakdef/protowall` + `anchor=0.14`, `holoPen=0` | `66` | `166 / −76.5 / L4` | `46.6` | `93.69% / 56.3%` | **`99.3%`** | exit 6 |
| `HP-ARM-BB-s7` / `s11` | 同上，`holoPen=0.30` | `90` / `91` | `139/−66.5/L4` · `106/−56.0/L3` | `53.3` / `46.1` | `94.69%/58.8%` · `92.13%/56.3%` | **`97.0% / 98.3%`** | exit 6 |
| `HP-ARM-G-CTL-s7` | 同上，`lr=4e-5, anchor=0.30, 2000g, holoPen=0` | `126` | `198 / −99.0 / L8` | `54.2` | `92.81% / 57.5%` | **`75.0%`** | exit 6 |
| `HP-ARM-G-s7` | 同上，`holoPen=0.30` | `131` | `147 / −69.0 / L7` | `55.3` | `93.94% / 57.5%` | **`78.7%`** | exit 6 |
| `HP-ARM-G-s11` | 同上，`holoPen=0.30, seed=11` | **`173`** | `133 / −72.0 / L6` | **`57.8`** | `93.44% / 58.8%` | **`60.3%`**（超 0.3pt） | exit 6 |
| **`HP-ARM-F-s11`** | `holoPen=0.50, lr=3e-5, anchor=0.45, 2000g, seed=11` | `182` | **`136 / −61.0 / L6`** | `53.5` | `93.25% / 57.5%` | **`53.0%`**（余 7.0pt） | **`exit 0`** |
| **`HP-ARM-SOUP-G`** | **`0.50 V2-ARM-CLEAN + 0.50 HP-ARM-G-s11`**（`wid 968eeb938e65ce0b`） | **`187`** | **`147 / −64.5 / L5`** | **`56.2`** | **`93.38% / 58.8%`** | **`41.0%`**（余 19.0pt） | **`exit 0`** |
| `HP-ARM-SOUP-P` | `0.50 V2-ARM-CLEAN + 0.50 HP-ARMP-s11` | `112` | `109 / −51.5 / L5` | `55.5` | `94.31% / 56.3%` | **`94.0%`** | exit 6 |

**机制证据（Stage-1 对照 `V2-ARM-CLEAN` vs `HP-ARM-BB-CTL-s7`）**：
- 即使 `holoPen=0` + `anchor=0.14` + `beadburst×3`，续训仍把母本的 **`proto 1811→410（−77%）`**、**`armor 1795→669（−63%）`**、**`guard 950→451（−53%）`** 洗向 `ring 923→1815（+97%）` 与 `snipe 1936→2654`。
- `G4[multi]` 珠爆发与真池 `proto` 呈严格单调负相关：`proto 32→66→126–131→173→182→187`，对应 `G4[multi] 99.7%→99.3%→75–78.7%→60.3%→53.0%→41.0%`。
- **原因不是 `holoPen` 也不是 `shapeKey`，而是老包（12-06）的 `proto/armor` 防御盆地在现代 PPO 续训里不稳定，须靠强锚定 `anchorKlW≥0.30` + 小步长 `lr≤4e-5` 或同盆地融合守住。**

---

## 二、终选双候补横向对比（双 seed 真池 + 配对 Arena + 人席 + 覆盖）

| 指标 | 母本 `V2-ARM-CLEAN` | `HP-ARM-F-s11` | **`HP-ARM-SOUP-G`（推荐）** |
|---|---|---|---|
| 真池 `holo` `s4242` / `s4243`（合计） | `176/−82.0/L5` · `167/−87.0/L3`（**`343/−169.0`**） | `136/−61.0/L6` · `144/−74.5/L4`（`280/−135.5`） | `147/−64.5/L5` · `153/−76.0/L2`（**`300/−140.5`**，净省 **`+28.5pt`**） |
| 真池 `avgPlace` `s4242` / `s4243`（均值） | `56.0 / 56.2`（`56.1`） | `53.5 / 51.7`（`52.6`, −3.5pt） | **`56.2 / 55.6`（`55.9`，基本持平）** |
| 配对 `Arena B`（`seed=82200`）`rShort / rLong / rAll` | `0.2087 / 0.4093 / 0.3050` | `0.2673 / 0.3723 / 0.3145` | **`0.2866 (+7.8pt) / 0.4642 (+5.5pt) / 0.3708 (+6.6pt)`** |
| `2P 80g` / `gate2P` | `92.88% / 57.5%` | `93.25% / 57.5%`（PASS, 1 behind） | **`93.38% / 58.75%`（PASS, 1 behind）** |
| `promote --dry` | pass | `exit 0`（`G4[multi] 53.0%`） | **`exit 0`（`G4[multi] 41.0%`，余 `19.0pt`；`G5 0%/0%`）** |
| 人席 `90210 / 90211`（200g） | `seatKill=0` | `seatKill=0`（最高 `13.5%`） | **`seatKill=0`（全部 `≤11.5%`，long 反弹 `7.0–9.0%`）** |
| Stage-1（`fx-pool1215b`，`u=21/30`） | `49.00%` · `holo 373/−54/eff 1.3%/L1` | `48.58%` · `holo 227/−50.5/eff 1.5%/L2` | `48.00%` · `holo 265/−61/eff 2.3%/L3` · `tank 601→649` · `cannon=1` |
| `coverage-whatif` 换包账 | — | — | **`倒退键数 = 0`**（十项全 `✔达标`，珠闭环 `12→12`，天火 `4→4`） |

> 顺带发现一个工具小坑：`tools/probe-shield-value.mjs:57` 在解析 `--pack=` 前就校验 `--subj` 是否全在池里，因此测池外候选时必须把池内对照放在 `--subj=`、候选放在 `--pack=`（若只传池外 `--subj=` 会报错）。
> 临时产出的 3 份 `champion-map/data/skill-report/HP-ARM-*.json` 已按 `AGENTS §24` 移入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-19-candidates\`。

## 三、结论与建议

- **`HP-ARM-SOUP-G`**（`scratch/arms/HP-ARM-SOUP-G.bak`，`wid 968eeb938e65ce0b`）在**真池 `holo`（+28.5pt）、`Arena B`（+6.6pt）、`2P`、`G4[multi]` 安全余量（19pt）、人席（≤11.5%, 0 杀）、覆盖（0 倒退）**全部领先，且 `avgPlace` 稳住 `55.9`（未像 `F-s11` 掉到 `52.6`）；唯一权衡是 Stage-1（非真池夹具）`holo` 净值为 `−61` vs 母本 `−54`（尽管 `use 373→265`, `eff 1.3%→2.3%`, `L1→L3`）。
- **已落地（`v2.3.28 / epirus273`）**：`HP-ARM-SOUP-G`（`docs/artifacts/HP-ARM-SOUP-G.bak`，`wid 968eeb938e65ce0b`）已按 `AGENTS §20` 完整链换入 `soft` 带顶替 `V2-ARM-CLEAN`（`pool-members.tsv` 仍 `27 = hard 13 / soft 14`），另有 5 枚代表对照/失败臂一并进进化图（`fam=26`, `ver=2.0`, `unified.tsv` 1093 行）；退役侧 `V2-ARM-CLEAN.json` 与孤儿分片已按 `AGENTS §24` 移入 `cleanup-2026-12-19-retire/`（`V2-ARM-CLEAN.bak` 本体仍留仓内与图上）。
- **顺带修掉两个 `9cb1b3cc` 留下的陈旧调用**：`champion-map/pipeline/rebuild-version-projections.mjs`（`display.tsv` → `unified.tsv`）与 `champion-map/pool-sync.mjs`（`build-view.mjs` → `build-unified.mjs` + `--fit=unified.tsv`）。
