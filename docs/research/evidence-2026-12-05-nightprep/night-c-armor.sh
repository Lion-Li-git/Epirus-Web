#!/usr/bin/env bash
# night-c-armor.sh —— C 组：armor/tank 往"半池"推（D-49 新口径），一石三鸟
#   做法 = **原地升级**：拿池内**已经带一串目标键但不带 armor** 的枚做 armor 注入 + 回血，
#   新枚保住母本的键并多出 armor（常顺带拖出 tank/proto/taunt），入池后**顶掉母本自己**
#   ⇒ N 不变（线不抬）‖ armor +1 ‖ 母本的键一票不丢。按 1/2 口径，这比"纯加入"快一倍
#   （加一枚：计数 +1 但线 +0.5；换一枚：计数 +1 线不动）。
#   选哪三枚：白班点名要清的三枚早班同质 PFSP（PFSP-A1-LES2 / PFSP-C1-CANMINE / PFSP-C2-CHAIN-P4）
#   ⇒ 清 legacy 与推 armor 是同一笔动作。
#   注入配方 = D-46（60 步 ‖ --teacher=pack:<self> --teacher2=armor --teacher2frac=0.55）
#   回血配方 = D-46 第二剂通用回血 + 白班的温和 wastePen 剂量；收尾腿带 --pfspTeamFrac（剂量见 A 组结论）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
LOG=scratch/logs/night-c.log
mkdir -p scratch/logs scratch/arms
TEAM=${TEAM:-0.3}

inject() { # $1=母本id
  echo "[$(date +%H:%M)] 注入 armor ← $1（60 步）" >>"$LOG"
  node training/proto2/supfit-gd.mjs --up="docs/artifacts/$1.bak" --out="scratch/arms/C-$1-INJ.bak" \
    --teacher="pack:docs/artifacts/$1.bak" --teacher2=armor --teacher2frac=0.55 --objective=cand --dagger=1 \
    --lr=4e-4 --groups=3300 --shapeBal=1 --classPow=0.35 --steps=60 --seed=8801 >"scratch/logs/C-inj-$1.log" 2>&1
  RC=$?
  echo "[$(date +%H:%M)]   C-$1-INJ 注入 rc=$RC ‖ $(grep -oE 'armor[^‖]*标签 [0-9]+/[0-9]+.*' "scratch/logs/C-inj-$1.log" | tail -1 | cut -c1-60)" >>"$LOG"
  [ "$RC" -eq 0 ] || echo "[$(date +%H:%M)]   ⛔ 注入失败（尾行：$(tail -1 "scratch/logs/C-inj-$1.log" | cut -c1-90)）" >>"$LOG"
}

LINEAGE='const{readFileSync:f}=require("fs");const{widOf}=require("./champion-map/pack-id.mjs");const p=process.argv[1];const m=JSON.parse(f(p+".meta.json","utf8"));const c=m.container||{};console.log("   血统 "+p.replace(/^.*\//,"")+" wid="+widOf(f(p,"utf8"))+" ‖ v="+c.v+" "+c.input+" hid2="+c.hid2+" params="+c.n+" ‖ 起点 "+String(m.parent||"?").replace(/^.*\//,"")+" ‖ teamFrac="+m.pfspTeamFrac+" wastePen="+m.wastePen);'
recover() { # $1=母本id $2=seed
  echo "[$(date +%H:%M)] 回血 $1（6000 局 ‖ teamFrac=$TEAM ‖ seed=$2）" >>"$LOG"
  node training/proto2/ppo-train.mjs --up="scratch/arms/C-$1-INJ.bak" --out="scratch/arms/C-$1-R$2.bak" --seed="$2" \
    --workers=8 --games=6000 --lr=2e-4 --ecoMix=0 --payoffW=0.42 --anchorKlW=0.06 --klCand=0.03 \
    --wastePen=0.12 --lamExp=0.35 --beadSpendW=0.30 --pfsp=1 --pfspTeamFrac="$TEAM" --isFix=1 --seqOutV2=1 \
    --arenaShapes=2:multi@3,5:multi@3,5:long@4 >"scratch/logs/C-train-$1-$2.log" 2>&1
  RC=$?
  echo "[$(date +%H:%M)]   C-$1-R$2 rc=$RC ‖ $(grep -oE '齐刷桌 [0-9]+/[0-9]+' "scratch/logs/C-train-$1-$2.log" | tail -1)" >>"$LOG"
  [ "$RC" -eq 0 ] || { echo "[$(date +%H:%M)]   ⛔ 回血失败（尾行：$(tail -1 "scratch/logs/C-train-$1-$2.log" | cut -c1-90)）" >>"$LOG"; return 1; }
  node -e "$LINEAGE" "scratch/arms/C-$1-R$2.bak" >>"$LOG" 2>&1
}

judge() { # $1=臂名
  local P="scratch/arms/$1.bak"
  node tools/promote-champion2p.mjs --pack="$P" --games=40 >"scratch/logs/C-2p-$1.log" 2>&1
  RC=$?
  echo "[$(date +%H:%M)]   $1 2P rc=$RC ‖ $(grep -oE '通过率 [0-9.]+%（[0-9]+/20[^）]*）' "scratch/logs/C-2p-$1.log" | tail -1)" >>"$LOG"
  node tools/pool-skill-report.mjs --stage=1 --candidate="$P" --out=scratch/skill-report >"scratch/logs/C-s1-$1.log" 2>&1
  RC=$?
  echo "[$(date +%H:%M)]   $1 Stage1 rc=$RC" >>"$LOG"
  node -e 'const{readFileSync:f}=require("fs");const KEYS=["armor","tank","cannon","proto","miniT","mine","transfer","taunt","laserEye","firestorm"];try{const j=JSON.parse(f("scratch/skill-report/"+process.argv[1]+".json"));const c=j.stage1.coverage;console.log("   "+process.argv[1]+" ‖ 键 "+KEYS.filter(k=>(c[k]||0)>0).map(k=>k+":"+(c[k]>999?"999+":c[k])).join("/")+" ‖ 并集 "+j.stage1.unionN);}catch(e){console.log("   "+process.argv[1]+" ‖ 无 Stage1 产物");}' "$1" >>"$LOG" 2>&1
}

for id in PFSP-C1-CANMINE PFSP-C2-CHAIN-P4 PFSP-A1-LES2; do
  inject "$id"
  [ -f "scratch/arms/C-$id-INJ.bak" ] || { echo "[$(date +%H:%M)] 跳过 $id（没有注入产物）" >>"$LOG"; continue; }
  recover "$id" 9101
  judge "C-$id-R9101"
done

echo "[$(date +%H:%M)] C 组收工" >>"$LOG"
