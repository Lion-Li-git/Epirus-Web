#!/usr/bin/env bash
# V/X 队列（12-05 05:5x）：把 §七之七 那句「条件化容量是瓶颈」变成可判的 A/B，并补 U 队列缺的那条对照。
#   两条臂同一枚母本、同一 seed、同一桌形剂量，只动我真正在测的那一维：
#     X1 = R-RING-PPO-P2-w64 + 8:multi@4 剂量，但**不给** --shapeKey/--shapeModes
#          ⇒ U2 的增益里有多少来自「剂量（那一格多打 4 倍）」而不是「条件化奖励」，以前没隔离过。
#     V1 = RING-PPO-P2 原件（hid2=24）+ 与 U2 一字不差的配方
#          ⇒ U2 的母本副本 R-RING-PPO-P2-w64 是 12-04 用 --noise=0 / maxLogitDiff=0 扩出来的（meta 现读），
#             所以 U2 vs V1 只差第二隐层宽度 ⇒ 直接读「容量」那一维。
#   ⚠ V1 走 --allowLegacyWidth=1：入口闸明写「产物只作研究，禁止入池」⇒ 它是诊断臂，不进 §八 那张换槽表。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
SH_8MULTI="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi@4,10:multi"

arm() { # $1=name $2=up $3=额外旗标串
  # shellcheck disable=SC2086
  node training/proto2/ppo-train.mjs --up="$2" --payoffW=0.42 --arenaShapes="$SH_8MULTI" \
    --games=6000 --workers=8 --seed=1205 $3 --out="scratch/arms/$1.bak" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? $3 ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-60)"
}

case "${1:-A}" in
  A) arm X1-RINGPPO-w64-DOSEONLY scratch/arms/R-RING-PPO-P2-w64.bak "" ;;
  B) arm V1-RINGPPO24-COND docs/artifacts/RING-PPO-P2.bak "--shapeKey=ring:0.14 --shapeModes=multi --allowLegacyWidth=1" ;;
  *) echo "stream 只认 A|B"; exit 2;;
esac
echo "stream ${1:-A} 收工 $(date +%H:%M)"
