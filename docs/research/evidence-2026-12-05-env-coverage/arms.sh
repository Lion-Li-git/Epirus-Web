#!/usr/bin/env bash
# D 队列（12-05 夜班）：纸面载体 → 桌上可得。单变量 = 训练桌形的**环境剂量**（把该键的 pool-proven home 格加权到 @4）。
# 每条臂都带同 seed 的 BAL 对照（同样 payoffW，只差桌形权重）。日志与产物落 scratch/arms/。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
GAMES=6000; WORKERS=8; SEED=1205; PW=0.42
BAL="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"
SH_LE="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long@4,8:multi,10:multi"
SH_PR="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4@4,5:long,8:multi,10:multi"
SH_AR="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi@4,10:multi"

arm() { # $1=name $2=up $3=shapes
  local nm=$1 up=$2 sh=$3
  node training/proto2/ppo-train.mjs --up="$up" --payoffW=$PW --arenaShapes="$sh" \
    --games=$GAMES --workers=$WORKERS --seed=$SEED --out="scratch/arms/$nm.bak" \
    >"scratch/logs/$nm.log" 2>&1
  echo "$(date +%H:%M) $nm rc=$? $(tail -1 "scratch/logs/$nm.log" | cut -c1-90)"
}

case "${1:-A}" in
  A)
    arm D1-LES2PPO-LEHOME   scratch/arms/LES2-PPO-6K-w64.bak   "$SH_LE"
    arm D1-CTRL-LES2PPO      scratch/arms/LES2-PPO-6K-w64.bak   "$BAL"
    arm D2-LES2W64C4-LEHOME  docs/artifacts/LES2W64-BEAM-C4-PPO.bak "$SH_LE"
    arm D2-CTRL-LES2W64C4    docs/artifacts/LES2W64-BEAM-C4-PPO.bak "$BAL"
    arm D5-TKFIELDH2-ARHOME  scratch/arms/TK-FIELD-H2-w64.bak   "$SH_AR"
    arm D5-CTRL-TKFIELDH2    scratch/arms/TK-FIELD-H2-w64.bak   "$BAL"
    ;;
  B)
    arm D3-PROTOECO3-PRHOME  docs/artifacts/PROTW64-ECO3-PPO.bak "$SH_PR"
    arm D3-CTRL-PROTOECO3    docs/artifacts/PROTW64-ECO3-PPO.bak "$BAL"
    arm D4-PROTOH2-PRHOME    docs/artifacts/PROTW64-H2-SOFT.bak  "$SH_PR"
    arm D4-CTRL-PROTOH2      docs/artifacts/PROTW64-H2-SOFT.bak  "$BAL"
    arm D6-PGCN-CANHOME      scratch/arms/PG-CN-w64.bak          "$SH_LE"
    arm D6-CTRL-PGCN         scratch/arms/PG-CN-w64.bak          "$BAL"
    ;;
  *) echo "stream 只认 A|B"; exit 2;;
esac
echo "stream ${1:-A} 收工 $(date +%H:%M)"
