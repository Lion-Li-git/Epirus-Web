# 2026-12-13 晚班训练实验复盘：`Z0-P38-REFLECT` 标志解耦续训（`Z0-P38-ZPEN` 入池）与 `V2-MINI-CAN-ARM8` 8P 长程实验

> 日期：2026-12-13（`v2.3.16` ‖ `rulesFingerprint e5a3c84f` ‖ 无产品外挂启发）
> 归属：`docs/artifacts/Z0-P38-ZPEN.bak`（已入池替换 `Z0-P38-REFLECT`）；实验臂产物留 `scratch/arms/T1213-*.bak`（不入池 / 不提交）。

---

## 一、开臂前查账与切入点

按 `AGENTS.md` §15/§21，开臂前先对现役方法论与欠账结论排重：
- 不重开已证伪路线：`--teacher=oracleDef`（`FINDING-2026-12-12-p2-obs6-oracle-pr`）与 `--auxThreatW`（`FINDING-2026-12-12-p1`）；也不对零先验键强注。
- 血统核验（§16）：检查 `Z0-P27-A6PPO.bak` / `Z0-P28-S11PPO.bak` 均不过线上槽线（`A6PPO` `G4/G5` 不过，`S11PPO` `Geff=5.00` 缺 9 键），故不作续训母本。
- 优先主靶：
  1. **`Z0-P38-REFLECT`**（`soft` 档，2026-12-12 审计确认白防极高但第 2 回合缺反弹、`2P 95.00% / min 52.50%`、`8P multi` 偏弱、`Arena B=-38.7978pt / spread=85.8349pt`、`Stage-1` `miniT` 缺口）；
  2. **`V2-MINI-CAN-ARM8`**（`hard` 档，2026-12-12 审计仅有的纯 `8P long` 显著退化包）。

---

## 二、`Z0-P38-REFLECT` 五臂机制解耦实验（`seed=26121 · 4500 局 · workers=8`）

公共底盘：`--arena2=1 --arena2V=3 --poolOppFrac=0.30 --selfPlayFrac=0.20 --pfsp=1 --pfspTeamFrac=0.20 --payoffW=0.35 --anchorBuf=400 --anchorKlW=0.16 --wastePen=0.10 --unlock=laserEye,cannon@0.06 --isFix=1`，全线均已核验血统 `v=92, arch=S1o, params=19681`。

| 臂 | 关键差异开关 | `bagFix` | `2P` 考卷（avg / min / gateOk） | `promote --dry` | 真池配对 `s4242` 150g（vs `Z0-P38-REFLECT`：`2Pm/5Pm/8Pm \| 2Pl/5Pl/8Pl`） | 关键发现 |
|---|---|---|---|---|---|---|
| `T1213-P38-CTRL` | 基线（全 0） | `0` | `94.63% / 62.50% / ✅` | **PASS**（0 block） | `+4.03 / +7.48 / +7.57 \| -8.67 / +9.17 / +5.41` | `Stage-1` `union=19 self=18 js=0.0938 wr=44.8%`，`armor 22→10` |
| `T1213-P38-DEFCND` | `+placeW=0.35 +privCritic=1 +defCreditW=0.18 +zeroThreatDefPen=0.18` | `0` | `83.94% / 15.00% / ❌` | **BLOCK**（`E 62%>60%` · `F 2.3%<20%`） | `+4.05 / +5.48 / +17.05±8.24 \| -5.37 / +3.00 / +1.53` | `8P-multi` 从 `28.2→45.2`，但 `defCreditW=0.18` 把无敌方威胁的 `proto` 推到 `10%`，`2P/E/F` 崩盘 |
| `T1213-P38-BAGFIX` | 同 `DEFCND` + `--bagFix=1`（从 `bagFix=0` 母本半途切换） | `1` | — | — | 较 `DEFCND`：`8Pm -10.95±7.10 \| 5Pl -9.06±6.73 \| 8Pl -9.78±7.12` | **`bagFix=0→1` 不得半途热切**：改变 `selfSeq`/`beadAfford` 表征导致多人桌全面掉点 |
| `T1213-P38-PLACE` | `+placeW=0.35 +privCritic=1`（无防惩罚/加分） | `0` | `97.13% / 50.00% / ❌`（`mix=50%`） | — | `+2.01 / +8.39 / +6.48 \| -2.67 / +7.00 / +2.99` | `placeW+privCritic` 稳定拉高 `5P/8P`，但缺白防惩罚时 `2P mix` 刚好卡线不过 |
| **`T1213-P38-ZPEN`**（**已入池：`Z0-P38-ZPEN`**） | `+placeW=0.35 +privCritic=1 +zeroThreatDefPen=0.12`（不加 `defCreditW`） | `0` | **`97.63% / 65.00% / ✅`** | **PASS**（0 block） | **`+8.05 / +3.40 / +1.25 \| +4.03 / +1.83 / +0.86`**（**6/6 全正**） | 解耦成功：去 `defCreditW` 后白防与多人名次同步修复 |

### `Z0-P38-ZPEN` 全套独立复核数据
1. **第二批独立真池配对（`probe-seat-np`, `seed=4243`, `200g/格`）**：
   - `2P-multi 35.18→39.20 (+4.02±6.22)`、`5P-multi 28.68→32.61 (+3.93±5.46)`、`8P-multi 33.00→33.00 (0±3.97)`
   - `2P-long 28.00→34.00 (+6.00±8.75)`、`5P-long 48.12→47.49 (-0.63±5.15)`、`8P-long 53.82→56.57 (+2.74±5.21)`
   - 空防率 `ep0Def` 较母本大幅下降（`s4242`）：`2Pm 7.2→2.3%`、`5Pm 15.6→15.3%`、`8Pm 17.9→15.7%`、`2Pl 36.7→28.0%`、`5Pl 31.7→21.3%`、`8Pl 35.1→28.6%`。
2. **`promote-champion --dry` & `eval-5p 40 5 77000`（1400 局）**：
   - `promote --dry` **0 block**：`A` 1st=`36.5%` / 5P place=`61.6%`、`E 19%`、`F 含反弹 20.9%（主动 16.0%）`、`G(multi)=8.67 / G(long)=7.90 / G_eff=8.56`（`reflect 21.0%`）、`G4/G5` PASS（`G5 0%`）。
   - `eval-5p`：`1st 33.1%→36.5%`、`严胜 31.3%→35.3%`、`top2 58.5%→62.7%`、`top3 79.9%→83.3%`、`含深经济Δ -3.9pt→+4.1pt`；牌型从偏纯八卦阵（`10.6%→7.1%`）扩展至枪（`7.6%→9.2%`）、激光眼（`6.7%→7.4%`）、金刚盾（`2.3%→2.6%`）与藤甲（`1.1%`）。
3. **Arena 6-seed（`arena-noise-floor`）**：
   - 中位 **`-11.5711 pt`**（母本 `-38.7978 pt`，**+27.23 pt**）、6-seed 极差 **`37.251 pt`**（母本 `85.8349 pt`，噪声砍半以上），逐 seed：`[-12.6161, -10.5262, -38.0423, -3.8962, -14.0870, -0.7913]`。
4. **`90210/90211` 人席与 `Stage-1/2`**：
   - 人席 `seatKill = 0`（`multi` `[21.5,8.5,0,14.5,13,21.5]` / `[24.5,6.5,0,12.5,17.5,24.5]`，`long` `[28.5,13.5,0,12,9.5,28.5]` / `[34,6.5,0,11,12.5,34]`）。
   - `Stage-1`：并集 `20/30`（自对局 `17`）、`换招JS=0.1069`、`winRate=45.3%`（母本 `21/19, js=0.0781, wr=39.2%`）；`Stage-2` 强度 `24 技（消融 11）`；入池替换 `Z0-P38-REFLECT` 带来 **`miniT 5→6 (+1)`**、`taunt 11→10 (-1，远高于红线 5)`、其余全部零倒退，蓄能/天火闭环维持 `11 / 7`。
5. **全图指标与新版难度阶梯（`measure-point` + `probe-diff-ladder`）**：
   - `a-multi` `h2=82.77 h3=48.96 h5=29.46 h8=17.27`；`a-long` `h2=72.85 h3=44.44 h5=24.32 h8=15.68`；`ruler` `H=35.1, S=2.19`；`mixedfix` `MxC=0.1367, MxCL=-0.0351`。
   - 替换后 27 枚池 `probe-diff-ladder`（`seed=77000 × 1500 局/档`）：`5P multi` `6.5% / 15.4% / 27.3%`（`+8.93±1.13pt 7.9σ` / `+11.87±1.46pt 8.1σ`）、`5P long` `9.5% / 17.1% / 30.0%`（`+7.53±1.24pt 6.1σ` / `+12.93±1.57pt 8.2σ`）、`2P` `39.7% / 41.5% / 48.4%`（`+1.73±1.74pt 1.0σ` / `+6.93±1.74pt 4.0σ`），`humanAnchor 30.0%` 逐位不变。

---

## 三、`V2-MINI-CAN-ARM8` 两臂实验与拒绝入池结论（D-47）

| 臂 | 关键配方 | `2P` 考卷 | `promote --dry` | 真池配对 `s4242` 150g（vs `ARM8`） | 拒入原因 |
|---|---|---|---|---|---|
| `T1213-ARM8-P8L` | `games=4500, placeW=0.35, privCritic=1, defCreditW=0.12, zeroThreatDefPen=0.14, ecoMix=0.30, seed=26122` | `99.13% / 82.50% / ✅` | **PASS**（0 block） | `8Pm +2.11 \| 8Pl +3.43 \| 5Pl +1.01`；但 `2Pm -6.04 \| 5Pm -5.03 \| 2Pl -8.67` | **`90210/90211` 人席 `seatKill=4`**（`全程刷反弹` / `攒钱+反弹` 均 ≥20%），且 `Stage-1` `tank 1→0` |
| `T1213-ARM8-P8L2` | `games=5500, anchorKlW=0.22, placeW=0.35, privCritic=1, arenaShapes=...,8:long@2` | `98.37% / 72.50% / ✅` | — | `2Pm 0 \| 5Pm -5.44 \| 8Pm +2.32 \| 2Pl -5.33 \| 5Pl +0.34 \| 8Pl +0.10` | 短程仍掉 `5.3–5.4pt`、长程增益过薄，未超越母本综合表现 |

---

## 四、可复用工程与方法论结论

1. **`measure-point` 全链路已打通 `1213` 纪元**：补齐 `champion-map/data/page/promote.tsv` 第 428 行缺列与 `champion-map/data/rulers.tsv` 的 `a-v2coop-exam-1213` 参考尺，新包入库与行为签名 `merge-behavior-sigs.mjs` + 分版投影 `rebuild-version-projections.mjs` 可无缝跑通。
2. **`placeW=0.35 + privCritic=1 + zeroThreatDefPen=0.12` 是“高白防 + 偏弱多人席”的有效解耦配方**，不附加 `defCreditW` 即可避免被动 `proto` 膨胀，同时压低无威胁空防与提升 2P/5P/8P 全格名次。
3. **`--bagFix=1` 不可用于 `bagFix=0` 既有权重续训**，仅适用于新冷启或重构蒸馏链。
4. **`hard` 档极强成员（如 `ARM8`）加 `--defCreditW` 极易触发人席反伤漏洞**，后续修 `ARM8` 的 `8P long` 需改用无 `defCreditW` 的名次塑造或纯长程配对混合。
