#!/usr/bin/env bash
# night-t-ladder-batch4.sh —— 第四批 8-seed 阶梯复测（池第四次变动 ⇒ sig 又过期，必须先归档旧批日志再跑）
#   为什么要先归档：`night-j2-agg.mjs` 是 glob scratch/ladder8/*.log ⇒ 上一批的日志留着就会**混进同一张聚合表**，
#   得到的"均值"其实是两批混合读数（这正是 §8「新尺=新列族」要防的那类事）。归档而不是删除（AGENTS §24）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
ARC=scratch/ladder8-archive
mkdir -p "$ARC"
n=$(ls scratch/ladder8/*.log 2>/dev/null | wc -l)
if [ "$n" -gt 0 ]; then
  d="$ARC/batch-$(date +%m%d-%H%M)"
  mkdir -p "$d" && mv scratch/ladder8/*.log "$d"/ && echo "归档 $n 份旧日志 ⇒ $d"
fi
bash docs/research/evidence-2026-12-05-nightprep/night-j2-ladder.sh
