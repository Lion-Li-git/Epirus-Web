#!/usr/bin/env bash
# arms25.sh —— 12-06 00:5x P13：给 P9a2 补「点名天敌」那一腿（今晚最接近可入池的臂）
#
# P9a2 现在的账（admit-sheet.mjs 实测）：
#   池覆盖 +3（cannon 4→5 ‖ tank 6→7 ‖ armor 5→6，零倒退）‖ curse 26→5（用户点过名的「贴贴太多」）
#   ‖ 2P 75.44% 挂 4 格（tankline 8 / heavyfire 5 / guardgun 0 / beadburst 23），与母本 TM-S5-a40 的 74.6 同档
#   ‖ Stage-1 win −6.17pt ‖ Arena B +4.42（母本 +9.00）‖ 珠闭环 14→13
# ⇒ 覆盖这一半已经成立，只差 2P 考卷。P5 那批已证明「按挂科格点名 + ecoMix=0」能把 2P 平均推高 11~18pt
#   （P3d 77.63 → P5a 89.13；P2c 88.88 → P5c 95.50），所以本批只改两件事：点名为那四格 + 关掉 ecoMix。
# 判线：③ 2P ≥17/20 且无基准 ≤50% ‖ ② armor/tank/cannon 相对 P9a2 ≥−5 格 ‖ ⑤ Arena B ≥P9a2 −3pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
NAMED='names:tankline,heavyfire,guardgun,beadburst,reflectmix,human:rule,pack:PG-CN,pack:TF-DEWASTE-A1'

b() { # $1=name $2=up $3=games $4..=extra
  local n="$1" u="$2" g="$3"; shift 3
  node training/proto2/ppo-train.mjs --up="$u" --workers=6 --seed=1213 --out="scratch/arms/$n.bak" \
    --games="$g" --ecoMix=0 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$SHAPES" "$@" \
    >"scratch/logs/$n.log" 2>&1
  local rc=$?
  echo "$(date +%H:%M) $n rc=$rc ‖ $(tail -1 "scratch/logs/$n.log" | cut -c1-52)"
}

b P13a-P9A2-NAMED scratch/arms/P9a2-TMS5-R6K.bak 4000 --arenaPool="$NAMED"
b P13b-P9A2-SHAPE scratch/arms/P9a2-TMS5-R6K.bak 4000
echo "stream P13 收工 $(date +%H:%M)"
