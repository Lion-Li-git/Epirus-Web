# pipeline/ — 统一地图数据管线（2026-12-19）

- `build-unified.mjs`：唯一活跃的页面数据生成器。读 `champion-map/data` 的源表（registry/readings/features/projections/feasibility/page 池与槽位），更新 `data/unified.tsv`。
- `champion-map/rebuild-map.mjs`：唯一入口，自动执行 build-unified → viewer → shot 自检。
- 旧 `build-view.mjs` / `rebuild-version-projections.mjs` / `attach-exam-stamp.mjs` / `display.tsv` 管线不再被 map 入口调用；其产物在 `champion-map/archive/2026-12-19-legacy-data/`。
- 新点/新读数只需更新源表（readings/features/projections/feasibility/page），再次运行 `rebuild-map` 即可自动刷新页面，不要手改 `unified.tsv` 或 `index.html`。
