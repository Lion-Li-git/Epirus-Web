#!/usr/bin/env bash
# arms44.sh —— 12-06 03:0x P35：把 armor 注入到三枚"考卷本来就干净"的包上
#
# 为什么要三枚：`armor` 是离比例线最远的键（6/11，差 5），而它的全部在册母本
#   （TA-H1-S600 ‖ TK-TAC-C16 ‖ TAR9W64-FIX ‖ TK-FIELD-H2 ‖ PGW64-FIRE-C3-PPO）
#   都带 `reflectmix = 0%` 这一格洞 ⇒ 按 D-38「无基准 ≤50%」，从它们身上做的任何臂都进不了池
#   （P32a 87.63% / P32b 84.75% 都是明明 armor:83~88 + tank:48~52、Arena B 反超母本，却栽在这一格）。
#   ⇒ 唯一还能推进 armor 比例的形状是注入到**考卷干净的载体**：P23a（cannon，97.75 20/20）、
#   P18a（proto，98.50 20/20）、在册的 A6W64-MINE-PPO（mine，98.50 20/20）。
# 判线：① armor 0→≥30 格 ‖ ② 载体原有缺口键不清零 ‖ ③ 2P ≥18/20 且无基准 ≤50% ‖ ⑤ Arena B ≥载体 −5pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

inj() { # $1=name $2=base
  node training/proto2/supfit-gd.mjs --up="$2" --teacher="pack:$2" --teacher2=armor --teacher2frac=0.55 \
    --objective=cand --dagger=1 --lr=4e-4 --steps=60 --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1231 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) sup $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-40)"
  node training/proto2/ppo-train.mjs --up="scratch/arms/$1.bak" --workers=6 --seed=1231 --out="scratch/arms/$1-R.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1-R.log" 2>&1
  echo "$(date +%H:%M) ppo $1-R rc=$? ‖ $(tail -1 "scratch/logs/$1-R.log" | cut -c1-40)"
}

inj P35a-P23A-ARM scratch/arms/P23a-PGCN64-CANNON.bak
inj P35b-P18A-ARM scratch/arms/P18a-P17A2-2CELL.bak
inj P35c-A6MINE-ARM docs/artifacts/A6W64-MINE-PPO.bak
echo "stream P35 收工 $(date +%H:%M)"
