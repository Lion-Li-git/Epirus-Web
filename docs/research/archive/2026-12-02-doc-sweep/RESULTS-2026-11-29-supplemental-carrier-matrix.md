# RESULTS · 2026-11-29 · 补充载体备份矩阵

> 完成时间：2026-11-29 06:50（UTC+8）。
> 规则指纹：`c61298e6`；夹具：`fx-pool1126d`；池保持 35 枚 `hard 17 / soft 18`。

## 1. 结论

**简单“绿色底座 + 单/双键受限蒸馏”不足以稳定制造唯一载体备份；本轮没有产生新的入池候选。**

- `taunt` 是唯一先在探针阶段通过的键，但完整 Arena B 验收为 `−5.1671pt`，仍淘汰。
- `purify / transfer / mine / proto / laserEye` 均出现核心键覆盖为 0，说明这些键道不能靠当前 120 步受限蒸馏可靠点亮。
- `rod / soft purify` 首件即出现同族数值梯度结构红，未获得 Stage 1 资格。
- `armor/tank` 在 soft/hard 两条底座上都能点亮覆盖，但都伴随胜率下降与高废珠，未过低废门。
- `cannon` 只部分兑现且胜率不足；`miniT` 靶向线此前也已全败。

## 2. 探针矩阵

| 目标 | 底座 → 教师 | selftest3 | Stage 1 关键读数 | 裁定 |
|---|---|---|---|---|
| hard proto | PG-DR → PH-S2(proto,holo) | 绿 | `proto0 / holo36 / win49.83%` | ⛔ |
| hard mine | PG-DR → MN-PG(mine) | 绿 | `mine0 / win47.75%` | ⛔ |
| soft taunt | L1B-S1200 → TN-S5(taunt) | 绿 | `taunt20 / win49.50%` | 探针通过 |
| soft taunt 完整验收 | 同候选 | 绿 | Arena B `−5.1671pt` | ⛔ |
| soft laserEye | L1B-S1200 → LE-S2(laserEye) | 绿 | `laserEye0 / win49.58%` | ⛔ |
| soft rod | L1B-S1200 → TF2-RD(rod) | **红** | 未跑 Stage 1 | ⛔ 首件止损 |
| soft purify | L1B-S1200 → PUR-DR(purify) | **红** | 未跑 Stage 1 | ⛔ 首件止损 |
| hard cannon | PG-DR → PG-CN(cannon) | 绿 | `cannon6 / win44.83%` | ⛔ |
| hard transfer | PG-DR → TF-DR(transfer) | 绿 | `transfer0 / win36.83%` | ⛔ |
| soft armor/tank | L1B-S1200 → TK-FS4(armor,tank) | 绿 | `armor45/tank15 / win45.67% / 废78.38%` | ⛔ |
| hard purify | PG-DR → PUR-DR(purify) | 绿 | `purify0 / win50.58%` | ⛔ |
| hard armor/tank | PG-DR → TK-FS4(armor,tank) | 绿 | `armor38/tank16 / win47.50% / 废93.44%` | ⛔ |

## 3. 方法论结论

1. **覆盖与强度不是同一件事**：armor/tank 与 taunt 都证明覆盖可蒸出来，但胜率、废珠或 Arena B 会翻车。
2. **键道有结构差异**：rod/purify 的梯度红不是随机噪声，两次独立探针同族复现；后续应把结构红当硬止损，不靠加步数掩盖。
3. **零覆盖键不能靠放大教师份额硬买**：mine/proto/transfer/laserEye/purify 的 0 覆盖说明当前采集或键道设计没有形成有效梯度，继续扫 frac/lr 价值低。
4. **下一轮方向**：若继续做载体备份，应优先设计“单键课程 + 明确状态窗 + 分拆蒸馏 + 独立降废 PG”，而不是重复当前 120 步双键模板。

## 4. 池与候选

- 本轮所有产物均未入池；池表、顺序、规则指纹、线上 bundle 未改。
- `SOFT-TAUNT-PROBE` 已完整验收淘汰，不再是白班候选。
- `DR-R3E` 的当前池 LOO 单独记录，作为高废但是否承担强度角色的后续判据。
