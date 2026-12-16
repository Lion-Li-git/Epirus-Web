# PLAN — 2026-12-16 通宵班：补齐 `3P` 区分度与高地外多风格化训练计划（接手用 · 供千问执行）

> **状态**：规划留档（只读落盘，交接给通宵班执行）。
> **基线**：本地 `main @ f893dcfe`（`v2.3.21`，`rulesFingerprint=c25e7c6f`、`fixtureKey=fx-pool1215b`、池 `27` 枚 `hard 13 / soft 14`、`epirus266`）。
>
> **铁律与用户边界（执行前必读）**：
> 1. **优先级（用户 12-16 16:15 明确裁定）**：**稀有技能有效率与覆盖 > 2P/3P 区分度 > 5P 留基本强度**（5P 略变软可接受，不许把稀有技能洗空或退化）。
> 2. **血统与对照**：仅允许 `v:92 / arch:S1o / hid2=64 (19,681p)`；第一枚产物落盘即验血统（`training/README.md` §六）；同一规则不重复已证伪路线（`AGENTS.md §15`）。
> 3. **家族号控制（用户 12-16 16:37 裁定）**：近期所有 `holoPen/minePen/2pft` 与本轮探索统一归 **`Fam 28`**（必要时传 `measure-point --fam=28`），不再多拆新家族。
> 4. **`§155` 与闭环账**：换人优先“一替一”维持 `N=27`（避免 `N=28` 把 `round(N/5)` 从 `5` 抬到 `6` 挤破 `mine=5` 地板）；不丢全池唯一 `rod` 位（`V2-E3B-F60-PPO`）或天火闭环票。

---

## 一、`v2.3.21` 现况诊断（为什么 `2P` 拉开了而 `3P` 偏紧）

### 1. 现役难度阶梯对比（`seed=77000 × 1500g · pool=1 · pairs=1`）
| 阶梯 | 困难 (`lv:hard`) | 普通 (`lv:regular`) | 简单 (`lv:sparring`) | 困难→普通 | 普通→简单 | 来源 |
|---|---:|---:|---:|---|---|---|
| `pool:2p` | `37.8%` | `44.0%` | `52.5%` | `+6.20±1.73pt (3.6σ)` | `+8.47±1.77pt (4.8σ)` | [diff-ladder-claims.mjs](../../tools/diff-ladder-claims.mjs) |
| **`pool:3p multi`**（现测） | `30.8%` | `41.1%` | `45.0%` | `+10.27±1.71pt (6.0σ)` | **`+3.93±1.80pt (2.2σ)` 偏紧** | 12-16 22:38 实测 |
| **`pool:3p long`**（现测） | `31.7%` | `43.1%` | `48.3%` | `+11.33±1.72pt (6.6σ)` | `+5.27±1.82pt (2.9σ)` | 12-16 22:38 实测 |
| `pool:multi` (`n=5`) | `7.3%` | `16.7%` | `25.9%` | `+9.40±1.17pt (8.0σ)` | `+9.20±1.50pt (6.1σ)` | [diff-ladder-claims.mjs](../../tools/diff-ladder-claims.mjs) |
| `pool:long` (`n=5`) | `9.7%` | `18.9%` | `33.5%` | `+9.13±1.26pt (7.2σ)` | `+14.60±1.54pt (9.5σ)` | [diff-ladder-claims.mjs](../../tools/diff-ladder-claims.mjs) |

### 2. `3P` 偏紧与结构短板的根因（[display.tsv](../../champion-map/data/display.tsv) + [pool-behavior-distance.mjs](../../tools/pool-behavior-distance.mjs)）
- **带均值（`v2.3.21`）**：
  - `hard (13)`：`P2=0.716 / P2R=0.368 / C2R=0.542` ｜ **`P3=0.415 / P3R=0.231 / C3R=0.323 / P3L=0.401`** ｜ `P5=0.238`
  - `soft (14)`：`P2=0.701 / P2R=0.245 / C2R=0.473` ｜ **`P3=0.352 / P3R=0.154 / C3R=0.253 / P3L=0.344`** ｜ `P5=0.176`
- **三处卡点**：
  1. `v2.3.21` 对调把 **`V2-FS-CLEAN`（`P3=0.565, P3R=0.240, C3R=0.403, P5=0.340`——`soft` 第一且高于整个 `hard` 均值）** 换进了 `soft`，把 `V2-COMBO2P-ARM-PPO`（`C3R=0.201`）与 `LEW64-SOFT-KIT`（`C3R=0.231`）换进了 `hard`，直接压窄了 `3P` 普通↔简单档差（`multi` 仅 `2.2σ`）；
  2. `hard` 内部几枚 `3P` 明显拖后腿：`COMBO5K-MULTI-PPO`（**`C3R=0.182, P3=0.251, P5=0.078`** 全 `hard` 最弱）、`V2-COMBO2P-ARM-PPO`（`C3R=0.201`）、`LEW64-SOFT-KIT`（`C3R=0.231`）、`PGW64-ECO3`（**`C3R=0.244, P3R=0.092, P2=0.541`**）、`DIV-H6-P2`（`C3R=0.271`）、`TAR9W64-FIX`（`C3R=0.277, P2=0.488`）；
  3. `V2-E3B-F60-PPO` 移出 `hard` 后，`hard` 的 `cannon` 覆盖 `3→2`；同时池内仍有 `4` 对 JSD `<0.04` 紧贴对：`COMBO5K-MULTI-PPO ↔ V2-E3B-F60-PPO (0.0265)`、`P12a2-TANK-2P ↔ PGW64-ECO3 (0.0269)`、`V2-COMBO2P-ARM-PPO ↔ V2-COMBO5K-P2 (0.0325)`、`DIV-LES-P2 ↔ LEW64-SOFT-KIT (0.0350)`。

---

## 二、白天 3 批实验总结的方法规则（通宵班直接复用）

1. **桌形必须显式给 `3:multi` 配额，同时留 `5:long` 反弹墙护栏**：
   推荐 `--arenaShapes=2:multi@3,3:multi@4,5:multi@1,5:long@2`（或 `@3,@4,@2,@1`）。`3P` 是 `1v2` 残局节奏，不能只用 `2P+5P` 顺带覆盖；保留 `5:long@2` 专门防今天 `STYL-E3B-P2` 发生的「`long` 4 席反弹墙穿透归零」阻断。
2. **用 `--pfsp=1 --pfspTeamFrac=0.25` + 加权 `gunfocus / reflectspam` 从训练端治人席与反弹墙**：
   今天 `STYL-MX8CN-P2` 过齐 `promote --dry` 且真出高地（`JSD=0.1304`），仅因人席 `只枪压制 46–47%` 触发 `seatKill=3`；直接在 `arenaPool` 加重 `gunfocus / reflectspam / human:rule / mix` 并开 `pfspTeamFrac` 练 4 席齐刷对抗即可消除该盲区。
3. **Anchor KL 按目标分级**：
   * 原地保技能/修人席漏洞：`--anchorKlW=0.04–0.08 --klCand=0.01–0.02`；
   * 刻意拉开 JSD 拆同质对：`--anchorKlW=0.015–0.025 --klCand=0.003–0.008`（不要降到 `≤0.005`，白天实测 `0.003` 易把 `2P` 考卷基准拉漂）；
   * 真正高地外新坐标优先从 `STYL-MX8CN-P2` / `STYL-TZPUR-FAIL1` 等非高地基底续训，而非从高地包硬锁 KL 微调（后者 JSD 仅移 `0.004–0.009`）。
4. **先 1 分钟快筛，再喂重型体检**：
   1) [promote-champion2p.mjs](../../tools/promote-champion2p.mjs) `--games=40 --json`（20/20 全 `>50%`）＋ `probe-diff-ladder --pool=0 --n=2,3 --tiers=lv:hard --games=1200`；
   2) [pool-skill-report.mjs](../../tools/pool-skill-report.mjs) `--stage=1 --candidate=...` + [pool-behavior-distance.mjs](../../tools/pool-behavior-distance.mjs) `--candidate=...` 核对**核心稀有技能覆盖/effectiveRate/闭环不倒退 + JSD 距离**；
   3) 全绿的胜出者再跑 `promote-champion.mjs --dry`（约 4 分钟，先盯紧反弹墙穿透命中 `>0` 与 `G4/G5`）和 `probe-human-seat`（`90210/90211`，约 6 分钟）。

---

## 三、通宵班三线执行队列（目标：换入 `1–2` 枚高 `3P` + 异构包进 `hard`）

### 线 1（最高优先）：`STYL-MX8CN-P2` 补人席抗压 → 顶替 `hard` 的 `PGW64-ECO3`
- **起点**：[`docs/artifacts/STYL-MX8CN-P2.bak`](../artifacts/STYL-MX8CN-P2.bak)（已过 `promote --dry`、`5P place 62.4%`、`G4<=25.3% / G5<=19%`、反弹墙 `12.65/局`、`2P 考卷 97.50%`、高地外 `ALL(0.51,-0.19)` / `JSD=0.1304`、`cannon cov=28 eff=1.006 cl=0.922` / `jinshield` / `sword`）。
- **配方建议（开 `2–3` 粒 seed）**：
  * `--up=docs/artifacts/STYL-MX8CN-P2.bak --games=3600 --batch=96 --lr=0.00008 --workers=8`
  * `--anchorBuf=360 --anchorKlW=0.04 --klCand=0.01 --pfsp=1 --pfspTeamFrac=0.25`
  * `--arenaShapes=2:multi@3,3:multi@4,5:multi@2,5:long@1`
  * `arenaPool`：20 基准 + `human:rule`×3 + `human:legacy` + 重配 `gunfocus`、`reflectspam`、`mix`、`beadburst`、`guardgun` + 4 强池包
  * `--payoffW=0.42 --wastePen=0.16 --placeW=0.20 --privCritic=1 --zeroThreatDefPen=0.10 --shapeKey=cannon:0.20,jinshield:0.15,sword:0.08 --seqOutV2=1 --isFix=1`
- **过线标准与换入收益**：
  * `2P 考卷` 全过、`90210/90211` `seatKill=0`（重点压低 `只枪压制 46–47%` / `全程刷反弹` / `自适应` 到 `≤25%`）、`3P` 明显强于 `PGW64-ECO3 (C3R=0.244)`、`cannon/jinshield/sword` 覆盖与有效率不降。
  * **顶 `PGW64-ECO3` 收益**：① 修 `PGW64` `2P/3P` 弱项；② 拆掉 `P12a2-TANK-2P ↔ PGW64-ECO3 (JSD=0.0269)`；③ 替 `hard` 补回 `v2.3.21` 掉的 **`cannon` 覆盖（`2→3`）**；④ `§155` 配额安全（`tank 16→15 / taunt 11→10`，珠闭环 `11→10 ≥ 7`）。

### 线 2（次高优先）：`E3B / COMBO5K` 穿甲保底重训 → 顶替 `hard` 的 `COMBO5K-MULTI-PPO`
- **目标对象**：`COMBO5K-MULTI-PPO` 目前是 `hard` 里 **`3P`（`C3R=0.182`）与 `5P`（`P5=0.078`）双垫底**，且与 `V2-E3B-F60-PPO` 贴成 `JSD=0.0265`。
- **注意避坑**：**不要从 `STYL-E3B-P2.bak` 续训**（该件在 `long` 反弹墙穿透命中 `=0`）。从 [`docs/artifacts/V2-E3B-F60-PPO.bak`](../artifacts/V2-E3B-F60-PPO.bak) 或 [`docs/artifacts/COMBO5K-MULTI-PPO.bak`](../artifacts/COMBO5K-MULTI-PPO.bak) 起步。
- **配方建议（开 `2–3` 粒 seed）**：
  * `--games=4800 --batch=96 --lr=0.00012 --anchorBuf=360 --anchorKlW=0.02 --klCand=0.005 --pfsp=1 --pfspTeamFrac=0.20`
  * `--arenaShapes=2:multi@3,3:multi@4,5:multi@1,5:long@2`（`arenaPool` 加重 `reflectspam`、`beadburst`、`mix`、`human:rule`）
  * `--payoffW=0.42 --wastePen=0.12 --placeW=0.18 --privCritic=1 --shapeKey=snipe:0.12,sword:0.08,armor:0.20,proto:0.14,cannon:0.16,transfer:0.08,taunt:0.06,rod:0.25 --seqOutV2=1 --isFix=1`
- **过线标准与收益**：过 `2P 考卷`、`promote --dry`（必须过 `long` 反弹墙命中 `>0` 与 `G4/G5`）、`90210/90211` `0杀`，`C3R` 从 `0.182` 明显抬升，同时接住 `armor / proto / transfer / taunt / cannon`（及若从 `E3B` 起步可顺带把 `rod` 拿回 `hard`）并拆开 `0.0265` 重复对。

### 线 3（机动双保险）：`V2-FS-CLEAN` 补 `2P` 回 `hard` 或 `STYL-TZPUR-FAIL1` 补 `2P` 考卷
- **开关条件**：若线 1 + 线 2 入 `hard` 后重测 `pool:3p` 的 `普通↔简单` 仍低于 `3.0σ`，优先对现置 `soft` 的 **`V2-FS-CLEAN`（`P3=0.565, C3R=0.403, P5=0.340, 珠闭环 0.87, 天火闭环 1.00`）** 跑一轮轻量 `2P+3P` 微调（参照 `DIV-LES-P2`：`--anchorKlW=0.07 --klCand=0.02`, `--arenaShapes=2:multi@5,3:multi@3,5:long@2`, `--shapeKey=firestorm:0.12,laserEye:0.15,railgun:0.10,curse#landed:0.08`），把 2P 人类胜率从 `52.77%` 压到 `≤25%` 后换回 `hard`（将 `V2-COMBO2P-ARM-PPO` 调回 `soft`），同时拉宽 `2P / 3P / 5P` 三尺。
- **高地外风格增量储备**：若有算力余量，可用 [`docs/artifacts/STYL-TZPUR-FAIL1.bak`](../artifacts/STYL-TZPUR-FAIL1.bak)（已处高地外 `ALL(0.58,-0.38)`、`laserEye 88 / railgun 26 / 珠闭环 0.805`、`5P_human 7.2%`）针对其 2P 考卷弱项（`aggro/balanced/breakdef/combocounter/tankline/heavyfire`）加权续训，试探能否破 `2P 考卷` 成新外岛成员。

---

## 四、入池与收敛验收清单（`AGENTS.md §20`）

1. 候选在 `docs/artifacts/` 落盘并 `git add -f`；**不越权对 `seatKill>0` 或 `promote` 被阻断件用 `--invite` / `--force` 硬入池**。
2. `measure-point.mjs --fam=28 --bake`（确保不新增 `Fam 29+`）。
3. `pool-add`（带 `--replace=<旧id> --seat=pool-seat-90210.tsv,pool-seat-90211.tsv --arena=6`）+ `--retire=<旧id>`（旧 raw 按 `§24` 进仓外隔离区）。
4. `pool-skill-report.mjs --stage=1/2 --pack=<新id>` + `--bake`，核对 `§155` 十项配额与珠/天火闭环数无倒退。
5. `build-pool-bundle.mjs --split --ver=epirus267`（同步更新 `index.html` 与 `.github/workflows/pages.yml`）。
6. 重测并更新 [diff-ladder-claims.mjs](../../tools/diff-ladder-claims.mjs)（`pool:2p`、`pool:multi`、`pool:long` 1500g），并在交接与 `CHANGELOG` 附带实测 **`pool:3p (n=3 multi/long)`** 阶梯对照。
7. 最终编辑后跑 `node tools/gate-all.mjs --auto`（动 `index.html` 时需观察到 `np 170/170` 整轮 + `spec` + `smoke` + `battle` + `map` 全绿），写入 `CHANGELOG.md` / `README.md` / `LIVE-LINES.md` 后提交推送。
