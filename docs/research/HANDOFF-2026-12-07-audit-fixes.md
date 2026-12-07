# HANDOFF · 2026-12-07 审计后修复（P0 已入池，P1/P2 已落）

> 起跑 12:33 CST。范围：P0 armor 13/13、P1 训练对手池、P2 8P 终局进 CI，以及 README 珠可见性修正。工作区改动未提交、未推送。

## P0 · armor 13/13（已完成）

- 入池 **V2-COMBO2P-ARM-PPO**（hard，wid `7c785afbf242aa06`），顶 **PROTW64-ECO3-PPO**；池回到 26 枚（hard 13 / soft 13）。
- 训练：`COMBO2P-TRANS-PPO` 注 armor 60 步 → 回血（seed 9801/9802）→ `wastePen=0.30`（9803）→ 定向 `beadburst/guardgun` 3000 局（9805）修 G4。
- 2P 98.13%（最差 62.5，过门）；Stage-1 并集 23、`armor 7 / proto 15 / transfer 15 / taunt 94`；`promote --dry`：G4 long 34.7 / multi 38（线 60），G5 带档 8 / 1，座位 12.1pt。
- 覆盖：§155 十项零倒退，armor 12→13、transfer 8→9、taunt 9→10；珠闭环 8→8（不倒退）。PROTW 不在夹具窗口，**无需 bump 夹具/全池重扫**。
- 证据：`scratch/arms/P0-COMBO-ARM-D5-9805.bak`、`scratch/skill-report/P0-COMBO-ARM-D5-9805.json`、`scratch/logs/p0-promote-d5.log`。

## P1 · 训练对手池迁 h64（已完成）

- `training/proto2/ppo-worker.mjs`：`POOL_OPP_PRESETS={legacy,current}`，默认 `current`（A6W64-MINE-PPO / V2-DG-MIR4-PPO / V2-ECO3-MIR-BAL3 / V2-ECO3-ARM-PPO / DG-PG2-ECO-A6 / P12a2-TANK-2P / V2-COMBO2P-ARM-PPO 七枚 h64）。
- `ppo-train.mjs` 新增 `--poolOppPreset=legacy|current`（`--poolOppPaths` 仍优先），写入 `SNAP_KEYS`；缺任一包响亮失败。
- 验证：`selftest2` 38/38；`current`/`legacy`/默认 各 48 局完成；`training/train.mjs --selftest` P1–P8 全绿。

## P2 · 8P 终局进 CI（已完成）

- `.github/workflows/gates.yml` browser 档新增 `battle-test --players=8`（5P 步之后、map-selfcheck 之前，`if: always()`）。
- 本地顺序验证：5P `BATTLE OK` → 8P `BATTLE OK`（13 回合、0 JS 错误）。

## README / 版本

- README：对手蓄能珠只显示“持珠”、类型按规则隐藏；当前边界改为“8P 终局已有自动回归”。
- 版本 **v2.2.23**：README / index.html / CHANGELOG 三方一致；缓存戳 `epirus242`（index + pages.yml）。
- CHANGELOG 已点名新产物 `V2-COMBO2P-ARM-PPO.bak`（D82）。

## 已验证

- `pool-add --audit`：26 枚、hard 13/soft 13、untracked 0、dupWid 0、seatKilledAuto 0。
- `coverage-whatif`：armor 13/13、taunt 10、transfer 9，十项全达标，倒退键 0。
- `check-canonical-seat`：26 枚 × 1 对通过。
- `measure-point --bake`：add-point 完成、rebuild-map 105 PASS。
- `np-test --part=meta-repo`：13/13（D8/D82/D230 全过）。
- `training/knobs.mjs --check`：全集 35、在用 33、暗键 0。

## 未做

- 移动端触控目标（23–25px）与 ARIA。
- `file://` 10.4MB 整表拆分。
- 代码 LICENSE（需用户选许可证）。
- 未推送（按 AGENTS §10）。
