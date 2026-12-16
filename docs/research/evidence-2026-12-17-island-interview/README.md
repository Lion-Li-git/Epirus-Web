# 证据盒：外岛面试 `Z0-P23-RICH` → `ISL5` → `ISL6`（2026-12-17 01:36–02:0x）

配套正文：[`OVERNIGHT-2026-12-16-diversity.md`](../logs/OVERNIGHT-2026-12-16-diversity.md) §十六～§十九，
口径条款：[`METHODOLOGY §157–§159`](../../METHODOLOGY.md)。

## 本盒回答的问题

现役 27 枚里最紧的一对是 0.0265（`V2-E3B-F60-PPO` ↔ `COMBO5K-MULTI-PPO`），而 §159 判定"造外岛要新血统"。
那就先查**在盘还有没有可用的新血统**，再把最远的那枚按 §157 的剂量配方面试一遍，看它离准入还差什么。

## 文件清单

| 文件 | 是什么 | 尺 |
|---|---|---|
| `far-shape-inventory.mjs` | 清册生成器：`behavior-signatures.tsv`（87 维）到池最小距离 × 现读 `packArr` 长度 | 只读，`node scratch/far-shape-inventory.mjs 400 25` |
| `z0-screen.log` | 上面那条的实测输出（1,012 枚 / 在盘 644 / 现形状 76） | — |
| `wave13.log` `wave13b.log` | 冷启动存量件的两波空跑：`ppo-train` rc=2 拒旧宽度 ‖ widen 后 19,531 ≠ 19,681 | 训练未起跑 |
| `run-wave14.sh`…`run-wave17.sh` | 四波臂的**完整命令**（配方差异都写在头注里） | 父本/剂量/桌形逐条可对账 |
| `ISL5-RICH-s{7,9}-2p.log` | 2P 考卷 40 局（准入用的产品门） | 20 基准 × 40 局 |
| `ISL5-RICH-s{7,9}-2p80.log` | **同一枚的 80 局复跑**（§158 的"整整齐齐 50.0%"检验） | 20 基准 × 80 局 |
| `ISL6-RICH-s7-2p.log` `ISL6-RICH-s7-2p80.log` `ISL6-RICH-s9-2p.log` | 加 `mix` 席后第三轮的考卷，40 局与 80 局并排 | 同上 |
| `ISL6-RICH-s7-dry.log` | `promote-champion.mjs … --dry` 全文（**只诊断，未换包**） | F / G4 / G5 三道阻断的原文 |
| `probe-mix-gap.mjs` | 同 seed 逐局归因量具（照 `evo.js:345-352` 的 `oneGame` 装配，多加交换比/伤害来源/珠经济三栏） | 200 局 × 换边 |
| `run-wave16.sh` | `mix` 席数剂量曲线的臂脚本（×5 / ×7，2P 一律 80 局） | — |
| `probe-fieldA.mjs` | 便宜版 F 门读数（只调 `aggressionProfile` 印 `fieldA.atkWithReflect` + §E481 分辨率），替代一次约 10 分钟的 `promote --dry` | 4 席猛攻 × 100 局 |

## 三条结论（每条都指向本盒原件）

1. **形状换代把冷启动存量线踢出了产线**：`16,411 = obs6 无 modeBias`，规范主线 `16,561 = obs6 + modeBias`
   （[`training/README.md:108`](../../../training/README.md)），`widen-pack` 只补 hid2 ⇒ `19,531`，**永远不等于 19,681**。
   所以"新血统"只能指现在从头跑的臂，`docs/artifacts/obs6-coldstart/` 那批是研究素材。
2. **面试有效，但差三格**：`Z0-P23-RICH` 的 2P 从 71.25% / 最差 20.00% 提到 `ISL6-RICH-s7` 的 96.81% / 最差 46.25%，
   而牌面距离**没被强度吃掉**（母本 0.1522 → 0.1580，比今晚入池的 `STYL-MX8CN-P3` 的 0.1093 更远）。
3. **40 局尺会把噪声记成过门**：同一枚 `ISL6-RICH-s7`，40 局是"最差 55.00% ‖ 过门=是"，80 局是"最差 46.25% ‖ 过门=否"。
   ⇒ 这条与 §13 的 `tankline/heavyfire`（80 局仍**恰好** 50.0%）方向相反：那格是座位对称的地板，`mix` 这格是真劣势。
