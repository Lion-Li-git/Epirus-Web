#!/usr/bin/env bash
# R 队列（12-05 04:5x）：把 §八 走通的**赢家配方**（`payoffW=0.42` + 均衡 11 格 + seed 1205 + 6000 局）
#   投到**没开过臂的新鲜 (包,键) 对**上，做一次**样本外**检验——顺带按 §七 的分层写死每臂的预测。
#   规则（§七）：即时结算键（这一手当场兑现）≈ 8/10 成；先攒后用键（要珠/要链/要场上有铺垫）≈ 1/10 成。
#     R1 PROTW64-X1-SOFT2 / proto     @2:long   35% ⇒ 预测 **成家**（proto 即时，本夜已 2/3）
#     R2 DGW64-PPO          / holo     @10:multi 40% ⇒ 预测 **成家**（holo 即时；本夜 holo 已 3 次跟着涨）
#     R3 RING-PPO-P2        / curse    @5:multi4 40% ⇒ 预测 **成家**（curse 贴贴是当场出手）
#     R4 LEW64-BEAM-C2-PPO  / firestorm @2:multi4 35% ⇒ 预测 **不成家**（天火要场上先有符 = 先攒后用）
#     R5 TF-DEWASTE-A1      / holo     @5:multi  35% ⇒ 预测 **成家**
#     R6 TA-H1-S600         / jinshield @5:multi 35% ⇒ 预测 **成家**（金刚盾当场生效）
#   ⇒ 5 成 1 不成是规则成立；R4 成了或 R1/R2/R3/R5/R6 反过来，都要写进边界，不许只引对的那几枚。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
BAL="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"

arm() { # $1=name $2=up
  node training/proto2/ppo-train.mjs --up="$2" --payoffW=0.42 --arenaShapes="$BAL" \
    --games=6000 --workers=8 --seed=1205 --out="scratch/arms/$1.bak" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? $(tail -1 "scratch/logs/$1.log" | cut -c1-70)"
}

case "${1:-A}" in
  A)
    arm R1-PROTOX1-PROTO docs/artifacts/PROTW64-X1-SOFT2.bak
    arm R3-RINGPPO-CURSE scratch/arms/R-RING-PPO-P2-w64.bak
    arm R5-TFDEW-HOLO    scratch/arms/R-TF-DEWASTE-A1-w64.bak
    ;;
  B)
    arm R2-DGW64-HOLO    docs/artifacts/DGW64-PPO.bak
    arm R4-LEW64C2-FIRE  docs/artifacts/LEW64-BEAM-C2-PPO.bak
    arm R6-TAH1-JINSH    scratch/arms/P-TA-H1-S600-w64.bak
    ;;
  *) echo "stream 只认 A|B"; exit 2;;
esac
echo "stream ${1:-A} 收工 $(date +%H:%M)"
