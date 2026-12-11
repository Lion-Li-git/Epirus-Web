# FINDING · 2026-12-11 S9 全绿但真池弱：门线与 5P 高分不等于可入池

> 起点：用户 12-11「测一下行为风格，不要训完后又变成一样了」。S9 = S7 起、A6W64 教师、`5:long@3` 长桌专项（3600 个 long 样本）蒸馏 300 步。

## 一、读数

| 项 | S9 | P27 | P6 | 说明 |
|---|---:|---:|---:|---|
| G4 long / G4 multi | 7.3 / 2.3 | 69.7 / 17.0 | 59.3 / 34 | S9 全过 |
| G5 long / G5 multi | **6 / 2** | 72 / 14 | 19 / 29 | S9 全过 |
| `promote --dry` | **全绿** | 2 项阻断 | 1 项阻断 | — |
| 5P 980 局 1st | **59.8%**（top2 76.8） | 57.4% | 32.0% | S9 最高 |
| 真池 place multi / long | **34.58 / 38.96** | **73.96 / 79.58** | 48.12 / 46.46 | S9 反而最低 |
| 场A atk+refl / 承受 / 胜率 / 局长 | 52.3 / 1.37 / 100% / 17.4 | 54.4 / 0.57 / 100% / 10.3 | 21.9 / 2.65 / 33% / 26.7 | 两种风格 |
| Stage-1 并集 / JSD 最近邻 | 15/30 / **0.0491** | — | 21/30 / — | S9 不是近重复，但覆盖窄 |

## 二、结论

- S9 把 long G5 从 70 压到 **6%**，完整 dry 全绿，980 局 5P 59.8%，行为 JSD 0.0491（不是克隆同一张脸），**看起来像可入池候选**。
- 但真池 place **34.58 / 38.96**，比 P6（48/46）和 P27（74/80）都低——它在**考卷/5P 脚本桌**上强，在真池里不强。
- 这就是“对着考卷训练”的典型：G4/G5/5P 都过，真池行为却差；**门线和 5P 不能当唯一验收**。
- P27 是另一极端：真池 74/80 最强，但 G5 long 72%；S9 修了 G5 long，却把真池强度换掉了。两枚都不能入池。

## 三、下一步

1. **入池验收以真池 place 为主尺**（至少和 dry/5P 并列），JSD 只作多样性/近重复检查，不作为强度替代。
2. 若继续训练：以 P27 为强度底座，只在 long 状态做**小剂量**修正并持续监控真池 place；不要再用全绿 S9 这种“考卷包”。
3. S9 保留为负结果（全绿但真池弱），不登记、不换包。

## 四、复现

```bash
node tools/promote-champion.mjs scratch/arms/Z0-S9-LONGTABLE.bak --dry
node tools/eval-5p.mjs 980 5 77010 scratch/arms/Z0-S9-LONGTABLE.bak
node tools/probe-pool.mjs --subject=scratch/arms/Z0-S9-LONGTABLE.bak --place
node tools/pool-behavior-distance.mjs --candidate=champion-map/data/skill-report/Z0-S9-LONGTABLE.json
```
