# `docs/artifacts/` —— 在册权重与耐久产物仓

> 这里**只放有主的正式权重与门禁/研究耐久件**。临时训练臂、Chrome 缓存、暂存投影表与纯中转链证据各有各的去处，不许往这里堆。

## 一、目录分层（什么该留在这里）

| 位置 | 内容 | git 状态 | 消费方 |
|---|---|---|---|
| 顶层 `*.bak` | `champion-map/data/registry.tsv` 在册权重（924 枚）+ 现役/历史门禁字面引用的对照 `.bak`（49 枚） | 已入库（`git add -f`） | 冠军池、谱系图、`np-test` 门禁 |
| 顶层 `*.bak.meta.json` | 上述在册/已入库 `.bak` 的训练超参伴随元数据（勿删：参数在 meta 里，`AGENTS.md §31`） | 部分入库、其余本地伴随 | 复盘、血缘核验、权重回溯 |
| `kept/` | 耐久对照账本（35 枚 + `MANIFEST.tsv`） | `.gitignore` 白名单放行 | `tools/keep-artifact.mjs --verify`、`D82`、`D191` |
| `obs6-coldstart/` | `obs6` 冷启/V3 谱系在册包（60 枚在册 + 2 枚入库） | 已入库 | `registry.tsv`、历史门禁 |
| `2p0-pool/` | 早期 `2.0` 池与对照组包（16 枚在册 + 10 枚入库） | 已入库 | `registry.tsv`、历史对照 |
| `night-adapt/` | `obs5` 适应线在册包与导出件 | 已入库 | `registry.tsv` |
| `eval-out/`、`e*-out/`（如 `e59/e66/e68/e70/e71/e73/e75/e77/e78/e85/e95/e100/e106/e116/e127/e234/e370/e502/e504/e507/e513/e514/e518/e521/e528/e539/e551/e608-out`） | 历史 `v1.8` 实验批次在册权重与 `e129-out/matrix.json` | 已入库 | `registry.tsv`、`D233`、`lineage.mjs` |
| `exam4-fixtures/` | 考卷固定夹具 | 已入库 | `exam-4n` 等考卷 |
| `e598-2p/` | `2P` 历史对照包（7 枚） | 已入库 | 历史复核 |
| `zcode-1113-deps/` | `tools/arena-eval.mjs` 依赖的 `bp-*` 真值表（2 份） | 已入库 | `tools/arena-eval.mjs` |
| `e149–e169*.mjs`、`human-behavior.json`、`promote-*.txt`（已入库） | 历史测量仪器脚本（被 `probe-instruments` 门禁读取）与入池体检留痕 | 已入库 | `tools/gates/probe-instruments.mjs` |

> **不要放进这里的东西**：
> - **纯中转链证据（不进图、只用于串通 `hotstartFrom`/`fusedFrom`/`soup.sources` 多跳链路）** → 写入轻量台账 `champion-map/data/chain-meta.tsv`（原 [`champion-map/chain-evidence/`](../../champion-map/chain-evidence/README.md) 的 200 枚 `.bak` 已于 2027-01-02 转为 `251.1 KB` TSV 并冷备仓外）。
> - **训练中间臂 / 扫描日志 / 临时融合包** → `scratch/`（已 `.gitignore`）。
> - **无头浏览器临时 profile** → 系统临时目录（`champion-map/shot.mjs` 已于 2027-01-02 改为 `os.tmpdir()` 并退出自动回收，不再写入 `e337-out/`）。
> - **地图暂存输出** → `champion-map/staging/`（用完后可按 `AGENTS.md §24` 迁入仓外隔离目录）。

## 二、清理规则（`AGENTS.md §24`）

1. **禁止直接物理删除**（`rmSync` / `Remove-Item`）。一切清理必须保留原相对路径，整体挪到仓外隔离目录：`D:\code\Epirus-Web-artifacts-quarantine\cleanup-<日期>\`，并附 `MANIFEST.tsv`。
2. 清理前必须同时对账四张名单：`champion-map/data/registry.tsv`、`git ls-files`、`docs/artifacts/kept/MANIFEST.tsv`、以及多跳 `hotstartFrom`/`fusedFrom`/`soup.sources` 链证据。
3. **2027-01-02 整理留痕**：`e337-out/`（24 份陈年 Chrome 缓存，901.98 MB）、未跟踪非在册 `.bak`（90 份，含 3 份已先拷入 `champion-map/chain-evidence/` 的链证据）及伴随 `.meta.json`（67 份）、`e1220-out/`/`e3xx-out/`/`battle-out/` 及 `e1221-out/` 未跟踪件（54 份）已迁至 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2027-01-02\`；`docs/artifacts/kept/`（35 枚）校验全过，全部在册文件零丢失。
