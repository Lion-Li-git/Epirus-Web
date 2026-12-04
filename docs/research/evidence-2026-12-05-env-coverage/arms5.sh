#!/usr/bin/env bash
# Q 队列（12-05 04:5x）：§七 的分层结论说 `payoffW` 接不到"先攒后用"那类键（1/10）⇒ **换通路而不是换剂量**。
#   通路 = 在册 `EQ-S4` 蒸馏配方（supfit-gd 精确梯度版）+ `--rareOnly/--rareFrac` 靶向采集（ZCode 11-01）。
#   教师选择按"PPO 量出的家"来定：`toolkit` 自带 聚能环 3 珠链 / 大雷三层选靶；laserEye 用**已经安家的pack**当教师。
#   ⚠ 蒸馏的已知代价（§153/§154）：三头同训会洗稀有键 ⇒ 本批**每臂都量整张家清单**（`home_*` 全列），
#     不许只报目标键涨了多少。配方其余部分与 EQ-S4 一字相同（lr 4e-4 / steps 180 / groups 3300 / objective=cand / dagger=1 / shapeBal=1 / classPow=0.35）。
#   扩容件一律新名 + `--noise=0`（见 CHANGELOG 第十二批的自伤记录）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
BAL="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"
RG=180; NG=3300; SEED=1205

q() { # $1=name $2=up $3=teacher $4=rareOnly
  node training/proto2/supfit-gd.mjs --up="$2" --teacher="$3" --rareOnly="$4" --rareFrac=0.5 \
    --objective=cand --dagger=1 --lr=4e-4 --steps=$RG --groups=$NG --shapeBal=1 --classPow=0.35 \
    --arenaShapes="$BAL" --seed=$SEED --out="scratch/arms/$1.bak" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? key=$4 $(tail -1 "scratch/logs/$1.log" | cut -c1-66)"
}

case "${1:-A}" in
  A)
    q Q1-TF2RD-BIGT   scratch/arms/TF2-RD-w64.bak      toolkit bigT      # PPO 那臂把家从 40 打到 5
    q Q3-LES2PPO-LE   scratch/arms/LES2-PPO-6K-w64.bak pack:docs/artifacts/LEW64-BEAM-C2-PPO.bak laserEye
    ;;
  B)
    q Q2-PROTOH2-RING docs/artifacts/PROTW64-H2-SOFT.bak toolkit ring    # PPO 那臂 40→20
    ;;
  *) echo "stream 只认 A|B"; exit 2;;
esac
echo "stream ${1:-A} 收工 $(date +%H:%M)"
