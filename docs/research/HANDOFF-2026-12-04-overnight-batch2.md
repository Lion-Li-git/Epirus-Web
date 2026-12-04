# HANDOFF · 2026-12-04 22:25 · 5P 稀有技能 Batch 2/3 通宵班操作手册（给千问）

> **当前基线**：`HEAD = 48a31f25` · 规则指纹 **`2c3a6ca8`** · 线上池 `36` 枚（`hard 16 / soft 20`，`v2.2.7`）
> **前置依据**：[PROPOSAL-2026-12-03-skill-coverage-roadmap.md](PROPOSAL-2026-12-03-skill-coverage-roadmap.md) · [HANDOFF-2026-12-03-skill-coverage.md](HANDOFF-2026-12-03-skill-coverage.md) · [HANDOFF-2026-12-03-proto-teacher.md](HANDOFF-2026-12-03-proto-teacher.md) · [PLAN-2026-12-04-next-training.md](PLAN-2026-12-04-next-training.md) · [METHODOLOGY.md](../METHODOLOGY.md)（§148–154）

---

## 一、今晚为什么先做试训：白天 `E3/E4/E4b` 失败复盘与 `PILOT` 实证

12-04 傍晚 `DS` 跑了三臂 5P 覆盖探针（`E3`、`E4`、`E4b`）均被拒（详见 [FINDING-2026-12-04-armor-e3.md](FINDING-2026-12-04-armor-e3.md)、[FINDING-2026-12-04-proto-e4.md](FINDING-2026-12-04-proto-e4.md)）。核对代码与 `meta.json` 后，失利原因有三条：

1. **漏掉了 `--payoffW`（默认 `0`）和 `--shapeKey`（默认空）**：`E3`/`E4`/`E4b` 的 `meta.json` 里 `payoffHits` 10 项全 `0`，却同时开着 `--unlockProb=0.3` 与默认 `--anchorKlW=0.04 / --klCand=0.02`。`proto`/`cannon` 在 rollout 里打出了 `2,751 / 10,949` 次与 `122 / 915` 次，但吃不到回合内战术归因，到 `temp=0.15` 评估全部压回 `0`。
2. **`arena2.SHAPES` 默认 `2:multi@3`（`21ef170b`）与高 `--dmgW/--clearW/--defTax` 共振**：`2:multi` 占训练槽 `5/13 (38.5%)`，5P 三格只剩 `23.1%`；叠加 `E4b` 的 `--dmgW=0.12 --clearW=0.12 --defTax=0.10` 后直接练成 2P 专精（`2P 20/20`），但把 `TFW64` 的 5P（`45.4%`）与原有 `proto(81→65)/taunt(70→51)/transfer(51→44)` 全洗掉。
3. **选错 `proto` 零先验底座**：`TK-TAC-C16` 无 `proto/cannon` 先验，`TFW64` 已特化 `proto:81` 硬加 `cannon/tank` 反伤骨架。

### 我方修正试训实测：`PILOT-PGCNW64-C2-PPO`（已产出 `scratch/arms/PILOT-PGCNW64-C2-PPO.bak`）

在 `PGCNW64-FIRE-C1-PPO.bak`（`hid2=64`，`S1=48.7%`, `u=17/13`, `cannon:16, mine:36, tank:0, proto:0`）上验证修正配方（`6000g / 8w / seed=1209 / 84.7s`）：
- 关键改动：显式传回均衡 `--arenaShapes=2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi`；**补 `--payoffW=0.42` 与 `--shapeKey=proto#threat:0.14,proto#quiet:-0.08,tank#shield:0.14,tank#bad:-0.08,cannon3:0.10`**；去 `defTax`、降 `--anchorKlW=0.025 --klCand=0.015`、温和 `--dmgW=0.03 --clearW=0.03`、`--unlock=proto,cannon,tank@0.18`。
- **有效部分**：
  - 训练期 `payoffHits` 真实命中：`tank=966 / cannon=528 / proto=312 / mine=54 / miniT=12`（对比 `E3/E4` 全 `0`）；
  - Stage 1 实测：`union 17/13 → 21/14`，**`winRate 48.7% → 52.5%`**；**`cannon 16 → 35`（490 次、闭环 97.3%）**；**`tank 0 → 14`（94 次、闭环 76.9%，零先验长出！）**；**`mine 24`（191 次、闭环 40.0%）**；
  - `promote --dry` **exit `0`**（`G(multi)=5.93 / G(long)=5.44 / S=1.740`、`天火 78% 闭环`、`G4/G5` 全过）。
- **暴露的两条硬边界（今晚避坑）**：
  1. **`proto` 从零先验母本靠纯 PPO 仍留不住**：即使 `rollout` 打了 `1,754` 次、`payoffHits=312`，`Stage 1 proto` 仍回弹到 `0`——因它是 `1-EP` 反应防御，在 `anchorKlW > 0` 下正撞零费 `guard/reflect/bagua`。**`proto` 必须走「自带 `proto` 先验母本」或「先 `supfit-gd` 灌入先验 → 再 `PPO`」**。
  2. **强度微跌 + 继承低 `场B`**：`eval-5p`（1400 局）`50.5% → 46.1%`，`Arena B` `x5s +0.1523 → -0.0411`（`x2s` 反涨 `-0.0898 → +0.2600`）；且 `PGCNW64` 本身 `场B=0.09`、`PILOT` 为 `0.03`（`ecoMix=0.75` 太高 + `unlockProb=0.18` 分散在没留住的 `proto` 上）。说明对 `hard` 强位：**别在零 `proto` 底子上浪费 `unlock` 预算**；把 `unlock` 集中到 `cannon/tank/mine` 且 `ecoMix` 控制在 `0.50–0.60`、`unlockProb` 控制在 `0.12–0.15`（或选本身过 `场B` 的母本）。

---

## 二、通宵班四条硬铁律（先对齐 `AGENTS.md`）

1. **5P 覆盖臂必须显式覆盖 `--arenaShapes`**：因为默认 `arena2.SHAPES` 把 `2:multi` 设成了 `@3`（2P 占 `38.5%`）。跑 5P 覆盖臂时一律显式传 11 格均衡配额（或 `5:multi@2`），避免白烧算力给 2P，也不会再像 `E4b` 那样练歪。
2. **绝不重跑已证否路线（`AGENTS §15`）**：
   - 不碰 `TFW64`（`E4/E4b` 已叫停）、不从零 `proto` 底子硬 unlock `proto`（`E3` 与 `PILOT` 已双证不留）、不开 `defTax` 与高 `dmgW` 训 `soft`（不抬高简单档难度）、不搞 2P 专用带（用户已裁定）。
3. **软/硬带严格分轨**：
   - **`hard` 候选**：允许 `--dmgW=0.02..0.04 --clearW=0.03..0.05`（**别再开高 `defTax`**），验收盯死 **`eval-5p`、`Arena B`、`promote --dry`（重点盯 `场B` 与 `G4/G5`）**；
   - **`soft` 候选**：**零战功膨胀**（不传 `--dmgW / --clearW / --defTax`），保高 `--anchorBuf`（400–600）与 `--anchorKlW=0.03..0.05`，把 Stage 1 胜率锚在 **`40%–47%`**，严禁把 `soft` 练成 `hard`。
4. **首枚产物即验血统 + 完整入池链（`AGENTS §16 / §20`）**：每条新臂**第一枚 `.bak` 落盘立刻验 `v=92 / arch=S1o / params=19681`**；1 换 1 锁定 `36` 枚（`hard 16 / soft 20`）；不 `rmSync` 任何文件（清理废件统一挪去仓外隔离区）。

---

## 三、`v2.2.7` 当前覆盖缺口与今晚推荐执行队列（Batch 2 → Batch 3）

当前 `v2.2.7` 水位（目标：常追稀有卡 `≥ 7/36`，`armor/tank ≥ 10/36`；`laserEye=7`、`firestorm=10` 已达标不追）：

| 技能 | 现状 (`hard/soft`) | 目标 | 今晚净增需求 | 首选路线 |
|---|---:|---:|---:|---|
| **`cannon`** | **4** (`2/2`) | 7 | **+3** | PPO (`--payoffW=0.40 --shapeKey=cannon3:0.12` 或裸 `cannon:0.06`；零起训先用 `cannon` 再用 `cannon3`) |
| **`proto`** | **5** (`2/3`) | 7 | **+2** | **禁止零起训纯 PPO**！从已有 `proto` 母本延伸，或先 `supfit-gd` 灌入 `proto` 先验再 PPO（配 `proto#threat:0.14,proto#quiet:-0.08`） |
| **`armor`** | **5** (`1/4`) | 10 | **+4–5**（重点补 **`hard` ≥2**） | `armor` 靠 `--payoffW` 真实格挡反馈 + `heavyFire/meleeTempo`（不锁 `econBurst`）极易留存（`E3` 已证 `armor:90`） |
| **`tank`** | **6** (`3/3`) | 10 | **+3–4** | `PILOT` 已证可从零先验长出（`--payoffW=0.42 --shapeKey=tank#shield:0.14,tank#bad:-0.08`） |
| **`taunt`** | **5** (`4/1`) | 7 | **+2**（重点补 **`soft` ≥2**） | **仅搭配高 EP / `proto` / `transfer` 载体**，配 `--payoffW`（自带 `taunt` 对 `ep<=1` / 持重卡时奖赏） |
| **`mine`** | **5** (`3/2`) | 7 | **+2** | 仅加在多目标 / `soft` 控场载体上；**入池前必抽检 `2P/3P << 5P/8P`**（`alive >= 4` 铁律） |
| **`transfer` / `miniT`** | **5 / 5** | 7 / 7 | **+2 / +2** | 搭 `taunt`（4+ EP 载体）或火力簇顺手补 |

### 具体 4 条优先管线（按先后跑，成功即走完整入池链，别等全部训完才入）

#### 线 1（`hard` 补 `proto + cannon`，替换老 `hid2=24` `RING-PPO-P2` 或 `PG-CN`）
- **方案 1A（`PGCNW64` 精调，先拿 `cannon + mine + tank` + 高胜率，替 `PG-CN` `hid2=24`）**：
  - 起点：`docs/artifacts/PGCNW64-FIRE-C1-PPO.bak`（不加 `proto`，只集中巩固 `cannon,tank,mine`！）
  - 参考超参（针对 `PILOT` 微调保强 + 补 `场B`）：
    `--ecoMix=0.55 --unlock=cannon,tank,mine --unlockProb=0.14 --payoffW=0.40 --shapeKey=tank#shield:0.14,tank#bad:-0.08,cannon3:0.10 --anchorBuf=400 --anchorKlW=0.04 --klCand=0.02 --dmgW=0.03 --clearW=0.05` + **均衡 11 格 `--arenaShapes`**。
  - 验收目标：维持 `cannon >= 16, mine >= 20, tank >= 8`，同时把 `eval-5p` 拉回 `≥50%`、`场B ≥ 0.3`；若成立，直接 1 换 1 替换 `PG-CN`（`hid2=24` → `64`，顺手让 **`mine` `5→6`、`tank` `6→7`**）。
- **方案 1B（补 `proto` 第 6 枚 · 先蒸馏再 PPO，替 `RING-PPO-P2` 或 `LES2-PPO-6K`）**：
  - 对 `RING-PPO-P2`（或 `PGW64-ECO3`）先用 `widen-pack.mjs --hid2=64`，再跑短程 `supfit-gd` 双教师（`--teacher=pack:<扩容母本> --teacher2=pack:docs/artifacts/PROTW64-ECO3-PPO.bak --teacher2frac=0.30 --teacher2keys=proto,tank --objective=cand --lr=3e-4 --steps=80 --groups=2000 --shapeBal=1 --classPow=0.35 --arenaShapes=2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi`），验出稀疏 `proto` 先验后再跑 4000–6000 局 PPO（`--payoffW=0.42 --shapeKey=proto#threat:0.14,proto#quiet:-0.08,tank#shield:0.12 --ecoMix=0.65 --dmgW=0.03 --clearW=0.04` + 均衡 `arenaShapes`）。
  - 注意：`HANDOFF-2026-12-03-proto-teacher.md` 已证**蒸馏绝不可传 `onlySeg=skillHead` 或 `onlySeg=policyHead` 单头**，必须全网更新；且如 `training/README.md` §一.2 提醒，用 `--teacher2keys` 前先看实际覆写命中数，勿让第二教师因底座罕见而饿死。

#### 线 2（`hard` 补第 2 枚 `armor`，打破 `TAR9W64-FIX` 独苗局面，替 `TN-PPO-P2` 或 `RING-PPO-P2`）
- 起点：`docs/artifacts/PROTW64-ECO3-PPO.bak`（已有 `proto:12, tank:11` 且原生过 `场B` `1/1`！）或 `docs/artifacts/PGW64-ECO3.bak`（已有 `tank:5, taunt:1`）
- 配方：`--ecoMix=0.65 --unlock=armor,tank,proto --unlockProb=0.16 --payoffW=0.42 --shapeKey=proto#threat:0.14,proto#quiet:-0.08,tank#shield:0.12 --anchorBuf=400 --anchorKlW=0.03 --klCand=0.02 --dmgW=0.03 --clearW=0.04` + 均衡 `arenaShapes`。
- 期望：`PROTW64-ECO3-PPO` 已有 `proto+tank` 骨架，`armor` 只要靠 `heavyFire/meleeTempo` 里的 `blocked` 收益就能长出而不伤原有 `场B`。也可对 `TK-TAC-C16-w64` 走 **`clearW=0.05` + `--payoffW=0.42` + `--unlock=armor,tank,taunt`**（不加 `proto`！）作为备选 `hard` 替换 `TN-PPO-P2`（需保证不丢 `eval-5p` 与 `场B`）。

#### 线 3（`soft` 补 `armor + tank + mine`，替老 `hid2=24` `RGMN-SOFT-A1` / `TK-TAC-C16`）
- 起点：`docs/artifacts/RGMN-SOFT-A1.bak` 先 `widen-pack` 到 `hid2=64`（注意 `RGMNW64-MINE3-PPO` 与 `RGMN-SOFT-A1` 在 `feasibility.tsv` 均为原生 `1/1` 全过！）
- 配方（**无战功膨胀**）：`--ecoMix=0.60 --unlock=mine,armor,tank --unlockProb=0.15 --payoffW=0.38 --shapeKey=tank#shield:0.12,tank#bad:-0.08 --anchorBuf=500 --anchorKlW=0.04 --klCand=0.02` + 均衡 `arenaShapes`（不加 `dmgW/clearW/defTax`）。
- 目标：保留 `mine`（**抽检 `byShape` 确认 `2P/3P` 明显低于 `5P/8P`**），长出 `armor/tank`，`Stage 1` 胜率锚在 `42%–46%`，1 换 1 替 `RGMN-SOFT-A1`。

#### 线 4（`soft` 补 `taunt + transfer + proto/mine`，替老 `hid2=24` `TF-DEWASTE-A1` / `TF2-RD` / `TM-S5-a40`）
- 起点：`docs/artifacts/TM-S5-a40.bak`（已有 `transfer:22, miniT:3`）或 `TF-DEWASTE-A1.bak`（已有 `transfer:29`）→ `widen-pack` 到 `hid2=64`；
- 先轻蒸馏或直接从同族做起：先补高 EP/挑衅连招（参考 `HANDOFF-2026-12-03-taunt-strategy.md`，`taunt(2)+transfer(2)=4 EP`），然后 PPO 跑 `--ecoMix=0.55 --unlock=taunt,transfer,mine,tank --unlockProb=0.15 --payoffW=0.40 --anchorBuf=500 --anchorKlW=0.04` + 均衡 `arenaShapes`（无战功膨胀，`S1 w≈41%–46%`）。
- 另外 `scratch/arms/CNDRW64-SOFT-KIT.bak` 已在盘上（含 `cannon:16, proto, miniT`），仅因当年 `场B 清场 0.00` 暂留，若用 `soft` 母本加轻微平衡或 `probe` 可顺手复核能否替 `MT-TAC-B2K`（`cannon:1` 伪覆盖）。

---

## 四、每枚候选的标准化快速验收与入池链

每跑完一臂，**不要一上来就开慢吞吞的整套 `promote`（带 `gate-drafts` 约 3 分钟）**，先用 30 秒快筛，全部过线再进完整入池链：

### 第一步：30 秒快筛（不合格立刻止损）
1. **验血统**：确认 `v=92 / arch=S1o / params=19681`。
2. **先跑 Stage 1 覆盖**（写到 `scratch/arms/sr-check` 临时目录，不污染正式 `champion-map/data/skill-report/`）：
   `node tools/pool-skill-report.mjs --stage=1 --candidate=scratch/arms/<臂>.bak --pack=<臂> --out=scratch/arms/sr-check`
   - 核对目标新技能 `coverage > 0`（拒绝 `0` 覆盖伪成长）与 `winRate`（`soft` 落在 `40%–47%`，`hard` `≥ 48%`）；若含 `mine` 必看 `closure.mine.byShape`。
3. **快速强度/清场 check**（比整套 `promote` 快 5 倍）：
   `node tools/eval-5p.mjs 40 5 77000 scratch/arms/<臂>.bak`
   `node tools/exam-4n.mjs 100 77000 scratch/arms/<臂>.bak --exam=B --dose=page`

### 第二步：过筛后走完整入池链（`AGENTS §20`，一批次可集中入 2–4 枚再统一跑后半段）
1. `node tools/promote-champion.mjs scratch/arms/<臂>.bak --dry`（必看 **0 阻断**、`场B`、`G4/G5`、`天火/珠闭环`）
2. `node tools/probe-human-seat.mjs ...`（核对 `90210 / 90211` `seatKill=0`）
3. `node tools/measure-point.mjs ... --bake` → 落权重进 `docs/artifacts/<ID>.bak` → `node tools/pool-add.mjs ...`（1 换 1 锁定 `36` 枚，记得把被替旧 `.bak` 按 `AGENTS §24` 记录或留在 `docs/artifacts/` 只从表里退席）
4. `node tools/build-pool-bundle.mjs --split`
5. `node tools/pool-skill-report.mjs --stage=1 --pack=<ID>` & `--stage=2 --pack=<ID>` → `node tools/pool-skill-report.mjs --bake`
6. `node tools/probe-diff-ladder.mjs`（`multi | long` 各 1500g）+ `node tools/diff-ladder-claims.mjs`（核对四组相邻 `≥ 2σ` 正序、`soft` 没变硬！）
7. 收尾门禁：`node training/knobs.mjs --check`、`node tools/pool-add.mjs --audit`、`node tools/gate-all.mjs --auto`（**收工必更新 `CHANGELOG.md`（D82 新入 `.bak` 点名）与 `docs/research/` STATUS/HANDOFF**）。

---

## 五、盘面已知卫生杂项（顺手处理即可，不阻塞主线）

- `champion-map/data/skill-report/` 里目前有 3 份未在 `pool-members.tsv` 的 JSON：`E3-ARMOR-TK64.json`、`E4-PROTO-TFW64.json`、`2PQUOTA-E2-JN-w64.json`（其中前两份为被拒废臂，`AGENTS §24` 清理时移往仓外隔离目录并重烘 `skill-report.html` 即可）。
- `arena2.SHAPES` 默认 `2:multi@3`（`21ef170b`）若用户后续要正式撤回或降权，建议等本轮 5P 覆盖补齐后汇总实测对照再一并提案修改；通宵班只需在所有 5P CLI 命令里显式传 `--arenaShapes=` 即可彻底隔离影响。
