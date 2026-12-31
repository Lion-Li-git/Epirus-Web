# HANDOFF — 2026-12-31 夜班工具与口径小修交接（23:00 前 · 只修低风险工具/文档，未动池与判据）

> 背景：外部研究诊断后，用户授权「把这些容易修好的东西修复一下」。本班**未改任何权重、池表、在册读数、`rulesFingerprint` 输入文件、`seat-rule.CELLS` 格数或 §155.2 原表**，`git diff` 不含 `.bak` / `pool-members.tsv` / `bundled-*.js`。
> 诊断中的完整训练与池生态建议（`temp` 对齐、`placeW`/`privCritic`、生态位取代 JSD 配额等）**未在本班实施**，仍需用户/后续班单独立项。

## 一、已落地修复

### 1. `tools/arena-6seed-backfill.mjs`（今晚 6 种子计划核心工具，原为未跟踪新件）
- **修复子集覆写丢表**：旧版用 `--packs=` 跑子集会把 `OUT` 覆写成只有子集行。现引入 `knownPacks`（旧 `OUT` 同指纹行 ∪ 本次目标），`flushTable` 输出全集；`--packs` 子集原地补跑安全。
- **修复伪 6 种子 `rShortMean`**：`reused-nf6` 原先只有 `s82200` 一粒有 `rShort`，却写出单种子 `rShortMean` 且 `seeds=6`。现 `rShortMean/Med/SD` 与 `rLong*` **只在满 6 粒有限值时输出**（否则留空），表尾 `fp` 后新增 **`nShort` / `nLong`** 两列记录真实有效粒数。
- **修复 `--recompute-nf` 续跑跳过**：现 `RECOMPUTE_NF` 下，已有 6 粒有限 `rAll` 但缺 `rShort` 的行**只把缺 `rShort` 的种子排进任务**（无需 `--fresh`、不重跑全量 `rAll`），并在重跑时自证新旧 `rAll` 偏差 `≤0.01pt`（超差拒绝混灌，exit 1）。不带 `--recompute-nf` 的原默认路径行为不变。
- **PLAN 同步**：`PLAN-2026-12-31-overnight-6seed.md` 已同步上述说明、验收条件（判 `rShort` 必须先看 `nShort=6` 且 `rShortSD` 非空）与实测工期提醒（12 并发实跑吞吐约 `0.64 seed/s`，全库 6947 任务需预留 **约 2.5–3 小时**，命令内旧 `@7.2s` 公式的 70 分钟偏乐观）。

### 2. `training/proto2/selftest3.mjs` 腿 C 双步长复核
- 原逻辑固定 `EPS=1e-5` 中心差分 + 任意 1 坐标超 `1e-3` 容差即红，误杀跨过局部 ReLU 折点的单点。现对超差坐标自动用 `EPS2 = 1e-6` 重算中心差分，沿用**同一 `1e-3` 相对容差**与重算的 ulp 地板复核：复核吻合记 `cKink`（打印前 3 格明细、汇总计数）豁免；仍超差照计 `cBad`。豁免上限 `50` 格（超过仍判红防整层不可导夹缝滥用）。
- **实证**：池成员 `MR-HL-R1` 原先 exit 8（参数 6963 在 `rff1` 段单点超差，EPS=1e-6 下解析与数值 `-1.514250e-2` 全同），现 **exit 0、仅豁免 1 格**；基准包 `EQ-S4-E9` 照常 **exit 0 且 0 豁免**。注入 `+0.02` 真导数偏置的 mock 自证测试**仍返回 8（牙未丢）** ⇒ **`MR-HL-R1` 现可作梯度训练底座**。

### 3. 覆盖汇总单位混印与文档/注释腐烂
- `tools/pool-skill-coverage.mjs`：`OK`（达标格数）与旧 `short`（欠票数）原来混印成 `OK 57 / 缺口 4`。现终端印 **`OK 57 格 / 未达标 3 格（共欠 4 票）`**，JSON 与 `tiers` 新增 `miss` / `cells` 字段（`delta` 亦新增 `miss`）；**`short` 数值与 `--fail-on-drop` 判据完全未改**（`--base=HEAD --fail-on-drop` 实测 exit 0）。`README.md` 对应现状表述已同步。
- 池表真源路径更正：`docs/POOL-CONTRACT.md` 与 `tools/pool-add.mjs` 注释/日志/报错串里的旧路径 `champion-map/pool-members.tsv` 改为真实路径 `champion-map/data/page/pool-members.tsv`（`MAP` 常量原本就是正确路径，仅文字漂移）。
- `training/README.md`：`--poolOppPreset=current` 说明同步代码现状（`loadCurrentPoolOpps()` 动态读池表 `hard` 带，非写死 7 枚老包）。
- `docs/METHODOLOGY.md` §155 开头：加「现行执行口径指针」框，说明现行池链执行的是 12-20 T1(2/3)/T2(1/2)/T3(1/4)/T4(1)（真源 `tools/gap-lib.mjs`），解释 `armor`/`laserEye`/`mine` 等所在 T3 档与 `RULER.kind='none'` 不看真闭环的细节，并说明 `OK`/`miss`/`short` 单位。未改 §155.2 原表。
- 纯注释澄清（零行为改动）：`champion-map/seat-rule.mjs`（明确 `CELLS` 只前 6 格进 `seatKill`，第 7 格不进，改属改在册判据；注明增量复用下 `poolSig` 恒真及脚本变更须全量重测）、`js/train/evo.js`（`econBase` 与 `computeCost` R64 / `hasPurgeable` 关系，及删菜单影响训练 softmax 分母）、`js/pool-draw.js`（`scriptMix.p` 实际循环逻辑：命中至 `cap` 即停、依次取 `sids`，第 1 席必为 `ids[0]`）。

## 二、明确未动（避免越权 / 改在册锚）
- `FINGERPRINT_FILES`（`rulesFingerprint`）未加 `bots.js`/`evo.js`/`pool-draw.js`——加了会改当前指纹 `7da4f9a6`，导致全仓在册读数与 canonical 表判过期。**改人席原型/`evo` 后手工跑 `node tools/pool-seat-canonical.mjs --force`（不带 `--incremental`）重测**。
- `seat-rule.mjs` 的 `CELLS` 维持 6 格；`POOL-CONTRACT` 的「本机包优先压池」裁定未动。
- 未重烘 `champion-map/index.html` 或改 `viewer.mjs` 中的旧路径提示字符串。

## 三、验证记录（全部为门禁，未跑整轮）
- 语法 `node --check`：上述全部改动 `.mjs` / `.js` 通过；`node training/knobs.mjs --check`：旋钮册新鲜、暗键 0。
- `node training/train.mjs --selftest`：exit 0（含 selftest2 41 条、selftest3、browser-parity）。
- `node tools/arena-6seed-backfill.mjs --dry` 与 `--selfcheck-only`：均通过（`--selfcheck-only` 未写任何文件；临时目录 E2E 测过默认复用/子集补跑不丢行/幂等 0 任务/篡改 `rAll` 拒收四场景）。
- 定向门：`--part=meta-repo`（12/12）、`--part=meta-lint`（3/3）、`--part=ship-pool`（D234 1/1）、`--part=probe-libs`（4/4）全绿；`node tools/smoke.mjs` → `SMOKE OK`、`JS errors: (none)`；`node tools/pool-add.mjs --audit` → `bad:[]`。
