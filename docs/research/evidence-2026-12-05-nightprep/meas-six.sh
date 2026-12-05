#!/usr/bin/env bash
# meas-ring.sh —— TFW64-SIX-SOFT-PPO 的入池六环里还欠的量（D-38）
#   已有：① 2P 考卷 94.50% 20/20 过门（最差基准 60.0）‖ ② Stage-1（六键 armor:91 tank:16 cannon:5 proto:77 transfer:35 taunt:39 ‖ win 39.83 ‖ 并集 22/30）
#   欠：③ 人席 90210/90211 ‖ ④ Arena B 6 粒（单粒会抽极值，禁只跑 82200）‖ ⑥ promote-champion --dry 上槽体检
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-nightprep
P=docs/artifacts/TFW64-SIX-SOFT-PPO.bak
N=TFW64-SIX-SOFT-PPO

for s in 90210 90211; do
  node tools/probe-human-seat.mjs --packs="$P" --games=200 --modes=multi,long --seed=$s >"$EV/seat-$N-$s.log" 2>&1
  RC=$?
  echo "$(date +%H:%M) seat $s rc=$RC ‖ $(grep -oE 'seatKill[^,]*' "$EV/seat-$N-$s.log" | tail -1 | cut -c1-40)"
done
node tools/arena-noise-floor.mjs --json --id="$N" --pack="$P" >"$EV/arenaB-$N.json" 2>&1
RC=$?
echo "$(date +%H:%M) arenaB rc=$RC ‖ $(tail -1 "$EV/arenaB-$N.json" | cut -c1-90)"
node tools/promote-champion.mjs "$P" --dry --support=2 >"$EV/promote-$N.log" 2>&1
RC=$?
echo "$(date +%H:%M) promote-slot rc=$RC ‖ $(grep -oE '(PASS|FAIL|不合格|通过)[^\n]{0,60}' "$EV/promote-$N.log" | tail -2 | tr '\n' ' ')"
echo "meas-ring 收工 $(date +%H:%M)"
