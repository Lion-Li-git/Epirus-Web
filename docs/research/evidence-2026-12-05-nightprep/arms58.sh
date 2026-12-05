#!/usr/bin/env bash
# arms58.sh —— 12-06 06:5x P49：专攻 `cannon 4/8`（差 4，与 armor 并列最狠的缺口），只攒库存不再入池
#
# 为什么三条都是 cannon 且都从"不怕反弹"的那条线走：本夜把 `cannon` 注到过 110 格（`P48a`）却栽在
#   `tankline 0.0 / heavyfire 0.0 / beadburst 0.0` 三格——**正是被 D-46 的"第二剂"救活过四枚的那一族格子**；
#   而三枚被闸拒下的臂也全死在反弹系人席格 ⇒ 母本选 `P18a / P17a2` 这条 long 最大格只有 3~4.5 的线。
# P49a = 对 `P48a-D1`（**第一剂中间体**）再补一剂：判"从中间体走两剂，还是从成品走三剂"哪个不把考卷走坏
#        （本夜已知三剂会过冲：`P47a` 把 long 反弹从 54.5 打到 65.0）
# P49b = 换母本重注：`P17a2-PROTO-2P`（同族另一个节点，本身 proto 强）
# P49c = 降注入剂量：`P18a` + cannon **30 步**（`P48a` 是 60 步）——测"注入越猛考卷越塌"这条单调性
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep

sup() { # $1=name $2=up $3=key $4=steps
  node training/proto2/supfit-gd.mjs --up="$2" --teacher="pack:$2" --teacher2="$3" --teacher2frac=0.55 \
    --objective=cand --dagger=1 --lr=4e-4 --steps="$4" --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1246 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
  RC=$?
  echo "$(date +%H:%M) sup $1 rc=$RC ‖ $(grep -oE '开火线支持数：.*' "scratch/logs/$1.log" | tail -1 | cut -c1-110)"
  [ $RC -ne 0 ] && return 8
  return 0
}
# 一剂（6000）+ 判卷 + long 人席快判
d1() { # $1=name $2=up
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1246 --out="scratch/arms/$1.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" >"scratch/logs/$1.log" 2>&1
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
}

# P49a：从第一剂中间体再走一剂
# ⚠ 06:52 首跑写成 `P48a-P18A-CAN-D1.bak` ⇒ ppo-train rc=1 响亮失败（没投算力）；arms57 的 `two()` 落盘名是 `$1-D1` ⇒ 正名如下
d1 P49a-CAN-D2 scratch/arms/P48a-D1.bak
# P49b：换母本
sup P49b-P17A2-CAN scratch/arms/P17a2-PROTO-2P.bak cannon 60 && d1 P49b-CAN-R scratch/arms/P49b-P17A2-CAN.bak
# P49c：降注入剂量
sup P49c-P18A-CAN30 scratch/arms/P18a-P17A2-2CELL.bak cannon 30 && d1 P49c-CAN30-R scratch/arms/P49c-P18A-CAN30.bak
echo "stream P49 收工 $(date +%H:%M)"
