#!/usr/bin/env bash
# night-m-third-admit.sh —— 第三枚入池：V2-MINE-CLEAN 的 armor 原地升级件（顶掉母本自己，放 hard）
#   候选 scratch/arms/L-V2-MINE-CLEAN-R9202.bak（另一粒 R9201 也过门 ⇒ 两粒独立 seed 同向，不是单粒运气）
#   读数：2P 97.75% 20/20（最差基准 62.5）‖ 键 armor:79/tank:20/cannon:2/proto:5/mine:38 ‖ Stage-1 win 0.4417
#   顶人对象：母本 V2-MINE-CLEAN（hard ‖ 只有 mine:10 一个目标键 ‖ charge 6.9% ⇒ 本来就不是闭环包，退掉不丢闭环票）
#   ⇒ 原地升级：mine 一票由新枚自己接住（38 > 10），armor +1、tank +1、proto +1，N 与 13/13 都不动
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ID=V2-MINE-ARM-PPO
SRC=scratch/arms/L-V2-MINE-CLEAN-R9202.bak
PACK=docs/artifacts/$ID.bak
EV=docs/research/evidence-2026-12-05-nightprep
LOG=scratch/logs/night-m.log
mkdir -p scratch/logs
NOTE='v2.2.18 入池（原地升级，顶掉母本 V2-MINE-CLEAN，hard 带）：V2-MINE-CLEAN 注 armor 60 步 + 齐刷桌 30% 回血 6000 局（--wastePen=0.12 --anchorKlW=0.06 --klCand=0.03 --pfspTeamFrac=0.3 ‖ seed 9202；另一粒 9201 同配方也过门 97.13/最差 65.0 ⇒ 两粒独立 seed 同向）。2P 97.75% 20/20（最差基准 62.5）‖ 键 armor:79 tank:20 cannon:2 proto:5 mine:38 ‖ Stage-1 win 0.4417（hard 带区间 0.40–0.63，带均值 0.491→0.485）‖ 顶掉的母本只有 mine:10 一个目标键且 charge 6.9% 非闭环包 ⇒ 闭环票一格不丢、mine 由本枚 38 格接住 ‖ armor 8→9 ‖ tank 10→11 ‖ proto 11→12 ‖ N=26 不动 ‖ 13/13 不动 ‖ hid2=64 fam 29 ‖ ⚠ cannon:2 是薄票，不计入 cannon 达标依据（达标靠 PFSP-C1-CANMINE/PG-CN/TK-FIELD-H2/PGW64-FIRE-C3/V2-CAN-COMBO 那五枚）'

step() { echo "[$(date +%H:%M)] $1" | tee -a "$LOG"; }

step "1/8 落盘 + git add -f"
cp "$SRC" "$PACK" && cp "$SRC.meta.json" "$PACK.meta.json" && git add -f "$PACK" "$PACK.meta.json"
RC=$?
echo "   rc=$RC ‖ $(node -e 'const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");console.log("wid="+widOf(f(process.argv[1],"utf8")))' "$PACK")" | tee -a "$LOG"
[ "$RC" -eq 0 ] || exit 2

step "2/8 两粒人席并入 canonical（锚 = 对齐后逐格复现的 V2-COMBO5K-P2）"
node "$EV/seat-append.mjs" --id="$ID" --pack="$PACK" --seeds=90210,90211 --verify=V2-COMBO5K-P2 >scratch/logs/M-seat.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -E '✔ 复尺对账通过|⛔ 复尺对不上' scratch/logs/M-seat.log | tail -1 | cut -c1-110)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ 人席/验尺红 ⇒ 停，不动池" | tee -a "$LOG"; exit 2; }
node -e 'const{readFileSync:f}=require("fs");const t=f("champion-map/pool-seat-90210.tsv","utf8").replace(/\r/g,"").split("\n");const h=t[0].split("\t");for(const l of t.slice(1)){const c=l.split("\t");if(c[0]===process.argv[1])console.log("   人席 "+c[2]+" 最大格 "+c[13]+"（"+c[14]+"）");}' "$ID" | tee -a "$LOG"

step "3/8 上槽体检 promote --dry"
timeout 1800 node tools/promote-champion.mjs "$PACK" --dry --support=2 >scratch/logs/M-promote.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -oE '(自检通过|阻断条件[^|]{0,60})' scratch/logs/M-promote.log | tail -1 | cut -c1-90)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ 体检红 ⇒ 停，不动池" | tee -a "$LOG"; exit 2; }

step "4/8 measure-point 进图（fam 29 ‖ 父 V2-MINE-CLEAN）"
node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$ID" --ver=2.0 --parent=V2-MINE-CLEAN --fam=29 --bake >scratch/logs/M-measure.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -oE '断言：[0-9]+ PASS ‖ [0-9]+ FAIL' scratch/logs/M-measure.log | tail -1)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ 进图/页内自检红 ⇒ 停（见 scratch/logs/M-measure.log）" | tee -a "$LOG"; exit 2; }

step "5/8 pool-add 入表（hard）"
node tools/pool-add.mjs --id="$ID" --pack="$PACK" --tier=hard --run-promote --seat=pool-seat-90210.tsv,pool-seat-90211.tsv --note="$NOTE" >scratch/logs/M-pooladd.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ pool-add 红 ⇒ 停" | tee -a "$LOG"; exit 2; }

step "6/8 退役母本 V2-MINE-CLEAN"
node tools/pool-add.mjs --retire=V2-MINE-CLEAN >scratch/logs/M-retire.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ 退役红 ⇒ 池 27 枚" | tee -a "$LOG"; exit 2; }

step "7/8 bundle + 在册 Stage-1 + 地图"
node tools/build-pool-bundle.mjs --split 2>&1 | tail -1 | tee -a "$LOG"
node tools/pool-skill-report.mjs --stage=1 --pack="$ID" --out=champion-map/data/skill-report >scratch/logs/M-s1.log 2>&1
echo "   Stage-1 rc=$? ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' scratch/logs/M-s1.log | tail -1 | cut -c1-50)" | tee -a "$LOG"
node champion-map/rebuild-map.mjs --data=champion-map/data 2>&1 | grep -oE "断言：[0-9]+ PASS ‖ [0-9]+ FAIL" | tail -1 | tee -a "$LOG"

step "8/8 对账"
node tools/map-selfcheck.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/check-canonical-seat.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/pool-add.mjs --audit 2>&1 | tail -1 | cut -c1-240 | tee -a "$LOG"
node "$EV/coverage-whatif.mjs" 2>&1 | tail -14 | tee -a "$LOG"
node tools/audit-register-coverage.mjs 2>&1 | tail -2 | tee -a "$LOG"
echo "[$(date +%H:%M)] 第三枚链跑完" | tee -a "$LOG"
