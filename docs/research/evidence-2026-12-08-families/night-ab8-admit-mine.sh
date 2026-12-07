#!/usr/bin/env bash
# night-ab8-admit-mine.sh —— 入池 `V2-EC3A-MINE-PPO`（顶母本 V2-ECO3-ARM-PPO，soft 带）
#   候选来历：V2-ECO3-ARM-PPO 注 mine 60 步（**本夜新通的配方**：--teacher2=pack:<地雷载体> --teacher2keys=mine
#     --rareOnly=mine --rareFrac=0.85 ‖ 桌形含 5 人局 ⇒ 地雷标签 1500 个；此前两种配方都是 0 个，见 FINDING §二）
#     → 一剂通用回血 6000 局（seed 9422）⇒ **2P 98.25%（最差基准 82.50）过门=是**。
#   账面（coverage-whatif --swap 现算，末两行一起抄）：
#     **mine 5→6 ‖ miniT 5→6**（同一枚买掉两条零余量线，另 transfer 8→9 ‖ taunt 11→12）‖ 倒退键数 = 0
#     ‖ 闭环枚数：珠≥50% 7 → 7（Δ0）‖ 天火≥75% 6 → 6（Δ0）⇒ 闭环不倒退（母本与孩子都无票：珠 29% 不过线、天火 uses4）
#   血统/重复账：孩子对母本 JSD **0.0110**（近重复档）⇒ 只允许以"原地升级顶母本"的形式入，净重复数不增（12-08 FINDING §五 第 1 条）
#   ⚠ 薄票如实写：mine:8 ‖ miniT:1（本班判线 ≥30 格才算练到家，同 D-48 对 miniT:2 的处理）⇒ 写成"可见/接住一票"，不写"练到家"
#   不触发全池重扫：V2-ECO3-ARM-PPO 不在夹具窗口（窗口 = hard 前四 + soft 首枚 COMBO2P-TRANS-PPO）
#   链条按 D-38 / AGENTS §20 走完整链，任何一步红就停（不许拆半截靠门红当探测器）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ID=V2-EC3A-MINE-PPO
SRC=scratch/arms/AB4-EC3A-MINE-R.bak
PACK=docs/artifacts/$ID.bak
EV=docs/research/evidence-2026-12-05-nightprep
LOG=scratch/logs/night-ab8.log
mkdir -p scratch/logs
NOTE='v2.2.28 入池（原地升级顶母本 V2-ECO3-ARM-PPO，soft 带）：注 mine 60 步（新配方 --teacher2=pack:V2-CMINE-CLEAN4 + --teacher2keys=mine + --rareOnly=mine --rareFrac=0.85 ‖ 5 人桌形 ⇒ 地雷标签 1500 个，此前两种配方各 0 个）+ 一剂通用回血 6000 局（seed 9422）⇒ 2P 98.25%（最差基准 82.5）‖ win 0.4775 ‖ 并集 26/30。键 mine:8 miniT:1 cannon:2 transfer:2 taunt:3 armor:38 tank:52 ⇒ **同一枚买掉两条零余量线：mine 5→6 ‖ miniT 5→6**（另 transfer 8→9 ‖ taunt 11→12）‖ 倒退键数 0 ‖ 闭环不倒退（珠 7→7 ‖ 天火 6→6，母本与孩子都无票）。⚠ mine:8 / miniT:1 是薄票（判线 ≥30 格才算练到家，同 D-48），写成"接住一票"不是"练到家"。⚠ 孩子对母本 JSD 0.0110 = 近重复档 ⇒ 只以顶母本形式入，净重复数不增（12-08 FINDING §五）。hid2=64 ‖ fam 29。'

step() { echo "[$(date +%H:%M)] $1" | tee -a "$LOG"; }
bad() { echo "   ⛔ $1 ⇒ 停，不动池" | tee -a "$LOG"; exit 2; }

step "0/8 覆盖账预演（what-if，含末两行闭环账）"
CAND_REPORT="scratch/skill-report/AB4-EC3A-MINE-R.json"
[ -f "$CAND_REPORT" ] || bad "找不到候选 Stage-1 报告 $CAND_REPORT"
node "$EV/coverage-whatif.mjs" --swap="V2-ECO3-ARM-PPO:$CAND_REPORT" 2>&1 | tail -16 | tee -a "$LOG"
node "$EV/coverage-whatif.mjs" --swap="V2-ECO3-ARM-PPO:$CAND_REPORT" 2>&1 | grep -q "倒退键数 = 0" || bad "覆盖账有倒退"

step "1/8 落盘 + git add -f"
cp "$SRC" "$PACK" && cp "$SRC.meta.json" "$PACK.meta.json" && git add -f "$PACK" "$PACK.meta.json" || bad "落盘失败"
echo "   $(node -e 'const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");console.log("wid="+widOf(f(process.argv[1],"utf8")))' "$PACK")" | tee -a "$LOG"

step "2/8 人席两批补行（90210/90211，--verify 拿一枚在册件自证工具没动别人）"
node "$EV/seat-append.mjs" --id="$ID" --pack="$PACK" --seeds=90210,90211 --verify=V2-CAN-COMBO-PPO >scratch/logs/AB8-seat.log 2>&1
RC=$?
[ $RC -eq 0 ] || bad "seat-append rc=$RC ‖ $(tail -2 scratch/logs/AB8-seat.log | head -1 | cut -c1-140)"
echo "   seat-append rc=0 ‖ $(tail -1 scratch/logs/AB8-seat.log | cut -c1-140)" | tee -a "$LOG"

step "3/8 promote --dry（五道地板 + G4/G5 + 行为门）"
node tools/promote-champion.mjs "$PACK" --dry --support=2 >scratch/logs/AB8-promote.log 2>&1
RC=$?
[ $RC -eq 0 ] || bad "promote --dry rc=$RC ‖ $(grep -E '⛔|不合格' scratch/logs/AB8-promote.log | tail -2 | tr '\n' ' ' | cut -c1-160)"
echo "   promote --dry rc=0 ‖ $(grep -oE '过门 = [是否]|通过率 [0-9.]+%' scratch/logs/AB8-promote.log | tail -2 | tr '\n' ' ')" | tee -a "$LOG"

step "4/8 measure-point --bake（图节点，fam=29 与母本同一条方法线）"
node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$ID" --ver=2.0 --parent=V2-ECO3-ARM-PPO --fam=29 --bake >scratch/logs/AB8-measure.log 2>&1
RC=$?
[ $RC -eq 0 ] || bad "measure-point rc=$RC ‖ $(tail -2 scratch/logs/AB8-measure.log | head -1 | cut -c1-150)"
echo "   measure-point rc=0 ‖ $(tail -1 scratch/logs/AB8-measure.log | cut -c1-150)" | tee -a "$LOG"

step "5/8 pool-add（带 --run-promote 与人席两批）"
node tools/pool-add.mjs --id="$ID" --pack="$PACK" --tier=soft --run-promote --seat=pool-seat-90210.tsv,pool-seat-90211.tsv --note="$NOTE" >scratch/logs/AB8-pooladd.log 2>&1
RC=$?
[ $RC -eq 0 ] || bad "pool-add rc=$RC ‖ $(tail -1 scratch/logs/AB8-pooladd.log | cut -c1-140)"
echo "   pool-add rc=0 ‖ $(tail -1 scratch/logs/AB8-pooladd.log | cut -c1-150)" | tee -a "$LOG"

step "6/8 退役母本 V2-ECO3-ARM-PPO（原地升级：孩子接住它的键与那一票不丢）"
node tools/pool-add.mjs --retire=V2-ECO3-ARM-PPO >scratch/logs/AB8-retire.log 2>&1
RC=$?
[ $RC -eq 0 ] || bad "退役红 ⇒ 池 27 枚，必须处理 ‖ $(tail -1 scratch/logs/AB8-retire.log | cut -c1-140)"
echo "   retire rc=0 ‖ $(tail -1 scratch/logs/AB8-retire.log | cut -c1-150)" | tee -a "$LOG"

step "7/8 bundle + 在册 Stage-1 + 重烘地图"
node tools/build-pool-bundle.mjs --split >scratch/logs/AB8-bundle.log 2>&1
RC=$?
[ $RC -eq 0 ] || bad "bundle 崩 ⇒ 重跑前先看日志，别当已写好 ‖ $(tail -1 scratch/logs/AB8-bundle.log | cut -c1-140)"
node tools/pool-skill-report.mjs --stage=1 --pack="$ID" --out=champion-map/data/skill-report >scratch/logs/AB8-s1.log 2>&1
echo "   在册 Stage-1 rc=$? ‖ $(grep -oE 'stage1 并集 [0-9]+/30[^‖]*' scratch/logs/AB8-s1.log | tail -1 | cut -c1-120)" | tee -a "$LOG"
node champion-map/rebuild-map.mjs --data=champion-map/data >scratch/logs/AB8-map.log 2>&1
echo "   rebuild-map rc=$? ‖ $(tail -1 scratch/logs/AB8-map.log | cut -c1-120)" | tee -a "$LOG"

step "8/8 对账"
node tools/map-selfcheck.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/check-canonical-seat.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/pool-add.mjs --audit 2>&1 | tail -1 | cut -c1-260 | tee -a "$LOG"
echo "[$(date +%H:%M)] 六环走完 ⇒ 剩下的是阶梯复测与 sig 刷新（另开脚本），别把这段当已收工" | tee -a "$LOG"
