#!/usr/bin/env bash
# night-ab-thinlines.sh —— 12-08 夜班 AB 组：各买一条零余量线，走 D-46「原地升级顶母本」
#
#   为什么不是 AA 组那条路：AA 四臂（同一起点注 armor + 只动 wastePen）全部与现役 V2-MINE-ARM-PPO 近重复
#     （JSD 0.0116–0.0300，阈值 <0.02 即"近乎同形"，现役池内最像的一对是 0.0041）⇒ 入池等于把用户点名要防的重复再买一份。
#     而且 wastePen 0.12→0.30 那个处方在本组起点上不成立（charge 25%→26%、21%→**12%**，mine 厚度腰斩 37→16、31→18）。
#   普查（scratch/thin-keys-scan.cjs）：整个在册库里带 ≥2 条 mine/miniT/laserEye 的只有 3 枚，无一枚三面全带
#     ⇒ "一枚买三条线"没有起点，改成一枚买一条，且**必须顶母本**（N 不抬 ⇒ 线不抬 ⇒ 别把别的格子逼破线）。
#
#   母本选择（三本账手工核过，AGENTS：闭环那本不在任何门上）：
#     AB1 = V2-COMBO5K-P2（soft，Arena B −2.5 是本池最弱，珠 uses1 无票 ‖ 天火 uses0 无票，键全冗余，不带 mine/miniT/laserEye/firestorm）
#           注 laserEye ⇒ 顶掉自己 ⇒ laserEye 5→6（脱离零余量），其余线一票不丢。
#     AB2 = V2-E3B-F60-PPO（soft，珠 uses3 无票 ‖ 天火 无票，白班留痕"珠未闭环 花珠率 0.0%"，cannon:12/armor:77/tank:29 都在母本线上冗余）
#           注 mine ⇒ 顶掉自己 ⇒ mine 5→6。
#     ⛔ 不选 COMBO2P-TRANS-PPO：它是夹具窗口 fx-pool1206c 的 soft.slice(0,1)，动它要 bump fixtureKey + 26 枚全量 Stage-1 重扫（AGENTS §10 在册锚）。
#     ⛔ 不选 V2-ARM-CLEAN / PFSP-C1-CANMINE / PFSP-C2-CHAIN-P4：分别持有珠票 54.2% / 天火票 100% / laserEye:1+miniT:47 的零余量票，退它要先还票。
#
#   键名教训（本笔现读）：`--teacher2=mine` **不存在** —— 12-06 的 arms57.sh P48c「注 mine」被 supfit-gd 教师名单响亮闸直接拒（scratch/logs/P48c-P18A-MINE.log 尾行原文）。
#     mine 标签只住在 ration* 教师族里（supfit-gd.mjs:788-789，且要求 aliveN≥4 ⇒ 采集桌形必须含 5 人局），池真空专用剂量是 ration6b（mine:2）。
#   判线顺序（便宜的先）：注入标签数 → 2P 考卷 → Stage-1 键账与闭环票 → 才花 canonical 两粒 + Arena B。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-ab.log
mkdir -p scratch/logs scratch/arms

inj() { # $1=臂名 $2=母本id $3=teacher2 $4=seed
  local P="docs/artifacts/$2.bak"
  echo "[$(date +%H:%M)] 注入 ← $2 教师=$3（60 步 ‖ seed=$4）" | tee -a "$LOG"
  node training/proto2/supfit-gd.mjs --up="$P" --out="scratch/arms/$1-INJ.bak" \
    --teacher="pack:$P" --teacher2="$3" --teacher2frac=0.55 --objective=cand --dagger=1 \
    --lr=4e-4 --groups=3300 --shapeBal=1 --classPow=0.35 --steps=60 --seed="$4" >"scratch/logs/AB-inj-$1.log" 2>&1
  local rc=$?
  [ $rc -eq 0 ] || { echo "   ⛔ 注入失败 rc=$rc ‖ $(tail -1 "scratch/logs/AB-inj-$1.log" | cut -c1-120)" | tee -a "$LOG"; return 8; }
  echo "   注入 rc=0 ‖ $(grep -oE '开火线支持数：.*' "scratch/logs/AB-inj-$1.log" | tail -1 | cut -c1-90)" | tee -a "$LOG"
}

rec() { # $1=臂名 $2=seed
  node training/proto2/ppo-train.mjs --up="scratch/arms/$1-INJ.bak" --out="scratch/arms/$1-R.bak" --seed="$2" \
    --workers=5 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --beadSpendW=0.30 --lamExp=0.35 --pfsp=1 --pfspTeamFrac=0.3 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 >"scratch/logs/AB-train-$1.log" 2>&1
  local rc=$?
  [ $rc -eq 0 ] || { echo "   ⛔ 回血失败 rc=$rc ‖ $(tail -1 "scratch/logs/AB-train-$1.log" | cut -c1-120)" | tee -a "$LOG"; return 8; }
  echo "   回血 rc=0 ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/AB-train-$1.log" | tail -1)" | tee -a "$LOG"
  node -e 'const{widOf}=require("./champion-map/pack-id.mjs");const fs=require("fs");const p=process.argv[1];
    const m=JSON.parse(fs.readFileSync(p+".meta.json","utf8"));const c=m.container||{};
    console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(fs.readFileSync(p,"utf8"))+" ‖ v="+c.v+" "+c.input+" hid2="+c.hid2+" params="+c.n+" ‖ 起点 "+String(m.parent||"?").replace(/^.*\//,""));' "scratch/arms/$1-R.bak" | tee -a "$LOG"
}

judge() { # $1=臂名
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1-R.bak" --games=40 >"scratch/logs/AB-2p-$1.log" 2>&1
  echo "   2P rc=$? ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/AB-2p-$1.log" | tail -1) ‖ 挂: $(grep -E '不合格' "scratch/logs/AB-2p-$1.log" | tr -s ' ' | cut -d' ' -f1-2 | tr '\n' ' ')" | tee -a "$LOG"
  node tools/pool-skill-report.mjs --pack="scratch/arms/$1-R.bak" --id="$1" --stage=1 --out=scratch/skill-report >"scratch/logs/AB-s1-$1.log" 2>&1
  echo "   Stage-1 rc=$? ‖ $(node -e "
    const fs=require('fs');const j=JSON.parse(fs.readFileSync('scratch/skill-report/$1.json','utf8'));const s=j.stage1;const cl=s.closure||{};
    const K='mine,miniT,laserEye,firestorm,cannon,proto,miniT,transfer,taunt,armor,tank'.split(',');
    const v=(k)=>{const c=cl[k]||{};return c.readable?(100*c.rate).toFixed(0)+'%':'无票('+c.uses+')';};
    console.log('win '+s.winRate+' ‖ 键 '+K.filter((k,i)=>i<10&&Number(s.coverage[k]||0)>0).map(k=>k+':'+s.coverage[k]).join(' ')+' ‖ 珠 '+v('charge')+' ‖ 天火 '+v('firestorm'));
  ")" | tee -a "$LOG"
}

arm() { inj "$1" "$2" "$3" "$4" && rec "$1" "$5" && judge "$1"; }
arm AB1-C5K-LE  V2-COMBO5K-P2  lasereye 8811 9411 &
arm AB2-E60-MINE V2-E3B-F60-PPO ration6b 8812 9412 &
wait
echo "[$(date +%H:%M)] AB 组收工 ⇒ 判据：①注入标签够 ②2P 过门 ③目标键>0 且母本原有票一格不丢" | tee -a "$LOG"
