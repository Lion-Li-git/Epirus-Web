#!/usr/bin/env bash
# arms37.sh —— 12-06 02:4x P26/P27：按"换包不抬线 + 一枚包带多个不互斥键"重排的两批臂
#
# 口径更正（用户 12-06）：§155 的达标是**按比例**（`round(N/5)`，armor/tank 按 10/36），
#   所以纯加入会把线一起抬高（实测池 36→40 之后 `laserEye` 从达标掉到差 1）。
#   ⇒ 剩下的缺口要靠**换包**（`N` 不变）+ **一枚包带多个缺口键**来收。
#
# 被否掉的解释（省一批臂）：`reflectmix` 过不过与"有没有间接伤害（mine/bigT/curse/railgun）"无关
#   （过门组均值 27.3 格 ‖ 不过门组 23.6 格，方向甚至相反；`TFW64-COMBO-PPO` 4 格却 100% 过）。
#   ⇒ 与其修 armor 线的 reflectmix，不如**把 armor 注入到本来就能过 reflectmix 的母本**。
#
# P26 = 给 `TFW64-COMBO-PPO`（2P 92.4% ‖ reflectmix 100% ‖ proto+taunt+transfer 三键）注入 armor：
#   成功形状是"四键包"⇒ 顶掉一个 0 键成员净增 +4，且线不动。剂量取 30 步（P4b 的 60 步会洗 laserEye/curse）。
# P27 = `LEW64-BEAM-C2-PPO`（laserEye 86 ‖ reflectmix 100%）的同胞臂：只为补 `laserEye 7→8` 这一格缺口，
#   顺带看它能不能再挂上一个缺口键（母本 mine/curse 有先例）。
# 判线：① 注入键 >0 且 ≥30 格 ‖ ② 母本 >0 的缺口键不清零 ‖ ③ 2P ≥18/20 且无基准 ≤50% ‖ ⑤ Arena B ≥母本 −5pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

sup() { # $1=name $2=up $3=key $4=steps
  node training/proto2/supfit-gd.mjs --up="$2" --teacher="pack:$2" --teacher2="$3" --teacher2frac=0.55 \
    --objective=cand --dagger=1 --lr=4e-4 --steps="$4" --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1225 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) sup $1 rc=$? key=$3 steps=$4"
}
ppo() { # $1=name $2=up
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1225 --out="scratch/arms/$1.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) ppo $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-46)"
}

sup P26a-COMBO-ARM30 docs/artifacts/TFW64-COMBO-PPO.bak armor 30
ppo P26a2-COMBO-ARM-R scratch/arms/P26a-COMBO-ARM30.bak
sup P26b-COMBO-ARM60 docs/artifacts/TFW64-COMBO-PPO.bak armor 60
ppo P26b2-COMBO-ARM60-R scratch/arms/P26b-COMBO-ARM60.bak

# P27 两枚是**不同母本**的 laserEye 同胞臂（不是同一起点跑两遍：那只是复测仪器噪声，不算两个独立起点）
ppo P27a-LEW64KIT-SIB docs/artifacts/LEW64-BEAM-C2-PPO.bak
ppo P27b-SOFTKIT-SIB docs/artifacts/LEW64-SOFT-KIT.bak
echo "stream P26/P27 收工 $(date +%H:%M)"
