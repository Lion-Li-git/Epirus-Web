#!/usr/bin/env bash
# night-x-hard-armor.sh —— 第六枚候选：**hard 带**成员原地升级加 armor（不再往 soft 带塞强包）
#   为什么改打 hard 带：第五批阶梯给出第一批"覆盖换梯度"信号（2P 普通→简单 +10.67 → **+7.35**），
#     而本班五笔里**有四笔落在 soft 带**（只有第三批 `V2-MINE-CLEAN → V2-MINE-ARM-PPO` 换的是 hard）⇒ 再进 soft 强包会继续压阶梯下沿。
#     反过来把 S-PGCN-9304-T30（win 0.4017）塞进 hard 也会压上沿（`PG-CN` 0.4525 → 0.4017）⇒ **唯一阶梯安全的加法是不换带位、只抬键数**。
#   为什么选 `PGW64-ECO3`：hard ‖ h64 ‖ win **0.4908**（带内中游）‖ 三键 `transfer:1 / taunt:1 / tank:5` ⇒
#     `transfer 8`、`taunt 9` 都不在线载上（退得起），`tank 13` 由新枚带 tank 接住；armor 注入正好补池里剩的那 2 票缺口。
#   配方逐字复用本班已验证的 C/T 链：注 armor 60 步（D-46）→ 一剂回血 6000 局（带 frac=0.3）→ 若死在少数几格就补**第二剂**。
#   ⚠ 已知代价：注入会把母本某个键洗掉（C 组洗掉过 laserEye:25）⇒ 必须先量新枚键面再决定顶谁，别默认顶母本。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-x.log
mkdir -p scratch/logs
LINEAGE='const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const m=JSON.parse(f(p+".meta.json","utf8"));const c=m.container||{};console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p,"utf8"))+" hid2="+c.hid2+" teamFrac="+m.pfspTeamFrac);'
prof() { node -e "const j=require('$PWD/scratch/skill-report/'+process.argv[1]+'.json');const c=j.stage1.coverage;const K=['cannon','proto','miniT','mine','transfer','taunt','laserEye','firestorm','armor','tank'];const cl=j.stage1.closure||{};console.log('   键面 win',j.stage1.winRate,'‖ 并集',j.stage1.unionN,'‖',K.filter(k=>(c[k]||0)>0).map(k=>k+':'+c[k]).join(' '),'‖ 珠',cl.charge&&((cl.charge.rate||0)*100).toFixed(1)+'%');" "$1" | tee -a "$LOG"; }
exam() { # $1=tag
  node tools/promote-champion2p.mjs --pack="scratch/arms/$1.bak" --games=40 >"scratch/logs/X-2p-$1.log" 2>&1
  local rc=$?
  echo "   2P rc=$rc ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/X-2p-$1.log" | tail -1)" | tee -a "$LOG"
  echo "   不合格基准：$(grep -E '不合格' "scratch/logs/X-2p-$1.log" | tr -s ' ' | tr '\n' ' ')" | tee -a "$LOG"
  node tools/pool-skill-report.mjs --stage=1 --candidate="scratch/arms/$1.bak" --out=scratch/skill-report >"scratch/logs/X-s1-$1.log" 2>&1
  prof "$1"
}
train() { # $1=起点 $2=tag $3=seed
  node training/proto2/ppo-train.mjs --up="$1" --out="scratch/arms/$2.bak" --seed="$3" \
    --workers=8 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --lamExp=0.35 --beadSpendW=0.30 --pfsp=1 --pfspTeamFrac=0.3 --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 >"scratch/logs/X-train-$2.log" 2>&1
  local rc=$?
  echo "   rc=$rc ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/X-train-$2.log" | tail -1)" | tee -a "$LOG"
  [ "$rc" -eq 0 ] || { echo "   ⛔ 训练失败（尾行 $(tail -1 "scratch/logs/X-train-$2.log" | cut -c1-90)）" | tee -a "$LOG"; return 1; }
  node -e "$LINEAGE" "scratch/arms/$2.bak" | tee -a "$LOG"
}

echo "[$(date +%H:%M)] ── X 组：PGW64-ECO3 注 armor 60 步" | tee -a "$LOG"
node training/proto2/supfit-gd.mjs --up=docs/artifacts/PGW64-ECO3.bak --out=scratch/arms/X-PGW64-ECO3-INJ.bak \
  --teacher="pack:docs/artifacts/PGW64-ECO3.bak" --teacher2=armor --teacher2frac=0.55 --objective=cand --dagger=1 \
  --lr=4e-4 --groups=3300 --shapeBal=1 --classPow=0.35 --steps=60 --seed=8801 >scratch/logs/X-inj.log 2>&1
echo "   注入 rc=$? ‖ $(grep -oE '学生自访留出.*armor [0-9]+%\([0-9]+\)' scratch/logs/X-inj.log | tail -1 | cut -c1-90)" | tee -a "$LOG"
train scratch/arms/X-PGW64-ECO3-INJ.bak X-PGW64-R9501 9501
exam X-PGW64-R9501
echo "[$(date +%H:%M)] 若上一格未过门 ⇒ 补第二剂（在册结论：注入后的正解是第二剂通用回血）" | tee -a "$LOG"
grep -q '过门 = 否' <(grep -oE '过门 = [是否]' scratch/logs/X-2p-X-PGW64-R9501.log) && {
  train scratch/arms/X-PGW64-R9501.bak X-PGW64-D2-9502 9502
  exam X-PGW64-D2-9502
}
echo "[$(date +%H:%M)] X 组收工 ⇒ 键面 + 过门都过才谈入池（顶谁按三本账现算）" | tee -a "$LOG"
