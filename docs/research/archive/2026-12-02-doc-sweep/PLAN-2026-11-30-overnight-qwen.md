# PLAN · 2026-11-30 通宵班（千问执行版）：`obs6.5 tacBias` 落地攻坚 — 空贴清零 + 非藤甲坦克/场B破壁 + 真池 `proto` 扩散 + 红座 `MN-PG` 清零

> **计划定稿**：2026-11-30 00:05（UTC+8）
> **执行窗口**：2026-11-30 00:05 → 08:30（UTC+8）；**夜班授权即裁量权**（`AGENTS.md §23`：不设「待裁」，达标直接按完整链入池并文书留痕；未达标按预注册条件止损）。
> **出发基线**：commit `e840ee0b`（已包含 `7b5bd2f9` `v2.1.56` + `obs6.5 tacBias` 与 `pg-train.mjs` 修复），规则指纹 **`c61298e6`**，冠军池 **35 枚（`hard 17 / soft 18`，35/35 全员 `obs6`）**，见 [`pool-members.tsv`](../../champion-map/data/page/pool-members.tsv)。
> **旋钮与方法论真源**：环境旋钮唯一真源见 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)（本文禁止第二处复抄）；方法论账本见 [`docs/METHODOLOGY.md`](../METHODOLOGY.md)。

## 零、00:25 执行修订（优先于下文）

### 0.1 目标与队列不变：全部 Track 都做，不缩成单线

- 本班目标仍是 Track B（MT/TN/TM 空贴清零）、Track C（非藤甲 tank + 场B）、Track D（真池 proto 扩散与降废）、Track E（TF/L1B 次级空贴与 MN-PG 红座清零）全部推进。
- 采用**动态队列**而不是固定时段割裂：任一 Track 连续 2–3 阶不能同时满足主指标与保护指标时，记清边界、保留产物、parking 该 Track，立即切下一条；已 parking 的 Track 在其他线完成一个完整链后回来续一阶，禁止整班空等。
- 08:30 不是“没全部过线也要收工”的借口；未完成 Track 必须在 HANDOFF 写清**下一臂 exact 命令、seed、起点、唯一未过指标**，下轮直接续跑。

### 0.2 统一实验口径：每臂可复现、可归因、三列同看

1. **所有训练命令显式写 `--seed` 与 `--baseline`**，禁止依赖默认值。主臂统一 `--baseline=mean`；`ridge` 只允许在 Phase 0 校准，且 `valueCapacityR2.gX/gF` 必须 >0 才能进入任何正式臂。现有 `MT-H2-TAC-A2`、`TK-PG2-TAC-A2` 的 ridge R² 均为负，只能当存在性线索，不能当机制证据。
2. **每个新机制首次落地跑 T0/T1/T2 三臂**，同起点、同 seed、同 games/batch/lr、同对手池与桌形：
   - T0：不开 `tacBias`、`clearW=0`，训练段去掉 `tacBias`；
   - T1：开 `tacBias`、`clearW=0`，其余同 T0；
   - T2：开 `tacBias`、`clearW=W`，其余同 T1。
   同族后续臂可只跑 T1/T2 配对，但必须在日志里引用首次 T0/T1/T2 的臂号与谱系。
3. **判定一律 A/B/C 三列同看**：A=同条件对照，B=候选，C=(A+B)/2；主尺、保护尺、场B、废珠、seatKill、Arena B 都不许只报 B。跨 seed 只报方向，不把单 seed 显著当结论。
4. **每臂落盘五件套**：`.bak`、`.bak.meta.json`、完整命令、stdout/stderr 日志、评测 JSON。统一放 `scratch/carrier-eval/<ARM>/`，文件至少含 `stage1.json`、`exam-fb.json`、`seat.json`、`arenaB.json`；缺一件不得写入“过线”表。
5. **首件验血统**：第一枚 `.bak` 落盘即核 `v:92 / arch=S1o / input=obs6 / n` 与 `dims.modeBias/dims.tacBias`，随后跑 `selftest3`。当前池 `16561 + 180 = 16741`；无 modeBias 的 `16411 + 180 = 16591`，不得统一误写成 16741。

### 0.3 `clearW` 的独立口径与审计

- 本班 `clearW` 是**收缩前真实死亡奖励**，只认同一决策、同一目标、收缩前的最后伤害来源；收缩致死、别人后续伤害、旧回合伤害、回魂结束和无来源死亡一律不奖。
- 旧 `CLEAR_W` 曾因奖励收缩后收尸被否证；本班实现已改为 `preShrinkClearStats`，是新尺不是旧旋钮复辟。所有文书必须写“pre-shrink clearW”，不得只写 `CLEAR_W`。
- meta 必须含 `clearW`、`loop.clearKillsPerGame`、`loop.clearDeathsPerGame`、`loop.clearIgnoredPerGame.{shrink,foreign,stale,unattributed}`。若 `foreign+stale+unattributed` 高于 `rewarded`，先修归因或停止该臂，不许靠加大权重硬压。

### 0.4 入池链与退役顺序（安全版）

1. 候选先过 `selftest3`、Stage 1/2、`exam-fb`、`promote --dry --support=2`、`90210/90211 seatKill=0`、6-seed Arena B、`measure-point --bake`。
2. 候选全部过线后才执行 `pool-add`；随后 `pool-add --audit`、canonical seat、bundle/map 重建、四组阶梯与定向门禁。
3. **旧包退役发生在候选完整链成功之后**：先对账 `registry.tsv`，再把旧资产保留相对路径挪入仓外隔离目录。严禁在 `promote --dry` 前退役旧包。
4. 头部 hard/soft 变化引起的全池 Stage 1+2 重扫按**批次**做：先完成本批所有候选的个体链，再一次性重扫与重建，避免每加一枚就重扫 35 枚。

### 0.5 门禁与时间纪律

- 共享树不盲跑 `gate-all --auto`；按改动面显式选择 `meta/probe/spec/smoke/battle/map` 等组。只有确认工作树只含本班改动时才允许 `--auto`，并注明“不是整轮认证”。
- 每 60–90 分钟看真实时钟并写一条 DONE/DOING/NEXT；后台任务只等自动通知，禁止前台 sleep 轮询。
- 任一臂失败后至少完成一次参数或机制调整再判死；同一失败路径最多 2–3 阶，随后按 0.1 parking，不消耗整班。

---

## 一、接班基础设施与凌晨基线实测（已在 `e840ee0b` 落库）

### 1.1 今晚已修好的 3 处关键能力（不必重复造轮子）

1. **通用规则交互尾段 `tacBias`（`obs6.5` 第二刀）**
   - 双胞胎 [`js/train/policy2.js`](../../js/train/policy2.js) 与 [`training/proto2/arch2.mjs`](../../training/proto2/arch2.mjs) 已同步在 `policyHead` / `modeBias` 之后追加可选尾段 `tacBias`（`dims.tacBias=1`，`skills × 6 = 180` 维），[`pg-lib.mjs`](../../training/proto2/pg-lib.mjs) 与 [`selftest3.mjs`](../../training/proto2/selftest3.mjs) 已同步重放、反传与镜像对账。
   - **完全通用、零技能名硬编码**的 6 维上下文/目标特征：`[threatHigh, threatQuiet, tgtShield, tgtReflect, tgtFireWeak, ownStickers]`：
     - `threatHigh`：敌方公开潜在威胁 `incoming >= 2 || (incoming >= 1 && hp <= 2) || attackers >= 2`
     - `threatQuiet`：`incoming === 0`（被动/低威胁桌面窗口）
     - `tgtShield`：选中目标上手为 `guard/jinshield/bagua/shift/transfer` 或 `baguaExtra`
     - `tgtReflect`：选中目标上手为 `reflect/armor`
     - `tgtFireWeak`：选中目标带 `fireWeakNow`
     - `ownStickers`：己方当前在场有存活符咒（`selfPhase[5] > 0`）
   - 已有全池 35 枚 `obs6` 包不带 `dims.tacBias` 时偏移逐位不变；[`pg-train.mjs`](../../training/proto2/pg-train.mjs) 传 `--tacBias=1` 可做尾部零扩充：当前池 `16561 → 16741`，无 modeBias 的 `16411 → 16591`，起点策略均逐位不变。

2. **修复 `curse` 清洗与 `fieldB` 奖励错配（[`training/proto2/pg-train.mjs`](../../training/proto2/pg-train.mjs)）**
   - **`KL_CAND` 剔除 `curse`**：当 `--shapeKey` 含 `curse:-w` 时，`KL_CAND` 候选级 CE 锚自动跳过 `curse` 候选并对其余合法候选概率重归一，不再出现「`KL_W` 把贴符归零、同时 `KL_CAND` 把贴符概率拉回去」的内耗。
   - **新增 `--clearW=<w>`**：仅对 `'终局收缩'` 发生前、由本席同一决策最后伤害造成的真实敌方 `death` 记清场奖励；收缩、别人后续伤害、旧回合伤害、回魂结束和无来源死亡均不奖。它解决之前训练用 `scoreNet` 靠 45 回合收缩耗死也能拿满分、却在 `exam-fb`（`only:ji` + 只算收缩前击杀）暴露归零的问题。

3. **凌晨基线点验实测（已跑通 `selftest3` 六腿、`browser-parity` P1–P8 与 `gate-all --auto` 6/6 绿）**
   - **`MT-H2-TAC-A2`**（起点 `MT-H2-S600.bak`，仅训 `tacBias,skillHead`，`lr=0.008`, `batch=24`, `1800g`, `--shapeKey=curse:-0.60`, `--clearW=0.25`）：Stage 1 胜率 `49.67% → 52.75%`，`curse` `24(154) → 13(69)`，**`multi 场B` 从 `3.42` 升至 `3.61/局（Δ+0.19 OK，农民胜率 100%）`**（彻底扭转昨晚重刑清洗臂 `MT-H2-CURSE-A7` 掉成 `场B=0 / 0%` 的崩溃）。
   - **`TK-PG2-TAC-A2`**（起点 `TK-PG2-A8.bak`，仅训 `tacBias` 180 维，`lr=0.015`, `batch=24`, `1800g`, `--clearW=0.40`）：Stage 1 胜率 `52.33%`、`tank` `28 → 32`，且 180 维自己学出 `gun` 避盾（`-0.337`）、`snipe` 破盾（`+0.189`）、`tank` 推进与火弱追打（`+0.237 / +0.106`）、`holo` 被动抑制（`-0.423`）。

---

## 二、禁止踩坑与硬纪律（`AGENTS.md §15–§24`）

1. **明确禁止重复失败路径（`§15`）**
   - ❌ 禁止再开 `avoidCurse=0.70–0.90` 重度强制替代（已证会把无威胁局面的主动进攻欲洗死、令 `multi 场B` 归零）；**仅限例外**是 `MT-TAC-B2E/B2F`（`p=0.85/1.00、w=0.20、clearW=0.50`，同 seed 单臂），用于验证新 pre-shrink clearW 能否救回旧禁区；若 `multi 场B < 3.20` 或农民胜率 `<95%` 立即止损，不再加码；
   - ❌ 禁止在 `arenaPool=names:...` 里写入 `only:ji`（[`roster-lib.mjs`](../../training/proto2/roster-lib.mjs) `names:` 只认 `OPP_SPECS` 名字与 `pack:<id>`；需 `only:ji` 混合对抗请用默认 `arena2` 池，或把 `farmer/cautious` 配高 `--clearW` 与默认混合池两阶段配合）；
   - ❌ 禁止继续对外科拼接过渡包 [`TK-FIELD-H2`](../../docs/artifacts/TK-FIELD-H2.bak) 做降废续训或同族插值（`TK-PROTO-F80-A0b/A1` 与 `H50..H85` 已证一压废珠 `场B` 立即掉回 `0.06–0.10`）；
   - ❌ 禁止在只训小头部（`--onlySeg=tacBias` / `tacBias,skillHead`）时沿用 `lr=0.0005 × 25 步`（最大步长仅 `0.0125`，拉不动主网 3–15 量级 logit；只训头部须配 `batch=24` 与 `lr=0.005–0.015`，若放开 `cand/policyHead` 则压低到 `lr=0.00015–0.0003`）；
   - ❌ 禁止拿 `selftest3` 红座（`MN-PG`）起步训练，禁止为了保过线而拼参数段。
2. **过程铁律**
   - 并行子任务 **≤ 2**，后台任务靠事件唤醒，**严禁前台 `sleep` 轮询**（`§12`）；
   - 每臂第一枚 `.bak` 落盘即验 `v:92 / arch=S1o / 16741`（开启 `tacBias` 时）+ `selftest3` 全绿（`§16`）；改默认训练/采集代码若声明默认路径不变须跑同 seed 双跑校验 `wid` 全等（`§17`）；
   - 任何时候盯住 **真实时钟** 排程（`§13`）；
   - **禁止物理删文件**（`§24`）：清理任何旧权重/未入池报告或临时输出前须先对账 [`registry.tsv`](../../champion-map/data/registry.tsv)，在册有主不准挪走，无主冗余件保留相对路径整体挪入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-30-overnight-qwen\`；
   - **门禁**：不跑 `--group=engine` 整轮；改动训练/池文件后统一跑 `node tools/gate-all.mjs --auto`（`§9`）。

---

## 三、现役池核心短板盘点（`v2.1.56`，35 枚：`hard 17 / soft 18`）

| 优先级 | 目标方向 | 现役代表问题包 / 槽位 | 关键指标目标与替代思路 |
|---|---|---|---|
| **P0** | **非 `FS` 重度孤儿空贴清零** | `MT-H2-S600`（`hard`, `curse=24(154)`）、`TN-S5`（`hard`, `curse=33(210)`）、`TM-S5-a40`（`soft`, `curse=25(212)`） | `curse <= 2` 格（自对局孤儿 `<=3`），保住 `miniT/taunt/transfer/jinshield` 核心位、`exam-fb` 不跌破门槛且 `seatKill=0` |
| **P1** | **干净非藤甲 `tank` + 高 `场B` 替代包** | 底座 `TK-PG2-A8`（`tank=28, armor=5, 废=40.8%, multi 场B=0.07`）；池侧目标替换过渡包 `TK-FIELD-H2`（`废=59.3%, proto=0`）或同质化 `TA-S1` / 高废 `nov21-armor-tzt2d`（`97.2%`） | `tank >= 18`、`armor <= 6`、`废 <= 45%`、`multi 场B >= 0.45`、`long 农民 >= 95%`、`promote 0 blocks`、`seatKill=0`、`Arena B >= +10pt` |
| **P1** | **真包狙击/电磁炮环境扩散 `proto`** | `PROTO-X1-S600`（`hard`, `proto=15, 废=60.7%`）；常规非 `PH` 家族底座（`DG-PG2`、`L1B-S1200`、`MT-H2` 清洗版、`PG-DR`） | ① `PROTO-X1-S600` 降废至 `<= 42%`（保 `proto >= 12`）；② 非 `PH` 家族产得 `1–2` 枚绿色 `proto >= 6` 载体进 `soft` 替 `nov21-armor-tzt2d` 或 `SOFT-RING-C3G25` |
| **P2** | **次级空贴清理 & 清零全池最后 1 枚红座 `MN-PG`** | `TF-DR`（`hard`, `curse=9, 废=94.1%`）、`L1B-S1200/S600`（`soft`, 贴 `26/22` 爆 `0`）；红座 `MN-PG`（`hard`, 唯一 `selftest3` 红座，可用绿底 `RG-MN` 重造） | `TF-DR` 清 `curse<=1` 且废珠压到 `<= 50%`；`RG-MN → MN-H2` 取绿色 `seg` 过 `win >= 48% / 废 <= 45% / mine >= 15` 替下 `MN-PG` |

---

## 四、分阶段执行方案（00:05 → 08:30，按需动态收放）

### Phase 0（00:05–00:30 · 25 min）：基线复核与盘点

1. 检查 `git status --short`（应在 `e840ee0b` 或本计划提交上干净起步），运行 `node training/knobs.mjs --check` 验证 `暗键 0`。
2. 盘点现有可复用绿底底座：`scratch/arms/MT-H2-TAC-A2.bak`、`scratch/arms/TK-PG2-TAC-A2.bak`、`scratch/arms/TK-PG2-A8.bak`、`docs/artifacts/MT-H2-S600.bak`、`docs/artifacts/TN-S5.bak`、`docs/artifacts/TM-S5-a40.bak`、`docs/artifacts/PROTO-X1-S600.bak`、`docs/artifacts/RG-MN.bak`、`docs/artifacts/DG-PG2.bak`、`docs/artifacts/L1B-S1200.bak`。
3. 用 `MT-H2-S600` 做 1000 局 mean/ridge 同 seed 校准（`pg-train` 当前下限为 1000 局）；只有 ridge 的 `valueCapacityR2.gX/gF` 均 >0 才允许正式臂用 ridge，否则全部主臂显式 `--baseline=mean`。
4. 建立 `scratch/carrier-eval/<ARM>/` 目录规范，先跑一臂 T0/T1/T2 烟雾链，确认 `.bak`、meta、命令、日志、Stage 1、exam-fb、seat、Arena B 八件都能落盘后再放量。

---

### Phase 1（00:30–02:45 · 135 min）：Track B —— 借助 `tacBias` + 修复版 `KL_CAND` 彻底清洗 `MT / TN / TM`

**核心假设**：`MT-H2-TAC-A2` 提示 `tacBias,skillHead` 可能同时在 `场B 3.42 → 3.61` 与 `curse 24 → 13` 上有效，但该臂为 ridge 负 R² 且缺 T0/T1 对照，只能当存在性线索。正式臂先按 0.2 做 T0/T1/T2，再放开 `tacBias,skillHead,policyHead,cand`（低 `lr` + `KL_CAND` 剔 `curse` + `--clearW=0.25`），目标把 `curse` 压到 `<= 2`，同时守住 `场B` 与主力功能。

1. **`MT-H2-TAC-B1/B2`（`MT-H2-S600` 清洗）**
   - 从 `scratch/arms/MT-H2-TAC-A2.bak`（或直起 `MT-H2-S600.bak` + `--tacBias=1`）起步：`--seed=20261354 --baseline=mean --onlySeg=tacBias,skillHead,policyHead,cand --lr=0.0002 --batch=48 --games=2400 --segEvery=600 --clearW=0.25 --klW=0.25 --klCand=0.20 --klTilt=miniT,drain,ring,holo --klTiltMul=4 --shapeKey=curse:-0.65`（注意同步用 `tools/probe-minit-effectiveness.mjs` 复核 `miniT` 靶向有效分）。
   - **过线后进入 0.4 完整入池链，不在 Phase 1 直接改池**（门槛：`selftest3` 全绿、`curse <= 2`、自对局孤儿 `<= 3`、`miniT >= 4` 格且靶向有效分不弱于基线、`win >= 48%`、`废珠 <= 38%`、`exam-fb` 场B `>= 3.20` 且农民 `>= 95%`、`promote 0 blocks`、`seatKill=0`、`Arena B >= 0pt`）。
2. **`TN-S5-TAC-B1`（`TN-S5` [`hard`]）＆ `TM-S5-TAC-B1`（`TM-S5-a40` [`soft`]）**
   - 并行 2 路起跑：`TN` 显式 `--seed=20261355 --baseline=mean`，`TM` 显式 `--seed=20261356 --baseline=mean`；同样启用 `--tacBias=1 --clearW=0.25 --shapeKey=curse:-0.50..-0.65` + `KL_CAND` 修复（**禁用 `avoidCurse=0.7+`**），对 `TN` 额外加 `--klTilt=taunt,holo,jinshield,ring,drain --klTiltMul=3` 并第一时间盯死 `90210 全程只防御 < 25%` 阈值；对 `TM` 加 `--klTilt=taunt,holo,jinshield,ring,drain,miniT,transfer --klTiltMul=3`，守住 `miniT >= 4 / jinshield >= 35 / transfer >= 15`。
   - **止损条件**：若连开 2–3 阶参数（如仅尾部 vs `tacBias,skillHead,policyHead,cand`）均出现 `curse` 与 `场B/taunt/miniT` 不可兼得，记清边界后暂留原包，转向 Phase 2 不死磕单一槽位。

---

### Phase 2（02:45–05:30 · 165 min）：Track C/D —— `tacBias` 非藤甲 `tank` 破局 + 真池 `proto` 扩散与降废

#### 2A. 干净非藤甲 `tank` + 场B（从 `TK-PG2-A8` 救场B，替代过渡拼接包 `TK-FIELD-H2`）
- **出发点**：`scratch/arms/TK-PG2-A8.bak`（`tank=28 / armor=5 / 废珠=40.8% / 兑现=88.1%`）或 `scratch/arms/TK-PG2-TAC-A2.bak`（`tank=32 / win=52.33%`）。
- **课程设计**（解决 `only:ji` 缺失导致的 `场B=0.07–0.10`）：
  - 用默认混合 `arena2` 池（内建含 `only:ji` 等固定对手与多样脚本）**加权偏多/长局**：不传入限制把 `only:ji` 挡掉的 `arenaPool`，直接用 `--seed=20261353 --baseline=mean --arenaShapes=3:multi,5:multi@2,5:long` 配 **`--clearW=0.50..0.70 --dmgW=0.05 --lamExp=0.35 --penDeadElec=0.25`**，配合 `--onlySeg=tacBias,skillHead,policyHead,cand --lr=0.0002` 与 `--klW=0.25 --klCand=0.20 --klTilt=tank,sword,snipe,holo,ring --klTiltMul=4 --shapeKey=tank#shield:0.15,tank#bad:-0.08,curse:-0.15`；
  - 若需要补盾覆盖：再接 1 段短程高盾真包池（`names:pack:PUR-H1-S600,pack:LE-S2,pack:TN-S5,pack:TM-S5-a40,guardgun,guardspam,farmer,wall`，带 `--clearW=0.45`）拉稳 `tank` 与废珠。
- **验收落点**：`selftest3` 全绿（**严禁再用参数拼接救 `selftest3`**）、`tank >= 18 / armor <= 6 / 废 <= 45%`、`exam-fb multi 场B >= 0.45 / long 农民 >= 95%`、`promote 0 blocks`、`seatKill=0`、`Arena B >= +10pt`。达成后在 `soft` **替下 `TK-FIELD-H2`**（直接实现同档零拼接+低废升级）；若能多产出 1 枚，再替下同门 `TA-S1` 或高废 `nov21-armor-tzt2d`（`97.2%` 废珠）。

#### 2B. 真池 `proto` 扩散与 `PROTO-X1-S600` 降废
1. **`PROTO-X1-TAC` 降废**：从 `docs/artifacts/PROTO-X1-S600.bak` 起，开 `--seed=20261357 --baseline=mean --tacBias=1 --onlySeg=tacBias,skillHead,policyHead,cand`（利用 `tacBias` 里已有的 `threatHigh / threatQuiet` 显式门限分流 `proto` 与低威胁防御，减少无谓蓄废珠）+ 重火力真包池 `names:pack:PG-CN,pack:PG-CN-S1200,pack:R-GD12,pack:PG-DR,pack:PH-S2,heavyfire,gunspam,combocounter,mix` + `--lamExp=0.75 --penDeadElec=0.45 --beadSpendW=0.10 --klW=0.25 --klCand=0.20 --klTilt=proto,holo,ring,drain --klTiltMul=5 --clearW=0.25 --shapeKey=proto#threat:0.20,proto#quiet:-0.08,curse:-0.15`；目标把废珠从 `60.7%` 压至 `<= 42%`（保 `proto >= 12` 格、`long 场B` 不退化）。
2. **非 `PH` 家族扩散 `proto`（解决全池集中度）**：
   - 优先挑选本身胜率好、生态位适合补泛用盾控的绿底 **`DG-PG2`、`L1B-S1200` 或 Phase 1 新版 `MT-H2` 清洗版 / `PG-DR`**；
   - 开启 `--seed=20261361 --baseline=mean --tacBias=1` + 上述重狙击/电磁炮真包混合对手池 + `--shapeKey=proto#threat:0.25,proto#quiet:-0.10,curse:-0.15 --biasKey=proto#threat --biasW=0.05..0.10 --biasProb=0.70 --klTilt=...,proto,holo --klTiltMul=6 --clearW=0.20`；
   - 目标产得 1–2 枚非 `PH` 家族新绿色 `proto >= 6` 格、低废 `<= 45%`、`promote 0 blocks`、`seatKill=0` 载体，进入 `soft` 替换高废 `nov21-armor-tzt2d`（`97.2%` 废珠）或 `SOFT-RING-C3G25`（先确认不破坏覆盖与阶梯）。

---

### Phase 3（05:30–07:15 · 105 min）：次级空贴（`TF-DR` / `L1B`）与最后 1 枚红座 `MN-PG` 清零

1. **`TF-DR-TAC`（`hard`, `curse=9`, `废=94.1%`）＆ `L1B-TAC`（`soft`, `贴 26/22 爆 0`）**：
   - `TF-DR` 起步：`--seed=20261358 --baseline=mean --tacBias=1 --lamExp=0.80 --penDeadElec=0.45 --beadSpendW=0.15 --clearW=0.20 --shapeKey=curse:-0.45 --klW=0.35 --klCand=0.25 --klTilt=transfer,holo,ring --klTiltMul=3`；目标 `transfer >= 20 / 废 <= 50% / curse <= 1`。
   - `L1B-S1200 / S600`：轻量 `--seed=20261359 --baseline=mean --tacBias=1 --shapeKey=curse:-0.40 --clearW=0.20 --klW=0.35 --klCand=0.25`，守住 `win >= 52% / 废 <= 25% / curse <= 1`（注意 `soft` 唯一 `taunt` 覆盖若已由 `TM` 清洗版接稳或保住 `L1B-S1200` 自身 `taunt>=1`）。
2. **`MN-H2`（从绿底 `RG-MN.bak` 替换 `hard` 最后红座 `MN-PG`）**：
   - 从 [`docs/artifacts/RG-MN.bak`](../../docs/artifacts/RG-MN.bak)（`selftest3` 绿）起，开 `--seed=20261360 --baseline=mean --tacBias=1 --clearW=0.20 --lamExp=0.55 --penDeadElec=0.40 --klW=0.45 --klCand=0.30 --klTilt=mine,ring,guard,holo --klTiltMul=3 --shapeKey=curse:-0.20`，`1800g` 每 `600` 局落快照；
   - 挑 `selftest3` 全绿 `seg` 检查 `Stage 1`（`win >= 48% / 废 <= 45% / mine >= 15` 格）、`exam-fb`、`promote 0 blocks`、`seatKill=0`、`Arena B >= +10pt`；过线后按 0.4 完整链在 `hard` 原位替下 `MN-PG`，实现 **全池 35/35 全员绿座**。

---

### Phase 4（07:15–08:30 · 75 min）：全池验收、隔离归档、门禁与收工交接

1. **完整入池链（`AGENTS.md §20`）**：每次换池严格按顺序走完：
   - 候选先过 `selftest3`、Stage 1/2、`exam-fb`、`promote-champion --dry --support=2`、`90210/90211 seatKill=0`、6-seed Arena B、`measure-point --bake`；
   - 候选全部过线后才 `pool-add`；随后若头部前 4 `hard` / 前 1 `soft` 变更则先升 `fixtures.tsv`，按批次重扫 35 枚 Stage 1+2，再 `check-canonical-seat`（复查同带其余成员相对线 `seatKill=0`）→ `pool-add --audit` → `build-pool-bundle --split` → `probe-diff-ladder --pool=1`（`2p-rule`, `2p-legacy`, `5p-multi`, `5p-long` 四组全部严格单调且附误差量）→ `rebuild-map` + `map-selfcheck`；
   - **最后才退役旧资产**：对账 [`registry.tsv`](../../champion-map/data/registry.tsv)，保留相对路径挪入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-30-overnight-qwen\`。
2. **门禁验证**：按改动面显式跑 `meta/probe/spec/smoke/battle/map` 等定向组；只有工作树确认只含本班改动时才用 `node tools/gate-all.mjs --auto`，并注明“不是整轮认证”；不跑 `--group=engine`。
3. **文书与交接（`AGENTS.md §11, §14, §19`）**：
   - 更新 [`docs/TRAINING-RUN-LOG.md`](../TRAINING-RUN-LOG.md) 全量有效与止损臂记录；
   - 更新 [`CHANGELOG.md`](../../CHANGELOG.md)（按 `v2.1.57+` 顺序记录新版本变更与四组阶梯实测值）；
   - 更新 [`README.md`](../../README.md) 只写最新池现状，顺手清掉旧历史快照（数值范围统一用 `–` 不用 `~`）；
   - 留存 [`docs/research/HANDOFF-2026-11-30-morning.md`](HANDOFF-2026-11-30-morning.md) 给白班接手。
