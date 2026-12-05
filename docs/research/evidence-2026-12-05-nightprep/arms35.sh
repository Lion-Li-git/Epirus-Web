#!/usr/bin/env bash
# arms35.sh —— 12-06 02:0x P23：剩下三个缺口键各做一枚**单腿**同胞臂
#
# 为什么改成单腿：今晚两次撞到 `selftest3` 腿C（解析梯度 vs 数值梯度单点分歧）——
#   `P17d2`（widen → PPO 6000 → PPO 4000）与 `P20b`（4 腿链）都被入口预检拒跑，
#   而 `P12a2`（原生 64 母本 → PPO 6000 → PPO 4000）是过的。⇒ 链条越深越容易撞闸；
#   这一批把"提强 + 收口"合成一段 8000 局的 `--ecoMix=0`（固定天敌全程在场，MEASUREMENTS §7.11），
#   用 `--arenaShapes` 的 2P 桌形比例代替第二段抛光。
# 取靶：cannon ← PG-CN 的活扩容件（母本 2P 92.75%，池内 cannon 只有 4 枚）
#       miniT ← TMW64-CHAIN-B2-PPO（miniT:19，母本 2P 65.7 ⇒ 若收不住就记为母本不合格带出的连锁）
#       armor ← TA-H1-S600（armor:100，但母本 2P 69.0 ⇒ 同一风险）+ 备选 TK-TAC-C16
# 判线：① 该键 ≥母本 +5 格或保持 >0 ‖ ② 不清零母本键 ‖ ③ 2P ≥18/20 且无基准 ≤50% ‖ ⑤ Arena B ≥母本 −3pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

p() { # $1=name $2=up $3=unlock $4=shapeKey
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1223 --out="scratch/arms/$1.bak" \
    --games=8000 --ecoMix=0 --payoffW=0.42 --unlock="$3" --unlockProb=0.10 --shapeKey="$4" \
    --shapeModes=long --anchorKlW=0.03 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-48)"
}

p P23a-PGCN64-CANNON scratch/arms/P17d-PGCN64.bak cannon 'cannon3:0.12'
p P23b-CHAIN-MINI docs/artifacts/TMW64-CHAIN-B2-PPO.bak miniT 'miniT:0.12'
p P23c-TAH1-ARMOR docs/artifacts/TA-H1-S600.bak armor 'armor:0.08'
echo "stream P23 收工 $(date +%H:%M)"
