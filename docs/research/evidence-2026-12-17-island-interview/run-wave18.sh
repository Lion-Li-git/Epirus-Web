#!/usr/bin/env bash
# 第十八波：按 §160 的归因结果动**出口**，不动摆桌剂量。
#   单变量 = 激光剑正向塑形剂量（`--shapeKey=sword:0.08` / `sword:0.18`），父本 = ISL6-RICH-s7，pool/shapes 与 ISL6 一字不动。
#   为什么是剑：①对照件 STYL-MX8CN-P3 在 `mix` 那格 68.50%，赢局伤害 60% 来自激光剑；本血统 200 局只用剑打出 10 点。
#             ②激光剑在规则表里 `dmg.amt=1` 且 `pierce.reflect`（js/core/rules.js:50）⇒ 它是 **isDmg 卡**，
#               同一剂塑形应当**同时**抬 2P 的 `mix` 格与 F 门「被集火还手率」（现为 0.7%，线 20%）。
#   正向塑形默认生效（`allowPosShape = !SHAPE_MODES.size || …`，ppo-worker:667），故**必须**在日志里核 `shapeHits sword>0`，
#   否则就是空转臂（§"覆盖式接入要自证真被调用"同族）。
set -uo pipefail
cd /d/code/Epirus-Web || exit 1
mkdir -p scratch/arms scratch/logs

POOL=names:mix,mix,mix,farmer,deepsaver,balanced,random,defend,antidef,wall,heavyfire,gunfocus,reflectspam,combocounter,tankline,human:rule,human:rule
SH=2:multi@5,2:long@2,3:multi@2,5:multi@1,5:long@1

arm() {  # $1=tag  $2=shapeKey  $3=seed
  local tag="$1" sk="$2" s="$3"
  echo "=== $tag (shapeKey=$sk) $(date '+%H:%M:%S')"
  node training/proto2/ppo-train.mjs --tag="$tag" --out="scratch/arms/$tag.bak" --workers=6 \
    --up=scratch/arms/ISL6-RICH-s7.bak --games=7200 --batch=96 --lr=0.00005 --seed="$s" \
    --anchorBuf=360 --anchorKlW=0.05 --klCand=0.012 --payoffW=0.42 --wastePen=0.16 \
    --placeW=0.20 --privCritic=1 --seqOutV2=1 --isFix=1 --pfsp=1 --pfspTeamFrac=0.25 \
    --arenaShapes=$SH --arenaPool=$POOL --shapeKey="$sk" > "scratch/logs/$tag.log" 2>&1
  echo "   rc=$? ‖ $(grep -oE 'shapeHits?[^‖]{0,70}' "scratch/logs/$tag.log" | tail -1) ‖ $(tail -1 "scratch/logs/$tag.log" | cut -c1-70)"
}

for s in 7 11; do
  arm "ISL9-S8-s$s"  "sword:0.08" "$s"
  arm "ISL9-S18-s$s" "sword:0.18" "$s"
done

echo "== 体检 $(date '+%H:%M:%S')"
for tag in ISL9-S8-s7 ISL9-S8-s11 ISL9-S18-s7 ISL9-S18-s11; do
  bak="scratch/arms/$tag.bak"
  [ -f "$bak" ] || { echo "[$tag] 产物不在盘，跳过"; continue; }
  node tools/pool-skill-report.mjs --stage=1 --candidate="$bak" > "scratch/logs/$tag-stage1.log" 2>&1
  echo "[$tag] $(grep -E 'stage1 并集' "scratch/logs/$tag-stage1.log" | tail -1)"
  node tools/pool-behavior-distance.mjs --candidate="$tag" > "scratch/logs/$tag-jsd.log" 2>&1
  grep -E "^候选 " "scratch/logs/$tag-jsd.log"
  node tools/promote-champion2p.mjs --pack="$bak" --games=80 > "scratch/logs/$tag-2p80.log" 2>&1
  echo "   2P(80) rc=$? ‖ $(grep -E 'mix |平均 =' "scratch/logs/$tag-2p80.log" | tr '\n' ' ' | cut -c1-150)"
  timeout 400 node scratch/probe-mix-gap.mjs "$bak" mix 200 > "scratch/logs/$tag-mixprobe.log" 2>&1
  echo "   mix 200 局 ‖ $(grep -E '胜率' "scratch/logs/$tag-mixprobe.log" | tail -1)"
done
echo "WAVE18-DONE $(date '+%H:%M:%S')"
