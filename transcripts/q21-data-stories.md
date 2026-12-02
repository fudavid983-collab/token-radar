# Q21 · Sealed snapshot data stories

**Codex transcript · 未公开、不可核实**

On 2026-12-02 (UTC+08), PR #29 merged as `e71f085`. It added three homepage cards to both dashboards using the same 150-row sealed sample from `input/snapshot.json`. The cards compare the top ten protocols by TVL, the top ten positive seven-day TVL changes, and the top ten sectors by aggregate TVL. Missing observations are marked 未分类/缺失. [PR #29](https://github.com/fudavid983-collab/token-radar/pull/29) · [Implementation](https://github.com/fudavid983-collab/token-radar/commit/2da5698)

The PR reports independent recomputation of all three cards and byte-identical outputs across repeated runs in both modes. Offline Chromium verified all three cards at 1920 × 1080, a 390 × 844 layout, heatmap selection and detail navigation. External requests, resource failures and browser errors were all zero. [Capture commit](https://github.com/fudavid983-collab/token-radar/commit/54ee98c) · [Homepage capture](../dashboard/screenshots/q21-home.png)
