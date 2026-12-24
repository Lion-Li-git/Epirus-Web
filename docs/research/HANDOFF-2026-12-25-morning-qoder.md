# HANDOFF · 2026-12-25 早班交接（Qoder 夜班 12-24 23:2x → 12-25 0x:xx）

> 版本：`v2.4.15 / epirus295 / fp=7da4f9a6 / fx-pool1224a` ‖ 池 **26 = hard13/soft13**（本夜 1 换 1：退 `V3-Q1221-M1B`，进 `V3-CMB-9101[soft]`）‖ `poolSig=698da7b91b20` ‖ 全链证据 `evidence-2026-12-24-night/` ‖ 计划账 `PLAN-2026-12-24-night.md` §十/§十一 ‖ 研究账 `FINDING-2026-12-24-night-env-skew-and-gaps.md`。

## 一、本夜做掉的

1. **用户三条口径全部落账**（23:25/23:5x）：净化类环境对策要"训练+测试都给贴符咒的对手"、不追绝对强度只补缺陷、每键带间分布不许偏斜 → PLAN §十 + FINDING §一–§五。
2. **Wave A 预演**：26 枚 LOO（无"摘不得"）/ 独票图 / 每键偏斜+空贴普查 / 净化机会分母 / 8 枚候选重扫+母女距离否决 / whatif——全部落 `evidence-2026-12-24-night/`。
3. **Wave B**：`M1B→V3-CMB-9101` 走 `pool-batch-swap` 全链（⑦b ΔOK 0、人席 0 回归、bad=[]、阶梯 fast 已自动 sync claims、bundle+rebuild-map）。
4. **Wave C**：PU-C 净化咒桌单变量臂（阴性收口，§155.5 口径下不再投 PPO 臂）；TR-I transfer 双教师注入臂（机制阳性/入池否决——proto 翻格）。
5. **图读数小账清零**（用户点名项）：g2 5 枚回填（P18HP 复算 2.58 与旧账逐字吻合）/ 6 枚中间件进图 + 4 枚 soup 边补齐 / Z0-P38R5 父边错标纠正 / CMN2 promote 行补印 / `pipeline-audit` 池内缺漏 **11→0**。
6. **量具**：`tools/gap-lib.mjs` 提升进产线（证据目录留垫片）；新 `tools/pool-swap-whatif.mjs` 接进 `pool-batch-swap` **④c**（写表前预演，ΔOK<0 停链）；`pack-fuse`/`pack-soup` 从此两半同落（sidecar）；`pipeline-audit` 假父检查补 `distill-v3` 豁免。
7. **Gemini 计划 patch 六处复核**（23:0x 全部成立，两处纠我硬错——见 PLAN §九）。

## 二、事故与复原（披露）

- 23:33 误跑**非 --dry** `promote-champion`（AR14F）→ 真实写入 `js/bundled-champion-3p.js` + `index.html`；2 分钟内发现，TaskStop + `git checkout` 复原，`git status` 零残留。**教训：promote-champion 默认就写，`--dry` 必须显式**（FINDING §七）。

## 三、留给白班 / 用户

- **用户点名（在册判据面，§10 先提案）**：① 反应族加咒桌剂量（`fx-pool1225a` 夹具换代）——否则 purify 有效票在考卷上是"窗口上限≈20 卡 uses≥20"的近空门；② P18HP 去留（不追强度口径下它价值=双闭环+抗滚环风格）；③ 人席第 7 格计票；④ `promote.tsv` 代次戳（本夜 CMN2 缺行是第二实例，526 行全裸）。
- **可续的线（都已预注册，别开重复臂）**：
  - ~~TR-II~~ **本夜已跑**：`V3-TR21225.bak`（+teacher3=AR2@proto,railgun）railgun 救回、transfer 过线，但 proto rate 5 不兑现 ⇒ whatif ΔOK=−1 同墙留档。可续腿=第五枚非母女 hard proto 载体（重扫 8 件无解，需新臂）或 TR-II 续训推 proto 兑现率过 30（新机制，先 grep §四 再开）。
  - hard:taunt 第二载体（现独票 CMBS；AR14F 路线被 whatif 判死在 armor/firestorm 翻格上，别回头重试）。
  - 空贴 5 枚（AR2/CS-DG/HP12/MX8R2/PRO2）：`firestormOk=0` 零先验 ⇒ §161 死路，只剩"已有天火出口母本+贴/爆监督"一条（D1F1/LES-P2 血统），未预注册。
- **已关死别再碰**：purify/mirror/dualGun 补覆盖臂（§155.5）；PPO+unlock 造环境对策行为（本夜 PU-C + 12-05 C1 + 12-22 ROD2/PUR3 三度同形）。

## 四、本夜收尾账

- 全量阶梯重跑（8 组 × 2 对 × 8 seed × 1000 局，`--write-claims`）：**16/16 正序且 ≥9.6σ**（最窄 `2P long reg→spar 9.6σ`，最宽 `5P long hard→reg 43.29σ`；`scratch/ladder-full-1225/summary.json`，claims sig 现算同步）。
- 定向腿：meta-repo 12/12 ‖ ship-pool 1/1 ‖ ship-feas 8/8 ‖ probe-instruments 28/28（首跑 26/28 抓到两处真红：D233 registry/lineage 双列只改了一边 + D237 六枚新烘焙权重未跟踪——都是本夜改表的欠账，修后全绿）‖ ui-contract 9/9。**不是整轮**。浏览器冒烟 `SMOKE OK` 无 JS errors。
- 提交/推送：`09665f2f` release: v2.4.15（326 files，含 6 枚进图权重 `-f`）已推送；ship-promote 17/17 ‖ ④c 已接线但**未在链内实跑**（今晚换池跑在接线之前；单测以链同款参数验过两例）——下一次换池是第一块试验田，盯它日志里的 [batch] ④c 两段。CI 结论：`09665f2f` gates+pages 双绿 ‖ `c134708c`（gap-lib import 修正）gates 绿 ‖ 两笔纯 docs 提交（`d68677d2`/`7f6ebb25`）gates 排队中不影响判定。

- **01:4x 续（用户令干到 07:00）**：咒桌 A 档落地 `fx-pool1225a`（验收=干净阴性：T4 零移动/覆盖表逐字同，近空门是可付性+行为帽不是咒格数帽；反应族强度样本翻倍是实收益）。冷启动外岛：**CS1-AGGRO/CS2-PURE 双双实测离池 >P90（0.131/0.127）⇒ 外岛可达坐实**；CS1 卡场A 0.5%+G短 2.98（仍可训→CS4 修臂在跑）、CS2 过 promote/2P 但人席 `long 攒钱+反弹 51.5/48` 杀刀被链拦（未入池，pool-members 未动）且**自身饱和不可续训**（selftest3 红；训练侧诊断不构成池判断 §32）→ 从干净根重训 CS3（宽桌∪W2R4 人席修正桌）在跑。④c 链内实弹首跑兑现（预测 ΔOK+1 与人席拦停各自到位）。

- **02:5x 续（v2.4.17 已推送 `9f350e90`）**：CS7-HUMANX4[soft] 走全链入池，池 **27=hard13/soft14**、`poolSig=2fe25725ec0f`、`epirus296`、v2.4.17。链两处尾巴已修：⑧ 新权重 `git add -f` 曾挂在可选 `--stage-packs` 后（CS7 首跑死在审计，链子已改成无条件补轨）；`pool-ladder-batch` 写 summary 前不建目录（ENOENT 把 `--write-claims` 整段带走）——用 `evidence-2026-12-24-night/rebuild-summary-1225.mjs` 从日志逐字重建后 sync 补齐，**不是重测**。27 名册阶梯（fast 4 seed×500 局）16/16 正序、最小 3.84σ（`scratch/ladder-cs7/summary.json`）；README 旧 26 名册 ≥9.6σ 句已换 vintage 注记。⑦b 实测 ΔOK+1 与 ④c 预演逐格吻合（预演只判 cannon 一格，miniT 实测 uses=18<20 掉线——FINDING §九 已按预测/实测分列改写）。D8 本夜第二次被 `promote-champion2p` 的时间戳污染（`my1w8eoy`），已归一并进提交。定向腿全绿：ship-pool 1/1 ‖ meta-repo 12/12 ‖ probe-instruments 28/28（跑在最后一笔编辑之后）——**不是整轮**。CI：`9f350e90` gates+pages 已触发在跑。**在飞**：CS8-HUMANX4B（复现臂：随机根 s3003、CS7 同一张 human×4 宽桌、seed 3108，`arm-cs8.log`）——把"human 席治刀"从单点变成两独立起点；训完按同款筛子走（selftest3→promote --dry→2P→人席→离池距离），入池与否拿门账说话。

- **03:4x 续（外岛线收口）**：CS8-HUMANX4B（独立根 s3003、CS7 逐字同桌）**复现成立**——promote --dry 0 阻断 ‖ 2P 97.71/最差 82.86（`--pack=` 外部模式，不写盘不改戳）‖ seatKill=0（对基线差口径；单格绝对 23.5 未过线≠杀刀）⇒ "human 席剂量治外岛杀刀"是两独立起点结论。**件归档不入池**（`92a1460f`/`0344e9a8`）：shortR 六粒 **0.690±0.038 定 hard**，但有效票仅 snipe/taunt、④c 预演 **ΔOK 0 零翻格、偏斜不减**（transfer 仍 hard1:soft7）——无缺陷可补，按"只补缺陷"口径不动池；离池 0.0807 落在新 P90 .0883 之下（CS7 入池把参照 P90 从 .0781 抬高，姊妹件判"中位–P90"）。⚠ 同配方落带随根 seed 大摆（CS7 −0.131 vs CS8 +0.690）——**带不是配方属性**，后续分带调整别拿配方推带。CS7 池表备注两处按账改实（shortR 复测 −0.131±0.038 换无凭的 0.138；whatif 预测/实测分列）。图账补齐：s3003+CS8 走 measure-point→add-point→project-batch→rebuild 105 PASS，CS8 Stage-1/2 读数件进页目录（tier=candidate），skill-report 27 枚 missing=0。三条定向腿（probe-instruments 28/28 ‖ meta-repo 12/12 ‖ ship-pool 1/1）全绿——不是整轮。**两条授权线到此做透**：咒桌 A 档（干净阴性）+ 冷启动外岛（可达→入池→复现→归档判据链完整）。

- **05:0x 收口（v2.4.18 已推送 `e0529428`）**：用户 03:4x 总授权后 CS8 改判入池[hard] ⇒ 池 **28=14/14**、`poolSig=bc62693fb7bf`、`epirus297`；链⑧硬闸当场抓住 s3004 漏轨（补 `-f` 后 ⑨⑩ 手工续，bundle 工具"内容变戳不变"拒写也生效）。CS9 双红归档（G长 2.54+G4 无一可破+2P 成片落后 3 格）。**分带复查账**落 `band-audit-1225.tsv`：重叠带 0.290–0.574 属结构非错档（与 12-21 四点账一致），换带两头名单已列。**hard:transfer 修复路线核实**：现役 proto 票持有者 AR15F/AR2 同族、CMBS 自带独票、LES-P2 proto 票脆弱（cov2/uses31）——第五枚载体注入路在池内不存在，需新造（多小时 supfit，白班可立项）。定向五腿全绿：meta-repo 12/12 ‖ ship-pool 1/1 ‖ probe-instruments 28/28 ‖ ship-promote 17/17 ‖ ui-contract 9/9（非整轮）。

- **05:2x 末抽收账（CS10）**：第四起点 `CS10-HUMANX4D`（根 s3005/seed 3110）**归档**——promote 1 项阻断（G[long] 2.48<3 长程坍缩，breadth 2.61/selfPlay 2.48）‖ 2P PASS 96.46 ‖ shortR 0.026 定 soft ‖ 离池 **0.1120 四件最孤**。补测 CS9 距离=0.1253（NN=CS8）。**本线第五账：孤立度与过门率反相关**（过门的 CS7/CS8 贴家族、最孤的 CS9/CS10 卡门——想"又孤又过门"得改桌形而非加抽）。四件 shortR −0.131/0.690/0.779/0.026（两 hard 两 soft）坐实"带随根摆"。s3005/CS9/CS10 全部进图+读数件齐（unified 1187 行，rebuild 0 FAIL，viewer 重烘）。
