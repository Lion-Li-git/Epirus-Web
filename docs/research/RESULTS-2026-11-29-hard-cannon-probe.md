# RESULTS · 2026-11-29 · hard `cannon` 绿色备份探针

> 完成时间：2026-11-29 06:45（UTC+8）。
> 预注册：[`PREREG-2026-11-29-hard-cannon-probe.md`](PREREG-2026-11-29-hard-cannon-probe.md)。
> 基线：`main@86b49def`，规则指纹 `c61298e6`，夹具 `fx-pool1126d`。

## 1. 结论

**探针失败：`cannon` 覆盖与胜率都未过线，不能作为 `PG-CN` 的绿色备份。**

- 产物 `HARD-CANNON-PROBE.bak`（`5d41677a0a83aca6`）血统为 `PG-DR → 120 步受限 cannon 蒸馏`，`selftest3` 六腿全绿。
- Stage 1 `winRate=44.83%`、并集 19、`cannon=6`、`ring=16`。
- 预注册要求 `cannon≥10 / win≥50% / union≥17`，仅并集过线，核心覆盖与胜率失败。
- 不跑 promote、人席或入池，不扫教师份额、学习率或 seed。

## 2. 读法

1. **键道只部分兑现**：cannon 从底座 0 提到 6，但未达到第二载体所需的 10 格。
2. **底座强度被稀释**：胜率从 `PG-DR` 的 `52.17%` 降到 `44.83%`，受限蒸馏带来明显策略漂移。
3. **不能替代唯一载体**：`PG-CN` 仍是 hard 唯一有效 cannon 载体（`cannon=21`）。
4. **不再追加实验**：核心端点已失败；白班若继续，应另立“cannon 单键课程或不同绿色底座”预注册。

## 3. 产物处置

- 产物保留在 `scratch/arms/HARD-CANNON-PROBE.bak`，未入池。
- Stage 1 报告复制到本夜证据目录。
- 池表、顺序、规则指纹、线上 bundle 均未改。
