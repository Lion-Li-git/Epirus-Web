# FINDING · 2026-12-12 `Z0-P38-REFLECT` 全技能面、第 2 回合与 `0/1 EP` 防御复盘

> 一句话：**`reflect`（反弹）本身是 `cost=0` 免费技（[`js/core/rules.js`](../../js/core/rules.js#L54-L56)），`maxOppEp=1` 防枪并无问题（硬禁 `1 EP` 全部自保在 `8P long` 掉 `15.4–17.6pt`）；`Z0-P38-REFLECT` 真正的短板是「纸面 `Geff=9.80` 虚高、真桌短程大幅退化为 `reflect+bagua+ji+1EP枪` 四键循环」——因 8P 第 2 回合仍 `91–94%` 开枪撞池反弹且中盘 42–64% 龟防，几乎攒不到 `≥2 EP`，导致 Stage-1 里的 `cannon / laserEye / snipe / sword / tank / firestorm` 在真池局里打不出来，`5P multi`（含只打 `soft` 池）名次垫底（`26.4–36.7`，`1st 3.5–8.25%`）。**

---

## 一、真池真实强度（`Z0-P38-REFLECT` 已在 `soft` 档）

1. **纯 `soft` 池（5P，对手与主体均为 `ε=0` 纯贪心，200 局 × 2 批，`tools/probe-pool.mjs`）**：
   - `5P multi`：`place = 36.7±3.6`、`1st = 8.25%`（参照 `win-Ldemo.bak` `4.75%`，5 席公平份额 `20.0%`）。
   - `5P long`：`place = 48.8±4.9`、`1st = 14.50%`（参照 `2.50%`）。
2. **混合池（`hard+soft 50/50`，`ε=0.1`，200 局，`seed=4242`）横向对比同档 `soft` 成员**（[`p38-skills-r2-detail.mjs`](../../scratch/p0-seat-np/p38-skills-r2-detail.mjs)）：

| 主体（soft 池 / 母代） | 5P multi `place / 1st / dmg` | 8P multi `place / 1st / dmg` | 8P long `place / 1st / dmg` |
|---|---:|---:|---:|
| **`Z0-P38-REFLECT`**（mixed） | **29.5 / 7.1% / 1.64** | **30.8 / 5.1% / 1.86** | **58.7 / 12.6% / 3.81** |
| `Z0-P38-REFLECT`（纯 `soft` 池） | **26.4 / 3.5% / 1.53** | — | — |
| `Z0-P31-SOUP-2575`（mixed） | 37.7 / 10.6% / 1.97 | 35.7 / 5.6% / 1.84 | 58.3 / 13.0% / 3.74 |
| `Z0-P6-CLEAN`（mixed） | 35.7 / 8.0% / 1.93 | 36.0 / 4.0% / 1.78 | 61.1 / 12.0% / 3.32 |
| `V2-ARM-CLEAN`（mixed） | 56.4 / 26.3% / 2.88 | 55.2 / 19.5% / 2.82 | 55.3 / 14.6% / 4.50 |
| `LEW64-SOFT-KIT`（mixed） | 49.5 / 15.6% / 2.69 | 55.6 / 12.2% / 3.27 | 55.1 / 14.0% / 5.44 |

- 行为分布距离（`tools/pool-behavior-distance.mjs`）：`Z0-P38-REFLECT` 在 Stage-1 上与现役最近邻 JSD = `0.1299`（`T1b-AB1-CF`，池内近邻中位 `0.0403` / P90 `0.0941`），**不是同质重复包**，差异性成立，但短程实战输出与胜率在 `soft` 档明显偏弱。

---

## 二、第 2 回合实况与 `0 / 1 EP` 防御拆解

### 1. 第 2 回合：`P38` 不是“第 2 回合乱反弹”，而是“5P 没学干净、8P 仍 91–94% 开枪撞池反弹”

混合池 `ε=0.1`、`200` 局下第 2 回合（此时 `maxOppEp = 1`）：

- **现役池对手（`oppR2`）**：`5P multi` 反弹 **`96.1–100.0%`**；`8P multi` 反弹 **`84.3–88.9%`**；`8P long` 反弹 **`77.8–82.8%`**（`V2-ARM-CLEAN`、`LEW64-SOFT-KIT` 亦为 `84.5–100%` 反弹）。
- **母代线（`P6-CLEAN` → `P31-SOUP` → `P38-REFLECT`）**：
  - `Z0-P6-CLEAN`：`5P multi` 第 2 回合 `gun 92.0%`（184 枪被弹回 **178** 次）；`8P multi/long` `gun 95.0%`（190 枪被弹回 **172 / 168** 次）。
  - `Z0-P31-SOUP-2575`：`5P multi` `gun 72.5%`（145 中 **143** 弹回）；`8P multi/long` `gun 94.0% / 95.0%`。
  - `Z0-P38-REFLECT`（`P31` + 1.5k 5P `reflectspam` 微调）：只在 **5P multi** 把 `r2 gun` 压到 **`48.0%`**（`ji 29%`、`proto 23%`、`reflect 0%`），且这 96 枪仍然 **96/96 全被弹回**；而到 **8P multi / long**，`r2 gun` 回弹到 **`91.0% / 94.0%`**（`170/182` 与 `172/188` 被弹回，`reflect 0%`）。
- 结论：5P 单桌 `reflectspam` 微调对 8P 开局几乎没迁移过去，导致 `P38` 在 8P 第 2 回合送血送节奏的问题基本原封未动。

### 2. 把 P1 的 `noReflectLow` 拆细到 `0 EP / 1 EP / r2`（候选屏蔽重归一化，200 局 × 2 seed）

脚本：[`p38-deep-diag.mjs`](../../scratch/p0-seat-np/p38-deep-diag.mjs) Part 2：

| 消融条件 | 5P multi (s4242 / s4243) | 8P multi (s4242 / s4243) | 8P long (s4242 / s4243) | 判读 |
|---|---:|---:|---:|---|
| `base` | 29.5 / 27.3 | 30.8 / 33.6 | 58.7 / 54.3 | 基线 |
| `noRefEp0`（仅 `maxOppEp=0` 禁 `reflect`） | -1.6 / +0.8 | -0.0 / +1.5 | +0.8 / +0.4 | 边际很小（`P38` 在 `ep0` 时 `reflect` 仅 7.4–13.3%） |
| `noRefR2`（仅第 2 回合禁 `reflect`） | +1.5 / +1.6 | -0.2 / +1.1 | +1.2 / +2.4 | 基本无效（`P38` 第 2 回合本来就 0% `reflect`） |
| **`noDefEp1`**（`maxOppEp=1` 禁 6 种自保） | **-12.4 / -6.6** | -0.7 / +4.2 | **-17.6 / -15.4** | **`1 EP` 防枪是刚需，禁防御在 5P/8P long 直接崩** |
| `noRefEp1`（`maxOppEp=1` 只禁 `reflect`） | -4.1 / +2.1 | **+6.4 / +8.7** | -3.5 / +0.9 | 仅 `8P multi` 涨：把 `reflect(32→23%)` 换成 `bagua(17→24%)` 赌挡穿反弹 |
| `noBaguaEp1`（`maxOppEp=1` 只禁 `bagua`） | +2.3 / +1.3 | -2.7 / +1.5 | -2.0 / +2.0 | 波动互抵 |

⇒ P1 看到的 `noReflectLow` `+6.9/+7.4pt` **不是**「`1 EP` 不该防御」，而是 **`8P multi` 3 血短局里把 `reflect` 换成可概率挡 `sword/snipe/laserEye` 的 `bagua` 所带来的局部红利**（且在 `5P multi`/`8P long` 会丢分）。

---

## 三、全技能面实况：纸面 `Geff=9.80` 很高，实战却因高防低蓄而打不出高阶输出

1. **Stage-1（120 格脚本与自对局，[`Z0-P38-REFLECT.json`](../../champion-map/data/skill-report/Z0-P38-REFLECT.json)）**：
   - `unionN = 21`、`Geff = 9.80`（`soft` 最高）；覆盖池稀缺技能 `cannon`（76/120，1003 次，闭环 `420/460`）与 `laserEye`（65/120，2967 次，闭环 `403/427`），以及 `proto`（42/120）、`jinshield`（40/120）、`shift`（59/120）、`holo`（25/120）、`armor`（24/120）。
   - **Stage-1 已薄弱或缺失**：`tank = 0/120`、`sword = 2/120`（19 次）、`railgun = 2/120`、`snipe = 14/120`（120 次）、`transfer = 7/120`、`curse = 9/120`、`firestorm = 0/120`、`miniT = 0/120`、`taunt = 0/120`。
   - Stage-2 强制消融显示 `sword`（rich `+0.50` / native `+0.25`）、`snipe`（`+0.50 / +0.125`）、`armor`（`+0.417 / +0.438`）、`jinshield`（`+0.417 / +0.583`）均对它自身呈正收益，但策略自己几乎不开。
2. **真桌池对局（200 局混合池，`ε=0.1`）技能面严重坍缩**：
   - **三键统治**：`reflect + bagua + ji` 占全部出手的 **`69.8%`（5P multi）/ `75.9%`（8P multi）/ `77.9%`（8P long）**；防御类总占比 `41.7% / 52.6% / 63.7%`。
   - **高费窗口（`myEp ≥ 2`）极度稀缺**：`5P multi` 200 局里仅出现 **`121` 回合（`0.60/局`）**，`8P multi` 仅 **`80` 回合（`0.40/局`）**——同档 `V2-ARM-CLEAN` 为 **`664` 回合（`3.32/局`）** 与 **`734` 回合（`3.67/局`）**，少 **5.5–9 倍**。
   - **稀缺窗口也几乎不开重攻击**：在仅有的 `myEp ≥ 2` 回合里，`P38` 选择 `charge 61–70%`、`cannon 16–26%`、`sword = 0%`。各桌真实输出按技能拆分：
     - `5P multi`（总 `1.64 dmg/局`）：`gun 1.25`（**76%**）+ `laserEye 0.18`（`0.30 次/局`）+ `cannon 0.11`（`0.13 次/局`）+ `jinshield 0.08` + `snipe 0.01`（200 局 5 次），`sword = 0 / tank ≈ 0`。
     - `8P multi`（总 `1.86 dmg/局`）：`gun 1.59`（**85%**）+ `cannon 0.10` + `laserEye 0.10` + `jinshield 0.06`，200 局 `snipe` 仅 2 次、`sword` 0 次。
     - `8P long`（总 `3.81 dmg/局`）：`gun 3.00`（**79%**）+ `laserEye 0.26`（`0.51 次/局`）+ `cannon 0.23`（`0.30 次/局`）+ `jinshield 0.18` + `snipe 0.08`（200 局 27 次），仍无 `sword / tank / firestorm`。
   - 另参考入池体检（[`promote-Z0-P38-REFLECT.txt`](../../docs/artifacts/promote-Z0-P38-REFLECT.txt)）：场 A 被集火主动还手率 `15.8% < 20%`（靠含反弹 `21.1%` 过阻断门）；1+4 攒钱替身白防 `91.7%`（防御质量 `6.8%`、`Δ(钱) -0.4pt`）；天火闭环 `0%`（贴 33 / 引爆 0）。

---

## 四、后续建议（不重开已有定论的弯路）

1. **包定位判断**：`Z0-P38-REFLECT` 目前在 `soft` 档属于「`seatKill=0`、行为距离不重复（JSD `0.13`）、Stage-1 保着 `cannon/laserEye` 占位，但真桌高防饥饿、缺中重输出技且短程（multi）垫底」的偏科成员。若继续保留作为 `obs6` 改良起点或后续替换它，**不能只盯防御时机**，必须同步补足技能面与开局第 2 回合。
2. **下一轮优先实验方向（按投入产出排序）**：
   - **① 修复 8P 第 2 回合 + 高防饥饿（`P38` / `P31` 微调）**：把微调桌形从单一 5P `reflectspam` 扩到覆盖 `5P/8P`（`multi + long`）真实对手分布，并压低低收益盲枪与过度 `bagua/reflect` 龟防占比，目标是把 `myEp ≥ 2` 窗口从 `0.4–0.6/局` 拉起，避免在 8P 第 2 回合 `91–94%` 开枪撞池反弹。
   - **② 把 `Stage-1` 的 `sword / snipe / laserEye / cannon` 转成真池可执行输出**：结合 `FINDING-2026-12-12-p0` / `p2` 结论，在微调中提高 `5P/8P` 桌里破防（`sword`/`snipe`/`laserEye`）与集蓄转化（`ji → 2 EP`）的回报/占比，而不是靠 `0-EP` 被动防御混轮次；同时避免重跑 P2 已证负的 `supfit-gd` 全手交叉熵硬覆盖或 `hctx` 辅助头。
   - **③ 评价必带尺**：后续候选同时测 **`5P/8P` 混合池 `multi & long` 名次分 + 真实技能输出分布（`dealt/g` 与 `sword/snipe/laserEye/cannon` 次/局）+ `r2` 撞反弹率 + `promote --dry`**，确认短程胜率与技能面同步抬升再考虑原地替换 `Z0-P38-REFLECT`。
