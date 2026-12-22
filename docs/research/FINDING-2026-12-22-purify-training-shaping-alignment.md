# FINDING · 2026-12-22 晚：purify 训练塑形对齐新规则；开 rod 续训 V3-CMB5

> 用户 19:22：「那你直接修然后开训练就是了」。起点 `f94b603d`（上一轮训练研究）；本轮先修 `training/proto2` 的过时 purify shaping，再按研究主推开 rod 低剂量臂。

## 1. purify 训练塑形对齐（2026-12-22 规则）
- `training/proto2/purify-shape-lib.mjs` 重写：
  - `purifyStateOf(me)` 的 `ready` = 与 `purgeSelf` 同清单：stickers、nightmare、tauntPending/tauntByPending、fireWeakNow/Next、mineArmed/mineTurns、rodGuard>0、有效cooldown键、baguaExtra/guardNext、vampire/vampHeal>0、chains 非空。
  - 不再返回/扣 `selfBuffCount`（18:48 后自增益计入 n 回血，旧“自损”逻辑作废）。
  - `purifyPayoffOf({buffs}, effPayoffW)`：有效单位=`min(2,max(1,buffs))`，delta=`effPayoffW*0.9*units`；buffs<=0 仍 −0.4×；`hit=units>0`。buffs 是引擎 purify 事件总状态数 n，旧事件在 ppo-worker 回退 `e.curses`。
- `training/proto2/ppo-worker.mjs`：unlock 门控 PURIFY 只判 `purifyStateOf(me).ready`；删除决策快照的 `purifyReady/purifySelfBuffCount`；reward 改读 `e.buffs`。
- `training/proto2/selftest2.mjs` T22 重写：buffs1→.378、buffs2→.756、buffs3→.756 封顶、空→−.168；验证 chains/vampHeal/mine 触发 ready、cooldown=0 不算。
- `docs/METHODOLOGY.md` §155.5 更新为新口径（不扣自增益；读取 event.buffs；不与旧条款并存）。
- 验证：`node training/proto2/selftest2.mjs` **40/40**；`node training/train.mjs --selftest` exit0。

## 2. 开臂：V3-CMB5（rod 低剂量续训）
- 母本 `docs/artifacts/V3-CMB3.bak`；seed=20261710；**实际6000局（CLI缺省；argv 漏写 `--games=5000`，与计划5000不一致）**；out `docs/artifacts/V3-CMB5.bak`；exit0、104.4s。
- 与 CMB3 同配置：batch96/epochs3/minibatch256/lr.00015/temp.5/clipEps.15/targetKl.03/gamma.96/gaeLambda.95/criticHid64/selfPlayFrac.25/poolOppFrac.25/pfsp1/pfspTeamFrac.25/workers4/anchorKlW.04/anchorBuf400/klCand.02/entW.007/payoffW.42/crossFireW.22/zeroThreatDefPen.12/isFix1/full arenaPool+arenaShapes。
- **唯一改动**：`--unlock=rod --unlockProb=0.02`（不是 CMB3 的 armor,tank,taunt .04）；因为是从已有 rod 23% 的 CMB3 起步，选低剂量。
- 训练读数：CMB3 基线 `keyCounts.rod=38, payoffHits.rod=0` → CMB5 `keyCounts.rod=212, payoffHits.rod=98`；meanScore .3101（CMB3 .3174，非同剂量）。训练期 rod 使用/命中大增；必须看 Stage1 effectRate 才知是否有效。
- **筛查结果（fx-pool1222a，fp7da4f9a6，wid=08fb39b19883ecdf）**：
  - Stage1 union19/30（self16）；`rod use=146, modeA=29, modeABlocked=30, modeADmg=30, modeB=117, modeBTriggered=86, modeBExpired=26, effectRate=78.8%` —— 从 CMB3 的 23% 拉起，已达 ≥50 线。
  - 用 gap-lib `probe` 同尺比对 CMB3→CMB5：有效票 **7 → 10**，新增 `drain / bigT / rod`，原7票（transfer,railgun,proto,ring,taunt,snipe,tank）**全保留**，lost=[]。
  - 2P 80局/格：平均 **98.37%** / 最差 **77.50%** / PASS（无结构零、无成片落后）。
  - `promote-champion --dry`：**rc6 阻断 1项：场A 还手率 16.5% < 20%**（被围殴时主动+反弹+生效转移；CMB3 基线 35.5%）。G4 已过：long 最克滚环流 45.3%<60、multi 54.3%<60。数值：主动伤害卡3.4%（CMB3 9.2%），反弹出手200/触发256，生效转移22；胜率94%。
  - ⇒ **未入池/未过完整链**；本轮不 `--force`。信号很强但有行为门槛：rod 大量换成防御/反弹，被围殴时的主动还手掉到线以下。

## 3. 下一步研究/训练建议（待用户决定）
- 不直接 force；下一臂先解决场A还手：可同母本 CMB3、同 seed 但 `--unlockProb=0.01`（半剂量）或从 CMB5 加短程行为回修；主判据除了 rod effectRate≥50、G4通过，还必须 **场A还手≥20%**。
- 如果只改 `unlockProb .01` 回不来，就先把训练期的攻击/还手行为拉回来，而不是再加 rod 奖励；CMB5 已证明这个方向能把 rod 从23→78.8且多出3张有效票，路线不是问题，问题是被动化。
- `V3-CMB5` 暂不入池；等场A修复且通过完整链再谈替换/扩池。
