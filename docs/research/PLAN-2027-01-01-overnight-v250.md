# 通宵班作战计划：冲刺 `v2.5.0`（`60/60` 满覆盖 + 换招率提质 + 强弱带去倒挂）

> **制定时间**：2027-01-01 23:20（GMT+8）
> **基线状态**：`v2.4.52 / epirus331 / d73ea5b4`（本地领先 `origin/main` 5 笔地图/审计整理提交，均已过定向门；推不推由白班/用户拍板，本班专注训练与换池）。
> **硬版本铁律**：**只有正式达成 `OK 60/60`（`hard 30/30 + soft 30/30`，欠票 = `0`）且通过全部发布门槛后，才升 `v2.5.0`**；任何中间阶段换池均保持 `v2.4.53+`。
> **配置单一来源**：训练旋钮契约一律以 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md) 为准，本文不复抄旋钮定义（`AGENTS.md §11`）。

---

## 一、现状硬账（`v2.4.52` 实测基线，2027-01-01 23:18）

- **池规模与卫生**：`24 = hard 12 / soft 12`（`poolSig=d8e5aaa54900`，`fx-pool0101a`，`invited=0`，`seatKill=0`）。
  - 钉定锚（**本班不动锚**）：`TN-PRO3`、`MN-A6-U1S55`、`V3-CMBS`、`V3-D1221-CMN2`、`AP4V-80`。
  - 全池 `JSD<0.02`：**`1` 对**（`DP-P3 ↔ AP4V-80 = 0.0048`，跨 hard/soft）；`<0.05` 共 `11` 对。
  - 全息 `perCast.holo`：`tot=204` / 严格负效 `neg(<0)=110` / `≤0=129`（单开全息清洗线维持关闭，仅守住不反弹）。
  - `diff-ladder` 全量（8×8×1000）：16/16 正序分离，最窄 **`≥7.13σ`**。
- **距离 `60/60` 只剩最后 `2` 票**：
  - `SOFT`：**`30/30`**（满额零缺口）。
  - `HARD`：**`28/30`**，仅欠 **`hard:mine 2/3`**（现 `DK2P-B`、`DP-P3`）与 **`hard:miniT 2/3`**（现 `DP-P3`、`HF-MTQ4`）。
- **三大结构短板（本班必须协同解决，严禁靠刷单卡凑伪 `60/60`）**：
  1. **最后 2 票缺口 + `DP-P3` 拖底**：`DP-P3[hard]` 一身背 4 张关键票（`tank 6/6, cannon 3/3, mine 2/3, miniT 2/3`），但 6 种子 `arR6 = 24.5`（`A=30.9 / B=24.5 / C=27.7`）是全 hard 地板，既输给 6 枚 soft，又贡献全池唯一的 `JSD=0.0048` 克隆对。
  2. **强弱带倒序（`arR6` 倒挂 `22/144`，`arS6` `15/144`，`arL6` `26/144`，`C` `24/144`）**：
     - 倒挂高度集中在 **4 枚包**身上（占掉几乎全部 22 组）：
       - **`MR-HL-R1[soft]`**：`arR6=90.8`（`arS6=48.6 / arL6=132.3` 全池第 2！）→ **1 枚赢 11 枚 hard（占 `11/22`）**；但背 7 张 soft 紧票（`ring, railgun, transfer, laserEye, firestorm, dualGun 1/1, mirror 1/1`）。
       - **`DP-P3[hard]`**：`arR6=24.5` → **1 枚输 6 枚 soft（占 `6/22`）**。
       - **`EH-F65[soft]`**：`arR6=62.4`（`arL6=74.4`）→ 赢 5 枚 hard；仅背 3 张紧票（`ring, railgun, taunt`）。
       - **`FS-CS7-MT2[soft]`**：`arR6=51.3`（`arL6=64.2`）→ 赢 3 枚 hard；**仅背 1 张紧票（`miniT 3/3`）**！
  3. **换招率（`switchJs`）洼地**：
     - `hard` 均值 `0.0825` / 中位 `0.0888`：非锚短板仅 **`ECO-F15-P4 = 0.0459`**（全 hard 最低！另有锚 `V3-CMBS 0.0522`、`MN-A6-U1S55 0.0547`；其余 9 枚均 `0.0768–0.1044`）。
     - `soft` 均值 `0.0644` / 中位 `0.0528`：非锚重灾区为 **`PU-LEW-CR17 = 0.0307`**、**`EL24-50 = 0.0342`**、**`V3-CMB15 = 0.0429`**、**`M4U-55 = 0.0510`**、**`ARM-BEAM-V4 = 0.0521`**、**`MR-HL-R1 = 0.0535`**。

### 现役 `hard` / `soft` 非锚紧票速查（选退槽前必跑官方 `pool-swap-whatif`）

| 槽位（非锚） | `arR6` (`S/L`) | `swJs` | 紧票 / 欠票负担 | 战术定位 |
|---|---:|---:|---|---|
| **`CSDG-H1[hard]`** | `84.4` (`73.1/96.3`) | `0.1044` | `firestorm(3/3), mirror(1/1)` | **负担最轻的强 hard**；原地加 `mine` 或 `miniT` 冲第 3 票极佳 |
| **`FS-TR-BT3[hard]`** | `52.4` (`47.4/57.8`) | `0.1018` | `sword, railgun, tank, firestorm` | `scratch/kimi-w7/fuse/` 已有 6 枚未测融合；适合冲第 3 票兼提强度 |
| **`ECO-F15-P4[hard]`** | `76.0` (`75.7/77.0`) | **`0.0459`** | `sword, railgun, laserEye, proto` | **hard 唯一非锚 `swJs` 洼地**；`kimi-w7/fuse/` 已有 6 枚未测融合 |
| **`ARM-D1F50[hard]`** | `49.8` (`59.2/40.8`) | `0.0926` | `sword, cannon, transfer, laserEye` | `kimi-w7/fuse/` 已有 6 枚未测融合；冲第 3 票兼提长程 |
| **`DP-P3[hard]`** | **`24.5`** (`16.1/33.1`) | `0.0972` | `tank, cannon, mine(2/3), miniT(2/3)` | **必须原地提强（`arR6≥55`）并拆 `JSD=0.0048`** |
| **`FS-CS7-MT2[soft]`** | **`51.3`** (`38.4/64.2`) | `0.0685` | **仅 `miniT(3/3)`** | **最易切除的 soft 倒挂源**（降强至 `15–35` + 提 `swJs≥0.08`） |
| **`EH-F65[soft]`** | **`62.4`** (`50.7/74.4`) | `0.0809` | `ring, railgun, taunt` | 二号可切 soft 倒挂源（降强至 `20–40` + 保 `swJs≥0.08`） |
| **`MR-HL-R1[soft]`** | **`90.8`** (`48.6/132.3`) | **`0.0535`** | 7 紧票（含 `dualGun 1/1, mirror 1/1`） | **头号倒挂源（赢 11 hard）兼低换招**；需定向软化或跨带配对 |
| **`PU-LEW-CR17[soft]`** | `5.3` (`14.3/-3.7`) | **`0.0307`** | `railgun, firestorm, purify(1/1)` | **全池最低换招率**；原地提 `swJs≥0.075` 而不拉超 `arR6>35` |

---

## 二、通宵班分阶段执行路线（按 ROI 严格排序）

> **夜班裁量原则（`AGENTS.md §23`）**：凡满足预注册准入门槛（四关全绿、`pool-swap-whatif` 不掉格不增欠票、不违反 `swJs`/强度约束），**直接走 `node tools/pool-batch-swap.mjs` 落盘并补测 6 种子**，不留「待裁」。每完成一个里程碑单独 commit（不带 `scratch/` 与 `.workbuddy/`）。

### 阶段一（00:00–00:30，~20 min）：快扫 `scratch/kimi-w7/fuse/` 18 枚现成融合包（零训练白捡大鱼）
- **对象**：`scratch/kimi-w7/fuse/` 已制好的 18 枚融合包（`{AP4-DUAL-7, DP-P3} × {ARM-D1F50, ECO-F15-P4, FS-TR-BT3} × {0.35, 0.5, 0.65}`）。
- **步骤**：
  1. 6 路并发跑 `node tools/pool-skill-report.mjs --stage=1 --candidate=<bak> --out=scratch/overnight-s1`（`fx-pool0101a`），约 2–3 分钟全扫完。
  2. 立刻建筛选表（必列：`mine`、`miniT`、`sword/railgun/tank/cannon/laserEye/proto/transfer/firestorm`、`swJs`、`holo`、`wr`、`JSD vs AP4V-80`）：
     - **A 类大鱼（直接冲 `60/60`）**：替 `FS-TR-BT3` / `ECO-F15-P4` / `ARM-D1F50` 时，能稳保母本全部紧票 **且** 新增 `mine` 或 `miniT`（最好双增！）**且** `swJs ≥ 0.075`（替 `ECO-F15-P4` 时 `swJs` 显著高于 `0.0459`！）。
     - **B 类大鱼（原地拯救 `DP-P3`）**：替 `DP-P3` 时保住 `tank + cannon + mine + miniT`，同时 `JSD vs AP4V-80 ≥ 0.025` 且 `wr` 明显高于 `DP-P3`（预示 `arR6 ≥ 50`）。
  3. 对命中的 Top 2–4 枚立刻跑 `promote --dry --support=0` + `promote-champion2p --games=80` + `probe-human-seat`（双种子 `90210/90211`）+ `pool-swap-whatif`。若直接过闸，立刻 `pool-batch-swap` 落盘；若仅差 2P 或微掉一票，记录为阶段二最优先抛光底座！

### 阶段二（00:30–03:00，~2.5 h）：攻克最后 `2` 票（`hard:mine 2→3/3` + `hard:miniT 2→3/3`）并顺带抬 `DP-P3` 强度与 `ECO-F15-P4` 换招率
按阶段一结果动态选路，**两条战线最多 2 路并行（`AGENTS.md §12`）**，均沿已背靠背验证的 **`fam=24` 二段式管线**（`supfit-gd --winKeys` 窗口掩码蒸馏 → 高熵轻锚 PPO `--entW=0.025 --anchorKlW=0.004..0.012 --lrDecay=cosine` → 主动破僵/2P 均衡抛光 → 同盆融合）：

- **战线 1（冲 `hard:mine 2→3/3` 兼保高 `swJs`）**：
  - **首选载体：`CSDG-H1`**（`arR6=84.4`、`swJs=0.1044`，仅背 `firestorm` + `mirror` 两票！）或 **`FS-TR-BT3`**（若阶段一 `*-FS-TR-BT3-*` 接近过关，直接接棒做 2P/主动破僵 PPO 抛光）。
  - **配方**：`supfit-gd --winKeys=mine --winAnchorW=1.0 --rolloutMode=game`（教师用 `DK2P-B` 或 `DP-P3`；第一枚落盘必按 §16 验 `v/arch/params`）→ Stage-2 PPO（去 `ring` + 适度 `minePen` 防地雷灌水 + 高熵保 `swJs≥0.085` + 主动/被动混合对手池，避免盲目灌水）。
  - **预注册过闸线**：`mine PASS`（`triggerRate≥25%` 且 `uses≥20`）、稳保被替槽全部紧票（`pool-swap-whatif ΔOK≥+1` 或 `Δshort≤-1`）、`swJs ≥ 0.080`、四关全绿、`6seed arR6 ≥ 60`。
- **战线 2（冲 `hard:miniT 2→3/3` + 兼修 `ECO-F15-P4` 低换招或 `DP-P3` 拖底）**：
  - **禁区重申**：**禁止 `--shapeKey=miniT` 正向塑形**（已证导致盲目灌水与 `swJs` 腰斩）；参考 `v2.4.51 HF-MTQ4` 成功的**「负 `miniT` 过滤空放 + `payoffW` 只奖真实无效化」**或 **`supfit-gd --winKeys=miniT`（教师 `DP-P3`/`HF-MTQ4`）→ 高熵轻锚 PPO → 同盆融合**。
  - **双目标优先级**：
    1. 若阶段一 `DP-ECO-F15-P4-*` 或 `DP-ARM-D1F50-*` / `DP-FS-TR-BT3-*` 有近达标胚子，直接抛光替 **`ECO-F15-P4`**（一次做到 **`miniT 2→3/3` + `swJs 0.0459→0.08+`**！）或 **`FS-TR-BT3` / `ARM-D1F50`**；
    2. 否则直接从 **`ECO-F15-P4`** 或 **`CSDG-H1`** 做 `winKeys=miniT` 二段式蒸馏 + 高熵 PPO。
- **战线 2b（原地救 `DP-P3[hard]`，把地板从 `24.5` 抬到 `≥55` 并清零 `JSD=0.0048`）**：
  - 若阶段一 `DP-*` 融合包里有 `arR6` 暴涨（`wr` 升）且保 `tank/cannon/mine/miniT` 的，直接做 2P/主动破僵 PPO 抛光替 `DP-P3`；
  - 否则以 `DP-P3` 为底座做「强度+多样性脱离」PPO（把 `AP4V-80` 放入对手池拉远距离、提升主动击杀 `--dmgW=0.10 --clearW=0.10 --zeroThreatDefPen=0.08`、`entW=0.025`、`anchorKlW=0.006`），必须同保 `tank + cannon + mine + miniT` + `JSD vs AP4V-80 ≥ 0.025` + `arR6 ≥ 52`（至少砍掉 `DP-P3` 造成的 5–6 组倒挂！）。

> **阶段二达标检查点**：跑 `node tools/pool-skill-coverage.mjs` 达成 **`OK 60 格 / 未达标 0 格`**！此时先暂保持 `v2.4.53+`（或 `v2.4.54`），进入阶段三收干净「倒挂 + 换招率」再统一发 **`v2.5.0`**！

---

### 阶段三（03:00–05:15，~2.25 h）：清理强弱带倒挂（`22/144 → ≤6/144`）+ 拉升 `soft` 换招率
在 **`60/60` 已锁定**的基础上，用外科手术逐一拔除 3 枚软带超强/死板包（绝不破坏 `SOFT 30/30`！）：

1. **第一刀（最低风险）：`FS-CS7-MT2[soft]`**（现 `arR6=51.3 / arL6=64.2`，赢 3 hard，**仅背 `miniT 3/3` 一票！**）
   - 做法：先从仓内历史已测 `soft` 范围（`arR6 ∈ [12, 36]`、`promote PASS`、`2P PASS`、`seatKill=0`）筛有没有现成 `miniT PASS` + `swJs ≥ 0.075` + `JSD ≥ 0.025` 的高换招包；若无，对 `FS-CS7-MT2` 跑一轮「高熵软化」PPO（高 `entW=0.035–0.045` + 提高随机/多样出牌权重 + 适度调低 `payoffW/dmgW`），把 `arR6` 温和压到 **`20–36`**、同时把 `swJs` 从 `0.0685` 拉到 **`≥ 0.085`**，稳保 `miniT`。
   - 收益：直接消除 `3` 组倒挂，且提升 soft 平均换招率。
2. **第二刀（高收益）：`EH-F65[soft]`**（现 `arR6=62.4 / arL6=74.4`，赢 5 hard，仅背 `ring, railgun, taunt` 3 票）
   - 做法：同上——优先筛库内 `arR6 ∈ [18, 38]` 且持有 `ring + railgun + taunt` 的健康软包；若无，对 `EH-F65` 做高熵软化 PPO，把 `arR6` 压至 **`22–40`**、保持 `swJs ≥ 0.085`、守住 `ring/railgun/taunt` 与四关。
   - 收益：直接消除 `4–5` 组倒挂。
3. **第三刀（核弹级，一次砍 11 组倒挂 + 拉高换招）：`MR-HL-R1[soft]`**（现 `arR6=90.8 / arL6=132.3`，赢 11 hard，`swJs=0.0535`，背 7 紧票含 `dualGun 1/1, mirror 1/1`）
   - **优先方案 A（原地高熵软化）**：以 `MR-HL-R1` 为起点，专门压制它在 `long`（5 血）的刷分滚雪球（增大 `entW=0.035–0.05` + `lrDecay=cosine` + 轻锚 `0.005–0.01` + 以 `long` 多元对手池抑制单一套路），目标是把 `arL6` 从 `132.3` 降到 `45–65`、`arR6` 从 `90.8` 降到 **`30–45`**、同时把 **`swJs` 从 `0.0535` 提到 `≥ 0.080`**，并逐票保住 7 张紧票（尤其 `dualGun` / `mirror`）。
   - **备选方案 B（跨带互换 `MR-HL-R1 ↑ hard`）**：仅当原地软化保不住 `dualGun/mirror` 时启用——用 `pool-swap-whatif` 预演把 `MR-HL-R1` 升入 `hard`（先把它 `swJs` 抬到 `≥0.08`）、同时把 1 枚偏软且带 `dualGun/mirror` 的新包放入 `soft`；前提是双带仍保持 `60/60` 且不改任何钉定锚。
4. **第四刀（换招率专项加分项，时间充裕必做）：`PU-LEW-CR17[soft]`**（`swJs=0.0307` 全池最低，仅背 `railgun, firestorm, purify`）
   - 以 `PU-LEW-CR17` 做高熵 PPO（`entW=0.035 + anchorKlW=0.006 + cosine`），把 `swJs` 从 **`0.0307` 拉到 `≥ 0.070`**，控制 `arR6` 留在 `5–35`（不制造新倒挂），保住 `railgun/firestorm/purify` 四关全绿。

---

### 阶段四（05:15–06:15，~1 h）：6 种子对齐 + 谱系收口 + **`v2.5.0`** 正式认证发布

仅当以下 **5 条发布门槛全部同时成立**时，方可将版本号升级至 **`v2.5.0`**（否则留在 `v2.4.5x` 并如实写清缺口）：

| # | `v2.5.0` 发布硬门槛 | 验收工具 / 口径 |
|---|---|---|
| 1 | **`OK 60/60`（`hard 30/30 + soft 30/30`，欠票 = `0`）** | `node tools/pool-skill-coverage.mjs` |
| 2 | **强弱带倒序显著下降**：`arR6` 倒挂 **`≤ 6/144`**（基线 `22`）、`hard` 最低 `arR6 ≥ 46`、`diff-ladder` 全量 16/16 正序且 **`≥ 6.5σ`** | `b-arena6-page-1214`（新包必须先跑 `arena-6seed-backfill` 补齐 6 种子！）+ `pool-ladder-batch --full` |
| 3 | **换招率净升**：`hard` 均值 **`≥ 0.086`**（`ECO-F15-P4` 若未替至少新入包全 `≥0.08`）、`soft` 均值 **`≥ 0.070`**（基线 `0.0644`），全池不得出现换招率比被替包更差的新包 | `skill-report/*.json` `stage1.switchJs` |
| 4 | **池卫生与谱系全绿**：`invited=0`、`seatKill=0`、`JSD<0.02 = 0 对`、`perCast.holo neg(<0) ≤ 110`、新入包祖先链落图/纯中转进 `champion-map/chain-evidence/`、新二段式包归 **`fam=24`** | `pool-behavior-distance`、`check-lineage`、`pipeline-audit`（池真问题 = `0`、全库 `≤ 2`） |
| 5 | **全套门禁认证**（**`v2.5.0` 里程碑发布适用 `AGENTS.md §9` 第 ③ 条发布认证**） | 先定向门全绿，最后升 `v2.5.0` 同步 `index.html` / `CHANGELOG.md` / `README.md` / `bundle --ver=epirus33x` 后，跑一次整轮门禁并显式带 `--full-reason="v2.5.0 60/60 里程碑发布认证"`；再跑 `knobs --check` 与 `rebuild-map`（`106 PASS / 0 FAIL`） |

---

## 三、操作红线与防踩坑清单（必读）

1. **绝不绕闸**：入池一律走 `node tools/pool-batch-swap.mjs`，禁止 `--invite` / `--seat=` / `--allow-coverage-drop`（`AGENTS.md §25–27`）。
2. **新包入池后必补 6 种子**：`pool-batch-swap` 完成后对新入池包跑 `arena-6seed-backfill` + `install-arena6-b-axis` + `rebuild-map`，保证 `b-arena6-page-1214` 全齐、报数三列 `A / B(arR6) / C=(A+B)/2` 齐全（`§7/§8`）。
3. **谱系与家族铁律（`§35` + 本日新规）**：
   - 新一代二段式包（`supfit-winmask` / `entW≥0.02, anchorKlW≤0.02` 及其融合产物）统一入 **`fam=24`**；同盆融合包默认继承父族，不再单开融合家族。
   - 严禁全量重跑 `champion-map/lineage.mjs`；所有删除/退役文件一律移入仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2027-01-02\`，严禁物理 `rm`（`§24`）。
   - `selftest3` 只作梯度起点预检，**不进任何池表、池报告或池资格判断**（`§32–33`）。
4. **D82 / D205 防雷**：新落盘进 `docs/artifacts/` 的 `.bak` 全部写进 `CHANGELOG.md` 最新条目点名行；包名里**避免独立 `-D1`/`-D2` 后缀**出现在最新 `CHANGELOG` 正文（会触发 `D205` 误判门号）。
5. **收工必留交接**：天亮前（无论是否升 `v2.5.0`）写 `docs/research/HANDOFF-2027-01-02-morning.md`，列清 A/B/C、60/60 票账、倒挂数、`switchJs` 前后对比、`JSD`、`diff-ladder` 与门禁日志；只 commit 不擅自 push（除非用户另有授权）。
