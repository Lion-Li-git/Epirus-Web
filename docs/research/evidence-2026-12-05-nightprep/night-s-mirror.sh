#!/usr/bin/env bash
# night-s-mirror.sh —— 把两处"变量没隔离干净"的账补成可归因的（P 组的桌形归因 + A4 的 breakdef 归因）
#   为什么要补：
#     ① P2 原设计是"同 seed 只摘 frac"，实际我把 seed 也换了（P 用 9301/9302，P2 用 9303/9304）
#        ⇒ 现在 P(9301,0.3) 与 P2(9303,0) 之间**没有任何一格只差旗标**，"摘掉桌形也过不了考卷"只能算第二粒起点的旁证，不能算对照。
#        补法：跑 (9301, frac=0) 这一格，把 2×2 里缺的那角补上 ⇒ 与 P 组 9301 臂同 seed 严格配对。
#     ② A4 里 `V2-COMBO5K-COND` 的 `breakdef` 从 T00 的 100.0% 掉到 T30 的 22.5%，但每臂只训一次
#        ⇒ 77.5pt 可能来自训练轨迹而非桌形。补法：同一粒新 seed（1265）把 T00/T30 各跑一遍，看是否再次分道。
#   两件事共用同一台配方（与 A4 逐字同：3600 局 ‖ lr 2e-4 ‖ wastePen 0.12 ‖ anchorKlW 0.06 ‖ klCand 0.03 ‖ 桌形 2:multi@3,5:multi@3,5:long@4）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-s.log
mkdir -p scratch/logs
LINEAGE='const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const m=JSON.parse(f(p+".meta.json","utf8"));const c=m.container||{};console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p,"utf8"))+" hid2="+c.hid2+" teamFrac="+m.pfspTeamFrac);'
train() { # $1=起点 $2=tag $3=seed $4=frac(可空) $5=games
  local up=$1 tag=$2 sd=$3 tf=$4 g=${5:-3600}
  echo "[$(date +%H:%M)] $tag ← $up（seed=$sd ‖ frac=${tf:-未加} ‖ games=$g）" | tee -a "$LOG"
  node training/proto2/ppo-train.mjs --up="$up" --out="scratch/arms/$tag.bak" --seed="$sd" \
    --workers=8 --games="$g" --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --lamExp=0.35 --beadSpendW=0.30 --pfsp=1 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 ${tf:+--pfspTeamFrac=$tf} >"scratch/logs/S-train-$tag.log" 2>&1
  local rc=$?
  echo "   rc=$rc ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/S-train-$tag.log" | tail -1)" | tee -a "$LOG"
  [ "$rc" -eq 0 ] || { echo "   ⛔ 训练失败（尾行 $(tail -1 "scratch/logs/S-train-$tag.log" | cut -c1-90)）" | tee -a "$LOG"; return 1; }
  node -e "$LINEAGE" "scratch/arms/$tag.bak" | tee -a "$LOG"
  node tools/promote-champion2p.mjs --pack="scratch/arms/$tag.bak" --games=40 >"scratch/logs/S-2p-$tag.log" 2>&1
  rc=$?
  echo "   2P rc=$rc ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/S-2p-$tag.log" | tail -1)" | tee -a "$LOG"
  echo "   不合格基准：$(grep -E '不合格' "scratch/logs/S-2p-$tag.log" | tr -s ' ' | tr '\n' ' ')" | tee -a "$LOG"
}

# ① P 组的对角线：把 2×2 缺的两角补上（P 跑了 (9301,0.3)/(9302,0.3)，P2 跑了 (9303,0)/(9304,0) ⇒ **没有任何一格只差旗标**）
#    已知：PG-CN 线 (9302, frac=0.3) 2P 89.94 / beadburst 27.5 / **否**，(9304, frac=0) 2P 93.69 / 最差 60.0 / **是**
#          DG-PG2-SOFT-A3 线 (9301, 0.3) 87.00 / 否，(9303, 0) 77.44 / 否
#    ⇒ 补 (9302, 0) 与 (9304, 0.3)：同 seed 配对才能把"是剂量压垮考卷"与"是 seed 运气"分开。
train scratch/arms/P-PG-CN-INJ.bak           S-PGCN-9302-T00  9302 ''   6000
train scratch/arms/P-PG-CN-INJ.bak           S-PGCN-9304-T30  9304 0.3  6000
# ② A4 的第二粒起点复现（两臂同 seed 1265，只差 frac）
train scratch/arms/V2-COMBO5K-COND.bak        S-C5K-1265-T00  1265 ''   3600
train scratch/arms/V2-COMBO5K-COND.bak        S-C5K-1265-T30  1265 0.3  3600
echo "[$(date +%H:%M)] S 组收工 ⇒ ①看摘掉桌形能否救回扩容件考卷，②看 breakdef 是否第二次分道" | tee -a "$LOG"
