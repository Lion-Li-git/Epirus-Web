#!/bin/sh
# 阶梯整批的续跑：已有的逐 seed 文件非空就跳过（可反复调用，直到 ladder-agg 报 8/8）
# 用法：sh docs/research/evidence-2026-12-21-night-p0/ladder-resume.sh
set -u
EV=docs/research/evidence-2026-12-21-night-p0/ladder-batch
GAMES=1000
SEEDS="77000 77001 77002 77003 77004 77005 77006 77007"
one() {
  tag=$1; s=$2; shift 2
  f="$EV/$tag/s$s.txt"
  if [ -s "$f" ] && grep -q "替身夺冠" "$f"; then return 0; fi
  mkdir -p "$EV/$tag"
  node tools/probe-diff-ladder.mjs --pairs=1 --games=$GAMES --seed=$s "$@" > "$f" 2>&1 || echo "  ⛔ $tag s$s rc=$?"
}
for s in $SEEDS; do one pool-8-long $s --pool=1 --n=8 --mode=long; done
echo "pool-8-long 齐 $(date +%H:%M:%S)"
for s in $SEEDS; do one single-multi $s --pool=0 --n=5 --mode=multi; done
for s in $SEEDS; do one single-long $s --pool=0 --n=5 --mode=long; done
echo "single 齐 $(date +%H:%M:%S)"
for d in "$EV"/*/; do printf "%-16s %s/8\n" "$(basename $d)" "$(ls $d | wc -l)"; done
