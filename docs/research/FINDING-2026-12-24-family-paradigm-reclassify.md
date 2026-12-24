# FINDING · 2026-12-24 家族按训练范式重整（新增 fam27）

## 结论与口径
- 用户 21:28 明确：家族是训练范式分类；可微调原名和日期范围，最多拆两个新族、最好只拆一个。
- 12-22 后新包把 fam24 从 ppo-zpen 的 26 枚扩成 49 枚；其中新增 9 ppo-zpen、8 ppo-base、6 soup（META 无 solver）。旧 24 标签的 zpen 纯度被破坏。
- 处置（只动 family，不改池成员/权重/版本）：新增唯一新族 **27**，收走 16 枚 PPO-base 后继/融合件；24 回到 ppo-zpen 主体；26 回退到原 29 枚 `bagFix=1+seqOutV2=1` 迁移线；25 纯 ppo-eff2p 无新增，不动；23 的零先验冷启路线保留（把日期延到实际最新 12-23）。

## 最终成员/标签
- fam23=22：`2.0 obs6 零先验冷启（12-10→23）`（实际 ts 12-11→12-23；新增6枚V3-Z0-P38系保留在'零先验'路线内）。
- fam24=36：`PPO·位次/零威胁纠偏（12-13→23）`。35枚可判 META 全 ppo-zpen + 1枚 CMBS（soup；两个源 CMB5/CMB13 都 ppo-zpen）；移出下方13枚。
- fam25=21 不动：全部 ppo-eff2p；12-22后无新成员。
- fam26=29：还原为 12-20 的迁移线（老29枚）；移出新增 D1H1F/D1F1/D1M1F 3枚到27；标签保持原 `v3·obs6 迁移线（12-20）`。
- **fam27=16**：`PPO-base·续训与融合（12-24）`。成员：V3-AR2,V3-W2R,V3-W2R3,V3-MX8C,V3-MX8C2,V3-AR15C,V3-W2R4,V3-MX8R2（8枚 META ppo-base），V3-AR13F,V3-AR15F,V3-W2R3F,V3-MX8CF,V3-MX8C2F,V3-D1H1F,V3-D1M1F（7枚 soup，无solver），V3-D1F1（1枚 ppo-base）。合计 ppo-base 9 + soup 7。

## 为什么这16枚算同一条新范式
- 8枚base + D1F1：meta=solver PPO+GAE、无 placeW/zeroThreatDefPen；属于12-22后去位次/零威胁罚的 PPO-base 续训。
- AR13F/AR15F/MX8CF 是融合（soup）件，无独立 solver META；按后12-22 base 续训主支/主要融合来源归27（AR13F 0.6 AR13; AR15F 0.5 H6B/0.5 AR15; MX8CF含MX8C base），不留在宣称 zpen 的24。W2R3F/MX8C2F两个源均为base；D1H1F/D1M1F的D1父为ppo-base。只有CMBS两个源都是zpen，留24。
- 分类器已同步：methodLabel('ppo','ppo-base')='PPO-base' 并在标签中用 includes 匹配，后续新 ppo-base 自动归27而非跳回21/22。只读反查（排除目标后 buildFamilyProfiles）：AR2,D1F1,W2R,MX8C -> method-label27；W2R3/MX8C2 -> parent27；其余带soup父本者仍需显式`--fam`（classifier原本 unknown-method 限制，未改）。
- 自动分类器老族22内仍有老 base/eff2p、23仍按零先验路线、26迁移线含不同后训练recipe，是原有历史混合，本次不动；只清 point-in-time 最新的 PPO-zpen/base新分支。

## 应用与验证
- 计划：[family-plan.tsv](evidence-2026-12-24-family-paradigm/family-plan.tsv)（74行） → `node champion-map/pipeline/reclassify-family.mjs --plan=... --write` 更新 registry + page/lineage；然后 rebuild-map。
- 改前 registry/lineage 备份在 ignored `scratch/_pre_family_paradigm_registry.tsv` / `...lineage.tsv`；计划可由 git revert。
- 验证（12-24 晚）：`rebuild-map` exit0、`105 PASS / 0 FAIL`；registry/page lineage/unified 对2.0逐id `fam`+`famLabel` mismatch=0；D234 1/1 通过；D205曾因我新CHANGELOG bullet里裸 `D1` 被误抽成门号假红，改成反引号包住 `V3-D1F1` 并移除裸D1后 1/1 通过。可判 META 的 9 枚新27成员经 `reclassify-family --ids` 反查全部归回27（AR2/D1F1/W2R/MX8C method-label，W2R3/MX8C2 parent；其余soup需显式fam）。
> 22:05 后标签已缩短：24→`PPO·位次/零威胁纠偏（12-13→23）`、25→`PPO·技能提效与2P多风格（12-14→21）`、26→`v3·obs6 迁移线（12-20）`、27→`PPO-base·续训与融合（12-24）`；分类器词表同步改短。详见 FINDING-2026-12-24-family-short-labels.md。
