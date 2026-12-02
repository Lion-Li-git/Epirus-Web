# RESULTS · 2026-11-29 · hard `transfer` 绿色备份探针

> 完成时间：2026-11-29 06:40（UTC+8）。
> 预注册：[`PREREG-2026-11-29-hard-transfer-probe.md`](PREREG-2026-11-29-hard-transfer-probe.md)。
> 基线：`main@67e03b7d`，规则指纹 `c61298e6`，夹具 `fx-pool1126d`。

## 1. 结论

**探针失败：`transfer` 仍为 0，胜率也大幅下降，不能作为 `TF-DR` 的备份。**

- 产物 `HARD-TRANSFER-PROBE.bak`（`74c19ec4ada760d5`）血统为 `PG-DR → 120 步受限 transfer 蒸馏`，`selftest3` 六腿全绿。
- Stage 1 `winRate=36.83%`、并集 22、`transfer=0`、废珠 `30.77%`。
- 预注册要求 `transfer≥10 / win≥50% / union≥17 / 废≤45%`，仅并集与废珠过线，核心覆盖与胜率失败。
- 不跑 promote、人席或入池，不扫教师份额、学习率或 seed。

## 2. 读法

1. **键道完全没有兑现**：transfer 从底座 0 到 0，受限蒸馏没有点亮该键。
2. **底座强度被严重稀释**：胜率从 `PG-DR` 的 `52.17%` 降到 `36.83%`，说明本次 transfer 标签污染了主策略。
3. **不能替代唯一载体**：`TF-DR` 仍是 hard 唯一有效 transfer 载体（`transfer=29`）。
4. **不再追加实验**：核心端点已失败；白班若继续，应另立“transfer 单键课程或不同绿色底座”预注册。

## 3. 产物处置

- 产物保留在 `scratch/arms/HARD-TRANSFER-PROBE.bak`，未入池。
- Stage 1 报告复制到本夜证据目录。
- 池表、顺序、规则指纹、线上 bundle 均未改。
