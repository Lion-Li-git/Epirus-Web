# 2026-12-07 白班交接：条件 `mirror` 恢复 + 全池 26/26 `h64`

> 接续 `ef4f7654`（`v2.2.21`），应用户要求恢复 1–2 个条件过关的 `mirror` 包，并顺带清退池内最后 2 枚 `h24` 旧件（`PG-CN` 与 `TK-FIELD-H2`）。完工时间 `2026-12-07 11:00 CST`，发布 `v2.2.22`。

## 一、训练侧改动与 Rule 17 核对

- [training/proto2/ppo-worker.mjs](file:///d:/code/Epirus-Web/training/proto2/ppo-worker.mjs) 与 [training/proto2/ppo-train.mjs](file:///d:/code/Epirus-Web/training/proto2/ppo-train.mjs)：
  - 为 `--unlock=mirror`（非 `all` 缺省集，保持已有 `all` 行为不变）增加条件解锁（`aliveLen >= 3`、双目标有效且不自指，且复制源满足 `lastSkill===CHARGE` / 高价值可复制招 / `ep>=2`）；
  - 为 `e.type === 'mirror'`（`MIRROR_GOOD`）及 `e.type === 'mirrorCopySelf'`（`RING/ARMOR/PROTO/MINE/ROD`）接入 `payHit` 豁免与正向 `payoffHits.mirror` 奖励；
  - 将 `R.SK.MIRROR` 纳入 `wastePen` 惩罚集合（阻止 3 费打成 `mirrorNoEffect` 或复制 `ji/guard/charge`）。
- Rule 17 默路径同源检验（`DGW64-PPO.bak --seed=1 --games=48 --allowNoPayoff=1 --workers=1`）：改动前后均产出同一权重标识 `wid=e535428256faa38f`。

## 二、两枚入池包与实测档案

| 档位 | 入池 ID | `wid` | 退役旧件 | 2P（40g） | 5P（700g） | 90210/90211 最大人席 | Stage-1 覆盖 | Arena B（6 seed） |
|---|---|---|---|---|---|---|---|---|
| `hard` | `V2-DG-MIR4-PPO` | `f848c541a94c1c1e` | `PG-CN` (`h24`) | `98.87%`（最差 `87.5%`） | `63.9%` | `0.5% / 1.0%` | `19/30`（`dualGun:18` `mirror:2` `ring:9`） | `64.0441pt` |
| `soft` | `V2-ECO3-MIR-BAL3` | `45ade53460f9dd00` | `TK-FIELD-H2` (`h24`) | `98.00%`（最差 `80.0%`） | `41.3%` | `8.5% / 13.5%` | `20/30`（`mirror:4` `tank:79` `armor:3` `ring:7`） | `25.2335pt` |

- 两枚旧件均通过 `tools/pool-add.mjs --retire` 摘出池表，Stage-1 raw 按 Rule 24 迁至仓外隔离区 `cleanup-2026-12-07-retire/`；`fixtures.tsv`（`fx-pool1206c`）顶 5 窗口未受影响。
- 当前 26 枚全池均为 `h64`（`hard 13 / soft 13`）：`§155` 十项全 `≥5`（`firestorm 7 / taunt 9 / armor 12 / proto 12 / tank 14 / mine 5 / cannon 7 / laserEye 5 / transfer 8 / miniT 5`），特化补回 `mirror 2/26`、`dualGun 1/26`。

## 三、批 7 难度阶梯实测（`8 seed × 77000..77007`）

- `pool:2p`：`41.9 / 58.3 / 69.8`（`+16.40±2.19pt 7.5σ` / `+11.49±2.10pt 5.5σ`，0/8 负号）
- `pool:multi`：`3.8 / 11.9 / 19.9`（`+8.17±0.98pt 8.4σ` / `+7.91±1.32pt 6.0σ`，0/8 负号）
- `pool:long`：`6.6 / 13.3 / 25.8`（`+6.69±1.09pt 6.1σ` / `+12.55±1.43pt 8.8σ`，0/8 负号）
- 详见 [tools/diff-ladder-claims.mjs](file:///d:/code/Epirus-Web/tools/diff-ladder-claims.mjs)。

## 四、后续可做项（不阻断本班收工）

- `armor` 当前 `12/26`（差 1 枚到 `13/13` 半池目标）；如需冲击 `13/13`，可在 `soft` 或 `hard` 无 `armor` 席（如 `COMBO2P-TRANS-PPO` 需同批 `bump fixtures.tsv`，或 `PGW64-ECO3` / `PROTW64-ECO3-PPO`）注入一版条件 `armor` 并做整池重扫。
- 可继续给 `DGW64-PPO` 或其它多技能 `mirror` 包探索更高的 `mirror` 覆盖密度（当前 `V2-DG-MIR4-PPO` 在 Stage-1 中为 2 格 / 20 次，`V2-ECO3-MIR-BAL3` 为 4 格 / 33 次）。
