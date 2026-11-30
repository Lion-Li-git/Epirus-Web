# AUDIT · 2026-11-30 夜班 · 仓内卫生账（在册覆盖 / 文档漂移 / 表结构）

> 起因：用户 23:3x 现场抓到「有一个包进图之后没有测过线」。这类账靠人肉翻表抓不住（每换一次池就新增一次机会），
> 所以本节同时落了一把可重跑的量具 [tools/audit-register-coverage.mjs](../../tools/audit-register-coverage.mjs)：
> 它按 `pool-members.tsv` 逐枚核 ①在册读数表有没有行 ②`.bak` 在不在盘且 `wid` 对得上 ③载荷是否唯一，
> 并自带判别力自证（`--selftest` 改一枚包名必须多报缺口，否则尺红）。以下每条都指到具体行/字节。

## 一、量具当前抓到的三项（`node tools/audit-register-coverage.mjs` ⇒ exit 7）

```text
⚑ 一枚 .bak 里出现多个权重载荷：TK-FIELD-H2(2)
⛔ 缺读数的池成员 1 枚：
  R-GD12 缺：champion-map/data/arenaB-conditions-1118.tsv ‖ champion-map/data/arenaB-conditions-1118-page.tsv
```

1. **`R-GD12` = 用户说的那枚**。11-22 入 `soft`，[pool-members.tsv](../../champion-map/data/page/pool-members.tsv) 第 27 行的备注写着 `arenaB=+15.89pt`，但两张 Arena B 条件表 `grep -c R-GD12` 都是 **0**（35 枚里唯一）。⇒ 备注有宣称、在册表无读数。修法（择一，不许两不做）：跑 [tools/arena-eval.mjs](../../tools/arena-eval.mjs)（写表处 `:159`）回补两张条件表；或把那句 pt 从备注里删掉。
2. **`TK-FIELD-H2.bak` 里躺着两份不同权重**。体积 559,191 B，而其余 34 枚池包都是 332,000–333,100 B；文件内 `EPIRUS_CHAMPION_3P =` 出现 **两次**（字节偏移 419 与 280128，两段 sha 不同）。读侧 `widOf` 取第一段 ⇒ 与池表 `ccfde311b6c183ae` 一致，**当前装配面无恙**，但任何"取最后一个载荷"的读法都会静默换人。修法：单载荷化（第二段按原相对路径挪去隔离区留证），或在 [champion-map/pack-id.mjs](../../champion-map/pack-id.mjs) 的 `packArr` 里对多载荷响亮拒。
3. **8 枚退役包没进归档账**。[archived-pack-meta.tsv](../../champion-map/data/archived-pack-meta.tsv) 只有 20 行，且 `MN-PG / TF-DR / RG-MN / nov21-armor-tzt2d / MX8-R6C-KL / MT-DR / MN-DR / ROD-DR` **一条都不在里面**（`grep -c` = 0）。⇒ 退役只写了 CHANGELOG，没登记归档元数据；"这批能不能删"就没有依据（对接 [AUDIT-2026-11-30-quarantine.md](AUDIT-2026-11-30-quarantine.md)）。

## 二、文档漂移（现状面写了旧账，违反 AGENTS §14）

- [README.md:31](../../README.md#L31)：「`hard` 与 `soft` 主力载体已完成高废蓄清理（`TF`、`RG-MN`、`MN`）」——`RG-MN` 与 `TF-DR` 已在 v2.1.60 退役出池，现役应是 `TF-DEWASTE-A1 / RGMN-SOFT-A1 / MN-H2-FIX2`。
- [docs/MAP-PACK-INVENTORY.md:60](../MAP-PACK-INVENTORY.md#L60)：节标题仍是「现役产品冠军池（23 枚 · `hard 12 / soft 11` · 全员在盘）」，且 `:69` 列 `nov21-armor-tzt2d`、`:75` 列 `RG-MN`、`:83` 列 `MX8-R6C-KL` 为现役席位——而该节自称真源就是 `pool-members.tsv`。⇒ 整节须按现役 35 枚（`hard 17 / soft 18`）重烘。

## 三、表结构（GFM 不落表）

[docs/TRAINING-RUN-LOG.md:31](../TRAINING-RUN-LOG.md#L31) 的表头是 11 列，但分隔行只有 10 格 ⇒ GFM 要求分隔行与表头列数相等，否则**整张 100+ 行的流水表按段落渲染**。本笔已补齐第 11 格。
全仓扫描（表头/分隔行列数比对，剥掉代码围栏与转义竖线）另有 **10 处同类断列**，全部落在 `docs/research/archive/**` 与 `docs/research/logs/**` 的历史件里 ⇒ 不影响现役页面，留着不动（改历史件等于伪造当时的记录）。

## 四、复核后判为「不是缺陷」（防下一班误修）

- [README.md:138](../../README.md#L138)/:141 与 [js/ui/ui.js:1735](../../js/ui/ui.js#L1735) 的默认上游写 `docs/artifacts/obs6-coldstart/MX8-R6C-KL.bak`：该文件**在盘**（332,781 B，11-17），它是 obs6 **冷启动底座**，不是池席位；MX8-R6C-KL 退役出池不影响它继续当起点。
- [tools/arena-lib.mjs:41](../../tools/arena-lib.mjs#L41) 把 `MX8-R6C-KL` 列为 arena 锚：对手名册允许用在野包当参照，与池成员名单是两回事。
- `docs/artifacts` 里 35 枚池包有 34 枚没有 `.bak.meta.json` 侧车：约定是「入仓产物的出处记在 `registry.tsv`，侧车只随 `scratch/arms/`」⇒ 不算断账（那唯一有侧车的一枚属历史遗留）。
- `arenaB-conditions-1118*.tsv` 里指向 `docs/artifacts/TK-PG.bak` 的 1 + 13 行**是真读数不是断链**，但那份 `.bak` 现在只在仓外隔离区存在（见另一份审计 §硬依赖），所以这几行在干净克隆里不可复算 ⇒ 归到隔离区账里一起处理，不算表本身的问题。

## 五、体量现状（11-30 实测）

| 路径 | 体积 | 备注 |
|---|---:|---|
| `docs/artifacts` | 182 MB | 现役与历史产物面 |
| `scratch` | 836 MB | 其中 `scratch/arms` 2,922 个文件 |
| `champion-map/data` | 44 MB | 含 208 个 `page/*.bak-map-table-*`（`.gitignore:167` 已忽略） |
| 仓外隔离区 | 830 MB | 可删性见 [AUDIT-2026-11-30-quarantine.md](AUDIT-2026-11-30-quarantine.md) |

## 六、修法清单（按代价从小到大）

1. `arena-eval` 回补 `R-GD12` 两张条件表 ⇒ 覆盖先齐。
2. `MAP-PACK-INVENTORY.md` §三 由 `pool-members.tsv` 重烘 + `README.md:31` 那半句改成现役三枚。
3. `TK-FIELD-H2.bak` 单载荷化（第二段挪隔离区留证），并给 `packArr` 加多载荷断言。
4. 8 枚退役包补 `archived-pack-meta.tsv`。
5. 门腿：给既有门加**一条**断言（不新增门号，遵「尽量少加门」）——跑 `tools/audit-register-coverage.mjs --selftest` 必须"有牙"，且现役覆盖缺口为 0。
