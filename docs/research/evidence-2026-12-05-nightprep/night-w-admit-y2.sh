#!/usr/bin/env bash
# night-w-admit-y2.sh —— 第六枚入池（只在 Y2 过门后才跑）：`Y2-wastePen030` **顶 RGMNW64-MINE3-PPO**（不顶母本）
#   候选来历（这枚本身就是本班那条机制结论的证据）：`PGW64-ECO3` 注 armor 60 步 → 回血 → 只挂一格 `beadburst 50.0`
#     ‖ 同 seed 续训（Z-X）那一格 50.0 → 50.0 不动（⇒ 不是剂量不够）‖ `--beadSpendW` 翻倍（Y1）也是 50.0（⇒ 不是花珠奖不够）
#     ‖ **同 seed 只把 `--wastePen` 0.12 → 0.30（Y2）⇒ `beadburst` 50.0 → 92.5，2P 98.00 / 最差基准 80.0 / 过门=是**
#     ⇒ 证成 m9 的推论：**"贴着五五开"那类挂格吃的是奖励面（废珠罚），不吃剂量也不吃桌形**。
#   顶谁（`coverage-whatif --swap` 两个目标都跑过再选）：
#     顶母本 `PGW64-ECO3`（hard ‖ win 0.4908）：armor 11→12 ‖ cannon 8→9 ‖ **但它是珠闭环载体 ⇒ 珠 9→8**（把在册那票赔掉）
#     顶 `RGMNW64-MINE3-PPO`（soft ‖ h64 ‖ 键 proto:1 / mine:16）：armor 11→12（缺口 2→1）‖ **tank 13→14** ‖ cannon 8→9
#       ‖ proto 13→12 ‖ mine 6→5（仍 = 线）‖ **闭环不倒退（珠 9 ‖ 天火 6）** ‖ 带位仍 soft（新枚 win 0.4608）
#     ⇒ 选后者：跨家顶人账面严格更好（这是"顶谁按 键账 + 闭环账 + 带位账 现算"的第四个实例）。
#   不触发全池重扫：`RGMNW64-MINE3-PPO` 不在夹具窗口（窗口 = hard 前四 + soft 首枚 `COMBO2P-TRANS-PPO`）⇒ 夹具一夜不漂。
#   链条顺序按 D-38/AGENTS §20 走完整链，任何一步红就停（不许拆半截靠门红当探测器）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ID=V2-ECO3-ARM-PPO
SRC=scratch/arms/Y2-wastePen030.bak
PACK=docs/artifacts/$ID.bak
EV=docs/research/evidence-2026-12-05-nightprep
LOG=scratch/logs/night-w.log
mkdir -p scratch/logs
NOTE='v2.2.21 入池（顶 RGMNW64-MINE3-PPO ‖ 不顶母本）：PGW64-ECO3 注 armor 60 步 + 回血 6000 局（beadburst 卡 50.0）+ **珠侧价钱单变量实验**：同 seed 9501 只把 --wastePen 0.12→0.30 ⇒ 2P 98.00% 20/20（最差基准 80.0 ‖ beadburst 50.0→**92.5**）。键 cannon:6 armor:70 tank:61 ‖ win 0.4608 ‖ 覆盖账 armor 11→12（缺口 2→1）‖ tank 13→14 ‖ cannon 8→9 ‖ proto 13→12 ‖ mine 6→5（仍 = 线）‖ **闭环不倒退（珠 9 ‖ 天火 6）** ‖ ⚠ 不顶母本 PGW64-ECO3：它是珠闭环载体（退它 9→8）‖ ⚠ 对照臂 Y1（--beadSpendW 翻倍）那一格纹丝不动 ⇒ 起作用的是废珠罚不是花珠奖'

step() { echo "[$(date +%H:%M)] $1" | tee -a "$LOG"; }
bad() { echo "   ⛔ $1 ⇒ 停，不动池" | tee -a "$LOG"; exit 2; }

step "0/8 覆盖账预演（换包 what-if，先算清"退了会不会跌破线"）"
CAND_REPORT="scratch/skill-report/Y2-wastePen030.json"
[ -f "$CAND_REPORT" ] || bad "找不到候选的 Stage-1 报告 $CAND_REPORT ⇒ 先跑 pool-skill-report，别裸进池"
node "$EV/coverage-whatif.mjs" --swap="RGMNW64-MINE3-PPO:$CAND_REPORT" 2>&1 | tail -16 | tee -a "$LOG"

step "1/8 落盘 + git add -f"
cp "$SRC" "$PACK" && cp "$SRC.meta.json" "$PACK.meta.json" && git add -f "$PACK" "$PACK.meta.json" || bad "落盘失败"
echo "   $(node -e 'const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");console.log("wid="+widOf(f(process.argv[1],"utf8")))' "$PACK")" | tee -a "$LOG"

step "2/8 两粒人席并入 canonical（锚 = V2-COMBO5K-P2）"
node "$EV/seat-append.mjs" --id="$ID" --pack="$PACK" --seeds=90210,90211 --verify=V2-COMBO5K-P2 >scratch/logs/W-seat.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -E "✔ 复尺对账通过|⛔ 复尺对不上" scratch/logs/W-seat.log | tail -1 | cut -c1-110)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "人席/复尺红"

step "3/8 上槽体检 promote --dry"
node tools/promote-champion.mjs "$PACK" --dry --support=2 >scratch/logs/W-promote.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -oE '(自检通过|阻断[^|]{0,60})' scratch/logs/W-promote.log | tail -1 | cut -c1-90)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "体检红（G4/G5/行为门详见 scratch/logs/W-promote.log）"

step "4/8 measure-point 进图（fam 29 ‖ 父 = 母本 PFSP-C1-CANMINE）"
node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$ID" --ver=2.0 --parent=PGW64-ECO3 --fam=29 --bake >scratch/logs/W-measure.log 2>&1
RC=$?
echo "   rc=$RC ‖ $(grep -oE '断言：[0-9]+ PASS ‖ [0-9]+ FAIL' scratch/logs/W-measure.log | tail -1)" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "进图/页内自检红"

step "5/8 pool-add 入表"
node tools/pool-add.mjs --id="$ID" --pack="$PACK" --tier=soft --run-promote --seat=pool-seat-90210.tsv,pool-seat-90211.tsv --note="$NOTE" >scratch/logs/W-pooladd.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "pool-add 红（尾行 $(tail -1 scratch/logs/W-pooladd.log | cut -c1-110)）"

step "6/8 退役 RGMNW64-MINE3-PPO（**不顶母本**——见头部理由）"
node tools/pool-add.mjs --retire=RGMNW64-MINE3-PPO >scratch/logs/W-retire.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "退役红 ⇒ 池 27 枚，必须处理"

step "7/8 bundle + 在册 Stage-1 + 地图"
node tools/build-pool-bundle.mjs --split >scratch/logs/W-bundle.log 2>&1
RC=$?
echo "   bundle rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "bundle 崩 ⇒ 重跑前先看日志，别当已写好"
node tools/pool-skill-report.mjs --stage=1 --pack="$ID" --out=champion-map/data/skill-report >scratch/logs/W-s1.log 2>&1
echo "   Stage-1 rc=$? ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' scratch/logs/W-s1.log | tail -1 | cut -c1-46)" | tee -a "$LOG"
node champion-map/rebuild-map.mjs --data=champion-map/data >scratch/logs/W-map.log 2>&1
echo "   rebuild ‖ $(grep -oE '断言：[0-9]+ PASS ‖ [0-9]+ FAIL' scratch/logs/W-map.log | tail -1)" | tee -a "$LOG"

step "8/8 对账"
node tools/map-selfcheck.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/check-canonical-seat.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/pool-add.mjs --audit 2>&1 | tail -1 | cut -c1-260 | tee -a "$LOG"
node "$EV/coverage-whatif.mjs" 2>&1 | tail -14 | tee -a "$LOG"
node "$EV/night-o-roster.mjs" 2>&1 | tail -3 | tee -a "$LOG"
node tools/audit-register-coverage.mjs 2>&1 | tail -2 | tee -a "$LOG"
echo "[$(date +%H:%M)] 第五枚链跑完 ⇒ 阶梯第五批（sig 已过期）" | tee -a "$LOG"
