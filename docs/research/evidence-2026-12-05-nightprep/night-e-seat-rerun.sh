#!/usr/bin/env bash
# night-e-seat-rerun.sh —— 把 canonical 人席账在**当前规则指纹**下整池复测（先只 dry 出数，不动表）
#
# 为什么要它：12-06 14:03 的 v2.2.13 改过规则侧文件（`js/core/*` ‖ `js/train/policy*.js`，
#   今天只此一次），而 `champion-map/pool-seat-90210/90211.tsv` **没有指纹列**，
#   `check-canonical-seat.mjs` 只按 (id,mode,seed0) 键取数 ⇒ 带内 seatKill 现在是
#   "14:03 前的行" 与 "14:03 后的行" 混着比。实测已经撞上：
#   `seat-append --verify=COMBO5K-MULTI-PPO`（行写于 03:04）复算 = 8.5/2.0/8.5/7.0/3.5/8.5/8.5
#   而表里 = 5/0/11/1.5/1/5/5 ⇒ 系统性错位；同一把尺在 18:43 写的 `V2-COMBO5K-P2` 行基本逐格复现。
#
# 输出：scratch/seat-rerun.tsv（每行 = 一枚 × 一 seed × 一模式的 7 格 + 表里旧行，供人判读）
# 用法：bash night-e-seat-rerun.sh [--jobs=6] [--limit=N]；**它不写任何在册表**（全程 --dry）
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-nightprep
OUT=scratch/seat-rerun
LOG=/d/code/Epirus-Web/scratch/logs/night-e.log
mkdir -p "$OUT" scratch/logs
JOBS=${JOBS:-6}
: >"$LOG"

# 现役 26 枚 + 本班待入的 A1b（docs/artifacts 里已落盘）
IDS=$(node -e 'const{readFileSync:f}=require("fs");const t=f("champion-map/data/page/pool-members.tsv","utf8").split(/\r?\n/).filter(l=>l.trim()).slice(1);console.log(t.map(r=>r.split("\t")[0]).join(" ")+" V2-CAN-COMBO-PPO")')
echo "[$(date +%H:%M)] 待复测 $(echo $IDS | wc -w) 枚 ‖ jobs=$JOBS ‖ 指纹 $(node tools/rules-fingerprint.mjs | grep -oE '[0-9a-f]{8}')" >>"$LOG"

one() {
  local id="$1"
  node "$EV/seat-append.mjs" --id="$id" --pack="docs/artifacts/$id.bak" --seeds=90210,90211 --dry \
    >"$OUT/$id.dry" 2>&1
  local rc=$?
  echo "[$(date +%H:%M)] $id rc=$rc" >>"$LOG"
}
export -f one
export EV OUT LOG

echo "$IDS" | tr ' ' '\n' | xargs -P "$JOBS" -I{} bash -c 'one "$@"' _ {}

echo "[$(date +%H:%M)] 复测跑完 ⇒ 汇总" >>"$LOG"
node -e '
const{readFileSync:f,readdirSync:ls}=require("fs");
const CAN={};
for(const s of ["90210","90211"]){
  const t=f("champion-map/pool-seat-"+s+".tsv","utf8").split(/\r?\n/).filter(l=>l.trim());
  const h=t[0].split("\t");
  for(const l of t.slice(1)){const c=l.split("\t");CAN[c[0]+"\t"+c[2]+"\t"+c[4]]=c;}
  globalThis.HEAD=h;
}
const files=ls("scratch/seat-rerun").filter(x=>x.endsWith(".dry"));
let rows=0,changed=0,big=[];
for(const fn of files){
  const txt=f("scratch/seat-rerun/"+fn,"utf8");
  const id=fn.replace(/\.dry$/,"");
  for(const line of txt.split(/\r?\n/)){
    const m=line.match(/^\s*\(dry\)\s+(.+)$/); if(!m) continue;
    const c=m[1].split("\t"); rows++;
    const key=c[0]+"\t"+c[2]+"\t"+c[4], old=CAN[key];
    if(!old){changed++;continue;}
    let worst=0,wc="";
    for(let i=5;i<=11;i++){const d=Math.abs(Number(c[i])-Number(old[i]));if(d>worst){worst=d;wc=globalThis.HEAD[i];}}
    if(worst>0.05){changed++;if(worst>=5)big.push(id+"/"+c[2]+"/"+c[4]+" "+wc+" 表里 "+old.slice(5,12).join(",")+" ⇒ 现在 "+c.slice(5,12).join(","));}
  }
}
console.log("复测行 "+rows+" ‖ 与在册表至少差一格的行 "+changed+" 行");
console.log("差 ≥5pt 的格（前 14 条）:");
for(const b of big.slice(0,14))console.log("  "+b);
' 2>&1 | tail -20 | tee -a "$LOG"
echo "[$(date +%H:%M)] 汇总完（**在册表未改动**）" >>"$LOG"
