# RESULTS · 2026-11-30 · tacBias 跨角色消融与“新架构”结论

> 研究窗口：2026-11-30 08:04–08:40（Asia/Shanghai）。全部产物在 `scratch/arms/`，未改池、未提交权重。

## 一句话结论

**tacBias 不是通用新架构，但在 T1 剂量下有局部价值，且高度依赖角色。** 它只在 MT 线最初 T1/T2 的 full-net 训练里被真正训练过；之后 B2G–B2K 继承并冻结同一份尾段；04:03 的 TK-TAC-C16 起，新父本线基本不再带它。T1 剂量的 TA 臂出现明显 fieldB/2P 收益，但 PROTO 崩溃、MN 不足；跨角色不能直接推广。

## 1. 事实：尾段真正被训练过的时间窗

| 包 | 参数 | tacBias L2 | 说明 |
|---|---:|---:|---|
| MT-T0-A0 | 16,561 | 0 | 无尾段 |
| MT-T1-A0 | 16,741 | 0.5095 | **第一次真正训练尾段** |
| MT-T2-A0 | 16,741 | 0.51235 | 尾段基本冻结 |
| MT-TAC-B2G/B2J | 16,741 | 0.51235 | 继承，未再训练 |
| MT-TAC-B2K | 16,741 | 0.5118 | 名义上训练 tacBias，实际几乎不变 |
| TK-TAC-C16 | 16,561 | — | 04:03 换无尾段父本 |

结论：`tacBias` 的“新架构训练”实际只发生在 **T0→T1**；T2 以后是冻结继承。B2K 的尾段不是新训练的，B2K 的收益主要来自 policyHead/cand/head surgery。

## 2. 跨角色配对臂

### 2.1 Tank / armor：TA-H1-S600

控制 `TK-TAC-C16`（无尾段，16,561）：win 47.33 / union 17 / tank 26 / armor 101 / waste 33.3% / multi fieldB 1.64。

| 臂 | 做法 | tail L2 | win | tank/armor | waste | multi fieldB |
|---|---|---:|---:|---|---:|---:|
| TAC-AB-TA-A1 | head-only 冷启动，lr 1.5e-4 | 0.016 | 47.25 | 26/101 | 60.0% | 1.59 |
| TAC-AB-TA-A2 | head-only 冷启动，lr 1e-3 | 0.089 | — | — | — | 1.53 |
| TAC-AB-TA-FULL | full-net 冷启动 | 0.0086 | 47.17 | 25/103 | 100% | **1.82** |
| TA-WARM-T1 | 直接移植 T1 尾段 | 0.5095 | — | — | — | 1.68 |
| TA-WARM-MT | 直接移植 B2K/T2 尾段 | 0.5118 | 46.83 | 25/101 | 0* | 1.72 |
| TAC-AB-TA-WARM-A3 | 热尾段续训，economy .2 | — | 47.08 | 25/101 | 66.7% | **1.81** |
| TAC-AB-TA-WARM-A4 | 热尾段续训，economy 1.0 | — | 47.42 | 25/102 | 100% | 1.76 |
| TAC-AB-TA-WARM-FULL | 热尾段 + full-net | 0.5118 | **49.08** | 25/104 | 75.0% | 1.81 |
| TAC-AB-TA-WARM-ECON | 热尾段 full 后续训，economy 1.2 | 0.5118 | 47.83 | 24/105 | 100% | **1.95** |

\* TA-WARM-MT 的 Stage1 没有可靠珠分母，不能读成“0% 浪费”。

判读：
- 冷启动 head-only 尾段几乎不长（L2 0.016/0.089），场B下降；
- full-net 能把场B抬到 1.82，但尾段仍只有 0.0086 ⇒ 收益来自主网，不是 tacBias；
- 热迁移尾段能把场B抬到 1.68–1.72；head-only 续训到 1.81，full-net 续训到 1.81 且 win 49.08；
- 但 full-net 的 waste 仍 75%，再加强经济课程 waste 100%；没有一枚同时赢下 win/场B/waste；
- 2P standard 300 局：TA-WARM-ECON 替身夺冠 48.3%，C16 45.3%（更差 3pt）。

### 2.2 Proto：PROTO-X1-S600

同起点、同 seed 20261365、1200g、同 fieldB 以外的 proto 配方：

| 臂 | tail | win | proto | waste | multi fieldB | long fieldB |
|---|---:|---:|---:|---:|---:|---:|
| TAC-AB-PROTO-CTRL | 无 | 52.75 | 15 | 76.7% | 1.93 | 1.18 |
| TAC-AB-PROTO-TAC | 有 | 52.33 | 15 | 78.8% | 1.91 | 1.18 |

判读：无收益，waste 反升。

### 2.3 Mine / 2P 红座：RG-MN / MN-TAC-E4

同起点、同 seed 20261374、2400g：

| 臂 | win | mine | waste | multi fieldB | long fieldB |
|---|---:|---:|---:|---:|---:|
| MN-TAC-E4（无尾段，控制） | 44.67 | 37 | 82.2% | 2.90 | 2.72 |
| TAC-AB-MN-A1（有尾段） | 43.83 | 37 | 81.9% | 2.88 | 2.79 |

判读：long +0.07，multi −0.02，win −0.84；没有净收益。

### 2.4 关键补测：T1 剂量跨角色

前面的 head-only 冷启动用的是 lr 1.5e-4–1e-3，和 MT-T1 的 lr 8e-3 不同，不能直接判 tacBias 无效。按 **MT-T1 同剂量** 补测：`1000g / batch 24 / lr 0.008 / onlySeg=tacBias,skillHead / clearW=0`。

| 角色 / 臂 | tail L2 | win | 覆盖 | waste | multi fieldB | long fieldB |
|---|---:|---:|---|---:|---:|---:|
| TA T1-style S1 | 0.558 | 48.25 | tank29/armor84 | 50.0% | **2.19** | 0.00 |
| TA T1-style S2 | — | 47.67 | tank33/armor88 | 0* | **2.13** | **0.69** |
| MN T1-style | 0.406 | 46.92 | mine34 | 85.5% | 2.64 | — |
| PROTO T1-style | 0.524 | 53.17 | proto4 | 77.4% | 1.19 | — |

\* S2 的 Stage1 没有可靠珠分母，不能读成“0% 浪费”。

判读：
- **T1 剂量确实能让尾段真正长大**（L2 0.41–0.56），不是“尾段不可训练”；
- TA 上 fieldB 有强增益（1.64→2.13–2.19，S2 long 也到 0.69），但 armor 101→84/88、waste 50% 或分母缺失；
- PROTO 上 proto 覆盖 15→4、fieldB 2.12→1.19，**灾难性退步**；
- MN 只 +0.08 fieldB，waste 85.5%；
- TK-FIELD-H2 上 T1-style 反而把 fieldB 从 0.48 压到 0.26；
- 所以正确结论不是“tacBias 一定无效”，而是 **它对角色极敏感，TA 有希望，PROTO/TK-FIELD 不能直接上，MN 不成立**。

补充归因（TA 同剂量）：

| 臂 | tail | win | union | tank/armor | waste | multi fieldB |
|---|---:|---:|---:|---|---:|---:|
| TA skillHead-only | 无 | 47.58 | 16 | 26/91 | 0* | 2.11 |
| TA tail-only | 有 | 46.50 | 17 | 28/98 | 50.0% | 1.56 |
| TA T1-style（tail+skillHead） | 有 | 48.25 | 17 | 29/84 | 50.0% | **2.19** |
| TA T1-style 2400g | 有 | 49.25 | 15 | 34/78 | 100% | **2.47** |
| TA T1-style half-dose (lr 4e-3) | 有 | 47.83 | 17 | 29/92 | 50.0% | 1.81 |
| TK-FIELD-H2 T1-style | 有 | — | 18 | — | — | 0.26（起点 0.48，−0.22） |

\* 无珠分母，不能读成 0% 浪费。

=> TA 的 fieldB 2.11 已由 skillHead-only 拿到；tacBias 只把 2.11 抬到 2.19，代价是 armor 91→84、waste 50%。tail-only 则直接把场B压到 1.56。

PROTO 归因：

| 臂 | proto | fieldB | waste |
|---|---:|---:|---:|
| PROTO-X1 起点 | 15 | 2.12 | — |
| PROTO skillHead-only | 10 | 1.00 | 60.9% |
| PROTO T1-style | 4 | 1.19 | 77.4% |

=> PROTO 的高 lr 头训练本身就伤覆盖，tacBias 不能救；不是“只差 tail”。

2P standard（1000 局，2 档 hard/regular 仍完全相同）：TA T1-style 替身夺冠 **17.0%**，C16 **44.0%**；300 局时是 17.7% vs 45.3%，方向一致。TA 这个方向在 2P 上很强，但 armor/waste 未过，且还没跑完整 admission 门。


## 3. 尾段消融

把 B2K 的 180 维尾段直接删掉，保留其余权重：

| 包 | win | curse | miniT | multi fieldB | long fieldB |
|---|---:|---:|---:|---:|---:|
| MT-TAC-B2K（有尾段） | 55.25 | 2 | 4 | 3.88 | 0.19 |
| MT-B2K-NO-TAC | 54.75 | 3 | 5 | 3.92 | 0.22 |

判读：B2K 的尾段删掉后行为几乎不变，**B2K 的入池收益不能归因于 tacBias**。

T1/T2 的尾段消融：

- T1 有尾段 fieldB 3.35；删尾段 3.17（−0.18），说明 T1 的尾段当时有少量作用；
- T2 有尾段 3.50；删尾段 3.49（−0.01），已基本无效；
- 2P 2档阶梯：T1 22.7% vs 无尾段 24.7%（替身夺冠，越低越强，尾段约 +2pt）；B2K 18.3% vs 无尾段 19.3%；两档 hard/regular 仍完全相同。

## 4. 结论

1. `tacBias` 真正训练只在 T1；T2 后冻结，B2K 没真正训练它。
2. T1 剂量（lr 8e-3、只训 tacBias+skillHead）能把尾段真正训到 L2 0.41–0.56；低 lr 的冷启动失败不能反过来判整个架构。
3. T1 剂量下 TA 的 fieldB 可从 1.64 抬到 2.13–2.19，S2 long 0.69，2P 替身夺冠 17.7% vs 45.3%；但 armor 掉到 84–88、waste 50% 或分母缺失；PROTO 的 proto 覆盖 15→4、fieldB 2.12→1.19，不能直接用。
4. TA 的 fieldB 主要来自 skillHead-only（2.11）；tacBias 只贡献 +0.08，且 tail-only 降到 1.56。B2K 的尾段删掉行为几乎不变；热迁移/强经济仍 waste 66.7–100%；2400g 后 fieldB 2.47 但 armor 78/waste 100%，说明继续加剂量是在拿 armor/经济换场B。
5. 04:03 的 TK-TAC-C16 是“新父本线不再带尾段”的起点；此前 MT 线 T2 后也只是冻结继承，不是持续架构训练。

**因此当前不能把 tacBias 称为已验证的新架构。** 若还要继续，应做：
- 用 T1 热尾段 + full-net 的 2-seed 配对，先固定 fieldB/waste 双门；
- 或在 `pg-train` 增加显式 `--tacBiasFrom=<pack>` 热启动，而不是每次从零初始化；
- 任何结论必须同时报 win / fieldB / waste / seatKill，不能只看场B。

## 5. 产物

- `scratch/arms/TAC-AB-*`
- `scratch/arms/TA-WARM-T1.bak`、`TA-WARM-MT.bak`、`MN-WARM-MT.bak`、`MT-B2K-NO-TAC.bak`
- `scratch/carrier-eval/TAC-AB-*`、`MT-B2K-NO-TAC`、`TA-WARM-MT`
- 日志：`scratch/logs/TAC-AB-*.log`

未改池、未改规则、未提交权重。