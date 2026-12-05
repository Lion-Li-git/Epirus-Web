#!/usr/bin/env bash
# arms40.sh —— 12-06 02:4x P29：laserEye 同胞臂的 defreflectgun 用"行为近邻"顶位
#   P27a/P27b 各只挂 defreflectgun（3% / 20%）± beadburst，而这格不在在册对手表里（`training/server/opp-pool.mjs`）
#   ⇒ 它的行为是"防御→反弹→枪"三段，用近邻 `defend + guardgun + reflectspam` 三席拼出同一形状。
#   剂量压到 3000 局：P28 之前的教训是腿越长越容易把别的格压下去。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

b() { # $1=name $2=up $3=names
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1227 --out="scratch/arms/$1.bak" \
    --games=3000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    --arenaPool="names:$3,pack:PG-CN,pack:TFW64-COMBO-PPO" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-46)"
}

b P29a-P27A-DRF scratch/arms/P27a-LEW64KIT-SIB.bak defend,guardgun,reflectspam
b P29b-P27B-DRF scratch/arms/P27b-SOFTKIT-SIB.bak defend,guardgun,reflectspam,beadburst
echo "stream P29 收工 $(date +%H:%M)"
