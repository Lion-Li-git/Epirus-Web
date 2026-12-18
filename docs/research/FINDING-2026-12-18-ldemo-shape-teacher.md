# FINDING — 2026-12-18 Ldemo/T8 按桌形教师混合：可过 G4/G5，但 JSD 与技能闭环互相牵制

> 基线：v2.3.24（3P 普通档已关脚本席）之后的训练探索；只落 `scratch/arms/`，未改池/权重/规则。
> 先核对：`TAR9W64-FIX` / `COMBO5K-MULTI-PPO` 的弱格已在 12-17 夜跑过定向摆桌 + 剂量 10 余臂（见 `OVERNIGHT-2026-12-16-diversity.md` §三十三/三十四），本班没有重复。

## 目标

尝试用 supfit-gd 的按桌形教师（像 T8-2PTCH 那样）把 T8 的高效清防行为注入 `LDMS-G5B-s11`（2P 98.25/78.75、JSD 0.1217，但 `G4/G5[long]` 纯防御清场失败、reflect ~10%），同时保住 Ldemo 线的 2P 和多样性。

## 臂与结果

| 臂 | 做法 | 2P 80g 均/最差 | Stage-1 | JSD（最近邻） | promote --dry |
|---|---|---|---:|---|---|
| `LDM-T8LONG-s13` | v7 Ldemo 主教师 + T8-s114 teacher2（`teacher2Shapes=5:long`，frac .9），seed 13 | 70.56% / 0% ❌ | 12/30，均胜 28.6% | 0.0523（T8-2P-G5B-s7） | 未跑（2P 已败） |
| **`LDM-T8LONG2-s13`** | 底座 `LDMS-G5B-s11`，`shapeTeachers=5:long=T8-2P-G5B-s7@0.75+base@0.25`，其余形状主教师=base；arenaShapes `2:multi@2,2:long@2,3:multi@1,5:multi@2,5:long@4` | **98.63% / 76.25% ✅** | 13/30，均胜 52.5% | 0.0459（T8）/0.0481（P3）低于池中位 0.0589 | **exit 0**：G4/G5 全过（G4[long] 48.7%/60、G5[long] 14%/25、G5[multi] 22%/25）；珠闭环 21.2%、charge 1126 次但闭环 6.2%、场B 0.21（非阻断） |
| `LDM-T8LONG3-s13` | 同底座；`5:long=T8@0.50+base@0.50`；arenaShapes 5:long 权重 4→3，增加 2P/3P | 94.44% / 50.0%（仅 `beadburst` 50% ❌） | 12/30，均胜 51.9%；charge 168(83.3%)、railgun 84(94.0%)、snipe 334(94.6%) | **0.0979**（T8） | 未跑（2P 一格未过） |
| `LDM-T8LONG3TCH-s13` | 在 LONG3 上按 T8-2PTCH 方式用 `2:multi/2:long=P3@0.75+base@0.25` 修 2P | 81.69% / 10.0% ❌ | 13/30，均胜 48.4% | 0.0510（T8） | 未跑 |
| `LDM-T8LONG3P-s13` | 在 LONG3 上用 `beadburst` 加权 2P PPO 微调 1200g、lr 6e-5 | **98.28% / 83.75% ✅** | 12/30，均胜 48.3%；珠闭环 52.9% | **0.0925**（T8） | **rc=6**：G4/G5 long+multi 全败（G4[long] 90.7%、G5[long] 89%、G4[multi] 96.3%、G5[multi] 94%） |
| `LDM-T8LONG3-s11` | 同 LONG3 配方，seed 11 | 97.06% / 67.5% ✅ | 14/30，均胜 48.3%；charge 1013 次闭环 10.7% | 0.0363（T8）/0.0466（P3） | **rc=6**：G4/G5 long+multi 全败（G4[long] 91.7%、G5[long] 90%、G4[multi] 81%、G5[multi] 75%） |

## 结论

1. **按桌形注入 2.0 教师是有效的机制**：`LDM-T8LONG2-s13` 证明只在 `5:long` 混入 `T8-2P-G5B-s7@0.75` 就能把纯防御长局清场修到 G4/G5 全过，同时 2P 保持 98.63/76.25，promote --dry exit 0。
2. **但 0.75 权重把风格拉向 T8/P3**：最近邻 JSD 0.0459/0.0481，低于池中位 0.0589；且 `charge` 出手多但闭环仅 6.2%、珠闭环 21.2%，`reflect` 仍 10.7%，不是“低反高效”好代表。
3. **降权到 0.50 保住多样性却失去稳定性**：`LONG3-s13` JSD 0.0979、charge 83.3%、railgun 94%，但 2P 仅 `beadburst` 50% 卡线；用 PPO 只修 `beadburst` 能把 2P 拉到 98.28/83.75，却把 G4/G5 long+multi 全部打穿（PPO 学 2P 和 G 门在这条线上互斥）；seed 11 也同样 G4/G5 全败。P3 教师混 2P 则直接把 2P 拉到 81.69/10。
4. **没有候选入池/入图/改产品**；臂产物留在 `scratch/arms/`，候选 skill-report 原文件移入 quarantine。下一手若继续这条线，需要把“2P 修格”和“G 门清防保持”分成不同目标约束（例如只在 2P 修格后用 5:long 形状教师回补而不是纯 PPO），或换非 P3 的 2P 教师，不能再凭单参数叠跑。
5. **G 回补臂 `LDM-G5FIX-s13`（LONG3P → `5:long` T8@0.75 回补，无 PPO）仍失败**：2P 90.44%/最差 0%（`defreflectgun 0.0%`），Stage-1 13/30 均胜 48.75%，JSD 掉到 0.0268（T8，近重复档边缘）；说明在 LONG3P 上再叠 0.75 `5:long` 教师会把 2P 的 `defreflectgun` 压死并进一步收敛到 T8。该形状教师/PPO 逐段叠跑路线到此为止。