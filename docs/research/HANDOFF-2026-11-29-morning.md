# HANDOFF · 2026-11-29 白班

> 交接时间：2026-11-29 06:50（UTC+8）。
> 当前分支：`main`；最后提交：`9321c099`（最终收口提交随后产生）。
> 规则指纹：`c61298e6`；池：**35 枚 / hard 17 / soft 18**；本轮训练与 LOO **没有改池**。

## 1. 已完成

### 地图 2.0 投影修复（`50fc8f2e`）

- 根因不是旧坐标回退，而是小表 t-SNE 沿用大表学习率 180，且 0.5%/99.5% 尾部缩放被少数离群点撑开，2.0 点云被压成一条带。
- 修复：`N<600` 学习率 50；`N≤300` 使用 5%/95% 尾部缩放；大表参数不变。
- 删除 MDS 自动回退；`--method` 只认 `tsne`。
- 删除缺投影行沿用旧力导向坐标的运行时/生成侧回退，改为响亮失败。
- 2.0 二维 P10–P90 恢复为 `1.674 × 1.450`，`kNN@10=0.464`；四视图 `101 PASS / 0 FAIL`，Chrome 2.0 平面/立体/三维实测通过。

### Phase 0–4 与 Stretch

- 旋钮册：全集 **35 / 暗键 0**；4 个历史名字登记为退役项，设置时响亮拒绝。
- 全池 `selftest3`：**31 绿 / 3 红 / 1 legacy / 0 error**。红座：`MN-PG / MT-PG / T65-RINGBEAD`；legacy：`MSB11-R1S130778313`。
- 联合 LOO：`MT-PG+FC-S1` 通过注册安全门，六配置 `Δregular=+0.03/+0.70/−3.13/−0.63/−0.38/−0.13pt`，覆盖仍 28/28；但会新造 hard `miniT=JN-DR` 单载体，**不执行退役**。
- 弱包 LOO：`SOFT-RING-C3G25` 的 `2P rule +0.625pt > +0.5pt`，未过靶点门，**取消升级臂**。
- `TM-S5-a40` 小雷线：A0/A1 靶向分数 `0.794/0.898`，A1 固定 PG `0.767`，但胜率与废珠全失败，**全部淘汰**。
- 2P legacy 新 seed：`regular 26.15 / sparring 30.25 / gap 4.10pt`，未复现 1.8pt 窄阶梯；**不调池**。
- `JN-DR` 降废：四档全绿但废珠 `67.72–76.25%`、`jinshield 20–22`，**淘汰**。
- hard 备份：proto 探针 `proto0`、mine 探针 `mine0`，均淘汰；`T65-RINGBEAD / MN-PG` 仍是唯一载体。
- soft 备份：taunt 探针先通过，但完整 Arena B 为 `−5.1671pt`，已淘汰；laserEye `0`、rod/purify 首件结构红，均淘汰。
- 补充 hard 备份：cannon `6 / win44.83%`、transfer `0 / win36.83%`、purify `0`，均淘汰；hard armor/tank 覆盖 `38/16` 但胜率 `47.50%`、废珠 `93.44%`，淘汰。
- 补充 soft armor/tank：覆盖 `45/15` 但胜率 `45.67%`、废珠 `78.38%`，淘汰。完整矩阵见 [`RESULTS-2026-11-29-supplemental-carrier-matrix.md`](RESULTS-2026-11-29-supplemental-carrier-matrix.md)。
- Stretch：4 个无主超期 scratch 目录、52 文件、35,020,408 字节已整体迁到仓外隔离区并留 SHA256；`AR-TK2` 经 4P/5P 摘除监测后**保留**。
- `DR-R3E` 当前池 LOO：六配置 `Δregular` 最大 `+1.13pt`，方向混杂、无唯一覆盖缺口；登记为条件退役候选，但本班不删、不训练。

## 2. 补充载体备份结论

**本轮没有新的入池候选。**

- `SOFT-TAUNT-PROBE` 虽在探针阶段达到 `taunt20 / win49.50%`，但六 seed Arena B `−5.1671pt`，完整验收淘汰。
- 其余 hard/soft 唯一载体备份全部失败：零覆盖、首件结构红、胜率不足或废珠过高。
- 简单 120 步受限蒸馏已证明不足以稳定制造备份；下一轮应设计单键课程、明确状态窗、分拆蒸馏与独立降废 PG，而不是继续扫教师份额。

## 3. 明确未做

- 未改冠军池、池顺序、规则引擎、规则指纹或线上 bundle。
- 未重开 `dualGun/mirror` 训练；11-28 运行时诊断仍有效，用户已明确其优先级低。
- 未对失败臂扫参、补 seed 或挑早期快照挽救。
- 未跑 `--group=engine` 整轮门禁。

## 4. 执行偏差与隔离

- 首次 LOO 把 `LOO_TARGETS=MT-PG,FC-S1` 误解析成两枚独立单摘；该批文件已移到 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-29-loo-single-repeat\`，未参与裁定。正确联合语法为 `MT-PG+FC-S1`。
- `JN-DR` Stage 1 一次批量测了四档，而预注册要求首件失败即停；首件已失败、四档也全失败，没有挑档，裁定不变。后续严格首件止损。
- scratch 清理只迁移、未物理删除；清单见 `evidence-2026-11-28-overnight-qwen/scratch-cleanup-manifest.json`。
- 最终地图自检曾与 `gate-all --auto` 同时抢 Chrome profile，导致 3D/平面两视图没落 `#selftest`；等门禁结束后单独重跑，四视图均 **101 PASS / 0 FAIL**。该次是仪器并发冲突，不计产品失败。

## 5. 验证与 CI

- 最终 `gate-all --auto`：**5 道全绿**（`np/meta 16/16`、`spec 96/96`、`smoke OK`、`battle OK`、`map OK`）；这是 meta 组定向门，不是整轮认证。
- `pipeline/validate --quiet`：通过；单独重跑 `map-selfcheck` 四视图 **101/0**。
- `pool-add --audit`：`35 / 17+18 / bad=[] / untracked=0 / seatUnknown=0 / arenaUnknown=0`。
- `knobs --check`：全集 35 / 暗键 0。
- 远端 CI：补充研究提交 `9321c099` 与最终补充收口 `7a8d6fff` 的 gates 均成功；最终 run 为 [46199150277](https://github.com/Lion-Li-git/Epirus-Web/actions/runs/46199150277)，状态回执见 `evidence-2026-11-28-overnight-qwen/final-ci-status-supplement.json`。

## 6. 次日建议顺序

1. 不再评估 `SOFT-TAUNT-PROBE`；它已完整淘汰。载体备份转向单键课程与状态窗设计。
2. 若仍要精简池，先解决 `MT-PG+FC-S1` 联合摘除后 hard `miniT` 单载体风险，再同批替换。
3. proto/mine/purify/transfer/laserEye 的零覆盖与 rod/purify 的结构红需要新的方法论，不重复当前 120 步模板。
4. `AR-TK2` 高废珠但难度角色真实，保留；不要仅凭废珠率退役。
5. `DR-R3E` LOO 未显示强度关键信号，可列入条件退役候选；有替代包后再做联合摘除预检。
