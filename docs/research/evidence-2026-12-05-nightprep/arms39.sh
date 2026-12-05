#!/usr/bin/env bash
# arms39.sh —— 12-06 02:4x P28：P26b2 只差一格且卡在阈值线上（reflecttank = 50.0%，门要严格 >50%）
#   P26b2 的形状：五个互不排斥的缺口键全 >0（armor 0→91 ‖ tank 0→11 ‖ proto 83 ‖ transfer 31 ‖ taunt 39），
#   win 49.00%（母本 52.08，−3.1 在带内）‖ Arena B +25.22（母本 +30.46）‖ 2P 平均 94.13%，只有 reflecttank 一格 50.0。
#   ⇒ 这正是 FINDING-2026-12-06-sibling-arms-and-closure.md 说的"一轮只治 ≤2 格"最理想的情形：只有一格。
#   两档差别只有剂量与是否保留 payoff 权重，用来判"抬这一格会不会把别的格压下去"。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

b() { # $1=name $2..=extra
  local n="$1"; shift
  node training/proto2/ppo-train.mjs --up=scratch/arms/P26b2-COMBO-ARM60-R.bak --workers=6 --seed=1226 --out="scratch/arms/$n.bak" \
    --games=3000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" "$@" \
    >"scratch/logs/$n.log" 2>&1
  echo "$(date +%H:%M) $n rc=$? ‖ $(tail -1 "scratch/logs/$n.log" | cut -c1-46)"
}

b P28a-P26B2-RT --arenaPool='names:reflecttank'
b P28b-P26B2-RT2 --arenaPool='names:reflecttank,reflectmix'
echo "stream P28 收工 $(date +%H:%M)"
