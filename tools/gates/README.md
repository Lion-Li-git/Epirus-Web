# 门禁（tools/gates/）—— 怎么跑 · 每个部分管什么

> **规矩第一条：默认不跑整轮。**
> 整轮 = `node tools/np-test.mjs`（门数以 `--list-parts --json` 的 `total` 为准；2026-11-27 为 167）= `--group=engine`。
> 挑门这件事**已经有自动化**（`node tools/gate-all.mjs --auto` / CI 的 `--part` 矩阵），
> 所以「不知道跑哪组」不是跑整轮的理由 —— 先看 §3 的判定表，再不行就问用户。
> 用户 2026-11-06 原话：「我们有很好的自动跑门禁系统，可以自动检测哪些门禁要跑……**禁止随意跑整轮**」。
>
> **机械确认（2026-12-21 加）**：上面三种整轮（`np-test` 无筛选/`--group=engine`、`gate-all --np`、`gate-all --auto` 退化整轮、`gate-par` 无子集）入口会先打印“全量门禁开跑前检查”三条清单并 **exit 2、不启动任何门**；只有①用户明确点名 ②改门禁注册/路由/runner 面确需复核全部 ③发布认证，才在同一命令加 `--full-reason="<成立的一条 + 依据>"`。`--plan` / `--dry-run` / `--list-*` 不起门，不受影响；CI 的 `--part` 子集也不受影响。规则源在 `tools/full-gate-guard.mjs`，自检 `node tools/full-gate-guard.mjs --selftest`（CI 聚合作业跑）。
>
> **2026-12-21 下午门禁清理**：四批清理删/并 20 条重复或死代码门（前三批 N2/N3/N3b/N4b/D93/D94/D60/D118/N12b/N15/D1/D31/D96/L6/D190/D18/D21/D169；第四批 D197→D199、D98 行为化后删），并退役只有一条门的 `ship-artifact` 部分。运行时 **11 个部分、150 条门**（engine-rules 53；170→164→157→152→150）。本文 §4 的逐条清单与硬编码计数是旧快照（早已漂移），**现行一律用 `--list-parts --json` / `--list-order` / `--list-groups` 现读**；清理对照与未删候选见 `docs/GATE-SHIFTS.md` 同日节。

---

## 0. 速查

| 你要做的事 | 命令 |
|---|---|
| 不知道改了什么、想按改动面挑 | `node tools/gate-all.mjs --auto` |
| 只跑某一组（含更浅的组） | `node tools/np-test.mjs --group=meta` / `=ship` / `=ui` / `=probe` |
| 只跑一个部分文件（CI 就是按这个切） | `node tools/np-test.mjs --part=engine-rules` |
| 只跑一条门 | `node tools/np-test.mjs --only=D234` |
| 看有哪些组 / 哪些部分 / 每部分几条 | `--list-groups` / `--list-parts` / `--list-parts --json` |
| 看执行顺序（原始行号 + 门名） | `node tools/np-test.mjs --list-order` |
| 本机想快 | `node tools/gate-par.mjs`（同一份名单，按部分并发） |
| 改完页面想验交互 | `node tools/smoke.mjs` / `node tools/battle-test.mjs`（真 Chrome，各 15~35 秒） |
| 引擎用例（不当门禁跑） | `node tools/spec-run.mjs`（条数以 spec-run 自印为准；2026-11-27 实数 86，0.4 秒） |

⚠ **`--group=engine` 就是整轮**（`CUM.engine = null` ⇒ 全部）。它不是「只跑引擎组」，别拿它当轻量选项。

---

## 1. 三个入口是什么关系

```
gate-all.mjs      五道一起跑 + 一行总结论（np / spec / smoke / battle / champion-map 页内自检）
   ├─ np-test.mjs      ← 门禁本体（门数以 `--list-parts --json` 现读，注册 / 过滤 / 执行 / 收尾都在这里）
   │    └─ gates/*.mjs ← 11 个部分文件（门体全在这里；本 README 也在这一层）
   ├─ spec-run.mjs     ← 引擎用例（不是门禁，但认证里算一道）
   └─ smoke / battle-test / champion-map/shot.mjs  ← 真 Chrome 三道（需要浏览器）
gate-par.mjs       np 整轮的并行跑法（按部分并发；名单现读 --list-parts）
gate-parts-check.mjs  并集守卫：11 个部分拼回来必须正好等于全量（CI 里跑）
```

- `gate-all.mjs` 的 `--np` 会把 np 那条腿一起跑；**不带 `--np` 时它只跑 spec + 三道浏览器（约 45 秒）**。
- `--no-browser` 摘掉浏览器三道 ⇒ 那一遍**不是全绿**（总结论会点名缺了哪几道）。
- `docs/GATE-SHIFTS.md` 是**耗时与「该跑哪组」的真源表**；本文件不复写秒数。

---

## 2. 两个轴：`--group`（累计）与 `--part`（分区）—— 别混

| 轴 | 语义 | 取值 | 能当认证吗 |
|---|---|---|---|
| `--group=` | **累计深度轴**：跑一组 = 这一组 + 它依赖的更浅组 | `meta`(17) ⊂ `ship`(54) ⊂ `ui`(62) / `probe`(91) ⊂ `engine`=全部(167)（2026-11-27 现读；组内条数用 `--list-groups` / `--list-parts --json`） | 不能（工具会自己印「只跑了 N / 167」） |
| `--part=` | **分区轴**：11 个部分文件互不重叠，并集 = 167 | 见 §4 的 11 行 | 不能（同上） |
| `--only=` | **单条**（子串匹配，不是列表） | `D234` / `N8` / `R65`… | 不能（同上） |

- `--part` 与 `--group` **不许同时给**（一个是分区轴、一个是累计深度轴，混起来只会得到「看着像全量」的假绿，runner 会直接拒）。
- CI 用的是 `--part` 矩阵：`.github/workflows/gates.yml` 的 `plan` 作业**现读** `--list-parts --json` 生成矩阵，
  加第 12 个部分文件时不用改 workflow。
- `--only=` 打错字会被拒（「含糊拼写不许当没写」）。

---

## 3. `--auto`：按改动面自动挑组（改了 `js/core/**` 会退化成整轮）

`node tools/gate-all.mjs --auto` 读 `git status --porcelain` + `git diff --name-only HEAD`，把每个路径分类，
取**最深**的那一类当这次该跑的组：`meta < ship < ui/probe < engine`。
只想看"这次会判到哪一组、会不会退化成整轮"，加 `--plan`：打印判据后**一条门都不起**就退出。
路由表在 **`tools/gate-surface.mjs`**（12-16 从 gate-all 抽出），`--auto` 每次跑前拿 `auditSurfaceRouting`
现读 `tools/gates/**` 里的真实读取调用与它对账：**新加的门读了一张没登记的表 ⇒ 当场 exit 2 点名**，
不再让"改了 `champion-map/data/**` 只跑 16 条纪律门"这种事悄悄发生。

| 改动路径 | 判到 | 实际跑 |
|---|---|---|
| `js/core/**`、`tests/**`、`index.html`、`server/**`、`tools/np-test.mjs`、`tools/gate-all.mjs`、`tools/gate-par.mjs`、`tools/gate-surface.mjs`、`tools/full-gate-guard.mjs`、`tools/spec-run.mjs`、`tools/gates/_ctx.mjs` | engine | ⚠ **整轮**（保守方向：宁可多跑） |
| 未跟踪的**新目录** | 先就地 `git status -uall -- <目录>` 展开成真实文件名逐个判组（12-16 修：`path.relative` 会把目录末尾的 `/` 吃掉 ⇒ 老判据在 Windows 上从没响过，新目录一律掉进兜底 `meta` = **少跑**）；展开为空或数量异常才按 engine 保守 | 展开后的那些组 |
| `tools/gates/<前缀>-*.mjs` | 按前缀映射到 engine / ship / probe / meta / ui | 那一组 |
| `js/ui/**`、`tools/smoke.mjs`、`tools/battle-test.mjs` | ui | `--group=ui`（62） ‖ ⚠ `engine-rules:1091/2070` 只读 ui.js 的**源码文本**下判词，浅判是有意的（理由写在 `gate-surface.mjs` 的 `ROUTING_EXEMPT`） |
| `js/train/**`、`js/bundled*`、`tools/train-*`、`tools/eval-5p`、`tools/promote-champion*`、`tools/probe-*`、`tools/analyze-*` | probe | `--group=probe`（91）+ **另跑 `--part=engine-fuzz`**（13，D54 夹具 import `Bots`） |
| `docs/METHODOLOGY.md`、`docs/RULES-2P.md`、`docs/RULES-NP.md`、`champion-map/pool-*`、`champion-map/pack-*`、`champion-map/index.html`、`js/pool-draw.js`、`js/pool-manifest.js`、`js/champion-pack.js`、`js/pool-packs/**` | ship | `--group=ship`（38） |
| `champion-map/data/page/**`、`data/display.tsv`、`data/skill-report/**`、`data/exam4n-*`、`data/arena*`、`data/projections.tsv`、`data/behavior-signatures.tsv`、`data/features.tsv`、`data/readings/**` | ship | `--group=ship`（38）——`ship-pool` 的名册/图腿真读它们 |
| `tools/*.mjs`、`champion-map/*.mjs`、`docs/debug/**`、`docs/artifacts/**`、`champion-map/data/registry.tsv` | probe | `--group=probe`（91） |
| 其余（`docs/` 其它、`champion-map/` 的页面与归档、`results/`、`training/**`） | meta | `--group=meta`（16） |

**注意 engine 那一行**：`--auto` 碰到 `js/core/**`（哪怕只改了一句注释）就会退回整轮。这是设计上的保守方向，
不是 bug。想避免它，就显式给 `--group=` 或 `--part=`。例：只动了 `js/core/resolve.js` 的注释 ⇒
`node tools/np-test.mjs --part=engine-rules` + `--part=engine-fuzz` 两条就够（76 条，而不是 167 条）。

⚠ `--auto` 的结论**也不是认证**：总结论行会写「只跑了 N / 167」。

---
## 4. 11 个部分：每条门管什么

11 个部分**互不重叠、并集 = 172**（`node tools/gate-parts-check.mjs` 钉）。每部分给四项：管什么 / 什么时候必跑 / 命令 / 门清单。
「什么时候必跑」= 那部分的门**读哪一层的输入**（同一个判定也写在 `np-test.mjs` 的路径映射表里，可用 `--list-parts --explain=<门键>` 复算）。

### 4.1 `engine-rules` — 62 条 ‖ 组 `engine` ‖ 门体 `engine-rules.mjs`

**管什么**：规则语义本体：N 人族的结算裁定（N1~N23）+ 引擎口径族（D1~D142）。**改 `js/core/**` / `tests/**` 必跑**；它是「规则变了没有」的唯一行为面。

**什么时候必跑**：`js/core/**`、`tests/**`（`tests/spec.js` 的用例与这里成对）

**命令**：`node tools/np-test.mjs --part=engine-rules`

**门清单**（按注册顺序，共 62 条）：

 1. N1 人数：createState 默认 2 人；multi 可 3/4/5 人
 2. N2 多人模式含全部多人专用技能（双枪 + 镜面）
 3. 目标：attemptAction 记录 action.target，resolveTarget 兜底存活对手
 4. N3 小雷逐边：A→B 使 B 作废（B 未反击 A）
 5. N3b 小雷互雷成环（2 人边）：双方作废
 6. N10 胜负：最后存活者胜
 7. N10b 胜负：同回合全灭 = 平局
 8. N8 铁索：边共享伤害、不递归，且**一次性**
 9. N3 双枪射手：对两个目标各 1 点
10. N14 镜面反射：复制目标的伤害技能打输出对象
11. N14b 镜面复制双枪只算一枪；镜面本身不可复制
12. N15 反复横跳：镜面边成环 → 使用者各受 1 点光&火
13. N16 聚光炮：互镜且输出同一人 → 该人受 1 点光&火
14. N17 合二为一：两人同时小雷打同一人 → 额外 1 电伤
15. N18 光&火复合伤害：藤甲火弱 +1、吸血鬼光弱 +1 可叠加
16. N19 多人冠军包：可加载且维度兼容
17. N4 相抵必须「互为目标」：两家同打第三人 → 各中一枪
18. N4b 互为目标仍相抵（2 人回归）
19. N4c 高优先级打第三人，不作废别人对同一目标的攻击
20. N12 已淘汰玩家不能行动
21. N12b 每回合重置行动槽：死人不会沿用上回合行动
22. N6 大雷连带：攻击被雷劈中者 → 攻击者受 1 电伤且攻击作废
23. N6b 被雷劈者攻击第三人 → 第三人受连带
24. 目标反锁：上回合互为目标而相抵 → 本回合不再打他
25. 目标选择：能一击必杀先杀；否则打血量最高的领先者
26. N2 同优先级同时结算：三方互放大雷 → 人人挨打
27. N2 座位偏置：同一策略各座位 1st 率接近均等
28. N20a 地雷直接触发：4 人 a/b/c 装雷、d 打 a → 除 a 外各 1
29. N20b 直接触发无上限：双枪打 a,b → 共 3 波
30. N20c 地雷伤害无来源：事件 source=null → 不被铁索共享
31. N20d 火弱逐目标：地雷 AoE 只对挂藤甲的那一个 +1
32. N20e 狙击枪豁免只针对那一次攻击
33. N21 大雷不失效 / 不禁用小雷（非空版）
34. N22 大雷效果传导（a,b,c,d 例子）：b/c/d 各受 2 点；c 的ジ失效；b 的转移与 d 的枪禁用 3 回合
35. N22b 防御族可格挡大雷（反弹挡下不反击、不进 3 回合禁用）
36. N22c 传导链中的防御：藤甲/金刚盾本人格挡免伤、不向目标转嫁连带伤害、不进 3 回合禁用
37. N23 单个激光眼即失效原型制御（用户裁定：单发破全防御族）
38. D1 drain 门槛在 multi 仍为 HP≤1（R25 不变）
39. D4 对手轮换不得依赖个体索引（配对）
40. D51 双目标技能必须**有序成对**进入决策
41. D52 结算起点必须每局随机（不得有确定性身份映射）
42. D53 无显式目标时的默认作用者不得恒定取最小索引
43. D20 狙击「被干扰」只认「狙击手本人被攻击」
44. D22 蓄能的珠类型不得泄漏给对手
45. D14 全息屏障必须给**目标**套盾，不是给施放者自己
46. D23 镜面反射：没有「无可复制」+ 优先级裁定（大雷先于镜面）
47. D29 只有指纹在响的规则数据必须有行为断言（判定 p / 爆头 3 轮 / 小雷豁免 / 费用 / 雷系集合）
48. D30 铁索一次性（真实摄魂路径）+ 合二为一 ≥2 只额外 +1
49. D31 复制避雷针的挡雷口径 + 免雷窗口的真实口径
50. D46 终局平局口径：全活但血量有差 = 按血量的胜局
51. D50 对手槽位并列不得按 pid 升序（座位身份泄漏）
52. D63 会瞄人的对手（targeter）：指威胁 + 目标不被引擎剥掉
53. D91 被无效化的聚能环不得续计
54. D102 R61 被无效化的一手不写 lastSkill
55. D92 R56 同层内资源型先结算（过载炮的清除须含目标本回合收入）
56. D93 R57 天火不需要目标（卡面 / 引擎 / 文档三条一致）
57. D94 R58 藤甲火弱覆盖当回合
58. D95 R59 地雷 3 回合时效（数第几回合卸下，不数代码行）
59. D96 R60 净化清除「自身全部持续状态」（正式与镜面两条路径）
60. D71 蓄能经济门槛：ep<2 不许蓄能（v7 口径；legacy 保持旧口径）
61. D117 口径工具：防御类必须从 rules.js 取表（手写正则漏过金刚盾）
62. D142 空净化闸门必须与引擎 purgeSelf 逐字段对账

---

### 4.2 `engine-fuzz` — 13 条 ‖ 组 `engine` ‖ 门体 `engine-fuzz.mjs`

**管什么**：对局层不变量：收敛性 / 终局收缩 / 回合上限 / 引擎对称性 / 座位偏置。**改 `js/core/**` 必跑**（与 engine-rules 成对）。

**什么时候必跑**：`js/core/**`（尤其 `resolve.js` 的 `endTurn` / `checkOver`）

**命令**：`node tools/np-test.mjs --part=engine-fuzz`

**门清单**（按注册顺序，共 13 条）：

 1. N10c 回合上限：血量最高者胜；并列平局
 2. fuzz：3/4/5 人随机对局无异常，且必然收敛
 3. autoGame 2 人入口仍可用（数组 / 位置参数两种）
 4. D2 long mode hp=5 / drainHpMax=2（0 必须能真关掉）
 5. D3 回合上限跟随模式（long 安全网 140 + 收缩 100）
 6. D6 终局收缩：每回合末全员 -1（反弹挡不住、不触发地雷、**不共享铁索**）
 7. D54 引擎层对称性烟测：同一策略坐满 5 座不得系统性偏座
 8. D57 multi 的收缩必须落进回合上限内，且全灭按伤害判胜
 9. D18 哨声惩罚：熬到回合上限的胜利必须打折（反摆烂）
10. D19 终局收缩是**全局规则**：第 100 回合起全员 −1（不可格挡、不计来源）
11. D21 先手激励：默认关，且只认带 source 的伤害
12. D98 「终局收缩」的哨兵必须是它自己的标记（不许用 source==null）
13. D126 R48 回魂复活回合只免**花费**、不免**条件**

---

### 4.3 `ship-feas` — 14 条 ‖ 组 `ship` ‖ 门体 `ship-feas.mjs`

**管什么**：出厂可行性闸：G4/G5 行为门、场 A / 场 B、座位极差、样本量守卫、当选面退化闸。**换包 / 改训练口径必跑**。

**什么时候必跑**：`tools/champ-audit.mjs`、`champion-map/feas*`、`ruler-*`、`tools/promote-champion*` 的部分腿

**命令**：`node tools/np-test.mjs --part=ship-feas`

**门清单**（按注册顺序，共 14 条）：

 1. D35 训练侧「自对局健康门槛」必须存在、默认开、与体检共用同一实现
 2. D27 体检指标单一来源 + 换冠军必须有**阻断**条件
 3. D49 探索期不得被健康门槛惩罚
 4. D60 场B 判据只认清场数（胜率是规则红利）
 5. D62 座位判据的样本量守卫：小样本必须报「不知道」
 6. D73 落盘阻断开关 EPIRUS_FEASIBILITY_BLOCK（默认关）
 7. D105 V4「满桌同包」必须有地板（阈值草案，待裁）
 8. D124 当选面的 3P 第二栏：纯函数四向 + 缺栏即不合格
 9. D125 可行性五道的样本量 = 单一来源
10. D141 破龟群栏：归因伤害/局 与 终场存活 必须同源且不是死读数
11. D121 当选面退化闸三处对齐（龟包反例）
12. D145 座位极差线必须随 n 标定（固定 30pt 会放走真偏置包）
13. D169 闭环判据的分形态版只在「贵卡真出手且余珠不多」时算，且默认不启用
14. D228 当选键的多评估种子（步长不许重叠 / 单粒逐字等于旧算式 / 分差 vs 噪声要印出）

---

### 4.4 `ship-pool` — 1 条 ‖ 组 `ship` ‖ 门体 `ship-pool.mjs`

**管什么**：冠军池装配契约（一扇大门，40+ 条断言）：成员在册 / bundle 与真源表同权重 / 自动成员不许带伤 / 抽签可复现 / 降级必须说话。

**什么时候必跑**：`js/pool-draw.js`、`champion-map/pool-*`、`champion-map/pack-*`、`tools/pool-add.mjs`、`tools/build-pool-bundle.mjs`、`docs/POOL-CONTRACT.md`

**命令**：`node tools/np-test.mjs --part=ship-pool`

**门清单**（按注册顺序，共 1 条）：

 1. D234 §E590 冠军池装配契约（成员在册 · bundle 与表同权重 · 自动成员不许带伤 · 抽签可复现 · 降级必须说话）

---

### 4.5 `ship-promote` — 20 条 ‖ 组 `ship` ‖ 门体 `ship-promote.mjs`

**管什么**：线上槽：规则指纹（D16）、promote 流程、包解析、G4/G5 门、当选面、广度/克制表。**改 `js/bundled*` / 换包必跑**。

**什么时候必跑**：`js/bundled*`、`js/champion-pack.js`、`tools/promote-champion*.mjs`、`tools/gate-drafts.mjs`

**命令**：`node tools/np-test.mjs --part=ship-promote`

**门清单**（按注册顺序，共 20 条）：

 1. D55 F 的口径 = 场 A 被集火还手率
 2. D16 两个线上冠军包（2P/3P）的规则指纹都必须等于当前规则指纹
 3. D61 五道门槛是单一真源（落盘处与出厂换包都走 feasibilityOf）
 4. D67 G4/G5 行为门：量具可跑 + 只有 G4/G5 进阻断 + 退出码契约
 5. D78 第 6 道判据（输出密度 / 经济出口）：没有「已知好」一侧就不许上闸
 6. D79 技能广度 S：按 cat 分层、固定分母、两模式各取更严的一把
 7. D103 「珠爆发」线必须同时在册，且 G4 复用同一份实现
 8. D116 2P 切片必须打 2P 强参照 + 参照读不出必须响
 9. D118 体检必须并报产品代理栏（只记录不阻断）
10. D153 产品的探索口径必须钉住（temp 0.15 + 档位表的 ε/epsK/epsMode，形状只在 bots.js:tierEps）
11. D155 设防持续性栏只记录不阻断，解析只有 defense-axis.mjs 一处
12. D163 防御质量三档必须判在事件语义上、单一来源
13. D107 G4「1 席脚本 vs 4 席被测」装配只许有一份实现
14. D110 冠军包解析单一来源（.bak 外壳 / 纯 JSON / 垃圾必拒）
15. D146 G4 --force 越线例外必须是被覆盖的纯函数
16. D147 UNRUN 必须有处置语义且按方向分
17. D168 包 META 的读取必须扛得住嵌套与线上槽的手改损坏
18. D170 出手形状的两条记录读数可复现、缺读数给 NaN、只记录不阻断
19. D190 promote 的阻断计数不许被重复打印翻倍
20. D210 第 4 剂药有牙（setBeliefBead / setBeliefRingPrice，两个默认 0）

---

### 4.6 `ship-artifact` — 1 条 ‖ 组 `ship` ‖ 门体 `ship-artifact.mjs`

**管什么**：产物面：换包开关默认必须关（写了 --swap 必须真生效，含糊写法要拒）。

**什么时候必跑**：`docs/artifacts/**`、`tools/dedupe-artifacts.mjs`、`tools/keep-artifact.mjs`

**命令**：`node tools/np-test.mjs --part=ship-artifact`

**门清单**（按注册顺序，共 1 条）：

 1. D197 换包开关默认必须是关的：不写 --swap 逐位不变、写了必须真生效、含糊写法要拒绝

---
### 4.7 `probe-libs` — 4 条 ‖ 组 `probe` ‖ 门体 `probe-libs.mjs`

**管什么**：纯函数库的牙：`tools/*-lib.mjs` 这些「被量具 import 的规则实现」必须有判别力（不能恒真 / 不能自证清白）。

**什么时候必跑**：`tools/*-lib.mjs`（`audit-lib` / `guard-cost-lib` / `seq-reward-lib` / `kill-reward-lib` / `v2v4-lib` / `np-cache` …）

**命令**：`node tools/np-test.mjs --part=probe-libs`

**门清单**（按注册顺序，共 4 条）：

 1. D64 狙击场探针：归因纯函数 + 混合场的靶向判据
 2. D149 理想冠军 7 条表不是一个口径：两个旋钮要分开、【5】【6】两口径都印且搬运自证
 3. D198 配对判读有牙：配对不成立要拒、三个判读分支都走得到、逐桌子账与汇总对得上
 4. D200 5P 环境量具有牙：构造默认满席、名字与包装规则只许一份真源

---

### 4.8 `probe-instruments` — 33 条 ‖ 组 `probe` ‖ 门体 `probe-instruments.mjs`

**管什么**：**研究量具自身的牙**：每个 `tools/probe-*` / `analyze-*` / 判读器都要证明「它量的是它说的事情」。

**什么时候必跑**：`tools/probe-*.mjs`、`tools/analyze-*.mjs`、`tools/usage-probe.mjs`、`tools/behavior-profile.mjs`、`tools/log-*.mjs`、`docs/debug/**`

**命令**：`node tools/np-test.mjs --part=probe-instruments`

**门清单**（按注册顺序，共 33 条）：

 1. D34 旧包「逐位等价嵌入」：embedLegacy 与手算参考逐位相同
 2. D83 转化率探针：分母必须是「可负担的决策点」（不得用使用率）
 3. D88 门地形量具：截断口径 / 分类完备 / 广度取数 / 参照行警告（跑一遍再核 --json）
 4. D137 三把量具：判定必须过显著性 · 通吃必须除 2P 排序 · 读不出要分得出算力还是钱墙
 5. D138 拦截代价表：归因必须真收到 blocked/reflect、没测到单独成类、判读要求两场符号翻转
 6. D148 E1/E2 量具：门槛可达性必须问引擎、无决策点必须响、改价必须还原
 7. D150 全层口径搬运量具：搬运必须自证生效，判据数量不许冻结成常数
 8. D151 「攒钱→防御」量具：ep 决策时实读、因果靠两档配对、小分母不许当结论
 9. D152 「空蓄能」分因量具：两种相反的病不许挤在同一个浪费率里
10. D154 --pair=1 必须一条命令跑两档并自带 placebo 自检
11. D160 探针的参数守卫：接过的不许掉、位置要对、不许误伤自己
12. D161 「防御定价」量具自带三把自检（零价档逐字等对照 / 重价档不许读成空枪 / 补丁真打进内部调用点）
13. D106 场A/场B 打印器必须真的能工作
14. **D158 产物必须能自证实际生效的 EPIRUS_* 配方**（含「补丁锚必须还打得中」——改引擎时最容易撞的就是这条）
15. D177 champ-audit 缺包必须点名 + 保留其余行 + exit 7
16. D178 人类那一席量具：单一来源装配 + 可复现 + 缺包点名 + 判别力
17. D183 权重逐位对账：比数组 + 判别力自证 + 缺包点名 + 反恒真
18. D186 序列机会率探针：原样交回 + 复现/中性/守恒/判别力四自证
19. D192 判定读数自带噪声尺（区间在边界不塌、n 小就变大、量不出不装 0）
20. D193 多包路由收益的算式有牙（分支全覆盖、绝对阈值不许回来）
21. D195 特征可分性这把前置尺有牙（分不开不许靠唯一点数多蒙过去）
22. D196 可分性量具的窗口与判据不许自骗（K 必须真截断）
23. D199 eval-5p 必须决定论、逐桌子账与自印读数对得上
24. D212 破平票三件套：只记录 · 自检有牙 · 反转反事实与属性判别都在
25. D214 研究侧模拟仪器必须默认隔离 rng（--freshrng 默认开）
26. D202 判读器有牙：配对不成立要拒、算术要等于手算值
27. D203 k 粒组合收益曲线工具自带的手算自证必须随门禁跑
28. D207 落点集中度 conc() 的手算自证
29. D208 开档的可复现性地基（跨进程逐字相同 + 暖机后同进程两遍相同）
30. D209 人类形状对手池的单一来源
31. D211 把「屯而不打」与「没钱打」分开数的量具有牙
32. D216 真机栏的读取只许一份实现（四个量 + 两入口逐字相同）
33. D233 融合血统不许静默变薄（lineage.mjs 的父边守卫必须默认判红）

---

### 4.9 `ui-contract` — 8 条 ‖ 组 `ui` ‖ 门体 `ui-contract.mjs`

**管什么**：页面契约：回合列表 / 导出、事件显示顺序、模式入口（人数 × 血量）、目标弹窗、卡面文案说真话、送盾先验的接线。

**什么时候必跑**：`js/ui/**`、`index.html`（**改了这两处就必跑**；真正的交互回归还要 `smoke` / `battle-test`）

**命令**：`node tools/np-test.mjs --part=ui-contract`

**门清单**（按注册顺序，共 8 条）：

 1. D37 页面回合列表/导出：死人不许出ジ、观战回合必须显示技能并落 transcript
 2. D38 结算事件行的显示顺序（防御→中立→攻击→镜像；被无效先于使其无效）
 3. D28 模式入口一致性：两根轴都在页面上、每档下拉都被映射表接住
 4. D70 UI 契约：目标弹窗可取消 + 结算期点击有反馈
 5. D131 卡面提示必须说真话（门槛按模式取真值，文案不许自己抄一份数字）
 6. D111 前台探索三条规则：铺垫卡 ep 门槛 + 链上回合整锁
 7. D166 大雷连带被挡下时 UI 不许说「造成伤害」
 8. D236 页面必须把送盾先验开档 2 并且不许静默吞回读失败

---

### 4.10 `meta-repo` — 12 条 ‖ 组 `meta` ‖ 门体 `meta-repo.mjs`

**管什么**：仓库纪律：版本号三方一致、产物记账、门号纪律、文档引用面、复现禁用裸随机。**改 CHANGELOG / README / docs 必跑**。

**什么时候必跑**：`README.md`、`CHANGELOG.md`、`docs/*.md`、`tools/gate-all.mjs`、`tools/(smoke|battle-test|spec-run|repro-check).mjs`

**命令**：`node tools/np-test.mjs --part=meta-repo`

**门清单**（按注册顺序，共 12 条）：

 1. REPRO 训练路径不得出现裸 Math.random / Date.now
 2. L2 事件字段名必须与发射端一致（筛错字段 = 把「没发生」当结论）
 3. L3 复现工具必须保留冷/热启动断言
 4. L7 rankOf 不得有座位偏置（并列不许按 pid 升序）
 5. L6 考卷完整性：深经济对手必须在池子里 + wrapBotN 必须保留脚本自己选的目标
 6. L5 测试跑不得给 shipped 文件留残留
 7. D8 版本号三方一致（CHANGELOG 最新条目 = README = index.html）
 8. D82 记账纪律：24 小时内落盘的 .bak 必须在 CHANGELOG 里被点名（只警告）
 9. D189 gate-drafts 不许静默吞参数
10. D191 kept/ 别名检测（按权重本体分组）
11. D205 门号纪律：D 号不许撞车，且 CHANGELOG 最新一版声称的每个门号必须真在册
12. D230 活引用面里的 docs/**.md 指针必须真在盘上

---

### 4.11 `meta-lint` — 3 条 ‖ 组 `meta` ‖ 门体 `meta-lint.mjs`

**管什么**：门禁自己的纪律：断言不许恒真、研究工具的旗标必须登记、`--only` 不许伪装成全绿。

**什么时候必跑**：`tools/np-test.mjs`、`tools/gates/**`（自指面）

**命令**：`node tools/np-test.mjs --part=meta-lint`

**门清单**（按注册顺序，共 3 条）：

 1. L1 断言不得是恒真式（空断言 / 近乎恒真）
 2. D218 研究工具的旗标登记结构：读了却没登记的旗标必须为 0，假旗标必须 exit 64（11-06 夜起：扫描根 = **所有带内联白名单的 `tools/*.mjs`**，两种调用形式共用同一个名单解析器；针脚除 `arg(`/`flag(`/`=== '--`/`startsWith('--`/`indexOf('--`/`includes('--` 外还认**正则字面量** `/^--name=/`）
 3. D194 --only 复跑单道门不许伪装成全绿：跳过的条数必须响亮印出、打错字要拒绝

---
## 5. 判词、退出码、失败落盘、缓存

| 样子 | 含义 |
|---|---|
| `✔ 门名` | 通过 |
| `✘ 门名  → 断言名 … got=… want=…` | 失败（`got/want` 是判据的真值，引用时必须带上） |
| `⏩ 缓存命中（<key> · 省 N 秒）` | 那条门的**确定性子进程**没重跑；断言照旧在新旧输出上跑过（不是跳过） |
| `⚠ …（只警告）` | 明确标成不阻断的腿（例：D82 的 mtime 半边、D118 的产品代理栏） |
| `⚠ --part/--group/--only：只跑了 N / 172` | **少跑提醒**。引用这一遍时必须带着这句，不许说「全绿」 |
| `N人测试：通过 P / T（· 跳过 K）` | 收尾总结（`T` = 去掉 Skip 后的分母） |

**退出码**（`np-test.mjs`）：

| 码 | 含义 |
|---|---|
| `0` | 跑到的全部通过 |
| `1` | 有 `✘`；或注册的 `t()` 数对不上（有门落在死代码里） |
| `2` | 参数错：不认识的 `--group=` / `--part=`、分组表撞组、`--explain=` 查不到 |
| `3` | **一条都没跑**（`--part=` / `--group=` / `--only=` 筛空）——「通过 0 / 0」是最坏的绿，这里响亮拒 |
| `4` | 整轮时发现**有门没归组**（新加门忘了在 `GRP` 里登记） |
| `64` | 不认识的旗标（含糊拼写不许当没写） |

- `gate-all.mjs`：`0` 全绿 ‖ `7` 有任意一道红（会点名哪道）。
- 失败详情落盘：`docs/artifacts/gate-fail-np.txt`（gate-all 判红时写）。
- **缓存**：`NP_NOCACHE=1` 一律真跑；缓存目录 `%TMP%/epirus-npcache`；键 = `argv` + `EPIRUS_*` + 源码树内容 + 引用到的文件，
  只缓存 `(status, stdout, stderr)`、**绝不缓存通过/失败**（断言照旧跑）⇒ 缓存命中不是跳过。

---

## 6. 新增一条门

1. **选部分**：按它**读哪一层**决定（§4 每个部分都写了「什么时候必跑」）。复算某条门为什么落在这：
   `node tools/np-test.mjs --list-parts --explain=<门键>`（门键 = 门名第一个空格前那段，如 `D234`）。
2. **写门体**：在 `tools/gates/<part>.mjs` 里加
   ```js
   t('D### 一句话说清这条门在守什么（不写实现细节）', function () {
     ok(条件, '断言名（失败时这句话就是给人看的结论）');
     eq(实测, 期望, '断言名');
   });
   ```
   助手（`ok/eq/Skip/mulberry32/randChooser/R/S/X/Play/T/Bots/Pol…`）全在 `_ctx.mjs`，部分文件只解构、不另起一套。
3. **门号**：不许撞车；且新门的号必须出现在**最新那一条 CHANGELOG** 里（D205 双向钉：门号说在就得真在册）。
4. **归组**：在 `tools/np-test.mjs` 顶部的 `GRP` 里给这个**键**登记一个组（整轮会查，漏了 `exit 4`）。
   一条门若与既有门同键（`N2` / `N3` / `N4` 那种一族多门）⇒ 键必须与同族一致（撞组会 `exit 2`）。
5. **并集守卫**：`node tools/gate-parts-check.mjs`（CI 里跑）—— 11 个部分拼回来必须正好等于全量。
6. **自带判别力**：断言不许是恒真式（L1 会抓）。量具类的门要证明「判据坏了它会红」（反向验牙），
   这是本仓最贵也最值钱的一条规矩：**没牙的门比没门更糟**（它给人一种已经守住了的错觉）。
7. **验它**：`--only=<门号>` 先跑通 ⇒ 再 `--part=<所在部分>` ⇒ 只有确实动了引擎/出厂面才考虑更大范围。

---

## 7. 禁止事项（按严重度）

1. **不许随手跑整轮。** 整轮 = `node tools/np-test.mjs` = `--group=engine`（172 条 · 4~5 分钟）。
   合法的三个场合：① CI（自动）；② 用户点名；③ 你动了**注册面本身**（`np-test.mjs` 的 `GRP`/`PARTS`、`gate-parts-check`、`_ctx.mjs`）
   且确实需要一次复核。其余一律用 `--auto` / `--group=` / `--part=` / `--only=`。
2. **不许把窄跑说成「全绿」。** 工具每次都会印「只跑了 N / 172」；转述时必须原样带上，
   这是本仓记过两次账的事（`continue-on-error` 的作业红着而 run 显示 success 那次）。
3. **不许改判据去喂字符串。** 门红时先问「该不该红」（`gate-audit` 那套），再决定是修代码还是改门；
   放宽地板 / 改判词去凑绿是本仓明令禁止的动作。
4. **不许静默少跑。** 筛空的 `--part/--group/--only` 一律 `exit 3`；把 `try{}catch{}` 套在 spawn 外面吞掉失败也是同族。
5. **不许在门里留残留**（L5：测试跑完不许给 shipped 文件留下改动/临时件）。

---

## 8. 真源指针（本文件不复制它们的内容）

| 想查 | 去哪 |
|---|---|
| 每一组/每一部分的**耗时**、什么班次该跑哪组 | `docs/GATE-SHIFTS.md` |
| 部分清单与条数（CI 的 matrix 现读它） | `node tools/np-test.mjs --list-parts --json` |
| 组清单与累计关系 | `node tools/np-test.mjs --list-groups` |
| 执行顺序（原始行号 + 门名） | `node tools/np-test.mjs --list-order` |
| 并集是否完整 | `node tools/gate-parts-check.mjs` |
| CI 的形状（11 路 `--part` 矩阵 + pages 发布） | `.github/workflows/gates.yml` |
| 门号全仓清单（只报告，不阻断） | `node tools/gate-sentinel.mjs` |
| 口径陷阱与量具纪律 | `docs/METHODOLOGY.md` |

> 本文件的权威范围：**怎么跑 / 每个部分管什么 / 不许做什么**。
> 门体本身以 `tools/gates/*.mjs` 为准；条数以 `--list-parts --json` 的 `total` 为准（本文件里的数字是 2026-11-06 的读数）。