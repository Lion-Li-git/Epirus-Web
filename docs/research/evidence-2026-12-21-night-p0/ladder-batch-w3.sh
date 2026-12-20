#!/bin/sh
# 难度阶梯在册账 —— 第四枚顶替（W2 入池 / STYL 退池）后的整批重测
#   为什么必须重跑：`diff-ladder-claims.mjs` 的 sigOf 含 `roster=<n>#<sha1 of id:wid8>` ⇒ 动池必过期（AGENTS §29）
#   逐 seed 分次跑（`--seed` 写范围会被 Number() 吃成 NaN ⇒ 静默退化，本班 §十八之二 已给量具补 fail-fast）
#   可续跑：已存在且含配对差行的文件直接跳过（上一次整批被超时打断过，靠这条补完）
# 用法：sh docs/research/evidence-2026-12-21-night-p0/ladder-batch-w3.sh
set -u
EV=docs/research/evidence-2026-12-21-night-p0/ladder-w3
GAMES=${GAMES:-1000}
SEEDS="77000 77001 77002 77003 77004 77005 77006 77007"
mkdir -p "$EV"
group() {
  tag=$1; shift
  mkdir -p "$EV/$tag"
  for s in $SEEDS; do
    f="$EV/$tag/s$s.txt"
    if [ -s "$f" ] && grep -q "→" "$f"; then continue; fi
    node tools/probe-diff-ladder.mjs --pairs=1 --games=$GAMES --seed=$s "$@" > "$f" 2>&1 || echo "  ⛔ $tag seed=$s rc=$?"
  done
  echo "[$tag] 8 seed 齐 $(date +%H:%M:%S)"
}
echo "START $(date +%H:%M:%S) ‖ 4 路并发 × 3 波"
group pool-2p --pool=1 --n=2 --mode=multi &
group pool-5-multi --pool=1 --n=5 --mode=multi &
group pool-5-long --pool=1 --n=5 --mode=long &
group pool-6-multi --pool=1 --n=6 --mode=multi &
wait
group pool-6-long --pool=1 --n=6 --mode=long &
group pool-7-multi --pool=1 --n=7 --mode=multi &
group pool-7-long --pool=1 --n=7 --mode=long &
group pool-8-multi --pool=1 --n=8 --mode=multi &
wait
group pool-8-long --pool=1 --n=8 --mode=long &
group single-multi --pool=0 --n=5 --mode=multi &
group single-long --pool=0 --n=5 --mode=long &
wait
echo "BATCH DONE $(date +%H:%M:%S)"
for d in "$EV"/*/; do printf '  %s %s/8\n' "$(basename "$d")" "$(ls "$d" | wc -l)"; done
