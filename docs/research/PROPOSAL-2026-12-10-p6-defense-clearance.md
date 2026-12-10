# PROPOSAL · 2026-12-10 Z0-P6 的收口臂：补「破防/清场」，不碰激光眼

> 起点：真·零先验冷启动 `Z0-P6-FIX` 已把激光眼/爆珠/多样性跑通，但 `promote --dry` 仍有 **1 项阻断**：`G5[multi] 防席夺冠 29% > 25%`；另 `G4[long] 59.3%/60%`（余 0.7pt）、`2P mix 32.5%`。
> 本提案只给**一条主臂 + 一条备用**，不扫参、不改考卷、不改引擎。

## 一、诊断（为什么是“破防/清场”而不是激光眼）

- 两次独立 `promote --dry`（固定 seed）逐字相同：`G5[multi] 29%` 不是抽样噪声；`G4[long] 59.3%` 贴线。
- `G5` 是「4 席只防御不还手」：P6 的 `laserEye 2.6%` 已经 78.4% 打防席、`cannon 2.5%` 已经 89.7% 打最高 EP —— **克制覆盖率不差**，差的是**把纯防御场收掉**。
- P6 训练配方里 `clearW=0`、`defTax=0`、`wastePen=0.10`；防御占比在 P3 就被记过从 28.8% 缩到 13.2%。⇒ 缺的是“清场”信号，不是再抬激光眼。
- `2P mix 32.5%` 是独立的 2P 短板，**不塞进这条臂**，另记。

## 二、主臂 D1（最小单杠杆，从 P6 续 12k）

**唯一改动**：`clearW 0 → 0.20`，同时 `poolOppFrac 0.20 → 0.35`（更多真池高防包进 rollout；P6 的 `poolOppPreset=current` 已含 `P12a2-TANK-2P`/`DG-PG2-ECO-A6` 等高防包）。其余逐字沿用 P6。

```bash
node training/train.mjs --mode=ppo \
  --up=docs/artifacts/Z0-P6-FIX.bak \
  --tag=Z0-P7-D1 --seed=9706 --games=12000 --batch=96 --workers=6 \
  --lr=0.0003 --temp=0.5 --epochs=3 --minibatch=256 \
  --anchorBuf=400 --anchorKlW=0.06 --klCand=0.02 \
  --selfPlayFrac=0.2 --poolOppFrac=0.35 --poolOppPreset=current \
  --pfsp=1 --pfspTeamFrac=0.2 \
  --dmgW=0.02 --defTax=0 --wastePen=0.10 \
  --clearW=0.20 \
  --shapeKey=cannon3:0.08 --unlock=laserEye --unlockProb=0.08 \
  --payoffW=0.45 --crossFireW=0.35 \
  --arenaShapes='2:multi@3,3:multi@2,5:multi@3,5:long@2,8:multi@2' \
  --out=scratch/arms/Z0-P7-D1.bak
```

> ⚠ 实测：`--tag=` 只进 meta，不决定落盘名；不加 `--out=` 会落到 `scratch/arms/PPO-s<seed>.bak`（会覆盖同 seed 的旧产物）。D1 已按 `--out` 另存为 `scratch/arms/Z0-P7-D1.bak`。

- 预期时长：P6 的 18k 用了 213s（6 workers）⇒ 12k ≈ 2.5–3 min；之后 dry ≈ 4–5 min。
- 复现锁：`seed=9706`、`up=Z0-P6-FIX`、其余旗标同上；产物落 `scratch/arms/Z0-P7-D1.bak`。

## 三、判定（先写死，免得事后找理由）

| 项 | 通过线 | 备注 |
|---|---:|---|
| `G5[multi]` 防席夺冠 | **≤25%** | 主判据；两次 dry 同值才算 |
| `G4[long]` 最克格 | **≥62%** | 给 2pt 余量，不再贴 60 |
| `2P mix` | 记录，不并入主判 | 独立 2P 臂再修 |
| `5P 1st / place` | 不低于 P6（32.0 / 61.8，980g） | 允许 ±2pt 抽样 |
| `JSD` | ≥0.10 | 不要为了清场把多样性打没 |
| 真池 `soft/hard long place` | ≥46 / ≥44 | P6 为 48.1 / 46.5 |

**停手条件**：D1 两次 dry 仍 `G5[multi] >25%` ⇒ 不再扫 `clearW`，直接进 D2；D1 若过线但 `G4[long] <62%` ⇒ 只补 `beadburst/railgun` 对手，不回头调激光眼。

## 四、备用 D2（只在 D1 失败时开）

**思路**：从**阶段一**就把“纯防御场”喂进蒸馏，而不是只在 PPO 里加 `clearW`。

- 起点回到 `Z0-RAND-w64.bak`，`supfit-gd --objective=cand` 同 P6 的 S2 配方（`--shapeBal=1 --teacher=toolkit --teacher2=lasereye(...) --teacher3=cannon@0.15`），**加一个防御教师**：`--teacher4=wall@0.12`（若 `teacher4` 只吃键集合而不是脚本名，则改用 `toolkit` 里提高 `guard/wall` 局的比例；先跑 200 组小样验证 `teacher4` 接线，不通就退回 D1 的 `clearW` 路线）。
- 阶段二仍用 P6 的 PPO 配方 + `clearW=0.20`。
- 这条臂只回答“防御覆盖是不是蒸馏阶段就缺”，不回答 `2P mix`。

## 五、2P mix（单独记账）

P6 的 `2P 83.00%`（20×40，19/20 子项 >50，仅 `mix 32.5%`）比 P1 的 97.5% 差一截；这是 **2P 专项**，不在本臂里混。等 D1/D2 收口后单开一条 `--arenaShapes=2:multi@...` 的 2P 臂。

## 六、留痕与门

- P6 权重已拷到 `docs/artifacts/Z0-P6-FIX.bak`（含 `.meta.json`），scratch 原路径保留；D1/D2 产物仍落 `scratch/arms/`，过线后再拷。
- 代码改动（`ppo-worker.mjs` / `supfit-gd.mjs`）已过 `training/train.mjs --selftest`（selftest2/3 + 浏览器逐位同分全绿）与 `knobs --check`；提交前再跑 `gate-all --auto`。
- 不修改 `eval-5p`/池/引擎；判定只用 `promote --dry`、`probe-pool --place`、`eval-5p`。

## 七、执行记录（2026-12-10 晚）：D1/D2 全部判负

| 臂 | 改动 | 场A（含反弹） | 结果 |
|---|---|---:|---|
| D1 | P6 + `clearW=0.20` + `poolOppFrac=0.35` | 5.9% | 塌成被动（场B 0.04/局、G4 0.7/0） |
| D2a | P6 + `poolOppFrac=0.35`（clearW=0） | 6.3% | 同形塌 |
| D2b | P6 + 原配方续 12k（pool 0.2） | ~1.8% | 同形塌 ⇒ 不是 clearW/pool 的锅 |
| D2c | P6 + 4k / lr 1e-4 / anchor 0.12 | 13.1% | 仍 <20% |
| P8 | Z0-RAND → S3(fieldA，无 cannon) → PPO 18k | 15.1% | 防御 62.5%，仍被动 |
| P8b | Z0-RAND → S3c(cannon+fieldA) → PPO 18k | 14.0% | 两项阻断（F + 偏座 32pt） |
| P9 | S3c + PPO `defTax=0.03` | 8.2% | F 更低；defTax 不是解 |
| P10 | S3c + PPO `dmgW=0.10` | 19.8%（主动） | 贴线；完整 dry 前先看 G5 |
| P11 | S3c + PPO `dmgW=0.14` | 19.9%（主动）/ 33.2%（含反弹，过） | **完整 dry 反被「只防御」打穿：G4 long 71.7%、G5 long 73%、G5 multi 50%** ⇒ 场A 过线但破防能力崩，不是候选 |

⇒ **P6 在当前 PPO 配方下不可续训**；换教师/加场A教师/加 defTax 都救不回“被围殴还手”。P6 仍是唯一接近的候选（1 项 G5 multi 阻断），但**不能入池**；下一步应改奖励/目标（例如显式场A还手奖励、或换 PPO 正则），而不是继续加教师/数据。

## 八、性能：批量并发 dry 工具

- 新工具 `tools/promote-dry-batch.mjs`：`node tools/promote-dry-batch.mjs --jobs=2 [--skip-gate-drafts] <pack1> <pack2>`，多枚候选并发跑 `promote --dry`，按包落 `scratch/dry-batch/*.log`。
- 实测：两枚 `--skip-gate-drafts`（各约 41s）并发总耗时 **41.5s**（顺序约 82s）。
- 单枚完整 dry 已做 G4/G5 四进程并发：`tools/gate-drafts-parallel.mjs`（`线上包/候选 × long/multi` 各一个 `--g45-only` 进程，其余门单独一个 `--skip-g45` 进程）。P6 实测 **480s → 243s**（约 2×），G4/G5 逐字一致、阻断集合不变；`promote --dry` 默认走它，`--seq-gate` 可回退单进程。默认 300 局未动。
