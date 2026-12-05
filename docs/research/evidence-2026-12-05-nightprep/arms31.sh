#!/usr/bin/env bash
# arms31.sh —— 12-06 01:2x P19：两枚"只剩一格挂科"的臂，各补一腿定点收口
#   P5b（tank/armor 同胞臂，Arena B +56.94）只挂 reflectmix 2.5% ⇒ 名单就给它 + 一个近邻 reflectspam
#   P5c（transfer 臂，2P 95.50）只挂 defreflectgun 42.5%，而 `defreflectgun` 不在在册对手表里（那是 2P 考卷侧的 bot 名）
#         ⇒ 用它的近邻 `reflecttank,guardgun` 顶位（同一条"防御→反弹→枪"通路）
# 判线：③ 2P 20/20 ‖ ② armor/tank/transfer 不清零 ‖ ⑤ Arena B ≥起点 −5pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

b() { # $1=name $2=up $3=names
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1219 --out="scratch/arms/$1.bak" \
    --games=4000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    --arenaPool="names:$3,human:rule,pack:PG-CN,pack:TF-DEWASTE-A1" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-48)"
}

b P19a-P5B-RFX scratch/arms/P5b-P2D-NAMED.bak reflectmix,reflectspam
b P19b-P5C-DRF scratch/arms/P5c-P2C-NAMED.bak reflecttank,guardgun
echo "stream P19 收工 $(date +%H:%M)"
