#!/usr/bin/env bash
# 第十八波 B：如果"给某一手上后验 credit"（shapeKey）推不动形状，就换**通用伤害 credit** 这一根针。
#   单变量 = `--dmgW`（该手确实打出的伤害量给 shaping，ppo-worker:864 `shape[ai] += dmgW*min(2,sdAmt)`）：0.15 / 0.30 两档。
#   与 A 组的区别：A 组只给「激光剑」这一手加 credit（自我限流：不打就拿不到 credit），B 组给**任何造成伤害的那手**加，
#                所以它会同时抬 枪 / 过载炮 / 剑 ——正对 §23 那条"每局只打出 0.81 点"的病根。
#   父本与桌与池 = ISL6-RICH-s7 一字不动（`lr=0.00005`），只加 dmgW。
set -uo pipefail
cd /d/code/Epirus-Web || exit 1
mkdir -p scratch/arms scratch/logs

POOL=names:mix,mix,mix,farmer,deepsaver,balanced,random,defend,antidef,wall,heavyfire,gunfocus,reflectspam,combocounter,tankline,human:rule,human:rule
SH=2:multi@5,2:long@2,3:multi@2,5:multi@1,5:long@1

arm() {  # $1=tag  $2=dmgW  $3=seed
  local tag="$1" dw="$2" s="$3"
  echo "=== $tag (dmgW=$dw) $(date '+%H:%M:%S')"
  node training/proto2/ppo-train.mjs --tag="$tag" --out="scratch/arms/$tag.bak" --workers=6 \
    --up=scratch/arms/ISL6-RICH-s7.bak --games=7200 --batch=96 --lr=0.00005 --seed="$s" \
    --anchorBuf=360 --anchorKlW=0.05 --klCand=0.012 --payoffW=0.42 --wastePen=0.16 \
    --placeW=0.20 --privCritic=1 --seqOutV2=1 --isFix=1 --pfsp=1 --pfspTeamFrac=0.25 \
    --arenaShapes=$SH --arenaPool=$POOL --dmgW="$dw" > "scratch/logs/$tag.log" 2>&1
  echo "   rc=$? ‖ $(grep -oE 'dmg=[^‖]{0,40}' "scratch/logs/$tag.log" | tail -1) ‖ $(tail -1 "scratch/logs/$tag.log" | cut -c1-70)"
}

for s in 7 11; do
  arm "ISL9-D15-s$s" 0.15 "$s"
  arm "ISL9-D30-s$s" 0.30 "$s"
done

echo "== 体检 $(date '+%H:%M:%S')"
for tag in ISL9-D15-s7 ISL9-D15-s11 ISL9-D30-s7 ISL9-D30-s11; do
  bak="scratch/arms/$tag.bak"
  [ -f "$bak" ] || { echo "[$tag] 产物不在盘，跳过"; continue; }
  timeout 400 node scratch/probe-fieldA.mjs "$bak" 100 > "scratch/logs/$tag-fieldA.log" 2>&1
  echo "[$tag] $(tail -1 "scratch/logs/$tag-fieldA.log" | cut -c1-165)"
  node tools/pool-skill-report.mjs --stage=1 --candidate="$bak" > "scratch/logs/$tag-stage1.log" 2>&1
  echo "   $(grep -E 'stage1 并集' "scratch/logs/$tag-stage1.log" | tail -1)"
  node tools/pool-behavior-distance.mjs --candidate="$tag" > "scratch/logs/$tag-jsd.log" 2>&1
  grep -E "^候选 " "scratch/logs/$tag-jsd.log"
  node tools/promote-champion2p.mjs --pack="$bak" --games=80 > "scratch/logs/$tag-2p80.log" 2>&1
  echo "   2P(80) rc=$? ‖ $(grep -E 'mix |平均 =' "scratch/logs/$tag-2p80.log" | tr '\n' ' ' | cut -c1-140)"
done
echo "WAVE18B-DONE $(date '+%H:%M:%S')"
