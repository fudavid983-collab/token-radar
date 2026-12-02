# Q22 · Detail radar and peer valuation

**Codex transcript · 未公开、不可核实**

On 2026-12-02 (UTC+08), PR #31 merged as `928ed91`. It shared Q19 scoring between the historical and sealed generators and added five-axis detail radars with nominal weights, snapshot-derived scores and gaps for missing axes. The Top 20 in each view gained peer cards showing TVL, FDV and FDV/TVL where available, the circulating market cap/TVL multiple, and 1×, 2× and 3× potential FDV scenarios. The sealed board retained implied-value ordering. Sealed fees adapter and peer FDV observations were missing, and mandatory rows outside the scoring cohort showed an unavailable score. [PR #31](https://github.com/fudavid983-collab/token-radar/pull/31) · [Implementation](https://github.com/fudavid983-collab/token-radar/commit/cdb9fb4)

The PR reports a passing Node 22 type-check, byte-identical repeated generation in both modes, independent scoring checks for both 150-row boards, and verification of all 120 scenario values. Offline Chromium checked all 20 historical and 150 sealed detail routes, 20 peer cards per view, and desktop and mobile layouts. External requests, WebSocket attempts, page and console errors, and failed requests were all zero.
