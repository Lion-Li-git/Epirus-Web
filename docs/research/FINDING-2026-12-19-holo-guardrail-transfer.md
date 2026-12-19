# FINDING — 12-19 夜班：`HOLO-P12` 护栏骨架**不跨成员迁移**，而 `holoPen` 单独用是安全的

> **基线**：`v2.3.26 / epirus271 / 池 27 枚（hard 13 / soft 14）/ 指纹 c25e7c6f`。本夜前半天不动池；训练臂全部
> `games=3000 / workers=6 / seed=7`，起点是**现役池成员**（`poolOppPreset=current` 读的也是这批 ⇒ 起点与对手同桌）。
> 量具：`tools/probe-shield-value.mjs --support=0`（真池 holo/proto，`n=5,8 × multi,long × 80 局`）、
> `tools/promote-champion2p.mjs --pack= --games=80 --json`、`tools/promote-champion.mjs --dry`（12-19 新地板口径）、
> `tools/arena-eval.mjs --pack=`（`dose=exam / seedBase=82200`）、`tools/pool-skill-report.mjs --stage=1 --candidate=`。
> **配对锚**：两次 shield 跑里母本 `P18AW64-MINI-PPO` 的四格读数**逐字相同**（`poolSig a091df3f908f`）⇒ 臂间可比。

## 一、四臂读数

| 臂 | 做法 | `2P 80g` 均/最差 | 真池 holo（n5multi ‖ n8multi ‖ n5long ‖ n8long，use/净值/`L`） | 真池 **proto** use | `promote --dry` |
|---|---|---|---|---|---|
| 母本 `P18AW64-MINI-PPO` | 现役对照 | 98.44% / 72.5% | 15/−8.5/L1 ‖ 32/−21.5/L0 ‖ 59/−32/L0 ‖ 66/−21/**L4** | 11 ‖ 34 ‖ 42 ‖ 46 | exit 0（在册） |
| **1a `HL-P18-s7`** (`f7a83ebe`) | `HOLO-P12` 骨架（`holoPen0.30 + pfsp0.42 + beadSpendW0.25 + lamExp0.22 + anchor163@0.09 + breakdef×2`，5 人桌主导） | 98.03% / 68.8% | 10/−9/L0 ‖ 18/−11/L1 ‖ 29/−16.5/L0 ‖ 24/−10/L0 | **1 ‖ 3** ‖ 29 ‖ 36 | exit 0 |
| **1a3 `HL-P18AS-s7`** (`76b7a7fb`) | 同上，**桌形换回母本那套**（`2:multi@6` 主导） | 未测（分因臂） | 13/−10/L0 ‖ 22/−11.5/L1 ‖ 25/−13/L0 ‖ 57/−29/L1 | **6 ‖ 3** ‖ 37 ‖ 41 | 未跑 |
| **2a `HL-CMB-s7`** (`a2c66f15`) | 同一骨架搬到 `COMBO5K-MULTI-PPO`（12-18 `CMB5K-HOLO-s7` 的护栏补全版） | 92.69% / **beadburst 1.3%** | — | — | **exit 6：`G4[multi]` 珠爆发 70%（线 60%）** |
| **1a5 `HL-P18HP-s7`** (`fa6d5e09`) | **只加 `holoPen=0.30`**，其余按母本 sidecar（`batch96 entW0.005 anchor390@0.05 payoff0.42 klCand0.03` + 母本桌形） | **98.59% / 76.25%** | 11/−6.5/L1 ‖ 26/−17/L1 ‖ **24/−13.5/L1** ‖ **45/−15.5/L2** | **22 ‖ 61 ‖ 39 ‖ 81** | **exit 0** |

Arena 必须**同条件现跑配对**：账上 `exam4n-arena-1118.tsv` 里母本那行是 `rShort 0.2417 / rLong 0.4163`，
而 12-19 现跑同一枚得 `0.4924 / 0.6949` ⇒ 旧行是**另一个 vintage**，拿它比会谎报 +46pt。用现跑值比：

| 配对（同 `dose=exam / seedBase=82200`） | rShort | rLong | rAll |
|---|---|---|---|
| 母本 `P18AW64-MINI-PPO`（现跑） | 0.4924 | 0.6949 | 0.5887 |
| **1a5 `HL-P18HP-s7`** | **0.7064** | **0.9345** | **0.8152** |
| Δ | **+21.4pt** | **+24.0pt** | +22.7pt |

## 二、判决

1. **`COMBO5K` 线关闭（不留悬案）**：12-18 把 `CMB5K-HOLO-s7` 卡 `G4[multi] 珠爆发 64.7%` 归因成"`holoPen=0.40` 太重 + **缺 `beadSpendW/lamExp/breakdef` 护栏**"。今晚把护栏补齐、`holoPen` 降到 0.30，`G4[multi]` 反而走到 **70%**，2P 的 `beadburst` 格仍是 **1.3%**（母本 0.0%）⇒ **归因被否证**。按计划书自己写的止损线（`G4[multi] ≥68%` 即停）关这条线，不再堆同族加档。
2. **骨架在 `P18`（miniT 线）上不成立，且掉 proto 的原因不是桌形**：1a 与 1a3 都在真池 `8P multi` 把母本的 proto 从 **34 手洗到 3 手**（1a3 换回母本桌形照样洗），`lethalSaved` 从 **4 → 1/0**，而计划书要求的"护栏要保住 `miniT` 与 `lethalSaved`"没做到 ⇒ 1a/1a3 不入池。骨架是 `P12a2` 那一族的产物，**不是通用件**。
3. **单变量对照把责任指准了**：1a5 去掉 `pfsp/beadSpendW/lamExp` 与低锚定剂量，只留 `holoPen=0.30` ⇒ 四格 holo 净值全部收窄（`−8.5→−6.5`、`−21.5→−17`、`−32→−13.5`、`−21→−15.5`），**proto 反而翻倍**（11→22 ‖ 34→61 ‖ 46→81），`L` 保住并小幅回升（1/1/1/2），名次分位 4 格里 3 格上升，Arena 两档 +21/+24pt，2P 均/最差都高过母本。**结论：`holoPen` 单独可跨成员用；洗稀有键的是骨架里另外那几件。**
4. **换代预检（`admit-sheet.mjs` 的同一张表）**：`①目标键 proto 55→65 ‖ miniT 1→4`、`②被清零的键 无`、`③ Stage-1 52.42% vs 48.08%（Δ+4.34，并集 20 vs 21）`、`④2P 98.56%/77.5% 过门`、`⑤coverage-whatif 换包账 倒退键数 = 0`（十项目标全 `= ✔达标`）、珠闭环 `12→12` ‖ 天火 `4→4`；对现役池最近邻 `JSD(P18AW64-MINI-PPO) = 0.0061` ⇒ 母子同桌，**入池必须带 `--retire=P18AW64-MINI-PPO`**，不然池中位 0.0575 被压低。

## 三、落地（同夜 03:3x）：1a5 已作为 `v2.3.27` 换代入池

- 顶下母本 `P18AW64-MINI-PPO`，池仍 **27 枚 = hard 13 ‖ soft 14**，`epirus272`。补测读数：Stage-1 `52.42% vs 48.08%`、并集 20/30、目标键 `proto 55→65 ‖ miniT 1→4`、被清零键无、覆盖 what-if **倒退 0 键**（珠闭环 `12→12` ‖ 天火 `4→4`）、`90210/90211` **seatKill=0**、`promote --dry` exit 0。
- **母本退场后它不再是谁的近重复**：对余下 26 枚最近邻 **JSD 0.1067**（池中位 0.0575），池内最像的一对仍是 `COMBO5K ↔ V2-E3B 0.0265`、`JSD<0.02` 仍 **0 对** ⇒ 换代未收窄多样性剖面。
- 阶梯账因此重测：`diff-ladder-claims` 的 `sig` 里**只有 `regular=27#…` 与 `hard=13#…` 两截哈希变了，`sparring=14#964564ac243b` 逐字未动** —— 这正是签名该有行为（只罚真正换了名单的那一档）。六步按在册批设计 **8 seed × 1000 局/档** 重测后全部 ≥11.6σ（2P 16.6σ/14.0σ ‖ 5P multi 26.4σ/11.6σ ‖ 5P long 17.6σ/12.8σ），`humanAnchor` 复算仍 **30.0**（那一支不吃池成员）。
- ⚠ **上面第 4 条写的"入池必须带 `--retire=`"顺序是错的**，实测纠正：`--replace` 只在被替那枚**还在池表里**时有效。先跑 `--retire` 会让 `pool-add --replace` 在 `pool-add.mjs:176` 报 `⛔ --replace：池表里没有 P18AW64-MINI-PPO`，而这时上槽体检（≈2.5 分钟）已经跑完 ⇒ 白跑一次。正确顺序是**先 add（带 `--replace`）再 retire**；若已经先退役，就不带 `--replace` 再 add 一次（此时"带内参照"本就是剩下的成员，语义仍对）。

## 四、踩到的工具坑（已修）

- **`admit-sheet.mjs` 的空 `--pack` 会写线上包**：它写 `resolve(ROOT, flag('pack',''))`，没传时得到**仓库根目录** ⇒ `existsSync` 为真，于是拿 `--pack=`（空值）去叫 `promote-champion2p.mjs`；而那个工具里"空 pack"就是**给 2P 兜底包写 meta + 改 `index.html` 缓存戳**的模式。实测确实把 `js/bundled-champion.js` 与根 `index.html` 改了戳（已还原，差异存 `scratch/accidental-2p-stamp.patch`）。
  ⇒ 两处一起修：`admit-sheet` 空值判"没给包"；`promote-champion2p` 见 `--pack=` 为空**响亮 exit 2**（AGENTS §3 禁静默兜底），并给 D61 加一条行为牙。
- `tools/probe-human-seat.mjs` 只印人读文本，**没有落盘接口**；在册人席账 `champion-map/pool-seat-9021{0,1}.tsv` 是**一键一行**（D234⑧b 有牙），所以候选要么走 `pool-add --run-promote`，要么自己按表头投影追加。**12-20 已补**：`tools/pool-seat-canonical.mjs` 成为 canonical 两批表的生产入口，写表同时带 `rulesFingerprint / measuredAt / poolSig`；旧缺口留此段作历史。

## 五、第二枚的复现臂判负（3a5 `HP-ZP38-s7`，`wid 8719334d2c17048e`，50s）

按"推荐语要在第二个对象上复现"这条纪律，把**同一个单变量配方**（只加 `holoPen=0.30`，其余逐字按 `Z0-P38-ZPEN` 自己的 sidecar：`batch96 temp0.5 entW0.005 anchor400@0.16 payoff0.35 klCand0.02 sp0.2 poolOpp0.3 pfsp0.2 waste0.1 placeW0.35`，lr 用续训安全的 8e-5）搬到 soft 带 holo 亏损名义上最大的那枚。结果**否证了"holoPen 单旋钮普适"**：

| 真池（同一次跑 ‖ `poolSig 92d1f672e294`） | 母本 `Z0-P38-ZPEN` | 臂 `HP-ZP38-s7` |
|---|---|---|
| holo use/净值 n5multi ‖ n8multi ‖ n5long ‖ n8long | 6/−3 ‖ 2/−1 ‖ 16/−4 ‖ 23/−9.5 | 2/−1 ‖ 2/−1 ‖ 6/−4 ‖ 8/−5 |
| proto use | 11 ‖ 16 ‖ 18 ‖ 20 | 8 ‖ 11 ‖ 17 ‖ 23 |
| place 名次分位 | 36.4 ‖ 32.9 ‖ 48.1 ‖ 62.7 | 33.9 ‖ 34.6 ‖ **42.2** ‖ **60.9** |
| `lethalSaved` | 0 ‖ 0 ‖ 0 ‖ **1** | 0 ‖ 0 ‖ 0 ‖ 0 |

- `promote --dry` **exit 6**：`场A 还手 18.6% < 20%` —— 母本在 12-19 三把尺对照里是 **20.9%**（贴着线），加了 holo 惩罚后还手率跌破地板 ⇒ **这是新 `retort` 尺第一次真的拦下候选**；旧的 promote 镜像腿（`atkWithReflect` 口径）会放它过，因为那一版不算"转移/藤甲"的差额恰好在这枚上方向相反。
- Arena 同会话现跑配对：ΔrShort **0.0pt**（0.0675 vs 0.0675）‖ ΔrLong +9.0pt（−0.1309 vs −0.2212）；2P `80g` **97.41% / 最差 60.0%（`mix`）** ⇒ 短侧无收益、2P 变差。

**收窄后的可用结论**：`holoPen` 的净收益**与母本自己的 holo 出血量成比例**——P18 真池是 15–66 手/−8.5~−32（加了之后 holo 降、proto 翻倍、Arena +21/+24pt），Z0-P38 真池只有 2–23 手/−1~−9.5（本来就没什么可省，惩罚付的是强度与还手率）。
⇒ **下一枚该先读 Stage-1 `perCast.holo` 的手数与净值再决定开不开臂**（现役账里 `V2-ARM-CLEAN 373手/−54.0`、`PFSP-C2`、`TAR9` 那一族才是候选面），而不是照人数挨个试。这也是 §155"载体枚数"与 §18"方向性主张配镜像对照"在同一条链上的具体用法。

## 六、顺手验掉的一条前提（ring 1 手断链）

计划书阶段零要"拆 `CMB-9101`（abortRate 58.2%）与 `V2-E3B-F60-PPO`（52.2%）的 1 手断链归因，只有'无压力主动断链'占比高才配建轻量止损臂"。**用在册 Stage-1 账（`fp c25e7c6f`，12-15 测）先看回报面**：

| 成员 | ring use | 成链 | 一手断 | abortRate | epPaid → epGained | **netEp** |
|---|---|---|---|---|---|---|
| `CMB-9101` | 516 | 208 | 121 | 58.2% | 624 → 1045 | **+421** |
| `V2-E3B-F60-PPO` | 306 | 67 | 35 | 52.2% | 201 → 743 | **+542** |

ring 本来就是"先付 ep 换后续兑现"的键，两枚的净 ep 都是**正的大额** ⇒ 高断链率在这一栏不构成目标在乎的缺口（它换到东西了）。
⇒ **不建轻量止损臂**；要建得先指出 reward 在哪一维为"链完整"而不是"链净赚"付账（这条属于 `弱点必须是目标在乎的缺口` 的在册纪律，不是"量具没量到"）。
