#!/usr/bin/env bash
# U 队列（12-05 05:4x）：把 T1 那条**零代码**的通道（`--shapeKey` + `--shapeModes`）推广到别的 ring 载体。
#   依据：§七之七 —— ring 在 `DR-R3E` 上家 40→78%（全局 av 18→44%，2σ=4.9）⇒ 同配方投其他母本，
#   看这是"这一枚包的事"还是"这条通道的性质"（≥2 个独立起点才算机制，记忆里的规矩）。
#   选靶（`game-availability.tsv` 的 `home_ring` 现读，不抄愿望清单）：
#     U1 `PROTW64-H2-SOFT` ring 家 2:long 40% ‖ U2 `RING-PPO-P2`（hard，包名就叫 RING）家 8:multi 30% ‖ U3 `JN-DR`（hard）家 5:long 35%
#   桌形档与母本自己的家同档（`shapeModes` 就是那一档的 mode），桌形剂量同样加权那一格。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
SH_2LONG="2:multi,2:multi4,2:long@4,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"
SH_8MULTI="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi@4,10:multi"
SH_5LONG="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long@4,8:multi,10:multi"

arm() { # $1=name $2=up $3=shapes $4=shapeKey $5=shapeModes
  node training/proto2/ppo-train.mjs --up="$2" --payoffW=0.42 --arenaShapes="$3" \
    --shapeKey="$4" --shapeModes="$5" --games=6000 --workers=8 --seed=1205 --out="scratch/arms/$1.bak" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? $4 ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-60)"
}

case "${1:-A}" in
  A)
    arm U1-PROTOH2-RING-COND docs/artifacts/PROTW64-H2-SOFT.bak   "$SH_2LONG"  "ring:0.14" "long"
    arm U3-JNDR-RING-COND    scratch/arms/U-JNDR-w64.bak          "$SH_5LONG"  "ring:0.14" "long"
    ;;
  B)
    arm U2-RINGPPO-RING-COND scratch/arms/R-RING-PPO-P2-w64.bak   "$SH_8MULTI" "ring:0.14" "multi"
    ;;
  *) echo "stream 只认 A|B"; exit 2;;
esac
echo "stream ${1:-A} 收工 $(date +%H:%M)"
