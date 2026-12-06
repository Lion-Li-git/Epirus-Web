#!/usr/bin/env bash
# night-d-admit-measure.sh —— A1b（六键含炮）入池前的**测量半链**：只做判定，不动池表
#   为什么选它：唯一同时满足 ①2P 过门（97.63，最差 72.5）②人席最大格 10.5%（起点 E3b 是 38.0 被否）
#   ③带 cannon:9（全池第 5 枚炮载体 ⇒ §155 10/10）④还带 armor/tank/proto/transfer/taunt
#   ⑤顶掉 TA-H1-S600（h24，只带 armor/tank ⇒ 一票不丢）⇒ N 不变、13/13 不变、h24 5→4。
#   链序按 AGENTS §20：promote --dry → measure-point --bake → pool-add → gate；本脚本只跑到"读数齐"为止。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ID=V2-CAN-COMBO-PPO
SRC=scratch/arms/A1b-E3B-T30.bak
PACK=docs/artifacts/$ID.bak
EV=docs/research/evidence-2026-12-05-nightprep
LOG=scratch/logs/night-d.log
mkdir -p scratch/logs

echo "[$(date +%H:%M)] 1/4 落盘 docs/artifacts + git add -f" | tee -a "$LOG"
cp "$SRC" "$PACK" && cp "$SRC.meta.json" "$PACK.meta.json" && git add -f "$PACK" "$PACK.meta.json"
RC=$?
echo "[$(date +%H:%M)]   拷贝/入库 rc=$RC ‖ $(node -e 'const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");console.log("wid="+widOf(f(process.argv[1],"utf8")))' "$PACK")" | tee -a "$LOG"
[ "$RC" -eq 0 ] || exit 2

echo "[$(date +%H:%M)] 2/4 两粒人席并入 canonical（先拿在册枚验尺）" | tee -a "$LOG"
node "$EV/seat-append.mjs" --id="$ID" --pack="$PACK" --seeds=90210,90211 --verify=COMBO5K-MULTI-PPO >"scratch/logs/D-seat-$ID.log" 2>&1
RC=$?
echo "[$(date +%H:%M)]   seat-append rc=$RC ‖ $(tail -2 "scratch/logs/D-seat-$ID.log" | head -1 | cut -c1-110)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "[$(date +%H:%M)]   ⛔ 人席并入失败或尺子漂了 ⇒ 停，不进池" | tee -a "$LOG"; exit 2; }

echo "[$(date +%H:%M)] 3/4 Arena 六粒噪声地板" | tee -a "$LOG"
node tools/arena-noise-floor.mjs --pack="$PACK" >"scratch/logs/D-arena-$ID.log" 2>&1
RC=$?
echo "[$(date +%H:%M)]   arena rc=$RC ‖ $(grep -oE '均值 [+-][0-9.]+pt[^‖]*' "scratch/logs/D-arena-$ID.log" | tail -1)" | tee -a "$LOG"

echo "[$(date +%H:%M)] 4/4 上槽体检 promote-champion --dry" | tee -a "$LOG"
timeout 1800 node tools/promote-champion.mjs "$PACK" --dry --support=2 >"scratch/logs/D-promote-$ID.log" 2>&1
RC=$?
echo "[$(date +%H:%M)]   promote --dry rc=$RC" | tee -a "$LOG"
grep -oE '(阻断|体检)[^|]{0,120}' "scratch/logs/D-promote-$ID.log" | tail -4 | sed 's/^/     /' | tee -a "$LOG"
tail -6 "scratch/logs/D-promote-$ID.log" | cut -c1-150 | sed 's/^/     /' | tee -a "$LOG"
echo "[$(date +%H:%M)] 测量半链跑完 ⇒ 人工判读后再进池" | tee -a "$LOG"
