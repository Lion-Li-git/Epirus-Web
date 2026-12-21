# 2026-12-21 家族重整证据

起点：`d5d8bdfa`（已含 AB 趋势修复；此时活跃 obs6 家族17个）。由用户 18:26 授权拆族并检查旧族合并候选。

## 按顺序应用的计划（reclassify-family.mjs --plan=<...> --write）
1. `family-plan.tsv`（29行）：全库26个 `ppo-zpen` 从 fam27/28/29 汇总移入新 fam30（开始无合适号）；fam25 的3个 `ppo-eff2p` HOLO-P12-s7、HL-P18HP-s7、V3-D1221-HP12 移入 eff2p 族。
2. `family-merge-plan.tsv`（111行）：fam20→fam19（合并，新标签 2.0 obs6 冷启/V3·EQ路由底座（11-14→18））；fam22+fam23→fam21（合并，新标签 2.0 obs6.5 MX/协同/DR-R3E 蒸馏线（11-16→26））；fam20/22/23 从此无成员。
3. `family-renumber-plan.tsv`（76行）：满足 viewer §E466（fam号↑必须最早ts↑）——临时 fam30(zpen,最早12-13) 改为 **28**；原 fam28(eff2p,最早12-15) 改为 **29**；原 fam29(迁移线,最早12-20) 改为 **30**。
4. `family-relabel-plan.tsv`（21行）：fam29 标签日期 `12-14→16` 更新为 `12-14→21`（新并入3枚 eff2p 中最新的 HP12 为12-21）。

最终：活跃 obs6 家族 **17→15**（fam19=43, fam21=68, fam24=33, fam25=45, fam26=46, fam27=18, fam28=26 all zpen, fam29=21 all eff2p, fam30=29 migration）。

证据与距离：`docs/research/FINDING-2026-12-21-evening-trends-and-family-audit.md` §3。
验证：node champion-map/rebuild-map.mjs 全部（shot 105 PASS / 0 FAIL）；D234 1/1；registry/lineage/unified 逐 id fam+fam_label 0 mismatch。

## 18:34 连续编号
5. `family-compact-plan.tsv`（286行，用户18:34要求去掉合并后的空位）：21→20、24→21、25→22、26→23、27→24、28→25、29→26、30→27；0–19不动。最终 registry distinct fam **0–27 连续**（28个号）；上面第1–4步的 28/29/30 属压紧前编号，最终分别为 **25/26/27**。活跃 obs6 15族最终为19,20,21,22,23,24,25,26,27。

## 18:38 用户令：合并 obs3b/obs5 旧族（按训练参数）
6. `old-merge-15-16-17-plan.tsv`（41行）：fam15+16+17→fam15（41枚，标签 `2.0 GA/行为课程线（obs3b→obs5 · 11-07→12）`）。依据见 `docs/research/FINDING-2026-12-21-oldfamilies-param-merge.md`；fam14(KD蒸馏,9)、fam16(原fam18 GD6蒸馏,4) 参数不同且元数据不全，不并。
7. `old-merge-compact-plan.tsv`（333行）：再次压紧——18→16,19→17,20→18,21→19,22→20,23→21,24→22,25→23,26→24,27→25；0–15不动。最终 registry fam **0–25 连续**（26个号），活跃2.0家族 **15→13**：obs3b/obs5只剩 fam13(50)、14(9)、15(41)、16(4)。
