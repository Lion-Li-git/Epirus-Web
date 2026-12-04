#!/usr/bin/env bash
# 量具调度（12-05 夜班）：等 D 队列到 12 枚 → 双档量 D；等 N 队列到 6 枚 → 双档量 N。
# 两档 = 考卷档 ε=0（与基线同批可比） ‖ 产品困难档 ε（玩家实际所见）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-env-coverage
GA=training/proto2/game-availability.mjs

wait_for() { # $1=glob $2=count $3=maxwait(×10s)
  local n=0
  while [ $(ls -1 $1 2>/dev/null | wc -l) -lt $2 ] && [ $n -lt $3 ]; do sleep 10; n=$((n+1)); done
  echo "$(date +%H:%M) wait $1 -> $(ls -1 $1 2>/dev/null | wc -l)/$2 (waited ${n}0s)"
}

meas() { # $1=tag $2=glob $3=extra-flag
  local files
  files=$(ls -1 $2 2>/dev/null | tr '\n' ',')
  files=${files%,}
  [ -z "$files" ] && { echo "no files for $1"; return 1; }
  node "$GA" --quiet=1 --games=20 $3 --packs="$files" \
    --out="$EV/$1.tsv" --shapes-out="$EV/$1-shapes.tsv" --win-out="$EV/$1-shapewin.tsv" \
    >"$EV/$1.log" 2>&1
  echo "$(date +%H:%M) meas $1 rc=$? rows=$(($(wc -l <"$EV/$1.tsv") - 1))"
}

wait_for 'scratch/arms/D?-*.bak' 12 120
meas dqueue 'scratch/arms/D?-*.bak' ''
meas dqueue-prod 'scratch/arms/D?-*.bak' '--prod=1'
wait_for 'scratch/arms/N?-*.bak' 6 180
meas nqueue 'scratch/arms/N?-*.bak' ''
meas nqueue-prod 'scratch/arms/N?-*.bak' '--prod=1'
echo "all done $(date +%H:%M)"
