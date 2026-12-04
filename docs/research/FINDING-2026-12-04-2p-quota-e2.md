# FINDING 2026-12-04 · 2P 配额 E2（从扩容 JN-DR 起，接受候选）

## 装配

- E1（EQ-S4-E9 / hid2=24）拒绝后，改从 **JN-DR** 起：先 `widen-pack` 到 `scratch/arms/JN-DR-w64.bak`
  （19681 参数，hid2=64，最大 logit 差 0），再用同一 2P 配额训练。
- 唯一变量仍是 `--arenaShapes=2:multi@3,2:multi4,2:long,3:multi,3:multi4,3:long,5:multi,5:multi4,5:long,8:multi,10:multi`；
  其余 `--games=6000 --workers=8 --seed=1205`，输出 `scratch/arms/2PQUOTA-E2-JN-w64.bak`（v92 / hid2=64 / 19681）。
- 耗时 83.7s（71.7 g/s）。

## 2P 考卷（同一 20 基准）

| 局数 | 平均 | 最差 | 过门 |
|---:|---:|---:|---|
| 40 | 96.63% | 55.00%（beadburst） | 是 |
| 100 | 96.95% | 57.00%（beadburst） | 是 |

全部 20 基准 >50%，`reflectmix`/`defreflectgun`/`guardgun` 均 100%。beadburst 是尾部，40 局 55%、100 局 57%，
余量不大但稳定过线。

## 2P 替身阶梯（8 seed × 1000 局/档，单包）

| 档 | 人类替身夺冠 |
|---|---:|
| hard | 1.1 / 1.2 / 1.2 / 1.2 / 1.3 / 1.4 / 1.5% |
| regular | 19.8 / 21.1 / 21.7 / 21.8 / 22.0 / 22.2 / 22.3 / 22.8% |
| simple | 37.8 / 37.8 / 38.4 / 38.4 / 40.1 / 40.2 / 40.6 / 42.8% |

正常序（hard < regular < simple），hard 极强。

## 5P 不回退

- E2：40 局 1st=59.8%，100 局 1st=59.5%。
- 母本 JN-DR：40 局 1st=56.7%。

40/100 局不足以证明 5P 改进，但没有看到回退。

## 判定

**E2 接受为 2P 候选**，但还不是池包：
1. 2P 考卷 20/20 过、2P 阶梯正常序且强、5P 未见回退；
2. E1→E2 的差异同时换了 **底座** 与 **宽度**（24→64），不能把功劳全归给配额；
   但“2P 专科底座 + 扩容 + 2P 配额”这条组合至少走通了；
3. 下一步按 `AGENTS §20`：`promote --dry` → `measure-point --bake` → `pool-add` → `gate-all --auto`，
   同时看 5P skill coverage 是否补位；入池前不写产品。


## promote --dry（2026-12-04，已跑）

- `node tools/promote-champion.mjs scratch/arms/2PQUOTA-E2-JN-w64.bak --dry --exam-games=40`：**exit 0**，未写任何文件。
- 5P 3血考卷 1st=59.8%；五道地板全过（座位 8.1pt、G(multi) 3.76、G(long) 6.32、墙 14.65/局、场A 28.5%、场B 清场 0.99/局）。
- G4/G5 候选自己全过；G5 带档 long 防席夺冠 1%、multi 0%；反制者期望损失 long mean 0.6%、multi 0.0%。
- 记录项：珠经济未闭环（花珠率 0%）、天火引爆 0、白防 84.7%；这些只记录不阻断。

E2 现在是**通过 promote dry 的 5P/3P 候选**，同时 2P 考卷 20/20 过；下一步才是 1 换 1 入池决策。


## Stage 1 技能覆盖与 1 换 1

- E2 Stage 1：union **17/30**，自对局 13；JN-DR：union 17，自对局 16。
- E2 相对 JN-DR：`reflect` 88→95、`ring` 28→39、`drain` 13→17、`bigT` 21→27、`sword` 81→87；
  但 `guard` 49→36、`taunt` **没有**（JN-DR 自对局有）、`miniT` 2→1、`shift` 2→1。
- 因此 **E2 不是 JN-DR 的严格升级**：直接替 JN-DR 会丢掉 taunt/guard 覆盖；E2 也没有补上池子的稀有技能缺口。
- 1 换 1 结论：不建议替 JN-DR；替其他 hard 位同样要先核该位独占技能（TMW 的 taunt/chain、TAR9 的 armor/tank 等），
  目前没有“E2 明显更优且不丢覆盖”的干净位。

## 建议

- E2 定位为 **2P 专科候选**，不进 5P 池；2P 侧可用 4 枚全过者做专用带/过滤器：
  `JN-DR`、`PROTW64-H2-SOFT`、`LEW64-SOFT-KIT`、`2PQUOTA-E2-JN-w64`。
- 5P 池保持现 36 枚不动；若一定要把 E2 塞进 5P，需要先给它补回 `taunt`（或替换一个非 taunt 位并做覆盖审计）。

## 与 E1 的对照

- E1 起点 EQ-S4-E9：2P 考卷 90.13/min2.5，reflectmix 仅 2.5%；配额训练后 reflectmix 修好但 guardgun/beadburst 坏，
  2P 替身阶梯序反转。
- E2 起点 JN-DR：2P 考卷 99.25/min90，本身就是 2P 专科；配额+扩容后仍全过，2P 替身更强。
- 结论：**底座选错 + 未扩容**是 E1 失败的主因；不是“配额一定没用”。
