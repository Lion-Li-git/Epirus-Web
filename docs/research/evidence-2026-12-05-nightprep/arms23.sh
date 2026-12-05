#!/usr/bin/env bash
# arms23.sh —— 12-06 00:4x P11：蒸馏后回血的**锚向**哪里（机制假设检验，不是剂量扫描的续集）
#
# 机制假设：P8/P7 的回血腿一律带 `--anchorKlW=0.06 --klCand=0.04`，而锚 = **起点自己** ⇒
#   起点刚被纯克隆目标打到坏解（Arena B −47 ~ −110），锚于是把策略钉在坏解附近，
#   这正是"键保住了、强度回不来"的形状（P7a 键全在但 Arena B 只回到 −14.89；P8b 三键都在但 win −8.25）。
#   ⇒ 单变量对照：**去掉锚**（其余配方与 P8b 一字不动），看强度是否回得来、键是否被 PPO 洗掉。
#   若"去锚 ⇒ 键被洗掉"，则再试"去锚 + 用 payoffW/shapeKey 让 RL 自己为那个键付账"（P11c）。
# 判线：Ⓐ armor/tank/cannon 至少两个仍 >0 ‖ Ⓑ Arena B 相对母本 RD-PG(+19.52) ≥−8pt ‖ Ⓒ win ≥−5pt ‖ Ⓓ 2P ≥17/20
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
S=scratch/arms/P6-RDPG-w64.bak
SHAPES="2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1"

sup() { # $1=name $2=steps
  node training/proto2/supfit-gd.mjs --up="$S" --teacher="pack:$S" --teacher2=armor --teacher2frac=0.60 \
    --objective=cand --dagger=1 --lr=4e-4 --steps="$2" --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1211 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) sup $1 rc=$? steps=$2"
}
ppo() { # $1=name $2=up $3..=flags
  local n="$1" u="$2"; shift 2
  node training/proto2/ppo-train.mjs --up="$u" --workers=6 --seed=1211 --out="scratch/arms/$n.bak" "$@" \
    >"scratch/logs/$n.log" 2>&1
  echo "$(date +%H:%M) ppo $n rc=$? ‖ $(tail -1 "scratch/logs/$n.log" | cut -c1-46)"
}

sup P11s-D40 40
ppo P11a-D40-NOANCHOR scratch/arms/P11s-D40.bak --games=8000 --ecoMix=0 --payoffW=0.42 --arenaShapes="$SHAPES"
ppo P11b-P8B-ANCHORED scratch/arms/P8b-P6B-R8K.bak --games=4000 --ecoMix=0 --anchorKlW=0.02 --klCand=0.02 --payoffW=0.42 --arenaShapes="$SHAPES"
ppo P11c-D40-SHAPE scratch/arms/P11s-D40.bak --games=8000 --ecoMix=0 --payoffW=0.42 --shapeKey=armor:0.10 --shapeModes=multi,long --arenaShapes="$SHAPES"
echo "stream P11 收工 $(date +%H:%M)"
