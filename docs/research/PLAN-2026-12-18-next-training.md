# PLAN — 2026-12-18 后续训练分析与推进建议（`v2.3.25` 后）

> **基线**：`v2.3.25 / epirus270`（`62ff3425`，27 枚池：`hard 13 / soft 14`，`fixtures.tsv` 为 `fx-pool1215b`，`tools/gate-all.mjs --auto` 5 道全绿）。
> **前提裁定**：按用户 12-18 裁定，**提效（`perCast` 真实按次净效）优先于强拉非高地**，二者兼得最好；遵循 `AGENTS.md §15` 与 `docs/METHODOLOGY.md §§155–162`，不重复已证伪的通道（零先验 `--unlock`、高地原位调奖励求外岛、纯 `B5` 蒸馏、大剂量 `--holoPen=0.45..1.20` 硬清零）。

---

## 一、现役 27 枚池盘面诊断（实测数据）

1. **难度阶梯与 §155 覆盖已全部达标**：
   - `diff-ladder`（`seed=77000 × 1500g`）：`pool:2p 34.2/43.5/51.5`（`5.5σ / 4.7σ`）、`pool:multi 7.0/18.9/23.9`（`9.8σ / 3.3σ`）、`pool:long 9.6/20.5/30.5`（`8.3σ / 6.3σ`）、`3P multi 31.3/38.1/45.3`（`4.0σ / 4.1σ`）、`3P long 30.1/38.6/46.8`（`5.0σ / 4.6σ`），十步全站住（`≥3.3σ`）。
   - `coverage-whatif --evictable`：十项覆盖全部达标且 **27 枚均无独占目标键**（`armor=15/14, tank=14/14, cannon=9/5, firestorm=6/5, laserEye=6/5, mine=5/5, miniT=7/5, proto=11/5, taunt=10/5, transfer=7/5`），任何单项换代都有足够回旋余地（仅 `DIV-LEW-P1` 为唯一有效 `purify` 载体、`V2-DG-MIR4-PPO` 扛 `rod/dualGun/mirror` 三稀键，这两枚不宜盲撤）。
2. **`stage1.perCast` 暴露的核心出血点**：
   - **`holo` 盲送仍是最重负净效项**：全池 21 枚使用过 `holo` 的包里，仅 `STYL-MX8CN-P3` 为正净值（`25 手, +8pt, netEff +32%`），头部大亏载体集中于：
     - `PFSP-C2-CHAIN-P4`（`soft`, `294 手 / −109.5pt / net −37.2%`）
     - `P12a2-TANK-2P`（`hard`, `246 手 / −82.5pt / net −33.5%`）
     - `P18AW64-MINI-PPO`（`hard`, `136 手 / −68.5pt`, 虽有 `lethalSaved=10` 但净损重）
     - `COMBO5K-MULTI-PPO`（`hard`, `585 手 / −66pt / 0 救即死`, 且与 `V2-E3B-F60-PPO` 形成全池最紧对 `JSD=0.0265`）
     - `Z0-P38-ZPEN`（`soft`, `237 手 / −65.5pt`）、`V2-ARM-CLEAN`（`soft`, `373 手 / −54pt`）、`V2-E3B-F60-PPO`（`soft`, `853 手 / −46pt`）
   - **`mine` 两极分化**：`mine=5` 刚好贴在 §155 目标线上，但 5 枚中仅 `PFSP-C1-CANMINE`（`122 手, trig 32%, eff 32.8%`）与 `CMB-9101`（`87 手, trig 26.4%, eff 53.6%`）正常兑现；另 3 枚几乎全过期——`A6W64-MINE-PPO`（`hard, 266 手, exp 232, trig 6.5%, eff 7%`）、`V2-EC3A-MINE-PPO`（`soft, 115 手, exp 112, trig 2.6%, eff 5.8%`）、`MINE-H5-P1`（`soft, 87 手, exp 84, trig 2.3%, eff 1.5%`）。
   - **`ring` 高断链 & `mirror` 廉价复制**：`CMB-9101`（`516 手, abortRate 58.2%`）、`V2-E3B-F60-PPO`（`306 手, abortRate 52.2%`）、`P12a2-TANK-2P`（`81 手, abortRate 45.7%`）；`V2-DG-MIR4-PPO` / `V2-ECO3-MIR-BAL3` 的 `mirror` `cheapCopyRate` 达 `96.3% / 97.1%`（均价 `0.15 / 0.29 EP`），继续只读留账。
   - **行为紧对（`JSD < 0.05` 共 5 对）与 2P 漏洞**：最紧对 `COMBO5K-MULTI-PPO ↔ V2-E3B-F60-PPO (0.0265)`、`V2-COMBO2P-ARM-PPO ↔ V2-COMBO5K-P2 (0.0325)`、`DIV-LES-P2 ↔ LEW64-SOFT-KIT (0.0350)`、`V2-EC3A-MINE-PPO ↔ V2-ECO3-MIR-BAL3 (0.0396)`、`A6W64-MINE-PPO ↔ V2-DG-MIR4-PPO (0.0418)`；`TAR9W64-FIX`（`hard`）虽 `Arena +54.8pt` 且 `promote` `rc=0`，但在 12-17 2P 80g 普查里仅 `64.00%`（四格 `0%`、`0` 得珠/花珠），拖累困难带 2P 体验。

---

## 二、后续训练四条推进主线（按优先级与确定性排序）

### 线 1（最稳 · 复用 `T8-HLSOUP-s7` 已验证模板）：温和 `--holoPen` + 同盆地融合清理高出血载体
- **原理依据**：`T8-HLSOUP-s7` 证明 `--holoPen=0.35` 配 `0.65:0.35` 同盆地线性融合，可在保留救援能力（`L2`、`lethalSaved`）与不过穿墙门的前提下，同步抹平 `multi/long` 人席刷反弹跷跷板并大幅压低 `holo` 净亏。
- **优先目标与替代位**：
  1. **`P12a2-TANK-2P`**（`hard`，`−82.5pt` 第二大亏主）：先用低剂量 `--holoPen=0.28..0.32` + 高 `anchorKlW` 保住 `lethalSaved`/穿墙/2P，再按 `T8-HLSOUP-s7` 的方式做同盆地 1–2 步邻域融合抹平人席跷跷板。**⚠ 本条首臂已被同班 21:31 实测否掉**：原文写"先拿 `PFSP-C2-CHAIN-P4` 做首臂"，而那枚两臂都判负——`holo` 收益拿满（`+72.5 / +99.5pt`、`lethalSaved 10/15`）但 2P `breakdef` 掉到 17.5% / 21.25% ⇒ **不进候选链**（[`FINDING-2026-12-18-holo-pen-targets.md`](FINDING-2026-12-18-holo-pen-targets.md) §一）。本通道在 `P12a2-TANK-2P` 上已跑完并换代（`HOLO-P12-s7`，`v2.3.26`）⇒ 下一个未试的大出血目标取下面的 `P18AW64-MINI-PPO`。
  2. **`P18AW64-MINI-PPO`**（`hard`，`−68.5pt` 但 `lethalSaved=10` 全池最高，`2P 98.44% / min 72.5%` 余量足，`holoPen=0.25..0.30` + 高锚 `0.09..0.11` + `HOLO-P12` 护栏，保救即死只砍无威胁白送）。
  3. **`COMBO5K-MULTI-PPO` 族**（`hard`，`holo 585 / −66pt`，`2P min 0% [beadburst 0%]`，与 `V2-E3B` 构成全池最紧对 `JSD=0.0265`）：已比对 `CMB5K-HOLO-s7` 与 `HOLO-P12-s7` 配方差——前者用了 `holoPen=0.40` 且缺 `beadSpendW=0.25 / lamExp=0.22 / breakdef / pfsp=0.42` 才撞 `G4[multi] 珠爆发 64.7%`；用 `HOLO-P12` 同型带珠经济配方重开（限 `≤2` 臂），有望一次解决出血、`2P 0%` 与 `0.0265` 紧对。`V2-E3B` 若仅重跑 `holoPen=0.25..0.40` 裸臂则暂不开。
- **验收标准**：`promote --dry` exit 0、`90210/90211` `seatKill=0`、`holo.netPoints` 与真池 `probe-shield-value --support=0` 显著收敛且 `lethalSaved`/穿墙/主池 `Arena B` 不倒退。

### 线 2（先停裸重跑，转只读拆因）：`mine` 代码已核实，无新机制不开训
- **代码已核对（`training/proto2/ppo-worker.mjs:784–810`）**：现行 `--minePen` **已经实现**「己方已武装自覆盖全罚（`-minePen`）+ 小桌(`alive<=3`)/无威胁(`protoIncoming===0`)过期罚（`-0.75 * minePen`）」——即 12-15/12-17 `MINE-H5-P1`（`trig 2.3%`）与 `--minePen=0.25`（`trig 6.5%→4.6/5.1%`）跑过同一套惩罚机制。
- **结论与动作**：**按 `AGENTS §15` 冻结既有 `--minePen` 重复训练臂**；只保留 `PFSP-C1-CANMINE`（`trig 32%`）vs `A6W64-MINE-PPO`（`6.5%`）/ `V2-EC3A-MINE-PPO`（`2.6%`）的分人数/模式只读对比拆因（检查 `protoIncoming===0` 是否误判回合中后段威胁），若未发现新条件机制，直接搁置 `mine` 训练。

### 线 3（老短板替换 + 行为止损拆因）：替换 `TAR9W64-FIX`、拆解 `CMB-9101` 高断链
- **`TAR9W64-FIX`（`hard` 2P 短板）**：12-17 夜 §三十三/三十四 已有 10 余臂定向摆桌 + 不同锚/剂量，`tankline/heavyfire/reflectmix` 仍 0%、`beadburst` 0%（`COMBO5K`）——**不重复同族剂量**；只有明确采用新的联合 2P/5P PPO 机制（且接受其仍可能失败）才开，否则搁置，或用新练过线的全能 `hard` 候选原位替代。
- **`CMB-9101`（`ring abortRate 58.2%`）**：先写只读诊断区分「被动被 `miniT/bigT`/阵亡打断」vs「残血被迫转防」vs「无压力主动乱换卡」——确认存在明显第三类后再考虑微惩罚止损，避免误伤正常自保。

### 线 4（机制级升级点，须立项点名或确认口径后启动）
1. **非高地低反线（`LDM-T8LONG3G5-s11`）的 `G4/G5` 破防专项**：`LDM-T8LONG3G5-s11` 已证明跨线联合 PPO 可同时过 `2P`（`98.47%/87.5%`）、`90210/90211`（`0` 杀）且居池外（`JSD 0.0715`），**唯一卡点收敛为 1v4 对「只防御(不还手)」的 `G4/G5`（`95–99%`）**。后续若重启此线，不走纯蒸馏（`B5` 已证伪）也不降 `G4/G5` 门槛，可在训练桌 `ArenaPool` 中显式补充高密度只防不还手靶席配对破防/穿防输出回放，并保持 `holoPen=0.35` 控制盲送；但优先级低于线 1–3 的现役池提效。
2. **`obs6` 输入面不改（用户 12-18 裁定）**：obs6 公开观测已足够，“威胁”本应由策略从公开历史/资源自行推断；12-12 `obs6` 威胁探针证明其可推断（Z0-P38 8P 可格挡精确率约 82.9%），加显式 `auxThreatW` 反而破坏共享瓶颈。**不立项 obs7/显式特征**，提效与清防问题按训练目标/课程/对手分布解决。
3. **2P 考卷弱格是否进候选提示/准入门（须用户点名，`AGENTS §10`）**：现行 `promote` 对 `TAR9W64-FIX` 等 2P `0%` 格不阻断；建议先只读接入 `promote --dry` 诊断展示，不急加硬红线。

---

## 三、建议执行节奏

1. **第一批**（按 12-18 23:4x 千问通宵计划接手，详细步骤见 [`PLAN-2026-12-18-qwen-overnight.md`](PLAN-2026-12-18-qwen-overnight.md)）：线 1 里 `P12a2-TANK-2P` 已完成换代（`HOLO-P12-s7`），`PFSP-C2-CHAIN-P4` 已淘汰（2P `breakdef 17.5% / 21.25%`）⇒ 首臂推进 **`P18AW64-MINI-PPO`**（`−68.5pt`，`lethalSaved=10`，配 `HOLO-P12` 护栏 `holoPen=0.25..0.30` + 高锚 `0.09..0.11`）；紧接用 `HOLO-P12` 完整带珠护栏重试 `COMBO5K-MULTI-PPO`（限 `≤2` 臂）。
2. **第二批**：`--minePen` 裸重跑已按 `ppo-worker.mjs:784–810` 核实并冻结，改运行 `mine` 分桌只读拆因与 `CMB-9101`/`V2-E3B` `ring` 1 手断链拆因，无新机制则不强开 `mine` 臂；视余力在 `Z0-P38-ZPEN`（强锚保 JSD）/ `V2-ARM-CLEAN` 上减亏试训。
3. **每支新臂红线**：继续严守 `AGENTS §§15–20`——首包落盘即验 `v/arch/params`、`stage1.perCast` 与真池 `probe-shield-value --support=0` 同看、`promote --dry` exit 0 + `90210/90211 seatKill=0` + `coverage-whatif` 0 倒退后再走完整入池链。
