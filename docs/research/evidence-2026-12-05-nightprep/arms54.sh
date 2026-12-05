#!/usr/bin/env bash
# arms54.sh —— 12-06 03:45 P45：给 P40 网格三枚上"第二剂通用回血"（照 P41b/P43a/P43c 的赢法）
#
# 现状（刚判）：
#   P40g1（回血 1000）armor:109 tank:9 proto:66 transfer:19 taunt:40 ‖ win 39.67 ‖ 2P 挂 3 格（reflectmix 32.5 ‖ defreflectgun 5.0 ‖ beadburst 0.0）
#   P40g2（回血 4000）armor:90 tank:15 cannon:2 proto:80 transfer:41 taunt:37（**六键**）‖ win 37.33 ‖ 挂 2 格（breakdef 5.0 ‖ beadburst 0.0）
#   P40g3（回血 8000）armor:94 tank:16 proto:89 transfer:36 taunt:48 ‖ win 44.50 ‖ 挂 2 格（breakdef 0.0 ‖ reflectmix 12.5）
# ⇒ 剂量轴的形状已经读出来了：**回血越多键越少、但考卷与强度回升**（37→44.5 win）。而 P41b/P43a/P43c 三枚证明
#   "键已经长上了，考卷挂几格"是**再补一剂通用 RL** 能解的（不是点名对手能解的，P41a 点名反而打地鼠）。
#   本批就是把那一剂补上，判线仍是"过卷 + 键不清零"。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep

dose() { # $1=out $2=up
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1242 --out="scratch/arms/$1.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    RC=$?
    >"scratch/logs/$1.log" 2>&1 || { echo "$(date +%H:%M) $1 rc=$RC ⇒ 弃"; return 8; }
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --dry --games=40 >"$EV/2p-$1.log" 2>&1
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/$1.bak" --out=scratch/skill-report >"$EV/s1-$1.log" 2>&1
  echo "$(date +%H:%M) 判 $1 ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "$EV/2p-$1.log" | tail -1) ‖ 挂: $(grep -E '≤50% 不合格' "$EV/2p-$1.log" | awk '{print $1"="$2}' | tr '\n' ' ')"
  node -e '
   const j=JSON.parse(require("fs").readFileSync("scratch/skill-report/"+process.argv[1]+".json","utf8"));const s=j.stage1;
   const SK=["armor","tank","cannon","proto","miniT","mine","transfer","taunt","laserEye"];
   console.log("   keys "+process.argv[1]+": "+SK.filter(k=>s.coverage[k]>0).map(k=>k+":"+s.coverage[k]).join(" ")+" ‖ win "+(s.winRate*100).toFixed(2)+" ‖ 并集 "+s.unionN+"/30");' "$1"
}

dose P45a-g1D2 scratch/arms/P40g1-ARM60-K1.bak
dose P45b-g2D2 scratch/arms/P40g2-ARM60-K4.bak
dose P45c-g3D2 scratch/arms/P40g3-ARM60-K8.bak
echo "stream P45 收工 $(date +%H:%M)"
