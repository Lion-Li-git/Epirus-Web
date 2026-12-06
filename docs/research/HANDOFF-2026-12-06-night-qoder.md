# HANDOFF · 2026-12-06 夜班（交接 Qoder）· 条件化训练方法分析与 `v2.2.17+` 后续任务清单

> **交接背景**：承接今日早/晚两段工作（`v2.2.13` 规则奇偶对齐与 PFSP 合池 → [`v2.2.14`](HANDOFF-2026-12-06-v2.2.14.md) `--wastePen` 4 枚异风格低浪费包入池 → [`v2.2.15`](HANDOFF-2026-12-06-tier-rebalance.md) `13/13` 分带重排 → [`v2.2.16`](HANDOFF-2026-12-06-viewer-family.md) 拆出 `fam 29` + 3D 旋转修复）。
> **当前基准**：仓库 `HEAD = c5a18d0ef6`（`pages` & `gates` CI 全绿）；在册池 **26 枚**（`hard 13 / soft 13`，两带均已覆盖全部 10 个 §155 稀有键）；规范架构仍是 `v:92 / S1o / obs6 / hid2=64`（19,681 参数），**不改网络架构**。

---

## 一、先清理现存的一处账务边界（开工前 2 分钟）

1. **`fixtures.tsv` 与 `pool-members.tsv` 真包夹具微漂**（P0 收口前置）：
   - `v2.2.15` 把 `COMBO2P-TRANS-PPO` 从 `hard` 移到 `soft`、把 `PGW64-FIRE-C3-PPO` 从 `soft` 移到 `hard` 时，未重排 [`pool-members.tsv`](../../champion-map/data/page/pool-members.tsv) 的 `[tier, id]` 行序，导致当前按表序取出的 `hard[:4] + soft[:1]` 变成了 `A6W64-MINE-PPO,COMBO5K-MULTI-PPO,DG-PG2-ECO-A6,P12a2-TANK-2P,COMBO2P-TRANS-PPO`，与 [`champion-map/data/skill-report/fixtures.tsv`](../../champion-map/data/skill-report/fixtures.tsv#L19) 声明的 `real-opponents` 不一致。
   - **后果**：`pool-skill-report.mjs --stage=2` 不查这一行所以当时未红，但下一次跑 `--stage=1`（或 `pool-add` 自动触发普查）会在第 492 行当场 `exit 2` 阻断。
   - **处理**：若要按规则真包重算 Stage 1，按 `AGENTS.md §8` 同步更新 `fixtures.tsv` 的 `fixtureKey`（新列族）与 `real-opponents`（或先把 `pool-members.tsv` 显式按 `tier+id` 排序后再对齐 `fixtures.tsv`）。

---

## 二、后续训练方法深度分析（什么有效、为什么会踩坑、接下来怎么练）

### A. 今日已实证有效的训练配方（`fam 29` 基线）

今日 4 枚入池包已经证明：**“盲出/同轴抱团”和“珠/贴贴浪费”不是架构瓶颈，而是目标函数和采样分布缺两块**：

1. **条件化 + 去浪费闭环（`--wastePen` + `--lamExp` + `--beadSpendW` + `--shapeKey`）**：
   - 在 [`ppo-train.mjs`](../../training/proto2/ppo-train.mjs) 与 [`ppo-worker.mjs`](../../training/proto2/ppo-worker.mjs) 新增了 `--wastePen=<float>`（默认 `0`；完整旋钮契约见 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)）。
   - 配合 `--payoffW=0.42 --lamExp=0.35 --beadSpendW=0.25–0.35 --shapeKey=charge:-0.20,curse:-0.30,curse#blocked:-0.25`，今日实测把 `V2-ARM-CLEAN` 相对母本 `P18AW64-ARM-TANK-PPO` 的 `armor` 盲出率从 `23.8%` 压到 **`8.5%`（`condRatio 1.33× → 1.74×`）**、`holo` 提到 **`3.63×`**、`tank` 用量 `383 → 903`；把 `V2-FS-CLEAN` 做到 **`天火` 局闭环 131/136（96.3%、0 空爆） + `花珠` 87.5% + `laserEye condRate 100%`**。
2. **用不同母本 + 差异化 `wastePen` 剂量主动拉开行为轴（避免单轴塌缩）**：
   - 早班 6 枚 PFSP 全挤在 `防 39.4–53.3% / 攻 14.0–24.6%`；
   - 今日证明：高攻底座（`RGMNW64` → `V2-MINE-CLEAN` 攻 `28.4%`）、双核环/反制底座（`COMBO5K` → `V2-COMBO5K-P2` 防 `20.6% / 环 5.6%`）、盾反底座（`P18A` → `V2-ARM-CLEAN` 防 `29.2%`）与控制底座（`FS` → `V2-FS-CLEAN` 防 `46.7%`）可以稳定共存且互不退化。

### B. 今日踩出的 4 个训练坑（夜班必须绕开）

1. **`wastePen` 过重（`0.20–0.30`）会打穿 `G4[multi] 珠爆发`**：
   - 实证：`V2-ARMOR-COND`（`wastePen=0.30`）、`V2-ARMOR-P2`（`0.20`）、`V2-ARMOR-P3`（`0.12` 且加重 `5:multi@8`）在 2P 均达 `96.4–98.4%` 且 `seatKill=0`，但全部只挂 **1 格**：`G4[multi] 珠爆发`（`72.3% / 70.3% / 73.0%`，线 `≤60%`），原因是一旦 `proto=0` 且 `defense` 压到 `~20%`，5 人乱斗遇到 4 席爆发流没有反制余地。
   - 正解：**温和剂量 `--wastePen=0.10–0.15` + `--anchorKlW=0.06–0.08` + `--mother=<已过 G4 的强母本>`**（`V2-ARM-CLEAN` 用该配方，在保住 `G4=14.3% / 22.7%` 极宽裕量的同时照样砍掉 64% 盲出）。
2. **`--mother` 双锚会锁死已知的 `0%` 2P 死格**：
   - 实证：`V2-CAN-CLEAN` 在 2P 19 格满分、仅 `reflectmix 0.0%`，接 `--mother=V2-CAN-CLEAN.bak --anchorKlW=0.06` 跑出 `V2-CAN-P2` 仍死在 `2.5%`；**拿掉 `--mother`、把 `--anchorKlW` 降到 `0.01`**（`V2-CAN-FREE`）立即把 `reflectmix` 从 `0%` 拉到 `50.0%` 且双种子人席全 `≤18.5%`。
   - 铁律：**补洞腿不锚着有洞的自己**；锚只用来保“还没退化的好母本能力”。
3. **`ppo-worker` 里 `--pfsp=1` 在 `n>2` 时不会产生“四席同脚本”桌面（这是今日多枚过 2P 却过不了 `human-seat`/`G4` 的结构性根因）**：
   - `V2-PGCN-P2`、`E3b-GEN-THEN-PFSP`、`V2-COMBO5K-COND`、`V2-ARMOR-P3` 都 2P 高分（`96–98.4%`），但 `5:long` 遇到 4 席 `reflectspam` 或 `gunfocus`（`只枪压制`）或 `beadburst` 就失守。
   - 根因在 `training/proto2/ppo-worker.mjs:243-278`：`if (pfspOn)` 在 `n>2` 对手席是**逐席独立抽样**（`pfspBank` 38 个脚本），训练中几乎永远遇不到 G4/人席测量那种**4 席同脚本齐刷（4×`reflectspam` / 4×`beadburst` / 4×`gunspam`）**；而原有的 `arena2.stratified` 齐刷只跑在 `pfspOn=false` 分支。
   - **默认形状不变提示**：今日已靠调 `--arenaShapes=2:multi@2,2:long@2,5:multi@2,5:long@6`（重加 `5:long`）救回 `V2-COMBO5K-P2`（`39% → 22%`）。**但更彻底的方法级升级**是在 `ppo-worker.mjs` 新增 opt-in `--pfspTeamFrac=<0..1>`（默认 `0` 保持默认路径逐位不变）：按该比例在 `n>2` 时让所有脚本对手席**共享同一个 PFSP 抽中的脚本**（重点覆盖 `reflectspam / gunspam / gunfocus / beadburst / tankline`），一次打穿 G4 与人席对齐盲区。
4. **`selftest3 腿F` 在离散 `max` 并列态的有限差分敏感性**：
   - `scratch/arms/V2-CAN-FREE2.bak` 在续训准备 `seed=60903` 时遇到 1 条 `bagua logit[0]` 数值导数分叉（`-1.000 vs -1.034`），直接阻断了续训。说明低熵包后段续训若撞到 `selftest3` 并列态，**从前一步（如 `V2-CAN-FREE.bak` 或加 2:multi 比重重跑起点）重起新种子**，不要在已锁死并列态上死磕。

---

## 三、Qoder 通宵班可执行优先级清单（按收益/风险排序）

> 执行原则：遵循 `AGENTS.md` §15–§24（夜班有裁量权，验证全过直接入池，不等待裁；先查结论不重复跑；第一枚验血统；所有物理删除一律改走 `pool-add --retire` 挪出仓外隔离区）。

### P0：`cannon` 补位冲击 §155 `10/10` + 清掉剩馀 `PFSP-C1/A1/C2` 与 `PG-CN(h24)`

池内当前 **9/10 达标**，唯一缺口是 **`cannon = 4/5`**（`PG-CN`, `PGW64-FIRE-C3-PPO`, `PFSP-C1-CANMINE`, `TK-FIELD-H2:1`），同时池里还剩 3 枚早期同质 `PFSP` 包与 5 枚 `h24` 旧件：

1. **T1（最短路径，1–2 小时）：炼出 1 枚条件化、低浪费的 `V2-CAN-*`（`cannon + miniT` 强攻/反制型），顶替 `PG-CN`（`h24`）或 `PFSP-C1-CANMINE`（47.1% 防 / `0/0/0`）**：
   - 现成遗产可参考：[`scratch/arms/V2-CAN-FREE.bak`](../../scratch/arms/V2-CAN-FREE.bak)（`cannon:16120`, `防御 28.8% / 攻击 17.0% / 集火 36.2%`, `90210` 人席双过 `≤13%`, `0` 珠贴浪费，2P `19/20` 过，仅 `reflectmix 50.0%`）；[`scratch/arms/V2-CAN-FREE2.bak`](../../scratch/arms/V2-CAN-FREE2.bak)（90210/90211 双批全过 `≤18.5%`, `reflectmix 50.0%`，因 `腿F` 未能再续）。
   - 建议配方（从 `PGW64-FIRE-C3-PPO.bak` 或 `V2-CAN-FREE.bak` 起，**不开 `--mother`**，重 `2:multi` 打穿 `reflectmix`）：
     `--games=6000 --lr=2e-4 --anchorKlW=0.01 --pfsp=1 --isFix=1 --seqOutV2=1 --ecoMix=0 --payoffW=0.42 --wastePen=0.10 --lamExp=0.35 --beadSpendW=0.30 --clearW=0.25 --shapeKey=charge:-0.20,curse:-0.30,curse#blocked:-0.25 --arenaShapes=2:multi@5,5:multi@4,5:long@2`
   - 成功标准：2P **20/20**（`reflectmix > 50%`）、`90210/90211 seatKill=0`、`promote --dry` 全绿、Stage 1 `cannon > 0`（最好配 `miniT` 或 `firestorm`）。入池后若保住 `PFSP-C1` 或同时练双炮包，可把 **`cannon` 拉到 `5–6`（§155 `10/10` 全达标！）**并淘汰 `PG-CN` (`h24`)。

2. **T2：条件化替换掉 `PFSP-A1-LES2`（`firestorm/laserEye`）与 `PFSP-C2-CHAIN-P4`（`taunt/transfer/miniT`）**：
   - 现状回溯：早班诊断确认 `PFSP-A1-LES2` Stage-2 `firestorm` `not inUse`、`charge` 收益为 0；`PFSP-C2-CHAIN-P4` 防御高达 `53.3% / 攻击 14.3% / 珠 0/0/0`。之所以 `v2.2.14` 没一起退它们，是为了守住池里的 `laserEye=5` 与 `miniT=5`。
   - **T2a（替 `PFSP-A1-LES2`）**：从 `LEW64-BEAM-C2-PPO` 或 `V2-FS-CLEAN` 做一次偏向低防/高集火版本（`--wastePen=0.12 --clearW=0.35 --pfsp=1 --arenaShapes=2:multi@3,5:multi@4,5:long@3`，不追求防 46%），争取做出 `防 25–33% / 攻 25%+` 且 `laserEye+firestorm` 双在用的控制刺客。
   - **T2b（替 `PFSP-C2-CHAIN-P4`）**：参考 Qoder `FINDING-2026-12-06-pfsp-recovery-leg.md` 与 `E3b` 线索，注入或微调 `miniT + taunt + transfer + laserEye`（**记得先试 `--pfspTeamFrac` 或重权重 `5:long@5`** 防住 `long 只枪压制` — `E3b` 2P 98.25% 但正因为 `long 只枪压制 38–42.5%` 被人席否决），练过再一换一。

### P1：实现 `--pfspTeamFrac`（可选引擎训练增强）+ 清理 `h24` 遗产包

3. **T3（推荐方法升级）：在 [`training/proto2/ppo-worker.mjs`](../../training/proto2/ppo-worker.mjs) & [`ppo-train.mjs`](../../training/proto2/ppo-train.mjs) 新增 `--pfspTeamFrac`（默认 `0`）**：
   - 默认为 `0`（跑 `seed=777` 同位对比证实默认路径逐位不变后才用）；开启时（如 `0.25`）在 `n>2` 对局按 PFSP 权重抽取 **1 名**基准脚本填满全部脚本对手席（并确保不破坏单局多人互异池）。
   - 验证对照：对曾只挂 `G4[multi] 珠爆发` 的 [`scratch/arms/V2-ARMOR-P3.bak`](../../scratch/arms/V2-ARMOR-P3.bak) 或只挂 `long 只枪压制` 的 [`scratch/arms/E3b-GEN-THEN-PFSP.bak`](../../scratch/arms/E3b-GEN-THEN-PFSP.bak) 跑 3600 局单一变量对照，验证是否能直接一针修好 4 席齐刷脚本漏洞。
4. **T4：逐步淘汰剩余 5 枚 `h24` 包并向“20–24 枚精简高纯度池”收敛**（呼应开局目标）：
   - 池中现存 `h24` 仅剩 5 枚：`PG-CN (hard)`、`DG-PG2-SOFT-A3 (soft, fixtures top1)`、`MT-TAC-B2K (soft)`、`TA-H1-S600 (soft)`、`TK-FIELD-H2 (soft)`。
   - 原则：**每清退 1 枚 `h24`，必须有对应 `h64 + fam 29` 低浪费件补齐其带位覆盖与 §155 配额**；`DG-PG2-SOFT-A3` 若要替换，须同步刷新 `fixtures.tsv` 与全池 Stage 1。

### P2：端到端与账务收口（合批做一次）

5. **T5：若调整了池成员或分带**：
   - 同步 `fixtures.tsv`（对齐 `pool-members.tsv` 的 `hard[:4] + soft[:1]`）；
   - 重跑 **8-seed `77000..77007` × 1000g `2P` + 1500g `5P multi/long`** 刷新 [`tools/diff-ladder-claims.mjs`](../../tools/diff-ladder-claims.mjs) 全部读数与 `sig`（目前 `v2.2.15` 只写了 1 seed 读数）；
   - （可选工程补强）在 [`tools/battle-test.mjs`](../../tools/battle-test.mjs) 评估是否增加 1 条 **6 人或 8 人终局对战回归**（当前 README 写明 `smoke` 只推 8P 3 回合、`battle-test` 只跑 2/3/5 人）；
   - 重建 `--split`、跑 `gate-all --auto` 全绿 + `ship-pool` + `knobs --check` 后提交推送，确认 `pages` 与 `gates` 双绿。

---

## 四、给 Qoder 的实操参考基准命令

```powershell
# 1. 开新臂前检查默认路径不变量（仅当改了 training/proto2/*.mjs）
node training/knobs.mjs --check
node --check training/proto2/ppo-train.mjs
node --check training/proto2/ppo-worker.mjs

# 2. 低成本四把快尺筛包（约 2-3 分钟）
node tools/promote-champion2p.mjs --pack=scratch/arms/<CAND>.bak --games=40
node tools/probe-human-seat.mjs --seed=90210 --packs=scratch/arms/<CAND>.bak
node tools/probe-human-seat.mjs --seed=90211 --packs=scratch/arms/<CAND>.bak
node tools/behavior-profile.mjs --games=40 --eps=0,0.2 --champion=scratch/arms/<CAND>.bak

# 3. 与母本做同口径条件化对照
node tools/eval-5p.mjs 40 5 1001 <MOTHER>.bak --audit=1 --auditOut=scratch/arms/base.json
node tools/eval-5p.mjs 40 5 1001 scratch/arms/<CAND>.bak --audit=1 --auditOut=scratch/arms/cand.json
node tools/audit-rare-context.mjs --base=scratch/arms/base.json --belief=scratch/arms/cand.json

# 4. 通过后标准入池链（Rule 20，先 git add -f 权重 + 落 90210/90211 席表 + 入图）
node tools/promote-champion.mjs docs/artifacts/<ID>.bak --dry --support=2
node champion-map/pipeline/measure-point.mjs --pack=docs/artifacts/<ID>.bak --id=<ID> --ver=2.0 --parent=<PARENT> --bake
node tools/pool-add.mjs --id=<ID> --pack=docs/artifacts/<ID>.bak --tier=<hard|soft> --run-promote --seat=pool-seat-90210.tsv,pool-seat-90211.tsv --arena=6 --note="..."
node tools/pool-add.mjs --retire=<OLD_ID>
```
