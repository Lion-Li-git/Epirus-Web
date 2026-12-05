#!/usr/bin/env bash
# arms16.sh —— 12-05 通宵班 P4：教师迁移的"锚"扫描（结构性发现驱动）
#
# 为什么开这一批：23:4x 的 smoke 证明 `--teacher=armor` 能在**零先验**学生上把 armor 从 0 格打到 119 格
#   （60 步/300 组，18.6 秒）——这条是 §155.3 给零先验键留的唯一出口，也推翻了 11-30 "蒸馏全负" 的口径
#   （那批的起点是 `--noise=0` 死容量扩容件，见 memory「widen-pack --noise=0 是死容量」）。
#   但同一枚把学生的 **laserEye 53→0、firestorm 29→1** 洗没了 ⇒ 覆盖账上是"加一键减一键"，入池不成立。
#   所以本批只测一个问题：**怎么在长出新键的同时不洗掉旧键**（锚 = 学生自己当主教师，注入键走 teacher2 份额）。
#
# 判线（跑前写死）：
#   ① 目标键 stage1 覆盖 0 → ≥30 格；② 学生原有稀缺/特色键**一格都不清零**（母本 >0 的键，臂必须 >0）；
#   ③ 5P Stage1 win 相对母本 ≥−3pt；④ 2P 考卷 ≥17/20。
#   ①②任一条不过 ⇒ 该档判负并留痕；不许"目标键涨了"就当成功。
# 对照（AGENTS §18）：P4d = 只有自教师、不注入 ⇒ 分离"管线本身洗键" vs "注入通道洗键"。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
mkdir -p scratch/arms scratch/logs
BAL="2:multi,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi"
S=scratch/arms/P4-FS2LE26-w64.bak

a() { # $1=name $2..=flags
  local name="$1"; shift
  node training/proto2/supfit-gd.mjs --up="$S" --objective=cand --dagger=1 --lr=4e-4 --steps=180 --groups=3300 \
    --shapeBal=1 --classPow=0.35 --arenaShapes="$BAL" --seed=1206 --out="scratch/arms/$name.bak" "$@" \
    >"scratch/logs/$name.log" 2>&1
  echo "$(date +%H:%M) $name rc=$? ‖ $(tail -1 "scratch/logs/$name.log" | cut -c1-64)"
}

a P4a-LE26-ARMOR-F40 --teacher="pack:$S" --teacher2=armor --teacher2frac=0.40
a P4b-LE26-ARMOR-F60 --teacher="pack:$S" --teacher2=armor --teacher2frac=0.60
a P4c-LE26-ARMOR-LOW --teacher=armor --rareOnly=armor --rareFrac=0.5 --steps=20
a P4d-LE26-SELFONLY  --teacher="pack:$S"
echo "stream P4 收工 $(date +%H:%M)"
