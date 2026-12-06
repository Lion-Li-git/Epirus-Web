# 夜班执行账 · 2026-12-06 23:1x → 07:00（qoder）

> 承接 [`HANDOFF-2026-12-06-night-qoder.md`](HANDOFF-2026-12-06-night-qoder.md)（白班写给本班的计划）与本班对它的事实核对。
> 用户 23:1x 裁定（原文进 D-49）：纯加入可以、`×10/36` 那个常数来历不明、**坦克/藤甲的真实目标是半池但不必须**、
> 「你开工做到早上七点吧，这些都可以做」⇒ 夹具换代、`--pfspTeamFrac`、训练与入池全部已授权，夜班不设"待裁"。

## DONE

1. **核对白班计划的前提（全部实跑/实读，不是抄文档）**
   - 池 26 枚 `hard 13/soft 13`、`pool-add --audit` 的 `bad=[]`、`seatKilledAuto=0` ✔
   - `hid2=24` 剩 5 枚（用 `readPack2().dims.hid2` 逐枚读）＝白班名单一字不差 ✔
   - §155 从 canonical 报告重算：只缺 `cannon 4/5` ✔
   - 夹具漂移**会**阻断：`--stage=1 --candidate=` 真退出码 **2**（第一遍我用 `... | tail` 读 rc，又踩了 `$( )` 吞码那族坑，重跑落文件才拿到真值）
   - T3 根因**成立且更硬**：`ppo-worker.mjs:246` 算 `predN`、`:311` 才取，而 `if (pfspOn)` 在 `:250` ⇒ 齐刷桌只接在非 PFSP 分支；PFSP 的 `n>2` 是逐席独立抽样。38 项 `pfspBank` 里 `reflectspam/beadburst/gunfocus/tankline` 全在 ⇒ **不是名单缺，是装配永不相交**
2. **D-49 口径更正（`61c4ced4`，已推送）**：`armor/tank` 线由我自造的 `round(N×10/36)` 改回 **`round(N/2)` 且不作入池硬门**；D-41 状态列加作废指针；§155.2 快照刷成 26 枚现账；README 覆盖句同步。
   `coverage-whatif.mjs` 从表里现算比例 ⇒ 代码不用改（已跑：armor 7/13 ‖ tank 9/13 ‖ cannon 4/5 仍是唯一硬缺口）。
3. **修 v2.2.15 留下的夹具漂移**：`fx-pool1206b → c`（窗口变成 `A6W64,COMBO5K,DG-PG2-ECO-A6,P12a2-TANK-2P` + `COMBO2P-TRANS`），**全池 26 枚 Stage-1 重扫**（`fail=0 ‖ fp=91d52371`）+ 页面重烘。重扫后覆盖账一格没动 ⇒ 这次换代只是补记既成事实。
4. **新增 `--pfspTeamFrac=<0..1>`**（默认 0）：`n>2` 时按概率把全部脚本对手席填成同一个 PFSP 脚本；批次日志印 `齐刷桌 k/局数` 自证触发。
   **默认不变按 AGENTS §17 证完**：改动前两跑同 `wid=bc3858ab6f4e8370`（先证这台尺有牙）→ 改动后"不加旗标"与"`=0`"各跑一仍同该 wid → 只有 `0.25` 变（`0cd6791e32aced3e`，且 42/240 局 ≈ 160×0.25 剂量对得上）。
   登记面：`rejectUnknownFlags` ‖ `envOpts`（随 `workerData` 进 worker）‖ `SNAP_KEYS`（产物 META 可复核，已在 A 组臂的 meta 里看到 `pfspTeamFrac`）‖ 横幅；旗标册写进 `training/README.md`（顺手补了白班漏登记的 `--wastePen`）。
   绿：`node tools/np-test.mjs --group=meta` 16/16 ‖ `node training/train.mjs --selftest` rc=0 ‖ `gate-all` 默认四道（spec/smoke/battle/map）全绿。
5. **复核白班对 `E3b` 的人席判决**：`long 只枪压制 38.0%`（100 局，seed 90210）⇒ 白班那句站得住。本班 FINDING 补 §六（含根因与配方限定），读数转录进 `m4-dayshift-arm-readings.tsv`（逐行标「复算 / 未复核」）。

## DOING

- **A 组已出齐（`m3-teamfrac.tsv`）**：唯一变量 = `--pfspTeamFrac`（同 seed、同 3600 局、同 `wastePen=0.12/anchorKlW=0.06/klCand=0.03/桌形`）。

| 起点 | 臂 | 2P 平均 / 最差 / 过门 | 人席最大格 | `long 只枪压制` |
|---|---|---|---|---|
| `E3b`（白班判决，本班复算） | 起点 | 98.25 / 77.5 / 是 | 38.0 | 38.0 |
| `E3b` | `frac=0` | 93.25 / **25.0**（combocounter）/ **否** | 22.0 | 22.0 |
| `E3b` | `frac=0.3` | **97.63 / 72.5 / 是** | **10.5** | **4.0** |
| `V2-ARMOR-P3`（白班：G4[multi] 珠爆发 73.0） | `frac=0` | 98.50 / 77.5 / 是 | 18.0 | 0.5 |
| `V2-ARMOR-P3` | `frac=0.3` | 97.00 / 70.0 / 是 | 22.5 | 0.0（`multi` 整行 0 ⇒ 无判别力） |

  ⇒ **一个起点压倒、另一个起点没收益甚至略负**：按"普适性要 ≥2 个独立起点"的规矩，现在只能写成
  「对 `long 只枪压制` 这一格有效（两粒起点里一粒复现）」，**不许**写成"齐刷桌补上人席通病"。
  剂量腿 A3（0.15 / 0.6）待跑；A2 的 `珠爆发` 判决必须走 `gate-drafts`（人席那七格里没有这一列），批在跑。
- **B 组（cannon 载体）判死在一格**：五臂（`frac=0`×2 seed ‖ `frac=0.3`×3 seed）**全部** `reflectmix 50.0%` ⇒ 过门=否。
  50.0% = 40 局 20 胜，跨 5 个不同 wid **完全相同** ⇒ 这条 `PGW64-FIRE → V2-CAN` 线在 `reflectmix` 上是结构性五五开，不是剂量不够。
  键面倒是都好（`cannon:111~113 ‖ miniT:3~5 ‖ 并集 21~23`）——**只卡在考卷那一格**。
  顺带纠正白班一条：`V2-CAN-FREE2` 撞 `selftest3 腿F` **与 seed 无关**（四 seed 全挡、报错逐字同 `bagua logit[0] −1.000 vs −1.034`），
  那是起点件自己的并列态；白班写的是"换 seed 重训一轮即可"——不成立。逐枚预检后改用 `V2-CAN-FREE` 才跑得动（`FREE/P2/R2/COND/PGW64-FIRE` 五枚预检均 ✔）。
- **改投 A1b 入池**（`night-d-admit-measure.sh` 在跑）：`A1b-E3B-T30` 六键 `armor:81/tank:38/cannon:9/proto:87/transfer:48/taunt:54`，
  顶掉 `TA-H1-S600`（h24 ‖ 只有 armor/tank ⇒ 一票不丢）⇒ 现算 **N=26 不动 ‖ 13/13 不动 ‖ cannon 5/5 ⇒ §155 十项全达标 ‖ h24 5→4 ‖ 两带仍覆盖全部 10 键**。
  命名 `V2-CAN-COMBO-PPO`（排 `COMBO2P-TRANS-PPO` 之后 ⇒ 不动夹具窗口，一夜不用重扫第二遍）。
  ⚠ `cannon:9` 是**薄票**（本班判线 ≥30 格才算练成，同 D-48 对 `miniT:2` 的处理）：记"达标数 +1"必须同时标"薄"，README/CHANGELOG 不许写成"炮已练到家"。

## NEXT（按依赖顺序）

1. A 组结论落地 ⇒ 判 `--pfspTeamFrac` 到底补的是哪一格（判据：人席最大格 + `long 只枪压制` + **G4 八格**，**不是** 2P 分数）。
2. **A1b 写池半链**（测量半链全绿才走，**串行**）：`measure-point --bake → pool-add --tier=soft --run-promote → pool-add --retire=TA-H1-S600 → build-pool-bundle --split → rebuild-map → check-canonical-seat → pool-add --audit → coverage-whatif`。
   纪律：新包命名排 in-window 件之后（`V2-*` 排在 `P12a2-TANK-2P` / `COMBO2P-TRANS-PPO` 之后）⇒ 夹具一夜不再漂，不用重扫第二遍。
3. **C 组**（`night-c-armor.sh`，TEAM=0.3 在跑）：armor 原地升级三枚早班 PFSP——新枚保住母本键并多出 armor，入池后**顶掉母本自己** ⇒ N 不变、线不抬、armor +1、legacy 清一枚。
   ⚠ 按 1/2 口径这比"纯加入"快一倍（换一枚：计数 +1 线不动；加一枚：计数 +1 线 +0.5）。注入腿已试通（60 步 / 115.8s / armor 标签 1377 条 / **学生自访 armor top-1 只有 7%** ⇒ 成色全看回血腿）。
4. **8-seed 阶梯复测**（现在在册账是 1 seed，README 已把"6 步 ≥5σ"当现状写）：`probe-diff-ladder --pairs=1 --pool=1` × seed `77000..77007`，刷新 `diff-ladder-claims.mjs` 全部读数与 `sig`。
5. 收工：CHANGELOG v2.2.17 ‖ README 覆盖/阶梯句 ‖ 本班执行账 ‖ `gate-all --auto` 按改动面 ‖ 提交推送。

## 已知量具边界（写给自己，别越界下结论）

- 2P 考卷是**固定 `EPIRUS_SEED=1`** ⇒ 跨臂配对，但**只有 1 粒 seed**：符号与排序可读，幅度只作本批。
- 人席只跑 `90210` 单粒（AGENTS：单粒会抽极值）⇒ 只当方向快筛，入池前必须补第二粒。
- `probe-human-seat` 印的是**那一席"人"的夺冠率**（越低越好）；`multi` 那批格子里没有 `珠爆发` 这一列（它是 G4 的第八格），所以 A 组日志里 `multi 珠爆发` 空着不等于 0——要看 G4 得走 `promote-champion --dry`。
