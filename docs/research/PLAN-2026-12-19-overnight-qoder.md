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

6. **05:5x 壳豁免定量（交班第一件的账）**
   - 只读普查 `feasibility.tsv` × 现役 25 枚：5 枚 `ok=0`（hard 2 / soft 3），五枚栽在同一条【反弹墙伤害 ≤0.5/局】；另 2 枚 `ok` 空读但两把桌形表都是 1。
   - 一次临时诊断（加计数器 + 重烘 + 跑 `shot.mjs`，跑完 `git checkout` 撤干净，树已确认回到 HEAD）：假想取消豁免会当场红这 5 枚，场值全是 **0.000**。
   - 裁定：**不改在册判据**（壳是过线概率场，圈住不过线的点会削弱主判据），此项降级为池组成问题。两把桌形主语都跑过：缺省长程 `105 PASS`（5 枚 `okLong=0` 被豁免）‖ `#ftab=multi` 短程也 `105 PASS`（只剩 2 枚 `okShort=0` 被豁免）⇒ 无潜伏红。中途误判过 "`ftab` 不在 hash 键里"（只 grep 到 `viewer.mjs:4856`），实际在 `4897`，已作废并在文书里点名。
   - 证据：`docs/research/evidence-2026-12-20-seat-vintage/shell-exemption-1220.md` + 同名 `-raw.txt`（106 PASS 原始 stdout）。
   - 交叉验证顺手撞出**尺本身的问题**：人席表的反弹族三格逐字同值（现读 52×2 全等 ‖ 归档 380×2 全等），因由在 `tools/audit-lib.mjs:55-66` 那两席的兜底支路从不触发 ⇒ 实际只有 **5 个独立人类形状**，且"打不穿墙"与"被刷反弹"在池层面几乎不相关（9.8 vs 9.0，组内跨 0–26.5）⇒ 记进 FINDING 第八节 + 交班 §三第 4 件，并把 `champion-map/seat-rule.mjs` 的注释更正（**判据一字未动**，`check-canonical-seat` 仍 25×1 过）。

7. **06:1x–06:3x 两件只读收口（FINDING 第八、九节）**
   - 交叉表撞出**尺的问题**：canonical 人席表的反弹族三格逐字同值（现读 104/104 ‖ 归档 760/760），因由 `tools/audit-lib.mjs:55-66` 的兜底支路从不触发 ⇒ 实际只有 5 个独立人类形状、反弹维在 `seatKill` 里被计两遍。已核**没有门禁把重复列当独立证据**（`check-canonical-seat.mjs:40` 只校列位；`seatKilledAuto` 逐枚一票）⇒ 属读法账，名单不回滚；只改 `champion-map/seat-rule.mjs` 的注释（判据一字未动，CI `gates` 在 `8d56894e` success ‖ `pages` 亦 success）。
   - 顺手否掉自己写下的机制句：**"人席反弹杀刀与打不穿反弹墙是同一缺陷的两面"在池层面不成立**（墙不合格 5 枚反弹席均 9.8 ‖ 合格 20 枚均 9.0 ‖ 组内跨 0–26.5），已降级为"退役那三枚身上成立"。⇒ 下一班要分开修两件事，别指望一个旋钮同时治两者。
   - 量具 `wall-vs-seat-1220.cjs`（自带三格同值自证行）+ 输出 `.txt` 已入 git。
   - P1-A 前提过期（见上表）：`mine` 威胁旧条件已被窗口账替换且 `--minePen` 缺省 0 ⇒ **不立项**，要重开先点名 `--minePen>0`。

## 三、DOING

- `1aed2210` 的 CI：除 `probe-rulers`、`browser` 外已 success；无 Pages 路径变更。
- `LDM-G5PAIR-s14` 完成（任务 `b97e9o3ue`，4800 局 / 117.9s）：`laser=0`、`miniT=0`、`cannon=738`；解锁只留下探索菜单，没有形成行为先验 ⇒ 停止，不再加 seed。
- `LDMS-G5B-s11` 的 `promote --dry` 完成（任务 `b1v2vk6h3`）：3 项行为门阻断；`G4 long 70.7%`、`G5 long 78%`、`G5 multi 28%` ⇒ 不能顶 TAR9。
- `T1u-AB1-GS` 的 `promote --dry` 完成（任务 `b8m8wh1n3`，exit 6）：`G4[multi]` 被「激光剑连刺」以 `81.3%` 击败 ⇒ 对照候选也失败，不进入换包链。
- 7 枚代表包的真池 holo/proto 复筛完成（任务 `bdtd0obj6`，28 格）：全部 holo 净值仍为负，出血最重的是 `HP-ARM-SOUP-G`（320 局 `-84.0`，184 手、有效率 14.1%），其次 `HL-P18HP-s7`（`-55.5`）；没有一枚同时具备足够出手与可承受名次余量 ⇒ **线 A 不开 holoPen 训练臂**。
- `LDM-G5TEACH-s15`（任务 `b1lvdwoaz`）：启动后核对 12-18 研究账，发现这是已关闭的“PPO 修 2P 后形状教师回补 G”串行补丁路线；于第 100 步停止，**未产最终包**。此臂不作为候选，也不再叠 seed。
- 线 B 的在册短名单全部便宜筛失败；本夜不再沿 Ldemo/T8 串行补丁线重跑。
- P0-B 清点补上一宗：四张 canonical/ML2 人席表缺规则指纹列。旧 `pool-seat-9021*` 已归档；新增 `tools/pool-seat-canonical.mjs` 以基准 + 现役 27 枚重跑 `90210/90211`（任务 `b1c0xfkmc`，6 路分片 × 两 seed），并把 `rulesFingerprint / measuredAt / poolSig / games=200` 写进表尾。首版整批 28 枚单进程实测约 36 分钟/seed，30 分钟守候窗超时且未落表；已改成连续包序分片，小样本逐格对照证明拆跑与整跑只差重复表头。`pool-add`、`check-canonical-seat` 和 ship-pool D234⑮d 使用同一代次校验。
- 新尺复算发现两枚现役成员在 `long` 人类反弹格退化成带内异常：`V2-COMBO2P-ARM-PPO`、`Z0-P38-ZPEN` 均为 `seatKill 0 → 2`；旧表用同一算法可逐枚复算旧 `0`，排除读表偏移。先不回填旧值，开两枚只改训练桌的短续训：`V2C2P-RSH-s1`（任务 `b0uslal8m`，44.1s）、`Z0P38-RSH-s1`（任务 `b26na097i`，29.1s），血统均为 `v92 / S1o / 19681`。两枚 `2P 80g` 均 PASS：V2 `96.38% / 最差 67.50%`、成片落后 0；Z0 `94.38% / 最差 53.75%`、成片落后 2（线 3）。替换虚拟池复算两枚均为 `seatKill=0`。Z0 候选 `Z0P38-RSH-s1` 完整体检 `exit 6`，场A还手 `9.5% < 20%`，不能替换；第二枚 `Z0P38-RSH2-s2`（任务 `bd0rv5shr`）改回攻击/穿透奖励与混合桌。V2 候选 `V2C2P-RSH-s1` 已走 `promote --dry exit 0`，覆盖 what-if 倒退 0、闭环计数不变；正在做 `measure-point --bake`（任务 `b0889zdrw`）和同 seed Arena 配对（任务 `baegr0obt`）。
- 现役池牌面距离现跑复核：最小 `0.0265`，`JSD<0.02` 为 0 对、`<0.05` 为 5 对，仍与 v2.3.31 基线一致。
- 给 2P 页面分母补门禁：[`tools/p2-baselines.mjs`](../../tools/p2-baselines.mjs) 支持直接校验；[`tools/gates/ship-pool.mjs`](../../tools/gates/ship-pool.mjs) D234⑮c 核指纹、池规模、剂量并加旧指纹正对照。定向复跑（不是整轮）：ship-pool 1/1、ship-promote 19/19、meta-repo 13/13、meta-lint 3/3。
- 12-20 01:5x：V2 候选补齐 `promote.tsv` 裁决后，`pool-add --replace=V2-COMBO2P-ARM-PPO --dry` 两道闸全绿（2P PASS ‖ 上槽体检 pass ‖ 人席否决 0 格），真写池表在跑（任务 `b11kya9zg`）。后续链条：退役旧成员 → 按新池重算 2P 相对分母 → 按新池重生成 canonical 人席表（当前候选行是手工补的，`poolSig` 仍是换槽前的代次）→ `--refresh --dry` 全池复核 → 重建 bundle/进化图 → 版本升 v2.3.32/epirus277 并同步 `pages.yml --ver=` → 定向门禁 → 提交推送。
- Z0 本夜不换：两枚修复臂把 seatKill 修到 0，但场A 还手 9.5%、11.4% 都低于 20% 线，第三枚同族臂属于重证已关闭路线；`seatKill=2` 原样记账，不代填 `invited`。依据见 [`FINDING-2026-12-19-overnight-candidate-screen.md`](FINDING-2026-12-19-overnight-candidate-screen.md) 第四节。
- **02:1x 更正上面那条的适用面**：新人席表按新池重生成后 `pool-add --audit` 报 `seatKilledAuto=1`，而 `ship-pool ③` 断言这条必须为 0 ⇒ Z0 留着就是门红，"留着记账"这条走不通。三条出路里排除第二条：给 Z0 补 `invited=1` 等于代用户点名越线（`--audit` 的 `INVITE` 语义是"点名进"），不做；剩下的选择是**修**或**退**。
- 退的代价已量：`coverage-whatif --slot` 里 `Z0-P38-ZPEN` 是 **掉线目标键=无 ‖ 独占=—**，只丢 1 票珠闭环，Arena B 还是 `−7.1`（本带偏弱）；N 26 时 §155 目标线 `round(26/5)=5` 不变。所以退池不破坏硬线，只让池少一枚。
- 修就发第四枚产物（预算内：本轮上限 4 枚）：`Z0P38-RSH3-s3`（任务 `b0cf5lm7u` 体检 ‖ `b6ls7h6c3` 人席两 seed）。配方不再沿前两枚的 `placeW=0.35 + privCritic + wastePen=0.12`，而是照搬本夜**既修好人席又保住场A** 的那枚 V2 修复臂：
  `node training/proto2/ppo-train.mjs --up=docs/artifacts/Z0-P38-ZPEN.bak --tag=Z0P38-RSH3-s3 --seed=26124 --games=1800 --workers=6 --lr=0.00006 --temp=0.5 --entW=0.005 --anchorKlW=0.1 --placeW=0 --privCritic=0 --isFix=1 --pfsp=1 --pfspTeamFrac=0.45 --wastePen=0.3 --beadSpendW=0.3 --lamExp=0.35 --payoffW=0.42 --poolOppFrac=0.25 --arenaPool="names:human:rule,human:legacy,reflectmix,beadburst,guardgun" --arenaShapes="2:multi@3,5:multi@3,5:long@6"`
  31.0s / 58.0 g/s 落 `scratch/arms/Z0P38-RSH3-s3.bak` ‖ `params=19681 (hid2=64)` ‖ selftest3 六腿全绿。2P `--games=80`：**平均 97.59% ‖ 最差 61.25%（mix）‖ 相对闸 PASS，成片落后 0 格**。
- **顺序纪律**：难度阶梯必须在 Z0 的归属定下来之后再跑，否则 `sigOf` 的 `roster=27#…` 又是一次过期。已把 01:57 那批（任务 `bc250sjw5`，只跑到 2P/3P 部分格）停掉，`scratch/logs/ladder-batch-1220.jsonl` 里已有的格子在名单变了之后一律作废重跑。
- 02:4x：**人席杀刀是成串的，一共揭出三枚**。代次合格的两批表（200 局/格 × `90210,90211` ‖ 基准 `bundled-champion-3p` ‖ 带内留一 + 减基准口径）把 v2.3.31 的 27 枚判成：`V2-COMBO2P-ARM-PPO=2`、`Z0-P38-ZPEN=2`、`V2-EC3A-MINE-PPO=2`，其余 24 枚为 0。三枚越线的都是 **`long` 的反弹类格**（同一把尺的三个列）。
  - `V2-COMBO2P-ARM-PPO` → **修好了**：`V2C2P-RSH-s1` 全链过（2P `96.38%/67.50%`、人席 0 格、体检 exit 0、覆盖不倒退、Arena +5.21pt），已一进一退。
  - `Z0-P38-ZPEN` → **修不动，退池**：三枚臂的场A 分别 9.5 / 11.4 / 7.9%，全部低于 20% 线；在位原件自己的场A 只有 **20.9% ±8.0pt**，其中主动伤害卡 16.0%、其余靠反弹出手 70/101 凑 ⇒ 它的"会还手"和"被人席反弹格杀"是同一个行为来源。
  - `V2-EC3A-MINE-PPO` → **两个方向都试过，都更差，退池**：照 V2 成功配方（`pfsp0.45` + reflectmix/guardgun 桌）出来是 `long·反弹 45.5/42.0`（在位 32.0）；镜像对照（`defTax=0.06 + dmgW=0.10` + aggro/heavyfire 桌、关 reflect 桌）出来是 `44.0/41.5`。⇒ 这条线的反弹让分不是桌形能推的。另外验过换档不救：hard 带同格均值 9.0，32 挪过去照样 +23，所以不是"带挑错了"。
- **退役第三枚的代价已现算**：池 **25 枚（hard 13 / soft 12）**，`coverage-whatif` 十项里 **只剩 `mine 4/25` 差 1**（目标 `round(25/5)=5`），其余九项达标（`armor/tank 13/13` 正好半池）。§155 是方向线不是门（门里只有 D155 的设防持续性，跟载体计数无关），所以这是**可以带着上线的已知缺口**，但必须写进 README/CHANGELOG，不能留成隐藏项。
  - 下一班 P0：从干净底座补一枚 **mine 载体**（现役 25 枚里 `mine` 只剩 4 枚），并把 `V2EC3A-RSH-s1` / `V2EC3A-RSH2-s2` 两枚反例留在 `scratch/arms/` 供血统核对，别重跑同族。
  - 全库也没有现成替代：`champion-map/data/skill-report` 110 份里带 `mine` 的 12 枚，5 枚已在池、其余 7 枚是旧指纹代次且多为 `FAIL1` 反例臂（`FREE-CMN-FAIL1`、`STYL-CMN-FAIL1`、`Z0-P27-A6PPO`、`Z0-S9-LONGTABLE` 等）⇒ 换血只能靠新臂，不能靠库存。
- **03:1x 终局裁定（覆盖 01:5x 的"V2 一进一退"）**：`V2C2P-RSH-s1` 也 `--retire`，池收到 **24 枚（hard 12 / soft 12）**，本夜**零新增成员**。理由与取证见 [`FINDING-2026-12-19-overnight-candidate-screen.md`](FINDING-2026-12-19-overnight-candidate-screen.md) 第五节：页内自检 `壳：带宽真的改场` 要求现役池一枚都不许落在过线概率壳外，该枚场值 **0.432 < 0.60**；两组对照（还原 27 枚、以及只退役 Z0/EC3A 留母本的 25 枚）都是 `105/0` 绿 ⇒ 红点跟着换入的这枚走。
  - 已排除"仪器坏了"：页面壳读的是重烘后的 `xt3/yt3/zt3`（现役 24 枚的 `x3/y3/z3` 全空），母子在这组轴上只差 0.0017，不是坐标陈旧；也不是退役把带挤歪（库内点数没变）。
  - 真因是**过线标签的不对称**：母本 `feasibility` 记 `ok=0 ‖ okLong=0`（反弹墙两格都不达标）⇒ 从来不受这条检查；子代 `okLong=1 ‖ okShort=0`（短格反弹墙 0.20/局 ≤0.5 不成立）⇒ 第一次被真检查，就站在"这形状通常打不穿反弹墙"的区域正中。
  - ⇒ **人席反弹杀刀与反弹墙不达标是同一缺陷的两面**：续训把"少输给人席"修好了，靠的是继续躲着打。这条线要补的是打穿反弹的能力，不是回避反弹的意愿。
- 24 枚账（现算）：`JSD<0.02` 0 对 ‖ `<0.05` **3 对**（27 枚时是 5 对）‖ 最小 `0.0265`（`COMBO5K-MULTI-PPO ↔ V2-E3B-F60-PPO`）‖ `coverage-whatif` 十项只有 **`mine 4/24` 差 1**，`armor/tank 12/12` 正好半池 ‖ `build-pool-bundle --split` 已按 24 枚重烘，四枚退役件（含子代）的分片都进了 `cleanup-2026-12-20-retire/js/pool-packs/`。
- **05:2x 本班最终产品态**：池 **25 枚（hard 12 / soft 13）**，`v2.3.33 / epirus278 / fd390b23`。链路：三枚杀刀退役（27→24，`v2.3.32 / 175629b7`）→ 库件 `V2-MINE-ARM-PPO` 补 `mine`（24→25，`e5834595`）。台账：十项目标全达标（`mine 5/25`）‖ 蓄能 11 / 天火 4 ‖ `JSD<0.02` 0 对、`<0.05` 4 对（300 对）‖ `audit bad=[]` ‖ 两批人席表与 2P 分母同为 `poolSig=499d5d0a1664` ‖ 阶梯 18 对全正序（最窄 7.68σ）‖ 图页内自检四视图 `105/0` ‖ 5P 浏览器对战 OK。
- 推送链：`175629b7`（v2.3.32）→ `2c12d22b`（收工账）→ `f13faea3`（2P 分母 `poolSig` 闸 + 正对照）→ `61cd4a1e`（量具进证据目录 + FINDING 六/七节）→ `e5834595`（v2.3.33）。前四笔 CI 实测 gates/pages 全 success。`e5834595` 的 **gates 里 D237 红了一次**：新入池成员缺 `arenaB-conditions-1214.tsv` 的行，而这张表不在 `pool-add` 的自动普查里——本地那轮恰好没跑 `probe-instruments`。补 `tools/arena-eval.mjs --pack=… --id=…` 后 `--part=probe-instruments 28/28` 全绿，并把这条写进 `docs/POOL-CONTRACT.md` 的新附录（入池收口必跑清单 8 条）。
- **本班没做、下一班接手的三件**：① 图壳对 `ok=0` 成员的豁免要不要改（属改在册判据，需点名）；② `COMBO5K-MULTI-PPO` 贴线 1.1pt（400 局/格旁测仍线下，只剩 0.3pt），动任何 hard 成员前先复量它；③ COMBO2P 这条线要补的是"打穿反弹墙"的机制，不是再叠续训臂——两枚反例 `V2EC3A-RSH-s1 / -RSH2-s2` 与子代 `V2C2P-RSH-s1` 都在 `docs/artifacts`，别重训。

- 03:5x 收工账（①–⑥ 全走完）：24 枚两批表 `poolSig=f0bd563d4702 ‖ 50 行/批（基准 + 24 枚 × 两模式）‖ 200 局/格`、`--refresh --dry` 要改 0 行、`--audit bad=[]`（**没有第四枚级联**）‖ 阶梯 96 格全落、18 个在册相邻对全部正序（最窄 `pool8:multi 4.46±0.64 = 7.02σ`，上批 7.21σ）‖ `probe-place` 四格重测 ‖ 版本升 `v2.3.32 / epirus277`（`index.html` 的 `?v=` 23 处 + "程序 v2.3.32" + `pages.yml --ver=` + README + CHANGELOG + LIVE-LINES）‖ 定向门禁复验（**不是整轮**）：`--part=ship-pool 1/1` ‖ `--part=ship-promote 19/19` ‖ `--part=meta-repo 13/13`（D8 起初红：本地改了 `?v=` 不等于改了产品版本号，补 `index.html` 的"程序 v2.3.32"后才绿）‖ `--part=ui-contract 9/9` ‖ `audit-register-coverage 全绿`。五枚臂（1 枚过五关 + 4 枚反例）连同 meta 一起进 `docs/artifacts`，`--bake` 的图数据与四张表同代次。
- 02:5x 收口已走：`check-canonical-seat ✅ 25 枚 × 1 对` ‖ `pool-add --refresh --dry` 要改 0 行 ‖ `--audit` **`seatKilledAuto=0 ‖ bad=[]`**（**没有第四枚级联**）‖ `pool-2p-dist` 按 25 枚重算并直校通过（`poolN=25 / games=80 / fd390b23`）‖ canonical 两批表 `poolSig=57f82834f2af` ‖ `build-pool-bundle --split`（25 分片）+ 三枚退役件分片按 §24 挪进 `cleanup-2026-12-20-retire/js/pool-packs/` ‖ `probe-pool` 机器行 `members 13 / allSameGames 0/840` ‖ 阶梯批已按 25 枚名单重发（任务 `b1oz93wck`）。
- **图的壳断言目前红一格**（`champion-map/rebuild-map.mjs` 自检 `104 PASS ‖ 1 FAIL`）：`壳：带宽真的改场` 要求"现役池一枚都不许落在壳外"，而换进来的 `V2C2P-RSH-s1` 自己在过线概率场上的值是 **0.432 < 阈值 0.60**。归因跑了两组对照，不是"门自己坏了"也不是"退役把带挤歪"：
  - 对照①：把池表还原成 HEAD 的 27 枚 ⇒ `105 PASS / 0 FAIL`。
  - 对照②：只把那两枚退役件拿掉、留下被替的 `V2-COMBO2P-ARM-PPO`（同为 25 枚）⇒ 同样 `105 / 0`。
  - ⇒ 红点**跟着换入的这枚走**。它与孪生母本在 `unified.tsv` 的 `xt3/yt3/zt3` 只差 0.0017，但特征面并不重合：`Geff 5.06 vs 6.37 ‖ S 1.62 vs 1.85 ‖ distinctKeys 18 vs 19 ‖ rounds 19.3 vs 20.8 ‖ rwDmg 0.45 vs 0.8` ⇒ 图的三维轴不是 `xt3`，行为 JSD 0.0015 说的是出牌分布，不含广度与局长这些维度。牌面近重复 ≠ 图上同一点。
  - 正在跑处置：按入池链本来就该走的那一步，在当前 25 枚名单上**重烘这枚的点**（`measure-point --bake`，任务 `bd748ldzu`）。若重烘后仍 <0.60，就按"这枚不能带着上线"处理：把候选也摘出来（池 24 ‖ hard 12 / soft 12 ‖ 门 ③ 与壳断言双绿），并把"V2-COMBO2P 这条线的续训在图上落进低票区"写成 FINDING，交下一班从别的血统补一枚 combo 载体。

- 换槽已落：`pool-add` 写成 28 枚 → `--retire=V2-COMBO2P-ARM-PPO` 摘行并把 raw 挪到 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-20-retire\`，池回到 27 枚（hard 13 / soft 14，候选排在 hard 带第 13 位 ⇒ `hard[:4]+soft[:1]` 的 Stage-1 夹具 `fx-pool1215b` 不变，免全池重扫）。候选对在位最近邻 JSD `0.0015`，属近重复档，替换正当。
- **换槽后的收口链（在跑的与待跑的，逐条对应后台任务）**：
  1. `pool-2p-dist --jobs=8 --games=80` **已完成**（20 格 × 新 27 枚，`poolN=27 / games=80 / fd390b23` 直校通过；表内容与 HEAD 逐字节相同——换的是近重复成员，`med/p10` 是稳健序统计量，不是没跑）。
  2. `pool-seat-canonical --force --jobs=6` **在跑**（任务 `b9hxivmiv`，按新池 28 包 × 两 seed，写完才允许碰 `tools/`）。
  3. `docs/research/evidence-2026-12-20-seat-vintage/ladder-batch-1220.mjs 8 5 2,3,5,6,7,8 1000` **在跑**（任务 `bc250sjw5`）：换 hard 带成员会让 `sigOf` 的 `roster=27#…` 与 `roster=13#…` 两截都过期 ⇒ D227④ 要红，必须重测后同步 `tools/diff-ladder-claims.mjs` 的 `sig/d/se/sep/source`；`roster=14#…`（sparring=soft 带）不该变。
  4. 待跑：`build-pool-bundle --split` → 把孤儿分片 `js/pool-packs/V2-COMBO2P-ARM-PPO.js` 按 §24 挪仓外 → `rebuild-map` + 页内自检 → `pool-add --refresh --dry` 全池 → `check-canonical-seat` → `pool-add --audit` → 全池牌面距离（最小 JSD、`<0.02`/`<0.05` 对数） → §155 载体与闭环票现算 → `probe-place` 四格 → 版本 v2.3.32/epirus277（README、CHANGELOG、index.html、`pages.yml --ver=` 四方同步）→ 定向门禁 → 提交推送。
- 发现 P0-B 清单仍漏一宗：四张 canonical/ML2 人席表没有规则指纹列，旧读数无法自动识别 vintage；下一块先做只读清点，再决定按表头补列与刷新，不能边改读者边漏读者。

## 四、NEXT（按序，预算 7.5h；每项完成后更新本文件并提交推送）

**06:0x 逐条状态（读本节先看这里；下面的原文保留作过程留痕，不再逐条划掉）**：

| 条目 | 状态 | 依据 |
|---|---|---|
| P0-A 2P 分母代次 | **完成** | `pool-2p-dist` 落 `poolSig` ‖ `p2-baselines` 缺列/失配 exit 2 ‖ D234⑮c 带正对照 ‖ 现读 `poolN=25 games=80 poolSig=499d5d0a1664` |
| P0-B 读数刷新账 | **完成** | 两张 canonical 人席表带 `rulesFingerprint/poolSig/games` ‖ `check-canonical-seat` 25×1 ‖ `docs/RULES-NP.md` 刷新账补上"换成员"这一类触发 |
| P1-A `mine` 只读分诊 | **前提过期，不立项** | 十项目标靠库件 `V2-MINE-ARM-PPO` 补回（05:1x）。要验的旧条件 `alive<=3 ‖ protoIncoming===0` 早在 12-19 就被 `training/proto2/mine-shape-lib.mjs` 改成窗口账，且 `--minePen` 缺省 0 ⇒ 默认装配不罚；`js/` 侧零命中 `protoIncoming`。要重开必须先点名 `--minePen>0` 并验**新**窗口账（FINDING 第九节） |
| P1-B 替换候选短名单 | **未做** | 顶 `TAR9W64-FIX` 的异血统 hard 候选没找；最紧跨带对 `COMBO5K ↔ V2-E3B` 只做了贴线复量 |
| P2 线 A 条件化 holo | **判负关闭** | 7 枚真池复筛全负且无合格母本（`METHODOLOGY`/FINDING 二节） |
| P2 线 B 跨血统 hard | **按停止线止** | 便宜筛 4 枚全不过 ⇒ 不叠 seed、不转训练；产物见 `docs/artifacts` |
| P3 入池与收口 | **以另一种形态完成** | 本班没有新训练产物够格入池，池 27→24→25 全走完整链；`v2.3.33 / epirus278` 已推 |
| P4 下一班入口 | **有效** | 见 `HANDOFF-2026-12-20-seat-vintage-closeout.md` §三（第 1 件已于 05:5x 量清并给出不改的建议） |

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

### P4：本班之后的入口（12-20 03:5x 记，交给下一班）

- ~~**P0 = 补一枚 `mine` 载体**~~ **已在本班 05:1x 用库件补上**：`V2-MINE-ARM-PPO`（`wid 15898114cdb752b0`，soft）入池 ⇒ 池 25 枚 ‖ `mine 5/25` 达标 ‖ 十项目标全达标。挑它的不是普查票而是 `tools/card-usage.mjs --games=60` 的卡影像——`V2-MINE-CLEAN` / `MINE-H5-P4` 名字带雷却一枚都不埋（详见 FINDING 第七节）。**这条方法要记住：稀缺维度的票可以先用一把便宜的行为尺验，再决定要不要动整条入池链。**
- 下一班若要继续推进多样性：`V2-MINE-ARM-PPO` 的最近邻 `0.0450` 低于池中位 `0.0618`（不落近重复档但算收窄），可作为下一个换血位的参照；而 `V2-CMINE-ARM6-PPO`（`mine 1%`、三关全过）是现成的备选。
- **观察名单（不必立刻动，但下次换 hard 成员前先复量）**：`COMBO5K-MULTI-PPO` 在 `long·全程刷反弹` 两批都是 **26.5%**，而 hard 带内留一均值约 7.6% ⇒ 带内差约 **+18.9pt**，贴在 20pt 线下沿 1.1pt；它同时是池内最紧那对（`↔ V2-E3B-F60-PPO` JSD `0.0265`）的一端。只要再有一枚 hard 成员变好，它就会被挤出线。
- **要裁的只剩一件**（属于"改在册判据"，夜班不动）：图壳不变量只检查"自己声称过线"的点，`ok=0` 的历史成员因此被豁免——这条不对称是否保留。
- 已在本班补掉的一件（原列在此处，现记完成）：`pool-2p-dist` 的分布表**已带 `poolSig` 列**（与 canonical 人席表同一个 `poolSeatSignature`），`loadPool2P` 缺列/多值/不等一律 exit 2，D234⑮c 加了"改坏 poolSig 必须被拒"的正对照——同规模一进一退不改指纹也不改枚数，过去只比 `poolN` 抓不到。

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

交班账见 [`HANDOFF-2026-12-20-seat-vintage-closeout.md`](HANDOFF-2026-12-20-seat-vintage-closeout.md)（状态、下一班四件事、量具与证据位置、方法账）。
