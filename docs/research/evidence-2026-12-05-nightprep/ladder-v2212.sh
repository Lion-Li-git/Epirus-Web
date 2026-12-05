#!/usr/bin/env bash
# ladder-v2212.sh —— v2.2.12 出厂前的难度阶梯复测（P18AW64-MINI-PPO 纯加入，N 40→41 ⇒ roster 哈希变，声称过期）
# 与 scratch/logs/ladder-v229.log 同一套命令（AGENTS：改这张账的唯一合法方式 = 重跑 + 同步 sigOf）。
set -u
cd /d/code/Epirus-Web || exit 3
OUT=scratch/logs/ladder-v2212.log
: > "$OUT"
echo "[$(date +%H:%M)] multi" >> "$OUT"
node tools/probe-diff-ladder.mjs --pool=1 --pairs=1 --games=1500 --mode=multi >> "$OUT" 2>&1
echo "[$(date +%H:%M)] long" >> "$OUT"
node tools/probe-diff-ladder.mjs --pool=1 --pairs=1 --games=1500 --mode=long >> "$OUT" 2>&1
for s in 77000 77001 77002 77003 77004 77005 77006 77007; do
  echo "-- 2p seed=$s" >> "$OUT"
  node tools/probe-diff-ladder.mjs --pool=1 --pairs=1 --games=1000 --mode=multi --pack=2p --n=2 --seed=$s >> "$OUT" 2>&1
done
echo "[$(date +%H:%M)] 阶梯复测收工" >> "$OUT"
node docs/research/evidence-2026-12-05-nightprep/newsig.mjs >> "$OUT" 2>&1
tail -5 "$OUT"
