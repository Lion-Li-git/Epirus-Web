#!/usr/bin/env bash
# night-r-admit-a306.sh —— 第四枚入池：A3-06（E3b 线 ‖ --pfspTeamFrac=0.6 ‖ 未注入）顶掉 DG-PG2-SOFT-A3
#   为什么是它：今晚已入的三枚都是 armor 注入件，而 A3-06 是 A3 剂量腿里最好的一粒——
#     2P 97.88%（最差基准 77.5，过门=是）‖ 人席最大格 11.0（soft 带中位 12.0）‖ Stage-1 win 0.4717（soft 带 0.33–0.51）
#     ‖ 六键 cannon:12 proto:88 transfer:44 taunt:49 armor:77 tank:29 ‖ promote --dry 自检通过（scratch/logs/o-a306-promote.log，03:19）
#   为什么顶 DG-PG2-SOFT-A3：它是 soft 带最弱的一格之一（h24 ‖ 唯一目标键 firestorm:1 薄票 ‖ win 0.4367）
#     ⇒ 覆盖账（现算，见 night-o-roster.mjs）：armor 9→10 ‖ tank 11→12 ‖ firestorm 9→8（仍 ≥ 线 5）
#       ‖ cannon/proto/taunt/transfer 因为新枚自己就带而不掉 ‖ miniT 5 ‖ mine 5 ‖ laserEye 5 一格不动
#       ‖ N=26 不动 ‖ 13/13 不动 ‖ **h24 债务 4→3**
#   为什么进 soft 而不是 hard：win 0.4717 落在 soft 带区间上沿（soft 最大 0.5075），hard 带均值 0.49 ⇒ 放 soft 不抬带界。
#   ⚠ 三条如实标注：① 它与现役 `V2-CAN-COMBO-PPO` **同线同 seed 只差剂量**（E3b ‖ seed 1261 ‖ frac 0.6 vs 0.3）⇒ 是"同线双枚"，风格多样性不增；
#     ② 反退化尺 long 单卡占比 **60.7%**（阈值 60%，该腿今天只记录不阻断）——比现役 `V2-CAN-COMBO-PPO` 的 70.9% 好，但已在提案中的 M6 阻断线下沿；
#     ③ 珠经济未闭环（花珠率 0.0%、浪费率 100%）⇒ 它不加"珠闭环"那一票。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ID=V2-E3B-F60-PPO
SRC=scratch/arms/A3-06.bak
PACK=docs/artifacts/$ID.bak
EV=docs/research/evidence-2026-12-05-nightprep
LOG=scratch/logs/night-r.log
mkdir -p scratch/logs
NOTE='v2.2.19 入池（顶 DG-PG2-SOFT-A3）：E3b 线 A3 剂量腿 frac=0.6 那粒（未注入，--wastePen=0.12 --anchorKlW=0.06 --klCand=0.03）。2P 97.88% 20/20（最差基准 77.5）‖ Stage-1 win 0.4717（soft 带）‖ 六键 cannon:12 proto:88 transfer:44 taunt:49 armor:77 tank:29 ‖ 覆盖账 armor 9→10 tank 11→12 firestorm 9→8（仍达线）‖ h24 债务 4→3 ‖ ⚠ 与 V2-CAN-COMBO-PPO 同线同 seed 只差剂量（0.6 vs 0.3）‖ ⚠ 反退化 long 60.7%（该腿今天只记录）‖ ⚠ 珠未闭环（花珠率 0.0%）'

step() { echo "[$(date +%H:%M)] $1" | tee -a "$LOG"; }
bad() { echo "   ⛔ $1 ⇒ 停，不动池" | tee -a "$LOG"; exit 2; }

step "1/7 落盘 + git add -f"
cp "$SRC" "$PACK" && cp "$SRC.meta.json" "$PACK.meta.json" && git add -f "$PACK" "$PACK.meta.json"
RC=$?
echo "   rc=$RC ‖ $(node -e 'const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");console.log("wid="+widOf(f(process.argv[1],"utf8")))' "$PACK")" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "落盘失败"

step "2/7 两粒人席并入 canonical（锚 = V2-COMBO5K-P2，与上枚同一把复尺）"
node "$EV/seat-append.mjs" --id="$ID" --pack="$PACK" --seeds=90210,90211 --verify=V2-COMBO5K-P2 >scratch/logs/R-seat.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -E "✔ 复尺对账通过|⛔ 复尺对不上" scratch/logs/R-seat.log | tail -1 | cut -c1-120)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "人席/复尺红"

step "3/7 measure-point 进图（fam 29 ‖ 父 TFW64-COMBO-PPO，与 V2-CAN-COMBO-PPO 同父）"
node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$ID" --ver=2.0 --parent=TFW64-COMBO-PPO --fam=29 --bake >scratch/logs/R-measure.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -oE '断言：[0-9]+ PASS ‖ [0-9]+ FAIL' scratch/logs/R-measure.log | tail -1)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "进图/页内自检红（详见 scratch/logs/R-measure.log）"

step "4/7 pool-add 入表（--run-promote 内部再跑一次上槽体检）"
node tools/pool-add.mjs --id="$ID" --pack="$PACK" --tier=soft --run-promote --seat=pool-seat-90210.tsv,pool-seat-90211.tsv --note="$NOTE" >scratch/logs/R-pooladd.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "pool-add 红（尾行 $(tail -1 scratch/logs/R-pooladd.log | cut -c1-120)）"

step "5/7 退役 DG-PG2-SOFT-A3"
node tools/pool-add.mjs --retire=DG-PG2-SOFT-A3 >scratch/logs/R-retire.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "退役红 ⇒ 池 27 枚，必须处理"

step "6/7 bundle + 在册 Stage-1 + 地图"
node tools/build-pool-bundle.mjs --split >scratch/logs/R-bundle.log 2>&1
RC=$?
echo "   bundle rc=$RC ‖ $(tail -1 scratch/logs/R-bundle.log | cut -c1-90)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "bundle 崩（重跑前先读日志，别当已写好）"
node tools/pool-skill-report.mjs --stage=1 --pack="$ID" --out=champion-map/data/skill-report >scratch/logs/R-s1.log 2>&1
RC=$?
echo "   Stage-1 rc=$RC ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' scratch/logs/R-s1.log | tail -1 | cut -c1-50)" | tee -a "$LOG"
node champion-map/rebuild-map.mjs --data=champion-map/data >scratch/logs/R-map.log 2>&1
echo "   rebuild ‖ $(grep -oE '断言：[0-9]+ PASS ‖ [0-9]+ FAIL' scratch/logs/R-map.log | tail -1)" | tee -a "$LOG"

step "7/7 对账"
node tools/map-selfcheck.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/check-canonical-seat.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/pool-add.mjs --audit 2>&1 | tail -1 | cut -c1-260 | tee -a "$LOG"
node "$EV/coverage-whatif.mjs" 2>&1 | tail -15 | tee -a "$LOG"
node "$EV/night-o-roster.mjs" 2>&1 | tail -4 | tee -a "$LOG"
node tools/audit-register-coverage.mjs 2>&1 | tail -2 | tee -a "$LOG"
echo "[$(date +%H:%M)] 第四枚链跑完 ⇒ 下一步：8-seed 阶梯重测（sig 已随池过期）" | tee -a "$LOG"
