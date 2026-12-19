# PLAN — 12-19 夜至 12-20 07:00：基线修复 → 只读分诊 → 两条训练线

> 工作树：`D:/code/Epirus-Web` · 主分支：`main` · 起始时间：**2026-12-19 23:32 +08** · 收工：**2026-12-20 07:00**
> 本文件是通宵班防失忆真源。上下文压缩后先读本文件，不凭记忆重开任何后台任务。

## 一、开工基线

- 已上线：**v2.3.30 / epirus275 / 规则指纹 `fd390b23`**，提交 `5d78a8a1` 已推送。
- 池：**27 枚 = hard 13 ‖ soft 14**，最小 JSD `0.0265`，`JSD<0.02` 为 0 对。
- 简单档：逐席 `p=0.35`；5–8P 最多 2 席脚本。18 条在册台阶全部正序，新增 6/7/8P 最低 `10.69σ`。
- 本笔 CI：`gates=50505240901`，`pages=50505240980`；统一守候任务 `b685isfae`。完成标记不是进程存活证明，恢复后先看任务回执与运行记录。

## 二、DONE（已做，禁止重做）

1. **2026-12-19 19:2x—23:52**
   - v2.3.29 修实战暗珠泄漏、跨席脚本记忆、多发激光眼同时结算；v2.3.30 放开简单档 5–8P 两席。
   - Arena page 与 6 粒地板已按 `fd390b23` 重算；`diff-ladder-claims` 已换签名与 18 条在册读数。
   - v2.3.31：`loadPool2P` 已加当前指纹闸；旧表混尺/缺列均 exit 2。`pool-2p-dist` 新增 1–8 并发与 `--gate2p=0` raw 模式，27 枚 × 20 格 × 80 局已重算，产物 20 行全部 `fd390b23 / n=27 / games=80`。
   - `docs/RULES-NP.md` 已写规则/脚本换代刷新账；v2.3.31 版本戳四方同步并重建 `epirus276` bundle。
   - 定向门已过：ship-pool 1/1、meta-repo 13/13、meta-lint 3/3、probe-instruments 28/28、ui-contract 9/9、两套 smoke、np-probe 18/18；v2.3.30 的 CI 也已 success。
   - 产物：`scratch/logs/ladder-batch-1219.json`、`scratch/logs/ladder-batch-1230-extra.json`。
   - 旧批任务 `b4uvnjx0r`、`b0qppry6k` 均已 exit 0，**不得再跑 2/3/5P 或 6/7/8P 同批**。

2. **P1-A mine 只读分诊（完成，不开训练臂）**
   - 三枚弱载体与 `PFSP-C1-CANMINE` 的分格、回合、gated/gate-silent 读数已拿到；结论是现行 OR 的 `alive<=3` 支反向打击最赚钱人群，且 `protoIncoming` 只看上一回合、与地雷 3 回合兑付窗口错配。
   - 真人池仅 147 手 / 3520 局（0.042 手/局）；当前子格 N 与跨格反号使预期效应低于量具噪声 ⇒ **不靠裸重跑 `minePen` 解决**。
   - 若要长期处理，须先把 `ppo-worker` 的窗口对账及 `alive>=4` 三处压制一起重审并过 selftest2；这不是本夜训练前置。

3. **P1-B 替换短名单（完成初筛）**
   - 首选训练起点：`LDM-T8LONG3G5-s11`；备胎 `LDMS-G5B-s11` / `LDMS-2P-PPO-s7`。它们属 Ldemo 非 TFW64 血统，在 `TAR9W64-FIX` 的四个 0% 格上有互补史。
   - `T1u-AB1-GS` 只作对照，不优先顶 TAR9：行为距离够，但族系来自 TFW64-COMBO，容易给最紧对祖链再添成员。
   - 保护名单含 `DIV-LEW-P1`、`V2-DG-MIR4-PPO`、`A6W64-MINE-PPO` 和 `fx-pool1215b` 顶窗成员。旧读数均不能直接当新尺结论。

4. **P1-B 跨血统现跑判决（完成）**
   - `LDM-T8LONG3G5-s11` 的新 2P 与 `promote --dry`：2P `98.41% / 86.25%` PASS，但仍卡 G4/G5 纯防，exit 6。
   - `LDM-G5JOINT-s13`：2P `98.13% / 82.50%` PASS；G4/G5 四项未动（long `98%/97%`，multi `96.3%/94%`），珠经济降至 20%，便宜筛失败。
   - `LDM-G5PAIR-s14`：`laser=0`、`miniT=0`、`cannon=738`，证明短期解锁只扩菜单，不制造稀缺键行为。
   - `LDMS-G5B-s11`：G4/G5 三项阻断（long `70.7%/78%`，multi `28%`），不可作为替换候选。
   - `T1u-AB1-GS`：`G4[multi]` 被「激光剑连刺」以 `81.3%` 击败，exit 6；只确认它不能顶 TAR9。
   - 结论：本夜 PPO 直接联合清场通道不成立；桌形教师回补路线与既有 12-18 结论冲突，启动后按预注册约束停止且未产最终包，不再叠 seed。

5. **在册关闭项**
   - COMBO5K holo 线关闭；PFSP-C2 holo 线不重开；Z0-P38 的 holoPen 单变量复现已判负。
   - ring 高断链已验掉：两枚代表 `netEp +421 / +542`，不是目标缺口，不建轻量止损臂。
   - obs6 输入面不立项 obs7；教师/Critic 可吃特权信息，实战 Actor 不许。

## 三、DOING

- `1aed2210` 的 CI：除 `probe-rulers`、`browser` 外已 success；无 Pages 路径变更。
- `LDM-G5PAIR-s14` 完成（任务 `b97e9o3ue`，4800 局 / 117.9s）：`laser=0`、`miniT=0`、`cannon=738`；解锁只留下探索菜单，没有形成行为先验 ⇒ 停止，不再加 seed。
- `LDMS-G5B-s11` 的 `promote --dry` 完成（任务 `b1v2vk6h3`）：3 项行为门阻断；`G4 long 70.7%`、`G5 long 78%`、`G5 multi 28%` ⇒ 不能顶 TAR9。
- `T1u-AB1-GS` 的 `promote --dry` 完成（任务 `b8m8wh1n3`，exit 6）：`G4[multi]` 被「激光剑连刺」以 `81.3%` 击败 ⇒ 对照候选也失败，不进入换包链。
- 7 枚代表包的真池 holo/proto 复筛完成（任务 `bdtd0obj6`，28 格）：全部 holo 净值仍为负，出血最重的是 `HP-ARM-SOUP-G`（320 局 `-84.0`，184 手、有效率 14.1%），其次 `HL-P18HP-s7`（`-55.5`）；没有一枚同时具备足够出手与可承受名次余量 ⇒ **线 A 不开 holoPen 训练臂**。
- `LDM-G5TEACH-s15`（任务 `b1lvdwoaz`）：启动后核对 12-18 研究账，发现这是已关闭的“PPO 修 2P 后形状教师回补 G”串行补丁路线；于第 100 步停止，**未产最终包**。此臂不作为候选，也不再叠 seed。
- 线 B 的在册短名单全部便宜筛失败；本夜不再沿 Ldemo/T8 串行补丁线重跑。
- 给 2P 页面分母补门禁：[`tools/p2-baselines.mjs`](../../tools/p2-baselines.mjs) 支持直接校验；[`tools/gates/ship-pool.mjs`](../../tools/gates/ship-pool.mjs) D234⑮c 核指纹、池规模、剂量并加旧指纹正对照。定向复跑（不是整轮）：ship-pool 1/1、ship-promote 19/19、meta-repo 13/13、meta-lint 3/3。
- 发现 P0-B 清单仍漏一宗：四张 canonical/ML2 人席表没有规则指纹列，旧读数无法自动识别 vintage；下一块先做只读清点，再决定按表头补列与刷新，不能边改读者边漏读者。

## 四、NEXT（按序，预算 7.5h；每项完成后更新本文件并提交推送）

### P0-A：2P 相对分母去旧指纹（目标 00:10 前）

1. 给 `tools/p2-baselines.mjs:loadPool2P` 增加当前 `rulesFingerprint` 校验；失配必须响亮拒绝，不允许退化成绝对 50%。
2. 给 `tools/pool-2p-dist.mjs` 增加并发，默认仍可单跑；本次按 8 并发生成 27 枚 × 20 格 × 80 局。
3. 产物更新 `champion-map/data/page/pool-2p-dist.tsv`，确认 20 行全部 `fd390b23`、剂量 80、n=27。
4. 运行 ship-pool、probe-instruments、meta-repo；文档账同步后提交推送。

### P0-B：规则读数刷新账（目标 01:00 前）

只固化“规则源码/脚本行为变更后的必查产物”，不把所有历史研究表盲目重测。清单至少覆盖：

- 内置 2P/3P 包 meta、考卷时间；
- 27 枚 skill-report；
- Arena page 与 noise floor；
- 2P 相对分布；
- `diff-ladder-claims` 的签名、台阶和人类锚；
- README / CHANGELOG / LIVE-LINES 四方版本与 `epirus` 戳。

优先复用已有工具，编排入口可以只生成一条可复制的命令链；不得把“旧指纹历史表”改成假新。

### P1-A：mine 只读分诊（目标 02:00 前）

比较 `PFSP-C1-CANMINE`（正常）与 `A6W64-MINE-PPO`、`V2-EC3A-MINE-PPO`、`MINE-H5-P1`（过期重）：

- 按人数、模式、埋雷时剩余寿命、后续是否受到威胁、是否自覆盖、回合中后段分列；
- 验证现行 `alive<=3 || protoIncoming===0` 的威胁判断是否把“以后会来”误判成“现在无威胁”；
- 找到新条件才允许最多开两条 mine 训练；没找到就写“通道搁置”，不开臂。

### P1-B：替换候选短名单（目标 02:40 前）

1. **hard 短板**：找能顶 `TAR9W64-FIX` 的异血统候选；禁止同族调桌/剂量重跑。
2. **最紧跨带对**：只把 `COMBO5K-MULTI-PPO ↔ V2-E3B-F60-PPO` 作为第二目标；不得拿新 seed/同父微调冒充新血。
3. 每枚候选必须现读 A/B/C，不用旧 Arena 行。便宜筛后才进 `promote --dry` 全链。
4. 保护 `DIV-LEW-P1` 的唯一有效 purify 载体和 `V2-DG-MIR4-PPO` 的 rod/dualGun/mirror 组合，不把它们当自由退役位。

### P2：训练最多两条线、首轮不超过 4 枚产物（目标 05:20 前）

#### 线 A：条件化 holo（0–2 枚）

只在刷新后同时满足才开：

- 真池（不是仅 Stage-1）有足够出手数和负净值；
- 2P、场A、名次有可承受余量；
- 不属于 Z0/PFSP-C2/COMBO5K 等已关闭案。

首臂只动 `holoPen`，其余继承母本 sidecar。若 `proto/armor` 或还手率受损，立即停止同路加档；只有存在合适同盆地件才转融合。

#### 线 B：跨血统 hard 候选（最多 2 枚）

优先已有异血统短名单；没有才用 canonical 随机根开两个独立起点。联合约束 2P、G4/G5、场A、Arena 与 JSD，不采用“教师修一项 → PPO 修一项 → 教师回补”的串行补丁。首枚验血统，便宜筛失败就不续。

### P3：入池与收口（目标 06:40 前）

- 每轮只允许最强 0–2 枚走完整入池链；池仍 27，继续一替一。
- 完整链：promote → measure-point → pool-add（replace）→ 必要的全池产物重测 → gate-all `--auto` → smoke/battle → map 重烘。
- 入池前必须刷新 P0-A 后的 2P 分母和替换后的人席/2P/覆盖账；禁止半截链把门红当探测器。
- 06:30 后不开新的长臂，只收尾已有候选与文档。

## 五、停止线

- 同 seed 的结构性零、主尺 fail、规则指纹/接线红、产物血统红：立刻停该臂，不用更多 seed 救。
- `wid` 等于母本：判空转，不测剩余快照。
- 便宜筛 4 枚全不过：停止本批训练，只保留只读结论和下一班入口。
- 任何改在册判据、退役、物理删产物、公开帖、tag/Release：必须按既有授权边界；训练实现、量具、池成员和代码可自主修，但必须留账。
- 同一后台任务没有完成回执时不得补发第二份；新批次换新文件名。

## 六、实时快照更新规则

每次开始/结束长任务，都更新本文件的 DONE / DOING / NEXT：

- 记录工具任务 id、产物路径、完成判据；
- 不写“预计”除非有现跑计时依据；
- 计划全部跑完也不等于收工；剩余时间转 P1 只读分诊或下一批短名单，直到 07:00。
