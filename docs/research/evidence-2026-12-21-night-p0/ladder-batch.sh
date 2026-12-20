#!/bin/sh
# 难度阶梯整批重测：**逐 seed 分次跑**（`--seed` 只吃单个整数；写范围会被 Number() 变成 NaN ⇒ 静默退化）
# 之后用 ladder-agg.mjs 把逐 seed 的配对差聚合成 mean ± SE。
# 用法：sh docs/research/evidence-2026-12-21-night-p0/ladder-batch.sh
set -u
EV=docs/research/evidence-2026-12-21-night-p0/ladder-batch
GAMES=1000
SEEDS="77000 77001 77002 77003 77004 77005 77006 77007"
mkdir -p "$EV"
group() {
  tag=$1; shift
  mkdir -p "$EV/$tag"
  for s in $SEEDS; do
    node tools/probe-diff-ladder.mjs --pairs=1 --games=$GAMES --seed=$s "$@" > "$EV/$tag/s$s.txt" 2>&1 || echo "  ⛔ $tag seed=$s rc=$?"
  done
  echo "[$tag] 8 seed 跑完 $(date +%H:%M:%S)"
}
echo "START $(date +%H:%M:%S)"
group pool-2p --pool=1 --n=2 --mode=multi &
group pool-5-multi --pool=1 --n=5 --mode=multi &
group pool-5-long --pool=1 --n=5 --mode=long &
wait
group pool-6-multi --pool=1 --n=6 --mode=multi &
group pool-6-long --pool=1 --n=6 --mode=long &
group pool-7-multi --pool=1 --n=7 --mode=multi &
wait
group pool-7-long --pool=1 --n=7 --mode=long &
group pool-8-multi --pool=1 --n=8 --mode=multi &
group pool-8-long --pool=1 --n=8 --mode=long &
wait
group single-multi --pool=0 --n=5 --mode=multi &
group single-long --pool=0 --n=5 --mode=long &
wait
echo "BATCH DONE $(date +%H:%M:%S)"
