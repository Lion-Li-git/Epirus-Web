#!/usr/bin/env bash
# night-y-beadreward.sh —— 当场验 m9 结论②：「贴着五五开」那类挂格要靠**奖励面**，不靠剂量/桌形
#   靶子（现成、干净）：`X-PGW64-R9501`（PGW64-ECO3 注 armor 的产物）20 条基准里只挂 `beadburst`
#     第一剂 95.13（beadburst 50.0）‖ 同 seed 续训 Z-X 95.50（beadburst 50.0）‖ 抬到 100 局 = **49.0%**
#     ⇒ 已排除：不是桌形（S 组证 frac 效应 ≈ 0）、不是剂量不够（同 seed 续训那一格纹丝不动）
#     ⇒ 剩下唯一没试的就是**珠那侧的价钱**——而这正是 `beadburst` 这个对手在考的东西。
#   设计：**同一起点、同一 seed 9501、每次只动一个剂量**，对照 = Z-X（beadSpendW 0.30 ‖ wastePen 0.12 ⇒ beadburst 50.0）
#     Y1 = --beadSpendW=0.60（花珠价钱翻倍，其余逐字同）
#     Y2 = --wastePen=0.30（废珠罚翻 2.5 倍，其余逐字同）
#   判据：`beadburst` 这一格是否离开 49~50%（离开且过门 = 处方对；不动 = 说明这格不吃珠价钱，得回看装配）
#   ⚠ 两臂都只跑 6000 局，与 Z-X 同量 ⇒ 差值可直接读；不动 seed 就不掺训练轨迹方差。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-y.log
mkdir -p scratch/logs
arm() { # $1=tag $2=额外旗标串
  echo "[$(date +%H:%M)] $1 ← X-PGW64-R9501（seed=9501 ‖ $2）" | tee -a "$LOG"
  node training/proto2/ppo-train.mjs --up=scratch/arms/X-PGW64-R9501.bak --out="scratch/arms/$1.bak" --seed=9501 \
    --workers=8 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --lamExp=0.35 --pfsp=1 --pfspTeamFrac=0.3 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 $2 >"scratch/logs/Y-train-$1.log" 2>&1
  local rc=$?
  echo "   rc=$rc ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/Y-train-$1.log" | tail -1)" | tee -a "$LOG"
  [ "$rc" -eq 0 ] || { echo "   ⛔ 训练失败（尾行 $(tail -1 "scratch/logs/Y-train-$1.log" | cut -c1-90)）" | tee -a "$LOG"; return 1; }
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --games=40 >"scratch/logs/Y-2p-$1.log" 2>&1
  echo "   2P rc=$? ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/Y-2p-$1.log" | tail -1)" | tee -a "$LOG"
  echo "   beadburst 格 = $(grep -oE 'beadburst +[0-9.]+%' "scratch/logs/Y-2p-$1.log" | tail -1) ‖ 不合格：$(grep -E '不合格' "scratch/logs/Y-2p-$1.log" | tr -s ' ' | tr '\n' ' ')" | tee -a "$LOG"
}
arm Y1-beadSpend060 "--beadSpendW=0.60 --wastePen=0.12"
arm Y2-wastePen030  "--beadSpendW=0.30 --wastePen=0.30"
echo "[$(date +%H:%M)] Y 组收工 ⇒ 对照 Z-X（beadburst 50.0 / 100 局 49.0）" | tee -a "$LOG"
