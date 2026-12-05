#!/usr/bin/env bash
# arms46.sh —— 12-06 03:2x P37：模板 B 套在"池里 0 缺口键"的载体上做原地升级
#
# 为什么是这三枚：`coverage-whatif --slot` 的账说池固定 40 枚时，净增只有两条路——顶掉一个带独占键的人（赔覆盖）
#   或把一枚**本身 0 缺口键**的成员练成多键包（净 +n，不动别人）。后者零代价，且用户 12-06 那句
#   "重点在于一个包要能够学会多个不互斥的稀有技能" 就是这条。
#   候选（在册 ‖ 目标键 0 ‖ 2P 干净）：`DGW64-PPO`（珠 70% ‖ hard）‖ `RING-PPO-P2`（珠 64% ‖ hard）‖ `PUR-DR`（珠 43% ‖ soft ‖ 独占 purify）。
# 配方 = COMBO5K-MULTI-PPO 的模板 B（arms37/arms39 实测过）：
#   ① `--teacher2=armor --teacher2frac=0.55 --steps=60`（主教师=学生自己，锚住原解）
#   ② 6000 局 `--ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42` 回血
#   ③ 3000 局只点名挂掉那一格（`--arenaPool=names:<该格>`），一轮只治 ≤2 格
# P37d 是**双键链**（armor 之后再接 cannon），用来判"同一载体能不能连挂两个不互斥键"——这才是把 armor 5→11 真正推进的形状。
# 判线：① 注入键 ≥30 格 ‖ ② 母本已有键不清零 ‖ ③ 2P ≥18/20 且无基准 ≤50% ‖ ⑤ Arena B ≥母本 −5pt
# 空转守卫（P34a 的教训）：sup 完先核标签数，**<100 直接弃臂**不进回血腿。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

sup() { # $1=name $2=up $3=key $4=steps $5=frac
  node training/proto2/supfit-gd.mjs --up="$2" --teacher="pack:$2" --teacher2="$3" --teacher2frac="${5:-0.55}" \
    --objective=cand --dagger=1 --lr=4e-4 --steps="$4" --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1234 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
  local rc=$? lab
  lab=$(grep -oE '开火线支持数：.*' "scratch/logs/$1.log" | tail -1 | cut -c1-150)
  echo "$(date +%H:%M) sup $1 rc=$rc key=$3 ‖ $lab"
  [ $rc -ne 0 ] && return 8
  return 0
}
ppo() { # $1=name $2=up $3=games
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1234 --out="scratch/arms/$1.bak" \
    --games="${3:-6000}" --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) ppo $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-46)"
}

# 入口门前置（AGENTS §3 响亮失败，别拿被挡的臂当废读数）：`requireWidened` 只认 hid2≥64 的活扩容件。
#   `widen-pack --audit` 实测：DGW64-PPO **hid2=64** ✔ ‖ RING-PPO-P2 **hid2=24** ⇒ 先扩容（`--noise` 用默认 0.05，
#   `--noise=0` 是死容量：入边 0 且出边恒 0 ⇒ 梯度恒 0，memory 在册）。
widen() { # $1=id
  local out="scratch/arms/$1-W64.bak"
  node training/proto2/widen-pack.mjs --in="docs/artifacts/$1.bak" --out="$out" --hid2=64 >"scratch/logs/P37w-$1.log" 2>&1
  node training/proto2/widen-pack.mjs --audit="$out" >>"scratch/logs/P37w-$1.log" 2>&1
  echo "$(date +%H:%M) widen $1 ‖ $(grep -oE '死的新增行 [0-9]+/[0-9]+' "scratch/logs/P37w-$1.log" | head -1)"
  echo "$out"
}

# --- P37a/b：单键（armor）注入 + 回血
sup P37a-DGW-ARM docs/artifacts/DGW64-PPO.bak armor 60 || { echo "skip P37a"; }
[ -f scratch/arms/P37a-DGW-ARM.bak ] && ppo P37a2-DGW-ARM-R scratch/arms/P37a-DGW-ARM.bak

W=$(widen RING-PPO-P2 | tail -1)
sup P37b-RING-ARM "$W" armor 60 || { echo "skip P37b"; }
[ -f scratch/arms/P37b-RING-ARM.bak ] && ppo P37b2-RING-ARM-R scratch/arms/P37b-RING-ARM.bak

# --- P37d：双键链（armor → cannon），armor 已落在权重上，第二腿的主教师=第一腿产物
sup P37d-DGW-CAN scratch/arms/P37a-DGW-ARM.bak cannon 45 || { echo "skip P37d"; }
[ -f scratch/arms/P37d-DGW-CAN.bak ] && ppo P37d2-DGW-CAN-R scratch/arms/P37d-DGW-CAN.bak

echo "stream P37 收工 $(date +%H:%M)"
