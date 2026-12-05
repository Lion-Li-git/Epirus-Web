#!/usr/bin/env bash
# insert-combo5k.sh —— v2.2.10 第一枚：COMBO5K-MULTI-PPO 顶掉 RD-PG（**串行**，见 memory 的并行覆盖教训）
#   账：2P 97.00% 20/20 过门 ‖ ArenaB +34.66（母本 TFW64-COMBO-PPO +30.46）‖ win 47.75（−4.3）
#       池效果：armor 5→6 ‖ tank 7→8 ‖ proto 9→10 ‖ transfer 6→7 ‖ taunt 6→7，仅 firestorm 11→10（线 8，属削冗余，D-42）
#       闭环 14/8 不动；RD-PG 不带任何缺口键也不是闭环包。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ID=COMBO5K-MULTI-PPO
PACK=docs/artifacts/$ID.bak
EV=docs/research/evidence-2026-12-05-nightprep

echo "[$(date +%H:%M)] 1/6 人席并入 canonical"
node "$EV/seat-append.mjs" --id="$ID" --pack="$PACK" --seeds=90210,90211 || { echo "⛔ 人席失败"; exit 2; }
echo "[$(date +%H:%M)] 2/6 进图 measure-point"
node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$ID" --ver=2.0 --parent=TFW64-COMBO-PPO --bake || { echo "⛔ 进图失败"; exit 2; }
echo "[$(date +%H:%M)] 3/6 pool-add（含 promote --dry）"
node tools/pool-add.mjs --id="$ID" --pack="$PACK" --tier=hard --run-promote \
  --note="v2.2.10 一替一（顶 RD-PG，D-41/D-42）：TFW64-COMBO-PPO 两段式 + armor 注入（60 步）+ 只点名 reflecttank 一格收口；2P 97.00% 20/20（母本 92.4）‖ ArenaB +34.66（母本 +30.46）‖ win 47.75（−4.3）‖ 一枚包带 armor:86 / tank:14 / proto:90 / transfer:28 / taunt:76 五个不互斥缺口键 ⇒ 池 armor 5→6 ‖ tank 7→8 ‖ proto 9→10 ‖ transfer 6→7 ‖ taunt 6→7，仅 firestorm 11→10（线 8，削冗余）‖ 珠/火闭环 14/8 不动 ‖ seatKill=0" \
  || { echo "⛔ pool-add 失败"; exit 2; }
echo "[$(date +%H:%M)] 4/6 退役 RD-PG"
node tools/pool-add.mjs --retire=RD-PG || { echo "⛔ 退役失败"; exit 2; }
echo "[$(date +%H:%M)] 5/6 bundle 重烘"
node tools/build-pool-bundle.mjs --split | tail -2
echo "[$(date +%H:%M)] 6/6 地图重烘 + 对账"
node champion-map/rebuild-map.mjs --data=champion-map/data | grep -oE "断言：[0-9]+ PASS ‖ [0-9]+ FAIL" | tail -1
node tools/check-canonical-seat.mjs | tail -1
node tools/pool-add.mjs --audit | tail -1 | cut -c1-220
echo "[$(date +%H:%M)] 入池链收工"
