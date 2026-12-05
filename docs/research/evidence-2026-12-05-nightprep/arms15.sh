#!/usr/bin/env bash
# arms15.sh —— 12-05 通宵班 P3：给 P2 三枚"覆盖涨了但 2P 挂科"的臂收口
#   判线（跑前写死，同 PREREG-2026-12-05-overnight-n1p2.md §二）：
#     ③ 2P 考卷 ≥17/20 且无基准 ≤50%  ④ 2P 规则替身 ≤10%  ⑤ Arena B 6 粒中位相对 P2 臂 ≥−3pt
#     ② 目标键 stage1 格数相对 P2 臂 ≥−5（收口不许把键练回去）
#   配方出处：EXP21 第二段（ecoMix 0.25 + anchorKlW 0.06 + klCand 0.04 + 点名桌形 @6/1/2/1/1/1，4000 局）
#   ⚑ 镜像对照（AGENTS §18）：P3d 与 P3a 只差 ecoMix（0 vs 0.25）——N1 已证 ecoMix=0 能修考卷但赔 6pt Arena B，
#      这一对照判的是"在覆盖臂上收口，ecoMix 该开还是该关"，不是重跑已有结论。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
OUT=scratch/arms
POLISH_SHAPES="2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1"

arm() { # $1=name $2=up $3..=flags
  local name="$1"; shift
  local up="$1"; shift
  node training/proto2/ppo-train.mjs --up="$up" --workers=8 --seed=1206 --out="$OUT/$name.bak" "$@" \
    >"scratch/logs/$name.log" 2>&1
  local rc=$?
  echo "$(date +%H:%M) $name rc=$rc ‖ $(tail -1 "scratch/logs/$name.log" | cut -c1-72)"
}

arm P3a-P2B2P-ECO25  scratch/arms/P2b-PROTX1S2-PROTO.bak \
  --games=4000 --ecoMix=0.25 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$POLISH_SHAPES"
arm P3b-P2C2P-ECO25  scratch/arms/P2c-TF2RD64-TRANSFER.bak \
  --games=4000 --ecoMix=0.25 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$POLISH_SHAPES"
arm P3c-P2D2P-ECO25  scratch/arms/P2d-TKFIELDH264-TANK.bak \
  --games=4000 --ecoMix=0.25 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$POLISH_SHAPES"
arm P3d-P2B2P-ECO00  scratch/arms/P2b-PROTX1S2-PROTO.bak \
  --games=4000 --ecoMix=0 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$POLISH_SHAPES"
echo "stream P3 收工 $(date +%H:%M)"
