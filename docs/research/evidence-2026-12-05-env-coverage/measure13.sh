#!/usr/bin/env bash
# 收工前复核（12-05 06:3x）：三枚 shapeKey 臂 + 各自母本在**产品困难档 ε** 下的逐局读数
#   ε 从 `bots.js DIFF_TIERS` 的 `lv:hard` 现读（`--prod=1`），剂量与考卷档同为 60 局/格 ⇒ 可直接与 tqueue/uqueue/vqueue 对表
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-env-coverage
node training/proto2/game-availability.mjs --quiet=1 --games=60 --prod=1 \
  --packs=scratch/arms/T1-DRR3E-RING-COND.bak,docs/artifacts/DR-R3E.bak,scratch/arms/U3-JNDR-RING-COND.bak,docs/artifacts/JN-DR.bak,scratch/arms/W1-RINGPPO-w64LIVE-COND.bak,docs/artifacts/RING-PPO-P2.bak \
  --out="$EV/final60-prod.tsv" --shapes-out="$EV/final60-prod-shapes.tsv" --win-out="$EV/final60-prod-shapewin.tsv" \
  >"$EV/final60-prod.log" 2>&1
echo "meas final60-prod rc=$? rows=$(($(wc -l <"$EV/final60-prod.tsv") - 1))  $(date +%H:%M)"
