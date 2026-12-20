## v2.4.1 — 12-21 夜班（换代债的补救：三枚同带顶替 `V3-PFSP-C1-CANM / V3-V2-MINE-ARM / V3-V2-E3B-F60-W2 → V3-Q1221-M1B / M2C / M4` ‖ 池仍 20 枚 `hard 10 / soft 10` ‖ 缓存戳 `epirus281`）

- **入池动作全部走自动成员**（不带 `--invite` / `--seat=` / `--arena=0` 任何例外通道，AGENTS §25）：三枚新件的体检都 `pass`、2P 相对入池闸都 `PASS`（无结构性零 ‖ 成片落后 1/1/1 格，线 3）、人席否决 `0` 格。`pool-add --audit`：`untracked 0 ‖ dupWid 0 ‖ blockedAuto 0 ‖ untestedAuto 0 ‖ seatKilledAuto 0 ‖ seatUnknown 0 ‖ arenaUnknown 0`。
- **做法是"补救"而不是"再发现"**：`distill-v3`（12-20 换代用的那条通道）在仓里没有实现 ⇒ 不可重跑；在册证据是同尺 A/B 的 **18 对母子 122 条受损**（清零 65 ‖ 剂量掉 45 ‖ 率掉 12）。本班因此**拿 v2 原件在 v3 规则下重做迁移**（`ppo-train --up=<v2原件> --bagFix=1 --seqOutV2=1`，`--arenaPool` 覆盖 `tools/p2-baselines.mjs` 那 20 格），配方逐字见 [`FINDING-2026-12-21-night-v3e-and-candidates.md` §十五之二](docs/research/FINDING-2026-12-21-night-v3e-and-candidates.md)。
- **三枚新件的实测形状**（同尺 `fx-pool1220v3e ‖ fp=a44c0862`，`--stage=1` 120 格 × 10 局）：
  - `V3-Q1221-M1B`（soft，替 `V3-PFSP-C1-CANM`，后者体检真值 `G(long) 2.41<3`）：并集 **18/30** ‖ 有效票 3（`mine ✓/78 触发 48.7%`、`ring ✓/374 断链 13.2%/均链 9.84`、`snipe ✓/2098`）‖ 场A 还手 **50.1% ±9.8** ‖ `G(long) 6.16`。这是池里**第一张真·有效埋雷票**。
  - `V3-Q1221-M2C`（hard，替 `V3-V2-MINE-ARM`，后者换代后 `mine` 覆盖 **0 手**、靠 `invited=1` 挂池）：并集 **21/30** ‖ 有效票 4（`ring ✓/3746`、`tank ✓/204 95.6`、`snipe ✓/1247`、`sword ✓/1515`）‖ 会埋雷但按次效率 **1.7%（线 25）不达**。
  - `V3-Q1221-M4`（hard，替 `V3-V2-E3B-F60-W2`，后者体检真值 `场A 还手 11.0% < 20%`）：并集 **22/30** ‖ 有效票 7（`miniT✓ ring✓ railgun✓ drain✓ proto✓ snipe✓ sword✓`）‖ 页剂量 `shortR 0.853` 属 hard 段。
- **档位按测得页剂量定，不按"顶谁的档"继承**：`M4` 的母本在 soft，但 `shortR 0.853` 高于现役 soft 上界 0.538 ⇒ 进 hard 并顶掉一条真值 block。账见 [`FINDING §十七之四`](docs/research/FINDING-2026-12-21-night-v3e-and-candidates.md)。
- **技能覆盖按带各算后的现状（不粉饰）**：`30/30` 键仍全覆盖，但按 T1 ≥2/3 ‖ T2 ≥1/2 ‖ T3 ≥1/4 ‖ T4 ≥1/10 的**分带双门槛（会用 + 有效）**只有 `snipe` 与 T1 的 4 条无按次尺项达标；`ring` 差 hard 侧（效 3 / 需 5），`drain` 的 hard 侧补到 3/3、soft 只 2，`mine`/`miniT`/`taunt`/`transfer`/`laserEye`/`purify`/`mirror`/`rod` 均 SHORT。逐键分带账见 `docs/research/evidence-2026-12-21-night-p0/gap-effect-table-final.txt`。
- **不可训与点名件减少**：`selftest3` 现役过不了的从 **5/20 → 3/20**（`V3-HOLO-P12-P2`、`V3-DIV-LEW-P1`、`V3-HL-P18HP-s7`）；`invited=1` 从 **3 → 2**（`V3-HOLO-P12-P2`、`V3-COMBO5K-M`）。
- **量具/门禁的三处修复**：
  - `tools/pool-add.mjs`：人席表代次参照此前写死为"此刻池表"，而新件的杀刀行只能由含它的名册跑出 ⇒ **任何新权重都进不了池**的死锁（12-20 `175629b7` 之后只做过退役，从没被新件试过）。改成"落地后的名册"并加 `--pool=<最终名册>` 参照；**只对入新件生效**（改档仍按此刻池，否则门 ⑮ 的跨档探针必红）。三条变异都验过会拒绝。
  - `docs/research/evidence-2026-12-21-night-p0/fill-floor.mjs`：入池前的地板行/体检 JSON 只能走量具自己的 `arenaFloorOf + appendFloor`（`--packs=` 只认池成员表 ⇒ 自锁）。
  - 记下两个静默陷阱：`pool-skill-report --stage=1 --candidate=… --bake` **只烘页不测量**（`main()` 在 bake 分支早 return）‖ `measure-point --reuse` **跳过 arena 腿**（要单跑 `arena-eval` 两档剂量）。另：`pool-add --dry` 并不干，会就地刷地板行并追加 6 行 `arenaB-conditions-page`。
- **实测成本（下一班排产用）**：`ppo-train` 一臂独占 **69–76s**（带竞争 153–240s）‖ `pool-skill-report --stage=1` **20–40s/枚** ‖ `promote-champion --dry` **130–170s** ‖ `promote-champion2p --games=140` **≈15s** ‖ `pool-2p-dist` 全表 **20s**（不是几分钟）‖ `pool-seat-canonical` 两批 ×20 枚 ×200 局/格 **≈8 分钟** ‖ `selftest3` **6–9s**。
- **已知未完项**：难度阶梯在册账（`tools/diff-ladder-claims.mjs`）因名册换人而签名过期，本班按池形态整批重测后换代（见本节末尾）；`V3-HOLO-P12-P2` 的替代件 `V3-Q1221-M9` 三项都好但 `seatKill=2` ⇒ 需点名，未进；`V3-DIV-LEW-P1` 的重迁移 `M3` 会把 `purify` 洗到 0 手（低频键补不回）⇒ 没顶；`M6/M7/M8` 三枚都栽在 `G4「无一行脚本能以 >60% 击败它」` ⇒ 留候选。
