#!/usr/bin/env bash
# measure14.sh —— 通宵班候选的统一量具（判线见 PREREG-2026-12-05-overnight-n1p2.md；顺序按"便宜的分先测"）
#   环节：① 2P 考卷 ② Stage-1（§155 政策尺）③ 人席 90210/90211 ④ Arena B 6 粒（单粒会抽极值，禁只跑 82200）
#   ⑤ 2P 阶梯与 ⑥ promote --dry 只在前四环全绿后才跑（promote 一枚约 8 分钟，别给废臂花）
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-nightprep
mkdir -p "$EV" scratch/skill-report

one() { # $1=path
  local p="$1" n; n=$(basename "$p" .bak)
  node tools/promote-champion2p.mjs --pack="$p" --dry --games=40 >"$EV/2p-$n.log" 2>&1
  RC=$?
  echo "$(date +%H:%M) 2p $n rc=$RC ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "$EV/2p-$n.log" | tail -1)"
  node tools/pool-skill-report.mjs --stage=1 --candidate="$p" --out=scratch/skill-report >"$EV/s1-$n.log" 2>&1
  RC=$?
  echo "$(date +%H:%M) s1 $n rc=$RC ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' "$EV/s1-$n.log" | tail -1 | cut -c1-64)"
  for s in 90210 90211; do
    node tools/probe-human-seat.mjs --packs="$p" --games=200 --modes=multi,long --seed=$s >"$EV/seat-$n-$s.log" 2>&1
    RC=$?
    echo "$(date +%H:%M) seat $n $s rc=$RC ‖ $(grep -oiE 'seatKill[^,]*' "$EV/seat-$n-$s.log" | tail -1 | cut -c1-48)"
  done
  node tools/arena-noise-floor.mjs --json --id="$n" --pack="$p" >"$EV/arenaB-$n.json" 2>&1
  RC=$?
  echo "$(date +%H:%M) arenaB $n rc=$RC ‖ $(tail -1 "$EV/arenaB-$n.json" | cut -c1-72)"
}

case "${1:-N}" in
  N) one scratch/arms/N1-EXP12-POLISH.bak; one scratch/arms/N2-EXP12-NAMED.bak ;;
  P) for f in "${@:2}"; do one "$f"; done ;;
  *) echo "用法: measure14.sh N | P <包…>"; exit 2 ;;
esac
echo "measure14 收工 $(date +%H:%M)"
