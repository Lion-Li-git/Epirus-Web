# RESULTS · 2026-11-29 · v2.1.55 难度阶梯数字修正

**结论：v2.1.55 CHANGELOG 的四行难度阶梯数字有抄列错误；已按 v2.1.56 同池复跑替换。权重、池、规则均未变。**

## 发现

- 原稿：`2p-legacy 2.7/9.2/12.5`、`2p-rule 0.2/5.8/13.7`、`5p-multi 2.6/8.1/12.4`、`5p-long 2.5/5.2/9.7`。
- 其中 `2p-legacy 2.7/9.2/12.5` 与当前 `5p-multi` 完全同形，属于 2P/5P 行抄列；`2p-rule 0.2/5.8/13.7` 没有对应来源。
- v2.1.54 的旧记录本来是正确的 `2p-legacy 22.6/23.9/24.9`、`2p-rule 36.2/40.3/50.3`；v2.1.55 只是换入 `TK-FIELD-H2`（原 `TK-PROTO-H2`），不可能把 2P 强度打到 0.2%。

## 复跑命令（当前 v2.1.56，池 35 枚）

```bash
node tools/probe-diff-ladder.mjs --pool=1 --n=2 --mode=standard --tiers=lv:hard,lv:regular,lv:sparring --games=600 --surrogate=rule
node tools/probe-diff-ladder.mjs --pool=1 --n=2 --mode=standard --tiers=lv:hard,lv:regular,lv:sparring --games=2400 --surrogate=legacy
node tools/probe-diff-ladder.mjs --pool=1 --n=5 --mode=multi --tiers=lv:hard,lv:regular,lv:sparring --games=600
node tools/probe-diff-ladder.mjs --pool=1 --n=5 --mode=long --tiers=lv:hard,lv:regular,lv:sparring --games=600
```

## 修正后的读数（困难 / 普通 / 简单，替身夺冠）

| 阶梯 | 困难 | 普通 | 简单 |
|---|---:|---:|---:|
| 2P rule（600g） | 36.2% | 42.2% | 54.3% |
| 2P legacy（2400g） | 22.6% | 24.1% | 25.0% |
| 5P multi（600g） | 2.7% | 9.2% | 12.5% |
| 5P long（600g） | 2.5% | 5.2% | 9.7% |

四组仍严格单调；2P legacy 的 hard–regular 只有约 1.4σ，属于真实窄阶梯，不是抄列问题。

## 影响

- 不改池、不改权重、不改规则、不改 bundle。
- v2.1.55 的入池结论与 `TK-FIELD-H2` 行为读数不受影响；只有文档中的四行阶梯数字被纠正。
- 后续 2P 验收应使用上表，不再引用 v2.1.55 原稿数字。