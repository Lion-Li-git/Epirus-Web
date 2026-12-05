#!/usr/bin/env bash
# arms52.sh —— 12-06 03:3x P43：把"第二剂通用回血"补到本夜近失的多键臂上
#
# 依据是 P41 那对镜像对照（AGENTS §18），结论直接推翻了我原先的解释：
#   `P37b2`（armor:65 ‖ tank:68，2P 挂 tankline 25 / heavyfire 25 / reflectmix 27.5）
#   · P41a 点名挂掉的两格 + 3000 局 ⇒ 平均 91.56，**新挂 `beadburst 0.0%`**（打地鼠）
#   · P41b **什么都不点名**、只再跑 6000 局通用回血 ⇒ **平均 97.00 ‖ 最差基准 80.00 ‖ 过卷**
#   ⇒ 那三格不是"缺那种对手的暴露"，就是**RL 剂量不够**。⇒ 本批把同一剂补到别的"键好但挂卷"的臂上：
#     `P35b`（armor:96 ‖ tank:36 ‖ proto:62，只差 defreflectgun 35）——D-45 之后这格也能被通用 RL 顺带修
#     `P38a2`（armor:74 ‖ tank:25 ‖ proto:91 ‖ transfer:19 ‖ taunt:91 五键，挂 defend/reflecttank 两格）
#     `P34b` （armor:71 ‖ tank:27 ‖ proto:105 ‖ transfer:24 ‖ taunt:57 五键，挂到最差 2.5）
#   三枚都**不点名对手**（照 P41b 的赢法），剂量 6000；过了卷才花 Stage-1 之后的量。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep

dose() { # $1=name $2=up
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1240 --out="scratch/arms/$1.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    RC=$?
    >"scratch/logs/$1.log" 2>&1 || { echo "$(date +%H:%M) $1 rc=$RC ⇒ 弃"; return 8; }
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --dry --games=40 >"$EV/2p-$1.log" 2>&1
  echo "$(date +%H:%M) 判 $1 ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "$EV/2p-$1.log" | tail -1) ‖ 挂: $(grep -E '≤50% 不合格' "$EV/2p-$1.log" | awk '{print $1"="$2}' | tr '\n' ' ')"
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/$1.bak" --out=scratch/skill-report >"$EV/s1-$1.log" 2>&1
  node -e '
    const j=JSON.parse(require("fs").readFileSync("scratch/skill-report/"+process.argv[1]+".json","utf8"));const s=j.stage1;
    const SK=["armor","tank","cannon","proto","miniT","mine","transfer","taunt","laserEye"];
    console.log("   keys "+process.argv[1]+": "+SK.filter(k=>s.coverage[k]>0).map(k=>k+":"+s.coverage[k]).join(" ")+" ‖ win "+(s.winRate*100).toFixed(2)+" ‖ 并集 "+s.unionN+"/30");' "$1"
}

dose P43a-P35B-D2 scratch/arms/P35b-P18A-ARM-R.bak
dose P43b-C5K-D2  scratch/arms/P38a2-C5K-MINI-R.bak
dose P43c-P28B-D2 scratch/arms/P34b-P28B-LE-R.bak
echo "stream P43 收工 $(date +%H:%M)"
