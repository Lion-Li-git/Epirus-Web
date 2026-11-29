# 最终候选人席证据 canonical 复算

## 为什么加
v2.1.49 的 `TA-S3` 曾把初版候选的 `seatKill=0` 当成最终证据；最终包在两批 canonical 人席表里的 long 反弹席为 `67.0% / 75.5%`，正确读数是 `seatKill=2`。v2.1.50 已回滚并修正。这个检查把“最终包必须在 canonical 两批上复算”做成可执行命令。

## 命令
```bash
node tools/check-canonical-seat.mjs
```

默认读：
- `champion-map/pool-seat-90210.tsv`
- `champion-map/pool-seat-90211.tsv`
- `champion-map/data/page/pool-members.tsv`

它用 `champion-map/seat-rule.mjs` 的 `seatKillIndexBand`（与 `tool/pool-add.mjs` 同一份实现）重算每枚池成员的 seatKill，并与池表逐枚比较；缺表、缺基准、缺成员或不一致都非零退出。

## 当前结果
```text
✅ canonical seatKill 对账通过：35 枚 × 1 对
```

## 使用纪律
- 最终候选必须先 `promote --dry`，再在 **canonical 两批**（90210/90211）跑人席；
- 若用旧候选的 seat 表，必须重新生成并确认最终包的 WID 出现在两批里；
- 跑完 `node tools/check-canonical-seat.mjs` 再入池；
- `seatKill=-1` 是“没量过”，不是“0 格否决”。
