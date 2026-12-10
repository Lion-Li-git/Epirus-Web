# FINDING · 2026-12-10 臂 A 判负：`dmgW` 撼不动开局第 2 回合的反弹均衡

> 起点：DS 12-09 夜 [`FINDING-2026-12-09-opening-reflect-equilibrium.md`](FINDING-2026-12-09-opening-reflect-equilibrium.md) 的臂 A 提案（在 8P 的 rank/奖励里抬早期输出）。
> 本文只记**读数与判决**，未改池/权重/考卷/产品规则。

## 一、口径（先写清尺）

- 主体起点：`docs/artifacts/A6W64-MINE-PPO.bak`（hard 池成员；探针实测它自己 r2 **反弹 100%**）。
- 三臂同源同 seed（9701）、同 6000 局、同形状 `8:multi@4,5:multi@2,2:multi@1`、同 `--payoffW=0.42`（起点是在册池成员 ⇒ 训练入口的 fail-fast 守卫要求带 payoffW，裸续训被它挡下，理由是 12-05 C1 实测"裸续训在洗池子"）。
- **唯一变量**：`--dmgW` = 0（对照）/ 0.18 / 0.35。产物 `scratch/arms/A6W64-DMG{0,0.18,0.35}.bak`（含 `.bak.meta.json`）。
- 量具：`scratch/probe-r2-cand.mjs`（改自 DS 的 `probe-pool-opening.mjs`）：N=8、主体坐 0 号座、对手 7 席由 `PD.compose` 从 hard 池抽、temp 0.15、`rankOf(state,0,seed)`、300 局/次。
  **自证**：对母本 A6W64 复跑得到 `1st 21.7% / top2 40.3% / avgRank 3.58`、对手 r2 `反弹 86.0% / ジ 7.3% / 藤甲 6.8%`，与 DS 原文逐位相同。

## 二、读数

| 包 | 1st | top2 | avgRank | **主体 r2** |
|---|---:|---:|---:|---|
| 母本 `A6W64-MINE-PPO` | 21.7% | 40.3% | 3.58 | 反弹 100% |
| 对照 `dmgW=0` | 35.0% | 51.0% | 3.01 | 反弹 100% |
| `dmgW=0.18` | 32.0% | 48.0% | 3.17 | 反弹 100% |
| `dmgW=0.35` | 27.0% | 46.3% | 3.35 | 反弹 100% |

（种子 99000 + g·977，300 局。训练期总出手里 reflect 确实随剂量下降：31988 → 31327 → 29612。）

**换一套种子（50000 + g·977）复测**：

| 包 | 1st | top2 | avgRank | 主体 r2 |
|---|---:|---:|---:|---|
| 对照 `dmgW=0` | 31.0% | 47.3% | 3.33 | 反弹 100% |
| `dmgW=0.35` | 33.7% | 52.0% | 3.02 | 反弹 100% |

## 三、判决

1. **臂 A 判负（就"破开局反弹"这个目标）**：主体第 2 回合在 **两套种子 × 三个剂量**下全部是 **反弹 100%**；对手侧 r2 反弹也稳定在 86.0–86.3%。通用伤害奖励只压低了**全局** reflect 出手，**开局那一回合纹丝不动**。
2. **强度项没有定论**：两套种子的剂量序**互相打脸**（99000 起：对照 > 0.18 > 0.35；50000 起：0.35 > 对照）。⇒ **不许引用"dmgW 掉强度"**，那一列只能当噪声读。
3. 训练入口的守卫（池成员必须带 payoffW）是这次差点踩到的坑：第一次三臂**根本没落盘**（守卫 exit 非 0），而我的循环把退出码吞进了管道 ⇒ 后台报 exit 0 是假的；靠"查产物两半"才发现。

## 四、为什么它打不动（机制读法）

训练奖励的终端项是 `scoreNet = (wv − 1/n)/(1 − 1/n)`（胜率型），而胜负由 `rankOf`（最终 HP → 承伤 → 输出）决定 ⇒ **训练目标与产品名次同源**。开局反弹在名次口径下是零成本保血的最优解，通用伤害 shaping（封顶 `min(2, amt)`）量级不足以翻掉终端项。

## 五、还没试的三条路（都未执行）

1. **对症的奖励项**：对"零伤害回合"收税 / 早期输出加权 —— 新旋钮（按 AGENTS §2 加一删二，得先找两根可删的）。
2. **产品 `rankOf`**：规则层改动，AGENTS §10 先提案。
3. **臂 B（对手侧）**：`buildOpps` 权重版本化开关 + 同 seed A/B —— DS 原计划放在臂 A 之后，A 判负后可以上。

## 六、复现

```bash
for w in 0 0.18 0.35; do node training/proto2/ppo-train.mjs --up=docs/artifacts/A6W64-MINE-PPO.bak \
  --seed=9701 --games=6000 --workers=6 --arenaShapes=8:multi@4,5:multi@2,2:multi@1 \
  --payoffW=0.42 --dmgW=$w --out=scratch/arms/A6W64-DMG$w.bak --tag=A6W64-DMG$w; done
node scratch/probe-r2-cand.mjs --pack=scratch/arms/A6W64-DMG0.35.bak            # 种子 99000 起
node scratch/probe-r2-cand.mjs --pack=scratch/arms/A6W64-DMG0.35.bak --seed0=50000
```

（量具与产物都在 scratch，未入库；要把 `r2dist` 长期留住，下一步应与 DS 那五个探针一起收进 `tools/`。）
