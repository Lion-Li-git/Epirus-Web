# HANDOFF · 2026-11-30 早班

> 交接时刻：04:35（本机真实时钟）。当前树包含 `v2.1.57` / `v2.1.58` 双入池与通宵训练增量；最终定向门禁复跑完成后提交推送。

## DONE

- `v2.1.57`：`MT-TAC-B2K` 入 `hard` 原位替下 `MT-H2-S600`。Stage 1 `win55.25/union18/curse2/miniT4`，Stage 2 `25技/消融9`，multi 场B `3.88`、long `0.19`，农民均 100%，`seatKill=0`，Arena B 六 seed 均值 `+13.83pt` vs 旧包 `−6.33pt`。
- `v2.1.58`：`TK-TAC-C16` 入 `soft` 原位替下高废包 `nov21-armor-tzt2d`。Stage 1 `win47.33/union17/tank26/armor101`，Stage 2 `23技/消融7`，multi 场B `1.64`、long 农民 100%，`seatKill=0`，Arena B 六 seed 均值 `48.88pt` vs 旧包 `−15.90pt`。
- 两版均走完 selftest3、Stage 1/2、promote、两 seed 人席、六 seed Arena、FAM27 建图、pool-add、canonical seat、bundle/map 重建与四条难度阶梯；池保持 `35 / hard17 soft18`，`pool-add --audit bad=[]`。
- 旧包 raw 与分片已按原相对路径迁入 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2026-11-30-overnight-qwen\`，SHA256 清单在该目录 `manifest.sha256`；`.bak` 与 registry/lineage 父链保留。
- 修复人席七列与六独立格的命名漂移，`check-canonical-seat.mjs` 新增列偏移/末列重复断言；`build-trends.mjs` 改原子替换，消除 Windows 覆盖写失败，生成哈希前后一致。
- 原型经济线 `PROTO-TAC-D 系列第五至第八臂` 全部止损：废珠 `80.6% / 100% / 87.9% / 90.9%`。新增 `cannon#spend` 与 `seedWindow=beadSpend` 已接通（D8 biasHits=2161），但部署未泛化，先 parking。

## DOING

- 最终双入池树定向门禁复跑：默认四道、meta、ship、probe；上一轮分别为全绿、16/16、47/47、83/83。
- `L1B-TAC-E3` 评价中：从 `L1B-S1200` 冻结技能头，用 `fieldB` 初始窗救 long 农民桌，同时压 `curse`。
- `TN-TAC-C1` 已止损：multi 场B `2.84` 但 long 农民胜率仅 `1%`、`seatKill=1`、`curse=32`；`TN-TAC-C2` 改为 long `modeBias` + 强诅咒负权，排队中。

## NEXT

1. `L1B-TAC-E3`：从 `L1B-S1200` 冻结技能头，用 `fieldB` 初始窗救 long 农民桌，同时压 `curse`。
2. `TM-TAC-B2B`：已有训练产物，直接跑完整评价；守住 `miniT/jinshield/transfer` 与 multi 场B。
3. `TF-TAC-E3` / `MN-TAC-E4`：分别用 transfer 出口与 mine/负蓄能课程处理高废珠；先小样本看行为，再决定是否贵测。
4. 非藤甲 tank 仍需单独候选；`C16` 是 armor/tank 强化，不冒充 `armor<=6` 的非藤甲替代。
5. 浏览器结构检查已确认 `v2.1.58`、manifest 含两枚新包且旧包不在、地图无控制台错误；Qoder 内置 Browser 面板未打开，指针点击/截图不可用，因此“实际手点一局”尚未验证。
