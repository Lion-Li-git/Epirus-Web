# FINDING · 2026-12-08 现役池的行为近重复：谁像谁、为什么像、怎么避免

> 起点：用户 12-07 夜「现在仍然有一些包的行为方式很接近，你可以考虑有什么训练方法可以避免这些情况」。
> 量具 = `tools/pool-behavior-distance.mjs`（新）‖ 血统账 = `champion-map/data/page/lineage.tsv` 的 `parent` 列 ‖ 键账 = `champion-map/data/skill-report/*.json` 的 `stage1.coverage`。

## 一、口径（先把尺写清楚，否则又是一把没条款的尺）

- 向量：一枚包在 Stage-1 三十格并集里**各键的出手次数**（`closure[键].uses`）归一化成分布 ⇒ 量的是"它在场上打什么"，不是"打赢没有"。
- 距离：**Jensen–Shannon 散度**（log2 基，0 = 分布同形，上限 1）。不用余弦是因为余弦对"总量差很多但形状一样"不敏感，而这里要的正是形状相似度。
- 分母门：出手总数 <100 的枚不参与排序（分布本身就是噪声）。现役 26 枚**全部过线**，所以这次没有"因分母太小而失明"的格子。
- ⚠ 它是**行为面**相似，不等于胜率相似，也**不等于"该退哪一枚"**——退人仍按 D-39/D-49 的三本账 + 手工闭环账算。

## 二、实测：325 对里 JSD<0.02 有 3 对，<0.05 有 15 对

| JSD | 一对 | 带 | 为什么像（血统/键账证据） |
|---:|---|---|---|
| **0.0041** | `V2-CAN-COMBO-PPO` ↔ `V2-E3B-F60-PPO` | soft+soft | **同一个父 `TFW64-COMBO-PPO`、同一天、同 seed 只差剂量**（frac 0.3 vs 0.6）——这是我 12-07 自己入的两枚，当时已在交接里标"同胞件，风格多样性不增" |
| **0.0082** | `A6W64-MINE-PPO` ↔ `DG-PG2-ECO-A6` | hard+hard | **母子同时在场**（A6W64 的父就是 DG-PG2-ECO-A6），而且两者键集**逐字相同**（`proto:1 mine:15`） |
| 0.0200 | `PFSP-A1-LES2` ↔ `V2-FS-CLEAN` | hard+hard | 不同父，但都是**只有两键的窄件**（laserEye/firestorm）⇒ 分布被键集合本身决定 |
| 0.0223 | `LEW64-BEAM-C2-PPO` ↔ `LEW64-SOFT-KIT` | soft+soft | **同父 `FS2-LE26`** 的两枚子代 |
| 0.0262 | `COMBO5K-MULTI-PPO` ↔ `V2-E3B-F60-PPO` | hard+soft | 同父 `TFW64-COMBO-PPO`（跨 fam28/fam29 的**三代同堂**） |
| 0.0281 | `P12a2-TANK-2P` ↔ `PGW64-ECO3` | hard+hard | 都是窄件（proto/taunt/tank 个位数格）⇒ 打法只剩"攒钱 + 坦克"一条路 |

**血统账（比 JSD 更硬的一条证据）**：现役 26 枚里
- **同一个父生了多枚现役**的组有 2 个：`TFW64-COMBO-PPO` → **4 枚**（`COMBO5K-MULTI-PPO ‖ COMBO2P-TRANS-PPO ‖ V2-CAN-COMBO-PPO ‖ V2-E3B-F60-PPO`）‖ `FS2-LE26` → 2 枚。
- **母子同时在场 6 枚**，其中一条链是三代同堂：`PGW64-ECO3 → V2-ECO3-ARM-PPO → V2-ECO3-MIR-BAL3`。
⇒ 所以"行为接近"不是玄学感受，而是**池里有同一条血统的多个节点**；JSD 只是把它显示出来。

## 三、要避免的话，能动的有三个面

### 面 1 · 入池算账（最便宜，今天就能开始）
- **顶人优先顶"同链里键集被另一枚完全包住"的那一枚**——实测现在有两处这样的位置：
  1. `A6W64-MINE-PPO` ↔ `DG-PG2-ECO-A6`：键集完全相同 ⇒ 退任一**不赔键**，且子代更强（win 0.63 vs 0.51）；
  2. `COMBO2P-TRANS-PPO` ⊂ `V2-COMBO2P-ARM-PPO`：母有子无的键 = 无 ⇒ 退母**不赔键**，还多进 armor/tank 两票。
  ⚠ **两处的母本都在 Stage-1 夹具窗口里**（`fx-pool1206c` = `hard.slice(0,4) + soft.slice(0,1)`）⇒ 动它们必须同笔 bump `fixtureKey` 并**全池重扫 26 枚**（≈21 分钟），不是免费动作。
- 反面清单（**不**是自由位置）：`V2-MINI-CAN-ARM8 ← P18AW64-MINI-PPO`（母带 proto，退母 proto 12→11）、`V2-COMBO5K-P2 ← COMBO5K-MULTI-PPO`（母带 firestorm）、`V2-ECO3-ARM-PPO ← PGW64-ECO3`（母带 transfer/taunt，**且母是珠闭环载体**，退它珠票再掉一张）。
- 建议加一条软规矩（**先不加门**，符合「可以加，但尽量少加」）：**同一父边的现役成员数 ≤2**，超了就在交接里写明理由（今天 `TFW64-COMBO-PPO` 有 4 枚）。

### 面 2 · 训练侧真正能推开分布的旋钮（在册，别再重证）
- **换血统比换剂量有效**：同起点同 seed 只差剂量的两枚，JSD 只有 **0.0041**（实测）——它们本来就应该是同一个东西。要多样性就换**母本**，不要只换 seed/剂量。
- `--teacher2keys` 键道不相交 ‖ `--teacher2Shapes` 按桌形分教师（两教师标签在同一键层竞争会让 argmax 塌回保守，GD9 的教训）‖ `--arenaPool=names:…` 定向对手分布 ‖ `--rareOnly/--rareFrac`。
- 改**奖励面**也会改分布形状：`--wastePen 0.12→0.30` 把 `beadburst` 从 50.0 推到 92.5（同 seed 四臂对照），而加剂量与改桌形都推不动它 ⇒ "贴着五五开"的格子只有这条路。
- ⛔ 别指望"串行注入"堆出多套路：注入是**覆盖**不是累加（`armor→miniT→cannon` 三腿只留最后一腿的键，实测）。多键要靠"一枚带动一串的键"（armor 顺带长 tank/cannon/taunt）。

### 面 3 · 抽签侧（**我没动，属产品裁定**）
- 实机 `tools/play-feel.mjs --cases=regular5` 抓到：**同一张桌子上出现了同一枚包两次**（`玩家3=V2-CAN-COMBO-PPO ‖ 玩家4=V2-CAN-COMBO-PPO`）。`js/pool-draw.js:compose` 是逐席独立从带里抽，不去重。
- 改成"逐席不同枚"技术上很小，但它**换的是抽样口径**：在册阶梯账、Arena 地板、seatKill 带内比较全是在这台抽样上量的（AGENTS §7/§8 新尺=新列族）⇒ 要动就得整批重测，且 26 枚里 hard/soft 各 13 枚，8 人桌要 7 席不同枚时带内只剩 6 枚可选会触发新的降级话术。**留给用户点头**。
- 缓解措施已经做了：开局状态行现在会把重复合并显示成 `×2`（`ui.js:oppRosterShort`），玩家至少看得见。

## 四、复现命令

```bash
node tools/pool-behavior-distance.mjs --top=10 --json=scratch/behavior-distance.json
node tools/play-feel.mjs --cases=hard5,regular5,sparring5,mix5,mix8,mix2 --max-ms=560000
node docs/research/evidence-2026-12-08-families/check-family-merges.cjs   # 家族合并的证据面（同一天另做）
```
