# PROPOSAL · 12-20 晚 · 人席末格「重火力+反弹」要不要计入 seatKill

> 一句话：v2.4.0 的新根把我 12-20 早上报的那处"反弹族三格其实是同一格"修好了，于是 `champion-map/seat-rule.mjs` 里"**只数六格**"这条在册口径的**前提消失了**。计不计末格是改在册判据（AGENTS §10/§25），要用户点头；本文给的是点完头之后的影响账。

## 一、事实（全部现读，命令在下面第五节）

1. **三格不再同源**。12-20 06:1x 时两张 canonical 表的 `全程刷反弹` == `攒钱+反弹(会玩)` == `重火力+反弹` 在 **104/104 行逐字相同**；换代（`bagFix=1 + seqOutV2=1`，指纹 `fd390b23 → a44c0862`）之后重读：**只有 11/80 行同值，最大差 86.5pt**。
2. **`CELLS` 仍只有六格**（`champion-map/seat-rule.mjs:20`），排除末格的理由写在同文件注释里："末格与攒钱格逐字相同，不重复计票"。这句话今天失效。
3. **列序检查没有牙**：`tools/check-canonical-seat.mjs:40` 当年加的那条"末列不再是重复反射格就重审六格口径"，实际只比对**列下标是否相邻**——列序没变，所以它永远不会触发。已改为：保留列序硬检查（那是真不变量），另把**数值同值率**量出来并写进成功行（改前/改后都有对照）。

## 二、计票与否的差别（同一套带内算法，只换格子表）

池 20 枚，`LINE=20`，两批 90210/90211，`multi`+`long` 合计，leave-one-out 带内参照：

| 成员 | 档 | 表记 / 六格复算 | 七格复算 | 新增越线格（裸值两批） |
|---|---|---|---|---|
| `V3-HOLO-P12-P2` | hard | 2 | 2 | —（已计） |
| `V3-V2-MINE-ARM` | hard | 1 | 1 | —（已计） |
| `V3-COMBO5K-M` | soft | 1 | 1 | —（已计） |
| **`V3-TAR9-FIX`** | hard | **0** | **1** | `重火力·multi 53.5/50` ‖ `long 28/28.5` |
| **`V3-DIV-LEW-P1`** | soft | **0** | **2** | `重火力·multi 70.5/74.5` ‖ `long 90/90` |
| **`V3-MINE-H5-P1`** | soft | **0** | **1** | `重火力·multi 67/69` ‖ `long 31.5/30.5` |

- 六格复算与池表 **20/20 逐枚一致** ⇒ 现在的账是自洽的，红不是算错。
- **带伤枚数：六格 3 枚 → 七格 6 枚（占池 30%）**。
- **末格的带内 gap 有多大**（`gap-detail-1220eve.mjs`，用在册同一份 `killOfBand`，两批各一列）：

| 成员 | 越线格 | 带内 gap（两批） | 距 `LINE=20` |
|---|---|---|---|
| `V3-DIV-LEW-P1` | `long·重火力+反弹` | **+75.2 / +75.2** | 超线 55pt |
| `V3-DIV-LEW-P1` | `multi·重火力+反弹` | +51.4 / +58.4 | 超线 |
| `V3-MINE-H5-P1` | `multi·重火力+反弹` | +47.4 / +52.4 | 超线 |
| `V3-TAR9-FIX` | `multi·重火力+反弹` | +45.9 / +45.4 | 超线 |
| （对照）`V3-COMBO5K-M` | `long·攒钱+反弹` | +30.2 / +27.2 | 已计票的那维 |
| （对照）`V3-HOLO-P12-P2` | `攒钱+反弹` multi/long | +33.3/+40.3 ‖ +33.4/+34.9 | 已计票 |

⇒ **"不计末格"遮掉的不是边角料**：它遮掉的 gap 比今天真正触发退役的那几枚还大一倍以上。今天早上的三枚退役（裸值 26–36）如果放到这把新尺下，量级只到 `V3-V2-MINE-ARM` 那一档。

## 三、三个选项与代价

| 选项 | 做法 | 代价 / 连锁 |
|---|---|---|
| **A 维持六格**（零改动） | `CELLS` 不动 | 池表现状成立（3 枚带伤已挂 `invited=1`）。代价是"重火力+反弹"这一人类打法**无人负责**——它比已计的格子更强（67–90% vs 已计的 41–53%）。要留就得说明为什么这一维不进判据。 |
| **B 改成七格**（推荐，但要点头） | `CELLS` 追加末格 ⇒ 按 AGENTS §8 **这是新列族**：`seatKill` 列要按新口径重算并改写 20 行；`poolSig` 不变（签名只看 id/wid/path/tier）；`ship-pool ③` 的 `seatKilledAuto` 会从 0 变成 3（新增那三枚），于是必须逐枚走"精修 / 退役 / 用户点名 invite"。人席表本身**不用重跑**（同一批读数，换的是数它的格子）。 | 三枚新带伤里 `V3-DIV-LEW-P1` 是 PLAN 里在册注明的"唯一有效 purify 载体"——退役它会同时打开 purify 的洞；`V3-TAR9-FIX` 是 `cannon` 票的载体（现 4/4 刚好达标）。所以 B 的实际工作量 = 要么先把这三格的替代件备好，要么接受覆盖倒退。 |
| **C 只在末格分叉时计票** | 按同值率动态决定 | 不推荐：判据的口径随数据变，读数不可跨代比较（§8 反例的形状）。 |

## 四、我的建议

1. **先按 B 的口径做一次"预演"**（不改 `CELLS`，只按七格重算并把结果写进池表的**新列**，比如 `seatKill7`），这样用户看的是同一批读数下两种口径并排，而不是先改判据再补数据。这也符合 §7"判定必须多列同看"。
2. 预演绿了再决定 A/B；选 B 时**同笔**做三件事：改 `CELLS` + 重写池表 `seatKill` 列 + 给新增的三枚逐枚立案（精修臂或 invite，逐枚、带门账）。
3. 无论选哪个，**`V3-DIV-LEW-P1` 与 `V3-TAR9-FIX` 的覆盖角色要先有替代件**，否则计票当天就会同时掉 purify / cannon 票——这是今天唯一可能连着砸到两个在册约束的点。

## 五、复现命令

```bash
node tools/check-canonical-seat.mjs                 # 成功行现在自带"末格独立性 x/y 行同值 + 最大差"
node docs/research/evidence-2026-12-20-seat-7th-cell/seat-7th-cell-impact.mjs               # 六格 vs 七格逐枚对比（只读，进程内改 CELLS，不落盘）
node docs/research/evidence-2026-12-20-seat-7th-cell/gap-detail-1220eve.mjs [id ...]
# ⇒ 越线格的**带内 gap**（进程内把末格推给同一份 killOfBand，跑完 pop）；输出同目录 gap-detail-1220eve.txt
# 正对照（证明上面那条 line 有牙）：把末格抄成与「攒钱+反弹」同值，另存两份再跑
mkdir -p scratch/seat-ctl && node -e "
const fs=require('fs');
for(const f of ['pool-seat-90210','pool-seat-90211']){
  const t=fs.readFileSync('champion-map/'+f+'.tsv','utf8').replace(/\r/g,'').trim().split('\n').map(l=>l.split('\t'));
  const h={};t[0].forEach((k,i)=>h[k]=i);
  for(let i=1;i<t.length;i++){if(!t[i][h.id]||t[i][h.id]==='bundled-champion-3p')continue;t[i][h['重火力+反弹']]=t[i][h['攒钱+反弹(会玩)']];}
  fs.writeFileSync('scratch/seat-ctl/'+f+'.tsv',t.map(r=>r.join('\t')).join('\n')+'\n');
}" && node tools/check-canonical-seat.mjs --seat=scratch/seat-ctl/pool-seat-90210.tsv,scratch/seat-ctl/pool-seat-90211.tsv
# ⇒ 期望读到「同值率 ≥90% ⇒ 末格仍近似重复，CELLS 六格口径成立」（实测 80/80 行同值、最大差 0.0pt）
```

对照产物 `scratch/seat-ctl/`（未跟踪，跑完可弃）；分析脚本 `docs/research/evidence-2026-12-20-seat-7th-cell/seat-7th-cell-impact.mjs`（已入 git，输出留同目录 `impact-1220eve.txt`） 复用 `champion-map/seat-rule.mjs` 的**同一份**实现（AGENTS §4），没有第二套杀刀逻辑。
