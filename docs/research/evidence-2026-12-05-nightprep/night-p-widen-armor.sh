#!/usr/bin/env bash
# night-p-widen-armor.sh —— P 组：把 h24 旧件**扩容后**原地升级成 armor/tank 件（一石三鸟）
#   为什么走扩容：`requireWidened`（net-banner.mjs:71）挡住 hid2<64 的起点，`--allowLegacyWidth=1` 的产物"只作研究、禁止入池"
#   ⇒ h24 那四枚（PG-CN / DG-PG2-SOFT-A3 / MT-TAC-B2K / TK-FIELD-H2）**不能直接注**，必须先 widen-pack 到 64。
#   为什么值得：退一枚 h24 + 进一枚 h64 ⇒ 债务 4→3 且 armor/tank 各 +1，`N` 与 `13/13` 都不动（换法按 D-49 的 1/2 口径比纯加入快一倍）。
#   链 = widen-pack（默认 --noise=0.05，自检要"活的新增行 40/40"）→ supfit-gd 注 armor（D-46 配方）→ ppo-train 回血 6000 局带 --pfspTeamFrac=0.3。
#   ⚠ frac=0.3 不是免费的：A4 里 `V2-COMBO5K-COND` 同剂量把 2P 从 97.88 打到 **93.75（最差基准 22.5，过门=否）**
#     ⇒ 本班只对**过了 2P 的**候选才往下走，不过就记为"该起点不适用"，不硬塞。
#   顶人预账（现算，见 night-o-roster.mjs 输出）：
#     DG-PG2-SOFT-A3 = soft h24，唯一目标键 firestorm:1（薄票）⇒ 退它 firestorm 9→8 仍 ≥ 线 5，别的键一票不丢
#     PG-CN          = hard h24，键 cannon:19 firestorm:2 ⇒ 退它 cannon 6→5 仍 = 线（新枚若接回 cannon 则不动）
#   新包命名一律 `V2-*` ⇒ 排在夹具窗口四枚 hard（A6W64/COMBO5K/DG-PG2-ECO-A6/P12a2）与 soft 首枚（COMBO2P-TRANS）之后，夹具一夜不漂。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-p.log
mkdir -p scratch/logs scratch/arms
TEAM=${TEAM:-0.3}

run() { # $1=母本id $2=seed
  local m=$1 sd=$2
  echo "[$(date +%H:%M)] ── P 组 $m（h24 → widen → 注 armor → 回血 seed=$sd）" | tee -a "$LOG"
  node training/proto2/widen-pack.mjs --in="docs/artifacts/$m.bak" --out="scratch/arms/P-$m-W64.bak" --seed=20261207 >"scratch/logs/P-widen-$m.log" 2>&1
  local rc=$?
  echo "   widen rc=$rc ‖ $(grep -oE 'hid2=[0-9]+, [0-9]+p.*活的新增行 [0-9]+/[0-9]+' "scratch/logs/P-widen-$m.log" | tail -1)" | tee -a "$LOG"
  [ "$rc" -eq 0 ] || { echo "   ⛔ widen 红 ⇒ 停这枚" | tee -a "$LOG"; return 1; }

  node training/proto2/supfit-gd.mjs --up="scratch/arms/P-$m-W64.bak" --out="scratch/arms/P-$m-INJ.bak" \
    --teacher="pack:docs/artifacts/$m.bak" --teacher2=armor --teacher2frac=0.55 --objective=cand --dagger=1 \
    --lr=4e-4 --groups=3300 --shapeBal=1 --classPow=0.35 --steps=60 --seed=8801 >"scratch/logs/P-inj-$m.log" 2>&1
  rc=$?
  echo "   注入 rc=$rc ‖ $(grep -oE 'armor[^‖]*标签 [0-9]+/[0-9]+.*' "scratch/logs/P-inj-$m.log" | tail -1 | cut -c1-70)" | tee -a "$LOG"
  [ "$rc" -eq 0 ] || { echo "   ⛔ 注入红 ⇒ 停（尾行 $(tail -1 "scratch/logs/P-inj-$m.log" | cut -c1-90)）" | tee -a "$LOG"; return 1; }

  node training/proto2/ppo-train.mjs --up="scratch/arms/P-$m-INJ.bak" --out="scratch/arms/P-$m-R$sd.bak" --seed="$sd" \
    --workers=8 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --lamExp=0.35 --beadSpendW=0.30 --pfsp=1 --pfspTeamFrac="$TEAM" --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 >"scratch/logs/P-train-$m.log" 2>&1
  rc=$?
  echo "   回血 rc=$rc ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/P-train-$m.log" | tail -1)" | tee -a "$LOG"
  [ "$rc" -eq 0 ] || { echo "   ⛔ 回血红 ⇒ 停（尾行 $(tail -1 "scratch/logs/P-train-$m.log" | cut -c1-90)）" | tee -a "$LOG"; return 1; }

  node tools/promote-champion2p.mjs --pack="scratch/arms/P-$m-R$sd.bak" --games=40 >"scratch/logs/P-2p-$m.log" 2>&1
  rc=$?
  echo "   2P rc=$rc ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/P-2p-$m.log" | tail -1)" | tee -a "$LOG"
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/P-$m-R$sd.bak" --out=scratch/skill-report >"scratch/logs/P-s1-$m.log" 2>&1
  echo "   Stage-1 rc=$? ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' "scratch/logs/P-s1-$m.log" | tail -1 | cut -c1-60)" | tee -a "$LOG"
}

run DG-PG2-SOFT-A3 9301
run PG-CN 9302
echo "[$(date +%H:%M)] P 组训练+快筛完成 ⇒ 逐枚判过门与键面，再决定入池" | tee -a "$LOG"
