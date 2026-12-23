# FINDING · 2026-12-23：V3-CMB15 入池全链尝试 → canonical 人席复核抓出 W2 seatKill 回归，已整树回滚

> 起点 `ca706745`（池28 hard15/soft13，fx-pool1223a）。用户「那你继续就是了」后走完 measure-point→seat-canonical→pool-add→2P dist→Stage1重扫，但**最终 `check-canonical-seat` 红：V3-Q1221-W2 seatKill 表=0 canonical=1**。已用 `git reset --hard backup/pre-cmb15-add` 回滚，**当前池仍28**。

## 1. 尝试走完的链（每步都留日志）
- `measure-point.mjs --pack=docs/artifacts/V3-CMB15.bak --id=V3-CMB15 --ver=2.0 --fam=24 --audit --bake` → exit0，`audit: pass —`，readings 32 条，add-point 入图并 rebuild-map 105 PASS；自动谱系走到图上的最近祖先 V3-CMB9。
- 因新增 soft 导致 `real-opponents` 变（soft[:1]: COMBO5K-M→CMB15），fixtureKey 按规矩 `fx-pool1223a→fx-pool1223b`，全池 `--stage=1 --all-pool --jobs=8` 重扫 **29/29 fail=0**；Stage2 CMB15 22技已重跑；skill-report bake missing0 stage2Missing0。
- 用含 CMB15 的临时29枚名册跑 `pool-seat-canonical --force --jobs=6`（约15分钟），新两批表 fp7da4f9a6 poolSig c52a1b129e86。
- `pool-add --id=V3-CMB15 --tier=soft --pack=...`：dry全过（上槽体检 pass、seatKill0、2P 96.78/66.25 PASS、Arena floor B=31.1983）。补 arena floor 行（6粒）后可正式入池；pool-add 成功写 29 枚。
- `pool-2p-dist --jobs=8` 已重算（poolSig c52a1b129e86，20格×29枚）；`pool-add --audit` 还给 `{members:29,tiers:{hard:15,soft:14},bad:[]}`。

## 2. 真正的堵点
`node tools/check-canonical-seat.mjs`：
```
⛔ V3-Q1221-W2 seatKill 表=0 canonical=1 ids=V3-Q1221-W2
```
- 用同一批新 seat 表模拟分档（只改 widBands 里 CMB15 的 tier）：soft→W2 kill=1；hard→`V3-D1221-MX8` kill=1。即**净加 CMB15 到当前28枚池，无论软/硬都会顶出1个新的 seatKill=1**，不是可接受健康池状态。
- `pool-add --audit` 当时仍 bad=[]（它不重算 canonical seatKill）；必须有 `check-canonical-seat` 这一步作为终检，不能只看 audit。
- 这不是行为接近问题（CMB15↔CMBS JSD=.1166 比中位.0797远，不近重复）；是**人席/带内座次耦合**：新成员进了 soft 带，改动了 W2 的参照带分布。

## 3. 已做的回滚与后续
- 回滚分支 `backup/pre-cmb15-add`＝`ca706745`；`git reset --hard backup/pre-cmb15-add`；候选权重/meta 从临时备份放回 `docs/artifacts/V3-CMB15.bak(.meta.json)`（gitignored，未丢）。池表恢复28枚 hard15/soft13，`pool-add --audit bad=[]`，`check-canonical-seat` 恢复通过。
- 证据 `docs/research/evidence-2026-12-23-cmb15-pool-attempt/`（meta、新夹具V3-CMB15 report、measure-point/seat-canonical/pool-add/pool-2p-dist/Stage1日志）。最终工作树只保留 Gemini 的 untracked analysis，不碰。
- **下一步建议**：不要再从当前28池净加 CMB15；若要用它，应走1换1替换并先用新seat raw表算带内 seatKill（候选替掉谁，W2/MX8仍≤0）。替代候选或替换槽位未定；在 seat 回归不消除前不开新训练。
