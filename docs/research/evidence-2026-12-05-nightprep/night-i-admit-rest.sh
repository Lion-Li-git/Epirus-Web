#!/usr/bin/env bash
# night-i-admit-rest.sh —— 接 night-h 的第 2 步往后跑（第 1 步 measure-point 已完成，页面已重烘）
#   为什么值得再试一次：map 那条「漏画归零」判据的真值取决于**整张点云**，而加一枚 + 退一枚都会重算投影
#   （12-07 实测：单次 bake 改了 1134/1135 行，同一条重算跑两次逐字相同 ⇒ 确定性的重布局）。
#   现在池还差"顶人"这一步；退掉 TA-H1-S600 之后点云再挪一次，红可能自己消失，也可能仍在——都要用读数说话。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ID=V2-CAN-COMBO-PPO
PACK=docs/artifacts/$ID.bak
EV=docs/research/evidence-2026-12-05-nightprep
LOG=scratch/logs/night-i.log
mkdir -p scratch/logs
NOTE='v2.2.17 入池（顶 TA-H1-S600，一枚 hid2=24）：TFW64-COMBO 线 P45b-g2D2 → M2b 通用回血 → E3b PFSP 收尾 → 本班 A1b 续训 3600 局加 30% 齐刷桌（--pfspTeamFrac=0.3 ‖ wastePen=0.12 ‖ anchorKlW=0.06 ‖ seed 1261）。2P 97.63% 20/20（最差基准 72.5；起点 E3b 是 98.25 但人席 long 只枪压制 38.0 被白班否决）‖ 人席两批最大格 11.0（soft 带中位 12.0）‖ promote --dry 自检通过（五道地板 + G4/G5 + 行为门）‖ 六键 armor:81 tank:38 cannon:9 proto:87 transfer:48 taunt:54 ⇒ cannon 4→5，补掉 §155 最后一个硬缺口 ⇒ 顶人后仍 26 枚 13/13 ‖ hid2=64 fam 29 ‖ ⚠ cannon:9 是薄票（本班判线 ≥30 格才算练成，同 D-48 对 miniT:2 的处理），写成"炮可见"不是"炮练到家" ‖ ⚠ Arena B 留痕缺：14:03 规则对齐后 exam4n-arena-page 旧行让 arena-noise-floor 接线自证红，修复要全库重跑（见 CHANGELOG v2.2.17）'

step() { echo "[$(date +%H:%M)] $1" | tee -a "$LOG"; }

step "2/7 pool-add 入表"
node tools/pool-add.mjs --id="$ID" --pack="$PACK" --tier=soft --run-promote --seat=pool-seat-90210.tsv,pool-seat-90211.tsv --note="$NOTE" >scratch/logs/I-pooladd.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(tail -3 scratch/logs/I-pooladd.log | head -2 | tr '\n' ' ' | cut -c1-160)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ pool-add 红 ⇒ 停（尾行见 scratch/logs/I-pooladd.log）" | tee -a "$LOG"; exit 2; }

step "3/7 退役 TA-H1-S600"
node tools/pool-add.mjs --retire=TA-H1-S600 >scratch/logs/I-retire.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(tail -2 scratch/logs/I-retire.log | head -1 | cut -c1-160)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || { echo "   ⛔ 退役红 ⇒ 池现在 27 枚" | tee -a "$LOG"; exit 2; }

step "4/7 bundle 重烘"
node tools/build-pool-bundle.mjs --split 2>&1 | tail -2 | tee -a "$LOG"

step "5/7 新枚在册 Stage-1"
node tools/pool-skill-report.mjs --stage=1 --pack="$ID" --out=champion-map/data/skill-report >scratch/logs/I-s1.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' scratch/logs/I-s1.log | tail -1 | cut -c1-60)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || exit 2

step "6/7 地图重烘 + 门"
node champion-map/rebuild-map.mjs --data=champion-map/data 2>&1 | grep -oE "断言：[0-9]+ PASS ‖ [0-9]+ FAIL" | tail -1 | tee -a "$LOG"
node tools/map-selfcheck.mjs 2>&1 | tail -3 | cut -c1-200 | tee -a "$LOG"

step "7/7 对账 + 覆盖账"
node tools/check-canonical-seat.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/pool-add.mjs --audit 2>&1 | tail -1 | cut -c1-240 | tee -a "$LOG"
node "$EV/coverage-whatif.mjs" 2>&1 | tail -14 | tee -a "$LOG"
node tools/audit-register-coverage.mjs 2>&1 | tail -2 | tee -a "$LOG"
node training/knobs.mjs --check 2>&1 | tail -1 | tee -a "$LOG"
echo "[$(date +%H:%M)] 写链跑完" | tee -a "$LOG"
