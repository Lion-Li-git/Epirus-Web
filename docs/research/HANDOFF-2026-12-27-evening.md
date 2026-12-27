# 2026-12-27 晚间交接（P0 基础设施 + P1 网页训练场升级 + 双线 11 臂实测止损）

> **当前时间**：`2026-12-27 19:40 +08:00`
> **池版本**：已升至 **`v2.4.31` / `epirus310` / `fx-pool1227b` / `poolSig=ce3a6cb43dd9` / `rulesFingerprint=7da4f9a6`**（**26 枚 = `hard 13 / soft 13`，`invited=0`，零 `--invite`、零强推，`OK 49 / 缺口 23`**）。
> **旋钮配置**：引用 [training/TRAINING-KNOBS.md](../../training/TRAINING-KNOBS.md)（本文件不复抄 env 表）。
> **相关前序**：[HANDOFF-2026-12-27-morning.md](HANDOFF-2026-12-27-morning.md) · [AGENTS.md](../../AGENTS.md)

---

## 一、本轮已落地代码改动（P0 基础设施 + P1 产品升级）

1. **复合人席机器人单一真源注册（`AGENTS.md §4`）**：
   - [js/train/bots.js](../../js/train/bots.js)：新增并导出 `pickDeepSaverReflect` 与 `pickHeavyFireReflect`（逻辑与原 `tools/audit-lib.mjs` 匿名闭包逐字一致；未改动 `DIFF_TIERS` / `STYLES` / `MIX_POOL`）。
   - [tools/audit-lib.mjs](../../tools/audit-lib.mjs)：`humanPrototypes(B)` 改为直接引用 `B.pickDeepSaverReflect` 与 `B.pickHeavyFireReflect`。
   - [training/server/opp-pool.mjs](../../training/server/opp-pool.mjs)：在 `OPP_SPECS` **数组最尾部**追加 `deepsaver_reflect` 与 `heavyfire_reflect`（len=41，前 9 项 `OPP_DEFAULT` 不变）。
2. **`holoSplit` 拆分统计（脚本桌 vs 真包锚桌）**：
   - [tools/pool-skill-report.mjs](../../tools/pool-skill-report.mjs)：`stage1()` 新增 `holoSplit: { script, real }`（不改既有 `perCast.holo` 结构），并在日志行输出 `holo(script=u@net% / real=u@net%)`（已修复初稿 `o.uses` → `o.use` 字段名）。
3. **门禁路由收口**：
   - [tools/gate-surface.mjs](../../tools/gate-surface.mjs)：将 `champion-map/trends.html` 纳入 `ship` 面（`auditSurfaceRouting` 实测 `violations: 0 []`）。
4. **P1 网页训练场与本地 2.0 训练服务升级**：
   - [index.html](../../index.html)：修正 line 42 注释（`全人数共用统一冠军池`）；`#tr-up` 下拉列表的 8 个旧 `bagFix=undefined` 起点全部替换为现役 `v3 / bagFix=1 / seqOutV2=1` 代表包（`CN-CS8-GS3` 默认、`SW-HP12-P1`、`MN-A6-U1S55`、`PR-D1H-S65`、`TN-PRO2-P2`、`MR-HL-R1`、`ARM-EFF3-V6`、`V3-W2R4`）。
   - [js/ui/ui.js](../../js/ui/ui.js)：兜底 `up` 路径从 `PGW64-ECO3.bak` 切至 `CN-CS8-GS3.bak`。
   - [training/server/train-server.mjs](../../training/server/train-server.mjs)：`DEFAULT_UP` 切至 `CN-CS8-GS3.bak`；`mode === 'ppo'` 分支接通现代 PPO 默认参（`privCritic=1` / `criticHid=128` / `gamma=0.985` / `isFix=1` / `anchorKlW=0.05`，均支持 query 参数覆写）。
5. **测试夹具同步**：
   - [tools/audit-lib-selftest.mjs](../../tools/audit-lib-selftest.mjs)：mock `B` 补入 `pickDeepSaverReflect` / `pickHeavyFireReflect`（`humanPrototypes` 7/7 通过；其后原有 `locate pg-train dmgW block` 断言为历史遗留，未动）。

---

## 二、P0 双线训练实测全账（11 臂，`scratch/arms/`）

> 参考带内均值上限（`pool-seat-90210/90211.tsv`，`mean + 20pt`）：
> - **`soft`**：`multi 攒钱+反弹 < 25.8/26.3`、`multi 重火力+反弹 < 36.0/35.3`、`long 攒钱+反弹 < 28.0/27.9`、`long 重火力+反弹 < 38.4/37.8`（去除 `V3-DIV-LEW-P1` 后 `soft multi 重火力+反弹` 上限为 **`31.42 / 30.33`**）
> - **`hard`**：`multi 攒钱+反弹 < 20.6/20.5`、`multi 重火力+反弹 < 30.0/30.1`、`long 攒钱+反弹 < 29.0/28.0`、`long 重火力+反弹 < 28.7/28.0`

| 臂 | 起点 | 核心配方变化 | 2P (`80g`) | `whatif` / 关键指标 | 人席 (`90210 / 90211`) | `promote --dry` | 结论 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `PU-LEW-CR1` | `PU-LEW-M4` | 复合池 + `privCritic=1, γ=0.985, unlock=purify@0.12` | `90.88%` **BLOCK** (3 落后) | **`ΔOK=+1`**, `purify=42@100%`, `bigT=1039@78.3%`, `railgun=465@92.9%` | **13/14 绿**（仅 `multi 攒钱+反弹 22.0/32.5`） | FAIL 3 项（G4 8/8 极稳 `7.4%/10.5%`，差 `场A 17.7%`、`G5 31/42%`） | 高价值中间态 |
| `PU-LEW-CR2` | `PU-LEW-M2` | 同上 + `breakdef/guardspam/aggro` | `90.16%` **BLOCK** (6 落后, `guardgun=7.5%`) | `ΔOK=+1`, `u=17/30` | 未测 | 未测 | 弃 `M2` |
| `PU-LEW-CR3` | `PU-LEW-CR1` | `+dmgW=0.18` | `87.97%` **BLOCK** (5 落后) | `ΔOK=+1`, `u=17/30` | 未测 | 未测 | 证伪 `dmgW` |
| `PU-LEW-CR4` | `PU-LEW-CR1` | `+dmgW=0.24, lr=4.5e-5` | `88.72%` **BLOCK** (5 落后) | `ΔOK=+1`, `u=16/30` | 未测 | 未测 | 证伪 `dmgW` |
| **`PU-LEW-CR5`** | **`PU-LEW-R4`** | **零 `dmgW`, `pierceW=0.10, clearW=0.35`, 复合池** | **`90.00% PASS`** (2 落后, 0 结构零) | **`ΔOK=+1`**, `u=19/30`, **`purify=47@97.9%`**, `bigT=686@82.1%`, `railgun=1205@86.5%`, `sword=1519@61.2%` | **13/14 绿**（`multi 攒钱+反弹 8.5/6.5`, `long 攒钱+反弹 1.5/1.0`, `long 重火力+反弹 31.5/28.5`; 仅 `multi 重火力+反弹 43.0/47.5`） | **`EXIT=0` 零阻断**（G4 8/8 `4.3%/9.1%`, G5 `1%/4%`, `G=4.90/7.30`, `墙 10.05`, `场A 22.6%`, `场B 3.94`, `珠闭环 85.1%`） | **距全过仅 1 格 (`+12~17pt`)** |
| `PU-LEW-CR6` | `PU-LEW-CR1` | 零 `dmgW`, `pierceW=0.12, clearW=0.40` | `81.78%` **BLOCK** (10 落后) | `ΔOK=+0`（掉 `soft:curse`） | 未测 | 未测 | 淘汰 |
| `PU-LEW-CR7` | `PU-LEW-CR5` | `heavyfire_reflect×8, lr=2.5e-5`（删了 `aggro/balanced/tankline`） | `76.78%` **BLOCK** (9 落后) | 未测 | 已取消 | 未测 | 2P 失守 |
| `PU-LEW-CR8` | `PU-LEW-CR5` | `heavyfire_reflect×8, lr=3.5e-5, games=3200` | `73.37%` **BLOCK** (9 落后) | 未测 | 未测 | 未测 | 2P 失守 |
| `BT-ECO-CR1` | `BT-ECO-P12` | `privCritic=1, γ=0.985, defTax=0.05` + 复合池 | `96.56% PASS` (1 落后) | `ΔOK=+0`（`bigT 4→5/7`, `miniT 3→2/4`） | `multi 重火力+反弹` 由 `~86%` 降至 `59.0/49.5%`, `攒钱+反弹 38.0/41.0%` | FAIL 3 项（G4 `激光剑 94%`/`珠爆发 64.3%`, G5 `multi 54%`） | 弃 `P12` 线 |
| `BT-ECO-CR2` | `BT-ECO-P12` | `γ=0.96, anchorKlW=0.08, clearW=0.30, defTax=0` | `96.19% PASS` (1 落后) | `ΔOK=+0`（`bigT 4→5/7`, `miniT 3→2/4`） | `multi 31.5/34.0 & 52.5/51.5`, `long 攒钱+反弹 55.5/55.5` | 未测 | 弃 `P12` 线 |
| `BT-ECO-CR3` | `ECO-S55Z` | 零 `shapeKey`, 纯 `payoffW=0.14 + wastePen=0.10` | `91.94% PASS` (2 落后) | `ΔOK=+0`（未拉动 `bigT`, `miniT 3→2/4`） | 未测 | 未测 | 止损 `BT-ECO` |

### 关键实证发现
1. **注册复合人席机器人立竿见影**：把 `deepsaver_reflect` 与 `heavyfire_reflect` 放进 `arenaPool` 后，`PU-LEW` 线的 `multi 攒钱+反弹 / 重火力+反弹` 从 **`+47 / +54~73`** 暴降至 **`CR1: 22–32.5 / 18.5–26.5`** 与 **`CR5: 6.5–8.5 / 43.0–47.5`**；`BT-ECO` 线的 `multi 重火力+反弹` 也从 **`~86%`** 降至 **`~50%`**。
2. **`dmgW` 与无 2P 护甲的对手池会瞬间打崩 2P**：
   - `PU-LEW-CR3/CR4`（加 `dmgW=0.18/0.24`）把 `wall/balanced/beadburst` 压塌至 `88%`；
   - `PU-LEW-CR7/CR8`（`heavyfire_reflect×8` 但移除了 `aggro/balanced/tankline/wall`）把 2P 压塌至 `73–77%`。
3. **`holoSplit` 实测有效**：
   - `BT-ECO-CR3`：`holo(script=21@-57.1% / real=38@-59.2%)`（双侧均负，并非锚包偏移）。
   - `BT-ECO-CR2`：`holo(script=9@-100% / real=2@-50%)`。
   - `PU-LEW-CR5`：`holo(script=0@- / real=1@-100%)`。

---

## 三、未动项的约束账（为何不盲动分带/克隆对）

- **`MR-HL-R1[soft]`（floor 91.4）与 `MT-CM6-S65[hard]`（floor 19.6）**：`MR-HL-R1` 目前是 **`soft:mirror`（1/1）与 `soft:dualGun`（1/1）唯一有效票**，直接迁入 `hard` 会令 `soft` 侧 `ΔOK = -2`。需等 `soft` 补出第二枚 `mirror/dualGun` 载体后再考虑调带。
- **`MN-AR13-H60[soft]` ↔ `V3-AR13F[soft]`（`L2=0.567` 克隆对）**：`V3-AR13F` 是 `fixtures.tsv` 五枚钉定真包锚之一（`TN-PRO2-P2,CN-CS8-GS3,V3-CMBS,V3-D1221-CMN2,V3-AR13F`），退役它需同步 bump `fixtureKey` 并全池重扫；而替换 `MN-AR13-H60` 需确保不损失 `soft:mine` 票（现 `3/4`）。

---

## 四、后续收口记录：`v2.4.31`（`epirus310`）已达成并入池！

> **完成时间**：`2026-12-27 19:40 +08:00`
> **新池版本**：**`v2.4.31` / `epirus310` / `fx-pool1227b` / `poolSig=ce3a6cb43dd9` / `rulesFingerprint=7da4f9a6`**（`26 枚 = hard 13 / soft 13`，`invited=0`，**`OK 49 / 缺口 23`**）

### 续训收敛轨迹（`CR9–CR19` + `S1–S6`）
- `PU-LEW-S1`（`0.60*CR5 + 0.40*CR1`）拿到人席 `90210` 7/7 全绿（`15.5%/27.0%`），但 2P 落后 4 格（`89.06%`，源于 `CR1` 母体 `M4` 本身 2P 落后 4 格，而 `CR5` 母体 `R4` 为 `97.87%/0` 落后）。
- `CR9/CR10/CR12/CR13/CR14`（宽温度 `temp=0.40–0.44` 或带 `poolOppFrac`）在 2P 上均卡在 3–8 格落后；`CR11`（从 `R4`）与 `S4`（含 `R4`）2P PASS 但反弹人席升至 `56–64%`。
- `CR16`（从 `S1` 紧温度纯 2P 收口 `temp=0.32, poolOppFrac=0, selfPlayFrac=0, 2:multi@10,5:multi@2`）一举打穿 2P `94.19% PASS`（20/20 >50%）、`purify=54@100%`，但因 5P 饥饿导致人席 `44.5%` / `场A 18.2%`。
- **`PU-LEW-CR17`（🏆 终选入池）**：从 `S1` 保持紧温度纯 2P 护甲收口（`temp=0.32, anchorKlW=0.12, lr=2.5e-5, games=2000`），将 `arenaShapes` 调回平衡 **`2:multi@8,5:multi@6,5:long@2`**、`heavyfire_reflect×6`：
  - **Gate 1（2P 80g）**：**`PASS`**（`91.66%`，2 落后，0 结构零）。
  - **Gate 2（Stage-1 + `whatif`）**：**`ΔOK=+1`（`soft:purify 0→1/1 OK`）**，`purify=54@98.1%`、`railgun=685@91.1%`、`bigT=778@77.8%`、`sword=1871@54%`、`u=17/30`、`floor 8.40`（极差 `35.94pt`）。
  - **Gate 3（人席 90210 & 90211）**：**14/14 全绿**（`multi 17.5/18.5% & 19.5/23.0%`、`long 16.5/11.0% & 12.0/10.5%`，`seatKill=0`）。
  - **Gate 4（`promote --dry`）**：**`EXIT=0` 零阻断**（`G4 8/8: long 3.1%/9.3%, multi 4.6%/13.3%`、`G5 2%/3%`、`G=5.48/6.88`、`场A 23.3%`、`座位 7pt`、`墙 4.8/局`、`珠闭环 85.6%`）。
- **`pool-batch-swap` 全链通过**：`diff-ladder`（8 组 × 8 seed × 1000 局）**16/16 正序分离且 `≥5.19σ`（`5.19σ–23.24σ`）**，`LADDER_CLAIM` 已自动同步，退役 `V3-DIV-LEW-P1.json` 已隔离仓外。

### 下一班建议
1. **P2 特征升级（`obs7` 提案）**：针对现池共性短板（`holo` 11/14 负收益、`79.2%` 孤儿符、`29.5%` 过期电珠），按 `AGENTS §4/§8/§10` 提出最小增量 `obs7`（`rel.hasMySticker`、对手关键冷却摘要、整局滑窗画像、持珠次轮可执行性）。
2. **`hard` 剩余缺口**：`hard:purify 0/1`、`hard:cannon 1/4`、`hard:holo 1/4`、`hard:laserEye 2/4`、`hard:mine 2/4`、`hard:miniT 3/4`、`hard:bigT 4/7`。
3. **顺手修历史遗留**：`tools/audit-lib-selftest.mjs` 第 23 行 `locate pg-train dmgW block` 断言。
