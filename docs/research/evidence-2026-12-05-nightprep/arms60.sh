#!/usr/bin/env bash
# arms60.sh —— 12-06 15:0x M1 第二对：换一条母本线、换一种失败形状，复核 "PFSP 回血 > 通用回血"
#
# 为什么必须第二对：M1 第一对（`P49b-CAN-R` → PFSP 98.13 20/20 ‖ 通用 83.75 仍挂 4 格）是**单起点**，
#   按在册纪律「普适性要 ≥2 个独立起点」不够下机制结论。第二对换：
#   · 母本线：TFW64-COMBO 家族（`P45b-g2D2`）而不是 `P17a2`；
#   · 失败形状：挂的是 `breakdef 0.0 ‖ reflectmix 0.0 ‖ beadburst 0.0`（三格全 0），不是 cannon 那族的 `tankline/heavyfire`；
#   · 剂量位置：它已经吃过**两剂通用回血**（`P40g2` → `P45b`）⇒ 这一腿比的是"第三腿用 PFSP 还是再用通用"。
#     ⚠ 已知"第三剂通用会过冲"（`P47a` 把 long 反弹从 54.5 打到 65.0）——所以这一对同时能给"过冲"一个同条件对照。
# 单变量：同 up / 同 6000 局 / 同 seed=1248 / 同锚与 payoff / 同 shapes，只有 `--pfsp=1` 不同。
# 判据同第一对：2P 考卷 + long 人席（单粒 90210，只作快判）+ Stage-1 键是否被洗。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep
UP=scratch/arms/P45b-g2D2.bak

run() { # $1=name $2=extra(可空)
  local extra=(); [ -n "${2:-}" ] && extra=("$2")
  node training/proto2/ppo-train.mjs --up="$UP" --workers=6 --seed=1248 --out="scratch/arms/$1.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" ${extra[@]+"${extra[@]}"} \
    >"scratch/logs/$1.log" 2>&1
  RC=$?
  echo "$(date +%H:%M) $1 训练 rc=$RC ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-44)"
  [ $RC -ne 0 ] && return 8
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --dry --games=40 >"$EV/2p-$1.log" 2>&1
  echo "$(date +%H:%M)   2P ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "$EV/2p-$1.log" | tail -1) ‖ 挂: $(grep -E '≤50% 不合格' "$EV/2p-$1.log" | awk '{print $1"="$2}' | tr '\n' ' ')"
  node tools/probe-human-seat.mjs --packs="scratch/arms/$1.bak" --games=200 --modes=long --seed=90210 >"$EV/seatlong-$1.log" 2>&1
  echo "$(date +%H:%M)   long ‖ $(grep -E '^ *long' "$EV/seatlong-$1.log" | tail -1 | cut -c1-138)"
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/$1.bak" --out=scratch/skill-report >"$EV/s1-$1.log" 2>&1
  node -e '
   const j=JSON.parse(require("fs").readFileSync("scratch/skill-report/"+process.argv[1]+".json","utf8"));const s=j.stage1;
   const SK=["armor","tank","cannon","proto","miniT","mine","transfer","taunt","laserEye"];
   console.log("   keys "+process.argv[1]+": "+SK.filter(k=>s.coverage[k]>0).map(k=>k+":"+s.coverage[k]).join(" ")+" ‖ win "+(s.winRate*100).toFixed(2)+" ‖ 并集 "+s.unionN+"/30");' "$1"
  return 0
}

run M2a-G2D3-PFSP --pfsp=1
run M2b-G2D3-GEN  ''
echo "stream M1-第二对 收工 $(date +%H:%M)"
