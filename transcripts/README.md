# Codex task archive

The dates below are the GitHub delivery dates in UTC+08. The linked pull requests verify the deliverables. The table includes verified Codex task-page URLs where available. Original transcripts and session timestamps are unavailable in the repository.

| Stage | Codex task page | Verified delivery date | Deliverables and evidence |
| --- | --- | --- | --- |
| Q1.5 | Unavailable | 2026-12-02 | Earliest repository delivery covers the initial DefiLlama snapshot pipeline, five-dimensional ranking, peer matching, dossier templates and offline dashboard. The Q1.5 session association is unverified. [PR #1](https://github.com/fudavid983-collab/token-radar/pull/1) |
| Q2 | Unavailable | 2026-12-02 | Eligibility rules, ranking and FDV calculations, a 9,142-record snapshot, the 150-row board and regenerated offline data. [PR #2](https://github.com/fudavid983-collab/token-radar/pull/2) |
| Q3 | Unavailable | 2026-12-02 | Dashboard provenance, KPIs, sortable leaderboard, TVL chart and sector distribution, with the first dashboard screenshot. [PR #3](https://github.com/fudavid983-collab/token-radar/pull/3) |
| Q4 | Unavailable | 2026-12-02 | Twenty protocol details with score radar, peer comparisons, TVL timelines and farming steps, plus the dossier and Gauntlet screenshot. [PR #4](https://github.com/fudavid983-collab/token-radar/pull/4) |
| Q5 | Unavailable | 2026-12-02 | Rewritten README, offline methodology page, three Playwright-verified submission screenshots and this archive index. [Submission branch](https://github.com/fudavid983-collab/token-radar/tree/q5-polish) |
| Q6 | [Codex task](https://chatgpt.com/local/6b0f3042-0b30-83ea-ae40-6dbc80ab4038) | 2026-12-02 | Data stories v1 and sector heatmap, with the [data stories screenshot](../screenshots/data-stories-v1.png). Branch `q6-data-stories`, commit `08dcfd6`, [PR #6](https://github.com/fudavid983-collab/token-radar/pull/6). |
| Q7 | Unavailable | 2026-12-02 | First-screen visual v2 with 30-day TVL trends and sector drilldown, with the [home screenshot](../screenshots/home-v2.png). Branch `q7-home-v2`, commit `8eaf09a`, [PR #7](https://github.com/fudavid983-collab/token-radar/pull/7). |
| Q8 | [Codex task](https://chatgpt.com/local/6b0f4cd7-421c-83ea-ab7e-26528f8f101b) | 2026-12-02 | Farming depth for all 20 dossiers, with 100 checklist steps, peer-based airdrop scenarios and the [farming screenshot](../screenshots/farming-v1.png). Branch `q8-farming-depth`, commit `93e0f66`, [PR #8](https://github.com/fudavid983-collab/token-radar/pull/8). |
| Q9 | [Codex task](https://chatgpt.com/local/6b0f5aa5-177c-83e8-9c30-484da0c9a03b) | 2026-12-02 | Methodology transparency audit and submission self-check. Branch `q9-methodology-audit`, commit `c96b8f7`, [PR #9](https://github.com/fudavid983-collab/token-radar/pull/9). |

## Q9 pre-submission self-check

Baseline is merged `main` at `f399991`, which includes Q8 commit `93e0f66`.

- [x] **Generator and start script.** Under Node 22.23.5, `node main.ts` and `npm run start` each exited 0 on the first invocation and generated 150 board rows and 20 dossiers from 9,142 snapshot records.
- [ ] **Board has 150 rows, complete fields and no nulls.** The 150 unique rows have contiguous ranks and populated scores, TVLs and FDV endpoints. The literal no-null requirement fails. The snapshot has 11 missing URLs, 10 missing fees adapters (with both monetization component values null), and 1 missing readiness observation (both component values null). Optional 30-day TVL growth appears on 20 rows. `cmp` confirmed that the generated board is byte-for-byte identical to merged `main`.
- [x] **Dashboard renders offline.** Playwright with headless Chromium 156.0.8078.79 rendered all 22 views in an offline browser context using a loopback URL fulfilled from local files, with no live server. It verified the homepage, all 20 dossiers and 100 farming steps, and the methodology page. External HTTP(S) requests and page errors were both 0. Managed Chromium blocked direct `file://` navigation.
- [x] **Screenshots are complete.** The six PNG files in `screenshots/` each measure 1920 × 1080. The [blind review pack](../BLIND-REVIEW-PACK.md) links all six.
- [x] **Dossier and board agree.** All 150 ranks, scores, TVLs and FDV intervals match snapshot recomputation. The Top 20 dossier rows match their board rows and their farming scenarios match the saved peer FDV calculations. All 12 `withoutTwin` entries match recomputation, are absent from the board and carry an explicit unavailable valuation. No dossier data correction was needed.
- [x] **Methodology disclosures are complete.** The offline page renders all five weights, log normalization and missing-input aggregation, DefiLlama source and full UTC timestamp, eligibility rules and the 8,980-record breakdown, peer selection and FDV rounding, the Users proxy, and all 12 unavailable estimates.
- [x] **README includes run instructions.** The [local setup section](../README.md#run-locally) specifies Node 22, `npm ci`, `npm run start` and the offline dashboard entry point.
- [x] **Transcript index covers Q1.5–Q8.** Eight stage rows are present. Q6 and Q8 include their supplied Codex links. Q7 has branch, commit, PR and screenshot evidence. Unverified task URLs and original transcripts are marked unavailable.
