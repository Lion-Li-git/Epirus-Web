#!/usr/bin/env bash
# night-k-c3-admit.sh —— 第二枚入池：C 组的 armor 原地升级件进 soft 带，顶掉 RGMNW64-SOFT-KIT
#   候选 scratch/arms/C-PFSP-A1-LES2-R9101.bak：PFSP-A1-LES2 注 armor 60 步 + 齐刷桌回血 6000 局
#   读数：2P 92.50% 最差 62.5%（过门）‖ Stage-1 键 armor:72/tank:6/firestorm:15 ‖ 天火闭环 98.8%（readable）
#         ‖ Stage-1 win 0.365（soft 带区间 0.33–0.51，均值 0.44；hard 均值 0.49）⇒ 放 soft
#   顶人：RGMNW64-SOFT-KIT（hid2=64 但只有一个目标键 mine:27；珠闭环只有 21.5% ⇒ 不是闭环包）
#   覆盖账（现算过）：armor 7→8 ‖ tank 9→10 ‖ firestorm 8→9 ‖ mine 6→5（仍 = 线）‖ N=26 不动 ‖ 13/13 不动
#                    ‖ 天火闭环 5→6 ‖ 珠闭环不变
#   ⚠ 与母本 PFSP-A1-LES2 的关系：它把母本的 laserEye 洗掉了（母本 laserEye:25 ⇒ 本枚 0）
#     ⇒ **不能顶母本**（会让 laserEye 从 5 掉到 4 跌破线），所以顶的是 RGMNW64-SOFT-KIT，母本留在池里。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ID=V2-ARMFS-P2
SRC=scratch/arms/C-PFSP-A1-LES2-R9101.bak
PACK=docs/artifacts/$ID.bak
EV=docs/research/evidence-2026-12-05-nightprep
LOG=scratch/logs/night-k.log
mkdir -p scratch/logs
NOTE='v2.2.18 入池（顶 RGMNW64-SOFT-KIT）：PFSP-A1-LES2 注 armor 60 步 + 齐刷桌 30% 回血 6000 局（--wastePen=0.12 --anchorKlW=0.06 --klCand=0.03 --pfspTeamFrac=0.3）。2P 92.50% 20/20（最差基准 62.5）‖ Stage-1 win 0.365（soft 带）‖ 键 armor:72 tank:6 firestorm:15 ‖ 天火闭环 98.8% ⇒ 池 天火闭环 5→6 ‖ armor 7→8 ‖ tank 9→10 ‖ 顶掉的 RGMNW64-SOFT-KIT 只有 mine 一个目标键且非闭环包（珠 21.5%）⇒ mine 6→5 仍达线 ‖ hid2=64 fam 29 ‖ ⚠ 本枚 laserEye=0（注入把它洗掉了），所以母本 PFSP-A1-LES2 必须留着撑 laserEye 5/5 ⇒ 这条线下一班要么把 laserEye 注回来要么别退母本'

step() { echo "[$(date +%H:%M)] $1" | tee -a "$LOG"; }

step "1/8 落盘 + git add -f"
cp "$SRC" "$PACK" && cp "$SRC.meta.json" "$PACK.meta.json" && git add -f "$PACK" "$PACK.meta.json"
RC=$?
echo "   rc=$RC ‖ $(node -e 'const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");console.log("wid="+widOf(f(process.argv[1],"utf8")))' "$PACK")" | tee -a "$LOG"
[ "$RC" -eq 0 ] || exit 2

step "2/8 两粒人席并入 canonical（锚 = 对齐后能逐格复现的 V2-COMBO5K-P2）"
node "$EV/seat-append.mjs" --id="$ID" --pack="$PACK" --seeds=90210,90211 --verify=V2-COMBO5K-P2 >scratch/logs/K-seat.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -E "✔ 复尺对账通过|⛔ 复尺对不上" scratch/logs/K-seat.log | tail -1 | cut -c1-120)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ 人席/验尺红 ⇒ 停，不动池" | tee -a "$LOG"; exit 2; }

step "3/8 上槽体检 promote --dry"
timeout 1800 node tools/promote-champion.mjs "$PACK" --dry --support=2 >scratch/logs/K-promote.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -oE '(自检通过|阻断条件[^|]{0,60})' scratch/logs/K-promote.log | tail -1 | cut -c1-90)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ 体检红 ⇒ 停，不动池" | tee -a "$LOG"; exit 2; }

step "4/8 measure-point 进图（fam 29 ‖ 父 PFSP-A1-LES2）"
node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$ID" --ver=2.0 --parent=PFSP-A1-LES2 --fam=29 --bake >scratch/logs/K-measure.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -oE '断言：[0-9]+ PASS ‖ [0-9]+ FAIL' scratch/logs/K-measure.log | tail -1)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ 进图/页内自检红 ⇒ 停（详见 scratch/logs/K-measure.log）" | tee -a "$LOG"; exit 2; }

step "5/8 pool-add 入表"
node tools/pool-add.mjs --id="$ID" --pack="$PACK" --tier=soft --run-promote --seat=pool-seat-90210.tsv,pool-seat-90211.tsv --note="$NOTE" >scratch/logs/K-pooladd.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ pool-add 红 ⇒ 停" | tee -a "$LOG"; exit 2; }

step "6/8 退役 RGMNW64-SOFT-KIT"
node tools/pool-add.mjs --retire=RGMNW64-SOFT-KIT >scratch/logs/K-retire.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ 退役红 ⇒ 池 27 枚，必须处理" | tee -a "$LOG"; exit 2; }

step "7/8 bundle + 在册 Stage-1 + 地图"
node tools/build-pool-bundle.mjs --split 2>&1 | tail -1 | tee -a "$LOG"
node tools/pool-skill-report.mjs --stage=1 --pack="$ID" --out=champion-map/data/skill-report >scratch/logs/K-s1.log 2>&1
RC=$?
echo "   Stage-1 rc=$RC ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' scratch/logs/K-s1.log | tail -1 | cut -c1-50)" | tee -a "$LOG"
node champion-map/rebuild-map.mjs --data=champion-map/data 2>&1 | grep -oE "断言：[0-9]+ PASS ‖ [0-9]+ FAIL" | tail -1 | tee -a "$LOG"

step "8/8 对账"
node tools/map-selfcheck.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/check-canonical-seat.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/pool-add.mjs --audit 2>&1 | tail -1 | cut -c1-240 | tee -a "$LOG"
node "$EV/coverage-whatif.mjs" 2>&1 | tail -14 | tee -a "$LOG"
node tools/audit-register-coverage.mjs 2>&1 | tail -2 | tee -a "$LOG"
echo "[$(date +%H:%M)] 第二枚链跑完" | tee -a "$LOG"
