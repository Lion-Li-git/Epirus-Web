#!/usr/bin/env bash
# arms33.sh —— 12-06 01:4x P21：修 G4 的行为洞（被「珠爆发」一行打穿 67% > 60%）
#
# 为什么不是"太强被拒"：G4 的 headline 是 `worst[1] > G4_MAX`（`tools/gate-drafts.mjs:365`），
#   也就是"**有一行固定脚本能稳赢它**"。P16a/`TFW64-COMBO3-PPO` 的那一格是「珠爆发(ジ→蓄电珠→电磁炮/摄魂)」67%，
#   基线 19.7%/300 局 —— 这是行为洞，不是强度问题，而且 `beadburst` 就在在册对手表里 ⇒ 可以定点喂。
#   同族另一枚 P17b2 走的是同一条路，预期会撞同一格，所以两枚一起补。
# 判线：G4 两模式都 ≤60% ‖ 2P 仍 20/20 ‖ 缺口键不清零 ‖ Arena B ≥起点 −5pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

b() { # $1=name $2=up
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1221 --out="scratch/arms/$1.bak" \
    --games=8000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --beadSpendW=0.30 --arenaShapes="$SHAPES" \
    --arenaPool='names:beadburst,deepsaver,ringspam,human:rule,pack:PG-CN,pack:TF-DEWASTE-A1' \
    >"scratch/logs/$1.log" 2>&1
  echo "$(date +%H:%M) $1 rc=$? ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-48)"
}

b P21a-P16A-G4FIX scratch/arms/P16a-P15B-BEAD.bak
b P21b-P17B2-G4FIX scratch/arms/P17b2-TRANSFER-2P.bak
echo "stream P21 收工 $(date +%H:%M)"
