# PROPOSAL · 2026-12-03 · v2.2.5 后冠军池稀有技能覆盖与原型制御补缺方案

> 基于 `v2.2.5`（36 枚池：`hard 16 / soft 20`、`fixtures.tsv` `fx-pool1203b`）全池实测普查，分析为何**原型制御（`proto`）**在本次调整后从 `5` 枚回落到 `3` 枚，并给出后续不膨胀池容（维持 36 枚）、不抬高 `soft` 带难度的分批补覆盖路线图。实验前提与历史依据见 [docs/METHODOLOGY.md](../METHODOLOGY.md)（§153–154）与 [HANDOFF-2026-12-03-skill-coverage.md](HANDOFF-2026-12-03-skill-coverage.md)；旋钮边界见 [training/TRAINING-KNOBS.md](../../training/TRAINING-KNOBS.md)。

---

## 一、v2.2.5 全池实测基线（36 枚：`hard 16 / soft 20`）

Stage 1 全池平均胜率：`hard(16) = 52.19%`（v2.2.4 `51.98%`）‖ `soft(20) = 44.03%`（v2.2.4 `44.27%`）。按 `stage1.coverage >= 1`（括号为 `hard/soft` 分布与全池合计出手数 `totalUses`）统计：

| 类别 | 技能 | 当前包数 | hard / soft | 总出手数 | 参考目标 | 缺口 | 主要现役载体（格数/次数） |
|---|---|---:|---:|---:|---:|---:|---|
| 优先补齐 | **原型制御 `proto`** | **3** | 2 / 1 | 3,160 | **7** | **−4** | `TFW64-COMBO-PPO` `81(3041)`、`PROTO-X1-S600` `15(89)`、`PROTW64-ECO` `5(30)` |
| 优先补齐 | **过载炮 `cannon`** | **4** | 2 / 2 | 3,745 | **7** | **−3** | `PGW64-FIRE-C3-PPO` `109(3451)`、`PGCNW64-FIRE-C1-PPO` `16(139)`、`PG-CN` `15(142)`、`MT-TAC-B2K` `1(6)` |
| 优先补齐 | **藤甲 `armor`** | **6** | 1 / 5 | 11,417 | **10** | **−4** | `hard` 仅 `TAR9W64-FIX` `89(2261)`；`soft` 高度集中于 `TA-H1-S600` / `TA-S1` / `TK-TAC-C16`（各 `99–101`） |
| 优先补齐 | **坦克 `tank`** | **7** | 3 / 4 | 1,503 | **10** | **−3** | `TAR9W64-FIX` `42`、`PROTW64-ECO` `10`、`PGW64-ECO3` `5`；`soft` 为 3 枚 TA/TK 与 `TK-FIELD-H2` |
| 稳步补齐 | **雷击之枪 `miniT`** | **5** | 2 / 3 | 365 | **7** | **−2** | `TMW64-CHAIN-B2-PPO` `19(150)`、`JN-DR` `2(26)`、`MT-TAC-B2K` `4(36)`、`PGW64-FIRE-C3-PPO` `4(125)`、`TM-S5-a40` `3(25)` |
| 稳步补齐 | **挑衅 `taunt`** | **5** | 4 / 1 | 2,548 | **7** | **−2** | `TMW64-CHAIN-B2-PPO` `78`、`TFW64-COMBO-PPO` `70`、`TN-PPO-P2` `34`；`soft` 仅 `DR-R3E:1(3)` |
| 稳步补齐 | **转移伤害 `transfer`** | **5** | 2 / 3 | 1,404 | **7** | **−2** | `TFW64-COMBO-PPO` `51`、`TMW64-CHAIN-B2-PPO` `27`、`TF-DEWASTE-A1` `29`、`TM-S5-a40` `22`、`TF2-RD` `7` |
| 稳步补齐 | **地雷 `mine`** | **5** | 3 / 2 | 1,801 | **7** | **−2** | `PGCNW64-FIRE-C1-PPO` `36`、`DG-PG2-ECO-A6` `18`、`RGMNW64-MINE3-PPO` `14`、`RGMNW64-SOFT-KIT` `23`、`RGMN-SOFT-A1` `18` |
| 临近达标 | **激光眼 `laserEye`** | **6** | 3 / 3 | 7,593 | **7** | **−1** | `LEW64-BEAM-C2-PPO` `84`、`LEW64-SOFT-KIT` `59`、`FS2-LE26` `53`、`LES2-PPO-6K` `18`、`LES2W64-BEAM-C4-PPO` `17`、`FS-PPO-6K` `12` |
| 已达标/不追 | 天火 / 避雷针 | 9 / 7 | 4/5 · 3/4 | — | 7 / 不追 | 达标 | 保持现状即可 |
| 低性价比不追 | 双枪 / 净化 / 镜面 | 2 / 2 / 1 | 1/1 · 0/2 · 0/1 | — | 不追 | 保持 | 保留 `DG-PG2-SOFT-A3`、`PUR-DR`（防归零即可，不投入主训预算） |

> 注：除了包数，`proto` 与 `taunt`（soft 侧）、`cannon`（`MT-TAC-B2K:1(6)`）还存在**伪覆盖**（仅 1–5 格、局均 `<0.1` 次），实质活跃载体比表观包数更少。

---

## 二、为什么「原型制御 `proto`」本次反而少了？

1. **直接减员**：`v2.2.4` 时池内 5 枚 `proto` 包为 `TFW64-CTRL-B1-PPO`、`PROTW64-ECO`、`PROTO-X1-S600`、`PH-S2`、`PH-PG3-S600`。`v2.2.5` 为清退 `soft` 纯 `proto` 冗余包并补充 `mine`/`laserEye`，同时退出了 `PH-S2` 与 `PH-PG3-S600`（以及未带 `proto` 的 `PG-CN-S1200`）；新入 4 包中只有 `TFW64-COMBO-PPO` 继续主打 `proto`（`74 → 81` 格），其余 3 枚均主攻 `mine` 或 `laserEye+firestorm`，导致全池 `proto` 包数从 `5 → 3`（有效高活载体几乎只剩 `TFW64-COMBO-PPO` 一枚）。
2. **规则经济不对称，常规桌自然退火**：
   - 普通 `guard` / `reflect` / `bagua` 均为 `0ジ`，而 `proto` 需 `1ジ`（同档 `jinshield`/`armor`/`holo` 都带进攻或团队收益），且 `proto` 的核心反伤触发条件是**单次结算内挡下有来源伤害总额 `≥ 3`**（[js/core/rules.js:60](../../js/core/rules.js#L60)）。
   - 对阵节奏偏慢、蓄能居多的环境（例如 `econBurst` / `turtleWall`）时，每回合来袭火力达不到集火或穿防阈值，策略网络会用 `0ジ` 防御自然压掉 `proto`。
   - 反过来，只有在高频穿透火力 / 贴贴 / 多人混战环境（`snipe`、`sword`、`tank`、`railgun`、`bigT`、`cannon`、`firestorm`、`curse` 密集）下，`proto` 才能持续吃到 `ppo-worker.mjs` 中的 `blocked(原型制御)`、`reflect(by==='proto')` 与 `curseBlock(by==='proto')` 正激励。
3. **近期多技能 PPO 批次未搭顺风车，且蒸馏路线不可用**：
   - [docs/METHODOLOGY.md §153–154](../METHODOLOGY.md) 已经验证：用 `supfit-gd`（`PROTO-XJ-B1/B2`、`PROTO-DW-C1..C4`）跨教师蒸馏**长不出新的 `proto` 键道**，三头同训反而会抹掉低频卡或把场B 清场能力压崩。
   - 近期几轮 `--unlock=...` 多技能 PPO 组合只配了 `taunt,transfer,miniT` 或 `mine,laserEye,cannon,miniT`，只有从 `TF-DEWASTE-A1` 延续的链条带了 `proto`，因此其它生态位的新包无法顺带建立 `proto` 能力。

---

## 三、机制与选底座原则

1. **只走 PPO + 候选解锁，不用 `supfit-gd` 嫁接 `proto`**：所有新载体均先 `widen-pack.mjs` 扩至 `hid2=64`（`19,681p`）再跑 `ppo-train.mjs`，携带 `proto` 进 `--unlock=...`。
2. **`proto` 必须配对高穿透/高频火力环境**：
   - **重要边界**：现行 `ppo-worker.mjs` 仅接受单一 `--ecoPreset=` 或全 5 套轮抽（置空 `--ecoPreset`）。要养 `proto`，**不要固定锁定在 `--ecoPreset=econBurst` 或 `turtleWall`**，而应不锁预设（`ecoMix=0.7–0.8` 轮抽，覆盖 `heavyFire` / `meleeTempo` / `curseChaos`）或优先重放高频攻击型对手，让 `threat.incoming >= 2 || threat.attackers >= 2` 与 `blocked/reflect/curseBlock` 真正打满。
3. **硬/软带训练参数分轨**：
   - **`hard` 新包**：允许带 `--dmgW` / `--clearW` / `--defTax`，重点打穿 `promote` 五道闸并拉高 `Arena B`；优先替换池内尚未扩容的老 `hid2=24` 包或单技能弱载体。
   - **`soft` 新包**：继续采用 `v2.2.5` 验证过的「**温和探索 + 条件奖赏 + 零战功膨胀**」配方（参考 `RGMNW64-SOFT-KIT` / `LEW64-SOFT-KIT`：保留高 `--anchorBuf` 与 `--anchorKlW`，**不加** `--dmgW`/`--clearW`/`--defTax`），把 Stage 1 胜率锚定在 **`40%–45%` 区间**，确保稀有技能丰富但**不把简单档变硬**。
4. **每次入池坚持 1 换 1 清冗余（池规模锁 36）**：优先腾退同生态 `hid2=24` 多胞胎：
   - `soft` 待替换冗余梯队：`TA-S1`（与 `TA-H1-S600`/`TK-TAC-C16` 高度重叠的 3 胞胎之一）、`PUR-H1-S600`（与 `PUR-DR` 重叠，`purify` 保 1 枚 `PUR-DR` 或直接在其扩容版接续）、`PROTO-X1-S600`（`hid2=24`、`proto` 仅 `15(89)`，可用扩容强活跃版替掉）、`RGMN-SOFT-A1`（已有 `RGMNW64-SOFT-KIT`）。
   - `hard` 待替换冗余梯队：`PROTW64-ECO`（名义有 `proto` 但实际仅 `5(30)`）、`PG-CN`（`hid2=24`，与 `PGCNW64-FIRE-C1-PPO` 重合度高）。

---

## 四、分批补覆盖执行路线图（Batch 1 → Batch 3）

### Batch 1：先把「原型制御 `proto`」拉回 `7+`，顺补 `soft` 挑衅与过载炮（目标：`proto 3 → 7`、`taunt 5 → 6`、`cannon 4 → 5`）

| 批次代号 | 拟用母本（先扩 `hid2=64`） | 目标落带 | 拟替换池内位 | 主攻 `--unlock` 组合 | 环境与配方要点 | 预期覆盖净增 |
|---|---|---|---|---|---|---|
| `P1-PROTW64` | `PROTW64-ECO.bak`（直跑 PPO 复激活） | `hard` | 替 `PROTW64-ECO`（`5→30+`） | `proto,taunt,miniT` | `ecoMix=0.75`（全预设轮抽，不锁 `econBurst`），`payoffW=0.40`，唤醒原本就被压低的 `proto` 格挡与反伤 | `PROTW64-ECO` 从伪覆盖 `5(30)` 升为真高活；`miniT` 同步 `+1` |
| `P1-PROTO64-SOFT` | `PROTO-X1-S600` 扩容或 `PROTO-H2` 扩容 | `soft` | 替 `PROTO-X1-S600` | `proto,cannon,miniT` | 无 `dmgW/clearW/defTax`，`anchorBuf=500, anchorKlW=0.06`，`ecoMix=0.60` 全轮抽，稳住 `w≈44%` | `proto` 在 `soft` 从小众变稳态载体，同时 `cannon +1`、`miniT +1` |
| `P1-TM64-PROTO` | `TM-S5-a40` 扩容后轻量 PPO | `soft` | 替 `TA-S1`（3 个 TA 克隆之一） | `proto,taunt,transfer` | 无战功膨胀，`ecoMix=0.55` 全轮抽；把目前 `soft` 近乎归零的 `taunt`（仅 `DR-R3E:1`）一并补上 | **`proto +1`、`taunt +1`**（补齐 `soft` 带挑衅空白） |
| `P1-PUR64-PROTO` | `PUR-H1-S600` 扩容后 PPO | `soft` | 替 `PUR-H1-S600` | `proto,cannon,laserEye` | 保留原 `drain/purify` 底色 + 高压多体环境 PPO；无战功膨胀（`w≈43–46%`） | **`proto +1`、`cannon +1`、`laserEye +1`**（`laserEye 6→7` 达标！） |

> **Batch 1 完成后预期水位**：`proto 3 → 6`（含 `PROTW64-ECO` 激活为真载体，等于 6 枚活跃 `proto`）、`laserEye 6 → 7`（达标）、`cannon 4 → 6`、`miniT 5 → 7`（达标）、`taunt 5 → 6`。

---

### Batch 2：补足 `armor / tank` 缺口与 `proto` 第 7 枚冲刺（目标：`proto → 7+`、`armor 6 → 9`、`tank 7 → 9`、`cannon → 7`）

| 批次代号 | 拟用母本（先扩 `hid2=64`） | 目标落带 | 拟替换池内位 | 主攻 `--unlock` 组合 | 环境与配方要点 | 预期覆盖净增 |
|---|---|---|---|---|---|---|
| `P2-TA64-HARD` | `TK-TAC-C16` 扩容后强化 PPO | `hard` | 替 `PG-CN`（`hid2=24`）或较弱 `hard` | `tank,armor,proto,cannon` | 带适量 `dmgW/clearW` 过 `hard` 门槛，`heavyFire`/`meleeTempo` 为主把 `hard` 带唯一的 `armor` 独苗（`TAR9W64-FIX`）扩到 `2+` | `hard` 侧 **`armor +1`**、**`proto +1`（总计达 `7`）**、`cannon +1` |
| `P2-RING64-ARMOR` | `RING-PPO-P2` 扩容或 `PGW64-ECO3` 分支 | `hard` | 替 `RING-PPO-P2`（`hid2=24`） | `armor,tank,proto` | 维持聚能环/大雷经济骨架，解锁防御与破防重卡 | **`armor +1`**（兼保留高胜率 `ring` 生态） |
| `P2-RGMN64-ARMOR` | `RGMN-SOFT-A1` 扩容后轻量 PPO | `soft` | 替 `RGMN-SOFT-A1`（`hid2=24`） | `mine,armor,tank` | 继续保留 `alive>=4` 人多埋雷规则 + 轻量解锁 `armor/tank`，无战功膨胀 | 保持 `mine` 覆盖不变同时 **`armor +1`、`tank +1`** |

> **Batch 2 完成后预期水位**：`proto >= 7`、`cannon >= 7`、`miniT >= 7`、`laserEye >= 7` 全部达标；`armor 6 → 9`、`tank 7 → 9`。

---

### Batch 3：收尾「地雷 / 转移 / 挑衅 / 坦克藤甲」最后 1–2 格（全部向 `≥7 / ≥10` 收口）

1. **`mine` (`5 → 7`) 与 `transfer` (`5 → 7`)**：在现役 `TF-DEWASTE-A1`（`hid2=24`）与 `TF2-RD`（`hid2=24`）上做 `widen-pack` → 轻量 PPO，解锁 `mine,transfer,taunt,tank`，在 `soft` 带内 1 换 1 升级老 `hid2=24` 载体。
2. **可选小机制增强（开臂前先查旧账）**：若 `Batch 1` 中 `proto` 在全预设轮抽下仍收敛慢，可在 `ppo-worker.mjs` 对 `--ecoPreset` 增加多预设逗号列表（如 `--ecoPreset=heavyFire,meleeTempo,curseChaos`，**纯解析现有 5 个预设名，零新增 env 旋钮**）并在 `proto` 解锁条保留当前 `threat.incoming >= 2 || threat.attackers >= 2`，避免在纯慢速 `turtleWall/econBurst` 桌稀释探索预算。

---

## 五、入池与验收硬约束（每批统一执行）

1. **产物落盘即验血统**（`AGENTS §16`）：`v:92 / arch:S1o / hid2:64 / params:19681`。
2. **地雷专项抽检**：新带 `mine` 的候选需核对 Stage 1 按人数分组计数，确认 `2P/3P` 明显低于 `5P/8P`（`alive >= 4` 规则生效）。
3. **软带难度守门**：`soft` 候选不加战功膨胀项，全批入池后必须重跑 `probe-diff-ladder.mjs`（`1500g` `multi|long`）与 `diff-ladder-claims.mjs`，保证 `困难 > 普通 > 简单` 四条相邻对全保持 `≥ 2σ` 正序，且 `简单` 胜率不明显倒退。
4. **完整入池链**（`AGENTS §20`）：`promote --dry` → `probe-human-seat`（`90210/90211` `seatKill=0`）→ `measure-point --bake` → `pool-add` → `build-pool-bundle (--split)` → `pool-skill-report` → `probe-diff-ladder` → `gate-all --auto`。

---

## 六、2026-12-04 Batch 1 落地进展（`v2.2.7`）

- **已落地入池（4 换 4，维持 `36` 枚 `hard 16 / soft 20`）**：
  - `PROTW64-ECO` → **`PROTW64-ECO3-PPO`**（`hard`，`S1 60.33%`，`Arena B +57.90pt`，`proto:12(81)` / `tank:11(78)`，`seatKill=0`）
  - `PROTO-X1-S600` → **`PROTW64-X1-SOFT2`**（`soft`，`S1 44.42%`，`Arena B +28.08pt`，`proto:16(235)` / `railgun:7(46)`，`seatKill=0`）
  - `TA-S1` → **`PROTW64-H2-SOFT`**（`soft`，`S1 48.67%`，`Arena B +37.38pt`，`proto:13(293)` / `holo:20`，`seatKill=0`）
  - `PUR-H1-S600` → **`LES2-PROTO-SOFT`**（`soft`，`S1 45.08%`，`Arena B +38.09pt`，`laserEye:18(636)` / `firestorm:6` / `proto:2(24)`，珠 `70.8%` / 天火 `62%` 双闭环，`seatKill=0`）
- **淘汰未用候选与原因**：`TKW64-TAC-HARD`（`90210/90211` `long` 反弹线 `29–33%` 踩线）；`CNDRW64-SOFT-KIT`（虽 `cannon:16(121)` 但 `场B 清场 0.00` 暂留候选备用）。
- **关键实测经验**：
  1. 在 `anchorKlW`/`klCand` 存在时，从零 `skillHead` 先验的母本（`TM-S5-a40` / `PUR-H1-S600`）硬拉 `proto`/`cannon` 极易回弹；优先挑 **已自带稀疏先验的母本**（如 `PROTO-H2`、`LE-S2`、`CN-DR`、`PROTW64-ECO`）扩容后再跑 `PPO + --shapeKey=proto#threat,proto#quiet`（注意 `cannon3` 在 `cannonCount===0` 母本上会永不命中，零起训需用裸 `cannon` 引导）。
- **`v2.2.7` 当前实测水位**：`laserEye = 7/36`（**已达标**）、`firestorm = 10/36`、`proto = 5/36`（`totalUses=3675`，余缺 `-2`）、`mine = 5/36`、`miniT = 5/36`、`taunt = 5/36`、`transfer = 5/36`、`armor = 5/36`（退 `TA-S1` 后 `h:1/s:4`）、`cannon = 4/36`、`tank = 6/36`、`rod = 6/36`、`purify = 1/36`。`hard` Stage 1 均胜率 `52.53%`，`soft` `44.07%`。
