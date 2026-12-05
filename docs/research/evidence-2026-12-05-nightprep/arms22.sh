#!/usr/bin/env bash
# arms22.sh —— 12-06 00:3x P10：对 P5a 剩下的三格再点一次名（第二腿，只看能否收敛）
#   P5a 的账：Arena B 未回 / 2P 平均 89.13%、挂科只剩 reflectmix 12.5 ‖ defreflectgun 47.5 ‖ beadburst 52.5
#   （上一腿 P3d 挂 5 格、平均 77.63 ⇒ 点名确实把 2P 往过门方向推了 11.5pt）
#   这一批只改两件事：天敌名单收窄到真挂的这三格 + 剂量 6000；其余配方与 P5 一字不动。
#   ⚠ 已知风险：`--ecoMix=0` 时固定天敌才会真的进训练局（ppo-worker 的 useEco 分支 continue，见 MEASUREMENTS §7.11），
#     而"抛光阶段点名天敌"在 N2 那臂曾把整体打坏——所以本批同时留 P10b 作为"不点名、只加剂量"的对照。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES="2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1"

a() { # $1=name $2=up $3=extra flags string
  local name="$1" up="$2"; shift 2
  node training/proto2/ppo-train.mjs --up="$up" --workers=6 --seed=1210 --out="scratch/arms/$name.bak" "$@" \
    >"scratch/logs/$name.log" 2>&1
  echo "$(date +%H:%M) $name rc=$? ‖ $(tail -1 "scratch/logs/$name.log" | cut -c1-52)"
}

a P10a-P5A-NAMED2 scratch/arms/P5a-P2B-NAMED.bak \
  --games=6000 --ecoMix=0 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$SHAPES" \
  --arenaPool="names:reflectmix,beadburst,reflectspam,guardgun,human:rule,pack:PG-CN,pack:TF-DEWASTE-A1"
a P10b-P5A-DOSEONLY scratch/arms/P5a-P2B-NAMED.bak \
  --games=6000 --ecoMix=0 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 --arenaShapes="$SHAPES"
echo "stream P10 收工 $(date +%H:%M)"
