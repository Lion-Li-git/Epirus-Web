# v2.4.8 测试结果记录、池内近邻审计与后续建议（2026-12-22）

> 对应提交：`d9b13a50`（`v2.4.8 / epirus288` · `main...origin/main`）· 夹具：`fx-pool1222a` · 规则指纹：`b49c0ee9` · 人席签名：`poolSig=ca966ee4aaf2`
> 前序基线：[`ANALYSIS-2026-12-21-waves6-9-and-next-training.md`](ANALYSIS-2026-12-21-waves6-9-and-next-training.md)（v2.4.6 / Wave 6–9）与 `CHANGELOG.md` 的 `v2.4.7`（Wave 10–11）。
> 口径声明：本报告不引用 `selftest3` / 可训性作为池资格判断（`AGENTS.md §32–33`）；定向门禁不作整轮全绿引用（`AGENTS.md §9`）。

---

## 一、`v2.4.8` 测试结果汇总

### 1.1 `V3-CMB3` 入池与人席/2P/体检核验

- **授权与状态**：按用户 2026-12-22 明示批准（`--invite`）入池 `soft` 带，池规模 **`27 → 28`**（`hard 14 / soft 14`）。
- **体检口径差异（如实记录）**：
  - 官方 `promote-champion.mjs --dry`：`rc=0 PASS`（穿墙命中=`1`，`G4` long `41.3%/60%` · multi `53.7%/60%`，`G5` `0%/0%`）。
  - `measure-point --audit`（`champion-map/data/page/promote.tsv:503`）：20 局 `feasibilityOf` 反弹墙均值 `0.05/局 ≤ 0.5` ⇒ 记 **`block reflect-wall`**。
  - `pool-members.tsv` 按真值记录 `invited=1, promoteVerdict=block, seatKill=0`。
- **关键读数**：
  - `pool-2p-dist`（80 局/格 × 20 格）：平均 **`95.66%`** / 最差 **`70.00%`**。
  - 地板（`arena-noise-floor-1214.tsv`）：`med=23.78pt`（极差仅 **`6.54pt`**）；`arenaB-conditions-1214.tsv`：`shortR=0.149`。
  - 人席（`90210 / 90211`）：`m(5.5%/c7=0%, 9.5%/c7=0%)` / `l(14.0%/c7=1%, 19.0%/c7=0%)`；**`seatKill=0` 且对现役 27 枚零回归**。
  - **`V3-COMBO5K-M` 保留原因**：即使 `V3-CMB3` 已入池，单退 `V3-COMBO5K-M` 仍会导致 `V3-Q1221-W2` 的 `seatKill` 从 `0 → 1`。
- **`fx-pool1222a` 技能表现**：
  - Stage 1 并集 `19/30`（自对局 `17`，`coverage>0` 为 `17/30`），有效票 **`eff=7`**（`railgun=88, taunt=98.8, proto=42.8, tank=89.2, snipe=98, transfer=70.9, ring=断43.5%/长5.39/链23`）。
  - **`rod`（避雷针）突破**：`use=61, voided=0, modeA=3 (blocked=3, dmg=3), modeB=58 (triggered=11, expired=7, purified=0), effectRate=23%` —— 全池首枚 `modeA > 0` 且兑现率 > 0 的避雷针包。
  - Stage 2 `rod` 强制消融（`counter` 分层，`forceHit=0.967`）：原生经济 **`+0.167±0.167`**，富经济 **`-0.583±0.149`** —— 实证了 `rod` 必须走情境门控、盲目强开在富经济下严重负收益（与用户“不追使用率、只求有效”原则一致）。

### 1.2 `fx-pool1222a` 技能覆盖表（28 枚：`hard 14 / soft 14`）

- 夹具因 `V3-CMB3 < V3-COMBO5K-M` 变更 `soft[:1]`：`real-opponents = V3-D1221-CMN2,V3-D1221-CS-DG,V3-D1221-EFF3,V3-D1221-HP12,V3-CMB3`。
- 动态比例门槛（每带）：**`T1=10`（2/3） / `T2=7`（1/2） / `T3=4`（1/4） / `T4=1`（单个）**。
- 绝对尺缺口汇总（`gap-effect-table.mjs`，完整 30 键见 `skill-report.html`）：

| 层级 | 键 | `hard` 有效（会用） | `soft` 有效（会用） | 每带需 | 状态 | 备注 |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | `snipe` | 14/14 (14) | 14/14 (14) | 10 | OK | — |
| T1 | `sword` | 11/14 (14) | **8/14** (11) | 10 | 缺 `soft` 2 | `soft` 中位 `75.7%` |
| T2 | `ring` | 8/14 (9) | 8/14 (9) | 7 | OK | — |
| T2 | `tank` | 7/14 (7) | 7/14 (7) | 7 | OK | — |
| T2 | `railgun` | **6/14** (8) | 7/14 (9) | 7 | 缺 `hard` 1 | `hard` 差 1 张有效票 |
| T2 | `bigT` | **5/14** (9) | **5/14** (11) | 7 | 缺 `hard` 2 / `soft` 2 | 会用够多、效率不足 |
| T3 | `drain` | 7/14 (9) | 4/14 (8) | 4 | OK | — |
| T3 | `proto` | 4/14 (9) | 5/14 (9) | 4 | OK | — |
| T3 | `cannon` | **3/14** (3) | **2/14** (2) | 4 | SHORT | 持票：`CMN2, EFF3, MX8` / `CS-CMB, M1B` |
| T3 | `holo` | **3/14** (9) | **0/14** (6) | 4 | 缺 `hard` 1 / `soft` 4 | `hard`：`PRO2(6.6), HP12(0), M2C(0)` |
| T3 | `laserEye` | **1/14** (2) | **3/14** (4) | 4 | SHORT | `hard` 仅 `DIV-LES-P2(51)`；`soft`：`BEAM, T1B2, LEW64-KIT` |
| T3 | `mine` | **1/14** (2) | **2/14** (2) | 4 | SHORT | `hard` 仅 `CMN2(30.6)`；`soft`：`CS-CMB(31.6), M1B(45)` |
| T3 | `miniT` | **1/14** (3) | **1/14** (3) | 4 | SHORT | `MIN2(0.4)` / `P4CH(0.53)` |
| T3 | `taunt` | **1/14** (1) | 6/14 (6) | 4 | SHORT | `hard` 仅 `EFF3(97)` |
| T3 | `transfer` | **0/14** (1) | 6/14 (8) | 4 | SHORT | `hard` 仍为 0 |
| T4 | `purify` | 0/14 (0) | **1/14** (1) | 1 | SHORT（差 `hard`） | `DIV-LEW-P1(52.9%)` |
| T4 | `mirror` | **1/14** (2) | 0/14 (0) | 1 | SHORT（差 `soft`） | `CS-DG(95.5%)` |
| T4 | `dualGun` | 0/14 (1) | **1/14** (1) | 1 | 仅覆盖不有效 | `HL-P18HP-s7(101.6%)`；`CS-DG(49.1%)` 差 0.9pt |
| T4 | `rod` | 0/14 (3) | 0/14 (4) | 1 | 仅覆盖不有效 | `V3-CMB3` **`23%`**（`modeA=3, B中=11`）破零，距 50% 线还差 |

> 注：无按次尺（`ji, gun, charge, curse, firestorm`）与相对尺（`guard, reflect, bagua, armor, jinshield, shift`）均覆盖达标。

### 1.3 `diff-ladder`（64 格，`seed 78000..78007 × 1000 局/档`，跳过 `6P/7P`）

全部 **16 个相邻对正序且 ≥4.35σ**（`scratch/logs/ladder-batch-v248-summary.json`）：

| 桌型 | `hard → regular`（差 ±SE / σ） | `regular → sparring`（差 ±SE / σ） |
| --- | --- | --- |
| `pool:2p`（2P multi） | `+6.13 ± 0.78`（`7.88σ`） | `+5.41 ± 1.00`（`5.39σ`） |
| `pool:2p:long`（2P long） | `+6.80 ± 1.13`（`6.01σ`） | `+5.81 ± 0.63`（`9.18σ`） |
| `pool3:multi` | `+4.47 ± 0.53`（`8.42σ`） | `+9.00 ± 0.55`（`16.41σ`） |
| `pool3:long` | `+7.24 ± 0.87`（`8.28σ`） | `+10.04 ± 0.62`（`16.19σ`） |
| `pool:multi`（5P multi） | `+5.94 ± 0.46`（`12.78σ`） | `+6.04 ± 0.40`（`15.25σ`） |
| `pool:long`（5P long） | `+7.14 ± 0.58`（`12.37σ`） | `+10.57 ± 0.97`（`10.91σ`） |
| `pool8:multi` | `+1.80 ± 0.37`（`4.83σ`） | `+2.24 ± 0.48`（`4.64σ`） |
| `pool8:long` | `+1.68 ± 0.39`（`4.35σ`） | `+3.53 ± 0.59`（`6.02σ`） |

### 1.4 门禁、对账与 `2P` 低谷提示

- **定向门禁（`AGENTS.md §9`）**：`ship-pool`（`D234` 含 `⑩g`）`1/1`、`meta-repo`（含 `D8` 四方一致）`12/12`、`probe-instruments` `28/28`、`rebuild-map` `105 PASS / 0 FAIL`、`pool-add --audit` `bad=[]`、`check-canonical-seat` `28 枚 × 1 对`。
- **`pool-2p-dist` 最差格偏低成员（供后续定向加固参考）**：`V3-D1221-P4CH`（`92.6% / 1.3%`）、`V3-V2-ECO3-MIR-P3`（`90.3% / 3.1%`）、`V3-DIV-LEW-P1`（`86.7% / 3.8%`）、`V3-COMBO5K-M`（`93.0% / 10.0%`）、`V3-HP-ARM-SOUP`（`90.2% / 28.8%`）、`V3-D1221-T1B2`（`94.3% / 35.0%`）、`V3-DIV-LES-P2`（`88.1% / 35.6%`）、`V3-HL-P18HP-s7`（`93.2% / 36.3%`）、`V3-LEW64-KIT`（`93.8% / 43.8%`）。

---

## 二、池内近邻体检（`28` 枚 / `378` 对）

- **全池 4N JSD（30 维 `sk_*`）**：`P10 0.0569 / 中位 0.1346 / P90 0.2164`（较 `v2.4.7` 中位 `0.1312` 微升）；最远对 **`0.2633`**（`V3-LEW64-KIT ↔ V3-Q1221-W2`）。
- 对照全册 `acts≥50000`（`1110` 枚）最近邻：`P10 0.0014 / 中位 0.0079 / P90 0.0326`。

### 2.1 重点：`V3-DIV-LES-P2` ↔ `V3-LEW64-KIT`（实为 `BEAM` 三角簇）

| 指标 | `V3-DIV-LES-P2` (`hard`) | `V3-LEW64-KIT` (`soft`) | `V3-D1221-BEAM` (`soft`) |
| --- | --- | --- | --- |
| 图距 `d2(xt,yt)` / `d20` / `d320` | `LES-P2 ↔ LEW64-KIT`：`0.0038` / `0.0163` / **`0.0482`**（3D 第 1 近、2D 第 2 近） | `LEW64-KIT ↔ BEAM`：`0.0103` / `0.0494` / `0.0959` | `LES-P2 ↔ BEAM`：`0.0138` / `0.0644` / `0.1243` |
| 4N JSD / 85D `zL2` | `LES-P2 ↔ LEW64-KIT`：`0.0288` / **`0.928`** | `LEW64-KIT ↔ BEAM`：**`0.0147` / `0.571`** | `LES-P2 ↔ BEAM`：`0.0319` / `1.004` |
| `fx-pool1222a` 有效票 | `eff=3`：`sword=81.9, snipe=92.7,` **`laserEye=51`**（`hard` 唯一） | `eff=2`：`snipe=88.8, laserEye=50.7` | `eff=5`：`railgun=100, bigT=76.8, sword=70.9, snipe=96.7, laserEye=51` |
| 2P 平均 / 最差 | `88.1% / 35.6%` | `93.8% / 43.8%` | **`98.7% / 78.8%`** |
| 地板（极差）/ `arenaB shortR` | `55.9 (40.7)` / `0.654` | `36.0 (16.1)` / `0.636` | `18.3 (38.0)` / `0.248` |
| 单退 `seatKill` 影响 | `SAFE` | `SAFE` | `SAFE` |

- **技能差异证据**（解释为何图上贴紧但非克隆）：`DIV-LES-P2` 相对 `LEW64-KIT` 多用 `snipe (+2.54%) / reflect (+2.38%) / shift (+1.95%) / curse (+1.35%) / firestorm (+1.31%)`；`LEW64-KIT` 多用 `sword (+3.46%) / charge (+1.91%) / laserEye (+1.72%) / ji (+1.69%)`。且 `LEW64-KIT ↔ Q1221-W2` 是全池 JSD 最远对（`0.2633`）。
- **三角簇处置判断**：
  - `V3-DIV-LES-P2` 握有 `hard` 唯一 `laserEye`，**不可先退**（更适合作为下一轮 `hard laserEye` 升级的替换靶）。
  - `V3-LEW64-KIT` 实际更贴 `V3-D1221-BEAM`（`JSD=0.0147, zL2=0.571`），且 `eff=2` 是 `BEAM`（`eff=5`）严格子集；若退它，`seatKill` 零回归，但 **`soft laserEye` 会 `3 → 2`**（剩余 `BEAM`、`T1B2`），最好在补到新 `soft laserEye` 或做 1 换 1 时退。

### 2.2 全池 Top 近邻对与可替换性

| 对（带位） | `JSD` / `85D zL2` / `d2` | 票与 `seatKill` | 结论 |
| --- | --- | --- | --- |
| **`V3-MIN2` ↔ `V3-Q1221-M4`** (`hard+hard`) | **`0.0039` / `0.312` / `0.0020`**（全池第 1 近） | `M4` 的 6 票（`railgun, proto, sword, snipe, drain, ring`）为 `MIN2`（8 票，多 `bigT=56.4` 与 **`hard` 唯一 `miniT=0.4`**）严格子集；双方 `rm=SAFE` | **头号冗余槽位**（`M4` 仅地板/arB 更高：`85.4 vs 70.4`） |
| **`V3-D1221-CMN2` ↔ `V3-Q1221-M1B`** (`hard+soft`) | `0.0061` / `0.418` / `0.0127`（第 2 近） | 跨带；`CMN2` 持 `hard` 唯一 `mine=30.6%`，`M1B` 持 `soft` `mine=45% + cannon=65.6%` | **保留** |
| **`V3-CMB3` ↔ `V3-COMBO5K-M`** (`soft+soft`) | `0.0279` / `0.733` / `0.0064` | 父子代；`CMB3`（`eff=7, rod 23%, sk=0, 2P 95.7%/70%`）全面优于 `COMBO5K-M`（`eff=5, rod 0%, sk=1, 2P 93%/10%`），但单退 `COMBO5K-M` 会令 `W2` `seatKill 0→1` | **暂留 `COMBO5K-M`**，待 `soft` 新包解除 `W2` 耦合后再退 |
| **`V3-D1221-HP12` ↔ `V3-PRO2`** (`hard+hard`) | `0.0146` / `0.631` / `0.0648` | `HP12` 多 `ring`（断 `27.9%`），`PRO2` `holo=+6.6%` / `drain=83.9%` 更优，图上已拉开 | **保留** |
| **`V3-D1221-CS-DG` ↔ `V3-PRO2`** (`hard+hard`) | `0.0167` / `0.830` / `0.0465` | `CS-DG` 独持 `hard` 唯一 **`mirror=95.5%`** + `dualGun=49.1%` | **绝不能动** |
| `V3-MINE-H5-P1`（低独特性单点） | — | `u=12/30, eff=4, rareBand=none, rm=SAFE`，人席 `c7=67%/69%` | 可作 `soft` 备选替换位 |

---

## 三、后续工作建议（按优先级排序）

> 总原则：池规模维持在 **`20–30`**（当前 `28` 偏上限），**优先做 1 换 1 替换**而非继续净扩池；每新增 1 枚先确认不抬高各带动态门槛且查清 `seatKill` 连锁。

### P0 · 替换槽位（⚠️ 2026-12-22 13:34 lead 审计更正：原第1/2条“无代价退位”结论作废）
> 更正依据：[`FINDING-2026-12-22-lead-audit-remediation.md`](FINDING-2026-12-22-lead-audit-remediation.md)。票种集合被另一包包含 ≠ 退掉它不掉票：§155 的票数是**出票包数**，且退1枚后同行带门槛按 `ceil(ratio × 新人数)` 重算。
1. **`hard` `V3-Q1221-M4` 不是免费槽位** —— 与 `V3-MIN2` 四尺全第 1 近、票种被包含是事实，但用 `gap-effect-table` 对“退 M4 后 27 枚”重算：hard 14→13，T3 需 `ceil(13/4)=4`，**hard proto 有效票 4/14→3/13，`proto` 由 `OK` 变“只覆盖不有效”**；snipe/sword/ring/railgun/drain 也各降1（仍在门槛上）。只有 1换1 新件把 hard proto 等缺口补回来才可退，seatKill 不回退不能替代覆盖账。
2. **soft：`V3-LEW64-KIT` 可作首选候选（仍要补回 laserEye）；`V3-MINE-H5-P1` 不是无稀缺票** —— 退 LEW64-KIT：soft laserEye 有效票 3→2（仍 SHORT，需4），无新增 SHORT 键，但缺口更深；退 MINE-H5-P1：soft 14→13，T2 需 `ceil(13/2)=7`，**soft tank 有效票 7/14→6/13，`tank` 由 OK→SHORT**。不得再把 MINE-H5-P1 当免费槽位。
3. **长期靶子：`V3-COMBO5K-M`**（唯一 `seatKill=1` 遗留 `invited=1` 件）与 **`V3-DIV-LES-P2`**（`hard` `2P` 最低 `88.1%/35.6%` 且 `floor 极差 40.7pt`）。此条未改。

### P1 · 下一轮定向训练臂（2026-12-22 lead 更正：只打真实缺口；先查 `METHODOLOGY` §155.5。rod/purify 仅显式受限探索，dualGun/mirror 仍不追，不据本节开臂）
1. **解除 `V3-COMBO5K-M` 耦合 + 稳固 `rod`（`soft` 优先）**：
   - 从 `V3-CMB3` / `V3-CMB4` 继续探索**低剂量或仅 `modeA` 倾斜**的 `--unlock=rod` 续训（Stage 2 已证实富经济强制开 `rod` 为 `-0.583`），目标：把 `rod` 兑现率从 `23%` 推向 `≥50%`、同时打破 `measure-point` 20 局 `reflect-wall=0.05/局`（达到 `>0.5/局` 即可零 `invited` 取代 `V3-CMB3` 与 `V3-COMBO5K-M`）。
   - 同步补测：能使 `V3-Q1221-W2` 脱离 `COMBO5K-M` 反制依赖的候选入池后，立即退掉最后一枚 `seatKill=1` 旧件。
2. **`hard` 最硬缺口（替掉 `V3-Q1221-M4`，保 `hard` 不再扩人数）**：
   - **`dualGun` 仅差 `0.9pt`（只记录，不据此开臂）**：`V3-D1221-CS-DG` 已是 `dualGun=49.1% (u=76)`；`V3-D1221-CMIR3` 实验账里 `mirror=90.4% / holo=+6.2%`。按 §155.5 `dualGun` / `mirror` 仍不追，除非用户另点名，否则不把这两个当训练目标。
   - **`mine` / `cannon` / `laserEye` / `transfer` / `taunt`**：从现有 `V3-D1221-CMN2`、`V3-D1221-MX8`、`V3-D1221-EFF3`、`V3-DIV-LES-P2`（或 `V3-D1221-BEAM` 向上拉进 `hard`）开短程分支；`mine` 注意 `FINDING-2026-12-21-rgmn-recheck-and-can-entw.md` 已记录 `minePayoffOf` 只在 `alive>=4` 给奖，设计新臂前先核对 2P/3P 边界。
   - **`hard purify`（只作 §155.5 受限探索，不设覆盖目标）**：参考 `V3-DIV-LEW-P1`（`soft` `52.9%`），用 `--unlock=purify` 仅在含 `cursestorm` 的环境中做状态门控续训；先按 lead 修复的真实净收益（扣自增益损失）记账，严禁追使用率。
3. **补 `2P` 低谷短板（次要）**：若做 `V3-DIV-LEW-P1` / `V3-V2-ECO3-MIR-P3` / `V3-D1221-P4CH` 升级，优先检查最差对手是谁，避免盲追均分。

### P2 · 工具与度量小提醒
1. **统一 `reflect-wall` 口径**：`V3-CMB3` 暴露了 `promote-champion.mjs`（`穿墙命中 === 0` 才拦，1 次即 `pass`）与 `measure-point --audit`（`feasibilityOf` 20 局 `≤ 0.5/局` 即 `block`）的两把尺松紧不一致。建议后续在立项时先确认是否保留双尺差异（并在报告里继续并列印两值），不要静默改锚（`AGENTS.md §10`）。
2. **`invited=1` 收敛目标**：当前 `28` 枚里仅剩 2 枚 `invited=1`（`V3-CMB3: sk=0`, `V3-COMBO5K-M: sk=1`）；下一阶段以把 `invited=1` 归零为收口标志，而非再扩 `28→30`。
3. **继续遵守提效习惯**：日常 `diff-ladder` 跳过 `6P/7P`（64 格约 7.5 分钟）；`pool-add` 走完整链（`promote --dry → measure-point --bake → pool-add → bundle → 2p-dist → skill-report → rebuild-map → ladder → 定向门`）；所有淘汰件 raw JSON 继续移至仓外隔离目录而非物理删除（`AGENTS.md §24`）。
