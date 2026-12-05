#!/usr/bin/env bash
# arms55.sh —— 12-06 05:0x P46：治"long 模式被反弹流人类原型打穿"这一族格子
#
# 现场（canonical 人席表，两粒 seed 同号一致，不是抽样运气）：
#   `RINGW64-ARM-TANK-PPO` long 反弹/攒反/重火 = **54.5 / 54.5 / 54.5**（seed90210）‖ 49.5×3（seed90211）
#   `TFW64-SIX-SOFT-PPO`   long 反弹/攒反/重火 = **35.0 / 35.0 / 35.0**（90210）‖ 34.5×3（90211）
#   对照 `P18AW64-ARM-TANK-PPO`（同法同键、armor:96 最高）long 最大格只有 4.5 ⇒ **已入池**
# ⇒ 病根不是"armor 多"，是**母本**：`P18a` 这条线本来就不怕反弹，`RING-PPO-P2 / P40g1` 这两条线怕。
#   而这恰好是**能点名练的那一族**：`reflectspam / reflectmix / reflecttank` 都在 `OPP_SPECS` 里
#   （与 `defreflectgun` 不同——那个 12-06 才登记，见 D-45）。
# 腿形：3000 局 ‖ `--arenaShapes` 改成 **long 加权**（原批次是 multi 加权，格子正是在 long 才漏）
#   ‖ `--arenaPool=names:reflectspam,reflectmix,reflecttank` ‖ 锚 `anchorKlW=0.05 klCand=0.03 payoffW=0.42`
# 判线：先只判**人席**（`probe-human-seat` 两粒，long 最大格要 <25 才算脱离阈值区），过卷不许倒退；
#   人席没修好的就不必花后面的量具（AGENTS：空转要提前终止）。
set -u
R=/d/code/Epirus-Web
cd "$R" || exit 3
EV=docs/research/evidence-2026-12-05-nightprep
LONGSHAPES='2:long@6,2:multi@2,3:long@2,5:long@2,5:multi@1'

fix() { # $1=name $2=up
  node training/proto2/ppo-train.mjs --up="$2" --workers=6 --seed=1243 --out="scratch/arms/$1.bak" \
    --games=3000 --ecoMix=0 --anchorKlW=0.05 --klCand=0.03 --payoffW=0.42 --arenaShapes="$LONGSHAPES" \
    --arenaPool='names:reflectspam,reflectmix,reflecttank' >"scratch/logs/$1.log" 2>&1
  RC=$?
  echo "$(date +%H:%M) $1 训练 rc=$RC ‖ $(tail -1 "scratch/logs/$1.log" | cut -c1-40)"
  [ $RC -ne 0 ] && return 8
  node tools/probe-human-seat.mjs --packs="scratch/arms/$1.bak" --games=200 --modes=long --seed=90210 >"$EV/seatfix-$1-90210.log" 2>&1
  echo "$(date +%H:%M)   long 人席（90210）：$(grep -E "^ *long" "$EV/seatfix-$1-90210.log" | tail -1 | cut -c1-140)"
}

fix P46a-RING-RFL scratch/arms/P41b-RING-GEN.bak
fix P46b-SIX-RFL scratch/arms/P45a-g1D2.bak
echo "stream P46 收工 $(date +%H:%M)"
