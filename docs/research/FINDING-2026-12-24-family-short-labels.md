# FINDING · 2026-12-24 家族标签缩短（地图左侧过宽）

## 起因
用户截图反馈左栏一长串、特别长的家族名需要缩短；当时最长48字符（fam27），其次45/43/42。

## 改法
- 仅改 `fam_label`，不改成员归属。覆盖长度≥31字符的12个族（含旧1.8族共享标签的成员，共548行）；所有标签压到 ≤29字符。
- 映射（长度→）：27 `PPO-base·续训与融合（12-24）` 21；25 `PPO·技能提效与2P多风格（12-14→21）`24；24 `PPO·位次/零威胁纠偏（12-13→23）`22；26 `v3·obs6 迁移线（12-20）`18；11 `env/guardSpam·v7（10-08→11-03）`29；19 `obs6.5 蒸馏·MX/协同/R3E（11-16→26）`29；13 `蒸馏根 L5/CB/D + gen3（11-01→05）`28；15 `GA 强化·行为课程（obs3b 11-07→09）`26；21 `Clipped PPO 产线（12-01→06）`24；22 `PFSP/齐刷与多技补全（12-06→08）`22；9 `现代基线 g400–1200（09-27→10-17）`27；18 `obs6 冷启/V3·EQ（11-14→18）`23。
- 分类器同步：`family-classifier.mjs` 的 `methodLabel(ppo,*)` 改成短标签唯一词（ppo-zpen='PPO·位次/零威胁纠偏', eff2p='PPO·技能提效与2P多风格', pfsp='PFSP/齐刷', base='PPO-base'），method-label tier 改为 `label.includes(lbl)`，不再依赖长句/箭头。`probe-family-classifier.mjs` selftest通过；实测 V3-AR2/D1F1/W2R/MX8C→27(method-label), W2R3/MX8C2→27(parent), CMB15→24, HP12→25；soup仍按原规则unknown-method需显式fam。
- 计划与完整改动：[family-label-plan.tsv](evidence-2026-12-24-family-short-labels/family-label-plan.tsv)。
- 验证（12-24 22:0x）：apply通过；registry/page-lineage/unified的2.0 `fam`+`famLabel` mismatch=0，registry 2.0最长标签29字符（原48）；`rebuild-map` exit0、105 PASS/0 FAIL；页面 index 已含短标签且无旧长标签；D234、D205通过；`node tools/probe-family-classifier.mjs` selftest OK；git diff --check通过。