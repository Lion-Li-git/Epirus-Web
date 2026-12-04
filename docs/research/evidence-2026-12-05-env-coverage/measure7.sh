#!/usr/bin/env bash
# S 队列量具调度：等 S1/S2 落盘 → 60 局/格双档量（与 §七之二 同一量程，可直接对表）
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-env-coverage
GA=training/proto2/game-availability.mjs
n=0
while [ $(ls -1 scratch/arms/S[12]-*.bak 2>/dev/null | wc -l) -lt 2 ] && [ $n -lt 120 ]; do sleep 15; n=$((n+1)); done
echo "$(date +%H:%M) S 臂 $(ls -1 scratch/arms/S[12]-*.bak | wc -l)/2 (等 ${n}×15s)"
files=$(ls -1 scratch/arms/S[12]-*.bak | tr '\n' ','); files=${files%,}
for cal in "" "--prod=1"; do
  tag=squeue; [ -n "$cal" ] && tag=squeue-prod
  node "$GA" --quiet=1 --games=60 $cal --packs="$files" \
    --out="$EV/$tag.tsv" --shapes-out="$EV/$tag-shapes.tsv" --win-out="$EV/$tag-shapewin.tsv" >"$EV/$tag.log" 2>&1
  echo "$(date +%H:%M) meas $tag rc=$? rows=$(($(wc -l <"$EV/$tag.tsv") - 1))"
done
echo "s done $(date +%H:%M)"
