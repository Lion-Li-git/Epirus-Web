# Waves 6–9 训练实验复盘与后续训练建议（2026-12-21）

> 覆盖区间：`v2.4.5`（Wave 6–7，24→26）→ `fx-pool1221c`（Stage 1 补 `cursestorm` / `bigtfocus`）→ `v2.4.6`（Wave 8–9，26→27，退 3 入 4，`hard 14 / soft 13`，`invited=1` 仅剩 `V3-COMBO5K-M` 1 枚）。
> 全部读数来自 `fx-pool1221b / c / d`（`rulesFingerprint=b49c0ee9`），池成员 `v:92 / obs6 / bagFix=1 / seqOutV2=1`。

---

## 一、四轮实验总账（21 枚训练臂 → 8 枚零例外通道入池）

| 批次 | 臂数 | 通过 `promote`+`2P`+`seatKill=0` 并入池 | 关键配方 | 验证的核心假设 |
| --- | --- | --- | --- | --- |
| Wave 6 | 6 | `V3-D1221-EFF3`、`V3-D1221-P4CH` | `W2` 配方（`crossFireW=0.20, zeroThreatDefPen=0.12`） | 同原件调优能补 `hard bigT` / `hard taunt` / `miniT` |
| Wave 7 | 3 | `V3-D1221-CS-DG`、`V3-D1221-CS-CMB` | `--arenaPool` 加 `cursestorm×2, bigtfocus` | 仅靠 ~1/17 环境占比不能让 `purify` 稳定涌现（`CS-LEW` 失败） |
| Wave 8 | 6 | `V3-D1221-HP12`、`V3-D1221-BEAM`（另 `RGMN` 备选过检） | 全部未入池独立 `v2` 血统 + `--holoPen=0.18`（HP12） | 换独立血统比续训旧姐妹件更能补盲区、替掉 `invited=1` |
| Wave 9 | 6 | `V3-MIN2`、`V3-PRO2` | 精简命名 + `--unlock=<key> --isFix=1` + 极端环境实验 | `--unlock+isFix=1` 显著保住/拉起稀有键；**无 `payoff/unlock` 时环境占比再高也学不出 `rod`/`purify`** |

---

## 二、六个经实测验证的训练规律

### 1. 「夹具给环境」是必要条件，但**不是**充分条件
- **评估侧立竿见影**：把 `cursestorm`、`bigtfocus` 补进 Stage 1（`fx-pool1221b → fx-pool1221c`，120→136 格）后，无需重训任何权重，`purify`（`V3-DIV-LEW-P1`）立刻从 `22.2%` 跳至 **`52.9%`（34 手，正式跨过 T4 门槛）**，`cannon` 有效率从 `1/1` 跳至 **`3/3`（6/6 全达标）**，`laserEye` `soft` `2→3`，`proto` `hard` `2→3`，`railgun` `soft` `3→4`。
- **训练侧证伪「只靠对手池占比」**：
  - `V3-ROD1` 将 `bigtfocus` 拉到 **40% 桌比例（6/15）** 且从已有 18 次 `rod` 出手的 `EFF3` 起训，结果 `rod` 反而滑落到 **`u=14, A=0, B中=0, 0%`**，还因为过拟合雷局导致 `G4/long` 被 `珠爆发` 打到 **`63.7%`（rc=6 淘汰）**。
  - `V3-PUR2` 将 `cursestorm` 拉到 4 席并开 `--ecoPreset=curseChaos`，但没有 `purify` 的 `payoffHits` / `--unlock`，结果 **`purify` 被完全洗成 `u=0`**（复现 `METHODOLOGY §148/§153` 遗忘墙）。
  - **结论**：代码核对证实 `training/proto2/ppo-worker.mjs` 里 **`rod` 与 `purify` 目前都不在 `UNLOCK_OPT` 与 `payoffHits` 支持列表中**。不补这两项机制支撑，靠堆 `bigtfocus` / `cursestorm` 比例只会伤泛化、学不出技能。

### 2. `--unlock=<key> --isFix=1` 是目前性价比最高的「稀有键保活/拉起」手段
- Wave 9 中：
  - `V3-MIN2`（`P18AW64-MINI-PPO`，`--unlock=miniT --unlockProb=0.06 --isFix=1`）→ `prom rc=0`、`G4 7.7%/8.7%`、`seatKill=0`、**`miniT=0.38` + `bigT=53.8` + `railgun=79.9` + `proto=47.2` + `drain=67.2`**（7 有效票，2P `98.66%/81.88%`）。
  - `V3-PRO2`（`PROTW64-ECO3-PPO`，`--unlock=proto --unlockProb=0.06 --isFix=1`）→ `prom rc=0`、6 粒噪声地板极差仅 **`7.73pt`**、**`holo=+9.1%`（`u=126`，净正！）** + `railgun=100` + `tank=81.6` + `drain=85.4`。
- **对比**：未开 `--unlock` 的 `V3-PUR2`、`V3-HKIT` 都在 5000 局内把原本稀有的 `purify`/`holo` 洗成 0。

### 3. `--holoPen` 剂量极敏感，印证 `METHODOLOGY §156`
- 对原本**用量小但极干净**的 `LEW64-SOFT-KIT`（`u=11, net=+518.2%, wDef=0`）施以轻剂量 `--holoPen=0.10`（`V3-HKIT`），结果 `holo` 直接被压成 `u=0`（宁可不用也不冒被罚风险）。
- 对原本**用量大、wDef 高**的 `HOLO-P12-s7` 施以 `--holoPen=0.18`（`V3-D1221-HP12`），保留了 `u=24` 并成功替代 `invited=1, seatKill=2` 的旧件，但净值仍为 `-18.8%`。
- 真正拿到 **`holo=+9.1% (u=126, wDef=51, sv=6)`** 的反而是**没加 `holoPen`、只靠 `unlock=proto` + `crossFireW=0.20` + `zeroThreatDefPen=0.12`** 的 `V3-PRO2`。
- **经验**：不要对低用量干净载体加 `holoPen`；要修 `holo` 净值，更该调的是 `opp` 威胁密度与辅助收益，而不是一味加惩罚。

### 4. 「血统不同」≠「行为分布远」
- 4N 牌面边际 JSD（`v2.4.6` 共 351 对）暴露出两对几乎重叠的组合：
  - `V3-MIN2 ↔ V3-Q1221-M4`：**`JSD=0.0039`**（母本分别是 `P18AW64-MINI-PPO` 和 `HL-P18HP-s7`，完全不同路径，但 `bagFix=1 + seqOutV2=1 + W2 配方` 把它们收敛到了极近的牌面分布）。
  - `V3-D1221-CMN2 ↔ V3-Q1221-M1B`：**`JSD=0.0061`**（跨带 `hard`/`soft`）。
- **结论**：以后筛候选不能只看「父本没在池」，必须在筛选脚本里直接算一遍**与现役池的 4N JSD 最近邻**，把「行为外岛」设为显式选优权重。

### 5. `probe-human-seat.mjs` 与 `zeroThreatDefPen` / `crossFireW` 的实操坑
- **工具坑**：`probe-human-seat.mjs` 只认 **`--packs=<bak>`**，传位置参数会静默回退测 `js/bundled-champion-3p.js`；批跑脚本务必校验输出头 `== <id>`。
- **人席稳定性**：本轮 4 枚入池新件全部做到 `2P 均值 > 98.6%`、`最差格 ≥ 78.75%`、`seatKill=0`；尤其 `V3-D1221-BEAM` 人席做到 `90210: m(18.5%/0%) l(0.5%/0%)`、`90211: m(11%/0%) l(0.5%/0%)`，`bead 96%` 与 `curse/firestorm 100%` 双闭环全绿。
- **`V3-COMBO5K-M` 牵连效应**：它是当前全池仅剩的 **`invited=1`（`1/27`）**，但此前预检退掉它会使 `V3-Q1221-W2` 人席从 `0→1`（依赖 `seat-rule` 同带相对基准的均值/阈值联动）；动它必须先补一枚新的 `soft` 强锚再预检。

### 6. `v2.4.6` 当前池面缺口清单（`fx-pool1221d`，`T1=10/9, T2=7/7, T3=4/4, T4=1/1`）
- **已达标 `OK`**：`ji`、`gun`、`snipe`（`14/14, 13/13`）、`guard/reflect/bagua`（覆盖 OK）、**`ring`（`7/14, 7/13`）**、**`drain`（`6/14, 4/13`）**、**`proto`（`4/14, 4/13`）**、`charge/curse/firestorm`、`armor/jinshield/shift`（覆盖 OK）。
- **只差 1 枚就全满（最高 ROI）**：
  - `T2 railgun`：`6/14, 6/13`（差 1/1）
  - `T2 tank`：`8/14, 6/13`（`soft` 差 1）
  - `T1 sword`：`11/14, 8/13`（`soft` 差 1）
  - `T3 laserEye`：`1/14, 3/13`（`soft` 差 1，`hard` 差 3）
  - `T3 cannon`：`2/14, 2/13`（差 2/2）
- **需要机制补洞（不改训练器很难靠堆局数解决）**：
  - `T4 rod`：`0/14, 0/13`（3+3 会用全 `modeB` 空置）
  - `T4 purify`：`hard 0/14`（`soft` 已有 `V3-DIV-LEW-P1 52.9%`）
  - `T4 dualGun`：`hard 0/14`（`CS-DG` 本轮在 `fx-pool1221d` 略降至 `49.1%`，差 `0.9pt` 过线！）、`soft 0/13`
  - `T4 mirror`：`soft 0/13`（`hard` 已有 `1/14`）
  - `T3 mine`：`1/14, 2/13`（`mine` 在 `V3-D1221-RGMN` 上 `u=218` 但触发率仅 `4.1%`，说明缺的是**引爆/落点时机奖励**而不是使用次数）

---

## 三、后续训练的具体行动建议（按优先级排序）

1. **【P0 · 训练器小手术】给 `rod` 和 `purify` 补上 `payoffHits` 与 `UNLOCK_OPT`（低成本、可逆）**
   - 在 `training/proto2/ppo-worker.mjs` 里新增两项精确、状态门控的激励：
     - `purify`：仅在 `me` **身上确有敌方符咒 / 禁用 / 待挑衅**时开放 `--unlock=purify`，按真实解控收益发 `payoffW`（严禁对空净化发奖，避免学会 `0咒` 空放）。
     - `rod`：仅在**至少一名对手 `ep >= 3`（可打小雷/电炮）且无 `rodGuard`** 时开放 `--unlock=rod`；**`modeA` 成功反噬时给高额 `payoffW`（例如 `1.2×`）**，`modeB` 空过期不给奖甚至轻微惩罚。
   - **配套验收**：按 `AGENTS.md §17` 先同 seed 开关对照证实默认路径逐位不变，再开 1 臂 `rod`、1 臂 `purify` 验证（不再盲堆 40% `bigtfocus`）。
2. **【P1 · 零改代码即可跑】补齐 `soft` 侧缺 1 枚的高 ROI 项 + `dualGun` / `mirror` / `cannon`**
   - 直接拿本轮已过完整 `promote` + `2P` + `seatKill` 备选件 **`V3-D1221-RGMN`** 核查 `shortR` 补 `railgun`/`ring`；或对 `V2-CAN-COMBO-PPO`（`V3-CAN2` 已有 `cannon=82.3, bigT=52.5, proto=53.8, u=23`，只挂在 `promote rc=6`）降 `anchorKlW` / 加 `entW=0.007` 重跑 1–2 粒 seed 修过 `rc=6`。
   - 对 `PFSP-B1-DUAL`（`V3-D1221-DUAL` 已有 `u=23`，5 有效票，`railgun=86.1`）同法修 `rc=6`，即可补 `soft dualGun` + 新 `PFSP-B1` 血统。
   - 对 `V2-CAN-MIR-PPO`（`V3-D1221-CMIR` 已有 `mirror=90.2, holo=+11.3, tank=82.9, taunt=98.1, u=22`，仅挂在「反弹墙 `0/局`」）加 `--pierceW=0.15`（专门奖穿盾/穿反弹伤害）修反弹墙，一枚即可同时补 `mirror`、`holo`、`cannon`、`taunt`！
3. **【P2 · 筛选流程升级】把「4N JSD 最近邻」和「`--packs=` 断言」写进筛选脚本**
   - 筛选候选时同步输出它与现役池的最小 4N JSD（优先保 `< 0.015` 以外的真·外岛件，如 `V3-D1221-T1B2`、`V3-D1221-P4CH`）。
   - `probe-human-seat` 封装函数强制校验 stdout 含 `== <packId>`，彻底杜绝静默测到默认包。
   - 继续沿用精简命名 `V3-<短代号>`（6–8 字符，无日期前缀），保持池规模在 `24–30` 内做「优胜劣汰」而非无上限扩池。
4. **【P3 · 清理最后 1 枚 `invited=1`】**
   - 待再入 1 枚新的 `soft` 强且稳定的自动成员后，用 `seatKillIndexBand` 预检确认替换 `V3-COMBO5K-M` 不会再把 `V3-Q1221-W2` 推到 `seatKill=1`，届时全池达成 **`0` 个 `invited=1` 例外成员**。
5. **【P4 · `mine` 与 `holo` 的口径与训练提醒】**
   - 不要继续对低用量干净包加 `holoPen`；`holo` 优先通过**多血统筛选 + `unlock=proto/transfer` 伴生**获取（如 `V3-PRO2`）。
   - `mine` 高用量低触发（`RGMN: u=218, trigger=4.1%`）需要查 `mine` 落点与对手行动频率，不要靠拉高 `mine` 数量刷覆盖。
