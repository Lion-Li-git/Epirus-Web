# RESULTS · 2026-11-29 · hard `armor/tank` 绿色备份探针

> 完成时间：2026-11-29 06:50（UTC+8）。
> 预注册：[`PREREG-2026-11-29-hard-armor-tank-probe.md`](PREREG-2026-11-29-hard-armor-tank-probe.md)。
> 基线：`main@0829f09`，规则指纹 `c61298e6`，夹具 `fx-pool1126d`。

## 1. 结论

**探针失败：覆盖达标，但胜率与废珠都未过线。**

- 产物 `HARD-ARMOR-TANK-PROBE.bak`（`6cc9d57a1de237c6`）血统为 `PG-DR → 120 步受限 armor/tank 蒸馏`，`selftest3` 六腿全绿。
- Stage 1 `winRate=47.50%`、并集 21、`armor=38`、`tank=16`、废珠 `93.44%`。
- 预注册要求 `armor≥25 / tank≥8 / win≥50% / union≥17 / 废≤45%`，仅覆盖与并集过线，强度与经济失败。
- 不跑 promote、人席或入池，不扫教师份额、学习率或 seed。

## 2. 读法

1. **覆盖再次兑现**：armor/tank 从底座 0/0 提到 38/16，说明双键蒸馏本身能点亮角色。
2. **经济失败更严重**：废珠从底座 21.43% 升到 93.44%，与 soft 同族探针的 78.38% 一致，属于稳定的“覆盖换经济”失败形态。
3. **不能替代唯一载体**：`TK-FS4` 仍是 hard 唯一有效 armor/tank 载体。
4. **不再追加实验**：核心硬门已失败；白班若继续，应另立“armor/tank 分拆蒸馏 + 降废 PG”预注册。

## 3. 产物处置

- 产物保留在 `scratch/arms/HARD-ARMOR-TANK-PROBE.bak`，未入池。
- Stage 1 报告复制到本夜证据目录。
- 池表、顺序、规则指纹、线上 bundle 均未改。
