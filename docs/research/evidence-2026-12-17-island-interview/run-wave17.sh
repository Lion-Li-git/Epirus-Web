#!/usr/bin/env bash
# 第十七波：2×2 因式——`mix` 剂量（治 2P 最差格）× 5 人桌权重（治 F 门「被围殴还手率 0.7% < 20%」）。
#   共同父本 = ISL6-RICH-s7（2P 80 局 96.81% / mix 46.25%，Stage-1 G 5.69/6.54 有余量，但 promote --dry 被 F 门阻断）。
#   四角：ISL6 自己 = (mix×3/17, 基础桌)（已在盘）；本波补另外三角，每角两粒 seed ⇒ 变量只有桌权重与对手剂量。
set -uo pipefail
cd /d/code/Epirus-Web || exit 1
mkdir -p scratch/arms scratch/logs

POOL_BASE=names:mix,mix,mix,farmer,deepsaver,balanced,random,defend,antidef,wall,heavyfire,gunfocus,reflectspam,combocounter,tankline,human:rule,human:rule
POOL_MIX6=names:mix,mix,mix,mix,mix,mix,farmer,deepsaver,balanced,random,defend,antidef,wall,heavyfire,gunfocus,reflectspam,combocounter,tankline,human:rule,human:rule
SH_BASE=2:multi@5,2:long@2,3:multi@2,5:multi@1,5:long@1
SH_FIVE=2:multi@3,2:long@1,3:multi@2,5:multi@4,5:long@2

arm() {  # $1=tag  $2=pool  $3=shapes  $4=seed
  local tag="$1" pool="$2" shapes="$3" s="$4"
  echo "=== $tag $(date '+%H:%M:%S')"
  node training/proto2/ppo-train.mjs --tag="$tag" --out="scratch/arms/$tag.bak" --workers=6 \
    --up=scratch/arms/ISL6-RICH-s7.bak --games=7200 --batch=96 --lr=0.00005 --seed="$s" \
    --anchorBuf=360 --anchorKlW=0.05 --klCand=0.012 --payoffW=0.42 --wastePen=0.16 \
    --placeW=0.20 --privCritic=1 --seqOutV2=1 --isFix=1 --pfsp=1 --pfspTeamFrac=0.25 \
    --arenaShapes=$shapes --arenaPool=$pool > "scratch/logs/$tag.log" 2>&1
  echo "   rc=$? ‖ $(tail -1 "scratch/logs/$tag.log" | cut -c1-95)"
}

for s in 7 11; do
  arm "ISL8-A5-s$s" "$POOL_BASE" "$SH_FIVE" "$s"     # 只加 5 人桌（单变量 = shapes）
  arm "ISL8-B6-s$s" "$POOL_MIX6" "$SH_BASE" "$s"     # 只加 mix 剂量（单变量 = pool）
  arm "ISL8-C65-s$s" "$POOL_MIX6" "$SH_FIVE" "$s"    # 两样都上
done

echo "== 体检 $(date '+%H:%M:%S')"
for tag in ISL8-A5-s7 ISL8-A5-s11 ISL8-B6-s7 ISL8-B6-s11 ISL8-C65-s7 ISL8-C65-s11; do
  bak="scratch/arms/$tag.bak"
  [ -f "$bak" ] || { echo "[$tag] 产物不在盘，跳过"; continue; }
  node tools/pool-skill-report.mjs --stage=1 --candidate="$bak" > "scratch/logs/$tag-stage1.log" 2>&1
  echo "[$tag] $(grep -E 'stage1 并集' "scratch/logs/$tag-stage1.log" | tail -1)"
  node tools/pool-behavior-distance.mjs --candidate="$tag" > "scratch/logs/$tag-jsd.log" 2>&1
  grep -E "^候选 " "scratch/logs/$tag-jsd.log"
  node tools/promote-champion2p.mjs --pack="$bak" --games=80 > "scratch/logs/$tag-2p80.log" 2>&1
  echo "   2P(80) rc=$? ‖ $(grep -E 'mix |平均 =' "scratch/logs/$tag-2p80.log" | tr '\n' ' ' | cut -c1-150)"
done
echo "WAVE17-DONE $(date '+%H:%M:%S')"
