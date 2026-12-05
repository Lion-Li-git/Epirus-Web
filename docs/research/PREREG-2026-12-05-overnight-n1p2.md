# PREREG · 2026-12-05 通宵班 · 按 `HANDOFF-2026-12-05-night-plan.md` 的 P1/P2 开臂（判线跑前写死）

> **时点**：12-05 22:4x（`date` 现读）· **基线**：`709e742c`（含白班 `8ffbb65b` 的计划与我的晚间小修）
> **池**：36 枚（hard 16 / soft 20），**本班默认不动池**——入池要用户点名（P0 未授权）
> **政策尺**：覆盖只看 `docs/METHODOLOGY.md` §155.1（`stage1 coverage>0` 的包数；目标 `armor/tank=10`、其余 `7`）
> **验收链**：按 **D-38 六环**，缺一环不算过；`arena-noise-floor` 必须 **6 粒**（单粒 82200 已知会抽极值：`PG-CN` 57.65 vs 6 粒中位 30.38pt）

## 〇、开臂前的硬前置（本仓已付过学费的三条）

1. **起点宽度必须"活"**：`hid2=24` 的母本一律 `widen-pack --hid2=64`（**默认 `--noise=0.05`，严禁 `--noise=0`**），
   再跑 `widen-pack --audit=` 核到「死的新增行 0/40」。本班已备好四枚：
   `N125-TM-S5-a40-w64L.bak` ‖ `N125-TF2-RD-w64L.bak` ‖ `N125-TK-FIELD-H2-w64L.bak` ‖ `N125-RING-PPO-P2-w64L.bak`（全部 `--audit` 验活通过）。
   ⚠ 入口还有两道闸会拦：`requireWidened`（旧宽度）与 `requireLiveStart`（死容量起点）——**不要用 `--allowDeadWidth=1` 绕**，绕过去产物禁止入池。
2. **`--ecoMix` 的坑**（`ppo-worker.mjs:209` 的 `continue`，账见 `docs/MEASUREMENTS.md` §7.11）：
   它生效的局里 `poolOpps` 与 `arena2.roster` 固定天敌**一个都不喂** ⇒ "2P 那几格没动"可能是**整程没遇过**。
   ⇒ 本班所有臂都要在 `.bak.meta.json` 里留 `ecoMix` 值，且**抛光环节一律 `--ecoMix=0`**。
3. **`--shapeKey` 的语法边界**（`ppo-worker.mjs:96-103`）：在册的合法形态只有
   `cannon3` ‖ `proto#threat` ‖ `proto#quiet` ‖ `tank#shield` ‖ `tank#bad` ‖ `curse#blocked` ‖ `curse#landed` ‖ 裸键名；
   **其它 `x#y` 会被静默改写成 `charge#<y>`**（夜班踩过：`ring#threat` ≠ ring）⇒ 本班只用上面这些形态，写之前先对着这行核。
4. **不重跑已证伪的路**（§五 的黑名单 + 夜班 §七之十一）：0 先验母本上盲开 `--unlock`（EXP7/8/11）、
   `supfit-gd` 弱 2P 教师蒸馏（EXP9/10/13）、`PG-CN` 上 `--clearW=0.20`（EXP14）、`TAR9` 上 `--ecoMix>0`（EXP15/16/22）、
   不限 `--shapeModes` 的 `armor:0.10`（EXP18）、PPO 加剂量（S 队列不单调）、蒸馏换通路（Q 队列全负）、
   **按"母本 av 15~25%"选靶**（Y 队列样本外 1/4，规则已作废）。

## 一、N1/N2（计划 P1）：把 `EXP12-PGCN64-TANK` 的 2P `reflectmix 0%` 修回来

起点 `scratch/arms/EXP12-PGCN64-TANK.bak`（`4175c418b984c614`，`hid2=64` 活）· 4000 局 · seed 1205 · `workers=8`

| 臂 | 配方 | 与另一发的差别 |
|---|---|---|
| `N1-EXP12-POLISH` | `--ecoMix=0 --anchorKlW=0.08 --klCand=0.06 --payoffW=0.42 --unlock=tank --unlockProb=0.06 --arenaShapes=2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1` | 默认混合对手池 |
| `N2-EXP12-NAMED` | 同 N1 加 `--arenaPool=names:reflectmix,reflecttank,reflectspam,guardgun,heavyfire,tankline,human:rule,pack:PG-CN,pack:JN-DR` | **定向喂失败基准**（名字全部在册，`roster-lib` 对未知名当场拒） |

**判线（跑完照此判，不许事后挪）**：
① `Stage-1` 保住 `tank ≥5 格` 且 `cannon ≥15 格`（掉出即否，别只看 winRate）；
② 2P 考卷 **20/20** 且 `reflectmix > 50%`（这是本次唯一目标）；
③ 2P 规则替身输率 **≤5%**；
④ `arena-noise-floor` **6 粒中位 ≥42pt**；
⑤ 人席 `90210/90211 seatKill=0`；
⑥ `promote --dry exit 0`。
⇒ 六条全过才进"待裁入池"清单；**任一条不过就记为失败并停线**（AGENTS §19：失败臂也要留读数和落盘）。

## 二、P2 第一段（计划 P2.1/P2.2/P2.3）：只在 **2P 底子健康** 的非 0 先验底座上开

**先摸底后开臂**（`promote-champion2p --dry --games=40`，日志落 `docs/research/evidence-2026-12-05-nightprep/`）：
门槛 = 2P **≥17/20 且最差基准 >50%**；不达标的底座**直接跳过，不许"先练了再说"**（EXP15/16 的教训）。

| 目标键（§155 缺口） | 拟用底座 | 第一段配方（6000 局） |
|---|---|---|
| `armor`（5→10）+ `cannon`（4→7） | `PGW64-FIRE-C3-PPO`（`armor:2`、`cannon:109`） | `--ecoMix=0.45 --payoffW=0.42 --unlock=armor,miniT --unlockProb=0.12 --shapeKey=armor:0.08 --shapeModes=long` |
| `proto`（5→7） | `LES2-PROTO-SOFT`（`proto:2`）‖ `PROTW64-X1-SOFT2`（`proto:16`），**挑 2P 好的那枚** | `--ecoMix=0.45 --payoffW=0.42 --unlock=proto --unlockProb=0.12 --shapeKey=proto#threat:0.18` |
| `transfer`/`miniT`（各 5→7） | `TMW64-CHAIN-B2-PPO`（`transfer:27 miniT:20`）优先；`TM-S5-a40`/`TF2-RD` 用已验活的 `-w64L` 副本 | `--ecoMix=0.45 --payoffW=0.42 --unlock=miniT --unlockProb=0.12 --shapeKey=miniT:0.10 --shapeModes=multi4` |
| `tank`（6→10） | `PGW64-ECO3`（`tank:15`）；`TK-FIELD-H2` 仅在 2P 摸底合格时用 `-w64L` 副本 | `--ecoMix=0.45 --payoffW=0.42 --unlock=tank --unlockProb=0.12 --shapeKey=tank#shield:0.10 --shapeModes=long` |

**判线（每一枚都同一条，先验后入）**：
① **§155 政策尺净增 ≥1 个包**（目标键 `stage1 coverage>0` 的池枚数，不是某枚包用得更勤）；
② 该键 `stage1` 格数相对母本 **+≥15 格**（120 格分母，低于这个量级的算噪声级提升，别当成果）；
③ 2P 考卷 ≥17/20 且无基准 ≤50%；④ 2P 规则替身 ≤10%；
⑤ `arena-noise-floor` 6 粒中位相对母本 **≥−3pt**（不许用强度换覆盖）；
⑥ 人席 `seatKill=0`；⑦ `promote --dry exit 0`。
⇒ ①②③④⑤⑥⑦ **全过才写进"待裁入池"**；只要 ①② 不过，**同配方不重试第二枚**（AGENTS §15：重证已有结论的臂不许跑）。

## 三、本班**不做**的事

- 不动池、不改名册、不打 tag、不发 Release（P0 需要用户授权；未拿到就只做测量）。
- 不改 `js/` 产品面（含 `policy2.js`/`arch2.mjs` 孪生账）。
- 不给 `ppo-worker.mjs:411` 的 `payoffW` 名单补新键（那是训练实现 + 新判据，AGENTS §15 要求镜像对照 + 用户点名）。
- 不加新门禁：本班只跑既有六环；若需要新判据，写进 FINDING 交白班裁（记忆在册：可以加但尽量少加，多件并一条断言）。
- 清理一律"挪不删"（AGENTS §24），挪前先对 `champion-map/data/registry.tsv`。

## 四、判后记录（边跑边记，跑完再定"待裁入池"）

**2P 摸底（开臂前，`--games=40`）**——计划里点名的底座**没有一枚 20/20**，按 ≥17/20 重排：

| 底座 | 2P 均值 | 丢的格（≤50%） | 计划里的位置 | 本班处置 |
|---|---|---|---|---|
| `PGW64-FIRE-C3-PPO` | 88.38% | `reflectmix 0%` ‖ `beadburst 0%` | P2.1 主力 | ✅ 入选（18/20） |
| `PROTW64-X1-SOFT2` | 85.63% | `tankline 47.5%` ‖ `reflectmix 37.5%` | P2.2 之一 | ✅ 入选（18/20，**取代 `LES2-PROTO-SOFT`**） |
| `TF2-RD` | 83.25% | `reflectmix 7.5%` ‖ `defreflectgun 27.5%` ‖ `beadburst 10%` | P2.3 之一 | ✅ 17/20（用已验活 `-w64L`） |
| `TK-FIELD-H2` | 83.25% | `breakdef 0%` ‖ `guardgun 22.5%` ‖ `reflectmix 0%` | P2.4 备选 | ✅ 17/20（同上） |
| `LES2-PROTO-SOFT` | 76.44% | 4 格（含 `defreflectgun 0%`） | P2.2 之一 | ⛔ 落选（16/20） |
| `PGW64-ECO3` | 80.50% | 4 格 | P2.4 之一 | ⛔ 落选（16/20，要先抛光） |
| `TM-S5-a40` | 74.63% | 6 格 | P2.3 之一 | ⛔ 落选 |
| `TMW64-CHAIN-B2-PPO` | 65.69% | **7 格**（`guardgun/reflectmix/defreflectgun/beadburst` 全 0） | P2.3 首选 | ⛔ **落选——计划把它排在 miniT/transfer 首选，实测它 2P 最差** |

⇒ **池级新弱点**：8 枚里 **7 枚在 `reflectmix`/`beadburst` 上 ≤10%**——这不是某枚包的毛病，是**整池对"反弹流 + 爆珠"这一类的通盲**；
N1/N2 正是冲它开的（`EXP12` 唯一缺陷就是 `reflectmix 0%`）。

**N1/N2（4000 局抛光，`--ecoMix=0`）**：

| 臂 | 2P 考卷 | Stage-1 | 人席（90210） | ArenaB 6 粒 | 判线 |
|---|---|---|---|---|---|
| `N1-EXP12-POLISH.bak`（`bbdbaa9434a4a043`） | **97.13% / 最差 72.5% / 20-20 过门**（`reflectmix 0→97.5%` ‖ `beadburst 0→92.5%`） | winRate **58.00%**（母本 `PG-CN` 51.08）‖ `tank:9` ‖ `cannon:36` ‖ `ring:21` | ⚠ **三格反弹系 30.0%(multi)/37.5%(long)**（`全程刷反弹`/`攒钱+反弹`/`重火力+反弹`） | **中位 39.45**（spread 31.57 ‖ 6 粒 20.43~52.00） | ⛔ **④不过（39.45 < 42）‖ ⑤不过** ⇒ **不入"待裁"** |
| `N2-EXP12-NAMED.bak`（`4fa6ae3e79ef1343`） | **90.25% / 最差 2.5% ⇒ 不过门** | 并集 21/30 ‖ `switchJs` 0.0964 | 待抄 | **中位 35.13**（spread 21.94） | ⛔ ②④⑤ 全不过 ⇒ **直接否**（与 N1 唯一差别就是点名天敌串） |

⇒ **已可下的结论（不需要等 ArenaB）**：抛光阶段**不要**用 `--arenaPool=names:` 点名天敌——
N1/N2 除它以外配方逐字相同，2P 从 97.13% 掉到 90.25%、最差格从 72.5% 掉到 2.5%。
⇒ 机制上讲得通：点名表把 20 个基准里的一部分挤成了"整程只遇天敌"，**其余基准整程没遇过**（与 §〇.2 的 `ecoMix` 同型：**不是练不动，是没测过**）。
⇒ **本班第一个成型的判决（不必再花 8 分钟跑 `promote --dry`）**：`EXP12` 那条"抛光修 2P"的路**不是免费的**——
   `--ecoMix=0` 4000 局把 2P 从 `19/20`（`reflectmix 0%`）修到 **20/20**、`Stage-1` 还涨到 58.00%（`tank:9`/`cannon:36`），
   **但 Arena B 6 粒中位从 `EXP12` 的 45.69pt 掉到 39.45pt（判线④要 ≥42）**，且**人席三格反弹系仍是 30/37.5%**（判线⑤）
   ⇒ 两枚都不进"待裁入池"；`reflectmix/beadburst` 在**考卷**上修好了，**在真桌（人席反弹墙）上没修好** —— 这正是 `D6`/`U2` 同族的老病：**考卷分数 ≠ 打不开铁桶阵**。
⇒ 下一步（今晚）：既然弱点是"反弹墙"，臂要开在**打墙**上而不是**考卷格**上——用 `--arenaShapes` 保 `long` + `--shapeKey` 只在 `multi4`（N1 的 `beadburst` 已 92.5%，缺的是 `reflect*` 一族），
   并把 `armor`/`cannon`（P2.1 的 `PGW64-FIRE-C3-PPO`，18/20）那条按计划推进。

## 复现

```
bash docs/research/evidence-2026-12-05-nightprep/arms14.sh N1      # N1/N2 抛光对
bash docs/research/evidence-2026-12-05-nightprep/arms14.sh P2      # P2 第一段（按摸底结果挑底座）
bash docs/research/evidence-2026-12-05-nightprep/measure14.sh      # 统一量具（60 局/格 av + 6 粒 ArenaB + 2P + 人席）
node docs/research/evidence-2026-12-05-env-coverage/queue-read.mjs --key=<键> ...   # 逐桌对照打勾
node docs/research/evidence-2026-12-05-env-coverage/home-delta.mjs --pool=pool60.tsv --pairs=...  # 家账
```
