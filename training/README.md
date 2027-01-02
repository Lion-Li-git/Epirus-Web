# training/ —— 训练侧独立子仓

> 改训练侧的东西**先读这一页**。产品侧不跑训练门禁；本目录自成一体。
> v7 训练线已于 2026-11-19 **整体退役**（train-3p/train-best/train-fast/server 训练服务全删）——它的知识经
> `supfit-gd --teacher=pack:<v7包>` 跨线蒸馏平移进 2.0。现在全仓只有一条训练产线：**2.0（obs6 · S1o · v:92）**。

## 〇、30 秒决策表：我要训练，用哪个入口？

| 你要做什么 | 用哪个 | 别用哪个 |
|---|---|---|
| **统一 2.0 训练总入口**（一键分发下述各路 / 自检） | `node training/train.mjs --mode=pg\|ppo\|supfit\|fuse\|selftest` | 直接传 env 旋钮给 2.0 产线（改走 `--flag`） |
| **2.0 (obs6) 包的并行 PPO 强化/稀缺保真训练** | `proto2/ppo-train.mjs`（Clip-PPO + GAE + MLP Critic + 稀缺 Anchor Buffer + 自对局/强池混合 + `--workers=8`） | ❌ 多线程下勿改动逐局种子协议 |
| **2.0 (obs6) 包的强化/塑形后训练** | `proto2/pg-train.mjs`（REINFORCE + `--shapeKey` 事件塑形 + `--klW/--klTilt` 键频锚 + `--segEvery` 多节点） | ❌ klTilt 抬不起**零覆盖键**（放大起点分布，3×0=0）——零覆盖键走蒸馏 |
| **2.0 (obs6) 无损拓宽候选头 (`hid2` 24→64)** | `proto2/widen-pack.mjs`（Net2WiderNet 函数保持 + `--freezeBaseCand=24` 分离微调） | — |
| **2.0 包的教师蒸馏 / DAgger / 多教师** | `proto2/supfit-gd.mjs`（`--teacher=toolkit\|chain\|v7mix\|beadSpend\|noCurse\|pack:<任意包>\|packNoCurse:<包>\|packBeadSpend:<包>\|packGrabFs:<包>` + `--teacher2/3/4` 键道轮替 + `--winOnly` 胜局语境；EQ-S4/TZ2C/DIV/night2 系全出自它） | ❌ 从融合/插值产物出发时教师必须 ⊇ 两父系键道（METHODOLOGY §148.6） |
| 浏览器页面本地 SSE 训练服务 | `node training/server/train-server.mjs`（或双击 `training/start-train-server.cmd`） | 启动后把控制台打印的随机令牌填入训练页；启动/停止只接受带令牌的 POST |
| 融合两枚同形状包 | `tools/pack-fuse.mjs`（--a --b --t --out；产物只当教师/候选） | ❌ 融合产物不能当自由巩固起点（单教师巩固 = 洗掉融合） |
| 旋钮改了/加了 | `node training/knobs.mjs` 重生成册（**--check 供 CI**） | — |
| 判断产物血统（30 秒） | 本页 §六 验尸脚本 | — |

## 一、训练核心机制（2.0 精确梯度 vs 旧 v7 变异进化）

早期的 v7 线采用「小 MLP + 种群 + 高斯变异 `mutatePolicy` + 交叉 `crossover` + 淘汰赛 / CEM」的无梯度黑盒神经演化；而当前唯一的 2.0 产线（`obs6 · S1o · v:92`）已经**彻底取消了群体、变异和交叉**，全线改用**单粒子解析反向传播 + Adam 梯度更新**：

| 维度 | 旧 v7 时期（已退役） | 当前 2.0 产线（在用） |
|---|---|---|
| **优化方式** | 群体无梯度进化：每代评估整个种群，每局约 26 手压成 1 个带噪声标量分，按排名做高斯变异与基因交叉 | **单粒子精确梯度（Adam）**：每一步对局或样本的每个决策节点都算解析梯度（`tapeForward` → `dLogPi`/`dLogKeyP` → `tapeBackward`） |
| **退场原因** | 网络扩到 `16561` 维后，整局标量适应度方差太大（同代相关仅约 `0.41`），盲目随机变异几乎退化成抽签 | 全网由线性层 + ReLU + RMSNorm/Attention + 两级 Softmax 构成，解析导数信噪比高出数量级 |
| **防漂与多样性靠什么** | 靠种群、精英保留、`sigma` 衰减与随机注入新个体 | 靠**多教师蒸馏 + DAgger** 注入技能，**批级 KL 锚**锁住键频不塌缩，**分段快照 `--segEvery`** + **探针回滚**选节点 |

### 1. 网络前向结构（`proto2/arch2.mjs` · `obs6`）

1. **席位集合与注意力（人数无关）**：己方全局/私有/3 回合记忆特征走 `selfEnc`；场上每名存活玩家走同一套 `seatEnc` → 2 头自注意力（`attnQ/K/V/O` + `RMSNorm` + `rff1/2` 残差前馈）→ 对我方做交叉注意力（`xattnQ/K/V`）并与对手 `oppMax` 池化拼接过 `ctx` 得到局面隐状态 `hctx`。
2. **候选动作编码与交互打分**：每个合法候选过 `actEnc`，与 `hctx` 及双目标席位编码 `(te1, te2)` 拼接过 `cand` + `policyHead`；再叠加 `skillHead`（技能全局偏置）与 `tBilin`（动作 × 目标双线性项；可选 `modeBias` 分桌形模式偏置、`tacBias` 技能 × 6 维规则上下文交互偏置）。
3. **两级 Softmax 输出**：先按决策键 `DK(cand)`（`keySplit=1` 时把 `蓄能#elec` 与 `蓄能#boom` 拆成独立决策键）取组内最大 logit 做技能层 softmax，再在键内做候选层 softmax。

### 2. 三条训练通路（均在单粒子上做，不做交叉变异）

1. **教师蒸馏 + DAgger（`proto2/supfit-gd.mjs`，`--mode=supfit|distill`）—— 注入新技能与纠正零覆盖键**
   - **采样**：在 `arena2` 桌面上收集 `(状态, 合法候选, 教师动作)`，支持 `--shapeBal=1` 按桌形均摊配额、`--arenaShapes=2:multi@2,...` 只改训练环逐格权重（评测菜单不增格）、`--winOnly=1|2` 仅采胜/败局语境、`--classPow/--classCap` 压低稀有类过拟合，以及 `closeCurseStorm` 标签闭环兜底。
   - **2026-12-04 默认 2P 配额**：`arena2.SHAPES` 已把 `2:multi` 权重设为 3（训练环 13 槽，2P 合计 5/13）；评测/冻结仍是每格一次。依据 E2（JN-DR-w64 + 2P 配额）2P 考卷 20/20 全过、2P 阶梯 hard 1.1–1.5%、5P 59.5%。以后开多人训练不需要再手写 2P@3；要单变量实验才显式覆盖 `--arenaShapes`。
   - **多教师轮替**：支持 `--teacher` 搭配 `--teacher2/3/4`（按比例、指定技能键或桌形切教师，可以是内置脚本专精如 `toolkit`/`cannon`/`detonate`，条件教师 `beadSpend`（持电珠优先开炮，否则回落 proto）或 `noCurse`（toolkit 轨迹剔除诅咒）；`packNoCurse` 保留原包轨迹，只在原包选诅咒时改选可执行的非诅咒候选中的最佳动作（过滤后仅剩一张时直选）；`packBeadSpend` 同样保留原包轨迹，只在持电珠时改选实际耗电珠的可执行电磁炮（`railgun`，`cannon` 不耗电珠）；可用 `--condWeight=<m>` 放大条件覆写样本权重；两者也可以是任意 `pack:<v7或2.0包>`）；`--shapeTeachers=2:multi=pack:<强包>;5:long=...` 可直接按 `(人数, 模式)` 派专科教师，防止单教师洗塌基础攻防。

   - **包派条件教师四件（11-30 夜 · 12-01 夜补全）**：`pack:<包>` = 保留原包轨迹（内含 `closeCurseStorm` 贴爆纠偏，但那一类纠偏**不计入覆写统计**）；`packNoCurse:<包>` = 只在原包选诅咒时改选**可执行**的非诅咒候选（过滤后只剩一张时直选）；`packBeadSpend:<包>` = 只在持电珠时改选可执行的电磁炮；`packGrabFs:<包>` = 只在「自己贴出的符咒还活着 ∧ 天火可执行 ∧ 原包没选它」时改选天火。后三件的覆写都进 `teacherConditionalStats`，并受 `--condWeight` 加权。
     **⚠ 用之前先数覆写的绝对枚数**：幕面本来就稀时（`TM-S5-a40` 自访里天火只占 0.2–0.3% 的决策）加权再大也教不动，`--teacher2keys` 还会把第二教师饿死——机制与四档剂量账见 [METHODOLOGY §153](../METHODOLOGY.md)。
   - **窗口掩码蒸馏（2027-01-01 通宵班 · 路线 B）**：`--winKeys=<键,...>` + 可选 `--winAnchorW=<0..1>`。只有「教师标签键 ∈ winKeys 且该键的引擎口径窗口成立」的组走教师交叉熵（窗口谓词单一真源 `WIN_PREDS`，已登记 `laserEye`/`cannon`/`firestorm`/`purify`/`railgun`/`mine`，逐条对照 `js/core/state.js rawCost`）；窗口外不对新教师反传，`--winAnchorW>0` 时改为对冻结母本 `up` 的 KL 锚；窗口 CE 与窗口外 KL 锚**两路分别归一**（CE 按窗口组权重均值=1、锚按锚组均值×`winAnchorW`；混同一分母会把 CE 压死，600 组初测窗口内一致仍是 0%）。缺省（不给 `--winKeys`）路径逐位不变（同 seed 参数段 md5 已验）。

   - **seed 契约**：显式 `--seed=N` 同时改变采集 LCG 与局 salt，sidecar 记 `collectionSeed/collectionSalt`；不传时仍走历史 `20261030/4242`，旧配方权重不变。
   - **DAgger（`--dagger=R`）**：第 0 轮只采教师自访轨迹；后续每轮改由**当前学生自己走出来的局面**请教师重标并入训练集再训，消除上线后走偏到陌生局面的协变量漂移。
   - **梯度更新**：对 `--objective=cand`（推荐）精确最大化 `log π(教师候选)`（`dLogPi` + `tapeBackward` + Adam，可选 `seatDrop` 与 `onlySeg`（单段或逗号分隔多段并集））。
2. **策略梯度 REINFORCE + 行为塑形 + 键频锚（`proto2/pg-train.mjs`，`--mode=pg`）—— 实战强度拔高**
   - **采样对手池（`--arenaPool`）**：用当前模型以 `--temp`（默认 `0.5`）在 `arena2` 打 `batch` 局；不传时默认为全脚本池 `buildPoolSeeded`。`--arenaPool=names:pack:...,aggro,...` 可摆真包与关键脚本；`human:rule` / `human:legacy` 复用 `tools/human-pool.mjs` 的人席原型，可把训练对手设为脚本替身，用于直接检验对脚本席的强度。
   - **回报与优势**：决策点累积回报 `G_t = 终局 scoreNet + 事后事件塑形`（常驻 `lamC`/`lamF`，以及可选 `lamExp` 废珠罚、`penDeadElec` 死电罚、`--shapeKey=key:w` 正/负塑形如孤儿贴符罚分），减去批均值 `mean` 或闭式岭回归 `ridge` 状态基线，按批内 `G` 标准差标准化得到优势 `A`。
   - **梯度 + KL 锚**：主梯度为 `A · dLogPi`；若开 `--klW > 0`，每步叠加对冻结起点键分布的交叉熵拉力（`dLogKeyP`，mode-covering），配合 `--klTilt/--klTiltMul` 拉抬弱键，并自动在 KL 目标里剔除负塑形键。
   - **防漂**：内置 `--segEvery` 定时落盘多节点快照（供后筛）与未见 seed 探针回滚闸（`--probe`）。
3. **同形状权重线性融合（`tools/pack-fuse.mjs`，`--mode=fuse`）**
   - 对同盆地/同维度的两枚包按 `t·A + (1−t)·B` 对 `.a` 数组线性混合；通常只作为再蒸馏起点或教师，不代替梯度训练。

## 二、训练器清单

### 产线（2.0 · obs6 · S1o 容器 v:92）

| 入口 | 机制 | 产物作证 |
|---|---|---|
| `proto2/ppo-train.mjs` + `ppo-worker.mjs` | 并行 PPO（Clipped Surrogate + 折扣 GAE + 仅训练期 MLP Critic + 稀缺状态 Anchor Buffer + 自对局/强池混合，`--workers=8`）。**入口三道闸**（`ppo-train` 侧）+ 第四道在 `widen-pack`（`requireLiveWidth`，见下一行）：`requireWidened`（起点 `hid2<64` 默认拒绝，`--allowLegacyWidth=1` 只作研究）‖ `requirePayoff`① 给了 `--unlock` 就必须同时给剂量 `--unlockProb>0` 与归因 `--payoffW>0`/`--shapeKey`，否则 exit 2 ‖ `requirePayoff`② **起点是在册池成员就必须带 `--payoffW>0`**（12-05 加：C1 同 seed 裸对照把母本自己的 `proto` 12 格洗成 0 格；按 `wid` 认人，`widen-pack` 的扩容副本靠产物 META 的 `hotstartFrom` 也认得）——`--allowNoPayoff=1` 一律只放行"研究、禁入池"；依据与实测见 `net-banner.mjs` 注释与 `CHANGELOG.md` v2.2.7 第六批 | `BENCH-PGDR-ppo` / `BENCH-LES2-ppo`（见 `docs/research/REPORT-2026-12-01-ppo-and-network-upgrade.md`）；`.bak.meta.json` 现带 `arenaShapesResolved`/`arenaShare`（实际桌形占比）与 `loop.shapeHits`/`loop.keyCounts`（塑形与牌面出手的真实命中数）⇒ **臂的配置与归因可只读产物复核**，入口闸的三条规则（宽度 / 解锁 / 在册成员）+ `widen-pack` 的第四道（死容量）由 `selftest2` T20 钉住（**17 个已知答案输入 + 3 条接线钉**） |
| `proto2/widen-pack.mjs` | 函数保持型 Net2WiderNet（`cand` 隐藏宽度 `hid2` 无损扩至 64，初始 logits 逐位相同，`--freezeBaseCand` 冻结底座通道）。⚠ **必须用默认 `--noise=0.05`**：`--noise=0` 时新增行的入边与出边两头全 0 ⇒ 梯度恒 0 ⇒ **死容量**（12-05 实锤：该副本训 6000 局后 3132/3132 个新增参数不动，与同 seed 的 24 宽臂逐字同分）——已被 `requireLiveWidth` 拦住，纯测量副本要显式 `--allowDeadWidth=1`；产物 META 与尾部读数带 `liveNewRows`/`deadWidth` | `LE-S2-w64` / `PG-DR-w64` ‖ 活容量对照见 `docs/research/FINDING-2026-12-05-game-breadth-and-coverage.md` §七之九 |
| `proto2/make-canon-init.mjs` | **规范形状的随机起点**产出器（`v:92 / obs6 / modeBias / hid2=64` = 19,681 参数，LCG 按 `--seed` 取列向量）——要新血统只能从这里开新根（METHODOLOGY §159：高地同血统再练只出近重复）。12-18 夜班从 `scratch/make-canon-init.mjs` 提进产线。必填 `--out=` 与 `--seed=`（种子就是这枚的身份，不给就 exit 2），目标已存在要 `--force`。⚠ 这里的 `cfg` 与规范主线口径绑定，**改 `cfg` = 换考卷**（§8 新尺新列族），不许悄悄换个形状当"新血统" | 包内 META 记 `ts/arm/seed/note`，stdout 印 `wid`；在册第一根 `CANON-RAND-s2`（`wid 82384de2bdcb59df`）用 `--seed=1001` 逐位复现（12-18 实测） |
| `proto2/pg-train.mjs` | REINFORCE + 行为塑形常驻（λc 充能链 / λf 电磁炮 / `--shapeKey=key:weight` 任意卡塑形）+ `--klW/--klTilt/--klTiltMul` 批级键频锚（mode-covering，不依赖键被采样）+ `--segEvery` 多节点快照防漂移 | 11-14 obs6-coldstart 系、DIV 系的 PG 腿 |
| `proto2/supfit-gd.mjs` | 教师蒸馏精确梯度版（Adam+反传）；教师 = `toolkit`（杂货铺本体：聚能环 3 珠链/避雷针/大雷三层选靶/贴贴渐进/过载炮 phase/断环）｜`chain`｜`v7mix`｜`pack:<任意 2.0/v7 包>`（**v7 包当教师 = 跨线蒸馏，v7 退役后知识平移的唯一通道**）｜内部键道教师全表见 `buildTeacherPick`：`cannon`（过载炮专职，toolkit 的 cannon phase 只 2/6600 ⇒ 专职教师才是正解）/`transfer`/`antiReflect`/`breakAll`/`ration6(t)`/`oracleDef`｜`--teacher2/3/4` 键道轮替（双教师轮替治蒸馏窄化：S3 五阻断 → S6 一阻断）；`--objective=key\|cand`（珠种/目标要 cand）；`--dagger` DAgger 轮；`--winOnly=1|2` 胜局/败局语境蒸馏（**语境集中器：两向都锐化**——镜像对照已否方向性假说，机制与规矩见 METHODOLOGY §149） | EQ-S4 系（recipe：lr 4e-4/steps 180/groups 3300/objective=cand/dagger=1/classPow=0.35/shapeBal=1）、TZ2C 链、night2-S 系 |
| `proto2/pg-lib.mjs` / `arena2.mjs` / `roster-lib.mjs` / `chain-lib.mjs` / `skill-mastery.mjs` | 上两台的共用库（tape 反传 / 对手表 / 桌形 / 链教师 / 预示式代理）——单一来源，不许抄第二份 | — |
| `tools/pack-fuse.mjs` | 同形状包权重线性融合（产物 META 记 fusedFrom/ratio）；**只当教师/候选**，当起点要双父系教师（§148.6） | fuse-S3S1 系 |
| `proto2/game-availability.mjs` | **对局内可得性**尺（只读，12-05 新列族 `gk*`/`av_*`）：整池 × 单包 × **逐局**数非ジ出手，出 `gkMed`（每局种类中位）/`av_<key>`（这一手出现在多少比例的桌面上）+ 每格胜率；桌形/局号与 `arena2` 冻结桌同批，三条自证（同批对账 / verifyWired / 重跑逐字同） | `docs/research/evidence-2026-12-05-game-breadth/`（基线：每局中位 **4** vs 并集中位 **14** = 3.5×） |

**PPO 侧旗标册（`proto2/ppo-train.mjs` · 全部 opt-in · 默认值下逐位不变）**

- `--wastePen=<0…>`（12-06 白班加，随 v2.2.14 出厂）：给"空转出牌"记一笔显式负塑形——`armor`/`proto`/`transfer`/`laserEye`/`miniT`/`mine`/`firestorm`（含空爆）/`taunt`/`tank`/过载 `cannon` 只有在**真打出收益或免伤**时才免罚（`ppo-worker.mjs` 的 `payHit` 账），过载炮按 `0.65×`。剂量账与坑：`0.20–0.30` 会打穿 `G4[multi] 珠爆发`（三臂复现，`HANDOFF-2026-12-06-night-qoder.md` §二B-1），安全区是 `0.10–0.15` 配 `--anchorKlW=0.06–0.08` 与**已过 G4 的母本**。
- `--poolOppPreset=legacy|current`（12-07 加，12-20 修正 `current` 为动态读取，12-31 同步本说明）：`--poolOppFrac>0` 时的默认真包对手预设。`current`（默认）= `loadCurrentPoolOpps()` **动态读取 `champion-map/data/page/pool-members.tsv` 里的 `hard` 带成员路径**（随现役池表自动更新，只取 `hard` 不含 `soft`）；`legacy` = 12-06 之前的 h24 七枚（`PG-DR`/`FS-DR`/`FS2-LE26`/`PG-CN`/`PROTO-H2`/`RD-PG`/`DR-R3E`），只用于历史臂复现。`--poolOppPaths` 仍优先于 preset。
- `--pfspTeamFrac=<0…1>`（12-06 夜班加，本笔）：`n>2` 时按该概率把**全部脚本对手席**填成同一个 PFSP 抽中的脚本。为什么要它：PFSP 分支是**逐席独立抽样**，而 `arena2.stratified` 的齐刷桌（`predN`）只接在非 `pfspOn` 那条 `else` 里 ⇒ 开了 PFSP 就永远练不到 G4/人席考卷那种 4 席同脚本（4×`reflectspam` / 4×`beadburst` / 4×`gunfocus`，全在 38 项 `pfspBank` 里）——这正是 12-06 一批"2P 96–98% 却被人席否决"的结构性根因。批次日志印 `齐刷桌 k/局数` 自证真被触发：`0.25` 在 `[n2 33.3% n5 66.7%]` 的 240 局里出 **42** 局（≈ 160×0.25，剂量对得上）。
- **默认路径不变性（AGENTS §17 的"同 seed 双跑"）已实测**：改动前同一命令两跑同 `wid=bc3858ab6f4e8370`（先证这台尺有牙），改动后"不加旗标"与"`--pfspTeamFrac=0`"各跑一仍是 `bc3858ab6f4e8370`，只有 `0.25` 变成别的 wid ⇒ 既没漂也有牙。原始日志 `scratch/ftbase1.log` ‖ `scratch/ftbase2.log` ‖ `scratch/ft[abc].log`。

- **适用面（12-07 夜跑了 4 粒起点，别再当通用补丁）**：
  修好 `只枪压制`（`E3b` 人席 38.0 → 4.0 ‖ G4 long 只枪 30.7 → 4.0，剂量 0.15/0.3/0.6 一路单调）；
  人席总洞也在两粒起点上收窄（`V2-COMBO5K-COND` 最大格 17.5 → **10.0**，其 `long` 刷反弹 17.5 → 10.0）；
  但**同一格不是每粒起点都吃**：`V2-PGCN-P2` 的 `multi` 刷反弹 68.5 → **79.5 反而变差**（同枚 `long` 68.5 → 63.5）；
  修不动 `G4[multi] 珠爆发`（armor 线 73.0 → 70.7 平 ‖ `E3b` 线 37.7 → 56.7 **反而变差**）；
  **对考卷的"代价"撤回了**：A4 上 `V2-COMBO5K-COND` 的 `frac=0.3` 把 2P 从 97.88 打到 93.75（`breakdef` 22.5 ⇒ 过门=否），看着像旗标的锅；
  但 S 组把 seed 配对补齐后**没复现**——同一枚起点 `V2-COMBO5K-COND` 换 seed 1265：`frac=0` 97.63 ‖ `frac=0.3` **97.75（最差 80.0）都过门**。
  `PG-CN` 线两对更是**同向**：9302 `frac=0` 84.63 否 / `frac=0.3` 89.94 否 ‖ 9304 `frac=0` 93.69 是 / `frac=0.3` **97.44 是**
  ⇒ 四对配对读数里 3 正 1 负，那唯一一次负号在第二粒 seed 上消失 ⇒ **frac 对 2P 的影响 ≈ 0，真正主导考卷的是 seed（训练轨迹）**；
  但**结论仍然要求"用完重跑 2P 与 G4"**——因为同一枚起点换一粒 seed，2P 能从 84.63 摆到 97.44（比旗标效应大一个量级）。
  ⇒ 机制说法：它改的是**桌形分布**，收益按格子走（只枪吃、珠爆发与反弹墙不吃），不是"补上人席通病"；想同时补几格得动奖励面（`--wastePen` 那一类）。
  ⚠ 一条量具账：人席七格里 `全程刷反弹 / 攒钱+反弹(会玩) / 重火力+反弹` 其实是**同一把尺**——后两格在 `tools/audit-lib.mjs:55-66` 定义成"先按反弹、无牌才转别的"，反弹长期有牌时三格塌成同一个数 ⇒ 看见三格同值别当"三次独立复现"。
  逐臂数据 `docs/research/evidence-2026-12-05-nightprep/m3-teamfrac.tsv`（A4 反弹表）‖ `m6-pgroup.tsv`（P/P2 表）‖ S 组配对日志 `scratch/logs/night-s.log`。

### 本地服务与共用仪器（`server/`）

| 文件 | 消费方 / 用途 |
|---|---|
| `server/train-server.mjs` + `start-train-server.cmd` | 2.0 (obs6) 本地 HTTP/SSE 训练服务，供页面「🧪 训练场」tab 调度 `train.mjs --mode=ppo\|pg\|supfit` |
| `server/opp-pool.mjs` | 对手池单一来源（tools/exam-4n、eval-5p、analyze-regime-scan…） |
| `server/opp-champs.mjs` | 名字→包唯一入口（probe-diff-ladder、style-exam、gates） |
| `server/knob-guard.mjs` | 暗键检测（knobs.mjs、gates、table-census） |
| `server/shape-scorer.mjs` / `server/wall-cap.mjs` | 打分/墙帽（js/train/evo.js、np-parallel、gates） |

### 当前训练入口

- 日常训练：`ppo-train` / `pg-train` / `supfit-gd`，唯一合法产物形状为 `v:92 / S1o`。
- 历史 `v7` 线（原 `train-3p.mjs` / `econ-env.mjs` / `train-env.mjs`）：已于 2026-11-28 整体退役，按 `AGENTS.md §24` 迁往仓外隔离区 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-28\`（含 SHA 清单；`training/train.mjs` 已移除 `--mode=v7` 入口）。如需历史复算，请检出相应历史 commit。
- 页面「🧪 训练场」：`ppo` / `pg` / `supfit` 三模式，通过 `training/server/train-server.mjs` 提供本地控制台页（`/app/?token=...`）与 POST SSE 训练回写。
- **启动网络横幅（2026-11-30 复核更新）**：`pg-train` / `supfit-gd` 启动时打印 `输入 / 参数 / modeBias / tacBias / 规范架构`。规范训练主线恢复为 **`obs6`（`modeBias`，16,561 参数）**；`tacBias`（16,741 维）仅作角色条件可选实验尾段（兼容现役 `MT-TAC-B2K` 读取与训练），不再对 16,561 维 `obs6` 底座打印“非最新版”告警。`pg-train --tacBias=1` 可选零扩充尾段；`supfit-gd` 不新增尾段。

### 已隔离的一次性探针

2026-11-24 将 22 个零代码引用的一次性研究探针整体移到仓外隔离目录 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-24\training\proto2\zero-ref-probes\`，原相对路径与 SHA 清单保存在该目录的 `manifest.tsv`。历史研究读数仍引用原命令；需要恢复时按清单原路放回。

## 三、纪律：禁止训老网络（2026-11-19 用户裁定）

- **唯一合法产物形状 = `v:92 / S1o`**。判断一件产物在不在 2.0 线：`packed.v ≥ 92` 且 `arch==='S1o'`（验尸脚本见 §六）。
- 执法点：pg-train/supfit-gd 天然只认 v:92（`readPack2`+`assertObsArch`）；v7 训练线（唯一能产 v:7 的入口）已整体删除 ⇒ **训练侧已无 v7 生产者**。
- v7 时代的**知识**不删：`--teacher=pack:<v7包>` 跨线蒸馏把它平移进 2.0（A1/MS2c 载体 → S3/S4/S6 即此路）。

## 四、与产品面的边界（谁在哪，为什么）

| 资产 | 位置 | 理由 |
|---|---|---|
| 训练入口 / 蒸馏 / 旋钮册 | `training/` | 实际训练用；产品侧零依赖 |
| `js/core/*` 引擎 | `js/core/` | 产品 = 训练共用核；训练沙箱按文本装载同一份 |
| `js/train/policy.js / policy2.js` | `js/train/` | 包格式与前向——产品要读包出招，训练沙箱装载同一份（policy2 与 `training/proto2/arch2.mjs` 构成孪生账，不许合并） |
| `js/train/bots.js` | `js/train/` | 脚本 AI：产品对战对手 + 训练对手，同一份 |
| `js/train/evo.js` | `js/train/` | **混合体**：产品面（pickChampion 等，浏览器 bundle 加载）+ 训练引擎核（fitness/奖励 setter，Node 沙箱按文本装载）。物理拆分是已研究未执行的提案（共享闭包太深） |
| `js/train/trainer.js` | `js/train/` | 冠军存取 + quickEval + 训练 CSV 导出（产品接线；供对局区及 2.0「🧪 训练场」tab 调用） |
| `training/train.mjs` + `server/train-server.mjs` | `training/` | 2.0 统一 CLI 总入口与本地 SSE 训练服务（支持页面「🧪 训练场」在线启动 `ppo` / `pg` / `supfit`） |

## 五、门禁与 CI

- 产品 CI 跑 np 矩阵、spec 与浏览器三档；训练侧旋钮册和训练栈自检**不进 CI**（v2.1.63 删除 `training.yml`），本地按需跑 `node training/knobs.mjs --check` 与 `node training/train.mjs --selftest`。
- 旋钮册防腐烂：改了 env 读取 ⇒ `node training/knobs.mjs` 重生成册并随改动提交（**生成器就是 knobs.mjs 本身**）。改旗标/旋钮先看 AGENTS 铁律（同笔注解、加一删二、≤40）。
- 梯度训练启动门：`ppo-train` / `pg-train` / `supfit-gd` 对实际装载的上游参数自动执行 `selftest3`；红则只拒绝本次梯度开臂。冻结推理包的产品验收不消费这门；**池准入/池体检/池审计也不消费**（可训练性不是池资格，`pool-add` 不调用它，2026-12-21 用户裁定，见 AGENTS §32–33）。数值梯度使用 `ε=1e-5` 避开 `ulp(logπ)/ε` 舍入假红；键级导数跳过最大值并列的不可导点，其余格仍逐位对账。
- 训练侧手动自查：`node training/train.mjs --selftest`（涵盖 `selftest2` + `selftest3` + `browser-parity`）。

## 六、常用验尸（30 秒判断产物血统）

```bash
# 一件 .bak 是哪条线？
node -e "const vm=require('vm'),fs=require('fs');const sb={window:{}};sb.globalThis=sb;sb.console=console;vm.createContext(sb);for(const f of ['js/core/rules.js','js/core/state.js','js/core/resolve.js','js/core/play.js','js/train/bots.js','js/train/policy.js','js/train/policy2.js','js/train/evo.js'])vm.runInContext(fs.readFileSync(f,'utf8'),sb);vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),sb);const g=sb.window.EPIRUS_CHAMPION_3P||sb.window.EPIRUS_CHAMPION;console.log('v='+g.v,'arch='+(g.arch||'(v7壳)'),'params='+g.a.length);" -- <包路径>
# v≥92 + S1o = 2.0 线（唯一合法训练产物）
```

## 七、训练流程速查（2.0 产线）

```bash
# ① 行为塑形后训练（多技能包的主力路）：键频锚抬稀缺卡 + 事件塑形锁目标卡 + 多节点防漂
node training/train.mjs --mode=pg --up=docs/artifacts/obs6-coldstart/MX8-R6C-KL.bak \
  --games=6000 --batch=48 --lr=3e-4 --segEvery=1500 \
  --klW=0.05 --klTilt=tank,miniT,jinshield,taunt,rod,firestorm --klTiltMul=3 \
  --shapeKey=tank:0.25,miniT:0.15 --out=scratch/arms/<臂>.bak --tag=<臂>

# ② 教师蒸馏 / DAgger（跨线蒸馏：v7 包也能当教师；零覆盖键的正解）
node training/train.mjs --mode=supfit --upstream=docs/artifacts/obs6-coldstart/MX8-R6C-KL.bak \
  --teacher=toolkit --objective=cand --dagger=1 --lr=0.0004 --steps=180 --groups=3300 \
  --shapeBal=1 --classPow=0.35 --out=scratch/arms/<臂>.bak --tag=<臂>
#   窄化时换双教师轮替：--teacher=pack:<载体> --teacher2=toolkit --teacher2frac=0.5
#   要锐化不要广度时：--winOnly=1（METHODOLOGY §149）

# ③ 标准读数（A/B/C 三列同看）
node tools/exam4-triplet.mjs <包>                                          # A 轴
node tools/exam-4n.mjs 100 77000 <包> --exam=B --dose=page                 # B 轴（champ= 戳必带）
node tools/pool-skill-report.mjs --stage=1 --pack=<在池id>                  # 跨环境覆盖（观察层）
node tools/card-usage.mjs --packs=<包> --games=30 --mode=multi             # 目标卡镜像稳定性（long 分列）
```

旋钮怎么调：全部走 `EPIRUS_*`（ppo-train/pg-train/supfit-gd 用 `--flag`），逐键含义查 `TRAINING-KNOBS.md`；新旋钮必须带注解登记（AGENTS §1）。
**2.0 产线的 `--flag` 旋钮（该册不收 env 键，注解就写在这里与旗标自己的注释里）**：`--crossFireW=<w>`（2026-12-08）＝奖励"我这一手激光眼确实 void 掉防御之后，同回合他人打进该目标的伤害之和"（封顶 3），缺省 0 = 关；
为什么需要：实测把训练桌换成真桌阵容（集火密度 4%→32%）对学出来的东西**没有影响**（E1≈E1c），因为集火实现的价值在奖励里一分不给。同笔**退掉** `--forceBoom` / `--laserSeedBoom`（AGENTS §2 加一删二；两者只在训练日志生效、推理 0 次）。
- `--bagFix=0|1`（2026-12-13，缺省 0 兼容存量包；2026-12-20 起 `make-canon-init.mjs` 默认写 `bagFix: 1`）：修复 `obs6` `self.bag23`（`acts[1].e.key`）与 `railgun`/`laserEye` 的 `beadAfford`（按 `cost.elec`/`cost.boom` 判断，维度不变，仅带 `dims.bagFix=1` 的包启用）。注意：既有 `bagFix=0` 权重不得半途热切（2026-12-13 实测多人桌掉点），须从新冷启根或蒸馏链启用。
- `--placeW=<0..1>`（2026-12-13，缺省 0）：N 人局终局回报与名次分 `2*placeScore - 1` 线性混合（2P 净分逐位不变），缓解多人局 1st-only 稀疏信号。
- `--shapeNorm=0|1|bucket`（2026-12-13，缺省 `0`）：`bucket` 按 `(n, mode)` 分桶标准化优势（样本 `<8` 回落 `2P/N>2`），消除不同人数/模式间回报方差混叠。
- `--privCritic=0|1`（2026-12-13，缺省 0）：仅在训练期给 `MlpCritic` 拼接 12 维对手隐藏珠数/存活血量分布等特权特征（不进 Actor 与 `.bak`）。
- `--defCreditW=<w>` / `--zeroThreatDefPen=<w>`（2026-12-13，缺省 0）：对称奖励常规防牌成功挡/反/消诅咒（`defCreditW`），并惩罚 `oppMaxEp=0` 全无威胁时的空防（`zeroThreatDefPen`）。
- `--quietDefPen=<w>` / `--tauntRespondW=<w>` / `--tauntOppProb=<p>`（2027-01-02 Route A，缺省 0 逐位不变）：`quietDefPen` 惩罚可观威胁 `protoIncoming=0` 且未挡下任何攻击的纯防/反弹（直治 R2 静局空反弹，同时保留受压/实挡反伤，与 `defCreditW` 协同抬升条件换招率）；`tauntOppProb` 让训练对手在合法窗口向受训席施放【挑衅】造幕面，`tauntRespondW` 对可满足挑衅回合按 `tauntCheck` 合规奖/违约罚并附阈值封顶（`p<0.85`）的同目标攻击梯度引导。
- `--minePen=<w>`（2026-12-15 落地，2026-12-19 改窗口账，缺省 0）：己方已武装地雷自覆盖扣 `w`；过期只从埋设当回合起看 3 回合窗口，若窗口内没有可引爆的 incoming 攻击且当时 `alive>=4` 才扣 `0.75w`。小桌过期只记 `mineExpireNoArrival` / `mineExpireWithArrival`，不叠加惩罚（旧口径用上一回合 `protoIncoming` 快照，会把“威胁后来才到”和回报面本就为零的小桌误判成浪费）。实现收在 `proto2/mine-shape-lib.mjs`，`selftest2` T21 以已知事件夹具钉五种分支。
