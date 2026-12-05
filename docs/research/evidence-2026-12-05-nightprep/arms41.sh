#!/usr/bin/env bash
# arms41.sh —— 12-06 02:5x P30/P31：laserEye 改走"两段式同胞臂"，armor 注入模板复制到第二个母本
#
# P29 的教训：想靠"点名 defreflectgun 的近邻"补那一格，结果是**修 A 冒 B**（P29a 从 1 格变 4 格）。
#   而今晚 4 枚"两段式同胞臂"（母本自己有 1~3 格洞）反而都做出 20/20：P12a2 ‖ P17b2 ‖ P18a ‖ P18b ‖ P23a。
#   ⇒ 说明**首段 6000 局的常规暴露**才是把 2P 补平的东西，不是定点点名。laserEye 因此改走这条路。
# P31 把 P26b2→P28a 那条"注入 60 步 + PPO 6000 回血 + 单格收口"的模板换到 PROTW64-ECO3-PPO
#   （proto:81 / tank:11 ‖ 2P 87.3）上，目标是一枚 armor+proto+tank 的三键包。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

s1() { # $1=name $2=up
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1228 --out="scratch/arms/$1.bak" \
    --games=6000 --ecoMix=0.45 --payoffW=0.42 --arenaShapes="$SHAPES" >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) s1 $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-44)"
}
s2() { # $1=name $2=up $3=ecoMix
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1228 --out="scratch/arms/$1.bak" \
    --games=4000 --ecoMix="$3" --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$SHAPES" >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) s2 $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-44)"
}

s1 P30a-SOFTKIT-SIB1 docs/artifacts/LEW64-SOFT-KIT.bak
s2 P30a2-SOFTKIT-SIB2 scratch/arms/P30a-SOFTKIT-SIB1.bak 0.25
s1 P30b-BEAMC2-SIB1 docs/artifacts/LEW64-BEAM-C2-PPO.bak
s2 P30b2-BEAMC2-SIB2 scratch/arms/P30b-BEAMC2-SIB1.bak 0.25

node training/proto2/supfit-gd.mjs --up=docs/artifacts/PROTW64-ECO3-PPO.bak --teacher="pack:docs/artifacts/PROTW64-ECO3-PPO.bak" \
  --teacher2=armor --teacher2frac=0.55 --objective=cand --dagger=1 --lr=4e-4 --steps=60 --groups=3300 \
  --shapeBal=1 --classPow=0.35 --seed=1228 --out=scratch/arms/P31a-ECOPROT-ARM.bak > scratch/logs/P31a-ECOPROT-ARM.log 2>&1
echo "$(date +%H:%M) sup P31a rc=$? ‖ $(tail -1 scratch/logs/P31a-ECOPROT-ARM.log | cut -c1-44)"
node training/proto2/ppo-train.mjs --up=scratch/arms/P31a-ECOPROT-ARM.bak --workers=6 --seed=1228 --out=scratch/arms/P31a2-ECOPROT-R.bak \
  --games=6000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" > scratch/logs/P31a2-ECOPROT-R.log 2>&1
echo "$(date +%H:%M) ppo P31a2 rc=$? ‖ $(tail -1 scratch/logs/P31a2-ECOPROT-R.log | cut -c1-44)"
echo "stream P30/P31 收工 $(date +%H:%M)"
