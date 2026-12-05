#!/usr/bin/env bash
# arms21.sh —— 12-06 00:3x P9：贴贴训没 + 缺口键注入（同臂两件事，原地替换）
#
# 依据（都是用户点过的）：
#   · 12-05 白班「天火的数量现在够了，但贴贴太多；如果没办法让各个贴贴包都闭环，就反过来把未闭环包的贴贴训没，资源留给别的稀有技能」
#   · 12-05 23:0x「重点是提高跨包覆盖率」+ 23:2x「入池不必一对一替换」
#   现账（fx-pool1205a 重扫后）：37 枚里 **25 枚用 curse，其中 17 枚天火从未闭环**（引爆 0~1 次）⇒ 这 17 枚就是那笔"贴贴换稀有键"的地产。
#
# 机制：`--teacher=packNoCurse:<学生>` = 学生自己的策略但贴贴那一手不出处置标签（在册教师形态，见 supfit-gd 的 PACK_TEACHER_RE），
#       `--teacher2=<键> --teacher2frac` = 注入通道（P4/P6 已证能把零先验键 0→92~120 格，代价是强度，故后面接一段 PPO 回血）。
# 判线（跑前写死）：
#   Ⓐ 注入键 stage1 ≥30 格 ‖ Ⓑ curse 格 → 0（这是本臂的另一半目的）‖ Ⓒ 学生原有缺口键一格不清零
#   Ⓓ win 相对母本 ≥−5pt ‖ Ⓔ Arena B 相对母本 ≥−8pt ‖ Ⓕ 2P ≥17/20 且无基准 ≤50%
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
SHAPES="2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1"

w64() { # $1=id  → echo 扩容件路径（原生 64 就直接用在册件）
  local id="$1" src="docs/artifacts/$1.bak" out="scratch/arms/P9-$1-w64.bak"
  local h=$(node -e "const s=require('fs').readFileSync('$src','utf8');const m=s.match(/\"hid2\"\s*:\s*(\d+)/);console.log(m?m[1]:'?')")
  if [ "$h" = "64" ]; then echo "$src"; return; fi
  node training/proto2/widen-pack.mjs --in="$src" --out="$out" --hid2=64 >"scratch/logs/P9-widen-$1.log" 2>&1
  node training/proto2/widen-pack.mjs --audit="$out" >>"scratch/logs/P9-widen-$1.log" 2>&1
  echo "$out"
}

sup() { # $1=name $2=up $3=inject-key
  node training/proto2/supfit-gd.mjs --up="$2" --teacher="packNoCurse:$2" --teacher2="$3" --teacher2frac=0.55 \
    --objective=cand --dagger=1 --lr=4e-4 --steps=60 --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1209 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) sup $1 rc=$? key=$3"
}
ppo() { # $1=name $2=up
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1209 --out="scratch/arms/$1.bak" \
    --games=6000 --ecoMix=0 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) ppo $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-46)"
}

A=$(w64 TM-S5-a40);      sup P9a-TMS5-NOBUR-ARM  "$A" armor;  ppo P9a2-TMS5-R6K "scratch/arms/P9a-TMS5-NOBUR-ARM.bak"
B=$(w64 TN-PPO-P2);      sup P9b-TNP2-NOBUR-ARM  "$B" armor;  ppo P9b2-TNP2-R6K "scratch/arms/P9b-TNP2-NOBUR-ARM.bak"
C=$(w64 TF-DEWASTE-A1);  sup P9c-TFDEW-NOBUR-TNK "$C" tank;   ppo P9c2-TFDEW-R6K "scratch/arms/P9c-TFDEW-NOBUR-TNK.bak"
echo "stream P9 收工 $(date +%H:%M)"
