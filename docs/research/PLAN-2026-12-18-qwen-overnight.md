# PLAN — 2026-12-18 千问通宵班执行计划（基于 `v2.3.26 / epirus271`）

> **当前基线**：`origin/main = 56d5e274`（`v2.3.26 / epirus271`，指纹 `c25e7c6f`，池 27 枚：`hard 13 / soft 14`，`fx-pool1215b`）。
> **刚核实的两个代码与配方关键事实**（避免通宵班踩坑或重跑）：
> 1. **`--minePen` 无需重训**：经核对 [ppo-worker.mjs](../../training/proto2/ppo-worker.mjs)（784–810 行），现行 `--minePen` **已经就是**「己方已武装自覆盖全罚 + `alive<=3 || protoIncoming===0` 过期罚 `0.75 * minePen`」，即 12-15/12-17 `MINE-H5-P1`（`trig 2.3%`）与 `--minePen=0.25` 跑过的同一机制。**本夜不重开 `--minePen` 训练臂**。
> 2. **`HOLO-P12-s7` 过线而 `CMB5K-HOLO-s7` 卡 `G4` 的配方差异已查明**：对比两份 sidecar（[HOLO-P12-s7.bak.meta.json](../artifacts/HOLO-P12-s7.bak.meta.json) vs `CMB5K-HOLO-s7.bak.meta.json`），后者用了更高惩罚 `holoPen=0.40` 且**少了** `beadSpendW=0.25 / lamExp=0.22 / breakdef×2 / pfspTeamFrac=0.42` 护栏，才撞上 `G4[multi] 珠爆发 64.7%`；而前者完整护栏不仅把 `P12a2-TANK-2P` 的 `holo` 从 `246/−82.5` 压到 `44/−29`，还把 `2P beadburst` 从 `38.8%` 拉到 `83.75%`。
> 3. **已知 2P 弱项清单更新**：12-17 普查里的 5 枚 `≤50%` 格成员，`P12a2-TANK-2P` 已由 `HOLO-P12-s7` 消除；现余 **4 枚**（`COMBO5K-MULTI-PPO` `beadburst 0%`、`TAR9W64-FIX` `avg 64% / 7 格 ≤50%`、`LEW64-SOFT-KIT` `defreflectgun 10%`、`T1b-AB1-CF` `mix 50%`）。
>
> **总原则（`AGENTS.md`）**：① 不动规则、不动准入门红线、不改 `obs6/obs7` 特征（§10/裁定）；② 先验血统再继续跑（§16）；③ 单臂只改一个目标、有对比基准，每入池一换代必须走完 `promote --dry → measure-point --bake → pool-add → diff-ladder/probe-place → gate-all --auto` 全链（§20）；④ 所有文件删除一律按相对路径移仓外隔离区（§24）。

---

## 阶段零：接班自检与未尽账目清理（约 15–20 分钟，优先解决工程侧遗留）

1. **补齐无分组整轮认证 + `make-canon-init.mjs` 复现核验**
   - 12-18 23:39 的 `974cdf52`（改 `lineage.mjs` / `check-lineage.mjs` / `D233` 腿⑧ / `gate-surface.mjs`）与 `fbc28e27`（新增 [make-canon-init.mjs](../../training/proto2/make-canon-init.mjs)）只跑了 `np --group=probe`（`84/84`）与 `map-selfcheck`（`105 PASS`）。
   - **动作**：
     - 跑一次无分组全量 `node tools/np-test.mjs`（确认 `170/170`）与 `node tools/spec-run.mjs`；
     - 用 `--out=scratch/arms/_verify-canon-s1001.bak --seed=1001` 实测一次 `make-canon-init.mjs` 确认产出 `wid=82384de2bdcb59df / params=19681`（测完移入仓外隔离区），并核对是否要在 `D237` 或 `selftest2` 加一条轻测试（仅只读校验不改主代码也可）。
2. **闭环 `scratch/arms/T8-HLSOUP-s11.bak` 镜像账（`AGENTS §18`）与清理废件**
   - 12-18 夜班点名 `scratch/arms/T8-HLSOUP-s11.bak`（`wid 7669f39d9746193b`）在盘但零日志/零引用。
   - **动作**：对它跑一遍 `2P 80g` + `promote --dry`，把实测结论（无论好坏）追加 2 行进 [FINDING-2026-12-18-efficiency-first-t8-holosoup.md](FINDING-2026-12-18-efficiency-first-t8-holosoup.md) 关闭对称镜像账；随后把 `scratch/arms/` 中 `12-18` 已结案的淘汰实验件统一移入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-19\`。
3. **只读核查 `viewer.mjs:660` 回退与两项轻诊断脚本（不改产品红线）**
   - 已核对全表 1086 行中 `lineage.ts` 为空的行是 **`0` 行**，故 `viewer.mjs:660` 的 `|| REGTS[r.id]` 对在册行实际未触发；通宵班可仅在 `check-lineage.mjs` 确认所有非 `SLOT-*` 行 `ts` 非空（不改动已入库历史无 `Z` 旧行）。
   - **两个轻量只读诊断脚本**（用完结论入账，决定后续开不开新臂）：
     - **`ring` 1 手断链拆因**：在 `27` 枚真池复跑口径上统计 `CMB-9101`（`516 手, abortRate 58.2%`）与 `V2-E3B-F60-PPO`（`306 手, abortRate 52.2%`）的 1 手断链归因——① 被动被 `miniT/bigT`/阵亡打断；② 残血转防；③ 无压力主动断链。**只有③占比高才配建轻量止损臂**；
     - **`mine` 过期分桌拆因**：对比 `PFSP-C1-CANMINE`（`trig 32%`）vs `A6W64-MINE-PPO`（`6.5%`）vs `V2-EC3A-MINE-PPO`（`2.6%`）按 `2P/3P/5P/8P × multi/long` 的触发率与过期回合态势（确认是否存在现有 `--minePen` 未覆盖的新条件；无则明确搁置 `mine`）。

---

## 阶段一：首要主攻训练臂（`P18AW64-MINI-PPO` 原位提效，预计 1–2 小时）

- **为什么它排第 1**：
  - 全池现存 `holo` 出血前几名里：`PFSP-C2` 刚因 `2P breakdef 17.5%` 淘汰；`P12a2` 已在 `v2.3.26` 换成 `HOLO-P12-s7`；**`P18AW64-MINI-PPO`（`hard`，`holo 136 手 / −68.5pt / lethalSaved=10`，`2P 98.44% / 最差 72.5%`，`Arena B +57.66pt`）**兼具「**2P 底子极厚 + 全池最高救即死含金量 + 亏损重**」三个最佳条件。
- **试验矩阵（先跑 2 粒种子 `seed=7` & `seed=11`，严格控制同型对照）**：
  - **臂 1A（保守保救）**：`parent=docs/artifacts/P18AW64-MINI-PPO.bak`，采用 `HOLO-P12-s7` 护栏骨架：`holoPen=0.28`、`lr=0.00008`、`temp=0.55`、`epochs=3`、`anchorBuf=175`、`anchorKlW=0.10`（略高于 P12 以保 `miniT` 与 `lethalSaved`）、`pfsp=true`、`pfspTeamFrac=0.42`、`lamExp=0.22`、`beadSpendW=0.25`、`wastePen=0.16`、`payoffW=0.45`、`placeW=0.24`、`arenaShapes=5:long@4,5:multi@4,2:multi@2,2:long@2`、`arenaPool` 与 `HOLO-P12-s7` 一致（含双 `breakdef`、`protowall`、`deepsaver`、`human:rule`）、`games=3000`。
  - **臂 1B（若 1A 仍偏亏或人席 `multi/long` 单边反弹）**：参照 `T8-HLSOUP-s7`，从最佳半成品做 `1600g` 低学习率微调（`lr=0.00006, anchorKlW=0.11`，微调 `5:multi/long` 比例），再用 `pack-soup.mjs` 做 `0.65:0.35` 同盆地线性融合消掉人席跷跷板。
- **硬过线判据（少一不入）**：
  1. `2P 80g` 全格 `>50%`（建议不低于母本 `min 72.5%` 太多）；
  2. `promote --dry` `exit 0`（尤其盯 `穿墙 > 0`、`G4/G5`、`5P 珠 ≥ 50%`）；
  3. `90210/90211` `seatKill=0`；
  4. `Stage-1` `perCast.holo` 净亏显著收敛（如 `≤−25pt` 或转正）且 `lethalSaved` 与 `miniT` 不塌、`Arena B` 不显著回落、`coverage-whatif` `0` 倒退。

---

## 阶段二：高收益攻坚臂（`COMBO5K-MULTI-PPO` 用 `HOLO-P12` 带珠护栏重开，限 `≤2` 臂）

- **立项依据**：`COMBO5K-MULTI-PPO`（`hard`）当前同时背着 **3 块硬伤**：
  1. `Stage-1 holo 585 手 / −66.0pt / lethalSaved=0`（纯空转大户）；
  2. `2P 80g min=0.0%`（`beadburst 0.0%`）；
  3. 与 `V2-E3B-F60-PPO` 形成全池最紧对 **`JSD = 0.0265`**。
  此前 `CMB5K-HOLO-s7` 失败归因是 `holoPen=0.40` + **无 `beadSpendW/lamExp/breakdef`** 导致 `G4[multi] 珠爆发 64.7%`（仅超线 4.7pt）。
- **动作（严控算力 ≤2 臂，不过线立即止损）**：
  - **臂 2A**：`parent=docs/artifacts/COMBO5K-MULTI-PPO.bak`，套用 `HOLO-P12-s7` 护栏（`holoPen=0.30`、`beadSpendW=0.25`、`lamExp=0.22`、`pfspTeamFrac=0.42`、`anchorKlW=0.09`、`breakdef×2`、`games=3000`、`seed=7`），可选加 `1` 臂低 `holoPen=0.25 + anchorKlW=0.07` 对照能否拉开与 `V2-E3B` 的距离；
  - 若 `2A` 仍卡 `G4[multi]` 在 `60–65%` 边缘，可做 `1` 次短期微调 + `pack-soup` 压边；若 `G4[multi] ≥ 68%` 或 `2P beadburst` 修不回来，直接停该线并留档，不死磕。

---

## 阶段三：软带减亏试验（`Z0-P38-ZPEN` 或 `V2-ARM-CLEAN`，视前两阶段时间余量二选一）

- **首选 `Z0-P38-ZPEN`**（`soft`，`holo 237 手 / −65.5pt / L1`，`2P 97.09% / 57.5%`，`Arena −10.84pt`）：
  - 注意 `Z0-P38-ZPEN` 是高 JSD 外围风格代表，`holoPen=0.28..0.30` 必须配**高锚定 `anchorKlW=0.12..0.14`**，并且第一时间测 **`JSD` 对现役池最近邻**——一旦因提效大幅向高地中心收缩就弃用，不拿核心多样性格子换这一点 `holo` 分；同时检查其 `5P 珠` 与 `ring`、`2P` 不破线。
- **备选 `V2-ARM-CLEAN`**（`soft`，`holo 373 手 / −54.0pt / L1`，`2P 92.88% / 57.5%`）：同型 `HOLO-P12` 护栏 `holoPen=0.28` + `anchorKlW=0.10`，若能压到 `holo ≤−20pt` 且 `Arena B ≥25pt` / `2P ≥95%/70%` / `0` 杀，可替出老件。

---

## 阶段四：余力探索与收工纪律（留足 30–40 分钟走全链 + 文档同步）

1. **新冷启根产线试跑（仅当阶段一～三提前完成且算力富余时）**：
   - 使用今晚新进产线的 `node training/proto2/make-canon-init.mjs --out=scratch/arms/CANON-RAND-s2001.bak --seed=2001` 验证造根→短程 `T8/Ldemo` 蒸馏或无偏置冷启通路，**不强求当夜入池**，先出一组 `Stage-1/2P/JSD` 探索基线归档即可。
2. **任何确定入池的包必须一次走完标准全链（`AGENTS §20`）**：
   - ① `promote --dry`（保存 `docs/artifacts/promote-<ID>.txt`）＋ `.bak.meta.json` 一并入 `docs/artifacts/`；
   - ② `measure-point --ver=2.0 --fam=... --parent=... --bake`（**写 `--meta-ts` 的融合粒用完整 UTC `Z`**，`D233` 腿⑧ 27/27 对账必绿）；
   - ③ `pool-add --run-promote --arena=6 --retire=<被替包>`（退役 `skill-report/<旧>.json` 按 §24 移入仓外隔离区）；
   - ④ 重测 `probe-diff-ladder.mjs` + `probe-place` 更新 [diff-ladder-claims.mjs](../../tools/diff-ladder-claims.mjs)，同步四方版本号/缓存戳、分片 bundle，运行 **`node tools/gate-all.mjs --auto`（必须跑出未分组 `np 170/170 · spec 118/118 · smoke OK · battle OK · map OK` 5 道全绿）**；
   - ⑤ 更新 `FINDING-*.md`、[CHANGELOG.md](../../CHANGELOG.md)、[LIVE-LINES.md](../../docs/research/LIVE-LINES.md)（开工和收工看 `date` 时钟写实测时刻），不擅自静默跳过门禁或留 `scratch/` 活依赖。
