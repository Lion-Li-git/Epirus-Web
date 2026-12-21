# 2026-12-21 21:16 RGMN canonical 复测（未入池）

对象：`docs/artifacts/V3-D1221-RGMN.bak`；规则指纹 `b49c0ee9`，当前 fixture `fx-pool1221d`（27枚池参考）。

## 测量与结论
- Stage1：`node tools/pool-skill-report.mjs --stage=1 --candidate=docs/artifacts/V3-D1221-RGMN.bak` → `union 14/30`，`railgun coverage=2格, uses=37, effectRate=45.9%`（有效票线 ≥50 + uses≥20 ⇒ **不过线**）；旧 fixture c 上是 50.0% 刚好压线，换 d 后掉到45.9%。ring 有效（断28.8%/长17.39/链132），mine trigger4.6%（<25线）无效。因此 RGMN **没有给当前 fixture 增加目标键有效覆盖票**。
- Stage2：11.9s 完成 stage2，union14/30，22技（消融10）。
- 完整 promote：`node tools/promote-champion.mjs docs/artifacts/V3-D1221-RGMN.bak --dry` exit0，无阻断项（G有效技能数 multi4.10/long4.65、E无威胁摆架势24%、反弹墙17.95/局）。
- 2P：`node tools/promote-champion2p.mjs --pack=docs/artifacts/V3-D1221-RGMN.bak --games=80` PASS（当前池同格分母）；平均98.75%、最差77.50%、成片落后0格、gateOk。
- seatKill：两批 seed 90210/90211 × 200局/格重跑 `probe-human-seat`，日志均 `== docs/artifacts/V3-D1221-RGMN.bak`；用当前 canonical 两批表 + 候选新增行、带内 leave-one-out 参照 `seatKillIndexBand` 复算：**hard=0 kills，soft=0 kills**（human夺冠率最高仅19.5/20.5，未达20pt杀线）。

## 判定
门（promote/2P/seatKill）全过，但当前 fixture 下没有新的有效覆盖贡献；且池从27→28后 `round(N/5)` 稀疏线从5→6，会增加全池达标压力。本轮**不把 RGMN 写入池表/不跑入池链**，保留为候选。旧结论「railgun=50可补」只在旧 fixture c 成立，不能沿用。

## 文件
- `rgmn-stage1.log`, `rgmn-stage2.log`, `rgmn-promote-new.log`, `rgmn-2p.log`, `rgmn-seat-90210.txt`, `rgmn-seat-90211.txt`。
- `V3-D1221-RGMN.skill-report.json` 为当前 fixture 的 stage1+stage2 报告（原临时写入 champion-map/data/skill-report 的文件已移入证据目录，未改 skill-report 正式目录）。
- 复算脚本思路：读 canonical `pool-seat-90210.tsv` / `pool-seat-90211.tsv` 追加候选两模式行，`widBands` 附候选 hard/soft，调用 `seatKillIndexBand`。
