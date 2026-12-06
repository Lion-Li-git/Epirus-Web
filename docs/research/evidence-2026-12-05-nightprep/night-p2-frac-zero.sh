#!/usr/bin/env bash
# night-p2-frac-zero.sh —— P 组的**镜像对照**：同一枚注入件、同一 seed，只把 --pfspTeamFrac 拿掉
#   为什么必须跑：P 组两枚（宽 h24 → 注 armor → 带 frac=0.3 回血 6000 局）键面都好（armor 63 / 66）却都过不了 2P，
#     而且失败格**完全不同**：`DG-PG2-SOFT-A3` 死在 aggro 47.5 + reflectspam 40.0，`PG-CN` 死在 beadburst 27.5。
#   A4 已经给出"frac 会把某粒起点的考卷打挂"的现场（COMBO5K-COND 的 breakdef 100 → 22.5）
#     ⇒ 现在有两种解释分不开：**桌形剂量伤了考卷** vs **h24 扩容件本身不够强**。摘掉 frac 各跑一臂就能分开：
#       摘掉就过门 ⇒ 是桌形的代价，P 组这条线要改默认剂量；
#       摘掉还挂 ⇒ 是起点太弱（扩容件功能宽度仍 24 + 新行随机初始化要吃更多局数），与旗标无关。
#   唯一变量 = frac；seed、局数、lr、wastePen/锚/klCand、桌形全部逐字同 P 组，起点用**同一枚注入件**（不是重注入）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-p2.log
mkdir -p scratch/logs
LINEAGE='const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const m=JSON.parse(f(p+".meta.json","utf8"));const c=m.container||{};console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p,"utf8"))+" hid2="+c.hid2+" params="+c.n+" teamFrac="+m.pfspTeamFrac);'

arm() { # $1=注入件基名 $2=tag $3=seed
  local inj=$1 tag=$2 sd=$3
  echo "[$(date +%H:%M)] 回血 $tag（起点 $inj ‖ frac=0 ‖ seed=$sd）" | tee -a "$LOG"
  node training/proto2/ppo-train.mjs --up="scratch/arms/$inj.bak" --out="scratch/arms/$tag.bak" --seed="$sd" \
    --workers=8 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --lamExp=0.35 --beadSpendW=0.30 --pfsp=1 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 >"scratch/logs/P2-train-$tag.log" 2>&1
  local rc=$?
  echo "   rc=$rc ‖ 齐刷桌 $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/P2-train-$tag.log" | tail -1)" | tee -a "$LOG"
  [ "$rc" -eq 0 ] || { echo "   ⛔ 回血红（尾行 $(tail -1 "scratch/logs/P2-train-$tag.log" | cut -c1-90)）" | tee -a "$LOG"; return 1; }
  node -e "$LINEAGE" "scratch/arms/$tag.bak" | tee -a "$LOG"
  node tools/promote-champion2p.mjs --pack="scratch/arms/$tag.bak" --games=40 >"scratch/logs/P2-2p-$tag.log" 2>&1
  rc=$?
  echo "   2P rc=$rc ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/P2-2p-$tag.log" | tail -1)" | tee -a "$LOG"
  echo "   低于 60 的基准：$(grep -E '^\s+[a-z]+\S*\s+[0-9]+\.[0-9]+%' "scratch/logs/P2-2p-$tag.log" | awk '$2<60' | tr -s ' ' | tr '\n' ' ')" | tee -a "$LOG"
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/$tag.bak" --out=scratch/skill-report >"scratch/logs/P2-s1-$tag.log" 2>&1
  echo "   Stage-1 rc=$? ‖ $(grep -oE 'stage1 并集 [0-9]+/[0-9]+.*' "scratch/logs/P2-s1-$tag.log" | tail -1 | cut -c1-46)" | tee -a "$LOG"
}

arm P-DG-PG2-SOFT-A3-INJ P2-DGS3-T00 9303
arm P-PG-CN-INJ          P2-PGCN-T00 9304
echo "[$(date +%H:%M)] P2 镜像对照收工" | tee -a "$LOG"
