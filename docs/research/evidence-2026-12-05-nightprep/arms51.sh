#!/usr/bin/env bash
# arms51.sh —— 12-06 03:3x P42：用刚登记的 `defreflectgun` 修"只差这一格"的两枚激光眼臂
#
# 现场（刚判出来）：
#   `P27a-LEW64KIT-SIB`  2P 平均 93.25%，**只挂 `defreflectgun = 2.5%` 一格**，身上 `laserEye:97` ‖ win 36.75
#   `P27b-SOFTKIT-SIB`   2P 平均 88.62%，挂两格（`defreflectgun 20.0` ‖ `beadburst 0.0`），`laserEye:64` ‖ win 42.58
#   ⇒ 这就是 COMBO5K 出厂前的形状（`P26b2` 只差 `reflecttank` 50.0%，3000 局点名修好后 20/20 入池）。
#      区别只在**这一格原先点不到名**：P39 用替补牌名试过，要么无效（15.0%）要么把 `breakdef` 打到 0.0%。
#      本笔 D-45 把 `defreflectgun` 登记进 `OPP_SPECS`（只加"名字→函数"，`DEFAULT_POOL_OPPS`/`EXAM_POOL`/`P2_NAMES`
#      三张表都是显式名单不从这里推导 ⇒ 在册基线一格没动，实测 `EXAM_POOL` 仍 28 席、`P2_NAMES` 仍 20 基准）。
# 腿形：3000 局 ‖ `--arenaPool=names:defreflectgun`（P42b 两格同点名，符合"一轮只治 ≤2 格"）
#       ‖ `--anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --ecoMix=0`（照抄 arms39 那条过卷的腿，不发明新配方）
# 判线：过卷（20/20 且无基准 ≤50%）才进 Stage-1 / 人席 / Arena B；键不许被修腿洗掉（laserEye 必须仍 ≥30）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep

leg() { # $1=name $2=up $3=arenaPool
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1239 --out="scratch/arms/$1.bak" \
    --games=3000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" --arenaPool="$3" \
    >"scratch/logs/$1.log" 2>&1 || { echo "$(date +%H:%M) $1 rc=$? ⇒ 弃"; return 8; }
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --dry --games=40 >"$EV/2p-$1.log" 2>&1
  echo "$(date +%H:%M) 判 $1 ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "$EV/2p-$1.log" | tail -1) ‖ 挂: $(grep -E '≤50% 不合格' "$EV/2p-$1.log" | awk '{print $1"="$2}' | tr '\n' ' ')"
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/$1.bak" --out=scratch/skill-report >"$EV/s1-$1.log" 2>&1
  echo "$(date +%H:%M)   s1 $1: $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' "$EV/s1-$1.log" | tail -1 | cut -c1-52)"
}

leg P42a-LEW64KIT-DFG scratch/arms/P27a-LEW64KIT-SIB.bak 'names:defreflectgun'
leg P42b-SOFTKIT-DFB scratch/arms/P27b-SOFTKIT-SIB.bak   'names:defreflectgun,beadburst'
echo "stream P42 收工 $(date +%H:%M)"
