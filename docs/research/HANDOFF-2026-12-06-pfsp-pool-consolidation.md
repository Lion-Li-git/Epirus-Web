# HANDOFF · 2026-12-06 14:02（v2.2.13：规则奇偶修正 + PFSP 抗脚本训练升级 + 冠军池 6 进 20 退瘦身至 27 包）

> 班次收工时刻：2026-12-06 14:02（UTC+8）‖ 上游交接：[`HANDOFF-2026-12-06-overnight-close.md`](HANDOFF-2026-12-06-overnight-close.md)（v2.2.12，41 包）
> 旋钮配置单一来源见 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)（本交接不复抄环境与契约清单）。

## 一、本轮工作内容（v2.2.13）

### 1. 引擎规则、推理奇偶对齐与 UI 训练场修复
- **规则与结算修正**：对齐 [docs/RULES-2P.md](../RULES-2P.md)、[docs/RULES-NP.md](../RULES-NP.md) 与 [js/core/state.js](../../js/core/state.js)、[js/core/resolve.js](../../js/core/resolve.js) 的结算与合法动作细节，同步补全 [tests/spec.js](../../tests/spec.js) 规格断言（109/109 通过）。
- **推理序列门控与奇偶对齐**：统一 [obs3.mjs](../../training/proto2/obs3.mjs)、[arch2.mjs](../../training/proto2/arch2.mjs)、[policy2.js](../../js/train/policy2.js) 与 [selftest3.mjs](../../training/proto2/selftest3.mjs) 的 `seqOutV2` 门控路径，浏览器镜像与梯度自证逐位一致；刷新 [bundled-champion.js](../../js/bundled-champion.js) 与 [bundled-champion-3p.js](../../js/bundled-champion-3p.js) 规则指纹至 `91d52371`。
- **训练场前后端透传**：更新 [index.html](../../index.html)、[train-server.mjs](../../training/server/train-server.mjs) 与 [ui.js](../../js/ui/ui.js) 的 2.0 训练场参数传递与版本显示（`v2.2.13`）。

### 2. 训练侧方法升级（不改 `v:92 / obs6 / S1o / hid2=64` 网络结构）
针对 41 包池里 39/41 枚在 A 轴 `promote-champion2p`（20 基准）至少挂 1–8 格的问题，在 [ppo-worker.mjs](../../training/proto2/ppo-worker.mjs)、[ppo-train.mjs](../../training/proto2/ppo-train.mjs) 与 [supfit-gd.mjs](../../training/proto2/supfit-gd.mjs) 加入 opt-in 训练机制（具体参数名与契约见 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)）：
- **PFSP（针对弱项自适应抽样）**：训练期间按 2P 20 基准历史胜率对弱对手加权采样，解决“只刷 B 轴多人混战导致 A 轴脚本格塌方”的问题。
- **双锚 KL 保真与重要性采样/归一化选项**：支持指定额外母本锚定、IS 权重修正、payoff 衰减与形状回报归一化；Rule 17 同 seed=777 双跑已证实默认路径权值 SHA 逐位不变（`2868fce9f372852d`）。

### 3. 多技能训练、6 进 20 退入池整合与全库同步
按 AGENTS §20 标准链（`promote --dry` → [measure-point.mjs](../../champion-map/pipeline/measure-point.mjs) `--bake` → [pool-add.mjs](../../tools/pool-add.mjs)）将 6 枚全部 20/20 通过 A 轴 2P 考卷且 `seatKill=0` 的新包入池，同时退役 20 枚旧 `hid2=24`、A 轴大面积失分或功能冗余包：

- **新入池 `hard`（4 枚）**：
  - [PFSP-A1-LES2.bak](../../docs/artifacts/PFSP-A1-LES2.bak)：2P **98.69%（min 80.0%）**，Arena-6 B **+64.93pt**，Stage-1 `14/30`（`laserEye:25, firestorm:20`）
  - [PFSP-B1-DUAL.bak](../../docs/artifacts/PFSP-B1-DUAL.bak)：2P **98.63%（min 77.5%）**，Arena-6 B **+44.85pt**，Stage-1 `20/30`（`proto:69, armor:9, ring:11, bigT:3, railgun:1`）
  - [PFSP-C4-LEARM.bak](../../docs/artifacts/PFSP-C4-LEARM.bak)：2P **98.81%（min 80.0%）**，Arena-6 B **+52.93pt**，Stage-1 `16/30`（`proto:43, laserEye:17, firestorm:12, armor:1, railgun:1`）
  - [PFSP-E1-TFCOMBO.bak](../../docs/artifacts/PFSP-E1-TFCOMBO.bak)：2P **97.50%（min 70.0%）**，Arena-6 B **+68.68pt**，Stage-1 `23/30`（`proto:84, taunt:82, transfer:28, ring:12, bigT:4`）
- **新入池 `soft`（2 枚）**：
  - [PFSP-C1-CANMINE.bak](../../docs/artifacts/PFSP-C1-CANMINE.bak)：2P **96.00%（min 60.0%）**，Arena-6 B **+28.95pt**，Stage-1 `19/30`（`cannon:47, mine:15, miniT:5, firestorm:5, ring:12, bigT:8, railgun:1`）
  - [PFSP-C2-CHAIN-P4.bak](../../docs/artifacts/PFSP-C2-CHAIN-P4.bak)：2P **91.63%（min 52.5%）**，Arena-6 B **+25.15pt**，Stage-1 `20/30`（`taunt:94, miniT:46, transfer:28, laserEye:1, ring:9, bigT:1, railgun:2`）
- **退役（20 枚，41+6−20 = 27）**：`DGW64-PPO`、`RING-PPO-P2`、`LES2W64-BEAM-C4-PPO`、`LES2-PPO-6K`、`TN-PPO-P2`、`TMW64-CHAIN-B2-PPO`、`PGCNW64-FIRE-C1-PPO`、`TFW64-COMBO-PPO`、`FS-PPO-6K`、`EXP21-PROTH2-THREAT-2P`、`DR-R3E`、`TM-S5-a40`、`PROTW64-H2-SOFT`、`PROTW64-X1-SOFT2`、`LES2-PROTO-SOFT`、`TK-TAC-C16`、`FS2-LE26`、`RGMN-SOFT-A1`、`TF-DEWASTE-A1`、`EXP2-JNDR64-RING`（raw `skill-report/*.json` 已按 AGENTS §24 整体迁至仓外 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-06-retire\`）。

## 二、当前池健康度快照（27 包：`hard 16 / soft 11`）

- **§155 稀有技能覆盖**（`round(27/5)=5`，`armor/tank=round(27×10/36)=8`）：**9/10 项达标**（`armor 8`、`tank 8`、`firestorm 7`、`laserEye 5`、`mine 5`、`miniT 5`、`proto 10`、`taunt 6`、`transfer 5`），仅 `cannon 4`（差 1 枚）。
- **常用基础卡全池覆盖**（≥50% 红线 = 14）：`railgun` **21/27（77.8%）**、`bigT` **23/27（85.2%）**、`ring` **23/27（85.2%）**。
- **Arena B 分层**：`hard` 均值 **+57.50pt**（`n=16`） vs `soft` 均值 **+23.32pt**（`n=11`），分层差 **+34.18pt**。
- **难度阶梯**（[diff-ladder-claims.mjs](../../tools/diff-ladder-claims.mjs)）：
  - `pool:2p`（8 seed `77000..77007` × 1000 局，`rule` 替身）：困难 **50.14%** / 普通 **58.67%** / 简单 **62.94%**，困难→普通 **+8.54 ±0.94pt（9.1σ）**、普通→简单 **+4.26 ±0.73pt（5.8σ）**（8 粒零翻序）。
  - `5P` 1500 局（`seed=77000`）：`multi` **7.8% / 9.1% / 12.5%**；`long` **8.5% / 10.2% / 17.8%**。

## 三、未过门淘汰经验与下一班建议

1. **淘汰臂排查记录**：
   - `PFSP-D2-FIREC3`（从 `PGW64-FIRE-C3-PPO` 训练）：虽达 2P 97.88% 20/20 与 Stage-1 `24/30`，但在 `probe-human-seat` 的 `long` 模式下对「全程刷反弹」夺冠 **34.0%–34.5%**（`seatKill > 0`），**不要直接自动化入池**。
   - `PFSP-C3-ARTANK-P2`（从 `TAR9W64-FIX` 训练）：回锚 `--mother=TAR9W64-FIX` 会将其原有 `reflectmix 0%` 盲区锁死。
   - **`PFSP-C4-LEARM` 二次训练提示**：其 `promote` / `seatKill` / `2P` 均全绿，可直接在线上池运行，但因其 ReLU 折点在 `selftest3` 腿C 存在 3 处有限差分敏感点，后续**不要把 `PFSP-C4-LEARM.bak` 作为下游梯度训练的起点**。
2. **下一班可选增量动作**：
   - **`cannon` 补满至 ≥5 枚**（唯一剩 1 枚缺口）：目前池内剩余 `PG-CN.bak` 为 `hid2=24`，可先用 [widen-pack.mjs](../../training/proto2/widen-pack.mjs) 无损扩至 `hid2=64`，或从已入池多技母本加练 `cannon + mine/miniT`，过 `probe-human-seat`（尤其盯住 `long 全程刷反弹 <20%`）后替换 1 枚单技能 `cannon` 旧包（如 `PG-CN` 或 `MT-TAC-B2K`）。
   - **清理剩余 7 枚 `hid2=24` 包**（`PG-CN`、`MT-TAC-B2K`、`TA-H1-S600`、`TK-FIELD-H2`、`TF2-RD`、`RGMNW64-SOFT-KIT` 非 h24 另计、`DG-PG2-SOFT-A3` 为 [fixtures.tsv](../../champion-map/data/skill-report/fixtures.tsv) `soft#1` 夹具勿动）：每次替换均需核对 `armor/tank/mine/transfer/cannon` 与 `railgun/bigT/ring ≥ 50%` 不跌破线。
   - **拉宽 5P 困难↔普通台阶**：目前 5P 1500 局下 `困难↔普通` 配对差为 `1.3–1.6σ`（主要因 `hard` 与 `soft` 同时包含少量高 2P/混战表现偏接近的包）。如后续继续把强多技包集中在 `hard`，并逐步用温和且高广度的新 `soft` 包替换 `TA-H1-S600`（`soft` 中 Arena B +55.6pt）或调整 `regular` 抽带配比，可进一步拉开 5P `困难↔普通` 显著性。
