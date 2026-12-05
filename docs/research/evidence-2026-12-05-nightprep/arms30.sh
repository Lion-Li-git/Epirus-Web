#!/usr/bin/env bash
# arms30.sh —— 12-06 01:2x P18：对 P17 两枚"只差 1~2 格"的同胞臂做定点收口
#   依据 FINDING-2026-12-06-sibling-arms-and-closure.md 的实测最优点：**一轮只治 ≤2 个挂科格**
#   （P15b 点 4 格 ⇒ beadburst 反而从 45 掉到 23；P16a 只点 2 格 ⇒ 2P 97.25% / 20/20 且三键全保）。
#     P17a2 = 89.75%，挂 guardgun 10 ‖ reflectmix 10（其余 18 格全过）
#     P17c2 = 89.88%，挂 reflectmix 0（其余 19 格全过）‖ Arena B +88.00 是今晚最高的硬臂
# 判线：③ 2P 20/20 ‖ ② 母本 >0 的缺口键不清零 ‖ ⑤ Arena B ≥起点 −5pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

b() { # $1=name $2=up $3=names
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1218 --out="scratch/arms/$1.bak" \
    --games=4000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    --arenaPool="names:$3,human:rule,pack:PG-CN,pack:TF-DEWASTE-A1" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-48)"
}

b P18a-P17A2-2CELL scratch/arms/P17a2-PROTO-2P.bak guardgun,reflectmix
b P18b-P17C2-1CELL scratch/arms/P17c2-MINE-2P.bak reflectmix,reflecttank
echo "stream P18 收工 $(date +%H:%M)"
