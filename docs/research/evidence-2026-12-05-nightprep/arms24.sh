#!/usr/bin/env bash
# arms24.sh —— 12-06 00:5x P12：用**已验证能出 20/20 考卷**的两段配方给缺口键做"同胞臂"
#
# 为什么是这个配方：今晚唯一真正入池成功的形状是 `EXP20 → EXP21`（Stage-1 `--ecoMix=0.45 --payoffW=0.42
#   --unlock=<键> --unlockProb=0.12 --shapeKey=…` 6000 局，再接 `--ecoMix=0.25 --anchorKlW=0.06 --klCand=0.04
#   --arenaShapes=2:multi@6,…` 4000 局），EXP21 的 2P 是 **97.88% / 20/20**。
#   而我今晚自创的三种变体全部把 2P 练坏：`P2*` 首段（`--shapeKey` 漏 `--shapeModes` ⇒ EXP18 同族）、
#   `P3*` 抛光（80.9~88.4）、`P5*` 点名天敌（89.1~95.5，仍挂 1~3 格）。
#   ⇒ 教师迁移线（P4/P6/P8/P11）能 20 秒把零先验键打到 92~120 格，但 Arena B 要赔 5~25pt 且 2P 挂科，
#     按 D-39 现在的四条判据**没有一枚可入池**；所以覆盖还得走"母本已有先验 + 两段配方"这条已验证的路。
#
# 取靶（只挑 2P 底子 ≥17/20 且母本在该键 ≥8 格的）：
#   tank   ← PROTW64-ECO3-PPO（tank:11 ‖ 2P 87.3）        ⇒ 池 tank 6→7
#   cannon ← PGW64-FIRE-C3-PPO（cannon:110 ‖ 2P 88.4）    ⇒ 池 cannon 4→5
#   taunt  ← TFW64-COMBO-PPO（taunt:72 ‖ 2P 92.4）        ⇒ 池 taunt 5→6
#   mine   ← RGMNW64-SOFT-KIT（mine:22 ‖ 2P 75.9）        ⇒ 池 mine 5→6（2P 底子最差，先摸底）
# 判线（跑前写死，D-39 四条 + D-38 六环）：① 该键 stage1 相对母本 ≥+15 格 ‖ ② 母本 >0 的缺口键不清零
#   ‖ ③ 2P ≥17/20 且无基准 ≤50% 且不差于母本 ‖ ④ Arena B 6 粒 ≥母本 −3pt ‖ ⑤ seatKill=0 ‖ ⑥ promote --dry rc=0
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
S1="2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1"

arm() { # $1=stage $2=name $3=up $4..=flags
  local stage="$1" name="$2" up="$3"; shift 3
  node training/proto2/ppo-train.mjs --up="$up" --workers=6 --seed=1212 --out="scratch/arms/$name.bak" "$@" \
    >"scratch/logs/$name.log" 2>&1
  local rc=$?
  echo "$(date +%H:%M) $stage $name rc=$rc ‖ $(tail -1 "scratch/logs/$name.log" | cut -c1-52)"
  return $rc
}

# —— 第一段（扩招 + 提强，6000 局）——
arm s1 P12a-ECOPROTANK docs/artifacts/PROTW64-ECO3-PPO.bak \
  --games=6000 --ecoMix=0.45 --payoffW=0.42 --unlock=tank --unlockProb=0.12 --shapeKey=tank#shield:0.10 --shapeModes=long || exit 1
arm s1 P12b-FIREC3-CANNON docs/artifacts/PGW64-FIRE-C3-PPO.bak \
  --games=6000 --ecoMix=0.45 --payoffW=0.42 --unlock=cannon --unlockProb=0.12 --shapeKey=cannon3:0.10 --shapeModes=long || exit 1
arm s1 P12c-COMBO-TAUNT docs/artifacts/TFW64-COMBO-PPO.bak \
  --games=6000 --ecoMix=0.45 --payoffW=0.42 --unlock=taunt --unlockProb=0.12 --shapeKey=taunt:0.10 --shapeModes=long || exit 1

# —— 第二段（零损伤 2P 收口，4000 局）——
arm s2 P12a2-TANK-2P scratch/arms/P12a-ECOPROTANK.bak \
  --games=4000 --ecoMix=0.25 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$S1"
arm s2 P12b2-CANNON-2P scratch/arms/P12b-FIREC3-CANNON.bak \
  --games=4000 --ecoMix=0.25 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$S1"
arm s2 P12c2-TAUNT-2P scratch/arms/P12c-COMBO-TAUNT.bak \
  --games=4000 --ecoMix=0.25 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$S1"
echo "stream P12 收工 $(date +%H:%M)"
