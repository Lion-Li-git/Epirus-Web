# HANDOFF · 2026-12-06 · 池分带重排（26 枚，hard 16→13 / soft 10→13）

> 用户要求：强带比软带多太多；两边数量接近，池覆盖率更高；skill-report 的未测包补掉；最后一次性做缓存戳。
> 池成员不变（仍 26 枚），只改 band 归属；分带真源 `champion-map/data/page/pool-members.tsv`。

## 一、重排前（v2.2.14）

| 带 | 枚数 | armor | tank | cannon | proto | miniT | mine | transfer | taunt | laserEye | firestorm |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| hard | 16 | 4 | 7 | 1 | 10 | 1 | 4 | 4 | 6 | 2 | 4 |
| soft | 10 | 3 | 2 | 3 | **0** | 4 | 2 | 2 | 1 | 3 | 4 |

⇒ soft 完全没有 proto；hard 有 10 枚 proto，但 miniT/激光眼只有 1–2 枚；两边都靠对方补缺。

## 二、重排后（13 / 13）

移动：
- hard→soft：`COMBO2P-TRANS-PPO`、`RGMNW64-MINE3-PPO`、`V2-ARM-CLEAN`、`V2-COMBO5K-P2`
- soft→hard：`PGW64-FIRE-C3-PPO`

| 带 | 枚数 | armor | tank | cannon | proto | miniT | mine | transfer | taunt | laserEye | firestorm |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| hard | 13 | 3 | 5 | 2 | 6 | 2 | 3 | 3 | 3 | 2 | 4 |
| soft | 13 | 4 | 4 | 2 | 4 | 3 | 3 | 3 | 4 | 3 | 4 |

- **两边都覆盖全部 10 个 §155 键**（重排前 soft 缺 proto；重排后无键为零）。
- 覆盖计数的最小值之和 30（重排前 21），池总覆盖不变（仍 9/10，cannon 4/5）。
- 强度均值（`arenaB-conditions` 的 `shortR`）：hard **0.694** / soft **0.453**，仍保持 hard > soft；移动后没有把软带变成强带。

## 三、skill-report 的未测包

- 页面原先唯一 `强度层未测` 是 `COMBO5K-MULTI-PPO`；本轮补跑 `pool-skill-report --stage=2 --pack=COMBO5K-MULTI-PPO`，已落盘并重烘页面；
- 现在 26 枚 skill-report 均有 Stage 2，`强度层未测` 计数 0。

## 四、阶梯与收尾

- 阶梯已重跑（1 seed × 1000 局/档，配对；**不是旧账的 8 seed**）：
  - 2P：`41.6% / 55.1% / 69.1%`，困难→普通 `+13.50±2.21pt`（6.1σ）、普通→简单 `+14.00±2.12pt`（6.6σ）；
  - 5P multi：`2.4% / 7.8% / 15.2%`，`+5.40±0.98pt`（5.5σ）/ `+7.40±1.42pt`（5.2σ）；
  - 5P long：`4.8% / 10.7% / 23.0%`，`+5.90±1.18pt`（5.0σ）/ `+12.30±1.63pt`（7.5σ）。
  ⇒ 6 个相邻台阶均严格正序且 ≥5.0σ；`tools/diff-ladder-claims.mjs` 的 sig/source/modes 已同步。
- skill-report：`COMBO5K-MULTI-PPO` 的 Stage 2 已补测并重烘；页面 `强度层未测`=0。
- 缓存戳已统一 `epirus233` → `epirus234`（index/pages.yml/pool-manifest）。
- 版本：v2.2.15（分带补丁，不改池成员）。