#!/usr/bin/env bash
# arms56.sh —— 12-06 05:2x P47：治人席也用"通用加剂"，把点名腿彻底判死
#
# 三次同族反证（都是"点名把目标格修好、把另一格打穿"）：
#   `P41a` 点名 tankline,heavyfire ⇒ 原过线的 `beadburst` 归 0
#   `P39a` 点名 reflectmix,guardgun ⇒ 原过线的 `breakdef` 归 0
#   `P46b` 点名 reflectspam,reflectmix,reflecttank + long 加权 ⇒ long 人席反弹 35→**18**（治好了！）
#          但 2P 从 94.50 20/20 **塌到 87.13 / 最差 10.0** —— 键反而更全（cannon 5→15 ‖ win 39.83→46.75）
# ⇒ 结论：**点名对手能治任意一格，代价总在别处**；通用加剂才是同时保住"考卷 + 人席 + 键"的那一手
#   （`P41b / P43a / P43c / P45a / P44a` 五次都是同一剂把考卷买回来的）。
# 本批 = 对两枚"考卷好、人席差"的起点各上一剂**通用**（不点名、shape 用出厂那套）：
#   `P47a` ← `P41b-RING-GEN`（2P 97.00 20/20 ‖ long 人席反弹 54.5）
#   `P47b` ← `P45a-g1D2`（= `TFW64-SIX-SOFT`，2P 94.50 20/20 ‖ long 人席反弹 35.0）
# 判线顺序（便宜的先）：① 2P 考卷不许从 20/20 倒退 ‖ ② long 人席最大格要脱离阈值区 ‖ 两条都过才花 canonical 两粒 + pool-add。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep

gen() { # $1=name $2=up
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1244 --out="scratch/arms/$1.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1.log" 2>&1
  RC=$?
  echo "$(date +%H:%M) $1 训练 rc=$RC ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-40)"
  [ $RC -ne 0 ] && return 8
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --dry --games=40 >"$EV/2p-$1.log" 2>&1
  echo "$(date +%H:%M)   2P ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "$EV/2p-$1.log" | tail -1) ‖ 挂: $(grep -E '≤50% 不合格' "$EV/2p-$1.log" | awk '{print $1"="$2}' | tr '\n' ' ')"
  node tools/probe-human-seat.mjs --packs="scratch/arms/$1.bak" --games=200 --modes=long --seed=90210 >"$EV/seatlong-$1.log" 2>&1
  echo "$(date +%H:%M)   long 人席 ‖ $(grep -E "^ *long" "$EV/seatlong-$1.log" | tail -1 | cut -c1-150)"
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/$1.bak" --out=scratch/skill-report >"$EV/s1-$1.log" 2>&1
  node -e '
   const j=JSON.parse(require("fs").readFileSync("scratch/skill-report/"+process.argv[1]+".json","utf8"));const s=j.stage1;
   const SK=["armor","tank","cannon","proto","miniT","mine","transfer","taunt","laserEye"];
   console.log("   keys "+process.argv[1]+": "+SK.filter(k=>s.coverage[k]>0).map(k=>k+":"+s.coverage[k]).join(" ")+" ‖ win "+(s.winRate*100).toFixed(2)+" ‖ 并集 "+s.unionN+"/30");' "$1"
}

gen P47a-RING-G3 scratch/arms/P41b-RING-GEN.bak
gen P47b-SIX-G2 scratch/arms/P45a-g1D2.bak
echo "stream P47 收工 $(date +%H:%M)"
