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
- 18:26 用户已授权执行拆族，并按“别让家族太多”要求清点合并候选；实际执行见 §3。

## 3. 18:26 后执行：ppo regime 三分 + 有证据的旧族合并

> 编号说明：本节 3.1–3.4 提到的是压紧前的中间编号；18:34 用户要求去掉合并后的空位后，最终编号已整体压紧为连续 0–27，映射见 §3.5。标签/成员关系不变。

### 3.1 拆分（先全池统一，不只拆下午新包）
- 先实测“只移 fam28 的 16 个 ppo-zpen”会被 auto-classifier 按 transition/method-label 分回 fam29（含 T1B2/W2）或 fam27（含 T8 等），因为那些族里也有 ppo-zpen；所以把 **全 registry 全部 26 个 ppo-zpen**（fam27 8 + fam28 16 + fam29 2）统一移入独立新族。
- 三个 ppo-eff2p 从 fam25 移入 eff2p 族：`HOLO-P12-s7`、`HL-P18HP-s7`、`V3-D1221-HP12`；fam25 剩 45 枚全 ppo-base。
- 拆分后：ppo-zpen 26 全一族，ppo-eff2p 21（原18+3）一族，fam25 45 全 base。
- 计划文件（按顺序应用）：`docs/research/evidence-2026-12-21-families/family-plan.tsv`（29行）。

### 3.2 旧族合并（只做高证据的，保留方法界线）
- 用与 `family-classifier.rankVectors` 相同的 feature 标准化计算质心/最近成员距离（obs6 2.0 有特征成员）：旧族19–24中最相似候选：21–22 centroid=0.077 / min=0.103；23–24=0.100/0.049；22–23=0.114/0.077；21–23=0.144/0.103；19–20=0.159/0.000；22–24=0.160/0.068。
- **合并1**：fam20（V3/EQ路由底座22枚）并入 fam19（冷启/v7蒸馏底座21枚）→ **fam19 43枚**，新标签 `2.0 obs6 冷启/V3·EQ路由底座（11-14→18）`。证据：父本19→20有5条，同为11-14→18早期obs6底座，质心0.159在旧族对中排前五（min=0，存在近重复特征 OBS6E9/BASE-E9-MB5）。
- **合并2**：fam22（协同与单技补洞34枚）+ fam23（DR-R3E15枚）并入 fam21（MX/早融合19枚）→ **fam21 68枚**，新标签 `2.0 obs6.5 MX/协同/DR-R3E 蒸馏线（11-16→26）`。证据：父本流20→21、20/21→22、22→23；21–22最相似(0.077)，22–23(0.114)，21–23(0.144)；都是 obs6.5 的 supfit/pg早期蒸馏线。
- **保留** fam24（33枚 PG 珠闭环载体线）：与23行为最近(0.100/0.049)且父本23→24有11条，但方法构成 pg-ridge17+pg-mean11+supfit4 与纯 supfit 的23不同；属于方法界线，本轮不并，留作候选。
- **不动** obs3b/obs5 旧族13–18（自动归族只支持 obs6，无同尺特征），以及 25/26/27/29/30 的剩余非 zpen 成员（各自范式/PFSP/迁移线标签不同，强并会再次混标签）。
- 计划文件：`family-merge-plan.tsv`（111行：19/20→19，21/22/23→21）。

### 3.3 重编号（页内 §E466 强约束）
- 第一次全 rebuild 页内自检抓到：numeric fam 顺序必须与“该行真显示成员最早 ts”同向。新 zpen 族最早 12-13 早于原 eff2p族 12-15、迁移线12-20 ⇒ 编号30放末尾违规（104 PASS/1 FAIL）。
- 按时间序重排：**ppo-zpen族→28（12-13→21）**、原ppo-eff2p族→29（并把标签日期延为12-14→21）、v3迁移线→30（12-20→）。`family-renumber-plan.tsv` 76行（三族循环换号）；`family-relabel-plan.tsv` 21行（fam29 标签日期）。
- 重跑完整 `node champion-map/rebuild-map.mjs`：**105 PASS / 0 FAIL**（35s）。

### 3.4 最终口径（registry 全量）
- 2.0/obs6 家谱从 **17→15 个活跃家族**（新增 ppo-zpen 族；fam20、22、23 三个号退役；新族重编号为28、原28→29、原29→30）。
- 最终：fam19=43，fam21=68，fam24=33，fam25=45(base)，fam26=46，fam27=18，fam28=26(zpen)，fam29=21(eff2p)，fam30=29(迁移线)；obs3b/obs5的13–18不动。
- 验证：registry/lineage/unified 全量逐 id fam+fam_label 0 mismatch；全库无旧标签残留；rebuild-map 全 pass。

### 3.5 18:34 用户令：压紧编号，去掉空位
- 合并后 registry distinct fam 为 `0..19,21,24..30`，中间缺20/22/23。用户令取消空位。
- 计划 `family-compact-plan.tsv`（286行）按原顺序整体压紧：**21→20（并入后的 MX/协同/DR-R3E 族，68枚）、24→21、25→22、26→23、27→24、28→25（ppo-zpen 26枚）、29→26（ppo-eff2p 21枚）、30→27（迁移线29枚）**；0–19 不动。
- 最终全 registry 家族号 **0,1,…,27 连续无空位**（28 个号；活跃 obs6 15族最终为 fam19/20/21/22/23/24/25/26/27；原obs3b/obs5的13–18不动）。
- 该映射保持原本的时间序（原号升序），所以 §E466 页内自检仍通过。完整 rebuild-map **105 PASS / 0 FAIL**；registry/lineage/unified 逐 id fam/fam_label 0 mismatch。

> 18:38 更新：用户随后指出 obs3b/obs5 家族仍偏多；已再合并 fam15+16+17→15 并再次压紧编号（18→16…27→25），最终 registry fam 0–25 连续、活跃2.0家族13。最新口径见 `FINDING-2026-12-21-oldfamilies-param-merge.md`。
