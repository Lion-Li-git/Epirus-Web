#!/usr/bin/env bash
# arms48.sh —— 12-06 03:2x P39：把 P35b 那一格 defreflectgun 用"单格收口腿"救回来
#
# 现场：`P35b-P18A-ARM-R` 的 2P 是 **19 格全过、只挂 `defreflectgun = 35.0%` 一格**，
#   而它身上已经带着 `armor:96 / tank:36 / proto:62` 三个不互斥缺口键（win 45.92 ‖ 并集 21/30）。
#   ⇒ 这正是 COMBO5K 出厂前的形状（`P26b2` 只差 `reflecttank` 一格 50.0%，arms39 用 3000 局点名那一格修好）。
# 麻烦在**牌名不可点名**：`--arenaPool=names:` 只认 `training/server/opp-pool.mjs` 登记过的对手，
#   里面**没有 `defreflectgun`**（它是考卷侧脚本：`js/train/bots.js:651 = makeRhythm([GUARD, REFLECT, GUN])`）。
#   ⇒ 两档近似：P39a 用「反射+枪」两条（reflectmix, guardgun），P39b 用「防守+反射spam+枪」三条把节奏拆开摆。
#   这是**近似不是原题**，所以判线只有一条：修完重考 2P 必须**逐格 >50%**（不许拿"训练里见过类似节奏"当过门依据）。
# ⚠ 已知反例（别再当成新招）：`arms17/P5` 用 `defend,guardgun,reflectspam` 做同类替补时把别的格压回去了（打地鼠）。
#   差别在本腿只做 **3000 局 + 只动两三种席**，且起点只差一格；如果这里也出现打地鼠，结论就升级为
#   "替补牌名修不了 defreflectgun 这一格"⇒ 该格要进 opp-pool 才算能训（那是改在册对手面，要提案）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
UP=scratch/arms/P35b-P18A-ARM-R.bak

b() { # $1=name $2=arenaPool
  node training/proto2/ppo-train.mjs --up="$UP" --workers=6 --seed=1236 --out="scratch/arms/$1.bak" \
    --games=3000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" --arenaPool="$2" \
    >"scratch/logs/$1.log" 2>&1
  local rc=$?
  echo "$(date +%H:%M) $1 rc=$rc ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-46)"
  [ $rc -ne 0 ] && return $rc
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --dry --games=40 \
    >docs/research/evidence-2026-12-05-nightprep/2p-$1.log 2>&1
  echo "$(date +%H:%M) 2p $1 rc=$? ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' docs/research/evidence-2026-12-05-nightprep/2p-$1.log | tail -1)"
  echo "$(date +%H:%M)   挂格 $1: $(grep -oE '≤50% 不合格' docs/research/evidence-2026-12-05-nightprep/2p-$1.log | wc -l) 格 ‖ $(grep -E '≤50% 不合格' docs/research/evidence-2026-12-05-nightprep/2p-$1.log | awk '{print $1"="$2}' | tr '\n' ' ')"
}

b P39a-P35B-RMGG 'names:reflectmix,guardgun'
b P39b-P35B-DRG   'names:defend,reflectspam,guardgun'
echo "stream P39 收工 $(date +%H:%M)"
