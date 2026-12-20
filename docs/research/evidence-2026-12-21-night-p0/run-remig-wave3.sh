#!/bin/sh
# 第三波：M6/M8 那两枚"唯一挂点都是 long 打不穿（G4）"的宽件，各加一剂留破口旋钮重做
#   动法来源 FINDING §八（活面清单）+ §十七之三（白班要修的方向）
#   对照（不带破口）= M6 / M8 的在册读数，同尺同夹具，不重跑
# 用法：sh docs/research/evidence-2026-12-21-night-p0/run-remig-wave3.sh
set -eu
EV=docs/research/evidence-2026-12-21-night-p0
POOLNAMES="names:tankline,heavyfire,beadburst,reflectspam,guardgun,mix,random,defend,wall,farmer,deepsaver,gunfocus,human:rule,human:rule"
run() {
  new=$1 ; up=$2 ; seed=$3 ; shapes=$4
  echo "=== $new  up=$up  seed=$seed  $(date +%H:%M:%S)"
  node training/proto2/ppo-train.mjs --up=docs/artifacts/$up.bak --out=docs/artifacts/$new.bak \
    --seed=$seed --games=4500 --batch=96 --epochs=3 --minibatch=256 --lr=0.00015 --temp=0.5 \
    --clipEps=0.15 --targetKl=0.03 --entW=0.005 --gamma=0.96 --gaeLambda=0.95 --criticHid=64 \
    --anchorKlW=0.04 --selfPlayFrac=0.25 --poolOppFrac=0.25 --payoffW=0.42 --pfsp=1 --pfspTeamFrac=0.25 \
    --arenaPool="$POOLNAMES" --arenaShapes="$shapes" --bagFix=1 --seqOutV2=1 \
    --crossFireW=0.20 --zeroThreatDefPen=0.12 > $EV/arm-${new#V3-}.log 2>&1
  echo "  rc=$? $(ls -la docs/artifacts/$new.bak 2>/dev/null | awk '{print $5" 字节"}')"
  tail -2 $EV/arm-${new#V3-}.log | cut -c1-170
}
# W1 = M6 的原件 + 破口；hard 侧 2P 要三张 2 人桌才出数（§十五之二）
run V3-Q1221-W1 V2-E3B-F60-PPO 20261251 "2:multi@3,3:multi@3,5:multi@3,5:long@2"
# W2 = M8 的原件（本批最宽 union 25）+ 破口
run V3-Q1221-W2 COMBO5K-MULTI-PPO 20261252 "2:multi@2,3:multi@3,5:multi@3,5:long@2"
echo "ALL DONE $(date +%H:%M:%S)"
