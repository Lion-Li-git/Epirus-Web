# HANDOFF · 2026-11-30 早班

> 交接时刻：07:22（本机真实时钟）。`v2.1.57` / `v2.1.58` 双入池已提交推送为 `b9bad6c0`；条件蒸馏这轮已验收收口，用户点名后停止继续开臂。

## DONE

- `v2.1.57`：`MT-TAC-B2K` 入 `hard` 原位替下 `MT-H2-S600`。Stage 1 `win55.25/union18/curse2/miniT4`，Stage 2 `25技/消融9`，multi 场B `3.88`、long `0.19`，农民均 100%，`seatKill=0`，Arena B 六 seed 均值 `+13.83pt` vs 旧包 `−6.33pt`。
- `v2.1.58`：`TK-TAC-C16` 入 `soft` 原位替下高废包 `nov21-armor-tzt2d`。Stage 1 `win47.33/union17/tank26/armor101`，Stage 2 `23技/消融7`，multi 场B `1.64`、long 农民 100%，`seatKill=0`，Arena B 六 seed 均值 `48.88pt` vs 旧包 `−15.90pt`。
- 两版均走完 selftest3、Stage 1/2、promote、两 seed 人席、六 seed Arena、FAM27 建图、pool-add、canonical seat、bundle/map 重建与四条难度阶梯；池保持 `35 / hard17 soft18`，`pool-add --audit bad=[]`。
- 最终定向门禁：默认四道全绿、meta `16/16`、ship `47/47`、probe `83/83`；不是整轮认证。旧包 raw 与分片按原相对路径迁入仓外隔离区，SHA256 清单为 `manifest.sha256`，`.bak` 与 registry/lineage 父链保留。
- 修复人席七列与六独立格的命名漂移，`check-canonical-seat.mjs` 新增列偏移/末列重复断言；`build-trends.mjs` 改原子替换，消除 Windows 覆盖写失败，生成哈希前后一致。
- 条件教师 `packNoCurse` / `packBeadSpend` 已落地；先后修复 `affordable:false` 伪造覆写与单合法替代牌被吞成0，提交 `43674ff0` / `d7095ebb`，D211 回归断言覆盖两层边界，`probe-instruments` 32/32 通过（不是整轮）。
- 原型经济线 D5–D8 全部止损：废珠 `80.6% / 100% / 87.9% / 90.9%`。`cannon#spend` 与 `seedWindow=beadSpend` 已接通（D8 biasHits=2161），但部署未泛化，先 parking。

## DOING

- 两条温和蒸馏均已止损：`TM-SUP-C3` 把 transfer 洗成 0、long 农民 0%；`PROTO-SUP-D10` 把 multi 场B 从 2.12 洗到 0。共同根因是 fallback 教师（toolkit/proto）改写了整条行为轨迹，而非只改目标键。
- 原包条件教师已实现：`packNoCurse` 只在原包选择诅咒时改选非诅咒候选中的最佳动作；`packBeadSpend` 只在持电珠时改选合法的电磁炮/雷击之枪。正式产物均为 `v:92 / S1o / obs6`。
- `TM-SUP-C4` Stage 1：诅咒动作 212→67、覆盖格 25→9，transfer 23（原包22）、miniT 3（原包4）、胜率 49.42%（原包44.67%）；multi 场B 1.70 对原包1.32，long 农民 100%；双 seed 人席最高 11.5%、seatKill0。尚未达诅咒覆盖<=2；C6 最优粒留在起点、`wid` 与 C4 相同，转 C7 自轨迹低学习率清残余。
- `TM-SUP-C7`（旧可付性条件对照）把 curse 覆盖9→3、动作67→23，miniT 3→5、transfer 23→25；方向有效但不可入池，转 C8 用修正条件重跑。
- `TM-SUP-C5` / `PROTO-SUP-D12` 均通过 selftest3 且血统正确，但都止损：C5 诅咒覆盖19（不如 C4 的9）；D12 proto12 但电珠得5花0。结论是 D11 的洗塌来自连候选头一起训，不是 `objective=cand` 本身；TF/L1B 改用 C4 的 `objective=cand + onlySeg=skillHead`。
- `PROTO-SUP-D11` 止损：仅3/7234 次覆写，却把 proto 覆盖15→0、holo 29→42，电珠获取36→2；根因是连候选头一起训练。D12 冻结候选头后保住 proto12，但仍学不会花珠。
- `TF-SUP-E1`：transfer 29→46、curse 9→3，但电珠仍得102/花7；`TF-SUP-E2` 用 `policyHead/lr0.008` 后退到 transfer41/curse7、花6/103，留出似然也变差；E3 降学习率到0.001仍 transfer39/curse7、花3/11；E4 加可付性过滤后最优粒留在起点、产物与 E1 全同。旧剂量都止损，转 E5 单牌直选。L1B E1 与原包逐项相同。
- 条件教师连续暴露两层边界：旧过滤会选 `affordable:false`；修正过滤后，仅剩一张合法替代牌时包选择器又返回空，导致 C8 覆写0/7260。提交 `d7095ebb` 后 C9 得到10次有效覆写，curse 覆盖降至2，但 miniT 仅3，仍未达入池线；本轮按用户指令在此收口。
- `TF-SUP-E5` 的单牌直选生效：有效覆写93/76720，产物也不再等于 E1；但 Stage1 仍电珠得92/花7，transfer降到40、curse回升到4，按止损线收。下一班若继续，需测候选头小剂量 `policyHead,cand/lr0.0003` 或直接改用经济奖励 PG，不再重复当前条件蒸馏剂量。
- `MN-TAC-F2` 已止损（mine16/废92.1%/场B0）；`MN-PG` 上游 selftest3 红，不能直接续训。

## NEXT

1. 条件蒸馏本轮收口：`TM-SUP-C9` 接近线但 miniT 不足，`TF-SUP-E5` 仍不花珠；已按用户指令停止继续开臂。下一班若重启，从已预注册的 `L1B-SUP-E2` / `TK-TAC-C20` / `PROTO-SUP-D13` / `MN-TAC-G1` 逐条核起点，不要重复 C/E 系列。
2. `TN`（long农民0%）、`L1B`（curse5–6/jin0）、`TF`（废89.5–95.8%）的旧 PG 负塑形线已 parking；当前 L1B/TF 改用条件蒸馏，不重复旧加档。
3. 非藤甲 tank 仍未解决：C15/C17 人席0但 Arena 低，C19 强度恢复却 seatKill2；C16 是 armor/tank 强化，不冒充 `armor<=6` 的非藤甲替代。下一臂 C20 从安全 C15 起，首次不限制对手池，按默认 `only:ji` 课表补场B。
4. `MN-TAC-G1` 已预注册：从绿底 `RG-MN` 执行 PLAN Phase3，替换红座 `MN-PG`，不续训红上游。
5. 浏览器结构检查已确认 `v2.1.58`、manifest 含两枚新包且旧包不在、地图无控制台错误；Qoder 内置 Browser 面板未打开，指针点击/截图不可用，因此“实际手点一局”尚未验证。
