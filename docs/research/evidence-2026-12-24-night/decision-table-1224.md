# Wave A 决策表（2026-12-24 夜 · 只读预演产出）

## 一、预演事实（全部现读，尺与桌见各行注脚）

| # | 事实 | 出处 |
|---|---|---|
| 1 | 26 枚逐枚 LOO：两带**没有任何"摘掉即跌破门槛"的键**；约束只剩 ⑦b ΔOK、Z0 相对 seatKill、多样性/去重 | `loo-votes-1224.txt` |
| 2 | 独票地图：hard 侧 5 枚有独享有效票（AR2=miniT、CMBS=taunt/transfer/rod、CS-DG=dualGun/mirror、LES-P2=laserEye、HP12=holo）；soft 侧只剩 CMB15=rod、D1M1F=holo | 同上 |
| 3 | 每键带间偏斜：transfer 有效 hard1:soft6、laserEye 1:4（用户点名属实）；hard 5 枚 100% 孤咒空贴（AR2/CS-DG/HP12/MX8R2/PRO2）+DUAL2 贴37爆10 | `band-skew-1224.md` |
| 4 | 净化机会分母：贴符桌窗口 0.47–0.57/局、**选净化率 74–83%**（19/23、16/19），平均清场 n=1.00（3 ジ 清 1 符 = 回 0 血）；无咒桌窗口=0（闸门自证）⇒ A3 是**机会+经济洞**，策略没有弃窗口 | `purify-opp-LEWP1.txt` |
| 5 | 8 枚退役/落选件重扫（fx-pool1224a 同代）+ 离池最近邻（closure-uses jsDiv）：**AR14F=P4CH 母女 0.0053、AR12=AR13F 0.0019、M4=AR2 0.0057、STYL=MX8R2 0.0361——四枚全是否决**（跨带母女与 M1B/CMN2 0.0070 同罪）；**CMB-9101 最近邻只有 MX8R2 0.0690（次近 0.0832）＝现役 26 枚之外最孤的可用件** | `cand-screen/*.json` + 本夜 jsDiv 现算 |
| 6 | CMB-9101 分带：6 seedBase 聚合 shortR **0.2449±0.034**（介于 Z0 .242 与 M1B .278 之间）⇒ 顶掉 M1B **降低** soft 带电平，方向上远离 Z0 悬崖 | `arenaB-conditions-1214-page.tsv` |
| 7 | whatif（M1B→CMB-9101）：cannon 3→3、mine 2→1、railgun 4→5、tank 用 7→8——**无一票发生 OK↔short 翻转**；代价=soft:mine 加深（该格本来 2/4 短，训练面 §四已判负，剩余载体 AR13F+hard CMBS 不构成整池清零） | `whatif-s1.txt` |
| 8 | 12-22 PUR4 其实**已在桌里塞了 cursestorm×2**（18 席中 2 席 + 2P@3 权重），6000 局仍只 8 次出手 ⇒ "给过一点环境≈没给"；本夜 PU-C 单变量加 `--ecoMix=0.4 --ecoPreset=curseChaos`，同 seed=20261604 同母本，**PUR4 自身就是无环境镜像臂**（§18 对照不重跑） | `V3-PUR4.bak.meta.json` |

## 二、裁决（§23 夜班直接执行，依据=§十口径+上表）

- **开（Wave B）**：`pool-batch-swap --retire=V3-Q1221-M1B --add=V3-CMB-9101:soft:fam26` —— 去重（拆掉 0.0070 母女对）+ 换入最孤件（0.069）+ 电平降（Z0 悬崖变宽）。人席闸由链 ③ 裁决，红则整链停。
- **开（Wave C）**：PU-C 单变量净化臂（已在跑，`arm-PU-C.log`）。判据（§155.5 口径）：训练 keyCounts.purify 与 Stage-1 uses 相对 PUR4（8 / u=1）显著抬升，且固定 A/B 尺净收益改善、2P/promote/seatKill 不退。**不因覆盖入池**——若达标也只作"环境给够能否救活死票"的机制读数 + 候补载体。
- **否**：AR14F→hard（母女否决）；AR12/STYL/M4/HLSOUP（同上或无补票价值）；A1/A2 补覆盖臂（§155.5"rod/purify 不设覆盖目标、dualGun/mirror 仍不追"）；摘 Z0（会翻 soft:laserEye OK→short）；hard 侧任何换人（13 枚无摘不得，但也没有 ΔOK≥0 且有补票价值的入选项——hard 的 transfer 偏斜留给续训臂，CMBS 已有现成出口，走 §161 合法路径，另排）。
- **空贴缺陷**：只记底账+判"训练面是死路"（firestormOk=0 的 5 枚全是从未选过天火的包，§161 后验 credit 造不出出口）；不为其开臂。唯一活的对照 = LEW-P1 这类**已有天火出口**件的贴/爆监督，排在 PU-C 之后视时间。

## 三、尾巴（写账未动刀）

- `promote.tsv` 无代次戳 526 行 + **`V3-D1221-CMN2` 整行缺失**（现役 26 枚只有 25 行）——`promote-tsv-census.txt`，接 §五.1。
- `V3-CMBS.bak` 无同名 `.bak.meta.json`（12-23 pack-fuse 产物）——违"两半都要断言"在册教训，量具欠账。
- 本夜误跑一次**非 dry** promote（AR14F→3p bundle 写入），已 `git checkout` 复原、零残留，见 HANDOFF 事故栏。
