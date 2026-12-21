# FINDING · 2026-12-21 · 全量门禁确认缺失与“可训练性=池资格”的反复混淆

## 结论先行

- **可训练性不是池资格。** `training/proto2/selftest3.mjs` 只回答“这枚权重能否从当前参数继续做梯度更新”，唯一消费者是 `ppo-train` / `pg-train` / `supfit-gd` 的开臂预检。它红了只拒绝该次梯度训练，不否决、降级、摘除、排序任何供对局的池成员。
- 2026-12-21 已从 `tools/pool-add.mjs` 删除 `trainCheck`/第⑥道留痕；`pool-add --add` 不再跑 selftest3、不再打印任何可训练性告警，`--audit`/D234 也没有此类字段。

## 为什么 AI 反复把它当池门禁

1. **工具输出还留着“同一决定点上的红色警告”**：10:18 前的 `pool-add` 仍在入池现场跑 selftest3 并打印 `⚠ 可训性 … 红 / ✔ 全绿`；文字说“仅记录”，但大模型读到的是与 `block`/`人席否决` 同一段日志里的 ✘/⚠。它按“红=不合格”的模式识别，把软记录读成池闸。所谓留痕也只在 stdout，未写入任何池表，实际只剩噪声与误导。
2. **同日两次改口的旧文档没有作废标记**：凌晨 03:43 的提案把可训练性写进入池第六道（红腿软闸、跑不成硬闸），03:5x–05:4x 的 HANDOFF/FINDING/LIVE-LINES 又以大量篇幅把它列为“池缺陷/不可训问题件/待补 D234 腿/需顶替”。10:18 白班只在代码与 POOL-CONTRACT 改成纯记录，旧交接和发现稿仍是高权威、可检索的“详细理由”。AGENTS 第15条又要求先 grep `docs/research/`；新 AI 恰好先读到旧结论，于是复述它。
3. **词义滑移**：训练入口确实会说“红 ⇒ 不许开训”，这是真门；池工具又把同一量具的输出叫做“第六道留痕/闸/腿/体检链”。只要“可训练”和“门/闸/阻断”共现，模型就把“不能用于梯度续训”扩张成“不够格进池”。这是把**训练起点的结构属性**误当**对局产品的强度/资格属性**。
4. **默认多检查的安全偏见**：LLM 倾向“多筛一层总比漏掉好”，且容易把“不能继续变强”道德化为“质量缺陷”。用户要的是对局池，但这层目标没有写进硬规则；于是每次审计都自发加一层“是否可训”的结论。上轮只读审计也复述过 `selftest3 19/24绿`，说明单靠口头指出范围不够，必须改工具输出、旧文档与写入常驻规矩。
5. **没有自动边界**：此前没有门断言 `pool-add` 不得含 selftest3、pool audit 不得含 trainable 字段；只靠注释，改口后也没有机制防止回潮。

## 已落地的防复发改动

- `tools/pool-add.mjs`：删除 `trainCheck` 与整段第⑥道现场留痕；池流程的任何分支不再出现 selftest3、trainCheck 或 training/proto2 路径。
- `tools/gates/ship-pool.mjs` D234 ⑯：断言 pool-add 源码不含上述符号，且 `pool-add --audit` 的 JSON 不含 /train|selftest/ 键。
- `AGENTS.md` §32–33、`docs/POOL-CONTRACT.md` 附录、`docs/METHODOLOGY.md` §148.7、`training/README.md` §五：四处同一口径——池只判行为/人席/题面，预检只判训练开臂；训练报告要筛起点另开一节。
- `docs/research/HANDOFF-2026-12-21-night-qoder.md`、`FINDING-2026-12-21-night-v3e-and-candidates.md` 的旧提案加页首作废覆盖与实际条目改写；`docs/research/LIVE-LINES.md` 旧快照加同样注记。历史测量保留，只作训练诊断。
- **未改变**的训练预检：`ppo-train.mjs:219`、`pg-train.mjs:361`、`supfit-gd.mjs:105` 仍在启动时跑 runSelftest3，失败仍非零退出。

## 同轮的全量门禁防误跑

- 新增唯一守卫 `tools/full-gate-guard.mjs`，三个入口接入：`np-test` 无筛选/`--group=engine`、`gate-all --np` 或 `--auto` 退到 engine、`gate-par` 无子集或 `--changed` 展开为全部。**启动任何门前**打印三条必要性清单，未写 `--full-reason="<成立的一条 + 依据>"` 就 exit 2；`--plan`/`--dry-run`/`--list-*`/CI 的 `--part` 不受影响。
- 根因是口头规矩“不跑全量”与可执行入口脱节：此前 `np-test` 裸跑没有任何摩擦力，`gate-all --auto` 判到 engine 还会直接升级整轮。现在“多跑保险”不再是最省事路径；定向优先，全量要自证必要性。
- 同轮顺手修 D205：`V3-D1221-CMN2` / `D1221-MX8` / `D1200-s13` 等连字符包名不再被正则当成门号；真正不存在的门如 `D99999` 仍会被抓。
