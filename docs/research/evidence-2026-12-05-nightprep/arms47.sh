#!/usr/bin/env bash
# arms47.sh —— 12-06 03:1x P38：模板 B 的"多键链"，但每臂先花 200 局探针过 selftest3 腿C
#
# 为什么加探针：本班已经有 **三枚臂**（P35a/P35c/P37a2）不是配方错，而是栽在 `ppo-train` 的上游梯度预检
#   （腿C 解析 vs 数值：最坏相对误差 1e-3 量级、单参数）。这面墙只在**注入之后的权重**上出现
#   （DGW64-PPO 母本本身是干净的，注入件 P37a-DGW-ARM 就不干净了），而预检跑在训练之前 ⇒ 探针 = 200 局、约 20 秒。
#   没有探针就是"投 11 分钟算力买一条 exit 8"。这不属于"给健壮性加中间层"，是**便宜的准入前哨**。
#
# 为什么这三枚：§155.2 离线的顺序是 armor 6/11（差 5）‖ cannon 4/8（差 4）‖ miniT 5/8（差 3），
#   而用户 12-06 的重点句是"一个包要能够学会多个不互斥的稀有技能"。
#   P38a/b 在 **COMBO5K-MULTI-PPO**（已入池，五键）上续挂 miniT/cannon ⇒ 同一枚包的净增，顶掉它自己不赔覆盖；
#   P38c 是**对照组**：同一个键（miniT）从**母本 TFW64-COMBO-PPO**（三键）挂 ⇒ 若 P38a 的键没保住而 P38c 保住了，
#   差别就在"载体已有键的密度"而不是注入本身（AGENTS §18 方向性主张要镜像对照）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

sup() { # $1=name $2=up $3=key $4=steps
  node training/proto2/supfit-gd.mjs --up="$2" --teacher="pack:$2" --teacher2="$3" --teacher2frac=0.55 \
    --objective=cand --dagger=1 --lr=4e-4 --steps="$4" --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1235 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
  local rc=$?
  echo "$(date +%H:%M) sup $1 rc=$rc key=$3 ‖ $(grep -oE '最稀有的非ジ标签 = [^‖]*' "scratch/logs/$1.log" | tail -1 | cut -c1-70)"
  return $rc
}
probe() { # $1=name $2=up  ⇒ 只跑 200 局，判"腿C 过不过"，不过就别投真算力
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1235 --out="scratch/arms/$1-probe.bak" \
    --games=200 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1-probe.log" 2>&1
  local rc=$?
  echo "$(date +%H:%M) probe $1 rc=$rc ‖ $(grep -oE '腿C[^‖]*|⛔ 上游梯度预检未过' "scratch/logs/$1-probe.log" | tail -1 | cut -c1-88)"
  return $rc
}
ppo() { # $1=name $2=up $3=games
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1235 --out="scratch/arms/$1.bak" \
    --games="$3" --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) ppo $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-46)"
}

# --- P38a：COMBO5K + miniT
if sup P38a-C5K-MINI docs/artifacts/COMBO5K-MULTI-PPO.bak minit 45 && probe P38a scratch/arms/P38a-C5K-MINI.bak; then
  ppo P38a2-C5K-MINI-R scratch/arms/P38a-C5K-MINI.bak 4000
else echo "P38a 探针未过 ⇒ 不投算力"; fi

# --- P38b：在 P38a 的注入件上再挂 cannon（双键链，同一枚包学两个不互斥技能）
if [ -f scratch/arms/P38a-C5K-MINI.bak ]; then
  if sup P38b-C5K-CAN scratch/arms/P38a-C5K-MINI.bak cannon 45 && probe P38b scratch/arms/P38b-C5K-CAN.bak; then
    ppo P38b2-C5K-CAN-R scratch/arms/P38b-C5K-CAN.bak 4000
  else echo "P38b 探针未过 ⇒ 不投算力"; fi
fi

# --- P38c：对照（同一枚 miniT，从三键母本挂）
if sup P38c-CMB-MINI docs/artifacts/TFW64-COMBO-PPO.bak minit 45 && probe P38c scratch/arms/P38c-CMB-MINI.bak; then
  ppo P38c2-CMB-MINI-R scratch/arms/P38c-CMB-MINI.bak 6000
else echo "P38c 探针未过 ⇒ 不投算力"; fi

echo "stream P38 收工 $(date +%H:%M)"
