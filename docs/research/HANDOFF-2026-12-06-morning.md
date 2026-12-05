# HANDOFF · 2026-12-06 00:3x（12-05 通宵班中段的交接账 · v2.2.8 已出厂）

> **时点**：12-06 02:0x（v2.2.9 出厂后） ‖ **基线**：本文件随 `v2.2.9` 一起提交
> **池**：**40 枚（`hard 20 / soft 20`）**，规则指纹 `2c3a6ca8`，`v:92 / arch S1o / obs6`；今晚净增 4 枚（`EXP2-JNDR64-RING` 一替一 ‖ `EXP21-PROTH2-THREAT-2P` / `P12a2-TANK-2P` / `COMBO2P-TRANS-PPO` / `A6W64-MINE-PPO` 纯加入）
> **夹具**：`fx-pool1203b → fx-pool1205a（37 枚）→ fx-pool1206a（40 枚）`，两次都做了全池 Stage-1/2 重扫（§7/§8：新批次不混表）
> **在册账**：`tools/diff-ladder-claims.mjs` 的 `sig` 与三族读数已按 37 枚重测（`multi +3.93/+6.80`、`long +4.80/+11.60`、`2p +5.40/+7.08`，全部 ≥2σ）


## 〇之补 · 02:0x 增量（v2.2.9 出厂账）

- **覆盖净增（枚数）**：`proto 5→9` ‖ `tank 6→7` ‖ `mine 5→6` ‖ `taunt 5→6` ‖ `transfer 5→6`，九个追踪键**枚数零倒退**；珠闭环 14 枚 / 天火闭环 8 枚数量不变；Stage-1 均值 `hard 51.14% / soft 42.00%`。
- ⚠ **口径更正（用户 12-06 指出）**：§155 是**按比例**判定，不是比枚数。按 `round(N/5)`，40 枚池的线是 8（`armor/tank` 按 10/36 ≈ 11）：达标只有 `proto 9`、`firestorm 11`；**`laserEye` 从 36 枚时的达标被加包挤成 7/40 未达标**。⇒ 纯加入的净贡献远小于我以为的，**后续一律走换包（`N` 不变）+ 一枚包带多个不互斥键**；`docs/METHODOLOGY.md` §155.2 已改成比例口径，`coverage-whatif.mjs` 的线改成从比例现算（`lineOf(k, N) = round(N × ratio)`）。
- **还差的**：`armor 5/10`、`cannon 4/7`、`miniT 5/7`。原因是母本侧的 2P 底子（`armor` 的三个母本 2P 只有 68.6~73.3%，`miniT` 只有 `TMW64-CHAIN-B2-PPO` 一个母本且 65.7%）⇒ 母本自己不合格，同胞臂继承了不合格。下一班要么先修母本的 2P（一轮只治 ≤2 格），要么走教师迁移 + 两段 PPO。
- **被行为闸挡下的一枚**：`P16a`（`TFW64-COMBO3-PPO`）2P 20/20、ArenaB +64.41，但 G4 判它被「珠爆发」一行以 67%>60% 打穿 ⇒ `pool-add` 拒绝自动成员。**没有用 `--invite` 绕闸**；`P21a` 是专治这一格的腿（`arms33.sh`），跑完再判。
- **本班自伤并已修好的一条**：并行跑两条入池链 ⇒ 后跑的 `pool-add` 用 01:37 的 `loadMap()` 快照在 01:47 写回，覆盖掉先前入表的 `A6W64-MINE-PPO` 行，并吃掉它在 `pool-seat-90210.tsv` 的两排。**入池链的读改写没有锁 ⇒ 必须串行**；已按 `pool-history.tsv`/`promote.tsv` 补回行、按 canonical 复算补正 `seatKill`，`check-canonical-seat 40 枚 × 1 对` 与 `pool-add --audit bad=[]` 都过。
- **在跑/待收**：`P21a`（G4 修复）、`P22a`（armor/tank 臂的 ecoMix=0.25 收口，`P20a` 只剩 `reflectmix` 一格且母本本来也挂这格）。产物都在 `scratch/arms/`，读数在 `docs/research/evidence-2026-12-05-nightprep/arenaB-*.json`。

## 一、本班已经落地的（都已提交并推送）

1. **`a56f296e` v2.2.8 池手术**：`EXP2-JNDR64-RING`（`wid f03a21278fda77a7`）一替一退役 `JN-DR`；`EXP21-PROTH2-THREAT-2P`（`wid 9fe3a6d4bb4903de`）**纯加入** `hard`。
   `§155` 现账：`armor 5 / tank 6 / cannon 4 / proto 6 / miniT 5 / mine 5 / transfer 5 / taunt 5 / laserEye 7 / firestorm 10`；珠闭环 **14** 枚 ‖ 天火闭环 **8** 枚（都没赔）。定向门：`ship-pool 1/1 ‖ meta-repo 13/13 ‖ meta-lint 3/3 ‖ ship-promote 19/19 ‖ ship-artifact 1/1 ‖ ship-feas 10/10 ‖ ui-contract 8/8 ‖ rebuild-map 104 PASS/0 FAIL`——**不是整轮**。
2. **`5615a8e5` 教师迁移研究**：见 [`FINDING-2026-12-06-teacher-transfer-channel.md`](FINDING-2026-12-06-teacher-transfer-channel.md)。要点：**蒸馏能把零先验键 0→92~120 格（20 秒）**，但纯克隆把 Arena B 打到 **−47 ~ −110pt**；接 4000 局 PPO 能买回约 38pt 且键不洗（`P7a`），但 2P 仍挂 3 格。对照 `P6d`（只去注入通道）证明**管线本身近乎恒等**（Arena B +23.04 vs 母本 +19.52）。
3. **裁量入账**：`D-39`（入池授权转常态 + 四条判线）、`D-40`（动作形态放开：纯加入 / 一换二 / 重划强弱带）。
4. **新量具**（都在 `docs/research/evidence-2026-12-05-nightprep/`）：
   - `coverage-whatif.mjs`——换包前后的池覆盖 what-if，目标值**现读 `docs/METHODOLOGY.md` §155.2**；`--slot` 给"顶掉每枚的代价"，`--evictable` 给独占键。
   - `seat-append.mjs`——把 `probe-human-seat` 的输出并 canonical 批表（标签取自表头、同键覆盖不追加、`--verify` 先复尺）。
   - `p4-read.mjs`——同量程臂/母本逐键对照。

## 二、明天/下一班**别再踩**的（都是本班实测，不是推测）

| 做法 | 后果 | 出处 |
|---|---|---|
| 在 `armor` 只有 2 格的母本上 `--unlock=armor --shapeKey=armor:0.08 --shapeModes=long` 拉藤甲 | **`armor 2→0`**，把母本唯一的目标键练没（win 反涨 3.9pt，是"强度换覆盖"的反面教材） | `P2a-PGW64C3-ARMOR` |
| `--shapeKey=<键>` **不带** `--shapeModes` | 奖励穿透到 `2:multi` ⇒ 2P 桌狂按该键、考卷塌（`EXP18` 同族复发；本班 `P2b` 就是这么把 reflect/tank 三格练成 0% 的） | `arms14.sh` P2b 行 |
| 抛光阶段开 `--ecoMix>0` | `useEco` 分支 `continue` ⇒ 固定天敌整程不出现，2P 那几格纹丝不动 | `ppo-worker.mjs:209` ‖ `MEASUREMENTS.md` §7.11 |
| 只跑单粒 seed 判 Arena B 生死 | 同一枚 6 粒中位与单粒可差 ±15pt（`PG-CN` 82200=57.65 而中位 30.38） | `D-38` |
| 蒸馏臂再续**第二段** PPO | `selftest3` 腿C 解析/数值梯度单点分歧（rel 0.37）⇒ 入口预检直接拒跑。要么少蒸馏+一段 RL，要么先修腿C 的判据 | `P8a-P7A-R8K` 日志 |
| 用 `widen-pack --noise=0` 的扩容件当起点 | 新增行入边 0 且出边恒 0 ⇒ 梯度恒 0（11-30 那批"蒸馏全负"部分就是这个 confound） | memory「widen-pack --noise=0 是死容量」‖ `requireLiveStart` |

## 三、正在跑的队列（00:35 时点）

- **P5 三枚（按挂科格点名喂天敌）**：`P5a` 已测 2P **89.13%**（挂 `reflectmix 12.5 / defreflectgun 47.5 / beadburst 52.5`，比 `P3d` 的 5 格 ≤45% 收窄 11.5pt），s1/座位/ArenaB 在跑；`P5b`/`P5c` 排队。
- **P8（蒸馏剂量 × 回血量）**：`P8a` 被腿C 挡下；`P8b`（60 步蒸馏→8000 局）已出，测量在跑；`P8c/P8d`（20 步蒸馏→8000 局）在跑。
- **P9（贴贴训没 + 缺口键注入，原地替换）**：学生 = 17 枚"用 curse 但天火从未闭环"的包里挑的 `TM-S5-a40`（curse 26 格 / 引爆 0）与 `TN-PPO-P2`，注入 `armor`；`TF-DEWASTE-A1` 注 `tank`。三段式：`widen-pack --hid2=64`（默认噪声，`--audit` 验活）→ `--teacher=packNoCurse:<自>` + `--teacher2=<键> --teacher2frac=0.55` 60 步 → PPO 6000 局 `--ecoMix=0`。
- **P10**：对 `P5a` 剩下三格再点一次名，对照 = 同起点同剂量但不点名。

产物一律在 `scratch/arms/<名>.bak`（`.gitignore` 内），Stage-1 报告在 `scratch/skill-report/`，日志在 `scratch/logs/`，6 粒读数在 `docs/research/evidence-2026-12-05-nightprep/arenaB-*.json`。

## 四、结构性账（决定了"下一步该训什么"）

- 37 枚里 **11 枚一个缺口键都不带**（`DGW64-PPO / FS-PPO-6K / LES2-PPO-6K / LES2W64-BEAM-C4-PPO / RING-PPO-P2 / DG-PG2-SOFT-A3 / FS2-LE26 / LEW64-BEAM-C2-PPO / LEW64-SOFT-KIT / PUR-DR / RD-PG`）⇒ **原地给这 11 枚各长一个缺口键 = 不顶人、不加池的净增路径**；但它们里面 7 枚是珠闭环包、6 枚是天火闭环包，直接蒸馏会把闭环换掉（本班实测），所以走 P9 的"贴贴训没 + 注入"复合形状更划算。
- 缺口键之和 40 → 目标 62（`armor/tank` 各差 5/4，其余六个键各差 2~3）⇒ **单靠顶替补不满**，要么加池（用户已允许，代价是抽签稀释与体积），要么让原地升级真的成立（P9 这条）。
- 池里**没有任何一枚独占某个目标键**；"顶掉它不掉线"的槽位只剩 `RD-PG` 与 `RING-PPO-P2`（`DGW64-PPO` 已被本班账留着）。

## 五、留给用户的三件待裁（本班已按授权执行，但这三条超出裁量范围）

1. **纯加入的"克隆稀释"边界**：`EXP21` 与母本 `PROTW64-H2-SOFT` 同族，`proto` 那一格增量含"两枚相近的包都会用 proto"。要不要规定"新入池成员与在册成员的 wid/行为距离下限"？（现量具能算：`pool-xray.mjs` / `behav-shift.mjs`）
2. **`payoffW` 的记功名单是否扩**（`ppo-worker.mjs:411` 硬编码 10 键）：名单外的键（`ring/bigT/holo/curse/jinshield`）只能靠 `--shapeKey` 通道练成家，而它**不条件化**（0/4）。扩名单要给哪些键配"环境成立才付账"的分支，需要镜像对照。
3. **`miniT / railgun / rod` 是否从政策里摘掉**：`§155` 给 `miniT` 定了 7 的目标，但 `firestorm/curse` 已达标/不追，池里 `miniT` 只有 5；如果 `miniT` 其实不重要，把目标降到"不追"能省掉一整条臂族。
