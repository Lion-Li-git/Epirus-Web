#!/bin/sh
# 第三波候选入池（预注册见 FINDING §二十一，入池链顺序见 AGENTS §27 + memory「入池换代的操作链与三种尾巴」）
# 用法：sh docs/research/evidence-2026-12-21-night-p0/admit-wave3.sh <新 id> <hard|soft> <顶掉的那枚 id>
#   前置（必须已在别处做完，本脚本不代做）：
#     1) promote --dry 体检 pass 与 2P(≥140 局/格) PASS —— 由 screen-wave2.sh 产出
#     2) 页剂量 shortR 已查 arenaB-conditions-1214-page.tsv 的**最后一行** ⇒ 档位按测得值定（§十七之四）
#     3) pool-seat-canonical 已按"落地后的名册"跑完两批，输出在 evidence/seat-<tag>/
#     4) 在册账补齐：node champion-map/pipeline/measure-point.mjs --bake（⚠ 别用 --reuse，它跳 arena 腿）
#        与 node $EV/fill-floor.mjs <id>=docs/artifacts/<id>.bak（地板行 + skill-report/<id>.json，§十六的自锁桥）
set -u
EV=docs/research/evidence-2026-12-21-night-p0
ID=${1:?要传新 id} ; TIER=${2:?要传 hard|soft} ; REP=${3:?要传被顶替那枚的 id}
TAG=${4:-w3}
SEATDIR="$EV/seat-$TAG"
SEAT="$SEATDIR/pool-seat-90210.tsv,$SEATDIR/pool-seat-90211.tsv"
SEAT_WIN="D:\\code\\Epirus-Web\\docs\\research\\evidence-2026-12-21-night-p0\\seat-$TAG\\pool-seat-90210.tsv,D:\\code\\Epirus-Web\\docs\\research\\evidence-2026-12-21-night-p0\\seat-$TAG\\pool-seat-90211.tsv"
POOLREF=$EV/pool-$TAG.tsv
NOTE=${NOTE:-"12-21 夜班：v2 原件按 bagFix=1+seqOutV2=1 重迁移 + 留破口（crossFireW .2 / zeroThreatDefPen .12）"}
[ -f "$SEAT" ] || { echo "⛔ 人席表不在：$SEAT（先跑 pool-seat-canonical --pool=$POOLREF）"; exit 2; }
[ -f "$POOLREF" ] || { echo "⛔ 参照名册不在：$POOLREF"; exit 2; }
echo "==== 1) 分母刷新（此刻池）$(date +%H:%M:%S)"
node tools/pool-2p-dist.mjs --games=80 --jobs=4 2>&1 | tail -1
echo "==== 2) $ID 入池 dry（先看第⑥道可训性与三门账）$(date +%H:%M:%S)"
node tools/pool-add.mjs --id="$ID" --pack=docs/artifacts/$ID.bak --tier="$TIER" \
  --replace="$REP" --seat="$SEAT_WIN" --pool=$POOLREF --dry 2>&1 | tail -10
echo "==== 3) $ID 入池（真写）$(date +%H:%M:%S)"
node tools/pool-add.mjs --id="$ID" --pack=docs/artifacts/$ID.bak --tier="$TIER" \
  --replace="$REP" --seat="$SEAT_WIN" --pool=$POOLREF --note="$NOTE" 2>&1 | tail -14
rc=$?
if [ $rc -ne 0 ]; then echo "⛔ 入池失败 rc=$rc ⇒ 不动人席表、不退役"; exit $rc; fi
echo "==== 4) 退役被顶替那枚（raw 整体挪仓外，AGENTS §24）$(date +%H:%M:%S)"
node tools/pool-add.mjs --retire="$REP" 2>&1 | tail -4
echo "==== 5) 人席表换代进产线（旧表先存档）$(date +%H:%M:%S)"
for s in 90210 90211; do
  [ -f "champion-map/pool-seat-$s.tsv" ] && cp "champion-map/pool-seat-$s.tsv" "$EV/pool-seat-$s.tsv.pre-$TAG"
  cp "$SEATDIR/pool-seat-$s.tsv" "champion-map/pool-seat-$s.tsv"
done
echo "==== 6) 终表分母刷新 + 对账 + audit $(date +%H:%M:%S)"
node tools/pool-2p-dist.mjs --games=80 --jobs=4 2>&1 | tail -1
node tools/check-canonical-seat.mjs --seat="$SEAT" 2>&1 | tail -2
node tools/pool-add.mjs --audit --quiet 2>&1 | tail -1
echo "ALL DONE $(date +%H:%M:%S)"
