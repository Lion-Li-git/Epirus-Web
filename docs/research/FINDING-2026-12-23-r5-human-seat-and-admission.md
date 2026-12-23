# FINDING · 2026-12-23 晚：Z0→R5 人席修复与 CMB15+R5 两换入池

## 终局（12-23 22:30）
- 用户裁定（21:48）：加新包后旧包相对 seatKill 变差属进步代价，不能因此否决。
- 最终池 28 枚 hard14/soft14：退 `V3-LEW64-KIT`、`V3-COMBO5K-M`；进 `V3-CMB15`、`V3-Z0-P38R5`（soft）；`V3-Q1221-M2C` hard→soft。
- 最终 canonical：fp `7da4f9a6`，poolSig `db71223b05fa`；`V3-Q1221-W2`(soft)=1、`V3-D1221-MX8`(hard)=1 已获用户授权，记录为 invited=1 的旧成员相对回归例外；`V3-CMB15`、`V3-Z0-P38R5` 自身 seatKill=0。
- `check-canonical-seat` 通过；`pool-add --audit` members28、hard14/soft14、bad=[]、seatKilledAuto=0。
- 新 fixture `fx-pool1223b`，real-opponents=`V3-CMB15,V3-CMBS,V3-D1221-CMN2,V3-D1221-CS-DG,V3-D1221-EFF3`；全池Stage1 28/28 fail0；最终pool-2p-dist 20格×28 poolSig=db71223b05fa。

## R5 路线与指标
- M seatKill2（multi攒钱+反弹(会玩) 23.1/30.6；long全程刷反弹29.0/21.5）且旧Z0-P38-ZPEN同病。
- R1（旧Z0-RSH3配方）seatKill1/arenaB6.21；R2 seatKill1/arena11.94；R3 seatKill0/arena−1.93；R4 seatKill0/arena−9.02；R5 seatKill0/arena11.47、spread47.73。
- **R5** = R3 用回M默认训练384局（seed20261964, workers3, lr.0003, anchor.04, payoff0）：Stage1 union19、win56.18%、有效票4 `proto,holo,laserEye,snipe`、laser use3063/damage308/rate51.1/cov65。完整promote --dry exit0，2P80均98.94/最差83.75 PASS。
- 路线：Z0-P38-ZPEN低剂量迁移→L(192局)→M(384局)→R2→R3→R5；registry父边：L→Z0-P38-ZPEN、M→L、R5→M（中间R2/R3未入图）。
- 替换 M 后 R5 的 seatKill=0；M2C 已不是 hard。最终分带无法自行清零W2/MX8，用户授权接受相对回归。

## 可复用工具修复
- `champion-map/pipeline/measure-point.mjs` 入口加入幂等guard：registry同ID同wid且measure-<ID> batch齐 → exit0不写表；半边/异wid → 立刻exit2、不测量不写表；`--no-add`不受影响。此前measure-point跑完整8分钟到add-point才撞 `batch 已存在`。

## 证据
- `scratch/z0-v3-migrate/` 对局读数/脚本/日志；`scratch/z0-v3-migrate/rejected-final/` 是之前M版被拒canonical（未丢）。
- 权重：docs/artifacts/V3-Z0-P38{R1..R5}.bak 与 meta、V3-CMB15.bak；最终R5/CMB15已git add。
