# PREREG · 2026-11-29 · `PROTO-W2`：可观测威胁窗单键备份

> 立项时间：2026-11-29 14:31（UTC+8）。
> 基线：`v2.1.52`（`90e80f1a`），规则指纹 `c61298e6`，夹具 `fx-pool1126d`。
> 与 `PROTO-W1` 的唯一差异：教师状态窗改为决策时真正可观测的字段；起点、份额、步数、seed、桌形全部不变。

## 1. 固定配方

- 起点与主教师：`docs/artifacts/TK-FS4.bak`。
- 次级教师：`proto`。逐对手估计威胁：上一手是伤害卡则取其伤害；上一手指向本席且 EP≥1 记 1；有电珠记 2；EP≥5 记 2。估计总和 ≥2，或本席 HP≤2 且总和 ≥1，或威胁对手 ≥2 时出 `proto`；每局最多 2 次。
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
  --out=scratch/arms/PROTO-W2.bak
```

## 2. 验收

1. 首件与终点 `selftest3` 六腿全绿。
2. 训练日志必须出现 `proto` 标签；首件 Stage 1 `proto ≥ 3` 格、正兑现、`winRate ≥ 45%`、废珠 `≤60%`。
3. 场B long `/局 ≥0.3`；对 `TK-FS4` 的差值只作软检查。
4. 考虑入池时：`promote --dry --support=2` 0 阻断、`90210/90211 seatKill=0`、四组难度阶梯保序。

## 3. 止损

- 首件或终点结构红：立即淘汰。
- `proto` 标签仍为 0，或全部快照 `proto <3` / 正兑现为 0：淘汰，不扫参。
- 场B `<0.3/局`：不入池。
