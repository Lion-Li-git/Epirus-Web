# MEASUREMENTS · 训练成果测量方法总表（2026-12-05）

> **范围**：只登记**训练/候选的结果尺**——某个包、某个池、某种能力“变没变、够不够”。
> **不登记** CI/产品总门禁；那些有专门的 [`tools/gates/README.md`](../tools/gates/README.md)，
> 且门禁自己会标功能。
> 政策类要求（尤其池覆盖）只在 [`docs/METHODOLOGY.md` §155](METHODOLOGY.md)；本文不另立政策。

## 0. 先看这一屏

**结果尺的层级：**

1. **单包验收/入池链**：`promote --dry`、2P 考卷、`seatKill`、`game-availability`、`measure-point → pool-add`；
2. **强度/趋势**：A/B/C；
3. **5P/2P 专项**：`eval-5p`、2P 阶梯、5P 池阶梯；
4. **覆盖/行为**：`skill-report`、逐局可得性、G4/G5、闭环、防御质量等；
5. **研究探针**：一次性回答机制问题；默认不进判据。

**最容易犯的错：**

- 拿**研究提案**（`av≥20%`、`home≥50%`、`G_eff`）当用户要求；
- 拿 **20 局/格**的“家”当稳定结论（至少 60，最好 220）；
- 把 A/B/C 的某一轴、或单包 5P 阶梯，当成“池/包已经够强”；
- 把训练实现自检（`selftest`）当成训练成果。

---

## 1. 单包验收与入池链

| 工具 | 量什么 | 结论用法 |
|---|---|---|
| `tools/promote-champion.mjs --dry` | 5P 3 血考卷 + 五道地板（会几招/反弹墙/被围殴会还手/不偏座/收得了场）+ G4/G5 + 珠/天火记录 + **5P 名次(存活) place/topHalf**（2026-12-09 起随考卷印出，只读不判） | **单包入池第一步**；只写 stdout，不落盘 |
| `tools/promote-champion2p.mjs` | 2P 20 基准 × N 局；逐基准 >50% 才算过 | 2P 护栏；`--pack` 只读外部包，不写 meta |
| `tools/p2-exam-matrix.mjs` | 全池/候选 2P 矩阵（36 × 20 × 40） | 看池级 2P 分布，不替代单包 2P |
| `tools/probe-human-seat.mjs` / `check-canonical-seat.mjs` | 90210/90211 人席、`seatKill` | 候选必须 `seatKill=0`（或按当次条款） |
| `training/proto2/game-availability.mjs` | 逐局 `av_*` / `home_*` / `gk*` / `top4` | **诊断**；不是覆盖政策 |
| `tools/measure-point.mjs --bake` | 地图节点（A/B/C/覆盖等） | 入池链的地图步；不是训练 |
| `tools/pool-add.mjs` | 池表写入 + 入池前体检 | 只在完整链最后一步 |
| `tools/build-pool-bundle.mjs` | 页面池 bundle | 发布装配；不是判据 |

### 1.1 完整链（不要拆半截）

```text
widen-pack --audit（活 64）
→ 2P 考卷 + 2P 替身
→ 90210/90211 人席
→ promote --dry
→ game-availability（60/220g）
→ measure-point --bake
→ pool-add
→ build-pool-bundle
→ pool:2p/multi/long 阶梯
```

---

## 2. 强度：A/B/C 三条轴

> 来源：D-33（11-10 用户裁定）。**主尺是 C=(A+B)/2**，v1 已退役为冻结化石。
> 三条轴只用于**比较候选**，不单独决定入池；入池仍看 §1。

| 轴 | 量什么 | 口径 |
|---|---|---|
| **A** | **v2 脚本池考卷** | 脚本对手（3P/5P 版本按工具；5P 用 `eval-5p`，3P 用 `eval-3p`） |
| **B** | **Arena 24 锚联盟（`b-arena-page-1214`）** | 24 锚 Plackett-Luce · `lv:regular` 页面剂量 · 每包 **`528` 局**（3 块 × 176 局，2026-12-14 起）；不同 epoch/夹具不可混比 |
| **C** | **C=(A+B)/2** | 不是第三次实测，是两列平均；用来压单轴刷分 |

**为什么不能只看一轴**：

- 只看 A ⇒ 脚本桌可被“刷分”；历史实测出现过 A 涨、B 跌（且 2.0 在 `5P/8P` 上 A 与 B 已脱钩，见 `FINDING-2026-12-14`）。
- 只看 B ⇒ 夹具噪声/漂移；B 的夹具本身会随最强包变化。
- C 会**抵消**两轴反向；C 平不代表没变化，必须同时看 A/B 的方向。

**当前工具**：

- `tools/arena-eval.mjs` / `tools/exam-4n*.mjs`：A/B 夹具与批量评测（Arena 默认 3 块 = `528` 局/包）；
- `champion-map/trends.html`：A/B/C 趋势（加权 15/25/45/15 + `2P / 3P / 5P / 8P` 各人数专尺与四人数对照，按 ts）；
- `tools/score13.mjs`：逐包判语（import `champion-gate` 的 `LINES/LAYERS`）；
- `tools/attach-exam-stamp.mjs`：把 A/B 批次戳写进表；没有戳的 B 读数不可跨批比较。

**状态**：A/B/C 仍是强度主尺；但 **不是覆盖尺、不是闭环尺、不是 2P 护栏**。

---

## 3. 2P 与 5P

### 3.1 2P

| 尺 | 命令/入口 | 读数 | 注意 |
|---|---|---|---|
| 2P 考卷 | `promote-champion2p --pack=<包>` | 20 基准胜率、均值、最差 | 逐基准 >50% 为过门；不是 min80 |
| 2P 替身阶梯 | `probe-diff-ladder --n=2 --mode=multi --pack=<包> --surrogate=rule` | 替身夺冠率（越低 AI 越强） | 8 seed；hard/regular/simple 序 |
| 2P 池阶梯 | `probe-diff-ladder --n=2 --pool=1` | 池对替身 | 看池档，不看单包 |
| 2P 矩阵 | `p2-exam-matrix` | 36 包 × 20 基准 | 池级分布 |

**当前设定**：2P 不单独立项、不做专用带；训练默认 `2P@3` 是“通用桌形”的一部分，不等于 2P 专精。

### 3.2 5P

| 尺 | 命令/入口 | 读数 | 注意 |
|---|---|---|---|
| 5P 脚本考卷 | `eval-5p.mjs <games> 5 <seed> <包> [--place]` | 1st/严胜/top2/top3；`--place` 另印存活名次分 | 默认 ε=0；脚本桌 `pickRandom` 名次分已 ~46–50%，**只比 Δ vs rand** |
| 5P 单包真池 | `probe-pool.mjs --subject=<包> --tier=hard\|soft --place` | 对现役池配对夺1% 与 `placeScore`（50=同带均势） | **单包 5P 强弱首选**：同带 `50%` 基准、比 `1st` 噪声减半 |
| 5P 单包阶梯 | `probe-diff-ladder --n=5 --pack=<包>` | 替身夺冠 | **单包 5P 已饱和**（0–0.1%），不能当强弱判据 |
| 5P 池阶梯 | `probe-diff-ladder --n=5 --pool=1` | 池对替身 | 用池，不用单包 |
| 5P 验收 | `promote --dry` | 五道地板 + G4/G5 + 记录 | 入池第一步 |

**不要**把 `eval-5p` 的 5P 1st 直接当“产品强度”：它是脚本池、ε=0；产品档有 ε 与席位数差异。

---

## 4. 覆盖与行为

### 4.1 池覆盖（唯一政策尺）

**政策权威**：[`docs/METHODOLOGY.md` §155](METHODOLOGY.md)。

- 尺：`champion-map/skill-report.html` 的 **stage1 coverage > 0 的包数**；
- 不是：`av≥20%`、`home≥50%`、`G_eff`、并集枚数；
- 目标：`armor/tank 10`，其余稀有键 `7`；`rod/purify/dualGun/mirror` 不追；`firestorm` 已够。

| 工具 | 量什么 | 状态 |
|---|---|---|
| `champion-map/skill-report.html` / `data/skill-report/*.json` | stage1 覆盖格（≥3 手/120）、stage2 闭环、按包的技能使用 | **当前覆盖尺** |
| `tools/pool-skill-report.mjs` | 生成/重烘 Stage1/2 | 当前 |
| `champion-gate --pool` | 逐卡覆盖率（ε=0 / 产品档） | **只测量**；2026-12-05 已删 `POOL_QUOTAS`，不判红/绿 |
| `training/proto2/game-availability.mjs` | 逐局 `av_*`、`home_*`、`gkMed`、`top4Share` | **诊断/研究**；不是政策 |
| `probe-crossenv-skill` / `switchJs` | 同键在自对局 vs 真桌的分桶 JS | 研究；**没有门**，只看方向 |
| `--prod=1` | 产品困难档 ε（从 `bots.js DIFF_TIERS` 读） | 量“玩家实际档”，不是考卷档 |

### 4.2 专项行为尺

| 尺 | 量什么 | 判据状态 |
|---|---|---|
| 五道地板 | 会几招 / 反弹墙 / 被围殴会还手 / 不偏座 / 收得了场 | `promote` 阻断 |
| G4 | 对 8 格脚本的克制：只枪/珠爆发/只防御等 | `promote` 阻断（阈值按格） |
| G5 | 面对“只防御不还手”能否清场 | 关档 ≤25 阻断；带上线档 ≤40 只记录 |
| 珠闭环 | 得珠/花珠/过期；`花珠率 ≥50%` | `promote` 记录，不阻断 |
| 天火闭环 | 贴→落地→引爆；`席局闭环 ≥75%` | `promote` 记录，不阻断 |
| 防御质量/白防 | 有效防御 / 被穿透 / 白防 | 记录；n≥20 手才判 |
| 用卡数 `card-usage` | 一张包用多少张 | 记录；≥0.5% 才算 |
| 广度 `G_eff` / `breadthProfile` | 跨环境有效技能数 | `promote` 广度门（取两模式更严） |
| 反退化 `top1Share` | 非ジ最大单卡占比 | 记录；阈值 60% 仅记录（不是硬门） |
| `gkMed` / `top4Share` | 每局种类中位 / top4 集中度 | 风格护栏（研究） |
| 输出密度 | 每回合伤害 / 按ジ占比 / 零出手局 | 记录 |
| 设防持续性 | Δ钱 / hold / cycle | 记录 |
| 出手形状 | 同目标连击 / ジ枪交替 | 记录 |

---

## 5. 训练侧诊断（不是训练成果）

> 这些只回答“训练实现是否健康”，不回答“这枚包/池变好了多少”。

| 工具 | 量什么 | 备注 |
|---|---|---|
| `training/train.mjs --selftest` | 训练侧全自检（含 selftest2/3） | 改动训练代码先跑 |
| `training/proto2/selftest2.mjs` | 入口闸/结构/T20 | 只读；不是成果尺 |
| `training/proto2/selftest3.mjs` | 梯度/反传/数值对账 | 训练前预检 |
| `training/knobs.mjs --check` | 旋钮册新鲜度/暗键 | 训练配置卫生 |
| `training/proto2/widen-pack.mjs --audit` | 扩容件新增行是否活的 | 进训练前必查 |
| `requireLiveStart` / `requirePayoff` | 死容量/空转闸 | 训练入口健康 |

---

## 6. 状态总表（哪些还算数）

| 方法 | 状态 | 说明 |
|---|---|---|
| `promote --dry` + 五道/G4/G5 | **当前** | 单包入池第一步 |
| 2P 考卷 / 2P 替身 | **当前** | 2P 护栏 |
| `eval-5p` | **当前** | 5P 脚本强度 |
| `skill-report` stage1 | **当前** | **覆盖政策尺**（§155） |
| `game-availability av/home` | **诊断** | 逐局可得性；不是覆盖政策 |
| `champion-gate --pool` | **只测量** | 2026-12-05 删 `POOL_QUOTAS`；不判红/绿 |
| A/B/C | **当前强度尺** | 不单独决定入池 |
| `switchJs` | 记录 | 无门，只看方向 |
| `G_eff` / 并集覆盖 | 记录/历史 | **纸面覆盖**，不能替代 stage1/逐局 |
| `av≥20%` / `home≥50%` | **研究提案** | 不是用户要求；只在研究里用 |
| `POOL_QUOTAS`（代码） | **已删除** | 2026-12-05 删除；政策只在 §155 |
| 单包 5P 阶梯 | **饱和** | 0–0.1%，不能当判据 |
| `eval-3p` 的 5P 用法 | **不推荐** | 旧 3P 工具有结构性缺陷；5P 用 `eval-5p` |
| v1 考卷 | **退役** | D-33 已冻；历史对照不参与新排序 |
| 20g 的“家” | **探针** | 60g/220g 才有结论 |
| `--belief` / PriorLA | **研究** | 不是现行产品默认；PriorLA 已回滚 |

---

## 7. 过时/没用/容易误用的尺

1. **`POOL_QUOTAS`**：曾把 10-28 配额写进 `champion-gate`，政策改后代码没跟（`rod` 还在 15%）。2026-12-05 整表删除；覆盖政策移到 METHODOLOGY §155。**不要重新加回代码。**
2. **`av≥20%` / `home≥50%` 当政策**：12-05 研究线的提案尺（PREREG/PROPOSAL），用户没有按它要求过包。可当诊断，不能当“过/不过”。
3. **`G_eff` / 并集枚数当覆盖**：120 局累加/并集，玩家一局见不到也算“有”；政策尺是 stage1 包数。
4. **20 局/格的 `nHome`**：小样本；EXP2 的 `nHome=2` 到 60g 变 0。覆盖结论至少 60g，稳定家 220g。
5. **单包 5P 阶梯**：JN-DR 在 2 seed 下 simple/regular/hard 全 0–0.1%，尺已饱和；不是包弱。
6. **`eval-3p` 填 5P**：旧考卷只有 2 个脚本循环填充，5P 压力不真实；5P 用 `eval-5p`（35 组合、含深经济）。
7. **B 轴跨夹具比**：B 夹具随冠军滚动；不同 fixture 的 B 分不可直接比。必须带 `examA/Bs/Bl/Fix` 戳。
8. **C=(A+B)/2 单独看**：C 平可能是 A/B 反向抵消；必须并看 A/B。
9. **`champion-gate --pool` 当门**：2026-12-05 起它只测量；没有配额判定，不会 exit 1。
10. **`switchJs` 当硬门**：它只是“自对局 vs 真桌”的分布差；没有在册阈值，不能单独否包。
11. **`--ecoMix` 当“只换经济对手”**：它会把对手采样整段换掉——`training/proto2/ppo-worker.mjs` 的 `useEco && ecoPreset` 分支末尾是 `continue;`，**`poolOpps` 与 `arena2.roster` 的固定天敌 100% 被跳过**。⇒ 开满 `ecoMix` 的臂可能整程没见过 `heavyfire/tankline/reflectspam/reflectmix/beadburst`，于是"2P 那几格纹丝不动"是**没测过**，不是测出来不动（12-05 实测 `EXP15/EXP16`）。抛光要按母本调，`PG-CN` 类必须 `--ecoMix=0`（`EXP22` 把 2P 规则替身从 1.3% 送成 45.9%）。
12. **“条件内出手占比”当条件化证据**：`tools/audit-rare-context.mjs` 那列是 `condUses/uses`，**必须并印机会基线 `condOpp/opportunities` 才有意义**（否则谓词覆盖面越宽越好看）。12-05 复核：`tank` 观测 84.3% vs 基线 86.9% ⇒ **0.97×，低于随机**；`armor` 1.08× 几乎无判别力；反倒是 `transfer` 46.5% vs 基线 6.6% = **7.09×** 才是真信号。另注意别把 `condRate`（`condUses/opportunities`）串进同一列。

---

## 8. 怎么选尺（按问题）

| 你要回答 | 用哪把 |
|---|---|
| 这枚包能不能入池 | `promote --dry` + 2P + seatKill + 完整链 |
| 池覆盖够不够 | `skill-report` stage1（§155） |
| 玩家实际桌上见不见得到 | `game-availability --prod=1`（诊断） |
| 包强不强 | A/B/C；5P 用 `eval-5p`，2P 用 2P 考卷/阶梯 |
| 稀有技能是不是按局面用 | 上下文审计（`audit-rare-context`）+ 闭环；不是覆盖数 |
| 2P 有没有被洗塌 | 2P 考卷 + 2P 替身 + 2P 池阶梯 |
| 5P 有没有变 | `eval-5p` + 5P 池阶梯 + `promote` |
| 训练入口有没有空转/死容量 | `requireWidened/requireLiveStart/requirePayoff` + `selftest2` |

---

## 9. 维护规则

1. **新增尺先写“它回答什么问题、分母是什么、能不能当判据”**；没有这三句就不要加。
2. **新尺新列族**：不要覆写旧列名；同名列会让“这格是哪把尺”不可查。
3. **政策不进代码**：覆盖/验收目标只写 METHODOLOGY §155；代码只测量。
4. **改夹具/改口径 = 换列名**；历史表不混引。
5. **本文只登记训练成果测量**；CI/产品总门禁见 `tools/gates/README.md`，不在这里复写。
