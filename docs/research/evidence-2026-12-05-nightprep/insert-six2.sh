#!/usr/bin/env bash
# insert-six2.sh —— v2.2.11 追加第五枚：`TFW64-SIX2-SOFT-PPO` **纯加入**（不顶任何人）
#
# 为什么补它：`P44a-C5K-D3`（03:42 判卷）我建 `insert-2211.sh` 时还没读到，漏在批次外。它的账是本夜最好的一档：
#   **2P 96.00% 20/20（最差基准 52.5）‖ 六键 armor:67 tank:37 proto:102 miniT:1 transfer:15 taunt:105
#   ‖ 并集 24/30（全夜最高）‖ win 40.17（落在软带）‖ hid2=64 ‖ 血统 v=92/S1o/19681**。
# 为什么 `N=42` 不亏（D-47 的算术，接着 D-46）：`/5 = round(42/5) = 8` **不抬**；只有 `armor/tank` 从 11 抬到 12。
#   而这一枚自己就带 armor + tank ⇒ `armor 9→10`（差 2 → 差 2，**没变差**）‖ `tank 11→12`（**达标**）
#   ‖ `proto 12→13` ✔ ‖ `miniT 6→7`（差 2 → 差 1）‖ `transfer 8→9` ✔ ‖ `taunt 8→9` ✔
#   ‖ `cannon 5/8`、`mine 6/8`、`laserEye 7/8`、`firestorm 10/8` 四条一格不动 ⇒ **每一条线都持平或变好**。
#   闭环：它珠 4%/天火 —（都不是闭环包）⇒ 珠 13 ‖ 天火 9 不动。夹具：`T…` 排在 `DG-PG2-SOFT-A3` 之后 ⇒ 仍是 `fx-pool1206b`。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-nightprep
ID=TFW64-SIX2-SOFT-PPO
PACK=docs/artifacts/$ID.bak

echo "[$(date +%H:%M)] 0/5 Arena B 六粒（先拿强度读数，别拿单粒）"
node tools/arena-noise-floor.mjs --json --id="$ID" --pack="$PACK" >"$EV/arenaB-$ID.json" 2>&1
RC=$?
echo "   rc=$RC ‖ $(tail -1 "$EV/arenaB-$ID.json" | cut -c1-96)"
echo "[$(date +%H:%M)] 1/5 人席并入 canonical"
node "$EV/seat-append.mjs" --id="$ID" --pack="$PACK" --seeds=90210,90211 || { echo "⛔ 人席失败"; exit 2; }
echo "[$(date +%H:%M)] 2/5 进图"
node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$ID" --ver=2.0 --parent=COMBO5K-MULTI-PPO --bake || { echo "⛔ 进图失败"; exit 2; }
node champion-map/check-lineage.mjs 2>&1 | tail -1
echo "[$(date +%H:%M)] 3/5 pool-add（含 promote --dry，纯加入不顶人）"
node tools/pool-add.mjs --id="$ID" --pack="$PACK" --tier=soft --run-promote \
  --note="v2.2.11 纯加入（D-47，N 41→42 而 /5 线仍 8）：COMBO5K 的第三剂通用回血（6000，不点名对手）；2P 96.00% 20/20（最差 52.5）‖ win 40.17 ‖ 六键 armor:67 / tank:37 / proto:102 / miniT:1 / transfer:15 / taunt:105 ‖ 并集 24/30 = 全池最高 ‖ hid2=64 ⇒ 池 armor 9→10（线 12，差 2 不变）‖ tank 11→12 ✔ ‖ proto 12→13 ✔ ‖ miniT 6→7 ‖ transfer 8→9 ✔ ‖ taunt 8→9 ✔" \
  || { echo "⛔ pool-add 失败"; exit 2; }
echo "[$(date +%H:%M)] 4/5 bundle 重烘 + 在册 Stage-1 报告"
node tools/build-pool-bundle.mjs --split | tail -2
node tools/pool-skill-report.mjs --stage=1 --candidate="$PACK" --out=champion-map/data/skill-report >"$EV/s1-canonical-$ID.log" 2>&1
RC2=$?
echo "   s1 rc=$RC2 ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' "$EV/s1-canonical-$ID.log" | tail -1 | cut -c1-44)"
echo "[$(date +%H:%M)] 5/5 地图重烘 + 对账"
node champion-map/rebuild-map.mjs --data=champion-map/data | grep -oE "断言：[0-9]+ PASS ‖ [0-9]+ FAIL" | tail -1
node tools/check-canonical-seat.mjs | tail -1
node tools/pool-add.mjs --audit | tail -1 | cut -c1-240
node "$EV/coverage-whatif.mjs" 2>&1 | tail -18
echo "[$(date +%H:%M)] six2 链收工"
