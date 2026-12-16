#!/usr/bin/env bash
# 第十五波：ISL5-RICH 第二轮，专治 `mix`（全能型 st:mix）那一格；其余配方一字不动（单变量 = 对手桌里 mix 的权重）
set -uo pipefail
cd /d/code/Epirus-Web || exit 1
mkdir -p scratch/arms scratch/logs

POOL=names:mix,mix,mix,farmer,deepsaver,balanced,random,defend,antidef,wall,heavyfire,gunfocus,reflectspam,combocounter,tankline,human:rule,human:rule

for s in 7 9; do
  tag="ISL6-RICH-s$s"
  echo "=== $tag $(date '+%H:%M:%S')"
  node training/proto2/ppo-train.mjs --tag="$tag" --out="scratch/arms/$tag.bak" --workers=6 \
    --up=scratch/arms/ISL5-RICH-s7.bak --games=7200 --batch=96 --lr=0.00006 --seed="$s" \
    --anchorBuf=360 --anchorKlW=0.05 --klCand=0.012 --payoffW=0.42 --wastePen=0.16 \
    --placeW=0.20 --privCritic=1 --seqOutV2=1 --isFix=1 --pfsp=1 --pfspTeamFrac=0.25 \
    --arenaShapes=2:multi@5,2:long@2,3:multi@2,5:multi@1,5:long@1 \
    --arenaPool=$POOL > "scratch/logs/$tag.log" 2>&1
  echo "   rc=$? ‖ $(tail -1 "scratch/logs/$tag.log" | cut -c1-95)"
done

echo "== 体检 $(date '+%H:%M:%S')"
bash scratch/arms/eval-wave1.sh scratch/arms/ISL6-RICH-s7.bak scratch/arms/ISL6-RICH-s9.bak > scratch/logs/eval-wave15.log 2>&1
grep -E "候选 |2P rc|stage1 并集" scratch/logs/eval-wave15.log
echo "WAVE15-DONE $(date '+%H:%M:%S')"
