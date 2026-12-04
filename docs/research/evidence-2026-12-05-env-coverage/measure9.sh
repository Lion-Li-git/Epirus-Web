#!/usr/bin/env bash
# U 队列量具调度：等 3 枚 ring 条件臂落盘 → 60 局/格量（考卷档；与 mother60/final60 同量程可直接对表）
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-env-coverage
GA=training/proto2/game-availability.mjs
n=0
while [ $(ls -1 scratch/arms/U[1-3]-*.bak 2>/dev/null | wc -l) -lt 3 ] && [ $n -lt 100 ]; do sleep 15; n=$((n+1)); done
echo "$(date +%H:%M) U 臂 $(ls -1 scratch/arms/U[1-3]-*.bak | wc -l)/3 (等 ${n}×15s)"
files=$(ls -1 scratch/arms/U[1-3]-*.bak | tr '\n' ','); files=${files%,}
node "$GA" --quiet=1 --games=60 --packs="$files" \
  --out="$EV/uqueue.tsv" --shapes-out="$EV/uqueue-shapes.tsv" --win-out="$EV/uqueue-shapewin.tsv" >"$EV/uqueue.log" 2>&1
echo "$(date +%H:%M) meas uqueue rc=$? rows=$(($(wc -l <"$EV/uqueue.tsv") - 1))"
# 顺手把三枚母本也按同量程补测（PROTW64-H2-SOFT 已在 mother60，JN-DR/RING-PPO-P2 不在）
node "$GA" --quiet=1 --games=60 --packs=docs/artifacts/JN-DR.bak,scratch/arms/R-RING-PPO-P2-w64.bak \
  --out="$EV/mother60b.tsv" --shapes-out="$EV/mother60b-shapes.tsv" --win-out="$EV/mother60b-shapewin.tsv" >"$EV/mother60b.log" 2>&1
echo "$(date +%H:%M) meas mother60b rc=$? rows=$(($(wc -l <"$EV/mother60b.tsv") - 1))"
echo "u done $(date +%H:%M)"
