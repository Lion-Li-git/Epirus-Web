# PLAN 2026-12-04 · 后续训练方案（5P 技能覆盖为主）

> 输入：v2.2.7 池、2P 考卷矩阵、E1/E2 训练结果、Qoder 的 skill-coverage roadmap 与 training-next 提案。
> 用户裁定：**不做 2P 专用带**；2P 不再单独立项。E2 的方法只作为“多人训练默认配方”的一部分。

## 0. 已并入默认：2P 配额 + 宽度闸

- `training/proto2/arena2.mjs` 的默认 `SHAPES` 已把 `2:multi` 权重设为 3（训练环 13 槽，2P 合计 5/13）。
  评测/冻结仍是 11 格各一次；`shapeW` 只进训练环。
- 所有新训练从 `hid2=64` 起；`net-banner.requireWidened` 默认拒绝 24 宽（显式 `--allowLegacyWidth=1` 只能研究）。
- 依据 E2：`JN-DR-w64 + 2P配额` 在 2P 考卷 20/20 全过（100 局 96.95/min57）、2P 阶梯 hard 1.1–1.5%、
  5P 59.5%；同时没有看到 5P 回退。以后开多人臂不再手写 2P@3，只有单变量实验才显式覆盖 `--arenaShapes`。

## 1. 当前 5P 覆盖缺口（v2.2.7）

| 技能 | 当前包数 | 目标 | 缺口 | 主要载体 |
|---|---:|---:|---:|---|
| proto 原型制御 | 5/36 | 7 | −2 | PROTW64-ECO3-PPO、PROTW64-X1-SOFT2、PROTW64-H2-SOFT、LES2-PROTO-SOFT、PROTW64-ECO? |
| armor 藤甲 | 5/36 | 10 | −5 | hard 仅 TAR9W64-FIX；soft TA-H1/TA-S1/TK-TAC/TK-FIELD |
| tank 坦克 | 6/36 | 10 | −4 | TAR9W64-FIX、PROTW64-ECO3、PGW64-ECO3；soft TA/TK |
| cannon 过载炮 | 4/36 | 7 | −3 | PGW64-FIRE-C3-PPO、PGCNW64-FIRE-C1、PG-CN、MT-TAC-B2K |
| miniT / taunt / transfer / mine | 各 5/36 | 7 | 各 −2 | TMW64-CHAIN、TFW64-COMBO、TF-DEWASTE、TMW/DR 系 |
| laserEye / firestorm | 7 / 10 | 7 / 不追 | 达标 | 保持 |

注：包数不等于真覆盖；`PROTW64-ECO3-PPO` 的 proto 12(81) 比名义包数更关键。

## 2. 训练队列（按性价比）

### E3 · hard 藤甲/坦克 + proto（已跑，拒绝）

- 母本：`TK-TAC-C16`（widen 到 64）或 `TA-H1-S600`；目标替换 hard 里 2P 最弱且技能可被覆盖的位（先做覆盖审计，不直接选）。
- 解锁：`tank,armor,proto,cannon`；hard 侧允许 `--dmgW/--clearW/--defTax`，但一次只动一个机制。
- 目的：把 hard 带 armor 从 1 枚扩到 2+，同时给 proto 第 6/7 枚。
- 验收：Stage1 armor/tank/proto 包数；Arena B；G4/G5；5P 阶梯不回退；2P 考卷只作 secondary（不再为 2P 专门调参）。
- **结果（2026-12-04）**：5P 52.8%、promote dry 过，但 Stage1 union 16、armor 90/tank 36、proto/cannon **0**；armor 第二载体成立，
  proto/cannon 没补上，且无干净 1 换 1 ⇒ 不进池。见 `FINDING-2026-12-04-armor-e3.md`。

### E4 · proto/cannon 载体（已跑，E4/E4b 均拒绝）

- 母本：`TFW64-COMBO-PPO`（proto 81）、`PROTW64-ECO3-PPO`（proto 12/tank 11）或 `PGCNW64-FIRE-C1-PPO`（cannon 16）；widen 到 64。
- 先补 proto/cannon；soft 参数（无 `dmgW/clearW/defTax`，保留 `anchorBuf/anchorKlW`）用于 soft 载体，
  hard 载体才允许 hard 塑形。
- 目的：把 proto 5/36、cannon 4/36 往上推；E3 已证明“从无 proto 的底座解锁”不能转化为 Stage1 覆盖。
- **结果（2026-12-04）**：E4 从 TFW 起，5P 50.4% 但场B 0.09 地板不过；Stage1 union 18、proto 81→65、cannon/tank 0。
  E4b 加强攻击塑形后 5P 45.4%，2P 95.38/min72.5 全过（但 2P 不立项）。TFW 线停止，见 `FINDING-2026-12-04-proto-e4.md`。

### E5 · cannon / miniT / taunt / transfer 收口

- 已有 `PGW64-FIRE-C3-PPO` / `TFW64-COMBO-PPO` 作教师或母本；优先补 cannon 第 5–7 枚，再补 miniT/taunt/transfer。
- 只有在 E3/E4 后池仍缺这些键时才开；不要同时开三条。

## 3. 每条臂的统一配方

- 起点：`hid2=64`（widen-pack 无损；`requireWidened` 会拦 24 宽）。
- 桌形：默认即含 2P@3；不再手写；只有要测“2P 剂量”才用 `--arenaShapes` 覆盖。
- 训练：`ppo-train`（6000 局/8 workers，约 1–2 分钟；E2 实测 84s）。
- 解锁按目标技能；`ecoMix` 不锁单一预设（尤其 proto 需要高穿透/高频火力）。
- 入池：`promote --dry` → `measure-point --bake` → `pool-add` → `gate-all --auto`；1 换 1，池锁 36。

## 4. 验收与停止规则

- 主尺：5P Stage1 覆盖 + Arena B + G4/G5 + 5P 阶梯；2P 考卷只记录，不作为 5P 入池门槛。
- 同一臂若只改善 2P 考卷、5P 不回退也不改善覆盖 ⇒ 停止，不入池。
- 若 5P 回退或 G4/G5 红 ⇒ 回滚，不在该臂上叠训练。
- 每条臂预注册“允许变/必须保持”；不做事后解释。

## 5. 非训练项（不混进本轮）

- Qoder B（v7 兜底单包换代）：产品/回退路径决策，等训练批次稳定后再单独裁。
- Qoder C（`lv:sparring` 的 `st:toolkit` 死配置）：改 `seats` 会换简单档分布；单独产品裁定。
- 2P 专用带：**不做**（用户已定）；E2 只留作 research/map 节点。

## 6. 成本与顺序

1. E3（hard armor/tank/proto）：**已跑并拒绝**（5P 52.8%、armor 90，但 proto/cannon 覆盖 0，无干净 1 换 1；见 finding）。
2. E4（proto/cannon 载体）：**已跑并拒绝**（TFW 线；E4 场B/覆盖双败，E4b 5P 不改善）。若继续，换 `PGCNW64-FIRE-C1-PPO` / `PROTW64-ECO3-PPO` 先做小探针，不重复 TFW。
3. E5（cannon/miniT/taunt/transfer）：按 E4 后的剩余缺口决定，最多再 1–2 臂。

2P 不再单独开臂；默认 2P@3 已并入所有多人训练。
