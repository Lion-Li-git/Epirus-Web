#!/usr/bin/env bash
# S 队列（12-05 05:1x）：两件事，都只动一根变量
#   ① **剂量**：M2 / N1 在 60 局重量后是"差 2~3pt 未过线"（家 48% / 47%）⇒ 只把 `--games` 从 6000 抬到 12000，
#      其余一字不动（同 seed / 同 payoffW / 同桌形）⇒ 测"再多训一轮"能不能把它们送过线（也顺带看强度会不会反过来掉）。
#   ② **band 边界**（由 S2 同一枚产物供读数）：`PROTW64-ECO3-PPO × tank` 家只有 25%（名单内但桌薄）
#      ⇒ 按 §七 的机制**预测不成家**（薄桌那档此前 0/5）。这一读数是给规则再要一个可失败点，不是给它凑成功样本。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
BAL="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"

arm() { # $1=name $2=up $3=games
  node training/proto2/ppo-train.mjs --up="$2" --payoffW=0.42 --arenaShapes="$BAL" \
    --games=$3 --workers=8 --seed=1205 --out="scratch/arms/$1.bak" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? games=$3 $(tail -1 "scratch/logs/$1.log" | cut -c1-64)"
}

case "${1:-A}" in
  A)
    arm S1-TKTAC-12K  scratch/arms/M2-TKTAC-w64.bak           12000
    ;;
  B)
    # S2 一枚同时供两个读数：proto（剂量能否送过线）与 tank（同母本、家只 25% 的 band 边界反例）
    # ⇒ 不再单开"S3"：P 队列已经因为同母本同配方同 seed 跑出同 wid 的重复臂（P1≡P9），这里不重犯。
    arm S2-PROTOECO3-12K docs/artifacts/PROTW64-ECO3-PPO.bak  12000
    ;;
  *) echo "stream 只认 A|B"; exit 2;;
esac
echo "stream ${1:-A} 收工 $(date +%H:%M)"
