# 1213 无外挂全库重跑、85 维行为投影与图谱清理复盘

> 日期：2026-12-13 · 基线版本：`v2.3.14`（规则指纹 `a6f1d42d → 3680e5c4`，缓存戳 `epirus258 → epirus259`）
> 相关代码：[`js/train/evo.js`](../../js/train/evo.js)、[`tools/behavior-signature-lib.mjs`](../../tools/behavior-signature-lib.mjs)、[`champion-map/proj-tsne.mjs`](../../champion-map/proj-tsne.mjs)、[`champion-map/viewer.mjs`](../../champion-map/viewer.mjs)

## 一、本次改动摘要

1. **撤除产品推理侧硬编码外挂启发**：将 [`js/train/evo.js`](../../js/train/evo.js) 推理/探索链路中的外挂置零（`BIGT_PUSH=0`、`DRAIN_PUSH=0`、`SUPPORT_PRIOR=0`），由权重本体与通用探索剂量决定出招；同步规则指纹 `a6f1d42d → 3680e5c4`，刷新 [`js/bundled-champion.js`](../../js/bundled-champion.js)（`2P` 平均 `98.75%` / 最差基准 `80.00%`）、[`js/bundled-champion-3p.js`](../../js/bundled-champion-3p.js)（`1st 54.8%` / `严胜 54.0%`）元数据，重扫烘焙 `27` 枚现役池技能普查与 [`champion-map/data/arena-noise-floor-1213.tsv`](../../champion-map/data/arena-noise-floor-1213.tsv)（`27` 包 × `6` seeds，极差中位 `44.77 pt`）。
2. **`1213` 纪元全库无外挂重测与失权治理**：
   - 修复 [`champion-map/data/page/coords.tsv`](../../champion-map/data/page/coords.tsv) 内 `29` 条过期 `scratch/...` 路径，完成 `1,020` 枚在盘活跃包全量重测（`1020/1020`，`fail=0`、`skip=0`），[`champion-map/data/rulers.tsv`](../../champion-map/data/rulers.tsv) 切至 `A=a-v2coop-page-1213`、`B=b-arena-page-1213`（并保留 `ε=0` 对照 `b-arena-pl-1213`）；恢复 [`docs/artifacts/L1B-S600.bak`](../../docs/artifacts/L1B-S600.bak) 等可复刻包。
   - 裁剪 `135` 枚 `ver=1.8, status=archived` 失权叶子节点（裁前快照隔离至仓外 `D:/code/Epirus-Web-artifacts-quarantine/cleanup-2026-12-13/pre-v7-prune`），清理 [`champion-map/lineage.mjs`](../../champion-map/lineage.mjs) 对应的 `23` 个叶子锚点。
   - 保留 `17` 枚失权 `2.0` 归档包（`obs5` 课程链 `15` 枚 + `GD6` 线 `2` 枚）仅作 `谱系图` 历史链条参照：在 [`champion-map/viewer.mjs`](../../champion-map/viewer.mjs) 中恢复其树节点正常家族/强度配色（`colOf(d)` + 虚线外框），悬停与详情卡标注 `【已丢失权重的旧数据参考】`，剔除出当前排名及非谱系视图，非谱系 `追溯链` 对缺失环节直接桥接并标注 `存在缺失(N)`。
3. **85 维行为签名与多尺度 t-SNE 投影**：
   - 以 [`tools/behavior-signature-lib.mjs`](../../tools/behavior-signature-lib.mjs) 统一提取 `85` 维局内行为分布（30 技能出手占比 `sk_*`、转移矩阵 `tr_*`、序列标量 `8` 维、威胁/非威胁防等语境 `10` 维、节奏 `7` 维；块权 `{ cards: 0.45, seq: 0.25, ctx: 0.15, pace: 0.15 }`），替换旧 12 维启发坐标，产出 [`champion-map/data/behavior-signatures.tsv`](../../champion-map/data/behavior-signatures.tsv)（`1,020` 实测行；`17` 个失权家族质心只在投影/谱系视图回填，不单独落 TSV 行）。
   - 在 [`champion-map/proj-tsne.mjs`](../../champion-map/proj-tsne.mjs) 中按规模自适应 `LR` 与多尺度困惑度：跨代总图（`N >= 750`）使用 `PERP_GLOBAL = floor(N * 0.55)`、`DPOW = 0.50`（距离平方根 `Math.sqrt(D2)`）、`alpha = 2.5` 消除代际两极挤压；单版本视图（`N < 750`）兼顾局部流形。调优后全库 `1,020` 实测点 2D `xt/yt` `Spearman = 0.664`、`kNN@10 = 0.480`（`48.9×` 随机基线），3D `xt3/yt3/zt3` `Spearman = 0.725`、`kNN@10 = 0.535`（`54.5×`）；`1.8`（`696` 行）`P10–P90 x/y = 1.586/1.495`，`2.0`（`341` 行）`P10–P90 x/y = 1.449/1.471`。

## 二、改完图后发现的新信息

1. **代际行为分化本质是"二拍节奏 → 多功能/语境防御"跃迁，而非投影假象**：
   - 比较 `2.0`（`324` 活跃）与 `1.8`（`696` 活跃）在 `85` 维签名上的标准化差异（`z`）：
     - `1.8` 高度集中在 `ジ↔攻击` 二拍循环（`tr_3_0` `0.2910 → 0.1512, z=-1.34`；`tr_0_3` `0.3258 → 0.1938, z=-1.28`）。
     - `2.0` 将非 `ジ` 连续切换推高至 `63.4%`（`nonJiSwitch` `0.4131 → 0.6338, z=+1.31`），功能/辅助过渡（`tr_2_3` `8.2×`、`tr_0_2` `3.7×`、`tr_2_0` `2.7×`）、反弹（`sk_reflect` `0.0161 → 0.0699, z=+1.00`）、八卦（`sk_bagua` `0.0162 → 0.0559, z=+0.84`）与有效威胁防御（`threatDef` `0.0799 → 0.2686, z=+1.02`）显著拉升，同时 `voidRate` 减半（`0.0756 → 0.0374, z=-1.09`）。
   - **同时量化出 `obs6` 白防副作用**：`2.0` 的无威胁防御 `noThreatDef` 同步升至 `1.8` 的 `3.7×`（`0.0500 → 0.1838, z=+0.97`）。
2. **谁真正依赖外挂？早期蒸馏链与个别中早期 `obs6` 包暴露依赖，零先验线完全免疫**：
   - 全库 `1,020` 枚 `A_long` 跨纪元相关性 `r = 0.9843`、`C_all` `r = 0.9647`；现役 `27` 枚池均值几乎不变（`dA_long = -0.77%`、`dB_long = +0.06%`、`dC_long = -0.35%`、`dC_all = -0.37%`）。
   - 受撤外挂影响最大的主要是早期 `2.0 蒸馏根/L5/CB/D 与 gen-3 臂`（`n=50`，`mean dA_long = -2.50%`、`mean dC_long = -2.24%`，其中 `D-a-s13` `dA=-15.65%`、`D1200-s13` `dA=-13.81%`）与 `2.0 obs6 冷启与 v7 蒸馏底座`（`n=21`，`mean dA=-2.20%`）。
   - 现役池内也有分化：`P12a2-TANK-2P`（`dA=-6.59% / dB=-16.38% / dC=-11.48%`）、`P18AW64-MINI-PPO`（`dA=-9.20% / dC=-5.19%`）、`TAR9W64-FIX`（`dA=-7.75% / dB=+9.81%`）、`COMBO5K-MULTI-PPO`（`dA=-4.64% / dC_all=-6.56%`）明显依赖脚本局外挂兜底；相反 `PGW64-ECO3`（`dA=+7.77% / dC=+5.13%`）与 `LEW64-BEAM-C2-PPO`（`dA=+3.20% / dC=+2.63%`）撤外挂后反而更强。
   - `2.0 obs6 零先验冷启`（`n=9`）完全不受影响（`mean dA=-0.02%`、`mean dC=+0.38%`），`Z0-P27-A6PPO`（`C_long=45.07%`）与 `A6W64-MINE-PPO`（`C_long=44.28%` / `C_all=45.80%`）稳居无外挂长程第一梯队。
3. **`obs5` 稳定性与 `Arena` 单种子噪声底噪**：
   - `obs5` 活跃 `8` 枚 `A_long` 均值 `+0.24%`（`MAE=0.90%`），证明本身强度未随撤外挂塌陷；`B_long` 单包出现 `-14.83%..+16.17%` 波动主要由 `Arena` 页面剂量 `176` 局的多随机种子方差引起（`1118` 地板中位极差 `42.62 pt`、`1213` 为 `44.77 pt`；如 `MSB11-R2S306293884` 在 `b-arena-page` 涨 `+16.17%` 而在 `ε=0` `b-arena-pl` 降 `-13.06%`）。
   - 因此其余 `14` 枚带 `1114/1118` 读数的 `obs5` 失权归档包仍具备较强的谱系强弱参考价值（仅更早失权的 `MSB12-seqboom-R1S1308870894` 只留 `11-09/11` 旧尺 `16` 条读数，时效最弱）。
4. **`85` 维签名揭示现役池的真实近邻聚集**：
   - 在 `2.0` 标准化 `85` 维距离（`zRMSD`）下，现役池内最近邻集中在 `COMBO5K-MULTI-PPO ↔ V2-E3B-F60-PPO`（`0.3571`）、`V2-ARMFS-CLEAN ↔ H6-ARMFS-HRD`（`0.3805`）、`PFSP-A1-LES2 ↔ V2-FS-CLEAN`（`0.4662`）、`H6-ARMFS-HRD ↔ H5-MINEARM-SNAP`（`0.4676`）；最远对是 `V2-COMBO2P-ARM-PPO ↔ Z0-P38-REFLECT`（`2.0161`）与 `TAR9W64-FIX ↔ T1b-AB1-CF`（`1.9574`）。

## 三、后续工作建议

1. **池成员外挂依赖项体检与换血**：重点复核 `P12a2-TANK-2P`（`dC_long=-11.48%`）、`P18AW64-MINI-PPO`（`dA=-9.20%`）与 `COMBO5K-MULTI-PPO`（`dC_all=-6.56%`），评估是否由同职能或无外挂新秀（如 `Z0-P27-A6PPO`、`Z0-P28-S11PPO` 或 `DG-PG2-ECO-A6` 等高 `C` 候选）在后续池汰换中接班，同时借 `85` 维 `zRMSD` 避免 `0.35–0.47` 近邻区继续堆叠重复风格。
2. **收窄 `Arena` `B` 轴抽样噪声**：现行 `b-arena-page` 的 `44.77 pt` 6-seed 极差对单包入池/排名波动偏大；对高价值候选或锚点晋级判断，可考虑在 `promote` / 复核时辅以多 seed 平均或并排参考 `b-arena-pl`（`ε=0`）稳定性。
3. **继续推进白防条件化与低威胁误防治理**：`85` 维普查已将 `2.0` 的 `noThreatDef`（`18.4%` vs `1.8` `5.0%`）量化钉实；结合 `12-12` `Z0-P38-REFLECT` 复盘，优先通过合法可解释的威胁条件化训练口径压低无效白防、提升 `myEp≥2` 输出窗口。
4. **保持谱系图与工作树卫生**：后续每批 `v7` 裁剪或历史失权包归档，均通过仓外 quarantine + `map-audit` / `check-lineage` 闭环核验；`obs5` 失权历史记录仅用于 `谱系图` 追溯，不回灌排行榜或行为投影拟合。
