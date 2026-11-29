# PREREG · 2026-11-29 · `PROTO-W1`：hard 原型制控状态窗单键备份

> 立项时间：2026-11-29 14:20（UTC+8）。
> 基线：`v2.1.52`（`90e80f1a`），规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 方法论对账：`PROTO-H1` 已证明 `proto+holo` 双键高剂量蒸馏会在非零覆盖后触发 selftest3 腿 C 红；本臂只蒸 `proto`，且教师只在可反伤状态窗出牌，不重复该模板。

## 1. 固定配方

- 起点：`docs/artifacts/TK-FS4.bak`（绿色、hard 坦克/藤甲载体，long 场B 清场 1.99/局）。
- 主教师：`pack:docs/artifacts/TK-FS4.bak`，保留原行为与经济。
- 次级教师：`proto`，仅在本回合已声明伤害总和 ≥2，或残血（HP≤2）且至少有 1 点已声明伤害时出 `proto`；每局最多 2 次。
- 命令：

```text
node training/proto2/supfit-gd.mjs \
  --up=docs/artifacts/TK-FS4.bak \
  --teacher=pack:docs/artifacts/TK-FS4.bak \
  --teacher2=proto --teacher2keys=proto --teacher2frac=0.20 \
  --rareOnly=proto --rareFrac=0.25 \
  --rolloutMode=game --objective=cand --dagger=1 --snapEvery=1 \
  --keySplit=1 --shapeBal=1 --classPow=0.5 --classCap=6 \
  --groups=1200 --steps=120 --lr=0.00015 --seed=20261166 \
  --arenaPool=names:ringspam,beadburst,deepsaver,tankline,wall,heavyfire,guardgun,gunspam \
  --arenaShapes=2:standard@2,3:multi,5:multi,5:long@2,8:multi,8:long \
  --out=scratch/arms/PROTO-W1.bak
```

## 2. 验收

1. 首件与终点 `v:92 / S1o / 16561`，`selftest3` 六腿全绿。
2. Stage 1：`proto ≥ 3` 格、正兑现、`winRate ≥ 45%`、废珠 `≤ 60%`。
3. `tools/exam-fb.mjs --base=docs/artifacts/TK-FS4.bak --packs=<候选> --games=100 --mode=long`：候选场B 清场 `≥0.3/局`；与起点差值只作软检查，不新增 promote 阻断。
4. 考虑入池时：`promote --dry --support=2` 0 阻断、`90210/90211 seatKill=0`、四组难度阶梯保序。

## 3. 止损

- 首件或终点结构红：立即淘汰，不接 PG。
- 全部快照 `proto < 3` 或正兑现为 0：淘汰，不扫教师份额。
- 场B 清场 `<0.3/局`：不入池；保留 `T65-RINGBEAD`，记录状态窗假设失败。
