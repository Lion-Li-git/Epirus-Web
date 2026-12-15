# FINDING — 2026-12-15 技能提效与风格分散训练实验（未改正式池）

> **基线**：`v2.3.17`（`c25e7c6f` ‖ 27 枚现役池 `hard 13 / soft 14`）
> **改动代码**（默认关闭，已通过同 seed `wid` 不变性、`selftest2` 38/38 与 `selftest3`）：
> - [`training/proto2/ppo-worker.mjs`](../../training/proto2/ppo-worker.mjs)、[`training/proto2/ppo-train.mjs`](../../training/proto2/ppo-train.mjs)：新增可选 `--holoPen` 与 `--minePen`（默认均 `0`）。
> - 实验产物均在被忽略的 `scratch/arms/`（及 `scratch/eval/`、`scratch/dry-batch/`），**正式冠军池与 `pool-members.tsv` 暂未改写**。

---

## 一、现役 27 枚池双诊断（提效盲区 + 行为聚团）

1. **`holo` / `mine` 训练期奖惩盲区**：
   - `ppo-worker.mjs` 原 `--wastePen` 与 `payHit` 仅检查 `e.to === seat`，对施放到队友/他席的全息屏障 `HOLO` 完全无正奖、无惩罚，也无 `AnchorBuf` 解锁排重——导致多枚自带高 `--wastePen` 的包（如 `V2-E3B-F60-PPO` 862 手、795 手送防席、`COMBO5K-MULTI-PPO` 581 手）把 `holo` 当成零惩罚泄压口。
   - 地雷 `mine` 全池 Stage-1 中 `PFSP-C1-CANMINE`（123 手 `trig=32.5%`）与 `CMB-9101`（87 手 `trig=25.3%`）有效，而 `A6W64-MINE-PPO`（271 手 `trig=8.6% / exp=232`）、`H5-MINEARM-SNAP`（166 手 `trig=4.8% / exp=155`）、`V2-EC3A-MINE-PPO`（115 手 `trig=2.6% / exp=112`）大量在低威胁/小人数场景空过期。
2. **聚团分布基线（27 枚池）**：
   - **30 牌 Stage-1 分布 JSD**：最近邻 `min=0.0175 / P10=0.0239 / med=0.0374 / mean=0.0580`；`JSD<0.02` 有 `1` 对、`JSD<0.05` 有 `9` 对。最紧 5 对为：
     1. `PFSP-A1-LES2 ↔ V2-FS-CLEAN` (`0.0175`, hard+hard)
     2. `H6-ARMFS-HRD ↔ V2-ARMFS-CLEAN` (`0.0239`, hard+soft)
     3. `LEW64-BEAM-C2-PPO ↔ LEW64-SOFT-KIT` (`0.0242`, soft+soft)
     4. `COMBO5K-MULTI-PPO ↔ V2-E3B-F60-PPO` (`0.0267`, hard+soft)
     5. `P12a2-TANK-2P ↔ PGW64-ECO3` (`0.0285`, hard+hard)
   - **87 维行为签名欧氏距离**：`A6W64-MINE-PPO ↔ H5-MINEARM-SNAP` 以 `0.9484` 居全池第一近。

---

## 二、机制与不变性验证

- **`--holoPen`**（默认 `0`）：在决定当前回合界限 `[ev0, nextAction]` 上统计目标 `t` 的 `原型制御` 格挡/反伤分值；命中 `pts > 0` 给予 `effPayoffW`（含 `lethalSaved` 加成），`pts === 0` 时对 `selfProto` / `ambiguousHolo` / 非 prep 普通目标 / 防御动作目标扣 `-holoPen`，**不罚** `PREP` 链招目标（`ring/charge/curse/firestorm/mine/rod/bigT/cannon`）；并在 `--holoPen > 0` 时将 `R.SK.HOLO` 从 `AnchorBuf` 排除，避免旧策略锚点把盲目全息拉回。
- **`--minePen`**（默认 `0`）：追踪 `mineArm / mine / purify / mineExpire`：自覆盖一律扣 `-minePen`；自然过期仅在 `alive <= 3 || protoIncoming === 0`（小桌或无压空门）扣 `-0.75 * minePen`，避免误伤 `5P/8P` 混战正当埋雷。
- **默认路径逐位不变性（`AGENTS.md` §17）**：`V2-MINI-CAN-ARM8` 同 seed=`9911`（`games=96, payoffW=0.4, wastePen=0.2`）改前 `_inv_before.bak` 与改后两次 `_inv_after.bak` / `_inv_after2.bak` 的 `wid` 均逐位同为 **`f414d06e6fdbb345`**；`selftest2` 38/38 通过。

---

## 三、全项过门候选汇总（均可直接走 `一替一` 准入）

> 下表候选全部跑完且通过：**`2P` 考卷（20/20 >50%）** + **`promote-champion --dry`（`exit=0`）** + **双 seed 人席 `90210/90211`（`seatKill = 0`）** + **Stage-1（`c25e7c6f`）**。

| 候选包 (`scratch/arms/`) | 建议替补槽位（档） | `2P` 均/最差 | `promote --dry`关键读数 | 人席 `90210 / 90211` 最大胜率 | 提效与风格分散收益 |
|---|---|---|---|---|---|
| **`DIV-LES-P1.bak`** (`wid=be3ee85ba04a12f5`) | `PFSP-A1-LES2` (`hard`) | `96.00% / 52.50%` | `exit=0`；`5P 73.7%`；`8P` 配对 `multi +2.9 / long +13.6pt`；`G4≤27%`、`G5 0%/1%`；珠 `94.0%`、天火 `87%` | `3.5% / 2.0%` (`0杀`) | 消掉全池 **#1 JSD 重复对 (`0.0175`)**，与 `V2-FS-CLEAN` 拉开至 **`0.0342`**（翻倍）；`laserEye` 覆盖 `23→29`（14 次集火命中、`effectRate 50.9%`） |
| **`DIV-LEW-P1.bak`** (`wid=7d0bdcd84f5242fd`) | `LEW64-BEAM-C2-PPO` (`soft`) | **`98.13% / 70.00%`** | `exit=0`；`8P` 配对 `multi +9.3 / long -7.9pt`；**`G4/G5` 全 `0.0%`**；珠 **`98.4%`**（4045/4154）、天火 `100%` | `4.0% / 10.0%` (`0杀`) | 消掉 **#3 JSD 重复对 (`0.0242`)**，与 `LEW64-SOFT-KIT` 拉开至 **`0.0541`**（>池中位数）；`laserEye 82` 格、`focusHits=179`、集火光束流 |
| **`DIV-H6-P2.bak`** (`wid=0d6b000ec6378617`) | `H6-ARMFS-HRD` (`hard`) | **`98.00% / 80.00%`** | `exit=0`；`5P 74.9%`；`G4≤3.7%`、`G5 0%/0%`；`E=18%`、`墙 18.1/局` | `14.0% / 12.5%` (`0杀`) | 消掉 **#2 JSD 重复对 (`0.0239`)**，与 `V2-ARMFS-CLEAN` 拉开至 **`0.0530`**；`tank` 覆盖 `19→41`、`armor:7`（注：`hard` 天火降至 `3` 仍达线、`fs` 闭环 `-1`） |
| **`HOLO-MINI8-P4.bak`** (`wid=317ec99e6ea16d70`) | `V2-MINI-CAN-ARM8` (`hard`) | **`98.63% / 75.00%`** | `exit=0`；`5P 62.5%`；`G4[long] 33.7%`、`G5 24%/2%`；珠闭环 `100%` | **`6.0% / 5.5%`** (`0杀`) | **真实池 `holo` 盲出砍降 93%**：普通动作白送 `43→3`、净亏 **`-38.5 → -3.0`**（Stage-1 `122→2`）；保留 `cannon:75 / taunt:40 / miniT:4`；非自身最近邻 **`0.1031`** |
| **`MINE-H5-P4.bak`** (`wid=0dd1737469856ebf`) / **`MINE-H5-P1.bak`** (`wid=b058bded422d6bf8`) | `H5-MINEARM-SNAP` (`hard`) | `P4: 97.50% / 62.50%`<br>`P1: 95.00% / 52.50%` | `P4`: `exit=0`、`5P 74.1%`、`8P` 配对较 P1 `+10.7/+12.1pt`、`G5 1%/1%`<br>`P1`: `exit=0`、`5P 75.7%`、`8P` 配对较母本 `+2.1/+3.6pt`、珠 **`76.2%`** | `P4: 8.0% / 8.0%`<br>`P1: 6.5% / 6.5%` (`0杀`) | `P4` 彻底拆散 **#1 87 维聚团（`A6W64↔H5 0.948`）**、与 `H5` JSD 移出 `0.0815`、全池最近邻 `0.0474`、`cannon 1→14`、`mine:7`（注：`P4` 真实池地雷少且 Stage-1 珠闭环落至 `14.8%`，若要兼保 `76.2%` 珠闭环 + `mine:14` 可选 `P1`） |

> **现役全池 5 项同时一替一后的无改盘仿真（`27` 枚）**：
> - `nnJSD min` **`0.0175 → 0.0267`**、`nnJSD median` **`0.0374 → 0.0530`**（**+41.7%**）、`JSD < 0.02` 对数 **`1 → 0`**、`< 0.03` 对数 **`5 → 2`**、`< 0.05` 对数 **`9 → 6`**。
> - `§155` 全池十项配额（线 `round(27/5)=5`）：`armor:15 / tank:16 / proto:11 / transfer:7 / taunt:10 / laserEye:6 / firestorm:7 / cannon:8 / mine:5 / miniT:7 (+1)`，十项全达标。

---

## 四、仍在观察的边界（未过门但已拆清机制）

1. **`V2-E3B-F60-PPO` 全息治理系列（`HOLO-E3B-P2/P3/P3b/P4/P5`）**：
   - `--holoPen` 配合去 `AnchorBuf(HOLO)` 已验证有效：`P3` 将 Stage-1 `holo` 从 `862 → 108`、`P4` 进一步压到 `14`（**-98.4%**），真实池白送从 `20/10` 降到 `2/0`（`8P` 真池在 `P3` 达 `69.3%/69.3%`，与 `COMBO5K-MULTI-PPO` 拉开到 `JSD>0.0445`）。
   - **唯一门槛冲突**：原母本继承的高防开局惯性触发 `E 无威胁摆架势 75% > 60%`（`P2/P3`）；加大 `--zeroThreatDefPen=0.16..0.35 + defTax` 可把 `E` 降至 `25%`，但同步放开锚点会让策略弃防转环并在 `G4[珠爆发]` 翻车（`P3b 65%/73%`, `P4 60%/98%`）。后续只需在 `P3` 基础上仅加 `--zeroThreatDefPen=0.14` 且**保留 `guard/bagua/proto` 高 `anchorKlW=0.12`**（并把 `beadburst` 放进高权重训练格）即可同时过 `E` 与 `G4`。
2. **`HOLO-MINI8-P2` vs `HOLO-MINI8-P4`**：
   - `P2` 在 `Stage-1` 把 `holo.netEffectRate` 推到全库新高 **`+219.2%`**（`effectRate=292.3%, lethalSaved=6`），且过 `promote --dry` 和 `2P 98%`，仅 `90210 long 全程刷反弹 34.5%` 未过人席；`P4` 通过两段 `long reflectspam` 精调已彻底降回 `6.0%/5.5%`，但同时几乎停用了 `holo`（`2` 次）。后续若想兼具 `P2` 的高含金量救场与 `0杀`，只需从 `P2` 直接补 `long reflectspam`（不再叠 `clearW` 压缩 `holo`）。
3. **无外挂下 `holo` 真实池正净值的上限**：
   - `setSupportPrior(0)` 下，混沌 `5P/8P` 真池里 `~85%` 的普通目标受随机集火切换与他席同放全息（`ambiguousHolo`）影响仍容易落空；因此裸策略的最优均衡是先砍掉 90%+ 的盲目赠送（`HOLO-MINI8-P4 / HOLO-E3B-P4` 已做到），仅保留高确定性场景出盾。
