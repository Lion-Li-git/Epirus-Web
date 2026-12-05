#!/usr/bin/env bash
# arms45.sh —— 12-06 03:1x P36：laserEye 注入要挂在"本来就攒珠"的底座上
# ⚠ 本脚本**未跑**，被 arms46.sh（P37 模板 B 原地升级）取代：
#   P34a 只有 1 条标签、P34b 有 282 条但 6000 局回血把 laserEye 洗回 0 格且 2P 最差基准塌到 2.5%
#   ⇒ 激光眼这一格被"标签供给"与"回血洗键"两头夹死，不是换底座能解的（判决见 FINDING-2026-12-06-teacher-transfer-channel.md §六）。
#
# P34a 的教训（不是"配方不对"，是**牌不可执行**）：`--teacher2=lasereye` 跑完 6600 条标签里
#   只有 **1 条**是激光眼（0.02%），"开火线支持数：激光眼=1" ⇒ 教师几乎没机会出这一手，注入等于空转。
#   机制：激光眼要**花珠**（memory「只有 railgun/laserEye 会花珠」），而 P31a2 那条轨迹不攒珠 ⇒ 牌进不了候选集。
#   ⇒ 载体必须本来就攒珠/花珠：`EXP2-JNDR64-RING`（ring:56 ‖ 2P 98.00% 20/20 ‖ miniT 在册独票之一）
#     与 `A6W64-MINE-PPO`（mine:15 ‖ 2P 98.50% 20/20，珠流也在线）。
# 判线：① laserEye 0→≥30 格（先核标签数，标签 <100 直接判空转不测量） ‖ ② 底座缺口键不清零
#   ‖ ③ 2P ≥18/20 且无基准 ≤50% ‖ ⑤ Arena B ≥底座 −5pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

inj() { # $1=name $2=base $3=frac
  node training/proto2/supfit-gd.mjs --up="$2" --teacher="pack:$2" --teacher2=lasereye --teacher2frac="$3" \
    --objective=cand --dagger=1 --lr=4e-4 --steps=60 --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1232 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
  local lab; lab=$(grep -oE "开火线支持数：[^‖]*激光眼=[0-9]+" "scratch/logs/$1.log" | tail -1 | grep -oE "激光眼=[0-9]+" | tail -1)
  echo "$(date +%H:%M) sup $1 rc=$? $lab"
  node training/proto2/ppo-train.mjs --up="scratch/arms/$1.bak" --workers=6 --seed=1232 --out="scratch/arms/$1-R.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1-R.log" 2>&1
  echo "$(date +%H:%M) ppo $1-R rc=$? ‖ $(tail -1 "scratch/logs/$1-R.log" | cut -c1-40)"
}

inj P36a-EXP2-LE docs/artifacts/EXP2-JNDR64-RING.bak 0.50
inj P36b-A6-LE docs/artifacts/A6W64-MINE-PPO.bak 0.50
inj P36c-EXP2-LE70 docs/artifacts/EXP2-JNDR64-RING.bak 0.70
echo "stream P36 收工 $(date +%H:%M)"
