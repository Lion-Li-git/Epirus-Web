# RECIPE 2026-12-04 · 2P 配额单变量臂 E1

> 目的：A.2 矩阵判出 2P 池系统性弱在 `reflectmix / defreflectgun / beadburst / guardgun` 四个脚本尾巴；
> 本臂只改 2P 桌形配额，验证“把 2P 权重提回旧 `2:standard ×3` 量级”能否改善 2P 考卷，同时不伤 5P。

## 起点与变量

- 起点：`docs/artifacts/obs6-coldstart/EQ-S4-E9.bak`（v92 / S1o / obs6 / hid2=64；PROPOSAL A.3.1 推荐）。
- 唯一变量：`--arenaShapes` 的 2P 权重。当前默认 11 格为 2P 3 格（3/11=27%）；本臂给 `2:multi` 权重 3，
  `2:multi4` / `2:long` 各 1 ⇒ 2P 合计 5/13≈38%（旧 `2:standard ×3` 量级；非 2P 各格仍全部在，相对权重不变）。
- 其余配方全走 `ppo-train` 默认：`--games=6000 --workers=8 --seed=1204`，不额外加塑形/解锁。
- 输出：`scratch/arms/2PQUOTA-E1.bak`（只进 scratch，不自动入池）。

## 命令

node training/proto2/ppo-train.mjs \
  --up=docs/artifacts/obs6-coldstart/EQ-S4-E9.bak \
  --games=6000 --workers=8 --seed=1204 \
  --arenaShapes=2:multi@3,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi \
  --out=scratch/arms/2PQUOTA-E1.bak

## 预注册判据

- 2P 考卷：用 `tools/p2-exam-matrix.mjs` 同一 20 基准 × 40 局测新包；**至少**比起点多过 `reflectmix` 与 `defreflectgun` 两个基准，
  且 `beadburst/guardgun` 不出现新的 <50%。
- 2P 替身阶梯：新包作为 2P 池成员做 `probe-diff-ladder --n=2 --mode=multi --pool=1` 的 8 seed×1000；
  目标不是把 hard 台阶再拉大，而是不低于现池 38.14/42.08/48.59 的序与显著性。
- 5P 不回退：`probe-diff-ladder --n=5 --pool=1` 与 `eval-5p` 至少保持现读数；若 5P 明显回退即回滚。
- 旧门：2P 96.7 / 短 C .336 / 长 C .2555 / G5 16/4 / selftest 绿必须保持（按 A.3.1 预注册）。

## 成本

- PPO 6000 局 / 8 workers；按 `REPORT-2026-12-01` 的 39 g/s 估 ~3–5 分钟 rollout + 更新，整体先按 **5–10 分钟**报。
- 不写产品、不改 bundle、不改 index.html；产物只在 scratch。
## 结果（2026-12-04，已跑）

- 产物 `scratch/arms/2PQUOTA-E1.bak`：hid2=24 / 16,561 参数；6000 局 64.2s。
- 2P 考卷：reflectmix 2.5% → 100%，但 guardgun 30% → 20%、beadburst 97.5% → 52.5%；仍非全过。
- 2P 替身阶梯：hard/regular/simple 从“正常序”变成“序反 + 整体变弱”（hard 人类夺冠 ~72–76%）。
- 5P 40 局：59.3% → 65.9%，未看到回退（样本小，不作改进结论）。
- 判定：**拒绝**，见 `FINDING-2026-12-04-2p-quota-e1.md`；不扩容、不入池。
## E2（2026-12-04，已跑，接受候选）

- 先 `widen-pack` JN-DR → `scratch/arms/JN-DR-w64.bak`（19681/hid2=64，logit 差 0），同配额训练：
  `scratch/arms/2PQUOTA-E2-JN-w64.bak`。
- 2P 考卷：40 局 96.63/min55 过；100 局 96.95/min57 过；20/20 基准全过。
- 2P 阶梯 8 seed：hard 1.1–1.5 / regular 19.8–22.8 / simple 37.8–42.8；正常序。
- 5P：40 局 59.8%、100 局 59.5%（JN-DR 56.7%）。
- 判定：接受为 2P 候选；`promote --dry` 已 exit 0（5P 59.8%，五道地板/G4/G5 全过，未写盘）。Stage 1 union 17/self 13，失 taunt/guard、增 ring/reflect；不建议替 JN-DR 或硬塞 5P 池，详见 `FINDING-2026-12-04-2p-quota-e2.md`。
