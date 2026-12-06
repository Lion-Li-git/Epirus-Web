#!/usr/bin/env bash
# night-b-cannon.sh —— B 组：把 cannon 从 4/5 推到 5/5（§155 唯一硬缺口）
#   起点 scratch/arms/V2-CAN-FREE.bak（白班遗产：cannon 16120 出手 ‖ 防御 28.8/攻击 17.0/集火 36.2
#   ‖ 90210 人席双过 ≤13% ‖ 2P 19/20，只挂 reflectmix 50.0%（门是"严格 >50%"，差 1 胜））
#   ⚠ 起点选 FREE 不选 FREE2：本班实测 **FREE2 的 selftest3 腿F 与 seed 无关**（bagua logit[0] 解析 -1.000
#     vs 数值 -1.034 是起点件自己的并列态），四个 seed 全被挡在门外；FREE/P2/R2/COND/PGW64-FIRE 五枚预检都 ✔。
#   配方按白班 §二B-2「补洞腿不锚着有洞的自己」：anchorKlW=0.01、不开 --mother、重 2:multi 打穿 reflectmix。
#   唯一变量 = --pfspTeamFrac（0 vs 0.3），每档 2–3 粒 seed（reflectmix 是"差 1 胜"，单粒读不出方向）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-b.log
mkdir -p scratch/logs scratch/arms
UP=scratch/arms/V2-CAN-FREE.bak

COMMON="--workers=8 --games=6000 --lr=2e-4 --pfsp=1 --isFix=1 --seqOutV2=1 --ecoMix=0 --payoffW=0.42 --wastePen=0.10 --lamExp=0.35 --beadSpendW=0.30 --clearW=0.25 --anchorKlW=0.01 --shapeKey=charge:-0.20,curse:-0.30,curse#blocked:-0.25 --arenaShapes=2:multi@5,5:multi@4,5:long@2"
LINEAGE='const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const m=JSON.parse(f(p+".meta.json","utf8"));const c=m.container||{};console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p,"utf8"))+" ‖ v="+c.v+" "+c.input+" hid2="+c.hid2+" params="+c.n+" ‖ 起点 "+String(m.parent||"?").replace(/^.*\//,"")+" ‖ teamFrac="+m.pfspTeamFrac+" wastePen="+m.wastePen);'

arm() { # $1=臂名 $2=teamFrac $3=seed
  echo "[$(date +%H:%M)] 训练 $1（teamFrac=${2:-未加} ‖ seed=$3）" >>"$LOG"
  node training/proto2/ppo-train.mjs --up="$UP" --out="scratch/arms/$1.bak" --seed="$3" $COMMON ${2:+--pfspTeamFrac=$2} >"scratch/logs/B-train-$1.log" 2>&1
  RC=$?
  echo "[$(date +%H:%M)]   $1 训练 rc=$RC ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/B-train-$1.log" | tail -1) ‖ $(grep -oE '完成 耗时 [0-9.]+s' "scratch/logs/B-train-$1.log" | tail -1)" >>"$LOG"
  if [ "$RC" -ne 0 ]; then echo "[$(date +%H:%M)]   ⛔ $1 不判（训练没出货：$(grep -oE '腿[A-Z] [^‖]*' "scratch/logs/B-train-$1.log" | tail -1 | cut -c1-60)）" >>"$LOG"; return 1; fi
  node -e "$LINEAGE" "scratch/arms/$1.bak" >>"$LOG" 2>&1
}

judge() { # $1=臂名
  [ -f "scratch/arms/$1.bak" ] || { echo "[$(date +%H:%M)]   $1 跳过判定（无产物）" >>"$LOG"; return 0; }
  local P="scratch/arms/$1.bak"
  node tools/promote-champion2p.mjs --pack="$P" --games=40 >"scratch/logs/B-2p-$1.log" 2>&1
  RC=$?
  echo "[$(date +%H:%M)]   $1 2P rc=$RC ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "scratch/logs/B-2p-$1.log" | tail -1) ‖ reflectmix $(grep -oE 'reflectmix +[0-9.]+%' "scratch/logs/B-2p-$1.log" | tail -1)" >>"$LOG"
  node tools/pool-skill-report.mjs --stage=1 --candidate="$P" --out=scratch/skill-report >"scratch/logs/B-s1-$1.log" 2>&1
  RC=$?
  node -e 'const{readFileSync:f}=require("fs");const KEYS=["armor","tank","cannon","proto","miniT","mine","transfer","taunt","laserEye","firestorm"];try{const j=JSON.parse(f("scratch/skill-report/"+process.argv[1]+".json"));const c=j.stage1.coverage;console.log("["+process.argv[1]+"] Stage1 rc=ok ‖ 键 "+KEYS.filter(k=>(c[k]||0)>0).map(k=>k+":"+(c[k]>999?"999+":c[k])).join("/")+" ‖ 并集 "+j.stage1.unionN);}catch(e){console.log("["+process.argv[1]+"] Stage1 rc=失败");}' "$1" >>"$LOG" 2>&1
}

arm B0a-T00-s7101 ''    7101
arm B0b-T00-s7102 ''    7102
arm B3a-T30-s7101 0.3   7101
arm B3b-T30-s7102 0.3   7102
arm B3c-T30-s7103 0.3   7103
judge B0a-T00-s7101
judge B0b-T00-s7102
judge B3a-T30-s7101
judge B3b-T30-s7102
judge B3c-T30-s7103

echo "[$(date +%H:%M)] B 组收工" >>"$LOG"
