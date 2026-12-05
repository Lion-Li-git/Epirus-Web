#!/usr/bin/env bash
# arms42.sh —— 12-06 03:0x P32：把"能出 20/20 的两段式"打到 armor/tank 母本上，再加一路 miniT 注入
#
# 现状（按 D-41/D-42 的比例线，N=40 → 线 8，armor/tank 线 11）：
#   armor 5/11（差 6）‖ tank 8/11（差 3）‖ cannon 4/8（差 4）‖ miniT 5/8（差 3）‖ laserEye 7/8（差 1）
#   mine 6 / transfer 7 / taunt 7 / proto 10 / firestorm 10 ✔
# armor 的四个母本（TA-H1-S600 ‖ TK-TAC-C16 ‖ TAR9W64-FIX ‖ TK-FIELD-H2）2P 只有 68~83，
#   但今晚的规律是**首段 6000 局的常规暴露会把考卷补平**（P12a2 的母本 87.3 做出 98.4；P18a 的母本 89.8 做出 98.5），
#   所以这些 armor 母本值得一试；miniT 用注入通道（`--teacher2=minit`，在册教师名）走 P28a 那条已验证的三腿模板。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

two() { # $1=base名 $2=up $3=收口ecoMix
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1229 --out="scratch/arms/$1-1.bak" \
    --games=6000 --ecoMix=0.45 --payoffW=0.42 --arenaShapes="$SHAPES" >"scratch/logs/$1-1.log" 2>&1
  echo "$(date +%H:%M) 1段 $1-1 rc=$? ‖ $(tail -1 "scratch/logs/$1-1.log" | cut -c1-40)"
  node training/proto2/ppo-train.mjs --up="scratch/arms/$1-1.bak" --workers=6 --seed=1229 --out="scratch/arms/$1-2.bak" \
    --games=4000 --ecoMix="$3" --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$SHAPES" >"scratch/logs/$1-2.log" 2>&1
  echo "$(date +%H:%M) 2段 $1-2 rc=$? ‖ $(tail -1 "scratch/logs/$1-2.log" | cut -c1-40)"
}

# 两枚 armor 母本都还是 hid2=24 ⇒ 先做**活扩容件**（默认噪声 0.05 + --audit 验活），入口闸 requireWidened 才会放行
w() { # $1=id
  local out="scratch/arms/P32w-$1.bak"
  node training/proto2/widen-pack.mjs --in="docs/artifacts/$1.bak" --out="$out" --hid2=64 > "scratch/logs/P32w-$1.log" 2>&1
  node training/proto2/widen-pack.mjs --audit="$out" >> "scratch/logs/P32w-$1.log" 2>&1
  echo "$(date +%H:%M) widen $1 ‖ $(grep -oE "死的新增行 [0-9]+/[0-9]+" "scratch/logs/P32w-$1.log" | head -1)"
  echo "$out"
}
A=$(w TA-H1-S600 | tail -1); two P32a-TAH1  "$A" 0.25
B=$(w TK-TAC-C16 | tail -1); two P32b-TKTAC "$B" 0.25

# miniT 注入（三腿模板：60 步注入 → 6000 局回血 → 3000 局单格收口）
M=docs/artifacts/TFW64-COMBO-PPO.bak
node training/proto2/supfit-gd.mjs --up="$M" --teacher="pack:$M" --teacher2=minit --teacher2frac=0.55 \
  --objective=cand --dagger=1 --lr=4e-4 --steps=60 --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1229 \
  --out=scratch/arms/P33a-COMBO-MINI.bak > scratch/logs/P33a-COMBO-MINI.log 2>&1
echo "$(date +%H:%M) sup P33a rc=$? ‖ $(tail -1 scratch/logs/P33a-COMBO-MINI.log | cut -c1-40)"
node training/proto2/ppo-train.mjs --up=scratch/arms/P33a-COMBO-MINI.bak --workers=6 --seed=1229 --out=scratch/arms/P33a2-COMBO-MINI-R.bak \
  --games=6000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" > scratch/logs/P33a2-COMBO-MINI-R.log 2>&1
echo "$(date +%H:%M) ppo P33a2 rc=$? ‖ $(tail -1 scratch/logs/P33a2-COMBO-MINI-R.log | cut -c1-40)"
echo "stream P32/P33 收工 $(date +%H:%M)"
