# PLAN — 2026-12-15 基于 25 技 `perCast` 口径的后续研究与训练规划

> **状态**：规划留档（只读落盘，**暂不开工训练臂**）。基线提交：`main @ 123b5c4f`（rulesFingerprint `e5a3c84f`、`fixtureKey=fx-pool1212a`、27/27 在册池已入表）。
>
> **方法论与仓规边界（`AGENTS.md` §15/§21 & `docs/METHODOLOGY.md` §155）**：
> 1. `firestorm` 已达标不训；`rod` / `purify` / `dualGun` / `mirror` 延续 §155.2/§155.3“不追覆盖”定调，不因数值低而开覆盖臂。
> 2. 零先验键不走 RL `--unlock`（`C1/D5/N3` 三次证伪）；训练优先针对**已有活跃出手的现役载体**做条件化提效与消废。
> 3. **用户裁定（2026-12-15 12:13）：`tank` 与 `sword` 不做硬压溢价消废**——二者属基础输出技能（兜底稳穿普通防/反弹，防对手盲防），`stage1.perCast.tank/sword.unneededRate` **仅作只读观察与风格画像**，不进训练负惩罚，避免把基础攻击打断或压成不敢出伤。

---

## 一、优先方向 A：`holo`（全息屏障）裸包净效转正

### 1. 现状依据
- 显式关掉 UI 端部署先验 `setSupportPrior(0)` 后（[probe-shield-value.mjs](../../tools/probe-shield-value.mjs) 4242/4243 双 seed + [FINDING-2026-12-14-shield-value-caliber.md](FINDING-2026-12-14-shield-value-caliber.md)）：
  - `V2-E3B-F60-PPO`：102 手、毛点数率 `13.7%`、**净点数率 `−35.3%`**（普通动作白送 50 手，真救即死 3）；
  - `COMBO5K-MULTI-PPO`：104 手、毛点数率 `9.6%`、**净点数率 `−48.1%`**（普通动作白送 60 手，真救即死 2）；
  - `V2-MINI-CAN-ARM8`：155 手、毛点数率 `18.4%`、**净点数率 `−39.0%`**（普通动作白送 89 手，真救即死 13、保护链招 23）。
- 说明负收益完全来自模型本体瞄准习惯，而非仅页面先验层问题。

### 2. 计划动作（未开工）
1. **起手母本**：优先 `V2-MINI-CAN-ARM8`（救援含金量最高）与 `V2-E3B-F60-PPO`。
2. **训练机制**：设计条件化全息负外部性惩罚 / 门控（只罚“无威胁、非防御、非准备链招且非濒死救场”的普通动作白送盾，不降“救即死/保链招”奖励）。
3. **双尺验收**：
   - `probe-shield-value.mjs` 双 seed（`4242`/`4243`）下 `holo.netEffectRate` 由负转正（或显著抬升），且 `lethalSaved` 与 `targetPrep` 保护不倒退；
   - `pool-skill-report --stage=1` 的 `perCast.holo` 与 `2P` / `arena` 主考卷同步过线。

---

## 二、优先方向 B：`mine`（地雷）低触发与自覆盖治理

### 1. 现状依据
- Stage-1 全池 `perCast.mine` 揭出两类明显可区分的载体表现：
  - `PFSP-C1-CANMINE`：123 手、`triggerRate=32.5%`、`effectRate=33.1%`、`expired=78`、`overwritten=3`；
  - `A6W64-MINE-PPO`：271 手、`expired=232`、**`triggerRate=8.6%`、`effectRate=10.8%`**（另见 [FINDING-2026-12-14-skill-efficiency.md](FINDING-2026-12-14-skill-efficiency.md) 中 `mine` 单次触发可打 `3.34` 归属伤，但 60% 过期与 ~6% 自覆盖拉低均值）。

### 2. 计划动作（未开工）
1. **先拆因再动手**：用 `probe-mine-eff.mjs` 按人数（`2P / 3P / 5P / 8P`）与模式（`multi / long`）分层对照 `A6W64-MINE-PPO` 与 `PFSP-C1-CANMINE`，定位低触发究竟来自“小人数低威胁局乱埋（如 2P/残局）”还是“场上未形成非狙击集火局势”。
2. **轻干预试验**：
   - 先验/塑形侧加“己方 `mineArmed=true` 时重埋自覆盖”的精确负反馈；
   - 按拆因结果决定是否对小桌人数 / 低攻击压力窗口做埋雷条件化约束。
3. **验收**：`perCast.mine.overwritten` 趋近 0、`triggerRate` 与 `effectRate` 上抬且不损失多人类别主池竞争力。

---

## 三、次优先级：行为止损拆因与只读体检接轨

1. **`ring`（聚能环）1 手断链拆因（暂不直接加硬惩罚）**
   - `CMB-9101` 有 **59.2%** 的链在第 1 手就断掉（净亏 `−2` 到 `−3 EP`），而 `V2-EC3A-MINE-PPO` 仅 `13.4%`（`avgChainLen=10.54`）。
   - 下一步先只读拆分断链原因：**被动被打断（`miniT` / `bigT` / 阵亡）** vs **残血被迫转防** vs **无压力主动乱换卡**；只有第三种才适合做轻惩罚止损。
2. **`mirror`（镜面反射）廉价复制只作体检警示，不开覆盖臂**
   - `V2-DG-MIR4-PPO`（28 手）与 `V2-ECO3-MIR-BAL3`（34 手）`cheapCopyRate=100%`，均价仅 `0.04 EP` 与 `0.32 EP`。
   - 遵循 §155.2 不专门开覆盖臂；在后续涉及这两枚包迭代或选拔替换时，将 `cheapCopyRate` 与 `avgCopiedEp` 作为选拔/淘汰体检参考，避免被虚高的 `effective=94%–100%` 误导。
3. **候选 `promote --dry` / 体检诊断接轨（只读、遵守 §155.4）**
   - 将 `stage1.perCast` 中高判别度只读列（`holo.netEffectRate`、`mine.triggerRate` / `overwritten`、`ring.abortRate`、`mirror.cheapCopyRate`、`purify.selfBuffLost`、`rod.effectRate`）接入候选入池体检诊断面板作提示信息；
   - **不往代码里新增硬编码配额红线或门禁阈值**（`§155.4` 铁律）。
