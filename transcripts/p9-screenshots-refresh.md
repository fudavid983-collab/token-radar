# P9 · Submission screenshots and sealed dossier refresh

**Codex transcript · 未公开、不可核实**

On 2026-12-02 (UTC+08), PR #32 merged as `cdd3180`. It generated the sealed dashboard from `928ed91` and replaced the three submission captures and root `dossier.json`. The board capture shows Q21 stories, the detail shows the Steakhouse Financial Q22 radar and Api3 peer card, and the filtered view shows 22 of 150 Risk Curators rows sorted by TVL. Q20's heatmap is in the historical scoring view. [PR #32](https://github.com/fudavid983-collab/token-radar/pull/32) · [Implementation](https://github.com/fudavid983-collab/token-radar/commit/aeaa1dc) · [Submission captures](../screenshots/submission/)

The PR reports that all three PNGs were 1440 × 810 and under 512 KiB. Offline Playwright observed zero external requests, WebSockets, page errors, console errors and failed requests. The regenerated dossier matched a direct call to the official `buildDossier` byte for byte.
