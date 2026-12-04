#!/usr/bin/env bash
# V/X 队列量具调度：等两枚臂落盘 → 60 局/格（与 uqueue/mother60/mother60b/final60 同量程，可直接对表）
#   顺带把窄宽度母本 RING-PPO-P2 原件也补进同一量程（V1 的起点，以前只在 20 局档量过）
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-env-coverage
GA=training/proto2/game-availability.mjs
n=0
while [ $(ls -1 scratch/arms/X1-*.bak scratch/arms/V1-*.bak 2>/dev/null | wc -l) -lt 2 ] && [ $n -lt 100 ]; do sleep 15; n=$((n+1)); done
echo "$(date +%H:%M) V/X 臂 $(ls -1 scratch/arms/X1-*.bak scratch/arms/V1-*.bak 2>/dev/null | wc -l)/2 (等 ${n}×15s)"
files=scratch/arms/X1-RINGPPO-w64-DOSEONLY.bak,scratch/arms/V1-RINGPPO24-COND.bak,docs/artifacts/RING-PPO-P2.bak
node "$GA" --quiet=1 --games=60 --packs="$files" \
  --out="$EV/vqueue.tsv" --shapes-out="$EV/vqueue-shapes.tsv" --win-out="$EV/vqueue-shapewin.tsv" >"$EV/vqueue.log" 2>&1
echo "$(date +%H:%M) meas vqueue rc=$? rows=$(($(wc -l <"$EV/vqueue.tsv") - 1))"
echo "v done $(date +%H:%M)"
