# P8 · Dossier coverage and missing-data annotations

**Codex transcript · 未公开、不可核实**

On 2026-12-02 (UTC+08), PR #30 merged as `11d34ec`. It expanded the dossier with Q19 scoring metadata, Q20 heatmap coverage from the generated historical board, Q21 stories from the sealed snapshot, eligibility exclusions, board cutoffs and per-slug missing fields labeled 未分类/缺失. [PR #30](https://github.com/fudavid983-collab/token-radar/pull/30) · [Implementation](https://github.com/fudavid983-collab/token-radar/commit/d3924ef)

The PR reports successful Node 22 checkout and sealed generation, score recomputation across 150 rows, field parity for all 20 detailed entries, and checks for 30-day TVL growth, heatmap membership and aggregates, and exact Q21 data parity. The regenerated board and both dashboard data files were byte-identical to the baseline. P9 later replaced the checked-in root dossier with the official sealed submission package. [P9 delivery](p9-screenshots-refresh.md)
