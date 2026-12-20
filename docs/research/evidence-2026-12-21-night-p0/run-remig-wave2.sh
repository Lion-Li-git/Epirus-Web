#!/bin/sh
# 第二波重迁移：把现役"不可训 / 体检真值 block"那几枚的 v2 原件按 v3 规则各重做一枚
# 配方 = 本班 M1B/M2C 的逐字配置（arenaPool 覆盖 2P 二十格，见 FINDING §十五）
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
    --arenaPool="$POOLNAMES" --arenaShapes="$shapes" --bagFix=1 --seqOutV2=1 > $EV/arm-${new#V3-}.log 2>&1
  echo "  rc=$? $(ls -la docs/artifacts/$new.bak 2>/dev/null | awk '{print $5" 字节"}')"
  tail -2 $EV/arm-${new#V3-}.log | cut -c1-170
}
run V3-Q1221-M3 DIV-LEW-P1 20261241 "2:multi@2,3:multi@3,5:multi@3,5:long@2"
run V3-Q1221-M4 HL-P18HP-s7 20261242 "2:multi@2,3:multi@3,5:multi@3,5:long@2"
run V3-Q1221-M5 STYL-MX8CN-P3 20261243 "2:multi@2,3:multi@3,5:multi@3,5:long@2"
run V3-Q1221-M6 V2-E3B-F60-PPO 20261244 "2:multi@3,3:multi@3,5:multi@3,5:long@2"
run V3-Q1221-M7 V2-COMBO5K-P2 20261245 "2:multi@2,3:multi@3,5:multi@3,5:long@2"
run V3-Q1221-M8 COMBO5K-MULTI-PPO 20261246 "2:multi@2,3:multi@3,5:multi@3,5:long@2"
echo "ALL DONE $(date +%H:%M:%S)"
