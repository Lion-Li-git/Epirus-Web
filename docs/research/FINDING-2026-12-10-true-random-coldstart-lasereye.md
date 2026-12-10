# FINDING · 2026-12-10 纯随机真冷启动（无母本）+ `--objective=cand` 多教师注入：首轮即打通爆珠/激光眼与高多样性

> **起点**：用户 12-10 13:56 追问「这冷启动为啥也有母本。我是在想从冷启动开始就进行对应调参注入，使其在一开始就能学会激光眼并有更多的多样性。你可以试试但不要像上次那样一股脑扫参」。
> **结论两句话**：① 先前「冷启动」之所以也有母本，是因为训练器默认读 `--up=` 指向 11-14 留下的早停检查点（`BASE-P9-MB5` / `OBS6-GA2PG-12K`），它们早已带上 `r2` 单一饱和与 `charge#elec 100%`；② 用 `arch2.make()` 构造**零先验纯随机 64 宽网络**后，仅靠 1 轮 `--objective=cand` 多教师蒸馏（`toolkit + lasereye(charge,laserEye)@358 + cannon@cannon`）+ 1 轮 PPO（`Z0-P1-TKLE`），**首轮即同步打通 `charge#boom` + 激光眼（Stage-1 `845` 次、`20/30` 并集）且行为近邻 JSD 达到 `0.1239`（高于现役池 P90 `0.0941`），`2P 97.50%`、`G4/G5` 全绿、穿墙 `259`、无 `r2` 反弹饱和**，距 `promote --dry` 全绿仅差 **场A 含反弹 `1.4pt`（`18.6% < 20%`）**。

---

## 一、为什么之前的「冷启动」也有母本

1. `training/proto2/{supfit-gd,pg-train,ppo-train}.mjs` 均以 `--up=<.bak>` 读入现有容器参数，没有内建 `--up=random` 分支。
2. `docs/artifacts/obs6-coldstart/` 中的 `BASE-P9-MB5`、`OBS6-GA2PG-12K`、`MX8-R6C-KL` 并非纯随机初始化，而是 11-14 训练出的早期非冠军检查点——正因如此，它们进 `FINDING-2026-12-10-coldstart-lasereye.md` 时**已经自带** `r2` 硬饱和（ジ/防 `100%`）和 `charge#elec 100%`（`P(charge#boom) <= 0.004%`），把裸 PPO 的激光眼通路完全锁死。
3. 真正的零先验冷启动可通过 `training/proto2/arch2.mjs` 的 `make(L, rng, 0.25)` 直接生成原生 `v:92 / obs6 / S1o / hid2=64 / modeBias=1 / seqOutV2=1 / 19,681` 参数容器（记为 `scratch/arms/Z0-RAND-w64.bak`，`wid=071b0d8f8f711478`）：
   - `selftest3` 六腿全绿（20,244 对账最坏相对误差 `0.00e+0`）；
   - 实测 5P `r2` 开局：`ji:28 bagua:24 proto:14 reflect:11 guard:8`（无任何预置饱和，100 局 `21` 种出手）。

---

## 二、克制单线实验设计（共 1 个对照 + 1 个主线 + 1 个轻纠偏对比，拒绝盲目扫参）

### 阶段 1：零先验纯随机起步的 `--objective=cand` 多教师注入（`supfit-gd`，220 步，groups=2400，DAgger=1，lr=0.0015）

| 臂 | 教师配置 | 教师标签种类 | `r2` (100局 5P) | 5P 实测出手亮点 (`100` / `140` 局) | Stage-1 并集 |
|---|---|---|---:|---|---|
| `Z0-S0-TK`（纯随机对照） | `toolkit` | 15 键（**激光眼=0、落雷=0**） | `gun:73 armor:20 ji:5 holo:2` | `uniq=13`，**`laser=0`、`cannon=0`** | — |
| **`Z0-S1-TKLE`（注入主线）** | `toolkit` + `lasereye`（`frac=0.35`, **`keys=charge,laserEye`**, **`Shapes=3,5,8`**）+ `cannon`（`frac=0.12`, `keys=cannon`） | **25 键**（激光眼 `82`、过载炮 `220`、狙击 `159`、转移 `50`） | **`ji:100`** | `eval-5p` 140 局：**`24` 种出手**，**`1st 28.6%`（place `49.1%`）**；激光眼 `66` 次、`cannon 157`、`snipe 145` | **24/30**（`laserEye uses=226`, `cannon 841`） |

- **关键开关验证**：`--teacher2keys=charge,laserEye`（兼放蓄爆珠与激光眼）+ `--objective=cand`（按 `key#bead` 类训练）彻底绕开了 12-08 漏（仅设 `laserEye` 饿死蓄爆珠）和 `BASE-P9` 的电珠饱和死锁（`Z0-S1-TKLE` 学生自访留出同时拿到 `charge#boom 48%` 与 `charge#elec 70%`）。

### 阶段 2：从 `Z0-S1-TKLE.bak` 接 PPO 强化（15k–18k 局，AnchorBuf=400 已抓满稀缺态 `charge#boom:33 / laserEye:33 / cannon:33 / proto:33 / snipe:33`）

| 臂 | PPO 关键差异 | 2P 考卷 (`--pack=`, 20×20) | 5P (`eval-5p`, 280 局) | `promote --dry` 核心格 | Stage-1 覆盖 & `laserEye` | 对现役 26 枚最近邻 **JSD**（池 P90 = `0.0941`） |
|---|---|---|---|---|---|---|
| **`Z0-P1-TKLE`** (`wid=4b7e0593e3a507af`, 18k 局) | `--shapeKey=laserEye:0.12,charge#boom:0.08` `--unlock=laserEye@0.12` `--anchorKlW=0.06` `--pfspTeamFrac=0.20` `--crossFireW=0.35` `--payoffW=0.45` `--wastePen=0.12` | **均 `97.50%` ‖ 最差 `65.00%`（过门）** | `1st 25.7%`（place `44.7%` · topHalf `48.9%`）；`r2=ji 100%` | `G4[long] 50%` · **`G4[multi] 25.3%`（均值仅 `4.8%`）** · `G5 3%/3%` · **穿墙 `259`（激光眼 `250`+炮 `9`）** · 珠闭环 `95.0%`（过期 `1.1`）· `G_eff=6.61` · ⛔ **唯一阻断：场A 含反弹 `18.6% < 20%`（主动 `2.5%`）** | **20/30**（`laserEye=845`, `cannon=368`, `railgun=258`, `snipe=150`） | **`0.1239`**（最近 `T1b-AB1-CF`，远高于池 P90） |
| **`Z0-P2-LITE`** (`wid=cfa389db7e024c00`, 15k 局) | 降为 `--shapeKey=laserEye:0.04`（撤掉 `charge#boom` 塑形）`--unlockProb=0.05` `--anchorKlW=0.08` `--pfspTeamFrac=0.25` `--wastePen=0.10` | 均 `90.75%` ‖ **最差 `combocounter 45.0%`（不过门）** | `1st 26.1%`（place `46.5%` · topHalf `53.2%`）；`r2=ji 100%` | `G4[long] 33%` · `G4[multi] 12.7%`（均值 `2.5%`）· `G5 3%/1%` · 穿墙 `250`（纯激光眼）· 珠闭环 `96.5%` · `G_eff=6.05` · ⛔ **阻断：场A 含反弹 `8.7% < 20%`** | **20/30**（`laserEye=844`, `cannon=361`, `snipe=239`） | **`0.1090`**（最近 `LEW64-BEAM-C2-PPO`，高于池 P90） |
| **`Z0-P3-FINE`** (`wid=ee3c5aa9eaf4e823`, 从 `Z0-P1-TKLE` 续 10k 局) | `--shapeKey=laserEye:0.06`（撤 `charge#boom`）`--unlockProb=0.05` `--anchorKlW=0.05` `--poolOppFrac=0.25` `5:multi@4,5:long@3` | **均 `97.50%` ‖ 最差 `62.50%`（20×40 过门）** | `1st 27.9%`（vs rand `8.6%`）；`probe-pool soft`: `place 32.5%/32.3%`（vs `T1b 50.8%/51.5%`, `win-Ldemo 16.9%/18.3%`） | `G4[long] 38%` · **`G4[multi] 36%`（均损 `5.8%` / 中位 `0%`）** · `G5 0%/0%` · **穿墙 `260`（激光眼 `250`+炮 `10`, 0% 零伤）** · 狙击场 80% · ⛔ **阻断：场A 含反弹 `8.0% < 20%`** | **18/30**（`laserEye=1206@eval-5p`, `cannon=57`） | **`0.1626`**（最近 `LEW64-BEAM-C2-PPO`；大幅高于池 P90） |

---

## 三、核心收获与下一步收口点

1. **路线被正面跑通**：从**零先验随机权重**起手，借助 `supfit-gd --objective=cand`（`toolkit + lasereye(charge,laserEye) + cannon`）注入先验，再走 `AnchorBuf + crossFireW + payoffW` PPO，确实能一次性解决三个难题：
   - **学得进爆珠与激光眼**（`Z0-P1/P3` `charge#boom` 均 ≥99%，Stage-1 激光眼 `844–845` 次，穿墙命中 `250–260` 次）；
   - **天然超高池外多样性**（`Z0-P1-TKLE` `JSD 0.1239`、`Z0-P3-FINE` `JSD 0.1626`，远超池 `P90 = 0.0941`）；
   - **不带 `r2=反弹 100%` 硬饱和**（全程保持 `r2 = ji 100%`，`G4`/`G5` 全部高余量绿过）。
2. **明确为何 `场A`（被四席猛攻还手率）仍是冷启动线的卡点**：
   - `Z0-P1-TKLE` 过重给了 `charge#boom:0.08 + laserEye:0.12` 榨干高 `ep`（`ep>=3` 仅 `0.2%`），`场A 含反弹 18.6%`（差 `1.4pt`）；而 `Z0-P3-FINE` 撤掉 `charge#boom` 塑形并用 `--poolOppFrac=0.25` + `wastePen=0.10` 后把 `5P 1st` 推到 `27.9%`、`2P 40局 97.50%`、`G5` 压到 `0%/0%`、`JSD` 拉到 `0.1626`，**但代价是 `defense` 占比从 `28.8%` 缩到 `13.2%`（`reflect` `3.3% → 1.9%`）**，`场A` 反而滑到 `8.0%`、真池 `soft` 对抗 `place = 32.5%`（现役 `T1b-AB1-CF` 为 `50.8%`）。
   - **下一步判断**：真冷启动起手已可稳定产出「高多样性 + 激光眼 + `2P/G4/G5` 全绿」底座，但要补足 `场A ≥ 20%` 与真池 `soft 50%` 中位强度，关键缺口不在激光眼本身而在 **防御/还手比重偏薄**（例如 Stage-1 注入时增加 `toolkit` 抗压局比例或在 PPO 中降低 `wastePen`/保护防御与 `reflect`/`gun` 锚）。
3. **顺带完成的单包「名次分 `placeScore`」机制校准**：
   - 实测同一批包在两把尺上的差异：`eval-5p --place`（1+4 脚本）因 `pickRandom` 少拉仇恨天然拿到 `46.3–49.5%`（`Z0-P3-FINE` `27.9% vs 8.6%` 夺冠却只有 `45.6%`）；而 **真池 `probe-pool --subject=<包> --place`** 上 `win-Ldemo` 仅 `16.9%/18.3%`、`Z0-P3-FINE` `32.5%/32.3%`、`T1b-AB1-CF` `50.8%/51.5%`（50% = 同带均势中点）。
   - 已在 [promote-champion.mjs](../../tools/promote-champion.mjs)、[probe-pool.mjs](../../tools/probe-pool.mjs)、[POOL-CONTRACT.md](../POOL-CONTRACT.md) §5.1 与 [MEASUREMENTS.md](../MEASUREMENTS.md) §3.2 同步固化为：**`eval-5p` 报 `Δ vs rand` 仅作辅助诊断，真池单包名次看 `probe-pool --subject=<包> --place`**。

---

## 四、产物与口径留痕

- 本轮全部中间权重与报表均停留在 gitignore 的 `scratch/arms/`（`Z0-RAND-w64.bak`、`Z0-S0-TK.bak`、`Z0-S1-TKLE.bak`、`Z0-P1-TKLE.bak`、`Z0-P2-LITE.bak`），**未修改引擎/规则/池名册/权重表**。
- 12-10 18:5x：`Z0-P6-FIX.bak` 与 `.meta.json` 已拷到 `docs/artifacts/` 留痕（scratch 原路径保留）；其余中间权重仍在 scratch。
- 注：初测时发现 `node tools/promote-champion2p.mjs <位置路径>` 不吃位置参数（会只测默认内置 2P 包 `bundled-champion.js` 并更新 `index.html` 戳）；已立即回退 `index.html`/`bundled-champion.js` 恢复工作区干净，并用正确的 `--pack=<路径> --dry` 重跑补齐了 `Z0-P1-TKLE`（`97.50%/65.00%`）与 `Z0-P2-LITE`（`90.75%/45.00%`）的真实 2P 读数。

---

## 五、辅助技能条件覆盖与过载炮 3 轮选靶修正（12-10 晚续）

### 1. 实测诊断（为什么 `Z0-P1/P3` 场A 落后且辅助技能乱打）

1. **场A 追踪实锤**：在 40 局 `场A`（4 席全攻击手、**零防御卡**）中，`Z0-P1-TKLE` 把 `10.5%` 出手投进 `laserEye`（`44/44` 全部空打无防席）+ `10.9%` `charge#boom`（`46` 次），含反弹还手 `18.5%`（差 1.5pt）；`Z0-P3-FINE` 更涨到 `laserEye 18.0%`（`62/62` 空打）+ `charge#boom 18.0%`（`62` 次），把 `reflect` 挤塌到 `14.8%`，场A 滑落至 `7.8%`。20 局自对局中 `Z0-P3-FINE` 的 `laserEye` 仅 `11/353`（`3.1%`）打向防席，`96.9%` 为无条件盲刷。
2. **代码根因（`ppo-worker.mjs` & `supfit-gd.mjs`）**：
   - `ppo-worker.mjs` 原 `e.via === R.SK.LASER_EYE` 支对**未破防的 1 点光伤**照样加 `effPayoffW * 0.8` 并置 `payHit[ai] = 1`（让 `wastePen` 彻底失效），叠加 `--shapeKey=laserEye:0.12` 形成无条件空刷正贿赂；且 `--unlock=laserEye` 未限制 `aliveLen >= 3` 与防席条件，在 `ep >= 1` 的攻击手桌上也强行抬 `laserEye`。
   - `supfit-gd.mjs` 的 `toolkit` 对 `lastSkill === REFLECT` 出过载炮时未区分相位（`Z0-S1-TKLE` 100 局 5P `cannon3` 落地 `43/45` 次打向 `ep < 2` 目标）；`ppo-worker.mjs` 对过载炮 1/2 轮无视防席与对手 `ep` 无条件给 `+0.4 * effPayoffW` 与 `payHit = 1`，第 3 轮只判 `e.delta < 0`（打 1 EP 穷鬼照样拿奖且不查 `targetEp >= oppMaxEp`），导致第 3 轮不会专门挑 `ep` 最高的目标。

### 2. 定点手术与效果验证

- **改动面（仅训练教师与 PPO 回报/解锁，零改引擎与产品侧）**：
  - [supfit-gd.mjs](../../training/proto2/supfit-gd.mjs)：`toolkit` 在 `(me.cannonCount % 3) === 2` 时改走 `cannon3Pick`（只挑 `ep >= 3` 最高 EP 目标）。
  - [ppo-worker.mjs](../../training/proto2/ppo-worker.mjs)：① `laserEye` 仅 `voided` 与多人堆叠击穿（`sourceShares`）给 payoff 并置 `payHit=1`，单发空打吃 `wastePen`；② `unlock=laserEye` 限 `aliveLen >= 3` 且目标上轮属 `GUARD_FAMILY`/转移或连续施放；③ 过载炮第 3 轮仅当 `tEp >= oppMaxEp` 且实抽 `>= 2 EP` 时才计 `payoffHits.cannon` 与 `payHit=1`，未命中提高 `wastePen` 至 `1.2x`；④ 过载炮第 1/2 轮仅 `oppMaxEp >= 3` 或穿防席时给 payoff，否则交 `0.4x wastePen`，`unlock=cannon` 同口径收紧。
- **阶段一重训 `Z0-S2-TKLE`**（`Z0-RAND-w64.bak` 起，`--shapeBal=1 --teacher3=cannon@0.15`）：`selftest3` 全绿 `0.00e+0`，学生自访 `27.3%`，100 局 5P 长程 `laserEye 21` 次（`17` 次命中防席、`0` 次进 2P）。
- **阶段二消融对照（均从 `Z0-S2-TKLE.bak` 跑 18k 局，撤除无条件 `laserEye`/`charge#boom` `shapeKey` 贿赂）**：

| 臂 | 关键差异 | 场A（40g/100g 含反弹） | `laserEye` 命中防席 & 占比 | 过载炮 3 轮最高 EP 率 | `eval-5p` (980g) | `probe-pool` `long place`（`ε=0` 纯贪心） | `2P` (20×20 / 20×40) | `promote --dry` / `JSD` |
|---|---|---|---|---|---|---|---|---|
| `Z0-P4-FIX` | `dmgW=0 defTax=0 wastePen=0.14 unlock=laserEye,cannon` | `7.9%` / `7.1%`（过载炮盲打 `11.7%`） | `81.3%`（`场A=1`） | `67.2%`（对攒钱桌 `57.6%`） | `1st 16.9%` · `place 53.1%` | `soft 42.3%` · `hard 36.9%` | `95.75%`（`mix 35%`） | 阻断：`G(multi)=2.93(bagua 65%)`、场A `7.1%` · `JSD 0.1998` |
| `Z0-P5-FIX` | 补 1/2 轮过载炮收紧，`dmgW=0.06 defTax=0.02` | **`31.9%`**（主动 `30.8%` · 胜率 `32.5%` · `le=0`） | `70.5%`（`场A=0`） | `64.0%`（对攒钱桌 `72.7%`） | `1st 26.0%` · `place 53.8%` | `soft 23.5%` | `83.75%`（`枪 14.9%` 过量） | — |
| **`Z0-P6-FIX`** | **`dmgW=0.02 defTax=0 wastePen=0.10 shapeKey=cannon3:0.08 unlock=laserEye@0.08`** | **`20.5%`** (40g) / **`22.6%`** (n=100 · **过线** · `win 33%` · `场A le=0, cn=4`) | **`78.4%`**（`5P 占比 2.6%` · 2P `1/357`） | **`89.7%`**（对攒钱桌 **`77.8%`** · `5P 占比 2.5%`） | **`1st 32.0%` · `place 61.8%` · `top2 60.1%`** (980g) / `28.3% · 59.7%` (40g) | **`soft 48.1%`**（+29.8pt）· **`hard 46.5%`**（+33.1pt） | `83.00%` (40g, 19/20 项 `>50%`, 仅 `mix 32.5%`) | **1 项阻断 `G5[multi] 29%/25%`**（`G4[long] 59.3%/60%` · `G4[multi] 34%/60%` · `G5[long] 19%/25%` · `G(multi)=8.77` · `G(long)=7.74` · `穿墙 519` · `花珠率 70.0%`）· **`JSD 0.1228`** · `21/30` 覆盖 |

- **结论**：① 撤除无条件 `shapeKey` 贿赂并把 `laserEye` / `cannon` 回报与解锁精确绑定到各自适用语境后，`Z0-P6-FIX` 在保持 `激光眼 2.6%`（78.4% 防席靶向）、`过载炮 2.5%`（89.7% / 77.8% 最高 EP 靶向）克制覆盖率的同时，**一次打通 `场A 22.6%`、`G4 long/multi (59.3%/34%)`、`G5 long (19%)`、`G(multi/long) 8.77/7.74` 与 `穿墙 519`**，`5P` `1st 32.0%`（980 局 `place 61.8%`；`promote` 自带 40 局 `28.3%/59.7%`）、真池 `soft long place 48.1%` / `hard long place 46.5%` 均逼近 `50%` 均势线，近邻 `JSD 0.1228` 仍保持高多样性；② 完整 `promote --dry`（含 `gate-drafts`）剩 **1 项阻断：`G5[multi] 防席夺冠 29% > 25%`**（超 4.0pt；带上线档 `29%/40%` 过），另 `2P mix 32.5%` 未过线（19/20 其余全过 >50%）。全部新权重停留在 gitignore 的 `scratch/arms/`（`Z0-S2-TKLE.bak`、`Z0-P4/P5/P6-FIX.bak`）。
