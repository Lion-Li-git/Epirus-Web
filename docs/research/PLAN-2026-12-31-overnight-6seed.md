# PLAN — 2026-12-31 通宵班：全库 Arena 6 种子补齐（Plan B）

> 基于 **`v2.4.47 / epirus326 / 2cf53f9d / poolSig=085451be02ef / fx-pool1231a / 24=hard12/soft12`**。
> 目的：消除图上单种子 `s82200`（`SD≈8.16pt`、极差中位 `21.52pt`）带来的强度倒挂误判与筛选幸存者偏差，并同步落盘 `rShort / rLong` 的 6 种子均值/中位/SD，彻底区分“真强包 vs 偏科长程怪兽 vs 种子抽奖”。

## 一、工期与规模（已真机实测）
- 机器：`18` 逻辑核（`Intel(R) Core(TM) Ultra 7 251HX`）
- 单核实测 `arena-eval --dose=page --epoch=1214`（528 局 `short + long`）：`v2.0 ≈ 7.97s/seed`、`v1.8 ≈ 6.76s/seed`、加权均耗 **`7.22s/seed`**
- **Plan B 口径**（[`tools/arena-6seed-backfill.mjs`](../../tools/arena-6seed-backfill.mjs)）：
  - 直接复用 [`arena-noise-floor-1214.tsv`](../../champion-map/data/arena-noise-floor-1214.tsv) 现行指纹 `fp=7da4f9a6` 的 6 种子（**`100` 枚**，`source=reused-nf6`，不伪造缺项 `rShort/rLong`）；
  - 复用 `exam4n-arena-page-1214.tsv` 无指纹新行（`GMS-78`/`M4U-55` 等 **`133` 枚**）的 `s82200`，补跑 **`s83200..s87200`（5 粒新种子）**；
  - 其余 **`1,047` 枚**旧指纹行（`e5a3c84f` 等，早于 12-22 规则指纹切换）自动重测完整 6 粒（`source=fresh6`），一次性把全库 `1,280` 枚拉齐到同一现行规则指纹 **`fp=7da4f9a6`**；
  - **实测总任务**：**`6,947` 次 `arena-eval`**。命令内 `@7.2s/seed` 公式仍按旧单核参数估 `~70 min`，但 12-31 本机 12 并发实跑 24 池包 120 任务吞吐仅 **`~0.64 seed/s`（单任务摊 ~18.6s）**，按此吞吐外推 **需预留约 2.5–3 小时**（避免与前台高负载并行）。
- **列族合规（`AGENTS §8`）**：新表独立落盘 [`champion-map/data/arena-6seed-1214.tsv`](../../champion-map/data/arena-6seed-1214.tsv)，**不静默覆写 `exam4n-arena-page-1214.tsv` 的旧 `arR` 列**，也不并发 append `arenaB-conditions-1214-page.tsv`

## 二、执行步骤
1. **预检（<5s）**：
   ```bash
   node tools/arena-6seed-backfill.mjs --dry
   ```
   确认 `目标包=1280`、`复用nf6=100`、`复用s82200=133`、`全新6粒=1047`、`待跑种子任务=6947`、`规则指纹 fp=7da4f9a6`。

2. **正式起跑（自动先跑 3 枚接线自证 `≤0.01pt`，失败即停；支持任意中断后续跑）**：
   ```bash
   node tools/arena-6seed-backfill.mjs --jobs=12
   ```
   - 每完成 20 个种子原子刷盘一次 `arena-6seed-1214.tsv` + `arena-6seed-1214.tsv.ckpt.jsonl`；
   - 若中途意外中断，**直接原命令重跑**即自动续跑；全部完成后自动清理 `.ckpt.jsonl`。
   - **可选（已修复原地补跑安全）**：如果通宵班还想顺手把 24 枚池成员（不加 `--packs` 则为全部 `reused-nf6` 行）的 `rShort/rLong` 也补齐，可加跑：
     ```bash
     node tools/arena-6seed-backfill.mjs --jobs=12 --recompute-nf --packs=$(node -e "console.log(require('fs').readFileSync('champion-map/data/page/pool-members.tsv','utf8').trim().split('\n').slice(1).map(l=>l.split('\t')[0]).join(','))")
     ```
     （12-31 已修工具三个坑：①`--packs` 子集跑**不再把全表覆写成子集**；②`--recompute-nf` 下已有 6 粒 `rAll` 但缺 `rShort` 的行**只补缺的种子**（无需 `--fresh`），并自证 `rAll` 偏差 `≤0.01pt`；③`rShortMean/rLongMean` 只在满 6 粒有效值时填写，未补时留空并如实记 `nShort/nLong`。）

3. **跑完验收（<5s）**：
   - 核对行数：`arena-6seed-1214.tsv` 数据行 = `1,280`、`seeds=6`、`fp=7da4f9a6`；
   - **判 `rShort/rLong` 前必须核对 `nShort=6`、`nLong=6` 且 `rShortSD/rLongSD` 非空**——未加 `--recompute-nf` 补跑前，`reused-nf6` 行的 `rShortMean` 诚实留空（`nShort` 为 0 或 1），严禁拿空值或单种子去判倒挂；
   - 核对池 24 枚 `hard` / `soft` 在 `rAllMed`、`rShortMean`、`rLongMean` 三列上的中位数与倒挂对数（并确认 `MR-HL-R1` / `FS-CS7-MT2` / `EH-F65` 的长短分化）；
   - 按 `AGENTS §8`：**如需把 6-seed 均值/中位接到 `champion-map/index.html`，另开新列/新显示项**（如 `arR6` / `arMed6` / `arSD6`），不覆写原 `arR`。

4. **顺手留出时间推进下一步主目标（池稳定 `24 = hard 12 / soft 12`）**：
   - 集中攻克**最后 4 个 `hard` 技能缺口**：`laserEye 2/3 | cannon 2/3 | mine 1/3`；
   - 重点关注偏软的 `hard` 末尾三枚：`GMS-78`（6s `42.2`）、`FS-TR-BT3`（`53.0`）、`V3-CMBS`（`44.3`，`rShort=20.1`），尽量在补票时同步把强度拉升，扩大 `pool:multi hard→reg` 的安全裕度（现 `3.40σ`）；
   - **已关闭线勿重开**：不单开全息洗涤线（`negHolo(<0)=123`，`≤0=142`）；`JSD<0.02` 克隆已清零（`0/276`）。

## 三、收工检查
- 提交前跑定向门禁（`AGENTS §9/§30`）：`meta-repo`、`meta-lint`、`ship-pool`、`audit-register-coverage`、`node tools/arena-6seed-backfill.mjs --dry`；不跑无理由整轮门禁。
- 写好收工 HANDOFF，更新 `CHANGELOG.md` / `README.md`（若改了产品/地图输出）。
