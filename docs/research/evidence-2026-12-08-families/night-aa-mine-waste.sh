#!/usr/bin/env bash
# night-aa-mine-waste.sh —— P0：把囤珠件 L-V2-MINE-CLEAN-R9201/9202 补一剂高 wastePen，看能不能一臂同时买三样
#   起点（都在盘上、2P 已过门、现行指纹 91d52371）：
#     R9201 = V2-MINE-CLEAN 注 armor 60 步 + 齐刷桌 0.3 回血 6000 局（wastePen 0.12）‖ 2P 97.13（最差 65.0）‖ mine:48 armor:72 tank:10 proto:6 cannon:1 ‖ win 0.4383
#             但 closure.charge 只有 **17%**、135 得珠里 **111 颗过期** ⇒ 它是囤珠件，直接入池等于把白班刚清的废珠问题换一枚带回来
#     R9202 同配方另一粒 seed ‖ 2P 97.75 ‖ mine:38 ‖ charge 14%
#   设计：**同一起点、同一 seed、只动 wastePen 一个数**（0.12 对照 ‖ 0.30 处方），两粒起点各一对 ⇒ 4 臂
#     处方依据 = 12-07 m10 四臂：同一格 beadburst 50.0 对"续训"和"beadSpendW 翻倍"都不动，只有 wastePen 0.12→0.30 推到 92.5 过门，
#     且顺带把 Stage-1 win 从 0.3983 回抬到 0.4608（⚠ 那是一粒起点证过的，所以这里补第二粒）。
#   判据（三样都要读，缺一样就又是一次"覆盖换难度"式的误读）：
#     ① 2P 过门与最差基准（别倒退）
#     ② closure.charge.rate 是否 ≥0.5 且 readable ⇒ 这决定它能不能**还珠票**（口径见 §155.2，与 promote 的密度口径不是同一把尺）
#     ③ Stage-1 win 与键账（mine 厚度是否还在 ⇒ 买的是"脱离零余量"）
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-aa.log
mkdir -p scratch/logs
arm() { # $1=tag $2=起点 $3=seed $4=额外旗标
  echo "[$(date +%H:%M)] $1 ← $2（seed=$3 ‖ $4）" | tee -a "$LOG"
  node training/proto2/ppo-train.mjs --up="$2" --out="scratch/arms/$1.bak" --seed="$3" \
    --workers=6 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --lamExp=0.35 --pfsp=1 --pfspTeamFrac=0.3 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 $4 >"scratch/logs/AA-train-$1.log" 2>&1
  local rc=$?
  [ "$rc" -eq 0 ] || { echo "   ⛔ 训练失败 rc=$rc ‖ $(tail -1 "scratch/logs/AA-train-$1.log" | cut -c1-100)" | tee -a "$LOG"; return 1; }
  echo "   训练 rc=0 ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/AA-train-$1.log" | tail -1)" | tee -a "$LOG"
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --games=40 >"scratch/logs/AA-2p-$1.log" 2>&1
  echo "   2P rc=$? ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/AA-2p-$1.log" | tail -1)" | tee -a "$LOG"
  echo "   不合格基准：$(grep -E '不合格' "scratch/logs/AA-2p-$1.log" | tr -s ' ' | tr '\n' ' ')" | tee -a "$LOG"
  node tools/pool-skill-report.mjs --pack="scratch/arms/$1.bak" --id="$1" --stage=1 --out=scratch/skill-report >"scratch/logs/AA-s1-$1.log" 2>&1
  echo "   Stage-1 rc=$? ‖ $(node -e "
    const fs=require('fs');const j=JSON.parse(fs.readFileSync('scratch/skill-report/$1.json','utf8'));const s=j.stage1;
    const ch=(s.closure||{}).charge||{};const b=s.bead||{};
    const K='cannon,proto,miniT,mine,transfer,taunt,laserEye,firestorm,armor,tank'.split(',');
    console.log('win '+s.winRate+' ‖ 键 '+K.filter(k=>Number(s.coverage[k]||0)>0).map(k=>k+':'+s.coverage[k]).join(' ')
      +' ‖ charge '+(ch.readable?Math.round(100*ch.rate)+'%(uses'+ch.uses+')':'不可读(uses'+(ch.uses||0)+')')
      +' ‖ 珠 得'+(((b.elecGained||0)+(b.boomGained||0)))+' 花'+(((b.elecSpent||0)+(b.boomSpent||0)))+' 过期'+(((b.elecExpired||0)+(b.boomExpired||0))));
  ")" | tee -a "$LOG"
}
arm AA-R9201-ctl  scratch/arms/L-V2-MINE-CLEAN-R9201.bak 9201 "--beadSpendW=0.30 --wastePen=0.12"
arm AA-R9201-wp30 scratch/arms/L-V2-MINE-CLEAN-R9201.bak 9201 "--beadSpendW=0.30 --wastePen=0.30"
arm AA-R9202-ctl  scratch/arms/L-V2-MINE-CLEAN-R9202.bak 9202 "--beadSpendW=0.30 --wastePen=0.12"
arm AA-R9202-wp30 scratch/arms/L-V2-MINE-CLEAN-R9202.bak 9202 "--beadSpendW=0.30 --wastePen=0.30"
echo "[$(date +%H:%M)] AA 组收工 ⇒ 读 ①过门 ②charge.rate≥0.5 且 readable ③win 与 mine 厚度，三样一起才算数" | tee -a "$LOG"
