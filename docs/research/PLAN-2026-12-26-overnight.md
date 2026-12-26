# PLAN — 2026-12-26 通宵班（`23:25 → 07:00+08:00`）

> 基线：[`2e0883d5`](https://github.com/Lion-Li-git/Epirus-Web/commit/2e0883d5)（`v2.4.26` / `epirus305`，`poolSig=97cb5ea0ad1f`，Actions `gates` + `pages` 双绿）。
> 旋钮配置仅引用 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)。
> 硬约束：`hard 13 / soft 13` 配平、`invited=0`、零 `--invite`/`--seat=`/`--arena=0`、不碰 `CHARGE_MIN_EP`/`--penDeadElec`、不用 `shapeKey=mine`、不单包狂刷 `laserEye`、新包不带 `ARM-` 前缀、`AGENTS §34`（旧包带内均值漂移仅提示不阻断）。

## 一、起跑盘面

- **池规模**：`26` 枚（`hard 13 / soft 13`），`OK 44 / 缺口 29`（`hard OK 21 / short 18`；`soft OK 23 / short 11`）。
- **分带 `floor` 中位**：`hard 74.46 [20.75, 129.62]` vs `soft 16.89 [-33.98, 56.52]`（差 **`57.57pt`**）。
- **阶梯**：`16/16` 正序分离，**`≥6.29σ`（`6.29σ–31.75σ`）**。
- **剩余缺口**：
  - `hard`: `bigT 4/7 | laserEye 2/4 | firestorm 3/4 | holo 1/4 | taunt 3/4 | cannon 1/4 | miniT 2/4 | mine 2/4 | purify 0/1`
  - `soft`: `railgun 5/7 | holo 1/4 | miniT 2/4 | mine 3/4 | purify 0/1 | dualGun 0/1 | mirror 0/1`
- **关键结构倒挂**：`MN-AR13-H60[soft]`（`floor=31.49, 2P 98.75%`）全面强于 `MN-CM6-P11[hard]`（`floor=20.75, 2P 95.78%`），但直接互换因 `hard:ring 7→6`、`hard:railgun 7→6`、`hard:cannon 1→0`、`soft:holo 1→0` 撞 `ΔOK=-2`。

## 二、分波次目标与策略

### Wave 1（P0 并行推进，目标 3–4 枚翻绿）
1. **P0-1 · `hard:taunt 3→4/4 OK`**：主攻 **`ARM-PRO2-V2`**（`taunt r=85.7%`；**跳过**已证伪的 `TN-ECO-P5/P6`），进攻混合对手池 + 轻 `payoffW` + 必要时 `--unlock=taunt` 提剂量。
2. **P0-2 · `hard:cannon 1→3/4` & `hard:ring 7→8/7`（解耦 `MN-CM6-P11`）**：
   - **`CS8-HUMANX4B`**（`floor=96.62`）：`cannon r=58.7%`（距 `60%` 仅差 `1.3pt`！）
   - **`BT-AR15-S30`**（`floor=56.39`）：`cannon r=62.5%`（已过率线，只差剂量）、`ring r=100%`（只差剂量）
   - **`MN-A6-U1S55`**（`floor=129.62`）：`ring r=64.6%`（只差剂量）
3. **P0-3 · `hard:firestorm 3→4/4 OK`**：把今日 `FS-CS7-S65` 验证通过的 **`--isFix=1 --unlock=firestorm@0.40` 两段课程**（先保 `curse#landed` 出火，再剪 `curse#blocked`/孤咒）迁到有 `curse` 量的 `hard` 包（优先 `BT-AR15-S30`，补住 `defreflectgun` 和 `bigT/proto`）。

### Wave 2（P1 晋升 + 解除 `MN-CM6-P11` 倒挂）
- 过全闸（Stage 1/2、`promote --dry`、2P、canonical 人席）后阶段性提交推送。
- 一旦 `hard:cannon` / `hard:ring`（+1 `hard:railgun`）拿到余量，解决 `MN-CM6-P11` 倒挂（要么续训升级 `MN-CM6-P11` 至 `floor ≥45` & `2P min ≥75%`，要么下放 `CM6-P11` 并保持 `soft:holo` 备份）。

### Wave 3（P1 扩覆盖 + P2 工具卫生）
- **`hard:bigT 4→5–6/7`**：优先 **`FS-TR-P1`**（`bigT r=90.0%`，纯差剂量），用 `0.70 母本 + 0.30` 同盆 `soup` 配方。
- **`soft:purify 0→1/1 OK`**：从 `PR-LEW-SD2-P3/S55` 或 `V3-DIV-LEW-P1`（`purify r=100%`）走**高探索多样性**新臂（`temp=0.72` + 轻 `dmgW` + `entW`），勿重扫已撞墙的线性 `P3+P6/P7` 融合。
- **P2 工具卫生**：
  1. 排查 `ppo-worker.mjs` 里 `shapeKey=dualGun` 无 `shapeHits` 的问题；
  2. 统一 `tools/pool-skill-coverage.mjs`（`T4=1`）与 `tools/pool-swap-whatif.mjs`（`ceil(n/10)=2`）口径。

## 三、已证伪清单（本班不重跑）
`TN-ECO-P5/P6`、`BT-P4C-P1`、`DG-HL-P1`、`MT-CS7-P1`、`PR-DIV-P1`、`PR-LEW-SD2` 线性融合、`MN-CS10-P1/U1`、`MN-M2C-P1`、`MN-RGM3-P1`、`MN-V2MA-P1`、`MN-A6-P9`、`FS-HP12`、`FS-ECO`、`FS-CS7-U1`。

## 四、节奏与收工
- 每批训练完立即用 Stage 1/筛选脚本快验，达标就走完整入池链并阶段性提交推送；
- `06:15` 前收口最后一波晋升与阶梯，`06:30–07:00` 补 `HANDOFF`、确认 CI 双绿、留清晰早报。
