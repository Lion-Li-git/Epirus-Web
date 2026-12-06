#!/usr/bin/env bash
# night-q-frac-replicate.sh —— 把 A4 那记 77.5pt 的坍塌**再跑一粒 seed**，分清"旗标效应"与"这一次训练的轨迹"
#   为什么要复现：A4 里 `V2-COMBO5K-COND` 同 seed 同剂量只差旗标，`breakdef` 从 T00 的 **100.0%** 掉到 T30 的 **22.5%**（2P 因此过门=否）。
#   幅度远超单局噪声，但每一臂只有**一次训练**⇒ 按"重复测量不是复现 / 干预要多个起点"的规矩，
#   单凭一次运行不能把 77.5pt 归给旗标本身——训练轨迹方差在这个尺寸上完全可能造成同量级摆动。
#   做法：只加 seed（1265/1266 各跑 T00 与 T30 两臂，其余逐字同 A4），看 `breakdef` 是否在第二粒 seed 上再次分道。
#     两粒 seed 同向 ⇒ 可以写"frac=0.3 在这粒起点上会打掉破防对局"；反向或不动 ⇒ 只能写"单跑不可归因"，旗标册要降级。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-q.log
mkdir -p scratch/logs
COMMON="--workers=8 --games=3600 --lr=2e-4 --pfsp=1 --isFix=1 --seqOutV2=1 --ecoMix=0 --payoffW=0.42 --wastePen=0.12 --anchorKlW=0.06 --klCand=0.03 --arenaShapes=2:multi@3,5:multi@3,5:long@4"
LINEAGE='const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const m=JSON.parse(f(p+".meta.json","utf8"));const c=m.container||{};console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p,"utf8"))+" hid2="+c.hid2+" teamFrac="+m.pfspTeamFrac);'

arm() { # $1=tag $2=frac(空或0.3) $3=seed
  local tag=$1 tf=$2 sd=$3
  echo "[$(date +%H:%M)] 训练 $tag（seed=$sd ‖ frac=${tf:-未加}）" | tee -a "$LOG"
  node training/proto2/ppo-train.mjs --up=scratch/arms/V2-COMBO5K-COND.bak --out="scratch/arms/$tag.bak" --seed="$sd" $COMMON ${tf:+--pfspTeamFrac=$tf} >"scratch/logs/Q-train-$tag.log" 2>&1
  local rc=$?
  echo "   rc=$rc ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/Q-train-$tag.log" | tail -1)" | tee -a "$LOG"
  [ "$rc" -eq 0 ] || { echo "   ⛔ 训练失败（尾行 $(tail -1 "scratch/logs/Q-train-$tag.log" | cut -c1-90)）" | tee -a "$LOG"; return 1; }
  node -e "$LINEAGE" "scratch/arms/$tag.bak" | tee -a "$LOG"
  node tools/promote-champion2p.mjs --pack="scratch/arms/$tag.bak" --games=40 >"scratch/logs/Q-2p-$tag.log" 2>&1
  rc=$?
  echo "   2P rc=$rc ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/Q-2p-$tag.log" | tail -1) ‖ breakdef $(grep -oE 'breakdef +[0-9.]+%' "scratch/logs/Q-2p-$tag.log" | tail -1)" | tee -a "$LOG"
}

arm Q-C5K-T00-s1265 ''   1265
arm Q-C5K-T30-s1265 0.3  1265
echo "[$(date +%H:%M)] Q 组收工 ⇒ 与 A4 的 s1264 并排看 breakdef 是否再次分道" | tee -a "$LOG"
