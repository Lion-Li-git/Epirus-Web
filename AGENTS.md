# AGENTS.md —— 本仓 agent 工作铁律（2026-11-11 夜定稿）

> 对所有在本仓工作的 agent 生效。逐条都有事故编号或实测背书；与门禁冲突时以门禁为准，与本文件冲突时先改本文件再动手。

## 旋钮（训练侧配置）

1. **新增旋钮必须同笔带注解**：登记进 `training/knobs.mjs` 的 `ENTRIES` 所扫的在用入口（原 `train-3p.mjs` 的 `SELF_ENV_KEYS` 已随 v7 线退役，2026-11-19）——行尾 `//` 注解。当前 `node training/knobs.mjs --check` 只校验册子新鲜度与暗键，不自动收割或拦截无注解。能进 ECON/FIGHT/TRAIN 单一来源表的键不许另开直读。
2. **加一删二**：新增一根旋钮前，先找两根可删或可合并的。env 总数 KPI：**≤40**（2026-11-10 基线 245 → 2026-11-28 v7 整体迁出后降至 ≤40 达标）。
3. **禁错误吞咽与静默兜底**：缺关键配置必须 fail-fast（响亮 exit，exit 码不许被盖）。`\|\| 默认` 只许表达"旋钮契约的缺省值"，不许用来掩盖"该有而没有"。
4. **同一规则只许一份实现**。孪生账例外：`js/train/policy2.js` 与 `training/proto2/arch2.mjs` 是设计内双胞胎——不许合并，也不许只改一边。

## 结构（训练侧独立子仓）

5. 训练侧资产归 `training/`（README / 旋钮册 / recipes / 门禁 / 入口 / proto2 / server）。**产品侧不跑训练门禁**；`js/train/*` 是产品面（浏览器 bundle + 玩家 AI），训练实现不许搬回去。
6. 本仓是用户个人仓库，**不为历史对照保留兼容层**——替换就直接替换，删干净。唯一例外：**在跑的对照实验两侧不删**（删自己的对照组 = 实验作废）。

## 判定与实验

7. **判定必须 A/B/C 三列同看**（D-33 主尺 C=(A+B)/2）。只看 A = 考卷刷分（obs5 冠军链实测：A +0.29 而 B −0.27）；只看 B = 噪声。B 轴夹具随现役冠军滚动，读数行 `champ=` 戳必带，批量表必须落 champ 列——不同夹具的读数不许混进一张表。
8. **新尺 = 新列族**（§E597）：换考卷/换夹具/换剂量都换列名，同名列会让"这格是哪把尺"不可查。
9. **不跑整轮门禁**（`np-test` 无筛选 / `--group=engine`、`gate-all --np` 或 `--auto` 退到 engine、`gate-par` 无子集都是整轮）。先 `node tools/gate-all.mjs --auto --plan`，按改动面跑 `--auto` / `--group=` / `--part=` / `--only=`。**真的要点整轮时入口会先拦下并要求 `--full-reason="<成立的必要性 + 依据>"`**；只有三种：①用户明确点名；②改的是门禁注册/路由/runner 面且需复核全部；③发布/合并认证。`--auto` 判到 engine 兜底**不是**免检理由（2026-12-21 同日四轮全量事故）；无理由 exit 2、一条门都不起。定向绿不得写成“整轮全绿”。
10. **不可逆面先提案**（git rm 大目录、物理删代码、改在册夹具与锚），用户点头再动。

## 流程

11. **多班接力靠 docs/research/ 交接**：收工必留 HANDOFF/STATUS；配置陈述只许引用 `training/TRAINING-KNOBS.md`，不许在第二处复抄。
12. **后台任务靠自动通知**，不许前台 sleep 轮询；并行子代理最多 2 个。
13. **时间自觉**：每次开工/收工看真实时钟再排节奏（历史上把"六点"认成"九点"栽过）。
14. **README.md 只放最新现状，不放历史记录**：历史沿革、旧实验读数、已作废对照与阶段性结论一律放进 `CHANGELOG.md` 或 `docs/research/`；改 `README.md` 时顺手删干净旧账（包括「已知限制」里的历史快照），数值范围用 `–` 不用 `~`，防 GFM 误匹配成删除线。

## 晚班复盘（2026-11-19 夜新增 · 用户令「把经验教训做成规范」）

15. **开臂先查方法论账**：开新实验臂前先 grep `docs/METHODOLOGY.md` 相关节与 `docs/research/` 的 PROPOSAL/FINDING，臂计划里写明「这是不是已有结论」。**重证已有结论的臂不许跑**——本夜两次被抓：把「蒸馏成立」当新发现报（07:0x）、X2 重证 §148.6 前半。
16. **第一枚产物落盘就验血统**：新臂**第一枚**产物写盘后立即跑 `training/README.md` §五验尸一行（v/arch/params）——11-19 夜 19 臂全部掉进 v7 线（embedLegacy 静默投影），跑完 N 臂才被用户抓到。第一臂验一次，事故就止于 1 臂。
17. **管线手术声明「默认不变」必须同 seed 双跑证实**：改采集/训练管线并声称"默认路径逐位不变"时，同 seed 改动前后各跑一枚、wid 相等才算数；没跑就不许把这句话写进注释/文书（本夜 winOnly 手术先写后验，对照是事后补的）。
18. **方向性主张配镜像对照**：新机制旋钮的正反两向各跑一臂再下机制结论——X3（败局 only）半天就否掉了 X1 的「胜局语境特别好」假说（锐化主因是语境集中本身，METHODOLOGY §149）。
19. **破坏性删除与文档同笔清零**：删文件/退役线的**同一笔提交**里改完所有把它们当活物引用的文档；提交前 `grep` 已删文件名扫一遍文档树，残留引用同笔清零——本夜删除波之后 README 权威地图当晚仍把 train-3p/server 六件写成活线（AGENTS 本文件第 1 条当时也还指着 train-3p）。
20. **入池走完整链，门禁不当探测器**：新包入池标准链一次跑完：`promote --dry` → `measure-point --bake`（图节点）→ `pool-add` → `gate-all --auto`。拆半截跑 = 让 map 门红来当发现工具（本夜 pool-add 先行、measure-point 后补）。
21. **方向性指令先拆「已有 vs 新增」**：拿到"发散探索"类授权后，第一步列出方法论已有的机制清单、算力只投清单外的方向——不是把既有配方扫一遍变体（本夜前半宿把双教师轮替扫到 S9 才被点名）。
22. **手术类多笔编辑后立即 `node --check` + 落点 grep**：Edit 的 old_string 转录走样也可能报成功——本夜 shapeTeacherHits 一笔就是这样，靠语法检查与落点核对抓回。
23. **夜班不设「待裁」**：夜班授权即裁量权——裁量完**直接执行**、文书留痕（裁定内容+依据+时间）。「留给用户裁」「等点名」是白班词汇；夜班把决定做掉，用户醒来看到的是已完成的账，不是选择题（本夜 X2b promote 全过却停在"待裁"，被用户点名）。
24. **可以大胆清理，但所有删除一律挪到仓外而不是直接删**：清理旧权重、临时输出目录（含 `.gitignore` 里的未跟踪文件）或冗余代码时可以放手删，但**不得直接 `rmSync` / `Remove-Item` 物理抹除**——必须保留原相对路径**整体挪到仓外隔离目录**（例如 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-<日期>\`）或进回收站；清理 `docs/artifacts/` 与 `scratch/` 前必须先和 `champion-map/data/registry.tsv` 对账，在册有主的路径不许当作废品挪走（2026-11-19 白班直接 `rmSync` 未先对账 `registry.tsv`，遇 NVMe SSD TRIM 导致 800 枚在册历史权重无法从盘恢复）。

## 入池授权与回退（2026-12-20 R1220 事故新增 · 用户令「把错误的经验记录下来，特别要注意的部分写到 AGENTS.md」）

25. **「可以直接加新包」≠ 可以绕过池门**：`pool-add --invite`、`--seat=`、`--arena=0` 都是逐项留痕的例外通道，没有用户看过具体门账后点头，不许用，更不许整批 `--invite` 把一堆候选送进池；`blockedAuto=0` / `bad=[]` 不等于过线（`invited=1` 只是让自动否决不计）。入池前逐枚列清 promote / 2P / seatKill；任何一项 block 就停（2026-12-20 R1220：6 枚全部靠 invite 入池，用户抓到后全退）。
26. **「强度不是否决条件」只废掉强度排序，不废掉成文闸**：用户说强度不是必要条件，指不拿 stage2/arena 强度 Δ 否决覆盖候选；promote 体检、2P 结构零、seatKill 仍须逐项过或逐项拿用户授权。
27. **入池按顺序走完整链，不许先入池再补测**：`promote --dry` → `measure-point --bake`（先 add-point，写齐 registry/lineage/readings/features/feasibility/exam4n/arenaB）→ `pool-add` → bundle/rebuild-map → 定向门。先 pool-add 后补 measure-point 会撞「registry 已有 ID」/「projections 行数 ≠ registry+1」；不要用删 registry/lineage 行再跑的无证手术（R1220 补测链踩过）。 **现行默认执行体 = `node tools/pool-batch-swap.mjs`**（12-24 收口：把上面这条顺序 + ④c 换池预演 `pool-swap-whatif` + ⑦b 全池覆盖不退化 + canonical/2p 增量 + §24 隔离退役 + bundle/rebuild + 阶梯 claims 自动同步编码成一条链，见 POOL-CONTRACT 附录；手工逐步只在链子报错定位单站时用）。
28. **动池之前先留回退点**：至少 `git stash create` / 临时分支或备份表。不要靠重跑 6 分钟全套门禁来证明回退正确——回退靠快照。
29. **池名册签名包含 tier，改档是连锁操作**：`poolSeatSignature` 读 id|wid|path|tier；改一枚 tier 就使 poolSig、pool-2p-dist、canonical 人席表、sigOf 阶梯签名全部过期。改档后要重跑 pool-2p-dist → pool-seat-canonical → pool-add --refresh → rebuild-map → 阶梯与 claims → 定向门；改档途中不要用 `--seat=` 绕过（先补齐代次）。
30. **门禁按改动面跑定向腿，不拿 gate-all 当确认仪式**：`gate-all --auto` 这次约 6 分钟，主因 `np/probe` 345–379s；回退/小改先跑 `node tools/np-test.mjs --part=…` 的相关腿（ship-pool、ship-promote、ui-contract、probe-instruments 等），不要一改就开全组，更不要用 sleep 轮询等它。
31. **回退用 stash 存档，抽回时别忘权重**：`git stash push -u -m …` 后 worktree=HEAD；用户要「拿回权重和相关参数」时，从 stash 只 restore `docs/artifacts/<id>.bak` 并复制同名 `.bak.meta.json`（参数在 meta 里），不要把坏的 pool/registry/claims 状态一起 pop 回来。事故记录见 `docs/research/FINDING-2026-12-20-r1220-pool-add-rollback.md`。

## 可训练性边界（2026-12-21 用户令：同日反复混淆，写进硬规矩）

32. **可训练性不是池资格，也不是池数据列**：`training/proto2/selftest3` 只回答“这枚权重能不能从当前参数继续做梯度训练”。唯一消费者是 `ppo-train` / `pg-train` / `supfit-gd` 开臂入口的预检；红了只拒绝该次梯度启动（换干净底座或冻结推理），**绝不否决、降级、摘除、顶替或重排任何供对局的池成员**。
33. **池侧禁令（工具+文档+汇报同时适用）**：`tools/pool-add.mjs`、D234、`pool-members.tsv`、体检/2P/人席/Arena 门槛不得调用、输出、记录或展示 `selftest3` / `trainable` / `untrainable`；`pool-add` 不跑 selftest3（2026-12-21 已撤，D234 ⑯ 守）。池报告不写“不可训=池缺陷 / 待补池门 / 需顶替”；训练报告要筛起点时另列，并在标题写“训练侧诊断，不构成池判断”。任何“给池门补可训练性一条腿”的旧提案（HANDOFF/FINDING 里的 12-21 夜班早期版本）均已被用户裁定覆盖，引用前先看本条。

## 人席带内参考均值漂移（2026-12-26 用户裁定）

34. **带内平均值只在进池时判**：池本来就是不断优化的。新包入池时按当时带内同伴均值过 `seatKill=0` 闸；旧包不得因后续同伴均值下移而在 `pool-batch-swap` / `check-canonical-seat` / `pool-add --refresh` 被阻断、被迫保留低效包、或被迫调整分带。漂移仅印 `ℹ` 提示，不改写旧包入池记录（仍拦新件 `seatKill>0` 与缺读数 `seatKill=-1`）。



## 进图谱系与纯中间节点取舍（2027-01-01 用户令「进图整条链一起进、非初始包都要有父」+「纯中间节点未必要进图省空间」+「纯中转可结合前后包时差判定」）

35. **进图谱系与节点经济性规则**：
  - **t-SNE 展示探索广度本身重要**：现役冠军/池成员、钉定夹具、同批的失败代表（以及有广度的新探索叶）要留在图上；**不可**把非池叶节点一概当冗余。
  - **底线**：非初始随机/根包不许留空父 `unknown-wid`；父边必须有 `hotstartFrom` wid 实证（直接命中或多跳 `chainOk` 可达）或合法豁免（`soup`/`distill-v3`），不许虚标 `seedpack`/`seedpack-wid`。
  - **关键父链节点该落图**：用于训练了在图（尤其池内）包、且需要独立双父边的直接母本 / `soup.sources` 源 / `fusedFrom` 融合源落为纯图节点（不要求入池）；其中若再隔着纯微调中转，中间中转不必落图。
  - **可摘出 / 不落图的纯中转判据**：未用于训练其它在图节点（无任何图内 `parentOf`/`parentOf2`/`parentOf3` 引用、非池非夹具），且满足「相对母本权重距离很小（如 `<3%`）」或「与**直接 `hotstartFrom` 母本**时间差很近（如 `≤15–30 min` 且 `rel<5%`）」的局部打转节点，可摘出图或干脆不落图。注意：①时差要沿**直接 `hotstartFrom` 母本**算（图上 `parentOf` 可能已跳过中转连到几小时前的祖父，时差被放大）；②剔除 `dt<=0` 的补录/重存时间戳异常；③不许摘丢失权重的 `status=archived` 谱系专用中间节点（那批只在谱系图使用，`pipeline-audit` 走 `archived-pack-meta.tsv` 豁免）。
  - **非图节点的链证据统一台账 = `champion-map/data/chain-meta.tsv`（2027-01-02 轻量化）**：纯中转包只将 `pack_id/wid/ts/hotstart_from/fused_from/soup_sources/source_file/meta_json` 追加进 `champion-map/data/chain-meta.tsv`（原 `champion-map/chain-evidence/` 的 200 枚完整 `.bak` 共 `70.91 MB` 已收口为 `251.1 KB` TSV 并冷备仓外；**不放** `docs/artifacts` 内，避免被 `D233` 的 `soupMeta` 目录扫描或 `lineage.mjs` `allBak` 按文件名误登记）。`add-point` 与 `pipeline-audit` 链索引均已优先读 `chain-meta.tsv` 并按 `wid` 匹配（同时兼容扫描 `champion-map/chain-evidence/` 临时 `.bak`），不依赖散落在 `scratch/` 的历史路径。已入 `registry` 的图节点必须有 `readings`/`coords`/`skE` 行；`promote` 硬要求只针对池成员。
  - **多枚补落图必须用并发批模式，禁止串行 `measure-point --audit` 逐个磨**：单枚 `measure-point --audit` 的大头是单进程 `promote-champion --dry`（130–170s/枚），串行 N 枚会浪费几十分钟。标准做法（`measure-point.mjs` 内建 `--no-add` / `--from-staging` 设计）：① 6 路并发 `measure-point --no-add --skip-proj --jobs=3`（各写 `${ID}-*` staging，不写共享表；重跑前清理或隔离目标 ID 的旧 staging，防 `ruler-measure` 因旧文件报「已量 N 待量 0」）→ ② 8 路并发 `promote-champion --dry --games=10 --exam-games=20 --json` 写 `staging/<id>-audit.json` → ③ 拓扑序 `measure-point --from-staging --skip-proj --audit` 串行零重测入册 → ④ 统一 `project-batch` + `rebuild-map`。
  - **禁止对生产图全量重跑 `champion-map/lineage.mjs`**：它是 1.8 签名重聚类生成器（会重排历史 `fam`/`ts`/`parentOf` 父边），生产 `rebuild-map` 并不调用它（2027-01-01 误跑实测污染 `lineage` 并经 `build-unified` 的 `lid.parentOf || rg.parentOf || r.parentOf` 空串回退把脏值带回 `unified.tsv`）。生产图血缘维护一律走 `add-point` 增量登记 + 定点外科修改，改完把 `lineage.tsv`/`registry.tsv`/`unified.tsv` 三表的血缘列**强制覆写（含空串）**同步，再跑 `check-lineage` + `rebuild-map` + `D233` 验证。
  - **Windows 改 `.bak` META 时间戳后还原 mtime 的 git 坑**：同尺寸改字节 + `utimesSync` 还原 mtime 会让 git fsmonitor/stat 缓存漏检（`git add` 返回 0 却不更新索引）。正确做法：改字节后先直接刷 `registry.sha256`（按最终文件字节算），再用 `git hash-object -w` 直读磁盘写真实 blob、`git update-index --cacheinfo` 写索引，最后 `utimesSync` 还原原 mtime；新 `.bak` 另需 `git add -f`（全局 gitignore `*.bak`）。收工前用 `git ls-files -s` 的 blob 与 `git hash-object <file>` 逐一对账一致。
