# 活线登记（谁在哪条线上做什么）· 单一来源

> **快照：2026-12-05 04:3x（从 `date` 现读）** · 当前版本 `v2.2.7` · `main` 的 HEAD 一律用 `git log -1 --oneline` 现读，本表不写死 SHA。
>
> 2026-10-27 的旧全表（344 KB）已归档：[archive/2026-12-02-doc-sweep/LIVE-LINES-2026-10-27.md](archive/2026-12-02-doc-sweep/LIVE-LINES-2026-10-27.md)。
>
> **更新纪律**：① 每班开头把自己的行改成“活/parked/已并”，动了哪条线写清；② 改状态不必进 CHANGELOG、不必升版本（这是文档面，不是判据）；③ 时刻从 `date` / 产物 mtime 取，不顺着叙事估钟；④ 主工作树 `D:/code/Epirus-Web` 常驻 `main`，实验自开 worktree。

## 一、现在的线

| 线 | 归属 | 状态 | 继续做之前的入口条件 |
|---|---|---|---|
| `main` | 公共脊柱 | **活** | 主工作树常驻这里；当前 HEAD 用 `git log -1 --oneline` 现读，本表不写死 |
| 训练/规则/池研究线 | — | **活**（12-04 夜起：口径修正 + 记录层手术 + 三队列开臂） | 见 §二的"12-04/05 夜"行与 `PLAN-2026-12-04-overnight.md` §六 |
| **闭环判定线口径** | 12-04 用户裁定 | **已并入默认**（珠 50% / 天火 75%，`audit-lib` 单一来源） | 改这两个数 = 改口径：要重算在册读数并重烘 `skill-report.html`（页面绿线本来就与之一致） |
| **臂的记录层与入口闸** | 12-04 夜 G0 | **已并**（`SNAP_KEYS`/`trainConfig`/`requirePayoff`/`beadSpend*` 新列，`selftest2` T20 钉住） | 别再手写第二份字段清单；新臂的归因一律只读 `.bak.meta.json` |
| 队列 A（贴贴瘦身） | 12-04 裁定 | **已收口/未入池** | A1/A1b/A3/A3b + 裸对照已跑 ⇒ **不重开同族剂量**（`FINDING-2026-12-04-curse-ablation-a1`）：瘦身主要来自"再训一轮"，soft 位会越 40–47% 带 |
| 队列 B（珠闭环） | 12-04 裁定 | **前提判死/未入池** | 只有 `railgun`/`laserEye` 会花珠；`beadSpendW` 发奖 4 次 / 6000 局，属"机会≈0 ⇒ 要改配方不是改口径"（`FINDING-2026-12-05-bead-loop-b1`）。要再推只能动 `--ecoMix/--ecoPreset/--penDeadElec` |
| 队列 C（多稀有键覆盖） | 12-04 裁定 | **C1 已拒/未入池；C2–C4 不开** | `armor` 49 次归因 → 0 格 ⇒ `--unlock` 只改探索期；**零先验键教不进**是三批共同结论（`FINDING-2026-12-05-arm-breadth-c1`） |
| **覆盖队列 D/N/M/P/R/Q/S/T** | 12-05 续班 | **已收口/未入池**（5 枚过 `--dry`，等白班裁带位与换槽） | 目标从"每键深度"改回**跨包覆盖率**，尺换成**逐局可得性**（`game-availability.mjs`，新列族 `gk*`/`av_*`/`home_*`/`nHome`）；账见 `FINDING-2026-12-05-game-breadth-and-coverage` ‖ **别再开 PPO 加剂量臂（S 证明不单调）与蒸馏臂（Q 三枚全负）** ‖ 名单外键走 `--shapeKey + --shapeModes`（T1 正例：`ring` 家 40→78%） |
| **白班两裁**（12-05 留） | 用户 | **② 已落地 · ① 已撤回并换案** | ① 「每键深度」被用户 12-05 否掉（刷深度 = 造没用的专才包），目标仍是**跨包覆盖率**，但改吃**逐局可得性**新尺 ⇒ 案见 `PROPOSAL-2026-12-05-coverage-caliber`（`POOL_QUOTAS` 现在吃 120 局累加 + 自对局，属在册锚，待裁）；② 在册成员裸续训入口闸**已上**（`requirePayoff` 第 ③ 条，T20 钉住） |
| **对局内可得性线（新尺 + 队列 D/N/M）** | 12-05 03:5x–04:3x | **活**（臂已判，池未动） | 尺 `training/proto2/game-availability.mjs`（新列族 `gk*`/`av_*`/`home_*`/`nHome`）；基线与判定见 `FINDING-2026-12-05-game-breadth-and-coverage` ‖ 可推的是**已有 ≥15% 雏形的 (包,键) 对**，零/薄先验别再开臂（C1 + D5 + N3 三次独立失败） |
| 训练侧 Phase 3.1（`curse#blocked`） | — | **已收口/未入池** | 机制代码已回滚，实验补丁在仓外 quarantine；不重开同一剂量，除非有新机制 |

## 二、当前交接

- **12-05 03:5x–05:1x（续班 · 用户方向修正）**：新造**逐局可得性**尺（`game-availability.mjs`，三条自证 ‖ `--prod=1` 吃玩家档 ε）‖ 量出**池的覆盖率有 3.5× 是纸面的**（每局非ジ种类中位 4 vs 并集 14；产品 ε 档并集 18 ⇒ 差距 4.5×，**且与评估温度无关**）‖ `requirePayoff` 加第 ③ 条（在册成员裸续训 = 响亮拒绝）‖ **D/N/M/P/R/Q/S 七波 40+ 枚臂**：
  ① 归因找到正确的因——**`payoffW` 只给硬编码名单发奖**（`ppo-worker.mjs:411`），名单外（ring/bigT/holo/curse/jinshield/firestorm）改不动 ⇒ 按名单重下 R 队列的样本外预测，命中 **6/6**（按"即时/铺垫"只有 1/6）；
  ② 量程这一课——60 局/格重量后**"成家"从 8 枚压到 4 枚**（1σ≈6.5pt，20 局档的跨线不算）；
  ③ **`M2`/`P7`/`P8`/`P6` 四枚过了 `promote --dry`**（五道地板 + G4/G5 + 自检），全是原地替换自己母本；`D6` 三把尺全赢却被 **G5 双模式阻断**；
  ④ **现池可推面已见底**：名单内 × 家高 25–49% 的对全池只有 9 个，本夜 9 个做完 ⇒ 再涨要改归因面（9 → 35+ 对）或 coldstart。**池未动**、**未发布**。
- **12-04/05 夜（本版 `v2.2.7`，第五～第十批）**：闭环判定线抬到 50%/75% 并收成单一来源 · 回合上限差一已修（`>=`→`>`）· 规则指纹纳入 `js/train/policy2.js` · 2P 阶梯注册成新列族 `pool:2p` · 臂的落盘记录补齐归因字段（含 `arenaShare`、`shapeHits`、`beadSpendEvents/Bonus`）· 两道入口闸（宽度 + payoff）· `map-table-selftest` 去假红 · 废臂报告出库（对账后只挪 2 枚，E2 是 map 节点留档）。**池未动**、**未发布新版**（`v2.2.7` 仍是 12-04 白天那次入池的版本号）。
- **发布**：最近一次发布仍是 `v2.2.0`（`8345025b`，`gates`/`pages` 绿；5 枚 hard 换 `DGW64-PPO / MNW64-ECO / PROTW64-ECO / TAR9W64-FIX / PGW64-ECO3`；训练工作流 `training.yml` 已删除 `442a870b`）；`v2.2.7` 的池换代在 `65af2aa7`，**未打 tag / 未出 Release**（按规矩要点名）。
- **池**：**36 枚（`hard 16 / soft 20`）**；规则指纹 **`2c3a6ca8`**；`champion-map/data/skill-report/` = 池 36 + E2 map 节点 = **37 份**。
- **训练侧**：PPO 跨环境多技能（`--ecoMix`/`--unlock`/`--unlockProb`/`--payoffW`/`--shapeKey`）；
  ⚠ **12-05 实测**：拿在册成员当 `--up` 做**无 `payoffW` 的裸续训**会把它自己的稀有键洗掉（`PROTW64-ECO3-PPO` 的 `proto` 12 格 → **0 格**）
  ⇒ 续训默认带 `--payoffW≥0.4` 是本批唯一净正向操作结论；`train.mjs --selftest`（38 条 + 六腿 + 浏览器↔训练逐位同分）与 `knobs --check`（暗键 0）本地通过；CI 不跑训练。
- **起点宽度（开臂前必查）**：现役池 **19/36 枚仍是 `hid2=24`** ⇒ 一律先 `widen-pack --hid2=64`（实测 `max|Δlogit|=0.00e+0`、扩容后 Stage 1 与在册读数逐格相同）。**"36 枚全是 19681 参数"是误述。**
- **文档**：`docs/research/` 新增 `PLAN-2026-12-04-overnight.md`、`FINDING-2026-12-04-curse-ablation-a1.md`、`FINDING-2026-12-05-bead-loop-b1.md`、`FINDING-2026-12-05-arm-breadth-c1.md`、`evidence-2026-12-04-closure-recalc/`、`evidence-2026-12-04-arms/`。
- **artifacts 审计（12-02 18:xx）**：`docs/artifacts` **919 个跟踪件/179.6 MB**；`dedupe-artifacts --audit` 为 **965 包 / 947 权重 / 10 重复组 / 11 份 tracked 冗余 / unregistered=0**；池 34/34 覆盖全绿。11 份冗余实测**不能按 dedupe 清**（`kept/MANIFEST` 双登记 + 既有 211 条断链）⇒ 已回滚，仓库无 artifacts 删除。
- **仓外（两批合账，按 §24 只挪不删）**：12-02 的 52 个未跟踪 v2.2.0 中间件（9.8 MB）在 `cleanup-2026-12-02-v220`；29 个 git 跟踪脚本/证据（0.8 MB）仍留 `scratch/`；`_pruned-20261202`（173.6 MB）在回收站，唯一副本 3451 件/743.2 MB 留 quarantine。12-04 批：G0 测试件在 `cleanup-2026-12-04\scratch-g0\`，4 枚未入池分片在同目录 `js\pool-packs\`；本夜新臂（`A1*` `A3*` `B1*` `C1*`、`TMS5W64`、`TNW64`）留在 `scratch/arms/` 待收工同批出库（`registry.tsv` 无名）。

## 三、历史

- 旧活线表的完整历史在归档快照里；当前表只保留“现在谁在哪条线上”，不再重复十月的逐日追记。
- 任何需要旧分支/旧 worktree 结论的读法：先看归档快照对应行，再到 `docs/research/archive/2026-12-02-doc-sweep/` 找同日期的 HANDOFF/RESULTS。
