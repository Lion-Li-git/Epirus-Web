# 阶段复盘与后续方案（供 Kimi 审阅 · 2027-01-01 17:36）

> **当前基线**：`v2.4.50 / epirus329 / 43b49cb4`（已推送 `origin/main`；定向门禁全绿、`knobs.mjs --check` 38/0 暗键）。
> **池规模**：`24 = hard 12 / soft 12`（`poolSig=b237c2024aa1`，`fx-pool0101a`，`invited=0`）。
> **相关文书**：[HANDOFF-2027-01-01-overnight.md](HANDOFF-2027-01-01-overnight.md)、[CHANGELOG.md](../../CHANGELOG.md)、[README.md](../../README.md)、[family-classifier.mjs](../../champion-map/pipeline/family-classifier.mjs)。

---

## 一、三连推进总账（`v2.4.48 → v2.4.50`）

| 版本 / Commit | 替换 | 核心变化 | `OK / 未达标` | `negHolo(<0)` / `≤0` | `diff-ladder` 最窄 |
|---|---|---|---|---|---|
| `v2.4.48` (`5cb6a107`) | `MN-A6-U1S55[hard]` 替 `CN-CS8-GS3`（换锚 `fx-pool0101a`） | `arR 78.5→128.8 (+50.3pt)`、`swJs 0.0416→0.0547`、`pool:multi 3.40σ→13.98σ` | `55 / 5`（欠 6 票） | `118 / 137` | `16/16 ≥ 6.14σ` |
| `v2.4.49` (`5a7343f9`) | `ECO-F15-P4[hard]` 替 `ECO-CL-S50` | **单包 `ΔOK=+2`**：`laserEye 2→3/3`、`bigT 5→6/6`；`S=2.439 / G_eff=11.46`；`holo 18→7` | `57 / 3`（欠 5 票） | `107 / 126` | `16/16 ≥ 5.43σ` |
| `v2.4.50` (`43b49cb4`) | `ARM-D1F50[hard]` 替 `ARM-LES2-S60` | **单包 `ΔOK=+1`**：`cannon 2→3/3`；`holo=0/0`、`swJs=0.0926`、`G4 8.3%/4.3%`、`G5 0%/0%`、`human-seat 28/28 ≤5.0%` | **`58 / 2`（欠 4 票）** | **`107 / 126`** | **`16/16 ≥ 7.18σ`**（新高） |

### 已修的 3 个真 bug（均已在 `5a7343f9` / `43b49cb4` 落盘）
1. [`supfit-gd.mjs`](../../training/proto2/supfit-gd.mjs)：`mapPackGot` 保留 `got.bead`（此前忽略 `bead`，把 `charge#boom` 硬改写为 `charge#elec#elec`，导致 `laserEye` 教不出）。
2. [`supfit-gd.mjs`](../../training/proto2/supfit-gd.mjs)：窗口掩码模式下 `best` 选型改在 `trainList.filter(gr => gr._win)` 子集评估（此前用全集 `tr.ll` 把学对的步丢回起点）；`WIN_PREDS` 已补 `charge` 与 `miniT`。
3. [`measure-point.mjs`](../../champion-map/pipeline/measure-point.mjs)：`RID_BX` 将 `b-arena6-page-1214` 映回 `b-arena-pl-1214`（避免拼出不存在的 `b-arena6-pl-1214`）。

### 已两次背靠背实证的稳定配方
1. **窗口掩码蒸馏**：`supfit-gd --winKeys=<k> --winAnchorW=1.0 --rolloutMode=game`（珠前置链用 `charge,laserEye`）。
2. **保 `switchJs` 的 Stage-2 PPO**：`--entW=0.025 --anchorKlW=0.004 --lrDecay=cosine`（实测 `S3-1034: 0.0281→0.0341→0.0444`，`FS-CAN-R1: 0.0521→0.1059`）。
3. **2P 均衡抛光 + 主动破僵**：把所有弱 2P 基线同时放入 `arenaPool`（`2:multi@14–16`）；若自对局陷入被动僵局，加 **`--zeroThreatDefPen=0.08 --dmgW=0.10 --clearW=0.10` + `defend/reflectspam/deepsaver`**（`ARM-AG2` 实测：`零伤害局 80%→0%`、`场A 13.2%→32.5%`、胜率 `87%`、`G 2.52/1.54→6.26/6.62`）。
4. **同盆线性融合**（`tools/pack-fuse.mjs`）：在 `(母本, 抛光子代)` 或 `(过 2P 子代, 主动破僵子代)` 之间取插值，稳保紧票与 `switchJs`。

---

## 二、当前 `hard` 紧票矩阵与冲刺 `60/60` 方案

`SOFT 30/30` 已清零；`hard 28/30` 紧票如下（钉定锚 `fx-pool0101a`：`TN-PRO3, MN-A6-U1S55, V3-CMBS, V3-D1221-CMN2, AP4V-80`）：

- **已满无缺口**：
  - `railgun 6/6`：`BT-AR15-S30, ECO-F15-P4, FS-TR-BT3, SW-HP12-P1, TN-PRO3, V3-CMBS`
  - `bigT 6/6`：`BT-AR15-S30, ECO-F15-P4, GMS-78, SW-HP12-P1, TN-PRO3, V3-CMBS`
  - `tank 6/6`：`BT-AR15-S30, FS-TR-BT3, GMS-78, SW-HP12-P1, TN-PRO3, V3-CMBS`
  - `proto 3/3`：`BT-AR15-S30, ECO-F15-P4, V3-CMBS`
  - `laserEye 3/3`：`ARM-D1F50, ECO-F15-P4, HF68-50`
  - `cannon 3/3`：`ARM-D1F50, GMS-78, KD-CAN4`
  - `transfer 3/3`：`ARM-D1F50, HF68-50, V3-CMBS`
  - `taunt 3/3`：`HF68-50, TN-PRO3, V3-CMBS`
  - 独票 `1/1`：`purify=KD-CAN4`、`mirror=CSDG-H1`、`rod=V3-CMBS`、`holo=SW-HP12-P1`
- **仅剩 2 个缺口（共欠 4 票）**：
  - **`hard:miniT 1/3`**（现仅 `GMS-78`）
  - **`hard:mine 1/3`**（现仅 `GMS-78`；`MN-A6-U1S55` `77@24.7%` 仅差 **`0.3pt`** 贴 `25%` 线）

### 推荐下一步（优先级顺序）
1. **`hard:miniT 1→2/3`（`HF68-50` 线）**
   - 已有未入池中间产物（均在 `scratch/w2-cm/`）：
     - **`HF-MT-D1`**（`GMS-78` → `HF68-50` `--winKeys=miniT --rolloutMode=game`）：训/测一致 `97.1%/84.3%`，裸包 `miniT 5624@0.07`（典型待 Stage-2 PPO 回收状态）。
     - **`HF-CAN-P2`**（意外把 `miniT` 抬至 `66@0.561✓`，`2P 98.16%/72.5%✓`，`swJs=0.0925`，`taunt 49@85.7✓`，`transfer 101@68.3✓`，仅丢 `laserEye 29→2`）。
   - **关键解锁**：因 `ARM-D1F50` 已锁 `cannon 3/3`、`ECO-F15-P4` 已锁 `laserEye 3/3`，`HF68-50` 不再背 `cannon` 负担；推荐对 **`HF-MT-D1`** 跑同套 **`E1` PPO + 主动破僵/2P 抛光 + 与 `HF68-50` 融合**（也可并行把 `HF-CAN-P2` 轻拉恢复 `laserEye`），同时注意稳保 `taunt` / `transfer` / `laserEye`。
   - **已证踩坑禁区**：不要用 `--shapeKey=miniT` 直接奖励塑形——`HF-MT-P1/P2`（`0.06/0.10`）均导致盲目灌水（`889@0.216` / `1886@0.088`）且打崩 `swJs`（`0.0834→0.0385`）。
2. **`hard:miniT 2→3/3`**
   - 对 **`CSDG-H1`**（无 `railgun / tank / bigT / proto` 紧票负担，只需守住独票 `mirror`）或 **`FS-TR-BT3`**（需守 `railgun / tank`）套用同一条 `GMS-78 miniT` 蒸馏 → `E1` PPO → 主动破僵/融合链。
3. **`hard:mine 1→3/3` → 收官 `60/60`**
   - `MN-A6-U1S55` 是钉定锚且仅差 `0.3pt`（`77@24.7%`）；如不动锚，则优先在非锚槽位（如 `KD-CAN4` 或 `BT-AR15-S30` 之外的低负担槽位）按 `GMS-78` 思路（去 `ring` + 严格 `minePen` + 主动/被动混合对手池）补 2 票干净低泛滥 `mine`。
   - 注：`unified.tsv` 现 `1307` 行，`hard` 中位 `68.6`（最低 `37.9`）vs `soft` `25.4`（梯差 `43.2pt`）；`standalone` 全息清洗线保持关闭。

---

## 三、专题诊断：`fam=22` 堆积现状与是否拆新家族

### 1. 现状数据（直接读 `registry.tsv` / `unified.tsv` / 内嵌 `meta`）
- **`fam=22`（`PPO-v2·正则续训与解禁（12-25）`）当前共 `109` 枚**，全库第 3 大（仅次于历史 `fam=4` 247 枚、`fam=6` 124 枚）。
- **现役池 24 枚中有 `21` 枚都在 `fam=22`**（另 3 枚为 `fam=19`：`V3-CMBS`、`V3-CMB15`、`V3-D1221-CMN2`）。
- 按日期：`12-25` 46、`12-26` 15、`12-27` 8、`12-28` 6、`12-29` 13、`12-30` 5、`12-31` 13、`01-01` 3。
- 按实际 `meta` 机制拆解（`109` 枚）：
  - **融合产物（`fusedFrom`，`methodOf` 返回 `unknown`）**：**`18` 枚**（含现役池 **`7/21`**：`EH-F65`、`EL24-50`、`AP4V-80`、`HF68-50`、`M4U-55`、`GMS-78`、`ARM-D1F50`）
  - **含 `privCritic` 的 PPO-v2**：**`50+` 枚**（含池内 `BT-AR15-S30`、`SW-HP12-P1`、`MN-A6-U1S55`、`PU-LEW-CR17`、`FS-CS7-MT2`、`KD-CAN4`、`TN-PRO3`、`MT-CM6-BT1`、`FS-TR-BT3`、`ECO-F15-P4`）
  - **含 `pfsp` 的 PPO**：**`11` 枚**
  - **不含 `privCritic` 的 PPO（`zpen` / `eff2p` / `base`）**：约 `26` 枚（含池内 `ARM-BEAM-V4`、`ARM-Z0P38-V8`、`MR-HL-R1`、`CSDG-H1`）
  - **窗口掩码 / `supfit` 蒸馏中间体**：**`4` 枚**

### 2. 为什么全堆进了 `fam=22`（代码根因）
检查 [`family-classifier.mjs`](../../champion-map/pipeline/family-classifier.mjs#L12-L41) 与 `pool-batch-swap.mjs` / `measure-point.mjs`：
1. `methodOf()` **不认融合包**：`pack-fuse.mjs` 产出的包没有 `meta.solver`，返回 `unknown`，导致 `add-point` 强制要求显式 `--fam=`，换池时习惯性沿用母本/被替包的 `fam=22`。
2. `regimeOf()` **不区分 `privCritic`、`lrDecay=cosine`、高熵轻锚（`entW≥0.02 + anchorKlW≤0.005`）以及两段式 `winmask → PPO`**：只要带上 `holoPen / minePen / wastePen / n2≥50` 就统归 `ppo-eff2p`；而 `classifyFamily()` 的 `tiers[0]` 又优先匹配 `parent` 所在家族（`FAMILY_DISTANCE_MAX = 0.32` 很宽松），于是凡是从 `fam=22` 衍生出来的子代都会被磁吸回 `fam=22`。
3. 换池/地图上的视觉后果：在 `champion-map/index.html` 的「按训练方法家族着色」视图里，现役池 21/24 都是同一种颜色（家族 22），**看不出 `privCritic`、`holo/mine` 压制、两段式窗口蒸馏、同盆融合等真正代际差异**。

### 3. 建议：要不要拆？怎么拆最划算？
**结论：现在有价值拆，但不建议一次性强拆全部 109 枚旧包；推荐走「方案 B（前瞻轻拆 + 修分类器）」**，供 Kimi 和用户拍板：

| 方案 | 做法 | 优点 | 成本 / 风险 |
|---|---|---|---|
| **A. 不拆（维持 `fam=22`）** | 仅在 `fam_label` 或文档里说明 `fam=22` 是 12-25 起的统一演进主干 | 零改动、零回归 | 地图家族配色几乎全同色，失去"看图辨配方代际"的信息量 |
| **B. 轻拆（推荐）** | **1)** 保持 `fam=22` 给既有单段 PPO-v2 正则续训包（不动大批老行）；**2)** 修 `family-classifier.mjs`：`methodOf()` 识别 `fusedFrom` 为 `fuse`、`regimeOf()` 细分 `ppo-priv` / `ppo-win2stage`；**3)** 从现在起**只对新范式开新家族**（如 **`fam=24`：同盆融合/多亲线**、`fam=25`：**窗口掩码蒸馏→两段式 PPO**，以及可选 **`fam=26`：`privCritic` 续训**），现役池里明确属于新范式的少量代表（如 7 枚融合包 + `ECO-F15-P4`）走 [`reclassify-family.mjs`](../../champion-map/pipeline/reclassify-family.mjs) 迁入 | 立刻恢复地图配色辨识度；改动面小且可逆；不破坏历史谱系一致性 | 需同步 `registry.tsv` / `lineage.tsv`（`viewer.mjs` 与 `D234` 要求单源且无冲突 `famLabel`），跑 `rebuild-map` + `meta-repo` + `ship-pool` |
| **C. 全面回溯重分类（暂不推荐）** | 按 `meta` 规则把 109 枚全重切为 `ppo-base` / `ppo-priv` / `ppo-pfsp` / `ppo-eff2p` / `ppo-zpen` / `supfit` / `fuse` | 最学术整齐 | 改动 109 行跨多批历史记录，容易与早期 `fam=17/19/20/21` 边界打架，且对冲刺 `60/60` 零直接帮助 |

> **建议节奏**：先冲完最后 2 格（`miniT` + `mine` → `60/60`），或与下一批新包入池**同笔**做方案 B；若 Kimi 认为现在就值得先给融合包（`18` 枚，含池内 `7` 枚）和两段式窗口包独立开 `fam=24/25`，只需一条 `reclassify-family.mjs` 计划表即可干净完成。

---

## 四、Kimi 审阅批注（2027-01-01 17:55 追加；上文正文保留 Gemini 原文未改）

正文上方数据与 `v2.4.50` 池态已复核（`OK 58 / 未达标 2 格（欠 4 票）`、`invited=0`、`pool-add --audit bad=[]`、`meta-repo/meta-lint/ship-pool` 全绿）。`supfit-gd` 两个修复（`mapPackGot` 保留 `bead`、`adamFit` 在 `_win` 子集上选 best checkpoint）均为真修复——后者也解释了昨夜窗口掩码初测中正确守锚步被全集 `tr.ll` 挤掉的现象。以下是对第二节冲刺计划与第三节家族方案的复核修正：

1. **主 B 轴 `arR6` 缺漏已补齐（本批提交）**：`ARM-D1F50`、`ECO-F15-P4` 及 `ECO-F15` 原不在 13:17 快照，`arR6` 为空；现已补测至 `1283/1283` 在盘 active 全齐（`--allow-partial` 未用），重跑 `install-arena6-b-axis` + `build-unified` + `rebuild-map`（106 PASS / 0 FAIL）。实测 6 种子 `ARM-D1F50 arR6=49.80 (rShort 59.15 / rLong 40.84)`、`ECO-F15-P4 arR6=76.03`。**注意**：因 `rulers.tsv` current 切到 `b-arena6-page-1214`，`unified.tsv` 旧列 `arR` 现也等于 6 种子均值（与 `arR6` 同值），不再是单种子 `s82200`。
2. **`hard` 满额紧票清单漏了 `firestorm 3/3`**：`firestorm`（`RULER.kind='none'`，看 `coverage>0`）持有者为 `BT-AR15-S30, CSDG-H1, FS-TR-BT3`（刚好 3/3 零冗余）。正文称 `CSDG-H1`「只需守住独票 mirror」不准确——`whatif` 实测单退 `CSDG-H1` 会同时翻掉 `hard:mirror`（1→0）和 `hard:firestorm`（3→2）两格 OK（`ΔOK=-2`）。
3. **`HF68-50` 负担与 `HF-CAN-P2` 路线实测**：`HF68-50` 不持有 `cannon`；它持有 `laserEye / taunt / transfer` 三张刚好 3/3 的满额票（单退 `ΔOK=-3`）。实测现产物 `HF-CAN-P2`：`miniT 66@0.561 PASS`、`taunt 49@85.7 PASS`、`transfer 101@68.3 PASS`，唯一 FAIL 的是 `laserEye`（2 手）。`miniT 1→2` 虽不涨 `OK`（仍 `ΔOK=0`），但 `whatif` 在 `ΔOK=0` 时 `exit 0`，⑦b `--fail-on-drop` 卡 `ΔOK<0 || Δshort>0`——`miniT 1→2` 使全池欠票 `short 4→3`（`Δshort=-1`）⇒ **只要把 `HF-CAN-P2` 的 `laserEye` 恢复 PASS 且不丢 `miniT/taunt/transfer`，1 换 1 替 `HF68-50` 就能过 ④c 与 ⑦b（无需换锚或多换多）**。`HF-MT-D1` 现产物 `transfer`（2 手）与 `miniT`（0.07）均 FAIL，不宜作首选。非锚槽位中现产物唯一 `ΔOK=0` 的换法是退钉定锚 `MN-A6-U1S55`（不建议为这步动锚）。
4. **贴线读数的测量噪声量级（定训练裕度用）**：
   - `MN-A6-U1S55` `mine` 实为 `19 触发 / 77 布雷 = 24.675%`，二项 SE **`±4.91pt`**（95% CI 15.3%–34.1%），离 25% 仅 **0.06 SE**（换锚前 `fx-pool1231a` 下为 27.8% PASS）。
   - `HF68-50` `miniT` 为 `96 分 / 340 手 = 0.2824`（单次得分 2/1/0），均值 SE **`±0.0277`**（95% CI 0.228–0.337），离 0.3 仅 **0.65 SE**。
   - 建议训练目标留裕度（`mine ≥ 32%`、`miniT ≥ 0.40`）以防 ④c 预扫描随机翻票；不建议为摇 mine 0.3pt 再换锚（会重摇 5 个零冗余 3/3 格）。另：`minePen` 罚的是「自覆盖已武装雷 + 过期未爆雷」；`v2.4.47` `GMS-78` 的完整 mine 配方是「`0.78×G2D-MP1 + 0.22×P14-SW1` 融合起点 + 去 `ring` + `minePen=0.40` + 主动/被动混合对手池」。昨夜 Kimi 的 2 seed `minePen` 负结果漏了去 `ring`/混合对手池/融合起点，**不能作为该完整配方已死的证据**。
5. **克隆近邻与锁定位**：`JSD<0.02` 为 `0` 对，但 `<0.05` 已 11 对，最紧为 `GMS-78↔AP4V-80 (0.0225)` 与同带 `CSDG-H1↔MN-A6-U1S55 (0.0227)`。`GMS-78` 同时独扛 `miniT` 与 `mine` 的唯一有效票（另扛 `bigT/tank/cannon` 三张 OK 票），在别处长出替代前不可动。
6. **`fam` 方案 B 落地修正（同意瘦身轻拆、延后到与入池同笔或收官后）**：
   - `fam=23` 已占用（16 枚），`24/25/26` 号空闲；图内已有 `fam=7 融合与续训` 与 `fam=21 PPO-base·续训与融合`，新融合族标签需与旧族区分。
   - 改 `methodOf` 认 `fusedFrom` 为 `'fuse'` 时，必须同笔更新 `FAMILY_METHODS` 与 `methodLabel()`（否则 `reclassify-family --method` 拒绝 `'fuse'`，且未知 regime 的 `methodLabel` 回退成小写 `'ppo'`，在 `method-label` 层 `label.includes(lbl)` 大小写敏感匹配失败）。`probe-family-classifier.mjs` 的 `unknown-method` 测试用例是 `{parents:['A','B']}` 而非 `fusedFrom`，不会被该改动撞红。
   - **砍掉 `fam=26 privCritic` 拆法**：`privCritic=1` 自 `v2.4.35` 起已是基线；且 `buildFamilyProfiles` 用当前 `regimeOf` 现算历史包 `regime`，给 `regimeOf` 加 `ppo-priv` 会把历史 50+ 枚包的 regime 一并改写、改变自动归族 `tiers[0] sameRegime` 的磁吸行为。只拆 `fusedFrom` 融合与 `winKeys` 窗口两段式两类高区分范式。
   - `reclassify-family --plan --write` 只写 `registry.tsv` 与 `page/lineage.tsv`，之后须同步 lineage（`node champion-map/lineage.mjs`）+ `rebuild-map`/`build-unified` 并过 `ship-pool`（`⑫f` 对账 `lineage.fam` 与 `registry.fam`）。
7. **版本号规则（用户 2027-01-01 17:49 令）**：只有全覆盖（`60/60`）达成才升 **`v2.5.0`**；未达成前一律保持 **`v2.4.x`**。
