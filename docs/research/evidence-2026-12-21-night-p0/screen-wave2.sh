#!/bin/sh
# 第二波候选的三道门 + Stage-1 读数（每枚：promote --dry → 2P(140 局/格) → skill-report stage1 → 前线地板）
# 用法：sh docs/research/evidence-2026-12-21-night-p0/screen-wave2.sh <id1> [<id2> …]
set -u
EV=docs/research/evidence-2026-12-21-night-p0
OUT=docs/artifacts/e1221-out
mkdir -p "$OUT"
for id in "$@"; do
  bak=docs/artifacts/$id.bak
  echo "==================== $id  $(date +%H:%M:%S)"
  if [ ! -f "$bak" ]; then echo "  ⛔ 产物不在盘上，跳过"; continue; fi
  echo "-- selftest3（可训性）"; node training/proto2/selftest3.mjs "$bak" 2>&1 | tail -1
  echo "-- promote --dry（体检）"; node tools/promote-champion.mjs "$bak" --dry > "$OUT/dry-$id.txt" 2>&1
  echo "   rc=$? ‖ 阻断行数=$(grep -c '阻断项\|⛔' "$OUT/dry-$id.txt")"
  grep -n "阻断\|场A 还手\|G(long)\|G4最坏\|G5最坏" "$OUT/dry-$id.txt" | head -4 | cut -c1-190
  echo "-- 2P 相对入池闸（140 局/格）"; node tools/promote-champion2p.mjs --pack="$bak" --games=140 --json > "$EV/2p140-$id.json" 2>"$EV/2p140-$id.err"
  echo "   rc=$? ‖ $(tail -1 "$EV/2p140-$id.json" | cut -c1-220)"
  echo "-- Stage-1 读数"; node tools/pool-skill-report.mjs --stage=1 --candidate="$bak" > "$EV/screen-$id.log" 2>&1
  echo "   rc=$? ‖ $(grep -o '并集 [0-9]*/30.*' "$EV/screen-$id.log" | head -1 | cut -c1-120)"
  echo "-- 前线地板（6 粒 seed）"; node "$EV/fill-floor.mjs" "$id=$bak" 2>&1 | tail -1 | cut -c1-190
done
echo "ALL SCREENED $(date +%H:%M:%S)"
