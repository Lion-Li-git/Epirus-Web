#!/usr/bin/env bash
# arms18.sh —— 12-06 00:1x P6：把 P4 学到的"教师迁移 + 自教师锚"用在对的学生身上
#
# 为什么换学生：P4 在 FS2-LE26 上证明了通路（armor 0→119），但那枚是**珠闭环 81% / 天火闭环 100%** 的包，
#   注入把珠闭环打到 3% ⇒ 换包等于赔一枚闭环包，裁量③"至少一面优势"抵不掉这条。
#   RD-PG 才是理想载体：11 枚零稀缺键成员里它 **珠 38% / 天火 —（本来就不是闭环包）**、2P 94.3、无独占键、win 45.2。
#   ⇒ 在它身上长出一个 `armor` 就是净 +1 目标键，闭环账一分不动。
#
# 判线（跑前写死，与 P4 同族）：
#   ① armor（或目标键）stage1 覆盖 0 → ≥30 格；② 母本 >0 的键臂上一格都不清零；
#   ③ 珠闭环 rate 不跌破在册线（0.50）——母本本就 0.38 未过线，所以这条只判"别把它练成更依赖囤珠"；
#   ④ win 相对母本 ≥−3pt；⑤ 2P ≥17/20 且无基准 ≤50%。
#   剂量轴是本轮的主变量：P4a(0.40) 清掉了 bigT，P4b(0.60) 全键保非零 ⇒ 份额之上再看**步数**能不能少洗深度。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
S=scratch/arms/P6-RDPG-w64.bak

a() { # $1=name  $2..=flags
  local name="$1"; shift
  node training/proto2/supfit-gd.mjs --up="$S" --objective=cand --dagger=1 --lr=4e-4 --groups=3300 \
    --shapeBal=1 --classPow=0.35 --seed=1206 --out="scratch/arms/$name.bak" "$@" \
    >"scratch/logs/$name.log" 2>&1
  echo "$(date +%H:%M) $name rc=$? ‖ $(tail -1 "scratch/logs/$name.log" | cut -c1-60)"
}

a P6a-RDPG-ARMOR180 --teacher="pack:$S" --teacher2=armor --teacher2frac=0.60 --steps=180
a P6b-RDPG-ARMOR060 --teacher="pack:$S" --teacher2=armor --teacher2frac=0.60 --steps=60
a P6c-RDPG-ARM-TNK  --teacher="pack:$S" --teacher2=armor --teacher2frac=0.45 --teacher3=tank --teacher3frac=0.30 --steps=180
a P6d-RDPG-SELFONLY --teacher="pack:$S" --steps=180
echo "stream P6 收工 $(date +%H:%M)"
