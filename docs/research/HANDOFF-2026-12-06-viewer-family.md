# HANDOFF · 2026-12-06 · 查看器家族与三维旋转修复（v2.2.16）

> 用户要求：① 如果今早 Gemini 的训练方法有大改，把新包分到新家族；② 修三维旋转在光标经过中心时的异常。

## 一、训练方法新家族

- 12-06 早间的 V2 四包使用 **`--wastePen` 条件塑形 + PFSP 回血**（见 `FINDING-2026-12-06-injection-conditioning.md`、`FINDING-2026-12-06-pfsp-recovery-leg.md`），与旧族 28 的通用 `Clipped PPO + Net2WiderNet` 不是同一训练配方。
- 新家族：**fam 29**，label `2.0 obs6 条件 wastePen + PFSP 回血清洁线（12-06）`。
- 成员：`V2-FS-CLEAN`、`V2-MINE-CLEAN`、`V2-ARM-CLEAN`、`V2-COMBO5K-P2`。
- `champion-map/data/registry.tsv` 与 `champion-map/data/page/lineage.tsv` 已同步；`rebuild-map` 后 `FAMLAB[29]` 出现在图上。

## 二、三维旋转修复

旧实现（`champion-map/viewer.mjs:rotStep3D`）用指针相对枢纽的切向力矩：

```text
dYaw = (mx*sin(pit)*sy - my*sx) / (max(80,hypot(mx,my))*160)
```

`mx/my` 是拖动中点相对枢纽的坐标：光标跨过中心时它变号；近中心又触发 80px 分母地板 ⇒ 同一方向拖动会先减后加、角速度突然放大，表现为“经过中心附近乱转”。

修复：只在指针离枢纽 **> ROT_DEAD=24px** 时做角度积分 `atan2`，进入死区只停 yaw、不翻转；pitch 仍 `sy/200` 跟手。保留上下半区/画圆的同向语义。页内自检新增“穿过枢纽”用例。

验证：

```text
node champion-map/rebuild-map.mjs --skip-shot
node champion-map/shot.mjs --hash='mode=3db&check=1' --dump
# 断言：105 PASS ‖ 0 FAIL
```

## 三、缓存戳

- `epirus234` → **`epirus235`**（index/workflow/pool-manifest 同步），版本 v2.2.16。