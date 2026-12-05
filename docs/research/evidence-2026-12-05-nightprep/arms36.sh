#!/usr/bin/env bash
# arms36.sh —— 12-06 02:1x P24：把对手面压到只剩「反弹族」，看 reflectmix 是不是"练不到"还是"练得不够"
#
# 现象（同一支 armor/tank 线上四次尝试）：
#   TK-FIELD-H2 母本 2P 83.25% 挂 breakdef 0 ‖ guardgun 22.5 ‖ reflectmix 0
#   P5b 点名 4 格（4000 局）→ reflectmix 2.5      P19a 点名 2 格（4000）→ reflectmix 3（但 tankline/heavyfire 掉到 0）
#   P20a 点名 3 格（8000 局）→ reflectmix **0**（其余全过，Arena B +72.83）
#   P22a 不点名只抛光（4000 局 ecoMix 0.25）→ reflectmix 0，Arena B +71.50，win +13.6
# ⇒ 无论剂量与名单怎么排，reflectmix 这一格始终 ≈0 ⇒ 不是"没喂到"，而是**在混合对手面里学分被别的形状抢走**，
#   或该行为需要对手面**几乎全是反弹**才能长出来。这一批就是把对手面收窄成反弹族单独试。
# 判线：③ reflectmix 抬到 >50% 且 tankline/heavyfire/guardgun 不回落到 ≤50% ‖ ⑤ Arena B ≥P22a −5pt ‖ ② armor/tank 不清零
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

p() { # $1=name $2=pool
  node training/proto2/ppo-train.mjs --up=scratch/arms/P22a-P20A-ECO25.bak --workers=6 --seed=1224 --out="scratch/arms/$1.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.03 --klCand=0.02 --payoffW=0.42 --arenaShapes="$SHAPES" --arenaPool="$2" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-48)"
}

p P24a-REFLECTONLY 'names:reflectmix'
p P24b-REFLECTFAM  'names:reflectmix,reflecttank,reflectspam,guardgun'
echo "stream P24 收工 $(date +%H:%M)"
