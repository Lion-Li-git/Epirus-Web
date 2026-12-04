#!/usr/bin/env bash
# N 队列（12-05 04:0x · 接 D 队列的读数）：两件事各测一个变量。
#   前缀用 **N**（niche）而不是 E：`E3-ARMOR-TK64` / `E4-PROTO-TFW64` / `E4b` 已被 12-04 的教师线占名（在册 FINDING 里就写作 E3/E4），
#   同名列会让"这一格是哪批臂"不可查（AGENTS §8 同族）。
#   ① **「家」按 (包,键) 定，不按键定**：D3 把 5:multi4@4 加权，结果 proto 在那格一次没出，
#      却在没加权的 2:long 从 15%→50%（同 seed 均衡对照全 0）⇒ 第二波改练**母本自己的新兴 niche**。
#   ② **策略太尖是不是"桌上见不到"的主因**：`--entW` 默认 0.005，抬到 0.02 只改这一根，与 E1 配对。
# 其余与 D 队列一字相同（seed 1205 / 6000 局 / 8 workers / payoffW 0.42 / 不用 unlock、不用 shapeKey）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
GAMES=6000; WORKERS=8; SEED=1205; PW=0.42
S_2LONG="2:multi,2:multi4,2:long@4,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"
S_3LONG="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long@4,5:multi,5:multi4,5:long,8:multi,10:multi"

arm() { # $1=name $2=up $3=shapes [$4=extra]
  local nm=$1 up=$2 sh=$3 ex=${4:-}
  node training/proto2/ppo-train.mjs --up="$up" --payoffW=$PW --arenaShapes="$sh" $ex \
    --games=$GAMES --workers=$WORKERS --seed=$SEED --out="scratch/arms/$nm.bak" \
    >"scratch/logs/$nm.log" 2>&1
  echo "$(date +%H:%M) $nm rc=$? $(tail -1 "scratch/logs/$nm.log" | cut -c1-88)"
}

case "${1:-A}" in
  A)
    arm N1-PROTOECO3-NICHE   docs/artifacts/PROTW64-ECO3-PPO.bak "$S_2LONG"
    arm N3-MTTACB2K-NICHE    scratch/arms/MT-TAC-B2K-w64.bak     "$S_3LONG"
    arm N5-PROTOECO3-ENTW02  docs/artifacts/PROTW64-ECO3-PPO.bak "$S_2LONG" "--entW=0.02"
    ;;
  B)
    arm N2-LES2PPO-NICHE     scratch/arms/LES2-PPO-6K-w64.bak   "$S_3LONG"
    arm N4-TF2RD-NICHE       scratch/arms/TF2-RD-w64.bak        "$S_2LONG"
    arm N6-LES2W64C4-ENTW02  docs/artifacts/LES2W64-BEAM-C4-PPO.bak "$S_3LONG" "--entW=0.02"
    ;;
  *) echo "stream 只认 A|B"; exit 2;;
esac
echo "stream ${1:-A} 收工 $(date +%H:%M)"
