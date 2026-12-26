# HANDOFF — 2026-12-26 晨间交接（通宵班收口）

> 交接时间：`2026-12-26 04:55+08:00`（原定窗 `2026-12-25 23:25 → 2026-12-26 07:00+08:00`，全部目标提前收口）  
> 对应报告：[`FINDING-2026-12-26-overnight-exploration.md`](FINDING-2026-12-26-overnight-exploration.md) ｜ 计划：[`PLAN-2026-12-25-overnight.md`](PLAN-2026-12-25-overnight.md)  
> 旋钮真源：[`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)（`node training/knobs.mjs --check`：**全集 38 / 在用 36 / 暗键 0**）

---

## 一、现役线上态（`v2.4.21` / `epirus300`）

| 维度 | 现值 |
|---|---|
| Git 里程碑 | `a1eb609d`（`v2.4.19`） → `95fac319`（`v2.4.20`） → `fbd5304c`（`v2.4.21`） + 本轮 8 枚代表节点入图收口 |
| 规则指纹 / 夹具 | `rulesFingerprint = 7da4f9a6` ｜ `fixtureKey = fx-pool1226a`（真包锚 `ARM-PRO2-V2,CS8-HUMANX4B,V3-CMBS,V3-D1221-CMN2,V3-AR13F`，144 格/包） |
| 冠军池 | **26 枚（`hard 13 / soft 13`）**，`poolSig = be4de421ce28`，**`invited = 0`**，**`26/26 seatKill = 0`**，`pool-add --audit bad=[]` |
| `floor` 分布 | `hard`: **`37.67–113.29`（中位 `74.46`）** ｜ `soft`: **`-33.98–57.91`（中位 `19.95`）**（`D1H1F-S30H = 113.29` 创全池新高） |
| 技能覆盖 | `OK 43 / 缺口 34`（`hard OK 20 / short 20`；`soft OK 23 / short 14`），**`hard:transfer 4/13 OK`** |
| 难度阶梯 | `diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1226a`）：**16/16 正序分离且 `≥8.11σ`（`8.11σ–29.84σ`）** |
| 分片与页面 | `js/pool-packs/` 26 分片（`8633 KB`）、`rebuild-map` **`105 PASS / 0 FAIL`**、`skill-report.html` 4 级同源 `有用/会用/全部` |

### 本夜 `hard` 带五连原地升级（全无 `ARM-` 前缀，全走 `pool-batch-swap`）

1. **`V3-AR2 → ECO-S55Z[hard]`**（`v2.4.19`, `fam=28`）：`bigT 47.8→52.8%`、`miniT 0.309→0.349`、`railgun 76.3→85.5%`、`2P 98.75%/80.63%`、`floor 78.37`。
2. **`V3-DIV-LES-P2 → P4C-S65-P1[hard]`**（`v2.4.19`, `fam=28`）：**`hard:transfer 3→4/4 OK`（`146@75.3%`）**、少而精 `laserEye 28@50%`、`dE/dB=0/0`、`u=21/30`、`2P 96.38%/66.25%`、`floor 49.82`。
3. **`V3-AR15F → AR15F-V9[hard]`**（`v2.4.20`, `fam=28`）：关闭 `beadSpendW` + `γ=0.985 + privCritic=1`，补平历史债 **`breakdef 2.5%`（`2P 97.75%/73.75%`）**、`dE/dB 353/2→287/0`、保全部 6 票、`floor 39.76→54.59`。
4. **`V3-D1H1F → D1H1F-S30H[hard]`**（`v2.4.20`, `fam=28`）：`0.30·V3-D1H1F + 0.70·D1H1F-M35-P1` 同盆地融合，`wr 70.7→74.2%`、`dE 28→0`、`tank 76.6→83.0%`、`sword 60.1→67.7%`、`drain 31@51.6%`、`proto 78@32.1%`、人席 24/28 格 `0.0%`、**`floor 113.29` 全池新高**。
5. **`ARM-TR21225-P3 → FS-TR-P1[hard]`**（`v2.4.21`, `fam=28`）：`shapeKey=firestorm:0.20, lamExp=0.55`，`wr 52.6→55.6%`、**`dE 127→39 (-69%)`**、`firestorm 19→23`、`railgun 80.7→89.9%`、`tank 75.1→78.6%`、**`2P 98.75%/86.25%`（`beadburst 48.8→95.0%`）**、珠经济与天火双闭环、`floor 47.84→51.12`。

---

## 二、新建家族与入图代表节点（`champion-map`）

- **新家族 `fam=29`**：「v7 跨线软蒸馏 · 特权 Critic 长折扣 PPO-v2（12-26）」（按用户口径区分训练范式，不按母本连线编号）。
- **本夜已跟踪并入图的探索/对照代表**（全部位于 `docs/artifacts/`，退役 `skill-report` raw 均已按 `AGENTS §24` 隔离至 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-26-retire\`）：
  - `v2.4.19` 批次：`V7B5-S45` (`fam=29`)、`V7B5-MP45` (`fam=29`)、`T8V3-SP50D` (`fam=28`)、`CN-MARM-S15` (`fam=28`)；
  - 晨间收口批次（8 枚）：`V7B5-PPO-P3` (`fam=29`)、`V7LDM-PPO-P2` (`fam=29`)、`V7LDM-PURE-P1` (`fam=29`)、`T8V3-R2B` (`fam=28`)、`PR-LEW-SD-P3` (`fam=28`)、`PR-LEW-SD2-P3` (`fam=28`)、`EXP-HL-DUAL` (`fam=28`)、`CS10-P1` (`fam=23`)。

---

## 三、现存缺口与建议下一班优先级

> 现役 `SHORT` 清单：`hard:sword 8/9 | hard:bigT 3/7 | hard:holo 1/4 | hard:laserEye 2/4 | hard:firestorm 3/4 | hard:cannon 2/4 | hard:mine 1/4 | hard:miniT 2/4 | hard:taunt 3/4 | hard:purify 0/1 | soft:railgun 5/7 | soft:holo 1/4 | soft:mine 1/4 | soft:miniT 1/4 | soft:purify 0/1 | soft:dualGun 0/1 | soft:mirror 0/1`。

1. **【P0 · 量具升级】拆分 `holo` 评测为「脚本桌 vs 真包锚桌」**：本夜实证 `V7B5` 线在 `fx-pool1225a → fx-pool1226a` 上 `holo` 从 `+165.1%` 跌至 `-73.1%`，而 `V3-D1221-HP12` 稳守 `+123.8% → +133.3%`。拆列可防止把锚包依赖误当成通用时机能力（`AGENTS §8` 新尺新列族）。
2. **【P1 · 突破 `soft:purify 0→1/1 OK`】优先替 `V3-DUAL2[soft]`（不是 `V3-DIV-LEW-P1`！）**：加时冲刺证实替 `V3-DIV-LEW-P1` 会丢 `soft:bigT` 第 7 票（`ΔOK=-1`），而 **`V3-DUAL2 → PR-LEW-SD2-P4/S65/T3[soft]` 的 `whatif` 为 `ΔOK = +0`**（同时 `soft:purify 0→1`、`soft:railgun 5→6`、`soft:tank 8→9`）。目前 `P3`（`G 4.18/5.12`, `场A 16.5%`）与 `P4`（`G 2.58/3.85`, `场A 21.3%`, `2P 97.31%`）呈完美互补，只需把 `guardgun` 保护带上并收敛 `G(multi)≥3` + `场A≥20%` 即可过硬门入池。
   - **另注口径分歧（待统一，`AGENTS §4`）**：`tools/pool-skill-coverage.mjs:39` 把 `T4` 门槛写死为 `1`，而 `tools/pool-swap-whatif.mjs:33,40` 用 `ceil(n/10)`（`n=13` 时得 `2`）。
3. **【P1 · `hard:taunt 3→4/4 OK` / `hard:sword 8→9/9 OK`】**：`ECO-S55Z` 线的 `TN-ECO-P3` 已证明去掉 `unlock`、降 `anchorKlW=0.035` 可达 `taunt 17@94.1%`（差 3 手），若从 `TN-ECO-P3` 用更高权重同盆地融合或 `defend` 锚保护稳住 `taunt` 即可翻绿；`ARM-PRO2-V2`（锚包）`sword` `975@48.8%` 距 `50%` 仅 `1.2pt`，`V3-D1221-HP12` `sword` `1430@45.9%` 距 `50%` `4.1pt`。
4. **【P2 · 激光眼策略转向】**：依 `FINDING §五` 结论，不再投入单包狂刷 `laserEye`；后续若要补 `hard:laserEye 2→4/4`，应在 2–3 张多技能载体上按「少而精时机触发（`20–60` 手/144 局）」轻铺开（参考 `ARM-HL-S435` 的 `28@55.4%` 与 `P4C-S65-P1` 的 `28@50.0%`）。
5. **【禁碰红线提醒】**：继续严禁抬高 `CHARGE_MIN_EP` 或开启 **`--penDeadElec`**（`ppo-worker.mjs:695` 会在 `ep<3` 罚 `charge#elec`）；严禁对 `V3-AR15F` 类高电珠旧包盲开 `beadSpendW`；`selftest3` 仅作训练启动预检（`AGENTS §32–33`）。

---

## 四、关键回退与核查点

- 本夜 `pool-batch-swap` 均自留 `git stash create` 回退点；上一个大里程碑前快照 `5d4553e7816676df578ad4671a29372449b29632`（pre-`v2.4.19`）。
- 隔离退役区：`D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-26-retire\champion-map\data\skill-report\`（含 `V3-AR2.json`、`V3-DIV-LES-P2.json`、`V3-AR15F.json`、`V3-D1H1F.json`、`ARM-TR21225-P3.json`）。
- 临时训练产物均在未跟踪的 `scratch/arms/` 下，仓内工作树干净。

---

## 五、晨间加赛收口（06:49–07:31 · 地雷专训 `v2.4.22` + CI 修复 `58e9ccd7`）

- **CI 修复（`58e9ccd7`，Actions `51860480064` 绿）**：[`tools/gates/probe-instruments.mjs`](../../tools/gates/probe-instruments.mjs) `D233` 兼容 `pack-soup.mjs` `"path"` 字段并跳过未入库的 `scratch/` 临时父粒。
- **地雷专训上线 `v2.4.22`（`V3-D1M1F → MN-AR13-H60[soft]`，`poolSig=7e4f34fe000e`）**：
  - 根因定位：`V3-AR13F`（`44.8%/1.93`）与盘上未入池强母本 **`V3-AR13`（`54.7%/2.28`）** 只在 `8:multi/5:multi` 进攻桌埋雷；`V3-D1M1F`（`3.1%/0.03`）总在 `wall/ringspam/deepsaver` 等不打它的桌埋雷导致 83/96 过期。
  - 从 `V3-AR13` 续训 `MN-AR13-P1/P3/P4` 并同盆地融合 `0.40·P3 + 0.60·P4` 得 **`MN-AR13-H60`**（`fam=28`）：`mine 29@41.4%(1.76伤/颗, 59×)`（**`soft:mine 1→2/4`**）、`miniT 87@0.690`（**`soft:miniT 1→2/4`**）、`cannon 1097@63.0%`（**`soft:cannon 4→5/4`**）、`holo 35@0.0%`（无损接棒 `soft:holo 1/4`）、`dE/B 46/0→3/0`、`2P 98.75%/78.75%`（`reflectmix 13.8→100%`）、`promote rc=0`（`G 6.31/7.32`）、人席 20/28 格 `0.0%`、`floor 31.49`（极差 `18.40pt`）、`缺口 34→32`、`diff-ladder 16/16 ≥8.61σ`。
  - 隔离退役：`V3-D1M1F.json` 已移至 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-26-retire\champion-map\data\skill-report\`。

---

## 六、强带地雷冲刺收口（09:23–10:06 · `v2.4.23` · `hard:mine 1→2/4`）

- **上线 `v2.4.23`（`ARM-CMB9101-V4 → MN-CM6-P11[hard]`，`poolSig=fedd1bf9ec8b`，`epirus302`）**：
  - 血统：`V2-CMINE-ARM6-PPO`（`bagFix=0`, `MN=113@19.6%(0.52)`）→ `MN-CM6-P1/P2`（`P2: 226@23.9%(0.73), RG=76@100%, BT=40@54%, 2P=98.41%`）→ `P9`（`bagFix=1`, `minePen=0.35`, `payoffW=0.06`, 混合被动+进攻池，`138@31.9%(0.89), RG=19`）→ **`MN-CM6-P11`**（`minePen=0.40, payoffW=0.06, shapeKey=railgun:0.08, ecoMix=0.32`）：`wr=44.3%`、**`mine 72@29.2%(0.82伤/颗, eff=54.6%)`（`hard:mine 1→2/4`）**、**`railgun 29@100.0%`**、`cannon 1179@64.9%`、`sword 1708@77.2%`、`tank 85@80.0%`、`ring 41.2%/3.19/ch97`；`80g 2P PASS 95.78%/48.75%`（1 落后格，`reflectmix=97.5%`）；`promote --dry rc=0`（`G 6.27/7.96`, `座极差 4.3pt`, `G4/G5 0.3%/1.3%`, `场A 43.4%`, `场B 100%`, `防质量 8.1%`）；人席 `16/28` 格 `0.0%`、最差 `17.5%`（`seatKill=0`）；`floor` 中位 `20.75`（极差 `23.28pt`；低于退役 `ARM-CMB9101-V4` 的 `81.54`）。
  - 关键教训：① `bagFix=0→1` 跨代需足量 LR（`lr=8e-5` 令 `reflectmix=0%`，`1.5e-4` 恢复 `100%`）；② `--shapeKey=mine:0.15` 造成纯施放刷分（`858–1641` 手，`6.7–9.8%`）；③ 仅靠进攻对手池即使去 `shapeKey` + 开 `minePen=0.12–0.18` 仍会“零 EP 彩票盲铺”（`521–1153` 手，`6.6–8.3%`），必须补回 `wall/deepsaver/baguaspam/ringspam/cursestorm` 被动对手池并配 `minePen=0.25–0.40, payoffW=0.06–0.08` 才能把 `triggerRate` 拉到 `28.6–31.9%`；④ 跨盆地 soup（`SC40/SC55/S6C50/SC50M`）与稀释 soup（`SP1011` `RG=17`）均淘汰。
  - 终态：`OK 43 / 缺口 31`（`Δshort=-1`），`hard`/`soft` `floor` 中位 `59.24` vs `19.95`（`hard 20.75–113.29` / `soft -33.98–57.91`），`audit-register-coverage` 全绿、`check-canonical-seat 26/26` 全过、`pool-add --audit bad=[]`、`rebuild-map 105 PASS / 0 FAIL`（`1219` 行）、`diff-ladder 16/16 ≥4.90σ`（`4.90σ–21.90σ`）。
  - 隔离退役：`ARM-CMB9101-V4.json` 已移至 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-26-retire\champion-map\data\skill-report\`。

---

## 七、血统补链修复与地雷同盆地分析（10:40–11:06）

- **地雷包拥挤分析（下次去同质化依据）**：现池全部 4 枚地雷包同祖 `PFSP-C1-CANMINE (fam=22)`，19,681p 权重极近（`MN-AR13-H60 ↔ V3-AR13F`: `L2=0.57, cos=1.000, d3=0.040` 全池 #1 近；`MN-CM6-P11 ↔ MN-AR13-H60/V3-AR13F`: `L2=2.53/2.36, cos=1.000` 全池 #3/#5；对比 `V3-CMBS`: `L2=85.90, cos=-0.005`）。下次补地雷必须从异盆地（`CS8/CS10/V3-CMBS` 或新 `RGMN` 线）重新长出独立盆地，不再在 `PFSP-C1-CANMINE` 子孙里微移。
- **血统修复（仅改图数据，不动池）**：
  - 补入 5 枚断链中间包（`unified.tsv 1219→1224` 行）：`V3-P4C`、`P4C-P1`、`P4C-P2`、`P4C-S65`（`soup`: `P4C-P1+P4C-P2`）与 `V7B5-SD-S1`。
  - 修正 `registry.tsv` 8 条父边：`V7B5-SD-S1 → B5-05-71`、`V7LDM-PPO-P2 → Ldemo`、`V7LDM-PURE-P1 → Ldemo` 统一改标 `parentSrc=distill-v3`；`P4C-S65-P1 → P4C-S65`；`V7B5-PPO-P3 → V7B5-SD-S1`；`V7B5-S45 → V7B5-PPO-P3`；`V7B5-MP45 → V7B5-PPO-P3 + V7B5-S45 (soup)`。
  - **13:30 已补齐收口**：剩余 10 枚（`V7B5-PPO-P1/P2/P4/P5/P6/M1/M2`、`V7LDM-SD-S1/PPO-P1/PURE-SD`）均已测量入图（`unified.tsv 1224→1234` 行），`P4C / V7B5 / V7LDM` 三条支线 100% 闭环；还原 `P4C-S65-P1` 等 `META.ts` 修复 CI `D233`；核验 16 位哈希一致后将 `OBS6-SHAPEDIST..OBS6B2` 6 条 `seedpack` 虚线升格为 `hash` 实线（全库 `seedpack` `17→9`）。



