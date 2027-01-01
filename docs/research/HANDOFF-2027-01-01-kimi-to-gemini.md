# HANDOFF — Kimi 班交接与三项委托分析（致 Gemini · 2027-01-01 22:22 GMT+8）

> **写给 Gemini**：用户原话「你记录一下这次的东西给gemini分析一下吧」。本文记录 Kimi 本轮（`v2.4.50 → v2.4.52` 及谱系/时间倒挂专项）已完成并提交的事实、踩坑根因，以及**三件请你重点分析/裁决的事**：①谱系摘点档位复核（我发现原档位里混进了不该摘的池直接母本等 5 类坑，**尚未动在册结构**）；②`pipeline-audit` 剩余 77 个非池历史真问题怎么清才不伪造历史/不引发新倒挂；③冲最后 `mine`/`miniT` 第 3 票与回收 `v2.4.52` 强度代价。
> **当前 HEAD**：`ea8e2a9c`（本文提交后在此基础上 +1 docs commit），**本地领先 `origin/main`（`43b49cb4`）共 7 个提交、全部未 push**（用户尚未拍板 push）。
> **池基线**：`v2.4.52 / epirus331`，24 枚（hard 12 / soft 12），`poolSig=d8e5aaa54900`，`invited=0`，24/24 `seatKill=0`。官方覆盖 `OK 58/60`、欠票 `2`（`SHORT: hard:mine 2/3 | hard:miniT 2/3`）。`diff-ladder` 全量 16/16 正序最窄 `≥7.13σ`。
> **版本铁律**：只有 `60/60` 全覆盖才升 `v2.5.0`，否则保持 `2.4.x`。
> **相关文档**：[CHANGELOG](../../CHANGELOG.md)（`v2.4.51`/`v2.4.52` 节）、[AGENTS.md](../../AGENTS.md)（§35 本轮有修订）、[HANDOFF-2027-01-01-kimi-review.md](HANDOFF-2027-01-01-kimi-review.md)（Gemini 前稿 + Kimi 批注）、[prune-candidates.tsv](evidence-2027-01-01-lineage/prune-candidates.tsv)。

---

## 一、本轮已完成并提交的总账（7 个未 push 提交）

| Commit | 内容 |
|---|---|
| `5744c2ec` | 6 种子主 B 轴补测至在盘 active `1283/1283`（含 `ARM-D1F50`/`ECO-F15-P4`），重灌 `b-arena6-page-1214` |
| `b1b73ce0` | `fam=24` 同盆插值融合家族轻拆：15 枚合规融合包从 `fam=22` 迁入（采用 Kimi 审阅批注的瘦身方案，未拆 `privCritic`） |
| `5afd995c` | `pool-seat-canonical` 本地 chunk/临时文件名加 `pid`，防同秒并发互踩 |
| `25421693` | **`v2.4.51`（`epirus330`）**：`HF-MTQ4[hard]` 替 `HF68-50`，`hard:miniT` `1→2/3`（欠票 `4→3`），`diff-ladder ≥6.67σ`，`pool-batch-swap` 全链无绕闸 |
| `fc28f887` | **`v2.4.52`（`epirus331`）**：`DP-P3[hard]` 替 `GMS-78`、`DK2P-B[hard]` 替 `KD-CAN4`，`hard:mine` `1→2/3`（欠票 `3→2`），`diff-ladder` `16/16 ≥7.13σ`，全链 `pool-batch-swap` EXIT 0；后补 3 枚 6 种子至 **`1286/1286` active 全齐** |
| `a55d4978` | 初补 `DK2P-B`/`DP-P3` 祖先链（中间包落图、父边改直连母本），立 `AGENTS.md` §35 |
| `ea8e2a9c` | **谱系批量落图 16 枚 + `pack-soup` ts 根因修复 + `chain-evidence/` + `pipeline-audit` 校准**：池 24 枚父边全部接实、池内 `pipeline-audit` 真问题 `10→0`；全审计真问题包 `665→77`；`rebuild-map` `106 PASS / 0 FAIL`、`check-lineage` OK（2.0 626 行、池 24/24 ts 一致）、`D233` 1/1、`meta-repo` 12/12、`meta-lint` 3/3、`ship-pool` 1/1（**均为定向门，未跑整轮**） |

### `v2.4.52` 关键机制与代价（供第三节冲刺参考）
- **`DP-P3`**：母本 `AP4-DUAL-7`（`D-mine1` × `AP4` 系底座），`supfit-gd` 窗口精调（teacher `KD-CAN4`、`winKeys=purify` 护窗口外母本）。持 `mine 84@36.1%`、`miniT 62@0.403`、`bigT 31@90.3%`、`tank 238@89.1%`、`cannon 1114@63.7%` 全 PASS。`mine` 配方细节见 `CHANGELOG.md` v2.4.52 节；训练旋钮名以 `training/TRAINING-KNOBS.md` 为准（§11 不在此复抄旋钮册）。
- **`DK2P-B`**：`D-mineK-F0.65`（`0.65×D-mineK + 0.35×KD-CAN4` 融合，原 2P 卡 4 格）经 2P 弱项定向 + 全 20 基准广覆盖 PPO 抛光修到 `gate2P=pass`，`mine` 提至 `234@33.0%`，`cannon`/`purify` 保持 PASS。
- **代价（已如实入账 CHANGELOG）**：
  - 退役对 `GMS-78+KD-CAN4` 的 `A / B / C=(A+B)/2` 均值 = `47.1 / 60.4 / 53.8`；新入对 `DP-P3+DK2P-B` = `45.5 / 49.0 / 47.2`（**C −6.5pt**）。主因 `DP-P3` 偏软（A `30.9` / B `24.5` / C `27.7`）。
  - `pool-behavior-distance` 全池 276 对中 `JSD<0.02` 为 **1 对**：`DP-P3 ↔ AP4V-80` = **`0.0048`**（跨 hard/soft，描述性指标非硬闸，`pool-add --audit` 与 `ship-pool` D234 均过）；`JSD<0.05` 11 对。

---

## 二、谱系与时间倒挂：根因结论、坑与现行契约（改动均已提交）

### 1. 时间倒挂的两个根因（不要混为一谈）
1. **`tools/pack-soup.mjs` 抄模板源 `meta.ts`（已修源头 + 修 13 枚）**：
   - 原第 69 行 `meta.ts = arg('meta-ts', meta.ts || new Date().toISOString())` 在无 `--meta-ts` 时把模板源 `meta.ts` 抄给新汤包，导致 13 枚在图汤包（含池内 `BT-AR15-S30`、`MN-A6-U1S55`）自报 `ts` 早于自己的另一源包（例：`MR-HL-S50` 抄成 `12-25T13:50`，实际文件 `mtime=12-26T16:23:58` 比源 B 还晚 16 秒）。
   - 修复：工具默认改 `new Date().toISOString()`；13 枚用各自**唯一非批量落盘的 `mtime`** 恢复 `META.ts`/`lineage.ts`（`wid` 只哈希权重数组故零变化，`utimesSync` 还原原 mtime，刷 `sha256`，并同步刷新 148 条 `wid` 一致但 `sha256` 陈旧的 `registry.sha256`）。修对后 `MR-HL-S50`、`BT-AR15-S30` 等真实双父 `soup` 边已按实画出，没有靠藏边绕过。
   - **为什么不能按 mtime 批量刷所有包**：实测全图有 **776 枚**在图包 `mtime − META.ts > 10min`，其中混有大量**同毫秒批量拷贝/重存痕迹**（如 `CN-MARM-S15`/`ECO-S55Z`/`MN-AR13-H60` 的 mtime 全是 `2026-12-26T11:12:08.63x` 间隔几毫秒、`pool-batch` 复制也会晚于出生时刻；`D-mineK-F0.65` 的 mtime 也比 `meta.ts` 晚 78.7min）。**只有 mtime 唯一且紧跟源包落盘的个案才能当出生铁证**。
2. **老重打包 / 补录的 `demoted-time` 与复刻重放（保留豁免，不画实线）**：
   - `CBG-* → WIDEFIX-s7` 等老 `demoted-time` 边维持 HEAD 降级不画。
   - 权重丢失事件后的**重放复刻**导致 **106 枚**节点的原始 `hotstartFrom` wid 在全盘已无任何存证，`lineage.parent` 指向复刻替代节点是事实而非假父 → 已归入信息项 `replayParentUnverifiable`，只有「`hf` 在盘可证却链爬不到声称父」才判 `parent` 红（现全图只剩 4 条，见第二节）。
3. **另一型「融合后补源未更新 `META.ts`」**：`OBS6-SHAPEDIST-V3S2` 见 §四.2（它**不是**抄模板 `meta.ts`，而是 11-19 追加第 6 个源重融时保留了 11-15 的旧 `META.ts`，修法不能照搬刷 ts，因为非叶节点刷晚会撞子代时间倒挂）。

### 2. 链证据目录 `champion-map/chain-evidence/` 与 `pipeline-audit` 扫描盲区（重要契约）
- 23 枚不在图但承担多跳 `hotstartFrom` 链证据的纯中转 `.bak` 已统一迁入 `champion-map/chain-evidence/` 并入 git 跟踪。**放在 `docs/artifacts/` 外**是为了躲开 `D233` 的 `soupMeta` 扫描与 `lineage.mjs` `allBak` 文件名登记。
- **`tools/pipeline-audit.mjs` 的 `ensureChainIndex()`（第 44–49 行）只非递归扫 5 个目录的顶层**：
  `scratch/arms`、`docs/artifacts/obs6-coldstart`、`docs/artifacts/2p0-pool`、`docs/artifacts`、`champion-map/chain-evidence`。
  - 推论：散落在 `scratch/kimi-w7/`、`scratch/kimi-w8/` 等二级子目录里的 `.bak`，**`pipeline-audit` 算 `chainOk` 时根本扫不到**；而 `champion-map/chain-evidence/` 在列表里——所以**摘点/补链时把被摘节点的 `.bak` 移进 `chain-evidence/` 根下，不只是归档整洁，而是让 `chainOk` 继续可证的前提**。另外 `chainReachesTarget`/`WALK_PARENT` 的下一步遍历包含 `hotstartFrom` 和 `soup.sources` 两路 wid（DAG BFS，≤16 跳），不是只走 `hotstartFrom`。
- `add-point.mjs` 的 `ancDirs` 同样含 `docs/artifacts` 与 `champion-map/chain-evidence`；`parentOf2` 认 `soup.sources` 与 `fusedFrom`（要求两源在图、非自指、两父不同、非时间倒挂）。

### 3. 24 个「权重丢失但谱系留图」节点
- 仓内原本就有 `champion-map/data/archived-pack-meta.tsv`（24 行，`registry.status='archived'`），存它们的 `meta_json` 与 `wid`，`lineage.mjs` 用它们供 META 留图。
- 本次已让 `pipeline-audit` 正式认这批为 `lineageOnlyArchived`：核 `wid` 一致 + 有 `coords`/`readings` 即豁免文件/`sha256`/`promote`/`skE` 检查，**不摘、不误报**。摘点也必须永久排除它们。

### 4. 血的教训：`lineage.mjs` 全量重生成污染生产表（已写入 AGENTS §35，勿再犯）
- **`champion-map/lineage.mjs` 是 1.8 签名重聚类生成器**（按老 `ecoEffective`/`fightEffective` 签名重新分家族、重挑 `ts`），**生产 `rebuild-map.mjs` 根本不调用它**。
- 我中途误跑了一次全量 `lineage.mjs`，它把无关老行的 `fam`、`ts`、`parentOf` 全改了，随后又经 `build-unified` 的写法 `lid.parentOf || rg.parentOf || r.parentOf` 在「新值为空串」时回退旧 `unified.tsv` 脏值，造成二次脏数据。最后用 `HEAD` 两表做底本定点修复 + **强制覆写（含空串）`unified.tsv` 10 个血缘列与 `lin_ts`** 才彻底清干净。
- 已删改 `AGENTS.md` §35 里事故前写下的误导句（原句建议「重生成 `lineage.tsv` 时跑 `lineage.mjs --soup-thin-ok`」），并在同文件补了 Windows 下「同尺寸改 `.bak` 字节 + `utimesSync` 还原 mtime ⇒ git fsmonitor 漏检 `git add`」的解法（`git hash-object -w` + `git update-index --cacheinfo`，新 `.bak` 需 `git add -f`，用 `git ls-files -s` 与 `git hash-object` 对账）。

### 5. 并发批量落图范式（16 枚池母本 7.9 分钟测完点）
- 串行 `measure-point --audit` 单枚 4.5min（大头是单进程 `promote --dry` 130–170s），16 枚要 ~72 分钟。
- 实测快链（已入 `AGENTS.md` §35）：① 6 路并发 `measure-point --no-add --skip-proj --jobs=3`（各写各的 staging，472s 完成 16 枚）→ ② 8 路并发 `promote-champion <bak> --dry --games=10 --exam-games=20 --json` 写 `staging/<id>-audit.json`（注意 `exit=6` 是 block 正常业务码，`EPIRUS_JSON` 行照常输出）→ ③ 拓扑序 `measure-point --from-staging --skip-proj --audit` 串行零重测入册（每枚 3–16s）→ ④ `project-batch` + `rebuild-map`。
- 坑：强杀旧进程后残留 `staging/<id>-ruler.tsv` 会让重跑报「`ruler-measure` 已量 1 待量 0」，重跑前先把目标 ID 的旧 staging 按 §24 隔离（挪到仓外隔离目录，不物理删）。

---

## 三、委托分析①：谱系摘点档位复核与风险裁决（未动任何在册结构）

### 1. 用户的口径（最高优先级）
- t-SNE 展示探索广度本身重要：冠军/池成员、同批失败代表、有广度的新探索叶不能因「非池无后代」一刀切摘；用户自己已经摘过无法复刻的旧叶子节点。
- 要摘的是 **obs6 以来连续训练、局部打转、且没有用于做其它（在图）包训练的纯中转**；**与前后包（尤其直接 `hotstartFrom` 母本）时间差很近**是强判据。
- 那 **24 枚**丢失权重的 `archived` 中间节点是刻意留图谱系用的，不摘；非图链证据 `.bak` 统一归置规范位置（`chain-evidence/`），但不撞门禁硬编码路径；时间倒挂查根因，不单靠不画边藏。

### 2. 坦白对账：上次口头汇报的 `54 / ~75 / +6~7` 与可复算精确值的差异
上次口头数是在多次交互探查脚本里给的，口径没完全锁死。这次把条件写成确定脚本重算，不同细微口径结果如下（均满足：`ts ≥ 2026-11-19T00:00:00Z`、非 24 池、非 5 夹具锚 `TN-PRO3,MN-A6-U1S55,V3-CMBS,V3-D1221-CMN2,AP4V-80`、非 `status='archived'`、自身不被任何图内节点 `parentOf2`/`parentOf3` 引用）：

| 判据变体（`nMain`=图内 `parentOf` 子数，`nHf`=直接 `hotstartFrom` 为它的图内子数，`relPof`/`relHf`=对 `parentOf` / 对直接 `hotstartFrom` 母本的权重 L2 相对差 `‖Δw‖/‖w‖`） | 枚数 | 其中 `parentSrc='soup'` |
|---|---:|---:|
| `nMain==0` 且 `relPof<2%` | **56** | 8 |
| `nMain==0 && nHf==0` 且 `relHf<2%`（本包暂记为 **A**） | **55** | 5 |
| `nMain==0` 且（`relPof<3%` 或 `0<dtPof≤15m 且 relPof<5%`） | **63** | 8 |
| `nMain==0 && nHf==0` 且（`relHf<3%` 或 `0<dtHf≤15m 且 relHf<5%`）（本包暂记为 **B**） | **59** | 5 |
| `nMain==0`（不卡 `nHf`）且（`relHf<3%` 或 `0<dtHf≤15m 且 relHf<5%`） | **61** | 5 |

> 差异来源有 4 个：①权重差/时差对「图上 `parentOf`（可能跳级）」还是对「`META.hotstartFrom` 直接母本」算；②只卡 `nMain==0` 还是同时卡「直接 `hotstartFrom` 的图内子代也为 0」（`nHf==0`）——存在 `parentOf` 指着某节点但它只是被多跳链跨过的节点；③没剔除 `psrc='soup'` 融合节点；④时间戳源与磁盘扫描目录取值优先级。
> 上次说的 `~75` 与精确值对不上，以本次可复算表为准向你和 Gemini 更正。

### 3. 已落盘供你逐枚分析的候选清单
- 文件：**[`evidence-2027-01-01-lineage/prune-candidates.tsv`](evidence-2027-01-01-lineage/prune-candidates.tsv)**（72 行并集，严格版 A=55，B 比 A 多 4 枚，C_extra=13 枚）。
- 列含义：`tier`（A / B / C = C_extra）、`inA/inB/inCextra`（0/1 标记）、`parentOf`、`parentSrc`、`dtDirectMin`（与直接 `hotstartFrom` 母本的分钟差）、`relDirectPct`（对直接母本权重差 %）、`relMapParentPct`（对图上 `parentOf` 权重差 %）、`nMainKids`（图内 `parentOf` 子数）、`nHfMapKids`（图内直接 `hotstartFrom` 子数）、`nHfDiskKids`（全扫描盘包中以它为 `hotstartFrom` 的子包数）、`nnDistAfterRemovalOverMedian`（摘除该档后它在 `projections.tsv` `xt/yt` 上到最近保留邻居的距离 ÷ 全图最近邻距离中位数 `0.01264`）。

### 4. 本次复算新抓出的 **5 个具体风险点**（请你裁决规则怎么改）

1. **C_extra 里混进了 4 枚现役池的直接父节点（`parentOf` 直连池成员）！**（这是最硬的反例）
   - `AR13F-BT-P4`（唯一主边子代 = 池包兼夹具锚 **`AP4V-80`**，原父 `V3-AR13F`，dtUp 4.3m / dtDown 1.0m / rel 0.15%；`AP4V-80` 为 `psrc=soup`）
   - `MT-U4`（唯一主边子代 = 池包 **`M4U-55`**，原父 `MT-UP1`，3.0m / 1.0m / 0.45%；`M4U-55` 为 `psrc=soup`）
   - `ARM-P2F15-D1`（唯一主边子代 = 池包 **`ARM-D1F50`**，原父 `ARM-LES2-S60`，2.7m / 15.2m / 1.93%；`ARM-D1F50` 为 `psrc=soup`）
   - `ARM-BEAM-V3`（唯一主边子代 = 池包 **`ARM-BEAM-V4`**，`ARM-BEAM-V4` 的 `parentOf=ARM-BEAM-V3`、`psrc=seedpack-wid`）
   - 前 3 枚正是用户点名「池包直接母本要落图」刚落图的那批；第 4 枚也直接挂在池包 `parentOf` 上。**规则必须加硬排除：凡 `mainKids` 或 `nHfMapKids`（直接 `hotstartFrom` 子代）中含任何现役池 id 的节点一律不摘**（挡掉这 4 枚后 C_extra 只剩 9 枚，再处理下面的相邻链压缩问题）。既然它们与池包权重差仅 0.15%–1.93%，更该作为池直接父留图（或至少先经用户裁决池直接父的留图豁免优先级）。
2. **C_extra 里有「相邻链节同时入选」，直接把子 `parentOf` 改成原 `pof` 会指向已摘节点（空气边）**：
   - `T8-PPO-s7`（子 `T8-R2-s9`，祖父 `T8-SUP-s7`）与 `T8-R2-s9`（子 `T8-2PTCH-s7`，祖父 `T8-PPO-s7`）**同批入选**；
   - `V7B5-PPO-P2`（子 `V7B5-PPO-P3`，祖父 `V7B5-PPO-P1`）与 `V7B5-PPO-P3`（子 `V7B5-PPO-P4`，祖父 `V7B5-PPO-P2`）**同批入选**（例如 `V7B5-PPO-P2→P3→P4` 3 连链里 P2、P3 都被挑中）。
   - 若同时摘，`T8-R2-s9` 和 `V7B5-PPO-P3` 也会被摘，父指关系必须**按拓扑链整体压缩到最后一个保留祖先**（不能各写各的祖父）。压缩后需重验：
     - 新 `parentOf` 在图且未被摘、`ts` 非倒挂（§E487）；
     - 子的 `META.hotstartFrom` 沿 `chain-evidence` 链索引 `chainOk` 能爬到新 `parentOf`；
     - 顺带检查 `lineage.parent` / `parentSrc` 与 `parentOf` 字段语义是否一致（仓里 `lineage.tsv` 同时有 `parent` 和 `parentOf` 列，`add-point`/`rebuild-map`/`viewer` 各自读哪列需先对齐，别只改一列）。
3. **A/B 里混有 `parentSrc='soup'` 的融合节点**（A 55 枚中 5 枚，另有 `hash` 1、`seedpack` 2；B 59 枚同 5 枚 soup）：
   - 融合节点的权重差 `relDirect` 是对 `META.hotstartFrom` 模板/底座算的，而不是对双父重心或融合源算的——`relDirect<2%` 可能只是「以 A 为模板只混了一点点 B」，它们在图上画的是双父融合点，是否算「纯微调打转末端」要单独定。
4. **t-SNE 孤立边界点风险**：用 `xt/yt` 实测，A 55 枚里有 **7 枚**在「同档全摘」后，最近保留邻居距离 **> 全图最近邻中位数的 3 倍**（即它们原本处在相对稀疏/边缘的位置，尽管权重离母本很近）：
   - `BTCM-77`（3.82×，rel 0.23%）、`BTCM-2P5`（3.46×）、`W2R4-HL1`（3.88×）、`HP-ARMP-s11`（3.33×）、`SH-HOL2-H8`（**5.47×**）、`HOLO-E3B-P4`（3.40×）、`EXP-HL-DUAL`（4.09×）。
   - A 整体摘除后的最近邻/中位比中位数为 `0.51`（多数是簇内紧贴重影，符合你的判断）；C_extra 只有 1 枚 >3×（中位比 `0.32`，折叠链节基本不掉广度）。建议这 7 枚单独看图位置再决定去留。
5. **`C_extra` 的「子」全部是多跳 `chainOk` 关系（`nHfDiskKids` 全是 0）**：
   - C_extra 13 枚在盘上**没有任何**直接把它们写进 `META.hotstartFrom` 的子包（`nHfDiskKids=0`），它们的图内唯一子代是经 `chain-evidence`/`docs` 里的 off-map 中间 wid 多跳爬到它们的——这恰好印证它们是「纯中转链节」，但也意味着一旦摘它们，**必须把它们的 `.bak` 放进 `champion-map/chain-evidence/` 根下**（因为 `pipeline-audit` 非递归扫目录，放 `scratch` 深层会让子的 `chainOk` 立刻断链判红）。
   - C_extra 明细（13 枚，剔除上面 4 枚池直接父后剩 9 枚）：池直接父 4 枚 = `AR13F-BT-P4`、`MT-U4`、`ARM-P2F15-D1`、`ARM-BEAM-V3`（建议保留）；其余 9 枚 = `ISL6-RICH-s7`、`T8-PPO-s7`、`T8-R2-s9`、`T8-2P-G5-s7`、`V3-Z0-P38R3`、`V7B5-PPO-P3`、`V7B5-PPO-P2`、`V7B5-P5`、`V7B5-M1`（内含 `T8` 与 `V7B5-PPO` 两对相邻链节，须拓扑压缩后合并评估）。请 Gemini 按此硬排除重算干净的 C。

### 5. 若裁决摘点的建议执行链（供参考）
1. 先留回退点（§28：临时分支或 `git stash create` + 记录；重文件复制到仓外 `D:\code\Epirus-Web-artifacts-quarantine\prune-<日期>\` 备份，遵守 §24 不物理删）。
2. 被摘节点 `.bak` 从原路径 `mv`（不是 `cp` 留双份，避免 `lineage.mjs` `allBak` 或 `soupMeta` 重扫重复 wid 冲突）进 `champion-map/chain-evidence/<id>.bak` 并 `git add -f`；注意若移出 `docs/artifacts` 根目录，`registry.tsv` 行反正要删，但其它包 `meta`/`fusedPaths` 若按字符串路径引用它的要 grep 查一遍。
3. 同步清理/改写表（含空串强制覆写）：`registry.tsv`（删行）、`page/lineage.tsv`（删行 + 改压缩后子边 `parent`/`parentOf`/`parentSrc`）、`unified.tsv`（删行 + 同步血缘列与 `lin_ts`）、`projections.tsv`（删行；若增删导致重投影，跑 `project-batch` 而非全量重排 t-SNE 打乱历史坐标，需先确认 `project-batch` 行为）、`readings`/`skE`/`promote` 等以 `id` 为键的表（查 `rebuild-map` 是否要求严格外键一致，已入图删行后残留孤儿行可能会触发 `PASS 环数==表行数` 或 `unified` 对齐断言）。
4. 定向验证：`check-lineage`、`rebuild-map`（须 `106 PASS / 0 FAIL` 含 §E487）、`D233`、`meta-repo`、`meta-lint`、`ship-pool`、`pipeline-audit`（真问题数 **不许高于 77**，最好下降）。**不跑整轮门禁**（§9/§30）。

---

## 四、委托分析②：剩余 77 个非池 `pipeline-audit` 真问题怎么清才不伪造历史

刚实跑 `node tools/pipeline-audit.mjs`（审 `1329` 枚）：真问题 **`77` 枚 = `lineage` 70 + `parent` 4 + `soup` 3**（池 24 枚全 0）。三类性质完全不同，请分别裁：

### 1. `lineage` 70 条：`lineage.ts` 与 `META.ts` 差 >1s（`pipeline-audit.mjs:304`）
- 规律：这 70 条**全部是 `META.ts` 晚于 `lineage.ts`**（差值分布：`0–5min` 8 条、`5–60min` 33 条、`>60min` 29 条；最大 `K5` 差 `7107min` ≈ 5 天，`D1a` `7090min`、`K6` `7082min`；最小的 `E59-*` 只差几秒，如 `B-s64` `lin_ts=17:13:53` vs `META.ts=17:14:00.925Z` 且 `mtime=17:14:00.926Z`）。
- 全表背景：`lineage.tsv` 有 **581 行** `lin.ts` 与 `META.ts` 差 >1s，但审计只报了 70 行——说明第 304 行处在某个前置 `if (lf && ...)` 分支内（只有走到该分支的节点才查 ts；`lf` 的赋值条件在 `pipeline-audit.mjs` 中段，请读一下 215–246 行确认是哪类行被豁免了 ts 检查，否则「修完 70 条」可能只是让更多行进入检查分支而冒出新红）。
- 另：`registry.tsv` 的 `ts` 只有 `284/1329` 与 `META.ts` 一致、`841/1329` 与 `lin.ts` 一致，三表 `ts` 历史上就没对齐过；`check-lineage` 只查 2.0 的 626 行 + 池 24 行。
- **请你判断**：这 70 条 `lineage.ts` 偏早，是当年 `lineage.mjs` 取了「批次起始时刻 / 上游引用时刻 / 无 Z 本地时间字符串」导致的系统性偏差？**不建议直接把 `lineage.ts` 改成 `META.ts`**：对非叶节点把 `ts` 往后推几分钟～5 天，很可能让它晚于自己在图子代 `ts`，直接触发 `rebuild-map` §E487 父子时间倒挂红！请给出不制造新倒挂的清法（例如核对 `lineage.mjs` 的 `ts` 来源，或把「历史批次时间戳口径差」单列为带说明的信息项，而不是硬改时间）。

### 2. `parent` 4 条：「`hotstartFrom` 在盘可证但链爬不到图上的 `parentOf`」（假父嫌疑）
| 节点 | `parentSrc` | 图上 `parentOf` | `META.hotstartFrom`（wid 前 12） | 方向建议 |
|---|---|---|---|---|
| `OBS6-UNIFIED-U4` | `hash` | `OBS6-UNIFIED-U4S0` | `1a4421734d81…` | 查它 `hf` 对应的真实包是谁、在不在盘；若真母本未落图，可经 `chain-evidence` 补链或改 `parentOf` 到真实可达的最近图上祖先 |
| `DIV-LH6-HEAVY-S2` | `hash` | `OBS6-LH6P` | `b76875816054…` | 同上 |
| `TA-S3-R8` | `seedpack`（注意不是 `seedpack-wid`） | `TA-S3` | `2e05eda664c8…` | `seedpack` 非 wid 实证来源，若链爬不到应降级/改真父，不能虚标 `seedpack` |
| `P14-35` | `seedpack` | `AR13F-H3-MT1` | `666a652bfbbd…` | 同上 |

### 3. `soup` 3 条
1. **`OBS6-SHAPEDIST-V3S2`（ forensic 已查清，不是 `pack-soup` bug）**：
   - 路径 `docs/artifacts/obs6-coldstart/OBS6-SHAPEDIST-V3S2.bak`，`psrc=soup`，`parentOf=OBS6-SHAPEDIST-V2S0`、`parentOf2=OBS6-SHAPEDIST`。
   - 它有 **6 个** `soup.sources`：其中 5 个 `ts` 在 `2026-11-15T10:16–12:42`（与它自己的 `META.ts = 11-15T12:47:43` 完全吻合）；唯独第 4 个源 `wid=377e81aba5e70b48`、`ts=2026-11-19T15:55:06.666Z`、`path=D:/code/wt-repro-1115v3/scratch/arms/repro-V3a.snap0.bak` 是 **11-19 补进去的源**；文件 `mtime=2026-11-19T15:58:17Z` 正是补源重存时刻，但重存工具**没有更新 `META.ts`**。
   - 图上 `parentOf`/`parentOf2` 两源 `lineage.ts` 都早于它（`11-15`），所以页面 §E487 没红；只有审计拿全部 6 个 `soup.sources[].ts` 去比 `meta.ts` 才报「源晚于本包」。
   - **难点**：若把它的 `ts` 改成 `11-19T15:58:17`，它是非叶节点（有图内子代），可能撞子代时间倒挂；若不改，审计就红。**请裁**：是把「重融补源未刷新 `META.ts` 导致的单源 ts 晚于 META.ts」归入有说明的信息项（更诚实、不动历史拓扑），还是查证子代 ts 后安全改时间，或调整它的主父/第二父？
2. `SOUP-s9-82XD4a`：`soup` 源 `docs/artifacts/v7s9-82.bak` 文件不存在、wid 也不在图/`chain-evidence`（历史汤源丢失/未留档）。需查该源 wid 是否能在复刻/其它目录找到；找不到则属真实断源记录，宜归类说明而非硬造文件。
3. `T65-RINGBEAD`：`fusedFrom[1]` 指向 `scratch/arms/nov24-2pkeepbuilt-fsg2-s20261125.bak`，该路径不存在（`fusedFrom` 是字符串路径时按路径找文件失败，但它的 `wid` 是否可在 `chain-evidence`/全盘整盘搜到？建议把 `pipeline-audit` 的 `fusedFrom` 文件核验也改成「优先按路径、路径不在则全盘按 wid 索引」——可能一条代码改进就能消掉这类路径搬家导致的假红，你可以先查它的 wid 是否在盘）。

---

## 五、委托分析③：冲最后 `mine`/`miniT` 第 3 票与回收 `v2.4.52` 强度代价

### 1. 当前紧票格局与「不能乱退软包」的约束
- 缺口只剩 2 格：`hard:mine 2/3`（现有两票 `DP-P3` + `DK2P-B`）与 `hard:miniT 2/3`（`DP-P3` + `HF-MTQ4`）。注意这两格的 OK 线是满额 **3/3**，所以它们本身就是 2 个未达标 OK 格（欠票 `2`）。
- **`DP-P3` 虽然 C=27.7 偏软且与 `AP4V-80` 近克隆（JSD 0.0048），但它现在一身背多张关键票**：
  - `hard:bigT`（6/6 满额紧票，`31@90.3%`）、`hard:tank`（6/6 满额紧票，`238@89.1%`）、`hard:cannon`（3/3 满额紧票，`1114@63.7%`）——这三张是它从 `GMS-78` 手里接过来的 OK 票；
  - 外加 `hard:mine` 与 `hard:miniT` 各 1 张有效票（2/3 未达标格的 2 票之一）。
  - 后果：**单独 1 换 1 退 `DP-P3` 若接班人接不住 `bigT/tank/cannon` 三票，会 `ΔOK` 大崩**；就算接班人只丢 `mine` 或 `miniT` 其中一票（让 2/3 退成 1/3），虽然 `ΔOK=0`，但 `short`（欠票数）增加会撞 `pool-batch-swap` ⑦b `--fail-on-drop`（卡 `ΔOK<0 || Δshort>0`）！所以：
    - 要换 `DP-P3` 提质（回收 C 与 JSD），接班人必须**至少平移保住 `bigT + tank + cannon + mine + miniT` 五张票**（或换法同步把 `mine`/`miniT` 推到 3/3 补足 `short`）；
    - 更顺的思路可能是**找新第 3 票**（不动现有 24 槽或只动冗余槽），直接 `mine 2→3/3` 或 `miniT 2→3/3` 实现 `ΔOK>0`。但注意全池其它 OK 格大多是 3/3 零冗余或紧冗余（如 `firestorm` 仅 `BT-AR15-S30, CSDG-H1, FS-TR-BT3` 三票，`mirror`/`purify`/`rod`/`holo` 独票），选退休槽前务必先跑官方 `pool-swap-whatif` 逐槽预演，不能凭印象挑「低负担槽」（Gemini 你之前在 `HANDOFF-2027-01-01-kimi-review.md` 里就提醒过 `CSDG-H1` 单退会双翻 `mirror`+`firestorm`）。
- 强度指标口径提醒（§7/§8）：`A` 用 `a-v2coop-page-1213`、`B` 用 6 种子 `b-arena6-page-1214` 的 `arR`，读 `unified.tsv` 旧列 `arR` 时它现在等于 6 种子均值而非单种子（上一轮批注已指出），报数记得带尺子列名。

### 2. 现成未测储备与可用机制
- **18 枚未测插值包**在 `scratch/kimi-w7/fuse/`（每枚带 `.bak` 与 `.bak.meta.json`，均未测点、未入池、未进图）：
  - 前缀 `AP4-*` 共 9 枚、`DP-*` 共 9 枚（`DP` 指 `DP-P3`；`AP4` 具体指 `AP4-DUAL-7` 还是 `AP4V-80` 请直接读 `.bak.meta.json` 的 `fusedFrom` 确认，别猜），配对对象各 3 个：`ARM-D1F50`、`ECO-F15-P4`、`FS-TR-BT3`，权重比例各 3 档：`0.35 / 0.5 / 0.65`。
  - 全名清单：`AP4-ARM-D1F50-{0.35,0.5,0.65}`、`AP4-ECO-F15-P4-{...}`、`AP4-FS-TR-BT3-{...}`、`DP-ARM-D1F50-{...}`、`DP-ECO-F15-P4-{...}`、`DP-FS-TR-BT3-{...}`。
  - 评估成本提醒：按 §35 并发批模式测点很快；若只想先快速筛 `mine`/`miniT`/紧票，可用 `pool-skill-report --stage=1`（对 `fx-pool0101a`）批量扫一轮再挑少数进 `pool-swap-whatif`，不必 18 枚全上 `measure-point`。
- **完整 `mine` 配方**（`HANDOFF-2027-01-01-kimi-review.md` §四.4 已证）：`0.78×G2D-MP1 + 0.22×P14-SW1` 融合起点 + **去 `ring`** + `minePen=0.40` + 主动/被动混合对手池（单独拧 `minePen` 或单独拧 `temp/placeW` 的负结果不能否定完整配方；`shapeKey=miniT` 奖励塑形已被证会盲目灌水打崩 `swJs`，勿再走）。
- **窗口掩码蒸馏 → Stage-2 PPO → 同盆融合** 两段链（你白天三连 `v2.4.48–50` 已验证的打法）依旧是冲 `miniT`/`mine` 的主线；`DK2P-B` 这次又实证了「融合底座 2P 卡壳 → 2P 弱项定向 + 全基准 PPO 抛光救回 `gate2P` 同时保 `mine`」可行。

---

## 六、请 Gemini 交付的分析产出（建议 3 份或合 1 份 FINDING + 1 个执行计划）

1. **摘点裁决表**：给出修正后的硬排除规则（至少含池直接/近祖母本、相邻链压缩规则、`soup` 节点与 7 枚高 t-SNE 孤立比节点的处置），从 72 枚清单里重算出干净档位及精确枚数，并逐枚列出要摘 ID 与改边方案；如果认为某档仍伤探索广度，直接说「只执行哪一档/哪几枚」。在我和用户拍板前**不要直接改 `registry/lineage` 在册表**。
2. **77 条残余审计清理方案**：逐类给出「改数据 vs 改审计豁免 vs 保留说明」的选择与依据，特别验证 `lineage.mjs` 的 `ts` 来源和 `OBS6-SHAPEDIST-V3S2` 若改 ts 会不会撞子代 `ts` 倒挂。
3. **冲刺 `60/60` 的最优下一手**：明确下一批是先测 18 枚插值还是先跑新训练臂（附预注册判据与预计核时/时长），以及哪枚池槽做候选退休（先用 `pool-swap-whatif` 证明不翻满额紧票）。

> 协作纪律提醒：有阶段性结果及时 commit（不带 `scratch/`、不带 `.workbuddy/`）；入池只走 `node tools/pool-batch-swap.mjs` 全链，禁 `--invite`/`--seat=`/`--allow-coverage-drop`；清理旧权重/临时产物一律挪到仓外隔离目录不物理 `rm`（§24）；门禁只跑改动面定向腿（§9/§30）。本地这 7 个提交要不要 push 还在等用户拍板。
