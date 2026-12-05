#!/usr/bin/env bash
# arms27.sh —— 12-06 01:0x P15：给 P12 批次里 2P 还挂科的同胞臂补最后一腿
#
# 现状：P12a2（tank 同胞臂）2P **98.38% / 20/20** 且 Arena B +76.49 ⇒ 已经可用；
#   P12b2（cannon，PG 血统）89.38% 挂 reflectmix 0 / beadburst 13；P12c2（taunt）91.63% 挂 reflecttank 28 / beadburst 45。
#   两枚挂的都是"反弹墙 + 珠爆"这一对，正是 N1/N2/P5 一路量过的老毛病 ⇒ 只改两点：ecoMix=0（让天敌真进训练局）+ 点名这两格。
# 判线：③ 2P 20/20 且无基准 ≤50% ‖ ⑤ Arena B ≥起点 −3pt ‖ ② 起点 >0 的缺口键不清零
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
NAMED='names:reflectmix,reflecttank,beadburst,guardgun,human:rule,pack:PG-CN,pack:TF-DEWASTE-A1'

b() { # $1=name $2=up
  local n="$1" u="$2"
  node training/proto2/ppo-train.mjs --up="$u" --workers=6 --seed=1215 --out="scratch/arms/$n.bak" \
    --games=4000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" --arenaPool="$NAMED" \
    >"scratch/logs/$n.log" 2>&1
  echo "$(date +%H:%M) $n rc=$? ‖ $(tail -1 "scratch/logs/$n.log" | cut -c1-52)"
}

b P15a-P12B2-REPAIR scratch/arms/P12b2-CANNON-2P.bak
b P15b-P12C2-REPAIR scratch/arms/P12c2-TAUNT-2P.bak
echo "stream P15 收工 $(date +%H:%M)"
