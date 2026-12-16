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

## 五、DOING / NEXT（收工态：00:4x，`v2.3.22` 已落表并推远端）

- **已做完**：波次 1–5 共 **19 粒臂**（含中间档补测，血统逐粒验尸，全部 `v:92 / S1o / 19681`，`.bak` 与 `.bak.meta.json` 成对）
  ‖ 中间档 `DIV-MX8M-s7`（`anchorKlW=0.07 ‖ anchorBuf=420 ‖ 3600 局`）2P `98.13%/67.50%`、人席最大格 15.5–18.0%、
  最近邻 JSD **0.1131** ⇒ 与入池那粒同量级，证明 `pfsp` 这条配方在锚定 0.05–0.07 区间稳定可用（`0.10 + 2400 局` 则治不动人席）
  ‖ 换代 `STYL-MX8CN-P3` 顶下 `PGW64-ECO3`（完整准入链 + 复测 + 文档，见 CHANGELOG v2.3.22）
  ‖ 门禁路由修复（`bd60e570`）‖ 3P 台阶拆因 + `--n` 消毒（`cd54cf10`）。
- **未做/留给白班**：
  ① `holo` / `mine` / `charge` 三条有效率线在本班全部撞到底：**奖励面剂量抬不动按次率**，
     而 `FINDING-2026-12-14-arena500-highland-paired.md` §二.2 已证特征里"没有读对手蓄能/连环/反射威慑"这一维
     ⇒ 下一步该动 `js/train/policy2.js` ‖ `training/proto2/arch2.mjs`（孪生账，改一边必改两边）——**要用户点名**。
  ② 池内最紧的跨带对仍是 `COMBO5K-MULTI-PPO ↔ V2-E3B-F60-PPO`（0.0265）。`EFF-E3B-s7` 把它拉到 0.0304 且拆了 holo 白送，
     但**按次** holo 净效率更差（−7.2%）⇒ 想用它做原位替换，必须先用 `probe-shield-value` 同尺复测，别拿 Stage-1 的反号读数定案。
  ③ `v2.3.22` 的 tag/Release **没打**（按规矩要点名）；Pages 随 push 自动构建。
  ④ 记账冗余：`skill-report/DIV-MX8-s7.json` 与 `STYL-MX8CN-P3.json` 是**同一权重两个名字**（臂名与池名），
     留着是为了让波次表可对账；后续若清理要连 `registry.tsv` 一起核。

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

## 九、两波臂的判决（每臂两粒 seed；读数全部现读产物，23:30–23:46）

| 臂 | 2P 考卷（均/最差） | 人席 90210/90211 | 最近邻 JSD（起点 → 训后） | 有效率账 | 判定 |
|---|---|---|---|---|---|
| `DIV-MX8-s7` | `98.38% / 67.50%` **过** | 全格 ≤17.0%，`只枪压制 7.5–11.0%`（起点 46–47%） | 0.1304 → **0.1093** | `cannon 20 ‖ jinshield 63 ‖ sword 106`（起点 28/57/105），炮手型保住 | **进准入链**（`promote --dry` 在跑） |
| `DIV-MX8-s8` | `98.19% / 70.00%` 过 | `只枪压制 31.5–34.5%`、`规则理解 18.5–21.5%` ⇒ 没治住 | 0.1304 → 0.0873 | 同上（cannon 掉得更多） | 淘汰（seed 敏感，人席未过） |
| `DIV-TZP-s7` | `76.50% / 15.00%` 不合格 | — | 0.0567 → **0.0426**（收窄） | 并集 17/30 | 淘汰：最差基准没动（起点就是 15.0%），且多样性反而掉 |
| `DIV-TZP-s8` | `77.50% / 15.00%` 不合格 | — | 0.0567 → 0.0495（收窄） | 并集 17/30 | 淘汰（同上） |
| `DIV-TFW-s7` | `76.25% / 2.50%` 不合格 | — | 0.0594 → 0.0569 | 并集 25/30（牌最多） | 淘汰：低反射路线在**当前配方**下过不了 2P 门 |
| `DIV-TFW-s8` | `75.88% / 0.00%` 不合格 | — | 0.0594 → 0.0509 | 并集 24/30 | 淘汰（同上） |
| `EFF-E3B-s7` | `97.38% / 60.00%` 过 | 未跑（先按准入前置判） | 对母本 0.0161（原位替换形） ‖ 次近 `COMBO5K-MULTI-PPO` **0.0304**（母本是 0.0265，池内最紧一对被拆开） | `holo` use 853→**345**、白送净值 −46→**−25**，但**按次** `netEffectRate −5.4%→−7.2%` | 预注册判据（净效率转正）**未达成**；作为"拆紧对 + 砍白送"的候选留档，不入池 |
| `EFF-E3B-s8` | `93.44% / 37.50%` 不合格 | — | 对母本 0.0250 | use→241，netEffectRate −15.1% | 淘汰 |
| `EFF-MINE-s7` | `99.00% / 82.50%` 过 | — | 对母本 0.0024（几乎同形） | `mine` use 266→175、`triggerRate 6.5%→4.6%`、过期 232→159 | **反向**（触发率没抬起来），淘汰 |
| `EFF-MINE-s8` | `79.50% / 0.00%` 不合格 | — | 对母本 0.0040 | use→176、`triggerRate 5.1%`、`overwriteRate 0.4→7.4` **变差** | 淘汰 |

### 第三波（锚定强度敏感性 + 原地拆紧对，23:50–23:56）

| 臂 | 变量 | 2P 考卷 | 最近邻 JSD | 判定 |
|---|---|---|---|---|
| `DIV-PGW-s7` | 低 KL 锚（`anchorKlW=0.02 --klCand=0.006`）想拆 `P12a2 ↔ PGW64-ECO3`（0.0269） | `94.69% / 20.00%` **不合格** | 对母本 0.0068 ‖ 对 `P12a2` **0.0253**（更贴） | 淘汰：刻意拉开没做到，反而把 2P 考卷打穿 |
| `DIV-PGW-s9` | 同上 | `92.56% / 0.00%` **不合格** | 对母本 0.0056 ‖ 对 `P12a2` 0.0322 | 淘汰（同因） |
| `DIV-MX8H-s7` | **强锚定 + 短剂量**（`anchorBuf=480 anchorKlW=0.10 klCand=0.02`，games 2400）+ 同一套 pfsp 训练桌 | `98.38% / 67.50%` **过** | **0.1210**（起点 0.1304 ‖ 弱锚版 s7 是 0.1093） | **外岛位置保得住** ⇒ 锚定强度是多样性的主控变量（见下） |
| `DIV-MX8H-s9` | 同上 | `97.75% / 67.50%` **过** | 0.1187 | 同上（两粒 seed 一致，不再像弱锚版那样散） |

**新增机制账（同一基座、同一训练桌，只换锚定强度）**：`STYL-MX8CN-P2` 起点最近邻 0.1304 →
弱锚 `anchorKlW=0.05`/3600 局 = **0.1093**，强锚 `anchorKlW=0.10`/2400 局 = **0.1210/0.1187**；
两档 2P 考卷都过（98.2–98.4%）。⇒ **想把外岛练成外岛，靠的是锚住 + 少练，不是练得多**；
而把同一个杠杆用到"想拆开池内紧对"（`DIV-PGW`）上时，低锚直接打穿 2P 门 ⇒
**低锚拆对这条路在现役底座上不可用**，拆紧对只能靠换血（用外岛包顶掉那枚）——这正是本班换代选的那条。

### 四条可复用的教训（写进账，别只留在这里）

1. **`--holoPen` / `--minePen` 在 0.25 剂量下只压用量，不改善"按次"有效率**：`EFF-E3B` 把 holo 出手 853→345、
   绝对白送 −46→−25，但每次出手的净值反而更差（−5.4%→−7.2%）；`EFF-MINE` 的 `triggerRate` 直接下降、
   且 s8 的自覆盖率涨到 7.4。与 [`FINDING-2026-12-15-efficiency-diversity-training.md`](../FINDING-2026-12-15-efficiency-diversity-training.md)
   §四.2 那句「`P4` 通过两段精调把白送砍干净，但几乎停用了 holo」是**同一现象的两把尺**
   （Stage-1 `perCast` vs `probe-shield-value` 真池）⇒ 要定"停用还是转好"必须同尺复测，不能换桌子比大小。
2. **`--pfsp` + 重枪/反弹训练桌确实治人席**（`只枪压制 46–47% → 7.5–11%`），且 2P 不掉、外岛位置保住
   ⇒ 这条配方可以推广到别的高地外候选，不必为它再开对照臂。
3. **只加 2P 桌形配额治不了 2P 弱项**：`DIV-TZP` 的 `--arenaShapes=2:multi@5,2:long@2` 让平均分 +5pt，
   但最差基准（`defend/balanced` 15.0%）纹丝不动 ⇒ 要治就得把**弱项风格摆进对手**（`--arenaPool=names:...`），
   而且代价可能是被拽回池心（本臂 JSD 反而收窄）。
4. **低反射非高地底座过不了 2P 门**：`TFW64-SIX2-SOFT-PPO` 起点就有 `tankline 2.5% / combocounter 10%`，
   加 `placeW/privCritic` 两粒 seed 都没救回来 ⇒ 与 [`FINDING-2026-12-14-arena500-highland-paired.md`](../FINDING-2026-12-14-arena500-highland-paired.md)
   §五.2 的期望（从低反射底座直接做出多人强者）**相反**：外岛供给目前只能靠"高地内基座 + 强锚定"或"pfsp 治人席"这条路。

## 十、换代带来的新账：`STYL-MX8CN-P3` 的空蓄能（00:05–00:20）

换代后用 [`scratch/ledger-2322.mjs`](../../../scratch/ledger-2322.mjs) 现算两本账（口径写在脚本头）：

- `§155` 载体枚数：`tank 16→15 ‖ taunt 11→10 ‖ cannon 8→9`，其余不动；地板 `round(27/5)=5` ⇒ **无未达标项**。
- 闭环票：**蓄能 ≥50% 由 11 → 10**（掉的那张正是被替的 `PGW64-ECO3`：它的 `charge.rate = 55.5%`）‖
  天火 ≥75% 仍是 6 张（`DIV-LES-P2 ‖ LEW64-SOFT-KIT ‖ PFSP-C1-CANMINE ‖ DIV-LEW-P1 ‖ V2-ARMFS-CLEAN ‖ V2-FS-CLEAN`）。
- ⚠ **同一只包有两只"珠"尺且会反号**：`promote --dry` 的珠经济栏报 P3 **花珠率 60.6%（闭环 ✓）**，
  而 Stage-1 `closure.charge.rate` 只有 **11.7%**（1212 次蓄能里 1041 次没兑现）。
  前者按**珠子**算（花掉/得珠），后者按**决策**算（这次蓄能在下一决策窗口有没有被用上）⇒
  报"闭环过了"必须点名是哪一把（同 `firestorm-closure.mjs` 头注那三条尺的规矩）。

### 已经试过的两条，都是负结果

| 臂 | 变量 | 死电珠罚命中 | charge 兑现率（起点 11.7%） | 2P 考卷 | 判定 |
|---|---|---|---|---|---|
| `EFF-CHG-s7` | `--penDeadElec=0.10`（罚"ep<3 还攒电珠"） | 134–206 次/批 ⇒ **旋钮真在打**，不是空转 | **12.2%**（use 1212→891） | 98.25% / 65.00% 过 | **无效**：只减少蓄能次数，兑现率没抬 |
| `EFF-CHG-s9` | 同上 | 99–167 次/批 | **11.7%**（use→1095） | 98.37% / 70.00% 过 | 同上 |

⇒ `penDeadElec` 打的是"攒了但**买不起**"那一半；用 `tools/probe-bead-loop.mjs --packs=docs/artifacts/STYL-MX8CN-P3.bak --games=120` 拆开看，P3 的病在另一半：
**① 下一回合电磁炮买不起 9 次（14.3%）‖ ② 买得起却没射 31 次（49.2%）‖ ③ 买了也射 23 次（36.5%）**，
而 ② 里那些决策实际去出的是 **金刚盾 24 次** ≫ 狙击 3 / 过载炮 2 ⇒ 是"有珠不射、被旁路"，不是"凑不齐"。
（该工具自己写着"仍不是判据"，只指往哪一层找解。）

### 第五波（按 12-06 在册处方，不是新发明）

[`HANDOFF-2026-12-06-night-qoder.md`](../HANDOFF-2026-12-06-night-qoder.md) §3 那套治 ② 的组合原样搬：
`--lamExp=0.35 --beadSpendW=0.30 --shapeKey=charge:-0.20`（+ 现役 `payoffW=0.42 --wastePen=0.16` 与 pfsp 训练桌），
起点 = `docs/artifacts/STYL-MX8CN-P3.bak`，两粒 seed（7/9）。**判据**：Stage-1 `charge.rate` 明显抬起来
（目标 ≥30%）且 `probe-bead-loop` 的 ② 占比下来、2P/人席/最近邻 JSD 都不倒退；做不到就把这条线记成
"该改输入面而不是奖励面"，不再叠剂量（12-05 队列 B 已经证过一次"机会≈0 ⇒ 改配方不是改口径"）。

## 十一、把 holo 那条负结果放回"它当初被调出来的那把尺"复测（00:4x–01:0x）

§九 判 `EFF-E3B` 用的是 Stage-1 `perCast`（对手表 = `fixtures.tsv`）。而 `--holoPen` 是 12-15 在
`tools/probe-shield-value.mjs`（真池对手 + `supportPrior=0`）上调出来的 ⇒ **换尺会换答案**，
所以给该工具补上 `--pack=<权重文件>`（候选件入口，拒绝与在册枚同名 / 拒绝读不出 wid 或参数），
用同一把尺、两粒 seed（4242/4243）、`n=5,8 × multi,long × 80 局`复测，原始账见
[`evidence-2026-12-17-holo-recheck/`](evidence-2026-12-17-holo-recheck/)。

| 被测 | holo 用量/格（均值） | `netEffectRate` 均值 | 中位 | 白送普通目标合计（16 格） |
|---|---|---|---|---|
| `V2-E3B-F60-PPO`（母本） | 12.6 | **−38.8%** | −33.3% | 47 |
| `EFF-E3B-s7` | 8.8 | **−22.5%** | −35.0% | 30 |
| `EFF-E3B-s8` | 7.5 | −34.4% | −40.0% | 23 |
| `STYL-HOLO-P2`（治到停用的对照） | 1.0 | −31.3% | 0% | 4 |

- **方向**：这把尺上 s7 确实改善（−38.8% → −22.5%，白送 −36%），与 Stage-1 那张表"按次更差"**反号**
  ⇒ 印证 §156：报提效必须点名尺，且**同一只包在两张对手表上可以给出相反结论**（分母与对手面都不同）。
- **但没到线**：预注册判据是「`netEffectRate` 转正」，8 格里 s7 只有 3 格为正（`n8 long +25 / +11.5`、`n5 multi +25`），
  中位仍是 −35%；s8 基本没动 ⇒ **不入池、不再叠剂量**。
- `STYL-HOLO-P2` 那一行是必要的对照：它把 holo 用量压到 1.0/格后中位数变成 0%（"没出手就不算白送"）
  ⇒ 只看 `netEffectRate` 会把"停用"读成"治好了"，必须与 `use` 并排报（§156 同一条）。
- 顺手修掉一个会绊人的默认值：`--subj` 默认还写着已退役的 `HOLO-MINI8-P4` ⇒ 空跑直接抛错；
  换成现役三枚（`V2-E3B-F60-PPO ‖ COMBO5K-MULTI-PPO ‖ STYL-HOLO-P2`），并把错误文案改成
  「不在当前池，也没用 `--pack` 指到盘上件」。其余量具的默认被测包逐个查过：
  `probe-cannon-eff Z0-P38-ZPEN ‖ probe-mine-eff A6W64-MINE-PPO ‖ probe-rare-value CMB-9101,PFSP-C2-CHAIN-P4,V2-COMBO5K-P2 ‖ probe-skill-opportunity Z0-P38-ZPEN` 全在册；
  `probe-seat-np V2-CMINE-CLEAN4` 是已退役但**文件仍在盘**（它读 `docs/artifacts/<id>.bak`，不是池名册）⇒ 不算坏默认，保留。

## 十二、第六、七波：外岛供给普查与"差一格"的收手（00:26–00:45）

**第六波**（按 §157 校准剂量，各两粒 seed）：

| 臂 | 起点短板 | 治法 | 2P 考卷 | 最近邻 JSD | 判定 |
|---|---|---|---|---|---|
| `DIV-TZP2-s7` | `STYL-TZPUR-FAIL1` 2P 71.38%（弱项 aggro/balanced/breakdef/combocounter/tankline/heavyfire） | 把**弱项风格摆进对手**（`--arenaPool=names:aggro,balanced,breakdef,combocounter,tankline,heavyfire,…`） | 93.38% / **50.00%** 不合格（差一格） | 0.0498（起点 0.0567） | 有效但没跨线：最差基准 **15% → 50%** |
| `DIV-TZP2-s9` | 同上 | 同上（另一粒 seed） | 77.00% / 15.00% | 0.0403 | 同方不同果 ⇒ seed 敏感 |
| `DIV-EBRK-s7/s9` | `STYL-E3B-P2` 卡在反弹墙 0/局 | 对手摆 `antidef/breakdef/gunfocus/earlypressure/killsecure/defreflectgun…` | 95.50%/57.50% 与 95.75%/52.50% **过门** | **0.0162 / 0.0121 对 `V2-E3B-F60-PPO`** | 淘汰：治好了墙却变成 `V2-E3B` 的**近重复**（<0.02 档） |

**第七波**（对 `DIV-TZP2-s7` 再练 4800 局，2P 桌形加到 `2:multi@6,2:long@3`）：

| 臂 | 2P 考卷 | 逐格差 | 最近邻 JSD |
|---|---|---|---|
| `DIV-TZP3-s7` | 93.37% / **50.00%** | `tankline 50.0 ‖ heavyfire 50.0`（与起点同） | 0.0411 |
| `DIV-TZP3-s9` | 93.37% / **50.00%** | 同两格 50.0%（`random`/`balanced` 各差半格，均值撞同） | 0.0395 |

- 两根权重确实不同（`max|Δ|=0.042 ‖ rms=0.0041`，`wid` 分别为 `9696c5a0` / `e0139647`），
  逐格只有 2 格不同 ⇒ 相同的 93.37% 是**巧合**，不是量具没吃到包（已用 `DIV-TZP2-s7` 的 93.38% 反证它读得动）。
- **判决：再练一轮没买到东西**（最差基准一格未动）⇒ 按「训练空转要提前终止」收手。
  这条线要过门缺的是**对坦克线/重火力的克制塑形**（`--shapeKey`/条件奖励），不是继续加局数。

**外岛供给普查（剩余 12-16 探索件对现役 27 枚的最近邻）**：

| 件 | 最近邻 | JSD |
|---|---|---|
| `STYL-MX8CN-P2` | `LEW64-SOFT-KIT` | 0.1304（已用它练出入池件） |
| `STYL-TZPUR-FAIL1` | `DIV-LEW-P1` | 0.0567 |
| `STYL-PGW-FAIL1` | `P12a2-TANK-2P` | 0.0293 |
| `FREE-CMN-FAIL1` | `PFSP-C1-CANMINE` | **0.0206** |
| `STYL-CMN-FAIL1` | `PFSP-C1-CANMINE` | **0.0053** |

⇒ **12-16 那批探索件已经榨干**：除 MX8 线与 TZPUR 线外全贴在现役附近（两枚甚至是 <0.0206 的近重复）。
下一批外岛只能**造**，不能在存量里挑——路径是冷启动/非典型奖励面（低反射、非攒防型）从 `obs6-coldstart` 底座起，
而不是在现有件上继续微调（这条与 §157 的"拆紧对靠换血"是同一件事的两面）。
