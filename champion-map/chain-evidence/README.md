# `champion-map/chain-evidence/` —— 非图节点链证据（已轻量化迁入 `chain-meta.tsv`）

> **现行机制（2027-01-02 起）**：原存放于本目录的 **200 枚纯中转 `.bak` + 27 份 `.bak.meta.json`（`70.91 MB`）已全部转为轻量台账 [`champion-map/data/chain-meta.tsv`](../data/chain-meta.tsv)（`200` 行、`251.1 KB`，缩减约 `289×`）**；原完整权重 `.bak` 已保留相对路径冷备至仓外 `D:\code\Epirus-Web-artifacts-quarantine\cleanup-2027-01-02-chain-evidence\`。

## 为什么改用 `chain-meta.tsv`？

- 多跳血缘回溯与审计只需 `wid`、`hotstartFrom`、`fusedFrom`、`soup.sources` 与训练 `META` 超参，不需把 99% 都是浮点权重数组的完整 `.bak` 塞进 git；
- 复用 [`archived-pack-meta.tsv`](../data/archived-pack-meta.tsv) 的同款轻量台账模式，天然支持 DAG 去重且不改动任何在册 `.bak` 文件字节。

## 谁读取它？

- [`champion-map/pipeline/add-point.mjs`](../pipeline/add-point.mjs)：优先读 `data/chain-meta.tsv`，同时兼容扫本目录临时 `.bak`。
- [`tools/pipeline-audit.mjs`](../../tools/pipeline-audit.mjs)：同上，以 `chain-meta.tsv` 填充 `DISK_WIDS` / `WID_PARENT` / `WID_NEXT`。

## 后续新增纯中转时怎么做？

- 只需把新中转包的 `pack_id / wid / ts / hotstart_from / fused_from / soup_sources / source_file / meta_json` 追加进 `champion-map/data/chain-meta.tsv` 即可，**不必再把整份 `.bak` `git add -f` 进本目录**（原 `.bak` 可放 `scratch/` 或仓外冷备）。
