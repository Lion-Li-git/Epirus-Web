# RESULTS · 2026-11-29 · 2P 阶梯复核与 DG-PG2 诊断

**结论：2P rule 5000 局复核通过；DG-PG2 的 long 场B 没有相对 FC-S1 退化；本轮不改池。**

## 1. 2P rule 5000 局

当前 v2.1.52 池（35 枚，hard 17 / soft 18），`--surrogate=rule`：

| 档 | 替身夺冠 |
|---|---:|
| hard | 33.1% |
| regular | 41.1% |
| simple | 52.4% |

与 600 局读数（33.3% / 41.7% / 54.0%）方向一致，差距在样本误差量级；2P rule 的保序不是 600 局小样本造成的。

## 2. DG-PG2 场B / 废珠

- `exam-fb` 100 局，base = `FC-S1`：
  - multi：DG-PG2 **3.82/局** vs FC-S1 0.84/局，`Δ=+2.98`，OK；
  - long：DG-PG2 **0.12/局** vs FC-S1 0.03/局，`Δ=+0.09`，OK。
- `probe-bead-loop --mode=long --eps=0`：DG-PG2 得珠 2 / 过期 2，样本 n=1，样本不足；long 几乎不走珠经济。
- `probe-bead-loop --mode=multi --eps=0`：DG-PG2 得珠 0；multi 也不走珠经济。
- 因此 Stage 1 的 56.3% 总废珠不是 long/multi 拖累；高废珠集中在别的桌形/夹具。当前先记录，不据此回退 DG-PG2。

## 3. 人席证据

`node tools/check-canonical-seat.mjs`：35 枚 × 1 对 canonical 表全部一致，见 [SEAT-EVIDENCE-CANONICAL.md](SEAT-EVIDENCE-CANONICAL.md)。

## 4. 产物
本文件只记录诊断；未改池、未改 bundle、未提交。
