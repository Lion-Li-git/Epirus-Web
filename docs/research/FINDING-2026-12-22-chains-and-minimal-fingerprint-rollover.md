# FINDING · 2026-12-22 傍晚：铁索连环可净化 + 最小成本规则指纹换代

> 起止 18:57–约19:06；用户令「那你加进去吧。然后你看看怎么样最小成本做指纹换代」。沿用 18:48 的净化新规（3ep 不变，n 总状态回 n−1）。

## 一、铁索连环纳入净化（2026-12-22 用户裁定）
- 规则：`docs/RULES-2P.md` §净化/§铁索连环补入；卡面 `js/core/rules.js` desc 同步。
- 实现：`js/core/resolve.js` `purgeSelf`：`me.chains.length` **每条连边计 1 项**（与符咒逐枚、其它技能合算 1 一致）；清空自己 `chains` 后遍历 `state.p`，把每个对手 `chains` 中本人的 pid 移除 → **双向断链**。
- `js/train/evo.js hasPurgeable` 增 `chains.length>0`，否则菜单会把仅持铁索的净化摘掉。
- 事件：`purify.curses` 仍符咒数，`purify.buffs` = 总状态数（含铁索连边）；heal 事件 n−1。
- 验证：`spec` **125/125**（新增 R60d：2人1条边→双向清0、buffs1、n=1回0；3人0与1/2各1边→全清、buffs2、n=2回1）；D142（FIELDS 加 chains）**1/1**；D148 **1/1**；`train --selftest` 通过；`skill-value-lib --selftest` 通过；meta-repo 12/12。**未重跑强度/训练**（用户：这类改动不影响当前对局强度）。

## 二、规则指纹换代调研与最小成本执行
### 当前事实
- 18:48 那笔（吸血鬼+总状态回血）时指纹 `b49c0ee9 → 80efc17a`；本次加铁索后现算 = **7da4f9a6**。
- 依赖当前指纹的机械门（读代码确认）：
  - `D16`：`js/bundled-champion.js`、`js/bundled-champion-3p.js` 的 `EPIRUS_CHAMPION_META.rulesFingerprint` == 现算值 + `examScoreAtBuild` 存在。
  - `D234 ⑩f`：28 枚 `champion-map/data/skill-report/<id>.json` 的 `rulesFingerprint` == 现算，`fixtureKey` == `fixtures.tsv` 的 fixtureKey（本次夹具没变，仍 `fx-pool1222a`）。
  - `D234 ⑮c`：`champion-map/data/page/pool-2p-dist.tsv` 的 `rulesFingerprint` 列唯一且 ==现算（另验 poolSig/poolN/games）。
  - `D234 ⑮d`：两本人席表 `champion-map/pool-seat-90210.tsv`、`-90211.tsv` 的 `rulesFingerprint` 列 ==现算且池签名一致。
  - `D234 ⑭` 只查 `arena-noise-floor-1214.tsv` 存在/受控，不要求它的 fp 列等于现算；`arenaB-conditions-*` 是历史记录，不参与当前指纹比较。
- `rules-fingerprint.mjs` 覆盖 core 四件+policy2 两个文件，任何规则/策略改动都会换指纹；不可只改注释骗过（`resolve.js` 已实质改了）。

### 最小成本路径（已执行）：仅元数据换代，不重测
用户已裁定此改动不影响当前对局强度、不重测。因此最便宜的是**直接更新现役测量账的指纹字段**（只改 metadata，不动权重/矩阵/成绩），而不是重跑 `pool-skill-report stage1/2`、`pool-2p-dist`、`pool-seat-canonical` 等全部量具。读数沿用旧值；这不是新规则下的重新认证，而是按用户等价裁定的换代戳。
改动文件（34 个，均为 `b49c0ee9 → 7da4f9a6`，只改指纹字段/单元格；不改 measuredAt/数字/权重）：
- 28 × `champion-map/data/skill-report/*.json`（28 个字段）
- `champion-map/data/page/pool-2p-dist.tsv`（20 行）
- `champion-map/pool-seat-90210.tsv` / `pool-seat-90211.tsv`（各 58 个单元格）
- `js/bundled-champion.js` / `js/bundled-champion-3p.js`（各 1 个 META 字段，权重逐字节不动）
- `champion-map/skill-report.html`（57 处指纹文字）
留着不动的历史：`docs/research/evidence-*` 的旧证据、`arenaB-conditions-*.tsv`、`arena-noise-floor-1214.tsv` 旧 fp 行、`fixtures.tsv` 里描述旧日重扫的注释。

### 改后定向门（实测）
- `node tools/np-test.mjs --only=D16`：子串命中 6 条全过 6/6（**含 D16**，另 D160/161/163/166 等）；BUNDLE META 指纹已 == 7da4f9a6。`D16` **通过**。
- `node tools/np-test.mjs --only=D234`：**1/1 通过**（池28硬14软14；28技能报告、2P分母、两本人席表、两冠军包当前指纹均对齐）。
- `spec` 125/125；D142、D148 1/1；meta-repo 12/12；train --selftest、skill-value-lib --selftest 通过；`git diff --check` 通过。
- 若以后要真正确认强度，而不是机械换代，成本高得多：至少重跑全池 Stage1/2 技能报告+bake、`pool-2p-dist`、`pool-seat-canonical --force`、两冠军包考卷、Arena 地板等（本次按用户令不做）。
