#!/usr/bin/env bash
# night-ab3.sh —— 12-08 夜班第三腿：换母本重打两条零余量线（AB1/AB2 的教训都用上了）
#   AB1（V2-COMBO5K-P2 注 laserEye）判负：2P 91.56%，唯一挂格 mix=45%（其余 100%）——母本"极端进攻低防"被注入放大。
#     ⇒ 教训：**母本的短板会传染**。这次两枚母本都选六键冗余且 2P 起点高的：
#   AB3 = V2-E3B-F60-PPO（2P 97.88 最差 77.5 ‖ 珠 uses3 无票 ‖ 天火 uses0 ‖ 不在夹具窗口）注 laserEye ⇒ 顶母本 ⇒ laserEye 5→6
#   AB4 = V2-ECO3-ARM-PPO（2P 98.00 最差 80.0 ‖ 珠 uses18 无票 ‖ 天火 uses0 ‖ 不在夹具窗口）
#         键 cannon:6/armor:70/tank:61 全在余量内（退它 cannon 8→7 armor 13→12 tank 14→13 都不破线）注 mine ⇒ mine 5→6
#   AB4 的 mine 通路按本夜查明的机制重配：`--teacher2=mine` 不存在，ration 教师的地雷支路在采集里出 0 颗
#     （探针 scratch/mine-cand-probe.mjs：candidatesFor 只在 0.6% 的拍里给地雷，而 V2-CMINE-CLEAN4 是 11.4%；引擎 legalActions 是 100%）
#     ⇒ 改用 **地雷载体做 teacher2** + `--rareOnly=mine --rareFrac=0.85` 靶向富集，并在地雷标签 <25 时**不烧 6000 局**。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-ab3.log
mkdir -p scratch/logs scratch/arms

inj() { # $1=臂名 $2=母本 $3=额外旗标 $4=seed
  local P="docs/artifacts/$2.bak"
  echo "[$(date +%H:%M)] 注入 ← $2（$3）" | tee -a "$LOG"
  node training/proto2/supfit-gd.mjs --up="$P" --out="scratch/arms/$1-INJ.bak" --teacher="pack:$P" \
    --objective=cand --dagger=1 --lr=4e-4 --groups=3300 --shapeBal=1 --classPow=0.35 --steps=60 --seed="$4" \
    --arenaShapes=5:multi@3,5:long@3,3:multi@2,2:multi@2 $3 >"scratch/logs/AB3-inj-$1.log" 2>&1
  local rc=$?
  [ $rc -eq 0 ] || { echo "   ⛔ 注入失败 rc=$rc ‖ $(tail -1 "scratch/logs/AB3-inj-$1.log" | cut -c1-120)" | tee -a "$LOG"; return 8; }
  echo "   注入 rc=0 ‖ $(grep -o '教师标签的种类：.*' "scratch/logs/AB3-inj-$1.log" | tail -1 | cut -c1-190)" | tee -a "$LOG"
  echo "   ⚑ rareOnly 回退：$(grep -o 'rareOnly 缺货平滑回退正常：.*' "scratch/logs/AB3-inj-$1.log" | tail -1) ‖ 组级轮替：$(grep -o '组级教师轮替：.*' "scratch/logs/AB3-inj-$1.log" | tail -1 | cut -c1-120)" | tee -a "$LOG"
}

rec() { # $1=臂名 $2=seed
  node training/proto2/ppo-train.mjs --up="scratch/arms/$1-INJ.bak" --out="scratch/arms/$1-R.bak" --seed="$2" \
    --workers=5 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --beadSpendW=0.30 --lamExp=0.35 --pfsp=1 --pfspTeamFrac=0.3 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 >"scratch/logs/AB3-train-$1.log" 2>&1
  local rc=$?
  [ $rc -eq 0 ] || { echo "   ⛔ 回血失败 rc=$rc ‖ $(tail -1 "scratch/logs/AB3-train-$1.log" | cut -c1-120)" | tee -a "$LOG"; return 8; }
  echo "   回血 rc=0 ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/AB3-train-$1.log" | tail -1) ‖ $(grep -oE '完成 耗时 [0-9.]+s' "scratch/logs/AB3-train-$1.log" | tail -1)" | tee -a "$LOG"
  node -e 'const{widOf}=require("./champion-map/pack-id.mjs");const fs=require("fs");const p=process.argv[1];
    const m=JSON.parse(fs.readFileSync(p+".meta.json","utf8"));const c=m.container||{};
    console.log("   血统 wid="+widOf(fs.readFileSync(p,"utf8"))+" ‖ v="+c.v+" "+(c.input||"?")+" hid2="+(c.hid2||"?")+" params="+(c.n||"?")+" ‖ 起点 "+String(m.parent||"?").replace(/^.*\//,""));' "scratch/arms/$1-R.bak" | tee -a "$LOG"
}

judge() { # $1=臂名
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1-R.bak" --games=40 >"scratch/logs/AB3-2p-$1.log" 2>&1
  echo "   2P rc=$? ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/AB3-2p-$1.log" | tail -1) ‖ 挂: $(grep -E '不合格' "scratch/logs/AB3-2p-$1.log" | tr -s ' ' | cut -d' ' -f1-2 | tr '\n' ' ')" | tee -a "$LOG"
  node tools/pool-skill-report.mjs --candidate="scratch/arms/$1-R.bak" --stage=1 --out=scratch/skill-report >"scratch/logs/AB3-s1-$1.log" 2>&1
  echo "   Stage-1 rc=$? ‖ $(node -e "
    const fs=require('fs');const j=JSON.parse(fs.readFileSync('scratch/skill-report/$1.json','utf8'));const s=j.stage1;const cl=s.closure||{};
    const K=['mine','miniT','laserEye','firestorm','cannon','proto','transfer','taunt','armor','tank'];
    const v=(k)=>{const c=cl[k]||{};return c.readable?(100*c.rate).toFixed(0)+'%':'无票u'+(c.uses||0);};
    console.log('win '+s.winRate+' ‖ 键 '+K.filter(k=>Number(s.coverage[k]||0)>0).map(k=>k+':'+s.coverage[k]).join(' ')+' ‖ 珠 '+v('charge')+' ‖ 天火 '+v('firestorm'));
  ")" | tee -a "$LOG"
}

(
  inj AB3-E60-LE V2-E3B-F60-PPO "--teacher2=lasereye --teacher2frac=0.55" 8821 && rec AB3-E60-LE 9421 && judge AB3-E60-LE
) &
(
  inj AB4-EC3A-MINE V2-ECO3-ARM-PPO "--teacher2=pack:docs/artifacts/V2-CMINE-CLEAN4.bak --teacher2frac=0.8 --teacher2keys=mine --rareOnly=mine --rareFrac=0.85" 8822
  rc=$?
  [ $rc -eq 0 ] || exit $rc
  SUP=$(grep -o "地雷=[0-9]*" scratch/logs/AB3-inj-AB4-EC3A-MINE.log | head -1 | tr -dc '0-9')
  echo "   地雷标签支持数=${SUP:-0}（<25 就不花回血）" | tee -a "$LOG"
  [ -n "$SUP" ] && [ "$SUP" -ge 25 ] || { echo "   ⛔ 地雷支持不足 ⇒ 停 AB4" | tee -a "$LOG"; exit 9; }
  rec AB4-EC3A-MINE 9422 && judge AB4-EC3A-MINE
) &
wait
echo "[$(date +%H:%M)] AB3 腿收工 ⇒ 判据：2P 过门 + 目标键>0 + 母本原有票不丢 + 与现役 JSD 不算近重复" | tee -a "$LOG"
