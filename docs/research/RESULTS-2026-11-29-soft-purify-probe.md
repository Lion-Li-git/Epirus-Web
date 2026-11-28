# RESULTS · 2026-11-29 · soft `purify` 绿色备份探针

> 完成时间：2026-11-29 06:35（UTC+8）。
> 预注册：[`PREREG-2026-11-29-soft-purify-probe.md`](PREREG-2026-11-29-soft-purify-probe.md)。
> 基线：`main@86b49def`，规则指纹 `c61298e6`，夹具 `fx-pool1126d`。

## 1. 结论

**探针首件 `selftest3` 红，立即淘汰；未跑 Stage 1。**

- 产物 `SOFT-PURIFY-PROBE.bak`（`1582068c4b1cd86c`）血统为 `L1B-S1200 → 120 步受限 purify 蒸馏`，参数 16561。
- `selftest3` 腿 A/B/D/E/F 通过，腿 C 数值梯度出现大量解析非零、数值为零的失配，最坏相对误差 `1.00e+0`。
- 失败形态与 `SOFT-ROD-PROBE` 同族，说明受限单键蒸馏在某些键道上会触发结构化梯度失配；本臂不续训、不扫参。

## 2. 读法

1. **失败在结构而非覆盖**：没有拿到判断 purify 策略覆盖的资格，不能把“未测”写成“purify=0”。
2. **不能替代唯一载体**：`PUR-DR` 仍是 soft 唯一有效 purify 载体（`purify=6`）。
3. **不再追加实验**：首件已触发硬止损；白班若继续，应另立结构修复或不同底座预注册。

## 3. 产物处置

- 产物保留在 `scratch/arms/SOFT-PURIFY-PROBE.bak`，未入池。
- `selftest3` 原始回执留在本夜证据目录。
- 池表、顺序、规则指纹、线上 bundle 均未改。
