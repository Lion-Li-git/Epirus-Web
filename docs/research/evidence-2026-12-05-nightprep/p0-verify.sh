#!/usr/bin/env bash
# docs/research/evidence-2026-12-05-nightprep/p0-verify.sh
# P0 两枚候选的入池前实跑复核（只读，不落任何真源表）：
#   stage1 覆盖报告 → ArenaB 6 粒 → 人席 90210/90211 → promote --dry 体检
set -u
cd "$(git rev-parse --show-toplevel)" || exit 2
LOG=scratch/logs/p0-verify.log
mkdir -p scratch/logs scratch/skill-report scratch/arms
stamp() { date "+%H:%M:%S"; }
run() {
  local label="$1"; shift
  echo "" >> "$LOG"
  echo "==== [$(stamp)] START $label ====" >> "$LOG"
  "$@" >> "$LOG" 2>&1
  local rc=$?
  echo "---- [$(stamp)] DONE $label rc=$rc ----" >> "$LOG"
}
for p in EXP2-JNDR64-RING EXP21-PROTH2-THREAT-2P; do
  run "s1.$p" node tools/pool-skill-report.mjs --stage=1 "--candidate=scratch/arms/$p.bak" --out=scratch/skill-report
  run "arenaB.$p" node tools/arena-noise-floor.mjs --json "--id=$p" "--pack=scratch/arms/$p.bak"
  run "seat90210.$p" node tools/probe-human-seat.mjs "--packs=scratch/arms/$p.bak" --games=200 --modes=multi,long --seed=90210
  run "seat90211.$p" node tools/probe-human-seat.mjs "--packs=scratch/arms/$p.bak" --games=200 --modes=multi,long --seed=90211
  run "promote.$p" node tools/promote-champion.mjs --dry "scratch/arms/$p.bak"
done
echo "" >> "$LOG"
echo "[$(stamp)] p0-verify 全部收工" >> "$LOG"
