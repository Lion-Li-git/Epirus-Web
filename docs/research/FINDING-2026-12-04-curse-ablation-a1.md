# FINDING · 2026-12-04 夜 · 贴贴瘦身的真变量不是负压，是"再训一轮"（队列 A 的 A1/A1b + 同 seed 对照）

> 预注册在 [`PLAN-2026-12-04-overnight.md`](PLAN-2026-12-04-overnight.md) §三 队列 A。
> 本篇覆盖 **A1 段（`TM-S5-a40`，soft）三档剂量 + 裸对照**（§二–§四）与 **A3 段（`TN-PPO-P2`，hard）三档剂量 + 裸对照**（§五）；
> 文件名留 `-a1` 是因为计划里的指针指的是它。
> 判定线用的是 12-04 夜新口径：珠 花/得 ≥50% ‖ 天火 席局闭环 ≥75%（`tools/audit-lib.mjs` 的
> `BEAD_LOOP_MIN_SPENT` / `FS_LOOP_MIN_RATE`）。

## 一、设计（开臂前写死的，没有事后改）

母本 `TM-S5-a40`（soft，Stage 1 win 44.33%、`curse:26` 格、贴手 **213** / 落地 158 / 引爆 **0** / 席局闭环 0%，
Stage 1 天火 0 格 ⇒ §2.2 的 A 类第一顺位）。唯一变量 = `--shapeKey=curse:-0.10`。
其余全部同 seed 同配置（`--games=6000 --workers=8 --seed=1204`，显式均衡 11 格 `--arenaShapes`，
soft 位零战功膨胀：不传 `dmgW/clearW/defTax`，`payoffW=0`）。

⚠ 开臂前先做的一步：母本是 `hid2=24 / 16561`，`requireWidened`（`c18912ce`）直接拒 ⇒ 先
`widen-pack --hid2=64`（`fx=30 max|Δlogit|=0.00e+0`）。**扩容后的母本重跑 Stage 1 与在册读数逐格相同**
（win 44.33%→44%、贴手 213、`curse:26`、珠 35/22、`miniT:3 transfer:22 holo:21 ring:17` 全等）
⇒ 后面所有差值都不是扩容带来的。

## 二、三档剂量 + 一个对照（同 seed、同桌形、只差那一个键）

| 配置 | 贴手 | `curse` 格 | 席局闭环 | Stage 1 win | 珠 得/花（≥50%?） | `miniT` | `transfer` | `holo` | `ring` | 并集 |
|---|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|
| 在册 `TM-S5-a40`（24 宽） | 213 | 26 | 0/123 = **0%** | 44.33% | 35/22 = 63% ✓ | 3 | 22 | 21 | 17 | 18 |
| `TMS5W64`（扩容对照） | 213 | 26 | 0/123 = 0% | 44.00% | 35/22 = 63% ✓ | 3 | 22 | 21 | 17 | 18 |
| **`A1-CTRL`（裸 PPO，无负压）** | **40** | **4** | 0/— = 0% | **50.42%** | 37/18 = 49% **✗** | 2 | 23 | 16 | 16 | 18 |
| `A1b`（`curse:-0.05`） | 23 | 1 | 0/— = 0% | 49.92% | 49/19 = 39% ✗ | 1 | 22 | 13 | 11 | 18 |
| `A1`（`curse:-0.10`） | 25 | 1 | 0/— = 0% | 54.00% | 36/12 = 33% ✗ | 2 | 24 | 6 | 8 | 18 |

训练期自证（`.bak.meta.json` 的 `loop.shapeHits`，本夜刚加的字段）：`A1` curse **631** 次命中、
`A1b` **469** 次、`A1-CTRL` `{}`（空）⇒ 负向 `curse` 键在 `payoffW=0` 下确实生效（`ppo-worker.mjs:460`
的 `it.w < 0 || allowPosShape` 分支不等 payoff），这条不是空转旗标。

## 三、结论（先说被推翻的那半句）

1. **计划 §三 队列 A 的因果写错了**：预注册假设"贴贴是因为奖励项把它留着、所以要用负压压掉"。
   实测**裸 PPO 续训（不给任何负压）就把贴手从 213 压到 40、`curse` 覆盖从 26 格压到 4 格**。
   负压的**净**贡献只有 40 → 23~25，而剂量曲线在 `-0.05` 与 `-0.10` 之间几乎平的（23 vs 25，落在测量噪声里）
   ⇒ **在这枚包上，`--shapeKey=curse:-w` 不是"能不能瘦身"的开关，"要不要再训一轮"才是。**
   机制上讲得通：贴贴对胜率不贡献（引爆 0 次），策略梯度本来就会少用它——**不需要额外罚**。
2. **A1 的判据形式上过（贴手 25 ≤ 30），但是被对照组带着过的** ⇒ 按预注册它算"过判据"，
   按归因它**不能记成负压的功劳**。这条按 §7（判定必须同看对照）写死，不许只引 A1 那一行。
3. **真正的拦路石是强度带，不是覆盖率**：`44.33% → 50.42%` 这一跳**在没有负压时就发生**，
   已经越过 soft 锚（40–47%，`HANDOFF-2026-12-04-overnight-batch2.md` 铁律 3）。
   加负压到 `-0.10` 再涨到 54%。⇒ **soft 位的 A 类包不能"裸续训瘦身"**：瘦身的同时它会变成一枚 hard 包。
   另外三档都把**珠闭环从 63% 打到 33–49%**（`miniT` 卖点从 3 格掉到 1–2 格，`holo` 21→6~16）——
   即"省下的出手"没有换成卖点，而是换成了赢分与防御/枪。
4. 所以计划里那句"腾出的决策位与 unlock 预算让给别的稀有键"**在这一臂上没有发生**：
   省下的出手流向是 `gun/reflect` 这类已经 28/36 过覆盖的键（`snipe 84→63→85` 抖动、`gun 110→112` 持平、
   `ji` 恒 120），不是稀有键。**没有 `--unlock` 时，省出来的回合不会被稀有键接走**——这正是 §2.3 新加的那条
   （`curse` 是共现枢纽，砍它省的是出手数，必须显式给目标键预算才接得住）。

## 四、下一步（据本 finding 改的处方，不再是原计划）

- **soft 位 A 类**：瘦身本身成立，但必须**同时锁强度**。可试的两条（一次只动一个）：
  ① 短训（`--games=2000` 一档）看能否停在贴手 ≤40 且 win ≤47%；
  ② 抬锚（`--anchorKlW` 0.04 → 0.06 + `--anchorBuf` 600）把它按在母本行为附近。
  两条都算新剂量点，**开臂前各自预注册**，不许拿本表的数当它们的结论。
- **hard 位 A 类**（A3 = `TN-PPO-P2`，贴手 138 / 引爆 1 / 天火 0 格）：+5~6pt 落在 hard 带可接受区间内，
  所以先在那儿验"瘦身 + 显式 `--unlock` 接住预算"这条完整链；读数回来后补在本文件 §五。
- **凡瘦身臂必须带同 seed 裸训对照**（本 finding 就是靠它才没把裸训效果记成负压效果）。

## 五、A3（hard 位 `TN-PPO-P2`）——**剂量结论**

同法（先 `widen-pack`：`max|Δlogit|=0.00e+0`；同 seed 1204 / 6000 局 / 均衡 11 格；soft 侧的战功膨胀项一律不给）：

| 配置 | 贴手 | `curse` 格 | 席局闭环 | Stage 1 win | 珠 得/花 | `taunt` | `holo` | `ring` | `bigT` | 并集 |
|---|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|
| 在册 `TN-PPO-P2`（24 宽） | 138 | 12 | 1/48 = **2%** | 55.67% | **2/0**（得珠 2 ⇒ 读不出） | 34 | 29 | 8 | 5 | 17 |
| `A3-CTRL`（裸 PPO，无负压） | **76** | 5 | 0/31 = 0% | **58.50%** | 0/0（读不出） | 29 | 31 | 8 | 4 | **16** |
| `A3`（`curse:-0.05`） | **97** | 7 | 0/27 = 0% | 54.92% | 2/0 | 29 | 25 | 9 | 4 | 17 |
| `A3b`（`curse:-0.20`） | **49** | 6 | 0/20 = 0% | 55.58% | 2/0 | 29 | 29 | 6 | 3 | **15** |

训练期自证：`A3-CTRL shapeHits={}`（rollout 贴 615）‖ `A3 shapeHits={curse:494}`（rollout 贴 501）‖
`A3b shapeHits={curse:420}`（rollout 贴 425）⇒ 负压三档都真在咬，**不是空转旗标**。

**判读（三句话）**：

1. **键有效，但预注册的剂量太小**：`-0.05` 这一档**没有压低贴手**（97 > 裸对照 76，单 seed 下这属于噪声级别），
   `-0.20` 才把它压到 **49**（比裸对照再降 36%）。⇒ 计划里 `curse:-0.10` 是**低估的剂量**；
   但就算 `-0.20` 也没能把贴手压到 0/NA（仍 49 贴 / 6 格）——**这枚包"爱贴"是策略级的，不是一个负权重能戒掉的**。
2. **瘦身的代价是覆盖**：`-0.20` 那档并集 **17 → 15**（`ring` 8→6、`bigT` 5→3），裸对照也掉到 16。
   在 hard 位这不是致命问题（`taunt` 34→29 仍在），但**"腾出预算给别的稀有键"这件事仍然没有发生**——
   省下的出手没有流向任何稀有键，流向的是 `ji/gun` 与防御族（同 A1 的形状）。
3. **两枚包合起来的结论**：`curseOk` 的下降**主要由"再训一轮"贡献**（213→40、138→76），
   负压项只在**大剂量**时加得出第二截（76→49），而且**加不出方向单调性**（`-0.05` 反而 > 对照）。
   ⇒ **A 队列不该按"一臂一剂量瘦身"继续铺**；按 §四 的两步拆分走，并且**瘦身的价值主张要改写成
   "把不兑现的出手换成目标稀有键"，那必须同臂带 `--unlock` + `--payoffW`，而不是靠负权重**。

## 六、B 队列（珠）与下一步

按 §五.3 的改判，本夜的算力从 A 队列挪到 **B（珠闭环真囤积户）** 与 **C（不互斥多键覆盖）**：
`PGCNW64-FIRE-C1-PPO`（**1% = 1/177、废 175**，且是 `cannon` 4 枚载体之一）跑 `--beadSpendW=0.04` + 同 seed 裸对照，
读数补在本节（判据：`花/得 ≥ 50%` 且 `废/得 ≤ 50%` 且 `cannon` 覆盖不掉）。

## 复现

```
node training/proto2/widen-pack.mjs --in=docs/artifacts/TM-S5-a40.bak --out=scratch/arms/TMS5W64.bak --hid2=64
SHAPES="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"
node training/proto2/ppo-train.mjs --up=scratch/arms/TMS5W64.bak --arenaShapes="$SHAPES" --games=6000 --workers=8 --seed=1204 --out=scratch/arms/A1-CTRL-TMS5W64.bak
node training/proto2/ppo-train.mjs --up=scratch/arms/TMS5W64.bak --arenaShapes="$SHAPES" --shapeKey=curse:-0.05 --games=6000 --workers=8 --seed=1204 --out=scratch/arms/A1b-CURSE5-TMS5W64.bak
node training/proto2/ppo-train.mjs --up=scratch/arms/TMS5W64.bak --arenaShapes="$SHAPES" --shapeKey=curse:-0.10 --games=6000 --workers=8 --seed=1204 --out=scratch/arms/A1-CURSE-TMS5W64.bak
node tools/pool-skill-report.mjs --stage=1 --candidate=scratch/arms/<臂>.bak --pack=<臂> --out=scratch/arms/sr-check

# A3 段（hard 位，同法）
node training/proto2/widen-pack.mjs --in=docs/artifacts/TN-PPO-P2.bak --out=scratch/arms/TNW64.bak --hid2=64
node training/proto2/ppo-train.mjs --up=scratch/arms/TNW64.bak --arenaShapes="$SHAPES" --games=6000 --workers=8 --seed=1204 --out=scratch/arms/A3-CTRL-TNW64.bak
node training/proto2/ppo-train.mjs --up=scratch/arms/TNW64.bak --arenaShapes="$SHAPES" --shapeKey=curse:-0.05 --games=6000 --workers=8 --seed=1204 --out=scratch/arms/A3-CURSE-TNW64.bak
node training/proto2/ppo-train.mjs --up=scratch/arms/TNW64.bak --arenaShapes="$SHAPES" --shapeKey=curse:-0.20 --games=6000 --workers=8 --seed=1204 --out=scratch/arms/A3b-CURSE20-TNW64.bak
```

## 边界

- 三档只差那一个键，seed/桌形/剂量全同 ⇒ 组间可比；但**只有一粒 seed**，
  按 `feedback-repeat-measurement-is-not-replication` 的在册口径，剂量曲线（-0.05 vs -0.10）的**细微差别不算结论**，
  "裸训 vs 负压"这一档差别（213→40 vs →25）才是。
- 未走 `promote --dry` / 人席 / 阶梯：三枚都因"soft 越带"停在快筛，没进完整链。
- `A1` 那批产物留在 `scratch/arms/`（未入池、未在 registry 有主），收工时按 AGENTS §24 挪仓外隔离区。
