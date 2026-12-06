#!/usr/bin/env bash
# night-l-mine-armor.sh —— 第三枚候选：**原地升级 V2-MINE-CLEAN**（现役最强 2P 99.13%，但只有一个目标键 mine）
#   为什么要它：armor/tank 走的是"半池方向"（现 8/13 ‖ 10/13），而按 1/2 口径**换包比加包快一倍**
#   （换一枚：计数 +1 线不动；加一枚：计数 +1 线 +0.5）。拿池内 h64 且考卷最干净的枚注 armor，
#   新枚保住 mine ⇒ 顶掉母本自己 ⇒ mine 不丢、armor +1、可能的 tank/环/bigT 顺带涨。
#   配方 = D-46 注入 + 白班温和剂量条件化 + 本班齐刷桌收尾（A 组证明它修 `只枪` 那一侧）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-l.log
mkdir -p scratch/logs
M=V2-MINE-CLEAN
LINEAGE='const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const m=JSON.parse(f(p+".meta.json","utf8"));const c=m.container||{};console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p,"utf8"))+" ‖ v="+c.v+" hid2="+c.hid2+" params="+c.n+" ‖ teamFrac="+m.pfspTeamFrac+" wastePen="+m.wastePen);'

echo "[$(date +%H:%M)] 1/4 注 armor 60 步 ← $M" | tee -a "$LOG"
node training/proto2/supfit-gd.mjs --up="docs/artifacts/$M.bak" --out="scratch/arms/L-$M-INJ.bak" \
  --teacher="pack:docs/artifacts/$M.bak" --teacher2=armor --teacher2frac=0.55 --objective=cand --dagger=1 \
  --lr=4e-4 --groups=3300 --shapeBal=1 --classPow=0.35 --steps=60 --seed=8811 >scratch/logs/L-inj.log 2>&1
RC=$?
echo "   rc=$RC ‖ 产物 $([ -f scratch/arms/L-$M-INJ.bak ] && echo 有 || echo 无)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ 注入失败：$(tail -1 scratch/logs/L-inj.log | cut -c1-90)" | tee -a "$LOG"; exit 2; }

for sd in 9201 9202; do
  echo "[$(date +%H:%M)] 2/4 回血 6000 局（seed $sd）" | tee -a "$LOG"
  node training/proto2/ppo-train.mjs --up="scratch/arms/L-$M-INJ.bak" --out="scratch/arms/L-$M-R$sd.bak" --seed="$sd" \
    --workers=8 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --lamExp=0.35 --beadSpendW=0.30 --pfsp=1 --pfspTeamFrac=0.3 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 >scratch/logs/L-train-$sd.log 2>&1
  RC=$?
  echo "   rc=$RC ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' scratch/logs/L-train-$sd.log | tail -1)" | tee -a "$LOG"
  [ "$RC" -eq 0 ] || { echo "   ⛔ 训练失败：$(grep -oE '腿[A-Z][^‖]{0,40}' scratch/logs/L-train-$sd.log | tail -1)" | tee -a "$LOG"; continue; }
  node -e "$LINEAGE" "scratch/arms/L-$M-R$sd.bak" | tee -a "$LOG"
  node tools/promote-champion2p.mjs --pack="scratch/arms/L-$M-R$sd.bak" --games=40 >scratch/logs/L-2p-$sd.log 2>&1
  RC=$?
  echo "   2P rc=$RC ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' scratch/logs/L-2p-$sd.log | tail -1)" | tee -a "$LOG"
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/L-$M-R$sd.bak" --out=scratch/skill-report >scratch/logs/L-s1-$sd.log 2>&1
  node -e 'const{readFileSync:f}=require("fs");const KEYS=["armor","tank","cannon","proto","miniT","mine","transfer","taunt","laserEye","firestorm"];try{const j=JSON.parse(f("scratch/skill-report/"+process.argv[1]+".json"));const c=j.stage1.coverage;const cl=j.stage1.closure||{};console.log("   "+process.argv[1]+" ‖ 键 "+KEYS.filter(k=>(c[k]||0)>0).map(k=>k+":"+(c[k]>999?"999+":c[k])).join("/")+" ‖ win "+j.stage1.winRate+" ‖ 珠 "+(cl.charge&&cl.charge.rate)+" ‖ 天火 "+(cl.firestorm&&cl.firestorm.rate));}catch(e){console.log("   "+process.argv[1]+" 无 Stage-1");}' "L-$M-R$sd" | tee -a "$LOG"
done
echo "[$(date +%H:%M)] 第三枚候选跑完" | tee -a "$LOG"
