#!/usr/bin/env bash
# night-v-resume.sh —— 第五枚链从第 5 步续跑（1–4 步已完成且落盘正确，不要重跑）
#   为什么断在第 5 步：`pool-add` 先检查"包文件在不在 git 里"（不在 ⇒ CI 与干净克隆看不见这枚 ⇒ rc=2 拒写）。
#     这是**有牙的门**：本班为了不把产物混进文档提交，手动把 `docs/artifacts/V2-CMINE-ARM6-PPO.bak(.meta.json)` 从索引里摘了
#     ⇒ 正好撞上它。修法就是把这两个文件重新 `git add -f`（`docs/artifacts/*` 在 .gitignore:7）。
#   已完成且**不重跑**的前四步（现查过状态）：
#     1 落盘 wid=8e7d93c60198e6f5 ‖ 2 人席两批各 2 行 + 复尺锚逐格 ≤0.05 通过 ‖ 3 promote --dry 自检通过
#     ‖ 4 measure-point --bake 105 PASS / 0 FAIL（registry 已有该包 1 行）
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ID=V2-CMINE-ARM6-PPO
PACK=docs/artifacts/$ID.bak
EV=docs/research/evidence-2026-12-05-nightprep
LOG=scratch/logs/night-v.log
NOTE='v2.2.20 入池（顶 MT-TAC-B2K ‖ 不顶母本）：母本 PFSP-C1-CANMINE 注 armor 60 步 + 一剂回血（2P 死 reflectmix 0.0）+ **第二剂通用回血 6000 局** ⇒ 2P 97.88% 20/20（最差基准 60.0）。键 cannon:95 miniT:2 mine:14 armor:32 tank:8 ‖ win 0.395（soft 带）‖ 覆盖账 armor 10→11（缺口 3→2）‖ **tank 12→13 = §155 半池方向达标** ‖ cannon 7→8 ‖ mine 5→6 ‖ **闭环不倒退：珠 8→9 ‖ 天火 6→6** ‖ hid2=24 旧件 3→2 ‖ ⚠ 顶 MT-TAC-B2K 而不是母本 PFSP-C1-CANMINE：母本是天火闭环载体（退它 6→5），而 h24 的 MT-TAC-B2K 只有 miniT:4 一票且新枚 miniT:2 接得住 ⇒ 跨家顶人账面严格更好'

step() { echo "[$(date +%H:%M)] $1" | tee -a "$LOG"; }
bad() { echo "   ⛔ $1 ⇒ 停" | tee -a "$LOG"; exit 2; }

step "0 包文件回到索引（pool-add 的前置）"
git add -f "$PACK" "$PACK.meta.json" || bad "add 失败"
git ls-files --error-unmatch "$PACK" >/dev/null 2>&1 || bad "仍不在索引里"
echo "   在册 ✅ ‖ $(git ls-files docs/artifacts | grep -c '^docs/artifacts/.*\.bak$') 枚 .bak 已跟踪" | tee -a "$LOG"

step "5 pool-add 入表"
node tools/pool-add.mjs --id="$ID" --pack="$PACK" --tier=soft --run-promote --seat=pool-seat-90210.tsv,pool-seat-90211.tsv --note="$NOTE" >scratch/logs/V-pooladd.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "pool-add 红（尾行 $(tail -2 scratch/logs/V-pooladd.log | head -1 | cut -c1-130)）"

step "6 退役 MT-TAC-B2K"
node tools/pool-add.mjs --retire=MT-TAC-B2K >scratch/logs/V-retire.log 2>&1
RC=$?
echo "   rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "退役红 ⇒ 池 27 枚，必须处理"

step "7 bundle + 在册 Stage-1 + 地图"
node tools/build-pool-bundle.mjs --split >scratch/logs/V-bundle.log 2>&1
RC=$?
echo "   bundle rc=$RC" | tee -a "$LOG"
[ "$RC" -eq 0 ] || bad "bundle 崩（重跑前先读日志，别当已写好）"
node tools/pool-skill-report.mjs --stage=1 --pack="$ID" --out=champion-map/data/skill-report >scratch/logs/V-s1.log 2>&1
echo "   Stage-1 rc=$? ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' scratch/logs/V-s1.log | tail -1 | cut -c1-46)" | tee -a "$LOG"
node champion-map/rebuild-map.mjs --data=champion-map/data >scratch/logs/V-map.log 2>&1
echo "   rebuild ‖ $(grep -oE '断言：[0-9]+ PASS ‖ [0-9]+ FAIL' scratch/logs/V-map.log | tail -1)" | tee -a "$LOG"

step "8 对账"
node tools/map-selfcheck.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/check-canonical-seat.mjs 2>&1 | tail -1 | tee -a "$LOG"
node tools/pool-add.mjs --audit 2>&1 | tail -1 | cut -c1-260 | tee -a "$LOG"
node "$EV/coverage-whatif.mjs" 2>&1 | tail -14 | tee -a "$LOG"
node "$EV/night-o-roster.mjs" 2>&1 | tail -3 | tee -a "$LOG"
node tools/audit-register-coverage.mjs 2>&1 | tail -2 | tee -a "$LOG"
echo "[$(date +%H:%M)] 第五枚链（续跑）完成 ⇒ 阶梯第五批" | tee -a "$LOG"
