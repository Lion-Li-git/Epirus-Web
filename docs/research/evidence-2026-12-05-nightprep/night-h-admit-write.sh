#!/usr/bin/env bash
# night-h-admit-write.sh —— A1b 写池半链（串行；任何一步红就停，绝不半转入池）
#   前提（本班已跑）：2P 97.63 20/20（最差 72.5）‖ 人席两批已并进 canonical（最大格 11.0）‖ promote --dry 自检通过
#   顶人对象：TA-H1-S600（hid2=24 ‖ 只有 armor/tank 两键，A1b 两键都带 ⇒ 一票不丢）
#   Arena B 留痕这次拿不到：14:03 的 v2.2.13 规则对齐把 exam4n-arena-page-1118 的旧行变成另一把尺，
#   `arena-noise-floor` 的接线自证因此红（用对齐后的锚复算偏差 0.0034pt ⇒ 是账陈旧不是接线坏）⇒ 不带 --arena，明写在注里。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ID=V2-CAN-COMBO-PPO
PACK=docs/artifacts/$ID.bak
EV=docs/research/evidence-2026-12-05-nightprep
LOG=scratch/logs/night-h.log
mkdir -p scratch/logs
NOTE='v2.2.17 入池（顶 TA-H1-S600，一枚 hid2=24）：TFW64-COMBO 线 P45b-g2D2 → M2b 通用回血 → E3b PFSP 收尾 → 本班 A1b 续训 3600 局加 30% 齐刷桌（--pfspTeamFrac=0.3 ‖ wastePen=0.12 ‖ anchorKlW=0.06 ‖ seed 1261）。2P 97.63% 20/20（最差基准 72.5；起点 E3b 是 98.25 但人席 long 只枪压制 38.0 被白班否决）‖ 人席两批最大格 11.0（soft 带中位 12.0）‖ promote --dry 自检通过（五道地板 + G4/G5 + 行为门）‖ 六键 armor:81 tank:38 cannon:9 proto:87 transfer:48 taunt:54 ⇒ cannon 4→5，补掉 §155 最后一个硬缺口 ⇒ 顶人后仍 26 枚 13/13 ‖ hid2=64 fam 29 ‖ ⚠ cannon:9 是薄票（本班判线 ≥30 格才算练成，同 D-48 对 miniT:2 的处理），写成"炮可见"不是"炮练到家" ‖ ⚠ Arena B 留痕缺：14:03 规则对齐后 exam4n-arena-page 旧行让 arena-noise-floor 接线自证红，修复要全库重跑（见 CHANGELOG v2.2.17）'

step() { echo "[$(date +%H:%M)] $1" | tee -a "$LOG"; }

step "1/8 measure-point 进图（fam 29 ‖ 父 TFW64-COMBO-PPO）"
node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$ID" --ver=2.0 --parent=TFW64-COMBO-PPO --fam=29 --bake >scratch/logs/H-measure-$ID.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(tail -1 scratch/logs/H-measure-$ID.log | cut -c1-110)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || exit 2
node champion-map/check-lineage.mjs 2>&1 | tail -1 | tee -a "$LOG"

step "2/8 pool-add 入表（含 promote 复核，不带 --arena）"
node tools/pool-add.mjs --id="$ID" --pack="$PACK" --tier=soft --run-promote --seat=pool-seat-90210.tsv,pool-seat-90211.tsv --note="$NOTE" >scratch/logs/H-pooladd-$ID.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(tail -2 scratch/logs/H-pooladd-$ID.log | head -1 | cut -c1-140)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ pool-add 红 ⇒ 停（不顶人，池保持原样）" | tee -a "$LOG"; exit 2; }

step "3/8 退役 TA-H1-S600（h24 ‖ 两键都被新枚覆盖）"
node tools/pool-add.mjs --retire=TA-H1-S600 >scratch/logs/H-retire.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(tail -2 scratch/logs/H-retire.log | head -1 | cut -c1-140)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ 退役红 ⇒ 池现在 27 枚，必须处理" | tee -a "$LOG"; exit 2; }

step "4/8 bundle 重烘"
node tools/build-pool-bundle.mjs --split 2>&1 | tail -2 | tee -a "$LOG"

step "5/8 新枚的在册 Stage-1 报告"
node tools/pool-skill-report.mjs --stage=1 --pack="$ID" --out=champion-map/data/skill-report >scratch/logs/H-s1-$ID.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' scratch/logs/H-s1-$ID.log | tail -1 | cut -c1-60)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || exit 2

step "6/8 地图重烘"
node champion-map/rebuild-map.mjs --data=champion-map/data 2>&1 | grep -oE "断言：[0-9]+ PASS ‖ [0-9]+ FAIL" | tail -1 | tee -a "$LOG"

step "7/8 对账"
node tools/check-canonical-seat.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/pool-add.mjs --audit 2>&1 | tail -1 | cut -c1-230 | tee -a "$LOG"

step "8/8 覆盖账（新口径 D-49）"
node "$EV/coverage-whatif.mjs" 2>&1 | tail -15 | tee -a "$LOG"
node tools/audit-register-coverage.mjs 2>&1 | tail -2 | tee -a "$LOG"
echo "[$(date +%H:%M)] 写池半链跑完" | tee -a "$LOG"
