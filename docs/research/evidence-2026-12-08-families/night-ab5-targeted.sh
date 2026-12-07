#!/usr/bin/env bash
# night-ab5-targeted.sh —— 12-08 夜班第五腿：把注入打断的那几格基准**定向补一剂**（D-46 链的第 4 步，本夜前两次漏跑了）
#   对照先立住：三枚母本按现行考卷逐位复现在册读数（96.63/67.5 ‖ 97.88/77.5 ‖ 98.00/80.0，与各自入池说明一字不差）
#     ⇒ 不是门槛变了，是注入把孩子打坏了：
#       AB1（V2-COMBO5K-P2 注 laserEye）96.63→91.56，挂格 mix=45%
#       AB3（V2-E3B-F60-PPO 注 laserEye）97.88→87.06，挂格 beadburst=0% ‖ reflectspam=0%
#     ⇒ 先例：`V2-COMBO2P-ARM-PPO` 出厂链就是「注 armor 60 步 → 两剂回血 → wastePen → **定向 beadburst/guardgun 3000 局**」，
#        本夜两条臂只跑到"一剂回血"就送考卷 ⇒ 判负之前先把第 4 步补上，这才是同一条配方。
#   腿形照 arms26.sh 的 b()（不发明新配方），只换 --up 与 --arenaPool 的名单，其余沿用本班回血剂量。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-ab5.log
mkdir -p scratch/logs

dose() { # $1=新臂名 $2=起点 $3=arenaPool $4=seed
  echo "[$(date +%H:%M)] 定向补剂 $1 ← $(basename "$2") ‖ pool=$3" | tee -a "$LOG"
  node training/proto2/ppo-train.mjs --up="$2" --out="scratch/arms/$1.bak" --seed="$4" \
    --workers=4 --games=3000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --beadSpendW=0.30 --lamExp=0.35 --pfsp=1 --pfspTeamFrac=0.3 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 --arenaPool="$3" >"scratch/logs/AB5-train-$1.log" 2>&1
  local rc=$?
  [ $rc -eq 0 ] || { echo "   ⛔ 补剂失败 rc=$rc ‖ $(tail -1 "scratch/logs/AB5-train-$1.log" | cut -c1-120)" | tee -a "$LOG"; return 8; }
  echo "   补剂 rc=0 ‖ $(grep -oE '完成 耗时 [0-9.]+s' "scratch/logs/AB5-train-$1.log" | tail -1)" | tee -a "$LOG"
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --games=40 >"scratch/logs/AB5-2p-$1.log" 2>&1
  echo "   2P rc=$? ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/AB5-2p-$1.log" | tail -1) ‖ 挂: $(grep -E '不合格' "scratch/logs/AB5-2p-$1.log" | tr -s ' ' | cut -d' ' -f1-2 | tr '\n' ' ')" | tee -a "$LOG"
  node tools/pool-skill-report.mjs --candidate="scratch/arms/$1.bak" --stage=1 --out=scratch/skill-report >"scratch/logs/AB5-s1-$1.log" 2>&1
  echo "   Stage-1 rc=$? ‖ $(node -e "
    const fs=require('fs');const j=JSON.parse(fs.readFileSync('scratch/skill-report/$1.json','utf8'));const s=j.stage1;const cl=s.closure||{};
    const K=['mine','miniT','laserEye','firestorm','cannon','proto','transfer','taunt','armor','tank'];
    const v=(k)=>{const c=cl[k]||{};return c.readable?(100*c.rate).toFixed(0)+'%':'无票u'+(c.uses||0);};
    console.log('win '+s.winRate+' ‖ 键 '+K.filter(k=>Number(s.coverage[k]||0)>0).map(k=>k+':'+s.coverage[k]).join(' ')+' ‖ 珠 '+v('charge')+' ‖ 天火 '+v('firestorm'));
  ")" | tee -a "$LOG"
  node tools/pool-behavior-distance.mjs --candidate=scratch/skill-report/$1.json 2>&1 | grep -E "对现役最近|⇒" | head -2 | tee -a "$LOG"
}

dose AB5-C5K-LE2 scratch/arms/AB1-C5K-LE-R.bak 'names:mix,reflectmix,human:rule,pack:PG-CN' 9431 &
dose AB6-E60-LE2 scratch/arms/AB3-E60-LE-R.bak 'names:beadburst,reflectspam,human:rule,pack:PG-CN' 9432 &
wait
echo "[$(date +%H:%M)] 第五腿收工 ⇒ 判据：过门 + 目标键仍在 + 距离不落近重复档" | tee -a "$LOG"
