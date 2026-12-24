# FINDING · 2026-12-24 晚：对 Gemini 当日换池/批处理审计的纠偏与加固

## 复核结论
- 核心数据与门：最终26池 hard13/soft13；`pool-add --audit`（既有成员）bad=[]；`check-canonical-seat` 通过；D234 1/1、D2161/1、D2051/1 实测通过。
- 修正“零例外”口径：`V3-HL-P18HP-s7` 仍是 `invited=1 / promoteVerdict=block / seatKill=0`（用户20:20授权陪练），非零例外。`pool-add --audit` 新增 invited、invitedBlocked、invitedSeatKilled 三项；D234 强制断言并打印（bad=[]仅自动成员）。
- 全池覆盖同口径（gap-lib probe/RULER）复算：v2.4.11 OK38/缺口41；v2.4.12 OK41/37；v2.4.13 OK40/40；v2.4.14 OK39/43。v2.4.14 相对v2.4.12退2项OK/多6缺口，相对v2.4.11仍+1 OK但也+2缺口。本审计**不改池**；新增 tools/pool-skill-coverage.mjs 支持 --base/--fail-on-drop，pool-batch-swap 默认将其作为换池退步闸（--allow-coverage-drop 才显式豁免）。
- 批处理自动写回：新增 tools/sync-ladder-claims.mjs；pool-ladder-batch 加 --write-claims，成功且无fails后自动改 LADDER_CLAIM 的 sig/modes/source/measuredAt（sig由当前 DIFF_TIERS现算）；pool-batch-swap 调用它并把失败路径停掉，所以跑到阶梯后不再需要人工改claims才过D234。
- 未改：pool-batch-swap 的多个新增测量仍 for 循环逐枚 measure-point（仅缓存旧成员/避免中间整图烘），真正并行测量未实现；新工具仍未有独立回归测试。
- 卫生：6个未跟踪 seat-raw-*-2026122410/12* 移到仓外 D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-24-intermediate-seat-raw\。未跟踪旧Gemini分析稿保持原状。

## 定向验证
- node --check 新/改脚本；D234（输出含 invited例外1枚 体检block1 人席kill0）；D216；D205；`pool-skill-coverage --base=HEAD --fail-on-drop` ΔOK0/Δshort0；对v2.4.12 summary --fail-on-drop 能检出 ΔOK-2/Δshort+6。
- 未跑整轮门禁。