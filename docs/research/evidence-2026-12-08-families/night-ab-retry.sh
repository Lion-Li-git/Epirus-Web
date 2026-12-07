#!/usr/bin/env bash
# night-ab-retry.sh —— 12-08 夜班 AB 组第二腿
#   AB1：注入产物本身是好的（腿D 红已查明是 selftest3 的兜底键表把 charge#elec/charge#boom 并成一键的假红，见 CHANGELOG），
#         所以直接复用 AB1-C5K-LE-INJ.bak 只重跑「回血 + 考卷 + Stage-1」。
#   AB2：第一腿的 ration6b 注入**一颗地雷标签都没出**（种类表里没有 地雷）——supfit 默认桌形是 3 人局，
#         而 ration 教师的地雷支路要求 aliveN≥4（supfit-gd.mjs:788）⇒ 必须显式给 5 人桌形重注。
#         判线顺序照 D-46：先看 地雷 标签支持数，≥25 才花回血的 6000 局。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-ab2.log
mkdir -p scratch/logs scratch/arms

rec() { # $1=臂名 $2=注入产物 $3=seed
  node training/proto2/ppo-train.mjs --up="$2" --out="scratch/arms/$1-R.bak" --seed="$3" \
    --workers=5 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --beadSpendW=0.30 --lamExp=0.35 --pfsp=1 --pfspTeamFrac=0.3 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 >"scratch/logs/AB2-train-$1.log" 2>&1
  local rc=$?
  [ $rc -eq 0 ] || { echo "   ⛔ 回血失败 rc=$rc ‖ $(tail -1 "scratch/logs/AB2-train-$1.log" | cut -c1-120)" | tee -a "$LOG"; return 8; }
  echo "   回血 rc=0 ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/AB2-train-$1.log" | tail -1)" | tee -a "$LOG"
  node -e 'const{widOf}=require("./champion-map/pack-id.mjs");const fs=require("fs");const p=process.argv[1];
    const m=JSON.parse(fs.readFileSync(p+".meta.json","utf8"));const c=m.container||{};
    console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(fs.readFileSync(p,"utf8"))+" ‖ v="+c.v+" "+c.input+" hid2="+c.hid2+" params="+c.n+" ‖ 起点 "+String(m.parent||"?").replace(/^.*\//,""));' "$2" | tee -a "$LOG"
}

judge() { # $1=臂名
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1-R.bak" --games=40 >"scratch/logs/AB2-2p-$1.log" 2>&1
  echo "   2P rc=$? ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/AB2-2p-$1.log" | tail -1) ‖ 挂: $(grep -E '不合格' "scratch/logs/AB2-2p-$1.log" | tr -s ' ' | cut -d' ' -f1-2 | tr '\n' ' ')" | tee -a "$LOG"
  node tools/pool-skill-report.mjs --pack="scratch/arms/$1-R.bak" --id="$1" --stage=1 --out=scratch/skill-report >"scratch/logs/AB2-s1-$1.log" 2>&1
  echo "   Stage-1 rc=$? ‖ $(node -e "
    const fs=require('fs');const j=JSON.parse(fs.readFileSync('scratch/skill-report/$1.json','utf8'));const s=j.stage1;const cl=s.closure||{};
    const K=['mine','miniT','laserEye','firestorm','cannon','proto','transfer','taunt','armor','tank'];
    const v=(k)=>{const c=cl[k]||{};return c.readable?(100*c.rate).toFixed(0)+'%':'无票('+(c.uses||0)+')';};
    console.log('win '+s.winRate+' ‖ 键 '+K.filter(k=>Number(s.coverage[k]||0)>0).map(k=>k+':'+s.coverage[k]).join(' ')+' ‖ 珠 '+v('charge')+' ‖ 天火 '+v('firestorm'));
  ")" | tee -a "$LOG"
}

echo "[$(date +%H:%M)] AB1 复用注入产物直接回血（seed 9411）" | tee -a "$LOG"
rec AB1-C5K-LE scratch/arms/AB1-C5K-LE-INJ.bak 9411 && judge AB1-C5K-LE &

(
  echo "[$(date +%H:%M)] AB2 重注 ← V2-E3B-F60-PPO 教师=ration6b（60 步 ‖ 桌形含 5 人局）" | tee -a "$LOG"
  P=docs/artifacts/V2-E3B-F60-PPO.bak
  node training/proto2/supfit-gd.mjs --up="$P" --out="scratch/arms/AB2b-E60-MINE-INJ.bak" \
    --teacher="pack:$P" --teacher2=ration6b --teacher2frac=0.8 --objective=cand --dagger=1 \
    --lr=4e-4 --groups=3300 --shapeBal=1 --classPow=0.35 --steps=60 --seed=8813 \
    --arenaShapes=5:multi@4,5:long@4,3:multi@1,2:multi@1 >"scratch/logs/AB2-inj-b.log" 2>&1
  rc=$?
  [ $rc -eq 0 ] || { echo "   ⛔ 注入失败 rc=$rc ‖ $(tail -1 scratch/logs/AB2-inj-b.log | cut -c1-120)" | tee -a "$LOG"; exit 8; }
  SUP=$(grep -o "地雷=[0-9]*" scratch/logs/AB2-inj-b.log | head -1 | tr -dc '0-9')
  echo "   注入 rc=0 ‖ 地雷标签支持数=${SUP:-0}（<25 就不花回血）‖ $(grep -o '教师标签的种类：.*' scratch/logs/AB2-inj-b.log | cut -c1-160)" | tee -a "$LOG"
  [ -n "$SUP" ] && [ "$SUP" -ge 25 ] || { echo "   ⛔ 地雷支持不足 ⇒ 停 AB2，不烧 6000 局" | tee -a "$LOG"; exit 9; }
  rec AB2b-E60-MINE scratch/arms/AB2b-E60-MINE-INJ.bak 9413 && judge AB2b-E60-MINE
) &
wait
echo "[$(date +%H:%M)] AB 第二腿收工" | tee -a "$LOG"
