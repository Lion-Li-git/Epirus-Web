# FINDING · 2026-12-10 从零长训（冷启动）尝试：反弹饱和不带下来，但激光眼三项**零触发**

> 起点：用户 12-10「从零长训顺便可以用来训练异源激光眼包，可以试一下」。
> 结论两句话：**① 冷启动母本的 r2 不是反弹，30000 局长训后也不是**（P 线 ジ 100% / GA 线 防御 100%，而池线是反弹 100%）⇒ 反弹饱和是池线训练过程中长出来的；**② 激光眼专项臂与对照臂的 wid 逐位相同**——三项旋钮在 30000 局里一次都没触发，卡点是母本把蓄能硬饱和在**电珠**上。

## 一、起点普查（发臂前量的分母）

`docs/artifacts/obs6-coldstart/` 六枚母本，8P 池内 100 局（`scratch/probe-r2-cand.mjs`）：

| 冷启动母本 | 主体 r2 | 1st | avgRank | 血统 |
|---|---|---:|---:|---|
| `OBS6-GA2PG-12K` | 防御 100% | 14.0% | 4.43 | GA 线（`OBS6-GA25.js`，12000 局） |
| `BASE-P9-MB5` | ジ 100% | 6.0% | 5.20 | P9 线 |
| `OBS6P9-S4000` | ジ 100% | 6.0% | 5.20 | P9 线 |
| `OBS6-LH2` | 防御 100% | 5.0% | 4.32 | GA 线 |
| `EQ-S5-P9` | ジ 100% | 1.0% | 5.55 | P9（E9 教师） |
| `MX8-R6C-KL` | ジ 100% | 2.0% | 5.81 | — |

激光眼那条血统是 `BASE-E9-MB5 → EQ-E9-A1 → EQ-S3-E9 → EQ-S4-E9 → EQ-S4-GD6ATEACH → FS-G2 → FS2-LE26`（现役 5 枚载体里 4 枚出自它）。选母本时避开这条：**A = `BASE-P9-MB5`**（P9 线，带 `modeBias`，扩容后 19,681 参数 = 现役池同架构）；**B = `OBS6-GA2PG-12K`**（GA 线，**无 `modeBias`**，19,531 参数）。

## 二、配方

- 扩容：`widen-pack --hid2=64`（默认 noise 0.05）→ `scratch/arms/Z-P9-w64.bak` / `Z-GA12K-w64.bak`
- 共同项：`--seed=9701 --games=30000 --workers=6 --arenaShapes=<均衡 11 格> --payoffW=0.42 --anchorKlW=0.025 --klCand=0.015`
- 专项臂（P1/G1）只多三项：`--shapeKey=laserEye:0.14,charge#boom:0.10` ‖ `--unlock=laserEye --unlockProb=0.15` ‖ `--crossFireW=0.3`
- 四臂各 313 步更新，耗时 660–664 s。

## 三、读数

**专项臂 ≡ 对照臂（逐位）**：

| 臂 | wid | Stage-1 laserEye | union | win | charge cov |
|---|---|---|---|---:|---|
| `Z-P0` 对照 / `Z-P1` 专项 | **`f3961ed02c6f55c4`（两者相同）** | cov 0 / uses 0 | 13 | 0.4958 | 44 |
| `Z-G0` 对照 / `Z-G1` 专项 | **`7cfc400f52dfff42`（两者相同）** | cov 0 / uses 0 | 10 | 0.5317 | 0 |
| 母本 `Z-P9-w64` | — | cov 0 / uses 0 | 13 | 0.4158 | 70 |
| 母本 `Z-GA12K-w64` | — | cov 0 / uses 0 | 9 | 0.2908 | 0 |

训练日志侧同样逐字相同（P0 与 P1 每一步的均净分 / critic R² / kl / 牌面出手计数全等），`payoffHits.laserEye` 全程 `l0`。

**r2 与强度（8P 池内 300 局 × 两套种子）**：

| 臂 | 1st @99000 | 1st @50000 | avgRank | 主体 r2 |
|---|---|---|---|---|
| `Z-P0` = `Z-P1` | 11.0% | 10.0% | 5.07 / 5.07 | **ジ 100%** |
| `Z-G0` = `Z-G1` | 13.7% | 17.3% | 4.52 / 4.26 | **防御 100%** |

⇒ 长训 30000 局后主体 r2 仍**不是反弹**（对照：现役池 26 枚的 r2 是反弹 86%，母本 `A6W64-MINE-PPO` 及其续训四臂是 100%）。
⚠ 但**别读成"开局多样化了"**：两条冷启动线的 r2 同样是 100% 单一动作，只是饱和在 ジ / 防御上。
⚠ 强度离池线还远（P 线 1st 6.0% → 11.0%/10.0%；GA 线 14.0% → 13.7%/17.3%；池线 21–35%）。
⚠ GA 线（无 `modeBias`）在 30000 局里**塌成坦克专精**：训练日志 `tank=111,032` 手、`payoffHits.tank=80,644`、均净分 0.131（P 线 0.256），Stage-1 `charge cov=0`、union 只有 10。

## 四、机制：为什么激光眼三项一次都没触发

规则层（`js/core/rules.js`）：蓄能 = 「获得 1 枚能量珠（**电/爆自选**）」；激光眼 `energyNeeds: { boom: 1 }`。

珠型探针（`scratch/probe-bead.mjs`，8P 池内 100 局，与 `policyChooserN` 同路径重建候选）：

| | 冷启动母本 `Z-P9-w64` | 现役载体 `T1b-AB1-CF` |
|---|---|---|
| 蓄能实测珠型 | **elec 100%**（59 手，boom 0） | **boom 99.1%**（106 手） |
| 候选里的珠型 | elec 200 / boom 200（都在） | elec 585 / boom 585 |
| `P(charge#boom)` | 中位 0.000% / P90 0.000% / **max 0.004%** | P90 21.6% / max 95.0% |
| 激光眼进候选 | **0 次** | 587 次（实测出手 91） |

⇒ 母本把蓄能**硬饱和在电珠**上 ⇒ 手里永远没有爆珠 ⇒ 激光眼连候选都进不去。而 `shapeKey` 是「打出这一手才付钱」——概率为 0 的动作永远拿不到梯度；`--unlock` 的名单只有 `tank,armor,proto,cannon,mine,taunt,transfer,miniT,laserEye,mirror,all`，**没有 `charge#boom`**。三条通道全部落空，所以专项臂与对照逐位相同。

**顺带定位 12-08 那轮注入的一处漏**：`--teacher2keys` 的语义是「teacher2 只在它的键道内出标签，越道回落主教师」（`supfit-gd.mjs:1271`）。当时用 `--teacher2keys=laserEye`，而 FINDING 自己写着「teacher2 只会蓄爆珠，被 `teacher2keys=laserEye` 过滤」——**蓄爆珠的标签被过滤掉了**。且默认 `--objective=key` 是**键级**似然，只有 `--objective=cand` 的类别才是 `key#bead`（`supfit-gd.mjs:2035`）⇒ 珠型在键级目标下学不到。这两处是没试过的那一格。

## 五、下一步（未执行）

1. **先验注入再 PPO**（推荐）：`supfit-gd --up=<冷启动母本> --teacher=pack:<现役激光眼载体> --objective=cand --teacher2keys=charge,laserEye …` 把「蓄爆珠 → 打激光眼」整条链灌进去，再接 PPO。理由与 12-04 对 `proto` 的结论同型：「必须走自带先验母本或先 `supfit-gd` 灌入先验 → 再 PPO」。
2. **爆珠可达性旋钮**：给探索期一个「强制留 `charge#boom` 概率」的口子（现有 `--unlock` 不覆盖珠型）——新旋钮，按 AGENTS §2 加一删二。
3. 冷启动线要进池还差得远：强度（1st 10–17% vs 池线 21–35%）与架构（GA 线无 `modeBias` 且已塌成坦克专精）都是硬缺口；P 线是唯一架构对得上的那条。

## 六、复现

```bash
node training/proto2/widen-pack.mjs --in=docs/artifacts/obs6-coldstart/BASE-P9-MB5.bak --out=scratch/arms/Z-P9-w64.bak --hid2=64 --seed=4242
node training/proto2/widen-pack.mjs --in=docs/artifacts/obs6-coldstart/OBS6-GA2PG-12K.bak --out=scratch/arms/Z-GA12K-w64.bak --hid2=64 --seed=4242
bash scratch/arms-Z.sh        # 四臂，各约 11 分钟
bash scratch/measure-Z.sh     # Stage-1（候选口径）+ r2/名次两套种子
node scratch/probe-bead.mjs --pack=scratch/arms/Z-P9-w64.bak --games=100
node scratch/probe-bead.mjs --pack=docs/artifacts/T1b-AB1-CF.bak --games=100
```

（量具与产物都在 scratch，未入库。）
