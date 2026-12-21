# FINDING · 12-21 晚接手：AB 趋势未刷新与家族分类核查

> 调研起于 18:06（Asia/Shanghai）。工作树/远端均为 Gemini 的 `5d8f764b`（v2.4.6），先只读复核再修了趋势刷新。

## 1. AB 趋势未刷新的根因与修复

- 现象：`champion-map/trends.html` 仍停在 02:11 的 `v2.4.0` 版本，页内写 `数据 data/unified.tsv（1099 枚）`；当前 `unified.tsv` 有 1136 行、非 `archived` 应为 **1112 枚**（原页面已落后 13 个非 archived 节点，含下午新增 8 包）。
- 根因：`champion-map/rebuild-map.mjs` 在 12-19 的 `9cb1b3cc` 重构为 `build-unified → viewer → shot` 三步后，**不再调用 `champion-map/pipeline/build-trends.mjs`**；全仓只有文档/历史 evidence 提到旧调用，没有入口会自动刷新 trends。
- 修复：在 `rebuild-map.mjs` 的 `build-unified` 后接回 `node champion-map/pipeline/build-trends.mjs`（步骤 ②，viewer/shot 顺延为 ③/④）；已重跑 `node champion-map/rebuild-map.mjs --skip-shot`，生成新 `trends.html`（**1112 枚**，776.5 KB），其他产物与检查无额外变化。
- 防复发：`tools/gates/ship-pool.mjs` 的 D234 新增 ⑩g：`trends.html` 页内枚数必须等于当前 unified 非 archived 行数（当前 1112），并断言 `rebuild-map` 源码仍含 `pipeline/build-trends.mjs` 调用。

## 2. 新包家族分类：现行算法一致，但有历史混族/标签失真

- 8 个下午新包（`V3-D1221-{CS-DG,EFF3,CS-CMB,P4CH,HP12,BEAM}`、`V3-MIN2`、`V3-PRO2`）在 `registry.tsv`、`page/lineage.tsv`、`unified.tsv` 三处 fam/fam_label 逐行完全一致，无表间漂移；`reclassify-family.mjs --ids=<8 ids>` 干跑 8/8 给出与在册相同的 fam，均为 matched（距离 0.083–0.203 < 0.32），所以不是 12-21 落表或漏跑 reclassify 的问题。
- 真正可疑的是历史分类语义：fam28 标签为 `2.0 obs6 PPO 强化→技能提效与2P多风格 PPO 行为分支（12-14→16）`，但按 `regimeOf(meta)`（12-16 v2.3.20 引入）其 34 个有特征成员里 **18 个 ppo-eff2p + 16 个 ppo-zpen**（16 个 zpen 中 7 个是下午新包，另 9 个是之前已有的 CMN2/MX8/EFF2 等）。下午新包都是 `zeroThreatDefPen=0.10–0.12`、`placeW=0`、`holoPen=0` ⇒ regime=ppo-zpen；标签却仍写“技能提效与2P多风格”。这是 v2.3.20 为减家族数把 12-14→16 混装的 Fam25/26 并进 Fam28 后留下的历史混族，regimeOf 拆分上线时未重分类/改名。
- `V3-D1221-HP12` 归 **fam25**（label `2.0 obs6 Clipped PPO 产线（12-01→06）`，48 人：45 个 ppo-base + 3 个 ppo-eff2p）是因父本 `HOLO-P12-s7` 在该族且同 regime；它不是按下午的迁移线 fam29（`bagFix=1+seqOutV2=1`）归，和其“由旧 HOLO-P12-s7 出发”的源记录一致。
- 结论/建议：现有自动分类输出与在册值一致，**不是落库 bug**；但旧混族让“标签/regime 不一致”的观感成立。要根治需要一次显式的家族重整决定（二选一：①全 fam28 改成包容两范式的真实标签，仅更名不改 fam 号；②把 fam28 的 16 个 ppo-zpen 拆到新族并同法处理 fam25 的 3 个 eff2p，再跑 reclassify/rebuild-map）。这会改历史图颜色/家族号，本轮只诊断未擅动；本轮已做的是趋势刷新修复，不动分类数据。
