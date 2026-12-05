#!/usr/bin/env bash
# arms32.sh —— 12-06 01:3x P20：两枚"卡在互相拉扯的格子上"的臂，把剂量加到 8000 再试一次
#   P5b：只挂 reflectmix 2.5%，但 P19a 用 4000 局点名修它时，tankline/heavyfire 从过门掉到 0 ⇒ 4000 局的
#        采样预算不够同时喂三格。这一腿把剂量翻倍并把三格一起点名（3 格 >  FINDING 的"≤2 格"经验值，
#        但这里是"三格互相拉扯"而不是"三格各自独立"，属于该经验值的已知例外，值得单独一试）。
#   P19b：只挂 defreflectgun 30%，而那个名字不在在册对手表里 ⇒ 用它自己的通路近邻 defend+guardgun+reflectmix 三席顶位。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

b() { # $1=name $2=up $3=names
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1220 --out="scratch/arms/$1.bak" \
    --games=8000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    --arenaPool="names:$3,human:rule,pack:PG-CN,pack:TF-DEWASTE-A1" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-48)"
}

b P20a-P5B-R8K scratch/arms/P5b-P2D-NAMED.bak reflectmix,tankline,heavyfire
b P20b-P19B-R8K scratch/arms/P19b-P5C-DRF.bak defend,guardgun,reflectmix
echo "stream P20 收工 $(date +%H:%M)"
