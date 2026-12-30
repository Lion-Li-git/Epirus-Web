# PLAN — 2026-12-30 通宵班（`23:30 → 07:00+08:00` · 交接给千问）

> 基线：[`b7bbb80e`](https://github.com/Lion-Li-git/Epirus-Web/commit/b7bbb80e)（`v2.4.40` / `epirus319`，工作树洁净，`poolSig=22b4e5f1ad8f`，`fx-pool1229a`，Actions 双绿）。
> 旋钮配置仅引用 [`training/TRAINING-KNOBS.md`](../../training/TRAINING-KNOBS.md)，本文件不复抄表。
> 硬约束：**保持 `hard 12 / soft 12`（共 24 枚）**、**零 `--invite`/`--seat=`/`--arena=0`**（`AGENTS §25–26`）、**不跑整轮门禁**（`AGENTS §9/§30`）、**删除一律仓外隔离**（`AGENTS §24`，先对账 `registry.tsv`）、**不动 `fx-pool1229a` 锚与独票载体**（`TN-PRO3` / `CN-CS8-GS3` / `V3-CMBS`、`hard:mirror` 独票 `V3-D1221-CS-DG`、`hard:purify` 独票 `KD-CAN4`、`soft:holo` 独票 `MT-UP1`）、**可训练性 `selftest3` 只拦梯度启动不进池判断**（`AGENTS §32–33`）、**旧包人席均值漂移仅提示不阻断**（`AGENTS §34`）、**夜班直接决策执行不留“待裁”**（`AGENTS §23`，涉及 `§10` 不可逆/契约面按本计划明确边界执行）。

---

## 一、起跑盘面（`2026-12-30 23:25+08:00` 实测核对）

- **池规模与阶梯**：`24 = hard 12 / soft 12`，`invited=0`，`bad=[]`，`unified.tsv 1288` 行；`arR` 中位 `hard 71.5 (min 40.7) vs soft 31.8`（`gapR=39.7pt`）；`diff-ladder 16/16 ≥5.27σ`（`5.27σ–15.32σ`）；`bundle` 24 分片（`7,853 KB`）；`rebuild-map 106 PASS / 0 FAIL`。
- **覆盖缺口（`OK 55 / 缺口 6`）**：
  - `hard`（`OK 26 / short 5`）：`mine 1/3`（差 2）｜ `cannon 2/3`（差 1）｜ `miniT 2/3`（差 1）｜ `laserEye 2/3`（差 1）
  - `soft`（`OK 29 / short 1`）：**仅余 `soft:bigT 5/6`（差 1，补齐即软带 30/30 清零！）**
- **现役 `negHolo = 227`（较 `807` 已累降 `-71.9%`）精确明细**：
  - 头部 3 枚软带可直换大户（合计 **`110` 次，占 `48.5%`**）：`T1B2-CL4 (67, -9.0%)` · `ARM-Z0P38-V8 (26, -25.0%)` · `ARM-EFF3-V6 (17, -23.5%)`
  - 强带残余：`TN-PRO3 (34, 锚/真包 +94.4%)` · `P4C-HF4 (30, 真包 +66.7%)` · `ECO-CL-S50 (21)` · `V3-D1221-CS-DG (14, hard:mirror 独票)`
  - 零星尾数（合计 `18`）：`V3-AR13F (4)` · `FS-CS7-MT2 (3)` · `MT-CM6-BT1 (3)` · `AR13F-H3-MT1 (2)` · `KD-CAN4 (2)` · `MR-HL-R1 (2)` · `V3-D1221-CMN2 (2)`
- **已知闲置现货**：`scratch/arms/CN-CAN4.bak`（`hard:cannon 1235@65.3%`, `rAll=93.5`, `holo=0`，四关绿）、`scratch/arms/EFF3-HF1.bak`（精确 `duelAssembly G4[multi] 珠爆发 = 41.7%`，远低于 `60%`）。

---

## 二、晚班前已解剖的三组根因（严禁继续盲调打地鼠）

晚班收尾前已完成同种子回放、逐手统计、logit 探针与反事实消融，确认此前三组反复卡闸由 **2 个共性机制错配** 引起：

1. **进攻/反龟塑形归零 + `payoffW` 虹吸**：原父代（`ARM-Z0P38-V8` / `ARM-EFF3-V6`）带 `dmgW=0.14–0.20, pierceW=0.18, clearW=0.22, defTax=0.03`；本轮微调全把它们置 `0`、只留 `payoffW=0.10–0.20`。而 `ppo-worker.mjs` 里 `laserEye` (`0.8×payoffW`) / `proto` (`0.9×payoffW`) / `taunt` (`0.35×payoffW`) 大量发奖，**`gun/snipe/sword` 的 `payoffW = 0`** ⇒ PPO 一遇压力就往 `charge(boom)→laserEye`、`proto`、`taunt` 逃逸。
2. **`arenaPool="names:某脚本×5~6,..."` 破坏 `stratified` 且反杀目标对比**：传入 `names:` 会关掉分层池并让 5P 桌同时塞入 2–4 只同类脚本（`selfPlayFrac` 仅 `0.15`），与 G4 的「1 脚本 vs 4 同包」装配相反。实测 `EFF3-HF3`（`beadburst×6`）、`T1B2-CL4-SW1`（`swordspam×5`）、`T1B2-SW1`（`swordspam×6`）**全部越练越差**。

---

## 三、分波次通宵作战计划

### Wave 1（`23:30 – 01:30` · P0：精准收口 3 枚软带 `negHolo` 大户，发 `v2.4.41 / epirus320`）

> 目标：用对准根因的最小手术拿下 `Z0P38` / `EFF3` / `T1B2`，将 **`negHolo 227 → ≤130`**（降近百次！），同时为 `soft:railgun` 补出余量票。

1. **W1-1 · `Z0P38` 替 `ARM-Z0P38-V8[soft]`（`negHolo -20` + 第 7 张 `soft:railgun` 票）**
   - **病灶**：`Z0P38-HF1` 靠 `gun 16%` 过场A（`20.8%`），但打 `reflectspam` 每局撞反弹 `1.57` 次致 `seatKill=2`；`HF2/ZPF65-AG` 砍死 `gun (<1%)` 改刷 `charge→laserEye`（`laserEye/cannon` 在 `rules.js` 无 `dmg.amt` 不计场A `retort`），把场A 拉崩到 `8.0%`。
   - **手术方案**：**停用 `ZPF65-AG` 路线**；从 `scratch/arms/ZPF50.bak`（场A `17.2%`、`gun 10.3%`）或 `Z0P38-HF1.bak` 出发：
     - **砍低 `payoffW`（`0.10 → 0.02–0.03`）** 切断 `laserEye/proto` 虹吸；
     - **恢复 `dmgW=0.16–0.20, pierceW=0.18, defTax=0.03, zeroThreatDefPen=0.10`**（还原 `ARM-Z0P38-V8` 原配方骨架），配中等 `holoPen=0.22–0.26` + 轻 `snipe/sword` 或 `cannon3` 引导；
     - 对手池保留温和 `reflectspam`（≤2 槽，勿 6 槽）+ 常规猛攻/混合对手，让它用**穿反弹且计入场A `isDmg` 的 `snipe/sword/railgun`** 同时过 `场A ≥ 20%` 与 `全程刷反弹 < 20%`。
   - **过关标准**：`holo ≤ 8`、`railgun ≥ 20@50%`（或至少保原票 `whatif ΔOK≥0`）、`场A ≥ 22%`（留出噪声安全垫）、`human-seat 100g 全格 < 18%`、`promote --dry EXIT=0`。

2. **W1-2 · `EFF3` 替 `ARM-EFF3-V6[soft]`（`negHolo -6~12` + 另 1 张 `soft:railgun` 票）**
   - **病灶**：反事实消融已实锤 `EFF3-HF2` 仅把 `BB` 持 `ep≥3`/电珠时的攻击指向 `BB`，`BB` 胜率就从 **`56.7% → 2.7%`**！它败在目标反选（`whenArmed = 16.3% < 25%`）及 `HF2/HF3` 面对电珠狂按 `reflect (34.2%)` / `ring (29.4%)` / `taunt (11.2%)`（`railgun` 穿反弹且合法满足 `taunt`）。
   - **手术方案（先查现货再练）**：
     - **Step A（5 分钟快查）**：立即查 `scratch/arms/EFF3-HF1.bak`（精确 `G4[multi] 珠爆发 = 41.7%` 极健康）的 `Stage-1 holo/railgun` 与 `human-seat`，并做 1 组 `pack-fuse(EFF3-HF1, EFF3-HF2, t=0.35/0.50/0.65)` 快筛，看能否零训练直接拿到 `G4 < 55%` + `railgun ≥ 20` + `holo ≤ 12`。
     - **Step B（若需重训）**：从 `EFF3-HF1` 或 `EFF3-HF2` 出发，**严禁 `names:beadburst×6`**；改用 **`selfPlayFrac=0.40–0.50` + 默认池/仅 1–2 槽 `beadburst`**（还原「3 同族 + 1 `beadburst`」场景），**恢复 `dmgW=0.14, pierceW=0.15`、压低 `payoffW`（`0.20 → 0.08`）**、保 `railgun:0.16–0.20` + `holoPen=0.35`。

3. **W1-3 · `T1B2` 替 `T1B2-CL4[soft]`（头号大户 `negHolo 67 → ≤25`）**
   - **病灶**：刚实测 `T1B2-CL4-SW1` 体检红在 `G4[multi] 激光剑 66.7%` + 反弹墙 `0.00/局` + `railgun 掉至 7`——全因 `names:swordspam×5` 拆掉分层池且 `payoffW=0.14` 喂爆 `charge(boom)→laserEye`（120 局 `762/762` 全爆珠、`0` 电珠，攻击类仅 `3.1%`）。
   - **手术方案**：**彻底废弃 `names:swordspam×5/6` 与 `CL6` 分支**；直接从在池健康母本 `docs/artifacts/T1B2-CL4.bak`（`G4=44.3%/40.3%`）出发：
     - **保留 `arenaPool=""`（默认 `stratified` 分层池）**；
     - **大砍 `payoffW`（`0.14 → 0.03`）** 断掉 `laserEye` 虹吸，配 **`dmgW=0.10, pierceW=0.10`**（守住反弹墙主动伤害与 3 血防剑），配 **`lamC + lamF`**（或 `shapeKey=railgun:0.25` + 低 `payoffW`）保电珠转化；
     - `holoPen=0.32–0.38` + 低 `lr=3.5e-5` + 强 `anchorKlW=0.065–0.075`，稳步洗 `holo` 不破坏原结构。
     - *解锁联动*：若 W1-1 或 W1-2 先入池已补出第 7 张 `soft:railgun` 票，`T1B2` 升级只需 `whatif ΔOK ≥ 0`（即便 `railgun` 不足 20 也不卡 `soft:railgun` 覆盖，但仍须过 `promote --dry EXIT=0` 与 `反弹墙 > 0.5/局`）。

4. **Wave 1 入池收口（`v2.4.41 / epirus320`）**：
   - 先 `git stash create` 留回退点，全部通过 `promote --dry` / `2P 80g` / `human-seat 100g` / `pool-swap-whatif` 后，走 `node tools/pool-batch-swap.mjs --ver=epirus320 --ladder=full --jobs=6`；
   - 更新 `index.html` / `README.md` / `CHANGELOG.md`（含 D82 `.bak` 点名），跑定向门（`meta-repo` / `meta-lint` / `ship-pool` / `D233` / `training/knobs.mjs --check`），提交推送。

---

### Wave 2（`01:30 – 03:30` · P1：覆盖清零冲刺 + 次级 `negHolo` 压降，发 `v2.4.42 / epirus321`）

> 目标：在 `hard 12 / soft 12` 盘面下攻克最后 6 处缺口（优先让 **`soft` 达成 `30/30` 零缺口**、把 `hard` 缺口从 5 压到 ≤2），并顺手再削 `ECO-CL-S50 (21)` / `V3-D1221-CS-DG (14)`。

1. **W2-1 · `soft:bigT 5→6/6 OK`（软带全 30 技能清零！）**
   - 优先路线：`MT-CM6-BT1` 已有 `bigT=10@80%`（离 `20@50%` 仅差 10 手剂量，且 `mine 30@26.7%`、`miniT 25@0.36` 均健康）⇒ 从 `docs/artifacts/MT-CM6-BT1.bak` 轻加 `bigT:0.22–0.28 + anchorKlW=0.065 + holoPen=0.14` 补齐 `bigT ≥ 20@50%` 且严守 `mine/miniT` 不掉（切勿重走 `BT2/BT3` 掉 `mine/miniT` 的高 `lr` 路）。
   - 备选路线：从 `ARM-EFF3-V6` 新升级体或 `V3-AR13F[soft]`（同时清掉 `holo=4`）补 `bigT`。

2. **W2-2 · `hard:cannon 2→3/3 OK`（最容易翻绿的强带缺口）**
   - 先验现成 **`scratch/arms/CN-CAN4.bak`**（`rAll=93.5`, `cannon 1235@65.3%`, `holo=0`, 四关绿）在 `fx-pool1229a` 下的 `pool-swap-whatif`——枚举替换哪枚非锚非独票 `hard` 包能拿 `ΔOK=+1`（若原位替不了，则从 `ECO-CL-S50` 或 `BT-AR15-S30` 做轻 `cannon3` 续训，顺带把 `ECO-CL-S50` 的 `holo 21` 压到 `≤8`）。

3. **W2-3 · `hard:laserEye 2→3/3` / `hard:miniT 2→3/3` / `hard:mine 1→2–3/3` + 顺手洗 `V3-D1221-CS-DG (14)`**
   - **`hard:laserEye`**：优先从带 `charge` 基础且无掉票风险的 `hard` 包（如 `SW-HP12-P1` / `FS-TR-BT2`）或 `V3-D1221-CS-DG`（必须用 `unlock=mirror` / 强 `anchorKlW` 死保 `hard:mirror` 独票，顺带洗掉 `14@-100%` 废全息！）；
   - **`hard:miniT`**：**禁用提高 `wastePen` 的旧路**（`AR13F-H3-MT4` 已证伪 `immune→58.9%`），改从 `AR13F-H3-MT1`（已有 `miniT 44@0.227`）或 `CN-CS8-GS3` 之外的非锚强包用**定向 `--payoffW`（只靠 `miniT` 命中收益，降 `wastePen≤0.03`）+ `--unlock=miniT`** 抬高 `avgPoints ≥ 0.30`；
   - **`hard:mine`**：`AR13F-H3-MT1` 已有 `1/3`，挑一枚高 `rAll` 强包（如 `BT-AR15-S30` / `FS-TR-BT2`）低权重 `--unlock=mine` + `minePen=0.12` 尝试补第 2 票（未达标不强上）。

4. **Wave 2 入池收口（`v2.4.42 / epirus321`）**：同 Wave 1 标准链，零绕闸提交推送。

---

### Wave 3（`03:30 – 04:45` · P1：`SUPPORT_PRIOR=0` 关先验全池实测验收）

> 背景：用户把 `holo` 降档 `T4` 并持续压低 `negHolo`，最终目的是评估**关掉页面部署层全息注入 `Trainer.setSupportPrior(2)`**（[`js/ui/ui.js:21`](../../js/ui/ui.js)），让引擎与产品彻底干净统一。

1. **前置核查**：确认当前全池 `negHolo`（期望经 Wave 1–2 已压至 **`≤120`**，且无单包超过 `35`）。
2. **全池 24 枚 `SUPPORT_PRIOR=0` vs `2` 配对审计**：
   - 运行 `node tools/probe-support-prior.mjs`（确认引擎 9 条自证绿）；
   - 写/跑对比脚本当场对现役 24 枚池包逐一量取 **`SUPPORT_PRIOR=0`（裸包）vs `SUPPORT_PRIOR=2`**：
     - 全池 `holo/局` 与 `negHolo` 变化（重点盯 `T1B2`、`TN-PRO3`、`P4C-HF4`、`ECO-CL-S50`、`CN-CS8-GS3`、`MT-UP1`）；
     - 24 枚在 `--support=0` 下的 `promote-champion --dry --support=0` 关键门（`C 全息/局 ≤ 2`、`G4`、`G5`、平局率）；
     - `probe-pool --support=0` vs `--support=2` 的胜率/阶梯变化（`probe-diff-ladder` 本身已是 `SUPPORT_PRIOR=0`）。
3. **落盘报告**：产出 `docs/research/FINDING-2026-12-31-support-prior-off.md`，给出逐包对照表与明确结论：
   - **绿灯判据**：全池 24 枚在 `SUPPORT_PRIOR=0` 下无任何包触发 `全息/局 > 2`、无新增 `G4/G5` 破线、全池 `holo` 净效无显著退化；
   - **执行边界**：因关闭 [`js/ui/ui.js:21`](../../js/ui/ui.js) 属于面向玩家的现网部署口径切换（且涉及既有以 `SUPPORT_PRIOR=2` 跑出的 `exam4n-arena-page` / 页面门禁联动），**本班完成全部实测数据、给出明确“可关 / 需先再洗哪 1–2 枚”的结论与一键改动清单**，不私自改现网 `ui.js`（或仅在确认全绿后开独立验证分支/记录，留给白班用户最终拍板一键合入）。

---

### Wave 4（`04:45 – 06:30` · 长耗时通宵批处理：全库重算、投影刷新与仓外卫生）

> 专门安排在后半夜无人交互时段跑完所有长耗时全库重算任务（每项完成后验证再提交）：

1. **全库技能报告与 `holo=T4` 新口径整池刷新**
   - 跑 `node tools/pool-skill-report.mjs --stage=1 --all-pool --jobs=6`（若本班未换锚，确保 24 枚全部在 `fx-pool1229a` 最新权重下零缺失、零陈旧 `skill-report/<id>.json`）；
   - 若 Wave 1–2 有换包未补齐 Stage-2，补跑 `--stage=2`；
   - 重建技能页：`node champion-map/build-skill-page.mjs`，确认 `holo` 已按 `T4` 展示且 `OK/short` 与 `tools/pool-skill-coverage.mjs` 逐项一致。

2. **全库缺失读数审计与回填（`champion-map/data/` 1288+ 枚全库）**
   - 先跑只读审计：`node tools/audit-register-coverage.mjs` 与 `node tools/map-audit.mjs`；
   - 对审计发现的缺格（`features.tsv` / `feasibility.tsv` / `behavior-signatures.tsv` / `exam4n-arena-1214.tsv` / `arenaB-conditions-1214.tsv`），按 [`champion-map/pipeline/backfill.mjs`](../../champion-map/pipeline/backfill.mjs) 补齐（注意遵守 `AGENTS §8`：不覆盖旧尺同名列，新尺必开新列族）。

3. **全库 t-SNE 2D/3D 与 `1.8` / `2.0` 分版本投影全量重算（长耗时主项）**
   - 背景：近期连续入库大批 `2.0` 权重，增量贴点（`project-batch.mjs`）会造成 `2.0` 高地边缘小盆地不规整；
   - 依次执行：
     1. 全库投影重算：`node champion-map/proj-tsne.mjs`（先 `--dry` 或备份 `projections.tsv`）；
     2. 分版本单图投影重算：`node champion-map/pipeline/rebuild-version-projections.mjs`（同步刷新 `1.8` 与 `2.0` 单版本视图坐标）；
     3. 重建页面并过全套地图自检：`node champion-map/rebuild-map.mjs`（须 `106 PASS / 0 FAIL`，且核对 `lint-viewer` 绿）。
   - *注*：重算全库投影前先用 `git stash create` 或保留旧 `projections.tsv` 对比邻域保真度，确认保真度持平或提升再落盘。

4. **全池行为距离与谱系完整性复核**
   - 跑 `node tools/pool-behavior-distance.mjs`（核对最新 24 枚池的最近邻 JSD，确认无新增 `<0.02` 克隆对）；
   - 跑 `node champion-map/check-lineage.mjs`（确认新增包的 `parent`/`fam` 链无断边）。

5. **仓外隔离清理 `scratch/arms/` 过期失败件（严格守 `AGENTS §24`）**
   - 先用脚本与 `champion-map/data/registry.tsv` 全量对账：**凡在册路径一律不动**；
   - 将未在册、且已淘汰的历史实验权重/日志（如 `PR-RG-*`、`Z0P38-V9..12`、`T1B2-CL1..3/CL6F/SW1`、`MT-UP1-BT*`、`AR13F-H3-MT2..4` 等）保留原相对路径整体移动到 **`D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-31\`**，**严禁 `rmSync`/`Remove-Item` 物理删**；
   - 保留现货：`CN-CAN4.bak`、`EFF3-HF1.bak` 以及本班所有入池/待跟进母本。

---

## 四、已证伪 / 禁复跑清单（本班严禁重踩）

- **结构配方禁区（今晚新证伪）**：
  - 严禁给 `T1B2` 传 `arenaPool="names:swordspam×5/6,..."`（拆掉 `stratified` 池，把 `CL4` `multi` 从 `44.3%` 打炸到 `66.7%`，把 `CL6` `multi` 从 `6.0%` 打炸到 `51.7%`）；
  - 严禁给 `EFF3` 传 `arenaPool="names:beadburst×6,..."`（不修目标反选，反把 `ring` 推到 `29.4%`、`taunt` 推到 `11.2%`，`BB` 胜率更差）；
  - 严禁继续在 `dmgW=0, pierceW=0, defTax=0` + `payoffW≥0.10` 下给 `ZPF65-AG` 堆 `aggro/gunspam`（只会更疯狂逃进 `charge/laserEye/proto` 把场A 越拉越低）。
- **既有禁复跑**：`ECO-S55Z + wastePen`（掉 `bigT`）、`AR13F-H3-MT4` 靠拉高 `wastePen=0.16` 推 `miniT`（`immune→58.9%`）、`BT-AR15-S30 + cannon` 硬推、`ARM-T1B2-V2` 往 `8P hard` 硬推、`MR-HL-R1.bak` 作梯度起点（`selftest3` 红）、`MT-UP1-BT2/4/5` 与 `MB42`（破 `soft:holo 1/1`）、`MT-CM6-BT2/3`（掉 `mine/miniT`）、`PR-RG-*` 同款跨盆地线性融合。

---

## 五、时间节奏与早班收口（`06:30 – 07:00`）

| 时段 | 里程碑 | 必过定向门（不跑整轮） |
|---|---|---|
| `23:30–01:30` | Wave 1（`Z0P38`/`EFF3`/`T1B2`）→ 发 **`v2.4.41`** | `meta-repo` / `meta-lint` / `ship-pool` / `D233` / `knobs --check` |
| `01:30–03:30` | Wave 2（`soft:bigT` 清零 + `hard:cannon/laserEye/miniT/mine`）→ 发 **`v2.4.42`** | 同上 + `pool-skill-coverage` + `diff-ladder` |
| `03:30–04:45` | Wave 3（`SUPPORT_PRIOR=0` 全池 24 枚配对实测 + `FINDING` 报告） | `probe-support-prior` + 逐包 `--support=0` 留痕 |
| `04:45–06:30` | Wave 4（全库 `backfill` / `skill-report` / `proj-tsne` + `rebuild-version-projections` + `rebuild-map` + 仓外隔离） | `rebuild-map 106/106` / `audit-register-coverage` / `map-audit` / `meta-repo` |
| `06:30–07:00` | 收口：写 `docs/research/HANDOFF-2026-12-31-morning.md`、更新 `README.md`（仅最新现状，范围用 `–` 不用 `~`）、确认推送后 GitHub Actions `gates` & `pages` 双绿 | 工作树洁净、无未跟踪废件、早报列明 `OK/缺口`、`negHolo`、`SUPPORT_PRIOR=0` 结论、全库重算结果 |
