# PLAN · 2026-12-04 22:4x · 通宵班计划（先修缺口，再开训练臂）

> **本文件只是计划。本班次不执行任何一条。** 交班的人按 §一→§五 的顺序做，每做完一块更新 §六 的 DONE/DOING/NEXT。
> 输入：`HANDOFF-2026-12-04-overnight-batch2.md`（gemini 的经验总结，22:25）· `PLAN-2026-12-04-next-training.md` ·
> `evidence-2026-12-04-2p-exam/SUMMARY.md`（36 枚 × 20 基准矩阵）· `FINDING-2026-12-04-{2p-quota-e1,2p-quota-e2,armor-e3,proto-e4}.md` ·
> [`PROPOSAL-2026-12-04-training-next.md`](PROPOSAL-2026-12-04-training-next.md)（Qoder 提案）· `METHODOLOGY.md` §148–154 · `AGENTS.md`
>
> **用户裁定仍然生效**：不做 2P 专用带；2P 不单独立项，只作为护栏与记录。
> 本班的 2P 部分全部是**不退步护栏**，不是"为 2P 调参"。

---

## 〇、本班要解决什么（一句话）

白天三臂（E3/E4/E4b）的失利不是配方不好，是**桌子被悄悄换过、而且换动没被记下来**：
一枚成功但未入池的臂（E2）把 `2:multi@3` 升成了全局默认，默认又成了 5P 覆盖被洗掉的成因之一，
而臂的持久记录里恰好没有 `arenaShapes` / `shapeKey` / `dmgW/clearW/defTax` 这几个归因需要的字段。

⇒ **先把"能审计"做回来（§一），再开臂（§二–§四）。顺序不许倒。**
（AGENTS §15/§17 与仓规"已知缺口先全部修完再开工"。）

**训练侧的头条（用户 12-04 夜裁定，§2.2 逐格重算后成立）**：天火覆盖 10/36 **已够**，问题在**贴贴过覆盖（24/36）且不兑现**——
重度贴符 11 枚里 8 枚已闭环、**3 枚 `loopRate` 只有 0–2% 且天火覆盖全为 0**。
⇒ **不能闭环就把贴贴训没，把决策位与 unlock 预算让给 §2.3 那七个低于 7 的稀有键**；这条与"保天火 ≥10"不冲突，因为该砍的 3 枚本来就不带天火。

---

## 一、开臂前必须修完的缺口（G0 闸，全部做完才允许进 §二）

| # | 缺口 | 已核实的证据 | 修法 | 验收 |
|---|---|---|---|---|
| **G0-1** | **臂的落盘记录缺归因字段**（比经验总结说的更严重） | `training/proto2/ppo-train.mjs` 有三处配置快照：`envOpts`（:263–275，**齐全**）、`.bak` 的 META（:412–421）、`.bak.meta.json`（:644–655）。**后两处都漏 `arenaShapes` / `shapeKey` / `dmgW` / `clearW` / `defTax` / `ecoPreset`**。实读 `scratch/arms/E3-ARMOR-TK64.bak.meta.json` 顶层键确认缺失 | 两处落盘记录**从 `envOpts` 派生**（一份实现，AGENTS §4），不再手写第二遍字段 | 新臂的 `.meta.json` 里能直接读出实际桌形权重与塑形配置；`np-test --part=probe-libs` 不红 |
| **G0-2** | **`payoffW: 0` 被 `|| undefined` 吞成"键不存在"** | `ppo-train.mjs:419/649` 写 `payoffW: PAYOFF_W \|\| undefined` ⇒ 从产物无法区分"传了 0""没传""老版本不记"。这正是仓里刚在 `drainHpMax`（`state.js:178`）与 `maxRounds`（本轮 `resolve.js`）修过的同一族 `||` 病，只不过长在**记录层** | 记录层改成无条件写值（`payoffW: PAYOFF_W`），0 就写 0 | 拿一枚 `payoffW=0` 的臂重跑，meta 里 `payoffW` 是 `0` 而不是缺键 |
| **G0-3** | **`--unlock` 而不给 `--payoffW`/`--shapeKey` 是结构性空转，没有闸** | E3/E4/E4b 三臂 `payoffHits` 全 0，而 `unlockProb=0.3` 照样探索、照样在 rollout 里打出 `proto` 2,751 次 / `cannon` 915 次 ⇒ 静默跑完 6000 局再在 Stage 1 归零。与刚加的 `requireWidened`（`c18912ce`）完全同型 | 在 `net-banner.mjs` 同处加 `requirePayoff(unlock, payoffW, shapeKey)`：`unlock` 非空且 `payoffW<=0` 且 `shapeKey` 为空 ⇒ **响亮拒绝**；`--allowNoPayoff=1` 才放行（只作研究，禁止入池） | 正对照：不带 payoff 跑 `--unlock=proto` 必须 exit 非 0；带上 `--payoffW=0.4` 必须放行 |
| **G0-4** | **默认桌形配额无法事后审计**（经验总结的铁律 1 要求"记得显式传"，但没人能验证某臂真传了） | `arena2.mjs:43` 权重 `3,1,1,…` = 13 槽 ⇒ 2P 5/13=**38.5%**、5P 3/13=**23.1%**（与经验总结数字逐字对上）；而 meta 不记 `arenaShapes`（G0-1） | G0-1 修完后，meta 里额外落**解析后的实际占比**（`arenaShapesResolved` + `pct2P/pct3P/pct5P/pct8P`）。**默认值本身本班不动**（撤回与否等 5P 补齐后一并提案，与经验总结 §五 一致） | 任一历史臂重跑后，能只读 meta 回答"它在哪个桌形分布上训的" |
| **G0-5** | **被拒/未入池臂的报告混在册目录里且已被 git 跟踪** | `champion-map/data/skill-report/` 现有 **40** 个 JSON，池表只 36；多出 `E3-ARMOR-TK64.json` / `E4-PROTO-TFW64.json` / `2PQUOTA-E2-JN-w64.json`（`D234` 只查池成员所以不红） | 按 AGENTS §24 挪到 `docs/research/evidence-2026-12-04-arms/`（**不 `rmSync`**）→ 重烘 `skill-report.html` → 与 `champion-map/data/registry.tsv` 对账 | `skill-report/` 目录文件名集合 == 池成员集合；`--bake` 后 `missing=0` |
| **G0-6** | **两笔改了所有未来臂的行为，没进 CHANGELOG** | `21ef170b`（默认桌形配额）、`c18912ce`（宽度闸）。`D82` 只管 `.bak` 点名所以不红 | 补 CHANGELOG 条目（默认配额属于"以后每次训练的主语变了"） | `--part=meta-repo` 全绿 |
| **G0-7** | **22:25 的 HANDOFF 未提交**（通宵班唯一操作手册，别人 clone 不到） | `git status` 显示 `?? docs/research/HANDOFF-2026-12-04-overnight-batch2.md` | 与本计划同一笔提交 | 工作树干净 |

⚠ **G0-1…G0-4 是量具/记录层，不改任何训练语义**；改完必须复跑一次既有臂（如 `PILOT-PGCNW64-C2-PPO` 同参数）确认**产物逐字节不变**，否则就是"管线手术"，按 AGENTS §17 同 seed 双跑证实。

---

## 二、起点分母（12-04 22:5x 从 36 份在册报告现算，不是估的）

**这些数字决定了"目标该定在哪"——两条既有阈值其实没有牙，见标注。**

### 2.1 珠闭环（第 6 道，`audit-lib.mjs:739`：`花/得 ≥ 20%` 且 `废/局 ≤ 1`）

- **`花/得 ≥ 20%` 现在 29/36 通过** ⇒ 这条阈值对现役池**几乎没有判别力**（代码注释自己承认："收紧后连在位包也不达标"，所以 `DENSITY_BLOCK=false`）。
- 真实分布：中位 **44.1%**，P10 **6.5%**，P90 **89.3%**；**得珠里烂掉的比例（废/得）中位 53.2%**。
- 尾部 7 枚（本班要治的对象）：`TN-PPO-P2` **0%** ‖ `TFW64-COMBO-PPO` **0%** ‖ `PGCNW64-FIRE-C1-PPO` **1%** ‖ `TF-DEWASTE-A1` **6%** ‖ `RGMNW64-MINE3-PPO` **9%** ‖ `DG-PG2-ECO-A6` **16%** ‖ `RGMNW64-SOFT-KIT` **16%**。

> ⇒ **目标不能写成"过第 6 道"**（29/36 已经过了，那是假进步）。写成：**尾部 7 枚的 `花/得` 从 ≤16% 提到 ≥30%**，且**全池中位从 44.1% 提到 ≥55%**，且**废/得中位从 53.2% 降到 ≤45%**。
> ⚠ 同 §2.2 的护栏：任何臂都不许把母本已经 ≥20% 的 `花/得` 训退步 >10pt。

### 2.2 贴贴 / 天火闭环（第 7 道，`audit-lib.mjs:786`：`firestormHits>0` 且 `loopRate ≥ 30%` 且 `空爆 ≤ 1/局`）

**⚠ 本节的初稿把结论写反了两次，现在这版是逐格重算过的，请按这版写队列。**
（错在哪记在这里，免得下一个人再踩：① `loopRate` 的中位数被 19 枚"整局只贴不到 20 张符"的包拖到 0%，看着像池级崩盘；
② 用 `firestormHits > 0` 当"已兑现"，把"123 个贴符局只兑现 1 次"也算成成功。**判闭环必须用 `loopRate`，不能用 hits>0。**）

**重度贴符（`curseOk ≥ 100`）共 11 枚，按真闭环率分两堆：**

| 已闭环（8 枚，**不动**） | loopRate | 天火覆盖 | | 该砍（3 枚） | loopRate | 天火覆盖 |
|---|---:|---:|---|---|---:|---:|
| `FS-PPO-6K` | 96% | 19 | | `TM-S5-a40`（贴 213 / 贴符局 123 / 爆 **0**） | **0%** | **0** |
| `LEW64-SOFT-KIT` | 94% | 27 | | `PGW64-FIRE-C3-PPO`（贴 158 / 48 / 爆 1） | **2%** | **0** |
| `RING-PPO-P2` | 95% | 7 | | `TN-PPO-P2`（贴 138 / 48 / 爆 1） | **2%** | **0** |
| `LEW64-BEAM-C2-PPO` | 66% | 3 | | | | |
| `LES2W64-BEAM-C4-PPO` | 85% | 19 | | | | |
| `LES2-PPO-6K` | 83% | 24 | | | | |
| `FS2-LE26` | 91% | 29 | | | | |
| `LES2-PROTO-SOFT` | 57% | 6 | | | | |

- 轻度贴符的 25 枚里有 3 枚 `loopRate ≥ 30%`（`RD-PG` 83%、`TF2-RD` 54% 等）——**"贴得少但贴了就爆"是健康形态，不许动**。
- **决定性的一条**：该砍的这 3 枚，**天火覆盖全是 0** ⇒ **砍它们的贴贴不会让 `firestorm` 从 10/36 掉下来一根毛**；
  而 8 枚已闭环的包同时带着全部 10 枚天火覆盖里的 8 份。⇒ 瘦身与保天火**不冲突**，这是可以做的原因。

> ⇒ **目标（用户 12-04 夜裁定）**：`curse` 覆盖从 **24/36** 降到 **14–17/36**（仍远高于任何 ≥7 目标，且 `firestorm` 保持 ≥10），
> 腾出的决策位与 unlock 预算给 §2.3 那些低于 7 的稀有键。
> ⚠ 护栏：任何臂都不许把母本已 ≥30% 的 `loopRate` 或已 ≥20% 的 `花/得` 训退步 >10pt——**"为了瘦身把已闭环的包打死"是这两道唯一会被玩坏的方式**。
> ⚠ 口径：引用 `loopRate` 必须一起报 `curseOk` 绝对量（分母是 `stickGames`，贴得少的包天然显得差）。



### 2.3 稀有技能覆盖与"不互斥"组合（`coverage ≥ 1` 的载体枚数，现算）

| 卡 | 载体 | hard/soft | 卡 | 载体 | hard/soft |
|---|---:|---|---|---:|---|
| `proto` | **5** | 2/3 | `taunt` | **5** | **4/1**（soft 缺） |
| `cannon` | **4** | 2/2 | `transfer` | **5** | 2/3 |
| `armor` | **5** | **1/4**（hard 缺） | `mine` | **5** | 3/2 |
| `tank` | **6** | 3/3 | `miniT` | **5** | 2/3 |
| `laserEye` | 7 ✅ | 3/4 | `rod` | 6 | 3/3 |
| `firestorm` | 10 ✅ | 4/6 | `purify`/`mirror`/`dualGun` | 1/1/2 | 不追（roadmap 已定） |
| **`curse` 贴贴** | **24** ⚠**过覆盖** | 9/15 | — 不在 ≥7 目标清单里，且 §2.2 证明其中 3 枚重度使用者纯浪费 ⇒ **本班唯一要往下压的卡** | | |

**同包共现频次（两两都属稀有卡，现算 36 份报告）** —— 这是"不互斥"的**唯一实证依据**：

- **已被证明能共存**：`firestorm+laserEye` **7 枚**（全池最强的一对）‖ `armor+tank` **4 枚** ‖
  `taunt+transfer` / `miniT+transfer` / `rod+transfer` / `dualGun+rod` / `firestorm+rod` / `cannon+miniT` 各 **2 枚**。
- **只共存过 1 次**（= 未验证，不是"互斥"，别当结论用）：`proto+tank` ‖ `proto+rod` ‖ `proto+taunt` ‖ `proto+transfer` ‖ `cannon+mine` ‖ `tank+taunt` ‖ `mine+rod` ‖ `rod+taunt` ‖ `miniT+taunt`。
- **机制上已知互斥/相食**：`proto` 与"零费防御族"争同一个决策位（PILOT 实证：`anchorKlW>0` 下 `proto` 回弹到 0）。
  ⇒ **任何带 `proto` 的臂，母本必须自带 `proto` 先验**（`PROTW64-*` / `TFW64-COMBO-PPO` / `LES2-PROTO-SOFT`），
  零先验底座硬 unlock `proto` 已被 E3 与 PILOT **双证不留**，本班不再试。

---

## 三、训练队列（每条臂预注册；一次一变量；成功即走完整入池链，不等全部训完）

**通用约束（全部臂）**
- 起点一律 `hid2=64`（`requireWidened` 已拦 24 宽，`c18912ce`）。
- **5P 覆盖臂必须显式传 `--arenaShapes`**（均衡 11 格），因为默认是 2P@3、5P 只剩 23.1% 槽位；G0-4 修完后这件事变成可审计而不是靠人记。
- 必传 `--payoffW`（≥0.35）与对应 `--shapeKey`（G0-3 之后这是硬闸，不是建议）。
- `soft` 候选零战功膨胀（不传 `--dmgW/--clearW/--defTax`），Stage 1 胜率锚 **40–47%**；`hard` 候选才允许 `dmgW 0.02–0.04 / clearW 0.03–0.05`，**别再开高 `defTax`**（E4b 实证会练成 2P 专精并洗掉 5P）。
- 第一枚产物落盘立即验血统 `v=92 / arch=S1o / params=19681`（AGENTS §16）。
- `--out` 有默认落点（`scratch/arms/<臂>.bak`），`.bak` 与 `.bak.meta.json` **两半都要断言**。

### 队列 A · 贴贴瘦身（**用户 12-04 夜裁定：天火够、贴贴过量；不能闭环就把贴贴训没，资源让给别的稀有技能**）

**为什么这条现在是主战场**（§2.2 逐格重算）：`firestorm` 覆盖 **10/36 已达标**，而**带天火覆盖的包 `loopRate` 全部 ≥30%**（"贴了、也带天火、却不兑现"= **0 枚**）
⇒ **天火这张卡没问题**；问题是 **3 枚重度贴符的包天火覆盖为 0**（`TM-S5-a40` 整局爆 0 次；另两枚 158/138 张符只各爆 1 次，`loopRate` 2%）。
贴贴是 **24/36 的过覆盖卡，且不在这轮的 ≥7 目标清单里** ⇒ 该往下压的是它。

| 臂 | 母本 | 唯一变量 | 预注册判据 |
|---|---|---|---|
| **A1** | `TM-S5-a40`（soft，贴 **213** / 贴符局 123 / 爆 **0** / `loopRate 0%`；缺 `proto cannon armor tank taunt mine rod laserEye` 八个键） | `--shapeKey=curse:-0.10` **单变量**（不加 unlock、不动其它奖励项） | `curse` 覆盖归 0 **或** `curseOk ≤ 30`；**同时** `Stage 1` 胜率仍落 **40–47%**、原有 `transfer/miniT` 等键一个不许掉；A2 才允许在这块瘦身后地上开 |
| **A2** | A1 的产物（**只有 A1 过判据才开**） | 只加 `--unlock=<A1 腾出的预算对应的键>` + 必带 `--payoffW` 与对应 `--shapeKey` | 该键 `coverage ≥ 1` 且真活跃（`uses ≥ 20`）；5P `eval-5p` / Arena B 不退步 >3pt；**2P 两条护栏**（§四.2） |
| **A3** | `TN-PPO-P2`（hard，贴 **138** / 爆 1 / `loopRate 2%`，**且 `花/得 = 0%`** ⇒ 一枚双浪费） | 同 A1 的 `curse:-0.10` 单变量 | 同 A1；另：它是 hard 带 `taunt 4 枚`之一，**`taunt` 不许掉**；`hard` 位胜率 55.7% 不许掉 >3pt |
| **A4** | `PGW64-FIRE-C3-PPO`（soft，贴 **158** / 爆 1 / `loopRate 2%`，`cannon` 4 枚载体之一） | 同 A1 | 同 A1；**`cannon` 不许掉**；`空爆 ≤ 1/局`（砍贴贴会让它仅剩的 1 次引爆失去弹药 ⇒ 宁可一起归零，也不许留"空爆"） |
| **A5（顺手，不单开臂）** | 象征性贴贴的 7 枚：`DGW64-PPO(13)` `PG-CN(16)` `DG-PG2-SOFT-A3(14)` `PROTW64-H2-SOFT(11)` `RD-PG(7)` `TF2-RD(13)` `TK-FIELD-H2(17)` | 只在它们各自作为覆盖臂的母本时，把 `curse:-0.10` 作为**该臂的既定项**带上 | 池级目标：`curse` 覆盖 **24 → 14–17/36**，且 `firestorm` 保持 **≥10**（这两件事不冲突，因为该砍的 3 枚天火覆盖本来就是 0） |

**为什么这个工具是安全的**（已读代码，不是推测）：`ppo-worker.mjs:448-460` 对负向 `curse` 键**显式豁免"本局最后一次成功天火之前"的贴贴**
（`if (it.key === R.SK.CURSE && it.w < 0 && !it.curseMode && i < lastFireIdx) continue;`）⇒ **它只罚没兑现的贴贴，不会把已闭环的 11 枚打坏**。
`curse#blocked` / `curse#landed` 两个条件模式也在解析表里（`:99`），若纯负值过猛可退一步用 `curse#blocked:-0.10`（只罚被挡下的贴贴）。
⚠ 但这条豁免只在"本局爆过"时才生效——**A1 那 3 枚本来就几乎不爆，所以豁免对它们几乎不触发**，这正是我们想要的效果；反过来，若某臂的判据把 `curseOk` 打到 0 而 `firestorm` 覆盖也掉了，说明罚过头，回滚。

**不许做的替代方案**：不要用"删卡/禁用 `curse`"来瘦身（那是改规则，且会把 §2.2 那 11 枚已闭环的包一起打死）；
不要为了凑 `curse=0` 用高 `defTax`（E4b 实证会洗掉 5P）。

⚠ **A 队列不许碰蒸馏**：`HANDOFF-2026-12-03-proto-teacher.md` 与 §153/§154 已证蒸馏长不出新键道；`packNoCurse` / `packBeadSpend` 两类条件教师 11-30 已全败（memory 在册：C/E 系列别再重跑同族加档）。
⚠ 若某臂选择**反过来把天火装上**（而不是砍贴贴）：那是另一条处方，必须先回答"为什么这枚包该同时带 `curse` 与 `firestorm` 两键"——
`firestorm` 已 10/36 达标，**再加天火载体不在本轮目标里**，所以默认走瘦身。

### 队列 B · 珠闭环尾部（治 §2.1 那 7 枚）

| 臂 | 母本 | 唯一变量 | 预注册判据 |
|---|---|---|---|
| **B1** | `PGCNW64-FIRE-C1-PPO`（`花/得 = 1%`，且是 `cannon` 4 枚载体之一） | `--beadSpendW` 单变量（从 0.04 起，一次只试一档）+ 必带 `--payoffW` | `花/得 ≥ 0.30` **且** `废/得 ≤ 0.50`；`cannon` 覆盖不得掉；5P 不退步 >3pt；`selftest3` 六腿全绿才允许续训 |
| **B2** | `RGMNW64-MINE3-PPO`（9%，`mine` 5 枚载体之一） | 同 B1 的 `beadSpendW`，**不加 unlock** | 同 B1；另：`mine` 的 `2P/3P << 5P/8P` 抽检必须仍然成立（`alive>=4` 铁律） |
| **B3** | `DG-PG2-ECO-A6` / `RGMNW64-SOFT-KIT`（各 16%） | 同 B1 | 同 B1；soft 那枚胜率仍须落 40–47% |

⚠ **`TN-PPO-P2` 同时出现在 A3 与珠尾部（`花/得 0%` + 贴 138 不兑现）**——**一枚包一次只动一个变量**：
先跑 **A3**（砍贴贴），再在 A3 的产物上跑 **B4 = 同一母本的 `beadSpendW` 单变量**；不许一笔里同时传 `curse:-0.10` 与 `beadSpendW`（那样两条判据都归不了因）。

⚠ **B 队列的历史风险必须写在臂计划里**（AGENTS §15）：§148.9 记过 11-16 那次 `beadSpendW=0.08 + klModes=standard` 的 PG 臂 selftest 红、按预注册回滚。
**但那次配置今天已经不可表达**（`standard` 模式已于 12-03 删除，`klModes` 里没有它了），所以 B 不是重证——
差异点要在开臂前一行字写清：**"上次是 PG + 已删的 `klModes=standard`；这次是 PPO + 无 `klModes`"**。写不出这句就不许开。
另记：`packBeadSpend` 蒸馏教师 11-30 已"降废全败"（memory 在册）⇒ **B 队列只走 PPO，不走蒸馏**。

### 队列 C · 不互斥多稀有技能覆盖（**池级主战场**：`proto 5 / cannon 4 / armor 5 / taunt 5 / transfer 5 / miniT 5 / mine 5` 全部低于 `≥7`）

按 §2.3 的**共现实证**挑组合，不挑"想要的组合"：

| 臂 | 组合 | 为什么是这一组（实证） | 母本要求 |
|---|---|---|---|
| **C1** | `armor + tank` | 已共存 **4 枚**（全池第二强的一对），且 `armor` 的 hard 侧只有 1 枚（`TAR9W64-FIX` 独苗） | hard 位母本；E3 已证 `armor` 靠 `payoffW` 的真实格挡反馈 + `heavyFire/meleeTempo` 极易留存（`armor:90`）⇒ **C1 只做 armor/tank，不带 proto** |
| **C2** | `taunt + transfer` | 已共存 **2 枚**，且 `HANDOFF-2026-12-03-taunt-strategy.md` 已把连招经济写清（`taunt(2)+transfer(2)=4 EP`）；`taunt` 的 **soft 侧只有 1 枚** | soft 位母本（零战功膨胀）；`unlockProb` 控制在 0.12–0.15（PILOT 实证：预算分散会饿死低频卡） |
| **C3** | `firestorm + laserEye`（补 laserEye 第 8/9 枚） | 已共存 **7 枚** = 全池最强、机制上最不互斥的一对（`FS-PPO-6K` `LES2-PPO-6K` `LES2W64-BEAM-C4-PPO` `FS2-LE26` `LES2-PROTO-SOFT` `LEW64-BEAM-C2-PPO` `LEW64-SOFT-KIT`） | 已有 `laserEye` 的母本延伸；**`boomGained/boomSpent` 必须与 §2.1 一起看**（激光眼吃爆珠 ⇒ 这一臂同时是珠闭环的顺风车） |
| **C4** | `proto` 第 6/7 枚 | **只许从自带 `proto` 先验的母本起**（`PROTW64-ECO3-PPO` / `TFW64-COMBO-PPO` / `LES2-PROTO-SOFT`），配 `proto#threat:0.14,proto#quiet:-0.08` | ⚠ 与 §153/§154 的负结果差异点必须先写一句；`ecoMix` 控制在 **0.50–0.60**（PILOT 实证 0.75 太高 + `场B` 继承 0.09） |

**明确不开**：`purify` / `mirror` / `dualGun` 扩覆盖（roadmap 已定不追）；零 `proto` 底子硬训 `proto`（E3 与 PILOT **双证不留**）；TFW 线继续叠（E4/E4b 已叫停）；任何 2P 专科臂（用户裁定不立项）；
**未验证组合**（`proto+tank`、`proto+taunt`、`proto+transfer`、`proto+rod`、`mine+rod`、`tank+taunt` 等只共存过 1 次的对）——"只共存 1 次"是**未验证**，不是"已证互斥"，要试必须先单独预注册并说明与 §2.3 那 7 枚共存证据的差别。

**明确不开**：`purify` / `mirror` / `dualGun` 扩覆盖（roadmap 已定不追）；零 `proto` 底子硬训 `proto`（双证不留）；TFW 线继续叠（E4/E4b 已叫停）；任何 2P 专科臂（用户裁定不立项）。

---

## 四、2P 护栏（不建专用带，只保证"不太拉胯"）

依据：矩阵判定 **hard 1/16、soft 2/20 全过**，失败集中在 `reflectmix`(10/16) / `defreflectgun`(8/16) / `beadburst`(8/16) / `guardgun`(6/16)；
E1 证明"只加 2P 配额 + 错底座"会把 2P 替身阶梯**练到序反**；E2 证明"扩容 + 配额"能 20/20 且 5P 不回退。

1. **不把 2P 考卷当入池硬闸**（否则 33/36 被拒，池缩到 3 枚）。它进**记录列**，与 `Arena B` 同格并列。
2. **每条臂加两条相对护栏**（相对母本，不是绝对门）：
   - `2P 考卷（20 基准 × 40 局）平均` 退步 **≤ 5pt**，且 `min ≥ 30%`（绝对地板：E1 的 min 是 20%、EQ-S4-E9 起点是 2.5%，地板 30% 能同时拦住这两种）；
   - `2P 替身阶梯 hard`（`--n=2 --mode=multi --pack=<臂>`，4 seed×1000）**不得高于母本**（越高 = 替身赢得越多 = AI 越弱）。
   ⇒ 这两条正是 E1 翻车被抓出来的那两把尺，直接复用，不新造。
3. **默认 `2:multi@3` 保留**（它是 E2/E4b 里"2P 不拉胯"的来源），但按 G0-1/G0-4 变成可审计；撤回与否等 5P 补齐后一并提案。
4. **注册 `defreflectgun` 进 `OPP_SPECS`**（38 条里已有 `reflectmix`/`beadburst`/`guardgun`，**只缺这一个**）。
   追加在表尾（`opp-pool.mjs:74` 明写"默认池不含它们 ⇒ 追加在尾部不改任何既有协议"）⇒ 零风险，且让 4 个热点全部可被显式当对手用。
5. 若某臂同时满足"5P 覆盖净增"与"2P 两条护栏" ⇒ 优先它入池；若只满足 5P 而 2P 掉到地板下 ⇒ 不入池（这是"不太拉胯"的落地形式）。

---

## 五、验收、成本与续班余量

**每臂的快筛顺序（先便宜后贵，30 秒闸在前）**
1. 验血统（`v=92/S1o/19681`）→ 2. Stage 1 覆盖写到 `scratch/arms/sr-check`（不污染在册目录）→
3. `eval-5p 40 局` + `exam-4n --exam=B --dose=page` → 4. **2P 两条护栏**（§四.2）→ 5. 全过才走完整链：
`promote --dry`（0 阻断，盯 `场B`/`G4`/`G5`）→ `probe-human-seat`（`90210/90211` `seatKill=0`）→ `measure-point --bake` →
`pool-add`（**1 换 1 锁 36 枚**）→ `build-pool-bundle --split` → `pool-skill-report --stage=1/2` + `--bake` →
`probe-diff-ladder`（`multi|long` 各 1500g + 2P 8 seed）→ `gate-all --auto` → `knobs.mjs --check` → `pool-add --audit`。

**成本实测参考**（今天量到的）：PPO 一臂 6000 局 / 8 workers ≈ **64–85 秒**；36 枚 × 20 基准 × 40 局的 2P 矩阵 ≈ **20 分钟**；
三族阶梯复测（5P 两模式 1500g + 2P 8 seed 1000g）≈ **2 分钟**。⇒ **贵的是 `promote` 全套（约 3 分钟/枚）与入池后的重烘**，不是训练本身。

**余量**：按约 **2× 工作量**排。臂清单 = **A1→A2、A3、A4、A5（随臂带）** + **B1–B3（+ B4 接在 A3 之后）** + **C1–C4**，共 **10 条可开臂 + 2 条链式后续**；
加 G0 七项与每臂入池链，按"一臂训 90s + 快筛 3 分钟 + 入池链 8 分钟"估，**全部走完约 3–4 小时**，通宵窗口有余量；
**若时间不够，砍的顺序从尾部开始**：先停 C3/C4（覆盖冲刺），**不要停 A 队列**（瘦身是本轮方向性裁定，且 A2 的产出直接给 C 队列腾预算）。
**计划跑完 ≠ 收工**：跑完后要更新 `LIVE-LINES.md`、本文件 §六、`CHANGELOG.md`（新入 `.bak` 必须点名，`D82`），并留 STATUS。

**并发**：后台一层（不要套两层）；臂之间串行跑（`workers=8` 已吃满核），入池链串行。

---

## 六、DONE / DOING / NEXT（交班时更新，别靠回忆）

```
DONE  · （本班次开工前为空）
DOING ·
NEXT  · 第一批（记录层，同一笔）：G0-1 → G0-2 → G0-3 → G0-4，全部做完才允许开臂
NEXT  · 第二批（卫生）：G0-5（挪 3 份臂报告 + 重烘 html）→ G0-6（补 CHANGELOG）→ G0-7（提交 HANDOFF）
NEXT  · 第三批（瘦身主线）：A1 `TM-S5-a40` → A2（瘦身地上开覆盖）→ A3 `TN-PPO-P2` → B4（A3 产物上加 beadSpendW）→ A4 `PGW64-FIRE-C3-PPO`
NEXT  · 第四批（珠尾部其余）：B1 `PGCNW64-FIRE-C1-PPO` → B2 `RGMNW64-MINE3-PPO` → B3 `DG-PG2-ECO-A6` / `RGMNW64-SOFT-KIT`
NEXT  · 第五批（覆盖冲刺）：C1 `armor+tank` → C2 `taunt+transfer` → C3 `firestorm+laserEye` → C4 `proto` 第 6/7 枚
NEXT  · A5 不单开臂，随各覆盖臂带做；每臂过筛即走完整入池链，不等全部训完
```

**失忆日志规矩**：每块做完立刻写 DONE 带**实测数字与耗时**（不是"已完成"）；失败臂写 FINDING 并标"停止条件命中在哪一条"；
任何"我以为默认是 X"的陈述，必须先只读 meta 证明（G0-1/G0-4 没修好之前，这类陈述一律不可信）。
