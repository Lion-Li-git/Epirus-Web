# 全图谱冠军包盘存总表（Champion Map Pack Inventory）

> 统计基准：以 [`champion-map/data/registry.tsv`](../champion-map/data/registry.tsv) 与 [`champion-map/data/page/pool-members.tsv`](../champion-map/data/page/pool-members.tsv) 为唯一真源，于 `2027-01-02`（`v2.5.0 / epirus333`，规则指纹 `b7b58b41`）实盘核验。  
> 目录指南：[`docs/artifacts/README.md`](artifacts/README.md) ‖ [`champion-map/chain-evidence/README.md`](../champion-map/chain-evidence/README.md) ‖ [`docs/POOL-CONTRACT.md`](POOL-CONTRACT.md) ‖ [`docs/TRAINING-RUN-LOG.md`](TRAINING-RUN-LOG.md)

---

## 一、全局盘存总览

| 口径 | 数量 | 说明 |
|---|---:|---|
| **图谱在册总数** | **1,301** | `v1.8` 早期线 **703** 枚 + `2.0` 线 **598** 枚（含现役池、关键父链与代表性失败样本） |
| **`active`（在盘可用）** | **1,277** | 全部已入 git 跟踪（`docs/artifacts/` 在册文件 0 缺失、0 未跟踪） |
| **`archived`（历史失权仅作谱系参考）** | **24** | 含 `fam=5` 7 枚 + `fam=12` 17 枚（`meta` 存 `archived-pack-meta.tsv`，`pipeline-audit` 已豁免） |
| **现役产品冠军池** | **24** | **`hard 12 / soft 12`**，**24/24 全员在盘、零特批（`invited=0`）、入池 `seatKill=0`**，`fx-pool0102a` **`60/60` 满覆盖** |
| **非图纯中转链证据** | **200** | [`champion-map/data/chain-meta.tsv`](../champion-map/data/chain-meta.tsv)（`251.1 KB`；原 `70.91 MB` 权重 `.bak` 已冷备仓外，见 [`chain-evidence/README.md`](../champion-map/chain-evidence/README.md)） |

---

## 二、25 个谱系家族分布（`fam=0–24`）

| `fam` | 标签 | 在册 | 在盘 | `archived`/缺失 |
|---:|---|---:|---:|---:|
| 0 | 旧槽位冠军（viewer 合成行） | 16 | 16 | 0 |
| 1 | 珠价/代数步进 B2（09-12→16） | 24 | 24 | 0 |
| 2 | 历史配方步进 A（09-12→13） | 46 | 46 | 0 |
| 3 | 对手池步进 B1（09-13→15） | 84 | 84 | 0 |
| 4 | 对手池/多样性步进 C1+C2（09-16→19） | 247 | 247 | 0 |
| 5 | 对手池/珠价步进 C3（09-19→21） | 86 | 79 | 7 |
| 6 | 现代基线与对照 g400–1200（09-25→10-17） | 124 | 124 | 0 |
| 7 | 融合与续训（10-08） | 6 | 6 | 0 |
| 8 | env/guardSpam/激光眼·v7（10-08→11-03） | 70 | 70 | 0 |
| 9 | 蒸馏根 L5/CB/D + gen3（11-01→05） | 50 | 50 | 0 |
| 10 | KD 蒸馏链（v7 教师全模型） | 9 | 9 | 0 |
| 11 | GA 强化·行为课程（obs3b 11-07→09） | 18 | 18 | 0 |
| 12 | 2.0 obs5 课程/蒸馏链（11-09→12） | 27 | 10 | 17 |
| 13 | obs6 冷启/V3·EQ（11-14→18） | 43 | 43 | 0 |
| 14 | obs6.5 蒸馏·MX/协同/R3E（11-16→26） | 68 | 68 | 0 |
| 15 | 2.0 obs6.5 PG 珠闭环载体线（11-26→） | 33 | 33 | 0 |
| 16 | Clipped PPO 产线（12-01→06） | 42 | 42 | 0 |
| 17 | PFSP/齐刷与多技补全（12-06→08） | 43 | 43 | 0 |
| 18 | 2.0 obs6 零先验冷启（12-10→25） | 30 | 30 | 0 |
| 19 | PPO·位次/零威胁纠偏（12-13→23） | 24 | 24 | 0 |
| 20 | PPO·技能提效与2P多风格（12-14→21） | 46 | 46 | 0 |
| 21 | PPO-base·续训与融合（12-24） | 21 | 21 | 0 |
| 22 | PPO-v2·正则续训与解禁（12-25） | 120 | 120 | 0 |
| 23 | v7跨线软蒸馏·特权Critic长折扣PPO-v2（12-26） | 11 | 11 | 0 |
| 24 | 窗口掩码蒸馏·高熵轻锚二段 PPO（01-01） | 13 | 13 | 0 |
| **合计** | `fam=0–24` | **1,301** | **1,277** | **24** |

---

## 三、现役产品冠军池（24 枚 · `hard 12 / soft 12` · `v2.5.0`）

> 真源：[`champion-map/data/page/pool-members.tsv`](../champion-map/data/page/pool-members.tsv)（`poolSig=5c302c0821f6`，`fx-pool0102a` **`OK 60/60`**，`invited=0`，`seatKill=0`）。  
> 5 枚钉定夹具锚：`TN-HW6`、`MN-MP3B`、`V3-CMBS`、`V3-D1221-CMN2`、`AP4V-80`。

| # | `id` | 分带 | `wid` | 产物路径 |
|---:|---|---|---|---|
| 1 | `AD1-PM-55` | `hard` | `be67325eb48b0051` | [`docs/artifacts/AD1-PM-55.bak`](artifacts/AD1-PM-55.bak) |
| 2 | `BT-AR15-S30` | `hard` | `65b86cef5c0c71ee` | [`docs/artifacts/BT-AR15-S30.bak`](artifacts/BT-AR15-S30.bak) |
| 3 | `CSDG-H1` | `hard` | `5a1cc4becfcc7c01` | [`docs/artifacts/CSDG-H1.bak`](artifacts/CSDG-H1.bak) |
| 4 | `DK2P-B` | `hard` | `cdfa32b05591c836` | [`docs/artifacts/DK2P-B.bak`](artifacts/DK2P-B.bak) |
| 5 | `DP-P3` | `hard` | `61dbd508a2093402` | [`docs/artifacts/DP-P3.bak`](artifacts/DP-P3.bak) |
| 6 | `ECO-F15-P4` | `hard` | `93c56388990f2dac` | [`docs/artifacts/ECO-F15-P4.bak`](artifacts/ECO-F15-P4.bak) |
| 7 | `FS-TR-BT3` | `hard` | `6be09cf5caf3e6de` | [`docs/artifacts/FS-TR-BT3.bak`](artifacts/FS-TR-BT3.bak) |
| 8 | `HF-MTQ4` | `hard` | `8c2eb1733faa5bb0` | [`docs/artifacts/HF-MTQ4.bak`](artifacts/HF-MTQ4.bak) |
| 9 | `MN-MP3B` | `hard` | `e799ead33436fbe5` | [`docs/artifacts/MN-MP3B.bak`](artifacts/MN-MP3B.bak) |
| 10 | `SW-HP12-P1` | `hard` | `5c854ece38c04338` | [`docs/artifacts/SW-HP12-P1.bak`](artifacts/SW-HP12-P1.bak) |
| 11 | `TN-HW6` | `hard` | `050b6ed072d02b54` | [`docs/artifacts/TN-HW6.bak`](artifacts/TN-HW6.bak) |
| 12 | `V3-CMBS` | `hard` | `97d88f65da77b1ac` | [`docs/artifacts/V3-CMBS.bak`](artifacts/V3-CMBS.bak) |
| 13 | `AP4V-80` | `soft` | `9f4e85f50554bc63` | [`docs/artifacts/AP4V-80.bak`](artifacts/AP4V-80.bak) |
| 14 | `ARM-BEAM-V4` | `soft` | `ff32f4810ffdc778` | [`docs/artifacts/ARM-BEAM-V4.bak`](artifacts/ARM-BEAM-V4.bak) |
| 15 | `ARM-Z0P38-V8` | `soft` | `1ab701f726557bbe` | [`docs/artifacts/ARM-Z0P38-V8.bak`](artifacts/ARM-Z0P38-V8.bak) |
| 16 | `EH-F65` | `soft` | `450215dc6e212c88` | [`docs/artifacts/EH-F65.bak`](artifacts/EH-F65.bak) |
| 17 | `EL24-50` | `soft` | `dce675f1c920aaa3` | [`docs/artifacts/EL24-50.bak`](artifacts/EL24-50.bak) |
| 18 | `FS-CS7-MT2` | `soft` | `42376fcc65a07709` | [`docs/artifacts/FS-CS7-MT2.bak`](artifacts/FS-CS7-MT2.bak) |
| 19 | `M4U-55` | `soft` | `a99ae99978c36a2b` | [`docs/artifacts/M4U-55.bak`](artifacts/M4U-55.bak) |
| 20 | `MR-HL-R1` | `soft` | `9fd39fa59c1a9389` | [`docs/artifacts/MR-HL-R1.bak`](artifacts/MR-HL-R1.bak) |
| 21 | `MT-CM6-BT1` | `soft` | `c187b6096805d71f` | [`docs/artifacts/MT-CM6-BT1.bak`](artifacts/MT-CM6-BT1.bak) |
| 22 | `PU-LEW-CR17` | `soft` | `4a56c8ff9d49f6e9` | [`docs/artifacts/PU-LEW-CR17.bak`](artifacts/PU-LEW-CR17.bak) |
| 23 | `V3-CMB15` | `soft` | `e801e0e69bde9327` | [`docs/artifacts/V3-CMB15.bak`](artifacts/V3-CMB15.bak) |
| 24 | `V3-D1221-CMN2` | `soft` | `eeff64fe75ac1cf8` | [`docs/artifacts/V3-D1221-CMN2.bak`](artifacts/V3-D1221-CMN2.bak) |

> 详细换池备注与各技能读数以 [`pool-members.tsv`](../champion-map/data/page/pool-members.tsv) 和 [`champion-map/skill-report.html`](../champion-map/skill-report.html) 为准；历史快照与退役记录见 [`CHANGELOG.md`](../CHANGELOG.md) 与 `docs/research/`。

---

## 四、日常运维核验命令

```bash
node tools/audit-register-coverage.mjs   # 核对池成员在册覆盖、wid 对账与载荷唯一
node tools/keep-artifact.mjs --verify    # 核对 docs/artifacts/kept/ 耐久账本
node tools/pool-skill-coverage.mjs       # 核对现役池 60 格技能覆盖
node tools/pool-add.mjs --audit          # 核对池成员体检 / 人席 / 签名状态
node tools/pipeline-audit.mjs --id=<ID>  # 单包端到端血缘与入册自检
```
