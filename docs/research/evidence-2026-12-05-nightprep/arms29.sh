#!/usr/bin/env bash
# arms29.sh —— 12-06 01:1x P17：按「母本 2P 底子」选靶的同胞臂（P12a2 已证明这条能出 20/20）
#
# 取靶依据（`docs/research/evidence-2026-12-05-nightprep/` 的母本排行，池内 2P 真过门的那几个）：
#   proto    ← PROTW64-H2-SOFT（proto:16 ‖ 2P 95.63% 20/20）    ⇒ 池 proto 6→7（达标）
#   transfer ← TFW64-COMBO-PPO（transfer:51 ‖ 2P 92.36% 19/20）  ⇒ 池 transfer 5→6
#   mine     ← DG-PG2-ECO-A6（mine:20 ‖ 2P 90.5% 18/20）         ⇒ 池 mine 5→6
#   cannon   ← PG-CN（cannon:20 ‖ 2P 92.75% 19/20）              ⇒ 池 cannon 4→5
# 配方 = EXP20→EXP21 两段式（首段 ecoMix=0.45 提强 + 收口段 ecoMix=0.25 零损伤 2P），
#   唯一例外是 PG 血统的收口段必须 ecoMix=0（EXP22 实测 ecoMix 会把 PG-CN 的 2P 从 1.3% 松到 45.9%）。
# 判线：③ 2P ≥18/20 且无基准 ≤50% 且不差于母本 ‖ ② 母本 >0 的缺口键不清零 ‖ ⑤ Arena B ≥母本 −3pt ‖ ③ win ≥母本 −3pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
S1='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

s1() { # $1=name $2=up $3=unlock $4=shapeKey
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1217 --out="scratch/arms/$1.bak" \
    --games=6000 --ecoMix=0.45 --payoffW=0.42 --unlock="$3" --unlockProb=0.12 --shapeKey="$4" --shapeModes=long \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) s1 $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-48)"
}
s2() { # $1=name $2=up $3=ecoMix
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1217 --out="scratch/arms/$1.bak" \
    --games=4000 --ecoMix="$3" --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$S1" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) s2 $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-48)"
}

s1 P17a-H2S2-PROTO docs/artifacts/PROTW64-H2-SOFT.bak proto 'proto#threat:0.18'
s1 P17b-COMBO-TRANSFER docs/artifacts/TFW64-COMBO-PPO.bak transfer 'transfer:0.12'
s1 P17c-A6-MINE docs/artifacts/DG-PG2-ECO-A6.bak mine 'mine:0.12'
# PG-CN 还是 hid2=24 ⇒ 先做**活扩容件**（默认噪声 0.05，严禁 --noise=0）并 --audit 验活，再进第一段
node training/proto2/widen-pack.mjs --in=docs/artifacts/PG-CN.bak --out=scratch/arms/P17d-PGCN64.bak --hid2=64 > scratch/logs/P17d-widen.log 2>&1
node training/proto2/widen-pack.mjs --audit=scratch/arms/P17d-PGCN64.bak >> scratch/logs/P17d-widen.log 2>&1
echo "$(date +%H:%M) widen P17d-PGCN64 ‖ $(tail -2 scratch/logs/P17d-widen.log | head -1 | cut -c1-96)"
s1 P17d-PGCN-CANNON scratch/arms/P17d-PGCN64.bak cannon 'cannon3:0.12'

s2 P17a2-PROTO-2P scratch/arms/P17a-H2S2-PROTO.bak 0.25
s2 P17b2-TRANSFER-2P scratch/arms/P17b-COMBO-TRANSFER.bak 0.25
s2 P17c2-MINE-2P scratch/arms/P17c-A6-MINE.bak 0.25
s2 P17d2-CANNON-2P scratch/arms/P17d-PGCN-CANNON.bak 0

echo "stream P17 收工 $(date +%H:%M)"
