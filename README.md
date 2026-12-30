# 拍手游戏 Epirus — 2–8 人 × 3/4/5 血 对战（网页）

依据国际拍手游戏规则制定协会的规则（[原仓库 Lion-LiHaoyi/Epirus](https://github.com/Lion-LiHaoyi/Epirus)，规则文档 v2.1.0）实现的网页版：2–8 人对局 + 可选的自训练冠军 AI。

> **当前版本：v2.4.43** · 人数 2–8 × 血量 3/4/5 两根独立轴 · 全人数共用同一套分级冠军池（现役 24 枚 `hard 12 / soft 12`，全 `v:92 / obs6 / S1o / hid2=64 / bagFix=1 / seqOutV2=1` ‖ 19,681 参数 ‖ 家族 `19/21/22`），另支持导入历史 `v7` 冠军包（`FEAT_S=213` ‖ 5689 参数，2–5 人）
> 规则见 [`docs/RULES-2P.md`](docs/RULES-2P.md) / [`docs/RULES-NP.md`](docs/RULES-NP.md)；版本历史与实验记录见 [`CHANGELOG.md`](CHANGELOG.md) 与 `docs/research/`。
> 池口径：现役 **24/24 枚全为 `invited=0`**（零特批、零阻断、零人席否决，`pool-add --audit bad=[]` 且 `invitedBlocked=0`）。

- **游戏部分零依赖、纯静态**：双击 `index.html` 即可游玩（推荐 Chrome / Edge），不需要安装、不需要联网。
- **在线版**：<https://lion-li-git.github.io/Epirus-Web/>（发布白名单 `index.html ‖ css/ ‖ js/ ‖ champion-map/`；`docs/` `tools/` `training/` 不发布）。在线只能对局与看冠军演化图；**「训练」需要另起本机 2.0 服务**。
- **训练部分可选**：通过统一 CLI 入口 `training/train.mjs` 或只用 Node 内置模块（`http` / `fs` / `child_process`）的本机 2.0 服务训练 `2.0 / obs6` 冠军 AI。
- 规则的玩家向说明在对局页第三个 tab「📖 规则说明」，由 `js/ui/rules-panel.js` 现读引擎常量渲染。

## 快速开始

1. 双击 `index.html`。默认「**3 人 · 3 血** + 普通难度」直接开打：点技能出招，所有席位同时行动，回合日志逐条结算；技能按钮按当前资源实时置灰（ジ/珠不足或条件不满足不可点）。
2. 想自训 2.0 AI：通过 `node training/train.mjs --mode=ppo|pg|supfit|fuse|selftest`（详见 [`training/README.md`](training/README.md)）；或在「🧪 训练场」tab 连接 `training/start-train-server.cmd` 发起本地 `2.0 / obs6` 训练并实时查看曲线。
3. 冠军策略可「导出 JSON」分享，也可在对局区或训练场「导入」`.bak`/JSON 冠军包。

> 本机包（`localStorage['epirus.champion.v3']` = 2P ‖ `['epirus.champion3p']` = 多人）**优先于冠军池**：当前桌对应的槽有手工载入的包时，整桌使用该包。清空本机包后，每席从冠军池抽取；内置 2P/3P 包作为单包入口。

## 功能

### 对局

- **人数与血量正交**：支持 2–8 人 × 3/4/5 血。4 血多一格生命；5 血长程拥有更长回合上限，并在第 100 回合进入终局收缩；标准/多人/4 血桌在第 45 回合进入收缩。30 张卡中 27 张全人数可用，双枪射手 / 镜面反射 / 全息屏障为多人专用，**当前存活人数 ≤2 时自动置灰**。导入的 `v7` 冠军包支持 2–5 人，6–8 人桌使用 2.0 冠军池。
- **难度三档**：**简单 · 陪练** ‖ **普通**（默认）‖ **困难 · 冠军**。档位表唯一来源是 `js/train/bots.js` 的 `DIFF_TIERS`，下拉由它生成，包含两个维度：
  ① **探索剂量**（`eps` / `epsK` / 前几回合斜坡，形状统一由 `tierEps` 决定）；
  ② **桌上是谁**：2–8 人统一从冠军池清单 `js/pool-manifest.js` 逐席抽取对应带位成员（允许同席型重复、不许整桌全同；装配与降级规则见 [`docs/POOL-CONTRACT.md`](docs/POOL-CONTRACT.md)）。HTTP 下只懒加载本局抽到的 N−1 枚分片（`js/pool-packs/<id>.js`，Pages 构建时生成）；本地双击 `file://` 回退整表 `js/bundled-champion-pool.js`。
- **脚本掺席与玩法**：简单档按**每个席位**的概率掺脚本（`p=0.35`；2P 不掺，3P / 4P 最多 1 席，5P 及以上最多 2 席；第一席 `st:mix`，第二席 `st:toolkit`）；普通档 5 人及以上 `p=0.1`、全桌最多 1 席（`st:toolkit`），**3 人桌关闭普通档脚本席**（2026-12-17 用户裁定：3P 只有 2 席 AI，1 席脚本影响过大；5P 不变）。推导仅在 `js/pool-draw.js` 的 `scriptSeats` 一处（`scriptMix.byN` 按总人数覆写）。另有一条独立玩法 **「脚本混桌」**（难度下拉里的 `玩法 · 脚本混桌`）：整桌 AI 席**各领一种不同套路**，套路池 = `EpirusBots.MIX_POOL` 的 5 只（节奏型 ‖ 憋大招 ‖ 全能型 ‖ 激进快攻 ‖ 人类路数），哪一席是哪只由本桌 `slotSalt` 决定，并在开局的状态行逐席标明。风格实现共 8 条（`EpirusBots.STYLES`），其中「杂货铺」带显式计划层、「人类路数」是量具那台人类替身（代理，不是真人）。
- **对局信息与辅助**：HP（含 0.5 血）、ジ、自己的电/爆能量珠、地雷/符咒/挑衅/梦魇/回魂等持续状态全部可见（**对手的蓄能珠只显示“持珠”，类型按规则隐藏**）；支持首局新手引导、Web Audio 合成音效、回合复盘回放与个人战报统计（个人分数 / 造成伤害 / 辅助次数 / 承受伤害 / 格挡 / 反弹，含合破激光眼均摊计算）；技能按钮悬停显示手势与说明；支持对局种子输入（留空随机，填数字可复现同一局）、每局一次「悔一步」与导出对局记录。
- **当前边界**：6–8 人已有**建局 + 池供 N–1 席 + 回合推进**的浏览器回归（`tools/smoke.mjs`；8 人那格是全员 HP 拉高后连点 3 次「ジ」键推进回合）——**8P 终局已有自动回归**（`tools/battle-test.mjs --players=8`，`.github/workflows/gates.yml` 的 browser 档）；6P/7P 终局也有自动回归（`tools/battle-test.mjs --players=6/7`，同属 `gates.yml` browser 档）；smoke 仍覆盖建局 + 回合推进；冠军池 **24 枚**（`hard 12 / soft 12`，`poolSig=c2f47ae5d30d`，全 `v:92 / obs6 / bagFix=1 / seqOutV2=1` ‖ `rulesFingerprint=7da4f9a6`；现役 `fam=22` 主力为 `KD-CAN4[hard]`（`cannon 2363@62.8% + dualGun 452@121.5%`，`holo=2`）/ `ECO-CL-S50[hard]`（`arR=81.4`，`holo=21`，`miniT/railgun/ring` 全保）/ `TN-PRO3[hard]`（`fx-pool1229a` 锚，`bigT/railgun/ring/tank/taunt` 全保）/ `P4C-HF6[hard]`（**第三轮洗涤 `holo 45→30→14`（`miniT 275@0.353` 反升为第 2 强票）**，`laserEye/ring/transfer/taunt` 五项全保，2P 97.50/61.25）/ `AR13F-H3-MT1[hard]`（`arR=43.5`，`bigT/cannon/mine/ring/tank/armor` 六项全保，`holo=2`）/ `CN-CS8-GS3[hard]`（**历史首枚 `30/30` 全卡包**）/ `FS-TR-BT2[hard]` / `BT-AR15-S30[hard]` / `SW-HP12-P1[hard]`（**`holo 19@+173.7%`**）/ `ARM-LES2-S60[hard]` / `MT-UP1[soft]`（**`soft:holo 1/1 OK`**，`holo 21@+78.6%`，`cannon 68.8% + railgun 100% + ring + tank`）/ `T1B2-CL4[soft]`（`holo 96→67`，**`railgun 20→25@100%`**，10/10 技全保）/ `MT-CM6-BT1[soft]`（`arR=41.6`，**`holo 6→3`、`bigT 4→10@80%`、`railgun 28→41@100%`**，天火闭环 `100%`）/ `FS-CS7-MT2[soft]` / `ARM-BEAM-V4[soft]` / `EH-F65[soft]`（12-31夜 t=0.65 融合现货替入，negHolo 17→11、soft:railgun 余量 6→7） / `MR-HL-R1[soft]` / `PU-LEW-CR17[soft]` / `ARM-Z0P38-V8[soft]`；`unified.tsv` **`arR` 中位 `hard 71.0`（最低 `40.7`）vs `soft 32.0`（梯差 `39.0pt`）**，`negHolo` 现账 **`243 → 213**（三夜换池 −6/−8/−16；12-30 计划底账 227 系漏计 FS-TR-BT2 等，按 HEAD 现算修正）；`fx-pool1229a` 覆盖 **`OK 55 / 缺口 6`**（`hard OK 26 / short 5`：`mine 1/3 | cannon 2/3 | miniT 2/3 | laserEye 2/3`；`soft OK 29 / short 1`，仅余 `soft:bigT 5/6`；`hard:railgun 6/6 OK` 与 `hard:transfer 3/3 OK` 全绿），全池 **24/24 为 `invited=0` 且入池 `seatKill=0`**，旧包带内均值漂移按 12-26 裁定不阻断）；`fx-pool1229a` 观察层与强度层（Stage 1 + Stage 2，13 脚本 + 5 真包 = **144 格/包**）均已 **24/24** 补齐（missing=0, stage2Missing=0）；`diff-ladder`（8 组 × 8 seed × 1000 局，`fx-pool1229a`，12-31 夜随 P4C-HF6 名册重跑）**全部 16 个相邻对正序分离且 ≥4.14σ**（`2P multi` `6.95±0.41 / 5.26±0.65`、`2P long` `6.5±0.62 / 6.76±0.84`、`3P multi` `2.35±0.57 / 10.07±0.48`、`3P long` `4.94±0.81 / 13.61±0.89`、`5P multi` `3.64±0.32 / 6.85±0.56`、`5P long` `6.01±0.64 / 10.55±0.5`、`8P multi` `2.83±0.56 / 3.71±0.37`、`8P long` `2.74±0.27 / 5.96±0.45`）；`pool-2p-dist`（20 格 × 24 枚）、`trends.html`（`1292` 行）与 `skill-report.html`（3 级同源 `有用/会用/全部`）已同步。

### 训练场

- **唯一产线 = 2.0 (`v:92 / obs6 / S1o`)**：统一由 `training/train.mjs` 调度 `proto2/ppo-train.mjs`（Clipped PPO + GAE + MLP Critic + AnchorBuf + `--ecoMix`/`--unlock`/`--payoffW` 跨环境多技能训练 + Net2WiderNet `hid2: 24→64` 无损扩容）、`proto2/pg-train.mjs`（REINFORCE + `--shapeKey` / `--klW`）、`proto2/supfit-gd.mjs`（DAgger 教师蒸馏与双教师键道轮替）及 `tools/pack-fuse.mjs`（同形状融合）。
- 浏览器「🧪 训练场」tab 对接本地 `training/server/train-server.mjs`（HTTP + SSE 实时进度与曲线绘制，支持 `ppo` / `pg` / `supfit` 三模式）；启动服务后把控制台打印的令牌填入训练页，完训包自动写入本机多人槽即时试打。
- 训练历史支持标准长表 CSV 导出、本机 2P 冠军基准快速评测与跨线导入/导出。

### 规则与结算机制

- **优先级与声明/结算区分**：管线按 `5 → 4 → 3 → 2 → 1 → 0` 逐层结算（大雷、攻击交锋、激光眼破防按层入口快照判定）；`地雷` 声明与武装在 `pri 3`、引爆结算在 `pri 0` 最末；`转移伤害` 声明在 `pri 3`、覆盖窗口 `3–1`；`镜面反射` 在 `pri 3` 声明，生效后完整按所复制技能的优先级与全部规则结算。
- **回合末统一判定死亡**：同回合内只要行动合法且未被小雷/大雷/反制/相抵无效化，不因中途先被击倒而作废出手；`净化`（`pri 1`）晚于 `天火`（`pri 3`）出伤，但清除持续状态带来的回血若使 `HP > 0` 可救回同回合致命伤。
- **蓄能珠时效**：蓄能获得的电/爆能量珠仅可供下一回合使用，该回合结束未用即清空；同回合重复蓄能只刷新不叠加。对手的珠种属于隐藏信息，实战脚本与 v7 特征只使用“持有珠”这一公开信息。
- **多发激光眼**：同回合对同一目标的多发激光眼同时结算，合计破除 min(发数, 层数) 层防御，余下每发造成 1 点光伤；破层辅助与光伤归因由全体施放者均分。
- **隐藏技能与多人机制**：2 人/多人隐藏技能（铁索连环 / 吸血鬼公爵 / 回魂 / 梦魇 / 反复横跳 / 聚光炮 / 合二为一）全部实现，淘汰后自动进入观战直至终局。

## 目录结构

每行只列路径与当前职责；细节见 [`docs/README.md`](docs/README.md) 与 `training/README.md`。

```
Epirus-Web/
├─ index.html                    ← 双击即玩（唯一入口；游戏部分零依赖、纯静态）
├─ css/style.css                 样式
├─ js/                           运行时代码（浏览器脚本，无构建步骤；冠军池分片由 Pages 构建时生成）
│   ├─ core/                     规则引擎（改这里须先改 docs/RULES-*.md）
│   │   ├─ rules.js                技能 / 分类 / 模式数据
│   │   ├─ state.js                状态结构与出招合法性（费用 / 禁用 / 条件；无贷款）
│   │   ├─ resolve.js              回合结算（优先级管线 / 镜面 / 防御矩阵 / 地雷 / 转移 / 隐藏技能）
│   │   └─ play.js                 对局驱动（自动对局 / 合法出招 / 兜底）
│   ├─ train/                    AI 与训练器
│   │   ├─ policy.js               v7 策略网络 + 状态特征（FEAT_S=213 ‖ 5689 参数）
│   │   ├─ policy2.js              2.0 网络（`v:92` ‖ arch `S1o` ‖ obs3b/obs4/obs5/obs6）解码与校验
│   │   ├─ evo.js                  对抗进化 + 在线推理与探索层（浏览器与 Node 沙箱共用）
│   │   ├─ bots.js                 脚本基准 AI 与难度阶梯（DIFF_TIERS 唯一来源）
│   │   └─ trainer.js              冠军存取（localStorage / 导入导出）+ 训练 CSV
│   ├─ ui/                       界面（ui / skill-tip / rules-panel / bead-choice / guide / sfx / replay）
│   ├─ champion-pack.js          冠军包读写协议（导入 / 导出 / 校验）
│   ├─ pool-draw.js              冠军池抽签与装配（byTier / compose / scriptSeats）
│   ├─ bundled-champion.js       2 人内置单包冠军（池失效时回退）
│   ├─ bundled-champion-3p.js    多人内置单包冠军（池失效时回退）
│   ├─ pool-manifest.js          冠军池清单（约 5KB；id/wid/tier/file，页面默认读它）
│   ├─ pool-loader.js            按本局席位懒加载分片；file:///分片失败时回退整表
│   ├─ pool-packs/               分片权重（构建产物，不进 git；Pages 构建时由 build-pool-bundle --split 生成）
│   └─ bundled-champion-pool.js  整表回退（file:// 与 tools/gates 用；真源 champion-map/data/page/pool-members.tsv）
├─ training/                     训练侧独立子仓（统一入口 / 本地服务 / 旋钮真源；产品侧零依赖）
│   ├─ train.mjs                   2.0 统一 CLI 总入口（--mode=ppo|pg|supfit|fuse|selftest）
│   ├─ knobs.mjs                   旋钮单一真源生成器（--check 校验册子新鲜度与暗键）
│   ├─ TRAINING-KNOBS.md           旋钮唯一配置真源手册
│   ├─ start-train-server.cmd      一键启动页面本地 2.0 训练服务
│   ├─ server/                     2.0 SSE 训练服务（train-server.mjs）+ 对手池/暗键守护等共用仪器
│   └─ proto2/                     2.0 网络与训练栈（ppo-train / widen-pack / pg-train / supfit-gd / arch2；arch2 与 js/train/policy2.js 为双胞胎）
├─ tools/                        量具与门禁
│   ├─ gate-all.mjs                五道门禁总入口（--auto 按 git status 选组 ‖ --np 全量认证）
│   ├─ np-test.mjs                 门禁 runner（门体按语义族位于 tools/gates/）
│   ├─ spec-run.mjs                核心规则单元测试 + 500 局 fuzz
│   ├─ smoke.mjs / battle-test.mjs / np-probe.mjs   CDP 真 Chrome 页面验证仪器
│   ├─ build-pool-bundle.mjs       把 pool-members.tsv 烘成整表 + `--split` 清单/分片（Pages 懒加载用）
│   ├─ exam-4n.mjs / eval-5p.mjs / eval-3p.mjs      A/B/C 与分桌考卷评测
│   ├─ promote-champion.mjs        入池/换包体检与写入工具
│   └─ score13.mjs / log-behavior.mjs               多维判语与真机对局统计
├─ champion-map/                 冠军演化图 / 谱系图（单页自包含可视化）
│   ├─ index.html                  ★ 产物（双击打开；由 viewer.mjs 烘焙，支持鼠标/触屏手势与紧凑折叠顶栏，不许手改）
│   ├─ trends.html                 ★ A/B/C 考卷趋势独立页
│   ├─ skill-report.html           ★ 池成员两级技能覆盖普查页（build-skill-page.mjs 烘焙）
│   ├─ viewer.mjs                  ★ 生成器与 105 项页内自检（tree / 1d / 3db / map）
│   ├─ rebuild-map.mjs             一键重算编译并烘焙 index.html
│   ├─ shot.mjs                    无头 Chrome 截图与自检跑手（--hash=... --dump）
│   ├─ data/                       数据模型真源（registry / batches / rulers / readings / projections / page/pool-members.tsv）
│   ├─ pipeline/                   build-view / rebuild-version-projections / build-trends / family-classifier / measure-point / add-point
│   └─ pool-members-2p.tsv         2P 训练对手名册
├─ tests/spec.html               规则自测网页入口（对应 tests/spec.js）
├─ docs/                         长期文档与研究归档（约定见 docs/README.md）
│   ├─ RULES-2P.md / RULES-NP.md     ★ 规则裁定正文（R1..R66 ‖ N1..N28）—— 改规则先改这里
│   ├─ POOL-CONTRACT.md              ★ 冠军池抽签与降级契约
│   ├─ METHODOLOGY.md                ★ 评测方法学与口径规范
│   ├─ GATE-SHIFTS.md                ★ 门禁分组表
│   ├─ MAP-PACK-INVENTORY.md         ★ 全图谱冠军包盘存与家族分布总表
│   ├─ TRAINING-RUN-LOG.md           ★ 训练参数固定台账（每臂超参 / 上游 / 读数流水）
│   └─ research/                     交接状态、发现记录与实验报告（如 LIVE-LINES.md、HANDOFF-2026-12-01-night.md）
├─ results/                      个人对局记录（不入仓）
└─ .github/workflows/            CI（gates.yml ‖ pages.yml）
```

## 规则裁定说明

原线下规则存在若干未写死的细节（判定概率、蓄能珠时效、避雷针均分、镜面执行、回合末死亡判定、净化顺序、天火条件等）。[`docs/RULES-2P.md`](docs/RULES-2P.md) 以 **R1–R70**、[`docs/RULES-NP.md`](docs/RULES-NP.md) 以 **N1–N28** 逐条裁定，引擎注释与之一一对应，`tests/spec.js` 与 `tools/gates/engine-rules.mjs` 负责守门。**改规则先改文档再改代码。**

## 自测与门禁

```bash
node tools/gate-all.mjs --group=ui   # 独立工作树：按改动面选择定向组
node tools/gate-all.mjs --np --full-reason="用户点名：<依据>"   # 整轮五道认证：开跑前必须过必要性确认
node tools/np-test.mjs --list-parts --json   # 列出全部门禁分区
node tools/np-test.mjs --only=D193           # 按名称子串复跑单条门
node tools/spec-run.mjs                      # 核心规则用例与 fuzz
node champion-map/shot.mjs "--hash=mode=map&check=1" --dump   # 演化页自检（可换 tree/1d/3db/3d/map）
node training/train.mjs --selftest             # 训练栈手动自查；pg/supfit 启动时会自动跑上游梯度预检
```

`--group=` / `--part=` / `--only=` 用于局部排查，输出会注明覆盖范围；CI 的 part 矩阵与聚合作业负责整轮判定。共享工作树按改动面手动选组。

**全量门禁不是默认确认仪式（2026-12-21）。** `np-test` 无筛选/`--group=engine`、`gate-all --np`、`gate-all --auto` 退到 engine 兜底、`gate-par` 无子集，都会在启动任何一道门前先拦住并打印三条必要性清单（用户明确点名 / 改的是门禁注册·路由·runner 面确需复核全部 / 发布认证）。只有任一条真的成立，才在同一命令写 `--full-reason="<成立的那一条 + 依据>"`；不写或太短 ⇒ exit 2，零门启动。定向绿不得写成“整轮全绿”；CI 本来就按 `--part` 矩阵跑，不受影响。

## 训练

### 入口（权威地图：[`training/README.md`](training/README.md)）

```bash
# ① 2.0 包的 Clipped PPO 强化（现役主力：多生态轮换 + 条件解锁 + 事件真实收益 + 多核并行）
node training/train.mjs --mode=ppo --up=docs/artifacts/PGW64-ECO3.bak --games=6000 --workers=8 --ecoMix=0.45 --unlock=proto,cannon,mine --unlockProb=0.15 --payoffW=0.32 --out=scratch/arms/<臂>.bak

# ② 2.0 包的 REINFORCE 塑形后训练（行为塑形 + 键频锚 + 多节点快照）
node training/train.mjs --mode=pg --up=docs/artifacts/PGW64-ECO3.bak --games=6000 --shapeKey=tank:0.25 --out=scratch/arms/<臂>.bak

# ③ 2.0 教师蒸馏 / DAgger（toolkit 多技能教师；pack:<v7/2.0包> = 跨线或跨代蒸馏）
node training/train.mjs --mode=supfit --upstream=docs/artifacts/PGW64-ECO3.bak --teacher=toolkit --objective=cand --dagger=1 --shapeBal=1 --lr=0.0004 --steps=180 --groups=3300 --out=scratch/arms/<臂>.bak

# ④ 同形状包权重融合（产物只当教师或复测起点）
node training/train.mjs --mode=fuse --a=<包A> --b=<包B> --t=0.5 --out=scratch/arms/<融合>.bak
```

- **唯一产线**：训练侧仅保留 `2.0 / obs6 / S1o` 产线；训练参数通过 CLI `--flag` 传入，`promote-champion` 家族环境变量以 [`training/TRAINING-KNOBS.md`](training/TRAINING-KNOBS.md) 为单一真源（可用 `node training/knobs.mjs --check` 校验）。
- **真实评测口径**：`js/core/play.js` 的 `autoGame` 中各方均基于行动前状态同时决策；任何非法或买不起的动作兜底为 ジ。

### 2.0 网络家族（`v:92`）

| 观测面 | 特征维 | 参数量 | 聚合方式 | 当前用途 |
|---|---:|---:|---|---|
| `v7` | 213 | 5689 | 4 槽 + 单标量头 | 导入包支持 2–5 人 |
| `obs3b` | 415 | 7993 | `h_self ‖ mean(对手) ‖ max(对手)` | 既有 2.0 冠军包 |
| `obs5` | 292 | 12393 | 1 层自注意力 + PMA 4 seed | 既有 2.0 冠军包，置换不变、支持 2–8 人 |
| `obs6` | 287 | 16561（标准）/ 19681（`hid2=64` 扩容） | 逐席 111（公开 104）+ 自状态 116（S=30）；3 席池化 + 交叉注意力 + 代 3 键层分组 | 当前训练与入池主力 |

浏览器推理侧 `js/train/policy2.js` 与训练侧 `training/proto2/arch2.mjs` 保持双胞胎同步，结构按段名检索；可通过 `node training/train.mjs --selftest` 验证逐位 logits 对齐。

### 选拔主尺（A / B / C）

- **A 轴**：脚本考卷，衡量对脚本组合的稳定压制能力；
- **B 轴**：24 锚联盟 Arena PL 对局，衡量对会还手的真实冠军策略的强度；
- **C 轴**：`C = (A + B) / 2`，覆盖 `2P / 3P / 5P / 8P` 与 `multi / long` 双桌形。

## 使用说明

- **导入包人数**：`v7` 冠军包支持 2–5 人；6–8 人桌使用 2.0 冠军池。
- **蓄能选珠**：2.0 网络直接为蓄电/蓄爆候选打分；脚本对手与未指定珠种的导入包由 `js/ui/bead-choice.js` 弹窗选择。
- **训练配置**：`pg-train` / `supfit-gd` 使用 CLI `--flag`；环境变量全集与读法状态见 [`training/TRAINING-KNOBS.md`](training/TRAINING-KNOBS.md)。
- **评测口径**：档位装配、单枚镜像与真机日志的分母和采样对象不同，读数并排使用。

## 免责声明

游戏规则（CC BY-NC-SA）版权归国际拍手游戏规则制定协会；本实现仅供学习交流，请遵守当地法律与游玩场合礼仪。
