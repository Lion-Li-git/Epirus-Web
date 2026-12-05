#!/usr/bin/env bash
# arms53.sh —— 12-06 03:4x P44：补判 P40 剂量网格三枚 + 给 P43b 上第三剂
#
# 为什么：P41/P43 已经确立"**第二剂通用回血**"是考卷的正解（两个独立起点复现：P37b2→P41b 97.00 20/20 ‖
#   P35b→P43a 95.87 20/20），而 `P43b-C5K-D2` 现在**只差一格**（`balanced 42.5%`，其余 19 格全过，
#   身上还带着 COMBO5K 的五键）⇒ 同法再上一剂是最便宜的一手（60 秒 + 判卷 60 秒）。
# 另外 `P40g1/g2/g3`（同一 armor 注入件，回血 1000/4000/8000 三档）**从没判过卷** ——
#   这三枚是 §三"剂量 × 回血"那张表的正主，判完就能给"回血剂量到底怎么同时决定键与考卷"定论（不是再猜）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep

judge() { # $1=name —— 只判卷 + Stage-1
  local p="scratch/arms/$1.bak"
  [ -f "$p" ] || { echo "$(date +%H:%M) $1 不在盘上 ⇒ 跳过"; return 0; }
  node tools/promote-champion2p.mjs --pack="$p" --dry --games=40 >"$EV/2p-$1.log" 2>&1
  node tools/pool-skill-report.mjs --stage=1 --candidate="$p" --out=scratch/skill-report >"$EV/s1-$1.log" 2>&1
  echo "$(date +%H:%M) 判 $1 ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "$EV/2p-$1.log" | tail -1) ‖ 挂: $(grep -E '≤50% 不合格' "$EV/2p-$1.log" | awk '{print $1"="$2}' | tr '\n' ' ')"
  node -e '
   const j=JSON.parse(require("fs").readFileSync("scratch/skill-report/"+process.argv[1]+".json","utf8"));const s=j.stage1;
   const SK=["armor","tank","cannon","proto","miniT","mine","transfer","taunt","laserEye"];
   console.log("   keys "+process.argv[1]+": "+SK.filter(k=>s.coverage[k]>0).map(k=>k+":"+s.coverage[k]).join(" ")+" ‖ win "+(s.winRate*100).toFixed(2)+" ‖ 并集 "+s.unionN+"/30");' "$1"
}

judge P40g1-ARM60-K1
judge P40g2-ARM60-K4
judge P40g3-ARM60-K8

# 第三剂（只在 P43b 上，判线同 P41b：不点名、6000 局、锚 0.05）
node training/proto2/ppo-train.mjs --up=scratch/arms/P43b-C5K-D2.bak --workers=6 --seed=1241 --out=scratch/arms/P44a-C5K-D3.bak \
  --games=6000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" >"scratch/logs/P44a-C5K-D3.log" 2>&1
judge P44a-C5K-D3
echo "stream P44 收工 $(date +%H:%M)"
