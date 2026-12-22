# 12-22 晚 · 下一轮训练研究（purify A/B 之后；规则已改后）

> 研究起止：2026-12-22 19:17–19:21。后续（19:22 起）：§2 的 purify shaping 已修并开 V3-CMB5，结果见 `FINDING-2026-12-22-purify-training-shaping-alignment.md`；本文保留为修复前研究记录。起点 `c7317b77`，池 28（hard14/soft14），规则指纹 `7da4f9a6`。**本轮只读研究，没有开训练、没有改权重/池**；引用旧 skill-report 只作方向（规则 18:48 与傍晚两笔已变，按用户「不影响强度不重测」只做了机械指纹戳换代）。

## 1. 最近三笔训练账告诉我们什么
| 实验 | 训练/门结果 | 缺口票 | 结论 |
| --- | --- | --- | --- |
| `V3-CAN3/CAN4`（CAN2 加 `entW .005→.007`） | CAN4 同 seed 单变量：promote PASS（G multi5.51/long3.83），2P 98.13%/70.00%（avg+0.04 / worst+4.37）；Stage1 union22，enabled 有效票仍同9键 | 0 新有效票 | 只修掉 `rc6`，对池无新增，未入池 |
| `V3-D1221-RGMN` 复测 | 当前夹具 promote PASS、2P98.75/77.50、两批人席 seatKill=0；Stage1 union14、railgun 45.9<50、mine trigger4.6% | 0 新有效票（只 sword/snipe/ring 已饱和） | 过门不等于有覆盖；不替换 |
| `V3-PUR3C` vs `V3-PUR4`（修 purify 净收益 A/B） | 各6000局 exit0，**wid=`2fb975687896c16a` 完全相同**（关键数：keyCounts.purify=8, payoffHits=7）；PUR4 Stage1 union15，purify use1/effective1、coverage0、closure paid0/wasted1；2P98.31/77.50；promote rc6 G4[long]65%>60 | 0 有效票，promote 阻断 | 负；别再用同一配方重复 |

**教训**：单改 `entW` 可以修闸门但不一定加票；只改 reward、样本没遇到有效窗口也不会学到东西；‘过体检/2P’不等同于目标票。下一臂必须事先写清‘补哪张票/替哪枚’与停止线。

## 2. 先修训练侧与 18:48 新规则的失配（任何 purify 臂的前置）
18:48 与傍晚的规则改动后，新的引擎口径是：**净化清掉状态总项数 n，回 n−1 血；每枚符咒单独计、其它按技能；self-buff 也参与 n 且不是损失；新增可清铁索（每条连边1项，双向）；吸血鬼清零进度**。但 `training/proto2` 仍按旧规则写：
- `training/proto2/purify-shape-lib.mjs` `purifyStateOf` 的 `ready` 只认符咒/负面（miss `chains`、`vampHeal`、`baguaExtra` 等）；`selfBuffCount` 仍把地雷/避雷针/无极变速当自损；
- `purifyPayoffOf`：旧 `min(2,max(1,curses))−selfBuffCount`；**新规则下 self-buff 进 n、会提高回血，符号相反**；旧公式还只读 `curses`（符咒数），漏掉 `event.buffs` 的其它状态/铁索；
- `training/proto2/ppo-worker.mjs` 解锁门控仍用 `ps.ready && (!selfBuffCount || stickers>=2)`；快照 `purifySelfBuffCount` / reward 的 `e.curses` 都按旧规；
- `docs/METHODOLOGY.md` §155.5 仍写‘purify 必须按技能扣掉自增益，vampire 不算自损’——已被 18:48 裁定覆盖（现状陈述过期）。

**建议（需要时一笔小改）**：`purifyStateOf` 的 ready 改成和 `hasPurgeable` 同清单（符咒/梦魔/挑衅/藤甲/地雷/避雷针/有效cooldown/无极变速/吸血鬼进度/铁索）；去掉 selfBuff 自损；`purifyPayoffOf` 改读引擎 `e.buffs`/实际 `heal`（或由 `n` 推 n−1），只在新规下算正收益；更新 selftest2 T22 与 §155.5。不能只让 `hasPurgeable`/game rule 改了、训练还在罚自己的增益。

## 3. 下一条最有依据的训练目标：rod（从 V3-CMB3 低剂量续训）
### 3.1 为什么是 rod
- 现池唯一有真实 rod 行为的 `V3-CMB3`（soft, invited=1, promoteVerdict=block reflect-wall0.05）Stage1：**use=61, modeA=3, modeB=58, modeBTriggered=11, effectRate=23%**；全池最高但仍 <50 有效线；如果修到50且能过体检，可去掉一个 invited，并有路径处理最后的 `V3-COMBO5K-M` seatKill=1。
- Stage2 forced rod：native econ **+0.167±0.167**（12局），rich econ **−0.583±0.149** —— 不是‘越多越好’，必须靠情境门控。
- **新发现（读 `V3-CMB3.json` stage1.cells）**：61次 rod 有 **38次落在 win=0/10 的8个格**；其中三个 `n=8,long` 对 `V3-D1221-CMN2 / CS-DG / HP12` 各 10/10 次 rod、0/10 胜，合计30次(49.2%)。win>0 的13格占23次。相关不等于因果（可能是落后才出rod），但说明当前 `UNLOCK_ROD` 只凭 `oppMaxEp>=3` 的门控很粗，**不该只把 unlockProb 往上开**——可能更强化败局里的无效支出。
### 3.2 建议臂（一步一变量，先做1臂）
- 母本：**`docs/artifacts/V3-CMB3.bak`**（别用 V3-CMB4：其 rod effectRate46.7% 看似更高但 promote 已被 G4 long73.7/multi81.3 双阻断；CMB3 当前 2P95.66/70.00、G4 long41.3/multi53.7、promote rc0）。
- 配方：沿用 CMB3 的 `entW=.007, anchorKlW=.04, payoffW=.42` 等，仍 5000局；`--unlock=rod` 加在已有行为上，`--unlockProb=0.02`（比 Wave11 的 .04 低，尽量少破坏现有策略）。其他键不再加进 unlock，保持单变量。新 seed，记录 champ/wid。可加同 seed 关 unlock 的对照（2×2–3分钟）用来归因。
- 只看这些验收：Stage1 `rod use≥20`（已61，只看剂量足）且 **effectRate≥50**（从23起）；`promote --dry` 必须 PASS（G4 long/multi 各 <60，基线41.3/53.7）且 `reflect-wall` 不再 block；2P 不出现结构零/成片落后；不入池直到完整链过。
- 停止线：若还是 <50、或 G4 变红、或 rod 用量反而集中在败局格，就不要同配方二刷——改门控（如只在对手 `lastSkill` 与电系威胁一致/可兑现时奖励，或去掉 modeB 的空投入）再设计。

## 4. 另一条备选：为退掉 `V3-Q1221-M4` 补 `hard proto`
- 退 M4 后 hard 13，T3 需4，而 hard proto 有效票现为4（持票：`V3-D1221-EFF3`, `V3-MIN2`, `V3-Q1221-M2C`, `V3-Q1221-M4`；`V3-V2-ECO3-MIR-P3` 83.3 但仅12手 <20，不算）。退 M4→3/13 不足。
- **最直接的1换1路径**：给一个现有 hard 成员（候选 `V3-D1221-HP12`，它持有 holo/bigT/ring/railgun 等但 proto 没开出来）补出**有效 proto** → hard proto 5/14；再退 M4 →4/13 达标且不降其他 hard 票。用 `--unlock=proto` 短臂（先查 §155.4 的 payoff 塑形与原 `UNLOCK_PROTO` 条件），目标 `proto use≥20 & effectRate≥30`；验证保留原有 hard 票。
- 但这是第二顺位；在 rod 未做完前不要同时开多种；且若候选只是过闸门没有新票，按 CAN/RGMN 的教训直接停。

## 5. 不做
- 不继续只调 `entW`/`payoffW` 追一个已过闸门但不加票的候选（CAN4 已证明能修闸门不加票；RGMN 过全部也不换）。
- `dualGun` / `mirror` 仍不追（除非用户点名）；`rod` / `purify` 只受限探索，不设 §155 覆盖目标。
- 在 §2 的训练 shaping 未对齐新规则前，不开 `--unlock=purify` 新臂；上次6000局仅8次 purify 的暴露已说明先修 shaping/机会结构比再加一针 reward 重要（且用户说这类稀有改动不影响当前强度）。
