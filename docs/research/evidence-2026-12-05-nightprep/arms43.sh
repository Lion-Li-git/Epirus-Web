#!/usr/bin/env bash
# arms43.sh —— 12-06 03:0x P34：laserEye 反过来注入到"考卷干净"的包里
#
# 为什么不能走同胞臂：`defreflectgun`（防御→反弹→枪）是全池通盲（35 枚里 19 枚不过），
#   而 **laserEye 的六个载体（FS-PPO-6K ‖ LES2-PPO-6K ‖ LES2W64-BEAM-C4-PPO ‖ LEW64-BEAM-C2-PPO ‖
#   FS2-LE26 ‖ LES2-PROTO-SOFT）无一例外都不过这一格**（0~30%）⇒ 从它们身上做同胞臂，产物一定带这一格洞，
#   按 D-38「无基准 ≤50%」就永远进不了池（P27a/P27b/P29a/P29b/P30a2 五枚全栽在这里，Arena B 明明反超母本）。
#   ⇒ 唯一还能推进 `laserEye 7→8` 的形状是把 laserEye **注入**到考卷本来就干净的包里（在册教师名 `lasereye`）。
#   底座选 `P31a2`（PROTW64-ECO3-PPO + armor 注入：proto/tank/armor 三键）与 `P28b`（TFW64 系四键）。
# 判线：① laserEye 0 → ≥30 格 ‖ ② 底座原有缺口键不清零 ‖ ③ 2P ≥18/20 且无基准 ≤50% ‖ ⑤ Arena B ≥底座 −5pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

inj() { # $1=name $2=base $3=steps
  node training/proto2/supfit-gd.mjs --up="$2" --teacher="pack:$2" --teacher2=lasereye --teacher2frac=0.45 \
    --objective=cand --dagger=1 --lr=4e-4 --steps="$3" --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1230 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) sup $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-40)"
  node training/proto2/ppo-train.mjs --up="scratch/arms/$1.bak" --workers=6 --seed=1230 --out="scratch/arms/$1-R.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1-R.log" 2>&1
  echo "$(date +%H:%M) ppo $1-R rc=$? ‖ $(tail -1 "scratch/logs/$1-R.log" | cut -c1-40)"
}

# P31a2 还在训练里 ⇒ 等它落盘再开（最多等 20 分钟，等不到就响亮退出，不静默跳过）
for i in $(seq 1 60); do [ -f scratch/arms/P31a2-ECOPROT-R.bak ] && break; sleep 20; done
[ -f scratch/arms/P31a2-ECOPROT-R.bak ] || { echo "⛔ 等不到 P31a2，P34a 不开"; exit 2; }
inj P34a-P31A2-LE scratch/arms/P31a2-ECOPROT-R.bak 45
inj P34b-P28B-LE scratch/arms/P28b-P26B2-RT2.bak 30
echo "stream P34 收工 $(date +%H:%M)"
