# RESULTS · 2026-11-29 · `PROTO-W1` 状态窗教师首轮

> 对应预注册：[`PREREG-2026-11-29-proto-window.md`](PREREG-2026-11-29-proto-window.md)。
> 结果：**淘汰，未入池**。

## 1. 训练回执

- 起点 `TK-FS4` 的 `selftest3` 六腿全绿；`PROTO-W1.snap0` 六腿也全绿。
- 训练完成 1200 组 / 120 步，产出 `snap0 / snap1 / 终点`，结构没有红。
- 但教师轮替日志为：`t2=2718` 组调用 `proto` 教师，**命中 proto 键道 0**；最终教师标签共 14 键，`proto` 不在其中。

## 2. 首件实测

- Stage 1：`winRate=37.08%`、`union=15/30`、`proto coverage=0`、`proto uses=0`、`proto closure` 缺失。
- 结论：学生没有可学的 proto 标签，覆盖为 0 不是“剂量不足”，而是状态窗没有打开。

## 3. 根因与处置

- 首版窗口读 `state.actions[q.id]`；决策时刻该数组每回合开局清空，见 `js/core/resolve.js:183`，因此所有对手声明伤害都被读成 0。
- 按预注册止损，不扫 `teacher2frac`、`rareFrac` 或训练步数。
- 下一臂改为只用决策时可见的 `lastSkill / lastTarget / ep / elec` 估计威胁；这是教师可观测性修正，不是超参搜索。
