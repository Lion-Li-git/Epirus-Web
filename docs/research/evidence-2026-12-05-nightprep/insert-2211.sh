#!/usr/bin/env bash
# insert-2211.sh —— v2.2.11：三枚多键包入池、顶掉两枚 0 键成员，`N` 钉在 **41**（两条线都不抬）
#                  **串行**：一次池改动 = 一次签名过期 = 一次阶梯复测（memory 的并行覆盖教训同条）
#
# 进（每枚都走完整 D-38 六环：2P 考卷 ‖ Stage-1 ‖ 人席两粒 ‖ Arena B 六粒 ‖ 上槽体检）：
#   `RINGW64-ARM-TANK-PPO`  hard ‖ win 47.50 ‖ armor:63 tank:86 miniT:4 ‖ 2P 97.00 20/20（最差 80.0）‖ ArenaB +35.24
#   `P18AW64-ARM-TANK-PPO`  hard ‖ win 48.58 ‖ armor:96 tank:40 proto:73 ‖ 2P 95.87 20/20（最差 70.0）‖ ArenaB +22.90
#   `TFW64-SIX-SOFT-PPO`    soft ‖ win 39.83 ‖ armor:91 tank:16 **cannon:5** proto:77 transfer:35 taunt:39（六键）‖ 2P 94.50 20/20（最差 60.0）‖ ArenaB +29.59（极差 48.84 ⇒ 只当读数）
# 不入池（明写）：
#   ⛔ `TFW64-FIVE-SOFT-PPO`（2P 96.88 20/20 ‖ 五键 ‖ ArenaB +48.46）——**上槽体检两项阻断**：
#      ① 四面反弹墙里穿透卡零命中（激光剑/坦克/狙击/电磁炮）② 无威胁时摆架势 75% > 60%（G4 型反滥用条）
#      ⇒ 留作库存。它考卷干净、栽在行为门，与白班 `P16a`（`珠爆发` 67%>60% 被拒、不许 `--invite`）同一类。
# 退（都是"0 缺口键 ‖ 无独占键"）：`PUR-DR`（soft ‖ 珠46% 非闭环）‖ `DGW64-PPO`（hard ‖ **珠 70% 是闭环包**）
#
# D-46 的算术（为什么四枚只入三枚）：§155.2 的线随 `N` 走 ——
#   `/5 = round(N/5)`：`N=38..42` 都是 8；`armor/tank = round(N×10/36)`：`N≤41` 是 11、`N=42` 起是 12。
#   ⇒ `N=41` 是**两条线都不抬的最大枚数**（四枚全进要 `N=42` ⇒ armor/tank 线抬到 12，把刚买到的两票又吃掉一格）。
#   带账：hard 21 −1 +2 = 22 ‖ soft 19 −1 +1 = 19；带均值 hard 50.55→50.45 ‖ soft 41.97→41.82 ⇒ **带差 8.58→8.63（还略增）**。
#   闭环：天火 8→**9**（`RINGW64` 自己是天火闭环包）‖ 珠 14→**13**（顶掉的 `DGW64-PPO` 是珠闭环包）⇒ 唯一明写的代价。
#   覆盖账（`fx-pool1206b` ‖ 线 `/5=8`、`armor/tank=11`）：armor 6→9 ‖ tank 8→11 ✔ ‖ proto 10→12 ✔
#     ‖ cannon 4→5 ‖ miniT 5→6 ‖ transfer 7→8 ✔ ‖ taunt 7→8 ✔ ‖ mine 6、laserEye 7 不动 ‖ firestorm 10 ✔ ⇒ 达标键 2→5。
#   夹具账：`real-opponents = hard 头 4 + soft 头 1`。三枚新件 id 全排在 `DG-PG2-ECO-A6` / `DG-PG2-SOFT-A3` 之后，
#   被顶的两枚都不在夹具里 ⇒ **仍是 `fx-pool1206b`，不用全池重扫**（只补三枚在册报告）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-nightprep

add() { # $1=id $2=tier $3=parent $4=note [$5=verify 在册枚]
  local PACK="docs/artifacts/$1.bak"
  echo "[$(date +%H:%M)] — 入池 $1（$2 ← $3）"
  # 批的第一枚带 --verify：先在同一枚**在册**件上复算并与 canonical 表逐格对账（v2.2.10 换过池，尺必须先自证没漂）
  if [ -n "${5:-}" ]; then
    node "$EV/seat-append.mjs" --id="$1" --pack="$PACK" --seeds=90210,90211 --verify="$5" || { echo "⛔ 人席并入失败或尺子漂了 $1"; exit 2; }
  else
    node "$EV/seat-append.mjs" --id="$1" --pack="$PACK" --seeds=90210,90211 || { echo "⛔ 人席并入失败 $1"; exit 2; }
  fi
  node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$1" --ver=2.0 --parent="$3" --bake || { echo "⛔ 进图失败 $1"; exit 2; }
  node champion-map/check-lineage.mjs 2>&1 | tail -1
  node tools/pool-add.mjs --id="$1" --pack="$PACK" --tier="$2" --run-promote --note="$4" || { echo "⛔ pool-add 失败 $1"; exit 2; }
}

add RINGW64-ARM-TANK-PPO hard RING-PPO-P2 \
  "v2.2.11 入池（D-46）：RING-PPO-P2 扩容件 + armor 注入 60 步 + 两剂通用回血（6000+6000，不点名对手）；2P 97.00% 20/20（最差 80.0）‖ ArenaB +35.24（6 粒，极差 16.07）‖ win 47.50 ‖ armor:63 / tank:86 / miniT:4 且自己是天火闭环包 ⇒ 池 armor +1 ‖ tank +1 ‖ miniT +1 ‖ 天火闭环 8→9" \
  COMBO5K-MULTI-PPO

add P18AW64-ARM-TANK-PPO hard PROTW64-H2-SOFT \
  "v2.2.11 入池（D-46）：P18a 线 + armor 注入 + 第二剂通用回血 6000；2P 95.87% 20/20（最差 70.0）‖ win 48.58 ‖ armor:96 / tank:40 / proto:73 ‖ hid2=64（顺带还掉一格 24 宽度的旧账）"

add TFW64-SIX-SOFT-PPO soft TFW64-COMBO-PPO \
  "v2.2.11 入池（D-46）：TFW64-COMBO armor 注入件 P40g1 的第二剂通用回血；2P 94.50% 20/20（最差 60.0）‖ win 39.83 ‖ 六键 armor:91 / tank:16 / cannon:5 / proto:77 / transfer:35 / taunt:39 ⇒ 本夜唯一抬 cannon 的一枚 ‖ transfer/taunt 各 +1 到线"

echo "[$(date +%H:%M)] 退役 PUR-DR（0 缺口键 ‖ 无独占 ‖ 非闭环）"
node tools/pool-add.mjs --retire=PUR-DR || { echo "⛔ 退役 PUR-DR 失败"; exit 2; }
echo "[$(date +%H:%M)] 退役 DGW64-PPO（0 缺口键 ‖ 无独占 ‖ 但它是珠闭环包 ⇒ 14→13，D-46 明写的代价）"
node tools/pool-add.mjs --retire=DGW64-PPO || { echo "⛔ 退役 DGW64-PPO 失败"; exit 2; }

echo "[$(date +%H:%M)] bundle 重烘"
node tools/build-pool-bundle.mjs --split | tail -2
echo "[$(date +%H:%M)] 三枚 Stage-1 报告补进在册目录（夹具未变 ⇒ 不重扫全池）"
for id in RINGW64-ARM-TANK-PPO P18AW64-ARM-TANK-PPO TFW64-SIX-SOFT-PPO; do
  node tools/pool-skill-report.mjs --stage=1 --candidate="docs/artifacts/$id.bak" --out=champion-map/data/skill-report >"$EV/s1-canonical-$id.log" 2>&1
  RC=$?
  echo "   $id rc=$RC ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' "$EV/s1-canonical-$id.log" | tail -1 | cut -c1-44)"
done
echo "[$(date +%H:%M)] 地图重烘 + 对账"
node champion-map/rebuild-map.mjs --data=champion-map/data | grep -oE "断言：[0-9]+ PASS ‖ [0-9]+ FAIL" | tail -1
node tools/check-canonical-seat.mjs | tail -1
node tools/pool-add.mjs --audit | tail -1 | cut -c1-240
node "$EV/coverage-whatif.mjs" 2>&1 | tail -18
echo "[$(date +%H:%M)] v2.2.11 入池链收工"
