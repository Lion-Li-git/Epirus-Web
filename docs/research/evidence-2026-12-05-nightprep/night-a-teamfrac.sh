#!/usr/bin/env bash
# night-a-teamfrac.sh —— A 组：验证 --pfspTeamFrac 能否一针补上「4 席同脚本」盲区（交接 T3 的判据）
#   两个起点都是「2P 高分却被 4 席齐刷否掉」的既有件：
#     E3b-GEN-THEN-PFSP  2P 98.25% 20/20，但 long 只枪压制 38–42.5% ⇒ 人席否决（白班 12-06 实测）
#     V2-ARMOR-P3        2P 98.4% ‖ seatKill=0，但 G4[multi] 珠爆发 73.0%（线 ≤60）
#   每对内部唯一变量 = --pfspTeamFrac（0 vs 0.3）；其余（games/lr/payoff/wastePen/锚/桌形/seed）逐字相同。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-a.log
mkdir -p scratch/logs scratch/arms

COMMON="--workers=8 --games=3600 --lr=2e-4 --pfsp=1 --isFix=1 --seqOutV2=1 --ecoMix=0 --payoffW=0.42 --wastePen=0.12 --anchorKlW=0.06 --klCand=0.03 --arenaShapes=2:multi@3,5:multi@3,5:long@4"

arm() { # $1=臂名 $2=起点 $3=teamFrac（空串=不加旗标） $4=seed
  echo "[$(date +%H:%M)] 训练 $1（起点 $(basename "$2" .bak) ‖ teamFrac=${3:-未加}）" >>"$LOG"
  node training/proto2/ppo-train.mjs --up="$2" --out="scratch/arms/$1.bak" --seed="$4" $COMMON ${3:+--pfspTeamFrac=$3} >"scratch/logs/A-train-$1.log" 2>&1
  RC=$?
  echo "[$(date +%H:%M)]   $1 训练 rc=$RC ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/A-train-$1.log" | tail -1) ‖ $(grep -oE '完成 耗时 [0-9.]+s' "scratch/logs/A-train-$1.log" | tail -1)" >>"$LOG"
  if [ "$RC" -ne 0 ]; then echo "[$(date +%H:%M)]   ⛔ $1 训练失败（尾行：$(tail -1 "scratch/logs/A-train-$1.log" | cut -c1-90)）" >>"$LOG"; return 1; fi
  # 第一枚产物落盘就验血统（AGENTS §16）
  node -e 'const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const o=JSON.parse(f(p+".meta.json"));console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p))+" v="+(o.v||"?")+" params="+(o.params||"?")+" hid2="+((o.cfg||{}).hid2||"?"))' "scratch/arms/$1.bak" >>"$LOG" 2>&1
}

judge() { # $1=臂名
  local P="scratch/arms/$1.bak"
  node tools/promote-champion2p.mjs --pack="$P" --games=40 >"scratch/logs/A-2p-$1.log" 2>&1
  RC=$?
  echo "[$(date +%H:%M)]   $1 2P rc=$RC ‖ $(grep -oE '通过率 [0-9.]+%（[0-9]+/20[^）]*）' "scratch/logs/A-2p-$1.log" | tail -1)" >>"$LOG"
  node tools/probe-human-seat.mjs --packs="$P" --seed=90210 --modes=multi,long --games=200 >"scratch/logs/A-seat-$1.log" 2>&1
  RC=$?
  local MX
  MX=$(grep -oE '[0-9]+\.[0-9]+%' "scratch/logs/A-seat-$1.log" | tr -d '%' | sort -g | tail -1)
  echo "[$(date +%H:%M)]   $1 人席 rc=$RC ‖ 最大格 = ${MX:-?}% ‖ long 只枪压制 $(grep -oE '只枪压制 [0-9]+\.[0-9]+%' "scratch/logs/A-seat-$1.log" | tail -1) ‖ multi 珠爆发 $(grep -oE '珠爆发 [0-9]+\.[0-9]+%' "scratch/logs/A-seat-$1.log" | tail -1)" >>"$LOG"
}

arm A1a-E3B-T0   scratch/arms/E3b-GEN-THEN-PFSP.bak ''    1261
arm A1b-E3B-T30  scratch/arms/E3b-GEN-THEN-PFSP.bak 0.3   1261
judge A1a-E3B-T0
judge A1b-E3B-T30

arm A2a-ARM3-T0  scratch/arms/V2-ARMOR-P3.bak ''          1262
arm A2b-ARM3-T30 scratch/arms/V2-ARMOR-P3.bak 0.3         1262
judge A2a-ARM3-T0
judge A2b-ARM3-T30

echo "[$(date +%H:%M)] A 组收工 ‖ 逐臂：2P / 人席最大格 / 齐刷桌" >>"$LOG"
for id in A1a-E3B-T0 A1b-E3B-T30 A2a-ARM3-T0 A2b-ARM3-T30; do
  T2P=$(grep -oE '通过率 [0-9.]+%（[0-9]+/20[^）]*）' "scratch/logs/A-2p-$id.log" 2>/dev/null | tail -1)
  TF=$(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/A-train-$id.log" 2>/dev/null | tail -1)
  MX=$(awk -F'\t' '/^[^#]/ {for(i=1;i<=NF;i++) if($i ~ /^[0-9]+\.[0-9]+%/){v=$i+0; if(v>m) m=v}} END {printf "%.1f", m}' "scratch/logs/A-seat-$id.log" 2>/dev/null)
  echo "   $id ‖ ${T2P:-2P 无读数} ‖ 人席最大 ${MX:-?}% ‖ ${TF:-齐刷桌 0（未开）}" >>"$LOG"
done
