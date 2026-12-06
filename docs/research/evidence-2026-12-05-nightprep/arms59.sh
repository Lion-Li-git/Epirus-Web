#!/usr/bin/env bash
# arms59.sh —— 12-06 15:0x M1：把 D-46 的"第二剂通用回血"换成 **PFSP 弱项加权回血**（单变量对照）
#
# 这是两班结论的合成实验，两边都没做过：
#   我这班（41 包时代）：注入后考卷挂格的正解是"再补一剂 6000 局通用回血、不点名对手"（5 起点命中 4），
#     但**第三剂过冲**，且产物行为轴越练越同。
#   白班（v2.2.13）：39/41 枚在 A 轴 20 基准挂 1–8 格 ⇒ 上 PFSP（按弱对手历史胜率加权采样）；
#     随后发现六枚 PFSP 包**塌成同一个"2P 考卷解"**（防御 39–53% / 攻击 14–25%），并写明"不要再做同一母本+多键注入的第七个变体"。
#   ⇒ 机制合起来读：通用回血是"整体漂向同一局部最优"，所以加第三剂不是变强而是更同轴；PFSP 是"不漂、按弱格加压"。
#     **预测**：PFSP 回血能修掉通用回血修不掉的格子（尤其 cannon 那三格），且**不**把行为轴再压窄。
# 载体选最狠的一格做判据（不是挑软柿子）：`P49b-CAN-R`（`cannon:110` 已注进去，2P 83.31 挂 4 格
#   `mix 50.0 ‖ tankline 0.0 ‖ heavyfire 1.3 ‖ beadburst 27.5`，long 人席反弹 31.0 ‖ win 37.08）。
# 单变量：同 up / 同 6000 局 / 同 seed / 同锚与 payoff / 同 shapes，**只有 `--pfsp=1` 一个旗标不同**。
# 三把尺一起判（都便宜）：① 2P 考卷 ② long 人席（90210）③ `behavior-profile`（防御/攻击/ジ 轴是否被压窄）④ Stage-1 键有没有被洗。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep
UP=scratch/arms/P49b-CAN-R.bak

run() { # $1=name $2=extra(可空)
  local extra=(); [ -n "${2:-}" ] && extra=("$2")
  node training/proto2/ppo-train.mjs --up="$UP" --workers=6 --seed=1247 --out="scratch/arms/$1.bak" \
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

run M1a-CAN-PFSP --pfsp=1
run M1b-CAN-GEN  ''
echo "[$(date +%H:%M)] 行为轴对照（母本 + 两臂一起跑，同一装配）"
node tools/behavior-profile.mjs --champion="$UP,scratch/arms/M1a-CAN-PFSP.bak,scratch/arms/M1b-CAN-GEN.bak" --games=60 \
  >"$EV/behavior-M1.log" 2>&1
RC=$?
echo "   behavior rc=$RC ‖ $(grep -oE '(防御|攻击|ジ)[^ ]* *[0-9.]+%' "$EV/behavior-M1.log" | head -9 | tr '\n' ' ')"
echo "stream M1 收工 $(date +%H:%M)"
