#!/usr/bin/env bash
# arms19.sh —— 12-06 00:2x P7：蒸馏之后接一段 PPO 回血（判"教师迁移能不能真的用来提覆盖"）
#   P4/P6 的账：目标键 0→92~120 格（通道确实通），但 `--objective=cand` 纯克隆把强度打穿——
#     P4b Arena B −78.50 / win −1.08‖ P6a −46.59 / win −12.50‖ P6b −53.15 / win −14.09（P6b 反倒长出 armor+tank+cannon+jinshield 四键）
#   ⇒ 唯一没验过的问题是"这段强度损失能不能用一小段 RL 买回来，同时键不清零"。
#   配方 = 现行抛光档（`--ecoMix=0` 让固定天敌真的进训练局 + 强锚护住新键 + 点名 2P 桌形）。
# 判线：Ⓐ 目标键仍 >0 且 ≥起点的 50%‖ Ⓑ Arena B 6 粒中位相对起点 ≥+25pt‖ Ⓒ win 相对母本 ≥−5pt‖ Ⓓ 2P ≥17/20
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES="2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1"

a() { # $1=name $2=up
  node training/proto2/ppo-train.mjs --up="$2" --workers=8 --seed=1207 --out="scratch/arms/$1.bak" \
    --games=4000 --ecoMix=0 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-60)"
}

a P7a-P6B-PPO scratch/arms/P6b-RDPG-ARMOR060.bak
a P7b-P4B-PPO scratch/arms/P4b-LE26-ARMOR-F60.bak
echo "stream P7 收工 $(date +%H:%M)"
