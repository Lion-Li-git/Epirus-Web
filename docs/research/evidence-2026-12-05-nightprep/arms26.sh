#!/usr/bin/env bash
# arms26.sh —— 12-06 00:5x P14：P13a 只剩两格挂科，就只点这两格
#
# P13a 的账（admit-sheet 实测）：池覆盖 +3 零倒退（armor 0→95 ‖ tank 0→28 ‖ cannon 0→2）
#   ‖ Stage-1 win 43.08% vs 母本 43.50%（−0.42pt，ecoMix=0 那一腿把 P9a2 掉的 6.2pt 全买回来了）
#   ‖ Arena B +16.04（母本 +9.00，反超）‖ 2P 78.50% 只剩 breakdef 43 ‖ beadburst 0
#   ⇒ 上一腿点名了 tankline/heavyfire/guardgun/reflectmix，那三格确实从 8/5/0 抬进过门区，
#      但 beadburst 反而从 23 掉到 0 —— 采样预算被抢走。这一腿就把名单换成真挂的两格。
# 判线：③ 2P ≥17/20 且无基准 ≤50% ‖ ② armor/tank/cannon 相对 P13a ≥−5 格 ‖ ⑤ Arena B ≥P13a −3pt ‖ ③ win ≥−3pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

b() { # $1=name $2=games $3..=extra
  local n="$1" g="$2"; shift 2
  node training/proto2/ppo-train.mjs --up=scratch/arms/P13a-P9A2-NAMED.bak --workers=6 --seed=1214 --out="scratch/arms/$n.bak" \
    --games="$g" --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" "$@" \
    >"scratch/logs/$n.log" 2>&1
  echo "$(date +%H:%M) $n rc=$? ‖ $(tail -1 "scratch/logs/$n.log" | cut -c1-52)"
}

b P14a-P13A-BEADBRK 4000 --arenaPool='names:beadburst,breakdef,human:rule,pack:PG-CN,pack:TF-DEWASTE-A1'
b P14b-P13A-BALANCED 6000 --arenaPool='names:beadburst,breakdef,tankline,heavyfire,human:rule,pack:PG-CN,pack:TF-DEWASTE-A1'
echo "stream P14 收工 $(date +%H:%M)"
