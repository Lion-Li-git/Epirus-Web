# 全图谱冠军包盘存总表（Champion Map Pack Inventory）

> 统计基准：以 [`champion-map/data/registry.tsv`](../champion-map/data/registry.tsv)（`1,029` 枚）与 [`docs/ARTIFACT-LOSS-1119.tsv`](ARTIFACT-LOSS-1119.tsv)（`1,002` 行历史对照）为真源，于 `2026-11-24`（入池 `TK-FS4`、将 `fam=23..28` 精简合并为 `fam=23..25` 并补入 5 枚非崩盘失败对照包 + T3 考古收口后）实盘核验。  
> 相关文档：[`docs/ARTIFACT-LOSS-1119.md`](ARTIFACT-LOSS-1119.md) ‖ [`docs/GOAL-2026-11-19-ruler-resolution.md`](GOAL-2026-11-19-ruler-resolution.md) ‖ [`docs/POOL-CONTRACT.md`](POOL-CONTRACT.md) ‖ [`docs/TRAINING-RUN-LOG.md`](TRAINING-RUN-LOG.md)

---

## 一、全局盘存总览

| 口径 | 数量 | 说明 |
|---|---:|---|
| **图谱在册总数** | **1,029** | `v1.8` 早期演化线 **831** 枚 + `2.0` 网络线 **198** 枚（含 `fam=23..25`、现役池与代表性失败对照包） |
| 无路径记录（`no-path`） | **19** | 仅见于 `fam=11`（4）、`fam=13`（14）、`fam=19`（1） |
| 有路径记录（`hasPath`） | **1,010** | 以下盘面状态均基于此 1,010 枚 |
| **实际在盘（可用）** | **873** | 台账原封 `sha256` 一致 **708** 枚 + 逐位复现 `wid` 一致 **138** 枚 + 新建 2.0 节点 **27** 枚 |
| **盘上仍缺失（`missing`）** | **137** | `v1.8` 早期 `server` 盲扫尾批 + `16` 枚未播种 `KDO5-seed` 随机根链（`fam=19..20`） |
| **现役产品冠军池** | **23** | **`hard` 12 枚 / `soft` 11 枚**，**`23/23` 全员在盘（0 缺失、`seatUnknown=0`、`arenaUnknown=0`）** |
| **现役 B 轴 24 锚联盟** | **24** | [`arena-league-1118-page.tsv`](../champion-map/data/arena-league-1118-page.tsv)，**`24/24` 全员在盘（0 缺失）** |

> 考古扫尾状态（见 `land-recovered.mjs --check` 零违例）：历史 `1,002` 行台账中 `state=ok 708` / `sha-diff-wid-same 138` / `missing 137` / `no-path 19`。

---

## 二、26 个谱系家族全量分布（`fam=0..25`）

> 家族聚类由 [`champion-map/data/registry.tsv`](../champion-map/data/registry.tsv) 的 `fam` / `fam_label` 定义；其中 **`19` 个家族已实现 `missing = 0`**。

| `fam` | 网络线 | 在册 | 在盘 | `shaOk` | `shaDiff` | 缺失 | 无路径 | 家族语义 / 定位 | 盘存状态 |
|---:|:---:|---:|---:|---:|---:|---:|---:|---|---|
| **0** | `1.8` | 16 | 16 | 16 | 0 | **0** | 0 | 旧槽位冠军（`SLOT-*` 等 40 段历史槽位） | 已清零（11-20 `87f2c849` 全清） |
| **1** | `1.8` | 47 | 19 | 17 | 2 | **28** | 0 | 珠价 / 代数步进 B2（09-12 → 09-16） | 部分缺失（早期 `server` 批，需配对 `EPIRUS_*` 重跑） |
| **2** | `1.8` | 55 | 46 | 45 | 1 | **9** | 0 | 历史配方步进 A（09-12 → 09-13：`mix`/`sty`/早期池） | 部分缺失（11-22 恢复 +10） |
| **3** | `1.8` | 97 | 80 | 64 | 16 | **17** | 0 | 对手池步进 B1（09-13 → 09-15：对手池 1→77） | 部分缺失（11-22 恢复 +26） |
| **4** | `1.8` | 128 | 19 | 9 | 10 | **109** | 0 | 对手池步进 C2（09-16 → 09-19：对手池 16/19 + 小类） | 缺失主力区（早期 `server` 批） |
| **5** | `1.8` | 137 | 43 | 36 | 7 | **94** | 0 | 多样性步进 C1（09-16 → 09-18：多样性 5→30） | 缺失主力区（早期 `server` 批） |
| **6** | `1.8` | 133 | 26 | 19 | 7 | **107** | 0 | 对手池 / 珠价步进 C3（09-19 → 09-21：对手池 14→22） | 缺失主力区（早期 `server` 批） |
| **7** | `1.8` | 7 | 7 | 6 | 1 | **0** | 0 | 旧生产对照（09-25 → 09-27：`e35`/`e39`/`seed80`/`seed81`/`cal-ctl`/`E51`） | 已清零（11-21 `seed81` + `e35prod807` 归位） |
| **8** | `1.8` | 7 | 7 | 3 | 4 | **0** | 0 | 早期 `env` 臂（16 轴全空，09-27 → 10-15） | 已清零 |
| **9** | `1.8` | 110 | 110 | 87 | 23 | **0** | 0 | 现代基线与 `Ldemo`/`e234` 大批（09-27 → 10-17） | 已清零（11-21 最后 34/34 归位） |
| **10** | `1.8` | 6 | 6 | 6 | 0 | **0** | 0 | 融合与续训（10-08） | 已清零 |
| **11** | `1.8` | 51 | 47 | 41 | 6 | **0** | 4 | 臂线 · `env` 实验（`COUNTER_OPPS` / 纯续训 + T8/snipe + E1/E2） | 有路径者已清零（4 枚历史无路径） |
| **12** | `1.8` | 13 | 13 | 13 | 0 | **0** | 0 | 臂线 · `COUNTER_OPPS=guardSpam`（10-08） | 已清零 |
| **13** | `1.8` | 18 | 4 | 4 | 0 | **0** | 14 | 激光眼线（`g12→g18` · 冷启破零 / 破密 / 珠闭环，10-23 → 10-27） | 有路径者已清零（14 枚历史无路径） |
| **14** | `2.0` | 25 | 25 | 25 | 0 | **0** | 0 | 2.0 蒸馏根与 `L5`/`CB`/`D` 产线 | 已清零（11-20 补齐最后 5/5） |
| **15** | `2.0` | 31 | 31 | 31 | 0 | **0** | 0 | `gen-3` 实验臂 ∪ `v7` 面 GA 对照臂（`T8-s114` 热启动） | 已清零 |
| **16** | `2.0` | 9 | 9 | 9 | 0 | **0** | 0 | `KD` 蒸馏链（种子与克隆 · `v7` 教师全模型） | 已清零（`KD-V7/KDFULL2/KD-K2/KD-K2-l/KD-Qg` 全归位） |
| **17** | `2.0` | 14 | 14 | 7 | 7 | **0** | 0 | 2.0 GA 强化线（11-08 → 09：集火 / 清场 / 宽包 / `SEL_CARDS`） | 已清零 |
| **18** | `2.0` | 4 | 4 | 2 | 2 | **0** | 0 | 2.0 行为课程线（11-09：破防与还手） | 已清零 |
| **19** | `2.0` | 24 | 9 | 9 | 0 | **14** | 1 | 2.0 `obs5` 课程链（`MSB*` 反墙 / 配给教师，11-09 → 11） | **永久阻断**（受单一未播种 `KDO5-seed` 随机根链锁定） |
| **20** | `2.0` | 4 | 2 | 2 | 0 | **2** | 0 | `GD6` 蒸馏多线（11-12：`GD6b-TILT-3p` / `MSB18`） | **永久阻断**（上游挂 `fam=19` 的 `MSB8-charge`） |
| **21** | `2.0` | 8 | 8 | 8 | 0 | **0** | 0 | 2.0 `obs6` 无教师冷启动（11-14：`OBS6A4/W2/A5` 等） | 已清零 |
| **22** | `2.0` | 13 | 13 | 13 | 0 | **0** | 0 | 2.0 `obs6` `v7` 蒸馏（11-14） | 已清零 |
| **23** | `2.0` | 22 | 22 | 22 | 0 | **0** | 0 | 2.0 `obs6.5` V3 路由与统一单包（11-16：`OBS6-SHAPEDIST-V3*` / `DIV-V3-*` / `OBS6-UNIFIED-*` / `EQ-*` / `BASE-*`） | 已清零 |
| **24** | `2.0` | 39 | 39 | 39 | 0 | **0** | 0 | 2.0 `obs6.5` 键道 / 覆盖补盲与协同蒸馏（`MX*` / `RING*` / `TZ*` / `R-GD12` / `AR-TK*` / `RG-*` / `CN/MN/HL-G1` / `DS-P0` 补盲 / `cannon-pg` / `nov24-bandsym-jin`） | 已清零 |
| **25** | `2.0` | 11 | 11 | 11 | 0 | **0** | 0 | 2.0 `obs6.5` 天火闭环与双协同演进（`night2-E1-det-strong` → `nov22-c3g-s300k` / `c3b-kw100` → `FS-G2` / `FC-G1` / `FC-S1` / `TK-FS4` 及其对照失败包） | 已清零 |
| **合计** | — | **1,029** | **873** | — | — | **137** | **19** | 全谱系（`1.8` `831` + `2.0` `198`；`1002` 行历史台账中 `708 ok + 138 sha-diff-wid-same + 137 missing + 19 no-path`） | `19` 族清零；余 `137` 缺失（含 `16` 不可复 `KDO5-seed`） |

---

## 三、现役产品冠军池（34 枚 · `hard 17 / soft 17` · 全员在盘 · `v2.1.61`）

> 真源：[`champion-map/data/page/pool-members.tsv`](../champion-map/data/page/pool-members.tsv) → 烘焙产物 [`js/pool-manifest.js`](../js/pool-manifest.js) + [`js/bundled-champion-pool.js`](../js/bundled-champion-pool.js)（`hard 12 / soft 11`，`seatUnknown = 0`；按 `skill-report.html` `totalUses > 0` 口径 `hard 27/30 / soft 29/30 / 并集 29/30`，全池仅 `mirror` 未覆；按 `pool-xray` `cov ≥ 1` 格口径 `hard 25 / soft 24 / 并集 27`）。

| # | `id` | 分带 | `wid` | `invited` | `seatKill` | 产物路径 | 关键角色 / 备注 |
|---:|---|---|---|---:|---:|---|---|
| 1 | **`DG-H1-S1200`** | `hard` | `536c66b97f968b29` | 0 | 0 | [`docs/artifacts/DG-H1-S1200.bak`](artifacts/DG-H1-S1200.bak) | v2.1.53 hard 替换 nov22-ring3-gd6a18(0独享高废66%): DG-PG2 全模式KL 1200g 岭PG; selftest3 绿, Stage1 win=51.00%/union18/waste38.5%(降17.8pt)/dualGun12(94)/mirror4(30)/rod4(33), promote 0 阻断(A60.8%,G4 0.7/0.3%,G5 0/0%), 90210/90211 seatKill=0(≤4%/≤3%), ArenaB=+17.50pt |
| 2 | **`DR-R3E`** | `hard` | `eae4b0ad4013c202` | 0 | 0 | [`docs/artifacts/DR-R3E.bak`](artifacts/DR-R3E.bak) | v2.1.27 hard摄魂x长程聚能环x珠闭环+2P均衡(R3底座+drain@0.35+ringEcon@0.17+T65@0.25): ArenaB +27.50pt(arR=+0.5229), selftest3 6/6, promote 0阻断(G4 0%/12.3%, G5 0%, G(long)=5.23, 珠闭环33.3%), Stage1 并集17/30(drain 7/120, 实池36.3%), 2P rule 22.3%/legacy 20.5%, seatKill=0 |
| 3 | **`FS-DR`** | `hard` | `c46104966cb681fb` | 0 | 0 | [`docs/artifacts/FS-DR.bak`](artifacts/FS-DR.bak) | v2.1.33 hard替换FC-G1: FS2-LE26纯净双闭环(DR/T65去charge教师), Stage1 43.5%/waste54.3%(boom 0%过期)/fs 231/231, 2P 12.0%/23.4%, promote 0阻断, seatKill=0 |
| 4 | **`FS2-LE26`** | `hard` | `56806d43e003f89b` | 0 | 0 | [`docs/artifacts/FS2-LE26.bak`](artifacts/FS2-LE26.bak) | FS-G2桌形隔离+laserEye290+珠天火双闭环+2P替身rule22.2%/legacy21.4% |
| 5 | **`JN-DR`** | `hard` | `27923b8d6ee584e8` | 0 | 0 | [`docs/artifacts/JN-DR.bak`](artifacts/JN-DR.bak) | OBS6E9接续DR-R3E补齐jinshield(25/120)+miniT(3/120)+2P强盘 |
| 6 | **`MN-H2-FIX2`** | `hard` | `4a4f39c464fa7abb` | 0 | 0 | [`docs/artifacts/MN-H2-FIX2.bak`](artifacts/MN-H2-FIX2.bak) | v2.1.59 hard 替换最后红座 MN-PG：RG-MN 冻结编码器去废蓄+railgun#spend 产出纯 obs6 绿座，Stage1 win50.00%/mine407/curse0/multi场B3.99/long3.02/seatKill0/ArenaB六seed均值+22.28pt（中位+17.97pt） |
| 7 | **`MT-TAC-B2K`** | `hard` | `862e238343791344` | 0 | 0 | [`docs/artifacts/MT-TAC-B2K.bak`](artifacts/MT-TAC-B2K.bak) | v2.1.57 hard 替换 MT-H2-S600：curse2/miniT4，multi场B3.88/long0.19，农民100%，seatKill0，ArenaB六seed均值+20.16pt |
| 8 | **`PG-CN`** | `hard` | `7e2ac4666074c364` | 0 | 0 | [`docs/artifacts/PG-CN.bak`](artifacts/PG-CN.bak) | v2.1.35 hard替换CN-DR: CN-DR唤醒3/5/8P railgun后接PG两段闭环, Stage1 56.5%/电珠闭环50.5%(56/111,过期53)/cannon151(18格), 2P rule19.3%/legacy16.0%, ArenaB +30.38pt(6/6正), promote 0阻断, seatKill=0 |
| 9 | **`PG-DR`** | `hard` | `93064163aa5e563b` | 0 | 0 | [`docs/artifacts/PG-DR.bak`](artifacts/PG-DR.bak) | v2.1.34 hard替换nov21-purify-dsp0: DR-R3E修符号PG(--lamExp=0.90 --klModes=standard)+2P抛光, Stage1 52.1%/电珠浪费22.6%(19过期), 2P rule21.0%/legacy18.7%, ArenaB +15.91pt, promote 0阻断, seatKill=0 |
| 10 | **`PROTO-H2`** | `hard` | `d9003e7f7564ece5` | 0 | 0 | [`docs/artifacts/PROTO-H2.bak`](artifacts/PROTO-H2.bak) | v2.1.53 hard 替换红座 T65-RINGBEAD: PH-S2 全模式KL 1800g 岭PG; selftest3 绿, Stage1 win=47.25%/union17/waste42.9%/proto5(48)/holo28, exam-fb multi+0.63(3.35/局), promote 0 阻断(G4 0/0%,G5 0/0%), 90210/90211 seatKill=0(≤7.5%/≤6%), ArenaB=+23.32pt |
| 11 | **`PROTO-X1-S600`** | `hard` | `e64e72098df613e9` | 0 | 0 | [`docs/artifacts/PROTO-X1-S600.bak`](artifacts/PROTO-X1-S600.bak) | 困难档自动成员 · v2.1.54 攻击池proto扩容替HL-G1 |
| 12 | **`PUR-H1-S600`** | `hard` | `5a08fa121d5cda8a` | 0 | 0 | [`docs/artifacts/PUR-H1-S600.bak`](artifacts/PUR-H1-S600.bak) | v2.1.53 hard 替换 PUR-2P(1格purify): PUR-DR 全模式KL 600g 岭PG; selftest3 绿, Stage1 win=49.08%/union15/waste38.1%/purify6(31,97%闭环)/drain19/ring36, promote 0 阻断(G4 0.7/0%,G5 0/0%,珠闭环100%), 90210/90211 seatKill=0(≤10.5%/≤11%), ArenaB=+16.57pt |
| 13 | **`RD-PG`** | `hard` | `653e6bd461e6b6d9` | 0 | 0 | [`docs/artifacts/RD-PG.bak`](artifacts/RD-PG.bak) | 11-27 困难档升级(替ROD-DR)：ROD-DR PG 2700局控废电(exp 121→26, 38.8%)；rod 312(14 cov)；Arena B +19.52pt；0阻断/seatKill=0 |
| 14 | **`TA-H1-S600`** | `hard` | `f633fffbd6642f26` | 0 | 0 | [`docs/artifacts/TA-H1-S600.bak`](artifacts/TA-H1-S600.bak) | 困难档自动成员 · v2.1.54 TA-R9系低废tank+armor替FS-G2 |
| 15 | **`TA-R9`** | `hard` | `d940327eeb477271` | 0 | 0 | [`docs/artifacts/TA-R9.bak`](artifacts/TA-R9.bak) | v2.1.52 soft 替换 TA-S3-R8: TA-S3-R8 短 PG 1200g 精炼; selftest3 绿, Stage1 win=47.00%/armor99/tank28/jin24/bagua92, promote 0 阻断, 90210/90211 long 反弹 8->1%/6.5->4%(seatKill=0), ArenaB=+50.19pt(6/6正) · 12-01 跨档进 hard（替退役的 TK-FS4）：Arena B 6 粒全正 中位 +50.19pt vs TK-FS4 −3.40pt ‖ promote --dry --support=2 0 阻断 ‖ 90210/90211 seatKill=0 |
| 16 | **`TF-DEWASTE-A1`** | `hard` | `5ae4e33f2aedf2a0` | 0 | 0 | [`docs/artifacts/TF-DEWASTE-A1.bak`](artifacts/TF-DEWASTE-A1.bak) | v2.1.60 hard 替换 TF-DR：冻结编码器去废蓄+railgun#spend，Stage1 win51.92%/transfer30/bigT20/curse2(原9)/elec过32(原94)/Stage2 25技/seatKill0/ArenaB六seed均值+34.63pt(中位33.21pt) |
| 17 | **`TN-S5`** | `hard` | `4039c918f4cb171b` | 0 | 0 | [`docs/artifacts/TN-S5.bak`](artifacts/TN-S5.bak) | v2.1.49 补 P1: 低剂量重训+PG, Stage1 win42.83%/taunt37/jin21, selftest3绿, promote0阻断, seatKill0 |
| 18 | **`DG-PG2`** | `soft` | `56b5149bd92f2fb5` | 0 | 0 | [`docs/artifacts/DG-PG2.bak`](artifacts/DG-PG2.bak) | v2.1.52 soft 替换 FC-S1(0独享覆盖/arB-25.7): RD-PG 双目标微调热启动+全模式KL 1800g PG; selftest3 绿, Stage1 win=50.33%/union18/waste56.3%/dualGun17(117->93hits)/mirror4(35), promote 0 阻断, 90210/90211 seatKill=0, ArenaB=+6.83pt(5/6正) |
| 19 | **`L1B-S1200`** | `soft` | `1c5b2d627add3862` | 0 | 0 | [`docs/artifacts/L1B-S1200.bak`](artifacts/L1B-S1200.bak) |  |
| 20 | **`L1B-S600`** | `soft` | `910b82ecbc976e0f` | 0 | 0 | [`docs/artifacts/L1B-S600.bak`](artifacts/L1B-S600.bak) |  |
| 21 | **`LE-S2`** | `soft` | `f43d1e2551a4bd7a` | 0 | 0 | [`docs/artifacts/LE-S2.bak`](artifacts/LE-S2.bak) | v2.1.48 soft分担替换MX8-TN35-KL3: FS2-LE26+L1B环+岭基线PG, Stage1 41.25%/废珠27.92%(boom 296/299)/laserEye15/firestorm33, promote 0阻断, seatKill=0 |
| 22 | **`PG-CN-S1200`** | `soft` | `a4be887766a4eb3a` | 0 | 0 | [`docs/artifacts/PG-CN-S1200.bak`](artifacts/PG-CN-S1200.bak) | v2.1.40 soft fallout: PG-CN 1200局中间快照; v2.1.41: 作为额外 soft 成员保留，不再替换 AR-TK2; 5P long/multi与2P八seed池级正向; promote0阻断/seatKill0 |
| 23 | **`PH-PG3-S600`** | `soft` | `7c7babb2d78951b5` | 0 | 0 | [`docs/artifacts/PH-PG3-S600.bak`](artifacts/PH-PG3-S600.bak) | 陪练档自动成员 · v2.1.54 obs6替最后1枚obs5(MSB11) |
| 24 | **`PH-S2`** | `soft` | `1fe874c317e3cf6e` | 0 | 0 | [`docs/artifacts/PH-S2.bak`](artifacts/PH-S2.bak) | v2.1.48 soft分担替换MX8-R6B-KL: L1B-S1200+MX8(proto/holo/jinshield)+岭基线PG, Stage1 48.83%/废珠51.72%(15过期)/proto8/holo29/ring20, promote 0阻断, seatKill=0 |
| 25 | **`PUR-DR`** | `soft` | `7fd8b3c1d487dcdd` | 0 | 0 | [`docs/artifacts/PUR-DR.bak`](artifacts/PUR-DR.bak) | v2.1.28 soft全池净化补盲x摄魂x聚能环(DR-R3E底座+purify@0.40): ArenaB +26.66pt(6/6正,H=59.3), selftest3 6/6, promote 0阻断(G4 long 2.7%/multi 0%, G5 0%), Stage1 purify 6/120(41次,8格)/drain 19/120, seatKill=0, 2P 88.3%进soft |
| 26 | **`R-GD12`** | `soft` | `7e55abc3894ca3e2` | 0 | 0 | [`docs/artifacts/R-GD12.bak`](artifacts/R-GD12.bak) | GD6ATEACH+ringEcon@0.12(long,lr4e-4): hard带ring新强将, arenaB=+15.89pt, seatKill=0 ‖ 11-26 v2.1.32 已被 JN-DR/MN-DR/PUR-2P 上位替出 hard，下放平衡 2P/soft |
| 27 | **`RGMN-SOFT-A1`** | `soft` | `be6da7260872ccc4` | 0 | 0 | [`docs/artifacts/RGMN-SOFT-A1.bak`](artifacts/RGMN-SOFT-A1.bak) | v2.1.60 soft 替换 RG-MN：冻结编码器去废蓄+railgun#spend，Stage1 win49.75%/mine18/curse0/elec过86(原442)/multi场B4.00/珠经济闭环0.50/seatKill0/ArenaB六seed均值+24.81pt(中位20.86pt) |
| 28 | **`SOFT-RING-C3G25`** | `soft` | `8c7030eb03258b17` | 0 | 0 | [`docs/artifacts/SOFT-RING-C3G25.bak`](artifacts/SOFT-RING-C3G25.bak) | c3g+ring+天火闭环93%+2P替身rule14.35%/legacy36.0% |
| 29 | **`TA-S1`** | `soft` | `5437ad3d4eb90b07` | 0 | 0 | [`docs/artifacts/TA-S1.bak`](artifacts/TA-S1.bak) | 陪练档自动成员 · v2.1.54 低废tank+armor替AR-TK2；保留nov21-armor-tzt2d |
| 30 | **`TF2-DR`** | `soft` | `97430ee6cf744e0f` | 0 | 0 | [`docs/artifacts/TF2-DR.bak`](artifacts/TF2-DR.bak) | transfer2接续DR-R3E长程广度 |
| 31 | **`TF2-RD`** | `soft` | `ccc8268b8e386077` | 0 | 0 | [`docs/artifacts/TF2-RD.bak`](artifacts/TF2-RD.bak) | transfer2接续ROD-DR补齐rod+transfer |
| 32 | **`TK-FIELD-H2`** | `soft` | `ccfde311b6c183ae` | 0 | 0 | [`docs/artifacts/TK-FIELD-H2.bak`](artifacts/TK-FIELD-H2.bak) | v2.1.56 命名纠正（原 TK-PROTO-H2，权重不变）soft 替换 TK-PG：TK-PG2-A8 与 PROTO-X1 融合修复，tank19/armor5/废59.3%(基线69.2%)/场B multi0.48 long胜率96%/ArenaB均值+6.35pt/seatKill0 |
| 33 | **`TK-TAC-C16`** | `soft` | `fa939f1ff795146a` | 0 | 0 | [`docs/artifacts/TK-TAC-C16.bak`](artifacts/TK-TAC-C16.bak) | v2.1.58 soft 替换 nov21-armor-tzt2d：tank26/armor101，multi场B1.64/long农民100%，seatKill0，ArenaB六seed均值0.4888 vs 旧包−0.1590（+64.78pt） |
| 34 | **`TM-S5-a40`** | `soft` | `922277a50709854e` | 0 | 0 | [`docs/artifacts/TM-S5-a40.bak`](artifacts/TM-S5-a40.bak) | v2.1.49 补 P0: TM-S3/TM-S4 插值 a40, Stage1 win42.75%/miniT6(4+)/transfer20/jin48, selftest3绿, promote0阻断, seatKill0 |

> 本表由 `champion-map/data/page/pool-members.tsv` 于 11-30 夜班直接生成（备注列取池表 `note`，超 120 字截断）。核验：`node tools/audit-register-coverage.mjs` ⇒ 覆盖 / `wid` 对账 / 载荷唯一，当前**全绿**。

### 3.1 11-24 旧表快照（23 枚 · `hard 12 / soft 11`）—— 仅作谱系对照，**不是现役**

> 下表的 `FC-G1 / FS-G2 / RINGB11 / nov21-armor-tzt2d / RG-MN / MX8-R6C-KL` 等席位已在 v2.1.25–v2.1.60 陆续退役或被替；沿革见 [CHANGELOG.md](../CHANGELOG.md)，勿把本节当现状面读（AGENTS §14）。

| # | `id` | 分带 | `wid` | `invited` | `seatKill` | 产物路径 | 关键角色 / 备注 |
|---:|---|---|---|---:|---:|---|---|
| 1 | **`FC-G1`** | `hard` | `cd0d19ba78e411cf` | 1 | 0 | [`docs/artifacts/FC-G1.bak`](artifacts/FC-G1.bak) | **11-24 `hard` 天火闭环强将（特邀 `G5[long]=31%`）**：`RG-CN` 底 + 双路穿防 `@0.20` + 闭环 `@0.30`；`5P` 28.4%（#3/29）、`arenaB=-16.64pt`（配对胜 `RG-CN +1.02pt`）、Stage1 `loopRate=91.71%` / `takeRate=46.22%` / `emptyBoom=0` |
| 2 | `FS-G2` | `hard` | `892ba770d1dfca0b` | 0 | 0 | [`docs/artifacts/FS-G2.bak`](artifacts/FS-G2.bak) | `hard` 反只枪×天火低剂量载体（`arenaB=-3.48pt`、`promote` 0 阻断、`loopRate=88%`） |
| 3 | `HL-G1` | `hard` | `803f773db2e563f0` | 0 | 0 | [`docs/artifacts/HL-G1.bak`](artifacts/HL-G1.bak) | `hard` 全息套盾配合载体（`arenaB=-1.83pt`、40g `self=0/other=56`、`holo 35/120` 格） |
| 4 | `nov21-armor-tzt2d` | `hard` | `7819b2196ba23fca` | 0 | 0 | [`docs/artifacts/nov21-armor-tzt2d.bak`](artifacts/nov21-armor-tzt2d.bak) | `hard` 藤甲载体（全场 `27.2%`、`armor 5,228` 次） |
| 5 | `nov21-taunt-dsp0b` | `hard` | `db7883520de2e2fe` | 0 | 0 | [`docs/artifacts/nov21-taunt-dsp0b.bak`](artifacts/nov21-taunt-dsp0b.bak) | `hard` 挑衅补盲（`arenaB=+17.92pt`、`taunt 95/120` 格） |
| 6 | `nov22-ring3-gd6a18` | `hard` | `a64b53c90367221a` | 0 | 0 | [`docs/artifacts/nov22-ring3-gd6a18.bak`](artifacts/nov22-ring3-gd6a18.bak) | `hard` 环 3 连载体（`arenaB=+20.40pt`、`5P` 三连 30.1% / `8P` 27.2%） |
| 7 | `OBS6E9` | `hard` | `d2a64af418b85949` | 0 | 0 | `docs/artifacts/obs6-coldstart/OBS6E9.bak` | `hard` 强宽六轴全持代表（`arenaB=+14.02pt`、`curseOk=0`） |
| 8 | `R-GD12` | `hard` | `7e55abc3894ca3e2` | 0 | 0 | [`docs/artifacts/R-GD12.bak`](artifacts/R-GD12.bak) | `hard` 聚能环强将（`arenaB=+15.89pt`、`ring 28/120` 格） |
| 9 | `RG-CN` | `hard` | `6f926e8b926fa719` | 0 | 0 | [`docs/artifacts/RG-CN.bak`](artifacts/RG-CN.bak) | `hard` 过载炮×长程聚能环（`arenaB=-1.99pt`、`cannon` / `ring`） |
| 10 | `RG-MN` | `hard` | `7e4628cbec354183` | 0 | 0 | [`docs/artifacts/RG-MN.bak`](artifacts/RG-MN.bak) | `hard` 地雷×长程聚能环（`arenaB=+11.38pt`、`mine 44/120`、`curseOk=0`） |
| 11 | `RING-MINIT-CONT` | `hard` | `225404c8e4454cf0` | 1 | 2 | `docs/artifacts/obs6-coldstart/RING-MINIT-CONT.bak` | `hard` `ring` / `miniT` 载体（`arenaB=+2.30pt`） |
| 12 | **`TK-FS4`** | `hard` | `ac126b3320bd4ed5` | 0 | 0 | [`docs/artifacts/TK-FS4.bak`](artifacts/TK-FS4.bak) | **11-24 `hard` 双闭环×藤甲坦克火弱协同**：`FS-G2` 底 + `AR-TK2` `armor,tank@0.20` + `rareOnly=tank,curse,firestorm,railgun`；Stage1 **珠 `82.7%` + 天火 `79.8%`**、`armor=1545 / tank=156 / railgun=220`、`5P` `22.6%`（`long 27.1%` #3）、`arenaB=-3.40pt`、`promote` 0 阻断、`seatKill=0` |
| 13 | `AR-TK2` | `soft` | `b5d4cbc6af57bbdd` | 0 | 0 | [`docs/artifacts/AR-TK2.bak`](artifacts/AR-TK2.bak) | `soft` 藤甲×坦克协同载体（`arenaB=+10.36pt`） |
| 14 | **`FC-S1`** | `soft` | `9390478ce2e1ba00` | 0 | 0 | [`docs/artifacts/FC-S1.bak`](artifacts/FC-S1.bak) | **11-24 `soft` 过载炮×天火闭环（直接接替 `MX8-CN-M`）**：`5P` 17.8%、`arenaB=-25.67pt`、`promote` 0 阻断、`cannon 9/120`、Stage1 `loopRate=92.76%` / `takeRate=53.82%` / `emptyBoom=0` |
| 15 | `MSB11-R1S130778313` | `soft` | `970c77da80818f40` | 0 | 0 | `docs/artifacts/night-adapt/MSB11-R1S130778313.js` | `soft` `obs5` 反墙线保留成员（`curseOk=0`） |
| 16 | `MX6-GD-TF20` | `soft` | `bab64e2b297b1e68` | 1 | 0 | `docs/artifacts/obs6-coldstart/MX6-GD-TF20.bak` | `soft` `transfer` + `miniT` + `railgun` + `bigT` |
| 17 | `MX8-R6B-KL` | `soft` | `eb5f0460834e3974` | 1 | 1 | `docs/artifacts/obs6-coldstart/MX8-R6B-KL.bak` | `soft` `rod` + `mine` 载体 |
| 18 | `MX8-R6C-KL` | `soft` | `ece05168351625a9` | 1 | 0 | `docs/artifacts/obs6-coldstart/MX8-R6C-KL.bak` | `soft` `armor` + `rod` 载体 |
| 19 | `MX8-TN35-KL3` | `soft` | `137f584ec08418b2` | 1 | 0 | `docs/artifacts/obs6-coldstart/MX8-TN35-KL3.bak` | `soft` 最高用卡广度（20 技）与 `dualGun` / `taunt` / `drain` |
| 20 | `nov21-purify-dsp0` | `soft` | `b4a65ee4437584cf` | 0 | 0 | [`docs/artifacts/nov21-purify-dsp0.bak`](artifacts/nov21-purify-dsp0.bak) | `soft` 净化补盲（`arenaB=+14.04pt`、`curseOk=0`） |
| 21 | `nov21-rod-tzt2d-r10` | `soft` | `da2981d21406ca06` | 1 | 2 | [`docs/artifacts/nov21-rod-tzt2d-r10.bak`](artifacts/nov21-rod-tzt2d-r10.bak) | `soft` 避雷针覆盖首枚（待后续洁净低剂量替换） |
| 22 | `nov22-c3g-s300k` | `soft` | `39f605c3f8b9a62c` | 0 | 0 | [`docs/artifacts/nov22-c3g-s300k.bak`](artifacts/nov22-c3g-s300k.bak) | `soft` 天火闭环强节点（`arenaB=-27.55pt`、`loopRate=88%`） |
| 23 | `RINGB11` | `soft` | `764f0b92c696fc62` | 0 | 0 | `docs/artifacts/obs6-coldstart/RINGB11.bak` | `soft` 环线升级件（`curseOk=0`） |

> 当时（`2026-11-24 v2.1.24` 扩充 `TK-FS4` 后）的池状态：共 **`23` 枚 = `hard 12 ‖ soft 11`**，`mid` 空：  
> 1. **11-23 `v2.1.22` 先前退役 `13` 枚**：`EQ-S4-E9 / EQ-S4-GD6ATEACH / MN-G1 / MX3-GDEQ-GD / MX5-GD-T2STR / MX6-GD-TF15 / OBS6P9-S4000 / DEF-s16 / MX5-GD-LE40 / night2-E1-det-strong / nov22-c4c-t20 / RINGB9 / TZT2D`；  
> 2. **11-24 `v2.1.23` 新入 `2` 枚天火闭环包并再退 `5` 枚冗余未闭环包**：特邀 `FC-G1` 入 `hard`、`FC-S1` 入 `soft`，退役 `MX8-TN25-KL / MX1-GD-EQ / CN-G1 / MX8-CN-M / MX7-T2-R`；  
> 3. **11-24 午 `v2.1.24` 增补 `TK-FS4` 入 `hard`**：从 `FS-G2` 底座结合 `AR-TK2` 并于 `--rareOnly` 护住 `railgun`，同时实现珠闭环（`82.7%`）+ 天火闭环（`79.8%`）+ 藤甲火弱 `+1` 增益坦克/天火协同；`skill-report` 总出手口径 `hard 27/30 / soft 29/30 / 并集 29/30`（仅 `mirror` 未覆）。

---

## 四、剩余 380 枚缺失的可复现边界结论

1. **不可复现红线（`16` 枚：`fam=19` 14 枚 + `fam=20` 2 枚）**：
   - `KDO5-seed.bak` 由 `make-seed5.mjs` 调用未播种 `Math.random()` 生成，经 `KDO5C` → `MSB2×3` → `MSB4-R1S1928336850` → `K2-def-o5` (`23a782cb`) → `ADAPT-DEF-O5-s916` → `S916/S916R2B/MSB6..12/GD6b-TILT/MSB18` 全链盘上/隔离区/worktree/git 均零留存。**逐位复现数学上不可达，不再追查日志。**
2. **仅余的未闭环空间（`364` 枚：`fam=1..6` 早期 `v1.8` `server` 批次）**：
   - 上游统一根包 `champion-5p-v1.3.58.bak`（`e379c62ccd2648fa`）与 `slot-timeline.tsv` 全部 `16` 枚 `SLOT` 已在盘，且 `ring2-run` 回放管道已打通；
   - 两轮裸盲扫已证伪「仅靠阶梯推断对手池」的打法——后续若继续抢救，必须基于幸存者 `META` 与配方台账（`COMMAND-CHECKUP` / `session-records-2026-11-20`）逐批精配 `EPIRUS_*` 环境变量覆写再重放；夹在会话未提交编辑态中间的少数分支（如 `v7l2c` / `v7w3c` / `v7seat24`）则依赖按时间回放会话 `Write/Edit` 的会话树重构。

---

## 五、日常运维核验命令

```bash
node tools/map-audit.mjs          # 核对 registry / loss / alias / stale / orphan 完整账
node tools/pool-skill-report.mjs  # 复测现役池技能覆盖观察层与强度层
node tools/gate-all.mjs --auto    # 提交前门禁自检
```

