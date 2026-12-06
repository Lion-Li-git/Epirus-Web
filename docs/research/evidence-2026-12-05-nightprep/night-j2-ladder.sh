#!/usr/bin/env bash
# night-j2-ladder.sh —— 8-seed 阶梯复测的**并行**跑法（串行要 22 分钟，10 分钟一超时就被停）
#   一粒 2P 约 5s、一粒 5P 约 77s ⇒ 24 粒 ÷ 6 路 ≈ 3–4 分钟。每粒单独落日志，聚合交给 night-j2-agg.mjs。
#   日志名不带冒号（Windows 不允许），所以档位标签用 p2/pmulti/plong，聚合时再映射回在册账的 pool:2p 等键。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
OUT=/d/code/Epirus-Web/scratch/ladder8
mkdir -p "$OUT"
: > /d/code/Epirus-Web/scratch/logs/ladder8-fail.log

one() {
  local tag="$1" seed="$2" args="$3"
  node tools/probe-diff-ladder.mjs $args --pairs=1 --pool=1 --seed="$seed" >"$OUT/$tag-$seed.log" 2>&1
  local rc=$?
  [ "$rc" -eq 0 ] || echo "⛔ $tag seed=$seed rc=$rc" >> /d/code/Epirus-Web/scratch/logs/ladder8-fail.log
}
export -f one
export OUT

JOBS=${JOBS:-6}
for s in 77000 77001 77002 77003 77004 77005 77006 77007; do
  printf 'p2|%s|--n=2 --mode=multi --games=1000\n' "$s"
  printf 'pmulti|%s|--n=5 --mode=multi --games=1500\n' "$s"
  printf 'plong|%s|--n=5 --mode=long --games=1500\n' "$s"
done | xargs -P "$JOBS" -I LINE bash -c 'IFS="|" read -r tag seed args <<< "LINE"; one "$tag" "$seed" "$args"'

echo "跑完 ⇒ $(ls "$OUT"/*.log 2>/dev/null | wc -l) 份日志 ‖ 失败 $(wc -l < /d/code/Epirus-Web/scratch/logs/ladder8-fail.log) 条"
node docs/research/evidence-2026-12-05-nightprep/night-j2-agg.mjs
