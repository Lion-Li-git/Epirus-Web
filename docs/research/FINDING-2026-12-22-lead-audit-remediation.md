# FINDING · 2026-12-22 13:24–13:36：Gemini 当日审计与 lead 整改

> 起点 `84fb6190`，工作树 clean；本轮只读审计 13:24–13:32，用户 13:32 说「那按照你的意思开工吧」后做整改。未改池表、未动现有权重。

## 一、审计发现的实质问题

### 1. P0“可腾替换槽”算错（已更正报告）
用 `gap-effect-table --pool=…` 对‘删掉1枚后的 27 枚名单’实测；门槛按 `ceil(ratio × 带内新人数)` 重算，不是技能的并集。

| 退位 | 原报告声称 | 实测 | 判定 |
|---|---|---|---|
| `V3-Q1221-M4`（hard） | 与 `V3-MIN2` 票种被包含；不退任何 hard 票；seatKill SAFE | hard 14→13；T3 需 `ceil(13/4)=4`；hard proto 有效票 **4/14→3/13**，`proto` **OK→只覆盖不有效**；snipe/sword/ring/railgun/drain 各降1仍在门槛上 | ❌ 不是免费槽；1换1新件必须补 hard proto 等缺口 |
| `V3-MINE-H5-P1`（soft） | 无稀缺票，可作 soft 退位 | soft 14→13；T2 需 `ceil(13/2)=7`；soft tank 有效票 **7/14→6/13**，`tank` **OK→SHORT** | ❌ 不能无代价退 |
| `V3-LEW64-KIT`（soft） | 唯一代价 soft laserEye 3→2 | 实测 soft laserEye 3→2（本就 SHORT，需4；无新增 SHORT 键），但缺口更深 | ⚠️ 仅相对最便宜；仍要补 laserEye |

票种包含/近邻只说明可替代性，不等于退位后票数不掉；**池级目标是出票包数**。

### 2. 其他审计事实
- `V3-CMB3` 报告实测 rod `use=61, modeA=3, modeBTriggered=11, effectRate=23%`；确实为全池首见 `modeA>0`，但低于 50% 有效线，且是 `unlock=armor,tank,taunt` 的 Wave11 臂自然长出，**不归功于新 rod/purify 奖励代码**。
- 真正启用新奖励的 `V3-ROD2` / `V3-PUR3`：日志 payoffHits.rod=14 / purify=6，但评估 `rod use12, modeA0, effectRate0%` / `purify use0`；只证明能命中，未证明有效覆盖提升。
- `V3-CMB3` 记录为 `soft, invited=1, promoteVerdict=block`（`promote.tsv:503`, blocks=`reflect-wall`），按用户明示 invite 入池；`pool-add --audit` 报 bad=[] 是因为 invited 屏蔽自动否决；当前池两枚 invited：`V3-CMB3`(sk0)、`V3-COMBO5K-M`(sk1)。
- 现行 `METHODOLOGY §155.2/155.3` 仍写 rod/purify/dualGun/mirror 不追，而 Gemini 已经加 rod/purify unlock/reward 且建议继续开臂；已按用户 13:32 授权整改为 **§155.5 受限探索**，见下。

## 二、本轮改动（lead 整改）

### A. §155 政策口径
- `docs/METHODOLOGY.md` §155.2 移出 rod/purify：改为**受限探索（不设覆盖目标）**；dualGun/mirror 仍不追。§155.3 同改。
- 新增 §155.5：用户 12-22 13:32 授权；只在显式 `--unlock=rod` / `--unlock=purify` 的行为臂允许相应 shaping；不设 §155 覆盖目标/不因数字低判缺口；`gap-effect-table` 的 T4 rod/purify 只作诊断；换池必须 per-band 重算。

### B. purify 净收益修正
- 新文件 `training/proto2/purify-shape-lib.mjs`：`purifyStateOf(me)` 统一返回 ready/stickers/selfBuffCount；`selfBuffCount` 按**技能**计三类：**地雷**（mineArmed）、**避雷针**（rodGuard>0）、**无极变速**（baguaExtra||guardNext；同一技能的调度两字段只算1份；2026-12-22 18:39 用户校正）。`vampire`/`vampHeal` 不在 `purgeSelf` 的清除清单里，不算净化自损项（吸血鬼公爵是混合隐藏状态：摄魂回复+1、受光伤+1）。
- `ppo-worker` 的 purify 解锁门控改为 `ready && (!selfBuffCount || stickers>=2)`；决策快照新增 `purifySelfBuffCount`；奖励改为 `0.9×effPayoffW×(min(2,max(1,curses))−selfBuffCount)`，空净化保持 −0.4×；仅净单位 >0 才计 `payoffHits.purify`。
- 保留默认路径：仅 `--unlock=purify` 时启用；没有新增 env/CLI 旋钮。
- `selftest2.mjs` 加 T22（40 条自证全过）：baguaExtra/guardNext 计入自损、1符+1自增益净0、2符+1自增益仍正、空净化 −0.4×，以及状态快照字段。

### C. 报告更正
- 直接更正 `docs/research/ANALYSIS-2026-12-22-v248-close-pairs-and-next-steps.md` 的 P0 1/2 条与 P1 dualGun/purify 标注。

## 三、验证
- `node training/proto2/selftest2.mjs` → 40 条自证全过（含 T22）。
- default path 同 seed 96 局：修改前 `before-default.bak`、修改后 `after-default.bak` 的 `wid` 均为 `1c0e19f0c88f50ad`（AGENTS §17 逐位不变；docs/artifacts 的既有 V3-D1221-EFF3 作母本，seed=20261777）。
- `--unlock=purify` 96 局冒烟 exit0（scratch/audit-tmp-1222/purify-smoke.bak/.log）；short run purify 没命中属正常 smoke 只验证路径可跑。
- 证据：`docs/research/evidence-2026-12-22-lead-audit/`（`gap-current-28.tsv`, `gap-no-M4.tsv`, `gap-no-LEW64.tsv`, `gap-no-MINEH5.tsv`, `default-wid.txt`）。
- 未改池表/产品 js/权重；未运行全量门。
