#!/usr/bin/env bash
# Y 队列（12-05 06:2x）：**样本外检验 §九.5 那条"可用窗口"规则**（FINDING §七之八/九 用它解释了 U1 倒退与 U2 成专才）。
#   规则（跑前写死，读到账不许挪）：shapeKey 只在 **母本该键全局 av ∈ [15,25]% 且非ジ top1Share < 30%** 时安全。
#   取数只读 `pool60.tsv`（60 局/格同量程），挑四个**不同键、不同母本**的对，各打它自己峰值桌的 mode：
#     Y1 `jinshield` @ `TN-PPO-P2`（hard，av 21，峰 2:multi4 52%）   Y2 `laserEye` @ `LEW64-SOFT-KIT`（soft，av 23，峰 5:long 55%）
#     Y3 `transfer`  @ `TF2-RD`（soft，av 20，峰 8:multi 42%）        Y4 `mine`      @ `PGCNW64-FIRE-C1-PPO`（hard，av 25，峰 2:multi 65%）
#   预测：**四枚都应造出 ≥50% 的目标键家**，且**不触反退化（非ジ单卡占比 ≤60%）**、家账不净丢。
#   ⇒ 若 ≤1 枚成家，这条规则作废（本批第 4 次推翻我自己的归纳，照实记）。
#   ⚠ 起点宽度：`TN-PPO-P2`/`TF2-RD` 是 hid2=24 ⇒ 先 widen，**这次一律用默认 `--noise=0.05`**（`--noise=0` 现已被 `requireLiveWidth` 拦，见 §七之九）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
SH_Y1="2:multi,2:multi4@4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"
SH_Y2="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long@4,8:multi,10:multi"
SH_Y3="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi@4,10:multi"
SH_Y4="2:multi@4,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"

arm() { # $1=name $2=up $3=shapes $4=shapeKey $5=shapeModes $6=宽（24 时要先扩）
  local up="$2"
  if [ "${6:-24}" = "24" ]; then
    local wc="scratch/arms/Y-${1%%-*}-w64n.bak"
    node training/proto2/widen-pack.mjs --in="$up" --out="$wc" --hid2=64 >"scratch/logs/$(basename "$wc").log" 2>&1
    echo "$(date +%H:%M) widen $wc rc=$? ‖ $(tail -1 "scratch/logs/$(basename "$wc").log" | grep -o '活的新增行.*')"
    up="$wc"
  fi
  node training/proto2/ppo-train.mjs --up="$up" --payoffW=0.42 --arenaShapes="$3" \
    --shapeKey="$4" --shapeModes="$5" --games=6000 --workers=8 --seed=1205 --out="scratch/arms/$1.bak" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? $4 ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-60)"
}

case "${1:-A}" in
  A)
    arm Y1-TNPPO-JINSHIELD docs/artifacts/TN-PPO-P2.bak "$SH_Y1" "jinshield:0.14" "multi4" 24
    arm Y2-LESOFTKIT-LASEREYE docs/artifacts/LEW64-SOFT-KIT.bak "$SH_Y2" "laserEye:0.14" "long" 64
    ;;
  B)
    arm Y3-TF2RD-TRANSFER docs/artifacts/TF2-RD.bak "$SH_Y3" "transfer:0.14" "multi" 24
    arm Y4-PGCNC-MINE docs/artifacts/PGCNW64-FIRE-C1-PPO.bak "$SH_Y4" "mine:0.14" "multi" 64
    ;;
  *) echo "stream 只认 A|B"; exit 2;;
esac
echo "stream ${1:-A} 收工 $(date +%H:%M)"
