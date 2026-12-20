#!/bin/sh
# 难度阶梯在册账的整批重测（diff-ladder-claims.mjs 的 modes 那张表要换代时用）
# 名单一定稿再跑——探针每格现读池表，中途换池会让已量好的档变成旧 vintage（memory「阶梯批必须等名单定稿」）。
# 用法：sh docs/research/evidence-2026-12-21-night-p0/ladder-batch.sh
#   并发数写死在脚本里（每批 3 路，18 逻辑核下 70s/档 × 8 seed ≈ 每批 5~8 分钟），不接受参数。
set -u
EV=docs/research/evidence-2026-12-21-night-p0/ladder-batch
mkdir -p "$EV"
PAR=${1:-3}
SEEDS='77000..77007'
GAMES=1000
run() {
  tag=$1; shift
  node tools/probe-diff-ladder.mjs "$@" > "$EV/$tag.txt" 2>&1
  echo "[$tag] rc=$? $(grep -m1 '相邻档两两配对差' "$EV/$tag.txt" >/dev/null && echo 有配对表 || echo 无配对表)"
}
# 池形态：n=2（只有 2P 桌）、n=5/6/7/8 × multi|long
run pool-2p-multi --pool=1 --n=2 --mode=multi --pairs=1 --games=$GAMES --seed=$SEEDS &
run pool-5-multi --pool=1 --n=5 --mode=multi --pairs=1 --games=$GAMES --seed=$SEEDS &
run pool-5-long --pool=1 --n=5 --mode=long --pairs=1 --games=$GAMES --seed=$SEEDS &
wait
run pool-6-multi --pool=1 --n=6 --mode=multi --pairs=1 --games=$GAMES --seed=$SEEDS &
run pool-6-long --pool=1 --n=6 --mode=long --pairs=1 --games=$GAMES --seed=$SEEDS &
run pool-7-multi --pool=1 --n=7 --mode=multi --pairs=1 --games=$GAMES --seed=$SEEDS &
wait
run pool-7-long --pool=1 --n=7 --mode=long --pairs=1 --games=$GAMES --seed=$SEEDS &
run pool-8-multi --pool=1 --n=8 --mode=multi --pairs=1 --games=$GAMES --seed=$SEEDS &
run pool-8-long --pool=1 --n=8 --mode=long --pairs=1 --games=$GAMES --seed=$SEEDS &
wait
# 单包形态（--pool=0，不吃池成员 ⇒ 只作复核，理论应与旧账逐位同）
run single-multi --pool=0 --n=5 --mode=multi --pairs=1 --games=$GAMES --seed=$SEEDS &
run single-long --pool=0 --n=5 --mode=long --pairs=1 --games=$GAMES --seed=$SEEDS &
wait
echo "BATCH DONE $(date +%H:%M:%S)"
grep -H "配对差" -A 3 "$EV"/pool-5-multi.txt | head -8
