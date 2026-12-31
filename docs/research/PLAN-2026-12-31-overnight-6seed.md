# PLAN — 2026-12-31 通宵班总执行计划（6 种子全库对齐 + 训练机制与池补强）

> **更新时间**：2027-01-01 00:35（GMT+8，按 00:30 复核修订）｜**基线**：`v2.4.47 / epirus326 / 722f711d / poolSig=085451be02ef / fx-pool1231a`｜**规则指纹**：`fp=7da4f9a6`｜**池**：`24 = hard 12 / soft 12`（`invited=0`、`JSD<0.02 = 0`、`OK 57 格 / 未达标 3 格（欠 4 票）`、`SOFT 30/30`、`negHolo(<0)=123 / ≤0=142`）。
> **前置交接与参考**：[`HANDOFF-2026-12-31-night-toolfix.md`](HANDOFF-2026-12-31-night-toolfix.md)（`722f711d` 工具修复与 `selftest3` 双步长复核）、[`PLAN-2026-12-31-post-audit-roadmap.md`](PLAN-2026-12-31-post-audit-roadmap.md)（外部诊断基线与长期路线）。本文件为今晚通宵班**统一执行清单**，按阶段顺序推进：前一段落盘验收后再进下一段。
> **00:35 复核修订（已按代码实测校正）**：① 2A 删去「`--poolOppPaths` 混编人席替身」（CLI 做不到：它只接包文件，`--ecoPreset` 只有 5 组脚本预设）——人席替身只留在评估尺；② 2A 每组固定 **4 粒平行 seed**、判据 `≥3/4`；③ 2A 写明 `ppo-train.mjs` 的 CLI 缺省 `privCritic=0`，**两臂必须显式传 `--privCritic=1`**；④ 2B 的 `whatif` 只认 `ΔOK ≥ 0`（工具无 `Δshort` 字段，且需先跑 `pool-skill-report --candidate`）；⑤ 阶段三教师改用**真正会用目标键**的包（实测 `MR-HL-R1` top keys 为 `ring/reflect/drain/bigT`、`unlock=mirror`，不适合当 `laserEye/cannon/firestorm/purify` 教师，只作长程/珠循环底座）；⑥ 阶段一工期按 `7459 ÷ 0.64 ≈ 3.24h` 改为预留 **3.5h** 缓冲；⑦ `tools/pool-add.mjs` 的 `promoteInfoOf` 残留 `--support=2` 已对齐为 `--support=0`（v2.4.44 后页面/全链已是裸包口径）。

---

## 阶段一（优先独占，预留 `3.5 小时`，实测吞吐外推约 `3.24 小时`）：一步到位全库 Arena 6 种子补齐

**目标**：一次性把全库在盘 `1,280` 枚 `active` 包拉齐到现行规则指纹 **`fp=7da4f9a6`** 与完整 6 种子（`s82200–s87200`），且**全部补齐 `rAll / rShort / rLong` 三套 6 粒统计（`nShort=6, nLong=6`）**，消除单种子 `s82200`（`SD≈8.16pt`）导致的假倒挂与筛选幸存者偏差。

### 1. 预检（<5s）
```bash
node tools/arena-6seed-backfill.mjs --dry --recompute-nf
```
确认：`目标包=1280`、`规则指纹 fp=7da4f9a6`、`复用s82200=221`、`全新6粒=1059`、总任务 **`7,459`** 次（在默认 `6,947` 基础上仅多补 `512` 次，多耗约 13 分钟，避免事后再补跑池成员）。

### 2. 独占起跑（期间**不要**并发开 PPO 训练，防抢核拖垮吞吐）
```bash
node tools/arena-6seed-backfill.mjs --jobs=12 --recompute-nf
```
- 本机 18 核（Ultra 7 251HX）实测 12 并发稳定吞吐约 **`0.64 seed/s`**：`7,459 ÷ 0.64 ≈ 11,655s ≈ 3.24h`。**请预留 `3.5 小时` 缓冲**（脚本 `--dry` 印的 `≈74.6 min` 仍是旧 `@7.2s` 公式，别信它）；阶段二最早 **03:55** 之后才开 CPU 训练。
- 启动时自动跑 3 枚现行指纹接线自证（`≤0.01pt`），超差即停；每 20 个种子原子刷盘一次 `champion-map/data/arena-6seed-1214.tsv` + `.ckpt.jsonl`，任意中断后**原命令重跑即断点续跑**。
- **列族合规（`AGENTS §8`）**：结果落在新表 `champion-map/data/arena-6seed-1214.tsv`，**严禁覆盖 `exam4n-arena-page-1214.tsv` 的旧 `arR` 列**，不并发 append `arenaB-conditions-1214-page.tsv`。

### 3. 验收与只读汇总
- 核对 `arena-6seed-1214.tsv`：`1,280` 行、全员 `seeds=6`、`nShort=6`、`nLong=6`、`rShortSD`/`rLongSD` 非空、`fp=7da4f9a6`。
- 产出只读汇总（落 `docs/research/` 报告或 HANDOFF）：现役 24 枚按 `rAllMean/Med`、`rShortMean`、`rLongMean` 排序与真实倒挂对数，顺便列出盘外历史包里 `rAllMean ≥ 60 && rShortMean ≥ 50` 的高潜 `mine` 现货供阶段二筛选。
- 若要把 6 种子指标接入 [`champion-map/index.html`](../../champion-map/index.html)，必须按 `AGENTS §8` 另开新列/显示项（如 `arR6` / `arMed6` / `arSD6` / `rShort6` / `rLong6`），保留旧 `arR` 作对照，并跑 `node champion-map/rebuild-map.mjs` 核 `106 PASS / 0 FAIL`。

---

## 阶段二（纯 CLI 不改代码，约 `1.5–2 小时`）：路线 A 精简对照 + `hard:mine` 强载体补强

阶段一落盘后再开 CPU 训练，以下两条线可串行或按算力余量推进。

### 2A. 路线 A 精简消融（验证温度对齐 + 名次奖励 + 混编对手池）
- **历史对账（`AGENTS §15`）**：`--privCritic=1`（`priv18`，v2.4.35 升级）是训练服务/近期臂的常规配方，但 **`ppo-train.mjs:151` 的 CLI 缺省仍是 `privCritic=0`** ⇒ 基准臂与实验臂**都必须显式传 `--privCritic=1`**（别省旗标，否则退化成两臂都没开）；`placeW=0.35` 在 `CHANGELOG.md:574` 有把 `场A` 压塌到 `2.3%` 的反例（`B3`），也有 `Z0-P38-ZPEN` 的正例。
- **对照设计**：选 1–2 个欠饱和底座，**基准臂与实验臂均固定 `--privCritic=1`**；实验臂仅切 **`--temp=0.25 --placeW=0.35` + `--poolOppFrac=0.45` + `--poolOppPaths=<24 枚现役池路径，hard+soft 全给>`**（`--poolOppPaths` 只接权重包文件路径，不能注入人席替身；`--ecoPreset` 也只有 5 组脚本预设 ⇒ 人席替身只放评估尺，不进训练对手池），每组**固定跑 4 个平行 seed**。
- **四把尺同看**：
  1. `tools/promote-champion.mjs --dry --support=0`（**重点盯 `场A` 不可塌**、`G4/G5`、座位极差）；
  2. `2P 80g` 考卷与 Stage-1 覆盖；
  3. 分模式人类替身胜率（`makeRuleHuman`）；
  4. 单局广度（`training/proto2/game-availability.mjs` 的 `prod=true` `gkMed` 与 `top4Share`，对照当前池平台 `gkMed=4 / top4=76%`）。
- **预注册判据**：**固定 4 粒 seed，`≥3/4` seed** 在人类替身胜率或 `gkMed` 上改善、且 `场A`/2P 不塌、有效票净退化 `≤1`，才认定该配方成立并用于后续训练；单 seed 涨点不作数（只跑 3 粒则须 `3/3` 全过，且不得事后把 3 粒写成 4 粒）。

### 2B. 池补强主线：补一枚真 `hard` 强度的独立 `mine` 载体（替代盲冲 `laserEye`/`cannon` 第 3 票）
- **动机**：现役 `hard:mine 1/3` 仅靠 `GMS-78` 独票顶着，且 `GMS-78` 6-seed `rAllMean=37.9` 偏软、又贴着 `soft` 的 `AP4V-80`（`JSD=0.0210`）。补一枚真 `hard` 强度独立含矿载体，可同时缓解独票风险、`hard` 地板偏软与 `pool:multi hard→reg` 偏窄（现 `3.40σ`）。
- **优先路线**：
  1. 先从阶段一的 6-seed 真值表里扫盘外/历史含 `mine` 强包做只读 `--dry` + `pool-swap-whatif` 预演，有现成好坯优先用；
  2. 训练补强沿用已验证配方：**去 `ring` + `--minePen=0.40` + 被动/主动混合对手池**（见 `v2.4.47` 复盘，避免 `ring` 印免费 EP 诱发地雷灌水）；若 2A 对照成立，叠加 2A 的 `--temp=0.25 --placeW=0.35`；刚解封的 `MR-HL-R1`（`selftest3` 已绿）亦可作为强长程底座评估；
  3. **入池硬门槛（零绕闸，`AGENTS §25–27`）**：6-seed `rAllMean ≥ 60` 且 `rShortMean ≥ 50`、`mine` 有效、`vs AP4V-80` 与全池最近邻 `JSD > 0.04`、`tools/promote-champion.mjs --dry --support=0` EXIT=0、`2P` 过线、canonical 双种子 `seatKill=0`、`node tools/pool-skill-report.mjs --candidate=<候选包>` 出 stage1 JSON 后 `node tools/pool-swap-whatif.mjs --retire=<被替ID> --add=<候选ID>:<jsonPath>:<tier>` 出 **`ΔOK ≥ 0`（exit 0，无 OK→short 翻转；该工具没有 `Δshort` 字段）**；全部达标后统一走 `node tools/pool-batch-swap.mjs` 全链替换（严禁 `--invite` / `--seat=`）。
     - **口径备注**：强度线（`rAll≥60 && rShort≥50`）是本次自设的**增强门**，不是仓库在册门，而且比 4 枚现役 hard 还严（12-31 实测 hard 仅 `8/12` 过 `rAll≥60`、`9/12` 过 `rShort≥50`：`GMS-78 rShort=30.2`、`V3-CMBS 35.6`、`FS-TR-BT3 47.4`）。阶段一 6-seed 表里扫不到同时过线的现货就直接转训练，别在筛表上空转；另 `tools/pool-add.mjs:287` 的 `--support=2` 已对齐为 `--support=0`（与 v2.4.44 后的页面/全链一致）。

---

## 阶段三（阶段二完成后顺延开展）：路线 B — `supfit-gd.mjs` 窗口掩码蒸馏

**动机**：`METHODOLOGY §153` 已证 `supfit-gd` 重训 `cand` 头天然磨损母本低频键与场 B；而 `laserEye` / `firestorm` / `purify` 等依赖前置条件链的稀有键不能靠纯 RL `--unlock` 零先验硬开（§161）。

### 实施与纪律
1. **机制设计**：在 [`training/proto2/supfit-gd.mjs`](../../training/proto2/supfit-gd.mjs) 现有 `condWeight` 骨架上增加窗口掩码与冻结母本 KL 锚可选参数（登记进 `rejectUnknownFlags`）：
   - **窗口内**：仅在目标技能真实有利的状态窗口（如 `myElec>=1` 对 `cannon/laserEye`、己方贴在存活对手上的 `age<=2` 符咒在场对 `firestorm`、`purgeSelf>=2` 对 `purify`）施加目标教师交叉熵梯度；
   - **窗口外**：不对新教师反传，仅施加对冻结母本的 KL/动作一致性锚，保住母本原技能与 `场B`；
   - **教师选择**：必须用**真正会用目标键**的包作 `pack:<路径>` 条件教师（教师窗口内自己不选目标键 ⇒ 交叉熵标签为 0/无信号）。实测可用：`laserEye` → `EL24-50`（4591@50.5%）/ `HF68-50`（29@82.8%）；`cannon` → `KD-CAN4`（2363@62.8%）；`firestorm` → `FS-CS7-MT2` / `FS-TR-P1`；`purify` → `PU-LEW-CR17`（54@98.1%）。**别拿 `MR-HL-R1` 当这三键教师**：实测它 top4 keys = `ring/reflect/drain/bigT`、`unlock=mirror`、`shapeKey=mirror:0.25,dualGun:0.25`——只能当长程/珠循环底座（或 `ring` 教师）。
2. **硬规矩检查**：
   - 遵守 `AGENTS §1/§2`（新增旋钮带行尾注解，加一删二，env 总数 `≤40`，过 `node training/knobs.mjs --check`）；
   - 遵守 `AGENTS §17`（默认不传新旗标时同 seed 改动前后各跑一枚，验证 `wid` **逐位不变**，实测后再写进注释）；
   - 遵守 `AGENTS §18`（配同 seed 同剂量**无窗口掩码镜像对照**）：目标键覆盖净增、非目标原有效票磨损显著小于镜像（目标 `≤1` 票）、`2P`/`promote`/人席不增阻断，才算机制成立。

---

## 阶段四（余力充裕且基于完整 6-seed 真值表）：路线 C 预演与生态位探针

阶段一拿到完整 `arena-6seed-1214.tsv`（`nShort=6 / nLong=6`）后，若仍有夜班时间，按以下顺序推进（**只读预演与实验探针可直接做；涉及修改 `POOL-CONTRACT` 抽签规则或 `seat-rule.CELLS` 等在册契约时，留量化提案与数据账待用户早起确认，不擅改契约**）：

1. **分带边界与换带预演（只读）**：
   - 基于 6-seed `rShort/rLong` 双列，对 `MR-HL-R1 [soft]`（长程巨兽）与 `V3-CMBS [hard]`（短程弱、长程中）等边界包做 `pool-swap-whatif` 与技能票影响分析；写清若换带需触发的 `AGENTS §29` 全套连锁成本（`poolSig`/`2p`/`canonical`/`ladder`）。
   - 起草「分模式加权抽签（`poolDrawFor` 按 `state.mode` 偏置 `bandW`）」与「将 `prod=true` `gkMed / top4Share` 纳入同门过候选优先决胜项」的量化评估方案。
2. **生态位冷启小探针（Quality-Diversity）**：
   - 选 1–2 个高需求角色位（优先「防反地雷陷阱 / 5–8P 集火」），用针对性桌面分布 + 阶段二验证有效的 `placeW + temp + privCritic` 配方跑 2–3 seed 探针，验证“角色分工自然产生行为多样性”（不靠阈值边缘 `JSD` soup），产物暂放 `scratch/arms/` 并记录读数。

---

## 固定红线与收工检查

### 禁重证与禁区（`AGENTS §15 / §24 / §25 / §32–33`）
- **不开 `obs7` 堆特征**（已 3 seed 判负回滚，见 `FINDING-2026-12-27-obs7-universal-features.md`）；
- **不单开全息洗涤线**（用户裁定收口，`negHolo(<0)=123 / ≤0=142`）；
- **不靠纯 RL `--unlock` 教零覆盖键**（§161 已判死）；
- **不拿 `selftest3` 当池资格或池数据列**（§32–33：只作梯度启动预检）；
- **所有清理必须挪到仓外隔离目录**（§24，禁物理 `rmSync`）；
- **入池零绕闸**（§25–27，禁 `--invite` / `--seat=`）。

### 收工检查（按实际改动面跑定向腿，禁无理由整轮门禁 `AGENTS §9/§30`）
1. 语法与旋钮：`node --check` 改动脚本 + `node training/knobs.mjs --check`（若动了 `training/`，另跑 `node training/train.mjs --selftest`）；
2. 定向门禁：`node tools/np-test.mjs --part=meta-repo`、`--part=meta-lint`、`--part=ship-pool`（若动池再加 `audit-register-coverage`、`check-canonical-seat`、`pool-add --audit`）；
3. 交接留痕（`AGENTS §11/§13/§23`）：看真实时钟写清通宵班 HANDOFF（落 `docs/research/HANDOFF-2027-01-01-overnight.md`），标明每个阶段完成状态、实测读数、未完项与待用户拍板的契约提案；若入池或更新地图，同步更新 `CHANGELOG.md`（含 `D82` 产物点名）与 `README.md`（最新现状，`–` 不用 `~`）。
