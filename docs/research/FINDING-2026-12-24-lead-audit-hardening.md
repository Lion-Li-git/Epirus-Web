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

## 追加（12-24 晚）：新包图上“当选键/跨环境技能未测”的根因与修复
- 现象/定位：当前 `unified.tsv` 中10枚V3点 `MxC/MxCL/MxSkE/MxSkU` 全空。前 7 枚为 v2.4.14 批量中间/失败节点（V3-W2R/W2R3/W2R3F/MX8C/MX8CF/MX8C2/AR15C），后 3 枚为本次 V3-W2R4/MX8C2F/MX8R2；当前池 W2R4、MX8R2 两枚也中招。全部10枚 staging 均无 `<id>-mx.json`，其它 exam/ruler/feas 文件齐。
- 判因：`measure-point` 唯一会整段不创建这四列/`-mx.json` 的路径是 `SKIP_MX`（`--skip-mx`）；staging 从未生成 mx 说明测定时跳过，不是后来 unified/projections 写丢。D234/pool-add 以前只看体检/人席等，没有查 Mx 读数是否齐；viewer 对空值按“未测”灰正确，所以图上显未测。
- 补测：对10枚逐一跑 `measure-point --pack=docs/artifacts/<id>.bak --id=<id> --ver=2.0 --reuse --no-add --skip-proj`，只补缺失的 mixedfix（2个 exam4n 模式），其余任务全部复用；W2R4 8.7s，其余9枚后台合计80.3s。补测得到已写回 `unified.tsv` 的 MxC/MxCL/MxSkU/MxSkE：
  - W2R .2202/.1615/21/18；W2R3 .2313/.1592/22/20；W2R3F .2629/.0955/21/20；MX8C .3142/.3078/17/15；MX8CF .3263/.3064/16/16；MX8C2 .3171/.3438/16/14；AR15C .3279/.2696/15/13；W2R4 .1880/.1808/21/18；MX8C2F .3586/.2942/18/14；MX8R2 .2333/.2019/16/14。
- 防回归：`pool-add --audit` 新增 `mxMissing` / `mxMissingIds` 并纳入 exitCode；D234 强制 `mxMissing===0` 并在摘要打印；`pool-batch-swap` 对 `--skip-mx` 直接 exit2（探索单测仍可直接 measure-point --skip-mx；入池批处理不再接受）。没有变更池成员/权重/版本号。
- 验证：回写后 `pool-add --audit` 为 `mxMissing:0,mxMissingIds:[]`（exit0）；`rebuild-map` exit0、`105 PASS / 0 FAIL`；页面 DATA 的 `V3-W2R4` 现在 `mxc:0.188, mxcl:0.1808, ske:18, skU:21`，`V3-MX8R2` `mxc:0.2333, mxcl:0.2019, ske:14, skU:16`（其余8枚也非空）。D234通过（期间一次 `String(...).join is not a function` 是我新增断言把数组包成String的笔误，已修为 `(A.mxMissingIds||[]).join` 并重跑通过）；D205通过。未改任何池成员/权重/版本。