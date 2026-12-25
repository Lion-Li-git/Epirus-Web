# PLAN — 2026-12-25 通宵班：方法发散探索、v7 强群外岛复活与缺口技能攻关

> 编写时间：`2026-12-25 23:18+08:00`（计划运行窗：`23:30 → 次日 07:30+08:00`，按 `AGENTS §13` 实时看钟分段收口）  
> 起点基线：`63520a95`（`v2.4.18`、`poolSig=5229f68fe87d`、`rulesFingerprint=7da4f9a6`、`fx-pool1225a`）  
> 当前池态：**26 枚（`hard 13 / soft 13`）**、**`invited = 0`（26/26 全硬门通过）**、`26/26 seatKill = 0`、`OK 44 / 缺口 35`、`diff-ladder 16/16 ≥ 6.34σ`、`rebuild-map 105 PASS / 0 FAIL`  
> 旋钮配置真源：[`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)；技能性价比参照：[`ANALYSIS-2026-12-25-skill-ev-table.md`](ANALYSIS-2026-12-25-skill-ev-table.md)

---

## 一、硬约束与命名新规（2026-12-25 23:16 用户令）

1. **命名去冗余（即日起生效）**：**禁止再在所有包名前加无意义的 `ARM-` 前缀**。新包一律采用**一眼可见方法/血统/目标**的语义前缀：
   - v7 强群跨线复活：`V7T8-*`（师从 `T8-s114`）、`V7LDM-*`（师从 `win-Ldemo`）、`V7B5-*`（师从 `B5-05-71`）、`T8V3-*`（自 `V3-T8-HLSOUP` 续训）；
   - 方法/超参探索对照：`EXP-PRIV-*`（特权 Critic）、`EXP-GAM-*`（长折扣 γ）、`EXP-SPR-*`（少而精两段剥离）、`EXP-ECO-*`（多人生态/高池对手占比）；对照臂尾缀 `-A/-B`（或 `-POS/-NEG` 镜像，`AGENTS §18`）；
   - 缺口技能专攻：`BT-*`（大雷）、`TR-*`（转伤）、`CN-*`（过载炮）、`MN-*`（地雷）、`MT-*`（小雷）、`HL-*`（全息）、`PR-*`（净化）、`DG-*`（双枪）、`MR-*`（镜面）；
   - 同盆地融合尾缀：`-S<权重>`（如 `V7T8-P2-S60`），纯冷启前缀 `CS-*`。
2. **激光眼线口径**：**不额外加训高占比专刷激光眼**；仅在「少而精时机触发 + 跨包轻铺开」专题分析中把 `laserEye` 作为反面/正面对照案例（`ARM-HL-S435` 的 `28@55.4%` vs `4000+` 单包狂刷）。
3. **既有硬红线不变**：不抬高 `CHARGE_MIN_EP`、不罚 `charge#elec`；池容维持 **26 枚（`hard 13 / soft 13`）**、维持 **`invited = 0`**；零未经授权 `--invite` / `--seat=` / `--arena=0` / `--allow-coverage-drop`；所有删除按 `AGENTS §24` 仓外隔离；所有入池走 `tools/pool-batch-swap.mjs`；第一枚产物落盘即验血统（`v:92 / obs6 / hid2=64 / 19,681p`，`AGENTS §16`）；夜班自主裁定直接落账不留「待裁」（`AGENTS §23`）。

---

## 二、先拆「已有结论（禁重跑）」vs「真正新增方向（今晚投算力）」（`AGENTS §15 / §21`）

### 已有结论清单（今晚严禁浪费算力重证）
- `METHODOLOGY §48`：在很少攒到 `5 EP` 的母本上硬加 `bigT` 奖励无效（今日 `ARM-TR2-V5/V6` 再次印证）。
- `METHODOLOGY §148 / §149`：`--winOnly` 靠语境集中锐化；`--onlySeg=skillHead,policyHead,cand` 会洗掉稀有键；`breakAll` 解决 G5 优于 `antiReflect`。
- `METHODOLOGY §153 / §161`：0 暴露技能无法靠后验 credit/条件覆写凭空长出来，必须先有教师注入或 `--unlock` 暴露。
- `METHODOLOGY §156`：`holoPen` 会降用量，但单独加罚不保证按次净效率翻正（易把好用与坏用一起砍）。
- `METHODOLOGY §157 / §159`：单调 `anchorKlW` 或在同血统里微调对手桌无法离开原高地吸引域（12-17 `T8-DIV-s13` 离 `T8-2P-G5B-s7` 仅 `0.0041`）。
- `FINDING-12-17 (Ldemo/T8)`：高 LR 饱和蒸馏（`π > 0.90`）会锁死 PPO 熵（`0.04`）导致修不动 2P；`Ldemo` 纯低防分支此前卡 `G4/G5[long]` 是因 4v1 缺穿防收场。
- `FINDING-12-24 (antiring)`：对死电珠严重的旧包加 `beadSpendW` 会反向奖励蓄珠；`cannon3` + 同盆地融合可兼顾破环与 2P。
- `FINDING-12-25 (本晚)`：`5:long` 堆 `gunspam/gunfocus/heavyfire×3` 易把人席拉爆；**同盆地融合**（如 `ARM-LES2-S60`、`ARM-HL-S435`）在 `seatKill / G4 / G5 / 闭环` 上稳定优于单父代，跨血统融合无效。

### 今晚真正新增 / 未充分验证的 4 大探索方向
1. **v7 强群（`T8-s114` / `win-Ldemo` / `B5-05-71` / `V3-T8-HLSOUP`）在现行 v3（`7da4f9a6`）+ 正则 PPO-v2 + `clearW/pfspTeamFrac` + 同盆地融合下的全面复活**：12-17 实验后从未在 `v3 + bagFix=1 + seqOutV2=1 + cosine/wd/logitL2/minibatchKlStop + pack-soup` 体系下复盘或重训。
2. **训练方法与超参新轴（成对 A/B + 镜像对照）**：
   - **Critic 信息与长视界轴**：`--privCritic=1`（12 维特权 Critic 见对手隐藏珠种，零 Actor 泄露）+ `--criticHid=128` + `--gamma=0.985`（今日 Wave 1 误用默认 `0.96`，显著压低多回合延迟收益技能的信用分配！）；
   - **「少而精」两段剥离法（Sparse High-EV Triggering）**：针对“狂刷 vs 少而精”问题，对比「单段持续 `payoffW`」vs「一段暴露（`unlock`/轻量教师注入）→ 二段剥离强塑形 + 开 `--wastePen` + 极低 `payoffW`（`0.05–0.08`）→ 同盆地融合」；
   - **多人生态高密直训**：`--ecoMix` + `--poolOppFrac=0.40` + `8:multi@4,5:multi@5` 放大 `bigT` 连带（EV `1.45–2.18`）与 `mine` 多目标（EV `1.71–4.00`）的自然胜率信号。
3. **硬带（`hard`）核心缺口与最重历史债攻坚**：`hard:transfer (3/4，差 1 翻 OK)`、`hard:bigT (3/7)`、`hard:cannon (2/4)`、`hard:mine (1/4)`、`hard:miniT (1/4)`、`hard:holo (1/4)`，优先替换全池最重历史债 **`V3-AR15F[hard]`**（352 死电珠 + `2P breakdef 2.5%` + `spread 38.7pt`）。
4. **工程小修**：修 `measure-point.mjs --reuse` 跳过 `exam4n-arena{,-page}-1214.tsv` 回写的隐患，顺手检查 `tools/gate-surface.mjs` 的 `§E341`（`trends.html` 路由提示）。

---

## 三、分阶段执行蓝图（按投入产出排程）

### 阶段 0｜开班基线与 2 处工程小修（`23:30–00:00`，~30 分钟）
1. **修 [measure-point.mjs](../../champion-map/pipeline/measure-point.mjs#L193-L225)**：`--reuse` 复用 `staging/<id>-b-multi.tsv` 时，额外校验 `exam4n-arena-1214.tsv` 与 `exam4n-arena-page-1214.tsv` 是否已含该 `ID` 行；若缺则重跑 `arena-eval.mjs` 补齐，防止 `pool-batch-swap` 重试时卡第 ⑥ 步。
2. **存量宝藏速扫（2 分钟，不训练）**：对盘上 3 枚 v3 迁移遗珠做现行 `fx-pool1225a` `stage1` + `2P` + `90210/90211` 速检（遵循 `METHODOLOGY §162` 先摸底）：
   - [`docs/artifacts/V3-T8-HLSOUP.bak`](../artifacts/V3-T8-HLSOUP.bak)（12-20 曾测 `floor 66.02 / spread 15.93pt`、`promote PASS`、`珠闭环 78.8%`！）
   - [`docs/artifacts/V3-V2-MINE-ARM.bak`](../artifacts/V3-V2-MINE-ARM.bak)（`floor 101.27`！`hard:mine` 潜在强底座）
   - [`docs/artifacts/V3-V2-DG-MIR4.bak`](../artifacts/V3-V2-DG-MIR4.bak)（`floor 80.93`、`promote PASS`、`G4 1.7%/5%`、`dualGun + mirror` 潜在底座）

### 阶段 1｜v7 强群跨线复活：寻找高地以外的 v3 强包（`00:00–02:00`，~2 小时）
- **路线 1A（`T8V3-*` · 现成 v3 `T8` 底座唤醒）**：
  - 若阶段 0 显示 `V3-T8-HLSOUP` 在现行 `fx-pool1225a` 仍有高 `charge/railgun/holo/miniT` 与远岛 `JSD`，直接用新正则配方（`gamma=0.985, privCritic=1, lrDecay=cosine, wd=1e-4, logitL2=1e-4, minibatchKlStop=1`）精修 1–2 臂（`T8V3-R1`, `T8V3-R1-S60`），目标：进 `hard` 替换 `V3-AR15F` 或作为独立高地外风格包。
- **路线 1B（`V7T8-*` · `T8-s114.js` 软蒸馏 → v3 全门闭环）**：
  - 从全新规范随机根（`make-canon-init.mjs --seed=20261226`）出发，用**低剂量防饱和蒸馏**（`supfit-gd --teacher=pack:docs/artifacts/e528-out/T8-s114.js`，`lr=0.0035, steps=160, dagger=1`，把 `π` 留在 `0.30–0.45`）+ `--teacher2=pack:docs/artifacts/ARM-PRO2-V2.bak --teacher2Shapes=2:multi,2:long`（2P 破死锁）；
  - 接正则 PPO-v2（`temp=0.7, entW=0.015, gamma=0.985, privCritic=1, pfspTeamFrac=0.40, lamExp=0.35, beadSpendW=0.20`）+ 同盆地融合，验证能否在 `v3` 下复现甚至超越当年 `T8-2P-G5B-s7`（高 `charge/railgun/miniT/bigT` 有效率 + 低 `reflect` + 远岛 `JSD > 0.07`）。
- **路线 1C（`V7LDM-*` / `V7B5-*` · `win-Ldemo.bak` + `B5-05-71.bak` 攻克 12-17 未解的 `G4/G5[long]` 难题）**：
  - 12-17 已证明 `Ldemo` 纯低防（`sk_reflect = 0.4%`）2P/场A/珠闭环/外岛 `JSD 0.12` 全成立，唯卡「4v1 破纯防御长局 `G5[long]`」；
  - **新解法（12-17 未试过）**：软蒸馏阶段引入 **`--teacher2=breakAll`（或 `ARM-CMB9101-V4`）挂在 `5:long`** 专门教清盾，PPO 阶段叠加 **`--clearW=0.25 + --pierceW=0.20 + --pfspTeamFrac=0.45 + --gamma=0.985 + --privCritic=1 + --minibatchKlStop=1`**，并与蒸馏底做同盆地融合；
  - 止损线：若 2 轮（`V7LDM-P1/P2` + `V7B5-P1`）后 `G5[long]` 仍 `> 30%` 或 `JSD` 塌回 `< 0.04`，记录机制结论并收线，不死磕。

### 阶段 2｜发散方法论探索：新超参轴 & 缺失技能「少而精」训练机制（`02:00–04:15`，~2.25 小时）
每组实验**同 seed 配对对照**（控制单变量，必要时配正反镜像，`AGENTS §18`），全部落进 `FINDING-2026-12-26-overnight-exploration.md`：

1. **实验组 M1（Critic 精度与长视界 · `EXP-PRIV-*` / `EXP-GAM-*`）**：
   - 在同一个多回合技能载体（如 `V3-D1221-CMN2` 或 `V3-AR2`）上做 2×2 消融（同 seed，3000 局）：
     - `privCritic=0` vs `privCritic=1`（+ `criticHid=128`）；
     - `gamma=0.96` vs `gamma=0.985`。
   - 判据：比较 `lastCriticR2`、延迟收益技能（`bigT` / `mine` / `cannon` / `ring`）的 `perCast` 有效率、`2P` 与 `stage1 wr`——确认最佳默认基座参数。
2. **实验组 M2（「少而精」两段剥离法 · `EXP-SPR-*`）**：
   - **针对问题**：单段高 `payoffW` 容易把低裸 ROI 技能练成单包狂刷（如 `laserEye 4000` 手）或全息乱放（全池 15/26 负效率）；
   - **两段实验设计**（选 `holo` 与 `mine` 两个最缺的技能实测）：
     - **A. `holo` 净效率翻正（`HL-*`）**：全池 15 枚在放全息但净效率全负；在 `V3-W2R4` / `ARM-EFF3-V6` 上做镜像对照：① 仅 `--holoPen=0.20`；② **`--holoPen=0.18 + --defCreditW=0.18 + --wastePen=0.18 + --privCritic=1`**（同时奖真挡大招、罚白送普通攻击）；③ 从 `V3-D1221-HP12`（`holo +123.8%` 全池唯一高分标杆）做轻量键道蒸馏再接二段 `wastePen` 剥离。目标：`holo uses ≥ 20` 且 `netEffectRate ≥ 0%`！
     - **B. `mine` 多人高 EV 唤醒（`MN-*`）**：按 EV 表，地雷炸 ≥3 人 ROI `1.71–4.00`；测试阶段 1（`--unlock=mine --unlockProb=0.04` + `8:multi@4,5:multi@5` + `gamma=0.985` + `minePen=0.15` 防自覆盖过期）→ 阶段 2（关 `unlock`，降 `payoffW=0.08`，开 `wastePen=0.15`）→ 同盆地融合，看能否在 `V3-V2-MINE-ARM` / `V3-DUAL2` / `V3-D1M1F` 上练出 `hard:mine (1→2/4)` 或 `soft:mine (1→2/4)`。
3. **实验组 M3（多人生态直训 vs 常规混桌 · `EXP-ECO-*`）**：
   - 对比 `poolOppFrac=0.20 + 2:multi@3,5:multi@4,5:long@4` vs **`poolOppFrac=0.40 + ecoMix=0.25 + 8:multi@4,5:multi@5,5:long@3`**（配合 `gamma=0.985 + privCritic=1`）对 **`bigT` 连带伤害率**、**`transfer` 生效时机** 与 **`purify` 高状态窗口** 的提升效果，并检验最终用同盆地融合拉回 2P 的可行性。

### 阶段 3｜针对性池缺口与旧债清扫（`04:15–06:00`，~1.75 小时）
把阶段 1、2 筛出的最佳参数直接投向 4 个高价值目标（择优入池，保持 26 枚 `13/13`、`invited=0`）：
1. **第一目标（`hard` 带核心突破）**：替换 **`V3-AR15F[hard]`**（352 死电珠 + `breakdef 2.5%` + `floor 39.76`）。优先用阶段 1 的 `T8V3/V7T8` 强包，或阶段 2/3 练出的 `TR+BT`（`transfer + bigT`）强包替换，力争一举拿下 **`hard:transfer 3→4/4 OK`** 与/或 **`hard:bigT 3→4/7`**！
2. **第二目标（`soft:miniT` + 清孤咒）**：用低学习率（`lr=4e-5`）+ `curse:-0.30` + `payoffW=0.18` + **同盆地融合**原地升级 **`CS7-HUMANX4[soft]`**（`MT-CS7-*`），消灭 `0/57` 孤咒同时保住 `transfer` 并把 `miniT 18@0.556` 推过 `20` 手（**`soft:miniT 1→2/4`**）。
3. **第三目标（`soft:purify` 机会窗 + 修 2P 漏洞）**：原地升级 **`V3-DIV-LEW-P1[soft]`**（`PR-LEW-*`），修掉 `guardgun 6.3% / defreflectgun 3.8%` 与 `x140` 死电珠，顺带测试 `purify 15@100%` 能否以「少而精」推到 `≥20` 手翻绿 **`soft:purify 0→1/1 OK`**（配 `curseChaos` 生态桌）。
4. **第四目标（`hard:cannon` / `soft:dualGun+mirror` 备选）**：
   - 若阶段 0 发现 `V3-V2-DG-MIR4` 可精修，试替 **`V3-DUAL2[soft]`**（目前 0 稀缺票），补齐 `soft:dualGun (0→1/1)` / `soft:mirror (0→1/1)`；
   - 或用阶段 2 的 `EXP-PRIV + gamma=0.985 + cannon3`（配低 `payoffW=0.05` + `taunt` 保护）温和重攻 `CS8-HUMANX4B[hard]`（`CN-CS8-*`）冲 **`hard:cannon 2→3/4`**。

### 阶段 4｜统一换代、代表进图、验收与晨报交接（`06:00–07:30`，~1.5 小时）
1. **统一换代入池**：全部合格胜出者（必须 `promote --dry rc=0`、`2P PASS`、canonical `90210/90211 seatKill=0`、无覆盖退化）一次性走 **`tools/pool-batch-swap.mjs --ver=epirus297 --ladder=full`**（不拆半截跑，`AGENTS §27`）。
2. **代表探索/失败包进图**：挑选 3–6 枚最有方法论价值的探索包（包括 `V7LDM` / `V7T8` / `EXP-PRIV` / `EXP-SPR` 代表）顺序 `measure-point --skip-proj` → 一次 `project-batch` → 一次 `rebuild-map`（`fam=28` 或如形成新训练范式则另立新家族并写清理由）。
3. **定向门禁与自检**：`np-test --part=meta-repo`、`--part=ship-pool`、`--part=ui-contract`、`tools/map-selfcheck.mjs`（四视图 0 FAIL）、`training/knobs.mjs --check`（确保 env 总数 ≤40、0 暗键）。
4. **文书与交接**：
   - 写 `docs/research/FINDING-2026-12-26-overnight-exploration.md`（逐项给出 v7 复活、M1/M2/M3 A/B 读数、以及「少而精时机触发 vs 单包狂刷」完整分析）；
   - 写 `docs/research/HANDOFF-2026-12-26-morning.md`，同步 `CHANGELOG.md`（逐枚点名新 `.bak` 过 D82）与 `README.md`（仅留最新现状，`AGENTS §14`）；
   - 提交本地（若用户授权则一并推送 `origin/main`）。

---

## 四、风险控制与止损纪律

- **每条探索线严格限时与限臂数**：每个假说最多跑 2–3 臂 + 1 次同盆地融合；阴性结果同样是有价值发现，直接记入 FINDING 并转下一条线，不在死胡同加倍局数。
- **严控 `seatKill` 连锁效应**：今晚吸取 `ARM-HL-S435` 触发 `ARM-EFF3-V4` 相对线的教训，换池前先用 `seatKillIndexBand` 预检全部 26 枚相对人席状态，确保 26/26 全员 0 杀。
- **不新增垃圾与暗键**：不新增 env 旋钮（保持 ≤40）；不提交 `scratch/` 临时产物；所有退役文件仓外隔离（`AGENTS §24`）。
- **算力节流**：同一时刻最多并行 2 条 `ppo-train`（各 4 workers），`promote --dry` / `human-seat` 不与训练抢满核，避免超时抖动。
