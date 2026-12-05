#!/usr/bin/env bash
# arms49.sh —— 12-06 03:4x P40：armor 注入的"剂量 × 回血"网格 + 三枚干净载体的平行臂
#
# 依据（都是本夜量出来的，不是猜的）：
#   ① **一次注入会顺手长出别的键**：`P26b2`（只注入 armor）出来的是 armor:91 ‖ tank 0→11 ‖ proto/transfer/taunt 全在
#      ‖ `P6b` 也是 armor 92 + tank 0→35 + cannon 0→2。⇒ **armor 这条腿的产出键数最高**，而 armor 正好是差 5 枚最狠的缺口。
#   ② **串行注入是覆盖不是累加**：`P38b2`（armor→cannon→回血）留下 cannon:53 而 **miniT 被后一腿洗掉**（P38a2 也没有 miniT）。
#      ⇒ 别把"多键"设计成"多次注入"，要设计成"注入一枚会带动一串的键"。
#   ③ **回血剂量同时决定"键留不留"和"考卷塌不塌"**，而这两个方向是**反的**（§三 的剂量账 + `P38a2` 只差 miniT 却挂两格）。
#      ⇒ 这一批就是那根轴的第一次真网格：回血 1000 / 4000 / 8000 局，看考卷与键各自怎么变。
#   ④ 训练腿便宜（4000 局 ≈ 45 秒），贵的是判卷（≈ 1 分钟）⇒ 撒网 + 用 2P 考卷筛（D-39 的③）。
# 载体：`TFW64-COMBO-PPO`（本班唯一证明过"注入后还能 20/20"的母本）做网格；
#   `PROTW64-X1-SOFT2 / PROTW64-H2-SOFT / RING-PPO-P2-W64` 做平行臂（都是池里 0 缺口键或近 0 的软端，练成即净增）。
# 判线同 D-39/D-42：③ 2P 20/20 且无基准 ≤50% 才继续花 Stage-1 之后的量。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
SHAPES='2:multi@6,2:multi4@1,2:long@2,3:multi@1,5:multi@1,5:long@1'
EV=docs/research/evidence-2026-12-05-nightprep

sup() { # $1=name $2=base $3=key $4=steps
  node training/proto2/supfit-gd.mjs --up="$2" --teacher="pack:$2" --teacher2="$3" --teacher2frac=0.55 \
    --objective=cand --dagger=1 --lr=4e-4 --steps="$4" --groups=3300 --shapeBal=1 --classPow=0.35 --seed=1237 \
    --out="scratch/arms/$1.bak" >"scratch/logs/$1.log" 2>&1
}
rec() { # $1=name $2=sup产物 $3=games —— 先 200 局探针（腿C），过了再投真剂量
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1237 --out="scratch/arms/$1-probe.bak" \
    --games=200 --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1-probe.log" 2>&1 || { echo "$(date +%H:%M) $1 探针挡下（腿C）⇒ 不投算力"; return 9; }
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1237 --out="scratch/arms/$1.bak" \
    --games="$3" --ecoMix=0 --anchorKlW=0.04 --klCand=0.03 --payoffW=0.42 --arenaShapes="$SHAPES" \
    >"scratch/logs/$1-R.log" 2>&1
  echo "$(date +%H:%M) $1 games=$3 完成"
}
screen() { # $1=name —— 考卷 + Stage-1（都便宜），过不过都要留痕
  local p="scratch/arms/$1.bak"
  [ -f "$p" ] || return 0
  node tools/promote-champion2p.mjs --pack="$p" --dry --games=40 >"$EV/2p-$1.log" 2>&1
  node tools/pool-skill-report.mjs --stage=1 --candidate="$p" --out=scratch/skill-report >"$EV/s1-$1.log" 2>&1
  echo "$(date +%H:%M) 判 $1 ‖ $(grep -oE '平均 = [0-9.]+%   最差基准 = [0-9.]+%   过门 = [是否]' "$EV/2p-$1.log" | tail -1) ‖ 挂: $(grep -E '≤50% 不合格' "$EV/2p-$1.log" | awk '{print $1"="$2}' | tr '\n' ' ')"
}

# ── 网格：同一母本、同一键（armor，60 步），只动回血剂量
sup P40g-CMB-ARM60 docs/artifacts/TFW64-COMBO-PPO.bak armor 60
if [ -f scratch/arms/P40g-CMB-ARM60.bak ]; then
  rec P40g1-ARM60-K1 scratch/arms/P40g-CMB-ARM60.bak 1000
  rec P40g2-ARM60-K4 scratch/arms/P40g-CMB-ARM60.bak 4000
  rec P40g3-ARM60-K8 scratch/arms/P40g-CMB-ARM60.bak 8000
fi

# ── 平行臂：三枚"0 缺口键"的池成员，armor 60 步 + 4000 局回血
for pair in "PROTW64-X1-SOFT2:P40a-X1" "PROTW64-H2-SOFT:P40b-H2"; do
  id=${pair%%:*}; nm=${pair##*:}
  sup "$nm-ARM" "docs/artifacts/$id.bak" armor 60
  rec "$nm-ARM-R" "scratch/arms/$nm-ARM.bak" 4000
done
sup P40c-RING-ARM2 scratch/arms/RING-PPO-P2-W64.bak armor 60
rec P40c-RING-ARM2-R scratch/arms/P40c-RING-ARM2.bak 4000

# ── 收网：逐枚判卷（过卷的进 Stage-2/人席/Arena B）
for n in P40g1-ARM60-K1 P40g2-ARM60-K4 P40g3-ARM60-K8 P40a-X1-ARM-R P40b-H2-ARM-R P40c-RING-ARM2-R; do screen "$n"; done
echo "stream P40 全收工 $(date +%H:%M)"
