# FINDING · 2026-12-05 00:3x · 队列 C1 与三队列的共同判决：**探索到 ≠ 学到，覆盖枚数由母本先验决定**

> 预注册在 [`PLAN-2026-12-04-overnight.md`](PLAN-2026-12-04-overnight.md) §三 队列 C。
> 本篇先记 C1（`armor+tank`），再把它和 [`FINDING-2026-12-04-curse-ablation-a1.md`](FINDING-2026-12-04-curse-ablation-a1.md)（A）
> 与 [`FINDING-2026-12-05-bead-loop-b1.md`](FINDING-2026-12-05-bead-loop-b1.md)（B）合起来看——**三条臂撞的是同一堵墙**。
> 全部带同 seed（1204 / 6000 局 / 8 workers / 均衡 11 格 `--arenaShapes`）裸对照。

## 一、C1 读数（母本 `PROTW64-ECO3-PPO`，hard，`hid2=64` 免扩容）

配方按计划的线 2：`--unlock=armor --unlockProb=0.16 --payoffW=0.42`（G0-3 新闸要求解锁必须同时带剂量与归因）。

| 配置 | win | 并集 | `proto` 格/次 | `tank` 格/次 | **`armor` 格/次** | `jinshield` | 训练期 `payoffHits` |
|---|---:|---:|---|---|---|---:|---|
| 在册 `PROTW64-ECO3-PPO` | 60.33% | 18 | 12 / 81 | 11 / 78 | **0 / 0** | 8 | （老 meta 无此列） |
| `C1-CTRL`（裸 PPO，无 unlock） | 63.67% | 20 | **0 / 11** | 10 / 66 | 0 / **1** | 9 | 全 0 |
| `C1-ARMOR`（解锁 armor） | 60.83% | 20 | **14 / 125** | **18 / 106** | **0 / 0** | 16 | tank **221** / armor **49** / proto **117** / taunt 20 |

**四条读数，逐条都有对照：**

1. **`armor` 没长出来**：训练期 armor 拿到 **49 次归因**（比 E3/E4 的全 0 已经好一大截），
   但 Stage 1（temp 0.15）**一次都没打**（`totalUses.armor` 键都不存在）⇒ **`--unlock` 只改变探索期的分布，不改变收敛后的策略。**
   这与 E3/PILOT 记录的 `proto` 形状（rollout 打出 2,751 次 ⇒ 评估归零）是同一件事的第二次独立复现，
   **只是这次换了键**：所以它不是 `proto` 特有的，是**"零先验键 + 裸 PPO"这条路本身不通**。
2. **裸 PPO 会把已有的稀有键洗掉**：`C1-CTRL` 的 `proto` 从 **12 格 / 81 次 → 0 格 / 11 次**（并集 18→20 是靠防御/枪填的）。
   ⇒ 这就是 PILOT 当时"从 `PGCNW64` 起练，`proto` 回弹到 0"的**同 seed 复现**，而且这次证明它**与 unlock 无关**——裸对照就发生。
3. **`--payoffW=0.42` 反过来是 `proto` 的保护项**：同一母本同一 seed，带 payoff 的那枚 `proto` 从 12→**14 格 / 125 次**（不掉反涨），
   裸训那枚掉到 0。**这是本批唯一一条正向的机制结论**：
   回报归因买的不只是新键，**主要是"老键别被续训冲掉"**（与 §153 锚缓冲的动机同向，但这里是 payoff 在起作用）。
4. **`tank` 纵深确实成立**：11 格 / 78 次 → **18 格 / 106 次**（并集 18→20）。
   但它**不改变覆盖枚数**——`PROTW64-ECO3-PPO` 本来就是 `tank` 6 枚载体之一，换它自己只是把这一格做深。

⇒ **C1 不入池**：它没有净赢过自己的槽位（`armor` 目标失败；`tank`/`proto` 变深但池级键数一个不动），
按 §四 验收（覆盖枚数 + Arena B + G4/G5）它只满足"自身更强"，而**本夜目标是池级枚数**。

## 二、把 A / B / C 三批合起来看：一条机制解释全部读数

| 队列 | 想新增/改变的键 | 母本有没有该键的先验 | 训练期是否打到过 | Stage 1 评估结果 |
|---|---|---|---|---|
| A1/A3 | 把 `curse` **压掉** | 有（213 / 138 贴手，先验很厚） | 是（`shapeHits` 469~631） | **压掉了**（裸训就压到 40 / 76） |
| B1 | 把珠**花掉** | **无**（`railgun` 0 格 / 激光眼 0 格） | 几乎否（发奖 4 次 / 6000 局） | 花/得 2~3%，`railgun` 仍 0 格 |
| C1 | 把 `armor` **加上** | **无**（`armor` 0 格） | 是（`payoffHits.armor` 49） | **0 格 / 0 次** |

⇒ **规律：先验厚的键能被改变（A），先验为零的键既教不进（C1 armor）也教不出行为（B 花珠），
而"探索期打到过"完全不是"评估期会用"的证据。**
`payoffW` 的真实价值在**保已有键**（C1 的 `proto` 12→14 vs 裸训 12→0），不在开新键。

**这条规律直接否掉了现池的"覆盖枚数目标"**：`armor 5 / proto 5 / cannon 4 / taunt 5 / transfer 5 / miniT 5 / mine 5`
要到 ≥7，需要**从零先验的包里长出这些键**，而这正是三批臂都撞墙的那个动作。
在册账也支持：11-30 的 `packBeadSpend` 降废全败、`C/E 系列别再重跑同族加档`、§153/§154 蒸馏三头同训洗稀有键。

## 三、还剩下什么（不是"再开一臂"能解决的）

`armor` 侧现池真实分布（`coverage.armor > 0` 的 5 枚）：

| 枚 | 带 | `armor` 格 | `tank` 格 | win | 并集 |
|---|---|---:|---:|---:|---:|
| `TA-H1-S600` | soft | **101** | 28 | 45.75% | 18 |
| `TK-TAC-C16` | soft | **100** | 28 | 44.58% | 16 |
| `TAR9W64-FIX` | **hard** | **89** | 42 | 50.50% | 19 |
| `TK-FIELD-H2` | soft | 6 | 19 | 47.67% | 20 |
| `PGW64-FIRE-C3-PPO` | soft | 2 | 0 | 46.75% | 23 |
| （E3-ARMOR-TK64，未入池） | soft 候补 | 90 | 36 | 47.17% | 16 |

- **"hard 带 armor 独苗"是真的**（只有 `TAR9W64-FIX`），但要补第二枚 hard armor 载体，需要一枚
  **win ≥ ~50% 且带 armor 先验**的包——现池里带厚 armor 先验的三枚有两枚是 soft，
  E3 那枚（armor 90）win 只有 47.17%，**换不上 hard 槽**。
- **E3 换自己的母本 `TK-TAC-C16` 也不划算**：armor **100 → 90（退步）**、tank 28 → 36、win 44.58 → 47.17（顶到 soft 上限）。
  ⇒ 当时"无干净 1换1"的具体内容**不是没有槽位，是换上去没有净赢**。
- 所以"armor 5 → 10 枚"这个目标，**在现有母本集合内没有任何一条已证可行的路**：
  裸 PPO 加 unlock 不行（C1）、蒸馏加档在 11-30 已全败、E3 那种"从有先验的母本纵深"只加深度不加枚数。
  ⇒ **要么改目标口径**（把"载体枚数"改成"每键的出手深度/带内可得性"，这跟 §2.3 的共现账更配），
  **要么先造新载体**（从 coldstart 起训一批以 `armor`/`proto` 为主键的包，那是 E3 之前那条线的活，不是补盲的活）。

## 四、给下一班的三条可执行项（都不需要再赌剂量）

1. **`payoffW` 写进所有续训臂的默认配方**——本批的净正向结论只有这一条，且它保护的是**现役池的稀有键不被自己人洗掉**
   （C1 裸对照把 `proto` 从 12 格洗到 0 格，是**已经在池里的包的退化路径**，比补盲更该堵）。
   建议落成入口闸（同 `requireWidened` 的形状：`--up` 指向在册池成员且 `payoffW<=0` ⇒ 响亮警告或拒绝）。
2. **覆盖目标（≥7/≥10 枚）改口径或改路线**，别再开同族加档臂（AGENTS §15）。
3. **`--unlock` 的文案要改**：它现在的实际语义是"在探索期强制留出这一手的概率"，
   **不是"让包学会这一手"**——手册与旋钮说明里那句话（"解锁 tank,armor,proto,cannon"）容易被读成后者，本夜就照着开了 C1。

## 复现

```
SH="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"
node training/proto2/ppo-train.mjs --up=docs/artifacts/PROTW64-ECO3-PPO.bak --unlock=armor --unlockProb=0.16 --payoffW=0.42 --arenaShapes="$SH" --games=6000 --workers=8 --seed=1204 --out=scratch/arms/C1-ARMOR-PROTW64.bak
node training/proto2/ppo-train.mjs --up=docs/artifacts/PROTW64-ECO3-PPO.bak --arenaShapes="$SH" --games=6000 --workers=8 --seed=1204 --out=scratch/arms/C1-CTRL-PROTW64.bak
node tools/pool-skill-report.mjs --stage=1 --candidate=scratch/arms/<臂>.bak --pack=<臂> --out=scratch/arms/sr-check
```

## 边界

- 每臂**只有一粒 seed**（1204）。方向性结论（"探索到 ≠ 学到"、"payoffW 保老键"）在两枚不同母本、两个不同键上都复现了，
  但**幅度**（12→14 vs 12→0 的差）不该当定量结论用。
- 没走 `promote --dry` / 人席 / 阶梯：C1 停在快筛（覆盖枚数没动），没必要进完整链。
- 产物全在 `scratch/arms/`（未入池、`registry.tsv` 无名），收工按 AGENTS §24 挪仓外隔离区。
