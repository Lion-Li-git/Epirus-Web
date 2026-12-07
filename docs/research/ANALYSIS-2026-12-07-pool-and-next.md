# 2026-12-07 仓库现状盘点与后续工作分析

> 采样时点：`2026-12-07 11:16 CST` ‖ 基准提交：`8a7f5e94`（`v2.2.22`）后收口本轮盘点与 `fam=29` 描述统一。所有数字均来自本机实测与仓内表读数。

---

## 一、家族 29（`fam=29`）描述对齐与归并策略

- **原描述的问题**：[champion-map/data/registry.tsv](file:///d:/code/Epirus-Web/champion-map/data/registry.tsv) 与 [champion-map/data/page/lineage.tsv](file:///d:/code/Epirus-Web/champion-map/data/page/lineage.tsv) 中的 `fam=29` 标签原为 `2.0 obs6 条件 wastePen + PFSP 回血清洁线（12-06）`，仅覆盖最初 `V2-FS-CLEAN` 等 4 枚，未能反映 12-06 夜间与 12-07 白班的后续 8 枚（`--pfspTeamFrac` 齐刷防重、多技注入与高 `wastePen` 推过、`--unlock=mirror` 条件解锁及 `5:long` 人席平衡）。
- **处理方式（不新开家族）**：直接将 `fam=29` 在 `registry.tsv` 与 `lineage.tsv` 中的全部 12 枚标签统一修订为 **`2.0 obs6 PFSP/齐刷 + wastePen 条件回收与多技补全线（12-06–07）`**，并重编演化图与趋势页；后续短期内仍在此范式内的补强与微调继续沿用 `fam=29`，不另立 `fam=30`。

---

## 二、仓库各面当前现状

### 1. 现役冠军池（26 枚，100% `v:92 / obs6 / S1o / hid2=64`）
- **带位与架构**：`hard 13 / soft 13`，`untracked=0 / dupWid=0 / blockedAuto=0 / seatKilledAuto=0`；`PG-CN` 与 `TK-FIELD-H2` 退役后，**全池 26 枚已全部为 `h64`（19,681 参数）**，不再遗留 `h24` 旧件。其中 `fam=28` 在役 15 枚、`fam=29` 在役 11 枚（另有 `V2-MINE-CLEAN` 已退池保留在册）。
- **Arena B（24 锚联盟，page 剂量，6 seed 中位）分布**：
  - `hard` 带（13 枚）：`99.4`（`A6W64-MINE-PPO`）到 `-1.8`（`PGW64-FIRE-C3-PPO`），多数在 `50–99pt` 区间，新入池 `V2-DG-MIR4-PPO` 为 `64.0pt`；**异常偏弱席为 `PGW64-FIRE-C3-PPO`（`-1.8pt`）与 `V2-MINE-ARM-PPO`（`4.3pt`）**（主要凭稀缺技能覆盖留用）。
  - `soft` 带（13 枚）：`58.4`（`V2-CAN-COMBO-PPO`）到 `-27.0`（`V2-CMINE-ARM6-PPO`），新入池 `V2-ECO3-MIR-BAL3` 为 `25.2pt`。按 `pool-add --audit`，当前有 `25/26` 枚种子间 `σ` 大于当选窗口 `5.8pt`（`arenaOverBand=25`），说明单点 Arena B 只看水平带、不可直接当排序键（`POOL-CONTRACT §5.2`）。
- **§155 十项硬线（要求每项 `≥ round(26/5) = 5` 枚）与薄票现状**：
  - 全部十项已达标：`tank 14`、`armor 12`、`proto 12`、`taunt 9`、`transfer 8`、`firestorm 7`、`cannon 7`、`mine 5`、`miniT 5`、`laserEye 5`；基石卡 `ring 21 / bigT 21 / railgun 17`；特化恢复 `mirror 2`（`V2-DG-MIR4-PPO` + `V2-ECO3-MIR-BAL3`）、`dualGun 1`（`V2-DG-MIR4-PPO`）。
  - **薄票风险（按单包覆盖格数 `< 5` 或次数 `< 30` 看）**：
    - `laserEye` 总共刚好 `5` 枚压线，其中 `PFSP-C2-CHAIN-P4` 只有 **`1` 格 / `13` 次**（真正厚票仅 `LEW64-BEAM-C2-PPO 85`、`LEW64-SOFT-KIT 59`、`PFSP-A1-LES2 26`、`V2-FS-CLEAN 14`）；
    - `miniT` 总共刚好 `5` 枚压线，其中 `P18AW64-MINI-PPO` 只有 **`1` 格 / `16` 次**、`V2-CMINE-ARM6-PPO` **`2` 格 / `30` 次**（厚票主要在 `PFSP-C2-CHAIN-P4 47`、`PFSP-C1-CANMINE 5`、`PGW64-FIRE-C3-PPO 4(135)`）；
    - `mine` 总共刚好 `5` 枚压线（`V2-MINE-ARM-PPO 38` + `A6W64/DG-PG2-ECO-A6/PFSP-C1 14–15` + `V2-CMINE-ARM6-PPO 14`）；
    - `cannon` 虽有 `7` 枚但呈两极：`3` 枚极厚（`PGW64-FIRE-C3-PPO 110`、`V2-CMINE-ARM6-PPO 95`、`PFSP-C1-CANMINE 46`），其余 `4` 枚偏薄（`V2-E3B-F60-PPO 12`、`V2-CAN-COMBO-PPO 9`、`V2-ECO3-ARM-PPO 6`、`V2-MINE-ARM-PPO 2(20)`）；
    - `mirror` 当前 `2` 枚均偏轻量：`V2-DG-MIR4-PPO` 为 `2` 格 / `20` 次，`V2-ECO3-MIR-BAL3` 为 `4` 格 / `33` 次；
    - `armor` `12/26` 距半池目标（`13` 枚）差最后 **1** 枚（`V2-ECO3-MIR-BAL3` 为 `3` 格 / `26` 次，可算轻票）。

### 2. 训练线、夹具与代码侧现状
- **训练旋钮 KPI**：[training/knobs.mjs](file:///d:/code/Epirus-Web/training/knobs.mjs) 共登记全集 `35` 根（KPI `≤40`，暗键 `0`），合规且未再膨胀。
- **PPO 默认池对手遗留**：[training/proto2/ppo-worker.mjs](file:///d:/code/Epirus-Web/training/proto2/ppo-worker.mjs) 中的 `DEFAULT_POOL_OPPS`（`PG-DR`、`FS-DR`、`FS2-LE26`、`PG-CN`、`PROTO-H2`、`RD-PG`、`DR-R3E`）仍全部是**已退役 `h24` 老包**。虽然近期主力配方已开 `--pfsp=1`（PFSP 胜率采样），但 `poolFrac=0.25` 抽样仍有一部分直接打这 7 枚退役包，对手强度已显著落后现役 `h64` 冠军池。
- **Stage-1 夹具窗口**：[champion-map/data/skill-report/fixtures.tsv](file:///d:/code/Epirus-Web/champion-map/data/skill-report/fixtures.tsv) 当前钉在 `fx-pool1206c`（顶 5 真包：`A6W64-MINE-PPO`、`COMBO2P-TRANS-PPO`、`COMBO5K-MULTI-PPO`、`DG-PG2-ECO-A6`、`P12a2-TANK-2P`）。注意只要不动这 5 枚，加减其余池成员都无需全池重扫；一旦要换下 `COMBO2P-TRANS-PPO` 等窗内成员，需同笔 bump `fixtureKey` 并全池重扫 26 枚。
- **浏览器兜底包与多人数验证边界**：
  - [js/bundled-champion.js](file:///d:/code/Epirus-Web/js/bundled-champion.js) 与 [js/bundled-champion-3p.js](file:///d:/code/Epirus-Web/js/bundled-champion-3p.js) 仍是无法重烘的历史 `v7 (5689 参数)` 兜底包（页面正常运行全走分片池，仅当池加载失败时回退）；
  - 6–8 人桌目前仅覆盖浏览器建局+前几回合推进（[tools/smoke.mjs](file:///d:/code/Epirus-Web/tools/smoke.mjs)），终局战斗回归（`battle-test`）仍只覆盖 2/3/5 人。
- **磁盘与隔离区体积**：`scratch/` 下当前累计 `2,067` 个文件、约 `287.46 MB`（不入 Git，含历史探测、中间权重与阶段日志）；仓外隔离目录 [Epirus-Web-artifacts-quarantine](file:///d:/code/Epirus-Web-artifacts-quarantine) 共有 `57` 个子目录，均按 Rule 24 保留。

---

## 三、后续工作优先级建议

### P0（池质量收口 · 低成本高收益）
1. **将 `armor` 补足 `13/13` 半池目标，并同步消化“同质同胞包”**
   - 池中可优先升级的 `soft` 席位是 `COMBO2P-TRANS-PPO`（无 `tank`、无 `armor`；但位于 `fixtures.tsv` 顶 5，替换时同笔 `fx-pool1207a` 全池重扫）或从 `hard` 无 `armor` 强强度席（`PGW64-ECO3`、`PROTW64-ECO3-PPO`）出发做一轮不加 `supfit` 的条件 `armor+proto` 强化；若同时替换 `V2-E3B-F60-PPO`（Qoder 记录 0% 珠闭环同胞）+ `COMBO2P-TRANS-PPO`，可同时推高 `armor` 厚度并改善闭环比。
2. **加厚 `mine / miniT / laserEye` 三条 `5` 枚压线线，防止下轮微调触底**
   - 这三项均恰好压在 `round(26/5)=5` 硬线上，且 `PFSP-C2-CHAIN-P4`（`laserEye:1`）和 `P18AW64-MINI-PPO`（`miniT:1`）非常薄。建议给现有无这三技的强 `hard`/`soft` 载体加一到两枚双/三技兼载体（特别推荐优先补 `laserEye` 厚票 + `miniT` 厚票，而不是等退役旧件时才临时救援）。

### P1（训练基础架构与对抗升级）
3. **升级 `DEFAULT_POOL_OPPS` 对手池（`h24 → h64` 现役代表）**
   - 当前 `ppo-worker.mjs` 默认 `poolOpps` 仍是已全数退役的 `h24` 列表，导致强化训练中的 `poolOppFrac=0.25` 陪练偏弱。建议先跑一轮 Rule 17/基准对表方案：把 `DEFAULT_POOL_OPPS` 迁移为可配置 preset 或更新为现役强代表组合（覆盖高防、高攻、贴贴天火、`mirror/tank`、强 `2P/5P`），让 `--pfsp=1` 下的强包压力真正对齐现役 `v2.2.22` 池水平。
4. **验证并收紧 `mirror` 条件密度与 `dualGun` / `ring` 经济闭环**
   - 当前两条 `mirror` 包已完全解决 `2P` 和 `90210/90211` 人席否决问题，但 Stage-1 使用格数分别为 `2` 格（20 次）和 `4` 格（33 次）。下一轮可用已证明有效的方法论（**不经 `supfit` 洗线，直接在有先验包上拉高条件 `--unlock=mirror` + `--payoffW` 并保持 `2:multi@4..5` + `5:long@4..5`**）再把单包 `mirror` 格数推向 `8–15` 格，顺手把 `PGW64-FIRE-C3-PPO`（Arena B `-1.8pt`）等弱 `hard` 席位替换升级。

### P2（工程卫生与远端边界）
5. **周期性清理 `scratch/` 临时产物**：按 Rule 24 对 `scratch/` 下无用早期 `.bak` 与临时日志做一次归档迁出（先与 `registry.tsv` 对账在册路径后整体挪仓外 `cleanup-2026-12-07-scratch/`），释放 `287 MB` 中过时的中间检查点。
6. **补齐 6–8 人终局对战回归（可选长期项）**：在 `tools/battle-test.mjs` 或独立 smoke 用例中增加 1 组 8 人缩短回合快局到 `over=true` 的契约校验，使 6–8 人覆盖不止停留在 3 回合推进层面。

---

## ⚑ 12-07 22:4x 夜班复核（qoder）——本文件 11:16 那份盘点里有三处要改口径

1. **建议 6 已经落地**：`battle-test --players=8` 自 `v2.2.23` 起在 `.github/workflows/gates.yml` 的 browser 档跑（见 `HANDOFF-2026-12-07-audit-fixes.md` P2），本条不再是待办。同理 §155 那句「`armor` 12/26 差 1 枚」也已达标（现 **13/13**）。
2. **本文件 §二.1 的 Arena B 带表（`99.4 … −27.0`）现在无法判 vintage**：那些 pt 住在 `arena-noise-floor-1118.tsv`，而**这张表此前只有数值列，没有 `at`、也没有指纹列** ⇒ 谁在 12-06 14:03 那次改规则之前测的，人肉都得翻 git。夜班已给 5 张在册读数表加尾列 `fp` 并重测在册 26 枚（`exam4n-arena-page` 的 `arR` 实测漂 **10 枚 / 最大 39pt**），账与逐枚读数见 [`HANDOFF-2026-12-07-night-qoder.md`](HANDOFF-2026-12-07-night-qoder.md) §三。
3. **「薄票风险」那张表仍然成立，但要加一条**：`mine/miniT/laserEye` 三条恰好压在 `round(26/5)=5`，**余量为 0**；另外「闭环票」不在 §155 十项里、也没有门读它，所以白班那三笔「§155 十项 0 倒退」的同时**珠闭环票从 9 掉到 7**（更正已写进 `docs/METHODOLOGY.md` §155.2）。⇒ 以后"顶谁"除了三本账，闭环那一本要手工算。
