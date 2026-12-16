#!/usr/bin/env bash
# 第十六波：`mix`（全能型 st:mix）那一格的**剂量响应曲线**第三、四档。
#   起点统一 = ISL6-RICH-s7（mix 权重 3/17 时该格 46.25%），单变量 = 对手桌里 mix 的席数（5 与 7），每档两粒 seed。
#   已在册的两档：mix×1（ISL5-RICH-s7）→ 38.75%，mix×3（ISL6-RICH-s7）→ 46.25%（同一把 80 局尺）。
#   2P 一律 --games=80（40 局尺会把噪声记成过门：ISL6 在 40 局是 55.0%「过」，80 局掉回 46.25%）。
set -uo pipefail
cd /d/code/Epirus-Web || exit 1
mkdir -p scratch/arms scratch/logs

mkpool() {  # $1 = mix 席数，其余 14 席固定
  local n="$1"; local rep=""
  local i=0
  while [ "$i" -lt "$n" ]; do rep="$rep,mix"; i=$((i + 1)); done
  echo "names:${rep#,},farmer,deepsaver,balanced,random,defend,antidef,wall,heavyfire,gunfocus,reflectspam,combocounter,tankline,human:rule"
}

arm() {  # $1 = tag, $2 = mix 席数, $3 = seed
  local tag="$1" dose="$2" s="$3"
  echo "=== $tag (mix×$dose) $(date '+%H:%M:%S')"
  node training/proto2/ppo-train.mjs --tag="$tag" --out="scratch/arms/$tag.bak" --workers=6 \
    --up=scratch/arms/ISL6-RICH-s7.bak --games=7200 --batch=96 --lr=0.00005 --seed="$s" \
    --anchorBuf=360 --anchorKlW=0.05 --klCand=0.012 --payoffW=0.42 --wastePen=0.16 \
    --placeW=0.20 --privCritic=1 --seqOutV2=1 --isFix=1 --pfsp=1 --pfspTeamFrac=0.25 \
    --arenaShapes=2:multi@5,2:long@2,3:multi@2,5:multi@1,5:long@1 \
    --arenaPool="$(mkpool "$dose")" > "scratch/logs/$tag.log" 2>&1
  echo "   rc=$? ‖ $(tail -1 "scratch/logs/$tag.log" | cut -c1-95)"
}

for s in 7 11; do
  arm "ISL7-M5-s$s" 5 "$s"
  arm "ISL7-M7-s$s" 7 "$s"
done

echo "== 体检 $(date '+%H:%M:%S')"
for tag in ISL7-M5-s7 ISL7-M5-s11 ISL7-M7-s7 ISL7-M7-s11; do
  bak="scratch/arms/$tag.bak"
  [ -f "$bak" ] || { echo "[$tag] 产物不在盘，跳过"; continue; }
  node tools/pool-skill-report.mjs --stage=1 --candidate="$bak" > "scratch/logs/$tag-stage1.log" 2>&1
  echo "[$tag] $(grep -E 'stage1 并集' "scratch/logs/$tag-stage1.log" | tail -1)"
  node tools/pool-behavior-distance.mjs --candidate="$tag" > "scratch/logs/$tag-jsd.log" 2>&1
  grep -E "^候选 " "scratch/logs/$tag-jsd.log"
  node tools/promote-champion2p.mjs --pack="$bak" --games=80 > "scratch/logs/$tag-2p80.log" 2>&1
  echo "   2P(80) rc=$? ‖ $(grep -E 'mix |平均 =' "scratch/logs/$tag-2p80.log" | tr '\n' ' ' | cut -c1-150)"
done
echo "WAVE16-DONE $(date '+%H:%M:%S')"
