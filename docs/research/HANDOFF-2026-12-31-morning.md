# HANDOFF — 2026-12-31 早班交接（千问夜班 12-30 23:30 → 12-31 04:0x）

> 终态：**v2.4.43 / epirus322 / poolSig=c2f47ae5d30d / fx-pool1229a / 24=hard12/soft12 / invited=0**。工作树净、CI 至 `968bf90d` 复核（`c787151d` 在跑）。全账 `FINDING-2026-12-31-overnight-wave1.md`（§一~§十），计划原文 `PLAN-2026-12-30-overnight.md`。

## 一、三发收口（每发都走 pool-batch-swap 全链，零绕闸）
- **v2.4.41** `EH-F65[soft]` 替 `ARM-EFF3-V6`：**零训练融合现货**（EFF3-HF1×HF2 t=0.65，计划 Step A 首发命中）；四关全绿 + `soft:railgun` 余量 6→7。
- **v2.4.42** `CSDG-H1[hard]` 替 `V3-D1221-CS-DG`：holo 洗涤臂 **14→6**，mirror 独票无缝（"⛔灭独票"警告行只看 retire 半段，ΔOK 才是要害）。
- **v2.4.43** `P4C-HF6[hard]` 替 `P4C-HF4`：三段洗涤 30→22→**14** + miniT 回灌 275@0.353——**"先拆后灌"操作范式成立**（拆掉的票用 shapeKey+wastePen 原位灌回，MT 系列缺的就是这个纪律）。
- `negHolo 243 → 213`（−12.3%，起点账修正见 FINDING §一.1）；覆盖 **OK 55/缺口 6 零退化**；阶梯 full 三跑 16/16（最窄 4.14σ）；unified 1292 行；rebuild 106 PASS。

## 二、白班三拍板（数据齐、只等点头）
1. **`SUPPORT_PRIOR=2→0` 可关**：24 枚同 seed 配对四指标最大差 <0.2pt（FINDING §五一键清单：ui.js 一行 + ui-contract 断言 + CHANGELOG 换尺注 + 三条定向腿）。
2. **克隆对换血**：`MT-CM6-BT1↔MT-UP1=0.0058<0.02`（UP1 持 soft:holo 独票不可摘；BT1 替代件须与 UP1 距离 >0.02 且保 railgun41/miniT25/mine30）。
3. **三个"盆地锁"格立项**：`hard:laserEye 2/3`、`hard:miniT 2/3`、`soft:bigT 5/6`——跨盆地教学 13 臂零成活（FINDING §十"想要 X 票就在已有 X 芽的盆地加纪律"）；`T1B2-CL4(67)`/`ECO(21)`/`Z0P38(26)` 洗涤=兑现/龟壳/爆珠三向纠缠，**都要换盆地基重训**（第二 T1B2 须保 bigT/taunt/transfer/railgun 四票、逐票 whatif）。

## 三、Wave 4 已做
`rebuild-version-projections`（1.8×703/2.0×586 独立自证）+ 全库只读三账（全绿）+ **仓外隔离 111 件**（计划点名家族，git grep 零引用核对，`cleanup-2026-12-31/`，未物理删）。**注意：计划里 `proj-tsne.mjs` 那步是死路（无活消费者）**。

## 四、操作教训三条（详见 FINDING/记忆）
- 链 ⑨ 硬闸"清单变而戳不变"两次生效——**先抬 index.html 戳再 bundle**（顺序：抬戳→bundle→probe→rebuild→ladder）。
- 后台任务"failed 且日志不存在" ⇒ 查链首之前的 cp/git-add 前置（CSDG 首启 128 教训：臂落 `scratch/arms/`，不是 w1-screen）。
- 凡带时刻的账，落笔前 `date`（本班初记快 1.5h，已按提交时间戳全线修正）。
