#!/usr/bin/env bash
# insert-three.sh —— v2.2.11：三枚多键包一次入池（**串行**，一次池改动 = 一次签名过期 = 一次阶梯复测）
#
#   ① `RINGW64-ARM-TANK-PPO`（hard，win 47.50 ‖ armor:63 tank:86 miniT:4 ‖ 2P 97.00% 20/20 ‖ ArenaB +35.24）
#      ← 顶掉 `PUR-DR`（soft ‖ 0 缺口键 ‖ 无独占键 ‖ 非闭环包 ⇒ 换掉它**一张票都不赔**）
#   ② `P18AW64-ARM-TANK-PPO`（hard，win 48.58 ‖ armor:96 tank:40 proto:73 ‖ 2P 95.87% 20/20 最差 70.0）——**纯加入**
#   ③ `TFW64-FIVE-SOFT-PPO`（soft，win 43.00 ‖ armor:72 tank:34 proto:101 transfer:22 taunt:70 五键 ‖ 2P 96.88% 20/20 最差 65.0）——**纯加入**
#
# 为什么这么配（D-46 的算术）：§155.2 的线随 `N` 走（`/5 = round(N/5)`，`armor/tank = round(N×10/36)`）。
#   `N=41` ⇒ `/5` 仍 8、`armor/tank` 仍 11（不抬线）；`N=42` ⇒ `/5` 仍 8 但 `armor/tank` 抬到 12；`N=43` ⇒ `/5` 抬到 9（激光眼当场更差）。
#   ⇒ 只加两枚、第三枚走"一替一"，把 `N` 钉在 **42**：多键包的票净增，而 `/5` 那条线一格不抬。
#   闭环账：`PUR-DR` 不是珠/天火闭环包 ⇒ 珠 14 ‖ 天火 8 **两栏都不动**（顶掉 `RING-PPO-P2` 或 `DGW64-PPO` 才会赔）。
#   夹具账：`real-opponents = hard 头 4 + soft 头 1`。三枚新件的 id 全部排在 `DG-PG2-ECO-A6` 之后，
#   而被顶的 `PUR-DR` 不在头 1/头 4 里 ⇒ **夹具仍是 `fx-pool1206b`**，不用全池重扫（只补三枚的报告）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-nightprep

add() { # $1=id $2=tier $3=parent $4=note
  local PACK="docs/artifacts/$1.bak"
  echo "[$(date +%H:%M)] — $1（$2 ← $3）"
  node "$EV/seat-append.mjs" --id="$1" --pack="$PACK" --seeds=90210,90211 || { echo "⛔ 人席并入失败 $1"; exit 2; }
  node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$1" --ver=2.0 --parent="$3" --bake || { echo "⛔ 进图失败 $1"; exit 2; }
  # 进图后必须验血统（AGENTS §16 + v2.2.8 那次的 `--ver=2.2.8` 事故：measure-point 会把构建失败吞成 exit 0）
  node champion-map/check-lineage.mjs 2>&1 | tail -1
  node tools/pool-add.mjs --id="$1" --pack="$PACK" --tier="$2" --run-promote --note="$4" || { echo "⛔ pool-add 失败 $1"; exit 2; }
}

add RINGW64-ARM-TANK-PPO hard RING-PPO-P2 \
  "v2.2.11 一替一（顶 PUR-DR，D-46）：RING-PPO-P2 扩容件 + armor 注入（60 步）+ 两剂通用回血（6000+6000，不点名对手）；2P 97.00% 20/20（最差基准 80.0）‖ ArenaB +35.24（6 粒，极差 16.07）‖ win 47.50（与被顶者逐位同）‖ 一枚包带 armor:63 / tank:86 / miniT:4 ⇒ 池 armor 6→7 ‖ tank 8→9 ‖ miniT 5→6 ‖ PUR-DR 0 缺口键且无独占 ⇒ 不赔任何票"

add P18AW64-ARM-TANK-PPO hard PROTW64-H2-SOFT \
  "v2.2.11 纯加入（D-46，N 40→41）：P18a 线 + armor 注入 + 第二剂通用回血 6000；2P 95.87% 20/20（最差 70.0）‖ win 48.58 ‖ armor:96 / tank:40 / proto:73 ⇒ 池 armor 7→8 ‖ tank 9→10 ‖ proto 10→11；hid2=64（顺带还掉一格 24 宽度的旧账）"

add TFW64-FIVE-SOFT-PPO soft TFW64-COMBO-PPO \
  "v2.2.11 纯加入（D-46，N 41→42，/5 线仍 8）：TFW64-COMBO 家族第二支（P28b→P34b 注入件）+ 第二剂通用回血；2P 96.88% 20/20（最差 65.0）‖ win 43.00（落在软带 30.6–46.5 之内）‖ 五键 armor:72 / tank:34 / proto:101 / transfer:22 / taunt:70 ⇒ 池 armor 8→9 ‖ tank 10→11 ‖ proto 11→12 ‖ transfer 7→8 ✔ ‖ taunt 7→8 ✔"

echo "[$(date +%H:%M)] 退役 PUR-DR"
node tools/pool-add.mjs --retire=PUR-DR || { echo "⛔ 退役失败"; exit 2; }
echo "[$(date +%H:%M)] bundle 重烘"
node tools/build-pool-bundle.mjs --split | tail -2
echo "[$(date +%H:%M)] 三枚 Stage-1 报告补进在册目录（夹具未变，不重扫全池）"
for id in RINGW64-ARM-TANK-PPO P18AW64-ARM-TANK-PPO TFW64-FIVE-SOFT-PPO; do
  node tools/pool-skill-report.mjs --stage=1 --candidate="docs/artifacts/$id.bak" --out=champion-map/data/skill-report >"$EV/s1-canonical-$id.log" 2>&1
  echo "   $id rc=$? ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' "$EV/s1-canonical-$id.log" | tail -1 | cut -c1-44)"
done
echo "[$(date +%H:%M)] 地图重烘 + 对账"
node champion-map/rebuild-map.mjs --data=champion-map/data | grep -oE "断言：[0-9]+ PASS ‖ [0-9]+ FAIL" | tail -1
node tools/check-canonical-seat.mjs | tail -1
node tools/pool-add.mjs --audit | tail -1 | cut -c1-240
echo "[$(date +%H:%M)] v2.2.11 入池链收工"
