#!/usr/bin/env bash
# night-z-controls.sh —— 补两个"本班自己留下的归因洞"，并把阶梯下沿的读数换成第二批 seed 复现
#   洞 1（在册配方没证）：「注入后的正解是第二剂通用回血」的两个当代用例都**同时换了 seed**
#     T 线：一剂 `R9101` 90.56（死 reflectmix 0.0）→ 二剂 seed **9401** 97.88 是  ← 像救回
#     X 线：一剂 `R9501` 95.13（死 beadburst 50.0）→ 二剂 seed **9502** 92.38 否  ← 像反例
#     而 S 组量出同旗标跨 seed 能摆 84.63 → 97.44（±13pt 量级）⇒ 一升一降都可能是抽卡。
#   补法：**同一起点、同一 seed，只多 6000 局**（把 seed 钉死，只留"剂量"这一个变量）：
#     Z-C1  = 起点 C-PFSP-C1-CANMINE-R9101 ‖ seed 9101（与它自己第一剂同 seed）
#     Z-X   = 起点 X-PGW64-R9501            ‖ seed 9501（与它自己第一剂同 seed）
#     ⇒ 同 seed 续训仍过门 = 第二剂真有效；Z-C1 不过 / Z-X 过 = 之前那两条都是抽卡，在册结论要改成"未证"。
#   洞 2（阶梯下沿）：第五批 2P 普通→简单 从 +10.67 掉到 +7.35，只有**一批** 8 seed。
#     ⇒ 用**另一批 seed 77010..77017** 在当前池上再跑一遍同一把尺 ⇒ 复现就说明"覆盖换梯度"是产品事实，不是这批抽出来的。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-z.log
mkdir -p scratch/logs
LINEAGE='const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const m=JSON.parse(f(p+".meta.json","utf8"));const c=m.container||{};console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p,"utf8"))+" teamFrac="+m.pfspTeamFrac+" 起点 "+String(m.parent||"?").replace(/^.*\//,""));'

ctrl() { # $1=起点 $2=tag $3=seed
  echo "[$(date +%H:%M)] 同 seed 续训 $2 ← $1（seed=$3 ‖ 6000 局 ‖ frac=0.3）" | tee -a "$LOG"
  node training/proto2/ppo-train.mjs --up="$1" --out="scratch/arms/$2.bak" --seed="$3" \
    --workers=8 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --lamExp=0.35 --beadSpendW=0.30 --pfsp=1 --pfspTeamFrac=0.3 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 >"scratch/logs/Z-train-$2.log" 2>&1
  local rc=$?
  echo "   rc=$rc ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/Z-train-$2.log" | tail -1)" | tee -a "$LOG"
  [ "$rc" -eq 0 ] || { echo "   ⛔ 训练失败（尾行 $(tail -1 "scratch/logs/Z-train-$2.log" | cut -c1-90)）" | tee -a "$LOG"; return 1; }
  node -e "$LINEAGE" "scratch/arms/$2.bak" | tee -a "$LOG"
  node tools/promote-champion2p.mjs --pack="scratch/arms/$2.bak" --games=40 >"scratch/logs/Z-2p-$2.log" 2>&1
  rc=$?
  echo "   2P rc=$rc ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/Z-2p-$2.log" | tail -1)" | tee -a "$LOG"
  echo "   不合格基准：$(grep -E '不合格' "scratch/logs/Z-2p-$2.log" | tr -s ' ' | tr '\n' ' ')" | tee -a "$LOG"
}

ctrl scratch/arms/C-PFSP-C1-CANMINE-R9101.bak Z-C1-same-seed 9101
ctrl scratch/arms/X-PGW64-R9501.bak           Z-X-same-seed  9501
echo "[$(date +%H:%M)] 洞 2 ⇒ 换一批 seed 复测阶梯" | tee -a "$LOG"
OUT=scratch/ladder8b; mkdir -p "$OUT"
one() { node tools/probe-diff-ladder.mjs $3 --pairs=1 --pool=1 --seed="$2" >"$OUT/$1-$2.log" 2>&1; [ $? -eq 0 ] || echo "⛔ $1 seed=$2" >>scratch/logs/ladder8b-fail.log; }
export -f one; export OUT
for s in 77010 77011 77012 77013 77014 77015 77016 77017; do
  printf 'p2|%s|--n=2 --mode=multi --games=1000\n' "$s"
  printf 'pmulti|%s|--n=5 --mode=multi --games=1500\n' "$s"
  printf 'plong|%s|--n=5 --mode=long --games=1500\n' "$s"
done | xargs -P 6 -I LINE bash -c 'IFS="|" read -r tag seed args <<< "LINE"; one "$tag" "$seed" "$args"'
echo "[$(date +%H:%M)] 阶梯复测跑完 ⇒ $(ls "$OUT"/*.log | wc -l) 份 ‖ 失败 $(wc -l < scratch/logs/ladder8b-fail.log 2>/dev/null || echo 0) 条" | tee -a "$LOG"
sed 's#scratch/ladder8"#scratch/ladder8b"#' docs/research/evidence-2026-12-05-nightprep/night-j2-agg.mjs > scratch/ladder8b-agg.mjs
node scratch/ladder8b-agg.mjs 2>&1 | tee -a "$LOG" | tail -14
echo "[$(date +%H:%M)] Z 组收工" | tee -a "$LOG"
