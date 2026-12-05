#!/usr/bin/env bash
# arms20.sh —— 12-06 00:2x P8：蒸馏剂量 × RL 回血量 的两轴扫描（目标 = 又长键又不掉考的包）
#
# 已知的点（00:1x 实测）：
#   蒸馏本身极便宜（60 步 = 20 秒）且能把 armor 从 0 打到 92~120 格，但纯克隆把 Arena B 打到 −47 ~ −110pt；
#   接 4000 局 PPO 回血后：P7a(60 步蒸馏→4000 局) = win 39.58% / Arena B −14.89 / 2P 82.81（挂 3 格）——
#   键全保住（armor 73、tank 46、cannon 14），但相对母本 RD-PG（+19.52 / 2P 94.3）仍是倒退 ⇒ 不能入池。
#   ⇒ 剩下的自由度只有两个：**蒸馏别做过头**（剂量）与 **RL 多给一点**（回血量）。本批就是这两轴的四角。
# 判线（跑前写死）：
#   Ⓐ 至少两个缺口键 >0（armor/tank/cannon/miniT/mine/transfer/taunt/proto）‖ Ⓑ Arena B 相对母本 ≥−8pt
#   Ⓒ 2P ≥17/20 且无基准 ≤50%（相对母本不倒退）‖ Ⓓ win 相对母本 ≥−5pt ‖ Ⓔ 母本 >0 的键不许清零
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
S=scratch/arms/P6-RDPG-w64.bak
SHAPES="2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1"

sup() { # $1=name $2=steps $3=frac
  node training/proto2/supfit-gd.mjs --up="$S" --teacher="pack:$S" --teacher2=armor --teacher2frac="$3" \
    --objective=cand --dagger=1 --lr=4e-4 --steps="$2" --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1208 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) sup $1 rc=$? steps=$2"
}
ppo() { # $1=name $2=up $3=games
  node training/proto2/ppo-train.mjs --up="$2" --workers=8 --seed=1208 --out="scratch/arms/$1.bak" \
    --games="$3" --ecoMix=0 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) ppo $1 rc=$? games=$3 ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-48)"
}

ppo P8a-P7A-R8K scratch/arms/P7a-P6B-PPO.bak 8000
ppo P8b-P6B-R8K scratch/arms/P6b-RDPG-ARMOR060.bak 8000
sup P8c-RDPG-D20 20 0.60
ppo P8d-RDPG-D20-R8K scratch/arms/P8c-RDPG-D20.bak 8000
echo "stream P8 收工 $(date +%H:%M)"
