# PLAN & FINDING · 2026-12-09 三维行为轴硬边界塌陷与池成员视觉/实测「黏连」根因及整改方案

> **性质**：纯研究与方案立项（未改代码、未启新训练）；基于 `v2.3.4`（`d623f3ab`，已推送 `origin/main`）实测盘点。

---

## 一、三维行为轴（`xt3 / yt3 / zt3`）边缘拉平成硬边界的直接根因

### 1.1 实测现象与代码定位

1. **核心缺陷在 [`champion-map/proj-tsne.mjs`](../../champion-map/proj-tsne.mjs) L267–270、L291（2D 已修，3D 漏改）**：
   - `§E820` 时，2D 投影（`xt / yt`）已切到 **`smoothSpread2D()`**（`pcaAlign2D` + `C¹ log1p` 软膝归一，`0` 点被截断）。
   - **3D 投影（`xt3 / yt3 / zt3` 及独立版本列 `xt318..zt318` / `xt320..zt320`）仍调用旧版 `scale(arr)`**：
     ```js
     const TAIL = N <= 300 ? 0.05 : 0.025;
     const scale = (arr) => { ... return arr.map(v => Math.max(-1.05, Math.min(1.05, (v - lo) / sp * 2 - 1))); };
     ```
   - 该函数把落在 `[P_TAIL, P_{1-TAIL}]`（大表各 `2.5%`，小表各 `5%`）之外的全部外围点 **逐轴独立硬截断到 `±1.050000`**。
2. **现役 [`projections.tsv`](../../champion-map/data/projections.tsv) 实测截断清单**：
   - 全库 fit（`N = 1162`）：
     - `xt` / `yt`（2D）：`-0.9856..1.0400` / `-0.9911..1.0112`，**`0` 枚截断**。
     - `xt3`（3D）：**`46` 枚**被压死在平墙上（`24` 枚 `= -1.050000` + `22` 枚 `= +1.050000`，含池成员 `PGW64-ECO3`）。
     - `yt3`（3D）：**`33` 枚**被压死在平墙上（`11` 枚 `= -1.050000` + `22` 枚 `= +1.050000`）。
     - `zt3`（3D）：**`41` 枚**被压死在平墙上（`25` 枚 `= -1.050000` + `16` 枚 `= +1.050000`，含池成员 `V2-EC3A-MINE-PPO`）。
   - `2.0` 独立 fit（`xt320..zt320`，`N = 331`）：`xt320` 截断 **`11`**（`6/5`）、`yt320` 截断 **`6`**（`2/4`）、`zt320` 截断 **`13`**（`8/5`）。其中 `P12a2-TANK-2P`（`0.606, -0.105, -1.050`）与 `V2-DG-MIR4-PPO`（`0.606, -0.110, -1.050`）被一起压进 `zt320 = -1.0500` 同一块底板（虚假 `3D_20` 距离仅 `0.005`）。
   - `1.8` 独立 fit（`xt318..zt318`，`N = 831`）：`xt318` 截断 **`25`**、`yt318` 截断 **`30`**、`zt318` 截断 **`18`**。
3. **视图渲染把硬墙画成“网格四边框”（[`viewer.mjs`](../../champion-map/viewer.mjs) L3581）**：
   - `draw3b()` 用 `pct(xs, 0.005) .. pct(xs, 0.995)` 与 `pct(ys, 0.005) .. pct(ys, 0.995)` 画底部线框网格。
   - 由于 `24/1162 = 2.06% > 0.5%`，线框外沿恰好就是 `[-1.05, +1.05]²` —— 与俯视图里四条边框线上整齐贴着的一排排点完全吻合。
4. **副因（几何各向同性与 `tsne()` 尾部漂移）**：
   - 现役 `scale()` 对 X/Y/Z 独立缩放，破坏三维聚类纵横比；且 `tsne()` 恒定 `LR=180` / 动量 `0.8` 无早期放大（early exaggeration）与衰减，三维（核斥力衰减更快）外围点更容易甩出 `P2.5–P97.5` 后撞上 `±1.05` 硬墙。

---

## 二、为什么「还是有不少包黏在一起」——四层原因拆解

### 原因 A（最大假象）：`proj-tsne` 的 `12D` 摘要特征与真 30 张牌打法几乎无关（Spearman `0.098`）

1. **现役投影输入与真分布的脱节**：
   - 26 枚现役池成员（325 对）按 Stage-1 30 张牌真实出手分布算得的 `JSD`，与地图投影欧氏距离的 Spearman 秩相关仅：**3D `0.098` ‖ 2D `0.155`**。
   - 原因在于 `proj-tsne` 吃的是 [`display.tsv`](../../champion-map/data/display.tsv) / `feas.mjs` 的 `12` 个局结果统计量（`FEAT`），**完全不含各卡使用比例**。
2. **`12D` 特征列严重退化与零并列**：
   - 实测 `N = 1162` 行的分布：`drawRate`（`1162/1162` 全 `0`，仅 1 个取值）、`zeroRate`（`1162/1162` 全 `0`，仅 1 个取值）—— **两列彻底死掉**。
   - 其余 10 列中有 5 列存在 42%–57% 的 `0` 值并列（`holo 663/1162=0`、`heavy 609/1162=0`、`waste 519/1162=0`、`noThreatStance 519/1162=0`、`charges 485/1162=0`）。
   - 经 `normalScores()` 中位秩映射到 `Zc` 后，卡组截然不同的包在 `Zc` 上竟成了彼此的 #1 近邻：
     - **`PFSP-A1-LES2(hard)` ↔ `LEW64-BEAM-C2-PPO(soft)`**：全池地图距离**第 1 近**（`3D = 0.0301`、`2D = 0.0060`），甚至被粘在同一个叠放簇里；但实际 `charges` 是 `0.42` vs `9.47`、真实 30 牌 `JSD = 0.165`（完全不同打法）。
     - **`P12a2-TANK-2P(hard)` ↔ `V2-DG-MIR4-PPO(hard)`**：`Zc` 互为 #1 近邻（`5.26`），地图 `3D = 0.057`（`3D_20 = 0.005`）；实际 `holo = 0 vs 2.23`、30 牌 `JSD = 0.061`。
     - **`PFSP-C2-CHAIN-P4`**（真实 `min JSD = 0.178` 独一档）与 `V2-ARMFS-CLEAN` 3D 仅距 `0.217`（`JSD = 0.318`）；**`S2-T2E-MULTI`**（真实 `min JSD = 0.185`）与 `PFSP-A1-LES2` 3D 仅距 `0.221`（`JSD = 0.306`）。

### 原因 B（UI 裁边叠字）：视口右缘标签硬卡死

- [`viewer.mjs`](../../champion-map/viewer.mjs) L2203 `putLabel()` 在点已移出画布右侧（`x > cv.width`）时，仍执行 `bx = Math.min(x + 8, cv.width - bw - 4 * devicePixelRatio)` 强制把标签钉进画布右缘。
- 在缩放/平移后视口里，画布外侧所有常驻标签（`PFSP-C2-CHAIN-P4`、`V2-ARMFS-CLEAN`、`TAR9W64-FIX`、`T1b-AB1-CF`、`V2-E3B-F60-PPO`、`PGW64-ECO3` 等）会全部竖直挤成一列挂在屏幕右侧图例下方，放大后极像「一堆包贴死在右边界」。

### 原因 C（真打法侧尚存的池内紧邻）：30 牌 `JSD < 0.05` 仍有 `9` 对（`6` 对跨带/同系）

[`node tools/pool-behavior-distance.mjs --pool --top=20`](../../tools/pool-behavior-distance.mjs) 实测（`26` 枚、`325` 对）：
- **`JSD < 0.02`（1 对）**：`0.0191 PFSP-A1-LES2 ↔ V2-FS-CLEAN [hard+hard]`。
- **`0.02 ≤ JSD < 0.05`（8 对，共 9 对）**：
  - 同母系同带：`0.0230 LEW64-BEAM-C2-PPO ↔ LEW64-SOFT-KIT [soft+soft]`
  - 同配方集群：`0.0313 P12a2-TANK-2P ↔ PGW64-ECO3 [hard+hard]`、`0.0403 V2-EC3A-MINE-PPO ↔ V2-ECO3-MIR-BAL3 [soft+soft]`、`0.0461 A6W64-MINE-PPO ↔ V2-DG-MIR4-PPO [hard+hard]`
  - **跨带相似（5 对 `hard+soft`）**：`0.0250 H6-ARMFS-HRD ↔ V2-ARMFS-CLEAN`、`0.0252 COMBO5K-MULTI-PPO ↔ V2-E3B-F60-PPO`、`0.0306 V2-COMBO2P-ARM-PPO ↔ V2-COMBO5K-P2`、`0.0433 H5-MINEARM-SNAP ↔ V2-ARMFS-CLEAN`
- 主因是 `hard` 与 `soft` 同源演化、共享「甲/坦/环/经济/小技」通用底盘；普通难度（50% `hard` + 50% `soft`）混合抽席时，这几对跨带相邻包会让整桌外观更显趋同。

### 原因 D（表间投影列滞后，仅影响直接读源表脚本）

- `measure-point.mjs` 重投影整表只写进 [`projections.tsv`](../../champion-map/data/projections.tsv)，[`display.tsv`](../../champion-map/data/display.tsv) 与 [`page/coords.tsv`](../../champion-map/data/page/coords.tsv) 仅追加新行不覆盖旧行，导致 **`1161 / 1162` 行的 `xt/yt/xt3/yt3/zt3` 三表不一致**（`champion-map/index.html` 本身不受影响，因为 `build-view.mjs` 从 `projections.tsv` 覆写投影列）。

---

## 三、整改方案（分 P0 视图投影修复、P1 行为特征增强、P2 后续池演替三档）

### P0 · 先修三维硬墙与假叠字（不动权重、不动规则、零训练成本）

1. **升级 `proj-tsne.mjs` 三维归一为 `smoothSpread3D`（消除全部 `±1.05` 硬墙）**：
   - 将 L267–270 `scale()` 替换为三维版 `smoothSpread3D(xs, ys, zs, tail)`：
     - **3D 质心平移 + 3×3 Jacobi 对称主轴旋转（`pcaAlign3D`）**，再用 `C¹ log1p` 软膝函数（`knee = 0.80, pad = 0.22, cap <= 1.04`）映射；
     - 保持主体 `[P_tail, P_{1-tail}]` 线性比例不变（主云不被压扁），极端外点顺滑贴外延（**0 枚点被 clamp 到平边界**）；
     - 同时自报 `3D` 自己的 `Spearman` 与 `kNN@KN`（现版只打印 2D 指标，从不印 3D 指标）。
   - **各向同性保护（可选增强）**：做软膝前用三轴共享尺度或先验正交旋转 + 单轴仅限柔膝压缩，避免小特征方差轴被拉成等宽立方。
   - **剔除死列**：从 `FEAT` 中移除全表恒 0 的 `drawRate` / `zeroRate`（需同步评估 `coords.tsv` / `feas` 门禁兼容，或在 `proj-tsne` 内部过滤零方差列：`uniq <= 1` 列不送入 `D2`——数学上零方差列在 `normalScores` 亦全为 0，但在日志中明确报出死列）。
   - 完成后执行一次：`node champion-map/proj-tsne.mjs --in=champion-map/data/display.tsv` 同步 `projections.tsv` → `node champion-map/rebuild-map.mjs` 重算 `*18` / `*20` 并烘焙页面（通过页内 `check=1` 与 `gate-all --auto`）。
2. **修 `viewer.mjs` 的两个交互可读性细节**：
   - `draw3b()` 地板线框与过线壳边界不因几个离群软膝点外撑过头；检查 `smoothSpread3D` 在 `[-1.04, +1.04]` 区间下 `pct(0.005)..pct(0.995)` 与 `proj-tsne` §E489 门禁范围 `[-2, 2]`、`rebuild-version-projections.mjs` `P10–P90 >= 0.8` 是否自然全过。
   - `putLabel()` 增加视口外点判定（例如点横坐标超出 `[-margin, cv.width + margin]` 或纵坐标超界时不再硬拉进画布右缘，除非 `pinLabel` 用户点名选中/搜索），避免缩放/平移后右边界挂满无关联的竖排标签。
3. **可选加“现役池双视图”（仅对 26 枚池成员出独立 30-牌 JSD 分布投影/图例层）**：
   - 在 `skill-report.html` 或 `pool-skill-report.mjs --bake` 页中直接渲染 **26 枚现役池成员的 30 牌 JSD MDS/t-SNE 散点或聚类热图** —— 让「打法是否黏在一起」直接读 **30 牌行为距离（真源）**，不再被 1,162 枚历史包的 `12D` 粗统计误导。

### P1 · 后续想让全库 `xt/yt` & `xt3/yt3/zt3` 真按打法拉开（若立项再做，需新特征列）

- 若希望主地图 `1,162` 枚点的位置也能区分 `laserEye` / `mine` / `firestorm` / `cannon` / `proto` / `taunt` / `transfer` / `mirror`，现役 `12` 个局统计量天然不够，需要给 `feas` / `ruler-measure` 补 **行为画像特征向量**（如 6–8 类机制占出手比重：`atk` / `eco` / `def` / `pierce` / `control_mine_proto_taunt` / `heavy_cannon_firestorm` / `holo_mirror_transfer`），并按 `AGENTS.md §8` 开新特征列重算投影。由于涉及全库重测（~1162 枚），建议先完成 **P0 + 池内 30 牌视图**，确认够用后再决定是否要全库重提特征。

### P2 · 下轮策略训练/替换时的去黏连目标（不急于本轮，按池自然演替推进）

按现役 30 牌 `JSD`（`tools/pool-behavior-distance.mjs`）优先级排列，后续只需自然演替 3–4 枚即可把全池 `< 0.05` 从 `9` 对压到 `≤ 4` 对、`< 0.02` 归 `0`：
1. **消除唯一 `< 0.02`**：做一枚**非 `PFSP-A1 / V2-FS` 系且带 `laserEye` + `tank`/`armor` + 高 `5P` / `seatKill=0`** 的 `hard` 异源包顶替 `V2-FS-CLEAN`（顺便解 `selftest3` 腿 C 原红与 `PFSP-A1-LES2 ↔ V2-FS-CLEAN` `0.0191`）。
2. **解 `LEW64` `soft` 内部孪生（`0.0230`）**：将 `LEW64-BEAM-C2-PPO` 或 `LEW64-SOFT-KIT` 之一替换为带 `cannon/firestorm/taunt` 的不同源 `soft` 包（例如 `B2-PFSPA1` 不合适，可从 `T1b` / `P18a` / `TAR9` 以外新开 `laserEye+mine` 混合路）。
3. **拆 `hard ↔ soft` 跨带同底盘镜像对**：优先把无 §155 目标键的 `V2-DG-MIR4-PPO`（`hard`，且与 `A6W64-MINE-PPO` 仅 `0.0461`）换成 `dualGun + mirror + laserEye/mine` 异源强包；以及把 `V2-ARMFS-CLEAN`（同时与 `H6` `0.0250`、`H5` `0.0433` 靠近）换成区别于 `H5/H6` 的 `soft` 异源包。

---

## 四、P0 落地状态与「缺权重下用现有信息升级投影」研究结论（12-09 晚续补）

### 4.1 已落地的三维硬边界清除（✅ 完成并验收）

- 已改造 [`champion-map/proj-tsne.mjs`](../../champion-map/proj-tsne.mjs)：新增 `pcaAlign3D()` + 共享软膝辅助 `softNormAxis()` + `smoothSpread3D()` 替换旧版逐轴硬截断 `scale()`，并扩展 `metrics()` 同步自报三维指标（全库 `N=1162`：`xt/yt` Spearman `0.354 / kNN@10 0.477`，`xt3/yt3/zt3` Spearman **`0.479` / `kNN@10 0.497`**，高出瞎猜基线 `57.7×`）。
- 已重算全库与 `*18/*20` 并重烘 [`champion-map/index.html`](../../champion-map/index.html)：
  - 全部 11 根投影列（`xt/yt/xt3/yt3/zt3`、`xt318..zt318`、`xt320..zt320`）**硬截断计数 `>= 1.05` 全部归 `0`**（原先 `46+33+41` / `25+30+18` / `11+6+13` 处贴墙点全部散开），`P10–P90` 跨度 `1.091–1.592`。
  - 页内自检 **`105 PASS / 0 FAIL`**；改动后 `node tools/gate-all.mjs --auto` 全绿（`np/probe 84/84 · spec 109/109 · smoke OK · battle OK · map OK`）。
- 注：`viewer.mjs` `putLabel()` 仍保持常驻名不漏标（因页内 `§E606` 自检要求可见常驻点 `missing === 0`），仅缩放移出右侧视口外才会把标签卡进右缘，不影响默认总览。

### 4.2 权重部分丢失（`218 / 1162` 枚）时，如何用现有信息做出更好的投影

1. **在盘率盘点与血统覆盖（实测）**：
   - 注册表 `1,162` 枚中，**`944` 枚（`81.2%`）权重仍在盘上**（`2.0` 占 **`254 / 331` = `76.7%`**、`1.8` 占 **`690 / 831` = `83.0%`**、现役池 **`26 / 26` = `100%`**），不可重跑的仅 `218` 枚（`199` 枚 11-19 缺失 + `19` 枚无路径记录）。
   - 更关键的是：对缺权重的 **`218` 枚** 逐一核对 [`lineage.tsv`](../../champion-map/data/page/lineage.tsv)，**`218 / 218`（`100%`，`isolated = 0`）都在 `944` 枚在盘权重里有同 `fam`（同一训练方法/目标等价类）的存活同门**，其中 `27` 枚甚至连直接父节点 `parentOf` 也在盘上。
2. **负结果先排坑：仅靠 `display.tsv` 现有统计列（即便扩充）拉不开真实打法**：
   - 实测把 `display.tsv` 已测全的高覆盖特征（去除 `drawRate`/`zeroRate` 死列，补充 `rwDmg`、`MxSkU`、`MxSkE`、`MxSkE/MxSkU`、`duelVsCrowd`、`longVsShort`、`coopVsArena` 共 17 维，零重跑）直接做 `normalScores`，与 26 枚现役池真实 30 牌 `JSD` 的 Spearman 相关仅 **`-0.059`**（原 10 维 `-0.120`）——本质上还是因为强包在“局均伤害/回合数/残差”上收敛了，不看具体卡牌分布就分不出打法流派。
3. **三条不用丢失权重的正交升级方案（按性价比排序）**：
   - **路线 A（成本最低、立竿见影 · 推荐优先）—— 现役池 / `2.0` 独立「真打法空间」图层**：
     - 现役池 `26/26` 权重全在盘，且每枚已有最新 Stage-1 30 牌出手频次 [`champion-map/data/skill-report/*.json`](../../champion-map/data/skill-report/)。
     - 直接在 `skill-report.html`（或主图加一层开关）用现成 30 牌 `JSD` 矩阵跑一遍 MDS / t-SNE 散点或邻接图——**完全零缺失、zero-cost、100% 反映真实打法谁黏谁**。
   - **路线 B（如果要连 `1,162` 枚主图一起改真打法投影）——「`944` 路地标实测 + `218` 路家族/侧写 Out-of-Sample（Nyström）落位」**：
     - 对在盘 **`944` 枚**（含全部 26 池成员及 `254` 枚 `2.0`）补跑一次轻量 Stage-1（只收 30 牌出手比例，约 `0.5–1s/枚`、多核几分钟跑完，按 `wid` 增量缓存进 `action-profile.tsv`）；
     - 投影拟合（t-SNE / UMAP）**只在 `944` 枚真测量地标上完成**——缺失权重**绝不参与建图、不扭曲几何**；
     - 对丢失权重的 **`218` 枚**，不靠胡猜也不用全局均值：用它们现存的 **`lineage.tsv`（`parentOf` + 同 `fam` 成员集合）** 与 **`display.tsv` 多人桌型侧写**（`17D + P2..P8RL/arS/arL/bpM`）在 `944` 枚地标里找核权重最高的 `k` 个近邻，做**质心插值（Out-of-Sample / Nyström 落位）**写进 `projections` 并在页面上标注为「推算位（缺权重）」。
   - **路线 C（只针对 `2.0` 视图的小步折中）**：
     - 若只在 `ver=2.0`（`331` 枚，仅缺 `77` 枚）启用路线 B，重测成本降至 **`~254` 枚（约 30–60 秒）**，既保留全部 `2.0` 历史参照点，又让 `2.0` 视图从根上切换成「真 30 牌打法行为轴」。
