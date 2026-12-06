#!/usr/bin/env bash
# night-a2-g4.sh —— 给 A 组补 G4/G5 那把尺（人席探针的七格里**没有**「珠爆发」，它是 G4 的第八格）
#   白班说 V2-ARMOR-P3 挂的是「G4[multi] 珠爆发 73.0%」（线 ≤60）⇒ 只看 probe-human-seat 读不到那条，必须走 gate-drafts。
#   同一把尺也顺便给 A1 两臂出 8 格剖面，好把"齐刷桌补的是哪一格"写成读数而不是形容词。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-a2g4.log
: >"$LOG"
for id in A1a-E3B-T0 A1b-E3B-T30 A2a-ARM3-T0 A2b-ARM3-T30 E3b-GEN-THEN-PFSP V2-ARMOR-P3; do
  P="scratch/arms/$id.bak"
  [ -f "$P" ] || { echo "[$(date +%H:%M)] 跳过 $id（无产物）" >>"$LOG"; continue; }
  timeout 1500 node tools/gate-drafts.mjs "$P" >"scratch/logs/G4-$id.log" 2>&1
  RC=$?
  echo "[$(date +%H:%M)] $id gate-drafts rc=$RC" >>"$LOG"
  grep -oE 'G[45]\[[^]]*\][^|]*' "scratch/logs/G4-$id.log" | head -14 >>"$LOG"
  echo "" >>"$LOG"
done
echo "[$(date +%H:%M)] G4 批跑完" >>"$LOG"
