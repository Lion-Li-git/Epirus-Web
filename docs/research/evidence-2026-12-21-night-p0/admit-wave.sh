#!/bin/sh
# 逐枚入池（自动成员，全门自过 ⇒ 不用 --invite），枚与枚之间刷 2P 分母，最后统一退役被顶替的那几枚。
# 用法：sh docs/research/evidence-2026-12-21-night-p0/admit-wave.sh "<id>:<tier>:<被顶替 id>" [...]
# 前置：--seat 指向 canonical 两批（按**最终名册**跑的），--pool 指向那份最终名册。
set -eu
EV=docs/research/evidence-2026-12-21-night-p0
SEAT_WIN='D:\code\Epirus-Web\docs\research\evidence-2026-12-21-night-p0\seat-2021\pool-seat-90210.tsv,D:\code\Epirus-Web\docs\research\evidence-2026-12-21-night-p0\seat-2021\pool-seat-90211.tsv'
POOLREF=$EV/final-pool.tsv
test -f "$POOLREF" || { echo "⛔ 缺最终名册 $POOLREF"; exit 2; }
RETIRE=""
for spec in "$@"; do
  id=$(echo "$spec" | cut -d: -f1); tier=$(echo "$spec" | cut -d: -f2); old=$(echo "$spec" | cut -d: -f3)
  echo "==================== add $id ($tier, 顶替 $old)  $(date +%H:%M:%S)"
  node tools/pool-2p-dist.mjs --games=80 --jobs=4 2>&1 | tail -1
  node tools/pool-add.mjs --id="$id" --pack="docs/artifacts/$id.bak" --tier="$tier" \
    --replace="$old" --seat="$SEAT_WIN" --pool="$POOLREF" \
    --note="12-21 夜班：拿 v2 原件在 bagFix=1+seqOutV2=1 下重迁移；同带顶替 $old"
  RETIRE="$RETIRE $old"
done
echo "==================== 退役  $(date +%H:%M:%S)"
for old in $RETIRE; do
  echo "-- retire $old"
  node tools/pool-add.mjs --retire="$old" 2>&1 | tail -3
done
echo "==================== 终表分母刷新  $(date +%H:%M:%S)"
node tools/pool-2p-dist.mjs --games=80 --jobs=4 2>&1 | tail -1
node tools/check-canonical-seat.mjs --seat="$SEAT_WIN" 2>&1 | tail -2
node tools/pool-add.mjs --audit --quiet 2>&1 | tail -2
echo "ALL ADMITTED $(date +%H:%M:%S)"
