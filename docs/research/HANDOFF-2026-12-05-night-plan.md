# HANDOFF & 通宵班训练计划 · 2026-12-05 22:30（接白班 + 晚间复盘收口）

> **时点**：2026-12-05 22:31 (+08:00) · **基线**：`1993fdfd` · **池规模**：36 枚（`hard 16 / soft 20`）  
> **规则与旋钮依据**：旋钮契约只看 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)，池覆盖唯一政策尺看 [`docs/METHODOLOGY.md`](../METHODOLOGY.md) §155（`stage1 coverage > 0` 枚数；目标 `armor/tank 10`，其余稀有键 `7`；`firestorm` 已达标 `10/10`；`rod/purify/dualGun/mirror` 不再追）。  
> **⚠ 先读防重复（AGENTS §15/§21）**：以下列出的失败路径已用对照实验证伪，通宵班**严禁重跑**；仅执行 §四 的新增/可落地队列。

---

## 一、现役池盘面与可直接入池的现成好包（已验全链，待裁落地）

### 1.1 当前 36 枚池 `§155` 覆盖盘面（实读 `champion-map/data/skill-report/*.json`）

- 达标/超标：`firestorm: 10`（done），`laserEye: 7`（已达 `7`）；
- **全池最缺（目标 `10` / `7`）**：`cannon: 4`（目标 `7`）、`armor: 5`（目标 `10`）、`proto: 5`（目标 `7`）、`miniT: 5`（目标 `7`）、`mine: 5`（目标 `7`）、`transfer: 5`（目标 `7`）、`taunt: 5`（目标 `7`）、`tank: 6`（目标 `10`）；
- **0 稀有技能位（优先替换目标）**：`RING-PPO-P2`（`hard`，`S1w 48.83%`，2P 考卷 `71.5%/14` 挂 6 项）、`DGW64-PPO`（`hard`，`52.67%`）、`DG-PG2-SOFT-A3` / `PUR-DR` / `RD-PG`（`soft`）。

### 1.2 两枚已通过全套重门禁与 6 粒 Arena B 的现成升级包

> ⚠ 以下两枚均已通过：`promote-champion --dry`（5P 地板+G4+G5）、`promote-champion2p --dry`（20/20 全过）、`probe-human-seat`（`90210/90211 seatKill=0`）、`eval-5p`（7000 局）、`pool-skill-report --stage=1` 与 6 粒 `arena-noise-floor.mjs --json`（`--dose=page`）。

| 候选包 (`scratch/arms/`) | 拟替换对象 | 6 粒 Arena B 中位 (vs 旧包) | `82200 page / exam` | `Stage 1` (`§155`) | `2P` 考卷 / `1000g` 阶梯 | `eval-5p` | 5P `promote` & `90210/90211` |
|---|---|---|---|---|---|---|---|
| `EXP2-JNDR64-RING.bak` (`hid2=64`) | `JN-DR` (`hard`, `hid2=24`) | **`46.15pt`** (`spread 27.35` vs `37.43pt / 33.39`, **+8.72pt**) | `0.6030 / 0.5468` (vs `0.5765 / 0.4104`) | **`57.08%`** · `ring:57` · 保 `miniT:2` | `98.00% (20/20)` · `6.1% / 24.9% / 40.6%` | **`58.4%`** (vs `55.9%`, `+2.5pt`, 20 招) | **`exit 0`** (G4 `<=0.7%`, G5 `0%`) · **`seatKill=0`** (`0%–2%`) |
| `EXP21-PROTH2-THREAT-2P.bak` (`hid2=64`, `wid=9fe3a6d4bb4903de`) | `PROTW64-H2-SOFT` (`soft`) 或替 `RING-PPO-P2` (`hard`) | **`53.11pt`** (`spread 37.26` vs `PROTW64 37.38pt` **+15.73pt**; vs `RING-PPO-P2 53.87pt / spread 63.09`) | `0.4959 / 0.7057` (`page short 0.7862`) | **`58.17%`** · **`proto:89`** (`13→89`, **+76**) + `ring:24/holo:19/bigT:16/jinshield:14/drain:11/railgun:3` | **`97.88% (20/20)`** (最差 `mix 82.5% / beadburst 90.0%`) · `10.1% / 26.6% / 36.0%` | **`52.6%`** (**24 招**, `proto 6515` 占 `3.7%`) | **`exit 0`** (G4 `11.7%/22.7%`, G5 `0%/0%`) · **`seatKill=0`** (`multi <=1%`, `long <=15.5%`) |

*备注*：`EXP2-JNDR64-RING` 仅 `long 240g` 珠闭环较弱（`0/14` vs `JN-DR 7/31`），不阻断 `promote`；`EXP21` 替 `PROTW64-H2-SOFT` 无带位争议，若同时上调进 `hard` 替换 0 稀有技能且 2P 挂 6 项的 `RING-PPO-P2`，则一次消掉一个 `hard` 0-skill 弱包。

---

## 二、怎么训行、怎么训不行（`EXP6–EXP22` 实测经验账）

### ❌ 哪些训练方法已证实不行（勿再重踩）

1. **在 0 先验母本上硬开 `--unlock`（`EXP7 / EXP8 / EXP11`）**：
   - 0 先验时技能几乎只在探索期被强开，例如 `armor` 仅在对手刚好打过来时触发 `payoffHits`（`EXP8` 全程仅 `54` 次命中、`2.18%`），`Stage 1` 评估全部塌回 `0` 格，`EXP11` 还把 `2P` 从 `99.25%` 拖到 `90.00%`。
   - **铁律**：`--unlock` **只能加在已有 >0 先验的母本上**，禁止对 `0` 格载体盲解锁。
2. **用 `supfit-gd` 从弱 2P 教师或 `--teacher2keys` 蒸馏（`EXP9 / EXP10 / EXP13`）**：
   - 把 2P 全桌暴毙行为一并克隆，`EXP9/10/13` 2P 考卷跌至 `64.75%–86.13%`、2P 规则替身输率飙到 `69.8%–96.3%`；且命中 `METHODOLOGY §153` 饥饿陷阱（`t2` 键道 0 命中）。
3. **在 `PG-CN` 线上开 `--clearW=0.20`（`EXP14`）**：
   - 为追求清场直接破坏防守谨慎性，2P 规则替身输率从 `1.0%` 崩到 `57.0%`（`defreflectgun 30%`, `reflectmix 0%`）。
4. **把 `--ecoMix=1` 当万金油直接开到底（`EXP15 / EXP16 / EXP22` 根因已定位源码）**：
   - `training/proto2/ppo-worker.mjs` 在 `useEco` 分支结尾执行 `continue;`，**100% 跳过 `poolOpps` 与 `arena2.roster` 全部固定天敌**。
   - 结果：`EXP15/16` 在 `TAR9` 上全程 0 局遇到 `heavyfire / tankline / reflectspam / reflectmix / beadburst`，这几个 2P 基准纹丝不动 `0%`；而在 `PG-CN`（`EXP12`）上开 `--ecoMix=0.25` 抛光（`EXP22`），反而把 `PG-CN` 原本 `1.3%` 的 2P 规则替身松垮成 `45.9%`（`defreflectgun 100% → 37.5%`）。
5. **不限 `--shapeModes` 直接开 `--shapeKey=armor:0.10`（`EXP18`）**：
   - 奖励穿透到 `2:multi` 导致 2P 桌狂按 `armor`（8000 局 `51,085` 次），`guardgun` 跌至 `0%`，`Stage 1` 从 `53.33%` 掉回 `36.33%`。
6. **只靠单粒 `seed=82200` 判 Arena B 生死（评估大坑）**：
   - `PG-CN` 在 `seed=82200` 恰好抽出极值 `57.65`（其 `6` 粒中位实际仅 **`30.38pt`**）；`EXP12` 在 `82200` 是 `52.29`，单粒看似落后 `-5.36pt`，但 `6` 粒 `arena-noise-floor.mjs --json` 实测中位 **`45.69pt`（反超 `PG-CN +15.31pt`）**！`EXP21` 单粒 `82200=49.59`、`6` 粒中位 **`53.11pt`**。**任何进/弃池判定必须跑满 6 粒 `arena-noise-floor.mjs --json`。**

### ✅ 哪些训练方法已证实有效（今晚主力配方）

1. **「先有后大 + 2P 收口」两段式 PPO（`EXP20 → EXP21` 已全程跑通）**：
   - **第一段（扩招 + 提强）**：挑**已有稀缺先验且 2P 底子不坏**的 `w64` 载体（如 `PROTW64-H2-SOFT`：`proto:13`, 2P `20/20`），用 `--ecoMix=0.45 --payoffW=0.42 --unlock=<key> --unlockProb=0.12 --shapeKey=<合法键/状态条件>:<权重>`（见 `training/TRAINING-KNOBS.md`），6000 局。`EXP20` 把 `proto` 从 `13 → 77` 格、`Stage 1` 从 `48.67% → 56.33%`，Arena B `exam` 涨到 `0.7836`，仅 `2P beadburst` 掉到 `15.0%`。
   - **第二段（零损伤 2P 收口抛光）**：热启第一段产物，切到 `--ecoMix=0.25`（若 `PG-CN` 类则必须 `--ecoMix=0`！）+ 强锚 `--anchorKlW=0.06 --klCand=0.04`（锁住新长出的稀有态分布不被 `n=2` 洗掉）+ `--arenaShapes=2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1` 跑 `4000` 局。`EXP21` 把 `beadburst 15% → 90%`、`defreflectgun 52.5% → 100%`（2P `20/20` 均分 `97.88%`），同时 `Stage 1` 反而续涨到 **`58.17% / proto:89`**！
2. **`--shapeKey=ring:0.14 --shapeModes=long` 扩 `hid2=64`（`EXP2` 已跑通）**：
   - 在 `JN-DR` 这类 2P 极稳的底座上，`w64LIVE + --payoffW=0.42 + --shapeKey=ring:0.14 --shapeModes=long` 6000 局可无缝补厚 `ring` 兼保 `miniT` 与 `20/20` 2P，并大幅抬高 6 粒 Arena B 中位。

---

## 三、待收口半成品状态（`EXP12` vs `TAR9`）

1. **`EXP12-PGCN64-TANK`（距完美仅差 2P `reflectmix=0%`）**：
   - 已测全项：`Stage 1 55.58%`（`tank:6 + cannon:20`，`tank` 正向 `+1` 推进 `§155`）、`Arena B 6 粒中位 45.69pt`（超 `PG-CN +15.31pt`）、`eval-5p 47.8%`（超 `PG-CN`）、`2P` 规则替身 `1.3%`、`90210/90211 seatKill=0`、`promote --dry exit 0`；**唯一缺陷**：2P `reflectmix 0%`（19/20）。
2. **`TAR9W64-FIX`（`armor:89, tank:42`，`2P=73.3%/14`）**：
   - `EXP15`~`19` 证明：`TAR9` 初始策略熵已塌缩到 `~0.15`，单纯卸掉 `anchorKlW` 会在 `ecoMix=0.5` 时触发 `90210 reflect=80%`（`EXP17`），在 `ecoMix=0` 时则打不过 `tankline/heavyfire/reflectmix/beadburst`（`EXP19`）。想给 `armor` 线破局，要么**改从 2P 健康的 `PGW64-FIRE-C3-PPO`（已有 `armor:2`，`tankline/heavyfire/guardgun/defreflectgun = 100%`）用两段式拉 `armor`**，要么对 `TAR9` **显式提高 `--entW` + `--arenaPool=names:...` 定向喂失败基准**（高风险，优先走前者）。

---

## 四、通宵班执行计划（按优先级顺序，严格先验后入）

> **统一前置检查**：若母本仍为 `hid2=24`（如 `TK-FIELD-H2`、`TF2-RD`、`TM-S5-a40`），先用 `training/proto2/widen-pack.mjs --hid2=64`（默认 `--noise=0.05`，严禁 `--noise=0`）再 `--audit` 验活后开训；所有候选训练完**统一先测**：`promote-champion2p --dry` → `probe-diff-ladder (2P 1000g)` → `pool-skill-report --stage=1 --out=scratch/skill-report` → `arena-noise-floor.mjs --json`（6 粒）→ `probe-human-seat (90210/90211)` → `promote-champion --dry`；全部绿再决定入池，严禁跳过任意一环（AGENTS §20）。

### P0：先落盘验证与两枚满配包处置（约 20 分钟）

1. **入池核准/执行 `EXP2-JNDR64-RING` 与 `EXP21-PROTH2-THREAT-2P`**（若本班带入池授权，按 `AGENTS §20` 完整链一次跑完；不授权则先不动真源表）：
   - `EXP2-JNDR64-RING` → `docs/artifacts/EXP2-JNDR64-RING.bak`（`git add -f`），`measure-point --bake` → `pool-add`（`hard`，接替 retire `JN-DR`）。
   - `EXP21-PROTH2-THREAT-2P` → `docs/artifacts/EXP21-PROTH2-THREAT-2P.bak`（`git add -f`），`measure-point --bake` → `pool-add`（首选接替 `PROTW64-H2-SOFT` 或进 `hard` 接替 `RING-PPO-P2`，注意重测全池 `pool:2p / multi / long` 并同步 `tools/diff-ladder-claims.mjs` 与 `build-pool-bundle --split`）。

### P1：零 `ecoMix` 定向修补 `EXP12-PGCN64-TANK`（拿回 `tank:6 + cannon:20 + 45.7pt`，约 3 分钟）

- 基于 `EXP22` 教训（不能开 `ecoMix`），从 `scratch/arms/EXP12-PGCN64-TANK.bak` 热启做两发对照测试（4000 局）：
  - **N1（默认混合池无 eco）**：`--ecoMix=0 --anchorKlW=0.08 --klCand=0.06 --payoffW=0.42 --unlock=tank --unlockProb=0.06 --arenaShapes=2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1 --games=4000`
  - **N2（点名天敌池无 eco）**：同 N1 加 `--arenaPool=names:reflectmix,reflecttank,reflectspam,guardgun,heavyfire,tankline,human:rule,pack:PG-CN,pack:JN-DR`（先确认 `arena2.mjs` 与 `ppo-train` 允许该组合；若能保留 `tank>=5, cannon>=15, 2P 20/20, rule<=5%, ArenaB>=42pt, seatKill=0` 即替 `PG-CN`）。

### P2：把 `EXP20 → EXP21` 两段法复制到现池其余 `§155` 短板（按 ROI 排序，只投非 0 先验强 2P 底座）

先对拟选底座跑一次 1 秒 `promote-champion2p --dry` 摸底 2P 再开第一段（避免白训）：

1. **`cannon`（`4 → 7`）+ `armor`（`5 → 10`）一箭双雕：`PGW64-FIRE-C3-PPO`（`soft`, 已有 `armor:2, cannon:109, miniT:4`, `tankline/heavyfire/guardgun/defreflectgun=100%`）**：
   - 先验：先确认其 `2P` 完整 20 格，若 ≥17/20，跑第一段 `--ecoMix=0.45 --payoffW=0.42 --unlock=armor,miniT --unlockProb=0.12 --shapeKey=armor:0.08 --shapeModes=long --games=6000`；若丢某几格 2P 再接 P1 式 `--ecoMix=0` / `anchor` 抛光。这是避开 `TAR9` 泥潭、从健康底座拉出 `armor` 进 `hard` 或强 `soft` 的最优路。
2. **`proto`（`5 → 7`）：`LES2-PROTO-SOFT`（`soft`, `proto:2, laserEye:18, firestorm:6`, Arena B `38.09pt`）** 与 **`PROTW64-X1-SOFT2`（`soft`, `proto:16, railgun:7`）**：
   - 先摸底两者 2P，挑 2P 好的跑 `EXP20` 同款 `--ecoMix=0.45 --payoffW=0.42 --unlock=proto --unlockProb=0.12 --shapeKey=proto#threat:0.18`（再视需要接 `EXP21` 抛光）。
3. **`miniT / transfer`（各 `5 → 7`）**：
   - 核查 **`TM-S5-a40`**（先 `widen-pack` 至 `hid2=64` 验活：`miniT:3, transfer:22`）或 **`TMW64-CHAIN-B2-PPO`**（`hard` 已有 `taunt:77, transfer:27, miniT:20`，偏 `taunt`/`miniT`），以及 **`TF2-RD`**（先 `widen-pack`，`transfer:7`），注意 `ppo-worker.mjs` 里 `transfer` 需同时在有 `taunt` 或高威胁窗配合才触发 `payoffHits`（参考 `TFW64-COMBO-PPO`）。
4. **`tank`（`6 → 10`）**：
   - 若 P1 的 `EXP12` 修通 2P 即 `+1`；再看 `PGW64-ECO3`（`hard`，已有 `tank:15`/`5` 格，6 粒 Arena B `+55pt`）或 `TK-FIELD-H2`（`soft`，先 `widen-pack` 验活，`tank:19, armor:6`，**先看它原生 2P 烂不烂再决定用 `EXP20->EXP21` 还是跳过**）。
5. **（可选低优先级）`TAR9W64-FIX` 高熵破冰实验（最多 1 臂防沉没）**：
   - 仅当 `PGW64-FIRE-C3-PPO` 拉 `armor` 不顺时再试 1 臂：`--up=docs/artifacts/TAR9W64-FIX.bak --anchorKlW=0 --klCand=0 --ecoMix=0 --payoffW=0.42 --entW=0.015 --arenaShapes=2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1 --arenaPool=names:tankline,heavyfire,reflectspam,reflectmix,reflecttank,beadburst,wall,human:rule,pack:JN-DR,pack:PG-CN,pack:TAR9W64-FIX --games=8000`；第一轮出炉立刻核对 `Stage 1 armor>0` 与 `90210<20%`，不过直接停线不加码。

---

## 五、本班交接物与仓库清理记录

- **已隔离（AGENTS §24）**：下午遗留的 3 枚未入池 `EXP*.json`（`EXP7-TFW64-CANNON.json`、`EXP8-PGCN64-ARMOR.json`、`EXP12-PGCN64-TANK.json`）已保留相对路径迁往仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-05\`（`EXP12` 副本仍在 `scratch/skill-report/` 可查），保持 `champion-map/data/skill-report/` 仅含现役 36 枚真源。
- **候选文件在盘位置**（均在 `.gitignore` 的 `scratch/` 下）：
  - 可用升级包：`scratch/arms/EXP2-JNDR64-RING.bak`、`scratch/arms/EXP21-PROTH2-THREAT-2P.bak`
  - 半成品/对照：`scratch/arms/EXP12-PGCN64-TANK.bak`、`scratch/arms/EXP20-PROTH2-THREAT.bak`、`scratch/arms/EXP16`~`EXP19`、`scratch/arms/EXP22`
  - 对应 `Stage 1` 报告：`scratch/skill-report/`；体检日志：`scratch/logs/`。
