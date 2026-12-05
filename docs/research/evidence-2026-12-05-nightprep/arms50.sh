#!/usr/bin/env bash
# arms50.sh —— 12-06 03:3x P41：把 P37b2（armor:65 + tank:68，母本 RING-PPO-P2 两键全 0）的考卷修回来
#
# 为什么是它：本夜批量注入里，它是**产出形状最漂亮**的一枚——一次 armor 注入同时把母本的两个 0 键练起来
#   （armor 0→65 ‖ tank 0→68），代价是 win 47.50→40.25 与 **2P 三格挂**（tankline 25 / heavyfire 25 / reflectmix 27.5）。
#   而这三格**全部是 `training/server/opp-pool.mjs` 里登记过的名字**（不像 `defreflectgun` 只能考卷侧出现）
#   ⇒ 这是唯一一枚"修得动"的：P39 已经证明替补牌名修不动不可点名的格。
# 两腿形状（一轮只治 ≤2 格，见 FINDING-sibling §模板）：
#   P41a 点名挂掉的两格（tankline,heavyfire）+ 3000 局 —— 判"点名到底买不买得到那一格"
#   P41b 不点名 + 6000 局 —— 判"这三格到底是缺暴露，还是单纯 RL 不够（强度回来就自己过）"
#   两腿互为镜像对照（AGENTS §18）：如果 P41b 也修好了，说明 P41a 的点名是没必要的复杂度。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep
UP=scratch/arms/P37b2-RING-ARM-R.bak

leg() { # $1=name $2=games $3=arenaPool(可空)
  local extra=(); [ -n "${3:-}" ] && extra=(--arenaPool="$3")
  node training/proto2/ppo-train.mjs --up="$UP" --workers=6 --seed=1238 --out="scratch/arms/$1.bak" \
    --games="$2" --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" ${extra[@]+"${extra[@]}"} \
    >"scratch/logs/$1.log" 2>&1 || { echo "$(date +%H:%M) $1 rc=$? ⇒ 弃"; return 8; }
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --dry --games=40 >"$EV/2p-$1.log" 2>&1
  echo "$(date +%H:%M) 判 $1 ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "$EV/2p-$1.log" | tail -1) ‖ 挂: $(grep -E '≤50% 不合格' "$EV/2p-$1.log" | awk '{print $1"="$2}' | tr '\n' ' ')"
}

leg P41a-RING-TH2 3000 'names:tankline,heavyfire'
leg P41b-RING-GEN 6000 ''
echo "stream P41 收工 $(date +%H:%M)"
