#!/usr/bin/env bash
# night-n-reflect.sh —— A4：**第二/第三粒起点**检验 --pfspTeamFrac 到底修的是哪一类格子
#   为什么换格：A 组里 只枪压制 修好了（38.0→4.0）但 珠爆发 修不动（73.0→70.7），而只有 1 粒起点复现。
#   本班 profile 了三枚白班点名"2P 96-98% 却被人席否"的臂，发现它们的洞**不是只枪**（0.0–4.5），
#   而是 **全程刷反弹**：V2-PGCN-P2 long 65.5% / multi 46.0%，V2-COMBO5K-COND long 39.0%，V2-CAN-CLEAN 29.5%。
#   reflectspam 在 38 项 pfspBank 里 ⇒ 齐刷桌能造出 4 席刷反弹的桌 ⇒ 这是一个干净的跨起点、跨格子检验：
#     若 long 刷反弹大幅下降 ⇒ 「齐刷桌修的是 4 席同脚本这一类格子」；若不动 ⇒ 「只修只枪那一类」，机制解释要改写。
#   唯一变量 = --pfspTeamFrac；其余逐字相同（同 seed、同 3600 局、同 wastePen/锚/桌形），与 A 组同一台配方。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-n.log
mkdir -p scratch/logs
COMMON="--workers=8 --games=3600 --lr=2e-4 --pfsp=1 --isFix=1 --seqOutV2=1 --ecoMix=0 --payoffW=0.42 --wastePen=0.12 --anchorKlW=0.06 --klCand=0.03 --arenaShapes=2:multi@3,5:multi@3,5:long@4"
LINEAGE='const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const m=JSON.parse(f(p+".meta.json","utf8"));const c=m.container||{};console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p,"utf8"))+" ‖ v="+c.v+" hid2="+c.hid2+" params="+c.n+" ‖ teamFrac="+m.pfspTeamFrac);'

pair() { # $1=起点  $2=seed
  local up="scratch/arms/$1.bak" tag
  for tf in "" 0.3; do
    tag="A4-$1-$( [ -z "$tf" ] && echo T00 || echo T30 )"
    echo "[$(date +%H:%M)] 训练 $tag（起点 $1 ‖ teamFrac=${tf:-未加}）" | tee -a "$LOG"
    node training/proto2/ppo-train.mjs --up="$up" --out="scratch/arms/$tag.bak" --seed="$2" $COMMON ${tf:+--pfspTeamFrac=$tf} >"scratch/logs/N-train-$tag.log" 2>&1
    RC=$?
    echo "   rc=$RC ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/N-train-$tag.log" | tail -1)" | tee -a "$LOG"
    [ "$RC" -eq 0 ] || { echo "   ⛔ $tag 训练失败：$(grep -oE '腿[A-Z][^‖]{0,50}' "scratch/logs/N-train-$tag.log" | tail -1)" | tee -a "$LOG"; continue; }
    node -e "$LINEAGE" "scratch/arms/$tag.bak" | tee -a "$LOG"
    node tools/promote-champion2p.mjs --pack="scratch/arms/$tag.bak" --games=40 >"scratch/logs/N-2p-$tag.log" 2>&1
    RC=$?
    echo "   2P rc=$RC ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/N-2p-$tag.log" | tail -1)" | tee -a "$LOG"
    node tools/probe-human-seat.mjs --packs="scratch/arms/$tag.bak" --seed=90210 --modes=multi,long --games=200 >"scratch/logs/N-seat-$tag.log" 2>&1
    RC=$?
    echo "   人席 rc=$RC ‖ $(grep -oE 'multi.*|long.*' "scratch/logs/N-seat-$tag.log" | sed -n '1p' | grep -oE '全程刷反弹 [0-9.]+%') ‖ $(grep -oE 'long.*' "scratch/logs/N-seat-$tag.log" | grep -oE '全程刷反弹 [0-9.]+%') ‖ 最大格 $(grep -oE '[0-9]+\.[0-9]+%' "scratch/logs/N-seat-$tag.log" | tr -d '%' | sort -g | tail -1)" | tee -a "$LOG"
  done
}

pair V2-PGCN-P2 1263
pair V2-COMBO5K-COND 1264
echo "[$(date +%H:%M)] A4 收工" | tee -a "$LOG"
