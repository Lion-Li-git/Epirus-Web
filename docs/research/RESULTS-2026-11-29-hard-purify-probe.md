# RESULTS · 2026-11-29 · hard `purify` 绿色备份探针

> 完成时间：2026-11-29 06:50（UTC+8）。
> 预注册：[`PREREG-2026-11-29-hard-purify-probe.md`](PREREG-2026-11-29-hard-purify-probe.md)。
> 基线：`main@0829f09`，规则指纹 `c61298e6`，夹具 `fx-pool1126d`。

## 1. 结论

**探针失败：`purify` 仍为 0，不能作为 hard purify 备份。**

- 产物 `HARD-PURIFY-PROBE.bak`（`392b58d5cc50ef25`）血统为 `PG-DR → 120 步受限 purify 蒸馏`，`selftest3` 六腿全绿。
- Stage 1 `winRate=50.58%`、并集 17、`purify=0`、废珠 `49.28%`。
- 预注册要求 `purify≥4 / win≥50% / union≥17`，仅胜率与并集过线，核心 purify 失败。
- 不跑 promote、人席或入池，不扫教师份额、学习率或 seed。

## 2. 读法

1. **键道没有兑现**：即使改用覆盖更强的 PUR-DR 教师，purify 仍为 0。
2. **不是结构问题**：产物可梯度续训，失败发生在策略覆盖。
3. **不能替代唯一载体**：`PUR-2P` 仍是 hard 唯一有效 purify 载体（`purify=1`）。
4. **不再追加实验**：核心端点已失败；白班若继续，应另立“purify 单键课程或不同绿色底座”预注册。

## 3. 产物处置

- 产物保留在 `scratch/arms/HARD-PURIFY-PROBE.bak`，未入池。
- Stage 1 报告复制到本夜证据目录。
- 池表、顺序、规则指纹、线上 bundle 均未改。
