# HANDOFF · 2026-12-05 00:3x · 夜班收工（qoder）· 口径已改、记录层已修、三队列已判死

> **基线**：`main` HEAD 用 `git log -1 --oneline` 现读（本文件不写死 SHA）· 规则指纹 **`2c3a6ca8`** ·
> 池 **36 枚（`hard 16 / soft 20`）** · 版本 `v2.2.7` · **本夜没有入池、没有发布**。
> 逐批账在 `CHANGELOG.md` 的 v2.2.7 第五～第十批；进度台账在 [`PLAN-2026-12-04-overnight.md`](PLAN-2026-12-04-overnight.md) §六。

## 一、本夜做完的（都已提交推送）

1. **闭环口径改成珠 50% / 天火 75%，并收成单一来源**（第五批）。
   常数在 [`tools/audit-lib.mjs`](../../tools/audit-lib.mjs)：`BEAD_LOOP_MIN_SPENT` / `FS_LOOP_MIN_RATE` / `CURSE_LAND_WARN`；
   `promote-champion` / `champion-gate` L3「火」/ `skill-report.html` 绿线 / `firestorm-closure` 全部吃它。
   **改这两个数 = 改口径**（要重算在册读数），所以 `ship-promote` 加了值钉 + 边界行为钉（0.49/0.50、0.74/0.75、贴 0⇒NA）。
2. **臂的记录层补齐**（第六批）：`.bak.meta.json` 现在带 `arenaShapesResolved / arenaSlots / arenaShare / shapeHits / keyCounts /
   beadSpendEvents / beadExpireEvents / beadSpendBonus`。**归因不必再靠人回忆**——本夜的三批复盘全部只读产物完成。
3. **两道入口闸**（第六批）：`requireWidened`（`hid2<64` 默认拒绝）此前**全仓零覆盖**，现由 `selftest2` **T20**（37→38 条）钉住；
   新增 `requirePayoff`（`--unlock` 必须带剂量 + 归因）。
4. **卫生**（第七批）：废臂报告出库（**对账后只挪 2 枚**，`2PQUOTA-E2-JN-w64.json` 是 registry `active` 的 map 节点 ⇒ 留档）；
   `firestorm-closure-1124.tsv` 34→36 行；`map-table-selftest` 两条写死活表行数的腿换成"与文件自对账"（15/15）。
5. **三队列开臂并收口**（第八～第十批），每臂都带**同 seed 裸对照**：
   A → [`FINDING-2026-12-04-curse-ablation-a1.md`](FINDING-2026-12-04-curse-ablation-a1.md) ‖
   B → [`FINDING-2026-12-05-bead-loop-b1.md`](FINDING-2026-12-05-bead-loop-b1.md) ‖
   C → [`FINDING-2026-12-05-arm-breadth-c1.md`](FINDING-2026-12-05-arm-breadth-c1.md)。

## 二、下一班先读的三句（都是实测，不是观点）

- **裸 PPO 续训会把在册包自己的稀有键洗掉**：`PROTW64-ECO3-PPO` 的 `proto` 12 格 / 81 次 → **0 格 / 11 次**（同 seed 裸对照）；
  带 `--payoffW=0.42` 那枚反而 12 → **14 格 / 125 次**。
  ⇒ **凡拿在册成员当 `--up` 续训，默认带 `payoffW≥0.4`**。这是本夜唯一净正向操作结论，而且它堵的是**池自身退化**，比补盲更要紧。
- **`--unlock` 只改探索期分布，不改收敛后的策略**：`armor` 归因 49 次 ⇒ Stage 1 **0 格 0 次**。
  所以手册里"解锁 tank,armor,proto,cannon"这句**别读成"能学会这些键"**（措辞待改，见 §四.3）。
- **`--unlockProb` 默认 0 ⇒ 光写 `--unlock=` 是逐位无效旗标**（同 seed 对照 wid 完全相同）；`--allowNoPayoff=1` 才放行，且那样产物禁止入池。

## 三、已判死、不要重跑的（AGENTS §15）

| 路线 | 判决 | 依据 |
|---|---|---|
| `--shapeKey=curse:-w` 做"贴贴瘦身" | **不作为独立杠杆**（裸训已吃掉大部分效果，`-0.05` 在 hard 位甚至不如对照） | FINDING-a1 §二/§五 |
| `--beadSpendW` 抬花珠率 | **判死**（发奖 4 次 / 6000 局；机会 0.01/局 ⇒ 要改配方不是改口径） | FINDING-b1 §三/§六，另 11-30 `packBeadSpend` 同向 |
| `--unlock` 从零先验长新键 | **判死**（C1 armor；与 E3/PILOT 的 proto 同型，换键复现） | FINDING-c1 §一.1 |
| 2P 专用带 | **不做**（用户已裁） | `PLAN-2026-12-04-next-training.md` |
| `LE-SURG` 那条改"盲贴被挡"的路 | **已停**（§153 定案，塌稀有键与塑形项无关） | `METHODOLOGY §153`、`FINDING-b1` §七 |

## 四、留给白班的两裁 + 一件文书活

1. **覆盖目标口径**：`proto 5 / cannon 4 / armor 5 / taunt 5 / transfer 5 / miniT 5 / mine 5 → ≥7`、`armor/tank ≥10`
   这套**枚数**目标，本夜证明在现有母本集合内**没有可行路**（三条路各自证否）。
   要么改成"每键深度 / 带内可得性"（与 §2.3 的共现实证更配），要么承认要先 coldstart 造新载体（那是造新线，不是补盲）。
   ⚠ 顺带：`armor` 的真实厚先验只有 3 枚（`TA-H1` 101 ‖ `TK-TAC-C16` 100 ‖ `TAR9W64-FIX` 89，且只有最后一枚是 hard），
   `TK-FIELD-H2` 6 格 / `PGW64-FIRE-C3-PPO` 2 格属**名义覆盖不是战力**（COVERTH=3 次/格）。
2. **要不要给"在册成员当 `--up` 的续训"上一道 `payoffW` 入口闸**——它会挡掉现在的默认裸训路径，属**改规矩不是补洞**，本夜没擅自加。
3. **文书**：`HANDOFF-2026-12-04-overnight-batch2.md` 里两处已被本夜实测订正——
   ① `--unlock=proto,cannon,tank@0.18` 那种写法照抄会崩（`resolveSk` 只认技能键，剂量走 `--unlockProb`）；
   ② 该文件 §五 说"注册 `defreflectgun`"是假缺口（四个热点早在 `tools/p2-baselines.mjs` 的 20 个基准里）。
   这两条已记在计划里，**原文件留作当日原话不改**（谁引用的要自己核对）。

## 五、盘面待办（小事，顺手）

- `scratch/arms/` 里本夜产物（`A1*` `A1b*` `A1-CTRL*` `A3*` `A3b*` `B1*` `B1b*` `C1*`、`TMS5W64.bak`、`TNW64.bak`、`sr-check/`）
  未入池、`registry.tsv` 无名 ⇒ 按 §24 **整体挪仓外隔离目录**，不要 `rmSync`。
- `map-table-selftest` 与 `champion-map/README.md` 有关，但**不接任何 np-test 门**（`grep -rl map-table-selftest tools/` 空）
  ⇒ 它红着 CI 不会知道；要么接进 `meta-lint`，要么在 README 里写明"这是本地自证，非门禁"。本夜只把两条假红腿修对。

## 六、复现（本夜全部命令都在三篇 FINDING 的 §复现 里）

```
node docs/research/evidence-2026-12-04-closure-recalc/recalc.mjs   # 36 枚闭环分母（新口径 50%/75%）
node tools/np-test.mjs --group=ship                                # 47/47（含改过的 D78）
node training/proto2/selftest2.mjs                                 # 38/38（含 T20）
node tools/map-selfcheck.mjs                                       # 四视图 0 FAIL
```
