#!/bin/sh
# M4 入池（hard）+ 退役 V3-V2-E3B-F60-W2 + 人席表换代到最终名册 + 分母刷新
# 门账全走自动成员：体检 pass ‖ 2P PASS ‖ 人席 seatKill 现量 ‖ 前线读数现量；不带 --invite / --arena=0
set -u
EV=docs/research/evidence-2026-12-21-night-p0
SEAT="$EV/seat-final3/pool-seat-90210.tsv,$EV/seat-final3/pool-seat-90211.tsv"
SEAT_WIN='D:\code\Epirus-Web\docs\research\evidence-2026-12-21-night-p0\seat-final3\pool-seat-90210.tsv,D:\code\Epirus-Web\docs\research\evidence-2026-12-21-night-p0\seat-final3\pool-seat-90211.tsv'
echo "==== 1) 分母刷新（此刻池）$(date +%H:%M:%S)"
node tools/pool-2p-dist.mjs --games=80 --jobs=4 2>&1 | tail -1
echo "==== 2) M4 入池 dry 先看门账 $(date +%H:%M:%S)"
node tools/pool-add.mjs --id=V3-Q1221-M4 --pack=docs/artifacts/V3-Q1221-M4.bak --tier=hard \
  --replace=V3-V2-E3B-F60-W2 --seat="$SEAT_WIN" --pool=$EV/final-pool.tsv --dry 2>&1 | tail -8
echo "==== 3) M4 入池（真写）$(date +%H:%M:%S)"
node tools/pool-add.mjs --id=V3-Q1221-M4 --pack=docs/artifacts/V3-Q1221-M4.bak --tier=hard \
  --replace=V3-V2-E3B-F60-W2 --seat="$SEAT_WIN" --pool=$EV/final-pool.tsv \
  --note="12-21 夜班：拿 v2 原件 HL-P18HP-s7 在 bagFix=1+seqOutV2=1 下重迁移（M4）；页剂量 shortR 0.853 属 hard 段 ⇒ 同带顶掉体检真值 block 的 V3-V2-E3B-F60-W2（场A 还手 11.0%）" 2>&1 | tail -12
rc=$?
if [ $rc -ne 0 ]; then echo "⛔ 入池失败 rc=$rc ⇒ 不动人席表、不退役"; exit $rc; fi
echo "==== 4) 退役被顶替那枚 $(date +%H:%M:%S)"
node tools/pool-add.mjs --retire=V3-V2-E3B-F60-W2 2>&1 | tail -4
echo "==== 5) 人席表换代进产线（旧表已存档）$(date +%H:%M:%S)"
cp "$EV/seat-final3/pool-seat-90210.tsv" champion-map/pool-seat-90210.tsv
cp "$EV/seat-final3/pool-seat-90211.tsv" champion-map/pool-seat-90211.tsv
cp champion-map/seat-raw-90210-20261220164934.txt "$EV/raw-90210-superseded.txt" 2>/dev/null
ls -la "$EV/seat-final3" | tail -3
echo "==== 6) 终表分母刷新 + 对账 $(date +%H:%M:%S)"
node tools/pool-2p-dist.mjs --games=80 --jobs=4 2>&1 | tail -1
node tools/check-canonical-seat.mjs --seat="$SEAT" 2>&1 | tail -2
node tools/pool-add.mjs --audit --quiet 2>&1 | tail -1
echo "ALL DONE $(date +%H:%M:%S)"
