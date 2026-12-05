#!/usr/bin/env bash
# arms34.sh —— 12-06 01:4x P22：P20a 只剩 reflectmix 一格，改用「不点名、只靠桌形」的 EXP21 原版收口
#   点名 reflectmix 在 P20a 里已经试过（8000 局，名单里就有它）⇒ 该格仍是 0%，说明"喂到"不是瓶颈。
#   而今晚唯一真拿到 20/20 的两枚（EXP21、P12a2、P17b2、P18a、P18b）收口段都是 `ecoMix=0.25 + 强锚 + 点名桌形、不点名天敌`。
#   ⇒ 这一腿就是那套原方，唯一变量是起点=P20a。
set -u
cd /d/code/Epirus-Web || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
node training/proto2/ppo-train.mjs --up=scratch/arms/P20a-P5B-R8K.bak --workers=6 --seed=1222 \
  --out=scratch/arms/P22a-P20A-ECO25.bak --games=4000 --ecoMix=0.25 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 \
  --arenaShapes="$SHAPES" > scratch/logs/P22a-P20A-ECO25.log 2>&1
echo "$(date +%H:%M) P22a rc=$? ‖ $(tail -1 scratch/logs/P22a-P20A-ECO25.log | cut -c1-48)"
