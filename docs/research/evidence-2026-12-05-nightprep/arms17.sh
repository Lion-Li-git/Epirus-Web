#!/usr/bin/env bash
# arms17.sh —— 12-05 通宵班 P5：按"挂科格"点名喂天敌的 2P 收口（起点=P3 抛光后的覆盖臂）
#
# 为什么这样开：P3 四枚全部 2P 挂科（77.6%~88.1%，最差格 0%），但挂的格子各不相同——
#   P3d(tank线/重火/反弹混合/防反枪/破防) ‖ P3c(只有 tank线+重火) ‖ P3b(反弹混合/防反枪/珠爆)
#   而 N2 那次"抛光阶段点名天敌"是失败的，差别在它同时开了 `--unlock=tank` 且起点是 ecoMix 抛光过的 PG-CN。
#   本轮按 EXP15/16/22 的机制账（ppo-worker 的 useEco 分支 `continue` 会整程跳过固定天敌）
#   一律 --ecoMix=0 ⇒ 被点名的格子真的会出现在训练局里。
# 判线（跑前写死，同 PREREG §二）：③ 2P ≥17/20 且无基准 ≤50% ‖ ⑤ Arena B 相对起点 ≥−3pt
#   ‖ ② 目标键 stage1 格数相对起点 ≥−5（收口不许把练出来的键洗掉）
# ⚠ 名字表：`training/server/opp-pool.mjs` 里没有 `defreflectgun`（那是 2P 考卷侧的 bot 名，不是在册对手）
#   ⇒ 点名时用它自己的近邻 `guardgun`+`reflectmix` 顶位，别指望名字相似就能喂。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
SHAPES="2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1"

a() { # $1=name $2=up $3=names
  local name="$1" up="$2" names="$3"
  node training/proto2/ppo-train.mjs --up="$up" --workers=8 --seed=1207 --out="scratch/arms/$name.bak" \
    --games=4000 --ecoMix=0 --anchorKlW=0.06 --klCand=0.04 --payoffW=0.42 \
    --arenaShapes="$SHAPES" --arenaPool="names:$names,human:rule,pack:PG-CN,pack:PGW64-ECO3" \
    >"scratch/logs/$name.log" 2>&1
  echo "$(date +%H:%M) $name rc=$? ‖ $(tail -1 "scratch/logs/$name.log" | cut -c1-64)"
}

a P5a-P2B-NAMED scratch/arms/P3d-P2B2P-ECO00.bak tankline,heavyfire,reflectmix,guardgun,breakdef
a P5b-P2D-NAMED scratch/arms/P3c-P2D2P-ECO25.bak tankline,heavyfire
a P5c-P2C-NAMED scratch/arms/P3b-P2C2P-ECO25.bak reflectmix,guardgun,beadburst
echo "stream P5 收工 $(date +%H:%M)"
