# FINDING · JN-DR 现有推理层的稀有技能上下文审计（2026-12-05）

> 只读测量。**没有新增推理层、没有训练、没有改池、没有改产品。**
> 输入：JN-DR（池内 hard）5P，100 局，seed=77000；base 与 `belief=1` 各一组。
> 原始 JSONL 留在 `scratch/audit-{base,belief}.jsonl`（不入库）；聚合表见
> [`summary.tsv`](evidence-2026-12-05-jn-dr-belief-context/summary.tsv)。

## 一、问题

现有推理层 `beliefSearchPick`（在线对手模型 + 1-ply 重放）默认关。它在 JN-DR 上把出手种类从 18 拉到 24，
但同时把蓄能/电磁炮/挑衅压低。要回答的不是“稀有技能多不多”，而是：

> 它多出来的稀有出手，是落在局面条件上，还是“只要合法就出”？

## 二、方法

`tools/eval-5p.mjs --audit=1` 把主体席每次决策写成一行（局面特征 + 选择键 + 本手可执行且可负担的稀有键）。
`tools/audit-rare-context.mjs` 对每个稀有键统计：

- 可执行机会 `opp`；
- 实际使用 `use`；
- 同一套**手写局面谓词**内的机会/使用 `condOpp/condUse`；
- 条件内使用率 `condRate` 与条件外使用率 `outRate`。

谓词是诊断启发式，不是规则真值：

| 键 | 谓词 |
|---|---|
| proto | `maxOppEp >= 2 || alive >= 4` |
| tank | `hp <= 2 || maxOppEp >= 2` |
| armor | `alive >= 3 || hp <= 2` |
| transfer | `hp <= 2 && maxOppHp > hp` |
| cannon | `ep >= 2 || 有珠` |
| jinshield | `hp <= 2` |
| holo | `alive >= 3` |
| 其他 | 见脚本 |

## 三、结果

100 局；base 92,694 次主体决策，belief 76,190 次。

| 键 | base 使用 | belief 使用 | belief 条件内比例 |
|---|---:|---:|---:|
| proto | 0 | 170 | **100%** |
| armor | 0 | 174 | **95%** |
| holo | 2,912 | 261 | **96%** |
| tank | 0 | 2,217 | **84%** |
| jinshield | 363 | 391 | **67%** |
| transfer | 0 | 114 | **46%** |
| cannon | 0 | 9 | 0%（样本太小） |
| ring | 3,656 | 2,639 | — |
| bigT | 865 | 719 | — |
| taunt | 12 | 1 | — |
| miniT | 11 | 6 | — |

### 判读

1. **不是“随机乱出”**：`proto` 170/170 都在“对手有钱/多人局”；`armor` 95%、`holo` 96%、`tank` 84% 也落在各自条件内。
2. **`transfer` 是弱项**：114 次里只有 46% 满足“自己低血 + 有更健康对手”，更像“有就用”。
3. **`ring/bigT` 的比率下降不是消失**：机会数从 6,588→16,622、1,560→8,660，使用 3,656→2,639、865→719；是预算被坦克/藤甲/原型/转移分走，不是纯珠浪费。
4. **整体仍是资源换强度**：1st 57.4%→约 58.9%，100 局内 +1.5pt 不显著；耗时 21.8s→171.0s（约 7.8×）。不能据此说“推理层已解决稀有技能使用”。

### ⚑ 复核更正（12-05 22:4x · 夜班，用本文件自己的 `summary.tsv` 重算）

**§三 那张表把两件事混在一列里，方向要反过来读。** 「belief 条件内比例」= `condUses/uses`，
它**只说明"出手时条件成立"，不说明"因为条件才出手"** —— 缺的是机会基线 `condOpp/opportunities`（不出手时条件本来就成立的概率）。
按 `summary.tsv` 的 belief 行现算（`docs/research/evidence-2026-12-05-jn-dr-belief-context/summary.tsv`）：

| 键 | 条件内（`condUses/uses`） | **机会基线（`condOpp/opportunities`）** | 富集倍数 | 该怎么读 |
|---|---:|---:|---:|---|
| `proto` | 100.0%（170/170） | 64.5% | **1.55×** | 有信号，但不是"100% ⇒ 精确按条件" |
| `holo` | 95.8% | 63.7% | 1.50× | 同上量级 |
| `armor` | 95.4% | **88.7%** | **1.08×** | ⚠ 与"随便按"几乎无差别 |
| `tank` | 84.3% | **86.9%** | **0.97×** | ⛔ **低于随机**，§三判读第 1 条把 tank 当证据是反的 |
| `jinshield` | 67.3% | 58.1% | 1.16× | 弱 |
| `transfer` | 46.5% | **6.6%** | **7.09×** | ✅ **这才是本表最强的一条**——§三判读第 2 条判它"弱项/有就用"是反的 |
| `cannon` | 77.8%（7/9） | 99.9% | 0.78× | 表里写 0% 是串到了 `condRate`（分母换成机会数）那一列 |

⇒ 所以本文的结论要这样收窄：**belief 层唯一站得住的"按局面"证据是 `transfer`（7× 富集）**，
`proto/holo` 是中等富集，`tank/armor` 不构成证据；`ring/bigT/miniT` 一类谓词覆盖 ≈ 全部机会的键**本身不可证伪**，不该进表当结论。
⇒ 另外 `cannon` 那行请统一列名（建议把两列都印出来：`condUses/uses` 与 `condUses/opportunities`），否则下次还会串。
⇒ 本更正只动"读法"，不动实验本体；§四 的两条（2P 考卷 99.25%/最低 90%、替身阶梯 hard 6.1–8.8%）我在 22:2x 用
`tools/promote-champion2p.mjs --pack=docs/artifacts/JN-DR.bak --dry --games=40` 重跑**逐位复现**（日志 `docs/research/evidence-2026-12-05-evening-audit/2p-JN-DR.log`）。

## 四、同批其他测试（JN-DR）

- 2P 考卷：99.25%，最低 90%，20/20 全过。
- 2P 替身阶梯（8 seed×1000）：hard 6.1–8.8%，regular 22.2–25.6%，simple 34.8–40.4%，序正常。
- 5P `promote --dry`：EXIT 0；五道地板全过，G4/G5 自己全过；5P 3 血考卷 56.7%；珠闭环 66.7%，天火未闭环。
- 5P 单包阶梯（2 seed×500）：0.0/0.0–0.1%，**饱和**，不能当 JN-DR 5P 弱的证据。

## 五、复现

```bash
node tools/eval-5p.mjs 100 5 77000 docs/artifacts/JN-DR.bak --topcards=30 --audit=1 --auditOut=scratch/audit-base.jsonl
node tools/eval-5p.mjs 100 5 77000 docs/artifacts/JN-DR.bak --topcards=30 --belief=1 --audit=1 --auditOut=scratch/audit-belief.jsonl
node tools/audit-rare-context.mjs --base=scratch/audit-base.jsonl --belief=scratch/audit-belief.jsonl --out=docs/research/evidence-2026-12-05-jn-dr-belief-context/summary.tsv
```

## 六、结论

现有推理层值得作为**困难档可选开关**继续观察，但**不应默认开**；它的大部分稀有出手有条件，
但 `transfer` 和 `cannon` 的样本/条件不足，不能宣称“已学会按局面用”。下一步只做这两项的审计或用既有
`BELIEF_BEAD/RING` 旋钮补连续性，不新增层、不训练。
