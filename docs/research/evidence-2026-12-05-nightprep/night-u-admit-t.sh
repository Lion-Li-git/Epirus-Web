#!/usr/bin/env bash
# night-u-admit-t.sh —— 第五枚入池（只在 T 组过门后才跑）：`T-CANMINE-D2-9401` **顶 MT-TAC-B2K**（不是顶母本）
#   候选来历：`C-PFSP-C1-CANMINE-R9101`（注 armor 60 步 + 一剂回血）六键齐全却死在**一格** `reflectmix 0.0%`
#     ⇒ 按在册结论「注入后的正解是第二剂通用回血」补一剂 6000 局（seed 9401）⇒ **2P 97.88 / 最差基准 60.0 / 过门=是**。
#   顶谁（两本账现算，`coverage-whatif --swap` 两个目标都跑过）：
#     顶母本 `PFSP-C1-CANMINE`：armor 10→11 ‖ tank 12→13 ‖ **但母本是天火闭环载体 ⇒ 天火 6→5**（把本班刚赚的那票还回去）
#     顶 `MT-TAC-B2K`（soft ‖ **hid2=24** ‖ 唯一键 miniT:4）：armor 10→11 ‖ **tank 12→13 = 半池达标** ‖ cannon 7→8 ‖ mine 5→6
#       ‖ **闭环不倒退（珠 8→9 ‖ 天火 6→6）** ‖ h24 3→2 ‖ miniT 由新枚 miniT:2 接住仍 = 线
#     ⇒ 选后者：**跨一家顶人，账面严格更好**（这是"顶谁要按键账+闭环账现算"的第三个实例）。
#   不触发全池重扫：`MT-TAC-B2K` 与 `PFSP-C1-CANMINE` 都不在夹具窗口（窗口 = hard 前四 + soft 首枚 `COMBO2P-TRANS-PPO`）⇒ 夹具一夜不漂。
#   链条顺序按 D-38/AGENTS §20 走完整链，任何一步红就停（不许拆半截靠门红当探测器）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ID=${ID:-V2-CMINE-ARM6-PPO}
SRC=${SRC:-scratch/arms/T-CANMINE-D2-9401.bak}
PACK=docs/artifacts/$ID.bak
EV=docs/research/evidence-2026-12-05-nightprep
LOG=scratch/logs/night-u.log
mkdir -p scratch/logs
NOTE='v2.2.20 入池（顶 MT-TAC-B2K ‖ 不顶母本）：PFSP-C1-CANMINE 注 armor 60 步 + 一剂回血（2P 死 reflectmix 0.0）+ **第二剂通用回血 6000 局** ⇒ 2P 97.88% 20/20（最差基准 60.0）。键 cannon:95 miniT:2 mine:14 armor:32 tank:8 ‖ win 0.395（soft 带）‖ 覆盖账 armor 10→11（缺口 3→2）‖ **tank 12→13 = §155 半池方向达标** ‖ cannon 7→8 ‖ mine 5→6 ‖ **闭环不倒退：珠 8→9 ‖ 天火 6→6** ‖ hid2=24 旧件 3→2 ‖ ⚠ 顶 MT-TAC-B2K 而不是母本：母本 PFSP-C1-CANMINE 是天火闭环载体（退它 6→5），而 h24 的 MT-TAC-B2K 只有 miniT:4 一票且新枚 miniT:2 接得住 ⇒ 跨家顶人反而账面更好'

step() { echo "[$(date +%H:%M)] $1" | tee -a "$LOG"; }
bad() { echo "   ⛔ $1 ⇒ 停，不动池" | tee -a "$LOG"; exit 2; }

step "0/8 覆盖账预演（换包 what-if，先算清"退了会不会跌破线"）"
CAND_REPORT="scratch/skill-report/$(basename "$SRC" .bak).json"
[ -f "$CAND_REPORT" ] || bad "找不到候选的 Stage-1 报告 $CAND_REPORT ⇒ 先跑 pool-skill-report，别裸进池"
node "$EV/coverage-whatif.mjs" --swap="PFSP-C1-CANMINE:$CAND_REPORT" 2>&1 | tail -16 | tee -a "$LOG"

step "1/8 落盘 + git add -f"
cp "$SRC" "$PACK" && cp "$SRC.meta.json" "$PACK.meta.json" && git add -f "$PACK" "$PACK.meta.json" || bad "落盘失败"
echo "   $(node -e 'const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");console.log("wid="+widOf(f(process.argv[1],"utf8")))' "$PACK")" | tee -a "$LOG"

step "2/8 两粒人席并入 canonical（锚 = V2-COMBO5K-P2）"
node "$EV/seat-append.mjs" --id="$ID" --pack="$PACK" --seeds=90210,90211 --verify=V2-COMBO5K-P2 >scratch/logs/U-seat.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -E "✔ 复尺对账通过|⛔ 复尺对不上" scratch/logs/U-seat.log | tail -1 | cut -c1-110)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "人席/复尺红"

step "3/8 上槽体检 promote --dry"
node tools/promote-champion.mjs "$PACK" --dry --support=2 >scratch/logs/U-promote.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -oE '(自检通过|阻断[^|]{0,60})' scratch/logs/U-promote.log | tail -1 | cut -c1-90)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "体检红（G4/G5/行为门详见 scratch/logs/U-promote.log）"

step "4/8 measure-point 进图（fam 29 ‖ 父 = 母本 PFSP-C1-CANMINE）"
node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$ID" --ver=2.0 --parent=PFSP-C1-CANMINE --fam=29 --bake >scratch/logs/U-measure.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -oE '断言：[0-9]+ PASS ‖ [0-9]+ FAIL' scratch/logs/U-measure.log | tail -1)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "进图/页内自检红"

step "5/8 pool-add 入表"
node tools/pool-add.mjs --id="$ID" --pack="$PACK" --tier=soft --run-promote --seat=pool-seat-90210.tsv,pool-seat-90211.tsv --note="$NOTE" >scratch/logs/U-pooladd.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "pool-add 红（尾行 $(tail -1 scratch/logs/U-pooladd.log | cut -c1-110)）"

step "6/8 退役 MT-TAC-B2K（**不顶母本**——见头部理由）"
node tools/pool-add.mjs --retire=MT-TAC-B2K >scratch/logs/U-retire.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "退役红 ⇒ 池 27 枚，必须处理"

step "7/8 bundle + 在册 Stage-1 + 地图"
node tools/build-pool-bundle.mjs --split >scratch/logs/U-bundle.log 2>&1
RC=$?
echo "   bundle rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "bundle 崩 ⇒ 重跑前先看日志，别当已写好"
node tools/pool-skill-report.mjs --stage=1 --pack="$ID" --out=champion-map/data/skill-report >scratch/logs/U-s1.log 2>&1
echo "   Stage-1 rc=$? ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' scratch/logs/U-s1.log | tail -1 | cut -c1-46)" | tee -a "$LOG"
node champion-map/rebuild-map.mjs --data=champion-map/data >scratch/logs/U-map.log 2>&1
echo "   rebuild ‖ $(grep -oE '断言：[0-9]+ PASS ‖ [0-9]+ FAIL' scratch/logs/U-map.log | tail -1)" | tee -a "$LOG"

step "8/8 对账"
node tools/map-selfcheck.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/check-canonical-seat.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/pool-add.mjs --audit 2>&1 | tail -1 | cut -c1-260 | tee -a "$LOG"
node "$EV/coverage-whatif.mjs" 2>&1 | tail -14 | tee -a "$LOG"
node "$EV/night-o-roster.mjs" 2>&1 | tail -3 | tee -a "$LOG"
node tools/audit-register-coverage.mjs 2>&1 | tail -2 | tee -a "$LOG"
echo "[$(date +%H:%M)] 第五枚链跑完 ⇒ 阶梯第五批（sig 已过期）" | tee -a "$LOG"
