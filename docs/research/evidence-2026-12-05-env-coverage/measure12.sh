#!/usr/bin/env bash
# Y 队列量具调度：等四枚臂落盘 → 60 局/格（母本已在 pool60.tsv，同量程直接对表）
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-env-coverage
GA=training/proto2/game-availability.mjs
n=0
while [ $(ls -1 scratch/arms/Y[1-4]-*.bak 2>/dev/null | wc -l) -lt 4 ] && [ $n -lt 80 ]; do sleep 15; n=$((n+1)); done
echo "$(date +%H:%M) Y 臂 $(ls -1 scratch/arms/Y[1-4]-*.bak 2>/dev/null | wc -l)/4 (等 ${n}×15s)"
files=$(ls -1 scratch/arms/Y[1-4]-*.bak | tr '\n' ','); files=${files%,}
node "$GA" --quiet=1 --games=60 --packs="$files" \
  --out="$EV/yqueue.tsv" --shapes-out="$EV/yqueue-shapes.tsv" --win-out="$EV/yqueue-shapewin.tsv" >"$EV/yqueue.log" 2>&1
echo "$(date +%H:%M) meas yqueue rc=$? rows=$(($(wc -l <"$EV/yqueue.tsv") - 1))"
echo "y done $(date +%H:%M)"
