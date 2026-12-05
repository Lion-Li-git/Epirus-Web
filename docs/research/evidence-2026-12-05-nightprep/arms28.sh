#!/usr/bin/env bash
# arms28.sh —— 12-06 01:0x P16：P15b 只剩 beadburst 一格，两条路各试一次
#   P16a = 只点名 beadburst（+ 常驻 human/pack 席），ecoMix=0；
#   P16b = 不点名，改走 EXP21 那套抛光档（ecoMix=0.25 + 强锚 + 点名桌形），因为 EXP21 正是靠它拿到 20/20。
# 判线：③ 2P 20/20 且无基准 ≤50% ‖ ② taunt/proto/transfer 不清零 ‖ ⑤ Arena B ≥P15b −5pt
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'

node training/proto2/ppo-train.mjs --up=scratch/arms/P15b-P12C2-REPAIR.bak --workers=6 --seed=1216 \
  --out=scratch/arms/P16a-P15B-BEAD.bak --games=4000 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 \
  --arenaShapes="$SHAPES" --arenaPool='names:beadburst,deepsaver,human:rule,pack:PG-CN,pack:TF-DEWASTE-A1' \
  > scratch/logs/P16a-P15B-BEAD.log 2>&1
echo "$(date +%H:%M) P16a rc=$? ‖ $(tail -1 scratch/logs/P16a-P15B-BEAD.log | cut -c1-50)"

node training/proto2/ppo-train.mjs --up=scratch/arms/P15b-P12C2-REPAIR.bak --workers=6 --seed=1216 \
  --out=scratch/arms/P16b-P15B-ECO25.bak --games=4000 --ecoMix=0.25 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 \
  --arenaShapes="$SHAPES" > scratch/logs/P16b-P15B-ECO25.log 2>&1
echo "$(date +%H:%M) P16b rc=$? ‖ $(tail -1 scratch/logs/P16b-P15B-ECO25.log | cut -c1-50)"
echo "stream P16 收工 $(date +%H:%M)"
