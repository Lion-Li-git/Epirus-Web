# FINDING 2026-12-08 — 「一枚买三条线」不成立：mine 的教学通路根本不在默认桌形里（附腿D 假红的成因）

> 夜班 AB/AA 两组的结果账。三件事都是**否定/成因**类，没有一条支持"再入一枚"。
> 复现命令在文末；所有读数都是现行规则指纹 `91d52371` 下的。

## 一、AA 组（wastePen 处方）—— 判负，且判它"入了就是买重复"

设计：同一起点两粒 seed（`L-V2-MINE-CLEAN-R9201/R9202`）× 两个 `wastePen`（0.12 对照 ‖ 0.30 处方），
处方依据是 12-07 m10 那一格（beadburst 50.0 对续训和 beadSpendW 翻倍都不动，只有 wastePen 0.12→0.30 推到 92.5）。

| 臂 | 2P | 最差基准 | Stage-1 win | 珠闭环 charge | mine 厚度 |
| --- | --- | --- | --- | --- | --- |
| `AA-R9201-ctl` | 97.56% | 61.25% | 0.4900 | 25%（不可读→可读边界） | 37 |
| `AA-R9201-wp30` | 96.50% | 65.00% | — | **26%** | **16** |
| `AA-R9202-ctl` | 96.38% | 70.00% | — | 21% | 31 |
| `AA-R9202-wp30` | 98.50% | 77.50% | — | **12%** | **18** |

1. **处方没兑现**：抬 `wastePen` 没把珠闭环推过线（25%→26%、21%→**12%**），而且把 `mine` 厚度**腰斩**（37→16、31→18）。
   ⇒ 12-07 那条"只有 wastePen 能动"的结论**不能跨起点搬**：它是在 beadburst 那一格上证的，而这里的起点是囤珠件（135 得珠 / 111 过期）。
   按 §18（方向性主张配镜像对照）与 §17，这次是**换了对象没换结论**，被第二粒 seed 与对照同时否掉。
2. **入池即买重复**（用户今晚点名的病）：四臂与现役 `V2-MINE-ARM-PPO` 的行为距离
   `AA-R9202-ctl` **JSD 0.0116** ‖ `AA-R9201-ctl` 0.0207 ‖ 其余两臂 ≤0.0300，
   而现役池 325 对里最像的一对是 0.0041、全池 `<0.02` 只有 3 对 ⇒ 这批臂落在"母子同桌"那一档。
   起点本来就是 `V2-MINE-CLEAN` 的续训，而 `V2-MINE-ARM-PPO` 是同一母本的注入产物。
   ⇒ 结论：**AA 组四枚都不入池**，产物留在 `scratch/arms/`（在册 registry 无它们的行，未污染图）。

## 二、`mine` 教不出来不是"剂量不够"，是**采集桌形里根本没有能出雷的拍**

三层证据，逐层现读：

1. `--teacher2=mine` **不存在**：`supfit-gd.mjs:1217` 的 `TEACHER_KNOWN` 名单里没有 `mine`，
   所以 12-06 的 `arms57.sh` P48c「注 mine」从来没跑过——`scratch/logs/P48c-P18A-MINE.log` 尾行原文就是响亮闸的拒绝。
   （那条臂计划写在册，但账上没有任何产物，这也解释了为什么 mine 线一直停在 5。）
2. mine 标签只住在 `ration*` 教师族里（`supfit-gd.mjs:788-789`），而且要求 **`aliveN >= 4`** 且 `canAffordLater`。
3. `supfit-gd` 不给 `--arenaShapes` 时用的是自身默认桌形（`selftest3` 的决策点收集同样是 3 人局），
   ⇒ 实测 AB2 第一腿的种类表（22 键）**没有 地雷 这一项**，而 `激光眼=57`、`天火=5` 都在。

⇒ 修法只有一条：**给 supfit 显式 5 人桌形**（第二腿用 `--arenaShapes=5:multi@4,5:long@4,3:multi@1,2:multi@1 --teacher2frac=0.8`），
并把「地雷标签支持数 ≥25」放在花 6000 局回血**之前**判（AGENTS：空转要提前终止）。

## 三、`ppo-train` 预检腿D「尾同源」的假红（已修，牙已验）

现象：AB1 的注入产物 `ppo-train` 起不来——`腿D 尾同源: ✘ 7 ⇒ ⛔ 上游梯度预检未过`，而它的母本 `V2-COMBO5K-P2` 是 ✔。

成因（`scratch/legd-probe.mjs` 实测，同 seed 复刻决策点）：腿D 原先在 `forwardCands` **没开 `wantTape`** 的情况下用
`p.cands.map(c => c.key)` 当键序列兜底。而部署栈的 tape 把蓄能拆成 **`charge#elec` / `charge#boom` 两个键**，
兜底把它们并成一个 `charge` ⇒ `tailOf` 的两级 softmax 键分组变了，32 个候选里 7 个位置对不上。
探针读到的现场：`pts[7] 候选数 32 ‖ 去重后 19`、`真实 tape.keys` 第 1/2 位是 `charge#elec,charge#boom`，
**改用真实 tape.keys 重算 ⇒ 不符格数 0**。

⇒ 包没坏，是尺的兜底把两条键并了。修法（`training/proto2/selftest3.mjs` 腿D）：像腿 A/B/C 一样要 `wantTape: 1`，
拿 `fr.tape.keys` 对账；**删掉兜底**（AGENTS §3 禁静默兜底），拿不到 tape 就记红并说明原因。
牙：把重算温度变异成 0.3 ⇒ `腿D ✘ 22` 且整条预检红（`scratch/teeth-legD.cjs`）；改回 ⇒ AB1 ✔，
原先绿的 `V2-COMBO5K-P2 / AB2-INJ / P18AW64-MINI-PPO` 三枚**不翻红**（不是靠放宽判据变绿的）。

## 四、顺带查到的既存事实（不动，交白班）

- 在册池成员 `V2-FS-CLEAN` 的**腿C 数值梯度本来就红**（`✘ 19775 个参数对账 ‖ 最坏相对误差 2.08e-1`），
  与本次改动无关（我只动了腿D）。它的含义是：**这枚不能当梯度续训的起点**（`ppo-train`/`pg-train` 预检会挡），
  当对照/抽签成员没问题。26 枚的全表扫描在 `scratch/logs/pool-selftest3-scan.log`（本夜跑完，红名单交给白班）。
- `AB1/AB2` 的入池预检账已手工核过（这是白班丢 2 票的那本账）：两枚母本 `V2-COMBO5K-P2`（珠 uses1 无票 ‖ 天火 uses0）
  与 `V2-E3B-F60-PPO`（珠 uses3 无票 ‖ 天火 uses0）**都不持有任何闭环票**，且都不在夹具窗口 `fx-pool1206c` 里 ⇒ 退它们不必 bump `fixtureKey`。

## 五、复现

```bash
node scratch/thin-keys-scan.cjs                     # 带 ≥2 条 mine/miniT/laserEye 的枚（全库只有 3 枚，无一枚三面全带）
node scratch/mine-carriers.cjs                      # 带 mine 的 13 枚与其余剖面
node docs/research/evidence-2026-12-05-nightprep/coverage-whatif.mjs --swap=V2-COMBO5K-P2:scratch/skill-report/AA-R9201-ctl.json   # 末两行是闭环账
node tools/pool-behavior-distance.mjs --candidate=scratch/skill-report/AA-R9201-ctl.json   # JSD 对现役
node scratch/legd-probe.mjs scratch/arms/AB1-C5K-LE-INJ.bak                                  # 腿D 假红的现场
node scratch/teeth-legD.cjs && node training/proto2/.selftest3-teeth.mjs scratch/arms/AB1-C5K-LE-INJ.bak   # 牙（副本用完请挪仓外）
```
