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
4. **D / N / M 三波臂**（每臂同 seed 均衡对照、双档口径都量）：见 `FINDING-2026-12-05-game-breadth-and-coverage.md` §四～§六之二。
   **净 +4 枚真载体**（`proto` `cannon` `transfer` `tank` 各 +1 枚"有家的桌 ≥50%"）。

## 三、下一班先读的三句（都是实测）

- **「家」是 (包,键) 的性质，不是键的性质**：D3 把 `proto` 压在池里最出风头的 `5:multi4`，那一格**一次没出**，
  却在没加权的 `2:long` 从 15%→**50%**（同 seed 对照只有 5%）；N4 的 `transfer` 家长在 `8:multi` 而非我指的 `2:long`。
- **推进覆盖率的充分条件是"母本已有 ≥40% 的家"**，不是"这枚包缺这个键"：家 ≥40% 的三对（M2/N4/D6）全部抬进 ≥50%，
  家 30–39% 的一对（M1）**没进**（35→40，且全局 av 反降），家 ≤20% 的五对只有一对撞对经济位。
  ⇒ **P 队列（04:3x 起，9 臂）就是拿这条规则的 9 个 ≥40% 对做压力测试，预测 9/9 成家——少一枚就要写进边界。**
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

- `scratch/arms/` 本段产物（`D?-*` `N?-*` `M?-*` `P?-*`、`*-w64.bak` 扩容件、`scratch/logs/`）**未入池、`registry.tsv` 无名**
  ⇒ 收工按 §24 整体挪 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-05\`，**不要 `rmSync`**。
- 本段一次自伤：原地覆盖了 `scratch/arms/TK-TAC-C16-w64.bak`（12-04 E3 的中间产物，不在名册，可同法重生成但字节不可复原）
  ⇒ 已改流程：**扩容一律新名 + `--noise=0`**，写在 `arms3.sh` 头部。
- 一个操作性教训（值得进 memory）：**别在脚本运行时编辑它**——`arms3.sh` 跑途中我插了注释，bash 按字节偏移续读，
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
