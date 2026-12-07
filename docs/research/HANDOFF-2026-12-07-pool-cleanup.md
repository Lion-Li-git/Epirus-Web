# HANDOFF — 2026-12-07 池高浪费清理、图谱幸存者偏差修复与模拟人强化（v2.2.24）

- **完成时间**：2026-12-07 15:35 CST
- **前置交接**：[`docs/research/HANDOFF-2026-12-07-audit-fixes.md`](HANDOFF-2026-12-07-audit-fixes.md)

## 一、三项执行结果总览

1. **`champion-map` 修复 `fam=29` 幸存者偏差（新增 8 枚代表性非入池对照）**：
   - 机制失效（6 枚）：`Y1-beadSpend060`（5P 56.7% / 2P `beadburst 50%`）、`X-PGW64-D2-9502`（5P 55.2% / 2P `wall 12.5%`）、`P-DG-PG2-SOFT-A3-R9301`（`G 7.35/8.23` / 2P `87.00%`）、`V2-ECO3-MIR-PPO`（long 人席卡 `reflect 32% / farmer 30%`）、`V2-ECO3-MIR-POL`（剂量翻转至 `reflectspam 50%`）、`P0-COMBO-ARM-D4-9804`（5P 50.5% / 2P 98.75% / D5 前座位极差 24.1pt）。
   - 非灾难性轻量退化（2 枚）：`A4-V2-PGCN-P2-T30`（5P 28.1% / multi 人席 79.5% / 2P 97.75%）、`V2-CAN-MIR-PPO`（5P 37.6% / 2P 97.25%）。
   - 未放任何彻底崩坏件进图；算上新入池 3 枚，演化图全绿 `0 FAIL`。

2. **清理在册 3 枚高浪费离群包（Rule 20 完整链，§155 十项 0 倒退）**：
   - **`V2-ARMFS-CLEAN`（`soft`, `wid=f9326520`）→ 顶退 `V2-ARMFS-P2`**（原包 40+40g 得珠 22/花 6/过期 14，Stage-1 `exp=1095, fs=129/3412`）：新包花珠率 71.4%、天火闭环 100%、`2P 94.75% (min 60%)`、90210/90211 全格 ≤15.5%、`Stage-1 cannon +1`、`B=+11.98pt`。
   - **`V2-CMINE-CLEAN4`（`soft`, `wid=903a572d`）→ 顶退 `V2-CMINE-ARM6-PPO`**（原包 40+40g 得珠 23/花 3/过期 19，孤儿符 12/1）：新包 `Stage-1` 并集 `22/30`（`charge=0, curse=0, armor=18, tank=10, mine=9, cannon=103`）、`promote --dry` 花珠 66.7%、`G(multi)=6.61 / G(long)=8.75`、`G4 ≤ 44.7%`、`G5 ≤ 18%`、带内 `seatKill=0`、图谱 `S=1.89`。
   - **`V2-MINI-CAN-ARM8`（`hard`, `wid=3bda9393`）→ 顶退 `PGW64-FIRE-C3-PPO`**（原包 40+40g 孤儿符 103/0，Arena B `-1.8pt`）：新包经 `P18AW64-MINI-PPO → V2-MINI-CAN-PPO → ARM2..ARM8` 迭代解锁 `armor` 与对抗 `reflectspam/defend/tankline/beadburst` 后，80 局双模式 **`curse=0`、`long charge=0`、`multi charge 1/1 (100%)`**、`2P 98.00% (min 70.0%, 20/20 全 ≥70%)`、`Stage-1` 并集 `22/30`、`promote --dry` 全过（`G(multi)=7.83 / G(long)=5.70`, `G_role=4.96 7/8`, `G4 ≤ 19.7%`, `G5 ≤ 21%`）、90210/90211 `seatKill=0`、Arena B **`+44.73pt`**。
   - **最终 26 枚池（`hard 13 / soft 13`）§155 快照**：`tank=14, armor=13, proto=12, taunt=11 (+1), transfer=8, cannon=8 (+1), firestorm=7, mine=5, miniT=5, laserEye=5`；`fixtures.tsv`（`fx-pool1206c` top-5 窗口）未受影响。

3. **加强模拟人对照（`tools/human-pool.mjs:makeRuleHuman`）与全量 `8-seed` 阶梯实测**：
   - 修复字段错名：`me.rodTurns` → `me.rodGuard`、`me.mine` → `me.mineArmed`（`js/core/state.js`）。
   - 修复模式尺度：`3` 血 vs `5` 血按 `state.longMode` 与 `rules.drainHpMax(state)` 自适应收支阈值。
   - 补齐实战博弈逻辑：去掉 `ep < 3` 时仅因无来袭就拒按 `ji` 导致卡在 `1–2 ep` 买不起 `RING`/`BIG_T` 的死结，纳入 `RING`（`long` / 先手）雪球、高 `ep` 防死手 `MIRROR`、`PROT/ROD/TRANSFER` 优先保命以及 `1v1`（`opps.length === 1`）快节奏单挑分支。
   - **`8-seed` (`77000..77007`) 全量重测（`tools/diff-ladder-claims.mjs`, 量具 `scratch/ladder8c-agg.json`）**：
     - `pool:2p`（`1000g/档 × 8`）：困难 `35.7%` / 普通 `41.0%` / 简单 `46.5%`（`+5.33±2.12pt 2.5σ` / `+5.42±2.17pt 2.5σ`；跨粒 `5.8σ / 7.8σ`；`0/8` 负粒）。
     - `pool:multi`（`1500g/档 × 8`）：困难 `6.8%` / 普通 `14.6%` / 简单 `25.3%`（`+7.83±1.11pt 7.1σ` / `+10.73±1.44pt 7.4σ`；跨粒 `30.9σ / 15.2σ`；`0/8` 负粒）。
     - `pool:long`（`1500g/档 × 8`）：困难 `9.8%` / 普通 `16.6%` / 简单 `27.5%`（`+6.76±1.24pt 5.5σ` / `+10.89±1.50pt 7.3σ`；跨粒 `16.2σ / 26.6σ`；`0/8` 负粒）。

## 二、遗留观察（不阻断当前交付）

- `V2-MINI-CAN-ARM8` 与 `V2-CMINE-CLEAN4` 将多余的蓄能/贴符频率降到了近 0（80 局自对局 `0–1` 次），因此 `promote --dry` 中珠闭环分别记为 `0/0 (0%)`（不囤也不花）与 `2/3 (66.7%)`、`Stage-1` 天火不适用。后续如希望某硬/软包更积极利用 `charge → railgun` 链可再专门练经济型分支。
- `audit-lib-selftest.mjs` 的第 23 行（`pg-train dmgW` 定位字符串检查）为历史漂移（非本次改动引入）。
