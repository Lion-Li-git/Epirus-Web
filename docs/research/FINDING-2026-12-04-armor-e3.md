# FINDING 2026-12-04 · E3 hard 藤甲/坦克（候选，但无干净 1 换 1）

## 装配

- 起点：`TK-TAC-C16`（widen 到 `scratch/arms/TK-TAC-C16-w64.bak`，19681/hid2=64，logit 差 0）。
- `ppo-train --games=6000 --workers=8 --seed=1206 --unlock=tank,armor,proto,cannon --unlockProb=0.3 --ecoMix=0.7 --dmgW=0.06 --clearW=0.04 --defTax=0.04`
  → `scratch/arms/E3-ARMOR-TK64.bak`；耗时 60.2s（99.7 g/s）。
- 默认桌形已含 2P@3（不另写）；2P 只记录。

## 读数

| 指标 | 基础 TK-TAC-C16 | E3 |
|---|---:|---:|
| 5P 1st（100 局） | 45.7% | **52.8%** |
| 5P 考卷（40 局） | — | 54.3% |
| 2P 考卷 | — | 75.75%，最低 0% |
| Stage1 union / self | — | 16 / 13 |
| armor / tank | — | 90 / 36 |
| proto / cannon | — | 0 / 0 |

`promote --dry` exit 0：五道地板 + G4/G5 全过；G5 带档 long 2%、multi 0%。
训练环计数 `armor 13,875 / tank 2,538 / proto 2,751 / cannon 122`，但 Stage1 **proto/cannon 覆盖仍为 0**；
即“训练里出过手”不等于“考卷上稳定覆盖”。

## 1 换 1 分析

- hard 的 armor 只有 `TAR9W64-FIX`（armor 89 / tank 42 / union 19）；E3 是第二枚 hard armor，但 union 16，替 TAR9 会掉覆盖。
- 替 `LES2W64-BEAM-C4-PPO`（union 13）或 `FS-PPO-6K`（union 15）会丢 laser/firestorm（laserEye 已 7/36，firestorm 10/36），
  不是“净增覆盖”。
- 替其他 hard 位会丢该位的独占技能（TMW 的 taunt/chain、TAR9 的 armor/tank、RGMN 的 mine 等）。

## 判定

**E3 不进池。** 它证明 hard armor/tank 可以练出来（5P 也高于母本），但没有补上 proto/cannon 两个真正的缺口，
也没有低代价替换位；留作 reserve/研究候选，不做 `pool-add`。

## 对后续方案的影响

- E4 不应再重复“从 TK-TAC 解锁 proto/cannon”——这条已经证明 Stage1 覆盖不跟随训练计数。
- 优先从**已有 proto/cannon 载体**起：`TFW64-COMBO-PPO`（proto 81）或 `PROTW64-ECO3-PPO`（proto 12/tank 11）或 `PGCNW64-FIRE-C1-PPO`（cannon 16）。
- 目标改为：先补 proto/cannon 覆盖，再考虑 armor/tank 的第二载体；1 换 1 只在覆盖审计通过后做。
