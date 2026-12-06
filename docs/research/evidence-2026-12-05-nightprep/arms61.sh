#!/usr/bin/env bash
# arms61.sh —— 12-06 15:1x M1 第三组：**两条腿的组合性**（PFSP 与通用回血谁先谁后、能不能叠）
#
# 前两对的实测（同 seed 同剂量，单变量 `--pfsp`）：
#   第一对 `P49b-CAN-R`（cannon，已挂 4 格）  PFSP **98.13 20/20（最差 65.0）** ‖ 通用 83.75 仍挂 4 格
#   第二对 `P45b-g2D2`（已吃两剂通用，挂 3 格）PFSP 94.38 挂 1 格（`reflectspam 45.0`）‖ 通用 93.25 挂 1 格（`beadburst 0.0`）
#   ⇒ PFSP ≥ 通用：一对压倒、一对打平但**残洞不同**（PFSP 留的是 45% 近失，通用留的是 0.0% 死格）。
# 由此两条还没人答的问题，本组各一臂：
#   E3a **PFSP 之后再接一剂通用**（`M1a-CAN-PFSP` 已经 20/20）⇒ 判"过冲"是不是**只发生在通用链内部**，
#       还是"任何第三剂都会毁"。我夜班那条"第三剂过冲"（`P47a` long 反弹 54.5→65.0）是在纯通用链上量的，没在 PFSP 之后量过。
#   E3b **通用之后再接 PFSP**（`M2b-G2D3-GEN` 留了 `beadburst 0.0%`）⇒ 判 PFSP 能不能当**修补腿**，
#       专门去补通用腿留下的死格（而不是只当第一腿）。
# 判据：2P 是否 20/20 ‖ 残洞是哪一格 ‖ 键有没有被洗 ‖ long 人席最大格（单粒 90210，只作快判）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep

leg() { # $1=name $2=up $3=extra(可空)
  local extra=(); [ -n "${3:-}" ] && extra=("$3")
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1249 --out="scratch/arms/$1.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" ${extra[@]+"${extra[@]}"} \
    >"scratch/logs/$1.log" 2>&1
  RC=$?
  echo "$(date +%H:%M) $1 训练 rc=$RC"
  [ $RC -ne 0 ] && return 8
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --dry --games=40 >"$EV/2p-$1.log" 2>&1
  echo "$(date +%H:%M)   2P ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "$EV/2p-$1.log" | tail -1) ‖ 挂: $(grep -E '≤50% 不合格' "$EV/2p-$1.log" | awk '{print $1"="$2}' | tr '\n' ' ')"
  node tools/probe-human-seat.mjs --packs="scratch/arms/$1.bak" --games=200 --modes=long --seed=90210 >"$EV/seatlong-$1.log" 2>&1
  echo "$(date +%H:%M)   long ‖ $(grep -E '^ *long' "$EV/seatlong-$1.log" | tail -1 | cut -c1-132)"
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/$1.bak" --out=scratch/skill-report >"$EV/s1-$1.log" 2>&1
  node -e '
   const j=JSON.parse(require("fs").readFileSync("scratch/skill-report/"+process.argv[1]+".json","utf8"));const s=j.stage1;
   const SK=["armor","tank","cannon","proto","miniT","mine","transfer","taunt","laserEye"];
   console.log("   keys "+process.argv[1]+": "+SK.filter(k=>s.coverage[k]>0).map(k=>k+":"+s.coverage[k]).join(" ")+" ‖ win "+(s.winRate*100).toFixed(2)+" ‖ 并集 "+s.unionN+"/30");' "$1"
  return 0
}

leg E3a-PFSP-THEN-GEN scratch/arms/M1a-CAN-PFSP.bak ''
leg E3b-GEN-THEN-PFSP scratch/arms/M2b-G2D3-GEN.bak --pfsp=1
echo "stream M1-第三组 收工 $(date +%H:%M)"
