#!/usr/bin/env bash
# insert-four.sh —— v2.2.11：四枚多键包一次入池（顶两枚）——**串行**，一次池改动 = 一次签名过期 = 一次阶梯复测
#
# 进（都已过 D-38 的①2P 考卷与②Stage-1）：
#   `RINGW64-ARM-TANK-PPO`  hard ‖ win 47.50 ‖ armor:63 tank:86 miniT:4 ‖ 2P 97.00 20/20（最差 80.0）‖ ArenaB +35.24
#   `P18AW64-ARM-TANK-PPO`  hard ‖ win 48.58 ‖ armor:96 tank:40 proto:73 ‖ 2P 95.87 20/20（最差 70.0）
#   `TFW64-FIVE-SOFT-PPO`   soft ‖ win 43.00 ‖ armor:72 tank:34 proto:101 transfer:22 taunt:70 ‖ 2P 96.88 20/20（最差 65.0）
#   `TFW64-SIX-SOFT-PPO`    soft ‖ win 39.83 ‖ armor:91 tank:16 cannon:5 proto:77 transfer:35 taunt:39（**六键，含 cannon**）‖ 2P 94.50 20/20（最差 60.0）
# 退（都是"0 缺口键 ‖ 无独占键"）：`PUR-DR`（soft ‖ 珠46% 非闭环）‖ `DGW64-PPO`（hard ‖ **珠 70% 是闭环包**）
#
# D-46 的算术（为什么是"四进两退"而不是全加）：§155.2 的线随 `N` 走 ——
#   `/5 = round(N/5)`：`N=38..42` 都是 8，`N=43` 起变 9；`armor/tank = round(N×10/36)`：`N≤41` 是 11，`N=42,43` 是 12。
#   ⇒ 把 `N` 钉在 **42**：`/5` 那条线一格不抬（激光眼不会因我加包而从差 1 变差 2），换到四枚包 +9 张覆盖票。
#   带账：hard 21 −1 +2 = 22 ‖ soft 19 −1 +2 = 20；带均值 hard 50.55→50.45 ‖ soft 41.97→41.88 ⇒ **带差 8.58→8.57 几乎不动**。
#   闭环账：天火 8→**9**（`RINGW64` 是天火闭环包）‖ 珠 14→**13**（顶掉的 `DGW64-PPO` 是珠闭环包）
#   ⇒ 这一格是本次唯一明写的代价；不顶它就得 `N=43`，四条 `/5` 线一起变差，本夜取"覆盖优先"。
#   夹具账：`real-opponents = hard 头 4 + soft 头 1`。四枚新件 id 全排在 `DG-PG2-ECO-A6` / `DG-PG2-SOFT-A3` 之后，
#   被顶的两枚都不在夹具里 ⇒ **仍是 `fx-pool1206b`，不用全池重扫**（只补四枚在册报告）。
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

add TFW64-FIVE-SOFT-PPO soft TFW64-COMBO-PPO \
  "v2.2.11 入池（D-46）：TFW64-COMBO 家族第二支（P26b→P28b→P34b 注入件）+ 第二剂通用回血；2P 96.88% 20/20（最差 65.0）‖ win 43.00（落在软带 30.6–46.5 内）‖ 五键 armor:72 / tank:34 / proto:101 / transfer:22 / taunt:70"

add TFW64-SIX-SOFT-PPO soft TFW64-COMBO-PPO \
  "v2.2.11 入池（D-46）：TFW64-COMBO  armor 注入件 P40g1 的第二剂通用回血；2P 94.50% 20/20（最差 60.0）‖ win 39.83 ‖ **六键** armor:91 / tank:16 / cannon:5 / proto:77 / transfer:35 / taunt:39 ⇒ 本夜唯一能抬 cannon 的一枚"

echo "[$(date +%H:%M)] 退役 PUR-DR（0 缺口键 ‖ 无独占 ‖ 非闭环）"
node tools/pool-add.mjs --retire=PUR-DR || { echo "⛔ 退役 PUR-DR 失败"; exit 2; }
echo "[$(date +%H:%M)] 退役 DGW64-PPO（0 缺口键 ‖ 无独占 ‖ 但它是珠闭环包 ⇒ 14→13，D-46 明写的代价）"
node tools/pool-add.mjs --retire=DGW64-PPO || { echo "⛔ 退役 DGW64-PPO 失败"; exit 2; }

echo "[$(date +%H:%M)] bundle 重烘"
node tools/build-pool-bundle.mjs --split | tail -2
echo "[$(date +%H:%M)] 四枚 Stage-1 报告补进在册目录（夹具未变 ⇒ 不重扫全池）"
for id in RINGW64-ARM-TANK-PPO P18AW64-ARM-TANK-PPO TFW64-FIVE-SOFT-PPO TFW64-SIX-SOFT-PPO; do
  node tools/pool-skill-report.mjs --stage=1 --candidate="docs/artifacts/$id.bak" --out=champion-map/data/skill-report >"$EV/s1-canonical-$id.log" 2>&1
  echo "   $id rc=$? ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' "$EV/s1-canonical-$id.log" | tail -1 | cut -c1-44)"
done
echo "[$(date +%H:%M)] 地图重烘 + 对账"
node champion-map/rebuild-map.mjs --data=champion-map/data | grep -oE "断言：[0-9]+ PASS ‖ [0-9]+ FAIL" | tail -1
node tools/check-canonical-seat.mjs | tail -1
node tools/pool-add.mjs --audit | tail -1 | cut -c1-240
node "$EV/coverage-whatif.mjs" 2>&1 | tail -16
echo "[$(date +%H:%M)] v2.2.11 入池链收工"
