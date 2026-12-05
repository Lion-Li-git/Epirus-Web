#!/usr/bin/env bash
# arms14.sh —— 12-05 通宵班开臂驱动（判线见 docs/research/PREREG-2026-12-05-overnight-n1p2.md，跑前写死）
#   前置：所有起点已核「活容量」（widen-pack --audit ⇒ 死的新增行 0/40）；抛光一律 --ecoMix=0
#   ⚠ 2P 摸底（docs/research/evidence-2026-12-05-nightprep/2p-*.log）已把 P2 的底座顺序改了：
#       PGW64-FIRE-C3-PPO 18/20（只丢 reflectmix/beadburst） ‖ PROTW64-X1-SOFT2 18/20 ‖ TF2-RD 17/20 ‖ TK-FIELD-H2 17/20
#       ⇒ 落选：LES2-PROTO-SOFT 16/20 ‖ PGW64-ECO3 16/20 ‖ TM-S5-a40 14/20 ‖ TMW64-CHAIN-B2-PPO 13/20
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
OUT=scratch/arms

arm() { # $1=name $2=up $3..=flags
  local name="$1"; shift
  local up="$1"; shift
  node training/proto2/ppo-train.mjs --up="$up" --workers=8 --seed=1205 --out="$OUT/$name.bak" "$@" \
    >"scratch/logs/$name.log" 2>&1
  local rc=$?
  echo "$(date +%H:%M) $name rc=$rc ‖ $(tail -1 "scratch/logs/$name.log" | cut -c1-72)"
}

POLISH_SHAPES="2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1"
NAMED="names:reflectmix,reflecttank,reflectspam,guardgun,heavyfire,tankline,beadburst,human:rule,pack:PG-CN,pack:JN-DR"

case "${1:-N1}" in
  N1)
    # P1：两发对照，目标只有 2P reflectmix（EXP12 唯一缺陷）
    arm N1-EXP12-POLISH scratch/arms/EXP12-PGCN64-TANK.bak \
      --games=4000 --ecoMix=0 --anchorKlW=0.08 --klCand=0.06 --payoffW=0.42 \
      --unlock=tank --unlockProb=0.06 --arenaShapes="$POLISH_SHAPES"
    arm N2-EXP12-NAMED scratch/arms/EXP12-PGCN64-TANK.bak \
      --games=4000 --ecoMix=0 --anchorKlW=0.08 --klCand=0.06 --payoffW=0.42 \
      --unlock=tank --unlockProb=0.06 --arenaShapes="$POLISH_SHAPES" --arenaPool="$NAMED"
    ;;
  P2)
    # P2 第一段（6000 局）：只在 2P 摸底合格的底座上开
    arm P2a-PGW64C3-ARMOR docs/artifacts/PGW64-FIRE-C3-PPO.bak \
      --games=6000 --ecoMix=0.45 --payoffW=0.42 --unlock=armor,miniT --unlockProb=0.12 \
      --shapeKey=armor:0.08 --shapeModes=long
    arm P2b-PROTX1S2-PROTO docs/artifacts/PROTW64-X1-SOFT2.bak \
      --games=6000 --ecoMix=0.45 --payoffW=0.42 --unlock=proto --unlockProb=0.12 \
      --shapeKey=proto#threat:0.18
    arm P2c-TF2RD64-TRANSFER scratch/arms/N125-TF2-RD-w64L.bak \
      --games=6000 --ecoMix=0.45 --payoffW=0.42 --unlock=miniT --unlockProb=0.12 \
      --shapeKey=miniT:0.10 --shapeModes=multi4
    arm P2d-TKFIELDH264-TANK scratch/arms/N125-TK-FIELD-H2-w64L.bak \
      --games=6000 --ecoMix=0.45 --payoffW=0.42 --unlock=tank --unlockProb=0.12 \
      --shapeKey=tank#shield:0.10 --shapeModes=long
    ;;
  *) echo "stream 只认 N1|P2"; exit 2 ;;
esac
echo "stream ${1:-N1} 收工 $(date +%H:%M)"
