# FINDING · 2026-12-24 晚：对 Gemini 当日换池/批处理审计的纠偏与加固

## 复核结论
- 核心数据与门：最终26池 hard13/soft13；`pool-add --audit`（既有成员）bad=[]；`check-canonical-seat` 通过；D234 1/1、D2161/1、D2051/1 实测通过。
- 修正“零例外”口径：`V3-HL-P18HP-s7` 仍是 `invited=1 / promoteVerdict=block / seatKill=0`（用户20:20授权陪练），非零例外。`pool-add --audit` 新增 invited、invitedBlocked、invitedSeatKilled 三项；D234 强制断言并打印（bad=[]仅自动成员）。
- 全池覆盖同口径（gap-lib probe/RULER）复算：v2.4.11 OK38/缺口41；v2.4.12 OK41/37；v2.4.13 OK40/40；v2.4.14 OK39/43。v2.4.14 相对v2.4.12退2项OK/多6缺口，相对v2.4.11仍+1 OK但也+2缺口。本审计**不改池**；新增 tools/pool-skill-coverage.mjs 支持 --base/--fail-on-drop，pool-batch-swap 默认将其作为换池退步闸（--allow-coverage-drop 才显式豁免）。
- 批处理自动写回：新增 tools/sync-ladder-claims.mjs；pool-ladder-batch 加 --write-claims，成功且无fails后自动改 LADDER_CLAIM 的 sig/modes/source/measuredAt（sig由当前 DIFF_TIERS现算）；pool-batch-swap 调用它并把失败路径停掉，所以跑到阶梯后不再需要人工改claims才过D234。
- 批处理二轮（12-24 晚）：按用户口径不新增外层并发；单枚 `measure-point` 的 runPool(JOBS) 保持唯一并行层，多枚按序提交。新增 `scratch/batch-measure/<id>.wid` 权重缓存戳：同一 spec 失败/中断后重跑，stamp 与当前 wid 相同才自动传 measure-point --reuse，复用已完成 exam/ruler/feas/audit 文件；不同 wid 同名直接拒绝。删掉 measure-point 末枚 `--bake`，因为第⑨步 rebuild-map 已做整图+shot 自检，原先是重复一遍。**投影合批（12-24三改）**：新增 champion-map/pipeline/project-batch.mjs；pool-batch-swap给每枚 measure-point加--skip-proj，所有add-point后只对最终unified做一次proj-tsne并写回unified/projections的全局五列（新行x2/y2仅在为空时补）；版本独立列留给本来就会做的rebuild-map。临时副本把一行投影清空后project-batch重算，xt/yt/xt3/yt3/zt3与现行逐枚结果逐字一致；在完整当前数据 --dry 0格变化。未改：首次多枚各自自己的 exam/ruler/audit 仍需做（每枚内部已并行，不叠加）；新增工具仍未有独立自动回归测试；失败自动回滚仍未实现。
- 卫生：6个未跟踪 seat-raw-*-2026122410/12* 移到仓外 D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-12-24-intermediate-seat-raw\。未跟踪旧Gemini分析稿保持原状。

## 定向验证
- node --check 新/改脚本；D234（输出含 invited例外1枚 体检block1 人席kill0）；D216；D205；`pool-skill-coverage --base=HEAD --fail-on-drop` ΔOK0/Δshort0；对v2.4.12 summary --fail-on-drop 能检出 ΔOK-2/Δshort+6。
- 未跑整轮门禁。