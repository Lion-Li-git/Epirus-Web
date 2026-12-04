#!/usr/bin/env bash
# M 队列量具调度（12-05）：等 4 枚 M 臂落盘 → 双档量（考卷 ε=0 ‖ 产品困难档）
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-env-coverage
GA=training/proto2/game-availability.mjs
n=0
while [ $(ls -1 scratch/arms/M?-*.bak 2>/dev/null | wc -l) -lt 4 ] && [ $n -lt 120 ]; do sleep 15; n=$((n+1)); done
echo "$(date +%H:%M) M 臂 $(ls -1 scratch/arms/M?-*.bak | wc -l)/4 (等 ${n}×15s)"
files=$(ls -1 scratch/arms/M?-*.bak | tr '\n' ','); files=${files%,}
for cal in "" "--prod=1"; do
  tag=mqueue; [ -n "$cal" ] && tag=mqueue-prod
  node "$GA" --quiet=1 --games=20 $cal --packs="$files" \
    --out="$EV/$tag.tsv" --shapes-out="$EV/$tag-shapes.tsv" --win-out="$EV/$tag-shapewin.tsv" >"$EV/$tag.log" 2>&1
  echo "$(date +%H:%M) meas $tag rc=$? rows=$(($(wc -l <"$EV/$tag.tsv") - 1))"
done
echo "m done $(date +%H:%M)"
