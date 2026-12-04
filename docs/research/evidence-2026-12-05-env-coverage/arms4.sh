#!/usr/bin/env bash
# P 队列（12-05 04:3x · push）：把 §六之二 归纳出的规则**当成可失败的预测**用到剩下 9 对上。
#   规则（跑前写死在这里，不许读到账再挪）：
#     **母本某格家高 ≥40% ⇒ `payoffW=0.42` 均衡 11 格续训 6000 局，能把那一格抬到 ≥50%（= 新增一枚真载体）**
#   支撑它的三个正例（M2 40→50 ‖ N4 45→55 ‖ D6 40→85）与一个反例（M1 35→40，落在 30–39% 档）。
#   ⇒ 这 9 对全在 ≥40% 档，所以**预测 9/9 成家**。少一枚都要写进规则的边界，不许挑成功的引。
#   配方与 M 队列一字相同（seed 1205 / 6000 局 / 8 workers / 无 unlock / 无 shapeKey）。
#   ⚠ 扩容件一律新名 + `--noise=0`（见 CHANGELOG 第十二批的自伤记录）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
BAL="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"
GAMES=6000; WORKERS=8; SEED=1205

arm() { # $1=name $2=up
  node training/proto2/ppo-train.mjs --up="$2" --payoffW=0.42 --arenaShapes="$BAL" \
    --games=$GAMES --workers=$WORKERS --seed=$SEED --out="scratch/arms/$1.bak" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? $(tail -1 "scratch/logs/$1.log" | cut -c1-72)"
}

case "${1:-A}" in
  A)
    arm P1-TFW64-RING     docs/artifacts/TFW64-COMBO-PPO.bak     # ring  @5:long 40
    arm P2-PROTOH2-RING   docs/artifacts/PROTW64-H2-SOFT.bak     # ring  @2:long 40
    arm P3-DRR3E-RING     scratch/arms/P-DR-R3E-w64.bak          # ring  @5:long 45
    arm P4-PROTOH2-BIGT   docs/artifacts/PROTW64-H2-SOFT.bak     # bigT  @2:multi4 40
    arm P5-TF2RD-BIGT     scratch/arms/TF2-RD-w64.bak            # bigT  @2:multi 40
    ;;
  B)
    arm P6-PGCNCANNON     docs/artifacts/PGCNW64-FIRE-C1-PPO.bak # cannon @5:long 45
    arm P7-TAR9-TANK      docs/artifacts/TAR9W64-FIX.bak         # tank   @5:multi4 45
    arm P8-TAH1-TANK      scratch/arms/P-TA-H1-S600-w64.bak      # tank   @8:multi 45
    arm P9-TFW64-TRANSFER docs/artifacts/TFW64-COMBO-PPO.bak     # transfer @2:multi4 40
    ;;
  *) echo "stream 只认 A|B"; exit 2;;
esac
echo "stream ${1:-A} 收工 $(date +%H:%M)"
