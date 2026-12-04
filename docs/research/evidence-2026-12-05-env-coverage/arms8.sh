#!/usr/bin/env bash
# T 队列（12-05 05:3x）：不问"要不要给 ring/bigT 加归因分支"，先用**现成的旋钮**试一次"按桌形条件发奖"。
#   依据（读代码读到，不是猜）：
#     · `ppo-worker.mjs:97-99` 的条件形状是**逐键硬编码**的（只有 `proto#threat|quiet`、`tank#shield|bad`、`curse#blocked|landed`），
#       而 `:100-103` 的兜底会把任何别的 `x#y` **静默当成"charge 且 bead=y"** ⇒ 绝不要写 `ring#threat` 这种串（会练成蓄能）。
#     · 但 `--shapeModes`（`:121/447`）是现成的**桌形闸门**：形状奖只在列出的 slot.mode 上生效 ⇒ "环境成立才付"今天就能表达，
#       **不需要新旋钮、不需要改代码**（AGENTS §2 加一删二不受影响）。
#   假设（跑前写死）：§七 说名单外的键在 `payoffW` 里没有梯度；改用 `--shapeKey=<键>:w --shapeModes=<该键家的桌形档>`
#     = 换一条**已经存在**的发奖通道给它 ⇒ 预测能把薄桌养成家（≥50%），且**只在被允许的档上涨**（off-mode 不涨 = 变招不是刷分）。
#   反号也要记：若 shapeKey 也不涨 ⇒ 天花板确实在"这些键的策略先验"而不是奖励通道，那 §九.2 的"必须改 ppo-worker"就升级为唯一出路。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
SH_5LONG="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long@4,8:multi,10:multi"
SH_2M4="2:multi,2:multi4@4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"

arm() { # $1=name $2=up $3=shapes $4=shapeKey $5=shapeModes
  node training/proto2/ppo-train.mjs --up="$2" --payoffW=0.42 --arenaShapes="$3" \
    --shapeKey="$4" --shapeModes="$5" --games=6000 --workers=8 --seed=1205 --out="scratch/arms/$1.bak" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? $4 ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-60)"
}

case "${1:-A}" in
  A)
    arm T1-DRR3E-RING-COND   scratch/arms/P-DR-R3E-w64.bak          "$SH_5LONG" "ring:0.14" "long"
    arm T3-LESPROTO-BIGT-COND docs/artifacts/LES2-PROTO-SOFT.bak    "$SH_2M4"   "bigT:0.12" "multi4"
    ;;
  B)
    arm T2-PROTOH2-BIGT-COND docs/artifacts/PROTW64-H2-SOFT.bak     "$SH_2M4"   "bigT:0.12" "multi4"
    ;;
  *) echo "stream 只认 A|B"; exit 2;;
esac
echo "stream ${1:-A} 收工 $(date +%H:%M)"
