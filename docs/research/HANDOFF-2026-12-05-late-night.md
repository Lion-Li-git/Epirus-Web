# HANDOFF · 2026-12-05 04:4x · 续班（qoder）· 覆盖率换了尺、动了枚数

> **基线**：`main` HEAD 现读（`git log -1 --oneline`）· 规则指纹 **`2c3a6ca8`**（本段没动规则文件）·
> 池 **36 枚（`hard 16 / soft 20`）** ‖ **本段没有入池、没有发布**。
> 上一段（第五～第十批）在 [`HANDOFF-2026-12-05-overnight.md`](HANDOFF-2026-12-05-overnight.md)；本段是 **第十一、十二批**。

## 一、用户 03:5x 的方向修正（这段_all_ 事的出发点）

> 「你怎么训了 3 次就收工了，既然前面找到了问题就接着想办法。**刷每键深度恰恰是错的**，会搞出来一个只知道刷稀有技能的包
> 一点用都没有，稀有技能本来就应该作为**跨环境变招以及包风格的一部分**而不是什么时候都用，所以重点是**提高跨包覆盖率**。
> 更何况之前 ds 测出来**对局里有效广度实际上比表面的覆盖率低得多**，中位对局常常只剩下 ジ/枪/反弹/狙击。
> **环境针对性的提高深度比单纯刷更有必要。**继续做到早上七点」

⇒ 我上一段留的"待裁①（改成每键深度）"**当场作废**；"待裁②（payoffW 入口闸）"**当场落地**。

## 二、这段做完的（都已提交推送）

1. **新尺**：`training/proto2/game-availability.mjs` —— 整池 × 单包 × **逐局**数被测席非ジ出手（新列族 `gk*` / `av_*` / `home_*` / `nHome`）。
   三条自证（同批对账 <1e-12 ‖ 逐枚 verifyWired ‖ 重跑逐字同）；`--prod=1` 切到**玩家实际走的困难档 ε**（值从 `bots.js DIFF_TIERS` 读，不抄字面）。
2. **把"覆盖率有 3.5× 是纸面的"量到分母**：每局非ジ种类池中位 **4**，跨局并集中位 **14**；产品 ε 档并集 **18** ⇒ 差距 **4.5×**。
   **且与评估温度无关**（temp 0.15→0.35 每局宽度一格没动）⇒ 不是尺太严，是包真的不打。
3. **在册池自伤路已堵**：`requirePayoff` 第 ③ 条（起点是在册成员必须带 `payoffW`），按 wid 认人 + 追一跳 `hotstartFrom`
   （所以 `widen-pack` 的扩容副本也认得）；名册读取收成 `audit-lib.readChampPool()`；**门数不变**（T20 输入 9→13）。
   牙是量出来的：判据改恒假 ⇒ T20 当场红。
4. **D / N / M / P / Q / R 六波臂**（每臂同 seed 均衡对照、双档口径都量）：见 `FINDING-2026-12-05-game-breadth-and-coverage.md` §四～§十。
   **净 +4 枚真载体**（`proto` `cannon` `transfer` `tank`），**家的总账 +14 / −6**，反事实池账 **17→24 枚次**。
   其中 **`M2-TKTAC-TANK` 与 `P7-TAR9-TANK` 已走通 `promote --dry`**（五道地板 + G4/G5 + 自检通过）⇒ **可原地换槽**，
   而 `D6-PGCN-CANHOME` 三把尺全赢却被 **G5 双模式阻断** ⇒ 覆盖率不等于可换槽。

## 三、下一班先读的六句（都是实测）

- **「家」是 (包,键) 的性质，不是键的性质**：D3 把 `proto` 压在池里最出风头的 `5:multi4`，那一格**一次没出**，
  却在没加权的 `2:long` 从 15%→**50%**（同 seed 对照只有 5%）；N4 的 `transfer` 家长在 `8:multi` 而非我指的 `2:long`。
- **覆盖推不动的真因是 `payoffW` 的归因面是一张硬编码名单**（`ppo-worker.mjs:411` + `:469-545`：
  tank/armor/proto/cannon/mine/taunt/transfer/miniT/laserEye/combo）。**名单外的键（ring/bigT/holo/curse/jinshield/firestorm）
  在梯度里不存在** ⇒ 我原先写的"即时结算 vs 先攒后用"是错的归因：R 队列样本外按它预测命中 **1/6**，
  改用名单重下同一批预测命中 **6/6**。Q 队列（换蒸馏通路）3 枚全负、2 枚把强度打崩 ⇒ **蒸馏也给不了变招**。
- **现池的可推面已见底**：名单内且家高 25–49% 的 (包,键) 对**全池只有 9 个，本夜 9 个全做完** ⇒
  **站得住 4 个**（`tank`@`TAR9W64-FIX` 67% ‖ `tank`@`TA-H1-S600` 52% ‖ `cannon`@`PG-CN` 73% ‖ `cannon`@`PGCNW64` 75%）
  ‖ 差 2~3pt 两个（正用 12000 局试剂量，S 队列）‖ 没进去三个。
  ⇒ **再涨只有两条路且都要点名**：① 给 `ppo-worker` 补"环境成立才付"的归因分支（可推面 9 → 35+ 对）② coldstart 造新载体。
- **但"名单外推不动"被我自己证否了一半（T 队列，零代码改动）**：现成的 `--shapeKey=ring:0.14 --shapeModes=long`
  把 `DR-R3E` 的 `ring` 从家 40% 练到 **78%**（全局 av 18→44%，2σ=4.9 ‖ 夺1 56→62 ‖ 没洗别的键，`bigT`/`drain` 反涨）。
  **⚠ 真正的天花板换了一格：条件发奖 ≠ 条件行为**——奖励只在 `long` 档发（`ppo-worker.mjs:447/461` 已核对代码路径），
  `ring` 却**在没发奖的多人档全线上涨**（`10:multi` 27→60 ‖ `3:multi4` 18→67 ‖ `5:multi4` 33→70）
  ⇒ 权重把"只在长局奖励的手"抹平到所有桌 ⇒ **卡点是条件化的输入与容量**（19/36 仍 `hid2=24` ‖ `METHODOLOGY §151` 缺对手意图位），
  不是奖励写法。`bigT` 两枚（T2/T3）不动 ⇒ 那条通道对"要成事而非只按键"的键无效。
- **⚠ 量程这一课**：20 局/格时单格 `av` 的 1σ ≈ 11pt ⇒ "40%→50%" 不足一个标准差；
  按 60 局/格重量后**"成家"从 8 枚压到 4 枚**（`transfer`@`TF2-RD` 与 `ring`@`TFW64` 掉回噪声）。**跨量程引数会把噪声读成台阶。**
- **`--entW` 几乎不咬**：0.005→0.02 末拍训练熵 0.169→0.172 ⇒ "策略太尖所以桌上见不到"这条轴**仍未被检验**，
  别把 N5/N6 读成"已否证"；要验它得先找到真正能改尖锐度的入口（或直接在评估侧加 ε 档，`--prod=1` 已有）。

## 四、留给白班裁的两件（都属改锚/改规矩，本段没自决）

1. **`POOL_QUOTAS` 吃哪把尺**：`tools/champion-gate.mjs:194 coverageOf()` 是 **120 局累加 + 5 席全用被测包（自对局）**
   ⇒ 每条 ≥25%/≥50% 都在绿，而逐局口径下 `bigT`/`railgun`/`miniT` **零家**。
   案与代价见 [`PROPOSAL-2026-12-05-coverage-caliber.md`](PROPOSAL-2026-12-05-coverage-caliber.md)（推荐选项 C：新臂吃 `av`、现役池只记录，与 D-31 同型）。
2. **要不要把本段 4+9 枚达标臂真换进池**：换槽要走完整链（`promote --dry` → `measure-point --bake` → `pool-add` → 门），
   且 `firstWin`（arena2 冻结桌）**不等于**在册 `Stage1 winRate`——两把尺不许混引。
   本段只做了 Stage-1 之外的双臂快筛，**没跑 promote 链**，所以池未动。

## 五、盘面待办

### 5.1 交班产物清单（**未出库**，都在 `scratch/arms/`，`registry.tsv` 无名）

> 为什么这次不搬仓外：下面 5 枚是**过了 `promote --dry` 的可换槽候选**，白班若点头就要直接用原权重走完整链；
> 搬走再搬回等于给下一班埋一个"找不到文件"的坑。为防误清理，**wid 全部记在这里**（同名文件 wid 不符 = 被换过 = 不可信）：
>
> | 臂（`.bak` + `.bak.meta.json`） | wid | 状态 |
> |---|---|---|
> | `P7-TAR9-TANK.bak` | `7f4593268f115e17` | ✅ 过链 ‖ `tank` 家 67% ‖ winRate 52.50 **仍在 hard 带** ⇒ **首选** |
> | `P8-TAH1-TANK.bak` | `c95ad48f43e80939` | ✅ 过链 ‖ `tank` 家 52% ‖ winRate 48.50 **仍在现 soft 区间**（<49.33） |
> | `P6-PGCNCANNON.bak` | `41734df7d7c7e653` | ✅ 过链 ‖ `cannon` 家 75% ‖ winRate 54.17（hard 带内）；⚠ **回吐母本 `mine` 家 60→15** |
> | `S1-TKTAC-12K.bak` | `03f158f7f7193b8b` | ✅ 过链 ‖ `tank` 家 **62%**（本批最高）‖ ⚠ **winRate 50.17 越带**（> 现 soft 最高 49.33） |
> | `M2-TKTAC-TANK.bak` | `3b72a8cfdfede38c` | ✅ 过链 ‖ 同母本较逊的一枚（家 48%、switchJs −41%）‖ ⚠ **51.33 同样越带** |
> | `N1-PROTOECO3-NICHE.bak` | `ae64f198c576f901` | 未跑链 ‖ `proto` 家 47%（差 3pt）‖ 加剂量反而退（见 §七之六） |
> | `D6-PGCN-CANHOME.bak` | `ab4d89c241c77794` | ⛔ G5 双模式阻断，**别换** |
>
> **推荐组合 = `P7` + `P8` + `P6`**（三枚都在自己带现有区间内 ⇒ 零带位争议，净 +2 家，已扣 `P6` 回吐的 `mine`）。
> 要拿 `TK-TAC-C16` 那个 62% 的 `tank` 家，就得先裁**带位**：`S1`/`M2` 的 Stage-1 胜率（50.17 / 51.33）**超过现 soft 最高 49.33**
> 且落进 hard 区间（hard min 47.83）⇒ 要么给 soft 抬天花板，要么改判 hard 并退一枚 hard —— **这是白班的决定，不是我代裁的**。
>
> 其余臂（`D1/D2/D3/D4/D5`、`N2/N3/N4/N5/N6`、`M1/M3/M4`、`P1..P5/P9`、`Q1..Q3`、`R1..R6`、`S2`）都是**已判完的证据**，
> 数值全在 `docs/research/evidence-2026-12-05-env-coverage/*.tsv` 与 FINDING 表格里，且**训练链确定性已证（同 seed 同 wid）**
> ⇒ 需要时按 `arms*.sh` 原样重跑即可复现，**可以按 §24 整体挪仓外**；白班若认同就直接搬，不必问我。

### 5.2 其他

- 本段一次自伤：原地覆盖了 `scratch/arms/TK-TAC-C16-w64.bak`（12-04 E3 的中间产物，不在名册，可同法重生成但字节不可复原）
  ⇒ 已改流程：**扩容一律新名 + `--noise=0`**，写在 `arms3.sh` 头部。
- 一个操作性教训：**别在脚本运行时编辑它**——`arms3.sh` 跑途中我插了注释，bash 按字节偏移续读，
  把包文件当命令执行了一次（`window.EPIRUS_CHAMPION_3P_META: command not found`，无害但暴露了机制）。
- `map-table-selftest` 仍不接任何 np-test 门（上一段留的账，未动）。

## 六、复现

```
node training/proto2/game-availability.mjs --games=20 --twice=1        # 考卷档基线（36 枚）
node training/proto2/game-availability.mjs --games=20 --prod=1         # 产品困难档
node training/proto2/game-availability.mjs --games=20 --temp=0.35      # 温度敏感性
bash docs/research/evidence-2026-12-05-env-coverage/arms.sh A          # D 队列
bash docs/research/evidence-2026-12-05-env-coverage/arms2.sh A         # N 队列
bash docs/research/evidence-2026-12-05-env-coverage/arms3.sh A         # M 队列（预测写在脚本头部）
bash docs/research/evidence-2026-12-05-env-coverage/arms4.sh A         # P 队列（9 个 ≥40% 对的压力测试）
node docs/research/evidence-2026-12-05-env-coverage/compare.mjs        # 判定表（⑤ 覆盖枚数在最后）
node tools/np-test.mjs --part=meta-repo ; node training/proto2/selftest2.mjs
```
