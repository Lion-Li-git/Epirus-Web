#!/usr/bin/env bash
# night-t-second-dose.sh —— 给 C 组那枚"键面最好却只差一格考卷"的注入件补**第二剂通用回血**
#   为什么是它：`C-PFSP-C1-CANMINE-R9101` 六键齐全（armor:71 / tank:9 / cannon:81 / miniT:4 / mine:18 / firestorm:1 ‖ 并集 22）
#     2P 平均 90.56，**只死在一格** `reflectmix 0.0%`（其余基准全 100）⇒ 不是弱，是一个对局形状没打通。
#   为什么用续训而不是重训：本仓在册结论「注入后的正解是第二剂通用回血」（12-06，5 粒起点命中 4）
#     ⇒ 直接在同一枚上再吃一剂通用回血，比重开一臂更便宜也更有先例；负压类处方（wastePen 加档）已被否过，别再来一剂。
#   为什么值得占时间：母本 `PFSP-C1-CANMINE` 是 soft 带**早班同质 PFSP 件**（白班 P1 点名要清的那批）且
#     **不是夹具窗口成员**（窗口 = hard 前四 + soft 首枚 `COMBO2P-TRANS-PPO`）⇒ 退它不触发全池 Stage-1 重扫。
#     覆盖账（现算）：母本四键在新枚里都接得住（cannon:81 ‖ miniT:4 ‖ mine:18 ‖ firestorm:1）
#     ⇒ `armor 10→11` ‖ **`tank 12→13` = 半池方向达标** ‖ `N=26`、`13/13` 都不动 ‖ 顺带清一枚 legacy PFSP。
#   ⚠ 判据只有一个：2P 过门（严格 >50% 每条基准）。不过就记"第二剂也救不回 reflectmix 这一格"，不入池。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-t.log
mkdir -p scratch/logs
LINEAGE='const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const m=JSON.parse(f(p+".meta.json","utf8"));const c=m.container||{};console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p,"utf8"))+" hid2="+c.hid2+" teamFrac="+m.pfspTeamFrac+" 起点 "+String(m.parent||"?").replace(/^.*\//,""));'

dose() { # $1=起点 $2=tag $3=seed
  local up=$1 tag=$2 sd=$3
  echo "[$(date +%H:%M)] 第二剂 $tag ← $up（seed=$sd ‖ 6000 局 ‖ frac=0.3）" | tee -a "$LOG"
  node training/proto2/ppo-train.mjs --up="$up" --out="scratch/arms/$tag.bak" --seed="$sd" \
    --workers=8 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --lamExp=0.35 --beadSpendW=0.30 --pfsp=1 --pfspTeamFrac=0.3 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 >"scratch/logs/T-train-$tag.log" 2>&1
  local rc=$?
  echo "   rc=$rc ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/T-train-$tag.log" | tail -1)" | tee -a "$LOG"
  [ "$rc" -eq 0 ] || { echo "   ⛔ 训练失败（尾行 $(tail -1 "scratch/logs/T-train-$tag.log" | cut -c1-90)）" | tee -a "$LOG"; return 1; }
  node -e "$LINEAGE" "scratch/arms/$tag.bak" | tee -a "$LOG"
  node tools/promote-champion2p.mjs --pack="scratch/arms/$tag.bak" --games=40 >"scratch/logs/T-2p-$tag.log" 2>&1
  rc=$?
  echo "   2P rc=$rc ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/T-2p-$tag.log" | tail -1)" | tee -a "$LOG"
  echo "   不合格基准：$(grep -E '不合格' "scratch/logs/T-2p-$tag.log" | tr -s ' ' | tr '\n' ' ')" | tee -a "$LOG"
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/$tag.bak" --out=scratch/skill-report >"scratch/logs/T-s1-$tag.log" 2>&1
  node -e "const j=require('$PWD/scratch/skill-report/'+process.argv[1]+'.json');const c=j.stage1.coverage;const K=['cannon','proto','miniT','mine','transfer','taunt','laserEye','firestorm','armor','tank'];console.log('   键面 win',j.stage1.winRate,'‖',K.filter(k=>(c[k]||0)>0).map(k=>k+':'+c[k]).join(' '));" "$tag" | tee -a "$LOG"
}

dose scratch/arms/C-PFSP-C1-CANMINE-R9101.bak T-CANMINE-D2-9401 9401
echo "[$(date +%H:%M)] T 组收工 ⇒ 过门才谈入池（顶 PFSP-C1-CANMINE ⇒ tank 12→13 达标）" | tee -a "$LOG"
