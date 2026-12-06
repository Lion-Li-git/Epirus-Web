#!/usr/bin/env bash
# night-a3-dose.sh —— 剂量腿：A1/A2 只验了 0.3，这一批问"是不是刀尖上的剂量"（0.15 / 0.6 两档，起点 E3b）
#   与 A1 逐字同配（同 seed 1261、同 3600 局、同 wastePen/锚/桌形），唯一变量 = --pfspTeamFrac。
#   判据同 A1：2P 过门 + 人席最大格 + long 只枪压制；剂量响应若单调才配写进配方，否则只写"0.3 有效"。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-a3.log
mkdir -p scratch/logs scratch/arms
COMMON="--workers=8 --games=3600 --lr=2e-4 --pfsp=1 --isFix=1 --seqOutV2=1 --ecoMix=0 --payoffW=0.42 --wastePen=0.12 --anchorKlW=0.06 --klCand=0.03 --arenaShapes=2:multi@3,5:multi@3,5:long@4"
LINEAGE='const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const m=JSON.parse(f(p+".meta.json","utf8"));const c=m.container||{};console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p,"utf8"))+" ‖ v="+c.v+" hid2="+c.hid2+" params="+c.n+" ‖ teamFrac="+m.pfspTeamFrac);'

for tf in 0.15 0.6; do
  tag="A3-$(echo "$tf" | tr -d '.')"
  echo "[$(date +%H:%M)] 训练 $tag（E3b ‖ teamFrac=$tf）" >>"$LOG"
  node training/proto2/ppo-train.mjs --up=scratch/arms/E3b-GEN-THEN-PFSP.bak --out="scratch/arms/$tag.bak" --seed=1261 $COMMON --pfspTeamFrac="$tf" >"scratch/logs/A-train-$tag.log" 2>&1
  RC=$?
  echo "[$(date +%H:%M)]   $tag 训练 rc=$RC ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/A-train-$tag.log" | tail -1)" >>"$LOG"
  [ "$RC" -eq 0 ] || { echo "[$(date +%H:%M)]   ⛔ $tag 不判" >>"$LOG"; continue; }
  node -e "$LINEAGE" "scratch/arms/$tag.bak" >>"$LOG" 2>&1
  node tools/promote-champion2p.mjs --pack="scratch/arms/$tag.bak" --games=40 >"scratch/logs/A-2p-$tag.log" 2>&1
  RC=$?
  echo "[$(date +%H:%M)]   $tag 2P rc=$RC ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/A-2p-$tag.log" | tail -1)" >>"$LOG"
  node tools/probe-human-seat.mjs --packs="scratch/arms/$tag.bak" --seed=90210 --modes=multi,long --games=200 >"scratch/logs/A-seat-$tag.log" 2>&1
  RC=$?
  MX=$(grep -oE '[0-9]+\.[0-9]+%' "scratch/logs/A-seat-$tag.log" | tr -d '%' | sort -g | tail -1)
  echo "[$(date +%H:%M)]   $tag 人席 rc=$RC ‖ 最大格 ${MX}% ‖ long 只枪压制 $(grep -oE '只枪压制 [0-9]+\.[0-9]+%' "scratch/logs/A-seat-$tag.log" | tail -1)" >>"$LOG"
done
echo "[$(date +%H:%M)] A3 剂量腿收工" >>"$LOG"
