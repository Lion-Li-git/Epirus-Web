#!/usr/bin/env bash
# insert-2211c.sh —— v2.2.11 主链（**逐枚容错**版）：三枚候选入池，退役数跟着入池数走
#
# 为什么要容错：`insert-2211.sh` 第一枚 `RINGW64-ARM-TANK-PPO` 就被**人席闸**拒了
#   （上槽体检 pass ‖ 但 2 格被人类原型按 ≥20pt ⇒ `seatKill` 超阈；`pool-add` 只许 `--invite` 点名越过，本班不越）。
#   那条链是 fail-fast 的整条退出——对"入池"这种**每枚独立判定**的动作反而是错的：一枚被拒会让后面三枚根本没跑。
#   ⇒ 本链改成：**每枚独立 try，失败记账继续**；最后按"实际入池数"决定退役几枚（`min(2, 入池数)`），
#     这样 `N` 永远落在**线不动**的那一档：3 进 2 退 ⇒ `N=41`（`/5=8` ‖ `armor/tank=11` 都不抬）；
#     2 进 2 退 ⇒ `N=40`（同样不抬）；1 进 1 退 ⇒ `N=40`。
# 退役次序：`PUR-DR`（soft ‖ 0 缺口键 ‖ 无独占 ‖ 非闭环）先走，`DGW64-PPO`（hard ‖ 0 键无独占 ‖ 是珠闭环包 ⇒ 珠 14→13）第二走。
#   `DG-PG2-SOFT-A3` 不退（本代唯一独占 `mirror`）；`RING-PPO-P2` 不退（同时是珠与天火闭环包）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-nightprep
ADMITTED=()

add() { # $1=id $2=tier $3=parent $4=note
  local PACK="docs/artifacts/$1.bak"
  echo "[$(date +%H:%M)] — 试 $1（$2 ← $3）"
  node "$EV/seat-append.mjs" --id="$1" --pack="$PACK" --seeds=90210,90211
  RC=$?
  if [ $RC -ne 0 ]; then echo "   ⛔ 人席并入失败 rc=$RC ⇒ 跳过 $1"; return 1; fi
  node champion-map/pipeline/measure-point.mjs --pack="$PACK" --id="$1" --ver=2.0 --parent="$3" --bake
  RC=$?
  if [ $RC -ne 0 ]; then echo "   ⛔ 进图失败 rc=$RC ⇒ 跳过 $1"; return 1; fi
  node champion-map/check-lineage.mjs 2>&1 | tail -1
  node tools/pool-add.mjs --id="$1" --pack="$PACK" --tier="$2" --run-promote --note="$4"
  RC=$?
  if [ $RC -ne 0 ]; then
    echo "   ⛔ 被闸拒下 rc=$RC ⇒ $1 不入池（继续下一枚，不用 --invite 越过）"
    return 1
  fi
  ADMITTED+=("$1")
  echo "   ✔ 已入池 $1（累计 ${#ADMITTED[@]}）"
  return 0
}

add P18AW64-ARM-TANK-PPO hard PROTW64-H2-SOFT \
  "v2.2.11 入池（D-46/D-47）：P18a 线 armor 注入 + 第二剂通用回血 6000（不点名对手）；2P 95.87% 20/20（最差 70.0）‖ win 48.58 ‖ armor:96 / tank:40 / proto:73 ‖ hid2=64（还掉一格 24 宽度的旧账）"
K1=$?

add TFW64-SIX-SOFT-PPO soft TFW64-COMBO-PPO \
  "v2.2.11 入池（D-46/D-47）：TFW64-COMBO armor 注入件 P40g1 的第二剂通用回血；2P 94.50% 20/20（最差 60.0）‖ win 39.83 ‖ 六键 armor:91 / tank:16 / cannon:5 / proto:77 / transfer:35 / taunt:39 ⇒ 本批唯一抬 cannon 的一枚"
K2=$?

add TFW64-SIX2-SOFT-PPO soft COMBO5K-MULTI-PPO \
  "v2.2.11 入池（D-47）：COMBO5K 的第三剂通用回血 6000（不点名）；2P 96.00% 20/20（最差 52.5）‖ win 40.17 ‖ 六键 armor:67 / tank:37 / proto:102 / miniT:1 / transfer:15 / taunt:105 ‖ 并集 24/30 = 全池最高 ‖ hid2=64"
K3=$?

NA=${#ADMITTED[@]}
echo "[$(date +%H:%M)] 入池 $NA 枚：${ADMITTED[*]:-（无）} ‖ 各枚返回：P18AW64=$K1 SIX=$K2 SIX2=$K3"
if [ "$NA" -eq 0 ]; then echo "⇒ 一枚都没过闸 ⇒ **不动池、不退役**，本版作废为库存记录"; exit 0; fi

NR=$((NA >= 2 ? 2 : NA))
echo "[$(date +%H:%M)] 退役 $NR 枚（跟着入池数走，保 N 落在线不动那一档）"
if [ "$NR" -ge 1 ]; then
  node tools/pool-add.mjs --retire=PUR-DR; RC=$?
  [ $RC -ne 0 ] && echo "   ⚠ 退役 PUR-DR 失败 rc=$RC（不阻断后续）"
fi
if [ "$NR" -ge 2 ]; then
  node tools/pool-add.mjs --retire=DGW64-PPO; RC=$?
  [ $RC -ne 0 ] && echo "   ⚠ 退役 DGW64-PPO 失败 rc=$RC"
fi

echo "[$(date +%H:%M)] bundle 重烘"
node tools/build-pool-bundle.mjs --split | tail -2
echo "[$(date +%H:%M)] 入池件的在册 Stage-1 报告（夹具未变 ⇒ 不重扫全池）"
for id in "${ADMITTED[@]}"; do
  node tools/pool-skill-report.mjs --stage=1 --candidate="docs/artifacts/$id.bak" --out=champion-map/data/skill-report >"$EV/s1-canonical-$id.log" 2>&1
  RC=$?
  echo "   $id rc=$RC ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' "$EV/s1-canonical-$id.log" | tail -1 | cut -c1-44)"
done
echo "[$(date +%H:%M)] 地图重烘 + 对账"
node champion-map/rebuild-map.mjs --data=champion-map/data | grep -oE "断言：[0-9]+ PASS ‖ [0-9]+ FAIL" | tail -1
node tools/check-canonical-seat.mjs | tail -1
node tools/pool-add.mjs --audit | tail -1 | cut -c1-260
node "$EV/coverage-whatif.mjs" 2>&1 | tail -18
echo "[$(date +%H:%M)] v2.2.11 主链收工（入池 $NA ‖ 退役 $NR）"
