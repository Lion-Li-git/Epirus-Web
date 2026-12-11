# FINDING · 2026-12-11 S7/P27/S8：克隆 A6W64 拿到真实强度，但 long 清场仍没学到

> 起点：`ANALYSIS-2026-12-11-pool-fieldA-behavior.md`——按池内过线包的实际行为（低承受/高胜率/短局长）而不是场A门线来找目标。
> 做法：S7 从 P6 起，用池内 `A6W64-MINE-PPO` 当 `pack:` 教师蒸馏；P27 = S7 接 P6 配方 PPO 18k；S8 = S7 再克隆 A6W64，并把 `5:long` 直接派给同一教师。

## 一、S7 / P27 读数

| 项 | S7（克隆） | P27（S7+PPO） | 教师 A6W64 |
|---|---:|---:|---:|
| 场A `atk` / `atk+refl` | — | **25.2% / 54.4%** | 25.4% / 57.6% |
| 场A 反弹次数 / 承受 / 胜率 / 局长 | — | **301 / 0.57 / 100% / 10.3** | 333 / 0.29 / 100% / 10.3 |
| 5P 980 局 1st | — | **57.4%** | 池内 hard，已有读数 |
| 真池 place multi / long | — | **73.96 / 79.58** | — |
| G4 long / G4 multi | 69.7 / 22.3 | **69.7 / 17.0** | **0 / 0** |
| G5 long / G5 multi | **70 / 10** | **72 / 14** | **0 / 0** |
| `promote --dry` | — | **2 项阻断（G4 long、G5 long）** | 全过 |

⇒ **行为克隆把“实际强度”克隆过来了**：P27 的场A行为与 A6W64 同档，5P 980 局 1st 57.4%、真池 place 74/80，远高于 P6（32.0/61.8、48/46）。
⇒ 但 **long 清场没有克隆过来**：S7 的 G5 long 已经是 70%，P27 仍 72%；教师 A6W64 是 0%。所以不是 PPO 冲掉的，是**蒸馏阶段就没学到**。

## 二、S8：专项 long 教师只补了一半

`S8 = S7 + A6W64 教师 + --shapeTeachers=5:long=pack:A6W64`，300 步。

| 项 | S8 | S7 | 线 |
|---|---:|---:|---:|
| G4 long | **52.7%** | 69.7% | ≤60 |
| G4 multi | 25.3% | 22.3% | ≤60 |
| G5 long | **55%** | 70% | ≤25 |
| G5 multi | **29%** | 10% | ≤25 |

⇒ 专项 long 教师把 G5 long 从 70 拉到 55，方向对，但**离 25% 还很远**；同时把 G5 multi 从 10 推到 29（反而越线）。**不是“再跑一遍 PPO”能解的**。

## 三、机制判断

- S7/P27 证明：用池内强包的**实际行为**做教师，可以拿到池内同档的场A/真池强度（P27 place 74/80），这比按 G4/G5 计数设计奖励有效得多。
- 但 long G5 考的是**“1 防席 + 4 个自己”的长程状态**；S7 的阶段一采集主要是 P6 的常规桌，A6W64 教师在这些状态里没有足够示范，学生学不到那条反射。S8 把 `5:long` 派给 A6W64 也只采到 368 个专项样本，仍不够。
- 这不是“奖励形状”问题，也不是“教师不行”（A6W64 自己 0%），是**状态覆盖/示范密度**问题。

## 四、下一步

1. 若继续：构造 **G5-long-like 的采集桌**（1 防席 + 4 自己、长程），让 A6W64 教师在这些状态上大量示范，再蒸馏/短 PPO；不要直接对 S8 再跑 PPO。
2. 若停：P27 是“实际强度很强、但 long 纯防御有真实弱点”的研究产物，不应入池；它证明行为克隆路线值得，但需要 long 专项课程。
3. 不再用场A 20% 线当训练目标；P27 的场A 54.4 已经和池内强包同档，真正的缺口是 long G5。

## 五、复现

```bash
# S7 克隆
node training/train.mjs --mode=supfit --up=docs/artifacts/Z0-P6-FIX.bak --teacher=pack:docs/artifacts/A6W64-MINE-PPO.bak ...
# P27 PPO（P6 配方）
node training/train.mjs --mode=ppo --up=scratch/arms/Z0-S7-A6CLONE.bak ...
# S8 long 专项
node training/train.mjs --mode=supfit --up=scratch/arms/Z0-S7-A6CLONE.bak --teacher=pack:docs/artifacts/A6W64-MINE-PPO.bak --shapeTeachers='5:long=pack:docs/artifacts/A6W64-MINE-PPO.bak' ...
```

产物：`scratch/arms/Z0-S7-A6CLONE.bak`、`Z0-P27-A6PPO.bak`、`Z0-S8-LONG.bak`；日志 `scratch/z0s7-a6clone.log`、`scratch/z0p27-a6ppo.log`、`scratch/z0s8-long.log`、`scratch/eval5p-p27.log`、`scratch/probe-pool-p27.log`。
