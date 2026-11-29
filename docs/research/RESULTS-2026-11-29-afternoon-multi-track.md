# RESULTS-2026-11-29-afternoon-multi-track — `seedWindow` 修 bug + 绿底 KL 岭 PG 补齐 `hard` 带与 `v2.1.53` 入池

> 前置预注册：[`PREREG-2026-11-29-afternoon-multi-track.md`](PREREG-2026-11-29-afternoon-multi-track.md)

## 一、`training/proto2/pg-train.mjs` `--seedWindow` 修复与默认路径等价验证

1. **修复内容**：
   - `--seedWindow=laser`：将 `me.ep = 0`（导致 `laserEye` 因缺「首次需 1 枚爆破珠」非法、`LASER-WINDOW-A` `biasHits: 0`）修正为 `me.boom = 1; me.ep = Math.max(1, me.ep || 0);`，并设置非对称对手 `k === 0 || (opps.length >= 4 && k === 2)` 为 `R.SK.GUARD`、其余 `R.SK.JI`；`biasCandIndex` 对 `laserEye` 复用 `guardLaserIdx()`。
   - `--seedWindow=cannon3`：将全员 `opps[k].ep = 3` 改为非对称 `4 / 2 / 0..1` 以提供 `oppMaxEp` 对比。
2. **默认路径不变与语法验证（`AGENTS.md §17, §22`）**：
   - `node --check training/proto2/pg-train.mjs` 通过。
   - 同种子（`seed=20261299`、`--up=docs/artifacts/PUR-DR.bak`、不传 `--seedWindow`）改动前后双跑：`pre=94553779ecbaca5d`、`post=94553779ecbaca5d`（`match=true`）。

## 二、机制验证止损（未入池）

| 臂名 | 产物位置（`scratch/arms/`） | 核心现象与判据 | 结论 |
|---|---|---|---|
| `LASER-WINDOW-B` | `LASER-WINDOW-B.bak`（`wid=147de716129c2b3b`） | 窗内 `laserEye` 由 `0.00` 升至 `0.67/局`，`selftest3=GREEN`，Stage 1 `win=49.75%, union=17`；但自然对局 `boomGained=0, laserEye=0`，`skill-mastery --table=long --n=3,5` `会激光眼 0.0%/局`、`会大雷 15.0%`、`会电磁炮 10.0%`、`waste=80.0%`（缺上游 `charge#boom`） | **止损拒收** |
| `CANNON-WINDOW-C` | `CANNON-WINDOW-C.bak`（`wid=6db1cace2cc76c09`） | `selftest3=GREEN`，Stage 1 `win=48.25%, union=19, cannon=61(1043)`；`skill-mastery --table=long --n=3,5` 仅 `n=3: 0/0`、`n=5: 1/1`（`会过载炮 0.0%/局`、`waste=100.0%`） | **止损拒收** |
| `MINE-H1` | `MINE-H1.bak`（含 `.seg600` / `.seg1200`） | `seg600/seg1200` `selftest3=GREEN`、Stage 1 `win=43.00%/42.17%`、`waste=78.2%/81.3%`、`mine=41(757/713)`；`end` `selftest3=RED`，未达 `win>=48%` 与 `waste<=45%` | **止损拒收（保留 `MN-PG`）** |

## 三、`hard` 带三次入池替换（`v2.1.53`，夹具 `fx-pool1129a`）

因 `DG-H1-S1200` 在按字典序排列的 `hard` 真实对手组中排在首位，按 `AGENTS.md §7/§8` 将 `champion-map/data/skill-report/fixtures.tsv` 升为 `fx-pool1129a`（`real-opponents AR-TK2,DG-H1-S1200,DR-R3E,FS-DR,FS-G2`），并对全部 `35` 枚池成员完成 Stage 1+2 重扫（`35/35 pass, fail=0, fp=c61298e6`）。

| 新成员（替出原成员） | `wid` / 家族 / 父本 | Stage 1（`fx-pool1129a` 后）与核心技能 | `exam-fb`（相对父本） | `promote --dry --support=2` 与人席 | `Arena B`（6 seeds） | 图表标定 |
|---|---|---|---|---|---|---|
| `DG-H1-S1200`（替 `nov22-ring3-gd6a18`） | `536c66b97f968b29` / `27` / `DG-PG2` | `union=17/30, js=0.048, Stage 2 23技/消融6`（入池前 `win=51.00%, waste=38.5%, dualGun=12(94), mirror=4(30), rod=4(33), ring=14`） | `multi 2.17/局 (100% win)`、`long 0.11/局 (100% win)` | **0 blocks**（`A=60.8%, 墙=6.45/局, 场A=34.9%, 场B=2.17/局, G4[long]=0.7%/60%, G4[multi]=0.3%/60%, G5=0%/0%`）；人席 `90210` max `4.0%`、`90211` max `3.0%`（`seatKill=0`） | **`+17.4969pt`**（5/6 正，spread `48.8211pt`） | `arR=0.4139`, `MxC=0.2334, MxCL=0.2084`, `H=60.8, S=1.40`, `a-long skE=23` |
| `PUR-H1-S600`（替 `PUR-2P`） | `5a08fa121d5cda8a` / `27` / `PUR-DR` | `union=15/30, js=0.0646, Stage 2 22技/消融8`（入池前 `win=49.08%, waste=38.1%, purify=6(31, 97% 闭环), drain=19, ring=36`） | `multi 3.47/局 (Δ=-0.03)`、`long 0.35/局 (Δ=-0.25)`、`100% win` | **0 blocks**（`A=57.4%, 墙=3.70/局, 场A=28.7%, 场B=3.47/局, 狙击场=60%/60%, 珠经济闭环✓ 100%, G4[long]=0.7%/60%, G4[multi]=0%/60%, G5=0%/0%`）；人席 `90210` max `10.5%`、`90211` max `11.0%`（`seatKill=0`） | **`+16.5694pt`**（4/6 正，spread `44.876pt`） | `arR=0.1565`, `MxC=0.2097, MxCL=0.2774`, `H=58.3, S=1.47`, `a-long skE=22` |
| `PROTO-H2`（替红座 `T65-RINGBEAD`） | `d9003e7f7564ece5` / `27` / `PH-S2` | `union=17/30, js=0.0705, Stage 2 25技/消融6`（入池前 `win=47.25%, waste=42.9%, proto=5(48), holo=28`） | `multi 3.35/局 (+0.63 OK)`、`long 0.27/局`、`100% win` | **0 blocks**（`A=51.0%, 墙=14.35/局, 场A=37.1%, 场B=3.35/局, 狙击场=75%/75%, G4[long]=0%/60%, G4[multi]=0%/60%, G5=0%/0%, 反制者期望损失 mean=0.0%/0.0%`）；人席 `90210` max `7.5%`、`90211` max `6.0%`（`seatKill=0`） | **`+23.3236pt`**（5/6 正，spread `42.5784pt`） | `arR=0.3862`, `MxC=0.2860, MxCL=0.2736, MxSkE=17`, `H=51.5, S=1.47` |

- 换出旧包的 `skill-report/*.json` 与 `js/pool-packs/*.js` 均已按 `AGENTS.md §24` 保留相对路径迁入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-29-afternoon-carriers\`。
- 全池结构：`35` 枚（`hard 17 / soft 18`），全池红座仅余 `MN-PG`（`1` 枚）。

## 四、`v2.1.53` 四组难度阶梯（`probe-diff-ladder.mjs --pool=1`）

| 难度阶梯 | 困难 · 冠军 | 普通（默认） | 简单 · 陪练 |
|---|---|---|---|
| `2p-legacy`（`2400g`） | `20.9%`（`-4.13 ±2.08pt, 3.9σ`） | `25.0%` | `27.8%`（`+2.71 ±2.33pt, 2.3σ`） |
| `2p-rule`（`600g`） | `36.2%`（`-5.33 ±5.25pt, 2.0σ`） | `41.5%` | `54.0%`（`+12.50 ±5.45pt, 4.5σ`） |
| `5p-multi`（`600g`） | `3.0%`（`-6.00 ±2.57pt, 4.6σ`） | `9.0%` | `11.8%`（`+2.83 ±3.34pt, 1.7σ`） |
| `5p-long`（`600g`） | `2.2%`（`-4.50 ±2.21pt, 4.0σ`） | `6.7%` | `12.5%`（`+5.83 ±3.25pt, 3.5σ`） |
