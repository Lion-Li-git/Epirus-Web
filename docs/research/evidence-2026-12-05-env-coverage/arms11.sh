#!/usr/bin/env bash
# W 队列（12-05 05:5x）：**真正的容量 A/B**——把 V1 vs U2 那个"读数一模一样"的意外变成判据。
#   本机实测（`node training/proto2/widen-pack.mjs`）：
#     --noise=0    → 新增 40 行 cand + 40 个 head 全 0 ⇒ 两头都是 0，梯度恒 0 ⇒ **死容量**（训 6000 局仍 3132/3132 个 0）
#     --noise=0.05 → head 仍是 0（所以 `max|Δlogit|=0.00e+0`，行为不破），但 cand 行非 0 ⇒ head 收到梯度 ⇒ **活的**
#   ⇒ 昨天到今天我在 arms3/4/5 头部写的"扩容一律 --noise=0"是**只有代价没有收益**的做法：它保住的"行为不变"
#     默认噪声本来就保得住，代价是那 3,120 个参数永远训不动。
#   本队列 = 同 seed、同配方、同剂量，只换"宽度是不是活的"：V1（活 0）vs W1（活 40）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
SH_8MULTI="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi@4,10:multi"
node training/proto2/widen-pack.mjs --in=docs/artifacts/RING-PPO-P2.bak --out=scratch/arms/W-RINGPPO-w64n.bak \
  --hid2=64 --noise=0.05 --seed=20261205 >scratch/logs/W-widen.log 2>&1
echo "$(date +%H:%M) widen rc=$? ‖ $(tail -1 scratch/logs/W-widen.log | cut -c1-110)"
node training/proto2/ppo-train.mjs --up=scratch/arms/W-RINGPPO-w64n.bak --payoffW=0.42 \
  --arenaShapes="$SH_8MULTI" --shapeKey=ring:0.14 --shapeModes=multi \
  --games=6000 --workers=8 --seed=1205 --out=scratch/arms/W1-RINGPPO-w64LIVE-COND.bak \
  >scratch/logs/W1-RINGPPO-w64LIVE-COND.log 2>&1
echo "$(date +%H:%M) W1 rc=$? ‖ $(tail -1 scratch/logs/W1-RINGPPO-w64LIVE-COND.log | cut -c1-70)"
