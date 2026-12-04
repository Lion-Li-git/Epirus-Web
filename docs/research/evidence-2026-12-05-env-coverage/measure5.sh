#!/usr/bin/env bash
# Q 队列量具调度：等 3 枚蒸馏臂落盘 → 双档量（考卷 ε=0 ‖ 产品困难档）
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-env-coverage
GA=training/proto2/game-availability.mjs
n=0
while [ $(ls -1 scratch/arms/Q[1-3]-*.bak 2>/dev/null | wc -l) -lt 3 ] && [ $n -lt 100 ]; do sleep 15; n=$((n+1)); done
echo "$(date +%H:%M) Q 臂 $(ls -1 scratch/arms/Q[1-3]-*.bak | wc -l)/3 (等 ${n}×15s)"
files=$(ls -1 scratch/arms/Q[1-3]-*.bak | tr '\n' ','); files=${files%,}
for cal in "" "--prod=1"; do
  tag=qqueue; [ -n "$cal" ] && tag=qqueue-prod
  node "$GA" --quiet=1 --games=20 $cal --packs="$files" \
    --out="$EV/$tag.tsv" --shapes-out="$EV/$tag-shapes.tsv" --win-out="$EV/$tag-shapewin.tsv" >"$EV/$tag.log" 2>&1
  echo "$(date +%H:%M) meas $tag rc=$? rows=$(($(wc -l <"$EV/$tag.tsv") - 1))"
done
echo "q done $(date +%H:%M)"
