# Token Radar

Token Radar is an offline dashboard for make.fun's **token-radar-01** competition. The default board ranks **150 protocols** by implied value from the official frozen snapshot and covers **all 40 watchlist protocols (40/40)**. Each row has a protocol detail and farming steps. The checkout also includes a historical score-ranked board.

## Run locally

Use Node.js 22.18 or later in the Node.js 22 series. From the repository root, run:

```sh
node main.ts
```

The generator runs offline without installing dependencies. It regenerates `board.json`, the sealed dashboard data and the historical scoring data. The checked-in submission dossier is a separate artifact. To type-check before generating, run `npm ci` followed by `npm run start`. Installing development dependencies requires npm registry access or a populated cache.

Open [dashboard/index.html](dashboard/index.html) from disk. Use **Historical score board** on the homepage to access the score leaderboard, sector heatmap, 20 historical details and [offline scoring methodology](dashboard/methodology.html).

To generate the sealed submission package in a separate directory, run:

```sh
node main.ts --input input --output ../token-radar-output
```

The output contains the board, offline dashboard, submission screenshots and a freshly built dossier. To fetch a fresh snapshot for the historical view, run `npm run fetch-data` with `curl` and network access. The competition board uses the frozen input.

## Repository layout

| Path | Contents |
| --- | --- |
| [main.ts](main.ts) and [src/](src/) | Checkout and sealed generators, ranking, scoring and dossier packaging |
| [input/snapshot.json](input/snapshot.json) | Official frozen DefiLlama snapshot and 40-protocol watchlist |
| [data/](data/) | Historical DefiLlama snapshot, daily TVL observations and CoinGecko peer FDV quotes |
| [board.json](board.json) | Current 150-row competition board |
| [dossier.json](dossier.json) | Checked-in P9 sealed submission dossier |
| [dashboard/](dashboard/) | Offline HTML, CSS, JavaScript and generated data for both views |
| [screenshots/](screenshots/) | Historical captures and the make.fun submission set |
| [transcripts/](transcripts/README.md) | Codex task archive and GitHub delivery evidence |
| [vendor/](vendor/) | Official make.fun kit library used for sealed dossier packaging |

## Data sources and dashboard views

- **Default board (Q23).** The [official snapshot](input/snapshot.json) contains 758 protocol records and is dated 2026-11-14. The board includes all 40 mandatory watchlist slugs and fills the remaining seats from eligible candidates under the snapshot's $50 million TVL ceiling. All 150 rows have implied values and farming steps. The root board and sealed export share the same builder. [Q23 delivery](transcripts/q23-watchlist-40.md)
- **Data stories (Q21).** Both views show three Top 10 comparisons from the same sealed sample of 150 protocols. The cards cover protocol TVL, positive seven-day TVL change and aggregate sector TVL. Missing observations are explicitly labeled. [Q21 delivery](transcripts/q21-data-stories.md)
- **Historical score board (Q20).** The historical view uses the separate [DefiLlama snapshot](data/snapshot.json) of 9,142 records fetched on 2026-12-01 at 17:10:48.815 UTC. Its heatmap sizes sectors by aggregate TVL and colors them by unweighted mean overall score. Selecting a sector shows its protocol count, TVL, mean score and leading members. Exact-date daily TVL observations support the 30-day comparisons and 30- and 90-day detail timelines where available. [Q20 delivery](transcripts/q17-q20.md#q20--sector-heatmap) · [Supplemental observations](data/detail-observations.json)

## Scoring and peer valuation

Q19 scores eligible candidates across five dimensions. The eligibility checks include reported TVL of at least $1 million and no detected token signal in the linked protocol group. The sealed board includes mandatory watchlist rows even when they fall outside the scoring cohort. [Q19 delivery](transcripts/q17-q20.md#q19--five-dimensional-scoring-and-fdv-scenarios) · [Ranking implementation](src/ranking.ts)

| Dimension | Nominal weight | Input |
| --- | ---: | --- |
| Scale | 25% | Reported protocol TVL in USD |
| Monetization | 25% | Fees adapter coverage where recorded |
| Users | 20% | Magnitude of seven-day TVL change as an activity proxy |
| Category | 15% | Same-category protocol count after TVL, status and category filters |
| Readiness | 15% | Whole days since DefiLlama listing |

The score for an observed dimension is `100 × (log1p(value) − log1p(min)) / (log1p(max) − log1p(min))`. Bounds come from observed inputs across eligible candidates, including those without a peer. A constant dimension receives 50 points. The total is the weighted mean across observed dimensions, rounded to two decimals. [Scoring implementation](src/scoring.ts)

Q22 shows these dimensions and nominal weights in detail radars, with gaps on missing axes. The Top 20 of each view have peer valuation cards. An eligible peer shares the candidate's category, meets the $1 million TVL minimum and has a positive circulating market cap. The matcher minimizes absolute log TVL distance. The anchor multiplies the candidate's TVL by the peer's circulating market cap/TVL ratio. The card shows 1×, 2× and 3× potential FDV scenarios where a peer is available, each rounded to the nearest USD. The sealed board uses the kit's fallback estimate for mandatory rows without a peer anchor. [Q22 delivery](transcripts/q22-detail-radar.md)

The frozen competition snapshot lacks fees adapter observations and peer FDV quotes. Historical detail cards show observed CoinGecko FDV and FDV/TVL where available. Revenue, actual user counts, token issuance and individual allocations remain unverified. [Offline methodology](dashboard/methodology.html)

## Submission

P8 expanded the historical dossier with scoring metadata, heatmap membership and aggregates, sealed data stories, and per-protocol coverage and missing-data annotations. P9 refreshed the three competition screenshots and the checked-in root dossier using the official sealed package from `928ed91`. Q23 retained those checked-in artifacts. [P8 delivery](transcripts/p8-dossier-depth.md) · [P9 delivery](transcripts/p9-screenshots-refresh.md)

The P9 PNGs are 1440 × 810 and each is under 512 KiB.

- [Board with Q21 data stories](screenshots/submission/1-board.png)
- [Steakhouse Financial detail with the Q22 radar and Api3 peer card](screenshots/submission/2-detail.png)
- [Risk Curators filter sorted by TVL](screenshots/submission/3-filtered.png)

See the [submission checklist](SUBMISSION-CHECKLIST.md), [kit adaptation plan](KIT-ADAPTATION-PLAN.md) and [Codex task archive](transcripts/README.md) for delivery evidence. Earlier 1920 × 1080 submission evidence is listed under [P6 captures](#p6-captures).

## P6 captures

The three P6 captures come from the Q19 baseline, [main at `1ee3272`](https://github.com/fudavid983-collab/token-radar/commit/1ee3272). Each PNG is 1920 × 1080.

- [P6 homepage](screenshots/data-stories-v2.png)
- [P6 Gauntlet detail](screenshots/detail-q10.png)
- [P6 scoring methodology](screenshots/methodology-q10.png)

## Other historical screenshots

| Screenshot | Dimensions | Purpose |
| --- | --- | --- |
| [q21-home.png](dashboard/screenshots/q21-home.png) | 1920 × 1080 | Q21 homepage with three sealed data stories |
| [dashboard-v1.png](screenshots/dashboard-v1.png) | 1920 × 1080 | Original overview with summary metrics, leaderboard, and TVL and sector charts |
| [data-stories-v1.png](screenshots/data-stories-v1.png) | 1920 × 1080 | First data story cards and sector heatmap |
| [detail-v1.png](screenshots/detail-v1.png) | 1920 × 1080 | Original Gauntlet detail with score, tokenized peer and TVL history |
| [farming-q10.png](screenshots/farming-q10.png) | 1920 × 1080 | Q10 farming view archived for the first blind review |
| [farming-v1.png](screenshots/farming-v1.png) | 1920 × 1080 | SyncSwap farming checklist with costs, verification and risks |
| [home-q10.png](screenshots/home-q10.png) | 1920 × 1080 | Q10 first fold with a denser leaderboard and visible scoring context |
| [home-q12.png](screenshots/home-q12.png) | 1920 × 1080 | Q12 first fold archived after the second blind-review fixes |
| [home-q13.png](screenshots/home-q13.png) | 1920 × 1080 | Q13 first fold showing the weight used beside each score |
| [home-v2.png](screenshots/home-v2.png) | 1920 × 1080 | Revised homepage with 30-day TVL trends and sector drilldown |
| [methodology-v1.png](screenshots/methodology-v1.png) | 1920 × 1080 | Original methodology covering data provenance, scoring, eligibility and valuation |

[Repository README](README.md)
