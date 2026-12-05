#!/usr/bin/env bash
# arms57.sh —— 12-06 05:4x P48：按"母本决定怕不怕反弹"这条线索开矿
#
# 为什么换母本：本夜被**人席闸**拒下的两枚（`RINGW64` 97.00 20/20 ‖ `TFW64-SIX` 94.50 20/20）失败格完全同一族
#   —— long 模式下 `全程刷反弹 / 攒钱+反弹 / 重火力+反弹` 三格人类原型赢到 35~54.5%（两粒 seed 同号一致）；
#   而唯一入池的 `P18AW64-ARM-TANK-PPO` 带着最高的 `armor:96` 却最大格只有 4.5 ⇒ **病根在母本，不在注入的键**。
#   母本对照：`P18a` 这条线不怕反弹 ‖ `RING-PPO-P2 / P40g1(=TFW64 支)` 怕。
# 为什么注这三枚键：§155.2 现账离线的顺序是 `cannon 4/8`（差 4）‖ `armor 7/11`（差 4）‖ `miniT 5/8`（差 3）
#   ‖ `mine 6/8`（差 2）。armor 已经证明"注入会带动一串"（顺带长 tank/proto/taunt），所以这一批把键换成缺口的另两端。
# 腿形 = **完全照抄出厂那一枚**（不发明新配方，D-46）：sup 60 步 frac 0.55 → 6000 局 → 6000 局（都 `--ecoMix=0`
#   ‖ `--anchorKlW=0.04/0.05` ‖ `--klCand=0.03` ‖ `--payoffW=0.42`），**两剂都不点名对手**。
# 判线顺序（便宜的先，AGENTS：空转要提前终止）：标签数 ≥100 → 2P 考卷 → long 人席最大格 → 才花 canonical 两粒 + Arena B。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep

sup() { # $1=name $2=up $3=key $4=steps
  node training/proto2/supfit-gd.mjs --up="$2" --teacher="pack:$2" --teacher2="$3" --teacher2frac=0.55 \
    --objective=cand --dagger=1 --lr=4e-4 --steps="$4" --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1245 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
  RC=$?
  echo "$(date +%H:%M) sup $1 rc=$RC key=$3 ‖ $(grep -oE '开火线支持数：.*' "scratch/logs/$1.log" | tail -1 | cut -c1-120)"
  [ $RC -ne 0 ] && return 8
  return 0
}
two() { # $1=name $2=sup产物 —— 两剂通用回血（6000 + 6000），中途只判一次考卷
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1245 --out="scratch/arms/$1-D1.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" >"scratch/logs/$1-D1.log" 2>&1
  RC=$?
  echo "$(date +%H:%M) $1 第一剂 rc=$RC"
  [ $RC -ne 0 ] && return 8
  node training/proto2/ppo-train.mjs --up="scratch/arms/$1-D1.bak" --workers=6 --seed=1245 --out="scratch/arms/$1-D2.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" >"scratch/logs/$1-D2.log" 2>&1
  RC=$?
  echo "$(date +%H:%M) $1 第二剂 rc=$RC"
  [ $RC -ne 0 ] && return 8
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1-D2.bak" --dry --games=40 >"$EV/2p-$1-D2.log" 2>&1
  echo "$(date +%H:%M)   2P ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "$EV/2p-$1-D2.log" | tail -1) ‖ 挂: $(grep -E '≤50% 不合格' "$EV/2p-$1-D2.log" | awk '{print $1"="$2}' | tr '\n' ' ')"
  node tools/probe-human-seat.mjs --packs="scratch/arms/$1-D2.bak" --games=200 --modes=long --seed=90210 >"$EV/seatlong-$1.log" 2>&1
  echo "$(date +%H:%M)   long 人席 ‖ $(grep -E '^ *long' "$EV/seatlong-$1.log" | tail -1 | cut -c1-140)"
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/$1-D2.bak" --out=scratch/skill-report >"$EV/s1-$1-D2.log" 2>&1
  node -e '
   const j=JSON.parse(require("fs").readFileSync("scratch/skill-report/"+process.argv[1]+".json","utf8"));const s=j.stage1;
   const SK=["armor","tank","cannon","proto","miniT","mine","transfer","taunt","laserEye"];
   console.log("   keys "+process.argv[1]+": "+SK.filter(k=>s.coverage[k]>0).map(k=>k+":"+s.coverage[k]).join(" ")+" ‖ win "+(s.winRate*100).toFixed(2)+" ‖ 并集 "+s.unionN+"/30");' "$1-D2"
}

# P48a：`P18a` 线注 cannon（差 4 的那一格）
sup P48a-P18A-CAN scratch/arms/P18a-P17A2-2CELL.bak cannon 60 && two P48a scratch/arms/P48a-P18A-CAN.bak
# P48b：同一线注 miniT（差 3）
sup P48b-P18A-MINI scratch/arms/P18a-P17A2-2CELL.bak minit 60 && two P48b scratch/arms/P48b-P18A-MINI.bak
# P48c：同一线注 mine（差 2）—— 三枚同母本 ⇒ 互相是对照，键是唯一变量
sup P48c-P18A-MINE scratch/arms/P18a-P17A2-2CELL.bak mine 60 && two P48c scratch/arms/P48c-P18A-MINE.bak
echo "stream P48 收工 $(date +%H:%M)"
