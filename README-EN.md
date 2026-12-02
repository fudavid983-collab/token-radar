# Token Radar

Token Radar is an offline dashboard for make.fun's **token-radar-01** competition. It ranks DeFi protocols with no detected token signal and estimates potential fully diluted valuation (FDV) using tokenized peers. The leaderboard contains **150 candidates**, and the **top 20 by score** have dossiers with score breakdowns, peer comparisons, TVL history and farming checklists.

## Run locally

Use Node.js 22.18 or later in the Node.js 22 series. From the repository root, run:

```sh
node main.ts
```

The generator reads the checked-in snapshot and supplemental observations and regenerates `board.json`, `dossier.json` and `dashboard/data.js`. It runs offline with no dependency installation. To type-check before generating, run `npm ci` followed by `npm run start`. Installing the development dependencies requires npm registry access or a populated cache.

Open [dashboard/index.html](dashboard/index.html) from disk in a browser that permits local files. The leaderboard, protocol details, sector heatmap and [scoring methodology](dashboard/methodology.html) use local assets and work without a server.

To fetch a fresh DefiLlama snapshot, run `npm run fetch-data` with `curl` and network access. Review the supplemental observations and farming coverage before regenerating.

## Repository layout

| Path | Contents |
| --- | --- |
| [main.ts](main.ts) and [src/](src/) | Local generator, snapshot handling, ranking, valuation and farming logic |
| [data/](data/) | Frozen DefiLlama snapshot and supplemental observations |
| [board.json](board.json) and [dossier.json](dossier.json) | Generated rankings, protocol details and coverage records |
| [dashboard/](dashboard/) | Offline HTML, CSS, JavaScript and generated dashboard data |
| [screenshots/](screenshots/) | Dashboard captures and the make.fun screenshot set |
| [transcripts/](transcripts/) | Codex task archive index and Q10 board-field audit |
| [vendor/](vendor/) | Official make.fun kit library for the planned sealed-input adaptation |

## Data sources and coverage

- The [protocols snapshot](data/snapshot.json) from the [DefiLlama API](https://api.llama.fi/protocols) contains **9,142 records** fetched at **2026-12-01 17:10:48.815 UTC**. Of **354 ranked candidates** with a valid peer, the top **150** appear in [board.json](board.json). The dashboard shows the score Top 20, the TVL Top 10, and sector shares by count across all 150 rows. The TVL Top 10 share divides their combined TVL by total board TVL.
- [Supplemental observations](data/detail-observations.json) record DefiLlama daily TVL and CoinGecko peer FDV quotes. The observation file records source endpoints and quote times. The 30- and 90-day comparisons use the frozen snapshot TVL and exact UTC baseline dates.
- The 30-day TVL benchmark covers the top **50 of 150** ranked rows. Its largest increase is Tydro at **301.27%**. The dashboard also compares the **20 of 150** protocols with dossiers, where Metric V1 leads at **102.42%**.

## Scoring methodology

The [offline methodology page](dashboard/methodology.html) covers eligibility, score weights, sensitivity analysis, peer valuation and data gaps.

Eligibility requires reported TVL of at least **$1 million** and no detected token signal in the linked protocol group. Token signals include symbols, token addresses, asset tokens, CoinGecko and CoinMarketCap IDs, and positive market capitalization. The filter excludes inactive entries, centralized exchanges, staking and restaking, and known wrapped or pegged assets. [Ranking implementation](src/ranking.ts)

| Dimension | Nominal weight | Input |
| --- | ---: | --- |
| Scale | 25% | Reported protocol TVL in USD |
| Monetization | 25% | An observed value of 1 when a fees adapter is recorded |
| Users | 20% | Number of chains with positive TVL as a proxy for reach |
| Sector | 15% | Same-category protocol count after TVL, status and category filters, including tokenized peers |
| Readiness | 15% | Whole days since DefiLlama listing as a proxy for maturity |

Each observed input is normalized as `log1p(value) / log1p(max)`, where the maximum comes from candidates with a valid peer. An observed maximum of zero gives a normalized value of zero. The score is 100 times the weighted sum of normalized inputs divided by `weightUsed`, the sum of nominal weights for observed inputs. Missing inputs are omitted. Each observed dimension's effective weight is its nominal weight divided by `weightUsed`. Ties are broken by higher TVL, then by slug.

A tokenized peer must share the DefiLlama category, have at least **$1 million** in TVL and have a positive circulating market cap. The matcher minimizes absolute log TVL distance and breaks ties by slug. The valuation anchor is the candidate's TVL multiplied by the peer's circulating market cap / TVL ratio. The potential FDV range is **1×–3×** that anchor, with each endpoint rounded to the nearest USD. Where available, the dossier separately displays the peer's observed FDV / TVL ratio and quote time.

## Known gaps

- Token detection depends on the snapshot and can miss existing tokens. Actual revenue and active-user counts are unavailable. Scoring uses fees adapter coverage and positive-TVL chain count as proxies.
- The board has **11 empty official-site URLs** and **32 explicit nulls** across scoring inputs, normalized values and adapter flags. `tvlGrowth30d` is available for **50/150** board rows, with the key absent on the other 100. The separate detail comparison covers **20/150**. Some exact-date TVL and peer FDV observations are unavailable. [Dossier and coverage records](dossier.json)
- **12 eligible candidates** lack a valid peer and are recorded in the dossier's `withoutTwin` list with indicative scores and no valuation. Each ranked candidate's valuation relies on a single peer, and large TVL differences limit comparability. [Scoring model review](scoring-model-review-notes.md)
- Issuance schedules and individual eligibility and allocations remain unverified. Where peer FDV is available, the farming checklist illustrates a hypothetical aggregate distribution of **5–10%** of that FDV. [Farming checklists](src/farming.ts)

## Submission

The P6 captures show the dashboard after the Q19 scoring and valuation recalculation. Each PNG is 1920 × 1080 and was captured from [main at `1ee3272`](https://github.com/fudavid983-collab/token-radar/commit/1ee327291fc5a1f822ecfd80dcb809dc47f08440).

- [Opening view with leaderboard and sector heatmap](screenshots/data-stories-v2.png)
- [Gauntlet protocol detail](screenshots/detail-q10.png)
- [Scoring methodology](screenshots/methodology-q10.png)

For the competition's 1440 × 810 board, detail and filtered-view captures, see [screenshots/submission/](screenshots/submission/). The [submission checklist](SUBMISSION-CHECKLIST.md), [kit adaptation plan](KIT-ADAPTATION-PLAN.md) and [Codex task archive](transcripts/README.md) document the submission evidence and remaining requirements.

## Screenshot archive

| Screenshot | Dimensions | Purpose |
| --- | --- | --- |
| [dashboard-v1.png](screenshots/dashboard-v1.png) | 1920 × 1080 | Original overview with summary metrics, leaderboard, and TVL and sector charts |
| [data-stories-v2.png](screenshots/data-stories-v2.png) | 1920 × 1080 | P6 homepage with the leaderboard and sector heatmap |
| [data-stories-v1.png](screenshots/data-stories-v1.png) | 1920 × 1080 | First data story cards and sector heatmap |
| [detail-q10.png](screenshots/detail-q10.png) | 1920 × 1080 | P6 Gauntlet detail with score breakdown, peer valuation and TVL history |
| [detail-v1.png](screenshots/detail-v1.png) | 1920 × 1080 | Original Gauntlet detail with score, tokenized peer and TVL history |
| [farming-q10.png](screenshots/farming-q10.png) | 1920 × 1080 | Q10 farming view archived for the first blind review |
| [farming-v1.png](screenshots/farming-v1.png) | 1920 × 1080 | SyncSwap farming checklist with costs, verification and risks |
| [home-q10.png](screenshots/home-q10.png) | 1920 × 1080 | Q10 first fold with a denser leaderboard and visible scoring context |
| [home-q12.png](screenshots/home-q12.png) | 1920 × 1080 | Q12 first fold archived after the second blind-review fixes |
| [home-q13.png](screenshots/home-q13.png) | 1920 × 1080 | Q13 first fold showing the weight used beside each score |
| [home-v2.png](screenshots/home-v2.png) | 1920 × 1080 | Revised homepage with 30-day TVL trends and sector drilldown |
| [methodology-q10.png](screenshots/methodology-q10.png) | 1920 × 1080 | P6 scoring methodology with weights, observed ranges and data coverage |
| [methodology-v1.png](screenshots/methodology-v1.png) | 1920 × 1080 | Original methodology covering data provenance, scoring, eligibility and valuation |
| [1-board.png](screenshots/submission/1-board.png) | 1440 × 810 | Competition leaderboard |
| [2-detail.png](screenshots/submission/2-detail.png) | 1440 × 810 | Competition protocol detail |
| [3-filtered.png](screenshots/submission/3-filtered.png) | 1440 × 810 | Competition filtered leaderboard |

[Repository README](README.md)
