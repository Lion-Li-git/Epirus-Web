# PREREG · 2026-11-29 · `PROTO-H1 → PROTO-H2`：解除 `hard proto` 红座单点（高剂量两段式）

> 立项时间：2026-11-29 12:02（UTC+8）。
> 基线：`v2.1.51`（`60f013d3`），规则指纹 `c61298e6`。
> 动机与差异化（`AGENTS.md §15`）：
> - `hard` 池仅剩 `T65-RINGBEAD` 一枚 `proto` 载体且为 `selftest3` 红座；
> - 昨晚 Qwen 的 `HARD-PROTO-PROBE` 用极轻 `groups=1200, steps=120, lr=1.5e-4, frac=0.35, dagger=0` 拿到 `proto=0`；对比先前真正炼出 `proto=8 / holo=29` 的 `PH-S2` 配方（`groups=1400, steps=160, lr=2e-4, teacher2frac=0.50` + Stage C 岭 PG），本臂直接采用高剂量 `frac=0.55, groups=1800, steps=180, lr=2e-4, dagger=1`，并在产出非零 `proto` 后接 `2400` 局 `ridge PG`。

## 1. 两阶段固定配方

- **Stage 1（`PROTO-H1`，`supfit-gd`）**：
  - `--up=docs/artifacts/PG-DR.bak --teacher=pack:docs/artifacts/PG-DR.bak`
  - `--teacher2=pack:docs/artifacts/PH-S2.bak --teacher2frac=0.55 --teacher2keys=proto,holo`
  - `--rareOnly=proto,holo,ring --rareFrac=0.35 --rolloutMode=game --objective=cand --dagger=1 --snapEvery=1 --keySplit=1 --shapeBal=1 --classPow=0.5 --classCap=6 --groups=1800 --steps=180 --lr=0.0002 --seed=20261163 --arenaShapes=2:standard@2,3:multi,5:multi,5:long@2,8:long --out=scratch/arms/PROTO-H1.bak`
- **Stage C（`PROTO-H2`，若出现 `proto >= 4` 绿快照则接续）**：`2400` 局 `ridge PG`，`--klModes=standard --klW=0.35 --klTilt=proto,holo,ring,drain --klTiltMul=3`。

## 2. 硬门

- 首件与终点 `selftest3` 全绿、`proto ≥ 6`、`holo ≥ 15`、`winRate ≥ 48%`、废珠 `≤ 45%`、`promote` 0 阻断、`seatKill=0`；任一不达标止损，不扫超参。
