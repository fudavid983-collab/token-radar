# Token Radar

Token Radar is an offline dashboard for make.fun's **token-radar-01** competition. It includes a sealed valuation leaderboard and a separate historical score board.

## Run locally

Use Node.js 22.18 or later in the Node.js 22 series. From the repository root, run `node main.ts` to regenerate `board.json`, `dashboard/view-data.js`, `dashboard/story-data.js` and the historical `dashboard/data.js` offline. To type-check before generating, run `npm ci` followed by `npm run start`. Installing development dependencies requires npm registry access or a populated cache.

Open [dashboard/index.html](dashboard/index.html) from disk. The default view uses the November sealed valuation board. The December 2026 historical scores and [historical scoring methods](dashboard/methodology.html) have labeled links in the header.

Generate the sealed submission package in a separate directory.

```sh
node main.ts --input input --output ../token-radar-output
```

The sealed command writes the board, offline dashboard, submission screenshots and a newly built dossier. Copy its `dossier.json` to the repository root when refreshing the checked-in submission artifacts. To fetch a fresh snapshot for the historical view, run `npm run fetch-data` with `curl` and network access. Review the observation coverage before regenerating. The sealed board uses the frozen competition input.

## Repository layout

| Path | Contents |
| --- | --- |
| [main.ts](main.ts) and [src/](src/) | Checkout and sealed generators, ranking, scoring and dossier packaging |
| [input/snapshot.json](input/snapshot.json) | Official frozen DefiLlama snapshot and 40-protocol watchlist |
| [data/](data/) | Historical DefiLlama snapshot, daily TVL observations and CoinGecko peer FDV quotes |
| [board.json](board.json) | Current 150-row competition board |
| [dossier.json](dossier.json) | Current sealed submission dossier |
| [dashboard/](dashboard/) | Offline HTML, CSS, JavaScript and generated data for both views |
| [screenshots/](screenshots/) | Historical captures and the make.fun submission set |
| [transcripts/](transcripts/README.md) | Codex task archive and GitHub delivery evidence |
| [vendor/](vendor/) | Official make.fun kit library used for sealed dossier packaging |

## Data sources and dashboard views

- The [official sealed snapshot](input/snapshot.json) contains 758 protocol records as of 2026-11-14. The 150-row [root board.json](board.json) covers 40/40 watchlist protocols. Optional seats require an eligible same-category peer, TVL below the kit's $50 million ceiling and a name without a version suffix. They are filled by descending five-dimensional score, descending TVL and ascending slug. The finished board is sorted by implied USD value. All rows have details and farming steps.
- The Q25 sealed homepage has two story cards for positive seven-day TVL changes and sector TVL. It shows TVL concentration separately and five 30-day TVL trends from DefiLlama daily observations ending at the sealed TVL. The concentration share divides TVL of the ten largest protocols by total TVL across the sealed board.
- The [historical snapshot](data/snapshot.json) contains 9,142 records as of 2026-12-01 17:10:48.815 UTC. Of 354 candidates with an eligible peer, the top 150 by score are in [dashboard/data.js](dashboard/data.js), with 20 full details and 12 additional eligible candidates disclosed with their missing-peer reasons. The heatmap sizes sectors by TVL and colors them by unweighted mean score. USDT0 and Function FBTC are flagged as verified token products where the historical snapshot filter missed them. [Historical observations and documentation](data/detail-observations.json)
- The historical Top 50 is the target baseline sample. Valid 30-day changes are available for **21/150** board rows and **13/150** in the top-20 detail comparison. **Tydro (+301.27%)** leads both comparisons. The [frozen observations](data/detail-observations.json) record exact UTC baseline dates, daily DefiLlama TVL and available CoinGecko peer FDV quotes.

## Scoring and peer valuation

The scoring cohort has reported TVL of at least $1 million. Filters exclude inactive protocols, centralized exchanges, staking and restaking, known wrapped or pegged assets, and linked protocol groups with recorded token evidence. Sealed watchlist entries outside the scoring cohort still receive a board seat. [Ranking implementation](src/ranking.ts)

| Dimension | Nominal weight | Input |
| --- | ---: | --- |
| Scale | 25% | Reported protocol TVL in USD |
| Monetization | 25% | An observed flag of 1 when a fees adapter is recorded |
| Users | 20% | Absolute seven-day TVL change in percentage points as an activity proxy |
| Category | 15% | Same-category protocol count after TVL, status and category filters, including tokenized peers |
| Readiness | 15% | Whole days since DefiLlama listing as a maturity proxy |

Each observed dimension scores `100 × (log1p(value) − log1p(min)) / (log1p(max) − log1p(min))`. Each snapshot has its own bounds across eligible candidates, including candidates without a peer. Constant dimensions receive 50. The total is the weighted mean across observed dimensions, rounded to two decimals. Missing values stay null and their weights are omitted from the denominator. The sealed snapshot lacks fees-adapter observations. Actual revenue and user counts are unavailable. [Scoring implementation](src/scoring.ts)

## Valuation Methodology

The sealed board combines a same-category peer valuation anchor with two protocol-level adjustments. The three protocol inputs are current TVL at the frozen snapshot as the capital base, signed seven-day TVL change as a measure of recent capital momentum, and DefiLlama tracking duration as a maturity proxy for observed tokenless operating history. The snapshot records token signals and listing dates as of November 14, 2026.

- **Market anchor A.** Candidate TVL × peer circulating market cap ÷ peer TVL. An eligible peer shares the candidate's category, passes the ranker's filters, has at least $1 million in TVL and has a positive circulating market cap. Matching minimizes absolute log TVL distance and breaks ties by slug.
- **Growth factor G.** `1 + clamp(g, −60, 120) / 200`. Here `g` is signed seven-day TVL change in percentage points. Missing growth defaults to 0.
- **Maturity discount M.** `0.6 + 0.4 × min(d, 1095) / 1095`. Here `d` is whole days from listing to the snapshot, floored at 0. Missing or invalid dates use 365 days. M is capped at 1 and must never be raised to preserve a valuation or rank.

The same G, M, dollar rounding and ranking rules apply across all 150 sealed rows. The 143 peer rows use `max(1, round(A × G × M))` in whole USD. The seven mandatory rows without a peer use the existing kit radar-1 fallback, `max(1, round(TVL × 0.25 × G × M))`. The board sorts by whole-dollar implied value descending and then by slug ascending. The top-20 peer details calculate potential FDV at 1×, 2× and 3× the unrounded `A × G × M` and round each scenario independently with the same $1 floor. The five-dimension radar explains optional-seat scoring. [Q29 decision](transcripts/q29-item5-decision.md) · [Sealed implementation](src/sealed-board.ts)

DefiLlama tracking duration measures observed data coverage. Actual launch dates and the full duration of tokenless operation are unverified. Seven-day TVL movements can reflect temporary capital flows and provide limited evidence of sustained adoption. Peer multiples can vary with market conditions and protocol category. Implied values are model-based comparative estimates. Actual token launch valuations and investment returns fall outside the model's predictive scope.

The frozen-snapshot comparison used Baseline (`A`), Growth (`A × G`) and Full (`A × G × M`) for the same peer rows, holding the seven fallback values fixed across the three comparisons. For Steakhouse Financial, the Api3 peer anchor of $8,192,336,959 became $8,102,487,504 after growth and $6,468,670,846 after maturity. These comparisons measure the effect of each factor on the frozen board. Predictive accuracy against actual launch values remains unverified. [Three-model backtest and valuation breakdown](transcripts/q30-backtest.md)

On the frozen board, setting peer M to 1 moved 120 ranks relative to Full. Scaling peer M down by 20% or up by 20% (capped at 1) moved 37 or 63 ranks and changed total implied value by −19.84% or +18.68%, respectively. The downside stress test may go below the production floor of 0.6. Steakhouse Financial stayed #1 in all three tests, while its valuation ranged from $5.17 billion to $8.10 billion. Tests through the production builder confirmed the 365-day default for missing and malformed dates, 0 days for future dates and an M of 1 at and above 1,095 days. The fixed formula remains sensitive to maturity around rank boundaries. [Three-model backtest and sensitivity results](transcripts/q30-backtest.md)

The historical score view uses 1×, 2× and 3× the unrounded market anchor for its potential FDV scenarios. Historical details cite observed peer FDV separately and use it for a 5–10% hypothetical aggregate distribution when available. Token issuance and individual eligibility or allocations remain unverified. [Historical scoring methods](dashboard/methodology.html)

## Submission

Q30 rebuilt the root dossier and recaptured all three submission views from the sealed board using the growth- and maturity-adjusted valuation. The PNGs are 1440 × 810 and each is under 512 KiB.

- [Valuation board with Q25 stories, TVL concentration and trends](screenshots/submission/1-board.png)
- [Steakhouse Financial detail with the Api3 peer and adjusted FDV scenarios](screenshots/submission/2-detail.png)
- [Risk Curators filter sorted by TVL](screenshots/submission/3-filtered.png)

See the [submission checklist](SUBMISSION-CHECKLIST.md), [kit adaptation plan](KIT-ADAPTATION-PLAN.md) and [Codex task archive](transcripts/README.md).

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
