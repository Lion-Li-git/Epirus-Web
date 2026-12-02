# 活线登记（谁在哪条线上做什么）· 单一来源

> **快照：2026-12-02 13:35（从 `date` 现读）** · 当前版本 `v2.1.63` · `main` 的 HEAD 一律用 `git log -1 --oneline` 现读，本表不写死 SHA。
>
> 2026-10-27 的旧全表（344 KB）已归档：[archive/2026-12-02-doc-sweep/LIVE-LINES-2026-10-27.md](archive/2026-12-02-doc-sweep/LIVE-LINES-2026-10-27.md)。
>
> **更新纪律**：① 每班开头把自己的行改成“活/parked/已并”，动了哪条线写清；② 改状态不必进 CHANGELOG、不必升版本（这是文档面，不是判据）；③ 时刻从 `date` / 产物 mtime 取，不顺着叙事估钟；④ 主工作树 `D:/code/Epirus-Web` 常驻 `main`，实验自开 worktree。

## 一、现在的线

| 线 | 归属 | 状态 | 继续做之前的入口条件 |
|---|---|---|---|
| `main` | 公共脊柱 | **活** | 主工作树常驻这里；当前 HEAD 用 `git log -1 --oneline` 现读，本表不写死 |
| 训练/规则/池研究线 | — | **无活跃研究分支**（v2.1.63 后收口） | 当前结论见 `CHANGELOG.md`、`docs/research/PLAN-2026-12-01-next-phase.md`、`docs/METHODOLOGY.md`；历史流水在 `docs/research/archive/` |
| 训练侧 Phase 3.1（`curse#blocked`） | — | **已收口/未入池** | 机制代码已回滚，实验补丁在仓外 quarantine；不重开同一剂量，除非有新机制 |

## 二、当前交接

- **发布**：`v2.1.63` 已发布（`04bb9d8f`）；训练工作流 `training.yml` 已删除（`442a870b`）；研究流水已归档（`f5788d43`）。
- **池**：34 枚（`hard 17 / soft 17`）；规则指纹 `d6f9e421`；线上 bundle meta 已同步。
- **训练侧**：PPO/Net2WiderNet 训练栈已入 `training/proto2/ppo-train.mjs` 等；训练自检走本地 `node training/train.mjs --selftest` 与 `node training/knobs.mjs --check`，CI 不再自动跑。
- **文档**：`docs/research/` 根 12 份（新增 `AUDIT-2026-12-02-artifacts.md`）；11 月流水在 `docs/research/archive/2026-12-02-doc-sweep/`。
- **artifacts 审计（12-02）**：`docs/artifacts` 914 个跟踪件/177 MB；`dedupe-artifacts --audit` 为 960 包 / 942 权重 / 10 重复组 / 11 份 tracked 冗余 / **unregistered=0**；池 34/34 覆盖全绿。11 份冗余实测**不能按 dedupe 清**（`kept/MANIFEST` 双登记 + 既有 211 条断链）⇒ 已回滚，仓库无 artifacts 删除；完整记录见 `AUDIT-2026-12-02-artifacts.md` §五。
- **仓外**：`scratch` 未跟踪实验产物已整体挪到 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-02\scratch`；29 个 git 跟踪脚本/证据（含 registry 在册的 `scratch/arms/GD16m-D1.bak`，0.8 MB）仍留在 `scratch/`。quarantine 内曾判“可清”的 `_pruned-20261202`（4690 件/173.6 MB，含 11 份 dedupe 副本）已移入回收站；`quarantine-prune` 复核可清 0，唯一副本 3451 件/743.2 MB 仍留仓外。

## 三、历史

- 旧活线表的完整历史在归档快照里；当前表只保留“现在谁在哪条线上”，不再重复十月的逐日追记。
- 任何需要旧分支/旧 worktree 结论的读法：先看归档快照对应行，再到 `docs/research/archive/2026-12-02-doc-sweep/` 找同日期的 HANDOFF/RESULTS。
