#!/usr/bin/env bash
# M 队列（12-05 04:2x）：把 D 队列读出来的**可预测规则**拿新臂验一次，而不是事后解释。
#   规则（从 D/N 六组 + 六个对照里归纳）：
#     av_母本(全局) ≥15% ⇒ **payoffW 均衡续训**就能把它养成"某张桌 ≥50% 的家"（D6：PG-CN 的 cannon 17% → 对照 8:multi 85%）
#     av_母本 2~5%       ⇒ 续训不够，需要**按母本自己的经济生态位**加权桌形（D3：proto 家 2:long 15 → 臂 50，而对照只有 5）
#     av_母本 ≈ 0        ⇒ 教不进（C1 已证：armor 49 次归因 → 评估 0 格）
#   所以：三枚 ≥15% 的预测"能成家"，一枚 3% 的预测"不成家"（反向对照，规则必须能预测失败）。
#   ⚠ 扩容件一律写**新名 + `--noise=0`**：`scratch/arms/<包名>-w64.bak` 可能是上一班某臂的中间产物
#     （12-05 就原地覆盖了 `TK-TAC-C16-w64.bak`，`widen-pack` 默认 `noise=0.05` ⇒ 旧字节不可复原，见 CHANGELOG 第十二批）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
BAL="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"
GAMES=6000; WORKERS=8; SEED=1205

arm() { # $1=name $2=up $3=key
  node training/proto2/ppo-train.mjs --up="$2" --payoffW=0.42 --arenaShapes="$BAL" \
    --games=$GAMES --workers=$WORKERS --seed=$SEED --out="scratch/arms/$1.bak" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? key=$3 $(tail -1 "scratch/logs/$1.log" | cut -c1-70)"
}

# 等 N 队列与它的量具跑完再上机（共享树，别把机器压成三方抢核）
n=0
while [ ! -f docs/research/evidence-2026-12-05-env-coverage/nqueue.tsv ] && [ $n -lt 120 ]; do sleep 15; n=$((n+1)); done
echo "$(date +%H:%M) nqueue 量完（等 ${n}×15s），开 M 队列"

case "${1:-A}" in
  A)
    arm M1-RGMNSOFT-MINE  scratch/arms/RGMN-SOFT-A1-w64.bak    mine     # 母本 av 20% ⇒ 预测成家
    arm M3-TMW64-TRANSFER docs/artifacts/TMW64-CHAIN-B2-PPO.bak transfer # 母本 av 19%（已有 2:long 60% 家）⇒ 预测家更高
    ;;
  B)
    arm M2-TKTAC-TANK     scratch/arms/M2-TKTAC-w64.bak         tank     # 母本 av 20% ⇒ 预测成家
    arm M4-LESPROTO-PROTO docs/artifacts/LES2-PROTO-SOFT.bak    proto    # 母本 av 3% ⇒ **预测不成家**（规则的反向对照）
    ;;
  *) echo "stream 只认 A|B"; exit 2;;
esac
echo "stream ${1:-A} 收工 $(date +%H:%M)"
