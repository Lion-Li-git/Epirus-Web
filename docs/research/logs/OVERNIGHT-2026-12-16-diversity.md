# OVERNIGHT 2026-12-16 → 12-17 · 风格多样性与技能有效率（千问夜班）

> 起点：`main @ e9208251`（`v2.3.21` ‖ `rulesFingerprint=c25e7c6f` ‖ 27 枚 `hard 13 / soft 14` ‖ `epirus266`）。
> 授权：用户 12-16 23:1x「你开工做到早上七点吧」+ 四条口径纠正（写在下面 §〇，逐条都是裁量依据，不是待办）。

## 〇、本班口径（用户 12-16 23:1x 原话拆解）

1. **3P 宽度本身不是目标**：台阶读数（`pool:3p` multi 2.2σ / long 2.9σ，注册规则是 ≥2σ）**不追**；
   要求只是「后续训练别再把它练到没有区分度」⇒ 每臂收口都要复看 2P/3P/5P 三尺有没有塌成一条。
2. **`rod` / `dualGun` 等没有覆盖率要求**：只在「整池清零」时才拦（§155.2/§155.3 的不追覆盖定调继续有效）。
   ⇒ 本班的 shapeKey 不许把权重投给"为了凑覆盖率"的键。
3. **`gate-all --auto` 应自动按改动面跑**：判定与门的读取面不符就修判定 ⇒ **已修并推送 `bd60e570`**
   （新增 `tools/gate-surface.mjs` + `auditSurfaceRouting` 对账 + `--plan` + 摘掉死旗标 `--dump`；
   三处不符：Windows 上未跟踪目录尾斜杠被 `path.relative` 吃掉导致新目录一律判 meta、`champion-map/data/**`
   被 `ship-pool` 真读却判 meta、`--dump` 登记无实现）。
4. **主要目标 = 增加包的风格多样性（别全聚集在高地中间）+ 逐步提升技能使用有效性**；
   强度区分与覆盖率是**入池/换包时的约束**，不是追求目标。

## 一、依据在册（开臂前先查账，AGENTS §15）

- [`FINDING-2026-12-14-arena500-highland-paired.md`](../FINDING-2026-12-14-arena500-highland-paired.md) §五.2：
  **步骤 4（训练侧因果闭环）没做**——高地包的 5P/8P 强度严重依赖 `REFLECT` 分支（切断反射四枚全线崩），
  而真正不靠反射站住 8P 的样本只有 `TFW64-SIX2-SOFT-PPO`（但 8P 均次 5.067，高方差搏吃鸡）与 `KD-Qg`。
  ⇒ A1 直接补这一半，不是重证「低反射能赢多人」。
- 同一份 §五.1：`exam-4n` 的 `A5/A8` 与真池 `B5/B8` 微负相关（`r=-0.25 ~ -0.28`）
  ⇒ **本班的早停/择优信号不许用 A5/A8**，用真池配对 + 均次。
- [`PLAN-2026-12-15-percast-followup.md`](../PLAN-2026-12-15-percast-followup.md) §一/§二：holo 裸包净效率为负、
  mine 低触发与自覆盖；`--holoPen` / `--minePen` 已在 `ppo-worker` 落地（默认 0）。
- 血统铁律：仅 `v:92 / arch:S1o / hid2=64`（19,681 参数）；三枚基座已逐枚验尸通过（§二表）。
- §148.9：**一臂一假设**，旧门回退即回滚；Gemini 计划里「同一臂既修人席又抬 3P」那种写法本班不采用。

## 二、起点体检（发臂前量分母）

| 基座 | 血统 | 在盘 | 定位 | 起点已知读数 | 本班要回答的问题 |
|---|---|---|---|---|---|
| `docs/artifacts/TFW64-SIX2-SOFT-PPO.bak` | v92 / S1o / 19681 | ✅ | 非高地·低反射（`refl5l 3.10%`、`d2a5l 0.54%`） | 配对 `ex5l=+0.188 / ex8l=+0.167`，但 `rank5l 3.138 / rank8l 5.067` | 低反射路线能否在**把均次稳住**（不只吃鸡率）的前提下过 `2P 考卷` 与 `promote --dry` |
| `docs/artifacts/STYL-TZPUR-FAIL1.bak` | v92 / S1o / 19681 | ✅ | 高地外 `ALL(0.58,-0.38)`，多人强 | 2P 考卷 `71.38%` 未过（弱项 aggro/balanced/breakdef/combocounter/tankline/heavyfire） | 修 2P 考卷会不会把它拽回高地中间（**必须读 JSD/坐标验证**） |
| `docs/artifacts/STYL-MX8CN-P2.bak` | v92 / S1o / 19681 | ✅ | 高地外 `ALL(0.51,-0.19)`、`JSD=0.1304`、`promote --dry` 全过 | 人席 `只枪压制 46–47%` ⇒ `seatKill=3` | 训练桌（`--pfsp` + `gunfocus`/`reflectspam`）能否治掉人席盲区，**同时保住** 0.1304 那个位置 |

Stage-1 普查（`--candidate=`）已跑完（各 ~25–31s，产物 `champion-map/data/skill-report/<id>.json`）。
**多样性尺 = `tools/pool-behavior-distance.mjs --candidate=<id>`（30 牌分布 JSD，对现役 27 枚的最近邻）**，
现役自身基线：最近邻 `P10 0.0269 ‖ 中位 0.0474 ‖ P90 0.1138 ‖ 池内最像一对 0.0265`：

| 基座 | 并集牌数 | 换招 JS | 对现役最近邻 JSD | 位置判定 |
|---|---|---|---|---|
| `STYL-MX8CN-P2` | 15/30 | 0.064 | **0.1304**（LEW64-SOFT-KIT）‖ 次近 0.1351 / 0.1368 | 超过 P90，真外岛 |
| `STYL-TZPUR-FAIL1` | 18/30 | 0.0434 | 0.0567（DIV-LEW-P1）‖ 次近 0.0941 / 0.1177 | 略高于中位，半外岛 |
| `TFW64-SIX2-SOFT-PPO` | 24/30 | 0.0499 | 0.0594（COMBO5K-MULTI-PPO）‖ 次近 0.0829 / 0.1022 | 略高于中位，但**牌数最多**（24 种） |

⇒ 本班每条臂的多样性判据钉在「训完的最近邻 JSD **不低于起点**」，理想是往上走；
   收紧到近重复档（<0.02）当场淘汰，不看总分。

## 三、臂计划（预注册 · 一臂一假设 · 每臂两粒 seed）

| 臂 | 基座 | 唯一变量 | 过线判据（顺序即早停） | 落盘 |
|---|---|---|---|---|
| `DIV-TFW-s{7,8}` | TFW64-SIX2-SOFT-PPO | `--placeW=0.28 --privCritic=1`（名次信号，治"成则吃鸡否则暴毙"） | ① 血统 ② `promote-champion2p --games=40` 20/20 ③ 真池 5P/8P 配对**不倒退** ④ `rank8l` 改善 ⑤ 全池 JSD 最近邻 ≥0.02 | `scratch/arms/DIV-TFW-s*.bak` |
| `DIV-TZP-s{7,8}` | STYL-TZPUR-FAIL1 | 仅补 2P 考卷弱项桌形（`--arenaShapes` 加 2P 配额），**不动 shapeKey** | ① 血统 ② 2P 考卷 ≥95% ③ 与池最近邻 JSD 相对起点**不明显变小**（多样性没被拽回中间） | `scratch/arms/DIV-TZP-s*.bak` |
| `DIV-MX8-s{7,8}` | STYL-MX8CN-P2 | `--pfsp=1 --pfspTeamFrac=0.25` + `arenaPool` 加重 `gunfocus/reflectspam/human:rule` | ① 血统 ② 2P 考卷 ③ `90210/90211` `seatKill=0` ④ `cannon/jinshield/sword` 覆盖与有效率不倒退 | `scratch/arms/DIV-MX8-s*.bak` |

入池门槛（约束，不是目标）：三件全过（`2P 考卷` + `promote --dry` + 双 seed 人席 `seatKill=0`）+ `§155` 十项配额
不因换代破线 + 换代对象必须是**近重复对里的那枚或垫底那枚**；否则只留图留账不入池（AGENTS §20 走完整链）。

## 四、DONE（按真实时钟写，收工前逐条对上产物）

- 23:1x–23:5x 门禁路由：见 CHANGELOG 12-16 23:3x 段 ‖ 提交 `bd60e570`（已推 origin/main）。
  实测背书：`node tools/gate-all.mjs --auto --plan` 目录展开按文件判组；**摘腿变异**（删 `champion-map/data` 路由）
  ⇒ 对账器立刻报 7 条（`pool-members/fixtures/coords/slot-timeline/slot-history/lineage/display`）；
  `--part=meta-lint` 3/3 ‖ `--part=meta-repo` 13/13。

## 五、DOING / NEXT

- DOING：第一波五粒臂（`scratch/arms/run-wave1.sh`，日志 `scratch/logs/wave1.log`）→ 逐粒 `eval-wave1.sh`。
- NEXT：第二波 `run-wave2.sh`（技能有效率主线：`EFF-E3B` 治 holo 白送、`EFF-MINE` 治地雷空过期）。

## 六、「别整池清零」基线账（用户 12-16 口径②：这些键**没有覆盖率要求**，只要求整池别归零）

现读 `champion-map/data/skill-report/<id>.json` 的 `stage1.coverage`（指纹 `c25e7c6f`，27 枚，`*` = hard 带）：

| 键 | 载体枚数 | 载体 |
|---|---|---|
| `rod` | 4 | `P18AW64-MINI-PPO*` `V2-DG-MIR4-PPO*` `MINE-H5-P1` `V2-E3B-F60-PPO` |
| `dualGun` | 2 | `V2-DG-MIR4-PPO*` `V2-EC3A-MINE-PPO` |
| `mirror` | 2 | `V2-DG-MIR4-PPO*` `V2-ECO3-MIR-BAL3` |
| `purify` | **1** | `DIV-LEW-P1`（单点，换代时最脆弱） |
| `miniT` | 6 | `P18AW64-MINI-PPO*` `PFSP-C1-CANMINE*` `STYL-HOLO-P2*` `CMB-9101` `PFSP-C2-CHAIN-P4` `Z0-P38-ZPEN` |
| `ring` / `bigT` / `curse` / `jinshield` / `shift` / `holo` | 20 / 15 / 19 / 16 / 15 / 17 | （宽，无清零风险） |

⇒ 三条纪律：① `V2-DG-MIR4-PPO` 一枚同时扛 `rod`+`dualGun`+`mirror` 三键，**它不做换代对象**；
   ② 任何候选替换 `DIV-LEW-P1` 前必须先有另一枚带 `purify`；
   ③ 入池检查跑 `pool-skill-report --stage=1 --all-pool` 后按下表逐键数载体枚数（只拦归零，不追高）。

## 七、有效率起点读数（第二波的目标线，全部在册现读）

| 包 | 键 | 起点 | 要推到 |
|---|---|---|---|
| `V2-E3B-F60-PPO` | `holo` | use **853**、effective **5**、blockedHp 6 | 白送砍到个位数**同时保留**救即死（对照 `STYL-HOLO-P2` 走偏的极端：use=6/effective=0 = 停用） |
| `A6W64-MINE-PPO` | `mine` | use 266、直接触发 17、过期 **232**（triggerRate ≈6.4%） | 过期占比下来，`triggerRate` 上抬，且 5P/8P 名次不倒退 |
| `STYL-HOLO-P2`（现役 hard） | `holo` | use 6、effective 0 | 只作对照：说明"治白送"过度会变成"不用"，本班要的是中间点 |

## 八、全池多样性基线（`node tools/pool-behavior-distance.mjs`，27 枚 · 出手 ≥100 · 现读）

- 最近邻分布：**P10 0.0269 ‖ 中位 0.0474 ‖ P90 0.1138**；全对数 351；`JSD<0.02` **0 对**、`<0.05` **7 对**。
- 池内最像的一对 0.0265 = `COMBO5K-MULTI-PPO ↔ V2-E3B-F60-PPO`（跨带）；其余紧贴对：
  `P12a2-TANK-2P ↔ PGW64-ECO3` 0.0269、`V2-COMBO2P-ARM-PPO ↔ V2-COMBO5K-P2` 0.0325、
  `DIV-LES-P2 ↔ LEW64-SOFT-KIT` 0.0350、`V2-EC3A-MINE-PPO ↔ V2-ECO3-MIR-BAL3` 0.0396、
  `A6W64-MINE-PPO ↔ V2-DG-MIR4-PPO` 0.0418、`MINE-H5-P1 ↔ V2-ARMFS-CLEAN` 0.0474。
- 用法：候选的**入池前提之一 = 它自己的最近邻 ≥0.0474（现役中位）**，且替掉的必须是上表七对里的一枚；
  这条只作入池约束（用户口径④），不为它开训练臂。
